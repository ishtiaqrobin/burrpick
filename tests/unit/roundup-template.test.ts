import { describe, expect, it } from "vitest";
import {
  createPostInputSchema,
  productItemSchema,
  updatePostInputSchema,
} from "@/lib/validators";

describe("roundup product fields (keyFeatures / whyRecommend)", () => {
  it("accepts new fields alongside image/bestFor", () => {
    const parsed = productItemSchema.parse({
      asin: "B0CFQFMC4F",
      name: "Example Single-Dose Grinder",
      badge: "Best Overall",
      bestFor: "Espresso drinkers who switch beans often",
      imageUrl: "https://media.burrpick.com/posts/2026/12/x.webp",
      imageAlt: "Coffee grinder (illustrative image)",
      keyFeatures: ["64 mm flat burrs", "Low-retention chute"],
      whyRecommend: "Keeps stale grounds out of the next shot.",
      pros: ["Fine grind adjustment"],
      cons: ["Static can scatter grounds"],
    });
    expect(parsed.keyFeatures).toHaveLength(2);
    expect(parsed.whyRecommend).toContain("stale grounds");
  });

  it("defaults keyFeatures to [] for old payloads", () => {
    const parsed = productItemSchema.parse({ asin: "B0CFQFMC4F", name: "X" });
    expect(parsed.keyFeatures).toEqual([]);
    expect(parsed.whyRecommend).toBeUndefined();
  });

  it("rejects oversized whyRecommend and too many keyFeatures", () => {
    expect(
      productItemSchema.safeParse({
        asin: "B0CFQFMC4F",
        name: "X",
        whyRecommend: "x".repeat(1001),
      }).success
    ).toBe(false);
    expect(
      productItemSchema.safeParse({
        asin: "B0CFQFMC4F",
        name: "X",
        keyFeatures: Array.from({ length: 13 }, (_, i) => `f${i}`),
      }).success
    ).toBe(false);
  });

  it("writer API create/update payloads carry product fields", () => {
    const payload = {
      title: "Best Budget Coffee Grinders of 2026",
      postType: "roundup" as const,
      contentHtml: "<p>Intro</p>",
      products: [
        {
          asin: "B0CFQFMC4F",
          name: "Pick One",
          keyFeatures: ["64 mm flat burrs"],
          whyRecommend: "Best value single-dose pick.",
        },
      ],
    };
    expect(createPostInputSchema.parse(payload).products[0].keyFeatures).toEqual([
      "64 mm flat burrs",
    ]);
    const patch = updatePostInputSchema.parse({ products: payload.products });
    expect(patch.products?.[0].whyRecommend).toBe("Best value single-dose pick.");
    // Partial PATCH omitting products must not wipe them via defaults.
    expect(updatePostInputSchema.parse({ title: "New title here" }).products).toBeUndefined();
  });
});
