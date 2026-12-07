"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import type { Programme } from "@/lib/types";
import styles from "./DecodeJourney.module.css";

// DECODE's "four levels" journey. All geometry — canvases, route paths,
// medallion sizes and positions, label positions — comes verbatim from
// docs/design-reference/GEOMETRY.md. The reveal classes are DECODE-specific:
// dq4/dq16/dq28 for the route-draw sequence, pq1/pq14/pq26/pq38 for the
// medallions, fq2/fq15/fq27/fq39 for the labels, gq for the travelling
// light. Build animations are gated on an IntersectionObserver that adds
// `.inView` once per section at 40% threshold (brief P3 §2).

type Props = {
  /** Four DECODE level programmes (kind: "level"). */
  programmes: Programme[];
  /** Detail-page base — each medallion links to `${detailBase}/${slug}`. */
  detailBase: string;
};

function useBuildReveal() {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add(styles.inView);
            obs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function abs(x: number, y: number, w: number, h: number, vbW: number, vbH: number): React.CSSProperties {
  return {
    position: "absolute",
    left: `${(x / vbW) * 100}%`,
    top: `${(y / vbH) * 100}%`,
    width: `${(w / vbW) * 100}%`,
    height: `${(h / vbH) * 100}%`,
  };
}
function labelAbs(x: number, y: number, w: number, vbW: number, vbH: number): React.CSSProperties {
  return {
    position: "absolute",
    left: `${(x / vbW) * 100}%`,
    top: `${(y / vbH) * 100}%`,
    width: `${(w / vbW) * 100}%`,
  };
}

const ROMAN = ["I", "II", "III", "IV"] as const;

function RomanIcon({ n }: { n: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <text x="12" y="16.4" textAnchor="middle" fontFamily="Lora, Georgia, serif" fontSize="12.5" style={{ fill: "currentColor", stroke: "none" }}>{n}</text>
    </svg>
  );
}

export function DecodeJourney({ programmes, detailBase }: Props) {
  const ref = useBuildReveal();
  const levels = programmes.slice(0, 4);

  // GEOMETRY.md — laptop (vbW 1160 × vbH 480):
  const lapMed = [
    { x: 82,  y: 72,  w: 136, pq: styles.pq1 },
    { x: 369, y: 112, w: 136, pq: styles.pq14 },
    { x: 655, y: 72,  w: 136, pq: styles.pq26 },
    { x: 942, y: 112, w: 136, pq: styles.pq38 },
  ];
  const lapLabels = [
    { x: 18,  y: 230, w: 264, fq: styles.fq2 },
    { x: 305, y: 270, w: 264, fq: styles.fq15 },
    { x: 591, y: 230, w: 264, fq: styles.fq27 },
    { x: 878, y: 270, w: 264, fq: styles.fq39 },
  ];

  // GEOMETRY.md — phone (vbW 346 × vbH 650):
  const phMed = [
    { x: 0,   y: 8,   w: 96, pq: styles.pq1 },
    { x: 250, y: 174, w: 96, pq: styles.pq14 },
    { x: 0,   y: 340, w: 96, pq: styles.pq26 },
    { x: 250, y: 506, w: 96, pq: styles.pq38 },
  ];
  const phLabels = [
    { x: 112, y: 4,   w: 234, fq: styles.fq2 },
    { x: 0,   y: 170, w: 234, fq: styles.fq15 },
    { x: 112, y: 326, w: 234, fq: styles.fq27 },
    { x: 0,   y: 492, w: 234, fq: styles.fq39 },
  ];

  return (
    <section id="journey" className={styles.section} aria-labelledby="dec-journey-h" ref={ref}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>The journey</p>
        <h2 id="dec-journey-h" className={styles.title}>
          Four levels, <span className={styles.titleItalic}>one path</span>
        </h2>
        <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
          <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
          <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
          <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
          <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
        </svg>
      </div>

      {/* ---------- Laptop canvas: 1160 x 480 ---------- */}
      <div className={`${styles.canvas} ${styles.canvasLap}`}>
        <svg className={styles.lines} viewBox="0 0 1160 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="dqrose" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1160" y2="480">
              <stop offset="0" stopColor="#EBA9A4" />
              <stop offset=".5" stopColor="#C9605A" />
              <stop offset="1" stopColor="#EBA9A4" />
            </linearGradient>
            <filter id="dqblur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1200" height="520">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* Ghost twins */}
          <g transform="translate(0 11)" opacity=".4">
            <path className={styles.dq4}  pathLength="1" d="M0 140 H82" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq4}  pathLength="1" d="M218 140 C292 140, 295 180, 369 180" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq16} pathLength="1" d="M505 180 C579 180, 581 140, 655 140" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq28} pathLength="1" d="M791 140 C865 140, 868 180, 942 180" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g transform="translate(0 -11)" opacity=".22">
            <path className={styles.dq4}  pathLength="1" d="M218 140 C292 140, 295 180, 369 180" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq16} pathLength="1" d="M505 180 C579 180, 581 140, 655 140" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq28} pathLength="1" d="M791 140 C865 140, 868 180, 942 180" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Entry arrow + 3 crisp curves (blur backing + solid above) */}
          <path className={styles.dq4} pathLength="1" d="M0 140 H82" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur)" />
          <path className={styles.dq4} pathLength="1" d="M0 140 H82" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="140" r="5" fill="#D36C67" />

          <path className={styles.dq4}  pathLength="1" d="M218 140 C292 140, 295 180, 369 180" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur)" />
          <path className={styles.dq4}  pathLength="1" d="M218 140 C292 140, 295 180, 369 180" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dq16} pathLength="1" d="M505 180 C579 180, 581 140, 655 140" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur)" />
          <path className={styles.dq16} pathLength="1" d="M505 180 C579 180, 581 140, 655 140" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dq28} pathLength="1" d="M791 140 C865 140, 868 180, 942 180" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur)" />
          <path className={styles.dq28} pathLength="1" d="M791 140 C865 140, 868 180, 942 180" fill="none" stroke="url(#dqrose)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        {/* Travelling rose light threading every segment */}
        <span
          aria-hidden="true"
          className={`${styles.gl} ${styles.gq}`}
          style={{ offsetPath: "path('M0 140 H218 C292 140, 295 180, 369 180 H505 C579 180, 581 140, 655 140 H791 C865 140, 868 180, 942 180 H1127')" } as React.CSSProperties}
        />

        {levels.map((p, i) => {
          const m = lapMed[i];
          return (
            <Link key={p.slug} href={`${detailBase}/${p.slug}`} className={`${styles.medWrap} ${m.pq}`} style={abs(m.x, m.y, m.w, m.w, 1160, 480)} aria-label={`${p.shortName}: ${p.name}`}>
              <Medallion variant="rose" orbit>
                <RomanIcon n={ROMAN[i]} />
              </Medallion>
            </Link>
          );
        })}

        {levels.map((p, i) => {
          const l = lapLabels[i];
          return (
            <span key={`lbl-${p.slug}`} className={`${styles.label} ${l.fq}`} style={labelAbs(l.x, l.y, l.w, 1160, 480)}>
              <span className={styles.labelKicker}>Level {i + 1}</span>
              <span className={styles.labelTitle}>{p.name}</span>
              <span className={styles.labelSub}>
                {p.durationLabel ?? `${p.durationDays} day${p.durationDays === 1 ? "" : "s"}`}
              </span>
              <Link href={`${detailBase}/${p.slug}`} className={styles.labelLink}>Know more →</Link>
            </span>
          );
        })}
      </div>

      {/* ---------- Phone canvas: 346 x 650 ---------- */}
      <div className={`${styles.canvas} ${styles.canvasPhone}`}>
        <svg className={styles.lines} viewBox="0 0 346 650" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="dqrose-ph" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="346" y2="650">
              <stop offset="0" stopColor="#EBA9A4" />
              <stop offset=".5" stopColor="#C9605A" />
              <stop offset="1" stopColor="#EBA9A4" />
            </linearGradient>
            <filter id="dqblur-ph" filterUnits="userSpaceOnUse" x="-20" y="-20" width="386" height="690">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <g transform="translate(6 9)" opacity=".4">
            <path className={styles.dq4}  pathLength="1" d="M48 104 C48 146, 298 132, 298 174" fill="none" stroke="url(#dqrose-ph)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq16} pathLength="1" d="M298 270 C298 312, 48 298, 48 340" fill="none" stroke="url(#dqrose-ph)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dq28} pathLength="1" d="M48 436 C48 478, 298 464, 298 506" fill="none" stroke="url(#dqrose-ph)" strokeWidth="2" strokeLinecap="round" />
          </g>

          <path className={styles.dq4}  pathLength="1" d="M48 104 C48 146, 298 132, 298 174" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur-ph)" />
          <path className={styles.dq4}  pathLength="1" d="M48 104 C48 146, 298 132, 298 174" fill="none" stroke="url(#dqrose-ph)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dq16} pathLength="1" d="M298 270 C298 312, 48 298, 48 340" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur-ph)" />
          <path className={styles.dq16} pathLength="1" d="M298 270 C298 312, 48 298, 48 340" fill="none" stroke="url(#dqrose-ph)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dq28} pathLength="1" d="M48 436 C48 478, 298 464, 298 506" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#dqblur-ph)" />
          <path className={styles.dq28} pathLength="1" d="M48 436 C48 478, 298 464, 298 506" fill="none" stroke="url(#dqrose-ph)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <span
          aria-hidden="true"
          className={`${styles.gl} ${styles.gq}`}
          style={{ offsetPath: "path('M48 56 V104 C48 146, 298 132, 298 174 V270 C298 312, 48 298, 48 340 V436 C48 478, 298 464, 298 506 V616')" } as React.CSSProperties}
        />

        {levels.map((p, i) => {
          const m = phMed[i];
          return (
            <Link key={`ph-${p.slug}`} href={`${detailBase}/${p.slug}`} className={`${styles.medWrap} ${m.pq}`} style={abs(m.x, m.y, m.w, m.w, 346, 650)} aria-label={`${p.shortName}: ${p.name}`}>
              <Medallion variant="rose" orbit>
                <RomanIcon n={ROMAN[i]} />
              </Medallion>
            </Link>
          );
        })}

        {levels.map((p, i) => {
          const l = phLabels[i];
          const alignLeft = l.x > 0;
          return (
            <span key={`phlbl-${p.slug}`} className={`${styles.label} ${l.fq} ${alignLeft ? styles.labelAlignLeft : styles.labelAlignRight}`} style={labelAbs(l.x, l.y, l.w, 346, 650)}>
              <span className={styles.labelKicker}>Level {i + 1}</span>
              <span className={styles.labelTitle}>{p.name}</span>
              <span className={styles.labelSub}>
                {p.durationLabel ?? `${p.durationDays} day${p.durationDays === 1 ? "" : "s"}`}
              </span>
              <Link href={`${detailBase}/${p.slug}`} className={styles.labelLink}>Know more →</Link>
            </span>
          );
        })}
      </div>
    </section>
  );
}
