"use client";

import { copy } from "@/lib/i18n";
import type { Locale, Settings } from "@/lib/content/types";

import { useConsent } from "./consent";

export function MapPanel({ settings, locale }: { settings: Settings; locale: Locale }) {
  const text = copy(locale);
  const { embedsAllowed } = useConsent();
  const showEmbed = settings.integrations.mapEmbed && embedsAllowed;
  const bbox = `${settings.landmarkLng - 0.01},${settings.landmarkLat - 0.006},${settings.landmarkLng + 0.01},${settings.landmarkLat + 0.006}`;
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${settings.landmarkLat}%2C${settings.landmarkLng}`;

  return (
    <div className="border-t border-[#241f1c]/10 pt-5">
      <a className="inline-block text-[#2f4a38] underline underline-offset-4" href={settings.mapLink}>
        {text.mapLink}
      </a>
      {showEmbed ? (
        <iframe
          className="mt-4 h-64 w-full rounded-2xl border-0"
          title={settings.landmarkLabel}
          src={embed}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <p className="mt-4 text-sm leading-6 text-[#5c564f]">{text.mapConsent}</p>
      )}
    </div>
  );
}
