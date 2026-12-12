import { describe, expect, it } from "vitest";
import { buildPostMetadata } from "@/lib/seo";
import { buildPostJsonLdGraph } from "@/lib/schema-jsonld";

describe("SEO metadata & JSON-LD @graph", () => {
  it("always includes routePrefix in canonical URL", () => {
    const meta = buildPostMetadata(
      {
        title: "Best Espresso Machines Under $500",
        slug: "espresso-machines-under-500",
        routePrefix: "best",
        excerpt: "Hands-on test of 12 budget home espresso machines.",
        updatedAt: 1_765_000_000,
      },
      { siteName: "BurrPick", siteUrl: "https://burrpick.com" }
    );

    expect(meta.alternates?.canonical).toBe(
      "https://burrpick.com/best/espresso-machines-under-500"
    );
  });

  it("builds Product + Review + VideoObject + FAQPage @graph for review posts", () => {
    const jsonLd = buildPostJsonLdGraph(
      {
        title: "Breville Bambino Plus Review",
        slug: "breville-bambino-plus",
        postType: "review",
        routePrefix: "reviews",
        youtubeVideoId: "abc123XYZ",
        updatedAt: 1_765_000_000,
        rating: 4.8,
        products: [
          {
            asin: "B07JVD78TT",
            name: "Breville Bambino Plus",
            brand: "Breville",
            rating: 4.8,
            pros: ["3-second heat-up"],
            cons: ["No built-in grinder"],
          },
        ],
        faqs: [{ question: "Does it have a PID?", answer: "Yes, digital PID control." }],
      },
      {
        siteName: "BurrPick",
        siteUrl: "https://burrpick.com",
        youtubeChannelUrl: "https://www.youtube.com/@burrpick",
      },
      [
        { name: "Home", url: "https://burrpick.com" },
        { name: "Reviews", url: "https://burrpick.com/category/espresso-machines" },
      ]
    );

    const graph = jsonLd["@graph"] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node["@type"]);

    expect(types).toContain("Organization");
    expect(types).toContain("WebSite");
    expect(types).toContain("Person");
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("Article");
    expect(types).toContain("Product");
    expect(types).toContain("FAQPage");
    expect(types).toContain("VideoObject");
  });
});

