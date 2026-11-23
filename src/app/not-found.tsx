import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="font-heading text-5xl">Stranica nije pronađena.</h1>
      <p className="mt-4 leading-7 text-[#5c564f]">Adresa ne vodi ni na jednu objavljenu stranicu.</p>
      <Link className="mt-6 inline-flex h-11 items-center rounded-full bg-[#2f4a38] px-5 text-[#f7f4ee]" href="/">
        Nazad na početnu
      </Link>
    </main>
  );
}
