"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { VideoPopup } from "@/components/ui/VideoPopup/VideoPopup";
import { isPagePublished } from "@/lib/content";
import styles from "./HomeTherapistFounder.module.css";

// Approved 14 Dec 2026. Replaces the old HomeHealInsight + WelcomeFounder.
// Laptop: two cards side by side — rose "Looking for a therapist?" on the
// left with a faint heart line-drawing behind the card, plum "A word from
// our founder" on the right with the 220px gold-ringed portrait + play
// button. Phone: two half-width tiles of the same content, 56px portrait
// circle. Video opens the existing VideoPopup when a URL is configured.
//
// When `videoUrl` is empty the founder tile is suppressed completely —
// no disabled Watch-the-video button, no disabled portrait button. The
// Heal tile spans the row via `.sectionHealOnly` grid override.
export function HomeTherapistFounder({ videoUrl }: { videoUrl?: string }) {
  const therapistsPublished = isPagePublished("therapists");
  const [videoOpen, setVideoOpen] = useState(false);
  const canPlay = Boolean(videoUrl);
  return (
    <section className={`${styles.section} ${!canPlay ? styles.sectionHealOnly : ""}`} aria-labelledby="therap-h">
      <h2 id="therap-h" className="sr-only">{canPlay ? "Find a therapist and watch a word from our founder" : "Find a therapist"}</h2>

      <article className={styles.cardTherapist}>
        {/* faint heart line-drawing bottom-right, laptop only */}
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#D36C67" strokeWidth=".6" className={styles.heartArt}>
          <path d="M12 21c-4-3-8-6.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 4.5-4 8-8 11z" />
          <path d="M12 7.5V21" />
          <path d="M12 12c-2 0-4 1-5 3" />
          <path d="M12 12c2 0 4 1 5 3" />
        </svg>
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#A84B45" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={styles.phoneIcon}>
          <path d="M12 21c-4-3-8-6.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 4.5-4 8-8 11z" />
        </svg>
        <p className={styles.eyebrow}>HEAL</p>
        <h3 className={styles.cardTitle}>Looking for a therapist?</h3>
        {/* Phone: short one-liner. Laptop: full lead with max-width 36ch. */}
        <p className={`${styles.cardLead} ${styles.cardLeadShort}`}>
          We&rsquo;ll point you to the right person.
        </p>
        <p className={`${styles.cardLead} ${styles.cardLeadLong}`}>
          Do you feel it would be good to take some help? Tell us a little
          about where you are and we will point you to the right person.
        </p>
        <Link
          href={therapistsPublished ? "/therapists" : "/contact"}
          className={`${styles.cta} ${styles.ctaPrimary}`}
        >
          Ask us →
        </Link>
      </article>

      {canPlay && (
        <article className={styles.cardFounder}>
          <button
            type="button"
            className={styles.portrait}
            onClick={() => setVideoOpen(true)}
            aria-label="Play the welcome video"
          >
            <Image
              src="/assets/media/yuvraj-kapadia-600.webp"
              alt=""
              width={600}
              height={600}
              sizes="(min-width: 1100px) 220px, 56px"
              className={styles.portraitImg}
            />
            <span aria-hidden="true" className={styles.playBadge}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#6E2D79" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
          <div className={styles.founderBody}>
            <p className={`${styles.eyebrow} ${styles.eyebrowGold}`}>Welcome to EKAA</p>
            <h3 className={styles.cardTitle}>A word from our founder</h3>
            <p className={`${styles.cardLead} ${styles.founderLeadLaptop}`}>
              Yuvraj Kapadia, Founder-Director, on what EKAA brings to Hong Kong.
            </p>
            <button
              type="button"
              className={styles.watchLink}
              onClick={() => setVideoOpen(true)}
            >
              Watch the video →
            </button>
          </div>
        </article>
      )}

      {canPlay && (
        <VideoPopup
          open={videoOpen}
          onClose={() => setVideoOpen(false)}
          src={videoUrl}
          title="A word from our founder"
        />
      )}
    </section>
  );
}
