import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: "FTC and Amazon Associates Program disclosure for BurrPick.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <>
      <h1>Affiliate Disclosure</h1>
      <p>
        <strong>As an Amazon Associate I earn from qualifying purchases.</strong>
      </p>
      <p>
        BurrPick participates in the Amazon Services LLC Associates Program (including US, UK, and
        Canada marketplaces via Amazon OneLink), an affiliate advertising program designed to
        provide a means for sites to earn advertising fees by advertising and linking to Amazon.com,
        Amazon.co.uk, Amazon.ca, and affiliated sites.
      </p>
      <h2>How Affiliate Commissions Work</h2>
      <p>
        When you click a retail link on BurrPick and complete a qualifying purchase, we may earn a
        small referral commission at <strong>zero extra cost to you</strong>. Retail prices remain
        identical whether you use our links or visit the retailer directly.
      </p>
      <h2>Editorial Integrity</h2>
      <p>
        Affiliate partnerships never dictate our editorial ratings or top picks. Products are
        chosen strictly on performance, build quality, and value for home baristas.
      </p>
    </>
  );
}

