"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { EventBanner } from "@/content/eventBanners";
import styles from "./ScheduleBanners.module.css";

type Props = { banners: EventBanner[] };

// Simple carousel: previous / next arrows, dots below. Hidden entirely when
// `banners` is empty (brief §4.6). The laptop image and phone image switch at
// 700px via a CSS <picture>-style arrangement (we render both at the right
// size through next/image and swap with media queries).
export function ScheduleBanners({ banners }: Props) {
  const [idx, setIdx] = useState(0);
  if (banners.length === 0) return null;

  const safeIdx = ((idx % banners.length) + banners.length) % banners.length;
  const b = banners[safeIdx];

  const goto = (n: number) => setIdx(((n % banners.length) + banners.length) % banners.length);
  const prev = () => goto(safeIdx - 1);
  const next = () => goto(safeIdx + 1);

  const inner = (
    <>
      <Image
        src={b.imagePhone}
        alt={b.alt}
        width={1200}
        height={675}
        className={`${styles.img} ${styles.imgPhone}`}
        priority={safeIdx === 0}
      />
      <Image
        src={b.imageLaptop}
        alt={b.alt}
        width={2000}
        height={720}
        className={`${styles.img} ${styles.imgDesk}`}
        priority={safeIdx === 0}
      />
    </>
  );

  return (
    <section className={styles.wrap} aria-label="Event banners">
      <div className={styles.frame}>
        {b.href ? (
          <Link href={b.href} className={styles.link}>{inner}</Link>
        ) : (
          inner
        )}

        {banners.length > 1 && (
          <>
            <button type="button" aria-label="Previous banner" className={`${styles.arrow} ${styles.arrowLeft}`} onClick={prev}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" aria-label="Next banner" className={`${styles.arrow} ${styles.arrowRight}`} onClick={next}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </>
        )}
      </div>

      {banners.length > 1 && (
        <ul className={styles.dots} role="tablist" aria-label="Banner selector">
          {banners.map((bb, i) => (
            <li key={bb.id} role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={i === safeIdx}
                aria-label={`Go to banner ${i + 1}`}
                className={i === safeIdx ? `${styles.dot} ${styles.dotActive}` : styles.dot}
                onClick={() => goto(i)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
