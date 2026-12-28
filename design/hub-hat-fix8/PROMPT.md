Before anything else:
1. Rename this chat to "Grove · Stage B · 12 Hub And Producer Hat".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.
3. Check that Stage B (11), Post, is done and live in One Order. If it isn't, tell me and stop: only one Grove build runs at a time.

This is Stage B (12): Hub and Producer Hat logic, the last tab of fix-8. Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (11), (10), (9), (8), (7), (6) and (4) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers, One Order, and the whole Squeeze / Producer Hat and Hub & Shell tabs. Where a row names an audit row, read that too.
- The fix-8 prompt in my Claude Duet "web-planning" channel, tab 6, Hub and Producer Hat. If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- The Grove Audit: Unmarked Items (https://claude.ai/artifact/1GB7BKLvUSv2oRicjbrQsu), rows HB45, HB72 and HB74.
- The approved Squeeze mock (design/squeeze-look/) and Hub mock (design/hub-look/), so no fix here is undone by their Stage C builds.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
Fix-8 tab 6. Its numbers run HB5 to HB88; these are the ones the ledger leaves open. Where One Order or the tab itself lists a different number, the ledger wins.
1. Hub, stage pages and header (HB5 to HB19): Stage B (4) built these on Dec 25, HB13 went live with the prints, and HB17 to HB19 are covered by the approved Hub mock. Confirm nothing is left.
2. Comments, Reminders, Production Timeline, Slate and Forms (HB23 to HB37). HB34 and HB35 sit with rec 91, live since Stage B (6): check them first.
3. The Producer's Brief and the option engine (HB39 to HB51).
4. The Squeeze (HB57 to HB72, HB74 and HB78). HB62 and HB63, the length of a day, may already be right since fix-1 1.11. HB66 is covered by my Free Contingency answer.
5. Speed, and what reaches Travel and Post (HB81, HB87).
6. The sign-in page's Tab order (HB88).

From the unmarked doc, with no other prompt:
7. HB45: "Checked · no change" on an option lists areas the engine never checked. A location move says "Checked · no change: Budget" with no site-fee check behind it. Name only what was really checked.
8. HB72: an over-cap decision offers only option A. It needs real choices, built by the option engine.
9. HB74: an option's kind label is written in two places in the code, so the card and the full page could disagree. One source.

Found in other builds:
10. IM13: the Producer's Brief offers an item's note as a suggested requirement, to Accept or Reject. I set Essential, Preferred or Open there, and those levels stay in the Brief alone. It reads EL[id].notes (never notesN, which is Script Desk's and waits for my answer) and S[scene].eld[id].n. A note that changes after it was accepted never changes a requirement I edited. Ask me before building whether it then offers the new words again. Details: design/hub-hat-fix8/FOR-THE-PROMPT.md.
11. GS74: a scene in two parts counts twice in Development's Scenes and in each character's count.

ONE HOME, TWO SEAMS TO SETTLE
- HB47: one budget sub-line priced as three amounts.
- HB65: a risk's chance is edited in The Squeeze but saved in the Budget's record.
Give each one home, with a link from the other place. Show me your choice before you build it.

NOT IN THIS BUILD
- Done, dropped or replaced: HB13, HB15, HB16, HB73, HB75, HB76, HB80, HB82 to HB86, and HB20 to HB22.
- Waiting for Stage C, drawn in the approved mocks: HB52 to HB56, HB77, HB79, GS63, GS64, GS65, BD31 (Free Contingency with Left After Risks), and GS72, GS75, GS76. HB38 is Polish Later.
- HB9, the draft's date: Script Desk doesn't send one yet.
- What Stage B (13) builds, in design/unmarked-fixes/PROMPT.md.
- MOS is never offered as a scene change, and Producer Hat never writes new dialogue (my answers, Dec 13).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Every fix-8 line is a claim. Confirm each one in the code before you fix it, and tell me which were already right.
- Tag every row Logic or Screen in the Squeeze / Producer Hat and Hub & Shell tabs. Screen rows wait for their polish builds.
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
- The rest of what Stage B (11) added is in its section of HANDOFF.md. Read it first.
- Something already signed, sent or locked must not read as changed only because this build stores something differently.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the Squeeze / Producer Hat and Hub & Shell tabs for their polish builds.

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
- Mark it done in HANDOFF.md and the ledger. Then tell me the next prompt is Stage B (13), design/unmarked-fixes/PROMPT.md. Correct it first if anything in this build changed what it says.
