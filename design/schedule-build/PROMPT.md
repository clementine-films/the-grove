# Grove · Stage C · 2 Schedule

Before anything else:
1. Rename this chat to "Grove · Stage C · 2 Schedule".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (1), Shared Pieces, and the light times fix (Dec 28) are both live. If one isn't, tell me and stop.

The Schedule in the look I approved, phone first. On a phone it's close to unusable today: most of every page is cut off. Change the drawing, not the logic, except the new behavior listed in Part 2. It goes on its own branch and merges only on my yes.

MY CRITICAL RULE
- A side panel never blocks the schedule. With any panel open, every column stays in view at 1440 and 1280. Measure what each panel hides, on every page and tab, not only that it opens.
- Before you tell me it's ready, put each screen beside its approved picture: design/schedule-look/, and rec 2's After in Master Findings (https://claude.ai/artifact/4kWzcqKMzTXNjAWsozcDFv, Interface Direction, Before And After).

DRIVE THROUGH
- Ask me everything you need in one round, before building: multiple choice, your recommendation first and marked. Skip what I've already answered. Then build and test without stopping, until you have screenshots to show.
- Part 1 is its own merge, so the phone is fixed first. Don't hold it for Part 2.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", what Shared Pieces left for other builds to use, and in POLISH STAGE PLAN the Schedule entries: SCHEDULE: APPROVED with every round, 2A, and "For the Schedule build (Dec 28)".
- design/schedule-look/: the mock is the spec. CHECK-2A.md says what is drawn and what isn't.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the Schedule tab (rows marked Screen), Summary › Your Answers, and One Order › Stage C, Schedule. Your Answers win.
- design/harness/README.md, and my saved preferences.

WHAT SHARED PIECES LEFT YOU (live Dec 28; use these, don't draw your own)
- grove-shared.css: the gz- classes for buttons, tags, badges, tabs, folds and the view switch, and one set of text sizes. This build puts them inside the Schedule, and takes the Schedule's names off that file's "nothing under 11 px" list.
- The header, stage row, phone bar, ☰ and Page picker. Leave them as they are.
- The docked panel: 390 px, its own scroll, black head (a scene's keeps its strip color). Esc and leaving close it.
- The Board beside a panel: bdTight, BDMIN and BDPAIR in index.html already keep every column by pairing them. Your redrawn Board replaces them, and keeps what they do.
- GroveSide.fit(): other tables tighten beside a panel. A wide day grid that scrolls in its own box goes in its KEEP list.
- design/harness/shared.mjs checks all of this. It passes before and after.

PART 1 · THE LOOK, AND EVERY PAGE USABLE ON A PHONE
1. Every page fits 390 px: Board, Calendar, Day Schedule, DOOD, Suggestions, Scene Data, Elements, Rules & Validation, Setup, Versions & History, Print & Reports, Strip Colors, Layouts, the Light view and every side panel.
2. Seven pages were not drawn in the mock: Calendar, Day Schedule, Schedule Summary, Scene Data, Rules & Validation, Print & Reports and Layouts. Fit them to the drawn ones, then show me those seven at phone size first.
3. What I saw on Dec 28, at 390 px:
   - Done in Shared Pieces: the Page picker replaced the side menu, so the page has the full 390 px.
   - Measured after it, still running off the screen: Setup, Elements, Board, Layouts, and one button in Rules & Validation. Sliding sideways in their own box: Scene Data, the Rules & Validation table, Print & Reports, Strip Colors. Versions & History fits.
   - The Board keeps 46 px free on its left for comment marks. On a phone, give that back to the page.
   - Board: strips cut off after I/E, so no set, cast or pages show, and the tabs run past the edge.
   - Elements: "Possibly the same element" squeezed into one word a line, and Merge cut off.
   - Rules & Validation: the Add a Rule boxes and the rules table cut off.
   - Print & Reports: the report list, options and watermark cut off.
   - Strip Colors: no grid shows (GS45). Setup: only its section list shows at first.
   - Versions & History: the name box was cut off. The page fits now; check the box.
   - A panel open in Elements makes the page wider than the screen, and the From Locations card is squeezed (GS66). Fixed for a laptop in Shared Pieces; check it on a phone.
4. The approved look at 1440 and 1280 for everything drawn: Board, scene panel, Light, DOOD, Suggestions, Elements, Versions & History, Strip Colors. GS43, SH18, SH20.
5. GS61: a click on a button right after typing in a field must land. Redraw after the click.
A page passes on a phone only when I can read it and do its job without zooming or scrolling sideways. A wide grid (Strip Colors, DOOD, the Calendar) may scroll inside its own box, with its first column held in place and a clear sign that there is more.

PART 2 · WHAT'S NEW, AFTER PART 1 IS LIVE
- The Light view (Bold 9, rec 44): light fixes, Split Scene, Light From and Until, Reorder, Move Crew Call, Insert Hold. Never a fix on, or a move to, a day already shot (GS62).
- Twin scenes, trades and day order in Suggestions, and Setup (SH22) straight from fix-3.
- Fix-3 4.1 to 4.4 and recs 47, 48, 49 and 51, whatever Part 1 left.
- Say first which of these are already live, changed by a later decision, or would clash with something built since.

KEEP
- The light times fix: a day whose locations have no address yet uses the city set in Settings, named with a link; with neither, Not Checked. The mock's Light view was drawn before it and has a Place list with "Another Place". Draw what is live in the mock's style, and ask me whether Another Place stays as a quick look that changes nothing.
- The scene panel's Script tab is the page alone, with no paragraph above it.
- Every feature, key, print and record on the live Schedule. List each control before you start and where it goes. Nothing goes missing without my yes.
- What Script Desk and Shot Plot read: shoot days, scenes, takes and the link record. No database rule changes.

TEST
- Every control twice, then leave and come back, at 390, 1280 and 1440: the sample, a blank production, a production saved before this build, a view-only person, and two people at once. Start from where I start: mouse or finger into things, then keys.
- At 390, check every page, tab and panel by measurement: nothing runs past the edge of the screen. Keep that check in the harness for every Stage C screen after this one.
- The Schedule's older tests pass before and after. A test may change its selectors, never what it checks.
- Test only in the cloud harness. My test film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push. Run it on Orchard Hours too.

SHOW ME
- Phone screenshots first, every page, then laptop. A list of what is removed, moved, renamed or new. What wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, bump the version, and go straight on to Part 2.
- HANDOFF.md, the ledger's Schedule tab and One Order, row by row. Every failure found gets a home.
- After Part 2, give me the prompt for the next build: Grove · Stage C · 3 The Squeeze.
- If the chat gets too long, tell me and give me a prompt to carry on.
