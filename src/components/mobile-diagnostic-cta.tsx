"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { TrackedLink } from "@/components/tracked-link";

const copy = {
  ru: { label: "Бесплатная диагностика", note: "5 шагов · без экзамена" },
  kk: { label: "Тегін диагностика", note: "5 қадам · емтихансыз" }
} as const;

export function MobileDiagnosticCta({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const t = copy[locale];

  if (pathname.includes("/diagnostika") || pathname.includes("/privacy")) return null;

  return (
    <>
      <aside className="mobile-diagnostic-cta" aria-label={t.label}>
        <div><strong>{t.label}</strong><small>{t.note}</small></div>
        <TrackedLink
          className="button button-primary button-small"
          href={`/${locale}/diagnostika`}
          event="diagnostic_cta_click"
          params={{ placement: "mobile_sticky", locale }}
        >
          {locale === "ru" ? "Начать" : "Бастау"}
        </TrackedLink>
      </aside>
      <div className="mobile-diagnostic-cta-spacer" aria-hidden="true" />
    </>
  );
}
