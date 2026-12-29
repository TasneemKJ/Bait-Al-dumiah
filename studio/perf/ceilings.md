# Ceilings
The numbers that `tests/speed-ceiling-2026-12-28.test.mjs` holds. They are counted, not timed: the real game is drawn in node on a chip that counts, so they are the same on every machine.
An effect that goes over: make it cheaper, or give it to the full look only. A ceiling goes up only with a line here: what for, and the frame time before and after (`visual-bench/run.mjs time`).

| Whole house | Drawing orders a frame | Shaders | Graphics memory |
|---|---|---|---|
| Phone, day | 488 of 500 | 73 of 80 | 227 of 235 MB |
| Phone, night | 511 of 545 | 74 of 85 | 227 of 235 MB |
| Tablet, day | 587 of 610 | 81 of 90 | 598 of 640 MB |

Also held: three rounds through every room leave nothing behind; the screen gets no smoothing of its own, except on Low.
Not held here: how dear one dot is (a heavier shader keeps all these numbers). That needs `time` in the bench.

## Counted again
- 29 December, the visual work (hearth, arches, windows, kitchen, wet paving): orders about as before, shaders 79 of 80 on a phone by day (73 before: the fire, its bricks, the glass with a garden behind it).
  Frame time old against new in the bench: 20.8 and 20.8 ms house by day, 18.5 and 18.2 house by night, 22.2 and 22.3 sitting room by night (a Mac's browser, compares versions only). One shader is left on the phone: the next effect takes one away first.

## Raised
Nothing yet.
