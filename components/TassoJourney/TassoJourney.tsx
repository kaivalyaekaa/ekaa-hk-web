"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import type { Programme } from "@/lib/types";
import styles from "./TassoJourney.module.css";

// TASSO's six-module journey. The reference reuses the same geometry as
// Hypnotherapy's six-medallion canvas (ph1/ph11/ph20/ph29/ph38/ph47 at
// identical pixel coords, same dh3/12/21/30/39 route paths) — so the
// canvas sizes, path d values and reveal classes all come verbatim from
// docs/design-reference/GEOMETRY.md. The difference is purely content:
// no certification outcome slot; all six medallions are TASSO modules
// numbered I–VI.

type Props = {
  /** Six TASSO module programmes (kind: "level"). */
  programmes: Programme[];
  /** Detail-page base — `${detailBase}/${slug}`. */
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

const ROMAN = ["I", "II", "III", "IV", "V", "VI"] as const;

function RomanIcon({ n }: { n: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <text x="12" y="16.4" textAnchor="middle" fontFamily="Lora, Georgia, serif" fontSize="12.5" style={{ fill: "currentColor", stroke: "none" }}>{n}</text>
    </svg>
  );
}

export function TassoJourney({ programmes, detailBase }: Props) {
  const ref = useBuildReveal();
  const mods = programmes.slice(0, 6);

  // GEOMETRY.md — laptop (vbW 1160 × vbH 490):
  const lapMed = [
    { x: 34,   y: 72,  w: 116, ph: styles.ph1 },
    { x: 229,  y: 108, w: 116, ph: styles.ph11 },
    { x: 424,  y: 72,  w: 116, ph: styles.ph20 },
    { x: 619,  y: 108, w: 116, ph: styles.ph29 },
    { x: 814,  y: 72,  w: 116, ph: styles.ph38 },
    { x: 1009, y: 108, w: 116, ph: styles.ph47 },
  ];
  const lapLabels = [
    { x: 0,   y: 208, w: 184, fh: styles.fh1 },
    { x: 195, y: 244, w: 184, fh: styles.fh11 },
    { x: 390, y: 208, w: 184, fh: styles.fh20 },
    { x: 585, y: 244, w: 184, fh: styles.fh29 },
    { x: 780, y: 208, w: 184, fh: styles.fh38 },
    { x: 975, y: 244, w: 184, fh: styles.fh47 },
  ];

  // GEOMETRY.md — phone (vbW 346 × vbH 838):
  // Step 1 (16 Dec): original spacing 138 (138/138/138/138/138) pushed
  // each Know-more link's 44px hit box 9 CSS-px into the next
  // medallion's circle at 390 and 834. Added 12 vb between every
  // consecutive pair (150 effective gap) and bumped the canvas
  // viewBox height 788 → 838; the SVG curves + travelling-light path
  // follow the new y coords one-for-one. Medallion size + label layout
  // unchanged; the extra 60 vb sit between the links and the next
  // circle, not inside the link itself.
  const phMed = [
    { x: 6,   y: 6,   w: 84, ph: styles.ph1 },
    { x: 256, y: 156, w: 84, ph: styles.ph11 },
    { x: 6,   y: 306, w: 84, ph: styles.ph20 },
    { x: 256, y: 456, w: 84, ph: styles.ph29 },
    { x: 6,   y: 606, w: 84, ph: styles.ph38 },
    { x: 256, y: 756, w: 84, ph: styles.ph47 },
  ];
  const phLabels = [
    { x: 104, y: 14,  w: 242, fh: styles.fh1 },
    { x: 0,   y: 164, w: 242, fh: styles.fh11 },
    { x: 104, y: 314, w: 242, fh: styles.fh20 },
    { x: 0,   y: 464, w: 242, fh: styles.fh29 },
    { x: 104, y: 614, w: 242, fh: styles.fh38 },
    { x: 0,   y: 764, w: 242, fh: styles.fh47 },
  ];

  return (
    <section id="journey" className={styles.section} aria-labelledby="tasso-journey-h" ref={ref}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>The journey</p>
        <h2 id="tasso-journey-h" className={styles.title}>
          Six modules, <span className={styles.titleItalic}>one certification</span>
        </h2>
        <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
          <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
          <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
          <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
          <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
        </svg>
      </div>

      {/* ---------- Laptop canvas: 1160 x 490 ---------- */}
      <div className={`${styles.canvas} ${styles.canvasLap}`}>
        <svg className={styles.lines} viewBox="0 0 1160 490" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="tlgold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1160" y2="490">
              <stop offset="0" stopColor="#E7CF9F" />
              <stop offset=".5" stopColor="#B8925A" />
              <stop offset="1" stopColor="#E7CF9F" />
            </linearGradient>
            <filter id="tlblur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1200" height="530">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <g transform="translate(0 11)" opacity=".4">
            <path className={styles.dh3}  pathLength="1" d="M0 130 H32"                              fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166"   fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g transform="translate(0 -11)" opacity=".22">
            <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"    fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166"   fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          </g>

          <path className={styles.dh3} pathLength="1" d="M0 130 H32" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tlblur)" />
          <path className={styles.dh3} pathLength="1" d="M0 130 H32" fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="130" r="5" fill="#C9A878" />

          <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tlblur)" />
          <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"  fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tlblur)" />
          <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"  fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tlblur)" />
          <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"  fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tlblur)" />
          <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"  fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tlblur)" />
          <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166" fill="none" stroke="url(#tlgold)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <span
          aria-hidden="true"
          className={`${styles.gl} ${styles.gh}`}
          style={{ offsetPath: "path('M0 130 H152 C190 130, 189 166, 227 166 H347 C385 166, 384 130, 422 130 H542 C580 130, 579 166, 617 166 H737 C775 166, 774 130, 812 130 H932 C970 130, 969 166, 1007 166 H1127')" } as React.CSSProperties}
        />

        {mods.map((p, i) => {
          const m = lapMed[i];
          return (
            <Link key={p.slug} href={`${detailBase}/${p.slug}`} className={`${styles.medWrap} ${m.ph}`} style={abs(m.x, m.y, m.w, m.w, 1160, 490)} aria-label={`${p.shortName}: ${p.name}`}>
              <Medallion variant="gold">
                <RomanIcon n={ROMAN[i]} />
              </Medallion>
            </Link>
          );
        })}

        {mods.map((p, i) => {
          const l = lapLabels[i];
          return (
            <span key={`lbl-${p.slug}`} className={`${styles.label} ${l.fh}`} style={labelAbs(l.x, l.y, l.w, 1160, 490)}>
              <span className={styles.labelKicker}>Module {i + 1}</span>
              <span className={styles.labelTitle}>{p.name}</span>
              <span className={styles.labelSub}>
                {p.durationLabel ?? `${p.durationDays} day${p.durationDays === 1 ? "" : "s"}`}
              </span>
              <Link href={`${detailBase}/${p.slug}`} className={styles.labelLink}>Know more →</Link>
            </span>
          );
        })}
      </div>

      {/* ---------- Phone canvas: 346 x 788 ---------- */}
      <div className={`${styles.canvas} ${styles.canvasPhone}`}>
        <svg className={styles.lines} viewBox="0 0 346 838" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="tpgold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="346" y2="838">
              <stop offset="0" stopColor="#E7CF9F" />
              <stop offset=".5" stopColor="#B8925A" />
              <stop offset="1" stopColor="#E7CF9F" />
            </linearGradient>
            <filter id="tpblur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="386" height="878">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <g transform="translate(6 9)" opacity=".4">
            <path className={styles.dh3}  pathLength="1" d="M48 90 C48 120, 298 126, 298 156"  fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh12} pathLength="1" d="M298 240 C298 270, 48 276, 48 306" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh21} pathLength="1" d="M48 390 C48 420, 298 426, 298 456" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh30} pathLength="1" d="M298 540 C298 570, 48 576, 48 606" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh39} pathLength="1" d="M48 690 C48 720, 298 726, 298 756" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
          </g>

          <path className={styles.dh3}  pathLength="1" d="M48 90 C48 120, 298 126, 298 156"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tpblur)" />
          <path className={styles.dh3}  pathLength="1" d="M48 90 C48 120, 298 126, 298 156"  fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh12} pathLength="1" d="M298 240 C298 270, 48 276, 48 306" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tpblur)" />
          <path className={styles.dh12} pathLength="1" d="M298 240 C298 270, 48 276, 48 306" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh21} pathLength="1" d="M48 390 C48 420, 298 426, 298 456" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tpblur)" />
          <path className={styles.dh21} pathLength="1" d="M48 390 C48 420, 298 426, 298 456" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh30} pathLength="1" d="M298 540 C298 570, 48 576, 48 606" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tpblur)" />
          <path className={styles.dh30} pathLength="1" d="M298 540 C298 570, 48 576, 48 606" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh39} pathLength="1" d="M48 690 C48 720, 298 726, 298 756" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#tpblur)" />
          <path className={styles.dh39} pathLength="1" d="M48 690 C48 720, 298 726, 298 756" fill="none" stroke="url(#tpgold)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <span
          aria-hidden="true"
          className={`${styles.gl} ${styles.gh}`}
          style={{ offsetPath: "path('M48 48 V90 C48 120, 298 126, 298 156 V240 C298 270, 48 276, 48 306 V390 C48 420, 298 426, 298 456 V540 C298 570, 48 576, 48 606 V690 C48 720, 298 726, 298 756 V820')" } as React.CSSProperties}
        />

        {mods.map((p, i) => {
          const m = phMed[i];
          return (
            <Link key={`ph-${p.slug}`} href={`${detailBase}/${p.slug}`} className={`${styles.medWrap} ${m.ph}`} style={abs(m.x, m.y, m.w, m.w, 346, 838)} aria-label={`${p.shortName}: ${p.name}`}>
              <Medallion variant="gold">
                <RomanIcon n={ROMAN[i]} />
              </Medallion>
            </Link>
          );
        })}

        {mods.map((p, i) => {
          const l = phLabels[i];
          const alignLeft = l.x > 0;
          return (
            <span key={`phlbl-${p.slug}`} className={`${styles.label} ${l.fh} ${alignLeft ? styles.labelAlignLeft : styles.labelAlignRight}`} style={labelAbs(l.x, l.y, l.w, 346, 838)}>
              <span className={styles.labelKicker}>Module {i + 1}</span>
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
