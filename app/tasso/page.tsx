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

const FAMILY_SLUG = "tasso" as const;
const family = getFamily(FAMILY_SLUG);

export const metadata: Metadata = family
  ? {
      title: `${family.name} in Hong Kong | EKAA Hong Kong`,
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
  const totalDays = familyTotalDays(FAMILY_SLUG);
  const testimonials = getTestimonialsForFamily(FAMILY_SLUG);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: family.navLabel, item: "/tasso" },
    ],
  };

  // Diploma name held back per Part 2 §A2 (EKAA to confirm). Facts row shows
  // modules + days only until that confirmation lands in CONTENT_NEEDED.md.
  return (
    <>
      <Header />
      <main id="main">
        <FamilyBanner
          title={family.headline}
          lead={family.lead}
          facts={[
            { number: String(modules.length), label: "modules", shortLabel: "modules" },
            { number: String(totalDays), label: "days of training", shortLabel: "days" },
          ]}
          keywords={family.keywords}
          primaryHref="#l1"
          primaryLabel="Start with Module 1"
          breadcrumbLabel={family.navLabel}
        />

        <FamilyLevels programmes={modules} detailBase="/tasso" />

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
