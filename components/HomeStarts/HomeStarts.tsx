import Image from "next/image";
import Link from "next/link";
import type { HomeIntent } from "@/lib/types";
import styles from "./HomeStarts.module.css";

type Props = { intents: HomeIntent[] };

// P3 §4.1 section 2 "Where would you like to start?" — restored to the
// circle grid Kaivalya asked for in Part 5 §1.3. Each path gets a round
// medallion with a line-art mark (from DESIGN_ASSETS.md:
// `start-{slug}.png`, 600x600, transparent). Until that PNG lands the
// circle stays empty rather than showing a grey disc (Part 4 §4). The
// path label sits beneath, followed by the short line of copy from
// content/homeIntents.ts.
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
                <Image
                  src={`/assets/media/start-${it.slug}.png`}
                  alt=""
                  width={320}
                  height={320}
                  className={styles.mark}
                  // The image may not exist yet — keep the slot visible as
                  // an empty ring rather than a broken <img>. Next/Image's
                  // `onError` works client-side only; the ring itself is
                  // the visible frame so a missing file just means an
                  // empty circle, not a broken layout.
                />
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
