import { NextRequest, NextResponse } from "next/server";
import { getLeadStorageStatus, markLeadProcessed, saveLead } from "@/lib/lead-store";
import { leadMessage, validateLead } from "@/lib/leads";
import { whatsappUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_BUCKETS = 5000;
const MAX_BODY_BYTES = 16_384;
const buckets = new Map<string, { count: number; resetAt: number }>();
let cleanupTick = 0;

function clientKey(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(key: string) {
  const now = Date.now();
  cleanupTick += 1;
  if (cleanupTick % 100 === 0 || buckets.size >= MAX_BUCKETS) {
    for (const [bucketKey, value] of buckets) {
      if (value.resetAt <= now) buckets.delete(bucketKey);
    }
    while (buckets.size >= MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (!oldestKey) break;
      buckets.delete(oldestKey);
    }
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > MAX_REQUESTS;
}

async function deliverToWebhook(payload: Record<string, unknown>) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return false;
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" && process.env.NODE_ENV === "production") {
    throw new Error("Lead webhook must use HTTPS");
  }

  const response = await fetch(parsed, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.LEAD_WEBHOOK_TOKEN}` } : {})
    },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(7000)
  });

  if (!response.ok) throw new Error(`Lead webhook returned ${response.status}`);
  return true;
}

export async function POST(request: NextRequest) {
  if (isRateLimited(clientKey(request))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429, headers: { "Cache-Control": "no-store" } });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, errors: ["payload_too_large"] }, { status: 413, headers: { "Cache-Control": "no-store" } });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, errors: ["invalid_json"] }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const validation = validateLead(raw);
  if (!validation.ok || !validation.value) {
    const isSpam = validation.errors.includes("spam");
    return NextResponse.json({ ok: isSpam, errors: isSpam ? [] : validation.errors }, { status: isSpam ? 200 : 422, headers: { "Cache-Control": "no-store" } });
  }

  const lead = validation.value;
  const message = leadMessage(lead);
  const fallback = whatsappUrl(message);
  const storageStatus = getLeadStorageStatus();
  let storedId = "";
  let storageFailed = false;

  if (storageStatus.configured) {
    try {
      storedId = saveLead(lead).id;
    } catch {
      storageFailed = true;
      console.error("Lead storage failed");
    }
  }

  try {
    const delivered = await deliverToWebhook({
      event: "new_education_lead",
      createdAt: new Date().toISOString(),
      ...lead,
      website: undefined
    });
    if (delivered && storedId) {
      try {
        markLeadProcessed(storedId);
      } catch {
        console.error("Stored lead status update failed");
      }
    }

    if (!delivered && !storedId && !fallback && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { ok: false, errors: [storageFailed ? "delivery_failed" : "delivery_not_configured"] },
        { status: storageFailed ? 502 : 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, mode: delivered ? "webhook" : storedId ? "stored" : fallback ? "whatsapp" : "preview", whatsappUrl: delivered || storedId ? null : fallback },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    // Do not log payloads or phone numbers. Only operational delivery status.
    console.error("Lead delivery failed", error instanceof Error ? error.message : "unknown error");
    if (storedId) return NextResponse.json({ ok: true, mode: "stored", whatsappUrl: null }, { headers: { "Cache-Control": "no-store" } });
    if (fallback) return NextResponse.json({ ok: true, mode: "whatsapp", whatsappUrl: fallback }, { headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ ok: false, errors: ["delivery_failed"] }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
