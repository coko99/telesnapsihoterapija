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
  const digits = settings.phone.replace(/\D/g, "");
  const tel = digits.startsWith("0") ? `+381${digits.slice(1)}` : digits ? `+${digits}` : "";

  return (
    <footer className="border-t border-[#241f1c]/10">
      <div className="site-wrap grid gap-8 py-10 md:grid-cols-4 md:py-12">
        <div>
          <p className="font-heading text-2xl">{settings.siteName}</p>
          {settings.footerNote ? <p className="mt-2 max-w-xs text-sm leading-6 text-[#5c564f]">{settings.footerNote}</p> : null}
        </div>
        <nav aria-label={text.menu} className="text-sm leading-7">
          {nav.map((item) => (
            <a key={item.id} className="block min-h-8" href={item.href ?? "#"}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="text-sm leading-7">
          <p>{settings.locationLabel}</p>
          {settings.landmarkLabel ? <p className="text-[#5c564f]">{settings.landmarkLabel}</p> : null}
          <a className="text-[#2f4a38] underline underline-offset-4" href={`mailto:${settings.email}`}>
            {settings.email}
          </a>
          {settings.phone && tel ? (
            <p>
              <a href={`tel:${tel}`}>{settings.phone}</a>
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-start gap-3 text-sm">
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
          {privacy ? <a href={publicPath(privacy)}>{privacy.title}</a> : null}
          {terms ? <a href={publicPath(terms)}>{terms.title}</a> : null}
          {consent.needed ? (
            <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => consent.setOpen(true)}>
              {text.cookieSettings}
            </button>
          ) : null}
          <PaletteSwitch locale={locale} />
        </div>
      </div>
      {settings.partners.length > 0 ? (
        <div className="site-wrap pb-8">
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
        <ul className="site-wrap flex flex-wrap gap-3 pb-8">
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
