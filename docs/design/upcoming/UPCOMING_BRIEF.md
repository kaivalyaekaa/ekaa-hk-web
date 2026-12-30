# Upcoming Programs (/schedule) — design and behaviour

Approved by Kaivalya on 29 Dec 2026 (design board: "Upcoming Programs · floating calendar").
The pictures in this folder are screenshots of the finished page with the dev sample data.

## What the page does

A visitor comes to see what is coming, when, where, for how much, and to enquire.
Programs come first. The calendar helps; it never hides the list.

- **Two views of one list:** Cards (opens first) and Table. The last choice is remembered on that device.
- **Programme chips** (All, Hypnotherapy, DECODE, TASSO, Born Again, Workshops) filter the list and the calendar.
  Only families that have a date get a chip; with one family there are no chips.
- **The calendar is not a view.**
  - From 1280px wide it is a white panel at the right of the list that stays on screen while the page scrolls.
  - Below 1280px a "Calendar" button floats above the bottom bar. One tap opens the same calendar as a sheet
    (a centred dialog on laptop windows between 1100 and 1279px).
  - A thin coloured line under a day means a program runs that day. Two programs on one day sit on two lines.
  - Picking a day lists that day's programs under the month, each with Enquire. **The list never changes because of the calendar.**
  - When the page opens, the first date that has a program is already picked.
- **No hover-only behaviour.** Everything works by tap or click.
- **Seats:** nothing is shown unless a session carries a real limit in `participantsText` (for example "Up to 20").
  "Not Limited" is never shown. No "few seats left" messages.
- **Enquire** takes the visitor to the form with that program chosen in "Which programme?" and the session
  attached (hidden `sessionId`, `sessionDateStart`). On phone and tablet the form sits behind the button
  "Tell us what you're interested in" and opens when needed.
- **No dates yet:** the page shows "No dates yet", an empty month and the open form (no views, no chips, no Calendar button).
  This is what the live site shows until real Hong Kong dates are added to `content/sessions.ts`.

## Layout by width

| Width | List | Calendar | Table |
| --- | --- | --- | --- |
| Phone, below 700 | cards 1 across | floating button + sheet | 3 columns: Date, Program, Fee. A row opens for the rest. |
| Tablet, 700–1099 | cards 2 across | floating button + sheet | 4 columns, location under the program (own column when the list is 860px wide) |
| Laptop, 1100–1279 | cards 3 across | floating button + dialog | 5 columns |
| Laptop, from 1280 | cards 2 across | panel at the right, sticky | 4 columns up to about 1440, then 5 |
| Desktop, from 1680 | cards 3 across | panel at the right, sticky | 5 columns |

The card and table columns follow the width of the list itself (CSS container queries), not the window.

## Files

- `app/schedule/page.tsx` — passes today's Hong Kong date from the server, so the first paint matches the server HTML.
- `components/ScheduleView/ScheduleView.tsx` — title, chips, view switch, cards, both tables, the form band, Enquire.
- `components/ScheduleView/ScheduleCalendar.tsx` — the month, the picked day's programs, and the sheet.
- `components/ScheduleView/ScheduleView.module.css`
- `lib/schedule.ts` — pure helpers (dates, month grid, calendar lanes, "when" lines). No imports, so it can be tested with plain Node.
- `components/InterestForm/` — one new optional prop, `variant` ("flush" or "band"). Every other page is unchanged.
  The session line now reads "Sat, 9 Jan 2027" instead of "2027-01-09".
- `app/schedule/page.module.css` — removed (the title moved into ScheduleView).

## Checks

- `npm run typecheck`
- `node --experimental-strip-types --no-warnings=ExperimentalWarning tools/test-schedule.mjs` — 35 cases in 3 time zones.
- `node tools/check-schedule.mjs` — needs the dev server on localhost:3000. Reads what is on the page, so it also
  works when the sample dates have passed (it then checks the "No dates yet" page).
- `node tools/check-about.mjs` and `node tools/check-home-v4.mjs` must still pass.

## Fixed along the way

- "Enquire" used to change only the address: nothing scrolled and the form was not filled in. It now works.
- Title, list and header logo share one left edge on laptop (the old list sat 20px to the left).
- "Today" is Hong Kong's date for every visitor, not the date of the visitor's own time zone.

## Not built (ideas for later)

- A hover preview of a date on laptop.
- A link that opens the page in Table view (`?view=table`).
- "Starts in 6 days" on programs that begin within two weeks.
