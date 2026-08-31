import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { MathPracticeGenerator } from "@/components/math-practice-generator";
import { PageTracker } from "@/components/page-tracker";
import { SchoolReadinessChecklist } from "@/components/school-readiness-checklist";
import { findServiceBySlug, serviceHref, services } from "@/lib/content";
import { findGrowthById, findGrowthBySlug, growthHref, growthPages, type GrowthPageCopy } from "@/lib/growth-content";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";
import { TrackedLink } from "@/components/tracked-link";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => [
    ...services.map((service) => ({ locale, slug: service.slug[locale] })),
    ...growthPages.map((page) => ({ locale, slug: page.slug[locale] }))
  ]);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const service = findServiceBySlug(locale, slug);
  const growthPage = findGrowthBySlug(locale, slug);
  if (!service && !growthPage) return {};
  const title = service ? service.title[locale] : growthPage!.title[locale];
  const description = service ? service.description[locale] : growthPage!.description[locale];
  const canonical = service ? serviceHref(service, locale) : growthHref(growthPage!, locale);
  const ruHref = service ? serviceHref(service, "ru") : growthHref(growthPage!, "ru");
  const kkHref = service ? serviceHref(service, "kk") : growthHref(growthPage!, "kk");
  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(canonical),
      languages: { ru: absoluteUrl(ruHref), kk: absoluteUrl(kkHref) }
    },
    openGraph: { title, description, url: absoluteUrl(canonical) }
  };
}

function GrowthContent({ page, locale }: { page: GrowthPageCopy; locale: Locale }) {
  const relatedService = page.serviceId ? services.find((service) => service.id === page.serviceId) : undefined;
  const featured = page.featuredIds?.map(findGrowthById).filter((item): item is GrowthPageCopy => Boolean(item)) || [];
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq[locale].map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } }))
  };

  const headings = locale === "ru"
    ? { check: "Что проверить", action: "Что можно сделать дома", avoid: "Чего лучше избегать", resources: "Выберите полезный материал", cta: "Уточнить задачу ребёнка", ctaText: "Короткая диагностика поможет выбрать один приоритет и не перегружать ребёнка.", button: "Пройти бесплатную диагностику", program: "Подходящая программа" }
    : { check: "Нені тексеру керек", action: "Үйде не істеуге болады", avoid: "Неден аулақ болған дұрыс", resources: "Пайдалы материалды таңдаңыз", cta: "Баланың міндетін нақтылау", ctaText: "Қысқа диагностика бір басымдықты таңдап, баланы жүктемеуге көмектеседі.", button: "Тегін диагностикадан өту", program: "Сәйкес бағдарлама" };

  return (
    <>
      <JsonLd data={faqSchema} />
      <PageTracker event="resource_view" params={{ locale, resource: page.id, kind: page.kind }} />
      <section className="growth-hero section-pad">
        <div className="container narrow-growth">
          <span className="eyebrow">{page.eyebrow[locale]} • OQY BALAM</span>
          <h1>{page.title[locale]}</h1>
          <p className="hero-lead">{page.description[locale]}</p>
          {page.kind !== "hub" ? <p className="content-disclaimer">{locale === "ru" ? "Материал носит образовательный характер и не заменяет медицинскую или психологическую диагностику." : "Материал оқу мақсатына арналған және медициналық не психологиялық диагностиканы алмастырмайды."}</p> : null}
        </div>
      </section>

      {page.tool ? <section className="section-pad interactive-section"><div className="container">{page.tool === "math-generator" ? <MathPracticeGenerator locale={locale} /> : <SchoolReadinessChecklist locale={locale} />}</div></section> : null}

      {featured.length ? <section className="section-pad resources-section"><div className="container"><div className="section-heading"><span className="eyebrow">{locale === "ru" ? "Бесплатно" : "Тегін"}</span><h2>{headings.resources}</h2></div><div className="program-grid three">{featured.map((item) => <Link className="program-card resource-card" href={growthHref(item, locale)} key={item.id}><span className="program-kicker">{item.eyebrow[locale]}</span><h3>{item.navLabel[locale]}</h3><p>{item.description[locale]}</p><span className="program-link">{locale === "ru" ? "Открыть" : "Ашу"} ↗</span></Link>)}</div></div></section> : null}

      <section className="section-pad growth-details">
        <div className="container three-column-copy">
          <article><span className="eyebrow">01</span><h2>{headings.check}</h2><ul>{page.checkpoints[locale].map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><span className="eyebrow">02</span><h2>{headings.action}</h2><ol>{page.actions[locale].map((item) => <li key={item}>{item}</li>)}</ol></article>
          <article><span className="eyebrow">03</span><h2>{headings.avoid}</h2><ul>{page.mistakes[locale].map((item) => <li key={item}>{item}</li>)}</ul></article>
        </div>
      </section>

      <section className="section-pad compact-cta"><div className="container compact-card"><div><span className="eyebrow">{headings.cta}</span><h2>{headings.ctaText}</h2>{relatedService ? <Link className="inline-program-link" href={serviceHref(relatedService, locale)}>{headings.program}: {relatedService.navLabel[locale]} ↗</Link> : null}</div><TrackedLink className="button button-primary" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "resource_final", locale, resource: page.id }}>{headings.button}</TrackedLink></div></section>

      <section className="section-pad faq-section"><div className="container faq-grid"><div><span className="eyebrow">FAQ</span><h2>{locale === "ru" ? "Важные уточнения" : "Маңызды түсіндірмелер"}</h2></div><div className="faq-list">{page.faq[locale].map(({ question, answer }) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></div></section>
    </>
  );
}

export default async function ServicePage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const service = findServiceBySlug(locale, slug);
  const growthPage = findGrowthBySlug(locale, slug);
  if (growthPage) return <GrowthContent page={growthPage} locale={locale} />;
  if (!service) notFound();
  const related = services.filter((item) => item.id !== service.id).slice(0, 3);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faq[locale].map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } }))
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <PageTracker event="service_view" params={{ locale, service: service.id }} />
      <section className="service-hero section-pad">
        <div className="container service-hero-grid">
          <div><span className="eyebrow">{service.eyebrow[locale]} • Алматы</span><h1>{service.title[locale]}</h1><p className="hero-lead">{service.description[locale]}</p><div className="hero-actions"><TrackedLink className="button button-primary" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "service_hero", locale, service: service.id }}>{locale === "ru" ? "Пройти бесплатную диагностику" : "Тегін диагностикадан өту"}</TrackedLink><Link className="button button-ghost" href={`/${locale}#programs`}>{locale === "ru" ? "Другие программы" : "Басқа бағдарламалар"}</Link></div></div>
          <aside className="service-promise"><span>✦</span><p>{service.promise[locale]}</p><small>{locale === "ru" ? "Формат, адрес и свободное время подтверждаются при записи." : "Формат, мекенжай және бос уақыт жазылу кезінде расталады."}</small></aside>
        </div>
      </section>
      <section className="section-pad service-details">
        <div className="container three-column-copy">
          <article><span className="eyebrow">01</span><h2>{locale === "ru" ? "Что меняется" : "Не өзгереді"}</h2><ul>{service.outcomes[locale].map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><span className="eyebrow">02</span><h2>{locale === "ru" ? "Кому подходит" : "Кімге арналған"}</h2><ul>{service.suitedFor[locale].map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><span className="eyebrow">03</span><h2>{locale === "ru" ? "Как начинаем" : "Қалай бастаймыз"}</h2><ol>{service.process[locale].map((item) => <li key={item}>{item}</li>)}</ol></article>
        </div>
      </section>
      <section className="section-pad compact-cta"><div className="container compact-card"><div><span className="eyebrow">{locale === "ru" ? "Первый шаг" : "Алғашқы қадам"}</span><h2>{locale === "ru" ? "Сначала определим задачу ребёнка" : "Алдымен баланың міндетін анықтаймыз"}</h2></div><TrackedLink className="button button-primary" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "service_final", locale, service: service.id }}>{locale === "ru" ? "Начать диагностику" : "Диагностиканы бастау"}</TrackedLink></div></section>
      <section className="section-pad related-section"><div className="container"><div className="section-heading"><span className="eyebrow">{locale === "ru" ? "Также может подойти" : "Қосымша бағдарламалар"}</span><h2>{locale === "ru" ? "Связанные задачи" : "Байланысты міндеттер"}</h2></div><div className="program-grid three">{related.map((item) => <Link className="program-card" href={serviceHref(item, locale)} key={item.id}><span className="program-kicker">{item.eyebrow[locale]}</span><h3>{item.navLabel[locale]}</h3><p>{item.description[locale]}</p><span className="program-link">{locale === "ru" ? "Подробнее" : "Толығырақ"} ↗</span></Link>)}</div></div></section>
      <section className="section-pad faq-section"><div className="container faq-grid"><div><span className="eyebrow">FAQ</span><h2>{locale === "ru" ? "Перед записью" : "Жазылу алдында"}</h2></div><div className="faq-list">{service.faq[locale].map(({ question, answer }) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></div></section>
    </>
  );
}
