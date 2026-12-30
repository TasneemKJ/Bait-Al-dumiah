# An empty house and Lina: the rough kitchen (30 December 2026)
Owner, 30 December: "When the game starts, the house is empty and only lina is there, we tell the player that lina loves making tea and we need to buy oven, teapot, and tea set / The player should have some coins and later
coins are gained from puzzles and taking care of dolls / ... other 2 dolls later ... the other room should be unlocked later and player furnishes them / ... interact with all objects and characters / ... customize furniture / /better".
Then "Yes" to: a rough kitchen **in a test copy only**, and three simulated players. Nothing in `src/`; the full version is asked again (it changes locked STORY, WORLD and OBJECTS).

## In one line
A bare kitchen, a cold wall and Lina: the stove you buy warms the wall wherever you push it, and the wall gives back what was painted under it.

## The question
Does a new player want the tea, and then the next room, enough to act for it unasked? The riskiest part: a shop in the first minute can feel like a list of errands.

## /better
1. A pro makes the player want the tea before a shop, and tests the first ten minutes before a catalogue.
2. Raw material: the decorating buyers' words of 29 December ("a card keeps sending me to the next thing"); our own room pictures; real floors and stoves below.
3. Methods: a rough version laid over the game in memory; a script with a real finger; a count of coins in and out; a sweep of everything visible for an answer to a touch.
4. Shown right by: three new players who are not told the goal and say it back in their own words.

Studied: how decorating games are complained of, a German toy stove of pressed enamelled steel (1930s, a museum's record), the last cement-tile workshop of Nablus (750 stencils; leaf carpet, baklava carpet, the rose), marks that heat and soot leave on walls, and our own kitchen at phone size.
What was taken: no daily limit and no waiting for coins (what players of such games complain of most); a stove in one enamel colour that can be glazed again; the tile signs (leaf, baklava diamond, eight-point star); a warm wall that shows
something is a liberty, real ghost marks are soot; the camera looks almost level, so signs stand on the wall panels and never on the floor.

## Two shops, put to the outside judge before code (Gemini, https://gemini.google.com/app/f82528d1e7b8b581)
A: a pedlar's box at the front of the floor with the things in miniature, a price on each, a dish of coins. B: a list on the wall, a crate that is opened. It chose A: "instantly legible, tactile"; B "adds tedious animation friction".
Its attacks: an empty box as a first picture; "the 12-coin math wall" before the tea; "zero agency"; the first puzzle (marks of plates and floor tiles) "a generic escape-room trope". Its wish: use what was just bought.
**What that changed:** the puzzle is now the stove itself. Lit, it warms the wall behind it and an old painted sign shows; pushed along the wall it shows the others; the same signs are on glazed tiles in the panels. Furnishing is the puzzle.
**Kept against it:** coins are short before the tea (the approved brief says a puzzle or care earns the tea set). Sign that it is right: a player stops, or says "chore", between the teapot and the tea set.
ChatGPT (https://chatgpt.com/c/6b3432fe-e400-83eb-8782-10ba7fbd9680): "You are replacing a playable house with a shopping tutorial"; furniture may not make attachment. It would give the oven for free, put the puzzle first, show something in the next room. Checked: the oven is
the owner's first purchase, so it stays; the puzzle now comes before the last purchase; three players are too few for a sure answer, true, and said below. Its stop number (8 of 10 want the next room) is taken as 2 of 3.

## What happens
| Step | Coins |
|---|---|
| Start: Lina in a bare kitchen, one line: she loves making tea, we need an oven, a teapot and a tea set | 30 |
| Oven 18, teapot 10, in any order; a tap or a drag from the box | 2 |
| The oven is lit: Lina is warm | +10 |
| Three signs on the wall, three of five tiles pressed | +20 |
| Tea set with its table 32 | 0 |
| Teapot on the lit oven, tea poured by hand (the game's own pouring) | +20, then +10 each |
| Four glazes for the oven, free | |
| The sitting room: dark, empty, its price on it | 40 |
No order of buying can leave the player stuck (checked by the script). Every visible thing answers: window, wall, floor, panels, Lina, box, dish, oven, pot, table.

## IDEAL and 5w2h
Identify: the house is given ready, so nothing in it is the player's. Define: goal said back, first tea reached, the next room wanted. Explore: tray, list, plates, floor tiles. Act: this rough. Look back: the table at the end.
What: one kitchen, ten minutes. Why: the owner's new opening. Who: three new simulated players, one a decorator. Where: kitchen, phone size. When: 30 December. How: overlay in memory. How much: one round, one named change at most.

## Devil's advocate
1. "Three things on a list is an errand." The list is said once; after it nothing sends the player on. If players still call it a list, that is the dead sign.
2. "The puzzle players lose the house they liked." Nobody loses it here; one of the three is a puzzle player and is asked.
3. "A yes from people who see stills is weak." True. It can only stop the idea or let it live, never prove it sells.

## Limits, before the result
- **Goes on** if all hold: 3 of 3 pour the first tea without help from outside; 3 of 3 say the goal in their own words; at least 2 of 3 act for the next room unasked (a second tea, or its price looked at and coins gathered); the decorator wants to furnish it.
- **Dies** if two of three want to stop before the first tea, or two of three call it, in any words, a chore or a shopping list.
- **Between**: one named change and one more new player, then the owner decides.
Simulated players: reasons, not numbers. NOT ASSESSED whatever comes out: whether people come back, whether they pay, how the drag feels in a hand.

Skills plan: prototype (this page, limits, call), devils-advocate, better, screenshot attack by Gemini, critic brief for the players. Goal (align-goals): "the house is empty and only lina is there ... buy oven, teapot, and tea set".

## Result of version 1 (30 December, three simulated players: a puzzle buyer, a decorator, a sceptic)
Their words: `studio/play/2026-12-30-empty-house-players.md`. Logs: `studio/play/2026-12-29-22-47*.md`. Pictures: `studio/play/evidence/2026-12-30-empty-house/`.
| Limit | Result |
|---|---|
| 3 of 3 pour the first tea | 2 of 3: the decorator tapped the right tiles and saw no answer; pressed tiles hardly look pressed, and a second tap raised them again |
| 3 of 3 say the goal in their own words | 3 of 3, at the first line |
| 2 of 3 act for the next room unasked | 2 of 3 |
| the decorator wants to furnish it | no, there is nothing to furnish it with |
**Between.** All three liked the warm wall best. Both who finished called the second and third tea a grind. All three asked for the fourth, empty chair of the title.
Our own script had passed the tiles: it knew which were down. A test reads the picture a player reads, not the game's own list.
Coins on paper (`coins.mjs`): no order of buying leaves a player stuck; with assumed prices the rest of the house takes 13 to 25 days.

# Version 2 (30 December 2026, test copy only)
Goal in force: "consult gemini and chatgpt regularly about everything and score +8 on all aspects /better", "Take decisions on my behalf".
**One line:** the oven shows what the wall remembers; the lantern shows who still sits in the empty chair.
**The question:** does the light rule of the kitchen, used a second time and for somebody small, make a player want the third room?

/better: 1. A pro uses one rule twice, the second time with a meaning, before adding a third thing. 2. Raw material: three players' words, and shadows thrown by a real light low on a floor. 3. The shadow is worked out from the lantern's place (height, distance, side), never played as a film. 4. Three new players say what they saw without being asked about it.
Studied: what a lantern on a floor does to a chair's shadow (it is thrown up and grows as the light comes near, worked out below); pale places left on walls where pictures hung; the studio's own kitchen recordings and who made them. Taken: the lantern stands on the floor and not on a table; the patch is the size of the family portrait.

| Step | Coins | Changed because |
|---|---|---|
| Things for sale stand life size on the wooden table before the house, words beside the kitchen | 30 | the box hid Lina's feet, all in it was tiny |
| Oven: Lina goes to it and holds her hands to the heat; four glazes at once | 18, then +10 | the decorator had nothing to decorate |
| A right tile sinks and stays, and its sign on the wall takes the tile's colour; any other springs back. A tile whose sign was not found yet springs back too | +20 | right tiles gave no answer; pressing all five must not solve it |
| Teapot, tea set, tea poured by hand | 10, 32, then +20 | no second tea is ever needed |
| Two cups are full. Lina turns to the oven; behind her the second is emptied and moves on its saucer. A small key lies under it | | both judges: seen as it happens, no cup that tilts, no lamp in the dark room |
| The key opens the sitting room: a small chair, a pale patch on the wall | | all three asked for the fourth chair |
| A lantern to buy; its light throws the chair's shadow on the wall; both can be pushed. On the patch somebody small is sitting in the shadow of the chair, with a cup | 20 | |
| When the shadow leaves the patch, a cup steams on the chair | | Gemini: "make it linger" |
Sounds: recordings the studio already owns (kettle, pour, cup, coins, key, lock, wood); music plucked like a string, in a room. Both askings of Gemini said sounds made in code would sound fake.

The shadow: light at height .35, chair .3 behind the middle, wall 1.6 behind it. Lantern 1.3 to .45 before the middle: the shadow is 1.8 to 2.5 times the chair, its seat .6 to .75 up the wall, a seated child's head 1.6 to 1.9: where a picture hangs.

Devil's advocate: "Two secrets and a shop in ten minutes, and the house is still empty." True; the third room is not built. If players speak only of the shadow and not of the house, furnishing is not what sells this game, and that is said. "A ghost in a chair is a horror trope." Asked of every player by name: cringe, cheesy or cheap.
IDEAL: Identify: nothing happens after the tea. Define: the last picture makes the player ask who it was. Explore: light in the dark room (cut), a cup that tilts (cut), a drawing on the wall, the shadow. Act: this. Look back: below. 5w2h: the same kitchen and the sitting room, three new players, phone size, today, one round.

Limits, before the result: goes on if 3 of 3 reach the sitting room, 2 of 3 find the shadow without help, 2 of 3 name it first when asked what they would tell a friend, nobody calls anything cringe, cheesy or cheap that two agree on, and both judges' ten scores rise with none below 6.
Dies if two of three do not find the shadow or shrug at it. Between: one named change and one more new player.
Judges kept against: the lantern is bought and not given (Gemini); a sign that Gemini was right: a player does not see it for sale, or calls it a chore.

# Version 3 (30 December): result
Three worn rings, real time for the warmth, a paper note under the house, music with silences, Lina turns head first.
3 of 3 new players reached the end, 3 of 3 found the shadow alone and named it the best moment (version 2: 2 of 3 reached it; the third sign held two of them for ten actions or more). Nobody met cringe. Two or more said cheap: the paint bowls left standing, the blank square on the wall, the boxes of the tea screen.
The cause of the long wait: the wall's clock counted at most 0.05 s a frame, so at 3 pictures a second it ran about seven times too slow.

# Version 4 (30 December): one story
**Question:** does the opening become one story when the player, not the game, brings the visitor?
**/better:** a pro makes the hand cause the wonder; raw material: six players' own words ("I wanted to put the cup on the chair myself"); method: two clues in two places and one act; what shows it: strangers who can say why there were two cups.
**Studied:** paint behind a picture that hung for years (it keeps its colour and pattern while the wall around it fades), a place laid at table for somebody absent. Taken: the old sprigs in the patch, the second cup.
**What changes:** the warm wall shows a lantern, a chair and a cup, no longer moon, diamond, leaf. The three tiles are no puzzle now. After the tea Lina looks at the second cup and at the dark room; the player takes the cup; she opens the room with her own key. Cup on the chair and light in the patch: somebody comes, lifts it, and the tea in the real cup sinks. "I always pour two." A key lies in the saucer; it goes upstairs and a window lights.
**Clue one** is on the kitchen wall (lantern, chair, cup), **clue two** in the next room (the patch, the small chair). The cup alone brings nobody, the light alone brings nobody.
**Canon:** docs/STORY.md already asks whose the fourth cup is and keeps a fourth chair empty. New and the owner's to accept: that Lina always pours two, and that the visitor drinks in sight.
**Asked before code:** Gemini and ChatGPT, separately; both said: let the player carry the cup, cut the tile matching, cut the cup that jumps. Not taken: both rooms open from the start (the coins could be spent on the lantern first and the tea set never reached); Lina on the chair (another job).
**Devil's advocate:** the wall now says too much, and the rest is following a picture. Sign that this is true: players who set all three at once and cannot say why.
**Limits, before the result:** goes on if 3 of 3 bring the visitor within 90 actions and at most one needs a hint line, 2 of 3 can say why there are two cups, 2 of 3 say the wall told them what the next room wanted, and neither judge scores anything lower than for version 3 by more than half a point. Dies if two of three do not bring the visitor or call it just following steps. Between: one named change and one more player.

## Version 4: result
Met at: studio/play/2026-12-30-00-06-p2.md, 75 (the sceptic's action number; the log counts seconds beside it).
2 of 3 brought the visitor (limit 3 of 3: missed). 0 of 3 could say clearly what the three signs ask for (limit 2 of 3: missed). 3 of 3 were held at the second cup for 10 actions or more. Nobody met cringe in the opening's lines or cheesy anywhere; two called the shadow the best moment, the third never reached it.
Causes, from the logs: a tap on Lina's own green cup was swallowed without an answer, and only a circle of 58 points round the white cup took it (ours, found in the code). The chair sign was read as a ladder by two. All three carried the teapot to the fountain, unasked.

# Version 5 (30 December)
**Question:** do players understand the wall when it is laid out as the next room, and does Lina hold them when her face and hands take part?
**/better:** a pro lets the player's own idea work (the fountain); raw material: three logs and a film strip at 4 pictures a second; method: one rule used twice; what shows it: strangers, and the same ten questions.
**Studied:** paper portraits cut in profile, kept in a frame over a chair; a wall whose paint shows again where a stove warms it. Taken: the portrait that comes back when the lantern stands near.
**Changes:** the signs are an empty frame, a chair with a cup, a lantern, in the order of the next room. The lantern warms the cold wall as the oven did: who hung there shows, and fades in 7 seconds. The fountain fills the pot (a choice, never a gate). Lina speaks the first line, pays the coins herself, has a face, turns slower and fewer times; at the end she goes to the chair and turns the cup's handle. The second room has its own air. Any touch on the table takes the second cup, any other is answered.
**Asked before code:** both. Taken: warmth returning in the dark room, the cup's handle (Gemini); the order of the room (ChatGPT). Not taken: Gemini's "a plan of the next room kills the best moment" (the shadow is not on the wall; sign that it was right: players who place all things at once and are not surprised); both: "cut the coins" (the owner asked for coins).
**Devil's advocate:** 12 seconds pass at the end without a touch, and the portrait may never be found because nothing leads there but Lina's line.
**Limits, before the result:** goes on if 3 of 3 bring the visitor within 90 actions, nobody is held longer than 8 actions at one place, 2 of 3 say the wall spoke of the next room, 2 of 3 can say why there are two cups, and at least four of Gemini's ten scores rise by half a point with none falling. Dies if two of three do not bring the visitor. Between: one named change and one more player.

## Version 5: result
Met at: studio/play/2026-12-30-00-24.md (sceptic), -p2 (puzzle buyer), -p3 (decorator, Arabic).
- 3 of 3 brought the visitor, in 31, 36 and 38 of their own actions (limit 3 of 3 within 90: met).
- Longest holds: 6 (decorator, the third circle), 7 (puzzle buyer, the lamp), 8 (sceptic, the lamp and the cup). Limit "not longer than 8": met, just.
- 1 of 3 said the wall speaks of the next room ("a list of things to find"); one "I never used them", one "what the drawings mean I don't know". Limit 2 of 3: MISSED.
- Two cups: 3 of 3 say somebody else belongs to the second one. Met.
- Cringe and cheesy: 3 of 3 did not meet them. Cheap: the Preferences page (2 of 3), the tea screen's buttons and flat ground (2 of 3), the bare strip at the end (1).
- The old portrait warmed by the lantern: nobody reported it. It is not found by itself.
- 2 of 3 filled the teapot at the fountain unasked and one named it with pleasure.
- Wrong: "10 coins" and "Seven coins" at the same time (2 of 3); the coin dish wears a tag like the things for sale (1); the tea is called mint and pours dark red (2); a teapot stands alone under the house on the title (2). The last two are the game as it is sold: told, not changed.
What they ask for: the same rule again, harder (sceptic, for the third version running); more to place and choose (decorator, puzzle buyer); more length for three dollars (all).
