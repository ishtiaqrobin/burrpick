import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import { BackToTop } from "@/components/back-to-top";
import { GoogleAnalytics } from "@/components/google-analytics";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_DEFAULTS } from "@/lib/constants";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || SITE_DEFAULTS.defaultUrl),
  title: {
    default: `${SITE_DEFAULTS.siteName} — ${SITE_DEFAULTS.tagline}`,
    template: `%s | ${SITE_DEFAULTS.siteName}`,
  },
  description:
    "BurrPick — Coffee Grinder Picks. Spec-verified reviews, comparisons, and guides for espresso and coffee grinders, espresso machines, and brew gear, with no prices or paid placements.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_DEFAULTS.siteName,
    title: `${SITE_DEFAULTS.siteName} — ${SITE_DEFAULTS.tagline}`,
    description: SITE_DEFAULTS.tagline,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider defaultTheme="system">{children}</ThemeProvider>
        <BackToTop />
        {/* GA4: NEXT_PUBLIC_GA_MEASUREMENT_ID env wins; fallback is
            BurrPick's own measurement ID so Workers Builds inlines it
            even without a build-time env var. Never fires on /admin. */}
        <GoogleAnalytics
          measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-XMVL87M49K"}
        />
      </body>
    </html>
  );
}
