# Part 5 — open questions

Where the brief left a decision open, I logged it here, picked the most
conservative option, and carried on.

## §1.3 — "Where would you like to start?" grid: four or five?

Kaivalya said "divided into four parts" during the live review, but
`content/homeIntents.ts` holds five intents (DECODE, Hypnotherapy, TASSO,
Family Constellation, Workshops) and all five are legitimate landing
targets today.

**Picked:** five, laid out as 2-up on tablet and 5-up in a single row on
laptop (≥ 1100px). Reads well in both. If Kaivalya confirms "four", the
quickest cut is to drop Family Constellation (its page lives under
`/workshops/family-constellation` so a visitor still finds it via
Workshops).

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
