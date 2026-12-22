"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/content/types";

type Fields = {
  name: string;
  email: string;
  phone: string;
  topic: "" | "konsultacije" | "termin";
  message: string;
};

const empty: Fields = { name: "", email: "", phone: "", topic: "", message: "" };

export function ContactForm({
  locale,
  notice,
}: {
  locale: Locale;
  notice: string;
}) {
  const text = copy(locale);
  const [fields, setFields] = useState<Fields>(empty);
  const [token, setToken] = useState<{ issuedAt: number; signature: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formError, setFormError] = useState("");
  const [trap, setTrap] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/kontakt/token")
      .then((response) => response.json())
      .then((data: { issuedAt?: number; signature?: string }) => {
        if (!cancelled && data.issuedAt && data.signature) {
          setToken({ issuedAt: data.issuedAt, signature: data.signature });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setFormError("");
    setErrors({});
    const response = await fetch("/api/kontakt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, locale, companyFax: trap, ...token }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
      fields?: Record<string, string>;
    };
    if (!response.ok || !data.ok) {
      setStatus("error");
      setFormError(data.message || text.formError);
      setErrors(data.fields ?? {});
      return;
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <p className="border-t border-[#241f1c]/10 pt-6 text-lg leading-8" data-testid="contact-success" role="status">
        {text.thanks}
      </p>
    );
  }

  return (
    <form className="relative space-y-4 border-t border-[#241f1c]/10 pt-6" onSubmit={onSubmit} data-testid="contact-form" noValidate>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Fax
          <input tabIndex={-1} autoComplete="off" name="companyFax" value={trap} onChange={(event) => setTrap(event.target.value)} />
        </label>
      </div>
      <Field label={text.name} error={errors.name} htmlFor="ime">
        <Input id="ime" className="h-11 bg-white/80" autoComplete="name" value={fields.name} onChange={(event) => update("name", event.target.value)} required />
      </Field>
      <Field label={text.email} error={errors.email} htmlFor="eposta">
        <Input id="eposta" className="h-11 bg-white/80" type="email" autoComplete="email" value={fields.email} onChange={(event) => update("email", event.target.value)} required />
      </Field>
      <Field label={`${text.phone} (${text.optional})`} error={errors.phone} htmlFor="telefon">
        <Input id="telefon" className="h-11 bg-white/80" type="tel" autoComplete="tel" value={fields.phone} onChange={(event) => update("phone", event.target.value)} />
      </Field>
      <Field label={text.topic} error={errors.topic} htmlFor="vrsta">
        <select
          id="vrsta"
          className="h-11 w-full rounded-lg border border-input bg-white/80 px-3 text-base"
          value={fields.topic}
          onChange={(event) => update("topic", event.target.value as Fields["topic"])}
          required
        >
          <option value="">{text.choose}</option>
          <option value="konsultacije">{text.consultation}</option>
          <option value="termin">{text.appointment}</option>
        </select>
      </Field>
      <Field label={`${text.message} (${text.optional})`} error={errors.message} htmlFor="poruka">
        <Textarea id="poruka" className="min-h-32 bg-white/80" value={fields.message} onChange={(event) => update("message", event.target.value)} />
        <p className="text-sm leading-6 text-[#5c564f]">{text.sensitive}</p>
      </Field>
      {notice ? <p className="text-sm leading-6 text-[#4e4842]">{notice}</p> : null}
      {formError ? (
        <p className="text-sm text-[#8f3d32]" data-testid="contact-error" role="alert">
          {formError}
        </p>
      ) : null}
      <Button className="h-11 rounded-full px-5" type="submit" disabled={status === "sending" || !token}>
        {status === "sending" ? text.sending : text.send}
      </Button>
      <p className="text-sm text-[#5c564f]">{text.formNote}</p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-[#8f3d32]">{error}</p> : null}
    </div>
  );
}
