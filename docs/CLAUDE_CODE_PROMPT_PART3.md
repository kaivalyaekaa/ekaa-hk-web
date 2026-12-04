# Prompt for Claude Code — Part 3

Paste everything below the line into Claude Code, in the `ekaa-hk-web` project. It expects `BUILD_BRIEF_PART3.md` and `design-reference.zip` to be in your Downloads folder.

---

We are starting Part 3 of the EKAA Hong Kong website: the redesign of all main pages. Parts 1 and 2 are finished and committed.

First, bring in the Part 3 files. I keep them in my Downloads folder: `C:\Users\Kaivalya T V\Downloads`. The two files are `BUILD_BRIEF_PART3.md` and `design-reference.zip`. If a name appears more than once there (for example `design-reference (1).zip`), use the newest one.

1. If `docs/BUILD_BRIEF_PART3.md` or `docs/design-reference.zip` is missing in this project, or the copy in Downloads is newer, copy that file from Downloads into `docs/`. Copy only; do not move or delete anything in Downloads, and do not read or change anything else there.
2. Extract `docs/design-reference.zip` so that `docs/design-reference/README.md` exists.

Ask me before each copy and before the extract, one command at a time.

Then read, in this order, and do not skip any of them:
1. `docs/BUILD_BRIEF_PART3.md` (the brief for this part; it wins over the earlier briefs where they differ)
2. `docs/design-reference/README.md`
3. `docs/BUILD_BRIEF.md` and `docs/BUILD_BRIEF_PART2.md` (for the rules and what already exists)
4. The existing code, so you reuse what Parts 1 and 2 built

For each page, open its reference HTML in `docs/design-reference/` and the matching screenshot before you build it. The HTML files are large; read the part you need rather than the whole file at once.

Rules I care most about (the brief has the full list):
- Never start, restart or stop the dev server. I run `npm run dev` myself.
- Never touch `../ekaa-hongkong`, never push git, never touch the git repository in my home folder.
- Never invent content. Anything pending stays hidden. Nothing in brackets and no sample dates, names or banners may appear in a production build.
- No new npm packages.
- Ask for one specific command at a time. Do not ask for broad permissions such as `curl *`, `node *` or `npm install *`.
- Ask me before every download and before deleting anything.

How to work:
1. Write your plan to `docs/PART3_PLAN.md`: the stages, the files you expect to add or change, and any question where the brief is unclear. Then stop and wait for me to say go.
2. Build in the order given in section 9 of the brief. Commit locally after each stage with a clear message.
3. After each stage, run lint and build, fix what they report, and tell me in two or three lines what changed and what I should look at in the browser.
4. If something in the reference cannot be built as shown, or conflicts with the rules, stop and ask instead of guessing.
5. At the end, write `docs/PART3_REPORT.md` as the brief describes.

Start with step 1 now.
