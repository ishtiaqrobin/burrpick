import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How We Test Coffee & Espresso Gear",
  description: "Our repeatable bench-testing protocol for home espresso machines, burr grinders, gooseneck kettles, and barista accessories.",
  alternates: { canonical: "/how-we-test" },
};

export default function HowWeTestPage() {
  return (
    <>
      <h1>How We Test Coffee & Espresso Gear</h1>
      <p>
        Every product recommended on BurrPick goes through structured evaluation criteria focused on
        in-cup quality, repeatability, daily ergonomics, and long-term durability.
      </p>
      <h2>1. Espresso Machines</h2>
      <ul>
        <li>
          <strong>Thermal Stability:</strong> Evaluating brew water temperature consistency across
          back-to-back shots and recovery time between brewing and milk steaming.
        </li>
        <li>
          <strong>Pressure Profile:</strong> Checking pre-infusion behavior and whether brewing
          pressure stays near the ideal 9-bar extraction range rather than over-pressurized 15-bar
          spikes.
        </li>
        <li>
          <strong>Steam Wand Performance:</strong> Timing how quickly 6 oz of cold whole milk and
          oat milk reach 140°F–150°F with fine, latte-art-ready microfoam.
        </li>
      </ul>
      <h2>2. Conical & Flat Burr Grinders</h2>
      <ul>
        <li>
          <strong>Dial-In Resolution:</strong> Measuring step size or stepless adjustment precision
          to hit a 1:2 espresso ratio in 26–30 seconds.
        </li>
        <li>
          <strong>Retention & Static:</strong> Weighing dose-in vs. dose-out to verify sub-0.2g
          retention and evaluating clumping without messy countertop spray.
        </li>
      </ul>
      <h2>3. Daily Workflow & Maintenance</h2>
      <p>
        Specs mean nothing if a machine is annoying at 6:30 AM. We score water-tank access, drip
        tray capacity, noise level, and descaling/backflushing ease before awarding a Top Pick.
      </p>
    </>
  );
}

