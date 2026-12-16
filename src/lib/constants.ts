export const SITE_DEFAULTS = {
  siteName: "BurrPick",
  tagline: "Independent Coffee & Espresso Gear Reviews",
  defaultUrl: "https://burrpick.com",
  defaultMediaUrl: "https://media.burrpick.com",
  defaultAuthor: "BurrPick Editorial",
  defaultDisclosure: "As an Amazon Associate I earn from qualifying purchases.",
} as const;

/**
 * Post types. `buying_guide` is the guide type and `info` is the informative
 * type; both keep their original stored values so writer/API payloads stay
 * stable. `troubleshooting` covers fix-it content (grinder clogs, static,
 * inconsistent shots, machine pairing problems).
 */
export const POST_TYPES = [
  "roundup",
  "review",
  "comparison",
  "buying_guide",
  "howto",
  "troubleshooting",
  "info",
  "qa",
] as const;

export type PostType = (typeof POST_TYPES)[number];

export const POST_TYPE_LABELS: Record<PostType, string> = {
  roundup: "Best / Roundup",
  review: "Review",
  comparison: "Comparison",
  buying_guide: "Guide",
  howto: "How-To",
  troubleshooting: "Troubleshooting",
  info: "Informative",
  qa: "Q&A",
};

export const ROUTE_PREFIXES = [
  "best",
  "reviews",
  "compare",
  "how-to",
  "guides",
  "troubleshooting",
] as const;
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

export interface DefaultCategory {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

/**
 * Canonical BurrPick taxonomy (coffee grinders first). The seed script inserts
 * these into D1; the public layout/homepage also use them as a pre-seed
 * fallback so nav and browse sections render before the first seed runs.
 * Category pages themselves require the seeded rows.
 */
export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: "Coffee Grinders", slug: "coffee-grinders", sortOrder: 1,
    description: "Coffee grinder reviews, comparisons, and buying guides — burr size and type, retention, grind range, and espresso suitability explained without hype." },
  { name: "Coffee Guides", slug: "coffee-guides", sortOrder: 2,
    description: "Coffee guides and explainers: burr types, single-dose vs. hopper workflows, grind settings, and how to pair a grinder with your brew method." },
  { name: "Buying Guide", slug: "buying-guide", sortOrder: 3,
    description: "Coffee and espresso buying guides that translate specs — burrs, retention, dose type, and portafilter fit — into the right pick for your setup." },
  { name: "How To", slug: "how-to", sortOrder: 4,
    description: "How-to coffee guides: dialling in espresso, reducing static and clumping, cleaning burrs, and getting consistent doses shot after shot." },
  { name: "Product Review", slug: "product-review", sortOrder: 5,
    description: "Single-product coffee gear reviews built on verified manufacturer specs and owner-review patterns — no fake hands-on testing claims." },
  { name: "Product Roundup", slug: "product-roundup", sortOrder: 6,
    description: "Best-of coffee grinder and espresso gear roundups, ranked by verified specs, brew-method fit, and clear best-for labels." },
  { name: "Top Products", slug: "top-products", sortOrder: 7,
    description: "Our top coffee and espresso product picks across categories, chosen on burr specs, retention, grind range, and machine pairing." },
  { name: "Kitchen", slug: "kitchen", sortOrder: 8,
    description: "Kitchen coffee gear that earns its counter space: grinders, kettles, frothers, and accessories sized for real home setups." },
  { name: "Espresso Machines", slug: "espresso-machines", sortOrder: 9,
    description: "Espresso machine reviews and pairing guides — 54mm vs. 58mm portafilters, pressurized baskets, and which grinders can actually dial in for them." },
  { name: "Kettles", slug: "kettles", sortOrder: 10,
    description: "Gooseneck and temperature-control kettles for pour over and tea: capacity, pour control, hold settings, and counter footprint." },
  { name: "Milk Frothers", slug: "milk-frothers", sortOrder: 11,
    description: "Milk frothers and steam alternatives for lattes and cappuccinos: capacity, foam texture claims, cleaning effort, and noise." },
  { name: "Accessories", slug: "accessories", sortOrder: 12,
    description: "Coffee accessories that matter: dosing funnels, WDT tools, tampers, scales, and replacement burrs — what to buy and what to skip." },
];

/** Burr types used by the coffee grinder product model. */
export const BURR_TYPES = ["flat", "conical"] as const;
export type BurrType = (typeof BURR_TYPES)[number];

export const DOSE_TYPES = ["single-dose", "hopper", "both", "hand"] as const;
export type DoseType = (typeof DOSE_TYPES)[number];

export const BREW_METHODS = [
  "espresso",
  "pour-over",
  "french-press",
  "moka",
  "cold-brew",
  "turkish",
] as const;
export type BrewMethod = (typeof BREW_METHODS)[number];

export const PORTAFILTER_SIZES = [
  "54mm",
  "58mm",
  "51mm",
  "pressurized",
  "none",
] as const;
export type PortafilterSize = (typeof PORTAFILTER_SIZES)[number];
