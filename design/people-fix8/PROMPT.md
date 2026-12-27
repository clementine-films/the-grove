Before anything else:
1. Rename this chat to "Grove · Stage B · 9 People, Casting and Locations".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (9): People, Casting and Locations logic, the third part of fix-8, with five script fixes. Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (8) section, "From The Script Import Test", the Stage B (7), (6), (5) and (1) sections, G3, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers, One Order, the whole People & Casting and Locations & Scouting tabs, and rows IM1 to IM6 and IM9 at the bottom of the Schedule tab. Where a row names an audit row, read that too.
- The fix-8 prompt in my Claude Duet "web-planning" channel, tab 3 (PL1 to PL38, PL44). If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- Fix-8 tab 3: People, Info Forms and Settings (PL1 to PL12), Casting (PL13 to PL25), Locations, Scouting and Placements (PL26 to PL38), Interface (PL44).
- Skip any item a ledger row marks covered. PL3, PL8, PL9 and PL11 are in the approved People mock, PL26, PL30, PL34 and PL37 in the approved Locations mock: check each one, and tell me if it has a Logic half that should be built now. PL27 was solved by People 65, PL31 by home 15, PL35 was dropped. PL29, PL32, PL33 and PL36 are the Schedule and Budget half of a Lock; Stage B (1) and (2) are done and no later step lists them, so check them here.
- Credit Name (PL7 with CT9, my answer of Dec 27): its box in People, then every call sheet, Today's Calls, the Sent list and the DPR print it. The full name prints when there is none. A sheet already sent, or a DPR already signed, must not read as changed.
- GS38: a cast member whose character is untagged from its scenes after a day was shot isn't kept on that day's DPR. Keep the scene's cast for days already shot, as castwas keeps numbers.
- GS41: an actor who was recast, whose role is then moved between Cast and Extras, is no longer found for the days they worked.
- CT42: until an address has been looked up, sunrise, sunset, golden hour and twilight use the computer's own time zone, so a New York day opened in Los Angeles reads three hours early.
- IM1: a new draft imported from a file: a renamed role comes in as a new cast member and the old one is removed. Ask if it's the same role; if yes, keep the number, actor, work days and paperwork. A rename made in Script Desk already does this, so use the same path.
- IM2: a script file with an intercut: when “INTERCUT - PHONE CALL” is a line under the second set's heading, that scene isn't marked as an intercut or split into a part per set, and both people are listed in the second set.
- IM3: a heading with no spaces around its dash (“INT. ROOM--DAY” or “INT. ROOM—DAY”) gets no time of day, and the dash and DAY stay in the set's name. The reader is one file in both tools: grove-slug.js here, slug.js in Script Desk. Fix it here, and give me the same file with a short prompt for Script Desk, so both stay identical. Don't push to script-desk from this chat.
- IM4: Review New Draft lists scenes nobody rewrote as changed by 1/8, only because the page breaks moved.
- IM9 (added Dec 27): on a linked scene, a synopsis typed in The Grove is replaced without asking when a different one is accepted in Script Desk. Keep the one typed here and offer the new one beside it, as Script Desk's Review does. Cause: takeF in grove-sdsync.js keeps a field changed here only when it is a heading field.
- Not in this build: IM5 and IM6 (Script Desk's own chats), rows the ledger marks Superseded or Done, the other tabs of fix-8 (Clearances comes next), and the screens themselves (Stage C: Casting, People, Locations and Scouting, all with approved mocks).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Every fix-8 line is a claim. Confirm each one in the code before you fix it, and tell me which were already right.
- Tag every row Logic or Screen in the People & Casting and Locations & Scouting tabs. Screen rows wait for their polish builds.
- Check The Grove, Script Desk and Shot Plot for conflicts.
- Anything that reads which shots a day has, or a shot's cast, lens or Light ID on a day, uses GroveRev.rows(day) or GroveRev.on(day, fn), so the day's current revision counts (Stage B 7). A part's pages and letters come from GroveCall's model, never a new sum (Stage B 7).
- Anything that shows a day's wrap, release or length uses GroveCall.dayT(day), never its own sum (Stage B 4).
- Anything that numbers a day's sets uses GroveCall.visitsOf or the call sheet model's visits (Stage B 5).
- Anything that shows where a person starts, is picked up or lives uses GrovePeople.startSpot, homeName and homeSee, so a home address never leaves the site by accident (Stage B 5).
- Anything that reads which scene shoots on which day uses dayBoard() and schedE(), never the Board directly (Stage B 1). Anything that reads takes uses GroveTakes, and a DPR is approved when the Director and the Producer have signed (Stage B 3).
- Anything that opens a person's release uses GroveClear.open('Releases', id): on an NYU film it goes to Book Folder 5 (Stage B 6). A camera or sound card's ticks are GroveOnset.cardSet, never a copy (Stage B 6).
- Anything that reads a place's rooms, their answers, photos or power uses GroveRooms, never sp~<plan>.rooms itself. A locked place's circuits reach the Lighting Plan by themselves, matched to their breaker, so a fix to the Lighting Plan or its power keeps that match (G3).
- Anything that asks who the 1st AD is uses GrovePeople.is1stAD(title), and anything that says where a person reports or finishes uses at and out, or ri and rj, on the call sheet model, never the day's first or last set (Stage B 8).
- Anything that lists the reminders on someone's sheet uses GroveSheets.remList (Stage B 8). A new line on a sent sheet is compared only when both sheets have it (skipK).
- Every new draft, from a file or from Script Desk, goes through GroveSD.decide and GroveDraft.review (Stage B 7).
- Something already signed, sent or locked must not read as changed only because this build stores something differently.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the People & Casting and Locations & Scouting tabs for their polish builds.

RUNNING AT THE SAME TIME
- Script Desk or Shot Plot may be building in their own repos. Don't change the names or shape of anything they read from The Grove: shoot days, scenes, takes and the link record. Since G3 the link record also holds cand, sets, each scene's set and qs, all written by GroveRooms.tell, and Shot Plot reads them (its Step 8 is live). You can add to them. If a fix needs one changed, stop and tell me first.
- Don't change firestore.rules. If you think you need to, stop and tell me why.

RULES
- The script and sample to test with, and the only film in screenshots you send me: my private test film skill. Follow its privacy rules: this repo is public, so nothing from it goes into a commit, HANDOFF.md, a test or the ledger. Run the finished build on Orchard Hours too.
- Test only in the cloud harness, never on my live account, at 1440, 1280 and phone size: a production saved before these changes, a new one and the sample. Every button twice, then leave and come back. Test two people on one production, and allow about three seconds for a change to reach the other screen.
- Every failure you find, old or new, gets a home before the build is done, by the rule at the top of HANDOFF.md.
- Pull right before you push.
- No new helper text. Titles in title case with small words lowercase. Budget accounts always show their department.
- Push live when it passes, then send me laptop and phone screenshots. Tell me what changed and what you didn't test.
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order (Stage B 10: fix-8, Clearances, with CR67), starting with the same two steps.
