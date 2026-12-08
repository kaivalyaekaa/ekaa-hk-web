"use client";

import { useState } from "react";
import Link from "next/link";
import type { Session } from "@/lib/types";
import {
  formatHKDateShortRange,
  formatTimeRange,
  getSlots,
  sessionEvent,
  sessionFeePill,
  sessionLocation,
  sessionParticipants,
} from "@/lib/sessions";
import styles from "./SessionsBlock.module.css";

type Props = {
  /** Sessions already filtered to this programme and sorted by earliest slot. */
  sessions: Session[];
  /** Programme nav label (e.g. "Hypnotherapy") — shown in the Program column. */
  programmeNavLabel: string;
  /** Programme fullName (e.g. "Level 1: Basic Course") — fallback event label. */
  programmeFullName: string;
  /**
   * Target for the Enquire link. Each row appends `?s=<id>` so the form picks
   * up the session via its URL-hint reader. Defaults to "#interest-form".
   */
  enquireTarget?: string;
  /** Heading override. Defaults to "Upcoming <programme> sessions in Hong Kong". */
  heading?: string;
  /** Number of sessions shown on phone before "Show all N dates". */
  phoneInitial?: number;
};

function enquireHref(target: string, s: Session, programme: string): string {
  const base = target || "#interest-form";
  const sep = base.includes("?") ? "&" : "?";
  const params = new URLSearchParams();
  params.set("s", s.id);
  params.set("p", programme);
  params.set("d", getSlots(s)[0].dateStart);
  return `${base}${sep}${params.toString()}`;
}

function SlotLine({ slot, showSlotTag, slotIndex }: {
  slot: ReturnType<typeof getSlots>[number];
  showSlotTag: boolean;
  slotIndex: number;
}) {
  const modeLabel = slot.mode === "virtual" ? "Virtual" : "On-site";
  return (
    <span className={styles.slotLine}>
      <span className={styles.slotDate}>
        {formatHKDateShortRange(slot.dateStart, slot.dateEnd)}
      </span>
      <span className={styles.slotWhen}>
        {formatTimeRange(slot.timeStart, slot.timeEnd)}
        {showSlotTag ? ` (Slot ${slotIndex + 1} · ${modeLabel})` : ` · ${modeLabel}`}
      </span>
    </span>
  );
}

function FeePill({ session }: { session: Session }) {
  const pill = sessionFeePill(session);
  if (!pill) return null;
  return (
    <span className={pill.kind === "free" ? `${styles.feePill} ${styles.feePillFree}` : `${styles.feePill} ${styles.feePillPaid}`}>
      {pill.text}
    </span>
  );
}

export function SessionsBlock({
  sessions,
  programmeNavLabel,
  programmeFullName,
  enquireTarget = "#interest-form",
  heading,
  phoneInitial = 1,
}: Props) {
  const [showAll, setShowAll] = useState(false);
  const [openPhoneId, setOpenPhoneId] = useState<string | null>(null);

  const h2 = heading
    ?? `Upcoming ${programmeNavLabel} sessions in Hong Kong`;

  if (sessions.length === 0) {
    return (
      <section className={styles.wrap} aria-labelledby="sessions-h">
        <h2 id="sessions-h" className={styles.heading}>{h2}</h2>
        <p className={styles.emptyLine}>
          Hong Kong dates will be announced soon. Leave your number below and
          we&rsquo;ll tell you when the next batch opens.{" "}
          <Link href="/schedule" className={styles.fullSchedule}>Full schedule →</Link>
        </p>
      </section>
    );
  }

  const visibleOnPhone = showAll ? sessions : sessions.slice(0, phoneInitial);
  const canShowMore = sessions.length > phoneInitial;

  return (
    <section className={styles.wrap} aria-labelledby="sessions-h">
      <h2 id="sessions-h" className={styles.heading}>{h2}</h2>

      {/* Laptop/tablet: light table (no deep-plum heading bar — that is the
          page-level Schedule table in Stage 3). */}
      <div className={styles.deskTableWrap} role="region" aria-label={h2}>
        <table className={styles.deskTable}>
          <colgroup>
            <col className="prog" />
            <col className="event" />
            <col className="date" />
            <col className="loc" />
            <col className="trainer" />
            <col className="seats" />
            <col className="fee" />
            <col className="action" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Program</th>
              <th scope="col">Event</th>
              <th scope="col">Date</th>
              <th scope="col">Location</th>
              <th scope="col">Trainer</th>
              <th scope="col">Seats</th>
              <th scope="col">Fees</th>
              <th scope="col" className={styles.deskRight}>Action</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => {
              const slots = getSlots(s);
              const multi = slots.length > 1;
              const closed = Boolean(s.registrationClosed);
              return (
                <tr key={s.id} className={closed ? styles.deskRowClosed : undefined}>
                  <td className={styles.deskProgCell}>{programmeNavLabel}</td>
                  <td className={styles.deskEventCell}>{sessionEvent(s, programmeFullName)}</td>
                  <td className={styles.deskDateCell}>
                    {slots.map((slot, i) => (
                      <SlotLine key={i} slot={slot} showSlotTag={multi} slotIndex={i} />
                    ))}
                  </td>
                  <td className={styles.deskLocCell}>{sessionLocation(s)}</td>
                  <td className={styles.deskTrainerCell}>
                    {s.trainer ? <>{s.trainer}</> : <>&mdash;</>}
                  </td>
                  <td className={styles.deskPartCell}>
                    <span className={styles.chip}>{sessionParticipants(s)}</span>
                  </td>
                  <td className={styles.deskFeeCell}>
                    <FeePill session={s} />
                  </td>
                  <td className={`${styles.deskActCell} ${styles.deskRight}`}>
                    {closed ? (
                      <span className={styles.closed}>Registration closed</span>
                    ) : (
                      <Link href={enquireHref(enquireTarget, s, s.programme)} className={styles.enquire}>
                        Enquire
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className={styles.deskNote}>
          No date that suits you? Send us your details in the form above and
          we&rsquo;ll tell you when the next batch opens.{" "}
          <Link href="/schedule" className={styles.fullSchedule}>Full schedule →</Link>
        </p>
      </div>

      {/* Phone/tablet: first session expanded; later ones collapsed rows that
          open on tap. "Show all N dates" below. */}
      <div className={styles.phoneList}>
        {visibleOnPhone.map((s, idx) => {
          const slots = getSlots(s);
          const multi = slots.length > 1;
          const closed = Boolean(s.registrationClosed);
          const opened = idx === 0 || openPhoneId === s.id;
          return (
            <article key={s.id} className={styles.phoneRow}>
              {opened ? (
                <div className={styles.phoneOpen}>
                  <header className={styles.phoneHeader}>
                    <span className={styles.phoneDateBlock}>
                      {slots.map((slot, i) => (
                        <SlotLine key={i} slot={slot} showSlotTag={multi} slotIndex={i} />
                      ))}
                    </span>
                    <FeePill session={s} />
                  </header>
                  <div className={styles.phoneFoot}>
                    <ul className={styles.phoneFacts}>
                      <li>{sessionLocation(s)}</li>
                      {s.trainer && <li>{s.trainer}</li>}
                      <li>Seats: {sessionParticipants(s)}</li>
                    </ul>
                    {closed ? (
                      <span className={styles.closed}>Registration closed</span>
                    ) : (
                      <Link href={enquireHref(enquireTarget, s, s.programme)} className={styles.enquire}>
                        Enquire
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.phoneCollapsed}
                  aria-expanded="false"
                  aria-controls={`s-${s.id}`}
                  onClick={() => setOpenPhoneId(s.id)}
                >
                  <span className={styles.phoneCollLabel}>
                    <span className={styles.phoneCollDate}>
                      {formatHKDateShortRange(slots[0].dateStart, slots[0].dateEnd)}
                    </span>
                    <span className={styles.phoneCollMeta}>
                      {multi ? `${slots.length} slots · ` : ""}
                      {slots[0].mode === "virtual" ? "Virtual · Online (Zoom)" : sessionLocation(s)}
                    </span>
                  </span>
                  <FeePill session={s} />
                  <span aria-hidden="true" className={styles.chev}>▾</span>
                </button>
              )}
            </article>
          );
        })}

        {canShowMore && !showAll && (
          <div className={styles.phoneMoreRow}>
            <span className={styles.phoneMoreNote}>Showing {phoneInitial} of {sessions.length} dates</span>
            <button type="button" className={styles.phoneMoreBtn} onClick={() => setShowAll(true)}>
              Show all dates ▾
            </button>
          </div>
        )}

        <p className={styles.phoneNote}>
          No date that suits you? Leave your number below and we&rsquo;ll tell
          you when the next batch opens.
        </p>
      </div>
    </section>
  );
}
