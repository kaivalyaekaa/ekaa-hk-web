import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { DecodeHero } from "@/components/DecodeHero/DecodeHero";
import { DecodeJourney } from "@/components/DecodeJourney/DecodeJourney";
import { DecodeOthers } from "@/components/DecodeOthers/DecodeOthers";
import { TestimonialStrip } from "@/components/TestimonialStrip/TestimonialStrip";
import { SessionsBlock } from "@/components/SessionsBlock/SessionsBlock";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import {
  getFamily,
  getProgrammesForFamilyGrid,
  getTestimonialsForFamily,
} from "@/lib/content";
import { getUpcomingSessionsByProgrammeSlugs } from "@/lib/sessions";
import { programmeId } from "@/lib/programmes";

const FAMILY_SLUG = "decode" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong`,
      description: family.lead,
      alternates: { canonical: "/decode" },
      openGraph: {
        url: "/decode",
        title: `${family.name} in Hong Kong | EKAA Hong Kong`,
        description: family.lead,
        images: ["/assets/media/og-image.jpg"],
      },
    }
  : {};

export default function DecodePage() {
  if (!family) notFound();

  const levels = getProgrammesForFamilyGrid(FAMILY_SLUG, "level");
  const awareness = getProgrammesForFamilyGrid(FAMILY_SLUG, "awareness");
  const testimonials = getTestimonialsForFamily(FAMILY_SLUG);

  // Part 5 §5.3: the old `kind='masterclass'` "Overview of all four levels
  // in one morning" is no longer surfaced on this page. The four
  // awareness sessions have been reframed as free masterclasses (see
  // DecodeOthers) — the one-morning overview was a different offering
  // Kaivalya has dropped.
  //
  // Sessions across DECODE's published levels + awareness, keyed by
  // composite id so Hypnotherapy's Level 1 does not leak in
  // (Part 4 §A1).
  const allProgrammes = [...levels, ...awareness];
  const sessions = getUpcomingSessionsByProgrammeSlugs(allProgrammes.map(programmeId));

  const dropdownOptions = [
    ...levels.map((p) => ({ value: programmeId(p), label: p.fullName })),
    { value: "", label: "Not sure yet" },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Programmes", item: "/programmes" },
      { "@type": "ListItem", position: 3, name: family.navLabel, item: "/decode" },
    ],
  };

  return (
    <>
      <Header />
      <main id="main">
        <DecodeHero />
        <DecodeJourney programmes={levels} detailBase="/decode" />
        <DecodeOthers awareness={awareness} detailBase="/decode" />

        {/* "What people say" renders null when empty (production) */}
        <TestimonialStrip testimonials={testimonials} />

        <section id="enquire" aria-labelledby="decode-interest-h">
          <InterestForm
            programmeTitle="DECODE"
            sourcePage="/decode"
            dropdown={{ label: "Which level are you interested in?", options: dropdownOptions }}
          />
        </section>

        <SessionsBlock
          sessions={sessions}
          programmeNavLabel={family.navLabel}
          programmeFullName={family.name}
          heading="Upcoming DECODE sessions in Hong Kong"
        />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </>
  );
}
