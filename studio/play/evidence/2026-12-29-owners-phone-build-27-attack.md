# Attack: owners-phone-build-27

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A real screenshot from the player's own iPhone (1170 x 2532) of a cozy Arabic dollhouse game at night, in play. The house is zoomed in: a sewing room above, a kitchen below. The dark labels are the game's buttons, in Arabic: buttons counter, 'the moon room' (a hint), 'day 2' with a lantern, the thing in the hand ('the warped record'), a bell to call the doll Noor, two keys ('the house', 'more'). The player has said twice that the game looks pixelated on the phone. Say first what makes it look pixelated, noisy or low resolution, and where; then the rest.

## Pictures
1. 084eea30-image.png (e043d2585f45)

## The attack
### Why It Looks Pixelated, Noisy, and Low-Resolution

The player is right. In [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-ulWvDq/1.png) (1170×2532), the HUD is rendered at sharp native Retina resolution while the zoomed-in dollhouse scene behind it is visibly upscaled (~2× soft-pixel step across the scene) and smothered in coarse, muddy speckle noise. That sharpness mismatch makes every flaw jump out on an iPhone screen:
- **Coarse grain/speckle noise** coats all dark and midtone surfaces: the boy’s overalls and hair, the sewing machine, both brown wooden floor boxes, the dark night sky in both windows, the oven grille, and the riveted floor beams.
- **Bilinear blur and stair-stepped edges** show on the diagonal wooden arch beams, the purple rug pattern, the kitchen floor tiles, the curtain stripes, the yarn balls, and the framed flower art.
- **Mushy, soft character silhouettes** around the boy’s hair/glasses and the girl’s braids/dress look low-res directly beside the razor-sharp `الأسطوانة المعوّجة` pill and `غرفة القمر` badge.

---

### 1. Verdict
Cut it: a flatly lit, visibly upscaled dollhouse with lifeless A-pose vinyl dolls and four clashing HUD styles does not clear the bar for a premium mobile game.

---

### 2. Worst Issues (Worst First)
1. **1.png, whole scene:** Zoomed-in low-res canvas + heavy speckle noise directly behind razor-sharp native UI screams cheap upscaling.
2. **1.png, both rooms:** Night sky outside both windows, yet bright, milky overcast-daylight fill inside with zero turned-on lamps—completely kills atmosphere.
3. **1.png, kitchen bottom-center:** The `الأسطوانة المعوّجة` pill sits directly on top of the girl’s shoes and ankles.
4. **1.png, kitchen right-center (girl face — 1 of 2 faces):** Looks like a creepy porcelain/vinyl doll, not human—wide glassy eyes staring dead-on at the camera, waxy skin, rigid A-pose arms.
5. **1.png, sewing room right (boy face — 2 of 2 faces):** Looks like a stiff resin doll, not human—vacant side-stare, waxy face, frozen arms; his glasses rim warps past his right cheek. *(Only 2 faces exist in 1.png.)*
6. **1.png, sewing room bottom-right & kitchen bottom-left:** Identical open brown wooden box with the same white lump inside is copy-pasted into both rooms.
7. **1.png, sewing table & kitchen wall:** Identical blank dark-grey framed rectangle appears in both rooms like a missing-texture placeholder.
8. **1.png, top-right HUD:** `غرفة القمر` overlaps the right end of the thread-spool rack and clips a round framed wall piece.
9. **1.png, bottom-right HUD:** The `المزيد` key is noticeably larger than the `البيت` key, and both float unframed over wood trim while the bell on the left sits inside a bordered circle.
10. **1.png, all HUD:** Four unrelated UI styles coexist—gold-bordered boxes (`٦٤ زراً`, `نور`, `البيت`, `المزيد`), borderless dark boxes (`اليوم ٢`, `غرفة القمر`), a dashed pill (`الأسطوانة المعوّجة`), and bare floating icons (the keys).
11. **1.png, sewing room center:** The purple chair faces away from the camera, blocking the sewing table and towering taller than the boy.
12. **1.png, kitchen upper-right:** The dark wooden cutaway arch slices across the top of the window curtain and hides the rightmost shelf jar.
13. **1.png, kitchen counter center:** The green tin’s round lid stands straight up at 90° with no visible hinge or support.
14. **1.png, kitchen counter right:** Tall pink flowers in the vase sit directly in front of a framed pink-flower painting, creating a tangled silhouette.
15. **1.png, bottom-right key:** The pink notification dot on the `المزيد` key bleeds up into the stone courtyard floor.
16. **1.png, bottom-left HUD:** The circular bell badge awkwardly overlaps the top border of the `نور` label box.
17. **1.png, top-left HUD:** `٦٤ زراً` is cramped against its button icon, while `اليوم ٢` below it uses tiny, low-contrast grey text.
18. **1.png, kitchen left:** The mint dining chair is jammed against the counter with the brown floor box blocking its front legs.
19. **1.png, kitchen counter left:** The sink is a flat, paper-thin oval with no basin depth.
20. **1.png, both rooms:** Bright circular selection rings under both dolls’ feet break the handcrafted miniature illusion.

---

### 3. LOGIC
- **Light vs. hour:** Deep blue night outside, zero interior light sources turned on, yet uniform daytime brightness everywhere inside.
- **Scale:** The boy’s head barely clears the purple chair back; the pink kettle is wider than the kitchen sink; biscuits rival the girl’s hands.
- **Gravity & placement:** The green tin lid stands upright at 90° unsupported; an identical mysterious open box sits randomly on both the sewing rug and kitchen floor.

---

### 4. MECHANICS AND DRAWING FAULTS
- **HUD occlusion:** `الأسطوانة المعوّجة` covers the girl’s feet; `غرفة القمر` covers the spool rack and wall art; `٦٤ زراً` and `اليوم ٢` cover the left sewing-room curtain.
- **Depth/cutaway clash:** The kitchen’s foreground arch beam cuts across the wall shelf jars.
- **Frozen figures:** Both dolls are locked in identical rigid A-poses with zero weight shift or interaction with the room.
- **Tap ambiguity:** Unframed floating keys (`البيت`, `المزيد`) with mismatched sizes and separate text labels below make hit-target bounds unclear.

---

### 5. CONSISTENCY
Only [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-ulWvDq/1.png) was provided, so no cross-screenshot comparison exists. Internally, the screenshot breaks consistency across its four clashing HUD styles, mismatched bottom key sizes, and duplicated props (brown open box and blank framed rectangle) across both rooms.

---

### 6. Visuals Score & Verdict
- **Visuals:** **4 / 10** (nowhere near the 7/10 paid threshold).
- **1.png (text covered):** **GAME** (reads as a dollhouse game, but an unfinished prototype).

---

### 7. Three Changes to Build Today
1. **Fix resolution and kill the noise:** Render/export the zoomed-in house at full Retina DPR (matching 1170px width at max zoom, no 2× upscaling) and strip or cut the coarse speckle/grain pass by at least 80%.
2. **Light it like actual night:** Drop ambient fill ~55%, cool shadows to deep slate-indigo, and add warm practical pools (a lit sewing-table lamp, a warm kitchen pendant/stove light, warm rim light on the dolls).
3. **Unify and dock the HUD:** Standardize every button to one chrome language (matching dark plum fill, uniform 1px gold border, equal-sized icons inside containers) and move `الأسطوانة المعوّجة` into a dedicated bottom tray so no HUD covers the dolls or props.

## What we did
- Low resolution behind sharp buttons, and coarse grain: TRUE, both measured (PENDING.md, "Analyze it"). Told to the owner with a proposal, not built yet.
- The label of the thing in the hand over Lina's feet, "the moon room" over the spools: true in this picture; told, not built (A9).
- Night as bright as day, and dolls that stand: true, said before; told, not built.
- Button styles, key sizes, props in both rooms, scale, chair, sink, rings: opinions on the design; accepted as noted, not part of this ask.
