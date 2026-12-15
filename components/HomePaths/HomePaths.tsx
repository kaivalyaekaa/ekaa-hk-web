import Link from "next/link";
import styles from "./HomePaths.module.css";

// Approved 14 Dec 2026 home two-paths section — docs/design/home-laptop.html
// #paths and docs/design/home-phone.html two 72px rows. Cream→rose gradient
// band, a slow-rotating gold mandala behind, a dashed "flow" thread between
// the two cards, two cards with a large faint numeral, 112px ringed
// medallion, kicker, title, lead, chip row, and a CTA.
//
// Phone and tablet collapse to two 72px tap ROWS that link to the
// programme landings. No numerals, no chips, no flow line — the row is
// the medallion + title + a one-line meta + a chevron.

// Line-art icon sources are taken verbatim from the design HTML so the
// stroke weights match the brief without re-tracing them.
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

// 24 outer + 12 inner petals, same shape as components/ui/Mandala, but
// inlined here because the section wants it absolutely positioned +
// specifically sized + 120s rotation (Mandala's wrapper uses 180s).
function GoldMandala() {
  const OUTER = "M0 -62 C 7 -73.9, 7 -85.8, 0 -96 C -7 -85.8, -7 -73.9, 0 -62Z";
  const outer: number[] = [];
  for (let a = 0; a < 360; a += 30) outer.push(a);
  return (
    <svg aria-hidden="true" viewBox="-104 -104 208 208" className={styles.mandala}>
      <g fill="none" stroke="#B8925A" strokeWidth=".5">
        <circle r="100" />
        <circle r="96" strokeDasharray=".6 3.2" />
        <circle r="62" />
        <circle r="36" strokeDasharray="1 2" />
        {outer.map((a) => (
          <path key={a} transform={`rotate(${a})`} d={OUTER} />
        ))}
      </g>
    </svg>
  );
}

export function HomePaths() {
  return (
    <section className={styles.section} aria-labelledby="paths-h">
      <GoldMandala />
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={styles.eyebrow}>Two ways in</p>
          <h2 id="paths-h" className={styles.heading}>Where would you like to begin?</h2>
          <p className={styles.lead}>
            One path trains and certifies you as a therapist. The other is
            for your own healing. Both start here.
          </p>
        </div>

        <div className={styles.cards}>
          <svg aria-hidden="true" viewBox="0 0 1160 60" preserveAspectRatio="none" className={styles.thread}>
            <path d="M80 30 C 300 30, 380 56, 580 30 S 900 4, 1080 30" fill="none" stroke="#C9A878" strokeWidth="2" />
          </svg>

          <article className={`${styles.card} ${styles.cardGold}`}>
            <span aria-hidden="true" className={styles.numeral}>01</span>
            <span aria-hidden="true" className={`${styles.medallion} ${styles.medallionGold}`}><IconSpiral /></span>
            <p className={`${styles.kicker} ${styles.kickerGold}`}>Path one · Certification</p>
            <h3 className={styles.cardTitle}>Become a therapist</h3>
            <p className={styles.cardLead}>
              Train and certify with EKAA&rsquo;s international programmes.
              Start with Integrated Clinical Hypnotherapy.
            </p>
            <ul className={styles.chips}>
              <li className={styles.chip}>Hypnotherapy · Levels 1–5</li>
              <li className={styles.chip}>Born Again</li>
              <li className={styles.chip}>TASSO · Post Graduate Diploma</li>
            </ul>
            <Link href="/hypnotherapy" className="btn--p3">Start with Hypnotherapy →</Link>
          </article>

          <article className={`${styles.card} ${styles.cardRose}`}>
            <span aria-hidden="true" className={`${styles.numeral} ${styles.numeralRose}`}>02</span>
            <span aria-hidden="true" className={`${styles.medallion} ${styles.medallionRose}`}><IconHeartLeaf /></span>
            <p className={styles.kicker}>Path two · Self-healing</p>
            <h3 className={styles.cardTitle}>Heal yourself</h3>
            <p className={styles.cardLead}>
              Learn the science of the subconscious for your own healing.
              No certification, no pressure.
            </p>
            <ul className={styles.chips}>
              <li className={styles.chip}>DECODE</li>
              <li className={styles.chip}>Workshops</li>
              <li className={styles.chip}>Retreats</li>
            </ul>
            <Link href="/decode" className="btn--p3-out">Explore DECODE →</Link>
          </article>
        </div>

        {/* Phone/tablet: two 72px tap rows. Deep-link into /programmes
            path-one / path-two anchors — the phone /programmes page
            (step 3) scrolls to those sections. */}
        <ul className={styles.rows} aria-label="Two paths">
          <li>
            <Link href="/programmes#path-one" className={`${styles.row} ${styles.rowGold}`}>
              <span aria-hidden="true" className={`${styles.rowMed} ${styles.rowMedGold}`}><IconSpiral /></span>
              <span className={styles.rowText}>
                <b className={styles.rowTitle}>Become a therapist</b>
                <span className={styles.rowMeta}>Hypnotherapy L1–5 · Born Again · TASSO</span>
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
                <b className={styles.rowTitle}>Heal yourself</b>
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
