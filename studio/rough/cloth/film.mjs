// One play of "The unfinished cloth" at a person's pace, for tools/record-clip.mjs (its "mode"): one wrong lamp, one wrong thread, then right.
export async function move(p){
 const wait=ms=>p.waitForTimeout(ms),st=()=>p.evaluate(()=>window.clothState?.()),spot=id=>p.evaluate(i=>window.clothBoard.spot(i),id);
 const tap=async([x,y],ms)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(ms)};
 const until=f=>p.waitForFunction(f,null,{timeout:60000});
 const into=async r=>{await p.evaluate(()=>window.theCloth.dispatch('camera'));await wait(1300);await tap((await st()).rooms[r],1700)};
 const button=async i=>{await p.locator('.clo-ask button').nth(i).click({timeout:20000,noWaitAfter:true});await wait(700)};
 await p.locator('button:visible').filter({hasText:/جديد|ابد|افتح|ادخل|العب/}).first().click({timeout:40000,noWaitAfter:true});
 await until(()=>window.clothState?.().phase==='look');await wait(5000);
 await into('bedroom');await tap((await st()).quilt,2600);await tap(await spot('patch'),2600);await button(0);
 await p.evaluate(()=>window.theCloth.dispatch('camera'));await wait(1200);
 for(const id of ['lina','noor','sami']){const d=(await st()).dolls[id];await tap([d.x,d.y],2600)}
 await into('studio');await tap((await st()).cloth,2600);await tap(await spot('sampler'),2600);await tap(await spot('sampler'),1800);await button(0);
 await into('parlor');await wait(1200);await into('studio');await tap((await st()).lamp.studio,1500);await button(0);
 await wait(3200);await until(()=>window.clothState().phase==='look');await wait(2200);
 await into('kitchen');await tap((await st()).lamp.kitchen,1500);await button(0);await until(()=>window.clothState().phase==='glow');await wait(1800);
 await tap((await st()).table,300);await until(()=>window.clothState().phase==='under');await wait(3600);await tap([195,430],900);
 await until(()=>window.clothState().phase==='moon');await wait(2600);
 const sew=async c=>{await tap(await spot('spool:'+c),1200);const [x,y]=await spot('moon');await p.mouse.move(x,y-75);await p.mouse.down();
  for(let i=0;i<=44;i++){await p.mouse.move(x+(i%2?14:-22),y-75+i*3.5);await wait(45)}await p.mouse.up()};
 await sew('blue');await wait(900);await until(()=>window.clothState().phase==='moon'&&document.querySelector('.clo-dark').style.opacity==='0');await wait(2600);
 await sew('gold');await until(()=>window.clothState().phase==='morning');await wait(4500);await tap(await spot('thing'),2500);await button(0);
 await until(()=>window.clothState().phase==='door');await wait(8000);await tap([195,430],300);
 await until(()=>window.clothState().phase==='end');await wait(2500);
}
