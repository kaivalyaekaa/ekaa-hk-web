#!/usr/bin/env node
// Lightweight per-group screenshot helper for Part 2. Takes 390 + 1440 shots
// of each route passed on the command line, into screenshots/part2/.
// Pass CLEAN=1 to hide fixed overlays.
//
//   node tools/shot2.mjs group1 /decode /decode/level-1 /tasso /born-again

import puppeteer from "puppeteer-core";
import { mkdirSync, existsSync } from "fs";
import { join } from "path";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const CLEAN = process.env.CLEAN === "1";
const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("Usage: node tools/shot2.mjs <group-name> <route> [<route>...]");
  process.exit(1);
}
const [group, ...routes] = args;
const OUT = `./screenshots/part2/${group}`;

const WIDTHS = [
  { name: "390",  width: 390,  height: 844, deviceScaleFactor: 2 },
  { name: "1440", width: 1440, height: 900, deviceScaleFactor: 1 },
];

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
].filter(Boolean);
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!executablePath) { console.error("Chrome not found"); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scrollThrough(page, vh) {
  const step = Math.max(300, Math.round(vh * 0.75));
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await sleep(140);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
}

const CLEAN_CSS = `
  nav[aria-label="Primary mobile"],
  a[aria-label="Chat on WhatsApp"] { display: none !important; }
  body { padding-bottom: 0 !important; }
`;

function slugify(p) { return p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "-"); }

const browser = await puppeteer.launch({ executablePath, headless: "new", protocolTimeout: 240_000, args: ["--no-sandbox"] });
try {
  for (const route of routes) {
    for (const w of WIDTHS) {
      const page = await browser.newPage();
      await page.setViewport({ width: w.width, height: w.height, deviceScaleFactor: w.deviceScaleFactor });
      await page.goto(`${BASE}${route}`, { waitUntil: "load", timeout: 60_000 });
      if (CLEAN) await page.addStyleTag({ content: CLEAN_CSS });
      await scrollThrough(page, w.height);
      await scrollThrough(page, w.height);
      await sleep(300);
      const out = join(OUT, `${slugify(route)}-${w.name}.png`);
      await page.screenshot({ path: out, fullPage: true });
      console.log(`  wrote ${out}`);
      await page.close();
    }
  }
} finally { await browser.close(); }
