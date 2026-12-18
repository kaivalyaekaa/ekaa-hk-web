import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import styles from "./AfterBornAgain.module.css";

// Shared "After <X>: Born Again opens to you" block.
//
// Extracted verbatim from app/tasso/page.tsx (the approved design).
// Used on /tasso with kicker "After TASSO" and on /hypnotherapy with
// kicker "After Hypnotherapy". The markup, copy, CSS and accessible
// names are identical; only the kicker changes.

type Props = {
  /** Uppercase section label above the h2 — "After TASSO" or
      "After Hypnotherapy". */
  kicker: string;
  /** Optional id for aria-labelledby wiring (h2 gets this id). */
  headingId?: string;
};

export function AfterBornAgain({ kicker, headingId = "after-born-again-h" }: Props) {
  return (
    <section className={styles.after} aria-labelledby={headingId}>
      <span className={styles.afterMed}>
        <Medallion variant="plum">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21v-9" />
            <path d="M12 13.5c0-3.3-2.3-5.5-6.5-5.5 0 3.5 2.3 5.5 6.5 5.5z" />
            <path d="M12 11c0-3.5 2.3-6.5 6.5-6.5 0 4.3-2.3 6.5-6.5 6.5z" />
          </svg>
        </Medallion>
      </span>
      <div className={styles.afterBody}>
        <p className={styles.afterKicker}>{kicker}</p>
        <h2 id={headingId} className={styles.afterTitle}>
          Born Again <span className={styles.afterTitleItalic}>opens to you</span>
        </h2>
        <p className={styles.afterLead}>
          Advanced course in inner child healing. Seven days, open to any
          TASSO or Hypnotherapy graduate.
        </p>
        <Link href="/born-again" className="btn--p3-out">Know more →</Link>
      </div>
    </section>
  );
}
