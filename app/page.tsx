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

// Home — approved 18 Dec 2026 per docs/design/home-v3-laptop.html
// + docs/design/home-v3-phone.html. Section order on every size:
//   1. Hero
//   2. Two paths
//   3. Glimpses of EKAA
//   4. World (map + stats)
//   5. Upcoming & news
//   6. Therapist + Register
// Below 1,100 the Header, Hero and the two path tap rows keep their
// prior markup / CSS — only the wording inside existing elements is
// updated. From Glimpses down the phone layout follows home-v3-phone.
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
