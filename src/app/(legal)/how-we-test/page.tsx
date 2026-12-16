import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How We Research Coffee Grinders",
  description:
    "BurrPick's spec-verified research method for coffee grinders and espresso gear.",
  alternates: { canonical: "/how-we-research" },
  robots: { index: false, follow: true },
};

export default function HowWeTestPage() {
  return (
    <>
      <h1>How We Research Coffee Grinders</h1>
      <p>
        This page has moved. Read our full methodology at{" "}
        <Link href="/how-we-research">How We Research</Link> — spec-verified research, honest
        labelling of manufacturer claims, and our own editorial scores (never Amazon ratings or
        prices).
      </p>
    </>
  );
}
