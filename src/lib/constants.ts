export const SITE_DEFAULTS = {
  siteName: "BurrPick",
  tagline: "Independent Coffee & Espresso Gear Reviews",
  defaultUrl: "https://burrpick.com",
  defaultMediaUrl: "https://media.burrpick.com",
  defaultAuthor: "BurrPick Editorial",
  defaultDisclosure: "As an Amazon Associate I earn from qualifying purchases.",
} as const;

export const POST_TYPES = [
  "roundup",
  "review",
  "comparison",
  "buying_guide",
  "howto",
  "info",
  "qa",
] as const;

export type PostType = (typeof POST_TYPES)[number];

export const ROUTE_PREFIXES = ["best", "reviews", "compare", "how-to", "guides"] as const;
export type RoutePrefix = (typeof ROUTE_PREFIXES)[number];

export const POST_STATUSES = ["draft", "scheduled", "published", "archived"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export const AFFILIATE_MODES = ["active", "disabled"] as const;
export type AffiliateMode = (typeof AFFILIATE_MODES)[number];

export const ALLOWED_IMAGE_MIMES = [
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Cloudflare Workers Web Crypto enforces a hard platform ceiling of 100,000 PBKDF2 iterations.
 * Requesting > 100,000 throws NotSupportedError in production workerd.
 */
export const MAX_PBKDF2_ITERATIONS = 100_000;
export const SESSION_COOKIE_NAME = "bp_admin_session";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

