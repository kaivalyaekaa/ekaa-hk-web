import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { DetailBanner } from "@/components/DetailBanner/DetailBanner";
import { ProgrammeInfo } from "@/components/ProgrammeInfo/ProgrammeInfo";
import { ScheduleTable } from "@/components/ScheduleTable/ScheduleTable";
import { EnquiryForm } from "@/components/EnquiryForm/EnquiryForm";
import {
  getFamily,
  getProgramme,
  getProgrammesInFamily,
  getSessionsForProgramme,
} from "@/lib/content";
import styles from "./page.module.css";

const FAMILY_SLUG = "hypnotherapy" as const;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getProgrammesInFamily(FAMILY_SLUG).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProgramme(slug);
  if (!p) return {};
  const url = `/hypnotherapy/${p.slug}`;
  return {
    title: p.seoTitle,
    description: p.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      url,
      title: p.seoTitle,
      description: p.seoDescription,
      images: ["/assets/media/og-image.jpg"],
    },
  };
}

export default async function LevelDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const family = getFamily(FAMILY_SLUG);
  const programme = getProgramme(slug);
  if (!family || !programme || programme.family !== FAMILY_SLUG) notFound();
  const sessions = getSessionsForProgramme(programme.slug);

  const url = `/hypnotherapy/${programme.slug}`;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: family.navLabel, item: "/hypnotherapy" },
      { "@type": "ListItem", position: 3, name: programme.fullName, item: url },
    ],
  };

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: programme.fullName,
    description: programme.description,
    provider: {
      "@type": "Organization",
      name: "EKAA Hong Kong",
      sameAs: process.env.NEXT_PUBLIC_SITE_URL ?? undefined,
    },
    hasCourseInstance: sessions.map((s) => ({
      "@type": "CourseInstance",
      startDate: s.dateStart,
      endDate: s.dateEnd,
      courseMode: s.mode === "on-site" ? "onsite" : "online",
      location: s.venue ?? (s.mode === "virtual" ? "Online" : undefined),
      offers: s.feeHKD
        ? { "@type": "Offer", priceCurrency: "HKD", price: s.feeHKD }
        : undefined,
    })),
  };

  return (
    <>
      <Header />
      <main id="main">
        <DetailBanner
          familyLabel={family.navLabel}
          familyHref="/hypnotherapy"
          levelLabel={programme.shortName}
          title={programme.fullName}
          description={programme.description}
          factChips={programme.factChips}
        />

        <ProgrammeInfo
          learn={programme.learn}
          benefits={programme.benefits}
          curriculum={programme.curriculum}
        />

        <ScheduleTable programme={programme} sessions={sessions} />

        <section id="interest-form" className={styles.formSection}>
          <EnquiryForm
            programmeTitle={programme.shortName}
            programmeSlug={programme.slug}
            sourcePage={url}
          />
        </section>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
    </>
  );
}
