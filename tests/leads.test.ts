import assert from "node:assert/strict";
import test from "node:test";
import { leadMessage, normalizePhone, validateLead } from "../src/lib/leads";

const validLead = {
  kind: "diagnostic",
  locale: "ru",
  parentName: "Айдана",
  phone: "+7 (777) 123-45-67",
  grade: "2",
  learningLanguage: "ru",
  concerns: ["reading", "math"],
  district: "Бостандыкский",
  source: "/ru/diagnostika",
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

test("flags the honeypot without processing personal data", () => {
  const result = validateLead({ ...validLead, website: "spam.example" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("spam"));
});

test("creates a localized handoff message", () => {
  const result = validateLead(validLead);
  assert.ok(result.value);
  const message = leadMessage(result.value!);
  assert.match(message, /2/);
  assert.match(message, /reading, math/);
  assert.match(message, /Бостандыкский/);
});
