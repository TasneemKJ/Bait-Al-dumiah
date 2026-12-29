# Attack: every-dot-second

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A dollhouse game for the phone, seen at night. Pictures 1, 2 and 3 are the same scene at the phone's own screen size (1179 x 2556, held 30 cm from the eye), drawn in three ways; only the drawing of edges differs. Before everything else put the three in order, from the most pixelated or jagged to the cleanest, with a mark from 0 to 10 for each, and name in each the places where steps, dots or broken thin lines are still seen (hair, spectacles, arches, lattice, carpet, bulbs). Then the rest, short.

## Pictures
1. 1.png (7c8e1c4a2279)
2. 2.png (0840d197f292)
3. 3.png (89c9b6c4b080)

## The attack
### Edge-Drawing Order (Most Jagged to Cleanest)

1. **[3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-yUnB7Y/3.png) — 3/10 (most pixelated/jagged):** Severe stair-stepping and isolated 1-pixel dots across the entire frame. **Lattice:** heavy stair-stepping along every vertical and horizontal bar. **Bulbs:** jagged, dotted catenary wire and hard stepped bulb silhouettes. **Arches:** raw sawtooth edges on both upper and lower curved beams. **Hair:** noisy, speckled pixel edges on the boy’s bangs and girl’s braids. **Spectacles:** broken, dotted dark rims. **Carpet:** aliased stair-steps along the diagonal rug edges and noisy, shimmering weave pattern.
2. **[2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-yUnB7Y/2.png) — 5.5/10 (middle):** Partially smoothed, yet still visibly stepped at 30 cm. **Lattice:** obvious 1-pixel steps along the dark brown grid bars. **Bulbs:** wire still shows dotted breaks and hard specular steps around bulbs. **Arches:** noticeable stair-stepping along both curved arch undersides. **Hair:** grainy, dotted silhouette pixels on both characters’ hair. **Spectacles:** thin rims still fragment into dark dots. **Carpet:** jagged diagonal borders and speckled geometric pattern.
3. **[1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-yUnB7Y/1.png) — 8/10 (cleanest):** Smooth anti-aliasing removes ~95% of hard steps, though slight softening dulls thin contrasts. Residual artifacts remain on **carpet** (faint diagonal stepping on the front border), **hair** (minor speckling along the girl’s braid edges), **arches** (subtle stepped pixels on the lower arch curve), and **bulbs** (softened, slightly faded wire contrast); **lattice** and **spectacles** are mostly clean with only tiny residual corner dots.

---

### 1. Verdict
Cut it: this looks like a lifeless, unplayable 3D furniture-pack render with uncanny stare-dead dolls, broken lighting, and zero interactive affordance, not a premium mobile game.

### 2. Worst Issues (Worst First)
- **All, girl (bottom floor) & boy (top floor) — Faces (only 2 faces exist, not 10):** Both read as **porcelain dolls**, not humans; oversized glossy bead eyes locked in a dead forward stare, spherical cheeks, and expressionless tiny mouths decide it.
- **All, both characters:** Frozen front-facing A-pose mannequins doing nothing in their rooms, radiating uncanny stillness.
- **All, entire frame:** Zero UI, zero buttons, zero prompts, zero tap affordances—nothing tells a player this can even be played.
- **All, bottom 18%:** Huge empty brown wood slab wastes prime thumb-zone screen space.
- **All, both rooms:** Bright, flat midday-like interior fill contradicts the pitch-black night windows and lit string lights.
- **All, under both characters’ feet:** Flat yellow spotlight/selection circles painted on the rug and tile look cheap and game-engine-pasted.
- **All, top floor:** Purple desk chair faces *away* from the sewing table, backrest against the desk.
- **All, gable & sky:** Smudgy low-res storm-cloud backdrop looks pasted behind crisp 3D geometry with zero atmospheric blend.
- **All, roof:** Chimney is an untextured beige block with no flue, mortar, soot, or flashing.
- **All, gable attic:** Wooden lattice railing sits flush against a blank wall with no balcony or opening behind it.
- **All, gable:** Crescent moon hangs directly in front of the lattice bars, cluttering the silhouette.
- **All, top right:** Gable clock is sliced in half by the screen edge.
- **All, right column:** Adjacent rooms (door, lamp, pink rug, pot) are awkwardly cropped mid-object.
- **All, string lights:** Glowing bulbs cast zero warm light pools or bounce onto the gable wall directly behind them.
- **All, both windows:** Identical copy-pasted blue cypress-tree cutout in both upper and lower windows.
- **All, kitchen counter:** Girl’s chin barely clears the counter—she cannot realistically reach the sink or stove.
- **All, kitchen stove:** Pink kettle is larger than the girl’s head; green tin canister nearly equals the sink’s width.
- **All, top wall:** Pegboard thread spools are half the size of the boy’s head.
- **All, kitchen:** Mint chair on the right is jammed between table, counter, and girl with no legroom.
- **All, courtyard:** Octagonal fountain has flat blue polygon water with no ripples, reflection, or active spout spray.
- **All, exterior left:** Vine leaves look like flat pasted cards clipping into the left column.
- **All, characters & props:** Weak, mushy contact shadows make the brown box, chairs, and characters feel lightly floated.
- **3.png & 2.png, arches/lattice/bulbs/hair/spectacles/carpet:** Harsh aliasing, stair-stepping, and dotted thin lines destroy the miniature polish.

### 3. Logic
- **Light vs. hour:** Pitch-dark night outside, yet both rooms glow with bright, directionless ambient light despite having no visible ceiling fixtures inside either main room.
- **Circulation:** No stairs, ladder, or interior door connects the two floors; the boy is trapped upstairs.
- **Scale:** Giant kettle, giant thread spools, tiny dining table, and counter-height residents violate a single consistent miniature scale.
- **Usage:** Desk chair faces backward; wooden floral vase sits right next to open stove burners; decorative balcony lattice guards a solid wall.

### 4. Mechanics and Drawing Faults
- **Frozen figures:** Both dolls stand identically rigid facing the camera instead of interacting with props.
- **Occlusion & clipping:** Front striped arches cut across both windows and hide the right-room lamps; left vine clips into the front pillar; girl’s dress crowds/overlaps the right mint chair.
- **Cut off:** Clock, right rooms, and left vine are crudely clipped by the viewport edges.
- **Tap/UI failure:** No visible interactive controls, HUD, or clear tappable highlights exist (only ambiguous yellow floor rings).

### 5. Consistency
- **[1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-yUnB7Y/1.png) vs. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-yUnB7Y/2.png) & [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-yUnB7Y/3.png):** Scene objects, poses, and framing match, but edge rendering shifts markedly—`3.png` breaks thin lines (spectacles, wire, lattice) into stepped dots, `2.png` partially smooths them, and `1.png` softens edge contrast noticeably (especially along the string-light wire and bottom-left pillar trim).

### 6. Visuals Score & Classification
- **Visuals:** **4.5/10** (`1.png`), **3.5/10** (`2.png`), **2.5/10** (`3.png`) — nowhere near the 7/10 pay bar.
- **With text covered:** **1.png: APP**, **2.png: APP**, **3.png: APP** (reads as a static 3D interior/toy viewer, not a game).

### 7. Three Changes to Build Today
1. **Relight for real night:** Drop ambient fill by ~60%, add visible warm practical lamps in each room plus point-light bounce under the string bulbs, and bake crisp contact AO under every foot and furniture leg.
2. **Break the dead doll pose & fix layout:** Pose the boy seated at the sewing machine (turn the purple chair 180°) and the girl interacting with the table/stove, replace the painted yellow floor rings with subtle diegetic hover/selection cues, and rescale the kettle, spools, and counter to match character height.
3. **Ship `1.png`’s edge pipeline with sharpening & tighten framing:** Use `1.png`’s anti-aliasing with a mild unsharp pass to preserve thin-line contrast (wire, spectacles), crop out the dead wood bottom slab, and frame the full dollhouse cleanly without slicing the clock or side rooms.

## What we did
(1.png was build 26 stretched as the phone does it, 2.png the very fine picture, drawn with twice the dots each way and averaged, 3.png the new one.)
- The order (build 26 cleanest, the very fine one in the middle, the new one last): NOT SETTLED, two judges against each other. Each edge of 2.png is the average of eight and more samples, so a judge who puts it under a stretched picture is marking softness. The blind reader and the measure go the other way.
  The owner had already called 1.png's drawing "very pixelated" on the phone itself. Their phone decides: the next build.
- Everything else is about the design and the same in all three: told to the owner, nothing built (A9).
