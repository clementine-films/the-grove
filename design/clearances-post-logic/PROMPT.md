Before anything else:
1. Rename this chat to "Grove · Stage B · 6 Clearances And Post Logic".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (6): Clearances, Post, Credits, Rights, Delivery, Festival and Wrap logic (fix-7). Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (5), Festival Sheets, (4), (3), (2) and (1) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers of Dec 21, One Order, and the whole Clearances & Releases and Post & Delivery tabs. Where a row names an audit row, read that too.
- The fix-7 prompt in my Claude Duet "web-planning" channel. If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- Recs 86 (grid data), 87, 89 to 94, 96 (with fix-4 4.7), 109, 116 to 118, 120 to 129, and 131 to 134 (rec 133 with fix-5 3.1).
- The Hand-off and Wrap Book clashes, as I answered them on Dec 21 (Summary, Post): Hand-off ticks by anyone with Post Schedule edit, written to the On-Set record. Wrap Book keeps 1.1's draft rule for uploads; signed sections keep their signed data. Festival rows: a built-in Screener item; captions map to Closed Captions.
- GS47: on Clearances › Music, one quick press on "3 need something" doesn't register (check press18).
- GS33: a clearance reworded in Script Desk keeps its record here, matched by its id, and its status goes back by id as soon as it changes.
- GS55, found in Stage B (5): when an actor is replaced after working a shoot day and Credits is opened for the first time after that, the new list has only the new actor. Both worked, so both are credited. The cause is in build() in grove-credits.js: castKeys().map(k => P.find(...)) takes the first person for each role. The check is gonedays.
- Festival rules, dates, entry fees and facts were done in Festival Sheets (Dec 25). Confirm any row that touches them, and don't build it twice.
- Not in this build: rows the ledger marks Superseded or Done, and the screens themselves (Stage C).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Tag every row Logic or Screen in both tabs. Screen rows wait for their polish builds.
- Check The Grove, Script Desk and Shot Plot for conflicts.
- Anything that shows a day's wrap, release or length uses GroveCall.dayT(day), never its own sum (Stage B 4).
- Anything that numbers a day's sets uses GroveCall.visitsOf or the call sheet model's visits (Stage B 5).
- Anything that shows where a person starts, is picked up or lives uses GrovePeople.startSpot, homeName and homeSee, so a home address never leaves the site by accident (Stage B 5).
- Anything that reads which scene shoots on which day uses dayBoard() and schedE(), never the Board directly (Stage B 1). Anything that reads takes uses GroveTakes, and a DPR is approved when the Director and the Producer have signed (Stage B 3).
- Something already signed, sent or locked must not read as changed only because this build stores something differently.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the two tabs for their polish builds.

RUNNING AT THE SAME TIME
- Script Desk or Shot Plot may be building in their own repos. Don't change the names or shape of anything they read from The Grove: shoot days, scenes, takes and the link record. You can add to them. If a fix needs one changed, stop and tell me first.
- Don't change firestore.rules. If you think you need to, stop and tell me why.

RULES
- Test only in the cloud harness, never on my live account, at 1440, 1280 and phone size: a production saved before these changes, a new one and the sample. Every button twice, then leave and come back. Test two people on one production, and allow about three seconds for a change to reach the other screen.
- Every failure you find, old or new, gets a home before the build is done, by the rule at the top of HANDOFF.md.
- Pull right before you push.
- No new helper text. Titles in title case with small words lowercase. Budget accounts always show their department.
- Push live when it passes, then send me laptop and phone screenshots. Tell me what changed and what you didn't test.
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order (Stage B 7: fix-8, Script, Breakdown and Sequencer), starting with the same two steps.
