import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiagnosticResultActions } from "@/components/diagnostic-result-actions";
import { diagnosticResultSlug, parseDiagnosticResult } from "@/lib/diagnostic-profile";
import { isLocale, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import { TrackedLink } from "@/components/tracked-link";

type PageProps = {
  params: Promise<{ locale: string; result: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const copy = {
  ru: {
    title: "Паспорт учебного старта",
    description: "Персональный предварительный маршрут после онлайн-диагностики OQY BALAM.",
    eyebrow: "Результат предварительной диагностики",
    intro: "Краткая памятка для разговора с педагогом и спокойного первого шага дома.",
    grade: "Класс / этап",
    language: "Язык обучения",
    priority: "Первый навык для уточнения",
    actions: "Что можно проверить сначала",
    secondary: "Дополнительно обсудить",
    disclaimer: "Это не оценка способностей, медицинское заключение или готовая учебная программа. Точный план составляется после короткого задания и наблюдения педагога.",
    ctaTitle: "Уточнить маршрут на бесплатной диагностике",
    ctaText: "Педагог проверит приоритетный навык на коротком задании и поможет определить следующий шаг.",
    cta: "Выбрать удобное время",
    brandLine: "Учебный маршрут ребёнка"
  },
  kk: {
    title: "Оқу бастамасының паспорты",
    description: "OQY BALAM онлайн-диагностикасынан кейінгі жеке алдын ала бағыт.",
    eyebrow: "Алдын ала диагностика нәтижесі",
    intro: "Педагогпен сөйлесуге және үйдегі тыныш алғашқы қадамға арналған қысқа жадынама.",
    grade: "Сынып / кезең",
    language: "Оқу тілі",
    priority: "Алдымен нақтылайтын дағды",
    actions: "Алдымен нені тексеруге болады",
    secondary: "Қосымша талқылау",
    disclaimer: "Бұл қабілет бағасы, медициналық қорытынды немесе дайын оқу бағдарламасы емес. Нақты жоспар қысқа тапсырма мен педагог бақылауынан кейін жасалады.",
    ctaTitle: "Тегін диагностикада бағытты нақтылау",
    ctaText: "Педагог басым дағдыны қысқа тапсырмамен тексеріп, келесі қадамды анықтауға көмектеседі.",
    cta: "Ыңғайлы уақытты таңдау",
    brandLine: "Баланың оқу бағыты"
  }
} as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale, result } = await params;
  if (!isLocale(rawLocale) || result !== diagnosticResultSlug(rawLocale)) return {};
  const t = copy[rawLocale];

  return {
    title: t.title,
    description: t.description,
    robots: { index: false, follow: false, nocache: true }
  };
}

export default async function DiagnosticResultPage({ params, searchParams }: PageProps) {
  const [{ locale: rawLocale, result: resultSlug }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(rawLocale) || resultSlug !== diagnosticResultSlug(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const result = parseDiagnosticResult(locale, query);
  if (!result) notFound();

  const t = copy[locale];

  return (
    <section className="section-pad diagnostic-result-section">
      <div className="container narrow">
        <article className="diagnostic-passport">
          <header className="diagnostic-passport-header">
            <div className="diagnostic-passport-brand">
              <span className="brand-mark" aria-hidden="true">O</span>
              <div><strong>{siteConfig.brandName}</strong><small>{t.brandLine}</small></div>
            </div>
            <span className="diagnostic-passport-tag">01</span>
          </header>

          <span className="eyebrow">{t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p className="diagnostic-passport-intro">{t.intro}</p>

          <dl className="diagnostic-passport-facts">
            <div><dt>{t.grade}</dt><dd>{result.gradeLabel}</dd></div>
            <div><dt>{t.language}</dt><dd>{result.learningLanguageLabel}</dd></div>
          </dl>

          <section className="diagnostic-passport-priority">
            <span>{t.priority}</span>
            <h2>{result.profile.title}</h2>
            <p>{result.profile.summary}</p>
          </section>

          <section className="diagnostic-passport-steps">
            <h2>{t.actions}</h2>
            <ol>{result.profile.actions.map((action) => <li key={action}>{action}</li>)}</ol>
          </section>

          {result.profile.secondaryLabels.length ? (
            <section className="diagnostic-passport-secondary">
              <strong>{t.secondary}</strong>
              <p>{result.profile.secondaryLabels.join(" • ")}</p>
            </section>
          ) : null}

          <p className="diagnostic-passport-disclaimer">{t.disclaimer}</p>
          <DiagnosticResultActions locale={locale} priority={result.profile.id} />

          <section className="diagnostic-passport-cta no-print">
            <div><h2>{t.ctaTitle}</h2><p>{t.ctaText}</p></div>
            <TrackedLink className="button button-dark" href={`/${locale}/diagnostika`} event="diagnostic_cta_click" params={{ placement: "result_passport", locale, priority: result.profile.id }}>{t.cta}</TrackedLink>
          </section>
        </article>
      </div>
    </section>
  );
}
