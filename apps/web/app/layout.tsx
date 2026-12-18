import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const sans = Instrument_Sans({
  variable: "--sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const mono = Geist_Mono({ variable: "--mono", subsets: ["latin"], weight: "400" });
const serif = Instrument_Serif({
  variable: "--serif-app",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  title: site.title,
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.shareTitle,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: site.shareTitle, description: site.description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <head>
        {/* Boska is Fontshare's (ITF) font: served by their CDN, never stored in this repo */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=boska@300,301,400,401,500,501&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
