import Link from "next/link";
import { isPagePublished } from "@/lib/content";
import styles from "./HomePaths.module.css";

// Home — Two paths.
//
// Phone / tablet (<1,100): the existing two 72 px tap rows are kept
// exactly as they were; only the title wording inside each row
// changes to match the laptop card titles.
// Laptop (≥1,100): rebuilt per docs/design/home-v3-laptop.html —
// one white card with a gold hairline, 28 px radius and soft shadow,
// pulled up -96 px so it sits over the bottom of the hero. A centred
// head above two cards side by side (gold-tint + rose-tint, big
// faint numeral top-right, 64 px white medallion, kicker, title,
// description, three chips, a solid plum CTA). Below the two cards,
// a centred micro-notice: "No prior experience …" and a
// "Looking for personal therapeutic support? … Find a therapist →".

const IconSpiral = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6E2D79" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <path d="M12 12c0-1.1.9-2 2-2a3 3 0 0 1 0 6 5 5 0 0 1-5-5 7 7 0 0 1 7-7 9 9 0 0 1 9 9" />
  </svg>
);
const IconHeartLeaf = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#A84B45" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21c-4-3-8-6.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 4.5-4 8-8 11z" />
    <path d="M12 7.5V21" />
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

        <div className={styles.cards}>
          <article className={`${styles.card} ${styles.cardGold}`}>
            <span aria-hidden="true" className={styles.numeral}>01</span>
            <span aria-hidden="true" className={`${styles.medallion} ${styles.medallionGold}`}><IconSpiral /></span>
            <p className={`${styles.kicker} ${styles.kickerGold}`}>Path one · Professional training</p>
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

          <article className={`${styles.card} ${styles.cardRose}`}>
            <span aria-hidden="true" className={`${styles.numeral} ${styles.numeralRose}`}>02</span>
            <span aria-hidden="true" className={`${styles.medallion} ${styles.medallionRose}`}><IconHeartLeaf /></span>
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

        {/* Laptop-only micro-notice under the two cards. */}
        <div className={styles.footnote}>
          <p>No prior experience in hypnotherapy is required to begin our introductory programmes.</p>
          <p>
            Looking for personal therapeutic support? Connect with an
            EKAA-trained hypnotherapist.{" "}
            <Link href={therapistsHref} className={styles.footnoteLink}>Find a therapist →</Link>
          </p>
        </div>

        {/* Phone / tablet: the two 72 px tap rows are untouched; only
            the row titles change to match the laptop card titles. */}
        <ul className={styles.rows} aria-label="Two paths">
          <li>
            <Link href="/programmes#path-one" className={`${styles.row} ${styles.rowGold}`}>
              <span aria-hidden="true" className={`${styles.rowMed} ${styles.rowMedGold}`}><IconSpiral /></span>
              <span className={styles.rowText}>
                <b className={styles.rowTitle}>Become a hypnotherapist</b>
                <span className={styles.rowMeta}>Hypnotherapy L1&ndash;5 · Born Again · TASSO</span>
              </span>
              <span aria-hidden="true" className={styles.chevron}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
              </span>
            </Link>
          </li>
          <li>
            <Link href="/programmes#path-two" className={`${styles.row} ${styles.rowRose}`}>
              <span aria-hidden="true" className={`${styles.rowMed} ${styles.rowMedRose}`}><IconHeartLeaf /></span>
              <span className={styles.rowText}>
                <b className={styles.rowTitle}>Understand yourself better</b>
                <span className={styles.rowMeta}>DECODE · Workshops · Retreats</span>
              </span>
              <span aria-hidden="true" className={styles.chevron}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
