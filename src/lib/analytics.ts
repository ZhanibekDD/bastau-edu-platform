export type AnalyticsEvent =
  | "diagnostic_start"
  | "diagnostic_complete"
  | "diagnostic_result_open"
  | "diagnostic_result_print"
  | "diagnostic_result_share"
  | "diagnostic_cta_click"
  | "lead_submit"
  | "whatsapp_open"
  | "phone_click"
  | "service_view"
  | "resource_view"
  | "tool_use";

export function track(event: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  const dataLayer = (window as typeof window & {
    dataLayer?: Array<Record<string, unknown>>;
  }).dataLayer;

  dataLayer?.push({ event, ...params });
}
