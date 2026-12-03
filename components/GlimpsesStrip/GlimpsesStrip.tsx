import Image from "next/image";
import type { Glimpse } from "@/lib/types";
import styles from "./GlimpsesStrip.module.css";

type Props = { glimpses: Glimpse[] };

// Hidden until photos exist (brief §3.6). Layout:
//   laptop   — 300 / 600 / 300 photo row, prev/next buttons underneath
//   phone/   — flex-wrap with max-height so only whole photos show
//   tablet
export function GlimpsesStrip({ glimpses }: Props) {
  if (glimpses.length === 0) return null;

  const sorted = [...glimpses].sort((a, b) => a.order - b.order);

  return (
    <section className={styles.wrap} aria-labelledby="glimpses-title">
      <div className={styles.head}>
        <h2 id="glimpses-title" className={styles.title}>Glimpses of EKAA</h2>
        <p className={styles.sub}>
          Moments from our workshops and the people who make them.
        </p>
      </div>

      <div className={styles.row}>
        {sorted.map((g, idx) => (
          <div
            key={g.id}
            className={`${styles.tile} ${idx === 1 ? styles.tileLarge : ""}`}
          >
            <Image src={g.image} alt={g.alt} fill sizes="(min-width:1024px) 600px, 100vw" className={styles.tileImg} />
          </div>
        ))}
      </div>
    </section>
  );
}
