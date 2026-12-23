import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { HomeHero } from "@/components/HomeHero/HomeHero";
import { HomePaths } from "@/components/HomePaths/HomePaths";
import { HomeMap } from "@/components/HomeMap/HomeMap";
import { GlimpsesCarousel } from "@/components/GlimpsesCarousel/GlimpsesCarousel";
import { HomeUpcoming } from "@/components/HomeUpcoming/HomeUpcoming";
import { glimpses } from "@/content/glimpses";
import { HomeTherapistFounder } from "@/components/HomeTherapistFounder/HomeTherapistFounder";
import { siteSettings } from "@/content/siteSettings";

export const metadata: Metadata = {
  // Absolute so the layout template doesn't append " | EKAA Hong Kong".
  title: {
    absolute:
      "EKAA Hong Kong | Clinical Hypnotherapy Training & Personal Development",
  },
  description:
    "Clinical hypnotherapy training, regression therapy and personal development workshops in Hong Kong from EKAA, an international institute. Register your interest.",
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title:
      "EKAA Hong Kong | Clinical Hypnotherapy Training & Personal Development",
    description:
      "Clinical hypnotherapy training, regression therapy and personal development workshops in Hong Kong from EKAA, an international institute. Register your interest.",
    images: ["/assets/media/og-image.jpg"],
  },
};

// Home — v4 (22 Dec 2026). Styling pass on top of v3: no section sits
// in a card any more; structure comes from full-width colour bands,
// hairlines and spacing. Below 1,100 the page reads as an app —
// headings and controls, every body paragraph and eyebrow hidden with
// CSS. References:
//   docs/design/home-v4-laptop.html    (≥ 1,100)
//   docs/design/home-v4-tablet.html    (700-1,099, iPhone Duo open)
//   docs/design/home-v4-phone.html     (< 700, iPhone Duo closed)
// Section order on every size:
//   1. Hero
//   2. Two paths
//   3. Glimpses of EKAA
//   4. World (map + stats)
//   5. Upcoming & news
//   6. Therapist + Register
export default function Home() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "EKAA Hong Kong",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? undefined,
    email: siteSettings.email,
    sameAs: [siteSettings.socials.fb, siteSettings.socials.ig, siteSettings.socials.in].filter(Boolean),
  };

  return (
    <>
      <Header />
      <main id="main">
        <HomeHero />
        <HomePaths />
        {/* Glimpses sits above the map on phone, tablet and laptop. */}
        <GlimpsesCarousel glimpses={glimpses} />
        <HomeMap stats={siteSettings.stats} />
        <HomeUpcoming insightIssue={siteSettings.insightIssue} />
        {/* HomeTherapistFounder is now the Therapist + Register row —
           the right card is the Register-your-interest card, so the
           separate HomeRegister section is gone. All "Keep me informed"
           buttons carry `data-open-register` and RegisterSheet (via
           RegisterSheetProvider) opens as a bottom sheet below 1,100
           and as a centred dialog from 1,100 up. */}
        <HomeTherapistFounder videoUrl={siteSettings.founderVideoUrl} />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
    </>
  );
}
