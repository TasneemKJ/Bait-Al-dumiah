Animation score: 6/10

## Strips Captured
- `strip-1-intro-camera.png` — First-launch intro camera zoom-in and caption cross-fade (8 frames, 0–8823 ms in initial capture / 0–4268 ms in second run)
- `strip-2-room-glide.png` — Camera spring glide triggered by the porter's bell + Lina's greeting wave (8 frames, 0–5457 ms)
- `strip-3-tea-ritual.png` — 4-second Tea care action, `Album` key appearing on the key ring, and milestone toast swap (8 frames, 0–4257 ms)
- `strip-4-night-transition.png` — Day-to-night lighting transition and HUD theme shift (8 frames, 0–4614 ms)
- `strip-5-sheet-modal.png` — Opening the Settings sheet modal (`#sheet`) from the key ring (6 frames, 0–642 ms)
- `strip-6-night-ambient.png` — Nighttime ambient idle pass across the house (8 frames, 0–5449 ms)

## Recent Git Commits Assessment
Issues predate the last 15 commits. `git log -15` (`3482825` down to `ee13d4b`) covers sewing input/stroke redesigns (`f36fea8`, `cbb6a4b`), the dawn deadline/stake balance (`8e286f4`, `9ab1745`), version bumps, and critic logs; none of the last 15 commits touched `src/render/` animation, camera springs, or modal CSS transitions.

## Fixes (by Priority)
1. **Frozen idle dolls & invisible ambient life at phone scale**
   - **Where**: House rooms during intro, post-wave idle, night transition, and night ambient (`strip-1-intro-camera.png` frames #0–#7, `strip-2-room-glide.png` frames #3–#7, `strip-6-night-ambient.png` frames #0–#7)
   - **Why it reads badly**: Across 4–8 second spans at 390×844, both Lina and Sami stand completely motionless like static plastic figurines, and ambient effects (chest breath, kettle steam, dust motes, moths, lamp flicker) are too subtle to register on a phone screen.
   - **Concrete fix**: Increase idle chest-breath and head-sway amplitude slightly so 12 fps stop-motion life reads at miniature phone scale (e.g. chest lift 1.4% → 3%, subtle shoulder/elbow relaxation every 3–5 s), add a gentle head-turn reaction when night falls, and boost contrast/size on kettle steam puffs and floating dust/moths so the house feels inhabited.

2. **Modal sheet (`#sheet`) pops open in 1 frame**
   - **Where**: Settings sheet modal (`strip-5-sheet-modal.png` frames #0–#5)
   - **Why it reads badly**: Tapping Settings on the key ring snaps `#sheet` and its blurred backdrop onto screen at 100% height in a single frame (#0 at +0 ms), breaking the gentle, tactile pace set by the camera springs and lighting transitions.
   - **Concrete fix**: Animate `#sheet[open]` with a 240 ms `cubic-bezier(0.22, 1, 0.36, 1)` slide-up (`translateY(28px)` → `0`) + opacity fade, and fade `::backdrop` over 180 ms (disabled under `.reduced-motion` / `prefers-reduced-motion`).

3. **Stiff 2.5 s hold in the Tea care pose**
   - **Where**: Kitchen — Lina during Tea care (`strip-3-tea-ritual.png` frames #1–#5)
   - **Why it reads badly**: Lina lifts the cup (#0–#1) and then freezes in an identical posed hold for ~2.5 seconds (#1–#5) before lowering it (#6–#7), with no sipping motion, weight shift, or visible cup steam.
   - **Concrete fix**: During the 0.85 s–2.55 s hold window in `carePose`, add a slow sip-tilt cycle (gentle elbow raise + 0.08 rad head dip with eased follow-through) and emit a visible 12 fps steam curl above the cup.

4. **One-frame popping on new key-ring keys and toast swaps**
   - **Where**: Bottom-left key ring (`strip-3-tea-ritual.png` frames #1–#2, `Album` key) and center toast pill (`strip-3-tea-ritual.png` frames #3–#4, `strip-4-night-transition.png` frames #3–#4)
   - **Why it reads badly**: Newly unlocked keys on the key ring pop in instantaneously, and consecutive toast messages hard-cut in place without a cross-fade or subtle scale settle.
   - **Concrete fix**: Give newly inserted `.ring-key` elements a 280 ms damped pendulum swing-in (`rotate(-12deg)` → `0` + `opacity` 0 → 1) and cross-fade/slide `#toast` text updates over 180 ms.
