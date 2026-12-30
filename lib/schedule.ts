// Pure helpers for the Upcoming Programs page (components/ScheduleView).
//
// Nothing here imports code, so tools/test-schedule.mjs can load this file
// directly with `node --experimental-strip-types` (the type import below is
// erased). Dates are canonical ISO "YYYY-MM-DD" strings in Hong Kong time,
// exactly as in lib/dates.ts: day and month come from the string, weekday
// from Date.UTC, so nothing depends on the zone the code runs in.

import type { Session, SessionMode, SessionSlot } from "@/lib/types";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTH_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export type YearMonth = { year: number; month: number };   // month is 1–12

/** One upcoming program, with everything the page shows about it worked out once. */
export type ScheduleItem = {
  id: string;
  session: Session;
  /** "hypnotherapy" | "decode" | "tasso" | "born-again" | "workshops" | "" */
  family: string;
  familyLabel: string;
  title: string;
  slots: SessionSlot[];
  first: string;             // first day, ISO
  last: string;              // last day, ISO
  days: string[];            // every day it runs on, sorted
  lane: number;              // its line in the calendar (see assignLanes)
  location: string;
  trainer: string | null;
  fee: { kind: "free" | "paid"; text: string } | null;
  /** The session's own words for its seats: "Not Limited", "Up to 20", "12 seats". */
  seats: string | null;
  closed: boolean;
  enquireHref: string;
};

// ---- dates -----------------------------------------------------------------

function parts(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map((n) => Number.parseInt(n, 10));
  return { y, m, d };
}

export function toIso(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function utc(iso: string): Date {
  const { y, m, d } = parts(iso);
  return new Date(Date.UTC(y, m - 1, d));
}

function isoOf(date: Date): string {
  return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

/** Today's date in Hong Kong, whatever zone the visitor (or the build) is in. */
export function hkTodayIso(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

/** Every date from start to end, both included. */
export function daysBetween(startIso: string, endIso: string): string[] {
  const out: string[] = [];
  const end = utc(endIso).getTime();
  const cur = utc(startIso);
  // A reversed range is treated as one day rather than looping for ever.
  if (cur.getTime() > end) return [startIso];
  while (cur.getTime() <= end && out.length < 400) {
    out.push(isoOf(cur));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

export function monthOf(iso: string): YearMonth {
  const { y, m } = parts(iso);
  return { year: y, month: m };
}

export function shiftMonth(ym: YearMonth, by: number): YearMonth {
  const d = new Date(Date.UTC(ym.year, ym.month - 1 + by, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

export function monthName(ym: YearMonth): string {
  return MONTH_LONG[ym.month - 1];
}

/** The month as weeks that start on Monday. Days outside the month are null. */
export function monthWeeks(ym: YearMonth): Array<Array<string | null>> {
  const daysInMonth = new Date(Date.UTC(ym.year, ym.month, 0)).getUTCDate();
  const firstDow = new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay();   // 0 = Sunday
  const lead = (firstDow + 6) % 7;                                             // Monday-first
  const cells: Array<string | null> = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(toIso(ym.year, ym.month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function dayNumber(iso: string): number {
  return parts(iso).d;
}

function wd(iso: string): string {
  return WEEKDAY_SHORT[utc(iso).getUTCDay()];
}

function mon(iso: string): string {
  return MONTH_SHORT[parts(iso).m - 1];
}

/** "Sat 23 Jan" */
export function fmtDay(iso: string): string {
  return `${wd(iso)} ${parts(iso).d} ${mon(iso)}`;
}

/** "23 January 2027" — for screen-reader labels, where the year matters. */
export function fmtDayLong(iso: string): string {
  const { y, m, d } = parts(iso);
  return `${d} ${MONTH_LONG[m - 1]} ${y}`;
}

/**
 * A date or a date range.
 *   with weekdays:    "Mon 11 Jan" · "Sat 16 – Sun 17 Jan" · "Sat 30 Jan – Wed 3 Feb"
 *   without weekdays: "11 Jan"     · "20 – 24 Jan"         · "30 Jan – 3 Feb"
 */
export function fmtRange(startIso: string, endIso: string, weekdays: boolean): string {
  const a = parts(startIso);
  const b = parts(endIso);
  const w = (iso: string) => (weekdays ? `${wd(iso)} ` : "");
  if (startIso === endIso) return `${w(startIso)}${a.d} ${mon(startIso)}`;
  if (a.y === b.y && a.m === b.m) return `${w(startIso)}${a.d} – ${w(endIso)}${b.d} ${mon(endIso)}`;
  return `${w(startIso)}${a.d} ${mon(startIso)} – ${w(endIso)}${b.d} ${mon(endIso)}`;
}

/**
 * The same with the year, for the main date of a program:
 * "Sat 9 Jan 2027" · "Sat 16 – Sun 17 Jan 2027" · "Wed 30 Dec 2026 – Sat 2 Jan 2027"
 */
export function fmtRangeYear(startIso: string, endIso: string): string {
  const a = parts(startIso);
  const b = parts(endIso);
  if (a.y === b.y) return `${fmtRange(startIso, endIso, true)} ${b.y}`;
  return `${fmtDay(startIso)} ${a.y} – ${fmtDay(endIso)} ${b.y}`;
}

/** A short date for a narrow table row, one or two lines: "11 Jan" · "16–17 Jan" · "30 Jan –" + "3 Feb". */
export function compactDateLines(firstIso: string, lastIso: string): string[] {
  const a = parts(firstIso);
  const b = parts(lastIso);
  if (firstIso === lastIso) return [`${a.d} ${mon(firstIso)}`];
  if (a.y === b.y && a.m === b.m) return [`${a.d}–${b.d} ${mon(lastIso)}`];
  return [`${a.d} ${mon(firstIso)} –`, `${b.d} ${mon(lastIso)}`];
}

/**
 * The date a card leads with: the day the program starts, its month, and
 * under it the weekdays it runs ("Sat", "Sat–Sun") or "2 slots".
 */
export function leadParts(firstIso: string, lastIso: string, slotCount: number): { month: string; day: string; foot: string } {
  let foot: string;
  if (slotCount > 1) foot = `${slotCount} slots`;
  else if (firstIso === lastIso) foot = wd(firstIso);
  else foot = `${wd(firstIso)}–${wd(lastIso)}`;
  return { month: mon(firstIso), day: String(parts(firstIso).d), foot };
}

// ---- sessions --------------------------------------------------------------

/** Same rule as lib/sessions.getSlots: `slots` when present, else the flat fields. */
export function slotsOf(s: Session): SessionSlot[] {
  if (s.slots && s.slots.length > 0) return s.slots;
  return [{ dateStart: s.dateStart, dateEnd: s.dateEnd, timeStart: s.timeStart, timeEnd: s.timeEnd, mode: s.mode }];
}

export function modeLabel(mode: SessionMode): string {
  return mode === "virtual" ? "Virtual" : "On-site";
}

/** "Virtual", "On-site" or "Virtual + On-site" — each mode once, in slot order. */
export function modesLabel(slots: SessionSlot[]): string {
  const seen: string[] = [];
  slots.forEach((slot) => {
    const label = modeLabel(slot.mode);
    if (!seen.includes(label)) seen.push(label);
  });
  return seen.join(" + ");
}

/**
 * Every slot of a program, spelled out — so split dates can never hide
 * inside one range. A program with one slot gives one row with no label.
 *   { label: "Slot 1", date: "Mon 4 – Fri 8 Jan 2027", time: "9 am – 6 pm", mode: "On-site" }
 */
export function slotRows(
  slots: SessionSlot[],
  fmtTime: (start: string, end: string) => string,
): Array<{ label: string | null; date: string; time: string; mode: string }> {
  return slots.map((slot, i) => ({
    label: slots.length > 1 ? `Slot ${i + 1}` : null,
    date: fmtRangeYear(slot.dateStart, slot.dateEnd),
    time: fmtTime(slot.timeStart, slot.timeEnd),
    mode: modeLabel(slot.mode),
  }));
}

/** The short dates of every slot for a narrow row, each different range once: ["4–8 Jan", "10 Jan"]. */
export function compactSlotDates(slots: SessionSlot[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  slots.forEach((slot) => {
    const key = `${slot.dateStart}/${slot.dateEnd}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(...compactDateLines(slot.dateStart, slot.dateEnd));
  });
  return out;
}

/** The slots that run on this day, each with its place in the program (0 = Slot 1). */
export function slotsOn(slots: SessionSlot[], dayIso: string): Array<{ slot: SessionSlot; index: number }> {
  return slots
    .map((slot, index) => ({ slot, index }))
    .filter(({ slot }) => dayIso >= slot.dateStart && dayIso <= slot.dateEnd);
}

/** "The Healing Presence, Yelahanka, Bengaluru" → the place name and the rest of the address. */
export function splitPlace(location: string): { head: string; rest: string } {
  const i = location.indexOf(",");
  if (i < 0) return { head: location.trim(), rest: "" };
  return { head: location.slice(0, i).trim(), rest: location.slice(i) };
}

/**
 * One lane per program, so two programs on the same day sit under each
 * other in the calendar instead of on top of each other. Give the items
 * sorted by their first day; the earlier program keeps the upper lane.
 */
export function assignLanes(items: Array<{ id: string; days: string[] }>): Map<string, number> {
  const busy = new Map<string, Set<number>>();
  const lanes = new Map<string, number>();
  items.forEach((item) => {
    let lane = 0;
    while (item.days.some((day) => busy.get(day)?.has(lane))) lane += 1;
    item.days.forEach((day) => {
      if (!busy.has(day)) busy.set(day, new Set());
      busy.get(day)!.add(lane);
    });
    lanes.set(item.id, lane);
  });
  return lanes;
}
