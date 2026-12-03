import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { DetailBanner } from "@/components/DetailBanner/DetailBanner";
import { AccordionSections } from "@/components/AccordionSections/AccordionSections";
import { EnquiryForm } from "@/components/EnquiryForm/EnquiryForm";
import { workshops } from "@/content/workshops";
import { getSessionsForProgramme } from "@/lib/content";
import styles from "./page.module.css";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return workshops.filter((w) => w.published).map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const w = workshops.find((x) => x.slug === slug && x.published);
  if (!w) return {};
  const url = `/workshops/${w.slug}`;
  return {
    title: w.seoTitle,
    description: w.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      url,
      title: w.seoTitle,
      description: w.seoDescription,
      images: ["/assets/media/og-image.jpg"],
    },
  };
}

export default async function WorkshopDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const w = workshops.find((x) => x.slug === slug && x.published);
  if (!w) notFound();
  // Workshops share the sessions store with programmes; empty today, the
  // detail page therefore shows the calm "Dates will be announced…" line.
  const sessions = getSessionsForProgramme(w.slug);

  const chips: string[] = [];
  if (w.durationLabel) chips.push(w.durationLabel);
  if (w.format && w.format !== w.durationLabel) chips.push(w.format);
  if (w.prerequisiteChip) chips.push(w.prerequisiteChip);

  const url = `/workshops/${w.slug}`;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Workshops", item: "/workshops" },
      { "@type": "ListItem", position: 3, name: w.name, item: url },
    ],
  };
  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: w.name,
    description: w.intro,
    provider: { "@type": "Organization", name: "EKAA Hong Kong" },
  };

  return (
    <>
      <Header />
      <main id="main">
        <DetailBanner
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Workshops", href: "/workshops" },
            { label: w.name },
          ]}
          title={w.name}
          description={w.intro}
          factChips={chips}
        />

        <AccordionSections sections={w.sections} />

        <section className={styles.schedule} aria-labelledby="schedule-title">
          <h2 id="schedule-title" className={styles.scheduleTitle}>
            Upcoming {w.name} sessions in Hong Kong
          </h2>
          {sessions.length === 0 ? (
            <p className={styles.scheduleEmpty}>
              Dates for Hong Kong will be announced soon — leave your details below.
            </p>
          ) : (
            <ul className={styles.sessionList}>
              {sessions.map((s) => (
                <li key={s.id}>
                  {s.dateStart} → {s.dateEnd}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="interest-form" className={styles.formSection}>
          <EnquiryForm programmeTitle={w.name} programmeSlug={w.slug} sourcePage={url} />
        </section>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }} />
    </>
  );
}
