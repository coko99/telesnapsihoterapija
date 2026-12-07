import { Blocks } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { MapPanel } from "@/components/site/map-panel";
import { PlaceLabel } from "@/components/site/place-label";
import { PhotoField, sceneAlt, sceneFor, scenes } from "@/components/site/scenes";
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
        <p className="relative z-10 mx-auto mt-24 max-w-6xl px-4 text-sm text-[#2c2833] sm:px-6">
          <span className="inline-block rounded-2xl bg-[#efeaf6] px-4 py-3">{text.draftBanner}</span>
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
  onPhoto = false,
}: {
  heroImage: Block | undefined;
  heroText: Block | undefined;
  heroButton: Block | undefined;
  href: string | null;
  location: string;
  title: string;
  onPhoto?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4">
        {heroImage && heroImage.type === "image" ? (
          <div className="size-16 shrink-0 overflow-hidden rounded-full border border-white/80 shadow-[0_10px_28px_rgba(20,16,12,0.28)] sm:size-20">
            <img src={heroImage.src} alt={heroImage.alt} className="size-full scale-[1.58] object-cover object-center" />
          </div>
        ) : null}
        <p className={`text-xs tracking-[0.22em] uppercase ${onPhoto ? "text-[#f6f1e8]" : "text-[#5c564f]"}`}>{location}</p>
      </div>
      <h1 className={`mt-4 font-heading ${title.length > 80 ? "text-2xl leading-snug sm:text-3xl lg:text-4xl" : "text-4xl leading-[1.08] sm:text-5xl lg:text-6xl"} ${onPhoto ? "text-[#f7f4ee] drop-shadow-[0_8px_28px_rgba(20,16,12,0.45)]" : "text-[#241f1c]"}`}>
        {title}
      </h1>
      {heroText && heroText.type === "text" ? (
        <p className={`mt-4 max-w-xl text-base leading-7 sm:text-lg sm:leading-8 ${onPhoto ? "glass rounded-3xl p-4 text-[#241f1c] sm:p-5" : "text-[#3c3834]"}`}>
          {heroText.markdown}
        </p>
      ) : null}
      {heroButton && heroButton.type === "button" && href ? (
        <a href={href} className={`mt-6 inline-flex h-12 items-center rounded-full px-6 ${onPhoto ? "bg-[#f6f1e8] text-[#241f1c]" : "bg-[#2f4a38] text-[#f6f1e8]"}`}>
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
  const firstTalk = page.locale === "sr" ? "Kako izgleda prvi razgovor?" : "What does the first conversation look like?";
  const href = heroButton && heroButton.type === "button" ? safeHref(heroButton.href) : null;
  const profile = site.settings.therapist;

  return (
    <div>
      <section className="bg-[#f6f1e8] lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex items-center px-4 pt-24 pb-6 sm:px-6 lg:col-start-1 lg:row-start-1 lg:px-12 lg:pt-28 lg:pb-16">
          <HeroCopy heroImage={heroImage} heroText={heroText} heroButton={heroButton} href={href} location={site.settings.locationLabel} title={page.title} />
        </div>
        <div className="relative h-56 sm:h-72 lg:col-start-2 lg:row-start-1 lg:h-auto lg:min-h-svh">
          <img
            src="/media/prostor-razgovor.jpg"
            alt={page.locale === "sr" ? "Dnevna soba u večernjem svetlu, sa narandžastom foteljom i sivom garniturom." : "An evening living room with an orange armchair and a grey sofa."}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <PlaceLabel>{site.settings.locationLabel}</PlaceLabel>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-3 px-4 py-8 sm:px-6 sm:py-14">
        {sections.map((section) => (
          <section key={section.title ?? section.blocks[0]?.id} className="glass rounded-[1.5rem] p-5 sm:rounded-[2rem] sm:p-8">
            {section.title ? <h2 className="font-heading text-2xl sm:text-4xl">{section.title}</h2> : null}
            <div className="mt-4">
              <Blocks blocks={section.blocks} locale={page.locale} />
            </div>
            {section.title === firstTalk ? (
              <img
                src={scenes.ulaz}
                alt={sceneAlt(page.locale, scenes.ulaz)}
                className="mt-5 h-52 w-full rounded-2xl object-cover object-[22%_42%] sm:h-72"
              />
            ) : null}
          </section>
        ))}
      </div>
      <PhotoField src={scenes.oznaka} alt={sceneAlt(page.locale, scenes.oznaka)} position="object-[center_60%]" veil="edge" className="h-56 sm:h-72 lg:h-auto lg:min-h-svh" />
      {therapy ? (
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
          <h2 className="font-heading text-3xl sm:text-4xl">{text.topicsTitle}</h2>
          <ol className="mt-6 divide-y divide-[#241f1c]/10">
            {therapy.children.map((child, index) => {
              const linked = site.pages.find((item) => item.id === child.pageId);
              return (
                <li key={child.id}>
                  <a href={child.href ?? "#"} className="flex items-baseline justify-between gap-4 py-3 sm:gap-6 sm:py-4">
                    <span className="text-sm text-[#6d8668]">{String(index + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-heading text-xl sm:text-2xl">{child.label}</span>
                    <span className="hidden max-w-sm text-right text-sm text-[#5c564f] sm:block">{linked?.seoDescription}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}
      <PhotoField src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} position="object-[center_40%]" veil="soft" className="lg:min-h-[70vh]">
        <div className="mx-auto flex max-w-6xl items-end px-4 py-8 sm:px-6 lg:min-h-[70vh] lg:py-16">
          <div className="glass grid max-w-3xl gap-6 rounded-[2rem] p-6 text-[#241f1c] sm:grid-cols-[auto_1fr] sm:p-8">
            {profile.portrait ? (
              <img src={profile.portrait} alt={page.locale === "en" ? "Portrait of Tiana Mladenović." : profile.portraitAlt || profile.name || text.therapistTitle} className="size-28 rounded-full object-cover object-[center_18%]" />
            ) : null}
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl">{profile.name || text.therapistTitle}</h2>
              <p className="mt-3 max-w-2xl leading-8">
                {profile.name
                  ? page.locale === "en"
                    ? "I am Tiana Mladenović, a body psychotherapist under supervision."
                    : "Ja sam Tiana Mladenović, telesna psihoterapeutkinja pod supervizijom."
                  : profile.bio || text.therapistEmpty}
              </p>
              {therapistPage ? (
                <a className="mt-4 inline-block text-[#2f4a38] underline underline-offset-4" href={publicPath(therapistPage)}>
                  {text.therapistMore}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </PhotoField>
      <PhotoField src={scenes.kontakt} alt="" veil="read" className="lg:min-h-[58vh]">
        <div className="mx-auto flex max-w-6xl items-end px-4 py-8 sm:px-6 lg:min-h-[58vh] lg:py-16">
          <div>
            <h2 className="max-w-xl font-heading text-3xl text-[#f7f4ee] drop-shadow-[0_8px_24px_rgba(20,16,12,0.45)] sm:text-5xl">{text.contactBand}</h2>
            {contactPage ? (
              <a href={publicPath(contactPage)} className="mt-6 inline-flex h-12 items-center rounded-full bg-[#f6f1e8] px-6 text-[#241f1c]">
                {text.contactCta}
              </a>
            ) : null}
          </div>
        </div>
      </PhotoField>
    </div>
  );
}

function PageBanner({ page, title }: { page: Page; title?: string }) {
  const frame = sceneFor(page.translationKey);
  return (
    <PhotoField src={frame.src} alt={sceneAlt(page.locale, frame.src)} position={frame.position} veil="read" className="min-h-72 sm:min-h-[40vh] lg:min-h-[64vh]">
      <div className="mx-auto flex min-h-72 max-w-6xl items-end px-4 pt-24 pb-6 sm:min-h-[40vh] sm:px-6 lg:min-h-[64vh] lg:pb-12">
        <h1 className={`max-w-3xl font-heading leading-[1.05] text-[#f7f4ee] drop-shadow-[0_8px_28px_rgba(20,16,12,0.45)] ${(title || page.title).length > 42 ? "text-3xl sm:text-5xl lg:text-6xl" : "text-4xl sm:text-6xl lg:text-7xl"}`}>
          {title || page.title}
        </h1>
      </div>
    </PhotoField>
  );
}

function Index({ page, site, nav }: { page: Page; site: Site; nav: NavItem[] }) {
  const item = findNavItem(nav, page.id);
  return (
    <div>
      <PageBanner page={page} />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="max-w-3xl">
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
      <PageBanner page={page} title={profile.name || page.title} />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-[16rem_1fr]">
      <div>
        {profile.portrait ? (
          <img src={profile.portrait} alt={serbian ? profile.portraitAlt || profile.name : "Portrait of Tiana Mladenović."} className="aspect-[4/5] w-full rounded-[2rem] object-cover object-[center_22%]" />
        ) : (
          <PhotoField src={scenes.terapeut} alt={sceneAlt(page.locale, scenes.terapeut)} position="object-[center_35%]" className="h-44 rounded-[1.5rem] sm:aspect-[4/5] sm:h-auto sm:rounded-[2rem]" />
        )}
      </div>
      <div>
        {serbian && profile.bio ? <p className="max-w-2xl text-lg leading-8">{profile.bio}</p> : null}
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
    </div>
  );
}

function Contact({ page, site }: { page: Page; site: Site }) {
  const text = copy(page.locale);
  return (
    <PhotoField src={scenes.kontakt} alt="" veil="read">
    <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-24 pb-8 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:pt-32 lg:pb-16">
      <div className="text-[#f7f4ee]">
        <h1 className="font-heading text-4xl drop-shadow-[0_8px_24px_rgba(20,16,12,0.45)] sm:text-6xl">{page.title}</h1>
        <div className="glass mt-6 rounded-3xl p-5 text-[#241f1c]">
          <Blocks blocks={visible(page.blocks)} locale={page.locale} />
        </div>
        <dl className="mt-6 space-y-3">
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
    </PhotoField>
  );
}

function Article({ page }: { page: Page }) {
  return (
    <div>
      <PageBanner page={page} />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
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
