import { createHash } from "node:crypto";

import { safeNextPath } from "./safe-path";

export { safeNextPath };

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return createHash("sha256").update(forwarded || "local").digest("hex").slice(0, 20);
}

