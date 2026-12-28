Before anything else:
1. Rename this chat to "Grove · Stage B · 13 Part 2 Unmarked Items".
2. Attach clementine-films/the-grove with push access, and clementine-films/script-desk and clementine-films/shot-plot to read. Pull main.
3. Open design/unmarked-fixes/PROMPT.md in the-grove. Its READ FIRST, STEP 1, STEP 2, RUNNING AT THE SAME TIME, NOT IN THIS BUILD and RULES all apply here. Part 1, NYU (items 1 to 14), is done and live: skip it. Build Part 2 (items 15 to 34).

Read the Stage B (13) Part 1 section of HANDOFF.md too: it lists the functions to use and never copy.

WHAT PART 1'S CHECK FOUND (Dec 27). Confirm each in the harness before you fix it.
- Already right or gone: CR10, CT7, CR23 (the Pitch Sheet print was removed Dec 21), PD69 (the button went with Festival Sheets). Mark them so.
- Partly right: CR9 (ids and status work; a clearance reworded or removed in Script Desk doesn't show it here), CR55 (workers' comp is an insurance policy kind; there is no payroll company or fee line), CT33 (only a day that has gone live differs from GroveCall.dayT), PD42 (falls back to Produced By, and names nobody when there is none).
- Still wrong: CR22, CR25, CR35, CT13, CT30, CT31, PL47, PD41, PD43, PD50, PD65, PD67.
- Read only in the code so far, so click them first: CR9, CR22, CT31, PD41, PD42, PL47, PD67, CR55, PD65.
- CT13, CT31, CT33 and PL47 also have a Screen half: log it in their area's ledger tab for Stage C. The rest are Logic only.
- Script Desk is touched only by CR9.

WHERE TO LOOK
- grove-clear.js: relRows, rForm and row (the Form column), sdFlags, sdOwn and sdAdopt, POLS. grove-place.js: competing brand. grove-safety.js and grove-special.js: hzw, the specialist by scene.
- grove-travel.js: facts_ and "from the crew meet". grove-call.js: the every-day places and the Crew Meet row. data/sample-orchard-hours.js: no travel plan, [PUBLISHER], [LABEL · MASTER].
- grove-scout.js: a fix's By. grove-credits.js: the © line, "Filmed on location in", who signs. grove-deliv.js, grove-fest.js and shell.js: whether a film is NYU. grove-festlib.js: contacts and waivers.

Show me the split and what you found. Then ask me your questions as multiple choice, one at a time, with your recommendation first. Build it, test it and push it live, then check One Order. If Stage B is finished, tell me the next prompt is Stage C (1), Shared Pieces, in design/shared-pieces/PROMPT.md.
