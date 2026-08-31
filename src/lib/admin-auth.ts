import { createHash, timingSafeEqual } from "node:crypto";

type Environment = Record<string, string | undefined>;

export const adminCookieName = "oqy_balam_admin";
export const adminSessionMaxAge = 8 * 60 * 60;

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function configuredToken(environment: Environment) {
  return environment.ADMIN_API_TOKEN?.trim() || "";
}

export function isAdminAccessConfigured(environment: Environment = process.env) {
  return configuredToken(environment).length >= 24;
}

export function verifyAdminToken(candidate: string, environment: Environment = process.env) {
  const expected = configuredToken(environment);
  if (expected.length < 24 || !candidate) return false;
  return timingSafeEqual(digest(candidate), digest(expected));
}

export function adminSessionValue(environment: Environment = process.env) {
  const token = configuredToken(environment);
  if (token.length < 24) return "";
  return digest(`oqy-balam-admin-session:${token}`).toString("hex");
}

export function verifyAdminSession(candidate: string | undefined, environment: Environment = process.env) {
  const expected = adminSessionValue(environment);
  if (!expected || !candidate) return false;
  return timingSafeEqual(digest(candidate), digest(expected));
}
