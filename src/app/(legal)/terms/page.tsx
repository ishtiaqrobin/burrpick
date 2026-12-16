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
        By accessing BurrPick, you agree to these Terms of Use. All reviews, guides, and
        troubleshooting tutorials are provided for informational purposes.
      </p>
      <h2>1. Product Availability &amp; Pricing</h2>
      <p>
        BurrPick does not display retailer prices. Product specifications, availability, and
        pricing on third-party marketplaces such as Amazon change frequently. Always verify
        current pricing, voltage compatibility, warranty terms, and model revision on the
        retailer&apos;s page prior to purchase.
      </p>
      <h2>2. Safety Disclaimer</h2>
      <p>
        Coffee grinders and espresso machines contain motors, sharp burrs, pressurized hot
        water, and steam near electrical components. Always follow the manufacturer&apos;s safety
        manual when cleaning burrs, descaling, or servicing your equipment, and unplug before
        maintenance.
      </p>
      <h2>3. Intellectual Property</h2>
      <p>
        All original commentary, research, and written guides on BurrPick are protected by
        copyright and may not be republished without written permission. Product names and brands
        belong to their respective owners; BurrPick is not affiliated with or endorsed by them.
      </p>
    </>
  );
}
