import { findTranslation, publicPath, siteUrl } from "./paths";
import type { Locale, Page, Site } from "./types";
import type { Metadata } from "next";

export function pageMetadata(site: Site, page: Page): Metadata {
  const translation = findTranslation(site.pages, page);
  const languages: Record<string, string> = {
    [page.locale]: publicPath(page),
  };
  if (translation) languages[translation.locale] = publicPath(translation);
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription,
    alternates: { canonical: publicPath(page), languages },
    openGraph: {
      title: page.seoTitle || page.title,
      description: page.seoDescription,
      url: publicPath(page),
      locale: page.locale === "sr" ? "sr_RS" : "en_US",
      type: "website",
      images: page.ogImage ? [{ url: page.ogImage, alt: page.title }] : undefined,
    },
  };
}

export function homeJsonLd(site: Site, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.settings.siteName,
    url: `${siteUrl()}${locale === "en" ? "/en" : ""}`,
    email: site.settings.email,
    areaServed: "Beograd",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Beograd",
      addressRegion: "Zvezdara",
      addressCountry: "RS",
    },
  };
}
