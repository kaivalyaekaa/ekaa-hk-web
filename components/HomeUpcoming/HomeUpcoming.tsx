import Image from "next/image";
import Link from "next/link";
import type { InsightIssue } from "@/lib/types";
import styles from "./HomeUpcoming.module.css";

// Home — Upcoming & news (v3 wording, 18 Dec 2026).
//
// "Upcoming & news" h2 with a "See all →" on the right → /schedule.
// Two cards below: a lilac register-your-interest card and a white
// INSIGHT magazine card. Laptop and tablet: side by side, equal
// heights. Phone: stacked, full width.
//
// The INSIGHT month label is derived from `insightIssue.title`
// (e.g. "INSIGHT — December 2026" → "December 2026"), not
// hard-coded here, so changing the issue in siteSettings updates
// the sub-label too.

function issueMonthYear(title: string): string {
  const m = title.replace(/^INSIGHT\s*[—-]\s*/i, "").trim();
  return m || title;
}

export function HomeUpcoming({ insightIssue }: { insightIssue?: InsightIssue }) {
  return (
    <section id="upcoming" className={styles.section} aria-labelledby="upcoming-h">
      <div className={styles.head}>
        <h2 id="upcoming-h" className={styles.heading}>Upcoming &amp; news</h2>
        <Link href="/schedule" className={styles.seeAll}>See all →</Link>
      </div>

      <div className={styles.cards}>
        {/* Lilac card — Upcoming programmes · Hong Kong. */}
        <article className={`${styles.card} ${styles.cardLilac}`}>
          <p className={`${styles.label} ${styles.labelLilac}`}>Upcoming programmes · Hong Kong</p>
          <h3 className={styles.cardHeading}>Your next chapter begins here.</h3>
          <p className={styles.cardText}>
            Hong Kong dates for clinical hypnotherapy training, personal
            development workshops and experiential learning programmes
            will be announced here.
          </p>
          <p className={`${styles.cardText} ${styles.cardTextHideOnPhone}`}>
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

        {/* White INSIGHT card. Renders only when a current issue is set
           in siteSettings. */}
        {insightIssue && (
          <article className={`${styles.card} ${styles.cardWhite}`}>
            {insightIssue.coverImage && (
              <div className={styles.coverWrap}>
                <Image
                  src={insightIssue.coverImage}
                  alt={`Cover of ${insightIssue.title}`}
                  width={1000}
                  height={1294}
                  sizes="(min-width: 1100px) 150px, 120px"
                  className={styles.cover}
                />
              </div>
            )}
            <div className={styles.body}>
              <p className={styles.label}>EKAA&rsquo;s monthly magazine</p>
              <h3 className={styles.insightTitle}>INSIGHT</h3>
              <p className={styles.insightTagline}>Understanding the mind. Exploring life.</p>
              <p className={`${styles.cardText} ${styles.cardTextHideOnPhone}`}>
                Discover expert perspectives, clinical hypnotherapy case
                studies and insights into human behaviour, emotional
                well-being and personal growth.
              </p>
              <p className={`${styles.subLabel} ${styles.cardTextHideOnPhone}`}>
                In this issue · {issueMonthYear(insightIssue.title)}
              </p>
              {insightIssue.highlights && insightIssue.highlights.length > 0 && (
                <ul className={`${styles.highlights} ${styles.cardTextHideOnPhone}`}>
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
          </article>
        )}
      </div>
    </section>
  );
}
