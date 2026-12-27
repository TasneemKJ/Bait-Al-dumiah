# Attack: 2026-12-27-sheer-curtains

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
The window curtains were just made sheer cream voile: the glass, the frame and the shutters show through, pleats and hem are thicker. Their shape, colour and slow sway were not to be changed. By day the back of the room is softly blurred on purpose by the lens. Attack the curtains first.

## Pictures
1. att-day.png (ad6aff166f68)
2. att-night.png (fe0ef05ddb3d)

## The attack
**1. Verdict**
Cut it: this looks like an unfinished diorama asset test with broken sheer shaders, dead A-pose dolls, and zero readable gameplay—no one pays for this.

**2. Worst Issues (Worst First)**
1. `1.png` & `2.png` (all windows): Sheer voile lets horizontal shutter slats bleed harshly through vertical pleats, creating a cheap plaid artifact instead of diffused fabric.
2. `1.png` & `2.png` (all windows): No curtain rod, rings, or rail exist; panels terminate into bare wall or directly under the kitchen shelf (`1.png`/`2.png` right panel).
3. `1.png` & `2.png` (all windows): Two gold oval discs float in mid-air at the upper-inner curtain edges, disconnected from any tie-back or gather.
4. `1.png` & `2.png` (all windows): Curtains have uniform alpha over dead grey glass with zero sunlit rim-glow or cast shadow, reading like stiff curved plastic `()`.
5. `1.png` (kitchen window): The back-wall lens blur mashes the voile pleats and shutters into a muddy grey-beige smudge, killing the sheer read.
6. `2.png` (top-right window): Left voile panel clips behind/through the pasted-on ghost and crashes straight into the pink headboard.
7. `2.png` (top-right): A flat clip-art cartoon ghost floats over the bed, clashing violently with the cozy dollhouse style while the girl ignores it.
8. `2.png` (bottom-right): A monstrous floor lamp—wider than the hearth and nearly door-height—stands dead-center in front of the lit fireplace and blocks the door.
9. `2.png` (bottom-right): Three flat yellow cutout flames sit in the hearth and cast zero orange light onto the floor, hearth, or lamp base inches away.
10. `2.png` (bottom-right): An untextured brown boxy crate/end-table jams awkwardly into the right sofa cushion with a giant gold key on top.
11. `1.png` & `2.png` (all 4 character instances): Every figure is frozen in the exact same rigid, splayed-arm doll A-pose with zero weight shift or life.
12. `1.png` (left/right pillars): Thin pale wireframe/UV-seam lines run along the stone pillar edges.
13. `1.png` & `2.png` (kitchen stove): Four floating grey rings sit on a plain box—no knobs, no grates, no oven handle.
14. `1.png` & `2.png` (kitchen sink): A flat cyan oval with a bent brown stick; zero basin depth, handles, or drain.
15. `1.png` & `2.png` (3 rooms): Blank dark framed rectangles (kitchen wall, bedroom wall, sewing desk) look like unloaded placeholder textures.
16. `2.png` (all rooms): Same brown chest pasted into 3 rooms and same pink flower vase pasted into 3 rooms.
17. `2.png` (bottom-right): Round mirror over the fireplace reflects nothing—just flat beige wall color.
18. `2.png` (far right): Exterior staircase climbs up to a solid pillar and wall with no second-floor door.
19. `1.png` & `2.png` (entire frame): Zero HUD, buttons, or tap affordances; `1.png` has only a static `لينا` pill, and `2.png` has no UI at all.
20. `2.png` (top-left): Five wall-mounted thread spools are each the size of the boy's head.

*Face zoom (only 4 face instances exist across both images, not 10):*
- `1.png` bottom-right girl (`لينا`): **Vinyl doll**—oversized round head, dead glossy black bead eyes, rigid A-pose arms.
- `2.png` bottom-left girl: **Vinyl doll**—identical vacant bead-eye stare and stiff puppet posture.
- `2.png` top-left boy: **Plastic doll/mannequin**—blank black dot eyes behind wire glasses, expressionless face, frozen splayed arms.
- `2.png` top-right girl: **Uncanny porcelain doll**—lifeless black-button eyes staring blankly while a ghost hovers behind her.

**3. Logic**
- **Light vs. hour:** `2.png` turns on roof fairy lights, bedside lamp, floor lamp, and fireplace for dusk/night, yet all three windows still show flat daytime grey sky.
- **Scale:** Teapot (`1.png`/`2.png`) and thread spools (`2.png`) rival character heads; the living-room floor lamp dwarfs the fireplace; kitchen table and chairs are knee-high miniatures jammed against cabinet doors nobody can open.
- **Cause & effect / architecture:** An outdoor stone fountain sits inches from an open kitchen floor with no wall or threshold (`2.png`); exterior stairs lead to nowhere; a girl stands calmly beside a giant ghost.

**4. Mechanics and Drawing Faults**
- **Intersections/clipping:** Right kitchen curtain intersects the upper shelf (`1.png`/`2.png`); bedroom curtain clips the headboard (`2.png`); brown kitchen chest crowds/clips the left chair legs (`1.png`/`2.png`); hanging utensil overlaps the teapot handle (`1.png`/`2.png`); brown living-room block overlaps the sofa cushion (`2.png`).
- **Frozen figures:** All characters are static mirrored A-poses; `2.png` shows yellow floor-selection rings under two characters at once with no clear active state.
- **Unclickable UI:** Zero visible buttons, cursors, or interactive highlights; nothing signals what can be tapped.

**5. Consistency (`1.png` vs `2.png`)**
- **Green leaf canister (kitchen):** Lid closed in `1.png`; flipped vertically open in `2.png`.
- **Name pill (`لينا`):** Shown under Lina in `1.png`; missing in `2.png`.
- **Back-wall blur:** Heavy lens blur in `1.png`; completely sharp in `2.png`.
- **Lighting & ceiling lamp:** Bright daylight and no ceiling lamp in `1.png`; dim dusk, glowing string/room lights, and a ceiling pendant tucked behind the central arch in `2.png`.

**6. Visuals Score & Category**
- **Score:** **4.5 / 10** (far below the 7/10 paid bar).
- `1.png` (text covered): **APP** (static dollhouse viewer/catalog, no game affordance).
- `2.png` (text covered): **APP** (architectural toy cutaway, unreadable as a game).

**7. Three Changes to Build Today**
1. **Fix the sheer voile shader & hardware:** Add a thin dark-wood curtain rod with rings above every window, delete the floating gold ovals, blur/desaturate the shutters behind the curtain pass (or use a frosted-alpha mask with bright sunlit rim-glow on the sky side and soft drop shadows on the sill), and trim the right kitchen shelf so it doesn't slice the curtain.
2. **Relight `2.png` and remove scene-breaking props:** Match window sky color to the room lighting (deep twilight blue when lamps/fire are on), add warm orange point lights to the fireplace and lamps, shrink and move the giant floor lamp into the back corner, and remove or stylistically integrate the clip-art ghost.
3. **Break the dead A-poses and add readable interaction:** Give each character an asymmetric idle pose (hands resting/holding an object, head turned toward an active prop, subtle blink/breathe), unify selection rings to one active character, and add clear diegetic hover/tap highlights plus minimal HUD controls.

## What we did
Asked for: sheer curtains, with their shape, colour and sway kept. Blind, old against new, both orders, before the last two repairs: new 6 and 6, old 2 and 2.
- 1 (shutter slats show through): accepted. Seeing the shutters is what sheer means; pleats up to 80 percent and hem double keep it cloth.
- 2 (no rod): wrong. There is a gold rod and a scalloped valance (house.js `window`), hidden here by the room's arch.
- 3 (gold rings float): older. The rings never held the cloth; they show more now. Told to the owner, not changed: it is the curtain's shape.
- 4 (uniform, no glow, no shadow): uniform is wrong (36 to about 80 percent). No shadow is a choice: thin cloth lets the light by.
- 5 (blurred by day): the lens, asked for by the owner.
- 6 (cloth against the ghost and the headboard): the ghost floats well in front; the curtain hangs behind the headboard. Not changed.
- 7 to 20, faces, logic, UI: not part of this change.
Found by our own look and two readers, fixed: a flicker of dots on the left shutters (two things in one plane, older, uncovered by the cloth); the corner
shade painted over the left curtains only.
