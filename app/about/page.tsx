import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { AboutView } from "@/components/About/AboutView";
import { hasEmptySlots } from "@/content/aboutPage";
import { siteSettings } from "@/content/siteSettings";

// About v3 (docs/design/ABOUT_V3_BRIEF.md). Every content slot is a
// placeholder for now; EKAA fills `content/aboutPage.ts` in later.
// While any slot is empty, we set robots: noindex (computed, so it
// switches off on its own once every slot has a real value).
const empty = hasEmptySlots();

export const metadata: Metadata = {
  title: "About EKAA",
  description: "About EKAA Hong Kong.",
  alternates: { canonical: "/about" },
  openGraph: {
    url: "/about",
    title: "About EKAA",
    description: "About EKAA Hong Kong.",
    images: ["/assets/media/og-image.jpg"],
  },
  ...(empty ? { robots: { index: false, follow: true } } : {}),
};

// Brief §1: director names, affiliation acronyms and role words must
// not appear anywhere user-visible on /about, including the JSON-LD.
// The LinkedIn URL in siteSettings contains a director's name, so we
// filter sameAs URLs through this list before emitting the schema.
const JSON_LD_FORBIDDEN = /yuvraj|abhishek|kapadia|priya|director|founder|chii|tasso|hsbc|fidelity|taj/i;

export default function AboutPage() {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "EKAA Hong Kong",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? undefined,
    email: siteSettings.email,
    sameAs: [siteSettings.socials.fb, siteSettings.socials.ig, siteSettings.socials.in]
      .filter((u): u is string => Boolean(u))
      .filter((u) => !JSON_LD_FORBIDDEN.test(u)),
  };

  return (
    <>
      <Header />
      <AboutView />
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
    </>
  );
}
