// Pure date formatters for HK ISO dates — no imports, no runtime deps, no
// browser or Node APIs beyond the plain `Date` constructor used for weekday
// math. Kept standalone so `tools/test-dates.mjs` can import it directly via
// `node --experimental-strip-types` without pulling in the content layer.
//
// Dates are canonical ISO "YYYY-MM-DD" strings in Hong Kong local time.
// Everything that formats them must stay in HK time regardless of where the
// viewer's browser (or the Node render host) happens to run. Earlier helpers
// built a Date from the ISO + "+08:00" and then read `.getDate()` /
// `.getMonth()` / `.getFullYear()`, which silently use the process zone — at
// or west of UTC the day number came out one lower, so "19–20 Dec 2026"
// rendered as "18–19 Dec 2026" in UTC. Part 4 §A2.
//
// Fix: parse the parts out of the string directly. The ISO IS the HK date,
// so string-level splitting avoids Date entirely for the "day" and "month"
// components. Weekday uses `Date.UTC(y, m-1, d).getUTCDay()`, which is a
// pure Y/M/D → weekday map and matches the HK calendar because HK has no
// daylight-saving changes.

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;
const WEEKDAY_SHORT = [
  "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat",
] as const;

export function parseIsoDate(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map((n) => Number.parseInt(n, 10));
  return { y, m, d };
}

export function weekdayShort(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return WEEKDAY_SHORT[dow];
}

export function formatHKDate(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  return `${weekdayShort(iso)}, ${d} ${MONTH_SHORT[m - 1]} ${y}`;
}

export function formatHKDateRange(start: string, end: string): string {
  if (start === end) return formatHKDate(start);
  const a = parseIsoDate(start);
  const b = parseIsoDate(end);
  const sameMonth = a.y === b.y && a.m === b.m;
  if (sameMonth) {
    return `${a.d}–${b.d} ${MONTH_SHORT[a.m - 1]} ${a.y}`;
  }
  return `${formatHKDate(start)} – ${formatHKDate(end)}`;
}

// Short date like "12 Dec 2026" (no weekday) — matches the Part 3 table.
export function formatHKDateShort(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  return `${d} ${MONTH_SHORT[m - 1]} ${y}`;
}

// Short range like "19 – 20 Dec 2026" or "30 – 31 Jan 2027". Uses an en-dash
// with spaces for legibility, matching the mockup copy exactly.
export function formatHKDateShortRange(start: string, end: string): string {
  if (start === end) return formatHKDateShort(start);
  const a = parseIsoDate(start);
  const b = parseIsoDate(end);
  const sameMonth = a.y === b.y && a.m === b.m;
  if (sameMonth) {
    return `${a.d} – ${b.d} ${MONTH_SHORT[a.m - 1]} ${a.y}`;
  }
  return `${formatHKDateShort(start)} – ${formatHKDateShort(end)}`;
}

// "10:00 am – 12:00 pm". The mockups use lower-case am/pm; we match.
export function formatTimeRange(timeStart: string, timeEnd: string): string {
  return `${formatTime(timeStart)} – ${formatTime(timeEnd)}`;
}

function formatTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const period = h < 12 ? "am" : "pm";
  const twelve = ((h + 11) % 12) + 1;
  const mm = m === 0 ? "" : `:${String(m).padStart(2, "0")}`;
  return `${twelve}${mm} ${period}`;
}
