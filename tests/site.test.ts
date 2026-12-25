import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

import { allowHit } from "../src/lib/contact/rate-limit.ts";
import { signIssuedAt, tokenValid } from "../src/lib/contact/token.ts";
import { validateContact } from "../src/lib/contact/validate.ts";
import { sendInquiry } from "../src/lib/contact/mail.ts";
import { publicNavigation } from "../src/lib/content/nav.ts";
import { findPublished, safeHref, slugify } from "../src/lib/content/paths.ts";
import { mediaSchema, navigationSchema, pageSchema, settingsSchema } from "../src/lib/content/schema.ts";
import { commitToGithub } from "../src/lib/content/github.ts";
import type { NavItem } from "../src/lib/content/types.ts";

const pages = readdirSync("content/pages")
  .filter((name) => name.endsWith(".json"))
  .map((name) => pageSchema.parse(JSON.parse(readFileSync(`content/pages/${name}`, "utf8"))));

test("seeded content matches the schema", () => {
  settingsSchema.parse(JSON.parse(readFileSync("content/settings.json", "utf8")));
  navigationSchema.parse(JSON.parse(readFileSync("content/navigation.json", "utf8")));
  mediaSchema.parse(JSON.parse(readFileSync("content/media.json", "utf8")));
  assert.equal(pages.length, 28);
  assert.ok(pages.some((page) => page.translationKey === "privacy" && page.status === "draft"));
});

test("public navigation hides drafts and missing pages", () => {
  const navigation = navigationSchema.parse(JSON.parse(readFileSync("content/navigation.json", "utf8")));
  const visible = publicNavigation(navigation.sr, pages);
  const therapy = visible.find((item) => item.pageId === "sr-therapy");
  assert.equal(therapy?.children.length, 0);
  assert.equal(visible.some((item) => item.pageId === "sr-history"), false);
  assert.equal(findPublished(pages, "sr", ["politika-privatnosti"]), null);
  const withDraft: NavItem[] = [
    { id: "nav-a", label: "Skriveno", pageId: "sr-privacy", href: null, children: [] },
    { id: "nav-b", label: "Nema", pageId: "nema-stranice", href: null, children: [] },
  ];
  assert.deepEqual(publicNavigation(withDraft, pages), []);
});

test("contact validation keeps field errors and accepts a valid inquiry", () => {
  const invalid = validateContact({ name: "A", email: "ne", phone: "12", message: "" }, "sr");
  assert.equal(invalid.ok, false);
  if (!invalid.ok) {
    assert.match(invalid.fields.name, /ime/i);
    assert.match(invalid.fields.email, /e-poštu/i);
  }
  const valid = validateContact(
    { name: "Ana Anić", email: "ana@example.com", phone: "", message: "Molim termin sledeće nedelje." },
    "sr",
  );
  assert.equal(valid.ok, true);
});

test("form token rejects fast and expired submissions", () => {
  const secret = "test-secret-value";
  const now = 1_700_000_000_000;
  const signature = signIssuedAt(now - 500, secret);
  assert.equal(tokenValid(now - 500, signature, secret, now), false);
  assert.equal(tokenValid(now - 2_000, signIssuedAt(now - 2_000, secret), secret, now), true);
  assert.equal(tokenValid(now - 2_000, "0".repeat(64), secret, now), false);
});

test("rate limit blocks the sixth attempt", () => {
  const store = new Map<string, number[]>();
  for (let index = 0; index < 5; index += 1) assert.equal(allowHit(store, "key", 5, 1000, 10), true);
  assert.equal(allowHit(store, "key", 5, 1000, 10), false);
  assert.equal(allowHit(store, "key", 5, 1000, 2_000), true);
});

test("slug and links stay safe", () => {
  assert.equal(slugify("Šta je telesna psihoterapija?"), "sta-je-telesna-psihoterapija");
  assert.equal(safeHref("/kontakt"), "/kontakt");
  assert.equal(safeHref("javascript:alert(1)"), null);
  assert.equal(safeHref("https://www.instagram.com/tiana_body_soul_mind/"), "https://www.instagram.com/tiana_body_soul_mind/");
});

test("mail mock does not log the inquiry and failure stays an error", async () => {
  const logs: string[] = [];
  const original = console.log;
  console.log = (...parts: unknown[]) => {
    logs.push(parts.map(String).join(" "));
  };
  process.env.EMAIL_DELIVERY = "mock";
  delete process.env.RESEND_API_KEY;
  const sent = await sendInquiry(
    { name: "Ana", email: "ana@example.com", phone: "", message: "tajna poruka" },
    "sr",
  );
  console.log = original;
  assert.equal(sent.ok, true);
  assert.equal(logs.some((line) => line.includes("tajna poruka")), false);

  process.env.EMAIL_DELIVERY = "fail";
  const failed = await sendInquiry(
    { name: "Ana", email: "ana@example.com", phone: "", message: "tajna poruka" },
    "sr",
  );
  assert.equal(failed.ok, false);
  delete process.env.EMAIL_DELIVERY;
});

test("github publish builds one commit and can delete a file", async () => {
  process.env.GITHUB_TOKEN = "token";
  process.env.GITHUB_REPO = "studio/sajt";
  process.env.GITHUB_BRANCH = "main";
  const calls: string[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    calls.push(`${init?.method ?? "GET"} ${url}`);
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    if (url.endsWith("/git/ref/heads/main")) return json({ object: { sha: "commit-1" } });
    if (url.endsWith("/git/commits/commit-1")) return json({ tree: { sha: "tree-1" } });
    if (url.endsWith("/git/blobs")) return json({ sha: "blob-1" });
    if (url.endsWith("/git/trees")) {
      assert.equal(body.base_tree, "tree-1");
      assert.equal(body.tree[1].sha, null);
      assert.equal(body.tree[1].path, "content/pages/stara.json");
      return json({ sha: "tree-2" });
    }
    if (url.endsWith("/git/commits")) return json({ sha: "commit-2" });
    if (url.endsWith("/git/refs/heads/main")) return json({ ok: true });
    throw new Error(url);
  };
  const sha = await commitToGithub(
    [{ path: "content/pages/nova.json", content: "{}", encoding: "utf-8" }],
    ["content/pages/stara.json"],
    "Objava",
    fetchImpl,
  );
  assert.equal(sha, "commit-2");
  assert.equal(calls.length, 6);
  delete process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_REPO;
});

function json(data: unknown) {
  return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
}
