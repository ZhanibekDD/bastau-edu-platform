"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

const copy = {
  ru: {
    print: "Сохранить или распечатать",
    share: "Поделиться ссылкой",
    shared: "Ссылка скопирована",
    shareTitle: "Паспорт учебного старта OQY BALAM"
  },
  kk: {
    print: "Сақтау немесе басып шығару",
    share: "Сілтемемен бөлісу",
    shared: "Сілтеме көшірілді",
    shareTitle: "OQY BALAM оқу бастамасының паспорты"
  }
} as const;

export function DiagnosticResultActions({ locale, priority }: { locale: Locale; priority: string }) {
  const t = copy[locale];
  const [notice, setNotice] = useState("");

  function printResult() {
    track("diagnostic_result_print", { locale, priority });
    window.print();
  }

  async function shareResult() {
    track("diagnostic_result_share", { locale, priority });
    const data = { title: t.shareTitle, url: window.location.href };

    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice(t.shared);
    } catch {
      setNotice(window.location.href);
    }
  }

  return (
    <div className="diagnostic-result-actions no-print">
      <button className="button button-primary" type="button" onClick={printResult}>{t.print}</button>
      <button className="button button-ghost" type="button" onClick={shareResult}>{t.share}</button>
      <span aria-live="polite">{notice}</span>
    </div>
  );
}
