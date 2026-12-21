import type { Metadata, Viewport } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { RegisterSheetProvider } from "@/components/RegisterSheet/RegisterSheetProvider";
import { SiteNotice } from "@/components/SiteNotice/SiteNotice";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-source",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "EKAA Hong Kong | Hypnotherapy, DECODE, TASSO and workshops",
    template: "%s | EKAA Hong Kong",
  },
  description:
    "Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops, now in Hong Kong.",
  applicationName: "EKAA Hong Kong",
  openGraph: {
    title: "EKAA Hong Kong",
    description:
      "Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops, now in Hong Kong.",
    siteName: "EKAA Hong Kong",
    images: ["/assets/media/og-image.jpg"],
    type: "website",
    locale: "en_HK",
  },
  icons: {
    icon: "/assets/media/favicon-32.png",
    apple: "/assets/media/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
};

// Step 5 (14 Dec rebuild): theme-color is now plum. Devices that honour
// Add-to-Home-Screen read theme_color from the manifest; browsers also
// use <meta name="theme-color"> for the address-bar tint.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#6E2D79",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-HK" className={`${lora.variable} ${sourceSans.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        {/* Site-wide maintenance notice. Sits in the normal flow above
           the sticky Header so it scrolls away with the page as soon
           as the visitor moves past it. */}
        <SiteNotice />
        {children}
        {/* Step 4 (14 Dec rebuild): intercepts [data-open-register]
           clicks on phone/tablet and opens the bottom sheet. On laptop
           the clicks fall through to the anchor's href="#register". */}
        <RegisterSheetProvider />
      </body>
    </html>
  );
}
