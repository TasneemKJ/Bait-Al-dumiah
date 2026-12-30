// One play of the empty house at a person's pace, for tools/record-clip.mjs (its "mode"): from the title to the open sitting room.
export async function move(p){
 const wait=ms=>p.waitForTimeout(ms),st=()=>p.evaluate(()=>window.ownState());
 const tap=async([x,y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(ms)};
 const drag=async([x,y],[X,Y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=34;i++){const f=i/34,e=f*f*(3-2*f);await p.mouse.move(x+(X-x)*e,y+(Y-y)*e);await wait(26)}await p.mouse.up();await wait(ms)};
 await p.locator('button:visible').filter({hasText:/جديد|ابد|افتح|ادخل|العب|New|Open|Start|Play|Enter/}).first().click({timeout:40000,noWaitAfter:true});
 await p.waitForFunction(()=>window.ownState?.().began,null,{timeout:60000});await wait(6000);let s=await st();
 await tap([s.lina.x,s.lina.y],3400);await tap((await st()).things.oven.at,2800);await tap((await st()).things.oven.at,8000);
 for(const id of ['frame','lantern']){s=await st();const o=s.things.oven.at;await drag(o,[s.spots[id][0],o[1]],3600)}await wait(1800);if(!(await st()).solved)throw new Error('signs not found');
 await drag((await st()).things.pot.at,(await st()).well,3400);await drag((await st()).things.pot.at,(await st()).hob,1600);await tap((await st()).things.set.at,2400);await tap((await st()).bowls.sage,1800);
 await p.waitForFunction(()=>window.ownState().boiling,null,{timeout:20000});await wait(1800);
 await tap((await st()).table,2600);for(let i=0;i<3;i++){const a=await p.evaluate(i=>{const a=window.ownApp.state.activities.active,c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='cup:'+i);return a?.cups[i]&&c?[c.x,c.y]:null},i);if(!a)continue;
   await p.mouse.move(...a);await p.mouse.down();await p.waitForFunction(i=>{const c=window.ownApp.state.activities.active?.cups[i];return !c||c.fill>=c.target-.02},i,{timeout:15000,polling:30}).catch(()=>{});await p.mouse.up();await wait(700)}
 const t=await p.evaluate(()=>{const c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='tray');return c&&[c.x,c.y]});if(t)await tap(t,300);
 await p.waitForFunction(()=>window.ownState().offer,null,{timeout:60000});await wait(4600);await tap((await st()).takeAt,300);
 await p.waitForFunction(()=>window.ownState().focus==='parlor',null,{timeout:20000});await wait(3800);await tap((await st()).things.lantern.at,3800);
 const push=async(x,z,ms)=>{const a=await st(),to=await p.evaluate(([x,z])=>window.ownPlace(x,z),[x,z]);await drag(a.things.lantern.at,to,ms)};
 await push(-.6,.7,4200);await push(.75,.8,900);s=await st();await drag(s.things.cup.at,s.chairAt,1800);await push(1.55,.95,300);
 await p.waitForFunction(()=>window.ownState().key==='shown',null,{timeout:30000});await wait(2400);await tap((await st()).takeAt,9500);
}
