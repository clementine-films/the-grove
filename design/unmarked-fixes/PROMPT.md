Before anything else:
1. Rename this chat to "Grove · Stage B · 13 NYU And Unmarked Items".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.
3. Check that Stage B (11) and (12) are done and live in One Order. If one isn't, tell me and stop: only one Grove build runs at a time.

This is Stage B (13), the last bug-fix build before Stage C. These are the items I marked Fix in the unmarked doc that no other prompt took. Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (12), (11), (10), (9), (8), (7), (6) and (4) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Grove Audit: Unmarked Items (https://claude.ai/artifact/1GB7BKLvUSv2oRicjbrQsu): every row named below, in full. It names the audit row each came from; read that too.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers, One Order, and each item's area tab.
- For Part 1, NYU's own forms and rules: grove-nyuforms.js, grove-pbook.js, the NYU and Production Book sections of HANDOFF.md, and Schools in Rules & Requirements. If a form isn't there, ask me to attach it. Never state an NYU rule or deadline from memory. If The Grove's copy and NYU's don't agree, or you can't find the source, ask me.
- design/harness/README.md.

Build Part 1, test it and push it live before you start Part 2. If the chat gets long after Part 1, tell me and give me a prompt for Part 2.

PART 1 · NYU
1. CR39: NYU deadlines the site doesn't track: picksheet, COI, contract review, SAG account, intimacy advisor, two adults with a child. Business days also have to skip NYU holidays. The nudity rider's 48 hours is live (Stage B 6). Confirm every number of days with its source before you use it.
2. CR40: the Book's final script has no check for scene numbers or a revision date, and no file in the ZIP.
3. CR41: no place to upload the CSI policy PDF on its row.
4. CR45 and CR24: NYU wants scout photos and the breaker panel per location, in Folder 3. Where the same photos are also asked for in Folder 2's Special Scene Forms, one upload fills both.
5. CR46: contract review, for a third party or an NYU space, has no home.
6. CR47: NYU's Equipment Rental Agreement has no home, for gear and props borrowed from their owners.
7. CR49: the Minors Media Release has no Book row of its own. Check it against what 1.13 built.
8. CR53: the Closed Set Memo has no home, and nothing on the call sheet says a set is closed.
9. CR54: the child hours check misses two adults with a child, and the studio teacher.
10. CR59: the Safety Plan questions that never show, and the ones asked wrongly. The row lists all of them.
11. CR61: the Location Agreement never asks for the owner's address, the certificate holder or the signer's name and title. The director's address is always blank. The fee is typed twice: one home.
12. CR65: the Nudity / Simulated Sex Form doesn't offer the Director's and producer's signature and date lines.
13. CR56: an uploaded file is stored under a random name, so I can't tell which NYU form or revision is in a slot.
14. CR57: "Upload NYU's Safety Plan in Schools" lands at the top of Schools, not at the Blank Forms list.

PART 2 · EVERYTHING ELSE
Clearances and Placements
15. CR9: a clearance's status from Script Desk is copied once, and later changes never arrive. Script Desk spots and adds, The Grove owns status and paperwork, matched by id. GS33 may already cover it.
16. CR10: the Placement panel has two boxes called Fee, one for money out and one for money in.
17. CR22: Exclusive In misses a competing brand unless its own name holds the category word.
18. CR23: the pitch sheet's Contact lists everyone with "producer" in their title, with no phone or email. A phone or email prints only where contact access allows it.
19. CR25: a specialist's name is typed scene by scene and isn't linked to People.
20. CR35: the Releases Form column is empty on every row but Producer Role, and a deal memo's Form list has no choices.
Call Sheets and Travel
21. CT7: a call changed on set raises the change card only when the crew call was typed in Travel, not on Days.
22. CT13: parking, holding and catering have an every-day default; the Crew Meet doesn't. The approved Travel mock draws it, so build the default here and leave its look.
23. CT30: the sample has no travel plan, vehicles or remembered times, so Travel opens empty.
24. CT31: a driver whose vehicle starts at home still reads "from the crew meet", and the panel shows only getting in. The approved Travel mock draws the panel; the words are wrong today.
25. CT33: Going Home and the call sheet show two different times, both called wrap. Use GroveCall.dayT. The approved Travel mock draws it with one time.
Locations
26. PL47, what's left: a scout fix's By is text, not a date, and an open fix never reaches the Production Timeline, Producer Hat or The Squeeze. A tool puts its dates on the Timeline with GroveTL.provide(fn), firm:true for one that can't move (Stage B 12).
Budget
27. CR55 with D6: an optional payroll company, its fees line, and workers' comp. My answer, Dec 21: I use one sometimes. One Order left this off its list; check whether an earlier build added it.
Credits, Rights, Delivery and Festival
28. PD41: when the owner is the Director and no member is a Producer, nobody can sign as Producer, so Credits never locks. Since Stage B (12) someone titled Producer & Director signs as both (GroveSign.holds); what is left is a production where nobody's title has Producer in it.
29. PD42: with no owner or company in Rights, the © line prints with nobody named.
30. PD43: "Filmed on location in" includes places that were scouted and never used.
31. PD50: "[PUBLISHER]" and "[LABEL · MASTER]" show as if they were names. It may be only the sample's own text.
32. PD65: Delivery and Festival Plan decide whether a film is NYU in two different ways. One rule for the whole site.
33. PD67: a contact, or a waiver code, matches a festival only by an exact name.
34. PD69: a festival sheet's "Copy to <year>" button stays after copying, so it can be pressed again.

NOT IN THIS BUILD
- Already live: PL36 (Stage B 9), PD23, CR32. Done in Stage B (12), live: HB45, HB72, HB74.
- Drawn in an approved mock, for Stage C: PL23 (every role starts as Lead), PD20 (one Print Form), CT41 (confirm buttons push the header down).
- How any of these screens look. NYU Fill's own screen (Bold 13) is Stage C; here, only which questions are asked and where the answers are kept.
- NYU Word blanks: I upload NYU's PDF versions; no Word renderer (my answer, Dec 21).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Every item in the list is a finding from the Dec 14 and 15 audit, and much has been built since. Confirm each one in the code and on the site before you fix it, and tell me which were already right.
- Tag every row Logic or Screen in the area's own tab (Clearances & Releases, Call Sheets & Travel & Map, Locations & Scouting, Budget & Needs or Post & Delivery). Screen rows wait for their polish builds.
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
- The name that prints on a sheet, Today's Calls or the DPR is GrovePeople.creditName(p); a list of everyone uses GrovePeople.all() or named(), never h.all('pp'), so cast named only on the Schedule are in it and crew marked Passed are not (Stage B 9).
- An agent is read with GrovePeople.agentOf(p) and written with setC(id,'agent',v): it is contact info (Stage B 9).
- Whether a place is public is GrovePB.permOf(name) or GroveSpecial.pubOf(name), one value kept on the location (Stage B 9).
- Who was in a scene of a day already shot is on the call sheet model; GroveGone.kept(day, scene, part) is where it comes from (Stage B 9).
- A background person's release is gone when GroveCast.bgGone(cand) says so: never sent = not listed, sent or signed = listed as No Longer In People (Stage B 9).
- Only someone with contact access uploads, reviews or reads a returned form (Stage B 9).
- A location agreement's status is GroveClear.locSt(name), never LOCS[name].rel on its own: Clearances, Locations and the Production Book share one status (Stage B 10).
- The releases to count are GroveClear.rows() and relCount(); a row with cov is unnamed background covered by a posted Crowd Notice. Whether a notice is up is GroveClear.noticeAt(day, place) or posted(day) (Stage B 10).
- A rental is a vehicle when GrovePB.isVeh(need) says so; a special scene's Book folder name is GrovePB.folder(cat, sub) (Stage B 10).
- A PDF gets its fonts from GroveForms.fonts, so a name in any alphabet prints. Printed, exported and signed credits hold only cleared songs; the Credit List shows them all (Stage B 10).
- What a deal memo promises is GroveClear.memoCredit(person): the credit it was sent with (Stage B 10).
- How many copies of the footage are needed, and on which drives, is GrovePost.need() and GrovePost.cols(), never post.copies itself (Stage B 11).
- Picture Lock and every Post date come from GrovePost.plan(null, h), which works on the production handed to it. Only GrovePost.lockTo(iso) moves the lock from another tool (Stage B 11).
- A festival acceptance makes a drafted delivery that isn't due until it's confirmed: GroveDeliv.waiting() counts them. Who worked a day is GroveDPR.onIt(day) (Stage B 11).
- Who may sign for a role is GroveSign.holds(title, role), never a match on the title (Stage B 12).
- What a budget line's sub-line comes to is GroveBB.subAmt(line, sub), and what a Need adds to the budget is GroveNeeds.budAmt(id). GroveBB.openLine(account, line, sub) opens one. A place's fee is GroveCosts.siteFee(name) (Stage B 12).
- A risk is one record, bb.risks. Its Chance, Low, High and Mitigation are set only in The Squeeze; its name, account and amount only in Budget & Books (Stage B 12).
- A day's limit is the production's own (P.maxDay), never 12 hours written in (Stage B 12).
- To read another production without opening it, GroveData.look(id). It can't save (Stage B 12).
- The rest of what Stage B (11) and (12) added is in their sections of HANDOFF.md. Read them first.
- Something already signed, sent or locked must not read as changed only because this build stores something differently.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the area's own tab (Clearances & Releases, Call Sheets & Travel & Map, Locations & Scouting, Budget & Needs or Post & Delivery) for their polish builds.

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
- Mark it done in HANDOFF.md and the ledger, row by row. Then check One Order: if Stage B is finished, tell me the next prompt is Stage C (1), Shared Pieces, in design/shared-pieces/PROMPT.md. If anything is still open, name it.
