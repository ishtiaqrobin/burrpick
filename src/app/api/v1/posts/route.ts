import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { apiError, requireV1BearerAuth } from "@/lib/api-auth";
import { createProcessedPost } from "@/db/queries/posts";
import { categories, postCategories, posts } from "@/db/schema";
import { SITE_DEFAULTS } from "@/lib/constants";
import { pingIndexNow } from "@/lib/indexnow";
import { buildCategoryPath, buildPostPath, buildPostUrl } from "@/lib/routes";
import { normalizeIncomingV1PostPayload } from "@/lib/v1-post-normalize";
import { createPostInputSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const auth = await requireV1BearerAuth(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const limitParam = Number(searchParams.get("limit") || "50");
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 200) : 50;
  const statusFilter = searchParams.get("status")?.trim();

  const rows = statusFilter
    ? await auth.db
        .select()
        .from(posts)
        .where(eq(posts.status, statusFilter as "draft" | "scheduled" | "published" | "archived"))
        .orderBy(desc(posts.updatedAt), desc(posts.id))
        .limit(limit)
    : await auth.db
        .select()
        .from(posts)
        .orderBy(desc(posts.updatedAt), desc(posts.id))
        .limit(limit);

  const siteUrl = auth.env.NEXT_PUBLIC_SITE_URL || SITE_DEFAULTS.defaultUrl;

  return NextResponse.json({
    posts: rows.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      postType: p.postType,
      routePrefix: p.routePrefix,
      status: p.status,
      url: buildPostUrl({ routePrefix: p.routePrefix, slug: p.slug }, siteUrl),
      publishedAt: p.publishedAt,
      updatedAt: p.updatedAt,
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireV1BearerAuth(request);
  if (!auth.ok) return auth.response;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Invalid JSON body.", 422);
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("VALIDATION_ERROR", "Payload must be a JSON object.", 422);
  }

  const normalized = normalizeIncomingV1PostPayload(rawBody as Record<string, unknown>);
  const parsed = createPostInputSchema.safeParse(normalized);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Post validation failed.",
      422,
      parsed.error.flatten()
    );
  }

  const post = await createProcessedPost(auth.db, {
    ...parsed.data,
    sourceSoftware: "burrpick_writer",
  });

  const siteUrl = auth.env.NEXT_PUBLIC_SITE_URL || SITE_DEFAULTS.defaultUrl;
  const fullUrl = buildPostUrl(
    { routePrefix: post.routePrefix, slug: post.slug },
    siteUrl
  );

  if (post.status === "published") {
    const postPath = buildPostPath({ routePrefix: post.routePrefix, slug: post.slug });
    revalidatePath("/");
    revalidatePath(postPath);
    revalidatePath("/sitemap.xml");
    revalidatePath("/rss.xml");

    // Revalidate linked category hubs as well
    const linkedCats = await auth.db
      .select({ slug: categories.slug })
      .from(postCategories)
      .innerJoin(categories, eq(categories.id, postCategories.categoryId))
      .where(eq(postCategories.postId, post.id));

    for (const cat of linkedCats) {
      revalidatePath(buildCategoryPath(cat.slug));
    }

    if (auth.env.INDEXNOW_KEY) {
      await pingIndexNow([fullUrl], {
        siteUrl,
        indexNowKey: auth.env.INDEXNOW_KEY,
      });
    }
  }

  return NextResponse.json(
    {
      id: post.id,
      slug: post.slug,
      routePrefix: post.routePrefix,
      status: post.status,
      url: fullUrl,
    },
    { status: 201 }
  );
}
