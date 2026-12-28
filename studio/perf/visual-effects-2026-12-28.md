# What each visual effect costs, and what it shows (study, 28 December 2026)

Owner: "Study: I want u to make about game visuals engineering /better". A study only: nothing in the game was changed.
Readable version with every effect to switch on and off: https://claude.ai/artifact/VygCAe4Q1JyfgmVFr6iu9H (private to the owner). Picture: `studio/play/evidence/2026-12-28-night-without-soft-edges-and-glow.jpg`.
Tool: `studio/perf/visual-bench/run.mjs` (how to run it stands at its top). Commit measured: 943965a.

## Answer
At night, soft shadow edges and the glow together take 4.3 of 16.4 ms a frame and change 0.2% of the house view clearly. By day they save 4.4 ms and change 2.6%.
Nearly all effects together: 13.4 ms by day, 11.8 by night. Corner shade, clouds and bounced colour are too small to time and change 14, 15 and 4%.

## Numbers
Apple M3 Pro, headless WebKit, 1179 x 2556 dots. The full game and the version with one effect off drawn in turns, 7 x 24 frames, each frame waited for (script and chip added up).
Milliseconds saved with the effect off, run 1 / run 2. Under 0.4 is noise. Shares: the view of five where it changes most, blocks of four dots; seen = colour difference over 2.3, clearly = over 6 (our own line).

| Effect | Kitchen, day, ms | House, night, ms | Seen, % | Clearly, % |
|---|---|---|---|---|
| The whole lens (post-processing: glow, blur and film look) | +4.50 / +4.50 | +2.83 / +2.46 | 47.1 | 24.8 |
| The big lamp's shadow, whole (shadow map) | +3.29 / +3.17 | +3.17 / +3.08 | 45.1 | 26.6 |
| Faint glow on bright places (bloom) | +2.21 / +2.21 | +2.38 / +2.46 | 6.7 | 1.0 |
| The dolls' own soft shadows (penumbra) | +2.25 / +2.04 | +1.96 / +1.96 | 3.5 | 1.3 |
| Soft shadow edges (percentage-closer soft shadows) | +1.92 / +1.62 | +1.54 / +1.62 | 4.5 | 1.5 |
| The house in the table and the water (planar reflection) | +0.88 / +0.96 | +1.25 / +1.38 | 20.0 | 8.4 |
| Soft background (depth of field) | +1.25 / +1.29 | -0.21 / -0.29 | 12.1 | 3.7 |
| Light from the windows (area light) | +0.88 / +0.92 | +0.71 / +0.71 | 4.9 | 1.4 |
| Shiny things show their room (reflection probes) | +0.50 / +0.38 | +0.54 / +0.46 | 2.1 | 0.9 |
| Real height in stone and rugs (displacement) | +0.04 / +0.04 | +0.25 / +0.29 | 4.1 | 2.3 |
| Small bumps (normal mapping) | -0.12 / +0.00 | +0.17 / +0.21 | 2.8 | 0.5 |
| Bounced colour (global illumination) | +0.12 / -0.12 | +0.00 / +0.04 | 28.0 | 3.9 |
| Uneven, handmade colour (procedural noise) | -0.04 / -0.12 | +0.04 / -0.04 | 5.0 | 0.0 |
| Worn and polished places (roughness map) | -0.12 / -0.17 | +0.04 / -0.12 | 1.0 | 0.1 |
| Shade in corners (ambient occlusion) | -0.12 / -0.21 | -0.12 / +0.00 | 29.1 | 13.6 |
| The net of light in the basin (water caustics) | -0.21 / -0.29 | +0.00 / -0.12 | 0.1 | 0.0 |
| Night clouds (volumetric clouds) | +0.00 / -0.29 | -0.12 / -0.08 | 15.0 | 14.6 |
| Light through skin and leaves (subsurface scattering) | -0.17 / -0.21 | -0.17 / -0.04 | 1.1 | 0.2 |
| Thin bright edge on the dolls (fresnel rim light) | -0.25 / -0.17 | -0.17 / -0.04 | 0.2 | 0.1 |
| Dark line where things stand (contact shadows) | -0.12 / -0.33 | -0.21 / -0.08 | 1.6 | 0.7 |
| Light through cloth (sheer curtains and shades) | -0.12 / -0.21 | -0.21 / -0.17 | 1.8 | 0.8 |
| Zigzag leaf edges (alpha mask) | -0.25 / -0.38 | -0.25 / -0.12 | 8.8 | 1.2 |
| Soft light from all round (image-based light) | not timed | not timed | 96.5 | 57.6 |
| Bumps, worn places and uneven colour together | +0.67 / +0.67 | +0.83 / +1.08 | 7.9 | 0.7 |
| Soft shadow edges and glow together | +4.42 / +4.29 | +4.33 / +4.33 | 10.0 | 2.9 |
| Sharpness 2x in place of 3x | +5.63 / +5.62 | +4.21 / +4.04 | | 0.8 to 3.0, single dots |
| Sharpness 1x in place of 3x | +9.42 / +9.25 | +6.79 / +6.88 | | 2.7 to 6.9, single dots |

Drawing orders per frame, second drawings included: 531 on average in the kitchen by day (719 at most), 729 in the house by night (978 at most); 732,000 and 899,000 triangles.
The budget in ARCHITECTURE.md (388 orders, 400,000 triangles) counts the frame itself only, so the two are not the same measure.
One part of the house joins 816 things into 43; 1,139 leaves, roses and tufts are drawn in 9 orders.

## Faults found on the way (told; the first was fixed the same day at the owner's word, see TODO.md)
1. Low Power Mode: WebKit holds pages to 30 frames a second there, on purpose (https://bugs.webkit.org/show_bug.cgi?id=215745). `pixelGovernor` reads that as a slow phone: run at a steady 30 it goes from 3x to 1x in 14 s,
   and `lensKeeper` keeps the lens off for the rest of the session. Shown with the game's own functions; NOT ASSESSED on a real iPhone.
2. The veil over the other rooms (`room-frame.js`, opacity .33) takes 69% of their contrast by day with the lens and 33% without it: it is mixed in before the film curve in one case, after it in the other.

## Proposed, in this order (none built)
1. The sharpness rule tells "held at 30" from "too slow". 2. At night: plain shadow edges, no glow (-4.3 ms). 3. The dolls' shadow test (`penumbra.js`) skipped where no doll can reach (up to -2.1 ms, a guess until tried).
4. Bounced colour stronger, an owner decision about the look. 5. Needs the owner: an iPhone plugged into the Mac, unlocked, Trust tapped, to measure the phone itself.

## NOT ASSESSED
- Any real phone: time, heat, battery.
- Whether a person sees each effect. Gemini was asked twice (temporary chats, 25 pairs with 3 hidden identical ones, then one sheet of 3): it called an identical pair different and a room without its shadow the same, so its answers were thrown out.
  `agy` had no quota left (resets in 69 hours).
- What joining things saves: with `batching` off the graphics context is lost. The soft light from all round: the switch only turned it down.
- The 2023 study on light settings (https://www.sciencedirect.com/science/article/pii/S0097849323002583) refused us; only a search summary was read.

## Checked by a fresh reader
It recomputed the numbers and read the code: 20 points. Corrected: shares are blocks of four dots, not single dots; noise limit 0.3 to 0.4 ms; the all-round light was never timed; "everything" left three effects on; wrong or loose descriptions of the lamp, mirrors, lens, leaves and contact lines.
