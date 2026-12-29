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
