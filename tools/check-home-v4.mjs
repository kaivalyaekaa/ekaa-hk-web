#!/usr/bin/env node
// Home v4 acceptance sweep (HOME_V4_FIXES.md §7).
//
// Checks the live dev server (prefers-reduced-motion emulated) against
// the brief's acceptance table and the FIXES doc §7d measurements.
// Everything goes to stdout AND tmp-shots/home-v4-check.log. Prints
// PASS/FAIL per check and exits non-zero on any FAIL.
//
// Shape:
//   - One page per motion mode is created once and reused for every
//     viewport, so the reduced-motion / viewport settings always reach
//     the renderer before we measure (the race described in §7a).
//   - navigateAndSettle: setViewport, goto, settle, assert state (width
//     matches, prefers-reduced-motion matches, no running animations,
//     six stat numbers stable between two reads 300 ms apart). Retries
//     the reload up to 3 times. STATE NOT SETTLED on persistent fail.
//   - Screenshots: the full-page captures (home-v4-full-<w>.png) hide
//     the fixed bottom bar, the WhatsApp float, and the Next.js dev
//     badge; the first-screen captures (home-v4-first-<w>x<h>.png) keep
//     the bar visible so the gap above the hero button is honest.
//
// Run: node tools/check-home-v4.mjs

import puppeteer from "puppeteer-core";
import { existsSync, mkdirSync, writeFileSync, appendFileSync } from "fs";
import { join } from "path";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const OUT = "./tmp-shots";
mkdirSync(OUT, { recursive: true });
const LOG = join(OUT, "home-v4-check.log");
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

function log(msg) {
  process.stdout.write(msg + "\n");
  appendFileSync(LOG, msg + "\n");
}

const results = { pass: [], fail: [], note: [] };
function pass(name, detail = "") { results.pass.push({ name, detail }); log(`PASS  ${name}  ${detail}`); }
function fail(name, detail = "") { results.fail.push({ name, detail }); log(`FAIL  ${name}  ${detail}`); }
function note(msg) { results.note.push(msg); log(`NOTE  ${msg}`); }

// --- sweep widths ---
const WIDTH_SWEEP = [344, 390, 430, 669, 700, 820, 1024, 1100, 1280, 1440, 1920];
const SHORT_SCREENS = [
  { w: 382, h: 580, label: "iPhone Duo closed" },
  { w: 385, h: 571, label: "iPhone Duo (two windows)" },
  { w: 375, h: 548, label: "iPhone SE" },
  { w: 360, h: 640, label: "small Android" },
  { w: 951, h: 585, label: "iPhone Duo open" },
  { w: 669, h: 867, label: "iPhone Duo open, turned" },
];

const HIDE_OVERLAYS_CSS = `
  nav[aria-label='Primary mobile'],
  a[aria-label='Chat on WhatsApp'],
  nextjs-portal,
  [data-nextjs-toast],
  [id^='__next'][id*='build'],
  [aria-label='Open Next.js Dev Tools'],
  [aria-label='Open Next.js DevTools'],
  [aria-label^='Next.js'] { display: none !important; }
  body { padding-bottom: 0 !important; }
`;
const HIDE_DEV_BADGE_ONLY = `
  nextjs-portal,
  [data-nextjs-toast],
  [id^='__next'][id*='build'],
  [aria-label='Open Next.js Dev Tools'],
  [aria-label='Open Next.js DevTools'],
  [aria-label^='Next.js'] { display: none !important; }
`;

const browser = await puppeteer.launch({
  executablePath,
  headless: "new",
  protocolTimeout: 240_000,
  args: ["--no-sandbox"],
});

// Per-page state (errors + current consumer).
const errorsPerPage = new Map();

async function makePage(motion /* 'reduce' | 'no-preference' */) {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: motion }]);
  const errs = [];
  errorsPerPage.set(page, errs);
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errs.push(`console.error: ${m.text().slice(0, 240)}`);
  });
  return page;
}

async function settle(page, { reduce = true } = {}) {
  await page.bringToFront();
  if (reduce) {
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
  }
  await page.evaluate(async () => {
    try { await document.fonts.ready; } catch {}
    for (const a of document.getAnimations()) { try { a.finish(); } catch {} }
    await new Promise((resolve) => {
      const t = setTimeout(resolve, 400);
      requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); resolve(); }));
    });
  });
}

async function navigateAndSettle(page, { url, width, height = 900, reduce = true }) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  for (let attempt = 0; attempt < 3; attempt++) {
    const errs = errorsPerPage.get(page);
    errs.length = 0; // reset per-navigation errors
    try {
      await page.goto(url, { waitUntil: "load", timeout: 60_000 });
    } catch (e) {
      // treat as a settle failure and retry
      await sleep(300);
      continue;
    }
    await settle(page, { reduce });
    const state = await page.evaluate((expectReduce) => {
      const reduceOk = expectReduce ? matchMedia("(prefers-reduced-motion: reduce)").matches : true;
      const running = Array.from(document.getAnimations()).filter(a => a.playState === "running").length;
      return { reduceOk, w: window.innerWidth, h: window.innerHeight, running };
    }, reduce);
    // Animation / stats stability only make sense when motion is reduced
    // — with motion allowed, autoplay + map pulses keep running forever
    // and the count-up ticks for ~2.4 s.
    let statsStable = true;
    if (reduce) {
      const read = async () => page.evaluate(() => Array.from(document.querySelectorAll("[class*='statNum']")).map(n => (n.textContent || "").trim()));
      const r1 = await read();
      await sleep(300);
      const r2 = await read();
      statsStable = r1.length === 0 || JSON.stringify(r1) === JSON.stringify(r2);
    }
    const runningOk = reduce ? state.running === 0 : true;
    const ok = state.reduceOk && state.w === width && runningOk && statsStable;
    if (ok) return true;
    if (attempt < 2) {
      try { await page.reload({ waitUntil: "load", timeout: 60_000 }); } catch {}
    }
  }
  fail(`settle@${width}`, "STATE NOT SETTLED");
  log(`STATE NOT SETTLED ${width}`);
  return false;
}

try {
  const page = await makePage("reduce");
  // Warm the page up once so subsequent navigations are fast.
  try { await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 60_000 }); } catch {}

  // ======= WIDTH SWEEP: horizontal scroll + console errors =======
  log("\n== WIDTH SWEEP: horizontal scroll + console errors ==");
  for (const width of WIDTH_SWEEP) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    (scrollW <= width + 1 ? pass : fail)(`horiz-scroll@${width}`, `scrollW=${scrollW}`);
    const errs = errorsPerPage.get(page);
    (errs.length === 0 ? pass : fail)(`console-errors@${width}`, `count=${errs.length}${errs.length ? " " + JSON.stringify(errs).slice(0, 240) : ""}`);
  }

  // ======= BELOW 1100 CONTENT CHECKS =======
  log("\n== BELOW 1100 CONTENT CHECKS ==");
  for (const width of [390, 820]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const main = document.getElementById("main") || document.body;
      const h1 = main.querySelector("h1");
      const h1Lines = h1 ? Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)) : null;
      const sections = main.querySelectorAll("section");
      const visiblePs = [];
      const visibleEyebrows = [];
      // An element is really visible only when neither it nor any
      // ancestor is `display: none`. Use `checkVisibility()` when
      // available (Chrome 105+), fall back to `offsetParent`.
      const really = (el) => (typeof el.checkVisibility === "function"
        ? el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })
        : (el.offsetParent !== null || getComputedStyle(el).position === "fixed"));
      for (const sec of sections) {
        for (const p of sec.querySelectorAll("p")) {
          if (!really(p)) continue;
          const s = getComputedStyle(p);
          if (s.visibility === "hidden") continue;
          const txt = (p.textContent || "").trim();
          if (!txt) continue;
          const upper = txt === txt.toUpperCase() && txt.length < 60 && /\s/.test(s.letterSpacing);
          if (upper) visibleEyebrows.push(txt.slice(0, 60));
          else if (txt.length > 50) visiblePs.push(txt.slice(0, 80));
        }
      }
      const pills = main.querySelector("ul[aria-label='Countries and regions where EKAA operates']");
      const pillsScroll = pills ? pills.scrollWidth > pills.clientWidth + 1 : null;
      return { h1Lines, visiblePs, visibleEyebrows, pillsScroll };
    });
    (r.h1Lines === 1 ? pass : fail)(`h1-one-line@${width}`, `lines=${r.h1Lines}`);
    (r.visiblePs.length === 0 ? pass : fail)(`no-body-paragraphs@${width}`, `count=${r.visiblePs.length} ${JSON.stringify(r.visiblePs)}`);
    (r.visibleEyebrows.length === 0 ? pass : fail)(`no-eyebrows@${width}`, `count=${r.visibleEyebrows.length} ${JSON.stringify(r.visibleEyebrows)}`);
    if (width < 700) (r.pillsScroll ? pass : fail)(`pills-scroll-phone@${width}`, `pillsScroll=${r.pillsScroll}`);
    else (!r.pillsScroll ? pass : fail)(`pills-wrap-tablet@${width}`, `pillsScroll=${r.pillsScroll}`);
  }

  // ======= GLIMPSES HEADING ALIGNMENT =======
  log("\n== GLIMPSES HEADING ALIGNMENT ==");
  for (const width of [344, 390, 430, 669, 700, 820, 951, 1024]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const heading = document.querySelector("h2#glimpses-h");
      // First photo element (inside first [data-slide])
      const firstPhoto = document.querySelector("li[data-slide] img");
      // Counter is the span next to the heading on phone/tablet.
      const headRow = heading?.closest("[class*='headRow']");
      const counter = headRow?.querySelector("[class*='counter']");
      const bars = document.querySelectorAll("ol[aria-label='Photo navigation'] button");
      const lastBar = bars[bars.length - 1];
      const hR = heading?.getBoundingClientRect();
      const pR = firstPhoto?.getBoundingClientRect();
      const cR = counter?.getBoundingClientRect();
      const bR = lastBar?.getBoundingClientRect();
      return {
        headingLeft: hR ? Math.round(hR.left * 10) / 10 : null,
        photoLeft: pR ? Math.round(pR.left * 10) / 10 : null,
        counterRight: cR ? Math.round(cR.right * 10) / 10 : null,
        lastBarRight: bR ? Math.round(bR.right * 10) / 10 : null,
      };
    });
    const leftDiff = (r.headingLeft != null && r.photoLeft != null) ? Math.abs(r.headingLeft - r.photoLeft) : null;
    const rightDiff = (r.counterRight != null && r.lastBarRight != null) ? Math.abs(r.counterRight - r.lastBarRight) : null;
    (leftDiff != null && leftDiff <= 1 ? pass : fail)(`glimpses-head-left@${width}`, `heading=${r.headingLeft} photo=${r.photoLeft} Δ=${leftDiff}`);
    (rightDiff != null && rightDiff <= 1 ? pass : fail)(`glimpses-head-right@${width}`, `counter=${r.counterRight} lastBar=${r.lastBarRight} Δ=${rightDiff}`);
  }

  // ======= GLIMPSES FRAME HAS BOX-SHADOW + 22px RADIUS =======
  log("\n== GLIMPSES FRAME (laptop) ==");
  for (const width of [1100, 1440]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const frame = document.querySelector("section[aria-labelledby='glimpses-h'] [class*='frame']");
      if (!frame) return { found: false };
      const s = getComputedStyle(frame);
      return {
        found: true,
        shadow: s.boxShadow,
        radius: parseFloat(s.borderTopLeftRadius),
        overflow: s.overflow,
      };
    });
    const ok = r.found && r.shadow !== "none" && Math.round(r.radius) === 22;
    (ok ? pass : fail)(`glimpses-frame@${width}`, `shadow="${r.shadow?.slice(0,80)}" radius=${r.radius}`);
  }

  // ======= HONG KONG PILL colour =======
  log("\n== HONG KONG PILL ==");
  for (const width of [390, 820, 1440]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const hk = document.querySelector("li[class*='pillHk']");
      if (!hk) return { found: false };
      const s = getComputedStyle(hk);
      return { found: true, bg: s.backgroundColor, color: s.color };
    });
    const ok = r.found && r.bg === "rgb(74, 22, 74)" && r.color === "rgb(255, 255, 255)";
    (ok ? pass : fail)(`hk-pill@${width}`, `bg=${r.bg} color=${r.color}`);
  }

  // ======= STATS ROW: list width = wrapper; 6 on one row; labels one line =======
  log("\n== STATS ROW ==");
  for (const width of [1100, 1280, 1440, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const wrap = document.querySelector("[class*='statsStripWrap']");
      const list = wrap?.querySelector("ul[class*='stats']");
      const items = wrap?.querySelectorAll("li[class*='statRow']") || [];
      const labels = wrap?.querySelectorAll("[class*='statLabel']") || [];
      const wrapW = wrap ? Math.round(wrap.getBoundingClientRect().width) : null;
      const listW = list ? Math.round(list.getBoundingClientRect().width) : null;
      const ys = Array.from(items).map(el => Math.round(el.getBoundingClientRect().top));
      const sameRow = ys.length === 6 && new Set(ys).size === 1;
      const labelLines = Array.from(labels).map(el => {
        const r = el.getBoundingClientRect();
        const lh = parseFloat(getComputedStyle(el).lineHeight) || r.height;
        return Math.round(r.height / lh);
      });
      const labelsOneLine = labelLines.every(n => n === 1);
      const multiLineLabels = labelLines.map((n, i) => ({ i, lines: n, text: (labels[i].textContent || "").trim() })).filter(x => x.lines > 1);
      return { wrapW, listW, count: items.length, sameRow, labelLines, labelsOneLine, multiLineLabels };
    });
    const widthMatch = r.wrapW != null && r.listW != null && Math.abs(r.wrapW - r.listW) <= 1;
    (widthMatch && r.sameRow ? pass : fail)(`stats-row@${width}`, `wrap=${r.wrapW} list=${r.listW} count=${r.count} sameRow=${r.sameRow}`);
    if (width >= 1280) {
      (r.labelsOneLine ? pass : fail)(`stats-labels-1line@${width}`, `lines=${JSON.stringify(r.labelLines)}${r.multiLineLabels.length ? " wraps=" + JSON.stringify(r.multiLineLabels) : ""}`);
    }
  }

  // ======= WORLD BUTTON =======
  log("\n== WORLD BUTTON ==");
  const wb = {};
  for (const width of [390, 669, 820, 1440]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    wb[width] = await page.evaluate(() => {
      const btn = document.querySelector("section[aria-labelledby='world-h'] a[class*='closingCta']");
      if (!btn) return { found: false };
      const s = getComputedStyle(btn);
      const r = btn.getBoundingClientRect();
      // Column = immediate flex parent (`.closing`). Its bounding width
      // is the content width (it has no padding), unlike the outer
      // `.inner` which adds the gutter.
      const col = btn.parentElement;
      const colW = col ? Math.round(col.getBoundingClientRect().width) : null;
      return {
        found: true,
        bg: s.backgroundColor,
        bgImage: s.backgroundImage,
        shadow: s.boxShadow,
        height: Math.round(r.height),
        width: Math.round(r.width),
        colW,
      };
    });
  }
  if (wb[390]) {
    const r = wb[390];
    const bgOk = r.bg === "rgba(255, 255, 255, 0.6)";
    const shadowOk = r.shadow === "none" || /^(?!.*\d)/.test(r.shadow);
    const heightOk = r.height === 52;
    // "full column width" allowing for 420 cap plus column padding
    const fullCol = Math.abs(r.width - Math.min(r.colW, 420)) <= 1;
    const ok = bgOk && shadowOk && heightOk && fullCol;
    (ok ? pass : fail)(`world-btn@390`, `bg=${r.bg} shadow=${r.shadow?.slice(0,40)} h=${r.height} w=${r.width} colW=${r.colW} fullCol=${fullCol}`);
  }
  if (wb[669]) {
    (wb[669].width === 420 ? pass : fail)(`world-btn@669`, `w=${wb[669].width}`);
  }
  if (wb[820]) {
    const r = wb[820];
    const notFull = r.width < Math.min(r.colW, 420) - 1 || r.width < r.colW - 10;
    const ok = r.height === 52 && notFull;
    (ok ? pass : fail)(`world-btn@820`, `h=${r.height} w=${r.width} colW=${r.colW} notFull=${notFull}`);
  }
  if (wb[1440]) {
    const r = wb[1440];
    const gradient = /gradient/i.test(r.bgImage);
    const shadow = r.shadow !== "none";
    const ok = gradient && shadow && r.height === 56;
    (ok ? pass : fail)(`world-btn@1440`, `gradient=${gradient} shadow=${shadow} h=${r.height} w=${r.width}`);
  }

  // ======= HERO BANNER 68% =======
  log("\n== HERO BANNER 68% ==");
  for (const width of [1440, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const hero = document.querySelector("section[aria-labelledby='home-h1']");
      const banner = hero?.querySelector("img[class*='banner']");
      if (!hero || !banner) return { found: false };
      const hR = hero.getBoundingClientRect();
      const bR = banner.getBoundingClientRect();
      return {
        found: true,
        heroW: Math.round(hR.width), heroRight: Math.round(hR.right),
        bannerW: Math.round(bR.width), bannerRight: Math.round(bR.right),
        ratio: bR.width / hR.width,
      };
    });
    const ratioOk = Math.abs(r.bannerW / r.heroW - 0.68) * r.heroW <= 2;
    const rightOk = Math.abs(r.bannerRight - r.heroRight) <= 1;
    (ratioOk && rightOk ? pass : fail)(`hero-banner-68@${width}`, `banner=${r.bannerW}/${r.heroW}=${r.ratio.toFixed(3)} right=${r.bannerRight}/${r.heroRight}`);
  }

  // ======= READ LINK underline =======
  log("\n== READ LINK ==");
  if (await navigateAndSettle(page, { url: `${BASE}/`, width: 1440 })) {
    const r = await page.evaluate(() => {
      const link = document.querySelector("a[class*='linkRead']");
      if (!link) return { found: false };
      const s = getComputedStyle(link);
      return { found: true, textDecLine: s.textDecorationLine, borderBottomW: s.borderBottomWidth };
    });
    const ok = r.textDecLine === "underline" && r.borderBottomW === "0px";
    (ok ? pass : fail)(`read-link@1440`, `textDecoration=${r.textDecLine} borderBottomWidth=${r.borderBottomW}`);
  }

  // ======= BAND MEETS FOOTER =======
  log("\n== BAND MEETS FOOTER ==");
  for (const width of [1100, 1440, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const reg = document.querySelector("section#register");
      const footer = document.querySelector("footer");
      if (!reg || !footer) return { found: false };
      const rR = reg.getBoundingClientRect();
      const fR = footer.getBoundingClientRect();
      return { found: true, regBottom: rR.bottom, footerTop: fR.top, diff: Math.abs(rR.bottom - fR.top) };
    });
    (r.found && r.diff <= 1 ? pass : fail)(`band-footer@${width}`, `regBottom=${r.regBottom?.toFixed(1)} footerTop=${r.footerTop?.toFixed(1)} Δ=${r.diff?.toFixed(1)}`);
  }

  // ======= NOTICE STRIP: one line =======
  log("\n== NOTICE STRIP ==");
  for (const width of [344, 360, 375, 390, 430, 669, 700, 744, 820, 1100, 1440]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const n = document.querySelector("div[role='note']");
      return n ? Math.round(n.getBoundingClientRect().height) : null;
    });
    (r != null && r <= 36 ? pass : fail)(`notice-1line@${width}`, `height=${r}`);
  }

  // ======= FROM 1100 CONTENT CHECKS =======
  log("\n== FROM 1100 CONTENT CHECKS ==");
  const BAND_IDS = new Set(["home-h1", "paths-h", "world-h", "therapreg-h"]);
  for (const width of [1100, 1440, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(() => {
      const main = document.getElementById("main") || document.body;
      const sections = main.querySelectorAll("section");
      const whiteCards = [];
      for (const sec of sections) {
        const descendants = sec.querySelectorAll("article, div");
        for (const el of descendants) {
          const s = getComputedStyle(el);
          const bg = s.backgroundColor;
          const radius = parseFloat(s.borderTopLeftRadius) || 0;
          const border = s.borderTopWidth !== "0px";
          if (bg === "rgb(255, 255, 255)" && radius > 4 && border && el.offsetWidth > 300) {
            whiteCards.push({ tag: el.tagName, w: Math.round(el.offsetWidth) });
          }
        }
      }
      const bands = [];
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        bands.push({
          id: sec.getAttribute("aria-labelledby") || sec.getAttribute("aria-label") || sec.getAttribute("id") || "",
          left: Math.round(r.left), width: Math.round(r.width),
        });
      }
      const pathsH2 = main.querySelector("h2#paths-h");
      const pathsLines = pathsH2 ? Math.round(pathsH2.getBoundingClientRect().height / parseFloat(getComputedStyle(pathsH2).lineHeight)) : null;
      const stats = main.querySelectorAll("li[class*='statRow']");
      const ys = Array.from(stats).map(s => Math.round(s.getBoundingClientRect().top));
      const sameRow = ys.length === 6 && new Set(ys).size === 1;
      return { whiteCards, bands, pathsLines, statCount: stats.length, statSameRow: sameRow };
    });
    (r.whiteCards.length === 0 ? pass : fail)(`no-white-card@${width}`, `cards=${JSON.stringify(r.whiteCards)}`);
    // Only four bands must be full-bleed. Glimpses and Upcoming are 1240 columns.
    const bandsNeedFull = r.bands.filter(b => BAND_IDS.has(b.id));
    const fullOk = bandsNeedFull.every(b => b.left === 0 && Math.abs(b.width - width) <= 1);
    (fullOk ? pass : fail)(`bands-full-bleed@${width}`, JSON.stringify(bandsNeedFull.map(b => ({ id: b.id, l: b.left, w: b.width }))));
    (r.pathsLines === 1 ? pass : fail)(`paths-h2-1line@${width}`, `lines=${r.pathsLines}`);
    (r.statSameRow ? pass : fail)(`stats-6-one-row@${width}`, `count=${r.statCount} sameRow=${r.statSameRow}`);
  }

  // ======= CAROUSEL: autoplay + swipe to 11/11 =======
  log("\n== CAROUSEL (390, motion allowed) ==");
  const motionPage = await makePage("no-preference");
  try { await motionPage.goto(`${BASE}/`, { waitUntil: "load", timeout: 60_000 }); } catch {}
  if (await navigateAndSettle(motionPage, { url: `${BASE}/`, width: 390, reduce: false })) {
    await motionPage.evaluate(() => document.querySelector("section[aria-labelledby='glimpses-h']")?.scrollIntoView({ block: "center" }));
    await sleep(500);
    const pageYBefore = await motionPage.evaluate(() => window.scrollY);
    await sleep(6000);
    const pageYAfter = await motionPage.evaluate(() => window.scrollY);
    (pageYAfter - pageYBefore === 0 ? pass : fail)(`carousel-autoplay-no-page-shift`, `movedBy=${pageYAfter - pageYBefore}px`);
    await motionPage.evaluate(() => {
      const bars = document.querySelectorAll("ol[aria-label='Photo navigation'] button");
      bars[bars.length - 1]?.click();
    });
    await sleep(1200);
    const r = await motionPage.evaluate(() => {
      const bars = document.querySelectorAll("ol[aria-label='Photo navigation'] button");
      const active = Array.from(bars).find(b => b.getAttribute("aria-current") === "true");
      const counter = document.querySelector("section[aria-labelledby='glimpses-h'] [class*='counter']")?.textContent?.trim();
      return { total: bars.length, activeIdx: active ? Array.from(bars).indexOf(active) : -1, counter };
    });
    const ok = r.activeIdx === r.total - 1 && /11\s*\/\s*11/.test(r.counter || "");
    (ok ? pass : fail)(`carousel-reaches-11-of-11`, `active=${r.activeIdx}/${r.total - 1} counter=${r.counter}`);
  }

  // ======= KEEP ME INFORMED =======
  log("\n== KEEP ME INFORMED ==");
  for (const width of [390, 1440]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    const r = await page.evaluate(async () => {
      const btn = document.querySelector("[data-open-register]");
      if (!btn) return { clicked: false };
      btn.click();
      await new Promise(r => setTimeout(r, 500));
      const sheet = document.querySelector("[role='dialog'], [class*='sheet'], [class*='Sheet'], [class*='Register']");
      return { clicked: true, opened: !!sheet, tag: sheet?.tagName };
    });
    (r.opened ? pass : fail)(`keep-me-informed@${width}`, `clicked=${r.clicked} opened=${r.opened} tag=${r.tag}`);
  }

  // ======= /about loads =======
  // The /about page is now driven by components/About/AboutView.tsx (v3,
  // placeholder slots — ABOUT_V3_BRIEF.md). It no longer imports
  // StatsStrip, so "6 statRow rows" is not meaningful here. Keep the
  // smoke check that /about still loads, has no horizontal scroll and
  // raises no console errors; the full /about sweep lives in
  // tools/check-about.mjs.
  log("\n== /about ==");
  if (await navigateAndSettle(page, { url: `${BASE}/about`, width: 1440 })) {
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    const hasMain = await page.evaluate(() => !!document.getElementById("main"));
    const errs = errorsPerPage.get(page);
    const ok = hasMain && scrollW <= 1441 && errs.length === 0;
    (ok ? pass : fail)(`about-ok`, `main=${hasMain} scrollW=${scrollW} errors=${errs.length}`);
  }

  // ======= FIRST-SCREEN SHORT VIEWPORTS =======
  log("\n== FIRST-SCREEN / FOLD PHONES ==");
  for (const s of SHORT_SCREENS) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width: s.w, height: s.h })) continue;
    const r = await page.evaluate(() => {
      const heroBtn = document.querySelector("section[aria-labelledby='home-h1'] a[data-open-register], section[aria-labelledby='home-h1'] a[href='#register']");
      const btnR = heroBtn?.getBoundingClientRect();
      const bar = document.querySelector("nav[aria-label='Primary mobile']");
      const barR = bar?.getBoundingClientRect();
      return {
        viewportH: window.innerHeight,
        btnBottom: btnR?.bottom, btnWidth: btnR?.width,
        barTop: barR?.top,
      };
    });
    const gap = (r.btnBottom != null && r.barTop != null) ? Math.round(r.barTop - r.btnBottom) : null;
    const over420 = r.btnWidth != null ? r.btnWidth > 420.5 : null;
    const ok = gap != null && gap >= 0 && over420 === false;
    (ok ? pass : fail)(`first-screen@${s.w}x${s.h}`, `(${s.label}) gap=${gap}px btnW=${r.btnWidth?.toFixed(1)} over420=${over420}`);
    // save the first-screen screenshot (bar visible)
    await page.addStyleTag({ content: HIDE_DEV_BADGE_ONLY });
    const out = join(OUT, `home-v4-first-${s.w}x${s.h}.png`);
    await page.screenshot({ path: out });
    log(`    wrote ${out}`);
  }

  // ======= FULL-PAGE SCREENSHOTS (every sweep width) =======
  log("\n== FULL-PAGE SCREENSHOTS ==");
  for (const width of WIDTH_SWEEP) {
    if (!await navigateAndSettle(page, { url: `${BASE}/`, width })) continue;
    // Scroll to force lazy images to decode.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await sleep(140);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(300);
    await page.addStyleTag({ content: HIDE_OVERLAYS_CSS });
    const out = join(OUT, `home-v4-full-${width}.png`);
    await page.screenshot({ path: out, fullPage: true });
    log(`  wrote ${out}`);
  }
} finally {
  await browser.close();
}

log("\n== SUMMARY ==");
log(`PASS: ${results.pass.length}`);
log(`FAIL: ${results.fail.length}`);
if (results.fail.length) {
  log("\nFAILED CHECKS:");
  for (const f of results.fail) log(`  - ${f.name}: ${f.detail}`);
}
process.exit(results.fail.length === 0 ? 0 : 1);
