"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { VideoPopup } from "@/components/ui/VideoPopup/VideoPopup";
import { isPagePublished } from "@/lib/content";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import styles from "./HomeTherapistFounder.module.css";

// Home — Therapist + Register (v3 wording, 18 Dec 2026).
//
// Combines the earlier `HomeTherapistFounder` + `HomeRegister` into
// one row on every size. Left card (rose, faint heart line-art
// bottom-right): "Personal therapeutic support" → "Sometimes, it
// helps to talk." → outline "Find a hypnotherapist →" linking to
// /therapists when published else /contact. Right card (white
// with a gold border): "Register your interest" label, the
// announcement headline, plum "Keep me informed" button (opens
// RegisterSheet via `data-open-register`), and a fine-print line
// "Opens a short form · or WhatsApp +91 98334 02655".
//
// Phone: stacked full-width cards. Tablet and laptop: two cards
// side by side, equal heights.
//
// Founder tile: hidden while `videoUrl` is empty. When a URL is
// added, the tile appears as a third card below the row (keeps
// the existing VideoPopup wired up), labelled "Meet our founder"
// → "The vision behind EKAA" → "Watch the founder's message →".

export function HomeTherapistFounder({ videoUrl }: { videoUrl?: string }) {
  const therapistsHref = isPagePublished("therapists") ? "/therapists" : "/contact";
  const [videoOpen, setVideoOpen] = useState(false);
  const canPlay = Boolean(videoUrl);

  return (
    <section id="register" className={styles.section} aria-labelledby="therapreg-h">
      <h2 id="therapreg-h" className="sr-only">
        Find a hypnotherapist and register your interest
      </h2>

      <div className={styles.row}>
        {/* Left — rose "therapist" card. */}
        <article className={`${styles.card} ${styles.cardTherapist}`}>
          {/* Faint heart line-drawing bottom-right (laptop only). */}
          <svg aria-hidden="true" width="210" height="190" viewBox="0 0 24 22" fill="none" stroke="#E7B9B6" strokeWidth=".55" className={styles.heartArt}>
            <path d="M12 20s-9-5.4-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.6-9 12-9 12z" />
            <path d="M12 5v15" />
            <path d="M7 14a5 5 0 0 1 10 0" />
          </svg>
          <p className={styles.label}>Personal therapeutic support</p>
          <h3 className={styles.heading}>Sometimes, it helps to talk.</h3>
          <p className={styles.text}>
            Connect with an EKAA-trained hypnotherapist to explore the
            patterns behind your emotions, relationships and everyday
            experiences.
          </p>
          <Link href={therapistsHref} className={`btn--p3-out ${styles.cta}`}>
            Find a hypnotherapist →
          </Link>
        </article>

        {/* Right — white "register" card. */}
        <article className={`${styles.card} ${styles.cardRegister}`}>
          <p className={styles.label}>Register your interest</p>
          <h3 className={styles.heading}>
            We&rsquo;ll be in touch when the next Hong Kong dates are
            announced.
          </h3>
          <Link href="#register" data-open-register className={`btn--p3 ${styles.cta}`}>
            Keep me informed
          </Link>
          <p className={styles.fineprint}>
            Opens a short form · or WhatsApp{" "}
            {whatsappEnabled() ? (
              <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>
                {whatsappDisplay()}
              </a>
            ) : (
              <span className={styles.waLink}>+91 98334 02655</span>
            )}
          </p>
        </article>
      </div>

      {/* Founder tile — only when videoUrl is configured. */}
      {canPlay && (
        <article className={`${styles.card} ${styles.cardFounder}`}>
          <button
            type="button"
            className={styles.founderPortrait}
            onClick={() => setVideoOpen(true)}
            aria-label="Play the founder's message"
          >
            <Image
              src="/assets/media/yuvraj-kapadia-600.webp"
              alt=""
              width={600}
              height={600}
              sizes="(min-width: 1100px) 220px, 120px"
              className={styles.founderPortraitImg}
            />
            <span aria-hidden="true" className={styles.playBadge}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="#6E2D79" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
          <div className={styles.founderBody}>
            <p className={styles.label}>Meet our founder</p>
            <h3 className={styles.heading}>The vision behind EKAA</h3>
            <p className={styles.text}>
              Yuvraj Kapadia, Founder-Director, shares EKAA&rsquo;s
              approach to clinical hypnotherapy and personal growth in
              Hong Kong.
            </p>
            <button
              type="button"
              className={styles.watchLink}
              onClick={() => setVideoOpen(true)}
            >
              Watch the founder&rsquo;s message →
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
