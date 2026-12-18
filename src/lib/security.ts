import { createHash } from "node:crypto";

import { safeNextPath } from "./safe-path";

export { safeNextPath };

export function allowsWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (!site) return true;
  return site === "same-origin" || site === "none";
}

// The caller can put a fresh address in X-Forwarded-For on every try, so the
// limit is one shared bucket rather than a key taken from that header.
export function clientKey(_request: Request): string {
  return createHash("sha256").update("shared").digest("hex").slice(0, 20);
}

