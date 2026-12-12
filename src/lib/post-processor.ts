import DOMPurify from "purify-edge";
import { slugify } from "./slug";
import { calculateReadingTimeMin, countWords } from "./reading-time";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HowToStepItem {
  name: string;
  text: string;
}

export interface ProcessedPostResult {
  contentHtml: string;
  contentText: string;
  toc: TocItem[];
  wordCount: number;
  readingTimeMin: number;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{6,20}$/;

/**
 * Extract a YouTube video ID from a standalone video ID, URL, or embedded iframe HTML.
 */
export function extractYoutubeVideoId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed) && !trimmed.includes("/") && !trimmed.includes(".")) {
    return trimmed;
  }

  const patterns = [
    /youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{6,20})/i,
    /youtube\.com\/watch\?[^"'<\s]*\bv=([a-zA-Z0-9_-]{6,20})/i,
    /youtu\.be\/([a-zA-Z0-9_-]{6,20})/i,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,20})/i,
  ];

  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1] && YOUTUBE_ID_REGEX.test(m[1])) {
      return m[1];
    }
  }
  return null;
}

/**
 * Extract structured FAQ items from a "Frequently Asked Questions" HTML section
 * (e.g. `<h2>Frequently Asked Questions</h2><h3>Question?</h3><p>Answer</p>`).
 * Returns extracted FAQs and the HTML with the duplicate FAQ section removed
 * when at least one valid FAQ pair was extracted.
 */
export function extractFaqsFromHtml(rawHtml: string): {
  faqs: FaqItem[];
  htmlWithoutFaqSection: string;
} {
  if (!rawHtml) return { faqs: [], htmlWithoutFaqSection: rawHtml };

  const faqHeadingRegex =
    /<h2\b[^>]*>(?:(?!<\/?h2\b)[\s\S])*?(?:frequently\s+asked\s+questions|\bfaq(?:s)?\b)(?:(?!<\/?h2\b)[\s\S])*?<\/h2>/i;
  const headingMatch = faqHeadingRegex.exec(rawHtml);
  if (!headingMatch || headingMatch.index === undefined) {
    return { faqs: [], htmlWithoutFaqSection: rawHtml };
  }

  const startIdx = headingMatch.index;
  const afterHeadingIdx = startIdx + headingMatch[0].length;
  const rest = rawHtml.slice(afterHeadingIdx);
  const nextH2Match = /<h2\b[^>]*>/i.exec(rest);
  const sectionHtml = nextH2Match ? rest.slice(0, nextH2Match.index) : rest;
  const endIdx = nextH2Match ? afterHeadingIdx + nextH2Match.index : rawHtml.length;

  const faqs: FaqItem[] = [];
  const h3Pattern = /<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3\b[^>]*>|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = h3Pattern.exec(sectionHtml)) !== null) {
    const question = stripHtmlToText(m[1]).replace(/^\d+[\).\s]+/, "").trim();
    const answer = stripHtmlToText(m[2]).trim();
    if (question.length >= 3 && answer.length >= 3) {
      faqs.push({
        question: question.slice(0, 500),
        answer: answer.slice(0, 4000),
      });
    }
  }

  if (faqs.length === 0) {
    return { faqs: [], htmlWithoutFaqSection: rawHtml };
  }

  const htmlWithoutFaqSection = (rawHtml.slice(0, startIdx) + rawHtml.slice(endIdx)).trim();
  return { faqs, htmlWithoutFaqSection };
}

/**
 * Extract HowTo steps from processed article HTML (H2/H3 "Step N:" headings or first ordered list)
 * so /how-to/[slug] pages emit rich HowTo JSON-LD automatically.
 */
export function extractHowToStepsFromHtml(html: string): HowToStepItem[] {
  if (!html) return [];
  const steps: HowToStepItem[] = [];

  const stepHeadingRe =
    /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>([\s\S]*?)(?=<h[23]\b[^>]*>|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = stepHeadingRe.exec(html)) !== null) {
    const title = stripHtmlToText(m[2]).trim();
    if (/^(?:step\s*\d+|phase\s*\d+|\d+\s*[.):-])/i.test(title)) {
      const bodyText = stripHtmlToText(m[3]).trim();
      if (title.length >= 3 && bodyText.length >= 10) {
        steps.push({
          name: title.slice(0, 200),
          text: bodyText.slice(0, 600),
        });
      }
    }
  }

  if (steps.length >= 2) return steps.slice(0, 15);

  const olMatch = /<ol\b[^>]*>([\s\S]*?)<\/ol>/i.exec(html);
  if (olMatch) {
    const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
    let li: RegExpExecArray | null;
    let idx = 1;
    while ((li = liRe.exec(olMatch[1])) !== null) {
      const text = stripHtmlToText(li[1]).trim();
      if (text.length >= 8) {
        steps.push({
          name: `Step ${idx}`,
          text: text.slice(0, 600),
        });
        idx += 1;
      }
    }
  }

  return steps.slice(0, 15);
}

const ALLOWED_TAGS = [
  "p",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "strong",
  "b",
  "em",
  "i",
  "blockquote",
  "br",
  "hr",
  "div",
  "span",
  "code",
  "pre",
  "sup",
  "sub",
];

const ALLOWED_ATTR = [
  "href",
  "src",
  "alt",
  "title",
  "class",
  "id",
  "width",
  "height",
  "loading",
  "decoding",
  "rel",
  "target",
  "style",
  "data-asin",
  "data-placement",
];

/**
 * Strict CSS property allowlist for inline style attributes.
 * Blocks UI-redress (position/z-index/top/left), disclosure hiding (display/visibility/opacity/font-size/clip-path/transform/text-indent),
 * external tracking (url()/content/@import/background-image/cursor/filter/-webkit-mask), and legacy CSS XSS (expression/behavior/-moz-binding).
 */
const ALLOWED_STYLE_PROPS = new Set([
  "text-align",
  "margin",
  "margin-top",
  "margin-bottom",
  "margin-left",
  "margin-right",
  "padding",
  "padding-top",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "max-width",
  "width",
  "height",
  "aspect-ratio",
  "border-radius",
  "font-weight",
  "font-style",
  "overflow-x",
]);

const FORBIDDEN_STYLE_VALUE_REGEX =
  /url\s*\(|expression\s*\(|javascript\s*:|vbscript\s*:|data\s*:|@import|behavior\s*:|-moz-binding|\\[0-9a-f]/i;

export function sanitizeStyleDeclarationList(rawStyle: string): string {
  if (!rawStyle || rawStyle.includes("@import")) {
    return "";
  }

  const safeDecls: string[] = [];
  for (const rawDecl of rawStyle.split(";")) {
    const trimmed = rawDecl.trim();
    if (!trimmed) continue;

    const colonIdx = trimmed.indexOf(":");
    if (colonIdx <= 0) continue;

    const prop = trimmed.slice(0, colonIdx).trim().toLowerCase();
    const val = trimmed.slice(colonIdx + 1).trim();

    if (!prop || !val || !ALLOWED_STYLE_PROPS.has(prop)) {
      continue;
    }

    if (FORBIDDEN_STYLE_VALUE_REGEX.test(val)) {
      continue;
    }

    safeDecls.push(`${prop}: ${val}`);
  }

  return safeDecls.join("; ");
}

function filterStyleAttributesInHtml(html: string): string {
  return html
    .replace(/\s*\bstyle=(["'])([^"']*)\1/gi, (_full, quote: string, styleVal: string) => {
      const cleaned = sanitizeStyleDeclarationList(styleVal);
      if (!cleaned) return "";
      return ` style=${quote}${cleaned}${quote}`;
    })
    .replace(/\s+>/g, ">");
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return "";

  const sanitized = DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: [
      "script",
      "iframe",
      "object",
      "embed",
      "form",
      "input",
      "style",
      "svg",
      "math",
      "meta",
      "base",
      "link",
    ],
    FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onfocus"],
  });

  const htmlStr = typeof sanitized === "string" ? sanitized : String(sanitized);
  return filterStyleAttributesInHtml(htmlStr);
}

function appendClass(attrs: string, classNameToAdd: string): string {
  if (/\bclass=(["'])([^"']*)\1/i.test(attrs)) {
    return attrs.replace(/\bclass=(["'])([^"']*)\1/i, (_m, q: string, existing: string) => {
      const classes = new Set(existing.split(/\s+/).filter(Boolean));
      for (const cls of classNameToAdd.split(/\s+/).filter(Boolean)) {
        classes.add(cls);
      }
      return `class=${q}${Array.from(classes).join(" ")}${q}`;
    });
  }
  return `${attrs} class="${classNameToAdd}"`;
}

/**
 * Maps legacy amazon-blog-writer inline styled tables and CTA buttons to
 * theme-aware .abw-* semantic classes before style sanitization strips colors/backgrounds.
 */
export function mapInlineStylesToSemanticClasses(html: string): string {
  let out = html;

  out = out.replace(/<table\b([^>]*)>/gi, (_m, attrs: string) => {
    return `<table${appendClass(attrs, "abw-table")}>`;
  });

  // Ensure standalone tables are wrapped in a horizontally scrollable .abw-table-wrap
  out = out.replace(/(<table\b[^>]*>[\s\S]*?<\/table>)/gi, (tableHtml, _g, offset, fullStr) => {
    const before = fullStr.slice(Math.max(0, offset - 120), offset);
    if (/class=(["'])[^"']*abw-table-wrap[^"']*\1/i.test(before)) {
      return tableHtml;
    }
    return `<div class="abw-table-wrap">${tableHtml}</div>`;
  });

  out = out.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (full, attrs: string, inner: string) => {
    const isAmazon = /\bhref=(["'])[^"']*(?:amazon\.|amzn\.to)[^"']*\1/i.test(attrs);
    const hasButtonBg = /\bstyle=(["'])[^"']*background[^"']*\1/i.test(attrs);
    const hasCtaText = /check\s+price|view\s+on\s+amazon|buy\s+on\s+amazon|see\s+on\s+amazon/i.test(
      stripHtmlToText(inner)
    );
    if (isAmazon && (hasButtonBg || hasCtaText)) {
      const cleanedAttrs = attrs.replace(/\s*\bstyle=(["'])[^"']*\1/gi, "");
      return `<a${appendClass(cleanedAttrs, "abw-cta-btn")}>${inner}</a>`;
    }
    return full;
  });

  // Add lazy loading and async decoding to body images if missing
  out = out.replace(/<img\b([^>]*)>/gi, (_full, attrs: string) => {
    let nextAttrs = attrs;
    if (!/\bloading=/i.test(nextAttrs)) {
      nextAttrs += ' loading="lazy"';
    }
    if (!/\bdecoding=/i.test(nextAttrs)) {
      nextAttrs += ' decoding="async"';
    }
    return `<img${nextAttrs}>`;
  });

  return filterStyleAttributesInHtml(out);
}

export function fixAffiliateLinks(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (full, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref=(["'])([^"']+)\1/i);
    if (!hrefMatch) return full;

    const href = hrefMatch[2];
    const isAmazon = /(?:^|\/\/|(?:www\.))amazon\.(?:com|co\.uk|ca)\b|\/\/amzn\.to\b/i.test(
      href
    );
    if (!isAmazon) return full;

    let updated = attrs
      .replace(/\s*\brel=(["'])[^"']*\1/gi, "")
      .replace(/\s*\btarget=(["'])[^"']*\1/gi, "");

    updated = `${updated} target="_blank" rel="nofollow sponsored noopener"`;
    return `<a${updated}>`;
  });
}

export function extractAndInjectToc(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const usedIds = new Set<string>();

  const updatedHtml = html.replace(
    /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (full, levelStr: string, attrs: string, innerHtml: string) => {
      const level = Number(levelStr) as 2 | 3;
      const plainText = stripHtmlToText(innerHtml);
      if (!plainText) return full;

      const existingIdMatch = attrs.match(/\bid=(["'])([^"']+)\1/i);
      let id = existingIdMatch?.[2] ? slugify(existingIdMatch[2]) : slugify(plainText);
      if (!id) id = `section-${toc.length + 1}`;

      let uniqueId = id;
      let suffix = 2;
      while (usedIds.has(uniqueId)) {
        uniqueId = `${id}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(uniqueId);

      toc.push({ id: uniqueId, text: plainText, level });

      const cleanedAttrs = attrs.replace(/\s*\bid=(["'])[^"']*\1/gi, "");
      return `<h${level}${cleanedAttrs} id="${uniqueId}">${innerHtml}</h${level}>`;
    }
  );

  return { html: updatedHtml, toc };
}

export function processPostHtml(rawHtml: string): ProcessedPostResult {
  const mappedPre = mapInlineStylesToSemanticClasses(rawHtml);
  const sanitized = sanitizeHtml(mappedPre)
    // Remove empty container divs left behind after stripping iframes or scripts
    .replace(/<div\b[^>]*>\s*<\/div>/gi, "");
  const affiliateFixed = fixAffiliateLinks(sanitized);
  const { html: finalHtml, toc } = extractAndInjectToc(affiliateFixed);
  const contentText = stripHtmlToText(finalHtml);
  const wordCount = countWords(contentText);
  const readingTimeMin = calculateReadingTimeMin(wordCount);

  return {
    contentHtml: finalHtml,
    contentText,
    toc,
    wordCount,
    readingTimeMin,
  };
}
