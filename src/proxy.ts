import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { SESSION_COOKIE, verifySession } from "@/lib/auth/token";
import { GATE_COOKIE, gateConfigured, verifyGate } from "@/lib/gate";
import { safeEntryPath, safeNextPath } from "@/lib/safe-path";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin")) {
    if (pathname.startsWith("/admin/prijava")) return NextResponse.next();
    const ok = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
    if (ok) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/admin/prijava";
    url.search = "";
    url.searchParams.set("next", safeNextPath(pathname));
    return NextResponse.redirect(url);
  }
  if (!gateConfigured()) return NextResponse.next();
  if (pathname === "/ulaz" || pathname.startsWith("/api/ulaz") || pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }
  if (await verifyGate(request.cookies.get(GATE_COOKIE)?.value)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/ulaz";
  url.search = "";
  url.searchParams.set("next", safeEntryPath(pathname + request.nextUrl.search));
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|atmosphere/|icon.svg|favicon.ico|robots.txt|sitemap.xml).*)"],
};
