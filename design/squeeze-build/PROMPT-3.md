# Grove · Stage C · 3 The Squeeze, Part 3

Before anything else:
1. Rename this chat to "Grove · Stage C · 3 The Squeeze, Part 3".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (3), Part 1 and Part 2, are both live. If one isn't, tell me and stop.

Build Part 3, Decided, Not Applied, on its own branch. Merge only on my yes. My questions for it are answered below, so build and test without stopping until you have screenshots to show. If something new needs my decision, ask me once, multiple choice, your recommendation first and marked. A question from me is not a decision.

MY CRITICAL RULE
- A side panel never blocks the page behind it. With any panel open, every column and card stays in view at 1440 and 1280. Measure it.
- Before you tell me it's ready, put each screen beside its picture in design/squeeze-look/ (index.html; app.js is the spec).

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (3) Part 1 and Part 2 with their USE THESE, and STAGE B (12).
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the Squeeze / Producer Hat tab, rows GS63 and GS64, and Summary › Your Answers. Your Answers win.
- design/harness/README.md, and my saved preferences.

PART 3 · DECIDED, NOT APPLIED (GS63, GS64)
1. A decision stays in Today, marked, until it is applied in Scenarios or marked as done. The counts, Status and the Estimate wait for that.
2. Go Ahead Without It and Live With It get no mark. A backup of the footage gets Mark as Done, not Apply in Scenarios.
3. Reopen takes back the notes the decision wrote in the Brief and the changes applied from it.
4. The saved decision needs an applied state, set and cleared by apply and undo in grove-scn.js. It has to work with dec[id].off. Decisions saved before this build open as they are today: tell me how an old one without the mark reads, before you build it.

MY ANSWERS (Dec 28, don't ask again)
- Over the cap: Apply in Scenarios opens with the picked budget lines already lowered. Apply changes the budget, and the Estimate drops. The contingency part has no line, so it gets Mark as Done.
- Reopen when things were edited since: take back only what's untouched, leave my later edits, and list what was left alone.
- Decisions saved before this build: plain Decided, no mark, not back in Today, not counted. Reopen on one takes back the notes it can find in the Brief, never schedule or budget changes, because those weren't recorded.
- The Squeeze Report: a decided, not applied decision is listed under Today in the report's own format, with "Decided, Not Applied" and the picked option where Recommended prints, so the counts match.

WHAT THE CODE DOES TODAY (grove-scn.js, grove-hat.js)
- Undo in Scenarios puts back every budget line as it was at Apply, so it also erases budget edits made after it. Undo is kept only on the device that applied.
- So keep what was applied with the saved decision, where every device can read it. The money part goes in a record only people with budget access can read, the way `phold` does it.
- `decideBrief` (grove-hat.js) is what writes a decision's notes into the Brief. `fromOption` and `apply` in grove-scn.js carry an option into the schedule and the budget.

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
- Merge, push live, bump the version. A new file goes in SHELL in sw.js, or it isn't kept offline.
- HANDOFF.md, the ledger's Squeeze / Producer Hat tab and One Order, row by row. Every failure found gets a home.
- Give me the prompt for the next build: Grove · Stage C · 4 Casting.
- If the chat gets too long, tell me and give me a prompt to carry on.
