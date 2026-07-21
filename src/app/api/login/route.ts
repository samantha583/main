import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, expectedCookieValue, isAuthRequired, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!isAuthRequired()) {
    return NextResponse.json({ ok: true });
  }

  const { password } = await req.json().catch(() => ({ password: "" }));

  if (typeof password !== "string" || !verifyPassword(password)) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE_NAME, expectedCookieValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
