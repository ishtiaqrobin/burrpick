import type { SchemaProductItem } from "./schema-jsonld";

/**
 * Pure helpers for the non-roundup post templates (review / comparison /
 * troubleshooting / how-to). Everything here derives only from structured
 * fields already stored on the post — no invented verdicts: a comparison
 * "winner" exists only when editorial scores actually differ, and spec
 * highlights only where numbers are objectively comparable. Burr size is
 * deliberately never highlighted: a larger burr does not by itself mean a
 * better cup — burr geometry, alignment, retention and grind range matter
 * as much, and flat vs. conical is a taste/workflow choice, not a ranking.
 */

export interface HowToStep {
  name: string;
  text: string;
}

/** Editor textarea format: one step per line, "Step title | step text". */
export function parseHowToStepsText(raw: string): HowToStep[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const sep = line.indexOf("|");
      if (sep === -1) {
        return { name: line.slice(0, 120), text: line };
      }
      const name = line.slice(0, sep).trim();
      const text = line.slice(sep + 1).trim();
      return { name: name || text.slice(0, 120), text: text || name };
    })
    .filter((s) => s.name && s.text);
}

export function formatHowToStepsText(steps: HowToStep[]): string {
  return steps.map((s) => `${s.name} | ${s.text}`).join("\n");
}

export function editorialScoreOf(prod: SchemaProductItem): number | null {
  const score = prod.editorialScore ?? prod.rating;
  return typeof score === "number" && score > 0 ? score : null;
}

export interface ComparisonVerdict {
  /** Index into the two compared products, or null when it honestly depends. */
  winnerIndex: 0 | 1 | null;
  reason: string;
}

/**
 * Overall winner from BurrPick editorial scores only. Tie or missing
 * scores => no winner ("depends"), never a template-declared winner.
 */
export function comparisonVerdict(
  a: SchemaProductItem,
  b: SchemaProductItem
): ComparisonVerdict {
  const scoreA = editorialScoreOf(a);
  const scoreB = editorialScoreOf(b);
  if (scoreA !== null && scoreB !== null && scoreA !== scoreB) {
    const winnerIndex = scoreA > scoreB ? 0 : 1;
    const winner = winnerIndex === 0 ? a : b;
    const loser = winnerIndex === 0 ? b : a;
    return {
      winnerIndex,
      reason: `${winner.name} scores ${Math.max(scoreA, scoreB).toFixed(1)}/5 on our editorial score vs ${Math.min(scoreA, scoreB).toFixed(1)}/5 for ${loser.name}.`,
    };
  }
  return {
    winnerIndex: null,
    reason:
      scoreA !== null && scoreB !== null
        ? `Both score ${scoreA.toFixed(1)}/5 on our editorial score — the right pick depends on your brew method, machine pairing and dosing workflow.`
        : "Neither model has a clear editorial-score edge — the right pick depends on your brew method, machine pairing and dosing workflow.",
  };
}

const BURR_TYPE_LABELS: Record<string, string> = {
  flat: "Flat",
  conical: "Conical",
};

const DOSE_TYPE_LABELS: Record<string, string> = {
  "single-dose": "Single-dose",
  hopper: "Hopper",
  both: "Single-dose + hopper",
  hand: "Hand",
};

const BREW_METHOD_LABELS: Record<string, string> = {
  espresso: "Espresso",
  "pour-over": "Pour-over",
  "french-press": "French press",
  moka: "Moka",
  "cold-brew": "Cold brew",
  turkish: "Turkish",
};

const PORTAFILTER_SIZE_LABELS: Record<string, string> = {
  "54mm": "54mm",
  "58mm": "58mm",
  "51mm": "51mm",
  pressurized: "Pressurized basket",
  none: "No portafilter fit",
};

function labelFrom(map: Record<string, string>, value: string): string {
  return map[value] || value.replace(/-/g, " ");
}

export function burrTypeLabel(value: string): string {
  return labelFrom(BURR_TYPE_LABELS, value);
}

export function doseTypeLabel(value: string): string {
  return labelFrom(DOSE_TYPE_LABELS, value);
}

export function brewMethodLabel(value: string): string {
  return labelFrom(BREW_METHOD_LABELS, value);
}

export function portafilterSizeLabel(value: string): string {
  return labelFrom(PORTAFILTER_SIZE_LABELS, value);
}

/** Full spec rows for one product; empty fields omitted. Includes portafilterSizes + specs record. */
export function productSpecRows(prod: SchemaProductItem): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  if (prod.brand) rows.push(["Brand", prod.brand]);
  if (prod.model) rows.push(["Model", prod.model]);
  const score = editorialScoreOf(prod);
  if (score !== null) rows.push(["BurrPick Score", `${score.toFixed(1)} / 5.0`]);
  if (prod.burrSizeMm) rows.push(["Burr size", `${prod.burrSizeMm} mm`]);
  if (prod.burrType) rows.push(["Burr type", burrTypeLabel(prod.burrType)]);
  if (prod.retention) rows.push(["Retention", prod.retention]);
  if (prod.doseType) rows.push(["Dosing", doseTypeLabel(prod.doseType)]);
  if (prod.brewMethods?.length)
    rows.push(["Brew methods", prod.brewMethods.map(brewMethodLabel).join(", ")]);
  if (prod.grindSettings) rows.push(["Grind settings", `${prod.grindSettings}`]);
  if (prod.hopperCapacityG) rows.push(["Hopper capacity", `${prod.hopperCapacityG} g`]);
  if (prod.groundsBinG) rows.push(["Grounds bin", `${prod.groundsBinG} g`]);
  if (prod.heightCm) rows.push(["Height", `${prod.heightCm} cm`]);
  if (prod.noiseDb) rows.push(["Noise", `${prod.noiseDb} dB`]);
  if (prod.portafilterSizes?.length)
    rows.push(["Portafilter fit", prod.portafilterSizes.map(portafilterSizeLabel).join(", ")]);
  if (prod.espressoSuitability) rows.push(["Espresso suitability", prod.espressoSuitability]);
  if (prod.burrMaterial) rows.push(["Burr material", prod.burrMaterial]);
  if (prod.bestFor) rows.push(["Best for", prod.bestFor]);
  if (prod.specs) {
    for (const [label, value] of Object.entries(prod.specs)) {
      if (label.trim() && value?.trim()) rows.push([label, value]);
    }
  }
  return rows;
}

export interface HeadToHeadRow {
  label: string;
  values: [string | null, string | null];
  /** Side with the objectively better number, or null (tie / not comparable). */
  betterIndex: 0 | 1 | null;
}

function numericRow(
  label: string,
  a: number | null | undefined,
  b: number | null | undefined,
  format: (n: number) => string,
  higherWins: boolean
): HeadToHeadRow | null {
  if (!a && !b) return null;
  let betterIndex: 0 | 1 | null = null;
  if (a && b && a !== b) {
    betterIndex = (a > b) === higherWins ? 0 : 1;
  }
  return {
    label,
    values: [a ? format(a) : null, b ? format(b) : null],
    betterIndex,
  };
}

/**
 * Head-to-head spec rows. Highlight only objectively comparable numbers:
 * editorial score, grind settings, hopper capacity and grounds bin (higher
 * wins), height and noise (lower wins). Burr size is shown but never
 * highlighted — bigger burrs alone do not prove a better grind.
 */
export function headToHeadRows(
  a: SchemaProductItem,
  b: SchemaProductItem
): HeadToHeadRow[] {
  const text = (label: string, va?: string | null, vb?: string | null): HeadToHeadRow | null =>
    va || vb ? { label, values: [va || null, vb || null], betterIndex: null } : null;

  const rows: Array<HeadToHeadRow | null> = [
    numericRow("BurrPick Score", editorialScoreOf(a), editorialScoreOf(b), (n) => `${n.toFixed(1)}/5`, true),
    numericRow("Burr size", a.burrSizeMm, b.burrSizeMm, (n) => `${n} mm`, true),
    text("Burr type", a.burrType ? burrTypeLabel(a.burrType) : null, b.burrType ? burrTypeLabel(b.burrType) : null),
    text("Retention", a.retention, b.retention),
    text("Dosing", a.doseType ? doseTypeLabel(a.doseType) : null, b.doseType ? doseTypeLabel(b.doseType) : null),
    text(
      "Brew methods",
      a.brewMethods?.length ? a.brewMethods.map(brewMethodLabel).join(", ") : null,
      b.brewMethods?.length ? b.brewMethods.map(brewMethodLabel).join(", ") : null
    ),
    numericRow("Grind settings", a.grindSettings, b.grindSettings, (n) => `${n}`, true),
    numericRow("Hopper capacity", a.hopperCapacityG, b.hopperCapacityG, (n) => `${n} g`, true),
    numericRow("Grounds bin", a.groundsBinG, b.groundsBinG, (n) => `${n} g`, true),
    numericRow("Height", a.heightCm, b.heightCm, (n) => `${n} cm`, false),
    numericRow("Noise", a.noiseDb, b.noiseDb, (n) => `${n} dB`, false),
    text(
      "Portafilter fit",
      a.portafilterSizes?.length ? a.portafilterSizes.map(portafilterSizeLabel).join(", ") : null,
      b.portafilterSizes?.length ? b.portafilterSizes.map(portafilterSizeLabel).join(", ") : null
    ),
    text("Espresso suitability", a.espressoSuitability, b.espressoSuitability),
    text("Burr material", a.burrMaterial, b.burrMaterial),
    text("Best for", a.bestFor, b.bestFor),
  ];

  // Burr-size highlight is misleading (size is not grind quality) — strip it.
  return rows
    .filter((r): r is HeadToHeadRow => r !== null)
    .map((r) => (r.label === "Burr size" ? { ...r, betterIndex: null } : r));
}

export interface ScorecardRow {
  category: string;
  winnerIndex: 0 | 1 | null;
  detail: string;
}

function rankedRow(
  category: string,
  a: SchemaProductItem,
  b: SchemaProductItem,
  rankOf: (p: SchemaProductItem) => number | null,
  describe: (p: SchemaProductItem) => string | null
): ScorecardRow | null {
  const rankA = rankOf(a);
  const rankB = rankOf(b);
  if (rankA === null && rankB === null) return null;
  const descA = describe(a) || "not stated";
  const descB = describe(b) || "not stated";
  let winnerIndex: 0 | 1 | null = null;
  if (rankA !== null && rankB !== null && rankA !== rankB) {
    winnerIndex = rankA > rankB ? 0 : 1;
  } else if (rankA !== null && rankB === null) {
    winnerIndex = 0;
  } else if (rankB !== null && rankA === null) {
    winnerIndex = 1;
  }
  return { category, winnerIndex, detail: `${a.name}: ${descA} · ${b.name}: ${descB}` };
}

/**
 * Category scorecard derived from structured fields only. A category is
 * skipped when neither product states the underlying spec; ties and
 * both-stated free-text fields (retention, espresso suitability) show no
 * winner. Burr type and dosing are workflow/taste choices, so they are
 * shown in spec rows but never ranked here.
 */
export function categoryScorecard(
  a: SchemaProductItem,
  b: SchemaProductItem
): ScorecardRow[] {
  const rows: Array<ScorecardRow | null> = [
    rankedRow(
      "Brew method coverage",
      a, b,
      (p) => (p.brewMethods?.length ? p.brewMethods.length : null),
      (p) => (p.brewMethods?.length ? p.brewMethods.map(brewMethodLabel).join(", ") : null)
    ),
    rankedRow(
      "Grind settings",
      a, b,
      (p) => p.grindSettings ?? null,
      (p) => (p.grindSettings ? `${p.grindSettings} settings` : null)
    ),
    rankedRow(
      "Hopper capacity",
      a, b,
      (p) => p.hopperCapacityG ?? null,
      (p) => (p.hopperCapacityG ? `${p.hopperCapacityG} g` : null)
    ),
    rankedRow(
      "Portafilter fit",
      a, b,
      (p) => (p.portafilterSizes?.length ? p.portafilterSizes.length : null),
      (p) =>
        p.portafilterSizes?.length
          ? p.portafilterSizes.map(portafilterSizeLabel).join(", ")
          : null
    ),
    // Retention is free text on both sides in practice — presence only wins
    // when the other side states nothing; never rank two claims.
    rankedRow(
      "Retention",
      a, b,
      (p) => (p.retention ? 1 : null),
      (p) => p.retention || null
    ),
    rankedRow(
      "Espresso suitability",
      a, b,
      (p) => (p.espressoSuitability ? 1 : null),
      (p) => p.espressoSuitability || null
    ),
  ];
  return rows.filter((r): r is ScorecardRow => r !== null);
}
