import * as T from 'three';
import {createDolls} from '../src/render/dolls.js';

export function runArtChecks(){
 const checks=[];const check=(name,passed)=>checks.push({name,passed:Boolean(passed)});
 const view=createDolls(new T.Group());
 for(const doll of view.dolls){
  for(const eye of doll.eyes){
   eye.iris.geometry.computeBoundingBox();
   const size=eye.iris.geometry.boundingBox.getSize(new T.Vector3());
   check(`Face softness ${doll.id}: bead stays small and a little oval`,size.x<=.056&&size.y<=.062&&size.y>size.x);
   check(`Face softness ${doll.id}: bead is one solid dark colour (owner, 2026-12-27)`,!eye.iris.material.map&&!eye.iris.material.transparent&&eye.iris.material.color.r<.02);
   const upper=eye.upperLid?.geometry?.parameters?.radius,closed=eye.closedLid?.geometry?.parameters?.radius;
   check(`Face softness ${doll.id}: eyelid lines stay finer than brows`,upper<=.00135&&closed<=.0023);
  }
 }
 return checks;
}
