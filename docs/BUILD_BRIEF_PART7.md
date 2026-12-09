# EKAA Hong Kong — Build brief, Part 7

Two changes from Kaivalya's review on 2026-12-09. Part 4 §1 standing rules
and §2 working method still apply. Commit each item separately.

---

## 1. Journey animation speed — normalise all four to ~1.2s

Only `/programmes` got the earlier timing fix. The three landing journeys
are still on the reference's 14-second loop timing, used as a one-shot
reveal:

| Component | Duration now | Last element appears |
|---|---|---|
| `RoadmapPaths` | 1.2s | **0.38s** — too fast, reads as a pop |
| `HypnotherapyJourney` | 14s | 6.72s |
| `DecodeJourney` | 14s | 5.46s |
| `TassoJourney` | 14s | 6.72s |

Target: the last element lands at about **1.2 seconds** on every page, with
the stagger still visible. Keep every keyframe percentage exactly as it is —
they encode the order. Change only `animation-duration` on the reveal
groups.

The last reveal keyframe differs per component, so each needs its own
duration to land at the same place:

| Component | Last keyframe | Set duration to |
|---|---|---|
| `RoadmapPaths` (`.dr*`, `.pp*`, `.fd*`) | 32% | **3.6s** |
| `HypnotherapyJourney` (`.dh*`, `.ph*`, `.fh*`) | 48% | **2.5s** |
| `DecodeJourney` (`.dq*`, `.pq*`, `.fq*`) | 39% | **3.1s** |
| `TassoJourney` (its `d*`/`p*`/`f*` groups) | 48% | **2.5s** |

Do **not** touch the ambient animations — anything marked `infinite`: the
travelling lights (`.g*`, `.gl*`, `.gq`), the ripples (`.rip`), the mandala
(180s) and the orbit rings (70s). Changing those makes them strobe.

Keep the existing `.inViewImmediate` behaviour that shows the finished state
when a section is already in view on first paint.

Verify by measuring, not by eye: for each component, confirm
`last keyframe % × duration` is between 1.1s and 1.3s, and report the four
numbers.

---

## 2. Workshops — replace the shelf with a grid

Kaivalya has rejected the Shelf of mandalas. The decision to build it was
mine and it was wrong, so this is a correction, not a change of mind.

**Why it fails.** Measured on the live page at 1500px: ten tiles, 3,780px of
horizontal content, **four visible at once**. A visitor cannot see what EKAA
Hong Kong offers without a sideways scroll most people never attempt. The
page's one job is to show the range, and it hides six of ten. The discs also
carry no description, so even the four you can see tell you nothing beyond a
name.

**Build instead: every workshop visible on a normal vertical scroll.**

- A responsive grid: one column on phone, two on tablet, three on laptop.
  All ten published workshops render; nothing is hidden behind a gesture.
- Each card: the coloured disc kept but **small** — a circular mark roughly
  88–104px at the top of the card, not the whole card. Then the workshop
  name in the serif, the one-line description from `content/workshops.ts`,
  the format and duration tags, and the "Know more" link.
- Keep the per-workshop palette from the shelf (`paletteFor`) so each disc
  still has its own colour, and keep the `mark` slot — the designer's
  mandala PNG drops into the small disc exactly as it did the large one.
  `docs/DESIGN_ASSETS.md` and `docs/PART6_SLOTS.md` stay accurate; only the
  rendered size changes.
- No boxes. Hairlines and open space between cards, per Part 3 §2 — this is
  a grid of content, not a grid of panels.
- Delete `components/WorkshopsShelf/` once nothing imports it.

**Carry these forward from the shelf** — they were the good parts:

- The disc must look finished without a mandala. Nine of the ten have no
  artwork and must not look like they are waiting for one.
- No empty media frames (Part 4 §4).
- `prefers-reduced-motion` shows the finished state.

**Check before committing**, at 390, 834 and 1440:

- All ten workshops reachable by vertical scroll alone. No horizontal scroll
  anywhere on the page.
- Every card shows name, description and format.
- Zero images with `naturalWidth === 0`.
- `npm run typecheck && npm run build` clean.

---

## 3. When both are done

Re-run the screenshots, and note in `docs/PART7_REPORT.md` that
`screenshots/slots/workshops-slots-*.png` in the designer pack now show the
old shelf and need recapturing — the mandala still drops into a disc, just a
smaller one, so the spec itself is unchanged.
