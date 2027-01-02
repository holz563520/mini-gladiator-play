// Neural Organic Voice 1.0 • training and runtime share this encoder.
self.Organic=(()=>{
const clip=(x,l,h)=>Math.max(l,Math.min(x,h));
function rows(pl){
 const out=[];let k=0;
 for(const ws of pl.words)for(const y of ws.sy){
  while(k<pl.segs.length&&pl.segs[k].t1<=y.t0+1e-7)k++;
  let first=k,v;
  while(k<pl.segs.length&&pl.segs[k].t0<y.t1-1e-7){if(pl.segs[k].vow)v=k;k++}
  if(v==null||y.v0==null)continue;
  const s=pl.segs[v],tn=pl.tones[s.phrase],p=tn.pts,d=y.v1-y.v0;
  function pitch(u){
   const t=y.v0+u*d;let j=1;while(j<p.length-1&&p[j][0]<t)j++;
   const a=p[j-1],b=p[j],r=clip((t-a[0])/Math.max(.000001,b[0]-a[0]),0,1);
   return 8.5*(a[1]+(b[1]-a[1])*r-.38)-.9*Math.min(2.5,t-tn.t0);
  }
  const db=20*Math.log10((s.acc===2?1.25:s.acc?1.15:s.stressed?1:.82)*(s.Q.sw?.75:1)*(s.last?.85:1));
  out.push({y,s,v,first,end:k,ws,tn,base:[pitch(.5),pitch(.8)-pitch(.2),db,Math.log(y.t1-y.t0)]});
 }
 if(!out.length)return out;
 const avg=out.reduce((a,b)=>a+b.base[0],0)/out.length,level=out.reduce((a,b)=>a+b.base[2],0)/out.length;
 for(let i=0;i<out.length;i++){
  const z=out[i],{y,s,ws,tn,base}=z,w=ws.w,prev=out[i-1],next=out[i+1];
  base[0]-=avg;base[2]-=level;
  const x=[+!!w.fn,+!!y.stressed,y.acc/2,+!!s.last,+!!s.Q.sw,+(s.Q.k==='d'),s.si/4,w.syls.length/5,
   +(s.si===0),+(s.si===w.syls.length-1),(y.t0-tn.t0)/Math.max(.01,tn.t1-tn.t0),Math.min(1,tn.t1-y.t0),
   Math.min(1,y.t0-tn.t0),Math.min(1,(tn.t1-tn.t0)/5),s.d*6,(y.t1-y.t0)*3,(y.v0-y.t0)*6,(y.t1-y.v1)*6,
   base[0]/5,base[1]/4,base[2]/4];
  for(const a of [prev,next])x.push(+(!!a?.s.w.fn),+(!!a?.y.stressed),(a?.y.acc||0)/2,+(a?.ws===ws));
  for(const j of [z.v-1,z.v+1]){const q=pl.segs[j]?.Q;for(const c of ['p','f','n','l'])x.push(+(q?.k===c));x.push(+!!q?.vc)}
  for(const c of 'iIeEaAQOoUuV@36YWX')x.push(+(s.p===c));
  z.x=x;
 }
 return out;
}
let layers=[],bytes=0;
let tanh=false;function load(data,useTanh=false){tanh=useTanh;
 const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 bytes=0;
 layers=data.map(([n,m,w,b])=>{
  const q=new Int8Array(unpack(w)),sb=new Float32Array(unpack(b)),a=new Float32Array(m);
  if(q.length!==n*m||sb.length!==2*m)throw Error('organic model shape');
  bytes+=q.byteLength+sb.byteLength+a.byteLength;
  return {n,m,q,sb,a};
 });
}
function infer(x){
 for(const l of layers){
  const {n,m,q,sb,a}=l;
  for(let j=0,k=0;j<m;j++){
   let v=0;for(let i=0;i<n;i++)v+=x[i]*q[k++];
   v=v*sb[j]+sb[j+m];a[j]=l===layers[layers.length-1]?v:tanh?Math.tanh(v):Math.max(0,v);
  }
  x=a;
 }
 return x;
}
function apply(pl,V,S,opt){
 const mode=opt.organic,g=clip(+opt.influence||0,0,100)/100;
 if((!g&&!opt.act)||!['B','C','D'].includes(mode)||(g&&mode!=='B'&&!layers.length))return;
 const a=rows(pl);if(!a.length)return;
 const seg=pl.segs;
 let position=0;for(const z of a){
  const {s,y,tn}=z;
  let p,l,e,d;
  if(mode==='B'){
   const weak=s.w.fn&&!s.acc;
   p=weak?-.55:s.acc===1?.7:s.last?-.35:.15;
   l=s.acc?-.95:.12;e=weak?-1.35:s.acc?.75:0;
   d=weak?-.12:s.last?.055:s.acc?.036:-.025;
  }else{
   const h=g?infer(z.x):[0,0,0,0];
   p=clip(h[0]*3,-2.6,2.6)*.78;l=clip(h[1]*2,-1.8,1.8)*.65;
   e=clip(h[2]*4,-2.6,2.6)*.68;d=clip(h[3]*.32,-.18,.18)*.85;
  }
  const pitch=g*(S.whisper?0:clip((V.range||9)/8.5,.4,1)*Math.min(1,S.range||1))*(tn.type==='?'||S.call?.32:1);
  z.p=p*pitch*opt.pitchMix;z.l=l*pitch*opt.pitchMix;z.e=e*g*opt.energyMix;d*=opt.timeMix;
  if(opt.act){
   const state=opt.act(z.x[10],position++,a.length,z);
   z.p+=state.pitch;z.e+=state.energy;z.l+=state.slope;z.emotionDuration=state.duration;
  }
  // Limit consonant shortening. Plosive releases and VOT are never compressed.
  for(let j=z.first;j<z.end;j++){
   const t=seg[j];if(t.cl!=null)continue;
   t.orgScale=Math.exp((d*g+(z.emotionDuration||0))*(t.vow?1:.55));
  }
 }
 const times=new Map();let cursor=seg[0].t0;
 for(const t of seg){
  times.set(t.t0,cursor);
  if(mode==='B'&&t.pause&&t.phrase<pl.phrases.length-1){
   t.orgScale=1+g*(t.d>.3?-.1:.12);
   pl.phrases[t.phrase].pause*=t.orgScale;
  }
  t.t0=cursor;t.d*=t.orgScale||1;cursor+=t.d;times.set(t.t1,cursor);t.t1=cursor;
 }
 const keys=Array.from(times.keys());
 function map(t){
  if(times.has(t))return times.get(t);
  let i=0,j=keys.length-1;
  if(t<=keys[0])return t;
  if(t>=keys[j])return cursor+t-keys[j];
  while(j>i+1){const m=(i+j)>>1;if(keys[m]<=t)i=m;else j=m}
  const u=keys[i],v=keys[j];return times.get(u)+(times.get(v)-times.get(u))*(t-u)/(v-u);
 }
 for(const ws of pl.words){
  ws.t0=map(ws.t0);ws.t1=map(ws.t1);
  for(const y of ws.sy)for(const k of ['t0','t1','v0','v1'])if(y[k]!=null)y[k]=map(y[k]);
 }
 for(const t of pl.tones){t.t0=map(t.t0);t.t1=map(t.t1);for(const q of t.pts)q[0]=map(q[0])}
 pl.dur=cursor+.12;
 // Control frames only. Two knots per vowel, cosine-like ease through neighbouring consonants.
 return (T,fr)=>{
  let last=0,f=1,v=1,pressure=0;
  function knot(t,h,db,pr){
   let end=Math.min(T.n,Math.round(t/fr)),F=2**(h/12),A=10**(db/20);
   for(let j=last;j<end;j++){
    let u=(j-last)/(end-last);u=u*u*(3-2*u);
    T.f0[j]*=f+(F-f)*u;
    const gain=v+(A-v)*u;T.AV[j]*=gain;if(S.whisper)T.AH[j]*=gain;
    if(mode==='D'&&!S.whisper){
     const delta=(pressure+(pr-pressure)*u)*opt.physics;
     T.OQ[j]=clip(T.OQ[j]-.024*delta,.22,.93);
     T.TL[j]=clip(T.TL[j]+.032*delta,0,1);
     T.CR[j]*=1-.28*g*opt.physics;
    }
   }
   last=end;f=F;v=A;pressure=pr;
  }
  for(const {y,p,l,e,s} of a){
   const d=y.v1-y.v0,pr=g*(s.acc?.8:s.w.fn?-.42:.14);
   knot(y.v0+d*.2,p-l*.5,e,pr);
   knot(y.v0+d*.8,p+l*.5,e,pr-.48*g);
   if(s.last)knot(y.t1+.025,0,0,0);
  }
  knot(pl.dur,0,0,0);
 };
}
return {rows,load,apply,infer,bytes:()=>bytes};
})();
