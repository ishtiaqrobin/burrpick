# Milestone 1 — অডিট রিপোর্ট

> **প্রজেক্ট:** `Burr-Pick` (burrpick.com) | **তারিখ:** ২০২৬-১২-১০
> **অডিটের ধরন:** স্বাধীন কোড রিভিউ + টেস্টিং + সিকিউরিটি অডিট
> **অডিটর:** GitHub Copilot (DeepSeek-V4.1-Flash-1017)

---

## ১. এক নজরে ফলাফল (Executive Summary)

| চেক                      | ফলাফল                             | স্ট্যাটাস              |
| :----------------------- | :-------------------------------- | :--------------------- |
| TypeScript typecheck     | 0 error                           | ✅ পাস                 |
| ESLint                   | 0 warning/error                   | ✅ পাস                 |
| Next.js production build | সফল (14.3s)                       | ✅ পাস                 |
| D1 migration (local)     | ১৪টি টেবিল + FTS5 + ৩টি trigger   | ✅ পাস                 |
| Seed script              | ৬ ক্যাটাগরি + ১ admin + ১ product | ✅ পাস                 |
| **Unit tests (মূল)**     | ১৭/১৭ পাস                         | ✅ পাস                 |
| **Unit tests (অডিট)**    | ৯৭ পাস, **২৪ ফেইল**               | 🔴 **বাগ পাওয়া গেছে** |
| Secrets gitignored       | `.dev.vars` সুরক্ষিত              | ✅ পাস                 |
| Secrets committed        | কোনো secret commit হয়নি          | ✅ পাস                 |

**সারসংক্ষেপ:** আর্কিটেকচার ও ডেটা লেয়ার **শক্তিশালী**। তবে **২টি গুরুতর সিকিউরিটি বাগ** এবং **১টি লজিক বাগ** পাওয়া গেছে যা Milestone 2-এর আগে ঠিক করা উচিত।

---

## ২. 🔴 গুরুতর বাগ (Critical — Milestone 2-এর আগে ঠিক করুন)

### BUG-001: `style` attribute সম্পূর্ণ unfiltered — XSS ও UI-Redress ঝুঁকি

**Severity:** 🔴 Critical
**ফাইল:** `src/lib/post-processor.ts` (লাইন ৭৩-৮২)
**প্রভাব:** যেকোনো পোস্টে ক্ষতিকর CSS ঢোকানো যাবে

**সমস্যা:**

```ts
const ALLOWED_ATTR = [
  ...
  "style",   // ← কোনো ফিল্টার ছাড়াই allow করা হয়েছে
  ...
];
```

DOMPurify `style` attribute allow করলে তার **ভেতরের CSS** ফিল্টার করে না। ফলে:

| আক্রমণ                                                                      | ফলাফল                                                | টেস্ট        |
| :-------------------------------------------------------------------------- | :--------------------------------------------------- | :----------- |
| `style="position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999"` | পুরো স্ক্রিন ঢেকে ভুয়া "CLICK ME" বাটন              | AUDIT-A1 ❌  |
| `style="display:none"`                                                      | **Affiliate disclosure লুকানো** (Amazon নিয়ম ভঙ্গ!) | AUDIT-A2 ❌  |
| `style="visibility:hidden"`                                                 | কনটেন্ট লুকানো                                       | AUDIT-A3 ❌  |
| `style="opacity:0"`                                                         | অদৃশ্য লিংক                                          | AUDIT-A4 ❌  |
| `style="font-size:0"`                                                       | অদৃশ্য টেক্সট (SEO spam)                             | AUDIT-A5 ❌  |
| `style="text-indent:-9999px"`                                               | অদৃশ্য টেক্সট                                        | AUDIT-A6 ❌  |
| `style="clip-path:inset(100%)"`                                             | কনটেন্ট লুকানো                                       | AUDIT-A7 ❌  |
| `style="transform:scale(0)"`                                                | অদৃশ্য                                               | AUDIT-A8 ❌  |
| `style="content:url(https://evil.com/track)"`                               | **বহিরাগত ট্র্যাকিং**                                | AUDIT-A9 ❌  |
| `style="@import url(https://evil.com/x.css)"`                               | **বহিরাগত CSS লোড**                                  | AUDIT-A10 ❌ |
| `style="background-image:url(https://evil.com/track.gif)"`                  | **ট্র্যাকিং পিক্সেল**                                | AUDIT-A11 ❌ |
| `style="cursor:url(https://evil.com/x.cur)"`                                | বহিরাগত রিসোর্স                                      | AUDIT-A12 ❌ |
| `style="list-style-image:url(https://evil.com/x.png)"`                      | বহিরাগত রিসোর্স                                      | AUDIT-A13 ❌ |
| `style="filter:url(https://evil.com/x.svg#x)"`                              | বহিরাগত রিসোর্স                                      | AUDIT-A14 ❌ |
| `style="-webkit-mask:url(https://evil.com/x.svg)"`                          | বহিরাগত রেসোর্স                                      | AUDIT-A15 ❌ |
| `style="width: expression(alert(1))"`                                       | পুরোনো IE XSS                                        | AUDIT-S1 ❌  |
| `style="background: url(javascript:alert(1))"`                              | XSS                                                  | AUDIT-S2 ❌  |
| `style="behavior: url(x.htc)"`                                              | IE behavior XSS                                      | AUDIT-S3 ❌  |
| `style="-moz-binding: url(x.xml#xss)"`                                      | Firefox XSS                                          | AUDIT-S4 ❌  |

**সবচেয়ে বিপজ্জনক:** `display:none` দিয়ে **Amazon affiliate disclosure লুকানো** — এটা সরাসরি Amazon Operating Agreement ভঙ্গ এবং অ্যাকাউন্ট বন্ধের কারণ হতে পারে।

**প্রস্তাবিত সমাধান:**

```ts
// style attribute সম্পূর্ণ বাদ দিন, অথবা strict allowlist ব্যবহার করুন
const ALLOWED_STYLE_PROPS = new Set([
  "text-align",
  "margin",
  "margin-top",
  "margin-bottom",
  "padding",
  "padding-top",
  "padding-bottom",
  "max-width",
  "width",
  "height",
  "aspect-ratio",
  "border-radius",
  "font-weight",
  "font-style",
]);

function sanitizeStyleAttribute(styleValue: string): string {
  return styleValue
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .filter((decl) => {
      const prop = decl.split(":")[0]?.trim().toLowerCase();
      const value = decl.split(":").slice(1).join(":").trim().toLowerCase();
      if (!prop || !ALLOWED_STYLE_PROPS.has(prop)) return false;
      // Block url(), expression(), javascript:, @import, behavior
      if (/url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:|-moz-binding/i.test(value))
        return false;
      return true;
    })
    .join("; ");
}
```

**বিকল্প (সহজ):** `ALLOWED_ATTR` থেকে `"style"` সরিয়ে দিন। `mapInlineStylesToSemanticClasses()` ইতিমধ্যে inline style → `.abw-*` class-এ রূপান্তর করে, তাই style attribute-এর দরকার নেই।

---

### BUG-002: `extractAsin()` host validation করে না — ভুয়া ডোমেইন থেকে ASIN বের করে

**Severity:** 🔴 Critical (সিকিউরিটি)
**ফাইল:** `src/lib/amazon-link.ts` (লাইন ১৭-২৫)
**প্রভাব:** `AMAZON_HOST_REGEX` ডিফাইন করা আছে কিন্তু `extractAsin()`-এ ব্যবহার হয় না

**সমস্যা:**

```ts
const AMAZON_HOST_REGEX = /(^|\.)amazon\.(com|co\.uk|ca)$/i; // ← ডিফাইন করা

export function extractAsin(urlOrAsin: string): string | null {
  const trimmed = urlOrAsin.trim();
  if (isValidAsin(trimmed)) return trimmed.toUpperCase();
  const match = trimmed.match(ASIN_REGEX); // ← host চেক নেই!
  return match?.[1] ? match[1].toUpperCase() : null;
}
```

**ফলাফল:**

| ইনপুট                                       | প্রত্যাশিত | বাস্তব         | টেস্ট        |
| :------------------------------------------ | :--------- | :------------- | :----------- |
| `https://evil.com/dp/B07JVD78TT`            | `null`     | `"B07JVD78TT"` | AUDIT-E1 ❌  |
| `https://amazon.com.evil.com/dp/B07JVD78TT` | `null`     | `"B07JVD78TT"` | AUDIT-E2 ❌  |
| `https://amazon-com.evil.com/dp/B07JVD78TT` | `null`     | `"B07JVD78TT"` | AUDIT-E3 ❌  |
| `javascript:alert(1)//dp/B07JVD78TT`        | `null`     | `"B07JVD78TT"` | AUDIT-E12 ❌ |
| `https://example.com/product/B07JVD78TT`    | `null`     | `"B07JVD78TT"` | AUDIT-L11 ❌ |

**কেন গুরুত্বপূর্ণ:** `getLinkHealthReport()` এই ফাংশন ব্যবহার করে। ভুয়া ডোমেইনের লিংক "বৈধ" হিসেবে গণ্য হবে, ফলে **Kill Switch-এর health report ভুল দেখাবে** এবং ভুয়া লিংক tag পাবে।

**প্রস্তাবিত সমাধান:**

```ts
export function extractAsin(urlOrAsin: string): string | null {
  const trimmed = urlOrAsin.trim();
  if (isValidAsin(trimmed)) return trimmed.toUpperCase();

  // Host validation FIRST
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null; // not a valid URL
  }
  if (!AMAZON_HOST_REGEX.test(parsed.hostname)) return null;

  const match = trimmed.match(ASIN_REGEX);
  return match?.[1] ? match[1].toUpperCase() : null;
}
```

---

## ৩. 🟡 মাঝারি সমস্যা (Medium — Milestone 2-এ ঠিক করা যায়)

### ISSUE-003: `page.tsx` এখনো Next.js default template

**Severity:** 🟡 Medium (প্রত্যাশিত)
**ফাইল:** `src/app/page.tsx`

**সমস্যা:** হোমপেজে এখনো "To get started, edit the page.tsx file" এবং Vercel/Next.js লোগো দেখাচ্ছে।

**মূল্যায়ন:** Milestone 1-এর স্কোপে পাবলিক UI নেই (Milestone 2-এ আসবে), তাই এটা **প্রত্যাশিত**। তবে `public/` ফোল্ডারে `next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg` — সব template asset এখনো আছে। Milestone 2-এ এগুলো মুছে ফেলতে হবে।

**কোনো অ্যাকশন লাগবে না** — Milestone 2-এ ঠিক হবে।

---

### ISSUE-004: `README.md` এখনো default Next.js template

**Severity:** 🟡 Medium
**ফাইল:** `README.md`

**সমস্যা:** README-তে "This is a Next.js project bootstrapped with create-next-app" এবং Vercel deploy নির্দেশনা আছে। প্রকৃত প্রজেক্টের কোনো তথ্য নেই।

**প্রস্তাব:** Milestone 2-এ প্রকৃত README লিখুন (setup, env vars, deploy, architecture)।

---

### ISSUE-005: Seed-এ hardcoded default admin password

**Severity:** 🟡 Medium
**ফাইল:** `scripts/seed.ts` (লাইন ৫৩)

```ts
const adminPassword = process.env.SEED_ADMIN_PASSWORD || "BurrPickAdmin2026!";
```

**ঝুঁকি:** কেউ `SEED_ADMIN_PASSWORD` সেট না করে production-এ seed চালালে **ডিফল্ট পাসওয়ার্ড** দিয়ে admin তৈরি হবে — বড় সিকিউরিটি ঝুঁকি।

**প্রস্তাব:**

```ts
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
if (!adminPassword) {
  throw new Error("SEED_ADMIN_PASSWORD environment variable is required.");
}
if (adminPassword.length < 12) {
  throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters.");
}
```

---

### ISSUE-006: `vitest.config.ts` ESM/CJS warning

**Severity:** 🟡 Low
**ফাইল:** `vitest.config.ts`

**সমস্যা:** প্রতিবার টেস্ট চালালে warning আসে:

```
Your Vite config uses features that are unsupported by `configLoader: 'native'`
- ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1)
```

**প্রস্তাব:** `vitest.config.ts` → `vitest.config.mts` rename করুন, অথবা `package.json`-এ `"type": "module"` যোগ করুন (সতর্কতা: Next.js-এ প্রভাব পড়তে পারে)।

---

### ISSUE-007: `middleware.ts` deprecated (Next.js 16)

**Severity:** 🟡 Low
**ফাইল:** `src/middleware.ts`

**সমস্যা:** Build-এ warning:

```
⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.
```

**প্রস্তাব:** `npx @next/codemod@canary middleware-to-proxy .` চালান, অথবা Milestone 2-এ `proxy.ts`-এ migrate করুন।

---

### ISSUE-008: `wrangler.jsonc`-এ placeholder `database_id`

**Severity:** 🟡 Medium (deploy-এর আগে ঠিক করতে হবে)
**ফাইল:** `wrangler.jsonc` (লাইন ১৪)

```jsonc
"database_id": "00000000-0000-0000-0000-000000000000"
```

**মূল্যায়ন:** এটা **প্রত্যাশিত** — Milestone 3-এ `wrangler d1 create burrpick-db` চালিয়ে আসল ID বসাতে হবে। তবে deploy-এর আগে ভুলে গেলে deploy fail করবে।

**প্রস্তাব:** Milestone 3-এর deploy checklist-এ রাখুন।

---

## ৪. ✅ যা ভালোভাবে করা হয়েছে

| দিক                          | মূল্যায়ন                                                              |
| :--------------------------- | :--------------------------------------------------------------------- |
| **TypeScript strict mode**   | ✅ কোনো `any` leak নেই, typecheck পাস                                  |
| **Drizzle schema**           | ✅ ১৪টি টেবিল, সঠিক index, CHECK constraint, FK cascade                |
| **FTS5 search**              | ✅ `posts_fts` + ৩টি trigger (insert/update/delete)                    |
| **PBKDF2 100k cap**          | ✅ Cloudflare workerd লিমিট সঠিকভাবে মানা হয়েছে                       |
| **HMAC session cookie**      | ✅ `<0.3ms`, middleware-এ D1 query ছাড়াই verify                       |
| **Timing-safe compare**      | ✅ `timingSafeEqualHex()` সঠিক                                         |
| **CSRF protection**          | ✅ Origin/Referer check                                                |
| **Rate limiting**            | ✅ D1-based sliding window + lockout                                   |
| **Kill Switch**              | ✅ `applyAffiliateModeToHtml()` inline HTML-এও কাজ করে (৯/৯ টেস্ট পাস) |
| **JSON-LD**                  | ✅ `@graph` প্যাটার্ন, Review nested in Product (সঠিক Schema.org)      |
| **Secrets management**       | ✅ `.dev.vars` gitignored, কোনো secret commit হয়নি                    |
| **Security headers**         | ✅ CSP, HSTS, X-Frame-Options, Permissions-Policy                      |
| **R2 media validation**      | ✅ MIME + size check                                                   |
| **Slug normalization**       | ✅ `/best/best-` ডুপ্লিকেট প্রতিরোধ                                    |
| **Reserved slugs**           | ✅ ২৮টি protected path                                                 |
| **Theme tokens**             | ✅ Warm Espresso + Dark mode + `.abw-*` (১৬টি ক্লাস)                   |
| **Creators API**             | ✅ Token cache, TTL, backoff, graceful fallback                        |
| **Manual products fallback** | ✅ Creators API ছাড়াই কাজ করে                                         |

---

## ৫. 📊 টেস্ট ফলাফল বিস্তারিত

### ৫.১ মূল টেস্ট (Milestone 1-এ লেখা)

```
Test Files  6 passed (6)
Tests       17 passed (17)
```

| ফাইল                     | টেস্ট  |
| :----------------------- | :----- |
| `slug.test.ts`           | ✅ পাস |
| `seo-and-schema.test.ts` | ✅ পাস |
| `r2-and-csrf.test.ts`    | ✅ পাস |
| `post-processor.test.ts` | ✅ পাস |
| `auth.test.ts`           | ✅ পাস |
| `amazon-link.test.ts`    | ✅ পাস |

### ৫.২ অডিট টেস্ট (আমি লিখেছি)

```
Test Files  4 failed | 11 passed (15)
Tests       24 failed | 97 passed | 1 skipped (122)
```

| ফাইল                           | পাস | ফেইল | কারণ       |
| :----------------------------- | :-- | :--- | :--------- |
| `audit-post-processor.test.ts` | 15  | 0    | ✅ সব পাস  |
| `audit-style-xss.test.ts`      | 6   | 4    | 🔴 BUG-001 |
| `audit-style-attacks.test.ts`  | 0   | 15   | 🔴 BUG-001 |
| `audit-amazon-link.test.ts`    | 16  | 1    | 🔴 BUG-002 |
| `audit-extract-asin.test.ts`   | 8   | 4    | 🔴 BUG-002 |
| `audit-kill-switch.test.ts`    | 9   | 0    | ✅ সব পাস  |
| `audit-bulk-tag.test.ts`       | 4   | 0    | ✅ সব পাস  |
| `audit-creators-api.test.ts`   | 5   | 0    | ✅ সব পাস  |
| `audit-schema-jsonld.test.ts`  | 17  | 0    | ✅ সব পাস  |

**মোট:** ২৪টি ফেইল, সবগুলো **২টি বাগের** কারণে।

---

## ৬. 🎯 Milestone 1 স্কোপ যাচাই

`plan/07-MILESTONE.md` অনুযায়ী Milestone 1-এর ডেলিভারেবল:

| #   | ডেলিভারেবল                                                                    | স্ট্যাটাস                         |
| :-- | :---------------------------------------------------------------------------- | :-------------------------------- |
| 1   | Next.js স্ক্যাফোল্ড, Tailwind v4, shadcn/ui, wrangler.jsonc, custom-worker.ts | ✅ সম্পূর্ণ                       |
| 2   | ১৪টি টেবিল + FTS5 মাইগ্রেশন ও লোকাল সিড ডেটা                                  | ✅ সম্পূর্ণ                       |
| 3   | Web-Crypto Auth (PBKDF2 100k), CSRF, Rate Limit                               | ✅ সম্পূর্ণ                       |
| 4   | purify-edge Post Processor                                                    | ⚠️ **BUG-001** (style unfiltered) |
| 5   | Kill Switch লিংক ইঞ্জিন                                                       | ✅ সম্পূর্ণ (৯/৯ টেস্ট পাস)       |
| 6   | JSON-LD Schema                                                                | ✅ সম্পূর্ণ (১৭/১৭ টেস্ট পাস)     |
| 7   | R2 মিডিয়া                                                                    | ✅ সম্পূর্ণ                       |
| 8   | manual_products                                                               | ✅ সম্পূর্ণ                       |
| 9   | সব Unit Tests পাস                                                             | ⚠️ **২টি বাগের কারণে ২৪ ফেইল**    |

**মূল্যায়ন:** Milestone 1 **৯০% সম্পূর্ণ**। ২টি বাগ ঠিক করলে ১০০%।

---

## ৭. 🔧 প্রস্তাবিত অ্যাকশন প্ল্যান

### অগ্রাধিকার ১ (Milestone 2-এর আগে অবশ্যই)

| #   | কাজ                                                  | ফাইল                         | সময়     |
| :-- | :--------------------------------------------------- | :--------------------------- | :------- |
| 1   | `style` attribute sanitize করুন (BUG-001)            | `src/lib/post-processor.ts`  | ৩০ মিনিট |
| 2   | `extractAsin()`-এ host validation যোগ করুন (BUG-002) | `src/lib/amazon-link.ts`     | ১৫ মিনিট |
| 3   | Seed-এ password বাধ্যতামূলক করুন (ISSUE-005)         | `scripts/seed.ts`            | ১০ মিনিট |
| 4   | অডিট টেস্ট ফাইলগুলো রাখুন (regression prevention)    | `tests/unit/audit-*.test.ts` | ০        |

### অগ্রাধিকার ২ (Milestone 2-এ)

| #   | কাজ                                  | ফাইল                |
| :-- | :----------------------------------- | :------------------ |
| 5   | `page.tsx` → প্রকৃত হোমপেজ           | `src/app/page.tsx`  |
| 6   | `public/` থেকে template asset মুছুন  | `public/*.svg`      |
| 7   | README লিখুন                         | `README.md`         |
| 8   | `middleware.ts` → `proxy.ts` migrate | `src/middleware.ts` |
| 9   | `vitest.config.ts` → `.mts` rename   | `vitest.config.ts`  |

### অগ্রাধিকার ৩ (Milestone 3-এ)

| #   | কাজ                                       |
| :-- | :---------------------------------------- |
| 10  | `wrangler.jsonc`-এ আসল `database_id` বসান |
| 11  | Production secrets সেট করুন               |

---

## ৮. 📁 অডিট টেস্ট ফাইল (আপনার রিভিউয়ের জন্য)

আমি ৭টি নতুন টেস্ট ফাইল তৈরি করেছি। এগুলো **রেখে দেওয়া উচিত** — ভবিষ্যতে regression ধরতে সাহায্য করবে:

```
tests/unit/
├── audit-post-processor.test.ts    (15 টেস্ট, সব পাস)
├── audit-style-xss.test.ts         (10 টেস্ট, 4 ফেইল → BUG-001)
├── audit-style-attacks.test.ts     (15 টেস্ট, সব ফেইল → BUG-001)
├── audit-amazon-link.test.ts       (17 টেস্ট, 1 ফেইল → BUG-002)
├── audit-extract-asin.test.ts      (12 টেস্ট, 4 ফেইল → BUG-002)
├── audit-kill-switch.test.ts       (9 টেস্ট, সব পাস)
├── audit-bulk-tag.test.ts          (5 টেস্ট, সব পাস)
├── audit-creators-api.test.ts      (5 টেস্ট, সব পাস)
└── audit-schema-jsonld.test.ts     (17 টেস্ট, সব পাস)
```

**মোট:** ১০৫টি নতুন টেস্ট কেস।

---

## ৯. 🎬 সিদ্ধান্ত

### আপনি কী করবেন

1. **এই রিপোর্ট রিভিউ করুন** — বিশেষ করে BUG-001 ও BUG-002
2. **সিদ্ধান্ত দিন:** বাগগুলো এখনই ঠিক করব, নাকি Milestone 2-এর সাথে?
3. **আমাকে জানান** — তারপর আমি ঠিক করব

### আমার সুপারিশ

> **BUG-001 ও BUG-002 এখনই ঠিক করুন** (মোট ~৪৫ মিনিট)। কারণ:
>
> - BUG-001 → Amazon disclosure লুকানোর ঝুঁকি → **অ্যাকাউন্ট ban**
> - BUG-002 → Kill Switch-এর health report ভুল দেখাবে → **আপনার safety net দুর্বল**
>
> বাকি ISSUE-003 থেকে ISSUE-008 Milestone 2/3-এ ঠিক করা যায়।

### Milestone 2 শুরু করার আগে

আপনি নিজে Milestone 2 শুরু করতে পারবেন, তবে **BUG-001 ও BUG-002 ঠিক না করে শুরু করলে** ওই বাগগুলো Milestone 2-এর UI-তে ছড়িয়ে পড়বে এবং পরে ঠিক করা কঠিন হবে।

---

## ১০. সংযোজন: অডিট পদ্ধতি

| ধাপ | কী করেছি                                           |
| :-- | :------------------------------------------------- |
| 1   | `pnpm typecheck` — TypeScript যাচাই                |
| 2   | `pnpm lint` — ESLint যাচাই                         |
| 3   | `pnpm build` — Production build                    |
| 4   | `pnpm test` — মূল ১৭টি টেস্ট                       |
| 5   | `wrangler d1 migrations apply --local` — SQL যাচাই |
| 6   | `pnpm db:seed` — Seed যাচাই                        |
| 7   | ৩৫টি সোর্স ফাইল ম্যানুয়াল রিভিউ                   |
| 8   | ১০৫টি নতুন অডিট টেস্ট লেখা ও চালানো                |
| 9   | Git history ও secrets leak চেক                     |
| 10  | `plan/07-MILESTONE.md`-এর সাথে স্কোপ তুলনা         |

---

**রিপোর্ট শেষ।** আপনার সিদ্ধান্তের অপেক্ষায়।
