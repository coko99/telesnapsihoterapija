import { ViewTransition } from "react";

import { Blocks } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { MapPanel } from "@/components/site/map-panel";
import { sceneAlt, sceneFor, scenes } from "@/components/site/scenes";
import { findNavItem } from "@/lib/content/nav";
import { publicPath, safeHref } from "@/lib/content/paths";
import { copy } from "@/lib/i18n";
import type { Block, NavItem, Page, Site } from "@/lib/content/types";

function visible(blocks: Block[], slot?: Block["slot"]) {
  return blocks.filter((block) => !block.hidden && (slot ? (block.slot ?? "body") === slot : (block.slot ?? "body") === "body"));
}

export function PageView({
  page,
  site,
  nav,
  preview = false,
}: {
  page: Page;
  site: Site;
  nav: NavItem[];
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
      {page.template === "home" ? <Home page={page} site={site} nav={nav} /> : null}
      {page.template === "index" ? <Index page={page} site={site} nav={nav} /> : null}
      {page.template === "therapist" ? <Therapist page={page} site={site} /> : null}
      {page.template === "contact" ? <Contact page={page} site={site} /> : null}
      {page.template === "article" || page.template === "legal" ? <Article page={page} /> : null}
    </article>
    </ViewTransition>
  );
}

function HeroCopy({
  heroImage,
  heroText,
  heroButton,
  href,
  location,
  title,
}: {
  heroImage: Block | undefined;
  heroText: Block | undefined;
  heroButton: Block | undefined;
  href: string | null;
  location: string;
  title: string;
}) {
  const long = title.length > 80;
  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-4">
        {heroImage && heroImage.type === "image" ? (
          <div className="size-14 shrink-0 overflow-hidden rounded-full sm:size-16">
            <img src={heroImage.src} alt={heroImage.alt} className="size-full scale-[1.58] object-cover object-center" />
          </div>
        ) : null}
        <p className="text-xs tracking-[0.28em] text-[#5c564f] uppercase">{location}</p>
      </div>
      <h1 className={`mt-6 font-heading text-balance text-[#241f1c] ${long ? "text-[1.7rem] leading-[1.22] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.14]" : "text-5xl leading-[1.05] sm:text-6xl"}`}>
        {title}
      </h1>
      {heroText && heroText.type === "text" ? (
        <p className="mt-6 max-w-md text-base leading-7 text-[#3c3834] sm:text-lg sm:leading-8">{heroText.markdown}</p>
      ) : null}
      {heroButton && heroButton.type === "button" && href ? (
        <a href={href} className="mt-8 inline-flex h-11 items-center rounded-full bg-[#2f4a38] px-5 text-[#f6f1e8] transition-colors duration-500 hover:bg-[#243c2d]">
          {heroButton.label}
        </a>
      ) : null}
    </div>
  );
}

const storyFrames = [scenes.jutro, scenes.stolice, scenes.prozorTelo, scenes.uvod];

function Home({ page, site, nav }: { page: Page; site: Site; nav: NavItem[] }) {
  const text = copy(page.locale);
  const heroText = page.blocks.find((block) => !block.hidden && block.slot === "hero-text" && block.type === "text");
  const heroImage = page.blocks.find((block) => !block.hidden && block.slot === "hero-image" && block.type === "image");
  const heroButton = page.blocks.find((block) => !block.hidden && block.slot === "hero-button" && block.type === "button");
  const therapy = nav.find((item) => item.children.length > 0);
  const therapistPage = site.pages.find((item) => item.locale === page.locale && item.translationKey === "therapist" && item.status === "published");
  const contactPage = site.pages.find((item) => item.locale === page.locale && item.template === "contact" && item.status === "published");
  const sections = group(visible(page.blocks));
  const href = heroButton && heroButton.type === "button" ? safeHref(heroButton.href) : null;
  const profile = site.settings.therapist;
  const roomAlt = page.locale === "sr" ? "Dnevna soba u večernjem svetlu, sa narandžastom foteljom i sivom garniturom." : "An evening living room with an orange armchair and a grey sofa.";

  return (
    <div>
      <section className="relative min-h-svh lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,0.92fr)_1.08fr]">
        <div className="motion-frame absolute inset-0 lg:hidden">
          <img src="/media/prostor-razgovor.jpg" alt={roomAlt} className="motion-photo object-[center_60%]" />
          <span className="absolute inset-0 bg-[#f6f1e8]/35" />
        </div>
        <div className="hero-copy relative z-10 flex flex-col lg:justify-center lg:pb-10">
          <div className="glass-panel p-6 sm:p-8 lg:contents">
            <HeroCopy heroImage={heroImage} heroText={heroText} heroButton={heroButton} href={href} location={site.settings.locationLabel} title={page.title} />
          </div>
        </div>
        <div className="motion-frame relative hidden min-h-svh lg:block">
          <img src="/media/prostor-razgovor.jpg" alt={roomAlt} className="motion-photo object-[center_60%]" />
          <span className="hero-curve" aria-hidden="true" />
        </div>
      </section>

      {sections.map((section, index) => (
        <HomeBeat key={section.title ?? section.blocks[0]?.id} section={section} index={index} locale={page.locale} />
      ))}

      {therapy ? (
        <section className="site-wrap py-24 lg:py-36">
          <h2 className="text-center font-heading text-4xl text-balance sm:text-6xl">{text.topicsTitle}</h2>
          <ol className="mx-auto mt-16 max-w-3xl space-y-12">
            {therapy.children.map((child, index) => {
              const linked = site.pages.find((item) => item.id === child.pageId);
              return (
                <li key={child.id} className="reveal">
                  <a href={child.href ?? "#"} className="group grid gap-3 sm:grid-cols-[4.5rem_1fr] sm:gap-8">
                    <span className="font-heading text-2xl text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-heading text-3xl transition-colors duration-500 group-hover:text-[#2f4a38] sm:text-4xl">{child.label}</span>
                      {linked?.seoDescription ? <span className="mt-3 block max-w-xl text-sm leading-6 text-[#5c564f]">{linked.seoDescription}</span> : null}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      <section className="lg:grid lg:min-h-[82vh] lg:grid-cols-2">
        <div className="motion-frame min-h-[78vw] lg:min-h-[82vh]">
          {profile.portrait ? (
            <img
              src={profile.portrait}
              alt={page.locale === "en" ? "Portrait of Tiana Mladenović." : profile.portraitAlt || profile.name || text.therapistTitle}
              className="motion-photo object-[center_18%]"
            />
          ) : (
            <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="motion-photo object-[center_40%]" />
          )}
        </div>
        <div className="flex flex-col justify-center px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
          <h2 className="max-w-md font-heading text-5xl text-balance sm:text-6xl">{profile.name || text.therapistTitle}</h2>
          <p className="mt-6 max-w-md text-lg leading-8">
            {profile.name
              ? page.locale === "en"
                ? "I am Tiana Mladenović, a body psychotherapist under supervision."
                : "Ja sam Tiana Mladenović, telesna psihoterapeutkinja pod supervizijom."
              : profile.bio || text.therapistEmpty}
          </p>
          {therapistPage ? (
            <a className="quiet-link mt-6 w-fit text-[#2f4a38]" href={publicPath(therapistPage)}>
              {text.therapistMore}
            </a>
          ) : null}
        </div>
      </section>

      <section className="relative min-h-[70vh]">
        <div className="motion-frame absolute inset-0">
          <img src={scenes.uvod} alt={sceneAlt(page.locale, scenes.uvod)} className="motion-photo" />
          <span className="absolute inset-0 bg-[#241f1c]/20" />
        </div>
        <div className="relative flex min-h-[70vh] items-center">
          <div className="site-wrap">
            <div className="glass-panel reveal max-w-xl p-8 sm:p-10">
              <h2 className="font-heading text-4xl text-balance sm:text-5xl">{text.contactBand}</h2>
              {contactPage ? (
                <a href={publicPath(contactPage)} className="mt-8 inline-flex h-11 items-center rounded-full bg-[#2f4a38] px-5 text-[#f6f1e8] transition-colors duration-500 hover:bg-[#243c2d]">
                  {text.contactCta}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function HomeBeat({
  section,
  index,
  locale,
}: {
  section: { title: string | null; blocks: Block[] };
  index: number;
  locale: Page["locale"];
}) {
  const frame = storyFrames[index % storyFrames.length];
  const title = section.title ? <h2 className="font-heading text-balance text-4xl sm:text-5xl lg:text-6xl">{section.title}</h2> : null;
  if (index % 4 === 0) {
    return (
      <section className="site-wrap py-24 text-center lg:py-36">
        <div className="reveal mx-auto max-w-3xl">
          {title}
          <div className="mx-auto mt-8 max-w-2xl text-left sm:text-center">
            <Blocks blocks={section.blocks} locale={locale} />
          </div>
        </div>
      </section>
    );
  }
  if (index % 4 === 1) {
    return (
      <section className="relative min-h-[78vh]">
        <div className="motion-frame absolute inset-0">
          <img src={frame} alt={sceneAlt(locale, frame)} className="motion-photo" />
          <span className="absolute inset-0 bg-[#241f1c]/25" />
        </div>
        <div className="relative flex min-h-[78vh] items-center">
          <div className="site-wrap">
            <div className="glass-panel reveal max-w-xl p-8 sm:p-12">
              {title}
              <div className="mt-6">
                <Blocks blocks={section.blocks} locale={locale} />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
  if (index % 4 === 2) {
    return (
      <section className="grid items-center gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="px-5 py-4 sm:px-10 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:py-24 lg:pr-[max(2rem,calc((100vw-1200px)/2+2rem))] lg:pl-10">
          <div className="reveal max-w-xl">
            {title}
            <div className="mt-6">
              <Blocks blocks={section.blocks} locale={locale} />
            </div>
          </div>
        </div>
        <div className="motion-frame mx-5 min-h-[70vw] sm:mx-8 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mx-0 lg:min-h-[78vh]">
          <img src={frame} alt={sceneAlt(locale, frame)} className="motion-photo object-[center_30%]" />
        </div>
      </section>
    );
  }
  return (
    <section className="grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,0.85fr)_1.15fr] lg:py-8">
      <div className="hero-copy">
        <div className="reveal max-w-xl">
          {title}
          <div className="mt-6">
            <Blocks blocks={section.blocks} locale={locale} />
          </div>
        </div>
      </div>
      <div className="motion-frame min-h-[58vw] lg:min-h-[74vh]">
        <img src={frame} alt={sceneAlt(locale, frame)} className="motion-photo" />
      </div>
    </section>
  );
}

function Index({ page, site, nav }: { page: Page; site: Site; nav: NavItem[] }) {
  const item = findNavItem(nav, page.id);
  const children = item?.children ?? [];
  const frame = sceneFor(page.translationKey);
  return (
    <div>
      <header className="relative min-h-[62vh]">
        <div className="motion-frame absolute inset-0">
          <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
          <span className="absolute inset-0 bg-[#241f1c]/25" />
        </div>
        <div className="relative flex min-h-[62vh] items-end">
          <div className="site-wrap pb-12 pt-32">
            <div className="glass-panel reveal max-w-xl p-8 sm:p-10">
              <h1 className="font-heading text-5xl text-balance sm:text-6xl">{page.title}</h1>
            </div>
          </div>
        </div>
      </header>
      <div className="site-wrap py-16 lg:py-24">
        <div className="ml-auto max-w-2xl">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
        {children.length > 0 ? (
          <ol className="mx-auto mt-16 max-w-3xl space-y-10">
            {children.map((child, index) => {
              const linked = site.pages.find((entry) => entry.id === child.pageId);
              return (
                <li key={child.id}>
                  <a className="group grid gap-3 sm:grid-cols-[4.5rem_1fr]" href={child.href ?? "#"}>
                    <span className="font-heading text-2xl text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-heading text-3xl transition-colors duration-500 group-hover:text-[#2f4a38]">{child.label}</span>
                      {linked?.seoDescription ? <span className="mt-2 block text-sm leading-6 text-[#5c564f]">{linked.seoDescription}</span> : null}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>
    </div>
  );
}

function Therapist({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  const profile = site.settings.therapist;
  const serbian = page.locale === "sr";
  const fields = serbian
    ? [
        [text.education, profile.education],
        [text.qualifications, profile.qualifications],
        [text.experience, profile.experience],
        [text.memberships, profile.memberships],
      ].filter(([, value]) => value.trim())
    : [];
  return (
    <div>
      <div className="lg:grid lg:min-h-[88vh] lg:grid-cols-[minmax(0,0.86fr)_1.14fr]">
        <div className="motion-frame mt-16 min-h-[118vw] lg:mt-0 lg:min-h-[88vh]">
          {profile.portrait ? (
            <img src={profile.portrait} alt={serbian ? profile.portraitAlt || profile.name : "Portrait of Tiana Mladenović."} className="motion-photo object-[center_18%]" />
          ) : (
            <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="motion-photo object-[center_35%]" />
          )}
        </div>
        <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:py-24 lg:pr-[max(2rem,calc((100vw-1200px)/2+2rem))] lg:pl-16">
          {profile.name && profile.name !== page.title ? (
            <p className="text-xs tracking-[0.22em] text-[#5c564f] uppercase">{page.title}</p>
          ) : null}
          <h1 className="mt-4 max-w-xl font-heading text-5xl text-balance sm:text-6xl">{profile.name || page.title}</h1>
          {serbian && profile.bio ? <p className="mt-6 max-w-xl text-lg leading-8">{profile.bio}</p> : null}
        </div>
      </div>
      <div className="site-wrap py-16 lg:py-24">
        <div className="max-w-3xl space-y-12">
          {fields.map(([label, value]) => (
            <section key={label}>
              <h2 className="text-xs tracking-[0.18em] text-[#5c564f] uppercase">{label}</h2>
              <p className="mt-3 whitespace-pre-wrap text-lg leading-8">{value}</p>
            </section>
          ))}
        </div>
        <div className="mt-16 max-w-2xl">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
      </div>
    </div>
  );
}

function Contact({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  return (
    <div>
      <header className="relative min-h-[52vh]">
        <div className="motion-frame absolute inset-0">
          <img src="/media/prostor-razgovor.jpg" alt={page.locale === "sr" ? "Dnevna soba u večernjem svetlu, sa narandžastom foteljom i sivom garniturom." : "An evening living room with an orange armchair and a grey sofa."} className="motion-photo object-[center_55%]" />
          <span className="absolute inset-0 bg-[#241f1c]/28" />
        </div>
        <div className="relative flex min-h-[52vh] items-end">
          <div className="site-wrap pb-10 pt-28">
            <div className="glass-panel max-w-lg p-8">
              <h1 className="font-heading text-5xl sm:text-6xl">{page.title}</h1>
              <div className="mt-4 max-w-md">
                <Blocks blocks={visible(page.blocks)} locale={page.locale} />
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="site-wrap grid gap-16 py-16 lg:grid-cols-12 lg:py-24">
      <div className="lg:col-span-5">
        <dl className="space-y-8">
          <div>
            <dt className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.emailLabel}</dt>
            <dd className="mt-1">
              <a className="underline underline-offset-4" href={`mailto:${site.settings.email}`}>
                {site.settings.email}
              </a>
            </dd>
          </div>
          {site.settings.phone ? (
            <div>
              <dt className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.phoneLabel}</dt>
              <dd className="mt-1">
                <a href={`tel:${site.settings.phone}`}>{site.settings.phone}</a>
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
      <div className="lg:col-span-6 lg:col-start-7">
        <ContactForm locale={page.locale} notice={site.settings.privacyNoticeApproved ? site.settings.privacyNotice : ""} />
      </div>
      </div>
    </div>
  );
}

function Article({ page }: { page: Page }) {
  const frame = sceneFor(page.translationKey);
  const cinematic = page.template !== "legal" && page.title.length <= 36;
  if (!cinematic) {
    return (
      <div>
        <header className="site-wrap pt-28 pb-10 lg:pt-36 lg:pb-14">
          <h1 className="max-w-4xl font-heading text-4xl leading-tight text-balance sm:text-5xl lg:text-6xl">{page.title}</h1>
        </header>
        {page.template !== "legal" ? (
          <div className="motion-frame h-[46vh] min-h-64 sm:h-[58vh]">
            <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
            <span className="absolute inset-0 bg-[#241f1c]/15" />
          </div>
        ) : null}
        <div className="site-wrap py-16 lg:py-24">
          <div className="max-w-2xl lg:ml-[8%]">
            <Blocks blocks={visible(page.blocks)} locale={page.locale} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div>
      <header className="relative min-h-[68vh]">
        <div className="motion-frame absolute inset-0">
          <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
          <span className="absolute inset-0 bg-[#241f1c]/28" />
        </div>
        <div className="relative flex min-h-[68vh] items-end">
          <div className="site-wrap pb-12 pt-32">
            <div className="glass-panel reveal max-w-xl p-8 sm:p-10">
              <h1 className="font-heading text-4xl text-balance sm:text-6xl">{page.title}</h1>
            </div>
          </div>
        </div>
      </header>
      <div className="site-wrap py-16 lg:py-24">
        <div className="ml-auto max-w-2xl">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
      </div>
    </div>
  );
}

function group(blocks: Block[]) {
  const sections: { title: string | null; blocks: Block[] }[] = [];
  let current: { title: string | null; blocks: Block[] } | null = null;
  for (const block of blocks) {
    if (block.type === "heading" && block.level === 2) {
      current = { title: block.text, blocks: [] };
      sections.push(current);
    } else if (current) current.blocks.push(block);
    else {
      current = { title: null, blocks: [block] };
      sections.push(current);
    }
  }
  return sections;
}
