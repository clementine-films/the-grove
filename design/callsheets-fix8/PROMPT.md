Before anything else:
1. Rename this chat to "Grove · Stage B · 8 Call Sheets and Travel".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (8): Call Sheets and Travel logic, the second part of fix-8. Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (7), (5), (4) and (3) sections, G3, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers of Dec 21, One Order, and the whole Call Sheets and Travel tab. Where a row names an audit row, read that too.
- The fix-8 prompt in my Claude Duet "web-planning" channel, tab 2 (CT1 to CT39). If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- Fix-8 tab 2, 28 items: Call Sheets (CT1 to CT6, CT8 to CT12, CT15), Travel Plan and Map (CT17, CT18, CT20 to CT22, CT24 to CT26, CT28, CT29, CT34 to CT37), Seen Live on Dec 14 (CT38, CT39).
- Skip any item a ledger row marks covered. CT18, CT26 and CT27 were closed in Stage B (5). CT8 should be closed too: confirm it.
- CT5 is partly answered by Stage B (7): a sent sheet now also remembers each scene's pages, slugline, synopsis and shot letters. Add the safety officer, hazard lines, cover set and standing note the same way (skipK in grove-call.js: a line is compared only when both sheets have it), so a sheet already sent doesn't read as changed.
- Not in this build: rows the ledger marks Superseded or Done, the other tabs of fix-8 (People, Casting and Locations come next), and the screens themselves (Stage C, Call Sheets and Stage C, Travel and Map, both with approved mocks).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Every fix-8 line is a claim. Confirm each one in the code before you fix it, and tell me which were already right.
- Tag every row Logic or Screen in the Call Sheets and Travel tab. Screen rows wait for their polish builds.
- Check The Grove, Script Desk and Shot Plot for conflicts.
- Anything that reads which shots a day has, or a shot's cast, lens or Light ID on a day, uses GroveRev.rows(day) or GroveRev.on(day, fn), so the day's current revision counts (Stage B 7). A part's pages and letters come from GroveCall's model, never a new sum (Stage B 7).
- Anything that shows a day's wrap, release or length uses GroveCall.dayT(day), never its own sum (Stage B 4).
- Anything that numbers a day's sets uses GroveCall.visitsOf or the call sheet model's visits (Stage B 5).
- Anything that shows where a person starts, is picked up or lives uses GrovePeople.startSpot, homeName and homeSee, so a home address never leaves the site by accident (Stage B 5).
- Anything that reads which scene shoots on which day uses dayBoard() and schedE(), never the Board directly (Stage B 1). Anything that reads takes uses GroveTakes, and a DPR is approved when the Director and the Producer have signed (Stage B 3).
- Anything that opens a person's release uses GroveClear.open('Releases', id): on an NYU film it goes to Book Folder 5 (Stage B 6). A camera or sound card's ticks are GroveOnset.cardSet, never a copy (Stage B 6).
- Anything that reads a place's rooms, their answers, photos or power uses GroveRooms, never sp~<plan>.rooms itself. A locked place's circuits reach the Lighting Plan by themselves, matched to their breaker, so a fix to the Lighting Plan or its power keeps that match (G3).
- Something already signed, sent or locked must not read as changed only because this build stores something differently.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the Call Sheets and Travel tab for their polish builds.

RUNNING AT THE SAME TIME
- Script Desk or Shot Plot may be building in their own repos. Don't change the names or shape of anything they read from The Grove: shoot days, scenes, takes and the link record. Since G3 the link record also holds cand, sets, each scene's set and qs, all written by GroveRooms.tell, and Shot Plot reads them (its Step 8 is live). You can add to them. If a fix needs one changed, stop and tell me first.
- Don't change firestore.rules. If you think you need to, stop and tell me why.

RULES
- Test only in the cloud harness, never on my live account, at 1440, 1280 and phone size: a production saved before these changes, a new one and the sample. Every button twice, then leave and come back. Test two people on one production, and allow about three seconds for a change to reach the other screen.
- Every failure you find, old or new, gets a home before the build is done, by the rule at the top of HANDOFF.md.
- Pull right before you push.
- No new helper text. Titles in title case with small words lowercase. Budget accounts always show their department.
- Push live when it passes, then send me laptop and phone screenshots. Tell me what changed and what you didn't test.
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order (Stage B 9: fix-8, People, Casting and Locations, with GS38 and GS41), starting with the same two steps.
