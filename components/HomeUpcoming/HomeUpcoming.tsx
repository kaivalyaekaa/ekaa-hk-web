import Link from "next/link";
import type { Session } from "@/lib/types";
import {
  formatHKDateShortRange,
  formatTimeRange,
  getSlots,
  sessionEvent,
  sessionFeePill,
  sessionLocation,
} from "@/lib/sessions";
import styles from "./HomeUpcoming.module.css";

type Props = {
  sessions: Session[];
  /** Map session.programme (composite id) -> {navLabel, fullName}. */
  programmeMeta: Map<string, { navLabel: string; fullName: string }>;
};

// P3 §4.1 section 3 "Upcoming dates". Two sessions on phone, three on
// laptop, hidden when none. "Full schedule →" link at the top-right.
export function HomeUpcoming({ sessions, programmeMeta }: Props) {
  if (sessions.length === 0) return null;
  const take = sessions.slice(0, 3);

  const getMeta = (id: string) =>
    programmeMeta.get(id) ?? { navLabel: id.split("/")[0]?.toUpperCase() ?? "—", fullName: id };

  return (
    <section className={styles.section} aria-labelledby="upcoming-h">
      <div className={styles.head}>
        <h2 id="upcoming-h" className={styles.heading}>Upcoming dates</h2>
        <Link href="/schedule" className={styles.full}>Full schedule →</Link>
      </div>
      <ul className={styles.list}>
        {take.map((s, i) => {
          const meta = getMeta(s.programme);
          const slot = getSlots(s)[0];
          const pill = sessionFeePill(s);
          return (
            <li
              key={s.id}
              className={`${styles.row} ${i >= 2 ? styles.rowLaptopOnly : ""}`}
            >
              <span className={styles.rowKicker}>{meta.navLabel}</span>
              <span className={styles.rowEvent}>{sessionEvent(s, meta.fullName)}</span>
              <span className={styles.rowDate}>
                {formatHKDateShortRange(slot.dateStart, slot.dateEnd)}
                <span className={styles.rowTime}> · {formatTimeRange(slot.timeStart, slot.timeEnd)}</span>
              </span>
              <span className={styles.rowLoc}>{sessionLocation(s)}</span>
              {pill && (
                <span className={pill.kind === "free" ? `${styles.rowFee} ${styles.rowFeeFree}` : `${styles.rowFee} ${styles.rowFeePaid}`}>
                  {pill.text}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
