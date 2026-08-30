import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiagnosisWizard } from "@/components/diagnosis-wizard";
import { isLocale, type Locale } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const title = locale === "ru" ? "Бесплатная предварительная диагностика знаний" : "Білімді тегін алдын ала диагностикалау";
  const description = locale === "ru" ? "Короткий учебный профиль для ребёнка дошкольного возраста или ученика 1–4 класса." : "Мектепалды жастағы немесе 1–4 сыныптағы балаға арналған қысқа оқу профилі.";
  return { title, description, alternates: { canonical: absoluteUrl(`/${locale}/diagnostika`), languages: { ru: absoluteUrl("/ru/diagnostika"), kk: absoluteUrl("/kk/diagnostika") } } };
}

export default async function DiagnosisPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  return <section className="section-pad wizard-section"><div className="container"><DiagnosisWizard locale={rawLocale} /></div></section>;
}
