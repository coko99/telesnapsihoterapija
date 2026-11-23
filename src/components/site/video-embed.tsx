"use client";

import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/content/types";

import { useConsent } from "./consent";

function embedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`;
    }
    if (parsed.hostname.endsWith("youtube.com")) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (parsed.hostname.endsWith("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function VideoEmbed({ url, title, locale }: { url: string; title: string; locale: Locale }) {
  const text = copy(locale);
  const { embedsAllowed } = useConsent();
  const embed = embedUrl(url);
  if (!embedsAllowed || !embed) {
    return (
      <div className="glass rounded-3xl p-5">
        <p className="font-heading text-2xl">{title}</p>
        <p className="mt-2 text-sm leading-6 text-[#5c564f]">{text.videoConsent}</p>
        <a className="mt-3 inline-block text-[#2f4a38] underline underline-offset-4" href={url}>
          {text.watch}
        </a>
      </div>
    );
  }
  return (
    <iframe
      className="aspect-video w-full rounded-3xl border-0"
      src={embed}
      title={title}
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  );
}
