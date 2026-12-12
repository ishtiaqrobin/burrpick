import { extractFaqsFromHtml, extractYoutubeVideoId } from "./post-processor";

const ASIN_REGEX = /^[A-Z0-9]{10}$/i;

function normalizeStatus(rawStatus: unknown): string | undefined {
  if (typeof rawStatus !== "string") return undefined;
  const s = rawStatus.trim().toLowerCase();
  if (s === "publish" || s === "published") return "published";
  if (s === "schedule" || s === "future" || s === "scheduled") return "scheduled";
  if (s === "archived" || s === "archive") return "archived";
  if (s === "draft" || s === "pending") return "draft";
  return s;
}

function normalizePostType(rawType: unknown): string | undefined {
  if (typeof rawType !== "string") return undefined;
  const t = rawType.trim().toLowerCase().replace(/[\s-]+/g, "_");
  const aliases: Record<string, string> = {
    product_roundup: "roundup",
    product_roundup_by_asin: "roundup",
    listicle: "roundup",
    listicle_by_asin: "roundup",
    product_review: "review",
    comparison_article: "comparison",
    buying_guide_ii: "buying_guide",
    howto_article: "howto",
    how_to: "howto",
    info_article: "info",
    qa_article: "qa",
  };
  return aliases[t] || t;
}

function normalizePublishedAt(rawDate: unknown): number | null | undefined {
  if (rawDate === undefined) return undefined;
  if (rawDate === null || rawDate === "") return null;

  if (typeof rawDate === "number" && Number.isFinite(rawDate)) {
    const secs = rawDate > 1e12 ? Math.floor(rawDate / 1000) : Math.floor(rawDate);
    return secs > 0 ? secs : null;
  }

  if (typeof rawDate === "string") {
    const trimmed = rawDate.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) {
      const num = Number(trimmed);
      const secs = num > 1e12 ? Math.floor(num / 1000) : Math.floor(num);
      return secs > 0 ? secs : null;
    }
    const ms = Date.parse(trimmed);
    if (!Number.isNaN(ms) && ms > 0) {
      return Math.floor(ms / 1000);
    }
  }

  return null;
}

function normalizeOptionalUrl(val: unknown): string | null | undefined {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

function sanitizeIncomingProducts(rawProducts: unknown): unknown[] {
  if (!Array.isArray(rawProducts)) return [];
  const cleaned: unknown[] = [];

  for (const item of rawProducts) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const rawAsin = typeof rec.asin === "string" ? rec.asin.trim().toUpperCase() : "";
    const rawName = typeof rec.name === "string" ? rec.name.trim() : "";
    if (!ASIN_REGEX.test(rawAsin) || !rawName) continue;

    let rating: number | null = null;
    if (typeof rec.rating === "number" && Number.isFinite(rec.rating)) {
      if (rec.rating >= 1 && rec.rating <= 5) rating = Number(rec.rating.toFixed(1));
      else if (rec.rating > 5 && rec.rating <= 10) rating = Number((rec.rating / 2).toFixed(1));
    }

    const pros = Array.isArray(rec.pros)
      ? rec.pros
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .map((p) => p.trim())
      : [];
    const cons = Array.isArray(rec.cons)
      ? rec.cons
          .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
          .map((c) => c.trim())
      : [];

    const specs: Record<string, string> = {};
    if (rec.specs && typeof rec.specs === "object" && !Array.isArray(rec.specs)) {
      for (const [k, v] of Object.entries(rec.specs as Record<string, unknown>)) {
        if (k.trim() && v !== null && v !== undefined && String(v).trim()) {
          specs[k.trim()] = String(v).trim();
        }
      }
    }

    cleaned.push({
      asin: rawAsin,
      name: rawName.slice(0, 300),
      brand: typeof rec.brand === "string" && rec.brand.trim() ? rec.brand.trim().slice(0, 120) : null,
      badge: typeof rec.badge === "string" && rec.badge.trim() ? rec.badge.trim().slice(0, 80) : null,
      rating,
      imageUrl: normalizeOptionalUrl(rec.imageUrl ?? rec.image_url) ?? null,
      affiliateUrl: normalizeOptionalUrl(rec.affiliateUrl ?? rec.affiliate_url) ?? null,
      pros,
      cons,
      specs,
    });
  }

  return cleaned;
}

/**
 * Normalizes incoming /api/v1/posts payloads from burrpick-writer or external tools:
 * - Maps snake_case & WordPress-style aliases (`content`, `publish`, `future`, `date`, `meta_description`)
 * - Auto-extracts `youtubeVideoId` from raw `<iframe>` embeds before HTML sanitization strips iframes
 * - Auto-extracts structured `faqs[]` from FAQ sections when not explicitly passed (and deduplicates body)
 * - Safely normalizes optional URLs and `products[]` so partial scraper data never causes a 422 crash
 */
export function normalizeIncomingV1PostPayload(
  raw: Record<string, unknown>
): Record<string, unknown> {
  const normalized: Record<string, unknown> = { ...raw };

  // Content alias
  if (!normalized.contentHtml && typeof normalized.content === "string") {
    normalized.contentHtml = normalized.content;
  }

  // Post type & status aliases
  if (normalized.postType !== undefined || normalized.post_type !== undefined) {
    normalized.postType = normalizePostType(normalized.postType ?? normalized.post_type);
  }
  if (normalized.status !== undefined) {
    normalized.status = normalizeStatus(normalized.status);
  }

  // Date / publishedAt normalization (Unix sec, Unix ms, or ISO-8601 string)
  const rawDate = normalized.publishedAt ?? normalized.published_at ?? normalized.date;
  if (rawDate !== undefined) {
    normalized.publishedAt = normalizePublishedAt(rawDate);
  }

  // SEO & metadata snake_case aliases
  if (normalized.seoTitle === undefined && typeof normalized.seo_title === "string") {
    normalized.seoTitle = normalized.seo_title.trim().slice(0, 120) || null;
  } else if (typeof normalized.seoTitle === "string") {
    normalized.seoTitle = normalized.seoTitle.trim().slice(0, 120) || null;
  }

  const rawSeoDesc =
    normalized.seoDescription ?? normalized.seo_description ?? normalized.meta_description;
  if (typeof rawSeoDesc === "string") {
    normalized.seoDescription = rawSeoDesc.trim().slice(0, 320) || null;
  }

  if (normalized.focusKeyword === undefined && typeof normalized.focus_keyword === "string") {
    normalized.focusKeyword = normalized.focus_keyword.trim().slice(0, 120) || null;
  } else if (typeof normalized.focusKeyword === "string") {
    normalized.focusKeyword = normalized.focusKeyword.trim().slice(0, 120) || null;
  }

  if (normalized.excerpt === undefined && typeof normalized.seoDescription === "string") {
    normalized.excerpt = normalized.seoDescription.slice(0, 600);
  } else if (typeof normalized.excerpt === "string") {
    normalized.excerpt = normalized.excerpt.trim().slice(0, 600) || null;
  }

  if (normalized.verdictSummary === undefined && typeof normalized.verdict_summary === "string") {
    normalized.verdictSummary = normalized.verdict_summary.trim().slice(0, 1500) || null;
  }

  // Optional URL fields (convert empty string to null)
  const rawFeaturedUrl = normalized.featuredImageUrl ?? normalized.featured_image_url;
  if (rawFeaturedUrl !== undefined) {
    normalized.featuredImageUrl = normalizeOptionalUrl(rawFeaturedUrl);
  }
  if (normalized.featuredImageAlt === undefined && typeof normalized.featured_image_alt === "string") {
    normalized.featuredImageAlt = normalized.featured_image_alt.trim().slice(0, 250) || null;
  }
  if (normalized.canonicalUrl !== undefined || normalized.canonical_url !== undefined) {
    normalized.canonicalUrl = normalizeOptionalUrl(
      normalized.canonicalUrl ?? normalized.canonical_url
    );
  }

  // Categories: accept string or string[]
  if (typeof normalized.categories === "string") {
    normalized.categories = normalized.categories
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  } else if (Array.isArray(normalized.categories)) {
    normalized.categories = normalized.categories
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .map((c) => c.trim().slice(0, 100));
  }

  // Rating normalization (supports 1-5 or 1-10 scale)
  if (typeof normalized.rating === "number" && Number.isFinite(normalized.rating)) {
    if (normalized.rating > 5 && normalized.rating <= 10) {
      normalized.rating = Number((normalized.rating / 2).toFixed(1));
    } else if (normalized.rating < 1 || normalized.rating > 5) {
      normalized.rating = null;
    }
  }

  // Products JSON or array
  let rawProducts = normalized.products;
  if (!rawProducts && typeof normalized.productsJson === "string") {
    try {
      rawProducts = JSON.parse(normalized.productsJson);
    } catch {
      rawProducts = [];
    }
  }
  if (rawProducts !== undefined) {
    normalized.products = sanitizeIncomingProducts(rawProducts);
  }

  // FAQs JSON or array
  if (!normalized.faqs && typeof normalized.faqJson === "string") {
    try {
      normalized.faqs = JSON.parse(normalized.faqJson);
    } catch {
      normalized.faqs = [];
    }
  }

  // YouTube video ID: normalize explicit value or auto-extract from raw HTML iframes
  const explicitYt = normalized.youtubeVideoId ?? normalized.youtube_video_id;
  if (typeof explicitYt === "string" && explicitYt.trim()) {
    normalized.youtubeVideoId = extractYoutubeVideoId(explicitYt) ?? "";
  } else if (typeof normalized.contentHtml === "string") {
    const extractedYt = extractYoutubeVideoId(normalized.contentHtml);
    if (extractedYt) {
      normalized.youtubeVideoId = extractedYt;
    }
  }

  // Auto-extract FAQs from HTML if not explicitly provided
  if (
    (!Array.isArray(normalized.faqs) || normalized.faqs.length === 0) &&
    typeof normalized.contentHtml === "string"
  ) {
    const { faqs, htmlWithoutFaqSection } = extractFaqsFromHtml(normalized.contentHtml);
    if (faqs.length > 0) {
      normalized.faqs = faqs;
      if (htmlWithoutFaqSection.length >= 10) {
        normalized.contentHtml = htmlWithoutFaqSection;
      }
    }
  }

  return normalized;
}
