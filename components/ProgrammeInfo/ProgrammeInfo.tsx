"use client";

import { useState } from "react";
import type { BenefitGroup } from "@/lib/types";
import styles from "./ProgrammeInfo.module.css";

type Props = {
  learn: string[];
  benefits: BenefitGroup[];
  curriculum: string[];
};

function ToggleIcon({ open }: { open: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {open ? <path d="m18 15-6-6-6 6" /> : <path d="m6 9 6 6 6-6" />}
    </svg>
  );
}

export function ProgrammeInfo({ learn, benefits, curriculum }: Props) {
  // Phone/tablet accordion state. Desktop ignores and always shows every
  // section expanded via CSS.
  const [benefitsOpen, setBenefitsOpen] = useState(true);
  const [curriculumOpen, setCurriculumOpen] = useState(false);

  // If no columns have content there is nothing to render — the detail page
  // for a level whose content hasn't shipped yet simply skips this block.
  const hasLearn = learn.length > 0;
  const hasBenefits = benefits.length > 0 && benefits.some((g) => g.points.length > 0);
  const hasCurriculum = curriculum.length > 0;
  if (!hasLearn && !hasBenefits && !hasCurriculum) return null;

  return (
    <section className={styles.wrap} aria-label="Course information">
      {hasLearn && (
        <div className={styles.col}>
          <h2 className={styles.colTitle}>What you&rsquo;ll learn</h2>
          <ul className={`dash-list ${styles.learn}`}>
            {learn.map((pt) => (<li key={pt}>{pt}</li>))}
          </ul>
        </div>
      )}

      {hasBenefits && (
        <div className={`${styles.col} ${styles.cardCol}`}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardHeading}>
                <h2 className={styles.cardTitle}>Course benefits</h2>
                <p className={styles.cardSub}>Immediate and long-term</p>
              </div>
              <button
                type="button"
                className={styles.toggle}
                aria-expanded={benefitsOpen}
                aria-controls="benefits-body"
                onClick={() => setBenefitsOpen((v) => !v)}
              >
                {benefitsOpen ? "Hide details" : "View details"}
                <ToggleIcon open={benefitsOpen} />
              </button>
            </div>
            <div
              id="benefits-body"
              className={styles.body}
              data-open={benefitsOpen ? "true" : "false"}
            >
              {benefits.map((group) => (
                <div key={group.title}>
                  <p className={styles.groupLabel}>{group.title}</p>
                  <ul className={`dash-list ${styles.points}`}>
                    {group.points.map((pt) => (<li key={pt}>{pt}</li>))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {hasCurriculum && (
        <div className={`${styles.col} ${styles.cardCol}`}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardHeading}>
                <h2 className={styles.cardTitle}>Curriculum</h2>
                <p className={styles.cardSub}>{curriculum.length} modules</p>
              </div>
              <button
                type="button"
                className={styles.toggle}
                aria-expanded={curriculumOpen}
                aria-controls="curriculum-body"
                onClick={() => setCurriculumOpen((v) => !v)}
              >
                {curriculumOpen ? "Hide details" : "View details"}
                <ToggleIcon open={curriculumOpen} />
              </button>
            </div>
            <div
              id="curriculum-body"
              className={styles.body}
              data-open={curriculumOpen ? "true" : "false"}
            >
              <ol className={styles.curriculum}>
                {curriculum.map((m, i) => (
                  <li key={m} className={styles.cmItem}>
                    <span className={styles.cmNum}>{String(i + 1).padStart(2, "0")}</span>
                    {m}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
