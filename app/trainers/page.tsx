import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { trainers } from "@/content/trainers";
import type { Trainer } from "@/lib/types";
import styles from "./page.module.css";

// Pattern copied from ekaaindia.com/ekaa-trainer — gold-accent section
// header, circular portrait card with a verified tick badge, LEVEL
// row, full-width action pill — translated into the HK design tokens.
//
// Omitted from the source pattern:
//   - Phone row: Yuvraj's listed number is +91; Indian numbers do not
//     carry to the HK site (Part 4 §1). No HK number exists yet. The
//     row is dropped entirely rather than rendered empty.
//   - Search / Sort By / Reset Filters toolbar: that exists because
//     ekaaindia has six pages of trainers; the HK site has one. The
//     toolbar renders only at 6+ entries (threshold at the top of
//     the file) — same empty-slot rule applied everywhere else.
//   - Green tick + green "VERIFIED TRAINER" pill: off-palette. The
//     tick uses --gold-deep; the pill uses plum text on --tint-plum.

const TOOLBAR_THRESHOLD = 6;

// `robots: noindex` matches the other unapproved / empty-directory
// pages (/therapists, /franchisees, /blog, /books). Without it a search
// engine can still index the page; "unpublished" would only mean the
// internal nav drops the link.
export const metadata: Metadata = {
  title: "Trainers — EKAA Hong Kong",
  description: "EKAA-certified trainers teaching in Hong Kong.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/trainers" },
};

export default function TrainersPage() {
  const hk = trainers.filter((t) => t.teachesInHK);
  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Directory"
          title="Trainers"
          lead="EKAA-certified trainers teaching in Hong Kong."
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Trainers" }]}
        />

        {hk.length === 0 ? (
          <EmptyPageNotice
            message="Our Hong Kong trainers directory is being prepared. Reach out and we'll connect you with a trainer who matches your level and goals."
          />
        ) : (
          <section className={styles.section} aria-labelledby="trainer-list-h">
            <header className={styles.sectionHead}>
              <span aria-hidden="true" className={styles.sectionBar} />
              <div className={styles.sectionHeadText}>
                <h2 id="trainer-list-h" className={styles.sectionTitle}>
                  Our <span className={styles.sectionTitleItalic}>trainer members</span>
                </h2>
                <p className={styles.sectionSub}>
                  {hk.length === 1
                    ? "1 Master Trainer certified for Hong Kong."
                    : `${hk.length} trainers teaching in Hong Kong.`}
                </p>
              </div>
            </header>

            {/* Toolbar reserved for 6+ trainers. Omitted today — a single
                card does not need search, sort or filters. */}
            {hk.length >= TOOLBAR_THRESHOLD && (
              <div className={styles.toolbar} role="search">
                {/* Intentionally empty — this is the slot. Build the
                    real search / sort UI the first time the trainers
                    list crosses TOOLBAR_THRESHOLD. */}
              </div>
            )}

            {hk.length === 1 ? (
              <div className={styles.single}>
                <TrainerCard trainer={hk[0]} />
              </div>
            ) : (
              <ul className={styles.grid} aria-label="Trainers">
                {hk.map((t) => (
                  <li key={t.id}>
                    <TrainerCard trainer={t} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}

function TrainerCard({ trainer }: { trainer: Trainer }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        {trainer.photo && (
          <div className={styles.portrait}>
            <Image
              src={`/assets/media/${trainer.photo}-900.jpg`}
              alt=""
              fill
              sizes="160px"
              className={styles.portraitImg}
            />
            {/* Verified tick badge — overlaps lower-right of the circle.
                Gold, not green (off-palette). */}
            <span aria-hidden="true" className={styles.verifiedBadge}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 5 5L20 7" />
              </svg>
            </span>
          </div>
        )}
        <div className={styles.cardHead}>
          <h3 className={styles.cardName}>{trainer.name}</h3>
          {trainer.subtitle && (
            <p className={styles.cardSubtitle}>{trainer.subtitle}</p>
          )}
          <span className={styles.verifiedPill}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12 5 5L20 7" />
            </svg>
            Verified trainer
          </span>
        </div>
      </div>

      <dl className={styles.details}>
        {trainer.levels.length > 0 && (
          <div className={styles.detailRow}>
            <span aria-hidden="true" className={styles.detailIcon}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m22 10-10 5L2 10l10-5 10 5z" />
                <path d="M6 12v5c3 2 9 2 12 0v-5" />
              </svg>
            </span>
            <div>
              <dt className={styles.detailLabel}>Level</dt>
              <dd className={styles.detailValue}>
                {trainer.levels.join(" · ")}
              </dd>
            </div>
          </div>
        )}

        {/* Phone row intentionally omitted — see file-head note. */}
      </dl>

      <p className={styles.bioLine}>
        Read the full biography on{" "}
        <Link href="/about" className={styles.bioLink}>About EKAA →</Link>
      </p>

      <Link href="/contact" className={`btn--p3 ${styles.action}`}>
        Enquire about training
      </Link>
    </article>
  );
}
