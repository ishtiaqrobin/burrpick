import { describe, expect, it } from "vitest";
import {
  applyAffiliateModeToHtml,
  buildAmazonUrl,
  buildAmazonUrlForCountry,
  extractAsin,
} from "@/lib/amazon-link";

describe("amazon-link (Affiliate Safety Center Kill Switch)", () => {
  it("extracts 10-char ASIN from Amazon URLs and raw ASINs", () => {
    expect(extractAsin("https://www.amazon.com/dp/B07JVD78TT?tag=burrpick-20")).toBe(
      "B07JVD78TT"
    );
    expect(
      extractAsin("https://www.amazon.com/Breville-Bambino/gp/product/b07jvd78tt/ref=as_li")
    ).toBe("B07JVD78TT");
    expect(extractAsin("B07JVD78TT")).toBe("B07JVD78TT");
    expect(extractAsin("https://www.amazon.com/s?k=coffee")).toBeNull();
  });

  it("includes or strips ?tag= based on affiliateMode", () => {
    expect(
      buildAmazonUrl("B07JVD78TT", { affiliateMode: "active", amazonTagUs: "burrpick-20" })
    ).toBe("https://www.amazon.com/dp/B07JVD78TT?tag=burrpick-20");

    expect(
      buildAmazonUrl("B07JVD78TT", { affiliateMode: "disabled", amazonTagUs: "burrpick-20" })
    ).toBe("https://www.amazon.com/dp/B07JVD78TT");

    expect(
      buildAmazonUrlForCountry(
        "B07JVD78TT",
        { affiliateMode: "active", amazonTagUs: "burrpick-20", amazonTagUk: "burrpick-21" },
        "uk"
      )
    ).toBe("https://www.amazon.co.uk/dp/B07JVD78TT?tag=burrpick-21");
  });

  it("strips tags from ALL inline body HTML links when Kill Switch is disabled and restores when active", () => {
    const sampleHtml = `
      <p>Buy the <a href="https://www.amazon.com/dp/B07JVD78TT?tag=burrpick-20&amp;th=1" rel="nofollow sponsored noopener">Breville Bambino</a>
      or <a href="https://www.amazon.co.uk/dp/B08XYZ1234?tag%3Doldtag-21">UK version</a>.</p>
    `;

    const disabledHtml = applyAffiliateModeToHtml(sampleHtml, {
      affiliateMode: "disabled",
      amazonTagUs: "burrpick-20",
      amazonTagUk: "burrpick-21",
    });

    expect(disabledHtml).not.toContain("tag=");
    expect(disabledHtml).not.toContain("tag%3D");
    expect(disabledHtml).toContain("https://www.amazon.com/dp/B07JVD78TT?th=1");
    expect(disabledHtml).toContain("https://www.amazon.co.uk/dp/B08XYZ1234");

    const reEnabledHtml = applyAffiliateModeToHtml(disabledHtml, {
      affiliateMode: "active",
      amazonTagUs: "burrpick-20",
      amazonTagUk: "burrpick-21",
    });

    expect(reEnabledHtml).toContain("tag=burrpick-20");
    expect(reEnabledHtml).toContain("tag=burrpick-21");
  });
});

