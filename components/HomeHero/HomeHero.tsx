import Image from "next/image";
import Link from "next/link";
import styles from "./HomeHero.module.css";

// Home hero.
//
// Phone / tablet (<1,100): same 300 / 340 px banner-and-text block as
// before. Only the words inside existing elements are updated.
// Laptop (≥1,100): per docs/design/home-v3-laptop.html — text column
// left, hk-banner cover anchored to the right ~68 % of the hero,
// 76 px h1 (Hong Kong italic plum), Lora tagline under it, lead,
// Keep me informed + Explore programmes buttons, bottom padding
// reserves room for the paths card that overlaps up into it.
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
        <p className={styles.eyebrow}>Clinical hypnotherapy &amp; personal development</p>
        <h1 id="home-h1" className={styles.title}>
          EKAA <span className={styles.titleItalic}>Hong Kong</span>
        </h1>
        <p className={`${styles.lead} ${styles.leadShort}`}>
          The mind is where change begins.
        </p>
        {/* Laptop-only tagline + lead. Tagline is Lora italic plum-deep. */}
        <p className={styles.tagline}>The mind is where change begins.</p>
        <p className={`${styles.lead} ${styles.leadLong}`}>
          An international institute of Integrated Clinical Hypnotherapy,
          bringing professional therapist training, regression therapy
          and personal development workshops to Hong Kong.
        </p>
        <div className={styles.actions}>
          <Link href="#register" data-open-register className="btn--p3">
            Keep me informed
          </Link>
          <Link href="/programmes" className={`btn--p3-out ${styles.secondaryCta}`}>
            Explore programmes
          </Link>
        </div>
      </div>
    </section>
  );
}
