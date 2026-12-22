"use client";

import { useRef, useState } from "react";

import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/content/types";

export type TopicCard = {
  id: string;
  href: string;
  label: string;
  description: string;
  image: string;
  alt: string;
};

export function TopicBrowser({ locale, topics, allHref }: { locale: Locale; topics: TopicCard[]; allHref: string | null }) {
  const text = copy(locale);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function go(next: number) {
    const clamped = Math.max(0, Math.min(topics.length - 1, next));
    setIndex(clamped);
    const node = track.current?.children[clamped] as HTMLElement | undefined;
    node?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }

  return (
    <div>
      <div className="hidden gap-4 lg:grid lg:grid-cols-3">
        {topics.map((topic, topicIndex) => (
          <a
            key={topic.id}
            href={topic.href}
            className={`group glass-surface overflow-hidden ${topicIndex === 0 ? "lg:col-span-2" : ""}`}
          >
            <div className={`motion-frame ${topicIndex === 0 ? "aspect-[16/8]" : "aspect-[16/10]"}`}>
              <img src={topic.image} alt={topic.alt} className="motion-photo" />
            </div>
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <h3 className="font-heading text-2xl leading-tight">{topic.label}</h3>
                {topic.description ? <p className="mt-2 text-sm leading-6 text-[#5c564f]">{topic.description}</p> : null}
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#2f4a38]/20 text-[#2f4a38]" aria-hidden="true">
                <svg viewBox="0 0 16 16" className="size-4"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
              </span>
            </div>
          </a>
        ))}
      </div>

      <div className="lg:hidden">
        <div
          ref={track}
          className="topic-track"
          onScroll={(event) => {
            const node = event.currentTarget;
            const card = node.querySelector<HTMLElement>(".topic-card");
            if (!card) return;
            const next = Math.round(node.scrollLeft / (card.offsetWidth + 12));
            setIndex(Math.max(0, Math.min(topics.length - 1, next)));
          }}
        >
          {topics.map((topic) => (
            <a key={topic.id} href={topic.href} className="topic-card glass-surface overflow-hidden">
              <div className="motion-frame aspect-[4/3]">
                <img src={topic.image} alt={topic.alt} className="motion-photo" />
              </div>
              <div className="p-4">
                <h3 className="font-heading text-2xl leading-tight">{topic.label}</h3>
                {topic.description ? <p className="mt-2 text-sm leading-6 text-[#5c564f]">{topic.description}</p> : null}
              </div>
            </a>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex gap-2">
            <button type="button" className="grid size-11 place-items-center rounded-full border border-[#241f1c]/15" aria-label={text.previous} onClick={() => go(index - 1)}>
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
            </button>
            <button type="button" className="grid size-11 place-items-center rounded-full border border-[#241f1c]/15" aria-label={text.next} onClick={() => go(index + 1)}>
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
            </button>
          </div>
          <p className="text-sm text-[#5c564f]" aria-live="polite">
            {index + 1} / {topics.length}
          </p>
        </div>
        {allHref ? (
          <a href={allHref} className="quiet-link mt-4 inline-flex min-h-11 items-center text-[#2f4a38]">
            {text.allTopics}
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function BioReveal({ locale, text }: { locale: Locale; text: string }) {
  const labels = copy(locale);
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <div className="mt-4">
      <p className={`text-[1.02rem] leading-7 ${open ? "" : "line-clamp-3 lg:line-clamp-none"}`}>{text}</p>
      <button type="button" className="mt-2 min-h-11 text-[#2f4a38] lg:hidden" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? labels.hideBio : labels.readBio}
      </button>
    </div>
  );
}

function AreaIcon({ index }: { index: number }) {
  const paths = [
    "M8 18c2-5 4-8 8-8s6 3 8 8",
    "M6 16h20M10 12h12",
    "M16 6v20M8 12c3 2 5 2 8 0s5-2 8 0",
    "M10 20c0-6 3-10 6-10s6 4 6 10",
  ];
  return (
    <svg viewBox="0 0 32 32" className="mt-0.5 size-5 shrink-0 text-[#2f4a38]" aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d={paths[index % paths.length]} fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function AreaItems({ items }: { items: string[] }) {
  return (
    <ul className="grid sm:grid-cols-2 sm:gap-x-8">
      {items.map((item, index) => (
        <li key={item} className="flex min-h-11 items-start gap-3 border-b border-[#241f1c]/10 py-2.5 text-[1.02rem] leading-6">
          <AreaIcon index={index} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function SoftMarquee({ locale, items }: { locale: Locale; items: string[] }) {
  const text = copy(locale);
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <div className="marquee" data-paused={paused ? "true" : "false"}>
      <div className="marquee-track py-1">
        {loop.map((item, index) => (
          <span key={`${item}-${index}`} aria-hidden={index >= items.length} className="glass-surface inline-flex min-h-12 items-center gap-2 px-4 text-sm text-[#2a2433]">
            <svg viewBox="0 0 32 32" className="size-4 shrink-0 text-[#2f4a38]" aria-hidden="true">
              <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 17c2-4 4-6 6-6s4 2 6 6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            {item}
          </span>
        ))}
      </div>
      <div className="site-wrap mt-3">
        <button type="button" className="min-h-11 text-sm text-[#2f4a38]" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? text.playMotion : text.pauseMotion}
        </button>
      </div>
    </div>
  );
}

export function AreaList({ locale, items }: { locale: Locale; items: string[] }) {
  const text = copy(locale);
  const [open, setOpen] = useState(false);
  const preview = open ? items : items.slice(0, 5);
  return (
    <div className="mt-5">
      <div className="hidden sm:block">
        <AreaItems items={items} />
      </div>
      <div className="sm:hidden">
        <AreaItems items={preview} />
        {items.length > 5 ? (
          <button type="button" className="mt-3 inline-flex min-h-11 items-center text-[#2f4a38]" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? text.hideAreas : text.showAreas}
          </button>
        ) : null}
      </div>
    </div>
  );
}
