# Game pass: bait-al-dumiah, 2026-12-22, the pass rows after round 2

Build: dist of 2026-12-22 18:01 UTC (code 064cf2d), iPhone, WebKit, real clock
Sources used: 3 blind players, 4 tested buyers (one starts in the second week), one outside visual judge (all AI), the game's tests. Scores and rounds: game-pass-2026-12-22.md

| Pass | Mark | Verdict | Before | Evidence | After |
|---|---|---|---|---|---|
| opening | a person, a place, one thing to do; first touch within 10 s | FAIL | Opening 5 | `studio/play/2026-12-22-18-02.md` | first touch on Lina at 25 to 33 s; Opening 5, "no hook" |
| first-30 | 0 wishes to stop; first real act inside 60 s | FAIL | 2 of 3 stopped at carrying the cylinder | `studio/play/2026-12-22-18-02-p2.md` | pouring at 37 to 45 s; 3 of 3 wished to stop, each at another place |
| self-teaching | no act needs explaining twice | FAIL | not kept apart; now 2 acts fail it | `studio/play/2026-12-22-18-11.md` | putting a held thing on another by drag is taught nowhere; Sami refuses the thread without a useful word |
| dopamine | payoff within 60 s; no dry stretch over 2 min | FAIL | Reward 4 | `studio/play/game-pass-2026-12-22.md` | Reward 6; the night's win is not seen |
| challenge | probe passes; Challenge 6, Fairness 6 | FAIL | Challenge 2, Fairness 5 | `studio/play/game-pass-2026-12-22.md` | probe passes; Challenge 5, Fairness 4 |
| bugs | 0 open S1 or S2; random walk; saves survive | FAIL | not counted before; now 4 open | `studio/play/evidence/2026-12-22-round2-players.jpg` | 7 random runs clean; 4 open bugs, 2 met by every player |
| contradictions | 0 mismatches | FAIL | 2 (Noor he and she; tea on the page); now 1 | `studio/play/2026-12-22-18-29-p2.md` | the page says paid once, the game says free and sells the canary (branch not merged) |
| safe-progress | save survives everything; purchases restore | NOT ASSESSED | saves held in 7 random runs with reloads | - | restoring a purchase on iOS not run: the paid build is not made |
| would-play | 2 of 3 pick it from the page | FAIL | 0 of 3 | `studio/play/2026-12-22-18-13.md` | 1 of 4 from the page |
| would-pay | 2 of 3 the game | FAIL | 0 of 3 | `studio/play/2026-12-22-18-22-p2.md` | 1 of 3; nothing is sold inside |
| lacks-play | one thing named by 2 of 3 becomes a bet | FAIL | 2 of 3 named thinking | `studio/play/2026-12-22-18-22-p2.md` | things that do not answer a touch: 2 of 3; more two-clue puzzles: 3 of 4 |
| lacks-buy | one thing named by 2 of 3 becomes a bet | FAIL | 2 of 3 named thinking | `studio/play/2026-12-22-18-13.md` | no word on how long it lasts: 2 of 4 |
| refund | 0 of 3 | PASS | 1 of 3 "probably" | `studio/play/2026-12-22-18-22.md` | 0 of 3; the second-week buyer would, over the canary's subscription |

## Findings by root cause
The house moves by itself: day and night change every two minutes, the view and the task change under the player (opening, first-30, challenge, bugs).
Wins are told in a line, not shown (dopamine). A panel stands where a thing could (visuals 5, seven frames "app").

## Bets (3 at most)

| Bet | Root cause | Passes it moves | Before | Expected | Kill rule |
|---|---|---|---|---|---|
| Nothing moves until the player moves it | the house moves by itself | first-30, bugs, challenge | Interface 4, Ease 4 | 6 | neither gains 2 points on the one-switch build |
| Every find is seen coming out and going home | wins are told | dopamine | Reward 6 | 7 | players still say "without my knowing how" |
| Nights built like the bear's thread, six places in two rooms | guessing wins | challenge, would-pay | Challenge 5 | 7 | a guesser wins over 1 night in 3 |
