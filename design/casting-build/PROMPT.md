# Grove · Stage C · 4 Casting

Before anything else:
1. Rename this chat to "Grove · Stage C · 4 Casting".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (3) Part 3, Decided, Not Applied, is live. If it isn't, tell me and stop.

Build Casting (People › Casting: Roles, Candidates, Sessions, Breakdown, the candidate panel) from the approved mock, phone included, on its own branch. Build and test without stopping until you have screenshots to show me, phone first. Merge only on my yes. If something new needs my decision, ask me once, multiple choice, one question at a time, your recommendation first and marked. A question from me is not a decision.

MY CRITICAL RULES
- A side panel never blocks the page behind it. With any panel open, every column and card stays in view at 1440 and 1280. Measure it.
- Before you tell me it's ready, put each screen beside its picture in design/casting-look/ (index.html; app.js is the spec).
- Never leave an agreed item out. If something seems impossible, read the mock and the chats where it was agreed first.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (1) Shared Pieces with what it says to use, STAGE C (2) and (3), and every section on Casting: "CASTING: APPROVED" in the Polish Stage Plan (its six recs), 2B, Stage B People, Casting and Locations, and Hired As (`grove-hire.js`).
- design/casting-look/: CHECK-2B.md (every item and its state, and my answers), LIVE-CONTENTS.md (everything on the live Casting and where it goes).
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the People & Casting tab, every row about Casting, "Screen Items For The People And Casting Polish Builds", "Helper Text for the Polish Build" (HT260 to HT273) and "Screen Halves For The Polish Builds"; Summary › Your Answers; One Order › Stage C, Casting. My answers win.
- design/harness/README.md, and my saved preferences.

WHAT TO BUILD (the list is in CHECK-2B.md; the mock wins)
- Candidates opens on the Wall, with List and Wall. Every role on one page; each band folds; cast roles start folded.
- Cards: headshot, Yes Maybe No, Choice, next session, red Day chip, Minor, Travels, union tag. A picked card is yellow with a black edge, not orange.
- Headshot upload: drop on a card, the panel or its window, or choose a file; shrunk first.
- + Role asks Cast, Featured Extra or Background. Not in Script until Script Desk tags it, then it becomes the script's own role: one record.
- A new role waits under Hired As · To Choose (PL23).
- Plays Both or Release From the Other Role: the days both work, twin scenes that need a double, who is released.
- Sessions: Auditions and Callbacks, each with a Format; old Self-Tapes sessions become Auditions · Self-Tape; the day as a clock with I and O; one tap on In or Out on a phone; Move To another session's open slot, with the invite status and notes.
- The date line per role; Casting Dates shows the span of the audition sessions, dashed, under the typed date.
- Breakdown is the sheet agents get, with no separate preview; ⌥↑ ⌥↓ moves a role. The Casting prints went live Dec 23: don't change a print.
- The panel: Audition Answer, Callback Answer, Times Called Back; Requirements folded, with "Meets 2 of 3" on the fold; "1 · June" everywhere (PL40, PL42, PL43); one word per state with the Roster.
- Sides as links on Candidates and Sessions (PL17), and PL18, PL19, PL20.
- Keys: arrows between cards, Return, Esc, Y M N, F S T, comma and period to move a card, / for search. No number keys.
- Not now: folding many audition days into one card (rec 6).

WATCH FOR
- Records hold real people's details. Keep every guard on who may see contacts, conflicts, private notes and offers. No database rule changes: if one seems needed, stop and ask me.
- The confirmed actor's facts are the Roster's (`rosterP`, `live()`), booking is `GroveCast.bookOf`, availability is `GrovePeople.avOf`, Hired As is `grove-hire.js`, and the crowd lives in Casting for Clearances too. Don't make a second home for any of them.
- `GroveCast.walkOn`, `rosterFill`, the Offer rate to Budget › Incoming, and recasting (`GrovePeople.recast`) must work the same from the Wall.
- Dual roles reach Call Sheets, the Schedule, the DOOD and the Budget: check each still counts the actor's days once.
- A production saved before this build opens with everything in place.
- KEEP every feature, field, key, print and record. Nothing is dropped without asking me.

HOW TO WORK
- Test only in the cloud harness, never my live account. Use my private test film (its own skill in my account) for what you show me, and Orchard Hours too. My film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push.
- No helper text on screen. Titles in Title Case. No gray text. No cream headers. Clock times with AM and PM.

TEST
- Every control twice, then leave and come back, at 390, 1440 and 1280. The sample, a dual role, a blank production, one saved before, view only, someone without contact access, two people at once.
- Phone: measure every page with fit390.mjs. The shared suite and Casting's, People's, Clearances' and Call Sheets' tests, before and after. A test may change how it finds something, never what it checks.

SHOW ME
- Phone screenshots first, then laptop. A list of what is removed, moved, renamed or new. What wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, bump the version (loadmap.mjs and stamp.mjs). A new file goes in SHELL in sw.js.
- HANDOFF.md, the ledger's People & Casting tab and One Order, row by row. Every failure found gets a home.
- Give me the prompt for the next build: Grove · Stage C · 5 Budget.
- If the chat gets too long, tell me and give me a prompt to carry on.
