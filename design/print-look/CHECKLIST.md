# 4.15 Prints And House Style: checklist (Dec 21, 2026)
Spec: Master Findings P30 ("Fix on all"), rec 21, her Dec 15 answers (HANDOFF "House print style"), HB13, HB75, HB76, SY14. Mock: `index.html` (25 printouts, sample data read from the live prints with prn.mjs / prn2.mjs / ext.mjs; Producer's Brief entries, the ADR, VFX, festival, screening, delivery and pitch details and the emails are made up).
## What is shared (her answer, Dec 21, 3:47 PM)
Only the fonts, the text styles, the Rule header (large title on white, one black line under it) and the footer. Black by default; an applied theme color takes over everywhere. No shared layout.
## Own layout (17, in the mock: `docs.js`)
Set Needs · To Do · Returns · Contact List · Post Calendar · Turnover Sheet · Close-Out · Chain Of Title · Producer's Brief · ~~Placement Pitch Sheet~~ (no print, Dec 21) · ~~Festival Plan · Screening Plan · Delivery Requirements (was Delivery List)~~ (live Dec 22) · ADR List · VFX Shots · Time Record · Elements List
## Plain list with the band and footer
Clearances · Document Index · Schedule Cast List · Wrap Cast List · Drive Log · Placement Obligations · Paperwork Index · Asset List · Rule Sheet · Submissions Log · Festival Plans Compared · Wrap Book's own Locations, Permits, Releases Log, Returns, Kept Items
## Band and footer only, layout stays
Decision Brief · Key Frames · Wrap Book contents · Casting and Scouting prints · Storyboard · Schedule Calendar · Shot List revision print (moved here from the plain lists by Arsh Dhillon, Dec 22, 3:53 AM: the table and its revision marks stay)
**Built Dec 23:** the Clearances Log and the Casting prints (no Self-Tapes; Background is the one Skins sheet), placeholders included.
**Built Dec 22:** every plain list above except Clearances, Schedule and Wrap Cast Lists, Time Record and Releases Log (held); every print in "Band and footer only" except Casting (held); the riding fixes, except placeholders on the held Clearances log.
## Own layout, idea not agreed yet
PARKED Dec 22, 8:34 AM ("Scrap the print for production timeline. Save it for later."): leave it alone until she reopens it; see HANDOFF.md. History: Production Timeline (Dec 22, 3:51 AM: "It was a mistake for this to be tagged as the layout is ok. It’s not at all."). Agreed Dec 22, 3:57 AM: the whole film on one page, for the director and the team and sometimes a funder or the program; plus a polished upright page for grant applications. Both mocked in design/print-group6 (Layout menu), waiting for her yes. Page 1 (prep to the shoot) redrawn Dec 22 as ONE structure every film fills in: bars for work that takes weeks, dates listed beside them, empty rows do not print. Separate milestone sets for 1st Year Spring Narrative (her cadence in grove-slate.js), 2nd Year Film (SHORT Guide, Table 2.1) and a feature (Production Handbook, ch. 6); never one NYU set. ONE FIXED ORDER ON EVERY FILM (5:27 AM: "We all follow the same order. It’s a film ... Dates don’t dictate the order of what happens"): Development = Script, Rights, Preliminary Schedule, Preliminary Budget, Financing; Pre-Production = Schedule, Budget, Crew, Cast, Locations, Insurance and Paperwork, Storyboards and Shot List, Sets Props and Wardrobe, Equipment, Final Preparation. Dates never move a row. No preset dates. Page 2 (shoot to screenings) and the grant page follow once she agrees. Open: permits count business or calendar days?
## Keep their formats (her list)
DPRs · On-Set Paperwork · Squeeze Report · call sheets · Today's Calls · Budget & Books · Stripboard / one-liner (Schedule Summary) / Day Schedule / DOOD · Sides · lined script · camera and sound reports · NYU forms · releases and deal memos · cue sheets · credit list and crawl
Also as they are (her answers): Shotlist Sequence · Lighting Plan · Scene Totals · Breakdown Sheets · Press Kit · Feedback Form · Pickup Call Sheet · festival stickers · Wrap Book cover · Travel prints (approved Travel mock)
## Fixes that ride with it (no design question)
- HB13: the bar moves page by page; "Preparing Pages". Shared `grove-print.js` and `grove-bbprint.js:243`.
- Speed: no `filter:grayscale` on printed pages (it makes B&W 12 to 31 times slower); the progress card stays until the print window opens.
- SY14: printing waits for pages, fonts and images (`grove-print.js`, `grove-onset.js`, `grove-dpr.js`, `grove-sheets.js`, `grove-wbook.js` each call window.print on an 80 ms timer).
- HB75: "Passed" never breaks. HB76: Summary Only prints no empty second page.
- Black & White reaches every print (Rights, Delivery, Festival, Post, Producer's Brief, Decision Brief, Squeeze Report and credits pass `bw:false` today).
- Bracket placeholders ([PUBLISHER]) print blank. Statuses in capitals (RETURN BY, OWED) print in Title Case.
## Data the new layouts need that the live tools may not hold (check at the build)
Returns: signature line only. VFX Shots: a frame per shot. ADR List: one row per line with its reason. Turnover Sheet and Close-Out: sign lines. Delivery List and Festival Plan: read what the tools hold.
- Spring Narrative has NO crew asks (Dec 22, 5:31 AM): crew is decided all at once in January. In the build, also take "Final crew asks sent" (Jan 8) out of the starting dates in grove-slate.js seed().

**Dec 22, Group 5 live:** ADR List, Elements List, both cast lists' groups and the Releases Log's agreements are done. VFX Shots and Time Record have no print.
