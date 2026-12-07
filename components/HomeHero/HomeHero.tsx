import Image from "next/image";
import Link from "next/link";
import styles from "./HomeHero.module.css";

// Home hero (P3 §4.1 section 1). Harbour artwork full-width behind a paper
// gradient on the left, eyebrow + h1 + lead + two CTAs over the paper side.
// Phone layout stacks: banner strip first, then the text column below.
export function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="home-h1">
      <Image
        src="/assets/media/hk-banner-2000.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className={styles.banner}
      />
      <div className={styles.overlay} aria-hidden="true" />
      <div className={styles.bottomFade} aria-hidden="true" />

      <div className={styles.inner}>
        <p className={styles.eyebrow}>Hong Kong</p>
        <h1 id="home-h1" className={styles.title}>
          EKAA <span className={styles.titleItalic}>Hong Kong</span>
        </h1>
        <p className={styles.lead}>
          Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential
          workshops, now in Hong Kong.
        </p>
        <div className={styles.actions}>
          <Link href="/programmes" className="btn--p3">Explore programmes</Link>
          <Link href="/schedule" className="btn--p3-out">Schedule</Link>
        </div>
      </div>
    </section>
  );
}
