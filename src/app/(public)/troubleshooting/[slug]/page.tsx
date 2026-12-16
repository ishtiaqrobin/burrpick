import type { Metadata } from "next";
import { buildIntentPostMetadata, renderIntentPostPage } from "@/lib/public-post-page";

export const revalidate = 60;

// ISR: no slugs are known at build time (content lives in D1); pages are
// generated on first request and cached in R2. The 60s window bounds
// staleness: on-demand revalidatePath cannot purge R2 entries without a
// tag cache, so a post moved to Draft would otherwise keep serving its
// cached HTML for the full window (observed 2026-12-16 with 3600s).
export function generateStaticParams(): Array<{ slug: string }> {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildIntentPostMetadata("troubleshooting", slug);
}

export default async function TroubleshootingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderIntentPostPage("troubleshooting", slug);
}
