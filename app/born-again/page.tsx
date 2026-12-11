import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { ProgrammeDetailBody } from "@/components/ProgrammeDetailBody/ProgrammeDetailBody";
import { getProgramme, getSessionsForProgramme, stripSiteSuffix } from "@/lib/content";
import { programmeId } from "@/lib/programmes";

const SLUG = "born-again";
const FAMILY_SLUG = "born-again" as const;

const programme = getProgramme(SLUG, FAMILY_SLUG);

export const metadata: Metadata = programme
  ? {
      title: stripSiteSuffix(programme.seoTitle),
      description: programme.seoDescription,
      alternates: { canonical: "/born-again" },
      openGraph: {
        url: "/born-again",
        title: stripSiteSuffix(programme.seoTitle),
        description: programme.seoDescription,
        images: ["/assets/media/og-image.jpg"],
      },
    }
  : {};

export default function BornAgainPage() {
  const p = getProgramme(SLUG, FAMILY_SLUG);
  if (!p) notFound();
  const sessions = getSessionsForProgramme(programmeId(p));

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Born Again", item: "/born-again" },
    ],
  };

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: p.fullName,
    description: p.description,
    provider: { "@type": "Organization", name: "EKAA Hong Kong" },
    hasCourseInstance: sessions.map((s) => ({
      "@type": "CourseInstance",
      startDate: s.dateStart,
      endDate: s.dateEnd,
      courseMode: s.mode === "on-site" ? "onsite" : "online",
      location: s.venue ?? (s.mode === "virtual" ? "Online" : undefined),
      offers: s.feeHKD ? { "@type": "Offer", priceCurrency: "HKD", price: s.feeHKD } : undefined,
    })),
  };

  return (
    <>
      <Header />
      <main id="main">
        <ProgrammeDetailBody
          programme={p}
          sourcePage="/born-again"
          sessions={sessions}
          programmeNavLabel="Born Again"
          /* Part 5 §3.1: breadcrumb removed on the Born Again landing.
             BreadcrumbList JSON-LD below stays — Google still needs
             the structured trail even when the visible crumb is gone. */
          breadcrumb={[]}
          /* §9: h1 is just "Born Again"; the full course name lives
             as an italic subtitle underneath so the longer phrase
             still appears in the hero without dominating it. */
          titleOverride="Born Again"
          subtitle={p.fullName}
        />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }} />
    </>
  );
}
