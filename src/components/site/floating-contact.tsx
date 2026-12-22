"use client";

import { useEffect, useId, useRef, useState } from "react";

import { copy } from "@/lib/i18n";
import type { Locale, Settings } from "@/lib/content/types";

import { useConsent } from "./consent";

function internationalDigits(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("381")) return digits;
  if (digits.startsWith("0")) return `381${digits.slice(1)}`;
  return digits;
}

export function FloatingContact({ locale, settings }: { locale: Locale; settings: Settings }) {
  const text = copy(locale);
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const banner = consent.needed && consent.choice === null;
  const digits = internationalDigits(settings.phone);
  const whatsappText =
    locale === "en"
      ? "Hello, I would like to ask about booking an appointment."
      : "Poštovanje, želeo/la bih da se informišem o zakazivanju termina.";

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(settings.phone);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      ref={root}
      className="contact-fab fixed right-5 z-[45]"
      style={{ bottom: banner ? "calc(8.75rem + env(safe-area-inset-bottom))" : "calc(20px + env(safe-area-inset-bottom))" }}
    >
      {open ? (
        <div id={panelId} role="dialog" aria-label={text.openContact} className="glass-solid contact-panel mb-3 w-[min(21rem,calc(100vw-2rem))] p-4">
          <div className="flex items-start gap-3">
            {settings.therapist.portrait ? (
              <img src={settings.therapist.portrait} alt="" className="size-12 rounded-full object-cover object-[center_18%]" />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="font-heading text-lg leading-tight">{settings.therapist.name}</p>
              <p className="mt-1 text-sm text-[#5c564f]">{text.helpPrompt}</p>
            </div>
            <button type="button" className="grid size-11 place-items-center rounded-full" aria-label={text.closeContact} onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <ul className="mt-3 space-y-2">
            {settings.channels.whatsapp && digits ? (
              <li>
                <a className="flex min-h-12 items-center gap-3 rounded-2xl px-2 hover:bg-white/50" href={`https://wa.me/${digits}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  <span>
                    <span className="block text-sm">{text.whatsapp}</span>
                    <span className="block text-xs text-[#5c564f]">{text.whatsappHint}</span>
                  </span>
                </a>
              </li>
            ) : null}
            {settings.channels.viber && digits ? (
              <li>
                <a className="flex min-h-12 items-center gap-3 rounded-2xl px-2 hover:bg-white/50" href={`viber://chat?number=%2B${digits}`}>
                  <ViberIcon />
                  <span>
                    <span className="block text-sm">{text.viber}</span>
                    <span className="block text-xs text-[#5c564f]">{text.viberHint}</span>
                  </span>
                </a>
              </li>
            ) : null}
            {settings.phone ? (
              <li>
                <a className="flex min-h-12 items-center gap-3 rounded-2xl px-2 hover:bg-white/50" href={`tel:+${digits}`}>
                  <PhoneIcon />
                  <span>
                    <span className="block text-sm">{text.call}</span>
                    <span className="block text-xs text-[#5c564f]">{settings.phone}</span>
                  </span>
                </a>
              </li>
            ) : null}
            <li>
              <a className="flex min-h-12 items-center gap-3 rounded-2xl px-2 hover:bg-white/50" href={`mailto:${settings.email}`}>
                <MailIcon />
                <span>
                  <span className="block text-sm">{text.writeEmail}</span>
                  <span className="block text-xs text-[#5c564f]">{settings.email}</span>
                </span>
              </a>
            </li>
          </ul>
          {settings.phone ? (
            <button type="button" className="mt-2 min-h-11 text-sm text-[#2f4a38]" onClick={copyNumber}>
              {copied ? text.copied : text.copyNumber}
            </button>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        className="ml-auto grid size-14 place-items-center rounded-full bg-[#2f4a38] text-[#f6f1e8] shadow-[0_8px_24px_rgba(47,74,56,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] sm:size-[60px]"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? text.closeContact : text.openContact}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <span className="text-2xl leading-none">×</span> : <ChatIcon />}
      </button>
    </div>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H10l-4 3.2V15H7.5A2.5 2.5 0 0 1 5 12.5v-6Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-[#2f4a38]" aria-hidden="true">
      <path d="M7 4.5h3l1 4-2 1.2a12 12 0 0 0 5.3 5.3L15.5 13l4 1v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 6.7 2 2 0 0 1 7 4.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-[#2f4a38]" aria-hidden="true">
      <rect x="3.5" y="6" width="17" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m5 8 7 5 7-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-[#2f4a38]" aria-hidden="true">
      <path d="M12 4.5a7.5 7.5 0 0 0-6.4 11.4L4.5 19.5l3.7-1A7.5 7.5 0 1 0 12 4.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9.2 9.4c.3 2.2 2.2 4.1 4.4 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ViberIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-[#2f4a38]" aria-hidden="true">
      <path d="M8 5.5h8A2.5 2.5 0 0 1 18.5 8v5A2.5 2.5 0 0 1 16 15.5h-2.2L10 19v-3.5H8A2.5 2.5 0 0 1 5.5 13V8A2.5 2.5 0 0 1 8 5.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
