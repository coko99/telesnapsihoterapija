"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeNextPath } from "@/lib/safe-path";

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="p-8">Učitavanje…</p>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error || "Prijava nije uspela.");
      return;
    }
    window.location.href = safeNextPath(params.get("next"));
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <form className="glass w-full space-y-4 rounded-3xl p-6" onSubmit={onSubmit}>
        <h1 className="font-heading text-4xl">Administracija</h1>
        <p className="text-sm leading-6 text-[#5c564f]">Pristup je samo za osobu koja uređuje sajt.</p>
        <div className="space-y-2">
          <Label htmlFor="lozinka">Lozinka</Label>
          <Input id="lozinka" className="h-11 bg-white/80" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        {error ? <p className="text-sm text-[#8f3d32]">{error}</p> : null}
        <Button className="h-11 rounded-full px-5" type="submit" disabled={pending}>
          {pending ? "Prijava…" : "Prijavite se"}
        </Button>
      </form>
    </main>
  );
}
