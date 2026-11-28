import type { Locale } from "@/lib/content/types";

export const scenes = {
  uvod: "/atmosphere/uvod-fotelja.webp",
  uvodUsko: "/atmosphere/uvod-fotelja-traka.webp",
  sake: "/atmosphere/sta-je-sake.webp",
  jutro: "/atmosphere/primena-jutro.webp",
  prozorTelo: "/atmosphere/prednosti-prozor.webp",
  stolice: "/atmosphere/pristup-stolice.webp",
  ulaz: "/atmosphere/prvi-susret-ulaz.webp",
  drzanje: "/atmosphere/metod-drzanje.webp",
  knjiga: "/atmosphere/istorijat-knjiga.webp",
  sto: "/atmosphere/efikasnost-sto.webp",
  terapeut: "/atmosphere/terapeut-detalj.webp",
  prag: "/atmosphere/nacin-rada-prag.webp",
  kontakt: "/atmosphere/kontakt-svetlo.webp",
  terapija: "/atmosphere/o-terapiji-svetlo.webp",
  oznaka: "/atmosphere/prostor-oznaka.webp",
} as const;

const byKey: Record<string, { src: string; position: string }> = {
  home: { src: scenes.uvod, position: "object-[74%_58%]" },
  therapy: { src: scenes.terapija, position: "object-[78%_center]" },
  what: { src: scenes.sake, position: "object-center" },
  use: { src: scenes.jutro, position: "object-[64%_center]" },
  benefits: { src: scenes.prozorTelo, position: "object-[68%_center]" },
  approach: { src: scenes.stolice, position: "object-center" },
  method: { src: scenes.drzanje, position: "object-center" },
  history: { src: scenes.knjiga, position: "object-center" },
  efficacy: { src: scenes.sto, position: "object-[60%_center]" },
  therapist: { src: scenes.terapeut, position: "object-[center_40%]" },
  work: { src: scenes.prag, position: "object-center" },
  contact: { src: scenes.kontakt, position: "object-center" },
};

export function sceneFor(key: string) {
  return byKey[key] ?? byKey.home;
}

const alts: Record<string, { sr: string; en: string }> = {
  [scenes.uvod]: {
    sr: "Svetla soba sa skulpturalnom foteljom u žalfija zelenoj.",
    en: "A bright room with a sculptural sage-green armchair.",
  },
  [scenes.uvodUsko]: {
    sr: "Skulpturalna fotelja u žalfija zelenoj, u svetloj sobi.",
    en: "A sculptural sage-green armchair in a bright room.",
  },
  [scenes.sake]: {
    sr: "Opuštene šake na krilu, na drvenoj stolici.",
    en: "Relaxed hands resting on a lap, on a wooden chair.",
  },
  [scenes.jutro]: {
    sr: "Miran jutarnji sto pored prozora, šolja i lanena salveta.",
    en: "A quiet morning table by a window, with a cup and a linen napkin.",
  },
  [scenes.prozorTelo]: {
    sr: "Opušten položaj tela pored prozora, lice se ne vidi. Ilustrativan kadar, nije portret terapeuta.",
    en: "A relaxed posture beside a window, face unseen. An illustrative frame, not a portrait of the therapist.",
  },
  [scenes.stolice]: {
    sr: "Dve različite stolice okrenute jedna ka drugoj.",
    en: "Two different chairs turned slightly toward each other.",
  },
  [scenes.ulaz]: {
    sr: "Pogled sa ulaza u sobu sa dve stolice pored prozora.",
    en: "A view from the doorway into a room with two chairs by the window.",
  },
  [scenes.drzanje]: {
    sr: "Detalj opuštenog držanja: rame i naslon drvene stolice.",
    en: "A detail of relaxed posture: a shoulder and the rail of a wooden chair.",
  },
  [scenes.knjiga]: {
    sr: "Otvorena knjiga i prazan list papira na drvenom stolu.",
    en: "An open book and a blank sheet of paper on a wooden table.",
  },
  [scenes.sto]: {
    sr: "Radni sto sa knjigama bez vidljivih naslova, olovkom i praznim papirom.",
    en: "A desk with untitled books, a pencil and a blank sheet of paper.",
  },
  [scenes.terapeut]: {
    sr: "Ilustrativan detalj enterijera, lan i grančica žalfije. Zamenjuje se portretom kada ga terapeut dostavi.",
    en: "An illustrative interior detail, linen and a sprig of sage. It is replaced when the therapist provides a portrait.",
  },
  [scenes.prag]: {
    sr: "Tihi prolaz ka prozoru sa jednom praznom stolicom. Mesto susreta nije prikazano kao adresa.",
    en: "A quiet passage toward a window with one empty chair. The meeting place is not shown as an address.",
  },
  [scenes.kontakt]: {
    sr: "Blagi prelaz svetlosti na krem zidu i lanenoj zavesi.",
    en: "A gentle shift of light on a cream wall and a linen curtain.",
  },
  [scenes.terapija]: {
    sr: "Prazna svetla soba sa grančicom masline pored zavese.",
    en: "An empty bright room with an olive sprig beside a curtain.",
  },
  [scenes.oznaka]: {
    sr: "Prazan svetli pod i zid, sa mestom za oznaku kraja.",
    en: "An empty bright floor and wall, with room for a place label.",
  },
};

export function sceneAlt(locale: Locale, src: string) {
  const entry = alts[src];
  if (!entry) return "";
  return locale === "sr" ? entry.sr : entry.en;
}

export function PhotoField({
  src,
  mobileSrc,
  alt = "",
  blur = false,
  veil = "soft",
  position = "object-center",
  className = "",
  children,
}: {
  src: string;
  mobileSrc?: string;
  alt?: string;
  blur?: boolean;
  veil?: "soft" | "strong" | "edge" | "read";
  position?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const shade =
    veil === "strong"
      ? "bg-[#241c16]/35"
      : veil === "edge"
        ? "bg-gradient-to-t from-[#241c16]/45 via-transparent to-transparent"
        : veil === "read"
          ? "bg-gradient-to-r from-[#241c16]/62 via-[#241c16]/30 to-transparent"
          : "bg-[#241c16]/20";
  const frame = `absolute inset-0 h-full w-full object-cover ${position} ${blur ? "lg:scale-105 lg:blur-[2px]" : ""}`;
  return (
    <section className={`relative isolate overflow-hidden ${className}`}>
      <picture>
        {mobileSrc ? <source media="(max-width: 639px)" srcSet={mobileSrc} /> : null}
        <img src={src} alt={alt} className={frame} />
      </picture>
      <div className={`absolute inset-0 ${shade}`} />
      {blur ? <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#241c16]/45 via-transparent to-[#241c16]/20 lg:block" /> : null}
      <div className="relative h-full">{children}</div>
    </section>
  );
}
