import Image from "next/image";
import Link from "next/link";
import { isPagePublished } from "@/lib/content";
import type { HomeImages, InsightIssue } from "@/lib/types";
import styles from "./HomeHealInsight.module.css";

type Props = {
  /** Current INSIGHT issue. Hidden entirely when no issue is configured. */
  insightIssue?: InsightIssue;
  /** Optional line-art marks per block (Part 6 §1). Each <Image> renders
      only when the respective path is set; absent paths leave the card as
      a text-led CTA with no empty frame. */
  images?: HomeImages;
};

// P3 §4.1 section 6: HEAL and INSIGHT, plus "Meet our trainers" line.
// Part 4 §7 + Part 6 §1-§3:
// - HEAL section is a real CTA. The optional heal.png mark sits at the
//   top; when absent, the card renders text-led (do NOT hide the section).
// - INSIGHT hides only when there is no current issue configured. Within
//   the INSIGHT card, two independent image slots: an optional insight.png
//   line-art mark (decorative) and an optional insight-cover.jpg (the
//   current issue's cover). Either, both, or neither may be set.
// - "Meet our trainers" line renders only if the /trainers page is
//   published.
export function HomeHealInsight({ insightIssue, images }: Props) {
  const trainersPublished = isPagePublished("trainers");
  const therapistsPublished = isPagePublished("therapists");

  return (
    <section className={styles.section} aria-labelledby="hi-h">
      <h2 id="hi-h" className="sr-only">Find a therapist and read EKAA&rsquo;s magazine</h2>

      {/* HEAL — text-led, no missing-drawing placeholder */}
      <article className={styles.card}>
        {images?.heal && (
          <span aria-hidden="true" className={styles.mark}>
            <Image
              src={images.heal}
              alt=""
              width={480}
              height={480}
              className={styles.markImg}
            />
          </span>
        )}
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
          {images?.insight && (
            <span aria-hidden="true" className={styles.mark}>
              <Image
                src={images.insight}
                alt=""
                width={480}
                height={480}
                className={styles.markImg}
              />
            </span>
          )}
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
          {insightIssue.coverImage && (
            <a
              href={insightIssue.url ?? insightIssue.pastUrl ?? "#"}
              target={insightIssue.url ? "_blank" : undefined}
              rel={insightIssue.url ? "noopener noreferrer" : undefined}
              className={styles.cover}
              aria-label={`${insightIssue.title} — read this issue`}
            >
              <Image
                src={insightIssue.coverImage}
                alt=""
                width={1000}
                height={1294}
                sizes="(min-width: 900px) 180px, 140px"
                className={styles.coverImg}
              />
            </a>
          )}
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
