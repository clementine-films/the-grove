# Grove · Stage C · 5 Budget · Part 3

Before anything else:
1. Rename this chat to "Grove · Stage C · 5 Budget · Part 3".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (5) Part 2, Analysis, is live. If it isn't, tell me and stop.

Then read design/budget-build/PROMPT.md and follow all of it: its critical rules, what to read first, Watch For, How To Work, Test, Show Me and When I Say Yes. Parts 1 and 2 are done, so don't rebuild them. Also read HANDOFF.md › STAGE C (5) PART 2 and PART 1 (what to use, and what is left). Build and test without stopping until you have screenshots to show me, phone first. Merge only on my yes.

PART 3, THE BOOKS AND PRINT, on its own branch. The mock is design/budget-look (books.js; the phone is in it).

Expenses:
- The look of Ledger, Cards and Vendor Payments. An expense opens in the docked panel, and every column stays in view beside it.
- The ledger by week, folded but this week. Every actual opens its entries, from the Budget, the Cost Report and Cash Flow (rec 80, BD35, BD75). GroveBBX.only does the filtering.
- A bought need shows as an entry marked Estimate (BD4, BD42). The logic is live.
- The sample statement gets a refund row (BD22).

Cost Report:
- The look of Report, Contingency, Wrap and Versions.
- A code opens its account in the Budget (BD36). The account always shows its department.
- Free Contingency is one calculation. The Producer Hat shows Left After Risks under it (BD31).

Cash Flow & Financing:
- The look of Cash Flow, Financing and Daily Hot Costs.
- Phases in Title Case with a hover (BD29). Account codes open their account (BD36).
- Financing enters like a ledger: a Covers picker by department, Backers as Name and Amount (rec 83). A backer that needs a Covers account, and a reward that needs an account, each carry a mark (BD28, BD1).
- Not Entered is dashed, and there is no Optional tag (rec 84, BD21).

Print & Reports:
- The look of the page around the prints only. Don't change a print: compare with budprsame.mjs and prsame.mjs.

All four:
- HT249 to HT259: shorten or keep as the Helper Text doc says. Nothing new to explain itself on screen.
- They fit a phone. How far each runs past a phone's screen today: Expenses 910 px, Cost Report 528, Cash Flow & Financing 698, Print & Reports 584. Take each one's allowance out of budlook.mjs when it fits.
- Version named on every page, with its lock mark.

AFTER IT IS LIVE, before the next build, ask me about Movie Magic gaps 16 to 27: multiple choice, one at a time, your recommendation first and marked. Then give me the prompt for the next build in One Order › Stage C.
