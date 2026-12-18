import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { authConfigured, SESSION_COOKIE, signSession } from "@/lib/auth/token";
import { passwordMatches } from "@/lib/auth/password";
import { allowHit } from "@/lib/contact/rate-limit";
import { allowsWrite, clientKey } from "@/lib/security";

const attempts = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  if (!allowsWrite(request)) {
    return NextResponse.json({ error: "Zahtev nije prihvaćen." }, { status: 403 });
  }
  if (!allowHit(attempts, clientKey(request), 8, 15 * 60 * 1000, Date.now())) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte pa pokušajte ponovo." }, { status: 429 });
  }
  if (!authConfigured()) {
    return NextResponse.json(
      { error: "Prijava nije podešena. Postavite ADMIN_PASSWORD i SESSION_SECRET." },
      { status: 503 },
    );
  }
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  if (!body?.password || !passwordMatches(body.password)) {
    return NextResponse.json({ error: "Prijava nije uspela. Proverite lozinku." }, { status: 401 });
  }
  const token = await signSession();
  if (!token) {
    return NextResponse.json({ error: "Prijava nije podešena." }, { status: 503 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
