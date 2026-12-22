"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Glimpse } from "@/lib/types";
import styles from "./GlimpsesCarousel.module.css";

// "Glimpses of EKAA" photo carousel.
//
// Phone / tablet (<1,100): a full-bleed swipe strip where the next
// photo peeks in. Slides are min(334px, 86vw) on phone and 318 px on
// tablet, scroll-snap-align: start, with the first photo lined up
// with the heading. An end spacer lets the LAST photo also snap to
// start — otherwise the counter would top out before 11/11.
// Laptop (≥1,100): one photo at a time inside a 22 px-radius frame
// sitting on a lilac backdrop (::before on the right column). A left
// column holds the eyebrow, h2 48 px, lead and the circle controls.
//
// Autoplay: advances every 5 s on every width. Pauses on pointer
// hover, keyboard focus, for 10 s after any manual interaction (swipe
// / dot / arrow), when the section scrolls off-screen, and when the
// browser tab is hidden. Hard-disabled under prefers-reduced-motion.
// Slide changes scroll the track element itself (`scrollTo`) rather
// than `scrollIntoView`, which would scroll the page vertically.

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
  const [manual, setManual] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const manualTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bumpManual = useCallback(() => {
    setManual(true);
    if (manualTimerRef.current) clearTimeout(manualTimerRef.current);
    manualTimerRef.current = setTimeout(() => setManual(false), MANUAL_PAUSE_MS);
  }, []);

  // Slide elements excluding the end spacer.
  const getSlides = useCallback((): HTMLElement[] => {
    const track = trackRef.current;
    if (!track) return [];
    return Array.from(track.querySelectorAll<HTMLElement>("[data-slide]"));
  }, []);

  // Scroll the track so slide N lands on the strip's left padding
  // (which is where the first slide sits at scrollLeft 0). Horizontal
  // scroll only — never scrolls the page.
  const scrollToIndex = useCallback((n: number) => {
    const track = trackRef.current;
    const slides = getSlides();
    const slide = slides[n];
    const first = slides[0];
    if (!track || !slide || !first) return;
    const left = slide.offsetLeft - first.offsetLeft;
    track.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }, [reduceMotion, getSlides]);

  const go = useCallback((i: number, isManual = true) => {
    const n = (i + items.length) % items.length;
    setIndex(n);
    scrollToIndex(n);
    if (isManual) bumpManual();
  }, [items.length, scrollToIndex, bumpManual]);

  // Track scroll -> index. Pick the slide whose left edge is nearest
  // the current scroll position (not scrollLeft/clientWidth). Works
  // on laptop too, where slide width equals the track width.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const slides = getSlides();
        if (slides.length === 0) return;
        const base = slides[0].offsetLeft;
        const target = track.scrollLeft;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < slides.length; i++) {
          const d = Math.abs(slides[i].offsetLeft - base - target);
          if (d < bestDist) { bestDist = d; best = i; }
        }
        setIndex(best);
      });
    };
    const onPointerDown = () => { bumpManual(); };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("pointerdown", onPointerDown);
      cancelAnimationFrame(raf);
    };
  }, [bumpManual, getSlides]);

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
    if (manual || hovering || focused || !inView || !tabVisible) return;
    const t = setInterval(() => {
      const n = (index + 1) % items.length;
      setIndex(n);
      scrollToIndex(n);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [reduceMotion, manual, hovering, focused, inView, tabVisible, items.length, index, scrollToIndex]);

  // Eager-load the current slide and its immediate neighbours.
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
        <div className={styles.left}>
          <div className={styles.headRow}>
            <div className={styles.headText}>
              <p className={styles.eyebrow}>EKAA moments</p>
              <h2 id="glimpses-h" className={styles.heading}>
                Glimpses of <em className={styles.headingItalic}>EKAA</em>
              </h2>
            </div>
            <span className={styles.counter} aria-hidden="true">{counterText}</span>
          </div>

          <p className={styles.lead}>
            Explore the beautiful moments, workshops and transformative
            journeys from our community.
          </p>

          <div className={styles.controls}>
            <button
              type="button"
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

        <div
          className={styles.right}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={() => setFocused(false)}
        >
          <div className={styles.frame}>
            <ul className={styles.track} ref={trackRef} aria-live={liveState}>
              {items.map((g, i) => (
                <li
                  key={g.id}
                  data-slide
                  className={styles.slide}
                  aria-hidden={i !== index ? "true" : undefined}
                >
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
              {/* End spacer so the LAST photo can snap to start on the
                 swipe strip. Hidden on laptop (one slide = one track). */}
              <li aria-hidden="true" className={styles.endSpacer} />
            </ul>
          </div>

          {/* Phone + tablet: slim progress bars inside the column. */}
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

          {/* Laptop: scrollable thumbnail row. */}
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
    </section>
  );
}
