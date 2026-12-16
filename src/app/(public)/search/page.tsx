import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/db";
import { searchPublicPostsFts } from "@/db/queries/posts";
import { buildPostPath } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Search Reviews & Guides",
  description: "Search independent coffee grinder reviews, comparisons, buying guides, and troubleshooting help.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  let results: Awaited<ReturnType<typeof searchPublicPostsFts>> = [];

  if (query.length >= 2) {
    try {
      const db = await getDb();
      results = await searchPublicPostsFts(db, query, 24);
    } catch {
      results = [];
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
        Search Grinders & Guides
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Find coffee grinder reviews, model comparisons, buying guides, and troubleshooting help.
      </p>

      <form action="/search" method="GET" className="mt-6 flex items-center gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          autoFocus
          placeholder="Try 'espresso grinder for Bambino', 'single dose', 'hand grinder'…"
          className="h-11 flex-1 rounded-md border border-input bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Search
        </button>
      </form>

      {query.length >= 2 && (
        <div className="mt-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
          </p>

          {results.length > 0 ? (
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {results.map((item) => {
                const href = buildPostPath({
                  routePrefix: item.routePrefix,
                  slug: item.slug,
                });
                return (
                  <article key={item.id} className="p-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      /{item.routePrefix}/
                    </span>
                    <h2 className="mt-1 font-serif text-xl font-bold text-foreground hover:text-primary">
                      <Link href={href}>{item.title}</Link>
                    </h2>
                    {item.excerpt && (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {item.excerpt}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground">
              No matching articles found. Try broader terms like &ldquo;espresso grinder&rdquo;,
              &ldquo;single dose&rdquo;, or &ldquo;pour over&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

