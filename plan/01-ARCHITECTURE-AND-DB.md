# 01 — System Architecture, Folder Tree, Database Schema & Security

এই ডকুমেন্টে `Burr-Pick` প্রজেক্টের চূড়ান্ত প্রোডাকশন আর্কিটেকচার, ফোল্ডার/ফাইল ট্রি, **১৪টি টেবিলের পূর্ণ DDL**, সিকিউরিটি হার্ডেনিং এবং **Cloudflare Workers Free Plan (10ms CPU + 100k PBKDF2 cap)** গার্ডরেইল নির্ধারণ করা হয়েছে।

---

## ১. হাই-লেভেল সিস্টেম আর্কিটেকচার

```text
[ US / UK / CA Visitor & Googlebot ]
               │
               ▼
┌────────────────────────────────────────────────────────────────┐
│  Cloudflare Edge CDN + Workers (custom-worker.ts → OpenNext)   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Public Pages (/best, /reviews, /compare, /how-to, ...)   │  │
│  │ → Served via R2 Incremental Cache (ISR ≈ 0ms CPU)        │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────┐ ┌──────────────────────────────┐  │
│  │ Admin Panel (/admin/*)  │ │ Writer API (/api/v1/*)       │  │
│  │ Web-Crypto HMAC Cookie  │ │ Bearer API Key (api_keys DB) │  │
│  └───────────┬─────────────┘ └──────────────┬───────────────┘  │
│  ┌───────────┴──────────────────────────────┴───────────────┐  │
│  │ scheduled() Cron Handler (custom-worker.ts)              │  │
│  │ → Publish due scheduled posts → Revalidate → IndexNow    │  │
│  └───────────┬──────────────────────────────┬───────────────┘  │
└──────────────┼──────────────────────────────┼──────────────────┘
               │                              │
      ┌────────┴────────┐            ┌────────┴─────────┐
      ▼                 ▼            ▼                  ▼
[ Cloudflare D1 ]  [ R2: MEDIA ]  [ R2: ISR CACHE ] [ Amazon ]
 14 Tables + FTS5  media.burrpick  OpenNext Private  OneLink +
 (Drizzle ORM)     .com ($0 egr)   Incremental Cache Optional
                                                     Creators API
```

---

## ২. প্রোডাকশন ফোল্ডার ও ফাইল স্ট্রাকচার (`Burr-Pick/` রুট)

> **গুরুত্বপূর্ণ:** প্রজেক্টটি সরাসরি `E:\Mission404\NextJs\Amazon Site\Burr-Pick\` রুটেই থাকবে (ডাবল ফোল্ডার `Burr-Pick/burrpick` নয়)।

```text
E:\Mission404\NextJs\Amazon Site\
├── amazon-blog-writer\                  # মূল রেফারেন্স (আলাদা রেপো burrpick-writer হবে Phase 9-এ)
└── Burr-Pick\                           # ⭐ মূল Next.js Full-Stack Git Repo
    ├── .dev.vars                        # লোকাল secrets (gitignored)
    ├── .env.example
    ├── .gitignore                       # node_modules, .next, .open-next, .wrangler, .dev.vars
    ├── .prettierrc
    ├── eslint.config.mjs
    ├── components.json                  # shadcn/ui config
    ├── next.config.ts                   # images: { unoptimized: true }, Security Headers & CSP
    ├── open-next.config.ts              # @opennextjs/cloudflare + R2 Incremental Cache
    ├── custom-worker.ts                 # ⭐ OpenNext fetch + scheduled() Cron wrapper
    ├── wrangler.jsonc                   # main: ./custom-worker.ts, D1, 2x R2, Crons, nodejs_compat
    ├── drizzle.config.ts                # out: "./migrations"
    ├── tsconfig.json                    # strict: true
    ├── vitest.config.ts
    ├── playwright.config.ts
    ├── package.json
    ├── plan\                            # 00..06 চূড়ান্ত ব্লুপ্রিন্ট (Single Source of Truth)
    ├── migrations\                      # drizzle-kit generate আউটপুট (SQL migrations)
    ├── public\
    │   ├── favicon.ico
    │   ├── apple-touch-icon.png
    │   └── og-default.png
    ├── scripts\
    │   ├── seed.ts                      # লোকাল/ইনিশিয়াল ক্যাটাগরি + অ্যাডমিন সিড
    │   ├── hash-password.ts             # CLI helper: PBKDF2-SHA256 (100k) হ্যাশ জেনারেটর
    │   ├── backup.ts                    # wrangler d1 export র‍্যাপার
    │   └── check-links.ts               # Broken link / ASIN চেকার
    ├── tests\
    │   ├── unit\                        # post-processor, auth, schema-jsonld, slug, amazon-link, creators-api
    │   ├── integration\                 # api-v1-posts, api-media, admin-auth, affiliate-safety
    │   └── e2e\                         # public-pages, admin-flow, seo, kill-switch
    └── src\
        ├── middleware.ts                # Ultra-thin: X-Robots-Tag + Edge HMAC cookie presence check (NO D1!)
        ├── app\
        │   ├── layout.tsx               # Fonts, ThemeProvider, Cloudflare Analytics
        │   ├── globals.css              # Tailwind v4 @theme, Warm Espresso tokens, .abw-* styles
        │   ├── not-found.tsx            # 301 Redirect fallback check + SEO-friendly 404
        │   ├── error.tsx
        │   ├── sitemap.ts
        │   ├── robots.ts
        │   ├── manifest.ts
        │   ├── rss.xml\route.ts
        │   ├── [indexNowKey]\route.ts   # /{INDEXNOW_KEY}.txt ভেরিফিকেশন
        │   ├── (public)\
        │   │   ├── layout.tsx           # Header, Footer, Disclosure
        │   │   ├── page.tsx             # Editorial Homepage
        │   │   ├── best\[slug]\page.tsx        # Roundups (e.g. /best/espresso-machines-under-500)
        │   │   ├── reviews\[slug]\page.tsx     # Single Product Reviews
        │   │   ├── compare\[slug]\page.tsx     # Head-to-Head Comparisons
        │   │   ├── how-to\[slug]\page.tsx      # How-To & Troubleshooting
        │   │   ├── guides\[slug]\page.tsx      # Buying Guides, Info, Q&A
        │   │   ├── category\[slug]\page.tsx    # Topical Silo Hub
        │   │   └── search\page.tsx             # D1 FTS5 Search (noindex, follow)
        │   ├── (legal)\
        │   │   ├── layout.tsx
        │   │   ├── about\page.tsx
        │   │   ├── how-we-test\page.tsx
        │   │   ├── affiliate-disclosure\page.tsx
        │   │   ├── privacy-policy\page.tsx
        │   │   ├── terms\page.tsx
        │   │   └── contact\page.tsx
        │   ├── admin\
        │   │   ├── layout.tsx           # Server D1 session check + Sidebar
        │   │   ├── login\page.tsx
        │   │   ├── page.tsx             # Dashboard KPIs + Recent Clicks
        │   │   ├── posts\page.tsx
        │   │   ├── posts\new\page.tsx
        │   │   ├── posts\[id]\page.tsx
        │   │   ├── products\page.tsx    # Manual Products Manager (ASIN, specs, own image, rating)
        │   │   ├── categories\page.tsx
        │   │   ├── media\page.tsx
        │   │   ├── redirects\page.tsx
        │   │   ├── affiliate\page.tsx   # 🛡️ Affiliate Safety Center (Kill Switch)
        │   │   └── settings\page.tsx
        │   └── api\
        │       ├── v1\                  # burrpick-writer API (Bearer auth via api_keys)
        │       │   ├── health\route.ts
        │       │   ├── categories\route.ts
        │       │   ├── media\route.ts
        │       │   └── posts\route.ts
        │       ├── admin\               # Session cookie + CSRF Origin check
        │       │   ├── auth\login\route.ts
        │       │   ├── auth\logout\route.ts
        │       │   ├── posts\route.ts
        │       │   ├── posts\[id]\route.ts
        │       │   ├── products\route.ts
        │       │   ├── categories\route.ts
        │       │   ├── media\route.ts
        │       │   ├── redirects\route.ts
        │       │   ├── api-keys\route.ts
        │       │   ├── affiliate\
        │       │   │   ├── status\route.ts
        │       │   │   ├── toggle\route.ts
        │       │   │   ├── preview-replace\route.ts
        │       │   │   ├── bulk-replace\route.ts
        │       │   │   ├── health\route.ts
        │       │   │   └── undo\route.ts
        │       │   ├── settings\route.ts
        │       │   ├── backup\route.ts
        │       │   └── revalidate\route.ts
        │       ├── search\route.ts      # FTS5 public search endpoint
        │       ├── track-click\route.ts # Public beacon click tracker (rate limited)
        │       └── revalidate\route.ts  # Internal CRON_SECRET revalidate endpoint
        ├── components\
        │   ├── ui\                      # shadcn/ui
        │   ├── public\                  # Header, Footer, ArticleLayout, StickyTOC, VerdictBox,
        │   │                            # ComparisonTable, ProsCons, LiteYouTubeCard, StickyMobileCTA,
        │   │                            # AuthorBox, DisclosureBar, RelatedPosts, AmazonButton, ThemeToggle
        │   └── admin\                   # AdminSidebar, PostTable, PostEditor, SerpPreview, MediaPicker,
        │                                # SchedulePicker, ProductForm, AffiliateSafetyCenter, SettingsForm
        ├── db\
        │   ├── schema.ts                # Drizzle SQLite schema (14 tables + indexes)
        │   ├── index.ts                 # getDb() via getCloudflareContext()
        │   └── queries\                 # posts.ts, categories.ts, products.ts, media.ts, settings.ts, clicks.ts
        └── lib\
            ├── auth.ts                  # PBKDF2 (100k max!) + HMAC-SHA256 Cookie + D1 Sessions
            ├── rate-limit.ts            # D1 sliding-window rate limiter (auth_rate_limits)
            ├── csrf.ts                  # Origin/Host verification for /api/admin/*
            ├── routes.ts                # postType ↔ routePrefix mapper + canonical URL builder
            ├── post-processor.ts        # purify-edge Sanitizer, .abw-* Mapper, TOC/FAQ/WordCount
            ├── amazon-link.ts           # 🛡️ buildAmazonUrl() + applyAffiliateModeToHtml()
            ├── bulk-tag-replace.ts      # 🛡️ Preview, Bulk Replace, Link Health & Undo
            ├── product-source.ts        # Feature-flag router (manual_products ↔ creators-api)
            ├── creators-api.ts          # Optional OAuth 2.0 Creators API + product_cache TTL
            ├── schema-jsonld.ts         # @graph JSON-LD builders
            ├── seo.ts                   # generateMetadata helpers
            ├── slug.ts                  # slugify (strips redundant 'best-' prefix on roundups) + reserved check
            ├── reserved-slugs.ts
            ├── r2.ts                    # MEDIA_BUCKET upload/delete/list
            ├── indexnow.ts              # Bing/Yandex IndexNow ping
            ├── validators.ts            # Zod schemas
            ├── env.ts                   # Zod-validated runtime env
            └── logger.ts                # Structured JSON logger
```

---

## ৩. ডাটাবেস স্কিমা — ১৪টি টেবিল (Cloudflare D1 SQLite + Drizzle ORM)

> **D1 কোটা সেফটি:** D1 Free-তে **৫M Row Reads/day** স্ক্যান করা রো অনুযায়ী হিসাব হয়। তাই প্রতিটি কোয়েরিতে **Composite Index** বাধ্যতামূলক।

### ৩.১ `posts`
```sql
CREATE TABLE posts (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  title              TEXT    NOT NULL,
  slug               TEXT    NOT NULL,
  post_type          TEXT    NOT NULL
                     CHECK (post_type IN ('roundup','review','comparison','buying_guide','howto','info','qa')),
  route_prefix       TEXT    NOT NULL
                     CHECK (route_prefix IN ('best','reviews','compare','how-to','guides')),
  excerpt            TEXT,
  content_html       TEXT    NOT NULL,
  content_text       TEXT    NOT NULL DEFAULT '',  -- FTS5 ও word count-এর জন্য plain text
  toc_json           TEXT,                         -- [{id, text, level}]
  faq_json           TEXT,                         -- [{question, answer}]
  products_json      TEXT,                         -- [{asin, name, badge, rating, imageUrl, pros, cons, specs}]
  status             TEXT    NOT NULL DEFAULT 'draft'
                     CHECK (status IN ('draft','scheduled','published','archived')),
  published_at       INTEGER,                      -- Unix timestamp (seconds)
  created_at         INTEGER NOT NULL,
  updated_at         INTEGER NOT NULL,
  featured_image_url TEXT,
  featured_image_alt TEXT,
  youtube_video_id   TEXT,
  seo_title          TEXT,
  seo_description    TEXT,
  focus_keyword      TEXT,
  canonical_url      TEXT,
  rating             REAL,
  verdict_summary    TEXT,
  author_name        TEXT,
  word_count         INTEGER NOT NULL DEFAULT 0,
  reading_time_min   INTEGER NOT NULL DEFAULT 1,
  source_software    TEXT    NOT NULL DEFAULT 'manual'
                     CHECK (source_software IN ('manual','burrpick_writer')),
  view_count         INTEGER NOT NULL DEFAULT 0,
  UNIQUE(route_prefix, slug)
);
CREATE INDEX idx_posts_status_published ON posts(status, published_at DESC);
CREATE INDEX idx_posts_prefix_status ON posts(route_prefix, status, published_at DESC);
```

### ৩.২ `categories` ও `post_categories`
```sql
CREATE TABLE categories (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT    NOT NULL,
  slug            TEXT    NOT NULL UNIQUE,
  description     TEXT,
  seo_title       TEXT,
  seo_description TEXT,
  parent_id       INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      INTEGER NOT NULL
);

CREATE TABLE post_categories (
  post_id     INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, category_id)
);
CREATE INDEX idx_post_categories_cat ON post_categories(category_id, post_id);
```

### ৩.৩ `media`
```sql
CREATE TABLE media (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  r2_key      TEXT    NOT NULL UNIQUE,
  url         TEXT    NOT NULL,
  filename    TEXT    NOT NULL,
  mime_type   TEXT    NOT NULL,
  size_bytes  INTEGER NOT NULL,
  width       INTEGER,
  height      INTEGER,
  alt_text    TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX idx_media_created ON media(created_at DESC);
```

### ৩.৪ `site_settings` (Singleton `id = 1`)
```sql
CREATE TABLE site_settings (
  id                  INTEGER PRIMARY KEY CHECK (id = 1),
  site_name           TEXT    NOT NULL DEFAULT 'BurrPick',
  tagline             TEXT    DEFAULT 'Independent Coffee & Espresso Gear Reviews',
  logo_url            TEXT,
  amazon_tag_us       TEXT    DEFAULT '',
  amazon_tag_uk       TEXT    DEFAULT '',
  amazon_tag_ca       TEXT    DEFAULT '',
  affiliate_mode      TEXT    NOT NULL DEFAULT 'active'
                      CHECK (affiliate_mode IN ('active','disabled')),
  onelink_enabled     INTEGER NOT NULL DEFAULT 1,
  youtube_channel_url TEXT,
  author_name         TEXT    DEFAULT 'BurrPick Editorial',
  author_bio          TEXT,
  author_avatar_url   TEXT,
  indexnow_key        TEXT,
  disclosure_text     TEXT    NOT NULL DEFAULT
    'As an Amazon Associate I earn from qualifying purchases.',
  updated_at          INTEGER NOT NULL
);
```

### ৩.৫ `manual_products` ও `product_cache`
```sql
-- ডিফল্ট: CREATORS_API_ENABLED=false অবস্থায় প্রোডাক্ট ডেটা
CREATE TABLE manual_products (
  asin        TEXT    PRIMARY KEY,
  title       TEXT    NOT NULL,
  brand       TEXT,
  image_url   TEXT,                -- R2 URL (নিজের ছবি / YouTube স্ক্রিনশট)
  image_alt   TEXT,
  specs_json  TEXT,
  our_rating  REAL,
  our_verdict TEXT,
  pros_json   TEXT,
  cons_json   TEXT,
  best_for    TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX idx_manual_products_updated ON manual_products(updated_at DESC);

-- Optional: CREATORS_API_ENABLED=true হলে অফিশিয়াল API TTL ক্যাশ
CREATE TABLE product_cache (
  asin            TEXT    PRIMARY KEY,
  marketplace     TEXT    NOT NULL DEFAULT 'US',
  data_json       TEXT    NOT NULL,
  info_cached_at  INTEGER NOT NULL,  -- 24h TTL
  offer_cached_at INTEGER NOT NULL   -- 1h TTL
);
CREATE INDEX idx_product_cache_offer ON product_cache(offer_cached_at);
```

### ৩.৬ `click_events`, `redirects` ও `tag_change_log`
```sql
CREATE TABLE click_events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id    INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  asin       TEXT,
  country    TEXT,                   -- CF-IPCountry (US, GB, CA, etc.)
  placement  TEXT,                   -- 'verdict' | 'inline' | 'table' | 'sticky' | 'final'
  clicked_at INTEGER NOT NULL
);
CREATE INDEX idx_clicks_post ON click_events(post_id, clicked_at DESC);
CREATE INDEX idx_clicks_date ON click_events(clicked_at DESC);

CREATE TABLE redirects (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  from_path   TEXT    NOT NULL UNIQUE,
  to_path     TEXT    NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301,
  created_at  INTEGER NOT NULL
);

CREATE TABLE tag_change_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  old_tag    TEXT,
  new_tag    TEXT,
  mode       TEXT    NOT NULL
             CHECK (mode IN ('bulk_replace','emergency_disable','emergency_enable')),
  affected   INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  created_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL
);
CREATE INDEX idx_tag_log_created ON tag_change_log(created_at DESC);
```

### ৩.৭ Auth ও API Tables (`admin_users`, `sessions`, `api_keys`, `auth_rate_limits`)
```sql
CREATE TABLE admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,    -- format: pbkdf2_sha256$100000$<salt_hex>$<hash_hex>
  created_at    INTEGER NOT NULL,
  last_login_at INTEGER
);

CREATE TABLE sessions (
  id         TEXT    PRIMARY KEY,    -- 32-byte random hex
  user_id    INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  user_agent TEXT,
  ip_hash    TEXT
);
CREATE INDEX idx_sessions_expiry ON sessions(expires_at);

CREATE TABLE api_keys (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL,
  key_hash     TEXT    NOT NULL UNIQUE, -- SHA-256 hex
  created_at   INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked_at   INTEGER
);

CREATE TABLE auth_rate_limits (
  rate_key     TEXT    PRIMARY KEY,     -- e.g. 'login:<ip_hash>' or 'click:<ip_hash>'
  attempts     INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);
```

### ৩.৮ `posts_fts` (External-Content FTS5 — ক্লিন Trigger সাপোর্ট!)
> **ফিক্স:** Contentless `content=''` FTS5-এ `UPDATE`/`DELETE` ট্রিগার কাজ করে না। তাই `content='posts', content_rowid='id'` ব্যবহার করতে হবে:

```sql
CREATE VIRTUAL TABLE posts_fts USING fts5(
  title,
  excerpt,
  content_text,
  content='posts',
  content_rowid='id',
  tokenize='porter unicode61'
);

CREATE TRIGGER posts_ai AFTER INSERT ON posts BEGIN
  INSERT INTO posts_fts(rowid, title, excerpt, content_text)
  VALUES (new.id, new.title, COALESCE(new.excerpt, ''), new.content_text);
END;

CREATE TRIGGER posts_ad AFTER DELETE ON posts BEGIN
  INSERT INTO posts_fts(posts_fts, rowid, title, excerpt, content_text)
  VALUES ('delete', old.id, old.title, COALESCE(old.excerpt, ''), old.content_text);
END;

CREATE TRIGGER posts_au AFTER UPDATE ON posts BEGIN
  INSERT INTO posts_fts(posts_fts, rowid, title, excerpt, content_text)
  VALUES ('delete', old.id, old.title, COALESCE(old.excerpt, ''), old.content_text);
  INSERT INTO posts_fts(rowid, title, excerpt, content_text)
  VALUES (new.id, new.title, COALESCE(new.excerpt, ''), new.content_text);
END;
```

*(মোট ১৪টি কোর টেবিল + ১টি FTS5 ভার্চুয়াল টেবিল = ১৫টি স্কিমা অবজেক্ট।)*

---

## ৪. 🔴 Cloudflare Workers Free Tier (10ms CPU + Runtime Limits) Guardrails

1. **PBKDF2 Hard Cap = `100,000` Iterations:**
   - Cloudflare Workers `workerd` Web Crypto API-তে `PBKDF2` ইটারেশন **`100,000`-এর বেশি দিলে প্রোডাকশনে `NotSupportedError` থ্রো করে!** (লোকাল Node/Vitest-এ ধরা পড়ে না)।
   - তাই `MAX_PBKDF2_ITERATIONS = 100_000` হার্ডক্যাপ থাকবে এবং হ্যাশ ফরম্যাট হবে ভার্সনড (`pbkdf2_sha256$100000$<salt>$<hash>`)।
   - সেশন ভেরিফিকেশন প্রতি রিকোয়েস্টে শুধু `HMAC-SHA256` (`<0.3ms`) দিয়ে হবে।
2. **Edge-Safe HTML Sanitizer (`purify-edge` + `dompurify`):**
   - `isomorphic-dompurify` (`jsdom`) Cloudflare Workers-এ ক্র্যাশ করে—তাই **কখনো ব্যবহার করা যাবে না**। `purify-edge` + `dompurify` শুধুমাত্র **Save-Time** (`POST/PATCH`) চলবে।
3. **OpenNext R2 Incremental Cache (`NEXT_INC_CACHE_R2_BUCKET`):**
   - সব পাবলিক পেজ R2 ISR Cache থেকে সার্ভ হবে (`revalidate = 3600` + on-demand `revalidatePath`) → ৯৯% ভিজিটরে CPU খরচ ≈ `0ms`।
4. **Custom Cron Wrapper (`custom-worker.ts`):**
   - `@opennextjs/cloudflare`-এর `.open-next/worker.js` নিজে `scheduled()` এক্সপোর্ট করে না। তাই `wrangler.jsonc`-এ `"main": "./custom-worker.ts"` দিয়ে `fetch` + `scheduled` একসাথে হ্যান্ডেল করা হবে।
5. **Zero-DB Middleware + Zero-Overhead 301 Redirects:**
   - `middleware.ts`-এ কোনো D1 কুয়েরি থাকবে না—শুধু `X-Robots-Tag: noindex, nofollow` (`/admin/*`, `/api/*`) ও HMAC কুকি সিগনেচার চেক।
   - `301 Redirects` চেক হবে শুধু `not-found.tsx` / মিসিং পোস্ট ফলব্যাকে—ফলে ৯৯.৯% বৈধ রিকোয়েস্টে `0` অতিরিক্ত D1 রিড!
6. **SSR Security Headers (`next.config.ts` — `public/_headers` নয়!):**
   - Cloudflare Workers-এ `public/_headers` শুধু স্ট্যাটিক ফাইল (`ASSETS`)-এ কাজ করে, Next.js SSR রেসপন্সে নয়। তাই সব Security Headers + CSP বসবে **`next.config.ts`-এর `headers()`**-এ:
     - `X-Content-Type-Options: nosniff`
     - `X-Frame-Options: DENY`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
     - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
     - **Verified CSP:**
       `default-src 'self'; img-src 'self' https://media.burrpick.com https://m.media-amazon.com https://i.ytimg.com data:; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; frame-src https://www.youtube-nocookie.com https://www.youtube.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' https://cloudflareinsights.com`
