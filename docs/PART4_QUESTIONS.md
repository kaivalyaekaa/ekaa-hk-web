# Part 4 — open questions

Per Part 4 §2: when a judgment call is genuinely Kaivalya's and has no honest
default, I log it here, pick the most conservative option, and carry on.

## Q1 — Affiliation logos not in `docs/design-reference/`

Part 4 §E says "the logos exist in `docs/design-reference/`; use them." I
checked `docs/design-reference/` and there are no `.png`, `.svg` or
`affiliation*` files — only the reference HTML/JPG pairs for the page
mockups and `data/world-map.json`.

**Conservative pick for now:** render the affiliation row with name +
one-line description + "Visit website ↗" (same as Part 2 §A3) and leave the
logo slot out entirely — per Part 4 §4's empty-slot rule, no missing image
box. When the logo files land in `public/assets/media/` or the content
collection, swap them in.

## Q2 — Director portraits

Part 4 §E: "If photos for the other two [Abhishek, Priya] are not in
`docs/design-reference/`, then no director gets a portrait frame — equal
treatment with no photos is correct; unequal treatment is not."

**Pick:** no director gets a portrait frame until all three photos ship.
Yuvraj's existing `yuvraj-kapadia-*` asset isn't rendered on the About
page right now. All three are text-only, same heading level, same layout.
Flip them on together when EKAA supplies Abhishek and Priya.
