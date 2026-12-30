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
    eyebrowShown: shown(qa("main p").find((p) => p.textContent.trim() === "Event calendar")),
    artLoaded: (() => { const i = q("main section img"); return !!i && i.complete && i.naturalWidth > 0; })(),
    empty: qa("main h2").some((h) => h.textContent.trim() === "No dates yet"),
    count: q("#sch-h + span") ? Number(q("#sch-h + span").textContent.trim()) : null,
    cards: cards.length,
    cardCols: cardGrid ? getComputedStyle(cardGrid).gridTemplateColumns.split(" ").length : 0,
    cardsOk: cards.every((a) => a.querySelector("h3") && a.querySelectorAll("p").length >= 2
      && (a.querySelector('a[href^="#interest-form?"]') || /registration closed/i.test(a.textContent))),
    cardsView: !!pressed("Cards") && pressed("Cards").getAttribute("aria-pressed") === "true",
    tableView: !!pressed("Table") && pressed("Table").getAttribute("aria-pressed") === "true",
    showAll: qa("main button").some((b) => /^Show all \d+ dates/.test(b.textContent.trim())),
    panel: shown(q("main aside")),
    panelTop: q("main aside") ? Math.round(q("main aside").getBoundingClientRect().top) : null,
    pill: shown(qa("main button").find((b) => b.textContent.trim() === "Calendar")),
    wideTable: shown(q('main [role="table"]')),
    wideRows: qa('main [role="table"] [role="row"]').length - 1,
    wideHeaders: qa('main [role="table"] [role="columnheader"]').filter((e) => shown(e) && e.textContent.trim() && !/^Enquire$/.test(e.textContent.trim())).map((e) => e.textContent.trim()),
    compactRows: qa("main button[aria-controls^='row-']").filter(shown).length,
    families: qa('main [role="group"][aria-label="Filter by programme"] button').map((b) => b.textContent.trim()),
    seatsNoise: /not limited/i.test(main ? main.textContent : ""),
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
    ck(`one h1 @${width}`, s.h1Count === 1 && s.h1 === "Upcoming Programs", `"${s.h1}" ×${s.h1Count}`);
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
    const wantCols = { 390: 1, 820: 2, 1440: 2, 1920: 3 };
    let total = 0;
    for (const width of SHOT_WIDTHS) {
      const { page } = await open(width);
      const s = await snapshot(page);
      total = s.count;
      ck(`Cards opens first @${width}`, s.cardsView && !s.tableView);
      ck(`cards shown @${width}`, s.cards === Math.min(6, s.count) && s.cardsOk, `${s.cards} of ${s.count}`);
      ck(`${wantCols[width]} card column${wantCols[width] > 1 ? "s" : ""} @${width}`, s.cardCols === wantCols[width], `${s.cardCols}`);
      ck(`"Show all" only when more than six @${width}`, s.showAll === (s.count > 6));
      ck(`no "Not Limited" anywhere @${width}`, !s.seatsNoise);
      ck(`calendar ${width >= 1280 ? "panel beside the list" : "button floats"} @${width}`, width >= 1280 ? s.panel && !s.pill : s.pill && !s.panel);
      await page.screenshot({ path: join(OUT, `schedule-cards-${width}.png`), fullPage: false });
      if (s.showAll) {
        await clickText(page, "main button", "Show all");
        await sleep(150);
        const after = await snapshot(page);
        ck(`"Show all" shows every date @${width}`, after.cards === after.count && !after.showAll, `${after.cards} of ${after.count}`);
      }
      await page.close();
    }

    // The panel stays on screen while the list scrolls.
    {
      const { page } = await open(1440, { height: 733 });
      const before = await snapshot(page);
      const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const listTall = await page.evaluate(() => {
        const list = document.querySelector("#sch-h").closest("div").parentElement;
        const aside = document.querySelector("main aside");
        return list.getBoundingClientRect().height - aside.getBoundingClientRect().height;
      });
      if (room > 400 && listTall > 150) {
        // far enough for the panel to stick, not so far that the list ends
        const y = Math.min(room, before.panelTop - 106 + Math.min(listTall - 40, 220));
        await page.evaluate((to) => window.scrollTo(0, to), y);
        await sleep(200);
        const after = await snapshot(page);
        ck("calendar panel stays under the header while the list scrolls", Math.abs(after.panelTop - 106) <= 2, `top ${after.panelTop}px after scrolling ${y}px`);
      } else {
        log("NOTE  list too short to scroll past the panel: sticky check skipped");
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
        const wantLoc = width === 1440 || width === 1920;
        ck(`table rows @${width}`, s.wideTable && s.compactRows === 0 && s.wideRows === Math.min(8, s.count), `${s.wideRows} rows`);
        ck(`Location ${wantLoc ? "has its own column" : "sits under the program"} @${width}`, s.wideHeaders.includes("Location") === wantLoc, s.wideHeaders.join(" | "));
      }
      await page.screenshot({ path: join(OUT, `schedule-table-${width}.png`), fullPage: false });
      await page.close();
    }

    // ======= 5. CALENDAR =======
    log("\n== 5. CALENDAR ==");
    {
      // Panel (laptop): picking a date lists its programs; the list does not change.
      const { page } = await open(1440);
      const r = await page.evaluate(async () => {
        const aside = document.querySelector("main aside");
        const days = Array.from(aside.querySelectorAll("button[aria-pressed]"));
        const cardsBefore = document.querySelectorAll("main article").length;
        const firstPicked = days.find((d) => d.getAttribute("aria-pressed") === "true");
        const other = days.find((d) => d.getAttribute("aria-pressed") !== "true") || days[0];
        other.click();
        await new Promise((res) => setTimeout(res, 120));
        const label = other.getAttribute("aria-label");                       // "23 January 2027: 2 programs"
        const want = Number(label.split(": ")[1].split(" ")[0]);
        const rows = aside.querySelectorAll("ul li").length;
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
        const title = () => document.querySelector("main aside h2").textContent.trim();
        const a = title();
        document.querySelector('main aside button[aria-label="Next month"]').click();
        await new Promise((res) => setTimeout(res, 100));
        const b = title();
        document.querySelector('main aside button[aria-label="Previous month"]').click();
        await new Promise((res) => setTimeout(res, 100));
        return { a, b, c: title() };
      });
      ck("month arrows move one month and back", month.a !== month.b && month.a === month.c, `${month.a} → ${month.b} → ${month.c}`);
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
      ck(`the form is open, no view switch, no calendar button @${width}`, e.form && s.formShown && !e.switchShown && !s.pill && !s.panel);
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
