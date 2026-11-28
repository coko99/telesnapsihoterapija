"use client";

import { useConsent } from "@/components/site/consent";

export function PlaceLabel({ children }: { children: React.ReactNode }) {
  const { choice } = useConsent();
  const lifted = choice === null;
  return (
    <p
      className={`glass absolute right-3 rounded-full px-4 py-2 text-sm text-[#241f1c] sm:right-6 ${lifted ? "bottom-3 lg:bottom-52" : "bottom-3 sm:bottom-6"}`}
    >
      {children}
    </p>
  );
}
