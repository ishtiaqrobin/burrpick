import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About BurrPick",
  description: "Learn about BurrPick's independent coffee & espresso gear testing team and editorial mission.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <h1>About BurrPick</h1>
      <p>
        <strong>BurrPick</strong> is an independent coffee and home espresso gear publication built
        for home baristas across the United States, Canada, and the United Kingdom who want honest,
        bench-tested buying advice without brand-sponsored fluff.
      </p>
      <h2>Why We Started BurrPick</h2>
      <p>
        Too many appliance reviews simply rewrite manufacturer spec sheets without ever dialing in a
        shot of espresso or measuring burr alignment. Whether you are buying your first entry-level
        semi-automatic espresso machine under $500 or upgrading to a low-retention flat burr grinder,
        small engineering details determine whether your morning workflow feels effortless or
        frustrating.
      </p>
      <h2>Editorial Independence</h2>
      <p>
        We never accept paid placements or compensation from brands in exchange for favorable
        scores. Our work is reader-supported through qualifying retail commissions—read our{" "}
        <Link href="/how-we-test">Testing Methodology</Link> and{" "}
        <Link href="/affiliate-disclosure">Affiliate Disclosure</Link> for complete details.
      </p>
    </>
  );
}

