import worldMap from "@/content/world-map.json";
import type { Stats } from "@/lib/types";
import styles from "./HomeMap.module.css";

type Props = { stats: Stats };

// P3 §4.1 section 4 "EKAA around the world".
// - Inline SVG, Natural Earth projection, viewBox 0 0 1000 436.
// - Land + borders paths from content/world-map.json.
// - Highlighted countries: ISO numeric 356 (India), 840 (USA).
// - Main centres (pts.centres) are the six EKAA cities; gold dots
//   (pts.dots) are places therapists practise; Hong Kong (pts.hk) is
//   the largest marker, labelled.
// - The staged count-up + line-draw sequence described in the brief is
//   deferred for the demo; the finished state renders immediately.
//   Flagged in PART4_REPORT.md.
// - Numbers are read directly from siteSettings.stats (the global EKAA
//   figures), per the brief's §G note that those may stay until EKAA
//   confirms HK-specific figures.
export function HomeMap({ stats }: Props) {
  const rows = [
    { label: "Countries", value: stats.country },
    { label: "Cities", value: stats.city },
    { label: "Centres", value: stats.center },
    { label: "Trainers", value: stats.trainers },
    { label: "Therapists", value: stats.therapists },
    { label: "Users", value: stats.users },
  ].filter((r) => typeof r.value === "number") as Array<{ label: string; value: number }>;

  if (rows.length === 0) return null;

  const hi = worldMap.hi as Record<string, string>;
  const [hkX, hkY] = worldMap.pts.hk as unknown as [number, number];

  return (
    <section className={styles.section} aria-labelledby="world-h">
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
            <path key={i} d={d} fill="rgba(110,45,121,.12)" />
          ))}

          {/* Therapist-city dots */}
          {(worldMap.pts.dots as unknown as [number, number][]).map(([x, y], i) => (
            <circle key={`dot-${i}`} cx={x} cy={y} r="1.6" fill="var(--gold-deep)" />
          ))}
          {/* Main centres */}
          {(worldMap.pts.centres as unknown as [number, number][]).map(([x, y], i) => (
            <g key={`c-${i}`}>
              <circle cx={x} cy={y} r="4" fill="rgba(110,45,121,.25)" />
              <circle cx={x} cy={y} r="2.2" fill="var(--plum)" />
            </g>
          ))}
          {/* Hong Kong — the largest marker, labelled */}
          <g>
            <circle cx={hkX} cy={hkY} r="7" fill="rgba(110,45,121,.22)" />
            <circle cx={hkX} cy={hkY} r="3.4" fill="var(--plum)" />
            <text
              x={hkX + 9}
              y={hkY + 4}
              fontSize="10"
              fontFamily="Lora, Georgia, serif"
              fill="var(--hull)"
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
            <span className={styles.statNum}>{r.value.toLocaleString("en-HK")}</span>
            <span className={styles.statLabel}>{r.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
