#!/usr/bin/env node
// Full-site acceptance screenshot pass.
// Enumerates every published route (home, families, programmes, workshops,
// long-text pages, utility pages, holding legal pages, programmes hub, 404)
// and captures it at 390 / 834 / 1440 / 1920 into screenshots/full/.
// Fixed overlays (BottomBar, WhatsApp float) are hidden via CLEAN mode so
// the captures line up with the mockups and the Part-1 acceptance shots.
//
//   MSYS_NO_PATHCONV=1 node tools/site-screenshots.mjs

import puppeteer from "puppeteer-core";
import { mkdirSync, existsSync, writeFileSync } from "fs";
import { join } from "path";
import { pathToFileURL } from "url";

// --- Enumerate published routes from the content files ---

async function dyn(p) {
  const url = pathToFileURL(join(process.cwd(), p)).href;
  return import(url);
}

async function listRoutes() {
  // We can't import TS directly from Node — the dev server is the source of
  // truth. So this tool hard-codes the published route tree matching the
  // state at the time of running. If routes change, update the list.
  const routes = [
    { path: "/",                                      name: "home" },
    { path: "/hypnotherapy",                          name: "hypnotherapy" },
    { path: "/hypnotherapy/level-1",                  name: "hypnotherapy-level-1" },
    { path: "/hypnotherapy/level-2",                  name: "hypnotherapy-level-2" },
    { path: "/hypnotherapy/level-3",                  name: "hypnotherapy-level-3" },
    { path: "/hypnotherapy/level-4",                  name: "hypnotherapy-level-4" },
    { path: "/hypnotherapy/level-5",                  name: "hypnotherapy-level-5" },
    { path: "/hypnotherapy/level-1-ttp",              name: "hypnotherapy-level-1-ttp" },
    { path: "/decode",                                name: "decode" },
    { path: "/decode/level-1",                        name: "decode-level-1" },
    { path: "/decode/level-2",                        name: "decode-level-2" },
    { path: "/decode/level-3",                        name: "decode-level-3" },
    { path: "/decode/level-4",                        name: "decode-level-4" },
    { path: "/decode/the-child",                      name: "decode-the-child" },
    { path: "/decode/for-executives",                 name: "decode-for-executives" },
    { path: "/decode/for-health-practitioners",       name: "decode-for-health-practitioners" },
    { path: "/decode/for-yoga-practitioners",         name: "decode-for-yoga-practitioners" },
    { path: "/decode/masterclass",                    name: "decode-masterclass" },
    { path: "/tasso",                                 name: "tasso" },
    { path: "/tasso/module-1",                        name: "tasso-module-1" },
    { path: "/tasso/module-2",                        name: "tasso-module-2" },
    { path: "/tasso/module-3",                        name: "tasso-module-3" },
    { path: "/tasso/module-4",                        name: "tasso-module-4" },
    { path: "/tasso/module-5",                        name: "tasso-module-5" },
    { path: "/tasso/module-6",                        name: "tasso-module-6" },
    { path: "/born-again",                            name: "born-again" },
    { path: "/workshops",                             name: "workshops" },
    { path: "/workshops/family-constellation",        name: "workshops-family-constellation" },
    { path: "/workshops/hidden-colors",               name: "workshops-hidden-colors" },
    { path: "/workshops/the-quest",                   name: "workshops-the-quest" },
    { path: "/workshops/tamas",                       name: "workshops-tamas" },
    { path: "/workshops/insomnia",                    name: "workshops-insomnia" },
    { path: "/workshops/fractals",                    name: "workshops-fractals" },
    { path: "/workshops/koshas",                      name: "workshops-koshas" },
    { path: "/workshops/the-labyrinth",               name: "workshops-the-labyrinth" },
    { path: "/workshops/circle-of-life",              name: "workshops-circle-of-life" },
    { path: "/workshops/core-realignment",            name: "workshops-core-realignment" },
    { path: "/about",                                 name: "about" },
    { path: "/roadmap",                               name: "roadmap" },
    { path: "/schedule",                              name: "schedule" },
    { path: "/contact",                               name: "contact" },
    { path: "/privacy",                               name: "privacy-holding" },
    { path: "/terms",                                 name: "terms-holding" },
    { path: "/programmes",                            name: "programmes-hub" },
  ];
  return routes;
}

const BASE = process.env.SITE_URL || "http://localhost:3000";
const OUT = "./screenshots/full";
mkdirSync(OUT, { recursive: true });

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
if (!executablePath) { console.error("Chrome not found"); process.exit(2); }

const CLEAN_CSS = `
  nav[aria-label="Primary mobile"],
  a[aria-label="Chat on WhatsApp"] { display: none !important; }
  body { padding-bottom: 0 !important; }
`;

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

const routes = await listRoutes();
const browser = await puppeteer.launch({
  executablePath, headless: "new", protocolTimeout: 240_000,
  args: ["--no-sandbox"]
});

const results = [];
try {
  for (const r of routes) {
    for (const w of WIDTHS) {
      const page = await browser.newPage();
      await page.setViewport({ width: w.width, height: w.height, deviceScaleFactor: w.deviceScaleFactor });
      try {
        const resp = await page.goto(`${BASE}${r.path}`, { waitUntil: "load", timeout: 90_000 });
        const status = resp?.status() ?? 0;
        if (status >= 400) {
          results.push({ ...r, width: w.name, status, note: "non-2xx" });
          await page.close();
          continue;
        }
        await page.addStyleTag({ content: CLEAN_CSS });
        await scrollThrough(page, w.height);
        await scrollThrough(page, w.height);
        await sleep(200);
        const file = join(OUT, `${r.name}-${w.name}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(`  wrote ${file}`);
        results.push({ ...r, width: w.name, status });
      } catch (err) {
        console.error(`  FAILED ${r.path} @ ${w.name}:`, err.message);
        results.push({ ...r, width: w.name, status: 0, note: err.message });
      } finally {
        await page.close();
      }
    }
  }
} finally { await browser.close(); }

writeFileSync(join(OUT, "manifest.json"), JSON.stringify(results, null, 2));
console.log(`\n  ${results.length} shots; manifest at ${OUT}/manifest.json`);
