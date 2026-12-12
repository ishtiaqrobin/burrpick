# 03 — UI / UX Design System (Editorial Authority + shadcn/ui)

*NYT Wirecutter* ও *RTINGS*-এর মতো **উচ্চ-বিশ্বাসযোগ্য Editorial Review** লুক এবং **সর্বোচ্চ Amazon Affiliate কনভার্সন** অর্জনের পূর্ণাঙ্গ UI স্পেসিফিকেশন।

---

## ১. ফন্ট সিস্টেম (`next/font/google` — Self-Hosted, 0 CLS)

| ভূমিকা | ফন্ট | ওজন | ব্যবহার |
| :--- | :--- | :--- | :--- |
| **Headings (`H1–H4`)** | **`Newsreader`** | 500, 600, 700 (`italic` সহ) | আর্টিকেল টাইটেল, সেকশন হেডিং, ভার্ডিক্ট হেডার |
| **Body & UI** | **`Inter`** | 400, 500, 600, 700 | প্যারাগ্রাফ, নেভিগেশন, বাটন, `/admin` UI |
| **Specs / Scores / Prices** | **`JetBrains Mono`** | 400, 500, 600 | টেবিলের নম্বর, স্পেকস, রেটিং (`tabular-nums`) |

- **Reading Measure:** `max-w-[72ch]` (~740px) | **Body:** Desktop `18px`, Mobile `16px–17px`, `line-height: 1.75` | **H1:** `clamp(1.875rem, 3.2vw, 2.75rem)`।

---

## ২. কালার প্যালেট (Light Default + Dark Toggle)

> **চূড়ান্ত থিম:** Coffee & Espresso নিশের জন্য **Warm Espresso (`#6F4E37`)** প্রাইমারি (ভবিষ্যতে অন্য সাইটে `--primary` বদলেই Deep Teal বা Cobalt করা যাবে)।

| CSS Token | Light Mode (Default) | Dark Mode (`.dark`) |
| :--- | :--- | :--- |
| `--background` | `#FFFFFF` | `#0B0F19` |
| `--card` / `--surface` | `#F8FAFC` / `#F1F5F9` | `#111827` / `#1E293B` |
| `--border` | `#E2E8F0` | `#1F2937` / `#334155` |
| `--foreground` | `#0F172A` | `#F1F5F9` |
| `--muted-foreground` | `#475569` | `#94A3B8` |
| **`--primary` (Warm Espresso)** | `#6F4E37` (Hover: `#5A3E2B`) | `#D4A574` (Hover: `#E2B98D`) |
| **`--cta-amazon` (Action CTA)** | `#C2410C` / `#D97706` (Text: `#FFFFFF`) | `#F59E0B` (Text: `#0F172A`) |
| **Pros / Success** | `#15803D` on `#DCFCE7` | `#4ADE80` on `rgba(22,163,74,0.16)` |
| **Cons / Danger** | `#B91C1C` on `#FEE2E2` | `#F87171` on `rgba(220,38,38,0.16)` |

*থিম টগল:* `next-themes` (`defaultTheme="light"`, `attribute="class"`, FOUC-মুক্ত)।

---

## ৩. Dark-Mode সেফ আর্টিকেল স্টাইল (`.abw-*` Semantic Classes)

`post-processor.ts` এবং `burrpick-writer` সব হার্ডকোডেড ইনলাইন কালার (`background: white; color: #111`) সরিয়ে থিম-অ্যাওয়ার ক্লাস বসাবে:
- `.abw-table-wrap` / `.abw-table`: রেসপনসিভ হরাইজন্টাল স্ক্রল, স্টিকি হেডার, Light/Dark স্ট্রাইপড রো।
- `.abw-cta-btn`: হাই-কন্ট্রাস্ট Amazon CTA (`min-h-[46px]`, WCAG AA, `rel="nofollow sponsored noopener"`).
- `.abw-verdict-box`: বর্ডার-লেফট অ্যাক্সেন্টসহ Quick Verdict বক্স।
- `.abw-pros-cons`: ২ কলামের Pros/Cons গ্রিড।
- `.abw-product-card`: ইমেজ, ব্যাজ, কী স্পেকস ও CTA।

---

## ৪. পাবলিক পেজ লেআউট ও কম্পোনেন্ট স্পেসিফিকেশন

### ৪.১ আর্টিকেল লেআউট (`article-layout.tsx`)
1. `<Breadcrumbs />` (`Home › Espresso Machines › ...`)
2. `<DisclosureBar />` (*"As an Amazon Associate I earn from qualifying purchases."*)
3. **Header:** `H1` (`Newsreader`) + Author Avatar + **Last Updated** + Reading Time + Category Badge
4. **Featured Image:** `aspect-[16/9]` ফিক্সড কন্টেইনার, `priority` লোড (`images: { unoptimized: true }` — R2 WebP, **CLS = 0**)
5. **`<LiteYouTubeCard />`** *(যদি `youtubeVideoId` থাকে)* — প্রথমে শুধু `https://i.ytimg.com/vi/{id}/hqdefault.jpg` থাম্বনেইল + Play বাটন দেখাবে; ক্লিক করলেই `https://www.youtube-nocookie.com/embed/{id}?autoplay=1` iframe লোড হবে! *(LCP ও PageSpeed ৯৫–১০০ রাখার মূল চাবিকাঠি!)*
6. **`<QuickVerdict />`:** উপরেই সেরা ১–৩টি প্রোডাক্ট (Best Overall / Best Value / Best Budget) + `<AmazonButton />`
7. **2-Column Desktop (`lg:grid-cols-[1fr_280px]`):**
   - **Left:** `prose abw-content max-w-[72ch]` + `<ComparisonTable />` + `<ProsCons />` + `<FaqAccordion />`
   - **Right (Sticky):** `<TableOfContents />` (IntersectionObserver active highlight) + `#1 Pick` Mini Card *(মোবাইলে TOC শুরুতে Collapsible Accordion)*
8. `<AuthorBox />` (YouTube চ্যানেল লিংকসহ) + `<RelatedPosts />` (একই ক্যাটাগরির ৩টি)
9. `<StickyMobileCTA />` (`lg:hidden` — ৩০% স্ক্রল করলে নিচে ফিক্সড বার: `"Best Pick + Check Price →"`)

### ৪.২ `<AmazonButton />` (Safety Center + OneLink + Beacon)
- `href = buildAmazonUrl(asin, settings)` → `affiliateMode === 'disabled'` হলে `?tag=...` ছাড়া ক্লিন `https://www.amazon.com/dp/{asin}`!
- `rel="nofollow sponsored noopener" target="_blank"`
- `onClick`: `navigator.sendBeacon('/api/track-click', JSON.stringify({ postId, asin, placement }))`

### ৪.৩ হোমপেজ ও ক্যাটাগরি হাব
- **Homepage:** Editorial Hero + Search Dialog (`Cmd+K`) + Category Pills + Featured Roundups (3-col) + Latest Reviews + YouTube Video Reviews Strip + *"How We Test"* Trust Banner।
- **Category Hub (`/category/[slug]`):** নিশ পরিচিতি + Pillar `/best/*` কার্ডস ওপরে + `/reviews/*`, `/compare/*`, `/how-to/*` ট্যাব ফিল্টার।

---

## ৫. Custom Admin Panel (`/admin`) — `shadcn/ui` কম্পোনেন্ট ম্যাপ

পাবলিক পেজে শুধু হালকা `shadcn/ui` (`Button`, `Badge`, `Sheet`, `Dialog`, `Accordion`) থাকবে। ভারী UI শুধু `/admin`-এ কোড-স্প্লিট হবে:

| `/admin` পেজ | `shadcn/ui` ও মূল ফিচার |
| :--- | :--- |
| **Layout** | Collapsible `Sidebar` + `ThemeToggle` + `Sonner` Toasts |
| **Dashboard (`/admin`)** | KPI `Card` (Published, Scheduled, Drafts, 7d Amazon Clicks) + Top Converting ASINs |
| **Posts (`/admin/posts`)** | `Tabs` (`All`, `Published`, `Scheduled`, `Drafts`) + `DataTable` + Search/Filter + Quick Actions |
| **Editor (`/admin/posts/[id]`)** | বামে **TipTap Visual + Raw HTML Toggle**; ডানে **Publish/Calendar Schedule Picker**, **SEO + Live Google SERP Preview** (Title/Desc length bars), **YouTube ID + Preview**, **Structured Products & FAQ Editor**, **R2 Media Picker** |
| **Manual Products (`/admin/products`)** | ASIN, Title, Brand, Own R2 Image, Specs, Our Rating, Verdict, Pros/Cons CRUD (Creators API ছাড়া প্রোডাক্ট কার্ড ম্যানেজ করতে) |
| **Media (`/admin/media`)** | Drag & Drop R2 Uploader, WebP Preview Grid, Alt-Text Edit, Copy URL, Delete |
| **Redirects (`/admin/redirects`)** | 301 Redirect টেবিল (`fromPath → toPath`) |
| **🛡️ Safety Center (`/admin/affiliate`)** | **Emergency Kill Switch** (`confirm: "DISABLE"` টাইপ করে এক ক্লিকে সব স্ট্রাকচার্ড + ইনলাইন লিংক থেকে tag রিমুভ), **Bulk Tag Replace (Preview → Apply)**, **Link Health Stats**, **Tag Change Log + Undo** |
| **Settings (`/admin/settings`)** | Site Identity, Amazon Tags (US/UK/CA), OneLink Toggle, IndexNow Key, Author Bio, API Keys (Create/Revoke), **1-Click JSON Backup** |
