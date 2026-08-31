import assert from "node:assert/strict";
import test from "node:test";
import { buildDiagnosticProfile } from "../src/lib/diagnostic-profile";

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
