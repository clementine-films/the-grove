# Grove · Stage C · 7 Call Sheets

Before anything else:
1. Rename this chat to "Grove · Stage C · 7 Call Sheets".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (5) Part 4, the Movie Magic items, is live. If it isn't, tell me and stop.

Build Call Sheets (Days, Reminders, Sent Versions, the sheet itself, sending) from the approved mock, phone included, on its own branch. Travel and Map is the next build, not this one. If it's too big for one build, split it into parts that each go live on their own, and tell me the split first. Build and test without stopping until you have screenshots to show me, phone first. Merge only on my yes. If something new needs my decision, ask me once, multiple choice, one question at a time, your recommendation first and marked. A question from me is not a decision.

MY CRITICAL RULES
- A side panel never blocks the page behind it. With any panel open, every column stays in view at 1440 and 1280. Measure it.
- Before you tell me it's ready, put each screen beside its picture in design/callsheets-look/ (index.html; app.js, events.js, travel.js, base.css and cs.css are the spec).
- Never leave an agreed item out. If something seems impossible, read the mock and the chats where it was agreed first.
- My call sheets follow my own template. Never check them against NYU's.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (1) Shared Pieces with what it says to use, STAGE C (2) to (6), 2B, CASTING, CALL SHEETS, TRAVEL AND MAP CHECK: APPROVED in the Polish Stage Plan with its FOR THE BUILDS lines, and Stage B (5) and (8), Call Sheets And Travel.
- design/callsheets-look/LIVE-CONTENTS.md (every live control and its place in the mock) and design/casting-look/CHECK-2B.md, sections 1 and 2 (every item, its state and my answers).
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the Call Sheets and Travel tab, its GS and CT rows included; Summary › Your Answers; One Order › Stage C, Call Sheets. My answers win.
- design/harness/README.md, and my saved preferences.

WHAT TO BUILD (LIVE-CONTENTS.md and CHECK-2B.md are the full list; the mock wins elsewhere)
- The Sheet Is The Screen (spec 15): the day's sheet is what you edit, with the side menu, and no separate Layout panel.
- One Cast row per actor, and a double's row only on twin scene days. Credit Name.
- Pre-Rig is the first line under Electric in Crew, on the Master and Electric's own sheets (GS20).
- CT11, CT12, CT15 (separate PDFs per person, and Print Changed), CT43, and the look of CT13.
- My Dec 21 Crew Meet and places answers. With a Crew Meet at a home, the Director's and 1st AD's own copies of the Master show the address on days they report there; any other copy reads "Priya's home", except a producer's.
- Ran Long, From the Schedule and From the Sequencer, in the same place as Changed Since Sent (2.24).
- A day's needs are not on the call sheet (BD79, closed).
- Est. Wrap is the start of the wrap row. The release time stays on that row.
- Correct ct8: it waits for a Travel choice the sample no longer has.

WATCH FOR
- One plan, one drawing: Call Sheets never keeps its own idea of who rides where. It reads Travel's plan for the last page of each person's PDF, Report To and Your Travel.
- Crew Call is the Crew Meet's time. Crew who report there take it, crew who go straight to set take the on-set call, and a typed call wins over both. Check the live site against this first.
- Sheets hold home addresses and phone numbers. Keep every guard on who sees them. No database rule changes: if one seems needed, stop and ask me.
- A sheet already sent never changes. Sent Versions, Confirmed and each person's own copy open as they were.
- No print changes unless the mock changes it. Compare with the version before.
- Anything I type recalculates by itself: no extra button and no notice. Nothing I type jumps the page to the top.
- A production saved before this build opens with everything in place.
- KEEP every feature, field, key, print and record. Nothing is dropped without asking me.

HOW TO WORK
- Test only in the cloud harness, never my live account. Use my private test film (its own skill in my account) for what you show me, and Orchard Hours too. My film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push.
- No helper text on screen. Titles in Title Case. No gray text. No cream headers. No number keys. Clock times with AM and PM.

TEST
- Every control twice, then leave and come back, at 390, 1440 and 1280. Every listed key from every kind of control. The sample, a blank production, one saved before, view only, someone who may not see addresses, two people at once.
- Phone: measure every page with fit390.mjs. The shared suite and the Call Sheets', Travel's, Schedule's, Casting's and DPR's tests, before and after. A test may change how it finds something, never what it checks.

SHOW ME
- Phone screenshots first, then laptop. A list of what is removed, moved, renamed or new. What wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, bump the version (loadmap.mjs and stamp.mjs). A new file goes in SHELL in sw.js.
- HANDOFF.md, the ledger's Call Sheets and Travel tab and One Order, row by row. Every failure found gets a home.
- Give me the prompt for the next build in One Order › Stage C: Travel and Map.
- If the chat gets too long, tell me and give me a prompt to carry on.
