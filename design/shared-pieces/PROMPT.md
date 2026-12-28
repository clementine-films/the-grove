# Grove · Stage C · 1 Shared Pieces

Before anything else:
1. Rename this chat to "Grove · Stage C · 1 Shared Pieces".
2. Attach clementine-films/the-grove with push access. Attach clementine-films/script-desk and clementine-films/shot-plot to read only. Pull the latest main of all three.
3. Check that Stage B is finished: One Order shows B (11), B (12) and the "Unmarked-doc Fix items" build done and live. If one isn't, tell me and stop.
4. Check that the light times fix is live too (I agreed to it Dec 28, 1 AM; it was built in the chat "Script Desk synopses not syncing to Grove"). It should have its own section near the top of HANDOFF.md, and a new production with a city in Where You're Shooting should no longer start its Calendar on New York. If it isn't live, tell me and stop: it changes the Schedule and possibly Settings, and it changes the version in sw.js, so the two can't build at once. Start your branch from main after it. If HANDOFF.md describes it differently from the next section, HANDOFF.md wins.

This is the first Stage C build: the pieces every screen shares, once, before any screen is restyled. Change the drawing, not the logic. It goes on its own branch and merges only on my yes.

DRIVE THROUGH
- I want to get to the Schedule as soon as possible: on a phone most of it is cut off today. Ask me everything in one round before building, then build and test without stopping until you have screenshots to show.
- Build the phone pieces first: items 2, 4 and 5. On Dec 28 the side menu took 184 of the phone's 390 px on every Schedule page, which leaves 206 for the page. Once the Page picker replaces it, check every Schedule page at 390 px and list what is still cut off for the next build.

READ FIRST
- HANDOFF.md: the rule at the very top, "RULE FOR EVERY MOCK AND EVERY BUILD", "Working rules (always)", and all of "POLISH STAGE PLAN": WHEN THE APPROVED LOOKS GET BUILT, the shared rules, entry 4 (the Hub, header, Jump To and Changes) and entry 6 (Post Schedule).
- design/hub-look/: the mock, LIVE-CONTENTS.md, CHECK-4.md. It is the spec for the header, stage row, stage menus and phone bar.
- How the shared parts look in every other approved mock: schedule-look, squeeze-look, casting-look, budget-look, callsheets-look, travel-look, people-look, locations-look, needs-look, post-look.
- The Reconciliation Ledger (https://claude.ai/artifact/Lxabof3p1WR5PdUtZSyJCh): Summary › Your Answers, One Order › Stage C, and the Site-Wide and Hub & Shell tabs. Your Answers win over a row's State or Recommend.
- Master Findings (https://claude.ai/artifact/4kWzcqKMzTXNjAWsozcDFv): recs 1, 2, 7, 12, 22, 23 and P4, P29, with their comment threads. Leave out text that is only a suggestion nobody accepted.
- design/harness/README.md, and my saved preferences.

THE LIST
1. One header and one stage row on every page and tool (rec 1, fix-1 4.1, fix-5 7.1, P29): the names, ← back naming the page, Undo, Redo and Saved, Jump To, Changes with its count, Script Desk, Shot Plot, Share, the avatar, Producer Hat, the stage menus. The pinned tools row goes. Settings sits under the production's ▾.
2. The phone bar and ☰. The stage row scrolls away; only the black bar stays.
3. The Comments button stays where it is live, in the row's own style. GS72 (someone with no Producer Hat) is in the Hub build; if the new row fixes it, close it here and say so.
4. Side menu, and the Page picker on a phone. On a phone no side menu may take width from the page, in any tool.
5. Docked panel: right side, black head, scrolls on its own (rec 2, P4). GS56: on a phone, an open panel in Clearances & Releases makes the page too wide.
6. Buttons, tags, badges, status boxes, tabs, folds and the view switch, as the mocks draw them. No partly filled status boxes.
7. Fonts from vendor/fonts instead of Google, kept across updates. The PDF fonts there stay as they are.
8. Text sizes: one short set (there are 38 now, 10 under 11 px). Contrast: the Hub's orange labels are 3.7:1. No gray text where black belongs.
9. Each tool's own style names (rec 12), so one screen can't restyle another.
10. Saving shows in one place, the header (rec 22).
11. Touch targets a finger can hit (rec 23).
Rec 7 (folding) is each screen's own build; here, only the fold itself.

THE LIGHT TIMES FIX (Dec 28): KEEP ALL OF IT
It is for days whose shooting locations have no address yet. A location with an address keeps giving its own light times, as before.
What I agreed to:
- A location with no address uses the city in Settings › Where You're Shooting, never New York by itself. With two or more cities, I pick the location's City (under its Address) and its light reads Not Checked until I do; cities close enough to share their light count as one. A place I had already typed in the Calendar carries over. (Live Dec 28, 1:49 AM: LIGHT PLACES in HANDOFF.md.)
- That place is set in Settings only. The Calendar shows it as a link to Settings, not a box.
- The Light window names the place it is using and links to where it's changed: Settings, or the location's address.
- With no address and no city, light checks read Not Checked. They never use New York quietly.
What it means here:
- Settings moves under the production's ▾. The links from the Calendar and the Light window must still open it at Where You're Shooting (GroveTeam.settings('where') today), and ← back must return to the page I came from.
- Only the owner can open Settings today. Someone else sees the place without a link that does nothing.
- Not Checked must not look like Pass, Warn or Fail. If the shared tags have no style for it, ask me.
- The Calendar's and the Light window's own layout is the next build. Here, they only have to work inside the new shared pieces.
- Add to the tests: both links, twice each, and back, at 1440, 1280 and 390; as owner and as a teammate; on a production with a city and no addresses, one with neither, one where some days have addresses, and one saved before the fix.

NOT IN THIS BUILD
- What is inside any screen: its layout, tables and pages. Each has its own build after this one, Schedule first.
- The Changes panel's list, Since You Were Here and the new Jump To lists (Recent, Today, Do), unless the header can't work without them. They belong to the Hub build. Until then the header opens what is live today.
- Motion (Polish Later). Script Desk and Shot Plot's own look.

STEP 1 · CHECK FIRST
- Run the live site in the cloud harness, on the sample, a blank production, a view-only person and a phone, never on my account. List every control in the live header, stage row, pinned row, side menus, panels and phone header, and where each one goes. Nothing goes missing.
- Compare the shared parts across the approved mocks. Where two differ (a panel's width, a button's size, a tag's color), list them. The newest approved mock wins unless I say otherwise.
- Say which list items are already solved, changed by a later decision, or would clash with something built since. Check Shot Plot and Script Desk too: they link into the header and read some of the same names.
- Ask me the open questions before building, all in one round: multiple choice, your recommendation first and marked. Skip anything I've already answered.

STEP 2 · BUILD
- On a branch. Keep records, field names, data-a actions, ids, save and undo paths, and the redraw rules (GroveKeep.pressed, nothing saved before a person acts, teammates' changes wait for a pause).
- Every screen not restyled yet must still work and read well with the new shared pieces around it.
- No database rule changes. No helper sentences, no cream on main headers, no number keys, Mac keys only, 12-hour times, Title Case with small words lowercase, "Arsh Dhillon" in full.

STEP 3 · TEST
- Before you start, write down the counts of every screen's regression set, plus press18, still18, echo18, save2, openundo and live, on the code as it is. The same counts pass after. A test may change only its selectors, never what it checks.
- Then every control twice, leave each tool and come back, at 1440, 1280 and 390, on the sample, a blank production, a view-only person and a teammate without Producer Hat. Start from where I start: mouse into things, then keys.
- Use design/hub-look/test.mjs as the pattern for the header, stage row, menus and phone bar.
- My test film stays out of the repo, HANDOFF.md and commit messages. Search the staged changes before every push.

STEP 4 · SHOW ME
- Laptop and phone screenshots of the Hub, a stage page and three tools, and a list of what is removed, moved, renamed or new. Say plainly what wasn't tested. Then wait for my yes.

WHEN I SAY YES
- Merge, push live, and bump the version.
- HANDOFF.md: the date, my words, the item checklist, and the names other builds must use (one line each).
- Ledger: the rows in Site-Wide and Hub & Shell, and this step in One Order. Anything found goes to the build that will fix it, or Final Fixes.
- In the same reply, tell me to start Grove · Stage C · 2 Schedule. Its prompt is written: design/schedule-build/PROMPT.md. Before you do, correct anything in it this build changed, and name the shared pieces it must use.
- If the chat gets too long before then, tell me and give me a prompt to carry on.
