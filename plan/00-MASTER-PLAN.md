# 00 — Master Plan: `burrpick.com` (Production Build-Ready v4)

> **Single Source of Truth:** এই `plan/` ফোল্ডারের `00` থেকে `06`—মোট ৭টি ফাইলই পুরো প্রজেক্টের একমাত্র চূড়ান্ত, বাগ-মুক্ত ও সামঞ্জস্যপূর্ণ ব্লুপ্রিন্ট। ডুপ্লিকেট/অসামঞ্জস্যপূর্ণ ফাইল সরানো হয়েছে যাতে কোডিংয়ের সময় কোনো বিভ্রান্তি না থাকে।
> **ডোমেইন:** `burrpick.com` | **প্রজেক্ট রুট:** `E:\Mission404\NextJs\Amazon Site\Burr-Pick` | **তারিখ:** ২০২৬-১২-১০

---

## ১. মডিউল সূচি (Plan Index)

| ফাইল | দায়িত্ব |
| :--- | :--- |
| **`00-MASTER-PLAN.md`** | এক্সিকিউটিভ সিদ্ধান্ত, স্কোপ ও নন-গোল, Amazon কমপ্লায়েন্স, 🛡️ Affiliate Safety Center (Kill Switch), সম্পূর্ণ ফেজ রোডম্যাপ |
| **`01-ARCHITECTURE-AND-DB.md`** | সিস্টেম আর্কিটেকচার (`custom-worker.ts` + OpenNext + Cron), ফোল্ডার/ফাইল ট্রি, **১৪টি টেবিলের পূর্ণ DDL** (Indexes + FTS5 + Safety Center), Auth (PBKDF2 100k cap), Security ও 10ms CPU Guardrails |
| **`02-SEO-AND-CONTENT-ENGINE.md`** | Intent-Separated URLs (`/best/[slug]`), JSON-LD `@graph`, Optional Creators API + Simplified OneLink, E-E-A-T, প্রথম ৩০ পোস্টের কনটেন্ট ক্যালেন্ডার |
| **`03-UI-DESIGN-SYSTEM.md`** | `Newsreader` + `Inter` + `JetBrains Mono`, Warm Espresso (`#6F4E37`) থিম, `shadcn/ui`, `.abw-*` Dark-Mode সেফ ক্লাস, কম্পোনেন্ট স্পেকস ও `/admin` UX |
| **`04-WRITER-INTEGRATION.md`** | ডেডিকেটেড `burrpick-writer` (WordPress মুক্ত), কোডবেস বাগ ফিক্স, সম্পূর্ণ `/api/v1/*` ও `/api/admin/*` API কন্ট্রাক্ট, `nextjs_publisher.py` ও optional `creators_api.py` |
| **`05-DEPLOY-AND-OPERATIONS.md`** | প্রোডাকশন কনফিগ টেমপ্লেট (`wrangler.jsonc`, `custom-worker.ts`, `open-next.config.ts`, `drizzle.config.ts`, `.gitignore`), সেটআপ গাইড, ডিপ্লয়, রোলব্যাক, অপারেশনস ও VPS মাইগ্রেশন |
| **`06-TESTING-AND-QA.md`** | Vitest Unit, Wrangler/Miniflare Integration, Playwright E2E, 10ms CPU প্রোফাইলিং, সিকিউরিটি/CSP অডিট, বাগ ট্র্যাকিং ও Pre-Launch QA চেকলিস্ট |

---

## ২. চূড়ান্ত সিদ্ধান্ত (Executive Summary — Verified)

| বিষয় | চূড়ান্ত সিদ্ধান্ত | মূল কারণ |
| :--- | :--- | :--- |
| **নিশ** | **Coffee & Espresso** (Kitchen — **৪.৫%** কমিশন) | হাই-টিকেট প্রোডাক্ট (`$150–$900+`), সর্বোচ্চ Kitchen কমিশন, Evergreen চাহিদা, YouTube ভিডিওর জন্য সেরা |
| **ডোমেইন ও প্রজেক্ট** | **`burrpick.com`** (`media.burrpick.com`), রুট ফোল্ডার: `Burr-Pick/` | ছোট (৮ অক্ষর), ইউনিক, `"burr"` কফি/এসপ্রেসো নিশে শক্তিশালী টপিক্যাল সিগন্যাল |
| **ফ্রেমওয়ার্ক** | **Next.js 15 (App Router) + TypeScript (strict) + Tailwind CSS v4 + shadcn/ui** | এক কোডবেসে পাবলিক SEO সাইট + Custom `/admin` CMS + `/api/v1/*` |
| **হোস্টিং ও ক্যাশ** | **Cloudflare Workers (`@opennextjs/cloudflare` + `custom-worker.ts`) + R2 ISR Cache** | ফ্রি প্ল্যানে Commercial/Affiliate বৈধ; US/CA/UK-তে ~15–30ms Edge রেসপন্স; ISR-এ ~0ms CPU |
| **ডাটাবেস ও ORM** | **Cloudflare D1 (SQLite — ১৪টি টেবিল) + Drizzle ORM** | ০ms ল্যাটেন্সি, ফ্রি 5GB ও 5M reads/day, `wrangler d1 export` ব্যাকআপ |
| **মিডিয়া স্টোরেজ** | **Cloudflare R2 (`MEDIA_BUCKET` → `media.burrpick.com`)** + আলাদা **`NEXT_INC_CACHE_R2_BUCKET`** | ফ্রি ১০ GB, **$0 egress fee**, S3-compatible (VPS-এ সহজ মাইগ্রেশন) |
| **অথেনটিকেশন** | **Custom Web-Crypto Auth** (`PBKDF2-SHA256` **100,000 iterations** + `HMAC-SHA256` Cookie) | Cloudflare `workerd`-এর 100k PBKDF2 হার্ড লিমিট ও 10ms CPU লিমিটের সাথে ১০০% নিরাপদ |
| **HTML Sanitizer** | **`purify-edge` + `dompurify`** (NO `isomorphic-dompurify` / `jsdom`) | `isomorphic-dompurify` Workers-এ ক্র্যাশ করে; `purify-edge` Edge-নেটিভ ও হালকা |
| **URL স্ট্রাকচার** | `/best/[slug]`, `/reviews/[slug]`, `/compare/[slug]`, `/how-to/[slug]`, `/guides/[slug]`, `/category/[slug]` | Search Intent আলাদা, কোনো ডুপ্লিকেট `/best/best-` নেই, GSC ফোল্ডার অ্যানালাইসিস |
| **অ্যানালিটিক্স** | **Cloudflare Web Analytics** + **Google Search Console** + **Bing Webmaster** (~~GA4~~ বাদ) | কুকি-লেস, GDPR consent banner ছাড়াই চলে, পেজ স্পিডে ০ প্রভাব |
| **Creators API** | **Optional (Feature Flag `CREATORS_API_ENABLED=false` ডিফল্ট)** | শুরুতে `manual_products` দিয়ে চলবে; ৩০ দিনে ১০+ sale হলে শুধু secret বদলালেই অটো চালু |
| **Writer সফটওয়্যার** | আলাদা রেপো **`burrpick-writer`** (WordPress সাপোর্ট সম্পূর্ণ বাদ; Scrape শুধু internal ডেটার জন্য) | ক্লিন কোডবেস; সাইটে কখনো স্ক্র্যাপ করা ছবি বা স্ট্যাটিক দাম দেখানো হবে না |
| **🛡️ Safety Center** | **Kill Switch (Global Tag Override + Inline HTML Tag Engine + Bulk Replace + Audit Log)** | এক ক্লিকে স্ট্রাকচার্ড কার্ড **এবং** আর্টিকেল বডির সব Amazon লিংক tag-মুক্ত করা যাবে |

---

## ৩. প্রজেক্ট স্কোপ ও নন-গোল (v1)

### ইন স্কোপ (v1 লঞ্চ)
1. পাবলিক SEO সাইট: Homepage, `/best/[slug]`, `/reviews/[slug]`, `/compare/[slug]`, `/how-to/[slug]`, `/guides/[slug]`, `/category/[slug]`, `/search` (D1 FTS5)।
2. ৬টি ট্রাস্ট/লিগ্যাল পেজ: `/about`, `/how-we-test`, `/affiliate-disclosure`, `/privacy-policy`, `/terms`, `/contact`।
3. `/admin` CMS: Dashboard, Post Manager, TipTap + Raw HTML Editor, Live SERP Preview, Schedule Picker, Categories, R2 Media Library, Manual Products Manager, 301 Redirect Manager, **🛡️ Affiliate Safety Center**, Settings & 1-Click Backup Export।
4. `/api/v1/*` (`burrpick-writer` ইন্টিগ্রেশন) + `custom-worker.ts` Cron (Scheduled Publish + IndexNow)।
5. Dynamic `sitemap.xml`, `robots.txt`, `rss.xml`, `manifest.ts`, JSON-LD `@graph`, Simplified OneLink + Click Beacon।
6. Dark/Light মোড টগল (Light Default, Warm Espresso থিম)।

### নন-গোল (v1-এ সচেতনভাবে বাদ)
- পাবলিক ইউজার অ্যাকাউন্ট/কমেন্ট সিস্টেম (v2)
- নিউজলেটার সিস্টেম ও A/B টেস্টিং (v2)
- Google Analytics 4 / কুকি ব্যানার (Cloudflare Web Analytics যথেষ্ট)
- প্রাইস ট্র্যাকিং / প্রাইস অ্যালার্ট (Amazon পলিসিতে নিষিদ্ধ)
- WordPress সাপোর্ট (`burrpick-writer` শুধু এই সাইটের জন্য)

---

## ৪. 🔴 ক্রিটিক্যাল Amazon কমপ্লায়েন্স বেসলাইন

1. **Website List ও Tracking ID:** ১০–১৫টি কোয়ালিটি পোস্ট লাইভ হওয়ার পর Approved Associates অ্যাকাউন্টে `Account Settings → Edit your website list`-এ `burrpick.com` যোগ করুন এবং সাইটের জন্য আলাদা Tracking ID (`burrpick-20`) তৈরি করুন।
2. **বাধ্যতামূলক Disclosure:** প্রতিটি পোস্টের উপরের দিকে এবং ফুটারে হুবহু থাকবে:
   > *"As an Amazon Associate I earn from qualifying purchases."*
   এবং প্রতিটি অ্যাফিলিয়েট লিংকে `rel="nofollow sponsored noopener"` + `target="_blank"`।
3. **Simplified OneLink (US + UK + Canada):**
   - Associates Central → Tools → OneLink → **Get Started** → Canada + UK নির্বাচন করে Save করুন।
   - US Associates-এর জন্য Simplified OneLink-এ **আলাদা JS স্ক্রিপ্ট বসাতে হয় না** (একটি Store ID দিয়েই Amazon সার্ভার-সাইডে CA/UK/EU5 ম্যাপ করে)।
   - **শর্ত:** সরাসরি `https://www.amazon.com/dp/{ASIN}?tag={tag}` ব্যবহার করতে হবে—`/go/` ক্লোকিং বা Bitly শর্টনার নিষিদ্ধ। ক্লিক ট্র্যাকিং হবে `navigator.sendBeacon('/api/track-click')` দিয়ে।
4. **Creators API (PA-API 5 এখন deprecated):**
   - অফিশিয়াল API হলো **Creators API (OAuth 2.0)** — শর্ত: গত ৩০ দিনে ১০+ qualifying sale (rolling window)।
   - Caching রুল: Offers/Price সর্বোচ্চ **১ ঘণ্টা**, Images/Info সর্বোচ্চ **২৪ ঘণ্টা**। Amazon ইমেজ কখনো R2-তে কপি করা যাবে না।
   - `CREATORS_API_ENABLED=false` অবস্থায়: কোনো স্ট্যাটিক দাম দেখানো যাবে না (**"Check Price on Amazon"** বাটন) এবং ছবি হবে আপনার নিজের তোলা ফটো / YouTube ভিডিও স্ক্রিনশট (R2-তে)।
5. **Scrape ব্যবহারের কঠোর সীমা:** `burrpick-writer`-এ scrape শুধু ইন্টারনাল রিসার্চ/ড্রাফট তৈরির কাজে থাকবে—**কখনো স্ক্র্যাপ করা Amazon ইমেজ বা দাম সাইটে পাবলিশ করা হবে না।**

---

## ৫. 🛡️ Affiliate Safety Center (Kill Switch — Fixed Architecture)

Amazon অ্যাকাউন্ট সাময়িক suspend, warning বা ban হলে **১ ক্লিকে সব লিংক থেকে tag সরানো** এবং SEO/ভিজিটর অভিজ্ঞতা বাঁচানো:

1. **স্তর ১ (P0) — Global Runtime Tag Engine (স্ট্রাকচার্ড কার্ড + ইনলাইন বডি HTML দুটোতেই কাজ করে!):**
   - `site_settings.affiliate_mode` = `'active'` | `'disabled'`।
   - স্ট্রাকচার্ড কম্পোনেন্ট (`QuickVerdict`, `ProductCard`, `ComparisonTable`, `AmazonButton`) সবসময় `buildAmazonUrl(asin, settings)` ব্যবহার করে।
   - **গুরুত্বপূর্ণ ফিক্স:** আর্টিকেলের বডি (`contentHtml`)-এর ভেতরে থাকা ইনলাইন Amazon লিংকগুলোতেও `applyAffiliateModeToHtml(html, settings)` রেন্ডার/ISR বিল্ডের সময় (`<0.2ms`) অটোমেটিক `tag=...` বসাবে বা মুছে দেবে! ফলে `EMERGENCY DISABLE ALL TAGS` (`confirm: "DISABLE"`) চাপলে **একটিও ইনলাইন বা কার্ড লিংকে tag থাকবে না**—আবার লিংকও ভাঙবে না!
2. **স্তর ২ (P1) — Bulk Tag Replace (Preview → Apply):** `contentHtml` ও `productsJson`-এ পুরোনো tag → নতুন tag পরিবর্তন।
3. **স্তর ৩ (P2) — Link Health & Tag Change Log (+ Undo):** মোট লিংক, ভাঙা ASIN চেক ও পরিবর্তনের অডিট লগ।

---

## ৬. এন্ড-টু-এন্ড ইমপ্লিমেন্টেশন রোডম্যাপ (১০ ফেজ)

| ফেজ | শিরোনাম | প্রধান ডেলিভারেবল ও Acceptance |
| :--- | :--- | :--- |
| **Phase 0** | প্রস্তুতি | ডোমেইন (`burrpick.com`) কেনা, Cloudflare DNS, Tracking ID (`burrpick-20`), USPTO ও `@burrpick` চেক |
| **Phase 1** | Next.js স্ক্যাফোল্ড (`Burr-Pick/`) | Next.js 15 + TS + Tailwind v4 + shadcn/ui + `@opennextjs/cloudflare` + `custom-worker.ts` + `wrangler.jsonc` + `env.ts` + Vitest/Playwright |
| **Phase 2** | D1 ডাটাবেস ও ডেটা লেয়ার | Drizzle **১৪টি টেবিল** + Indexes + FTS5 + `migrations/` + `queries/*` + `scripts/seed.ts` |
| **Phase 3** | Auth ও সিকিউরিটি | Web-Crypto `PBKDF2 (100k)` + `HMAC-SHA256` Cookie + Rate Limit + CSRF + `next.config.ts` Headers/CSP + Thin `middleware.ts` |
| **Phase 4** | Post Processor ও SEO ইঞ্জিন | `purify-edge` Sanitizer + `.abw-*` Mapper + `applyAffiliateModeToHtml` + TOC/FAQ/WordCount + `schema-jsonld.ts` + `slug.ts` |
| **Phase 5** | R2 মিডিয়া ও প্রোডাক্ট লেয়ার | `MEDIA_BUCKET` (`media.burrpick.com`) + `/api/admin/media` + `manual_products` + Optional `creators-api.ts` (Feature Flag) |
| **Phase 6** | পাবলিক এডিটোরিয়াল UI | `Newsreader`/`Inter`/`JetBrains Mono`, Warm Espresso থিম, Homepage, সব Intent Routes, Legal Pages, Lite YouTube, `sitemap.ts`, `robots.ts`, `rss.xml` |
| **Phase 7** | Custom Admin Panel + 🛡️ Safety Center | Dashboard, Post DataTable, TipTap/HTML Editor, Live SERP Preview, Schedule Picker, Media/Categories/Manual Products/Redirects, **Kill Switch**, 1-Click Backup |
| **Phase 8** | `/api/v1/*` ও Cron Worker | Bearer Auth (`api_keys`) + Zod Validation + `custom-worker.ts` `scheduled()` Cron (Publish + Revalidate + IndexNow) |
| **Phase 9** | `burrpick-writer` (আলাদা রেপো) | WordPress কোড রিমুভ, `best99-20` ফিক্স, `nextjs_publisher.py`, Optional `creators_api.py`, `rel="sponsored"`, `.abw-*`, E2E পোস্ট টেস্ট |
| **Phase 10** | প্রোডাকশন ডিপ্লয় ও লঞ্চ | Remote D1 Migrate + Secrets + Deploy + Custom Domains + ১০–১৫ পোস্ট + GSC/Bing + Associates Website List + OneLink |
