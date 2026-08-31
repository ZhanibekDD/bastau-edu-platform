import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { GET as getAdminLeads } from "../src/app/api/admin/leads/route";
import { POST as createAdminSession } from "../src/app/api/admin/session/route";
import { POST as submitLead } from "../src/app/api/leads/route";
import { closeLeadStore, listPendingLeads } from "../src/lib/lead-store";

const validLead = {
  submissionId: "9d3f0c40-e2f8-4ce8-8d71-6c10d01a8f92",
  kind: "diagnostic",
  locale: "ru",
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

test("admin API rejects a request without an authenticated session", () => {
  const response = getAdminLeads(new NextRequest("http://localhost/api/admin/leads"));
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("admin login returns an HttpOnly session without exposing the secret", async () => {
  const previousToken = process.env.ADMIN_API_TOKEN;
  const token = "a-very-long-random-admin-token";
  process.env.ADMIN_API_TOKEN = token;
  try {
    const response = await createAdminSession(new NextRequest("http://localhost/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "127.0.0.8" },
      body: JSON.stringify({ token })
    }));
    const cookie = response.headers.get("set-cookie") || "";
    assert.equal(response.status, 200);
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Strict/i);
    assert.doesNotMatch(cookie, new RegExp(token));
  } finally {
    if (previousToken === undefined) delete process.env.ADMIN_API_TOKEN;
    else process.env.ADMIN_API_TOKEN = previousToken;
  }
});

test("lead API stores one durable record across a repeated browser submission", async () => {
  const directory = mkdtempSync(join(tmpdir(), "oqy-balam-api-"));
  const storagePath = join(directory, "leads.sqlite");
  const previousPath = process.env.LEAD_STORAGE_PATH;
  const previousNetlify = process.env.NETLIFY;
  process.env.LEAD_STORAGE_PATH = storagePath;
  delete process.env.NETLIFY;

  try {
    const request = () => new NextRequest("http://localhost/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "127.0.0.9" },
      body: JSON.stringify(validLead)
    });
    const first = await submitLead(request());
    const second = await submitLead(request());
    assert.equal(first.status, 200);
    assert.equal((await first.json()).mode, "stored");
    assert.equal(second.status, 200);
    assert.equal((await second.json()).mode, "stored");
    assert.equal(listPendingLeads().length, 1);
  } finally {
    closeLeadStore(storagePath);
    if (previousPath === undefined) delete process.env.LEAD_STORAGE_PATH;
    else process.env.LEAD_STORAGE_PATH = previousPath;
    if (previousNetlify === undefined) delete process.env.NETLIFY;
    else process.env.NETLIFY = previousNetlify;
    rmSync(directory, { recursive: true, force: true });
  }
});
