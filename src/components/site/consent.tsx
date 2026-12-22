"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/content/types";

type Choice = "accepted" | "rejected";

type ConsentValue = {
  choice: Choice | null;
  embedsAllowed: boolean;
  needed: boolean;
  setOpen: (open: boolean) => void;
};

const ConsentContext = createContext<ConsentValue | null>(null);
const STORAGE_KEY = "tp-consent";
const listeners = new Set<() => void>();
let storedChoice: Choice | null = null;

function readChoice(): Choice | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "accepted" || stored === "rejected" ? stored : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getChoiceSnapshot() {
  const next = readChoice();
  if (next !== storedChoice) storedChoice = next;
  return storedChoice;
}

function writeChoice(choice: Choice) {
  window.localStorage.setItem(STORAGE_KEY, choice);
  storedChoice = choice;
  listeners.forEach((listener) => listener());
}

export function useConsent() {
  const value = useContext(ConsentContext);
  if (!value) {
    return { choice: null, embedsAllowed: false, needed: false, setOpen: () => undefined };
  }
  return value;
}

export function ConsentProvider({
  locale,
  needed,
  analyticsProvider,
  analyticsDomain,
  children,
}: {
  locale: Locale;
  needed: boolean;
  analyticsProvider: "none" | "plausible";
  analyticsDomain: string;
  children: React.ReactNode;
}) {
  const text = copy(locale);
  const choice = useSyncExternalStore(subscribe, getChoiceSnapshot, () => null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const bannerOpen = needed && choice === null;
    document.body.classList.toggle("cookie-banner-open", bannerOpen);
    return () => document.body.classList.remove("cookie-banner-open");
  }, [choice, needed]);

  useEffect(() => {
    if (choice !== "accepted" || analyticsProvider !== "plausible" || !analyticsDomain) return;
    const script = document.createElement("script");
    script.defer = true;
    script.dataset.domain = analyticsDomain;
    script.src = "https://plausible.io/js/script.js";
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [analyticsDomain, analyticsProvider, choice]);

  function save(next: Choice) {
    writeChoice(next);
    setOpen(false);
  }

  const embedsAllowed = needed && choice === "accepted";

  return (
    <ConsentContext.Provider value={{ choice, embedsAllowed, needed, setOpen }}>
      {children}
      {needed && choice === null ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#241f1c]/10 bg-[var(--paper)]/92 px-4 py-2.5 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
          <p className="font-heading text-base text-[#241f1c]">{text.cookiesTitle}</p>
          <p className="mt-0.5 max-w-2xl text-sm leading-5 text-[#4e4842]">{text.cookiesBody}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button className="h-10 rounded-full px-4" onClick={() => save("accepted")}>
              {text.accept}
            </Button>
            <Button className="h-10 rounded-full px-4" variant="outline" onClick={() => save("rejected")}>
              {text.reject}
            </Button>
          </div>
          </div>
        </div>
      ) : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{text.cookiesTitle}</DialogTitle>
            <DialogDescription>{text.cookiesBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => save("rejected")}>
              {text.reject}
            </Button>
            <Button onClick={() => save("accepted")}>{text.accept}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ConsentContext.Provider>
  );
}
