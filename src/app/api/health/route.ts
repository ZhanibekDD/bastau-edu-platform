import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  const leadDeliveryMode = process.env.LEAD_WEBHOOK_URL
    ? "webhook"
    : process.env.NEXT_PUBLIC_WHATSAPP_PHONE
      ? "whatsapp"
      : "none";

  return NextResponse.json(
    {
      ok: true,
      service: "bastau-edu-platform",
      release: process.env.COMMIT_REF || process.env.VERCEL_GIT_COMMIT_SHA || process.env.GIT_SHA || "local",
      leadDeliveryConfigured: leadDeliveryMode !== "none",
      leadDeliveryMode,
      analyticsConfigured: Boolean(process.env.NEXT_PUBLIC_GTM_ID),
      publicSiteUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SITE_URL || process.env.URL)
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
