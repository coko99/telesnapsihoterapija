import type { ContactInput } from "./validate";

export type MailStatus = "resend" | "mock" | "unconfigured" | "fail";

export function mailStatus(): MailStatus {
  if (process.env.EMAIL_DELIVERY === "fail") return "fail";
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.EMAIL_DELIVERY === "mock") return "mock";
  return "unconfigured";
}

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
          ? "Slanje trenutno nije dostupno. Pozovite 0600116900."
          : "Sending is not available right now. Please call 0600116900.",
    };
  }

  const to = process.env.CONTACT_TO || "kontakt@telesna-psihoterapija.rs";
  const from = process.env.EMAIL_FROM || "Telesna psihoterapija <kontakt@telesna-psihoterapija.rs>";
  const text = [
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
      subject: locale === "sr" ? "Upit za termin" : "Appointment inquiry",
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
