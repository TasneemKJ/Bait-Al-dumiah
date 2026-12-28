# Attack: roughness

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game: a handmade dollhouse, code-drawn 3D. Screens: pouring tea, the kitchen by day, the first night.

## Pictures
1. game-tea-pour.png (5df4c8d851cd)
2. game-first-room.png (d9a9b2fd7b4d)
3. game-first-trail.png (d7c75633811e)

## The attack
### 1. Verdict
Cut it: this looks like a broken student WebGL prototype with lifeless peg-dolls, missing contact shadows, cropped gameplay targets, and incoherent UI—not a paid mobile game.

### 2. Worst Issues (Worst First)
1. **3.png, bottom & right edge**: Text commands "touch the little visitor" by the door, but the door is cropped off-screen and no visitor exists anywhere in the frame.
2. **1.png, teapot belly & shoulder**: A jagged pale polygon z-fights through the teapot's front center, another clips its left side, and an unexplained gold nub pokes out behind the lid.
3. **2.png & 3.png, upstairs boy's arms**: Cream-colored arm segments vanish against the pale desk while dark ball-joints at elbows and wrists float, making his limbs look dismembered and robotic.
4. **2.png & 3.png, bottom-left HUD**: Two nearly identical gold key icons sit side by side—one large and unlabeled, one small above "House"—with zero visual logic.
5. **1.png, both cup rims**: Jagged, low-poly edges with dark seam cracks/z-fighting run along the lips, reading as broken meshes rather than handmade ceramic.
6. **2.png & 3.png, bottom 38% of screen**: A massive, blurry brown wood void wastes over a third of the phone viewport while the actual dollhouse is cropped off the right edge.
7. **3.png, kitchen floor**: Flat, bright-white 2D cartoon footprints look cheaply pasted over the 3D tile floor.
8. **1.png, top 30% of screen**: The camera clips into the floor above, showing the upstairs purple rug, upstairs tiles, and a brass-studded floor joist cutting across a tea-pouring close-up.
9. **1.png, table legs, tray, cups**: Zero contact shadows anywhere; the table legs terminate flat on the tiles and appear to float.
10. **3.png, both windows**: Sky panes stay flat daytime light-grey even though "Night has fallen" and the exterior sky on the left is dark navy.
11. **3.png, kitchen opening corners**: Faint white L-bracket wireframe corners frame the kitchen like a forgotten debug bounding box.
12. **2.png, top-left quest card**: Covers almost the entire upstairs room's left half, and "Make tea" lacks any button border or press affordance.
13. **3.png, kitchen back wall (right of flowers)**: A random white-pink sparkle floats over blank wall space with no clear interactive target.
14. **1.png, inside both cups**: Completely empty except for a flat orange-brown ring; neither tea nor mint leaves appear despite "Lina's mint tea."
15. **2.png & 3.png, kitchen back wall**: The framed picture above the green tin is an empty dark-brown rectangle.
16. **1.png, gold tray rim**: Harsh, faceted polygon segments expose raw code-drawn geometry instead of handmade craft.
17. **2.png & 3.png, kitchen curtains**: Gold tie-backs read as flat floating ovals pasted across the drapes.
18. **3.png, left outdoor lantern**: Glows bright yellow yet casts zero light onto the adjacent bushes, stone pillar, or ground.
19. **2.png & 3.png, Lina's name tag**: The dark `Lina` pill overlaps the dollhouse's front wooden floor trim, looking slapped on.
20. **1.png, bottom-right button**: `← Leave table` crams two lines and an arrow into a tight box that clashes with the HUD style of 2.png/3.png.

**Face Audit (only 2 people exist across all 3 screens—4 face instances total, not 10):**
- **Upstairs boy (2.png & 3.png)**: Looks like a blank wooden doll/robot—decided by the spherical head with no nose, mouth, or ears and tiny dead black dot eyes behind oversized wire glasses.
- **Lina (2.png & 3.png)**: Looks like a lifeless toy doll—decided by the completely mouthless, noseless sphere with flat dot eyes and pasted pink cheek dots.

### 3. Logic
- **Daylight at night (3.png)**: "Night has fallen," yet both windows show pale daytime glass and the kitchen is brightly lit with no indoor lamp.
- **Unreachable furniture (2.png & 3.png)**: A wooden chest is jammed directly against the left kitchen chair, making it impossible to sit in.
- **Scale mismatch (2.png & 3.png)**: Lina's dining table barely reaches her knees and the chairs are child-sized compared to her body.
- **No teapot for tea (2.png)**: Lina wants tea, but her kitchen table holds only two cups and a cookie—no teapot—while the only kettle sits empty on the stove.

### 4. Mechanics & Drawing Faults
- **Uncompletable instruction (3.png)**: Prompts the player to "touch the little visitor" when no visitor is rendered on screen.
- **Frozen figures (2.png → 3.png)**: Both Lina and the upstairs boy stand in the exact same pixel position and rigid front-facing pose from day to night.
- **Clipping/Z-fighting (1.png)**: Teapot mesh has polygonal surface bleed-through on its belly and left flank; cup rims show dark seam artifacts; teapot base crowds/clips the tray rim.
- **Floating props (1.png, 2.png, 3.png)**: Table legs, cups, tray, and characters lack grounded ambient occlusion/contact shadows.
- **Cropped world (2.png & 3.png)**: The house's right doorway and adjoining room are sliced off by the viewport edge.

### 5. Consistency
- **Tea service (1.png vs 2.png)**: 1.png shows a mint-and-gold teapot, a large oval mint tray, and two identical cream cups; 2.png's same table has no tray, no teapot, one cream cup, one teal cup, and a pink kettle on the stove.
- **HUD controls (1.png vs 2.png & 3.png)**: The top-right mute/pause capsule in 1.png disappears completely in 2.png and 3.png.
- **Book & House buttons (2.png vs 3.png)**: The book icon moves from a cream card stub (2.png) to a dark-purple top-left square overlapping the roof (3.png); the `House` pill and bell button flip from cream to dark purple, while `Lina` stays dark purple in both.

### 6. Visuals & Verdict
- **Score**: **3.5 / 10** (far below the 7/10 paid bar).
- **1.png**: **APP** (looks like a flat 3D product viewer).
- **2.png**: **APP** (looks like an interior-decor catalog with a floating toast card).
- **3.png**: **GAME** (footprints, night lighting, and sparkle hint at gameplay, though poorly).

### 7. Three Changes to Build Today
1. **Fix camera framing and viewport budget**: Pull the dollhouse down and pan right in 2.png/3.png so the doorway and visitor sit fully on-screen and the dead bottom wood void shrinks from 38% to under 12%; in 1.png, tilt/zoom the tea camera to crop out the upstairs floor and beam entirely.
2. **Add grounded lighting, shadows, and night-window shaders**: Bake or project soft elliptical contact shadows under every foot, chair, table leg, cup, and tray; sync window-pane shaders to dark navy at night with a real warm point light from an actual kitchen lamp and the outdoor lantern.
3. **Repair meshes, faces, and HUD**: Fix the teapot z-fighting/nub and increase segment count on cup rims and tray edges; give characters subtle noses/mouths, natural arm geometry, and idle breathing/poses; remove the duplicate key icon and give `Make tea` a real tactile button state.

## What we did
The pictures show the version in the game. No charge is about shine, which this change is about; blind marks are in 2026-12-27-roughness-judge.md.
- There before, not touched, and already told to the owner: 2 and 5 (teapot patch, cup rims), 7 (footprints), 10 and 18 (night windows, a lamp that lights little).
- There before, not touched (A9), listed here for the next look turn: 1, 3, 4, 6, 8, 9, 11 to 17, 19 and 20, the faces, and the parts on logic, mechanics and consistency.
- The mark (3.5 of 10) is for the whole game; no gain is claimed from it.
