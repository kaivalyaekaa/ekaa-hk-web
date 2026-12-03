import type { Stats } from "@/lib/types";
import styles from "./NumbersBand.module.css";

type Row = { key: keyof Stats; label: string };

const ROWS: Row[] = [
  { key: "country",    label: "Country" },
  { key: "city",       label: "City" },
  { key: "center",     label: "Center" },
  { key: "trainers",   label: "Trainers" },
  { key: "therapists", label: "Therapists" },
  { key: "users",      label: "Users" },
];

function formatValue(n: number | undefined): string | null {
  if (n == null) return null;
  return n.toLocaleString("en-HK");
}

export function NumbersBand({ stats }: { stats: Stats }) {
  const values = ROWS.map((r) => ({ ...r, value: formatValue(stats[r.key]) }));
  // Brief §3.4: hide the band if no values. We treat "no values" as "every slot
  // is empty"; a single missing figure just hides its tile.
  if (values.every((v) => v.value === null)) return null;

  return (
    <section className={styles.band} aria-labelledby="numbers-eyebrow">
      <div className={styles.inner}>
        <p id="numbers-eyebrow" className={styles.eyebrow}>EKAA worldwide</p>
        <p className={styles.caption}>A community that has grown one person at a time.</p>
        <ul className={styles.grid}>
          {values.map((v) =>
            v.value === null ? null : (
              <li key={v.key} className={styles.item}>
                <span className={styles.value}>{v.value}</span>
                <span className={styles.label}>{v.label.toUpperCase()}</span>
              </li>
            )
          )}
        </ul>
      </div>
    </section>
  );
}
