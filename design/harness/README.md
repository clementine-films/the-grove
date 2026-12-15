# Test harness (cloud workspace)
Rebuild: `mkdir harness && cd harness && npm i firebase-tools playwright-core`, copy these files in plus `firestore.rules` from the repo,
`npx firebase emulators:start --only auth,firestore --project clementine-films &`, serve the repo with `python3 -m http.server 8000 --bind 127.0.0.1`,
then `node shot.mjs steps.json shots`. It signs up a fresh account and clicks Home's sample, which builds "Sample · Orchard Hours"
from `data/sample-orchard-hours.js` — the same file the live site uses. Steps: `[{"js":"GroveShell.tool('budget')","wait":3000,"shot":"name","eval":"…"}]`.

`dpr.mjs` = the DPR's own test (sample + a blank production): `node dpr.mjs` (or `BLANK=1 node dpr.mjs`). Refresh waits on `.dp-top h1`, not `#gShell` (hidden inside a tool).

`sb2.mjs` / `sb3.mjs` / `sb4.mjs` / `sbph.mjs` (W=390 HH=844) / `sbblank.mjs` (BLANK=1) = the Storyboard's tests: `STEPS=./sb2.mjs node jb.mjs out`. Run `python3 sbassets.py` first (test images + a scratch track).

`hat2.mjs` = the Producer's Brief (Dec 14 rebuild): every control twice, leave / re-enter, refresh, Cap Solver marks and held lines (`STEPS=./hat2.mjs node jb.mjs out`; phone `W=390 HH=844`). `hat2b.mjs` = a part 1 record moving to the new model. `hatblank.mjs` (BLANK=1) = a blank production. Copy `jbfix.js` next to `jb.mjs` first.


`brk.mjs` = the Schedule's Break Into Days (Dec 14): `STEPS=./brk.mjs node jb.mjs out` (sample), `BLANK=1` for a blank production, `W=390 HH=844` for a phone.

`hat3.mjs` = The Squeeze (Producer Hat part 2 + Part 2B, Dec 14: Check-In rework, the calculated floor, the five added catches, the Stuck item): Decide, Status, Decision Log and the catch engine, every control twice, leave / re-enter, refresh on each page (`STEPS=./hat3.mjs node jb.mjs out`; `W=1024`; phone `W=390 HH=844`; blank production `BLANK=1`). Its `fixture()` wakes the catches on the sample (Brief elements, a 12 hr 50 min Day 5, an uncast role, a lower cap).

`hat4.mjs` = the option engine (Dec 14): the engine itself, the Brief's recipe + Try it on, fit / Choice / areas in Scouting, fit in Casting, and every Squeeze option through the engine (order, recommendation, override with a reason, Ask first, must-land marks, amounts). `STEPS=./hat4.mjs node jb.mjs out` (`W=1024`; phone `W=390 HH=844`; blank production `BLANK=1`). Its fixture is `fx4.mjs` (hat3's fixture + requirements on a role and on places, must-land lines, a change agreed ahead).

`needs.mjs` = Script Desk's Location Needs in the Brief and Scouting (Dec 14): `STEPS=./needs.mjs node jb.mjs out` (`W=1024`; phone `W=390 HH=844`; blank `BLANK=1`). It fakes the Script Desk copy (`sdsrc` with `needs`) on the sample. `needs-e2e.mjs` = both tools on one test account through the real link: serve Script Desk on :8001 (`python3 -m http.server 8001 --bind 127.0.0.1` in the script-desk clone), then `node needs-e2e.mjs`. `sdneeds.mjs` = Script Desk's side alone (`node sdneeds.mjs`). Both route Script Desk's `cf-account.js` to The Grove's copy, because Script Desk's has no Firestore emulator switch (without that it would try the real database). `nshots.mjs` = the screenshots (`STEPS=./nshots.mjs`).

`hat5.mjs` = Producer Hat part 3, the decision pages (Dec 14): Open Full Page, the option grid / Hard stop cards / day bars, Decide → rebuilt around the pick → Reopen, the Shared View, Send to <name> with a SECOND signed-in account (Max Reyes, added as a member with Producer Hat at View, then Comment) answering through the Decision Brief, the Cover money panel, Reports › Decision Brief and The Squeeze Report, Print (stubbed). `STEPS=./hat5.mjs node jb.mjs out` (`W=1024`; phone `W=390 HH=844`; blank production `BLANK=1`). Its fixture is `fx4.mjs`.

`pbk.mjs` = the Production Book (Dec 14 rebuild, `grove-pbook.js`): tab, strip, folders, statuses, done folder, Drive link, uploads, the three PDFs, COI and permission type triggers, special scene / minor / vendor triggers, releases in the Book, Producer Hat links, every Fill screen, signing, the filled Safety Plan and the ZIP. `STEPS=./pbk.mjs node jb.mjs out` (phone `W=390 HH=844`). It needs `sp_standin.docx` beside it (a Word file shaped like NYU's Safety Plan; build one from NYU's PDF text with python-docx, never commit NYU's own). `pbkblank.mjs` (BLANK=1) = an outside production and an NYU production with no triggers.

`hat6.mjs` = Producer Hat part 4, Scenarios (Dec 14, `grove-scn.js`): Split ▾ → Producer Hat · Scenarios on every tool, a strip really dragged on the Board caught as a draft, Moves · Effects · Finish, dashed numbers, lenses, Against a lock, Ways to Fix, the Apply rule, Apply → the Board and a budget line really change → Undo, Save as plan, Make it a decision, Compare, a goal, a tool's own scenario, closing with drafts, the Scenarios page, an ask answered by a SECOND signed-in account, Test / Apply in Scenarios from a decision, Ready Plans and a risk's Use the Plan. `STEPS=./hat6.mjs node jb.mjs out` (`W=1024`; phone `W=390 HH=844`; blank production `BLANK=1`). Its fixture is `fx4.mjs`.

`hat7.mjs` = Producer Hat part 5, After Wrap / Tonight's Calls (Dec 15): the window (Day 4's DPR filed on the sample), the phone redirect from every way in, the cards, options tapped twice, Decide → the same log entry → Reopen, Apply in Scenarios, Open Full Page ‹ back, The Squeeze › and its black button, Checked for Tomorrow (and a late last person out breaking crew rest → Open Day 5 in Call Sheets), refresh, the window closing. `STEPS=./hat7.mjs node jb.mjs out` (`W=1024`; phone `W=390 HH=844`; blank production `BLANK=1`).
