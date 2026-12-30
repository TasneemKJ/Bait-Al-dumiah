// A test build of "an empty house and Lina" (studio/design/2026-12-30-empty-house.md), never a player's build. First the
// normal build into the folder named, then its game.js once more with empty.js and the small changes below laid over it.
// Usage: node studio/rough/empty-house/build.mjs <folder>
import {execFileSync} from 'node:child_process';import {readFile,mkdir} from 'node:fs/promises';import path from 'node:path';
import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=process.argv[2];
if(!out)throw new Error('name a folder for the test build');
execFileSync('node',['scripts/build.mjs',out],{cwd:root,stdio:'inherit'});
const OVER={
 // The kitchen arch stays its own piece, so it can step aside while tea is poured.
 'src/render/levantine-setting.js':[['if(x===-2.34&&y===3.2){a.userData.noBatch=true;studioArch=a}','if(x===-2.34&&y===3.2){a.userData.noBatch=true;studioArch=a}if(x===-2.34&&y===0){a.userData.noBatch=true;a.name=\'kitchen-arch\'}']],
 // Her cup is the green one, the other is white, on the tray as in the room.
 'src/render/tea-table.js':[['map(i=>buildCup(presentation,i,{mint,cream}))','map(i=>buildCup(presentation,i,{mint,cream:i===1?glaze(0xa3c3b0):cream}))']],
 'src/render/visual-policy.js':[[" const aspect=w/h,room=ROOMS.find(r=>r.id===roomId);\n"," const aspect=w/h,room=ROOMS.find(r=>r.id===roomId);if(room&&globalThis.ownClose)return globalThis.ownClose(w,h);\n"],
  ['target:[room.x,room.y+1.875+offset,.325]}','target:[room.x,room.y+1.875+offset-(globalThis.ownLift??0),.325]}']],
 'src/audio.js':[["volume=.055,cutoff=1500){\n","volume=.055,cutoff=1500){\n if(globalThis.ownPluck)return globalThis.ownPluck(context,destination,frequency,start,length,volume);\n"],
  [" effect(kind){\n"," effect(kind){\n  if(this.ready&&globalThis.ownEffect?.(kind))return;\n"],
  ['if(now>=this.next){','if(!globalThis.ownScore&&now>=this.next){']],
 'src/render/doll-acting.js':[['function aimArm(arm,','export function aimArm(arm,']],
 'src/simulation.js':[['if(s.introSeen)return false;s.introSeen=true;return true','s.introSeen=true;return false']],
 'src/main.js':[["function pickFromScene(data){\n","function pickFromScene(data){\n  if(app.rough)return void app.rough.pick(data);\n"]],
 // Bare rooms: walls, floors and windows stay; what stood in them is not built.
 'src/render/house.js':[["if(room.id==='kitchen')originalTeaSet=kitchen(g);if(room.id==='parlor')parlor(g);",
   "if(room.id==='kitchen'){window(g,-1.45,1.15,0x8caf9d,[]);originalTeaSet=new T.Group();g.add(originalTeaSet)}"],
  ["if(room.id==='studio')studioChair=studio(g);if(room.id==='bedroom')bedroom(g);",
   "if(room.id==='studio'){studioChair=new T.Group();g.add(studioChair);window(g,-1.35,1.30,0xb1a2c3,[])}if(room.id==='bedroom')window(g,-1.45,1.23,0xc5a989,[]);"],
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
  ['   greeting(v,d,t,!motion);\n','   greeting(v,d,t,!motion);globalThis.ownPose?.(v,dt);\n'],
  ['yaw:viewerYaw,pitch:viewerPitch,still:!motion,dt});\n','yaw:viewerYaw,pitch:viewerPitch,still:!motion,dt});globalThis.ownHead?.(v,dt);\n'],
  ['v.walkSpeed=v.carry?0:Math.abs(v.root.position.x-previousX)/Math.max(dt,.001);','v.walkSpeed=v.carry?0:Math.hypot(v.root.position.x-previousX,globalThis.ownDepth?.(v,dt)??0)/Math.max(dt,.001);'],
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
// Recordings the studio already owns, for this trial only. Free to sell with (CC0, freesound numbers): kettle 94210, pour 266321, cup and glass 272022,
// wood 406272 and 406275, knob 234882; shoes and mugs: strings/CREDITS.md. The oud: Google AI Studio music, made in the studio (Al-ghurfa/CREDITS.md). The oven's fire: from a Flow clip (same). Coins, keys and lock: from clips made in the owner's Gemini account. A sound that enters the game gets its line in CREDITS.md first.
const g=path.resolve(root,'..'),sounds=path.join(path.resolve(root,out),'own-sound');await mkdir(sounds,{recursive:true});
for(const [name,file] of Object.entries({kettle:'strings/game/assets/foley/kettle_0.wav',pour:'strings/game/assets/foley/pour_0.wav',pour1:'strings/game/assets/foley/pour_1.wav',oud:'Al-ghurfa/art/src/v5/radio/oud.mp3',stove:'Al-ghurfa/public/audio/air-stove.m4a',pad0:'strings/game/assets/foley/pad_0.wav',pad1:'strings/game/assets/foley/pad_2.wav',pad2:'strings/game/assets/foley/pad_3.wav',mug0:'strings/game/assets/foley/mug_down_0.wav',mug1:'strings/game/assets/foley/mug_down_1.wav',mug2:'strings/game/assets/foley/mug_up_0.wav',sleeve:'strings/game/assets/foley/sleeve_0.wav',cup:'Al-ejar/public/sound/cup-1.m4a',glass:'Al-ghurfa/public/audio/hand-glass1.m4a',coin:'Al-ejar/public/sound/coin-1.m4a',
 coins:'Al-ejar/public/sound/coins-1.m4a',keys:'Al-ejar/public/sound/keys-1.m4a',lock:'Al-ejar/public/sound/lock-1.m4a',wood:'Al-ejar/public/sound/wood-1.m4a',wood2:'Al-ejar/public/sound/wood-2.m4a',knob:'Al-ghurfa/public/audio/hand-knob1.m4a'}))
 execFileSync('ffmpeg',['-v','error','-y','-i',path.join(g,file),'-ac','1','-c:a','aac','-b:a','96k',path.join(sounds,name+'.m4a')]);
console.log('ROUGH test build: an empty house and Lina. Not for players.');
