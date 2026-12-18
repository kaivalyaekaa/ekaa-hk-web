"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { Glimpse } from "@/lib/types";
import styles from "./GlimpsesCarousel.module.css";

// Approved 14 Dec 2026 — "Glimpses of EKAA" photo carousel.
// Laptop: one full-width 16:9 photo at a time, prev/next round buttons
// on the sides, expand button that opens a full-screen lightbox (Escape
// closes, focus trap), dots underneath, swipe on touch.
// Phone: edge-to-edge 4:3, swipe + dots, no expand.
// Renders only when there are at least 3 published entries; empty or
// short list hides the whole section — no placeholder.

export function GlimpsesCarousel({ glimpses }: { glimpses: Glimpse[] }) {
  const sorted = [...glimpses].sort((a, b) => a.order - b.order);
  if (sorted.length < 3) return null;
  return <CarouselInner items={sorted} />;
}

function CarouselInner({ items }: { items: Glimpse[] }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const expandBtnRef = useRef<HTMLButtonElement>(null);

  const go = useCallback((i: number) => {
    const n = (i + items.length) % items.length;
    setIndex(n);
    const track = trackRef.current;
    if (track) {
      const slide = track.children[n] as HTMLElement | undefined;
      slide?.scrollIntoView({ block: "nearest", inline: "start", behavior: "smooth" });
    }
  }, [items.length]);

  // Keep `index` in sync with scroll position on touch swipes.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const w = track.clientWidth;
        const i = Math.round(track.scrollLeft / Math.max(1, w));
        setIndex(Math.min(items.length - 1, Math.max(0, i)));
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  return (
    <section className={styles.section} aria-labelledby="glimpses-h">
      <div className={styles.head}>
        <p className={styles.eyebrow}>EKAA moments</p>
        <h2 id="glimpses-h" className={styles.heading}>Glimpses of EKAA</h2>
        <p className={styles.lead}>
          Explore the beautiful moments, workshops and transformative
          journeys from our community.
        </p>
      </div>

      <div className={styles.frame}>
        <ul className={styles.track} ref={trackRef} aria-live="polite">
          {items.map((g, i) => (
            <li key={g.id} className={styles.slide} aria-hidden={i !== index ? "true" : undefined}>
              <Image
                src={g.image}
                alt={g.alt}
                width={1600}
                height={900}
                sizes="(min-width: 1100px) 1240px, 100vw"
                className={styles.img}
                // Only the first slide is eager + priority. Every other
                // photo lazy-loads so a visitor landing on home doesn't
                // pull all 11 group shots over the wire up front.
                priority={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
              />
            </li>
          ))}
        </ul>

        <button
          type="button"
          ref={prevBtnRef}
          className={`${styles.nav} ${styles.navPrev}`}
          onClick={() => go(index - 1)}
          aria-label="Previous photo"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <button
          type="button"
          className={`${styles.nav} ${styles.navNext}`}
          onClick={() => go(index + 1)}
          aria-label="Next photo"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <button
          type="button"
          ref={expandBtnRef}
          className={styles.expand}
          onClick={() => setLightbox(index)}
          aria-label="Open full-screen"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h6M4 4v6M20 4h-6M20 4v6M4 20h6M4 20v-6M20 20h-6M20 20v-6" /></svg>
        </button>
      </div>

      <ol className={styles.dots} aria-label="Photo navigation">
        {items.map((_, i) => (
          <li key={i}>
            <button
              type="button"
              aria-label={`Photo ${i + 1} of ${items.length}`}
              aria-current={i === index ? "true" : undefined}
              className={`${styles.dot} ${i === index ? styles.dotActive : ""}`}
              onClick={() => go(i)}
            />
          </li>
        ))}
      </ol>
      {/* Narrow-phone fallback: 11 dots don't fit on a 320 px screen with
         44 px tap space between them. CSS hides the dots and shows this
         "n / total" counter below 360. The counter is aria-hidden because
         the dots row above announces the same information to AT. */}
      <p className={styles.counter} aria-hidden="true">
        {index + 1} / {items.length}
      </p>

      {lightbox !== null && (
        <Lightbox
          items={items}
          index={lightbox}
          onClose={() => {
            setLightbox(null);
            setTimeout(() => expandBtnRef.current?.focus(), 30);
          }}
          onChange={(i) => setLightbox(i)}
        />
      )}
    </section>
  );
}

function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: Glimpse[];
  index: number;
  onClose: () => void;
  onChange: (i: number) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key === "ArrowRight") { onChange((index + 1) % items.length); return; }
      if (e.key === "ArrowLeft") { onChange((index - 1 + items.length) % items.length); return; }
      if (e.key !== "Tab") return;
      // Minimal trap — only the close button and the arrows live inside.
      e.preventDefault();
      closeRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, items.length, onChange, onClose]);

  if (!mounted) return null;

  const g = items[index];
  return createPortal(
    <div
      className={styles.lightbox}
      role="dialog"
      aria-modal="true"
      aria-label="Photo full-screen"
    >
      <button
        type="button"
        className={styles.lightboxClose}
        onClick={onClose}
        ref={closeRef}
        aria-label="Close"
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <Image
        src={g.image}
        alt={g.alt}
        width={2400}
        height={1350}
        sizes="100vw"
        className={styles.lightboxImg}
      />
      <div className={styles.lightboxNav}>
        <button type="button" onClick={() => onChange((index - 1 + items.length) % items.length)} aria-label="Previous photo" className={styles.lightboxArrow}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <span className={styles.lightboxCount}>{index + 1} / {items.length}</span>
        <button type="button" onClick={() => onChange((index + 1) % items.length)} aria-label="Next photo" className={styles.lightboxArrow}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>,
    document.body
  );
}
