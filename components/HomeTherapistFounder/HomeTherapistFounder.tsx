"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { VideoPopup } from "@/components/ui/VideoPopup/VideoPopup";
import { isPagePublished } from "@/lib/content";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import styles from "./HomeTherapistFounder.module.css";

// Home — Therapist + Register.
//
// All sizes: warm band. No cards — no rose card, no white card, no
// borders, radius or card padding.
// Phone (<700): stacked. h3 "Sometimes, it helps to talk.", a
// full-width outline "Find a hypnotherapist" button. Gold hairline
// divider. h3 "We'll be in touch when the next Hong Kong dates are
// announced.", then a row with "Keep me informed" (flex 1, 54 px)
// and a round WhatsApp button beside it (reuses the wa.me href).
// Tablet (700-1,099): same two blocks side by side with a vertical
// gold hairline; outline button at its natural width.
// Laptop (≥1,100): grid 1fr/1fr divided by a gold hairline, a faint
// heart line-art in the bottom-left corner of the band. Left: label,
// h3 36 px, paragraph, outline button. Right: label, h3 36 px, solid
// "Keep me informed" button, fine print.
//
// Founder tile logic is unchanged — hidden while there is no video.

const WhatsAppGlyph = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ display: "block" }}>
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.25-4.36c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.69 8.23-8.25 8.23z" />
  </svg>
);

export function HomeTherapistFounder({ videoUrl }: { videoUrl?: string }) {
  const therapistsHref = isPagePublished("therapists") ? "/therapists" : "/contact";
  const [videoOpen, setVideoOpen] = useState(false);
  const canPlay = Boolean(videoUrl);
  const waEnabled = whatsappEnabled();

  return (
    <section id="register" className={styles.section} aria-labelledby="therapreg-h">
      <h2 id="therapreg-h" className="sr-only">
        Find a hypnotherapist and register your interest
      </h2>

      {/* Laptop-only decorative heart line-art in the band's bottom-left corner. */}
      <svg
        aria-hidden="true"
        width="340"
        height="312"
        viewBox="0 0 24 22"
        fill="none"
        stroke="#E8C9C4"
        strokeWidth=".55"
        className={styles.heartArt}
      >
        <path d="M12 20s-9-5.4-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.6-9 12-9 12z" />
        <path d="M12 5v15" />
        <path d="M7 14a5 5 0 0 1 10 0" />
      </svg>

      <div className={styles.inner}>
        <div className={styles.row}>
          {/* Left — Therapist. */}
          <article className={styles.blockTherapist}>
            <p className={styles.label}>Personal therapeutic support</p>
            <h3 className={styles.heading}>Sometimes, it helps to talk.</h3>
            <p className={styles.text}>
              Connect with an EKAA-trained hypnotherapist to explore the
              patterns behind your emotions, relationships and everyday
              experiences.
            </p>
            <Link href={therapistsHref} className={`btn--p3-out ${styles.ctaFind}`}>
              Find a hypnotherapist →
            </Link>
          </article>

          {/* Right — Register. */}
          <article className={styles.blockRegister}>
            <p className={styles.label}>Register your interest</p>
            <h3 className={styles.heading}>
              We&rsquo;ll be in touch when the next Hong Kong dates are
              announced.
            </h3>
            <div className={styles.registerActions}>
              <Link href="#register" data-open-register className={`btn--p3 ${styles.ctaRegister}`}>
                Keep me informed
              </Link>
              {waEnabled && (
                <a
                  href={whatsappHref()}
                  {...whatsappAttrs()}
                  className={styles.waRound}
                  aria-label={`WhatsApp ${whatsappDisplay()}`}
                >
                  <WhatsAppGlyph />
                </a>
              )}
            </div>
            <p className={styles.fineprint}>
              Opens a short form · or WhatsApp{" "}
              {waEnabled ? (
                <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>
                  {whatsappDisplay()}
                </a>
              ) : (
                <span className={styles.waLink}>+91 98334 02655</span>
              )}
            </p>
          </article>
        </div>

        {canPlay && (
          <article className={styles.founder}>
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
      </div>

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
