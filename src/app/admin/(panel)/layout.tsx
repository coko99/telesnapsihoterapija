import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SESSION_COOKIE, verifySession } from "@/lib/auth/token";

export const metadata = {
  title: "Administracija",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8">Učitavanje…</p>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  if (!(await verifySession(jar.get(SESSION_COOKIE)?.value))) redirect("/admin/prijava");
  return (
    <div className="mx-auto grid min-h-screen max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
      <nav className="glass h-fit rounded-3xl p-4 text-sm">
        <p className="font-heading text-2xl">Administracija</p>
        <ul className="mt-4 space-y-1">
          {[
            ["/admin", "Pregled"],
            ["/admin/stranice", "Stranice"],
            ["/admin/navigacija", "Meni"],
            ["/admin/podesavanja", "Podešavanja"],
            ["/admin/mediji", "Mediji"],
          ].map(([href, label]) => (
            <li key={href}>
              <a className="block rounded-2xl px-3 py-2 hover:bg-white/70" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <Link className="mt-4 block px-3 text-[#2f4a38] underline" href="/">
          Javni sajt
        </Link>
        <form action="/api/admin/logout" method="post">
          <button className="mt-3 px-3 text-left text-sm underline" type="submit">
            Odjava
          </button>
        </form>
      </nav>
      <div>{children}</div>
    </div>
  );
}
