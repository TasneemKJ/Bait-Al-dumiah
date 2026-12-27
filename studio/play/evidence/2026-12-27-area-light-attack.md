# Attack: area-light

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left is before, right is after, a 3D doll house on a phone: kitchen by day, bedroom by day, kitchen at night, bedroom at night. New on the right: the glass of each window works as a light with a size, warm by day and faint blue at night, on the sill, curtains, counter, table and pillows of its own room. Nothing else was changed. Judge only that light.

## Pictures
1. 2026-12-27-area-light.jpg (36488e09dee3)

## The attack
Review of [1.jpg](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-bMOMuq/1.jpg) (Right = new window area light vs. Left = before):

### 1. Verdict
Cut it: the daytime window light is cool and chalky instead of warm, the nighttime blue is invisible at phone size, and neither casts a single shadow or touches the dolls.

### 2. Worst Issues
1. **Kitchen Day (Right), counter/curtains/table:** The "warm" daylight actually adds more blue than red, turning honey wood and green cabinets chalky and desaturated.
2. **Bedroom Day (Right), bed/pillows/curtain:** Same cold, milky blue-white wash across the duvet and pink headboard—looks like fluorescent fog, not warm daylight.
3. **All 4 Right panels, whole room:** At phone viewing size the light is nearly invisible; you need an A/B toggle to spot it, making it wasted GPU cost.
4. **All 4 Right panels, window glass:** The panes stay the same flat, muddy beige-grey as Left, failing to look like a light source bright enough to illuminate a room.
5. **Kitchen Day & Night (Right), Lina's face & body:** Standing directly in front of the window's path, she gets zero rim light, no shadow side, and looks pasted onto the floor.
6. **Bedroom Day (Right), twin-bun doll:** Positioned right below the window yet completely unlit by it; flat front lighting detaches her from the room.
7. **Bedroom Night (Right), bed & ghost:** Faint blue window light barely registers—just a pale cyan smudge on the right duvet edge that vanishes on a phone screen.
8. **Bedroom Night (Right), ghost over window:** The ghost floats directly across the illuminated glass yet casts no shadow and shows no strong backlit edge.
9. **Kitchen Night (Right), counter & left chair:** Faint blue wash hits an already brightly lit room, creating muddy grey-cyan instead of moody moonlight.
10. **All 4 Right panels, furniture & props:** Zero cast shadows from the 2×2 window mullions or from the table, chairs, teapot, and teddy bear; it reads as a cheap unshadowed gradient.
11. **Kitchen Day (Right), sink-to-wall seam & under-counter:** The diffuse wash flattens ambient occlusion in the corners, making the 3D dollhouse look flatter than Before.
12. **Bedroom Day & Night (Right), bedside lamp & right duvet:** Cool/blue window wash collides directly with the warm bedside lamp right underneath, muddying both into dull beige-grey.
13. **Kitchen Day (Right), teapot/faucet/plates:** Ceramic and metal show zero rectangular window specular highlight; everything reacts like dead matte clay.
14. **Kitchen Night (Both), bottom UI:** The dialogue box ("small is waiting by the") is sliced off mid-line at the frame edge.
15. **Face check (only 2 doll faces exist here, not 10; Bedroom Night crops the second doll at her hair):** Both Lina and the twin-bun girl read as porcelain dolls, decided by oversized glossy black bead eyes, dot noses, and tiny painted mouths—and the new window light fails to add brow/cheek shading or shift their eye catchlights, keeping them flat and robotic.

### 3. LOGIC
- **Daylight color contradicts "warm":** Both day rooms get cooler and bluer on the Right, contradicting daytime sun warmth.
- **Night glass contradicts blue light:** In Kitchen Night and Bedroom Night, the window panes remain bright pale beige-grey (no dark night sky), yet emit blue light.
- **Moonlight in a brightly lit room:** Both night rooms keep near-daytime ambient brightness plus glowing string lights and a bedside lamp; a faint blue moon wash could never read under that much interior light.
- **Light without occlusion:** Sunlight and moonlight pass straight through window mullions, curtains, the ghost, and the teddy bear without casting a single directional shadow.

### 4. MECHANICS AND DRAWING FAULTS
- **Missing shadow casting:** The area light illuminates counters, tables, and pillows through solid geometry (curtain folds, chair backs, ghost) with no shadow map or cookie projection.
- **No character light-linking:** Both dolls ignore the new window light completely, breaking depth sorting between characters and lit props behind them.
- **Crushed contact grounding:** On Kitchen Day (Right), the brightening under the table and left chair weakens their floor contact shadows, making the chair look slightly floaty.
- **Cropped elements (both sides):** Row 3's dialogue text is cut off at the bottom; Row 4 cuts off the bedroom doll's face.

### 5. CONSISTENCY
- **Window glass vs. room spill (Kitchen Day Right vs. Kitchen Night Right):** Both panels keep nearly identical pale beige window glass despite supposedly switching from warm sun to blue moonlight.
- **Light color vs. brief (Kitchen Day Right & Bedroom Day Right):** Both day rooms tint cooler/whiter than Left instead of warm, breaking day/night color separation.
- **Lamp dominance (Bedroom Day Right vs. Bedroom Night Right):** The bedside lamp stays identically bright in day and night, fighting the window light in both states.

### 6. Visuals Out of 10 (Window Light Pass Only)
**4/10** (nowhere near 7).
- **Kitchen Day (Right):** GAME (flat diorama)
- **Bedroom Day (Right):** GAME (flat diorama)
- **Kitchen Night (Right):** GAME (barely reads as night)
- **Bedroom Night (Right):** GAME (barely reads as night)

### 7. Three Changes to Build Today
1. **Fix color temperature and contrast immediately:** Set daytime window light to true warm sun (`#FFD79A` / ~3800K) and crank intensity ~2.5× with tighter falloff; at night, drop room ambient fill by 45–55% and tint window glass dark indigo (`#1A2744`) so a saturated moonlight (`#6FA8FF`) actually reads on a phone.
2. **Add a 2×2 mullion shadow cookie + directional shadows:** Project a soft window-pane gobo onto the counter, table, bed, and pillows, and enable shadow casting for the teddy bear, furniture, and ghost so the light carves 3D volume instead of washing it out.
3. **Include the dolls and speculars in the window light:** Route the window area light into the character shader (rim + directional cheek/dress bounce) and add GGX/specular response on the faucet, teapot, plates, and doll eyes.

## What we did
1, 2, 12 and the first logic charge, day light bluer than the room: right, and fixed. Measured on the kitchen counter it added +10 red, +15 green, +20 blue; the light is a low sun now (1, .62, .32) and adds +11, +13, +13. On the pillows +14, +21, +26 became +15, +17, +17.
3. Hardly seen on a phone: accepted for the night, wrong for the day (the counter +8 percent, the pillows +11 percent).
4. The panes stay grey: accepted, told to the owner; the glass has its own look (STYLE), and only the light was asked for.
5, 6. The dolls are not lit by it: wrong for the shader (every dressed surface takes it, theirs too), true to the eye: they stand at the front of the room, far from the glass.
7, 9. The night is faint: accepted, on purpose; the night is lit by the lamps.
8, 10 and light without occlusion: accepted. The term has no shadow; a second shadow map is too dear on a phone. The curtain, the ghost and the bars cast none from it.
11. Corners flatter: accepted in part; the occlusion pass still darkens the seams.
13. No window shape in the metal: wrong for the game, that is the reflection probe of the same day, in both pictures.
14, 15. The cut text box and the doll at the edge are the crop of the sheet, not the game.
