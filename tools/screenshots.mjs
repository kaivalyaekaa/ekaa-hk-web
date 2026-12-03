#!/usr/bin/env node
// Full-page screenshots at the four acceptance widths from brief §10.
// Scrolls the full page in small discrete steps so next/image lazy images
// decode before capture. Expects a server on http://localhost:3000.
//
//   node tools/screenshots.mjs                           # shoots /
//   node tools/screenshots.mjs /hypnotherapy             # one route
//   node tools/screenshots.mjs --all                     # home + hypnotherapy + level-1
//   node tools/screenshots.mjs --all --clean             # hides BottomBar + WhatsAppFloat
//                                                        # (use for mockup comparison)

import puppeteer from "puppeteer-core";
import { mkdirSync, existsSync } from "fs";
import { join } from "path";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const OUT = "./screenshots";

const args = process.argv.slice(2);
const SHOT_ALL = args.includes("--all");
const CLEAN = args.includes("--clean");
const ONE = args.find((a) => a.startsWith("/"));

function slugify(p) {
  if (p === "/" || p === "") return "home";
  return p.replace(/^\//, "").replace(/\//g, "-");
}

const ROUTES = SHOT_ALL
  ? [
      { path: "/",                        name: "home" },
      { path: "/hypnotherapy",            name: "hypnotherapy" },
      { path: "/hypnotherapy/level-1",    name: "level1" },
    ]
  : [{ path: ONE ?? "/", name: slugify(ONE ?? "/") }];

const WIDTHS = [
  { name: "390",  width: 390,  height: 844,  deviceScaleFactor: 2 },
  { name: "834",  width: 834,  height: 1194, deviceScaleFactor: 2 },
  { name: "1440", width: 1440, height: 900,  deviceScaleFactor: 1 },
  { name: "1920", width: 1920, height: 1080, deviceScaleFactor: 1 },
];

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

mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Puppeteer stitches `position: fixed` elements into every viewport of a
 * fullPage screenshot, so the bottom tab bar + the WhatsApp float appear
 * mid-page in long captures. When comparing against the mockups (which don't
 * include those overlays in the same stacking position) we hide them.
 */
const CLEAN_CSS = `
  nav[aria-label="Primary mobile"],
  a[aria-label="Chat on WhatsApp"] { display: none !important; }
  /* Reclaim the padding-bottom the bar normally reserves */
  body { padding-bottom: 0 !important; }
`;

async function scrollThroughPage(page, viewportHeight) {
  const step = Math.max(300, Math.round(viewportHeight * 0.75));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await sleep(140);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
}

const browser = await puppeteer.launch({
  executablePath,
  headless: "new",
  protocolTimeout: 240_000,
  args: ["--no-sandbox"],
});

try {
  for (const route of ROUTES) {
    for (const shot of WIDTHS) {
      const page = await browser.newPage();
      await page.setViewport({ width: shot.width, height: shot.height, deviceScaleFactor: shot.deviceScaleFactor });
      const url = `${BASE}${route.path}`;
      await page.goto(url, { waitUntil: "load", timeout: 60_000 });
      if (CLEAN) await page.addStyleTag({ content: CLEAN_CSS });
      await scrollThroughPage(page, shot.height);
      await scrollThroughPage(page, shot.height);
      await sleep(300);
      const out = join(OUT, `${route.name}-${shot.name}.png`);
      await page.screenshot({ path: out, fullPage: true });
      console.log(`  wrote ${out}`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
