// A test build of "an empty house and Lina" (studio/design/2026-12-30-empty-house.md), never a player's build. First the
// normal build into the folder named, then its game.js once more with empty.js and the small changes below laid over it.
// Usage: node studio/rough/empty-house/build.mjs <folder>
import {execFileSync} from 'node:child_process';import {readFile} from 'node:fs/promises';import path from 'node:path';
import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=process.argv[2];
if(!out)throw new Error('name a folder for the test build');
execFileSync('node',['scripts/build.mjs',out],{cwd:root,stdio:'inherit'});
const OVER={
 'src/simulation.js':[['if(s.introSeen)return false;s.introSeen=true;return true','s.introSeen=true;return false']],
 'src/main.js':[["function pickFromScene(data){\n","function pickFromScene(data){\n  if(app.rough)return void app.rough.pick(data);\n"]],
 // Bare rooms: walls, floors and windows stay; what stood in them is not built.
 'src/render/house.js':[["if(room.id==='kitchen')originalTeaSet=kitchen(g);if(room.id==='parlor')parlor(g);",
   "if(room.id==='kitchen'){window(g,-1.45,1.15,0x8caf9d,[]);originalTeaSet=new T.Group();g.add(originalTeaSet)}"],
  ["if(room.id==='studio')studioChair=studio(g);if(room.id==='bedroom')bedroom(g);",
   "if(room.id==='studio'){studioChair=new T.Group();g.add(studioChair);window(g,-1.35,1.30,0xb1a2c3,[])}if(room.id==='bedroom')window(g,.5,1.23,0xc5a989,[]);"],
  ['dressWorld(g,room);',''],["if(room.id!=='kitchen'){const rug","if(globalThis.roughRugs){const rug"]],
 'src/render/ornaments.js':[['const ROOM_DRESSING={kitchen:dressKitchen,parlor:dressParlor,studio:dressStudio,bedroom:dressBedroom};','const ROOM_DRESSING={};']],
 'src/render/keepsake-details.js':[['for(const piece of pieces){','for(const piece of []){']],
 'src/render/room-effects.js':[["hearth=createHearth(root,ROOMS","hearth=createHearth(new T.Group(),ROOMS"]],
 // Whatever else the game puts in its rooms (story things, music boxes, prints, slates) is there but never seen or met.
 'src/render/world-scene.js':[[' const lanterns=createGarden(house.root);',' const lanterns=createGarden(house.root),roughKeep=new Set(house.root.children);'],
  [' shadeFrom(house,courtyard);',` for(const c of [...house.root.children])if((!roughKeep.has(c)&&c!==roomEffects.root&&c!==teaTable.root)||c===ghost.root||residents.dolls.slice(1).some(d=>d.root===c)){
   c.userData.noBatch=true;c.traverse(o=>o.layers.disableAll())}
 shadeFrom(house,courtyard);`]],
 'src/render/world-lighting.js':[['l.intensity=p.intensity*(1-hush)*(1-lampDip);','l.intensity=p.intensity*(1-hush)*(1-lampDip)*(globalThis.ownLamp?.[l.userData.room]??1);']],
 'src/render/ground-contact.js':[['next=seconds+1;','next=seconds+.15;'],['+JSON.stringify(own);','+JSON.stringify(own)+(globalThis.ownMark??0);'],
  ['const seen=[...hidden(),sheet,','const seen=[...hidden(),sheet,...(globalThis.ownHeld??[]),']],
 'src/render/dolls.js':[['v.root.position.set(r.x+base,r.y+.12,.88);v.room=at;','v.root.position.set(r.x+(globalThis.ownAside?.(at,base)??base),r.y+.12,.88);v.room=at;'],
  ['stand=stepAside(base+(near?0:walk),near);','stand0=stepAside(base+(near?0:walk),near),stand=globalThis.ownAside?.(at,stand0)??stand0;']],
};
const rough={name:'rough',setup(b){
 b.onLoad({filter:/[\\/]src[\\/]debug-seam\.js$/},async()=>({contents:await readFile(path.join(here,'empty.js'),'utf8'),loader:'js',resolveDir:here}));
 for(const [file,changes] of Object.entries(OVER))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes){
   if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a}`);s=s.replace(a,()=>z)}return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}))}};
await build({entryPoints:[path.join(root,'src/main.js')],outfile:path.join(path.resolve(root,out),'game.js'),format:'esm',bundle:true,
 minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],plugins:[rough]});
console.log('ROUGH test build: an empty house and Lina. Not for players.');
