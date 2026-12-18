import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ZodError } from "zod";

import { SESSION_COOKIE, verifySession } from "./token";
import { allowsWrite } from "@/lib/security";

export async function requireAdmin(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD" && !allowsWrite(request)) {
    return NextResponse.json({ error: "Zahtev nije prihvaćen." }, { status: 403 });
  }
  const ok = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!ok) return NextResponse.json({ error: "Prijavite se ponovo." }, { status: 401 });
  return null;
}

export function errorResponse(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Proverite polja. Naslov, adresa, opis slike i linkovi moraju biti ispravni." },
      { status: 400 },
    );
  }
  return NextResponse.json({ error: "Čuvanje nije uspelo." }, { status: 500 });
}
