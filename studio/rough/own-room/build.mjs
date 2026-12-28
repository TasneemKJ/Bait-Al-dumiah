// A test build of "a room of one's own" (studio/design/2026-12-29-own-room.md), never a player's build. First the normal
// build into the folder named, then its game.js once more with own.js and the small changes below laid over the sources.
// Usage: node studio/rough/own-room/build.mjs <folder>
import {execFileSync} from 'node:child_process';import {readFile} from 'node:fs/promises';import path from 'node:path';
import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=process.argv[2];
if(!out)throw new Error('name a folder for the test build');
execFileSync('node',['scripts/build.mjs',out],{cwd:root,stdio:'inherit'});
const OVER={
 // The standing lamp is the player's to move, so it is no hiding place in this test.
 'src/content.js':[[" {id:'floor-lamp',mark:'middle',hand:[-1.60,1.50,-.30],room:'parlor',at:[-1.67,1.52,-.83],size:[.52,.44,.52]},\n",'']],
 'src/render/house.js':[[`lamp(p,-1.67,0,-.83,1.65);createLampPool(p,-1.67,-.83,1.8,{y:.128,stat:true,
   name:'lamp-pool-static',room:'parlor',color:0xffa88f});`,''],["cup(p,-.18,.51,.38);",''],
  ["texture('wall',[color,'#fff0dc']));","texture('wall',[color,'#fff0dc'])).name='own-wall-'+room.id;"],
  ['rug.castShadow=true;',"rug.castShadow=true;rug.name='own-rug-'+room.id;"]],
 // The book on the coffee table and the gifts of the sitting room would stand where the player puts things.
 'src/render/keepsake-details.js':[["pieces.push({room:'parlor',at:[.26,.521,.46],build:storybook});",'']],
 'src/render/restoration.js':[["parlor:[['plant',-1.96,.13,-.18,.70],['lamp',-.72,.13,.55,.60],['musicbox',.98,.13,.42,.54]],",'parlor:[],']],
 'src/render/world-lighting.js':[['l.intensity=p.intensity*(1-hush)*(1-lampDip);','l.intensity=p.intensity*(1-hush)*(1-lampDip)*(globalThis.ownLamp?.[l.userData.room]??1);']],
 // The dark line round a foot is drawn again when a thing is taken or set down; what hangs from the finger has none.
 'src/render/ground-contact.js':[['next=seconds+1;','next=seconds+.15;'],['+JSON.stringify(own);','+JSON.stringify(own)+(globalThis.ownMark??0);'],
  ['const seen=[...hidden(),sheet,','const seen=[...hidden(),sheet,...(globalThis.ownHeld??[]),']],
 // The dolls keep clear of what stands on the floor.
 'src/render/dolls.js':[['v.root.position.set(r.x+base,r.y+.12,.88);v.room=at;','v.root.position.set(r.x+(globalThis.ownAside?.(at,base)??base),r.y+.12,.88);v.room=at;'],
  ['stand=stepAside(base+(near?0:walk),near);','stand0=stepAside(base+(near?0:walk),near),stand=globalThis.ownAside?.(at,stand0)??stand0;']],
};
const rough={name:'rough',setup(b){
 b.onLoad({filter:/[\\/]src[\\/]debug-seam\.js$/},async()=>({contents:await readFile(path.join(here,'own.js'),'utf8'),loader:'js',resolveDir:here}));
 for(const [file,changes] of Object.entries(OVER))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes){
   if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a}`);s=s.replace(a,()=>z)}return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}))}};
await build({entryPoints:[path.join(root,'src/main.js')],outfile:path.join(path.resolve(root,out),'game.js'),format:'esm',bundle:true,
 minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],plugins:[rough]});
console.log('ROUGH test build: a room of one\'s own. Not for players.');
