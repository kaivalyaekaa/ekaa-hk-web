"use client";

import { useEffect, useRef, useState } from "react";
import worldMap from "@/content/world-map-v2.json";
import { StatsStrip } from "@/components/StatsStrip/StatsStrip";
import type { Stats } from "@/lib/types";
import styles from "./HomeMap.module.css";

type Props = { stats: Stats };

// Home — "EKAA around the world".
//
// 16 Dec 2026 rebuild. Replaces the dot-matrix map. Spec:
// docs/design/map-laptop.html. Data: content/world-map-v2.json
// (land path, seven highlighted countries, nine marker positions,
// viewBox "90 95 870 340"). Hong Kong and Singapore are markers only
// because at d3-geo .scale(160) their land polygons are smaller than
// the stroke that would outline them.
//
// Card: cream → rose → plum wash with a faint dot grid masked to the
// centre, gold hairline, soft shadow. Land fills #E9D9DC with a drop
// shadow; the seven highlighted countries carry the rose→plum
// gradient `hiG`. Nine markers: plum r 6.5 with white ring, Hong Kong
// r 8 in plum-deep. Routes are quadratic curves from India to each of
// the other eight (control point lifted upwards per the spec); the
// `arc` strokes draw in once, staggered 250 ms; `tr` is a small
// white/plum circle that travels along each route in a 3.6 s loop.
//
// Phone (<1,100): same whole-world viewBox so all nine country dots
// stay visible. The chips row is reduced to Hong Kong only — the
// country pill list under the map already names all nine, so the
// chips would just crowd the map. Marker radii are scaled up on
// phone so the dots render at least 8 px on a 360 px screen (the
// SVG stretches the viewBox 870 → ~328 CSS, so a raw r = 6.5 would
// paint as 4.9 px; r = 11 lands at ~8 px).
//
// Reduced motion: every element rendered in its final state, no
// animation. Count-up still runs.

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

type ChipSpec = {
  key: string;
  label: string;
  x: number;
  y: number;
  w: number;
  phone?: boolean;
  darkFill?: boolean;
};

// Chip positions and widths copied verbatim from docs/design/map-laptop.html
// so the text sits a consistent distance from each marker (chips rendered
// as SVG so they share the map's transform).
const CHIPS: ChipSpec[] = [
  { key: "India",     label: "India",     x: 675.0, y: 291.7, w: 57 },
  { key: "USA",       label: "USA",       x: 212.2, y: 177.3, w: 42 },
  { key: "UAE",       label: "UAE",       x: 598.1, y: 225.2, w: 42 },
  { key: "China",     label: "China",     x: 837.1, y: 176.3, w: 57 },
  { key: "Hong Kong", label: "Hong Kong", x: 836.8, y: 252.1, w: 87, phone: true, darkFill: true },
  { key: "Nigeria",   label: "Nigeria",   x: 473.5, y: 325.8, w: 72 },
  { key: "Colombia",  label: "Colombia",  x: 253.6, y: 330.8, w: 79 },
  { key: "Iran",      label: "Iran",      x: 587.9, y: 187.2, w: 50 },
  { key: "Singapore", label: "Singapore", x: 805.9, y: 326.2, w: 87 },
];

// Quadratic Bézier control points lifted upward per the spec's
// "lift rule" — control = midpoint with y adjusted up so each arc
// curves above the direct line from India.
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

const COUNTRIES = [
  "India", "USA", "UAE", "China", "Hong Kong",
  "Nigeria", "Colombia", "Iran", "Singapore",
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
  // Whole-world viewBox at every width — the earlier phone crop
  // ("560 150 420 230") hid five of the nine countries.
  const viewBox = worldMap.viewBox;
  // Marker radii — bumped on phone so the smallest dot reads ≥ 8 px
  // on a 360 px screen (328 CSS wide → viewBox scale ≈ 0.377).
  const rPlum = phone ? 11 : 6.5;
  const rHk   = phone ? 13 : 8;
  const rHalo = phone ? 24 : 18;

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className={`${styles.section} ${animate ? styles.animate : ""}`}
      aria-labelledby="world-h"
    >
      <div className={styles.card}>
        <div className={styles.grid} aria-hidden="true" />

        <div className={styles.head}>
          <div>
            <p className={`eyebrow-p3 ${styles.eyebrow}`}>EKAA around the world</p>
            <h2 id="world-h" className={styles.heading}>
              One institute. <em className={styles.headingItalic}>Nine countries.</em>
            </h2>
          </div>
          <div className={styles.legend}>
            <span><i className={styles.legDot} />EKAA centres</span>
            <span><i className={styles.legRect} />Countries with EKAA</span>
          </div>
        </div>

        <div className={styles.map}>
          <svg viewBox={viewBox} role="img" aria-label="EKAA's nine countries">
            <defs>
              <linearGradient id="hm-g" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#D36C67" />
                <stop offset="1" stopColor="#6E2D79" />
              </linearGradient>
              <linearGradient id="hm-hi" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#D9A6C4" />
                <stop offset="1" stopColor="#B98BB8" />
              </linearGradient>
              <filter id="hm-soft" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#6A1D04" floodOpacity=".12" />
              </filter>
              <filter id="hm-cs" x="-20%" y="-40%" width="140%" height="180%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#4A164A" floodOpacity=".18" />
              </filter>
              <filter id="hm-blur"><feGaussianBlur stdDeviation="2.5" /></filter>
              <radialGradient id="hm-halo">
                <stop offset="0" stopColor="#D36C67" stopOpacity=".38" />
                <stop offset="1" stopColor="#D36C67" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Land */}
            <g filter="url(#hm-soft)">
              <path className={styles.land} d={worldMap.land} />
            </g>

            {/* Highlighted countries */}
            {Object.entries(highlighted).map(([name, d]) => (
              <path key={name} className={styles.hi} d={d} />
            ))}

            {/* Rose radial halos */}
            {Object.entries(markers).map(([name, m]) => {
              const big = name === "India" || name === "Hong Kong";
              return <circle key={`halo-${name}`} cx={m.x} cy={m.y} r={big ? 72 : 48} fill="url(#hm-halo)" />;
            })}

            {/* Arc glows */}
            <g>
              {ROUTE_TARGETS.map((name) => {
                const t = markers[name];
                const c = CONTROLS[name];
                return <path key={`glow-${name}`} className={styles.arcGlow} d={arcPath([india.x, india.y], [t.x, t.y], c)} />;
              })}
            </g>

            {/* Arcs */}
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

            {/* Travelling lights */}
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

            {/* Centres */}
            <g>
              {Object.entries(markers).map(([name, m], i) => {
                const isHk = name === "Hong Kong";
                return (
                  <g key={`cen-${name}`} className={styles.cen} style={{ animationDelay: `${0.20 + i * 0.10}s` }}>
                    <circle cx={m.x} cy={m.y} r={rHalo} fill="#D36C67" opacity=".22" />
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

            {/* Pulses: HK + India only */}
            {!reduceMotion && (
              <g>
                <circle className={styles.pulse} cx={markers["Hong Kong"].x} cy={markers["Hong Kong"].y} r="16" />
                <circle className={styles.pulse} cx={india.x} cy={india.y} r="12" style={{ animationDelay: ".9s" }} />
              </g>
            )}

            {/* Chips */}
            <g>
              {CHIPS.map((c) => {
                if (phone && !c.phone) return null;
                const cx = c.x + c.w / 2;
                return (
                  <g key={`chip-${c.key}`} className={styles.chip}>
                    <rect x={c.x} y={c.y} width={c.w} height="24" rx="12"
                      fill={c.darkFill ? "#4A164A" : "#fff"}
                      stroke={c.darkFill ? "#4A164A" : "#B8925A"}
                      filter="url(#hm-cs)"
                    />
                    <text x={cx} y={c.y + 16} textAnchor="middle"
                      className={styles.chipText}
                      style={{ fill: c.darkFill ? "#fff" : "#4A164A" }}
                    >
                      {c.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <ul className={styles.countries} aria-label="Countries with EKAA">
          {COUNTRIES.map((n) => (
            <li key={n} className={n === "Hong Kong" ? styles.pillHk : undefined}>{n}</li>
          ))}
        </ul>

        <div className={styles.statsStripWrap}>
          <StatsStrip stats={stats} values={statsValues} />
        </div>
      </div>
    </section>
  );
}
