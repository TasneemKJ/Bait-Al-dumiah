// One play of the empty house at a person's pace, for tools/record-clip.mjs (its "mode"): from the title to the open sitting room.
export async function move(p){
 // The player's fingertip, so that a film shows who moves the things.
 await p.evaluate(()=>{const f=document.createElement('i');f.style.cssText='position:fixed;z-index:99;left:0;top:0;width:34px;height:34px;margin:-17px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .16s;background:radial-gradient(circle,#fff8ec99 0 45%,#fff8ec55 60%,#fff8ec00 72%);box-shadow:0 0 0 1.5px #fff8ecaa inset';document.body.append(f);
  const at=e=>{f.style.transform=`translate(${e.clientX}px,${e.clientY}px)`};addEventListener('pointermove',at,true);addEventListener('pointerdown',e=>{at(e);f.style.opacity=1},true);for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>{f.style.opacity=0},true)});
 const wait=ms=>p.waitForTimeout(ms),st=()=>p.evaluate(()=>window.ownState());
 const tap=async([x,y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(ms)};
 const drag=async([x,y],[X,Y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=34;i++){const f=i/34,e=f*f*(3-2*f);await p.mouse.move(x+(X-x)*e,y+(Y-y)*e);await wait(26)}await p.mouse.up();await wait(ms)};
 await p.locator('button:visible').filter({hasText:/جديد|ابد|افتح|ادخل|العب|New|Open|Start|Play|Enter/}).first().click({timeout:40000,noWaitAfter:true});
 await p.waitForFunction(()=>window.ownState?.().began,null,{timeout:60000});await wait(6000);let s=await st();
 await tap([s.lina.x,s.lina.y],3400);await tap((await st()).things.oven.at,2800);await tap((await st()).things.oven.at,8000);
 for(const id of ['frame','lantern']){s=await st();const o=s.things.oven.at;await drag(o,[s.spots[id][0],o[1]],3600)}await wait(1800);if(!(await st()).solved)throw new Error('signs not found');
 await tap((await st()).bowls.sage,2000);await drag((await st()).things.pot.at,(await st()).well,3400);await drag((await st()).things.pot.at,(await st()).hob,4600);await tap((await st()).things.set.at,2400);await wait(4200);
 await p.waitForFunction(()=>window.ownState().boiling,null,{timeout:20000});await wait(1800);
 await tap((await st()).table,2600);for(let i=0;i<3;i++){const a=await p.evaluate(i=>{const a=window.ownApp.state.activities.active,c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='cup:'+i);return a?.cups[i]&&c?[c.x,c.y]:null},i);if(!a)continue;
   await p.mouse.move(...a);await p.mouse.down();await p.waitForFunction(i=>{const c=window.ownApp.state.activities.active?.cups[i];return !c||c.fill>=c.target-.02},i,{timeout:15000,polling:30}).catch(()=>{});await p.mouse.up();await wait(700)}
 const t=await p.evaluate(()=>{const c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='tray');return c&&[c.x,c.y]});if(t)await tap(t,300);
 await p.waitForFunction(()=>window.ownState().offer,null,{timeout:60000});await wait(4600);await tap((await st()).takeAt,300);
 await p.waitForFunction(()=>window.ownState().focus==='parlor',null,{timeout:20000});await wait(3800);await tap((await st()).things.lantern.at,3800);
 const up=async(id,x,z,ms)=>{for(let i=0;i<3;i++){const a=await st(),t=id==='her'?{at:a.herAt,x:a.her[0],z:a.her[1]}:{at:a.things.lantern.at,x:a.things.lantern.x-4.8,z:a.things.lantern.z};if(Math.hypot(t.x-x,t.z-z)<.07)break;
  const [p0,p1]=await p.evaluate(([x,z,X,Z])=>[window.ownPlace(x,z,0),window.ownPlace(X,Z,0)],[t.x,t.z,x,t.z+(z-t.z)/1.9]);await drag(t.at,[t.at[0]+p1[0]-p0[0],t.at[1]+p1[1]-p0[1]],250)}await wait(ms)};
 await up('lantern',.55,.75,3200);s=await st();{const [a0,a1]=await p.evaluate(()=>[window.ownPlace(1.42,-.3,0),window.ownPlace(.45,-.3,0)]),c=s.things.chair.at;await drag(c,[c[0]+a1[0]-a0[0],c[1]+a1[1]-a0[1]],2600)}await up('lantern',1.40,.95,5200);s=await st();await drag(s.things.cup.at,s.chairAt,600);
 await p.waitForFunction(()=>window.ownState().key==='shown',null,{timeout:30000});await wait(1800);await tap((await st()).takeAt,300);
 await p.waitForFunction(()=>window.ownState().focus==='bedroom',null,{timeout:20000});await wait(4200);
 const a=await p.evaluate(()=>window.ownAnswer());await up('lantern',a.lx,a.lz,3600);await wait(6200);
 await p.waitForFunction(()=>window.ownState().corner==='shown',null,{timeout:30000});await wait(2600);await tap((await st()).corner_,300);await p.waitForFunction(()=>window.ownState().end,null,{timeout:20000});await wait(2500);
}
