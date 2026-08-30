import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { homeCopy } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { LanguageSwitcher } from "@/components/language-switcher";

export function SiteHeader({ locale, alternateHref }: { locale: Locale; alternateHref?: string }) {
  const copy = homeCopy[locale];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href={`/${locale}`} aria-label={`${siteConfig.brandName} — главная`}>
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>
            <strong>{siteConfig.brandName}</strong>
            <small>{locale === "ru" ? "учёба без пробелов" : "оқудағы олқылықсыз"}</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label={locale === "ru" ? "Основная навигация" : "Негізгі навигация"}>
          <Link href={`/${locale}#programs`}>{copy.nav.services}</Link>
          <Link href={`/${locale}#method`}>{copy.nav.method}</Link>
          <Link href={`/${locale}#faq`}>{copy.nav.faq}</Link>
        </nav>
        <div className="header-actions">
          <LanguageSwitcher locale={locale} alternateHref={alternateHref} />
          <Link className="button button-small button-dark" href={`/${locale}/diagnostika`}>
            {copy.nav.diagnosis}
          </Link>
        </div>
      </div>
    </header>
  );
}
