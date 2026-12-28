import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../src/simulation.js';
import {SECRETS} from '../src/content.js';
import {translate,number} from '../src/i18n.js';
import {journalMarkup,placementMarkup,doorMarkup} from '../src/panels-ui.js';
import {button} from '../src/shell-markup.js';
import {ringKeys,keyRingMarkup,createKeyRing} from '../src/key-ring.js';
import {createGhost} from '../src/render/dolls.js';
import {carePose} from '../src/render/doll-acting.js';
import {createUIEvents} from '../src/ui-events.js';
import * as T from 'three';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');

test('Arabic whisper entries zero-pad with Arabic-Indic zero instead of mixed 0١',()=>{
 const s=sim.createState();s.settings.locale='ar';s.journal=['music-box'];
 const html=journalMarkup(s,{t:k=>translate('ar',k),n:v=>number('ar',v),button});
 assert.match(html,/<span class="entry-number">٠١<\/span>/);
 assert.doesNotMatch(html,/0١/);
});

test('keepsake placement and door cost labels avoid adjacent middle dot next to Arabic digits (F10)',()=>{
 const s=sim.createState();s.settings.locale='ar';s.buttons=999;s.journal=[...SECRETS];
 const placing=placementMarkup(s,{t:k=>translate('ar',k),n:v=>number('ar',v),button,placement:'plant',moveId:null,room:'kitchen',slot:0});
 assert.doesNotMatch(placing,/·\s*٨/);
 assert.match(placing,/\(٨ أزرار\)/);
 const door=doorMarkup(s,{t:k=>translate('ar',k),n:v=>number('ar',v),button,access:{bought:false}});
 assert.doesNotMatch(door,/·\s*٢٥/);
});

test('album key shows a news indicator while a milestone reward awaits collection and animates only new keys',()=>{
 const s=sim.createState();
 assert.deepEqual(ringKeys(s).map(k=>k.news),[false,false]);
 sim.care(s,'lina','tea');
 const withReward=ringKeys(s);
 assert.equal(withReward.find(k=>k.id==='album')?.news,true);
 const html=keyRingMarkup(withReward,k=>translate('en',k));
 assert.match(html,/class="ring-key has-news"[^>]*data-key="album"/);
 const claimed=sim.claim(s,'first-care');assert.equal(claimed.ok,true);
 assert.equal(ringKeys(s).find(k=>k.id==='album')?.news,false);
 const nodes=[];
 const host={append(n){nodes.push(n)},querySelector:()=>null,ownerDocument:{createElement(){
  return {set innerHTML(v){this.html=v},get innerHTML(){return this.html},setAttribute(){},className:'',isConnected:true};
 }}};
 const st=sim.createState();
 const kr=createKeyRing(host,()=>st,{t:k=>translate('en',k)});
 assert.doesNotMatch(kr.holder.innerHTML,/data-entering="true"/);
 st.journal=['music-box'];kr.update();
 assert.match(kr.holder.innerHTML,/data-entering="true"[^>]*data-key="album"/);
});

test('visitor ghost clears the bedroom front-right bedpost finial while keeping vertical bob anchor (F9)',()=>{
 const prevDoc=globalThis.document;
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},fillStyle:'',
 })})};
 try{
  const parent=new T.Group();
  const ghost=createGhost(parent);
  ghost.update(Math.PI*1.5/1.25,true,false,1);
  const bedpost={x:2.87,y:5.01,z:0.67};
  const dx=ghost.root.position.x-bedpost.x;
  const dy=ghost.root.position.y-bedpost.y;
  const dz=ghost.root.position.z-bedpost.z;
  assert.ok(dx>=0.42,`expected ghost x clearance >= 0.42 from bedpost, got ${dx}`);
  assert.ok(dz<0.4,`expected ghost z near bedroom plane (< 0.4 from bedpost), got ${dz}`);
  assert.ok(dy>0.18,`expected ghost hem clear above bedpost finial, got ${dy}`);
 }finally{globalThis.document=prevDoc}
});

test('Arabic sewing mend finish copy tells the player to leave with the mended bear cleanly',()=>{
 const full=translate('ar','stitchMendFinishedInstructions');
 const shortCopy=translate('ar','stitchMendFinishedShort');
 assert.doesNotMatch(full,/بجانب الطوق/);
 assert.doesNotMatch(shortCopy,/بجانب الطوق/);
 assert.doesNotMatch(full+shortCopy,/[!—]|لمس/);
});

test('work-dock, objective night toggle, sticky sheet header, held-item padding and phone toast clear visual gates',()=>{
 for(const css of ['stitch.css','tea.css','chime.css']){
  const text=read(css);
  assert.match(text,/\.dock\{[^}]*background:#/);
  assert.match(text,/\.night #ui\[data-\w+-active=true\] \.dock\{[^}]*background:#/);
 }
 const storyCss=read('story.css');
 assert.match(storyCss,/\.objective,\.night \.objective\{[^}]*overflow:hidden/);
 assert.match(storyCss,/\.night #ui \.objective \.clue-toggle\{[^}]*background:transparent/);
 assert.match(storyCss,/\.held-item\{[^}]*max-width:min\(264px/);
 const hudCss=read('hud.css');
 assert.match(hudCss,/dialog \.sheet-header\{[^}]*position:sticky/);
 assert.match(hudCss,/#ui \.time-tools\{pointer-events:auto/);
 assert.match(hudCss,/#app:not\(:has\(\.visitor-hint:not\(\[hidden\]\)\)\) #toast\{top:auto;bottom:calc\(96px/);
});

test('time-tools clock wrapper delegates taps to the light toggle button',()=>{
 let clicked=0;
 const lightBtn={disabled:false,dataset:{action:'light'},click(){clicked++}};
 const fakeClock={closest:sel=>sel==='[data-action]'?null:sel==='.time-tools'?{}:null};
 const listeners={};
 const host={
  querySelector:sel=>sel==='#light-button'?lightBtn:null,
  addEventListener(type,fn){listeners[type]=fn},
  removeEventListener(){},
 };
 createUIEvents(host,{dispatch(action){if(action==='light')clicked++},open(){},close(){},renderPanel(){},panelOpen:()=>false,toggleTools(){},toggleClue(){},collapseClue(){},select(){},chooseItem(){},cancelPlacement(){},confirmPlacement(){},askReset(){},changeRoom(){},changeSlot(){}});
 listeners.click({target:fakeClock});
 assert.equal(clicked,1);
});

test('idle dolls show subtle 12fps living motion when motion is enabled and hold still when reduced',()=>{
 const mk=()=>({body:{scale:{set(){}},rotation:{z:0}},arms:[{forearm:{rotation:{set(){}}},hand:{rotation:{set(){}}},rotation:{z:.19}},{forearm:{rotation:{set(){}}},hand:{rotation:{set(){}}},rotation:{z:-.19}}]});
 const a=mk(),b=mk();
 carePose(a,{action:'idle'},0.2,false);
 carePose(b,{action:'idle'},1.0,false);
 assert.notEqual(a.arms[0].rotation.z,b.arms[0].rotation.z);
 assert.notEqual(a.body.rotation.z,b.body.rotation.z);
 const s=mk();
 carePose(s,{action:'idle'},1.0,true);
 assert.equal(s.body.rotation.z,0);
 assert.equal(s.arms[0].rotation.z,.19);
});

test('home loop renders home preview when visible and unentered',()=>{
 const loop=read('app-loop.js');
 assert.match(loop,/app\.homeUI\?\.previewVisible[\s\S]*app\.world\?\.render\(app\.state,0,null\)/);
});
