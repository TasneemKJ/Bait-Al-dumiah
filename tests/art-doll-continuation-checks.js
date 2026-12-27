import * as T from 'three';
import {createDolls} from '../src/render/dolls.js';
import {createState} from '../src/simulation.js';
const cases=[];
const test=(name,run)=>cases.push({name,run});
const assert=(condition,message)=>{if(!condition)throw new Error(message)};
const fixture=(id='lina')=>{const state=createState(),view=createDolls(new T.Group());return {state,view,doll:view.dolls.find(d=>d.id===id),resident:state.dolls.find(d=>d.id===id)}};
export async function runArtChecks(){const results=[];for(const {name,run} of cases){try{await run();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:e.message})}}return results}

test("D43: Grounded idle shoes",()=>{

const {view,state,doll}=fixture();state.settings.reducedMotion=true;view.update(state,.1,'lina');doll.root.updateMatrixWorld(true);const body=doll.body.getWorldPosition(new T.Vector3());for(const leg of doll.legs){const foot=leg.foot;foot.updateMatrixWorld(true);const box=new T.Box3().setFromObject(foot);assert(Math.abs(box.min.y-body.y)<.004,'idle shoes hover above their grounding plane')}state.settings.reducedMotion=false;for(const t of [1,2,3]){state.elapsed=t;view.update(state,.1,'lina');assert(doll.body.position.y===0,'idle breath lifts both feet off the floor')}state.dolls[0].action='play';view.update(state,.1,'lina');assert(doll.body.position.y>0,'grounding removed the playful hop');

});

test("D50: Care-first facial reactions",()=>{

const {view,state,doll,resident}=fixture();state.settings.reducedMotion=true;resident.energy=1;resident.comfort=1;resident.hunger=1;for(const [action,expression] of [['play','delighted'],['soothe','comforted'],['tea','content'],['rest','sleepy'],['idle','sleepy']]){resident.action=action;view.update(state,.1,'lina');assert(doll.expression===expression,'low energy hides the '+action+' reaction')}resident.energy=90;resident.action='idle';view.update(state,.1,'lina');assert(doll.expression==='worried','passive low needs no longer show on the face');

});

test("D53: Readable portrait controls",()=>{

return Promise.all(['styles.css','accessibility.css','visual-upgrade.css','doll-portraits.css'].map(n=>import('project/styles/'+n+'.js'))).then(async modules=>{
 const styles=modules.map(m=>{const s=document.createElement('style');s.textContent=m.default;document.head.append(s);return s}),wrap=document.createElement('div'),oldClass=document.body.className;
 wrap.innerHTML='<div id="ui" data-focus-doll="noor"><div class="time-tools"><button>Let night fall</button><div class="clock">Day 2</div></div></div>';document.body.append(wrap);
 const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number),luminance=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 try{for(const night of [false,true]){document.body.classList.toggle('night',night);const plate=getComputedStyle(wrap.querySelector('.time-tools')),button=getComputedStyle(wrap.querySelector('button')),background=rgb(plate.backgroundColor),foreground=rgb(button.color);assert(background.length>=3&&(background.length===3||background[3]>=.95),'portrait time control has no opaque backing');const a=luminance(background),b=luminance(foreground);assert((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,'portrait time action is unreadable against its backing')}}finally{document.body.className=oldClass;wrap.remove();styles.forEach(s=>s.remove())}
});

});
