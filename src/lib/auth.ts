import crypto from "crypto";

export const AUTH_COOKIE_NAME = "cm_auth";

export function isAuthRequired(): boolean {
  return Boolean(process.env.APP_PASSWORD);
}

/** The cookie doesn't store the raw password — just a derived token we can re-check on each request. */
export function expectedCookieValue(): string {
  return crypto.createHash("sha256").update(`${process.env.APP_PASSWORD}:contract-manager-session`).digest("hex");
}

export function verifyPassword(input: string): boolean {
  const expected = process.env.APP_PASSWORD ?? "";
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
