import { randomUUID } from "node:crypto";

import { revalidateTag } from "next/cache";

import {
  deleteMediaBytes,
  deletePageFile,
  readMediaBytes,
  readSiteSync,
  writeJson,
  writeMediaBytes,
} from "./fs";
import { commitToGithub, githubConfigured, listPagePaths, readRepoText } from "./github";
import { stripPageFromNav } from "./nav";
import { slugify } from "./paths";
import {
  createPageSchema,
  mediaSchema,
  navigationSchema,
  pageSchema,
  settingsSchema,
} from "./schema";
import type { MediaItem, Navigation, Page, SaveResult, Settings, Site } from "./types";

const savedFiles =
  "Izmena je sačuvana u fajlovima. Javni sajt je osvežen. Na Vercelu se ista objava šalje u Git repozitorijum i pokreće novi build.";
const savedGithub =
  "Izmena je sačuvana u repozitorijumu. Vercel pokreće novi build, pa će javni sajt prikazati promenu kada build završi.";

function newId(prefix: string) {
  return `${prefix}-${randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

async function readGithubSite(): Promise<Site> {
  const [settingsText, navigationText, mediaText, pagePaths] = await Promise.all([
    readRepoText("content/settings.json"),
    readRepoText("content/navigation.json"),
    readRepoText("content/media.json"),
    listPagePaths(),
  ]);
  const pageTexts = await Promise.all(pagePaths.map((item) => readRepoText(item)));
  return {
    settings: settingsSchema.parse(JSON.parse(settingsText ?? "{}")),
    navigation: navigationSchema.parse(JSON.parse(navigationText ?? "{}")),
    media: mediaSchema.parse(JSON.parse(mediaText ?? "[]")),
    pages: pageTexts
      .filter((item): item is string => Boolean(item))
      .map((item) => pageSchema.parse(JSON.parse(item))),
  };
}

export async function loadEditable(): Promise<Site> {
  if (githubConfigured()) return readGithubSite();
  return readSiteSync();
}

async function persist(
  files: { path: string; text?: string; base64?: string }[],
  deletions: string[],
  message: string,
): Promise<SaveResult> {
  try {
    if (githubConfigured()) {
      const sha = await commitToGithub(
        files.map((file) => ({
          path: file.path,
          content: file.base64 ?? file.text ?? "",
          encoding: file.base64 ? "base64" : "utf-8",
        })),
        deletions,
        message,
      );
      return { ok: true, mode: "github", message: savedGithub, sha };
    }

    for (const file of files) {
      const rel = file.path.replace(/^content\//, "");
      if (file.base64) writeMediaBytes(rel.replace(/^media\//, ""), Buffer.from(file.base64, "base64"));
      else if (file.text !== undefined) writeJson(rel, JSON.parse(file.text));
    }
    for (const deletion of deletions) {
      const rel = deletion.replace(/^content\//, "");
      if (rel.startsWith("pages/")) deletePageFile(rel.slice("pages/".length, -".json".length));
      if (rel.startsWith("media/")) deleteMediaBytes(rel.slice("media/".length));
    }
    revalidateTag("content", { expire: 0 });
    return { ok: true, mode: "files", message: savedFiles };
  } catch {
    return { ok: false, error: "Čuvanje nije uspelo. Proverite vezu sa repozitorijumom i pokušajte ponovo." };
  }
}

function jsonFile(path: string, data: unknown) {
  return { path, text: `${JSON.stringify(data, null, 2)}\n` };
}

function duplicateSlug(pages: Page[], page: Page) {
  return pages.some(
    (item) => item.id !== page.id && item.locale === page.locale && item.slug === page.slug,
  );
}

export async function savePage(input: unknown): Promise<SaveResult> {
  const page = pageSchema.parse({
    ...(input as object),
    updatedAt: new Date().toISOString(),
  });
  const site = await loadEditable();
  if (duplicateSlug(site.pages, page)) {
    return { ok: false, error: "Već postoji stranica sa istom adresom na ovom jeziku." };
  }
  return persist([jsonFile(`content/pages/${page.id}.json`, page)], [], `Sačuvana stranica: ${page.title}`);
}

export async function createPage(input: unknown): Promise<SaveResult & { page?: Page }> {
  const data = createPageSchema.parse(input);
  const page: Page = pageSchema.parse({
    id: newId("stranica"),
    locale: data.locale,
    slug: data.slug,
    title: data.title,
    status: "draft",
    template: data.template,
    translationKey: data.translationKey || slugify(data.title) || newId("tekst"),
    seoTitle: data.title,
    seoDescription: "",
    ogImage: "",
    blocks: [
      {
        id: newId("blok"),
        type: "heading",
        level: 2,
        text: data.title,
        slot: "body",
      },
      {
        id: newId("blok"),
        type: "text",
        markdown: "",
        slot: "body",
      },
    ],
    updatedAt: new Date().toISOString(),
  });
  const site = await loadEditable();
  if (duplicateSlug(site.pages, page)) {
    return { ok: false, error: "Već postoji stranica sa istom adresom na ovom jeziku." };
  }
  const result = await persist(
    [jsonFile(`content/pages/${page.id}.json`, page)],
    [],
    `Nova stranica: ${page.title}`,
  );
  return result.ok ? { ...result, page } : result;
}

export async function removePage(id: string): Promise<SaveResult> {
  if (!/^[a-z0-9-]+$/.test(id)) return { ok: false, error: "Stranica nije pronađena." };
  const site = await loadEditable();
  if (!site.pages.some((page) => page.id === id)) {
    return { ok: false, error: "Stranica nije pronađena." };
  }
  const navigation: Navigation = {
    sr: stripPageFromNav(site.navigation.sr, id),
    en: stripPageFromNav(site.navigation.en, id),
  };
  return persist(
    [jsonFile("content/navigation.json", navigation)],
    [`content/pages/${id}.json`],
    "Obrisana stranica",
  );
}

export async function saveNavigation(input: unknown): Promise<SaveResult> {
  const navigation = navigationSchema.parse(input);
  return persist([jsonFile("content/navigation.json", navigation)], [], "Sačuvana navigacija");
}

export async function saveSettings(input: unknown): Promise<SaveResult> {
  const settings: Settings = settingsSchema.parse(input);
  return persist([jsonFile("content/settings.json", settings)], [], "Sačuvana podešavanja");
}

export function sniffImage(bytes: Buffer): "jpg" | "png" | "webp" | "gif" | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  const head = bytes.subarray(0, 6).toString("ascii");
  if (head === "GIF87a" || head === "GIF89a") return "gif";
  if (
    bytes.length > 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function addMedia(bytes: Buffer, alt: string): Promise<SaveResult & { item?: MediaItem }> {
  if (bytes.length > 5 * 1024 * 1024) {
    return { ok: false, error: "Fajl je veći od 5 MB." };
  }
  const kind = sniffImage(bytes);
  if (!kind) return { ok: false, error: "Dozvoljene su JPG, PNG, WEBP i GIF slike." };
  const item: MediaItem = {
    id: newId("medij"),
    filename: `${newId("slika")}.${kind}`,
    alt: alt.trim().slice(0, 300),
    uploadedAt: new Date().toISOString(),
  };
  const site = await loadEditable();
  const media = mediaSchema.parse([...site.media, item]);
  const result = await persist(
    [
      jsonFile("content/media.json", media),
      { path: `content/media/${item.filename}`, base64: bytes.toString("base64") },
    ],
    [],
    "Dodata slika",
  );
  return result.ok ? { ...result, item } : result;
}

export async function updateMediaAlt(id: string, alt: string): Promise<SaveResult> {
  const site = await loadEditable();
  const media = site.media.map((item) =>
    item.id === id ? { ...item, alt: alt.trim().slice(0, 300) } : item,
  );
  if (!site.media.some((item) => item.id === id)) return { ok: false, error: "Slika nije pronađena." };
  return persist([jsonFile("content/media.json", media)], [], "Izmenjen opis slike");
}

export async function removeMedia(id: string): Promise<SaveResult> {
  const site = await loadEditable();
  const item = site.media.find((entry) => entry.id === id);
  if (!item) return { ok: false, error: "Slika nije pronađena." };
  const media = site.media.filter((entry) => entry.id !== id);
  return persist(
    [jsonFile("content/media.json", media)],
    [`content/media/${item.filename}`],
    "Obrisana slika",
  );
}

export async function readMediaForRequest(filename: string): Promise<Buffer | null> {
  const local = readMediaBytes(filename);
  if (local) return local;
  if (!githubConfigured()) return null;
  const { readRepoBytes } = await import("./github");
  return readRepoBytes(`content/media/${filename}`);
}
