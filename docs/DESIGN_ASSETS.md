# Image requirements for the graphic designer
EKAA Hong Kong website. Every slot below already exists in the build — when a
file lands at the given name in `public/assets/media/`, it appears on the site
with no further design work. Until then the layout closes up rather than
showing an empty frame, so nothing looks broken while we wait.

## House rules for every asset

- **Palette:** plum `#6E2D79`, deep plum `#4A1A52`, hull brown `#6A1D04`, rose `#D36C67`, gold `#B8925A`, paper cream `#FBF7EE`.
- **Backgrounds:** illustrations and logos on transparent PNG. Photographs as JPG.
- **Two sizes** for every photograph: the full size listed, plus a 400px-wide version with `-400` in the name. The site serves whichever fits the screen.
- **Weight:** keep each file under 150KB. Large files slow the page down on phones.
- **Safe area:** nothing important in the outer 8% — cards crop to fit.
- **No text baked into images.** All wording is live text on the page so it stays searchable and translatable.

## What we need

| Where it appears | File name | Size | Format | Notes | Status |
|---|---|---|---|---|---|
| Page header banner | `hk-banner-2000.jpg` | 2000 x 669 | JPG | Hong Kong harbour illustration. Sits behind every page header; text overlays the LEFT third, so keep that area quiet. | **HAVE** |
| Footer band | `hk-footer-2000.jpg` | 2000 x 740 | JPG | Footer artwork. Right-anchored; left third is overlaid with a cream gradient. | **HAVE** |
| Social share card | `og-image.jpg` | 1200 x 630 | JPG | Shown when a link is shared on WhatsApp / Facebook / LinkedIn. | **HAVE** |
| Logo | `logo.png` | 178 x 240 | PNG, transparent | Header and footer. | **HAVE** |
| Founder portrait | `yuvraj-kapadia-{400,600,900,1200}.jpg` | up to 1200 x 800 | JPG, 3:2 | Video poster on Home. | **HAVE** |
| Home — hero | `(uses hk-banner)` | — | — | No new asset needed. | **HAVE** |
| Home — 'Where would you like to start?' | `start-decode.png, start-hypnotherapy.png, start-tasso.png, start-family-constellation.png, start-workshops.png` | 600 x 600 each | PNG, transparent | FIVE round line-art marks, one per path. Single-colour line drawing on transparent background, in the plum/rose palette. Rendered at 160px, so keep lines thick enough to read small. | **NEEDED** |
| Home — HEAL | `heal.png` | 900 x 900 | PNG, transparent | Line-art illustration for the 'find a therapist' block. EKAA India uses one at ekaaindia.com/heal-illustration.png — a Hong Kong version in the same style. | **NEEDED** |
| Home — INSIGHT | `insight.png` | 900 x 900 | PNG, transparent | Line-art illustration for the monthly magazine block. India's is at ekaaindia.com/news-magazine.png. | **NEEDED** |
| Home — INSIGHT issue cover | `insight-cover-{month}.jpg` | 1000 x 1294 | JPG, 3:4 | Cover of the current magazine issue. New one each month. | **NEEDED** |
| Home — Glimpses of EKAA | `glimpse-01.jpg … glimpse-08.jpg` | 1200 x 800 | JPG, 3:2 | 6 to 8 real photographs from Hong Kong workshops and events. Faces must be people who have agreed to appear. | **NEEDED** |
| Home — What people say | `(no image)` | — | — | Needs approved quotes with names, not artwork. | **NEEDED** |
| Workshops shelf — mandalas, 10 total | `mandala-family-constellation.png, mandala-hidden-colors.png, mandala-the-quest.png, mandala-tamas.png, mandala-insomnia.png, mandala-fractals.png, mandala-koshas.png, mandala-the-labyrinth.png, mandala-circle-of-life.png, mandala-core-realignment.png` | 600 x 600 each | PNG, transparent | /workshops now renders as a horizontal shelf of coloured discs (one per workshop). Each disc already looks finished without a mandala. The mandala sits behind the text at ~0.34 opacity and gives the tile a line-art soul. Single-colour line drawing on transparent background — gold (`#C9A878`) reads well on every palette variant. Keep lines thick enough to show through at 0.34 opacity. Elemental Currents is unpublished, so its mandala can wait. The existing `family-constellation-{600,400}.jpg` and `hidden-colors-{600,400}.jpg` thumbnails are no longer used on /workshops — they can stay for the detail pages, but the shelf needs the transparent mandala PNG format above. | **NEEDED** |
| Programme level cards | `level-2-600.jpg … level-5-600.jpg, decode-level-*, tasso-module-*` | 600 x 481 and 400 x 321 | JPG, 5:4 | Only level-1, l1-ttp and born-again exist. Hypnotherapy L2-L5, DECODE L1-L4 and the four awareness sessions, TASSO modules 1-6. | **NEEDED** |
| Directors | `abhishek-kapadia-{400,600,900,1200}.jpg, priya-kp-{...}.jpg` | up to 1200 x 800 | JPG, 3:2 | Abhishek Kapadia and Priya KP, shot to match Yuvraj's existing portrait. All three stay text-only until all three exist. | **NEEDED** |
| Affiliation logos | `affiliation-1.png … affiliation-7.png` | varies | PNG, transparent | HAVE, but 4-7 are 1100x1425 and up to 2.2MB each. Need trimming to ~400px on the long edge and under 60KB. | **FIX** |
| Therapist directory | `therapist-{name}.jpg` | 800 x 800 | JPG, 1:1 | Headshots, once EKAA has Hong Kong therapists to list. | **LATER** |
| Trainer directory | `trainer-{name}.jpg` | 800 x 800 | JPG, 1:1 | Same, for trainers. | **LATER** |
| Event banners | `banner-{event}-2000.jpg + -800.jpg` | 2000 x 500 and 800 x 400 | JPG, 4:1 / 2:1 | Promo banners above the schedule table for specific intakes. | **LATER** |

**HAVE** = done. **NEEDED** = blocking a visible gap now. **FIX** = exists but needs rework. **LATER** = not until EKAA has the content.

## Priority order

1. The five 'Where would you like to start?' marks on Home
   (`start-*.png`). They are the first thing a visitor sees and the
   circles are empty rings until each one lands.
2. The ten Workshops shelf mandalas. The shelf renders on coloured
   discs today so the page doesn't look broken, but a mandala per
   workshop turns each disc from a palette into a piece of art.
3. HEAL and INSIGHT illustrations.
4. Glimpses photographs.
5. Director portraits for Abhishek and Priya.
6. Programme level cards.
