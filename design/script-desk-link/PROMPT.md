Before anything else:
1. Rename this chat to "Grove · Script Desk Link · Parts 2 to 4".
2. Attach clementine-films/the-grove and clementine-films/script-desk, both with push access, and pull main in both.

Build the rest of the Script Desk link. Parts 1 and 5 are live, and so are items 11, 12 and 18 of Part 4.

READ FIRST
- The Grove's HANDOFF.md: search for "SCRIPT DESK LINK AND FEATURED EXTRAS" and read that section. It holds what I settled on Dec 22. Where it differs from the list below, it wins. Don't ask me those questions again.
- script-desk's design/harness/README.md, and the end of The Grove's.

Check each item in the code before building, and tell me which were already done. Build in this order. Test and push each part before starting the next. If the chat gets long, stop after a finished part and hand me the prompt for the rest, with the same two steps.

PART 2 · SHOTS AND TAKES
7. Store Script Desk's shot id on each shot and each take. Script Desk's takesOf() matches by it, then by letter for older takes.
8. The Shot List is the one home for shots. Script Desk only suggests, once a script is linked. Build it as the handoff's Part 2 describes: the folded Suggested group with Add and Dismiss, the real shots read-only on the script pages, and Same Shot / Different Shot.
9. Teammates on a shared script see take numbers and circles in Script Desk, not notes. Change no access rule.

PART 3 · SIGN-IN FILE
10. cf-account.js: bring over Script Desk's Home Screen Google sign-in (standalone, google, returning, returned) and its plainer error messages. Keep The Grove's own test switch (TEST.fs). Don't change authDomain. List what Shot Plot's copy needs.

PART 4 · BREAKDOWN
13. A child's work permit is one record. Permits is its home on every production. On NYU productions, the Production Book's Work Permit row reads its status.
14. Take in minors tagged as Featured Extras or Background, not only Cast.
15. Send Script Desk a "have" list: the ids of its items The Grove holds, so clearances not edited yet also lock there.
16. Let people edit a permit's type, name, issuer, dates, contact and note. Permits are read-only in Script Desk once linked.
17. Safety flags arrive complete each time as "risk" and "safe". A general flag with no NYU match arrives as Other, with its category in the note.

RULES
- Don't run this while a Script Desk prompt is running: both change Script Desk.
- Test only in the cloud harness, never on my live account, at Mac laptop and phone sizes. Use a production saved before these changes, a new one and the sample. Every button twice, then leave and come back.
- Run script-desk's grovekid.mjs, and all of its tests whenever you change Script Desk.
- Titles use title case with small words lowercase. No helper text. Nothing jumps the page to the top.
- Ask me every question as multiple choice, one at a time, with your recommendation first and marked (Recommended).

THEN
- Push each part live, mark it done in HANDOFF.md and the Reconciliation Ledger, and send me laptop and phone screenshots.
- Tell me what was removed, moved or renamed, and what you didn't test.
- When Parts 2, 3 and 4 are all live, tell me plainly at the top of your last message: "Go back to Script Desk now: start Prompt 7 · Import." Then give me both prompts to paste:
  1. Script Desk Prompt 7, from the "7 · Import" tab of Script Desk Build Prompts (https://claude.ai/artifact/Lq22HFZ21YbT46Y7Q2XCHH). It starts with the rename and the attach step.
  2. The Grove's next one, Stage A (6), helper text. It starts by sending me the list of helper text, Equipment's included, with the P21 gray-text list, before anything is taken out. The two can run at the same time.
- If any part isn't finished, say "Not yet" and what's left.
