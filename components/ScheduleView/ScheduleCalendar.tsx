"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import { formatTimeRange } from "@/lib/sessions";
import {
  dayNumber,
  fmtDay,
  fmtDayLong,
  fmtRange,
  fmtRangeYear,
  modeLabel,
  monthName,
  monthWeeks,
  shiftMonth,
  slotsOn,
  splitPlace,
} from "@/lib/schedule";
import type { ScheduleItem, YearMonth } from "@/lib/schedule";
import styles from "./ScheduleView.module.css";

// The calendar of the Upcoming Programs page. One component, two places:
//   "sheet"  what the floating Calendar button opens — a sheet on phone and
//            tablet (CalendarSheet below), a panel above the button on laptop
//            and desktop (in ScheduleView; month left, programs right)
//   "plain"  the page with no dates yet — an empty month, nothing to pick
//
// A thin coloured line under a day means a program runs that day; the lines
// of one program join up, and two programs on the same day sit on two lines
// (item.lane). Picking a day lists its programs under the month. The list on
// the page never changes because of the calendar.

type Props = {
  items: ScheduleItem[];
  month: YearMonth;
  onMonth: (next: YearMonth) => void;
  picked: string | null;
  onPick: (iso: string) => void;
  today: string;
  variant: "sheet" | "plain";
  onEnquire: (item: ScheduleItem) => void;
  headingId: string;
};

const DOW = ["M", "T", "W", "T", "F", "S", "S"];

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

export function ScheduleCalendar({ items, month, onMonth, picked, onPick, today, variant, onEnquire, headingId }: Props) {
  const weeks = monthWeeks(month);

  // day → the programs that run on it
  const byDay = new Map<string, ScheduleItem[]>();
  items.forEach((item) => {
    item.days.forEach((day) => {
      const list = byDay.get(day);
      if (list) list.push(item);
      else byDay.set(day, [item]);
    });
  });

  // How many lines this month needs under a day (at least two, so months
  // keep one height while you page through them).
  const monthDays = new Set(weeks.flat().filter((d): d is string => d !== null));
  const lanes = items.reduce((max, item) => (item.days.some((d) => monthDays.has(d)) ? Math.max(max, item.lane + 1) : max), 0);

  const dayItems = picked ? byDay.get(picked) ?? [] : [];
  const todayShown = monthDays.has(today);

  const prev = (
    <button type="button" className={styles.calNavBtn} aria-label="Previous month" onClick={() => onMonth(shiftMonth(month, -1))}>
      <Chevron dir="left" />
    </button>
  );
  const next = (
    <button type="button" className={styles.calNavBtn} aria-label="Next month" onClick={() => onMonth(shiftMonth(month, 1))}>
      <Chevron dir="right" />
    </button>
  );
  const title = (
    <h2 id={headingId} className={styles.calTitle} aria-live="polite">
      {monthName(month)} <em>{month.year}</em>
    </h2>
  );

  return (
    <div
      className={`${styles.cal} ${variant === "sheet" ? styles.calSheet : styles.calPlain}`}
      style={{ "--lanes": lanes } as CSSProperties}
    >
      <div className={styles.calMonth}>
      <div className={styles.calHead}>{prev}{title}{next}</div>

      <div className={styles.calDow} aria-hidden="true">
        {DOW.map((d, i) => (
          <span key={i} className={i >= 5 ? styles.calWeekend : undefined}>{d}</span>
        ))}
      </div>

      <div className={styles.calWeeks} role="group" aria-labelledby={headingId}>
        {weeks.map((week, wi) => (
          <div key={wi} className={styles.calWeek}>
            {items.map((item) =>
              item.slots.map((slot, si) => {
                const cols: number[] = [];
                week.forEach((day, col) => {
                  if (day && day >= slot.dateStart && day <= slot.dateEnd) cols.push(col);
                });
                if (cols.length === 0) return null;
                const c0 = cols[0];
                const c1 = cols[cols.length - 1];
                const starts = week[c0] === slot.dateStart;
                const ends = week[c1] === slot.dateEnd;
                return (
                  <span
                    key={`${item.id}-${si}`}
                    aria-hidden="true"
                    data-fam={item.family}
                    className={`${styles.fam} ${styles.calBar} ${starts ? styles.calBarStart : ""} ${ends ? styles.calBarEnd : ""}`}
                    style={{
                      left: `calc(${c0} * 100% / 7 + ${starts ? 7 : 0}px)`,
                      width: `calc(${c1 - c0 + 1} * 100% / 7 - ${(starts ? 7 : 0) + (ends ? 7 : 0)}px)`,
                      top: `calc(var(--num) + 2px + ${item.lane} * 6px)`,
                    }}
                  />
                );
              }),
            )}
            <div className={styles.calDays}>
              {week.map((day, col) => {
                if (!day) return <span key={col} />;
                const count = byDay.get(day)?.length ?? 0;
                const cls = [
                  styles.calDay,
                  col >= 5 ? styles.calWeekend : "",
                  count > 0 ? styles.calDayOn : "",
                  day === today ? styles.calToday : "",
                ].join(" ");
                if (count === 0) {
                  return (
                    <span key={col} className={cls}>
                      <span className={styles.calNum}>{dayNumber(day)}</span>
                    </span>
                  );
                }
                return (
                  <button
                    key={col}
                    type="button"
                    className={cls}
                    aria-pressed={day === picked}
                    aria-label={`${fmtDayLong(day)}: ${count} ${count === 1 ? "program" : "programs"}`}
                    onClick={() => onPick(day)}
                  >
                    <span className={styles.calNum}>{dayNumber(day)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {(items.length > 0 || todayShown) && (
        <ul className={styles.calLegend}>
          {items.length > 0 && <li><span className={styles.legLine} aria-hidden="true" />Session on this day</li>}
          {items.length > 0 && <li><span className={styles.legPick} aria-hidden="true" />Date you picked</li>}
          {todayShown && <li><span className={styles.legToday} aria-hidden="true" />Today</li>}
        </ul>
      )}
      </div>

      {picked && dayItems.length > 0 && (
        <div className={styles.calPicked} aria-live="polite">
          <div className={styles.calPickedHead}>
            <h3 className={styles.calPickedTitle}>{fmtDay(picked)}</h3>
            <span className={styles.count}>{dayItems.length} {dayItems.length === 1 ? "program" : "programs"}</span>
          </div>
          <ul className={styles.calRows}>
            {dayItems.map((item) => (
              <li key={item.id} className={`${styles.fam} ${styles.calRow}`} data-fam={item.family}>
                <span className={styles.calRowBar} aria-hidden="true" />
                <div className={styles.calRowText}>
                  <p className={styles.calRowTitle}>{item.title}</p>
                  {/* The slot (or slots) that run on the picked date. */}
                  {slotsOn(item.slots, picked).map(({ slot, index }) => (
                    <p key={index} className={styles.calRowMeta}>
                      {item.slots.length > 1 && <><strong>Slot {index + 1}</strong> · </>}
                      <span className={styles.nowrap}>{fmtRange(slot.dateStart, slot.dateEnd, false)}</span> · <span className={styles.nowrap}>{formatTimeRange(slot.timeStart, slot.timeEnd)}</span> · <span className={styles.nowrap}>{modeLabel(slot.mode)}</span>
                    </p>
                  ))}
                  <p className={styles.calRowMeta}>{splitPlace(item.location).head}</p>
                  {item.closed && <p className={styles.calRowClosed}>Registration closed</p>}
                </div>
                {!item.closed && (
                  <a href={item.enquireHref} className={`${styles.enquire} ${styles.enquireSm}`} onClick={() => onEnquire(item)}>
                    Enquire<span className="sr-only">: {item.title}, {fmtRangeYear(item.first, item.last)}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ---- the sheet (phone and tablet) ----

type SheetProps = {
  open: boolean;
  onClose: () => void;
  /** The button that opens the sheet: focus goes back to it on close.
      (Safari does not focus a button on tap, so we cannot rely on
      document.activeElement at opening time.) */
  returnFocus: RefObject<HTMLElement | null>;
  children: ReactNode;
};

// Same behaviour as components/RegisterSheet: slides up from the bottom,
// dark scrim, drag handle, close button. (From 1100px ScheduleView shows the
// calendar above its button instead, so this sheet is not used there.)
// Focus stays inside, Escape and a tap on the scrim close it, the page
// behind does not scroll, and focus goes back to the button that opened it.
export function CalendarSheet({ open, onClose, returnFocus, children }: SheetProps) {
  const [mounted, setMounted] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // The latest onClose without re-running the open/close effect below: that
  // effect moves focus, and must not fire again each time the parent renders.
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onCloseRef.current(); return; }
      if (e.key !== "Tab") return;
      const root = sheetRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      returnFocus.current?.focus({ preventScroll: true });
    };
    // returnFocus is a ref: stable for the life of the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className={styles.sheetRoot} role="dialog" aria-modal="true" aria-labelledby="cal-sheet-title">
      <button type="button" aria-label="Close" className={styles.sheetScrim} onClick={onClose} tabIndex={-1} />
      <section className={styles.sheet} ref={sheetRef}>
        <span aria-hidden="true" className={styles.sheetHandle} />
        <div className={styles.sheetHead}>
          <p id="cal-sheet-title" className={styles.sheetTitle}>Pick a date from the calendar</p>
          <button type="button" ref={closeRef} aria-label="Close" className={styles.sheetClose} onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        {children}
      </section>
    </div>,
    document.body,
  );
}
