"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { buildDiagnosticProfile, buildDiagnosticResultHref } from "@/lib/diagnostic-profile";
import { clearDiagnosticDraft, readDiagnosticDraft, saveDiagnosticDraft } from "@/lib/diagnostic-draft";
import { readAttribution } from "@/lib/attribution";

const copy = {
  ru: {
    eyebrow: "Предварительная диагностика",
    title: "Соберём учебный профиль ребёнка",
    intro: "Выберите ответы, которые ближе всего к вашей ситуации. Это не экзамен и не медицинская диагностика.",
    progress: "Шаг",
    next: "Продолжить",
    back: "Назад",
    submit: "Отправить рекомендации",
    gradeTitle: "В каком классе ребёнок?",
    grades: [["preschool", "Готовится к школе"], ["1", "1 класс"], ["2", "2 класс"], ["3", "3 класс"], ["4", "4 класс"]],
    languageTitle: "На каком языке ребёнок учится?",
    languages: [["ru", "Русский"], ["kk", "Казахский"], ["both", "Оба языка"]],
    concernTitle: "Что сейчас беспокоит больше всего?",
    concernHint: "Можно выбрать несколько вариантов",
    concerns: [["reading", "Медленно читает или не понимает текст"], ["math", "Сложно считать или решать задачи"], ["writing", "Почерк, письмо или диктанты"], ["homework", "Не делает уроки самостоятельно"], ["attention", "Быстро отвлекается и бросает"], ["confidence", "Боится ошибок и не отвечает"]],
    profileEyebrow: "Предварительный маршрут",
    profileIntro: "Это не оценка способностей. По выбранным ответам мы определили первый навык, который стоит уточнить.",
    firstSteps: "Первые безопасные шаги",
    secondary: "Также важно обсудить",
    profileDisclaimer: "Точный план составляется только после короткого задания и наблюдения педагога.",
    passport: "Открыть и распечатать паспорт",
    contactTitle: "Куда отправить профиль и предложить время?",
    name: "Ваше имя",
    phone: "Телефон или WhatsApp",
    district: "Район или ближайшая школа",
    preferredTime: "Когда обычно удобно заниматься?",
    preferredTimes: [["morning", "Утро"], ["afternoon", "После обеда"], ["evening", "Вечер"], ["weekend", "Выходные"], ["unsure", "Пока не знаю"]],
    consent: "Согласен(на) на обработку контактных данных для ответа на заявку",
    privacy: "Политика конфиденциальности",
    errorValidation: "Проверьте телефон, выбранное время и согласие на обработку данных.",
    errorRateLimit: "Слишком много попыток. Подождите несколько минут и отправьте снова.",
    errorDelivery: "Сервис отправки временно недоступен. Ваши ответы сохранены в этой вкладке — попробуйте немного позже.",
    errorNetwork: "Не удалось связаться с сервером. Проверьте интернет и попробуйте снова.",
    successEyebrow: "Следующий шаг",
    successTitle: "Профиль сохранён",
    successText: "Мы получили исходную информацию. Следующий шаг — уточнить удобное время и проверить приоритетный навык на коротком задании.",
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
    submit: "Ұсыныстарды жіберу",
    gradeTitle: "Бала қай сыныпта оқиды?",
    grades: [["preschool", "Мектепке дайындалып жүр"], ["1", "1 сынып"], ["2", "2 сынып"], ["3", "3 сынып"], ["4", "4 сынып"]],
    languageTitle: "Бала қай тілде оқиды?",
    languages: [["kk", "Қазақша"], ["ru", "Орысша"], ["both", "Екі тілде"]],
    concernTitle: "Қазір ең көп не алаңдатады?",
    concernHint: "Бірнеше нұсқаны таңдауға болады",
    concerns: [["reading", "Баяу оқиды немесе мәтінді түсінбейді"], ["math", "Санау немесе есеп шығару қиын"], ["writing", "Жазу, көркем жазу немесе диктант"], ["homework", "Үй тапсырмасын өз бетімен орындамайды"], ["attention", "Тез алаңдап, жұмысты тастайды"], ["confidence", "Қателесуден қорқып, жауап бермейді"]],
    profileEyebrow: "Алдын ала бағыт",
    profileIntro: "Бұл қабілет бағасы емес. Таңдалған жауаптар бойынша алдымен нақтылау қажет дағдыны белгіледік.",
    firstSteps: "Алғашқы қауіпсіз қадамдар",
    secondary: "Сонымен бірге талқылау керек",
    profileDisclaimer: "Нақты жоспар қысқа тапсырма мен педагог бақылауынан кейін ғана жасалады.",
    passport: "Паспортты ашу және басып шығару",
    contactTitle: "Профильді қайда жіберіп, уақыт ұсынамыз?",
    name: "Атыңыз",
    phone: "Телефон немесе WhatsApp",
    district: "Аудан немесе жақын мектеп",
    preferredTime: "Әдетте қай уақытта сабақ ыңғайлы?",
    preferredTimes: [["morning", "Таңертең"], ["afternoon", "Түстен кейін"], ["evening", "Кешке"], ["weekend", "Демалыс күндері"], ["unsure", "Әзірге білмеймін"]],
    consent: "Өтінімге жауап беру үшін байланыс деректерін өңдеуге келісемін",
    privacy: "Құпиялық саясаты",
    errorValidation: "Телефонды, ыңғайлы уақытты және деректерді өңдеуге келісімді тексеріңіз.",
    errorRateLimit: "Әрекет тым көп. Бірнеше минут күтіп, қайта жіберіңіз.",
    errorDelivery: "Жіберу қызметі уақытша қолжетімсіз. Жауаптарыңыз осы бетте сақталды — сәл кейінірек қайталап көріңіз.",
    errorNetwork: "Серверге қосылу мүмкін болмады. Интернетті тексеріп, қайта көріңіз.",
    successEyebrow: "Келесі қадам",
    successTitle: "Профиль сақталды",
    successText: "Бастапқы ақпаратты алдық. Келесі қадам — ыңғайлы уақытты нақтылап, басым дағдыны қысқа тапсырмамен тексеру.",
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
  preferredTime: string;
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
  preferredTime: "",
  consent: false,
  website: ""
};

export function DiagnosisWizard({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorKind, setErrorKind] = useState<"validation" | "rate_limit" | "delivery" | "network" | null>(null);
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);
  const [draftReady, setDraftReady] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const submissionIdRef = useRef("");
  const profile = useMemo(() => buildDiagnosticProfile(locale, form.concerns), [form.concerns, locale]);
  const resultHref = useMemo(() => buildDiagnosticResultHref(locale, {
    grade: form.grade,
    learningLanguage: form.learningLanguage,
    concerns: form.concerns
  }), [form.concerns, form.grade, form.learningLanguage, locale]);

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const draft = readDiagnosticDraft();
      if (draft) {
        setForm((current) => ({
          ...current,
          grade: draft.grade,
          learningLanguage: draft.learningLanguage,
          concerns: draft.concerns
        }));
        setStep(draft.step);
      }
      setDraftReady(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  useEffect(() => {
    if (!draftReady || status === "success") return;
    saveDiagnosticDraft({
      grade: form.grade,
      learningLanguage: form.learningLanguage,
      concerns: form.concerns,
      step: Math.min(step, 3)
    });
  }, [draftReady, form.concerns, form.grade, form.learningLanguage, status, step]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    panelRef.current?.focus();
  }, [step]);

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
    if (step === 2) track("diagnostic_complete", { locale, grade: form.grade, priority: profile.id });
    setStep((current) => Math.min(current + 1, 4));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submissionIdRef.current) submissionIdRef.current = crypto.randomUUID();
    setStatus("loading");
    setErrorKind(null);
    setWhatsappLink(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          submissionId: submissionIdRef.current,
          ...readAttribution(),
          kind: "diagnostic",
          locale,
          source: window.location.pathname
        })
      });
      const result = (await response.json()) as {
        ok?: boolean;
        mode?: "webhook" | "stored" | "whatsapp" | "preview";
        whatsappUrl?: string | null;
        errors?: string[];
      };
      if (!response.ok || !result.ok) {
        const errors = result.errors || [];
        setErrorKind(
          errors.includes("rate_limit")
            ? "rate_limit"
            : errors.some((error) => error === "delivery_not_configured" || error === "delivery_failed")
              ? "delivery"
              : "validation"
        );
        setStatus("error");
        return;
      }

      setWhatsappLink(result.whatsappUrl || null);
      setStatus("success");
      setStep(5);
      clearDiagnosticDraft();
      if (result.mode === "webhook" || result.mode === "stored") {
        track("lead_submit", { locale, source: window.location.pathname });
      }
    } catch {
      setErrorKind("network");
      setStatus("error");
    }
  }

  const errorMessage = errorKind === "rate_limit"
    ? t.errorRateLimit
    : errorKind === "delivery"
      ? t.errorDelivery
      : errorKind === "network"
        ? t.errorNetwork
        : t.errorValidation;

  return (
    <div className="wizard-shell">
      <div className="wizard-copy">
        <span className="eyebrow">{t.eyebrow}</span>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <div className="wizard-aside-card" aria-hidden="true">
          <span>1</span><i /><span>2</span><i /><span>3</span><i /><span>4</span><i /><span>5</span>
        </div>
      </div>
      <form className="wizard-card" onSubmit={submit}>
        {step < 5 ? (
          <div className="wizard-progress" aria-label={`${t.progress} ${step + 1} / 5`}>
            <span>{t.progress} {step + 1} / 5</span>
            <div><i style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
          </div>
        ) : null}

        <div className="wizard-panel" ref={panelRef} tabIndex={-1}>
        {step === 0 ? (
          <fieldset>
            <legend>{t.gradeTitle}</legend>
            <div className="option-grid">
              {t.grades.map(([value, label]) => (
                <button type="button" aria-pressed={form.grade === value} className={form.grade === value ? "option selected" : "option"} key={value} onClick={() => setForm({ ...form, grade: value })}>{label}</button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 1 ? (
          <fieldset>
            <legend>{t.languageTitle}</legend>
            <div className="option-grid three">
              {t.languages.map(([value, label]) => (
                <button type="button" aria-pressed={form.learningLanguage === value} className={form.learningLanguage === value ? "option selected" : "option"} key={value} onClick={() => setForm({ ...form, learningLanguage: value })}>{label}</button>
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
                <button type="button" aria-pressed={form.concerns.includes(value)} className={form.concerns.includes(value) ? "option selected" : "option"} key={value} onClick={() => chooseConcern(value)}>{label}</button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 3 ? (
          <div className="wizard-profile-preview" aria-live="polite">
            <span className="eyebrow">{t.profileEyebrow}</span>
            <h2>{profile.title}</h2>
            <p>{t.profileIntro}</p>
            <p>{profile.summary}</p>
            <strong>{t.firstSteps}</strong>
            <ol>{profile.actions.map((action) => <li key={action}>{action}</li>)}</ol>
            {profile.secondaryLabels.length ? <div className="profile-secondary"><strong>{t.secondary}</strong><p>{profile.secondaryLabels.join(" • ")}</p></div> : null}
            <small>{t.profileDisclaimer}</small>
            <a
              className="button button-ghost profile-passport-link"
              href={resultHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("diagnostic_result_open", { locale, grade: form.grade, priority: profile.id })}
            >
              {t.passport}
            </a>
          </div>
        ) : null}

        {step === 4 ? (
          <fieldset>
            <legend>{t.contactTitle}</legend>
            <div className="form-grid">
              <label>{t.name}<input value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} autoComplete="name" /></label>
              <label>{t.phone}<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="+7 700 000 00 00" /></label>
              <label className="full">{t.district}<input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} autoComplete="off" /></label>
              <label className="full">{t.preferredTime}<select required value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}><option value="" disabled>—</option>{t.preferredTimes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
              <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} autoComplete="off" /></label>
              <label className="check-label full"><input required type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} /><span>{t.consent}. <Link href={`/${locale}/privacy`} target="_blank">{t.privacy}</Link></span></label>
            </div>
            {status === "error" ? <p className="form-error" role="alert">{errorMessage}</p> : null}
          </fieldset>
        ) : null}

        {step === 5 ? (
          <div className="wizard-result" aria-live="polite">
            <span className="eyebrow">{t.successEyebrow}</span>
            <h2>{t.successTitle}</h2>
            <p>{t.successText}</p>
            {whatsappLink ? <a className="button button-primary button-wide" href={whatsappLink} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_open", { locale })}>{t.whatsapp}</a> : <p className="success-note">{t.done}</p>}
            <button className="text-button" type="button" onClick={() => { clearDiagnosticDraft(); submissionIdRef.current = ""; setForm(initialState); setStep(0); setStatus("idle"); setErrorKind(null); }}>{t.restart}</button>
          </div>
        ) : null}
        </div>

        {step < 5 ? (
          <div className="wizard-actions">
            {step > 0 ? <button className="button button-ghost" type="button" onClick={() => setStep((current) => current - 1)}>{t.back}</button> : <span />}
            {step < 4 ? <button className="button button-primary" type="button" disabled={!canContinue} onClick={moveNext}>{t.next}</button> : <button className="button button-primary" type="submit" disabled={status === "loading"}>{status === "loading" ? "…" : t.submit}</button>}
          </div>
        ) : null}
      </form>
    </div>
  );
}
