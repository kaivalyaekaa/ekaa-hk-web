# Content EKAA Hong Kong still needs to confirm

Every item below is **hidden on the live site** right now, per the brief rule:
pending content is never shown to visitors. The site fills itself in as each
line gets confirmed and dropped into the relevant `content/*.ts` file. Items
marked REVIEW FLAG touch Hong Kong advertising rules (especially around
health claims) and must be reviewed before publishing in HK.

Sources: `docs/content-source/*.md`, `docs/BUILD_BRIEF.md §9`,
`docs/BUILD_BRIEF_PART2.md`.

## Hypnotherapy

- **Level 1 → 5 curriculum (modules).** Only Level 1 has a 13-module
  curriculum; L2–L5 don't publish one on ekaaindia. The Curriculum card is
  hidden on each level's detail page. Supply modules per level if wanted.
- **Mandatory therapy session fee (HK).** `hypnotherapy.md` L2–L5 Notes say
  "After completing each level, you will attend one mandatory therapy
  session with an EKAA certified therapist." The India discounted fee of
  ₹2,500 is **not** carried over. HK session fee + arrangement line stays
  hidden until supplied.
- **Born Again prerequisite.** `hypnotherapy.md` flags "Prerequisite: [EKAA
  to confirm — ekaaindia lists it as Level 6]". No prerequisite chip is
  rendered until confirmed.
- **REVIEW FLAG — Level 5 "What you'll learn" health claims.** "Reversibility
  of disease", "regenerating organs, allergy resolution, de-addiction" are
  verbatim from ekaaindia. Hong Kong's Undesirable Medical Advertisements
  Ordinance (Cap. 231) applies. Confirm wording before going live.
- **Thumbnails for Levels 2–5 and Born Again.** Only `level-1-600.jpg`
  exists. Other level cards render a cream tint block with the play disc.
  Drop poster images with the base stem (`level-2-600.jpg` etc.) under
  `public/assets/media/` and set `thumbnail` on each programme.
- **Clean Level 1 poster.** `level-1-600.jpg` has "LEVEL 1 · Basic Course"
  stamped into the image.

## DECODE

- **HK pricing.** ekaaindia carries INR; not published. Set `feeHKD` on each
  session when confirmed.
- **"Free" vs "Paid" for awareness sessions in HK.** Four awareness sessions
  (Child, Executives, Health Practitioners, Yoga Practitioners) are flagged
  "Free Awareness Session" from ekaaindia. Confirm each remains free in HK.
- **SOURCE TYPO — Level 3 bullet.** "Improve emotional equality and
  emotional equality" (duplicated phrase) kept verbatim from ekaaindia on
  both the family card and the detail page. Decide replacement wording.
- **SOURCE LIKELY TYPO — Level 4 bullet.** "Release *calling* programs
  through 4th-6th chakras" — likely "*coding*". Kept verbatim.
- **DECODE Masterclass fee.** Paid session on ekaaindia; HK fee pending.

## TASSO

- **Diploma name.** Roadmap page on ekaaindia calls it "Post Graduate
  Diploma". Opening-band facts row therefore shows `"6 modules · 30 days"`
  only — the diploma chip is held back until EKAA confirms the HK name.
- **Module detail "Course benefits" and "Curriculum" are not published on
  ekaaindia** for any TASSO module. Detail pages render "What you'll learn"
  only.

## Workshops

- **Elemental Currents.** `workshops.md` has no real description — kept
  `published: false`. No menu link, no detail page.
- **Garbled source lines — Fractals.** "looking for trying to make sense"
  and "the geometrical profession" look wrong in the source. Published
  verbatim; EKAA to confirm replacements.
- **REVIEW FLAG — Family Constellation section 3.** "anxiety, depression",
  "chronic physical symptoms" trigger HK advertising / health-claim rules.
- **REVIEW FLAG — Insomnia.** Phrase "long-lasting solution" for insomnia
  needs HK wording confirmation.
- **Which workshops EKAA HK actually runs.** Ten published by default from
  the Part 2 brief list (Hidden Colors, Family Constellation, The Quest,
  Tamas, Insomnia, Fractals, Koshas, The Labyrinth, Circle of Life, Core
  Realignment). Toggle `published: false` on any EKAA HK does not run.

## Roadmap

- **SOURCE TYPO — opening quote.** "The therapist's role is one that comes
  up with great responsibility." Likely "comes with". Kept verbatim.
- **Repeater / refund policy wording in HK.** Reproduced verbatim from
  ekaaindia. EKAA to confirm the policies apply as written in HK.
- **Internal conflict — refund policy vs Terms.** `/roadmap` says
  "Non-refundable after payment (exceptions for extreme cases)".
  `terms-hk-DRAFT.md` §6 allows a refund minus 15% if cancelled 7+ days
  before the start. EKAA must pick one and use the same wording on both
  pages.

## Legal — Privacy + Terms (DRAFTS)

- **EKAA Hong Kong legal entity name** (both documents).
- **Hong Kong address** (both documents).
- **Data protection officer** (privacy §12).
- **Marketing opt-in** (privacy §5): if marketing is intended, the contact
  form needs a separate unticked opt-in box.
- **Cookies/analytics** (privacy §9): confirm whether GA or similar is used.
- **Payment methods accepted in HK** (terms §5).
- **Cancellation / refund wording** (terms §6) — see roadmap conflict.
- **Governing-law choice** (terms §11) — brief says "Hong Kong SAR"; India
  terms use Indian law + Mumbai courts.
- Until approved, `/privacy` and `/terms` render a calm one-line holding
  page with `noindex`; the enquiry form's "Privacy" link still resolves.

## About

- **Title to use for Yuvraj Kapadia.** Source alternates "Yuvraj Kapadia"
  and "Dr. Kapadia". Rendered as "Yuvraj Kapadia" (matches home founder
  byline). EKAA to confirm "Dr." usage.
- **Director photos for Abhishek Kapadia and Priya KP.** Yuvraj photo ships
  from assets; the other two render the name block only (photo slot
  hidden) until supplied.
- **EKAA in Hong Kong section.** Only shown if HK supplies text/team.
  Currently omitted from `/about`.
- **Affiliation descriptions written in first person** ("We lead…", "Our
  mission…"). Shortened to the first sentence on the HK site; EKAA may
  rewrite.
- **Affiliation logos** — displayed as name + line until logos arrive.

## Contact

- **Hong Kong office address, phone, hours (HKT).** Each line is hidden
  individually until supplied. No map until an address exists.
- **India office addresses, +91 phone numbers, amitanshu@ekaa.global.**
  Not carried over per the brief.

## Home + family pages (from Part 1)

- Founder video URL.
- HK sessions (dates, venue, trainer, HK$ fee).
- Testimonials (any Hong Kong student stories).
- Glimpses photos (Hong Kong photos; currently hidden).
- Five line-art illustrations for the home "Where would you like to start?"
  tiles (designer).
- TASSO "I want to…" line (home intent tile) — label-only until supplied.
- Family-Constellation line approval (home intent tile) — label-only until
  supplied.
- Decision on HK-specific numbers for the "EKAA worldwide" band, or keep
  the global figures that ship by default.

## Directories (Trainers · Therapists · Franchisees)

- All three directories are empty, so each route is unpublished and its
  nav/footer link is hidden. Drop entries into `content/trainers.ts`,
  `content/therapists.ts`, `content/franchisees.ts` and flip
  `siteSettings.pages[<slug>].published = true` to turn each page on.

## Blog + Books

- Both empty, same handling as directories. Add entries to
  `content/posts.ts` / `content/books.ts`, flip the published flag.

## Cohorts

- `content/cohorts.ts` empty, no public links. Add an entry per cohort when
  a brochure PDF + session list is ready.
