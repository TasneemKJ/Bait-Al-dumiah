// Time for a player who lights the lamp as soon as the house waits (2026-12-24: the light stops at the edge of the day and
// of the night, and only the lamp goes on). The rules these tests check are the same; only who ends the day has changed.
// Day one's light also stands until the first mystery is solved (2026-12-27, tests/first-minutes-2026-12-27.test.mjs).
// These tests are about days and nights, not about that mystery: for them the daylight passes as if the story were told
// to its end (since 2026-12-28 the calm line waits for that too).
import * as sim from '../../src/simulation.js';
export function live(s,dt){
 const stands=sim.lightStands(s),{chapter}=s.story;
 if(stands)s.story.chapter=3;sim.step(s,dt);if(stands&&s.story.chapter===3)s.story.chapter=chapter;
 if(sim.houseWaits(s)){sim.changeLight(s);sim.step(s,1e-3)}
}
