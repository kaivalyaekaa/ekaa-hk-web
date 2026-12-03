import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { FamilyBanner } from "@/components/FamilyBanner/FamilyBanner";
import { FamilyLevels } from "@/components/FamilyLevels/FamilyLevels";
import { HealingNote } from "@/components/HealingNote/HealingNote";
import { TestimonialStrip } from "@/components/TestimonialStrip/TestimonialStrip";
import {
  getFamily,
  getProgrammesForFamilyGrid,
  familyTotalDays,
  getTestimonialsForFamily,
} from "@/lib/content";

const FAMILY_SLUG = "hypnotherapy" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong`,
      description: family.lead,
      alternates: { canonical: "/hypnotherapy" },
      openGraph: {
        url: "/hypnotherapy",
        title: `${family.name} in Hong Kong | EKAA Hong Kong`,
        description: family.lead,
        images: ["/assets/media/og-image.jpg"],
      },
    }
  : {};

export default function HypnotherapyPage() {
  if (!family) notFound();
  // Only kind='level' shows in the family grid — L1 TTP (kind='extra') is
  // reachable by direct URL (/hypnotherapy/level-1-ttp) but not listed here.
  const programmes = getProgrammesForFamilyGrid(FAMILY_SLUG, "level");
  const totalDays = familyTotalDays(FAMILY_SLUG);
  const testimonials = getTestimonialsForFamily(FAMILY_SLUG);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: family.navLabel, item: "/hypnotherapy" },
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
            { number: String(totalDays), label: "days of training", shortLabel: "days" },
            { number: String(programmes.length), label: "levels", shortLabel: "levels" },
            { number: "1", label: "professional certification", shortLabel: "certification" },
          ]}
          keywords={family.keywords}
          primaryHref="#l1"
          primaryLabel="Start with Level 1"
        />

        <FamilyLevels programmes={programmes} detailBase="/hypnotherapy" />

        <HealingNote title={family.noteTitle} body={family.noteBody} />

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
