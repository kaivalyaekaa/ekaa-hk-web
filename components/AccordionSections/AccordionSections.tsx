"use client";

import { useState } from "react";
import type { WorkshopSection } from "@/content/workshops";
import styles from "./AccordionSections.module.css";

type Props = { sections: WorkshopSection[] };

// Workshop detail body: laptop renders every section fully open (Lora H2 +
// text / dash lists, max 760 px). Phone collapses each section into a View
// details accordion with the first section open by default (Part 2 §A6).
export function AccordionSections({ sections }: Props) {
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(sections.length > 0 ? [sections[0].id] : [])
  );
  const toggle = (id: string) => setOpenIds((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  return (
    <div className={styles.wrap}>
      {sections.map((s) => {
        const open = openIds.has(s.id);
        const bodyId = `section-${s.id}-body`;
        return (
          <article key={s.id} className={styles.section}>
            <div className={styles.head}>
              <h2 className={styles.title} id={s.id}>{s.title}</h2>
              <button
                type="button"
                className={styles.toggle}
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => toggle(s.id)}
              >
                {open ? "Hide details" : "View details"}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {open ? <path d="m18 15-6-6-6 6" /> : <path d="m6 9 6 6 6-6" />}
                </svg>
              </button>
            </div>
            <div id={bodyId} className={styles.body} data-open={open ? "true" : "false"}>
              {s.paragraphs?.map((p, i) => (<p key={i} className={styles.p}>{p}</p>))}
              {s.bullets && (
                <ul className={`dash-list ${styles.list}`}>
                  {s.bullets.map((b) => (<li key={b}>{b}</li>))}
                </ul>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
