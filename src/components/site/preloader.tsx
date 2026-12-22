"use client";

import { useEffect, useState } from "react";

export function Preloader() {
  const [phase, setPhase] = useState<"show" | "leave" | "gone">("show");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduce ? 160 : 700;
    const fade = reduce ? 0 : 380;
    const start = window.setTimeout(() => setPhase("leave"), wait);
    const end = window.setTimeout(() => setPhase("gone"), wait + fade);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-leave={phase === "leave" ? "true" : "false"}
      className="fixed inset-0 z-[90] grid place-items-center bg-[var(--paper)] transition-opacity duration-300 data-[leave=true]:pointer-events-none data-[leave=true]:opacity-0"
    >
      <p className="sr-only">Učitavanje</p>
      <div className="flex flex-col items-center gap-5">
        <div className="relative grid size-24 place-items-center">
          <span className="absolute inset-0 rounded-full border border-[#2f4a38]/15" />
          <span className="absolute inset-1 animate-spin rounded-full border-2 border-transparent border-t-[#2f4a38] border-r-[#b7c7b4] motion-reduce:animate-none" />
          <svg viewBox="0 0 64 64" className="size-14" aria-hidden="true">
            <circle cx="32" cy="30" r="16" fill="#efe6d8" />
            <path d="M32 18.5c2.2 0 3.6 1.7 3.6 3.6S34.2 26 32 26s-3.6-1.8-3.6-3.9 1.4-3.6 3.6-3.6Z" fill="none" stroke="#7a5a42" strokeWidth="1.6" />
            <path d="M24.5 42.5c1.2-6 3.8-9 7.5-9s6.3 3 7.5 9" fill="none" stroke="#7a5a42" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M32 29.2c-2.4 2.2-3.4 4.4-3.2 6.6 1.6-.2 2.6-1.2 3.2-2.6.6 1.4 1.6 2.4 3.2 2.6.2-2.2-.8-4.4-3.2-6.6Z" fill="none" stroke="#7a5a42" strokeWidth="1.4" />
          </svg>
        </div>
        <p className="font-heading text-2xl tracking-tight text-[#241f1c]">Telesna psihoterapija</p>
      </div>
    </div>
  );
}
