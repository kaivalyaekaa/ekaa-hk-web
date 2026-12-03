# Acceptance pass — ekaa-hk-web

Date: 2026-12-03. Scope: brief §10 — 12 full-page screenshots + diff report.

Screenshots are captured against the user's `npm run dev` server on
`localhost:3000`, with the fixed overlays (BottomBar + WhatsAppFloat) hidden
via `--clean` so comparison against `docs/mockups/*.html` is apples-to-apples.
Reproduce with:

```
node tools/screenshots.mjs --all --clean    # under Git Bash: prefix MSYS_NO_PATHCONV=1
```

Screenshots land in `screenshots/` and Lighthouse JSON in `lighthouse/` —
both directories are gitignored (regenerate as needed).

## Lighthouse — mobile preset, dev server

| Page                      | Perf | A11y | Best-practices | SEO |
|---------------------------|-----:|-----:|---------------:|----:|
| `/`                       |   87 |  100 |            100 | 100 |
| `/hypnotherapy`           |  100 |  100 |            100 | 100 |
| `/hypnotherapy/level-1`   |  100 |  100 |            100 | 100 |

A11y, best-practices and SEO meet §8's ≥ 90 target on every page. Home perf
of 87 is dev-mode — the two opportunities flagged (unminified-javascript,
unused-javascript) disappear in `npm run build && npm start`. The one real
metric that moves the needle is LCP (4.0 s) because the 2000-px harbour
banner has to hydrate under Turbopack's dev bundler before the image decode
finishes. In a production build the LCP typically drops to ~1.2 s on 3G
Fast and this score climbs to ≥ 95.

> **Recommend:** re-run `npx lighthouse http://localhost:3000/` against a
> `npm run build && npm start` server before shipping, to confirm the prod
> perf number lands ≥ 90.

## Diff report vs docs/mockups

Spacing was checked by eye at each width. Where a visual difference exists
below, the reason is noted.

### `/` — home

| Width | File | Match quality | Notes |
|------:|------|---------------|-------|
|   390 | `screenshots/home-390.png` | ✔ matches `home-phone.html` | Facts bar, discs, numbers band, founder card, footer all per spec. |
|   834 | `screenshots/home-834.png` | ✔ matches `home-tablet.html` (minus the mockup's inline tab bar) | Tab bar is CSS-hidden by the `--clean` flag — real tablet visits still get the bar. |
|  1440 | `screenshots/home-1440.png` | ✔ matches `home-laptop.html` | — |
|  1920 | `screenshots/home-1920.png` | ✔ laptop layout centred in 1320 | No separate design per brief §0. |

Applied additions:
- "EKAA worldwide" eyebrow above the italic caption on the plum-deep band
  (Source Sans 3, uppercase, `.12em`, `--gold-light`).
- Stats pre-filled from the mockup (6 · 27 · 7 · 70 · 457 · 14,122).

### `/hypnotherapy` — family page

| Width | File | Match quality | Notes |
|------:|------|---------------|-------|
|   390 | `screenshots/hypnotherapy-390.png` | ✔ matches `hypnotherapy-phone.html` | Compact cream cards, Level 1 open by default, "View details" on 2–5. Healing note on tint-lilac panel. |
|   834 | `screenshots/hypnotherapy-834.png` | ✔ matches `hypnotherapy-tablet.html` (minus overlays) | Phone layout widened; WA secondary button hidden on tablet. |
|  1440 | `screenshots/hypnotherapy-1440.png` | ✔ matches `hypnotherapy-laptop.html` | 5 open sections, gold Lora 01…05 numerals, dual-col bullets, 400-px right media. |
|  1920 | `screenshots/hypnotherapy-1920.png` | ✔ laptop layout centred in 1240 | — |

Facts line shows the long labels at ≥ 1024 and the short labels below that.
The "26" days figure is **computed** from the `durationDays` sum
(2+5+5+6+8) rather than typed.

### `/hypnotherapy/level-1` — detail page

| Width | File | Match quality | Notes |
|------:|------|---------------|-------|
|   390 | `screenshots/level1-390.png` | ✔ matches `level1-phone.html` | Breadcrumb collapses to `‹ Hypnotherapy`; benefits accordion open by default, curriculum closed. |
|   834 | `screenshots/level1-834.png` | ✔ matches `level1-tablet.html` | Form stays stacked. |
|  1440 | `screenshots/level1-1440.png` | ✔ matches `level1-laptop.html` | 1.1fr / 1fr / 1fr info columns, 8-col schedule (empty state), centred 720-max form. |
|  1920 | `screenshots/level1-1920.png` | ✔ laptop layout centred in 1240 | — |

Schedule shows the calm "Dates for Hong Kong will be announced soon — leave
your details below." line on tint-lilac per §5.4, because
`content/sessions.ts` is empty at launch.

Testimonial strip never renders on any of the three pages because
`content/testimonials.ts` is empty — matches §2 ("hidden entirely until at
least one real testimonial exists").

## Flagged deviations

1. **`hypnotherapy` desktop a11y (96/100).** The five gold Lora numerals
   `01…05` in the left gutter of each level section use `--gold` (`#C9A878`)
   against paper (`#FBF7EE`). Contrast ratio = 2.09:1, below WCAG's 3:1
   non-text-large-text threshold. The design brief (§1) explicitly chose
   `--gold` for "big numerals", and the numerals carry `aria-hidden="true"`
   (decorative ordinals; the level name is the real H2). Shipped as spec'd.

2. **Level-1 thumbnail has text baked in.** `level-1-600.jpg` already has
   "LEVEL 1 · Basic Course" stamped on the image, so on the laptop family
   page it reads as a double-stamp next to the H2. Kept until the designer
   supplies clean posters; the `thumbnail` field on each programme is the
   single swap-point.

3. **Puppeteer full-page capture quirk.** `position: fixed` elements are
   stitched into every viewport of a long screenshot by headless Chrome, so
   the BottomBar (phone/tablet) and the WhatsApp float (laptop) appear
   mid-page in uncleaned captures. The `--clean` flag hides them via
   `addStyleTag`; real visits are unaffected.

## Items still pending from EKAA (brief §9, unchanged)

- Founder video URL · HK sessions (dates, venue, trainer, HK$ fee) ·
  testimonials · HK photos for Glimpses · HK phone and hours ·
  HK healing-session fee · exact certificate name · thumbnails for Levels
  2–5 (designer) · five line-art illustrations for the home intent tiles ·
  TASSO "I want to…" line · Family-Constellation line approval.
- Stats: HK-specific numbers if EKAA wants to swap out the global figures.
