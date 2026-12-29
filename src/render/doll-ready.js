import {loadDolls} from './doll-models.js';
// main.js imports this first (by loading-gate.js) and
// so waits here. Without the dolls the house cannot be built: createDolls says so, and
// the player gets the same way back as when the picture cannot start.
await loadDolls().catch(error=>console.error('The dolls could not be read:',error));
