# Milestone 3 — ডিপ্লয় রিপোর্ট

> **তারিখ:** ২০২৬-১২-১১
> **স্ট্যাটাস:** 🟢 **Worker লাইভ** — custom domain বাকি (DNS record সমস্যা)

---

## ১. ✅ সম্পন্ন কাজ

| #   | কাজ                                  | ফলাফল                                     |
| :-- | :----------------------------------- | :---------------------------------------- |
| 1   | `wrangler.jsonc`-এ আসল `database_id` | ✅ `f5e8bddc-4abc-4aee-9323-0de4420dbbe8` |
| 2   | ডুপ্লিকেট D1/R2 binding সরানো        | ✅ পরিষ্কার                               |
| 3   | Remote D1 migration                  | ✅ ২২টি টেবিল (১৪ core + FTS5 shadow)     |
| 4   | Remote D1 seed                       | ✅ ৬ ক্যাটাগরি + ১ admin + ১ product      |
| 5   | `vars` যোগ (site URL, media URL)     | ✅ `wrangler.jsonc`-এ                     |
| 6   | OpenNext build                       | ✅ সফল                                    |
| 7   | Cloudflare Workers deploy            | ✅ লাইভ                                   |
| 8   | Admin login টেস্ট                    | ✅ HTTP 200                               |
| 9   | সব পাবলিক রুট                        | ✅ HTTP 200                               |

### লাইভ URL

**https://burrpick.robin-pass36.workers.dev**

---

## ২. 🔴 ডিপ্লয়ের সময় পাওয়া ও ঠিক করা বাগ

### BUG-008: `custom-worker.ts`-এ `fetch` binding হারানো

**সমস্যা:** `fetch: openNextHandler.fetch` — method reference হিসেবে দিলে `this` binding হারায় → সব রুট 404।

**ফিক্স:**

```ts
fetch: (request, env, ctx) => openNextHandler.fetch(request, env, ctx),
```

### BUG-009: `/admin/posts/new` build-এ prerender

**সমস্যা:** `D1_ERROR: no such table: categories` — build-এর সময় DB নেই।

**ফিক্স:** `export const dynamic = "force-dynamic"` যোগ।

### BUG-010: `NEXT_PUBLIC_SITE_URL` vars অনুপস্থিত

**সমস্যা:** sitemap-এ `http://localhost:3000` দেখাচ্ছিল।

**ফিক্স:** `wrangler.jsonc`-এ `vars` ব্লক যোগ।

### BUG-011: sitemap/robots ISR cache-এ আটকে থাকা

**সমস্যা:** `revalidate = 3600` + R2 ISR cache → পুরোনো URL সার্ভ হচ্ছে।

**ফিক্স:**

- `sitemap.ts` ও `robots.ts` → `export const dynamic = "force-dynamic"`
- `NEXT_INC_CACHE_R2_PREFIX` env var দিয়ে cache prefix বদলানো

### BUG-012: Homepage-এ categories render হচ্ছে না

**সমস্যা:** `revalidate = 3600` ISR cache-এ seed-এর আগের খালি snapshot আটকে ছিল।

**ফিক্স:**

- `(public)/page.tsx` → `export const dynamic = "force-dynamic"`
- `(public)/layout.tsx` → `Promise.allSettled` (এক query fail করলে অন্যটা বাঁচে) + error logging

---

## ৩. 🟡 বাকি কাজ — Custom Domain

### সমস্যা

`burrpick.com`-এ **আগের DNS record** (A record) আছে যা 522 দিচ্ছে। Cloudflare Workers custom domain যোগ করতে গেলে:

```
Hostname 'burrpick.com' already has externally managed DNS records (A, CNAME, etc).
Delete them first or try a different hostname. [code: 100117]
```

### সমাধান (আপনাকে করতে হবে)

**Cloudflare Dashboard → burrpick.com → DNS → Records**

1. `burrpick.com` (root/@) এর **A record** ডিলিট করুন
2. `www` এর কোনো record থাকলে ডিলিট করুন
3. তারপর আমাকে বলুন — আমি `wrangler deploy --domain burrpick.com` চালাব

**অথবা** সরাসরি Dashboard থেকে:

- Workers & Pages → `burrpick` → Settings → Domains & Routes → **Add Custom Domain** → `burrpick.com`

### R2 Custom Domain (`media.burrpick.com`)

**Cloudflare Dashboard → R2 → burrpick-media → Settings → Custom Domains → Connect Domain** → `media.burrpick.com`

---

## ৪. 📊 বর্তমান লাইভ স্ট্যাটাস

| রুট                           | স্ট্যাটাস                             |
| :---------------------------- | :------------------------------------ |
| `/`                           | ✅ 200                                |
| `/about`                      | ✅ 200                                |
| `/how-we-test`                | ✅ 200                                |
| `/affiliate-disclosure`       | ✅ 200                                |
| `/privacy-policy`             | ✅ 200                                |
| `/terms`                      | ✅ 200                                |
| `/contact`                    | ✅ 200                                |
| `/search`                     | ✅ 200                                |
| `/sitemap.xml`                | ✅ 200 (সঠিক URL)                     |
| `/robots.txt`                 | ✅ 200 (সঠিক URL)                     |
| `/rss.xml`                    | ✅ 200                                |
| `/admin/login`                | ✅ 200                                |
| `/category/espresso-machines` | ✅ 200                                |
| `/api/v1/health`              | ✅ 401 (Bearer key লাগে — প্রত্যাশিত) |

### Admin credentials

|              |                                                         |
| :----------- | :------------------------------------------------------ |
| **URL**      | `https://burrpick.robin-pass36.workers.dev/admin/login` |
| **Email**    | `admin@burrpick.com`                                    |
| **Password** | `Hg2Xttwxj-M6vGloXk4ToDZN`                              |

> ⚠️ **এই পাসওয়ার্ড পরিবর্তন করুন** — `/admin/settings`-এ এখনো password change UI নেই, তাই পরে যোগ করতে হবে। আপাতত এটি সংরক্ষিত রাখুন।

---

## ৫. 🎯 পরবর্তী ধাপ

### আপনার কাজ (৫ মিনিট)

1. **DNS record ডিলিট করুন** — Cloudflare Dashboard → burrpick.com → DNS → Records → A record মুছুন
2. **R2 custom domain যোগ করুন** — R2 → burrpick-media → Settings → Custom Domains → `media.burrpick.com`
3. আমাকে জানান

### আমার কাজ (আপনার জানানোর পর)

1. `wrangler deploy --domain burrpick.com` চালানো
2. `www` → root redirect rule
3. `media.burrpick.com` যাচাই
4. SSL/TLS Full (Strict) যাচাই
5. Custom domain-এ smoke test
6. `burrpick-writer` রেপো তৈরি + বাগ ফিক্স

---

## ৬. 📝 নোট

- **ISR cache prefix:** `incremental-cache-v6` (পরিবর্তন করলে পুরোনো cache bypass হয়)
- **Cron triggers:** `*/15 * * * *` (scheduled publish) + `0 3 * * *` (daily)
- **Secrets:** ৫টি সেট করা আছে (SESSION_SECRET, API_KEY_SALT, INDEXNOW_KEY, CRON_SECRET, CREATORS_API_ENABLED)
- **Vars:** NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_MEDIA_URL, CREATORS_API_ENABLED, NEXT_INC_CACHE_R2_PREFIX

---

**রিপোর্ট শেষ।** DNS record ডিলিট করলেই custom domain লাইভ হবে।
