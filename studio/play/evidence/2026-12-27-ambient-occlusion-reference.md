# Ambient occlusion against a reference (2026-12-27, /better)

The reference does not use the game's method: from 7,540 points the camera sees (three angles), 96 rays each are cast against the house's own 87,301
triangles, up to 0.72 away, nearer hits counting more. It counts the sewing chair and upper ceiling, which the game leaves out on purpose.

| Measure | Result |
|---|---|
| Agreement of the game's shade with the rays (rank order; 1 is perfect, 0 is none) | 0.86 |
| Control: the same shade read on the wrong side of each surface | 0.04 |
| Places the rays call open (under .04) that the game shades over .2 | 9.4% of 3,909 |
| Places the rays call closed (over .3) that the game leaves clean | 4.7% of 988 |

- Wrongly shaded: mostly on back walls. The method counts the nearest thing in any direction, also one to the side that hides little of the room.
- Missed: the one cluster (38 points) is a second surface lying 0.006 above the first. The rays call that closed; an eye sees no shade there.
- The shade alone on a white house: 2026-12-27-ambient-occlusion-shade-only.jpg. No blotches, stripes or leaks on open surfaces.
