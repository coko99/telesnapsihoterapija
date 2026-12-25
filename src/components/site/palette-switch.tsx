"use client";

import { useEffect, useSyncExternalStore } from "react";

import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/content/types";
import { defaultPalette, isPalette, palettes, type Palette } from "@/lib/palette";

const listeners = new Set<() => void>();

const swatch: Record<Palette, string> = {
  krem: "linear-gradient(135deg, #f6f1e8, #2f4a38)",
  "zelena-svetla": "linear-gradient(135deg, #e7f0e4, #5a7857)",
  "zelena-jaka": "linear-gradient(135deg, #d5e4d2, #1e3328)",
  "lavanda-svetla": "linear-gradient(135deg, #f4eefb, #8a76a6)",
  lavanda: "linear-gradient(135deg, #e4d8f2, #655484)",
  "lavanda-jaka": "linear-gradient(135deg, #d9cceb, #4e3f6c)",
  "bela-zelena": "linear-gradient(135deg, #ffffff, #2f4a38)",
  "bela-lavanda": "linear-gradient(135deg, #ffffff, #655484)",
  "bela-lavanda-jaka": "linear-gradient(135deg, #ffffff, #4e3f6c)",
  cigla: "linear-gradient(135deg, #f6ebe6, #c16550)",
};

function currentPalette(): Palette {
  const value = document.documentElement.dataset.palette;
  return isPalette(value) ? value : defaultPalette;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function applyPalette(palette: Palette) {
  document.documentElement.dataset.palette = palette;
  localStorage.setItem("tp-palette", palette);
  listeners.forEach((listener) => listener());
}

function restorePalette() {
  const stored = localStorage.getItem("tp-palette");
  const palette = isPalette(stored) ? stored : defaultPalette;
  if (document.documentElement.dataset.palette !== palette) {
    document.documentElement.dataset.palette = palette;
    listeners.forEach((listener) => listener());
  }
}

export function PaletteSwitch({ locale }: { locale: Locale }) {
  const text = copy(locale);
  const palette = useSyncExternalStore(subscribe, currentPalette, () => defaultPalette);
  useEffect(() => {
    restorePalette();
  }, []);
  const labels: Record<Palette, string> = {
    krem: text.paletteCream,
    "zelena-svetla": text.paletteGreenSoft,
    "zelena-jaka": text.paletteGreenStrong,
    "lavanda-svetla": text.paletteLavenderSoft,
    lavanda: text.paletteLavender,
    "lavanda-jaka": text.paletteLavenderStrong,
    "bela-zelena": text.paletteWhiteGreen,
    "bela-lavanda": text.paletteWhiteLavender,
    "bela-lavanda-jaka": text.paletteWhiteLavenderStrong,
    cigla: text.paletteBrick,
  };

  return (
    <div className="flex w-full flex-col items-start gap-2">
      <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.palette}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={text.palette}>
        {palettes.map((item) => {
          const selected = palette === item;
          return (
            <button
              key={item}
              type="button"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm ${selected ? "border-[#2f4a38] bg-[#2f4a38] text-[#f6f1e8]" : "border-[#241f1c]/15"}`}
              aria-pressed={selected}
              onClick={() => applyPalette(item)}
            >
              <span className="size-3.5 rounded-full border border-white/70" style={{ background: swatch[item] }} aria-hidden="true" />
              {labels[item]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
