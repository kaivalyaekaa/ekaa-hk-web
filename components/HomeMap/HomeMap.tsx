"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import worldMap from "@/content/world-map-v2.json";
import { StatsStrip } from "@/components/StatsStrip/StatsStrip";
import type { Stats } from "@/lib/types";
import styles from "./HomeMap.module.css";

type Props = { stats: Stats };

// Home — EKAA around the world.
//
// All sizes: full-width lilac band, no card. Laptop (≥1,100): left
// column — eyebrow, h2 46 px, sub-line, nine chips. Right column —
// the whole-world map with dots for the nine countries and regions,
// Hong Kong highlighted. Under both, a gold hairline above and below
// six stats in one row (52 px numbers), then a centred closing line
// + solid plum button.
// Tablet (700-1,099): same text/map grid in a 720 column with pills
// wrapping under the heading; six stats in one row; outline button
// at natural width.
// Phone (<700): h2 → sideways-scrolling pills → map → 3×2 stats →
// full-width outline button.
//
// The map's land loses its drop shadow and switches to a lilac-tinted
// fill (#E3D2E6 with white .7 px borders) that reads on the band.
// Highlighted countries, arcs, markers, pulses and the count-up are
// unchanged. `Mainland China` is the pill label; marker and
// highlighted-country keys stay `China`.

const INDIA_KEY = "India";
const PHASE = 2400;

const ROUTE_TARGETS = [
  "Hong Kong",
  "Singapore",
  "UAE",
  "China",
  "Iran",
  "Nigeria",
  "USA",
  "Colombia",
] as const;

// Quadratic Bézier control points — control = midpoint with y
// adjusted up so each arc curves above the direct line from India.
const CONTROLS: Record<string, [number, number]> = {
  "Hong Kong": [761.1, 236.2],
  "Singapore": [746.7, 270.9],
  "UAE":       [678.9, 250.7],
  "China":     [764.3, 200.3],
  "Iran":      [673.5, 225.5],
  "Nigeria":   [606.5, 234.5],
  "USA":       [468.4, 178.1],
  "Colombia":  [498.4, 213.8],
};

const COUNTRIES: Array<{ key: string; label: string }> = [
  { key: "India", label: "India" },
  { key: "USA", label: "USA" },
  { key: "UAE", label: "UAE" },
  { key: "China", label: "Mainland China" },
  { key: "Hong Kong", label: "Hong Kong" },
  { key: "Nigeria", label: "Nigeria" },
  { key: "Colombia", label: "Colombia" },
  { key: "Iran", label: "Iran" },
  { key: "Singapore", label: "Singapore" },
];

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

function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1099.98px)");
    setPhone(mq.matches);
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return phone;
}

function arcPath(from: [number, number], to: [number, number], c: [number, number]): string {
  return `M${from[0]} ${from[1]} Q ${c[0]} ${c[1]} ${to[0]} ${to[1]}`;
}

export function HomeMap({ stats }: Props) {
  const reduceMotion = useReduceMotion();
  const phone = usePhone();
  const [progress, setProgress] = useState(1);
  const [animate, setAnimate] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (reduceMotion) return;
    const el = sectionRef.current;
    if (!el) return;
    const run = () => {
      if (hasRunRef.current) return;
      hasRunRef.current = true;
      setAnimate(true);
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
    const already = rect.top < window.innerHeight * 0.6 && rect.bottom > 0;
    if (already) { run(); return; }
    const obs = new IntersectionObserver(
      (entries) => { for (const e of entries) if (e.isIntersecting) { obs.disconnect(); run(); } },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduceMotion]);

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

  const markers = worldMap.markers as Record<string, { x: number; y: number }>;
  const highlighted = worldMap.highlighted as Record<string, string>;
  const india = markers[INDIA_KEY];
  const viewBox = worldMap.viewBox;
  const rPlum = phone ? 11 : 6.5;
  const rHk   = phone ? 13 : 8;
  const rHalo = phone ? 24 : 18;

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className={`${styles.section} ${animate ? styles.animate : ""}`}
      aria-labelledby="world-h"
    >
      <div className={styles.inner}>
        {/* Top block: text column + map column (laptop/tablet two-col,
           phone stacks text above map). */}
        <div className={styles.top}>
          <div className={styles.text}>
            <p className={styles.eyebrow}>EKAA around the world</p>
            <h2 id="world-h" className={styles.heading}>
              Different cultures.{" "}
              <em className={styles.headingItalic}>One human mind.</em>
            </h2>
            <p className={styles.sub}>
              Across continents, EKAA brings people together through the
              study of the human mind, clinical hypnotherapy and
              experiential learning.
            </p>

            <ul className={styles.countries} aria-label="Countries and regions where EKAA operates">
              {COUNTRIES.map((c) => (
                <li
                  key={c.key}
                  className={c.key === "Hong Kong" ? styles.pillHk : undefined}
                >
                  {c.label}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.map}>
            <svg viewBox={viewBox} role="img" aria-label="World map with EKAA's countries and regions marked, Hong Kong highlighted">
              <defs>
                <linearGradient id="hm-g" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#D36C67" />
                  <stop offset="1" stopColor="#6E2D79" />
                </linearGradient>
                <linearGradient id="hm-hi" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#D9A6C4" />
                  <stop offset="1" stopColor="#B98BB8" />
                </linearGradient>
                <filter id="hm-blur"><feGaussianBlur stdDeviation="2.5" /></filter>
                <radialGradient id="hm-halo">
                  <stop offset="0" stopColor="#D36C67" stopOpacity=".38" />
                  <stop offset="1" stopColor="#D36C67" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Land — flat on the lilac band, no drop shadow. */}
              <path className={styles.land} d={worldMap.land} />

              {/* Highlighted countries fill */}
              {Object.entries(highlighted).map(([name, d]) => (
                <path key={name} className={styles.hi} d={d} />
              ))}

              {/* Rose radial halos under each marker */}
              {Object.entries(markers).map(([name, m]) => {
                const big = name === "India" || name === "Hong Kong";
                return <circle key={`halo-${name}`} cx={m.x} cy={m.y} r={big ? 72 : 48} fill="url(#hm-halo)" />;
              })}

              {/* Dashed arcs from India to each other marker. */}
              <g>
                {ROUTE_TARGETS.map((name) => {
                  const t = markers[name];
                  const c = CONTROLS[name];
                  return <path key={`glow-${name}`} className={styles.arcGlow} d={arcPath([india.x, india.y], [t.x, t.y], c)} />;
                })}
              </g>
              <g>
                {ROUTE_TARGETS.map((name, i) => {
                  const t = markers[name];
                  const c = CONTROLS[name];
                  return (
                    <path
                      key={`arc-${name}`}
                      className={styles.arc}
                      d={arcPath([india.x, india.y], [t.x, t.y], c)}
                      style={{ animationDelay: `${0.30 + i * 0.25}s` }}
                    />
                  );
                })}
              </g>

              {/* Travelling lights along each arc. */}
              {!reduceMotion && (
                <g>
                  {ROUTE_TARGETS.map((name, i) => {
                    const t = markers[name];
                    const c = CONTROLS[name];
                    const p = arcPath([india.x, india.y], [t.x, t.y], c);
                    return (
                      <circle
                        key={`tr-${name}`}
                        className={styles.tr}
                        r="3.4"
                        fill="#fff"
                        stroke="#6E2D79"
                        strokeWidth="1.6"
                        style={{ offsetPath: `path('${p}')`, animationDelay: `${2.20 + i * 0.45}s` } as React.CSSProperties}
                      />
                    );
                  })}
                </g>
              )}

              {/* Markers. Hong Kong keeps its soft ring on top. */}
              <g>
                {Object.entries(markers).map(([name, m], i) => {
                  const isHk = name === "Hong Kong";
                  return (
                    <g key={`cen-${name}`} className={styles.cen} style={{ animationDelay: `${0.20 + i * 0.10}s` }}>
                      <circle cx={m.x} cy={m.y} r={rHalo} fill="#D36C67" opacity=".22" />
                      {isHk && (
                        <circle
                          cx={m.x}
                          cy={m.y}
                          r={rHk + 6}
                          fill="none"
                          stroke="#6E2D79"
                          strokeOpacity=".4"
                          strokeWidth="1.2"
                        />
                      )}
                      <circle
                        cx={m.x}
                        cy={m.y}
                        r={isHk ? rHk : rPlum}
                        fill={isHk ? "#4A164A" : "#6E2D79"}
                        stroke="#fff"
                        strokeWidth={phone ? 3.2 : 2.4}
                      />
                    </g>
                  );
                })}
              </g>

              {/* Pulses: Hong Kong + India only. */}
              {!reduceMotion && (
                <g>
                  <circle className={styles.pulse} cx={markers["Hong Kong"].x} cy={markers["Hong Kong"].y} r="16" />
                  <circle className={styles.pulse} cx={india.x} cy={india.y} r="12" style={{ animationDelay: ".9s" }} />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Stats — hairline above (and below on laptop). */}
        <div className={styles.statsStripWrap}>
          <StatsStrip stats={stats} values={statsValues} />
        </div>

        {/* Closing line (laptop only) + CTA. */}
        <div className={styles.closing}>
          <p className={styles.closingLine}>
            Begin your learning journey in Hong Kong. Become part of a
            global community.
          </p>
          <Link href="/about" className={`btn--p3 ${styles.closingCta}`}>
            Discover the EKAA journey →
          </Link>
        </div>
      </div>
    </section>
  );
}
