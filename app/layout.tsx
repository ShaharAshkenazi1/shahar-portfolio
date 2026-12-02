import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import DotGrid from "@/components/DotGrid";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const BASE_URL = "https://shahar-ashkenazi.com";

const TITLE = "Shahar Ashkenazi — Technical Project Manager";
const DESCRIPTION =
  "Technical Project Manager in Tel Aviv. Delivering an enterprise HealthTech SaaS platform: 10 enterprise clients, 4,000+ users, integrations and near-weekly releases.";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <DotGrid />
        {children}
        <Analytics />
        <GoogleAnalytics gaId="G-XCCESCW7BC" />
      </body>
    </html>
  );
}
