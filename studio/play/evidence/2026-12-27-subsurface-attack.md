# Attack: 2026-12-27-subsurface

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game drawn in code: a handmade dollhouse with porcelain dolls, looked into from the front. The pictures are square close views taken from the running game, without its buttons. 1 the parlor's floor lamp at night, 2 Lina by day, 3 the kitchen window by day, 4 Sami at night, 5 the garden plants by day, 6 the whole house at night. Light is meant to pass through skin, lampshades, curtains and leaves; wood, stone and brass are solid.

## Pictures
1. game-night-lamp.png (40ba08b3912e)
2. game-day-face.png (0286b18b4f34)
3. game-day-curtain.png (94b525640b61)
4. game-night-sami.png (9e1a404edc84)
5. game-day-leaves.png (8023f7c20ffc)
6. game-night-house.png (c162c9451ed3)

## The attack
**1. VERDICT**
Cut it: this looks like an unlit student prototype made of primitive capsules and tori that fails its core promise of translucent porcelain, fabric, and foliage.

**2. WORST ISSUES**
1. **2.png, 4.png — Lina & Sami's shoulders:** Puffed sleeves are detached cylinders with dark hollow tops gaping beside the torso—severed-toy horror.
2. **1.png — Lamp finial:** Bronze egg hovers in mid-air inside the open shade with no harp or spokes.
3. **3.png, 6.png — Room arch beams:** Twisted, pinched ribbons with broken shading cut across all four rooms.
4. **5.png — Exterior stairs:** Bottom step floats over empty air with no stringer or support.
5. **5.png — Garden lantern base:** Brass base flange hovers an inch up the pole while the shaft stabs into the ground.
6. **3.png — Right curtain & shelf:** Brown wooden shelf slices straight through the right curtain.
7. **3.png — Curtain tiebacks:** Floating brass hoops clip through stiff curtains without gathering them or touching the wall.
8. **2.png, 4.png — Doll necks:** Harsh dark horizontal seam rings look like decapitation cuts.
9. **2.png, 4.png — Hairlines & temples:** Sculpted hair clumps leave a dark flat band under Lina's bangs and jut jagged spikes into empty air at both dolls' temples.
10. **4.png — Sami's glasses:** Wire temples float past a missing left ear and hover above the right ear nub; no lenses.
11. **6.png — Bedroom window:** A cheap cartoon bedsheet ghost floats indoors, wrecking the handmade porcelain premise.
12. **1.png, 6.png — Fireplace:** Three identical flat cardboard flame cutouts sit in a matte black arch casting zero light.
13. **2.png, 4.png, 6.png — Skin shader:** Flat matte beige clay; zero porcelain glaze or promised light transmission.
14. **3.png — Curtains:** Opaque beige plastic slabs; zero daylight passes through.
15. **5.png — All foliage:** Thick opaque clay paddles and green marshmallow-pillow bushes; zero leaf translucency.
16. **1.png — Lampshade:** Muddy center smudge, paper-thin sawtooth top rim, zero light spill onto nearby walls.
17. **6.png — Night windows:** All three windows glow flat daytime blue-grey despite the dark night sky.
18. **4.png — Night lighting:** Sami's night close-up is lit as brightly and neutrally as daytime `2.png`.
19. **3.png — Kitchen sink:** Flat solid teal oval plate sitting *on top* of the counter; crude bent-pipe faucet with no handles.
20. **1.png — Parlor mirror:** Opaque matte putty disc with zero reflection.
21. **5.png — Potted flowers:** Pink plastic 5-petal blobs are glued directly onto the outside rims of terracotta pots.
22. **2.png — Kitchen stove & props:** Burners are thick rubber O-rings; utensil cup holds three raw sticks in a flat brown disc; buns have vertical white pegs.
23. **6.png — Kitchen floor & stove:** Unexplained white cartoon footprints, yellow floor ring, and a harsh purple-white stove starburst read like debug markers.
24. **4.png — Right shoulder tangent:** Brass sphere behind Sami perches right on his sleeve like an epiphyseal tumor.
25. **6.png — All three dolls:** Frozen front-facing mannequin poses with stiff, splayed arms.

**Faces (only 5 doll-face appearances across 3 characters exist, plus a ghost and teddy bear in 6.png—not 10):**
- **Lina (2.png, 6.png), Sami (4.png, 6.png), Teal-dress doll (6.png):** Cheap plastic toy dolls, not human and not fine porcelain. Decided by the identical featureless sphere head, lidless dot eyes, tiny pill nose, and painted U-mouth.
- **Ghost & teddy (6.png):** Flat clipart-style cartoon eyes/mouth; zero sculptural craft.

**3. LOGIC**
- **Chimney vs. fireplace (6.png):** Chimney sits on the upper-left roof while the fireplace is in the downstairs-right parlor.
- **Stairs to nowhere (6.png):** Exterior right stairs climb straight into a solid upper wall with no door, and no interior stairs connect the floors.
- **Blocked parlor door (6.png):** The parlor's arched interior door opens straight into the kitchen's stove and solid wall.
- **Daytime lantern (5.png):** Garden lantern glows bright yellow in full daylight.
- **Oversized key (5.png):** Gold key on the chest is nearly as wide as the sideboard.
- **No front entry (6.png):** House has no exterior door.

**4. MECHANICS AND DRAWING FAULTS**
- **Interpenetration:** Wooden shelf slices through right curtain (`3.png`); tiebacks stab through curtains (`3.png`); pink flowers clip into clay pots (`5.png`); teal rods clip behind vase (`1.png`); stray brown tab clips behind lampshade (`1.png`).
- **Floating geometry:** Lamp finial (`1.png`), bottom stair step (`5.png`), lantern base collar (`5.png`), stepping stones hovering slightly (`5.png`), stray brass loops peeking from wood seams (`3.png`, `5.png`).
- **Frozen figures:** All three characters in `6.png` stand identically dead-ahead with zero weight shift.
- **Affordances:** No UI buttons are shown, but the glowing footprints and stove flare in `6.png` are visually ambiguous—unclear whether interactive or decorative.

**5. CONSISTENCY**
- **Parlor right side (`5.png` vs `6.png`):** Wooden chest with giant gold key beside the pink sofa in `5.png` vanishes in `6.png`, replaced by the teal-dress doll.
- **Kitchen stove (`2.png` vs `6.png`):** Purple kettle and glowing starburst bottle in `6.png` are absent in `2.png`, which shows only a dull white hanging bulb/egg.
- **Kitchen counter (`3.png` vs `6.png`):** Green-and-gold canister next to the sink in `6.png` is missing in `3.png`.
- **Sami's desk (`4.png` vs `6.png`):** Giant purple spool tray and brass knob beside Sami in `4.png` do not exist behind him in `6.png`.
- **Day vs. night (`3.png`/`2.png` vs `6.png`/`4.png`):** Window glass brightness (`3.png` vs `6.png`) and character lighting (`2.png` vs `4.png`) fail to change with the hour.

**6. VISUALS SCORE & VERDICT**
**3.5 / 10** (nowhere near the 7/10 pay bar).
- **1.png:** APP (3D clip-art prop viewer)
- **2.png:** APP (avatar customizer thumbnail)
- **3.png:** APP (broken architectural preview)
- **4.png:** APP (avatar customizer thumbnail)
- **5.png:** APP (plastic diorama asset pack)
- **6.png:** GAME (reads as a dollhouse sim, barely)

**7. THREE HIGHEST-IMPACT FIXES TO BUILD TODAY**
1. **Implement real wrap-lighting / subsurface translucency and hour-driven lighting:** Add a wrap-diffuse + backlit transmission term in the fragment shader for porcelain skin (with subtle specular glaze), lampshades, curtains, and leaves; drive window glass color, exterior sky, and interior point lights (lamp, fireplace, lantern) from one day/night rig so night actually darkens rooms and lights cast warm pools.
2. **Fix the broken procedural meshes:** Cap and weld doll shoulders into the torso with spherical joints; add a brass lamp harp connecting finial to pole; replace the twisted ribbon arch beams with clean extruded arches; recess the kitchen sink with a boolean/ring wall; seat the lantern base flange and bottom stair step flush on the ground.
3. **Fix architectural & material honesty:** Move the chimney over the fireplace, cut an upper doorway at the stair landing, align or remove the parlor door, add real reflective environment cubemaps to the mirror and glasses, and replace marshmallow bushes with layered alpha-cutout or faceted leaf clusters.

## What we did
- Wrong: 13, 14 and 15 ("zero" light through skin, curtains, leaves). Against the old pictures 9 to 11% of the face views, 21% of the curtain view and 21% of the leaf view changed, and
  blind pairs picked the new skin and curtain each time and the new leaves in both runs that answered. It is quiet on purpose. Its change 1 asks for this very thing: it is in.
- Curtains, accepted in part: they were turned down by day because they outshone the window (188 against 158, now 173).
- 16: the "smudge" is the bulb's warmer patch: accepted as meant. The saw-tooth rim is the shade's old shape. Light on the walls near the lamp comes from the room lamp, there before.
- Told to the owner, not built: 17 (night windows a flat blue-grey) and 23 (footprints), both told before.
- There before, not touched (A9), listed for the next look turn: 1 to 12, 18 to 22, 24, 25, the faces, and the parts on logic, mechanics and consistency.
- The mark (3.5 of 10) is for the whole game; no gain is claimed from it.
- Sheet sent to the owner: 2026-12-27-subsurface-before-after.jpg.
