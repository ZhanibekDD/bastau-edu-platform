import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { closeLeadStore, getLeadStorageStatus, listPendingLeads, markLeadProcessed, saveLead } from "../src/lib/lead-store";
import { adminSessionValue, isAdminAccessConfigured, verifyAdminSession, verifyAdminToken } from "../src/lib/admin-auth";

const validLead = {
  submissionId: "9d3f0c40-e2f8-4ce8-8d71-6c10d01a8f92",
  kind: "diagnostic" as const,
  locale: "ru" as const,
  parentName: "Айдана",
  phone: "+77771234567",
  grade: "2",
  learningLanguage: "ru",
  concerns: ["reading"],
  district: "Бостандыкский",
  preferredTime: "afternoon",
  source: "/ru/diagnostika",
  landingPage: "/ru/rebenok-medlenno-chitaet",
  utmSource: "google",
  utmMedium: "cpc",
  utmCampaign: "reading",
  referrerHost: "google.com",
  consent: true,
  website: ""
};

test("rejects SQLite storage on ephemeral Netlify and relative paths", () => {
  assert.deepEqual(getLeadStorageStatus({}), { configured: false, reason: "missing_path" });
  assert.deepEqual(getLeadStorageStatus({ LEAD_STORAGE_PATH: "data/leads.sqlite" }), { configured: false, reason: "invalid_path" });
  assert.deepEqual(
    getLeadStorageStatus({ LEAD_STORAGE_PATH: "/data/leads.sqlite", NETLIFY: "true" }),
    { configured: false, reason: "ephemeral_platform" }
  );
  assert.deepEqual(
    getLeadStorageStatus({ URL: "https://temporary-site.netlify.app" }),
    { configured: false, reason: "ephemeral_platform" }
  );
});

test("stores a sanitized lead and removes it from the pending queue", () => {
  const directory = mkdtempSync(join(tmpdir(), "oqy-balam-leads-"));
  const storagePath = join(directory, "leads.sqlite");
  const previousPath = process.env.LEAD_STORAGE_PATH;
  const previousNetlify = process.env.NETLIFY;
  process.env.LEAD_STORAGE_PATH = storagePath;
  delete process.env.NETLIFY;

  try {
    const stored = saveLead(validLead);
    const duplicate = saveLead(validLead);
    assert.equal(duplicate.id, stored.id);
    assert.equal(stored.lead.phone, validLead.phone);
    assert.equal("website" in stored.lead, false);

    const pending = listPendingLeads();
    assert.equal(pending.length, 1);
    assert.equal(pending[0].id, stored.id);
    assert.equal(markLeadProcessed(stored.id), true);
    assert.equal(listPendingLeads().length, 0);
  } finally {
    closeLeadStore(storagePath);
    if (previousPath === undefined) delete process.env.LEAD_STORAGE_PATH;
    else process.env.LEAD_STORAGE_PATH = previousPath;
    if (previousNetlify === undefined) delete process.env.NETLIFY;
    else process.env.NETLIFY = previousNetlify;
    rmSync(directory, { recursive: true, force: true });
  }
});

test("uses a non-reversible admin session value and rejects short secrets", () => {
  const secureEnvironment = { ADMIN_API_TOKEN: "a-very-long-random-admin-token" };
  assert.equal(isAdminAccessConfigured(secureEnvironment), true);
  assert.equal(verifyAdminToken("a-very-long-random-admin-token", secureEnvironment), true);
  assert.equal(verifyAdminToken("wrong-token", secureEnvironment), false);
  assert.equal(verifyAdminSession(adminSessionValue(secureEnvironment), secureEnvironment), true);
  assert.equal(adminSessionValue(secureEnvironment).includes(secureEnvironment.ADMIN_API_TOKEN), false);
  assert.equal(isAdminAccessConfigured({ ADMIN_API_TOKEN: "short" }), false);
});
