import { describe, expect, it } from "vitest";
import { buildPostMetadata, withBrandSuffix } from "@/lib/seo";
import { buildPostJsonLdGraph } from "@/lib/schema-jsonld";

describe("brand suffix in titles", () => {
  it("does not duplicate the suffix when the SEO title already has it", () => {
    const meta = buildPostMetadata(
      {
        title: "Best Burr Coffee Grinders for Beginners (2026)",
        slug: "test-best-burr-coffee-grinders-for-beginners-2026",
        routePrefix: "best",
        seoTitle: "Best Burr Coffee Grinders for Beginners (2026) | BurrPick",
        updatedAt: 1_765_000_000,
      },
      { siteName: "BurrPick", siteUrl: "https://burrpick.com" }
    );
    expect(meta.title).toEqual({
      absolute: "Best Burr Coffee Grinders for Beginners (2026) | BurrPick",
    });
  });

  it("appends the suffix when the SEO title lacks it", () => {
    expect(withBrandSuffix("How to Dial In Espresso", "BurrPick")).toBe(
      "How to Dial In Espresso | BurrPick"
    );
    expect(withBrandSuffix("How to Dial In Espresso  |  burrpick ", "BurrPick")).toBe(
      "How to Dial In Espresso | BurrPick"
    );
  });
});

describe("SEO metadata & JSON-LD @graph", () => {
  it("always includes routePrefix in canonical URL", () => {
    const meta = buildPostMetadata(
      {
        title: "Best Coffee Grinders for Espresso",
        slug: "coffee-grinders-for-espresso",
        routePrefix: "best",
        excerpt: "Spec-verified comparison of 12 coffee grinders for espresso.",
        updatedAt: 1_765_000_000,
      },
      { siteName: "BurrPick", siteUrl: "https://burrpick.com" }
    );

    expect(meta.alternates?.canonical).toBe(
      "https://burrpick.com/best/coffee-grinders-for-espresso"
    );
  });

  it("builds Product + Review + VideoObject + FAQPage @graph for review posts", () => {
    const jsonLd = buildPostJsonLdGraph(
      {
        title: "Example Coffee Grinder X1 Review",
        slug: "example-grinder-x1",
        postType: "review",
        routePrefix: "reviews",
        youtubeVideoId: "abc123XYZ",
        updatedAt: 1_765_000_000,
        rating: 4.8,
        products: [
          {
            asin: "B0BURR0001",
            name: "Example Coffee Grinder X1",
            brand: "ExampleBrand",
            rating: 4.8,
            pros: ["64 mm flat burrs"],
            cons: ["Static can scatter grounds"],
          },
        ],
        faqs: [{ question: "Can it grind fine enough for espresso?", answer: "Yes, its range covers espresso to pour-over." }],
      },
      {
        siteName: "BurrPick",
        siteUrl: "https://burrpick.com",
        youtubeChannelUrl: "https://www.youtube.com/@burrpick",
      },
      [
        { name: "Home", url: "https://burrpick.com" },
        { name: "Reviews", url: "https://burrpick.com/category/coffee-grinders" },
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

