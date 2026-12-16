import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About BurrPick",
  description:
    "BurrPick is an independent coffee and espresso gear publication: spec-verified grinder reviews, comparisons, and guides for the US, Canada, and UK.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <h1>About BurrPick</h1>
      <p>
        <strong>BurrPick</strong> is an independent coffee and espresso gear publication
        for readers in the United States, Canada, and the United Kingdom. We research coffee
        grinders first — plus espresso machines, kettles, milk frothers, and accessories — so you
        can choose based on burr size and type, retention, grind range, dose workflow, and
        machine pairing, not marketing claims.
      </p>
      <h2>Why We Started BurrPick</h2>
      <p>
        Grinder marketing is full of vague &ldquo;espresso-capable&rdquo; claims, grind-setting
        counts that say nothing about step size, and retention figures that are rarely stated at
        all. Small details — whether the burrs can truly dial in for a 54mm or 58mm machine, how
        much ground coffee stays inside, static and clumping, single-dose vs. hopper workflow —
        decide whether a grinder makes better coffee or becomes another countertop chore.
      </p>
      <h2>Editorial Independence</h2>
      <p>
        We never accept paid placements or compensation from brands in exchange for favorable
        scores. Our work is reader-supported through qualifying retail commissions — read{" "}
        <Link href="/how-we-research">How We Research</Link>, our{" "}
        <Link href="/editorial-policy">Editorial Policy</Link>, and our{" "}
        <Link href="/affiliate-disclosure">Affiliate Disclosure</Link> for complete details.
      </p>
    </>
  );
}
