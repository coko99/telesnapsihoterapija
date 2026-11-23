import type { MetadataRoute } from "next";

import { readSiteSync } from "@/lib/content/fs";
import { publicPath, siteUrl } from "@/lib/content/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return readSiteSync()
    .pages.filter((page) => page.status === "published")
    .map((page) => ({
      url: `${base}${publicPath(page)}`,
      lastModified: page.updatedAt,
    }));
}
