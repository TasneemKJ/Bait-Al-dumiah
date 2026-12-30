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
Played: studio/play/2026-12-30-00-06-p2.md, 75 (the sceptic's action number; the log counts seconds beside it).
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
Played: studio/play/2026-12-30-00-24.md (sceptic), -p2 (puzzle buyer), -p3 (decorator, Arabic).
- 3 of 3 brought the visitor, in 31, 36 and 38 of their own actions (limit 3 of 3 within 90: met).
- Longest holds: 6 (decorator, the third circle), 7 (puzzle buyer, the lamp), 8 (sceptic, the lamp and the cup). Limit "not longer than 8": met, just.
- 1 of 3 said the wall speaks of the next room ("a list of things to find"); one "I never used them", one "what the drawings mean I don't know". Limit 2 of 3: MISSED.
- Two cups: 3 of 3 say somebody else belongs to the second one. Met.
- Cringe and cheesy: 3 of 3 did not meet them. Cheap: the Preferences page (2 of 3), the tea screen's buttons and flat ground (2 of 3), the bare strip at the end (1).
- The old portrait warmed by the lantern: nobody reported it. It is not found by itself.
- 2 of 3 filled the teapot at the fountain unasked and one named it with pleasure.
- Wrong: "10 coins" and "Seven coins" at the same time (2 of 3); the coin dish wears a tag like the things for sale (1); the tea is called mint and pours dark red (2); a teapot stands alone under the house on the title (2). The last two are the game as it is sold: told, not changed.
What they ask for: the same rule again, harder (sceptic, for the third version running); more to place and choose (decorator, puzzle buyer); more length for three dollars (all).

# Version 6 (30 December)
**Question:** does the rule carry a second, harder puzzle, and does the wall get used when it is one drawing?
**/better:** a pro teaches a rule once, lets a wrong try answer, then asks for it with two things at once; raw material: the three logs of version 5 and the film's sound measured in its quiet moments; method: one light, two shadows, worked out before it is drawn; what shows it: what strangers did right after the second room opened.
**Studied:** pencil height marks on a door post; hand-shadow plays, where the hand nearer the lamp is the bigger one; children's drawings, where everything stands on one floor line. Taken: two marks, nearness as size, one floor line.
**Asked before code, both judges (Gemini through agy; ChatGPT https://chatgpt.com/c/6b34516e-11a8-83eb-9b40-93f9a05248c0):** taken: the same crooked shape in the drawing and in the patch (both); no fading clue and no timer upstairs, one fixed thing and one that moves, height marks (Gemini); two shadows whose hands meet, height and place and nearness together (ChatGPT); cut the humming (ChatGPT). Not taken: a fixed chair (Gemini: a second free thing makes it harder; the sceptic solved it by moving the chair; sign that Gemini was right: players lost with chair and lantern for more than 8 actions).
**Changes:** 1 the wall is one drawing of the next room. 2 The shadow without a cup sits down with an empty hand: a wrong try answers. 3 The bedroom: a small coat on a stand, two marks of one height, the lantern sets the coat's shadow, then Lina is stood beside it; on the wall the two hold hands. In the coat's pocket is the broken corner of the picture. 4 Lina sets the second cup out herself, turns the oven up, puts her cup down. 5 Sound: the air was a hiss (quietest tenth -24 dB under a film of -20; second room -20 under -16): it goes down to about -48.
**Limits, before the result:** goes on if 3 of 3 bring the visitor; 2 of 3 join the hands within 25 actions of entering the bedroom; 2 of 3 say what the kitchen drawing was for; nobody is held longer than 8 actions at one place; and with Gemini sound and characters each rise by a point or more. Dies if 2 of 3 cannot join the hands. Between: one named change and one more player.
**Devil's advocate:** two rooms of lamp-pushing may feel like one trick shown twice; a dead child may be read into the empty coat (for all ages: the line and the music stay light, and players are asked what they think happened).
**New story events, not in the owner's words:** the empty hand, the coat, the two marks, the hands, the corner. Test copy only; the owner sees them on film first.

## Version 6: result
Played: studio/play/2026-12-30-00-58-p2.md (sceptic). Scores, players and causes: studio/play/evidence/2026-12-30-aspects/version-6.md. It dies by its own limits: 2 of 3 brought the visitor, 0 of 3 joined the hands. Both who reached the bedroom could not see the lantern: we had stood it outside the screen. The bedroom puzzle has not been tried by anybody yet, so it gets one fair try in version 7; if 2 of 3 fail again it is cut.

# Version 7 (30 December)
**Question:** do Lina's own hands lift the marks that did not move for four versions (animation 5.5, characters 6.5), and can the bedroom be solved when its light can be seen?
**/better:** a pro stages the act before polishing it: she stands behind the table, facing us, and the cup moves only when a hand is on it; raw material: the film of version 6 at 4 pictures a second, where she never walked to a thing she used; method: walk, plant the feet, a two-joint arm that meets the point, let go; what shows it: the distance from hand to thing at the touch, a strip looked at, and the same ten questions asked twice.
**Studied:** a person laying a table for two from behind it: one cup taken, set across, a look at it while drinking the other. Taken: the order of the acts, and that the look goes to the empty place.
**IDEAL:** the fault is not the puzzles (a new one gave no point); it is that things act by themselves. Tried: acts with contact. Look back: below.
**5w2h:** Lina, in the kitchen and at the coat, at the four moments something of hers moves; in the test copy only; no new story event.
**Changes:** 1 acts with contact: the knob, the second cup set across, sips with a look at the other cup, her cup put down, the handle on the chair, the corner drawn from the pocket. 2 The camera goes with the key; it jumped before. 3 The kettle and the pouring softer and lower. 4 The sitting room dark until the lantern. 5 The wall shows faintly what is near the oven's heat, and the oven cannot be pushed past the drawing. 6 The pot can be pulled out from behind Lina. 7 The lantern upstairs stands in view; the test asks whether needed things are inside the screen. 8 No ring under her feet; "Seven coins for you" is gone; paint bowls leave when the water is on; the empty dish leaves.
**Not taken:** Gemini's "remove coins and tags": the owner asked for them.
**Devil's advocate:** acts take time, and a player who taps on may feel held; the acts therefore never lock a touch.
**Limits, before the result:** goes on if 3 of 3 bring the visitor, 2 of 3 join the hands within 25 actions of entering the bedroom, nobody is held longer than 10 actions at one place, and animation and characters each rise by a point with Gemini in both askings. Bedroom cut if 2 of 3 fail it. Between: one named change and one more player.

## Version 7: result
Played: studio/play/2026-12-30-01-15.md (puzzle buyer, English), -p2 (decorator, Arabic), -p3 (sceptic, English). Scores: studio/play/evidence/2026-12-30-aspects/version-7.md.
| Limit | Result |
|---|---|
| 3 of 3 bring the visitor | MET: actions 45 to 47, 36 to 40, 30 to 34 |
| 2 of 3 join the hands within 25 actions | MISSED, 0 of 3 (16, 13 and 21 actions there) |
| Nobody held longer than 10 actions at one place | MISSED: decorator 13 before the dark room; the bedroom |
| Animation and characters each up a point in both askings | MISSED |
By the limit written before, the two-shadow puzzle is cut. All three named the same cause: they understood it, were near, and nothing said "nearly". Other causes found: the decorator read ٢٠ on the lantern as ٣٠ and thought themselves ten short; a touch on the table was taken for Lina when she stood behind it (our fault, new in version 7); lines go before they are read (all three).

# Version 8 (30 December)
**Question:** is it the walk and the silence that hold animation and sound at 5.5?
**/better:** a pro measures the walk before drawing one: the standing foot against the floor. Raw material: strips at 8 pictures a second and the leg code. Method: the way she goes turns the step. What shows it: one number on the same measure, old and new; then the same ten questions, twice.
**Studied:** a small child walking in a room: short quick steps, about two a second at this speed, the body highest over the standing foot, the head turning before the shoulders. Taken: the pace, the rise, the order of the turn. A bowed low string held under a plucked tune: taken, that it swells and ebbs and is not even.
**Asked before it was tried:** Gemini and ChatGPT, both filed in version-7.md with what was taken.
**Measured:** the standing foot slid 1.03 of the way she went with the old steps, 0.24 with the new, straight on, alone in node (`gait-check.mjs`); in the game, with turns, from 1.00 to about 0.5.
**Changes:** 1 steps by distance, legs along the way she goes. 2 She walks into both rooms. 3 Eyes, then head, then body, towards what the player moves and a drawing as it comes. 4 One tune in four parts, given in pieces, whole when the visitor sits down; held low strings that breathe under it; the fountain; lock, keys, coins and steps softer. 5 The bedroom has one shadow to bring, the coat's: its pencil mark darkens as it nears, then Lina goes to her own place by herself. 6 What cannot be paid yet has a faded tag. 7 The table is the table, also with Lina behind it. 8 Lines stay half as long again.
**Devil's advocate:** with one shadow the bedroom may be too easy, a repeat of the chair; then the third room must bring a new rule. A bed under a quiet game may turn into wallpaper.
**Limits, before the result:** goes on if 3 of 3 see the hands joined, nobody is held longer than 10 actions, and animation and sound each reach 6.5 or more in both of Gemini's askings. If animation and sound stay at 5.5 or below in both, small rounds on this rough version stop: the marks are then held by its rig and by sounds made in code, and that is told to the owner. Between: one named change.

## Version 8: result
Played: studio/play/2026-12-30-01-45.md (puzzle buyer, English), -p2 (decorator, Arabic), -p3 (sceptic, English). Scores: studio/play/evidence/2026-12-30-aspects/version-8.md.
| Limit | Result |
|---|---|
| 3 of 3 see the hands joined | MET: all three finished the trial, in 47, 26 and 41 actions; the bedroom took 2 or 3 of them (0 of 3 before) |
| Nobody held longer than 10 actions | MET, closely: the puzzle buyer 8 in the kitchen (the pot belongs on the oven, nothing says so) |
| Animation and sound at 6.5 or more in both askings | MISSED: 5.5 and 4.5 |
By its limits small rounds stop here. The play holds; the marks for animation and sound do not follow from it.
**Said by all three:** coins come from nowhere they understand, and waiting for coins is the place to stop; they would go on to learn who is missing; the shadows are the best of it. **By two:** too short for three dollars; Lina's half-closed eyes near the camera look odd; the key over "House" looks like a thing to use. **Told, not built.**

# The sound test (30 December)
**Question:** is it sound made in code that holds the mark at 4.5 to 5.5? The pictures and the play are version 8's; the music is one oud recorded in one take, and kettle, pouring, cups, shoes, sleeve and fire are recordings the studio owns (build.mjs names each).
**Limits, before the result:** 6.5 or more for sound in both of Gemini's askings: the cause is shown, and recorded sound goes into the plan of the full version (SOUND.md says all sound is made in code: that is told to the owner first). 5.5 or below in both: it is not the source of the sound but what is composed, and that needs a composer's ear, not another try. Between: told as it is.
**Result:** MET. Sound 8.0 and 7.5 (4.5 and 4.5 before), story 8 and 8, wish to go on 8 and 8, on the same scenes: `studio/play/evidence/2026-12-30-aspects/sound-test.md`. Six of ten aspects are still under 8 in at least one asking by a clear step: puzzles 6.5, interface 5.5, animation 5.5 to 6, characters 7 to 7.5, atmosphere and words 7.5.

# Version 10 (30 December): the room from the drawing (test copy only)
**Asked before code:** ChatGPT (https://chatgpt.com/c/6b34675d-8408-83ed-b866-72cea66d1ed4): build the room puzzle, but every right placement must be seen in the shadow at once. Gemini (agy, with the film): keep the movable chair, no shadow without a light behind it, one full reveal, a scuff on the floor for the place; idle rocking later than six seconds; light letters in the wood, not dark burns.
**Decided:** the shadow is only there with the lantern; the figure in it grows without steps as chair and light come nearer; the cup makes it whole. Worn marks on the floor are seen only in the lantern's light. Gemini's "bring back the two shadows upstairs" is not taken: 0 of 3 players did it.
| Change | Named cause |
|---|---|
| The chair begins in the corner; the kitchen's drawing (frame, chair with cup, lantern) and the worn floor say where it stood | puzzles 6.5: one obvious pull a room |
| Coins hop out of the wall where a sign is found, ten each; the signs not yet warm stay faint; Lina no longer gives ten for the fire | all three players: coins from nowhere, stuck at 26 |
| A thing that can be moved rocks once after ten still seconds | "nothing shows the oven and lantern can be dragged" |
| What is carried hangs back and settles; the film shows the finger | "things move by themselves, no weight" |
| Lina's chest turns against her step, her elbows give | walk stiff, in every asking |
| Letters of the game are inlaid in the table, only Lina's words are on paper | words of the game and hers look alike |
| The unlit room is darker; steps are softer; the end draws back to the whole house | told in both askings |
**5w2h:** what, why: above; who: a new player; where: `studio/rough/empty-house`; when: from the first oven to the end; how much: one version, one film, two judges, three players. **IDEAL:** Identify puzzles 6.5, animation 5.5 to 6, interface 5.5; Define: one obvious pull, no weight, no sign what moves; Explore: both judges, above; Act: this version; Look back: below.
**/better:** a pro makes the first room teach the second; raw material: the players' logs and the film; method: one room from one drawing, answers that grow; what shows it: strangers who solve it without being told.
**Devil's advocate:** a chair that has to be put back is furniture work, and the worn floor gives it away. Kept, because the floor is seen only when the light is already near; if nobody uses the drawing it is cut.
**Studied:** the players' logs of 01-45, the film of version 9 frame by frame, both judges' answers; taken from them: the causes in the table.
**Limits, before the result:** goes on if 3 of 3 new players bring the visitor, at least 2 of 3 say the drawing or the floor told them where the chair stood, and nobody holds longer than 10 actions; puzzles 7.5, animation 6.5 and interface 6.5 or more in both of Gemini's askings. Puzzles 6.5 or below in both: the room puzzle goes, the chair stands right again. Animation 6 or below in both: the walk is not tuned any more; what is left is Lina's build and is told.

**Result of version 10:** between. 3 of 3 brought the visitor, 2 of 3 named the drawing, nobody was held longer than 9 actions; puzzles 7.0 and 7.5 (7.5 wanted in both), animation and interface missed. The walk is not tuned any more.
Played: studio/play/2026-12-30-02-20.md (decorator, Arabic), -p2 (sceptic, English), -p3 (puzzle buyer, English). Scores and charges: studio/play/evidence/2026-12-30-aspects/version-10.md.

# Version 11 (30 December): repairs from the three players (test copy only)
Built without limits written first; that was a mistake. **Result:** no gain (means 7.15, 7.1, 7.1 for versions 9 to 11): studio/play/evidence/2026-12-30-aspects/version-11.md. Not played by anybody yet.
Stopped: loop, because small repairs no longer move the score. What is left is large: the coins as a shop, Lina's body and face, the opening half minute.
Met at: `studio/play/2026-12-30-02-20-p3.md`, 332 s (version 10, the puzzle buyer sees somebody in the chair's shadow).

# Version 12: the house's own things (plan only, NOT BUILT, waits for the owner's word on the story)
The things on the table are not new: they stood in this house. Paying brings one back, and it lands in its own pale mark on the floor. The owner's words stay: Lina loves tea, we need to buy, coins. The lines "tap the ..." go; a thing that can be moved shows it by itself. The second cup is not given away early.
Both judges, asked before any code: studio/play/evidence/2026-12-30-aspects/plan-judges-12.md.
**Limits, before the result:** goes on if 3 of 3 new players bring the visitor without the "tap" lines, 2 of 3 say by themselves that the things belonged to the house, nobody names shopping as what they liked least, and interface is 7 or more in both of Gemini's askings. Dies if one player is lost for more than 10 actions in the kitchen, or if the shadow is no longer named the best moment by 2 of 3. Between: one change and one more new player.
Animation is not in the limits: both judges say design does not bring it to 8.

# Version 12a (30 December): no "tap" lines (test copy only)
The part of the large step that needs no new story and no new Lina. Version 12 above and a new Lina still wait for the owner.
What: the lines that tell the player which thing to tap go; the thing itself shows it (the oven's knob, the kettle's steam, the table's cups); paying by pulling a thing into the room, coins counted out in sight, was there before and is not touched. Lina's own lines and the owner's opening stay word for word.
Why: all three version 10 players liked the "tap" lines or the shopping least; interface stands at 5.5 to 6 in four versions.
Devil's advocate (Gemini's own case against it): real people may tap about without words. So a line comes back after 13 still seconds, spoken by Lina, never by the game.
**Limits, before the result:** goes on if 3 of 3 new players bring the visitor, nobody is lost for more than 10 actions, nobody names an instruction line among what they liked least, and interface is 7 or more in both of Gemini's askings. Dies if one player does not light the oven or pour the tea without help. Between: one change and one more new player.
**Result of version 12a:** dropped. 2 of 3 brought the visitor, all three were lost for 15 to 20 actions, interface 6 and 6; one repair and one more new player missed again. The hint lines of version 10 are back (12b), with the pot and the cup repaired: studio/play/evidence/2026-12-30-aspects/version-12a.md.
**Limits for 12b, before the result:** it stays if 3 of 3 new players bring the visitor and nobody is lost for more than 10 actions. If not, the next step is the old picture's false ending, and nothing else.
**Result of version 12b:** between. 3 of 3 brought the visitor (MET); two were lost for 13 and 14 actions (MISSED). They were held in the kitchen by the coins, not by the old picture's face: studio/play/evidence/2026-12-30-aspects/version-12b.md.

# Version 13 (30 December): where the coins are (test copy only)
What: the oven comes on wheels with two brass rails along the wall, as far as it can go; the coins fall one by one out of the part of the wall that warms. The sum is still spoken. No new story, no new Lina, coins stay.
Both judges before code: Gemini attacked the first plan (a gleam in the cold wall, Lina pointing, no sum) and asked for rails; ChatGPT, given both, chose the rails and asked to leave the pointing out (https://chatgpt.com/c/6b348221-f9c0-83ed-a6ef-98e8816af42b). Both changes taken. Ours: the rails come with the oven, because rails on the bare floor would tell of an older oven, and that story waits for the owner.
Studied: a library's ladder on its brass rail, and how one reads at a glance that it slides and where it stops; from it the end stops and the small wheels in sight.
Why: in the last two rounds four of seven stretches of being lost were in the kitchen, with 12 or 22 coins before a table for 32.
Devil's advocate (ChatGPT): an instruction dressed as scenery; and nobody is told how many parts there are. The cold parts are faintly drawn once the first is found, and nothing more is added.
**Limits, before the result:** goes on if 3 of 3 new players have the 32 coins within 8 actions of being refused, 2 of 3 can say where coins come from, nobody is lost for more than 10 actions in the kitchen, and interface is 7 or more in both of Gemini's askings. Dies if one player calls the rails a giveaway or out of place. Between: no more repairs of the shop; it waits for the owner's word on what the things are.
**Result of version 13:** between. Coins, reach and way in the kitchen MET (about 6 actions each), interface MISSED (5.5, 5.5). The rails and the falling coins stay; no more repairs of the shop, it waits for the owner's word on what the things are. Found on the way and mended: her eyes left their sockets after the tea, her cup was two models, her arm started anew (version-13.md).

# Version 14 (30 December): a way between the rooms, and one paper for every word (test copy only)
What: Lina walks from the kitchen to the dark room, out over the front edge, round the post and in; until now she stood in one room and a fifth of a second later in the other. Hints and the pouring line lie on the same paper as her words. No new story, no new Lina, no new words.
Why: animation (6, 6) and interface (6, 6) are the lowest two; both askings name the three looks of the words, and the film shows the jump.
Studied: how a child goes round the open side of a dollhouse when the wall between two rooms has no door; from it the way by the front.
Devil's advocate: a walk of four seconds is a wait. So the view and the lamp do not wait for her: the room can be used while she is still on her way.
**Limits, before the result:** stays if no body passes the wall or the post, she never moves more than a hand's breadth between two frames, every text of the trial is on paper, and interface is 7 or more in both askings. Dies if the walk makes a player wait. Between: it stays as a repair and nothing is claimed for it.
**Result of version 14:** between. No leap (2.92 to 0.02), nobody through the wall, one paper: MET. Interface 5.5 and 6: MISSED; mean 7.2 as before. It stays as a repair. Stopped here: loop, because two rounds of repairs did not move the scores (version-14.md).
