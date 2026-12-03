# Prompt to paste into Claude Code AFTER step 5 of Part 1 is finished

Part 1 is done. Now build the rest of the site, working through the night without waiting for my review between pages.

Read docs/BUILD_BRIEF_PART2.md fully and every file in docs/content-source/. Part 1 (docs/BUILD_BRIEF.md) still applies in full. There are no mockups for these pages: build them from the templates, components and tokens you already made, exactly as Part 2 describes.

Work through Part 2 §D groups 1 to 7 in order. After each group run typecheck and build, take the 390 and 1440 screenshots it asks for, and continue straight to the next group. Write every decision and every problem into docs/PART2_REPORT.md as you go. Only stop for: a permission prompt, a build error you cannot fix after two attempts, or a real contradiction in the content.

Rules that override anything else:
- Use the text in docs/content-source/ verbatim. Lines marked [SOURCE TYPO], REVIEW FLAG, [EKAA to …], PENDING, or anything in [brackets] or after ">" are notes for EKAA, never visitor text. Record all of them in CONTENT_NEEDED.md.
- Never carry over INR prices, Indian addresses, +91 numbers, India session dates or India trainer/therapist lists.
- Pages without real content are built but unpublished, and their menu/footer links are hidden. Privacy and Terms show the holding page until EKAA approves the drafts.
- One source of truth for published pages (content/siteSettings.ts → pages) that drives header, drawer, footer and sitemap.
- Same design language as Part 1: page background #FBF7EE, no new colours, fonts, shadows or radii, white only where Part 1 §1 allows.
- Do not touch ../ekaa-hongkong. Only stop processes that match both "next" and "ekaa-hk-web". Ask before any rm -rf, and only inside this project.

When group 7 is finished, give me a short summary: the list of published routes, the list of hidden routes and why, and the top items EKAA must supply.
