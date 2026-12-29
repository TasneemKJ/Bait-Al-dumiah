# Attack: empty-house-rough

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A 3D dollhouse game for iPhone, a rough test version. The house starts empty; only the doll Lina is there. The player has coins in a brass dish and buys an oven, a teapot and a tea set from a tray at the front of the floor. The lit oven warms the wall behind it and old painted signs appear; it can be pushed along the wall to show the others. Three glazed tiles with the same signs are pressed and give coins. The player pours the tea by hand; Lina drinks. Then the oven's enamel can be coloured from four bowls and the next room can be bought. Pictures in order: start; oven lit; three signs found; coins fly to the dish; all three bought; Lina with her tea; oven coloured; whole house; next room bought.

## Pictures
1. empty-01-empty.png (2556dc12bf36)
2. empty-05-lit.png (95f88f8bacd3)
3. empty-07-signs.png (87eaae33dfc5)
4. empty-09-coins-hop.png (97c8e033bf15)
5. empty-10-all-three.png (adbf91fed76d)
6. empty-14-she-drinks.png (e3d392a8a51d)
7. empty-15-house.png (f6706afae6e1)
8. empty-17-indigo.png (bdfdb7cc55d4)
9. empty-18-next-room.png (c5f99aab5af4)

## The attack
**1. Verdict**
Cut it: this plays like a lifeless, broken-math diorama prototype wrapped in bare app-UI banners, with a dead-eyed doll trapped behind a permanent shop counter.

**2. Worst Issues**
- **Face check (only 1 character, Lina, in 1–8; zoomed in 6):** Uncanny resin doll, not human—decided by pitch-black, glossy, dead bead eyes locked in a thousand-yard stare, a frozen neutral pout even while holding hot tea, and a sharp scalp-seam hairline.
- **6, Lina's hands:** Right hand is a stiff starfish; left fingers awkwardly prop the saucer from underneath instead of holding the cup handle.
- **1–8, kitchen front:** A massive wooden shop tray stays bolted across the floor, amputating Lina's legs at the shins/knees in every shot (worst in 6).
- **7, whole frame:** ~65% of the iPhone screen is dead beige wallpaper and stretched brown planks; the playable dollhouse is an untappable strip.
- **1–5, 8–9, camera framing:** Top half is wasted on an unplayable roof and empty upstairs room, crushing the active kitchen into ~20% of the viewport.
- **1–5, 8–9, bottom-left:** Generic white rounded-rect `House` button with a floating key icon looks like a placeholder web widget and vanishes in 6–7.
- **1–2, 5–6, 9, lower third:** Flat cream pill banner with bare serif text, no border or shadow, slapping over the courtyard fountain.
- **6, lower right:** The coin-balance plate is cropped in half by the screen edge, reading only `2`.
- **1–5, 7–8, tray right:** The dark-brown balance card sits inline with the white item price tags, reading like a fourth price tag on the coin dish.
- **2–8, oven glow:** Bright orange oven interior casts zero warm bounce light onto the floor, wall, or Lina.
- **5–8, stove:** The teapot is grotesquely oversized—nearly the width of Lina's head—and supposedly "boiling" in 5 with zero steam.
- **2–4, wall tiles:** Lina stands directly in front of the red-star tile, blocking taps; in 5–8 the tea table blocks two tiles.
- **4, mid-kitchen:** Flying coins are flat, cheap 2D yellow discs pasted across the 3D oven and knobs.
- **1–5, 7–8, lighting:** Upstairs gets strong diagonal sunlight from its left window; the kitchen directly beneath the same window is flatly lit.
- **7–8, tray:** Four enamel bowls look like tiny, identical, unlabelled mud dishes with zero indication they paint the oven.
- **6, teacup:** Faint 2D white squiggle steam looks drawn in MS Paint over Lina's braid.
- **1–5, 7–9, attic gable:** A flat grid railing is glued onto a solid wall with a half-cut clock face jammed behind it.
- **7, 9, right exterior:** Wooden stairs climb straight into a blank solid wall with no door or landing.
- **9, sitting room:** "Open and yours to furnish" reveals an empty beige box with no tray, no shop, and nothing to tap.

**3. LOGIC**
- **Economy broken:** In 4 you have `44` coins; buying the `10` teapot and `32` tea set leaves `2`, yet 5 shows `0`. In 7–8 you have `20` coins, the sitting room costs `40`, yet 9 unlocks it anyway.
- **Impossible space:** No wall or door separates the kitchen from the "locked" sitting room (1–5, 7–9)—just a floor strip.
- **Bad scale:** Oven and table double in size between the shop tray (1) and the room (2, 5); the roof chimney sits over the left window, not the oven.
- **Broken cause/effect:** "Tap the table to pour the tea" (5) while the teapot sits across the room on the stove; wall signs appear neatly left of the oven where it barely moved (2–3).

**4. MECHANICS AND DRAWING FAULTS**
- **Frozen puppet:** Lina holds the exact same rigid front-facing A-pose in 1–5 and 7–8, teleporting left/right without turning toward the oven or tea.
- **No affordances:** Pressable wall tiles (1–4) have zero highlight, bevel, or pressed state; in 4 they look identical to 3 while spitting coins.
- **Occlusion & clipping:** Lina's legs vanish behind the tray (1–8); the tray's coin dish overhangs its beveled edge; the door arch clips into the floor beam (9); the exterior handrail clips past the lantern (9).
- **Cropped/missing UI:** Balance is cut off in 6; `House` button disappears in 6–7, leaving no visible navigation in 7.

**5. CONSISTENCY**
- **Oven colour & order:** 7 (whole house) shows an **uncoloured cream** oven with 4 bowls and `20` coins, while 8 (kitchen) shows the **dark-teal** oven with the same 4 bowls and `20` coins—reversing the stated sequence.
- **Wall diamond sign:** Plain warm brown in 2, 3, 4, and 6, but abruptly develops a pale blue inner highlight/glow in 5, 7, and 8.
- **Balance math:** `44` minus `10` and `32` becomes `0` between 4 and 5; `20` buys a `40` room between 7/8 and 9.
- **Navigation button:** `House` with key icon exists in 1–5, 8–9, gone in 6–7.

**6. Visuals Score & Classification**
- **Visuals:** **4.5 / 10** (nowhere near 7; flat lighting, dead doll, placeholder UI, and broken framing kill paid appeal).
- **Per-picture (text covered):** 1 APP, 2 APP, 3 GAME, 4 GAME, 5 APP, 6 APP, 7 APP, 8 GAME, 9 APP.

**7. Three Changes to Build Today**
1. **Reframe the camera & kill the permanent tray:** Zoom the kitchen camera so the active room fills 65–75% of the iPhone viewport; slide the shop/paint tray out of the floor when empty so Lina's full body and feet stand grounded on the tiles.
2. **Fix lighting, affordances, and animation:** Add warm orange point-light bounce from the lit oven, real steam particles on the boiling teapot, recessed/glowing pressed states on the three tiles, and a turn-and-smile animation for Lina with soft eye speculars.
3. **Replace placeholder UI & fix economy math:** Move the coin counter to a persistent top-right HUD pill, replace the `House` key button with a dollhouse zoom-toggle icon, add a framed dialogue box with Lina's portrait, and audit the exact coin ledger (`44 - 42 = 2`; `20` cannot buy `40`).

## What we did
Rough test copy, 30 December; nothing of it is in the game.
- Fixed: 44 coins shown for a moment instead of 42 (the count ran ahead of the coins). The lit oven now warms the wall behind it and the floor before it. Noor's name no longer hangs in an empty room.
- Wrong: "20 buys a 40 room": two more teas were poured between pictures 8 and 9 (the script's log says 20, 30, 40). "44 minus 42 is 2": it was 42. "Zero steam": it is there in 5 to 8, over the diamond, and is what it calls a "blue glow". The order of pictures 7 and 8 was given wrong by us: the whole house comes before the colour.
- Wrong: "tiles look identical when pressed": they sink and darken; picture 4 was taken as the coins flew, when two are behind Lina and the oven.
- Accepted for a rough version, on the list if it goes on: the tray stays when all is sold and hides Lina's shoes; Lina stands before a tile; the coin plate looks like a fourth price, though it is dark now; bowls do not say they are for the oven; she does not turn to the oven.
- Accepted, the game as it is and not this test's matter: Lina's eyes and hands, the key button, the roof and the room above in the kitchen's view, the paper slip for words, outside stairs.
- Told, not built: the kitchen fills about a fifth of a phone's screen. Buying and dragging small things makes that weigh more than in the game today.
