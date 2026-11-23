"use client";

import { useSite } from "@/components/admin/use-site";

export default function DashboardPage() {
  const { site, error, loading } = useSite();
  if (loading) return <p>Učitavanje…</p>;
  if (error || !site) return <p className="text-[#8f3d32]">{error || "Sadržaj nije učitan."}</p>;
  const therapist = site.settings.therapist;
  const missing = [
    ["Originalni logo", !site.settings.logo],
    ["Ime terapeuta", !therapist.name],
    ["Portret", !therapist.portrait],
    ["Biografija", !therapist.bio],
    ["Telefon", !site.settings.phone],
    ["Facebook link", !site.settings.facebook],
    ["Logotipi udruženja", site.settings.partners.length === 0],
    ["Potvrđeno obaveštenje uz formu", !site.settings.privacyNoticeApproved],
    ["Politika privatnosti nije objavljena", !site.pages.some((page) => page.translationKey === "privacy" && page.status === "published")],
    ["Opšti uslovi nisu objavljeni", !site.pages.some((page) => page.translationKey === "terms" && page.status === "published")],
  ].filter(([, open]) => open);
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl">Pregled</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card title="Pošta" value={site.system.mail === "resend" ? "Resend je povezan" : site.system.mail === "mock" ? "Lokalna proba, bez slanja" : "Nije povezano"} />
        <Card title="Čuvanje" value={site.system.storage === "github" ? "Git repozitorijum" : "Fajlovi na ovom računaru"} />
        <Card title="Vercel hook" value={site.system.deployHook ? "Podešen" : "Nije podešen"} />
      </div>
      <section className="glass rounded-3xl p-5">
        <h2 className="font-heading text-2xl">Još treba da stigne od klijenta</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6">
          {missing.map(([label]) => (
            <li key={String(label)}>{label}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-6 text-[#5c564f]">
          Stranica o efikasnosti namerno nema kliničke tvrdnje. Izvore dodajte tek kada terapeut odobri tekst.
          {site.system.mail !== "resend" ? " Stvarnu isporuku mejla proverite tek kada povežete Resend nalog." : ""}
        </p>
      </section>
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <section className="glass rounded-3xl p-4">
      <p className="text-xs tracking-[0.14em] text-[#5c564f] uppercase">{title}</p>
      <p className="mt-2">{value}</p>
    </section>
  );
}
