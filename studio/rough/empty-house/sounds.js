// ROUGH: the sounds of the empty house. Things are recordings the studio already owns (build.mjs lists them); the music is
// a plucked string worked out sample by sample, heard in a small room.
const FILES=['pour1','oud','stove','pad0','pad1','pad2','mug0','mug1','mug2','sleeve','kettle','pour','cup','glass','coin','coins','keys','lock','wood','wood2','knob'];
export function createSounds(app){
 let ctx=null,out=null,wet=null;const buffers={},strings={},loops={};
 function room(){const n=ctx.sampleRate*.9|0,b=ctx.createBuffer(2,n,ctx.sampleRate);let s=7;for(let c=0;c<2;c++){const d=b.getChannelData(c);let low=0;
   for(let i=0;i<n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;low+=((s/2147483648-1)-low)*.35;d[i]=low*Math.exp(-i/ctx.sampleRate*7)*(i<300?i/300:1)}}return b}
 // The game's own way out is a gain into the speaker; here a small room and a limiter stand between them.
 function ready(){const a=app.audio;if(!a?.context||!a.master)return false;if(ctx===a.context)return true;ctx=a.context;
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-15;limit.ratio.value=10;limit.attack.value=.002;limit.release.value=.16;
  const round=ctx.createWaveShaper(),curve=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;curve[i]=.84*Math.tanh(x/.84)}round.curve=curve;round.oversample='2x';limit.connect(round);round.connect(ctx.destination);
  a.master.disconnect();a.master.gain.value=2.7;{const R=ctx.sampleRate,n=R*8,hush=ctx.createBuffer(1,n,R),d=hush.getChannelData(0),lap=R*.4|0,from=R*.5|0,to=R*7.5|0;let s=11,x=0,y=0;for(let i=0;i<n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;x+=((s/2147483648-1)-x)*.035;y+=(x-y)*.06;d[i]=y*3.4}for(let i=0;i<lap;i++){const k=i/lap;d[to-lap+i]=d[to-lap+i]*(1-k)+d[from-lap+i]*k}buffers.hush=hush}a.master.connect(limit);const hall=ctx.createConvolver();hall.buffer=room();wet=ctx.createGain();wet.gain.value=.8;a.master.connect(wet);wet.connect(hall);hall.connect(limit);
  out=ctx.createGain();out.gain.value=1;out.connect(a.master);
  for(const f of FILES)fetch(`./own-sound/${f}.m4a`).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{buffers[f]=b}).catch(e=>console.warn('sound',f,e));return true}
 const can=()=>ready()&&app.audio.ready;
 function play(name,{volume=1,rate=1,delay=0,from=0,length,soft,low}={}){if(!can()||!buffers[name])return null;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers[name];s.playbackRate.value=rate;g.gain.value=volume;let end=g;if(low){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=low;g.connect(f);end=f}if(soft){const lo=ctx.createBiquadFilter(),hi=ctx.createBiquadFilter();lo.type='highpass';lo.frequency.value=300;hi.type='lowpass';hi.frequency.value=soft;g.connect(lo);lo.connect(hi);end=hi}s.connect(g);end.connect(out);
  const at=ctx.currentTime+delay;if(length){if(soft){g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.015)}g.gain.setValueAtTime(volume,at+length*(soft?.35:.7));g.gain.linearRampToValueAtTime(0,at+length);s.start(at,from,length)}else s.start(at,from);s.onended=()=>g.disconnect();return s}
 // A sound that goes on, louder or softer as asked; it loops inside the recording, away from its ends.
 function hold(name,volume,{rate=1,from=.3,to,as=name,low,high}={}){if(!can()||!buffers[name])return;let l=loops[as];
  if(!l){if(volume<.002)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers[name];s.loop=true;s.loopStart=from;s.loopEnd=to??buffers[name].duration-.3;g.gain.value=0;if(low){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=low;s.connect(f);f.connect(g)}else if(high){const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=high;const top=ctx.createBiquadFilter();top.type='lowpass';top.frequency.value=as==='fire'?2600:5200;s.connect(f);f.connect(top);top.connect(g)}else s.connect(g);g.connect(out);s.start(0,from);l=loops[as]={s,g}}
  l.g.gain.setTargetAtTime(volume,ctx.currentTime,.09);l.s.playbackRate.setTargetAtTime(rate,ctx.currentTime,.12)}
 // One plucked string (two, a hair apart, as on an oud): noise in a loop as long as the note, losing its brightness.
 function string(f){const key=Math.round(f*10);if(strings[key])return strings[key];const rate=ctx.sampleRate,n=rate*2.6|0,b=ctx.createBuffer(1,n,rate),d=b.getChannelData(0);let s=key>>>0||1;
  for(const [k,v] of [[1,.62],[1.0022,.5]]){const p=rate/(f*k),N=Math.floor(p-.5),frac=p-.5-N,line=new Float32Array(N);let low=0;for(let i=0;i<N;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;low+=((s/2147483648-1)-low)*.42;line[i]=low}
   const pick=Math.max(1,N*.17|0),src=line.slice();for(let i=0;i<N;i++)line[i]=src[i]-src[(i-pick+N)%N];let j=0,last=0,ap=0,apIn=0;const c=(1-frac)/(1+frac);
   for(let i=0;i<n;i++){const x=line[j],avg=(x*.52+last*.48)*(f<250?.9965:.994);last=x;const y=c*avg+apIn-c*ap;apIn=avg;ap=y;line[j]=y;j=(j+1)%N;d[i]+=x*v}}
  let top=0;for(let i=0;i<n;i++){d[i]*=Math.min(1,(n-i)/(rate*.4));top=Math.max(top,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]/=top||1;return strings[key]=b}
 function pluck(context,destination,f,start,length,volume){if(!ready())return null;const s=ctx.createBufferSource(),g=ctx.createGain(),body=ctx.createBiquadFilter(),air=ctx.createBiquadFilter();s.buffer=string(f);
  body.type='peaking';body.frequency.value=230;body.Q.value=1.1;body.gain.value=5;air.type='lowpass';air.frequency.value=bright;const at=Math.max(ctx.currentTime+.002,Number.isFinite(start)?start:0),long=Math.min(2.5,Math.max(.8,length*1.25));
  g.gain.setValueAtTime(volume*4.2,at);g.gain.setValueAtTime(volume*4.2,at+long*.6);g.gain.linearRampToValueAtTime(0,at+long);s.connect(body);body.connect(air);air.connect(g);g.connect(destination);let done=false;
  const record={done:null,kind:'pluck',stop(){if(done)return;try{s.stop()}catch{}end()}};function end(){if(done)return;done=true;for(const x of [s,body,air,g])x.disconnect();record.done?.()}s.onended=end;s.start(at);s.stop(at+long);return record}
 globalThis.ownPluck=pluck;let bright=3000,turn=0;
 // The music: short phrases in D dorian (note, beats), long quiet between them, another set for each state of the house.
 // It says nothing while a cup moves by itself, while the lock opens, and from the moment the shadow is met.
 // The music is one oud, recorded in one take, slow and without a beat: whole phrases of it, by their place in the take (from, length).
 const SAY={empty:[[19.15,3.4]],warm:[[.5,6.9],[19.15,3.4]],signs:[[7.7,5.1],[.5,6.9]],water:[[24.9,4.3],[19.15,3.4]],dark:[[29.5,4.6],[24.9,4.3]]},LEVEL=.115;
 let mood='',due=0,step=0,until=0,now_=null;
 function oud(from,length,volume=LEVEL,soft=.05){if(!can()||!buffers.oud)return 0;const s=ctx.createBufferSource(),g=ctx.createGain(),at=ctx.currentTime+.02;if(now_&&until>at){now_.gain.cancelScheduledValues(at);now_.gain.setTargetAtTime(0,at,.22)}
  s.buffer=buffers.oud;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+soft);g.gain.setValueAtTime(volume,at+length-1.1);g.gain.linearRampToValueAtTime(0,at+length);s.connect(g);g.connect(out);s.start(at,from,length+.1);s.onended=()=>g.disconnect();now_=g;until=at+length;return length}
 // A small answer for something found; it waits its turn behind a phrase that is being played.
 const phrase=()=>{if(can()&&ctx.currentTime>until-.6){oud(23.05,1.9,LEVEL*.8);due=until+3.5}};
 const whole=(part=0)=>{oud(...(part===2?[19.15,3.4]:part===1?[7.7,9.0]:[.5,16.5]),LEVEL*(part===2?.9:1.25),.03);due=until+5};
 function score(next){if(!can())return;const now=ctx.currentTime;if(next!==mood){mood=next;step=0;due=Math.max(due,now+(next==='empty'?1.2:2.2))}const m=SAY[mood];if(!m||now<due||now<until)return;due=now+oud(...m[step++%m.length])+4.2}
 // Tea running: many short pieces of two recordings laid over each other, so that no turn of a loop is heard.
 function running(){if(buffers.running)return true;if(!buffers.pour||!buffers.pour1||!ctx)return false;const R=ctx.sampleRate,n=R*7,b=ctx.createBuffer(1,n,R),d=b.getChannelData(0);let s=5,at=0;const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
  while(at<n){const src=(rnd()<.5?buffers.pour:buffers.pour1).getChannelData(0),len=R*(.34+.3*rnd())|0,from=R*(.35+rnd()*.6)|0;for(let i=0;i<len;i++){const k=Math.sin(Math.PI*i/len);d[(at+i)%n]+=(src[from+i]??0)*k}at+=len*.5|0}buffers.running=b;return true}
 globalThis.ownScore=score;const vary=()=>1+((turn++*37)%9-4)*.012;
 return {ready,play,hold,phrase,score,whole,running,cloth:()=>play('sleeve',{volume:.10,rate:vary()}),
  coin:()=>play(turn%2?'coin':'coins',{volume:.19,rate:.74*vary(),length:.24,soft:1700}),clack:()=>{play('cup',{volume:.6,rate:1.05,low:3000});play('wood',{volume:.5,rate:1.05,low:2000})},dull:()=>play('wood2',{volume:.6,rate:.8*vary(),low:1600}),step:()=>play('pad'+turn%3,{volume:.075,rate:1.18*vary()}),creak:()=>play('wood2',{volume:.5,rate:.42,low:900}),
  china:(v=.8,rate=1)=>play('mug'+(v<.4?2:turn%2),{volume:v*.75,rate:1.22*rate*vary()}),glass:(v=.4)=>play('glass',{volume:v,rate:vary()}),wood:(v=.6,rate=1)=>play(turn%2?'wood':'wood2',{volume:v,rate:rate*vary(),low:2200}),key:()=>play('keys',{volume:.4,low:3200}),lock:()=>play('lock',{volume:.55,low:2600}),knob:()=>play('knob',{volume:.8})};
}
