import { cacheLife, cacheTag } from "next/cache";

import { readSiteSync } from "./fs";

export async function loadSite() {
  "use cache";
  cacheTag("content");
  cacheLife("max");
  return readSiteSync();
}
