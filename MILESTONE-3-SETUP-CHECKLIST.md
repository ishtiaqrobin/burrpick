# Milestone 3 — আপনার সেটআপ চেকলিস্ট ও প্রয়োজনীয় তথ্য

> **তারিখ:** ২০২৬-১২-১১
> **উদ্দেশ্য:** Milestone 3 (writer ইন্টিগ্রেশন + Cloudflare লাইভ ডিপ্লয়) শুরু করার আগে আপনার যা যা করতে হবে এবং আমাকে যা যা দিতে হবে তার সম্পূর্ণ তালিকা।
> **বর্তমান অবস্থা:** Milestone 1 ও 2 সম্পূর্ণ (typecheck ✅, lint ✅, ১৯৯ টেস্ট ✅, Next.js build ✅, OpenNext build ✅)

---

## ১. 🔴 ব্লকার — এগুলো ছাড়া ডিপ্লয় সম্ভব নয়

### ১.১ Cloudflare অ্যাকাউন্ট ও ডোমেইন

| #     | কাজ                               | কোথায়                                             | খরচ      | স্ট্যাটাস |
| :---- | :-------------------------------- | :------------------------------------------------- | :------- | :-------- |
| 1.1.1 | Cloudflare অ্যাকাউন্ট তৈরি        | https://dash.cloudflare.com/sign-up                | ফ্রি     | ⬜        |
| 1.1.2 | **`burrpick.com` রেজিস্টার করুন** | Dashboard → Domain Registration → Register Domains | ~$10/বছর | ⬜        |
| 1.1.3 | DNS zone active হয়েছে কিনা যাচাই | Dashboard → Websites → burrpick.com                | —        | ⬜        |
| 1.1.4 | Workers & Pages এনাবল             | Dashboard → Workers & Pages                        | ফ্রি     | ⬜        |
| 1.1.5 | R2 এনাবল                          | Dashboard → R2 → Enable                            | ফ্রি\*   | ⬜        |
| 1.1.6 | Web Analytics এনাবল               | Dashboard → Analytics → Web Analytics              | ফ্রি     | ⬜        |

> **\* R2 নোট:** ফ্রি টিয়ারে ১০ GB storage + $0 egress। তবে R2 এনাবল করতে **পেমেন্ট মেথড (কার্ড) যোগ করতে হয়**। লিমিটের ভেতরে থাকলে চার্জ $0।
>
> **বর্তমান অবস্থা:** `nslookup burrpick.com` → **"Non-existent domain"** — অর্থাৎ ডোমেইন এখনো কেনা হয়নি।

### ১.২ Wrangler লগইন

**বর্তমান অবস্থা:** `npx wrangler whoami` → **"You are not authenticated"**

আপনাকে টার্মিনালে চালাতে হবে (আমি ব্রাউজার খুলতে পারি না):

```bash
cd "e:/Mission404/NextJs/Amazon Site/Burr-Pick"
npx wrangler login
```

ব্রাউজারে Cloudflare-এ লগইন করে **"Allow"** ক্লিক করুন। এরপর আমি deploy করতে পারব।

### ১.৩ Secrets (৪টি)

আমি `wrangler secret put` চালাব, কিন্তু **মান আপনাকে দিতে হবে** (আমি secret তৈরি বা দেখতে পারি না)।

| Secret           | দৈর্ঘ্য     | কীভাবে বানাবেন                  |
| :--------------- | :---------- | :------------------------------ |
| `SESSION_SECRET` | ৬৪ hex char | `openssl rand -hex 32`          |
| `API_KEY_SALT`   | ৩২ hex char | `openssl rand -hex 16`          |
| `INDEXNOW_KEY`   | ৮–৩২ char   | `burrpickindexnow2026` (যেকোনো) |
| `CRON_SECRET`    | ৩২ hex char | `openssl rand -hex 16`          |

**PowerShell-এ random hex বানানোর উপায়:**

```powershell
-join ((48..57) + (97..102) | Get-Random -Count 64 | ForEach-Object {[char]$_})
```

**অথবা Git Bash-এ:**

```bash
openssl rand -hex 32   # SESSION_SECRET
openssl rand -hex 16   # API_KEY_SALT
openssl rand -hex 16   # CRON_SECRET
```

> ⚠️ **এই মানগুলো কোথাও পাবলিকলি শেয়ার করবেন না।** আমাকে চ্যাটে পাঠানোর দরকার নেই — আপনি নিজে `wrangler secret put` চালাতে পারেন, অথবা আমাকে বললে আমি কমান্ড চালাব এবং আপনি টার্মিনালে মান টাইপ করবেন।

### ১.৪ Admin পাসওয়ার্ড

Seed-এর জন্য একটি admin পাসওয়ার্ড লাগবে (কমপক্ষে ১২ অক্ষর)।

```bash
SEED_ADMIN_PASSWORD="your-strong-password-here" pnpm db:seed
```

---

## ২. 🟡 Amazon Associates (ডিপ্লয়ের পর, ১০ পোস্ট লাইভ হলে)

| #   | কাজ                                                                                     | কখন                   | স্ট্যাটাস |
| :-- | :-------------------------------------------------------------------------------------- | :-------------------- | :-------- |
| 2.1 | Associates Central → Account Settings → **Edit your website list** → `burrpick.com` যোগ | ১০–১৫ পোস্ট লাইভের পর | ⬜        |
| 2.2 | **Tracking IDs** → `burrpick-20` তৈরি                                                   | একই সময়ে             | ⬜        |
| 2.3 | **Tools → OneLink** → Get Started → Canada + UK → Save                                  | একই সময়ে             | ⬜        |
| 2.4 | UK/CA payment method + tax info সেট                                                     | একই সময়ে             | ⬜        |
| 2.5 | Creators API (optional) — ৩০ দিনে ১০+ sale থাকলে                                        | পরে                   | ⬜        |

> **OneLink নোট:** Simplified OneLink-এ **কোনো JS snippet লাগে না** — শুধু Associates Central-এ একবার সেটআপ করলেই Amazon-এর সার্ভার নিজেই geo-redirect করে।

---

## ৩. 🟡 Search Console ও Bing (ডিপ্লয়ের পর)

| #   | কাজ                                                                                     | স্ট্যাটাস |
| :-- | :-------------------------------------------------------------------------------------- | :-------- |
| 3.1 | GSC → Domain Property → DNS TXT verify                                                  | ⬜        |
| 3.2 | GSC → `https://burrpick.com/sitemap.xml` সাবমিট                                         | ⬜        |
| 3.3 | Bing Webmaster Tools → GSC থেকে import                                                  | ⬜        |
| 3.4 | Bing → IndexNow key verify (`https://burrpick.com/api/indexnow-key?key=<INDEXNOW_KEY>`) | ⬜        |

---

## ৪. 🟡 YouTube ব্র্যান্ডিং

| #   | কাজ                                                                    | স্ট্যাটাস |
| :-- | :--------------------------------------------------------------------- | :-------- |
| 4.1 | `@burrpick` handle রিজার্ভ                                             | ⬜        |
| 4.2 | চ্যানেল description-এ `https://burrpick.com`                           | ⬜        |
| 4.3 | প্রতিটি ভিডিও description-এ সাইট লিংক                                  | ⬜        |
| 4.4 | `/admin/settings`-এ `youtubeChannelUrl` সেট (JSON-LD `sameAs`-এর জন্য) | ⬜        |

---

## ৫. 🤖 আমি যা করব (আপনার কিছু লাগবে না)

| #    | কাজ                                                                       | স্ট্যাটাস      |
| :--- | :------------------------------------------------------------------------ | :------------- |
| 5.1  | `scripts/check-links.ts` তৈরি                                             | ✅ **সম্পন্ন** |
| 5.2  | `wrangler.jsonc`-এ আসল `database_id` বসানো                                | ⏳ D1 তৈরি হলে |
| 5.3  | `burrpick-writer` রেপো তৈরি (WordPress বাদ)                               | ⬜             |
| 5.4  | `ez_writer/nextjs_publisher.py`                                           | ⬜             |
| 5.5  | `ez_writer/creators_api.py` (optional)                                    | ⬜             |
| 5.6  | `amazon-blog-writer` বাগ ফিক্স (`best99-20`, `rel="sponsored"`, `.abw-*`) | ⬜             |
| 5.7  | End-to-end টেস্ট (writer → draft → site)                                  | ⬜             |
| 5.8  | D1 migration (remote) + seed                                              | ⬜             |
| 5.9  | Deploy (`pnpm deploy`)                                                    | ⬜             |
| 5.10 | Custom domain + `media.burrpick.com` কনফিগার                              | ⬜             |
| 5.11 | Cron trigger যাচাই                                                        | ⬜             |
| 5.12 | Smoke test (সব পেজ)                                                       | ⬜             |

---

## ৬. ❓ আপনার ৩টি সিদ্ধান্ত দরকার

### সিদ্ধান্ত ১: ডোমেইন কোথা থেকে কিনবেন?

| অপশন                        | সুবিধা                                                      | অসুবিধা                               |
| :-------------------------- | :---------------------------------------------------------- | :------------------------------------ |
| **Cloudflare Registrar** ⭐ | at-cost (~$10), ফ্রি WHOIS privacy, অটো DNS, একই ড্যাশবোর্ড | শুধু Cloudflare-এ transfer করা ডোমেইন |
| Namecheap / Porkbun         | প্রথম বছরে সস্তা হতে পারে                                   | nameserver ম্যানুয়ালি বদলাতে হবে     |

**সুপারিশ:** Cloudflare Registrar — সবকিছু এক জায়গায়।

### সিদ্ধান্ত ২: `burrpick-writer` কোথায় রাখবেন?

| অপশন                    | সুবিধা                          | অসুবিধা                       |
| :---------------------- | :------------------------------ | :---------------------------- |
| **নতুন GitHub রেপো** ⭐ | আলাদা ভার্সন কন্ট্রোল, আলাদা CI | একটি রেপো বেশি                |
| লোকাল ফোল্ডার           | দ্রুত শুরু                      | ব্যাকআপ নেই                   |
| `Burr-Pick` রেপোর ভেতরে | এক রেপো                         | সাইট ও writer আলাদা রাখা ভালো |

**সুপারিশ:** নতুন GitHub রেপো `burrpick-writer`।

### সিদ্ধান্ত ৩: Creators API আছে কি?

| উত্তর     | ফলাফল                                                      |
| :-------- | :--------------------------------------------------------- |
| **না** ⭐ | `CREATORS_API_ENABLED=false`, `manual_products` দিয়ে চলবে |
| হ্যাঁ     | `true` করব, অটো প্রোডাক্ট ডেটা                             |

**যাচাই করুন:** Associates Central → Reports → গত ৩০ দিনে ১০+ qualifying sale আছে কি?

---

## ৭. 🎯 প্রস্তাবিত ক্রম

```
আপনি:  ১. Cloudflare অ্যাকাউন্ট তৈরি
        ↓
আপনি:  ২. burrpick.com রেজিস্টার
        ↓
আপনি:  ৩. npx wrangler login
        ↓
আমি:    ৪. D1 + R2 তৈরি (কমান্ড দেব, আপনি চালাবেন)
        ↓
আমি:    ৫. database_id বসাব
        ↓
আপনি:  ৬. Secrets-এর মান দেবেন (অথবা নিজে সেট করবেন)
        ↓
আমি:    ৭. Migration + Seed + Deploy
        ↓
আমি:    ৮. Domain + R2 subdomain কনফিগার
        ↓
আমি:    ৯. burrpick-writer রেপো + বাগ ফিক্স
        ↓
আমি:   ১০. End-to-end টেস্ট
        ↓
আপনি: ১১. ১০ পোস্ট লাইভ → Amazon Associates
```

---

## ৮. 📌 দ্রুত শুরু করার জন্য কপি-পেস্ট কমান্ড

### আপনার জন্য (একবার)

```bash
# ১. Wrangler লগইন
cd "e:/Mission404/NextJs/Amazon Site/Burr-Pick"
npx wrangler login

# ২. D1 তৈরি (আউটপুটে database_id পাবেন)
npx wrangler d1 create burrpick-db

# ৩. R2 বাকেট তৈরি
npx wrangler r2 bucket create burrpick-media
npx wrangler r2 bucket create burrpick-isr-cache

# ৪. Secrets (প্রতিটির জন্য মান টাইপ করবেন)
npx wrangler secret put SESSION_SECRET
npx wrangler secret put API_KEY_SALT
npx wrangler secret put INDEXNOW_KEY
npx wrangler secret put CRON_SECRET
npx wrangler secret put CREATORS_API_ENABLED   # false
```

### এরপর আমাকে জানান

> "D1 তৈরি হয়েছে, database_id হলো `<ID>`" — তারপর আমি বাকিটা করব।

---

## ৯. ⚠️ গুরুত্বপূর্ণ সতর্কতা

| বিষয়                | সতর্কতা                                                                    |
| :------------------- | :------------------------------------------------------------------------- |
| **R2 পেমেন্ট মেথড**  | R2 এনাবল করতে কার্ড লাগে, কিন্তু ফ্রি টিয়ারে চার্জ $0                     |
| **Secrets**          | কখনো Git-এ commit করবেন না (`.dev.vars` gitignored)                        |
| **Admin পাসওয়ার্ড** | কমপক্ষে ১২ অক্ষর, শক্তিশালী                                                |
| **ডোমেইন**           | Amazon নিয়মে "amazon" শব্দ থাকা যাবে না — `burrpick.com` ✅ পাস           |
| **Deploy-এর আগে**    | `pnpm typecheck && pnpm lint && pnpm test && pnpm build` — সব পাস করতে হবে |

---

## ১০. ✅ এখনই যা করা যায় (আপনার অ্যাকাউন্ট ছাড়াই)

আমি ইতিমধ্যে `scripts/check-links.ts` তৈরি করেছি এবং `package.json`-এ `check:links` script যোগ করেছি।

**আপনি ফিরে এলে শুধু এই ৩টি কাজ করলেই আমি বাকিটা করতে পারব:**

1. Cloudflare অ্যাকাউন্ট + `burrpick.com` কেনা
2. `npx wrangler login`
3. D1/R2 তৈরি + secrets সেট

---

**ডকুমেন্ট শেষ।** প্রশ্ন থাকলে জিজ্ঞেস করুন।
