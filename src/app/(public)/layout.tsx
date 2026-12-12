import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getDb, hasCloudflareDb } from "@/db";
import { listCategories } from "@/db/queries/categories";
import { getOrCreateSiteSettings } from "@/db/queries/settings";
import { SITE_DEFAULTS } from "@/lib/constants";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let siteName: string = SITE_DEFAULTS.siteName;
  let tagline: string = SITE_DEFAULTS.tagline;
  let disclosureText: string = SITE_DEFAULTS.defaultDisclosure;
  let youtubeChannelUrl: string | null = null;
  let categories: Awaited<ReturnType<typeof listCategories>> = [];

  // During `next build`'s static prerender pass there is no D1 binding, so skip
  // database access entirely instead of logging a wall of SQLITE_ERROR noise.
  if (await hasCloudflareDb()) {
    try {
      const db = await getDb();
      // Load independently so a failure in one query cannot blank out the other.
      const [settingsResult, categoriesResult] = await Promise.allSettled([
        getOrCreateSiteSettings(db),
        listCategories(db),
      ]);

      if (settingsResult.status === "fulfilled") {
        const settings = settingsResult.value;
        siteName = settings.siteName || SITE_DEFAULTS.siteName;
        tagline = settings.tagline || SITE_DEFAULTS.tagline;
        disclosureText = settings.disclosureText || SITE_DEFAULTS.defaultDisclosure;
        youtubeChannelUrl = settings.youtubeChannelUrl;
      } else {
        console.error("[public-layout] settings query failed:", settingsResult.reason);
      }

      if (categoriesResult.status === "fulfilled") {
        categories = categoriesResult.value;
      } else {
        console.error("[public-layout] categories query failed:", categoriesResult.reason);
      }
    } catch (err) {
      // Fallback cleanly when DB is initializing, but surface the reason in logs.
      console.error("[public-layout] failed to load site settings/categories:", err);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader siteName={siteName} categories={categories} />
      <main className="flex-1">{children}</main>
      <SiteFooter
        siteName={siteName}
        tagline={tagline}
        disclosureText={disclosureText}
        youtubeChannelUrl={youtubeChannelUrl}
        categories={categories}
      />
    </div>
  );
}

