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
        <p className="text-xs tracking-[0.22em] text-[#5c564f] uppercase">{location}</p>
      </div>
      <h1 className={`mt-5 font-heading text-balance text-[#241f1c] ${long ? "text-2xl leading-snug sm:text-3xl lg:text-[2.15rem]" : "text-4xl leading-[1.08] sm:text-5xl"}`}>
        {title}
      </h1>
      {heroText && heroText.type === "text" ? (
        <p className="mt-4 max-w-lg text-base leading-7 text-[#3c3834] sm:text-lg sm:leading-8">{heroText.markdown}</p>
      ) : null}
      {heroButton && heroButton.type === "button" && href ? (
        <a href={href} className="mt-6 inline-flex h-11 items-center rounded-full bg-[#2f4a38] px-5 text-[#f6f1e8]">
          {heroButton.label}
        </a>
      ) : null}
    </div>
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
  const roomAlt = page.locale === "sr" ? "Dnevna soba u večernjem svetlu, sa narandžastom foteljom i sivom garniturom." : "An evening living room with an orange armchair and a grey sofa.";

  return (
    <div>
      <section className="site-wrap grid items-start gap-8 pt-24 pb-12 sm:pt-28 lg:grid-cols-2 lg:gap-16 lg:pt-32 lg:pb-16">
        <HeroCopy heroImage={heroImage} heroText={heroText} heroButton={heroButton} href={href} location={site.settings.locationLabel} title={page.title} />
        <img src="/media/prostor-razgovor.jpg" alt={roomAlt} className="photo-hero" />
      </section>

      <section className="border-t rule">
        <div className="site-wrap grid gap-10 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20">
          <div className="space-y-12 lg:col-span-7">
            {sections.map((section, index) => (
              <div key={section.title ?? section.blocks[0]?.id}>
                <div className="rise">
                  {section.title ? <h2 className="font-heading text-2xl text-balance sm:text-3xl">{section.title}</h2> : null}
                  <div className={section.title ? "mt-3" : ""}>
                    <Blocks blocks={section.blocks} locale={page.locale} />
                  </div>
                </div>
                {index === 0 ? (
                  <img src={scenes.stolice} alt={sceneAlt(page.locale, scenes.stolice)} className="photo-land mt-10 lg:hidden" />
                ) : null}
              </div>
            ))}
          </div>
          <figure className="hidden lg:col-span-5 lg:block lg:pt-2">
            <img src={scenes.stolice} alt={sceneAlt(page.locale, scenes.stolice)} className="photo-hero sticky top-24" />
          </figure>
        </div>
      </section>

      {therapy ? (
        <section className="border-t rule">
          <div className="site-wrap py-14 lg:py-20">
            <h2 className="font-heading text-3xl">{text.topicsTitle}</h2>
            <ol className="mt-6 border-t rule">
              {therapy.children.map((child, index) => {
                const linked = site.pages.find((item) => item.id === child.pageId);
                return (
                  <li key={child.id} className="border-b rule">
                    <a href={child.href ?? "#"} className="grid items-baseline gap-3 py-4 sm:grid-cols-[3rem_minmax(0,16rem)_1fr] sm:gap-6">
                      <span className="text-sm text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                      <span className="font-heading text-xl sm:text-2xl">{child.label}</span>
                      <span className="text-sm leading-6 text-[#5c564f]">{linked?.seoDescription}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="border-t rule">
        <div className="site-wrap grid items-center gap-8 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20">
          {profile.portrait ? (
            <img
              src={profile.portrait}
              alt={page.locale === "en" ? "Portrait of Tiana Mladenović." : profile.portraitAlt || profile.name || text.therapistTitle}
              className="photo-person object-[center_18%] lg:col-span-5"
            />
          ) : (
            <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="photo-person object-[center_40%] lg:col-span-5" />
          )}
          <div className="lg:col-span-7">
            <h2 className="font-heading text-3xl sm:text-4xl">{profile.name || text.therapistTitle}</h2>
            <p className="mt-4 max-w-xl text-lg leading-8">
              {profile.name
                ? page.locale === "en"
                  ? "I am Tiana Mladenović, a body psychotherapist under supervision."
                  : "Ja sam Tiana Mladenović, telesna psihoterapeutkinja pod supervizijom."
                : profile.bio || text.therapistEmpty}
            </p>
            {therapistPage ? (
              <a className="mt-5 inline-block text-[#2f4a38] underline underline-offset-4" href={publicPath(therapistPage)}>
                {text.therapistMore}
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="site-wrap">
        <img src={scenes.kontakt} alt={sceneAlt(page.locale, scenes.kontakt)} className="photo-strip" />
      </div>
      <section className="bg-[#2f4a38] text-[#f6f1e8]">
        <div className="site-wrap flex flex-col gap-6 py-12 sm:flex-row sm:items-end sm:justify-between lg:py-14">
          <div>
            <h2 className="max-w-md font-heading text-3xl text-balance sm:text-4xl">{text.contactBand}</h2>
          </div>
          {contactPage ? (
            <a href={publicPath(contactPage)} className="inline-flex h-11 w-fit shrink-0 items-center rounded-full bg-[#f6f1e8] px-5 text-[#241f1c]">
              {text.contactCta}
            </a>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function PageHead({ page, title, image }: { page: Page; title?: string; image?: { src: string; alt: string; position?: string } }) {
  const heading = title || page.title;
  const long = heading.length > 42;
  return (
    <header className="site-wrap grid items-start gap-6 pt-24 pb-8 sm:pt-28 lg:grid-cols-12 lg:gap-16 lg:pt-32 lg:pb-12">
      <h1 className={`font-heading text-balance text-[#241f1c] lg:col-span-7 ${long ? "text-3xl leading-tight sm:text-4xl" : "text-4xl leading-tight sm:text-5xl"}`}>
        {heading}
      </h1>
      {image ? <img src={image.src} alt={image.alt} className={`photo-land lg:col-span-5 ${image.position ?? "object-center"}`} /> : null}
    </header>
  );
}

function Index({ page, site, nav }: { page: Page; site: Site; nav: NavItem[] }) {
  const item = findNavItem(nav, page.id);
  const children = item?.children ?? [];
  const frame = sceneFor(page.translationKey);
  return (
    <div>
      <PageHead page={page} image={{ src: frame.src, alt: sceneAlt(page.locale, frame.src), position: frame.position }} />
      <div className="site-wrap pb-16 lg:pb-24">
        <div className="max-w-2xl">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
        {children.length > 0 ? (
          <ol className="mt-10 border-t rule">
            {children.map((child, index) => {
              const linked = site.pages.find((entry) => entry.id === child.pageId);
              return (
                <li key={child.id} className="border-b rule">
                  <a className="grid gap-2 py-5 sm:grid-cols-[3rem_minmax(0,18rem)_1fr] sm:items-baseline sm:gap-6" href={child.href ?? "#"}>
                    <span className="text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                    <span className="font-heading text-2xl">{child.label}</span>
                    {linked?.seoDescription ? <span className="text-sm leading-6 text-[#5c564f]">{linked.seoDescription}</span> : null}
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
    <div className="site-wrap grid gap-10 pt-24 pb-16 sm:pt-28 lg:grid-cols-12 lg:gap-16 lg:pt-32 lg:pb-24">
      <div className="lg:col-span-5">
        {profile.portrait ? (
          <img src={profile.portrait} alt={serbian ? profile.portraitAlt || profile.name : "Portrait of Tiana Mladenović."} className="photo-person object-[center_22%]" />
        ) : (
          <img src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} className="photo-person object-[center_35%]" />
        )}
      </div>
      <div className="lg:col-span-7">
        {profile.name && profile.name !== page.title ? (
          <p className="text-xs tracking-[0.18em] text-[#5c564f] uppercase">{page.title}</p>
        ) : null}
        <h1 className="mt-3 font-heading text-4xl text-balance sm:text-5xl">{profile.name || page.title}</h1>
        {serbian && profile.bio ? <p className="mt-5 max-w-xl text-lg leading-8">{profile.bio}</p> : null}
        <div className="mt-8 border-t rule">
          {fields.map(([label, value]) => (
            <section key={label} className="grid gap-2 border-b rule py-5 sm:grid-cols-[9rem_1fr]">
              <h2 className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{label}</h2>
              <p className="whitespace-pre-wrap leading-7">{value}</p>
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
    <div className="site-wrap grid gap-12 pt-24 pb-16 sm:pt-28 lg:grid-cols-12 lg:pt-32 lg:pb-24">
      <div className="lg:col-span-5">
        <h1 className="font-heading text-4xl sm:text-5xl">{page.title}</h1>
        <div className="mt-5 max-w-md">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
        <dl className="mt-8 space-y-4 border-t rule pt-6">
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
  );
}

function Article({ page }: { page: Page }) {
  const frame = sceneFor(page.translationKey);
  return (
    <div>
      <PageHead page={page} image={{ src: frame.src, alt: sceneAlt(page.locale, frame.src), position: frame.position }} />
      <div className="site-wrap pb-16 lg:pb-24">
        <div className="max-w-2xl">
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
