import { Suspense } from "react";

import { englishReady, findTranslation, publicPath } from "@/lib/content/paths";
import type { Locale, Page, Site } from "@/lib/content/types";

import { ConsentProvider } from "./consent";
import { FloatingContact } from "./floating-contact";
import { Footer } from "./footer";
import { Header } from "./header";

function needsConsent(site: Site) {
  if (site.settings.integrations.mapEmbed) return true;
  if (site.settings.integrations.analyticsProvider !== "none") return true;
  return site.pages.some(
    (page) => page.status === "published" && page.blocks.some((block) => !block.hidden && block.type === "video"),
  );
}

export function PublicShell({
  locale,
  page,
  site,
  nav,
  children,
}: {
  locale: Locale;
  page: Page;
  site: Site;
  nav: import("@/lib/content/types").NavItem[];
  children: React.ReactNode;
}) {
  const translation = findTranslation(site.pages, page);
  const ready = englishReady(site.pages);
  return (
    <ConsentProvider
      locale={locale}
      needed={needsConsent(site)}
      analyticsProvider={site.settings.integrations.analyticsProvider}
      analyticsDomain={site.settings.integrations.analyticsDomain}
    >
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(locale)}` }} />
      <a href="#sadrzaj" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        {locale === "sr" ? "Preskoči na sadržaj" : "Skip to content"}
      </a>
      <Suspense fallback={<div className="h-20" />}>
        <Header
          locale={locale}
          items={nav}
          siteName={site.settings.siteName}
          logo={site.settings.logo}
          logoAlt={site.settings.logoAlt}
          language={{
            ready,
            href: translation ? publicPath(translation) : null,
            homeHref: locale === "sr" ? "/en" : "/",
          }}
        />
      </Suspense>
      <main id="sadrzaj" lang={locale} className="pb-24 lg:pb-8">
        {children}
      </main>
      <Footer locale={locale} settings={site.settings} pages={site.pages.filter((item) => item.status === "published")} nav={nav} />
      <FloatingContact locale={locale} settings={site.settings} />
    </ConsentProvider>
  );
}
