import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { LongTextPage, type TocEntry } from "@/components/LongTextPage/LongTextPage";
import { about } from "@/content/about";
import { isPagePublished, siteSettings } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About EKAA — Vision, directors and global affiliations | EKAA Hong Kong",
  description:
    "About EKAA Hong Kong: our vision, mission, the directors behind the institute, and the global affiliations that back our training.",
  alternates: { canonical: "/about" },
  openGraph: {
    url: "/about",
    title: "About EKAA Hong Kong",
    description:
      "Vision, mission, directors and global affiliations behind EKAA's hypnotherapy and conscious-transformation work.",
    images: ["/assets/media/og-image.jpg"],
  },
};

const toc: TocEntry[] = [
  { id: "vision-mission", title: "Vision and Mission" },
  { id: "directors",      title: "Meet Our Directors" },
  { id: "affiliations",   title: "Our Affiliations" },
];

export default function AboutPage() {
  const showFranchiseeTeaser = isPagePublished("franchisees");

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "EKAA Hong Kong",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? undefined,
    email: siteSettings.email,
    sameAs: [siteSettings.socials.fb, siteSettings.socials.ig, siteSettings.socials.in].filter(Boolean),
  };

  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="About EKAA"
          title="About EKAA"
          lead="A world where every person lives with emotional clarity, inner peace, and holistic well-being."
          breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]}
        />
        <LongTextPage toc={toc}>
          {/* Vision + Mission as two cream panels side by side on laptop, stacked on phone */}
          <section id="vision-mission" className={styles.vmSection}>
            <h2 className={styles.visuallyHiddenH2}>Vision and Mission</h2>
            <div className={styles.vmGrid}>
              <div className={styles.vmPanel}>
                <p className={styles.vmLabel}>Vision</p>
                <p className={styles.vmText}>{about.vision}</p>
              </div>
              <div className={styles.vmPanel}>
                <p className={styles.vmLabel}>Mission</p>
                <p className={styles.vmText}>{about.mission}</p>
              </div>
            </div>
          </section>

          {/* Directors */}
          <section id="directors" className={styles.directorsSection}>
            <h2 className={styles.sectionTitle}>Meet Our Directors</h2>
            {about.directors.map((d) => (
              <article key={d.id} className={styles.director}>
                {d.photoBase && (
                  <div className={styles.directorPhoto}>
                    <Image
                      src={`/assets/media/${d.photoBase}-600.jpg`}
                      alt={d.name}
                      width={220}
                      height={260}
                      sizes="(min-width: 1024px) 220px, 160px"
                      className={styles.directorPhotoImg}
                    />
                  </div>
                )}
                <div className={styles.directorBody}>
                  <p className={styles.directorRole}>{d.role}</p>
                  <h3 className={styles.directorName}>{d.name}</h3>
                  {d.paragraphs.map((p, i) => (
                    <p key={i} className={styles.directorBio}>{p}</p>
                  ))}
                </div>
              </article>
            ))}
          </section>

          {/* Franchisee teaser (only when /franchisees is published) */}
          {showFranchiseeTeaser && (
            <aside className={styles.franchiseeTeaser}>
              <p>{about.franchiseeTeaser}</p>
              <Link href="/franchisees" className={styles.franchiseeLink}>
                Explore EKAA Franchisees →
              </Link>
            </aside>
          )}

          {/* Affiliations */}
          <section id="affiliations" className={styles.affSection}>
            <h2 className={styles.sectionTitle}>Our Affiliations</h2>
            <ul className={styles.affGrid}>
              {about.affiliations.map((a) => (
                <li key={a.name} className={styles.affItem}>
                  <h3 className={styles.affName}>{a.name}</h3>
                  <p className={styles.affLine}>{a.firstSentence}</p>
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.affVisit}
                  >
                    Visit website ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </LongTextPage>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
    </>
  );
}
