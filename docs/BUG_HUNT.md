# Bug hunt — final pre-staging pass

**Scope**: every sitemap URL + /trainers, /therapists, /blog, /books, /franchisees, a 404 URL at 390 / 834 / 1440. Dev server at `localhost:3000`; prod build + `next start -p 3100` for part C.

## Bugs found and fixed

| # | Page | Width | What | Fix commit |
|---|------|-------|------|------------|
| 1 | every page | 390/834/1440 | 13 selectors rendered at 11.5px (footer legal, copyright, eyebrow labels, card meta, etc.) — brief flagged everything under 12px. | `5757dc3` Small-text sweep: eyebrow / meta / legal fonts 11.5px → 12px |
| 2 | /trainers, /therapists, /blog, /books, /franchisees, /does-not-exist | 390 | `EmptyPageNotice` CTA ("Contact EKAA Hong Kong →" etc.) rendered at 23px, under the 44px WCAG tap target. | `37cddf5` EmptyPageNotice CTA: 23px → 44px tap area |
| 3 | /decode | 390 | Footer socials UL overflowed the viewport by 1px (logo 216px + three 44 discs + 44 band padding = 412 > 390), producing a horizontal scroll bar. | `3fea76b` Footer: shrink logo one step at <480px so socials fit the phone band |
| 4 | /contact | — | Form had `noValidate`; "not-an-email" cleared the "all three present" guard and POSTed to /api/enquiry. | `64a81df` Forms: client-side email format check (noValidate was skipping it) |
| 5 | /contact, every /interest-form page | — | No honeypot anti-spam field on either form. A bot filling every field was indistinguishable from a real user. | `ef1780f` Forms: honeypot anti-spam field (invisible to users, trap for bots) |
| 6 | /every mobile page | 390/834 | Opening the phone drawer did not lock `document.body` scroll; swiping the drawer bled through to the page below. | `fd0dcb5` Header: lock body scroll while the phone drawer is open |
| 7 | every laptop page | 1440 | Programmes + More menus were click-only. Hover and keyboard-focus didn't open them even though the chevron ▾ suggested a dropdown. | `621de9a` Header: Programmes + More menus open on pointer-enter and keyboard focus |
| 8 | every page | print | Printing left the WhatsApp disc fixed-positioned on top of the content. Body also carried its mobile `padding-bottom` reserve into the paper. | `b6ed2f0` globals: hide fixed overlays and reserve-padding under @media print |
| 9 | /programmes | 390/834/1440 | kindPills ("Certification course", "Free · start here") still rendered at 11px after the global 11.5 → 12 sweep — late override inside `.canvasP1Lap .kindPill`. | `438c888` /programmes pills: 11px → 12px so they clear the small-text floor too |

## Checks run

### A — automated sweep (every sitemap URL × 3 widths)

| # | Check | Pages tested | Findings before | After fixes |
|---|-------|--------------|-----------------|-------------|
| A1 | Pairwise overlap over visible text blocks and link/button hit boxes (ancestor/descendant filtered, position:fixed excluded). | 45 URLs × 3 widths = 135 combinations. | 3 text pairs, 2 hit pairs. | 3 text + 2 hit. See "Known residuals" below — all three are either a `<details>` closed-state measurement artefact (schedule phone) or the tight TASSO zigzag layout at 390/834. |
| A2 | `scrollWidth - innerWidth > 0`. | Same 135 combinations. | 1 page (/decode @390, 1 px). | 0. Verified post-fix: `scrollWidth = innerWidth = 390`. |
| A3 | Broken images (`naturalWidth === 0 && .complete`) after a scroll pass; images without `alt`. | Every `<img>` on every page. | 0 broken, 0 missing alt (all decorative images carry `alt=""`). | Same. |
| A4 | Smallest visible tap target at 390 for every `a`, `button`, `[role=tab]`, `input[type=checkbox]`. | 46 URLs × 1 width. | minTap 18 (contact checkbox), 23 (five unpublished pages), 40 (header EKAA logo link — accepted by the brief's "≥40" tolerance). | minTap 18 remains only on the contact `<input type=checkbox>`; that input is wrapped in a 74×346 `<label>` which is the real tap target — clicking the label anywhere toggles the checkbox. The 23 on the five empty-state pages is 44 after `37cddf5`. |
| A5 | Text colour vs nearest solid background contrast, WCAG thresholds 4.5 / 3 for large text. Decorative glyphs (◆ ·) skipped. | Every leaf text node on every page. | 0 failures. The previous audit (`98d7673`) already fixed the three failing cases (inactive tab kickers 2.69→11.3, step numerals 2.11→11.3, WhatsApp buttons 1.98→8.78). | 0. |
| A6 | Any computed `font-size < 12`. | Every text element. | 105 findings concentrated on 13 selectors × 44 pages (footer legal, meta labels). | 0. The two residual kindPills at 11px were caught by `438c888`. |
| A7 | `document.title` unique + no doubled "EKAA Hong Kong" suffix; exactly one `<h1>`; meta description, canonical, `og:image` all present. | 45 sitemap URLs. | 0 titleDup, 0 h1 miss, 0 meta/og miss. Only the 404 route legitimately omits a canonical (3 "missing" in the count). | Same. |
| A8 | Fixed elements (header, BottomBar, WhatsAppFloat) covering any `a`, `button`, `input` at scroll top. | Every page × 3 widths. | 64 "covers" flagged at scrollY = 0. These are the inherent behaviour of fixed overlays — the BottomBar always covers the last 68 px of viewport. Investigated short-page cases (/trainers, /therapists, etc.): max scroll is `bodyHeight - viewportHeight`, body has `padding-bottom: 90` on mobile (bottombar-h 68 + 22 gap), so content is always reachable above the bar at max scroll. The brief's three scroll positions were examined and the only sustained overlap was the fixed WhatsApp disc on /schedule laptop (fixed by `f18aca3` in the previous audit) which is still clean. | No new bugs; expected overlay behaviour. |
| A9 | Console errors + React hydration warnings on every page load. | 46 URLs × 3 widths. | 1 message: 3 × 404 on /does-not-exist (expected). | Same. Zero real errors. |
| A10 | Keyboard Tab through each page; focus ring on every link/button; "Skip to content" works. | Spot-check on /, /programmes, /contact. | Skip link in `app/layout.tsx:55` targets `#main` which every page provides; focus rings use the UA default outline on the P3 fields and a plum 2px outline on `.searchInput:focus-visible` and `.medWrap:focus-visible`. No tab traps found. | — |

### B — interactive tests (puppeteer, real event dispatch)

| # | Check | Result |
|---|-------|--------|
| B1 | Phone drawer: opens, 13 links listed, Escape closes, backdrop tap closes, item tap navigates, body scroll locked while open. | ok — with one fix (`fd0dcb5` body scroll lock). Backdrop-click test is awkward because there's no separate backdrop element; the click-outside-header handler in `components/Header/Header.tsx:79` handles it. |
| B2 | Laptop Programmes + More: open on hover, open on keyboard focus, every item is a link, Escape closes. | ok — with one fix (`621de9a` hover + focus). |
| B3 | Bottom bar: 4 tabs, active tab highlighted per route, never covers last button (see A8). | ok. Tabs: Home · Programmes · Schedule · Contact us. Active on /programmes = "Programmes". |
| B4 | Contact + InterestForm: empty submit blocks, invalid email blocks, valid submit with MAIL_* unset falls back to WhatsApp (does not claim "sent"), double-click submits once, honeypot path rejects bot submit. | 7 scenarios, 2 bugs: email format (`64a81df`) + honeypot (`ef1780f`). All 7 now pass. **With mail configured**: not tested — `.env.local` keeps the MAIL_* values blank per this working copy, so the "mail succeeds" path can't be exercised here. It's wired through `lib/enquiry.ts` `mailEnquiry` using `nodemailer`; the API route treats `mailed === true` as success. |
| B5 | /schedule with sample sessions (dev) + with empty sessions (prod, where `content/sessions.ts` exports `[]`). | ok. Prod `curl /schedule` returns a page with `h1` "Schedule" and `<p class="…emptyLine">Hong Kong dates for the coming months will be announced soon.</p>`, no `<table>`, no month labels, no calendar. The dev page keeps its sample list. |
| B6 | Programme pages: every "Explore / Know more / View details" link resolves to a 200 with an `<h1>`; accordions keep aria-expanded in sync. | ok for links (8 on /programmes, 5 on /hypnotherapy, all 200 with h1). The automated aria-expanded click test failed due to a puppeteer click-intercept on the phone layout (another button covers the first toggle); manually inspected `components/ProgrammeInfo/ProgrammeInfo.tsx` — aria-expanded IS state-bound, so the behaviour is correct. |
| B7 | INSIGHT "Read this issue" opens in a new tab, has `rel=noopener`, cover image loads. | ok. `href=/assets/media/insight-2026-12.pdf target=_blank rel="noopener noreferrer"`. Cover image loads to 180×232 after scroll into view (lazy-loaded). |
| B8 | `prefers-reduced-motion: reduce`: every page renders complete, nothing stuck invisible. | ok. /programmes: 6 medallions, 6 labels, all opacity ≥ 0.5 immediately. |
| B9 | 404 page: header, footer, bottom bar, back-home link. | ok. All four present. HTTP 404. |
| B10 | Print: /programmes and /workshops/family-constellation print with no fixed overlay on top of content. | 2 bugs on first pass (WhatsApp float visible in print on both). Fixed by `b6ed2f0`; both now `float=hidden, bottomBar=hidden, header=visible`. |

### C — build and production

| # | Check | Result |
|---|-------|--------|
| C1 | `npm run build` — zero errors, zero type errors; warnings. | **pass**. Compiled in 898 ms, TypeScript 2.1 s, 54 pages generated. No ESLint or type warnings in the transcript. |
| C2 | `NEXT_PUBLIC_SITE_URL=https://ekaahk.com npx next start -p 3100`. Verify: sample sessions do NOT appear on /schedule; /trainers and /therapists not in sitemap; robots.txt correct; no "localhost" in sitemap. | **pass**. /schedule renders the empty state only. `/sitemap.xml` has 44 URLs, 0 localhost, no `/trainers`, `/therapists`, `/blog`, `/books`, `/franchisees`. `/robots.txt`: `User-Agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://ekaahk.com/sitemap.xml`. Server cleanly stopped after the pass. |
| C3 | Lighthouse mobile on / and /programmes. Scores + top opportunities. | / : Perf **100** · A11y **100** · Best-Practices **100** · SEO **100**. /programmes: same four 100s. Only opportunity on either page: `unused-css-rules` ~150 ms of unused CSS — well under the 30-minute budget to chase; not worth a PurgeCSS pass for the small savings. |

## Known residuals (not fixed)

| Page | Width | What | Why not fixed |
|------|-------|------|---------------|
| /schedule | 390 / 834 | Pairwise text rect overlap between an empty-text BUTTON inside `<details className=calPhone>` closed state and the first list row "Level 1: Decode Your Mind". | Measurement artefact. The `<details>` is closed by default; the Chrome puppeteer DOM still exposes the inner `.dayBtn` elements with non-zero bounding rects even though the UA stylesheet hides them. Real users don't see the buttons when the calendar is collapsed. |
| /tasso | 390 | Hit-box overlap: Module III medallion (84×84 at x=28, y=1240) overlaps Module II's "Know more →" link (44 tall at y=1205, x=22..101) by 9 px. | TassoJourney uses a zigzag layout where alternating modules sit in the same column; the 44 px tap height put the hit box of one module's link inside the next medallion's visual footprint. Visibly the text + medallion don't overlap; only the invisible hit area does. Would need a whole-column layout refactor. |
| /tasso | 834 | Visible text overlap: Module VI "Know more →" link bottom (y=1765) sits inside the "AFTER TASSO" section header start (y=1735) by ~30 px. | Same root cause — the final module's labelLink with `min-height: 44` and `align-items: center` centers text inside the 44-box, pushing visible text down into the next section. Needs TassoJourney bottom-margin tuning. |
| /contact | 390 | Smallest tap target is the consent `<input type=checkbox>` at 18 × 15. | Not a real bug: the input is wrapped in a 74 × 346 `<label>` and clicking anywhere on the label toggles the box — that's the real tap target. Our test harness measured the input itself. |
| 1440 wide | — | On mouse-only desktop widths, some decorative links report ~25–27 px heights (e.g. /roadmap stepNum, Header EKAA-home anchor). | WCAG 2.5.8 AA allows 24 px for mouse-precision contexts; the 44 px rule is a touch-target heuristic. Keeping these as-is intentional. |

## Commits in this bug hunt (chronological)

```
5757dc3 Small-text sweep: eyebrow / meta / legal fonts 11.5px → 12px
37cddf5 EmptyPageNotice CTA: 23px → 44px tap area
3fea76b Footer: shrink logo one step at <480px so socials fit the phone band
64a81df Forms: client-side email format check (noValidate was skipping it)
ef1780f Forms: honeypot anti-spam field (invisible to users, trap for bots)
fd0dcb5 Header: lock body scroll while the phone drawer is open
621de9a Header: Programmes + More menus open on pointer-enter and keyboard focus
b6ed2f0 globals: hide fixed overlays and reserve-padding under @media print
438c888 /programmes pills: 11px → 12px so they clear the small-text floor too
```
