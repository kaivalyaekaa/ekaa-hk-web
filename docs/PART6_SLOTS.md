# Live image slots — authoritative catalogue

Every image the site can render today, in the shape the graphic designer
will work from. Each row lists the file name pattern, exact pixel size,
format, which component renders it, and what the page shows when the
file is absent.

Rule across every slot: **a missing file never produces a broken-image
icon.** The component either omits the `<Image>` element entirely (slot
unset) or falls back to a designed state that reads as deliberate.

---

## Globals

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `hk-banner-2000.jpg` + `-1500.webp`, `-1000.webp` | 2000×669 | JPG + WebP | Every header hero (`HomeHero`, `DetailBanner`, every family hero) | Blocking — the page can't render without it. Ships today. |
| `hk-footer-2000.jpg` + `-1500.webp`, `-1000.webp` | 2000×740 | JPG + WebP | `Footer` | Blocking — ships today. |
| `og-image.jpg` | 1200×630 | JPG | Every page's `<meta property="og:image">` | Social preview falls back to no image. Ships today. |
| `logo.png` | 178×240 | PNG transparent | `Header`, `Footer` | Blocking — ships today. |
| `favicon-32.png`, `apple-touch-icon.png` | 32×32, 180×180 | PNG | Browser tabs, iOS home-screen | Browser default. Ships today. |

## Home — hero and founder

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `yuvraj-kapadia-{400,600,900,1200}.jpg` + `-{400,600,900,1200}.webp` | up to 1200×800, 3:2 | JPG + WebP | `WelcomeFounder` | Blocking — ships today. |

## Home — "Where would you like to start?" (five circles)

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `start-decode.png`, `start-hypnotherapy.png`, `start-tasso.png`, `start-family-constellation.png`, `start-workshops.png` | 600×600 | PNG transparent | `HomeStarts` — rendered only when the matching `HomeIntent.mark` field is set | **Empty gold ring**, no broken icon. The `<Image>` is not in the DOM until `mark` is set in `content/homeIntents.ts`. |

## Home — EKAA around the world

No image files. Geometry lives in `content/world-map.json`; `HomeMap`
draws the land / borders / highlighted countries and the dots inline
as SVG.

## Home — HEAL and INSIGHT

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `heal.png` | 900×900 | PNG transparent | `HomeHealInsight`, rendered only when `siteSettings.homeImages.heal` is set | HEAL card renders text-led (eyebrow, title, lead, CTA); the mark slot is simply absent, no gap. |
| `insight.png` | 900×900 | PNG transparent | `HomeHealInsight`, rendered only when `siteSettings.homeImages.insight` is set | Same as HEAL — INSIGHT card renders text-led; the mark slot is absent. |
| `insight-cover.jpg` | 1000×1294, 3:4 | JPG | `HomeHealInsight`, rendered only when `siteSettings.insightIssue.coverImage` is set | No cover thumbnail; the issue reads as title + "Read this issue" button alone. The whole INSIGHT card also hides when `insightIssue` is unset. |

**Design note:** `heal.png` and `insight.png` are **line-art illustrations**
that match the plum/rose palette (EKAA India uses the same style at
`ekaaindia.com/heal-illustration.png` and `ekaaindia.com/news-magazine.png`
— reference only, do not reuse). They render around 180-240px on screen,
so lines need to stay readable at that size. `insight-cover.jpg` is a
photograph of the current magazine cover, not an illustration.

## Home — Glimpses of EKAA

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `glimpse-01.jpg` … `glimpse-08.jpg` | 1200×800, 3:2 | JPG | `GlimpsesStrip`, rendered only when `content/glimpses.ts` has entries | **The whole section hides.** `GlimpsesStrip` returns null when the list is empty, and the Home layout closes up with no gap. |

Entry shape documented in `content/glimpses.ts` — each glimpse has
`{ id, image, alt, order }`. Faces must be people who have agreed to
appear; alt text must describe the photo (not decorative alt).

## Home — What people say

No image files. `TestimonialStrip` renders quotes with names; no
headshots. Hides entirely when no testimonials have `showOnHome: true`.

## About — directors and affiliations

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `yuvraj-kapadia-{...}.jpg`, `abhishek-kapadia-{...}.jpg`, `priya-kp-{...}.jpg` | up to 1200×800, 3:2 | JPG | `AboutDirectors` (text-only until all three exist) | All three directors render text-only until every portrait exists — avoids one-director-with-photo-two-without. |
| `affiliation-1.png` … `affiliation-7.png` | ~400px long edge, under 60KB | PNG transparent | `AffiliationStrip` | Each row renders only existing files. 1-3 ship at correct size; 4-7 were resized in Part 5 §6.5. |

## Workshops — grid of mandalas

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `mandala-family-constellation.png`, `mandala-hidden-colors.png`, `mandala-the-quest.png`, `mandala-tamas.png`, `mandala-insomnia.png`, `mandala-fractals.png`, `mandala-koshas.png`, `mandala-the-labyrinth.png`, `mandala-circle-of-life.png`, `mandala-core-realignment.png` | 600×600 | PNG transparent | `WorkshopsGrid`, rendered only when the workshop's `mark` field is set | **Small coloured disc with dashed gold ring**, next to the workshop name and description — finished without a mandala. The mandala is additive; the disc does not depend on it.

Each disc wears a palette from `PALETTE` in `WorkshopsGrid.tsx` — plum,
rose, gold or hull. The mandala renders behind the ring at ~0.42 opacity
on dark palettes (~0.34 on gold) when present. Rendered size was 280-340px
on the earlier shelf; the Part 7 grid renders the disc at **~160px**
(phone, tablet and laptop all the same), same PNG spec — only the final
size changes. Lines need to stay readable at 160px.

**What happens to the old `family-constellation-{600,400}.jpg` and
`hidden-colors-{600,400}.jpg`?** They were the old `thumbnail` field's
targets on the retired `WorkshopsGrid`. They are no longer referenced on
`/workshops`. The individual workshop detail pages (`/workshops/<slug>`)
also do not render them today. They can be deleted from disk — see §
"Dead weight on disk" below.

## Programme detail pages

No per-programme image today. The header is always the shared
`hk-banner-2000.jpg` with text overlay; the body uses medallions
(`Medallion`, `MandalaBackdrop`), not photos.

See § "Recommendation: level-card thumbnails" below for whether that
should change.

## Schedule, Contact, Programmes hub, legal pages

No per-page image slots beyond the shared `hk-banner-2000.jpg` header.

## Therapist / Trainer / Franchisee directories

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `therapist-{name}.jpg`, `trainer-{name}.jpg` | 800×800, 1:1 | JPG | (Not yet — pages are unpublished) | N/A — pages hide until EKAA ships Hong Kong content. |

## Event banners

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `banner-{event}-2000.jpg + -800.jpg` | 2000×500 and 800×400 | JPG | (Not yet — no banner component) | N/A — planned for session-specific intake promos; not blocked today. |

---

## Level-card thumbnails (§4) — RESOLVED

Dropped. The decisive fact was that 7 of the 13 `thumbnail`/
`thumbnailAlt` values pointed at files that didn't exist — anything
that had re-imported the orphaned `FamilyLevels` component would have
rendered 7 broken-image icons, the exact bug we closed on Home this
morning.

What landed in the sweep:

1. `components/FamilyLevels/` deleted.
2. `Programme.thumbnail` and `Programme.thumbnailAlt` removed from
   the type in `lib/types.ts`.
3. All `thumbnail:` / `thumbnailAlt:` entries removed from
   `content/programmes.ts` (11 lines across 11 programmes — hypno
   L1-L5, l1-ttp, born-again, DECODE L1-L4).
4. Twenty asset files deleted from `public/assets/media/`:
   - `level-1-{400,600}.jpg + .webp`
   - `l1-ttp-{400,600}.jpg + .webp`
   - `born-again-{400,600}.jpg + .webp`
   - `family-constellation-{400,600}.jpg + .webp` (old workshops-grid)
   - `hidden-colors-{400,600}.jpg + .webp` (old workshops-grid)
5. Six other orphaned components deleted in the same pass
   (EnquiryForm, FamilyBanner, HomeIntents, HomeUpperFront,
   NumbersBand, ScheduleTable) — grep confirmed none had any
   external imports.

Programme pages now carry no photography beyond the shared harbour
header — this is deliberate, not an oversight. The journeys are
medallion-based and the detail pages use the shared
`hk-banner-2000.jpg` with text overlay.

If photo-per-level is ever wanted, the medallion-based journeys are
the wrong home — it would need a separate "Levels in detail" strip
below the journey. New design decision, not a drop-in slot.

---

## Where to make changes

- **Home line-art slots** (HEAL, INSIGHT, start-*.png): set the path in
  `content/siteSettings.ts` (for HEAL/INSIGHT) or `content/homeIntents.ts`
  (for start-*.png). The `<Image>` renders only when the path is set.
- **Workshop mandalas**: set `mark` on the workshop entry in
  `content/workshops.ts`.
- **Glimpses**: add entries to `content/glimpses.ts`.
- **INSIGHT issue**: set `siteSettings.insightIssue`. `coverImage` is
  optional within that block.
- **Director portraits, affiliation logos**: drop files at the given
  name in `public/assets/media/`. All three directors or none (avoids
  a mixed state).
