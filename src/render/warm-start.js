// The first picture without a stop (owner, 28 December 2026: "start faster"). The graphics chip builds a shader in two
// goes: when it is asked for, and again when a surface is first drawn with it. Left to the first picture, all of that
// falls into one frame and the page stands still; on a phone's first start after an install nothing is stored yet, and
// it is the whole of it. Here both goes are done behind the title, a little in every frame, and the title stays alive.
export const AT_ONCE=8,SHARE=.03,LONGEST=60; // shaders under way together; seconds of a frame; seconds in all, at most
const ALONE=31;                              // a layer that nothing else uses: what is on it is drawn, and no more
// Where the first pictures are drawn into: a chip builds its part anew for each kind of target.
const into=(renderer,target,draw)=>{
 const was=renderer.getRenderTarget(),test=target?.scissorTest,box=target?.scissor.clone();
 if(target){target.scissorTest=true;target.scissor.set(0,0,1,1)}
 renderer.setRenderTarget(target);
 try{return draw()}finally{if(target){target.scissorTest=test;target.scissor.copy(box)}renderer.setRenderTarget(was)}
};
export function warmStart({renderer,scene,camera,targets,now=()=>performance.now()/1000}){
 let things=null,line=null,draws=null,eye=null,began=0,ready=false;const waiting=new Set(),known=new Set();
 function ask(o){
  into(renderer,targets()[0],()=>renderer.compile({traverse:f=>f(o),traverseVisible(){}},camera,scene));
  for(const p of renderer.info.programs)if(!known.has(p)){known.add(p);waiting.add(p)}
 }
 // Draws one thing alone, a single dot of it.
 function draw([o,target]){
  const culled=o.frustumCulled;o.frustumCulled=false;o.layers.enable(ALONE);
  try{into(renderer,target,()=>renderer.render(scene,eye))}finally{o.layers.disable(ALONE);o.frustumCulled=culled}
  renderer.getContext().getError();                        // waits until the chip has really done it
 }
 // Every light shines on what is drawn alone: the number of lights is part of a shader.
 const lights=on=>scene.traverse(o=>{if(o.isLight)on?o.layers.enable(ALONE):o.layers.disable(ALONE)});
 function build(){
  for(const p of waiting)if(!renderer.info.programs.includes(p)||p.isReady())waiting.delete(p); // gone, or built
  while(waiting.size<AT_ONCE&&line.length)ask(line.shift());
  if(line.length||waiting.size)return;
  draws=targets().flatMap(t=>things.map(o=>[o,t]));eye=camera.clone();eye.layers.set(ALONE);
 }
 function show(){
  const start=now(),{shadowMap}=renderer,due=shadowMap.needsUpdate;shadowMap.needsUpdate=false;lights(true);
  try{do draw(draws.shift());while(draws.length&&now()-start<SHARE)}finally{lights(false);shadowMap.needsUpdate=due}
 }
 return {
  // After the first frame has set everything in its place, and before anything is drawn.
  begin(){
   const seen=new Set();things=[];began=now();for(const p of renderer.info.programs)known.add(p);
   scene.traverseVisible(o=>{
    if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;
    // one thing of each kind: the same material can need another shader on another kind of shape
    const kind=[o.isInstancedMesh,o.receiveShadow,...Object.keys(o.geometry?.attributes??{})].join();
    const fresh=[o.material].flat().filter(m=>m&&!seen.has(m.uuid+kind));
    if(fresh.length){for(const m of fresh)seen.add(m.uuid+kind);things.push(o)}});
   line=[...things];
  },
  // Everything is built; what is left is to draw each surface once.
  drawing:()=>Boolean(draws),
  // Once a frame: false while the first picture has to wait.
  ready(){
   if(ready||!things)return ready;
   if(now()-began>LONGEST)return ready=true;
   if(!draws)build();else if(draws.length)show();else ready=true;
   return ready;
  },
 };
}
