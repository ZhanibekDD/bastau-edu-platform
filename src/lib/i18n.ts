export const locales = ["ru", "kk"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function otherLocale(locale: Locale): Locale {
  return locale === "ru" ? "kk" : "ru";
}

export const localeNames: Record<Locale, string> = {
  ru: "Рус",
  kk: "Қаз"
};
