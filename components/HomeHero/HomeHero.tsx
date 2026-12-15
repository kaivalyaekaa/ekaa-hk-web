import Image from "next/image";
import Link from "next/link";
import styles from "./HomeHero.module.css";

// Approved 14 Dec 2026 home hero — docs/design/home-laptop.html top section
// and docs/design/home-phone.html hero. Harbour artwork full-width behind
// the paper gradient; eyebrow + h1 + lead + two CTAs. Primary is "Register
// your interest" (anchors to #register — the laptop inline form; the phone
// RegisterSheet intercepts and opens as a bottom sheet instead, step 4).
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
        <p className={styles.eyebrow}>Now extending to Hong Kong</p>
        <h1 id="home-h1" className={styles.title}>
          EKAA <span className={styles.titleItalic}>Hong Kong</span>
        </h1>
        <p className={`${styles.lead} ${styles.leadShort}`}>
          Hypnotherapy, DECODE, TASSO and workshops.
        </p>
        <p className={`${styles.lead} ${styles.leadLong}`}>
          Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential
          workshops, now in Hong Kong.
        </p>
        <div className={styles.actions}>
          <Link href="#register" data-open-register className="btn--p3">
            Register your interest
          </Link>
          <Link href="/programmes" className={`btn--p3-out ${styles.secondaryCta}`}>
            Explore programmes
          </Link>
        </div>
      </div>
    </section>
  );
}
