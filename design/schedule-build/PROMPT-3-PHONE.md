# Grove · Stage C · 2.3 Phone Dragging

**First, before anything else:**
1. Rename this chat to **Grove · Stage C · 2.3 Phone Dragging**.
2. Attach the repos: `clementine-films/the-grove` with push access; `clementine-films/script-desk` and `clementine-films/shot-plot` to read.
3. Pull the latest main. Another chat may be building The Squeeze, so main can move: pull again before you merge.
4. Read HANDOFF.md: its rule for every build, "THE SCHEDULE STAYS AS BUILT" (Dec 29) and "STAGE C (2) PART 2" (Dec 28).
5. Read this area's rows in the Reconciliation Ledger (Claude Doc `a1a03fa8-feb6-45da-8d9a-e473b2e3cf9a`, Schedule tab): GS89 and GS90 matter here.

## What is wrong
Dragging a scene on the Schedule listens only for a mouse, so on a phone nothing can be dragged. Move To in the scene's panel (day, Start, End) works by touch, but can't put a scene between two others.

## What Arsh Dhillon agreed to (Dec 29, "Yes"). It is settled: build it, don't ask again
- Press and hold a scene, then drag it. A swipe still scrolls the page.
- The page scrolls by itself when the finger is near the top or bottom edge.
- A scene drops between any two scenes, on another day, or in the Boneyard, with the same line a mouse shows.
- Banners drag the same way.
- **Move Up** and **Move Down** beside Start and End in Move To.
- The same rules as a mouse drag: one Undo; a move of a scene with shots waits in the Sequencer.
- Test the Day Shooting Order's own touch dragging first. GS90 is found there: on a phone, a banner dragged to another day and back fails its check.
- Its own branch and its own update, apart from the Dec 29 one.

## Where it is in the code
- `index.html`, about line 1320: `startDrag`, `moveDrag`, `endDrag` (mouse only). `grove-team.js` and `grove-seqsync.js` wrap `startDrag` and `endDrag`: keep both working (the card after a drop comes from `afterDrop`).
- Handles are `td.hd`, 38 by 32 at phone width.
- `grove-seqdrag.js` already drags with pointer events and a touch grip on the Day Shooting Order. Use its way of working, don't invent a second one.
- Move To: `scenePanel` in `grove-schedlook.js`, about line 130. `moveTo(sc,d,pos)` does the move.
- A split scene's parts are strips with `pt`: a part moves on its own. Folded days, zoom and the Light view all need a check.

## Rules that hold
- Test only in the cloud harness, never her live account. Her test film stays out of the repo, HANDOFF.md and commit messages: search the staged changes before every push.
- No database rule changes. A side panel never blocks the schedule: measure it at 1440 and 1280.
- Every control twice, then leave and come back, at 390, 1280 and 1440, on the sample and her test film; blank, view only, two people, a production saved before.
- Real touch events in the tests (a hold, a swipe, a hold then a drag, a second finger, a call coming in: touchcancel), not only mouse ones. Say plainly that a real iPhone was not used, if it wasn't.
- No helper sentences on screen. Titles in title case. Keys work on a Mac; no number keys.
- Any question goes to her one at a time, as multiple choice, with a recommendation.
- Every failure found gets a home: this build, the build that fixes it, or Final Fixes, with a ledger row and a line in HANDOFF.md.

## Finish
Commit to the branch. Show phone screenshots first, then laptop, with what is new, changed and removed, and what wasn't tested. **Wait for her yes.** Then merge the latest main, stamp (`design/harness/stamp.mjs`; `loadmap.mjs` runs from the harness folder), test the stamped copy, push, and update HANDOFF.md and the ledger (Schedule tab, One Order).
