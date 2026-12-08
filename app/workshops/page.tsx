import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { WorkshopsHero } from "@/components/WorkshopsHero/WorkshopsHero";
import { WorkshopsShelf } from "@/components/WorkshopsShelf/WorkshopsShelf";
import { TestimonialStrip } from "@/components/TestimonialStrip/TestimonialStrip";
import { SessionsBlock } from "@/components/SessionsBlock/SessionsBlock";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import { workshops } from "@/content/workshops";
import { getUpcomingSessionsByProgrammeSlugs } from "@/lib/sessions";
import { getTestimonialsForHome } from "@/lib/content";

export const metadata: Metadata = {
  title: "Workshops & retreats | EKAA Hong Kong",
  description: "Immersive experiences to explore, release and realign.",
  alternates: { canonical: "/workshops" },
  openGraph: {
    url: "/workshops",
    title: "Workshops & retreats | EKAA Hong Kong",
    description: "Immersive experiences to explore, release and realign.",
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function WorkshopsPage() {
  const published = workshops.filter((w) => w.published).sort((a, b) => a.order - b.order);

  // Workshops' composite id is `workshops/<slug>` (see
  // content/sessions.sample.ts). Pull sessions for any published workshop so
  // the family-level block below lists everything scheduled.
  const sessions = getUpcomingSessionsByProgrammeSlugs(
    published.map((w) => `workshops/${w.slug}`)
  );

  // Dropdown for the interest form lists every published workshop + a
  // "Not sure yet" sentinel. Values use composite ids so the enquiry
  // handler can tell "Family Constellation" apart from "Fractals".
  const dropdownOptions = [
    ...published.map((w) => ({ value: `workshops/${w.slug}`, label: w.name })),
    { value: "", label: "Not sure yet" },
  ];

  // "What people say" — if any testimonials eventually tag themselves to a
  // workshop they surface here via the shared home-level feed (none today,
  // so the strip renders null).
  const testimonials = getTestimonialsForHome();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Programmes", item: "/programmes" },
      { "@type": "ListItem", position: 3, name: "Workshops", item: "/workshops" },
    ],
  };

  return (
    <>
      <Header />
      <main id="main">
        <WorkshopsHero />
        <WorkshopsShelf workshops={published} />

        <TestimonialStrip testimonials={testimonials} />

        <section id="enquire" aria-labelledby="wksh-interest-h">
          <InterestForm
            programmeTitle="Workshops"
            sourcePage="/workshops"
            dropdown={{ label: "Which workshop are you interested in?", options: dropdownOptions }}
          />
        </section>

        <SessionsBlock
          sessions={sessions}
          programmeNavLabel="Workshops"
          programmeFullName="Workshops & retreats"
          heading="Upcoming workshop dates in Hong Kong"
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
