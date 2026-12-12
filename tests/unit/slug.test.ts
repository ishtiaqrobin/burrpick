import { describe, expect, it } from "vitest";
import { normalizePostSlug, resolveUniqueSlug, slugify } from "@/lib/slug";

describe("slug normalization & reserved path protection", () => {
  it("strips diacritics and punctuation cleanly", () => {
    expect(slugify("De'Longhi Dedica Café Espresso (2026)!")).toBe(
      "delonghi-dedica-cafe-espresso-2026"
    );
  });

  it("prevents redundant double route prefixes like /best/best-* and /how-to/how-to-*", () => {
    expect(normalizePostSlug("Best Espresso Machines Under $500", "roundup")).toBe(
      "espresso-machines-under-500"
    );
    expect(normalizePostSlug("How to Dial In an Espresso Grinder", "howto")).toBe(
      "dial-in-an-espresso-grinder"
    );
    expect(normalizePostSlug("Breville Barista Express Review", "review")).toBe(
      "breville-barista-express"
    );
  });

  it("protects reserved slugs and appends numeric suffixes on collisions", () => {
    expect(normalizePostSlug("admin", "info")).toBe("admin-post");
    expect(
      resolveUniqueSlug("espresso-machines", ["espresso-machines", "espresso-machines-2"])
    ).toBe("espresso-machines-3");
  });
});

