import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeDiagnosticDraft } from "../src/lib/diagnostic-draft";

test("restores only valid non-contact diagnostic answers", () => {
  assert.deepEqual(
    sanitizeDiagnosticDraft({
      grade: "2",
      learningLanguage: "both",
      concerns: ["reading", "reading", "math", "medical-note"],
      step: 4,
      phone: "+7 777 000 00 00",
      parentName: "Айдана"
    }),
    { grade: "2", learningLanguage: "both", concerns: ["reading", "math"], step: 3 }
  );
});

test("does not restore a step whose required answers are missing", () => {
  assert.deepEqual(
    sanitizeDiagnosticDraft({ grade: "1", learningLanguage: "unknown", concerns: [], step: 3 }),
    { grade: "1", learningLanguage: "", concerns: [], step: 1 }
  );
});

test("ignores an empty or invalid draft", () => {
  assert.equal(sanitizeDiagnosticDraft(null), null);
  assert.equal(sanitizeDiagnosticDraft({ grade: "9", concerns: ["unknown"], step: 3 }), null);
});
