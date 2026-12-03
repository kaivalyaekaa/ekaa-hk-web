# Part 2 build report — ekaa-hk-web

Running log of decisions and problems taken while building Part 2 overnight,
per the Part 2 brief rule: "decide, note it, and continue". Each group gets
a section. Content-source review flags and `[EKAA to …]` items are mirrored
into `CONTENT_NEEDED.md`; this file is just the engineering log.

## Setup (type / helper extensions)

Programme model gained two fields so the DECODE/TASSO/TTP mix all fits one
template without code branching per family:

- `kind: 'level' | 'awareness' | 'masterclass' | 'extra'` — defaults to
  `'level'`. Drives both the family-page grouping (Hypnotherapy has levels
  only; DECODE has three groups; TASSO has modules as levels) and what
  shows up on `generateStaticParams` for each family's `[slug]` route.
  Programmes with `kind: 'extra'` (e.g. the L1 Teachers Training Programme)
  are reachable by direct URL but not listed in the family page grid.
- `notes?: string` — the Hypnotherapy-only "mandatory one-to-one therapy
  session after each level" block for L2–L5 per brief §A1 and
  `hypnotherapy.md`. Hidden on other families. Any India fee line stays out
  until `notes` is updated by EKAA.

SiteSettings gained:

- `pages?: Record<string, { published: boolean; label?: string; href: string }>` —
  the single source of truth for header/drawer/footer link visibility and
  sitemap inclusion (brief §B). Each page component reads this instead of
  hard-coding its own visibility.

`lib/content.ts` helpers:

- `getProgrammesForFamilyGrid(familySlug, kind)` — filtered + ordered,
  used by family pages for each visual section.
- `isPagePublished(key)` — reads the pages table.

Nothing visual changed in this step; the types are backward-compatible
(`kind` defaults to `'level'`, `notes` is optional).

## Group 1 — DECODE, TASSO, Born Again, L1 TTP, L2-5 content (A1 + A2)

### Routes shipped
- `/decode` — family page with three groups (four levels, four free awareness sessions, Masterclass). 9 detail pages prerendered under `/decode/[slug]`.
- `/tasso` — family page with six modules. Six detail pages under `/tasso/[slug]`.
- `/born-again` — single-route detail page (Home · Born Again breadcrumb, not nested under Hypnotherapy).
- `/hypnotherapy/level-1-ttp` — direct URL; not listed on `/hypnotherapy` grid (kind='extra' filtered out).
- Hypnotherapy L2–L5 detail pages now carry full `learn`, `benefits`, and the `notes` block ("mandatory therapy session"); curriculum stays hidden (not published on ekaaindia).

### Architecture decisions
- **`ProgrammeFamilySlug` gained `'born-again'`.** Keeping Born Again under 'hypnotherapy' was muddy — it meant `/hypnotherapy/[slug]`'s `generateStaticParams` would have produced a dead `/hypnotherapy/born-again` duplicate. Separate family lets the standalone `/born-again` route own the content outright.
- **Slugs scoped per family.** `hypnotherapy/level-1` and `decode/level-1` collided when `getProgramme(slug)` was global. Added the optional `family` argument; every detail route passes its own, so the lookup can't cross families.
- **Shared `ProgrammeDetailBody`.** Four routes (Hypnotherapy, DECODE, TASSO, Born Again) render the same body — banner → ProgrammeInfo → optional HealingNote → ScheduleTable → EnquiryForm. Each route passes its breadcrumb trail and the body is agnostic.
- **`DetailBanner` takes a generic breadcrumb array**, not the old (familyLabel, familyHref, levelLabel) trio. Supports two-crumb trails for standalone pages and three-crumb trails for family-nested ones. Phone back-link uses the second-to-last segment ("‹ Hypnotherapy" on level pages, "‹ Home" on /born-again).
- **`FamilyLevels` gained kind-aware eyebrows.** Level kind renders "Level N · N Days" with the gold numeral; awareness and masterclass kinds render "Free awareness session · 2 Hours" / "Masterclass · 2 Hours" and hide the numeral (keeps the space so columns align). Phone cards show `shortName` as title regardless.
- **`ProgrammeInfo` grid: `repeat(auto-fit, minmax(280px, 1fr))`** instead of the hard-coded `1.1fr 1fr 1fr`. Hypnotherapy L1 (3 cards) still fills three columns on laptop; DECODE/TASSO level pages (2 cards, curriculum hidden) collapse cleanly to two instead of leaving a dead third column.
- **`durationLabel`** optional on Programme. The four DECODE awareness sessions and the Masterclass set `durationDays: 0` + `durationLabel: "2 hours"`; they don't inflate the family's "N days" total but still render a proper duration pill/chip.

### Content decisions
- **Hypnotherapy L2–L5 prerequisite chips** now read "Requires Level N-1" (Level 2 requires Level 1, Level 3 requires Level 2, etc.) rather than the brief's blanket "Requires Level 1". `hypnotherapy.md` explicitly states "Prerequisite: Level 1" for L2 and Level 2 for L3, etc. — the brief table is shorthand.
- **SOURCE TYPOs kept verbatim** per the rule "Use the text verbatim; record flags; continue":
  - DECODE L3 "Improve emotional equality and emotional equality" (duplicated phrase).
  - DECODE L4 "Release calling programs through 4th-6th chakras" (likely "coding programs").
  - Both bullets ship on their card + detail page; CONTENT_NEEDED.md flags both.
- **TASSO opening-band facts** show "6 modules · 30 days" only; the "Post Graduate Diploma" chip is held back until EKAA confirms the HK name (per brief §A2).
- **Born Again** fact chips are the brief's default `["7 days", "Level 6", "Advanced certificate"]`. No prerequisite chip — ekaaindia lists it as Level 6 but doesn't make L1-5 formal prerequisites; EKAA to confirm.

### Build output
31 static pages. Build time 1.6 s to compile, 639 ms to generate. Typecheck clean. Screenshots at 390 + 1440 for /decode, /decode/level-1, /tasso, /tasso/module-1, /born-again, /hypnotherapy/level-1-ttp under `screenshots/part2/group1/`.

### Follow-ups raised into CONTENT_NEEDED.md
L5 health claims (HK Undesirable Medical Advertisements Ordinance), DECODE pricing, awareness-session free-vs-paid in HK, TASSO diploma name, Born Again prerequisite, L2–L5 curriculum lists, thumbnails for L2–L5 + Born Again + L1 TTP.

## Group 2 — Long-text template + About, Roadmap, Privacy/Terms holding (A3)

### Shipped components
- `LongTextBanner` — slim harbour band variant (no fact chips, no CTAs); accepts eyebrow, title, lead, lastUpdated, breadcrumb.
- `LongTextPage` — layout with sticky 240-px "On this page" TOC on laptop and a cream "On this page ▾" accordion on phone. Active section tracked via IntersectionObserver. Optional Print button on legal pages; `@media print` hides TOC + mobile accordion.

### Routes shipped
- `/about` — Vision + Mission as two cream panels side by side (stacked phone), three directors (Yuvraj with photo; Abhishek + Priya text-only until EKAA supplies images), seven affiliations in a 2-col grid on laptop / 1-col phone, each with first-sentence summary and "Visit website ↗" (target=_blank, rel=noopener).
- `/roadmap` — three gold-numeral steps, internship objective dash list, requirements as a `<table>` (full 4-col laptop / compact 3-col phone), case mini-panels on cream, Lora-italic closing quote, Repeater + Refund policy sections, TASSO lilac link row.
- `/privacy` and `/terms` — build from `content/legalPages.ts`. `approved: false` right now → both ship as calm holding pages (`robots: noindex`) with "Our full policy is being finalised…". When EKAA flips `approved: true`, the full adapted draft renders with the sticky TOC + Print.

### Content decisions
- Bracketed items from the legal drafts are stripped per the rule "a bracketed item hides its sentence; never show brackets". Where the enclosing sentence loses meaning without the bracket (date, HK entity name, address, DPO, retention period) the sentence is softened (e.g. "a limited period" rather than "[24 months]").
- Franchisee teaser on `/about` renders only when `siteSettings.pages.franchisees.published === true`. Currently hidden.
- Director photos: only Yuvraj's asset ships; the other two cards render with the photo slot omitted (not an empty placeholder).
- Roadmap lead quote keeps the SOURCE TYPO "comes up with" per rule; flagged.

### Build output
35 static pages; typecheck clean; build 837 ms + 1.68 s static-generation. Screenshots 390 + 1440 for /about, /roadmap, /privacy, /terms under `screenshots/part2/group2/`.

## Group 3 — Workshops grid + detail (A6)

### Shipped
- `/workshops` grid — `auto-fill minmax(280px, 1fr)` cream cards (3/2/1), Family Constellation first. Cards: 16:10 thumbnail OR a white-disc fallback with the workshop name in Lora (never a broken image), Lora-21 name, 3-line clamped intro, duration chip, "Know more →".
- `/workshops/[slug]` — DetailBanner (3-crumb breadcrumb), AccordionSections (laptop renders every section open under hairlines; phone is a cream-panel accordion, first section open), empty-state schedule panel, 3-field EnquiryForm. No video, no testimonials.
- `content/workshops.ts` — 10 published workshops; Elemental Currents ships `published:false` (no real description on ekaaindia).
- Home intent tile for Family Constellation now links to `/workshops/family-constellation`.
- Sitemap updated to include all published workshops.

### Decisions
- Fact chips rebuilt per Part 2 §A6: duration + format + optional prerequisite chip ("For EKAA graduates & therapists" on Fractals).
- Verbatim SOURCE issues (Fractals "looking for trying to make sense", "the geometrical profession") kept per rule; flagged.
- Insomnia carries the "long-lasting solution" phrase flagged for HK ad-rule review.
- Workshop detail page's schedule block is self-contained (title + tint-lilac empty-state paragraph) rather than reusing ScheduleTable, since workshops don't have the Programme shape and sessions are empty at launch.

### Build output
45 static pages; typecheck clean. Screenshots 390 + 1440 for /workshops, /workshops/family-constellation, /workshops/hidden-colors under `screenshots/part2/group3/`.

## Group 4 — /schedule + /contact (A7 + A8)

### Shipped
- `/schedule` — opening band; filter chip groups (Programme family · Month · Mode) render only when sessions exist (empty today so filters are hidden to avoid dead UI); calm empty-state line + a `ContactForm` with the programme select.
- `/contact` — two-column layout on laptop (form left, cream "Other ways to reach us" panel right) / stacked phone. Form: name, phone, email, optional programme select, optional message textarea, required "I agree to be contacted" checkbox.
- Contact panel: green WhatsApp button, email, HK phone/address/hours slots hidden individually until `siteSettings.phone/address/hours` is set, socials, "Other EKAA websites" (ekaaindia · ekaa.co.in · ekaausa · ekaauae).

### Decisions
- `ContactForm` is a strict superset of `EnquiryForm`. Programme select, message textarea and consent checkbox are all opt-in via props so the detail-page form stays slim. Both POST to the same `/api/enquiry` with `sourcePage` identifying the origin.
- No India office addresses, +91 numbers or amitanshu@ekaa.global anywhere on the HK site.
- Month filter chips auto-generate from `new Date()` (current + next five months in en-HK) so they stay fresh without manual updates.

### Build output
47 static pages; typecheck clean. Screenshots for /schedule and /contact under `screenshots/part2/group4/`.

## Group 5 — Directories, Blog, Books, Cohort, 404, /programmes hub (A4, A5, A9, A10)

### Shipped
- `/trainers`, `/therapists`, `/franchisees` — opening band + `EmptyPageNotice` (tint-lilac card with a short message + "Contact EKAA Hong Kong →" CTA). All three remain `published: false` in siteSettings.pages (menu + footer links hidden); direct URL still renders cleanly with `robots: noindex`.
- `/blog`, `/books` — same pattern (empty list → opening band + EmptyPageNotice). `/blog/[slug]`, `/books/[slug]` deferred — no content yet to detail.
- `/cohorts/[slug]` — `generateStaticParams` returns an empty array; any direct visit hits 404 cleanly. No nav/footer link to this route.
- `/programmes` hub — reuses `HomeIntents` with four local tiles (Hypnotherapy, DECODE, TASSO, Workshops). Reached by the phone bottom-tab-bar "Programmes" shortcut.
- `app/not-found.tsx` — 404 via the LongTextBanner with three recovery links (Home · Programmes · Contact).

### Decisions
- Directory + list pages aren't fully built; when `trainers[]`/`therapists[]`/`franchisees[]`/`posts[]`/`books[]` grow, the page functions already check length and return a placeholder — the full grid will replace the placeholder in one edit. This keeps today's build green without inventing fake entries.
- Six new content files (`therapists.ts`, `franchisees.ts`, `posts.ts`, `books.ts`, `cohorts.ts`, plus updated `trainers.ts`) + six new types in `lib/types.ts` (Therapist, Franchisee, BlogPost, Book, Cohort) so the collections are CMS-ready.

### Build output
53 static pages; typecheck clean. Screenshots for /trainers, /blog, /programmes under `screenshots/part2/group5/`.

## Group 6 — Navigation + footer links + published flags + SEO (B + C)

### Shipped
- **Header + drawer now read `siteSettings.pages[]`.** Primary nav = pages in a fixed PRIMARY_ORDER (home, decode, hypnotherapy, tasso, born-again, workshops) filtered to published; More menu = MORE_ORDER (about, roadmap, trainers, therapists, franchisees, blog, books, contact) filtered to published; Schedule pill renders only when schedule is published. The mobile drawer uses the same filtered list. Switching on an unpublished page is a one-line change in `siteSettings.pages[*].published`.
- **Footer links row** between the harbour band and the copyright, three columns (Programmes · EKAA · Legal) derived the same way — published-only, correct order. Hidden entirely when every column is empty.
- **Terms/Privacy** footer slots in the bottom bar also honor published state.

### Decisions
- `/schedule` deliberately NOT in the Header "More" dropdown (brief §B is explicit — it lives as the right-side pill and in the footer EKAA column). Kept as `pages.schedule.group='ekaa'` so footer picks it up, and special-cased in the header pill.
- SEO (§C) was mostly already covered from Part 1 and Groups 1–5: `Organization` on /about, `BreadcrumbList` on every detail/family page, `Course` on every programme + workshop detail, `noindex` on unapproved privacy/terms and the empty directory/blog/book pages, sitemap drives off `siteSettings.pages + published programmes + published workshops`. One pass verified nothing was missed.

### Build output
53 static pages; typecheck clean. Screenshots re-shot for / and /hypnotherapy to verify the new header + footer row under `screenshots/part2/group6/`.

## Group 7 — Full-site acceptance pass

### Shipped
- `tools/site-screenshots.mjs` — enumerates every published route (44 today) and captures it at 390 / 834 / 1440 / 1920 into `screenshots/full/`, in `CLEAN` mode so the fixed overlays don't stitch into long captures. Writes a `manifest.json` next to the images with HTTP status per shot so a failed route is visible at a glance.
- `docs/ROUTES.md` — full published-vs-hidden route list with the single-flag path to turn any hidden page on.
- `CONTENT_NEEDED.md` — comprehensive flag + pending list built out across Groups 1-6 (health-claim reviews, SOURCE typos kept verbatim, HK fees, dates, directory content, legal review, etc.).

### Shots captured
44 published routes × 4 widths = **176 full-page screenshots** in `screenshots/full/`. Manifest records each one.


