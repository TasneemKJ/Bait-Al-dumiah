// The whole game drawn in node, on a graphics chip that draws nothing and counts everything: the shaders that are built,
// the drawing orders, the bytes that are kept. Exact and the same on every machine, whatever else it is doing.
import {textureCanvas} from './render-node.mjs';
const names=Object.fromEntries(['VERTEX_SHADER','FRAGMENT_SHADER'].map((n,i)=>[n,35633-i]));
export function countingChip({width=786,height=1704,light=[4,2]}={}){
 const seen={shaders:0,draws:0,bytes:new Map(),smooth:null},real={};let id=0,unit=0,renderbuffer=null;const bound={};
 const BPP={0x881A:8,0x8814:16,0x8058:4,0x8C43:4,0x8C3A:4,0x88F0:4,0x81A6:4,0x81A5:2,0x1908:4,0x8229:1,0x822B:2,0x822D:2};
 const keep=(o,b)=>o&&seen.bytes.set(o,b),at=t=>bound[unit+'/'+(t>=0x8515&&t<=0x851A?0x8513:t)];
 const make=()=>({id:++id});
 Object.assign(real,{canvas:null,drawingBufferWidth:width,drawingBufferHeight:height,
  getContextAttributes:()=>({alpha:true,antialias:seen.smooth,depth:true,stencil:false}),
  getExtension:n=>n==='KHR_parallel_shader_compile'?{}:/float|half/.test(n)?{}:null,getSupportedExtensions:()=>[],
  getParameter:p=>({0x1F02:'WebGL 2.0',0x8B8C:'WebGL GLSL ES 3.00',0x0BA2:new Int32Array([0,0,width,height]),
   0x0C10:new Int32Array([0,0,width,height]),0x8D57:4}[p]??16384),
  getInternalformatParameter:(t,f)=>f===0x8C3A?light:[4,2],
  getShaderPrecisionFormat:()=>({precision:23,rangeMin:127,rangeMax:127}),getError:()=>0,isContextLost:()=>false,
  checkFramebufferStatus:()=>0x8CD5,getShaderInfoLog:()=>'',getProgramInfoLog:()=>'',getShaderParameter:()=>true,
  shaderSource(s,t){s.text=t},attachShader(p,s){(p.parts??=[]).push(s.text)},linkProgram(){seen.shaders++},
  getProgramParameter(p,q){return q===0x8B86?uniforms(p).length:q===0x8B89?attributes(p).length:true},
  getActiveUniform:(p,i)=>uniforms(p)[i],getActiveAttrib:(p,i)=>attributes(p)[i],
  getUniformLocation:(p,n)=>({n}),getAttribLocation:(p,n)=>attributes(p).findIndex(a=>a.name===n),
  drawElements(){seen.draws++},drawArrays(){seen.draws++},drawElementsInstanced(){seen.draws++},drawArraysInstanced(){seen.draws++},
  activeTexture(u){unit=u},bindTexture(t,o){bound[unit+'/'+t]=o},bindRenderbuffer(t,o){renderbuffer=o},
  bindBuffer(t,o){bound['b'+t]=o},bufferData(t,d){keep(bound['b'+t],typeof d==='number'?d:d?.byteLength??0)},
  texStorage2D(t,l,f,w,h){keep(at(t),w*h*(BPP[f]??4)*(l>1?4/3:1)*(t===0x8513?6:1))},
  texImage2D(...a){if(a[1]===0&&a.length>=9)keep(at(a[0]),a[3]*a[4]*(BPP[a[2]]??4))},
  renderbufferStorage(t,f,w,h){keep(renderbuffer,w*h*(BPP[f]??4))},
  renderbufferStorageMultisample(t,s,f,w,h){keep(renderbuffer,w*h*(BPP[f]??4)*Math.max(1,s))}});
 for(const n of ['Texture','Renderbuffer','Buffer'])real['delete'+n]=o=>seen.bytes.delete(o);
 // Only the plain pictures of a shader are told, so that three.js hands them over and their bytes are counted.
 const list=(parts,re)=>[...new Map(parts.flatMap(t=>[...t.matchAll(re)]).map(m=>[m[2],{name:m[2],type:TYPES[m[1]],size:1}])).values()];
 const uniforms=p=>p.uniforms??=list(p.parts,/^\s*uniform\s+(sampler2D|samplerCube)\s+(\w+)\s*;/gm);
 const attributes=p=>p.attributes??=list(p.parts.slice(0,1),/^\s*(?:in|attribute)\s+(vec[234]|float|mat4)\s+(\w+)\s*;/gm);
 const gl=new Proxy(real,{get(o,k){if(k in o)return o[k];if(typeof k!=='string')return undefined;
  if(/^create/.test(k))return make;if(/^[A-Z]/.test(k))return names[k]??WGL[k];return ()=>null},has:()=>true});
 return {gl,seen,canvas(c={}){return Object.assign(c,{width,height,clientWidth:width/2,clientHeight:height/2,style:{},
  addEventListener(){},removeEventListener(){},setAttribute(){},getRootNode:()=>globalThis.document,ownerDocument:{addEventListener(){},removeEventListener(){}},
  getContext(kind,options){if(!/webgl/.test(kind))return null;seen.smooth=options?.antialias;return gl}})},
  get megabytes(){let n=0;for(const b of seen.bytes.values())n+=b;return n/1e6}};
}
const TYPES={float:0x1406,vec2:0x8B50,vec3:0x8B51,vec4:0x8B52,mat4:0x8B5C,sampler2D:0x8B5E,samplerCube:0x8B60};
// The few WebGL names three.js reads by value and this chip has to tell apart.
const WGL={TEXTURE_2D:0x0DE1,TEXTURE_CUBE_MAP:0x8513,TEXTURE_CUBE_MAP_POSITIVE_X:0x8515,TEXTURE0:0x84C0,ACTIVE_UNIFORMS:0x8B86,
 ACTIVE_ATTRIBUTES:0x8B89,LINK_STATUS:0x8B82,VERSION:0x1F02,SHADING_LANGUAGE_VERSION:0x8B8C,VIEWPORT:0x0BA2,SCISSOR_BOX:0x0C10,
 RGBA16F:0x881A,R11F_G11F_B10F:0x8C3A,UNSIGNED_INT_10F_11F_11F_REV:0x8C3B,RGBA8:0x8058,SRGB8_ALPHA8:0x8C43,RGBA32F:0x8814,DEPTH_COMPONENT24:0x81A6,DEPTH_COMPONENT16:0x81A5,DEPTH24_STENCIL8:0x88F0,
 R8:0x8229,RG8:0x822B,R16F:0x822D,RGBA:0x1908,FRAMEBUFFER:0x8D40,RENDERBUFFER:0x8D41,ARRAY_BUFFER:0x8892,ELEMENT_ARRAY_BUFFER:0x8893,
 FRAMEBUFFER_COMPLETE:0x8CD5,MAX_SAMPLES:0x8D57,FLOAT:0x1406,UNSIGNED_BYTE:0x1401,UNSIGNED_SHORT:0x1403,UNSIGNED_INT:0x1405,HALF_FLOAT:0x140B};
// The page the game stands in: `t` puts it away after the test. A 3x phone unless told otherwise.
export function page(t,dpr=3){
 textureCanvas(t);const none={addEventListener(){},removeEventListener(){}};Object.assign(globalThis.document,none);
 const was=globalThis.window;globalThis.window={devicePixelRatio:dpr,...none};
 t.after(()=>{if(was===undefined)delete globalThis.window;else globalThis.window=was});
}
