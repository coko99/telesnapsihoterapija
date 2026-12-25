import { ViewTransition } from "react";

import { Blocks } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { GlassButton } from "@/components/site/glass";
import { MapPanel } from "@/components/site/map-panel";
import { Reveal } from "@/components/site/reveal";
import { publicPath } from "@/lib/content/paths";
import { copy } from "@/lib/i18n";
import type { Block, Page, Site } from "@/lib/content/types";

const photos = {
  room: {
    src: "/media/prostor-razgovor.jpg",
    sr: "Svetla soba sa narandžastom foteljom, sivom garniturom i dnevnim svetlom.",
    en: "A bright room with an orange armchair, a grey sofa and daylight.",
  },
  chairs: {
    src: "/media/dve-fotelje.jpg",
    sr: "Dve svetle fotelje okrenute jedna ka drugoj, pored prozora.",
    en: "Two pale armchairs facing each other beside a window.",
  },
  hills: {
    src: "/media/pogled-brda.jpg",
    sr: "Žena sedi leđima okrenuta, gleda maglovita brda ispod masline.",
    en: "A woman sits with her back turned, looking toward misty hills beneath an olive tree.",
  },
  hands: {
    src: "/media/ruke-drzanje.jpg",
    sr: "Dve osobe drže jedna drugoj ruke.",
    en: "Two people holding each other's hands.",
  },
  path: {
    src: "/media/staza-masline.jpg",
    sr: "Staza kroz travu i masline, u jutarnjoj magli.",
    en: "A path through grass and olive trees in morning mist.",
  },
  flower: {
    src: "/media/beli-cvet.jpg",
    sr: "Beli cvet i njegova senka na svetlom zidu.",
    en: "A white flower and its shadow on a pale wall.",
  },
  breath: {
    src: "/media/dah-ruke.jpg",
    sr: "Sedeća osoba drži jednu šaku na grudima i drugu na stomaku.",
    en: "A seated person rests one hand on the chest and the other on the belly.",
  },
  notes: {
    src: "/media/beleska-caj.jpg",
    sr: "Otvorena sveska, olovka i šolja čaja na lanenom platnu.",
    en: "An open notebook, a pencil and a cup of tea on linen.",
  },
  watercolor: {
    src: "/media/akvarel-ruke.jpg",
    sr: "Akvarel žene raširenih ruku, pored mora i masline.",
    en: "A watercolor of a woman with open arms, beside the sea and an olive tree.",
  },
  sprout: {
    src: "/media/izdanak-kamen.jpg",
    sr: "Mali izdanak raste iz pukotine u kamenu.",
    en: "A small sprout growing from a crack in stone.",
  },
} as const;

type Photo = (typeof photos)[keyof typeof photos];

function visible(blocks: Block[]) {
  return blocks.filter(
    (block) => !block.hidden && (block.slot ?? "body") === "body" && block.type !== "gallery" && block.type !== "image",
  );
}

function alt(locale: Page["locale"], photo: Photo) {
  return locale === "sr" ? photo.sr : photo.en;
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
        {page.template === "article" || page.template === "index" || page.template === "legal" ? (
          <Article page={page} site={site} />
        ) : null}
      </article>
    </ViewTransition>
  );
}

function splitTitle(title: string) {
  const cut = title.indexOf(",");
  if (cut < 8) return [title, ""] as const;
  return [title.slice(0, cut + 1), title.slice(cut + 1).trim()] as const;
}

function contactHref(site: Site, locale: Page["locale"]) {
  const contactPage = site.pages.find((item) => item.locale === locale && item.template === "contact" && item.status === "published");
  return contactPage ? publicPath(contactPage) : locale === "en" ? "/en/contact" : "/kontakt";
}

function Home({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  const heroText = page.blocks.find((block) => !block.hidden && block.slot === "hero-text" && block.type === "text");
  const therapistPage = site.pages.find(
    (item) => item.locale === page.locale && item.translationKey === "therapist" && item.status === "published",
  );
  const prose = visible(page.blocks);
  const [first, second] = splitTitle(page.title);
  const href = contactHref(site, page.locale);

  return (
    <div>
      <section className="hero-stage">
        <img src={photos.chairs.src} alt={alt(page.locale, photos.chairs)} className="hero-photo hero-chairs" />
        <div className="hero-shade" />
        <div className="hero-inner site-wrap relative z-10 flex min-h-[100svh] items-end pb-10 pt-28 sm:pb-14 lg:items-center lg:pb-16 lg:pt-32">
          <div className="hero-panel glass-on-photo w-full max-w-2xl p-5 max-sm:pr-16 sm:p-8">
            {heroText && heroText.type === "text" ? (
              <p className="text-[0.95rem] leading-6 tracking-[0.02em] text-[#3f3832] sm:text-base">{heroText.markdown}</p>
            ) : null}
            <h1 className="hero-quote mt-3 font-heading text-[#241f1c]">
              <span className="block">{first}</span>
              {second ? <span className="mt-1 block">{second}</span> : null}
            </h1>
            <div className="mt-6">
              <GlassButton href={href}>{text.book}</GlassButton>
            </div>
          </div>
        </div>
      </section>

      <Reveal>
        <section className="site-wrap grid items-center gap-8 py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:py-16">
          <Blocks blocks={prose.slice(0, 1)} locale={page.locale} />
          <img
            src={photos.hills.src}
            alt={alt(page.locale, photos.hills)}
            className="aspect-[5/4] w-full rounded-[28px] object-cover object-[center_28%] lg:aspect-[4/5]"
          />
        </section>
      </Reveal>

      {prose[1] ? (
        <Reveal>
          <section className="site-wrap pb-4">
            <blockquote className="glass-surface px-5 py-6 sm:px-8 sm:py-8">
              <Blocks blocks={[prose[1]]} locale={page.locale} />
            </blockquote>
          </section>
        </Reveal>
      ) : null}

      <Reveal>
        <section className="site-wrap grid items-center gap-8 py-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14 lg:py-14">
          <img
            src={photos.hands.src}
            alt={alt(page.locale, photos.hands)}
            className="order-2 aspect-[5/4] w-full object-cover lg:order-1"
          />
          <div className="order-1 lg:order-2">
            <Blocks blocks={prose.slice(2, 3)} locale={page.locale} />
          </div>
        </section>
      </Reveal>

      <section className="bleed-photo">
        <img src={photos.path.src} alt={alt(page.locale, photos.path)} className="h-[38vh] w-full object-cover object-[center_62%] sm:h-[52vh]" />
      </section>

      {prose[3] ? (
        <Reveal>
          <section className="site-wrap grid items-center gap-8 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-16">
            <Blocks blocks={[prose[3]]} locale={page.locale} />
            <img src={photos.flower.src} alt={alt(page.locale, photos.flower)} className="aspect-[5/4] w-full rounded-[28px] object-cover object-[70%_center]" />
          </section>
        </Reveal>
      ) : null}

      {therapistPage ? <TherapistPreview page={therapistPage} site={site} /> : null}

      <section className="relative overflow-hidden">
        <img src={photos.notes.src} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover blur-md" />
        <div className="absolute inset-0 bg-[var(--paper)]/78" />
        <div className="site-wrap relative z-10 py-14 lg:py-16">
          <Reveal>
            <div className="glass-surface max-w-xl p-6 sm:p-8">
              <h2 className="font-heading text-4xl">{text.openContact}</h2>
              <p className="mt-3 text-base leading-7">{text.contactCta}</p>
              <p className="mt-4 text-sm leading-6 text-[#5c564f]">
                {site.settings.phone}
                <br />
                {site.settings.email ? (
                  <>
                    {site.settings.email}
                    <br />
                  </>
                ) : null}
                {site.settings.locationLabel}
                <br />
                {site.settings.landmarkLabel}
              </p>
              <div className="mt-5">
                <GlassButton href={href} className="max-sm:w-full max-sm:justify-center">
                  {text.book}
                </GlassButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function TherapistPreview({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  const profile = site.settings.therapist;
  const intro = visible(page.blocks).slice(0, 3);
  return (
    <Reveal>
      <section className="site-wrap grid items-center gap-8 py-12 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)] lg:gap-12 lg:py-16">
        {profile.portrait ? (
          <img
            src={profile.portrait}
            alt={page.locale === "sr" ? profile.portraitAlt : "Portrait of Tiana Mladenović."}
            className="mx-auto aspect-[4/5] w-full max-w-sm rounded-[28px] object-cover object-[center_18%]"
          />
        ) : null}
        <div>
          <h2 className="font-heading text-4xl sm:text-5xl">{page.title}</h2>
          <div className="mt-5">
            <Blocks blocks={intro} locale={page.locale} />
          </div>
          <a href={publicPath(page)} className="quiet-link mt-4 inline-flex min-h-11 items-center text-[#2f4a38]">
            {text.therapistMore}
          </a>
        </div>
      </section>
    </Reveal>
  );
}

function Therapist({ page, site }: { page: Page; site: Site }) {
  const profile = site.settings.therapist;
  const blocks = visible(page.blocks);
  return (
    <div>
      <section className="hero-stage min-h-[72svh]">
        <img src={photos.flower.src} alt={alt(page.locale, photos.flower)} className="hero-photo object-[68%_center]" />
        <div className="hero-shade" />
        <div className="hero-inner site-wrap relative z-10 flex min-h-[72svh] items-end pb-10 pt-28 sm:pb-12">
          <div className="hero-panel glass-on-photo flex w-full max-w-3xl flex-col gap-5 p-5 max-sm:pr-14 sm:flex-row sm:items-center sm:p-7">
            {profile.portrait ? (
              <img
                src={profile.portrait}
                alt={page.locale === "sr" ? profile.portraitAlt : "Portrait of Tiana Mladenović."}
                className="size-28 rounded-full object-cover object-[center_18%] sm:size-36"
              />
            ) : null}
            <div>
              <h1 className="font-heading text-4xl sm:text-5xl">{page.title}</h1>
              <div className="mt-3">
                <Blocks blocks={blocks.slice(0, 1)} locale={page.locale} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reveal>
        <section className="site-wrap grid gap-8 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:py-16">
          <Blocks blocks={blocks.slice(1, 3)} locale={page.locale} />
          <img src={photos.hands.src} alt={alt(page.locale, photos.hands)} className="aspect-[5/4] w-full rounded-[28px] object-cover lg:aspect-[4/5]" />
        </section>
      </Reveal>

      <section className="bleed-photo">
        <img src={photos.hills.src} alt={alt(page.locale, photos.hills)} className="h-[36vh] w-full object-cover object-[center_32%] sm:h-[48vh]" />
      </section>

      <Reveal>
        <section className="site-wrap max-w-3xl py-12 lg:py-16">
          <Blocks blocks={blocks.slice(3)} locale={page.locale} />
        </section>
      </Reveal>
    </div>
  );
}

function Article({ page, site }: { page: Page; site: Site }) {
  if (page.translationKey !== "therapy") {
    return (
      <div>
        <header className="site-wrap pt-28 pb-6 lg:pt-32">
          <h1 className="max-w-4xl font-heading text-4xl leading-tight sm:text-5xl">{page.title}</h1>
        </header>
        <div className="site-wrap py-8">
          <div className="max-w-2xl">
            <Blocks blocks={visible(page.blocks)} locale={page.locale} />
          </div>
        </div>
      </div>
    );
  }

  const blocks = visible(page.blocks);
  const sections = groupByHeading(blocks);
  const layouts: { photo: Photo; wide?: boolean; rounded?: boolean }[] = [
    { photo: photos.room, rounded: true },
    { photo: photos.path },
    { photo: photos.watercolor, wide: true },
    { photo: photos.notes, rounded: true },
    { photo: photos.flower },
    { photo: photos.sprout, wide: true },
  ];

  return (
    <div>
      <section className="hero-stage min-h-[68svh]">
        <img src={photos.breath.src} alt={alt(page.locale, photos.breath)} className="hero-photo object-[center_42%]" />
        <div className="hero-shade" />
        <div className="hero-inner site-wrap relative z-10 flex min-h-[68svh] items-end pb-10 pt-28 sm:pb-12">
          <div className="hero-panel glass-on-photo w-full max-w-2xl p-5 sm:p-7">
            <h1 className="font-heading text-4xl sm:text-5xl">{page.title}</h1>
          </div>
        </div>
      </section>

      {sections.map((section, index) => {
        const layout = layouts[index] ?? { photo: photos.notes, rounded: index % 2 === 0 };
        const flip = index % 2 === 1;
        return (
          <div key={section.heading?.id ?? index}>
            {layout.wide ? (
              <section className="bleed-photo">
                <img
                  src={layout.photo.src}
                  alt={alt(page.locale, layout.photo)}
                  className="h-[34vh] w-full object-cover object-center sm:h-[46vh]"
                />
              </section>
            ) : null}
            <Reveal>
              <section className={`site-wrap grid items-start gap-6 py-8 lg:gap-12 lg:py-14 ${layout.wide ? "" : "lg:grid-cols-2"}`}>
                {!layout.wide ? (
                  <img
                    src={layout.photo.src}
                    alt={alt(page.locale, layout.photo)}
                    className={`aspect-[5/4] w-full object-cover ${layout.rounded ? "rounded-[28px]" : ""} ${flip ? "lg:order-2" : ""}`}
                  />
                ) : null}
                <div className={flip && !layout.wide ? "lg:order-1" : ""}>
                  {section.heading ? <Blocks blocks={[section.heading]} locale={page.locale} /> : null}
                  <div className="mt-4">
                    <Blocks blocks={section.blocks} locale={page.locale} />
                  </div>
                </div>
              </section>
            </Reveal>
          </div>
        );
      })}

      <ContactClose site={site} locale={page.locale} />
    </div>
  );
}

function Contact({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  return (
    <div>
      <section className="relative overflow-hidden pt-24 lg:pt-28">
        <img src={photos.room.src} alt={alt(page.locale, photos.room)} className="absolute inset-0 h-full w-full scale-105 object-cover object-[center_40%] blur-[2px]" />
        <div className="absolute inset-0 bg-[var(--paper)]/74" />
        <div className="site-wrap relative z-10 py-12 lg:py-16">
          <div className="glass-on-photo max-w-xl p-5 sm:p-7">
            <h1 className="font-heading text-4xl sm:text-5xl">{page.title}</h1>
            <div className="mt-4">
              <Blocks blocks={visible(page.blocks)} locale={page.locale} />
            </div>
          </div>
        </div>
      </section>
      <section className="site-wrap grid gap-8 py-10 lg:grid-cols-12 lg:py-14">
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
            {site.settings.email ? (
              <div>
                <dt className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.emailLabel}</dt>
                <dd className="mt-1">
                  <a href={`mailto:${site.settings.email}`}>{site.settings.email}</a>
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
      </section>
    </div>
  );
}

function ContactClose({ site, locale }: { site: Site; locale: Page["locale"] }) {
  const text = copy(locale);
  return (
    <section className="site-wrap pb-12">
      <div className="glass-surface flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="font-heading text-3xl">{text.contactCta}</p>
        <GlassButton href={contactHref(site, locale)} className="max-sm:w-full max-sm:justify-center">
          {text.book}
        </GlassButton>
      </div>
    </section>
  );
}

function groupByHeading(blocks: Block[]) {
  const sections: { heading: Block | null; blocks: Block[] }[] = [];
  let current: { heading: Block | null; blocks: Block[] } | null = null;
  for (const block of blocks) {
    if (block.type === "heading" && block.level === 2) {
      current = { heading: block, blocks: [] };
      sections.push(current);
    } else if (current) current.blocks.push(block);
    else {
      current = { heading: null, blocks: [block] };
      sections.push(current);
    }
  }
  return sections;
}

function phoneHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("381")) return `+${digits}`;
  if (digits.startsWith("0")) return `+381${digits.slice(1)}`;
  return digits ? `+${digits}` : phone;
}
