# Part 5 — open questions

Where the brief left a decision open, I logged it here, picked the most
conservative option, and carried on.

## §1.3 — "Where would you like to start?" grid — RESOLVED

Kaivalya's final call 2026-12-08: keep all five paths, **single row of
five on laptop** (180px rings). Phone one column, tablet two columns.

The 3+2 split tried earlier took ~780px of vertical height — nearly a
full laptop screen for one question — and the centred second row read
as an afterthought. One row of five reads as one question with five
answers.

## §2.4 — background behind the Hypnotherapy level list on laptop?

The brief says Kaivalya is undecided whether the laptop view needs a
background panel behind the level list. **Picked:** no background — same
as today. The hairline-only treatment matches every other sectioned list
on the site and avoids adding a one-off beige panel. If he wants a panel
back, the cheapest option is a `background: var(--card)` rule on the
`.laptop` container in `HypnotherapyJourney.module.css`.

## §8 — new name for `/roadmap`

The brief suggested "Certification path" or "Becoming a therapist". I used
**"Certification path"** in the menu — it describes the page (internship
rules, certification requirements) without implying a direct career claim.
Kaivalya can swap it to "Becoming a therapist" or anything else by
editing the one label in `content/nav.ts`.
