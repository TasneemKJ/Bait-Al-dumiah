// The performance pass of 29 December 2026: a phone draws every dot, so each dot was made cheaper. The picture stays:
// what is left out is a lamp of strength nought, a copy nobody reads, and a transparency the finished picture never had.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/dolls.mjs';
import * as T from 'three';
import {countingChip,page} from './helpers/counting-chip.mjs';
import {createLens} from '../src/render/miniature-lens.js';
import {penumbraChunks} from '../src/render/penumbra.js';

const lens=(t,{wide=390,tall=844,dpr=3,light}={})=>{page(t,dpr);const chip=countingChip({width:wide*dpr,height:tall*dpr,light}),
  canvas=Object.assign(chip.canvas(),{clientWidth:wide,clientHeight:tall}),renderer=new T.WebGLRenderer({canvas});
 renderer.setPixelRatio(dpr);return createLens(renderer,new T.Scene(),new T.OrthographicCamera(-1,1,1,-1,.1,10))};
test('a lamp whose light does not reach a dot is not worked out there; every other light is, as before',()=>{
 penumbraChunks();const loop=T.ShaderChunk.lights_fragment_begin,part=n=>loop.slice(loop.indexOf(`NUM_${n}_LIGHTS > 0`));
 const point=part('POINT').split('#endif\n\n#if')[0],guard=/if\(directLight\.visible\)\s*RE_Direct\( directLight,/g;
 assert.equal(point.match(guard)?.length,1);assert.equal(loop.match(guard).length,1);assert.equal(loop.match(/RE_Direct\( directLight,/g).length,3);
 // three.js itself: visible means a strength that is not nought, so nothing is lost
 assert.match(T.ShaderChunk.lights_pars_begin,/light\.visible = \( light\.color != vec3\( 0\.0 \) \);/);
});
test('the depth is copied out only while something reads it: the soft background, or the glow',t=>{
 const l=lens(t),to=l.target(),copied=how=>{l.draw({on:true,focus:5,...how});return to.resolveDepthBuffer};
 assert.equal(copied({soft:0,glow:false}),false);assert.equal(copied({soft:.01,glow:false}),true);
 assert.equal(copied({soft:0,glow:true}),true);assert.equal(copied({soft:0,glow:false}),false);l.dispose();
});
test('a phone carries its picture in the light format, where its chip can; every other screen as before',t=>{
 const kind=how=>{const l=lens(t,how),{type,format}=l.target().texture;l.dispose();return [type,format]};
 assert.deepEqual(kind(),[T.UnsignedInt101111Type,T.RGBFormat]);
 for(const how of [{light:[]},{light:null},{light:[2]},{wide:1024,tall:1366,dpr:2}])assert.deepEqual(kind(how),[T.HalfFloatType,T.RGBAFormat]);
});
