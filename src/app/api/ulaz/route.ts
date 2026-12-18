import { createHash, timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { allowHit } from "@/lib/contact/rate-limit";
import { GATE_COOKIE, signGate, sitePassword } from "@/lib/gate";
import { safeEntryPath } from "@/lib/safe-path";
import { allowsWrite, clientKey } from "@/lib/security";

const attempts = new Map<string, number[]>();

function matches(input: string) {
  const expected = sitePassword();
  if (!expected) return false;
  const left = createHash("sha256").update(input).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

export async function POST(request: NextRequest) {
  if (!allowsWrite(request)) {
    return NextResponse.json({ error: "Zahtev nije prihvaćen." }, { status: 403 });
  }
  if (!sitePassword()) {
    return NextResponse.json({ error: "Ulaz nije podešen." }, { status: 503 });
  }
  if (!allowHit(attempts, clientKey(request), 8, 15 * 60 * 1000, Date.now())) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte pa pokušajte ponovo." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { password?: string; next?: string } | null;
  if (!body?.password || !matches(body.password)) {
    return NextResponse.json({ error: "Šifra nije tačna." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true, next: safeEntryPath(body.next ?? null) });
  response.cookies.set(GATE_COOKIE, await signGate(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
