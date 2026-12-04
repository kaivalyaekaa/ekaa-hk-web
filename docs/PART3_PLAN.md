# Part 3 plan — EKAA Hong Kong website

Author: Claude Code (Opus 4.7). Date: 2026‑12‑04.

Reading list completed:
1. `docs/BUILD_BRIEF_PART3.md`
2. `docs/design-reference/README.md`
3. `docs/BUILD_BRIEF.md`, `docs/BUILD_BRIEF_PART2.md`
4. Existing code: `app/`, `components/`, `content/`, `lib/`, `app/globals.css`, `package.json`

This plan is written to the order in section 9 of Part 3. Each stage ends with
one local commit, a `npm run lint` and `npm run build` pass, and a two or three
line note to Kaivalya about what to look at in the browser.

---

## 0. Big‑picture read of what Part 3 changes

Part 3 is a design‑language shift, not just new pages:

- **No cards, tiles, panels, bordered containers.** Space + 1px hairlines
  separate things. Only buttons, small pills, the table heading bar and the
  banner image are filled shapes. This retires the Part 1 `--card` cream
  blocks that currently appear on Hypnotherapy family cards, DECODE cards,
  Level detail cards, directory cards, workshop grid cards, About vision /
  mission panels, "Other ways to reach us" panel, etc.
- **New shared primitives:** medallion, paper grain overlay, interest form
  with underline fields, fee pill, "Enquire" outline button, play button beside
  trainer name. These are not just styles — they get their own components.
- **New nav:** `Home · Programmes ▾ · Workshops · About · More ▾` on
  laptop/desktop. The Programmes panel contains two columns ("Become a
  therapist" / "Heal yourself") and a link to `/programmes`. The current
  `Home · DECODE · Hypnotherapy · TASSO · Born Again · Workshop · More` row goes
  away. `More` keeps Contact and whichever Part 2 pages are still published.
- **New /programmes page** replaces the Part 2 programmes hub.
- **Sessions model** is extended: a session has one or more **slots** (each
  with date / date range, start and end time, on‑site or online), **participants
  text** (not a number), **fee text** (so "Free" can render the rose pill),
  **trainer intro video** and a **registration closed** flag. Production data
  starts empty. A dev‑only sample file supplies the nine mockup sessions.
- Everything that was designed at Part 1 time (Home, Hypnotherapy family and
  Level detail pages) gets rebuilt to the new look. Pages not designed yet
  (Find a therapist, trainers, INSIGHT, Blog, Books, Privacy, Terms) keep their
  Part 2 structure but swap in the new site‑wide header, footer and tab bar.

Colour tokens compared with Part 1 (effect on `globals.css`):

| Name | Part 1 | Part 3 | Decision |
|---|---|---|---|
| ink (body) | `#2C2C2A` | `#1C1917` on new pages, `#2C2C2A` on programme pages | Add `--ink-body: #1C1917`; keep `--ink: #2C2C2A` for programme‑page bodies. (See question Q1.) |
| plum‑deep | `#4A164A` | `#55205F` (table heading bar) | Add `--plum-table: #55205F`. Keep `--plum-deep` until Home's numbers band is removed in stage 9. |
| rose tint | `#F6EDF1` | `#FBEAE8` | Add `--tint-rose-3: #FBEAE8`; audit Part 2 uses of `--tint-rose` and leave them, since those pages stay on the Part 1 look. |
| gold‑deep | — | `#B8925A` | Add. |
| secondary 1 | `#6A6258` | `#4A443E` and `#6A6258` | Add `--secondary-strong: #4A443E`. |

No new npm packages (brief rule 11).

---

## 1. Questions where the brief is unclear — Kaivalya to answer before I start

**Q1. Ink colour split.** Part 3 §2 says body text is `#1C1917` on "the newer
pages" and `#2C2C2A` on "the programme pages." I read "programme pages" as
Hypnotherapy, DECODE, TASSO, Workshops landings and their level / module /
workshop detail pages (and Born Again); and "newer pages" as Home, Schedule,
About, Contact, the Programmes roadmap and shared chrome. Confirm? If wrong,
I will align after your reply.

**Q2. Breaking the sessions model.** The current `Session` type has single
`dateStart / dateEnd / timeStart / timeEnd` and a numeric `feeHKD`. Part 3
needs slots and a free‑text fee. I would **extend** the type (add `slots[]`,
`participantsText`, `feeText`, `trainerVideoUrl`, `registrationClosed`), mark
the old fields optional, and update `lib/sessions.ts` and anywhere that reads
them. Nothing is currently in `content/sessions.ts` so no data migration is
needed. OK to proceed this way?

**Q3. Nav restructure.** `siteSettings.pages` currently groups each programme
family under `group: "programme"`. The new header no longer shows those
families as top‑level links. Plan: keep the entries, keep `published` flags,
but drive the Programmes dropdown from a new small list in the Header
component ("Become a therapist" → Hypnotherapy / Born Again / TASSO; "Heal
yourself" → DECODE / DECODE awareness / Workshops). Footer link columns stay
as Part 2 built them (unchanged behaviour). Confirm?

**Q4. BottomBar Programmes link.** Today it goes to `/hypnotherapy`. The new
`/programmes` roadmap is the proper destination. I will repoint it. OK?

**Q5. Workshops out of hub, kept as top‑level.** The new header lists
"Workshops" as a top‑level item (not inside Programmes). The Programmes panel
also lists "Workshops & retreats" under "Heal yourself". Both should link to
`/workshops`. Confirm.

**Q6. world-map.json location.** Brief says "copy that file into the project's
content folder". Plan: `content/world-map.json`, imported from the Home map
component. Six figures added as `stats` already live in `siteSettings.stats`
— I'll reuse those rather than duplicate numbers in the map file. Confirm.

**Q7. Pictures from ekaaindia.com.** Fine to defer? These are referenced by
Home (HEAL, INSIGHT), About (directors, affiliation logos). I will ask one
URL at a time when a stage needs the image, and build the page so the image is
optional: if the asset isn't under `public/assets/` the section hides (About
directors still show text, the HEAL section hides entirely until its drawing
is in place, etc.). We already have `yuvraj-kapadia-*` — I'll reuse those
rather than re‑download Yuvraj.

**Q8. Health‑claim wording still flagged.** Part 2 flagged Family
Constellation, Insomnia and Hypnotherapy Level 5 copy. Part 3 doesn't move
these forward. I will leave the current wording and keep the flag in
`CONTENT_NEEDED.md`. Confirm.

**Q9. Programme landings (Hypnotherapy, DECODE, TASSO, Workshops) with new
shared sessions block.** The Part 1 `FamilyLevels` / Part 2 `WorkshopGrid` cards
go away; the levels / modules / workshops become one flowing journey with
medallions. I will build one `ProgrammeJourney` component (parameterised:
levels for Hypnotherapy, levels + awareness + masterclass for DECODE, modules
for TASSO, workshops for `/workshops`). Confirm this consolidation.

**Q10. Font loading.** Already via `next/font` in `app/layout.tsx` (Lora +
Source Sans 3). Part 3 §2 says the same. I will not change this.

---

## 2. Stages, in brief §9 order

### Stage 1 — Shared pieces and site‑wide chrome
Scope: design tokens update; new `Header`, `Footer`, `BottomBar`; new
primitives (`Medallion`, `VideoPopup`, `PlayButton`, `FeePill`, `EnquireButton`,
`InterestForm` with underline fields, `PaperGrain`). Phone first‑screen tab
bar visual check against `phone-first-screen-with-tab-bar.html`.

Files added:
- `components/ui/Medallion.tsx` + `.module.css`
- `components/ui/VideoPopup.tsx` + `.module.css`
- `components/ui/PlayButton.tsx` + `.module.css`
- `components/ui/FeePill.tsx` + `.module.css`
- `components/ui/PaperGrain.tsx` + `.module.css`
- `components/InterestForm/InterestForm.tsx` + `.module.css` (underline‑style form, posts to `/api/enquiry`, reuses `lib/enquiry.ts`)

Files changed:
- `app/globals.css` — add new tokens (listed in §0). Keep old tokens.
- `components/Header/Header.tsx` + `.module.css` — new primary nav
  (Home / Programmes ▾ / Workshops / About / More ▾); Programmes panel
  matching `header-programmes-menu-open.html`; keyboard + Escape + outside
  click already in place, extend to the Programmes panel.
- `components/Footer/Footer.tsx` + `.module.css` — align with the new footer
  design (`<page>-laptop.html` footers; the artwork band + logo + email +
  socials + copyright + Terms + Privacy; drop the Part 2 links row if the Part
  3 references don't include it, or keep the published‑gated version).
- `components/BottomBar/BottomBar.tsx` + `.module.css` — repoint Programmes
  to `/programmes` (per Q4); keep Home / Programmes / Schedule / Chat.

Commit: "Part 3 stage 1: design tokens, new header/footer/tab bar and shared primitives".

### Stage 2 — Sessions data model and shared sessions block
Scope: extend `Session` type (per Q2). Replace `lib/sessions.ts` helpers with
ones that operate on slots. Build `components/SessionsBlock/SessionsBlock.tsx`
that renders the per‑programme block used on every programme page (next one in
full, later ones as one‑line rows that open on tap on phone, or a table on
laptop). Add a dev‑only sample loader.

Files added:
- `content/sessions.sample.ts` — nine sample sessions from
  `schedule-laptop.html`. Not committed into a prod bundle: loader checks
  `process.env.NODE_ENV === "development"`.
- `lib/sessions.ts` — expand helpers (slot formatting, display strings,
  "today + 30 days" grouping used by the Schedule calendar).
- `components/SessionsBlock/SessionsBlock.tsx` + `.module.css`.

Files changed:
- `lib/types.ts` — see Q2.
- `content/sessions.ts` — stays empty; export unchanged shape.

Commit: "Part 3 stage 2: sessions model, shared sessions block, dev-only sample".

### Stage 3 — Schedule
Scope: full rebuild of `/schedule` to match `schedule-laptop.html`,
`schedule-tablet.html`, `schedule-phone.html`, `schedule-phone-calendar-open.html`.
Banner carousel (hidden until banners exist), search box, calendar (two months
laptop, folded on phone), table with the deep‑plum heading bar (`#55205F`,
white text) — columns Program · Event · Date · Location · Trainer /
Instructor · Participants · Program fees · Action. Phone: stacked list; five
first then "Show all N dates". Bottom: "No date that suits you?" with the form
and WhatsApp.

Files added:
- `components/ScheduleCalendar/ScheduleCalendar.tsx` + `.module.css` (client component; two‑month view laptop, one‑month on phone, today gold ring, multi‑day band, keyboard navigation).
- `components/ScheduleSearch/ScheduleSearch.tsx` (controlled search input).
- `components/ScheduleBanners/ScheduleBanners.tsx` + `.module.css` (carousel; hidden until `content/eventBanners.ts` has items).
- `components/ScheduleTable/ScheduleTable.tsx` — rewritten (the Part 1 one goes away).
- `content/eventBanners.ts` — empty.

Files changed:
- `app/schedule/page.tsx` — new structure, server component composition.
- `content/sessions.ts` + dev sample wiring.

Commit: "Part 3 stage 3: Schedule page (banners, search, calendar, table)".

### Stage 4 — Programmes roadmap `/programmes`
Scope: two paths. Phone: tabs ("Become a therapist" / "Heal yourself"). Tablet
and laptop: both paths side by side. Flowing double lines, medallions and
travelling light per `programmes-laptop.html`. Closing block "Not sure which
path is yours?" with WhatsApp + Enquire.

Files added:
- `components/RoadmapPaths/RoadmapPaths.tsx` + `.module.css` + accompanying SVG path components.

Files changed:
- `app/programmes/page.tsx` — remove the HomeIntents reuse; render the roadmap.

Commit: "Part 3 stage 4: Programmes roadmap".

### Stage 5 — Four programme landings
Scope: Hypnotherapy, DECODE, TASSO, Workshops landings. Hero, flowing journey
with medallions, per‑item "Watch" link where video exists, "What people say",
sessions block, interest form.

Files added:
- `components/ProgrammeJourney/ProgrammeJourney.tsx` + `.module.css` (parameterised: variant = levels / levels+awareness+masterclass / modules / workshops).
- `components/LandingHero/LandingHero.tsx` + `.module.css` (one hero style per `hypnotherapy-laptop.html` / `decode-laptop.html` / `tasso-laptop.html` / `workshops-laptop.html`).
- `components/InterestForm/` is Stage 1; wired in here.

Files changed:
- `app/hypnotherapy/page.tsx`, `app/decode/page.tsx`, `app/tasso/page.tsx`, `app/workshops/page.tsx` — rebuilt.
- Retire `components/FamilyLevels/` and `components/WorkshopGrid/` (replaced).

Commit: "Part 3 stage 5: Hypnotherapy, DECODE, TASSO, Workshops landings".

### Stage 6 — Level / module / workshop templates + Born Again
Scope: one template per family (`hypnotherapy-level-*`, `decode-level-*`,
`tasso-module-*`, `workshop-page-*`). Hero with facts, "Watch video" button
(phone: hero button only; laptop: still above the form), what you learn,
benefits, curriculum (only if present), next level / module, sessions block,
interest form. DECODE awareness + Masterclass use the DECODE level template
without benefits or curriculum. Born Again gets its own hero and no "next".

Files added:
- `components/DetailHero/DetailHero.tsx` (replacement for `DetailBanner`).
- `components/ProgrammeDetailBody/` — rewritten to the open‑section no‑boxes layout (replaces current cream‑card Part 1 version).

Files changed:
- `app/hypnotherapy/[slug]/page.tsx`, `app/decode/[slug]/page.tsx`, `app/tasso/[slug]/page.tsx`, `app/workshops/[slug]/page.tsx`, `app/born-again/page.tsx` — rebuilt with the new body, hero and sessions block.
- Retire `components/DetailBanner/` and the current `ProgrammeDetailBody` (replaced).

Commit: "Part 3 stage 6: level, module, workshop templates and Born Again".

### Stage 7 — About
Scope: `about-laptop.html` / `about-phone.html`. Vision + Mission; Meet our
directors (three identical layouts, order Yuvraj Kapadia, Abhishek Kapadia,
Priya KP, photo‑size equal, "Read more" on phone); Our affiliations (logo +
name + one‑line description on laptop/tablet, logo + name on phone, website
link); buttons Our programmes / Contact us. Text from `docs/content-source/about.md`
word for word. Any director photo or affiliation logo not yet in
`public/assets/` → that image slot is hidden but the text stays.

Files added:
- `components/AboutDirectors/AboutDirectors.tsx`.
- `components/AboutAffiliations/AboutAffiliations.tsx`.

Files changed:
- `app/about/page.tsx` — rewritten (currently uses `LongTextPage`).
- Retire the About‑specific bits of `LongTextPage` if they aren't reused elsewhere. (`LongTextPage` still powers Roadmap, Privacy, Terms; keep it.)

Commit: "Part 3 stage 7: About".

### Stage 8 — Contact
Scope: `contact-laptop.html` / `contact-phone.html`. Phone: WhatsApp, email,
social links, "Other EKAA websites" first; then form. Laptop: form left,
details right. Fields: name, phone/WhatsApp, email, programme (optional),
message (optional), consent (required). HK address / phone / hours hidden
until supplied in `siteSettings`. No map until there is an address. Never
show India office details.

Files changed:
- `app/contact/page.tsx` — rewritten.
- `components/ContactForm/ContactForm.tsx` — restyled with underline fields
  and the new consent row (same storage: `/api/enquiry`).

Commit: "Part 3 stage 8: Contact".

### Stage 9 — Home
Scope: Home top to bottom. Hero · Where would you like to start? (5 lines) ·
Upcoming dates (2 phone / 3 laptop, hidden if no sessions) · EKAA around the
world (SVG map built from `content/world-map.json`, counting sequence, legend,
screen‑reader numbers) · Welcome to EKAA founder video · HEAL + INSIGHT · Meet
our trainers (link row, hidden if page unpublished) · Glimpses of EKAA
(swipeable, hidden if empty) · What people say (hidden if empty).

Files added:
- `components/HomeHero/HomeHero.tsx` (replaces current `HomeUpperFront`).
- `components/HomeStarts/HomeStarts.tsx` (the five lines; replaces current `HomeIntents`).
- `components/HomeUpcoming/HomeUpcoming.tsx`.
- `components/HomeMap/HomeMap.tsx` + `.module.css` (inline SVG, IntersectionObserver‑driven sequence, `prefers-reduced-motion` honoured).
- `components/HomeFounder/HomeFounder.tsx` (replaces current `WelcomeFounder`).
- `components/HomeHealInsight/HomeHealInsight.tsx`.
- `components/HomeTrainersLink/HomeTrainersLink.tsx`.
- `components/HomeGlimpses/HomeGlimpses.tsx` (reuses `GlimpsesStrip` if the visual change is small, otherwise replaces it).
- `components/HomeTestimonials/HomeTestimonials.tsx` (replaces `TestimonialStrip` on Home).
- `content/world-map.json` — copied from `docs/design-reference/data/world-map.json`.

Files changed:
- `app/page.tsx` — rewritten to compose the new components.
- `content/homeIntents.ts` — re-shaped into the five lines (I may rename to
  `content/homeStarts.ts` for clarity; will decide inside the stage).

Commit: "Part 3 stage 9: Home".

### Stage 10 — Full-site acceptance + report
Scope: audit every page at 360 / 390 / 834 / 1100 / 1440 / 1920 — no
horizontal scroll at 360, 44px tap targets on phone, one h1 per page, no
bracketed text in the production build (`NODE_ENV=production` tree only has
real content), `CONTENT_NEEDED.md` refreshed. I **ask before** running the
screenshot tool. Then `docs/PART3_REPORT.md`: what was built, what is hidden
and why, anything that differs from the reference and the reason, and what
Kaivalya should check by hand.

Commit: "Part 3 stage 10: acceptance pass + report".

---

## 3. Assumptions

- Keep every published / unpublished flag in `content/siteSettings.ts` as it
  is today unless stage 3–9 explicitly need to flip one; a flip gets a line
  in the stage report.
- I will not change or move anything in `data/` (the enquiries JSON path) or
  `/api/enquiry`.
- I will not re‑download any image that is already in `public/assets/media/`.
- "No new npm packages" is absolute. No icon libraries (`lucide-react` is
  already installed from Part 1/2 — I'll use it); no animation libraries; no
  calendar libraries; the calendar grid is hand‑coded.

## 4. Things that will deliberately stay hidden in production

- Every section listed in Part 3 §7 "Content still waiting on EKAA" renders
  nothing (or its parent section hides) when its data is empty.
- The `[Date — EKAA to supply]`, `HK$ [fee]`, `Pooja Arora`, Family
  Constellation 30–31 January 2027 banner — none of these touch production.

## 5. What I need from Kaivalya

Answer Q1–Q9 above (Q10 is a note), then say "go" and I'll start Stage 1.

## 6. Clarifications from Kaivalya (received 2026-12-04)

- **Q1.** Use `#1C1917` as the single body ink everywhere, including the
  programme pages. Keep `#6A1D04` (hull) for main headings. The token diff in
  §0 is amended: `--ink` becomes `#1C1917`; `--ink-body` is not added.
- **Q2.** Extend `Session`; old fields optional.
- **Q3.** Programmes dropdown must respect `siteSettings.pages[*].published`.
- **Q4.** BottomBar Programmes → `/programmes`.
- **Q5.** Both Workshops entries → `/workshops`.
- **Q6.** `content/world-map.json`; reuse `siteSettings.stats`.
- **Q7.** Defer downloads and ask one URL at a time. HEAL section **shows
  without its drawing** when the drawing is missing. INSIGHT hides only when
  no current issue is configured (not when its drawing is missing). Directors
  use an initials fallback when a photo is missing. Download **all three**
  director photos (Yuvraj included) rather than reusing `yuvraj-kapadia-*` —
  they must be presented identically.
- **Q8.** Leave the wording; keep the flag.
- **Q9.** One `ProgrammeJourney` component.
- **Q10.** `next/font` loading stays.

Housekeeping: the empty `docs/design-reference/design-reference/` leftover is
deleted in Stage 1.
