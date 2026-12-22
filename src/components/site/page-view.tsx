import { ViewTransition } from "react";

import { Blocks } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { AnimatedImage, GlassButton, GlassCard, GlassPanel, SectionHeading } from "@/components/site/glass";
import { AreaList, BioReveal, SoftMarquee, TopicBrowser } from "@/components/site/home-interactive";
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

function publicBlurb(value: string | undefined) {
  if (!value) return "";
  if (/dok terapeut|until the therapist|radni nacrt|working draft|nepotvrđen|unconfirmed membership|nisu uneti|have been added/i.test(value)) return "";
  return value;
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
  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3">
        {heroImage && heroImage.type === "image" ? (
          <div className="size-11 shrink-0 overflow-hidden rounded-full">
            <img src={heroImage.src} alt={heroImage.alt} className="size-full scale-[1.58] object-cover object-center" />
          </div>
        ) : null}
        <p className="glass-surface inline-flex min-h-9 items-center gap-2 px-3 text-[0.72rem] tracking-[0.16em] text-[#5c564f] uppercase">
          <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
            <path d="M8 14s4.5-3.4 4.5-7A4.5 4.5 0 0 0 3.5 7C3.5 10.6 8 14 8 14Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="8" cy="7" r="1.3" fill="currentColor" />
          </svg>
          {location}
        </p>
      </div>
      <EditorialHeading as="h1" text={title} className="hero-title mt-4 font-heading text-balance text-[#241f1c]" />
      {heroText && heroText.type === "text" ? (
        <p className="mt-3 max-w-md text-base leading-7 text-[#3c3834] lg:text-[1.05rem]">{heroText.markdown}</p>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {heroButton && heroButton.type === "button" && href ? (
          <GlassButton href={href}>
            {heroButton.label}
            <span aria-hidden="true" className="ml-2">→</span>
          </GlassButton>
        ) : null}
        {explore ? (
          <GlassButton href={explore.href} variant="outline">
            {explore.label}
          </GlassButton>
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
  const usePage = site.pages.find((item) => item.locale === page.locale && item.translationKey === "use" && item.status === "published");
  const useList = usePage?.blocks.find((block) => block.type === "text" && !block.hidden && block.markdown.includes("\n- "));
  const areaItems = useList && useList.type === "text" ? useList.markdown.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2)) : [];

  return (
    <div>
      <section className="site-wrap grid items-center gap-5 pt-28 pb-6 lg:grid-cols-[minmax(0,0.48fr)_minmax(0,0.52fr)] lg:gap-8 lg:pt-32 lg:pb-8">
        <div>
          <HeroCopy
            heroImage={heroImage}
            heroText={heroText}
            heroButton={heroButton}
            href={href}
            explore={therapy?.href ? { href: therapy.href, label: therapy.label } : null}
            location={site.settings.locationLabel}
            title={page.title}
          />
          <HeroMarks sections={sections} className="mt-5 hidden lg:flex" />
        </div>
        <AnimatedImage
          src="/media/prostor-razgovor.jpg"
          alt={roomAlt}
          position="object-[center_55%]"
          className="aspect-[4/3] rounded-[24px] lg:aspect-[5/4] lg:rounded-[28px]"
        />
      </section>

      <HeroMarks sections={sections} className="site-wrap flex pb-4 lg:hidden" />

      <SoftMarquee locale={page.locale} items={areaItems} />

      <section className="site-wrap section-space">
        <div className="relative overflow-hidden rounded-[28px]">
          <AnimatedImage src={scenes.ulaz} alt={sceneAlt(page.locale, scenes.ulaz)} className="photo-soft aspect-[16/10] min-h-64 lg:aspect-[21/8]" />
          <span className="absolute inset-0 bg-[#2a2433]/28" />
          <div className="absolute inset-0 flex items-end p-4 sm:items-center sm:p-8">
            <GlassPanel onPhoto className="max-w-lg p-5 sm:p-7">
              <SectionHeading>{text.startTitle}</SectionHeading>
              <p className="mt-3 text-base leading-7">{text.startBody}</p>
              {contactPage ? (
                <div className="mt-4">
                  <GlassButton href={publicPath(contactPage)}>{text.contactCta}</GlassButton>
                </div>
              ) : null}
            </GlassPanel>
          </div>
        </div>
      </section>

      {sections[0] ? <HomeBeat section={sections[0]} index={0} locale={page.locale} /> : null}

      <TherapistMark page={page} site={site} therapistPage={therapistPage} />

      {sections.slice(1).map((section, index) => (
        <HomeBeat key={section.title ?? section.blocks[0]?.id} section={section} index={index + 1} locale={page.locale} />
      ))}

      {therapy ? <ApproachRows text={text} therapy={therapy} site={site} locale={page.locale} /> : null}

      <UseBand site={site} locale={page.locale} />
      <ProcessBand site={site} locale={page.locale} />

      <section className="site-wrap section-space">
        <div className="relative overflow-hidden rounded-[28px]">
          <AnimatedImage src="/media/prostor-razgovor.jpg" alt={roomAlt} position="object-[center_60%]" className="photo-soft aspect-[16/10] min-h-56 lg:aspect-[21/8]" />
          <span className="absolute inset-0 bg-gradient-to-r from-[#241f1c]/45 to-transparent" />
          <div className="absolute inset-0 flex items-end p-4 sm:p-6">
            <GlassPanel onPhoto className="max-w-lg p-5 sm:p-6">
              <SectionHeading>{text.contactBand}</SectionHeading>
              {contactPage ? (
                <div className="mt-4">
                  <GlassButton href={publicPath(contactPage)}>{text.contactCta}</GlassButton>
                </div>
              ) : null}
            </GlassPanel>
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
  const english = serbian ? { bio: "", fields: [] as [string, string][] } : englishProfile(therapistPage);
  const lead = profile.name
    ? serbian
      ? "Ja sam Tiana Mladenović, telesna psihoterapeutkinja pod supervizijom."
      : "I am Tiana Mladenović, a body psychotherapist under supervision."
    : profile.bio || text.therapistEmpty;
  const bio = serbian ? withoutLead(profile.bio, lead) : withoutLead(english.bio, lead);
  const cards = serbian ? fields : english.fields;
  const portraitAlt = serbian ? profile.portraitAlt || profile.name || text.therapistTitle : "Portrait of Tiana Mladenović.";
  return (
    <section className="site-wrap section-space">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)] lg:gap-10">
        <div className="flex flex-col items-center text-center">
          <div className="glass-surface relative grid size-[11.5rem] place-items-center rounded-full p-2 lg:size-[17rem]">
            <span className="absolute -inset-2 rounded-full border border-[#6d8668]/35" aria-hidden="true" />
            <span className="absolute -inset-4 rounded-full border border-[#2f4a38]/12" aria-hidden="true" />
            {profile.portrait ? (
              <img src={profile.portrait} alt={portraitAlt} className="size-full rounded-full object-cover object-[center_18%]" />
            ) : (
              <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="size-full rounded-full object-cover object-[center_40%]" />
            )}
          </div>
          <h2 className="mt-6 font-heading text-[clamp(2rem,1.4rem+1.5vw,3rem)] text-balance">{profile.name || text.therapistTitle}</h2>
          <p className="mt-2 max-w-sm text-base leading-7">{lead}</p>
          {therapistPage ? (
            <div className="mt-4">
              <GlassButton href={publicPath(therapistPage)} variant="outline">
                {text.meet}
              </GlassButton>
            </div>
          ) : null}
        </div>
        <div>
          <BioReveal locale={page.locale} text={bio} />
          {cards.length > 0 ? (
            <>
              <div className="mt-5 hidden gap-3 lg:grid lg:grid-cols-2">
                {cards.map(([label, value]) => (
                  <GlassCard key={label}>
                    <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{label}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{value}</p>
                  </GlassCard>
                ))}
              </div>
              <div className="mt-5 grid gap-2 lg:hidden">
                {cards.map(([label, value]) => (
                  <details key={label} className="glass-surface px-4 py-2">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center text-xs tracking-[0.16em] text-[#5c564f] uppercase">{label}</summary>
                    <p className="pb-2 whitespace-pre-wrap text-sm leading-6">{value}</p>
                  </details>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function withoutLead(bio: string, lead: string) {
  const trimmed = bio.trim();
  if (trimmed.startsWith(lead)) return trimmed.slice(lead.length).trim();
  return trimmed;
}

function englishProfile(page: Page | undefined) {
  const blocks = profileBlocks(page);
  const bioBlock = blocks.find((block) => block.type === "text");
  const fields: [string, string][] = [];
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const next = blocks[index + 1];
    if (block?.type === "heading" && next?.type === "text") fields.push([block.text, next.markdown]);
  }
  return { bio: bioBlock && bioBlock.type === "text" ? bioBlock.markdown : "", fields };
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
  const topics = therapy.children.flatMap((child) => {
    const linked = site.pages.find((item) => item.id === child.pageId);
    const frame = sceneFor(linked?.translationKey ?? "therapy");
    if (!child.href) return [];
    return [{
      id: child.id,
      href: child.href,
      label: child.label,
      description: publicBlurb(linked?.seoDescription),
      image: frame.src,
      alt: sceneAlt(locale, frame.src),
    }];
  });
  return (
    <section className="site-wrap section-space">
      <SectionHeading>{text.topicsTitle}</SectionHeading>
      <div className="mt-5">
        <TopicBrowser locale={locale} topics={topics} allHref={therapy.href} />
      </div>
    </section>
  );
}

function ModeGrid({ modes }: { modes: string[] }) {
  return (
    <ul className="mb-5 grid grid-cols-2 gap-2">
      {modes.map((mode, index) => (
        <li key={mode}>
          <GlassCard className="flex min-h-14 items-center gap-2 text-sm">
            <ModeIcon index={index} />
            {mode}
          </GlassCard>
        </li>
      ))}
    </ul>
  );
}

function ModeIcon({ index }: { index: number }) {
  const paths = [
    "M16 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM9 24c1-4 3.5-6 7-6s6 2 7 6",
    "M11 10a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM21 10a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM6 24c.8-3.2 2.6-5 5-5s4.2 1.8 5 5M16 24c.8-3.2 2.6-5 5-5s4.2 1.8 5 5",
    "M7 10h18v12H7zM12 24h8",
    "M8 22V12l8-5 8 5v10",
  ];
  return (
    <svg viewBox="0 0 32 32" className="size-5 shrink-0 text-[#2f4a38]" aria-hidden="true">
      <path d={paths[index] ?? paths[0]} fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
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
    <section className="site-wrap section-space">
      <SectionHeading className="max-w-3xl">{page.title}</SectionHeading>
      {intro && intro.type === "text" ? <p className="mt-3 max-w-2xl text-base leading-7 lg:text-lg lg:leading-8">{intro.markdown}</p> : null}
      {items.length > 0 ? <AreaList locale={locale} items={items} /> : null}
      <a href={publicPath(page)} className="quiet-link mt-4 inline-flex min-h-11 items-center text-[#2f4a38]">
        {copy(locale).more}
      </a>
    </section>
  );
}

function ProcessBand({ site, locale }: { site: Site; locale: Page["locale"] }) {
  const page = site.pages.find((item) => item.locale === locale && item.translationKey === "method" && item.status === "published");
  if (!page) return null;
  const text = copy(locale);
  const paragraphs = page.blocks.filter((block) => block.type === "text" && !block.hidden);
  const modes = [text.individual, text.group, text.online, text.inPerson];
  return (
    <section className="site-wrap section-space">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
        <AnimatedImage src={scenes.prag} alt={sceneAlt(locale, scenes.prag)} className="aspect-[16/10] rounded-[24px] lg:rounded-[28px]" />
        <div>
          <SectionHeading>{page.title}</SectionHeading>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {modes.map((mode, index) => (
              <li key={mode}>
                <GlassCard className="flex min-h-14 items-center gap-2 text-sm">
                  <ModeIcon index={index} />
                  {mode}
                </GlassCard>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-3 text-base leading-7">
            {paragraphs.slice(1).map((block) => (block.type === "text" ? <p key={block.id}>{block.markdown}</p> : null))}
          </div>
          <a href={publicPath(page)} className="quiet-link mt-3 inline-flex min-h-11 items-center text-[#2f4a38]">
            {text.more}
          </a>
        </div>
      </div>
    </section>
  );
}

function HeroMarks({ sections, className }: { sections: { title: string | null }[]; className: string }) {
  const marks = sections.filter((section) => section.title).slice(0, 3);
  if (marks.length === 0) return null;
  return (
    <ul className={`${className} glass-surface w-full items-stretch justify-between gap-1 px-2 py-2`}>
      {marks.map((mark, index) => (
        <li key={mark.title} className="min-w-0 flex-1">
          <a href={`#tema-${index}`} className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center">
            <Mark index={index} />
            <span className="text-[0.68rem] leading-4 text-[#5c564f]">{mark.title}</span>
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
  const photoLeft = index % 2 === 1;
  return (
    <section id={`tema-${index}`} className="site-wrap section-space">
      <div className={`grid items-center gap-4 lg:grid-cols-2 lg:gap-8 ${photoLeft ? "" : ""}`}>
        <AnimatedImage
          src={frame}
          alt={sceneAlt(locale, frame)}
          className={`aspect-[4/3] rounded-[24px] lg:aspect-[16/10] lg:rounded-[28px] ${photoLeft ? "lg:order-1" : "lg:order-2"}`}
        />
        <div className={`reveal ${photoLeft ? "lg:order-2" : "lg:order-1"}`}>
          {index % 4 === 1 ? (
            <GlassPanel className="p-5 sm:p-6">
              {title}
              <div className="mt-3 text-base leading-7">
                <Blocks blocks={section.blocks} locale={locale} />
              </div>
            </GlassPanel>
          ) : (
            <div>
              {title}
              <div className="mt-3 text-base leading-7">
                <Blocks blocks={section.blocks} locale={locale} />
              </div>
            </div>
          )}
        </div>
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
      <header className="relative min-h-[34vh] lg:min-h-[40vh]">
        <div className="motion-frame fade-bottom absolute inset-0">
          <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
          <span className="absolute inset-0 bg-[#241f1c]/20" />
        </div>
        <div className="relative flex min-h-[34vh] items-end lg:min-h-[40vh]">
          <div className="site-wrap pt-28 pb-8">
            <div className="glass-on-photo reveal max-w-xl p-5 sm:p-7">
              <h1 className="font-heading text-4xl text-balance sm:text-5xl">{page.title}</h1>
            </div>
          </div>
        </div>
      </header>
      <div className="site-wrap py-8 lg:py-12">
        <div className="ml-auto max-w-2xl">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
        {children.length > 0 ? (
          <div className="mt-8">
            <TopicBrowser
              locale={page.locale}
              allHref={null}
              topics={children.flatMap((child) => {
                const linked = site.pages.find((entry) => entry.id === child.pageId);
                const frame = sceneFor(linked?.translationKey ?? "therapy");
                if (!child.href) return [];
                return [{
                  id: child.id,
                  href: child.href,
                  label: child.label,
                  description: publicBlurb(linked?.seoDescription),
                  image: frame.src,
                  alt: sceneAlt(page.locale, frame.src),
                }];
              })}
            />
          </div>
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
      <div className="site-wrap grid items-center gap-6 pt-28 pb-6 lg:grid-cols-[minmax(0,0.8fr)_1.2fr] lg:pt-32">
        <div className="relative mx-auto size-[min(18rem,58vw)]">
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
      <div className="site-wrap py-8 lg:py-12">
        <div className="grid gap-3 md:grid-cols-2">
          {fields.map(([label, value]) => (
            <GlassCard key={label}>
              <h2 className="text-xs tracking-[0.18em] text-[#5c564f] uppercase">{label}</h2>
              <p className="mt-2 whitespace-pre-wrap text-base leading-7">{value}</p>
            </GlassCard>
          ))}
        </div>
        <div className="mt-8 max-w-2xl">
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
      <header className="relative min-h-[32vh] lg:min-h-[38vh]">
        <div className="motion-frame absolute inset-0">
          <img src="/media/prostor-razgovor.jpg" alt={page.locale === "sr" ? "Dnevna soba u večernjem svetlu, sa narandžastom foteljom i sivom garniturom." : "An evening living room with an orange armchair and a grey sofa."} className="motion-photo object-[center_55%]" />
          <span className="absolute inset-0 bg-[#241f1c]/28" />
        </div>
        <div className="relative flex min-h-[32vh] items-end lg:min-h-[38vh]">
          <div className="site-wrap pt-28 pb-8">
            <div className="glass-on-photo max-w-lg p-5 sm:p-7">
              <h1 className="font-heading text-4xl sm:text-5xl">{page.title}</h1>
              <div className="mt-4 max-w-md">
                <Blocks blocks={visible(page.blocks)} locale={page.locale} />
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="site-wrap grid gap-8 py-8 lg:grid-cols-12 lg:py-12">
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
    </div>
  );
}

function Article({ page }: { page: Page }) {
  const frame = sceneFor(page.translationKey);
  const cinematic = page.template !== "legal" && page.title.length <= 36;
  const blocks = visible(page.blocks);
  const list = page.translationKey === "use" ? blocks.find((block) => block.type === "text" && block.markdown.includes("\n- ")) : undefined;
  const items = list && list.type === "text" ? list.markdown.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2)) : [];
  const body = list ? blocks.filter((block) => block.id !== list.id) : blocks;
  const text = copy(page.locale);
  const modes = page.translationKey === "method" ? [text.individual, text.group, text.online, text.inPerson] : [];
  if (!cinematic) {
    return (
      <div>
        <header className="site-wrap pt-28 pb-6 lg:pt-32 lg:pb-8">
          <h1 className="max-w-4xl font-heading text-4xl leading-tight text-balance sm:text-5xl lg:text-6xl">{page.title}</h1>
        </header>
        {page.template !== "legal" ? (
          <div className="motion-frame mx-[1.125rem] aspect-[16/10] rounded-[24px] sm:mx-8 lg:mx-auto lg:max-w-[1240px] lg:rounded-[28px]">
            <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
            <span className="absolute inset-0 bg-[#241f1c]/15" />
          </div>
        ) : null}
        <div className="site-wrap py-8 lg:py-12">
          <div className="max-w-2xl lg:ml-[8%]">
            {modes.length > 0 ? <ModeGrid modes={modes} /> : null}
            <Blocks blocks={body} locale={page.locale} />
            {items.length > 0 ? <AreaList locale={page.locale} items={items} /> : null}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div>
      <header className="relative min-h-[34vh] lg:min-h-[40vh]">
        <div className="motion-frame fade-bottom absolute inset-0">
          <img src={frame.src} alt={sceneAlt(page.locale, frame.src)} className={`motion-photo ${frame.position}`} />
          <span className="absolute inset-0 bg-[#241f1c]/22" />
        </div>
        <div className="relative flex min-h-[34vh] items-end lg:min-h-[40vh]">
          <div className="site-wrap pt-28 pb-8">
            <div className="glass-on-photo reveal max-w-xl p-5 sm:p-7">
              <h1 className="font-heading text-4xl text-balance sm:text-5xl">{page.title}</h1>
            </div>
          </div>
        </div>
      </header>
      <div className="site-wrap py-8 lg:py-12">
        <div className="ml-auto max-w-2xl">
          {modes.length > 0 ? <ModeGrid modes={modes} /> : null}
          <Blocks blocks={body} locale={page.locale} />
          {items.length > 0 ? <AreaList locale={page.locale} items={items} /> : null}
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
