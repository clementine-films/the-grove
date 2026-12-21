# Everything on the live People (Roster, Contact List, Info Forms) → where it is in the mock
Read in the cloud harness on Dec 21 from the sample "Orchard Hours" (and a blank production, and at 390 wide) with `design/harness/peoplive.mjs` + `peoplive2.mjs` (a text and control dump plus a screenshot of every tab, panel, window and print), and from `grove-people.js`, `grove-info.js`, `grove-clear.js`. Never her live account. Casting has its own approved mock (`design/casting-look/`) and is not redrawn here; its side-menu item stays.

Direction followed: Interface Direction recs 63 (One Person Record Everywhere), 64 (Contact List Shows Only What You May See), 65 (Info Forms Returned Answers Wait Side By Side), 2 (panels dock), 3 (only the words a user needs), 4 (no faded controls), 5 (tables fit, rows stack on a phone), 7 (long panels fold; Minor only for someone under 18), 19 (link mark), 20 (Undo instead of confirm); audit rows PL7, PL8, PL9, PL11, PL39, PL41 with her Fix marks in "Unmarked Interface, NYU And Speed Items"; memory `clementine-films` (People & Vendors fields and union lists, Dec 4), `grove-clearances-releases` (info forms, deal memo, Preferred Name, release status colors), `grove-casting-scouting`; the handoff's Dec 5 People build, Dec 8 Info Forms build and deal memo, Casting's audition form, and 1.8 People 2, 3, 22, 32. Shared look: the approved Schedule, Casting and Call Sheets mocks.

## Shell
- Live: header, stage row and the pinned tools row under it (Schedule … Wrap) → the approved header and stage row; tools open from the stage name's menu (rec 1), as on the approved mocks.
- Live side menu "People": Roster · Casting · Contact List · Info Forms → same side menu (Casting opens the approved Casting mock's page; here it says where it goes). On a phone the side menu hides, so a Page picker sits under the title (as on the approved Travel mock).
- Live Split ▾ on every page → Split ▾ kept at the top right of every page.
- NEW: ⌘ Keys at the top right (as on the approved Call Sheets).

## Roster: top of the page
- Live h1 "People" → **Roster** (the page's own name, as Casting is "Casting"), with the date and day beside it.
- Live tabs Cast · 3 / Day Players · 1 / Background · 2 (only when someone is confirmed) / Crew · 21 → the same four tabs under the title with their counts; Background still shows only when Casting has confirmed someone.
- Live search "Search name, role, character…" → Search at the top right (filters the open tab).
- Live + From People & Vendors (Cast, Day Players, Crew), Paste a list (Crew), + New person (Crew) → **+ Add ▾** with the same three, offered on the same tabs (Cast and Day Players: From People & Vendors only, since they come from the script; Background: none, it's Casting's).
- NEW figures line under the tabs (as on Casting): Cast · Booked · Minors; Crew · Booked · Deal Memos Not Signed.
- Live note "Working days come from the Schedule." → goes (rec 3); Working shows the link mark instead.
- Live note "Drag departments and people into the order they print." → goes; the ⋮⋮ grip and ⌥↑ ⌥↓ remain.

## Roster: the lists
- Cast table: grip, ID, Character, Actor, Cast type, Union, Minor, Cell, Starts from, Working, Booking → one row per person: grip, ID (large Garamond), Character (Garamond), Actor with Union under it, Type, Cell, Starts From with Driving under it, Working (dashed, link mark → Schedule), Booking tag. Minor becomes a red-outlined Minor tag beside the actor's name (only for someone under 18; nothing for adults, rec 7).
- Drag a cast row to renumber (live) → same, plus ⌥↑ ⌥↓ on the selected row.
- Day Players table: Role, Name, Union, Minor, Cell, Starts from, Working, Booking → same layout as Cast without ID.
- Background table (from Casting): Role, Name, Minor, Cell, Starts from, Working, Booking; a click opens Casting's role → same rows; the name carries the link mark and opens Casting (its home).
- Crew table: department rows (draggable), Title, Name, Union, Cell, Starts from, Drives, Booking; rows draggable within and across departments → black department bands with Garamond names and counts (drag the band, ⌥↑ ⌥↓); rows as Cast (Title in bold, Name, Union under, Cell, Starts From with Driving under, Booking).
- Live "comfortable driving" text in the Drives column → Drives · Drives, Not Comfortable · No License, in Title Case.
- Live booking tag "Confirmed" (and Casting's step while the role is still casting, as a link) → tags: Confirmed green, Offer Out amber, Passed red, Not Set outline; Casting's step shows with the link mark.
- Selected row (live: orange left edge) → amber row, docked panel on the right; the row never moves.
- Empty: "No cast yet. Cast members come from the script: tag them in Script Desk or the Schedule's Scene Data." → **No Cast Yet** with Open Script Desk · Open Scene Data · From People & Vendors. "No day players yet…" → same shape. "No crew yet. + New person · + From People & Vendors · Paste a list" → **No Crew Yet** with those three.
- Phone (live: the table scrolls sideways under a squeezed side menu) → rows stack as cards (rec 5).

## Roster: the person panel
Live: a side panel, one long column (only Sizes folds). → the docked panel with a black head; sections fold, open in order of use, and show one value when closed (rec 7). Same fields, nothing dropped:
- Head: photo or initials (click to add or change; "Remove picture" link), name, ✕ → same; the name is typed in the head; Remove Picture is in the photo's menu; under the name: Cast ID · Character · Type (or Title · Department), and the Booking and Minor tags.
- "From your People & Vendors · changes here update it there too" line → a small link-marked "People & Vendors" tag in the head (rec 3: no sentence).
- Cast: Cast ID, Character (locked "Edit in Script Desk" when a script is linked), Actor, Cast type, Preferred name, Pronouns, Union status [Not set · SAG-AFTRA Member · SAG-AFTRA Eligible · EQUITY · Non-Union], Booking [Not set · Offer out · Confirmed · Passed] (or Casting's step as a link), + Also on the crew → **Role** section with the same fields; Character is a dashed link to Script Desk when the script is linked; NEW **Credit Name** (rec 63; the Info Form's "Name as it should appear in the credits" lands here, PL7).
- Day player: Role (locked), Name → same in Role.
- Crew: Name, Department · Title rows (department from the list, title typed, ✕ per extra role), + another role, Union [Not set · Non-Union · IATSE · Teamsters · DGA], Booking → same in Role.
- Paperwork · Deal memo · Signed · Dec 9 · Open (crew, opens Clearances) → **Paperwork** fact: Deal Memo tag (red Not Sent, yellow Sent, green Signed) with its date, link mark to its home (Production Book on an NYU production, PL11; Releases otherwise).
- Contact · Production staff only: Cell, Email, Agent / manager (cast, day players), Emergency contact name, Relation, Emergency contact cell → **Contact** section, same fields; the "Production Staff Only" badge goes (rec 64): someone who can't see contact info doesn't get the section at all.
- NYU: NYU affiliation [NYU Student · NYU Alumnus · Non-NYU], NYU safety training [Completed · Incomplete · Non-NYU] (NYU productions) → **NYU** section, same.
- Minor: Under 18 [No · Yes]; when Yes: Age, Parent / guardian, Guardian cell, On set with them → **Under 18** is a switch in Role; the **Minor** section shows only when it's on (rec 7, PL39).
- Travel: Starts from (Neighborhood | Address; the address is private), "The usual start point. A day can differ in Travel.", Driving [Not set · No license · Has a license · comfortable driving · Has a license · not comfortable driving] → **Travel** section, same; the sentence goes; Address shows as Private to people without contact access.
- Notes (dietary, allergies) → **Notes** section with Notes and Special Skills.
- Availability (cast, day players): "X is available every day." or the list; add Unavailable all day / after / before / Only available these dates, time or dates, note, Add; Remove → **Availability** section, same controls.
- Special skills (cast, day players) → in Notes.
- Sizes ▸ Height, Weight, Shirt, Jacket, Pants, Dress, Shoe, Hat (cast, day players) → **Sizes**, folded, its summary as the closed value.
- On this production · Working: Days … (from the Schedule) → **On This Production**: each working day as a line (link mark → Schedule); crew: their days, minus days marked off in Call Sheets (PL8).
- NEW **Casting** section, folded (cast, day players; rec 63): the round they were confirmed in, choice, offer terms, link to Casting.
- Remove from this production (crew) → same button at the foot; Undo bar, no confirm (rec 20).
- + New person (live: saves an empty row at once, PL9) → opens the panel with the name box ready; the row joins the list once a name is typed.

## Roster: windows
- Add from People & Vendors: "Tick who to add and pick the character they play." / "…their role." / "Tick everyone to add to the crew.", list of directory people with a character or role picker, Cancel, Add; empty: "Everyone in your People & Vendors is already on this production, or it's empty." → same window: one row per directory person, each with its own Character or Role pick (a character already taken can't be picked twice, PL3), Cancel / Add. The directory people drawn are examples.
- Paste a list: "One person per line: name, then title. Department is optional after a second comma." e.g. Jo Kim, Gaffer, ELECTRIC; Cancel, Add → same window; the example sits in the box as its placeholder; a live preview shows who will be added.

## Contact List
- Live h1 "Contact List", "Production staff only" badge, Printing in B&W, Clementine Films credit, Print or save as PDF → title **Contact List**; **Print ▾** with Black & White, Clementine Films Credit and Print Or Save As PDF (as on the approved Call Sheets); the badge goes (rec 64).
- Table Role · Name · Cell · Email, groups CAST (1 · JUNE …), DAY PLAYERS, PRODUCTION … TRANSPORTATION, OTHER → same columns; groups as white rows with a black rule above and a Garamond name in Title Case (Cast, Day Players, Background, Production…); **Background added** (PL41); an empty OTHER group isn't shown.
- Viewer without contact access: "You can see names and roles. Phone numbers and emails are for production staff." + empty columns → those columns aren't there (rec 64), no sentence.
- A name → opens the same person panel, docked (rec 63).
- Print (live: "CONTACT LIST · CONFIDENTIAL" header, slate column heads, cream department rows) → print preview in the house style: title, Contact List, plain Title Case department rows (rec 64); Black & White and the credit change it live.
- Empty: "No one with a name yet. Add people in Roster." → **No One Yet** with Open Roster.

## Info Forms
- Live: h1 "Info Forms", Cast · Crew · Audition, Questions · Sent & Returned (Cast, Crew), Sizes switch (Audition), Preview, Download PDF → title **Info Forms**; tabs Cast · Crew · Audition under it; **Questions | Sent & Returned** switch at the top right (view switch always top right); Preview, Download Blank PDF; Sizes switch on Audition.
- Questions: sections as folding groups with "7" or "7 of 8" (Contact, Emergency contact, Representation and union, Minors, Wardrobe, Hair and makeup, Skills, Logistics, Credits and promo, Signature; Crew: Contact, Emergency contact, Background, Gear and certifications, Logistics; Audition: Contact, Representation and union, Availability and skills, Minors), table Include · Question · Answer [Short text · Long text · Phone · Email · Date · Yes/No · Choose one · Choose any · Signature · Section note · Agreement terms · Page break] · Options (choose one / any) · Required · ×; "Add a question…" per section; "+ Section" → the same, sections as white group rows with a black rule above and a Garamond name.
- Look: Theme color (picker + code), Clementine Films in the corner → **Look ▾** at the top right (rec 65 takes it off the main page).
- Sent & Returned: counts (4 cast · 2 returned · 1 sent · 1 not sent), groups Cast / Day Players (crew: by department), Name · As · Sent · Status [Not sent · Sent · Returned] · Review N answers / Answers · PDF · Upload filled PDF → figures line; **one list sorted by status** (rec 65) with the group as a column; Name with the link mark (opens the person); Status as the colored tag (red / yellow / green) with its pick; the same three actions.
- Review (live: a window: Goes to · Answer · Now with ticks, Leave as is, Accept ticked, Other answers) → **docked panel, side by side** (rec 65): each changed field with what they sent and what the Roster holds now, **Use This | Keep** per field, **Use All** (⌘Return), Save; Other Answers folds below.
- Upload filled PDF → in the mock, Upload on a Sent person fills in a returned form with three answers waiting (a stand-in for reading a real PDF).
- Empty: "Cast appear here once they are named." / "Crew appear here once they are added to the Roster." → **No Cast Named Yet** / **No Crew Yet** with Open Roster.

## Keys (Mac)
Live: Esc closes windows. Mock: Esc closes the panel or window · ↑ ↓ move between people with the panel open · ⌥↑ ⌥↓ reorder the selected cast member, crew member or department · Return opens the selected row · ⌘Return uses all answers in a review · ⌘Z undo.

## States drawn ("See This Mock As")
The Sample · Leo Marsh · 1st AD (View Only: values as plain text, no field boxes, rec 4) · Ada Quinn · Production Designer (Names And Roles Only: no Contact section, no Cell / Email columns) · A Blank Production · and every page at 390 wide.

## Asked, not decided here
- + Add ▾ folding the three add buttons into one menu.
- Info Forms › Look as a menu at the top right (rec 65 says "leaves the main page for Setup"; People has no Setup page).
- From People & Vendors still lets a character that already has an actor be recast from the directory (live does); only picking one character twice in the same window is blocked (PL3).

**Updated Dec 21 (3:50 AM, her answer to the P39 check):** the Minor section and the Minors questions follow the P39 build: Date Of Birth, Relationship and Guardian Email beside Parent / Guardian and Guardian Cell (contact fields, hidden from people who can't see contact info); NYU ID sits in the NYU section; the Info Form asks Date Of Birth, guardian name, Relationship To You, guardian phone and guardian email as separate questions. The layout (Minor shows only when Under 18 is on) is the mock's.
