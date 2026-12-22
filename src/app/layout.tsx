import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter-tight/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";
import { PROFILE } from "@/lib/data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Kundan Sai — Software Engineer in the making",
  description:
    "Kundan Sai is a Computer Science student at KL University, Vijayawada, working across software engineering, AI, cloud computing, quantitative finance and visual storytelling.",
  keywords: [
    "Kundan Sai",
    "Software Engineer",
    "Computer Science",
    "KL University",
    "Generative AI",
    "AWS",
    "Order Book Dynamics",
    "High Frequency Trading",
    "Quantitative Finance",
    "Portfolio",
  ],
  authors: [{ name: PROFILE.name, url: PROFILE.github }],
  openGraph: {
    title: "Kundan Sai — Designed with intention",
    description:
      "Computer Science student. Developer. Creative thinker. Engineering, AI, cloud, market microstructure and visual storytelling.",
    type: "website",
    images: [{ url: "/images/portrait.jpg", width: 1100, height: 1377, alt: "Kundan Sai" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kundan Sai — Designed with intention",
    description: "Computer Science student. Developer. Creative thinker.",
    images: ["/images/portrait.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0f",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  email: `mailto:${PROFILE.email}`,
  jobTitle: "Computer Science Student",
  alumniOf: { "@type": "CollegeOrUniversity", name: "KL University, Vijayawada" },
  sameAs: [PROFILE.github, PROFILE.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
