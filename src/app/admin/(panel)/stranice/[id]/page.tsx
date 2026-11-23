"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { sendJson, useSite } from "@/components/admin/use-site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Block, Page } from "@/lib/content/types";

function blockId() {
  return `blok-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

export default function EditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { site, error, loading } = useSite();
  const found = site?.pages.find((item) => item.id === params.id) ?? null;
  const [override, setOverride] = useState<{ id: string; page: Page } | null>(null);
  const page = override?.id === params.id ? override.page : found;
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");

  function setPage(next: Page | null | ((current: Page | null) => Page | null)) {
    setOverride((current) => {
      const base = current?.id === params.id ? current.page : found;
      const value = typeof next === "function" ? next(base) : next;
      if (!value) return null;
      return { id: params.id, page: value };
    });
  }

  if (loading) return <p>Učitavanje…</p>;
  if (error) return <p className="text-[#8f3d32]">{error}</p>;
  if (!page || !site) return <p>Stranica nije pronađena.</p>;
  const current = page;

  function updateBlock(id: string, patch: Partial<Block>) {
    setPage((current) =>
      current
        ? { ...current, blocks: current.blocks.map((block) => (block.id === id ? ({ ...block, ...patch } as Block) : block)) }
        : current,
    );
  }

  function move(index: number, direction: number) {
    setPage((current) => {
      if (!current) return current;
      const next = index + direction;
      if (next < 0 || next >= current.blocks.length) return current;
      const blocks = [...current.blocks];
      const [item] = blocks.splice(index, 1);
      blocks.splice(next, 0, item);
      return { ...current, blocks };
    });
  }

  function add(block: Block) {
    setPage((current) => (current ? { ...current, blocks: [...current.blocks, block] } : current));
  }

  async function save(status: Page["status"] = current.status) {
    setFormError("");
    try {
      const data = await sendJson(`/api/admin/pages/${current.id}`, "PUT", { ...current, status });
      setMessage(data.message || "Sačuvano.");
      setPage({ ...current, status });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Čuvanje nije uspelo.");
    }
  }

  async function remove() {
    await sendJson(`/api/admin/pages/${current.id}`, "DELETE");
    router.push("/admin/stranice");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-4xl">Uređivanje</h1>
        <a className="text-sm underline" href={`/admin/pregled/${page.id}`} target="_blank" rel="noreferrer">
          Pregled
        </a>
      </div>
      <div className="glass grid gap-3 rounded-3xl p-4 sm:grid-cols-2">
        <Field label="Naslov">
          <Input className="h-11 bg-white/80" value={page.title} onChange={(event) => setPage({ ...page, title: event.target.value })} />
        </Field>
        <Field label="Adresa">
          <Input className="h-11 bg-white/80" value={page.slug} onChange={(event) => setPage({ ...page, slug: event.target.value })} />
        </Field>
        <Field label="SEO naslov">
          <Input className="h-11 bg-white/80" value={page.seoTitle} onChange={(event) => setPage({ ...page, seoTitle: event.target.value })} />
        </Field>
        <Field label="Ključ prevoda">
          <Input className="h-11 bg-white/80" value={page.translationKey} onChange={(event) => setPage({ ...page, translationKey: event.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Meta opis">
            <Textarea className="bg-white/80" value={page.seoDescription} onChange={(event) => setPage({ ...page, seoDescription: event.target.value })} />
          </Field>
        </div>
        <Field label="Slika za deljenje">
          <select className="h-11 w-full rounded-lg border bg-white/80 px-2" value={page.ogImage} onChange={(event) => setPage({ ...page, ogImage: event.target.value })}>
            <option value="">Bez slike</option>
            {site.media.map((item) => (
              <option key={item.id} value={`/media/${item.filename}`}>
                {item.filename}
              </option>
            ))}
          </select>
        </Field>
        <p className="self-end text-sm text-[#5c564f]">{page.status === "published" ? "Objavljeno" : "Nacrt"}</p>
      </div>
      <div className="space-y-3">
        {page.blocks.map((block, index) => (
          <section key={block.id} className="glass rounded-3xl p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="flex flex-wrap items-center gap-2">
                {labelFor(block.type)}
                {block.hidden ? " · skriveno" : ""}
                {page.template === "home" ? (
                  <select
                    className="h-8 rounded-lg border bg-white/80 px-2"
                    value={block.slot ?? "body"}
                    onChange={(event) => updateBlock(block.id, { slot: event.target.value as Block["slot"] })}
                  >
                    <option value="hero-text">Uvod</option>
                    <option value="hero-image">Fotografija</option>
                    <option value="hero-button">Glavno dugme</option>
                    <option value="body">Telo stranice</option>
                  </select>
                ) : null}
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => move(index, -1)}>Gore</button>
                <button type="button" onClick={() => move(index, 1)}>Dole</button>
                <button type="button" onClick={() => updateBlock(block.id, { hidden: !block.hidden })}>
                  {block.hidden ? "Prikaži" : "Sakrij"}
                </button>
                <button type="button" onClick={() => setPage({ ...page, blocks: page.blocks.filter((item) => item.id !== block.id) })}>
                  Obriši
                </button>
              </span>
            </div>
            <BlockFields block={block} media={site.media} onChange={(patch) => updateBlock(block.id, patch)} />
          </section>
        ))}
      </div>
      <div className="glass flex flex-wrap gap-2 rounded-3xl p-4">
        <Button type="button" variant="outline" onClick={() => add({ id: blockId(), type: "heading", level: 2, text: "Novi naslov", slot: "body" })}>
          Naslov
        </Button>
        <Button type="button" variant="outline" onClick={() => add({ id: blockId(), type: "text", markdown: "", slot: "body" })}>
          Tekst
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const first = site.media[0];
            if (!first) {
              setFormError("Prvo dodajte sliku u medijima.");
              return;
            }
            add({ id: blockId(), type: "image", src: `/media/${first.filename}`, alt: first.alt || "Opis slike", slot: "body" });
          }}
        >
          Slika
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const first = site.media[0];
            if (!first) return;
            add({ id: blockId(), type: "gallery", images: [{ src: `/media/${first.filename}`, alt: first.alt || "Opis slike" }], slot: "body" });
          }}
        >
          Galerija
        </Button>
        <Input className="h-9 max-w-56 bg-white/80" placeholder="https:// link snimka" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} />
        <Input className="h-9 max-w-40 bg-white/80" placeholder="Naslov videa" value={videoTitle} onChange={(event) => setVideoTitle(event.target.value)} />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (!videoUrl.startsWith("https://") || !videoTitle.trim()) {
              setFormError("Video traži https link i naslov.");
              return;
            }
            add({ id: blockId(), type: "video", url: videoUrl, title: videoTitle.trim(), slot: "body" });
            setVideoUrl("");
            setVideoTitle("");
          }}
        >
          Video
        </Button>
        <Button type="button" variant="outline" onClick={() => add({ id: blockId(), type: "button", label: "Saznajte više", href: "/kontakt", slot: "body" })}>
          Dugme
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button className="rounded-full" onClick={() => save("draft")}>Sačuvaj nacrt</Button>
        <Button className="rounded-full" onClick={() => save("published")}>Objavi</Button>
        <Button className="rounded-full" variant="outline" onClick={() => save("draft")}>Povuci iz objave</Button>
        <Button className="rounded-full" variant="destructive" onClick={() => setConfirmDelete(true)}>Obriši stranicu</Button>
      </div>
      {message ? <p className="text-sm">{message}</p> : null}
      {formError ? <p className="text-sm text-[#8f3d32]">{formError}</p> : null}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Obrisati stranicu?</DialogTitle>
            <DialogDescription>Stranica se sklanja iz javnog sajta i iz menija.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>Odustani</Button>
            <Button variant="destructive" onClick={remove}>Obriši</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <Label>{label}</Label>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function labelFor(type: Block["type"]) {
  return { heading: "Naslov", text: "Tekst", image: "Slika", gallery: "Galerija", video: "Video", button: "Dugme" }[type];
}

function BlockFields({
  block,
  media,
  onChange,
}: {
  block: Block;
  media: { id: string; filename: string; alt: string }[];
  onChange: (patch: Partial<Block>) => void;
}) {
  if (block.type === "heading") {
    return (
      <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
        <select className="h-10 rounded-lg border bg-white/80 px-2" value={block.level} onChange={(event) => onChange({ level: Number(event.target.value) as 2 | 3 })}>
          <option value={2}>Veliki</option>
          <option value={3}>Manji</option>
        </select>
        <Input className="h-10 bg-white/80" value={block.text} onChange={(event) => onChange({ text: event.target.value })} />
      </div>
    );
  }
  if (block.type === "text") {
    return <Textarea className="min-h-36 bg-white/80" value={block.markdown} onChange={(event) => onChange({ markdown: event.target.value })} />;
  }
  if (block.type === "image") {
    return (
      <div className="grid gap-2">
        <MediaSelect media={media} value={block.src} onChange={(src) => onChange({ src })} />
        <Input className="h-10 bg-white/80" value={block.alt} placeholder="Alt tekst" onChange={(event) => onChange({ alt: event.target.value })} />
        <Input className="h-10 bg-white/80" value={block.caption ?? ""} placeholder="Potpis, opciono" onChange={(event) => onChange({ caption: event.target.value })} />
      </div>
    );
  }
  if (block.type === "gallery") {
    return (
      <div className="space-y-2">
        {block.images.map((image, index) => (
          <div key={`${image.src}-${index}`} className="grid gap-2 sm:grid-cols-2">
            <MediaSelect
              media={media}
              value={image.src}
              onChange={(src) => onChange({ images: block.images.map((item, itemIndex) => (itemIndex === index ? { ...item, src } : item)) })}
            />
            <Input
              className="h-10 bg-white/80"
              value={image.alt}
              onChange={(event) =>
                onChange({ images: block.images.map((item, itemIndex) => (itemIndex === index ? { ...item, alt: event.target.value } : item)) })
              }
            />
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const first = media[0];
            if (!first) return;
            onChange({ images: [...block.images, { src: `/media/${first.filename}`, alt: first.alt || "Opis slike" }] });
          }}
        >
          Dodaj sliku u galeriju
        </Button>
      </div>
    );
  }
  if (block.type === "video") {
    return (
      <div className="grid gap-2">
        <Input className="h-10 bg-white/80" value={block.url} onChange={(event) => onChange({ url: event.target.value })} />
        <Input className="h-10 bg-white/80" value={block.title} onChange={(event) => onChange({ title: event.target.value })} />
        <p className="text-xs text-[#5c564f]">Unesite link do hostovanog snimka. Fajl se ne postavlja na sajt.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Input className="h-10 bg-white/80" value={block.label} onChange={(event) => onChange({ label: event.target.value })} />
      <Input className="h-10 bg-white/80" value={block.href} onChange={(event) => onChange({ href: event.target.value })} />
    </div>
  );
}

function MediaSelect({ media, value, onChange }: { media: { id: string; filename: string }[]; value: string; onChange: (value: string) => void }) {
  return (
    <select className="h-10 rounded-lg border bg-white/80 px-2" value={value} onChange={(event) => onChange(event.target.value)}>
      {media.map((item) => (
        <option key={item.id} value={`/media/${item.filename}`}>
          {item.filename}
        </option>
      ))}
    </select>
  );
}
