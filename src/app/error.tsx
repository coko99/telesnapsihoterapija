"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="font-heading text-5xl">Stranica trenutno nije dostupna.</h1>
      <button className="mt-6 h-11 rounded-full bg-[#2f4a38] px-5 text-[#f7f4ee]" onClick={reset} type="button">
        Pokušajte ponovo
      </button>
    </main>
  );
}
