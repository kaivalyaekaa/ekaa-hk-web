# EKAA Hong Kong website — Build brief, Part 2: the rest of the site

Date: 2 Dec 2026. Read **after** `docs/BUILD_BRIEF.md` (Part 1). Everything in Part 1 still applies: design tokens §1, shared components §2, content model §6, SEO §7, accessibility §8, ground rules §0 (no invented content, empty = hidden, no placeholders shown, white only where allowed, 1024px switch, phone/tablet one fluid layout, laptop/desktop one fluid layout).

There are **no mockups** for the pages in this part. Build them from the templates and components you already made for Home, Hypnotherapy and Level 1, using the rules below. When a page needs a pattern that doesn't exist yet, compose it from existing tokens and components; do not introduce new colours, fonts, shadows or radii. If a decision is genuinely unclear, choose the quieter option and list it in your report.

**Content source:** `docs/content-source/*.md` (verbatim from ekaaindia.com, read 2 Dec 2026, plus Hong Kong drafts). Use the text exactly. Lines marked `[SOURCE TYPO]`, `REVIEW FLAG`, `[EKAA to …]` or `PENDING` are notes for EKAA, **never** visitor text: keep the source wording, record every flag in `CONTENT_NEEDED.md`, and hide anything marked pending. Never carry over INR prices, Indian addresses, +91 phone lines or India session dates.

---

## A. Pages that reuse existing templates

### A1. Programme detail pages (template from Part 1 §5)
Create one entry per item below in `content/programmes.ts`; the existing `/[family]/[slug]` template renders them. Blocks with no content are hidden (e.g. Levels 2–5 have no curriculum → no Curriculum card/accordion; TASSO modules have only "What you'll learn").

| Route | Source | Fact chips |
|---|---|---|
| /hypnotherapy/level-2 … level-5 | content-source/hypnotherapy.md | duration · "Level N of 5" · "Certificate on completion" · "Requires Level N-1" |
| /born-again | hypnotherapy.md (Born Again) | 7 days · "Level 6" · "Advanced certificate" (no prerequisite chip until EKAA confirms) |
| /hypnotherapy/level-1-ttp | live ekaahk.com content already in content/ | 3 days · "For Level 1 graduates" |
| /decode/level-1 … level-4 | decode.md | duration · "Level N of 4" |
| /decode/the-child, /for-executives, /for-health-practitioners, /for-yoga-practitioners | decode.md (card points = What you'll learn) | 2 hours · "Free awareness session" |
| /decode/masterclass | decode.md | 2 hours · "Overview of Levels 1–4" |
| /tasso/module-1 … module-6 | tasso.md | 5 days · "Module N of 6" |

Breadcrumbs follow the family (Home · DECODE · Level 2). The Hypnotherapy-only "healing sessions" note shows on hypnotherapy levels only; the fee sentence stays hidden until a HK fee exists.

### A2. Programme family pages (template from Part 1 §4)
- **/decode** — opening: H1 "DECODE", lead = the Masterclass subtitle "Discover the DECODE journey—from Level 1 to Level 4."; facts "4 levels · 7 days in total · free awareness sessions" (7 = computed 1+2+2+2). Sections: "The four levels" (same open sections / compact cards as Hypnotherapy), then "DECODE for…" with the four free sessions (same card, eyebrow "FREE AWARENESS SESSION · 2 HOURS"), then the Masterclass as one card. No "healing sessions" note.
- **/tasso** — H1 "TASSO", lead "A six-module path in Transpersonal Regression Therapy, offered in association with the Tasso Institute, Netherlands." (from roadmap.md), facts "6 modules · 30 days · Post Graduate Diploma" [diploma name: EKAA to confirm → if unconfirmed show "6 modules · 30 days"]. Modules 1–6 as levels.
- Home "Where would you like to start?" DECODE and TASSO tiles link here; header nav DECODE / TASSO link here; Born Again links to /born-again.

### A3. Long-text template (new, small) — About, Roadmap, Privacy, Terms
Layout: slim harbour opening band like the Level 1 page (eyebrow, H1, one-line lead, "Last updated" for legal pages); then a content column **max-width 760px** on paper, Lora H2s (24px laptop / 21px phone) with the gold numeral treatment for numbered sections, Source Sans 17px/1.7 body (phone 16px/1.65), sail dashes for lists. Laptop: sticky "On this page" index in a 240px left column (Source Sans 14px, plum links, current section in hull 600); phone: the index collapses into a cream "On this page ▾" accordion at the top. Print link on legal pages (`window.print()` with a print stylesheet: no header/footer/tab bar).
- **/about** — about.md. Vision and Mission as two cream panels side by side (stacked on phone), Lora 20px text. Directors: photo (Yuvraj from assets; others hidden until supplied — hide the photo slot, keep the text), name (Lora 24), role eyebrow, bio; on phone show first paragraph + "Read more ▾". Affiliations: a 2-column list on laptop / 1 on phone: name (Lora 18), first sentence of the description, "Visit website ↗" (opens new tab, rel noopener). No logos until supplied. Franchisee teaser only if /franchisees is published.
- **/roadmap** — roadmap.md. Three steps with gold numerals 01–03; internship objectives as a dash list; **Internship requirements as a table in the schedule-table style** (gold top rule, uppercase secondary labels, hairline rows; phone = compact 3-column table "After · Cases · Mode"); "What comprises a completed case?" as three cream mini-panels (Diversity · Verification · Documentation); quotes in Lora italic 20px hull; Repeater and Refund policy as small sections; TASSO PG Diploma as a lilac link row to /tasso.
- **/privacy** and **/terms** — privacy-hk-DRAFT.md and terms-hk-DRAFT.md. **Build them, but keep `published: false`** until EKAA approves the text; footer links and the form consent line must still resolve, so while unpublished they render a calm holding page ("Our privacy policy is being finalised. For any question about your data, write to support@ekaa.global.") with `noindex`. Strip all `>` review notes and `[brackets]`: a bracketed item hides its sentence; never show brackets.

### A4. Directory template (new) — Trainers, Certified Therapists, Franchisees
Route `/trainers`, `/therapists`, `/franchisees`. Opening band (eyebrow DIRECTORY, H1, one line). Search input (name, city) + filter chips (Trainers: programme; Therapists: area/district; Franchisees: none). Grid of **compact cream cards** (same card language as the phone level cards, radius 18, `--card`): 72px round photo or logo (white disc fallback with initials in plum Lora), name (Lora 19), a line in secondary text (levels taught / qualification / address), and actions as small outline pills: "WhatsApp" (green text) and "Call". Verified badge = small gold check + "EKAA certified" in sail-deep 12px. Laptop 3 columns, tablet 2, phone 1, `auto-fill minmax(300px,1fr)`. Pagination 12 per page ("Show more" button on phone).
Content: `content/trainers.ts`, `therapists.ts`, `franchisees.ts` — **all empty** (Hong Kong lists pending). With no entries, **the page is unpublished and its nav/footer links are hidden**. Do NOT copy the India directories.

### A5. List + article template (new) — Blog, Books
Routes `/blog`, `/blog/[slug]`, `/books`, `/books/[slug]`. List: opening band, category chips, cards in a 3/2/1 grid: cover image 16:10 radius 16, eyebrow (category · date), Lora 21 title, two-line excerpt, "Read →". Article: long-text template body (760px), cover image, author + date line, related posts (3 cards). Books: cover 3:4, title, author, short write-up, "Read more →".
Content: `content/posts.ts`, `books.ts` — empty → pages unpublished, links hidden.

### A6. Workshops (new grid + short detail variant)
- **/workshops** — opening band (H1 "Workshops & retreats", lead "Immersive experiences to explore, release and realign."); grid of compact cream cards 3/2/1: thumbnail (existing hidden-colors / family-constellation images; others show the white disc fallback with the workshop name in Lora, never a broken image), name (Lora 21), one line (first sentence of the workshop's intro), duration chip if known, "Know more →". Family Constellation card first.
- **/workshops/[slug]** — Level 1 page structure: opening band with breadcrumb Home · Workshops · Name, H1, one-line lead, fact chips (duration / format / "For EKAA graduates" for Fractals), `I'm Interested`. Then the workshop's sections from workshops.md as open sections on laptop (Lora H2 + text/dash lists, max 760px) and **View details** accordions on phone (first section open). Then the schedule table (empty → "Dates for Hong Kong will be announced soon — leave your details below.") and the 3-field form. No video, no testimonials.
- Publish only workshops with real text: Hidden Colors, Family Constellation, The Quest, Tamas, Insomnia, Fractals, Koshas, The Labyrinth, Circle of Life, Core Realignment. **Elemental Currents stays unpublished** (no description). EKAA HK will later switch off any it does not run — make `published` a per-item flag.
- Home "Family Constellation" and "Workshops" tiles link to /workshops/family-constellation and /workshops.

### A7. Schedule page (new)
Route `/schedule`. Opening band (H1 "Schedule", lead "Upcoming EKAA programmes in Hong Kong."). Filters above the table as cream pill chips: Programme family (All · Hypnotherapy · DECODE · TASSO · Workshops), Month (next 6 months), Mode (All · On-site · Virtual). The **same schedule table component as Level 1**, with the Program and Event columns now meaningful; event name links to its detail page; "Enquire" goes to that programme's page `#interest-form` with session id/date. Phone: the compact 4-column table, grouped by month with a small uppercase month heading. Empty state (now): "Hong Kong dates for the coming months will be announced soon." + the 3-field form (programme select). Header "Schedule" pill and tab-bar "Schedule" link here.

### A8. Contact page (new)
Route `/contact`. contact.md. Laptop: two columns — left the form (name, phone/WhatsApp, email, programme select [optional], message [optional], **required** privacy consent checkbox, Send), right a cream panel "Other ways to reach us": WhatsApp button (green, full width), support@ekaa.global, HK phone/address/hours lines (each hidden until supplied), socials; below, small "Other EKAA websites" links. Phone: form first, then the panel. Enquiries go through the same `/api/enquiry` with `sourcePage: "contact"`.

### A9. Cohort page (new, unpublished)
Route `/cohorts/[slug]`. Opening band (cohort name, dates), "About this cohort" text, benefits dash list, the schedule table filtered to the cohort's sessions (with batch code column), brochure: cover thumbnail + "Download brochure (PDF)" outline pill, then the form. `content/cohorts.ts` empty → unpublished, no links.

### A10. 404
"Page not found" in the long-text opening band style, one line, and three links: Home · Programmes (/hypnotherapy) · Contact.

---

## B. Navigation once these exist
- Header (laptop): Home · DECODE · Hypnotherapy · TASSO · Born Again · Workshop · More ▾. **More** = About EKAA · Roadmap · Trainers · Therapists · Franchisees · Blog · Books · Contact — each item **shown only if its page is published**.
- Phone menu drawer: the same list, same rule.
- Tab bar "Programmes" → a small `/programmes` hub: three family cards (Hypnotherapy, DECODE, TASSO) + Workshops, reusing the home "ways in" row style. Build it; it's one screen.
- Footer: add a links row above the copyright: Programmes (Hypnotherapy · DECODE · TASSO · Born Again · Workshops), EKAA (About · Roadmap · Schedule · Contact), Legal (Privacy · Terms) — again only published pages. Keep the approved footer scene and layout; this row goes between the scene and the gold rule, Source Sans 14px, plum links, 3 columns laptop / stacked phone.
- `published` flags and the menu must be driven from one place (`content/siteSettings.ts` → `pages`), so EKAA switching a page on is a one-line change.

## C. SEO for the new pages
Same rules as Part 1 §7: unique title/description per page (e.g. "DECODE Level 2: Decode Your Behaviour | EKAA Hong Kong"), one H1, BreadcrumbList everywhere, `Course` JSON-LD for every programme and workshop page, `Organization` on About, `noindex` on unpublished/holding pages, sitemap lists published pages only.

## D. Order of work and checkpoints
Do it in this order, running `npm run typecheck && npm run build` after each group, and take 390 + 1440 screenshots of one representative page per group into `screenshots/part2/`:
1. Programme content + DECODE, TASSO, Born Again, TTP pages (A1, A2)
2. Long-text template + About, Roadmap, Privacy/Terms holding (A3)
3. Workshops grid + detail (A6)
4. Schedule (A7) and Contact (A8)
5. Directory, List/article, Cohort, 404, /programmes hub (A4, A5, A9, A10)
6. Navigation + footer links + published flags (B), SEO (C)
7. Final: full-site screenshot pass at 390/834/1440/1920 for every published route, a route list showing published vs hidden, and `CONTENT_NEEDED.md` updated with every flag and pending item.

**Do not stop between groups for review** — the owner will review in the morning. Stop only for permission prompts, a build you cannot fix after two attempts, or a genuine content contradiction; for everything else, decide, note it in `docs/PART2_REPORT.md`, and continue.
