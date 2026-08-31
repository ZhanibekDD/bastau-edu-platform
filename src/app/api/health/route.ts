import { NextResponse } from "next/server";
import { isAdminAccessConfigured } from "@/lib/admin-auth";
import { getLeadStorageStatus } from "@/lib/lead-store";

export const dynamic = "force-dynamic";

export function GET() {
  const storageStatus = getLeadStorageStatus();
  const deliveryModes = [
    storageStatus.configured ? "sqlite" : "",
    process.env.LEAD_WEBHOOK_URL ? "webhook" : "",
    process.env.NEXT_PUBLIC_WHATSAPP_PHONE ? "whatsapp" : ""
  ].filter(Boolean);
  const leadDeliveryMode = deliveryModes.join("+") || "none";

  return NextResponse.json(
    {
      ok: true,
      service: "bastau-edu-platform",
      release: process.env.COMMIT_REF || process.env.VERCEL_GIT_COMMIT_SHA || process.env.GIT_SHA || "local",
      leadDeliveryConfigured: leadDeliveryMode !== "none",
      leadDeliveryMode,
      leadStorageConfigured: storageStatus.configured,
      leadStorageStatus: storageStatus.reason,
      adminAccessConfigured: isAdminAccessConfigured(),
      analyticsConfigured: Boolean(process.env.NEXT_PUBLIC_GTM_ID),
      publicSiteUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SITE_URL || process.env.URL)
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
