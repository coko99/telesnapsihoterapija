"use client";

import { useState } from "react";

import { sendJson, useSite } from "@/components/admin/use-site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale, NavItem, Navigation, Page } from "@/lib/content/types";

function itemId() {
  return `nav-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

export default function NavigationPage() {
  const { site, error, loading } = useSite();
  const [navOverride, setNav] = useState<Navigation | null>(null);
  const nav = navOverride ?? site?.navigation ?? null;
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  if (loading) return <p>Učitavanje…</p>;
  if (error || !site || !nav) return <p className="text-[#8f3d32]">{error || "Meni nije učitan."}</p>;

  async function save() {
    setFormError("");
    try {
      const data = await sendJson("/api/admin/navigation", "PUT", nav);
      setMessage(data.message || "Meni je sačuvan.");
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Čuvanje nije uspelo.");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl">Meni</h1>
      <p className="text-sm leading-6 text-[#5c564f]">
        Nacrti i obrisane stranice ostaju van javnog menija čak i ako su ovde navedeni. Podstavka može da postoji samo unutar jedne nadređene stavke.
      </p>
      {(["sr", "en"] as Locale[]).map((locale) => (
        <LocaleMenu
          key={locale}
          locale={locale}
          items={nav[locale]}
          pages={site.pages.filter((page) => page.locale === locale)}
          onChange={(items) => setNav({ ...nav, [locale]: items })}
        />
      ))}
      <Button className="rounded-full" onClick={save}>Sačuvaj meni</Button>
      {message ? <p className="text-sm">{message}</p> : null}
      {formError ? <p className="text-sm text-[#8f3d32]">{formError}</p> : null}
    </div>
  );
}

function LocaleMenu({
  locale,
  items,
  pages,
  onChange,
}: {
  locale: Locale;
  items: NavItem[];
  pages: Page[];
  onChange: (items: NavItem[]) => void;
}) {
  function move(list: NavItem[], index: number, direction: number) {
    const next = index + direction;
    if (next < 0 || next >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    return copy;
  }

  return (
    <section className="glass space-y-3 rounded-3xl p-4">
      <h2 className="font-heading text-2xl">{locale === "sr" ? "Srpski" : "English"}</h2>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-2xl bg-white/50 p-3">
          <Row
            item={item}
            pages={pages}
            onChange={(patch) => onChange(items.map((entry) => (entry.id === item.id ? { ...entry, ...patch } : entry)))}
            onMove={(direction) => onChange(move(items, index, direction))}
            onDelete={() => onChange(items.filter((entry) => entry.id !== item.id))}
          />
          <div className="mt-2 space-y-2 pl-4">
            {item.children.map((child, childIndex) => (
              <Row
                key={child.id}
                item={child}
                pages={pages}
                onChange={(patch) =>
                  onChange(
                    items.map((entry) =>
                      entry.id === item.id
                        ? { ...entry, children: entry.children.map((nested) => (nested.id === child.id ? { ...nested, ...patch } : nested)) }
                        : entry,
                    ),
                  )
                }
                onMove={(direction) =>
                  onChange(items.map((entry) => (entry.id === item.id ? { ...entry, children: move(entry.children, childIndex, direction) } : entry)))
                }
                onDelete={() =>
                  onChange(items.map((entry) => (entry.id === item.id ? { ...entry, children: entry.children.filter((nested) => nested.id !== child.id) } : entry)))
                }
              />
            ))}
            <AddButton
              pages={pages}
              onAdd={(page) =>
                onChange(
                  items.map((entry) =>
                    entry.id === item.id
                      ? {
                          ...entry,
                          children: [...entry.children, { id: itemId(), label: page.title, pageId: page.id, href: null, children: [] }],
                        }
                      : entry,
                  ),
                )
              }
            />
          </div>
          <Status page={pages.find((page) => page.id === item.pageId)} />
        </div>
      ))}
      <AddButton
        pages={pages}
        onAdd={(page) => onChange([...items, { id: itemId(), label: page.title, pageId: page.id, href: null, children: [] }])}
      />
    </section>
  );
}

function Row({
  item,
  pages,
  onChange,
  onMove,
  onDelete,
}: {
  item: NavItem;
  pages: Page[];
  onChange: (patch: Partial<NavItem>) => void;
  onMove: (direction: number) => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input className="h-10 max-w-64 bg-white/80" value={item.label} onChange={(event) => onChange({ label: event.target.value })} />
      <select className="h-10 rounded-lg border bg-white/80 px-2" value={item.pageId ?? ""} onChange={(event) => onChange({ pageId: event.target.value || null })}>
        <option value="">Bez stranice</option>
        {pages.map((page) => (
          <option key={page.id} value={page.id}>
            {page.title}
          </option>
        ))}
      </select>
      <button type="button" onClick={() => onMove(-1)}>Gore</button>
      <button type="button" onClick={() => onMove(1)}>Dole</button>
      <button type="button" onClick={onDelete}>Obriši</button>
    </div>
  );
}

function AddButton({ pages, onAdd }: { pages: Page[]; onAdd: (page: Page) => void }) {
  const [pageId, setPageId] = useState(pages[0]?.id ?? "");
  return (
    <div className="flex gap-2">
      <select className="h-10 rounded-lg border bg-white/80 px-2" value={pageId} onChange={(event) => setPageId(event.target.value)}>
        {pages.map((page) => (
          <option key={page.id} value={page.id}>
            {page.title}
          </option>
        ))}
      </select>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          const page = pages.find((item) => item.id === pageId);
          if (page) onAdd(page);
        }}
      >
        Dodaj stavku
      </Button>
    </div>
  );
}

function Status({ page }: { page: Page | undefined }) {
  if (!page) return <p className="mt-1 text-xs text-[#8f3d32]">Stavka ne vodi na stranicu i neće biti u javnom meniju ako nema podstavki.</p>;
  if (page.status !== "published") return <p className="mt-1 text-xs text-[#8f3d32]">Nacrt nije u javnom meniju.</p>;
  return null;
}
