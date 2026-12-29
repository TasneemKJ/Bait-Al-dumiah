// A test build of the rough chapter "The unfinished cloth" (never a player's build). First the normal build into the folder
// named, then its game.js once more with cloth.js and the small changes below laid over the sources in memory.
// Usage: node studio/rough/cloth/build.mjs <folder>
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
 // Who faces where can be seen: one kitchen chair stands behind the table, the machine's chair faces the machine.
 'src/render/house.js':[['chair(p,-1.50,.08,0xc1d1b4,Math.PI/2);','chair(p,-.53,-.46,0xc1d1b4,0);'],['chair(p,-.38,.28,0xad99bd)','chair(p,-.38,.28,0xad99bd,Math.PI)'],
  // The bedroom's seat shows its back and its front: it faces us (five of five players could not tell with a round cushion).
  ['function bedroom(p){\n','function bedroom(p){\n chair(p,-1.30,1.00,0xa9b9a4,0);\n']],
 // The closed door's rings move in this chapter, so the still ones are left out.
 'src/render/levantine-setting.js':[['for(const x of [-.11,.11])ring(staticRoot,x,1.20,-1.284,.044,.009,brass);','']],
 'src/render/sign-props.js':[['function markShape(id){','export function markShape(id){']],
 // While a cloth is seen from near it is drawn in place of the house.
 'src/render/world.js':[['render(state,dt,selected){renderFrame(w,state,dt,selected)}','render(state,dt,selected){if(!globalThis.clothDraw?.(w))renderFrame(w,state,dt,selected)}']],
 'src/render/look-close.js':[["return {selectObject(key,state){","return {closeTo(key){if(!st.lean)st.back=ownView(w);st.lean=key;glide(focusPose())},selectObject(key,state){"]],
 'src/render/object-interactions.js':[['closeUp:key=>closeUpOf(key,targets,picks),','closeUp:key=>window.supperClose?.[key]??closeUpOf(key,targets,picks),']],
};
const rough={name:'rough',setup(b){
 b.onLoad({filter:/[\\/]src[\\/]debug-seam\.js$/},async()=>({contents:await readFile(path.join(here,'cloth.js'),'utf8'),loader:'js',resolveDir:here}));
 for(const [file,changes] of Object.entries(OVER))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes){
   if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a}`);s=s.replace(a,()=>z)}return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}))}};
await build({entryPoints:[path.join(root,'src/main.js')],outfile:path.join(path.resolve(root,out),'game.js'),format:'esm',bundle:true,
 minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],plugins:[rough]});
console.log('ROUGH test build: the unfinished cloth. Not for players.');
