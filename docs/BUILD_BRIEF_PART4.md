# EKAA Hong Kong — Build brief, Part 4 (finish the site, demo-ready)

Written by Kaivalya's design assistant after a full visual review of every page
at phone (390), tablet (834) and laptop (1440) on the running dev server.

## 0. Why this part exists

Kaivalya is presenting this site to the EKAA team as a proposal. That changes
the bar: **every page must look finished at a demo.** A visitor clicking around
on a laptop and a phone must not meet an empty circle, a blank video box, a
placeholder tile, a wrong date or an Indian phone number.

This brief completes Part 3 and fixes what the review found. Part 3
(`docs/BUILD_BRIEF_PART3.md`) stays in force — section numbers below that say
"P3 §x" refer to it. Its stages 1 to 4 are already committed.

## 1. Standing rules (unchanged, do not break any of these)

- Never modify `../ekaa-hongkong`. That is the live site.
- Never start, restart or stop the dev server. Kaivalya runs `npm run dev`.
- Never `git push`.
- Never run `rm -rf` outside this project, and only with approval.
- Never invent content: no made-up text, numbers, testimonials, fees, dates,
  trainers or health claims. Missing content stays hidden (see §4).
- Never carry over INR prices, Indian addresses, +91 numbers, or India's
  session, trainer, therapist or franchisee lists.
- `data/enquiries.json` holds visitor personal data. Never commit it, never
  serve it.
- Use `logo.png`, never the SVG logos.

### 1.1 On copying from ekaaindia.com

Kaivalya has asked whether content can be copied from ekaaindia.com. The line is:

- **May be reused:** programme and workshop descriptions, About text, vision and
  mission, affiliation names and logos, the HEAL and INSIGHT concepts.
- **May NOT be reused:** the therapist directory, the trainer list, the
  franchisee list, the schedule, any fee in rupees, any +91 number, any Indian
  address. Those describe India. Putting them on a Hong Kong page tells a
  visitor they can book those people in Hong Kong, which is not true.

If a page needs content from the second list, it stays unpublished (§6).

## 2. How to work

Work straight through, stage by stage, **without stopping to ask between
stages.** Commit after each stage. After each stage run
`npm run typecheck && npm run build` and fix what they report. (`npm run lint`
is dead in Next 16 — remove or repoint that script in `package.json` as part of
Stage A.)

Stop only if one of these is true:

- A standing rule in §1 would have to be broken.
- A decision is needed that is genuinely Kaivalya's and has no honest default.
  In that case **do not block**: append the question to
  `docs/PART4_QUESTIONS.md`, pick the most conservative option, note which you
  picked, and carry on with everything else.

Do not ask for approval to continue to the next stage. Do not summarise and
wait. Keep going until Stage H is done.

## 3. Stage A — Bugs (do this first, it is independent of all design work)

Each of these was reproduced on the running dev server. Locations are exact.

### A1. Programme slugs are not unique — wrong programme shown (2 bugs, 1 cause)

`content/programmes.ts` reuses slugs across families: `level-1` exists at line
26 (`family: "hypnotherapy"`) and again at line 443 (`family: "decode"`), and
likewise `level-2`, `level-3`, `level-4`.

Consequences found:

- `components/ScheduleView/ScheduleView.tsx` builds a `Map<slug, meta>`
  (around line 170). The second `level-1` overwrites the first, so the
  Hypnotherapy row **"Level 1: Basic Course" is labelled DECODE.**
- `content/sessions.sample.ts` uses three naming conventions at once:
  `level-1` and `level-2` (meaning Hypnotherapy), `decode-level-1` and
  `decode-level-2`, and `family-constellation`. The last three match nothing in
  `programmes.ts`, so those rows fall back to the "—" placeholder.
  **5 of the 9 schedule rows show the wrong programme.**
- `components/ContactForm/ContactForm.tsx:69` sets `value: p.slug`, so a DECODE
  Level 2 enquiry and a Hypnotherapy Level 2 enquiry arrive with the same value
  and cannot be told apart.
- React logs "two children with the same key" for `level-1` … `level-4`.

**Fix:** give every programme a unique identity, `"<family>/<slug>"`
(`hypnotherapy/level-1`, `decode/level-1`). Add it as a derived helper in
`lib/` rather than editing every object by hand. Use it as the lookup key, the
React key, the `Session.programme` value and the contact-form option value.
Update `content/sessions.sample.ts` to the new form. URLs must not change —
`/hypnotherapy/level-1` and `/decode/level-1` stay as they are.

After the fix the schedule must show: Decode The Child → DECODE; Level 1: Basic
Course → HYPNOTHERAPY; Level 1: Decode Your Mind → DECODE; Decode for
Executives → DECODE; Module 1 → TASSO; Family Constellation → WORKSHOPS;
Level 2: Decode Your Behaviour → DECODE; Level 2: Behavioral Resolutions →
HYPNOTHERAPY; DECODE Masterclass → DECODE. No "—" rows.

### A2. Every date range is one day early (serious)

`lib/sessions.ts`, `formatHKDateShortRange` (around line 78):

```js
const a = new Date(`${start}T00:00:00+08:00`);   // correct: HK midnight
const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
return `${a.getDate()} – ${b.getDate()} ${month} ${year}`;   // WRONG
```

`getDate()`, `getMonth()` and `getFullYear()` read the **viewer's** timezone.
Hong Kong midnight is 16:00 UTC the day before, so for any viewer at or west of
UTC the day number comes out one lower. The sample session dated 19–20 Dec 2026
renders as **"18 – 19 Dec 2026"** on the schedule and on the Level 1 page.

**Fix:** never mix `timeZone`-aware formatting with local-time getters. Derive
the day, month and year parts from `Intl.DateTimeFormat(..., { timeZone:
"Asia/Hong_Kong" }).formatToParts()`, or compare the formatted strings. Audit
the whole of `lib/sessions.ts` for the same mistake — `sessionEarliestDate`,
`sessionLatestDate` and the longer range formatter use the same pattern.

Add a test or a short script that asserts `formatHKDateShortRange("2026-12-19",
"2026-12-20")` returns "19 – 20 Dec 2026" when the process timezone is UTC,
America/New_York and Asia/Hong_Kong. Do not call this fixed until it passes in
all three.

### A3. Phone and laptop disagree on dates

On `/hypnotherapy/level-1` the laptop table shows a range, the phone block shows
only the start date ("Sat, 19 Dec 2026"). Same session, two formatters. Make the
phone block use the same range formatter as the table.

### A4. Wrong breadcrumb on DECODE and TASSO

`components/FamilyBanner/FamilyBanner.tsx:53` hard-codes `<span>Hypnotherapy</span>`.
So `/decode` and `/tasso` both read "HOME · HYPNOTHERAPY". Drive it from the
family being rendered.

### A5. Raw date string on workshop pages

`app/workshops/[slug]/page.tsx:98` prints `{s.dateStart} → {s.dateEnd}`, which
renders as "2027-01-30 → 2027-01-31". Use the shared sessions block (P3 §5) so
workshop pages format dates the same way every other page does.

### A6. Indian WhatsApp number on a Hong Kong site

`content/siteSettings.ts:11` is `whatsappNumber: "919833402654"`. EKAA has not
supplied the Hong Kong number yet.

**Fix:** make `whatsappNumber` allowed to be empty, and set it empty. When it is
empty, every WhatsApp button and the floating WhatsApp bubble must fall back to
`/contact` and read "Enquire" rather than "WhatsApp us". When the real number
arrives it is a one-line change. Do not ship India's number.

### A7. Logo warning

`/assets/media/logo.png` is rendered with only one of width/height set. Add the
matching `style={{ width: "auto" }}` or `height: "auto"` so the console is clean
for the demo.

## 4. The empty-slot rule (this is what makes it look premium)

The review found the single biggest reason the site reads as unfinished: the
layout reserves space for images that do not exist, so the visitor sees grey and
lilac holes.

**New rule, applies site-wide: never render an empty media container.** If there
is no image or video for a slot, the slot is not drawn at all and the layout
reflows around it. Specifically:

- **Home, "Where would you like to start?"** — five large empty circles today.
  No artwork means no circle. Make the card text-led and full width.
  Also: the TASSO and Family Constellation cards have no sentence, only a label.
  Either give them the one-line copy from P3 §4.1 or drop them from the row; do
  not ship a card with a label and nothing else.
- **Hypnotherapy, DECODE, TASSO level lists** — four of five levels show a blank
  box with a play button. On phone, Level 4 and "For Yoga Practitioners" show a
  floating play button with no box at all. No video means no box and no play
  button; the text takes the full column width.
- **Workshops grid** — 9 of 11 tiles are blank lilac squares with the name
  floating in them. Replace the no-artwork state with a properly designed
  typographic tile in the Part 3 language (deep field, name set in the serif,
  kicker above) so it reads as a deliberate choice rather than a missing image.
  Family Constellation and Hidden Colors keep their artwork.
- **About** — only Yuvraj Kapadia has a portrait. No photo means no portrait
  frame and no initials circle; the name and text stand alone. See §5.3.
- **Affiliations** — the logos exist in `docs/design-reference/`; use them.

## 5. Stages B to H — the remaining build

Follow P3 §4 for each page. The corrections below come from the review and take
precedence where they differ.

### Stage B — Programmes roadmap corrections

The roadmap is built and the geometry matches the reference exactly. Three
changes:

1. **It is too large on laptop.** Shrink both laptop canvases from 1160 to
   **900** max-width and set `margin-top: 30px` (currently 56px). Do not touch
   any `abs()` call in the TSX — the viewBox denominators stay 1160/520 and
   1160/430, so the whole composition scales together. Medallions become roughly
   124/124/90.
   Positions scale but the label type is fixed px, so cut it about 20% at
   laptop only, leaving the `.canvasP1Phone` / `.canvasP2Phone` overrides alone:
   `.labelKicker` 17→14, `.labelTitle` 26→21, `.labelTitleSmall` 22→18,
   `.labelTitleBig` the same ~20%, `.labelSub` 15.5→13.5, `.labelLink` 15→13.5,
   `.kindPill` 12.5→11, `.orSep` 24→19. Check the 320px label blocks (now ~248px)
   still wrap sensibly; if a string wraps badly, say so rather than widening them.
2. **The page header is a plain text block with empty space beside it.** Give it
   the same treatment as the Hypnotherapy landing header: heading and write-up
   on the left, Hong Kong artwork on the right, same design language. Reuse the
   existing banner component rather than writing a new one.
3. **Two duplicate button rows.** On phone and tablet the "Become a therapist /
   Heal yourself" pills appear twice, once as jump links and once as the tab
   switcher, stacked directly on top of each other. Keep one.
4. **The build animation is too slow.** Elements fade in over roughly 3 to 5
   seconds, so a visitor arriving at the section sees a blank area first. Bring
   the whole sequence under 1.2s, and if the section is already in view on first
   paint, show the finished state immediately. Keep the ambient motion
   (travelling lights, ripples, mandala, orbit rings) as it is.

### Stage C — The four landings

`/hypnotherapy`, `/decode`, `/tasso`, `/workshops` per P3 §4.3. Review notes:

- The Hypnotherapy header is the strongest thing on the site; make it the
  pattern for the other three.
- On the Hypnotherapy laptop header the small keyword line ("Hypnotherapy course
  in Hong Kong · Clinical hypnotherapy training · …") runs across the harbour
  artwork and becomes unreadable. Keep it inside the text column.
- `/workshops`, `/about` and `/roadmap` headers are too short on laptop, so the
  skyline is cropped to building tops. Match the Hypnotherapy header height.
- Apply the empty-slot rule from §4.

### Stage D — Level, module and workshop templates, and Born Again

P3 §4.4 and §4.5. These 34 pages are structurally fine but box-heavy: beige
rounded panels for "What you'll learn", "Course benefits", "Curriculum", and for
every accordion. Part 3 §2 calls for hairlines and open space instead of nested
panels. Carry that through.

### Stage E — About

P3 §4.7, plus a point Kaivalya has made twice and which is still not done:

**All three directors are equal.** Same portrait size, same heading level, same
layout, same spacing. Today Yuvraj Kapadia has a photo and a larger treatment
while Abhishek Kapadia and Priya KP are text only. If photos for the other two
are not in `docs/design-reference/`, then no director gets a portrait frame —
equal treatment with no photos is correct; unequal treatment is not.

The page is also a wall of text at every width. Give it the Part 3 structure.
Use the affiliation logos.

### Stage F — Contact

P3 §4.8. The form works; it needs the Part 3 language and the A1 dropdown fix.

### Stage G — Home

P3 §4.1. This is the most important page for the demo and is still the Part 1
build. Today it is: harbour hero, five empty circles, the numbers band, the
founder video, footer. Build the full Part 3 home, including the sections
Kaivalya has asked for: upcoming dates, the live world map with the counting
numbers, HEAL and INSIGHT, glimpses, and what people say.

Sections whose content does not exist yet (glimpses photos, testimonials,
INSIGHT issues) follow §6 — build the section, leave it hidden.

Note: the numbers band currently shows EKAA's global figures (6 / 27 / 7 / 70 /
457 / 14,122) under the heading "EKAA WORLDWIDE". That is accurate and may stay.

### Stage H — Pending pages, then acceptance

`/therapists`, `/trainers`, `/franchisees` and the cohort template have never
been designed on canvas. Build them in the Part 3 language using the directory
pattern, so the team can see what they will look like. They stay
`published: false` until EKAA supplies real Hong Kong content (§1.1). Do not
populate them from ekaaindia.com.

Then: refresh the screenshots with the existing tool (ask before running it) and
write `docs/PART4_REPORT.md` — what was built, what is hidden and why, anything
that differs from the reference and the reason, every question you logged in
`docs/PART4_QUESTIONS.md`, and what Kaivalya should check by hand.

## 6. Hidden-until-ready, restated

A page or section with no real content is built, styled and left hidden behind
its `published` flag in `content/siteSettings.ts`, or its empty-state notice.
It is never filled with invented or Indian content, and never shown as an empty
frame. One flag flip publishes it when EKAA supplies the content.

## 7. Demo checklist (the bar for "done")

Before writing the report, walk the site yourself on the dev server at 390, 834
and 1440 and confirm:

- No empty media box, placeholder circle or blank tile anywhere.
- No "—" in the schedule programme column; every row names its real programme.
- `formatHKDateShortRange("2026-12-19","2026-12-20")` is "19 – 20 Dec 2026" in
  UTC, America/New_York and Asia/Hong_Kong.
- No +91 number and no rupee symbol anywhere in the rendered site.
- Breadcrumbs name the right family on every landing.
- No console errors, including no duplicate-key warnings and no image warnings.
- No horizontal scrolling at any of the three widths.
- `npm run typecheck && npm run build` both clean.
- The sample sessions still do not appear in a production build: after
  `npm run build`, grep `.next/server` and `.next/static` for "Pooja Arora" and
  confirm zero matches.
