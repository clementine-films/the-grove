# 2A · Schedule and Squeeze check, item by item (Dec 27, 2026). APPROVED by Arsh Dhillon (Dec 27, 4:45 AM, "approved").
Schedule against fix-3, The Squeeze against fix-5 section 15. "In the Mock" = drawn and working here. "Built Later" = no drawing needed, or not in this mock.

## Her answers in this chat
- Drawn: DOOD, Suggestions, Elements, Versions and History, the Brief's Scenes tab and side panel. Setup (SH22) is built straight from fix-3.
- Twin scenes: takes run once per character, plus one makeup and wardrobe change (starts at 30 min, set in Setup), typed over in Shoot Time.

## Schedule
| Item | State |
|---|---|
| Twin scene mark and extra time | In the Mock (See This Mock As › Twin Scene). Before setups are typed only the change is added |
| Light on a phone (rec 44, Bold 9) | In the Mock, screenshots sent |
| Move button in Light | Changed by a later decision: Reorder, Move Crew Call, Insert Hold, Split Scene |
| Amber light switch | Changed by a later decision: amber only on the clicked scene |
| GS43 strip waiting on the Sequencer | In the Mock. The new day shows only on the Board (and Rules & Validation); the DOOD, Elements and the cast panel keep the old day |
| GS45 Strip Colors on a phone | In the Mock. The grid stays, colors open from the bottom |
| rec 47 DOOD, SH23 | In the Mock. One row per actor, with the standard totals. Travel and Holiday stay 0 in the sample |
| rec 48 Suggestions, SH7 | In the Mock. A move that breaks a rule is never offered. Trades, day order and back under 12 hours are additions |
| rec 49 Versions and History | In the Mock. Automatic copies not raising the printed version number: Built Later |
| rec 51 Elements | In the Mock |
| rec 53 Script Desk fields | In the Mock (Linked to Script Desk). Opening at the exact line: Built Later |
| SH13, SH24 Strip Colors | Built Later (label quotes; the default saved to the account) |
| SH20, SH21 panels dock and close on leaving | In the Mock |
| SH22 Setup | Built Later, straight from fix-3 |
| SH2, SH3, SH4, SH5, SH8 to SH11, SH14, SH15, SH25 | Built Later (logic) |
| Section 8 Sequencer, section 9 script page prints | Built Later, not this mock's screens |
| Section 10 keys | Arrows, Return, Esc, ⌥↑ ⌥↓, ⌘↑ ⌘↓, B, ⌘Z are in the mock. The rest: Built Later. K70 stays her question |
| HT219 | The "contact" sentence question is gone: phone and email live in People |
| Calendar, Day Schedule, Schedule Summary, Scene Data, Rules & Validation, Print & Reports, Layouts | Not drawn |

## The Squeeze
| Item | State |
|---|---|
| rec 38, HB52: every input on Decide, the other tabs for reading | In the Mock |
| HB53 Serves marked in amber with what waits | In the Mock |
| HB54 importance suggested before Serves is filled | In the Mock |
| HB55 "suggested because" goes once another value is picked | In the Mock |
| HB56 weight meanings on hover, scenes fold by weight, closed | In the Mock. The second list of scene chips is gone |
| Free Contingency, Left After Risks (BD31) | In the Mock, was drawn the old way |
| HB15, HB75, HB76, HB80, HB82 | Already live |
| HB73 | Dropped earlier |
| Decided, Not Applied (her yes, Dec 27) | In the Mock. NEW for the build: a decision stays in Today until it is applied in Scenarios or marked as done. Status and the Estimate wait for that too. An option with nothing to carry out (Go Ahead Without It) gets no mark |
| Scenarios, Decision Log, The Squeeze Report, Decision Brief | Not in this mock |

## Drawn the old way, now as the live site has it
Strip colors and banner colors · Featured Extras (was Day Players) · category names, order and colors · the day's Date opens the Calendar · banner length in hours and minutes · the scene panel's Script tab, Setting and Key Requirements, Questions, Suggested from the Script · small words in titles · Free Contingency.

## Found while testing, for the builds (ledger rows GS61 to GS65)
- Typing in a field and then clicking another control: the redraw could swallow that click. Fixed in both mocks; the builds must redraw after the click lands.
- Light no longer offers a fix on a day that is already shot.
- Live, Reopen on a decision leaves the Brief's notes and any applied changes in place.
- Live, Producer's Brief at 1440 with the panel open: "open item ›" runs past the end of its row.
- Script Desk already draws strips in The Grove's Strip Colors. No read of The Grove's shoot days was found in Shot Plot, so a waiting move does not reach it.

## Tests
`test.mjs`, `test-2a.mjs` (here), `test.mjs`, `test-brief.mjs` (squeeze-look): 1440, 1280 and 390, sample, blank and view-only, every control twice. Not tested: Safari, a real iPhone, prints, drag on a touch screen.
