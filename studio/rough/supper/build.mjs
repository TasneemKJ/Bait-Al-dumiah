// A test build of the rough chapter "Supper was called" (never a player's build). First the normal build into the folder
// named, then its game.js once more with supper.js and the small changes below laid over the sources in memory.
// Usage: node studio/rough/supper/build.mjs <folder>
import {execFileSync} from 'node:child_process';import {readFile} from 'node:fs/promises';import path from 'node:path';
import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=process.argv[2];
if(!out)throw new Error('name a folder for the test build');
execFileSync('node',['scripts/build.mjs',out],{cwd:root,stdio:'inherit'});
const OVER={
 'src/simulation.js':[['if(s.introSeen)return false;s.introSeen=true;return true','s.introSeen=true;return false']],
 'src/main.js':[["function pickFromScene(data){\n","function pickFromScene(data){\n  if(app.supper)return void app.supper.pick(data);\n"]],
 // No ghost at the window, no prints, marks or slates, no music boxes, no song: they would name rooms.
 'src/render/dolls.js':[['root.visible=night;','root.visible=false;'],['hit.userData.ghost=true;','']],
 'src/render/mischief.js':[["trail.visible=Boolean(m)&&m.scope!=='first'",'trail.visible=false'],['const ids=markedPlaces(m)','const ids=[]']],
 'src/render/mischief-art.js':[["const g=new T.Group();g.name='visitor-slate';","const g=new T.Group();g.name='visitor-slate';g.visible=false;"]],
 'src/render/music-boxes.js':[["const boxes=MUSIC_BOXES.map(def=>buildBox(root,def)),","const boxes=MUSIC_BOXES.map(def=>{const b=buildBox(root,def);b.g.traverse(o=>o.layers.disableAll());return b}),"]],
 'src/render/doll-turning.js':[[' const time=free&&night?.9:.32',' const want=globalThis.supperLook?.[v.id];if(want){y=want[0];x=want[1];quiet=1}\n v.root.rotation.y+=((want?.[2]??0)-v.root.rotation.y)*Math.min(1,dt*1.6);\n const time=free&&night?.9:.32'],
  ['most=free&&night?NIGHT_SPEED:1.5','most=want?.55:free&&night?NIGHT_SPEED:1.5']],
 // A finger beside a doll still takes her, and one that takes nobody does not turn the house (four of five players).
 'src/render/world-pointers.js':[['const id=cast(e,residents.targets)?.userData.doll;if(!id)return;\n   g={','const id=cast(e,residents.targets)?.userData.doll??window.supperNear?.(e);if(!id)return void window.supperStill?.(controls);\n   g={']],
 // The big lamp stands a step further from the door, so that the open door is seen (this test only).
 'src/render/house.js':[['lamp(p,-1.67,0,-.83,1.65);createLampPool(p,-1.67,-.83,1.8,','lamp(p,-1.32,0,-.66,1.65);createLampPool(p,-1.32,-.66,1.8,']],
 'src/render/look-close.js':[["return {selectObject(key,state){","return {closeTo(key){if(!st.lean)st.back=ownView(w);st.lean=key;glide(focusPose())},selectObject(key,state){"]],
 'src/render/object-interactions.js':[['closeUp:key=>closeUpOf(key,targets,picks),','closeUp:key=>window.supperClose?.[key]??closeUpOf(key,targets,picks),']],
};
const rough={name:'rough',setup(b){
 b.onLoad({filter:/[\\/]src[\\/]debug-seam\.js$/},async()=>({contents:await readFile(path.join(here,'supper.js'),'utf8'),loader:'js',resolveDir:here}));
 for(const [file,changes] of Object.entries(OVER))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes){
   if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a}`);s=s.replace(a,()=>z)}return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}))}};
await build({entryPoints:[path.join(root,'src/main.js')],outfile:path.join(path.resolve(root,out),'game.js'),format:'esm',bundle:true,
 minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],plugins:[rough]});
console.log('ROUGH test build: supper was called. Not for players.');
