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

## Workshops — shelf of mandalas

| File | Size | Format | Rendered by | Absent state |
|---|---|---|---|---|
| `mandala-family-constellation.png`, `mandala-hidden-colors.png`, `mandala-the-quest.png`, `mandala-tamas.png`, `mandala-insomnia.png`, `mandala-fractals.png`, `mandala-koshas.png`, `mandala-the-labyrinth.png`, `mandala-circle-of-life.png`, `mandala-core-realignment.png` | 600×600 | PNG transparent | `WorkshopsShelf`, rendered only when the workshop's `mark` field is set | **Coloured disc with ornament, format eyebrow and name** — a finished design in its own right. The mandala is additive; the disc does not depend on it. |

Each disc wears a palette from `PALETTE` in `WorkshopsShelf.tsx` — plum,
rose, gold or hull. The mandala renders behind the text at ~0.34 opacity
(screen blend on dark palettes, multiply on gold) when present.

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

## Recommendation — level-card thumbnails (§4)

**Recommendation: drop them.**

- `programme.thumbnail` and `programme.thumbnailAlt` are declared on 13
  programmes in `content/programmes.ts`. Six of them have real values
  (`level-1`, `l1-ttp`, `born-again`); the other seven are set but
  point at files that don't exist (`level-2`, `level-3`, `level-4`,
  `level-5`, and the four DECODE level thumbnails).
- The only consumer was `components/FamilyLevels/`, retired in the
  Part 3 rewrite and currently orphaned (no imports anywhere — grep
  verified).
- The new journey components (`HypnotherapyJourney`, `DecodeJourney`,
  `TassoJourney`) are medallion-based. Adding a photo thumbnail to a
  medallion-based journey would compete with the medallion visually
  and require a new design decision — it's not a drop-in slot.
- The detail pages (`ProgrammeDetailBody`) use the shared
  `hk-banner-2000.jpg` header; they have no thumbnail slot either.

### What I'd do

If approved:

1. Delete `components/FamilyLevels/` entirely.
2. Remove `thumbnail?` and `thumbnailAlt?` from the `Programme` type
   in `lib/types.ts`.
3. Remove all `thumbnail:` / `thumbnailAlt:` entries from the 13
   programme definitions in `content/programmes.ts`.
4. Delete the six orphaned JPG pairs from disk:
   `level-1-{400,600}.jpg` + `.webp`, `l1-ttp-{400,600}.jpg` + `.webp`,
   `born-again-{400,600}.jpg` + `.webp` (and their WebP siblings).
5. Update `docs/DESIGN_ASSETS.md` to drop the "Programme level cards"
   row.

### The alternative

If Kaivalya wants photo cards per level in the end, the medallion-based
journeys are the wrong home for them — they'd need a separate "Levels
in detail" strip below the journey (grid of 5 Hypnotherapy level cards
for example). That's a new design decision, not a drop-in slot. Happy
to propose a design if that's the call.

Not building either until you say which. **Stopping here per the brief.**

---

## Dead weight on disk

Independent of the §4 decision:

- `family-constellation-{600,400}.jpg + .webp` and
  `hidden-colors-{600,400}.jpg + .webp` were the old workshops-grid
  thumbnails. `WorkshopsGrid` was deleted in Part 5 §7 when the shelf
  landed; nothing references these files anymore. Safe to delete from
  disk once the shelf mandalas ship.

Not deleted in this pass — tagged here so the designer's list and the
disk match after Kaivalya's call.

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
