import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { homeCopy, services, serviceHref } from "@/lib/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { findGrowthById, growthHref, type GrowthPageCopy } from "@/lib/growth-content";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { TrackedLink } from "@/components/tracked-link";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const copy = homeCopy[locale];
  return {
    title: { absolute: copy.metaTitle },
    description: copy.metaDescription,
    alternates: {
      canonical: absoluteUrl(`/${locale}`),
      languages: { ru: absoluteUrl("/ru"), kk: absoluteUrl("/kk"), "x-default": absoluteUrl("/ru") }
    },
    openGraph: { title: copy.metaTitle, description: copy.metaDescription, url: absoluteUrl(`/${locale}`), locale: locale === "ru" ? "ru_KZ" : "kk_KZ" }
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const copy = homeCopy[locale];
  const featuredResources = ["school-readiness-test", "math-generator", "slow-reading"]
    .map(findGrowthById)
    .filter((page): page is GrowthPageCopy => Boolean(page));
  const materialsHub = findGrowthById("parent-materials");

  const organization: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: siteConfig.brandName,
    url: absoluteUrl(`/${locale}`),
    areaServed: { "@type": "City", name: locale === "ru" ? "Алматы" : "Алматы" },
    availableLanguage: ["ru", "kk"]
  };
  if (siteConfig.phoneDisplay) organization.telephone = siteConfig.phoneDisplay;
  if (siteConfig.address) organization.address = { "@type": "PostalAddress", streetAddress: siteConfig.address, addressLocality: "Алматы", addressCountry: "KZ" };

  return (
    <>
      <JsonLd data={organization} />
      <section className="hero section-pad">
        <div className="hero-shape shape-one" aria-hidden="true" />
        <div className="hero-shape shape-two" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{copy.heroEyebrow}</span>
            <h1>{copy.heroTitle}</h1>
            <p className="hero-lead">{copy.heroText}</p>
            <div className="hero-actions">
              <TrackedLink className="button button-primary" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "home_hero", locale }}>{copy.primaryCta}</TrackedLink>
              <Link className="button button-ghost" href="#programs">{copy.secondaryCta}</Link>
            </div>
            <p className="microcopy"><span aria-hidden="true">✓</span>{copy.heroNote}</p>
          </div>
          <div className="profile-visual">
            <div className="paper-tab">{siteConfig.brandName} • 01</div>
            <div className="profile-card">
              <span className="card-kicker">{copy.diagnosticCard.label}</span>
              <h2>{copy.diagnosticCard.title}</h2>
              <div className="profile-bars">
                {copy.diagnosticCard.bars.map(([label, value], index) => (
                  <div key={label}>
                    <p><span>{label}</span><strong>{value}</strong></p>
                    <i><b className={`profile-level profile-level-${index + 1}`} /></i>
                  </div>
                ))}
              </div>
              <p className="profile-note">{copy.diagnosticCard.note}</p>
              <div className="pencil-line" aria-hidden="true">→</div>
            </div>
          </div>
        </div>
        <div className="container fact-strip">
          {copy.facts.map((fact, index) => <div key={fact}><span>{String(index + 1).padStart(2, "0")}</span>{fact}</div>)}
        </div>
      </section>

      <section className="section-pad pain-section">
        <div className="container">
          <div className="section-heading split-heading">
            <div><span className="eyebrow">{copy.painEyebrow}</span><h2>{copy.painTitle}</h2></div>
            <p>{locale === "ru" ? "Поведение часто показывает место, где ребёнку слишком сложно. Сначала находим это место — затем тренируем нужный навык." : "Мінез-құлық көбіне балаға тым қиын жерді көрсетеді. Алдымен сол жерді тауып, кейін қажетті дағдыны жаттықтырамыз."}</p>
          </div>
          <div className="pain-grid">
            {copy.pains.map(([title, text], index) => (
              <article className={`pain-card pain-${index + 1}`} key={title}>
                <span aria-hidden="true">{["↗", "Aa", "12", "♡"][index]}</span>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad method-section" id="method">
        <div className="container method-grid">
          <div className="method-sticky">
            <span className="eyebrow eyebrow-light">{copy.methodEyebrow}</span>
            <h2>{copy.methodTitle}</h2>
            <TrackedLink className="button button-light" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "home_method", locale }}>{copy.primaryCta}</TrackedLink>
          </div>
          <ol className="method-list">
            {copy.methodSteps.map(([number, title, text]) => (
              <li key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-pad programs-section" id="programs">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">{copy.programsEyebrow}</span><h2>{copy.programsTitle}</h2></div>
          <div className="program-grid">
            {services.map((service, index) => (
              <Link className="program-card" href={serviceHref(service, locale)} key={service.id}>
                <span className="program-number">0{index + 1}</span>
                <span className="program-kicker">{service.eyebrow[locale]}</span>
                <h3>{service.navLabel[locale]}</h3>
                <p>{service.description[locale]}</p>
                <span className="program-link">{copy.programsMore} <i aria-hidden="true">↗</i></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad diagnosis-band">
        <div className="container diagnosis-band-grid">
          <div><span className="eyebrow">{copy.diagnosisEyebrow}</span><h2>{copy.diagnosisTitle}</h2><p>{copy.diagnosisText}</p></div>
          <div className="diagnosis-checklist">
            {copy.diagnosisBenefits.map((item) => <div key={item}><span>✓</span>{item}</div>)}
            <TrackedLink className="button button-dark button-wide" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "home_diagnostic", locale }}>{copy.primaryCta}</TrackedLink>
          </div>
        </div>
      </section>

      <section className="section-pad resources-section" id="materials">
        <div className="container">
          <div className="section-heading split-heading"><div><span className="eyebrow">{locale === "ru" ? "Бесплатные инструменты" : "Тегін құралдар"}</span><h2>{locale === "ru" ? "Полезно родителю ещё до записи" : "Жазылмай тұрып ата-анаға пайдалы"}</h2></div><p>{locale === "ru" ? "Короткие тесты и памятки помогают увидеть конкретную трудность без регистрации и сбора данных ребёнка." : "Қысқа тест пен жадынама баланың деректерін жинамай, нақты қиындықты байқауға көмектеседі."}</p></div>
          <div className="program-grid three">{featuredResources.map((page) => <Link className="program-card resource-card" href={growthHref(page, locale)} key={page.id}><span className="program-kicker">{page.eyebrow[locale]}</span><h3>{page.navLabel[locale]}</h3><p>{page.description[locale]}</p><span className="program-link">{locale === "ru" ? "Открыть бесплатно" : "Тегін ашу"} ↗</span></Link>)}</div>
          {materialsHub ? <div className="section-link-row"><Link className="button button-ghost" href={growthHref(materialsHub, locale)}>{locale === "ru" ? "Все материалы для родителей" : "Ата-аналарға барлық материал"}</Link></div> : null}
        </div>
      </section>

      <section className="section-pad proof-section">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">{copy.proofEyebrow}</span><h2>{copy.proofTitle}</h2></div>
          <div className="proof-grid">
            {copy.proofItems.map(([title, text], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section-pad faq-section" id="faq">
        <div className="container faq-grid">
          <div><span className="eyebrow">FAQ</span><h2>{copy.faqTitle}</h2></div>
          <div className="faq-list">
            {copy.faqs.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}
          </div>
        </div>
      </section>

      <section className="section-pad final-cta">
        <div className="container final-card">
          <span className="final-doodle" aria-hidden="true">✦</span>
          <h2>{copy.finalTitle}</h2><p>{copy.finalText}</p>
          <TrackedLink className="button button-primary" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "home_final", locale }}>{copy.primaryCta}</TrackedLink>
        </div>
      </section>
    </>
  );
}
