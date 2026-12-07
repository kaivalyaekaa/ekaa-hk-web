import Link from "next/link";
import type { Programme, Session } from "@/lib/types";
import { formatHKDate, formatHKDateRange } from "@/lib/sessions";
import styles from "./ScheduleTable.module.css";

type Props = {
  programme: Programme;
  sessions: Session[];
  /** Max rows shown before the "Show all dates" affordance. §5.4 says 5. */
  limit?: number;
};

function enquireHref(s: Session): string {
  const params = new URLSearchParams();
  params.set("s", s.id);
  params.set("d", s.dateStart);
  return `#interest-form?${params.toString()}`;
}

export function ScheduleTable({ programme, sessions, limit = 5 }: Props) {
  const title = `Upcoming ${programme.shortName} sessions in Hong Kong`;

  // Empty state per brief §5.4 — a calm line, no empty table rows.
  if (sessions.length === 0) {
    return (
      <section className={styles.wrap} aria-labelledby="schedule-title">
        <h2 id="schedule-title" className={styles.title}>{title}</h2>
        <p className={styles.empty}>
          Dates for Hong Kong will be announced soon — leave your details below.
        </p>
      </section>
    );
  }

  const visible = sessions.slice(0, limit);
  const hasMore = sessions.length > limit;

  return (
    <section className={styles.wrap} aria-labelledby="schedule-title">
      <h2 id="schedule-title" className={styles.title}>{title}</h2>
      <p className={styles.subtitle}>
        {programme.fullName} · Hypnotherapy
      </p>

      {/* Laptop table */}
      <table className={styles.deskTable}>
        <thead>
          <tr className={styles.deskHead}>
            <th scope="col">Program</th>
            <th scope="col">Event</th>
            <th scope="col">Date</th>
            <th scope="col">Location</th>
            <th scope="col">Trainer</th>
            <th scope="col">Participants</th>
            <th scope="col">Fees</th>
            <th scope="col" className={styles.deskEnquireHead}><span className="sr-only">Enquire</span></th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr key={s.id} className={styles.deskRow}>
              <td className={styles.deskMuted}>Hypnotherapy</td>
              <td className={styles.deskEvent}>{programme.fullName}</td>
              <td>
                <span className={styles.deskDate}>{formatHKDateRange(s.dateStart, s.dateEnd)}</span>
                <span className={styles.deskWhen}>{s.timeStart}–{s.timeEnd} HKT · {s.mode === "on-site" ? "On-site" : "Virtual"}</span>
              </td>
              <td>{s.venue ?? (s.mode === "virtual" ? "Online (Zoom)" : "—")}</td>
              <td>{s.trainer ?? "—"}</td>
              <td className={styles.deskMuted}>{s.participants}</td>
              <td className={styles.deskFee}>{s.feeHKD ? `HK$ ${s.feeHKD.toLocaleString("en-HK")}` : "—"}</td>
              <td>
                <Link href={enquireHref(s)} className={`${styles.enquireBtn}`}>Enquire</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phone / tablet compact table */}
      <table className={styles.phoneTable}>
        <thead>
          <tr className={styles.phoneHead}>
            <th scope="col">Date</th>
            <th scope="col">Where</th>
            <th scope="col">Fees</th>
            <th scope="col" aria-hidden="true"></th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr key={s.id} className={styles.phoneRow}>
              <td className={styles.phoneCell}>
                <Link href={enquireHref(s)} className={styles.phoneLink}>
                  <span className={styles.phoneDate}>{formatHKDateRange(s.dateStart, s.dateEnd)}</span>
                  <span className={styles.phoneWhen}>{s.timeStart}–{s.timeEnd} HKT</span>
                </Link>
              </td>
              <td className={styles.phoneCell}>
                <Link href={enquireHref(s)} className={styles.phoneLink}>
                  <span className={styles.phoneVenue}>{s.venue ?? (s.mode === "virtual" ? "Online (Zoom)" : "—")}</span>
                  <span className={styles.phoneMode}>{s.mode === "on-site" ? "On-site" : "Virtual"}{s.trainer ? ` · ${s.trainer}` : ""}</span>
                </Link>
              </td>
              <td className={styles.phoneCell}>
                <Link href={enquireHref(s)} className={`${styles.phoneLink} ${styles.phoneFee}`}>
                  {s.feeHKD ? `HK$ ${s.feeHKD.toLocaleString("en-HK")}` : "—"}
                </Link>
              </td>
              <td className={styles.phoneCell}>
                <Link href={enquireHref(s)} className={`${styles.phoneLink} ${styles.phoneArrow}`} aria-label={`Enquire about ${formatHKDateRange(s.dateStart, s.dateEnd)}`}>
                  <span aria-hidden="true">→</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {hasMore && (
        <div className={styles.showAllRow}>
          <span className={styles.showAllCount}>Showing the next {limit} dates</span>
          <Link href="/schedule" className={styles.showAllLink}>Show all dates ▾</Link>
        </div>
      )}

      <p className={styles.belowTable}>
        No date that suits you? Leave your number below and we&rsquo;ll tell you when the next batch opens.{" "}
        <Link href="/schedule" className={styles.scheduleLink}>Full schedule →</Link>
      </p>
    </section>
  );
}
