"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { localeNames, otherLocale } from "@/lib/i18n";
import { localizedHref } from "@/lib/routes";

export function LanguageSwitcher({ locale, alternateHref }: { locale: Locale; alternateHref?: string }) {
  const alternate = otherLocale(locale);
  const pathname = usePathname();
  const href = alternateHref || localizedHref(pathname, alternate);
  return (
    <div className="language-switcher" aria-label={locale === "ru" ? "Выбор языка" : "Тілді таңдау"}>
      <span aria-current="page">{localeNames[locale]}</span>
      <Link href={href} hrefLang={alternate}>
        {localeNames[alternate]}
      </Link>
    </div>
  );
}
