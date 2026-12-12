import { describe, it, expect } from "vitest";
import {
  buildAmazonUrl,
  buildAmazonUrlForCountry,
  rewriteAmazonHref,
  extractAsin,
} from "@/lib/amazon-link";

const activeSettings = {
  affiliateMode: "active" as const,
  amazonTagUs: "burrpick-20",
  amazonTagUk: "burrpick-21",
  amazonTagCa: "burrpick-22",
};

const disabledSettings = { ...activeSettings, affiliateMode: "disabled" as const };

describe("AUDIT: amazon-link edge cases", () => {
  it("AUDIT-L1: disabled mode strips tag", () => {
    expect(buildAmazonUrl("B07JVD78TT", disabledSettings)).toBe(
      "https://www.amazon.com/dp/B07JVD78TT"
    );
  });

  it("AUDIT-L2: active mode adds tag", () => {
    expect(buildAmazonUrl("B07JVD78TT", activeSettings)).toBe(
      "https://www.amazon.com/dp/B07JVD78TT?tag=burrpick-20"
    );
  });

  it("AUDIT-L3: empty tag falls back to no-tag URL", () => {
    const s = { ...activeSettings, amazonTagUs: "" };
    expect(buildAmazonUrl("B07JVD78TT", s)).toBe("https://www.amazon.com/dp/B07JVD78TT");
  });

  it("AUDIT-L4: lowercase asin is uppercased", () => {
    expect(buildAmazonUrl("b07jvd78tt", activeSettings)).toContain("B07JVD78TT");
  });

  it("AUDIT-L5: tag with special chars is URL-encoded", () => {
    const s = { ...activeSettings, amazonTagUs: "tag&evil=1" };
    const url = buildAmazonUrl("B07JVD78TT", s);
    expect(url).toContain("tag%26evil%3D1");
    expect(url).not.toContain("&evil=1");
  });

  it("AUDIT-L6: UK country uses UK tag", () => {
    expect(buildAmazonUrlForCountry("B07JVD78TT", activeSettings, "uk")).toBe(
      "https://www.amazon.co.uk/dp/B07JVD78TT?tag=burrpick-21"
    );
  });

  it("AUDIT-L7: CA country uses CA tag", () => {
    expect(buildAmazonUrlForCountry("B07JVD78TT", activeSettings, "ca")).toBe(
      "https://www.amazon.ca/dp/B07JVD78TT?tag=burrpick-22"
    );
  });

  it("AUDIT-L8: UK falls back to US tag if UK tag missing", () => {
    const s = { ...activeSettings, amazonTagUk: "" };
    expect(buildAmazonUrlForCountry("B07JVD78TT", s, "uk")).toContain("tag=burrpick-20");
  });

  it("AUDIT-L9: extractAsin from /dp/ URL", () => {
    expect(extractAsin("https://www.amazon.com/dp/B07JVD78TT?th=1")).toBe("B07JVD78TT");
  });

  it("AUDIT-L10: extractAsin from /gp/product/ URL", () => {
    expect(extractAsin("https://www.amazon.com/gp/product/B07JVD78TT")).toBe("B07JVD78TT");
  });

  it("AUDIT-L11: extractAsin returns null for non-amazon URL", () => {
    expect(extractAsin("https://example.com/product/B07JVD78TT")).toBeNull();
  });

  it("AUDIT-L12: extractAsin rejects 9-char ASIN", () => {
    expect(extractAsin("https://www.amazon.com/dp/B07JVD78T")).toBeNull();
  });

  it("AUDIT-L13: rewriteAmazonHref preserves non-amazon links", () => {
    const out = rewriteAmazonHref("https://example.com/x", activeSettings);
    expect(out).toBe("https://example.com/x");
  });

  it("AUDIT-L14: rewriteAmazonHref replaces existing tag", () => {
    const out = rewriteAmazonHref(
      "https://www.amazon.com/dp/B07JVD78TT?tag=oldtag-20",
      activeSettings
    );
    expect(out).toContain("tag=burrpick-20");
    expect(out).not.toContain("oldtag-20");
  });

  it("AUDIT-L15: rewriteAmazonHref in disabled mode strips tag", () => {
    const out = rewriteAmazonHref(
      "https://www.amazon.com/dp/B07JVD78TT?tag=oldtag-20",
      disabledSettings
    );
    expect(out).not.toContain("tag=");
  });

  it("AUDIT-L16: rewriteAmazonHref handles &amp; encoded URLs", () => {
    const out = rewriteAmazonHref(
      "https://www.amazon.com/dp/B07JVD78TT?th=1&amp;tag=oldtag-20",
      activeSettings
    );
    expect(out).toContain("tag=burrpick-20");
  });

  it("AUDIT-L17: rewriteAmazonHref handles %3D encoded tag", () => {
    const out = rewriteAmazonHref(
      "https://www.amazon.com/dp/B07JVD78TT?tag%3Doldtag-20",
      activeSettings
    );
    expect(out).toContain("burrpick-20");
  });
});
