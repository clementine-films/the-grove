# Grove · Stage C · 5 Budget

Before anything else:
1. Rename this chat to "Grove · Stage C · 5 Budget".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (4), Casting, is live. If it isn't, tell me and stop.

Build Budget & Books (Budget, Incoming, Analysis, Expenses, Cost Report, Cash Flow & Financing, Setup, Print & Reports) from the approved mock, phone included, on its own branch. If it's too big for one build, split it into parts that each go live on their own, and tell me the split first. Build and test without stopping until you have screenshots to show me, phone first. Merge only on my yes. If something new needs my decision, ask me once, multiple choice, one question at a time, your recommendation first and marked. A question from me is not a decision.

MY CRITICAL RULES
- A side panel never blocks the page behind it. With any panel open, every column stays in view at 1440 and 1280. Measure it.
- Before you tell me it's ready, put each screen beside its picture in design/budget-look/ (index.html; budget.js, books.js, core.js and events.js are the spec).
- Never leave an agreed item out. If something seems impossible, read the mock and the chats where it was agreed first.
- A budget account always shows its department, never a bare code and name.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (1) Shared Pieces with what it says to use, STAGE C (2) to (4), "BUDGET: APPROVED" in the Polish Stage Plan, Stage B (2) Budget And Needs Logic, and Stage A (8), a person removed.
- design/budget-look/: PROMPT-CHECK.md (every item and its mark, and my five answers of Dec 21), LIVE-CONTENTS.md (everything on the live Budget & Books and where it goes).
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the whole Budget & Needs tab, with "Stage A (4) Screen Items For The Budget Polish Build", "Helper Text for the Budget Polish Build" (HT248 to HT259, GT7) and the GS rows at the end; Summary › Your Answers; One Order › Stage C, Budget. My answers win.
- design/harness/README.md, and my saved preferences.

WHAT TO BUILD (PROMPT-CHECK.md is the full list: every ADD and every FIX; the mock wins elsewhere)
- Every Budget row the ledger marks Build From Mock or Build From Prompt. For the rows whose logic is live, only the look is left.
- FIX: Globals are edited only in the panel, and Setup › Globals opens it. Codes open their account from the Cost Report, Cash Flow and the Topsheet. Under the cap reads Room To Put Back, with no cuts. No billing-days lever.
- ADD: delete a global in use, rename a global's code, flat charges and charges that leave out tagged lines, Unit filled by a global, Set By Hand, Your Library, New Global as the last row, In Use, Replace, Fringes as packages down and people across, Compare down to lines and globals, the one-word Locked note, the priority mark on lines, the account move in Incoming, the Estimate entry, a reward that needs an account, a backer that needs a Covers account.
- My answers of Dec 21: drivers live only in What Moves The Total; Setup › Fringes is the one home for fringes; keep A and D in Incoming, Space and K in the Cap Solver; a new group line under the named row (K73); Free Contingency is one calculation, with Left After Risks under it in the Producer Hat.
- Start From A Cap › Ratio, its math included (BD19).
- Ranges & Risk's Chance stays a link to The Squeeze (HB65), though the mock draws it as something to change.
- On a phone: No Longer In People and Still Owed in view without a sideways swipe (GS40); the Cap Solver fits (GS49).
- The marks of a person removed (Stage A 8) get their look here.
- Not here: Production & Set Needs (its own build and mock, design/needs-look).
- Movie Magic gaps 16 to 27: ask me when the restyle is done. The ledger recommends them after it, as their own part.

WATCH FOR
- Money is protected: only people with budget access may read it, `phap` and `phold` included. Keep every guard. No database rule changes: if one seems needed, stop and ask me.
- Every total must come out the same before and after, to the cent: the sample, my film, a locked version, a version with its own globals. Write the totals of both versions to a file and compare them.
- A locked version is never written. Scenarios' Apply and Undo, The Squeeze's held risks, Casting's offer rate, Set Needs, Travel and Clearances all post to Incoming: check each still lands.
- A dual role is one actor with one set of days: fringe cutoffs count once.
- The printed budgets, the NYU review and the Budget Book went live already: don't change a print. Compare with prsame.mjs.
- Anything I type recalculates by itself: no extra button and no notice.
- A production saved before this build opens with everything in place.
- KEEP every feature, field, key, print and record. Nothing is dropped without asking me.

HOW TO WORK
- Test only in the cloud harness, never my live account. Use my private test film (its own skill in my account) for what you show me, and Orchard Hours too. My film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push.
- No helper text on screen. Titles in Title Case. No gray text. No cream headers. No number keys. Clock times with AM and PM.

TEST
- Every control twice, then leave and come back, at 390, 1440 and 1280. Every listed key from every kind of control. The sample, a blank production, one saved before, view only, someone without budget access, two people at once.
- Phone: measure every page with fit390.mjs. The shared suite and the Budget's, Needs', Squeeze's and Casting's tests, before and after. A test may change how it finds something, never what it checks.

SHOW ME
- Phone screenshots first, then laptop. A list of what is removed, moved, renamed or new. What wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, bump the version (loadmap.mjs and stamp.mjs). A new file goes in SHELL in sw.js.
- HANDOFF.md, the ledger's Budget & Needs tab and One Order, row by row. Every failure found gets a home.
- Give me the prompt for the next build in One Order › Stage C.
- If the chat gets too long, tell me and give me a prompt to carry on.
