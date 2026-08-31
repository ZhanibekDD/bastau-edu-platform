export type DiagnosticDraft = {
  grade: string;
  learningLanguage: string;
  concerns: string[];
  step: number;
};

const storageKey = "oqy_balam_diagnostic_draft";
const grades = new Set(["preschool", "1", "2", "3", "4"]);
const learningLanguages = new Set(["ru", "kk", "both"]);
const concernIds = new Set(["reading", "math", "writing", "homework", "attention", "confidence"]);

export function sanitizeDiagnosticDraft(input: unknown): DiagnosticDraft | null {
  if (!input || typeof input !== "object") return null;

  const raw = input as Record<string, unknown>;
  const grade = typeof raw.grade === "string" && grades.has(raw.grade) ? raw.grade : "";
  const learningLanguage = typeof raw.learningLanguage === "string" && learningLanguages.has(raw.learningLanguage)
    ? raw.learningLanguage
    : "";
  const concerns = Array.isArray(raw.concerns)
    ? [...new Set(raw.concerns.filter((item): item is string => typeof item === "string" && concernIds.has(item)))].slice(0, 6)
    : [];

  if (!grade && !learningLanguage && concerns.length === 0) return null;

  const requestedStep = typeof raw.step === "number" && Number.isInteger(raw.step) ? raw.step : 0;
  const furthestValidStep = concerns.length > 0 ? 3 : grade && learningLanguage ? 2 : grade ? 1 : 0;

  return {
    grade,
    learningLanguage,
    concerns,
    step: Math.max(0, Math.min(requestedStep, furthestValidStep, 3))
  };
}

export function readDiagnosticDraft() {
  if (typeof window === "undefined") return null;
  try {
    return sanitizeDiagnosticDraft(JSON.parse(window.sessionStorage.getItem(storageKey) || "null"));
  } catch {
    return null;
  }
}

export function saveDiagnosticDraft(draft: DiagnosticDraft) {
  if (typeof window === "undefined") return;
  try {
    const safeDraft = sanitizeDiagnosticDraft(draft);
    if (safeDraft) window.sessionStorage.setItem(storageKey, JSON.stringify(safeDraft));
    else window.sessionStorage.removeItem(storageKey);
  } catch {
    // A blocked session store must never interrupt the diagnostic flow.
  }
}

export function clearDiagnosticDraft() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {
    // A blocked session store must never interrupt the diagnostic flow.
  }
}
