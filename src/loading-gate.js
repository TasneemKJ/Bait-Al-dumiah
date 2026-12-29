// main.js waits here: the dolls are read, the first room of the loading card is lit, and the card is on the screen.
import './render/doll-ready.js';
import {loadingStep,painted} from './loading-step.js';
loadingStep(1);
await painted();
