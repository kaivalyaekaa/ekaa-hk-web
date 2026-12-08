"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import worldMap from "@/content/world-map.json";
import type { Stats } from "@/lib/types";
import styles from "./HomeMap.module.css";

type Props = { stats: Stats };

// P3 §4.1 section 4 "EKAA around the world".
// - Inline SVG, Natural Earth projection, viewBox 0 0 1000 436.
// - Land, borders and highlighted-country paths from content/world-map.json.
// - Staged reveal (once, when in view):
//     0.00–0.40   branch countries fade in; "Countries" counts up
//     0.00–1.00   "Trainers", "Therapists", "Users" tick in parallel
//     0.15–0.70   main centres + lines from Hong Kong stage in order;
//                 "Centres" counts up
//     0.35–1.00   gold therapist-city dots pop in one by one;
//                 "Cities" counts up
// - If the section is already in view on first paint (desktop with short
//   page, mobile with little above), the animation plays once. Reduced-
//   motion viewers see the finished state with no animation.

const DURATION = 2400; // ms — total build; numbers tick in whole digits.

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
  const rows = useMemo(
    () =>
      [
        { key: "country", label: "Countries", value: stats.country },
        { key: "city", label: "Cities", value: stats.city },
        { key: "center", label: "Centres", value: stats.center },
        { key: "trainers", label: "Trainers", value: stats.trainers },
        { key: "therapists", label: "Therapists", value: stats.therapists },
        { key: "users", label: "Users", value: stats.users },
      ].filter((r) => typeof r.value === "number") as Array<{
        key: string;
        label: string;
        value: number;
      }>,
    [stats]
  );

  const reduceMotion = useReduceMotion();

  // `progress` runs from 0 to 1. Initial 1 = fully rendered (SSR + no-JS get
  // the finished state). On mount we check: if already in view, reset to 0
  // and animate. If not in view, keep final state and arm an observer that
  // resets+animates on first entry. Reduced-motion keeps final from mount.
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
        const t = Math.min(1, (now - start) / DURATION);
        setProgress(easeOut(t));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const rect = el.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.6 && rect.bottom > 0;
    if (alreadyInView) {
      run();
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            obs.disconnect();
            run();
          }
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduceMotion]);

  // ---- derived visibility per phase ----------------------------------------
  // Phase thresholds mirror the brief's sequence. Each centre / dot reveals
  // when the shared progress crosses its allocated slice.
  const hi = worldMap.hi as Record<string, string>;
  const centres = worldMap.pts.centres as unknown as [number, number][];
  const dots = worldMap.pts.dots as unknown as [number, number][];
  const [hkX, hkY] = worldMap.pts.hk as unknown as [number, number];

  const highlightOpacity = Math.min(1, progress / 0.4);

  const centreSlice = (i: number) => {
    const span = 0.55; // 0.15 → 0.70
    const start = 0.15 + (span * i) / Math.max(1, centres.length);
    return Math.min(1, Math.max(0, (progress - start) / 0.12));
  };

  const dotSlice = (i: number) => {
    const span = 0.65; // 0.35 → 1.00
    const start = 0.35 + (span * i) / Math.max(1, dots.length);
    return Math.min(1, Math.max(0, (progress - start) / 0.08));
  };

  const hkSlice = Math.min(1, Math.max(0, (progress - 0.05) / 0.15));

  // Count-ups: Countries ticks in 0.0-0.4, Centres 0.15-0.7, Cities
  // 0.35-1.0, Trainers/Therapists/Users across the full span.
  const countFor = (key: string, target: number): number => {
    let t = progress;
    if (key === "country") t = Math.min(1, progress / 0.4);
    else if (key === "center") t = Math.min(1, Math.max(0, (progress - 0.15) / 0.55));
    else if (key === "city") t = Math.min(1, Math.max(0, (progress - 0.35) / 0.65));
    return Math.floor(target * easeOut(t));
  };

  if (rows.length === 0) return null;

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className={styles.section}
      aria-labelledby="world-h"
    >
      <div className={styles.head}>
        <p className="eyebrow-p3">A community that has grown one person at a time</p>
        <h2 id="world-h" className={styles.heading}>
          EKAA around <span className={styles.headingItalic}>the world</span>
        </h2>
      </div>

      <div className={styles.mapWrap}>
        <svg
          viewBox="0 0 1000 436"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Map of EKAA's global presence"
          className={styles.map}
        >
          <path d={worldMap.land} fill="var(--card)" />
          <path d={worldMap.borders} stroke="rgba(106,29,4,.14)" strokeWidth=".6" fill="none" />
          {Object.values(hi).map((d, i) => (
            <path
              key={i}
              d={d}
              fill="rgba(110,45,121,.12)"
              opacity={highlightOpacity}
            />
          ))}

          {/* Lines from Hong Kong to each main centre — drawn as the centre
             pops in. Using the same slice so the pair feels like a single
             gesture. */}
          {centres.map(([x, y], i) => {
            const s = centreSlice(i);
            const cx = hkX + (x - hkX) * s;
            const cy = hkY + (y - hkY) * s;
            return (
              <line
                key={`line-${i}`}
                x1={hkX}
                y1={hkY}
                x2={cx}
                y2={cy}
                stroke="rgba(110,45,121,.45)"
                strokeWidth=".6"
                strokeDasharray="1.5 2"
                opacity={s}
              />
            );
          })}

          {/* Therapist-city dots */}
          {dots.map(([x, y], i) => {
            const s = dotSlice(i);
            return (
              <circle
                key={`dot-${i}`}
                cx={x}
                cy={y}
                r={1.6 * s}
                fill="var(--gold-deep)"
                opacity={s}
              />
            );
          })}

          {/* Main centres */}
          {centres.map(([x, y], i) => {
            const s = centreSlice(i);
            return (
              <g key={`c-${i}`} opacity={s}>
                <circle cx={x} cy={y} r={4 * s} fill="rgba(110,45,121,.25)" />
                <circle cx={x} cy={y} r={2.2 * s} fill="var(--plum)" />
              </g>
            );
          })}

          {/* Hong Kong — the largest marker, labelled; ramps in early. */}
          <g>
            <circle cx={hkX} cy={hkY} r={7 * hkSlice} fill="rgba(110,45,121,.22)" />
            <circle cx={hkX} cy={hkY} r={3.4 * hkSlice} fill="var(--plum)" />
            <text
              x={hkX + 9}
              y={hkY + 4}
              fontSize="10"
              fontFamily="Lora, Georgia, serif"
              fill="var(--hull)"
              opacity={hkSlice}
            >
              Hong Kong
            </text>
          </g>
        </svg>

        <ul className={styles.legend} aria-label="Map key">
          <li><span className={`${styles.swatch} ${styles.swatchCentre}`} />Main centres</li>
          <li><span className={`${styles.swatch} ${styles.swatchDot}`} />Therapist cities</li>
          <li><span className={`${styles.swatch} ${styles.swatchHi}`} />Highlighted countries</li>
        </ul>
      </div>

      <ul className={styles.stats}>
        {rows.map((r) => (
          <li key={r.label} className={styles.statRow}>
            <span className={styles.statNum}>
              {countFor(r.key, r.value).toLocaleString("en-HK")}
            </span>
            <span className={styles.statLabel}>{r.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
