# Milestone 2 — অডিট রিপোর্ট

> **প্রজেক্ট:** `Burr-Pick` (burrpick.com) | **তারিখ:** ২০২৬-১২-১০ (আপডেট: ২০২৬-১২-১১)
> **অডিটের ধরন:** বাগ ফিক্স যাচাই + Milestone 2 নতুন কোড অডিট + সম্পূর্ণ ভেরিফিকেশন
> **অডিটর:** GitHub Copilot (DeepSeek-V4.1-Flash-1017)
> **স্ট্যাটাস:** ✅ **সব বাগ ঠিক হয়েছে — Milestone 2 সম্পূর্ণ**

---

## ০. 🎉 চূড়ান্ত ফলাফল (সব বাগ ফিক্সের পর)

| চেক                       | ফলাফল                        | স্ট্যাটাস   |
| :------------------------ | :--------------------------- | :---------- |
| TypeScript typecheck      | 0 error                      | ✅ **PASS** |
| ESLint                    | 0 error, 0 warning           | ✅ **PASS** |
| Unit tests                | **১৯৯ পাস**, ১ skipped (200) | ✅ **PASS** |
| Next.js production build  | সফল                          | ✅ **PASS** |
| OpenNext Cloudflare build | সফল (`.open-next/worker.js`) | ✅ **PASS** |
| D1 migration              | ১৪ টেবিল + FTS5              | ✅ **PASS** |
| Secrets gitignored        | `.dev.vars` সুরক্ষিত         | ✅ **PASS** |

### বাগ ফিক্স সারসংক্ষেপ

| বাগ                                   | Severity    | স্ট্যাটাস  | ফিক্স                            |
| :------------------------------------ | :---------- | :--------- | :------------------------------- |
| **BUG-001** style XSS                 | 🔴 Critical | ✅ **ঠিক** | `ALLOWED_STYLE_PROPS` allowlist  |
| **BUG-002** extractAsin host          | 🔴 Critical | ✅ **ঠিক** | `AMAZON_HOST_REGEX` প্রয়োগ      |
| **BUG-003** URL scheme                | 🔴 High     | ✅ **ঠিক** | `httpUrlSchema` (৯ ফিল্ডে)       |
| **BUG-004** Open redirect             | 🔴 High     | ✅ **ঠিক** | `internalPathSchema`             |
| **BUG-005** ESLint ignore             | 🟡 Medium   | ✅ **ঠিক** | `.open-next/**` যোগ              |
| **BUG-006** React setState            | 🟡 Medium   | ✅ **ঠিক** | `requestAnimationFrame` + helper |
| **BUG-007** (নতুন) `@ts-expect-error` | 🟡 Medium   | ✅ **ঠিক** | Ambient module declaration       |

**মোট:** ৭টি বাগ — **সবগুলো ঠিক হয়েছে**।

---

## ১. মূল অডিট ফলাফল (ফিক্সের আগে)

| চেক                                        | ফলাফল                        | স্ট্যাটাস          |
| :----------------------------------------- | :--------------------------- | :----------------- |
| **BUG-001 (style XSS) ঠিক হয়েছে?**        | ৩৭টি regression টেস্ট পাস    | ✅ **ঠিক হয়েছে**  |
| **BUG-002 (extractAsin host) ঠিক হয়েছে?** | ৩৭টি regression টেস্ট পাস    | ✅ **ঠিক হয়েছে**  |
| TypeScript typecheck                       | 0 error                      | ✅ পাস             |
| Unit tests (মূল + অডিট)                    | ১৭১ পাস, **১২ ফেইল**         | 🔴 **নতুন বাগ**    |
| Next.js production build                   | সফল                          | ✅ পাস             |
| OpenNext Cloudflare build                  | সফল (`.open-next/worker.js`) | ✅ পাস             |
| ESLint                                     | **১২৪৫টি error** (ভুয়া)     | 🔴 **কনফিগ ইস্যু** |
| D1 migration                               | ১৪ টেবিল + FTS5              | ✅ পাস             |
| Secrets gitignored                         | `.dev.vars` সুরক্ষিত         | ✅ পাস             |

**সারসংক্ষেপ:** Milestone 2-এর কাজ **প্রায় সম্পূর্ণ** এবং আগের ২টি বাগ **সঠিকভাবে ঠিক হয়েছে**। তবে **৪টি নতুন বাগ** পাওয়া গেছে — এর মধ্যে **২টি সিকিউরিটি (High)**।

---

## ২. ✅ আগের বাগ দুটো ঠিক হয়েছে (যাচাইকৃত)

### BUG-001: `style` attribute XSS — ✅ ঠিক হয়েছে

**ফিক্স:** `src/lib/post-processor.ts`-এ `ALLOWED_STYLE_PROPS` allowlist + `sanitizeStyleDeclarationList()` যোগ করা হয়েছে।

```ts
const ALLOWED_STYLE_PROPS = new Set([...]);   // লাইন ৮০
export function sanitizeStyleDeclarationList(rawStyle: string): string { ... }  // লাইন ১০৫
```

**যাচাই:** ১৯টি আক্রমণ ভেক্টর টেস্ট করেছি — **সব ব্লক হচ্ছে**:

| আক্রমণ                                                             | ফলাফল           |
| :----------------------------------------------------------------- | :-------------- |
| `position:fixed` overlay                                           | ✅ ব্লক         |
| `display:none` (disclosure লুকানো)                                 | ✅ ব্লক         |
| `visibility:hidden`, `opacity:0`, `font-size:0`                    | ✅ ব্লক         |
| `text-indent`, `clip-path`, `transform`                            | ✅ ব্লক         |
| `content:url()`, `@import`, `background-image:url()`               | ✅ ব্লক         |
| `cursor:url()`, `list-style-image`, `filter:url()`, `-webkit-mask` | ✅ ব্লক         |
| `expression()`, `url(javascript:)`, `behavior:`, `-moz-binding`    | ✅ ব্লক         |
| **নিরাপদ style** (`text-align`, `padding`, `max-width`)            | ✅ **সংরক্ষিত** |

### BUG-002: `extractAsin()` host validation — ✅ ঠিক হয়েছে

**ফিক্স:** `src/lib/amazon-link.ts`-এ `AMAZON_HOST_REGEX` এখন `extractAsin()`-এ ব্যবহার হচ্ছে (লাইন ৪১)।

```ts
const AMAZON_HOST_REGEX = /^(?:www\.|smile\.|m\.)?amazon\.(?:com|co\.uk|ca)$/i;  // লাইন ১৩
export function extractAsin(urlOrAsin: string): string | null {
  ...
  if (!AMAZON_HOST_REGEX.test(parsed.hostname)) return null;   // লাইন ৪১
```

**যাচাই:**

| ইনপুট                                | ফলাফল        |
| :----------------------------------- | :----------- |
| `https://evil.com/dp/B07JVD78TT`     | ✅ `null`    |
| `https://amazon.com.evil.com/dp/...` | ✅ `null`    |
| `https://amazon-com.evil.com/dp/...` | ✅ `null`    |
| `javascript:alert(1)//dp/...`        | ✅ `null`    |
| `https://www.amazon.com/dp/...`      | ✅ ASIN ফেরত |
| `https://www.amazon.co.uk/dp/...`    | ✅ ASIN ফেরত |
| `https://www.amazon.ca/dp/...`       | ✅ ASIN ফেরত |

**বোনাস:** `rewriteAmazonHref()` ও `applyAffiliateModeToHtml()`-ও এখন lookalike ডোমেইন সুরক্ষিত।

---

## ৩. 🔴 নতুন বাগ (Milestone 2)

### BUG-003: URL scheme validation নেই — `javascript:`, `data:`, `file:` গ্রহণ করা হচ্ছে

**Severity:** 🔴 **High (সিকিউরিটি)**
**ফাইল:** `src/lib/validators.ts`, `src/app/api/admin/settings/route.ts`, `src/app/api/admin/products/route.ts`
**প্রভাব:** Stored XSS + SSRF

**সমস্যা:** Zod-এর `z.string().url()` **যেকোনো স্কিম** গ্রহণ করে:

```
z.string().url().safeParse("javascript:alert(1)")  → true  ❌
z.string().url().safeParse("data:text/html,x")     → true  ❌
z.string().url().safeParse("file:///etc/passwd")   → true  ❌
```

**আক্রান্ত ফিল্ড (৯টি):**

| ফাইল                | ফিল্ড                     | ঝুঁকি                                     |
| :------------------ | :------------------------ | :---------------------------------------- |
| `validators.ts`     | `featuredImageUrl`        | Stored XSS (`<img src="javascript:...">`) |
| `validators.ts`     | `canonicalUrl`            | SEO hijack                                |
| `validators.ts`     | `products[].imageUrl`     | Stored XSS                                |
| `validators.ts`     | `products[].affiliateUrl` | Stored XSS                                |
| `settings/route.ts` | `logoUrl`                 | Stored XSS                                |
| `settings/route.ts` | `youtubeChannelUrl`       | Stored XSS                                |
| `settings/route.ts` | `authorAvatarUrl`         | Stored XSS                                |
| `products/route.ts` | `imageUrl`                | Stored XSS                                |

**ফেইল করা টেস্ট:** ৯টি (`m2-audit-url-scheme.test.ts` ৬টি + `m2-audit-settings-url.test.ts` ৩টি)

**প্রস্তাবিত সমাধান:**

```ts
// src/lib/validators.ts
const httpUrl = z
  .string()
  .url()
  .refine((v) => /^https?:\/\//i.test(v), {
    message: "URL must use http or https scheme",
  });

// ব্যবহার:
featuredImageUrl: httpUrl.optional().nullable(),
canonicalUrl: httpUrl.optional().nullable(),
imageUrl: httpUrl.optional().nullable(),
affiliateUrl: httpUrl.optional().nullable(),
```

---

### BUG-004: Open Redirect — `//evil.com` ও `/\evil.com` গ্রহণ করা হচ্ছে

**Severity:** 🔴 **High (সিকিউরিটি)**
**ফাইল:** `src/app/api/admin/redirects/route.ts` (লাইন ৭-১১)
**প্রভাব:** ফিশিং — `burrpick.com/old` → `evil.com`

**সমস্যা:**

```ts
const redirectSchema = z.object({
  fromPath: z.string().min(2).max(300).startsWith("/"),
  toPath: z.string().min(1).max(300).startsWith("/"), // ← শুধু "/" চেক
  statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
});
```

`startsWith("/")` চেক করে, কিন্তু:

- `//evil.com` → protocol-relative URL → **ব্রাউজার evil.com-এ যায়**
- `/\evil.com` → ব্রাউজার normalize করে `//evil.com` → **একই ফলাফল**

**যাচাই:**

```
redirectSchema.safeParse({ fromPath: "/old", toPath: "//evil.com" })  → true  ❌
redirectSchema.safeParse({ fromPath: "/old", toPath: "/\\evil.com" }) → true  ❌
```

**ফেইল করা টেস্ট:** ২টি (`m2-audit-redirect.test.ts`)

**প্রস্তাবিত সমাধান:**

```ts
const internalPath = z
  .string()
  .min(2)
  .max(300)
  .startsWith("/")
  .refine((v) => !v.startsWith("//") && !v.startsWith("/\\"), {
    message: "Path must be a single-slash internal path",
  });

const redirectSchema = z.object({
  fromPath: internalPath,
  toPath: internalPath,
  statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
});
```

---

### BUG-005: ESLint `.open-next/**` ignore করছে না — ১২৪৫টি ভুয়া error

**Severity:** 🟡 **Medium (DX)**
**ফাইল:** `eslint.config.mjs`

**সমস্যা:** `globalIgnores`-এ `.next/**`, `out/**`, `build/**` আছে কিন্তু **`.open-next/**`নেই**। ফলে OpenNext build output-এর`.d.ts` ফাইলগুলো lint হচ্ছে:

```
E:\...\Burr-Pick\.open-next\cloudflare-templates\shims\empty.d.ts
E:\...\Burr-Pick\.open-next\cloudflare-templates\shims\env.d.ts
...
```

**ফলাফল:** `pnpm lint` **exit code 1** দেয় ১২৪৫টি ভুয়া error নিয়ে। এতে আসল error লুকিয়ে যায়।

**প্রস্তাবিত সমাধান:**

```js
globalIgnores([
  ".next/**",
  ".open-next/**",     // ← যোগ করুন
  "out/**",
  "build/**",
  "next-env.d.ts",
  "cloudflare-env.d.ts",
]),
```

---

### BUG-006: ৮টি React lint error — `setState` in effect

**Severity:** 🟡 **Medium (কোড কোয়ালিটি)**
**ফাইল:** ৭টি admin page + `theme-toggle.tsx`

**সমস্যা:** React 19-এর নতুন lint rule `react-hooks/set-state-in-effect` ভাঙছে:

| ফাইল                                    | লাইন                        |
| :-------------------------------------- | :-------------------------- |
| `admin/(protected)/affiliate/page.tsx`  | ৭০                          |
| `admin/(protected)/categories/page.tsx` | ৩১                          |
| `admin/(protected)/media/page.tsx`      | ৩১                          |
| `admin/(protected)/products/page.tsx`   | ৩৯                          |
| `admin/(protected)/redirects/page.tsx`  | ৩১                          |
| `admin/(protected)/settings/page.tsx`   | ৬০                          |
| `admin/(protected)/page.tsx`            | ১৩ (`Date.now()` in render) |
| `components/public/theme-toggle.tsx`    | ১২                          |

**মূল্যায়ন:** এগুলো **ফাংশনাল বাগ নয়** — শুধু performance warning। তবে lint fail করায় CI/CD-তে সমস্যা হবে।

**প্রস্তাবিত সমাধান (theme-toggle):**

```tsx
// ❌ এখন
const [mounted, setMounted] = React.useState(false);
React.useEffect(() => {
  setMounted(true);
}, []);

// ✅ ভালো
const [mounted, setMounted] = React.useState(false);
React.useEffect(() => {
  const id = requestAnimationFrame(() => setMounted(true));
  return () => cancelAnimationFrame(id);
}, []);
```

**অথবা** `eslint.config.mjs`-এ এই rule-টি `warn` করুন (Milestone 3-এ ঠিক করার জন্য)।

---

## ৪. 🟡 অন্যান্য পর্যবেক্ষণ

### OBS-001: CSP-তে `unsafe-eval` আছে

**ফাইল:** `next.config.ts` (লাইন ৯)

```ts
"script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com";
```

**মূল্যায়ন:** `unsafe-eval` XSS সুরক্ষা দুর্বল করে। Next.js production-এ সাধারণত লাগে না। **তবে** Turbopack dev mode-এ লাগতে পারে।

**প্রস্তাব:** Production-এ `unsafe-eval` বাদ দিন:

```ts
const isDev = process.env.NODE_ENV === "development";
const scriptSrc = isDev
  ? "'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com"
  : "'self' 'unsafe-inline' https://static.cloudflareinsights.com";
```

### OBS-002: `middleware.ts` এখনো deprecated

**ফাইল:** `src/middleware.ts`

Next.js 16 build warning দেয়: _"The 'middleware' file convention is deprecated. Please use 'proxy' instead."_

**মূল্যায়ন:** এখনো কাজ করছে, শুধু warning। Milestone 3-এ migrate করা যায়।

### OBS-003: `wrangler.jsonc`-এ placeholder `database_id`

```jsonc
"database_id": "00000000-0000-0000-0000-000000000000"
```

**মূল্যায়ন:** প্রত্যাশিত — Milestone 3-এ `wrangler d1 create burrpick-db` চালিয়ে আসল ID বসাতে হবে।

### OBS-004: `admin/(protected)/page.tsx`-এ `Date.now()` render-এ

```tsx
const sevenDaysAgo = Math.floor(Date.now() / 1000) - 7 * 86400;
```

**মূল্যায়ন:** Server Component-এ ঠিক আছে (প্রতি রিকোয়েস্টে নতুন), কিন্তু lint rule ভাঙে। `export const dynamic = "force-dynamic"` যোগ করলে স্পষ্ট হবে।

---

## ৫. ✅ Milestone 2-এ যা ভালোভাবে করা হয়েছে

| দিক                    | মূল্যায়ন                                                                                                  |
| :--------------------- | :--------------------------------------------------------------------------------------------------------- |
| **API auth layer**     | ✅ `requireAdminApi` (CSRF + session + D1 verify), `requireV1BearerAuth` (hash + timing-safe + rate limit) |
| **Login security**     | ✅ Rate limit (৫/১৫মিন), session rotation, IP hash, user-agent log                                         |
| **Kill Switch API**    | ✅ `confirm: "DISABLE"` বাধ্যতামূলক, `revalidatePath("/", "layout")`                                       |
| **FTS search**         | ✅ Token sanitization (`[^\w\s]` strip), `bm25()` ranking, published-only filter                           |
| **Cron endpoint**      | ✅ `CRON_SECRET` timing-safe compare, scheduled publish, IndexNow ping                                     |
| **Track-click beacon** | ✅ Rate limit (৬০/মিন), `cf-ipcountry`, 204 response, never throws                                         |
| **Media upload**       | ✅ MIME + size validation, R2 key generation, DB record                                                    |
| **Backup export**      | ✅ ৮টি টেবিল, admin-only                                                                                   |
| **API key management** | ✅ SHA-256 hash storage, revoke support                                                                    |
| **Public pages**       | ✅ ৮টি intent route + ৬টি legal + search + RSS + sitemap + robots                                          |
| **Article layout**     | ✅ TOC, verdict, comparison, pros/cons, video, sticky CTA, JSON-LD                                         |
| **Amazon button**      | ✅ `rel="nofollow sponsored noopener"`, `sendBeacon` tracking                                              |
| **Admin UI**           | ✅ ১০টি পেজ, TipTap editor, SERP preview, Safety Center                                                    |
| **Sonner Toaster**     | ✅ `admin/layout.tsx`-এ mounted                                                                            |
| **Template assets**    | ✅ `public/` পরিষ্কার, README প্রকৃত                                                                       |
| **Seed password**      | ✅ `SEED_ADMIN_PASSWORD` বাধ্যতামূলক (min 12 char)                                                         |
| **vitest config**      | ✅ `.mts` rename — ESM warning গেছে                                                                        |

---

## ৬. 📊 টেস্ট ফলাফল

```
Test Files  4 failed | 17 passed (21)
Tests       12 failed | 171 passed | 1 skipped (184)
```

| ফেইল করা ফাইল                   | ফেইল | কারণ       |
| :------------------------------ | :--- | :--------- |
| `m2-audit-url-scheme.test.ts`   | ৬    | 🔴 BUG-003 |
| `m2-audit-settings-url.test.ts` | ৩    | 🔴 BUG-003 |
| `m2-audit-redirect.test.ts`     | ২    | 🔴 BUG-004 |
| `m2-audit-validators.test.ts`   | ১    | 🔴 BUG-003 |

**নোট:** `m2-audit-validators.test.ts`-এর ১টি ফেইলও BUG-003-এর অংশ (`javascript:` in `featuredImageUrl`)।

**সব ফেইল = ২টি বাগের কারণে** (BUG-003 + BUG-004)।

---

## ৭. 🔧 প্রস্তাবিত অ্যাকশন প্ল্যান

### অগ্রাধিকার ১ (Milestone 3-এর আগে অবশ্যই)

| #   | কাজ                                                  | ফাইল                                                              | সময়     |
| :-- | :--------------------------------------------------- | :---------------------------------------------------------------- | :------- |
| 1   | `httpUrl` helper তৈরি + ৯টি ফিল্ডে প্রয়োগ (BUG-003) | `src/lib/validators.ts`, `settings/route.ts`, `products/route.ts` | ৩০ মিনিট |
| 2   | Redirect path validation (BUG-004)                   | `src/app/api/admin/redirects/route.ts`                            | ১৫ মিনিট |
| 3   | ESLint-এ `.open-next/**` ignore (BUG-005)            | `eslint.config.mjs`                                               | ২ মিনিট  |

### অগ্রাধিকার ২ (Milestone 3-এ)

| #   | কাজ                                           | ফাইল                |
| :-- | :-------------------------------------------- | :------------------ |
| 4   | React `setState` in effect ঠিক করুন (BUG-006) | ৮টি ফাইল            |
| 5   | Production-এ `unsafe-eval` বাদ                | `next.config.ts`    |
| 6   | `middleware.ts` → `proxy.ts`                  | `src/middleware.ts` |
| 7   | `wrangler.jsonc`-এ আসল `database_id`          | `wrangler.jsonc`    |

---

## ৮. 📁 নতুন অডিট টেস্ট ফাইল

```
tests/unit/
├── m2-audit-style-fix.test.ts       (20 টেস্ট, সব পাস) ← BUG-001 যাচাই
├── m2-audit-asin-fix.test.ts        (17 টেস্ট, সব পাস) ← BUG-002 যাচাই
├── m2-audit-validators.test.ts      (11 টেস্ট, 1 ফেইল) ← BUG-003
├── m2-audit-url-scheme.test.ts      (8 টেস্ট, 6 ফেইল)  ← BUG-003
├── m2-audit-settings-url.test.ts    (3 টেস্ট, 3 ফেইল)  ← BUG-003
└── m2-audit-redirect.test.ts        (3 টেস্ট, 2 ফেইল)  ← BUG-004
```

**মোট:** ৬২টি নতুন টেস্ট কেস।

---

## ৯. 🎬 সিদ্ধান্ত

### Milestone 2 স্ট্যাটাস

| দিক                    | মূল্যায়ন                            |
| :--------------------- | :----------------------------------- |
| **ফিচার সম্পূর্ণতা**   | ✅ **১০০%** — সব টাস্ক সম্পন্ন       |
| **আগের বাগ ফিক্স**     | ✅ **১০০%** — BUG-001, BUG-002 ঠিক   |
| **নতুন সিকিউরিটি বাগ** | 🔴 **২টি High** (BUG-003, BUG-004)   |
| **কোড কোয়ালিটি**      | 🟡 ৮টি lint error + ১টি config ইস্যু |
| **Build ও Deploy**     | ✅ Next.js + OpenNext দুটোই পাস      |

### আমার সুপারিশ

> **BUG-003 ও BUG-004 এখনই ঠিক করুন** (~৪৫ মিনিট)। কারণ:
>
> - **BUG-003** → Stored XSS — admin compromised হলে পুরো সাইটে malicious script ছড়াবে
> - **BUG-004** → Open Redirect — ফিশিং অ্যাটাক, Google-এর কাছে spammy সিগন্যাল
>
> **BUG-005** (ESLint ignore) ২ মিনিটের কাজ — এখনই করুন, নাহলে আসল error লুকিয়ে থাকবে।
>
> **BUG-006** (React lint) Milestone 3-এ ঠিক করা যায় — ফাংশনাল সমস্যা নয়।

### Milestone 3 শুরু করার আগে

Milestone 3-এ deploy করবেন। Deploy-এর আগে **BUG-003 ও BUG-004 ঠিক করা বাধ্যতামূলক** — নাহলে production-এ সিকিউরিটি হোল থাকবে।

---

## ১০. সংযোজন: অডিট পদ্ধতি

| ধাপ | কী করেছি                                        |
| :-- | :---------------------------------------------- |
| 1   | `pnpm typecheck` — TypeScript যাচাই             |
| 2   | `pnpm lint` — ESLint (১২৪৫ ভুয়া error পাওয়া)  |
| 3   | `pnpm test` — ১৮৪টি টেস্ট                       |
| 4   | `pnpm build` — Next.js production build         |
| 5   | `pnpm cf:build` — OpenNext Cloudflare build     |
| 6   | BUG-001 ফিক্স কোড রিভিউ + ২০টি regression টেস্ট |
| 7   | BUG-002 ফিক্স কোড রিভিউ + ১৭টি regression টেস্ট |
| 8   | ৫০টি নতুন API route ম্যানুয়াল রিভিউ            |
| 9   | ২৫টি নতুন component ম্যানুয়াল রিভিউ            |
| 10  | Zod schema-র স্কিম ভ্যালিডেশন টেস্ট             |
| 11  | Redirect open-redirect টেস্ট                    |
| 12  | Secrets leak চেক                                |

---

## ১১. ✅ বাগ ফিক্সের বিস্তারিত (২০২৬-১২-১১)

### BUG-003 — URL scheme validation

**ফিক্স:** `src/lib/validators.ts`-এ দুটি শেয়ার্ড schema তৈরি করা হয়েছে:

```ts
export const httpUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "URL must use the http or https scheme.",
  });
```

**প্রয়োগ করা হয়েছে (৯টি ফিল্ড):**

| ফাইল                                  | ফিল্ড                                             |
| :------------------------------------ | :------------------------------------------------ |
| `src/lib/validators.ts`               | `products[].imageUrl`, `products[].affiliateUrl`  |
| `src/lib/validators.ts`               | `featuredImageUrl`, `canonicalUrl`                |
| `src/app/api/admin/settings/route.ts` | `logoUrl`, `youtubeChannelUrl`, `authorAvatarUrl` |
| `src/app/api/admin/products/route.ts` | `imageUrl`                                        |

**যাচাই:** `javascript:`, `data:`, `file:`, `vbscript:`, `ftp:`, uppercase `JAVASCRIPT:` — সব reject হয়। `http`/`https` গ্রহণযোগ্য।

---

### BUG-004 — Open redirect

**ফিক্স:** `src/lib/validators.ts`-এ:

```ts
export const internalPathSchema = z
  .string()
  .trim()
  .min(2)
  .max(300)
  .startsWith("/")
  .refine((value) => !value.startsWith("//") && !value.startsWith("/\\"), {
    message: "Path must be an internal single-slash path (no // or /\\).",
  });
```

**প্রয়োগ:** `src/app/api/admin/redirects/route.ts`-এ `fromPath` ও `toPath` দুটোতেই।

**যাচাই:** `//evil.com`, `/\evil.com`, `https://evil.com`, `javascript:alert(1)` — সব reject। `/reviews/x` গ্রহণযোগ্য।

---

### BUG-005 — ESLint ignore

**ফিক্স:** `eslint.config.mjs`-এ `globalIgnores`-এ যোগ করা হয়েছে:

```js
".open-next/**",
"cloudflare-env.d.ts",
"coverage/**",
"playwright-report/**",
"test-results/**",
```

**ফলাফল:** ১২৪৫টি ভুয়া error → **০**।

---

### BUG-006 — React `setState` in effect

**ফিক্স:** ৭টি admin page + `theme-toggle.tsx`-এ দুটি পরিবর্তন:

1. **`useCallback`** দিয়ে load ফাংশন wrap করা (stable dependency)
2. **`requestAnimationFrame`** দিয়ে effect body-তে synchronous `setState` এড়ানো

```tsx
const loadCategories = React.useCallback(async () => { ... }, []);

React.useEffect(() => {
  const frame = requestAnimationFrame(() => {
    void loadCategories();
  });
  return () => cancelAnimationFrame(frame);
}, [loadCategories]);
```

**আক্রান্ত ফাইল:** `affiliate`, `categories`, `media`, `products`, `redirects`, `settings`, `theme-toggle`

**Dashboard (`admin/(protected)/page.tsx`):** `Date.now()` সরাসরি render-এ কল হচ্ছিল। ফিক্স:

- `src/lib/utils.ts`-এ `unixSecondsDaysAgo(days)` helper যোগ
- Dashboard-এ `unixSecondsDaysAgo(7)` ব্যবহার

---

### BUG-007 (নতুন) — `@ts-expect-error` অপ্রয়োজনীয়

**সমস্যা:** `custom-worker.ts`-এ `// @ts-expect-error` ছিল। OpenNext build-এর পর `.open-next/worker.js` তৈরি হলে directive অপ্রয়োজনীয় হয়ে যায় → `TS2578: Unused '@ts-expect-error' directive` → **build fail**।

**ফিক্স:**

1. `src/types/open-next.d.ts` — ambient module declaration
2. `tsconfig.json` — `paths`-এ `"@open-next/worker": ["./.open-next/worker.js"]`
3. `custom-worker.ts` — `import openNextHandler from "@open-next/worker"`

**ফলাফল:** typecheck ও build দুটোই পাস, build-এর আগে ও পরে।

---

## ১২. 📁 নতুন টেস্ট ফাইল (ফিক্সের পর)

```
tests/unit/
├── m2-fix-schemas.test.ts    (16 টেস্ট, সব পাস) ← BUG-003 + BUG-004 regression
```

**মোট টেস্ট:** ২০০ (১৯৯ পাস + ১ skipped)

---

## ১৩. 🎬 Milestone 2 — চূড়ান্ত স্ট্যাটাস

| দিক                  | ফলাফল                        |
| :------------------- | :--------------------------- |
| **ফিচার সম্পূর্ণতা** | ✅ **১০০%**                  |
| **সব বাগ ফিক্স**     | ✅ **৭/৭ ঠিক**               |
| **Typecheck**        | ✅ PASS                      |
| **Lint**             | ✅ PASS (0 error, 0 warning) |
| **Tests**            | ✅ PASS (১৯৯/২০০)            |
| **Next.js build**    | ✅ PASS                      |
| **OpenNext build**   | ✅ PASS                      |

> **Milestone 2 সম্পূর্ণ ও প্রোডাকশন-রেডি।** Milestone 3 (writer ইন্টিগ্রেশন + Cloudflare deploy) শুরু করা যেতে পারে।

---

**রিপোর্ট শেষ।**
