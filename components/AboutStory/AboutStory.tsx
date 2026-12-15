"use client";

import { useState, useId } from "react";
import styles from "./AboutStory.module.css";

type Props = {
  /** First paragraph — rendered as lead text above the quote. */
  lead: string;
  /** Third paragraph — rendered inside the gold pull-quote card. */
  quote: string;
  /** Second paragraph — hidden behind "Our story" on phone, shown inline
      in the left column on laptop. */
  storyA: string;
  /** Fourth paragraph — same treatment as `storyA`. */
  storyB: string;
  /** Presence sentence (small line under the body). */
  presence: string;
};

// Who we are block.
//
// Laptop (≥1,100): two-column grid — text left (lead above an optional
// section head isn't rendered here; the h2 sits with the eyebrow in page
// markup), paragraphs 2 + 4 in sequence and the presence sentence beneath;
// pull-quote right.
//
// Phone / tablet (<1,100, centred at max 720): lead text, then the quote
// card, then "Our story: from CHII to EKAA" as a button with aria-expanded
// that reveals paragraphs 2 + 4 + the presence line in place.
export function AboutStory({ lead, quote, storyA, storyB, presence }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={styles.wrap}>
      <div className={styles.textCol}>
        <p className={styles.lead}>{lead}</p>

        {/* Laptop: both paragraphs render inline. */}
        <div className={styles.inline}>
          <p className={styles.body}>{storyA}</p>
          <p className={styles.body}>{storyB}</p>
          <p className={styles.presence}>{presence}</p>
        </div>

        {/* Phone / tablet: button toggles the panel. */}
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          <span>Our story: from CHII to EKAA</span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={open ? styles.chevronOpen : styles.chevron}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <div
          id={panelId}
          hidden={!open}
          className={styles.panel}
        >
          <p className={styles.body}>{storyA}</p>
          <p className={styles.body}>{storyB}</p>
          <p className={styles.presence}>{presence}</p>
        </div>
      </div>

      <figure className={styles.quote}>
        <span aria-hidden="true" className={styles.quoteMark}>&ldquo;</span>
        <blockquote className={styles.quoteBody}>{quote}</blockquote>
        <figcaption className={styles.quoteCap}>How EKAA certifies</figcaption>
      </figure>
    </div>
  );
}
