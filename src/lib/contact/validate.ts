import { z } from "zod";

export type ContactInput = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

const schema = z.object({
  name: z.string().trim().min(2, "name").max(80, "name"),
  email: z.email("email"),
  phone: z
    .string()
    .trim()
    .max(30, "phone")
    .refine((value) => value === "" || /^[+0-9][0-9\s()-]{5,28}$/.test(value), "phone"),
  message: z.string().trim().max(2000, "message"),
});

const copy = {
  sr: {
    name: "Unesite ime i prezime.",
    email: "Unesite ispravnu e-poštu.",
    phone: "Telefon nije u očekivanom obliku.",
    message: "Poruka je predugačka.",
  },
  en: {
    name: "Enter your name.",
    email: "Enter a valid email address.",
    phone: "The phone number does not look right.",
    message: "The message is too long.",
  },
} as const;

export function validateContact(
  input: unknown,
  locale: "sr" | "en",
): { ok: true; value: ContactInput } | { ok: false; fields: Record<string, string> } {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? issue.message);
      const code = (issue.message in copy[locale] ? issue.message : key) as keyof (typeof copy)["sr"];
      if (!fields[key]) fields[key] = copy[locale][code] ?? copy[locale].name;
    }
    return { ok: false, fields };
  }
  return { ok: true, value: parsed.data };
}
