// The dolls as the owner's pictures show them (2026-12-27), made in Blender and shipped in public/dolls: bisque faces
// under a lot of wool hair, linen dresses and an apron with raised stitches and lace, brown leather shoes. Sizes are the
// pictures' own, in shares of the whole doll's height; docs/CHARACTERS.md §4 holds the facts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
import * as T from 'three';
import {dollFile} from './helpers/dolls.mjs';
import {textureCanvas} from './helpers/render-node.mjs';
import {createState} from '../src/simulation.js';
import * as M from '../src/render/doll-measures.js';
import {PICTURES,WHO,partGeometry} from '../src/render/doll-models.js';
import {createDolls} from '../src/render/dolls.js';
import {dollStuff} from '../src/render/doll-materials.js';
import {MOODS,wearMood} from '../src/render/doll-expression.js';
import {lensKeeper} from '../src/render/visual-policy.js';
import {UNFILM} from '../src/render/film-curve.js';
import {createPortraitScene} from '../src/render/doll-portraits.js';

const file=name=>new URL('../'+name,import.meta.url),read=name=>readFileSync(file(name),'utf8');
const house=t=>{textureCanvas(t);const root=new T.Group(),view=createDolls(root),state=createState();
 view.dolls.forEach(v=>{v.root.position.set(0,0,0);v.root.scale.setScalar(1);v.root.updateMatrixWorld(true)});
 return {root,view,state,doll:id=>view.dolls.find(v=>v.id===id)}};
const size=b=>b.getSize(new T.Vector3());
const near=(value,want,slack,what)=>assert.ok(Math.abs(value-want)<=slack,`${what}: ${value.toFixed(3)}, wanted ${want} give or take ${slack}`);
// Every point of the parts whose name fits, in the doll's own space.
const points=(root,name)=>{const out=[];root.traverse(o=>{if(!o.isMesh||!name.test(o.name))return;const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i++)out.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))});return out};
const span=list=>{assert.ok(list.length,'nothing of that name');return new T.Box3().setFromPoints(list)};
const TALL=1.33;

test('every number in the shipped dolls can be drawn: finite, in range, no broken triangle',()=>{
 for(const id of WHO){const data=dollFile(id);assert.equal(data.id,id);
  for(const part of data.parts){const g=partGeometry(part),n=g.attributes.position.count,what=id+' '+part.node+' '+part.stuff;
   for(const [k,a] of Object.entries(g.attributes)){assert.equal(a.count,n,what);assert.ok(a.array.every(Number.isFinite),what+' '+k)}
   for(const a of g.morphAttributes.position??[]){assert.equal(a.count,n);assert.ok(a.array.every(Number.isFinite),what+' '+a.name)}
   assert.equal(g.index.count%3,0);assert.ok(g.index.array.every(i=>i<n),what);
   const m=g.attributes.normal;let flat=0;for(let i=0;i<n;i++)if(Math.hypot(m.getX(i),m.getY(i),m.getZ(i))<.9)flat++;
   assert.equal(flat,0,what+': a normal without a direction draws as a black hole')}}
});
test('each glass eye fills its socket to both corners, so nobody sees through the head from the side',()=>{
 for(const id of WHO)for(const part of dollFile(id).parts.filter(p=>/^Eye[LR]$/.test(p.node))){
  const g=partGeometry(part);g.computeBoundingBox();const {min,max}=g.boundingBox,left=-min.x,right=max.x;
  assert.ok(Math.min(left,right)/Math.max(left,right)>.9,`${id} ${part.node} reaches ${left.toFixed(4)} left and ${right.toFixed(4)} right`)}
});
test('three dolls stay light enough for a phone, and nothing in their folder is unused',t=>{const {view}=house(t);let tri=0,draws=0,kilobytes=0;
 for(const v of view.dolls){let own=0;v.root.traverseVisible(o=>{if(!o.isMesh||o.material.visible===false)return;draws++;
   own+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});tri+=own;assert.ok(own<60000,v.id+' triangles '+own)}
 assert.ok(tri<165000,'what never shows is left out: '+tri);assert.ok(draws<=145,'draws '+draws);   // bare arms and legs, lace cuffs
 const files=readdirSync(file('public/dolls')).filter(f=>!f.startsWith('.'));for(const f of files)kilobytes+=statSync(file('public/dolls/'+f)).size/1024;
 assert.ok(kilobytes<7000,'on disk '+kilobytes);assert.deepEqual(files.sort(),[...WHO.map(i=>i+'.json'),...PICTURES.map(p=>p+'.webp')].sort());
});
test('the game moves them at the joints Blender gave them',()=>{const script=read('scripts/dolls/build_dolls.py');
 const n=v=>String(v).replace(/^(-?)0\./,'$1.'),has=line=>assert.ok(script.includes(line),line);
 has(`SHOULDER, UPPER, FORE = (${M.SHOULDER.map(n).join(', ')}), ${n(M.UPPER)}, ${n(M.FORE)}`);
 has(`ARM_OUT, ELBOW, HAND_TURN = ${n(M.ARM_REST)}, (-.24, -.32), ${n(M.HAND_REST)}`);assert.deepEqual(M.ELBOW_REST,[-.24,-.32]);
 has(`fore=${n(M.FORES.sami)}0)`);
 has(`LEG_X, KNEE, NECK = ${n(M.LEG_X)}, ${n(M.KNEE)}, (0, ${n(M.NECK)}, 0)`);has('SIZE = .90');assert.equal(M.SMALL,.9);
 has('HEAD, HEAD_AT = 1.0, (0, 1.119, .028)');assert.deepEqual(M.HEAD_AT,[0,1.119,.028]);
 for(const [id,q] of Object.entries(M.LIFT))assert.ok(new RegExp(`'${id}': dict\\([^)]*?lift=\\${String(q).slice(1)},`,'s').test(script),id+' face lift');
 for(const id of WHO){const {nodes}=dollFile(id);assert.deepEqual(nodes.Head.at,[0,M.NECK,0]);
  near(nodes.LeftArm.at[0],M.SHOULDER[0],1e-4,'shoulder');near(nodes.LeftArm.at[2],M.SHOULDER[2],1e-4,'shoulder, how far back');const reach=nodes.LeftHand.at.map((x,i)=>x-nodes.LeftForearm.at[i]);near(Math.hypot(...reach),Math.hypot(M.FORES[id]??M.FORE,.01),2e-3,id+' forearm');
  near(nodes.LeftLeg.at[1],M.HIP,1e-4,'hip');near(nodes.RightShin.at[1],M.KNEE,1e-4,'knee')}
});
test('a big head on a small body; eyes low and wide, a small mouth',t=>{const {view}=house(t);
 for(const v of view.dolls){const face=span(points(v.head,/^Head:(face|strand)/)),all=span(points(v.body,/:(wool|leather)$/));
  near(all.max.y,TALL,.05,v.id+' height');near(all.min.y,0,.012,v.id+' stands on the floor');
  near((all.max.y-face.min.y)/TALL,.345,.05,v.id+' head with its hair');near(size(face).x/TALL,.249,.02,v.id+' face width');
  const [a,b]=v.eyes.map(e=>e.getWorldPosition(new T.Vector3()));near(Math.abs(a.x-b.x),M.EYE[0]*2,1e-3,v.id+' eyes apart');
  near((a.y-face.min.y)/size(face).y,.37,.06,v.id+' eyes low on the head')}
});
test('Lina has two plaits, Noor buns and curls, Sami is a boy with round glasses',t=>{const {doll}=house(t),lina=doll('lina'),noor=doll('noor'),sami=doll('sami');
 assert.equal(lina.hairStyle.tails.length,2);assert.equal(noor.hairStyle.tails.length,0);assert.equal(sami.hairStyle.tails.length,0);
 for(const [i,tail] of lina.hairStyle.tails.entries()){const s=span(points(tail,/:wool$/));assert.equal(Math.sign(s.min.x),i?1:-1);near(size(s).y/TALL,.32,.04,'plait and tassel')}
 assert.ok(size(span(points(noor.head,/:wool$/))).x>size(span(points(sami.head,/:wool$/))).x+.02,'her buns stand out');
 assert.ok(lina.skirt&&noor.skirt&&!sami.skirt,'dresses and breeches');assert.ok(sami.spectacles&&!lina.spectacles&&!noor.spectacles);
 for(const v of [lina,noor]){assert.ok(points(v.body,/:lace$/).length>100,'lace');assert.ok(points(v.skirt,/:thread$/).length>1500,'raised stitches')}
});
test('the stitches face the player: none is sewn inside out',()=>{
 for(const id of WHO)for(const node of ['Dress','Overalls','Torso']){const part=dollFile(id).parts.find(p=>p.node===node&&p.stuff==='thread');if(!part)continue;
  const g=partGeometry(part),p=g.attributes.position,n=g.attributes.normal,[a,b,c]=[0,1,2].map(()=>new T.Vector3()),m=new T.Vector3();let good=0;
  for(let i=0;i<g.index.count;i+=3){[a,b,c].forEach((v,k)=>v.fromBufferAttribute(p,g.index.getX(i+k)));m.fromBufferAttribute(n,g.index.getX(i));
   const face=b.clone().sub(a).cross(c.clone().sub(a));if(face.dot(new T.Vector3(a.x,0,a.z))>0&&face.dot(m)>0)good++}
  // Those on a shoulder or a pocket's edge look up or sideways; sewn inside out, fewer than two in five would pass.
  assert.ok(good>g.index.count/3*.55,`${id} ${node}: ${good} of ${g.index.count/3}`)}
});
test('no hair hangs before an eye',t=>{const {view}=house(t);
 for(const v of view.dolls)for(const e of v.eyes){const at=e.getWorldPosition(new T.Vector3());
  const over=points(v.head,/:(wool|strand)$/).filter(q=>q.z>at.z-.02&&Math.hypot((q.x-at.x)/.034,(q.y-at.y)/.026)<1);
  assert.equal(over.length,0,`${v.id}: ${over.length} points`)}
});
// The owner's three sheets of 27 December show each doll from the front, a quarter, the side and the back.
test('sheets: the forearm is bare from the sleeve to the hand, with no gap at either end',t=>{const {view}=house(t);
 for(const v of view.dolls)for(const arm of v.arms){const skin=points(arm,/Forearm:bisque/);
  assert.ok(gap(skin,points(arm,/Forearm:linen/))<.02,v.id+' sleeve');assert.ok(gap(skin,points(arm,/Hand:bisque/))<.008,v.id+' wrist')}
});
test('sheets: the girls have bare legs over ankle socks, a lace collar all round, lace at the wrists and the hem',t=>{const {doll}=house(t);
 for(const id of ['lina','noor']){const v=doll(id),bare=span(points(v.legs[0],/:bisque/)),knit=span(points(v.legs[0],/:thread/)),hem=span(points(v.skirt,/:lace/));
  assert.ok(bare.max.y>hem.min.y,id+' the leg goes up under the hem');assert.ok(knit.max.y<hem.min.y-.04,id+' skin shows between hem and sock');
  const collar=points(v.torso,/^Torso:lace/).filter(p=>p.y>.77);for(const z of [1,-1])assert.ok(collar.some(p=>p.z*z>.05),id+' collar, side '+z);
  for(const a of v.arms)assert.ok(points(a,/Forearm:lace/).length>40,id+' cuff')}
});
// Red against blue, in the lighter half of the cloth: folds are shaded warm and would count as another dye.
const tint=part=>{const c=partGeometry(part).attributes.color,all=[];for(let i=0;i<c.count;i++)all.push([c.getY(i),c.getX(i)/Math.max(1e-4,c.getZ(i))]);
 return all.sort((a,b)=>b[0]-a[0]).slice(0,c.count>>1).map(p=>p[1]).sort((a,b)=>a-b)};
test('sheets: dress and apron are one cloth: rose for Lina, cream for Noor',()=>{const mid={};
 for(const id of ['lina','noor']){const list=tint(dollFile(id).parts.find(p=>p.node==='Dress'&&p.stuff==='linen')),at=q=>list[Math.floor(q*(list.length-1))];
  mid[id]=at(.5);assert.ok(at(.95)/at(.05)<1.35,`${id}: two cloths, ${at(.05)} to ${at(.95)}`)}
 assert.ok(mid.lina>mid.noor*1.4,'rose beside cream');
});
test("sheets: Sami's straps cross on his back, his trousers are one piece, his ears stand free of his hair",t=>{const {doll}=house(t),v=doll('sami');
 const back=points(v.garments,/Overalls:linen/).filter(p=>p.z<-.06&&p.y>.62&&p.y<.80);
 assert.ok(back.some(p=>Math.abs(p.x)<.016),'they meet in the middle');for(const s of [1,-1])assert.ok(back.some(p=>p.x*s>.05),'and part again');
 const seat=span(points(v.garments,/Overalls:linen/));for(const leg of v.legs)assert.ok(span(points(leg,/Leg:linen/)).max.y>seat.min.y+.01,'the legs go up into the seat');
 const ears=points(v.head,/:ear$/);for(const s of [1,-1]){const ear=span(ears.filter(p=>p.x*s>0)),c=ear.getCenter(new T.Vector3());
  const side=ears.filter(p=>p.x*s>0),over=points(v.head,/:(wool|strand)$/).filter(p=>{if(p.x*s<0||Math.abs(p.y-c.y)>.045||Math.abs(p.z-c.z)>.032)return false;
   const beside=side.filter(q=>Math.hypot(q.y-p.y,q.z-p.z)<.006);return beside.length>0&&p.x*s>Math.max(...beside.map(q=>q.x*s))});   // farther out than the ear beside it
  assert.equal(over.length,0,`ear ${s}: ${over.length} points of hair over it`)}
});
test('sheets: at rest the thumb is to the front; a hand that holds or waves is turned back',t=>{const {view,state,doll}=house(t);
 act(view,state,'idle',9);const v=doll('noor');assert.ok(Math.abs(Math.abs(v.arms[0].hand.rotation.y)-M.HAND_REST)<1e-6);
 assert.equal(Math.sign(v.arms[0].hand.rotation.y),-Math.sign(v.arms[1].hand.rotation.y));
 act(view,state,'tea',12);assert.equal(v.arms[0].hand.rotation.y,0);
});
test('the shoes are below the hem',t=>{const {view}=house(t);
 for(const id of ['lina','noor']){const v=view.dolls.find(d=>d.id===id);assert.ok(span(points(v.legs[0],/leather/)).min.y<span(points(v.skirt,/linen/)).min.y-.08)}
});
test('a mood moves the face a little and gently, and comes back',t=>{const {doll}=house(t),v=doll('lina'),face=v.face.find(m=>m.name==='Head:face');
 const worn=name=>face.morphTargetInfluences[face.morphTargetDictionary[name]];
 wearMood(v,'delighted',.016,false);assert.ok(worn('smile')>0&&worn('smile')<.3,'not at once');
 for(let i=0;i<120;i++)wearMood(v,'delighted',.016,false);assert.equal(worn('smile'),1);
 wearMood(v,'worried',0,true);assert.equal(worn('smile'),MOODS.worried[0]);assert.equal(worn('brow'),1,'still: at once');
 wearMood(v,'content',0,true);assert.equal(worn('smile'),0);assert.equal(worn('brow'),0);
 for(const [i,name] of face.geometry.morphAttributes.position.map(a=>a.name).entries())if(name!=='blink')
  assert.ok(face.geometry.morphAttributes.position[i].array.every(d=>Math.abs(d)<.012),name+' is small');
});
test('her portrait looks at the player with open eyes, whatever she does',t=>{const {doll}=house(t),v=doll('sami');
 v.face.forEach(m=>m.morphTargetInfluences?.fill(1));const {model}=createPortraitScene(v);let faces=0;
 model.traverse(o=>{if(o.morphTargetInfluences){faces++;assert.ok(o.morphTargetInfluences.every(x=>x===0))}});assert.ok(faces);
 assert.ok(v.face[0].morphTargetInfluences.some(x=>x===1),'hers are untouched');
 const room=new T.Texture();assert.equal(createPortraitScene(v,room).scene.environment,room,'lit by the same warm room as in the house');
});
test('the haze of the room does not lie over the dolls; loose hairs are soft and cast no shadow',t=>{const {view}=house(t);
 for(const v of view.dolls)v.body.traverse(o=>{if(!o.isMesh||!o.name.includes(':'))return;assert.equal(o.material.fog,false,o.name);
  const soft=/:(down|halo|flyaway)$/.test(o.name);assert.equal(o.material.transparent,soft,o.name);if(soft){assert.equal(o.castShadow,false);assert.equal(o.material.depthWrite,false)}});
});
test('the dolls are read before the house is built, and a missing doll is said, not hidden',async()=>{
 const main=read('src/main.js');assert.ok(main.startsWith("import './loading-gate.js';\n"),'first of all');
 assert.match(read('src/loading-gate.js'),/^(\/\/.*\n)*import '\.\/render\/doll-ready\.js';\n/,'and there before all else');
 const fresh=await import('../src/render/doll-models.js?fresh');assert.throws(()=>fresh.dollModel('lina'),/not read before/);
 await assert.rejects(fresh.loadDolls({json:async()=>{throw new Error('gone')},picture:async()=>new T.Texture()}),/gone/);
 assert.throws(()=>fresh.dollModel('lina'),/not read before/,'never half a cast');
});
// Where a part of hers is nearest to another, in house units.
const gap=(a,b)=>{let least=9;for(const p of a)for(const q of b)least=Math.min(least,p.distanceToSquared(q));return Math.sqrt(least)};
const act=(view,state,action,at)=>{state.dolls.forEach(d=>{d.action=action;d.lastCare=0});state.elapsed=at;view.update(state,.1,null);
 view.dolls.forEach(v=>v.root.updateMatrixWorld(true))};
test('tea: both hands hold the cup, its rim comes to the lips and not into them, the eyes go down to it together',t=>{const {view,state}=house(t);
 act(view,state,'tea',1.5);for(const v of view.dolls){const cup=[];
  for(const m of v.tea.children.filter(o=>o.isMesh)){const p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i++)cup.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))}
  const face=points(v.head,/^Head:face/),lips=v.head.localToWorld(new T.Vector3(0,M.HEAD_AT[1]+M.LIFT[v.id]+M.LIPS-M.NECK,.19)),rim=span(cup).max.y;
  near(rim-lips.y,.01,.03,v.id+' rim at the lips');const d=gap(cup,face);assert.ok(d>.004&&d<.045,v.id+' cup before the face: '+d);
  for(const a of v.arms)assert.ok(gap(points(a.hand,/Hand:/),cup)<.025,v.id+' holds it');
  const [a,b]=v.eyes.map(e=>e.iris.position.y);assert.equal(a,b);assert.ok(a<-.001,'they look at the cup')}
 act(view,state,'idle',9);for(let i=0;i<30;i++)view.update(state,.1,null);for(const v of view.dolls)assert.ok(Math.abs(v.eyes[0].iris.position.y)<1e-3);
});
test('asleep the cheek lies on the hand; comforted both hands are on the heart; at play the palms meet and never cross',t=>{const {view,state}=house(t);
 act(view,state,'rest',1.3);for(const v of view.dolls){const d=gap(points(v.arms[1].hand,/Hand:/),points(v.head,/^Head:face/));assert.ok(d<.015,v.id+' hand to cheek '+d)}
 act(view,state,'soothe',1.3);for(const v of view.dolls){const d=gap(...v.arms.map(a=>points(a.hand,/Hand:/)));assert.ok(d<.02,v.id+' hands '+d)}
 let least=9,most=0;for(let i=0;i<24;i++){act(view,state,'play',i/32);const [l,r]=view.dolls[0].arms.map(a=>span(points(a.hand,/Hand:/)));
  const d=r.min.x-l.max.x;least=Math.min(least,d);most=Math.max(most,d)}
 assert.ok(least>-.012&&least<.03,'they meet: '+least);assert.ok(most>.08,'and part: '+most);
});
test('chosen, she lifts her right hand and waves, once; with reduced motion she does not',t=>{const {view,state,doll}=house(t),v=doll('lina');
 const hand=()=>{v.root.updateMatrixWorld(true);return v.body.worldToLocal(v.arms[1].hand.getWorldPosition(new T.Vector3())).y};
 state.elapsed=1;view.update(state,.1,'noor');const low=hand();state.elapsed=1.1;view.update(state,.1,'lina');state.elapsed=1.6;view.update(state,.1,'lina');
 assert.ok(hand()>low+.2,'lifted');state.elapsed=4;view.update(state,.1,'lina');assert.ok(!v.greeting&&hand()<low+.05,'and down again');
 state.settings.reducedMotion=true;view.update(state,.1,'noor');state.elapsed=5;view.update(state,.1,'lina');assert.ok(!v.greeting);
});
test('walking, no shoe goes through the floor',t=>{const {view,state}=house(t);let lifted=0;
 for(let i=0;i<40;i++){state.elapsed=i*.17;view.update(state,1/30,'lina');for(const v of view.dolls){v.root.updateMatrixWorld(true);
  const floor=v.body.getWorldPosition(new T.Vector3()).y;for(const leg of v.legs){const y=span(points(leg.foot,/leather/)).min.y-floor;
   assert.ok(y>-.004,v.id+' '+y);lifted=Math.max(lifted,y)}}}
 assert.ok(lifted>.004,'and each foot is lifted in its turn');
});
// The lens puts the film curve on everything, and the painted wall and sky are not lit things: they are sent through
// it backwards first, so they come out as they were painted (pink, not grey).
test('the painted wall keeps its colours through the lens',()=>{
 const three=T.ShaderChunk.tonemapping_pars_fragment,mats=(text,n)=>[...text.matchAll(/mat3\(\s*([^;]*?)\s*\)\)?;/g)].slice(0,n)
  .map(m=>new T.Matrix3().fromArray(m[1].replace(/vec3\(|\)/g,'').split(',').map(Number)));
 const aces=three.slice(three.indexOf('ACESInputMat'));const [into,out]=mats(aces.replace(/\/\/.*$/gm,''),2),[fit,light]=mats(UNFILM,2).map(m=>m.invert());
 for(const n of ['toFit=inverse(','toLight=inverse(','(-b+sqrt(','1.-.983729*y','.0245786-.4329510*y','-.000090537-.238081*y'])assert.ok(UNFILM.includes(n),n);
 const each=(v,f)=>v.set(f(v.x),f(v.y),f(v.z)),exposure=1.05;
 for(const paint of [[.7,.52,.47],[.02,.02,.055],[.35,.30,.20],[.05,.05,.05]]){
  const y=each(new T.Vector3(...paint).applyMatrix3(fit),x=>Math.min(1,Math.max(0,x)));
  const x=each(y,v=>{const a=1-.983729*v,b=.0245786-.4329510*v,d=-.000090537-.238081*v;return (-b+Math.sqrt(Math.max(0,b*b-4*a*d)))/(2*a)});
  const lit=each(x.applyMatrix3(light),v=>Math.max(0,v)*.6/exposure);
  const film=each(lit.multiplyScalar(exposure/.6).applyMatrix3(into),v=>(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081)).applyMatrix3(out);
  film.toArray().forEach((v,k)=>near(v,paint[k],.004,'paint '+paint+' comes back'));
 }
 const lens=read('src/render/miniature-lens.js'),sky=read('src/render/atmosphere.js');
 assert.match(lens,/paint\.film\.value=renderer\.toneMappingExposure;composer\.render\(\);paint\.film\.value=0;/,'on for the lens only');
 assert.match(sky,/film>0\.\?unfilm\(c,film\):c/);
 assert.match(read('src/render/world-scene.js'),/createLens\(renderer,scene,camera,atmosphere\.table\)/,'the lens is told which paint');
});
test('Low goes without glow and blur, and High brings them back; a device that was too slow keeps them off',()=>{
 const on=lensKeeper();assert.deepEqual(['high','low','high'].map(q=>on(q,2,2)),[true,false,true]);
 assert.equal(on('high',1,2),false,'too slow');assert.equal(on('high',2,2),false,'for the rest of the session');
});
// What hangs on her follows her, and holds still when the player asked for less motion.
const strolling=(t,reduced)=>{const {view,state,doll}=house(t);state.settings.reducedMotion=reduced;
 state.dolls.forEach((d,i)=>{d.room=['kitchen','bedroom','studio'][i];d.action='idle'});const seen={skirt:0,plait:0,foot:0,sway:0};
 for(let i=0;i<900;i++){state.elapsed+=1/60;view.update(state,1/60,null,0,0);const v=doll('lina');
  seen.skirt=Math.max(seen.skirt,Math.abs(v.skirt.rotation.z)+Math.abs(v.skirt.rotation.x));
  seen.plait=Math.max(seen.plait,...v.hairStyle.tails.map(p=>Math.abs(p.rotation.z)+Math.abs(p.rotation.x)));
  seen.sway=Math.max(seen.sway,Math.abs(v.body.position.x));
  v.legs.forEach((leg,j)=>{seen.foot=Math.max(seen.foot,Math.abs(leg.position.x+v.body.position.x-(j?M.LEG_X:-M.LEG_X)))})}
 return seen};
test('her skirt and plaits follow her, and her feet do not slide when her weight shifts',t=>{const go=strolling(t,false);
 assert.ok(go.skirt>.004&&go.skirt<.08,'skirt '+go.skirt);assert.ok(go.plait>.008&&go.plait<.15,'plaits '+go.plait);
 assert.ok(go.sway>.0003,'she shifts her weight '+go.sway);assert.ok(go.foot<1e-6,'feet '+go.foot)});
test('skirt and plaits hang still with less motion',t=>{const calm=strolling(t,true);
 assert.equal(calm.skirt,0);assert.equal(calm.plait,0);assert.equal(calm.sway,0)});
test('a raised arm shows no night under its cuff, and the wire of the spectacles keeps a colour of its own',t=>{textureCanvas(t);
 assert.ok(dollStuff('brass','sami').metalness<=.6,'bare metal is black in a dim room');
 let seen=0;for(const doll of createDolls(new T.Group()).dolls)for(const arm of doll.arms)arm.traverse(o=>{
  if(!o.isMesh||!/:lace$/.test(o.name))return;const c=o.geometry.attributes.color;seen++;let least=9;
  for(let i=0;i<c.count;i++)least=Math.min(least,c.getX(i)+c.getY(i)+c.getZ(i));
  assert.ok(least>1.2,`${doll.id} ${o.name}: ${least.toFixed(2)}`)});
 assert.equal(seen,4,'two girls, two cuffs each');
});
test('no stitch is drawn a second time for a shadow its cloth casts already; socks, which are all thread, still cast',t=>{const {view}=house(t);
 const by={sewn:0,sock:0};for(const v of view.dolls)v.body.traverse(o=>{if(!o.isMesh||!/:thread$/.test(o.name))return;
  const sock=/Shin:/.test(o.name);by[sock?'sock':'sewn']++;assert.equal(o.castShadow,sock,o.name)});
 assert.ok(by.sewn>=5&&by.sock===6,JSON.stringify(by));
});
