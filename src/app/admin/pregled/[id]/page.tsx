import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { PageView } from "@/components/site/page-view";
import { PublicShell } from "@/components/site/shell";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/token";
import { publicNavigation } from "@/lib/content/nav";
import { loadEditable } from "@/lib/content/service";

export const metadata = { robots: { index: false, follow: false } };

export default function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-8">Učitavanje pregleda…</p>}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!(await verifySession(jar.get(SESSION_COOKIE)?.value))) redirect("/admin/prijava");
  const { id } = await params;
  const site = await loadEditable();
  const page = site.pages.find((item) => item.id === id);
  if (!page) notFound();
  const nav = publicNavigation(site.navigation[page.locale], site.pages);
  return (
    <PublicShell locale={page.locale} page={page} site={site} nav={nav}>
      <PageView page={page} site={site} nav={nav} preview />
    </PublicShell>
  );
}
