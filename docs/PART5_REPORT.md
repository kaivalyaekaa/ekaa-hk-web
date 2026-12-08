# Part 5 — report

Kaivalya's 2026-12-08 review. `docs/BUILD_BRIEF_PART5.md` is the brief;
this is what landed, what didn't, and why.

## What shipped

| § | Topic | Commit |
|---|---|---|
| 0 | SessionsBlock container + tighter laptop table | `129d9a9` |
| 1 | Home — eyebrow, circles, India origin, founder hierarchy | `d170b46` |
| 1 (fix) | HomeStarts broken-image fix + real India centroid + label halo | `a2bc37c` |
| 1.3 | Home circles 3+2 centred, 240px discs on laptop | `ac66472` |
| 2 | Hypnotherapy — breadcrumbs off, air before forms | `04f67fe` |
| 3 | Born Again — facts row, curriculum balance, phone helper | `6bf4e44` |
| 4 | TASSO — "After TASSO" reads with the journey | `68a18f2` |
| 5 | DECODE — free masterclasses reframe, Masterclass block deleted | `735fbc8` |
| 6.5 | Affiliation logos 4-7 resized | `b760725` |
| 7 (plan) | Workshops — two directions proposed | `924eed9` |
| 7 (build) | Workshops Shelf (Direction A) | `d7615ab` |
| 8 | Roadmap route — "Roadmap" → /programmes, /roadmap → "Certification path" | `69554f4` |

§6.1 (hero titles 30% smaller), §6.2 (HomeUpcoming removed), §6.3 (Contact
page unboxed), §6.4 (WhatsApp stays off) landed before this brief in
`1c86d3e`, `6a7613b`, `2604af0` and `d616f40`.

## §7 Workshops Shelf — verification at 390

Direction A built per Kaivalya's pick. Phone gesture verified via
headless Chrome at 390×844:

- `touch-action: pan-x` ✅ — vertical page scrolls pass through the rail.
- `scroll-snap-type: x` ✅ — momentum snap without hijack.
- `overflow-y: hidden` ✅ — rail height 314px (finite), page scrolls
  past it.
- Vertical `window.scrollBy(0, 400)` on /workshops moves page 0→400
  even while rail has 2634px of horizontal overflow. ✅
- 10 tiles rendered, zero broken-image icons on first paint.

Laptop (1440): rail 3780px wide vs 1440px viewport, nav arrows appear,
disable at each end.

The coloured disc is the finished design — radial gradient in the
workshop's palette, dashed gold inset ring, paper grain, gold
ornament, format eyebrow, name in Lora. A delivered `mandala-{slug}.png`
drops in behind the text at ~0.34 opacity; the disc itself does not
change. The nine workshops without artwork look deliberate today.

## What's waiting

**Workshop mandalas** — `DESIGN_ASSETS.md` lists the ten 600×600
transparent PNG mandalas by filename. Elemental Currents is unpublished
so its mandala can wait; the other nine are the second-priority asset
run.

**`start-*.png` marks** — five transparent PNGs for the Home circles.
Now the top-priority asset run in `DESIGN_ASSETS.md`. The rings are
visible-but-empty until each one lands; setting `mark` on the matching
intent in `content/homeIntents.ts` turns the circle on.

## Open questions logged

`docs/PART5_QUESTIONS.md` — two remain:

1. Hypnotherapy level list on laptop — background panel or not? Picked
   no background; one rule flip if that's wrong.
2. The renamed /roadmap page label — picked "Certification path" over
   "Becoming a therapist". Trivial to swap.

§1.3 (4 vs 5 intents on Home) is resolved: 5 intents, 3+2 centred on
laptop, confirmed by Kaivalya.

## Verification

- `npm run typecheck && npm run build` — clean after every commit.
- Headless Chrome DOM check on `/`: zero images with `naturalWidth === 0`
  after full scroll; zero `start-*` img elements in the DOM (since the
  five slots stay unset until the designer delivers them).
- Headless Chrome DOM check on `/workshops` at 390: zero broken images,
  rail geometry + gesture confirmed.
- `tools/site-screenshots.mjs` re-run after Part 5 — 176 shots across
  the four widths (390, 834, 1440, 1920) in `screenshots/full/`. All 44
  routes returned 200.

## Known deltas from the live site

- `/decode/masterclass` still exists as a detail URL (the programme is
  still in `content/programmes.ts`), but is no longer surfaced from the
  /decode landing per §5.3. Kaivalya can unpublish that programme by
  flipping its `published` flag if the detail page should also go.
- `siteSettings.pages.roadmap.href` now resolves to `/programmes`, not
  `/roadmap`. The actual /roadmap page still renders — it's in the
  menu under "Certification path" (new key: `certificationPath`).
- `/workshops` now renders a horizontal shelf, not a grid. Old
  `components/WorkshopsGrid/` is deleted; its `TypographicTile` +
  `ImageTile` variants with it.
- Affiliation PNGs 4-7 are now 309×400 (down from 1100×1425). About
  page ships ~150KB of logos instead of 5MB.

## Not run

- WhatsApp regression — still off by Kaivalya's call (§6.4). Nothing
  points at a live HK number.
- /roadmap → /programmes redirect — brief says set up only if Kaivalya
  asks, so not wired.
