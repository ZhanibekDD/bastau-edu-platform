import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PageTracker } from "@/components/page-tracker";
import { findServiceBySlug, serviceHref, services } from "@/lib/content";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => services.map((service) => ({ locale, slug: service.slug[locale] })));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const service = findServiceBySlug(locale, slug);
  if (!service) return {};
  const title = service.title[locale];
  const description = service.description[locale];
  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(serviceHref(service, locale)),
      languages: { ru: absoluteUrl(serviceHref(service, "ru")), kk: absoluteUrl(serviceHref(service, "kk")) }
    },
    openGraph: { title, description, url: absoluteUrl(serviceHref(service, locale)) }
  };
}

export default async function ServicePage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const service = findServiceBySlug(locale, slug);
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
          <div><span className="eyebrow">{service.eyebrow[locale]} • Алматы</span><h1>{service.title[locale]}</h1><p className="hero-lead">{service.description[locale]}</p><div className="hero-actions"><Link className="button button-primary" href={`/${locale}/diagnostika`}>{locale === "ru" ? "Пройти бесплатную диагностику" : "Тегін диагностикадан өту"}</Link><Link className="button button-ghost" href={`/${locale}#programs`}>{locale === "ru" ? "Другие программы" : "Басқа бағдарламалар"}</Link></div></div>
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
      <section className="section-pad compact-cta"><div className="container compact-card"><div><span className="eyebrow">{locale === "ru" ? "Первый шаг" : "Алғашқы қадам"}</span><h2>{locale === "ru" ? "Сначала определим задачу ребёнка" : "Алдымен баланың міндетін анықтаймыз"}</h2></div><Link className="button button-primary" href={`/${locale}/diagnostika`}>{locale === "ru" ? "Начать диагностику" : "Диагностиканы бастау"}</Link></div></section>
      <section className="section-pad related-section"><div className="container"><div className="section-heading"><span className="eyebrow">{locale === "ru" ? "Также может подойти" : "Қосымша бағдарламалар"}</span><h2>{locale === "ru" ? "Связанные задачи" : "Байланысты міндеттер"}</h2></div><div className="program-grid three">{related.map((item) => <Link className="program-card" href={serviceHref(item, locale)} key={item.id}><span className="program-kicker">{item.eyebrow[locale]}</span><h3>{item.navLabel[locale]}</h3><p>{item.description[locale]}</p><span className="program-link">{locale === "ru" ? "Подробнее" : "Толығырақ"} ↗</span></Link>)}</div></div></section>
      <section className="section-pad faq-section"><div className="container faq-grid"><div><span className="eyebrow">FAQ</span><h2>{locale === "ru" ? "Перед записью" : "Жазылу алдында"}</h2></div><div className="faq-list">{service.faq[locale].map(({ question, answer }) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></div></section>
    </>
  );
}
