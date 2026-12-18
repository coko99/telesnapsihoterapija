import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/auth/token";
import { allowsWrite } from "@/lib/security";

export async function POST(request: NextRequest) {
  if (!allowsWrite(request)) {
    return NextResponse.json({ error: "Zahtev nije prihvaćen." }, { status: 403 });
  }
  const response = NextResponse.redirect(new URL("/admin/prijava", request.url));
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
