import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {WHO,PICTURES} from '../src/render/doll-models.js';

// The shipped copy is one minified bundle with no readable source tree and no debug seam.
function built(env={}){
 const out=mkdtempSync(path.join(tmpdir(),'bait-build-'));
 execFileSync(process.execPath,['scripts/build.mjs',out],{cwd:new URL('..',import.meta.url),env:{...process.env,...env},stdio:'pipe'});
 return out;
}
test('a production build ships game.js and game.css, no src/, and no window.dollhouse',()=>{
 const out=built({BAIT_DEBUG:''});
 try{
  assert.equal(existsSync(path.join(out,'src')),false,'no readable source tree');
  const html=readFileSync(path.join(out,'index.html'),'utf8'),js=readFileSync(path.join(out,'game.js'),'utf8');
  assert.match(html,/src="\.\/game\.js"/);assert.match(html,/href="\.\/game\.css"/);assert.doesNotMatch(html,/\.\/src\//);
  assert.match(html,/"three":"\.\/vendor\/three\.module\.min\.js"/,'three stays beside it through the importmap');
  assert.doesNotMatch(js,/window\.dollhouse|\.dollhouse=|location\.search/);
  assert.ok(!js.includes('The animation frame, visibility and keyboard'),'comments stripped');assert.doesNotMatch(js,/sourceMappingURL/);
 }finally{rmSync(out,{recursive:true,force:true})}
});
test('BAIT_DEBUG=1 keeps the seam for the browser checks',()=>{
 const out=built({BAIT_DEBUG:'1'});
 try{assert.match(readFileSync(path.join(out,'game.js'),'utf8'),/dollhouse/)}finally{rmSync(out,{recursive:true,force:true})}
});
// The lens and the dolls came with files of their own (2026-12-27): one that was left out held the game on its loading page.
test('everything the built game asks for is in the build',()=>{
 const dir=built({BAIT_DEBUG:''});
 try{
  const page=readFileSync(path.join(dir,'index.html'),'utf8'),map=JSON.parse(page.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
  const seen=new Set(),check=file=>{if(seen.has(file))return;seen.add(file);assert.ok(existsSync(file),path.relative(dir,file)+' is missing');
   for(const [,name] of readFileSync(file,'utf8').matchAll(/(?:from|import)\s*["']((?:\.{1,2}\/|three)[\w./-]*)["']/g)){
    const long=Object.keys(map).filter(k=>k===name||k.endsWith('/')&&name.startsWith(k)).sort((a,b)=>b.length-a.length)[0];
    check(long?path.join(dir,map[long]+name.slice(long.length)):path.join(path.dirname(file),name))}};
  check(path.join(dir,'game.js'));assert.ok(seen.size>=4,'three.js was followed');
  for(const f of [...WHO.map(id=>id+'.json'),...PICTURES.map(p=>p+'.webp')])assert.ok(existsSync(path.join(dir,'dolls',f)),f);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
