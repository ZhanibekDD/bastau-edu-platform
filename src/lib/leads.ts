import type { Locale } from "@/lib/i18n";

export const leadKinds = ["diagnostic", "callback"] as const;
export type LeadKind = (typeof leadKinds)[number];

export interface LeadInput {
  kind: LeadKind;
  locale: Locale;
  parentName: string;
  phone: string;
  grade: string;
  learningLanguage: string;
  concerns: string[];
  district: string;
  source: string;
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
    ? raw.concerns.map((item) => cleanText(item, 60)).filter(Boolean).slice(0, 8)
    : [];

  const value: LeadInput = {
    kind,
    locale,
    parentName: cleanText(raw.parentName, 80),
    phone,
    grade: cleanText(raw.grade, 32),
    learningLanguage: cleanText(raw.learningLanguage, 32),
    concerns,
    district: cleanText(raw.district, 100),
    source: cleanText(raw.source, 180),
    consent: raw.consent === true,
    website: cleanText(raw.website, 100)
  };

  const errors: string[] = [];
  const phoneDigits = phone.replace(/\D/g, "");

  if (value.website) errors.push("spam");
  if (phoneDigits.length < 10 || phoneDigits.length > 15) errors.push("phone");
  if (!value.consent) errors.push("consent");
  if (kind === "diagnostic" && !value.grade) errors.push("grade");

  return { ok: errors.length === 0, value, errors };
}

export function leadMessage(lead: LeadInput) {
  const grade = labelFor(gradeLabels, lead.locale, lead.grade);
  const learningLanguage = labelFor(languageLabels, lead.locale, lead.learningLanguage);
  const concerns = lead.concerns.length
    ? lead.concerns.map((value) => labelFor(concernLabels, lead.locale, value)).join(", ")
    : "—";
  if (lead.locale === "kk") {
    return [
      "Сәлеметсіз бе! Балама тегін алдын ала диагностика керек.",
      `Сыныбы/жасы: ${grade}`,
      `Оқу тілі: ${learningLanguage}`,
      `Қиындықтар: ${concerns}`,
      `Аудан/мектеп маңы: ${lead.district || "—"}`
    ].join("\n");
  }

  return [
    "Здравствуйте! Нужна бесплатная предварительная диагностика ребёнка.",
    `Класс/возраст: ${grade}`,
    `Язык обучения: ${learningLanguage}`,
    `Трудности: ${concerns}`,
    `Район/школа: ${lead.district || "—"}`
  ].join("\n");
}
