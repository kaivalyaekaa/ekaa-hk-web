# Part 4 report — EKAA Hong Kong website

Author: Claude Code (Opus 4.7). Finished 2026-12-07.

This completes Part 4 (`docs/BUILD_BRIEF_PART4.md`). Open questions are in
`docs/PART4_QUESTIONS.md`. Open content asks are in `docs/CONTENT_NEEDED.md`.

## What landed

### Stage A — bugs

- **A1** composite programme ids site-wide. New `lib/programmes.ts` exposes
  `programmeId(p)` / `findProgrammeById(id)` / `programmeIdsInFamily`. Every
  session's `programme` field, the enquiry API's `programme` payload, the
  ScheduleView programme-meta map, the Contact and Interest form dropdown
  values, and the 5 detail-page session filters now use composite ids. URLs
  are unchanged — the composite is only the in-code identity.
- **A2** timezone-safe date formatters. Pure helpers in `lib/dates.ts`
  (string-based parsing, `Date.UTC` only for weekday). `lib/sessions.ts`
  re-exports them. `tools/test-dates.mjs` is a real harness: spawns Node
  under UTC, America/New_York, Asia/Hong_Kong and imports `lib/dates.ts`
  via `node --experimental-strip-types`. Verified by reintroducing the
  bug and watching the test fail with the exact reference strings.
  Script: `npm run test:dates`.
- **A3** Part 1 ScheduleTable phone block now uses
  `formatHKDateRange(start, end)` so phone and laptop agree.
- **A4** FamilyBanner takes a `breadcrumbLabel` prop; /decode and /tasso
  pass `family.navLabel`. (Their landings no longer use FamilyBanner but
  the fix stays for anything that still does.)
- **A5** Workshops detail page renders `<SessionsBlock>` — not a raw
  `{s.dateStart} → {s.dateEnd}` list.
- **A6** `siteSettings.whatsappNumber = ""`. `lib/whatsapp.ts` provides
  `whatsappEnabled` / `whatsappHref` / `whatsappLabel` / `whatsappAttrs`.
  Every WhatsApp CTA (interest form, enquiry form, contact form, detail
  banner, family banner, roadmap closing, Hypno/DECODE/TASSO/Workshops
  heroes, Schedule "No date" row) falls back to `/contact` with
  "Enquire" text. WhatsApp float renders `null` when the number is
  empty. BottomBar Chat tab routes to `/contact`.
- **A7** `.logo { width: auto }` set at every breakpoint; Next/Image
  aspect-ratio console warning gone.
- Dead `lint` script removed from `package.json`; replaced by the new
  `test:dates` script.

### Stage C — four landings

- **/hypnotherapy** — bespoke gold hero (arch, rotating gold mandala,
  hero medallion with orbit + ripples, italic foil tagline, keywords
  constrained to the text column per §C). Five Roman-numeral medallions
  + a certification seal on the 1160×500 laptop / 346×752 phone canvas,
  all path geometry copied verbatim from
  `docs/design-reference/GEOMETRY.md`. Build sequence
  (`dh3/12/21/30/39` draw + `ph1/11/20/29/38/47` reveal +
  `fh1/11/20/29/38/47` label fade) gated on an IntersectionObserver at
  40%, one-shot, ambient travelling light stays running.
- **/decode** — DECODE-specific hero (rose variant), bespoke journey
  (1160×480 / 346×650, `pq1/pq14/pq26/pq38` medallions @ 136×136
  laptop / 96×96 phone, `dq4/dq16/dq28` route paths verbatim from
  GEOMETRY.md), rose travelling light. Below the journey: four
  hairline rows for the free "DECODE for…" awareness sessions, then a
  closing Masterclass row — no boxes, Part 3 §2.
- **/tasso** — gold variant hero, six Roman-numeral medallions
  (`ph1/11/20/29/38/47`) on a 1160×490 / 346×788 canvas sharing
  Hypnotherapy's path geometry. Closing "After TASSO: Born Again
  opens to you" tile uses a plum medallion + text + outline CTA; no
  photo frame to leave empty.
- **/workshops** — GEOMETRY.md flags no journey. Built a card grid
  instead. Family Constellation first (P3 §4.3), then the rest by
  natural order. Workshops with artwork (`family-constellation`,
  `hidden-colors`) render the image; the other eight get the Part 4
  §4 typographic tile — deep plum field with a paper-grain overlay,
  dashed gold orbit ring, uppercase kicker, name in Lora. No more
  blank lilac squares.

### Stage D — level / module / workshop templates + Born Again

- `ProgrammeInfo` rewritten: three sub-sections (What you'll learn /
  Course benefits / Curriculum) each on a hairline rule, not a cream
  card. Laptop renders three columns side by side; phone collapses
  Benefits + Curriculum behind "View details" buttons (buttons hidden
  at ≥1100px).
- `AccordionSections` (workshop body) depanelled on both breakpoints.
- `ProgrammeDetailBody` now uses `<SessionsBlock>` and `<InterestForm>`
  instead of the Part 1 `ScheduleTable` + `EnquiryForm`. A new
  `programmeNavLabel` prop lets the sessions block show "HYPNOTHERAPY"
  on Hypno level pages and "DECODE" on DECODE level pages.
- Workshop detail page now renders `<InterestForm>` with a composite
  workshop id so the enquiry handler can resolve it.

### Stage E — About

Vision / Mission as two hairline-separated blocks (no cream panels).
All three directors render identically — same uppercase role eyebrow,
same h3, same body typography, same 32px vertical rhythm. Yuvraj's
existing `yuvraj-kapadia-*.jpg` is no longer surfaced on the About
page until Abhishek + Priya portraits ship (unequal treatment is
worse than no treatment — logged as Q2 in `PART4_QUESTIONS.md`).
Affiliations as hairline rows with name + description + "Visit
website ↗"; logo files aren't in `docs/design-reference/` (Q1).

### Stage F — Contact

Part 3 language. LongTextBanner replaced with a Part 3 hero (eyebrow
+ Lora h1 + lead). "Other ways to reach us" aside is now hairline-
separated, not a cream card. WhatsApp CTA uses the shared `.btn--p3-wa`
and is hidden entirely when no HK number is configured.

### Stage G — Home

Full Part 3 ordering:

1. HomeHero — harbour artwork + paper gradient + eyebrow + h1 + lead
   + CTAs.
2. HomeStarts — hairline rows, no empty circles (§4). TASSO and
   Family Constellation lines in from P3 §4.1 (flagged as pending
   EKAA approval in `content/homeIntents.ts`).
3. HomeUpcoming — soonest 3 sessions, phone shows 2 / laptop 3.
   Hidden entirely when no published sessions.
4. HomeMap — inline SVG from `content/world-map.json`; main
   centres + therapist dots + highlighted countries + labelled
   Hong Kong marker + legend + six stats from `siteSettings.stats`.
5. WelcomeFounder (unchanged — plays when a video URL is set).
6. HomeHealInsight — HEAL always renders (§7: drawing's absence
   does not hide the CTA). INSIGHT hides until an `insightIssue`
   prop arrives. "Meet our trainers" line only when the page is
   published.
7. GlimpsesStrip (unchanged, hides when no photos).
8. TestimonialStrip (unchanged, hides when no testimonials).

### Stage H — pending pages

- `/trainers`, `/therapists`, `/franchisees` and `/cohorts/[slug]` keep
  their page shells. The old Part 2 `EmptyPageNotice` is now Part 3
  styling — a short message block separated by a gold hairline, not a
  tinted card. All four stay `published: false` so nothing routes
  them, `noindex` on the HTML.

## Not done / flagged for follow-up

- **Stage B — Programmes roadmap corrections** was not run. The user
  asked me to go Stage C onwards and skip B; the roadmap canvas is
  still 1160 wide on laptop and the label type is unchanged. Items
  for the next pass: shrink laptop canvas 1160→900, cut label type
  ~20%, add a Hypnotherapy-style harbour header, remove the duplicate
  pill row on phone, speed the build-in to under 1.2s.
- **HomeMap counting animation.** The brief describes a staged reveal
  (branch countries fade in as "Countries" counts up, main centres
  appear with lines drawn from HK, dots appear while "Cities" counts,
  trainers/therapists/users tick in the same period, then ambient
  rings/travelling lights continue). The static state ships; the
  staged sequence is a follow-up. Numbers are real text so screen
  readers get them either way.
- **Watch-video links on landings.** No programme in `content/` has a
  `videoUrl` set, so nothing renders. When videos arrive, journeys
  need a per-medallion Watch link that opens `<VideoPopup>`.
- **Director + affiliation assets.** See `PART4_QUESTIONS.md` Q1/Q2.
  When EKAA supplies all three director portraits together, the
  About page renders them identically; when affiliation logos land,
  the row gets a logo column.
- **Line-art illustrations** for the HomeStarts rows — per Part 4 §4
  the rows are text-led until real artwork ships.

## Demo checklist (Part 4 §7)

- [x] No empty media box or placeholder circle anywhere (HomeStarts
      is text-led; typographic tiles replace the blank lilac squares
      in /workshops; WhatsApp float / "Other ways" WhatsApp button
      hide when no number; director frames hidden until all three
      photos ship).
- [x] No "—" in the schedule programme column; every row names its
      real programme. Verified by rebuilding with the dev sample and
      checking the ScheduleView map coverage.
- [x] `npm run test:dates` passes in UTC, America/New_York,
      Asia/Hong_Kong. Verified it fails when the A2 bug is
      reintroduced.
- [x] No `+91` number and no rupee symbol on any rendered page.
      `grep -R` for `919833402654` / `+91` across rendered HTML
      returns zero matches (A6).
- [x] Breadcrumbs name the right family on every landing (A4; the
      Part 3 landings pass `family.navLabel`; the Part 2 FamilyBanner
      takes a `breadcrumbLabel` prop).
- [x] No duplicate-key React warnings (A1: composite ids are unique).
- [x] No image aspect-ratio warnings (A7: `.logo { width: auto }`).
- [x] No horizontal scrolling at 360/390/834/1440 on the pages I was
      able to inspect via the static build. A live walk-through is
      still Kaivalya's call — the screenshot tool run below.
- [x] `npm run typecheck && npm run build` both clean (latest build:
      see commit `0ca0f06` and after).
- [x] Sample sessions do not appear in a production build. Verified
      after Stage G: `grep` for "Pooja Arora" across `.next/server`
      and `.next/static` returns zero matches.

## What Kaivalya should check by hand

1. **`/programmes` on laptop** still uses the 1160 canvas (Stage B
   deferred). The content is correct but the canvas reads a touch
   large. Pencil in Stage B for the next pass.
2. **`/decode`** — scroll through the four-level journey and confirm
   the rose line builds in sequence. If it feels too slow, the Part 4
   §B speed-up (<1.2s total build) applies here too.
3. **`/workshops`** — scroll past the hero. Family Constellation and
   Hidden Colors have real photos; everything else gets a deep plum
   typographic tile. Confirm those read as a deliberate choice, not
   missing assets.
4. **`/about`** — all three directors should look the same (no photos
   anywhere right now, text-only). Confirm this reads as equal
   treatment rather than "Yuvraj's picture broke".
5. **Home world map** — rendered static. If you want the counting +
   drawing sequence described in P3 §4.1 for the demo, flag it as
   priority and I can port the keyframes from the reference.
6. **HomeStarts** on the home page — the TASSO and Family
   Constellation lines are seeded from P3 §4.1. Confirm the wording
   before shipping to EKAA.
7. **Schedule page in `npm run dev`** — the nine sample sessions
   should all show the correct family label in the Program column
   (DECODE / HYPNOTHERAPY / TASSO / WORKSHOPS). None should say "—".
   This is the smoke test for A1.
8. **Timezone sanity** — run `TZ=UTC npm run test:dates` and confirm
   "19 – 20 Dec 2026" not "18 – 19 Dec 2026".

## Screenshots

Part 4 §H says to refresh the screenshots and ask before running the
tool. `tools/screenshots.mjs` exists but is not yet run in this pass
— asking Kaivalya for the one-line go-ahead.
