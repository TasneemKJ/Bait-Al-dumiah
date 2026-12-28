# Attack: fresnel-rim

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left before, right after. The change: a thin edge of cool light on the dolls, on the side facing a light behind the house on the right; faint by day, clearer at night. Dolls are handmade matte bisque porcelain with wool hair and linen clothes. Pictures are enlarged several times.

## Pictures
1. 2026-12-27-fresnel-rim-before-after.jpg (f6b10b869977)

## The attack
### 1. Verdict
Cut this pass: the "rim light" in [1.jpg](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-7eqRXH/1.jpg) is an unoccluded, view-angle fresnel halo pasted onto three stiff, dead-eyed dolls in a brightly lit room that never reads as night, ruining the matte bisque and wool read instead of selling a world light.

### 2. Worst Issues (Worst First)
1. **1.jpg, right bottom-left (boy's inner thighs):** Cool rim light illuminates the *inner* right edge of his left leg through his own right leg—textbook unshadowed fresnel shader bug.
2. **1.jpg, right bottom-left & bottom-right (whole scene):** Supposed "night" panels are bathed in warm, shadowless indoor light; the cool blue rim clashes with the warm pink dresser behind them.
3. **1.jpg, right top (braided girl's right shoulder):** Rim glow brightens the sleeve *behind* her thick right braid, ignoring that the braid blocks a right-side light.
4. **1.jpg, right top (head/shoulder edge):** The day rim reads as a faint, fuzzy airbrush/alpha-bleed halo (barely visible even magnified) that will vanish or look like JPEG haloing at mobile scale.
5. **1.jpg, right bottom-left & bottom-right (dark wool hair):** Adding cool grey-blue to dark curls makes wool look chalky, dusty, and poorly keyed—like a green-screen matte fringe.
6. **1.jpg, bottom-left (boy's left temple, both sides):** A bright cream blotch cuts into his dark hair above the glasses arm—broken hair mesh, clipping, or background bleeding through.
7. **1.jpg, top (braided girl's shoulders, both sides):** Hard dark crease seams cut straight across the linen sleeves like plastic ball-jointed action-figure pegs.
8. **1.jpg, bottom-left & bottom-right (both standing dolls):** Rigid, lifeless A-pose arms and blocky, mitt-like splayed hands scream unposed mannequin/avatar rig.
9. **1.jpg, right bottom-right (bun girl's right cheek):** Cool light rims her cheek directly *under* a massive hair bun that should cast a hard shadow over it.
10. **1.jpg, bottom-right (bun girl's forehead/cheeks):** Thin corkscrew hair tendrils float like 2D dark scribbles with zero contact shadow on the bisque skin.
11. **1.jpg, top (braided girl's forehead hairline):** Jagged dark pixel aliasing and stray dark specks float on the forehead skin near her left brow.
12. **1.jpg, bottom-left (boy's right hand / dresser knob):** His fingertips create an ugly tangent right against a shiny brass dresser knob behind him.
13. **1.jpg, bottom-left (boy's glasses):** Wire frames float with zero contact shadow on the nose or cheeks, and the temples melt awkwardly into the hair.
14. **1.jpg, bottom-left & bottom-right (ankles):** Both standing figures are cropped above the feet, leaving them visually suspended in front of furniture.
15. **1.jpg, bottom-left (boy's overalls):** Blocky low-res dithering on the fabric, illegible white bib embroidery, and flat white waist dots that look like noise.
16. **1.jpg, top (braid ends):** Ribbon knots are muddy and the loose wool tassels dissolve into noisy brown static.
17. **1.jpg, all panels (backgrounds):** Heavily smeared, banded blur on the dresser and walls, yet the brass knobs stay weirdly crisp with warm top-left highlights.
18. **1.jpg, all panels (eye catchlights):** Every eye has a fixed upper-left warm catchlight and zero cool secondary catchlight from the new right-side light.

**Face Zoom-In (only 6 faces exist in 1.jpg—3 dolls before/after, not 10):**
- **Top braided girl (before & after):** Reads as a **mass-produced vinyl toy doll**, not human or handmade bisque. Decided by the **eyes** (glassy dark orbs staring blankly) and **pinched, lipless mouth**.
- **Bottom-left boy (before & after):** Reads as a **stiff plastic doll / borderline robot**. Decided by the **dead, flat dark eyes** behind the glasses and the **featureless button nose/pursed mouth** on a chinless sphere.
- **Bottom-right bun girl (before & after):** Reads as a **CG vinyl doll**. Decided by the **oversized glossy dark eyes** looking off-axis and the **airbrushed balloon cheeks** meeting a tiny pursed mouth.

### 3. LOGIC
- **Unmotivated indoor rim:** A light "behind the house on the right" cannot wrap around dolls standing indoors in front of a solid dresser with no window, no cool spill on the dresser top, and no cool reflection on the brass knobs.
- **Daylight "night":** Ambient fill on the bottom panels is still bright warm interior light; night cannot be faked by turning up a blue rim slider.
- **Wrong material response:** Matte bisque porcelain and raw wool scatter light softly and hold micro-texture; a smooth, glowing cyan-white edge belongs to glazed ceramic or wet plastic.

### 4. MECHANICS AND DRAWING FAULTS
- **Self-occlusion failure:** The rim shader lights interior silhouettes (boy's inner left thigh, braided girl's shoulder behind her braid, bun girl's cheek under her bun).
- **Hair/mesh clipping:** Background/cream artifact punches through the boy's left temple hair.
- **Broken anatomy/rigging:** Sewn linen sleeves split like articulated doll joints (top); frozen A-pose hands cropped near frame edges (bottom); no ground contact visible.
- **Zero interactive affordances:** No buttons, HUD, or tappable cues exist anywhere in the frame.

### 5. CONSISTENCY
- **Before vs. After (1.jpg left vs. right):** The rim is an invisible pale smear on the top doll but a harsh, chalky blue-grey band on the bottom dolls' hair and trousers.
- **Top vs. Bottom panels (1.jpg):** The top doll uses warmer, softer skin/linen shading than the cooler, pinker skin on the bottom two dolls; the dresser background is reused between bottom-left and bottom-right at mismatched scales/crops.

### 6. Score & Classification
- **Visuals: 4.5 / 10** (below the 7/10 pay threshold; reads as an unfinished shader test on a toy-customizer asset).
- **1.jpg: APP** (looks like a 3D doll-maker preview screen, not a game).

### 7. Three Changes to Build Today
1. **Replace view-fresnel with shadow-mapped directional rim + wool/bisque roughness mask:** Compute rim from an actual right-back directional light (`max(0, dot(N, L))` attenuated by the directional shadow map so braids, buns, and legs self-occlude), multiply by a tight grazing term, and clamp specular/rim on wool hair to a warm-tinted, fiber-broken edge instead of flat blue-grey.
2. **Tie the room to the hour:** Drop ambient/key exposure 40–55% and shift ambient fill cooler in night shots, add a matching cool bounce on the right side of the dresser and brass knobs, and cast soft grounded contact shadows from the dolls onto the dresser/floor.
3. **Fix the asset/rig tells before lighting:** Patch the hair-cap hole at the boy's left temple, weld the top girl's shoulder-seam crease into continuous linen, break the bottom dolls out of A-pose with relaxed elbows/wrists, and add subtle bisque surface grain plus soft shadow under the glasses and hair tendrils.

## What we did
Asked for: fresnel rim light. Marks given blind, one large doll at a time: at night new 8 and 8, old 7 and 7; by day old 8 and 8, new 6 and 7
(in one of the two day answers the judge pointed at the wrong side, so it could hardly see the change).
- 1, 3, 9 (light on the inner leg, behind the plait, under the bun): true. The edge is worked out from the surface alone and does not know what stands
  in the light's way. It would take a second shadow map. Told to the owner, not built.
- 2 and LOGIC (a cool light indoors, a bright night): the cool light at the back of the house was there before and lights the room too; how bright the
  night is, is the owner's (LIGHTS.md §3). Not changed.
- 4 (hardly seen by day): on purpose. A light behind one hardly shows in a sunny room; stronger, it was marked down as an outline.
- 5 (hair chalky): lowered to a seventh of white after our own look; what is left is the light's blue at night. Accepted.
- 6, 7, 8, 10 to 17 (temple, shoulder joints, pose, tendrils, glasses, crops): the same in the picture before. Not part of this change. The crops are ours.
- 18 (no second light in the eyes): on purpose, eyes have no edge.
- CONSISTENCY: day and night differ on purpose. The score is for the dolls as a whole, which were not changed.
Found before this by blind votes and fixed: every lamp gave an edge, so a doll was lit from both sides (new 21 and 17 against 24 and 23 of 30).
