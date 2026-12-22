export type Locale = "sr" | "en";

export type PageStatus = "draft" | "published";

export type Template =
  | "home"
  | "article"
  | "index"
  | "therapist"
  | "contact"
  | "legal";

export type BlockSlot = "hero-text" | "hero-image" | "hero-button" | "body";

type BlockBase = {
  id: string;
  hidden?: boolean;
  slot?: BlockSlot;
};

export type HeadingBlock = BlockBase & {
  type: "heading";
  level: 2 | 3;
  text: string;
};

export type TextBlock = BlockBase & {
  type: "text";
  markdown: string;
};

export type ImageBlock = BlockBase & {
  type: "image";
  src: string;
  alt: string;
  caption?: string;
};

export type GalleryBlock = BlockBase & {
  type: "gallery";
  images: { src: string; alt: string }[];
};

export type VideoBlock = BlockBase & {
  type: "video";
  url: string;
  title: string;
};

export type ButtonBlock = BlockBase & {
  type: "button";
  label: string;
  href: string;
};

export type Block =
  | HeadingBlock
  | TextBlock
  | ImageBlock
  | GalleryBlock
  | VideoBlock
  | ButtonBlock;

export type Page = {
  id: string;
  locale: Locale;
  slug: string;
  title: string;
  status: PageStatus;
  template: Template;
  translationKey: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  blocks: Block[];
  updatedAt: string;
};

export type NavItem = {
  id: string;
  label: string;
  pageId: string | null;
  href: string | null;
  children: NavItem[];
};

export type Navigation = {
  sr: NavItem[];
  en: NavItem[];
};

export type Partner = {
  id: string;
  name: string;
  logo: string;
  href: string;
};

export type CardLogo = {
  id: string;
  name: string;
  logo: string;
};

export type TherapistProfile = {
  name: string;
  portrait: string;
  portraitAlt: string;
  bio: string;
  education: string;
  qualifications: string;
  experience: string;
  memberships: string;
};

export type Settings = {
  siteName: string;
  logo: string;
  logoAlt: string;
  phone: string;
  email: string;
  locationLabel: string;
  landmarkLabel: string;
  landmarkLat: number;
  landmarkLng: number;
  mapLink: string;
  instagram: string;
  facebook: string;
  footerNote: string;
  partners: Partner[];
  cardLogos: CardLogo[];
  therapist: TherapistProfile;
  privacyNotice: string;
  privacyNoticeApproved: boolean;
  integrations: {
    mapEmbed: boolean;
    analyticsProvider: "none" | "plausible";
    analyticsDomain: string;
  };
  channels: {
    whatsapp: boolean;
    viber: boolean;
  };
};

export type MediaItem = {
  id: string;
  filename: string;
  alt: string;
  uploadedAt: string;
};

export type Site = {
  settings: Settings;
  navigation: Navigation;
  media: MediaItem[];
  pages: Page[];
};

export type SaveResult =
  | { ok: true; mode: "files" | "github"; message: string; sha?: string }
  | { ok: false; error: string };
