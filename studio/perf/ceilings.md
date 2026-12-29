# Ceilings
The numbers that `tests/speed-ceiling-2026-12-28.test.mjs` holds. They are counted, not timed: the real game is drawn in node on a chip that counts, so they are the same on every machine.
An effect that goes over: make it cheaper, or give it to the full look only. A ceiling goes up only with a line here: what for, and the frame time before and after (`visual-bench/run.mjs time`).

| Whole house | Drawing orders a frame | Shaders | Graphics memory |
|---|---|---|---|
| Phone, day | 487 of 500 | 79 of 80 | 250 of 260 MB |
| Phone, night | 510 of 545 | 80 of 85 | 250 of 260 MB |
| Tablet, day | 587 of 610 | 87 of 90 | 396 of 420 MB |

Also held: three rounds through every room leave nothing behind; the screen gets no smoothing of its own, except on Low.
Not held here: how dear one dot is (a heavier shader keeps all these numbers). That needs `time` in the bench.

## Counted again
- 29 December, the visual work (hearth, arches, windows, kitchen, wet paving): orders about as before, shaders 79 of 80 on a phone by day (73 before: the fire, its bricks, the glass with a garden behind it).
  Frame time old against new in the bench: 20.8 and 20.8 ms house by day, 18.5 and 18.2 house by night, 22.2 and 22.3 sitting room by night (a Mac's browser, compares versions only). One shader is left on the phone: the next effect takes one away first.

- 29 December, lighter dots: a phone's memory 310 to 250 MB, so its ceiling came down from 320 to 260. Orders and shaders as before. Three things: a lamp that does not reach a dot is not worked out there
  (`penumbra.js`); the depth is copied out only for the soft background or the glow; a phone's picture is carried in a format of half the size where its chip can (`miniature-lens.js`).
  Frame time old against new, the phone's look, middle of 160 frames each: at 3 dots 11 and 10 ms house by day, 23 and 21 house by night, 11 and 10 kitchen by day, 11 and 10 kitchen by night;
  at 4.5 dots, where the dots weigh more: 17 and 13, 31 and 28, 17 and 13, 16 and 13 (a Mac's browser, clock of 1 ms, compares versions only; house by night was timed on a busy Mac; a real phone: NOT ASSESSED).
  Left out one at a time at 4.5 dots, kitchen by night: lamps 0.9 ms, depth 1.3, format 2.0. Two samples instead of four would save 2.2 more and was not taken: it is the owner's sharpness.

## Raised
- 29 December, graphics memory of a phone, 235 to 320 MB: the owner's "Still look very pixelated" of a picture drawn at two dots a point on a screen of three. A phone draws all three now,
  each edge out of four samples. The second picture of the lens is no longer smoothed, which took a tablet from 598 to 396 MB (its ceiling came down from 640 to 420).
  Frame time old against new, the phone's look: 7.7 and 10.9 ms kitchen by night, 8.5 and 12.0 house by night (a Mac's browser, compares versions only; a real phone: NOT ASSESSED).
  Distance of the edges from a picture with twice the dots: 7.6 to 2.5 and 10.5 to 4.5 (of 255). More samples alone, at two dots: 7.7, nothing gained.
