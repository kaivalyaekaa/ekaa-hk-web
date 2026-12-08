# EKAA Hong Kong — Build brief, Part 5 (Kaivalya's review)

Everything below comes from Kaivalya reviewing the live dev server on
2026-12-08. Part 4 rules still apply — §1 standing rules, §2 how to work,
§4 the empty-slot rule. Work straight through, commit each page's changes
separately, do not stop between items.

**New standing fact:** EKAA has a graphic designer who will supply artwork to
spec. `docs/DESIGN_ASSETS.md` lists every image slot with file names and
sizes. So where an image is missing, keep the slot in the code and let the
layout close up (Part 4 §4) — do NOT delete the slot. When a file lands at
the given name it must appear with no further work.

---

## 0. One bug behind four complaints — fix this first

`components/SessionsBlock/SessionsBlock.module.css` line 1:

```css
.wrap { margin: 56px 0; }
```

No `max-width`, no padding. Measured at a 1440px viewport on /hypnotherapy:

| Block | Left edge | Width |
|---|---|---|
| HealingNote | 52px | 1320px |
| InterestForm | 352px | 720px |
| **SessionsBlock** | **0px** | **1425px** |

So the "Programme" column sits hard against the left edge of the browser and
"Action" against the right, while everything above it is a centred column.
Kaivalya reported this four times — on Hypnotherapy, Born Again, TASSO and
DECODE — because all four render the same component.

Fix: give `.wrap` the same container as its neighbours —
`max-width: 1320px; margin: 56px auto; padding: 0 40px; box-sizing: border-box`
with the padding reduced on phone. Then shrink the table itself: it is too
wide and too sparse. Narrow the columns, let Event take the slack, and keep
the whole thing comfortably inside the column.

---

## 1. Home

1. **"EKAA Hong Kong" is too big.** Cut the hero title 30% (see §6).
2. **Remove the "HONG KONG" eyebrow** above it entirely.
3. **"Where would you like to start?" — put the circles back.** Kaivalya
   wants the earlier design: a round mark per path with a short line of text
   beneath, as a grid, not the five plain text rows it is now. The artwork is
   specced in `docs/DESIGN_ASSETS.md` as `start-decode.png`,
   `start-hypnotherapy.png`, `start-tasso.png`,
   `start-family-constellation.png`, `start-workshops.png` (600x600,
   transparent). Build the circle layout now; until the PNGs arrive each
   circle shows the path's existing line-art mark or, failing that, nothing
   inside the circle — never a grey disc.
   *Open question for Kaivalya:* he said "divided into four parts" but there
   are five intents in `content/homeIntents.ts` (DECODE, Hypnotherapy, TASSO,
   Family Constellation, Workshops). Build it as a grid that reads well at
   five, and log the question.
4. **World map animation — the spread starts from INDIA, not Hong Kong.**
   Right now the connector lines originate at the Hong Kong marker. Kaivalya
   wants the story to be: EKAA began in India and spread outward — to the
   USA, UAE, Hong Kong, China, Singapore, Nigeria and beyond. Redraw the
   lines so they originate at India and travel out to each centre in
   sequence. Hong Kong stays the largest, labelled marker.
5. **Numbers always count up from 0.** Already built — keep it, and make sure
   every figure starts at 0, not at a partial value.
6. **Swap the founder heading hierarchy.** "A WORD FROM OUR FOUNDER" should
   be the bigger line; "Welcome to EKAA" the smaller one. Currently reversed.
7. HEAL — leave as is, Kaivalya will decide later.
8. Footer — fine, no change.

## 2. Hypnotherapy

1. **Remove the breadcrumb** "HOME · PROGRAMMES · HYPNOTHERAPY" at the top.
   Do the same on every programme landing (DECODE, TASSO, Workshops,
   Born Again).
2. **Add vertical space** between "The healing sessions between levels" and
   the "I'm interested in Hypnotherapy" form. They currently butt together.
   Apply the same spacing fix wherever an interest form follows body text.
3. Sessions table — covered by §0.
4. *Open question:* Kaivalya is undecided whether the laptop view needs a
   background behind the level list. Log it, change nothing.

## 3. Born Again

1. **Remove the "HOME · BORN AGAIN" breadcrumb.**
2. **Fix the facts row.** It reads "8 days / six levels". There is no Level 6
   — Born Again is a 7-day advanced certification. Correct the figures and
   drop the levels count entirely if it does not apply.
3. **Add a Curriculum section**, right-hand column, with the existing content
   in the left column so the two balance. Kaivalya will supply the curriculum
   text — leave the section in place reading from a `curriculum` field in
   `content/programmes.ts`, and hide it while that field is empty.
4. Sessions block — §0.
5. **Phone field label.** The input is pre-filled "+852". Remove that and
   change the helper text to ask for the number *with its country code*, so
   students outside Hong Kong are not confused. Apply to every form on the
   site.

## 4. TASSO

1. **"After TASSO / Born Again opens to you" is a separate section** and
   should read as one: move it up closer to the journey, and make the
   "AFTER TASSO" heading bigger to match its status.
2. Space before the interest form — as §2.2.
3. Sessions block — §0.

## 5. DECODE

1. **Remove the "SHORT, FREE & STANDALONE" caps line.**
2. **Reframe "DECODE for everyone".** These are *free masterclasses* a
   visitor can attend before committing to DECODE. Say that plainly, and
   feature the group more prominently — it is the cheapest way in and should
   not read as a footnote. Give it its own interest form.
3. **Delete the DECODE Masterclass block** — the "Overview of all four levels
   in one morning" section and its "Masterclass details" link both go.
4. Space before the interest form — as §2.2.
5. Sessions block — §0.

## 6. Site-wide

1. **Hero titles 30% smaller** (carried over from the previous review, not
   yet done):
   - HomeHero `clamp(44px, 9vw, 80px)` → `clamp(31px, 6.3vw, 56px)`
   - DecodeHero / TassoHero `clamp(42px, 8vw, 72px)` → `clamp(29px, 5.6vw, 50px)`
   - HypnotherapyHero `clamp(36px, 7vw, 64px)` → `clamp(25px, 4.9vw, 46px)`
   - WorkshopsHero, RoadmapPaths `.heroTitle`, About, Contact — same 30% cut.
   Sub-headings, body and journey labels stay as they are.
2. **Remove "Upcoming dates" from Home** — drop `<HomeUpcoming>` and its
   `getUpcomingSessions()` call from `app/page.tsx`. /schedule is the one
   place for dates.
3. **Contact page is the only boxy page left.**
   `components/ContactForm/ContactForm.module.css` still has a white card
   (`border-radius: 18px; background: #fff`) and fully-boxed inputs. Drop the
   card, switch to the underline field treatment used elsewhere, add the
   harbour header band that `app/contact/page.tsx` currently has none of, and
   give "Other ways to reach us" the hairline-row treatment.
4. **WhatsApp stays off.** Kaivalya's call — EKAA has not supplied a Hong
   Kong number and India's is not shipping.
5. **Affiliation logos are too heavy.** `affiliation-4` … `-7` came down at
   1100x1425 and up to 2.2MB each — about 5MB on the About page. Resize to
   ~400px on the long edge, under 60KB, keep transparency.

## 7. Workshops — redesign

Kaivalya wants this page rethought with a distinct look and feel rather than
a plain card grid. Before building: propose two directions in
`docs/PART5_WORKSHOPS.md` — a short description of each plus which existing
components they would reuse — and wait for his pick. Do not redesign it
blind. The nine missing tile images are specced in `docs/DESIGN_ASSETS.md`.

## 8. Roadmap — route change

Kaivalya: "the roadmap page should go to Two paths, choose yours, because
actually that is the roadmap page."

`/programmes` is the Two-paths page. `/roadmap` is currently
"Roadmap to Professionalism" — the internship and certification rules.
Both are legitimate pages with different jobs.

Do this: point the **"Roadmap" nav item at `/programmes`**, and rename the
existing `/roadmap` page in the menu to something that describes it, e.g.
"Certification path" or "Becoming a therapist". Keep both pages and both
URLs; set up a redirect only if Kaivalya asks. Log the naming choice in
`docs/PART5_QUESTIONS.md` so he can correct it.

## 9. When done

Re-run the screenshots, update `docs/PART4_REPORT.md` or start
`docs/PART5_REPORT.md`, and list anything you could not do and why.
