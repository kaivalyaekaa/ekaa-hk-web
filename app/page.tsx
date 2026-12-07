import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { HomeHero } from "@/components/HomeHero/HomeHero";
import { HomeStarts } from "@/components/HomeStarts/HomeStarts";
import { HomeUpcoming } from "@/components/HomeUpcoming/HomeUpcoming";
import { HomeMap } from "@/components/HomeMap/HomeMap";
import { WelcomeFounder } from "@/components/WelcomeFounder/WelcomeFounder";
import { HomeHealInsight } from "@/components/HomeHealInsight/HomeHealInsight";
import { GlimpsesStrip } from "@/components/GlimpsesStrip/GlimpsesStrip";
import { TestimonialStrip } from "@/components/TestimonialStrip/TestimonialStrip";
import { siteSettings } from "@/content/siteSettings";
import { homeIntents } from "@/content/homeIntents";
import { glimpses } from "@/content/glimpses";
import { programmes } from "@/content/programmes";
import { programmeFamilies } from "@/content/programmeFamilies";
import { getTestimonialsForHome } from "@/lib/content";
import { getUpcomingSessions } from "@/lib/sessions";
import { programmeId } from "@/lib/programmes";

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

  // Upcoming dates: whatever's soonest across every programme, up to 3.
  // HomeUpcoming trims to 2 on phone, 3 on laptop via CSS.
  const upcoming = getUpcomingSessions().slice(0, 3);

  // Programme meta lookup for the Upcoming row's kicker label.
  const programmeMeta = new Map<string, { navLabel: string; fullName: string }>();
  const navByFamily = new Map<string, string>(
    programmeFamilies.map((f) => [f.slug, f.navLabel])
  );
  programmes.forEach((p) => {
    programmeMeta.set(programmeId(p), {
      navLabel: navByFamily.get(p.family) ?? p.family,
      fullName: p.fullName,
    });
  });
  // Workshop sessions carry composite ids like "workshops/<slug>"; add a
  // fallback so the Upcoming row shows WORKSHOPS without reaching into the
  // workshops collection.
  upcoming.forEach((s) => {
    if (!programmeMeta.has(s.programme) && s.programme.startsWith("workshops/")) {
      programmeMeta.set(s.programme, {
        navLabel: "Workshops",
        fullName: s.event ?? s.programme.slice("workshops/".length),
      });
    }
  });

  const testimonials = getTestimonialsForHome();

  return (
    <>
      <Header />
      <main id="main">
        <HomeHero />
        <HomeStarts intents={homeIntents} />
        <HomeUpcoming sessions={upcoming} programmeMeta={programmeMeta} />
        <HomeMap stats={siteSettings.stats} />
        <WelcomeFounder videoUrl={siteSettings.founderVideoUrl} />
        <HomeHealInsight />
        <GlimpsesStrip glimpses={glimpses} />
        <TestimonialStrip testimonials={testimonials} />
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
