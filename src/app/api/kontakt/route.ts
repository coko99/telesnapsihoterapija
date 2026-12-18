import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { allowHit } from "@/lib/contact/rate-limit";
import { sendInquiry } from "@/lib/contact/mail";
import { tokenValid } from "@/lib/contact/token";
import { validateContact } from "@/lib/contact/validate";
import { copy } from "@/lib/i18n";
import { allowsWrite, clientKey } from "@/lib/security";

const hits = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  if (!allowsWrite(request)) {
    return NextResponse.json({ ok: false, message: "Zahtev nije prihvaćen." }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const locale = body?.locale === "en" ? "en" : "sr";
  const text = copy(locale);
  if (!body) return NextResponse.json({ ok: false, message: text.formError }, { status: 400 });

  if (typeof body.companyFax === "string" && body.companyFax.trim()) {
    return NextResponse.json({ ok: true, message: text.thanks });
  }

  const secret = process.env.SESSION_SECRET ?? "";
  const issuedAt = Number(body.issuedAt);
  const signature = String(body.signature ?? "");
  if (!tokenValid(issuedAt, signature, secret)) {
    return NextResponse.json({ ok: false, message: text.formError }, { status: 400 });
  }
  if (!allowHit(hits, clientKey(request), 5, 15 * 60 * 1000, Date.now())) {
    return NextResponse.json(
      {
        ok: false,
        message: locale === "sr" ? "Sačekajte malo pre novog slanja." : "Please wait before sending again.",
      },
      { status: 429 },
    );
  }

  const parsed = validateContact(
    {
      name: body.name,
      email: body.email,
      phone: body.phone ?? "",
      topic: body.topic,
      message: body.message ?? "",
    },
    locale,
  );
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, message: text.formError, fields: parsed.fields }, { status: 400 });
  }
  const sent = await sendInquiry(parsed.value, locale);
  if (!sent.ok) return NextResponse.json({ ok: false, message: sent.error }, { status: 502 });
  return NextResponse.json({ ok: true, message: text.thanks });
}
