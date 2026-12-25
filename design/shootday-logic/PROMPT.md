Before anything else:
1. Rename this chat to "Grove · Stage B · 3 Shoot Day Logic".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (3): the Day Tracker, On-Set Paperwork and DPR bug fixes (fix-4). Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (2) and Stage B (1) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers of Dec 21, One Order, the whole Shoot Day tab, and GS22, GS39 and GS50 (find them by number). Where a row names an audit row, read that too.
- The fix-4 prompt in my Claude Duet "web-planning" channel. If you can't open it, tell me before you start and I'll attach it. It's older than two of my later decisions (Shoot 65 and the 1st AD's signature), so the ledger and HANDOFF.md win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- The take log (SY19, its Clash with spec 14 needs my answer), SY52, SY1 to SY6, SY8, SY13, SY15 to SY17, SY19, SY28 to SY38, SY40, SY42, SY47 to SY57, SY23, SY25, SY27, the sign-off (its Clash needs my answer), and rec 107's Book Folder 5 part.
- GS22: Lit on Shot Plot's phone view finishes the Day Tracker's Lighting step. Shot Plot step 2 is live. HANDOFF.md's Shot Plot 2B section says where the tick is kept.
- GS39 needs my answer first: a change made on the Board to a day already being tracked.
- GS50: the half-size Sides booklet prints its pages in reading order, so it doesn't fold into a booklet (found in Script Desk Prompt 10; the code is in grove-sides.js). Script Desk's booklet prints in the right order now. Match it.
- BD57 is built (Stage B 2): gear that's only in Production & Set Needs is on the On-Set Equipment Checklist on its days. Only SY27's headings are left.
- Also ask me the tab's two Ask Arsh rows: To Confirm at the top of the Log, and the blank Script Supervisor's Daily Log to print (SY20).
- Not in this build: rows the ledger marks Superseded or Done, and the Day Tracker, DPR and On-Set screens themselves (Stage C, Shoot Day screens).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Tag every row Logic or Screen in the ledger. Screen rows wait for the Shoot Day screens build.
- Check The Grove, Script Desk and Shot Plot for conflicts.
- Anything that reads which scene shoots on which day uses dayBoard() and schedE(), never the Board directly (Stage B 1).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the Shoot Day tab for their polish build.

RUNNING AT THE SAME TIME
- "Script Desk · Prompt 11 · Bold Moves" is building in script-desk. Don't change the names or shape of anything Script Desk reads from The Grove: shoot days, scenes, takes and the link record. You can add to them. If a fix needs one changed, stop and tell me first.
- Don't change firestore.rules. If you think you need to, stop and tell me why.

RULES
- Test only in the cloud harness, never on my live account, at 1440, 1280 and phone size: a production saved before these changes, a new one and the sample. Every button twice, then leave and come back.
- Every failure you find, old or new, gets a home before the build is done, by the rule at the top of HANDOFF.md.
- Pull right before you push.
- No new helper text. Titles in title case with small words lowercase. Budget accounts always show their department.
- Push live when it passes, then send me laptop and phone screenshots. Tell me what changed and what you didn't test.
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order, starting with the same two steps.
