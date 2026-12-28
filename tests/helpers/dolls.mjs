// Reads the dolls the game ships (public/dolls) from disk, as src/render/doll-ready.js does in a browser. Pictures are
// empty here: no pixels are claimed.
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {loadDolls,dollModel} from '../../src/render/doll-models.js';
export const dollFile=id=>JSON.parse(readFileSync(new URL(`../../public/dolls/${id}.json`,import.meta.url),'utf8'));
await loadDolls({json:async id=>dollFile(id),picture:async()=>new T.Texture()});
export {dollModel};
