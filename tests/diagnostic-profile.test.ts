import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDiagnosticProfile,
  buildDiagnosticResultHref,
  parseDiagnosticResult
} from "../src/lib/diagnostic-profile";

test("builds a focused Russian profile from the first selected concern", () => {
  const profile = buildDiagnosticProfile("ru", ["reading", "math"]);
  assert.equal(profile.id, "reading");
  assert.match(profile.title, /чтения/i);
  assert.equal(profile.actions.length, 3);
  assert.deepEqual(profile.secondaryLabels, ["Математика и задачи"]);
});

test("builds a localized Kazakh profile and ignores unknown values", () => {
  const profile = buildDiagnosticProfile("kk", ["unknown", "confidence", "writing"]);
  assert.equal(profile.id, "confidence");
  assert.match(profile.title, /қауіпсіз/i);
  assert.deepEqual(profile.secondaryLabels, ["Жазу және диктант"]);
});

test("builds and parses a safe localized diagnostic result link", () => {
  const href = buildDiagnosticResultHref("kk", {
    grade: "2",
    learningLanguage: "both",
    concerns: ["math", "confidence"]
  });
  assert.equal(href, "/kk/diagnostika/natizhe?grade=2&language=both&concerns=math%2Cconfidence");

  const result = parseDiagnosticResult("kk", {
    grade: "2",
    language: "both",
    concerns: "math,unknown,confidence,math"
  });
  assert.equal(result?.gradeLabel, "2 сынып");
  assert.equal(result?.learningLanguageLabel, "Қазақша және орысша");
  assert.deepEqual(result?.concerns, ["math", "confidence"]);
  assert.equal(result?.profile.id, "math");
});

test("rejects incomplete or unknown diagnostic result parameters", () => {
  assert.equal(parseDiagnosticResult("ru", { grade: "7", language: "ru", concerns: "reading" }), null);
  assert.equal(parseDiagnosticResult("ru", { grade: "1", language: "de", concerns: "reading" }), null);
  assert.equal(parseDiagnosticResult("ru", { grade: "1", language: "ru", concerns: "unknown" }), null);
});
