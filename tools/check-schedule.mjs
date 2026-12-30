#!/usr/bin/env node
// Upcoming Programs acceptance sweep (docs/design/upcoming/UPCOMING_BRIEF.md).
//
// Checks /schedule on the running dev server. Everything goes to stdout AND
// tmp-shots/schedule-check.log. PASS / FAIL per check, exits non-zero on any
// FAIL. Same shape as tools/check-about.mjs.
//
// It reads what is on the page instead of assuming the sample data, so it
// keeps working when the sample dates pass or real dates arrive: with no
// upcoming date it checks the "No dates yet" page instead.
//
// Run: node tools/check-schedule.mjs

import puppeteer from "puppeteer-core";
import { existsSync, mkdirSync, writeFileSync, appendFileSync } from "fs";
import { join } from "path";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const URL = `${BASE}/schedule`;
const OUT = "./tmp-shots";
mkdirSync(OUT, { recursive: true });
const LOG = join(OUT, "schedule-check.log");
writeFileSync(LOG, "");

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
].filter(Boolean);
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!executablePath) {
  console.error("Could not find Chrome. Set CHROME_PATH or edit the script.");
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function log(msg) { process.stdout.write(msg + "\n"); appendFileSync(LOG, msg + "\n"); }
const results = { pass: 0, fail: [] };
function pass(name, detail = "") { results.pass += 1; log(`PASS  ${name}  ${detail}`); }
function fail(name, detail = "") { results.fail.push(name); log(`FAIL  ${name}  ${detail}`); }
function ck(name, ok, detail = "") { if (ok) pass(name, detail); else fail(name, detail); }

const WIDTH_SWEEP = [344, 360, 390, 430, 700, 820, 1024, 1100, 1280, 1440, 1920];
const SHOT_WIDTHS = [390, 820, 1440, 1920];
const VIEW_KEY = "ekaa-schedule-view";

const HIDE_OVERLAYS_CSS = `
  nextjs-portal, [data-nextjs-toast], [aria-label='Open Next.js Dev Tools'], [aria-label^='Next.js'] { display: none !important; }
`;

const browser = await puppeteer.launch({ executablePath, headless: "new", protocolTimeout: 240_000, args: ["--no-sandbox"] });

// A fresh page with the view choice set before the site's own script runs.
async function open(width, { view = null, height = 900, motion = "reduce" } = {}) {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: motion }]);
  const errs = [];
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errs.push(`console.error: ${m.text().slice(0, 240)}`); });
  await page.evaluateOnNewDocument((key, v) => {
    try { if (v) localStorage.setItem(key, v); else localStorage.removeItem(key); } catch {}
  }, VIEW_KEY, view);
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  let status = 0;
  for (let attempt = 0; attempt < 3 && status !== 200; attempt++) {
    try {
      const res = await page.goto(URL, { waitUntil: "load", timeout: 60_000 });
      status = res ? res.status() : 0;
    } catch { await sleep(400); }
  }
  await page.addStyleTag({ content: HIDE_OVERLAYS_CSS });
  // Wait until React has taken over the page: before that, clicks do nothing
  // and the remembered view has not been applied. (On a first visit the dev
  // server is still compiling, so this can take a few seconds.)
  try {
    await page.waitForFunction(() => {
      const el = document.querySelector("main button, main a");
      return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps") || k.startsWith("__reactFiber"));
    }, { timeout: 45_000 });
  } catch { /* carry on: the checks below will say what is missing */ }
  await page.evaluate(async () => {
    try { await document.fonts.ready; } catch {}
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await sleep(300);
  return { page, errs, status };
}

// What the page shows, read from the DOM.
const snapshot = (page) => page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const shown = (e) => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0;
  const left = (e) => (e ? Math.round(e.getBoundingClientRect().left) : null);
  const main = q("main");
  const cards = qa("main article");
  const pressed = (label) => qa("main button[aria-pressed]").find((b) => b.textContent.trim() === label);
  const cardGrid = cards[0] ? cards[0].closest("ul") : null;
  return {
    sx: document.documentElement.scrollWidth,
    h1: q("h1") ? q("h1").textContent.trim() : "",
    h1Count: qa("h1").length,
    h1Left: left(q("h1")),
    logoLeft: left(q("header img")),
    listLeft: left(q("#sch-h")),
    eyebrowShown: shown(qa("main p").find((p) => p.textContent.trim() === "Upcoming programmes")),
    artLoaded: (() => { const i = q("main section img"); return !!i && i.complete && i.naturalWidth > 0; })(),
    empty: qa("main h2").some((h) => h.textContent.trim() === "No dates yet"),
    count: q("#sch-h + span") ? Number(q("#sch-h + span").textContent.trim()) : null,
    cards: cards.length,
    cardCols: cardGrid ? getComputedStyle(cardGrid).gridTemplateColumns.split(" ").length : 0,
    // Every card: a title, the labelled facts (a date or its slots, and the
    // location), and Enquire or "Registration closed".
    cardsOk: cards.every((a) => {
      const labels = Array.from(a.querySelectorAll("dl dt")).map((d) => d.textContent.trim());
      return a.querySelector("h3") && (labels.includes("Date") || labels.includes("Slot 1")) && labels.includes("Location")
        && (a.querySelector('a[href^="#interest-form?"]') || /registration closed/i.test(a.textContent));
    }),
    // A program with split dates says "2 slots" beside its date; the card
    // must then spell out Slot 1 and Slot 2, each with its own date.
    slotsOk: cards.every((a) => {
      const foot = Array.from(a.querySelectorAll("span")).find((e) => /^\d+ slots$/.test(e.textContent.trim()));
      const said = foot ? /^(\d+) slots$/.exec(foot.textContent.trim()) : null;
      const rows = Array.from(a.querySelectorAll("dl dt")).filter((d) => /^Slot \d+$/.test(d.textContent.trim()));
      if (!said) return rows.length === 0;
      return rows.length === Number(said[1]) && rows.every((d) => /\d{4}/.test(d.nextElementSibling.textContent));
    }),
    slotCards: cards.filter((a) => Array.from(a.querySelectorAll("span")).some((e) => /^\d+ slots$/.test(e.textContent.trim()))).length,
    // The parts of the cards in the first row start on the same lines.
    rowAligned: (() => {
      if (cards.length < 2) return true;
      const top0 = Math.round(cards[0].getBoundingClientRect().top);
      const row = cards.filter((a) => Math.round(a.getBoundingClientRect().top) === top0);
      const tops = (sel) => row.map((a) => Math.round(a.querySelector(sel).getBoundingClientRect().top));
      const same = (list) => list.every((v) => Math.abs(v - list[0]) <= 1);
      return same(tops("dl")) && same(row.map((a) => Math.round(a.getBoundingClientRect().bottom)));
    })(),
    cardsView: !!pressed("Cards") && pressed("Cards").getAttribute("aria-pressed") === "true",
    tableView: !!pressed("Table") && pressed("Table").getAttribute("aria-pressed") === "true",
    showAll: qa("main button").some((b) => /^Show all \d+ dates/.test(b.textContent.trim())),
    aside: !!q("main aside"),
    pill: shown(qa("main button").find((b) => b.textContent.trim() === "Calendar")),
    pillBox: (() => { const b = qa("main button").find((e) => e.textContent.trim() === "Calendar"); if (!b) return null; const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), mid: Math.round(r.left + r.width / 2) }; })(),
    wideTable: shown(q('main [role="table"]')),
    wideRows: qa('main [role="table"] [role="row"]').length - 1,
    // The headers as they are seen, left to right.
    wideHeaders: qa('main [role="table"] [role="columnheader"]').filter(shown).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map((e) => {
      const labels = Array.from(e.querySelectorAll("span")).filter((x) => !x.classList.contains("sr-only"));
      return (labels.length ? labels.filter(shown).map((x) => x.textContent).join("") : e.textContent).trim();
    }).filter((t) => t && !/^Enquire$/.test(t)),
    compactRows: qa("main button[aria-controls^='row-']").filter(shown).length,
    families: qa('main [role="group"][aria-label="Filter by programme"] button').map((b) => b.textContent.trim()),
    listBottom: q("#sch-h") ? Math.round(q("#sch-h").closest("section").getBoundingClientRect().bottom) : null,
    formShown: shown(q("#interest-form form")),
    bandBottom: q("#interest-form") ? Math.round(q("#interest-form").getBoundingClientRect().bottom + scrollY) : null,
    footerTop: q("footer") ? Math.round(q("footer").getBoundingClientRect().top + scrollY) : null,
  };
});

const clickText = (page, selector, text) => page.evaluate((s, t) => {
  const el = Array.from(document.querySelectorAll(s)).find((e) => e.textContent.trim().startsWith(t));
  if (!el) return false;
  el.click();
  return true;
}, selector, text);

try {
  // ======= 1. STATUS, ERRORS, HORIZONTAL SCROLL — every width =======
  log("\n== 1. STATUS / ERRORS / HORIZONTAL SCROLL ==");
  let hasDates = true;
  {
    const { page } = await open(1440);
    hasDates = !(await snapshot(page)).empty;
    await page.close();
  }
  for (const view of hasDates ? ["cards", "table"] : ["empty"]) {
    for (const width of WIDTH_SWEEP) {
      const { page, errs, status } = await open(width, { view: hasDates ? view : null });
      const s = await snapshot(page);
      const ok = status === 200 && errs.length === 0 && s.sx <= width;
      ck(`load ${view} @${width}`, ok, `status ${status}, scrollWidth ${s.sx}${errs.length ? `, errors: ${errs.slice(0, 2).join(" | ")}` : ""}`);
      await page.close();
    }
  }
  log(`NOTE  the page ${hasDates ? "has upcoming dates" : "has no upcoming date: checking the “No dates yet” page"}`);

  // ======= 2. TITLE, PAINTING, ALIGNMENT =======
  log("\n== 2. TITLE / PAINTING / ALIGNMENT ==");
  for (const width of [390, 820, 1440, 1920]) {
    const { page } = await open(width);
    const s = await snapshot(page);
    ck(`one h1 @${width}`, s.h1Count === 1 && s.h1 === "Training Schedule", `"${s.h1}" ×${s.h1Count}`);
    ck(`painting loads @${width}`, s.artLoaded);
    ck(`eyebrow ${width >= 1100 ? "shown" : "hidden"} @${width}`, s.eyebrowShown === (width >= 1100));
    if (width >= 1100) {
      const same = Math.abs(s.h1Left - s.logoLeft) <= 1 && (s.listLeft === null || Math.abs(s.listLeft - s.logoLeft) <= 1);
      ck(`title, list and logo share one left edge @${width}`, same, `logo ${s.logoLeft}, h1 ${s.h1Left}, list ${s.listLeft}`);
    }
    await page.close();
  }

  if (hasDates) {
    // ======= 3. CARD VIEW =======
    log("\n== 3. CARD VIEW ==");
    const wantCols = { 390: 1, 820: 2, 1440: 3, 1920: 3 };
    let total = 0;
    for (const width of SHOT_WIDTHS) {
      const { page } = await open(width);
      const s = await snapshot(page);
      total = s.count;
      ck(`Cards opens first @${width}`, s.cardsView && !s.tableView);
      ck(`cards shown @${width}`, s.cards === Math.min(6, s.count) && s.cardsOk, `${s.cards} of ${s.count}`);
      ck(`${wantCols[width]} card column${wantCols[width] > 1 ? "s" : ""} @${width}`, s.cardCols === wantCols[width], `${s.cardCols}`);
      ck(`"Show all" only when more than six @${width}`, s.showAll === (s.count > 6));
      ck(`split dates are spelled out slot by slot @${width}`, s.slotsOk, `${s.slotCards} card(s) with slots`);
      ck(`the parts of the cards line up across a row @${width}`, s.rowAligned);
      ck(`Calendar button floats, no side panel @${width}`, s.pill && !s.aside);
      await page.screenshot({ path: join(OUT, `schedule-cards-${width}.png`), fullPage: false });
      if (s.showAll) {
        await clickText(page, "main button", "Show all");
        await sleep(150);
        const after = await snapshot(page);
        ck(`"Show all" shows every date @${width}`, after.cards === after.count && !after.showAll, `${after.cards} of ${after.count}`);
      }
      await page.close();
    }

    // The Calendar button rides the bottom of the screen while the list
    // scrolls, and comes to rest under the list at its end.
    for (const width of [390, 1440]) {
      const { page } = await open(width, { height: width === 390 ? 844 : 733 });
      const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const start = await snapshot(page);
      if (room > 500 && start.listBottom > 733 + 300) {
        await page.evaluate(() => window.scrollTo(0, 260));
        await sleep(200);
        const mid = await snapshot(page);
        const vh = await page.evaluate(() => innerHeight);
        const centred = Math.abs(mid.pillBox.mid - width / 2) <= 2;
        ck(`Calendar button stays at the bottom of the screen while the list scrolls @${width}`,
          mid.pillBox.bottom <= vh && mid.pillBox.bottom >= vh - 110 && centred, `button ${mid.pillBox.top}–${mid.pillBox.bottom} of ${vh}, centre ${mid.pillBox.mid}`);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await sleep(250);
        const end = await snapshot(page);
        const bandTop = await page.evaluate(() => Math.round(document.getElementById("interest-form").getBoundingClientRect().top));
        ck(`Calendar button comes to rest under the list, above the form @${width}`, end.pillBox.top >= end.listBottom - 1 && end.pillBox.bottom <= bandTop + 1, `list ends ${end.listBottom}, button ${end.pillBox.top}–${end.pillBox.bottom}, band ${bandTop}`);
      } else {
        log(`NOTE  @${width}: the list fits on the screen: floating check skipped`);
      }
      await page.close();
    }

    // Chips filter the list.
    {
      const { page } = await open(1440);
      const s = await snapshot(page);
      if (s.families.length > 2) {
        const pick = s.families[1];
        await clickText(page, 'main [role="group"][aria-label="Filter by programme"] button', pick);
        await sleep(150);
        const f = await page.evaluate(() => {
          const fams = new Set(Array.from(document.querySelectorAll("main article")).map((a) => a.getAttribute("data-fam")));
          return { fams: [...fams], cards: document.querySelectorAll("main article").length, count: Number(document.querySelector("#sch-h + span").textContent.trim()) };
        });
        ck(`chip "${pick}" shows only that programme`, f.fams.length === 1 && f.cards === Math.min(6, f.count) && f.count < s.count, `${f.cards} cards, families ${f.fams.join(",")}`);
        await clickText(page, 'main [role="group"][aria-label="Filter by programme"] button', "All");
        await sleep(150);
        const back = await snapshot(page);
        ck('chip "All" brings every date back', back.count === s.count);
      } else {
        log("NOTE  one programme family only: no chips to check");
      }
      await page.close();
    }

    // ======= 4. TABLE VIEW =======
    log("\n== 4. TABLE VIEW ==");
    for (const width of SHOT_WIDTHS) {
      const { page } = await open(width, { view: "table" });
      const s = await snapshot(page);
      ck(`Table is remembered @${width}`, s.tableView && !s.cardsView && s.cards === 0);
      if (width < 600) {
        ck(`three-column table @${width}`, !s.wideTable && s.compactRows === Math.min(8, s.count), `${s.compactRows} rows`);
        const opened = await page.evaluate(async () => {
          const btn = document.querySelector("main button[aria-controls^='row-']");
          btn.click();
          await new Promise((res) => setTimeout(res, 120));
          const more = document.getElementById(btn.getAttribute("aria-controls"));
          return {
            expanded: btn.getAttribute("aria-expanded"),
            shown: !more.hidden && more.getBoundingClientRect().height > 40,
            action: !!more.querySelector('a[href^="#interest-form?"]') || /registration closed/i.test(more.textContent),
            tall: Math.round(btn.getBoundingClientRect().height),
          };
        });
        ck(`a row opens with the rest and Enquire @${width}`, opened.expanded === "true" && opened.shown && opened.action && opened.tall >= 44, JSON.stringify(opened));
      } else {
        const wide = width === 1440 || width === 1920;
        ck(`table rows @${width}`, s.wideTable && s.compactRows === 0 && s.wideRows === Math.min(8, s.count), `${s.wideRows} rows`);
        // Laptop and desktop: the columns of ekaaindia.com/schedule, in its order.
        const want = wide ? "Program | Event | Date | Location | Trainer | Seats | Fee" : "Date | Program | Fee";
        ck(`${wide ? "every column of ekaaindia.com, in its order" : "Date, Program, Fee; location and seats under the program"} @${width}`,
          s.wideHeaders.join(" | ") === want, s.wideHeaders.join(" | "));
        const cells = await page.evaluate(() => Array.from(document.querySelectorAll('main [role="table"] [role="row"]')).slice(1).map((row) => {
          const date = row.querySelector('[data-col="date"]');
          const on = (name) => { const c = row.querySelector(`[data-col="${name}"]`); return !!c && getComputedStyle(c).display !== "none" && c.textContent.trim().length > 0; };
          return {
            year: /\d{4}/.test(date.textContent),
            slots: (date.textContent.match(/Slot \d/g) || []).length,
            dates: date.querySelectorAll("div").length,
            act: !!row.querySelector('a[href^="#interest-form?"]') || /registration closed/i.test(row.textContent),
            filled: ["program", "event", "date", "location", "trainer", "seats", "fee"].filter(on).length,
          };
        }));
        if (wide) ck(`every cell of every row is filled @${width}`, cells.every((c) => c.filled === 7), JSON.stringify(cells.filter((c) => c.filled !== 7).slice(0, 2)));
        ck(`every row shows its date (each slot on its own line) and Enquire @${width}`,
          cells.every((c) => c.year && c.act && (c.dates === 1 ? c.slots === 0 : c.slots === c.dates)), JSON.stringify(cells.filter((c) => c.dates > 1).slice(0, 2)));
      }
      await page.screenshot({ path: join(OUT, `schedule-table-${width}.png`), fullPage: false });
      await page.close();
    }

    // ======= 5. CALENDAR =======
    log("\n== 5. CALENDAR ==");
    {
      // Laptop: a click opens the calendar above the button and keeps it open.
      // Picking a date lists its programs; the list does not change.
      const { page } = await open(1440);
      await clickText(page, "main button", "Calendar");
      await sleep(400);
      const r = await page.evaluate(async () => {
        const aside = document.getElementById("cal-pop");
        const days = Array.from(aside.querySelectorAll("button[aria-pressed]"));
        const cardsBefore = document.querySelectorAll("main article").length;
        const firstPicked = days.find((d) => d.getAttribute("aria-pressed") === "true");
        const other = days.find((d) => d.getAttribute("aria-pressed") !== "true") || days[0];
        other.click();
        await new Promise((res) => setTimeout(res, 120));
        const label = other.getAttribute("aria-label");                       // "23 January 2027: 2 programs"
        const want = Number(label.split(": ")[1].split(" ")[0]);
        const rows = aside.querySelectorAll("ul li[data-fam]").length;
        const pillText = aside.querySelector("h3 + span") ? aside.querySelector("h3 + span").textContent.trim() : "";
        return {
          dayButtons: days.length,
          hadDefault: !!firstPicked,
          pressed: other.getAttribute("aria-pressed"),
          rows, want, pillText,
          bars: aside.querySelectorAll("span[data-fam]").length,
          cardsBefore, cardsAfter: document.querySelectorAll("main article").length,
          weekdayCells: aside.querySelectorAll('[aria-hidden="true"] > span').length >= 7,
        };
      });
      ck("a date is picked when the page opens", r.hadDefault);
      ck("picking a date lists that date's programs", r.pressed === "true" && r.rows === r.want && r.pillText.startsWith(String(r.want)), `${r.rows} rows, label says ${r.want}, pill "${r.pillText}"`);
      ck("picking a date leaves the list alone", r.cardsBefore === r.cardsAfter, `${r.cardsBefore} → ${r.cardsAfter}`);
      ck("program days are marked", r.dayButtons > 0 && r.bars > 0, `${r.dayButtons} days, ${r.bars} lines`);
      const month = await page.evaluate(async () => {
        const title = () => document.querySelector("#cal-pop h2").textContent.trim();
        const a = title();
        document.querySelector('#cal-pop button[aria-label="Next month"]').click();
        await new Promise((res) => setTimeout(res, 100));
        const b = title();
        document.querySelector('#cal-pop button[aria-label="Previous month"]').click();
        await new Promise((res) => setTimeout(res, 100));
        return { a, b, c: title() };
      });
      ck("month arrows move one month and back", month.a !== month.b && month.a === month.c, `${month.a} → ${month.b} → ${month.c}`);
      // Month on the left, the picked date and its programs on the right.
      const cols = await page.evaluate(() => {
        const d = document.getElementById("cal-pop");
        const m = d.querySelector("h2").getBoundingClientRect();
        const p = d.querySelector("h3").getBoundingClientRect();
        const box = d.getBoundingClientRect();
        const pill = Array.from(document.querySelectorAll("main button")).find((b) => b.textContent.trim() === "Calendar").getBoundingClientRect();
        return {
          monthLeft: Math.round(m.left), pickedLeft: Math.round(p.left), sameRow: Math.abs(m.top - p.top) < 40,
          inView: box.top >= 90 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth,
          abovePill: box.bottom <= pill.top, dark: !!document.querySelector('[role="dialog"]'),
          pageScrolls: document.body.style.overflow !== "hidden",
        };
      });
      ck("laptop calendar: month on the left, programs of the picked date on the right", cols.pickedLeft > cols.monthLeft + 300 && cols.sameRow, JSON.stringify(cols));
      ck("laptop calendar: opens above the button, under the header, no dark layer, the page still scrolls", cols.inView && cols.abovePill && !cols.dark && cols.pageScrolls, JSON.stringify(cols));
      await page.screenshot({ path: join(OUT, "schedule-calendar-1440.png"), fullPage: false });
      await page.close();
    }
    {
      // Laptop: the calendar opens when the mouse moves over the button and
      // closes when it leaves; a click keeps it open; Escape closes it.
      const { page, errs } = await open(1440);
      const state = () => page.evaluate(() => { const e = document.getElementById("cal-pop"); return e ? e.getAttribute("data-mode") : null; });
      const pill = (await page.evaluateHandle(() => Array.from(document.querySelectorAll("main button")).find((b) => b.textContent.trim() === "Calendar"))).asElement();
      await page.mouse.move(20, 300);
      await sleep(200);
      const closedFirst = await state();
      await pill.hover();
      await sleep(500);
      const hovered = await state();
      // up from the button into the calendar: it must stay open on the way
      const box = await pill.boundingBox();
      for (let y = box.y; y > box.y - 100; y -= 8) { await page.mouse.move(box.x + box.width / 2, y); await sleep(20); }
      await sleep(450);
      const inside = await state();
      await page.mouse.move(20, 300);
      await sleep(600);
      const left = await state();
      ck("laptop: the calendar opens when the mouse is over the Calendar button", closedFirst === null && hovered === "peek", `before ${closedFirst}, over the button ${hovered}`);
      ck("laptop: it stays open while the mouse is in the calendar, and closes when the mouse leaves", inside === "peek" && left === null, `inside ${inside}, after leaving ${left}`);
      await pill.click();
      await sleep(300);
      await page.mouse.move(20, 300);
      await sleep(600);
      const pinned = await state();
      const expanded = await page.evaluate((b) => b.getAttribute("aria-expanded"), pill);
      ck("laptop: a click keeps the calendar open", pinned === "pinned" && expanded === "true", `${pinned}, aria-expanded ${expanded}`);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll("#cal-pop button, #cal-pop a")).map((e) => e.getBoundingClientRect()).filter((b) => b.height < 43.5 || b.width < 43.5).length);
      ck("laptop: calendar buttons are at least 44px", small === 0, `${small} smaller`);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Escape");
      await sleep(200);
      const esc = await page.evaluate(() => ({ gone: !document.getElementById("cal-pop"), focus: document.activeElement ? document.activeElement.textContent.trim() : "" }));
      ck("laptop: Escape closes the calendar", esc.gone, JSON.stringify(esc));
      await pill.click();
      await sleep(300);
      await page.mouse.click(30, 420);
      await sleep(300);
      ck("laptop: a click elsewhere closes the calendar", (await state()) === null);
      // Enquire inside the calendar → it closes, the form opens with that program.
      await pill.click();
      await sleep(300);
      const hasEnquire = await page.evaluate(() => {
        const a = document.querySelector('#cal-pop a[href^="#interest-form?"]');
        if (!a) return false;
        a.click();
        return true;
      });
      if (hasEnquire) {
        await sleep(900);
        const f = await page.evaluate(() => {
          const sel = document.querySelector("#interest-form select");
          const r = document.getElementById("interest-form").getBoundingClientRect();
          return {
            gone: !document.getElementById("cal-pop"),
            inView: r.top < innerHeight && r.bottom > 0,
            chosen: sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "",
            session: document.querySelector('#interest-form input[name="sessionId"]').value,
          };
        });
        ck("laptop: Enquire in the calendar opens the form for that program",
          f.gone && f.inView && f.session.length > 0 && f.chosen.length > 0 && f.chosen !== "Not sure yet" && f.chosen !== "Select…", JSON.stringify(f));
      } else {
        log("NOTE  laptop: the picked date has no open program: Enquire-in-calendar check skipped");
      }
      ck("laptop: no errors while using the calendar", errs.length === 0, errs.slice(0, 2).join(" | "));
      await page.close();
    }
    for (const width of [390, 820]) {
      // Sheet (phone, tablet): opens from the floating button, traps focus, Escape closes.
      const { page, errs } = await open(width);
      await clickText(page, "main button", "Calendar");
      await sleep(400);
      const o = await page.evaluate(() => {
        const d = document.querySelector('[role="dialog"]');
        if (!d) return null;
        const sheet = d.querySelector("section");
        const r = sheet.getBoundingClientRect();
        return {
          title: d.querySelector("p") ? d.querySelector("p").textContent.trim() : "",
          days: d.querySelectorAll("button[aria-pressed]").length,
          inView: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth,
          focusInside: d.contains(document.activeElement),
          bodyLocked: document.body.style.overflow === "hidden",
          small: Array.from(d.querySelectorAll("button, a")).filter((e) => e.tabIndex !== -1).map((e) => e.getBoundingClientRect()).filter((b) => b.height < 43.5 || b.width < 43.5).length,
          anim: getComputedStyle(sheet).animationName,
        };
      });
      ck(`Calendar button opens the sheet @${width}`, !!o && o.title === "Pick a date from the calendar" && o.days > 0 && o.inView, JSON.stringify(o));
      if (o) {
        ck(`sheet holds the focus and stops the page scrolling @${width}`, o.focusInside && o.bodyLocked);
        ck(`sheet buttons are at least 44px @${width}`, o.small === 0, `${o.small} smaller`);
        ck(`no slide with reduced motion @${width}`, o.anim === "none", o.anim);
        await page.keyboard.press("Escape");
        await sleep(200);
        const closed = await page.evaluate(() => ({
          gone: !document.querySelector('[role="dialog"]'),
          focusBack: document.activeElement && document.activeElement.textContent.trim() === "Calendar",
          unlocked: document.body.style.overflow !== "hidden",
        }));
        ck(`Escape closes the sheet and focus returns to the button @${width}`, closed.gone && closed.focusBack && closed.unlocked, JSON.stringify(closed));

        // Enquire inside the sheet → sheet closes, the form opens with that program.
        await clickText(page, "main button", "Calendar");
        await sleep(300);
        const hasEnquire = await page.evaluate(() => {
          const a = document.querySelector('[role="dialog"] a[href^="#interest-form?"]');
          if (!a) return false;
          a.click();
          return true;
        });
        if (hasEnquire) {
          await sleep(900);
          const f = await page.evaluate(() => {
            const sel = document.querySelector("#interest-form select");
            const form = document.querySelector("#interest-form form");
            const r = form.getBoundingClientRect();
            return {
              gone: !document.querySelector('[role="dialog"]'),
              formShown: r.height > 100,
              inView: r.top < innerHeight && r.bottom > 0,
              chosen: sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "",
              session: document.querySelector('#interest-form input[name="sessionId"]').value,
              line: /About the session on/.test(form.textContent),
            };
          });
          ck(`Enquire in the sheet opens the form for that program @${width}`,
            f.gone && f.formShown && f.inView && f.session.length > 0 && f.line && f.chosen.length > 0 && f.chosen !== "Not sure yet" && f.chosen !== "Select…",
            JSON.stringify(f));
        } else {
          log(`NOTE  @${width}: the picked date has no open program: Enquire-in-sheet check skipped`);
        }
        await page.screenshot({ path: join(OUT, `schedule-form-${width}.png`), fullPage: false });
      }
      ck(`no errors while using the sheet @${width}`, errs.length === 0, errs.slice(0, 2).join(" | "));
      await page.close();
    }
    {
      // The sheet picture, for the eye.
      const { page } = await open(390, { height: 844 });
      await clickText(page, "main button", "Calendar");
      await sleep(400);
      await page.screenshot({ path: join(OUT, "schedule-sheet-390.png"), fullPage: false });
      await page.close();
    }

    // ======= 6. ENQUIRE FROM THE LIST, AND THE BAND =======
    log("\n== 6. ENQUIRE / FORM ==");
    {
      const { page } = await open(1440);
      const before = await snapshot(page);
      ck("laptop: the form is open in the band", before.formShown);
      ck("laptop: the band ends on the footer line", before.bandBottom !== null && Math.abs(before.bandBottom - before.footerTop) <= 1, `band ${before.bandBottom}, footer ${before.footerTop}`);
      const clicked = await page.evaluate(() => {
        const a = document.querySelector('main article a[href^="#interest-form?"]');
        if (!a) return null;
        const title = a.closest("article").querySelector("h3").childNodes[0].textContent.trim();
        a.click();
        return title;
      });
      if (clicked) {
        await sleep(900);
        const f = await page.evaluate(() => {
          const sel = document.querySelector("#interest-form select");
          const r = document.getElementById("interest-form").getBoundingClientRect();
          return { top: Math.round(r.top), chosen: sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "", focus: document.activeElement ? document.activeElement.tagName : "", session: document.querySelector('#interest-form input[name="sessionId"]').value };
        });
        ck("Enquire on a card brings the form into view with that program chosen", f.top >= 0 && f.top < 400 && f.chosen.startsWith(clicked) && f.session.length > 0 && f.focus === "SELECT", JSON.stringify(f));
      } else {
        log("NOTE  no open program on the first page of cards: Enquire check skipped");
      }
      await page.close();
    }
    {
      const { page } = await open(390);
      const s = await snapshot(page);
      ck("phone: the form waits behind its button", !s.formShown);
      const t = await page.evaluate(async () => {
        const btn = Array.from(document.querySelectorAll("#interest-form button")).find((b) => b.hasAttribute("aria-expanded"));
        btn.click();
        await new Promise((res) => setTimeout(res, 120));
        const form = document.querySelector("#interest-form form");
        return { expanded: btn.getAttribute("aria-expanded"), shown: form.getBoundingClientRect().height > 100, tall: Math.round(btn.getBoundingClientRect().height) };
      });
      ck("phone: the button opens the form", t.expanded === "true" && t.shown && t.tall >= 44, JSON.stringify(t));
      // Everything you can tap in the list is at least 44px.
      const small = await page.evaluate(() => Array.from(document.querySelectorAll("main button, main a"))
        .filter((e) => !e.closest("form") && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0)
        .map((e) => ({ t: e.textContent.trim().slice(0, 24), b: e.getBoundingClientRect() }))
        .filter((x) => x.b.height < 43.5 || x.b.width < 43.5)
        .map((x) => `${x.t} ${Math.round(x.b.width)}x${Math.round(x.b.height)}`));
      ck("phone: buttons and links are at least 44px", small.length === 0, small.slice(0, 4).join(" | "));
      await page.close();
    }
  } else {
    // ======= THE "NO DATES YET" PAGE =======
    log("\n== 3. NO DATES YET ==");
    for (const width of SHOT_WIDTHS) {
      const { page } = await open(width);
      const s = await snapshot(page);
      const e = await page.evaluate(() => {
        const main = document.querySelector("main");
        return {
          line: /Hong Kong dates for the coming months will be announced soon/.test(main.textContent),
          days: main.querySelectorAll('[role="group"] > div > div > span, [role="group"] > div > div > button').length,
          dayButtons: main.querySelectorAll('[role="group"] button').length,
          today: /Today/.test(main.textContent),
          switchShown: Array.from(main.querySelectorAll("button")).some((b) => ["Cards", "Table"].includes(b.textContent.trim())),
          form: !!document.querySelector("#interest-form form"),
        };
      });
      ck(`"No dates yet" and its line @${width}`, s.empty && e.line);
      ck(`an empty month, nothing to pick @${width}`, e.days >= 28 && e.dayButtons === 0, `${e.days} cells, ${e.dayButtons} buttons`);
      ck(`the form is open, no view switch, no calendar button @${width}`, e.form && s.formShown && !e.switchShown && !s.pill && !s.aside);
      await page.screenshot({ path: join(OUT, `schedule-empty-${width}.png`), fullPage: false });
      await page.close();
    }
  }
} catch (e) {
  fail("the check itself stopped", String(e && e.stack ? e.stack : e).slice(0, 600));
} finally {
  await browser.close();
}

log(`\n${results.pass} PASS, ${results.fail.length} FAIL`);
if (results.fail.length) {
  log("Failed: " + results.fail.join("; "));
  process.exit(1);
}
