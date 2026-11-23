"use client";

import { useCallback, useEffect, useState } from "react";

import type { Site } from "@/lib/content/types";

export type SystemInfo = {
  mail: "resend" | "mock" | "unconfigured";
  storage: "files" | "github";
  deployHook: boolean;
};

export type AdminSite = Site & { system: SystemInfo };

export function useSite() {
  const [site, setSite] = useState<AdminSite | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/site");
      const data = (await response.json()) as AdminSite & { error?: string };
      if (!response.ok) throw new Error(data.error || "Učitavanje nije uspelo.");
      setSite(data);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Učitavanje nije uspelo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void reload();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  return { site, error, loading, reload, setSite };
}

export async function sendJson(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; message?: string };
  if (!response.ok) throw new Error(data.error || "Zahtev nije uspeo.");
  return data;
}
