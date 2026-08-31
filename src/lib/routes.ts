import { findServiceBySlug, serviceHref } from "@/lib/content";
import { findGrowthBySlug, growthHref } from "@/lib/growth-content";
import { isLocale, type Locale } from "@/lib/i18n";

const sharedLocalizedRoutes = new Set(["diagnostika", "privacy"]);

export function localizedHref(pathname: string, targetLocale: Locale) {
  const [rawLocale, slug] = pathname.split("/").filter(Boolean);
  if (!isLocale(rawLocale) || !slug) return `/${targetLocale}`;

  if (sharedLocalizedRoutes.has(slug)) {
    return `/${targetLocale}/${slug}`;
  }

  const service = findServiceBySlug(rawLocale, slug);
  if (service) return serviceHref(service, targetLocale);

  const growthPage = findGrowthBySlug(rawLocale, slug);
  return growthPage ? growthHref(growthPage, targetLocale) : `/${targetLocale}`;
}
