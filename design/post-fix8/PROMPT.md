Before anything else:
1. Rename this chat to "Grove · Stage B · 11 Post".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.

This is Stage B (11): Post, Delivery and Festival logic, the fifth part of fix-8. Logic only: calculations, data and rules. No change of look.

READ FIRST
- The Grove's HANDOFF.md: the rule at the very top (no failure is only reported), the Stage B (10), (9), (8), (7), (6) and (5) sections, "Working rules (always)", ORDER CHANGE (split by kind) and ONE ORDER.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary with my answers, One Order and the whole Post and Delivery tab. Where a row names an audit row, read that too.
- The fix-8 prompt in my Claude Duet "web-planning" channel, tab 5, Post and Delivery (50 items). If you can't open it, tell me before you start and I'll attach it. Where it's older than the ledger or HANDOFF.md, they win.
- design/harness/README.md.

THE LIST, FROM ONE ORDER
- Fix-8 tab 5, all of it: Wrap, Wrap Book and Post Schedule (PD1 to PD14, PD16 to PD19), Credits, Music and Rights (PD24 to PD37, PD44, PD47), Delivery and Festival (PD51 to PD64, PD66, PD68). Where One Order or the tab itself lists a different number, the ledger wins.
- Skip any item a ledger row marks covered. Stage B (6) already built much of this area (Dec 26), and Stage B (10) touched Credits, Delivery and Rights, so check each one against what is live before you fix it: Sign-Off after a Music change (PD24), the signatures count (PD19), Open in Releases (PD36) and true-story releases (PD37) may already be right.
- NYU Word blanks: I upload NYU's PDF versions; no Word renderer (my answer, Dec 21).
- Not in this build: rows the ledger marks Superseded or Done; the other tabs of fix-8 (Hub and Producer Hat comes next, with IM13); Element Notes From Script Desk (IM11, IM12), live Dec 27; and the screens themselves (Stage C).

STEP 1 · CHECK FIRST
- Look at each item in the code and in the cloud harness. Is it still wrong? Was it solved or changed by a later decision? Would it clash with something built since? Skip what the ledger marks done.
- Every fix-8 line is a claim. Confirm each one in the code before you fix it, and tell me which were already right.
- Tag every row Logic or Screen in the Post and Delivery tab. Screen rows wait for their polish builds.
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
- Something already signed, sent or locked must not read as changed only because this build stores something differently.
- A new inner tab, picked day or picked item goes in the file's GroveGo.view line, so a refresh comes back to it (Stage B 4).
- Show me the split and what you found. Then ask me anything with more than one good answer as multiple choice, one at a time, with your recommendation first and marked (Recommended).

STEP 2 · BUILD
- Build the Logic rows, all of them. Don't leave any out.
- Nothing I typed is lost, and Undo works on every change.
- Log the Screen halves in the Post and Delivery tab for their polish builds.

ALSO IN THIS BUILD
- GS73, found in the Hub mock (Dec 27): Picture Lock on the Hub and the Post-Production page changes once any tool has been opened. plan() in grove-post.js counts from wrapIso() and the calendar's holidays, which read the open tool's production, and none is open on the Hub. Read both from the production's own record, so the Hub, the Post page, NEXT and the Timeline always show one date, fresh, after a tool, and after a refresh. design/harness/lockchk.mjs shows the fault.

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
- Mark it done in HANDOFF.md and the ledger. Then give me the next prompt from One Order (Stage B 12: fix-8, Hub and Producer Hat, with IM13 and what design/hub-hat-fix8/FOR-THE-PROMPT.md lists), starting with the same two steps.