import type { MetadataRoute } from "next";
import { serviceHref, services } from "@/lib/content";
import { locales } from "@/lib/i18n";
import { growthHref, growthPages } from "@/lib/growth-content";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const fixed = locales.flatMap((locale) => [
    { url: absoluteUrl(`/${locale}`), lastModified: now, changeFrequency: "weekly" as const, priority: 1 },
    { url: absoluteUrl(`/${locale}/diagnostika`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.9 }
  ]);
  const commercial = services.flatMap((service) => locales.map((locale) => ({
    url: absoluteUrl(serviceHref(service, locale)),
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
    alternates: { languages: { ru: absoluteUrl(serviceHref(service, "ru")), kk: absoluteUrl(serviceHref(service, "kk")) } }
  })));
  const resources = growthPages.flatMap((page) => locales.map((locale) => ({
    url: absoluteUrl(growthHref(page, locale)),
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: page.kind === "tool" ? 0.8 : 0.7,
    alternates: { languages: { ru: absoluteUrl(growthHref(page, "ru")), kk: absoluteUrl(growthHref(page, "kk")) } }
  })));
  return [...fixed, ...commercial, ...resources];
}
