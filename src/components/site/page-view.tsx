import { Blocks } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { MapPanel } from "@/components/site/map-panel";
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
    <article className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
      {preview ? (
        <p className="mb-6 rounded-2xl bg-[#efeaf6] px-4 py-3 text-sm text-[#2c2833]">{text.draftBanner}</p>
      ) : null}
      {page.template === "home" ? <Home page={page} site={site} nav={nav} /> : null}
      {page.template === "index" ? <Index page={page} site={site} nav={nav} /> : null}
      {page.template === "therapist" ? <Therapist page={page} site={site} /> : null}
      {page.template === "contact" ? <Contact page={page} site={site} /> : null}
      {page.template === "article" || page.template === "legal" ? <Article page={page} /> : null}
    </article>
  );
}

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

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-xs tracking-[0.22em] text-[#5c564f] uppercase">{site.settings.locationLabel}</p>
          <h1 className="mt-4 max-w-xl font-heading text-5xl leading-[1.05] text-[#241f1c] sm:text-7xl">{page.title}</h1>
          {heroText && heroText.type === "text" ? <p className="mt-6 max-w-xl text-lg leading-8 text-[#3f3934]">{heroText.markdown}</p> : null}
          {heroButton && heroButton.type === "button" && href ? (
            <a href={href} className="mt-8 inline-flex h-12 items-center rounded-full bg-[#2f4a38] px-6 text-[#f7f4ee]">
              {heroButton.label}
            </a>
          ) : null}
        </div>
        {heroImage && heroImage.type === "image" ? (
          <div className="relative mx-auto size-72 overflow-hidden rounded-full border border-[#241f1c]/10 bg-[#f3ecdf] shadow-[0_20px_50px_rgb(47_74_56_/_0.12)] sm:size-80">
            <img src={heroImage.src} alt={heroImage.alt} className="size-full scale-[1.58] object-cover object-center" />
          </div>
        ) : null}
      </section>
      <div className="space-y-4">
        {sections.map((section) => (
          <section key={section.title ?? section.blocks[0]?.id} className="glass rounded-[2rem] p-6 sm:p-8">
            {section.title ? <h2 className="font-heading text-3xl sm:text-4xl">{section.title}</h2> : null}
            <div className="mt-4">
              <Blocks blocks={section.blocks} locale={page.locale} />
            </div>
          </section>
        ))}
      </div>
      {therapy ? (
        <section>
          <h2 className="font-heading text-4xl">{text.topicsTitle}</h2>
          <ol className="mt-6 divide-y divide-[#241f1c]/10">
            {therapy.children.map((child, index) => {
              const linked = site.pages.find((item) => item.id === child.pageId);
              return (
                <li key={child.id}>
                  <a href={child.href ?? "#"} className="flex items-baseline justify-between gap-6 py-4">
                    <span className="text-sm text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-heading text-2xl">{child.label}</span>
                    <span className="hidden max-w-sm text-right text-sm text-[#5c564f] sm:block">{linked?.seoDescription}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}
      <section className="glass grid gap-6 rounded-[2rem] p-6 sm:grid-cols-[auto_1fr] sm:p-8">
        {profile.portrait ? (
          <img src={profile.portrait} alt={profile.portraitAlt || profile.name || text.therapistTitle} className="size-28 rounded-full object-cover" />
        ) : null}
        <div>
          <h2 className="font-heading text-4xl">{profile.name || text.therapistTitle}</h2>
          <p className="mt-3 max-w-2xl leading-8 text-[#3f3934]">{profile.bio || text.therapistEmpty}</p>
          {therapistPage ? (
            <a className="mt-4 inline-block text-[#2f4a38] underline underline-offset-4" href={publicPath(therapistPage)}>
              {text.therapistMore}
            </a>
          ) : null}
        </div>
      </section>
      <section className="rounded-[2rem] bg-[#2f4a38] px-6 py-10 text-[#f7f4ee] sm:px-10">
        <h2 className="max-w-xl font-heading text-4xl">{text.contactBand}</h2>
        {contactPage ? (
          <a href={publicPath(contactPage)} className="mt-6 inline-flex h-12 items-center rounded-full bg-[#f6f1e8] px-6 text-[#241f1c]">
            {text.contactCta}
          </a>
        ) : null}
      </section>
    </div>
  );
}

function Index({ page, site, nav }: { page: Page; site: Site; nav: NavItem[] }) {
  const item = findNavItem(nav, page.id);
  return (
    <div>
      <h1 className="font-heading text-5xl sm:text-6xl">{page.title}</h1>
      <div className="mt-8 max-w-3xl">
        <Blocks blocks={visible(page.blocks)} locale={page.locale} />
      </div>
      <ol className="mt-10 divide-y divide-[#241f1c]/10">
        {(item?.children ?? []).map((child, index) => {
          const linked = site.pages.find((entry) => entry.id === child.pageId);
          return (
            <li key={child.id}>
              <a className="grid gap-2 py-5 sm:grid-cols-[4rem_1fr]" href={child.href ?? "#"}>
                <span className="text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-heading text-3xl">{child.label}</span>
                  {linked?.seoDescription ? <span className="mt-1 block text-[#5c564f]">{linked.seoDescription}</span> : null}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Therapist({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  const profile = site.settings.therapist;
  const fields = [
    [text.education, profile.education],
    [text.qualifications, profile.qualifications],
    [text.experience, profile.experience],
    [text.memberships, profile.memberships],
  ].filter(([, value]) => value.trim());
  return (
    <div className="grid gap-10 lg:grid-cols-[16rem_1fr]">
      <div>
        {profile.portrait ? (
          <img src={profile.portrait} alt={profile.portraitAlt || profile.name} className="aspect-[4/5] w-full rounded-[2rem] object-cover" />
        ) : null}
      </div>
      <div>
        <h1 className="font-heading text-5xl">{profile.name || page.title}</h1>
        {profile.bio ? <p className="mt-6 max-w-2xl text-lg leading-8">{profile.bio}</p> : null}
        <div className="mt-8 space-y-6">
          {fields.map(([label, value]) => (
            <section key={label}>
              <h2 className="font-heading text-2xl">{label}</h2>
              <p className="mt-2 whitespace-pre-wrap leading-8">{value}</p>
            </section>
          ))}
        </div>
        <div className="mt-8">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
      </div>
    </div>
  );
}

function Contact({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <h1 className="font-heading text-5xl">{page.title}</h1>
        <div className="mt-6">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
        <dl className="mt-8 space-y-3 text-[#3f3934]">
          <div>
            <dt className="text-xs tracking-[0.16em] uppercase">{text.emailLabel}</dt>
            <dd>
              <a className="underline underline-offset-4" href={`mailto:${site.settings.email}`}>
                {site.settings.email}
              </a>
            </dd>
          </div>
          {site.settings.phone ? (
            <div>
              <dt className="text-xs tracking-[0.16em] uppercase">{text.phoneLabel}</dt>
              <dd>
                <a href={`tel:${site.settings.phone}`}>{site.settings.phone}</a>
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs tracking-[0.16em] uppercase">{site.settings.locationLabel}</dt>
            <dd>{site.settings.landmarkLabel}</dd>
          </div>
        </dl>
        <div className="mt-6">
          <MapPanel settings={site.settings} locale={page.locale} />
        </div>
      </div>
      <ContactForm locale={page.locale} notice={site.settings.privacyNoticeApproved ? site.settings.privacyNotice : ""} />
    </div>
  );
}

function Article({ page }: { page: Page }) {
  return (
    <div className="max-w-3xl">
      <h1 className="font-heading text-5xl sm:text-6xl">{page.title}</h1>
      <div className="mt-8">
        <Blocks blocks={visible(page.blocks)} locale={page.locale} />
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
