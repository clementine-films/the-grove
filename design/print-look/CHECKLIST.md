# 4.15 Prints And House Style: checklist (Dec 21, 2026)
Spec: Master Findings P30 ("Fix on all"), rec 21, her Dec 15 answers (HANDOFF "House print style"), HB13, HB75, HB76, SY14. Mock: `index.html` (22 printouts, sample data read from the live prints with prn.mjs / prn2.mjs / ext.mjs; Producer's Brief entries, the ADR and VFX details and the emails are made up).
## House style (in the mock)
Set Needs · To Do and Returns (live: they print the screen, `window.print()`) · Contact List · Clearances · Chain Of Title · Document Index · Producer's Brief · Post Calendar · Turnover Sheet · ADR List · VFX Shots · Close-Out · Wrap Cast List · Time Record · Elements List · Schedule Cast List · Scene Totals · Shotlist Sequence · Self-Tapes List · Sign-In Sheet · Fix List
## Same pieces, not drawn
Drive Log · Placement Pitch Sheet · Placement Obligations · Paperwork Index · Asset List · Delivery list per recipient, its paper pages and Final Credits page · Festival Plan · Rule Sheet · Submissions Log · Festival Plans Compared · Screening Plan · Production Timeline (Roadmap, Countdown, Week-By-Week) · Storyboard · Schedule Calendar · Lighting Plan and lighting plots · Casting: Room Schedule, Audition Form, Breakdown, Candidate List · Scouting: Blank Scout Sheet, Scout Report, Tech Scout Notes · Shot List revision print · Wrap Book's own Locations, Permits, Releases Log, Returns, Kept Items
## Keep their formats (her list)
DPRs · On-Set Paperwork · Squeeze Report · call sheets · Today's Calls · Budget & Books · Stripboard / one-liner (Schedule Summary) / Day Schedule / DOOD · Sides · lined script · camera and sound reports · NYU forms · releases and deal memos · cue sheets · credit list and crawl
## Not on either list
Decision Brief · Breakdown Sheets · Movement Plan, Driver Sheets, Map (approved Travel mock draws its own) · Press Kit · Feedback Form · Pickup Call Sheet · festival stickers · Key Frames · Wrap Book cover and contents
## Fixes that ride with it (no design question)
- HB13: the bar moves page by page; "Preparing Pages". Shared `grove-print.js` and `grove-bbprint.js:243`.
- SY14: printing waits for pages, fonts and images (`grove-print.js`, `grove-onset.js`, `grove-dpr.js`, `grove-sheets.js`, `grove-wbook.js` each call window.print on an 80 ms timer).
- HB75: "Passed" never breaks. HB76: Summary Only prints no empty second page.
- Black & White reaches every print (Rights, Delivery, Festival, Post, Producer's Brief, Decision Brief, Squeeze Report and credits pass `bw:false` today).
- Bracket placeholders ([PUBLISHER]) print blank. Statuses in capitals (RETURN BY, OWED) print in Title Case.
## Clashes to settle
1. "Black headers" (Dec 15) vs theme color on Casting and Scouting prints (Dec 8; approved Casting mock, Locations mock).
2. Shotlist Sequence, Lighting Plan, Scene Totals: her Dec 4 layouts vs the house style.
3. Prints on neither list (above).
