import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { hashPassword } from "../src/lib/auth";
import { DEFAULT_CATEGORIES } from "../src/lib/constants";

/**
 * Seeds BurrPick's foundation data only: site settings (Amazon tags
 * burrpickus-20 / burrpickuk-21 / burrpickca-20), the admin user (from
 * env, never hardcoded), and the 12 coffee/espresso categories
 * (DEFAULT_CATEGORIES in src/lib/constants.ts).
 * No sample posts or products are seeded.
 *
 * Usage:
 *   SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='...' npx tsx scripts/seed.ts [--remote]
 */
function escapeSql(str: string): string {
  return str.replace(/'/g, "''");
}

async function main() {
  const isRemote = process.argv.includes("--remote");
  const nowSec = Math.floor(Date.now() / 1000);
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@burrpick.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminPassword || adminPassword.length < 12) {
    throw new Error(
      "SEED_ADMIN_PASSWORD environment variable is required and must be at least 12 characters."
    );
  }

  const passwordHash = await hashPassword(adminPassword);

  const statements: string[] = [
    `INSERT OR IGNORE INTO site_settings (id, site_name, tagline, amazon_tag_us, amazon_tag_uk, amazon_tag_ca, affiliate_mode, onelink_enabled, author_name, disclosure_text, updated_at)
     VALUES (1, 'BurrPick', 'Independent Coffee & Espresso Gear Reviews', 'burrpickus-20', 'burrpickuk-21', 'burrpickca-20', 'active', 1, 'BurrPick Editorial', 'As an Amazon Associate I earn from qualifying purchases.', ${nowSec});`,
    `INSERT OR IGNORE INTO admin_users (email, password_hash, created_at)
     VALUES ('${escapeSql(adminEmail)}', '${escapeSql(passwordHash)}', ${nowSec});`,
  ];

  for (const cat of DEFAULT_CATEGORIES) {
    statements.push(
      `INSERT OR IGNORE INTO categories (name, slug, description, sort_order, created_at)
       VALUES ('${escapeSql(cat.name)}', '${escapeSql(cat.slug)}', '${escapeSql(cat.description)}', ${cat.sortOrder}, ${nowSec});`
    );
  }

  const tempSqlFile = path.join(os.tmpdir(), `burrpick-seed-${Date.now()}.sql`);
  fs.writeFileSync(tempSqlFile, statements.join("\n"), "utf8");

  try {
    const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";
    execFileSync(
      npxBin,
      [
        "wrangler",
        "d1",
        "execute",
        "burrpick-db",
        isRemote ? "--remote" : "--local",
        `--file=${tempSqlFile}`,
      ],
      { stdio: "inherit", shell: process.platform === "win32" }
    );
    console.log(
      `\nSeeded ${isRemote ? "remote" : "local"} D1 (admin: ${adminEmail}, categories: ${DEFAULT_CATEGORIES.length}, Amazon tags burrpickus-20/burrpickuk-21/burrpickca-20).`
    );
  } finally {
    if (fs.existsSync(tempSqlFile)) {
      fs.unlinkSync(tempSqlFile);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
