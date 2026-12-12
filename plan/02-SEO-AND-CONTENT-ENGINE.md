# 02 — Production SEO, Intent Silos, Creators API & Content Playbook

US, Canada ও UK মার্কেটে দ্রুত র‍্যাঙ্ক করার জন্য **Intent-Based URLs + Technical SEO + JSON-LD `@graph` + E-E-A-T + Conversion Engineering**-এর চূড়ান্ত ব্লুপ্রিন্ট।

---

## ১. Intent-Separated Silo URL স্ট্রাকচার (Zero Redundant Slugs)

| URL প্যাটার্ন | `postType` | `routePrefix` | Search Intent | ক্লিন উদাহরণ |
| :--- | :--- | :--- | :--- | :--- |
| `/best/[slug]` | `roundup` | `best` | Commercial Investigation | `/best/espresso-machines-under-500` *(কখনো `/best/best-...` নয়!)* |
| `/reviews/[slug]` | `review` | `reviews` | Transactional Review | `/reviews/breville-barista-express` |
| `/compare/[slug]` | `comparison` | `compare` | Head-to-Head Comparison | `/compare/breville-bambino-vs-delonghi-dedica` |
| `/how-to/[slug]` | `howto` | `how-to` | Informational / Fix | `/how-to/dial-in-espresso-grinder` |
| `/guides/[slug]` | `buying_guide`, `info`, `qa` | `guides` | Buyer Education | `/guides/portafilter-sizes-explained` |
| `/category/[slug]` | Category Hub | `category` | Topical Authority Hub | `/category/espresso-machines` |
| `/search` | Search | — | Internal Search (`noindex, follow`) | `/search?q=grinder` |

> **Slug Normalization নিয়ম (`src/lib/slug.ts`):**
> `postType === 'roundup'` হলে slug-এর শুরুতে থাকা `best-` অটো বাদ দেবে (`best-espresso-machines-under-500` → `/best/espresso-machines-under-500`); `postType === 'review'` হলে শেষের `-review` অপশনালি ক্লিন করবে; `postType === 'howto'` হলে শুরুর `how-to-` ক্লিন করবে (`/how-to/dial-in-espresso-grinder`)! এতে URL ছোট, ক্লিন ও ডুপ্লিকেট শব্দমুক্ত থাকে।

---

## ২. Technical SEO ইঞ্জিন (`src/lib/seo.ts` ও App Routes)

1. **Fixed Canonical & Dynamic Metadata (`buildMetadata`):**
   - `const postPath = `/${post.routePrefix}/${post.slug}`;`
   - `alternates.canonical`: `post.canonicalUrl || `${site.url}${postPath}`` *(কখনো `routePrefix` ছাড়া `${site.url}/${post.slug}` হবে না!)*
   - `title`: `post.seoTitle || `${post.title} | ${site.siteName}`` (≤ 60 chars)
   - `description`: `post.seoDescription || truncate(post.excerpt, 155)`
   - OpenGraph (`article`, `publishedTime`, `modifiedTime`, `images` 1200×630) + Twitter `summary_large_image`
   - Trailing slash নেই (Next.js default) + `www.burrpick.com` → `burrpick.com` 301 Cloudflare Redirect Rule।
2. **Dynamic `sitemap.xml` (`src/app/sitemap.ts`):**
   - শুধুমাত্র `(status = 'published') OR (status = 'scheduled' AND published_at <= now())` পোস্ট + সব অ্যাক্টিভ ক্যাটাগরি + হোম/লিগ্যাল পেজ।
   - প্রতিটি URL হবে `https://burrpick.com/${p.routePrefix}/${p.slug}` এবং `lastModified = new Date(p.updatedAt * 1000)`।
   - `burrpick-writer`-এর `internal_linking.py` সরাসরি এই `/sitemap.xml` রিড করে ইন্টারনাল লিংক বসাবে।
3. **`robots.ts` ও Noindex:**
   - `Disallow: ["/admin", "/api", "/search"]`
   - `sitemap: "https://burrpick.com/sitemap.xml"`
   - `/search` পেজে `robots: { index: false, follow: true }`।
4. **301 Redirects (`redirects` টেবিল):**
   - পোস্টের `slug` বা `routePrefix` বদলালে অটোমেটিক `redirects` টেবিলে পুরোনো পাথ → নতুন পাথ `301` এন্ট্রি তৈরি হবে।
5. **RSS Feed (`/rss.xml`) + IndexNow (`/[indexNowKey].txt`):**
   - পোস্ট পাবলিশ হলেই `pingIndexNow([fullUrl])` চলবে এবং `custom-worker.ts` Cron প্রতিদিন নতুন প্রকাশিত পোস্ট পিং করবে।

---

## ৩. Dynamic JSON-LD `@graph` (`src/lib/schema-jsonld.ts`)

| পেজ / `postType` | JSON-LD স্কিমা |
| :--- | :--- |
| **সব পাবলিক পেজ** | `Organization` + `WebSite` (`SearchAction`) + `BreadcrumbList` |
| **`review` (`/reviews/*`)** | `Article` + `Product` + `Review` (`reviewRating`, `positiveNotes` = Pros, `negativeNotes` = Cons, `author` = `Person` with YouTube `sameAs`) |
| **`roundup` (`/best/*`)** | `Article` + `ItemList` (র‍্যাঙ্ক করা প্রোডাক্ট লিস্ট) + `FAQPage` |
| **`comparison` (`/compare/*`)** | `Article` + `ItemList` + `FAQPage` |
| **`howto` (`/how-to/*`)** | `Article` + `HowTo` + `FAQPage` |
| **`buying_guide` / `info` / `qa` (`/guides/*`)** | `Article` + `FAQPage` |
| **YouTube ভিডিও যুক্ত পোস্ট** | অতিরিক্ত `VideoObject` (`name`, `thumbnailUrl`, `embedUrl`, `uploadDate`) |

---

## ৪. Amazon Product Layer: Optional Creators API + Simplified OneLink

### ৪.১ Feature-Flagged Product Source (`src/lib/product-source.ts`)
- **`CREATORS_API_ENABLED=false` (ডিফল্ট):** `manual_products` টেবিল থেকে প্রোডাক্টের টাইটেল, নিজের R2 ছবি, স্পেকস ও নিজের রেটিং দেখাবে; দামের জায়গায় সবসময় **"Check Price on Amazon"** বাটন।
- **`CREATORS_API_ENABLED=true` (পরে ৩০ দিনে ১০+ sale হয়ে credentials পেলে):** `creators-api.ts` OAuth 2.0 `GetItems` কল করে `product_cache`-এ ক্যাশ করবে (**Offers: ১ ঘণ্টা TTL**, **Images/Info: ২৪ ঘণ্টা TTL**)। API ফেইল হলে গ্রেসফুলি `manual_products` → `"Check Price on Amazon"`-এ ফলব্যাক করবে।

### ৪.২ Simplified OneLink (US + UK + Canada)
- Associates Central → Tools → OneLink → **Get Started** → Canada + UK নির্বাচন করে Save করুন।
- US Associates-এর Simplified OneLink-এ **কোনো JS snippet লাগে না**—একটি Store ID দিয়েই Amazon সার্ভার-সাইডে CA/UK/EU5 ম্যাপ করে।
- **লিংক ও Safety Engine:** সব লিংক সরাসরি `https://www.amazon.com/dp/{ASIN}?tag={tag}` (কোনো `/go/` ক্লোকিং নয়)। `affiliate_mode === 'disabled'` হলে `buildAmazonUrl()` ও `applyAffiliateModeToHtml()` দুটোই tag সরিয়ে পরিষ্কার `https://www.amazon.com/dp/{ASIN}` দেবে।

---

## ৫. E-E-A-T ও AI Content Safety প্রোটোকল

1. `burrpick-writer` সব পোস্ট **`draft`** হিসেবে পাঠাবে (কখনো auto-publish নয়)।
2. `/admin`-এ হিউম্যান রিভিউ: প্রতিটি পোস্টে কমপক্ষে ১টি **Original Element** (নিজের YouTube ভিডিও এম্বেড, নিজের তোলা ছবি/স্ক্রিনশট, বা হাতে-কলমে ব্যবহারের পর্যবেক্ষণ) এবং কমপক্ষে ২টি সৎ Cons যোগ করুন।
3. Trust Pages: `/how-we-test`, `/about` (YouTube `sameAs`), দৃশ্যমান `Last Updated` ও প্রতিটি পোস্টে Author Bio।

---

## ৬. প্রথম ৩০ পোস্টের কনটেন্ট ক্যালেন্ডার ও সাপ্তাহিক রোডম্যাপ (Coffee & Espresso)

### ৬টি প্রাইমারি ক্যাটাগরি (Seed হবে)
`espresso-machines` | `coffee-grinders` | `kettles` | `milk-frothers` | `accessories` | `coffee-guides`

### সাপ্তাহিক প্রকাশের ক্রম (ফাস্ট-উইন লং-টেইল আগে, হাই-টিকেট পরে)

| সপ্তাহ | পোস্ট নম্বর ও ক্লিন URL (ডুপ্লিকেট প্রিফিক্স ছাড়া) | লক্ষ্য |
| :--- | :--- | :--- |
| **সপ্তাহ ১** | 1. `/best/electric-gooseneck-kettles` · 2. `/best/milk-frothers` · 3. `/reviews/fellow-stagg-ekg` · 4. `/how-to/dial-in-espresso-grinder` · 5. `/guides/portafilter-sizes-explained` | Easy Wins + Foundation |
| **সপ্তাহ ২** | 6. `/best/coffee-scales-pour-over` · 7. `/best/espresso-accessories-starter-kit` · 8. `/reviews/timemore-black-mirror` · 9. `/reviews/breville-milk-cafe` · 10. `/how-to/fix-sour-espresso` | **১০ পোস্ট পূর্ণ → Associates Website List-এ `burrpick.com` যোগ!** |
| **সপ্তাহ ৩** | 11. `/best/espresso-machines-under-500` · 12. `/best/coffee-grinders-for-espresso` · 13. `/reviews/breville-bambino-plus` · 14. `/reviews/baratza-encore-esp` · 15. `/compare/breville-bambino-vs-delonghi-dedica` | Mid-Tier High Commission |
| **সপ্তাহ ৪** | 16. `/best/budget-espresso-machine-beginners` · 17. `/reviews/delonghi-dedica-arte` · 18. `/reviews/1zpresso-j-ultra` · 19. `/compare/baratza-encore-esp-vs-1zpresso-j-ultra` · 20. `/how-to/descale-espresso-machine` | Buyer Intent Cluster |
| **সপ্তাহ ৫** | 21. `/best/espresso-machines-under-1000` · 22. `/reviews/breville-barista-express` · 23. `/reviews/gaggia-classic-evo-pro` · 24. `/compare/breville-barista-express-vs-gaggia-classic-pro` · 25. `/how-to/froth-milk-without-steam-wand` | High-Ticket Authority |
| **সপ্তাহ ৬** | 26. `/best/portable-espresso-makers-travel` · 27. `/reviews/rancilio-silvia` · 28. `/reviews/flair-58` · 29. `/compare/flair-58-vs-rancilio-silvia` · 30. `/guides/espresso-machine-buying-guide` | Full Silo Completion |
