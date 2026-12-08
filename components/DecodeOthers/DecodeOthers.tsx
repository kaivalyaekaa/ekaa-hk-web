import Link from "next/link";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import type { Programme } from "@/lib/types";
import { programmeId } from "@/lib/programmes";
import styles from "./DecodeOthers.module.css";

// "DECODE for everyone" — the free masterclasses a visitor can attend
// before (or without) committing to a DECODE level. Part 5 §5 rewrite:
// - Removed the "SHORT, FREE & STANDALONE" caps eyebrow.
// - Copy now says "free masterclasses" plainly, not "awareness sessions".
//   The internal `kind='awareness'` stays — these are still 2-hour free
//   sessions in the data model; only the surface wording changed.
// - The old `kind='masterclass'` DECODE Masterclass block ("Overview of
//   all four levels in one morning") is gone entirely.
// - This group gets its own interest form — it's the cheapest way in and
//   needs to be bookable without scrolling past the levels to the bottom.

type Props = {
  awareness: Programme[];
  detailBase: string;
};

export function DecodeOthers({ awareness, detailBase }: Props) {
  if (awareness.length === 0) return null;

  const dropdownOptions = [
    ...awareness.map((p) => ({ value: programmeId(p), label: p.name })),
    { value: "", label: "Not sure yet" },
  ];

  return (
    <section
      id="awareness-sessions"
      className={styles.section}
      aria-labelledby="dec-oth-h"
    >
      <div className={styles.head}>
        <h2 id="dec-oth-h" className={styles.title}>
          DECODE for <span className={styles.titleItalic}>everyone</span>
        </h2>
        <p className={styles.lead}>
          Four <strong>free masterclasses</strong>, each two hours, each one
          self-contained. Attend any of them before (or without) committing
          to a DECODE level — the cheapest way to see whether the work is
          for you.
        </p>
      </div>

      <ul className={styles.list} aria-label="Free DECODE masterclasses">
        {awareness.map((p, i) => (
          <li
            key={p.slug}
            className={`${styles.row} ${i === 0 ? styles.rowFirst : ""}`}
          >
            <div className={styles.rowBody}>
              <p className={styles.rowKicker}>Free masterclass · 2 hours</p>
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

      <InterestForm
        programmeTitle="a free DECODE masterclass"
        sourcePage="/decode#awareness-sessions"
        dropdown={{
          label: "Which masterclass are you interested in?",
          options: dropdownOptions,
        }}
      />
    </section>
  );
}
