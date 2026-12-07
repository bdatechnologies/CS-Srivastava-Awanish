import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });

const title = "Know Your Polling Booth & Details · ICSI NIRC Election 2026";
const description = "Company Secretaries: find your ICSI NIRC 2026 polling booth, date, timing and directions, or your remote e-voting status, in 30 seconds with your ACS / FCS membership number.";

// What WhatsApp (and other link previews) show when the site is shared.
const ogTitle = "Find your booth details";
const ogDescription = "Know your booth details for NIRC Elections of ICSI.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://booth.awanish.net"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title: ogTitle, description: ogDescription, siteName: "CS Srivastava Awanish", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Know your polling booth, NIRC of ICSI Election 2026" }], type: "website" },
  icons: { icon: "/awanish.jpg" },
};

export const viewport: Viewport = { themeColor: "#0a2350", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
