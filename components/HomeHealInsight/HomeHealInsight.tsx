import Link from "next/link";
import { isPagePublished } from "@/lib/content";
import styles from "./HomeHealInsight.module.css";

type Props = {
  /** Current INSIGHT issue. Hidden entirely when no issue is configured. */
  insightIssue?: { title: string; url?: string; pastUrl?: string };
};

// P3 §4.1 section 6: HEAL and INSIGHT, plus "Meet our trainers" line.
// Part 4 §7:
// - HEAL section is a real CTA. It renders whether or not the drawing
//   asset has arrived (text-led fallback — do NOT hide the section).
// - INSIGHT hides only when there is no current issue configured.
// - "Meet our trainers" line renders only if the /trainers page is
//   published.
export function HomeHealInsight({ insightIssue }: Props) {
  const trainersPublished = isPagePublished("trainers");
  const therapistsPublished = isPagePublished("therapists");

  return (
    <section className={styles.section} aria-labelledby="hi-h">
      <h2 id="hi-h" className="sr-only">Find a therapist and read EKAA&rsquo;s magazine</h2>

      {/* HEAL — text-led, no missing-drawing placeholder */}
      <article className={styles.card}>
        <p className="eyebrow-p3">Find a therapist</p>
        <h3 className={styles.cardTitle}>HEAL</h3>
        <p className={styles.cardLead}>
          Do you feel it would be good to take some help?
        </p>
        <Link
          href={therapistsPublished ? "/therapists" : "/contact"}
          className="btn--p3"
        >
          Find a therapist
        </Link>
      </article>

      {/* INSIGHT — hidden when no current issue */}
      {insightIssue && (
        <article className={styles.card}>
          <p className="eyebrow-p3">Monthly news magazine</p>
          <h3 className={styles.cardTitle}>INSIGHT</h3>
          <p className={styles.cardLead}>{insightIssue.title}</p>
          <div className={styles.cardActions}>
            {insightIssue.url && (
              <a
                href={insightIssue.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn--p3"
              >
                Read this issue
              </a>
            )}
            {insightIssue.pastUrl && (
              <Link href={insightIssue.pastUrl} className={styles.pastLink}>
                Past issues →
              </Link>
            )}
          </div>
        </article>
      )}

      {/* "Meet our trainers" line — hidden when the page isn't published */}
      {trainersPublished && (
        <p className={styles.trainersLine}>
          <Link href="/trainers" className={styles.trainersLink}>
            Meet our trainers →
          </Link>
        </p>
      )}
    </section>
  );
}
