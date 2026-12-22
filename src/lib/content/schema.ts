import { z } from "zod";

import { navDepth } from "./nav";
import { mediaSrc, safeHref } from "./paths";
import type { NavItem } from "./types";

const slot = z.enum(["hero-text", "hero-image", "hero-button", "body"]).optional();
const hidden = z.boolean().optional();
const id = z.string().regex(/^[a-z0-9-]+$/);

const mediaPath = z.string().refine(mediaSrc, "Putanja slike mora biti u /media.");

const href = z.string().refine((value) => safeHref(value) !== null, "Link nije bezbedan.");

export const blockSchema = z.discriminatedUnion("type", [
  z.object({
    id,
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string().trim().min(1).max(200),
    hidden,
    slot,
  }),
  z.object({
    id,
    type: z.literal("text"),
    markdown: z.string().max(20000),
    hidden,
    slot,
  }),
  z.object({
    id,
    type: z.literal("image"),
    src: mediaPath,
    alt: z.string().trim().min(1).max(300),
    caption: z.string().max(300).optional(),
    hidden,
    slot,
  }),
  z.object({
    id,
    type: z.literal("gallery"),
    images: z
      .array(z.object({ src: mediaPath, alt: z.string().trim().min(1).max(300) }))
      .max(24),
    hidden,
    slot,
  }),
  z.object({
    id,
    type: z.literal("video"),
    url: z.url().refine((value) => value.startsWith("https://"), "Video link mora biti https."),
    title: z.string().trim().min(1).max(200),
    hidden,
    slot,
  }),
  z.object({
    id,
    type: z.literal("button"),
    label: z.string().trim().min(1).max(80),
    href,
    hidden,
    slot,
  }),
]);

const slug = z
  .string()
  .regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/);

export const pageSchema = z.object({
  id,
  locale: z.enum(["sr", "en"]),
  slug,
  title: z.string().trim().min(1).max(160),
  status: z.enum(["draft", "published"]),
  template: z.enum(["home", "article", "index", "therapist", "contact", "legal"]),
  translationKey: z.string().regex(/^[a-z0-9-]+$/),
  seoTitle: z.string().max(160),
  seoDescription: z.string().max(320),
  ogImage: z.union([z.literal(""), mediaPath]),
  blocks: z.array(blockSchema).max(80),
  updatedAt: z.string().min(4),
});

export const navItemSchema: z.ZodType<NavItem> = z.lazy(() =>
  z.object({
    id,
    label: z.string().trim().min(1).max(80),
    pageId: z.string().regex(/^[a-z0-9-]+$/).nullable(),
    href: z.union([z.string().refine((value) => safeHref(value) !== null), z.null()]),
    children: z.array(navItemSchema),
  }),
);

export const navigationSchema = z
  .object({
    sr: z.array(navItemSchema),
    en: z.array(navItemSchema),
  })
  .superRefine((value, ctx) => {
    if (navDepth(value.sr) > 1 || navDepth(value.en) > 1) {
      ctx.addIssue({
        code: "custom",
        message: "Meni ima najviše jedan nivo podstavki.",
      });
    }
  });

const optionalUrl = z.union([z.literal(""), z.url()]);
const optionalMedia = z.union([z.literal(""), mediaPath]);

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(80),
  logo: optionalMedia,
  logoAlt: z.string().max(200),
  phone: z.string().max(40),
  email: z.email(),
  locationLabel: z.string().trim().min(1).max(80),
  landmarkLabel: z.string().trim().min(1).max(80),
  landmarkLat: z.number().min(-90).max(90),
  landmarkLng: z.number().min(-180).max(180),
  mapLink: z.url(),
  instagram: optionalUrl,
  facebook: optionalUrl,
  footerNote: z.string().max(500),
  partners: z
    .array(
      z.object({
        id,
        name: z.string().trim().min(1).max(80),
        logo: mediaPath,
        href: href,
      }),
    )
    .max(24),
  cardLogos: z
    .array(
      z.object({
        id,
        name: z.string().trim().min(1).max(40),
        logo: mediaPath,
      }),
    )
    .max(12),
  therapist: z.object({
    name: z.string().max(120),
    portrait: optionalMedia,
    portraitAlt: z.string().max(300),
    bio: z.string().max(8000),
    education: z.string().max(4000),
    qualifications: z.string().max(4000),
    experience: z.string().max(4000),
    memberships: z.string().max(4000),
  }),
  privacyNotice: z.string().max(4000),
  privacyNoticeApproved: z.boolean(),
  integrations: z.object({
    mapEmbed: z.boolean(),
    analyticsProvider: z.enum(["none", "plausible"]),
    analyticsDomain: z.string().max(120),
  }),
  channels: z
    .object({
      whatsapp: z.boolean(),
      viber: z.boolean(),
    })
    .default({ whatsapp: false, viber: false }),
});

export const mediaItemSchema = z.object({
  id,
  filename: z.string().regex(/^[a-zA-Z0-9._-]+$/),
  alt: z.string().max(300),
  uploadedAt: z.string().min(4),
});

export const mediaSchema = z.array(mediaItemSchema).max(400);

export const createPageSchema = z.object({
  title: z.string().trim().min(1).max(160),
  locale: z.enum(["sr", "en"]),
  slug,
  template: pageSchema.shape.template,
  translationKey: z.string().regex(/^[a-z0-9-]+$/).optional(),
});
