"use client";

import { useSyncExternalStore } from "react";

import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/content/types";

type Palette = "krem" | "lavanda";

const listeners = new Set<() => void>();

function currentPalette(): Palette {
  return document.documentElement.dataset.palette === "lavanda" ? "lavanda" : "krem";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function applyPalette(palette: Palette) {
  if (palette === "lavanda") document.documentElement.dataset.palette = "lavanda";
  else delete document.documentElement.dataset.palette;
  localStorage.setItem("tp-palette", palette);
  listeners.forEach((listener) => listener());
}

export function PaletteSwitch({ locale }: { locale: Locale }) {
  const text = copy(locale);
  const palette = useSyncExternalStore(subscribe, currentPalette, () => "krem" as const);

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-xs tracking-[0.16em] text-[#5c564f] uppercase">{text.palette}</p>
      <div className="flex gap-2" role="group" aria-label={text.palette}>
        <button
          type="button"
          className={`min-h-11 rounded-full border px-3 text-sm ${palette === "krem" ? "border-[#2f4a38] bg-[#2f4a38] text-[#f6f1e8]" : "border-[#241f1c]/15"}`}
          aria-pressed={palette === "krem"}
          onClick={() => applyPalette("krem")}
        >
          {text.paletteCream}
        </button>
        <button
          type="button"
          className={`min-h-11 rounded-full border px-3 text-sm ${palette === "lavanda" ? "border-[#2f4a38] bg-[#2f4a38] text-[#f6f1e8]" : "border-[#241f1c]/15"}`}
          aria-pressed={palette === "lavanda"}
          onClick={() => applyPalette("lavanda")}
        >
          {text.paletteLavender}
        </button>
      </div>
    </div>
  );
}
