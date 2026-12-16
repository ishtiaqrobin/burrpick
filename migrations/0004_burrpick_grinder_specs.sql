-- 0004_burrpick_grinder_specs.sql: SweepPick-system port to BurrPick (2026-12-16)
-- IMPORTANT DEPLOY ORDER: apply migrations 0001, 0002, 0003, then this file
-- to remote D1 BEFORE deploying the ported code. The ported drizzle schema
-- selects manual_products.asin_uk/asin_ca/model + grinder spec columns on
-- product queries, and the Troubleshooting post type needs the widened
-- posts CHECK constraints (SQLite cannot ALTER a CHECK, so posts is
-- rebuilt; existing rows incl. test posts id 8/9 are copied verbatim).
--   npx wrangler d1 migrations apply burrpick-db --remote
-- Take a D1 backup/export first (Dashboard > D1 > burrpick-db > Export,
-- or the admin Backup export) — the posts rebuild is the one non-trivial
-- step. FTS index is rebuilt at the end.

-- 1) Grinder product spec columns (SweepPick vacuum columns, adapted).
ALTER TABLE manual_products ADD COLUMN asin_uk TEXT;
ALTER TABLE manual_products ADD COLUMN asin_ca TEXT;
ALTER TABLE manual_products ADD COLUMN model TEXT;
ALTER TABLE manual_products ADD COLUMN burr_size_mm INTEGER;
ALTER TABLE manual_products ADD COLUMN burr_type TEXT
  CHECK (burr_type IN ('flat','conical'));
ALTER TABLE manual_products ADD COLUMN retention TEXT;
ALTER TABLE manual_products ADD COLUMN dose_type TEXT
  CHECK (dose_type IN ('single-dose','hopper','both','hand'));
ALTER TABLE manual_products ADD COLUMN brew_methods_json TEXT;
ALTER TABLE manual_products ADD COLUMN grind_settings INTEGER;
ALTER TABLE manual_products ADD COLUMN hopper_capacity_g INTEGER;
ALTER TABLE manual_products ADD COLUMN grounds_bin_g INTEGER;
ALTER TABLE manual_products ADD COLUMN height_cm REAL;
ALTER TABLE manual_products ADD COLUMN noise_db INTEGER;
ALTER TABLE manual_products ADD COLUMN portafilter_sizes_json TEXT;
ALTER TABLE manual_products ADD COLUMN espresso_suitability TEXT;
ALTER TABLE manual_products ADD COLUMN burr_material TEXT;

-- 2) Rebuild posts with 'troubleshooting' post_type / route_prefix allowed.
--    Column list = 0000 columns + noindex/og_image_url (0001)
--    + how_to_steps_json (0003). Apply 0001/0003 before this file.
DROP TRIGGER IF EXISTS posts_ai;
DROP TRIGGER IF EXISTS posts_ad;
DROP TRIGGER IF EXISTS posts_au;

CREATE TABLE posts_new (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  title              TEXT    NOT NULL,
  slug               TEXT    NOT NULL,
  post_type          TEXT    NOT NULL
                     CHECK (post_type IN ('roundup','review','comparison','buying_guide','howto','troubleshooting','info','qa')),
  route_prefix       TEXT    NOT NULL
                     CHECK (route_prefix IN ('best','reviews','compare','how-to','guides','troubleshooting')),
  excerpt            TEXT,
  content_html       TEXT    NOT NULL,
  content_text       TEXT    NOT NULL DEFAULT '',
  toc_json           TEXT,
  faq_json           TEXT,
  products_json      TEXT,
  status             TEXT    NOT NULL DEFAULT 'draft'
                     CHECK (status IN ('draft','scheduled','published','archived')),
  published_at       INTEGER,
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
  noindex            INTEGER NOT NULL DEFAULT 0,
  og_image_url       TEXT,
  how_to_steps_json  TEXT
);

INSERT INTO posts_new (
  id, title, slug, post_type, route_prefix, excerpt, content_html,
  content_text, toc_json, faq_json, products_json, status, published_at,
  created_at, updated_at, featured_image_url, featured_image_alt,
  youtube_video_id, seo_title, seo_description, focus_keyword,
  canonical_url, rating, verdict_summary, author_name, word_count,
  reading_time_min, source_software, view_count, noindex, og_image_url,
  how_to_steps_json
)
SELECT
  id, title, slug, post_type, route_prefix, excerpt, content_html,
  content_text, toc_json, faq_json, products_json, status, published_at,
  created_at, updated_at, featured_image_url, featured_image_alt,
  youtube_video_id, seo_title, seo_description, focus_keyword,
  canonical_url, rating, verdict_summary, author_name, word_count,
  reading_time_min, source_software, view_count, noindex, og_image_url,
  how_to_steps_json
FROM posts;

DROP TABLE posts;
ALTER TABLE posts_new RENAME TO posts;

CREATE UNIQUE INDEX IF NOT EXISTS uq_posts_prefix_slug ON posts(route_prefix, slug);
CREATE INDEX IF NOT EXISTS idx_posts_status_published ON posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_prefix_status ON posts(route_prefix, status, published_at DESC);

CREATE TRIGGER IF NOT EXISTS posts_ai AFTER INSERT ON posts BEGIN
  INSERT INTO posts_fts(rowid, title, excerpt, content_text)
  VALUES (new.id, new.title, COALESCE(new.excerpt, ''), new.content_text);
END;

CREATE TRIGGER IF NOT EXISTS posts_ad AFTER DELETE ON posts BEGIN
  INSERT INTO posts_fts(posts_fts, rowid, title, excerpt, content_text)
  VALUES ('delete', old.id, old.title, COALESCE(old.excerpt, ''), old.content_text);
END;

CREATE TRIGGER IF NOT EXISTS posts_au AFTER UPDATE ON posts BEGIN
  INSERT INTO posts_fts(posts_fts, rowid, title, excerpt, content_text)
  VALUES ('delete', old.id, old.title, COALESCE(old.excerpt, ''), old.content_text);
  INSERT INTO posts_fts(rowid, title, excerpt, content_text)
  VALUES (new.id, new.title, COALESCE(new.excerpt, ''), new.content_text);
END;

-- Rebuild the external-content FTS index against the new posts table.
INSERT INTO posts_fts(posts_fts) VALUES ('rebuild');
