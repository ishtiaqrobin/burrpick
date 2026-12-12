import Link from "next/link";
import { ArrowRight, CheckCircle, Coffee, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { PostCard } from "@/components/public/post-card";
import { Badge } from "@/components/ui/badge";
import { createDb, getCloudflareEnv } from "@/db";
import { listCategories } from "@/db/queries/categories";
import { listPublicPosts } from "@/db/queries/posts";
import { getOrCreateSiteSettings } from "@/db/queries/settings";
import { SITE_DEFAULTS } from "@/lib/constants";
import { buildOrganizationSchema, buildWebsiteSchema } from "@/lib/schema-jsonld";

// The homepage reads live D1 data (categories, latest posts). Rendering it
// dynamically keeps the nav in sync with the database and avoids serving a
// stale ISR snapshot that predates the first seed.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let siteName: string = SITE_DEFAULTS.siteName;
  let tagline: string = SITE_DEFAULTS.tagline;
  let siteUrl: string = SITE_DEFAULTS.defaultUrl;
  let categories: Awaited<ReturnType<typeof listCategories>> = [];
  let featuredRoundups: Awaited<ReturnType<typeof listPublicPosts>> = [];
  let latestPosts: Awaited<ReturnType<typeof listPublicPosts>> = [];

  try {
    const env = await getCloudflareEnv();
    siteUrl = env.NEXT_PUBLIC_SITE_URL || SITE_DEFAULTS.defaultUrl;
    const db = createDb(env.DB);
    const [settings, cats, roundups, recent] = await Promise.all([
      getOrCreateSiteSettings(db),
      listCategories(db),
      listPublicPosts(db, { routePrefix: "best", limit: 3 }),
      listPublicPosts(db, { limit: 9 }),
    ]);
    siteName = settings.siteName || SITE_DEFAULTS.siteName;
    tagline = settings.tagline || SITE_DEFAULTS.tagline;
    categories = cats;
    featuredRoundups = roundups;
    latestPosts = recent;
  } catch {
    // Graceful render if D1 has no data yet
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema({ siteName, siteUrl }),
      buildWebsiteSchema({ siteName, siteUrl }),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Editorial Hero */}
      <section className="border-b border-border bg-card/70">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4">
              Hands-On Coffee & Espresso Testing
            </Badge>
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
              Dialed-in espresso & coffee gear picks, tested without brand fluff.
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {tagline}. Every recommendation is evaluated for temperature stability, grind
              uniformity, daily workflow, and long-term repairability.
            </p>

            {/* Quick Search + Methodology Links */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <form action="/search" method="GET" className="flex w-full max-w-md items-center gap-2">
                <input
                  type="search"
                  name="q"
                  placeholder="Search espresso machines, burr grinders, scales…"
                  className="h-11 flex-1 rounded-md border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  Search
                </button>
              </form>

              <Link
                href="/how-we-test"
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-secondary"
              >
                <span>How We Test</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Category Silo Pills */}
            {categories.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Browse:
                </span>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Top Picks / Roundups */}
      {featuredRoundups.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Pillar Buying Guides
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-foreground sm:text-3xl">
                Our Top-Tested Gear Roundups
              </h2>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRoundups.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Reviews, Comparisons & How-To Guides */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Fresh From The Bench
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Latest Reviews & Barista Guides
          </h2>
        </div>

        {latestPosts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <Coffee className="mx-auto h-10 w-10 text-primary" />
            <h3 className="mt-3 font-serif text-xl font-bold">First Bench Reviews Coming Soon</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Publish your first draft from the Editorial Admin Panel to display it here.
            </p>
          </div>
        )}
      </section>

      {/* Trust & Testing Methodology Banner */}
      <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Editorial Independence
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-foreground sm:text-3xl">
              Why Home Baristas Trust {siteName}
            </h2>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="space-y-2">
              <SlidersHorizontal className="h-5 w-5 text-primary" />
              <h3 className="font-serif text-lg font-bold">Repeatable Bench Metrics</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We evaluate PID temperature stability, grind particle consistency, steam pressure,
                and daily cleaning friction.
              </p>
            </div>
            <div className="space-y-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              <h3 className="font-serif text-lg font-bold">Honest Trade-Offs</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every machine has flaws. Every single review lists clear deal-breakers so you never
                waste counter space.
              </p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="font-serif text-lg font-bold">Zero Paid Placements</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Brands cannot buy a spot in our guides. Reader purchases via affiliate links fund
                our independent testing.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

