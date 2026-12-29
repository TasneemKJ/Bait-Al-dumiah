import {readFileSync} from 'node:fs';
// The first five minutes, played blind on a new save, one round after another (2026-12-28).
// Each test is one moment a stranger waited, got lost or did not know what to do. The lists: studio/play/evidence/2026-12-28-first-five.
import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import * as sim from '../src/simulation.js';import {translate} from '../src/i18n.js';
import {createTeaTable} from '../src/render/tea-table.js';import {teaView,teaViewKey,createHoldPour} from '../src/tea-ui.js';
import {keyRingMarkup,ringKeys} from '../src/key-ring.js';import {createPorterBell} from '../src/porter-bell.js';
import {shortOf} from '../src/tea-view.js';import {opensFirst} from '../src/objective-ui.js';import {stepTea} from '../src/sim-tea.js';
import {TEA_TABLE,ROOMS,STITCH_TABLE,STITCH_PATTERNS} from '../src/content.js';import {createQuiet} from '../src/quiet-hud.js';import {installView} from '../src/app-view.js';import {storyObjective,storyMarkup,signAsks} from '../src/story-ui.js';import {objectInfo} from '../src/object-ui.js';
import {createSewingPlay} from '../src/render/sewing-play.js';import {createSeamDone,LAST_STITCH,BEAR_SHOWN} from '../src/seam-done.js';
import {stitchView} from '../src/stitch-view.js';import {fillStitch} from './tea-test-helpers.mjs';
import {accessEntries} from '../src/house-access.js';import {teaThanks} from '../src/tea-to-her.js';
import {createStoryProps,AJAR,tinAjar,TUCKED,BEAR_LIES,BEAR_HOME,CHIN_DOWN,strumAt} from '../src/render/story-props.js';
import {belly} from '../src/render/thread-props.js';import {createHouse} from '../src/render/house.js';import {sceneObjectAction} from '../src/object-ui.js';
import {THINGS} from '../src/render/world-dressing.js';
import {nextDoor,withFullHand} from '../src/render/world-pointers.js';import {installFeedback} from '../src/app-feedback.js';import {stitchFraming,MEND_VIEW} from '../src/render/stitch-camera.js';
import {stirred,STIR} from '../src/render/levantine-setting.js';import {activitiesCommands} from '../src/cmd-activities.js';import {storyCommands} from '../src/cmd-story.js';import {houseCommands} from '../src/cmd-house.js';
import {textureCanvas} from './helpers/render-node.mjs';

function table(t){textureCanvas(t);const s=sim.createState();sim.beginActivity(s,'tea');const v=createTeaTable(new T.Group());v.update(s);
 return {s,cups:s.activities.active.cups,v,get:(i,n)=>v.root.getObjectByName('tea-cup-'+i).getObjectByName(n)}}
const top=(o,h)=>o.position.y+h;

test('round 21: the gold line of a good cup is never under its tea',t=>{
 const {s,cups,v,get}=table(t);
 for(const off of [-.06,0,.06]){cups[0].fill=cups[0].target+off;v.update(s);
  assert.ok(sim.teaStatus(s).cups[0].ready);
  assert.ok(get(0,'tea-target-band').position.y>=top(get(0,'tea-liquid-surface'),.004)-1e-9,`${off}: the tea hides the line`)}
});
test('round 21: a cup poured past its line stands at the rim and runs down its side; a good one does not',t=>{
 const {s,cups,v,get}=table(t);cups[0].fill=cups[0].target+.2;cups[1].fill=cups[1].target;v.update(s);
 assert.equal(get(0,'tea-over-the-rim').visible,true);assert.equal(get(1,'tea-over-the-rim').visible,false);
 assert.ok(top(get(0,'tea-liquid-surface'),.004)>TEA_TABLE.cupHeight-.03,'the tea is at the rim');
 cups[0].fill=0;v.update(s);assert.equal(get(0,'tea-over-the-rim').visible,false,'an emptied cup is wiped');
});
test('round 21: the tea climbs to the rim without a jump',t=>{
 const {s,cups,v,get}=table(t);let last=null;
 for(let f=0;f<=1.2;f+=.005){cups[0].fill=f;v.update(s);const y=get(0,'tea-liquid-surface').position.y;
  if(last!==null)assert.ok(y>=last-1e-9&&y-last<.012,`at ${f.toFixed(3)}: ${last} to ${y}`);last=y}
});
test('round 21: after each pour the strip says how that cup stands',()=>{
 for(const locale of ['ar','en']){
  const s=sim.createState();s.settings.locale=locale;sim.beginActivity(s,'tea');const c=s.activities.active.cups,t=k=>translate(locale,k);
  const says=()=>teaView(s,sim.teaStatus(s)).shortInstructions;
  assert.equal(says(),t('teaPointerShort'));
  c[0].fill=.3;assert.equal(says(),t('teaLowShort'));c[0].fill=c[0].target*.7;assert.equal(says(),t('teaMoreShort'));
  c[0].fill=c[0].target*.87;assert.equal(says(),t('teaNearShort'));
  s.activities.active.pressed=true;assert.equal(says(),t('teaPointerShort'),'while the finger pours the rule stays');s.activities.active.pressed=false;
  c[0].fill=c[0].target;assert.equal(says(),t('teaNextShort'));
  c[1].fill=1.1;assert.equal(says(),t('teaEmptyShort'));
  c[1].fill=c[1].target;assert.equal(says(),t('teaReadyShort'));
  for(const k of ['teaLowShort','teaNearShort','teaMoreShort','teaNextShort'])assert.notEqual(t(k),k)}
});
test('round 21: the strip is written again when the finger lifts, not only when a cup changes',()=>{
 const s=sim.createState();sim.beginActivity(s,'tea');s.activities.active.cups[0].fill=.3;
 const key=()=>teaViewKey(s,sim.teaStatus(s),'pointer',null);
 s.activities.active.pressed=true;const held=key();s.activities.active.pressed=false;assert.notEqual(key(),held);
});

// Round 22. Four of four served the tea and saw nobody drink it; the next question stood on the picture at once.
function serveAtTable(day=1){
 const s=sim.createState();s.day=day;sim.beginActivity(s,'tea');for(const c of s.activities.active.cups){c.fill=c.target;s.activities.active.poured+=c.fill}
 const calls=[],ok=n=>(...a)=>{calls.push([n,...a]);return true};
 const quiet={update(){},cancel(){},clear(){},respond(){}};
 const app={state:s,session:{entered:true},audio:{effect(){},setPaused(){}},canvas:{focus(){}},host:{dataset:{},querySelector:()=>null},
  world:{setTeaActive(){},setStitchActive(){},setChimeActive(){},setEnabled(){},focusDoll:ok('focusDoll')},roomViews:{update(){}},
  objectControls:{update(){}},storyUI:quiet,teaUI:quiet,ui:{tick(){},t:k=>k},save(){},answer:ok('answer'),dispatch:ok('dispatch')};
 installView(app);return {s,app,calls}}
test('round 22: the tea she wished for is seen: the table is left by itself and the view goes to her while she drinks',()=>{
 const {s,app,calls}=serveAtTable();app.updateWorkUI(.1);assert.ok(sim.serveTea(s).wish);
 app.updateWorkUI(.5);assert.ok(app.physicalActivity(),'the tray is seen going first');
 for(let i=0;i<10;i++)app.updateWorkUI(.1);
 assert.equal(app.physicalActivity(),null);assert.deepEqual(calls,[['focusDoll','lina'],['answer','teaSuccessFirst']]);
 assert.equal(sim.teaDrunkBy(s),'lina');for(let i=0;i<50;i++)sim.step(s,.1);assert.equal(sim.teaDrunkBy(s),null);
});
test('round 22: when her cup is empty the whole house is seen again, unless the player went somewhere',()=>{
 for(const [went,want] of [['lina',1],['noor',0]]){const {s,app,calls}=serveAtTable();sim.serveTea(s);
  for(let i=0;i<13;i++)app.updateWorkUI(.1);app.updateWorkUI(.1);assert.ok(!calls.some(c=>c[0]==='dispatch'),'she is still drinking');
  app.host.dataset.focusDoll=went;for(let i=0;i<50;i++)sim.step(s,.1);for(let i=0;i<5;i++)app.updateWorkUI(.1);
  assert.equal(calls.filter(c=>c[0]==='dispatch'&&c[1]==='camera').length,want)}
});
test('round 22: a tea poured for practice stays at the table, to pour again',()=>{
 const {s,app,calls}=serveAtTable();s.wishes.push('lina');assert.ok(sim.serveTea(s).ok);
 for(let i=0;i<40;i++)app.updateWorkUI(.1);assert.equal(app.physicalActivity(),'tea');assert.equal(calls.length,0);
});
test('round 22: words that came while something covered them are shown after it, with their whole time',()=>{
 const q=createQuiet();q.tick(0,{text:'one'});q.touch(20);q.tick(20,{text:'one',busy:true});
 q.tick(20.2,{text:'two',busy:true});q.tick(24,{text:'two',busy:true});
 q.away(24.1);assert.equal(q.tick(24.2,{text:'two'}).paper,true,'the touch that closed the close look folded the new line');
 assert.equal(q.tick(28,{text:'two'}).paper,true);
});

// Round 23. Four of five got lost at the thread board: the clue was found, and nothing at the board said so.
const looked=(...ids)=>{const s=sim.createState();s.wishes.push('lina');s.cares=1;for(const id of ids)assert.ok(sim.lookAtSign(s,'prop:'+id));return s};
const ribbon=(s,key,locale)=>storyMarkup(s,{t:k=>translate(locale,k),object:objectInfo(s,key),held:null,action:null,feedback:null});
test('round 23: a sign looked at asks the next question where the player stands, not only back in the house',()=>{
 for(const locale of ['ar','en']){const s=looked('noor-bear'),t=k=>translate(locale,k);
  assert.ok(ribbon(s,'prop:noor-bear',locale).includes(t('story-mended-friend-0-seen-noor-bear')));
  sim.lookAtSign(s,'prop:thread-board');
  assert.ok(ribbon(s,'prop:thread-board',locale).includes(t('story-mended-friend-0-seen-both')))}
});
test('round 23: a sign that says nothing yet, or no longer, keeps its paper to its name',()=>{
 const s=looked('noor-bear');assert.equal(signAsks(s,'prop:flower-string'),false);assert.equal(signAsks(s,'prop:thread-board'),false);
 assert.equal(signAsks(s,null),false);s.story.step=1;assert.equal(signAsks(s,'prop:noor-bear'),false);
});
test('round 23: the folded tag asks what is open now',()=>{
 for(const locale of ['ar','en']){const t=k=>translate(locale,k),tag=(...ids)=>storyObjective(looked(...ids),t).folded;
  const tags=[tag(),tag('noor-bear'),tag('noor-bear','thread-board')];
  assert.equal(new Set(tags).size,3,tags.join(' / '));for(const x of tags)assert.ok(!x.startsWith('story-'),x);
  assert.equal(tag('thread-board'),tag())}
});

// Round 24. Six of six sewed the whole seam and were asked for one more press, then another; and nobody ever saw the bear mended.
function sewn(){const s=sim.createState();s.wishes.push('lina');s.cares=1;s.story.step=1;s.story.pick='red';
 assert.equal(sim.interactStory(s,'prop:sewing-machine').startedActivity,'stitch');fillStitch(s);return s}
function seam(s){const calls=[],app={state:s,dispatch:a=>{calls.push(a);if(a==='stitch-finish')sim.finishStitch(s)},
  leaveWork:id=>{calls.push('leave:'+id);sim.endActivity(s)}};return {calls,done:createSeamDone(app)}}
test('round 24: the last stitch ends the seam by itself, the bear is shown, then it goes home in the hand',()=>{
 const s=sewn(),{calls,done}=seam(s);s.activities.active.pressed=true;done.tick('stitch',LAST_STITCH*3);assert.deepEqual(calls,[],'never under the finger');
 s.activities.active.pressed=false;done.tick('stitch',LAST_STITCH*.6);assert.deepEqual(calls,[]);done.tick('stitch',LAST_STITCH*.6);
 assert.deepEqual(calls,['stitch-finish']);done.tick('stitch',BEAR_SHOWN*.6);assert.equal(calls.length,1);
 done.tick('stitch',BEAR_SHOWN*.6);assert.deepEqual(calls,['stitch-finish','leave:stitch']);assert.equal(sim.storyStatus(s).held,'mended-bear');
});
test('round 24: an embroidery stays on the table when it is done, to look at or to sew again',()=>{
 const s=sim.createState();sim.beginActivity(s,'stitch');fillStitch(s);const {calls,done}=seam(s);
 for(let i=0;i<200;i++)done.tick('stitch',.1);assert.deepEqual(calls,['stitch-finish']);
});
test('round 24: when the bear is mended the board holds the bear, not a scrap of cloth',t=>{
 textureCanvas(t);const s=sewn(),v=createSewingPlay(new T.Group()),get=n=>v.root.getObjectByName(n);
 v.update(s);assert.equal(get('stitch-mended-bear').visible,false);
 sim.finishStitch(s);v.update(s);assert.equal(get('stitch-mended-bear').visible,true);
 for(const n of ['stitch-bear-mending-patch','stitch-accepted-thread','stitch-finished-tableau'])assert.equal(get(n).visible,false,n);
 const e=sim.createState();sim.beginActivity(e,'stitch');fillStitch(e);sim.finishStitch(e);v.update(e);
 assert.equal(get('stitch-mended-bear').visible,false);assert.equal(get('stitch-finished-tableau').visible,true);
});
test('round 24: a closed seam asks only for the finger to lift, in the words the screen really shows',()=>{
 assert.match(translate('ar','stitchReadyShort'),/ارفع إصبعك/);assert.match(translate('en','stitchReadyShort'),/lift your finger/);
 for(const l of ['ar','en'])for(const k of ['Short','Instructions'])
  assert.doesNotMatch(translate(l,'stitchReady'+k),/الطوق|hoop/)});
test('round 24: the good news is said once at the table',()=>{
 for(const locale of ['ar','en']){const s=sewn();s.settings.locale=locale;sim.finishStitch(s);const v=stitchView(s,sim.stitchStatus(s));
  assert.doesNotMatch(v.instructions+v.shortInstructions,/أصلح|mended/);
  assert.equal(v.status,translate(locale,'story-mended-friend-1-done'))}
});

// Round 25. The first question came with a girl nobody had met and a bear nobody had seen; the button said only «hint».
test('round 25: the first question is one question, and its button shows the bear it speaks of',()=>{
 for(const locale of ['ar','en']){const s=looked(),t=k=>translate(locale,k),o=storyObjective(s,t);
  assert.equal(o.action,'select-object');assert.equal(o.value,'prop:noor-bear');assert.notEqual(o.label,t('storyHelp'));
  assert.equal(o.copy.match(/[?؟]/g).length,1,o.copy);
  sim.lookAtSign(s,'prop:noor-bear');const next=storyObjective(s,t);assert.equal(next.value,'prop:thread-board','since 2026-12-29 it names the next place');
  assert.equal(next.label,t('to-thread-board'))}
});
test('round 25: the first question stays up until the bear, the board or a hint is asked for',()=>{
 const s=sim.createState();assert.equal(sim.opening(s),null,'the tea comes first');
 s.wishes.push('lina');s.cares=1;assert.equal(sim.opening(s),'noor');
 assert.match(readFileSync(new URL('../src/app-loop.js',import.meta.url),'utf8'),/asked\?1\.12:\.05/,'her name stands over her head');
 const h=looked();h.story.help=1;assert.equal(sim.opening(h),null);assert.equal(sim.opening(looked('thread-board')),null);
 const later=looked();later.story.step=1;assert.equal(sim.opening(later),null);
 const night=looked();night.settings.locale='ar';night.story.chapter=1;assert.equal(sim.opening(night),null);
});

// Round 26. «Noor says it is asleep»: the bear sat bolt upright with open eyes, half behind a book.
test('round 26: the mended bear lies on the pillow, and nothing stands between it and the eye',t=>{
 textureCanvas(t);const root=new T.Group(),v=createStoryProps(root),s=looked(),bear=()=>root.getObjectByName('story-mended-bear');
 v.update(s);assert.equal(bear().rotation.x,0,'torn, it sits');
 s.story.chapter=1;s.story.step=0;v.update(s);assert.equal(bear().rotation.x,BEAR_LIES);assert.ok(BEAR_LIES<-1,'on its back');
 root.updateWorldMatrix(true,true);const box=new T.Box3().setFromObject(bear()),size=box.getSize(new T.Vector3());
 assert.ok(size.z>size.y,'lying, not sitting');
 const [make,x,z,y]=THINGS.bedroom[0],book=new T.Group();make(book,x,z);book.position.y=y;
 const bedroom=bear().position.clone().sub(new T.Vector3(...BEAR_HOME));book.position.add(bedroom);
 const b=new T.Box3().setFromObject(book);assert.ok(b.min.x>box.max.x,'the book stands clear of it');
});

// Round 27, and again in round 38. After the bear slept nothing led on; then closing its paper jumped to a cabinet by
// itself. Now the paper names the next thing, and the cross only closes.
test('round 38: the sleeping bear offers the cabinet by name, and its cross only closes',()=>{
 const s=looked();s.story.chapter=1;s.story.step=0;const next=sceneObjectAction(s,'prop:noor-bear');
 assert.deepEqual([next.action,next.value],['select-object','prop:music-cabinet']);
 for(const l of ['ar','en'])assert.match(translate(l,next.label),/خزانة الموسيقى|music cabinet/);
 const calls=[];storyCommands['deselect-object']({dispatch:(...a)=>calls.push(a),storyUI:{clear(){}},world:{clearObjectSelection(){}}});
 assert.deepEqual(calls,[]);s.story.step=1;assert.notEqual(sceneObjectAction(s,'prop:noor-bear')?.value,'prop:music-cabinet');
});
test('round 38: the sleeping bear lies on the bed: no gap under its rump or its head, chin down, no stitch on its face',t=>{
 textureCanvas(t);const h=createHouse(new T.Group()),p=createStoryProps(h.root),s=looked();s.story.chapter=1;s.story.step=0;
 s.settings.reducedMotion=true;p.update(s);h.root.updateWorldMatrix(true,true);const bear=p.root.getObjectByName('story-mended-bear');
 const shown=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true},within=(o,g)=>{for(let q=o;q;q=q.parent)if(q===g)return true;return false};
 const bed=[];h.root.traverse(o=>{if(o.isMesh&&shown(o)&&!within(o,bear))bed.push(o)});
 const ray=new T.Raycaster(),v=new T.Vector3(),gap=ours=>{let least=9;bear.traverse(o=>{if(!o.isMesh||!shown(o))return;const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i+=3){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(!ours(v))continue;ray.set(v.clone().setY(v.y+.15),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(bed,false)[0];if(hit)least=Math.min(least,v.y-hit.point.y)}});return least};
 // The pillow begins behind z -.77; the quilt lies before -.62.
 const all=gap(v=>v.z>-.62),top=gap(v=>v.z<-.78);
assert.ok(all<.012&&all>-.05,`rump ${all.toFixed(3)}`);assert.ok(top<.045&&top>-.05,`head ${top.toFixed(3)}`);
 assert.ok(CHIN_DOWN>.3,'its closed eyes are seen');
 assert.ok(bear.getObjectByName('story-bear-mended').getObjectByName('story-bear-blanket'),'under its blanket');
 assert.ok(TUCKED.top>.17&&TUCKED.top<.21,'to the chest: the stitches under it, the muzzle over it');assert.ok(belly(.22)<.085&&belly(.16)===.085);
});
test('round 27: no other key lies about while the cabinet\'s key is lost; it is there when it is needed',()=>{
 const s=looked();s.story.chapter=1;s.story.step=0;assert.equal(sim.musicStatus(s).out,false);
 s.story.step=1;assert.equal(sim.musicStatus(s).out,false);s.story.step=2;assert.equal(sim.musicStatus(s).out,true);
 s.day=3;s.story.step=0;assert.equal(sim.boxNight(s),false,'no night of theirs before the cabinet gives the key');
});

// Round 28. The basket of yarn is where anyone looks for a thread; it hopped, and said nothing about the thread.
test('round 28: while a thread is looked for, the places that hold thread say what is in them',()=>{
 const run=(s,...a)=>{const said=[];houseCommands[a[0]]({state:s,ui:{t:k=>translate('ar',k)},answer:x=>said.push(x),say:x=>said.push(x),
  audio:{effect(){}},world:{nudgeThing(){},rattleBox:()=>true},save(){}},a[1]);return said};
 const s=looked('noor-bear');assert.deepEqual(run(s,'touch-thing','yarn-basket'),[translate('ar','seek-yarn-basket')]);
 assert.deepEqual(run(s,'touch-thing','thread-jars'),[translate('ar','seek-thread-jars')]);
 assert.deepEqual(run(s,'touch-thing','studio-flowers'),[],'the rest answer with a movement and a sound');
 for(const l of ['ar','en'])for(const k of ['seek-yarn-basket','seek-thread-jars'])assert.doesNotMatch(translate(l,k),/نعنع|علبة|mint|\btin\b/i);
 // The night's hiding place lies over the basket: by day the touch is the basket's.
 assert.deepEqual(sim.nookTouch(s,'yarn'),{thing:'yarn-basket'});
 s.mischief.item='spoon';assert.deepEqual(sim.nookTouch(s,'yarn'),{search:'yarn'});s.mischief.item='';
 s.story.step=1;assert.deepEqual(run(s,'touch-thing','yarn-basket'),[],'nobody is asking any more');
 assert.deepEqual(run(s,'turn-key',{doll:'sami',turns:.25}),[translate('ar','musicBoxLocked')]);
});

// Round 29. The sofa opened under a pale veil; and every room was reached only by way of the whole house.
test('round 29: from one room a touch on the room beside it goes there',()=>{
 const from=(o={})=>nextDoor({focused:'bedroom',looking:null,holding:false,under:'parlor',hitRoom:null,...o});
 assert.deepEqual(from(),{roomTap:'parlor'});assert.deepEqual(from({hitRoom:'parlor'}),{roomTap:'parlor'},'not the sofa through the veil');
 assert.equal(from({under:'bedroom'}),null);assert.equal(from({under:null}),null,'the garden is no room');
 assert.equal(from({hitRoom:'bedroom'}),null,'a thing of this room that stands before the next is still this room\'s');
 assert.equal(from({looking:'prop:moon-bed'}),null);assert.equal(from({holding:true,hitRoom:'parlor'}),null,'a thing in the hand is given');
 assert.equal(from({focused:null}),null);
});

// Round 30. As the music cabinet opened, three messages came at once and the new question went unread.
test('round 30: the house\'s news waits while the story turns and while a thing is carried; an answer does not',()=>{
 const s=sim.createState(),shown=[],app={state:s,session:{},host:{},ui:{toast:m=>shown.push(m)},physicalActivity:()=>false};
 installFeedback(app);let now=1e12;const tick=()=>app.showNotice(now+=9999);
 s.elapsed=100;s.story.chapter=1;s.story.step=0;s.story.lastActionAt=95;
 app.tellNews('news');app.say('answer');tick();tick();assert.deepEqual(shown,['answer'],'the story has just turned');
 s.elapsed=130;s.story.step=2;assert.ok(sim.storyStatus(s).held,'the bent cylinder is in the hand');tick();assert.deepEqual(shown,['answer']);
 s.story.step=0;tick();assert.deepEqual(shown,['answer','news'],'told once the house is quiet');
});

// Round 31. One card gave an order, a riddle and two questions; three of four strangers wanted to stop there.
test('round 31: first where to go, then the riddle, and a wrong tune says its flowers hang in the house',()=>{
 for(const l of ['ar','en']){
  const s=sim.createState(),t=k=>translate(l,k),card=()=>storyObjective(s,t);s.cares=1;s.story.chapter=1;s.story.step=2;
  assert.equal(card().copy,t('story-lost-song-2-go'));assert.doesNotMatch(card().copy,/[؟?]/,'an order alone');
  assert.match(card().folded,/سامي|Sami/,'folded, it keeps the place');assert.equal(card().value,'prop:sewing-machine');
  assert.equal(opensFirst(card()),false,'round 37: it names a place, so a touch goes there');
  assert.equal(sim.lookAtSign(s,'prop:sewing-machine'),true);assert.equal(opensFirst(card()),true,'a question opens');assert.equal(card().copy,t('story-lost-song-2-ask'));
  assert.equal(card().value,'prop:flower-string');assert.deepEqual(sim.restore(JSON.stringify(s)).story.seen,['sewing-machine']);
  assert.equal(sim.interactStory(s,'prop:sewing-machine','play').message,'story-lost-song-wrong-look');
  for(const k of ['flower-string','flower-cloth'])sim.lookAtSign(s,'prop:'+k);
  assert.equal(sim.interactStory(s,'prop:sewing-machine','play').message,'story-lost-song-wrong');
  assert.match(card().folded,/سامي|Sami/);
 }
 const old=sim.createState();old.story.chapter=1;old.story.step=2;old.story.pins=[0,0,0,0];assert.equal(sim.placeFirst(old),null);
});

// Round 32. The second half of the seam took four drags: the bead was a speck, and the reason went as the finger lifted.
test('round 32: the bead is a bead one can see, and a needle that left the line says so with the way back',t=>{
 textureCanvas(t);const s=sim.createState();s.cares=1;s.story.step=1;s.story.pick='red';sim.interactStory(s,'prop:sewing-machine');
 const play=createSewingPlay(new T.Group());play.update(s);const bead=play.root.getObjectByName('stitch-next-guide-point');
 bead.geometry.computeBoundingSphere();assert.ok(bead.geometry.boundingSphere.radius>=.025);assert.ok(bead.getObjectByName('stitch-bead-seat'));
 const said=[],app={state:s,stitchUI:{respond:m=>said.push(m)},save(){},ui:{tick(){}}};
 const a=s.activities.active;a.section=1;a.distance=.2;a.passFrom={section:1,distance:.2};a.pressed=true;a.loose=true;
 activitiesCommands['stitch-release'](app,{stroke:{dx:-.3,dy:.4}});assert.deepEqual(said,['stitchLeftLine']);
 for(const l of ['ar','en'])assert.match(translate(l,'stitchLeftLine'),/خرزة|bead/);
});

// Round 33. The bear's seam was 115 points long on a phone, under a board nobody needs for it.
test('round 33: the bear\'s seam is seen near, with the hoop, the lifted grip and the spool whole on every phone',()=>{
 const room=ROOMS.find(r=>r.id===STITCH_TABLE.room),k=STITCH_TABLE.clothScale,at=(x,y,z)=>new T.Vector3(room.x+STITCH_TABLE.x+x,
  room.y+.26+STITCH_TABLE.y+y,STITCH_TABLE.z+z),seam=STITCH_PATTERNS.find(p=>p.id==='bear-seam').sections.flat();
 for(const [w,h] of [[320,568],[360,640],[390,844],[412,915],[844,390],[1024,1366]]){
  const p=stitchFraming(w,h,true),c=new T.OrthographicCamera(-p.height*p.aspect/2,p.height*p.aspect/2,p.height/2,-p.height/2,.1,100);
  c.zoom=p.zoom;c.position.fromArray(p.target).add(new T.Vector3(...p.eyeOffset));c.lookAt(...p.target);c.updateProjectionMatrix();c.updateMatrixWorld();
  const px=v=>{v.project(c);return [(v.x+1)*w/2,(1-v.y)*h/2]},one=h*p.zoom/p.height,name=`${w}x${h}`;
  const inside=(v,r)=>{const [x,y]=px(v);assert.ok(x-r>=0&&x+r<=w&&y-r>=p.safeArea.top&&y+r<=h-p.safeArea.bottom,`${name} ${x},${y},${r}`)};
  for(const [x,z] of seam)for(const lift of [0,.1])inside(at(x*k,lift+STITCH_TABLE.gripHeight,z*k),STITCH_TABLE.gripDiameter/2*one);
  for(let i=0;i<12;i++)inside(at(Math.cos(i*Math.PI/6)*.46,0,Math.sin(i*Math.PI/6)*.46),0);
  const [sx,,sz]=MEND_VIEW.spool;for(const d of [-1,1])inside(at(sx+d*STITCH_TABLE.spoolDiameter/2,0,sz),0);
  assert.ok(Math.hypot(sx,sz)-STITCH_TABLE.spoolDiameter/2>=STITCH_TABLE.hoopRadius-.004,'the spool stands beside the hoop');
  assert.ok(p.height<=stitchFraming(w,h).height+1e-9);
  if(w<700&&h>w){const l=px(at(-.58*k,0,0))[0],r=px(at(.58*k,0,0))[0];assert.ok(r-l>=w*.38,`${name}: ${Math.round(r-l)} points of seam`)}
 }
});

// Round 34. The little fountain, touched for the lost key, was told of as a music box.
test('round 34: the fountain answers as a fountain; by day no music box catches a touch on the whole house',()=>{
 const s=sim.createState(),said=[],heard=[];let stirs=0;s.cares=1;
 const app={state:s,world:{stirWater:()=>{stirs++}},audio:{effect:k=>heard.push(k)},ui:{t:k=>k},answer:m=>said.push(m)};
 houseCommands['touch-thing'](app,'fountain');assert.deepEqual([stirs,heard.length,said],[1,1,[]]);
 s.story.chapter=1;s.story.step=0;houseCommands['touch-thing'](app,'fountain');assert.deepEqual(said,['seek-fountain']);
 for(const l of ['ar','en'])assert.notEqual(translate(l,'seek-fountain'),'seek-fountain');
 assert.equal(stirred(0).opacity>.5,true);assert.ok(stirred(STIR*.9).scale*.191<=.55,'the ring stays in the basin');assert.equal(stirred(STIR),null);
 const src=readFileSync(new URL('../src/render/world-pointers.js',import.meta.url),'utf8');
 assert.match(src,/musicTouch\(musicBoxes\.targets,\{whole,open:st\.music\?\.open/);
});

// Round 35. «Listen to the tune» was read as the right tune, and the verdict fell as the button was pressed.
test('round 35: the button plays the player\'s own tune, the beads show it, and the verdict waits for the last note',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const s=sim.createState(),said=[];let strums=0;s.cares=1;s.story.chapter=1;s.story.step=2;
 const ui={selected:'prop:sewing-machine',respond:m=>said.push(m)},app={state:s,storyUI:ui,world:{strumPins:()=>{strums++}},save(){},ui:{tick(){}}};
 const play=()=>storyCommands['story-interact'](app,{key:'prop:sewing-machine',pick:'play'});
 play();assert.deepEqual(said,[null]);assert.equal(strums,1);t.mock.timers.tick(1200);assert.equal(said.length,1);
 t.mock.timers.tick(700);assert.equal(said.at(-1),'story-lost-song-wrong-look');
 play();storyCommands['story-interact'](app,{key:'prop:sewing-machine',pick:'pin-0'});t.mock.timers.tick(3000);
 assert.equal(said.at(-1),null,'a bead moved meanwhile: no verdict on the old tune');
 assert.equal(strumAt(.17,0)>.05,true);assert.equal(strumAt(.17,1),0);assert.equal(strumAt(9,3),0);
 assert.doesNotMatch(translate('ar','musicBoxLocked'),/نهار/);assert.match(translate('ar','storyPlayTune'),/لحنك/);
});

// Round 36. The tea: one gold ring on a cup, and no mark that is gone before it is read.
test('round 36: the line is the only gold on a cup, and a tea on its way to her carries no mark',t=>{
 const {v}=table(t),cup=v.root.getObjectByName('tea-cup-0'),golden=[];
 cup.traverse(o=>{if(!o.isMesh)return;const {h,s,l}=o.material.color.getHSL({});if(h>.045&&h<.16&&s>.45&&l<.6)golden.push(o.name)});
 assert.deepEqual(golden,['tea-target-band']);
 const s=sim.createState();sim.beginActivity(s,'tea');const tea={...sim.teaStatus(s),phase:'served',result:{score:95,wish:'lina'},best:0};
 assert.equal(teaView(s,tea).shownProgress,'');assert.notEqual(teaView(s,{...tea,result:{score:95}}).shownProgress,'');
});
test('round 36: «nearly there, one short touch» is true at every height of the line',()=>{
 for(const target of [.60,.65,.70,.75,.80])for(let left=.071;left<=.30;left+=.004){
  const s=sim.createState();sim.beginActivity(s,'tea');const c=s.activities.active.cups[0];c.target=target;c.fill=target-left;
  if(shortOf(c)!=='teaNear')continue;
  const pour=createHoldPour(()=>sim.teaStatus(s),(a,v)=>a==='tea-control'?sim.controlTea(s,v):sim.releaseTea(s));
  pour.start(0);pour.release();for(let i=0;i<60;i++){pour.tick(1/60);stepTea(s,1/60)}
  assert.equal(sim.teaStatus(s).cups[0].ready,true,`line ${target}, ${left.toFixed(3)} short: ${c.fill}`)}
 assert.equal(shortOf({fill:.53,target:.65}),'teaNear');
});

// Round 39. Two keys and a bell, none of them named: asked about by most strangers, and the menu key was taken for the lost key.
test('round 39: the key says what it opens and the bell says who calls',()=>{
 for(const l of ['ar','en']){const t=k=>translate(l,k),html=keyRingMarkup(ringKeys(sim.createState()),t);
  for(const [,button] of html.matchAll(/<button([\s\S]*?)<\/button>/g))assert.match(button,/class="ring-tag">[^<]{3,}</);
  assert.match(html,l==='ar'?/>المزيد</:/>More</)}
 const tag={textContent:''},made={style:{},classList:{toggle(){}},addEventListener(){},querySelector:()=>tag,setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]}};
 const s=sim.createState(),bell=createPorterBell({ownerDocument:{createElement:()=>made},append(){}},()=>s,{t:k=>translate('en',k),onTap(){},now:()=>0});
 bell.tick(false);assert.equal(tag.textContent,translate('en',bell.call.doll));assert.ok(made['aria-label'].startsWith(tag.textContent));
});

// Round 40. The string and the cloth were named once and forgotten by the card; Sami's own hoop looked like the cloth and was silent.
test('round 40: until both are seen the card names what is still to be found, and Sami\'s hoop says it is not it',()=>{
 for(const l of ['ar','en']){const t=k=>translate(l,k),s=sim.createState();s.cares=1;s.story.chapter=1;s.story.step=2;sim.lookAtSign(s,'prop:sewing-machine');
  const card=()=>storyObjective(s,t).copy,string=l==='ar'?/خيط معلّق/:/string/,cloth=l==='ar'?/قماش مطرّز/:/cloth/;
  assert.match(card(),string);assert.match(card(),cloth);sim.lookAtSign(s,'prop:flower-string');assert.match(card(),cloth);assert.doesNotMatch(card(),string);
  const said=[],app={state:s,ui:{t},answer:x=>said.push(x),audio:{effect(){}},world:{nudgeThing(){}}};
  houseCommands['touch-thing'](app,'embroidery-hoop');assert.deepEqual(said,[t('seek-embroidery-hoop')]);
  s.story.step=1;houseCommands['touch-thing'](app,'embroidery-hoop');assert.equal(said.length,1);
  const small=['embroidery-hoop','yarn-basket'].map(thing=>({userData:{thing}}));s.story.step=2;
  assert.deepEqual(withFullHand(small,{holding:true,answers:sim.answersNow(s)}).map(o=>o.userData.thing),['embroidery-hoop']);
  assert.equal(withFullHand(small,{holding:true,answers:null}).length,0);assert.equal(withFullHand(small,{holding:false}).length,2);
  assert.doesNotMatch(t('stitchMendFinishedShort'),/انقر|[Tt]ouch/,'it leaves by itself, so it asks for nothing')}
});
test('after the rounds: the tune has one paper, and every other place keeps the thing in the hand',()=>{
 const s=looked();s.story.chapter=1;s.story.step=2;const t=k=>k,held={id:'cylinder',icon:'music'},at=id=>({...objectInfo(s,'prop:'+id)??{},id,room:'sewing',title:'x',story:'y'});
 const tune=storyMarkup(s,{t,held,object:at('sewing-machine')});assert.match(tune,/object-ribbon tune-paper/);assert.doesNotMatch(tune,/held-item/);
 const other=storyMarkup(s,{t,held,object:at('music-cabinet')});assert.match(other,/held-item/);assert.doesNotMatch(other,/tune-paper/);
 assert.match(storyMarkup(s,{t,held}),/held-item/);
});

// The owner's word on what was left (2026-12-28): the tune's card spoke of flowers over four red beads; Lina, asked who took the
// thread, only waved; two lines would have fitted any house.
test('the last three: the beads are the string\'s flowers once it was read, and the words match what is there',t=>{
 textureCanvas(t);const s=looked();s.story.chapter=1;s.story.step=2;const props=createStoryProps(new T.Group());
 const pins=()=>{props.update(s,0,'prop:sewing-machine');const all=n=>{const o=[];props.root.traverse(x=>x.name===n&&o.push(x.visible));return o};return [all('bead'),all('bloom')]};
 const says=l=>storyMarkup(s,{t:k=>translate(l,k),object:{...objectInfo(s,'prop:sewing-machine'),id:'sewing-machine',room:'sewing',title:'x',story:'y'}}).replace(/<[^>]*>/g,' ');
 const names=()=>accessEntries(s,'prop:sewing-machine').filter(e=>/^pick-(pin|bloom)/.test(e.label??'')).map(e=>e.label);
 s.story.seen=['sewing-machine','flower-cloth'];assert.deepEqual(pins(),[[true,true,true,true],[false,false,false,false]]);
 assert.doesNotMatch(says('ar'),/زهرة/);assert.doesNotMatch(says('en'),/flower/i);assert.deepEqual(names(),[0,1,2,3].map(i=>'pick-pin-'+i));
 s.story.seen=['sewing-machine','flower-string'];assert.deepEqual(pins(),[[false,false,false,false],[true,true,true,true]]);
 assert.match(says('ar'),/زهرة/);assert.match(says('en'),/flower/i);assert.deepEqual(names(),[0,1,2,3].map(i=>'pick-bloom-'+i));
 for(const l of ['ar','en'])for(const k of names())assert.notEqual(translate(l,k),k);
});
test('the last three: asked who took the thread, Lina looks at her tin; before and after she waves',()=>{
 const ask=(seen,step=0)=>{const calls=[],s=sim.createState();s.cares=1;s.story.step=step;s.story.seen=seen;
  houseCommands['greet-doll']({state:s,ui:{t:k=>k},answer:x=>calls.push('says'),audio:{effect(){}},
   world:{greet:()=>calls.push('waves'),tellTin:()=>calls.push('looks')}},'lina','doll');return calls};
 assert.deepEqual(ask(['noor-bear','thread-board']),['looks']);assert.equal(ask(['noor-bear'])[0],'waves');
 assert.equal(ask(['noor-bear','thread-board'],1)[0],'waves');
 assert.equal(tinAjar(9,false),AJAR);assert.equal(tinAjar(0,true),AJAR);assert.equal(tinAjar(0,false),0);
});
test('the last three: the thanks for the tea is a sum, and none is said when none was given',()=>{
 for(const l of ['ar','en']){const line=n=>teaThanks(k=>translate(l,k),l,n,false);
  assert.doesNotMatch(line(12),/\{n\}/);assert.match(line(12),l==='ar'?/١٢ زرّاً/:/12 buttons/)}
 const {s,app,calls}=serveAtTable();s.activities.completed.tea=99;assert.ok(sim.serveTea(s).wish);
 for(let i=0;i<13;i++)app.updateWorkUI(.1);assert.deepEqual(calls,[['focusDoll','lina']]);
});
