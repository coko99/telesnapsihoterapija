import type { Locale } from "@/lib/content/types";

export const scenes = {
  svetlost: "/atmosphere/svetlost.jpg",
  ruke: "/atmosphere/ruke.jpg",
  lisce: "/atmosphere/lisce.jpg",
  prozor: "/atmosphere/prozor.jpg",
  dvoriste: "/atmosphere/dvoriste.jpg",
} as const;

const byKey: Record<string, string> = {
  home: scenes.svetlost,
  therapy: scenes.lisce,
  what: scenes.svetlost,
  use: scenes.ruke,
  benefits: scenes.lisce,
  approach: scenes.prozor,
  method: scenes.ruke,
  history: scenes.dvoriste,
  efficacy: scenes.lisce,
  therapist: scenes.prozor,
  work: scenes.ruke,
  contact: scenes.dvoriste,
};

export function sceneFor(key: string) {
  return byKey[key] ?? scenes.svetlost;
}

export function sceneAlt(locale: Locale, src: string) {
  const sr = locale === "sr";
  if (src === scenes.svetlost) return sr ? "Sunčana soba sa lanenim zavesama i maslinom." : "A sunlit room with linen curtains and an olive tree.";
  if (src === scenes.ruke) return sr ? "Opuštene šake na lanenoj tkanini." : "Relaxed hands resting on linen.";
  if (src === scenes.lisce) return sr ? "Maslinove grančice i lavanda na svetlom kamenu." : "Olive sprigs and lavender on pale stone.";
  if (src === scenes.prozor) return sr ? "Drvena stolica pored prozora sa svetlom zavesom." : "A wooden chair beside a window with a sheer curtain.";
  return sr ? "Tiho dvorište sa drvetom i kamenom stazom." : "A quiet courtyard with a tree and a stone path.";
}

export function PhotoField({
  src,
  alt = "",
  blur = false,
  veil = "soft",
  className = "",
  children,
}: {
  src: string;
  alt?: string;
  blur?: boolean;
  veil?: "soft" | "strong" | "edge";
  className?: string;
  children?: React.ReactNode;
}) {
  const shade =
    veil === "strong"
      ? "bg-[#241c16]/35"
      : veil === "edge"
        ? "bg-gradient-to-t from-[#241c16]/45 via-transparent to-transparent"
        : "bg-[#241c16]/20";
  return (
    <section className={`relative isolate overflow-hidden ${className}`}>
      <img src={src} alt={alt} className={`absolute inset-0 h-full w-full object-cover ${blur ? "scale-105 blur-[3px]" : ""}`} />
      <div className={`absolute inset-0 ${shade}`} />
      {blur ? <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241c16]/50 via-transparent to-[#241c16]/15" /> : null}
      <div className="relative h-full">{children}</div>
    </section>
  );
}
