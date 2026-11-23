import type { ContactInput } from "./validate";

export type MailStatus = "resend" | "mock" | "unconfigured" | "fail";

export function mailStatus(): MailStatus {
  if (process.env.EMAIL_DELIVERY === "fail") return "fail";
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.EMAIL_DELIVERY === "mock") return "mock";
  return "unconfigured";
}

const topicLabel = {
  sr: { konsultacije: "Konsultacije", termin: "Termin" },
  en: { konsultacije: "Consultation", termin: "Appointment" },
} as const;

export async function sendInquiry(
  value: ContactInput,
  locale: "sr" | "en",
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const status = mailStatus();
  if (status === "mock") return { ok: true };
  if (status === "fail" || status === "unconfigured") {
    return {
      ok: false,
      error:
        locale === "sr"
          ? "Slanje trenutno nije dostupno. Pišite direktno na kontakt@telesna-psihoterapija.rs."
          : "Sending is not available right now. Please write directly to kontakt@telesna-psihoterapija.rs.",
    };
  }

  const to = process.env.CONTACT_TO || "kontakt@telesna-psihoterapija.rs";
  const from = process.env.EMAIL_FROM || "Telesna psihoterapija <kontakt@telesna-psihoterapija.rs>";
  const label = topicLabel[locale][value.topic];
  const text = [
    `Vrsta: ${label}`,
    `Ime: ${value.name}`,
    `E-pošta: ${value.email}`,
    `Telefon: ${value.phone || "—"}`,
    "",
    value.message || "—",
  ].join("\n");

  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: value.email,
      subject: `Upit: ${label}`,
      text,
    }),
  });

  if (!response.ok) {
    return {
      ok: false,
      error:
        locale === "sr"
          ? "Upit nije poslat. Pokušajte ponovo za koji trenutak."
          : "The inquiry was not sent. Please try again in a moment.",
    };
  }
  return { ok: true };
}
