"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Programme } from "@/lib/types";
import styles from "./FamilyLevels.module.css";

type Props = {
  programmes: Programme[];
  /** URL prefix for the detail-page "Know more →" link, e.g. "/hypnotherapy" */
  detailBase: string;
  /** Visible section heading (e.g. "DECODE for…"). Omit for the main list. */
  sectionTitle?: string;
  /** Optional lead sentence under sectionTitle. */
  sectionLead?: string;
};

function PlayDisc({ size }: { size: "sm" | "lg" }) {
  const dim = size === "lg" ? 68 : 32;
  const icon = size === "lg" ? 26 : 14;
  return (
    <span className={`${styles.play} ${size === "lg" ? styles.playLg : styles.playSm}`} aria-hidden="true" style={{ width: dim, height: dim }}>
      <svg width={icon} height={icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

function tintColour(n: number): string {
  const tints = ["var(--tint-lilac)", "var(--tint-rose)", "var(--tint-plum)", "var(--card)"];
  return tints[(n - 1) % tints.length];
}

function durationText(p: Programme): string {
  if (p.durationLabel) return p.durationLabel;
  const unit = p.durationDays === 1 ? "Day" : "Days";
  return `${p.durationDays} ${unit}`;
}

function eyebrowFor(p: Programme): string {
  const dur = durationText(p);
  switch (p.kind ?? "level") {
    case "awareness":
      return `Free awareness session · ${dur}`;
    case "masterclass":
      return `Masterclass · ${dur}`;
    default:
      return `${p.shortName} · ${dur}`;
  }
}

export function FamilyLevels({ programmes, detailBase, sectionTitle, sectionLead }: Props) {
  // Level 1 open by default on phone/tablet; others closed. Desktop ignores
  // this state via CSS and always shows every section expanded.
  const [openSlugs, setOpenSlugs] = useState<Set<string>>(
    () => new Set(programmes.length > 0 ? [programmes[0].slug] : [])
  );

  const toggle = (slug: string) =>
    setOpenSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  if (programmes.length === 0) return null;

  return (
    <section className={styles.wrap} aria-label={sectionTitle ?? "Levels"}>
      {sectionTitle && (
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>{sectionTitle}</h2>
          {sectionLead && <p className={styles.sectionLead}>{sectionLead}</p>}
        </div>
      )}
      {programmes.map((p, idx) => {
        const open = openSlugs.has(p.slug);
        const mediaTint = tintColour(p.levelNumber || idx + 1);
        const hasImage = Boolean(p.thumbnail);
        const detailsId = `level-${p.family}-${p.slug}-details`;
        const kind = p.kind ?? "level";
        const showNumeral = kind === "level";
        return (
          <article key={`${p.family}-${p.slug}`} id={`l${p.levelNumber}`} className={styles.level}>
            {/* Mobile card header */}
            <div className={styles.cardHead}>
              <div
                className={styles.thumbSm}
                style={!hasImage ? { background: mediaTint } : undefined}
                aria-hidden="true"
              >
                {hasImage && (
                  <Image
                    src={`/assets/media/${p.thumbnail}-600.jpg`}
                    alt=""
                    fill
                    sizes="118px"
                    className={styles.thumbImg}
                  />
                )}
                <PlayDisc size="sm" />
              </div>
              <div className={styles.cardMeta}>
                <h3 className={styles.cardTitle}>{p.shortName}</h3>
                <p className={styles.cardSub}>{p.name}</p>
                <span className={styles.durPill}>
                  Duration <span className={styles.durValue}>{durationText(p)}</span>
                </span>
              </div>
            </div>

            {/* Desktop numeral + eyebrow column */}
            <div className={styles.deskLeft}>
              {showNumeral ? (
                <span aria-hidden="true" className={styles.numeral}>
                  {String(p.levelNumber).padStart(2, "0")}
                </span>
              ) : (
                <span aria-hidden="true" className={`${styles.numeral} ${styles.numeralHidden}`} />
              )}
              <div className={styles.deskBody}>
                <p className={styles.deskEyebrow}>{eyebrowFor(p)}</p>
                <h3 className={styles.deskTitle}>{p.name}</h3>

                <div className={styles.details} data-open={open ? "true" : "false"} id={detailsId}>
                  <p className={styles.intro}>{p.cardIntro}</p>
                  {p.cardPoints.length > 0 && (
                    <>
                      <p className={styles.learnLabel}>What you learn</p>
                      <ul className={`dash-list ${styles.learn}`}>
                        {p.cardPoints.map((pt) => (<li key={pt}>{pt}</li>))}
                      </ul>
                    </>
                  )}
                </div>

                <div className={styles.footerRow}>
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={open}
                    aria-controls={detailsId}
                    onClick={() => toggle(p.slug)}
                  >
                    {open ? "Hide details" : "View details"}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {open ? <path d="m18 15-6-6-6 6" /> : <path d="m6 9 6 6 6-6" />}
                    </svg>
                  </button>
                  <Link href={`${detailBase}/${p.slug}`} className={styles.knowMore}>
                    Know more →
                  </Link>
                </div>
              </div>
            </div>

            {/* Desktop media column */}
            <div
              className={styles.deskMedia}
              style={!hasImage ? { background: mediaTint } : undefined}
              aria-hidden="true"
            >
              {hasImage && (
                <Image
                  src={`/assets/media/${p.thumbnail}-600.jpg`}
                  alt=""
                  fill
                  sizes="400px"
                  className={styles.deskMediaImg}
                />
              )}
              <PlayDisc size="lg" />
            </div>
          </article>
        );
      })}
    </section>
  );
}
