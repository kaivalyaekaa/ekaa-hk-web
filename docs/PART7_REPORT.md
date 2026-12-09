# Part 7 — report

Two changes from Kaivalya's 2026-12-09 review.

## 1. Journey animation speed — normalised

All four reveal sequences now land their last element in 1.1–1.3s, with
the stagger preserved. Only `animation-duration` on the reveal groups
moved; keyframe percentages (which encode the stagger order) are
untouched, and every infinite ambient animation — travelling lights,
ripples, mandala rotation, orbit rings — is intact.

| Component | Last keyframe | Duration | Lands at |
|---|---|---|---|
| `RoadmapPaths` (`.dr/.pp/.fd`) | 32% | 3.6s | **1.152s** |
| `HypnotherapyJourney` (`.dh/.ph/.fh`) | 48% | 2.5s | **1.200s** |
| `DecodeJourney` (`.dq/.pq/.fq`) | 39% | 3.1s | **1.209s** |
| `TassoJourney` (`.dh/.ph/.fh`) | 48% | 2.5s | **1.200s** |

Commit: `3526ed3`.

## 2. Workshops shelf → vertical grid

The shelf of mandalas was the wrong call. At 1500px it carried 3,780px
of horizontal content and showed only four of ten discs at once. A page
whose one job is "show what EKAA Hong Kong offers" hid six of its
answers behind a sideways scroll.

Replaced with a responsive grid (1 col phone / 2 tablet / 3 laptop).
Every published workshop renders on a normal vertical scroll; each card
is a small disc (88px → 104px) + name + the one-line description from
`content/workshops.ts` + format and duration + "Know more". No boxes,
hairlines only, per Part 3 §2.

Verified via headless Chrome at 390, 834 and 1440:

| width | cards rendered | cards complete | horizontal overflow | broken images |
|---|---|---|---|---|
| 390  | 10 | 10 | 0px | 0 |
| 834  | 10 | 10 | 0px | 0 |
| 1440 | 10 | 10 | 0px | 0 |

Carried forward from the shelf:
- The per-workshop palette map (`paletteFor`) in `WorkshopsGrid.tsx`.
- The `mark` field on the `Workshop` type — the designer's mandala PNG
  drops into the small disc at the same path.
- Disc is a finished design in its own right (radial palette + dashed
  gold ring); no empty-media look while artwork is pending.
- `prefers-reduced-motion` already shows the finished state; the grid
  has no entrance animation to disable.

`components/WorkshopsShelf/` deleted — no remaining imports. Commit:
`bbefcd4`.

## Designer-pack screenshots need recapturing

`screenshots/slots/workshops-slots-{1440,390}.png`, committed in
`423b68f` for the designer brief, were captured against the shelf.
They show the mandala filling a 280–340px disc. The grid renders the
same mandala into an 88–104px disc instead.

**The mandala spec itself is unchanged** — still 600×600 transparent
PNG, same per-workshop palette, same file name pattern. The rendered
size drops, which means lines need to stay readable small; but we
already asked for that.

Action: recapture those two shots when convenient. Not blocking — the
mandala landing spot is still "the coloured disc on the Workshops
page", just a smaller one. The `PART6_SLOTS.md` table has been updated
to say "Workshops — grid of mandalas" and note the new rendered size.

## Verification

- `npm run typecheck && npm run build` — clean after each commit.
- Headless geometry check (above).
- `tools/site-screenshots.mjs` re-run — 176 shots across four widths
  in `screenshots/full/` (gitignored).
