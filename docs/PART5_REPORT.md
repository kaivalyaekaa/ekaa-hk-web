# Part 5 — report

Kaivalya's 2026-12-08 review. `docs/BUILD_BRIEF_PART5.md` is the brief;
this is what landed, what didn't, and why.

## What shipped

| § | Topic | Commit |
|---|---|---|
| 0 | SessionsBlock container + tighter laptop table | `129d9a9` |
| 1 | Home — eyebrow, circles, India origin, founder hierarchy | `d170b46` |
| 1 (fix) | HomeStarts broken-image fix + real India centroid + label halo | `a2bc37c` |
| 2 | Hypnotherapy — breadcrumbs off, air before forms | `04f67fe` |
| 3 | Born Again — facts row, curriculum balance, phone helper | `6bf4e44` |
| 4 | TASSO — "After TASSO" reads with the journey | `68a18f2` |
| 5 | DECODE — free masterclasses reframe, Masterclass block deleted | `735fbc8` |
| 6.5 | Affiliation logos 4-7 resized | `b760725` |
| 7 | Workshops — two directions proposed (see below) | `924eed9` |
| 8 | Roadmap route — "Roadmap" → /programmes, /roadmap → "Certification path" | `69554f4` |

§6.1 (hero titles 30% smaller), §6.2 (HomeUpcoming removed), §6.3 (Contact
page unboxed), §6.4 (WhatsApp stays off) landed before this brief in
`1c86d3e`, `6a7613b`, `2604af0` and `d616f40`.

## What's waiting

**§7 — Workshops redesign.** Not built. `docs/PART5_WORKSHOPS.md` has two
directions (Shelf of mandalas / Journey of thresholds). My pick is the
shelf; waiting on Kaivalya's call before touching the page. `/workshops`
stays as it is today.

**DESIGN_ASSETS.md** has the full outstanding image list for the graphic
designer. On Home, five `start-{slug}.png` slots and the HEAL / INSIGHT /
Glimpses images are the biggest gaps. The slots are wired — when a file
lands at the given name + path and the matching intent carries the
`mark` field, the circle fills in with no code change.

## Open questions logged

`docs/PART5_QUESTIONS.md` — three:

1. "Where would you like to start?" grid: 4 or 5 intents? Picked 5 (the
   content has five); if it should be four, the quickest cut is Family
   Constellation (still reachable via /workshops).
2. Hypnotherapy level list on laptop — background panel or not? Picked
   no background; one rule flip if that's wrong.
3. The renamed /roadmap page label — picked "Certification path" over
   "Becoming a therapist". Trivial to swap.

## Verification

- `npm run typecheck && npm run build` — clean after every commit.
- Headless Chrome DOM check on `/`: zero images with `naturalWidth === 0`
  after full scroll; zero `start-*` img elements in the DOM (since the
  five slots stay unset until the designer delivers them).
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
- Affiliation PNGs 4-7 are now 309×400 (down from 1100×1425). About
  page ships ~150KB of logos instead of 5MB.

## Not run

- WhatsApp regression — still off by Kaivalya's call (§6.4). Nothing
  points at a live HK number.
- /roadmap → /programmes redirect — brief says set up only if Kaivalya
  asks, so not wired.
