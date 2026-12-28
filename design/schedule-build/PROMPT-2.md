# Grove · Stage C · 2 Schedule, Part 2

Before anything else:
1. Rename this chat to "Grove · Stage C · 2 Schedule Part 2".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check in HANDOFF.md that Stage C (2) Part 1 is live. If it isn't, tell me and stop.

Everything in design/schedule-build/PROMPT.md still holds (MY CRITICAL RULE, KEEP, TEST, SHOW ME): read it first. This file replaces only its Part 2. It goes on its own branch and merges only on my yes.

READ FIRST
- HANDOFF.md: the rule at the very top, "Working rules (always)", STAGE C (2) PART 1 with its USE THESE, and in POLISH STAGE PLAN the Schedule entries: SCHEDULE: APPROVED with every round, and 2A.
- design/schedule-look/: the mock is the spec. In app.js, cards(), plans() and audit() draw the light fixes. CHECK-2A.md says what is drawn.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): the Schedule tab, Summary › Your Answers, and One Order › Stage C, Schedule. Your Answers win.
- fix-3 for Setup (SH22) and recs 47 to 49 and 51. My saved preferences.

ALREADY LIVE, READ IN THE CODE DEC 28 (don't rebuild)
- Setup's folded sections (SH22), docked panels (SH20), the moon mark (SH18), suggestions only in Suggestions (SH23), the DOOD's form (rec 47), Suggestions as before and after rows (rec 48's look), Elements' tabs and Possibly the Same (rec 51's look).
- Rec 49, all of it: Restore changes only the Schedule unless Sequencer is ticked, and automatic copies don't raise the printed version number.

CHANGED BY A LATER DECISION
- The single Move button in Light is now Reorder, Move Crew Call, Insert Hold and Split Scene (Dec 20).
- Amber light shows only on the clicked scene; there is no switch to hide it (Dec 27).

WATCH FOR
- Sending to the Sequencer: a move waits there, and only the Board shows the new day. A light fix that moves a scene goes through the same wait.
- A split scene's parts are already checked, listed and moved on their own days. Split Scene in Light uses that record, never a second one.
- "Scene between" is already a rule type. Light From and Until write that rule, and nothing else.
- A day's crew call is read by Call Sheets, Travel and the DPR. Move Crew Call changes the one record.

BUILD
0. First, the light windows (GS82 in HANDOFF.md): the live checks don't match the approved mock. Dusk, Sunset, Dawn and Sunrise each pass in a morning or an evening window, like Magic Hour, with a mark on the scene for which one it is using, everywhere the check shows: Schedule, Light, Sequencer, Rules & Validation and prints. Morning, Afternoon and Late Afternoon take the mock's hours. A rule I added myself (Scene during Dusk or Dawn) follows it too. Then compare every other light rule in the mock's app.js with the live code, and tell me what else differs.
1. Light fixes in the Light view: Reorder, Move Crew Call, Insert Hold (Morning or Evening when both work), each shown as the day it makes and run through the live rules before it is offered.
2. Split Scene, when a scene runs longer than its light. I pick where the split falls.
3. Light From and Light Until in Shoot Time.
4. Never a fix on, or a move to, a day already shot (GS62).
5. Another Place in Light: a quick look that shows that place's light times and changes nothing (my answer, Dec 28).
6. The blackout bar on the strip (rec 44, Bold 9).
7. Twin scenes: the mark on the strip and the extra time. Takes run once per character, plus one makeup and wardrobe change, 30 min to start, set in Setup, typed over in Shoot Time.
8. Suggestions: trades, day order, and getting a day back under 12 hours. A move that breaks a rule is never offered.
9. Elements (rec 51): renaming a category asks about its tags; check that elements list scenes in one order.
10. The marks still to draw, read against their rows first: SP5 (a changed strip), SP78 (a locked day), SP101, SP106, SP108, SP110. If one is already right, say so and close its row.

TEST
- As in PROMPT.md. "Saved before" means the version live before this build. Every light fix at a morning and an evening window, across midnight, on a day with no city, and on a day already shot.
- design/harness/schlook.mjs, fit390.mjs, schold.mjs and prsame.mjs pass before and after.
- My test film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push.

WHEN I SAY YES
- Merge, push live, bump the version. HANDOFF.md, the ledger's Schedule tab and One Order, row by row. Every failure found gets a home.
- Then give me the prompt for the next build: Grove · Stage C · 3 The Squeeze.
- If the chat gets too long, tell me and give me a prompt to carry on.
