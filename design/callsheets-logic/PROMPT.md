Before anything else:
1. Rename this chat to "Grove · Stage B · 5 Call Sheets And Travel Logic".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (5): Call Sheets and Travel logic (fix-6). Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), STAGE B (4), G2 and the Stage B (3), (2) and (1) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers of Dec 21, One Order, and the whole Call Sheets & Travel & Map tab. Where a row names an audit row, read that too.
- The approved Call Sheets and Travel mocks (design/callsheets-look, design/travel-look). They say how each rule should work; their look waits for the polish build.
- The fix-6 prompt in my Claude Duet "web-planning" channel. If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- 1.3: the Meal line reads the day's Lunch place from the Map.
- 1.5: sets numbered by visit, in shooting order, everywhere, from one visit list.
- 2.22: leftover Movement Plan entries come off call sheets.
- 3.4: removing things on the travel plan, with Undo; riders go to Unassigned.
- 3.5: old Production vehicles ask for a Source.
- 3.6: rentals count their own days, pickup to return, into the Budget.
- 3.21: home addresses only to drivers and the producer, on screen, in prints and in shares.
- 1.2 (removing the Crew Meet keeps the crew call) and the two bugs seen live Dec 20 are marked done Dec 21. Confirm each one still works, and don't build it twice.
- Est. Wrap on call sheets is done (Stage B 4): the camera wrap and the crew's release each have their own line. The rest of that row, Report To on the printed Cast table and each cast member's own Est. Release, is Screen.
- Not in this build: rows the ledger marks Superseded or Done, and the Call Sheets, Travel and Map screens themselves (Stage C).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Tag every row Logic or Screen in the ledger. Screen rows wait for the Call Sheets and the Travel polish builds.
- Check The Grove, Script Desk and Shot Plot for conflicts.
- Anything that shows a day's wrap, release or length uses GroveCall.dayT(day), never its own sum (Stage B 4).
- Anything that reads which scene shoots on which day uses dayBoard() and schedE(), never the Board directly (Stage B 1). Anything that reads takes uses GroveTakes, and a DPR is approved when the Director and the Producer have signed (Stage B 3).
- A sheet that was already sent must not read as changed only because this build stores something differently. Stage B 4 did this with snapNow() in grove-call.js.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- 3.21 is about privacy. Check every place an address can leave the site: the driver's page, prints, PDFs, shared documents, Copy and email.
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the Call Sheets & Travel & Map tab for their polish builds.

RUNNING AT THE SAME TIME
- Script Desk or Shot Plot may be building in their own repos. Don't change the names or shape of anything they read from The Grove: shoot days, scenes, takes and the link record. You can add to them. If a fix needs one changed, stop and tell me first.
- Don't change firestore.rules. If you think you need to, stop and tell me why.

RULES
- Test only in the cloud harness, never on my live account, at 1440, 1280 and phone size: a production saved before these changes, a new one and the sample. Every button twice, then leave and come back. Test two people on one production, and allow about three seconds for a change to reach the other screen.
- Every failure you find, old or new, gets a home before the build is done, by the rule at the top of HANDOFF.md.
- Pull right before you push.
- No new helper text. Titles in title case with small words lowercase. Budget accounts always show their department.
- Push live when it passes, then send me laptop and phone screenshots. Tell me what changed and what you didn't test.
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order (Stage B 6: Clearances, Post, Credits, Rights, Delivery, Festival and Wrap logic, fix-7), starting with the same two steps.
