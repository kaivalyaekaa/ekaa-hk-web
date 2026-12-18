import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { HypnotherapyHero } from "@/components/HypnotherapyHero/HypnotherapyHero";
import { HypnotherapyJourney } from "@/components/HypnotherapyJourney/HypnotherapyJourney";
import { AfterBornAgain } from "@/components/AfterBornAgain/AfterBornAgain";
import { HealingNote } from "@/components/HealingNote/HealingNote";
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
import { programmes as allProgrammes } from "@/content/programmes";

const FAMILY_SLUG = "hypnotherapy" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong`,
      description: family.lead,
      alternates: { canonical: "/hypnotherapy" },
      openGraph: {
        url: "/hypnotherapy",
        title: `${family.name} in Hong Kong`,
        description: family.lead,
        images: ["/assets/media/og-image.jpg"],
      },
    }
  : {};

export default function HypnotherapyPage() {
  if (!family) notFound();

  const programmes = getProgrammesForFamilyGrid(FAMILY_SLUG, "level");
  const testimonials = getTestimonialsForFamily(FAMILY_SLUG);
  // Programme slugs collide across families ("level-1" is a Hypnotherapy
  // programme AND a DECODE programme), so we key off composite ids in both
  // the session filter and the dropdown — bare slugs would surface DECODE
  // sessions on this page and confuse the enquiry API.
  const sessions = getUpcomingSessionsByProgrammeSlugs(programmes.map(programmeId));

  // Born Again is the "Next step" after the five Hypnotherapy levels, so
  // surface it in the enquiry dropdown too — slotted above "Not sure yet"
  // and tagged with its full programmeId so enquiries land correctly.
  const bornAgain = allProgrammes.find((p) => p.slug === "born-again");
  const dropdownOptions = [
    ...programmes.map((p) => ({ value: programmeId(p), label: p.fullName })),
    ...(bornAgain ? [{ value: programmeId(bornAgain), label: bornAgain.fullName }] : []),
    { value: "", label: "Not sure yet" },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Programmes", item: "/programmes" },
      { "@type": "ListItem", position: 3, name: family.navLabel, item: "/hypnotherapy" },
    ],
  };

  return (
    <>
      <Header />
      <main id="main">
        <HypnotherapyHero />
        <HypnotherapyJourney programmes={programmes} detailBase="/hypnotherapy" />

        <AfterBornAgain kicker="After Hypnotherapy" />

        {family.noteTitle && family.noteBody && (
          <HealingNote title={family.noteTitle} body={family.noteBody} />
        )}

        {/* "What people say" renders null when empty (production) */}
        <TestimonialStrip testimonials={testimonials} />

        <section id="enquire" aria-labelledby="interest-h">
          <InterestForm
            programmeTitle="Hypnotherapy"
            sourcePage="/hypnotherapy"
            dropdown={{ label: "Which level are you interested in?", options: dropdownOptions }}
          />
        </section>

        <SessionsBlock
          sessions={sessions}
          programmeNavLabel={family.navLabel}
          programmeFullName={family.name}
          heading={`Upcoming Hypnotherapy sessions in Hong Kong`}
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
