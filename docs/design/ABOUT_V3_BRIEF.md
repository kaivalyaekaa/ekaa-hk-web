# About page v3 — placeholders only

**Page:** `/about` (`ekaa-hk-web`, Next.js 16 App Router, CSS modules). One page, one address.
**Goal:** the new About layout with a placeholder in **every** content slot. No real text, no names, nothing about the directors, no real photos, numbers or logos. EKAA's content is filled in later, slot by slot, without touching the layout.

This brief replaces every earlier About plan. Ignore anything in `docs/design/about-later/`.

---

## 1. Rules

1. Inside `<main>`, the page title, the description and the JSON-LD of `/about`, none of these may appear: Yuvraj, Abhishek, Kapadia, Priya, director, founder, CHII, TASSO, HSBC, Fidelity, TAJ, or any real number, year or affiliation name.
2. Use only the placeholder words in section 3. Do not write other copy, and no lorem ipsum.
3. Do **not** edit or delete `content/about.ts`, `components/AboutStory/*` or `components/AboutDirectors/*`. The page stops importing them; they stay for later.
4. Do not touch `Header`, `Footer`, `BottomBar`, `SiteNotice`, `WhatsAppFloat`, `StatsStrip`, `app/globals.css`, the home page or any other page.
5. No new packages. Do not start, stop or restart the dev server. Do not push or deploy.
6. Never commit `next-env.d.ts`, `.env.local`, `/data/` or `tmp-shots/`. Never edit `../ekaa-hongkong`.
7. Light colours only. No animation or scroll effects.

---

## 2. Reference pictures — `docs/design/about-v3/`

`laptop-1440`, `phone-390`, `tablet-820`, `desktop-1920`, each as `.html` and `.jpg`. They are the source of truth for sizes, spaces and colours: open the HTML and read values with the inspector. Copy the look, not the markup. The header, notice, footer and bottom bar in them are only context; the real ones do not change.

---

## 3. Slots and their placeholder words

New file `content/aboutPage.ts`. Every slot is `{ value: null, placeholder: "…" }`; the page renders `value ?? placeholder`. Photos and logos are `{ src: null, alt: "", label: "…" }`; with no `src` the page draws an empty slot. Lists (`people`, `numbers`, `milestones`, `photos`, `logos`) are arrays.

| Slot | Placeholder |
|---|---|
| `heading` | Main heading *goes here* (last two words italic, `--plum`, never split over two lines) |
| `opening` | The opening paragraph goes here. In two or three short sentences it says what EKAA is and who it is for, so that a visitor wants to read on. |
| `whoHeading` | A short heading goes here |
| `whoText1` | The first paragraph about the institute goes here. Three or four sentences: how it began and what it does today. |
| `whoText2` | The second paragraph goes here. Two or three sentences: what makes the training different, and the link to Hong Kong. |
| `people` × 3 | photo slot · Name · Role · One line about this person |
| `numbers` × 6 | 00 · Number label |
| `quotePhoto` | Large photo |
| `quote` | A short quote goes here. One or two sentences, in the person’s own words. |
| `quoteBy` | Name and role |
| `vision` | The vision goes here, in one sentence. |
| `mission` | The mission goes here, in one sentence. |
| `values` | Three to five values go here. |
| `milestones` × 4 | Year · What happened that year |
| `photos` × 3 | Photo 1 · Photo 2 · Photo 3 |
| `affiliationsHeading` | A heading for the affiliations goes here |
| `logos` × 7 | Logo |
| `closingHeading` | A closing line goes here |
| `closingText` | One sentence that invites the visitor to register. |

Fixed words (section labels and working controls, not slots): `About EKAA`, `Who we are`, `Our people`, `Vision`, `Mission`, `Values`, `Our story`, `Glimpses of EKAA`, `Our affiliations`, `Register your interest`, `Upcoming Programs →`, `Contact us →`.

Every slot element carries `data-slot="<name>"` and, while empty, `data-empty`.

---

## 4. The page, top to bottom

1. **Opening** — eyebrow `About EKAA`, `<h1>` heading, opening paragraph in large Lora. Hong Kong watercolour (`hk-banner-*`), top-right corner only (blossom, sun, crane), decorative. On phone it is a 92px strip above the eyebrow.
2. **Who we are** — eyebrow, `<h2>`, two paragraphs in the same large Lora.
3. **Our people** — from 1100 up, a column to the right of block 2 (same top edge): three rows of a 92px round slot, name, role, one line. Tablet: three photo slots in a row under block 2. Phone: a list with 78px round slots.
4. **Hong Kong strip** — the same watercolour, bottom part only (skyline, junk, water; the crane must not show), with the six numbers: 3 × 2 on the left from 1100 up, one row under it on tablet, 3 × 2 under it on phone.
5. **Quote** — large photo slot left, quote right (gold opening mark, italic Lora, name and role under it). Phone: photo above, quote below.
6. **Vision · Mission · Values** — soft rose band, three columns with thin lines between them. Phone: stacked, gold hairlines.
7. **Our story** — four stops on a gold line with plum dots. Phone: a simple list, year on the left.
8. **Glimpses of EKAA** — three 16:9 photo slots in a row. Phone: one row that scrolls sideways (CSS scroll-snap, no script).
9. **Our affiliations** — soft lilac band, eyebrow, `<h2>`, seven logo slots: one row from 1100 up, four columns below.
10. **Closing** — warm band, `<h2>`, one sentence (hidden on phone), the button (`.btn--p3`, `href="/#register"`, `data-open-register`), then links to `/schedule` and `/contact`. The band meets the footer with no gap, as on the home page.

Empty photo slot: `linear-gradient(135deg, var(--tint-plum) 0%, #EADBEA 100%)`, a thin image icon and its label in `--plum`, rounded corners, soft shadow. Round slot: same fill, person icon, 3px white ring. Logo slot: `rgba(255,255,255,.7)`, radius 14. **No dashed borders, no outlined boxes, no card frames around text.**

Breakpoints as on the home page: phone `<700`, tablet `700–1099.98`, laptop `≥1100` (wrapper `var(--container-inner)`, side space 40px); type steps up once more from 1680. Phone and tablet use `var(--gutter)` or the 692px centred column shown in the tablet picture. All colours through the existing variables. No `!important`.

---

## 5. Code

- `components/About/AboutView.tsx` + `AboutView.module.css` (server component). `app/about/page.tsx` renders it with the existing Header / Footer / BottomBar / WhatsAppFloat. Remove `app/about/page.module.css` once nothing uses it.
- Metadata: title `About EKAA`, description `About EKAA Hong Kong.`, same canonical and OG image. While any slot is empty, also `robots: { index: false, follow: true }`; compute this from `content/aboutPage.ts` so it switches off by itself when all slots are filled. Keep the Organization JSON-LD.

---

## 6. Check script — `tools/check-about.mjs`

Model it on `tools/check-home-v4.mjs` (settle helper, PASS / FAIL lines, non-zero exit on FAIL). Uses the dev server that is already running. Widths 344, 360, 390, 430, 700, 820, 1024, 1100, 1280, 1440, 1920.

1. Status 200, zero console errors, no horizontal scroll at any width.
2. None of the words in rule 1 appear in `<main>`, title, description or JSON-LD.
3. Slot counts: people 3, numbers 6, milestones 4, photos 3, logos 7, every other slot 1; all `data-empty`; each shows its placeholder words exactly.
4. `robots` meta contains `noindex`.
5. From 1100 up the people column is to the right of the story, tops within 40px; below 1100 it is under the story.
6. The opening paragraph is fully visible at 1440×810 and at 390×844 (above the 68px bottom bar).
7. Height of `<main>`: ≤ 3150 at 1440, ≤ 3250 at 390, ≤ 3200 at 820, ≤ 3350 at 1920.
8. One `<h1>`; register button has `data-open-register`; links go to `/schedule` and `/contact`; closing band meets the footer from 1100 up.
9. Full-page screenshots at 390, 820, 1440, 1920 into `tmp-shots/`.

---

## 7. Commits (local only)

1. `11. About v3 — placeholder slots and content file`
2. `12. About v3 — page layout for phone, tablet, laptop, desktop`
3. `13. About v3 — check script, design references`

Commit 3 includes this brief and `docs/design/about-v3/` only, nothing else from `docs/design/`.

Then report: PASS / FAIL totals of `check-about.mjs` and `check-home-v4.mjs`, `<main>` heights at the four widths, commit hashes, and anything you could not do exactly as written. Do not push.
