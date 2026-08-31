import { NextRequest, NextResponse } from "next/server";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-auth";
import { getLeadStorageStatus, listPendingLeads, markLeadProcessed } from "@/lib/lead-store";

export const dynamic = "force-dynamic";

function authorized(request: NextRequest) {
  return verifyAdminSession(request.cookies.get(adminCookieName)?.value);
}

function unavailable() {
  return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (!getLeadStorageStatus().configured) return unavailable();

  try {
    return NextResponse.json({ ok: true, leads: listPendingLeads() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Admin lead storage read failed");
    return unavailable();
  }
}

export async function PATCH(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (!getLeadStorageStatus().configured) return unavailable();

  let id = "";
  try {
    const body = await request.json() as { id?: unknown };
    id = typeof body.id === "string" ? body.id : "";
  } catch {
    return NextResponse.json({ ok: false }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ ok: false }, { status: 422, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const changed = markLeadProcessed(id);
    return NextResponse.json({ ok: changed }, { status: changed ? 200 : 404, headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Admin lead storage update failed");
    return unavailable();
  }
}
