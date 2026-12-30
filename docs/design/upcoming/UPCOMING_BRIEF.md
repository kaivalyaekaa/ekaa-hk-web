# Training Schedule (/schedule) — design and behaviour

The page was called "Upcoming Programs" until 30 Dec 2026. The folder and file names keep the old word.

First version approved by Kaivalya on 29 Dec 2026 (design board: "Upcoming Programs · floating calendar").
Revised twice on 30 Dec 2026 after Kaivalya's review of the built page: calmer cards, split dates spelled out,
seats and fee shown, the floating Calendar button on every screen instead of a side panel on laptop; then the
table columns of ekaaindia.com/schedule on laptop and desktop, and a calendar that opens when the mouse moves
over its button.
The pictures in this folder are screenshots of the finished page with the dev sample data. They were taken
before the names changed (see "Names" below), so they still show "Upcoming Programs" and "Upcoming".

## Names

The header and bottom-bar words were decided by Kaivalya on 30 Dec 2026. The page title "Training Schedule"
is Claude's proposal on top of that; change it if EKAA prefers the plain "Schedule".

| Where | Word |
| --- | --- |
| Laptop and desktop, header button | Schedule |
| Phone and tablet, header button | Training |
| Phone and tablet, bottom bar (after Programmes) | Training |
| Page title, browser tab, link on the About page | Training Schedule |
| Small line above the title (laptop and desktop only) | Upcoming programmes |

"Schedule" is a word Hong Kong training providers commonly use for courses with dates (for example "Training
Schedule" at BSI Hong Kong, "Course Schedules" at Gleneagles Hospital), and the ekaaindia.com menu uses it too.
The page title carries both words, so the phone button ("Training") and the laptop button ("Schedule") both
lead to a title that contains their word. The page address stays `/schedule`.

## What the page does

A visitor comes to see what is coming, when, where, for how much, and to enquire.
Programs come first. The calendar helps; it never hides the list.

- **Two views of one list:** Cards (opens first) and Table. The last choice is remembered on that device.
- **Programme chips** (All, Hypnotherapy, DECODE, TASSO, Born Again, Workshops) filter the list and the calendar.
  Only families that have a date get a chip; with one family there are no chips.
- **Every program shows the same facts**, whatever the session carries: its dates, location, trainer, seats and fee.
  - **Dates, slot by slot.** A program with one slot shows "Date". A program with two or more slots shows
    "Slot 1", "Slot 2" …, each with its own dates, time and On-site / Virtual. Split dates (4–8 Jan and 10 Jan)
    are never folded into one range. The year is always shown.
  - **Seats** are the session's own words (`participantsText`): "Not Limited", "Up to 20", "12 seats".
    No "few seats left" messages.
  - **Fee** is the session's `feeText` (or `feeHKD`). A session with no fee shows no fee on its card and a
    dash in the table. Nothing is made up.
- **The calendar is not a view.** On every screen a "Calendar" button floats at the bottom of the list.
  - Phone and tablet: it sits above the bottom bar. A tap opens the calendar as a sheet.
  - Laptop and desktop: it sits at the bottom of the window. **Moving the mouse over it opens the calendar**
    above the button (the month on the left, the picked date's programs on the right); moving away closes it.
    **A click keeps it open** until Escape, the close button, a click elsewhere or a second click on the button.
    There is no dark layer and the page still scrolls.
  - The button floats over the list only. At the end of the list it comes to rest under it, above the form
    (the calendar then opens downwards if there is more room below).
  - A thin coloured line under a day means a program runs that day. Two programs on one day sit on two lines;
    a program with split dates shows one line for each slot.
  - Picking a day lists that day's programs, each with the slot that runs that day and Enquire.
    **The list never changes because of the calendar.**
  - When the page opens, the first date that has a program is already picked.
- **Nothing needs hover.** On laptop the calendar also opens with a click or from the keyboard
  (Enter on the button, Tab into the calendar, Escape to close). Touch screens use the tap.
- **Enquire** takes the visitor to the form with that program chosen in "Which programme?" and the session
  attached (hidden `sessionId`, `sessionDateStart`). On phone and tablet the form sits behind the button
  "Tell us what you're interested in" and opens when needed.
- **No dates yet:** the page shows "No dates yet", an empty month and the open form (no views, no chips, no Calendar button).
  This is what the live site shows until real Hong Kong dates are added to `content/sessions.ts`.

## The card

White, a hairline edge, no coloured tiles or pills. Top: the day the program starts in the display face
(month above, weekdays or "2 slots" below), then the family and the title. Middle: the facts as a small
labelled list. Bottom: the fee on the left, one Enquire button on the right ("Registration closed" when closed).
In a row of cards the three parts start on the same lines (CSS subgrid; older browsers get the same card
with the bottom part pushed down).

## Layout by width

| Width | Cards | Calendar | Table |
| --- | --- | --- | --- |
| Phone, below 700 | 1 across | floating button + sheet | 3 columns: Date, Program, Fee. A row opens for the rest. |
| Tablet, 700–1099 | 2 across | floating button + sheet | Date, Program, Fee, Enquire. Location and seats under the program (Location gets its own column when the list is 860px wide). |
| Laptop, 1100–1339 | 3 across | floating button, opens on hover or click | Program (with the event and the trainer), Date, Location, Seats, Fee, Enquire. |
| Laptop and desktop, from 1340 | 3 across | floating button, opens on hover or click | The columns of ekaaindia.com/schedule, in its order: Program, Event, Date, Location, Trainer, Seats, Fee, Enquire. |

The card and table columns follow the width of the list itself (CSS container queries), not the window.

## Files

- `app/schedule/page.tsx` — passes today's Hong Kong date from the server, so the first paint matches the server HTML.
- `components/ScheduleView/ScheduleView.tsx` — title, chips, view switch, cards, both tables, the floating button
  and the calendar it opens on laptop, the form band, Enquire.
- `components/ScheduleView/ScheduleCalendar.tsx` — the month, the picked day's programs, and the sheet for phone and tablet.
- `components/ScheduleView/ScheduleView.module.css`
- `lib/schedule.ts` — pure helpers (dates, month grid, calendar lanes, slot rows). No imports, so it can be tested with plain Node.
- `components/InterestForm/` — one optional prop, `variant` ("flush" or "band"). Every other page is unchanged.
- `content/sessions.sample.ts` — dev only, never shipped. Besides the Hong Kong sample rows it holds two real rows
  copied from ekaaindia.com/schedule (Level 4 in Kolkata, Level 1 in Delhi) so the dev page has split dates,
  a longer venue and an amount to look at. Remove them whenever you like.

- `tsconfig.json` — `docs` is left out of the type check. The folders `docs/design/*-code/` hold copies of
  code that was handed over; an old copy must never stop `npm run typecheck`.

## Checks

- `npm run typecheck`
- `node --experimental-strip-types --no-warnings=ExperimentalWarning tools/test-schedule.mjs` — 44 cases in 3 time zones.
- `node tools/check-schedule.mjs` — needs the dev server on localhost:3000. Reads what is on the page, so it also
  works when the sample dates have passed (it then checks the "No dates yet" page).
- `node tools/check-about.mjs` and `node tools/check-home-v4.mjs` must still pass.

## Fixed along the way

- "Enquire" used to change only the address: nothing scrolled and the form was not filled in. It now works.
- Title, list and header logo share one left edge on laptop (the old list sat 20px to the left).
- "Today" is Hong Kong's date for every visitor, not the date of the visitor's own time zone.
- The calendar sheet lost its thin dividing lines and its softer text colour (it is drawn outside the page box,
  where those colours were not defined). They are back.

## Not built (ideas for later)

- A link that opens the page in Table view (`?view=table`).
- "Starts in 6 days" on programs that begin within two weeks.
