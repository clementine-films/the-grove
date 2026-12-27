# Production & Set Needs: everything on the live screen, and where it is in the mock

Read from the live code in the cloud harness on the sample (Dec 27, 2026, `design/harness/needslive.mjs`): full, blank and view only at 1440, and at 390. Live → mock. NEW marks what the live screen doesn't have. Unless a line says otherwise it is in the mock and works.

## Every page
- Live tabs across the top: Needs, By Day, To Do, Returns, Gear → **side menu**, same five names (as the approved Budget and Casting mocks). On a phone, a **Page** picker. To Do carries a count of what's overdue or due today (NEW).
- Live Split ▾ → same. NEW: ⌘ Keys, as on the other approved mocks (not shown on a phone, which has no keyboard).
- Live Undo bar → same, plus the ↶ in the header.
- View only: no money, no + Need, no add rows, plain values, no buttons. A department lead: only their department, no money, may edit it. Not an NYU production: no School Gear, no Drop-In, no rental agreement.

## Needs
- Live title and + Need → same; the repeated Add buttons go. Live search → same, with / to reach it.
- Live stats line (needs, still to get, estimate, problems) → the counts sit on the tabs **All · Still to Get · Problems**; **Estimate** and **Waiting in Incoming** (link) stay on their own line.
- NEW **Over Budget** tab (BD63): needs grouped by budget account, each with its department, what the needs add up to, what the locked version allows, and how far over.
- Live "From the breakdown · 3 to review", Add all, Add, Ignore → **From the Breakdown**, folded, same buttons. Ignored ones now go to **Ignored** with Restore (NEW, live drops them).
- Live "Needs review" (no longer on the plan) with Remove and Keep → **Needs Review**, first, same buttons, with the plan's name linked to Shot Plot.
- Live department groups with a red count and a Lead picker → same groups, "2 Problems · 1 to Get" in words, same Lead picker. Problems open first, then still to get, then the rest folded. The order is worked out when the page opens, never while working.
- Live row: item, source, days and scenes, owner, quantity, estimate, step, tags → Item with source and vendor, Needed, Owner in full, **Quantity × Each = Total**, one status word. Problems are red words under the item.
- Live tags OVERDUE, KEEPING, unpriced, no owner, certificate → Late for Day N, Keeping N, Unpriced, No Owner, Certificate Not Sent (link). A certificate or an agreement is a link, not counted as a problem.
- NEW: a **Done** line folds what's kept, returned, given back or cut at the foot of each department. Live strikes cut needs in place.
- Live "Add a need…" box per department → same.
- NEW: **Gear** group with every gear need, each opening on Gear with the link mark (BD67).
- NEW: **Ignored** (changes and suggestions) with Restore.
- Live blank: empty tables → None Yet lines and the add boxes.

## The need panel
- Live head → black head: name typed there, department and owner, status, problems.
- Live step track, 5 steps for each source → same words, Title Case; a meal's last step reads Served (NEW). A cut need has no track, only Restore.
- Live Source, Qty, Department, Owner, Scenes, Days, Holds (lbs), and the day and scene link → **What and When**.
- Live Cost / Estimate → **Money**: Each and Estimate (typing one works out the other), Account (with department), Paid (link to Expenses), Paid By, Refund Expected, Refund In, Cost.
- Live Add to Expenses, Add to Vendor Payments, the ledger link → same, in Money. NEW: Waiting in Incoming link and Send to Budget.
- Live Getting It: From (vendor list), Brings It to Set, Book / Order / Ask By, Pick Up → same.
- Live Returning It: Return By, Who Returns, Keeping, Lost or Damaged; Replacement Value (live in Getting It) → **Returning It**, together.
- Live requirements from the Brief → **Requirements**: Meets, Close, Misses.
- Live certificate line → **Paperwork**, with NEW Equipment Rental Agreement (CR47), linked to the Production Book.
- Live Notes → **Notes and Photo** (NEW: the photo).
- Live differences (quantity changed in the script or on Equipment): Update, Ignore, Keep, Remove → same, on the row and at the top of the panel. NEW: $ Owed / Overpaid after a rental is paid, with Add Payment and Ignore; 3 More Called on catering.
- Live Cut, Restore, Duplicate, Delete, "Cut It / Keep It" → same, with Undo in place of the question.
- Live sections all forced open → open by what's next, one value when closed, remembered.

## By Day
- Live day buttons → day cards with the date and "0 of 17 Ready". Live by department, scene, person → same. Ready ticks → same; an earlier step asks to move first. "Last day on set" → **Goes Back After Day N**, with From, Return By, Who Returns It.
- Live print window → same (For, Days, Photos NEW, Black & White, Clementine Films Credit), and the approved Set Needs print, drawn by the live site's own print code.
- Live "No shoot days yet.", "Nothing needed this day." → same words, Title Case.

## To Do
- Live overdue and today counts → Overdue, Today, Before Wrap, After Wrap. Live by person, by date → same. Live step button → **Mark Ordered**, and so on. A finished errand stays in place until you leave. School Gear checkout and return → same. Print → same.

## Returns
- Live Still out, Done, All → same tabs. Live refund figures → Refunds to Come, Refunds In, Cost After Returns. Groups Buy and Return, Rentals, Borrowed, School Gear, Drop-In → same. Returned tick, Refund In → same; a refund with no Paid By asks which card. Print → same.

## Gear
- Live groups on one long page: To Source, Ignored, sourced, School Gear, Drop-In → three tabs: **Gear · School Gear · Drop-In**.
- Live "To Source" and Still Short → **Short**; the rest is **Covered**. One line an item: Needed, Covered, Short, Covered By, status (rec 75). Live Source, Ignore, Restore, Match (Match by Name, Not School Gear, the list) → same; Match is in the panel.
- Live weight and what the vehicles hold → same, on the figures line.
- School Gear: Import picksheet and its review, sheets with dates and ✕, Out, Back, who picks up and returns, search, items by NYU's headings, kit contents typed and added → same.
- Drop-In: item, for, out, back, Renew, Returned, ✕ → same.
- Live Equipment button → **Equipment** with the link mark.

## Equipment (the Shot List Sequencer's page)
- Live Send Lighting Plan To Equipment, + Item, item, department, quantity, day ticks, Confirmed, Covered, Notes, ✕ → same; + Item is an add box at the foot of each department. Notes sit under the item so the name keeps its width. NEW: Covered By says who covers it, with the link mark, and Short is its own column.

## Budget › Incoming, the Set Needs group
- Live Accept, Deny, Accept all, account picker, Was → Now → same, matching the approved Budget mock, with Grand Total and Review. Only the Set Needs group is drawn here; the other tools' groups are in the Budget mock.

## Keys
- Live: Return adds from an add box. NEW, all in ⌘ Keys: ↑ ↓, Return, Esc, /, G then N D T R G, Space, ⌥↑ ⌥↓, ⇧⌘D, ⌘Return, ⌥⌘Return, ⌘Delete, ⌘Z. No number keys, no Home or End.
