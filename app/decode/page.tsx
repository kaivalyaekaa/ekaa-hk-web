import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { FamilyBanner } from "@/components/FamilyBanner/FamilyBanner";
import { FamilyLevels } from "@/components/FamilyLevels/FamilyLevels";
import { TestimonialStrip } from "@/components/TestimonialStrip/TestimonialStrip";
import {
  getFamily,
  getProgrammesForFamilyGrid,
  familyTotalDays,
  getTestimonialsForFamily,
} from "@/lib/content";

const FAMILY_SLUG = "decode" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong | EKAA Hong Kong`,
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
  const masterclass = getProgrammesForFamilyGrid(FAMILY_SLUG, "masterclass");
  const totalDays = familyTotalDays(FAMILY_SLUG);
  const testimonials = getTestimonialsForFamily(FAMILY_SLUG);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: family.navLabel, item: "/decode" },
    ],
  };

  return (
    <>
      <Header />
      <main id="main">
        <FamilyBanner
          title={family.headline}
          lead={family.lead}
          facts={[
            { number: String(levels.length), label: "levels", shortLabel: "levels" },
            { number: String(totalDays), label: "days in total", shortLabel: "days" },
            { number: String(awareness.length), label: "free awareness sessions", shortLabel: "awareness" },
          ]}
          keywords={family.keywords}
          primaryHref="#l1"
          primaryLabel="Start with Level 1"
          breadcrumbLabel={family.navLabel}
        />

        <FamilyLevels
          programmes={levels}
          detailBase="/decode"
          sectionTitle="The four levels"
        />

        <FamilyLevels
          programmes={awareness}
          detailBase="/decode"
          sectionTitle="DECODE for…"
          sectionLead="Free awareness sessions for parents, leaders, doctors and yoga practitioners."
        />

        <FamilyLevels
          programmes={masterclass}
          detailBase="/decode"
          sectionTitle="The Masterclass"
          sectionLead="A two-hour overview of the whole DECODE journey."
        />

        <TestimonialStrip testimonials={testimonials} />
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
