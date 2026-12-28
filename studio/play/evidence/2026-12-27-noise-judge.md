# Judge: the house with procedural noise, a look sample (2026-12-27)

The owner asked to see it. Nothing in src/ is changed: studio/looks/noise-2026-12-27/ lays the noise over the game's own source in the browser.
Pictures: 2026-12-27-noise-whole-day.jpg, 2026-12-27-noise-kitchen-day.jpg, 2026-12-27-noise-kitchen-night.jpg (left to right: now, A light, B old).
Judge: Gemini through agy, three runs: the design before code, then two blind runs with the order swapped.

## Result
Now 5.5 and 6 of 10. A light 6.5 and 6.5. B old 4.5 and 4.5. A chosen first both times, B last both times. "Now against A at phone size: noticed?" No, both times.

## What we did
- Fixed before the blind runs: bark-like wood (scale), crumpled pink wall, spotted stains.
- Accepted, open: the mist reads as a cheap overlay in A and B (leave it out of A); B's wall stain; the flat blue night, footprints like stickers, lamps that light nothing. The last three are in the game today and noise does not mend them.
- Cost on this Mac, whole house by day, middle of 7 runs: now 4.0 ms a frame, A 5.2, B 5.4. Noise worked out live for each pixel lost the graphics in both night pictures; one 512 px tile baked at load (about 0.1 s in node) did not. iPhone: NOT ASSESSED.

## Before code
1. **Surfaces gaining most from noise (best first):**
   - **Foreground wooden tabletop** (bottom third, panels 1–3): largest screen area, currently obvious sine-wave stripes.
   - **Interior lime-plaster walls** (kitchen, upstairs room, pink wall behind bear in panel 4): vast flat planes.
   - **Courtyard checkered tiles and room floors** (around fountain and interiors): sterile CG grid.
   - **Structural wood and furniture** (corner posts, curved arches, floor slabs, tables): flat tan blocks.
   - **Bear plush and pillow** (panel 4): mechanical grid weave reads synthetic up close.
   - **Must stay clean:** Doll porcelain faces and limbs (smoothness preserves the cute-uncanny contrast; noise reads as dirty skin), UI cards/keys (legibility), and tiny focal details (bear eyes, red cross-stitch, stuffing puffs, night footprints—noise destroys phone-scale silhouette).

2. **Noise specs for the five best (scale vs. a doll's head; brightness swing):**
   - **Tabletop:** anisotropic warped gradient noise (8–10× horizontal stretch) + per-plank cell offset; 2–3× head wide, 0.15× tall; 6–10%.
   - **Plaster walls:** 2–3 octave layered gradient noise; mottling 1.5–2.5× head + fine lime tooth 0.15×; 3–6%.
   - **Tiles:** per-tile cell value/hue jitter + faint gradient wear; 0.3–0.5× head (one tile); 4–7%.
   - **Wood/furniture:** axis-stretched warped gradient noise; 0.6–1× head long, 0.08× wide; 5–8%.
   - **Bear plush/pillow:** fine isotropic gradient noise breaking the weave + soft nap warp; 0.05× and 0.6× head; 4–7%.

3. **Three ways noise ruins a miniature:**
   - **Wrong scale:** oversized blotches break miniature proportions; overly fine grain aliases and shimmers on mobile displays.
   - **Grey luminance darkening:** multiplying rose, mint, and cream by neutral grey looks like grime or compression artifacts—shift warm/cool hue instead.
   - **Uniform coverage:** applying identical grain across plaster, wood, and fabric erases material hierarchy and makes the diorama look dusty.

4. **Version A**, borrowing only B's thin mist for night (panel 3). Cute-creepy depends on pristine Levantine porcelain-and-paper innocence so uncanny cues (loose seam, footprints) land; heavy decay (B) telegraphs generic horror and muddies pastels on small screens.
   - **First complaint (A):** "Too subtle—still looks flat and CG."
   - **First complaint (B):** "Looks dirty and muddy; killed the cute dollhouse feel."

5. **What noise cannot fix:**
   - Primitive geometry (capsule bear limbs, boxy pillow, razor-sharp wall and beam edges).
   - Missing contact shadows and ambient occlusion in room corners, under furniture, and beneath the bear.
   - Flat night lighting (panel 3 reads as a uniform blue tint, lacking dark falloff and warm practical light pools).
   - Composition dead space (the oversized bare tabletop and blank pink wall in panel 4).


## Blind run 1 (1 = now, 2 = A, 3 = B)
1. **Scores**
- 1.png: 5.5/10
- 2.png: 6.5/10
- 3.png: 4.5/10

2. **Ship first / last**
- First: **2.png** — Breaks up primitive flatness without muddying readability, decided by the grained wood plinth and stone pillars in the day kitchen.
- Last: **3.png** — Pasted-on atmosphere breaks scale and muddies the frame, decided by the blotchy wall shadow in the full-house view and thick fog over the night patio.

3. **Faults (worst first)**
- **1.png**
  1. Untextured wood plinth and tabletop (bottom of all panels) look cheap and plastic.
  2. Uniform navy tint over the upstairs room (night panel) is flat and muddy.
  3. Identical terracotta roof tiles and checkered patio (full-house, patio) look procedurally repeated.
  4. Bare, evenly lit wallpaper (full-house backdrop) is airless.
  5. Smooth plaster walls and solid-colored stone pillar blocks (kitchen, frame) read as raw primitives.
  6. Night footprints (kitchen floor) look pasted on.
- **2.png**
  1. Faint rectangular glass/frame outline around the kitchen opening (day, night panels) looks pasted-on.
  2. Wispy white fog over the plinth and fountain (night panel) reads as a cheap overlay.
  3. Uniform dark tint in the upstairs room (night panel) flattens depth.
  4. Roof tiles and checkered patio (all panels) remain mechanically repeated.
  5. Full-house wallpaper (right panel) stays flat and airless.
  6. Night footprints (kitchen floor) sit pasted on top of tile shading.
- **3.png**
  1. Giant blurry branch shadow on the full-house wallpaper (right panel) is wrong in scale and looks like a dirty stain.
  2. Thick cottony fog across the fountain, patio, and plinth (night panel) is cheesy and muddies the foreground.
  3. Overscaled, streaky wood grain on the plinth (all panels) looks dirty for miniature scale.
  4. Faint rectangular glass/frame line around the kitchen opening (day, night panels) looks pasted-on.
  5. Heavy vignette and dark grime along the base (night panel) muddy the palette.
  6. Repeated roof tiles and checkered patio clash with the dirty overlays.

4. **Same game?**
Same game. Only finish and atmosphere shift.

5. **Noticeable at phone size?**
- 1 vs 2: No.
- 1 vs 3: Yes.
- 2 vs 3: Yes.

6. **Most important change to 2.png**
Remove the pasted-on kitchen frame outline and bottom fog, and replace the uniform night wash with motivated warm interior light falloff and deeper shadowed corners.


## Blind run 2 (1 = B, 2 = A, 3 = now)
1. **Scores:** 1.png: 4.5/10 | 2.png: 6.5/10 | 3.png: 6/10.

2. **Ship / Last:**
   - **Ship:** 2.png — keeps tactile wood and stone grain without muddying the air, decided by the clean wallpaper and grained plinth in panel 3.
   - **Last:** 1.png — dirty overlays and cheesy effects wreck readability, decided by the muddy wall blotch in panel 3 and milky patio fog in panel 2.

3. **Faults (worst first):**
   - **1.png:**
     - Giant muddy blotch on the panel 3 wall reads as a dirty stain, not shadow.
     - Thick, cheesy milky fog pasted across the panel 2 patio and plinth.
     - Coarse, oversized wood grain on the plinth and table looks dirty and wrong in scale.
     - Grime overlay muddies the kitchen tiles and plaster walls.
     - Flat blue night wash in panel 2; eaves bulbs and left lantern cast no light.
     - White footprints in panel 2 look pasted on.
   - **2.png:**
     - Flat blue night wash in panel 2; string lights and lantern fail to illuminate nearby surfaces.
     - White footprints in panel 2 look like pasted-on stickers.
     - Faint fog smear along the panel 2 plinth looks smudgy and accidental.
     - Sunbeam patch on the panel 1 kitchen floor looks hard and synthetic.
     - Uniform procedural grain on the panel 2 left sky looks cheap.
     - Repeated rosette wallpaper in panel 3 feels flat.
   - **3.png:**
     - Smooth, untextured plinth, beams, and roof tiles read as cheap plastic.
     - Flat blue night wash in panel 2 with dead, non-emitting lights.
     - Pasted-on white footprints in panel 2.
     - Smooth tabletop under the house looks synthetic.
     - Harsh sunbeam patch on the panel 1 kitchen floor.
     - Sterile, overly smooth plaster walls kill any uncanny mood.

4. **Same game?** Same game; 2.png is a cleaner surface pass, not a different visual identity.

5. **Phone-size difference:**
   - 1 vs 2: Yes
   - 1 vs 3: Yes
   - 2 vs 3: No

6. **Most important change to 2.png:** Replace the flat blue night wash in panel 2 with real contrast—deepen room shadows, make the lantern and eaves bulbs cast warm localized pools, and ground the footprints in that lighting.
