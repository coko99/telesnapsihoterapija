import { ViewTransition } from "react";

import { Blocks } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { MapPanel } from "@/components/site/map-panel";
import { copy } from "@/lib/i18n";
import type { Block, Page, Site } from "@/lib/content/types";

function visible(blocks: Block[], slot?: Block["slot"]) {
  return blocks.filter((block) => !block.hidden && (slot ? (block.slot ?? "body") === slot : (block.slot ?? "body") === "body"));
}

export function PageView({
  page,
  site,
  preview = false,
}: {
  page: Page;
  site: Site;
  nav?: unknown;
  preview?: boolean;
}) {
  const text = copy(page.locale);
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="page-fade">
      <article>
        {preview ? (
          <p className="site-wrap relative z-10 pt-24 text-sm text-[#2c2833]">
            <span className="inline-block bg-[#efeaf6] px-4 py-3">{text.draftBanner}</span>
          </p>
        ) : null}
        {page.template === "home" ? <Home page={page} site={site} /> : null}
        {page.template === "therapist" ? <Therapist page={page} site={site} /> : null}
        {page.template === "contact" ? <Contact page={page} site={site} /> : null}
        {page.template === "article" || page.template === "index" || page.template === "legal" ? <Article page={page} /> : null}
      </article>
    </ViewTransition>
  );
}

function splitTitle(title: string) {
  const cut = title.indexOf(",");
  if (cut < 8) return [title, ""] as const;
  return [title.slice(0, cut + 1), title.slice(cut + 1).trim()] as const;
}

function Home({ page, site }: { page: Page; site: Site }) {
  const heroText = page.blocks.find((block) => !block.hidden && block.slot === "hero-text" && block.type === "text");
  const heroImage = page.blocks.find((block) => !block.hidden && block.slot === "hero-image" && block.type === "image");
  const therapistPage = site.pages.find((item) => item.locale === page.locale && item.translationKey === "therapist" && item.status === "published");
  const body = visible(page.blocks);
  const prose = body.filter((block) => block.type !== "gallery" && block.type !== "image");
  const pictures = body.filter((block) => block.type === "gallery" || block.type === "image");
  const [first, second] = splitTitle(page.title);

  return (
    <div>
      <section className="site-wrap pt-28 pb-6 lg:pt-32">
        {heroText && heroText.type === "text" ? (
          <p className="max-w-2xl text-base leading-7 text-[#5c564f] lg:text-lg">{heroText.markdown}</p>
        ) : null}
        <h1 className="hero-title mt-3 font-heading text-[#241f1c]">
          <span className="block">{first}</span>
          {second ? <span className="block">{second}</span> : null}
        </h1>
      </section>

      {heroImage && heroImage.type === "image" ? (
        <section className="site-wrap pb-4">
          <img
            src={heroImage.src}
            alt={heroImage.alt}
            className="aspect-[4/3] w-full rounded-[24px] object-cover object-center lg:aspect-[16/9] lg:rounded-[28px]"
          />
        </section>
      ) : null}

      <section className="site-wrap py-8 lg:py-10">
        <div className="max-w-2xl max-lg:pr-14">
          <Blocks blocks={prose} locale={page.locale} />
        </div>
      </section>

      {pictures.length > 0 ? (
        <section className="site-wrap pb-4">
          <Blocks blocks={pictures} locale={page.locale} />
        </section>
      ) : null}

      {therapistPage ? <TherapistBlock page={therapistPage} site={site} heading="h2" /> : null}

      <ContactBlock page={page} site={site} heading="h2" />
    </div>
  );
}

function Therapist({ page, site }: { page: Page; site: Site }) {
  return (
    <div className="pt-24 lg:pt-28">
      <TherapistBlock page={page} site={site} heading="h1" />
    </div>
  );
}

function TherapistBlock({ page, site, heading }: { page: Page; site: Site; heading?: "h1" | "h2" }) {
  const profile = site.settings.therapist;
  const portraitAlt = page.locale === "sr" ? profile.portraitAlt || "Portret" : "Portrait of Tiana Mladenović.";
  const Heading = heading ?? "h2";
  return (
    <section className="site-wrap py-8 lg:py-12">
      {heading ? <Heading className="font-heading text-4xl text-balance sm:text-5xl">{page.title}</Heading> : null}
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)]">
        {profile.portrait ? (
          <img
            src={profile.portrait}
            alt={portraitAlt}
            className="mx-auto aspect-square w-[min(18rem,70vw)] rounded-full object-cover object-[center_18%]"
          />
        ) : null}
        <div className="max-w-2xl max-lg:pr-14">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
      </div>
    </section>
  );
}

function Contact({ page, site }: { page: Page; site: Site }) {
  return (
    <div className="pt-24 lg:pt-28">
      <ContactBlock page={page} site={site} heading="h1" />
    </div>
  );
}

function ContactBlock({ page, site, heading }: { page: Page; site: Site; heading?: "h1" | "h2" }) {
  const text = copy(page.locale);
  const contactPage = site.pages.find((item) => item.locale === page.locale && item.template === "contact" && item.status === "published") ?? page;
  const intro = visible(contactPage.blocks);
  const Heading = heading ?? "h2";
  return (
    <section className="site-wrap py-8 lg:py-12">
      {heading ? <Heading className="font-heading text-4xl text-balance sm:text-5xl">{contactPage.title}</Heading> : null}
      {intro.length > 0 ? (
        <div className="mt-4 max-w-2xl">
          <Blocks blocks={intro} locale={page.locale} />
        </div>
      ) : null}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <dl className="space-y-6">
            {site.settings.phone ? (
              <div>
                <dt className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.phoneLabel}</dt>
                <dd className="mt-1">
                  <a href={`tel:${phoneHref(site.settings.phone)}`}>{site.settings.phone}</a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{site.settings.locationLabel}</dt>
              <dd className="mt-1">{site.settings.landmarkLabel}</dd>
            </div>
          </dl>
          <div className="mt-6">
            <MapPanel settings={site.settings} locale={page.locale} />
          </div>
        </div>
        <div className="max-lg:pr-[4.75rem] lg:col-span-6 lg:col-start-7">
          <ContactForm locale={page.locale} notice={site.settings.privacyNoticeApproved ? site.settings.privacyNotice : ""} />
        </div>
      </div>
    </section>
  );
}

function Article({ page }: { page: Page }) {
  return (
    <div>
      <header className="site-wrap pt-28 pb-6 lg:pt-32 lg:pb-8">
        <h1 className="max-w-4xl font-heading text-4xl leading-tight text-balance sm:text-5xl">{page.title}</h1>
      </header>
      <div className="site-wrap py-8 lg:py-12">
        <div className="max-w-2xl max-lg:pr-14">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
      </div>
    </div>
  );
}

function phoneHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("381")) return `+${digits}`;
  if (digits.startsWith("0")) return `+381${digits.slice(1)}`;
  return digits ? `+${digits}` : phone;
}
