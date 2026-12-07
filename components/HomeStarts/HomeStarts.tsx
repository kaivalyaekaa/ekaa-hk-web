import Link from "next/link";
import type { HomeIntent } from "@/lib/types";
import styles from "./HomeStarts.module.css";

type Props = { intents: HomeIntent[] };

// P3 §4.1 section 2 "Where would you like to start?".
// Part 4 §4 fix: no empty circles. Line-art artwork hasn't shipped, so
// render a text-led row — each line is a full-width hairline-separated
// row with the "I want to..." statement in Lora and the destination
// label in the kicker. If a particular intent has no `line` we hide
// the row entirely rather than leave a dangling kicker (Part 4 §4
// explicit note about TASSO and Family Constellation cards).
export function HomeStarts({ intents }: Props) {
  const usable = intents.filter((i) => Boolean(i.line));
  if (usable.length === 0) return null;
  return (
    <section id="start" className={styles.section} aria-labelledby="starts-h">
      <h2 id="starts-h" className={styles.heading}>Where would you like to start?</h2>
      <ul className={styles.list}>
        {usable.map((it) => (
          <li key={it.slug}>
            <Link href={it.href} className={styles.row}>
              <span className={styles.rowLine}>{it.line}</span>
              <span className={styles.rowKicker}>
                {it.label} <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
