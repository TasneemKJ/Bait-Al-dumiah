// Every part remembers the line of code that made it (measuring only; the gate imports this before any scene is built).
import * as T from 'three';
Error.stackTraceLimit=14;const add=T.Object3D.prototype.add;
T.Object3D.prototype.add=function(...o){for(const c of o)if(c&&!c.userData.made){
 const l=new Error().stack.split('\n').slice(2).map(x=>x.match(/src\/render\/([\w-]+\.js):(\d+):(\d+)/)).filter(Boolean).filter(m=>!/^(primitives|batching|world|leaf-mask)\.js/.test(m[1]));
 c.userData.made=l.length?`${l[0][1]}:${l[0][2]}:${l[0][3]}`:'';c.userData.via=l.slice(1,3).map(m=>m[1]+':'+m[2]).join('<')}
 return add.apply(this,o)};
