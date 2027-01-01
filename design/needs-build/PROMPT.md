# Grove · Stage C · 6 Production And Set Needs

Before anything else:
1. Rename this chat to "Grove · Stage C · 6 Production And Set Needs".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (5) Part 3, the books, is live. If it isn't, tell me and stop.

Build Production & Set Needs (Needs, By Day, To Do, Returns, Gear with School Gear and Drop-In, Equipment, and the Set Needs side of Incoming) from the approved mock, phone included, on its own branch. If it's too big for one build, split it into parts that each go live on their own, and tell me the split first. Build and test without stopping until you have screenshots to show me, phone first. Merge only on my yes. If something new needs my decision, ask me once, multiple choice, one question at a time, your recommendation first and marked. A question from me is not a decision.

MY CRITICAL RULES
- A side panel never blocks the page behind it. With any panel open, every column stays in view at 1440 and 1280. Measure it.
- Before you tell me it's ready, put each screen beside its picture in design/needs-look/ (index.html; pages.js, panel.js, core.js, events.js and nd.css are the spec).
- Never leave an agreed item out. If something seems impossible, read the mock and the chats where it was agreed first.
- A budget account always shows its department, never a bare code and name.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (1) Shared Pieces with what it says to use, STAGE C (5) Parts 1 to 3 (what to use), entry 3, PRODUCTION AND SET NEEDS: APPROVED, in the Polish Stage Plan, and Stage B (2) Budget And Needs Logic.
- design/needs-look/: LIVE-CONTENTS.md (every live control and its place in the mock) and CHECK-3.md (every prompt item and ledger row, clashes, what wasn't tested).
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the Budget & Needs tab, the GS rows at its end included; Summary › Your Answers; One Order › Stage C, Production & Set Needs. My answers win.
- design/harness/README.md, and my saved preferences.

WHAT TO BUILD (LIVE-CONTENTS.md and CHECK-3.md are the full list; the mock wins elsewhere)
- Needs: All, Still to Get, Problems and Over Budget (BD63). Department groups that open by importance, rows like a shopping list, problems as red words, one + Need, one word per idea (BD68 to BD71, BD73, BD74, rec 74). Each × quantity = total: a new quantity keeps the price of each and moves the total (GS68).
- The need panel: head, steps, What and When, Money, Getting It, Returning It, Requirements, Paperwork with the Equipment Rental Agreement (CR47), Notes and Photo (GS71: prints only when Photos is ticked). Sections open by what's next, not all forced open.
- The difference rows: a rental's payment after it's paid (BD53), a quantity changed in Script Desk (BD64). The logic is live.
- Catering: one need per day with a headcount (BD59).
- Ignored, with Restore, for changes and breakdown suggestions (GS70).
- Gear: Needed, Covered and Short on one line (rec 75). Gear needs counted on Needs, with a link mark to Gear (BD67). Gear sits under Camera, Grip, Electric, Sound, SFX and Video Village, and existing gear needs are moved across; NYU's headings stay inside School Gear (GS69).
- By Day, To Do, Returns, School Gear, Drop-In and Equipment, as drawn.
- The Set Needs side of Incoming (GS61).
- Phone: By Day and To Do don't move by themselves after typing (GS80).
- Helper text: none on screen. The page was cleaned Dec 23: keep it clean.

WATCH FOR
- Money is protected: only people with budget access may read it. A department lead sees only their department, with no money. Keep every guard. No database rule changes: if one seems needed, stop and ask me.
- Budget & Books was just restyled: Set Needs posts to Incoming, Expenses (a bought need is an entry marked Estimate) and Vendor Payments. Check each still lands, and that every budget total is the same before and after, to the cent.
- Equipment is the Shot List Sequencer's page: what it sends to Gear and Travel must not change.
- Every print stays as it is, except what the mock adds (Photos). Compare the version before with this one.
- Anything I type recalculates by itself: no extra button and no notice. Nothing I type jumps the page to the top.
- A production saved before this build opens with everything in place, gear needs included.
- KEEP every feature, field, key, print and record. Nothing is dropped without asking me.

HOW TO WORK
- Test only in the cloud harness, never my live account. Use my private test film (its own skill in my account) for what you show me, and Orchard Hours too. My film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push.
- No helper text on screen. Titles in Title Case. No gray text. No cream headers. No number keys. Clock times with AM and PM.

TEST
- Every control twice, then leave and come back, at 390, 1440 and 1280. Every listed key from every kind of control. The sample, a blank production, one saved before, view only, a department lead, someone without budget access, two people at once.
- Phone: measure every page with fit390.mjs. The shared suite and the Needs', Gear's, Budget's, books', Squeeze's and Travel's tests, before and after. A test may change how it finds something, never what it checks.

SHOW ME
- Phone screenshots first, then laptop. A list of what is removed, moved, renamed or new. What wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, bump the version (loadmap.mjs and stamp.mjs). A new file goes in SHELL in sw.js.
- HANDOFF.md, the ledger's Budget & Needs tab and One Order, row by row. Every failure found gets a home.
- Give me the prompt for the next build: Budget Part 4, design/budget-build/PART4.md.
- If the chat gets too long, tell me and give me a prompt to carry on.
