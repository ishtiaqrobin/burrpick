import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for BurrPick visitors across the United States, Canada, and the United Kingdom.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>
        BurrPick respects your privacy. We do not require visitor registration, sell personal data,
        or run invasive third-party behavioral ad trackers.
      </p>
      <h2>1. Cookie-Less Web Analytics</h2>
      <p>
        We use privacy-first Cloudflare Web Analytics to understand aggregate page traffic and Core
        Web Vitals performance without setting tracking cookies on your browser.
      </p>
      <h2>2. Outbound Affiliate Links</h2>
      <p>
        When you click an outbound link to Amazon (US, UK, or Canada), Amazon may set cookies on its
        own domain in accordance with Amazon&apos;s Privacy Notice in order to attribute qualifying
        referral purchases. We also log anonymous outbound click counts (post ID, ASIN, and general
        country code) to evaluate guide helpfulness.
      </p>
      <h2>3. Your Rights (GDPR / UK GDPR / CCPA)</h2>
      <p>
        If you contact us via email, your correspondence is used solely to reply to your inquiry and
        deleted upon request.
      </p>
    </>
  );
}

