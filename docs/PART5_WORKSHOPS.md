# Workshops redesign — two directions

Kaivalya asked for /workshops to be "rethought with a distinct look and
feel rather than a plain card grid." Current state (`components/
WorkshopsGrid/`) is a three-column card grid with image thumbnails or
typographic tiles for the nine workshops that don't yet have artwork.
Below are two proposals. Both reuse the existing content model
(`content/workshops.ts`), the existing `WorkshopsHero`, and the shared
`SessionsBlock` + `InterestForm`. Only the *middle* of the page — the
list of workshops — changes.

**Please pick one (or tell me a third).** I won't build before the choice
is made, so the page sits as it is today until a direction is set.

---

## Direction A — Shelf of mandalas

**One-line:** a long, slow-scrolling horizontal shelf of circular
"mandala tiles", one per workshop, that reads as a sampler of inner
worlds rather than a catalogue of courses.

### What a visitor sees
- The hero stays, but is quieter — no facts row, just title + lead + a
  single "Begin" CTA that scrolls to the shelf.
- Below, a single horizontal rail of **large circular tiles** (`~380px`
  on laptop, `280px` on phone). Each tile is a round disc of the
  workshop's palette — a deep plum "Tamas", a rose "Insomnia", a gold
  "Fractals" — with the workshop's name in Lora on top. Scroll
  horizontally (or swipe on phone) to pass through them.
- Each tile has a slow, continuously rotating line-art mandala behind
  the text — the same `MandalaBackdrop` component used in programme
  heroes. The motion is subtle; a reduced-motion user sees a static
  version.
- Tap / click a tile → opens the detail page (same `/workshops/<slug>`
  routes we have now).
- At the end of the rail, a "Not sure where to start?" card that
  anchors the dedicated interest form below.

### Why this fits
- The nine workshops without artwork no longer need a "typographic
  tile" fallback — the discs **are** the artwork, generated from palette
  + name. The designer's job becomes delivering one 600×600 line-art
  mandala per workshop (specced in `DESIGN_ASSETS.md`) that drops into
  the back of the tile. The mandala is the one asset that lands; the
  frame is already built.
- Reads as a meditative sampler, not a shop grid. Matches Kaivalya's
  language about workshops being "immersive experiences".
- One strong metaphor instead of nine small marketing cards.

### Components reused
- `MandalaBackdrop` (plum/gold/rose variants) — already built.
- `.grain` paper overlay — already in `globals.css`.
- `SessionsBlock`, `InterestForm` — unchanged.
- `WorkshopsHero` — trimmed to title + lead + one CTA.

### What's new
- `components/WorkshopsShelf/` — the horizontal rail + tile component.
  `useRef` + `IntersectionObserver` to snap on scroll; `scroll-snap-type`
  CSS for the native behaviour.
- A `palette` field added per workshop in `content/workshops.ts`
  (`plum`, `rose`, `gold`, `hull`). Four values, picked per workshop by
  theme.

### What's dropped
- `WorkshopsGrid` + its `TypographicTile` + `ImageTile` (fallback).

### Risks / open questions
- Horizontal scroll on phone can collide with vertical scroll gesture.
  I'd want to snap only along the x-axis and keep the rail inside a
  fixed-height section so vertical scrolling of the page still works.
- Nine tiles is a lot to scroll past. If a tenth lands we'd want
  two-row shelves or a "show all" collapse.

---

## Direction B — Journey of thresholds

**One-line:** a vertical path, like the `/programmes` roadmap, where
each workshop is a labelled threshold the visitor passes on their way
down the page — "you can step off here, or keep walking".

### What a visitor sees
- Hero unchanged.
- Below, a **vertical plum thread** runs down the centre of the page.
  Each workshop is a **node on that thread** — a small plum medallion
  with the workshop's symbol, flanked by the name + a one-line
  description. Odd nodes sit to the left of the thread, even nodes to
  the right (same alternating pattern as `/programmes` roadmap).
- The thread draws itself as the visitor scrolls (`stroke-dasharray`
  + `IntersectionObserver`, same technique used in HomeMap).
- Clicking a node navigates to `/workshops/<slug>`. Clicking the
  thread segment between two nodes does nothing — it's decoration.
- A faint gold stroke animates the next-to-be-visible node as the
  visitor approaches it, suggesting "step off here if this is you."
- At the bottom of the thread, "Still not sure?" → the interest form.

### Why this fits
- Workshops are listed as parallel offerings in the content; a single
  linear path makes them feel like **choices on a shared walk**, which
  matches the one-of-many retreat framing better than a grid.
- The `/programmes` roadmap already uses this exact visual language.
  Reusing the same metaphor on `/workshops` pulls the site together
  into one coherent map rather than three different patterns
  (home-circles, programmes-roadmap, workshops-grid).

### Components reused
- `RoadmapPaths` geometry — the `<path d="M...">` connector template.
- `Medallion` — gold + rose + plum variants already exist.
- `.grain` overlay.
- `SessionsBlock`, `InterestForm` — unchanged.

### What's new
- `components/WorkshopsPath/` — the vertical thread + alternating
  nodes component. Hand-tuned SVG path (like RoadmapPaths), one node
  per workshop.
- A `symbol` field added per workshop in `content/workshops.ts` (an
  SVG path string, used in the node medallion). Nine new symbols —
  the designer draws them, I render them. Until a symbol lands the
  node shows the workshop's initial letter.

### What's dropped
- `WorkshopsGrid` + its tile variants.

### Risks / open questions
- Nine nodes is a long thread. Phone-height would need the path to
  collapse to 60-70% of its laptop size.
- The `/programmes` roadmap takes a while on laptop. Re-using the
  motif here might feel repetitive if a visitor has just come from
  `/programmes`.

---

## My pick

**Direction A (Shelf of mandalas)** reads more "retreat sampler" and
less "course catalogue". Direction B looks lovely but duplicates the
`/programmes` metaphor, so arriving on `/workshops` after `/programmes`
would feel like the same page twice. A also makes the designer's job
smaller (one mandala per workshop, versus one mandala *and* one symbol
per workshop).

If neither fits, let me know what does — happy to draft a third.
