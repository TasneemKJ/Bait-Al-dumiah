# Attack: soft-shadows

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game: a handmade dollhouse, code-drawn 3D. Screens: pouring tea, the kitchen by day, the first night, the whole house. Look hardest at the shadows: direction, softness, grain, contact, anything that does not agree.

## Pictures
1. game-tea-pour.png (b21d1952ff20)
2. game-first-room.png (3dc943ec6174)
3. game-first-trail.png (7ce1d4f61fff)
4. game-whole-day.png (d62820327bf9)

The same screens, beside the old ones: 2026-12-27-soft-shadows-day.jpg, 2026-12-27-soft-shadows-night-tea.jpg (the tea picture there is newer: the cups cast now).

## The attack
**1. VERDICT**
Cut it: this is an unlit, shadow-broken procedural-3D prototype masquerading as a handmade dollhouse, with pasted 2D decals, dead negative space, and an unplayable night prompt.

**2. WORST ISSUES**
1. `3.png`, bottom text vs. room: instructs `"touch the little visitor"` by the door, yet the door and visitor are off-screen right—unplayable without guessing.
2. `3.png`, kitchen floor: bright warm light pools *directly under* the solid wooden table—the ceiling light punches straight through solid geometry with zero table shadow.
3. `1.png`, teapot belly: sharp polygonal white Z-fighting/clipping patch on the front, a pink-white sliver peeking by the left handle, and an unexplained brass nub on the upper-right shoulder.
4. `3.png`, kitchen floor: pure-white 2D cartoon footprints pasted flat onto the tiles, ignoring perspective, lighting, and occlusion.
5. `1.png`, left floor & legs: a hard diagonal sunbeam slices across the floor and front-left table leg, yet table, legs, tray, teapot, and cups cast zero directional shadow to the lower-right.
6. `3.png`, kitchen opening: a faint thin white rectangular wireframe/plane edge outlines the room's inner left pillar, floor corners, and right edge.
7. `4.png`, far right: exterior wooden stairs climb straight into a solid blank second-floor wall with no door or landing.
8. `3.png`, kitchen window: it is night outside (dark navy wall), yet the window glass stays bright daytime grey-blue.
9. `1.png`, cup rims & lines: dark unclosed-mesh seam notches mar both cup rims; the `"gold line"` is a crude, faceted orange-brown ring floating inside each cup.
10. `4.png`, full frame: ~70% of the screen is empty pink wallpaper (top) and empty brown planks (bottom), shrinking the house to a catalog thumbnail.
11. `2.png`, bottom-left HUD: two golden keys of different sizes sit side-by-side—the larger left key is unlabeled, and a key icon inexplicably labels `"House"`.
12. `4.png`, roof vs. base shadows: left roof slope is lit from upper-left, yet the plinth shadow drops straight down and every interior room, stair, and lantern casts zero directional shadow.
13. `1.png`, table legs: tabletop perspective tapers sharply backward while both legs remain parallel flat rectangles, floating on tiles without contact shadows.
14. `3.png`, far-left lantern & roof lights: glowing night lantern and lit string lights cast zero colored light or shadow onto bushes, pillars, or table.
15. `2.png`, top-left card: the oversized quest card obliterates the entire upstairs window and roof corner.
16. `2.png`/`3.png`, Lina's feet: Lina stands in a glowing yellow floor ring with zero cast shadow onto the tiles or counter.
17. `2.png`/`3.png`/`4.png`, whole frame: heavy uniform noise grain muddies shadow darks instead of providing crisp contact ambient occlusion.
18. `3.png`, above stove: stray vertical white sparkle/specular streak floats awkwardly between the flowers and utensils.
19. `1.png`, front table edge: 9 disconnected white vertical bars replace a cloth runner.
20. `2.png`/`3.png`, lower screen: ~40% of the viewport is dead brown wood table.
21. `1.png`, right edge: a stray pale-green chair arm awkwardly clips into the frame edge.
22. `2.png`, kitchen left: brown chest jams awkwardly against the green chair leg with no contact shadow.
23. `4.png`, living room: brown cabinet clips/crowds the sofa's right armrest; a floor lamp is jammed against an open lit fireplace.
24. **Faces (only 3 characters / 7 instances exist across all 4 screens—not 10)**:
    - *Boy (`2.png`/`3.png`/`4.png`, upstairs)*: **peg doll/robot**, decided by dead black-dot eyes behind wire rims, absent mouth, and visible ball-jointed peg limbs.
    - *Lina (`2.png`/`3.png`/`4.png`, kitchen)*: **button-eyed doll**, decided by blank bead eyes, unreadable dot mouth, and stiff glued-down arms.
    - *Girl (`4.png`, bedroom)*: **cloned peg doll**, decided by the identical featureless sphere head, dot eyes, and frozen front-facing mannequin stance.

**3. LOGIC**
- `4.png`: chimney sits on the top-left roof over the studio while the fireplace burns on the bottom-right in the living room.
- `4.png`: exterior stairs terminate into a blank wall; fireplace and eave string lights burn in broad daylight.
- `3.png`: night falls outside while the kitchen window displays daytime sky and the upstairs boy stands awake in a pitch-dark room.
- `2.png`: upstairs purple chair faces away from the desk; a patio fountain blocks the narrow front walkway.

**4. MECHANICS AND DRAWING FAULTS**
- `3.png`: `"touch the little visitor"` cannot be tapped because the door/visitor are cropped out of the camera frame.
- `1.png`: Z-fighting/mesh clipping on teapot belly and rim seams; light passes through solid kitchen tabletop in `3.png`.
- `2.png`/`3.png`: both characters remain completely frozen in identical front-facing poses between day and night; Lina's feet sit on a floating yellow ring.
- `2.png`: quest card covers active room geometry; unlabeled left key icon has no clear affordance.

**5. CONSISTENCY**
- **Kitchen table (`1.png` vs `2.png`/`3.png`/`4.png`)**: `1.png` has a mint-teal teapot, gold-rimmed oval tray, and two cream mugs; `2.png`/`3.png`/`4.png` have no teapot/tray, showing two tiny mismatched cups (white and teal) plus a cookie plate.
- **Kettle/teapot (`1.png` vs `2.png`/`3.png`/`4.png`)**: mint-teal in `1.png`, mauve-purple on the stove in `2.png`/`3.png`/`4.png`.
- **Table runner (`1.png` vs `2.png`/`3.png`/`4.png`)**: 9 thin white bars in `1.png` vs. one narrow solid cream cloth in `2.png`/`3.png`/`4.png`.
- **Kitchen light & towel (`1.png` vs `2.png`)**: `1.png` has a sharp diagonal floor sunbeam and blank green cabinets; `2.png` has flat shadowless tiles and a folded white dish towel on the left cabinet.
- **HUD (`2.png` vs `3.png` vs `4.png`)**: cream `"House"`/bell UI in `2.png`, dark-purple in `3.png`, completely absent in `4.png`.

**6. SCORES & CLASSIFICATION**
- **Visuals: 4.5 / 10** (nowhere near 7; broken shadows, Z-fighting, dead framing, and cheap decals kill any premium feel).
- `1.png`: **GAME** (pouring tabletop minigame reads without text).
- `2.png`: **APP** (looks like a static interior-catalog viewer with a notification card).
- `3.png`: **APP** (static scene with pasted footprints and a modal alert).
- `4.png`: **APP** (a furniture-store 3D product render floating on wallpaper).

**7. THREE CHANGES TO BUILD TODAY**
1. **Unify shadow casting and contact AO**: enable real directional shadow maps on the main sun/moon light (so the kitchen table blocks ceiling light in `3.png`, table legs/teapot cast angled shadows matching `1.png`'s sunbeam, and the night lantern/window match night lighting), and add tight dark contact shadows under every shoe, table leg, cup, and furniture base.
2. **Fix the broken geometry, decals, and night framing**: eliminate teapot Z-fighting and close cup rim meshes in `1.png`; replace `3.png`'s flat white 2D footprints with soft perspective-projected recessed decals, remove the kitchen wireframe box, and auto-pan the camera to frame the door and visitor when the night prompt appears.
3. **Sync props and re-frame the camera**: put the actual mint-teal teapot/tray on the kitchen table in `2.png`/`3.png`/`4.png`, add a doorway at the top of `4.png`'s exterior stairs, and zoom/tilt the camera in `2.png`/`3.png`/`4.png` to cut the 40–70% empty wallpaper/table dead space in half.

## What we did
- Accepted, done: 5 and 13 in part (cups, pot and tray cast nothing in the tea scene). They and the sewing things cast now; the shot they judged is older than that.
- Wrong: 12, 16 and 22 ("zero shadow"): the old and new pictures differ in 30 to 46% of their pixels, and rays cast at the house agree with the shadows (.975). They are soft
  and at strength .6 on purpose: the blind readers put .8 and 1 lower. Its change 1 asks for a shadow map on the main light: this is it.
- Told to the owner, not built: 2 and 14 (lamps cast no shadow, so light lies under the table at night); 5 (the sun patch on the floor does not come from the sun's side).
- There before, not touched, already told to the owner: 3 and 9 (teapot, cups), 4 (footprints), 8 (night window).
- There before, not touched (A9), listed for the next look turn: 1, 6, 7, 10, 11, 15, 17 to 21, 23, the faces, and the parts on logic, mechanics and consistency.
- The mark (4.5 of 10) is for the whole game; no gain is claimed from it.
