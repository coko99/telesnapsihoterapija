"use client";

import { copy } from "@/lib/i18n";
import type { Locale, Page, Settings } from "@/lib/content/types";
import { publicPath } from "@/lib/content/paths";

import { useConsent } from "./consent";

export function Footer({
  locale,
  settings,
  pages,
}: {
  locale: Locale;
  settings: Settings;
  pages: Page[];
}) {
  const text = copy(locale);
  const consent = useConsent();
  const privacy = pages.find((page) => page.locale === locale && page.translationKey === "privacy" && page.status === "published");
  const terms = pages.find((page) => page.locale === locale && page.translationKey === "terms" && page.status === "published");

  return (
    <footer className="mx-auto mt-8 w-full max-w-6xl px-4 pb-8 sm:mt-16 sm:px-6 sm:pb-10">
      <div className="glass rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-heading text-3xl">{settings.siteName}</p>
            <p className="mt-2 text-[#4e4842]">{settings.locationLabel}</p>
            <a className="mt-1 block text-[#2f4a38] underline underline-offset-4" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
            {settings.phone ? <p className="mt-1">{settings.phone}</p> : null}
            {settings.footerNote ? <p className="mt-3 max-w-md text-sm leading-6 text-[#5c564f]">{settings.footerNote}</p> : null}
          </div>
          <div className="flex items-center gap-3">
            {settings.instagram ? (
              <a aria-label="Instagram, tiana_body_soul_mind" href={settings.instagram} target="_blank" rel="noopener noreferrer" className="grid size-11 place-items-center rounded-full border border-[#241f1c]/15">
                <InstagramIcon />
              </a>
            ) : null}
            {settings.facebook ? (
              <a aria-label="Facebook" href={settings.facebook} target="_blank" rel="noopener noreferrer" className="grid size-11 place-items-center rounded-full border border-[#241f1c]/15">
                <FacebookIcon />
              </a>
            ) : null}
          </div>
        </div>
        {settings.partners.length > 0 ? (
          <div className="mt-8">
            <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.partners}</p>
            <ul className="mt-3 flex flex-wrap items-center gap-4">
              {settings.partners.map((partner) => (
                <li key={partner.id}>
                  <a href={partner.href}>
                    <img src={partner.logo} alt={partner.name} className="h-12 w-auto" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {settings.cardLogos.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-3">
            {settings.cardLogos.map((card) => (
              <li key={card.id}>
                <img src={card.logo} alt={card.name} className="h-8 w-auto" />
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          {privacy ? <a href={publicPath(privacy)}>{privacy.title}</a> : null}
          {terms ? <a href={publicPath(terms)}>{terms.title}</a> : null}
          {consent.needed ? (
            <button type="button" className="underline underline-offset-4" onClick={() => consent.setOpen(true)}>
              {text.cookieSettings}
            </button>
          ) : null}
        </div>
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
