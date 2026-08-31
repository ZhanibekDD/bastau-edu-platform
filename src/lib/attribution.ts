export type LeadAttribution = {
  landingPage: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  referrerHost: string;
};

const storageKey = "oqy_balam_attribution";

function safeReferrerHost(referrer: string) {
  if (!referrer) return "";
  try {
    return new URL(referrer).hostname;
  } catch {
    return "";
  }
}

export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    if (window.sessionStorage.getItem(storageKey)) return;
    const params = new URLSearchParams(window.location.search);
    const value: LeadAttribution = {
      landingPage: window.location.pathname,
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
      referrerHost: safeReferrerHost(document.referrer)
    };
    window.sessionStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Attribution must never block the public site or diagnostic flow.
  }
}

export function readAttribution(): LeadAttribution {
  const empty = { landingPage: "", utmSource: "", utmMedium: "", utmCampaign: "", referrerHost: "" };
  if (typeof window === "undefined") return empty;
  try {
    return { ...empty, ...JSON.parse(window.sessionStorage.getItem(storageKey) || "{}") };
  } catch {
    return empty;
  }
}
