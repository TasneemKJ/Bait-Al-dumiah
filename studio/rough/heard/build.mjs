// A test build of the rough version (never a player's build). First the normal build, then game.js once more with
// heard.js and the small changes below laid over the sources in memory. Run `npm run build` to have the real one back.
// Usage: node studio/rough/heard/build.mjs
import {execFileSync} from 'node:child_process';import {readFile} from 'node:fs/promises';import path from 'node:path';
import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..');
execFileSync('node',['scripts/build.mjs'],{cwd:root,stdio:'inherit'});
const EN='At each bell the visitor moved one room: beside, above or below. At twelve it hid the thing. '+
 'Touch each doll to hear her. The slate shows how high.';
const AR='عند كل دقّة انتقل الزائر غرفة واحدة: إلى الجانب أو فوق أو تحت. وعند الثانية عشرة خبّأ ما أخذه. '+
 'انقر على كل دمية لتسمعها. اللوح يبيّن الارتفاع.';
const OVER={
 'src/render/mischief.js':[["trail.visible=Boolean(m)&&m.scope!=='first'",'trail.visible=false'],
  ['const ids=markedPlaces(m)','const ids=[]']],
 // The shy ghost at the bedroom window would name a room by standing there.
 'src/render/dolls.js':[['root.visible=night;','root.visible=false;'],['hit.userData.ghost=true;','']],
 'src/render/world.js':[['greet(id){residents.greet(id)},','greet(id){residents.greet(id)},glanceAt(id,s){residents.glance(id,s)},']],
 'src/cmd-house.js':[["'touch-doll':(app,id)=>{","'touch-doll':(app,id)=>{if(app.heard?.touch(id))return;"],
  ["'greet-doll':(app,value,origin)=>{","'greet-doll':(app,value,origin)=>{if(app.heard?.touch(value))return;"]],
 'src/locale-mischief.js':[["'Footprints cross a floor somewhere. By the empty place, the slate has a new mark.'",JSON.stringify(EN)],
  ["'آثار أقدام على أرض إحدى الغرف. وعلى اللوح الصغير قرب المكان الخالي علامة جديدة.'",JSON.stringify(AR)]],
};
const rough={name:'rough',setup(b){
 b.onLoad({filter:/[\\/]src[\\/]debug-seam\.js$/},async()=>({contents:await readFile(path.join(here,'heard.js'),'utf8'),loader:'js'}));
 for(const [file,changes] of Object.entries(OVER))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes){
   if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a}`);s=s.replace(a,()=>z)}return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}))}};
await build({entryPoints:[path.join(root,'src/main.js')],outfile:path.join(root,'dist/game.js'),format:'esm',bundle:true,
 minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],plugins:[rough]});
console.log('ROUGH test build: what the dolls heard. Not for players; `npm run build` puts the game back.');
