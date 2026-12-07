import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { TassoHero } from "@/components/TassoHero/TassoHero";
import { TassoJourney } from "@/components/TassoJourney/TassoJourney";
import { Medallion } from "@/components/Medallion/Medallion";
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
import styles from "./page.module.css";

const FAMILY_SLUG = "tasso" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong`,
      description: family.lead,
      alternates: { canonical: "/tasso" },
      openGraph: {
        url: "/tasso",
        title: `${family.name} in Hong Kong | EKAA Hong Kong`,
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

        {/* "After TASSO: Born Again opens to you" (brief P3 §4.3). The tile
           stays compact: one plum medallion, one line, one CTA. No empty
           media box — the medallion is drawn, not an image placeholder. */}
        <section className={styles.after} aria-labelledby="after-h">
          <span className={styles.afterMed}>
            <Medallion variant="plum">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 21v-9" />
                <path d="M12 13.5c0-3.3-2.3-5.5-6.5-5.5 0 3.5 2.3 5.5 6.5 5.5z" />
                <path d="M12 11c0-3.5 2.3-6.5 6.5-6.5 0 4.3-2.3 6.5-6.5 6.5z" />
              </svg>
            </Medallion>
          </span>
          <div className={styles.afterBody}>
            <p className={styles.afterKicker}>After TASSO</p>
            <h2 id="after-h" className={styles.afterTitle}>
              Born Again <span className={styles.afterTitleItalic}>opens to you</span>
            </h2>
            <p className={styles.afterLead}>
              Advanced course in inner child healing. Seven days, open to any
              TASSO or Hypnotherapy graduate.
            </p>
            <Link href="/born-again" className="btn--p3-out">Know more →</Link>
          </div>
        </section>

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
