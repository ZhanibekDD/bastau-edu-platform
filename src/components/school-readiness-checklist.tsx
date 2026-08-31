"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

type Answer = "yes" | "sometimes" | "not-yet";

const copy = {
  ru: {
    statements: [
      "Понимает инструкцию из двух последовательных действий",
      "Может несколько минут выполнять задание без постоянной подсказки",
      "Рассказывает о событии несколькими связанными предложениями",
      "Различает больше, меньше и поровну на предметах",
      "Замечает простой порядок или закономерность",
      "Может аккуратно обвести, провести линию и скопировать простой знак",
      "Сам собирает нужные вещи и завершает начатое с напоминанием",
      "Спокойно просит помощь и пробует исправить ошибку"
    ],
    labels: { yes: "Да", sometimes: "Иногда", "not-yet": "Пока нет" },
    calculate: "Показать результат",
    incomplete: "Ответьте на все пункты — здесь нет правильных или неправильных ответов.",
    results: {
      strong: ["Базовые навыки выглядят устойчиво", "Это не гарантия лёгкой адаптации, но большинство наблюдаемых навыков уже проявляется. Выберите 1–2 пункта «Иногда» для спокойной практики."],
      developing: ["Есть навыки, которые стоит укрепить", "Не нужно учить всю программу заранее. Выберите один повторяющийся пункт и тренируйте его короткими игровыми заданиями."],
      support: ["Полезно уточнить исходный уровень", "Несколько навыков пока требуют опоры. Очная педагогическая проверка поможет выбрать приоритет без перегрузки ребёнка."]
    },
    disclaimer: "Чек-лист основан на бытовых наблюдениях родителя и не является медицинской или психологической диагностикой."
  },
  kk: {
    statements: [
      "Екі кезекті әрекеттен тұратын нұсқауды түсінеді",
      "Бірнеше минут тұрақты көмексіз тапсырма орындай алады",
      "Оқиғаны бірнеше байланысты сөйлеммен айтады",
      "Заттар арқылы көп, аз және теңді ажыратады",
      "Қарапайым реттілікті немесе заңдылықты байқайды",
      "Сызықты ұқыпты жүргізіп, қарапайым белгіні көшіре алады",
      "Қажетті заттарын жинап, еске салумен бастағанын аяқтайды",
      "Көмек сұрап, қатесін түзетуге сабырмен тырысады"
    ],
    labels: { yes: "Иә", sometimes: "Кейде", "not-yet": "Әзірге жоқ" },
    calculate: "Нәтижені көрсету",
    incomplete: "Барлық тармаққа жауап беріңіз — мұнда дұрыс не қате жауап жоқ.",
    results: {
      strong: ["Негізгі дағдылар тұрақты көрінеді", "Бұл оңай бейімделуге кепіл емес, бірақ бақыланатын дағдылардың көбі көрінеді. «Кейде» деген 1–2 тармақты жайлы жаттықтырыңыз."],
      developing: ["Кейбір дағдыларды нығайтқан пайдалы", "Барлық бағдарламаны алдын ала үйретудің қажеті жоқ. Бір қайталанатын тармақты таңдап, қысқа ойын тапсырмасымен жаттықтырыңыз."],
      support: ["Бастапқы деңгейді нақтылаған пайдалы", "Бірнеше дағдыға әзірге тірек қажет. Бетпе-бет педагогикалық тексеру баланы жүктемей басымдық таңдауға көмектеседі."]
    },
    disclaimer: "Чек-парақ ата-ананың күнделікті бақылауына негізделген және медициналық не психологиялық диагностика емес."
  }
} as const;

export function SchoolReadinessChecklist({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [showResult, setShowResult] = useState(false);

  const completed = Object.keys(answers).length === t.statements.length;
  const score = Object.values(answers).reduce((total, answer) => total + (answer === "yes" ? 2 : answer === "sometimes" ? 1 : 0), 0);
  const resultKey = score >= 13 ? "strong" : score >= 8 ? "developing" : "support";
  const result = t.results[resultKey];

  function calculate() {
    setShowResult(true);
    if (completed) track("tool_use", { locale, tool: "school-readiness", result: resultKey });
  }

  return (
    <div className="tool-shell readiness-tool">
      <ol className="checklist-items">
        {t.statements.map((statement, index) => (
          <li key={statement}>
            <p><span>{String(index + 1).padStart(2, "0")}</span>{statement}</p>
            <div role="group" aria-label={statement}>
              {(Object.keys(t.labels) as Answer[]).map((answer) => <button type="button" className={answers[index] === answer ? "choice-chip selected" : "choice-chip"} key={answer} onClick={() => { setAnswers((current) => ({ ...current, [index]: answer })); setShowResult(false); }}>{t.labels[answer]}</button>)}
            </div>
          </li>
        ))}
      </ol>
      <button className="button button-primary" type="button" onClick={calculate}>{t.calculate}</button>
      {showResult ? completed ? <div className={`tool-result result-${resultKey}`} aria-live="polite"><span>{score} / 16</span><h2>{result[0]}</h2><p>{result[1]}</p></div> : <p className="form-error" role="alert">{t.incomplete}</p> : null}
      <p className="tool-note">{t.disclaimer}</p>
    </div>
  );
}
