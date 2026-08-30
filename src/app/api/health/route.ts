import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "bastau-edu-platform",
      release: process.env.VERCEL_GIT_COMMIT_SHA || process.env.GIT_SHA || "local",
      leadDeliveryConfigured: Boolean(process.env.LEAD_WEBHOOK_URL || process.env.NEXT_PUBLIC_WHATSAPP_PHONE)
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
