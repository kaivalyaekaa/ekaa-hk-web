#!/usr/bin/env node
// Sweep eight widths (brief §9) and fail if any one of them has horizontal
// scroll. Expects a dev or production server on http://localhost:3000.
// Run: node tools/check-overflow.mjs [url]

import puppeteer from "puppeteer-core";

const URL = process.argv[2] || "http://localhost:3000";
const WIDTHS = [360, 375, 390, 430, 768, 1024, 1280, 1440];

// On Windows the typical install path for Chrome — edit if yours differs.
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome"
].filter(Boolean);

import { existsSync } from "fs";
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!executablePath) {
  console.error("Could not find Chrome. Set CHROME_PATH or edit the script.");
  process.exit(2);
}

const browser = await puppeteer.launch({
  executablePath,
  headless: "new",
  args: ["--no-sandbox"]
});

const results = [];
try {
  for (const width of WIDTHS) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    await page.goto(URL, { waitUntil: "networkidle0" });
    const docWidth = await page.evaluate(
      () => document.documentElement.scrollWidth
    );
    const ok = docWidth <= width + 1; // 1px tolerance for subpixel rounds
    results.push({ width, docWidth, ok });
    console.log(
      `  ${ok ? "ok" : "WARN"}  ${width}px — document.scrollWidth = ${docWidth}`
    );
    await page.close();
  }
} finally {
  await browser.close();
}

const anyFail = results.some((r) => !r.ok);
process.exit(anyFail ? 1 : 0);
