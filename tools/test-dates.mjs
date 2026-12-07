// Part 4 §A2 acceptance test.
//
// The HK date formatters must return the same output regardless of the
// process timezone. Earlier helpers used `a.getDate()` on a Date built from
// an ISO + "+08:00", which silently uses the process TZ — at UTC the day
// number came out one lower, so "19–20 Dec 2026" rendered as "18–19 Dec
// 2026" on the running demo.
//
// This test imports the real `lib/dates.ts` module under Node's native
// strip-types loader (`--experimental-strip-types`) — it does NOT
// re-implement the formatters. Run with:
//     npm run test:dates
//
// The harness spawns a child under each of {UTC, America/New_York,
// Asia/Hong_Kong} and asserts (a) each formatter returns the brief's exact
// expected string, and (b) all three TZs return the same string for the
// same input. If any TZ disagrees, the test fails and names the offending
// formatter and inputs.

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, "..");

const CASES = [
  { fn: "formatHKDateShortRange", args: ["2026-12-19", "2026-12-20"], want: "19 – 20 Dec 2026" },
  { fn: "formatHKDateShortRange", args: ["2027-01-30", "2027-01-31"], want: "30 – 31 Jan 2027" },
  { fn: "formatHKDateShortRange", args: ["2027-01-22", "2027-01-26"], want: "22 – 26 Jan 2027" },
  { fn: "formatHKDateShort",      args: ["2026-12-12"],                want: "12 Dec 2026" },
  { fn: "formatHKDateRange",      args: ["2026-12-19", "2026-12-20"], want: "19–20 Dec 2026" },
  { fn: "formatHKDate",           args: ["2026-12-19"],                want: "Sat, 19 Dec 2026" },
];

const CHILD_FLAG = "--child";

// ---- child mode: import the real module, apply cases, print JSON ----
if (process.argv.includes(CHILD_FLAG)) {
  // Dynamic ESM import so this file itself (a .mjs) can type-strip-import
  // a .ts file. --experimental-strip-types on Node 22 handles the rest.
  const mod = await import(new URL("../lib/dates.ts", import.meta.url).href);
  const out = CASES.map((c) => {
    const fn = mod[c.fn];
    if (typeof fn !== "function") {
      return { want: c.want, got: `<missing export: ${c.fn}>` };
    }
    return { want: c.want, got: fn(...c.args) };
  });
  process.stdout.write(JSON.stringify({ tz: process.env.TZ ?? null, results: out }));
  process.exit(0);
}

// ---- parent mode: spawn child under each TZ, compare ----
const TZS = ["UTC", "America/New_York", "Asia/Hong_Kong"];
const self = fileURLToPath(import.meta.url);

let failed = 0;
const perTz = {};
for (const tz of TZS) {
  const r = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--no-warnings=ExperimentalWarning", self, CHILD_FLAG],
    {
      env: { ...process.env, TZ: tz },
      cwd: projectRoot,
      encoding: "utf-8",
    }
  );
  if (r.status !== 0) {
    console.error(`[${tz}] exit ${r.status}\n--- stdout ---\n${r.stdout}\n--- stderr ---\n${r.stderr}`);
    failed += 1;
    continue;
  }
  let parsed;
  try {
    parsed = JSON.parse(r.stdout);
  } catch (e) {
    console.error(`[${tz}] could not parse child stdout as JSON:\n${r.stdout}`);
    failed += 1;
    continue;
  }
  perTz[tz] = parsed.results;
  parsed.results.forEach((row, i) => {
    const c = CASES[i];
    const ok = row.got === c.want;
    console.log(`${ok ? "ok  " : "FAIL"}  [${tz}]  ${c.fn}(${c.args.map((a) => JSON.stringify(a)).join(", ")}) → ${JSON.stringify(row.got)} (want ${JSON.stringify(c.want)})`);
    if (!ok) failed += 1;
  });
}

// Parity assertion — every TZ must return the same output for the same input.
CASES.forEach((c, i) => {
  const outs = TZS.map((tz) => perTz[tz]?.[i]?.got);
  const allSame = outs.every((o) => o === outs[0]);
  if (!allSame) {
    failed += 1;
    console.log(`FAIL  parity  ${c.fn}(${c.args.map((a) => JSON.stringify(a)).join(", ")}) differs across TZs: ${outs.map((o, j) => `${TZS[j]}=${JSON.stringify(o)}`).join(", ")}`);
  }
});

if (failed > 0) {
  console.error(`\n${failed} failing assertion${failed === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log("\nAll date formatters produce the same HK date regardless of process TZ.");
