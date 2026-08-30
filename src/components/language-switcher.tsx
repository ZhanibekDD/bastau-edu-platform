import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { localeNames, otherLocale } from "@/lib/i18n";

export function LanguageSwitcher({ locale, alternateHref }: { locale: Locale; alternateHref?: string }) {
  const alternate = otherLocale(locale);
  return (
    <div className="language-switcher" aria-label={locale === "ru" ? "Выбор языка" : "Тілді таңдау"}>
      <span aria-current="page">{localeNames[locale]}</span>
      <Link href={alternateHref || `/${alternate}`} hrefLang={alternate}>
        {localeNames[alternate]}
      </Link>
    </div>
  );
}
