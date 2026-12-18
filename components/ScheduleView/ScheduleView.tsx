"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Programme, ProgrammeFamily, ProgrammeFamilySlug, Session } from "@/lib/types";
import {
  formatHKDateShort,
  formatHKDateShortRange,
  formatTimeRange,
  getSlots,
  sessionEarliestDate,
  sessionEvent,
  sessionFeePill,
  sessionLocation,
  sessionParticipants,
} from "@/lib/sessions";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import { programmeId } from "@/lib/programmes";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./ScheduleView.module.css";

type Props = {
  sessions: Session[];
  programmes: Programme[];
  programmeFamilies: ProgrammeFamily[];
};

type ProgrammeMeta = {
  fullName: string;
  familySlug: ProgrammeFamilySlug | string;
  navLabel: string;
};

const PHONE_PAGE_SIZE = 5;

// ---- helpers ---------------------------------------------------------------

function toIso(y: number, m0: number, d: number): string {
  return `${y}-${String(m0 + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function todayIso(): string {
  const d = new Date();
  return toIso(d.getFullYear(), d.getMonth(), d.getDate());
}

function buildCalendarGrid(year: number, month0: number) {
  const first = new Date(year, month0, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  const cells: Array<{ iso: string; day: number } | null> = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ iso: toIso(year, month0, d), day: d });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function daysInRange(startIso: string, endIso: string): string[] {
  const [sy, sm, sd] = startIso.split("-").map(Number);
  const [ey, em, ed] = endIso.split("-").map(Number);
  const start = new Date(Date.UTC(sy, sm - 1, sd));
  const end = new Date(Date.UTC(ey, em - 1, ed));
  const out: string[] = [];
  const cur = new Date(start.getTime());
  while (cur.getTime() <= end.getTime()) {
    out.push(`${cur.getUTCFullYear()}-${String(cur.getUTCMonth() + 1).padStart(2, "0")}-${String(cur.getUTCDate()).padStart(2, "0")}`);
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

function monthLabel(year: number, month0: number): string {
  return new Date(year, month0, 1).toLocaleDateString("en-HK", {
    month: "long",
    year: "numeric",
  });
}

function shiftMonth(year: number, month0: number, by: number): { year: number; month0: number } {
  const d = new Date(year, month0 + by, 1);
  return { year: d.getFullYear(), month0: d.getMonth() };
}

// ---- subcomponents ---------------------------------------------------------

function FeePill({ session }: { session: Session }) {
  const pill = sessionFeePill(session);
  if (!pill) return null;
  return (
    <span className={pill.kind === "free" ? `${styles.feePill} ${styles.feePillFree}` : `${styles.feePill} ${styles.feePillPaid}`}>
      {pill.text}
    </span>
  );
}

function Month({
  year, month0,
  dayToSessionId,
  bandStarts, bandEnds, bandMiddles,
  selected,
  onPick,
  today,
}: {
  year: number; month0: number;
  dayToSessionId: Map<string, string>;
  bandStarts: Set<string>; bandEnds: Set<string>; bandMiddles: Set<string>;
  selected: string | null;
  onPick: (iso: string) => void;
  today: string;
}) {
  const cells = buildCalendarGrid(year, month0);
  return (
    <div className={styles.month}>
      <p className={styles.monthLabel}>{monthLabel(year, month0)}</p>
      <div className={styles.dowRow}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className={styles.dow}>{d}</span>
        ))}
      </div>
      <div className={styles.dayGrid}>
        {cells.map((c, i) => {
          if (!c) return <span key={i} className={styles.empty} />;
          const shaded = dayToSessionId.has(c.iso);
          const isSelected = selected === c.iso;
          const isToday = c.iso === today;
          const rounded = bandStarts.has(c.iso) && bandEnds.has(c.iso)
            ? styles.dayShadedSingle
            : bandStarts.has(c.iso)
              ? styles.dayShadedStart
              : bandEnds.has(c.iso)
                ? styles.dayShadedEnd
                : bandMiddles.has(c.iso)
                  ? styles.dayShadedMiddle
                  : "";
          if (!shaded) {
            return (
              <span key={i} className={styles.dayCell}>
                {isToday && <span aria-hidden="true" className={styles.todayRing} />}
                <span className={styles.dayNum}>{c.day}</span>
              </span>
            );
          }
          return (
            <button
              key={i}
              type="button"
              className={`${styles.dayBtn} ${rounded} ${isSelected ? styles.daySelected : ""}`}
              aria-pressed={isSelected}
              aria-label={`${c.day} ${monthLabel(year, month0)}: session on this day`}
              onClick={() => onPick(c.iso)}
            >
              {isToday && <span aria-hidden="true" className={styles.todayRing} />}
              <span className={styles.dayNumShaded}>{c.day}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---- main component --------------------------------------------------------

export function ScheduleView({ sessions, programmes, programmeFamilies }: Props) {
  // Build a composite-id → metadata lookup. Keying on `p.slug` is wrong:
  // Hypnotherapy and DECODE both have `level-1`, so the second overwrote the
  // first and Hypnotherapy's Level 1 row rendered as DECODE (Part 4 §A1).
  const programmeMeta = useMemo(() => {
    const byFamily: Record<string, string> = {};
    programmeFamilies.forEach((f) => { byFamily[f.slug] = f.navLabel; });
    const map = new Map<string, ProgrammeMeta>();
    programmes.forEach((p) => {
      map.set(programmeId(p), {
        fullName: p.fullName,
        familySlug: p.family,
        navLabel: byFamily[p.family] ?? p.family,
      });
    });
    // Workshops aren't in `programmes` (they live in content/workshops.ts) but
    // the schedule carries their sessions under composite ids like
    // `workshops/<slug>`. Map those to the "Workshops" family label so the
    // Program column never falls back to "—".
    sessions.forEach((s) => {
      if (!map.has(s.programme) && s.programme.startsWith("workshops/")) {
        map.set(s.programme, {
          fullName: s.event ?? s.programme.slice("workshops/".length),
          familySlug: "workshops",
          navLabel: "Workshops",
        });
      }
    });
    return map;
  }, [programmes, programmeFamilies, sessions]);

  const getMeta = (slug: string): ProgrammeMeta => {
    const m = programmeMeta.get(slug);
    if (m) return m;
    return { fullName: slug, familySlug: "", navLabel: "—" };
  };

  // Sort sessions by earliest slot date, then filter to future + today-or-later.
  const todaySortable = todayIso();
  const sorted = useMemo(() => {
    return [...sessions]
      .filter((s) => s.published && sessionEarliestDate(s) >= todaySortable)
      .sort((a, b) => sessionEarliestDate(a).localeCompare(sessionEarliestDate(b)));
  }, [sessions, todaySortable]);

  // Search state
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  // Date picking
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const scrollTargets = useRef<Map<string, HTMLElement | null>>(new Map());

  // Build the shaded-day index: every ISO date between dateStart and dateEnd
  // for every slot of every session, mapped back to the session id (first
  // match wins when days overlap).
  const { dayToSessionId, bandStarts, bandEnds, bandMiddles } = useMemo(() => {
    const d2s = new Map<string, string>();
    const starts = new Set<string>();
    const ends = new Set<string>();
    const middles = new Set<string>();
    sorted.forEach((s) => {
      const slots = getSlots(s);
      slots.forEach((slot) => {
        const days = daysInRange(slot.dateStart, slot.dateEnd);
        days.forEach((d, i) => {
          if (!d2s.has(d)) d2s.set(d, s.id);
          if (days.length === 1) { starts.add(d); ends.add(d); }
          else if (i === 0) starts.add(d);
          else if (i === days.length - 1) ends.add(d);
          else middles.add(d);
        });
      });
    });
    return { dayToSessionId: d2s, bandStarts: starts, bandEnds: ends, bandMiddles: middles };
  }, [sorted]);

  // Calendar visible month. Default: earliest upcoming session, or current month.
  const initialMonth = useMemo(() => {
    const first = sorted[0];
    const base = first ? sessionEarliestDate(first) : todaySortable;
    const [y, m] = base.split("-").map(Number);
    return { year: y, month0: m - 1 };
  }, [sorted, todaySortable]);
  const [viewMonth, setViewMonth] = useState(initialMonth);

  // Filtering
  const filtered = useMemo(() => {
    if (!query) return sorted;
    return sorted.filter((s) => {
      const meta = getMeta(s.programme);
      const haystack = [
        meta.navLabel, meta.fullName,
        s.event ?? "", s.trainer ?? "",
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted, query, programmeMeta]);

  // Selected session (the one the picked day points to, if present in filtered)
  const selectedSessionId = selectedDate ? dayToSessionId.get(selectedDate) ?? null : null;

  // Scroll the selected session into view when the user picks a date
  useEffect(() => {
    if (!selectedSessionId) return;
    const el = scrollTargets.current.get(selectedSessionId);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedSessionId]);

  const pickDate = (iso: string) => {
    setSelectedDate((prev) => (prev === iso ? null : iso));
    setShowAll(true);  // ensure the matched row isn't hidden behind "Show all"
  };

  // Enquire target: /schedule#interest-form?p=<slug>&s=<id>&d=<date>
  const enquireHref = (s: Session) => {
    const params = new URLSearchParams();
    params.set("p", s.programme);
    params.set("s", s.id);
    params.set("d", getSlots(s)[0].dateStart);
    return `#interest-form?${params.toString()}`;
  };

  const hasAny = sorted.length > 0;
  const showingCount = filtered.length;
  const summaryLine = selectedDate
    ? (() => {
        const sid = dayToSessionId.get(selectedDate);
        if (!sid) return null;
        const s = sorted.find((x) => x.id === sid);
        if (!s) return null;
        const meta = getMeta(s.programme);
        return `${formatHKDateShort(selectedDate)} · ${meta.navLabel} — ${sessionEvent(s, meta.fullName)}`;
      })()
    : null;

  // Rows to render on phone. When no explicit "show all" and no date is
  // selected, cap at PHONE_PAGE_SIZE. Any selection auto-expands the list.
  const phoneRows = showAll || selectedDate ? filtered : filtered.slice(0, PHONE_PAGE_SIZE);
  const phoneCanShowMore = !showAll && filtered.length > PHONE_PAGE_SIZE;

  const nextMonth = shiftMonth(viewMonth.year, viewMonth.month0, 1);

  // Programme dropdown for the bottom form. Options: one per published
  // programme family + a "Not sure yet" empty option. The schedule form is
  // cross-programme so we present families, not slugs.
  const dropdownOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = programmeFamilies
      .filter((f) => f.published)
      .map((f) => ({ value: f.slug as string, label: f.navLabel }));
    opts.push({ value: "", label: "Not sure yet" });
    return opts;
  }, [programmeFamilies]);

  if (!hasAny) {
    return (
      <>
        <section className={styles.emptyWrap}>
          <h2 className={styles.emptyHead}>No dates yet</h2>
          <p className={styles.emptyLine}>
            Hong Kong dates for the coming months will be announced soon. Leave your
            details below and we&rsquo;ll be in touch as batches open.
          </p>
        </section>
        <section id="interest-form" className={styles.formWrap}>
          <div className={styles.formCard}>
            <InterestForm
              sourcePage="/schedule"
              heading="Tell us what you're interested in"
              dropdown={{ label: "Which programme?", options: dropdownOptions }}
              withMessage
            />
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <section className={styles.topRow} aria-labelledby="sch-h">
        <div className={styles.topMain}>
          <h2 id="sch-h" className={styles.heading}>
            Upcoming dates
            <span className={styles.count} aria-label={`${sorted.length} dates`}>{sorted.length}</span>
          </h2>
          <label className={styles.searchLabel}>
            <span className="sr-only">Search the schedule</span>
            <svg className={styles.searchIcon} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search programme, event or trainer"
              value={q}
              onChange={(e) => { setQ(e.target.value); setShowAll(true); }}
            />
          </label>
          {summaryLine && (
            <p className={styles.summary}>
              <span className={styles.summaryLabel}>Picked date:</span> {summaryLine}
              <button type="button" className={styles.summaryClear} onClick={() => setSelectedDate(null)}>
                Clear
              </button>
            </p>
          )}
          <p className={styles.showingLine}>Showing {showingCount} {showingCount === 1 ? "date" : "dates"}</p>
        </div>

        <div className={styles.calWrap}>
          {/* Laptop/desktop: always-visible two-month calendar */}
          <div className={styles.calDesk} aria-label="Calendar of upcoming dates">
            <div className={styles.calNav}>
              <button type="button" className={styles.calBtn} aria-label="Previous month" onClick={() => setViewMonth((v) => shiftMonth(v.year, v.month0, -1))}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              <button type="button" className={styles.calBtn} aria-label="Next month" onClick={() => setViewMonth((v) => shiftMonth(v.year, v.month0, 1))}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            </div>
            <div className={styles.monthsRow}>
              <Month
                year={viewMonth.year} month0={viewMonth.month0}
                dayToSessionId={dayToSessionId}
                bandStarts={bandStarts} bandEnds={bandEnds} bandMiddles={bandMiddles}
                selected={selectedDate} onPick={pickDate}
                today={todayIso()}
              />
              <Month
                year={nextMonth.year} month0={nextMonth.month0}
                dayToSessionId={dayToSessionId}
                bandStarts={bandStarts} bandEnds={bandEnds} bandMiddles={bandMiddles}
                selected={selectedDate} onPick={pickDate}
                today={todayIso()}
              />
            </div>
            <ul className={styles.legend}>
              <li><span className={`${styles.legendSwatch} ${styles.legendShade}`} />Session on this day</li>
              <li><span className={`${styles.legendSwatch} ${styles.legendPick}`} />Date you picked</li>
              <li><span className={`${styles.legendSwatch} ${styles.legendToday}`} />Today</li>
            </ul>
          </div>

          {/* Phone/tablet: folded details */}
          <details className={styles.calPhone}>
            <summary className={styles.calPhoneHead}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>Pick a date from the calendar</span>
              <svg className={styles.calPhoneChev} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <div className={styles.calPhoneBody}>
              <div className={styles.calNav}>
                <button type="button" className={styles.calBtn} aria-label="Previous month" onClick={() => setViewMonth((v) => shiftMonth(v.year, v.month0, -1))}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
                </button>
                <button type="button" className={styles.calBtn} aria-label="Next month" onClick={() => setViewMonth((v) => shiftMonth(v.year, v.month0, 1))}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                </button>
              </div>
              <Month
                year={viewMonth.year} month0={viewMonth.month0}
                dayToSessionId={dayToSessionId}
                bandStarts={bandStarts} bandEnds={bandEnds} bandMiddles={bandMiddles}
                selected={selectedDate} onPick={pickDate}
                today={todayIso()}
              />
              <ul className={`${styles.legend} ${styles.legendPhone}`}>
                <li><span className={`${styles.legendSwatch} ${styles.legendShade}`} />Session on this day</li>
                <li><span className={`${styles.legendSwatch} ${styles.legendPick}`} />Date you picked</li>
                <li><span className={`${styles.legendSwatch} ${styles.legendToday}`} />Today</li>
              </ul>
            </div>
          </details>
        </div>
      </section>

      {/* Laptop/desktop table */}
      <section className={styles.deskTableWrap} aria-label="Scheduled dates">
        <table className={styles.deskTable}>
          <thead>
            <tr className={styles.deskThead}>
              <th scope="col">Program</th>
              <th scope="col">Event</th>
              <th scope="col">Date</th>
              <th scope="col">Location</th>
              <th scope="col">Trainer / Instructor</th>
              <th scope="col">Participants</th>
              <th scope="col">Program fees</th>
              <th scope="col" className={styles.deskRight}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => {
              const meta = getMeta(s.programme);
              const selected = selectedSessionId === s.id;
              const slots = getSlots(s);
              const multi = slots.length > 1;
              const closed = Boolean(s.registrationClosed);
              return (
                <tr
                  key={s.id}
                  className={selected ? styles.deskRowSelected : undefined}
                  aria-selected={selected || undefined}
                  ref={(el) => { scrollTargets.current.set(s.id, el); }}
                >
                  <td className={styles.deskProg}><span className={styles.progEyebrow}>{meta.navLabel}</span></td>
                  <td className={styles.deskEvent}>{sessionEvent(s, meta.fullName)}</td>
                  <td className={styles.deskDate}>
                    {slots.map((slot, i) => (
                      <span key={i} className={styles.slotLine}>
                        {i === 0 && (
                          <span className={styles.slotDate}>{formatHKDateShortRange(slot.dateStart, slot.dateEnd)}</span>
                        )}
                        <span className={styles.slotTime}>
                          {formatTimeRange(slot.timeStart, slot.timeEnd)}
                          {multi ? ` (Slot ${i + 1})` : ""}
                        </span>
                      </span>
                    ))}
                  </td>
                  <td>{sessionLocation(s)}</td>
                  <td className={styles.deskTrainer}>{s.trainer ?? "—"}</td>
                  <td><span className={styles.chip}>{sessionParticipants(s)}</span></td>
                  <td><FeePill session={s} /></td>
                  <td className={styles.deskRight}>
                    {closed ? (
                      <span className={styles.closed}>Registration closed</span>
                    ) : (
                      <Link href={enquireHref(s)} className={styles.enquire}>Enquire</Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Phone/tablet stacked list — tightened (Kaivalya review 2026-12-08).
          Date leads, programme sits as a small kicker, "Seats: Not Limited"
          is dropped when there's no real limit, Enquire appears inline on
          the same row as the facts rather than on its own line. */}
      <section className={styles.phoneList} aria-label="Scheduled dates">
        {phoneRows.map((s) => {
          const meta = getMeta(s.programme);
          const selected = selectedSessionId === s.id;
          const slots = getSlots(s);
          const closed = Boolean(s.registrationClosed);
          const seats = sessionParticipants(s);
          const hasRealSeatLimit = seats !== "Not Limited";
          return (
            <article
              key={s.id}
              className={`${styles.phoneRow} ${selected ? styles.phoneRowSelected : ""}`}
              ref={(el) => { scrollTargets.current.set(s.id, el); }}
            >
              {/* Date leads. Fee pill sits on the right. */}
              <div className={styles.phoneDateFee}>
                <span className={styles.phoneDateBlock}>
                  <span className={styles.slotDate}>{formatHKDateShortRange(slots[0].dateStart, slots[0].dateEnd)}</span>
                  {slots.map((slot, i) => (
                    <span key={i} className={styles.slotTime}>
                      {formatTimeRange(slot.timeStart, slot.timeEnd)}
                    </span>
                  ))}
                </span>
                <FeePill session={s} />
              </div>

              {/* Small kicker + event. */}
              <span className={styles.progEyebrow}>{meta.navLabel}</span>
              <h3 className={styles.phoneEvent}>{sessionEvent(s, meta.fullName)}</h3>

              {/* Facts row — location · trainer [ · seats ] — with Enquire
                  inline at the right rather than on its own line. */}
              <div className={styles.phoneFoot}>
                <span className={styles.phoneFacts}>
                  <span>{sessionLocation(s)}</span>
                  {s.trainer && <>
                    <span aria-hidden="true" className={styles.factSep}>·</span>
                    <span>{s.trainer}</span>
                  </>}
                  {hasRealSeatLimit && <>
                    <span aria-hidden="true" className={styles.factSep}>·</span>
                    <span>{seats}</span>
                  </>}
                </span>
                {closed ? (
                  <span className={styles.closed}>Registration closed</span>
                ) : (
                  <Link href={enquireHref(s)} className={styles.enquireInline}>
                    Enquire →
                  </Link>
                )}
              </div>
            </article>
          );
        })}

        {phoneCanShowMore && (
          <button type="button" className={styles.showAll} onClick={() => setShowAll(true)}>
            Show all {filtered.length} dates ▾
          </button>
        )}
      </section>

      {/* Bottom: No date that suits you? + form + WhatsApp */}
      <section id="interest-form" className={styles.formWrap}>
        <div className={styles.formIntro}>
          <h2 className={styles.formHeading}>No date that suits you?</h2>
          <p className={styles.formLine}>
            Leave your details and we&rsquo;ll tell you when the next batch opens.
          </p>
          <a
            href={whatsappHref()}
            {...whatsappAttrs()}
            className={whatsappEnabled() ? `btn--p3-wa ${styles.waBtn}` : `btn--p3-out ${styles.waBtn}`}
          >
            {whatsappEnabled() && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
              </svg>
            )}
            {whatsappLabel()}
          </a>
        </div>
        <div className={styles.formCard}>
          <InterestForm
            sourcePage="/schedule"
            heading="Tell us what you're interested in"
            dropdown={{ label: "Which programme?", options: dropdownOptions }}
            withMessage
          />
        </div>
      </section>
    </>
  );
}
