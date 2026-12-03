import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { HomeUpperFront } from "@/components/HomeUpperFront/HomeUpperFront";
import { HomeIntents } from "@/components/HomeIntents/HomeIntents";
import { NumbersBand } from "@/components/NumbersBand/NumbersBand";
import { WelcomeFounder } from "@/components/WelcomeFounder/WelcomeFounder";
import { GlimpsesStrip } from "@/components/GlimpsesStrip/GlimpsesStrip";
import { TestimonialStrip } from "@/components/TestimonialStrip/TestimonialStrip";
import { siteSettings } from "@/content/siteSettings";
import { homeIntents } from "@/content/homeIntents";
import { glimpses } from "@/content/glimpses";
import { getTestimonialsForHome } from "@/lib/content";

export const metadata: Metadata = {
  title: "EKAA Hong Kong — Hypnotherapy, DECODE, TASSO and workshops",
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
        <HomeUpperFront />
        <HomeIntents intents={homeIntents} />
        <NumbersBand stats={siteSettings.stats} />
        <WelcomeFounder videoUrl={siteSettings.founderVideoUrl} />
        <GlimpsesStrip glimpses={glimpses} />
        <TestimonialStrip testimonials={getTestimonialsForHome()} />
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
