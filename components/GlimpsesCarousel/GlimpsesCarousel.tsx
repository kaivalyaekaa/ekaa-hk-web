"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { Glimpse } from "@/lib/types";
import styles from "./GlimpsesCarousel.module.css";

// "Glimpses of EKAA" photo carousel.
//
// Layout: one 16:9 photo at a time inside a capped frame (max 960 CSS
// px on laptop so the photo doesn't tower above the fold; full-width on
// phone / tablet). Prev/next buttons, expand to full-screen lightbox,
// dots underneath, swipe on touch, narrow-phone "n / total" counter.
//
// Autoplay: advances every 5 s on every width. Pauses on pointer hover,
// keyboard focus, 10 s after any manual interaction (swipe / dot /
// arrow), when the section scrolls off-screen, and when the browser tab
// is hidden. Hard-disabled under `prefers-reduced-motion`. While
// autoplaying the track carries `aria-live="off"`; manual navigation
// switches it to `"polite"` so screen readers only announce the active
// photo on explicit user action.
//
// Slide changes scroll the track element itself (`scrollTo` with
// `left: slide.offsetLeft - track.offsetLeft`) rather than
// `scrollIntoView`, which would scroll the page vertically when the
// carousel is only partly on screen — the page would jerk every 5 s
// during autoplay.

const AUTOPLAY_MS = 5000;
const MANUAL_PAUSE_MS = 10000;

export function GlimpsesCarousel({ glimpses }: { glimpses: Glimpse[] }) {
  const sorted = [...glimpses].sort((a, b) => a.order - b.order);
  if (sorted.length < 3) return null;
  return <CarouselInner items={sorted} />;
}

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduce;
}

function CarouselInner({ items }: { items: Glimpse[] }) {
  const reduceMotion = useReduceMotion();
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  // `manual` turns true on user interaction; a timer flips it back to
  // false after 10 s so autoplay resumes. `hovering` / `focused` are
  // sticky pointer / focus flags.
  const [manual, setManual] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const expandBtnRef = useRef<HTMLButtonElement>(null);
  const manualTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bumpManual = useCallback(() => {
    setManual(true);
    if (manualTimerRef.current) clearTimeout(manualTimerRef.current);
    manualTimerRef.current = setTimeout(() => setManual(false), MANUAL_PAUSE_MS);
  }, []);

  // Scroll the track to a slide by index. Horizontal only — never
  // triggers a page scroll.
  const scrollToIndex = useCallback((n: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[n] as HTMLElement | undefined;
    if (!slide) return;
    const left = slide.offsetLeft - track.offsetLeft;
    track.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }, [reduceMotion]);

  const go = useCallback((i: number, isManual = true) => {
    const n = (i + items.length) % items.length;
    setIndex(n);
    scrollToIndex(n);
    if (isManual) bumpManual();
  }, [items.length, scrollToIndex, bumpManual]);

  // Track scroll -> index (also fires on autoplay scrollTo). The native
  // scroll event doesn't count as a manual interaction; it's just the
  // follow-up to a `go` call.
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
    // Any native pointer start on the track is a swipe start.
    const onPointerDown = () => { bumpManual(); };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("pointerdown", onPointerDown);
      cancelAnimationFrame(raf);
    };
  }, [items.length, bumpManual]);

  // IntersectionObserver for inView, plus visibilitychange for the tab.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => { for (const entry of entries) setInView(entry.isIntersecting); },
      { threshold: 0.2 }
    );
    obs.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => { obs.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  // Autoplay loop.
  useEffect(() => {
    if (reduceMotion) return;
    if (lightbox !== null) return;
    if (manual || hovering || focused || !inView || !tabVisible) return;
    const t = setInterval(() => {
      // Compute next index, update state, then scroll the track.
      const n = (index + 1) % items.length;
      setIndex(n);
      scrollToIndex(n);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [reduceMotion, lightbox, manual, hovering, focused, inView, tabVisible, items.length, index, scrollToIndex]);

  // Eager-load the current slide and its immediate neighbours; the rest
  // stay lazy. Window of 3 travels with the index, so a swipe to the
  // next photo never lands on a lazy-pending white box.
  const isEager = useCallback(
    (i: number) => {
      const prev = (index - 1 + items.length) % items.length;
      const next = (index + 1) % items.length;
      return i === index || i === prev || i === next;
    },
    [index, items.length]
  );

  const liveState = manual || hovering || focused ? "polite" : "off";

  const counterText = `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="glimpses-h"
    >
      <div className={styles.lap}>
        <div className={styles.lapLeft}>
          {/* Head: eyebrow + h2. On phone a counter floats to the right
             of the heading; laptop keeps the counter in the controls
             row below. */}
          <div className={styles.headTop}>
            <div>
              <p className={styles.eyebrow}>EKAA moments</p>
              <h2 id="glimpses-h" className={styles.heading}>
                Glimpses of <em className={styles.headingItalic}>EKAA</em>
              </h2>
            </div>
            <span className={styles.counterInline} aria-hidden="true">{counterText}</span>
          </div>

          <p className={styles.lead}>
            Explore the beautiful moments, workshops and transformative
            journeys from our community.
          </p>

          {/* Laptop-only controls row: prev / next 48 px circles + counter. */}
          <div className={styles.controls}>
            <button
              type="button"
              ref={prevBtnRef}
              className={`${styles.navCircle} ${styles.navCirclePrev}`}
              onClick={() => go(index - 1)}
              aria-label="Previous photo"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button
              type="button"
              className={`${styles.navCircle} ${styles.navCircleNext}`}
              onClick={() => go(index + 1)}
              aria-label="Next photo"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <span className={styles.counterLap} aria-hidden="true">{counterText}</span>
          </div>
        </div>

        <div className={styles.lapRight}>
          <div
            className={styles.frame}
            onPointerEnter={() => setHovering(true)}
            onPointerLeave={() => setHovering(false)}
            onFocusCapture={() => setFocused(true)}
            onBlurCapture={() => setFocused(false)}
          >
            <ul className={styles.track} ref={trackRef} aria-live={liveState}>
              {items.map((g, i) => (
                <li key={g.id} className={styles.slide} aria-hidden={i !== index ? "true" : undefined}>
                  {i === 0 ? (
                    <Image
                      src={g.image}
                      alt={g.alt}
                      width={1600}
                      height={900}
                      sizes="(min-width: 1100px) 60vw, 100vw"
                      className={styles.img}
                      priority
                    />
                  ) : (
                    <Image
                      src={g.image}
                      alt={g.alt}
                      width={1600}
                      height={900}
                      sizes="(min-width: 1100px) 60vw, 100vw"
                      className={styles.img}
                      loading={isEager(i) ? "eager" : "lazy"}
                    />
                  )}
                </li>
              ))}
            </ul>

            {/* Phone-only prev / next buttons overlaid on the frame edges.
               Hidden ≥ 1,100 — laptop uses the circle buttons in the
               controls row above. */}
            <button
              type="button"
              className={`${styles.framePhoneNav} ${styles.framePhoneNavPrev}`}
              onClick={() => go(index - 1)}
              aria-label="Previous photo"
            >
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button
              type="button"
              className={`${styles.framePhoneNav} ${styles.framePhoneNavNext}`}
              onClick={() => go(index + 1)}
              aria-label="Next photo"
            >
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>

          {/* Phone: slim progress bars under the photo, one per photo.
             Hidden on laptop. */}
          <ol className={styles.progress} aria-label="Photo navigation">
            {items.map((_, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-label={`Photo ${i + 1} of ${items.length}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`${styles.progressBar} ${i === index ? styles.progressBarActive : ""}`}
                  onClick={() => go(i)}
                />
              </li>
            ))}
          </ol>

          {/* Laptop: scrollable thumbnail row. Hidden on phone. */}
          <div className={styles.thumbs} aria-label="Photo thumbnails">
            {items.map((g, i) => (
              <button
                key={g.id}
                type="button"
                className={`${styles.thumb} ${i === index ? styles.thumbActive : ""}`}
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
              >
                <Image
                  src={g.image}
                  alt=""
                  width={320}
                  height={180}
                  sizes="120px"
                  className={styles.thumbImg}
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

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
