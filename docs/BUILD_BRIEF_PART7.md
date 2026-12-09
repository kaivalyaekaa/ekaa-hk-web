# EKAA Hong Kong — Build brief, Part 7

Two changes from Kaivalya's review on 2026-12-09. Part 4 §1 standing rules
and §2 working method still apply. Commit each item separately.

---

## 1. Journey animation speed — SUPERSEDED

> **Superseded by Kaivalya's follow-up on 2026-12-09.** The ~1.2s target
> below was too fast; the current durations are set so the last element
> lands at ~4.6s on every page. Target range is now 4.5–4.7s.

| Component | Last keyframe | Current duration | Lands at |
|---|---|---|---|
| `RoadmapPaths` (`.dr*`, `.pp*`, `.fd*`) | 35% | **13s** | 4.55s |
| `HypnotherapyJourney` (`.dh*`, `.ph*`, `.fh*`) | 51% | **9s** | 4.59s |
| `DecodeJourney` (`.dq*`, `.pq*`, `.fq*`) | 42% | **11s** | 4.62s |
| `TassoJourney` (its `d*`/`p*`/`f*` groups) | 51% | **9s** | 4.59s |

Everything else in the original §1 still holds: keyframe percentages are
untouched, ambient animations (`14s linear infinite` travelling lights,
`4.6s ease-out infinite` ripples, 180s mandala, 70s orbit rings) are
untouched, `.inViewImmediate` still shows the finished state when a
section is already in view on first paint.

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
