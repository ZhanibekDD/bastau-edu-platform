"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

type Problem = { expression: string; answer: number };
type Operation = "addition" | "subtraction" | "mixed";

const copy = {
  ru: {
    grade: "Класс",
    operation: "Действия",
    amount: "Количество",
    operations: { addition: "Сложение", subtraction: "Вычитание", mixed: "Смешанные" },
    generate: "Создать задания",
    show: "Показать ответы",
    hide: "Скрыть ответы",
    print: "Распечатать",
    empty: "Настройте лист и нажмите «Создать задания».",
    note: "Если ребёнок допускает несколько однотипных ошибок подряд, остановитесь и разберите способ решения, а не увеличивайте количество примеров."
  },
  kk: {
    grade: "Сынып",
    operation: "Амалдар",
    amount: "Саны",
    operations: { addition: "Қосу", subtraction: "Азайту", mixed: "Аралас" },
    generate: "Тапсырма құру",
    show: "Жауаптарды көрсету",
    hide: "Жауаптарды жасыру",
    print: "Басып шығару",
    empty: "Парақты баптап, «Тапсырма құру» түймесін басыңыз.",
    note: "Бала бірнеше бірдей қате жасаса, тапсырманы көбейтпей, тоқтап шешу тәсілін талдаңыз."
  }
} as const;

const limits: Record<number, number> = { 1: 20, 2: 100, 3: 1000, 4: 10000 };

function randomInt(max: number) {
  return Math.floor(Math.random() * (max + 1));
}

function makeProblem(grade: number, operation: Operation): Problem {
  const selected = operation === "mixed" ? (Math.random() > 0.5 ? "addition" : "subtraction") : operation;
  const max = limits[grade];
  const first = randomInt(max);
  const second = randomInt(max);

  if (selected === "subtraction") {
    const larger = Math.max(first, second);
    const smaller = Math.min(first, second);
    return { expression: `${larger} − ${smaller} =`, answer: larger - smaller };
  }

  const safeSecond = Math.min(second, max - first);
  return { expression: `${first} + ${safeSecond} =`, answer: first + safeSecond };
}

export function MathPracticeGenerator({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [grade, setGrade] = useState(1);
  const [operation, setOperation] = useState<Operation>("mixed");
  const [amount, setAmount] = useState(10);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [answersVisible, setAnswersVisible] = useState(false);

  function generate() {
    setProblems(Array.from({ length: amount }, () => makeProblem(grade, operation)));
    setAnswersVisible(false);
    track("tool_use", { locale, tool: "math-generator", grade, operation, amount });
  }

  return (
    <div className="tool-shell math-tool">
      <div className="tool-controls no-print">
        <label>{t.grade}<select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>{[1, 2, 3, 4].map((value) => <option value={value} key={value}>{value}</option>)}</select></label>
        <label>{t.operation}<select value={operation} onChange={(event) => setOperation(event.target.value as Operation)}>{Object.entries(t.operations).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        <label>{t.amount}<select value={amount} onChange={(event) => setAmount(Number(event.target.value))}>{[10, 20, 30].map((value) => <option value={value} key={value}>{value}</option>)}</select></label>
        <button className="button button-primary" type="button" onClick={generate}>{t.generate}</button>
      </div>

      {problems.length ? (
        <>
          <div className="practice-sheet" aria-live="polite">
            <div className="practice-sheet-heading"><strong>OQY BALAM</strong><span>{locale === "ru" ? `${grade} класс • математика` : `${grade} сынып • математика`}</span></div>
            <ol>{problems.map((problem, index) => <li key={`${problem.expression}-${index}`}><span>{problem.expression}</span><strong className={answersVisible ? "answer visible" : "answer"}>{problem.answer}</strong></li>)}</ol>
          </div>
          <div className="tool-actions no-print">
            <button className="button button-ghost" type="button" onClick={() => setAnswersVisible((value) => !value)}>{answersVisible ? t.hide : t.show}</button>
            <button className="button button-dark" type="button" onClick={() => window.print()}>{t.print}</button>
          </div>
        </>
      ) : <p className="tool-empty">{t.empty}</p>}
      <p className="tool-note no-print">{t.note}</p>
    </div>
  );
}
