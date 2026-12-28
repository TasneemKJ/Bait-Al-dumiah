# How much game there is, and what gets harder (study, 28 December 2026)

Read from the saved code (`60c9753`) and the timed play logs. Nothing in the game was changed. Times are an AI player's and stop at its action limit:
a person's time is NOT ASSESSED.

## What there is
| Kind | Count | Where |
|---|---|---|
| Stories | 3, of 3 + 4 + 4 steps | `src/content.js` STORY_CHAPTERS |
| Story questions made to need two signs | 3: the thread, the tune, the guest's cup | STORY_SIGNS |
| Story steps that carry or fetch | the other 8 | STORY_CHAPTERS |
| Hand tasks | 3: tea, sewing, chimes | ACTIVITIES |
| Night thefts | 8 things, 12 hiding places, one a night | MISCHIEF_ITEMS, MISCHIEF_SPOTS |
| Keepsakes to place | 6 | CATALOG |
| Mendings of the closed door | 5, for 285 buttons in all | DOOR_STEPS |
| The visitor's gifts | 8, one a night, 12 buttons each | VISITOR_GIFTS |
| Whispers, milestones | 6 and 13 | SECRETS, MILESTONES |
| Week's small events | the fifth and the seventh visit, by real calendar days | `src/sim-arc.js` |

Sold inside today's app: the closed door with its gifts, and the canary (`src/access.js`). The rest is open.

## Time
- On 24 December whole sessions of 8.5, 9.6 and 10.7 minutes (logs 02-42, 01-45, 01-45-p3) each held two finished stories and more. (Corrected after a second reader:
  the first text gave these as the time of two stories.)
- Added the same afternoon: buyer 3 on `60c9753` finished all THREE stories on the game's first day, about 9.7 minutes after opening (log 2026-12-28-12-47-p3,
  screens 083 to 086, 565 to 590 s). A person is slower; how much is NOT ASSESSED. The door and the gifts have not been played to the end, so the page's
  [LENGTH] still cannot be filled.
- After the stories, what is new comes mostly one night at a time (a gift, a theft). Rule G10 does not let waiting count as length.

## What gets harder
- Tea, sewing and chimes DO have four levels. Sewing goes leaf, diamond, jasmine, heart; tea goes from two cups to three at the third level.
- They open after 2, 5 and 9 rewarded turns, with at most 2 rewarded turns a day (ACTIVITY_THRESHOLDS, ACTIVITY_DAILY_CAP). So the last shape comes on the
  fifth game day at the earliest, and it comes by counting turns, not by doing them well.
- Tea's tolerance stays the same at every level (`src/sim-tea.js` TEA_TOLERANCE .07).
- Nights change once: the first is taught, every later one uses the same two signs (`scopeFor`: first, then signs). They do not get harder after the second.
- So "nothing to get better at" is what a player meets in a first evening. Part of the answer is already built and hidden behind days.

## What follows (told, not built)
1. Cheapest: let a good result, not the day, open the next shape, so a first evening meets the harder ones.
2. The night is the one system that can give new riddles without new rooms: 8 things and 12 places exist, and only its signs would have to grow.
3. A full play to the end must be timed before any length is promised.

## Beside similar paid games (rule G12), read on 28 December 2026
Prices: Apple's own public search, US store, the same afternoon. Hours: completion-time sites (players' own reports), main story only. Names are left out (L6).

| Similar game | Price today | Stars, ratings | Main story |
|---|---|---|---|
| A. hand-drawn small puzzles about loneliness, 2025 on iPhone | $4.99 | 4.86, 94 | about 1 h 50 (one site) |
| B. a hotel of guests, one puzzle room each | $0.99 | 4.77, 1,568 | 2 h |
| C. a family tree of puzzle rooms | $0.99 | 4.81, 1,125 | 4 h |
| D. an island, ten chapters of puzzles | $2.99 | 4.76, 1,785 | 4 h |
| E. a patient's rooms, day after day | $0.99 | 4.64, 1,591 | 2 h |
| F. stations of one life, 2023 | $0.99 | 4.93, 4,515 | 2 h |

- The middle is 2 hours. Bait's three stories took an AI player under 10 minutes; a person's time is NOT ASSESSED, but no reading of it reaches 2 hours. **By G12 it is not ready to sell at any price on this list.**
- At $0.99 stand well-rated games with 2 to 4 hours. So $2.99 has to be earned by more play, not by the look alone. Game A is the hope: short, small, and dear, on its look and its puzzles.
- NOT ASSESSED: whether the $0.99 prices are a holiday sale; how many of these were sold; B to F come from one studio with a known name, so their ratings are not what a new name gets.
- What each of them sells is one thing only: a chain of riddles, each new. None of them sells waiting, care or decorating.
