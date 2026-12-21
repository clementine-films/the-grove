# Reconciliation prompt (saved Dec 21, 2026, 4:00 AM, at Arsh Dhillon's ask)

**When to run it:** only once the fix-1 chat has finished its current builds. That chat is still building (1.13 P39, 1.15 P41, 2.4–2.6, 4.1–4.15, 5.x). Before starting, read HANDOFF.md's top: if a fix-1 section says it's in progress, or the last commit on main is a fix-1 build less than an hour old with no "LIVE" note, stop and tell Arsh to wait. Paste the prompt below into a fresh chat and attach the web-planning fix prompts (fix-6, Budget & Needs and any others). This chat can't open that channel.

---

Reconcile The Grove's three streams of work into one ledger before anything else gets built or mocked. Don't build, mock or push code in this session. The only repo change is to HANDOFF.md (the order and the rule in step 6).

Repo: clementine-films/the-grove. Never use my live account; use the cloud harness only if you need to check what's live.

THE THREE STREAMS
1. Fix-1 builds (live). Spec: the Master Findings P-rows (Claude Docs "The Grove Audit: Master Findings", slug 1e5ee1d6-f051-4ac8-b204-bc169f4cd9d9), the audit rows they name, and my answers in HANDOFF.md. Read every "BUILT AND LIVE" section from Dec 15 to today, and the "Next, in order" list near the top (whatever is left of it; for 4.2, the helper text list gets sent to me before anything is removed). Don't ask me to attach the fix-1 prompt.
2. Polish mocks. Approved: Schedule, The Squeeze, Casting, Budget, Call Sheets, Travel and Map, People, and Locations and Scouting once I've given my round (check its handoff entry). Each is in design/<area>-look/ with its own LIVE-CONTENTS.md and handoff entry ("POLISH STAGE PLAN" › each area, including every ROUND, HER ANSWERS, "Asked with it" and CHECKED line). Still to mock: Production & Set Needs, Hub / stage pages, Storyboard, Post Schedule, Wrap / Credits / Rights / Delivery / Festival Plan.
3. Web-planning fix prompts (attached): each big area's prompt with its numbered items, "Ask Arsh" questions, and the Master Findings rows and recs it names. Also the HANDOFF note at the very top, "RULE FOR EVERY MOCK AND EVERY BUILD", and its Dec 21 follow-up on flagging stale items.

WHAT TO PRODUCE
A Claude Doc, "The Grove: Reconciliation Ledger", with one tab per area (Schedule, Squeeze / Producer Hat, People & Casting, Locations & Scouting, Budget & Needs, Call Sheets & Travel & Map, Clearances & Releases, Shoot Day, Post & Delivery, Hub & Shell, Site-Wide). Each tab is a table, one row per item from any of the three streams:
- Item (plain words, plus its IDs: P-row, rec, PL/CT/BD row, fix-prompt section number)
- Live: built and live (with the board version), partly built, or not built
- Mock: in an approved mock, in a mock waiting for me, or not mocked
- Prompt: which fix prompt and section asks for it
- State, exactly one of:
  - Done (live and matching the mock and prompt)
  - Build From Mock (agreed, waiting for the polish build)
  - Build From Prompt (agreed in a prompt, in no mock, not live)
  - Clash (two sources disagree)
  - Superseded (a later decision replaced it; name the decision and its date)
  - Stale (already solved another way)
  - Ask Arsh (an open question nobody answered)
- Note (one line)

RULES FOR THE LEDGER
- Read the sources themselves, not summaries: the mock's app.js and LIVE-CONTENTS, the handoff section, the doc row and its comment thread. When two say different things, the later dated decision wins. Mark it Superseded, not Clash, unless it's genuinely unclear which wins.
- Every Clash and Ask Arsh row gets ONE recommendation from you, so I can answer yes or no.
- Look hardest at the seams between areas: things one mock or build decided that another area's mock or prompt still assumes the old way. Known examples to check:
  - People 64 moved holding and parking onto the location record; rec 69 and fix-6 7.1 still say Set Operations.
  - Dual roles change Call Sheets' Cast table, Casting, the Schedule, the DOOD and the budget.
  - Lock renames a location to the scouted name.
  - Lunch can be at any place on the day's Map.
  - Crew Meet prints once, under Crew Call.
  - 1.9's date module makes shoot dates and deadlines links to the Calendar.
  - 1.10's one count per badge.
  - The Budget mock was never checked against its prompt (In Use filter, discount lines, New Global, the Needs over-budget filter).
- Mark which fix-1 items will be rebuilt anyway by a polish build, so nothing gets built twice.
- One home per piece of data: flag every item where two sources would put the same data in two places.

POLISH VS FIX (be selective)
I wasn't sure about polish items when I was marking them, and some I marked Polish should have been Fix. Go through every item marked Polish (Your Call = Polish, or "saved for the polish pass", in Master Findings, "The Grove Audit: Unmarked Interface, NYU And Speed Items" and the fix prompts) and sort each one:
- Should Be Fix (do it now, in fix-1's order): anything that breaks or slows real work. That means a bug, a broken handoff, data entered twice or in two homes, something lost or overwritten, a wrong number or count, the page jumping or losing focus, a key that doesn't work on a Mac, a rule break (gray or faded text, helper text, cream headers, bare account codes, 24-hour times), or anything that would confuse a teammate on a real shoot day.
- Polish Now: a look change already drawn in an approved mock that's cheap to build alongside a fix touching the same screen.
- Polish Later: cosmetic changes with no effect on getting work done. Leave these for the polish pass.
Be selective. When an item is borderline, say why in one line and recommend one way. Give these their own column in each area's tab (Marked / Recommend), and a list in the Summary tab: "Move To Fix", grouped by area, each with its one-line reason, so I can approve them in one pass. Approved moves go into "One Order" with the fix-1 items, not after the polish mocks.

THEN
4. A first tab, "Summary": counts per state per area, then every Clash and Ask Arsh row in one list, grouped by area, each with its rec, then the Move To Fix list.
5. A last tab, "One Order": a single build order for everything left (fix-1's remaining items, then the polish builds area by area), each step naming the ledger rows it closes. Keep my standing order: the bug-fix list finishes before any polish code, and mocks can continue meanwhile.
6. Write that order into HANDOFF.md as the new "NEXT SESSION, START HERE", plus one rule: "Before any build or mock, open the Reconciliation Ledger tab for that area; update its rows when you finish." Commit and push only HANDOFF.md.

Send me the Summary tab's Clash, Ask Arsh and Move To Fix lists in chat as well, short, with your recs, so I can answer in one pass. Tell me when the chat gets long.
