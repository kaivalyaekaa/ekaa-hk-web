# EKAA Hong Kong website — Build brief, Part 3 (redesign of all main pages)

Read this whole file before changing anything. It builds on `docs/BUILD_BRIEF.md` and `docs/BUILD_BRIEF_PART2.md`; where they disagree with this file, this file wins.

Visual reference for every page is in `docs/design-reference/` (read its `README.md` first). For how a page looks, the reference HTML wins. For behaviour, content rules and what must stay hidden, this brief wins.

## 0. Rules that still apply (do not break any of these)

1. Never modify `../ekaa-hongkong` (the live site).
2. Never start, restart or stop the dev server. Kaivalya runs `npm run dev` himself. Never kill all node processes.
3. `rm -rf` only inside this project, and only after asking.
4. Never invent content: no made-up text, numbers, testimonials, fees, dates, venues, trainer names or health claims. Content that is pending stays hidden; visitors never see a placeholder or bracketed text.
5. Never carry over INR prices, Indian addresses, +91 phone lines or India session and trainer lists.
6. `data/enquiries.json` holds visitors' personal details: never commit it, never serve it.
7. Never push git. Commit locally only, in small commits.
8. Do not touch the git repository in the home folder (`C:\Users\Kaivalya T V`).
9. Use `logo.png`, never the SVG logos.
10. Do not ask for broad permissions (`curl *`, `node *`, `npm install *`, `Stop-Process *`, editing your own settings). Ask for one specific command at a time.
11. No new npm dependencies unless this brief names them. Part 3 needs none.

## 1. What Part 3 changes

Part 2 built a `/programmes` hub and a header menu from an earlier plan. Both are replaced. Every page below gets the new design. Keep the existing URLs; if a page listed here has no route yet, add it following the project's existing conventions.

| Page | Reference files |
|---|---|
| Home `/` | `home-phone`, `home-tablet`, `home-laptop` |
| Programmes roadmap `/programmes` | `programmes-phone`, `programmes-laptop` |
| Hypnotherapy landing | `hypnotherapy-*` |
| Hypnotherapy Levels 1–5 (one template) | `hypnotherapy-level-*` (Level 1 shown) |
| Born Again | `born-again-*` |
| DECODE landing | `decode-*` |
| DECODE Levels 1–4, the four free awareness sessions, Masterclass (one template) | `decode-level-*` (Level 1 shown) |
| TASSO landing | `tasso-*` |
| TASSO Modules 1–6 (one template) | `tasso-module-*` (Module 1 shown) |
| Workshops landing | `workshops-*` |
| Each workshop (one template) | `workshop-page-*` (Family Constellation shown) |
| Schedule `/schedule` | `schedule-phone`, `schedule-phone-calendar-open`, `schedule-tablet`, `schedule-laptop` |
| About | `about-*` |
| Contact | `contact-*` |
| Header menu, video pop-up, phone tab bar | `header-programmes-menu-open`, `video-popup-*`, `phone-first-screen-with-tab-bar` |

Not designed yet, so out of scope: Find a therapist, Meet our trainers, the INSIGHT magazine page, Blog, Books, Privacy, Terms. Leave those pages as Part 2 built them, but give them the new header, footer and phone tab bar.

## 2. Design language

**Colours.** Paper `#FBF7EE` (page background), ink `#1C1917` (body text on the newer pages; `#2C2C2A` on the programme pages), secondary text `#4A443E` / `#6A6258`, plum `#6E2D79` (buttons, links, accents), deep plum `#55205F` (table heading bar), hull `#6A1D04` (main headings), rose `#A84B45` (eyebrows, "heal yourself" accents), sail `#D36C67`, gold `#C9A878` and deep gold `#B8925A` (hairlines, rims), lilac `#F4ECF6`, rose tint `#FBEAE8`, WhatsApp green `#25D366`. No dark blocks except the table heading bar.

**Type.** Lora for headings, names and large statements; Source Sans 3 for everything else. Load both with `next/font` (or however Part 1 loads fonts), not a `<link>` to Google.

**No boxes.** No cards, tiles, panels or bordered containers. Separate things with space and 1px hairlines. The only filled shapes are buttons, small pills (fees, counts), the table heading bar and the banner image.

**Shared pieces** (build each once, reuse everywhere):
- Medallion: a round, gold-rimmed disc with a line icon or roman numeral inside. Sizes and the layered gradients are in the reference HTML.
- Buttons: filled plum pill (primary), white pill with a 1.5px plum outline (secondary), green pill (WhatsApp). Minimum height 44px on phone.
- Fee pill, "Enquire" outline button, and the play button beside a trainer's name.
- Interest form: underline-style fields.
- Paper grain overlay (the `.grain` rule in the reference HTML).

**Motion.** Use only what the reference HTML shows: lines that draw themselves, a point of light travelling along a line, soft ripples, a slowly turning pattern, the map sequence. Rules for all of it:
- Play the "build" part once, when the section is about 40% in view (IntersectionObserver). The mockups loop every 14–18 seconds only so the designer could watch them; the real site must not loop the build.
- Ambient motion (ripples, twinkles, travelling lights) may continue after the build.
- With `prefers-reduced-motion: reduce`, show the finished state with no animation.
- CSS animations only; no animation library.

**Breakpoints.** Phone: below 700px, one column. Tablet: 700–1099px, the phone layout with some sections side by side (see the tablet references). Laptop: 1100px and up, the laptop layout. Desktop (1600px and up): the laptop layout with content centred at its maximum width; full-width bands stay full width. Design for phone first: most visitors are on phones.

## 3. Site-wide

**Header, laptop and desktop.** Logo, then Home · Programmes ▾ · Workshops · About · More ▾, then a Schedule pill and a Login button (links to `https://www.ekaa.global/studentportal/login`). Programmes opens the panel in `header-programmes-menu-open`: "Become a therapist" (Integrated Clinical Hypnotherapy, Born Again, TASSO), "Heal yourself" (DECODE, DECODE awareness sessions, Workshops & retreats) and a link to the full roadmap. More holds the remaining pages (Contact, and the out-of-scope pages that exist). The menu must work with keyboard and close on Escape and outside click. Mark the current page.

**Header, phone and tablet.** Logo, Schedule pill, login icon, menu button. The menu button opens a full-height menu with the same links.

**Phone and tablet tab bar.** Fixed to the bottom: Home, Programmes, Schedule, Chat (WhatsApp). Mark the current tab. Add bottom padding to pages so the bar never covers content.

**Footer.** As in the references: artwork band, logo, `support@ekaa.global`, social links, copyright, Terms and Privacy.

**WhatsApp.** Every WhatsApp link uses the number in site settings. The mockups show a +91 number; do not hard-code it anywhere.

## 4. Pages

### 4.1 Home
Sections in order: (1) hero with the harbour artwork, "Hong Kong" eyebrow, "EKAA Hong Kong", the intro line, buttons "Explore programmes" (→ `/programmes`) and "Schedule" (→ `/schedule`); (2) "Where would you like to start?" with five lines, each linking to its programme; (3) "Upcoming dates"; (4) "EKAA around the world"; (5) "Welcome to EKAA" founder video; (6) HEAL and INSIGHT, then "Meet our trainers"; (7) "Glimpses of EKAA"; (8) "What people say".

- **Where would you like to start?** Text and order exactly as in the reference. Two lines still need EKAA's approval and are listed in section 7; show them as written.
- **Upcoming dates.** The next sessions from the shared sessions data (section 5): two on phone, three on laptop, in the formats shown, with "Full schedule →". If there are no sessions, hide the whole section.
- **EKAA around the world.** Build the map from `docs/design-reference/data/world-map.json` as an inline SVG. Copy that file into the project's content folder and add the six figures to it (6 countries, 27 cities, 7 centres, 70 trainers, 457 therapists, 14,122 users). Sequence, once, when in view: branch countries fade in while "Countries" counts up; main centres appear one by one, each with a line drawn from Hong Kong, while "Centres" counts; the gold dots appear one by one while "Cities" counts; Trainers, Therapists and Users count during the same period. Numbers tick in whole digits (see the `.ods` strips in the reference; a small script that counts up is also fine). Afterwards: rings keep spreading from Hong Kong, each gold dot sends out a soft ring, and a light travels along each line. Hong Kong is the largest marker and is labelled. Keep the legend. The numbers must be real text for screen readers.
- **Founder video.** The still with a play button; opens the shared video pop-up. If no video is configured, hide the section.
- **HEAL.** Drawing, the word, "Do you feel it would be good to take some help?", button "Find a therapist near me" (phone: "Find a therapist"). It links to the therapist page if Part 2 built one; otherwise to Contact.
- **INSIGHT.** Drawing, the word, "EKAA's Monthly News Magazine", a button named after the current issue, and "Past issues". Show this row only if a current issue is configured (title and a PDF or link); otherwise hide it.
- **Meet our trainers.** One line linking to the trainers page if Part 2 built one; otherwise hide it.
- **Glimpses of EKAA.** A swipeable row of photos read from a folder or list in content. With no photos, hide the section.
- **What people say.** Video stories from content. With none, hide the section.

### 4.2 Programmes roadmap `/programmes`
Two paths. Phone shows one path at a time behind two tabs; tablet and laptop show both. Follow the references for the flowing double lines, medallions and the travelling light.
- **Become a therapist:** Integrated Clinical Hypnotherapy (Levels 1–5) and TASSO are both certification courses and both are valid places to start; a student may do either or both. Born Again opens after Hypnotherapy or after TASSO and is shown as a quieter, later step. Never show Born Again as a starting point.
- **Heal yourself:** a free DECODE awareness session, then DECODE Levels 1–4, then Workshops. Family Constellation sits under Workshops.
- Closing block: "Not sure which path is yours?" with WhatsApp and Enquire.

### 4.3 Hypnotherapy, DECODE, TASSO, Workshops landings
Each follows its reference: hero, the levels or modules as one flowing journey with medallions, a "Watch" link on every level, module and workshop that has a video (opens the shared video pop-up), "What people say", the sessions block for that programme (section 5), and the interest form (section 6). Text comes from the content files Part 2 already uses (`docs/content-source/`). Programme-specific points:
- Hypnotherapy: five levels, then final certification, and the note about healing sessions.
- DECODE: four levels, then the free awareness sessions and the Masterclass.
- TASSO: six modules, then "After TASSO: Born Again opens to you".
- Workshops: Family Constellation featured first, then the others. Show only workshops marked as running in Hong Kong.

### 4.4 Level, module and workshop pages
One template per family, following `hypnotherapy-level-*`, `decode-level-*`, `tasso-module-*`, `workshop-page-*`: hero with facts, "Watch video" button (phone: a button in the hero, no inline player; laptop: the still above the form), what you learn, benefits, curriculum (only where the content file has one), next level or module, sessions block, interest form. Hide any block whose content is empty. The DECODE awareness sessions and Masterclass use the DECODE level template without benefits or curriculum.

### 4.5 Born Again
Follow `born-again-*`: hero with the arch and medallion, who can join (after Hypnotherapy or TASSO), what you learn, benefits, sessions block, interest form.

### 4.6 Schedule
- **Banner slot** above everything else: a carousel of event banners with arrows and dots, read from content (a wide image for laptop, a roughly 16:9 image for phone, alt text, optional link). With no banners, hide the slot. The banner in the mockup is a sample.
- **Search box:** filters the list as you type, across programme, event and trainer.
- **Calendar.** Laptop and desktop: two months side by side, always visible, with arrows to move by month; on the left of it "Upcoming dates" with the count, the search box and a summary of the picked date. Phone and tablet: the calendar is folded behind one line, "Pick a date from the calendar", and opens one month. Days with a session are shaded; a course that runs several days is one band; today has a gold ring. Picking a shaded day highlights that session in the list (lilac background and a plum bar on its left), scrolls it into view and shows it in the summary. Picking it again clears it.
- **List.** Laptop, desktop and tablet: a table with a deep plum heading bar and white headings, in this order: Program, Event, Date, Location, Trainer / Instructor, Participants, Program fees, Action. On tablet, Program sits above the event name in one cell. Phone: each session stacked (programme, event, date with the fee beside it, timings, location, trainer with play button, seats, Enquire), five at first, then "Show all N dates".
- **Date cell:** the date with year and no weekday ("12 Dec 2026", "19 – 20 Dec 2026"); under it only the timings, one line per slot.
- **Action:** "Enquire" for now. It scrolls to the form at the bottom with that programme preselected.
- **Bottom:** "No date that suits you?" with the form and WhatsApp.
- **Empty state:** with no sessions, show a short line that new dates will be announced, plus the form.

### 4.7 About
Follow `about-*`. Vision and Mission; "Meet our directors" with all three directors shown identically (same photo size, same layout, first paragraph then "Read more"), in the order Yuvraj Kapadia, Abhishek Kapadia, Priya KP; "Our affiliations" with logo, name, one-line description (hidden on phone) and website link; buttons "Our programmes" and "Contact us". Text is in `docs/content-source/about.md`, word for word.

### 4.8 Contact
Follow `contact-*`. Phone: WhatsApp, email, social links and other EKAA websites first, then the form. Laptop: form left, details right. Form fields: name, phone/WhatsApp, email, programme (optional), message (optional), consent tick box (required). Hong Kong address, phone and hours stay hidden until they exist in site settings; no map until there is an address. Never show the India office details.

## 5. Sessions data and the shared sessions block

One source of sessions feeds the Schedule page, Home "Upcoming dates" and the sessions block on every programme, level, module and workshop page. If Part 2 already has such a source, extend it; do not create a second one. Each session needs: programme, event, one or more slots (date or date range, start and end time, and whether on-site or online), location, trainer, trainer intro video (optional), participants text, fee text, and whether registration is closed.

- Production data starts empty. Do not put the mockup's sample dates into it.
- So the pages can be checked, add a separate sample file with the nine sample sessions from `schedule-laptop.html`, loaded only when `NODE_ENV` is `development`. It must not be part of a production build.
- A programme page shows only its own sessions: the next one in full, later ones as one-line rows that open on tap (phone), or the table (laptop). With no sessions it shows "No date that suits you?" and the form.
- A session with no fee shows no fee pill. "Free" shows the rose pill.

## 6. Forms

- Every interest form posts to the enquiry handler Part 1 built. Keep its validation and storage rules.
- Programme forms have a dropdown as the first field: Hypnotherapy "Which level are you interested in?", DECODE "Which level or session are you interested in?", TASSO "Which module are you interested in?", Workshops "Which workshop are you interested in?". Options come from the published pages of that programme, plus "Not sure yet". The Schedule form's dropdown lists the programmes.
- Labels must be real labels for screen readers, not placeholders alone.

## 7. Content still waiting on EKAA

Add each item to `docs/CONTENT_NEEDED.md` and build so that supplying it later needs no code change.

- Sessions: real Hong Kong dates, times, venues, trainers, fees.
- Event banners (two sizes each).
- World map: the real list of branch countries, main centres and cities. The positions in `world-map.json` are approximate, and only two of the six countries are shaded.
- Whether the six figures are the ones to show on the Hong Kong site.
- Home lines to approve: "I want to train in Transpersonal Regression Therapy." (TASSO) and "I want to understand and heal the patterns that run in my family." (Family Constellation).
- Founder video, level, module and workshop videos, trainer intro videos, and student stories.
- Hong Kong photos for Glimpses.
- INSIGHT: current issue and past issues.
- Hong Kong WhatsApp number, office address, phone and hours.
- Health-claim wording already flagged in Part 2 (Family Constellation, Insomnia, Hypnotherapy Level 5).
- Which title to use: "Yuvraj Kapadia" or "Dr. Kapadia".

**Pictures to fetch from EKAA's own site** (ask Kaivalya before each download, one command at a time, and save under `public/assets/`):
- HEAL drawing `https://ekaaindia.com/heal-illustration.png`, INSIGHT drawing `https://ekaaindia.com/news-magazine.png`
- Directors `https://ekaaindia.com/about/yuvraj.png`, `https://ekaaindia.com/about/abhiskhek.png` (spelt this way on the site), `https://ekaaindia.com/about/priya.png`
- Affiliation logos `https://ekaaindia.com/affiliation-1.png` to `affiliation-7.png`, in the order listed in `about.md`

## 8. Quality bar

- Semantic HTML, one `h1` per page, keyboard access for the menu, calendar, tabs, pop-up and "Read more".
- No horizontal scrolling at 360px wide. Tap targets at least 44px high on phone.
- Images through `next/image` with real alt text; decorative artwork has empty alt.
- The static build must still succeed, and no page may show bracketed or sample text in a production build.

## 9. How to work

1. Read this brief, the README in `docs/design-reference/`, and the existing code. Write a short plan to `docs/PART3_PLAN.md` and wait for Kaivalya's go-ahead.
2. Build in this order, committing after each: shared pieces and site-wide header, footer and tab bar; sessions data and block; Schedule; Programmes roadmap; the four landings; level, module and workshop templates and Born Again; About; Contact; Home.
3. After each stage run the project's lint and build commands, and fix what they report.
4. When everything is done, refresh the screenshots with the existing screenshot tool (ask before running it) and write `docs/PART3_REPORT.md`: what was built, what is hidden and why, anything that differs from the reference and the reason, and what Kaivalya should check by hand.
