import type { NextRequest } from "next/server";

import { SESSION_COOKIE, verifySession } from "@/lib/auth/token";
import { mediaIsReferenced, readSiteSync } from "@/lib/content/fs";
import { readMediaForRequest } from "@/lib/content/service";

const types: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(request: NextRequest, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return new Response(null, { status: 404 });
  const site = readSiteSync();
  const admin = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!admin && !mediaIsReferenced(site, name)) return new Response(null, { status: 404 });
  const bytes = await readMediaForRequest(name);
  if (!bytes) return new Response(null, { status: 404 });
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": types[extension] ?? "application/octet-stream",
      "Cache-Control": admin ? "private, max-age=60" : "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
