import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { hashPassword } from "../src/lib/auth";

const SEED_CATEGORIES = [
  {
    name: "Espresso Machines",
    slug: "espresso-machines",
    description:
      "Hands-on reviews and comparisons of semi-automatic, manual, and super-automatic home espresso machines.",
    sortOrder: 1,
  },
  {
    name: "Coffee Grinders",
    slug: "coffee-grinders",
    description:
      "Conical and flat burr coffee grinders tested for espresso dial-in consistency and pour-over clarity.",
    sortOrder: 2,
  },
  {
    name: "Kettles",
    slug: "kettles",
    description:
      "Variable-temperature electric gooseneck kettles built for precision pour-over brewing.",
    sortOrder: 3,
  },
  {
    name: "Milk Frothers",
    slug: "milk-frothers",
    description:
      "Standalone electric milk frothers and steam-wand alternatives for silky microfoam.",
    sortOrder: 4,
  },
  {
    name: "Accessories",
    slug: "accessories",
    description:
      "Scales, calibrated tampers, WDT tools, bottomless portafilters, and barista essentials.",
    sortOrder: 5,
  },
  {
    name: "Coffee Guides",
    slug: "coffee-guides",
    description:
      "Step-by-step espresso dialing guides, maintenance schedules, and troubleshooting tutorials.",
    sortOrder: 6,
  },
];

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
    `INSERT OR IGNORE INTO site_settings (id, site_name, tagline, amazon_tag_us, affiliate_mode, onelink_enabled, author_name, disclosure_text, updated_at)
     VALUES (1, 'BurrPick', 'Independent Coffee & Espresso Gear Reviews', 'burrpick-20', 'active', 1, 'BurrPick Editorial', 'As an Amazon Associate I earn from qualifying purchases.', ${nowSec});`,
    `INSERT OR IGNORE INTO admin_users (email, password_hash, created_at)
     VALUES ('${escapeSql(adminEmail)}', '${escapeSql(passwordHash)}', ${nowSec});`,
  ];

  for (const cat of SEED_CATEGORIES) {
    statements.push(
      `INSERT OR IGNORE INTO categories (name, slug, description, sort_order, created_at)
       VALUES ('${escapeSql(cat.name)}', '${escapeSql(cat.slug)}', '${escapeSql(cat.description)}', ${cat.sortOrder}, ${nowSec});`
    );
  }

  statements.push(
    `INSERT OR IGNORE INTO manual_products (asin, title, brand, our_rating, our_verdict, best_for, pros_json, cons_json, specs_json, created_at, updated_at)
     VALUES (
       'B07JVD78TT',
       'Breville Bambino Plus Espresso Machine',
       'Breville',
       4.8,
       'Heats up in 3 seconds with PID temperature stability and automatic microfoam texturing under $500.',
       'Best Overall Under $500',
       '["3-second ThermoJet heat-up","Auto hands-free milk texturing","9-bar pre-infusion & PID control"]',
       '["No built-in grinder","54mm portafilter requires non-standard accessories"]',
       '{"Boiler":"ThermoJet","Portafilter":"54mm","Water Tank":"64 oz","Heat-up":"3 sec"}',
       ${nowSec},
       ${nowSec}
     );`
  );

  // Also seed a realistic published sample post for local testing when not remote
  if (!isRemote) {
    statements.push(
      `INSERT OR IGNORE INTO posts (
         id, title, slug, post_type, route_prefix, excerpt, content_html, content_text,
         toc_json, faq_json, products_json, status, published_at, created_at, updated_at,
         seo_title, seo_description, focus_keyword, rating, verdict_summary, author_name,
         word_count, reading_time_min, source_software
       ) VALUES (
         1,
         'Best Espresso Machines Under $500 (2026 Hands-On Test)',
         'espresso-machines-under-500',
         'roundup',
         'best',
         'We pulled over 400 shots across 8 compact home espresso machines under $500 to find which ones actually deliver cafe-grade crema and temperature stability.',
         '<h2 id="how-we-tested">How We Tested Home Espresso Machines</h2><p>Every espresso machine on our bench was dialed in using freshly roasted medium-roast beans and a calibrated burr grinder. We measured brew head temperature stability, steam wand pressure, and cleanup workflow.</p><h2 id="breville-bambino-plus">1. Breville Bambino Plus — Best Overall Under $500</h2><p>The Breville Bambino Plus reaches brewing temperature in just three seconds thanks to its ThermoJet heater, while its digital PID maintains stable extraction temperatures shot after shot.</p><p><a href="https://www.amazon.com/dp/B07JVD78TT?tag=burrpick-20" class="abw-cta-btn" target="_blank" rel="nofollow sponsored noopener">Check Price on Amazon</a></p>',
         'How We Tested Home Espresso Machines Every espresso machine on our bench was dialed in using freshly roasted medium-roast beans and a calibrated burr grinder. 1. Breville Bambino Plus Best Overall Under 500',
         '[{"id":"how-we-tested","text":"How We Tested Home Espresso Machines","level":2},{"id":"breville-bambino-plus","text":"1. Breville Bambino Plus — Best Overall Under $500","level":2}]',
         '[{"question":"Can you pull real espresso under $500?","answer":"Yes. Machines with 9-bar pressure regulation and PID temperature control like the Breville Bambino Plus produce true espresso with rich crema."},{"question":"Do I need a separate burr grinder?","answer":"Yes, pairing a dedicated espresso burr grinder makes a bigger difference in cup quality than spending twice as much on the machine alone."}]',
         '[{"asin":"B07JVD78TT","name":"Breville Bambino Plus","brand":"Breville","badge":"Best Overall","rating":4.8,"pros":["3-second ThermoJet heat-up","Auto milk texturing with 3 temp settings","PID temperature control"],"cons":["No built-in grinder","54mm portafilter"],"specs":{"Heater":"ThermoJet","Portafilter":"54mm","Pre-infusion":"Low-pressure 9-bar"}}]',
         'published',
         ${nowSec - 3600},
         ${nowSec - 3600},
         ${nowSec},
         'Best Espresso Machines Under $500 (2026 Tested) | BurrPick',
         'We tested the best espresso machines under $500 for temperature stability, microfoam steam power, and shot consistency. See our top picks.',
         'best espresso machines under 500',
         4.8,
         'For most home baristas spending under $500, the Breville Bambino Plus delivers unmatched 3-second heat-up speed, PID temperature stability, and foolproof hands-free milk steaming.',
         'BurrPick Editorial',
         120,
         1,
         'manual'
       );`,
      `INSERT OR IGNORE INTO post_categories (post_id, category_id)
       SELECT 1, id FROM categories WHERE slug = 'espresso-machines';`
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
      `\nSeeded ${isRemote ? "remote" : "local"} D1 (admin: ${adminEmail}, categories: ${SEED_CATEGORIES.length}).`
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
