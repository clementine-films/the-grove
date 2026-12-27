# Mock 4 checked against its prompt, fix-5 and the ledger (Dec 27)
**Approved by Arsh Dhillon, Dec 27, 2:07 PM: "Approved".** The four faults below are GS73 (item 1), GS74 (2), GS75 (3) and GS76 (4).
| Item | Mark |
|---|---|
| 1. One header and stage row, stage menus, Settings in the production menu (rec 1, HB18, HB20, HB22, P29) | In The Mock |
| 2. Since You Were Here, light; Esc lands on the Hub (rec 30, Bold 7, P6) | In The Mock |
| 3. Changes panel (rec 27). HB28, the @ mentions, is already live (Dec 25) | In The Mock |
| 4. Jump To's look and lists (rec 25, K1, K86) | In The Mock |
| 5. Day cards' links (HB7), mini stripboard (rec 32, HB17), Post lanes on a phone (rec 33) | In The Mock |
| 6. The Script Calls For (HB9): from the breakdown and Clearances, both in The Grove | In The Mock |
| 6. The draft's date (HB9): drawn; Script Desk sends no draft date | Built Later, Script Desk |
| 7. Blank band (rec 28), phone folds (rec 41), Shared With You (rec 39, HB14) | In The Mock |
| 8. Today a third in, black flags, Late (rec 36, HB23) | In The Mock |
| 9. Room for The Road To Screen (`#roadslot`) | In The Mock; the chart is Built Later (mock 6) |
| Rec 22, saving in one place | In The Mock (header) |
| Rec 23, 44 px on a phone | In The Mock for the main controls; text links inside the band are 36 px |
| HB1 to HB6, HB8, HB10 to HB12's logic, HB15, HB16, K7 to K9, K22, K23 | Already solved, live |
| Rec 34 (dates in Settings), rec 26 | Settled Dec 21: Settings links; the strip is left out |
| Recs 29 (cards), 35, 37, 40, 42, HB13 | Not in this mock |

## Her answers (Dec 27)
Badges on Wrap and Budget & Books count only her decisions · Development's figures are one line · Late holds only things to finish · the name goes to the Hub, ▾ is the menu · stage pages put the title on the page, the Hub keeps its band · teammates' changes clear when the panel opens, For You stays until opened · day cards fold by week over 10 days · active lanes open.

## Changed by a later decision, or would clash
- fix-5 7.1 says the stage row is pinned under the header; on a phone it scrolls away (rec 1). Both drawn.
- fix-5 2.4 and the live card's paperwork line: drawn as tags with the same words.
- rec 36's Late group and a tick: dates from other tools can't be ticked here; they open their tool (one home).

## Found on the live site
1. **Picture lock changes with what was opened first.** Fresh on the Hub or the Post page: Feb 25 on the sample; after any tool has opened: Mar 1, as on the Timeline. `plan()` in grove-post.js counts from `wrapIso()` and the calendar's holidays, which read the open tool's production, and none is open on the Hub. Read both from the handle. Home: Stage B (11), Post.
2. **A split scene counts twice on Development.** A scene in two parts is two records; Scenes and each character's count add both. Count by the number without " pt N". Home: Stage B, fix-8, Hub and Producer Hat.
3. **The same date twice on the Timeline.** Casting sends Auditions and Callbacks as a typed date and as a session; Final screening comes from the Schedule's Calendar and from Post Schedule, on two different dates on the sample (Apr 4, May 14). The mock shows the owning tool's. Home: this screen's Stage C build.
4. **Wrap's badge counts unfinished work** (55 on the sample). Her Dec 9 rule and today's answer: only what waits on her decision. Budget & Books: incoming changes stay, receipts missing go. Home: this screen's Stage C build.

## Shot Plot and Script Desk
- Neither links to a Hub or stage address, so the new header breaks no link. Shot Plot reads the open production through `GroveShell.handle()`: keep it.
- ⌘K is named Go To in Script Desk and Jump To here. Status words there read "Not started"; here Title Case.

## Tested
`test.mjs`, every control clicked, clicked again in place, then from a fresh page, for the sample, a view-only person and a blank production, plus the team, a 24-day shoot, menus, panels and keys: 1440, 1280 and 390 wide.
**Not tested:** Safari, a real iPhone, a real Mac trackpad, more than one person at once. The team's news, the Pencilled dates, the draft and its date, the clearances and the shared documents are examples.
The approved pictures new-A-after.png and new-A-light-after.png are not in the audit doc or the repo; fix-5's text (10.1, 11.3) and the doc's Bold 7 entry were followed. r1-after.png was opened and followed.
