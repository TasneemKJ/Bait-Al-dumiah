# Why Bait is slow on the phone (study, 28 December 2026)

Owner: "Bait is too slow on my phone do a study on performance". A study: nothing in the game was changed.
Commits: TestFlight 1.4.5 = 5dff534; before it = 6bf5b33 (10 December, the last commit before build 21); today = main 32e20f0; bundles on da0704a.
Tools: `studio/perf/visual-bench/` (`versions.mjs`, `start.mjs`, `run.mjs`). Picture: `studio/play/evidence/2026-12-28-phone-speed.jpg`.

## Answer
1. One frame of the TestFlight version costs four times what it did on 10 December: 24 ms against 6 at the same sharpness. The effects added on 27 and 28 December did it.
2. When a device is slow, the game lowers its sharpness and then switches the lens off. That builds 55 shader programs again inside one frame: the game freezes. It strikes slow phones only, about 10 to 15 s into play.
3. Every start begins at the greatest sharpness and climbs down while the player watches. Nothing is remembered for the next start.

## Numbers
Apple M3 Pro, WebKit (Safari's engine) without a window, 393 x 852 points. Not a phone and not the simulator (that one draws with the Mac's chip, so it says nothing about a phone's speed).
Other programs were busy on the Mac: compare within a row only. Times end when the picture is finished.

| Whole house, one frame | 10 December | 1.4.5 | today |
|---|---|---|---|
| Sharpness 3x | 6 ms | 24 ms | 24 ms |
| Sharpness 2x | 6 ms | 15 ms | 16 ms |
| Sharpness 1x | 5 ms | 13 ms | 13 ms |
| Script's share, at 3x | 3 ms | 7 ms | 8 ms |
| Drawing orders | 275 | 575 | 493 |

So less sharpness alone cannot bring the old speed back.

| Bundle (2x) | Kitchen, day | House, night | What the eye loses |
|---|---|---|---|
| Today, at 3x | 22 ms | 21 ms | |
| A: plain shadow edges, no glow, no second doll shadow, no reflection in table and water | 9.8 | 10.3 | the reflection in the table; the rest is hard to find |
| A, and the blur off as well, the lens kept in place (`p8`) | 8.6 | 9.1 | also the soft background in a room |
| B: A without the lens at all | 7.0 | 7.3 | also the film colour: flatter, greyer by day |
| Every effect off, 1x | 4.9 | 5.6 | the look |

The freeze when the lens goes off: 725 ms in WebKit on this Mac; 622 ms in the bench; 13 s in Chrome with the processor slowed four times and nothing stored yet. A phone's own time: NOT ASSESSED.
With the lens kept in place and only its glow and blur off: 0 programs built, the longest frame 19 ms (bench, `stay`).

The game's own sharpness rule, run against model phones (frame = k x the Mac's): twice as slow as the Mac, 12 s below 40 a second and 9 changes of sharpness in 90 s; three times and more, never reaches 40 a second, ends at 1x.
The start: one stop of 1.2 s (the house, its baked light, the dolls' 6.7 MB of files) and one of 1.0 s (80 programs) on this Mac; 4.3 and 1.3 s with the processor slowed four times.
Graphics memory at 3x: 373 MB counted, and about 103 MB more for the canvas's own smoothing (worked out, not read), which nothing uses while the lens draws.

## Built the same day (owner: "Do"): rows 1, 2 and 3
Same probe, before and after, on this Mac; the picture of a phone on Auto is the middle one the owner chose, dot for dot.

| | Before | After |
|---|---|---|
| A frame, house by day / kitchen by day / house by night | 19.8 / 22.1 / 44.0 ms | 9.4 / 10.3 / 18.3 ms |
| Drawing orders, house by day | 596 | 488 |
| Shader programs, house by day | 147 | 76 |
| Slow phone (`slow.mjs`): longest frame when glow and blur go | 622 ms, 55 programs rebuilt | 11 ms, none |
| The next start of that phone | from the greatest sharpness, five steps down again | at the sharpness that worked, no step |

House by night was read while the Mac was busy: compare within the pair only. All ten views, by day and night, old beside new:
`studio/play/evidence/2026-12-28-lighter-phone/every-room-old-new.jpg`; the middle brightness of each moved by at most 4 of 255.
A real iPhone: NOT ASSESSED.

## Built after it: rows 4, 5 (the shaders) and 6
**The first start.** With nothing stored, as after an install or an update, the title offered Play after 1.5 s and the page then stood still for 17 to 18 s: every shader was waited for inside one frame.
Now they are built behind the opening page, a few at a time, and Play comes when the house is drawn (`src/render/warm-start.js`).

| On this Mac, phone look | Before | After |
|---|---|---|
| First start: until the house can be played | about 19 s | 11.4 to 12.5 s |
| First start: longest stop | 17 to 18 s, after Play was offered | 1.3 to 1.6 s, on the opening page; after Play at most 0.16 s |
| Every later start | about 2.2 s | 1.8 to 2.1 s (one of four runs 5.2 s) |

The stop that is left is the house itself being put together (about 1 s). Baking its light and shade into files could take about 0.4 s off: not built.
**Memory.** The screen's own smoothing is off unless Low is chosen: about 43 MB at 2x, 100 MB at 3x (worked out, not read). Low chosen during play keeps the lens until the next start, so edges stay smooth.
**The ceiling.** `studio/perf/ceilings.md`. Given the full look by mistake, a phone fails it (596 orders, the ceiling is 500).
**The picture.** 13 phone views, day and night, against the version before: the same; the largest difference is 5 dots of 1.3 million in one view.

## Proposed, in this order
| # | Change | Expected, by the numbers above | Risk |
|---|---|---|---|
| 1 | The lens stays in place; slow devices only lose its glow and blur | no freeze (622 to 16 ms) | very small |
| 2 | Phones start with look A at 2x; the big look stays for "High" and for iPads that keep up | a frame at less than half (22 to 10 ms) | the table's reflection goes on phones: the owner's eye |
| 3 | The sharpness that held is remembered on the device; no climbing back up in the middle of play | no 12 s of slow start, no 9 visible changes | small |
| 4 | The canvas's own smoothing off while the lens draws | about 100 MB less | small, edges to be looked at |
| 5 | The baked light and shade made at build time; programs built behind the title | most of the 2.2 s start | medium |
| 6 | A ceiling in the tests: drawing orders, passes and programs per view, so a new effect cannot do this again | keeps the gain | none |

The ten techniques in work on `wip/real-light` (cloth, blur on the whole house, more shapes) wait: each adds to a frame that is already too dear.

## Found on the way (told)
- At 1x and 2x the shaded side wall by the windows shows a pattern of small dots, and faint stripes at 3x: the big lamp's shadow touching its own wall.

## NOT ASSESSED
- Any real iPhone: frame time, heat, battery, the length of the freeze. Apple has no numbers for this app (App Store Connect answered with an empty list).
- Which iPhone the owner has, and whether "slow" is the start, the movement or the answer to a touch.
- That 6bf5b33 is exactly the App Store's version: its project file says 1.4.3; the live one is 1.4.4.

## Sources
- WebKit holds pages in apps to 60 frames a second, and to 30 in Low Power Mode on purpose: https://bugs.webkit.org/show_bug.cgi?id=215745, https://developer.apple.com/forums/thread/773222
- Phones: step sharpness up to what the device holds, not down from the top (forum opinion): https://discourse.threejs.org/t/adaptive-pixel-ratio-on-phones-step-up-only-what-the-device-sustains/96534
