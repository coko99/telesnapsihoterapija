"use client";

import { useState } from "react";

import { sendJson, useSite } from "@/components/admin/use-site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function MediaPage() {
  const { site, error, loading, reload } = useSite();
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [alt, setAlt] = useState("");

  if (loading) return <p>Učitavanje…</p>;
  if (error || !site) return <p className="text-[#8f3d32]">{error}</p>;

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/media", { method: "POST", body: data });
    const body = (await response.json()) as { error?: string; message?: string };
    if (!response.ok) {
      setFormError(body.error || "Slika nije sačuvana.");
      return;
    }
    setMessage(body.message || "Slika je dodata.");
    setAlt("");
    event.currentTarget.reset();
    await reload();
  }

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-4xl">Mediji</h1>
      <form className="glass space-y-3 rounded-3xl p-4" onSubmit={upload}>
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required />
        <Input name="alt" className="h-11 bg-white/80" placeholder="Alt tekst" value={alt} onChange={(event) => setAlt(event.target.value)} />
        <Button className="rounded-full" type="submit">Postavi sliku</Button>
      </form>
      {site.media.length === 0 ? <p>Još nema slika.</p> : null}
      <ul className="grid gap-3 sm:grid-cols-2">
        {site.media.map((item) => (
          <li key={item.id} className="glass rounded-3xl p-3">
            <img src={`/media/${item.filename}`} alt={item.alt || item.filename} className="h-40 w-full rounded-2xl object-cover" />
            <p className="mt-2 text-xs break-all">/media/{item.filename}</p>
            <Input
              className="mt-2 h-10 bg-white/80"
              defaultValue={item.alt}
              onBlur={async (event) => {
                if (event.target.value === item.alt) return;
                await sendJson("/api/admin/media", "PATCH", { id: item.id, alt: event.target.value });
                setMessage("Opis je sačuvan.");
              }}
            />
            <button
              className="mt-2 text-sm underline"
              type="button"
              onClick={async () => {
                await sendJson(`/api/admin/media?id=${item.id}`, "DELETE");
                await reload();
              }}
            >
              Obriši
            </button>
          </li>
        ))}
      </ul>
      {message ? <p className="text-sm">{message}</p> : null}
      {formError ? <p className="text-sm text-[#8f3d32]">{formError}</p> : null}
    </div>
  );
}
