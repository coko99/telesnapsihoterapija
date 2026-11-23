import type { Locale, Page } from "./types";

export function publicPath(page: Pick<Page, "locale" | "slug">): string {
  if (page.locale === "en") {
    return page.slug ? `/en/${page.slug}` : "/en";
  }
  return page.slug ? `/${page.slug}` : "/";
}

export function slugFromParts(parts: string[] | undefined): string {
  return (parts ?? []).filter(Boolean).join("/");
}

export function findPublished(
  pages: Page[],
  locale: Locale,
  parts: string[] | undefined,
): Page | null {
  const slug = slugFromParts(parts);
  return (
    pages.find(
      (page) =>
        page.locale === locale &&
        page.slug === slug &&
        page.status === "published",
    ) ?? null
  );
}

export function findTranslation(pages: Page[], page: Page): Page | null {
  const other = page.locale === "sr" ? "en" : "sr";
  return (
    pages.find(
      (item) =>
        item.translationKey === page.translationKey &&
        item.locale === other &&
        item.status === "published",
    ) ?? null
  );
}

export function englishReady(pages: Page[]): boolean {
  return pages.some(
    (page) => page.locale === "en" && page.status === "published",
  );
}

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return configured || "https://telesna-psihoterapija.rs";
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    č: "c",
    ć: "c",
    š: "s",
    ž: "z",
    đ: "d",
    Č: "c",
    Ć: "c",
    Š: "s",
    Ž: "z",
    Đ: "d",
  };
  const replaced = Array.from(input)
    .map((char) => map[char] ?? char)
    .join("");
  return replaced
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function safeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const value = href.trim();
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function mediaSrc(src: string): boolean {
  return /^\/media\/[a-zA-Z0-9._-]+$/.test(src);
}
