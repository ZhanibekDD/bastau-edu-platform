const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.URL ||
  process.env.DEPLOY_PRIME_URL ||
  "http://localhost:3000";

export const siteConfig = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "OQY BALAM",
  siteUrl: rawSiteUrl.replace(/\/$/, ""),
  whatsappPhone: (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "").replace(/\D/g, ""),
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY || "",
  address: process.env.NEXT_PUBLIC_ADDRESS || "",
  district: process.env.NEXT_PUBLIC_DISTRICT || "",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || ""
};

export const hasContactChannel = Boolean(
  siteConfig.whatsappPhone || siteConfig.phoneDisplay
);

export function absoluteUrl(path = "/") {
  return new URL(path, `${siteConfig.siteUrl}/`).toString();
}

export function whatsappUrl(message: string) {
  if (!siteConfig.whatsappPhone) return null;
  return `https://wa.me/${siteConfig.whatsappPhone}?text=${encodeURIComponent(message)}`;
}
