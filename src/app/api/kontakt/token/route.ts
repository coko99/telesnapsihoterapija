import { NextResponse } from "next/server";

import { signIssuedAt } from "@/lib/contact/token";

export async function GET() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return NextResponse.json({ error: "Forma nije podešena." }, { status: 503 });
  const issuedAt = Date.now();
  return NextResponse.json(
    { issuedAt, signature: signIssuedAt(issuedAt, secret) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
