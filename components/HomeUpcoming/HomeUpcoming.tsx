import Image from "next/image";
import Link from "next/link";
import type { InsightIssue } from "@/lib/types";
import styles from "./HomeUpcoming.module.css";

// Approved 14 Dec 2026. Laptop: two-column — left "Upcoming Programs"
// headline + register CTA, right a magazine card with cover, title, three
// article lines and a Read / Past issues row. Phone/tablet: a horizontal
// snap-scroll row of three tiles (Upcoming, INSIGHT issue, Past issues).
// Highlights come from siteSettings.insightIssue.highlights.
export function HomeUpcoming({ insightIssue }: { insightIssue?: InsightIssue }) {
  return (
    <section id="upcoming" className={styles.section} aria-labelledby="upcoming-h">
      {/* Laptop — two columns */}
      <div className={styles.lap}>
        <div className={styles.lapLeft}>
          <p className={styles.eyebrow}>Upcoming Programs</p>
          <h2 id="upcoming-h" className={styles.heading}>
            Hong Kong dates will be announced here.
          </h2>
          <p className={styles.lead}>
            Register your interest and we will write to you when the first
            Hong Kong cohort is announced.
          </p>
          <div>
            <Link href="#register" data-open-register className="btn--p3">
              Register your interest
            </Link>
          </div>
        </div>

        {insightIssue && (
          <article id="magazine" className={styles.magCard}>
            {insightIssue.coverImage && (
              <div className={styles.magCoverWrap}>
                <Image
                  src={insightIssue.coverImage}
                  alt={`${insightIssue.title} cover`}
                  width={1000}
                  height={1294}
                  sizes="(min-width: 1100px) 170px, 140px"
                  className={styles.magCover}
                />
              </div>
            )}
            <div className={styles.magBody}>
              <p className={styles.eyebrow}>Monthly · News Magazine</p>
              <h3 className={styles.magTitle}>{insightIssue.title}</h3>
              {insightIssue.highlights && insightIssue.highlights.length > 0 && (
                <ul className={styles.highlights}>
                  {insightIssue.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
              <div className={styles.magActions}>
                {insightIssue.url && (
                  <a
                    href={insightIssue.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn--p3-out"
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
            </div>
          </article>
        )}
      </div>

      {/* Phone/tablet — horizontal snap row */}
      <div className={styles.phoneHead}>
        <p className={styles.eyebrow}>Upcoming &amp; news</p>
        <Link href="/schedule" className={styles.seeAll}>See all →</Link>
      </div>
      <div className={styles.snap}>
        <Link href="/schedule" className={`${styles.tile} ${styles.tileRegister}`}>
          <p className={styles.eyebrow}>Upcoming Programs</p>
          <b className={styles.tileHead}>Hong Kong dates will be announced here.</b>
          <span className={styles.tileMeta}>Register and we will write to you first.</span>
          <span className={styles.tileCta}>Register your interest →</span>
        </Link>
        {insightIssue && (
          <a
            href={insightIssue.url ?? "#magazine"}
            target={insightIssue.url ? "_blank" : undefined}
            rel={insightIssue.url ? "noopener noreferrer" : undefined}
            className={`${styles.tile} ${styles.tileMag}`}
          >
            {insightIssue.coverImage && (
              <Image
                src={insightIssue.coverImage}
                alt=""
                width={400}
                height={520}
                sizes="84px"
                className={styles.tileMagCover}
              />
            )}
            <span className={styles.tileMagText}>
              <p className={styles.eyebrow}>News Magazine</p>
              <b className={styles.tileHead}>{insightIssue.title}</b>
              <span className={styles.tileCta}>Read this issue →</span>
            </span>
          </a>
        )}
        {insightIssue?.pastUrl && (
          <Link href={insightIssue.pastUrl} className={`${styles.tile} ${styles.tilePast}`}>
            <span className={styles.tileCta}>Past issues →</span>
          </Link>
        )}
      </div>
    </section>
  );
}
