import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of Use and content disclaimer for BurrPick.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <h1>Terms of Use</h1>
      <p>
        By accessing BurrPick, you agree to these Terms of Use. All reviews, guides, and maintenance
        tutorials are provided for informational purposes.
      </p>
      <h2>1. Product Availability & Pricing</h2>
      <p>
        Retail product specifications, availability, and pricing on third-party marketplaces such as
        Amazon change frequently. Always verify current pricing, voltage compatibility, and warranty
        terms on the retailer&apos;s checkout page prior to purchase.
      </p>
      <h2>2. Safety Disclaimer</h2>
      <p>
        Espresso machines operate with high-temperature pressurized water and steam. Always follow
        the manufacturer&apos;s safety manual when descaling, backflushing, or servicing electrical
        appliances.
      </p>
      <h2>3. Intellectual Property</h2>
      <p>
        All original photography, testing commentary, and written guides on BurrPick are protected
        by copyright and may not be republished without written permission.
      </p>
    </>
  );
}

