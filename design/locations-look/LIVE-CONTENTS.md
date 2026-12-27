# Everything on the live Locations (Shooting Locations, Scouting, Set Operations) → where it is in the mock
Read in the cloud harness on Dec 21 from the sample "Orchard Hours", a blank production, and at 390 wide, with `design/harness/locslive.mjs` (a text and control dump plus a screenshot of every page, panel, window and print; `BLANK=1`, `W=390 HH=844`) and `locdata.mjs` (the sample's records), and from `grove-scout.js`, `grove-people.js` (Shooting Locations, Set Operations) and `grove-ops.js`. Never on her live account.

Direction followed: Interface Direction recs 69 (A Location Record That Shows Its Whole Story; her "Yup this is great" on the before/after, thread 52fe03b6), 71 (Lock Shows Now And After), 72 (Fix List Sorted By The Day It's Due), the site-wide recs (2 panels dock, 3 only needed words, 4 no faded controls, 5 tables fit, 6, 7 folding sections that show one value closed, 9, 10, 11, 17, 18, 19 link mark), Spec 24's backup location (fix-6 4.5, thread c3355ec4 "yes i agree"), the Dec 20 1.8 part 2 build (People 63, 64, 65, Hub 67) and the Dec 21 Place Requirements build. Look: the approved Schedule, Squeeze, Casting, Budget, Call Sheets, Travel and People mocks.

## Shell
- Live header, stage row and the pinned tools row → the approved header and stage row; tools open from the stage name's menu (rec 1).
- Live side menu "Locations": Shooting Locations · Scouting · Set Operations → same. On a phone the side menu hides and a Page picker sits under the title (as on People and Travel).
- Live Split ▾ on every page → kept at the top right. NEW: ⌘ Keys beside it.
- Live view only: the same controls drawn disabled (faded boxes) → plain black text, no boxes (rec 4); no add, remove or lock buttons.

## Shooting Locations (list)
- Live h1 "Shooting Locations", Search…, + New location (opens Scouting's New Candidate window, People 65), Split ▾ → same row: Search, **+ New Location** (same window).
- Live table Location · Stage · Sets · Days · Address · Holding / Bathroom · Nearest hospital · Parking / Transit · Release, scrolling sideways at 1280 → **rec 69**: one grouped table, **Locked · 3**, columns Location (name, address under it) · Sets (in Courier, from the script) · Days (Day 2 · Sat, Dec 19 per line) · Paperwork (Release Signed / Sent, Permit Approved, as tags with the link mark → Clearances). No sideways scroll. Holding, bathroom, hospital and parking move into the panel's On The Call Sheet (one home: the record); the Stage column goes (every row is Locked).
- Live: only Locked places listed (People 65) → same, plus the folded **Still Being Scouted** line with "1 On Hold · 2 Dropped" (and Scouting) that opens to the places, each opening its scout report in Scouting (rec 69).
- Live helper "A location is a real place; a set is the script's slugline… Internal notes never print." → goes (rec 3).
- Live search → filters the rows; ↑ ↓ move a row cursor, Return opens, Esc closes (K43, K50); / searches (C8).
- Live blank "No locations yet. + New location" → **No Locations Locked Yet** with + New Location and Open Scouting.
- NEW (fix-6 4.5): a set's **Backup** shows under its set in the Sets column ("Backup · Pine Hill House").

## Shooting Locations (panel, live a long form)
- Live head: name (✕) → black head (as People): name typed in the head, Locked tag, address under it; ✕ closes.
- Live Name · Stage (Stage is a link to the report's stage buttons) → name in the head; **Locked ↗ Scouting** link mark (unlock happens there).
- Live "On The Call Sheet": Address, Map link, Holding, Bathroom, Nearest hospital, Miles to the hospital, Fire station, Police station, Parking, Nearest trains → **On The Call Sheet** (open): Address, Nearest Hospital, Holding, Bathroom, Crew Parking, Nearest Trains, Owner, Owner Phone, Owner Email (rec 69 order). Map Link, Miles To The Hospital, Fire Station, Police Station and Hours move to **More Details** (folded, low), since none print on the call sheet (PL30, not marked: asked).
- Live "Owner & Release": Owner, Owner phone, Owner email, Hours, Location release (link "Signed" → Clearances), Site fee + Per (Flat · A Day), Permits (links "Certificate of insurance · School Approved", "Village filming permit · Other Approved") → Owner, phone and email go to On The Call Sheet; release, permits, insurance, Site Fee + Per go to **Paperwork** (folded, closed value "Release Signed · Permit Approved"), each with the link mark to Clearances & Releases.
- Live "NYU": Permission type (Private · NYU Location Agreement · Private · Third-Party Agreement · Public · NYU-Owned · Director's Own Home) → kept in Paperwork, shown on NYU productions.
- Live "Power": Uses the location's power → **Power** fold: the tick, and the scouted power sources with the link mark → Shot List Sequencer's Lighting Plan (their home there once sent).
- Live "Availability": "Farmhouse is available every day.", rule picker (Unavailable All Day · After · Before · Only These Dates), From, To, Note, Add, the list → **Availability** fold, same controls (People's look), closed value "Every Day" or the count.
- Live "Internal notes · never printed" (textarea) → **Internal Notes** fold (last), same box; the "never printed" helper goes.
- Live "Scenes Here" (Sc 3 · FARMHOUSE – KITCHEN …), "Assign a scene here…" picker with Assign, helper "The Schedule keeps its own assignment until it accepts.", "Days (From The Schedule)" → **On The Schedule** (open, first, rec 69): each day with its date, its scenes as links to the Schedule (Courier sluglines), each set with its **Backup** under it (fix-6 4.5), Assign A Scene Here picker + Assign (the helper goes).
- NEW (rec 69, PL35 covered): **Fixes** (open fixes at this place, link mark → Fix List), **Scout Report** (scouted date, who; the place's tech scouts; link mark → Scouting), **Photos** (count and thumbnails, link mark → Scouting).
- Live: no delete on a locked place (unlock is in Scouting) → same.

## Scouting: top
- Live h1 "Scouting" with a segmented Sets to Find · Tech Scouts · Fix List → title with tabs under it (as People): **Sets To Find · Tech Scouts · Fix List**, counts beside Tech Scouts and Fix List (to do).
- Live Print (one window for every print) → **Print ▾** (as Contact List): Blank Scout Sheet, Scout Report (when one is open), Tech Scout Notes (when one is open), Fix List, then Look: Theme Color, Black & White, Use This Look For All Sheets, Clementine Films Credit, Print Or Save As PDF; preview window.
- Live + Candidate → **+ Candidate** (New Candidate window: Name Of The Place, Address, Sets It Could Play ticks, Cancel, Add).

## Scouting › Sets To Find
- Live figures 9 sets · 9 locked · 0 on hold · 0 scouting · 0 to find → same figures line (Garamond numbers, Title Case).
- Live search → Search (filters sets, places and candidates); / focuses it.
- Live groups by stage (To find, Scouting, On Hold, Locked; folding) → same groups, folding, To Find first.
- Live table Set · I/E · D/N · Scenes · Pages · Days · Candidates · Stage · Location → same columns; the set in Courier (it's the script's slugline); Stage as a tag; Location as a link to its report (locked) or the candidate count. A click on a set opens its place.
- Live blank "Sets appear here from the script's scene headings." → **No Sets Yet** with Open Script Desk · Open Scene Data · + Candidate (the helper goes, as on People's blank Cast).
- Live No Set Yet group (candidates with no script set, People 65) → same group at the bottom.

## Scouting › A Place (live "compare")
- Live ‹ Sets to Find, h1 place, + Candidate, chips "INT KITCHEN · SC 3, 4, 10 · DAY 3" → ‹ Sets To Find, title, + Candidate; set chips in Courier.
- Live columns per candidate: + Photo frame (dashed, opens the photo picker), name, stage buttons Scouting · On Hold · Locked · Dropped → same.
- Live rows: Address · Sets It Covers (with NO PORCH tag) · Choice (– 1 2 3) · Free Days 3–4 (chips Day 3 · Free / No, click cycles) · From The Crew Meet · To The Other Location (typed; on a locked place read from Travel's legs, dashed) · Scouted (date, time, who) · Owner · Owner Phone · Owner Email (locked: links "Add in Locations") · the ten groups rolled up (OK · n Problems · Not Checked) · Open Report · Lock → same rows. Choice reads **First · Second · Third** (no numbers, C1).
- NEW from the Place Requirements build (Dec 21): a **Requirements** row (Meets · Close · Misses count) when the Brief has requirements for the place.

## Scouting › Scout Report
- Live ‹ place, name (big, typed), stage buttons, Photos · N, Print, Lock (or Split ▾ when locked) → same top; locked shows the name as text and **Locked ↗ Farmhouse** (rec 71: points to the location with the link mark).
- Live set chips + Change sets (window: Sets It Could Play ticks, Cancel, Save) → same.
- Live Other areas chips + "Add an area…" → **Other Areas**, same.
- Live meta: Scouted On (date), At, Who Came, Address, Owner, Owner Phone, Owner Email → same; locked = the record's values as link marks to their Locations fields ("Add In Locations" when empty).
- Live tally (45 lines · 30 OK · 2 problems · 13 not checked) + All · Problems · Not checked → same.
- Live Requirements group (For The Whole Place / Set By Set tabs, Meets · Close · Misses), only when requirements exist → same, folded with its count; example rows in the mock.
- Live ten groups (Look & Story · Frame · Sound · Around It · Light & Weather · Power · Space & Holding · Parking & Load-In · Safety & Facilities · Paperwork), each folding with its count and problem tag; rows: line (typed), Status (OK · Problem · Not Checked), Note, Photos (+), ×; Add a line… → same, in Title Case; problem tags not in capitals.
- Live Power sources table (Power Source · Kind House Circuit / External · Set · Amps · Volts · ×, Add a power source…) and, when locked, "Send N to the Lighting Plan" → same.
- Live locked report: lines as text, Paperwork lines read Clearances (Signed · Approved · None), facts as links → same, view-only look (plain text) with link marks.
- Live Delete candidate (click twice) → **Delete Candidate** with an Undo bar (no click-twice).
- Live photos window (name, "No photos yet.", grid with ×) → **Photos** window, same.

## Lock window (live "Lock <name>")
- Live: Sets ticks · To Shooting Locations: Shooting location picker (when the sets already sit on a location), Address, Owner / contact, Holding, Bathroom, Nearest hospital, Parking, Nearest trains, Internal notes (each ticked) · To the Lighting Plan: Power sources (tick) · Other candidates (On Hold · Dropped) · "N PROBLEMS GO TO THE FIX LIST" · Cancel · Lock → **rec 71**: two columns, **Now** (what the candidate holds) and **After Locking** (what the location will hold), one row per fact (Location, Address, Owner, Holding, Bathroom, Hospital, Parking, Trains, Internal Notes, Days, Open Fixes); where the location already has a different value the row offers **Use The Scout's · Keep The Location's** (PL26). Sets ticks, power sources, other candidates and the problems count stay. Lock.

## Scouting › Tech Scouts
- Live list on the left (Orchard · Tue, Nov 24 · 7:00 AM · 9 notes · 4 fixes …) and + Tech scout → same list cards; **+ Tech Scout**.
- Live open one: Location (select of places), Date, Start, Scout report (link), Print, Delete; Who Came ticks (Name · Role) + Anyone else; notes by department (Camera, Grip, Electric, Sound, Art, Production; folding, count, FIX tag): Note · Set · Fix tick · Owner (select) · Photos + · ×, Add a note… → same, full names with roles, Title Case, Set names in Courier; Delete with Undo.
- Live blank "The walk-through with department heads at a location. + Tech scout" → **No Tech Scouts Yet** + Tech Scout (helper goes).

## Scouting › Fix List
- Live figures 16 fixes · 10 to do · 6 done → same line, counted after merging duplicates (PL37).
- Live groups To do / Done; columns Done tick · Fix · Location · From · Owner (select) · By (typed "Day 4") · × (added ones); Add a fix… → **rec 72**: grouped by the shoot day each fix is due (Day 1 · Fri, Dec 18 …, then No Day Set), Done folded at the bottom; **By** is a day picker; duplicates from several scouts merge into one row with both sources in From; owners in full with their role; ⌥← ⌥→ moves the focused fix a day (K23); Space ticks Done; ⌘Return adds a fix in that day; ⌘⌫ removes an added fix with Undo.
- Live Location select on added fixes → same; From reads "Scout Report · Sound", "Tech Scout · Electric", "Added", and opens its source.

## Set Operations
- Live h1, + New place, Split ▾, table Name · Address · Near · Notes grouped by type in capitals (CREW MEET), helper "Each day's crew meet is chosen in Call Sheets · Travel." → title, **+ New Place**, groups in Title Case (Crew Meet, Basecamp, Staging, Catering), columns Name · Address · Near · **Used On** (days, link mark → Travel / Call Sheets) · Notes; the helper goes.
- Live panel: Type (Crew Meet · Basecamp · Staging · Catering), Name, Address, Near (Neighborhood), Notes, Delete place → docked panel, same fields; Delete Place with Undo. Holding and Crew Parking stay off (People 64: they live on the location record).
- Live: + New place adds an "Unnamed" row at once → nothing joins the list until a name is typed (as People's + New Person).
- Live blank "The places that keep a shoot running: crew meet, basecamp, staging, catering. + New place" → **No Places Yet** + New Place (helper goes).
- The sample has only the Bushwick crew meet; the mock adds a Basecamp at the orchard as an example (fix-6's test production needs one).

## Prints
- Live print window (Blank scout sheet, Scout report · <name>, Tech scout notes · <place>, Fix List; ▸ Look: Theme Color, Printing in B&W, Use this look for all of this production's sheets, Clementine Films credit; Preview; Print) → Print ▾ (above) and a preview window. Prints: Blank Scout Sheet (groups with OK / Problem boxes and a writing line, power sources), Scout Report (head facts, sets, group tables), Tech Scout (department tables), Fix List (now by due day). No letter-spaced capitals or cream; Black & White respected.

## Phone (390)
- Live: side menu stays open and the tables scroll sideways in what's left (handoff "Seen, not mine") → Page picker; lists stack as cards; panels open full screen with ‹ Back; the place page shows one candidate per card; the report's rows stack.

## Not on the live screen, added from her direction
- Backup per set (fix-6 4.5) on Shooting Locations, the panel and the map's 1B (the map is Travel's mock).
- Still Being Scouted line (rec 69), Fixes / Scout Report / Photos in the panel (rec 69, PL35).
- Lock's Now | After columns (rec 71), Fix List by day with merged duplicates (rec 72, PL37).
- ⌘ Keys window with the keys below.


# Dec 27: what changed on the live pages since Dec 21, and where it is in the mock
Read in the cloud harness on the sample with a made-up linked plan (`design/harness/live70.mjs`), and from `grove-rooms.js`, `grove-scout.js`, `grove-people.js`. New source file: `rooms.js` (rooms, answers, contact sheet, example photos). The rooms, the questions and the drawn photos are examples; the sample has none.

- Live Rooms section on the report (Room, Size, Ceiling, Windows, Doors, Outlets, Missing, Open In Shot Plot) → **Rooms**, one card a room led by a wall photo; Missing in amber; "2 Not Finished" on the fold.
- Live lines the rooms answer (Ceiling, Windows & Mirrors, three sound lines, Breaker Box, Outlets Tested, Load-In Path, Stairs & Doors, Other Noise) → same words in a dashed box with the link mark; status stays the visit's; an old typed note stays under until cleared. Rooms that say the same thing share a line.
- Live circuits from the House Panel in Power, read-only; only outside power is typed → same.
- Live after Lock: the report keeps that day's answers (`rsnap`), rooms stay live → same, plus **Now …** in amber on a line that no longer matches (new, her answer Dec 27).
- Live with no plan: no Rooms, lines typed → "The Sample, No Shot Plot Plan". Live with a plan and no rooms at a place: Rooms 0 with Open In Shot Plot → same.
- Live for someone without the Sequencer: rooms, no photos, no Open In Shot Plot → "Ivy Chen · 2nd AD (No Sequencer)".
- Live Rooms row when comparing (names) → name, size and ceiling. Live Owner Email row was missing from the Dec 21 mock → added.
- Live photos: the visit's, then the rooms' with their wall → same, on the card, the report and the panel.
- Live tech scout Answer column → **Question** tick, Answer, Fix, Owner, Set, Photos; Answer shows only on a question (or where one was already typed). Notes wrap instead of being cut off.
- Live prints in the house look with the rooms' answers and the Answer column → same.
- Live Lock lists only what the rooms don't have under Power Sources → same, plus a House Circuits line.
- Helper text: HT274, HT277, HT278, HT280 gone · HT275 "Never Printed" beside Internal Notes · HT276 "Waiting on the Schedule" with Cancel · HT279 "No Sets in the Script Yet" · HT281 "No Crew in People Yet".
- Every label follows her Dec 22 title case (small words lowercase).
