import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How We Research Coffee Grinders",
  description:
    "BurrPick's spec-verified research method for coffee grinders and espresso gear: manufacturer manuals, verified specifications, and honest labelling of what we have and have not measured.",
  alternates: { canonical: "/how-we-research" },
};

export default function HowWeResearchPage() {
  return (
    <>
      <h1>How We Research Coffee Grinders</h1>
      <p>
        BurrPick is a research-first publication. Most of our recommendations are built by
        verifying specifications against manufacturer manuals, official product pages, and
        retailer listings, then comparing models on the features that decide real-world results.
        We label claims honestly: a manufacturer-stated specification is never presented as our
        own measurement, and we never claim hands-on testing we did not do.
      </p>
      <h2>1. Specification Verification</h2>
      <ul>
        <li>
          <strong>Burr size and type, grind settings/range, hopper and grounds-bin capacity,
          height, and noise</strong>{" "}
          are checked against manuals and official spec sheets. Where sources disagree, we note
          the conflict instead of picking the flattering number.
        </li>
        <li>
          <strong>Burr type and material</strong> are classified exactly (flat vs. conical;
          steel, coated, or ceramic where stated) because burr geometry and step size predict
          espresso dial-in better than a headline setting count.
        </li>
        <li>
          <strong>Dose workflow and retention</strong> are listed exactly: single-dose, hopper,
          both, or hand grinding, plus any manufacturer-stated retention — not just
          &ldquo;low retention&rdquo; marketing.
        </li>
      </ul>
      <h2>2. Fit for Real Setups</h2>
      <ul>
        <li>Machine pairing: 54mm vs. 58mm portafilters, pressurized baskets, and whether the grind range truly reaches espresso.</li>
        <li>Brew-method fit: espresso, pour over, French press, moka, cold brew, or Turkish — and how painful switching between them is.</li>
        <li>Daily friction: static, clumping, popcorning, bellows or knocker design, and counter height under cabinets.</li>
        <li>Maintenance reality: burr cleaning and replacement cadence, chute access, and owner-reported clog or stall patterns.</li>
      </ul>
      <h2>3. Scoring</h2>
      <p>
        BurrPick scores are our own editorial judgement out of 5, weighing verified specs,
        feature completeness for the category, maintenance burden, and known model weaknesses.
        They are <strong>not</strong> Amazon star ratings, and we do not display Amazon prices or
        deals.
      </p>
      <h2>4. Updates &amp; Corrections</h2>
      <p>
        Models are revised and replaced frequently. Articles carry an updated date, and material
        spec corrections are applied after verification. See our{" "}
        <Link href="/editorial-policy">Editorial Policy</Link> and{" "}
        <Link href="/affiliate-disclosure">Affiliate Disclosure</Link>.
      </p>
    </>
  );
}
