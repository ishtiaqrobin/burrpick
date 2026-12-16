import { describe, expect, it } from "vitest";
import { normalizePostSlug, resolveUniqueSlug, slugify } from "@/lib/slug";

describe("slug normalization & reserved path protection", () => {
  it("strips diacritics and punctuation cleanly", () => {
    expect(slugify("Burr Café Édition (2026)!")).toBe(
      "burr-cafe-edition-2026"
    );
  });

  it("prevents redundant double route prefixes like /best/best-* and /how-to/how-to-*", () => {
    expect(normalizePostSlug("Best Coffee Grinders for Espresso", "roundup")).toBe(
      "coffee-grinders-for-espresso"
    );
    expect(normalizePostSlug("How to Dial In Espresso Grind Size", "howto")).toBe(
      "dial-in-espresso-grind-size"
    );
    expect(normalizePostSlug("Example Grinder X1 Review", "review")).toBe(
      "example-grinder-x1"
    );
  });

  it("protects reserved slugs and appends numeric suffixes on collisions", () => {
    expect(normalizePostSlug("admin", "info")).toBe("admin-post");
    expect(
      resolveUniqueSlug("coffee-grinders", ["coffee-grinders", "coffee-grinders-2"])
    ).toBe("coffee-grinders-3");
  });
});

