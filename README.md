# BurrPick (`burrpick.com`)

Independent Coffee & Espresso Gear Authority Blog — built with **Next.js App Router**, **TypeScript (strict)**, **Tailwind CSS v4**, **shadcn/ui**, **Cloudflare Workers (`@opennextjs/cloudflare`)**, **Cloudflare D1 (Drizzle ORM + FTS5)**, and **Cloudflare R2**.

## Key Architecture Highlights
- **Edge-Cached Public Editorial Routes:** `/best/[slug]`, `/reviews/[slug]`, `/compare/[slug]`, `/how-to/[slug]`, `/guides/[slug]`, `/category/[slug]`, `/search` (D1 FTS5).
- **Cloudflare Workers Free-Tier Safe:** R2 Incremental Cache (`NEXT_INC_CACHE_R2_BUCKET`), Web-Crypto Auth (`PBKDF2-SHA256` capped at `100,000` iterations + `HMAC-SHA256` session cookies), and `purify-edge` HTML/CSS allowlist sanitization.
- **Affiliate Safety Center (Kill Switch):** Instant global tag disable/enable across both structured product cards and inline article HTML, plus bulk tag replacement, link health diagnostics, and audit rollback.
- **Writer Pipeline API (`/api/v1/*`):** Bearer-authenticated endpoints for `burrpick-writer` (`health`, `categories`, `media`, `posts`).
- **Feature-Flagged Amazon Creators API:** Runs seamlessly on `manual_products` when `CREATORS_API_ENABLED=false` and upgrades automatically when OAuth credentials are provided.

## Local Development Setup

1. Copy `.env.example` to `.dev.vars` and fill in strong local secrets (`SESSION_SECRET` >= 32 chars).
2. Apply local D1 SQLite migrations and seed initial data:
   ```bash
   pnpm db:migrate:local
   $env:SEED_ADMIN_PASSWORD="YourStrongLocalPassword123!"
   pnpm db:seed
   ```
3. Run the development server:
   ```bash
   pnpm dev
   ```
4. Run strict typecheck, lint, and tests:
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   ```

## Cloudflare Workers Deployment
See [`plan/05-DEPLOY-AND-OPERATIONS.md`](./plan/05-DEPLOY-AND-OPERATIONS.md) for full D1, R2, secret setup, custom domain (`burrpick.com` & `media.burrpick.com`), and rollback commands.
