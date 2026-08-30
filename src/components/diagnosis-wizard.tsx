"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

const copy = {
  ru: {
    eyebrow: "Предварительная диагностика",
    title: "Соберём учебный профиль ребёнка",
    intro: "Выберите ответы, которые ближе всего к вашей ситуации. Это не экзамен и не медицинская диагностика.",
    progress: "Шаг",
    next: "Продолжить",
    back: "Назад",
    submit: "Получить предварительный профиль",
    gradeTitle: "В каком классе ребёнок?",
    grades: [["preschool", "Готовится к школе"], ["1", "1 класс"], ["2", "2 класс"], ["3", "3 класс"], ["4", "4 класс"]],
    languageTitle: "На каком языке ребёнок учится?",
    languages: [["ru", "Русский"], ["kk", "Казахский"], ["both", "Оба языка"]],
    concernTitle: "Что сейчас беспокоит больше всего?",
    concernHint: "Можно выбрать несколько вариантов",
    concerns: [["reading", "Медленно читает или не понимает текст"], ["math", "Сложно считать или решать задачи"], ["writing", "Почерк, письмо или диктанты"], ["homework", "Не делает уроки самостоятельно"], ["attention", "Быстро отвлекается и бросает"], ["confidence", "Боится ошибок и не отвечает"]],
    contactTitle: "Куда отправить рекомендации?",
    name: "Ваше имя",
    phone: "Телефон или WhatsApp",
    district: "Район или ближайшая школа",
    consent: "Согласен(на) на обработку контактных данных для ответа на заявку",
    privacy: "Политика конфиденциальности",
    error: "Проверьте телефон и согласие на обработку данных.",
    successEyebrow: "Профиль готов",
    successTitle: "Начать стоит с одного приоритетного навыка",
    successText: "По вашим ответам сначала важно уточнить базовый навык и посмотреть, как ребёнок выполняет задание без подсказки. Точный план педагог составляет после короткой очной проверки.",
    successPoints: ["не перегружать ребёнка сразу всеми предметами", "зафиксировать исходный уровень", "выбрать измеримую цель на 4 недели"],
    whatsapp: "Отправить профиль в WhatsApp",
    done: "Заявка отправлена. Мы свяжемся с вами, чтобы уточнить удобное время.",
    restart: "Пройти ещё раз"
  },
  kk: {
    eyebrow: "Алдын ала диагностика",
    title: "Баланың оқу профилін жинаймыз",
    intro: "Жағдайыңызға жақын жауаптарды таңдаңыз. Бұл емтихан да, медициналық диагностика да емес.",
    progress: "Қадам",
    next: "Жалғастыру",
    back: "Артқа",
    submit: "Алдын ала профильді алу",
    gradeTitle: "Бала қай сыныпта оқиды?",
    grades: [["preschool", "Мектепке дайындалып жүр"], ["1", "1 сынып"], ["2", "2 сынып"], ["3", "3 сынып"], ["4", "4 сынып"]],
    languageTitle: "Бала қай тілде оқиды?",
    languages: [["kk", "Қазақша"], ["ru", "Орысша"], ["both", "Екі тілде"]],
    concernTitle: "Қазір ең көп не алаңдатады?",
    concernHint: "Бірнеше нұсқаны таңдауға болады",
    concerns: [["reading", "Баяу оқиды немесе мәтінді түсінбейді"], ["math", "Санау немесе есеп шығару қиын"], ["writing", "Жазу, көркем жазу немесе диктант"], ["homework", "Үй тапсырмасын өз бетімен орындамайды"], ["attention", "Тез алаңдап, жұмысты тастайды"], ["confidence", "Қателесуден қорқып, жауап бермейді"]],
    contactTitle: "Ұсыныстарды қайда жібереміз?",
    name: "Атыңыз",
    phone: "Телефон немесе WhatsApp",
    district: "Аудан немесе жақын мектеп",
    consent: "Өтінімге жауап беру үшін байланыс деректерін өңдеуге келісемін",
    privacy: "Құпиялық саясаты",
    error: "Телефонды және деректерді өңдеуге келісімді тексеріңіз.",
    successEyebrow: "Профиль дайын",
    successTitle: "Алдымен бір басым дағдыдан бастаған дұрыс",
    successText: "Жауаптарыңыз бойынша алдымен негізгі дағдыны нақтылап, баланың тапсырманы көмексіз қалай орындайтынын көру маңызды. Нақты жоспар қысқа бетпе-бет тексеруден кейін жасалады.",
    successPoints: ["баланы барлық пәнмен бірден жүктемеу", "бастапқы деңгейді белгілеу", "4 аптаға өлшенетін мақсат таңдау"],
    whatsapp: "Профильді WhatsApp-қа жіберу",
    done: "Өтінім жіберілді. Ыңғайлы уақытты нақтылау үшін сізбен хабарласамыз.",
    restart: "Қайта өту"
  }
} as const;

type FormState = {
  grade: string;
  learningLanguage: string;
  concerns: string[];
  parentName: string;
  phone: string;
  district: string;
  consent: boolean;
  website: string;
};

const initialState: FormState = {
  grade: "",
  learningLanguage: "",
  concerns: [],
  parentName: "",
  phone: "",
  district: "",
  consent: false,
  website: ""
};

export function DiagnosisWizard({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);

  const canContinue = useMemo(() => {
    if (step === 0) return Boolean(form.grade);
    if (step === 1) return Boolean(form.learningLanguage);
    if (step === 2) return form.concerns.length > 0;
    return true;
  }, [form, step]);

  function chooseConcern(value: string) {
    setForm((current) => ({
      ...current,
      concerns: current.concerns.includes(value)
        ? current.concerns.filter((item) => item !== value)
        : [...current.concerns, value]
    }));
  }

  function moveNext() {
    if (!canContinue) return;
    if (step === 0) track("diagnostic_start", { locale });
    setStep((current) => Math.min(current + 1, 3));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setWhatsappLink(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          kind: "diagnostic",
          locale,
          source: window.location.pathname
        })
      });
      const result = (await response.json()) as {
        ok?: boolean;
        mode?: "webhook" | "whatsapp" | "preview";
        whatsappUrl?: string | null;
      };
      if (!response.ok || !result.ok) throw new Error("lead_failed");

      setWhatsappLink(result.whatsappUrl || null);
      setStatus("success");
      setStep(4);
      track("diagnostic_complete", { locale, grade: form.grade });
      if (result.mode === "webhook") {
        track("lead_submit", { locale, source: window.location.pathname });
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="wizard-shell">
      <div className="wizard-copy">
        <span className="eyebrow">{t.eyebrow}</span>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <div className="wizard-aside-card" aria-hidden="true">
          <span>1</span><i /><span>2</span><i /><span>3</span>
        </div>
      </div>
      <form className="wizard-card" onSubmit={submit}>
        {step < 4 ? (
          <div className="wizard-progress" aria-label={`${t.progress} ${step + 1} / 4`}>
            <span>{t.progress} {step + 1} / 4</span>
            <div><i style={{ width: `${((step + 1) / 4) * 100}%` }} /></div>
          </div>
        ) : null}

        {step === 0 ? (
          <fieldset>
            <legend>{t.gradeTitle}</legend>
            <div className="option-grid">
              {t.grades.map(([value, label]) => (
                <button type="button" className={form.grade === value ? "option selected" : "option"} key={value} onClick={() => setForm({ ...form, grade: value })}>{label}</button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 1 ? (
          <fieldset>
            <legend>{t.languageTitle}</legend>
            <div className="option-grid three">
              {t.languages.map(([value, label]) => (
                <button type="button" className={form.learningLanguage === value ? "option selected" : "option"} key={value} onClick={() => setForm({ ...form, learningLanguage: value })}>{label}</button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 2 ? (
          <fieldset>
            <legend>{t.concernTitle}</legend>
            <p className="field-hint">{t.concernHint}</p>
            <div className="option-grid concerns">
              {t.concerns.map(([value, label]) => (
                <button type="button" className={form.concerns.includes(value) ? "option selected" : "option"} key={value} onClick={() => chooseConcern(value)}>{label}</button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 3 ? (
          <fieldset>
            <legend>{t.contactTitle}</legend>
            <div className="form-grid">
              <label>{t.name}<input value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} autoComplete="name" /></label>
              <label>{t.phone}<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="+7 700 000 00 00" /></label>
              <label className="full">{t.district}<input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} autoComplete="off" /></label>
              <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} autoComplete="off" /></label>
              <label className="check-label full"><input required type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} /><span>{t.consent}. <Link href={`/${locale}/privacy`} target="_blank">{t.privacy}</Link></span></label>
            </div>
            {status === "error" ? <p className="form-error" role="alert">{t.error}</p> : null}
          </fieldset>
        ) : null}

        {step === 4 ? (
          <div className="wizard-result" aria-live="polite">
            <span className="eyebrow">{t.successEyebrow}</span>
            <h2>{t.successTitle}</h2>
            <p>{t.successText}</p>
            <ul>{t.successPoints.map((point) => <li key={point}>{point}</li>)}</ul>
            {whatsappLink ? <a className="button button-primary button-wide" href={whatsappLink} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_open", { locale })}>{t.whatsapp}</a> : <p className="success-note">{t.done}</p>}
            <button className="text-button" type="button" onClick={() => { setForm(initialState); setStep(0); setStatus("idle"); }}>{t.restart}</button>
          </div>
        ) : null}

        {step < 4 ? (
          <div className="wizard-actions">
            {step > 0 ? <button className="button button-ghost" type="button" onClick={() => setStep((current) => current - 1)}>{t.back}</button> : <span />}
            {step < 3 ? <button className="button button-primary" type="button" disabled={!canContinue} onClick={moveNext}>{t.next}</button> : <button className="button button-primary" type="submit" disabled={status === "loading"}>{status === "loading" ? "…" : t.submit}</button>}
          </div>
        ) : null}
      </form>
    </div>
  );
}
