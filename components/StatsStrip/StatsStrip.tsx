import type { Stats } from "@/lib/types";
import styles from "./StatsStrip.module.css";

type Props = {
  stats: Stats;
  /** Per-key count overrides. Supplied by HomeMap each frame so the
      strip's digits tick in sync with the map reveal. When omitted the
      strip shows the final values straight from `stats`. */
  values?: Record<string, number>;
};

type Row = { key: string; label: string; value: number };

function buildRows(stats: Stats): Row[] {
  return [
    { key: "country", label: "Countries & regions", value: stats.country },
    { key: "city", label: "Cities", value: stats.city },
    { key: "center", label: "Centres", value: stats.center },
    { key: "trainers", label: "Trainers", value: stats.trainers },
    { key: "therapists", label: "Therapists", value: stats.therapists },
    { key: "users", label: "Registered users", value: stats.users },
  ].filter((r): r is Row => typeof r.value === "number");
}

// Six-number community strip. Presentation extracted from HomeMap in the
// About restructure so /about can re-use it without the map or a second
// count-up. Markup + CSS are what was inside HomeMap; the component
// renders final values by default and accepts per-key `values` from
// HomeMap for the scroll-in count-up.
export function StatsStrip({ stats, values }: Props) {
  const rows = buildRows(stats);
  if (rows.length === 0) return null;
  return (
    <ul className={styles.stats}>
      {rows.map((r) => {
        const current = values && typeof values[r.key] === "number" ? values[r.key] : r.value;
        return (
          <li key={r.label} className={styles.statRow}>
            <span className={styles.statNum}>
              {current.toLocaleString("en-HK")}
            </span>
            <span className={styles.statLabel}>{r.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
