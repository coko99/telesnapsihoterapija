"use client";

import { copy } from "@/lib/i18n";
import type { Locale, NavItem, Page, Settings } from "@/lib/content/types";
import { publicPath } from "@/lib/content/paths";

import { useConsent } from "./consent";
import { PaletteSwitch } from "./palette-switch";

export function Footer({
  locale,
  settings,
  pages,
  nav,
}: {
  locale: Locale;
  settings: Settings;
  pages: Page[];
  nav: NavItem[];
}) {
  const text = copy(locale);
  const consent = useConsent();
  const privacy = pages.find((page) => page.locale === locale && page.translationKey === "privacy" && page.status === "published");
  const terms = pages.find((page) => page.locale === locale && page.translationKey === "terms" && page.status === "published");
  const contact = pages.find((page) => page.locale === locale && page.template === "contact" && page.status === "published");
  const digits = settings.phone.replace(/\D/g, "");
  const tel = digits.startsWith("0") ? `+381${digits.slice(1)}` : digits ? `+${digits}` : "";
  const role = locale === "sr" ? "Telesna psihoterapeutkinja pod supervizijom" : "Body psychotherapist under supervision";

  return (
    <footer className="border-t border-[#241f1c]/10 bg-[color-mix(in_srgb,var(--paper)_88%,white)]">
      <div className="site-wrap grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,0.9fr)] lg:py-16">
        <div className="flex gap-4 sm:gap-5 md:row-span-2 lg:row-span-1">
          {settings.therapist.portrait ? (
            <img
              src={settings.therapist.portrait}
              alt={locale === "sr" ? settings.therapist.portraitAlt : "Portrait of Tiana Mladenović."}
              className="size-20 shrink-0 rounded-full object-cover object-[center_18%] sm:size-24"
            />
          ) : null}
          <div>
            <p className="font-heading text-3xl leading-tight">{settings.therapist.name}</p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-[#5c564f]">{role}</p>
            {contact ? (
              <a href={publicPath(contact)} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#2f4a38] px-5 text-sm text-[#f6f1e8]">
                {text.book}
              </a>
            ) : null}
          </div>
        </div>

        <nav aria-label={text.menu} className="text-sm leading-7">
          <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.menu}</p>
          <div className="mt-3">
            {nav.map((item) => (
              <a key={item.id} className="block min-h-9" href={item.href ?? "#"}>
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="text-sm leading-7 md:col-start-2 lg:col-start-auto">
          <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.openContact}</p>
          <p className="mt-3">{settings.locationLabel}</p>
          {settings.landmarkLabel ? <p className="text-[#5c564f]">{settings.landmarkLabel}</p> : null}
          {settings.phone && tel ? (
            <p>
              <a href={`tel:${tel}`}>{settings.phone}</a>
            </p>
          ) : null}
          {settings.email ? (
            <p>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
          ) : null}
          <div className="mt-4 flex items-center gap-3">
            {settings.instagram ? (
              <a aria-label="Instagram" href={settings.instagram} target="_blank" rel="noopener noreferrer" className="grid size-11 place-items-center rounded-full border border-[#241f1c]/15">
                <InstagramIcon />
              </a>
            ) : null}
            {settings.facebook ? (
              <a aria-label="Facebook" href={settings.facebook} target="_blank" rel="noopener noreferrer" className="grid size-11 place-items-center rounded-full border border-[#241f1c]/15">
                <FacebookIcon />
              </a>
            ) : null}
          </div>
          <div className="mt-4 flex flex-col items-start gap-2">
            {privacy ? <a href={publicPath(privacy)}>{privacy.title}</a> : null}
            {terms ? <a href={publicPath(terms)}>{terms.title}</a> : null}
            {consent.needed ? (
              <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => consent.setOpen(true)}>
                {text.cookieSettings}
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="site-wrap border-t border-[#241f1c]/8 py-6">
        <PaletteSwitch locale={locale} />
      </div>
    </footer>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1Z" fill="currentColor" />
    </svg>
  );
}
