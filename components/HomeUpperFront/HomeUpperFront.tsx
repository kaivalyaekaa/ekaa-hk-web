import Image from "next/image";
import styles from "./HomeUpperFront.module.css";

// Approved harbour band + headline. On phone/tablet the image is a 2.2:1 strip
// above the words; on laptop the image is absolute behind, with a paper-to-
// transparent left gradient so the text reads over the lighter side.
export function HomeUpperFront() {
  return (
    <section className={styles.hero} aria-labelledby="home-h1">
      <div className={styles.imageWrap}>
        <Image
          src="/assets/media/hk-banner-2000.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.image}
        />
        <div className={styles.overlay} aria-hidden="true" />
      </div>
      <div className={styles.inner}>
        <p className={`eyebrow ${styles.eyebrow}`}>Hong Kong</p>
        <h1 id="home-h1" className={styles.title}>EKAA Hong Kong</h1>
        <p className={styles.lead}>
          Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops, now in Hong Kong.
        </p>
      </div>
    </section>
  );
}
