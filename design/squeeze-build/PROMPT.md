# Grove · Stage C · 3 The Squeeze

Before anything else:
1. Rename this chat to "Grove · Stage C · 3 The Squeeze".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (2), The Schedule, Part 1 and Part 2, are both live. If one isn't, tell me and stop.

The Squeeze and the Producer's Brief in the look I approved, then Decided, Not Applied. Three parts, each on its own branch, each merged only on my yes.

MY CRITICAL RULE
- A side panel never blocks the page behind it. With any panel open, every column and card stays in view at 1440 and 1280. Measure what each panel hides, on every page and tab, not only that it opens.
- Before you tell me it's ready, put each screen beside its picture in design/squeeze-look/.

DRIVE THROUGH
- Ask me everything you need in one round, before building: multiple choice, your recommendation first and marked. Skip what I've already answered. A question from me is not a decision: answer it, then ask again. Then build and test without stopping, until you have screenshots to show.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (2) Part 1 and Part 2 with their USE THESE, STAGE C (1), STAGE B (12) with its USE THESE and RECORDS, and in POLISH STAGE PLAN the entries THE SQUEEZE: APPROVED and 2A.
- design/squeeze-look/: the mock is the spec. LIVE-CONTENTS.md lists everything on the live Squeeze and where it went. design/schedule-look/CHECK-2A.md has the item by item check.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the Squeeze / Producer Hat tab, Summary › Your Answers, and One Order › Stage C, The Squeeze. Your Answers win.
- design/harness/README.md, and my saved preferences.

ALREADY ANSWERED (don't ask again)
- No 7-day horizon chart: the cards' order and their time-left bars carry it.
- The bands are Today, Next 48 Hours (the next day and the day after), This Week and Later. Quick Fixes split by return date into Next 48 Hours and This Week.
- Protects, lanes and Recommended show only on the open decision, not on every card.
- Scene weight meanings show on hover only. Scenes fold by weight, closed.
- Ranges & Risk's Chance stays a link to The Squeeze.
- The Squeeze Report keeps its own format.

PART 1 · THE SQUEEZE'S LOOK, PHONE INCLUDED
1. Decide as a wall: the bands on the left, the open decision always on the right with its options side by side, reserves along the bottom. Nothing on the wall moves when a card is clicked.
2. Status as a readiness grid with tabs, today marked (HB79), and a cell's panel opening its decision in one click (HB77).
3. Full Page and Shared View restyled.
4. Estimate Against the Cap in the reserves. Free Contingency is one number everywhere, with Left After Risks under it (BD31). Build on contOf, which was reworked on Dec 21.
5. GS61: a click on a button right after typing in a field must land. The Schedule has it live: use the same way.
6. Not drawn in the mock: Scenarios, Decision Log, The Squeeze Report, Decision Brief and Tonight's Calls. Fit the pages to the drawn ones, change nothing they do, and show me those first at phone size.

PART 2 · THE PRODUCER'S BRIEF
1. Rec 38 with HB52 to HB56, as drawn: every input on Decide, and Serves, Departments, Money and Reference to read only; Serves marked with what waits; importance suggested before Serves is filled; "suggested because" goes once I pick another value; scenes fold by weight, and the second list of scenes is gone.
2. GS65: "open item ›" stays inside its row at 1440 with the panel open.

PART 3 · DECIDED, NOT APPLIED (GS63, GS64)
1. A decision stays in Today, marked, until it is applied in Scenarios or marked as done. The counts, Status and the Estimate wait for that.
2. Go Ahead Without It and Live With It get no mark. A backup of the footage gets Mark as Done, not Apply in Scenarios.
3. Reopen takes back the notes the decision wrote in the Brief and the changes applied from it.
4. The saved decision needs an applied state, set and cleared by apply and undo in grove-scn.js. It has to work with dec[id].off. Decisions saved before this build open as they are today: tell me how an old one without the mark reads, before you build it.

WATCH FOR
- Light fits: since Dec 28 the Producer Hat really judges whether an option fits a scene's light (GS84). Before that it never did. Scores and order can differ from older notes and from the mock.
- Dusk, Dawn, Sunset, Sunrise and Magic Hour pass in a morning or an evening window.
- A scene can now be split in parts, and a shot can be named 7C pt 2. An option that moves a scene has to move the right part.
- Never offer a move onto a day already shot: GroveFix.shot(d).
- Who can edit: h.canEdit takes a list, ['hat'], never a word. A word throws, and a fallback of "yes" showed buttons to view-only people (GS83).

KEEP
- Every feature, key, print and record on the live Producer Hat. List each control before you start and where it goes. Nothing goes missing without my yes.
- Producer Hat's keys: G then D, S, L; A to F pick; ⌘Return decides; S snoozes. No number keys.
- No database rule changes. If Part 3 seems to need one, stop and ask me.

TEST
- Every control twice, then leave and come back, at 390, 1280 and 1440: the sample, a blank production, a production saved before this build, a view-only person, someone without the Producer Hat, and two people at once. Start from where I start: mouse or finger into things, then keys.
- In prep, on a shoot day and after wrap.
- On a phone, measure every page, tab and panel with design/harness/fit390.mjs: nothing runs past the edge.
- hat2 to hat7, hh12 and its set, and shared.mjs pass before and after. A test may change its selectors, never what it checks. After about 60 runs the harness's database stops answering: restart it.
- Test only in the cloud harness. My test film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push. Run it on Orchard Hours too.

SHOW ME
- Phone screenshots first, then laptop. A list of what is removed, moved, renamed or new. What wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, bump the version, and go straight on to the next part. A new file goes in SHELL in sw.js, or it isn't kept offline.
- HANDOFF.md, the ledger's Squeeze / Producer Hat tab and One Order, row by row. Every failure found gets a home.
- After Part 3, give me the prompt for the next build: Grove · Stage C · 4 Casting.
- If the chat gets too long, tell me and give me a prompt to carry on.
