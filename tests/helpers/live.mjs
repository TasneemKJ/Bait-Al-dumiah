// Time for a player who lights the lamp as soon as the house waits (2026-12-24: the light stops at the edge of the day and
// of the night, and only the lamp goes on). The rules these tests check are the same; only who ends the day has changed.
import * as sim from '../../src/simulation.js';
export function live(s,dt){sim.step(s,dt);if(sim.houseWaits(s)){sim.changeLight(s);sim.step(s,1e-3)}}
