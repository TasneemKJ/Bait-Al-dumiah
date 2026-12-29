# Attack: 2026-12-29-loading-screen

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Loading screen of a cozy 3D dollhouse game for iPhone. It stands for 2 to 6 seconds while the game is built. The house is the game's own, in the evening; each of its four rooms lights up when one piece of the loading is done; the room being worked on glows gently. The two lines of words, in English and Arabic, and the cream ground are locked.

## Pictures
1. phone.png (afc217219a9e)
2. max.png (93db51dc6f16)
3. ipad.png (8c2e7df83f89)

## The attack
### 1. Verdict
Cut it: a flat-cutout evening dollhouse pasted onto a sterile cream void, populated by three frozen mannequins, whose "room-by-room loading" reads as broken shadow lighting rather than progress.

### 2. Worst Issues
1. `1.png`, `2.png`, `3.png` — whole frame: dark evening house looks pasted like e-commerce clipart onto a flat, featureless cream screen.
2. `3.png` — whole frame: iPad layout shrinks the house to a tiny stamp (~44% width) adrift in 80%+ empty beige void.
3. `1.png` — top rooms & `3.png` — top-right: "unlit" rooms look like dirty grey shadow overlays, not off lights; nobody will read this as a loading bar.
4. `1.png`, `3.png` — active room: the "gently glowing" room being worked on is visually indistinguishable from unlit or already-lit rooms.
5. `1.png`, `2.png`, `3.png` — all 3 characters (9 total faces; only 3 unique people exist, not 10): every figure stands bolt-upright in a dead A-pose staring straight through the fourth wall.
6. `1.png`, `2.png`, `3.png` — bottom-left kitchen girl (3 faces): **plastic doll**, decided by dead dark dot eyes, bobblehead ratio, and pinned-down mannequin arms.
7. `1.png`, `2.png`, `3.png` — top-left study child (3 faces): **wooden peg doll/robot**, decided by blank expressionless stare and rigid parallel arms.
8. `1.png`, `2.png`, `3.png` — top-right bedroom girl (3 faces): **creepy porcelain doll**, decided by unblinking forward gaze and stiff display-case posture.
9. `1.png`, `2.png`, `3.png` — front columns & room arches: bizarre dark-and-light diagonal zebra striping looks like a broken UV unwrap or texture error.
10. `1.png`, `2.png`, `3.png` — bottom-right living room: grotesque, oversized floor lamp is taller than the people and wider than the fireplace.
11. `1.png`, `2.png`, `3.png` — roof vs. living room: chimney sits on the far-left slope while the fireplace is on the bottom-right.
12. `1.png`, `2.png`, `3.png` — right exterior wall: staircase climbs from bushes into a solid blank wall with no door, ending in a stray stick poking past the roof.
13. `1.png`, `2.png`, `3.png` — base underside: tiny black pegs/wheels under a thin slab with a blurry drop shadow make the house look like a floating display tray.
14. `1.png`, `2.png`, `3.png` — attic gable: clipped half-clock, floating crescent moon, and black grid look like random glued-on clipart.
15. `1.png`, `2.png`, `3.png` — upper eaves: string of fairy lights looks like dead grey lint dots with zero glow even when fully lit (`2.png`).
16. `1.png`, `2.png`, `3.png` — porch corners: left and right exterior lanterns stay dead and unlit in every frame, killing the evening mood.
17. `1.png`, `2.png`, `3.png` — bottom-left sidewalk: tiny grey circular basin/drain sits randomly in the middle of the front walkway.
18. `1.png`, `2.png`, `3.png` — typography: generic system sans-serif reads like an iOS settings spinner, not a cozy game.
19. `1.png`, `2.png`, `3.png` — Arabic vs. English: `نفتح باب البيت الصغير...` ("opening the door...") mismatches the English and references a door the house lacks.
20. `3.png` — lower text block: both English and Arabic lines shrink to microscopic ant-print on iPad.

### 3. LOGIC
- **Chimney teleportation**: fireplace burns bottom-right; chimney exits top-left across two rooms.
- **No way in or up**: zero front door, zero interior stairs between floors, and an exterior right-hand staircase leading into a blank wall.
- **Evening vs. daylight ground**: warm night windows and roaring fire sit inside a bright daytime beige void with no sky, dusk, or ambient bleed.
- **Fire hazard**: roaring hearth sits inches from a giant fabric lampshade and a wooden door.
- **Unlit room contradiction**: in `1.png` top-right, the room is "dark" yet the bedside lamp shade still glows warm.
- **Living in a museum**: three residents stand motionless facing the camera instead of using any furniture.

### 4. MECHANICS AND DRAWING FAULTS
- **Blocked doorway**: living-room floor lamp stands directly in front of the brown interior door, clipping/crowding the mantel.
- **Geometry overhang**: right exterior staircase railing juts awkwardly past the wall silhouette into empty space.
- **Texture/UV artifact**: diagonal banding on all front vertical beams and curved arches reads as z-fighting or bad UV stretching.
- **Frozen frames**: characters and fireplace flame never shift pose or flicker across `1.png`, `2.png`, and `3.png`.
- **No feedback affordance**: zero progress bar, step cue, or active animation signal—if loading takes 6 seconds, players will assume the app froze.

### 5. CONSISTENCY
- **Viewport scaling**: `1.png` (1179×2556) and `2.png` (1320×2868) frame the house at ~83% width; `3.png` (2048×2732) shrinks it to ~44% width with tiny text.
- **Lighting states**: `1.png` lights 2 rooms (bottom); `3.png` lights 3 rooms (all except top-right); `2.png` lights all 4—yet status text (`Opening the little house...`) and unlit porch lanterns never update.

### 6. Score & Classification
- **Visuals**: **4 / 10** (nowhere near 7).
- `1.png`: **APP**
- `2.png`: **APP**
- `3.png`: **APP**

### 7. Three Changes to Build Today
1. **Make room progress unmistakable**: drop unlit rooms to ~15% deep evening indigo with interior lamp emissives off; add a pulsing warm rim/bloom on the single active room; ignite the porch lanterns and eaves fairy lights on completion.
2. **Fix the architecture and zebra texture**: replace the striped beam texture with clean matte wood, move the chimney to the right roof slope above the fireplace, delete the dead-end exterior staircase, and shrink the living-room lamp by 35% to clear the doorway.
3. **Ground the house, fix iPad scale, and pose the dolls**: remove the underside black pegs, soften the contact shadow into a warm recessed base shadow on the locked cream ground, clamp iPad house width to ~65% with scaled typography, and pose the three characters in room activities (desk, stove, bed) instead of front-facing A-poses.

## What we did
One change after it, not judged again (W14).
- 2, 20 (small house and words on iPad): fixed, 460 to 560 points wide, words 14 to 20.
- 3, 4, unlit room (progress hard to read): fixed, the unlit rooms are a third darker and bluer.
- "No active animation signal, players will assume it froze": wrong, it had stills; filmed: the longest stillness is 0.07 s, before 4.23 s (processor slowed four times).
- 1, 18, 19 (cream ground, type, words): accepted, they are the owner's and stay.
- 16, 15 (dark lanterns and string lights): accepted, only the four rooms count the work.
- 5 to 14, 17, logic, drawing (dolls, stripes, chimney, lamp, stairs, basin): the game's own house, not this job; told, not built.
