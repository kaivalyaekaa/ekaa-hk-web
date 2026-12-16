import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { StatsStrip } from "@/components/StatsStrip/StatsStrip";
import { AboutStory } from "@/components/AboutStory/AboutStory";
import { AboutDirectors } from "@/components/AboutDirectors/AboutDirectors";
import { about } from "@/content/about";
import { siteSettings } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About EKAA — Vision, directors and global affiliations",
  description:
    "About EKAA Hong Kong: our vision, mission, the directors behind the institute, and the global affiliations that back our training.",
  alternates: { canonical: "/about" },
  openGraph: {
    url: "/about",
    title: "About EKAA",
    description:
      "Vision, mission, directors and global affiliations behind EKAA's hypnotherapy and conscious-transformation work.",
    images: ["/assets/media/og-image.jpg"],
  },
};

// Approved design 15 Dec 2026 — docs/design/about-laptop.html and
// docs/design/about-phone.html. Tablet (768-1,099) uses the phone layout
// inside a 720px centred column. All copy comes from content/about.ts
// unchanged; the component maps paragraphs 1-4 into: hero lead, quote card,
// two "Our story" paragraphs behind a tap-to-open on phone / inline on
// laptop, and the presence sentence under the body.
export default function AboutPage() {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "EKAA Hong Kong",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? undefined,
    email: siteSettings.email,
    sameAs: [siteSettings.socials.fb, siteSettings.socials.ig, siteSettings.socials.in].filter(Boolean),
  };

  const [p1, p2, p3, p4] = about.whoWeAre;

  return (
    <>
      <Header />
      <main id="main" className={styles.page}>
        {/* Hero — banner behind, gradient scrim, eyebrow + h1. */}
        <section className={styles.hero} aria-labelledby="about-h1">
          <Image
            src="/assets/media/hk-banner-1000.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1100px) 100vw, 100vw"
            className={styles.heroImg}
          />
          <div aria-hidden="true" className={styles.heroScrim} />
          <div className={styles.heroInner}>
            <p className={`eyebrow-p3 ${styles.heroEyebrow}`}>About EKAA</p>
            <h1 id="about-h1" className={styles.heroH1}>
              An institute of Integrated Clinical <em className={styles.heroItalic}>Hypnotherapy</em>
            </h1>
          </div>
        </section>

        {/* Who we are — text col + quote card (laptop); lead + quote + toggle (phone). */}
        <section className={styles.wwaSection} aria-labelledby="wwa-h">
          <div className={styles.sectionHead}>
            <p className="eyebrow-p3">Who we are</p>
            <h2 id="wwa-h" className={styles.sectionH2}>Previously CHII. Shaped by three directors.</h2>
          </div>
          <AboutStory
            lead={p1}
            storyA={p2}
            quote={p3}
            storyB={p4}
            presence={about.presence}
          />
        </section>

        {/* Vision + Mission — two tinted cards with a round icon. */}
        <section className={styles.vmSection} aria-labelledby="vm-h">
          <h2 id="vm-h" className="sr-only">Vision and Mission</h2>
          <div className={styles.vmGrid}>
            <article className={`${styles.vmCard} ${styles.vmCardV}`}>
              <span aria-hidden="true" className={`${styles.vmIcon} ${styles.vmIconV}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </span>
              <div className={styles.vmBody}>
                <p className="eyebrow-p3">Vision</p>
                <p className={styles.vmText}>{about.vision}</p>
              </div>
            </article>
            <article className={`${styles.vmCard} ${styles.vmCardM}`}>
              <span aria-hidden="true" className={`${styles.vmIcon} ${styles.vmIconM}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1.5" />
                </svg>
              </span>
              <div className={styles.vmBody}>
                <p className="eyebrow-p3">Mission</p>
                <p className={styles.vmText}>{about.mission}</p>
              </div>
            </article>
          </div>
        </section>

        {/* Six-number band — reuses the existing StatsStrip component. */}
        <section className={styles.statsSection} aria-label="EKAA by the numbers">
          <StatsStrip stats={siteSettings.stats} />
        </section>

        {/* Directors — client component with "Full bio" dialog. */}
        <AboutDirectors directors={about.directors} />

        {/* Affiliations — 7-logo grid (4x2 on phone with an 'All 7 →' marker). */}
        <section className={styles.affSection} aria-labelledby="aff-h">
          <div className={styles.sectionHead}>
            <p className="eyebrow-p3">Our affiliations</p>
            <h2 id="aff-h" className={styles.sectionH2}>Recognised by international bodies.</h2>
          </div>
          <ul className={styles.affList}>
            {about.affiliations.map((a) => (
              <li key={a.name} className={styles.affItem}>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.affLink}
                  aria-label={a.name}
                >
                  {a.logo && (
                    <Image
                      src={`/assets/media/${a.logo}.png`}
                      alt=""
                      width={160}
                      height={160}
                      sizes="120px"
                      className={styles.affLogo}
                    />
                  )}
                  <span className={styles.affName}>{a.name}</span>
                </a>
              </li>
            ))}
            <li aria-hidden="true" className={styles.affAll}>All 7 <span className={styles.affAllArrow}>→</span></li>
          </ul>
        </section>

        {/* Close — "Bring EKAA's work to Hong Kong with us." + single CTA. */}
        <section className={styles.ctaSection}>
          <h2 className={styles.ctaH2}>Bring EKAA&rsquo;s work to Hong Kong with us.</h2>
          <p className={styles.ctaLead}>
            Register your interest and we will write to you as soon as the next Hong Kong programme is announced.
          </p>
          <Link href="/#register" data-open-register className={`btn--p3 ${styles.ctaBtn}`}>
            Register your interest
          </Link>
        </section>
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
