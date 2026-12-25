Before anything else:
1. Rename this chat to "Grove · Stage B · 4 Hub And Shell Bugs".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (4): the Hub and Shell bug fixes (fix-5). Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), FESTIVAL SHEETS, G2 and the Stage B (3), (2) and (1) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers of Dec 21, One Order, the whole Hub tab, and GS26, GS31, GS36 and GS37 (find them by number). Where a row names an audit row, read that too.
- The fix-5 prompt in my Claude Duet "web-planning" channel. If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- HB1 to HB12, HB14, HB16, rec 27's @ mentions, HB12's Try Again.
- GS36, GS37, GS26, GS31.
- Not in this build: rows the ledger marks Superseded or Done, and the Hub, stage pages, Since You Were Here and Timeline screens themselves (Stage C, after their mock).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Tag every row Logic or Screen in the ledger. Screen rows wait for the Hub polish build.
- Check The Grove, Script Desk and Shot Plot for conflicts.
- Home › Rules & Requirements › Festivals was rebuilt on Dec 25. Don't change it. Anything that reads a festival's rules goes through GroveFestLib, never the records. Skip any row that asks for what that build did.
- If a fix touches passing the Creator role, keep the step that hands over the festival sheets first (GroveFestLib.handover).
- Shot Plot is at Step 4 now: read "THE ROOM RECORD" in HANDOFF.md before touching anything it sends.
- Anything that reads which scene shoots on which day uses dayBoard() and schedE(), never the Board directly (Stage B 1). Anything that reads takes uses GroveTakes, and a DPR is approved when the Director and the Producer have signed (Stage B 3).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the Hub tab for their polish build.

RUNNING AT THE SAME TIME
- Script Desk or Shot Plot may be building in their own repos. Don't change the names or shape of anything they read from The Grove: shoot days, scenes, takes and the link record. You can add to them. If a fix needs one changed, stop and tell me first.
- Don't change firestore.rules. If you think you need to, stop and tell me why.

RULES
- Test only in the cloud harness, never on my live account, at 1440, 1280 and phone size: a production saved before these changes, a new one and the sample. Every button twice, then leave and come back. Test two people on one production, and allow about three seconds for a change to reach the other screen.
- Every failure you find, old or new, gets a home before the build is done, by the rule at the top of HANDOFF.md.
- Pull right before you push.
- No new helper text. Titles in title case with small words lowercase. Budget accounts always show their department.
- Push live when it passes, then send me laptop and phone screenshots. Tell me what changed and what you didn't test.
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order, starting with the same two steps.
