# Part 4 — open questions

Per Part 4 §2: when a judgment call is genuinely Kaivalya's and has no honest
default, I log it here, pick the most conservative option, and carry on.

## Q1 — Affiliation logos (resolved 2026-12-08)

Original note said "the logos exist in `docs/design-reference/`" per Part 4
§E; they didn't. Kaivalya clarified the source URLs were in P3 §7:
`https://ekaaindia.com/affiliation-1.png` through `affiliation-7.png`, in
the order listed in `about.md`.

**Resolved:** the seven PNGs are downloaded into `public/assets/media/`
(file stems `affiliation-1` … `affiliation-7`). `Affiliation.logo`
carries the stem; the About page's affiliation row renders the logo at
`object-fit: contain` inside a 100px (phone) / 120px (laptop) square so
mixed portrait / landscape sources read cleanly without a cream frame
around them.

## Q2 — Director portraits

Part 4 §E: "If photos for the other two [Abhishek, Priya] are not in
`docs/design-reference/`, then no director gets a portrait frame — equal
treatment with no photos is correct; unequal treatment is not."

**Resolved per Kaivalya's call (2026-12-08):** EKAA will supply all
three director portraits rather than scraping real-person photos from
the public web. Yuvraj's existing `yuvraj-kapadia-*.jpg` stays off the
About page until EKAA sends matched portraits for Abhishek and Priya.
All three directors render text-only, identically, in the meantime.
