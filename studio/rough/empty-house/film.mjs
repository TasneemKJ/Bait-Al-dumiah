// One play of the empty house at a person's pace, for tools/record-clip.mjs (its "mode"): from the title to the open sitting room.
export async function move(p){
 const wait=ms=>p.waitForTimeout(ms),st=()=>p.evaluate(()=>window.ownState());
 const tap=async([x,y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(ms)};
 const drag=async([x,y],[X,Y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=34;i++){const f=i/34,e=f*f*(3-2*f);await p.mouse.move(x+(X-x)*e,y+(Y-y)*e);await wait(26)}await p.mouse.up();await wait(ms)};
 await p.locator('button:visible').filter({hasText:/جديد|ابد|افتح|ادخل|العب|New|Open|Start|Play|Enter/}).first().click({timeout:40000,noWaitAfter:true});
 await p.waitForFunction(()=>window.ownState?.().began,null,{timeout:60000});await wait(6000);let s=await st();
 await tap([s.lina.x,s.lina.y],3200);await tap((await st()).things.oven.at,3000);await tap((await st()).things.oven.at,6500);
 for(const id of ['moon','leaf']){s=await st();const o=s.things.oven.at;await drag(o,[s.spots[id][0],o[1]],3600)}
 s=await st();await tap([s.lina.x,s.lina.y],3000);for(const id of ['leaf','baklava'])await tap((await st()).tiles[id],900);
 s=await st();await drag(s.things.oven.at,[s.spots.baklava[0],s.things.oven.at[1]],1200);await tap((await st()).tiles.moon,3600);s=await st();if(!s.solved)console.log('tiles not solved',JSON.stringify(s.down));
 await drag((await st()).things.pot.at,(await st()).hob,2200);await tap((await st()).things.set.at,2600);
 s=await st();await drag(s.things.set.at,[s.things.set.at[0]-34,s.things.set.at[1]-4],3200);
 const tea=async()=>{await tap((await st()).table,2600);for(let i=0;i<3;i++){const a=await p.evaluate(i=>{const a=window.ownApp.state.activities.active,c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='cup:'+i);return a?.cups[i]&&c?[c.x,c.y]:null},i);if(!a)continue;
   await p.mouse.move(...a);await p.mouse.down();await p.waitForFunction(i=>{const c=window.ownApp.state.activities.active?.cups[i];return !c||c.fill>=c.target-.02},i,{timeout:15000,polling:30}).catch(()=>{});await p.mouse.up();await wait(700)}
  const t=await p.evaluate(()=>{const c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='tray');return c&&[c.x,c.y]});if(t)await tap(t,300);const n=(await st()).teas;await p.waitForFunction(n=>window.ownState().teas>n,n,{timeout:25000}).catch(()=>{});await wait(3600)};
 const kitchen=async()=>{await p.evaluate(()=>window.ownApp.dispatch('focus-room','kitchen'));await wait(2400)},house=async()=>{await p.evaluate(()=>window.ownApp.dispatch('camera'));await wait(2000)};
 await tea();await house();await tap((await st()).next,3800);await kitchen();await tap((await st()).bowls.pomegranate,2200);await tap((await st()).bowls.sage,2600);
 for(let i=0;i<2;i++){await tea();if(i<1)await kitchen()}await house();await tap((await st()).next,6500);
}
