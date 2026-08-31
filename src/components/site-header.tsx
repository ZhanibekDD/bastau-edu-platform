import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { homeCopy } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { LanguageSwitcher } from "@/components/language-switcher";
import { TrackedLink } from "@/components/tracked-link";
import { whatsappUrl } from "@/lib/site";
import { findGrowthById, growthHref } from "@/lib/growth-content";

export function SiteHeader({ locale, alternateHref }: { locale: Locale; alternateHref?: string }) {
  const copy = homeCopy[locale];
  const materialsPage = findGrowthById("parent-materials");
  const whatsappHref = whatsappUrl(
    locale === "ru"
      ? "Здравствуйте! Хочу уточнить формат занятий в OQY BALAM."
      : "Сәлеметсіз бе! OQY BALAM сабақ форматын нақтылағым келеді."
  );

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href={`/${locale}`} aria-label={`${siteConfig.brandName} — главная`}>
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>
            <strong>{siteConfig.brandName}</strong>
            <small>{locale === "ru" ? "учёба без пробелов" : "оқудағы олқылықсыз"}</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label={locale === "ru" ? "Основная навигация" : "Негізгі навигация"}>
          <Link href={`/${locale}#programs`}>{copy.nav.services}</Link>
          <Link href={`/${locale}#method`}>{copy.nav.method}</Link>
          {materialsPage ? <Link href={growthHref(materialsPage, locale)}>{copy.nav.materials}</Link> : null}
          <Link href={`/${locale}#faq`}>{copy.nav.faq}</Link>
        </nav>
        <div className="header-actions">
          <LanguageSwitcher locale={locale} alternateHref={alternateHref} />
          {whatsappHref ? <TrackedLink className="header-contact" href={whatsappHref} event="whatsapp_open" newTab>WhatsApp</TrackedLink> : null}
          <TrackedLink className="button button-small button-dark" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "header", locale }}>
            {copy.nav.diagnosis}
          </TrackedLink>
        </div>
      </div>
    </header>
  );
}
