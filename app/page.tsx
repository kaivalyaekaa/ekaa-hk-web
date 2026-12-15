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
import { HomeRegister } from "@/components/HomeRegister/HomeRegister";
import { siteSettings } from "@/content/siteSettings";

export const metadata: Metadata = {
  // Absolute so the layout template doesn't append " | EKAA Hong Kong".
  title: { absolute: "EKAA Hong Kong — Hypnotherapy, DECODE, TASSO and workshops" },
  description:
    "Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops, now in Hong Kong. Register your interest and our team will follow up.",
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "EKAA Hong Kong",
    description:
      "Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops, now in Hong Kong.",
    images: ["/assets/media/og-image.jpg"],
  },
};

// Home rebuild — approved 14 Dec 2026 per docs/design/home-laptop.html
// + docs/design/home-phone.html. Section order:
//   1. Hero — unchanged banner layout; CTAs now Register / Explore
//   2. Two paths — cream→rose gradient band, mandala + flow thread, two
//      certification / self-healing cards (laptop), two tap rows (phone)
//   3. EKAA around the world — map + pulse rings + StatsStrip
//   4. Upcoming Programs + News Magazine — two-col / phone snap row
//   5. Looking for a therapist + founder — two-col / two half-tiles
//   6. Register your interest — inline centred form card (laptop); phone
//      shows a tile that opens the RegisterSheet (step 4)
// Retired from Home: HomeStarts, WelcomeFounder, HomeHealInsight,
// GlimpsesStrip, TestimonialStrip (components kept, they'll come back
// to Home when photos / testimonials exist).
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
        <HomeMap stats={siteSettings.stats} />
        {/* Step 6 (14 Dec rebuild): carousel renders only when at least
           3 entries exist in content/glimpses.ts — otherwise it returns
           null and the section is absent. */}
        <GlimpsesCarousel glimpses={glimpses} />
        <HomeUpcoming insightIssue={siteSettings.insightIssue} />
        <HomeTherapistFounder videoUrl={siteSettings.founderVideoUrl} />
        <HomeRegister />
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
