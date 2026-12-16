import { describe, expect, it } from "vitest";
import {
  categoryScorecard,
  comparisonVerdict,
  formatHowToStepsText,
  headToHeadRows,
  parseHowToStepsText,
  productSpecRows,
} from "@/lib/post-template";
import { buildPostJsonLdGraph } from "@/lib/schema-jsonld";
import { createPostInputSchema, updatePostInputSchema } from "@/lib/validators";

const a = {
  asin: "B000000001",
  name: "Alpha",
  editorialScore: 4.6,
  burrType: "flat",
  retention: "0.3 g (manufacturer-stated)",
  doseType: "single-dose",
  brewMethods: ["espresso", "pour-over"],
  grindSettings: 40,
  hopperCapacityG: 250,
  heightCm: 32,
  noiseDb: 72,
  burrSizeMm: 64,
  portafilterSizes: ["54mm", "58mm"],
  specs: { "Burr coating": "Titanium" },
};
const b = {
  asin: "B000000002",
  name: "Beta",
  editorialScore: 4.2,
  burrType: "conical",
  doseType: "hopper",
  brewMethods: ["espresso"],
  grindSettings: 30,
  hopperCapacityG: 350,
  heightCm: 28,
  noiseDb: 68,
  burrSizeMm: 83,
  portafilterSizes: ["58mm"],
};

describe("comparisonVerdict", () => {
  it("higher editorial score wins", () => {
    expect(comparisonVerdict(a, b).winnerIndex).toBe(0);
    expect(comparisonVerdict(b, a).winnerIndex).toBe(1);
  });
  it("tie or missing scores = depends, never fake winner", () => {
    expect(comparisonVerdict(a, { ...b, editorialScore: 4.6 }).winnerIndex).toBeNull();
    expect(
      comparisonVerdict({ asin: a.asin, name: "X" }, { asin: b.asin, name: "Y" }).winnerIndex
    ).toBeNull();
  });
});

describe("headToHeadRows", () => {
  it("highlights objectively better numbers, lower height/noise wins", () => {
    const rows = headToHeadRows(a, b);
    const byLabel = Object.fromEntries(rows.map((r) => [r.label, r]));
    expect(byLabel["BurrPick Score"].betterIndex).toBe(0);
    expect(byLabel["Grind settings"].betterIndex).toBe(0);
    expect(byLabel["Hopper capacity"].betterIndex).toBe(1);
    expect(byLabel["Height"].betterIndex).toBe(1);
    expect(byLabel["Noise"].betterIndex).toBe(1);
  });
  it("never highlights burr size", () => {
    const row = headToHeadRows(a, b).find((r) => r.label === "Burr size");
    expect(row?.betterIndex).toBeNull();
  });
  it("hides rows neither product states", () => {
    expect(headToHeadRows(a, b).some((r) => r.label === "Grounds bin")).toBe(false);
  });
});

describe("categoryScorecard", () => {
  it("derives category winners from structured fields", () => {
    const rows = categoryScorecard(a, b);
    const byCat = Object.fromEntries(rows.map((r) => [r.category, r]));
    expect(byCat["Brew method coverage"].winnerIndex).toBe(0);
    expect(byCat["Grind settings"].winnerIndex).toBe(0);
    expect(byCat["Hopper capacity"].winnerIndex).toBe(1);
    expect(byCat["Portafilter fit"].winnerIndex).toBe(0);
    expect(byCat["Retention"].winnerIndex).toBe(0);
  });
  it("skips categories with no data", () => {
    expect(categoryScorecard(a, b).some((r) => r.category === "Espresso suitability")).toBe(false);
  });
});

describe("productSpecRows", () => {
  it("includes portafilter fit and specs record, omits empty", () => {
    const rows = Object.fromEntries(productSpecRows(a));
    expect(rows["Burr size"]).toBe("64 mm");
    expect(rows["Burr type"]).toBe("Flat");
    expect(rows["Dosing"]).toBe("Single-dose");
    expect(rows["Brew methods"]).toBe("Espresso, Pour-over");
    expect(rows["Portafilter fit"]).toBe("54mm, 58mm");
    expect(rows["Burr coating"]).toBe("Titanium");
    expect(rows["Grounds bin"]).toBeUndefined();
  });
});

describe("howToSteps text round-trip", () => {
  it("parses Title | text and bare lines", () => {
    const steps = parseHowToStepsText("Purge stale grounds | Run a few grams through.\nDial in the grind");
    expect(steps).toEqual([
      { name: "Purge stale grounds", text: "Run a few grams through." },
      { name: "Dial in the grind", text: "Dial in the grind" },
    ]);
    expect(parseHowToStepsText(formatHowToStepsText(steps))).toEqual(steps);
  });
});

describe("validators howToSteps", () => {
  const base = {
    title: "How to clean coffee grinder burrs",
    postType: "howto",
    contentHtml: "<p>Steps below for cleaning grinder burrs properly.</p>",
  };
  it("create defaults to [], accepts steps", () => {
    expect(createPostInputSchema.parse(base).howToSteps).toEqual([]);
    const parsed = createPostInputSchema.parse({
      ...base,
      howToSteps: [{ name: "Brush", text: "Brush grounds off the burrs." }],
    });
    expect(parsed.howToSteps).toHaveLength(1);
  });
  it("update omitting howToSteps does not wipe (no default)", () => {
    const parsed = updatePostInputSchema.parse({ title: "New title here" });
    expect(parsed.howToSteps).toBeUndefined();
    expect(parsed.products).toBeUndefined();
    expect(parsed.faqs).toBeUndefined();
  });
});

describe("QAPage schema", () => {
  it("qa posts emit QAPage instead of FAQPage", () => {
    const graph = buildPostJsonLdGraph({
      title: "Can a hand grinder do espresso?",
      slug: "hand-grinder-espresso",
      postType: "qa",
      routePrefix: "guides",
      updatedAt: 1765000000,
      faqs: [{ question: "Can they grind fine enough?", answer: "Yes, espresso-capable models can." }],
    })["@graph"] as Array<Record<string, unknown>>;
    expect(graph.some((n) => n["@type"] === "QAPage")).toBe(true);
    expect(graph.some((n) => n["@type"] === "FAQPage")).toBe(false);
  });
  it("howto posts emit HowTo steps", () => {
    const graph = buildPostJsonLdGraph({
      title: "How to clean coffee grinder burrs",
      slug: "clean-grinder-burrs",
      postType: "howto",
      routePrefix: "how-to",
      updatedAt: 1765000000,
      howToSteps: [{ name: "Brush", text: "Brush grounds off the burrs." }],
    })["@graph"] as Array<Record<string, unknown>>;
    const node = graph.find((n) => n["@type"] === "HowTo");
    expect(node).toBeTruthy();
    expect((node?.step as unknown[]).length).toBe(1);
  });
});
