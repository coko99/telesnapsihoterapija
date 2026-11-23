import fs from "node:fs";
import path from "node:path";

import {
  mediaSchema,
  navigationSchema,
  pageSchema,
  settingsSchema,
} from "./schema";
import type { MediaItem, Site } from "./types";

function absContent(...parts: string[]): string {
  const resolved = path.resolve(process.cwd(), "content", ...parts);
  const base = path.resolve(process.cwd(), "content");
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    throw new Error("Putanja sadržaja nije dozvoljena.");
  }
  return resolved;
}

function readJson(...parts: string[]): unknown {
  return JSON.parse(fs.readFileSync(absContent(...parts), "utf8")) as unknown;
}

export function writeJson(rel: string, data: unknown) {
  const full = absContent(...rel.split("/"));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const tmp = `${full}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`);
  fs.renameSync(tmp, full);
}

export function readSiteSync(): Site {
  const pagesDir = absContent("pages");
  const pages = fs
    .readdirSync(pagesDir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => pageSchema.parse(readJson("pages", name)));

  return {
    settings: settingsSchema.parse(readJson("settings.json")),
    navigation: navigationSchema.parse(readJson("navigation.json")),
    media: mediaSchema.parse(readJson("media.json")),
    pages,
  };
}

export function deletePageFile(id: string) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Nepoznat identifikator stranice.");
  const full = absContent("pages", `${id}.json`);
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

export function assertMediaFilename(filename: string) {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes("..")) {
    throw new Error("Ime fajla nije dozvoljeno.");
  }
}

export function readMediaBytes(filename: string): Buffer | null {
  assertMediaFilename(filename);
  const full = absContent("media", filename);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full);
}

export function writeMediaBytes(filename: string, bytes: Buffer) {
  assertMediaFilename(filename);
  const full = absContent("media", filename);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, bytes);
}

export function deleteMediaBytes(filename: string) {
  assertMediaFilename(filename);
  const full = absContent("media", filename);
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

export function mediaIsReferenced(site: Site, filename: string): boolean {
  const needle = `/media/${filename}`;
  const { settings } = site;
  if (
    settings.logo === needle ||
    settings.therapist.portrait === needle ||
    settings.partners.some((item) => item.logo === needle) ||
    settings.cardLogos.some((item) => item.logo === needle)
  ) {
    return true;
  }
  return site.pages.some((page) => {
    if (page.status !== "published") return false;
    if (page.ogImage === needle) return true;
    return page.blocks.some((block) => {
      if (block.hidden) return false;
      if (block.type === "image") return block.src === needle;
      if (block.type === "gallery") return block.images.some((image) => image.src === needle);
      return false;
    });
  });
}

export function findMedia(items: MediaItem[], filename: string): MediaItem | undefined {
  return items.find((item) => item.filename === filename);
}
