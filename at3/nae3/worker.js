'use strict';
self.window=self;
importScripts('state.js','control.js');
let speech,astra,model='',fallback;
const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,Number.isFinite(+x)?+x:l));
function random(id){
 let s=2166136261;for(const c of String(id))s=Math.imul(s^c.charCodeAt(0),16777619);
 return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}
async function load(label){
 if(label===model)return;
 model='';
 try{
  const r=await fetch(label+'.json');if(!r.ok)throw Error('HTTP '+r.status);
  const a=await r.json();if(!Array.isArray(a)||!a.length||a.some(([n,m],i)=>n!==(i?a[i-1][1]:a[0][0])||!Number.isInteger(m)||m<1||m>256)||a.at(-1)[1]!==(['accent','vowel'].includes(label)?1:4)||a[0][0]!==({accent:13,vowel:9}[label]||57))throw Error('Modellform');
  Organic.load(a,label==='tanh');model=label
 }catch(e){fallback=label+' · '+e.message;Organic.load([])}
}
function identity(p){
 const voice=p.voice||'erzaehler',v={...speech.PRESETS[voice]||speech.PRESETS.erzaehler},r=random(p.characterId+'#'+p.seed);
 if(p.characterId){v.pitch*=.86+.28*r();v.size*=.94+.12*r();v.rough+=.09*r();v.speed*=.93+.14*r()}
 const dna=p.voiceDNA||{};
 for(const [k,[a,b]] of Object.entries({pitch:[65,320],range:[2,18],speed:[.6,1.5],size:[.75,1.35],rough:[0,.8],breath:[0,.8],oq:[.3,.85],tilt:[0,1],nasal:[0,.6],creak:[0,.6],shake:[0,.5],slur:[0,.6],lively:[.4,1.6]}))if(k in dna)v[k]=clip(dna[k],a,b);
 return v
}
function acting(p,v){
 const ph=k=>clip(p.physical?.[k]),c=clip(p.selfControl??.5);
 const stress=clip(ph('strain')*.4+ph('exhaustion')+.35*ph('fitnessLoss')+.4*ph('staminaLoss')+.5*ph('weakness')+.6*ph('bloodLoss'));
 const air=clip(.48*stress+.45*ph('breath')+.7*ph('chest')),hurt=clip(ph('pain')+.6*ph('throat'));
 v.breath=clip(v.breath+air*.32,0,.8);v.rough=clip(v.rough+.22*hurt,0,.75);
 v.slur=clip((v.slur||0)+.16*ph('jaw')+.1*ph('face')+.12*ph('teeth')+.18*ph('dazed'),0,.5);
 v.speed*=1-.15*stress-.11*ph('jaw')-.11*ph('dazed');
 const timeline=[],keys=[{at:0,...p.emotions},...(p.keys||[]).slice(0,128)].sort((a,b)=>a.at-b.at);
 let last=[0,0,0,0];
 function act(_,i,n,z){
  const u=i/Math.max(1,n-1);let j=0;while(j+1<keys.length&&keys[j+1].at<=u)j++;
  const a=keys[j],b=keys[j+1]||a,t=clip((u-a.at)/(b.at-a.at||1));
  let sum=0,s=[0,0,0,0];
  for(const [k,m] of Object.entries(moods)){
   const q=clip(a[k])*(1-t)+clip(b[k])*t;if(!q)continue;
   sum+=q;for(let h=0;h<3;h++)s[h]+=q*m[h+1];
   if(['fear','panic','terror','nervous','shock'].includes(k))s[3]+=q*(k==='terror'?1.3:k==='nervous'?.6:1);
  }
  const memory=i?clip(p.memory??.32,0,.92):0;
  let [val,ar,dom,f]=last=s.map((x,h)=>memory*last[h]+(1-memory)*x/Math.max(1,sum)*(1-c*.64)*clip(p.expression??1));
  const trem=f*(.45+.55*Math.sin(i*2.35+p.seed)),catchBreath=f>.48&&i%4===2;
  timeline.push({u,val,ar,dom,fear:f,breath:!!catchBreath});
  return {pitch:ar*1.6+val*.65-dom*.85+1.9*trem+hurt*.38,energy:1.75*dom+ar-.9*air-1.6*trem,slope:.7*val+.8*trem,duration:clip(-.12*ar+.055*stress+(catchBreath?.26:0),-.16,.32)}
 }
 return {act,timeline}
}
async function speak(p,v){
 const variant=p.variant||'G',old='ABCD'.includes(variant),opt=p.opt||{},emo='FG'.includes(variant),state=emo?acting(p,v):null;
 let gain=clip(p.neuralInfluence??1);
 const level=['mobile','standard','ultra','subset','clean','tanh'].find(t=>p.model?.endsWith(t))||'standard';
 if(gain&&!['A','B'].includes(variant)){await load(old?'legacy':level);if(!model)gain=0}
 const text=({laughing:'Ha ha ha!',crying:'Ah... oh...',breathing:'Hah... hah...',pain:'Agh!'})[p.mode]??p.text;
 if(typeof text!=='string'||!/[a-z0-9]/i.test(text)||text.length>900)throw Error('1–900 Zeichen mit englischen Wörtern oder Zahlen');
 speech.setLexicon(p.lex||{});
 const style=({whisper:'fluester',shouting:'bruellen',crying:'traurig',breathing:'fluester',pain:'schrei'})[p.mode]||opt.style||'normal';
 const r=speech.render(text,v,{...opt,seed:p.seed,style,accent:p.accent||'us',auto:false,room:0,echo:0,organic:old?variant:variant==='G'?'D':'C',influence:gain*100,act:state?.act,pitchMix:clip(p.pitchMix??1),energyMix:clip(p.energyMix??1),timeMix:clip(p.timeMix??1),physics:clip(p.physics??1)});
 if(!r.data.length)throw Error('Keine sprechbaren Wörter');
 r.emotion=state?.timeline||[];r.worte=r.info.words.map(w=>[w.txt,w.t0]);r.syllables=r.info.words.flatMap(w=>w.sy);r.breaths=r.info.words.flatMap((w,i,a)=>i&&w.t0-a[i-1].t1>.14?[a[i-1].t1]:[]);
 r.face=r.emotion.map((e,i)=>({t:r.syllables[i]?.t0??e.u*r.dur,brow:e.ar,tension:e.fear}));
 return r
}
function envelope(data,rows,mix){
 for(const row of rows){
  if(!row.hz)continue;
  const vowel=(row.txt.toLowerCase().match(/[aeiou]/)||['a'])[0];
  let prev=1;
  for(let i=1;i<=20;i++){
   const t=i/20,y=Organic.infer([t,t*t,t**4,(1-t)**4,...Array.from('aeiou',k=>+(k===vowel))])[0];
   const gain=i===20?1:1+mix*clip(y,-.28,.28);
   const from=row.start+Math.floor((row.end-row.start)*(i-1)/20),to=row.start+Math.floor((row.end-row.start)*t/20);
   for(let j=from;j<to;j++)data[j]*=prev+(gain-prev)*(j-from)/(to-from);
   prev=gain
  }
 }
}
async function music(p,v){
 if(!astra){
  importScripts(...['stimme-en-lex','stimme-en','partitur','ausdruck','singen','instrumente','ensemble'].map(n=>'../barde/astra/'+n+'.js'));astra=StimmeEN
 }
 const s=p.score;Partitur.validate(s);
 const plan=AstraBand.plan(s),n=plan.length,data=new Float32Array(n),right=new Float32Array(n);
 const tracks=p.tracks||[],solo=tracks.some(x=>x.solo);
 function add(x,k,pan=0,delay=0,g=1){
  const a=tracks[k]||{};if(a.mute||solo&&!a.solo)return;
  pan=clip(pan+(a.pan||0),-1,1);g*=clip(a.vol??.72,0,1.5);
  const l=g*Math.sqrt(1-pan),r=g*Math.sqrt(1+pan);
  for(let i=0;i<x.length&&i+delay<n;i++){data[i+delay]+=x[i]*l;right[i+delay]+=x[i]*r}
 }
 let rows=[],mouth=[],state,models=[];
 const gain=clip(p.neuralInfluence??1);
 if(p.mode!=='instrument'){
  state=acting(p,v);
  const count=Math.floor(clip(p.choir??1,1,8)),rnd=random(p.seed),role=p.voice||s.singer?.role||'erzaehler';
  if(!Object.hasOwn(astra.PRESETS,role))throw Error('Stimme für Astra nicht vorhanden');
  s.singer={role,accent:p.accent||'us',power:p.power||'normal'};
  const orig=astra.PRESETS[role];
  if(gain&&p.singMix!==0){await load('vowel');if(model)models.push(model)}
  try{
   for(let i=0;i<count;i++){
    astra.PRESETS[role]={...orig,...v,size:v.size*(i?.92+.16*rnd():1),breath:v.breath+(i?.1*rnd():0)};
    let part=s;
    if(i&&['above','below','both'].includes(p.harmony)){
     const direction=p.harmony==='both'?i%3:p.harmony==='above'?1:2;
     if(direction){
      const shape={bar:1,mask:'1'.repeat(s.lines.length),mode:AstraEnsemble.modes[direction],octave:0};
      part={...s,lines:AstraEnsemble.arrange(s,AstraEnsemble.timeline(s),shape,AstraGesang.cast().find(v=>v.role===role)).map(a=>a.l)}
     }
    }
    const a=AstraGesang.render(part,p.expressionFlags||{});
    if(i===0){rows=a.rows;mouth=a.mouth}
    if(model==='vowel'&&gain)envelope(a.data,a.rows,gain*clip(p.singMix??1));
    for(const [j,row] of a.rows.entries()){
     const e=i?{energy:state.timeline[j]?.energy||0}:state.act(0,j,a.rows.length);if(!i)state.timeline[j].energy=e.energy;
     for(let k=row.start;k<row.end;k++)a.data[k]*=1+.09*e.energy*Math.sin(Math.PI*(k-row.start)/(row.end-row.start))
    }
    add(a.data,0,count===1?0:1.3*(i/(count-1)-.5),i?Math.floor(rnd()*860):0,1/Math.sqrt(count))
   }
  }finally{astra.PRESETS[role]=orig}
 }
 if(p.mode!=='singing'){
  if(gain&&p.musicMix!==0){
   await load('accent');if(model)models.push(model);
   if(model)for(const e of plan.events){
    if(tracks[e.track+1]?.interpret===false)continue;
    const t=(e.at-1920)/32000*s.bpm/60;
    const value=Organic.infer([t%4/4,t%1,(e.at-1920)/(n-5120),+(t%4===0),+(t%1===0),...Array.from('OHFQBSKT',c=>+(c==='BHK'[e.track]))])[0];
    e.velocity*=1+gain*clip(p.musicMix??1)*clip(value,-.24,.24)
   }
  }
  for(let k=0;k<3;k++)add(AstraBand.render(plan,k),k+1)
 }
 return {data,right,sr:32000,dur:n/32000,mouth,rows,events:p.mode==='singing'?[]:plan.events,emotion:state?.timeline.slice(0,rows.length),models}
}
function master(r,p){
 const [ms,decay,wet]=rooms[p.room]||[0,0,0],delay=Math.round(r.sr*60/clip(p.score?.bpm||100,40,220)),echo=clip(p.echo);
 let peak=0,sum=0;
 const width=clip(p.width??1,0,1.5),distance=clip(p.distance),drive=clip(p.drive),comp=clip(p.compress);
 if(r.right&&width!==1)for(let j=0;j<r.data.length;j++){
  const m=(r.data[j]+r.right[j])*.5,d=(r.data[j]-r.right[j])*.5*width;
  r.data[j]=m+d;r.right[j]=m-d
 }
 for(const [i,key] of (r.right?['data','right']:['data']).entries()){
  let x=r[key];
  if(ms||echo){
   const y=new Float32Array(x.length+Math.round(r.sr*(echo?3:2)));y.set(x);x=r[key]=y;
   const a=Math.round((ms+i*4)*r.sr/1000);let low=0;
   for(let j=0;j<x.length;j++){
    if(ms&&j>=a){low+=.38*(x[j-a]-low);x[j]+=low*wet*decay}
    if(echo&&j>=delay)x[j]+=echo*.55*x[j-delay]
   }
  }
  if(distance||drive||comp){
   let low=0,env=0;
   for(let j=0;j<x.length;j++){
    low+=(1-.92*distance)*(x[j]-low);
    let z=low/(1+distance*3);
    env+=(Math.abs(z)>env?.025:.0005)*(Math.abs(z)-env);
    if(comp&&env>.13)z*=1-comp*(1-.13/env);
    x[j]=drive?Math.tanh(z*(1+3*drive))/(1+drive):z
   }
  }
  for(let j=0;j<x.length;j++){const v=x[j];peak=Math.max(peak,Math.abs(v));sum+=v*v}
 }
 if(!Number.isFinite(sum)||sum===0)throw Error('Stille oder ungültiger Pegel');
 const rms=Math.sqrt(sum/(r.data.length*(r.right?2:1))),g=Math.min(.97/peak,p.match?.135/rms:1);
 for(const x of [r.data,r.right])if(x&&g!==1)for(let j=0;j<x.length;j++)x[j]*=g;
 r.peak=peak*g;r.rms=rms*g;r.gain=g;r.dur=r.data.length/r.sr
}
self.onmessage=async({data:p})=>{
 const start=performance.now();fallback='';
 try{
  if(!speech){importScripts('../../stimme-en-lex.js','speech.js');speech=StimmeEN}
  p.seed=p.seed>>>0;
  if(p.opt?.organic&&!p.variant){p.variant=p.opt.organic;p.neuralInfluence=(p.opt.influence||0)/100}
  const v=identity(p),r=await (['music','instrument','singing'].includes(p.mode)?music(p,v):speak(p,v));
  master(r,p);
  self.postMessage({...r,id:p.id,seed:p.seed,engine:'3.0-test.1',voiceDNA:v,model:r.models||('AB'.includes(p.variant||'G')||p.neuralInfluence===0?'off':model),bytes:Organic.bytes(),fallback,ms:performance.now()-start},[r.data.buffer,...(r.right?[r.right.buffer]:[])])
 }catch(e){self.postMessage({id:p.id,error:e.message})}
}
