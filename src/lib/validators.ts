import { z } from "zod";
import {
  AFFILIATE_MODES,
  BREW_METHODS,
  PORTAFILTER_SIZES,
  DOSE_TYPES,
  BURR_TYPES,
  POST_STATUSES,
  POST_TYPES,
} from "./constants";

/**
 * SECURITY (BUG-003): Zod's `z.string().url()` accepts ANY scheme including
 * `javascript:`, `data:`, and `file:` — which enables stored XSS and SSRF.
 * This helper restricts URLs to http/https only.
 */
export const httpUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "URL must use the http or https scheme.",
  });

/**
 * SECURITY (BUG-004): Internal path must be a single-slash path.
 * Rejects protocol-relative (`//evil.com`) and backslash (`/\evil.com`) tricks
 * that browsers normalize into cross-origin redirects.
 */
export const internalPathSchema = z
  .string()
  .trim()
  .min(2)
  .max(300)
  .startsWith("/")
  .refine((value) => !value.startsWith("//") && !value.startsWith("/\\"), {
    message: "Path must be an internal single-slash path (no // or /\\).",
  });

const asinSchema = z
  .string()
  .regex(/^[A-Z0-9]{10}$/i, "ASIN must be 10 alphanumeric characters");

/**
 * Coffee/espresso product embedded in a post. `rating`/`editorialScore` is
 * BurrPick's own editorial score — never an Amazon star rating — and there
 * is deliberately no price field (Associates rules without Creators API).
 */
export const productItemSchema = z.object({
  asin: asinSchema,
  asinUk: asinSchema.optional().nullable(),
  asinCa: asinSchema.optional().nullable(),
  name: z.string().min(1).max(300),
  brand: z.string().max(120).optional().nullable(),
  model: z.string().max(120).optional().nullable(),
  badge: z.string().max(80).optional().nullable(),
  rating: z.number().min(1).max(5).optional().nullable(),
  editorialScore: z.number().min(1).max(5).optional().nullable(),
  imageUrl: httpUrlSchema.optional().nullable(),
  imageAlt: z.string().max(250).optional().nullable(),
  affiliateUrl: httpUrlSchema.optional().nullable(),
  burrSizeMm: z.number().int().min(0).max(200).optional().nullable(),
  burrType: z.enum(BURR_TYPES).optional().nullable(),
  retention: z.string().max(200).optional().nullable(),
  doseType: z.enum(DOSE_TYPES).optional().nullable(),
  brewMethods: z.array(z.enum(BREW_METHODS)).optional().default([]),
  grindSettings: z.number().int().min(0).max(1000).optional().nullable(),
  hopperCapacityG: z.number().int().min(0).max(10000).optional().nullable(),
  groundsBinG: z.number().int().min(0).max(10000).optional().nullable(),
  heightCm: z.number().min(0).max(200).optional().nullable(),
  noiseDb: z.number().int().min(0).max(120).optional().nullable(),
  portafilterSizes: z.array(z.enum(PORTAFILTER_SIZES)).optional().default([]),
  espressoSuitability: z.string().max(200).optional().nullable(),
  burrMaterial: z.string().max(200).optional().nullable(),
  bestFor: z.string().max(200).optional().nullable(),
  keyFeatures: z.array(z.string().min(1).max(300)).max(12).optional().default([]),
  whyRecommend: z.string().max(1000).optional().nullable(),
  pros: z.array(z.string().min(1)).optional().default([]),
  cons: z.array(z.string().min(1)).optional().default([]),
  specs: z.record(z.string(), z.string()).optional().default({}),
});

export const faqItemSchema = z.object({
  question: z.string().min(3).max(500),
  answer: z.string().min(3).max(4000),
});

export const howToStepSchema = z.object({
  name: z.string().min(1).max(200),
  text: z.string().min(1).max(2000),
});

export const createPostInputSchema = z.object({
  title: z.string().min(5).max(300),
  slug: z.string().max(220).optional(),
  postType: z.enum(POST_TYPES),
  contentHtml: z.string().min(10),
  excerpt: z.string().max(600).optional().nullable(),
  categories: z.array(z.string().min(1).max(100)).optional().default([]),
  // Admin editor submits exact category IDs (names are not unique — e.g.
  // duplicate "Guides"). No .default(): update schema is .partial() and a
  // default would wipe category links on PATCHes that omit it.
  categoryIds: z.array(z.number().int().positive()).max(50).optional(),
  featuredImageUrl: httpUrlSchema.optional().nullable(),
  featuredImageAlt: z.string().max(250).optional().nullable(),
  youtubeVideoId: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{6,20}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  seoTitle: z.string().max(120).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  focusKeyword: z.string().max(120).optional().nullable(),
  canonicalUrl: httpUrlSchema.optional().nullable(),
  // No .default(): update schema is .partial() and defaults would clear it on PATCH.
  noindex: z.boolean().optional(),
  ogImageUrl: httpUrlSchema.optional().nullable(),
  status: z.enum(POST_STATUSES).default("draft"),
  publishedAt: z.number().int().positive().optional().nullable(),
  rating: z.number().min(1).max(5).optional().nullable(),
  verdictSummary: z.string().max(1500).optional().nullable(),
  authorName: z.string().max(120).optional().nullable(),
  products: z.array(productItemSchema).optional().default([]),
  faqs: z.array(faqItemSchema).optional().default([]),
  howToSteps: z.array(howToStepSchema).max(30).optional().default([]),
});

// .partial() keeps .default()s, which would wipe products/faqs/categories/
// howToSteps and reset status on PATCHes that omit them — override those.
export const updatePostInputSchema = createPostInputSchema.partial().extend({
  categories: z.array(z.string().min(1).max(100)).optional(),
  status: z.enum(POST_STATUSES).optional(),
  products: z.array(productItemSchema).optional(),
  faqs: z.array(faqItemSchema).optional(),
  howToSteps: z.array(howToStepSchema).max(30).optional(),
});

export const createCategoryInputSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().max(120).optional(),
  description: z.string().max(500).optional().nullable(),
  seoTitle: z.string().max(120).optional().nullable(),
  seoDescription: z.string().max(300).optional().nullable(),
  parentId: z.number().int().positive().optional().nullable(),
  sortOrder: z.number().int().optional().default(0),
});

export const adminLoginInputSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(8).max(200),
});

export const changePasswordInputSchema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(200),
    confirmPassword: z.string().min(1).max(200),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmPassword"],
  });

export const affiliateToggleInputSchema = z.object({
  mode: z.enum(AFFILIATE_MODES),
  confirm: z.enum(["DISABLE", "ENABLE"]),
});

export const bulkTagReplaceInputSchema = z.object({
  oldTag: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  newTag: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  confirm: z.boolean().optional().default(false),
});

export const trackClickInputSchema = z.object({
  postId: z.number().int().positive().optional().nullable(),
  asin: z.string().max(20).optional().nullable(),
  placement: z.enum(["verdict", "inline", "table", "sticky", "final"]).default("inline"),
});
