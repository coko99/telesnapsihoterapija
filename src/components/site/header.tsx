"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { copy } from "@/lib/i18n";
import type { Locale, NavItem } from "@/lib/content/types";

type LanguageLink = {
  ready: boolean;
  href: string | null;
  homeHref: string;
};

export function Header({
  locale,
  items,
  siteName,
  logo,
  logoAlt,
  language,
}: {
  locale: Locale;
  items: NavItem[];
  siteName: string;
  logo: string;
  logoAlt: string;
  language: LanguageLink;
}) {
  const text = copy(locale);
  const pathname = usePathname();
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ id: string; path: string } | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const mobileOpen = mobilePath === pathname;
  const openId = menu?.path === pathname ? menu.id : null;
  const panelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const mobileOpenRef = useRef(false);
  mobileOpenRef.current = mobileOpen;
  const titleId = useId();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!desktopMenuRef.current?.contains(event.target as Node)) setMenu(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const opener = openerRef.current;
        setMenu(null);
        setMobilePath(null);
        if (mobileOpenRef.current) menuButtonRef.current?.focus();
        else opener?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>("a, button");
    focusable?.[0]?.focus();
    function trap(event: KeyboardEvent) {
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", trap);
    return () => document.removeEventListener("keydown", trap);
  }, [mobileOpen]);

  function onDesktopKey(event: React.KeyboardEvent<HTMLElement>, item: NavItem) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openerRef.current = event.currentTarget;
      setMenu({ id: item.id, path: pathname });
      requestAnimationFrame(() => {
        document.getElementById(`menu-${item.id}`)?.querySelector("a")?.focus();
      });
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-[60] bg-[#f6f1e8]/80 backdrop-blur-md">
      <div className="relative mx-auto flex h-20 w-full max-w-[1400px] items-center justify-between gap-4 px-4 md:px-8">
        <a href={locale === "en" ? "/en" : "/"} className="flex min-w-0 items-center gap-3 rounded-full pr-2">
          {logo ? (
            <img src={logo} alt={logoAlt || siteName} className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <Emblem />
          )}
          <span className="truncate font-heading text-sm leading-tight tracking-wide text-[#241f1c] sm:text-lg">{siteName}</span>
        </a>
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex" aria-label={text.menu} ref={desktopMenuRef}>
          {items.filter((item) => item.href !== "/kontakt" && item.href !== "/en/contact").map((item) =>
            item.children.length > 0 ? (
              <div className="relative" key={item.id}>
                <a
                  href={item.href ?? "#"}
                  className={`py-2 text-[0.68rem] tracking-[0.16em] uppercase transition-colors duration-500 hover:text-[#2f4a38] ${pathname === item.href ? "text-[#2f4a38]" : "text-[#241f1c]"}`}
                  aria-current={pathname === item.href ? "page" : undefined}
                  aria-expanded={openId === item.id}
                  aria-controls={`menu-${item.id}`}
                  onKeyDown={(event) => onDesktopKey(event, item)}
                >
                  {item.label}
                </a>
                <button
                  className="py-2 text-[0.68rem] tracking-[0.16em] text-[#5c564f] uppercase"
                  aria-expanded={openId === item.id}
                  aria-controls={`menu-${item.id}`}
                  aria-label={`${text.openSection} ${item.label}`}
                  onClick={(event) => {
                    openerRef.current = event.currentTarget;
                    setMenu(openId === item.id ? null : { id: item.id, path: pathname });
                  }}
                  onKeyDown={(event) => onDesktopKey(event, item)}
                >
                  ▾
                </button>
                {openId === item.id ? (
                  <div id={`menu-${item.id}`} role="menu" className="absolute top-11 left-0 z-50 min-w-64 border border-[#241f1c]/10 bg-[#f6f1e8] py-2">
                    {item.href ? (
                      <a role="menuitem" className="block px-4 py-2 text-sm" href={item.href}>
                        {text.overview}
                      </a>
                    ) : null}
                    {item.children.map((child) => (
                      <a
                        role="menuitem"
                        key={child.id}
                        className="block px-4 py-2 text-sm"
                        href={child.href ?? "#"}
                      >
                        {child.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <a
                key={item.id}
                href={item.href ?? "#"}
                className={`py-2 text-[0.68rem] tracking-[0.16em] uppercase transition-colors duration-500 hover:text-[#2f4a38] ${pathname === item.href ? "text-[#2f4a38]" : "text-[#241f1c]"}`}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </a>
            ),
          )}
        </nav>
        <div className="flex items-center gap-3">
          {items
            .filter((item) => item.href === "/kontakt" || item.href === "/en/contact")
            .map((item) => (
              <a key={item.id} href={item.href ?? "#"} className="hidden h-10 items-center rounded-full bg-white px-4 text-[0.68rem] tracking-[0.16em] text-[#241f1c] uppercase shadow-[0_8px_24px_rgba(36,31,28,0.08)] lg:inline-flex">
                {item.label}
                <span aria-hidden="true" className="ml-2">→</span>
              </a>
            ))}
          <LanguageSwitch locale={locale} language={language} />
          <button
            ref={menuButtonRef}
            className="px-1 py-2 text-sm lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobilni-meni"
            onClick={() => setMobilePath(mobileOpen ? null : pathname)}
          >
            {mobileOpen ? text.close : text.menu}
          </button>
        </div>
      </div>
      {mobileOpen ? (
        <div
          id="mobilni-meni"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-[#241f1c]/10 bg-[#f6f1e8] px-4 py-2 lg:hidden"
        >
          <p id={titleId} className="sr-only">
            {text.menu}
          </p>
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.id}>
                {item.children.length > 0 ? (
                  <div>
                    <button
                      className="flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left"
                      aria-expanded={mobileSection === item.id}
                      onClick={() => setMobileSection(mobileSection === item.id ? null : item.id)}
                    >
                      {item.label}
                      <span aria-hidden="true">{mobileSection === item.id ? "–" : "+"}</span>
                    </button>
                    {mobileSection === item.id ? (
                      <ul className="pb-2 pl-3">
                        {item.href ? (
                          <li>
                            <a className="block rounded-2xl px-3 py-2" href={item.href}>
                              {text.overview}
                            </a>
                          </li>
                        ) : null}
                        {item.children.map((child) => (
                          <li key={child.id}>
                            <a className="block rounded-2xl px-3 py-2" href={child.href ?? "#"}>
                              {child.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : (
                  <a className="block rounded-2xl px-3 py-3" href={item.href ?? "#"}>
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}

function LanguageSwitch({ locale, language }: { locale: Locale; language: LanguageLink }) {
  const text = copy(locale);
  if (!language.ready) return null;
  const label = locale === "sr" ? text.english : text.serbian;
  if (language.href) {
    return (
      <a className="px-1 py-2 text-sm text-[#5c564f] sm:text-[0.68rem] sm:tracking-[0.16em] sm:uppercase" href={language.href} hrefLang={locale === "sr" ? "en" : "sr"}>
        {label}
      </a>
    );
  }
  return (
    <span className="flex items-center gap-2">
      <a className="px-1 py-2 text-sm text-[#5c564f]" href={language.homeHref}>
        {language.homeHref === "/en" ? text.otherHome : text.serbian}
      </a>
      <span className="sr-only">{text.noTranslation}</span>
    </span>
  );
}

function Emblem() {
  return (
    <svg viewBox="0 0 64 64" className="size-10" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#f4efe6" />
      <circle cx="32" cy="30" r="16" fill="#efe6d8" />
      <path d="M32 18c2 0 3.2 1.6 3.2 3.3S34 25 32 25s-3.2-1.6-3.2-3.7S30 18 32 18Z" stroke="#7a5a42" strokeWidth="1.6" fill="none" />
      <path d="M25 41c1-5.2 3.3-8 7-8s6 2.8 7 8" stroke="#7a5a42" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M32 28.5c-2 1.8-2.8 3.6-2.6 5.4 1.3-.1 2.2-1 2.6-2.2.4 1.2 1.3 2.1 2.6 2.2.2-1.8-.6-3.6-2.6-5.4Z" stroke="#7a5a42" strokeWidth="1.3" fill="none" />
      <path d="M18 30c2-5 4.6-7 7.2-5.8M20 34c1.2-2.6 2.8-3.8 4.6-3.2M46 35c-2 4.6-4.6 6.6-7.2 5.4M44 31c-1.3 2.5-3 3.6-4.8 3" stroke="#6d8668" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
