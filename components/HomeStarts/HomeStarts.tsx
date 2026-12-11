import Image from "next/image";
import Link from "next/link";
import type { HomeIntent } from "@/lib/types";
import styles from "./HomeStarts.module.css";

type Props = { intents: HomeIntent[] };

// "Where would you like to start?" — five paths.
// Phone: compact rows (small 56px disc on the left, label + one line of
// text on the right, hairline between rows). Measured at 390: before =
// 1768px (45% of a 3903px page); target is < 600px and the page around
// 2700px — so the stacked artwork-less circles stop dominating the
// mobile viewport until the start-*.png marks ship.
// Tablet: two-up vertical cards.
// Laptop: single row of five discs with 180px rings — works at width.
export function HomeStarts({ intents }: Props) {
  const usable = intents.filter((i) => Boolean(i.line));
  if (usable.length === 0) return null;
  return (
    <section id="start" className={styles.section} aria-labelledby="starts-h">
      <h2 id="starts-h" className={styles.heading}>Where would you like to start?</h2>
      <ul className={styles.grid}>
        {usable.map((it) => (
          <li key={it.slug} className={styles.item}>
            <Link href={it.href} className={styles.card}>
              <span className={styles.ring} aria-hidden="true">
                {it.mark && (
                  <Image
                    src={it.mark}
                    alt=""
                    width={320}
                    height={320}
                    className={styles.mark}
                  />
                )}
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{it.label}</span>
                <span className={styles.line}>{it.line}</span>
                <span className={styles.arrow} aria-hidden="true">Explore →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
