import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { TassoHero } from "@/components/TassoHero/TassoHero";
import { TassoJourney } from "@/components/TassoJourney/TassoJourney";
import { AfterBornAgain } from "@/components/AfterBornAgain/AfterBornAgain";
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

const FAMILY_SLUG = "tasso" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong`,
      description: family.lead,
      alternates: { canonical: "/tasso" },
      openGraph: {
        url: "/tasso",
        title: `${family.name} in Hong Kong`,
        description: family.lead,
        images: ["/assets/media/og-image.jpg"],
      },
    }
  : {};

export default function TassoPage() {
  if (!family) notFound();

  const modules = getProgrammesForFamilyGrid(FAMILY_SLUG, "level");
  const testimonials = getTestimonialsForFamily(FAMILY_SLUG);
  const sessions = getUpcomingSessionsByProgrammeSlugs(modules.map(programmeId));

  const dropdownOptions = [
    ...modules.map((p) => ({ value: programmeId(p), label: p.fullName })),
    { value: "", label: "Not sure yet" },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Programmes", item: "/programmes" },
      { "@type": "ListItem", position: 3, name: family.navLabel, item: "/tasso" },
    ],
  };

  return (
    <>
      <Header />
      <main id="main">
        <TassoHero />
        <TassoJourney programmes={modules} detailBase="/tasso" />

        <AfterBornAgain kicker="After TASSO" />

        <TestimonialStrip testimonials={testimonials} />

        <section id="enquire" aria-labelledby="tasso-interest-h">
          <InterestForm
            programmeTitle="TASSO"
            sourcePage="/tasso"
            dropdown={{ label: "Which module are you interested in?", options: dropdownOptions }}
          />
        </section>

        <SessionsBlock
          sessions={sessions}
          programmeNavLabel={family.navLabel}
          programmeFullName={family.name}
          heading="Upcoming TASSO sessions in Hong Kong"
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
