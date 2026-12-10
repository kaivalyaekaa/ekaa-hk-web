import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { StatsStrip } from "@/components/StatsStrip/StatsStrip";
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

// Part 4 §E: every director rendered identically (same heading level, same
// layout, same spacing). Yuvraj's existing yuvraj-kapadia photo is not
// surfaced here until Abhishek + Priya portraits ship — see docs/
// PART4_QUESTIONS.md Q2. Unequal treatment is not acceptable.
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
        <section className={styles.hero} aria-labelledby="about-h1">
          <p className="eyebrow-p3">About EKAA</p>
          <h1 id="about-h1" className={styles.title}>About <span className={styles.titleItalic}>EKAA</span></h1>
          {/* Hero lead removed — it was the vision sentence verbatim, and
             the Vision block below printed the same sentence a second
             time. "Who we are" opens the page instead. */}
        </section>

        {about.whoWeAre.length > 0 && (
          <section id="who-we-are" className={styles.wwaSection} aria-labelledby="wwa-h">
            <div className={styles.sectionHead}>
              <p className="eyebrow-p3">About the institute</p>
              <h2 id="wwa-h" className={styles.sectionTitle}>Who we <span className={styles.titleItalic}>are</span></h2>
            </div>
            <div className={styles.wwaBody}>
              {about.whoWeAre.map((p, i) => (
                <p key={i} className={styles.wwaPara}>{p}</p>
              ))}
            </div>
          </section>
        )}

        <section id="vision-mission" className={styles.vmSection} aria-labelledby="vm-h">
          <h2 id="vm-h" className="sr-only">Vision and Mission</h2>
          <div className={styles.vmGrid}>
            <div className={styles.vmBlock}>
              <p className={styles.vmLabel}>Vision</p>
              <p className={styles.vmText}>{about.vision}</p>
            </div>
            <div className={styles.vmBlock}>
              <p className={styles.vmLabel}>Mission</p>
              <p className={styles.vmText}>{about.mission}</p>
            </div>
          </div>
        </section>

        {about.presence && (
          <section id="presence" className={styles.presenceSection} aria-labelledby="pres-h">
            <div className={styles.sectionHead}>
              <p className="eyebrow-p3">Reach</p>
              <h2 id="pres-h" className={styles.sectionTitle}>Our <span className={styles.titleItalic}>presence</span></h2>
            </div>
            <StatsStrip stats={siteSettings.stats} animate={false} />
            <p className={styles.presenceLine}>{about.presence}</p>
          </section>
        )}

        <section id="directors" className={styles.directorsSection} aria-labelledby="dir-h">
          <div className={styles.sectionHead}>
            <p className="eyebrow-p3">Leadership</p>
            <h2 id="dir-h" className={styles.sectionTitle}>Meet our <span className={styles.titleItalic}>directors</span></h2>
          </div>
          <div className={styles.directorsGrid}>
            {about.directors.map((d) => (
              <article key={d.id} className={styles.director}>
                <p className={styles.directorRole}>{d.role}</p>
                <h3 className={styles.directorName}>{d.name}</h3>
                {d.paragraphs.map((p, i) => (
                  <p key={i} className={styles.directorBio}>{p}</p>
                ))}
              </article>
            ))}
          </div>
        </section>

        {showFranchiseeTeaser && (
          <aside className={styles.franchiseeTeaser}>
            <p>{about.franchiseeTeaser}</p>
            <Link href="/franchisees" className={styles.franchiseeLink}>
              Explore EKAA Franchisees →
            </Link>
          </aside>
        )}

        <section id="affiliations" className={styles.affSection} aria-labelledby="aff-h">
          <div className={styles.sectionHead}>
            <p className="eyebrow-p3">In good company</p>
            <h2 id="aff-h" className={styles.sectionTitle}>Our <span className={styles.titleItalic}>affiliations</span></h2>
          </div>
          <ul className={styles.affList}>
            {about.affiliations.map((a) => (
              <li key={a.name} className={styles.affItem}>
                {a.logo && (
                  <div className={styles.affLogoWrap}>
                    <Image
                      src={`/assets/media/${a.logo}.png`}
                      alt={a.name}
                      width={160}
                      height={160}
                      sizes="(min-width: 700px) 120px, 100px"
                      className={styles.affLogo}
                    />
                  </div>
                )}
                <div className={styles.affBody}>
                  <h3 className={styles.affName}>{a.name}</h3>
                  <p className={styles.affLine}>{a.firstSentence}</p>
                </div>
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

        <section className={styles.cta}>
          <Link href="/programmes" className="btn--p3">Our programmes</Link>
          <Link href="/contact" className="btn--p3-out">Contact us</Link>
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
