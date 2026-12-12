import { describe, expect, it } from "vitest";
import {
  extractFaqsFromHtml,
  extractHowToStepsFromHtml,
  extractYoutubeVideoId,
  processPostHtml,
} from "@/lib/post-processor";
import { normalizeIncomingV1PostPayload } from "@/lib/v1-post-normalize";
import { createPostInputSchema } from "@/lib/validators";

describe("Burr-Pick v1 writer integration & SEO helpers", () => {
  it("extracts YouTube video IDs from embed iframes, watch URLs, and raw IDs", () => {
    expect(extractYoutubeVideoId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(
      extractYoutubeVideoId(
        '<div class="video"><iframe src="https://www.youtube.com/embed/abc123XYZ_-?rel=0"></iframe></div>'
      )
    ).toBe("abc123XYZ_-");
    expect(
      extractYoutubeVideoId("https://www.youtube.com/watch?v=coffee12345&t=12s")
    ).toBe("coffee12345");
    expect(extractYoutubeVideoId("https://youtu.be/espresso999")).toBe("espresso999");
    expect(extractYoutubeVideoId("not a video")).toBeNull();
  });

  it("extracts structured FAQs and removes duplicate FAQ HTML section", () => {
    const html = `
      <h2>Best Espresso Grinders</h2>
      <p>Intro paragraph about conical and flat burr grinders.</p>
      <h2>Frequently Asked Questions</h2>
      <h3>1. Are flat burrs better for espresso?</h3>
      <p>Flat burrs produce a more uniform particle distribution for clarity.</p>
      <h3>2. How often should I clean my grinder?</h3>
      <p>Clean the burr chamber every 2 to 4 weeks for consistent flavor.</p>
      <h2>Conclusion</h2>
      <p>Pick the grinder that matches your daily routine.</p>
    `;
    const { faqs, htmlWithoutFaqSection } = extractFaqsFromHtml(html);
    expect(faqs).toHaveLength(2);
    expect(faqs[0].question).toBe("Are flat burrs better for espresso?");
    expect(faqs[1].question).toBe("How often should I clean my grinder?");
    expect(htmlWithoutFaqSection).not.toContain("Frequently Asked Questions");
    expect(htmlWithoutFaqSection).toContain("Conclusion");
  });

  it("extracts HowTo steps from step headings", () => {
    const html = `
      <h2>Step 1: Weigh Your Coffee Beans</h2>
      <p>Use a 0.1g precision scale and measure 18 grams of fresh medium-roast beans.</p>
      <h2>Step 2: Dial In Your Grind Size</h2>
      <p>Start near a fine espresso setting and adjust until 36g yields in 27-30 seconds.</p>
    `;
    const steps = extractHowToStepsFromHtml(html);
    expect(steps).toHaveLength(2);
    expect(steps[0].name).toContain("Step 1");
    expect(steps[1].text).toContain("27-30 seconds");
  });

  it("normalizes WordPress/writer payloads into valid createPostInputSchema payloads", () => {
    const rawPayload = {
      title: "5 Best Espresso Grinders Under $500 Tested",
      post_type: "product_roundup",
      content: `
        <h2>Top Picks</h2>
        <p>We tested five burr grinders hands-on.</p>
        <table><tr><th>Model</th></tr><tr><td>DF64 Gen 2</td></tr></table>
        <div><iframe src="https://www.youtube.com/embed/grinderTest1?rel=0"></iframe></div>
        <h2>Frequently Asked Questions</h2>
        <h3>What burr size is best?</h3>
        <p>64mm flat burrs offer the best balance of speed and clarity.</p>
      `,
      meta_description: "Hands-on tests of the best espresso grinders under $500.",
      focus_keyword: "best espresso grinders",
      featured_image_url: "https://media.burrpick.com/posts/2026/12/hero.webp",
      status: "future",
      date: "2026-12-20T10:00:00Z",
      categories: "Espresso Grinders, Buying Guides",
      products: [
        {
          asin: "B0C1234567",
          name: "Turin DF64 Gen 2",
          rating: 9.2, // 10-point scale auto-normalized to 4.6
          image_url: "",
          affiliate_url: "https://www.amazon.com/dp/B0C1234567?tag=burrpick-20",
          pros: ["64mm flat burrs", "Low retention"],
          cons: ["Slightly loud"],
        },
        {
          asin: "INVALID",
          name: "Should be skipped safely",
        },
      ],
    };

    const normalized = normalizeIncomingV1PostPayload(rawPayload);
    const parsed = createPostInputSchema.safeParse(normalized);
    expect(parsed.success, parsed.success ? "" : JSON.stringify(parsed.error.flatten())).toBe(true);
    if (parsed.success) {
      expect(parsed.data.postType).toBe("roundup");
      expect(parsed.data.status).toBe("scheduled");
      expect(parsed.data.publishedAt).toBe(Math.floor(Date.parse("2026-12-20T10:00:00Z") / 1000));
      expect(parsed.data.youtubeVideoId).toBe("grinderTest1");
      expect(parsed.data.faqs).toHaveLength(1);
      expect(parsed.data.products).toHaveLength(1);
      expect(parsed.data.products[0].rating).toBe(4.6);
      expect(parsed.data.products[0].imageUrl).toBeNull();
      expect(parsed.data.categories).toEqual(["Espresso Grinders", "Buying Guides"]);
    }
  });

  it("wraps tables in .abw-table-wrap, adds lazy loading to images, and strips empty iframe wrappers", () => {
    const raw = `
      <div><iframe src="https://www.youtube.com/embed/abc12345678"></iframe></div>
      <img src="https://media.burrpick.com/posts/2026/12/test.webp" alt="Grinder">
      <table><tr><td>A</td></tr></table>
      <a href="https://www.amazon.com/dp/B0C1234567?tag=test-20" rel="nofollow">Check Price on Amazon</a>
    `;
    const result = processPostHtml(raw);
    expect(result.contentHtml).not.toContain("<iframe");
    expect(result.contentHtml).not.toContain("<div></div>");
    expect(result.contentHtml).toContain('class="abw-table-wrap"');
    expect(result.contentHtml).toContain('loading="lazy"');
    expect(result.contentHtml).toContain('decoding="async"');
    expect(result.contentHtml).toContain('rel="nofollow sponsored noopener"');
    expect(result.contentHtml).toContain('class="abw-cta-btn"');
  });
});
