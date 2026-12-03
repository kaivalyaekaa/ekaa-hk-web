# Prompt to paste into Claude Code (run it inside `ekaa-hk-web`)

Read `docs/BUILD_BRIEF.md` fully, then open every file in `docs/mockups/` (12 HTML files: home, hypnotherapy and level1, each at phone / phone-first-screen / tablet / laptop). The mockups are the approved design; the brief explains them. Do not start coding until you have read all of it.

Then rebuild this Next.js app to match them exactly. Work in this order and stop for my review after each step:

1. **Audit and plan.** List what in the current `app/`, `components/` and `content/` can stay, what must change, and what gets deleted. Set up the design tokens from brief §1 as CSS variables and the shared components from §2 (header with the ekaaindia nav items, bottom tab bar, WhatsApp float, footer, What People Say, enquiry form). Reshape `content/` into the collections in §6. Show me the plan; wait for my go-ahead.
2. **Home page** (`/`) per §3, all four widths.
3. **Hypnotherapy family page** (`/hypnotherapy`) per §4, Levels 1–5 only.
4. **Programme detail template** (`/hypnotherapy/[slug]`) per §5, with Level 1 content, the schedule table, and the working enquiry API route (store to a JSON/SQLite file for now + email via env-configured SMTP; log if SMTP is not configured).
5. SEO per §7, accessibility and performance per §8, then the acceptance pass per §10 with real full-page screenshots at 390 / 834 / 1440 / 1920 saved to `screenshots/`, and a short diff report.

Rules that override anything else:
- Content is from `content/` only. Never invent text, numbers, names, fees, dates, testimonials or health claims. Empty fields hide their section; never render placeholder text to visitors.
- Keep the approved ekaahk.com design language (brief §1). Page background is always `#FBF7EE`; white only where §1 allows.
- Use `public/assets/media/logo.png`, never the SVG logos.
- Do not touch `../ekaa-hongkong`. Do not kill node processes you did not start. Ask before any `rm -rf` outside this project.
- Phone/tablet is one fluid layout; laptop/desktop is one fluid layout; the switch is at 1024px.
- When something in the mockup is impossible or clearly wrong, tell me instead of silently changing it.
