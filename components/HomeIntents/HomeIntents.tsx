import Link from "next/link";
import type { HomeIntent } from "@/lib/types";
import styles from "./HomeIntents.module.css";

function ArrowRight({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function tintClass(tint: HomeIntent["tint"]): string {
  if (tint === "rose") return styles.tintRose;
  if (tint === "plum") return styles.tintPlum;
  if (tint === "cream") return styles.tintCream;
  return styles.tintLilac;
}

export function HomeIntents({ intents }: { intents: HomeIntent[] }) {
  const sorted = [...intents].sort((a, b) => a.order - b.order);
  return (
    <section id="start" className={styles.wrap} aria-labelledby="start-title">
      <h2 id="start-title" className={styles.title}>Where would you like to start?</h2>
      <p className={styles.sub}>Choose the line that sounds most like you.</p>

      <div className={styles.grid}>
        {sorted.map((intent) => (
          <Link
            key={intent.slug}
            href={intent.href}
            className={`${styles.tile}${intent.line ? "" : ` ${styles.tileLabelOnly}`}`}
          >
            <span className={`${styles.disc} ${tintClass(intent.tint)}`} aria-hidden="true">
              <span className={styles.discInner} />
            </span>
            <span className={styles.text}>
              {intent.line && <span className={styles.line}>{intent.line}</span>}
              <span className={styles.label}>
                {intent.label}
                <ArrowRight />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
