"use client";

import { useState } from "react";

import { sendJson, useSite } from "@/components/admin/use-site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicPath, slugify } from "@/lib/content/paths";
import type { Locale, Template } from "@/lib/content/types";

export default function PagesPage() {
  const { site, error, loading, reload } = useSite();
  const [title, setTitle] = useState("");
  const [locale, setLocale] = useState<Locale>("sr");
  const [slug, setSlug] = useState("");
  const [template, setTemplate] = useState<Template>("article");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    try {
      const data = await sendJson("/api/admin/pages", "POST", {
        title,
        locale,
        slug: slug || slugify(title),
        template,
      });
      setMessage(data.message || "Nacrt je napravljen.");
      setTitle("");
      setSlug("");
      await reload();
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Stranica nije napravljena.");
    }
  }

  if (loading) return <p>Učitavanje…</p>;
  if (error || !site) return <p className="text-[#8f3d32]">{error}</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl">Stranice</h1>
      <form className="glass grid gap-3 rounded-3xl p-4 sm:grid-cols-2" onSubmit={create}>
        <div>
          <Label htmlFor="naslov">Naslov</Label>
          <Input id="naslov" className="mt-1 h-11 bg-white/80" value={title} onChange={(event) => setTitle(event.target.value)} required />
        </div>
        <div>
          <Label htmlFor="adresa">Adresa</Label>
          <Input id="adresa" className="mt-1 h-11 bg-white/80" value={slug} placeholder="nova-stranica" onChange={(event) => setSlug(event.target.value)} />
        </div>
        <label className="text-sm">
          Jezik
          <select className="mt-1 h-11 w-full rounded-lg border bg-white/80 px-2" value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
            <option value="sr">Srpski</option>
            <option value="en">English</option>
          </select>
        </label>
        <label className="text-sm">
          Šablon
          <select className="mt-1 h-11 w-full rounded-lg border bg-white/80 px-2" value={template} onChange={(event) => setTemplate(event.target.value as Template)}>
            <option value="article">Tekst</option>
            <option value="index">Pregled sa podstranama</option>
            <option value="therapist">Terapeut</option>
            <option value="contact">Kontakt</option>
            <option value="legal">Pravni tekst</option>
            <option value="home">Početna</option>
          </select>
        </label>
        <div className="sm:col-span-2">
          <Button className="h-11 rounded-full px-5" type="submit">Napravi nacrt</Button>
          {message ? <p className="mt-2 text-sm">{message}</p> : null}
          {formError ? <p className="mt-2 text-sm text-[#8f3d32]">{formError}</p> : null}
        </div>
      </form>
      <ul className="space-y-2">
        {site.pages
          .slice()
          .sort((a, b) => a.locale.localeCompare(b.locale) || a.slug.localeCompare(b.slug))
          .map((page) => (
            <li key={page.id} className="glass flex flex-wrap items-center justify-between gap-3 rounded-3xl px-4 py-3">
              <div>
                <p className="font-medium">{page.title}</p>
                <p className="text-sm text-[#5c564f]">
                  {page.locale} · {publicPath(page)} · {page.status === "published" ? "objavljeno" : "nacrt"}
                </p>
              </div>
              <a className="rounded-full border px-3 py-2 text-sm" href={`/admin/stranice/${page.id}`}>
                Uredi
              </a>
            </li>
          ))}
      </ul>
    </div>
  );
}
