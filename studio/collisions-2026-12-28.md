# Collisions, overlaps, spacing and depth, 2026-12-28

Measured by tests/collisions-2026-12-28.test.mjs (tool: tests/helpers/collision/). Start state, by day, camera view.
Units: house units. "Seen" = the camera sees the place (ray not blocked by another solid).

## Counts, same tool (measured by the gate helper: parts, seen crossings, seen depth fights between paints)
- Start (before this commit, nested merges expanded): 3310 parts, 34 seen depth fights between different paints, see below.
- After this commit: 0 seen depth fights between different paints (18 unseen fights remain, listed in the gate output).
- Seen crossings of different things: 950 pairs of parts in 182 line pairs at 1 cm or more; 56 are joints (listed in
  tests/helpers/collision/joints.mjs with a reason), 126 are open faults (tests/helpers/collision/known-open.mjs). The gate
  fails on any other crossing, and on an open entry that no longer crosses, so the open list only shrinks.
- Floats and sinks (step 4), states (step 5), the bear gap, the brass ball and the hanging dark point: NOT done in this commit.

## Fixed in this commit (depth fights between paints, seen from the start camera)
| Where | Fault | Fix |
|---|---|---|
| src/render/primitives.js cup() | tea disc sat on the cup rim (same plane, 2 paints) | disc up .002 |
| src/render/thread-props.js buildBoard | brass plates and pegs started on the board face | plates z .032, pegs .094 |
| src/render/ornaments.js runner | kitchen runner top on the cup bottom | runner centre .7665 |
| src/render/ornaments.js lantern | glass bottom on the plate top | glass up .004 |
| src/render/ornaments.js wainscot | panel bottom on the skirting top | up .002 |
| src/render/music-boxes.js body stem | stem end on the walnut face | stem .188 |
| src/render/story-props.js cabinet | brass rod ends on the side panels | rod .578 |
| src/render/ornaments.js pilasters, lintel | pilaster end on the skirting end; lintel ran into the side walls | pilaster x 2.296; lintel 4.60 |

## Table: every seen crossing, by line pair (depth = the thinnest-axis overlap)
| Pair (line of code A / B) | Room | Kind | Depth (house units) | Joint reason, or the fix |
|---|---|---|---|---|
| house.js:88 / house.js:89 (3 places) | parlor | fault | 0.230 on x | open, fix in a later commit |
| house.js:205 / ornaments.js:144 (6 places) | parlor | joint | 0.200 on y | wall trim set into the wall |
| house.js:199 / ornaments.js:144 (1 place) | studio | joint | 0.190 on y | wall trim set into the wall |
| house.js:199 / house.js:203 (1 place) | studio | joint | 0.180 on x | wall frame pieces built into each other |
| house.js:205 / levantine-setting.js:105 (8 places) | parlor | joint | 0.168 on z | stone pier set into the wall |
| house.js:200 / ornaments.js:144 (2 places) | parlor | joint | 0.160 on y | wall trim set into the wall |
| levantine-setting.js:105 / ornaments.js:144 (4 places) | parlor | joint | 0.151 on z | stone pier set into the wall |
| house.js:185 / house.js:203 (1 place) | bedroom | joint | 0.140 on y | roof board set into the wall top |
| house.js:204 / house.js:205 (6 places) | bedroom | joint | 0.140 on x | wall frame pieces built into each other |
| house.js:204 / levantine-setting.js:105 (41 places) | bedroom | joint | 0.140 on x | stone pier set into the wall |
| house.js:204 / ornaments.js:144 (9 places) | bedroom | joint | 0.140 on x | wall trim set into the wall |
| house.js:185 / house.js:204 (1 place) | bedroom | joint | 0.140 on x | roof board set into the wall top |
| house.js:185 / house.js:207 (2 places) | studio | joint | 0.140 on x | roof board set into the wall top |
| house.js:207 / house.js:218 (2 places) | studio | joint | 0.140 on x | wall frame pieces built into each other |
| house.js:207 / house.js:220 (4 places) | bedroom | joint | 0.140 on x | wall frame pieces built into each other |
| architecture.js:46 / house.js:189 (5 places) | parlor | joint | 0.140 on z | roof tiles and ridge laid into each other |
| world-dressing.js:13 / world-dressing.js:31 (1 place) | parlor | fault | 0.139 on z | open, fix in a later commit |
| world-dressing.js:13 / world-dressing.js:32 (2 places) | parlor | fault | 0.139 on z | open, fix in a later commit |
| house.js:200 / house.js:205 (1 place) | parlor | joint | 0.130 on y | wall frame pieces built into each other |
| foliage.js:50 / house.js:207 (12 places) | parlor | fault | 0.125 on y | open, fix in a later commit |
| ornaments.js:52 / story-props.js:75 (2 places) | parlor | fault | 0.125 on y | open, fix in a later commit |
| house.js:106 / mischief-art.js:68 (1 place) | studio | fault | 0.120 on y | open, fix in a later commit |
| ornaments.js:53 / story-props.js:75 (1 place) | parlor | fault | 0.120 on y | open, fix in a later commit |
| foliage.js:50 / ornaments.js:179 (34 places) | kitchen | fault | 0.115 on z | open, fix in a later commit |
| architecture.js:46 / house.js:190 (2 places) | kitchen | joint | 0.111 on y | roof tiles and ridge laid into each other |
| house.js:89 / house.js:93 (1 place) | parlor | fault | 0.104 on x | open, fix in a later commit |
| foliage.js:50 / house.js:203 (6 places) | kitchen | fault | 0.103 on y | open, fix in a later commit |
| house.js:188 / house.js:190 (1 place) | kitchen | joint | 0.103 on x | roof tiles and ridge laid into each other |
| foliage.js:50 / house.js:218 (8 places) | kitchen | fault | 0.103 on x | open, fix in a later commit |
| world-dressing.js:31 / world-dressing.js:32 (1 place) | parlor | fault | 0.100 on z | open, fix in a later commit |
| house.js:165 / ornaments.js:127 (1 place) | studio | joint | 0.100 on y | wall trim set into the wall |
| fabric-shapes.js:21 / ornaments.js:58 (1 place) | parlor | fault | 0.096 on x | open, fix in a later commit |
| house.js:199 / house.js:205 (1 place) | studio | joint | 0.095 on y | wall frame pieces built into each other |
| house.js:203 / ornaments.js:206 (2 places) | kitchen | joint | 0.095 on y | wall trim set into the wall |
| architecture.js:46 / house.js:212 (2 places) | kitchen | joint | 0.095 on x | roof tiles and ridge laid into each other |
| house.js:168 / house.js:96 (2 places) | parlor | fault | 0.092 on y | open, fix in a later commit |
| house.js:168 / ornaments.js:70 (1 place) | studio | fault | 0.092 on y | open, fix in a later commit |
| house.js:168 / mischief-art.js:68 (1 place) | bedroom | fault | 0.092 on y | open, fix in a later commit |
| house.js:168 / house.js:92 (2 places) | parlor | fault | 0.090 on x | open, fix in a later commit |
| house.js:125 / house.js:126 (2 places) | bedroom | fault | 0.090 on z | open, fix in a later commit |
| house.js:126 / house.js:39 (2 places) | bedroom | fault | 0.090 on y | open, fix in a later commit |
| house.js:168 / house.js:98 (1 place) | parlor | fault | 0.089 on x | open, fix in a later commit |
| house.js:165 / house.js:203 (4 places) | kitchen | joint | 0.085 on x | wall frame pieces built into each other |
| house.js:204 / house.js:220 (1 place) | parlor | joint | 0.085 on z | wall frame pieces built into each other |
| levantine-setting.js:105 / levantine-setting.js:99 (8 places) | kitchen | joint | 0.084 on x | stone courses bonded at the joint |
| foliage.js:50 / ornaments.js:206 (19 places) | kitchen | fault | 0.084 on y | open, fix in a later commit |
| house.js:107 / house.js:168 (2 places) | studio | fault | 0.080 on x | open, fix in a later commit |
| house.js:106 / house.js:108 (1 place) | studio | fault | 0.080 on y | open, fix in a later commit |
| house.js:119 / ornaments.js:23 (2 places) | studio | fault | 0.080 on x | open, fix in a later commit |
| house.js:200 / house.js:203 (2 places) | bedroom | joint | 0.080 on y | wall frame pieces built into each other |
| house.js:200 / house.js:204 (2 places) | bedroom | joint | 0.080 on y | wall frame pieces built into each other |
| house.js:200 / house.js:207 (2 places) | studio | joint | 0.080 on y | wall frame pieces built into each other |
| house.js:88 / house.js:92 (1 place) | parlor | fault | 0.075 on y | open, fix in a later commit |
| ornaments.js:179 / ornaments.js:206 (1 place) | kitchen | fault | 0.075 on y | open, fix in a later commit |
| house.js:209 / levantine-setting.js:105 (6 places) | studio | joint | 0.074 on z | stone pier set into the wall |
| world-dressing.js:13 / world-dressing.js:46 (1 place) | studio | fault | 0.072 on x | open, fix in a later commit |
| house.js:88 / house.js:95 (1 place) | parlor | fault | 0.070 on y | open, fix in a later commit |
| house.js:207 / ornaments.js:206 (3 places) | studio | joint | 0.070 on x | wall trim set into the wall |
| ornaments.js:80 / ornaments.js:81 (2 places) | bedroom | fault | 0.070 on x | open, fix in a later commit |
| world-dressing.js:61 / world-dressing.js:62 (2 places) | bedroom | fault | 0.068 on z | open, fix in a later commit |
| architecture.js:46 / architecture.js:54 (10 places) | parlor | joint | 0.063 on y | roof tiles and ridge laid into each other |
| house.js:205 / house.js:209 (5 places) | studio | joint | 0.060 on z | wall frame pieces built into each other |
| story-props.js:53 / story-props.js:54 (2 places) | parlor | fault | 0.060 on y | open, fix in a later commit |
| house.js:125 / house.js:130 (1 place) | bedroom | fault | 0.055 on z | open, fix in a later commit |
| fabric-shapes.js:70 / house.js:188 (29 places) | kitchen | fault | 0.055 on z | open, fix in a later commit |
| ornaments.js:46 / ornaments.js:47 (1 place) | kitchen | fault | 0.055 on y | open, fix in a later commit |
| house.js:199 / house.js:220 (1 place) | bedroom | joint | 0.051 on y | wall frame pieces built into each other |
| house.js:218 / ornaments.js:206 (1 place) | kitchen | joint | 0.050 on y | wall trim set into the wall |
| keepsake-details.js:106 / keepsake-details.js:107 (1 place) | parlor | fault | 0.050 on y | open, fix in a later commit |
| house.js:164 / house.js:203 (4 places) | kitchen | joint | 0.047 on y | wall frame pieces built into each other |
| keepsake-details.js:157 / world-dressing.js:61 (2 places) | bedroom | fault | 0.047 on y | open, fix in a later commit |
| keepsake-details.js:157 / story-props.js:16 (3 places) | bedroom | fault | 0.047 on y | open, fix in a later commit |
| house.js:68 / ornaments.js:43 (3 places) | kitchen | fault | 0.046 on z | open, fix in a later commit |
| ornaments.js:56 / story-props.js:16 (1 place) | parlor | fault | 0.046 on z | open, fix in a later commit |
| house.js:64 / house.js:66 (1 place) | kitchen | fault | 0.046 on x | open, fix in a later commit |
| house.js:168 / house.js:48 (4 places) | studio | fault | 0.045 on x | open, fix in a later commit |
| house.js:110 / house.js:114 (1 place) | studio | fault | 0.045 on y | open, fix in a later commit |
| house.js:199 / house.js:48 (4 places) | studio | fault | 0.045 on x | open, fix in a later commit |
| house.js:35 / house.js:67 (1 place) | kitchen | fault | 0.045 on z | open, fix in a later commit |
| world-dressing.js:20 / world-dressing.js:27 (2 places) | kitchen | fault | 0.045 on y | open, fix in a later commit |
| house.js:88 / house.js:90 (1 place) | parlor | fault | 0.045 on y | open, fix in a later commit |
| story-props.js:54 / story-props.js:55 (1 place) | parlor | fault | 0.045 on y | open, fix in a later commit |
| story-props.js:55 / story-props.js:56 (1 place) | parlor | fault | 0.045 on z | open, fix in a later commit |
| levantine-setting.js:57 / ornaments.js:202 (2 places) | kitchen | fault | 0.044 on y | open, fix in a later commit |
| house.js:221 / house.js:222 (6 places) | parlor | joint | 0.044 on x | wall frame pieces built into each other |
| ornaments.js:70 / ornaments.js:72 (4 places) | studio | fault | 0.044 on y | open, fix in a later commit |
| fabric-shapes.js:21 / ornaments.js:59 (1 place) | parlor | fault | 0.043 on z | open, fix in a later commit |
| house.js:70 / house.js:71 (4 places) | kitchen | fault | 0.040 on y | open, fix in a later commit |
| house.js:39 / house.js:40 (4 places) | kitchen | fault | 0.040 on y | open, fix in a later commit |
| house.js:203 / ornaments.js:127 (4 places) | kitchen | joint | 0.040 on z | wall trim set into the wall |
| house.js:185 / house.js:188 (2 places) | kitchen | joint | 0.040 on z | roof tiles and ridge laid into each other |
| ornaments.js:126 / ornaments.js:127 (9 places) | parlor | fault | 0.040 on y | open, fix in a later commit |
| foliage.js:50 / ornaments.js:203 (6 places) | parlor | fault | 0.039 on y | open, fix in a later commit |
| music-boxes.js:27 / music-boxes.js:28 (3 places) | kitchen | fault | 0.035 on z | open, fix in a later commit |
| house.js:46 / house.js:48 (7 places) | studio | fault | 0.035 on y | open, fix in a later commit |
| house.js:165 / house.js:200 (1 place) | kitchen | joint | 0.035 on y | wall frame pieces built into each other |
| house.js:110 / house.js:111 (1 place) | studio | fault | 0.035 on y | open, fix in a later commit |
| house.js:126 / house.js:41 (1 place) | bedroom | fault | 0.035 on y | open, fix in a later commit |
| house.js:209 / ornaments.js:144 (9 places) | kitchen | joint | 0.035 on z | wall trim set into the wall |
| foliage.js:50 / house.js:204 (17 places) | studio | fault | 0.035 on x | open, fix in a later commit |
| house.js:127 / ornaments.js:83 (1 place) | bedroom | fault | 0.032 on y | open, fix in a later commit |
| ornaments.js:13 / ornaments.js:81 (4 places) | bedroom | fault | 0.032 on y | open, fix in a later commit |
| fabric-shapes.js:21 / house.js:98 (1 place) | parlor | fault | 0.031 on y | open, fix in a later commit |
| foliage.js:50 / ornaments.js:202 (8 places) | kitchen | fault | 0.031 on y | open, fix in a later commit |
| house.js:165 / house.js:207 (1 place) | parlor | joint | 0.030 on x | wall frame pieces built into each other |
| house.js:88 / world-dressing.js:38 (1 place) | parlor | fault | 0.030 on z | open, fix in a later commit |
| house.js:126 / mischief-art.js:68 (1 place) | bedroom | fault | 0.030 on z | open, fix in a later commit |
| house.js:204 / house.js:209 (6 places) | bedroom | joint | 0.030 on z | wall frame pieces built into each other |
| house.js:209 / ornaments.js:18 (17 places) | parlor | joint | 0.030 on z | wall trim set into the wall |
| ornaments.js:13 / ornaments.js:80 (2 places) | bedroom | fault | 0.028 on z | open, fix in a later commit |
| ornaments.js:78 / world-dressing.js:61 (1 place) | bedroom | fault | 0.028 on y | open, fix in a later commit |
| levantine-setting.js:123 / levantine-setting.js:124 (68 places) | kitchen | joint | 0.028 on x | stone courses bonded at the joint |
| house.js:164 / ornaments.js:127 (7 places) | kitchen | joint | 0.028 on z | wall trim set into the wall |
| house.js:64 / house.js:65 (1 place) | kitchen | fault | 0.028 on y | open, fix in a later commit |
| mischief-art.js:68 / ornaments.js:13 (2 places) | bedroom | fault | 0.027 on z | open, fix in a later commit |
| house.js:95 / house.js:96 (2 places) | parlor | fault | 0.027 on y | open, fix in a later commit |
| ornaments.js:13 / ornaments.js:25 (54 places) | studio | fault | 0.025 on z | open, fix in a later commit |
| ornaments.js:144 / ornaments.js:200 (1 place) | kitchen | joint | 0.025 on y | wall trim fixed to its own wall |
| house.js:46 / house.js:47 (2 places) | studio | fault | 0.025 on y | open, fix in a later commit |
| house.js:37 / house.js:67 (1 place) | kitchen | fault | 0.025 on z | open, fix in a later commit |
| house.js:164 / house.js:165 (10 places) | kitchen | joint | 0.025 on x | wall frame pieces built into each other |
| house.js:41 / ornaments.js:127 (6 places) | kitchen | fault | 0.025 on z | open, fix in a later commit |
| house.js:127 / house.js:130 (1 place) | bedroom | fault | 0.025 on z | open, fix in a later commit |
| story-props.js:54 / story-props.js:56 (1 place) | parlor | fault | 0.025 on y | open, fix in a later commit |
| thread-props.js:26 / thread-props.js:35 (2 places) | studio | fault | 0.025 on y | open, fix in a later commit |
| house.js:52 / keepsake-details.js:48 (1 place) | kitchen | fault | 0.024 on x | open, fix in a later commit |
| ornaments.js:13 / ornaments.js:41 (1 place) | kitchen | fault | 0.024 on x | open, fix in a later commit |
| ornaments.js:13 / ornaments.js:14 (59 places) | kitchen | fault | 0.024 on z | open, fix in a later commit |
| world-dressing.js:13 / world-dressing.js:35 (2 places) | parlor | fault | 0.022 on y | open, fix in a later commit |
| ornaments.js:14 / ornaments.js:25 (6 places) | studio | fault | 0.022 on z | open, fix in a later commit |
| foliage.js:50 / ornaments.js:180 (1 place) | kitchen | fault | 0.022 on y | open, fix in a later commit |
| house.js:209 / ornaments.js:19 (12 places) | kitchen | joint | 0.021 on z | wall trim set into the wall |
| house.js:35 / house.js:39 (3 places) | kitchen | fault | 0.020 on y | open, fix in a later commit |
| house.js:111 / house.js:112 (1 place) | studio | fault | 0.020 on y | open, fix in a later commit |
| house.js:126 / house.js:40 (1 place) | bedroom | fault | 0.020 on z | open, fix in a later commit |
| house.js:128 / house.js:130 (1 place) | bedroom | fault | 0.020 on z | open, fix in a later commit |
| house.js:56 / house.js:57 (1 place) | kitchen | fault | 0.020 on z | open, fix in a later commit |
| house.js:57 / house.js:58 (1 place) | kitchen | fault | 0.020 on z | open, fix in a later commit |
| ornaments.js:13 / ornaments.js:40 (1 place) | kitchen | fault | 0.020 on z | open, fix in a later commit |
| ornaments.js:154 / ornaments.js:155 (15 places) | kitchen | fault | 0.020 on z | open, fix in a later commit |
| ornaments.js:200 / ornaments.js:206 (3 places) | parlor | joint | 0.020 on y | wall trim fixed to its own wall |
| house.js:200 / ornaments.js:18 (20 places) | kitchen | joint | 0.020 on z | wall trim set into the wall |
| world-dressing.js:13 / world-dressing.js:55 (2 places) | studio | fault | 0.019 on y | open, fix in a later commit |
| sign-props.js:101 / sign-props.js:96 (1 place) | parlor | fault | 0.018 on z | open, fix in a later commit |
| keepsake-details.js:116 / keepsake-details.js:119 (1 place) | studio | fault | 0.018 on y | open, fix in a later commit |
| story-props.js:16 / thread-props.js:51 (2 places) | bedroom | fault | 0.018 on z | open, fix in a later commit |
| keepsake-details.js:160 / world-dressing.js:61 (1 place) | bedroom | fault | 0.018 on y | open, fix in a later commit |
| keepsake-details.js:28 / keepsake-details.js:32 (3 places) | kitchen | fault | 0.018 on z | open, fix in a later commit |
| thread-props.js:34 / thread-props.js:35 (3 places) | studio | fault | 0.018 on z | open, fix in a later commit |
| story-props.js:76 / story-props.js:77 (3 places) | parlor | fault | 0.018 on z | open, fix in a later commit |
| levantine-setting.js:116 / levantine-setting.js:117 (1 place) | kitchen | joint | 0.018 on y | stone courses bonded at the joint |
| sign-props.js:33 / sign-props.js:34 (2 places) | parlor | fault | 0.017 on x | open, fix in a later commit |
| house.js:89 / keepsake-details.js:100 (1 place) | parlor | fault | 0.017 on x | open, fix in a later commit |
| ornaments.js:56 / ornaments.js:57 (1 place) | parlor | fault | 0.016 on z | open, fix in a later commit |
| ornaments.js:18 / ornaments.js:19 (18 places) | parlor | joint | 0.016 on z | wall trim fixed to its own wall |
| house.js:209 / ornaments.js:17 (9 places) | parlor | joint | 0.016 on z | wall trim set into the wall |
| ornaments.js:17 / ornaments.js:18 (49 places) | parlor | joint | 0.016 on z | wall trim fixed to its own wall |
| house.js:106 / house.js:107 (4 places) | studio | fault | 0.015 on y | open, fix in a later commit |
| house.js:40 / house.js:41 (21 places) | studio | fault | 0.015 on z | open, fix in a later commit |
| house.js:130 / ornaments.js:80 (2 places) | bedroom | fault | 0.015 on x | open, fix in a later commit |
| ornaments.js:199 / ornaments.js:200 (1 place) | parlor | fault | 0.015 on y | open, fix in a later commit |
| ornaments.js:166 / ornaments.js:167 (6 places) | kitchen | fault | 0.015 on y | open, fix in a later commit |
| ornaments.js:167 / ornaments.js:168 (6 places) | kitchen | fault | 0.015 on y | open, fix in a later commit |
| story-props.js:16 / story-props.js:77 (3 places) | parlor | fault | 0.014 on z | open, fix in a later commit |
| story-props.js:40 / story-props.js:45 (1 place) | kitchen | fault | 0.014 on y | open, fix in a later commit |
| sign-props.js:13 / sign-props.js:14 (20 places) | bedroom | fault | 0.013 on z | open, fix in a later commit |
| house.js:131 / world-dressing.js:69 (1 place) | bedroom | fault | 0.013 on y | open, fix in a later commit |
| house.js:200 / ornaments.js:17 (4 places) | parlor | joint | 0.013 on z | wall trim set into the wall |
| house.js:209 / ornaments.js:155 (5 places) | parlor | joint | 0.013 on z | wall trim set into the wall |
| music-boxes.js:23 / music-boxes.js:24 (12 places) | kitchen | fault | 0.012 on y | open, fix in a later commit |
| sign-props.js:89 / sign-props.js:94 (2 places) | parlor | fault | 0.012 on z | open, fix in a later commit |
| hanging-moon.js:18 / hanging-moon.js:30 (1 place) | bedroom | fault | 0.012 on x | open, fix in a later commit |
| keepsake-details.js:48 / keepsake-details.js:49 (1 place) | kitchen | fault | 0.012 on y | open, fix in a later commit |
| ornaments.js:124 / ornaments.js:125 (8 places) | kitchen | fault | 0.012 on y | open, fix in a later commit |
| world-dressing.js:20 / world-dressing.js:21 (1 place) | kitchen | fault | 0.011 on y | open, fix in a later commit |
| sign-props.js:96 / sign-props.js:98 (4 places) | parlor | fault | 0.011 on z | open, fix in a later commit |
| sign-props.js:88 / sign-props.js:94 (2 places) | parlor | fault | 0.011 on z | open, fix in a later commit |
| keepsake-details.js:96 / keepsake-details.js:97 (1 place) | parlor | fault | 0.011 on z | open, fix in a later commit |
| ornaments.js:179 / ornaments.js:180 (3 places) | kitchen | fault | 0.011 on y | open, fix in a later commit |
| fabric-shapes.js:21 / ornaments.js:117 (4 places) | kitchen | fault | 0.011 on y | open, fix in a later commit |
| sign-props.js:113 / sign-props.js:115 (1 place) | parlor | fault | 0.010 on y | open, fix in a later commit |
| keepsake-details.js:130 / mischief-art.js:68 (1 place) | studio | fault | 0.010 on y | open, fix in a later commit |

## Notes
- Joints were sorted by rule (roof and ridge, wall frame, stone piers, wall trim): each is a pattern call, not a look. A look at the joints is still owed.
- Open faults are fixed next, largest and nearest the middle of a room first: foliage through walls and pots, the cup and table row in the parlor, the eave scallops.

## Seen by eye (2026-12-28)
- Bear arms: gap .032 at the shoulder top, now .002 (src/render/story-props.js bearBody, arm at x*1.10). Gate: tests/bear-arms-2026-12-28.test.mjs.
- Brass ball beside the bear: NOT traced yet (not a knitting ball: world-dressing.js:35 is a linen ball, not brass).
- Dark pointed thing over the family portrait: NOT traced yet.
- Floats, states, sheet: NOT ASSESSED in this pass.
