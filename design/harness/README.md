# Test harness (cloud workspace)
Rebuild: `mkdir harness && cd harness && npm i firebase-tools playwright-core`, copy these files in plus `firestore.rules` from the repo,
`npx firebase emulators:start --only auth,firestore --project clementine-films &`, serve the repo with `python3 -m http.server 8000 --bind 127.0.0.1`,
then `node shot.mjs steps.json shots`. It signs up a fresh account and clicks Home's sample, which builds "Sample · Orchard Hours"
from `data/sample-orchard-hours.js` — the same file the live site uses. Steps: `[{"js":"GroveShell.tool('budget')","wait":3000,"shot":"name","eval":"…"}]`.

`dpr.mjs` = the DPR's own test (sample + a blank production): `node dpr.mjs` (or `BLANK=1 node dpr.mjs`). Refresh waits on `.dp-top h1`, not `#gShell` (hidden inside a tool).

`sb2.mjs` / `sb3.mjs` / `sb4.mjs` / `sbph.mjs` (W=390 HH=844) / `sbblank.mjs` (BLANK=1) = the Storyboard's tests: `STEPS=./sb2.mjs node jb.mjs out`. Run `python3 sbassets.py` first (test images + a scratch track).
