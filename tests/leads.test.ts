import assert from "node:assert/strict";
import test from "node:test";
import { leadMessage, normalizePhone, validateLead } from "../src/lib/leads";

const validLead = {
  submissionId: "9d3f0c40-e2f8-4ce8-8d71-6c10d01a8f92",
  kind: "diagnostic",
  locale: "ru",
  parentName: "Айдана",
  phone: "+7 (777) 123-45-67",
  grade: "2",
  learningLanguage: "ru",
  concerns: ["reading", "math"],
  district: "Бостандыкский",
  preferredTime: "afternoon",
  source: "/ru/diagnostika",
  landingPage: "/ru/rebenok-medlenno-chitaet",
  utmSource: "google",
  utmMedium: "cpc",
  utmCampaign: "september-reading",
  referrerHost: "google.com",
  consent: true,
  website: ""
};

test("normalizes a Kazakhstan phone number", () => {
  assert.equal(normalizePhone(validLead.phone), "+77771234567");
});

test("accepts and sanitizes a valid diagnostic lead", () => {
  const result = validateLead({ ...validLead, parentName: " <b>Айдана</b> " });
  assert.equal(result.ok, true);
  assert.equal(result.value?.parentName, "bАйдана/b");
  assert.deepEqual(result.errors, []);
});

test("rejects missing consent, invalid phone and grade", () => {
  const result = validateLead({ ...validLead, phone: "123", grade: "", consent: false });
  assert.equal(result.ok, false);
  assert.deepEqual(result.errors.sort(), ["consent", "grade", "phone"]);
});

test("rejects unknown diagnostic option identifiers", () => {
  const result = validateLead({
    ...validLead,
    grade: "9",
    learningLanguage: "unknown",
    concerns: ["medical-note"],
    preferredTime: "midnight"
  });
  assert.equal(result.ok, false);
  assert.deepEqual(result.errors.sort(), ["concerns", "grade", "learningLanguage", "preferredTime"]);
});

test("flags the honeypot without processing personal data", () => {
  const result = validateLead({ ...validLead, website: "spam.example" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("spam"));
});

test("creates a localized handoff message", () => {
  const result = validateLead(validLead);
  assert.ok(result.value);
  const message = leadMessage(result.value!);
  assert.match(message, /2 класс/);
  assert.match(message, /чтение и понимание текста, математика и задачи/);
  assert.match(message, /Бостандыкский/);
  assert.match(message, /после обеда/);
});

test("creates a Kazakh handoff message without technical option codes", () => {
  const result = validateLead({
    ...validLead,
    locale: "kk",
    learningLanguage: "both",
    concerns: ["reading", "confidence"]
  });
  assert.ok(result.value);
  const message = leadMessage(result.value!);
  assert.match(message, /2 сынып/);
  assert.match(message, /Қазақша және орысша/);
  assert.match(message, /оқу және мәтінді түсіну, сенімділік және қателесуден қорқу/);
  assert.match(message, /түстен кейін/);
  assert.doesNotMatch(message, /reading|confidence|both/);
});
