# Grove · Stage C · 5 Budget · Part 4

Before anything else:
1. Rename this chat to "Grove · Stage C · 5 Budget · Part 4".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (6), Production & Set Needs, is live, both parts. If it isn't, tell me and stop.

Then read design/budget-build/PROMPT.md and follow all of it: its critical rules, Watch For, How To Work, Test, Show Me and When I Say Yes. Also read HANDOFF.md › STAGE C (5) PARTS 1 to 3 (what to use) and GAPS 16 TO 27 there. Parts 1 to 3 are done, so don't rebuild them.

PART 4, THE MOVIE MAGIC ITEMS. My answers of Dec 31 and Jan 1 are final; don't ask them again. None of this is drawn, so mock the new screens first, in the approved Budget look (design/budget-look), phone included, and get my yes before building. Ask only what the answers leave open, multiple choice, one at a time, your recommendation first and marked. In this order:
1. History With Revert: every budget change (who, when, was, now) in one History tab, each with Put Back. A locked version is never touched. It joins Incoming's History or replaces it, never a second list of the same thing.
2. Line Notes: a View switch, Show Notes, off by default. A note reads under its line, on screen and in Accounts With Detail.
3. Original And Variance: one locked version marked Original. A View switch adds Original and Variance columns to the Topsheet, accounts and lines.
4. Running Subtotals: a Subtotal row added from + Line. It adds the lines back to the last subtotal, recalculates by itself and prints. It never counts twice in a total.
5. Find And Replace All: words, rates and units across every account, with a preview. Every match shows its account and department with a tick. One Undo takes it all back.
6. Mass Tags: on the same screen as Find. Find the lines, tick them, add or remove a tag on all.
7. Second Multiplier: X2, an optional column, off by default in View. A line that uses it always shows it.
8. Units With Hours: Hours beside each unit in Setup. Changing a line's unit offers the worked-out rate.
9. Tag Off, in Scenarios: the total without a tag, as a scenario. The real budget changes only on Apply.
10. Tax Credits, a simple one: I type the rate, minimum spend, which accounts qualify and an As Of date. It shows in Financing as Expected, never as money received.
11. Budgets From A Filter: pick a department, tag or location in Print & Reports and get its own topsheet and detail, printed or exported. It always matches the real budget.
Not here: Per Line Currency. It's in Final Fixes, After All Builds, for when I shoot abroad.

WATCH FOR, on top of PROMPT.md
- Every total the same before and after on a budget that uses none of these, to the cent.
- No print changes unless one of these is switched on: budprsame.mjs, bkprsame.mjs, prsame.mjs.
- After loadmap.mjs, run the keyboard tests again: a file's keys can take a different place in the line.
- No database rule changes: if History needs one, stop and ask me.
- GS99 is in this build: a need that is Owned or Borrowed with no price posts to Incoming at $0.00 and waits for an Accept. Ask me once whether it should post at all (your recommendation first), then build the answer.
