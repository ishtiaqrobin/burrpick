import type { Metadata } from "next";
import { buildIntentPostMetadata, renderIntentPostPage } from "@/lib/public-post-page";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildIntentPostMetadata("reviews", slug);
}

export default async function SingleReviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderIntentPostPage("reviews", slug);
}

