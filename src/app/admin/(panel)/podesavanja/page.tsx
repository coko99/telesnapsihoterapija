"use client";

import { useState } from "react";

import { sendJson, useSite } from "@/components/admin/use-site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Settings } from "@/lib/content/types";

export default function SettingsPage() {
  const { site, error, loading } = useSite();
  const [settingsOverride, setSettings] = useState<Settings | null>(null);
  const settings = settingsOverride ?? site?.settings ?? null;
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  if (loading) return <p>Učitavanje…</p>;
  if (error || !site || !settings) return <p className="text-[#8f3d32]">{error || "Podešavanja nisu učitana."}</p>;

  const mediaOptions = site.media.map((item) => `/media/${item.filename}`);

  async function save() {
    setFormError("");
    try {
      const data = await sendJson("/api/admin/settings", "PUT", settings);
      setMessage(data.message || "Sačuvano.");
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Čuvanje nije uspelo.");
    }
  }

  function setTherapist(key: keyof Settings["therapist"], value: string) {
    setSettings({ ...settings!, therapist: { ...settings!.therapist, [key]: value } });
  }

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-4xl">Podešavanja</h1>
      <section className="glass grid gap-3 rounded-3xl p-4 sm:grid-cols-2">
        <Field label="Naziv sajta" value={settings.siteName} onChange={(value) => setSettings({ ...settings, siteName: value })} />
        <label className="text-sm">
          Logo
          <select className="mt-1 h-11 w-full rounded-lg border bg-white/80 px-2" value={settings.logo} onChange={(event) => setSettings({ ...settings, logo: event.target.value })}>
            <option value="">Tekstualni naziv</option>
            {mediaOptions.map((src) => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
        </label>
        <Field label="Opis logotipa" value={settings.logoAlt} onChange={(value) => setSettings({ ...settings, logoAlt: value })} />
        <Field label="Telefon" value={settings.phone} onChange={(value) => setSettings({ ...settings, phone: value })} />
        <Field label="E-pošta" value={settings.email} onChange={(value) => setSettings({ ...settings, email: value })} />
        <Field label="Mesto" value={settings.locationLabel} onChange={(value) => setSettings({ ...settings, locationLabel: value })} />
        <Field label="Instagram" value={settings.instagram} onChange={(value) => setSettings({ ...settings, instagram: value })} />
        <Field label="Facebook" value={settings.facebook} onChange={(value) => setSettings({ ...settings, facebook: value })} />
        <div className="sm:col-span-2">
          <label className="text-sm">
            Fusnota
            <Textarea className="mt-1 bg-white/80" value={settings.footerNote} onChange={(event) => setSettings({ ...settings, footerNote: event.target.value })} />
          </label>
        </div>
      </section>
      <section className="glass space-y-3 rounded-3xl p-4">
        <h2 className="font-heading text-2xl">Terapeut</h2>
        <p className="text-sm text-[#5c564f]">Prazna polja se ne prikazuju na javnoj stranici.</p>
        {([
          ["name", "Ime"],
          ["portraitAlt", "Opis portreta"],
          ["bio", "Biografija"],
          ["education", "Edukacija"],
          ["qualifications", "Kvalifikacije"],
          ["experience", "Iskustvo"],
          ["memberships", "Članstva"],
        ] as const).map(([key, label]) => (
          <label key={key} className="block text-sm">
            {label}
            {key === "bio" || key === "education" || key === "qualifications" || key === "experience" || key === "memberships" ? (
              <Textarea className="mt-1 bg-white/80" value={settings.therapist[key]} onChange={(event) => setTherapist(key, event.target.value)} />
            ) : (
              <Input className="mt-1 h-11 bg-white/80" value={settings.therapist[key]} onChange={(event) => setTherapist(key, event.target.value)} />
            )}
          </label>
        ))}
        <label className="block text-sm">
          Portret
          <select className="mt-1 h-11 w-full rounded-lg border bg-white/80 px-2" value={settings.therapist.portrait} onChange={(event) => setTherapist("portrait", event.target.value)}>
            <option value="">Bez portreta</option>
            {mediaOptions.map((src) => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
        </label>
      </section>
      <Repeaters settings={settings} mediaOptions={mediaOptions} onChange={setSettings} />
      <section className="glass space-y-3 rounded-3xl p-4">
        <h2 className="font-heading text-2xl">Kolačići i obaveštenje</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={settings.integrations.mapEmbed} onChange={(event) => setSettings({ ...settings, integrations: { ...settings.integrations, mapEmbed: event.target.checked } })} />
          Učitaj mapu tek posle pristanka
        </label>
        <label className="block text-sm">
          Analitika
          <select className="mt-1 h-11 w-full rounded-lg border bg-white/80 px-2" value={settings.integrations.analyticsProvider} onChange={(event) => setSettings({ ...settings, integrations: { ...settings.integrations, analyticsProvider: event.target.value as "none" | "plausible" } })}>
            <option value="none">Isključena</option>
            <option value="plausible">Plausible, posle pristanka</option>
          </select>
        </label>
        <Field label="Domen analitike" value={settings.integrations.analyticsDomain} onChange={(value) => setSettings({ ...settings, integrations: { ...settings.integrations, analyticsDomain: value } })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={settings.channels.whatsapp} onChange={(event) => setSettings({ ...settings, channels: { ...settings.channels, whatsapp: event.target.checked } })} />
          WhatsApp je potvrđen za ovaj broj
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={settings.channels.viber} onChange={(event) => setSettings({ ...settings, channels: { ...settings.channels, viber: event.target.checked } })} />
          Viber je potvrđen za ovaj broj
        </label>
        <label className="block text-sm">
          Nacrt obaveštenja uz formu
          <Textarea className="mt-1 bg-white/80" value={settings.privacyNotice} onChange={(event) => setSettings({ ...settings, privacyNotice: event.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={settings.privacyNoticeApproved} onChange={(event) => setSettings({ ...settings, privacyNoticeApproved: event.target.checked })} />
          Tekst je potvrđen za javni prikaz
        </label>
      </section>
      <Button className="rounded-full" onClick={save}>Sačuvaj podešavanja</Button>
      {message ? <p className="text-sm">{message}</p> : null}
      {formError ? <p className="text-sm text-[#8f3d32]">{formError}</p> : null}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm">
      {label}
      <Input className="mt-1 h-11 bg-white/80" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Repeaters({
  settings,
  mediaOptions,
  onChange,
}: {
  settings: Settings;
  mediaOptions: string[];
  onChange: (settings: Settings) => void;
}) {
  return (
    <>
      <section className="glass space-y-3 rounded-3xl p-4">
        <h2 className="font-heading text-2xl">Udruženja i institucije</h2>
        {settings.partners.map((partner, index) => (
          <div key={partner.id} className="grid gap-2 sm:grid-cols-3">
            <Input className="h-10 bg-white/80" value={partner.name} onChange={(event) => onChange({ ...settings, partners: settings.partners.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) })} />
            <Input className="h-10 bg-white/80" value={partner.href} onChange={(event) => onChange({ ...settings, partners: settings.partners.map((item, itemIndex) => itemIndex === index ? { ...item, href: event.target.value } : item) })} />
            <select className="h-10 rounded-lg border bg-white/80 px-2" value={partner.logo} onChange={(event) => onChange({ ...settings, partners: settings.partners.map((item, itemIndex) => itemIndex === index ? { ...item, logo: event.target.value } : item) })}>
              {mediaOptions.map((src) => <option key={src} value={src}>{src}</option>)}
            </select>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => mediaOptions[0] && onChange({ ...settings, partners: [...settings.partners, { id: `partner-${crypto.randomUUID().replaceAll("-", "").slice(0, 8)}`, name: "Udruženje", href: "https://www.example.org", logo: mediaOptions[0] }] })}>
          Dodaj logo
        </Button>
      </section>
      <section className="glass space-y-3 rounded-3xl p-4">
        <h2 className="font-heading text-2xl">Logotipi kartica</h2>
        {settings.cardLogos.map((card, index) => (
          <div key={card.id} className="grid gap-2 sm:grid-cols-2">
            <Input className="h-10 bg-white/80" value={card.name} onChange={(event) => onChange({ ...settings, cardLogos: settings.cardLogos.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) })} />
            <select className="h-10 rounded-lg border bg-white/80 px-2" value={card.logo} onChange={(event) => onChange({ ...settings, cardLogos: settings.cardLogos.map((item, itemIndex) => itemIndex === index ? { ...item, logo: event.target.value } : item) })}>
              {mediaOptions.map((src) => <option key={src} value={src}>{src}</option>)}
            </select>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => mediaOptions[0] && onChange({ ...settings, cardLogos: [...settings.cardLogos, { id: `kartica-${crypto.randomUUID().slice(0, 8)}`, name: "Kartica", logo: mediaOptions[0] }] })}>
          Dodaj karticu
        </Button>
      </section>
    </>
  );
}
