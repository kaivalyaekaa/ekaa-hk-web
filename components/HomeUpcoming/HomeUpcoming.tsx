import Image from "next/image";
import Link from "next/link";
import type { InsightIssue } from "@/lib/types";
import styles from "./HomeUpcoming.module.css";

// Home — Upcoming & news.
//
// Phone (<700): h2 + "See all →". Upcoming block: a lilac "Hong Kong
// dates to be announced" chip, h3 25 px, then the text link
// "Keep me informed →". Gold hairline divider. INSIGHT row: 96 px
// cover beside "INSIGHT" 30 px, a transparent issue-month chip and
// "Read the latest issue →". Body copy is kept in the DOM but
// hidden by CSS so the page reads like an app.
// Tablet (700-1,099): the two blocks side by side, divided by a
// vertical gold hairline (32 px padding each side).
// Laptop (≥1,100): no cards. Head row h2 44 px + "See all →"; below,
// a 1fr 1fr open grid with 64 px gap — left block (label, h3 38 px,
// two paragraphs, solid "Keep me informed"), right block (cover
// 170 px beside INSIGHT 44 px, tagline, paragraph, "In this issue",
// list, "Read the latest issue →"), with a 240 px rose-tint circle
// behind the right block's top-left corner.
//
// The INSIGHT month label is derived from `insightIssue.title` so
// changing the issue in siteSettings updates everywhere it is used.

function issueMonthYear(title: string): string {
  const m = title.replace(/^INSIGHT\s*[—-]\s*/i, "").trim();
  return m || title;
}

const IconCalendar = () => (
  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flex: "none" }}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

export function HomeUpcoming({ insightIssue }: { insightIssue?: InsightIssue }) {
  return (
    <section id="upcoming" className={styles.section} aria-labelledby="upcoming-h">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="upcoming-h" className={styles.heading}>Upcoming &amp; news</h2>
          <Link href="/schedule" className={styles.seeAll}>See all →</Link>
        </div>

        <div className={styles.cards}>
          {/* Upcoming — Hong Kong. */}
          <article className={styles.cardUpcoming}>
            <span className={`${styles.chip} ${styles.chipUpcoming}`}>
              <IconCalendar /> Hong Kong dates to be announced
            </span>
            <p className={`${styles.label} ${styles.labelLilac}`}>Upcoming programmes · Hong Kong</p>
            <h3 className={styles.cardHeading}>Your next chapter begins here.</h3>
            <p className={styles.cardText}>
              Hong Kong dates for clinical hypnotherapy training, personal
              development workshops and experiential learning programmes
              will be announced here.
            </p>
            <p className={styles.cardText}>
              Register your interest to receive updates on programme dates,
              introductory sessions and enrolment opportunities.
            </p>
            <Link
              href="#register"
              data-open-register
              className={`btn--p3 ${styles.ctaLap}`}
            >
              Keep me informed
            </Link>
            <Link
              href="#register"
              data-open-register
              className={styles.ctaPhone}
            >
              Keep me informed →
            </Link>
          </article>

          {/* INSIGHT — monthly magazine. */}
          {insightIssue && (
            <article className={styles.cardInsight}>
              <div className={styles.insightInner}>
                {insightIssue.coverImage && (
                  <div className={styles.coverWrap}>
                    <Image
                      src={insightIssue.coverImage}
                      alt={`Cover of ${insightIssue.title}`}
                      width={1000}
                      height={1294}
                      sizes="(min-width: 1100px) 170px, 96px"
                      className={styles.cover}
                    />
                  </div>
                )}
                <div className={styles.body}>
                  <p className={styles.label}>EKAA&rsquo;s monthly magazine</p>
                  <h3 className={styles.insightTitle}>INSIGHT</h3>
                  <span className={`${styles.chip} ${styles.chipIssue}`}>
                    {issueMonthYear(insightIssue.title)}
                  </span>
                  <p className={styles.insightTagline}>Understanding the mind. Exploring life.</p>
                  <p className={styles.cardText}>
                    Discover expert perspectives, clinical hypnotherapy case
                    studies and insights into human behaviour, emotional
                    well-being and personal growth.
                  </p>
                  <p className={styles.subLabel}>
                    In this issue · {issueMonthYear(insightIssue.title)}
                  </p>
                  {insightIssue.highlights && insightIssue.highlights.length > 0 && (
                    <ul className={styles.highlights}>
                      {insightIssue.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                  <div className={styles.links}>
                    {insightIssue.url && (
                      <a
                        href={insightIssue.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.linkRead}
                      >
                        Read the latest issue →
                      </a>
                    )}
                    {insightIssue.pastUrl && (
                      <Link href={insightIssue.pastUrl} className={styles.linkPast}>
                        Past issues →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
