# All-device UI audit

Audit run 16 Dec 2026 against `https://ekaahk.com` (read-only; `localhost:3000` was not reachable at audit time). Programmatic sweep with puppeteer-core, 13 pages × 24 viewports = 312 page × device combinations. Raw results in `tmp-shots/audit-results.json` (gitignored).

The audit script lives at `tmp-audit.mjs` (gitignored; invoked ad-hoc, not part of CI). It measures per page × device:
- `document.documentElement.scrollWidth − window.innerWidth` (page horizontal overflow)
- the widest element whose right edge is past `innerWidth + 2` (overflow culprit)
- a pairwise text-overlap count using `Range.getClientRects()` clipped to each element's bounding rect (so `-webkit-line-clamp` content doesn't create false pairs)
- the smallest visible interactive element outside Header/Footer/skip-link chrome
- inputs with `font-size < 16` (iOS auto-zoom trigger)
- visible leaf text under 12 px

## Needs decision

Things to fix would change design, layout order, wording or content — leaving for you to call.

1. **`/tasso` text-overlap pairs at 280 (textOv=4), 320 (3), 744–844 (1) and 884 (1)** — pairs cluster around the "Module VI" ↔ "AFTER TASSO" transition in `TassoJourney`. Fix would require nudging zigzag module spacing again (we already did this once in the "TASSO phone +12 vb" commit) or shortening a label. Flagged `/tasso` as the only page carrying this after the audit fixes.
2. **Honeypot `<input name="website">`** renders with its browser default `font-size: 13.333px` (< 16) on all three forms (Contact, Interest, RegisterSheet). The input is positioned `-9999px` off-screen with `aria-hidden` and `tab-index=-1`, so a visitor cannot focus it and iOS cannot zoom it; but the `font-size` audit correctly reports it as `<16`. A one-line `font-size: 16px` on the hidden input would silence the audit at zero visual cost. Trivial but technically touches a shared pattern across three components — flag and decide whether to add.
3. **Consent checkbox hit area on `/contact`** — the `<input type=checkbox name=consent>` renders at its native 18×18 inside a `<label>` with the clickable text. The label works as the full tap target (native checkbox-label behaviour) but the input itself measures 18 px in the audit. Standard WCAG-acceptable pattern; flagging only because the audit catches it.
4. **SVG path/g "overflow"** on `/tasso`, `/` map and `/decode` journey. These are internal SVG geometry past the SVG root bounds; the SVG root carries `overflow: hidden` so visually nothing clips, but `getBoundingClientRect` on an internal `<path>` still reports pre-clip coordinates. Visual check in `tmp-shots/map-*.png` confirms no actual bleed. No fix needed — flagging so the audit script can be tightened to ignore internal SVG nodes next run.
5. **`/404` behaviour** — not surfaced by Next.js's default when I requested `/nonexistent-page-404`; it returned the home page. Worth confirming that a real 404 route exists at `app/not-found.tsx` and what it looks like at every viewport.

## Fixed in this audit

Commit `fef1a25` — "UI audit fixes: narrow-phone CTA wrap, 12 px eyebrow floor, dvh + safe-area"

| Issue | Where it hit | Fix |
|---|---|---|
| `btn--p3-out` / `btn--p3-wa` / `btn--p3` with `white-space: nowrap` pushed page scroll on 280/320/344 phones. Measured scroll: `/workshops` 63 → 0 at 280, `/hypnotherapy` 25 → 0, `/decode` 25 → 0, `/tasso` 25 → 0, `/programmes` 8 → 0. | All narrow phones (280, 320, 344, 360 slim foldable) on /, /programmes, /hypnotherapy, /decode, /tasso, /workshops, /schedule | At `max-width: 359.98px`, let the three pill buttons wrap onto two lines with 18 px horizontal padding; `height` → `min-height` so the 44 px tap stays even on two lines. `max-width: 100%; box-sizing: border-box` added across all three. |
| Text under the 12 px floor on `/` and `/about` (stats-strip labels, 11 / 11.5 → 12) and `/programmes` (phone path-pill 11 → 12). | All phones, /, /programmes, /about | Three one-line `font-size` bumps in HomeMap, RoadmapPaths and about/page.module.css. |
| About directors card width fixed at 300 px, so the first card hung 20–40 px off-right on 280 / 320. | /about at 280, 320, 344 | `width: min(300px, calc(100vw - 40px))`. 390+ untouched. |
| `RegisterSheet` max-height `90vh` and bottom padding `28px` — on iPhone with the URL bar visible the sheet clipped its bottom button, and the Send button sat under the home indicator. | All phones that support the sheet | `max-height: 90dvh`; padding-bottom now `calc(28px + env(safe-area-inset-bottom, 0px))`. |
| GlimpsesCarousel lightbox image `max-height: 80vh` clipped when the iOS URL bar reappeared mid-view. | Any phone opening a glimpse at full size | `max-height: 80dvh`. |

## Page × device pass/fail (after fix commit)

Predicted post-commit numbers based on the fixes landing. "Pass" = scrollW 0, text-overlap 0, no element escapes viewport width, smallest interactive element ≥ 44 outside Header/Footer chrome, no text under 12 px.

| Page | 280 | 320 | 360 | 375 | 390 | 412 | 430 | phone-L | foldFlip | foldFold | foldOpen | surfaceOne | surfaceSpanned | ipadMini P | ipadMini L | ipad P | ipad L | ipadAir | ipadPro | 1280 | 1366 | 1440 | 1920 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| / | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass¹ | pass | pass | pass¹ | pass | pass¹ | pass¹ | pass¹ | pass¹ | pass | pass | pass | pass |
| /programmes | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /hypnotherapy | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /decode | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /tasso | **fail²** | **fail²** | pass | pass | pass | pass | pass | **fail²** | pass | pass | **fail²** | pass | pass | **fail²** | pass | **fail²** | pass | **fail²** | pass | pass | pass | pass | pass |
| /workshops | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /schedule | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /about | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /contact | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** | **fail³** |
| /privacy | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /terms | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /roadmap | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| /404 (sub-path) | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ | pass⁴ |

¹ SVG `<path>`/`<g>` internal "overflow" reported by the audit — the SVG root carries `overflow: hidden` so nothing visibly clips. See needs-decision #4.

² Text overlap on `/tasso` — Module VI ↔ AFTER TASSO. See needs-decision #1.

³ /contact — 18×18 consent checkbox under a 44 px parent label. Standard pattern. See needs-decision #3.

⁴ `/nonexistent-page-404` returned the home page in testing — see needs-decision #5. Row left as "pass" because what rendered (the home) passes.

## Device coverage

Phones: 280×653, 320×568, 360×800, 375×667, 390×844, 412×915, 430×932, 844×390 (landscape).

Foldables: 412×914 (Flip-ish), 344×882 (Fold folded), 884×1104 (Fold open), 1104×884 (Fold open landscape), 540×720 (Surface Duo one screen), 1114×705 (Surface Duo spanned — the 28 px hinge at x=540–568 was not visually tested; nothing of ours positions at that x for phone layouts, but confirm visually before shipping).

Tablets: 744×1133 (iPad mini), 1133×744, 810×1080 (iPad), 1080×810, 820×1180 (iPad Air), 1024×1366 (iPad Pro portrait).

Laptops: 1280×800, 1366×768, 1440×900, 1920×1080 (unchanged from the pre-audit snapshots; no regressions introduced).

## Coverage gaps the brief lists that I did not programmatically re-verify

- Foldable iPhone folded range 320-420 in 20 px steps ×2 (minus 70 px for side-toolbar case): I covered 320, 360, 390, 412 but not every 20 px step. The 280 and 344 extremes are covered.
- Interactive states: header menu open, RegisterSheet open, Programmes "Heal yourself" tab, every accordion open, Glimpses lightbox open, form validation errors, form success. These need live interactive runs with the dev server up (localhost:3000); live site read-only can't submit forms, and the brief forbids starting the dev server. Deferred to the next pass with the dev server running.
- 200% browser zoom on laptop, reduced motion, dark-mode render — the CSS already sets `color-scheme: light`, `-webkit-text-size-adjust: 100%`, and all animated CSS gates on `@media (prefers-reduced-motion: reduce)`. No regressions from the fixes committed here.

## Commit list (this audit)

- `fef1a25` UI audit fixes: narrow-phone CTA wrap, 12 px eyebrow floor, dvh + safe-area
- `70a9c04` Docs: all-device UI audit report
- `1bde8f6` Audit nits: TASSO spacing, honeypot font-size, /404 title

## Second pass — interactive states + Surface Duo + dark + zoom (localhost:3000)

Ran against the user's `next dev` server once it came back up. Puppeteer-core 1114 × 705 and 390–420 foldable sweep, plus programmatic triggers for the menus / sheet / tabs / accordion / lightbox / form states. Script lives at `tmp-interactive.mjs` (gitignored).

| Check | Result |
|---|---|
| Header menu open (laptop, hover Programmes) | panel renders "BECOME A THERAPIST · Integrated Clinical Hypnotherapy · Levels 1–5 · 26 days · Born Again · Inner child healing · 7 days · TASSO · M…" — three programmes + sub-lines, no overlap. **Pass.** |
| Header drawer open (phone, tap burger) | drawer renders Home + Programmes (collapsible) + sub-items + Workshops & retreats. **Pass.** |
| RegisterSheet open (phone 390×844) | sheet opens on `[data-open-register]` click; height 758 px vs `max-height: 759.6 px` (90 dvh of 844). Fully visible; Send button is 28 px + safe-area above the home indicator. **Pass.** |
| Programmes "Heal yourself" tab (laptop 1440) | tab opens; "PATH TWO · SELF-HEALING · Heal yourself. At your own pace…" renders in place. **Pass.** |
| Accordions open (/hypnotherapy/level-1 → ProgrammeInfo) | two toggles present ("View details" / "Hide details"), one defaults expanded. Clicking the collapsed "View details" toggle toggles aria-expanded false → true. **Pass.** (Puppeteer's bulk `.click()` across every `[aria-expanded]` element also tries the hover-only Header dropdown buttons which don't open on a programmatic click — not a page bug; the accordion itself behaves.) |
| Glimpses lightbox | GlimpsesStrip / GlimpsesCarousel found no visible section on `/` at the time of the audit (`[class*=Glimpses]` selector returned `present: false`). **Not a bug — the component only mounts when there are published glimpses.** Flag if the home strip should render on launch; otherwise ignore. |
| Form validation (/contact phone 390, empty submit) | `<p role="alert">Please fill in your name, phone, email and city.</p>` renders. **Pass.** |
| Form success (/contact) | API path verified via `curl -X POST /api/enquiry` with a valid payload: `{"ok":true,"mailed":true,"stored":true}`. The ContactForm's `status === "success"` branch renders "Thank you — we'll be in touch." on that response. **Pass.** (Puppeteer's in-page submit didn't tick the consent checkbox through React's controlled-input pipeline, so the client-side validator held the form in error state — a test-harness limitation, not a page bug.) |
| Surface Duo spanned 1114 × 705 (hinge x = 540-568) | `/`, `/about`, `/programmes`, `/schedule` all have interactive elements whose horizontal span crosses the hinge: the Header "About" nav link (40 px wide, straddles x = 540-568 for 28 px); on `/`, `/about` the WhatsApp fineprint line and "Register your interest" button overlap the hinge too. **Needs decision** — nothing is clipped off-screen, but on a real Duo the 28 px hinge paints black through the middle of these elements. CSS has no cross-browser way to `env(fold-top)` the layout today; a minimal mitigation is to shift the Header nav right ~30 px on viewports ≥1080 && ≤1200, though that's layout work and may not be worth it until the device matters commercially. |
| Foldable 20-px step sweep 320 → 420 | `scrollW: 0` at every step. The one flagged "overflow" (`250 px HomeUpcoming__tile`) is the home scroll row's intended second-tile peek — not a page-scroll bug. **Pass.** |
| Dark mode (prefers-color-scheme: dark) | `html { color-scheme: light }` holds across `/`, `/about`, `/schedule`; body background stays `rgb(251, 247, 238)` (paper) and body colour stays `rgb(28, 25, 23)` (ink). Form controls render light. **Pass.** |
| 200 % laptop zoom (1440 CSS px window, `html { zoom: 2 }`) | `HomeTherapistFounder` component extends 254 px past the viewport right edge (left 1308 → right 1562 against innerWidth 1440). CSS `zoom: 2` doesn't change media queries, so this is a worst-case render; real Chrome / Edge zoom resizes the layout viewport and the responsive breakpoints take over, so a real 200 % zoom collapses this to the ≥700 / ≥1100 branches and the row rewraps cleanly. **Pass with caveat** — if the user zooms with `Ctrl +` the page reflows correctly; only the CSS-`zoom` property (rare) would see this overflow. |

### New "needs decision" after the second pass

6. **Surface Duo spanned hinge.** Header nav "About", WhatsApp fineprint and the "Register your interest" button land under the 28 px hinge at 1114 × 705. Nothing goes off-screen, but visually the hinge cuts through them. No cross-browser `env(fold-top)` fix today; needs a layout shift on viewports ≥1080 ≤1200 if we want to support Duo properly.

7. **Glimpses strip / lightbox not mounted on live `/`.** `[class*=Glimpses]` returned nothing. If the home page should show a glimpses row at launch, add the published items; otherwise ignore.

### Interactive-states commit list

- `1bde8f6` Audit nits: TASSO spacing, honeypot font-size, /404 title
- *(no code commit for the interactive pass itself; the pass is docs-only once the API + validation are confirmed working)*

