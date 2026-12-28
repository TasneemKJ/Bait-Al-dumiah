// Three of three blind players overfilled the first cup (2026-12-24): the gold line and the tea were one brown, the pot hung in the
// air, a spill lay under the wrong cup, and emptying an overfull cup poured it over the tray.
import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import * as sim from '../src/simulation.js';import {createTeaTable} from '../src/render/tea-table.js';
import {textureCanvas} from './helpers/render-node.mjs';import {cupReady} from '../src/sim-tea.js';
import {createHoldPour,HOLD_TILT,STEADY_TILT} from '../src/tea-ui.js';import {TEA_TABLE} from '../src/content.js';
const lum=c=>{const f=v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4,h=c.getHex(),[r,g,b]=[h>>16,h>>8&255,h&255].map(v=>f(v/255));
 return .2126*r+.7152*g+.0722*b},contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
function table(t){textureCanvas(t);const s=sim.createState();sim.beginActivity(s,'tea');const v=createTeaTable(new T.Group());v.update(s);
 return {s,a:s.activities.active,v,get:n=>v.root.getObjectByName(n)}}
test('the line stands out from the tea and from the cup',t=>{
 const {get}=table(t),band=get('tea-target-band').material.color,tea=get('tea-liquid-surface').material.color,wall=get('tea-inner-wall').material.color;
 assert.ok(contrast(band,tea)>=3,`line and tea ${contrast(band,tea).toFixed(2)}`);
 assert.ok(contrast(band,wall)>=3,`line and wall ${contrast(band,wall).toFixed(2)}`);
 assert.ok(contrast(wall,tea)>=5,`wall and tea ${contrast(wall,tea).toFixed(2)}`);
 assert.ok(get('tea-target-band').geometry.parameters.tube>=.009);
});
function pour(target){const s=sim.createState();sim.beginActivity(s,'tea');const c=s.activities.active.cups[0];c.target=target;
 const hold=createHoldPour(()=>sim.teaStatus(s),(k,v)=>k==='tea-control'?sim.controlTea(s,v):sim.releaseTea(s));hold.start(0);
 const ready=[];for(let t=0;t<6&&c.fill<target+.08;t+=1/60){hold.tick(1/60);sim.step(s,1/60);if(cupReady(c))ready.push(t)}
 return ready.length/60}
test('a held cup gives about a second to stop at the line, and never stops by itself',()=>{
 for(const target of [.6,.7,.8]){const time=pour(target);assert.ok(time>=.8&&time<=1.6,`${target}: ${time.toFixed(2)} s`)}
 assert.ok(STEADY_TILT<HOLD_TILT);
});
test('the pot stands on the table until it pours, and there again after',t=>{
 const {s,a,v}=table(t);for(let i=0;i<60;i++){s.elapsed+=1/60;v.update(s)}
 const low=v.status().pot.position;assert.ok(low[1]<=.17,`its foot is on the table: ${low[1]}`);
 assert.ok(Math.abs(low[0])<.05,'and behind the cups, not past the table edge');
 a.pressed=true;a.tilt=HOLD_TILT;for(let i=0;i<60;i++){s.elapsed+=1/60;v.update(s)}
 assert.ok(v.status().pot.position[1]>low[1]+.2);assert.ok(v.status().stream.visible);
 a.pressed=false;a.tilt=0;for(let i=0;i<60;i++){s.elapsed+=1/60;v.update(s)}
 assert.ok(Math.abs(v.status().pot.position[1]-low[1])<.01);
});
test('a spill lies by the cup that spilled; emptying it, or serving, wipes the tray',t=>{
 const {s,a,v,get}=table(t);a.aim=a.cups[1].x/TEA_TABLE.aimSpan;a.cups[1].fill=1.2;a.pressed=true;a.tilt=1;sim.step(s,.3);v.update(s);
 assert.ok(a.spills>0);assert.ok(Math.abs(get('tea-spill-patch').position.x-a.cups[1].x)<.12);
 sim.releaseTea(s);assert.ok(sim.emptyTeaCup(s,1).ok);assert.equal(a.spills,0);v.update(s);assert.equal(v.status().spillVisible,false);
 a.spills=.3;for(const c of a.cups)c.fill=c.target;assert.ok(sim.serveTea(s).ok);assert.equal(a.spills,0);
});
test('when her tea was asked for, Lina drinks it after the table',t=>{
 const {s,a}=table(t);for(const c of a.cups){c.fill=c.target;a.poured+=c.fill}assert.ok(sim.serveTea(s).ok);sim.endActivity(s);
 const lina=s.dolls.find(d=>d.id==='lina');assert.equal(lina.action,'tea');assert.ok(lina.actionUntil>s.elapsed+2);
});
