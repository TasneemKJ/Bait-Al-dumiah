// Texture layers for the sofa, laid over the sources in memory (never dist, never src).
// Usage: node build.mjs <layer 2..5> <outFolder>. Layer 1 is the plain base folder (scripts/build.mjs, BAIT_DEBUG=1).
import {readFile,cp,writeFile} from 'node:fs/promises';import path from 'node:path';import {createRequire} from 'node:module';
const root='/Users/tasnimkhaled/Projects/tas-games-studio/games/Bait-Al-dumiah';
const {build}=createRequire(path.join(root,'package.json'))('esbuild');
const layer=Number(process.argv[2]),out=process.argv[3];
await cp(process.env.BASE,out,{recursive:true});
// Layer 2: nap, light and dark over the whole cushion. Layer 3: plain-weave threads, 0.07 units a thread. Layer 4: sheen at a slant.
// shape: the padded sofa in plain paint-like cloth · cloth: + velvet · clear: + no blur of the room behind
const shape=true,cloth=layer>=2,clear=layer>=3;
const VELVET=cloth?'float swept=smoothstep(-.16,.16,n.r+n.a*.35);v=(swept-.5)*.17+n.g*.035;warm=(swept-.5)*.04;h=.0030;rough=n.a*.08;':'v=n.r*.080+n.g*.022;warm=n.r*.035;h=.0016;rough=n.a*.26;';
const SHEEN=cloth?'{float s=1.-clamp(abs(dot(normalize(vViewPosition),normalize(normal))),0.,1.);outgoingLight*=.93+.62*s*s;}':'';
const FILES={
 'src/render/primitives.js':[['export const FINISH={quilt:.6};','export const FINISH={quilt:.6,velvet:.86};']],
 'src/render/surface-noise.js':[['export const HAND={',`export const HAND={velvet:${JSON.stringify(VELVET)},`],
  ['.replace(\'#include <aomap_fragment>\',SHADE_LIGHT+BOUNCE_LIGHT);',`.replace('#include <aomap_fragment>',SHADE_LIGHT+BOUNCE_LIGHT)
   .replace('#include <opaque_fragment>',(kind==='velvet'?${JSON.stringify('\n'+SHEEN+'\n')}:'')+'#include <opaque_fragment>');`]],
 'src/render/house.js':[["import * as T from 'three';",`import * as T from 'three';import {sofa} from '/private/tmp/claude-504/s/379512724594/scratchpad/layers/sofa.js';`],
  ['box(p,.42,.36,-.63,2.45,.39,.91,0xc88fa4,true);box(p,.42,.78,-1.04,2.45,.79,.22,0xd5a2b4,true);','sofa(p);'],
  ['for(const x of [-.70,1.54])box(p,x,.6,-.55,.25,.61,1.02,0xc88fa4,true);',''],
  ['box(p,-.24+i*.64,.59,-.55,.61,.16,.65,0xe4b8c4,true);',''],
  ['box(p,-.34,.85,-.77,.4,.37,.12,0xf1dec8,true).rotation.z=.2;',''],
  ['box(p,1.17,.85,-.75,.40,.37,.12,0x91b8aa,true).rotation.z=-.2;','']],
 ...(clear?{'src/render/world-frame.js':[['st.focusedRoom?DEPTH.room:0','0']]}:{}),
};
const swapOnce=(s,a,z,file)=>{if(s.split(a).length!==2)throw new Error(`${file}: not found once: ${a.slice(0,60)}`);return s.replace(a,()=>z)};
const plugin={name:'layers',setup(b){
 for(const [file,changes] of Object.entries(FILES))b.onLoad({filter:new RegExp(file.replace(/[/.]/g,c=>c==='/'?'[\\\\/]':'\\.')+'$')},
  async()=>{let s=await readFile(path.join(root,file),'utf8');for(const [a,z] of changes)s=swapOnce(s,a,z,file);return {contents:s,loader:'js'}});
 b.onResolve({filter:/^three(\/addons\/controls\/.*)?$/},a=>({path:a.path,external:true}));
}};
await build({bundle:true,minify:true,legalComments:'none',logLevel:'warning',target:['safari15','chrome100'],
 entryPoints:[path.join(root,'src/main.js')],outfile:path.join(out,'game.js'),format:'esm',plugins:[plugin]});
console.log('layer',layer,'built to',out);
