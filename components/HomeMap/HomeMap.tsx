"use client";

import { useEffect, useRef, useState } from "react";
import worldMap from "@/content/world-map.json";
import { StatsStrip } from "@/components/StatsStrip/StatsStrip";
import type { Stats } from "@/lib/types";
import styles from "./HomeMap.module.css";

type Props = { stats: Stats };

// P3 §4.1 section 4 "EKAA around the world".
// - Inline SVG, Natural Earth projection, viewBox 0 0 1000 436.
// - Land, borders and highlighted-country paths from content/world-map.json.
// - Part 5 §1.4: lines originate at India, not Hong Kong. The story is
//   "EKAA began in India and spread outward — to the USA, UAE, Hong Kong,
//   China, Singapore, Nigeria and beyond." Hong Kong is still the largest,
//   labelled marker.
// - Staged reveal (once, when in view):
//     0.00–0.40   branch countries fade in; "Countries" counts up
//     0.00–1.00   "Trainers", "Therapists", "Users" tick in parallel
//     0.15–0.70   main centres + lines from India stage in order;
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
  // `pts.hk` is stored as `[[x, y]]` (array of one point); unwrap.
  const hkPt = worldMap.pts.hk as unknown as [number, number][] | [number, number];
  const [hkX, hkY] = (Array.isArray(hkPt[0]) ? hkPt[0] : hkPt) as [number, number];
  // Part 5 §1.4: India is the origin. Position = centre of the
  // `hi["356"]` India outline's bounding box in world-map.json
  // (bbox x 687-764, y 139-229 → centre 725.5, 184).
  const inX = 725.5;
  const inY = 184;
  // Destinations the lines fan out to — all main centres plus Hong Kong.
  // If a centre happens to share the India coordinate the line is
  // zero-length and invisible, which is the right behaviour.
  const destinations: [number, number][] = [...centres, [hkX, hkY]];

  const highlightOpacity = Math.min(1, progress / 0.4);

  const centreSlice = (i: number) => {
    const span = 0.55; // 0.15 → 0.70
    const start = 0.15 + (span * i) / Math.max(1, centres.length);
    return Math.min(1, Math.max(0, (progress - start) / 0.12));
  };

  const destinationSlice = (i: number) => {
    const span = 0.55; // 0.15 → 0.70
    const start = 0.15 + (span * i) / Math.max(1, destinations.length);
    return Math.min(1, Math.max(0, (progress - start) / 0.12));
  };

  const inSlice = Math.min(1, Math.max(0, progress / 0.15));

  const dotSlice = (i: number) => {
    const span = 0.65; // 0.35 → 1.00
    const start = 0.35 + (span * i) / Math.max(1, dots.length);
    return Math.min(1, Math.max(0, (progress - start) / 0.08));
  };

  const hkSlice = Math.min(1, Math.max(0, (progress - 0.05) / 0.15));

  // Count-ups: Countries ticks in 0.0-0.4, Centres 0.15-0.7, Cities
  // 0.35-1.0, Trainers/Therapists/Users across the full span. Pre-compute
  // the per-key current value from `progress` and hand the map to
  // StatsStrip, which renders the digits.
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
  // Empty-stats guard. Previously lived in HomeMap before the StatsStrip
  // extraction; restored so an unconfigured stats block hides the whole
  // "EKAA around the world" section rather than rendering a lone map
  // without its numbers.
  if (Object.keys(statsValues).length === 0) return null;

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className={styles.section}
      aria-labelledby="world-h"
    >
      {/* Phone/tablet compact card — 190px, world-light.svg faded behind
         a cream gradient, 3 stats and the "Now reaching Hong Kong →"
         link. Hidden ≥1100px; the full map below takes over. */}
      <a href="/about#presence" className={styles.phoneCard} aria-label="EKAA around the world">
        <img
          src="/assets/media/world-light.svg"
          alt=""
          className={styles.phoneCardMap}
          aria-hidden="true"
        />
        <div aria-hidden="true" className={styles.phoneCardOverlay} />
        <span aria-hidden="true" className={styles.phoneCardPulse} />
        <span aria-hidden="true" className={styles.phoneCardMarker} />
        <div className={styles.phoneCardBody}>
          <p className={styles.phoneCardEyebrow}>EKAA around the world</p>
          <div className={styles.phoneCardStats}>
            <b className={styles.phoneCardNum}>{stats.country ?? ""}</b>
            <b className={styles.phoneCardNum}>{stats.city ?? ""}</b>
            <b className={styles.phoneCardNum}>{stats.therapists ?? ""}</b>
            <span className={styles.phoneCardLabel}>Countries</span>
            <span className={styles.phoneCardLabel}>Cities</span>
            <span className={styles.phoneCardLabel}>Therapists</span>
          </div>
          <span className={styles.phoneCardCta}>Now reaching Hong Kong →</span>
        </div>
      </a>

      <div className={styles.head}>
        <p className="eyebrow-p3">EKAA around the world</p>
        <h2 id="world-h" className={styles.heading}>
          A global institute, now reaching <span className={styles.headingItalic}>Hong Kong.</span>
        </h2>
        <p className={styles.sub}>EKAA began in India and grew outward. Hong Kong is the newest home.</p>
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

          {/* Part 5 §1.4: lines originate at India, not Hong Kong.
             India → USA, UAE, Hong Kong, China, Singapore and the rest.
             Each line grows from India towards its destination as that
             destination pops in. */}
          {destinations.map(([x, y], i) => {
            const s = destinationSlice(i);
            const cx = inX + (x - inX) * s;
            const cy = inY + (y - inY) * s;
            return (
              <line
                key={`line-${i}`}
                x1={inX}
                y1={inY}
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

          {/* India — the origin marker, labelled; ramps in first.
             The label sits below-left of the marker with a paper halo
             behind the text so it doesn't collide with the lines
             fanning out from India to every centre. */}
          <g>
            <circle cx={inX} cy={inY} r={6 * inSlice} fill="rgba(110,45,121,.18)" />
            <circle cx={inX} cy={inY} r={3 * inSlice} fill="var(--plum)" />
            <text
              x={inX - 18}
              y={inY + 18}
              fontSize="12"
              fontFamily="Lora, Georgia, serif"
              textAnchor="end"
              paintOrder="stroke"
              stroke="var(--paper)"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="var(--hull)"
              opacity={inSlice}
            >
              India
            </text>
          </g>

          {/* Hong Kong — the largest marker, labelled; ramps in early. */}
          <g>
            <circle cx={hkX} cy={hkY} r={7 * hkSlice} fill="rgba(110,45,121,.22)" />
            <circle cx={hkX} cy={hkY} r={3.4 * hkSlice} fill="var(--plum)" />
            <text
              x={hkX + 9}
              y={hkY + 4}
              fontSize="12"
              fontFamily="Lora, Georgia, serif"
              paintOrder="stroke"
              stroke="var(--paper)"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="var(--hull)"
              opacity={hkSlice}
            >
              Hong Kong
            </text>
          </g>
        </svg>

        {/* Pulse rings — Hong Kong (plum), India (gold) and the USA (gold).
           Staggered animation per docs/design/home-laptop.html. */}
        {!reduceMotion && (
          <>
            <span aria-hidden="true" className={`${styles.pulse} ${styles.pulseHk}`} style={{ left: `${(hkX / 1000) * 100}%`, top: `${(hkY / 436) * 100}%` }} />
            <span aria-hidden="true" className={`${styles.pulse} ${styles.pulseIn}`} style={{ left: `${(inX / 1000) * 100}%`, top: `${(inY / 436) * 100}%` }} />
            <span aria-hidden="true" className={`${styles.pulse} ${styles.pulseUs}`} style={{ left: `24.4%`, top: `28.9%` }} />
          </>
        )}

        <ul className={styles.legend} aria-label="Map key">
          <li><span className={`${styles.swatch} ${styles.swatchCentre}`} />Main centres</li>
          <li><span className={`${styles.swatch} ${styles.swatchDot}`} />Therapist cities</li>
          <li><span className={`${styles.swatch} ${styles.swatchHi}`} />Highlighted countries</li>
        </ul>
      </div>

      {/* Step 0 (16 Dec): wrap the StatsStrip so visibility is toggled
         by one wrapper class instead of overriding `display` on the
         component's internal grid. */}
      <div className={styles.statsStripWrap}>
        <StatsStrip stats={stats} values={statsValues} />
      </div>
    </section>
  );
}
