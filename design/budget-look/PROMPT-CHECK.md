# Budget Mock, Checked Against The Budget & Needs Fix Prompt (Dec 21)

The fix prompt (sections 1 to 10, BD1 to BD80, rec 16, globals gaps, recs 74 to 85) was attached by Arsh Dhillon on Dec 21. Every item is marked here.
In the live code, nothing from this prompt is built yet, except the Budget keys (section 3, built Dec 16 part 4) and the Needs vendor picker (Dec 20, home 9).

**Her answers (Dec 21, 3:37 AM): yes to all five recs below; no new mock. Every FIX and ADD here is built straight from this list at the polish stage.**
1. K73: a new group line under the named row; lines stay with their person. 2. Free Contingency = contingency minus drawn and held, one calculation everywhere; the Producer Hat adds "Left After Risks" under it. 3. Drivers live only in What Moves The Total; each opens its own home to change it; no Cap Solver Drivers tab. 4. Keep A / D and Space / K (K93 to K95 answered). 5. Setup › Fringes is the one home for fringes; the side panel is Globals only.

Marks: IN MOCK · ADD (missing from the mock) · FIX (the mock does it wrong) · BUILD (logic with nothing new to draw) · NEEDS MOCK (belongs to the Production & Set Needs mock, still to make) · OTHER SCREEN · FLAG / ASK (waiting on her).

## 1. Handoffs Between Tools
1. BD6, BD41 account move: picker by department IN MOCK; ADD an Incoming row showing a move (Electric · 2710 Equipment Rentals → Grip · 2811 Equipment Rental); the money move is BUILD.
2. BD4, BD42 bought need posts as an estimate: ADD a need-made ledger entry marked Estimate.
3. BD43 Paid's one home is the ledger: NEEDS MOCK (the need side); ledger side IN MOCK.
4. BD5 deleted expense frees the need: BUILD.
5. BD77 never posts twice: BUILD.
6. BD53 Vendor Payment follows the need: BUILD; the difference after it's paid is NEEDS MOCK.
7. BD50 Refund on, off, on: BUILD.
8. BD51 refund card: NEEDS MOCK.
9. BD61 kept part only: BUILD.
10. BD58 For field mapping: BUILD.
11. BD27 Needs vendors: the From picker is ALREADY BUILT LIVE (Dec 20); ADD a Needs vendor (Bowery Grip & Electric) to Vendors & Payment Terms.
12. BD57 gear needs on the On-Set checklist: OTHER SCREEN (On-Set, approved without a mock); BUILD.
13. BD64 Script Desk renames: BUILD; its difference row is NEEDS MOCK.
14. BD3 One Fewer Shoot Day: FIX. The mock changes SD directly; it should send the Schedule a change card and show the move as Waiting On The Schedule.
15. BD39 one global per number: FIX. Incoming shows "Post Weeks (POSTWK)"; it should be POST.
16. BD13 first estimate takes in Incoming: BUILD (History records them as accepted).
17. BD1 crowdfund rewards: Account column IN MOCK; ADD the "needs an account" state on a reward with none.
18. BD54 SFX and Video Village accounts: NEEDS MOCK / BUILD.
19. BD65 picture vehicles 3606: NEEDS MOCK / BUILD.

## 2. Budget Math, Versions And Globals
1. BD10 red outline, counts as Unpriced: IN MOCK.
2. Globals gap 6 per-version globals, locked is read only: IN MOCK (panel disabled when locked); storage is BUILD.
3. BD2 a line's timing stays on the line; vendor terms only in Vendors & Payment Terms: IN MOCK.
4. BD9 cutoffs per person: BUILD.
5. BD11 % line not under a person, discount line: ADD (neither is in the sample).
6. BD12 snapshots kept: BUILD.
7. BD23 Start From keeps show / hide: BUILD.
8. Gap 4 delete a global in use (Undo, cells keep the number): ADD.
9. Gap 5 rename a global's code: ADD.
10. Gap 13 flat-amount charge, % charge leaving out tagged lines: ADD (Charges only takes a %).
11. Gap 14 picking a global fills an empty Unit: ADD (the mock doesn't fill it).
12. Set By Hand on the six worked-out globals: ADD (the panel shows them read only).
13. Gap 10 Your Library: ADD.
14. Gap 11 Compare down to accounts and lines, with globals that changed: ADD (Compare stops at categories).
15. Rec 76 lock mark, version named on every money page: IN MOCK; ADD the one-word Locked note when typing into a locked cell.

## 3. The Budget Works Like A Spreadsheet
Keys K43 to K84, K14, K15: ALREADY BUILT LIVE (Dec 16, grove-bbkeys.js).
1. Cell cursor: IN MOCK.
2. Same grid on the other pages: BUILD.
3. Items cell, fourth layer in place: IN MOCK.
4. Groups from the keyboard: IN MOCK. ASK (prompt's question on K73). Built live Dec 16 as: a new group line inside the named row (a person's lines stay with the person).
5. Tags and fringes on selected lines: IN MOCK (keys); live.
6. Global list from the keyboard: IN MOCK; live.
7. Typing a letter / = and the list's rows: IN MOCK.
8. Gap 9 New Global as the last row: ADD.
9. Result in the cell, globe mark, hover, formula on focus, ⌃` all formulas: IN MOCK.
10. Globals edited in one place: FIX. Setup › Globals is a second editable page with + Global; it should open the Globals panel. FLAG: fringe rates are editable both in the panel's Fringes tab and in Setup › Fringes (two homes).
11. Gap 12 In Use filter: ADD.
12. Gap 3 Where It's Used + steps: IN MOCK; ADD Replace (with another global, a number or math, with Undo).
13. Gap 8 one value into many cells: IN MOCK (⌃Return).
14. Gap 15 Topsheet from anywhere: IN MOCK.
15. BD36 codes open their account: FIX. A Cost Report code opens a placeholder row ("Accounts And Lines Open Here") and the Topsheet shows a toast; both should open the account in the Budget. Cash Flow's account rows: ADD.
16. Rec 85 Setup › Fringes as packages down, people across: ADD (it's a list). FLAG: "Setup's sections become a left list like Analysis" was overtaken by her Dec 20 yes to the side menu, where a page's sub pages are tabs under its title (Analysis is tabs too now).

## 4. Incoming
1. Rec 77, BD14 grouped by tool, Was → Now, Grand Total, History tab, version it goes into, Return opens: IN MOCK. FLAG: the mock has A and D keys (K93), which the prompt says not to build.
2. BD38 Grand Total, If All Accepted counts Set Needs: IN MOCK.
3. BD33 "Nothing Waiting": IN MOCK.

## 5. Expenses And Cost Report
1. BD7 one actual: BUILD.
2. BD30 Committed, "Spent And Committed": IN MOCK.
3. BD31 ASK: what Free Contingency means. FLAG: the Producer Hat's held risks were reworked on Dec 21 (1.11, contOf).
4. Rec 80, BD35, BD75 every actual opens its entries; ledger by week, folded but this week: IN MOCK.
5. BD22 statement refunds: ADD a refund row to the sample statement.
6. BD76 one write per photo: BUILD.

## 6. Cash Flow, Financing And Hot Costs
1. BD8 opens on the latest locked version: FIX (opens on the working version).
2. BD24 financing gap on the Cost Report's version, in-kind off the gap: in-kind IN MOCK; FIX the version (gap uses $19,482.52 working; Cost Report reads $18,096.52 locked).
3. BD28, rec 83 Covers picker by department, Backers Name and Amount, reward accounts: IN MOCK; ADD the "needs a Covers account" mark.
4. BD25 cents: BUILD.
5. BD26 Needed By First Shoot Day vs prep total: BUILD (tell her which was wrong).
6. BD29 Title Case phases: IN MOCK; ADD the hover. Rec 82 not drawn: correct.
7. BD21, rec 84 Not Entered, no OPTIONAL tag: IN MOCK.

## 7. Cap Solver And Analysis
1. BD16 under the cap: FIX. The figure reads "Over Cap −$5,517.48" and Moves still lists cuts; it should read Room To Put Back with no cuts.
2. BD17 no billing-days lever: FIX. "Ask For Fewer Billing Days" is in every move's How list, and a Scenario lists "Lighting package 3 → 2 billing days".
3. BD18 allowance shares within department: BUILD.
4. BD19 Start From A Cap › Ratio: ADD, its math included (moved here from Stage B 2 by Arsh Dhillon, Dec 24).
5. BD15 ASK: the one home for drivers. Today the mock has them in What Moves The Total and no Drivers tab.
6. BD20, BD32 cap and tiers only in the Cap Solver: IN MOCK.
7. BD37 cap shows money: IN MOCK.
8. Rec 78 gap meter, docked solver: IN MOCK; ADD the priority mark on Budget lines. FLAG: the mock has Space and K keys (K94, K95), which the prompt says not to build.
9. Rec 79 pictures first: IN MOCK.

## 8 And 9. Production & Set Needs, Gear And Shortfalls
All NEEDS MOCK (BD66, BD49, BD52, BD60, BD78, BD59, BD63 over-budget filter, BD67, BD68, BD70, BD71, BD74, BD73, BD69, BD48, BD72, BD44, BD46, BD47, BD62, recs 74 and 75).

## 10. Speed
BD75 IN MOCK (folded weeks); BD76, BD77 BUILD.

## Not Built (correct)
BD40 only as rec 78; BD45, BD55, BD56, BD79, BD80; recs 81, 82; suggested rows 16 to 27.
