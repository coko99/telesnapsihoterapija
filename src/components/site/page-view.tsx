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

function EditorialHeading({
  text,
  as,
  className,
}: {
  text: string;
  as: "h1" | "h2";
  className: string;
}) {
  const Tag = as;
  const cut = text.indexOf(",");
  if (cut < 4 || cut > 48) return <Tag className={className}>{text}</Tag>;
  return (
    <Tag className={className}>
      <span className="not-italic">{text.slice(0, cut + 1)} </span>
      <span className="italic">{text.slice(cut + 1).trim()}</span>
    </Tag>
  );
}

function HeroCopy({
  heroImage,
  heroText,
  heroButton,
  href,
  explore,
  location,
  title,
}: {
  heroImage: Block | undefined;
  heroText: Block | undefined;
  heroButton: Block | undefined;
  href: string | null;
  explore: { href: string; label: string } | null;
  location: string;
  title: string;
}) {
  const long = title.length > 80;
  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-4">
        {heroImage && heroImage.type === "image" ? (
          <div className="size-12 shrink-0 overflow-hidden rounded-full sm:size-14">
            <img src={heroImage.src} alt={heroImage.alt} className="size-full scale-[1.58] object-cover object-center" />
          </div>
        ) : null}
        <p className="text-[0.68rem] tracking-[0.28em] text-[#5c564f] uppercase">{location}</p>
      </div>
      <EditorialHeading
        as="h1"
        text={title}
        className={`mt-6 font-heading text-balance text-[#241f1c] italic ${long ? "text-[1.65rem] leading-[1.12] sm:text-[2rem] lg:text-[2.7rem] lg:leading-[1.08]" : "text-5xl leading-[1.02] sm:text-6xl lg:text-[4.5rem]"}`}
      />
      {heroText && heroText.type === "text" ? (
        <p className="mt-6 max-w-md text-[0.72rem] leading-5 tracking-[0.18em] text-[#5c564f] uppercase">{heroText.markdown}</p>
      ) : null}
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        {heroButton && heroButton.type === "button" && href ? (
          <a href={href} className="inline-flex h-11 items-center rounded-full bg-[#2f4a38] px-5 text-sm text-[#f6f1e8] transition-colors duration-500 hover:bg-[#243c2d]">
            {heroButton.label}
            <span aria-hidden="true" className="ml-2">→</span>
          </a>
        ) : null}
        {explore ? (
          <a href={explore.href} className="text-[0.68rem] tracking-[0.18em] text-[#241f1c] uppercase">
            {explore.label}
            <span aria-hidden="true"> →</span>
          </a>
        ) : null}
      </div>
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
  const roomAlt = page.locale === "sr" ? "Dnevna soba u večernjem svetlu, sa narandžastom foteljom i sivom garniturom." : "An evening living room with an orange armchair and a grey sofa.";

  return (
    <div>
      <section className="relative min-h-svh lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,0.92fr)_1.08fr]">
        <div className="motion-frame absolute inset-0 lg:hidden">
          <img src="/media/prostor-razgovor.jpg" alt={roomAlt} className="motion-photo object-[center_60%]" />
          <span className="absolute inset-0 bg-[#f6f1e8]/35" />
        </div>
        <div className="hero-copy relative z-10 flex min-h-svh flex-col pb-8 lg:pb-36">
          <div className="glass-panel p-6 sm:p-8 lg:contents">
            <HeroCopy
              heroImage={heroImage}
              heroText={heroText}
              heroButton={heroButton}
              href={href}
              explore={therapy?.href ? { href: therapy.href, label: therapy.label } : null}
              location={site.settings.locationLabel}
              title={page.title}
            />
          </div>
          <HeroMarks sections={sections} className="mt-auto hidden pt-8 lg:flex" />
        </div>
        <div className="motion-frame relative hidden min-h-svh lg:block">
          <img src="/media/prostor-razgovor.jpg" alt={roomAlt} className="motion-photo object-[center_60%]" />
          <span className="hero-curve" aria-hidden="true" />
        </div>
      </section>

      <HeroMarks sections={sections} className="site-wrap flex py-10 lg:hidden" />

      {sections[0] ? <HomeBeat section={sections[0]} index={0} locale={page.locale} /> : null}

      <TherapistMark page={page} site={site} therapistPage={therapistPage} />

      {sections.slice(1).map((section, index) => (
        <HomeBeat key={section.title ?? section.blocks[0]?.id} section={section} index={index + 1} locale={page.locale} />
      ))}

      {therapy ? <ApproachRows text={text} therapy={therapy} site={site} locale={page.locale} /> : null}

      <UseBand site={site} locale={page.locale} />
      <ProcessBand site={site} locale={page.locale} />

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

function TherapistMark({
  page,
  site,
  therapistPage,
}: {
  page: Page;
  site: Site;
  therapistPage: Page | undefined;
}) {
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
  const englishBlocks = serbian ? [] : profileBlocks(therapistPage);
  const portraitAlt = serbian ? profile.portraitAlt || profile.name || text.therapistTitle : "Portrait of Tiana Mladenović.";
  return (
    <section className="site-wrap py-24 lg:py-32">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="relative size-[min(22rem,78vw)]">
          <span className="absolute -inset-4 rounded-full border border-[#6d8668]/35" aria-hidden="true" />
          <span className="absolute -inset-8 rounded-full border border-[#2f4a38]/15" aria-hidden="true" />
          <span className="absolute -top-1 right-6 size-2 rounded-full bg-[#6d8668]/70" aria-hidden="true" />
          {profile.portrait ? (
            <img src={profile.portrait} alt={portraitAlt} className="size-full rounded-full object-cover object-[center_18%] shadow-[0_18px_40px_rgba(36,31,28,0.12)]" />
          ) : (
            <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="size-full rounded-full object-cover object-[center_40%]" />
          )}
        </div>
        <h2 className="mt-12 font-heading text-5xl text-balance sm:text-6xl">{profile.name || text.therapistTitle}</h2>
        <p className="mt-4 max-w-xl text-lg leading-8">
          {profile.name
            ? serbian
              ? "Ja sam Tiana Mladenović, telesna psihoterapeutkinja pod supervizijom."
              : "I am Tiana Mladenović, a body psychotherapist under supervision."
            : profile.bio || text.therapistEmpty}
        </p>
        {therapistPage ? (
          <a href={publicPath(therapistPage)} className="mt-8 inline-flex h-11 items-center rounded-full border border-[#2f4a38]/40 px-6 text-[#2f4a38] transition-colors duration-500 hover:bg-[#2f4a38] hover:text-[#f6f1e8]">
            {text.meet}
          </a>
        ) : null}
      </div>
      {serbian && profile.bio ? <p className="mx-auto mt-14 max-w-2xl text-center text-lg leading-8">{profile.bio}</p> : null}
      {fields.length > 0 ? (
        <div className="mx-auto mt-14 grid max-w-4xl gap-10 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <section key={label}>
              <h3 className="text-xs tracking-[0.18em] text-[#5c564f] uppercase">{label}</h3>
              <p className="mt-3 whitespace-pre-wrap leading-7">{value}</p>
            </section>
          ))}
        </div>
      ) : null}
      {englishBlocks.length > 0 ? (
        <div className="mx-auto mt-14 max-w-2xl text-left">
          <Blocks blocks={englishBlocks} locale="en" />
        </div>
      ) : null}
    </section>
  );
}

function profileBlocks(page: Page | undefined) {
  if (!page) return [];
  const blocks = visible(page.blocks);
  const cut = blocks.findIndex((block) => block.type === "heading" && "text" in block && block.text === "Approach");
  return cut === -1 ? blocks : blocks.slice(0, cut);
}

function ApproachRows({
  text,
  therapy,
  site,
  locale,
}: {
  text: ReturnType<typeof copy>;
  therapy: NavItem;
  site: Site;
  locale: Page["locale"];
}) {
  const shapes = ["shape-arch", "shape-oval", "shape-wide"];
  return (
    <section className="py-8 lg:py-16">
      <div className="site-wrap">
        <h2 className="text-center font-heading text-4xl text-balance sm:text-5xl lg:text-[3.25rem]">{text.topicsTitle}</h2>
      </div>
      <div className="mt-8">
        {therapy.children.map((child, index) => {
          const linked = site.pages.find((item) => item.id === child.pageId);
          const frame = sceneFor(linked?.translationKey ?? "therapy");
          const shape = shapes[index % shapes.length];
          return (
            <article key={child.id} className="site-wrap grid items-center gap-8 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
              <div className={`motion-frame ${shape} ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                <img src={frame.src} alt={sceneAlt(locale, frame.src)} className={`motion-photo ${frame.position}`} />
              </div>
              <div className={index % 2 === 1 ? "lg:order-1" : ""}>
                <Mark index={index} />
                <h3 className="mt-4 font-heading text-4xl text-balance sm:text-5xl">{child.label}</h3>
                {linked?.seoDescription ? <p className="mt-4 max-w-xl text-lg leading-8 text-[#3c3834]">{linked.seoDescription}</p> : null}
                <a href={child.href ?? "#"} className="quiet-link mt-6 inline-block text-[#2f4a38]">
                  {text.more}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Mark({ index }: { index: number }) {
  const common = "size-8 text-[#2f4a38]";
  if (index % 3 === 1) {
    return (
      <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
        <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="1" />
        <path d="M16 10v12M11 16h10" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  if (index % 3 === 2) {
    return (
      <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
        <path d="M8 20c2-6 6-9 8-9s6 3 8 9" fill="none" stroke="currentColor" strokeWidth="1" />
        <path d="M10 14c2 2 4 3 6 3s4-1 6-3" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
      <circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="16" cy="16" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function UseBand({ site, locale }: { site: Site; locale: Page["locale"] }) {
  const page = site.pages.find((item) => item.locale === locale && item.translationKey === "use" && item.status === "published");
  if (!page) return null;
  const intro = page.blocks.find((block) => block.type === "text" && !block.hidden);
  const list = page.blocks.find((block) => block.type === "text" && !block.hidden && block.markdown.includes("\n- "));
  const items = list && list.type === "text" ? list.markdown.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2)) : [];
  return (
    <section className="site-wrap py-20 lg:py-28">
      <h2 className="max-w-3xl font-heading text-4xl text-balance sm:text-5xl lg:text-[3.25rem]">{page.title}</h2>
      {intro && intro.type === "text" ? <p className="mt-6 max-w-2xl text-lg leading-8">{intro.markdown}</p> : null}
      {items.length > 0 ? (
        <ul className="mt-10 grid gap-x-12 gap-y-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item} className="border-t border-[#241f1c]/10 py-3 leading-7">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      <a href={publicPath(page)} className="quiet-link mt-8 inline-block text-[#2f4a38]">
        {copy(locale).more}
      </a>
    </section>
  );
}

function ProcessBand({ site, locale }: { site: Site; locale: Page["locale"] }) {
  const page = site.pages.find((item) => item.locale === locale && item.translationKey === "method" && item.status === "published");
  if (!page) return null;
  const paragraphs = page.blocks.filter((block) => block.type === "text" && !block.hidden);
  return (
    <section className="grid min-w-0 items-center gap-10 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-4">
      <div className="motion-frame shape-wide fade-bottom mx-5 w-full min-w-0 max-w-[calc(100%-2.5rem)] sm:mx-8 sm:max-w-[calc(100%-4rem)] lg:mx-0 lg:ml-[max(1rem,calc((100vw-1200px)/2))] lg:max-w-none">
        <img src={scenes.prag} alt={sceneAlt(locale, scenes.prag)} className="motion-photo" />
      </div>
      <div className="site-wrap lg:px-0 lg:pr-[max(2rem,calc((100vw-1200px)/2+2rem))]">
        <h2 className="font-heading text-4xl text-balance sm:text-5xl lg:text-[3.25rem]">{page.title}</h2>
        <div className="mt-6 max-w-xl space-y-4 text-lg leading-8">
          {paragraphs.map((block) => (block.type === "text" ? <p key={block.id}>{block.markdown}</p> : null))}
        </div>
        <a href={publicPath(page)} className="quiet-link mt-6 inline-block text-[#2f4a38]">
          {copy(locale).more}
        </a>
      </div>
    </section>
  );
}

function HeroMarks({ sections, className }: { sections: { title: string | null }[]; className: string }) {
  const marks = sections.filter((section) => section.title).slice(0, 3);
  if (marks.length === 0) return null;
  return (
    <ul className={`${className} flex-wrap items-start`}>
      {marks.map((mark, index) => (
        <li key={mark.title} className="flex items-start">
          {index > 0 ? <span className="mx-3 mt-4 h-12 w-px bg-[#241f1c]/15" aria-hidden="true" /> : null}
          <a href={`#tema-${index}`} className="flex w-[6.25rem] flex-col items-center gap-3 text-center sm:w-28">
            <span className="flex size-14 items-center justify-center rounded-full border border-[#241f1c]/15">
              <Mark index={index} />
            </span>
            <span className="text-[0.62rem] leading-4 tracking-[0.14em] text-[#5c564f] uppercase">{mark.title}</span>
          </a>
        </li>
      ))}
    </ul>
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
  const title = section.title ? (
    <EditorialHeading as="h2" text={section.title} className="font-heading text-balance text-4xl sm:text-5xl lg:text-[3.25rem]" />
  ) : null;
  if (index % 4 === 0) {
    return (
      <section id={`tema-${index}`} className="site-wrap py-24 text-center lg:py-36">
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
      <section id={`tema-${index}`} className="relative min-h-[78vh]">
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
      <section id={`tema-${index}`} className="grid items-center gap-10 py-20 lg:grid-cols-12 lg:py-28">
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
    <section id={`tema-${index}`} className="grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,0.85fr)_1.15fr] lg:py-8">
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
        <div className="motion-frame fade-bottom absolute inset-0">
          <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
          <span className="absolute inset-0 bg-[#241f1c]/20" />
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
      <div className="site-wrap grid items-center gap-12 pt-28 pb-8 lg:grid-cols-[minmax(0,0.8fr)_1.2fr] lg:pt-36">
        <div className="relative mx-auto size-[min(24rem,72vw)]">
          <span className="absolute -inset-4 rounded-full border border-[#6d8668]/35" aria-hidden="true" />
          <span className="absolute -inset-8 rounded-full border border-[#2f4a38]/15" aria-hidden="true" />
          {profile.portrait ? (
            <img src={profile.portrait} alt={serbian ? profile.portraitAlt || profile.name : "Portrait of Tiana Mladenović."} className="size-full rounded-full object-cover object-[center_18%] shadow-[0_18px_40px_rgba(36,31,28,0.12)]" />
          ) : (
            <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="size-full rounded-full object-cover object-[center_35%]" />
          )}
        </div>
        <div className="flex flex-col justify-center py-6 lg:py-10">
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
        <div className="motion-frame fade-bottom absolute inset-0">
          <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
          <span className="absolute inset-0 bg-[#241f1c]/22" />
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
