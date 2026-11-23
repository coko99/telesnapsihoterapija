import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageView } from "@/components/site/page-view";
import { PublicShell } from "@/components/site/shell";
import { loadSite } from "@/lib/content/cached";
import { readSiteSync } from "@/lib/content/fs";
import { publicNavigation } from "@/lib/content/nav";
import { homeJsonLd, pageMetadata } from "@/lib/content/page-meta";
import { findPublished } from "@/lib/content/paths";
import type { Locale } from "@/lib/content/types";

export function staticParams(locale: Locale) {
  return readSiteSync()
    .pages.filter((page) => page.locale === locale && page.status === "published")
    .map((page) => ({ slug: page.slug ? page.slug.split("/") : [] }));
}

export async function metadataFor(
  locale: Locale,
  params: Promise<{ slug?: string[] }>,
): Promise<Metadata> {
  const { slug } = await params;
  const site = await loadSite();
  const page = findPublished(site.pages, locale, slug);
  if (!page) return {};
  return pageMetadata(site, page);
}

export async function LocalePage({
  locale,
  params,
}: {
  locale: Locale;
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const site = await loadSite();
  const page = findPublished(site.pages, locale, slug);
  if (!page) notFound();
  const nav = publicNavigation(site.navigation[locale], site.pages);
  return (
    <PublicShell locale={locale} page={page} site={site} nav={nav}>
      <PageView page={page} site={site} nav={nav} />
      {page.template === "home" ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd(site, locale)) }} />
      ) : null}
    </PublicShell>
  );
}
