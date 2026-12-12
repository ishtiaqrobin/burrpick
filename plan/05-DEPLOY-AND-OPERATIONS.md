# 05 — Production Configs, Setup Guides, Deployment & VPS Migration

একদম স্ক্র্যাচ থেকে Cloudflare Workers প্রোডাকশন ডিপ্লয়মেন্ট, সব অফিশিয়াল কনফিগ টেমপ্লেট, অ্যাকাউন্ট সেটআপ, রোলব্যাক, অপারেশনস এবং ভবিষ্যৎ VPS মাইগ্রেশন রানবুক।

---

## ১. প্রিরিকুইজিটস ও অ্যাকাউন্ট সেটআপ গাইড

1. **লোকাল টুলস:** Node.js 20 LTS, `pnpm` 9.x, Python 3.10+, Wrangler CLI (`npx wrangler login`)।
2. **Cloudflare:**
   - অ্যাকাউন্ট তৈরি → **Cloudflare Registrar** থেকে `burrpick.com` কিনুন (at-cost, ফ্রি WHOIS প্রাইভেসি + অটো DNS)।
   - Workers & Pages এনাবল → D1 ডাটাবেস → R2 এনাবল (ফ্রি টিয়ারেও পেমেন্ট মেথড লাগতে পারে, ব্যবহার লিমিটের ভেতরে থাকলে চার্জ $0) → **Cloudflare Web Analytics** এনাবল (কুকি-লেস, GA4 লাগবে না)।
3. **Amazon Associates (`burrpick.com`):**
   - ১০–১৫টি পোস্ট লাইভ হওয়ার পর Associates Central → Account Settings → **Edit your website list** → `burrpick.com` যোগ করুন।
   - **Tracking IDs** → `burrpick-20` তৈরি করুন।
   - **Tools → OneLink** → Get Started → **Canada + UK** নির্বাচন → Save *(Simplified OneLink — আলাদা JS snippet লাগবে না)* + UK/CA payment ও tax info সেট করুন।
   - **Creators API (Optional):** গত ৩০ দিনে ১০+ qualifying sale থাকলে Tools → Creators API থেকে credentials তৈরি করে `CREATORS_API_ENABLED=true` করুন। না থাকলে `false` অবস্থায় `manual_products` দিয়ে সাইট চলবে।
4. **Google Search Console & Bing Webmaster:**
   - GSC-তে `burrpick.com` Domain Property (DNS TXT ভেরিফাই) → `https://burrpick.com/sitemap.xml` সাবমিট।
   - Bing Webmaster Tools-এ GSC থেকে ইমপোর্ট → `INDEXNOW_KEY` ভেরিফাই → `sitemap.xml` সাবমিট।
5. **YouTube ব্র্যান্ডিং:**
   - `@burrpick` হ্যান্ডেল → চ্যানেল ও প্রতিটি ভিডিওর ডেসক্রিপশনে সাইট লিংক → সাইটের `/about` ও `Person` JSON-LD-এ `sameAs` লিংক।

---

## ২. প্রোডাকশন কনফিগ ফাইল টেমপ্লেট (Verified & Bug-Free)

### ২.১ `wrangler.jsonc` (Custom Worker + D1 + 2x R2 + Crons)
```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "burrpick",
  "main": "./custom-worker.ts",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS"
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "burrpick-db",
      "database_id": "<YOUR_D1_DATABASE_ID>",
      "migrations_dir": "migrations"
    }
  ],
  "r2_buckets": [
    {
      "binding": "MEDIA_BUCKET",
      "bucket_name": "burrpick-media"
    },
    {
      "binding": "NEXT_INC_CACHE_R2_BUCKET",
      "bucket_name": "burrpick-isr-cache"
    }
  ],
  "triggers": {
    "crons": ["*/15 * * * *", "0 3 * * *"]
  },
  "observability": { "enabled": true }
}
```

### ২.২ `custom-worker.ts` (OpenNext `fetch` + Cron `scheduled` Wrapper)
```ts
// @ts-expect-error generated at build time by @opennextjs/cloudflare
import openNextHandler from "./.open-next/worker.js";

export interface CloudflareEnv {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  NEXT_INC_CACHE_R2_BUCKET: R2Bucket;
  ASSETS: Fetcher;
  CRON_SECRET: string;
  NEXT_PUBLIC_SITE_URL: string;
}

export default {
  fetch: openNextHandler.fetch,

  async scheduled(controller: ScheduledController, env: CloudflareEnv, ctx: ExecutionContext) {
    const baseUrl = env.NEXT_PUBLIC_SITE_URL || "https://burrpick.com";
    const task = controller.cron === "0 3 * * *" ? "daily" : "publish-scheduled";

    ctx.waitUntil(
      fetch(`${baseUrl}/api/revalidate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.CRON_SECRET}`,
        },
        body: JSON.stringify({ task }),
      }).catch((err) => console.error("Cron failed:", err))
    );
  },
} satisfies ExportedHandler<CloudflareEnv>;
```

### ২.৩ `open-next.config.ts`
```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
```

### ২.৪ `drizzle.config.ts`
```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
});
```

### ২.৫ `.env.example` (লোকাল ডেভেলপমেন্টে `.dev.vars`-এ কপি করুন)
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_MEDIA_URL=https://media.burrpick.com

# Secrets (Production-এ wrangler secret put দিয়ে সেট করবেন)
SESSION_SECRET=
API_KEY_SALT=
INDEXNOW_KEY=
CRON_SECRET=

# Optional Creators API (false = manual_products মোড)
CREATORS_API_ENABLED=false
CREATORS_CLIENT_ID=
CREATORS_CLIENT_SECRET=
```

### ২.৬ `.gitignore`
```gitignore
node_modules/
.next/
.open-next/
.wrangler/
.dev.vars
.env
.env.local
.env.*.local
backups/
coverage/
playwright-report/
test-results/
*.db
*.sqlite
```

### ২.৭ `package.json` Scripts
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "cf:build": "opennextjs-cloudflare build",
    "preview": "opennextjs-cloudflare build && wrangler dev",
    "deploy": "opennextjs-cloudflare build && wrangler deploy",
    "db:generate": "drizzle-kit generate",
    "db:migrate:local": "wrangler d1 migrations apply burrpick-db --local",
    "db:migrate:remote": "wrangler d1 migrations apply burrpick-db --remote",
    "db:seed": "tsx scripts/seed.ts",
    "db:backup": "tsx scripts/backup.ts",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit"
  }
}
```

---

## ৩. প্রথমবার প্রোডাকশন ডিপ্লয়মেন্ট কমান্ড

```bash
# ১. Cloudflare লগইন
npx wrangler login

# ২. D1 ও ২টি R2 বাকেট তৈরি
npx wrangler d1 create burrpick-db
npx wrangler r2 bucket create burrpick-media
npx wrangler r2 bucket create burrpick-isr-cache
# → পাওয়া database_id বসান wrangler.jsonc-এ

# ৩. Remote D1 মাইগ্রেশন অ্যাপ্লাই
pnpm db:migrate:remote

# ৪. প্রোডাকশন Secrets সেট করুন
npx wrangler secret put SESSION_SECRET
npx wrangler secret put API_KEY_SALT
npx wrangler secret put INDEXNOW_KEY
npx wrangler secret put CRON_SECRET
npx wrangler secret put CREATORS_API_ENABLED   # শুরুতে: false

# ৫. OpenNext বিল্ড ও Cloudflare Workers-এ ডিপ্লয়
pnpm deploy
```

### ডোমেইন ও R2 Custom Domain কানেকশন
1. **Workers Custom Domain:** Workers → `burrpick` → Settings → Domains → `burrpick.com` যোগ করুন + Cloudflare Redirect Rule দিয়ে `www.burrpick.com/*` → `https://burrpick.com/$1` (`301`)।
2. **R2 Custom Domain:** R2 → `burrpick-media` → Settings → Custom Domains → **`media.burrpick.com`** + Cache Rule (`Cache Everything`, Edge TTL 1 year)।
3. **SSL/TLS:** Full (Strict) + Always Use HTTPS।

### প্রিভিউ ও রোলব্যাক
```bash
# Preview URL তৈরি (প্রোডাকশনে পুশ করার আগে)
npx wrangler versions upload

# সমস্যা হলে আগের ভার্সনে ইনস্ট্যান্ট রোলব্যাক
npx wrangler deployments list
npx wrangler rollback <deployment-id>
```

---

## ৪. নিয়মিত অপারেশনস, ব্যাকআপ ও VPS মাইগ্রেশন

### ৪.১ অপারেশনস রুটিন
- **দৈনিক:** Cloudflare Dashboard → Workers Error Rate & Cron Logs চেক।
- **সাপ্তাহিক:** GSC নতুন Queries/Impressions + `scripts/check-links.ts` + D1 ব্যাকআপ (`wrangler d1 export burrpick-db --remote --output=./backups/burrpick-YYYY-MM-DD.sql`)।
- **মাসিক:** `pnpm audit`, R2 ব্যাকআপ (`rclone sync`), পুরোনো পোস্ট আপডেট (Freshness)।

### ৪.২ ট্রাফিক বাড়লে স্কেলিং ও VPS মাইগ্রেশন
1. **ধাপ ১ (Cloudflare Workers Paid — $5/মাস):** ১০ms CPU বা ১০০k req/day ছাড়ালে ১ ক্লিকে আপগ্রেড → ৩০ সেকেন্ড CPU + ১০M req/mo (কোড পরিবর্তন ০)।
2. **ধাপ ২ (VPS Migration):**
   - **DB:** `wrangler d1 export` → VPS-এ SQLite (`better-sqlite3`) বা PostgreSQL (Drizzle স্কিমা পোর্টেবল)।
   - **Images:** Cloudflare R2-তেই রাখুন ($0 egress) অথবা MinIO/S3-তে সরিয়ে শুধু `media.burrpick.com` DNS পয়েন্ট বদলান।
   - **App:** `@opennextjs/cloudflare` ও `custom-worker.ts` বাদ দিয়ে স্ট্যান্ডার্ড `next build && next start` (PM2/Docker + Caddy/Nginx) + system cron। **একটি URL-ও বদলাবে না**, SEO ১০০% অক্ষুণ্ণ থাকবে।
