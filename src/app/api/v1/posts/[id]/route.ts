import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { apiError, requireV1BearerAuth } from "@/lib/api-auth";
import { updateProcessedPost } from "@/db/queries/posts";
import { categories, postCategories, posts } from "@/db/schema";
import { SITE_DEFAULTS } from "@/lib/constants";
import { pingIndexNow } from "@/lib/indexnow";
import { buildCategoryPath, buildPostPath, buildPostUrl } from "@/lib/routes";
import { normalizeIncomingV1PostPayload } from "@/lib/v1-post-normalize";
import { updatePostInputSchema } from "@/lib/validators";

function parsePostId(rawId: string): number | null {
  const num = Number(rawId);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireV1BearerAuth(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const postId = parsePostId(id);
  if (!postId) {
    return apiError("VALIDATION_ERROR", "Invalid post ID.", 422);
  }

  const post = await auth.db.select().from(posts).where(eq(posts.id, postId)).get();
  if (!post) {
    return apiError("NOT_FOUND", "Post not found.", 404);
  }

  const siteUrl = auth.env.NEXT_PUBLIC_SITE_URL || SITE_DEFAULTS.defaultUrl;
  return NextResponse.json({
    id: post.id,
    title: post.title,
    slug: post.slug,
    postType: post.postType,
    routePrefix: post.routePrefix,
    status: post.status,
    url: buildPostUrl({ routePrefix: post.routePrefix, slug: post.slug }, siteUrl),
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireV1BearerAuth(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const postId = parsePostId(id);
  if (!postId) {
    return apiError("VALIDATION_ERROR", "Invalid post ID.", 422);
  }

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
  const parsed = updatePostInputSchema.safeParse(normalized);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Post update validation failed.",
      422,
      parsed.error.flatten()
    );
  }

  const updated = await updateProcessedPost(auth.db, postId, parsed.data);
  if (!updated) {
    return apiError("NOT_FOUND", "Post not found.", 404);
  }

  const siteUrl = auth.env.NEXT_PUBLIC_SITE_URL || SITE_DEFAULTS.defaultUrl;
  const fullUrl = buildPostUrl(
    { routePrefix: updated.routePrefix, slug: updated.slug },
    siteUrl
  );

  if (updated.status === "published") {
    const postPath = buildPostPath({ routePrefix: updated.routePrefix, slug: updated.slug });
    revalidatePath("/");
    revalidatePath(postPath);
    revalidatePath("/sitemap.xml");
    revalidatePath("/rss.xml");

    const linkedCats = await auth.db
      .select({ slug: categories.slug })
      .from(postCategories)
      .innerJoin(categories, eq(categories.id, postCategories.categoryId))
      .where(eq(postCategories.postId, updated.id));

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

  return NextResponse.json({
    id: updated.id,
    slug: updated.slug,
    routePrefix: updated.routePrefix,
    status: updated.status,
    url: fullUrl,
  });
}

