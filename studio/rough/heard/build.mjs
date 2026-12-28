// A test build of the rough version (never a player's build). First the normal build, then game.js once more with
// heard.js and the small changes below laid over the sources in memory. Run `npm run build` to have the real one back.
// Usage: node studio/rough/heard/build.mjs
import {execFileSync} from 'node:child_process';import {readFile} from 'node:fs/promises';import path from 'node:path';
import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..');
execFileSync('node',['scripts/build.mjs'],{cwd:root,stdio:'inherit'});
// The card of each night (second round). Night 1 is the first card, night 2 and 3 their own (both languages).
const EN1='At each bell the visitor moved one room: beside, above or below. At twelve it hid the thing. '+
 'Touch each doll to hear her.';
const EN2='Two of them heard it. One only dreamed it.';
const EN3='Nobody woke. It went through every room, and left in each new room a thing from the one before.';
const AR1='عند كل دقّة انتقل الزائر غرفة واحدة: إلى الجانب أو فوق أو تحت. وعند الثانية عشرة خبّأ ما أخذه. '+
 'انقر على كل دمية لتسمعها.';
const AR2='سمعه اثنان منهم. والثالث كان يحلم.';
const AR3='لم يستيقظ أحد. مرّ الزائر بكل الغرف، وترك في كل غرفة جديدة شيئاً من الغرفة السابقة.';
const OVER={
 'src/render/mischief.js':[["trail.visible=Boolean(m)&&m.scope!=='first'",'trail.visible=false'],
  ['const ids=markedPlaces(m)','const ids=[]']],
 // The shy ghost at the bedroom window would name a room by standing there.
 'src/render/dolls.js':[['root.visible=night;','root.visible=false;'],['hit.userData.ghost=true;','']],
 'src/render/world.js':[['greet(id){residents.greet(id)},','greet(id){residents.greet(id)},glanceAt(id,s){residents.glance(id,s)},']],
 'src/cmd-house.js':[["'touch-doll':(app,id)=>{","'touch-doll':(app,id)=>{if(app.heard?.touch(id))return;"],
  ["'greet-doll':(app,value,origin)=>{","'greet-doll':(app,value,origin)=>{if(app.heard?.touch(value))return;"]],
 // The hint card follows the night: the first card, then two more keys (the locale object is read once).
 'src/locale-mischief.js':[["'Footprints cross a floor somewhere. By the empty place, the slate has a new mark.'",
   JSON.stringify(EN1)+",'heard-where-2':"+JSON.stringify(EN2)+",'heard-where-3':"+JSON.stringify(EN3)],
  ["'آثار أقدام على أرض إحدى الغرف. وعلى اللوح الصغير قرب المكان الخالي علامة جديدة.'",
   JSON.stringify(AR1)+",'heard-where-2':"+JSON.stringify(AR2)+",'heard-where-3':"+JSON.stringify(AR3)]],
 'src/mischief-ui.js':[["return m.scope==='first'?'mischief-first':'mischief-where-signs';",
   "return m.scope==='first'?'mischief-first':['mischief-where-signs','heard-where-2','heard-where-3'][window.heardNight??0];"]],
 // The slate is not opened in this test: no object card for it.
 'src/object-ui.js':[["const prop=INTERACTIVE_PROPS.find(p=>'prop:'+p.id===key);","const prop=INTERACTIVE_PROPS.find(p=>'prop:'+p.id===key&&!p.slate);"]],
 // The lost-song hint ("Where is the key?") is not part of this test.
 'src/story-ui.js':[["const status=storyStatus(s);if(status.finished)return null;","const status=storyStatus(s);if(status.finished||status.chapter.id==='lost-song')return null;"]],
 // The objective header shows no chapter name and no count in this test (the card keeps the night's words).
 'src/hud-sync.js':[["`${n(story.index+1)} / ${n(3)}`","''"],["headingText=t(story.finished?","headingText=''&&t(story.finished?"]],
 // Night 1: a touch on either half of the bedroom's curtain counts.
 'src/content.js':[["at:[1.03,1.95,-1.28],size:[.32,1.1,.22]","at:[.52,1.95,-1.28],size:[1.36,1.1,.22]"]],
 // The locked music boxes on the floors are not drawn or touched in this test.
 'src/render/music-boxes.js':[["const boxes=MUSIC_BOXES.map(def=>buildBox(root,def)),","const boxes=MUSIC_BOXES.map(def=>{const b=buildBox(root,def);b.g.traverse(o=>o.layers.disableAll());return b}),"]],
};
const rough={name:'rough',setup(b){
 b.onLoad({filter:/[\\/]src[\\/]debug-seam\.js$/},async()=>({contents:await readFile(path.join(here,'heard.js'),'utf8'),loader:'js',resolveDir:here}));
 for(const [file,changes] of Object.entries(OVER))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes){
   if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a}`);s=s.replace(a,()=>z)}return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}))}};
await build({entryPoints:[path.join(root,'src/main.js')],outfile:path.join(root,'dist/game.js'),format:'esm',bundle:true,
 minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],plugins:[rough]});
console.log('ROUGH test build: what the dolls heard, second round. Not for players; `npm run build` puts the game back.');
