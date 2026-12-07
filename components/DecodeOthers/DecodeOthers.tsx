import Link from "next/link";
import type { Programme } from "@/lib/types";
import styles from "./DecodeOthers.module.css";

// Below the DECODE four-level journey the reference lists the four free
// awareness sessions ("DECODE for …") and then the Masterclass. These are
// not route-connected to the main journey — they're branched offerings a
// visitor can pick up without committing to the levels. Rendered as a
// hairline-separated list rather than cards, per the Part 3 §2 "no boxes"
// rule. Each row deep-links to the detail page the Stage 6 template will
// render.

type Props = {
  awareness: Programme[];
  masterclass?: Programme;
  detailBase: string;
};

export function DecodeOthers({ awareness, masterclass, detailBase }: Props) {
  const anyAwareness = awareness.length > 0;
  const hasMasterclass = Boolean(masterclass);
  if (!anyAwareness && !hasMasterclass) return null;

  return (
    <section
      id="awareness-sessions"
      className={styles.section}
      aria-labelledby="dec-oth-h"
    >
      <div className={styles.head}>
        <p className={styles.eyebrow}>Short, free &amp; standalone</p>
        <h2 id="dec-oth-h" className={styles.title}>
          DECODE for <span className={styles.titleItalic}>everyone</span>
        </h2>
        <p className={styles.lead}>
          Before (or without) a level, take one of the free 2-hour awareness
          sessions. Each one is self-contained and designed for a specific
          audience.
        </p>
      </div>

      {anyAwareness && (
        <ul className={styles.list} aria-label="Free awareness sessions">
          {awareness.map((p, i) => (
            <li
              key={p.slug}
              className={`${styles.row} ${i === 0 ? styles.rowFirst : ""}`}
            >
              <div className={styles.rowBody}>
                <p className={styles.rowKicker}>Free awareness session · 2 hours</p>
                <Link href={`${detailBase}/${p.slug}`} className={styles.rowTitle}>
                  {p.name}
                </Link>
                {p.description && (
                  <p className={styles.rowDesc}>{p.description}</p>
                )}
              </div>
              <Link href={`${detailBase}/${p.slug}`} className={styles.rowLink}>
                Know more →
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hasMasterclass && masterclass && (
        <div className={styles.masterclass}>
          <div>
            <p className={styles.mcKicker}>DECODE Masterclass</p>
            <h3 className={styles.mcTitle}>
              Overview of <span className={styles.titleItalic}>all four levels</span> in one morning
            </h3>
            <p className={styles.mcDesc}>{masterclass.description}</p>
          </div>
          <Link href={`${detailBase}/${masterclass.slug}`} className="btn--p3-out">
            Masterclass details →
          </Link>
        </div>
      )}
    </section>
  );
}
