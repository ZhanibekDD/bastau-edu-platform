import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { homeCopy, services, serviceHref } from "@/lib/content";
import { TrackedLink } from "@/components/tracked-link";
import { siteConfig, whatsappUrl } from "@/lib/site";
import { findGrowthById, growthHref } from "@/lib/growth-content";

export function SiteFooter({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale];
  const year = new Date().getFullYear();
  const materialsPage = findGrowthById("parent-materials");
  const readinessPage = findGrowthById("school-readiness-test");
  const mathGenerator = findGrowthById("math-generator");
  const whatsappHref = whatsappUrl(
    locale === "ru"
      ? "Здравствуйте! Хочу узнать о занятиях в OQY BALAM."
      : "Сәлеметсіз бе! OQY BALAM сабақтары туралы білгім келеді."
  );

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand">
            <span className="brand-mark" aria-hidden="true">O</span>
            <span><strong>{siteConfig.brandName}</strong></span>
          </div>
          <p>{copy.footerText}</p>
        </div>
        <div>
          <strong>{copy.nav.services}</strong>
          <ul>
            {services.slice(0, 4).map((service) => (
              <li key={service.id}><Link href={serviceHref(service, locale)}>{service.navLabel[locale]}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <strong>{locale === "ru" ? "Родителям" : "Ата-аналарға"}</strong>
          <ul>
            <li><TrackedLink href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "footer", locale }}>{copy.nav.diagnosis}</TrackedLink></li>
            {materialsPage ? <li><Link href={growthHref(materialsPage, locale)}>{copy.nav.materials}</Link></li> : null}
            {readinessPage ? <li><Link href={growthHref(readinessPage, locale)}>{readinessPage.navLabel[locale]}</Link></li> : null}
            {mathGenerator ? <li><Link href={growthHref(mathGenerator, locale)}>{mathGenerator.navLabel[locale]}</Link></li> : null}
            <li><Link href={`/${locale}/privacy`}>{copy.privacy}</Link></li>
          </ul>
        </div>
        <div className="footer-config">
          <strong>{locale === "ru" ? "Контакты" : "Байланыс"}</strong>
          {siteConfig.phoneDisplay ? <TrackedLink href={`tel:${siteConfig.phoneDisplay.replace(/\D/g, "")}`} event="phone_click">{siteConfig.phoneDisplay}</TrackedLink> : null}
          {whatsappHref ? <TrackedLink href={whatsappHref} event="whatsapp_open" newTab>WhatsApp</TrackedLink> : null}
          {siteConfig.address ? <address>{siteConfig.address}</address> : <p>{copy.setupNotice}</p>}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {year} {siteConfig.brandName}</span>
        <span>{locale === "ru" ? "Алматы, Казахстан" : "Алматы, Қазақстан"}</span>
      </div>
    </footer>
  );
}
