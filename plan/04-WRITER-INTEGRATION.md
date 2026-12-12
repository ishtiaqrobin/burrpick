# 04 — `burrpick-writer` Upgrade & Complete API Contracts

বিদ্যমান [amazon-blog-writer](file:///e:/Mission404/NextJs/Amazon%20Site/amazon-blog-writer) কোডবেস অডিট করে পাওয়া বাগ/গ্যাপ ফিক্স, নতুন ডেডিকেটেড **`burrpick-writer`** রেপো (WordPress মুক্ত) এবং Next.js সাইটের সম্পূর্ণ API কন্ট্রাক্ট।

---

## ১. `amazon-blog-writer` অডিট ফিক্স (নতুন রেপো: `burrpick-writer`)

> **চূড়ান্ত সিদ্ধান্ত:** WordPress সাপোর্ট **সম্পূর্ণ বাদ**। আলাদা রেপো `burrpick-writer` শুধু `burrpick.com`-এর জন্য তৈরি হবে। Scrape রাখা হবে শুধুমাত্র ইন্টারনাল টাইটেল/স্পেকস পড়ার জন্য—**কখনো স্ক্র্যাপ করা ছবি বা স্ট্যাটিক দাম সাইটে পাবলিশ হবে না।**

| ফাইল | বর্তমান সমস্যা | চূড়ান্ত ফিক্স |
| :--- | :--- | :--- |
| `ez_writer/app.py` (L369–389) | `get_partner_tag()`-এ হার্ডকোডেড ফলব্যাক `'best99-20'`! | `'best99-20'` রিমুভ করে config থেকে বাধ্যতামূলক validation |
| `product_review.py` (L670, L790) | লিংকে শুধু `rel="nofollow"` (`sponsored` নেই) | সব মডিউলে `rel="nofollow sponsored noopener" target="_blank"` |
| `product_review.py`, `product_roundup.py` | ইনলাইন `background: white; color: #111; color: #2d3748` | সেম্যান্টিক `.abw-*` ক্লাস (+ Next.js-এ Save-time normalizer) |
| `product_review.py`, `product_roundup.py` | `seoDescription`, `focusKeyword`, `products`, `faqs` পাঠায় না | সব জেনারেটর থেকে স্ট্রাকচার্ড JSON মেটাডেটা পাঠানো |
| `buying_guide.py`, `qa_article.py` | ডিফল্ট Bing/DuckDuckGo ইমেজ স্ক্র্যাপ | ডিফল্ট `own_photos` বা `ai_image` (Google Imagen / OpenRouter Flux) |
| সব ১০+ আর্টিকেল মডিউল | প্রতিটি ফাইলে ডুপ্লিকেট `post_to_wordpress()` ও `upload_image_to_wordpress()` | WordPress কোড সম্পূর্ণ রিমুভ → একক শেয়ার্ড `ez_writer/nextjs_publisher.py` |
| `product_review.py` (L311) | শুধু scrape | Optional `ez_writer/creators_api.py` (`creators_api.enabled: false` ডিফল্ট, পরে `true` করা যাবে) |

---

## ২. সম্পূর্ণ API কন্ট্রাক্ট (Single Source of Truth)

সব API এরর ফরম্যাট একই হবে:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```
*(HTTP Codes: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED`, `500 INTERNAL`)*

### ২.১ `/api/v1/*` — `burrpick-writer` (Bearer Token via `api_keys` table)

1. **`GET /api/v1/health`** → `200 { "ok": true, "site": "burrpick.com", "version": "1.0.0", "time": 1765000000 }`
2. **`GET /api/v1/categories?search=...`** → `200 { "categories": [{ "id": 1, "name": "Espresso Machines", "slug": "espresso-machines" }] }`
3. **`POST /api/v1/categories`** → `{ "name": "Espresso Machines", "description": "..." }` → `201 { "id", "name", "slug" }`
4. **`POST /api/v1/media`** (`multipart/form-data`: `file` max 5MB `webp|jpeg|png|avif`, `alt?`) → R2 `MEDIA_BUCKET` আপলোড + D1 `media` ইনসার্ট → `201 { "id", "key", "url": "https://media.burrpick.com/..." }`
5. **`POST /api/v1/posts`** (Zod validated):
   ```json
   {
     "title": "Best Espresso Machines Under $500 (2026)",
     "slug": "espresso-machines-under-500",
     "postType": "roundup",
     "contentHtml": "<p>...</p>",
     "excerpt": "We tested 12 home espresso machines...",
     "categories": ["espresso-machines"],
     "featuredImageUrl": "https://media.burrpick.com/2026/12/hero.webp",
     "featuredImageAlt": "Espresso machines comparison",
     "youtubeVideoId": "abc123XYZ",
     "seoTitle": "7 Best Espresso Machines Under $500 (2026)",
     "seoDescription": "Compare the best espresso machines under $500...",
     "focusKeyword": "best espresso machine under 500",
     "status": "draft",
     "publishedAt": null,
     "rating": null,
     "verdictSummary": "Breville Bambino Plus is our top pick...",
     "products": [{ "asin": "B07JVD78TT", "name": "Breville Bambino Plus", "badge": "Best Overall", "rating": 4.8 }],
     "faqs": [{ "question": "Is $500 enough?", "answer": "Yes..." }]
   }
   ```
   - **Save-Time Processor (`src/lib/post-processor.ts`):**
     1. `postType` → `routePrefix` ম্যাপ (`roundup→best`, `review→reviews`, `comparison→compare`, `howto→how-to`, `buying_guide|info|qa→guides`)
     2. Slug normalize (ডাবল `best/best-` রোধ) + `reserved-slugs` চেক + ডুপ্লিকেট হলে `-2` সাফিক্স
     3. **`purify-edge` + `dompurify`** দিয়ে XSS Sanitization (NO `isomorphic-dompurify`!)
     4. ইনলাইন কালার → `.abw-*` ক্লাস ও সব Amazon লিংকে `rel="nofollow sponsored noopener" target="_blank"`
     5. `<h2>`/`<h3>`-এ `id` বসিয়ে `tocJson`, `contentText` (FTS5-এর জন্য), `wordCount`, `readingTimeMin` হিসাব
     6. D1 সেভ + `status === 'published'` হলে `revalidatePath()` ও IndexNow পিং
   - **Response (`201`):** `{ "id": 42, "slug": "espresso-machines-under-500", "routePrefix": "best", "status": "draft", "url": "https://burrpick.com/best/espresso-machines-under-500" }`

### ২.২ `/api/admin/*` (Session Cookie + CSRF Origin Check)

| Endpoint | Method | কাজ |
| :--- | :--- | :--- |
| `/api/admin/auth/login` | POST | `{ email, password }` → PBKDF2(100k) যাচাই + Rate Limit → Set-Cookie |
| `/api/admin/auth/logout` | POST | D1 session delete + cookie clear |
| `/api/admin/posts` | GET / POST | Filterable list / Create post |
| `/api/admin/posts/[id]` | GET / PATCH / DELETE | Single CRUD + slug বদলালে auto 301 redirect + revalidate |
| `/api/admin/products` | GET / POST / PATCH / DELETE | `manual_products` CRUD |
| `/api/admin/categories` | GET / POST / PATCH / DELETE | Categories CRUD |
| `/api/admin/media` | GET / POST / DELETE | R2 `MEDIA_BUCKET` + D1 `media` |
| `/api/admin/redirects` | GET / POST / DELETE | 301 Redirects CRUD |
| `/api/admin/api-keys` | GET / POST / DELETE | `burrpick-writer` Bearer keys তৈরি ও revoke |
| `/api/admin/affiliate/status` | GET | Current `affiliateMode`, tags, last change |
| `/api/admin/affiliate/toggle` | POST | `{ mode: 'active'\|'disabled', confirm: 'DISABLE'\|'ENABLE' }` → DB + `revalidatePath('/', 'layout')` |
| `/api/admin/affiliate/preview-replace` | POST | `{ oldTag, newTag }` → affected posts & links count |
| `/api/admin/affiliate/bulk-replace` | POST | `{ oldTag, newTag, confirm: true }` → update HTML + log + revalidate |
| `/api/admin/affiliate/health` | GET | Total links, withTag, withoutTag, invalid ASINs |
| `/api/admin/affiliate/undo` | POST | `{ logId }` → rollback last tag action |
| `/api/admin/settings` | GET / PATCH | `site_settings` CRUD |
| `/api/admin/backup` | GET | Full JSON snapshot download |
| `/api/admin/revalidate` | POST | Manual path/layout cache purge |

### ২.৩ পাবলিক ও ইন্টারনাল এন্ডপয়েন্ট
- **`GET /api/search?q=...`** — D1 `posts_fts` সার্চ (শুধু published পোস্ট)
- **`POST /api/track-click`** — Beacon `{ postId, asin, placement }` → Rate limit (60/min/IP) → `CF-IPCountry` সহ `click_events`-এ সেভ → `204 No Content`
- **`POST /api/revalidate`** (`Authorization: Bearer <CRON_SECRET>`) — Cron থেকে নির্দিষ্ট পাথ + `/sitemap.xml` রিভ্যালিডেট

---

## ৩. `burrpick-writer` নতুন মডিউল ও কনফিগ

- **`ez_writer/nextjs_publisher.py`:** `health()`, `get_or_create_category()`, `upload_media()`, `create_post()` (ডিফল্ট `status="draft"`)।
- **`ez_writer/creators_api.py` (Optional):** `CreatorsApiClient` (`OAuth 2.0`, 55-min token cache, `get_items`, `search_items`, 1 TPS throttle)।
- **`app_config.example.json`:**
  ```json
  {
    "nextjs_sites": [
      { "name": "BurrPick", "url": "https://burrpick.com", "api_key": "" }
    ],
    "selected_nextjs_site": 0,
    "partner_tags": [{ "id": "burrpick-20", "label": "BurrPick US" }],
    "selected_partner_tag": "burrpick-20",
    "creators_api": { "enabled": false, "client_id": "", "client_secret": "", "marketplace": "www.amazon.com" },
    "amazon_data_source": "scrape",
    "image_source": "own_photos",
    "default_post_status": "draft"
  }
  ```
- `internal_linking.py`-এ `https://burrpick.com/sitemap.xml` সেট করলেই অটো ইন্টারনাল লিংকিং কাজ করবে।
