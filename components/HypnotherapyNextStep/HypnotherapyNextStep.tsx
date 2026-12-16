import Link from "next/link";
import { programmes } from "@/content/programmes";
import styles from "./HypnotherapyNextStep.module.css";

// Hypnotherapy page — "Next step: Born Again" card.
//
// Sits between HypnotherapyJourney and HealingNote. Mirrors the Born Again
// row on /programmes (same medallion icon, same "Next step" plum kicker,
// same copy derived from content/programmes.ts). Clicking anywhere on the
// card follows the link to /born-again; the chevron on the right makes the
// affordance explicit.

const bornAgain = programmes.find((p) => p.slug === "born-again");

export function HypnotherapyNextStep() {
  if (!bornAgain) return null;
  const title = bornAgain.shortName;
  // Same meta line /programmes uses — derived from durationDays + the
  // shortest-published summary EKAA uses for Born Again.
  const meta = `Inner child healing · ${bornAgain.durationDays} days`;

  return (
    <section className={styles.section} aria-labelledby="ba-next-h">
      <Link href="/born-again" className={styles.card} aria-labelledby="ba-next-h">
        <span aria-hidden="true" className={styles.med}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6E2D79" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 21v-9" />
            <path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z" />
            <path d="M12 12c0-4-3-7-7-7 0 4 3 7 7 7z" />
          </svg>
        </span>
        <span className={styles.text}>
          <span className={styles.kicker}>Next step</span>
          <b id="ba-next-h" className={styles.title}>{title}</b>
          <span className={styles.meta}>{meta}</span>
        </span>
        <span aria-hidden="true" className={styles.chev}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
        </span>
      </Link>
    </section>
  );
}
