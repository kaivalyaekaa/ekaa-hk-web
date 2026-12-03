# EKAA Hong Kong — new site (ekaa-hk-web)

New home page, Next.js 16 App Router, TypeScript, CSS variables + CSS
Modules, mobile-first. Lives beside the existing `ekaa-hongkong/`; that
folder is the live site and is not touched.

## Run it

```powershell
npm install
npm run dev                 # http://localhost:3000
npm run build && npm start  # production build locally on :3000
```

## Checks

```powershell
# Static type check
npm run typecheck

# Horizontal-scroll sweep at 360/375/390/430/768/1024/1280/1440
# (requires a running dev or production server)
npm run check-overflow

# Full-page screenshots at 375 and 1440 into ./screenshots/
npm run screenshots
```

Both check tools use `puppeteer-core` with the system Chrome (set
`CHROME_PATH` if yours isn't at the Program Files defaults).

## Structure

- `app/` — layout, page composition, global tokens.
- `components/<Name>/<Name>.tsx` + `<Name>.module.css` — one component
  per section of the brief.
- `content/` — typed seed data (programmes, sessions, trainers,
  testimonials, FAQs, site settings). Shape matches the future Payload
  CMS collections.
- `lib/` — shared types, WhatsApp URL builder, analytics stub, session
  helpers.
- `tools/` — screenshot and horizontal-scroll checker.
- `CONTENT_NEEDED.md` — anything EKAA still needs to confirm.

## Design tokens

All colours, font sizes, spacing, radii and easings are declared once in
`app/globals.css` at `:root`, and widened at `min-width: 768` and
`min-width: 1024`. Nothing in a component references a raw value.

## Analytics

A `track()` stub pushes events to `window.EKAA_ANALYTICS` (a plain array)
so GA / Plausible / Umami can be wired in later without touching
components. Events: `cta_whatsapp`, `cta_interested`, `path_select`,
`session_click`, `video_play`, `faq_open`, `form_submit`,
`newsletter_submit`.
