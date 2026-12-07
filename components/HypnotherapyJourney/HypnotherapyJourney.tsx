"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import type { Programme } from "@/lib/types";
import styles from "./HypnotherapyJourney.module.css";

type Props = {
  /** Programmes in order (Levels 1–5). Final cert is rendered as a fixed card
      because it isn't a standalone programme — "Certified" is the outcome. */
  programmes: Programme[];
  /** Detail-page base. Each medallion links to `/${detailBase}/${slug}`. */
  detailBase: string;
};

// The 5 level medallions + 1 "Certified" medallion live on a bespoke canvas
// (laptop 1160x500, phone 346x752) ported from hypnotherapy-laptop.html and
// hypnotherapy-phone.html. SVG route paths are copied verbatim. Positions,
// label widths and reveal cadence (ph1/11/20/29/38/47, fh1/11/20/29/38/47,
// dh3/12/21/30/39) also match. Build animations are gated on an
// IntersectionObserver that adds `.inView` once per section at 40% threshold.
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

// Position an absolute element using viewBox-pixel coords as %.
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

const ROMAN = ["I", "II", "III", "IV", "V"] as const;

function RomanIcon({ n }: { n: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <text x="12" y="16.4" textAnchor="middle" fontFamily="Lora, Georgia, serif" fontSize="12.5" style={{ fill: "currentColor", stroke: "none" }}>{n}</text>
    </svg>
  );
}

function CertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="9" r="5.2" />
      <path d="M8.6 13.3 7.2 21l4.8-2.6 4.8 2.6-1.4-7.7" />
      <path d="m12 6.6.8 1.6 1.7.2-1.3 1.2.3 1.7-1.5-.8-1.5.8.3-1.7-1.3-1.2 1.7-.2z" />
    </svg>
  );
}

export function HypnotherapyJourney({ programmes, detailBase }: Props) {
  const ref = useBuildReveal();
  // Pad to 5 entries to keep the medallion layout stable even if Content
  // disables a level temporarily.
  const levels = programmes.slice(0, 5);

  // Positions from the reference (laptop vbW=1160, vbH=500). Index 0..4 are
  // levels; the certification medallion is positioned after level 5. We use
  // the ph timing class names from the reference as CSS reveal classes.
  const lapMed = [
    { x: 34,   y: 72,  w: 116, ph: styles.ph1 },
    { x: 229,  y: 108, w: 116, ph: styles.ph11 },
    { x: 424,  y: 72,  w: 116, ph: styles.ph20 },
    { x: 619,  y: 108, w: 116, ph: styles.ph29 },
    { x: 814,  y: 72,  w: 116, ph: styles.ph38 },
  ];
  const lapCert = { x: 1009, y: 108, w: 116, ph: styles.ph47 };
  const lapLabels = [
    { x: 0,   y: 208, w: 184, fh: styles.fh1 },
    { x: 195, y: 244, w: 184, fh: styles.fh11 },
    { x: 390, y: 208, w: 184, fh: styles.fh20 },
    { x: 585, y: 244, w: 184, fh: styles.fh29 },
    { x: 780, y: 208, w: 184, fh: styles.fh38 },
  ];
  const lapCertLabel = { x: 975, y: 244, w: 184, fh: styles.fh47 };

  const phMed = [
    { x: 6,   y: 6,   w: 84, ph: styles.ph1 },
    { x: 256, y: 136, w: 84, ph: styles.ph11 },
    { x: 6,   y: 266, w: 84, ph: styles.ph20 },
    { x: 256, y: 396, w: 84, ph: styles.ph29 },
    { x: 6,   y: 526, w: 84, ph: styles.ph38 },
  ];
  const phCert = { x: 256, y: 656, w: 84, ph: styles.ph47 };
  const phLabels = [
    { x: 104, y: 10,  w: 242, fh: styles.fh1 },
    { x: 0,   y: 140, w: 242, fh: styles.fh11 },
    { x: 104, y: 270, w: 242, fh: styles.fh20 },
    { x: 0,   y: 400, w: 242, fh: styles.fh29 },
    { x: 104, y: 530, w: 242, fh: styles.fh38 },
  ];
  const phCertLabel = { x: 0, y: 654, w: 242, fh: styles.fh47 };

  return (
    <section id="journey" className={styles.section} aria-labelledby="journey-h" ref={ref}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>The journey</p>
        <h2 id="journey-h" className={styles.title}>
          Five levels, <span className={styles.titleItalic}>one certification</span>
        </h2>
        <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
          <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
          <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
          <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
          <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
        </svg>
      </div>

      {/* ---------- Laptop canvas: 1160 x 500 ---------- */}
      <div className={`${styles.canvas} ${styles.canvasLap}`}>
        <svg className={styles.lines} viewBox="0 0 1160 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="hlgold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1160" y2="500">
              <stop offset="0" stopColor="#E7CF9F" />
              <stop offset=".5" stopColor="#B8925A" />
              <stop offset="1" stopColor="#E7CF9F" />
            </linearGradient>
            <filter id="hlblur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1200" height="540">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* Ghost twins (translated +11/-11 along y, lower opacity). */}
          <g transform="translate(0 11)" opacity=".4">
            <path className={styles.dh3}  pathLength="1" d="M0 130 H32"                              fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166"   fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g transform="translate(0 -11)" opacity=".22">
            <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"    fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166"   fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Entry arrow + 5 crisp curves (blur backing + solid above) */}
          <path className={styles.dh3} pathLength="1" d="M0 130 H32" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hlblur)" />
          <path className={styles.dh3} pathLength="1" d="M0 130 H32" fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="130" r="5" fill="#C9A878" />

          <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hlblur)" />
          <path className={styles.dh3}  pathLength="1" d="M152 130 C190 130, 189 166, 227 166"  fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hlblur)" />
          <path className={styles.dh12} pathLength="1" d="M347 166 C385 166, 384 130, 422 130"  fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hlblur)" />
          <path className={styles.dh21} pathLength="1" d="M542 130 C580 130, 579 166, 617 166"  fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hlblur)" />
          <path className={styles.dh30} pathLength="1" d="M737 166 C775 166, 774 130, 812 130"  fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hlblur)" />
          <path className={styles.dh39} pathLength="1" d="M932 130 C970 130, 969 166, 1007 166" fill="none" stroke="url(#hlgold)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        {/* Travelling light (ambient, infinite) */}
        <span
          aria-hidden="true"
          className={`${styles.gl} ${styles.gh}`}
          style={{ offsetPath: "path('M0 130 H152 C190 130, 189 166, 227 166 H347 C385 166, 384 130, 422 130 H542 C580 130, 579 166, 617 166 H737 C775 166, 774 130, 812 130 H932 C970 130, 969 166, 1007 166 H1127')" } as React.CSSProperties}
        />

        {/* 5 level medallions */}
        {levels.map((p, i) => {
          const m = lapMed[i];
          return (
            <Link key={p.slug} href={`${detailBase}/${p.slug}`} className={`${styles.medWrap} ${m.ph}`} style={abs(m.x, m.y, m.w, m.w, 1160, 500)} aria-label={`${p.shortName}: ${p.name}`}>
              <Medallion variant="gold">
                <RomanIcon n={ROMAN[i]} />
              </Medallion>
            </Link>
          );
        })}
        {/* Certification medallion (not a route — it's an outcome) */}
        <span className={`${styles.medWrap} ${lapCert.ph}`} style={abs(lapCert.x, lapCert.y, lapCert.w, lapCert.w, 1160, 500)}>
          <Medallion variant="gold">
            <CertIcon />
          </Medallion>
        </span>

        {/* Level labels */}
        {levels.map((p, i) => {
          const l = lapLabels[i];
          return (
            <span key={`lbl-${p.slug}`} className={`${styles.label} ${l.fh}`} style={labelAbs(l.x, l.y, l.w, 1160, 500)}>
              <span className={styles.labelKicker}>Level {i + 1}</span>
              <span className={styles.labelTitle}>{p.name}</span>
              <span className={styles.labelSub}>
                {p.durationLabel ?? `${p.durationDays} day${p.durationDays === 1 ? "" : "s"}`}
              </span>
              <Link href={`${detailBase}/${p.slug}`} className={styles.labelLink}>Know more →</Link>
            </span>
          );
        })}
        <span className={`${styles.label} ${lapCertLabel.fh}`} style={labelAbs(lapCertLabel.x, lapCertLabel.y, lapCertLabel.w, 1160, 500)}>
          <span className={styles.labelKickerCert}>Then</span>
          <span className={styles.labelTitle}>Certified</span>
          <span className={styles.labelSub}>Clinical Hypnotherapist — Integrated Clinical Hypnotherapy</span>
        </span>
      </div>

      {/* ---------- Phone canvas: 346 x 752 ---------- */}
      <div className={`${styles.canvas} ${styles.canvasPhone}`}>
        <svg className={styles.lines} viewBox="0 0 346 752" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="hpgold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="346" y2="752">
              <stop offset="0" stopColor="#E7CF9F" />
              <stop offset=".5" stopColor="#B8925A" />
              <stop offset="1" stopColor="#E7CF9F" />
            </linearGradient>
            <filter id="hpblur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="386" height="792">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <g transform="translate(6 9)" opacity=".4">
            <path className={styles.dh3}  pathLength="1" d="M48 90 C48 120, 298 106, 298 136"  fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh12} pathLength="1" d="M298 220 C298 250, 48 236, 48 266" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh21} pathLength="1" d="M48 350 C48 380, 298 366, 298 396" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh30} pathLength="1" d="M298 480 C298 510, 48 496, 48 526" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
            <path className={styles.dh39} pathLength="1" d="M48 610 C48 640, 298 626, 298 656" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
          </g>

          <path className={styles.dh3}  pathLength="1" d="M48 90 C48 120, 298 106, 298 136"  fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hpblur)" />
          <path className={styles.dh3}  pathLength="1" d="M48 90 C48 120, 298 106, 298 136"  fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh12} pathLength="1" d="M298 220 C298 250, 48 236, 48 266" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hpblur)" />
          <path className={styles.dh12} pathLength="1" d="M298 220 C298 250, 48 236, 48 266" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh21} pathLength="1" d="M48 350 C48 380, 298 366, 298 396" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hpblur)" />
          <path className={styles.dh21} pathLength="1" d="M48 350 C48 380, 298 366, 298 396" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh30} pathLength="1" d="M298 480 C298 510, 48 496, 48 526" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hpblur)" />
          <path className={styles.dh30} pathLength="1" d="M298 480 C298 510, 48 496, 48 526" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
          <path className={styles.dh39} pathLength="1" d="M48 610 C48 640, 298 626, 298 656" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#hpblur)" />
          <path className={styles.dh39} pathLength="1" d="M48 610 C48 640, 298 626, 298 656" fill="none" stroke="url(#hpgold)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <span
          aria-hidden="true"
          className={`${styles.gl} ${styles.gh}`}
          style={{ offsetPath: "path('M48 48 V90 C48 120, 298 106, 298 136 V220 C298 250, 48 236, 48 266 V350 C48 380, 298 366, 298 396 V480 C298 510, 48 496, 48 526 V610 C48 640, 298 626, 298 656 V720')" } as React.CSSProperties}
        />

        {levels.map((p, i) => {
          const m = phMed[i];
          return (
            <Link key={`ph-${p.slug}`} href={`${detailBase}/${p.slug}`} className={`${styles.medWrap} ${m.ph}`} style={abs(m.x, m.y, m.w, m.w, 346, 752)} aria-label={`${p.shortName}: ${p.name}`}>
              <Medallion variant="gold">
                <RomanIcon n={ROMAN[i]} />
              </Medallion>
            </Link>
          );
        })}
        <span className={`${styles.medWrap} ${phCert.ph}`} style={abs(phCert.x, phCert.y, phCert.w, phCert.w, 346, 752)}>
          <Medallion variant="gold">
            <CertIcon />
          </Medallion>
        </span>

        {levels.map((p, i) => {
          const l = phLabels[i];
          const alignLeft = l.x > 0;
          return (
            <span key={`phlbl-${p.slug}`} className={`${styles.label} ${l.fh} ${alignLeft ? styles.labelAlignLeft : styles.labelAlignRight}`} style={labelAbs(l.x, l.y, l.w, 346, 752)}>
              <span className={styles.labelKicker}>Level {i + 1}</span>
              <span className={styles.labelTitle}>{p.name}</span>
              <span className={styles.labelSub}>
                {p.durationLabel ?? `${p.durationDays} day${p.durationDays === 1 ? "" : "s"}`}
              </span>
              <Link href={`${detailBase}/${p.slug}`} className={styles.labelLink}>Know more →</Link>
            </span>
          );
        })}
        <span className={`${styles.label} ${phCertLabel.fh} ${styles.labelAlignRight}`} style={labelAbs(phCertLabel.x, phCertLabel.y, phCertLabel.w, 346, 752)}>
          <span className={styles.labelKickerCert}>Then</span>
          <span className={styles.labelTitle}>Certified</span>
          <span className={styles.labelSub}>Clinical Hypnotherapist</span>
        </span>
      </div>
    </section>
  );
}
