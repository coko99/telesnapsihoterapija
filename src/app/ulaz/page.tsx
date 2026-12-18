"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeEntryPath } from "@/lib/safe-path";

export default function EntryPage() {
  return (
    <Suspense fallback={<p className="p-8">Učitavanje…</p>}>
      <EntryForm />
    </Suspense>
  );
}

function EntryForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const next = safeEntryPath(params.get("next"));
    const response = await fetch("/api/ulaz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, next }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; next?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error || "Šifra nije tačna.");
      return;
    }
    window.location.href = data.next || "/";
  }

  return (
    <main className="fixed inset-0 grid place-items-center overflow-hidden px-4 py-8">
      <img src="/atmosphere/uvod-fotelja.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[74%_center]" />
      <div className="absolute inset-0 bg-[#241c16]/35" />
      <form onSubmit={onSubmit} className="relative w-full max-w-md space-y-4 border border-white/70 bg-[#f6f1e8]/92 p-6 text-[#241f1c] backdrop-blur-md">
        <p className="text-xs tracking-[0.2em] text-[#5c564f] uppercase">Coming soon</p>
        <h1 className="font-heading text-4xl">Uskoro</h1>
        <p className="text-sm leading-6 text-[#4e4842]">Sajt je u pripremi. Za ulaz unesite šifru.</p>
        <div className="space-y-2">
          <Label htmlFor="sifra">Šifra</Label>
          <Input
            id="sifra"
            className="h-11 bg-white/80"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        {error ? <p className="text-sm text-[#8f3d32]">{error}</p> : null}
        <Button className="h-11 rounded-full px-5" type="submit" disabled={pending}>
          {pending ? "Provera…" : "Uđi"}
        </Button>
      </form>
    </main>
  );
}
