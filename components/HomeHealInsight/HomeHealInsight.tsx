import Image from "next/image";
import Link from "next/link";
import { isPagePublished } from "@/lib/content";
import type { HomeImages, InsightIssue } from "@/lib/types";
import styles from "./HomeHealInsight.module.css";

type Props = {
  /** Current News Magazine issue. Hidden entirely when no issue is configured. */
  insightIssue?: InsightIssue;
  /** Optional line-art marks per block (Part 6 §1). Each <Image> renders
      only when the respective path is set; absent paths leave the card as
      a text-led CTA with no empty frame. */
  images?: HomeImages;
};

// Home — HEAL + News Magazine section.
//
// The sr-only heading is derived from what actually renders:
//   both         -> "Find a therapist and read EKAA's News Magazine"
//   HEAL only    -> "Find a therapist"
//   magazine only-> "Read EKAA's News Magazine"
//   neither      -> no section at all (component returns null)
// Previously the heading promised a magazine even when none was
// configured and only HEAL was rendered — the most-visible-as-mistake
// thing on the site.
//
// "INSIGHT" was renamed to "News Magazine" in user-facing text per
// Kaivalya's call. The component name, CSS classes and the
// `InsightIssue` type stay as-is (internal only).
//
// HEAL has no conditional today — the text-led CTA always shows. The
// `showHeal` constant is kept so a future gate (e.g. "hide HEAL when
// /therapists is unpublished AND there's no fallback") can flip one
// boolean and the heading still reads correctly.
export function HomeHealInsight({ insightIssue, images }: Props) {
  const trainersPublished = isPagePublished("trainers");
  const therapistsPublished = isPagePublished("therapists");

  const showHeal = true;
  const showMagazine = Boolean(insightIssue);

  if (!showHeal && !showMagazine) return null;

  // §8: until /therapists is published, HEAL doesn't deliver on its
  // headline — tapping takes you to /contact, not a directory. Reword
  // the card ("Looking for a therapist?" + "Ask us →") so what the
  // user tries to do matches what happens. When published returns
  // true, the original "Find a therapist" + "Find a therapist" label
  // flips back automatically.
  const healLabel = therapistsPublished ? "Find a therapist" : "Looking for a therapist?";
  const healCta   = therapistsPublished ? "Find a therapist" : "Ask us →";

  const heading =
    showHeal && showMagazine
      ? `${healLabel} and read EKAA's News Magazine`
      : showHeal
      ? healLabel
      : "Read EKAA's News Magazine";

  return (
    <section className={styles.section} aria-labelledby="hi-h">
      <h2 id="hi-h" className="sr-only">{heading}</h2>

      {showHeal && (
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
          <p className="eyebrow-p3">{healLabel}</p>
          <h3 className={styles.cardTitle}>HEAL</h3>
          <p className={styles.cardLead}>
            Do you feel it would be good to take some help?
          </p>
          <Link
            href={therapistsPublished ? "/therapists" : "/contact"}
            className="btn--p3"
          >
            {healCta}
          </Link>
        </article>
      )}

      {showMagazine && insightIssue && (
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
          <p className="eyebrow-p3">Monthly</p>
          <h3 className={styles.cardTitle}>News Magazine</h3>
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
