# Attack: planar-reflection

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game: a handmade doll's house on a waxed wooden table, drawn by the game itself. Left pair is day, right pair is night; in each pair the first picture is before and the second is after. New in the second: the wood holds a soft reflection of the house, and so does the water of the small basin. Buttons are hidden.

## Pictures
1. 2026-12-27-planar-reflection.jpg (50fca2a7b3dd)

## The attack
**1. Verdict**
Cut this: more than half the screen is a dead, flat brown wood slab, the dollhouse's roof is decapitated, the characters are frozen dead-eyed mannequins, and the new "waxed wood" reflection is a cheap wet-puddle flip that makes the scene look worse.

**2. Worst issues (worst first)**
1. All panels, bottom 55%: Empty brown wood consumes over half the phone screen while the playable house is shoved into the top half.
2. All panels, top edge: The dollhouse roof and upper-floor eaves are brutally cropped off.
3. All panels, all 3 characters: Identical stiff, front-facing mannequin poses frozen across both day and night—nobody sleeps, sits, or reacts.
4. Before/After night, upstairs-right bedroom: A tacky cartoon bedsheet-ghost floats over the bed while the doll beside it stares blankly at the camera.
5. After night, wood table: The reflection looks like wet rippled asphalt or a mirror puddle, not waxed wood, with horizontal water-wave distortion.
6. After night, mid-table wood: Bright smeared reflections of the second-floor windows/rooms appear halfway down the table where recessed interiors could never reflect.
7. After day, wood table: The reflection is a milky, washed-out grey smudge that makes the walnut look dusty and bleached.
8. After night, right plinth corner: A bright yellow lantern reflection bleeds into the plinth's contact shadow, ungrounding the house.
9. After day & After night, front-left stone basin: The promised "reflection of the house" is a tiny unreadable grey-blue smudge invisible at phone scale.
10. All panels, wood table: Wood grain has almost no perspective foreshortening, reading like a vertical paneled wall pasted beneath the house.
11. Before/After night, interior rooms: Night is just a flat blue tint over daytime; the upstairs study has zero light source yet is evenly lit.
12. Before/After night, windows: All interior windows glow bright white/pale blue despite a pitch-dark navy background outside.
13. Before/After day, living room & garden: The floor lamp, fireplace, and both outdoor lanterns are all lit in broad daylight.
14. After night, left & right lanterns: Dim lanterns cast almost no light on adjacent vines or tiles yet blast huge bright yellow streaks across the table below.
15. All panels, far-left & far-right edges: Garden base, left lantern, and right foliage are clipped against the frame borders.
16. All panels, exterior right stairs: Stairs climb straight into a solid bedroom wall with no doorway or landing opening.
17. All panels, living room: The floor lamp is monstrously oversized (~2x doll height), its shade larger than the fireplace opening.
18. All panels, all 3 characters' feet: Almost no cast contact shadows; figures look pasted onto rugs and tiles.
19. All panels, day vs. night backdrop: Day shows pale pink room wallpaper; night turns it into flat navy, breaking whether the house is indoors or outdoors.
20. All panels, whole scene: Even with HUD hidden, nothing signals a tappable object; the bottom half of the viewport is dead space.

**Ten-face check** (only 3 distinct characters exist, duplicated identically across 4 panels = 12 faces; checking 10):
- *Before day* — Upstairs-left (overalls), Upstairs-right (green dress), Downstairs-left (pink apron): all three read as cheap plastic peg-dolls, not human; **dead black bead-dot eyes, missing noses, and oversized spherical heads** decide it.
- *After day* — Upstairs-left, Upstairs-right, Downstairs-left: identical plastic-doll faces; **blank dot eyes and featureless cheeks** decide it.
- *Before night* — Upstairs-left, Upstairs-right, Downstairs-left: eerie haunted-doll/robot stare in the dark; **unblinking black dot eyes and zero facial reaction** decide it.
- *After night* — Upstairs-left (overalls): same soulless vinyl-doll face; **pinpoint bead eyes and absent nose/mouth** decide it.

**3. LOGIC**
- **Time vs. behavior**: At night, every occupant stands bolt upright staring straight out of the house instead of sleeping; the bedroom doll ignores a ghost two feet behind her.
- **Light vs. hour**: Fireplace, floor lamp, and garden lanterns burn identically at midday and midnight; night windows stay bright white against a dark sky; an unlit study stays fully visible.
- **Architecture**: No interior stairs connect the two floors, while exterior stairs dead-end against a solid wall.
- **Scale & optics**: A floor lamp dwarfs the fireplace and characters; recessed upper rooms reflect brightly on a waxed tabletop blocked by a protruding porch and plinth.

**4. MECHANICS AND DRAWING FAULTS**
- **Frozen animation/state**: All 3 dolls and the fireplace flame are pixel-identical across day and night frames.
- **Cropping**: Top roof/attic sliced off; left and right garden edges clipped.
- **Grounding & layering**: Dolls lack directional floor shadows; in After night, reflection glare washes over the plinth's ambient occlusion shadow.
- **Unplayable framing**: Placing the house in the top 45% leaves the thumb zone (bottom 55%) completely empty and untappable.

**5. CONSISTENCY**
- **Before/After day vs. Before/After night (backdrop)**: Pale pink textured wallpaper becomes flat dark navy with texture erased.
- **Before/After day vs. Before/After night (upstairs-right bedroom)**: Cartoon sheet-ghost and moon glow appear only at night.
- **Before night vs. After night (garden lanterns)**: Lanterns cast negligible ground light in Before night, yet suddenly project bright spotlight streaks onto the table in After night.
- **Before day/night vs. After day/night (front-left basin)**: Flat blue water turns slightly muddier/lighter without forming a legible reflection.

**6. Visuals & Verdict**
- **Score: 4/10** (nowhere near the 7/10 paid threshold).
- **Before, day**: APP (static diorama preview).
- **After, day**: APP (static preview with muddy sheen).
- **Before, night**: APP (tinted static diorama).
- **After, night**: APP (static diorama over a wet-floor shader).

**7. Three changes to build today**
1. **Reframe the camera**: Shift the dollhouse down to fill 75–80% of the vertical frame so the full roof is visible and only a thin strip (15–20%) of perspective-foreshortened tabletop anchors the bottom.
2. **Replace the reflection shader**: Swap the rippled screen-space flip for a tightly clipped, heavily blurred, low-opacity Fresnel reflection (max 12–18% opacity, zero horizontal water-ripples, masked strictly behind the plinth's dark contact shadow so only the lower base/lanterns softly catch sheen). Remove the unreadable basin reflection or enlarge the basin 3x.
3. **Rebuild night lighting and character states**: Darken night interiors and windows genuinely, drive warm radial light pools from the fireplace, floor lamp, and lanterns (turning them off in daytime), and give each doll distinct day/night poses (e.g., sleeping in bed, sitting at the desk/table) with cast floor shadows.

## What we did
The picture was retaken after this attack, once the two code reviewers' points were fixed; it looks the same. Only the reflection was asked for (A9), so the rest is told, not built.
- 5, 7 (wet, milky): FIXED before this run as far as it goes: weaker, blurrier, broken by the grain, joints without wax, bare wood back to its own colour. ACCEPTED: at night it still reads a little glossy. A blind vote on the same version, order swapped: 6 to 4 for the reflection both times; the version before it had split 6-4 and 3-7.
- 6 (upper windows in the wood): WRONG by geometry. A red post on the table was mirrored exactly at its foot, and the eye under the table sees past the porch into the rooms; what stands higher than the ground floor fades out.
- 8 (lantern over the contact shadow): ACCEPTED: the shadow lies on the wood, the light in the wax over it.
- 9 (the basin): ACCEPTED: it is small in the whole-house view; close up the spout and the pier stand in it.
- 14 (lanterns light little, mirror much): ACCEPTED for the lanterns' own light, which was so before.
- 1, 2, 15 (empty wood, roof cut): the sheet is cropped for the reflection; the game shows the whole roof, and the paper cards lie on that wood.
- 3, 4, 10 to 13, 16 to 20 and the faces: were there before this job. TOLD, not built.
