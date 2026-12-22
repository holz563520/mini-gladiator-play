// KOPIE für den Barden (BD4), nicht hier ändern. Herkunft: Astra Stimmengenerator/gesang/ausdruck.js, Commit 1e5d24d4 (G07). Lizenz: LICENSES/ und THIRD_PARTY_NOTICES.md daneben.
// G04 · frame controls only. All times in seconds except sample boundaries.
'use strict';
(()=>{
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const defaults={link:true,soft:true,slide:true,vibrato:true,air:true,short:false,late:true};
 function release(f,last,next,available,more){
  const d=Math.min(last.t1-last.t0,available/32000);
  if(f.air&&!next&&more&&d>.38)return Math.round(32000*Math.min(.16,d*.19));
  if(f.short&&next?.hz&&d>.14)return Math.round(32000*Math.min(.066,d*.13));
  return 0;
 }
 // Re-time the original tract trajectory in place, backwards so no source is overwritten.
 function vowels(T,segs){
  for(const s of segs)if(s.vow&&s.Q.k==='d'&&s.d>.12){
   const a=Math.ceil(1000*s.t0),n=Math.floor(1000*s.t1)-a;
   const hold=Math.min(.76,Math.max(.56,1-.16/s.d));
   for(const v of [T.F1,T.F2,T.F3]){
    for(let i=n-1;i>0;i--){
     const u=i/n;
     if(u<=.24)break;
     const x=a+n*(u<hold?.24+.06*(u-.24)/(hold-.24):
      u<.91?.30+.55*(u-hold)/(.91-hold):.85+.15*(u-.91)/.09);
     const k=Math.floor(x);
     v[a+i]=v[k]+(v[k+1]-v[k])*(x-k);
    }
   }
  }
 }
 function bend(q,t){
  if(!q.depth)return 0;
  const x=t-q.v0-.32;
  return q.depth*ease(x/.28)*ease((q.v1-t)/.14)*Math.sin(2*Math.PI*x*q.rate+(q.phase||0));
 }
 function pitch(q,t){
  let hz=q.hz||150;
  if(q.into&&t<q.into.end)hz=q.into.from*(hz/q.into.from)**ease((t-q.into.start)/q.into.span);
  if(q.out&&t>q.out.start)hz*= (q.out.to/hz)**ease((t-q.out.start)/q.out.span);
  return hz*2**(bend(q,t)/1200);
 }
 function shape(T,rows,segs,f,voice){
  if(f.late)vowels(T,segs);
  for(const [j,q] of rows.entries()){
   if(!q.hz)continue;
   const b=rows[j+1],d=q.v1-q.v0;
   if(f.vibrato&&d>=.67){
    q.depth=Math.min(19,10+(d-.67)*12);
    if(f.person)q.depth*=.74+.26*f.person.rand();
    q.rate=4.75+Math.min(.6,voice.pitch/400)+.08*(j%3);
   }
   if(b?.hz&&!q.gap&&b.hz!==q.hz){
    const steps=Math.abs(12*Math.log2(b.hz/q.hz));
    const span=Math.min(.65*(q.t1-q.t0),.65*(b.t1-b.t0),
     f.slide?(b.kind==='tie'?.136:steps>6?.046:.064+.009*steps):.008);
    const start=q.t1-span*(f.slide?.39:.5);
    q.out=b.into={start,end:start+span,span,from:q.hz,to:b.hz};
   }
  }
  let j=0;
  for(let i=0;i<T.n;i++){
   const t=i*.001;
   while(j+1<rows.length&&t>=rows[j].t1)j++;
   const q=rows[j],prev=rows[j-1],next=rows[j+1];
   T.f0[i]=T.clockF0[i]=pitch(q,t);
   T.TR[i]=0;
   if(!q.hz)continue;
   if(f.person){
    T.f0[i]=T.clockF0[i]*=2**(q.cents/1200);
    T.AV[i]*=q.weight;
    T.AF[i]*=1.02-.04*f.person.i;
    if(!next?.hz)T.AV[i]*=1-.18*ease(1-(q.v1-t)/(.04+.012*f.person.i));
   }
   const linked=f.link&&prev?.hz&&!prev.gap;
   if(f.soft&&q.kind!=='tie'&&t>=q.v0&&t<q.v0+.07){
    const start=1-ease((t-q.v0)/Math.min(f.person?.042+.009*f.person.i:.07,(q.v1-q.v0)*.35));
    T.AV[i]*=1-(linked?.18:.53)*start;
    T.OQ[i]+=.036*start;
   }
   if(f.link){
    // Sustain through voiced boundaries only. Never fill a stop or rest.
    const u=(t-q.v0)/(q.v1-q.v0);
    if(u>0&&u<1)T.AV[i]*=1+.075*Math.sin(Math.PI*u)*(1.3-u);
    if(next?.hz&&!q.gap&&t>q.t1-.05)T.AV[i]*=1+.09*ease(1-(q.t1-t)/.05);
    if(linked&&t<q.t0+.05)T.AV[i]*=1+.09*ease(1-(t-q.t0)/.05);
    T.AF[i]*=.91;T.B3[i]*=1.09;T.B2[i]*=1.045;
   }
   if(q.gap||!next?.hz)T.AV[i]*=1-.32*ease(1-(q.v1-t)/.075);
  }
 }
 function gaps(data,rows,noise){
  for(const q of rows)if(q.gap){
   const a=q.end-q.gap;
   for(let i=0;i<160;i++)data[a-1-i]*=ease(i/160);
   data.fill(0,a,q.end);
   if(q!==rows.at(-1))continue;
   let low=0,slow=0;
   for(let i=0;i<q.gap;i++){
    low+=.31*(noise()*2-1-low);slow+=.09*(low-slow);
    const u=i/q.gap;
    data[a+i]=.043*(low-slow)*ease(u/.32)*ease((1-u)/.68);
   }
  }
 }
 globalThis.AstraAusdruck={defaults,release,shape,gaps,pitch,bend};
})();
