#!/usr/bin/env node
// About v3 acceptance sweep (docs/design/ABOUT_V3_BRIEF.md §6).
//
// Checks the live dev server against the brief. Everything goes to
// stdout AND tmp-shots/about-check.log. PASS/FAIL per check and exits
// non-zero on any FAIL. Mirrors tools/check-home-v4.mjs — same settle
// helper, same reduced-motion mode, same retry loop.
//
// Run: node tools/check-about.mjs

import puppeteer from "puppeteer-core";
import { existsSync, mkdirSync, writeFileSync, appendFileSync } from "fs";
import { join } from "path";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const OUT = "./tmp-shots";
mkdirSync(OUT, { recursive: true });
const LOG = join(OUT, "about-check.log");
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

const WIDTH_SWEEP = [344, 360, 390, 430, 700, 820, 1024, 1100, 1280, 1440, 1920];
const SHOT_WIDTHS = [390, 820, 1440, 1920];

// Words that may not appear anywhere user-visible in <main>, nor in the
// title, description or JSON-LD. Case-insensitive. The last ones are
// real affiliation acronyms — see §1 of the brief.
const FORBIDDEN = [
  "Yuvraj", "Abhishek", "Kapadia", "Priya",
  "director", "founder",
  "CHII", "TASSO", "HSBC", "Fidelity", "TAJ",
];

// Placeholder strings that MUST appear exactly, once per slot of that
// kind. If this list changes, update content/aboutPage.ts.
const PLACEHOLDER = {
  heading: "Main heading goes here",
  opening: "The opening paragraph goes here. In two or three short sentences it says what EKAA is and who it is for, so that a visitor wants to read on.",
  whoHeading: "A short heading goes here",
  whoText1: "The first paragraph about the institute goes here. Three or four sentences: how it began and what it does today.",
  whoText2: "The second paragraph goes here. Two or three sentences: what makes the training different, and the link to Hong Kong.",
  personName: "Name",
  personRole: "Role",
  personBio: "One line about this person",
  numValue: "00",
  numLabel: "Number label",
  quote: "A short quote goes here. One or two sentences, in the person’s own words.",
  quoteBy: "Name and role",
  vision: "The vision goes here, in one sentence.",
  mission: "The mission goes here, in one sentence.",
  values: "Three to five values go here.",
  milestoneYear: "Year",
  milestoneText: "What happened that year",
  affiliationsHeading: "A heading for the affiliations goes here",
  closingHeading: "A closing line goes here",
  closingText: "One sentence that invites the visitor to register.",
  quotePhotoLabel: "Large photo",
  personPhotoLabel: "Photo",
  photoLabels: ["Photo 1", "Photo 2", "Photo 3"],
  logoLabel: "Logo",
};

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

const browser = await puppeteer.launch({
  executablePath,
  headless: "new",
  protocolTimeout: 240_000,
  args: ["--no-sandbox"],
});

const errorsPerPage = new Map();

async function makePage(motion) {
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
    errs.length = 0;
    try {
      await page.goto(url, { waitUntil: "load", timeout: 60_000 });
    } catch {
      await sleep(300);
      continue;
    }
    await settle(page, { reduce });
    const state = await page.evaluate((expectReduce) => {
      const reduceOk = expectReduce ? matchMedia("(prefers-reduced-motion: reduce)").matches : true;
      const running = Array.from(document.getAnimations()).filter(a => a.playState === "running").length;
      return { reduceOk, w: window.innerWidth, h: window.innerHeight, running };
    }, reduce);
    const runningOk = reduce ? state.running === 0 : true;
    const ok = state.reduceOk && state.w === width && runningOk;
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
  try { await page.goto(`${BASE}/about`, { waitUntil: "load", timeout: 60_000 }); } catch {}

  // ======= 1. STATUS 200, NO CONSOLE ERRORS, NO HORIZONTAL SCROLL =======
  log("\n== 1. STATUS / ERRORS / HORIZONTAL SCROLL ==");
  for (const width of WIDTH_SWEEP) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    const errs = errorsPerPage.get(page);
    errs.length = 0;
    let status = null;
    try {
      const resp = await page.goto(`${BASE}/about`, { waitUntil: "load", timeout: 60_000 });
      status = resp ? resp.status() : null;
    } catch (e) {
      fail(`status@${width}`, `error: ${e.message}`);
      continue;
    }
    await settle(page);
    (status === 200 || status === 304 ? pass : fail)(`status@${width}`, `status=${status}`);
    (errs.length === 0 ? pass : fail)(`console-errors@${width}`, `count=${errs.length}${errs.length ? " " + JSON.stringify(errs).slice(0, 240) : ""}`);
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    (scrollW <= width + 1 ? pass : fail)(`horiz-scroll@${width}`, `scrollW=${scrollW}`);
  }

  // ======= 2. FORBIDDEN WORDS =======
  log("\n== 2. FORBIDDEN WORDS ==");
  if (await navigateAndSettle(page, { url: `${BASE}/about`, width: 1440 })) {
    const r = await page.evaluate(() => {
      const main = document.getElementById("main");
      const mainText = main ? main.textContent || "" : "";
      const title = document.title;
      const desc = document.querySelector("meta[name='description']")?.getAttribute("content") || "";
      const jsonLd = Array.from(document.querySelectorAll("script[type='application/ld+json']"))
        .map((s) => s.textContent || "").join("\n");
      return { mainText, title, desc, jsonLd };
    });
    const haystack = `${r.mainText}\n${r.title}\n${r.desc}\n${r.jsonLd}`;
    const hits = [];
    for (const w of FORBIDDEN) {
      const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\b`, "i"); // also plurals
      if (re.test(haystack)) hits.push(w);
    }
    (hits.length === 0 ? pass : fail)(`forbidden-words`, hits.length ? `hits=${JSON.stringify(hits)}` : "none");
  }

  // ======= 3. SLOT COUNTS + PLACEHOLDER WORDS =======
  log("\n== 3. SLOT COUNTS + PLACEHOLDERS ==");
  if (await navigateAndSettle(page, { url: `${BASE}/about`, width: 1440 })) {
    const r = await page.evaluate(() => {
      const main = document.getElementById("main");
      const grab = (name) => Array.from(main.querySelectorAll(`[data-slot="${name}"]`));
      const text = (els) => els.map(e => (e.textContent || "").trim());
      const empty = (els) => els.map(e => e.hasAttribute("data-empty"));
      const slots = [
        "heading", "opening", "whoHeading", "whoText1", "whoText2",
        "quote", "quoteBy", "vision", "mission", "values",
        "affiliationsHeading", "closingHeading", "closingText",
        "person", "number", "milestone", "photo", "logo",
        "quotePhoto", "personPhoto", "personName", "personRole", "personBio",
      ];
      const out = {};
      for (const s of slots) {
        const els = grab(s);
        out[s] = { count: els.length, texts: text(els), empty: empty(els) };
      }
      return out;
    });
    const singles = { heading: 1, opening: 1, whoHeading: 1, whoText1: 1, whoText2: 1,
      quote: 1, quoteBy: 1, vision: 1, mission: 1, values: 1,
      affiliationsHeading: 1, closingHeading: 1, closingText: 1, quotePhoto: 1 };
    for (const [slot, want] of Object.entries(singles)) {
      (r[slot].count === want ? pass : fail)(`count-${slot}`, `got=${r[slot].count} want=${want}`);
      (r[slot].empty.every(Boolean) ? pass : fail)(`empty-${slot}`, `empty=${JSON.stringify(r[slot].empty)}`);
    }
    (r.person.count === 3 ? pass : fail)(`count-people`, `got=${r.person.count} want=3`);
    (r.number.count === 6 ? pass : fail)(`count-numbers`, `got=${r.number.count} want=6`);
    (r.milestone.count === 4 ? pass : fail)(`count-milestones`, `got=${r.milestone.count} want=4`);
    (r.photo.count === 3 ? pass : fail)(`count-photos`, `got=${r.photo.count} want=3`);
    (r.logo.count === 7 ? pass : fail)(`count-logos`, `got=${r.logo.count} want=7`);
    // data-empty on every slot
    const allEmpty = ["person", "number", "milestone", "photo", "logo", "personName", "personRole", "personBio", "personPhoto"];
    for (const s of allEmpty) {
      (r[s].empty.every(Boolean) ? pass : fail)(`empty-${s}`, `empty=${JSON.stringify(r[s].empty)}`);
    }
    // placeholders exact
    const want = {
      heading: "Main heading goes here",
      opening: "The opening paragraph goes here. In two or three short sentences it says what EKAA is and who it is for, so that a visitor wants to read on.",
      whoHeading: "A short heading goes here",
      whoText1: "The first paragraph about the institute goes here. Three or four sentences: how it began and what it does today.",
      whoText2: "The second paragraph goes here. Two or three sentences: what makes the training different, and the link to Hong Kong.",
      quote: "A short quote goes here. One or two sentences, in the person’s own words.",
      quoteBy: "Name and role",
      vision: "The vision goes here, in one sentence.",
      mission: "The mission goes here, in one sentence.",
      values: "Three to five values go here.",
      affiliationsHeading: "A heading for the affiliations goes here",
      closingHeading: "A closing line goes here",
      closingText: "One sentence that invites the visitor to register.",
    };
    for (const [k, v] of Object.entries(want)) {
      (r[k].texts[0] === v ? pass : fail)(`placeholder-${k}`, `got=${JSON.stringify((r[k].texts[0]||"").slice(0,80))}`);
    }
    const nameOk = r.personName.texts.every(t => t === "Name");
    const roleOk = r.personRole.texts.every(t => t === "Role");
    const bioOk = r.personBio.texts.every(t => t === "One line about this person");
    (nameOk ? pass : fail)(`placeholder-personName`, `texts=${JSON.stringify(r.personName.texts)}`);
    (roleOk ? pass : fail)(`placeholder-personRole`, `texts=${JSON.stringify(r.personRole.texts)}`);
    (bioOk ? pass : fail)(`placeholder-personBio`, `texts=${JSON.stringify(r.personBio.texts)}`);
    const numText = r.number.texts.join(" | ");
    const numOk = r.number.texts.every(t => /00\s*Number label/.test(t));
    (numOk ? pass : fail)(`placeholder-numbers`, `texts=${numText}`);
    const milestoneOk = r.milestone.texts.every(t => /Year\s*What happened that year/.test(t));
    (milestoneOk ? pass : fail)(`placeholder-milestones`, `texts=${JSON.stringify(r.milestone.texts)}`);
    const photoOk = r.photo.texts.every((t, i) => t.includes(`Photo ${i + 1}`));
    (photoOk ? pass : fail)(`placeholder-photos`, `texts=${JSON.stringify(r.photo.texts)}`);
    const logoOk = r.logo.texts.every(t => t === "Logo");
    (logoOk ? pass : fail)(`placeholder-logos`, `texts=${JSON.stringify(r.logo.texts)}`);
  }

  // ======= 4. ROBOTS META = NOINDEX =======
  log("\n== 4. ROBOTS NOINDEX ==");
  if (await navigateAndSettle(page, { url: `${BASE}/about`, width: 1440 })) {
    const robots = await page.evaluate(() =>
      document.querySelector("meta[name='robots']")?.getAttribute("content") || "");
    (/noindex/i.test(robots) ? pass : fail)(`robots-noindex`, `content=${robots}`);
  }

  // ======= 5. PEOPLE COLUMN POSITION =======
  log("\n== 5. PEOPLE COLUMN POSITION ==");
  // ≥1100: people under the story, all three in one row.
  // <1100: people under story.
  for (const width of [820, 1099, 1100, 1440, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width })) continue;
    const r = await page.evaluate(() => {
      const main = document.getElementById("main");
      // Story block is the wwa first column (contains #wwa-h). People is the aside.
      const wwaH = main.querySelector("h2#wwa-h");
      const peopleH = main.querySelector("#people-h");
      const story = wwaH?.closest("[class*='wwaStory']");
      const people = peopleH?.closest("[class*='people']");
      if (!story || !people) return { found: false };
      const sR = story.getBoundingClientRect();
      const pR = people.getBoundingClientRect();
      return {
        found: true,
        storyTop: Math.round(sR.top),
        storyLeft: Math.round(sR.left),
        storyRight: Math.round(sR.right),
        peopleTop: Math.round(pR.top),
        peopleLeft: Math.round(pR.left),
      };
    });
    if (!r.found) { fail(`people-position@${width}`, `missing elements`); continue; }
    if (width >= 1100) {
      const row = await page.evaluate(() => [...document.querySelectorAll('[data-slot="person"]')].map((e) => Math.round(e.getBoundingClientRect().top)));
      const ok = r.peopleTop > r.storyTop + 20 && new Set(row).size === 1;
      (ok ? pass : fail)(`people-in-one-row@${width}`, `storyTop=${r.storyTop} peopleTop=${r.peopleTop} rowTops=${JSON.stringify(row)}`);
    } else {
      const under = r.peopleTop > r.storyTop + 20;
      (under ? pass : fail)(`people-under-story@${width}`, `storyTop=${r.storyTop} peopleTop=${r.peopleTop}`);
    }
  }

  // ======= 6. OPENING PARAGRAPH VISIBLE AT 1440x810 AND 390x844 =======
  log("\n== 6. OPENING PARA VISIBLE ==");
  for (const [w, h] of [[1440, 810], [390, 844]]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width: w, height: h })) continue;
    const r = await page.evaluate(() => {
      const main = document.getElementById("main");
      const op = main.querySelector('[data-slot="opening"]');
      if (!op) return { found: false };
      const r = op.getBoundingClientRect();
      const bar = document.querySelector("nav[aria-label='Primary mobile']");
      // Bar is display:none on laptop — fall back to the viewport height.
      const barVisible = bar && (typeof bar.checkVisibility === "function"
        ? bar.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })
        : bar.offsetParent !== null);
      const barTop = barVisible ? bar.getBoundingClientRect().top : window.innerHeight;
      return { found: true, bottom: r.bottom, barTop };
    });
    const ok = r.found && r.bottom <= r.barTop && r.bottom <= h;
    (ok ? pass : fail)(`opening-visible@${w}x${h}`, `bottom=${r.bottom?.toFixed(1)} barTop=${r.barTop?.toFixed(1)}`);
  }

  // ======= 7. MAIN HEIGHT BUDGET =======
  log("\n== 7. MAIN HEIGHT ==");
  const budgets = { 1440: 2850, 390: 3250, 820: 3650, 1920: 3100 };
  for (const [wStr, budget] of Object.entries(budgets)) {
    const width = Number(wStr);
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width })) continue;
    const h = await page.evaluate(() => {
      const main = document.getElementById("main");
      return main ? Math.round(main.getBoundingClientRect().height) : null;
    });
    (h != null && h <= budget ? pass : fail)(`main-height@${width}`, `h=${h} budget=${budget}`);
  }

  // ======= 8. H1 / CTA / FOOTER JOIN =======
  log("\n== 8. H1 / REGISTER BUTTON / FOOTER JOIN ==");
  if (await navigateAndSettle(page, { url: `${BASE}/about`, width: 1440 })) {
    const r = await page.evaluate(() => {
      const main = document.getElementById("main");
      const h1s = main.querySelectorAll("h1");
      const regBtn = main.querySelector("[data-open-register]");
      const schedule = Array.from(main.querySelectorAll("a[href='/schedule']"));
      const contact = Array.from(main.querySelectorAll("a[href='/contact']"));
      return {
        h1Count: h1s.length,
        regBtnTag: regBtn?.tagName || null,
        regBtnHref: regBtn?.getAttribute("href") || null,
        scheduleLinks: schedule.length,
        contactLinks: contact.length,
      };
    });
    (r.h1Count === 1 ? pass : fail)(`h1-single`, `count=${r.h1Count}`);
    (r.regBtnTag !== null ? pass : fail)(`register-btn-present`, `tag=${r.regBtnTag} href=${r.regBtnHref}`);
    (r.scheduleLinks >= 1 ? pass : fail)(`link-schedule`, `count=${r.scheduleLinks}`);
    (r.contactLinks >= 1 ? pass : fail)(`link-contact`, `count=${r.contactLinks}`);
  }
  for (const width of [1100, 1440, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width })) continue;
    const r = await page.evaluate(() => {
      const main = document.getElementById("main");
      const closing = main.querySelector("section[aria-labelledby='closing-h']");
      const footer = document.querySelector("footer");
      if (!closing || !footer) return { found: false };
      const cR = closing.getBoundingClientRect();
      const fR = footer.getBoundingClientRect();
      // <main> clips its overflow: if it ends above the band, the band is cut
      // and a pale gap shows, even though the two boxes touch.
      const cut = cR.bottom - main.getBoundingClientRect().bottom;
      return { found: true, closingBottom: cR.bottom, footerTop: fR.top, diff: Math.abs(cR.bottom - fR.top), cut };
    });
    (r.found && r.diff <= 1 && r.cut <= 1 ? pass : fail)(`closing-meets-footer@${width}`, `closingBottom=${r.closingBottom?.toFixed(1)} footerTop=${r.footerTop?.toFixed(1)} Δ=${r.diff?.toFixed(1)} cut=${r.cut?.toFixed(1)}`);
  }
  // Phone and tablet = "Picture first": painting on top, centred heading,
  // quote before the numbers, photos edge to edge.
  for (const width of [344, 390, 430, 700, 820, 1024]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width, height: width < 700 ? 844 : 1180 })) continue;
    const r = await page.evaluate(() => {
      const box = (q) => document.querySelector(q)?.getBoundingClientRect();
      const banner = box("[class*='bannerTop']"), art = box("[class*='bannerTopArt']"), h1 = box("#about-h1");
      const quote = box("[data-slot='quotePhoto']"), num = box("[data-slot='number']"), photo = box("[data-slot='photo']");
      const w = document.documentElement.clientWidth;
      return {
        hero: Math.round(banner.height), covers: art.left <= 0.5 && art.right >= w - 0.5,
        centred: Math.abs((h1.left + h1.right) / 2 - w / 2) <= 1 && getComputedStyle(document.querySelector("#about-h1")).textAlign === "center",
        order: quote.top < num.top, wide: Math.round(quote.width) === w && Math.round(photo.width) === w,
      };
    });
    (r.hero >= 260 && r.covers && r.centred && r.order && r.wide ? pass : fail)(`picture-first@${width}`, JSON.stringify(r));
  }
  // Laptop: the page uses the width of the window, the text lines up with
  // the logo, reading text stays at a normal size, and the WhatsApp button
  // does not cover the content.
  for (const width of [1280, 1451, 1536, 1629, 1920]) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width, height: 733 })) continue;
    const r = await page.evaluate(() => {
      const box = (q) => document.querySelector(q)?.getBoundingClientRect();
      const fs = (q) => parseFloat(getComputedStyle(document.querySelector(q)).fontSize);
      const list = box("[class*='peopleList']"), logo = box("header img"), h1 = box("#about-h1"), wa = box("a[aria-label='Chat on WhatsApp']");
      return {
        used: +(list.width / document.documentElement.clientWidth).toFixed(3), aligned: Math.abs(logo.left - h1.left) <= 1,
        text: Math.max(fs('[data-slot="opening"]'), fs('[data-slot="whoText1"]')),
        overlap: wa && wa.width ? Math.max(0, Math.round(list.right - wa.left)) : 0,
      };
    });
    const min = width <= 1629 ? 0.88 : 0.78;
    (r.used >= min && r.aligned && r.text <= 23 && (width < 1400 || r.overlap === 0) ? pass : fail)(`uses-the-width@${width}`, JSON.stringify(r));
  }
  // Heading of the photo row must not touch the photos.
  for (const width of SHOT_WIDTHS) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width })) continue;
    const gap = await page.evaluate(() => {
      const h = document.getElementById("glimpses-h"), p = document.querySelector('[data-slot="photo"]');
      return h && p ? p.getBoundingClientRect().top - h.getBoundingClientRect().bottom : null;
    });
    (gap != null && gap >= 12 ? pass : fail)(`glimpses-heading-gap@${width}`, `gap=${gap?.toFixed(1)}`);
  }

  // ======= 9. FULL-PAGE SCREENSHOTS AT 390, 820, 1440, 1920 =======
  log("\n== 9. SCREENSHOTS ==");
  for (const width of SHOT_WIDTHS) {
    if (!await navigateAndSettle(page, { url: `${BASE}/about`, width })) continue;
    // Scroll to force lazy images to decode (banner images are below-fold on tablet).
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await sleep(140);
    }
    // Wait until every picture is loaded and decoded, else the shot is blank there.
    const imgs = await page.evaluate(async () => {
      const list = [...document.querySelectorAll("main img")].filter((i) => i.checkVisibility());
      await Promise.all(list.map((i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 8000))])));
      return { n: list.length, broken: list.filter((i) => !i.complete || !i.naturalWidth).length };
    });
    (imgs.broken === 0 ? pass : fail)(`images-loaded@${width}`, `images=${imgs.n} broken=${imgs.broken}`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(300);
    await page.addStyleTag({ content: HIDE_OVERLAYS_CSS });
    const out = join(OUT, `about-v3-full-${width}.png`);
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
