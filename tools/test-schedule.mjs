// Tests for lib/schedule.ts — the pure helpers behind the Upcoming Programs
// page (dates, the month grid, calendar lanes, the "when" lines).
//
// Like tools/test-dates.mjs this imports the real module under Node's
// strip-types loader and runs every case under three process time zones:
// the answers must be the brief's exact strings AND the same in all three.
//
// Run:  node --experimental-strip-types --no-warnings=ExperimentalWarning tools/test-schedule.mjs

import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, "..");
const CHILD_FLAG = "--child";

const slot = (dateStart, dateEnd, timeStart, timeEnd, mode) => ({ dateStart, dateEnd, timeStart, timeEnd, mode });
// "@time" stands for the time formatter argument of slotRows.
const CASES = [
  { fn: "fmtDay", args: ["2027-01-23"], want: "Sat 23 Jan" },
  { fn: "fmtDayLong", args: ["2027-01-23"], want: "23 January 2027" },
  { fn: "fmtRange", args: ["2027-01-11", "2027-01-11", true], want: "Mon 11 Jan" },
  { fn: "fmtRange", args: ["2027-01-16", "2027-01-17", true], want: "Sat 16 – Sun 17 Jan" },
  { fn: "fmtRange", args: ["2027-01-30", "2027-02-03", true], want: "Sat 30 Jan – Wed 3 Feb" },
  { fn: "fmtRange", args: ["2027-01-20", "2027-01-24", false], want: "20 – 24 Jan" },
  { fn: "fmtRange", args: ["2026-12-30", "2027-01-02", false], want: "30 Dec – 2 Jan" },
  { fn: "fmtRangeYear", args: ["2027-01-09", "2027-01-09"], want: "Sat 9 Jan 2027" },
  { fn: "fmtRangeYear", args: ["2027-01-16", "2027-01-17"], want: "Sat 16 – Sun 17 Jan 2027" },
  { fn: "fmtRangeYear", args: ["2027-01-30", "2027-02-03"], want: "Sat 30 Jan – Wed 3 Feb 2027" },
  { fn: "fmtRangeYear", args: ["2026-12-30", "2027-01-02"], want: "Wed 30 Dec 2026 – Sat 2 Jan 2027" },
  { fn: "leadParts", args: ["2027-01-11", "2027-01-11", 1], want: { month: "Jan", day: "11", foot: "Mon" } },
  { fn: "leadParts", args: ["2027-01-20", "2027-01-24", 1], want: { month: "Jan", day: "20", foot: "Wed–Sun" } },
  { fn: "leadParts", args: ["2027-01-30", "2027-02-03", 1], want: { month: "Jan", day: "30", foot: "Sat–Wed" } },
  { fn: "leadParts", args: ["2027-01-04", "2027-01-10", 2], want: { month: "Jan", day: "4", foot: "2 slots" } },
  { fn: "compactDateLines", args: ["2027-01-11", "2027-01-11"], want: ["11 Jan"] },
  { fn: "compactDateLines", args: ["2027-01-16", "2027-01-17"], want: ["16–17 Jan"] },
  { fn: "compactDateLines", args: ["2027-01-30", "2027-02-03"], want: ["30 Jan –", "3 Feb"] },
  { fn: "daysBetween", args: ["2027-01-30", "2027-02-03"], want: ["2027-01-30", "2027-01-31", "2027-02-01", "2027-02-02", "2027-02-03"] },
  { fn: "daysBetween", args: ["2027-02-03", "2027-01-30"], want: ["2027-02-03"] },
  { fn: "shiftMonth", args: [{ year: 2026, month: 12 }, 1], want: { year: 2027, month: 1 } },
  { fn: "shiftMonth", args: [{ year: 2027, month: 1 }, -1], want: { year: 2026, month: 12 } },
  { fn: "monthOf", args: ["2027-02-17"], want: { year: 2027, month: 2 } },
  { fn: "monthName", args: [{ year: 2027, month: 2 }], want: "February" },
  // January 2027 starts on a Friday: Monday-first, four empty cells first.
  { fn: "monthWeeks", args: [{ year: 2027, month: 1 }], pick: "firstWeek", want: [null, null, null, null, "2027-01-01", "2027-01-02", "2027-01-03"] },
  { fn: "monthWeeks", args: [{ year: 2027, month: 1 }], pick: "lastWeek", want: ["2027-01-25", "2027-01-26", "2027-01-27", "2027-01-28", "2027-01-29", "2027-01-30", "2027-01-31"] },
  { fn: "monthWeeks", args: [{ year: 2027, month: 1 }], pick: "weekCount", want: 5 },
  // February 2027: 28 days starting on a Monday — exactly four weeks.
  { fn: "monthWeeks", args: [{ year: 2027, month: 2 }], pick: "weekCount", want: 4 },
  { fn: "monthWeeks", args: [{ year: 2028, month: 2 }], pick: "lastWeek", want: ["2028-02-28", "2028-02-29", null, null, null, null, null] },
  // Hong Kong is UTC+8: 17:30 UTC is already the next day there.
  { fn: "hkTodayIso", args: ["@date:2026-12-29T17:30:00Z"], want: "2026-12-30" },
  { fn: "hkTodayIso", args: ["@date:2026-12-29T15:59:59Z"], want: "2026-12-29" },
  { fn: "modesLabel", args: [[slot("2027-01-09", "2027-01-09", "10:00", "18:00", "virtual"), slot("2027-01-10", "2027-01-10", "10:00", "18:00", "on-site")]], want: "Virtual + On-site" },
  { fn: "splitPlace", args: ["The Healing Presence, Yelahanka, Bengaluru"], want: { head: "The Healing Presence", rest: ", Yelahanka, Bengaluru" } },
  { fn: "splitPlace", args: ["Hong Kong"], want: { head: "Hong Kong", rest: "" } },
  // one slot: one row, no label
  {
    fn: "slotRows",
    args: [[slot("2027-01-11", "2027-01-11", "10:00", "17:00", "on-site")], "@time"],
    want: [{ label: null, date: "Mon 11 Jan 2027", time: "10:00-17:00", mode: "On-site" }],
  },
  // split dates (ekaaindia.com, Level 4): each slot keeps its own dates
  {
    fn: "slotRows",
    args: [[slot("2027-01-04", "2027-01-08", "09:00", "18:00", "on-site"), slot("2027-01-10", "2027-01-10", "09:00", "18:00", "on-site")], "@time"],
    want: [
      { label: "Slot 1", date: "Mon 4 – Fri 8 Jan 2027", time: "09:00-18:00", mode: "On-site" },
      { label: "Slot 2", date: "Sun 10 Jan 2027", time: "09:00-18:00", mode: "On-site" },
    ],
  },
  // two slots, one online and one in the room
  {
    fn: "slotRows",
    args: [[slot("2027-01-09", "2027-01-09", "10:00", "18:00", "virtual"), slot("2027-01-10", "2027-01-10", "10:00", "18:00", "on-site")], "@time"],
    want: [
      { label: "Slot 1", date: "Sat 9 Jan 2027", time: "10:00-18:00", mode: "Virtual" },
      { label: "Slot 2", date: "Sun 10 Jan 2027", time: "10:00-18:00", mode: "On-site" },
    ],
  },
  // the short dates of a narrow row: every different range once
  { fn: "compactSlotDates", args: [[slot("2027-01-04", "2027-01-08", "09:00", "18:00", "on-site"), slot("2027-01-10", "2027-01-10", "09:00", "18:00", "on-site")]], want: ["4–8 Jan", "10 Jan"] },
  { fn: "compactSlotDates", args: [[slot("2027-01-16", "2027-01-16", "10:00", "12:00", "virtual"), slot("2027-01-16", "2027-01-16", "19:00", "21:00", "virtual")]], want: ["16 Jan"] },
  { fn: "compactSlotDates", args: [[slot("2027-01-30", "2027-02-03", "10:00", "18:00", "on-site")]], want: ["30 Jan –", "3 Feb"] },
  // the slots that run on one day
  {
    fn: "slotsOn",
    args: [[slot("2027-01-04", "2027-01-08", "09:00", "18:00", "on-site"), slot("2027-01-10", "2027-01-10", "09:00", "18:00", "on-site")], "2027-01-10"],
    pick: "indexes",
    want: [1],
  },
  {
    fn: "slotsOn",
    args: [[slot("2027-01-16", "2027-01-16", "10:00", "12:00", "virtual"), slot("2027-01-16", "2027-01-16", "19:00", "21:00", "virtual")], "2027-01-16"],
    pick: "indexes",
    want: [0, 1],
  },
  {
    fn: "slotsOn",
    args: [[slot("2027-01-04", "2027-01-08", "09:00", "18:00", "on-site"), slot("2027-01-10", "2027-01-10", "09:00", "18:00", "on-site")], "2027-01-09"],
    pick: "indexes",
    want: [],
  },
  // Three programs on one weekend get three lanes; the next day starts again at 0.
  {
    fn: "assignLanes",
    args: [[
      { id: "a", days: ["2027-01-09", "2027-01-10"] },
      { id: "b", days: ["2027-01-10"] },
      { id: "c", days: ["2027-01-09", "2027-01-10"] },
      { id: "d", days: ["2027-01-11"] },
    ]],
    pick: "entries",
    want: [["a", 0], ["b", 1], ["c", 2], ["d", 0]],
  },
];

// ---- child: import the real module, run the cases, print JSON ----
if (process.argv.includes(CHILD_FLAG)) {
  const mod = await import(pathToFileURL(resolve(projectRoot, "lib/schedule.ts")).href);
  const out = CASES.map((c) => {
    const args = c.args.map((a) => {
      if (a === "@time") return (start, end) => `${start}-${end}`;
      if (typeof a === "string" && a.startsWith("@date:")) return new Date(a.slice(6));
      return a;
    });
    let got = mod[c.fn](...args);
    if (c.pick === "firstWeek") got = got[0];
    if (c.pick === "lastWeek") got = got[got.length - 1];
    if (c.pick === "weekCount") got = got.length;
    if (c.pick === "entries") got = [...got.entries()];
    if (c.pick === "indexes") got = got.map((x) => x.index);
    return { got };
  });
  process.stdout.write(JSON.stringify(out));
  process.exit(0);
}

// ---- parent: one child per time zone ----
const TZS = ["UTC", "America/New_York", "Asia/Hong_Kong"];
const perTz = {};
let failed = 0;

for (const tz of TZS) {
  const res = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--no-warnings=ExperimentalWarning", fileURLToPath(import.meta.url), CHILD_FLAG],
    { env: { ...process.env, TZ: tz }, encoding: "utf8" },
  );
  if (res.status !== 0) {
    console.log(`FAIL  ${tz}: the child process stopped — ${(res.stderr || "").trim().split("\n").slice(-3).join(" | ")}`);
    failed += 1;
    continue;
  }
  perTz[tz] = JSON.parse(res.stdout);
  CASES.forEach((c, i) => {
    const got = perTz[tz][i].got;
    const ok = JSON.stringify(got) === JSON.stringify(c.want);
    const label = `${c.fn}${c.pick ? `.${c.pick}` : ""}(${c.args.map((a) => (typeof a === "string" ? JSON.stringify(a) : Array.isArray(a) ? "[…]" : JSON.stringify(a))).join(", ")})`;
    if (ok) console.log(`PASS  ${tz.padEnd(18)} ${label}`);
    else {
      failed += 1;
      console.log(`FAIL  ${tz.padEnd(18)} ${label}\n      want ${JSON.stringify(c.want)}\n      got  ${JSON.stringify(got)}`);
    }
  });
}

if (failed > 0) {
  console.error(`\n${failed} failing assertion${failed === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(`\n${CASES.length} cases × ${TZS.length} time zones: all pass.`);
