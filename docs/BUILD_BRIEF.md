# EKAA Hong Kong website — Build brief v3

Date: 2 Dec 2026. Supersedes `docs/HOME_PAGE_BRIEF.md` and `HOME_PAGE_BRIEF_V2.md` in the old `ekaa-hongkong` repo.
Scope of this brief: three page templates, approved as mockups on the design canvas and exported to `docs/mockups/*.html`.

1. **Home** (`/`)
2. **Programme family page** (`/hypnotherapy`, later reused for `/decode`, `/tasso`)
3. **Programme detail page** (`/hypnotherapy/level-1`, reused for every level and module)

Everything else (Contact, About, Roadmap, Schedule, Trainers, Workshops, Privacy, Terms) comes later and is out of scope now.

---

## 0. Ground rules

- **The mockups are the spec.** `docs/mockups/` holds one HTML file per page per device (phone 390, tablet 834, laptop 1440). Every colour, font size, radius, gap and padding in them is the intended value. Read them; do not copy their markup — they are flat inline-styled exports, not components.
- **Desktop 1920 = laptop layout, centred** at `max-width: 1320px` (home) / `1240px` (inner pages). No separate design.
- **Tablet = phone layout, wider.** Fluid rules decide how many items fit; nothing is hard-coded per breakpoint except the switch from phone/tablet layout to laptop layout at **1024px**.
- **Content never changes.** All programme text is from ekaaindia.com and the live ekaahk.com. Do not paraphrase, shorten, or invent. Numbers, testimonials, fees, dates, trainers, photos, video links: only what is in `content/` or marked below.
- **Pending content is never shown to visitors.** Anything in square brackets in the mockups (`[Date — EKAA to supply]`, `[Student name]`, `HK$ [fee]`) is a placeholder. In the build: the field is optional in the content model, and the section/row is **hidden** when it is empty (or shows a calm "Dates to be announced" line where noted). No `[PENDING]` text in production.
- **No cart, no payment, no prices** on this site for now. Every call to action is an **enquiry**: the "I'm Interested" form, or WhatsApp.
- Build location: this repo (`ekaa-hk-web`). **Never modify `../ekaa-hongkong`** (the live static site). Never kill node processes you did not start.
- Use `public/assets/media/logo.png`. Do not use `logo.svg` / `faviconlogo.svg` (raster inside SVG).

## 1. Design tokens

```
--paper:      #FBF7EE   page background (always; there is no white page)
--card:       #F4ECDF   cream card / panel / chip fill
--tint-lilac: #F4ECF6   secondary tint (links rows, "Schedule" pill bg)
--tint-rose:  #F6EDF1
--tint-plum:  #F1E6F2
--plum:       #6E2D79   primary (buttons, links, active nav)
--plum-deep:  #4A164A   numbers band
--hull:       #6A1D04   display headings, fee text
--ink:        #2C2C2A   body text
--secondary:  #6A6258   secondary text, labels
--sail:       #D36C67   bullet dashes
--sail-deep:  #A84B45   eyebrows / breadcrumbs (uppercase, .12em tracking)
--gold:       #C9A878   hairline rules, big numerals, table top rule
--gold-light: #E3C99A   numerals on plum-deep
--hairline:   rgba(106,29,4,.12)
--whatsapp:   #25D366   float;  text/green links #0F7A3D
```

Type: **Lora** (headings, display numerals, quotes; 500/600, italic 400) and **Source Sans 3** (everything else; 400/500/600). Load from Google Fonts with `display=swap`; self-host later.

Shapes: pill buttons `border-radius: 9999px`, heights 48 (primary) / 44 / 40 / 38 (table); cards 16–24px radius; inputs 12px radius on `--paper` with `1px solid rgba(106,29,4,.2)`.

Bullets: no discs. Each `li` has a 12–14px × 1px `--sail` dash at left (see mockups).

White (`#FFFFFF`) is used **only** for: the header bar, the enquiry form card, thumbnails inside cream cards, the play button disc. Everywhere else is paper or a tint.

## 2. Shared components

**Header (all pages).**
Laptop: logo (62px tall) · nav `Home · DECODE · Hypnotherapy · TASSO · Born Again · Workshop · More ▾` · right: `Schedule` (lilac pill, calendar icon) and `Login` (outline pill → https://www.ekaa.global/studentportal/login). Active item is plum 600. Phone/tablet: 64px bar, logo 40px, `Schedule` outline pill, login icon, hamburger. `More` opens: About EKAA, Roadmap, Trainers, Contact, Privacy, Terms.

**Bottom tab bar (phone + tablet only, fixed).** 68px, white, hairline top. `Home · Programmes · Schedule · Chat` (Chat = WhatsApp, green). Active = plum. Pages get `padding-bottom: 90px` so the footer clears it.

**WhatsApp float (laptop/desktop only).** 60px green disc, bottom-right 32px. Link `https://wa.me/<number from site settings>`.

**Footer (all pages).** Harbour scene image with paper gradient, logo, `support@ekaa.global`, three social discs, gold rule, `© 2026 EKAA HONG KONG. ALL RIGHTS RESERVED. · TERMS & CONDITIONS · PRIVACY POLICY`. Phone: stacked, image 200px.

**What People Say strip.** Heading + italic "Real stories. Lasting impact." + testimonial cards (video poster, programme tag, name, level, WATCH FULL STORY ›). Laptop 3-up; phone/tablet `flex-wrap` with `max-height` clipping so only whole cards show (1 on phone, 2 on tablet) and a "Swipe for more stories →" hint. **Hidden entirely until at least one real testimonial exists.** Used on Home and family pages, **not** on detail pages.

**Enquiry form.** Three fields: name, phone/WhatsApp (`+852` placeholder), email. Hidden field: programme slug + source page. Button `Send`. Line: "By sending you agree to be contacted about this programme. Privacy · Or WhatsApp us". Posts to `/api/enquiry` → stores Enquiry + emails support@ekaa.global. Spam check: Cloudflare Turnstile (invisible). Success state replaces the form with a short thank-you and a WhatsApp link.

## 3. Page 1 — Home

Sections, top to bottom (see `home-laptop.html`, `home-phone.html`, `home-tablet.html`):

1. Header.
2. **Upper front (approved, unchanged from live ekaahk.com):** harbour banner; laptop: text over left gradient; phone: banner strip `aspect-ratio 2.2/1` then text. Eyebrow `HONG KONG`, H1 `EKAA Hong Kong`, lead "Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops, now in Hong Kong."
3. **Where would you like to start?** Five ways in, always open: DECODE, HYPNOTHERAPY, TASSO, FAMILY CONSTELLATION, WORKSHOPS. Each: line-art illustration (designer; 160px circle laptop / 84px phone, radial white→tint), an "I want to…" line in Lora, label + arrow. Laptop: `grid auto-fit minmax(220px,1fr)` columns divided by gold hairlines. Phone: rows with gold hairlines. Lines are data (TASSO line and Family Constellation line still pending → fall back to the label only).
4. **EKAA in numbers:** plum-deep band, italic line "A community that has grown one person at a time.", six stats `COUNTRY · CITY · CENTER · TRAINERS · THERAPISTS · USERS` in gold-light Lora numerals. Values from site settings; **hide the band if no values**.
5. **Welcome to EKAA:** eyebrow `A WORD FROM OUR FOUNDER`, heading, founder video (max 980px, 16/9, soft shadow), caption "Yuvraj Kapadia, Founder-Director". Video URL pending → show poster with play disabled, never an empty box.
6. **Glimpses of EKAA:** heading + sub, photo row (laptop 300/600/300 + prev/next; phone/tablet `flex-wrap` + `max-height` so only whole photos show). Hidden until photos exist.
7. What People Say.
8. Footer.

Phone/tablet also: bottom tab bar. Laptop/desktop: WhatsApp float.

## 4. Page 2 — Programme family page (Hypnotherapy)

Route `/hypnotherapy`. See `hypnotherapy-laptop.html`, `hypnotherapy-phone.html`, `hypnotherapy-tablet.html`.

1. Header (Hypnotherapy active).
2. **Opening band** (harbour image, slim): breadcrumb `Home · Hypnotherapy`; H1 `Integrated Clinical Hypnotherapy`; lead "A 26-day career path to become a certified clinical hypnotherapist in Hong Kong. Five levels, each complete in itself, taking you from your first hypnotherapy course to professional certification."; facts `26 days of training · 5 levels · 1 professional certification`; buttons `Start with Level 1` (plum, scrolls to #l1) and `Ask us on WhatsApp` (outline; phone has only the first); small keyword line in sail-deep. The 26 is computed from the levels' durations (2+5+5+6+8), not typed.
3. **Levels 1–5 only.** No TTP, no Born Again on this page.
   - Laptop: open sections, no boxes. Each: gold Lora numeral `01`, eyebrow `LEVEL 1 · 2 DAYS`, H2 name (Lora 32), intro, `WHAT YOU LEARN` + points in **two columns**, outline `Know more →` pill; media (video/thumbnail, 4:3, radius 20, soft tint bg, play disc) in a 400px right column, vertically centred; hairline between sections; gap 36px.
   - Phone/tablet: compact cards, **all on `--card` cream** (no white, no tints), radius 18: thumbnail 118px left (white, play badge) · `Level 1` (Lora 22) + sub-line `Basic Course` + `DURATION 2 DAYS` pill; hairline; `View details ▾` / `Hide details ▴` toggles intro + points; outline `Know more →`. Level 1 open by default, others closed.
4. **The healing sessions between levels** (centred text, gold rule): the ekaaindia note verbatim; HK fee line hidden until supplied.
5. What People Say.
6. Footer (+ tab bar / float as above).

Reuse for DECODE and TASSO: same template; DECODE groups its items as "Levels 1–4" then "DECODE for…"; TASSO shows Modules 1–6. Only programmes EKAA HK runs are published.

## 5. Page 3 — Programme detail page (Level 1)

Route `/hypnotherapy/level-1`. See `level1-laptop.html`, `level1-phone.html`, `level1-tablet.html`. **Information and schedule only.** No video, no testimonials, no "next level" box.

1. Header.
2. **Opening band:** breadcrumb `Home · Hypnotherapy · Level 1` (phone: `‹ Hypnotherapy`); H1 `Level 1: Basic Course`; one-line description; **fact chips** on cream: `2 days · Level 1 of 5 · Certificate on completion · No experience needed` (Level 2+ : last chip = `Requires Level 1`); buttons `I'm Interested` (plum → #interest-form) and `Ask on WhatsApp` (laptop only).
3. **The information.** Laptop: three columns — `What you'll learn` (open list) · `Course benefits` card (two groups with uppercase sub-heads) · `Curriculum` card (13 numbered modules, `13 modules over 2 days`). Phone/tablet: `What you'll learn` open; then two cream accordion cards `Course benefits` (open by default) and `Curriculum` (closed) with the same `View details` toggle.
4. **Upcoming Level 1 sessions in Hong Kong — table.**
   Laptop columns: `PROGRAM · EVENT · DATE · LOCATION · TRAINER · PARTICIPANTS · FEES · [Enquire]`. Gold top rule, uppercase secondary labels, hairline rows, event in Lora, date bold with `time · mode` under it, fee in hull 600, outline `Enquire` pill.
   Phone/tablet: compact 4-column table `DATE · WHERE · FEES · →` (date+time / venue + `mode · trainer` / fee / arrow); programme and event stated once above the table. Show **5 rows**, then `Showing the next 5 dates · Show all dates ▾`.
   Under the table: "No date that suits you? Leave your number below and we'll tell you when the next batch opens. Full schedule →".
   **If no sessions:** show the heading and one line "Dates for Hong Kong will be announced soon — leave your details below." No empty table.
5. **I'm interested in Level 1** form (section 2 above). Laptop: centred card max 720px, three inputs in a row. Phone: stacked.
6. Footer (+ tab bar / float).

Same template serves Levels 2–5, Born Again, TASSO modules, DECODE items. Workshops get a shorter variant later.

## 6. Content model (CMS)

Keep the current file-based `content/` for now **but shape it exactly like the CMS collections below**, so moving to Payload later is a data import, not a rewrite. One JSON/TS file per collection.

- **programmeFamily**: slug, name, navLabel, headline, lead, keywords[], noteTitle, noteBody, order, published.
- **programme**: slug, family, levelNumber, shortName (`Level 1`), name (`Basic Course`), fullName (`Level 1: Basic Course`), durationDays, description (one line), factChips[], prerequisite, cardIntro, cardPoints[], learn[], benefits[{title, points[]}], curriculum[], thumbnail, videoUrl, order, published, seoTitle, seoDescription.
- **session**: programme, dateStart, dateEnd, timeStart, timeEnd, timezone (`Asia/Hong_Kong`), mode (`on-site`|`virtual`), venue, trainer, participants (`Not Limited` | number), feeHKD, status (`open`|`closed`|`full`), published.
- **trainer**: name, photo, levels[], phone, bio, teachesInHK.
- **testimonial**: name, programme, level, videoUrl, poster, quote, showOnHome.
- **glimpse**: image, alt, order.
- **siteSettings**: whatsappNumber, email, phone, address, hours, socials{fb, ig, in}, stats{country, city, center, trainers, therapists, users}, founderVideoUrl, studentPortalUrl.
- **enquiry** (written by the site): name, phone, email, programme, sourcePage, createdAt, status.
- **homeIntents**: label, line, href, illustration, order (the five "ways in").

## 7. SEO and discoverability (every page)

- Unique `<title>` and meta description per page from the content model (e.g. "Level 1 Hypnotherapy Course in Hong Kong | EKAA Hong Kong").
- One H1 per page; headings match how people search ("What you'll learn", "Upcoming Level 1 sessions in Hong Kong").
- JSON-LD: `Organization` (site), `Course` on every programme page (name, description, provider EKAA Hong Kong, `hasCourseInstance` for each published session with startDate, location/online, offers in HKD when a fee exists), `BreadcrumbList`.
- Open Graph image per page (fallback `public/assets/media/og-image.jpg`).
- `next/image` for all media, explicit width/height, lazy below the fold; hero images `priority`.
- Sitemap and robots; canonical URLs; `lang="en-HK"`.

## 8. Accessibility and performance

- All controls ≥ 44px tap targets on phone; visible focus rings in plum.
- Accordions are `<button aria-expanded>` controlling a region; tables are real `<table>` on laptop (with `scope` on headers); the phone compact table is also a `<table>`.
- Lighthouse mobile ≥ 90 on Performance, Accessibility, SEO for all three pages.
- No layout shift from fonts or images (reserve space).

## 9. Still pending from EKAA (do not invent)

TASSO "I want to…" line · approval of the Family Constellation line · founder video URL · Hong Kong numbers (or decision to use global) · Hong Kong photos for Glimpses · testimonials · HK sessions (dates, venue, trainer, HK$ fee) · HK phone and hours · HK healing-session fee · exact certificate name · thumbnails for Levels 2–5 (designer) · five line-art illustrations (designer).

## 10. Acceptance

For each page, at 390, 834, 1440 and 1920: screenshot the full page (scroll so lazy images load) and compare against `docs/mockups/`. Spacing within ±4px, same colours, same copy. Then run `npm run build`, `npm run lint`, Lighthouse mobile. Report differences honestly rather than adjusting the mockup.
