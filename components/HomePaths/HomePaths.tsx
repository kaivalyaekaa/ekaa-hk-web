import Link from "next/link";
import { isPagePublished } from "@/lib/content";
import styles from "./HomePaths.module.css";

// Home — Two paths.
//
// Phone / tablet (<1,100): rose band, h2 only, then two open tap rows
// (no border, no background, no radius). Each row carries a 54 px
// white medallion, a 23 px Lora title and a 40 px plum arrow disc.
// Phone shows a 1 px hairline between the two rows; tablet puts them
// side by side with a 36 px gap and no hairline.
// Laptop (≥1,100): rose band, centred head (eyebrow, h2, sub-line),
// then two open columns divided by a gold hairline. Each column
// shows the numeral 01/02 in normal flow, kicker, title, lead, three
// chips and the CTA (left solid, right outline). Micro-notice below.

const IconSpiral = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 12c0-1.1.9-2 2-2a3 3 0 0 1 0 6 5 5 0 0 1-5-5 7 7 0 0 1 7-7 9 9 0 0 1 9 9" />
  </svg>
);
const IconHeartLeaf = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21c-4-3-8-6.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 4.5-4 8-8 11z" />
    <path d="M12 7.5V21" />
  </svg>
);
const IconArrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export function HomePaths() {
  const therapistsHref = isPagePublished("therapists") ? "/therapists" : "/contact";

  return (
    <section className={styles.section} aria-labelledby="paths-h">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={styles.eyebrow}>Personal &amp; professional growth</p>
          <h2 id="paths-h" className={styles.heading}>Where would you like to begin?</h2>
          <p className={styles.lead}>
            One path trains and certifies you as a therapist. The other is
            for your own healing. Both start here.
          </p>
        </div>

        {/* Laptop: two open columns. */}
        <div className={styles.cards}>
          <article className={styles.card}>
            <span aria-hidden="true" className={styles.numeral}>01</span>
            <p className={styles.kicker}>Path one · Professional training</p>
            <h3 className={styles.cardTitle}>Become a hypnotherapist</h3>
            <p className={styles.cardLead}>
              Explore the human mind and develop practical therapeutic
              skills through EKAA&rsquo;s clinical hypnotherapy training
              and professional certification programmes in Hong Kong.
            </p>
            <ul className={styles.chips}>
              <li className={styles.chip}>Hypnotherapy · Levels 1&ndash;5</li>
              <li className={styles.chip}>Born Again</li>
              <li className={styles.chip}>TASSO Regression Therapy</li>
            </ul>
            <Link href="/hypnotherapy" className={`btn--p3 ${styles.cardCta}`}>Explore hypnotherapy training →</Link>
          </article>

          <article className={styles.card}>
            <span aria-hidden="true" className={styles.numeral}>02</span>
            <p className={styles.kicker}>Path two · Personal development</p>
            <h3 className={styles.cardTitle}>Understand yourself better</h3>
            <p className={styles.cardLead}>
              Discover how subconscious patterns influence your emotions,
              behaviour and relationships through experiential workshops
              and personal development programmes in Hong Kong.
            </p>
            <ul className={styles.chips}>
              <li className={styles.chip}>DECODE</li>
              <li className={styles.chip}>Workshops</li>
              <li className={styles.chip}>Retreats</li>
            </ul>
            <Link href="/programmes#path-two" className={`btn--p3-out ${styles.cardCta}`}>Explore personal growth →</Link>
          </article>
        </div>

        {/* Laptop-only micro-notice under the two columns. */}
        <div className={styles.footnote}>
          <p>No prior experience in hypnotherapy is required to begin our introductory programmes.</p>
          <p>
            Looking for personal therapeutic support? Connect with an
            EKAA-trained hypnotherapist.{" "}
            <Link href={therapistsHref} className={styles.footnoteLink}>Find a therapist →</Link>
          </p>
        </div>

        {/* Phone / tablet: two open tap rows. */}
        <ul className={styles.rows} aria-label="Two paths">
          <li>
            <Link href="/programmes#path-one" className={styles.row}>
              <span aria-hidden="true" className={`${styles.rowMed} ${styles.rowMedGold}`}><IconSpiral /></span>
              <span className={styles.rowText}>
                <b className={styles.rowTitle}>Become a hypnotherapist</b>
                <span className={styles.rowMeta}>Hypnotherapy L1&ndash;5 · Born Again · TASSO</span>
              </span>
              <span aria-hidden="true" className={styles.arrow}><IconArrow /></span>
            </Link>
          </li>
          <li>
            <Link href="/programmes#path-two" className={styles.row}>
              <span aria-hidden="true" className={`${styles.rowMed} ${styles.rowMedRose}`}><IconHeartLeaf /></span>
              <span className={styles.rowText}>
                <b className={styles.rowTitle}>Understand yourself better</b>
                <span className={styles.rowMeta}>DECODE · Workshops · Retreats</span>
              </span>
              <span aria-hidden="true" className={styles.arrow}><IconArrow /></span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
