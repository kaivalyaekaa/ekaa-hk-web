import Image from "next/image";
import Link from "next/link";
import styles from "./HomeHero.module.css";

// Home hero.
//
// Phone / tablet (<1,100): the banner lives in its own art wrapper so
// the h1/tagline/CTA flow under it. The art shrinks on short screens
// (svh) so the full-width "Keep me informed" button sits above the
// fixed bottom tab bar on iPhone Duo (closed 382×580, open 951×585),
// iPhone SE and small Androids on first load.
// Laptop (≥1,100): unchanged — the art wrapper is absolutely positioned
// so it fills the hero and the text column sits over the left ~30 %.
// Bottom padding on laptop is now just air above the rose band (the
// paths section no longer pulls up over the hero).
export function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="home-h1">
      <div className={styles.art}>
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
      </div>

      <div className={styles.inner}>
        <p className={styles.eyebrow}>Clinical hypnotherapy &amp; personal development</p>
        <h1 id="home-h1" className={styles.title}>
          EKAA <span className={styles.titleItalic}>Hong Kong</span>
        </h1>
        <p className={styles.tagline}>The mind is where change begins.</p>
        <p className={`${styles.lead} ${styles.leadLong}`}>
          An international institute of Integrated Clinical Hypnotherapy,
          bringing professional therapist training, regression therapy
          and personal development workshops to Hong Kong.
        </p>
        <div className={styles.actions}>
          <Link href="#register" data-open-register className={`btn--p3 ${styles.primaryCta}`}>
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
