import type { Locale } from "@/lib/i18n";

export const leadKinds = ["diagnostic", "callback"] as const;
export type LeadKind = (typeof leadKinds)[number];

export interface LeadInput {
  submissionId: string;
  kind: LeadKind;
  locale: Locale;
  parentName: string;
  phone: string;
  grade: string;
  learningLanguage: string;
  concerns: string[];
  district: string;
  preferredTime: string;
  source: string;
  landingPage: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  referrerHost: string;
  consent: boolean;
  website?: string;
}

export interface ValidationResult {
  ok: boolean;
  value?: LeadInput;
  errors: string[];
}

const gradeLabels: Record<Locale, Record<string, string>> = {
  ru: { preschool: "Подготовка к школе", "1": "1 класс", "2": "2 класс", "3": "3 класс", "4": "4 класс" },
  kk: { preschool: "Мектепке дайындық", "1": "1 сынып", "2": "2 сынып", "3": "3 сынып", "4": "4 сынып" }
};

const languageLabels: Record<Locale, Record<string, string>> = {
  ru: { ru: "Русский", kk: "Казахский", both: "Русский и казахский" },
  kk: { ru: "Орысша", kk: "Қазақша", both: "Қазақша және орысша" }
};

const concernLabels: Record<Locale, Record<string, string>> = {
  ru: {
    reading: "чтение и понимание текста",
    math: "математика и задачи",
    writing: "письмо и диктант",
    homework: "самостоятельное выполнение уроков",
    attention: "внимание и завершение задания",
    confidence: "уверенность и страх ошибок"
  },
  kk: {
    reading: "оқу және мәтінді түсіну",
    math: "математика және есептер",
    writing: "жазу және диктант",
    homework: "үй тапсырмасын өз бетінше орындау",
    attention: "зейін және тапсырманы аяқтау",
    confidence: "сенімділік және қателесуден қорқу"
  }
};

const preferredTimeLabels: Record<Locale, Record<string, string>> = {
  ru: { morning: "утро", afternoon: "после обеда", evening: "вечер", weekend: "выходные", unsure: "пока не определились" },
  kk: { morning: "таңертең", afternoon: "түстен кейін", evening: "кешке", weekend: "демалыс күндері", unsure: "әзірге анықталмады" }
};

const concernIds = new Set(Object.keys(concernLabels.ru));

function labelFor(map: Record<Locale, Record<string, string>>, locale: Locale, value: string) {
  return map[locale][value] || value || "—";
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string"
    ? value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLength)
    : "";
}

export function normalizePhone(value: unknown) {
  return cleanText(value, 32).replace(/[^\d+]/g, "");
}

export function validateLead(input: unknown): ValidationResult {
  if (!input || typeof input !== "object") {
    return { ok: false, errors: ["invalid_payload"] };
  }

  const raw = input as Record<string, unknown>;
  const phone = normalizePhone(raw.phone);
  const locale = raw.locale === "kk" ? "kk" : "ru";
  const kind = raw.kind === "callback" ? "callback" : "diagnostic";
  const concerns = Array.isArray(raw.concerns)
    ? raw.concerns.map((item) => cleanText(item, 60)).filter((item) => concernIds.has(item)).slice(0, 6)
    : [];

  const value: LeadInput = {
    submissionId: cleanText(raw.submissionId, 64),
    kind,
    locale,
    parentName: cleanText(raw.parentName, 80),
    phone,
    grade: cleanText(raw.grade, 32),
    learningLanguage: cleanText(raw.learningLanguage, 32),
    concerns,
    district: cleanText(raw.district, 100),
    preferredTime: cleanText(raw.preferredTime, 32),
    source: cleanText(raw.source, 180),
    landingPage: cleanText(raw.landingPage, 180),
    utmSource: cleanText(raw.utmSource, 80),
    utmMedium: cleanText(raw.utmMedium, 80),
    utmCampaign: cleanText(raw.utmCampaign, 120),
    referrerHost: cleanText(raw.referrerHost, 120),
    consent: raw.consent === true,
    website: cleanText(raw.website, 100)
  };

  const errors: string[] = [];
  const phoneDigits = phone.replace(/\D/g, "");

  if (value.website) errors.push("spam");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.submissionId)) errors.push("submissionId");
  if (phoneDigits.length < 10 || phoneDigits.length > 15) errors.push("phone");
  if (!value.consent) errors.push("consent");
  if (kind === "diagnostic" && !gradeLabels[locale][value.grade]) errors.push("grade");
  if (kind === "diagnostic" && !languageLabels[locale][value.learningLanguage]) errors.push("learningLanguage");
  if (kind === "diagnostic" && value.concerns.length === 0) errors.push("concerns");
  if (kind === "diagnostic" && !preferredTimeLabels[locale][value.preferredTime]) errors.push("preferredTime");

  return { ok: errors.length === 0, value, errors };
}

export function leadMessage(lead: LeadInput) {
  const labels = localizedLeadDetails(lead);
  if (lead.locale === "kk") {
    return [
      "Сәлеметсіз бе! Балама тегін алдын ала диагностика керек.",
      `Сыныбы/жасы: ${labels.grade}`,
      `Оқу тілі: ${labels.learningLanguage}`,
      `Қиындықтар: ${labels.concerns.join(", ") || "—"}`,
      `Аудан/мектеп маңы: ${lead.district || "—"}`,
      `Ыңғайлы уақыт: ${labels.preferredTime}`
    ].join("\n");
  }

  return [
    "Здравствуйте! Нужна бесплатная предварительная диагностика ребёнка.",
    `Класс/возраст: ${labels.grade}`,
    `Язык обучения: ${labels.learningLanguage}`,
    `Трудности: ${labels.concerns.join(", ") || "—"}`,
    `Район/школа: ${lead.district || "—"}`,
    `Удобное время: ${labels.preferredTime}`
  ].join("\n");
}

export function localizedLeadDetails(lead: Pick<LeadInput, "locale" | "grade" | "learningLanguage" | "concerns" | "preferredTime">) {
  return {
    grade: labelFor(gradeLabels, lead.locale, lead.grade),
    learningLanguage: labelFor(languageLabels, lead.locale, lead.learningLanguage),
    concerns: lead.concerns.map((value) => labelFor(concernLabels, lead.locale, value)),
    preferredTime: labelFor(preferredTimeLabels, lead.locale, lead.preferredTime)
  };
}
