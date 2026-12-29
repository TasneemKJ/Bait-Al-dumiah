# Attack: full-sharpness-no-grain

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Two real full-page phone screenshots (1170 x 2532) of a cozy Arabic dollhouse game: the kitchen at night, as a player sees it, then the Settings sheet, where the row 'drawing speed' is new. The player had said three times that the game looks pixelated on the phone. Say first whether 1.png still looks pixelated, noisy or low resolution, and where exactly; then judge the new Settings row in 2.png for clear Arabic; then the rest, briefly.

## Pictures
1. new-ar.png (eacd4cc57cae)
2. new-ar-settings.png (bda7b2e07149)

## The attack
**Pixelation / resolution (`1.png`):** The 3D geometry is no longer blocky or low-res (native 1170×2532 silhouettes, roof tiles, and UI text are crisp, matching `حدّة الصورة: ٣ من ٣`). What still reads as muddy, soft, and cheap is: (1) the stretched, blurry wood-grain texture across the bottom foreground shelf behind the buttons; (2) the milky-white veil over the upstairs and right rooms, which crushes contrast and makes the boy and furniture look foggy and low-res; (3) soft, painterly-mushy surface textures on the kitchen floor tiles, green tin, pastries, and Lina's dress; (4) faint wallpaper stars in the upper-left cream backdrop that look like compression noise; and (5) weak, blobby contact shadows under the fountain, stepping stones, and table legs.

**New Settings row Arabic (`2.png` — `سرعة الرسم`):** Unfit for players—this is raw developer telemetry translated literally. `سرعة الرسم` means "sketching speed," not frame rate. `الصور في الثانية: ٥٨` ("pictures per second") and `زمن الصورة` ("picture time") are clunky calques for `إطار في الثانية` / `زمن الإطار`. `والبطيئة ١٩` is broken Arabic: dangling adjective with no noun and missing `ملّي ثانية`. `ومنها ٨ لحسابات اللعبة` has an ambiguous pronoun (`منها`—out of 17 or 19?) and drops the unit. `حدّة الصورة: ٣ من ٣` is cryptic engine jargon (DPR 3×) bolted onto a millisecond sentence.

---

### 1. Verdict
Cut this build: it looks like an unlit Three.js web demo wearing a generic utility form, fails to read as nighttime, and dumps developer frame-time telemetry into consumer Arabic settings.

### 2. Worst Issues
1. **`1.png` entire scene:** Supposed to be "the kitchen at night," yet bright pastel daylight fills the windows, backdrop, and floor; nothing reads as night.
2. **`1.png` faces (only 2 people present, not 10):** Both look like dead plastic dolls, not humans—**Lina** (kitchen right) has oversized glossy button eyes staring dead-ahead at the camera, a tiny frozen mouth, and stiff mannequin arms; the **boy** (upstairs center-right) has blank round eyes behind oversized glasses and the exact same rigid arms-at-sides doll posture.
3. **`2.png` row 3 (`سرعة الرسم`):** Developer FPS/frame-time/DPR telemetry exposed in Settings with broken, calqued Arabic.
4. **`2.png` top of sheet under divider:** Orphaned helper line (`تهدأ الدمى والغبار، ويتبدّل الضوء فوراً.`) cut off from its scrolled-out toggle above, with no scroll indicator.
5. **`1.png` bottom-right HUD (`البيت` / `المزيد`):** Two identical skeleton-key icons at two different random sizes, with no button containers; neither communicates "Home" or "More."
6. **`1.png` bottom-left HUD (`لينا`):** Uses a bell icon to represent a character, duplicating Lina's floating `لينا` pill on the scene.
7. **`1.png` right edge:** House, right-side room, and roof clock are sliced off mid-object by the viewport while the upper-left sits empty.
8. **`1.png` upstairs & right rooms:** Flat milky-white scrim washes out inactive rooms into a foggy, low-contrast smear.
9. **`1.png` bottom foreground:** Stretched, blurry wood texture under the HUD buttons screams low-res asset.
10. **`1.png` top-right quest card:** Overlaps the chimney and roof peak; `٣ / ١` is reversed for Arabic RTL (`١ / ٣` or `١ من ٣`).
11. **`1.png` kitchen window:** Two flat brass disks/lamps float awkwardly in front of the curtains.
12. **`1.png` kitchen table vs. quest:** Text says Lina craves tea, yet two cups and pastries already sit on the table while she stares away from them.
13. **`1.png` kitchen props:** Pink kettle is nearly the size of Lina's head; vase flowers are larger than teacups.
14. **`1.png` kitchen floor/sill:** Dark-purple `لينا` pill floats off the floor over the patio stepping stones.
15. **`2.png` `شاهد المقدّمة` / `شاهد الفيلم`:** Star icon (`☆`) used instead of a play icon (`▶`) for video playback.
16. **`2.png` top behind modal:** Quest card stays partially exposed above the sheet, competing visually with Settings.
17. **`2.png` footer:** Raw English (`Tas Games · Tasnim Almousa`, `three.js`, `MIT`) and Western `1.4.5` crash into an RTL Arabic screen.
18. **`2.png` `زيارة في دقيقة`:** Missing helper text, unlike every other setting row.

### 3. Logic
- **Night lighting:** Daylight pours through windows and illuminates the roof/backdrop; string lights cast zero warm glow.
- **Cause & effect:** Lina "craves a cup of tea" while tea cups are already served on the table and a kettle sits on the stove behind her.
- **Architecture:** An outdoor fountain and stepping stones sit directly against an open cutaway kitchen with no door.
- **Scale:** Kettle rivals Lina's head; kitchen table is knee-high; left chair is jammed against the sink cabinets.

### 4. Mechanics & Drawing Faults
- Left kitchen curtain clips into the chair back and brick arch.
- Hanging utensils behind the stove overlap the giant flower stems.
- `البيت` and `المزيد` keys have no visible hit-box frames, making tap targets guesswork.
- `سرعة الرسم` readout sits in the control column with no interactive affordance, indistinguishable from a broken control.
- Orphaned description at top of `2.png` proves the sheet opens mid-scroll or clips its first control.

### 5. Consistency
- **Numerals:** `1.png` (`٣ / ١`) and `2.png` body (`٥٨`, `١٧`, `١٩`, `٨`, `٣ من ٣`) use Arabic-Indic digits; `2.png` footer uses Western `1.4.5`.
- **UI language:** `1.png` uses soft pill tags (`لينا`, `البيت`, `المزيد`) and a circular icon button; `2.png` switches to flat outlined web-form controls and raw plain-text stats.
- **Sharpness:** `2.png` claims `حدّة الصورة: ٣ من ٣`, contradicted by blurry foreground wood and milky-hazy rooms in `1.png`.

### 6. Score & Verdict (Text Covered)
- **Visuals:** **4.5 / 10** (far below the 7/10 pay bar).
- **`1.png`:** **GAME** (a washed-out, amateur dollhouse render).
- **`2.png`:** **APP** (reads like a sterile note/utility settings form).

### 7. Three Changes to Build Today
1. **Real night lighting pass (`1.png`):** Darken the backdrop and window exteriors to deep indigo, drop ambient light by 60%, add warm amber point lights to the string lights and kitchen ceiling/stove, and replace the milky room-veil with subtle night-shadow dimming.
2. **Fix HUD & framing (`1.png`):** Center the dollhouse horizontally so the roof clock isn't clipped, replace the two mismatched keys and bell with three uniform framed icon buttons (portrait for Lina, house for `البيت`, gear/menu for `المزيد`), and swap the blurry foreground wood texture for a tiled 2K wood map.
3. **Purge telemetry & fix sheet (`2.png`):** Remove `سرعة الرسم` from player Settings (move behind a 5-tap version debug menu), fix initial scroll position so the top toggle isn't clipped, replace `☆` with `▶`, and unify numerals.

## What we did
- "No longer blocky or low-res": what the change was for.
- The Arabic of the speed line: TRUE, rewritten with the usual words (سرعة العرض، الإطارات في الثانية).
- A technical line in a player's Settings: TRUE as a rule. It is there because the owner said yes to it, for measuring on their phone; told to them to take out before a store version.
- The wood at the bottom edge: checked against the enlarged picture, a wide smooth grain, not few dots; wrong as a sharpness fault.
- 1 / 3 reversed: wrong, it stands ١ / ٣. The sheet "opens mid-scroll": wrong, the picture was taken scrolled to the line.
- Night as bright as day, the pale rooms beside the open one, faces, keys, bell, stars, props: design, told, not built (A9).
