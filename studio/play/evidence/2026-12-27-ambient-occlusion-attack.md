# Attack: ambient-occlusion

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game: a handmade dollhouse, code-drawn 3D. Screens: pouring tea, the kitchen by day, the first night, the whole house.

## Pictures
1. game-tea-pour.png (c2a320e3e519)
2. game-first-room.png (5a57b9239829)
3. game-first-trail.png (c4bb96041776)
4. game-whole-day.png (2e8753ac8456)

## The attack
### 1. Verdict
Cut it: this reads as a lifeless procedural 3D diorama wrapped in a habit-tracker UI, broken by unreadable staging, dead-eyed peg dolls, and basic spatial errors that no mobile player will pay for.

---

### 2. Worst Issues (Worst First)
1. **3.png, bottom text vs. room:** Orders you to "touch the little visitor" by the door, but the door is cropped off-screen right and no visitor exists in the frame.
2. **3.png, kitchen floor:** Flat white cartoon footprints are pasted over 3D tile, running straight under Lina’s shoes and table legs like cheap stickers.
3. **1.png, teapot front & left:** White polygonal clipping/z-fighting patch on the teapot belly, a stray white rectangle poking behind its handle, and an unexplained gold bump on its upper-right shoulder.
4. **1.png, both mugs:** Faceted low-poly rims with dark seam cracks/z-fighting along the inner lip; floating orange rings hover inside empty cups with zero tea, steam, or mint.
5. **2.png, top-left card:** A massive productivity-app ticket card (`A FRIEND WITH A LOOSE SEAM`, `1 / 3`) swallows the roof and upstairs window, screaming to-do app instead of game.
6. **2.png & 3.png, bottom-left:** Two mismatched gold keys sit side by side—one unlabeled, one over `House`—with no count, state, or tap affordance.
7. **4.png, right exterior stairs:** Stairs have no railing and climb straight into a solid blank side wall with no doorway.
8. **4.png, full frame:** Over 60% of the phone screen is dead void (blank pink wallpaper above, stretched brown planks below).
9. **2.png & 3.png, lower third:** Nearly 40% of the screen is empty brown wood floor.
10. **1.png, top & bottom:** Awful camera framing puts the upstairs purple rug and a bolted wooden beam across the top third and empty tile across the bottom third.
11. **3.png, kitchen lighting:** Claims "Night has fallen," yet the kitchen and its window stay nearly daytime-bright with no lit interior lamp, while upstairs gets a murky blue tint.
12. **2.png, 3.png, 4.png, all characters:** Every figure is frozen in the exact same dead-ahead mannequin stance across day and night, never turning toward furniture, tasks, or each other.
13. **2.png, upstairs boy’s arms:** Segmented dowel arms with detached-looking ball hands hang stiffly like a creepy wooden automaton.
14. **4.png, roof vs. living room:** The chimney sits over the left sewing room while the fireplace is in the right living room.
15. **4.png, interior walls:** Zero doorways connect any of the four rooms; characters are trapped in boxes.
16. **1.png, table & props:** Mugs, tray, and table legs cast zero contact shadows, making everything look pasted onto the wood and tile.
17. **4.png, dollhouse base:** The house floats visually on the brown wood surface with almost no grounded ambient occlusion.
18. **3.png, kitchen corners:** Faint white wireframe/selection bracket lines bleed along the left pillar and lower-right floor corner.
19. **2.png, kitchen left chair:** A brown crate sits directly in front of the chair, blocking it.
20. **4.png, living room:** A comically oversized floor lamp towers taller than the residents and crowds the arched back door and fireplace.
21. **1.png, tabletop front edge:** Nine white fringe ticks poke out of the wood edge while the runner they belong to is buried under the tray.
22. **2.png, `Lina` pill:** Floats across the floor/patio boundary, visually detaching from the character.

**Face Audit (only 3 unique characters / 7 appearances exist across all 4 screens—not 10):**
- **Upstairs boy (`2.png`, `3.png`, `4.png`):** Wooden doll/robot. Decided by: pinprick dot eyes behind round wire frames, zero nose/mouth, and segmented ball-jointed arms.
- **Lina (`2.png`, `3.png`, `4.png`):** Plastic/wooden doll. Decided by: spherical featureless head, tiny bead eyes, missing nose, and dead front-facing stare.
- **Bedroom girl (`4.png`):** Identical doll clone. Decided by: same featureless sphere head, dot eyes, and rigid front-facing pose.

---

### 3. LOGIC
- **Architecture:** No doors between rooms; exterior stairs dead-end into a solid wall; chimney is on the wrong side of the house from the fireplace.
- **Light vs. time:** In `3.png`, night has fallen, yet the kitchen window glows near-daylight grey and the room is fully lit without a lamp; string lights and the outdoor lantern emit almost no real spill.
- **Scale:** The living-room lamp (`4.png`) dwarfs the humans, and the pink bed mattress is nearly chest-high on the bedroom girl.
- **Cause & effect:** Footprints appear under Lina (`3.png`) and a visitor knocks, yet nobody moves, looks, or reacts. `1.png` is titled "Lina's mint tea" with neither Lina nor mint present.

---

### 4. MECHANICS AND DRAWING FAULTS
- **Broken prompt/tap:** `3.png` instructs "touch the little visitor" while the visitor and door are off-screen.
- **Clipping/z-fighting:** `1.png` teapot belly polygon patch, stray white backing tab, and dark mug-rim cracks; teapot overlaps the back rim of the oval tray.
- **Frozen figures:** Zero idle, turn, or posture change between `2.png`, `3.png`, and `4.png`.
- **Contact/order:** `1.png` objects lack contact shadows; `3.png` footprints draw flat over 3D floor geometry and under Lina’s shoes; `3.png` shows stray white corner-frame lines.

---

### 5. CONSISTENCY
- **Kitchen table (`1.png` vs. `2.png`/`3.png`/`4.png`):** `1.png` has a large gold-and-mint tray, mint teapot, and two identical cream mugs; `2.png`/`3.png`/`4.png` have no tray, no teapot (kettle is pink on the stove), one white cup, one teal cup, and a pastry plate.
- **Kitchen floor (`1.png` vs. `2.png`/`3.png`):** Bold sage 8-point star tiles in `1.png` versus faint, washed-out grey-blue tiles in `2.png`/`3.png`.
- **Upstairs rug (`1.png` vs. `2.png`/`3.png`/`4.png`):** Runs flush to the front beam in `1.png`, leaves a wide bare floor margin in the other three.
- **HUD chrome (`2.png` vs. `3.png` vs. `1.png`):** `House` pill and bell invert from cream (`2.png`) to dark navy (`3.png`); book icon moves from inside the quest card (`2.png`) to a standalone top-left button (`3.png`); sound/pause pill exists only in `1.png`.

---

### 6. Score & Classification (Text Covered)
**Visuals: 3.5 / 10** (far below the 7/10 paid threshold).
- **1.png:** APP (flat instruction card + sterile CAD mug view).
- **2.png:** APP (giant checklist card + two mystery key icons over a static render).
- **3.png:** APP (dark-mode modal dialog over an unlit, cropped diorama).
- **4.png:** GAME (weak toy-catalog showcase, but readable as a dollhouse game without the app chrome).

---

### 7. Three Changes to Build Today
1. **Fix framing and camera targeting:** In `4.png`/`2.png`/`3.png`, zoom the orthographic/perspective camera so the house fills 75–80% of screen height (cut the 60% void); in `3.png`, auto-pan and center the camera on the living-room door with the visitor actually rendered there; in `1.png`, tilt down 15° and zoom 1.4× onto the tray so the upstairs rug and empty floor disappear.
2. **Replace flat lighting with baked AO + real night light sources:** Add soft contact-shadow quads under every prop, character, and the house plinth; at night (`3.png`), darken exterior windows to deep indigo, drop ambient light by 60%, and drive room visibility from warm point lights on the stove/lamp/string lights.
3. **Unify props and kill the app-card UI:** Sync the kitchen table mesh between `1.png` and `2.png` (same tray, teapot, mugs), fix the teapot/mug mesh normals and add actual rising tea liquid + steam particles in `1.png`, replace the oversized `2.png` ticket card with a compact diegetic speech bubble above Lina, and remove the duplicate mystery key icon.

## What we did
- Accepted in part: 16 (no contact shade in the tea scene). The table's legs have it now; cups, tray and pot can be moved, so they cast none. Told to the owner.
- Wrong: 17 (the house floats on the table): the base has its shade; the table itself is another picture behind the scene.
- Its change 2 asks for baked ambient occlusion: this is it. The real night light it asks for as well is told to the owner, not built.
- There before, not touched, already told to the owner: 2 (footprints), 3 and 4 (teapot, cups), 11 (night windows and lamps).
- There before, not touched (A9), listed for the next look turn: 1, 5 to 10, 12 to 15, 18 to 22, the faces, and the parts on logic, mechanics and consistency.
- The mark (3.5 of 10) is for the whole game; no gain is claimed from it.
