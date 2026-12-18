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
    <footer className="border-t border-[#241f1c]/10">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr_auto] md:items-start md:px-8">
        <div>
          <p className="font-heading text-3xl">{settings.siteName}</p>
          {settings.footerNote ? <p className="mt-2 max-w-sm text-sm leading-6 text-[#5c564f]">{settings.footerNote}</p> : null}
        </div>
        <div className="text-sm leading-7">
          <p>{settings.locationLabel}</p>
          <a className="text-[#2f4a38] underline underline-offset-4" href={`mailto:${settings.email}`}>
            {settings.email}
          </a>
          {settings.phone ? <p>{settings.phone}</p> : null}
        </div>
        <div className="flex flex-col items-start gap-3 text-sm">
          <div className="flex items-center gap-3">
            {settings.instagram ? (
              <a aria-label="Instagram, tiana_body_soul_mind" href={settings.instagram} target="_blank" rel="noopener noreferrer" className="grid size-10 place-items-center rounded-full border border-[#241f1c]/15">
                <InstagramIcon />
              </a>
            ) : null}
            {settings.facebook ? (
              <a aria-label="Facebook" href={settings.facebook} target="_blank" rel="noopener noreferrer" className="grid size-10 place-items-center rounded-full border border-[#241f1c]/15">
                <FacebookIcon />
              </a>
            ) : null}
          </div>
          {privacy ? <a href={publicPath(privacy)}>{privacy.title}</a> : null}
          {terms ? <a href={publicPath(terms)}>{terms.title}</a> : null}
          {consent.needed ? (
            <button type="button" className="underline underline-offset-4" onClick={() => consent.setOpen(true)}>
              {text.cookieSettings}
            </button>
          ) : null}
        </div>
      </div>
      {settings.partners.length > 0 ? (
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-8 md:px-8">
          <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.partners}</p>
          <ul className="mt-3 flex flex-wrap items-center gap-4">
            {settings.partners.map((partner) => (
              <li key={partner.id}>
                <a href={partner.href}>
                  <img src={partner.logo} alt={partner.name} className="h-10 w-auto" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {settings.cardLogos.length > 0 ? (
        <ul className="mx-auto flex w-full max-w-[1200px] flex-wrap gap-3 px-4 pb-8 md:px-8">
          {settings.cardLogos.map((card) => (
            <li key={card.id}>
              <img src={card.logo} alt={card.name} className="h-8 w-auto" />
            </li>
          ))}
        </ul>
      ) : null}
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
