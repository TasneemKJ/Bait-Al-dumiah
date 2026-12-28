# Soft shadows against a reference (2026-12-27)

The reference does not use the shadow map: from 1,701 points the camera sees, 40 rays each go to a small sun, against the things that cast in the game.

| Measure | three.js's own soft filter | In the game |
|---|---|---|
| Agreement with the rays (1 is perfect) | .960 | .975 |
| Control: the sun mirrored to the other side | not run | .859 |
| Mean error, share of the sunlight | .035 | .025 |
| Mean error on the soft edges (123 points) | .261 | .110 |
| Wrong by more than half | not noted | 1.4% |

The control is high because most points are plainly lit or plainly dark from either side; the soft edges are the telling line.
