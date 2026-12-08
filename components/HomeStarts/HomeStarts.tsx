import Image from "next/image";
import Link from "next/link";
import type { HomeIntent } from "@/lib/types";
import styles from "./HomeStarts.module.css";

type Props = { intents: HomeIntent[] };

// P3 §4.1 section 2 "Where would you like to start?" — restored to the
// circle grid Kaivalya asked for in Part 5 §1.3. Each path gets a round
// medallion with an optional line-art mark (from DESIGN_ASSETS.md:
// `start-{slug}.png`, 600x600, transparent).
//
// The <Image> only renders when the intent carries a `mark` path —
// otherwise the ring stays empty rather than firing Next's image
// optimizer at a missing file and surfacing the browser's broken-image
// icon. Part 4 §4 rule.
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
              <span className={styles.label}>{it.label}</span>
              <span className={styles.line}>{it.line}</span>
              <span className={styles.arrow} aria-hidden="true">Explore →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
