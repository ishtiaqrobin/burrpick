# 06 — Testing Strategy, Runtime Verification, Security Audit & Pre-Launch QA

প্রোডাকশনে ডিপ্লয় করার আগে এবং প্রতিটি ফেজ শেষে **কীভাবে বাগ, সিকিউরিটি ফ্ল, SEO ভুল এবং Cloudflare Workers রানটাইম লিমিট (10ms CPU / 100k PBKDF2)** টেস্ট করবেন তার সম্পূর্ণ গাইড।

---

## ১. ৪-স্তরের টেস্টিং আর্কিটেকচার

### ১.১ Unit Tests (`Vitest` — টার্গেট ৯০%+ কোর লাইব্রেরি কভারেজ)

| টেস্ট ফাইল (`tests/unit/`) | বাধ্যতামূলক টেস্ট কেস |
| :--- | :--- |
| **`auth.test.ts`** | PBKDF2-SHA256 `100,000` ইটারেশন হার্ডক্যাপ (100k-এর বেশি দিলে error throw করে), constant-time password verify, HMAC-SHA256 cookie sign/verify/tamper reject, session expiry |
| **`post-processor.test.ts`** | `purify-edge` XSS ব্লক (`<script>`, `onerror=`, `javascript:` href), inline `background:white; color:#111` → `.abw-*` ম্যাপ, সব Amazon লিংকে `rel="nofollow sponsored noopener"`, H2/H3 ID ইনজেকশন + TOC এক্সট্র্যাক্ট, `contentText` ও `wordCount` |
| **`amazon-link.test.ts`** | `buildAmazonUrl()` (`active` বনাম `disabled` mode), `applyAffiliateModeToHtml()` **ইনলাইন বডি HTML লিংকগুলোতে** tag যোগ/রিমুভ, URL-encoded `tag%3D`, `extractAsin()` |
| **`slug.test.ts`** | `slugify()`, ডুপ্লিকেট প্রিফিক্স রিমুভ (`roundup` + `best-espresso-machines` → `espresso-machines`, `howto` + `how-to-dial-in` → `dial-in`), `RESERVED_SLUGS` ব্লক, unique `-2` suffix |
| **`seo.test.ts`** | `buildMetadata()` canonical সবসময় `https://burrpick.com/${routePrefix}/${slug}` দেয়, title ≤ 60 / description ≤ 155 truncation, OG & Twitter cards |
| **`schema-jsonld.test.ts`** | ৭টি `postType`-এর প্রতিটি `@graph` (Article, Product+Review, ItemList, HowTo, FAQPage, VideoObject, BreadcrumbList, Organization, Person) ভ্যালিড JSON |
| **`product-source.test.ts`** | `CREATORS_API_ENABLED=false` → `manual_products`; `true` → OAuth token cache, 1h offer TTL, 24h info TTL, API 429 backoff ও graceful fallback |
| **`rate-limit.test.ts`** | Sliding window, limit exceed → `429`, window reset |

### ১.২ Integration Tests (`Vitest` + Local Wrangler/Miniflare D1 & R2)

| টেস্ট ফাইল (`tests/integration/`) | টেস্ট কেস |
| :--- | :--- |
| **`api-v1-posts.test.ts`** | `POST /api/v1/posts`: সঠিক Bearer key → `201`, ভুল/রিভোকড key → `401`, invalid Zod payload → `422`, duplicate slug → auto suffix, FTS5 ট্রিগার আপডেট যাচাই |
| **`api-media.test.ts`** | `POST /api/v1/media`: WebP আপলোড → R2 + D1 রো তৈরি; invalid MIME (`.exe`/`.svg`) → `422`; >5MB → `413/422`; ডিলিট → R2 ও D1 থেকে রিমুভ |
| **`admin-auth.test.ts`** | লগইন → HttpOnly cookie সেট; ৫ বার ভুল পাসওয়ার্ড → `429` লক; Cross-origin POST → CSRF `403` ব্লক; লগআউট → সেশন ডিলিট |
| **`affiliate-safety.test.ts`** | Kill Switch `toggle` (`confirm !== "DISABLE"` → `422`; `confirm: "DISABLE"` → `site_settings.affiliate_mode = 'disabled'` + `tag_change_log` এন্ট্রি); `preview-replace` → `bulk-replace` → `undo` |
| **`redirects-and-cron.test.ts`** | পোস্ট slug বদলালে auto `301` redirect এন্ট্রি + পুরোনো URL-এ `301` রেসপন্স; Cron ট্রিগার → `published_at <= now()` পোস্ট `published` হয় |

### ১.৩ End-to-End Tests (`Playwright`)

| টেস্ট ফাইল (`tests/e2e/`) | টেস্ট কেস |
| :--- | :--- |
| **`public-pages.spec.ts`** | Homepage, `/best/*`, `/reviews/*`, `/compare/*`, `/how-to/*`, `/guides/*`, `/category/*`, `/search`, ৬টি Legal পেজ — সব `200`, console error `0`, Dark/Light টগল, Mobile `375px` viewport |
| **`admin-flow.spec.ts`** | `/admin` (unauthenticated → `/admin/login` redirect) → login → create post → TipTap/HTML toggle → schedule → publish → public পেজে দৃশ্যমান |
| **`kill-switch.spec.ts`** | Public পোস্টে স্ট্রাকচার্ড কার্ড ও ইনলাইন HTML উভয় লিংকে `?tag=burrpick-20` আছে → Admin `/admin/affiliate`-এ `DISABLE` টাইপ করে Kill Switch অন → public পেজ রিফ্রেশে **একটি লিংকেও `?tag=` নেই** (লিংক সচল) → re-enable → tag ফিরে আসে |
| **`seo.spec.ts`** | প্রতিটি পেজে unique `<title>`, `<meta description>`, `<link rel="canonical">`, valid `<script type="application/ld+json">`, `/sitemap.xml` `200`, `/robots.txt` blocks `/admin`, `/api`, `/search`, `/search`-এ `noindex` |

### ১.৪ 🔴 Cloudflare `workerd` Parity Test (Local Node Trap এড়াতে বাধ্যতামূলক!)
> **কেন জরুরি:** লোকাল `pnpm dev` (Node.js)-এ `PBKDF2 > 100k`, `isomorphic-dompurify`, বা Workers 10ms CPU ধরা পড়ে না! তাই প্রতিটি মেজর ফেজের শেষে এবং ডিপ্লয়ের আগে:
1. `pnpm preview` (`opennextjs-cloudflare build && wrangler dev`) চালিয়ে আসল **`workerd`** রানটাইমে লগইন, পোস্ট সেভ, R2 আপলোড এবং Cron ম্যানুয়ালি ফায়ার করে টেস্ট করতে হবে।
2. `npx wrangler versions upload` দিয়ে **Cloudflare Preview URL**-এ লাইভ Edge এনভায়রনমেন্টে (আসল 10ms CPU ও 100k PBKDF2 পলিসির নিচে) স্মোক টেস্ট করতে হবে।

---

## ২. সিকিউরিটি, পারফরম্যান্স ও SEO ভেরিফিকেশন ম্যাট্রিক্স

| ক্যাটাগরি | টুল / পদ্ধতি | পাসিং টার্গেট |
| :--- | :--- | :--- |
| **Performance** | Lighthouse Mobile (Incognito) | Perf ≥ 95, SEO = 100, Accessibility ≥ 95, Best Practices ≥ 95 |
| **Core Web Vitals** | PageSpeed Insights | LCP < 2.0s, CLS < 0.05 (টার্গেট 0), INP < 200ms, TTFB < 100ms |
| **Security Headers** | `curl -I https://burrpick.com` + `curl -I https://burrpick.com/admin` | CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, এবং `/admin` + `/api`-তে `X-Robots-Tag: noindex, nofollow` |
| **CSP Check** | ব্রাউজার DevTools Console | কোনো CSP violation ছাড়াই R2 ইমেজ, Lite YouTube (`i.ytimg.com` + `youtube-nocookie.com`) ও Cloudflare Web Analytics লোড হয় |
| **Rich Results** | Google Rich Results Test | `Product`, `Review`, `FAQPage`, `VideoObject`, `BreadcrumbList` — Zero Errors |
| **XSS / Auth** | `<script>alert(1)</script>` ইনজেকশন, ভুল API Key, Cross-origin POST | Sanitized / `401` / `403` / `429` |

---

## ৩. বাগ ও ইস্যু ট্র্যাকিং টেমপ্লেট

```markdown
## Bug Report
- **ID:** BUG-001
- **Severity:** Critical (তাৎক্ষণিক) | High (১ দিন) | Medium (৩ দিন) | Low (পরের রিলিজ)
- **Area:** Public | Admin | Safety Center | API v1 | D1/R2 | Writer | Deploy
- **Environment:** local-node | wrangler-dev | preview | production
- **Steps to Reproduce:** 1. ... 2. ...
- **Expected vs Actual:** ...
- **Logs / Screenshot:** ...
```

---

## ৪. চূড়ান্ত Pre-Launch QA Sign-Off চেকলিস্ট

**Amazon কমপ্লায়েন্স ও Safety Center**
- [ ] প্রতিটি পোস্টের উপরে ও ফুটারে হুবহু: *"As an Amazon Associate I earn from qualifying purchases."*
- [ ] সব Amazon লিংকে `rel="nofollow sponsored noopener" target="_blank"`
- [ ] `CREATORS_API_ENABLED=false` অবস্থায় কোনো স্ট্যাটিক দাম ও স্ক্র্যাপ করা ছবি নেই
- [ ] Emergency Kill Switch টেস্টেড (স্ট্রাকচার্ড + ইনলাইন দুই ধরনের লিংক থেকেই tag সরে)
- [ ] ১০–১৫টি পোস্ট লাইভ হওয়ার পর Associates Website List-এ `burrpick.com` যোগ + Simplified OneLink (UK/CA) সক্রিয়

**SEO, টেকনিক্যাল ও ব্যাকআপ**
- [ ] সব canonical URL সঠিক (`https://burrpick.com/{routePrefix}/{slug}`) — কোনো `/best/best-` নেই
- [ ] `sitemap.xml`, `robots.txt`, `rss.xml`, `/{INDEXNOW_KEY}.txt` লাইভ ও ভ্যালিড
- [ ] `/admin`, `/api`, `/search` সব `noindex`
- [ ] Light Default + Dark Mode-এ `.abw-*` টেবিল, Pros/Cons ও CTA বাটন নিখুঁত
- [ ] `wrangler d1 export --remote` ও `/admin/settings` 1-click JSON ব্যাকআপ টেস্টেড

