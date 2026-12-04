# Design reference for Part 3

Each page was designed as a mockup. For every page there is:
- `<page>-phone.html` and `<page>-laptop.html`: the mockup itself as one standalone HTML file with inline styles. Open it in a browser, or read it for exact sizes, colours, spacing, SVG paths and CSS animations.
- `<page>-phone.jpg` and `<page>-laptop.jpg`: a full-page screenshot of the same file (animations frozen).
- Tablet (834px) is the phone file viewed wider. `home-tablet.*` and `schedule-tablet.*` show how the two-column tablet layout looks.
- Desktop (1920px) is the laptop file viewed wider, content centred.

These files are a visual reference only. Do not copy their markup into the app as-is: port each section into the project's own components.

## Images in the mockups
Pictures appear as `/_blob/<id>` and show as grey in the screenshots. They are files the project already has:
- `fa38f8cc…` = the EKAA logo (`logo.png`, never the SVG logos)
- `05fe347e…` = the Hong Kong harbour artwork used in the Home hero
- `4c605f49…` = the artwork used in the footer band
- `41006c49…` = the still used for the founder video

Small pictures embedded as `data:` URIs (director photos, affiliation logos, the HEAL and INSIGHT drawings, two workshop photos) are low-quality stand-ins. BUILD_BRIEF_PART3.md lists where the originals come from.

## Sample content in the mockups: never ship it
- Schedule dates, the trainer name "Pooja Arora", and the "Family Constellation 30–31 January 2027" banner are samples.
- `[Student name]`, `[Level completed]`, `HK$ [fee]`, `[Date — EKAA to supply]` and similar bracketed text are placeholders.

## data/world-map.json
Ready-made geometry for the "EKAA around the world" map (Natural Earth projection, viewBox `0 0 1000 436`):
- `land`: one SVG path for all land
- `borders`: one SVG path for country borders
- `hi`: SVG paths for the highlighted branch countries (keys are ISO numeric codes: 356 India, 840 USA)
- `pts.hk`, `pts.centres`, `pts.dots`: projected [x, y] positions of Hong Kong, the other main centres, and the places where therapists practise
The point positions were traced by eye from a screenshot of EKAA's own map and are approximate.
