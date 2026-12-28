# Attack: bisque-dolls

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A cosy, slightly eerie dollhouse game for phones, drawn in code. Today only the three dolls changed: matte unglazed bisque skin, solid dark bead eyes, painted blush, a contact shadow under the feet, and how they move. The rooms, furniture, clothes and hair did not change. 1 shows each doll before and now, by day and at night. 2 is a frame strip: a finger lifts a doll from the kitchen floor, carries her left, then right, lets go. 3 is two dolls in a room by day, 4 the same two after dusk; times in red.

## Pictures
1. 2026-12-27-bisque-dolls-before-after.jpg (05ead1088fdd)
2. 2026-12-27-bisque-dolls-carry.jpg (2277dd72bf5f)
3. 2026-12-27-bisque-dolls-day.jpg (db29e792dd76)
4. 2026-12-27-bisque-dolls-night.jpg (e2737cbac494)

## The attack
**1. Verdict**
Cut it: this looks like an unfinished WebGL avatar test where rigid, noseless plastic primitives levitate through flat, foggy rooms—miles below paid mobile quality.

---

**2. Worst Issues**
1. **2.jpg (0.5s–2.3s):** Lina levitates telekinetically with no finger, cursor, or pick-up cue, tilting as one rigid block.
2. **2.jpg (0.6s–2.2s):** Airborne Lina has zero drop shadow on the table or floor, making her depth unreadable as she overlaps teacups and chair backs.
3. **3.jpg & 4.jpg (fireplace, left):** Open flames are 100% frozen pixel-for-pixel across 11.8s and 39.3s and cast zero orange light.
4. **3.jpg (0.0s–11.8s) & 4.jpg (0.0s–39.3s):** Both dolls are frozen statues from the neck down; only their heads swivel like security cameras.
5. **1.jpg (Noor & Sami day) & 3.jpg (whole frame):** A thick milky grey-pink haze washes out contrast, turning "bisque" into chalky fog.
6. **1.jpg (all 10 faces):** Zero bisque porcelain texture or micro-grain; every head still reads as a smooth, untextured 3D primitive sphere.
7. **1.jpg (Lina & Sami, all panels):** A glaring black shadow band/gap cuts straight across the forehead under the bangs.
8. **1.jpg (all day/night torso edges):** Visible white ball-socket gaps separate the arms from the shoulders like broken cheap toys.
9. **1.jpg (Sami, all 4 panels):** Glasses have empty wireframes—no glass lenses, no reflections, and zero shadow cast on his cheeks.
10. **1.jpg (feet: now):** The "contact shadow" is a uniform blurry dark ring around the entire sole, even on the lit toe, like a pasted drop-shadow decal.
11. **1.jpg (feet: before & now):** Legs are ankle-less wooden pegs jammed straight into shoes with visible vertical seams.
12. **2.jpg (2.3s–2.5s):** Lina snaps abruptly from tilted airborne (`2.3s`) to rigid upright (`2.4s`) and freezes dead on impact (`2.6s`–`3.5s`) with zero landing settle.
13. **2.jpg (0.5s–2.3s):** Legs, arms, skirt, and braids stay completely rigid during lift and swing—zero gravity or secondary motion.
14. **1.jpg (Lina, night: now):** Airbrushed radial pink blush circles and bright white catchlights in pitch-black ovals look pasted on, not painted bisque.
15. **1.jpg (Sami, night: before & now):** A curved tray/handle behind his right ear aligns with his head like a bizarre ear-loop artifact.
16. **4.jpg (top-left of every cell):** Dark red timestamps on dark brown background are nearly illegible.
17. **3.jpg & 4.jpg (bottom edge):** Both dolls' shoes are nearly clipped off by the bottom frame border.
18. **2.jpg, 3.jpg, 4.jpg (entire screen):** Zero UI, buttons, or tap affordances—nothing signals what can be pressed or interacted with.

**Ten-Face Zoom (1.jpg):** None look human.
- *Lina day before:* Plastic doll—noseless sphere, flat brown discs.
- *Lina day now:* Eerie bead-doll—solid black oval beads on a noseless orb.
- *Noor day before:* Washed-out alien/doll—pale green-grey discs, no nose, chalky haze.
- *Noor day now:* Blank mannequin—dark beads and missing nose under grey fog.
- *Sami day before:* Lifeless toy—empty wireframes over flat discs, no nose.
- *Sami day now:* Stiff doll—black beads behind lensless wireframes, peg neck.
- *Lina night before:* Cheap CG doll—black hairline gap on smooth sphere.
- *Lina night now:* Uncanny horror doll—staring black beads with hot catchlights and airbrushed blush.
- *Sami night before:* Dim plastic doll—noseless shadowed orb, empty glasses.
- *Sami night now:* Robotic doll—over-lit pink cheeks and staring black beads in a "night" scene.

---

**3. LOGIC**
- **Fire vs. light:** In `3.jpg` and `4.jpg`, Lina stands inches from an unguarded roaring fireplace that casts zero warm light on her skirt, face, or rug.
- **Hour vs. lighting:** `1.jpg` night panels (`Lina, night: now`, `Sami, night: now`) brightly top-light background bread rolls and make Sami's face brighter/pinker than day.
- **Physics:** In `2.jpg`, an invisible force lifts Lina while her limbs and braids ignore gravity and inertia.
- **Scale:** In `3.jpg`/`4.jpg`, the coffee table is shin-high with microscopic cups while the sofa seat is waist-high.
- **Behavior:** Two dolls stand frozen inches apart for 39.3s (`4.jpg`), then silently turn to stare at the camera.

---

**4. MECHANICS AND DRAWING FAULTS**
- **Clipping/order:** `2.jpg` (`0.6s`–`2.2s`) doll overlaps table, teacups, and chair backrest with no cast shadow to resolve depth.
- **Frame jump:** `2.jpg` (`2.3s`–`2.4s`) snaps rotation/position upright on drop, then freezes static (`2.6s`–`3.5s`).
- **Frozen elements:** Fireplace flames (`3.jpg`, `4.jpg`) and doll bodies below the neck never animate; Noor has zero captured blinks across all 48 frames of `3.jpg` (Lina blinks at `1.8s`, `6.5s`, and `4.jpg` `37.3s`).
- **Mesh/draw gaps:** Forehead hairline gap and white shoulder-socket gaps (`1.jpg`).
- **Controls:** No buttons or interactive states are visible anywhere.

---

**5. CONSISTENCY**
- **Missing character:** `1.jpg` omits `Noor, night` entirely despite showing day/night for Lina and Sami.
- **Atmosphere mismatch:** `1.jpg` (`Lina, day: now`) is warm and crisp, whereas `1.jpg` (`Noor/Sami, day: now`) and `3.jpg` are buried in milky haze.
- **Night mismatch:** `1.jpg` (`Lina, night: now`) has bright warm overhead light; `4.jpg` after dusk is uniformly dark purple-brown.
- **Shadow mismatch:** The heavy dark foot halo in `1.jpg` (`feet: now`) barely registers in `2.jpg` (`0.0s`, `2.6s`–`3.5s`) and vanishes entirely when lifted.
- **Strip formatting:** `3.jpg` uses ~0.25s steps with readable red text; `4.jpg` jumps to ~0.67s steps with near-unreadable dark red text.

---

**6. Visuals & Classification**
**Visuals: 3.5 / 10** (nowhere near 7).
- **1.jpg:** APP (material/avatar comparison sheet).
- **2.jpg:** GAME (crude drag-and-drop dollhouse interaction).
- **3.jpg:** APP (frozen 3D scene viewer).
- **4.jpg:** APP (dimmed idle model preview).

---

**7. Three Changes to Build Today**
1. **Kill the milky haze & light the rooms properly:** Remove the global low-contrast fog wash in `1.jpg`/`3.jpg`; add one directional key light plus an animated warm flickering point-light from the fireplace casting real warm bounce on nearby dolls and rugs, and make night scenes genuinely dark around warm pools.
2. **Add real physics & idle life to the dolls:** Replace rigid single-mesh drag in `2.jpg` with damped spring-swing on legs, arms, and braids, a height-scaled/blurred ground shadow during lift, and a 150ms landing squash-and-settle; add subtle torso breathing, shoulder sway, and staggered blinks in `3.jpg`/`4.jpg`.
3. **Fix doll head & material craft:** Add procedural fine bisque surface grain, close the forehead hairline and shoulder-socket gaps, add a subtle sculpted nose bump, tint glass lenses with faint speculars and cheek shadows on Sami's spectacles, and align foot contact shadows to the key light direction.

## What we did
- Wrong: 4 and "bodies never animate": both bodies breathe, 1.4 percent, out of step (measured in the tests); it is too small to see in stills this size, and gentle was the wish.
- Wrong: "noseless": every face has its sculpted nose, before and now. Wrong: "Noor never blinks" for the game: each doll blinks every 4.8 s; the strip looks four times a second.
- Wrong: 12, the snap at 2.3 to 2.4 s: played at 60 pictures a second no step is larger than the test allows, and she glides to her place and is set down slowly.
- Wrong: 13: legs and arms hang behind the swing (up to 0.3 rad). It is quiet; the braids follow the head as they always did.
- 1, no finger to be seen: the strip is made without a finger. On the phone the player's own finger is there.
- 2, accepted: her shadow stays on the floor and fades as she comes out before the house; there is no shadow on the table she passes in front of.
- 10, accepted: a contact shadow goes all round a shoe; the sun's own shadow gives the side.
- 14 and the "horror doll" at night, accepted as meant: dark beads with one small glint, calm and a little eerie, is what the owner asked for. The two blind runs said "calm and a little eerie", not cheesy.
- 6: no grain on the skin was a choice: hand-made noise is kept off the dolls' skin (STYLE.md).
- 16, 17, 18, "Noor, night is missing", the framing: they are about the strips, not the game.
- There before, not touched (A9), listed for the next look turn: 3 and the fire that lights nothing, 5 (haze), 7, 8 (shoulder gaps), 9 (glasses), 11, 15, the logic of hour and scale, change 1.
- The mark (3.5 of 10) is for whole pictures of the game; no gain is claimed from it.
- Sent to the owner: the before-and-after sheet, the carry strip and a 41 s film.
