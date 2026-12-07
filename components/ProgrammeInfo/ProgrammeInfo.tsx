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

// Part 4 §D: the beige rounded panels + nested accordion cards are gone.
// Each sub-section sits open on laptop, separated by gold hairlines and
// whitespace. On phone, Benefits + Curriculum collapse behind a
// "View details" button so the first screen is readable without scrolling.
export function ProgrammeInfo({ learn, benefits, curriculum }: Props) {
  const [benefitsOpen, setBenefitsOpen] = useState(true);
  const [curriculumOpen, setCurriculumOpen] = useState(false);

  const hasLearn = learn.length > 0;
  const hasBenefits = benefits.length > 0 && benefits.some((g) => g.points.length > 0);
  const hasCurriculum = curriculum.length > 0;
  if (!hasLearn && !hasBenefits && !hasCurriculum) return null;

  return (
    <section className={styles.wrap} aria-label="Course information">
      {hasLearn && (
        <div className={styles.block}>
          <h2 className={styles.title}>What you&rsquo;ll learn</h2>
          <ul className={`dash-list ${styles.learn}`}>
            {learn.map((pt) => (<li key={pt}>{pt}</li>))}
          </ul>
        </div>
      )}

      {hasBenefits && (
        <div className={`${styles.block} ${styles.collapsible}`}>
          <div className={styles.titleRow}>
            <div>
              <h2 className={styles.title}>Course benefits</h2>
              <p className={styles.sub}>Immediate and long-term</p>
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
            <div className={styles.benefitGroups}>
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
        <div className={`${styles.block} ${styles.collapsible}`}>
          <div className={styles.titleRow}>
            <div>
              <h2 className={styles.title}>Curriculum</h2>
              <p className={styles.sub}>{curriculum.length} modules</p>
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
                  <span>{m}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
