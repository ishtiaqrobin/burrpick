# Just for documentation purposes and Backup (If it is not necessary, then do not follow this.)

# burrpick.com — সম্পূর্ণ ইমপ্লিমেন্টেশন প্ল্যান (v3, Build-Ready)

> **স্ট্যাটাস:** রিভিউয়ের জন্য প্রস্তুত। অনুমোদনের পর এই ডকুমেন্ট অনুযায়ী কোড লেখা শুরু হবে।
> **ডোমেইন:** `burrpick.com` (নিশ্চিত)
> **তারিখ:** ২০২৬-১২-১০
> **পূর্ববর্তী ডকুমেন্ট:** `KITCHEN-GADGET-MASTER-PLAN.md` (v2 — স্ট্র্যাটেজি), এটি তার সম্পূর্ণ ইমপ্লিমেন্টেশন সংস্করণ।

---

## সূচিপত্র

1. [প্রজেক্ট স্কোপ ও নন-গোল](#১-প্রজেক্ট-স্কোপ-ও-নন-গোল)
2. [সিদ্ধান্তের সারসংক্ষেপ](#২-সিদ্ধান্তের-সারসংক্ষেপ)
3. [ফোল্ডার ও ফাইল স্ট্রাকচার (সম্পূর্ণ)](#৩-ফোল্ডার-ও-ফাইল-স্ট্রাকচার-সম্পূর্ণ)
4. [ডাটাবেস স্কিমা (সম্পূর্ণ DDL)](#৪-ডাটাবেস-স্কিমা-সম্পূর্ণ-ddl)
5. [ফাংশন ইনভেন্টরি (প্রতিটি ফাইলের দায়িত্ব)](#৫-ফাংশন-ইনভেন্টরি)
6. [API কন্ট্রাক্ট (সম্পূর্ণ)](#৬-api-কন্ট্রাক্ট)
7. [সিকিউরিটি ডিজাইন](#৭-সিকিউরিটি-ডিজাইন)
8. [SEO ইমপ্লিমেন্টেশন](#৮-seo-ইমপ্লিমেন্টেশন)
9. [UI কম্পোনেন্ট স্পেসিফিকেশন](#৯-ui-কম্পোনেন্ট-স্পেসিফিকেশন)
10. [Creators API ইন্টিগ্রেশন](#১০-creators-api-ইন্টিগ্রেশন)
11. [amazon-blog-writer ইন্টিগ্রেশন (কোড-লেভেল)](#১১-amazon-blog-writer-ইন্টিগ্রেশন)
12. [ইমপ্লিমেন্টেশন ফেজ (টাস্ক-লেভেল)](#১২-ইমপ্লিমেন্টেশন-ফেজ)
13. [টেস্টিং প্ল্যান](#১৩-টেস্টিং-প্ল্যান)
14. [বাগ/ইস্যু ট্র্যাকিং ও QA চেকলিস্ট](#১৪-বাগইস্যু-ট্র্যাকিং-ও-qa-চেকলিস্ট)
15. [ডিপ্লয়মেন্ট গাইড (স্টেপ-বাই-স্টেপ)](#১৫-ডিপ্লয়মেন্ট-গাইড)
16. [সেটআপ গাইডলাইন (অ্যাকাউন্ট ও সার্ভিস)](#১৬-সেটআপ-গাইডলাইন)
17. [অপারেশনস ও মেইনটেন্যান্স](#১৭-অপারেশনস-ও-মেইনটেন্যান্স)
18. [ঝুঁকি ও রোলব্যাক](#১৮-ঝুঁকি-ও-রোলব্যাক)
19. [সংযোজন: কনফিগ ফাইল টেমপ্লেট](#১৯-সংযোজন-কনফিগ-ফাইল-টেমপ্লেট)

---

## ১. প্রজেক্ট স্কোপ ও নন-গোল

### ১.১ ইন স্কোপ (v1 লঞ্চ)

| #   | ডেলিভারেবল                                                                                     |
| :-- | :--------------------------------------------------------------------------------------------- |
| 1   | পাবলিক ব্লগ সাইট — ৬ ধরনের পেজ (home, best, review, compare, how-to, guides, category, search) |
| 2   | ৬টি ট্রাস্ট/লিগ্যাল পেজ                                                                        |
| 3   | `/admin` প্যানেল — পোস্ট CRUD, মিডিয়া, সেটিংস, ব্যাকআপ                                        |
| 4   | `/api/v1/*` — `amazon-blog-writer` ইন্টিগ্রেশন                                                 |
| 5   | **Creators API ক্লায়েন্ট (optional, feature-flagged)** — না থাকলে ম্যানুয়াল প্রোডাক্ট ডেটা   |
| 6   | JSON-LD স্কিমা (Article, Product, Review, FAQ, Video, Breadcrumb)                              |
| 7   | OneLink + click beacon                                                                         |
| 8   | Cloudflare Workers + D1 + R2 ডিপ্লয়মেন্ট                                                      |
| 9   | `amazon-blog-writer`-এ `creators_api.py` (optional) + `nextjs_publisher.py`                    |
| 10  | Dark mode toggle                                                                               |
| 11  | Client-side search (D1 FTS5)                                                                   |

### ১.১.১ 🔴 Creators API — Optional Architecture (গুরুত্বপূর্ণ)

**আপনার সিদ্ধান্ত:** Creators API এখনো নেই, পরে পেলে ব্যবহার করবেন।

**সমাধান: Feature Flag Architecture**

```
CREATORS_API_ENABLED=false  (ডিফল্ট)
  ├── প্রোডাক্ট ডেটা: admin-এ ম্যানুয়ালি ASIN + title + নিজের ছবি
  ├── দাম: "Check Price on Amazon" বাটন (কোনো লাইভ দাম নেই)
  ├── ইমেজ: নিজের YouTube ভিডিওর স্ক্রিনশট / নিজের তোলা ছবি
  └── রেটিং: নিজের অভিজ্ঞতার রেটিং

CREATORS_API_ENABLED=true  (পরে credentials পেলে)
  ├── প্রোডাক্ট ডেটা: অটো (GetItems)
  ├── দাম: লাইভ (Amazon নিয়ম মেনে, ১ ঘণ্টা cache)
  ├── ইমেজ: অফিসিয়াল Amazon URL
  └── রেটিং: Amazon রেটিং
```

**কোডে বাস্তবায়ন:**

```ts
// src/lib/product-source.ts
export async function getProduct(asin: string, db: D1Database) {
  if (env.CREATORS_API_ENABLED === "true") {
    return await creatorsApi.getItems([asin]); // অটো
  }
  return await db.getManualProduct(asin); // ম্যানুয়াল
}
```

> **সুবিধা:** পরে credentials পেলে শুধু `wrangler secret put CREATORS_API_ENABLED true` — কোনো কোড পরিবর্তন নেই।

### ১.১.২ Creators API ছাড়া কী কী সীমাবদ্ধ

| কাজ                | Creators API ছাড়া   | সমাধান                    |
| :----------------- | :------------------- | :------------------------ |
| লাইভ দাম           | ❌ নিষিদ্ধ           | "Check Price on Amazon"   |
| অফিসিয়াল ইমেজ     | ❌ স্ক্র্যাপ নিষিদ্ধ | নিজের ছবি/ভিডিও স্ক্রিনশট |
| Amazon রেটিং       | ❌ নিষিদ্ধ           | নিজের রেটিং               |
| ASIN → অটো ডেটা    | ❌                   | ম্যানুয়াল ইনপুট          |
| **Affiliate লিংক** | ✅ **সম্পূর্ণ বৈধ**  | `?tag=burrpick-20`        |
| **OneLink**        | ✅ কাজ করে           | US/UK/CA redirect         |
| **SEO/JSON-LD**    | ✅ সব কাজ করে        | —                         |

### ১.১.৩ Scrape — সিদ্ধান্ত: রাখা হবে (আপনার পছন্দ)

> **আপনার সিদ্ধান্ত:** `amazon-blog-writer`-এর scrape সিস্টেম **রাখা হবে**। আপনি অনেক আগে থেকেই এটা ব্যবহার করছেন।

| দিক                  | Scrape        | Creators API |
| :------------------- | :------------ | :----------- |
| Amazon ToS           | ⚠️ ঝুঁকি      | ✅ বৈধ       |
| অ্যাকাউন্ট ban ঝুঁকি | 🟡 মাঝারি     | ✅ নেই       |
| Bot detection        | ⚠️ ক্রমশ কঠিন | ✅ নেই       |
| ইমেজ কপিরাইট         | ⚠️ ঝুঁকি      | ✅ অফিসিয়াল |

**সিদ্ধান্ত:** scrape থাকবে, কিন্তু **সাইটে স্ক্র্যাপ করা ছবি/দাম দেখানো হবে না** — শুধু internal ডেটা হিসেবে ব্যবহার হবে (টাইটেল/ফিচার পড়তে)। সাইটে দেখাবে নিজের ছবি + "Check Price on Amazon"।

> **নিরাপত্তা নেট:** ban হলে এক ক্লিকে সব লিংক disable করার ব্যবস্থা আছে — সেকশন ১.৮ দেখুন।

### ১.২ নন-গোল (সচেতনভাবে বাদ)

| বাদ দেওয়া                        | কারণ                                                      |
| :-------------------------------- | :-------------------------------------------------------- |
| ইউজার অ্যাকাউন্ট / লগইন (পাবলিক)  | অ্যাফিলিয়েট সাইটে দরকার নেই                              |
| কমেন্ট সিস্টেম                    | স্প্যাম মডারেশন খরচ; v2-তে ভাবা যাবে                      |
| লাইভ প্রাইস ট্র্যাকিং / অ্যালার্ট | Amazon নিয়মে নিষিদ্ধ                                     |
| মোবাইল অ্যাপ                      | PA-API/Creators API নিয়মে জটিল                           |
| মাল্টি-ল্যাঙ্গুয়েজ (i18n)        | v1 শুধু English (US/UK/CA)                                |
| E-commerce checkout               | Amazon-এ যায়                                             |
| Newsletter সিস্টেম                | v2                                                        |
| A/B testing framework             | v2                                                        |
| **GA4**                           | Cloudflare Analytics যথেষ্ট (consent banner লাগবে না)     |
| **WordPress support**             | `amazon-blog-writer` এখন শুধু এই সাইটের জন্য (আলাদা রেপো) |

### ১.৩ সফলতার মাপকাঠি (v1)

- Lighthouse: Performance ≥ 95, SEO = 100, Accessibility ≥ 95
- TTFB < 100ms (US/CA/UK)
- ২০টি পোস্ট লাইভ, সবগুলো ইনডেক্সড
- `amazon-blog-writer` → draft → publish সম্পূর্ণ পাইপলাইন কাজ করে
- Zero Amazon policy violation
- **Emergency Kill Switch কাজ করে (এক ক্লিকে সব লিংক disable)**

### ১.৪ 🛡️ Affiliate Safety Center (Kill Switch) — নতুন ফিচার

> **প্রশ্ন:** "যদি কখনো আমার অ্যাকাউন্ট ব্যান হয়ে যায় তখন ড্যাশবোর্ড থেকে এক ক্লিকে সব পোস্টের ট্যাগ চেঞ্জ করতে চাই।"

**উত্তর: হ্যাঁ, করা সম্ভব। ৩টি স্তরে বাস্তবায়ন হবে।**

#### ১.৪.১ কেন এটা জরুরি

Amazon অ্যাকাউন্ট বন্ধ হলে সব affiliate লিংক (`?tag=burrpick-20`) **কমিশন দেওয়া বন্ধ করে**। তখন:

| সমস্যা           | ফলাফল                                  |
| :--------------- | :------------------------------------- |
| অকার্যকর লিংক    | ইউজার ক্লিক করে কিন্তু কমিশন নেই       |
| Google সিগন্যাল  | অকার্যকর affiliate লিংক SEO-তে ক্ষতিকর |
| ইউজার experience | "Check Price" ক্লিক করে কিছু হয় না    |

#### ১.৪.২ স্তর ১ — Global Tag Override (P0, সবচেয়ে গুরুত্বপূর্ণ)

**ধারণা:** লিংক কখনো HTML-এ hardcode হবে না — প্রতিবার DB থেকে tag নেবে।

```sql
-- site_settings-এ নতুন ফিল্ড
ALTER TABLE site_settings ADD COLUMN affiliate_mode TEXT
  NOT NULL DEFAULT 'active'
  CHECK (affiliate_mode IN ('active', 'disabled'));
```

```ts
// src/lib/amazon-link.ts
export function buildAmazonUrl(asin: string, settings: SiteSettings): string {
  const base = `https://www.amazon.com/dp/${asin}`;

  if (settings.affiliateMode === "disabled") {
    return base; // tag ছাড়া — লিংক কাজ করবে, কমিশন নেই
  }
  return `${base}?tag=${settings.amazonTagUs}`;
}
```

**Admin UI:**

```
┌─────────────────────────────────────────────┐
│  🛡️ Affiliate Safety Center                  │
├─────────────────────────────────────────────┤
│  Status: ● ACTIVE                            │
│  US: burrpick-20  UK: burrpick-21  CA: ...  │
│                                              │
│  [ 🛑 EMERGENCY DISABLE ALL TAGS ]           │
│                                              │
│  ⚠️ সব লিংক tag ছাড়া হবে। কমিশন বন্ধ।       │
│     পরে আবার চালু করতে পারবেন।               │
└─────────────────────────────────────────────┘
```

| `affiliate_mode` | লিংক আউটপুট                                        |
| :--------------- | :------------------------------------------------- |
| `active`         | `https://www.amazon.com/dp/B08XYZ?tag=burrpick-20` |
| `disabled`       | `https://www.amazon.com/dp/B08XYZ`                 |

**সুবিধা:** এক ক্লিক → সব পোস্টে সাথে সাথে প্রভাব। কোনো পোস্ট edit করতে হবে না।

#### ১.৪.৩ স্তর ২ — Bulk Tag Replace (P1)

পুরোনো পোস্টের HTML-এ hardcoded tag থাকলে সেটাও বদলানোর জন্য।

```ts
// src/lib/bulk-tag-replace.ts
export async function bulkReplaceTag(db, oldTag: string, newTag: string) {
  const affected = await db
    .select()
    .from(posts)
    .where(like(posts.contentHtml, `%tag=${oldTag}%`));

  for (const post of affected) {
    const newHtml = post.contentHtml
      .replaceAll(`tag=${oldTag}`, `tag=${newTag}`)
      .replaceAll(`tag%3D${oldTag}`, `tag%3D${newTag}`);

    await db
      .update(posts)
      .set({ contentHtml: newHtml, updatedAt: Date.now() })
      .where(eq(posts.id, post.id));
  }

  await revalidateAll();
  return { affected: affected.length };
}
```

**Admin UI:** Old tag → New tag → **Preview** (কত পোস্ট প্রভাবিত) → **Apply to All**

#### ১.৪.৪ স্তর ৩ — Tag Change Log + Undo (P2)

```sql
CREATE TABLE tag_change_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  old_tag     TEXT,
  new_tag     TEXT,
  mode        TEXT,           -- 'bulk_replace' | 'emergency_disable' | 'emergency_enable'
  affected    INTEGER,
  created_at  INTEGER NOT NULL,
  created_by  INTEGER REFERENCES admin_users(id)
);
```

#### ১.৪.৫ ❌ যা করা যাবে না: Redirect Layer

`/go/[asin]` ধরনের intermediate redirect **Amazon নিয়ম ভাঙে**:

> "You will not cloak, hide, spoof, or otherwise obscure the URL of your Site containing Special Links (including by use of Redirecting Links)"

**এবং OneLink কাজ করবে না** (OneLink শুধু সরাসরি Amazon লিংকে কাজ করে)।

#### ১.৪.৬ ⚠️ গুরুত্বপূর্ণ সত্য: Ban হলে tag বদলে লাভ নেই

| পরিস্থিতি           | সমাধান                                                             |
| :------------------ | :----------------------------------------------------------------- |
| **সাময়িক suspend** | tag disable → appeal → ফিরে এলে enable                             |
| **স্থায়ী ban**     | tag disable → নতুন Associates অ্যাকাউন্ট → নতুন tag → bulk replace |
| **সতর্কতা/warning** | tag disable → সমস্যা ঠিক করুন → enable                             |

> **মনে রাখবেন:** অ্যাকাউন্ট বন্ধ হলে নতুন tag-ও কাজ করবে না। Kill Switch-এর আসল কাজ হলো **ভাঙা লিংক এড়ানো এবং SEO রক্ষা করা**, কমিশন ফেরানো নয়।

#### ১.৪.৭ নতুন ফাইল ও API

```
src/
├── lib/
│   ├── amazon-link.ts              # buildAmazonUrl()
│   └── bulk-tag-replace.ts         # bulkReplaceTag()
├── app/admin/affiliate/
│   └── page.tsx                    # Safety Center UI
└── app/api/admin/affiliate/
    ├── status/route.ts             # GET — current mode + tags
    ├── toggle/route.ts             # POST — {mode}
    ├── preview-replace/route.ts    # POST — {oldTag, newTag}
    ├── bulk-replace/route.ts       # POST — {oldTag, newTag, confirm}
    └── health/route.ts             # GET — link statistics
```

#### ১.৪.৮ অগ্রাধিকার

| অগ্রাধিকার | ফিচার                    | কারণ                    |
| :--------- | :----------------------- | :---------------------- |
| 🔴 **P0**  | Emergency disable toggle | ban হলে সাথে সাথে দরকার |
| 🟡 P1      | Bulk tag replace         | নতুন tag-এ migrate      |
| 🟢 P2      | Link health dashboard    | monitoring              |
| 🟢 P2      | Undo/rollback            | safety                  |

---

## ২. সিদ্ধান্তের সারসংক্ষেপ

| লেয়ার          | সিদ্ধান্ত                                       | ভার্সন |
| :-------------- | :---------------------------------------------- | :----- |
| Framework       | Next.js App Router                              | 15.x   |
| Language        | TypeScript (strict)                             | 5.x    |
| Styling         | Tailwind CSS                                    | v4     |
| UI              | shadcn/ui + Radix                               | latest |
| Runtime         | Cloudflare Workers via `@opennextjs/cloudflare` | latest |
| DB              | Cloudflare D1 (SQLite)                          | —      |
| ORM             | Drizzle ORM                                     | latest |
| Storage         | Cloudflare R2                                   | —      |
| Auth            | Custom Web-Crypto (PBKDF2 + HMAC cookie)        | —      |
| Editor          | TipTap                                          | v2     |
| Validation      | Zod                                             | v3     |
| Sanitizer       | `isomorphic-dompurify`                          | latest |
| Testing         | Vitest + Playwright                             | latest |
| Lint            | ESLint + Prettier                               | latest |
| Package manager | pnpm                                            | 9.x    |
| Node            | 20 LTS                                          | —      |

---

## ৩. ফোল্ডার ও ফাইল স্ট্রাকচার (সম্পূর্ণ)

```text
E:\Mission404\NextJs\Amazon Site\
├── KITCHEN-GADGET-MASTER-PLAN.md          # v2 স্ট্র্যাটেজি
├── BURRPICK-IMPLEMENTATION-PLAN.md        # ← এই ডকুমেন্ট
├── amazon-blog-writer\                    # বিদ্যমান Python (Phase 7-এ আপডেট)
└── burrpick\                              # ⭐ নতুন Next.js প্রজেক্ট
    ├── .dev.vars                          # লোকাল secrets (gitignored)
    ├── .env.example
    ├── .gitignore
    ├── .prettierrc
    ├── eslint.config.mjs
    ├── next.config.ts
    ├── open-next.config.ts
    ├── wrangler.jsonc
    ├── drizzle.config.ts
    ├── package.json
    ├── pnpm-lock.yaml
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── playwright.config.ts
    ├── README.md
    ├── components.json                    # shadcn config
    │
    ├── migrations\                        # D1 migrations (drizzle-kit generate)
    │   ├── 0000_initial.sql
    │   ├── 0001_seed_categories.sql
    │   └── meta\
    │
    ├── public\
    │   ├── favicon.ico
    │   ├── apple-touch-icon.png
    │   ├── og-default.png
    │   └── _headers                         # Cloudflare security headers
    │
    ├── scripts\
    │   ├── seed.ts                          # লোকাল ডেটা সিড
    │   ├── backup.ts                        # D1 export helper
    │   ├── check-links.ts                   # broken link checker
    │   └── indexnow.ts                      # manual IndexNow ping
    │
    ├── tests\
    │   ├── unit\
    │   │   ├── post-processor.test.ts
    │   │   ├── schema-jsonld.test.ts
    │   │   ├── slug.test.ts
    │   │   ├── auth.test.ts
    │   │   └── creators-api.test.ts
    │   ├── integration\
    │   │   ├── api-posts.test.ts
    │   │   ├── api-media.test.ts
    │   │   └── admin-auth.test.ts
    │   └── e2e\
    │       ├── public-pages.spec.ts
    │       ├── admin-flow.spec.ts
    │       └── seo.spec.ts
    │
    └── src\
        ├── middleware.ts                    # admin route protection + security headers
        │
        ├── app\
        │   ├── layout.tsx                   # root layout (fonts, theme, analytics)
        │   ├── globals.css                  # Tailwind v4 + design tokens
        │   ├── not-found.tsx
        │   ├── error.tsx
        │   ├── sitemap.ts
        │   ├── robots.ts
        │   ├── manifest.ts
        │   │
        │   ├── (public)\
        │   │   ├── layout.tsx               # header, footer, disclosure bar
        │   │   ├── page.tsx                 # হোম
        │   │   ├── best\[category]\page.tsx
        │   │   ├── reviews\[slug]\page.tsx
        │   │   ├── compare\[slug]\page.tsx
        │   │   ├── how-to\[slug]\page.tsx
        │   │   ├── guides\[slug]\page.tsx
        │   │   ├── category\[slug]\page.tsx
        │   │   └── search\page.tsx
        │   │
        │   ├── (legal)\
        │   │   ├── layout.tsx
        │   │   ├── about\page.tsx
        │   │   ├── contact\page.tsx
        │   │   ├── affiliate-disclosure\page.tsx
        │   │   ├── privacy-policy\page.tsx
        │   │   ├── terms\page.tsx
        │   │   └── how-we-test\page.tsx
        │   │
        │   ├── admin\
        │   │   ├── layout.tsx               # admin shell (sidebar, noindex)
        │   │   ├── login\page.tsx
        │   │   ├── page.tsx                 # dashboard
        │   │   ├── posts\page.tsx
        │   │   ├── posts\new\page.tsx
        │   │   ├── posts\[id]\page.tsx
        │   │   ├── categories\page.tsx
        │   │   ├── media\page.tsx
        │   │   ├── affiliate\page.tsx       # 🛡️ Safety Center (Kill Switch)
        │   │   └── settings\page.tsx
        │   │
        │   └── api\
        │       ├── v1\
        │       │   ├── health\route.ts
        │       │   ├── categories\route.ts
        │       │   ├── media\route.ts
        │       │   └── posts\route.ts
        │       ├── admin\
        │       │   ├── login\route.ts
        │       │   ├── logout\route.ts
        │       │   ├── posts\route.ts
        │       │   ├── posts\[id]\route.ts
        │       │   ├── categories\route.ts
        │       │   ├── media\route.ts
        │       │   ├── settings\route.ts
        │       │   ├── affiliate\              # 🛡️ Safety Center API
        │       │   │   ├── status\route.ts
        │       │   │   ├── toggle\route.ts
        │       │   │   ├── preview-replace\route.ts
        │       │   │   ├── bulk-replace\route.ts
        │       │   │   └── health\route.ts
        │       │   └── backup\route.ts
        │       ├── track-click\route.ts
        │       └── revalidate\route.ts
        │
        ├── components\
        │   ├── ui\                          # shadcn (button, input, dialog, ...)
        │   ├── public\
        │   │   ├── site-header.tsx
        │   │   ├── site-footer.tsx
        │   │   ├── disclosure-bar.tsx
        │   │   ├── article-layout.tsx
        │   │   ├── table-of-contents.tsx
        │   │   ├── quick-verdict.tsx
        │   │   ├── product-card.tsx
        │   │   ├── comparison-table.tsx
        │   │   ├── pros-cons.tsx
        │   │   ├── video-card.tsx
        │   │   ├── faq-accordion.tsx
        │   │   ├── author-box.tsx
        │   │   ├── sticky-mobile-cta.tsx
        │   │   ├── breadcrumbs.tsx
        │   │   ├── post-card.tsx
        │   │   ├── category-pills.tsx
        │   │   ├── search-box.tsx
        │   │   ├── theme-toggle.tsx
        │   │   └── amazon-button.tsx
        │   └── admin\
        │       ├── admin-sidebar.tsx
        │       ├── post-table.tsx
        │       ├── post-editor.tsx
        │       ├── serp-preview.tsx
        │       ├── media-picker.tsx
        │       ├── schedule-picker.tsx
        │       ├── category-manager.tsx
        │       ├── affiliate-safety-center.tsx   # 🛡️ Kill Switch UI
        │       ├── bulk-tag-replace-form.tsx     # 🛡️ Bulk replace UI
        │       └── settings-form.tsx
        │
        ├── db\
        │   ├── schema.ts                    # Drizzle tables
        │   ├── index.ts                     # D1 client factory
        │   └── queries\
        │       ├── posts.ts
        │       ├── categories.ts
        │       ├── media.ts
        │       ├── settings.ts
        │       └── clicks.ts
        │
        └── lib\
            ├── auth.ts                      # PBKDF2 + HMAC session
            ├── post-processor.ts            # sanitize, TOC, rel-fix, abw-class
            ├── schema-jsonld.ts             # JSON-LD builders
            ├── r2.ts                        # R2 upload/delete
            ├── creators-api.ts              # Creators API client (optional)
            ├── amazon-link.ts               # 🛡️ buildAmazonUrl() — tag override
            ├── bulk-tag-replace.ts          # 🛡️ bulk tag migration
            ├── onelink.ts                   # OneLink helpers
            ├── indexnow.ts                  # IndexNow ping
            ├── slug.ts                      # slugify + reserved check
            ├── reserved-slugs.ts
            ├── seo.ts                       # metadata builders
            ├── reading-time.ts
            ├── format.ts                    # date, number helpers
            ├── rate-limit.ts                # in-memory + D1 based
            ├── logger.ts                    # structured logging
            ├── env.ts                       # Zod-validated env
            └── constants.ts
```

---

## ৪. ডাটাবেস স্কিমা (সম্পূর্ণ DDL)

### ৪.১ `posts`

```sql
CREATE TABLE posts (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  title             TEXT    NOT NULL,
  slug              TEXT    NOT NULL UNIQUE,
  excerpt           TEXT,
  content_html      TEXT    NOT NULL,
  toc_json          TEXT,              -- [{id, text, level}]
  faq_json          TEXT,              -- [{question, answer}]
  products_json     TEXT,              -- [{asin, title, image, price, rating, url, badge}]
  status            TEXT    NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','scheduled','published','archived')),
  post_type         TEXT    NOT NULL
                    CHECK (post_type IN ('roundup','review','comparison',
                                         'buying_guide','howto','info','qa')),
  published_at      INTEGER,
  created_at        INTEGER NOT NULL,
  updated_at        INTEGER NOT NULL,
  featured_image_url TEXT,
  featured_image_alt TEXT,
  youtube_video_id  TEXT,
  seo_title         TEXT,
  seo_description   TEXT,
  focus_keyword     TEXT,
  canonical_url     TEXT,
  rating            REAL,
  verdict_summary   TEXT,
  author_name       TEXT,
  word_count        INTEGER DEFAULT 0,
  source_software   TEXT DEFAULT 'manual'
                    CHECK (source_software IN ('manual','ez_writer')),
  view_count        INTEGER DEFAULT 0
);
CREATE INDEX idx_posts_status_published ON posts(status, published_at DESC);
CREATE INDEX idx_posts_type ON posts(post_type);
CREATE INDEX idx_posts_slug ON posts(slug);
```

### ৪.২ `categories` ও `post_categories`

```sql
CREATE TABLE categories (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  description     TEXT,
  seo_title       TEXT,
  seo_description TEXT,
  parent_id       INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  sort_order      INTEGER DEFAULT 0,
  created_at      INTEGER NOT NULL
);

CREATE TABLE post_categories (
  post_id     INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, category_id)
);
CREATE INDEX idx_post_categories_cat ON post_categories(category_id);
```

### ৪.৩ `media`

```sql
CREATE TABLE media (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  r2_key      TEXT NOT NULL UNIQUE,
  url         TEXT NOT NULL,
  filename    TEXT NOT NULL,
  mime_type   TEXT NOT NULL,
  size_bytes  INTEGER NOT NULL,
  width       INTEGER,
  height      INTEGER,
  alt_text    TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX idx_media_created ON media(created_at DESC);
```

### ৪.৪ `site_settings` (singleton, id=1)

```sql
CREATE TABLE site_settings (
  id                INTEGER PRIMARY KEY CHECK (id = 1),
  site_name         TEXT NOT NULL DEFAULT 'BurrPick',
  tagline           TEXT,
  logo_url          TEXT,
  amazon_tag_us     TEXT,
  amazon_tag_uk     TEXT,
  amazon_tag_ca     TEXT,
  onelink_enabled   INTEGER DEFAULT 1,
  youtube_channel_url TEXT,
  author_name       TEXT,
  author_bio        TEXT,
  author_avatar_url TEXT,
  indexnow_key      TEXT,
  disclosure_text   TEXT NOT NULL DEFAULT
    'As an Amazon Associate I earn from qualifying purchases.',
  updated_at        INTEGER NOT NULL
);
```

### ৪.৫ `click_events`

```sql
CREATE TABLE click_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id     INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  asin        TEXT,
  country     TEXT,          -- 'us' | 'uk' | 'ca' | 'other'
  placement   TEXT,          -- 'verdict' | 'inline' | 'table' | 'sticky' | 'final'
  clicked_at  INTEGER NOT NULL
);
CREATE INDEX idx_clicks_post ON click_events(post_id, clicked_at DESC);
CREATE INDEX idx_clicks_date ON click_events(clicked_at DESC);
```

### ৪.৬ `admin_users`

```sql
CREATE TABLE admin_users (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,   -- PBKDF2-SHA256, 210000 iterations
  salt           TEXT NOT NULL,
  created_at     INTEGER NOT NULL,
  last_login_at  INTEGER
);
```

### ৪.৭ `sessions`

```sql
CREATE TABLE sessions (
  id          TEXT PRIMARY KEY,   -- random 32-byte hex
  user_id     INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL,
  created_at  INTEGER NOT NULL,
  user_agent  TEXT,
  ip_hash     TEXT
);
CREATE INDEX idx_sessions_expiry ON sessions(expires_at);
```

### ৪.৮ `api_keys` (amazon-blog-writer-এর জন্য)

```sql
CREATE TABLE api_keys (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  key_hash    TEXT NOT NULL UNIQUE,  -- SHA-256 of the bearer token
  created_at  INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked_at  INTEGER
);
```

### ৪.৯ `manual_products` (Creators API ছাড়া প্রোডাক্ট ডেটা)

```sql
CREATE TABLE manual_products (
  asin            TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  brand           TEXT,
  image_url       TEXT,              -- R2 URL (নিজের ছবি)
  image_alt       TEXT,
  specs_json      TEXT,              -- {"capacity": "2L", "power": "1350W", ...}
  our_rating      REAL,              -- নিজের রেটিং (1-5)
  our_verdict     TEXT,              -- নিজের সারাংশ
  pros_json       TEXT,              -- ["...", "..."]
  cons_json       TEXT,              -- ["...", "..."]
  best_for        TEXT,              -- "Best Overall" | "Best Value" | ...
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL
);
CREATE INDEX idx_manual_products_updated ON manual_products(updated_at DESC);
```

> **কেন:** Creators API না থাকলে admin থেকে ASIN + টাইটেল + নিজের ছবি + নিজের রেটিং দিয়ে প্রোডাক্ট কার্ড তৈরি হবে। পরে Creators API পেলে এই টেবিল optional হয়ে যাবে।

### ৪.১০ `product_cache` (Creators API ক্যাশ — optional)

```sql
CREATE TABLE product_cache (
  asin        TEXT PRIMARY KEY,
  data_json   TEXT NOT NULL,
  fetched_at  INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL
);
CREATE INDEX idx_product_cache_expiry ON product_cache(expires_at);
```

### ৪.১১ `redirects` (slug পরিবর্তনের জন্য)

```sql
CREATE TABLE redirects (
  from_path   TEXT PRIMARY KEY,
  to_path     TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301,
  created_at  INTEGER NOT NULL
);
```

### ৪.১২ `posts_fts` (Search — D1 FTS5)

```sql
CREATE VIRTUAL TABLE posts_fts USING fts5(
  title, excerpt, content_text,
  content='', tokenize='porter unicode61'
);
-- Trigger: posts insert/update/delete → posts_fts sync
```

### ৪.১৩ `tag_change_log` (🛡️ Affiliate Safety Center)

```sql
CREATE TABLE tag_change_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  old_tag     TEXT,
  new_tag     TEXT,
  mode        TEXT NOT NULL
              CHECK (mode IN ('bulk_replace','emergency_disable','emergency_enable')),
  affected    INTEGER DEFAULT 0,
  created_at  INTEGER NOT NULL,
  created_by  INTEGER REFERENCES admin_users(id) ON DELETE SET NULL
);
CREATE INDEX idx_tag_log_created ON tag_change_log(created_at DESC);
```

> **`site_settings`-এ নতুন ফিল্ড:** `affiliate_mode TEXT NOT NULL DEFAULT 'active' CHECK (affiliate_mode IN ('active','disabled'))`

---

## ৫. ফাংশন ইনভেন্টরি

### ৫.১ `src/lib/auth.ts`

| ফাংশন            | সিগনেচার                                      | দায়িত্ব                                     |
| :--------------- | :-------------------------------------------- | :------------------------------------------- |
| `hashPassword`   | `(password: string) => Promise<{hash, salt}>` | PBKDF2-SHA256, 210k iterations, 16-byte salt |
| `verifyPassword` | `(password, hash, salt) => Promise<boolean>`  | constant-time compare                        |
| `createSession`  | `(db, userId, req) => Promise<string>`        | 32-byte random session id, 7-day expiry      |
| `getSession`     | `(db, sessionId) => Promise<Session \| null>` | expiry check                                 |
| `destroySession` | `(db, sessionId) => Promise<void>`            | —                                            |
| `signCookie`     | `(value, secret) => Promise<string>`          | HMAC-SHA256                                  |
| `verifyCookie`   | `(signed, secret) => Promise<string \| null>` | —                                            |
| `requireAdmin`   | `(req) => Promise<AdminUser>`                 | throws 401                                   |

### ৫.২ `src/lib/post-processor.ts`

| ফাংশন                     | দায়িত্ব                                                                       |
| :------------------------ | :----------------------------------------------------------------------------- |
| `sanitizeHtml(html)`      | DOMPurify — allowlist tags/attrs                                               |
| `mapInlineStyles(html)`   | inline `background/color` → `.abw-*` class                                     |
| `fixAffiliateLinks(html)` | সব amazon.com/dp লিংকে `rel="nofollow sponsored noopener"` + `target="_blank"` |
| `extractToc(html)`        | H2/H3 → `[{id, text, level}]`, id যোগ করে                                      |
| `extractFaq(html)`        | FAQ section → `[{question, answer}]`                                           |
| `countWords(html)`        | টেক্সট word count                                                              |
| `processPost(html)`       | উপরের সব একসাথে → `{html, toc, faq, wordCount}`                                |

### ৫.৩ `src/lib/schema-jsonld.ts`

| ফাংশন                              | আউটপুট                    |
| :--------------------------------- | :------------------------ |
| `buildArticleSchema(post, site)`   | `Article`                 |
| `buildProductSchema(products)`     | `Product[]`               |
| `buildReviewSchema(post, product)` | `Review`                  |
| `buildFaqSchema(faq)`              | `FAQPage`                 |
| `buildVideoSchema(post, site)`     | `VideoObject`             |
| `buildBreadcrumbSchema(items)`     | `BreadcrumbList`          |
| `buildOrganizationSchema(site)`    | `Organization`            |
| `buildPersonSchema(author, site)`  | `Person` (sameAs YouTube) |
| `buildWebsiteSchema(site)`         | `WebSite` + SearchAction  |

### ৫.৪ `src/lib/creators-api.ts`

| ফাংশন                                       | দায়িত্ব                                     |
| :------------------------------------------ | :------------------------------------------- |
| `getAccessToken()`                          | OAuth 2.0 client_credentials, 1hr cache      |
| `getItems(asins[], marketplace)`            | GetItems — max 10 ASIN                       |
| `searchItems(keyword, marketplace)`         | SearchItems                                  |
| `getCachedProduct(db, asin)`                | D1 cache check (TTL 1 day)                   |
| `refreshProduct(db, asin)`                  | API call + cache write                       |
| `buildAffiliateUrl(asin, tag, marketplace)` | `https://www.amazon.com/dp/{asin}?tag={tag}` |

### ৫.৫ `src/lib/r2.ts`

| ফাংশন                        | দায়িত্ব                           |
| :--------------------------- | :--------------------------------- |
| `uploadToR2(env, file, key)` | PutObject                          |
| `deleteFromR2(env, key)`     | DeleteObject                       |
| `getPublicUrl(key)`          | `https://media.burrpick.com/{key}` |
| `generateKey(filename)`      | `{yyyy}/{mm}/{uuid}-{slug}.webp`   |

### ৫.৬ `src/lib/slug.ts`

| ফাংশন                                    | দায়িত্ব                              |
| :--------------------------------------- | :------------------------------------ |
| `slugify(text)`                          | lowercase, strip diacritics, `-` join |
| `isReserved(slug)`                       | reserved-slugs.ts চেক                 |
| `ensureUniqueSlug(db, base, excludeId?)` | `-2`, `-3` suffix                     |
| `createRedirect(db, from, to)`           | slug বদলালে 301                       |

### ৫.৭ `src/lib/seo.ts`

| ফাংশন                       | দায়িত্ব                  |
| :-------------------------- | :------------------------ |
| `buildMetadata(post, site)` | Next.js `Metadata` object |
| `buildCanonical(path)`      | absolute URL              |
| `truncateMeta(text, max)`   | 155-char description      |

### ৫.৮ `src/lib/rate-limit.ts`

| ফাংশন                                   | দায়িত্ব                |
| :-------------------------------------- | :---------------------- |
| `checkRateLimit(key, limit, windowSec)` | D1-based sliding window |
| `getClientIp(req)`                      | `CF-Connecting-IP`      |

### ৫.৯ `src/lib/indexnow.ts`

| ফাংশন                  | দায়িত্ব             |
| :--------------------- | :------------------- |
| `pingIndexNow(urls[])` | Bing/Yandex ping     |
| `getIndexNowKeyFile()` | `/{key}.txt` content |

### ৫.১০ `src/lib/amazon-link.ts` (🛡️ Safety Center)

| ফাংশন                      | সিগনেচার                              | দায়িত্ব                                  |
| :------------------------- | :------------------------------------ | :---------------------------------------- |
| `buildAmazonUrl`           | `(asin, settings) => string`          | `affiliate_mode` চেক করে tag সহ/ছাড়া URL |
| `buildAmazonUrlForCountry` | `(asin, settings, country) => string` | US/UK/CA tag নির্বাচন                     |
| `isAffiliateActive`        | `(settings) => boolean`               | mode === 'active'                         |
| `extractAsin`              | `(url) => string \| null`             | Amazon URL থেকে ASIN                      |

### ৫.১১ `src/lib/bulk-tag-replace.ts` (🛡️ Safety Center)

| ফাংশন                 | সিগনেচার                                       | দায়িত্ব                |
| :-------------------- | :--------------------------------------------- | :---------------------- |
| `previewReplace`      | `(db, oldTag, newTag) => {posts, links}`       | কত পোস্ট/লিংক প্রভাবিত  |
| `bulkReplaceTag`      | `(db, oldTag, newTag, userId) => {affected}`   | সব পোস্টে replace + log |
| `toggleAffiliateMode` | `(db, mode, userId) => void`                   | active ↔ disabled + log |
| `getLinkHealth`       | `(db) => {total, withTag, withoutTag, broken}` | লিংক পরিসংখ্যান         |
| `undoLastChange`      | `(db, logId) => void`                          | log থেকে rollback       |

---

## ৬. API কন্ট্রাক্ট

### ৬.১ `/api/v1/*` — `amazon-blog-writer` (Bearer auth)

সব রিকোয়েস্টে: `Authorization: Bearer <API_KEY>`

#### `GET /api/v1/health`

```json
// 200
{ "ok": true, "site": "burrpick.com", "version": "1.0.0", "time": 1765000000 }
```

#### `GET /api/v1/categories`

```json
// 200
{
  "categories": [{ "id": 1, "name": "Espresso Machines", "slug": "espresso-machines" }]
}
```

#### `POST /api/v1/categories`

```json
// request
{ "name": "Espresso Machines", "description": "..." }
// 201
{ "id": 1, "name": "Espresso Machines", "slug": "espresso-machines" }
```

#### `POST /api/v1/media`

`Content-Type: multipart/form-data` — fields: `file` (required), `alt` (optional)

```json
// 201
{
  "id": 12,
  "url": "https://media.burrpick.com/2026/12/abc-coffee.webp",
  "key": "2026/12/abc-coffee.webp"
}
```

#### `POST /api/v1/posts`

```json
// request
{
  "title": "Best Espresso Machines Under $500",
  "slug": "best-espresso-machines-under-500",
  "content": "<p>...</p>",
  "excerpt": "...",
  "categories": ["espresso-machines"],
  "featuredImageUrl": "https://media.burrpick.com/...",
  "featuredImageAlt": "...",
  "status": "draft",
  "publishedAt": null,
  "seoTitle": "...",
  "seoDescription": "...",
  "focusKeyword": "best espresso machine under 500",
  "youtubeVideoId": "abc123",
  "postType": "roundup",
  "productsJson": "[{...}]",
  "faqJson": "[{...}]"
}
// 201
{ "id": 42, "slug": "best-espresso-machines-under-500", "status": "draft",
  "url": "https://burrpick.com/best/espresso-machines" }
```

**Error format (সব endpoint):**

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
```

| Code               | HTTP |
| :----------------- | :--- |
| `UNAUTHORIZED`     | 401  |
| `FORBIDDEN`        | 403  |
| `NOT_FOUND`        | 404  |
| `VALIDATION_ERROR` | 422  |
| `RATE_LIMITED`     | 429  |
| `INTERNAL`         | 500  |

### ৬.২ `/api/admin/*` — Session cookie auth

| Endpoint                | Method                | দায়িত্ব                         |
| :---------------------- | :-------------------- | :------------------------------- |
| `/api/admin/login`      | POST                  | `{email, password}` → Set-Cookie |
| `/api/admin/logout`     | POST                  | session destroy                  |
| `/api/admin/posts`      | GET/POST              | list / create                    |
| `/api/admin/posts/[id]` | GET/PATCH/DELETE      | CRUD                             |
| `/api/admin/categories` | GET/POST/PATCH/DELETE | CRUD                             |
| `/api/admin/media`      | GET/POST/DELETE       | R2                               |
| `/api/admin/settings`   | GET/PATCH             | site_settings                    |
| `/api/admin/backup`     | GET                   | JSON dump                        |

### ৬.২.১ 🛡️ `/api/admin/affiliate/*` — Safety Center

| Endpoint                               | Method | Request                                         | Response                                           |
| :------------------------------------- | :----- | :---------------------------------------------- | :------------------------------------------------- |
| `/api/admin/affiliate/status`          | GET    | —                                               | `{mode, tags: {us, uk, ca}, lastChange}`           |
| `/api/admin/affiliate/toggle`          | POST   | `{mode: 'active'\|'disabled', confirm: string}` | `{ok, mode}`                                       |
| `/api/admin/affiliate/preview-replace` | POST   | `{oldTag, newTag}`                              | `{postsAffected, linksAffected, sample: [...]}`    |
| `/api/admin/affiliate/bulk-replace`    | POST   | `{oldTag, newTag, confirm: true}`               | `{ok, affected, logId}`                            |
| `/api/admin/affiliate/health`          | GET    | —                                               | `{total, withTag, withoutTag, brokenAsins: [...]}` |
| `/api/admin/affiliate/undo`            | POST   | `{logId}`                                       | `{ok, restored}`                                   |

**Emergency toggle-এ `confirm` ফিল্ড বাধ্যতামূলক:**

```json
// POST /api/admin/affiliate/toggle
{ "mode": "disabled", "confirm": "DISABLE" }
```

> ভুল ক্লিক রোধে UI-তে ইউজারকে `DISABLE` টাইপ করতে হবে।

### ৬.৩ `/api/track-click` — Public beacon

```json
// POST (navigator.sendBeacon)
{ "postId": 42, "asin": "B08XYZ", "placement": "verdict" }
// 204 No Content
```

- Rate limit: 60/min per IP
- Country: `CF-IPCountry` header থেকে
- কোনো redirect নেই (OneLink ভাঙবে না)

### ৬.৪ `/api/revalidate` — Cron/internal

```json
// POST (Bearer CRON_SECRET)
{ "paths": ["/best/espresso-machines"] }
```

---

## ৭. সিকিউরিটি ডিজাইন

### ৭.১ Authentication

| দিক              | বাস্তবায়ন                                      |
| :--------------- | :---------------------------------------------- |
| Password hashing | PBKDF2-SHA256, 210,000 iterations, 16-byte salt |
| Session          | 32-byte random hex, D1-এ সংরক্ষিত, 7-day expiry |
| Cookie           | `HttpOnly; Secure; SameSite=Lax; Path=/`        |
| Cookie signing   | HMAC-SHA256 with `SESSION_SECRET`               |
| Login rate limit | 5 attempts / 15 min per IP                      |
| Session rotation | লগইনে নতুন session, পুরোনো delete               |
| Logout           | session row delete + cookie clear               |

### ৭.২ API Key (v1)

| দিক        | বাস্তবায়ন                                   |
| :--------- | :------------------------------------------- |
| Storage    | SHA-256 hash only (plaintext কখনো DB-তে নয়) |
| Header     | `Authorization: Bearer <key>`                |
| Rotation   | `/admin/settings`-এ revoke + create          |
| Rate limit | 100 req/min per key                          |

### ৭.৩ Input Validation

- সব API input **Zod** দিয়ে validate
- HTML content **DOMPurify** দিয়ে sanitize (allowlist: `p, h2-h4, ul, ol, li, a, img, figure, figcaption, table, thead, tbody, tr, th, td, strong, em, blockquote, br, hr, div, span`)
- Allowed attrs: `href, src, alt, title, class, id, width, height, loading, decoding, rel, target`
- `javascript:` URL block
- File upload: MIME sniff + max 5MB + শুধু `image/jpeg|png|webp|avif`

### ৭.৪ Security Headers (`public/_headers`)

```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; img-src 'self' https://media.burrpick.com https://m.media-amazon.com data:; script-src 'self' 'unsafe-inline' https://www.amazon.com; frame-src https://www.youtube.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self'

/admin/*
  X-Robots-Tag: noindex, nofollow
/api/*
  X-Robots-Tag: noindex, nofollow
```

### ৭.৫ Secrets Management

| Secret                   | কোথায়                |
| :----------------------- | :-------------------- |
| `SESSION_SECRET`         | `wrangler secret put` |
| `API_KEY_SALT`           | `wrangler secret put` |
| `CREATORS_CLIENT_ID`     | `wrangler secret put` |
| `CREATORS_CLIENT_SECRET` | `wrangler secret put` |
| `INDEXNOW_KEY`           | `wrangler secret put` |
| `CRON_SECRET`            | `wrangler secret put` |

> ⚠️ `.dev.vars` কখনো commit করবেন না — `.gitignore`-এ আছে।

### ৭.৬ Admin Route Protection (`middleware.ts`)

```ts
// pseudocode
export async function middleware(req) {
  if (
    req.nextUrl.pathname.startsWith("/admin") &&
    !req.nextUrl.pathname.startsWith("/admin/login")
  ) {
    const session = await getSession(req);
    if (!session) return NextResponse.redirect("/admin/login");
  }
  return NextResponse.next();
}
```

### ৭.৭ Threat Model

| থ্রেট             | প্রশমন                              |
| :---------------- | :---------------------------------- |
| XSS (stored)      | DOMPurify + CSP                     |
| CSRF              | SameSite=Lax + Origin check on POST |
| Brute force login | rate limit + PBKDF2 cost            |
| API key leak      | hash storage + revoke UI            |
| Click spam        | beacon rate limit                   |
| SQL injection     | Drizzle parameterized queries       |
| Open redirect     | redirects table only, no user input |
| SSRF              | কোনো user-supplied URL fetch নেই    |
| Dependency vuln   | `pnpm audit` CI-তে                  |

---

## ৮. SEO ইমপ্লিমেন্টেশন

### ৮.১ Metadata (প্রতি পেজ)

```ts
// src/lib/seo.ts
export function buildMetadata(post, site): Metadata {
  return {
    title: post.seoTitle ?? `${post.title} | ${site.siteName}`,
    description: post.seoDescription ?? truncate(post.excerpt, 155),
    alternates: { canonical: post.canonicalUrl ?? `${site.url}/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      images: [post.featuredImageUrl],
      publishedTime,
      modifiedTime,
      authors: [post.authorName],
    },
    twitter: { card: "summary_large_image", title, description, images },
    robots: { index: true, follow: true },
  };
}
```

### ৮.২ JSON-LD (প্রতি পোস্টে)

| postType       | স্কিমা                                       |
| :------------- | :------------------------------------------- |
| `roundup`      | `Article` + `ItemList` + `FAQPage`           |
| `review`       | `Article` + `Product` + `Review` + `FAQPage` |
| `comparison`   | `Article` + `ItemList` + `FAQPage`           |
| `buying_guide` | `Article` + `FAQPage`                        |
| `howto`        | `Article` + `HowTo` + `FAQPage`              |
| `info`         | `Article` + `FAQPage`                        |
| `qa`           | `Article` + `FAQPage`                        |

সব পোস্টে: `BreadcrumbList`, `Organization`, `WebSite`, `Person` (author), `VideoObject` (যদি video থাকে)।

### ৮.৩ Sitemap (`app/sitemap.ts`)

```ts
// dynamic — published posts + categories + static pages
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const categories = await getCategories();
  return [
    { url: "https://burrpick.com", changeFrequency: "daily", priority: 1 },
    ...categories.map((c) => ({
      url: `https://burrpick.com/category/${c.slug}`,
      priority: 0.8,
    })),
    ...posts.map((p) => ({
      url: `https://burrpick.com/${routeFor(p)}`,
      lastModified: p.updatedAt,
      priority: 0.9,
    })),
  ];
}
```

### ৮.৪ Robots (`app/robots.ts`)

```ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: "https://burrpick.com/sitemap.xml",
    host: "https://burrpick.com",
  };
}
```

### ৮.৫ IndexNow

- `/{INDEXNOW_KEY}.txt` রুট (key ফাইল)
- Publish হলে `pingIndexNow([url])`
- Cron: প্রতিদিন ১ বার নতুন পোস্ট ping

### ৮.৬ Internal Linking

- প্রতিটি পোস্টে "Related Posts" (একই category, ৩টি)
- TOC-এ anchor link
- `amazon-blog-writer`-এর `internal_linking.py` সাইটের `/sitemap.xml` পড়বে

### ৮.৭ Canonical ও Redirect

- প্রতিটি পোস্টে self-canonical
- Slug বদলালে `redirects` টেবিলে 301
- Trailing slash: নেই (Next.js default)
- `www` → non-`www` redirect (Cloudflare rule)

### ৮.৮ Core Web Vitals

| মেট্রিক | টার্গেট | পদ্ধতি                              |
| :------ | :------ | :---------------------------------- |
| LCP     | < 2.0s  | R2 WebP, `priority` on hero         |
| CLS     | < 0.05  | `next/font`, fixed image dimensions |
| INP     | < 200ms | minimal client JS                   |
| TTFB    | < 100ms | ISR cache                           |

---

## ৯. UI কম্পোনেন্ট স্পেসিফিকেশন

### ৯.১ `article-layout.tsx`

```
<Breadcrumbs />
<DisclosureBar />
<header>
  <h1>{title}</h1>
  <AuthorLine /> <LastUpdated /> <ReadingTime />
</header>
<FeaturedImage />
<VideoCard />          // optional
<QuickVerdict />       // top 3 products
<div class="grid lg:grid-cols-[1fr_300px]">
  <article class="prose abw-content">{contentHtml}</article>
  <aside class="sticky top-24">
    <TableOfContents />
    <BestPickWidget />
  </aside>
</div>
<ComparisonTable />    // if products
<ProsCons />
<FaqAccordion />
<AuthorBox />
<RelatedPosts />
<StickyMobileCTA />
```

### ৯.২ `amazon-button.tsx`

```tsx
// props: asin, tag, placement, label?, variant?
// - builds URL: https://www.amazon.com/dp/{asin}?tag={tag}
// - rel="nofollow sponsored noopener" target="_blank"
// - onClick: navigator.sendBeacon('/api/track-click', JSON.stringify({postId, asin, placement}))
// - variants: 'primary' | 'outline' | 'compact'
```

### ৯.৩ `quick-verdict.tsx`

- ৩টি প্রোডাক্ট কার্ড (Best Overall / Best Value / Best Budget)
- প্রতিটিতে: image, title, rating, badge, AmazonButton
- Mobile: horizontal scroll

### ৯.৪ `comparison-table.tsx`

- Responsive: desktop table, mobile card stack
- Columns: Product, Rating, Key Spec, Price, CTA
- Sticky header row

### ৯.৫ `table-of-contents.tsx`

- Client component
- IntersectionObserver দিয়ে active section highlight
- Mobile: collapsible

### ৯.৬ `sticky-mobile-cta.tsx`

- শুধু mobile (`lg:hidden`)
- Bottom fixed bar: "Best Pick: {product}" + AmazonButton
- Scroll 30% হলে দেখাবে

### ৯.৭ `post-editor.tsx` (admin)

- TipTap visual + HTML toggle
- Live SERP preview (title/description length indicator)
- Slug auto-generate + reserved check
- Category multi-select
- Featured image picker (media library)
- YouTube ID input + preview
- Products JSON editor (structured form)
- FAQ editor (Q/A pairs)
- Schedule picker
- Save as Draft / Schedule / Publish

---

## ১০. Creators API ইন্টিগ্রেশন

### ১০.১ OAuth Flow

```
POST https://api.amazon.com/auth/o2/token
Content-Type: application/x-www-form-urlencoded
grant_type=client_credentials
&client_id={CREATORS_CLIENT_ID}
&client_secret={CREATORS_CLIENT_SECRET}
&scope=creators::product_data

→ { access_token, expires_in: 3600 }
```

Token D1-এ ক্যাশ (`product_cache`-এর পাশে বা 별도 টেবিল), expiry ৫ মিনিট আগে refresh।

### ১০.২ GetItems

```
POST https://creatorsapi.amazon.com/v1/getItems
Authorization: Bearer {token}
x-marketplace: www.amazon.com
{
  "partnerTag": "burrpick-20",
  "itemIds": ["B08XYZ", "B09ABC"],
  "resources": ["ItemInfo.Title", "ItemInfo.ByLineInfo", "Images.Primary.Large",
                "Offers.Listings.Price", "CustomerReviews.StarRating"]
}
```

### ১০.৩ Caching Strategy

| ডেটা            | TTL    | কোথায়          |
| :-------------- | :----- | :-------------- |
| Access token    | 55 min | D1              |
| Offers (price)  | 1 hour | `product_cache` |
| Images/ItemInfo | 1 day  | `product_cache` |

### ১০.৪ Fallback

```
getProduct(asin):
  1. D1 cache check (not expired) → return
  2. Creators API call → cache → return
  3. API fail → stale cache (expired) → return with `stale: true`
  4. No cache → return null (UI: "Check Price on Amazon" only)
```

### ১০.৫ Rate Limit Handling

- 429 পেলে exponential backoff (1s, 2s, 4s)
- TPS 1 → একসাথে একাধিক ASIN এক রিকোয়েস্টে (max 10)
- Cron-এ batch refresh (রাতে)

---

## ১১. amazon-blog-writer ইন্টিগ্রেশন

### ১১.১ নতুন ফাইল: `ez_writer/creators_api.py`

```python
class CreatorsApiClient:
    def __init__(self, client_id, client_secret, partner_tag, marketplace='www.amazon.com')
    def _get_token(self) -> str          # OAuth, 55-min cache
    def get_items(self, asins: list[str]) -> list[dict]
    def search_items(self, keyword: str, limit: int = 10) -> list[dict]
    def build_affiliate_url(self, asin: str) -> str
```

### ১১.২ নতুন ফাইল: `ez_writer/nextjs_publisher.py`

```python
class NextJsPublisher:
    def __init__(self, site_url, api_key)
    def health(self) -> bool
    def get_or_create_category(self, name: str) -> int
    def upload_media(self, webp_bytes: bytes, filename: str, alt: str) -> dict
    def create_post(self, payload: dict) -> dict
```

### ১১.৩ বিদ্যমান ফাইলে পরিবর্তন

> **সিদ্ধান্ত:** WordPress সাপোর্ট **সম্পূর্ণ বাদ**। `amazon-blog-writer` এখন শুধু burrpick.com-এর জন্য, আলাদা রেপোতে থাকবে।

| ফাইল                         | লাইন       | পরিবর্তন                                                                  |
| :--------------------------- | :--------- | :------------------------------------------------------------------------ |
| `app.py`                     | 369        | `get_partner_tag()` fallback `'best99-20'` সরান → config থেকে বাধ্যতামূলক |
| `app.py`                     | 645        | `generate_ai_content()` — অপরিবর্তিত                                      |
| `product_review.py`          | 311        | `scrape_product()` → Creators API (flag on) বা scrape (flag off)          |
| `product_review.py`          | 669, 790   | `rel="nofollow"` → `rel="nofollow sponsored noopener"`                    |
| `product_review.py`          | 762-796    | inline CSS → `.abw-*` class                                               |
| `product_review.py`          | 843        | `post_to_wordpress()` → **`post_to_nextjs()`** (WP কোড মুছে ফেলুন)        |
| `buying_guide_ii.py`         | 750, 774   | Bing image → নিজের ছবি / AI image (Creators API flag on হলে অফিসিয়াল)    |
| `buying_guide_ii.py`         | 1112       | `upload_image_to_wordpress()` → `NextJsPublisher.upload_media()`          |
| `buying_guide_ii.py`         | 1132       | `get_image_url()` → publisher response থেকে                               |
| `howto_article.py`           | 1545, 1605 | একই                                                                       |
| `info_article.py`            | 1555, 1620 | একই                                                                       |
| `qa_article.py`              | 1368, 1428 | একই                                                                       |
| `product_roundup.py`         | 1899       | একই                                                                       |
| `product_roundup_by_asin.py` | 1223       | একই                                                                       |
| `listicle.py`                | 1774       | একই                                                                       |
| `listicle_by_asin.py`        | 1121       | একই                                                                       |
| `comparison_article.py`      | 1140       | একই                                                                       |
| `settings.html`              | —          | WordPress ফিল্ড সরান → Next.js target + Creators API (optional)           |
| `settings.js`                | —          | নতুন ফিল্ড handle                                                         |
| `app_config.example.json`    | —          | `wp_sites` সরান → `nextjs_sites`, `creators_api`                          |

### ১১.৪ নতুন config ব্লক

```json
{
  "nextjs_sites": [{ "name": "BurrPick", "url": "https://burrpick.com", "api_key": "..." }],
  "selected_nextjs_site": 0,
  "creators_api": {
    "enabled": false,
    "client_id": "",
    "client_secret": "",
    "partner_tag": "burrpick-20",
    "marketplace": "www.amazon.com"
  },
  "image_source": "own_photos",
  "publish_target": "nextjs"
}
```

### ১১.৫ Migration Path

1. **আলাদা রেপো** তৈরি করুন (যেমন `burrpick-writer`)
2. `creators_api.py` (optional) + `nextjs_publisher.py` তৈরি
3. `settings.html/js` — WordPress ফিল্ড সরান
4. `product_review.py` — `post_to_wordpress()` → `post_to_nextjs()`
5. বাকি মডিউলে `upload_image_to_wordpress()` → `NextJsPublisher.upload_media()`
6. WordPress কোড সম্পূর্ণ মুছে ফেলুন
7. `requirements.txt` থেকে `python-wordpress-xmlrpc` (যদি থাকে) সরান

---

## ১২. ইমপ্লিমেন্টেশন ফেজ

### Phase 0 — প্রস্তুতি (০.৫ দিন)

| #   | টাস্ক                                                   | আউটপুট                                |
| :-- | :------------------------------------------------------ | :------------------------------------ |
| 0.1 | `burrpick.com` কিনুন (Cloudflare Registrar)             | ডোমেইন                                |
| 0.2 | Cloudflare অ্যাকাউন্ট + DNS                             | zone active                           |
| 0.3 | Creators API eligibility যাচাই (Reports → 30-day sales) | ✅/❌ (না পেলে সমস্যা নেই — flag off) |
| 0.4 | USPTO trademark চেক                                     | ✅/❌                                 |
| 0.5 | YouTube `@burrpick` handle                              | ✅/❌                                 |
| 0.6 | Associates-এ Tracking ID `burrpick-20` তৈরি             | tag                                   |

### Phase 1 — প্রজেক্ট স্ক্যাফোল্ড (১ দিন)

| #   | টাস্ক                                                                  |
| :-- | :--------------------------------------------------------------------- |
| 1.1 | `pnpm create next-app burrpick --ts --tailwind --app --src-dir`        |
| 1.2 | `pnpm add @opennextjs/cloudflare drizzle-orm zod isomorphic-dompurify` |
| 1.3 | `pnpm add -D drizzle-kit vitest @playwright/test`                      |
| 1.4 | `npx shadcn@latest init` + কম্পোনেন্ট                                  |
| 1.5 | `wrangler.jsonc` (D1, R2, Cron, nodejs_compat)                         |
| 1.6 | `open-next.config.ts` (R2 incremental cache)                           |
| 1.7 | `tsconfig.json` strict mode                                            |
| 1.8 | ESLint + Prettier                                                      |
| 1.9 | `src/lib/env.ts` (Zod env validation)                                  |

**Acceptance:** `pnpm dev` চলে, `pnpm build` পাস করে।

### Phase 2 — ডেটাবেস ও ডেটা লেয়ার (১.৫ দিন)

| #   | টাস্ক                                                       |
| :-- | :---------------------------------------------------------- |
| 2.1 | `src/db/schema.ts` — ১০টি টেবিল                             |
| 2.2 | `drizzle.config.ts`                                         |
| 2.3 | `pnpm drizzle-kit generate` → `migrations/0000_initial.sql` |
| 2.4 | `wrangler d1 create burrpick-db`                            |
| 2.5 | `wrangler d1 migrations apply burrpick-db --local`          |
| 2.6 | `src/db/index.ts` — D1 client factory                       |
| 2.7 | `src/db/queries/*.ts` — ৫টি query module                    |
| 2.8 | `scripts/seed.ts` — ক্যাটাগরি + admin user                  |
| 2.9 | Unit test: queries                                          |

**Acceptance:** লোকাল D1-এ seed ডেটা দেখা যায়।

### Phase 3 — Auth ও সিকিউরিটি (১ দিন)

| #   | টাস্ক                                   |
| :-- | :-------------------------------------- |
| 3.1 | `src/lib/auth.ts` — PBKDF2 + session    |
| 3.2 | `src/lib/rate-limit.ts`                 |
| 3.3 | `src/middleware.ts` — admin protection  |
| 3.4 | `public/_headers` — security headers    |
| 3.5 | `/admin/login` পেজ + `/api/admin/login` |
| 3.6 | Unit test: auth, rate-limit             |

**Acceptance:** লগইন/লগআউট কাজ করে, ভুল পাসওয়ার্ড rate-limited।

### Phase 4 — Post Processor ও SEO লাইব্রেরি (১.৫ দিন)

| #   | টাস্ক                                                         |
| :-- | :------------------------------------------------------------ |
| 4.1 | `src/lib/post-processor.ts`                                   |
| 4.2 | `src/lib/schema-jsonld.ts`                                    |
| 4.3 | `src/lib/slug.ts` + `reserved-slugs.ts`                       |
| 4.4 | `src/lib/seo.ts`                                              |
| 4.5 | `src/lib/reading-time.ts`                                     |
| 4.6 | Unit test: post-processor (sanitize, TOC, rel-fix, abw-class) |
| 4.7 | Unit test: schema-jsonld (সব type)                            |
| 4.8 | Unit test: slug (reserved, unique)                            |

**Acceptance:** সব unit test পাস, ৯০%+ coverage।

### Phase 5 — R2 ও Media (১ দিন)

| #   | টাস্ক                                      |
| :-- | :----------------------------------------- |
| 5.1 | `wrangler r2 bucket create burrpick-media` |
| 5.2 | `media.burrpick.com` custom domain         |
| 5.3 | `src/lib/r2.ts`                            |
| 5.4 | `/api/v1/media` + `/api/admin/media`       |
| 5.5 | Image validation (MIME, size, dimension)   |
| 5.6 | Integration test: upload → URL → delete    |

**Acceptance:** WebP আপলোড → `media.burrpick.com`-এ দেখা যায়।

### Phase 6 — প্রোডাক্ট ডেটা লেয়ার (১.৫ দিন)

> **গুরুত্বপূর্ণ:** Creators API এখনো নেই — তাই **ম্যানুয়াল মোড ডিফল্ট**, Creators API optional।

| #   | টাস্ক                                                                              |
| :-- | :--------------------------------------------------------------------------------- |
| 6.1 | `src/lib/product-source.ts` — feature flag router                                  |
| 6.2 | **ম্যানুয়াল মোড:** `manual_products` টেবিল + admin UI (ASIN, title, image, specs) |
| 6.3 | `src/lib/creators-api.ts` — OAuth + GetItems (flag on হলে)                         |
| 6.4 | `product_cache` টেবিল ব্যবহার (flag on হলে)                                        |
| 6.5 | Fallback logic (stale cache → manual → null)                                       |
| 6.6 | Rate limit backoff                                                                 |
| 6.7 | Unit test: flag router, token cache, cache TTL, fallback                           |
| 6.8 | Manual test: ম্যানুয়াল ASIN → প্রোডাক্ট কার্ড                                     |

**Acceptance:** `CREATORS_API_ENABLED=false` → ম্যানুয়াল ডেটা দিয়ে প্রোডাক্ট কার্ড render হয়। `true` হলে (credentials থাকলে) অটো ডেটা।

### Phase 7 — পাবলিক UI (৩ দিন)

| #    | টাস্ক                                                      |
| :--- | :--------------------------------------------------------- |
| 7.1  | `globals.css` — design tokens (Coffee Brown)               |
| 7.2  | `layout.tsx` — fonts (Newsreader, Inter, JetBrains Mono)   |
| 7.3  | `site-header.tsx`, `site-footer.tsx`, `disclosure-bar.tsx` |
| 7.4  | `article-layout.tsx` + সব article কম্পোনেন্ট               |
| 7.5  | হোম পেজ                                                    |
| 7.6  | `/best/[category]`, `/reviews/[slug]`, `/compare/[slug]`   |
| 7.7  | `/how-to/[slug]`, `/guides/[slug]`, `/category/[slug]`     |
| 7.8  | `/search`                                                  |
| 7.9  | ৬টি legal পেজ                                              |
| 7.10 | `sitemap.ts`, `robots.ts`, `manifest.ts`                   |
| 7.11 | JSON-LD injection                                          |
| 7.12 | OneLink script + click beacon                              |
| 7.13 | E2E test: সব পেজ render                                    |

**Acceptance:** Lighthouse ≥ 95, সব পেজ 200।

### Phase 8 — Admin Panel (৩.৫ দিন)

| #    | টাস্ক                                    |
| :--- | :--------------------------------------- |
| 8.1  | `admin/layout.tsx` — sidebar             |
| 8.2  | Dashboard (stats)                        |
| 8.3  | Post table (filter, search, bulk)        |
| 8.4  | `post-editor.tsx` — TipTap + HTML toggle |
| 8.5  | `serp-preview.tsx`                       |
| 8.6  | `media-picker.tsx`                       |
| 8.7  | `schedule-picker.tsx`                    |
| 8.8  | Category manager                         |
| 8.9  | Settings form                            |
| 8.10 | Backup export                            |
| 8.11 | E2E test: create → edit → publish        |

**🛡️ Affiliate Safety Center (P0 — নতুন):**

| #    | টাস্ক                                                                    |
| :--- | :----------------------------------------------------------------------- |
| 8.12 | `src/lib/amazon-link.ts` — `buildAmazonUrl()`                            |
| 8.13 | `site_settings.affiliate_mode` ফিল্ড + migration                         |
| 8.14 | `tag_change_log` টেবিল + migration                                       |
| 8.15 | `/api/admin/affiliate/status` + `/toggle`                                |
| 8.16 | `affiliate-safety-center.tsx` — Emergency toggle UI (confirm: "DISABLE") |
| 8.17 | `src/lib/bulk-tag-replace.ts` — preview + replace                        |
| 8.18 | `/api/admin/affiliate/preview-replace` + `/bulk-replace`                 |
| 8.19 | `bulk-tag-replace-form.tsx` — preview → apply UI                         |
| 8.20 | `/api/admin/affiliate/health` + link health dashboard                    |
| 8.21 | `/api/admin/affiliate/undo` + rollback UI                                |
| 8.22 | Unit test: `buildAmazonUrl` (active/disabled), `bulkReplaceTag`          |
| 8.23 | E2E test: toggle disable → সব লিংক tag ছাড়া → enable → ফিরে আসে         |

**Acceptance:** সম্পূর্ণ পোস্ট lifecycle admin থেকে + এক ক্লিকে সব affiliate লিংক disable/enable।

### Phase 9 — API v1 ও Cron (১ দিন)

| #   | টাস্ক                                                       |
| :-- | :---------------------------------------------------------- |
| 9.1 | `/api/v1/health`, `/categories`, `/media`, `/posts`         |
| 9.2 | Bearer auth middleware                                      |
| 9.3 | Zod validation                                              |
| 9.4 | Cron handler (scheduled publish + IndexNow + price refresh) |
| 9.5 | Integration test: সব endpoint                               |

**Acceptance:** curl দিয়ে সব endpoint কাজ করে।

### Phase 10 — amazon-blog-writer ইন্টিগ্রেশন (২ দিন)

> **সিদ্ধান্ত:** WordPress সম্পূর্ণ বাদ। আলাদা রেপো (`burrpick-writer`)।

| #    | টাস্ক                                                                      |
| :--- | :------------------------------------------------------------------------- |
| 10.1 | **আলাদা রেপো** তৈরি (`burrpick-writer`) — শুধু এই সাইটের জন্য              |
| 10.2 | `ez_writer/creators_api.py` (optional, flag-controlled)                    |
| 10.3 | `ez_writer/nextjs_publisher.py`                                            |
| 10.4 | `settings.html/js` — WordPress ফিল্ড সরান, Next.js target যোগ              |
| 10.5 | `app_config.example.json` — `wp_sites` সরান                                |
| 10.6 | `product_review.py` — `post_to_wordpress()` → `post_to_nextjs()`           |
| 10.7 | সব মডিউলে `upload_image_to_wordpress()` → `NextJsPublisher.upload_media()` |
| 10.8 | `rel` fix + `.abw-*` class                                                 |
| 10.9 | End-to-end: ASIN → draft → site                                            |

**Acceptance:** সফটওয়্যার থেকে পোস্ট draft হিসেবে সাইটে আসে, WordPress কোড নেই।

### Phase 11 — ডিপ্লয়মেন্ট (১ দিন)

| #    | টাস্ক                                   |
| :--- | :-------------------------------------- |
| 11.1 | `wrangler d1 migrations apply --remote` |
| 11.2 | `wrangler secret put` (৬টি)             |
| 11.3 | `pnpm build && wrangler deploy`         |
| 11.4 | Custom domain `burrpick.com`            |
| 11.5 | `media.burrpick.com` R2                 |
| 11.6 | Cron trigger                            |
| 11.7 | Smoke test (সব পেজ)                     |

**Acceptance:** প্রোডাকশনে সাইট লাইভ।

### Phase 12 — কনটেন্ট ও লঞ্চ (২-৩ সপ্তাহ)

| #    | টাস্ক                                         |
| :--- | :-------------------------------------------- |
| 12.1 | প্রথম ১৫-২০টি পোস্ট                           |
| 12.2 | প্রতিটিতে YouTube ভিডিও + নিজের ছবি           |
| 12.3 | GSC + Bing Webmaster সাবমিট                   |
| 12.4 | Cloudflare Web Analytics                      |
| 12.5 | ১০ পোস্ট লাইভ → Associates Website List-এ যোগ |
| 12.6 | OneLink সেটআপ (UK + CA)                       |

**মোট অনুমান:** ~১৯-২১ কার্যদিবস (কনটেন্ট বাদে)।

### ১২.১ প্রথম ৩০ পোস্টের কনটেন্ট ক্যালেন্ডার (Coffee & Espresso)

> **নোট:** `KITCHEN-GADGET-MASTER-PLAN.md` আর নেই, তাই ক্যালেন্ডার এখানে সংরক্ষিত।

#### Pillar / Roundup (৮টি) — `/best/[category]`

| #   | টাইটেল                                     | Slug                                     | Target Keyword                   | Category          |
| :-- | :----------------------------------------- | :--------------------------------------- | :------------------------------- | :---------------- |
| 1   | Best Espresso Machines Under $500 (2026)   | `best-espresso-machines-under-500`       | best espresso machine under 500  | espresso-machines |
| 2   | Best Espresso Machines Under $1000         | `best-espresso-machines-under-1000`      | best espresso machine under 1000 | espresso-machines |
| 3   | Best Budget Espresso Machine for Beginners | `best-budget-espresso-machine-beginners` | best budget espresso machine     | espresso-machines |
| 4   | Best Coffee Grinders for Espresso          | `best-coffee-grinders-for-espresso`      | best espresso grinder            | coffee-grinders   |
| 5   | Best Electric Gooseneck Kettles            | `best-electric-gooseneck-kettles`        | best gooseneck kettle            | kettles           |
| 6   | Best Milk Frothers for Home Baristas       | `best-milk-frothers`                     | best milk frother                | milk-frothers     |
| 7   | Best Espresso Accessories Starter Kit      | `best-espresso-accessories-starter-kit`  | espresso accessories             | accessories       |
| 8   | Best Coffee Scales for Pour-Over           | `best-coffee-scales-pour-over`           | best coffee scale                | accessories       |

#### Product Reviews (১০টি) — `/reviews/[slug]`

| #   | প্রোডাক্ট                | Slug                              | Category          |
| :-- | :----------------------- | :-------------------------------- | :---------------- |
| 9   | Breville Barista Express | `breville-barista-express-review` | espresso-machines |
| 10  | Gaggia Classic Pro       | `gaggia-classic-pro-review`       | espresso-machines |
| 11  | De'Longhi Dedica EC685   | `delonghi-dedica-ec685-review`    | espresso-machines |
| 12  | Rancilio Silvia          | `rancilio-silvia-review`          | espresso-machines |
| 13  | Flair 58                 | `flair-58-review`                 | espresso-machines |
| 14  | Baratza Encore ESP       | `baratza-encore-esp-review`       | coffee-grinders   |
| 15  | 1Zpresso J-Max           | `1zpresso-j-max-review`           | coffee-grinders   |
| 16  | Fellow Stagg EKG         | `fellow-stagg-ekg-review`         | kettles           |
| 17  | Breville Milk Cafe       | `breville-milk-cafe-review`       | milk-frothers     |
| 18  | Timemore Black Mirror    | `timemore-black-mirror-review`    | accessories       |

#### Comparison (৫টি) — `/compare/[slug]`

| #   | টাইটেল                                         | Slug                                             |
| :-- | :--------------------------------------------- | :----------------------------------------------- |
| 19  | Breville Barista Express vs Gaggia Classic Pro | `breville-barista-express-vs-gaggia-classic-pro` |
| 20  | De'Longhi Dedica vs Breville Bambino           | `delonghi-dedica-vs-breville-bambino`            |
| 21  | Baratza Encore ESP vs 1Zpresso J-Max           | `baratza-encore-esp-vs-1zpresso-j-max`           |
| 22  | Fellow Stagg EKG vs Cosori Gooseneck           | `fellow-stagg-ekg-vs-cosori-gooseneck`           |
| 23  | Flair 58 vs Rancilio Silvia                    | `flair-58-vs-rancilio-silvia`                    |

#### How-To / Troubleshooting (৫টি) — `/how-to/[slug]`

| #   | টাইটেল                                 | Slug                                    |
| :-- | :------------------------------------- | :-------------------------------------- |
| 24  | How to Dial In an Espresso Grinder     | `how-to-dial-in-espresso-grinder`       |
| 25  | Why Is My Espresso Sour? (5 Fixes)     | `why-is-my-espresso-sour`               |
| 26  | How to Descale an Espresso Machine     | `how-to-descale-espresso-machine`       |
| 27  | How to Froth Milk Without a Steam Wand | `how-to-froth-milk-without-steam-wand`  |
| 28  | Espresso Machine Maintenance Schedule  | `espresso-machine-maintenance-schedule` |

#### Buying Guide / Info (২টি) — `/guides/[slug]`

| #   | টাইটেল                                               | Slug                            |
| :-- | :--------------------------------------------------- | :------------------------------ |
| 29  | Espresso Machine Buying Guide: What Actually Matters | `espresso-machine-buying-guide` |
| 30  | Portafilter Sizes Explained (51mm vs 54mm vs 58mm)   | `portafilter-sizes-explained`   |

#### ক্যাটাগরি (৬টি)

| Name              | Slug                |
| :---------------- | :------------------ |
| Espresso Machines | `espresso-machines` |
| Coffee Grinders   | `coffee-grinders`   |
| Kettles           | `kettles`           |
| Milk Frothers     | `milk-frothers`     |
| Accessories       | `accessories`       |
| Coffee Guides     | `coffee-guides`     |

#### প্রতিটি পোস্টের চেকলিস্ট

- [ ] নিজের YouTube ভিডিও এম্বেড (থাকলে)
- [ ] নিজের তোলা ছবি (কমপক্ষে ২টি)
- [ ] Quick Verdict box (৩টি প্রোডাক্ট)
- [ ] Pros & Cons
- [ ] Comparison table (roundup/review-এ)
- [ ] FAQ section (৫টি প্রশ্ন)
- [ ] Internal links (কমপক্ষে ৩টি)
- [ ] Affiliate disclosure
- [ ] `rel="nofollow sponsored noopener"`
- [ ] কোনো লাইভ দাম নেই (Creators API off হলে)
- [ ] SEO title ≤ 60 char, description ≤ 155 char
- [ ] Focus keyword
- [ ] Author + Last Updated

#### প্রকাশের ক্রম (সুপারিশ)

| সপ্তাহ | পোস্ট                                         |
| :----- | :-------------------------------------------- |
| ১      | #1, #4, #9, #24, #29 (৫টি — pillar + সহজ win) |
| ২      | #2, #3, #5, #10, #14 (৫টি)                    |
| ৩      | #6, #7, #11, #15, #19 (৫টি)                   |
| ৪      | #8, #12, #16, #20, #25 (৫টি)                  |
| ৫      | #13, #17, #18, #21, #26 (৫টি)                 |
| ৬      | #22, #23, #27, #28, #30 (৫টি)                 |

> **১০ পোস্ট লাইভ হলে** (সপ্তাহ ২ শেষে) → Associates Website List-এ `burrpick.com` যোগ করুন।

---

## ১৩. টেস্টিং প্ল্যান

### ১৩.১ Unit Tests (Vitest)

| ফাইল                     | কেস                                                           |
| :----------------------- | :------------------------------------------------------------ |
| `post-processor.test.ts` | sanitize XSS, TOC extract, rel-fix, abw-class map, word count |
| `schema-jsonld.test.ts`  | প্রতিটি postType-এর স্কিমা, VideoObject, Breadcrumb           |
| `slug.test.ts`           | slugify, reserved block, unique suffix                        |
| `auth.test.ts`           | hash/verify, session expiry, cookie sign/verify               |
| `creators-api.test.ts`   | token cache, TTL, fallback, backoff                           |
| `rate-limit.test.ts`     | window, limit, reset                                          |

**টার্গেট:** ৯০%+ line coverage।

### ১৩.২ Integration Tests

| ফাইল                 | কেস                                                  |
| :------------------- | :--------------------------------------------------- |
| `api-posts.test.ts`  | create, validation error, auth error, duplicate slug |
| `api-media.test.ts`  | upload, invalid MIME, oversize, delete               |
| `admin-auth.test.ts` | login, wrong password, rate limit, logout            |

### ১৩.৩ E2E Tests (Playwright)

| ফাইল                   | কেস                                                                  |
| :--------------------- | :------------------------------------------------------------------- |
| `public-pages.spec.ts` | home, best, review, compare, how-to, guides, category, search, legal |
| `admin-flow.spec.ts`   | login → create post → edit → publish → verify public                 |
| `seo.spec.ts`          | meta tags, JSON-LD valid, sitemap, robots, canonical                 |

### ১৩.৪ Manual QA

| #   | চেক                            |
| :-- | :----------------------------- |
| 1   | Mobile (375px) — সব পেজ        |
| 2   | Tablet (768px)                 |
| 3   | Desktop (1440px)               |
| 4   | Dark mode toggle               |
| 5   | Amazon button → সঠিক URL + tag |
| 6   | Click beacon → D1-এ row        |
| 7   | OneLink redirect (UK/CA VPN)   |
| 8   | YouTube embed                  |
| 9   | TOC scroll highlight           |
| 10  | Sticky mobile CTA              |

### ১৩.৫ Performance

| টুল                 | টার্গেট                       |
| :------------------ | :---------------------------- |
| Lighthouse (mobile) | Perf ≥ 95, SEO 100, A11y ≥ 95 |
| WebPageTest         | TTFB < 100ms                  |
| Bundle size         | First load JS < 120KB         |

### ১৩.৬ Security

| চেক         | পদ্ধতি                             |
| :---------- | :--------------------------------- |
| XSS         | `<script>` inject → sanitized      |
| CSRF        | cross-origin POST → blocked        |
| Auth bypass | `/admin` without cookie → redirect |
| API key     | wrong key → 401                    |
| Rate limit  | 100+ req → 429                     |
| Headers     | securityheaders.com → A+           |

---

## ১৪. বাগ/ইস্যু ট্র্যাকিং ও QA চেকলিস্ট

### ১৪.১ Issue Template

```markdown
## Bug Report

**ID:** BUG-001
**Severity:** Critical | High | Medium | Low
**Area:** Public | Admin | API | DB | Deploy | Content
**Steps to reproduce:**

1.
2. **Expected:**
   **Actual:**
   **Environment:** local | preview | production
   **Screenshot/Log:**
```

### ১৪.২ Severity Definition

| Level    | মানে                                | SLA        |
| :------- | :---------------------------------- | :--------- |
| Critical | সাইট ডাউন, ডেটা লস, সিকিউরিটি ব্রিচ | তাৎক্ষণিক  |
| High     | মূল ফিচার ভাঙা (publish, login)     | ১ দিন      |
| Medium   | UI/UX সমস্যা, non-blocking          | ৩ দিন      |
| Low      | cosmetic, typo                      | পরের রিলিজ |

### ১৪.৩ Pre-Launch QA Checklist

**কনটেন্ট**

- [ ] সব পোস্টে affiliate disclosure
- [ ] সব Amazon লিংকে `rel="nofollow sponsored noopener"`
- [ ] কোনো লাইভ দাম নেই (Creators API ছাড়া)
- [ ] কোনো Bing/Amazon scrape ইমেজ নেই
- [ ] প্রতিটি পোস্টে author + last updated
- [ ] YouTube ভিডিও কাজ করে

**SEO**

- [ ] প্রতিটি পোস্টে unique title + description
- [ ] JSON-LD valid (Rich Results Test)
- [ ] sitemap.xml-এ সব published পোস্ট
- [ ] robots.txt সঠিক
- [ ] canonical সঠিক
- [ ] OG image সব পোস্টে
- [ ] Internal links কাজ করে

**Technical**

- [ ] Lighthouse ≥ 95
- [ ] Mobile responsive
- [ ] Dark mode
- [ ] 404 পেজ
- [ ] Security headers A+
- [ ] `/admin` noindex
- [ ] `/api` noindex

**Amazon Compliance**

- [ ] Disclosure text হুবহু
- [ ] Website List-এ ডোমেইন
- [ ] OneLink সক্রিয়
- [ ] কোনো price tracking নেই
- [ ] কোনো auto-redirect নেই
- [ ] কোনো pop-up নেই

**Backup**

- [ ] D1 export কাজ করে
- [ ] R2 bucket listing
- [ ] Admin backup JSON

---

## ১৫. ডিপ্লয়মেন্ট গাইড

### ১৫.১ প্রথমবার সেটআপ

```bash
# 1. Cloudflare login
npx wrangler login

# 2. D1 তৈরি
npx wrangler d1 create burrpick-db
# → wrangler.jsonc-এ database_id কপি করুন

# 3. R2 তৈরি
npx wrangler r2 bucket create burrpick-media

# 4. Migration (remote)
npx wrangler d1 migrations apply burrpick-db --remote

# 5. Secrets
npx wrangler secret put SESSION_SECRET
npx wrangler secret put API_KEY_SALT
npx wrangler secret put CREATORS_CLIENT_ID
npx wrangler secret put CREATORS_CLIENT_SECRET
npx wrangler secret put INDEXNOW_KEY
npx wrangler secret put CRON_SECRET

# 6. Build & deploy
pnpm build
npx wrangler deploy
```

### ১৫.২ `wrangler.jsonc` টেমপ্লেট

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "burrpick",
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": { "directory": ".open-next/assets", "binding": "ASSETS" },
  "d1_databases": [{ "binding": "DB", "database_name": "burrpick-db", "database_id": "<ID>" }],
  "r2_buckets": [{ "binding": "MEDIA", "bucket_name": "burrpick-media" }],
  "triggers": {
    "crons": ["0 * * * *", "0 3 * * *"],
  },
  "observability": { "enabled": true },
}
```

### ১৫.৩ `open-next.config.ts`

```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
```

### ১৫.৪ Custom Domain

1. Cloudflare Dashboard → Workers → burrpick → Settings → Domains
2. `burrpick.com` + `www.burrpick.com` যোগ
3. `www` → apex redirect rule

### ১৫.৫ R2 Custom Domain

1. R2 → burrpick-media → Settings → Custom Domains
2. `media.burrpick.com` যোগ
3. Cache rule: `Cache Everything`, Edge TTL 1 year

### ১৫.৬ Cron

| Schedule    | কাজ                                 |
| :---------- | :---------------------------------- |
| `0 * * * *` | Scheduled post publish + revalidate |
| `0 3 * * *` | Price cache refresh + IndexNow ping |

### ১৫.৭ Rollback

```bash
# আগের deployment-এ ফিরুন
npx wrangler deployments list
npx wrangler rollback <deployment-id>
```

### ১৫.৮ Preview Environment

```bash
npx wrangler versions upload   # preview URL
```

---

## ১৬. সেটআপ গাইডলাইন

### ১৬.১ Cloudflare

1. অ্যাকাউন্ট তৈরি → `burrpick.com` zone যোগ
2. Registrar-এ ডোমেইন কিনুন (at-cost)
3. Workers & Pages → enable
4. D1 → create database
5. R2 → enable (payment method লাগতে পারে, ফ্রি টিয়ার)
6. Web Analytics → enable

### ১৬.২ Amazon Associates

1. Associates Central → Account Settings → **Edit your website list**
2. `burrpick.com` যোগ (১০ পোস্ট লাইভ হওয়ার পর)
3. **Tracking IDs** → `burrpick-20` তৈরি
4. **Tools → OneLink** → Get Started → Canada + UK → Save
5. UK/CA-র payment + tax info সেট
6. **Creators API (optional):** Tools → Creators API → Create Application
   - ✅ পেলে → `wrangler secret put CREATORS_API_ENABLED true`
   - ❌ না পেলে → Contact Us ফর্মে request, সাইট ম্যানুয়াল মোডে চলবে

> **মনে রাখবেন:** Creators API ছাড়াও সাইট সম্পূর্ণ কাজ করবে — শুধু প্রোডাক্ট ডেটা ম্যানুয়ালি দিতে হবে।

### ১৬.৩ Google Search Console

1. `burrpick.com` property যোগ (Domain verification)
2. DNS TXT record
3. `sitemap.xml` সাবমিট
4. URL Inspection → প্রথম পোস্ট index request

### ১৬.৪ Bing Webmaster Tools

1. GSC থেকে import
2. IndexNow key সেট
3. sitemap সাবমিট

### ১৬.৫ YouTube

1. `@burrpick` handle
2. চ্যানেল description-এ সাইট লিংক
3. প্রতিটি ভিডিও description-এ সাইট লিংক
4. About পেজে `sameAs` link

### ১৬.৬ Analytics

- **Cloudflare Web Analytics** (cookie-less, consent banner লাগবে না) ✅
- **Google Search Console** (search performance) ✅
- ~~GA4~~ — বাদ (consent banner লাগবে, Cloudflare যথেষ্ট)

---

## ১৭. অপারেশনস ও মেইনটেন্যান্স

### ১৭.১ দৈনিক

- [ ] Cron log চেক (scheduled publish)
- [ ] Error rate (Cloudflare dashboard)

### ১৭.২ সাপ্তাহিক

- [ ] GSC → নতুন query/impression
- [ ] Broken link check (`scripts/check-links.ts`)
- [ ] Click events → কোন পোস্ট/ASIN কনভার্ট করছে

### ১৭.৩ মাসিক

- [ ] D1 backup (`scripts/backup.ts`)
- [ ] `pnpm audit`
- [ ] Dependency update
- [ ] Creators API usage vs limit (flag on হলে)
- [ ] Content refresh (পুরোনো পোস্ট)

### ১৭.৪ Backup Strategy

| ডেটা    | পদ্ধতি               | ফ্রিকোয়েন্সি |
| :------ | :------------------- | :------------ |
| D1      | `wrangler d1 export` | সাপ্তাহিক     |
| R2      | `rclone sync`        | মাসিক         |
| Config  | Git                  | প্রতি commit  |
| Secrets | Password manager     | পরিবর্তনে     |

### ১৭.৫ Monitoring

- Cloudflare Workers analytics (requests, errors, CPU)
- D1 query performance
- R2 storage usage
- Uptime: Cloudflare Health Checks (free tier-এ সীমিত)

---

## ১৮. ঝুঁকি ও রোলব্যাক

| ঝুঁকি                              | সম্ভাবনা | প্রভাব | প্রশমন                   | রোলব্যাক                               |
| :--------------------------------- | :------- | :----- | :----------------------- | :------------------------------------- |
| Creators API eligibility না পাওয়া | নিম্ন    | 🟡     | Contact Us request       | scrape fallback                        |
| Workers 10ms CPU exceed            | নিম্ন    | 🟡     | ISR cache, Drizzle       | cache TTL বাড়ান                       |
| D1 write limit                     | নিম্ন    | 🟡     | batch writes             | —                                      |
| R2 egress (ফ্রি)                   | নিম্ন    | 🟢     | $0 egress                | —                                      |
| Amazon account ban                 | নিম্ন    | 🔴     | Creators API, disclosure | **🛡️ Kill Switch (এক ক্লিকে disable)** |
| AI content penalty                 | মাঝারি   | 🟡     | draft → human review     | পোস্ট unpublish                        |
| Deploy failure                     | নিম্ন    | 🟡     | preview test             | `wrangler rollback`                    |
| Data loss                          | নিম্ন    | 🔴     | সাপ্তাহিক backup         | restore from export                    |
| Domain expiry                      | নিম্ন    | 🔴     | auto-renew               | —                                      |

---

## ১৯. সংযোজন: কনফিগ ফাইল টেমপ্লেট

### ১৯.১ `.env.example`

```bash
# Cloudflare
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=

# App
NEXT_PUBLIC_SITE_URL=https://burrpick.com
NEXT_PUBLIC_MEDIA_URL=https://media.burrpick.com

# Secrets (wrangler secret put)
SESSION_SECRET=
API_KEY_SALT=
INDEXNOW_KEY=
CRON_SECRET=

# Creators API (optional — flag off হলে ম্যানুয়াল মোড)
CREATORS_API_ENABLED=false
CREATORS_CLIENT_ID=
CREATORS_CLIENT_SECRET=
```

### ১৯.২ `drizzle.config.ts`

```ts
import { defineConfig } from "drizzle-kit";
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
  driver: "d1-http",
});
```

### ১৯.৩ `src/lib/env.ts`

```ts
import { z } from "zod";
export const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_MEDIA_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  API_KEY_SALT: z.string().min(16),
  INDEXNOW_KEY: z.string().min(8),
  CRON_SECRET: z.string().min(16),
  // Creators API — optional
  CREATORS_API_ENABLED: z.enum(["true", "false"]).default("false"),
  CREATORS_CLIENT_ID: z.string().optional(),
  CREATORS_CLIENT_SECRET: z.string().optional(),
});
export type Env = z.infer<typeof envSchema>;
```

### ১৯.৪ `src/lib/reserved-slugs.ts`

```ts
export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "best",
  "reviews",
  "compare",
  "how-to",
  "guides",
  "category",
  "search",
  "about",
  "contact",
  "affiliate-disclosure",
  "privacy-policy",
  "terms",
  "how-we-test",
  "sitemap.xml",
  "robots.txt",
  "manifest.webmanifest",
  "favicon.ico",
  "_next",
  "static",
]);
```

### ১৯.৫ `package.json` scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "preview": "opennextjs-cloudflare build && opennextjs-cloudflare preview",
    "deploy": "opennextjs-cloudflare build && opennextjs-cloudflare deploy",
    "db:generate": "drizzle-kit generate",
    "db:migrate:local": "wrangler d1 migrations apply burrpick-db --local",
    "db:migrate:remote": "wrangler d1 migrations apply burrpick-db --remote",
    "db:seed": "tsx scripts/seed.ts",
    "db:backup": "tsx scripts/backup.ts",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint .",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit"
  }
}
```

---

## ২০. ✅ চূড়ান্ত সিদ্ধান্ত (নিশ্চিত — ২০২৬-১২-১০)

সব সিদ্ধান্ত নিশ্চিত হয়েছে। প্ল্যান এখন **build-ready**।

| #   | বিষয়                   | চূড়ান্ত সিদ্ধান্ত                                                                                | প্ল্যানে প্রতিফলিত        |
| :-- | :---------------------- | :------------------------------------------------------------------------------------------------ | :------------------------ |
| 1   | **Creators API**        | ❌ এখন নেই → **Feature flag OFF**, ম্যানুয়াল প্রোডাক্ট ডেটা। পরে পেলে শুধু flag + secret বদলাবেন | সেকশন ১.১.১, ৪.৯, Phase 6 |
| 2   | **Admin editor**        | ✅ TipTap + HTML toggle                                                                           | সেকশন ৯.৭, Phase 8        |
| 3   | **Dark mode**           | ✅ হ্যাঁ (toggle)                                                                                 | সেকশন ৯, Phase 7          |
| 4   | **Search**              | ✅ হ্যাঁ (client-side, D1 FTS5)                                                                   | সেকশন ৪.১২, Phase 7       |
| 5   | **GA4**                 | ❌ না — শুধু Cloudflare Analytics                                                                 | সেকশন ১৬.৬                |
| 6   | **Newsletter**          | ❌ v1-এ নেই (v2)                                                                                  | সেকশন ১.২                 |
| 7   | **Comments**            | ❌ v1-এ নেই (v2)                                                                                  | সেকশন ১.২                 |
| 8   | **কনটেন্ট ক্যালেন্ডার** | ✅ ৩০ পোস্ট — এই ডকুমেন্টে সেকশন ১২.১-এ সংরক্ষিত                                                  | সেকশন ১২.১                |
| 9   | **WordPress**           | ❌ **সম্পূর্ণ বাদ** — `amazon-blog-writer` আলাদা রেপো, শুধু এই সাইটের জন্য                        | সেকশন ১১.৩, Phase 10      |
| 10  | **কনটেন্ট লেখা**        | ✅ আপনি নিজে করবেন, আমি টুল দেব                                                                   | Phase 12                  |

### ২০.১ Creators API — আপনার প্রশ্নের সারসংক্ষেপ

> **প্রশ্ন:** "Creators API না পেলে কি ব্যবহার করা ঠিক হবে?"

**উত্তর:** হ্যাঁ, **সম্পূর্ণ ঠিক**। Creators API ছাড়া সাইট ১০০% কাজ করবে। শুধু ৩টি জিনিস ম্যানুয়ালি করতে হবে:

| কাজ                    | Creators API ছাড়া                              |
| :--------------------- | :---------------------------------------------- |
| প্রোডাক্ট টাইটেল/স্পেক | admin-এ নিজে লিখবেন (AI সাহায্য নিতে পারেন)     |
| প্রোডাক্ট ছবি          | নিজের YouTube ভিডিওর স্ক্রিনশট / নিজের তোলা ছবি |
| রেটিং                  | নিজের অভিজ্ঞতার রেটিং                           |

**যা যা ঠিকঠাক কাজ করবে:** affiliate লিংক, OneLink (US/UK/CA), SEO, JSON-LD, internal linking, search, admin panel — সব।

**পরে Creators API পেলে:**

```bash
npx wrangler secret put CREATORS_API_ENABLED   # → true
npx wrangler secret put CREATORS_CLIENT_ID
npx wrangler secret put CREATORS_CLIENT_SECRET
```

কোনো কোড পরিবর্তন লাগবে না।

### ২০.২ Scrape — চূড়ান্ত সিদ্ধান্ত

> **আপনার সিদ্ধান্ত:** scrape **রাখা হবে**। আপনি অনেক আগে থেকেই এই সিস্টেম ব্যবহার করছেন।

| ব্যবহার                              | সিদ্ধান্ত                       |
| :----------------------------------- | :------------------------------ |
| ASIN-এর টাইটেল/ফিচার পড়া (internal) | ✅ রাখা হবে                     |
| স্ক্র্যাপ করা ইমেজ সাইটে দেখানো      | ❌ **করবেন না** — কপিরাইট + ToS |
| স্ক্র্যাপ করা দাম দেখানো             | ❌ **করবেন না** — Amazon নিয়ম  |

> **নিরাপত্তা নেট:** ban হলে এক ক্লিকে সব লিংক disable — সেকশন ১.৪ (Affiliate Safety Center)।

### ২০.৩ 🛡️ Affiliate Safety Center — চূড়ান্ত সিদ্ধান্ত

> **আপনার প্রশ্ন:** "ban হলে এক ক্লিকে সব পোস্টের ট্যাগ চেঞ্জ করতে চাই।"

**উত্তর: হ্যাঁ, বাস্তবায়ন হবে। ৩টি স্তর:**

| স্তর | ফিচার                                                                          | অগ্রাধিকার |
| :--- | :----------------------------------------------------------------------------- | :--------- |
| ১    | **Global Tag Override** — `affiliate_mode` toggle, এক ক্লিকে সব লিংক tag ছাড়া | 🔴 P0      |
| ২    | **Bulk Tag Replace** — পুরোনো tag → নতুন tag, preview সহ                       | 🟡 P1      |
| ৩    | **Tag Change Log + Undo** — প্রতিটি পরিবর্তনের ইতিহাস                          | 🟢 P2      |

**কীভাবে কাজ করবে:**

```
Admin → /admin/affiliate → [🛑 EMERGENCY DISABLE ALL TAGS]
                                    ↓
                        site_settings.affiliate_mode = 'disabled'
                                    ↓
                        সব পেজ revalidate
                                    ↓
                        সব Amazon লিংক tag ছাড়া (লিংক কাজ করবে, কমিশন নেই)
```

**পরে আবার চালু:** `[✅ ENABLE AFFILIATE TAGS]` → সব ফিরে আসে।

**⚠️ গুরুত্বপূর্ণ সত্য:** অ্যাকাউন্ট স্থায়ীভাবে বন্ধ হলে নতুন tag-ও কাজ করবে না। Kill Switch-এর আসল কাজ **ভাঙা লিংক এড়ানো ও SEO রক্ষা করা**।

### ২০.৪ পরবর্তী ধাপ

প্ল্যান অনুমোদন করলে আমি **Phase 0** থেকে শুরু করব:

1. `burrpick` ফোল্ডারে Next.js স্ক্যাফোল্ড
2. D1 + R2 সেটআপ
3. ডাটাবেস স্কিমা (১৩টি টেবিল)
4. Auth + Admin login
5. Post processor + SEO লাইব্রেরি

প্রতিটি Phase শেষে আপনি যাচাই করতে পারবেন।

---

**শেষ কথা:** এই প্ল্যান এখন সম্পূর্ণ ও build-ready। "শুরু করো" বললে Phase 0 থেকে কোড লেখা শুরু করব।
