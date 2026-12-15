"use client";

import { useEffect, useRef, useState } from "react";
import worldDots from "@/content/world-dots.json";
import worldMap from "@/content/world-map.json";
import { StatsStrip } from "@/components/StatsStrip/StatsStrip";
import type { Stats } from "@/lib/types";
import styles from "./HomeMap.module.css";

type Props = { stats: Stats };

// Home — "EKAA around the world".
//
// Step 3 (16 Dec): the solid-fill map is retired. The land is sampled
// into ~4,800 small dots on a 5px grid (see scripts/build-world-dots
// — content/world-dots.json), the background is a cream-to-rose
// radial, routes from India to each centre and Hong Kong are rose→
// plum gradients that flow (stroke-dashoffset, 2.4s loop), and the
// three focus countries — Hong Kong, India, USA — carry both a soft
// rose radial glow and a staggered pulse ring. Label chips sit beside
// the plum markers. The heading reads "One institute. Six countries."
// and sits above a gold hairline, with StatsStrip below it inside the
// same rounded card.
//
// Reduced-motion: everything static, dots visible, no stroke-dashoffset
// loop, no pulse. The count-up still runs (separate animation loop).

const INDIA: [number, number] = [725.5, 184];
const PHASE = 2400; // ms — total build; numbers tick in whole digits.

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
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

export function HomeMap({ stats }: Props) {
  const reduceMotion = useReduceMotion();
  const [progress, setProgress] = useState(1);
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (reduceMotion) return;
    const el = sectionRef.current;
    if (!el) return;
    const run = () => {
      if (hasRunRef.current) return;
      hasRunRef.current = true;
      setProgress(0);
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / PHASE);
        setProgress(easeOut(t));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const rect = el.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.6 && rect.bottom > 0;
    if (alreadyInView) { run(); return; }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) { obs.disconnect(); run(); }
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduceMotion]);

  const centres = worldMap.pts.centres as unknown as [number, number][];
  const dots = worldMap.pts.dots as unknown as [number, number][];
  const hkPt = worldMap.pts.hk as unknown as [number, number][] | [number, number];
  const [hkX, hkY] = (Array.isArray(hkPt[0]) ? hkPt[0] : hkPt) as [number, number];
  const USA: [number, number] = [244, 126];
  const destinations: [number, number][] = [...centres, [hkX, hkY]];

  // Count-up: unchanged from the prior HomeMap (preserves the
  // Countries/Centres/Cities/Users ticks).
  const countFor = (key: string, target: number): number => {
    let t = progress;
    if (key === "country") t = Math.min(1, progress / 0.4);
    else if (key === "center") t = Math.min(1, Math.max(0, (progress - 0.15) / 0.55));
    else if (key === "city") t = Math.min(1, Math.max(0, (progress - 0.35) / 0.65));
    return Math.floor(target * easeOut(t));
  };
  const statsValues: Record<string, number> = {};
  for (const [key, target] of Object.entries(stats)) {
    if (typeof target === "number") statsValues[key] = countFor(key, target);
  }
  if (Object.keys(statsValues).length === 0) return null;

  // Therapist-city dot pop-in — 60ms apart per the brief.
  const dotOn = (i: number) => reduceMotion || progress * PHASE >= i * 60;

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className={styles.section}
      aria-labelledby="world-h"
    >
      <div className={styles.card}>
        <div className={styles.head}>
          <p className="eyebrow-p3">EKAA around the world</p>
          <h2 id="world-h" className={styles.heading}>
            One institute. <span className={styles.headingItalic}>Six countries.</span>
          </h2>
        </div>

        <div className={styles.mapWrap}>
          <svg
            viewBox={`0 0 ${worldDots.W} ${worldDots.H}`}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Map of EKAA's global presence"
            className={styles.map}
          >
            <defs>
              <linearGradient id="hm-route" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0">
                <stop offset="0" stopColor="#D36C67" />
                <stop offset="1" stopColor="#6E2D79" />
              </linearGradient>
              <radialGradient id="hm-glow" cx="0" cy="0" r="1" gradientUnits="objectBoundingBox">
                <stop offset="0" stopColor="#D36C67" stopOpacity=".35" />
                <stop offset="1" stopColor="#D36C67" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Radial glows under the three focus countries. */}
            {[[hkX, hkY], INDIA, USA].map(([x, y], i) => (
              <circle key={`glow-${i}`} cx={x} cy={y} r="60" fill="url(#hm-glow)" />
            ))}

            {/* Dot-matrix land — 4,800 small circles sampled on a 5px grid. */}
            <g fill="#D9C3C9">
              {(worldDots.dots as [number, number][]).map(([x, y], i) => (
                <circle key={`d${i}`} cx={x} cy={y} r="1.7" />
              ))}
            </g>

            {/* Routes from India to each centre + Hong Kong — rose→plum
               gradient dashed stroke, animating 2.4s. */}
            <g fill="none" stroke="url(#hm-route)" strokeWidth="1.4" strokeDasharray="6 5" className={styles.routes}>
              {destinations.map(([x, y], i) => (
                <line key={`r${i}`} x1={INDIA[0]} y1={INDIA[1]} x2={x} y2={y} />
              ))}
            </g>

            {/* Therapist-city rose dots — pop in 60 ms apart. */}
            <g fill="#D36C67">
              {dots.map(([x, y], i) => {
                const on = dotOn(i);
                return (
                  <circle
                    key={`td${i}`}
                    cx={x} cy={y}
                    r={on ? 2.5 : 0}
                    className={styles.cityDot}
                  />
                );
              })}
            </g>

            {/* Main centres — plum dot with white ring. */}
            <g>
              {centres.map(([x, y], i) => (
                <g key={`c${i}`}>
                  <circle cx={x} cy={y} r="5" fill="#fff" />
                  <circle cx={x} cy={y} r="3.4" fill="var(--plum)" />
                </g>
              ))}
            </g>

            {/* India + Hong Kong + USA markers. HK is largest and gets a
               plum-bordered white chip. */}
            <g>
              <circle cx={INDIA[0]} cy={INDIA[1]} r="6" fill="#fff" />
              <circle cx={INDIA[0]} cy={INDIA[1]} r="4" fill="var(--plum)" />
              <circle cx={USA[0]} cy={USA[1]} r="6" fill="#fff" />
              <circle cx={USA[0]} cy={USA[1]} r="4" fill="var(--plum)" />
              <circle cx={hkX} cy={hkY} r="7" fill="#fff" />
              <circle cx={hkX} cy={hkY} r="5" fill="var(--plum-deep)" />
            </g>
          </svg>

          {/* Pulse rings — HK plum, India + USA gold. Hidden under
             reduced motion. */}
          {!reduceMotion && (
            <>
              <span aria-hidden="true" className={`${styles.pulse} ${styles.pulseHk}`} style={{ left: `${(hkX / worldDots.W) * 100}%`, top: `${(hkY / worldDots.H) * 100}%` }} />
              <span aria-hidden="true" className={`${styles.pulse} ${styles.pulseIn}`} style={{ left: `${(INDIA[0] / worldDots.W) * 100}%`, top: `${(INDIA[1] / worldDots.H) * 100}%` }} />
              <span aria-hidden="true" className={`${styles.pulse} ${styles.pulseUs}`} style={{ left: `${(USA[0] / worldDots.W) * 100}%`, top: `${(USA[1] / worldDots.H) * 100}%` }} />
            </>
          )}

          {/* Label chips — HK on laptop, India + USA laptop only. */}
          <span aria-hidden="true" className={`${styles.chip} ${styles.chipHk}`} style={{ left: `${(hkX / worldDots.W) * 100}%`, top: `${(hkY / worldDots.H) * 100}%` }}>Hong Kong</span>
          <span aria-hidden="true" className={`${styles.chip} ${styles.chipIn}`} style={{ left: `${(INDIA[0] / worldDots.W) * 100}%`, top: `${(INDIA[1] / worldDots.H) * 100}%` }}>India</span>
          <span aria-hidden="true" className={`${styles.chip} ${styles.chipUs}`} style={{ left: `${(USA[0] / worldDots.W) * 100}%`, top: `${(USA[1] / worldDots.H) * 100}%` }}>USA</span>
        </div>

        {/* Stats inside the card, under a gold hairline. */}
        <div className={styles.statsStripWrap}>
          <StatsStrip stats={stats} values={statsValues} />
        </div>

        {/* Phone-only compact trio: 6 / 27 / 457. */}
        <div className={styles.phoneStats}>
          <div><b className={styles.phoneNum}>{statsValues.country ?? ""}</b><span className={styles.phoneLabel}>Countries</span></div>
          <div><b className={styles.phoneNum}>{statsValues.city ?? ""}</b><span className={styles.phoneLabel}>Cities</span></div>
          <div><b className={styles.phoneNum}>{statsValues.therapists ?? ""}</b><span className={styles.phoneLabel}>Therapists</span></div>
        </div>
      </div>
    </section>
  );
}
