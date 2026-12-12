import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact BurrPick",
  description: "Get in touch with the BurrPick editorial team for review inquiries, corrections, or reader questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <h1>Contact Us</h1>
      <p>
        Have a question about dialing in a specific espresso machine, spotted an outdated
        specification, or want to suggest gear for an upcoming roundup? We read every reader note.
      </p>
      <h2>Editorial & Reader Inquiries</h2>
      <p>
        Email our editorial desk at <strong>editorial@burrpick.com</strong>. We typically respond
        within 2 business days.
      </p>
      <h2>Press & Review Units</h2>
      <p>
        Manufacturers may request an address for loaner test units, subject to our strict policy: we
        never guarantee coverage, preview copy prior to publication, or alter ratings based on
        sample submissions.
      </p>
    </>
  );
}

