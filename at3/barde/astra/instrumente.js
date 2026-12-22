// KOPIE für den Barden (BD4), nicht hier ändern. Herkunft: Astra Stimmengenerator/gesang/instrumente.js, Commit 1e5d24d4 (G07). Lizenz: LICENSES/ und THIRD_PARTY_NOTICES.md daneben.
// G05 · Eigene Saiten und Fellmoden. Ausschließlich im Gesangsworker laden.
'use strict';
(()=>{
 const SR=32000,P=Partitur,omega=2*Math.PI/SR;
 const tracks=['Laute','Harfe','Rahmentrommel'];
 const hz=m=>440*2**((m-69)/12);
 function chord(name,shift){
  const m=/^([A-G])([#b]?)(m?)$/.exec(name);
  P.need(m,'Akkord „'+name+'“ prüfen. Beispiel: Dm C');
  let root=48+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]?-1:0)+shift;
  while(root<40)root+=12;
  while(root>59)root-=12;
  return [root,root+(m[3]?3:4),root+7,root+12];
 }
 function plan(s){
  const total=P.validate(s),events=[];
  const time=t=>1920+P.samples(t,s.bpm),beat=1920/s.unit;
  let base=0;
  for(const [line,l] of s.lines.entries())P.at(line,()=>{
   const span=P.ticks(l),names=String(l.chords??'').trim().split(/\s+/);
   P.need(names.length<=16,'Höchstens 16 Akkorde pro Zeile.');
   // Equal chord spans. Use the first pitched note as an open fifth for new lines.
   const fallback=l.events.find(P.voiced)?.midi??50;
   const root=40+((fallback+s.transpose+8)%12);
   names.forEach((name,k)=>{
    const notes=name?chord(name,s.transpose):[root,root+7,root+12,root+19];
    const from=base+span*k/names.length,to=base+span*(k+1)/names.length;
    const step=Math.max(beat,Math.ceil(480*s.bpm*.14/60));
    for(let i=0;from+i*step<to;i++){
     const tick=from+i*step,at=time(tick),end=time(to);
     const seed=(line+1)*10123+k*193+i*17,down=i%s.meter===0;
     function add(track,t,n,velocity){
      if(t<end)events.push({track,at:t,end,midi:notes[n],velocity,seed:seed+track*971+n*31,line,name});
     }
     add(0,at,down?0:[2,1,2,3][(i-1)%4],down?1:.64);
     if(down)add(0,at+320+seed%187,2,.56);
     add(1,at,[0,2,3,1][i%4],down?.76:.55);
     if(i%2===0)add(1,time(tick+step*.5),1,.41);
     if(down||i%s.meter===Math.floor(s.meter/2))add(2,at,0,down?1:.53);
    }
   });
   base+=span;
  });
  return {length:time(total)+3200,events};
 }
 // Damped second-order modes driven by bridge motion or a short contact pulse.
 function mode(out,at,n,f,tau,gain,drive){
  const r=Math.exp(-1/(SR*tau)),a=2*r*Math.cos(omega*f),b=r*r;
  let y=0,z=0;
  for(let i=0;i<n;i++){
   const x=a*y-b*z+(drive?drive[at+i]:i===0?Math.sin(omega*f):0);
   z=y;y=x;out[at+i]+=x*gain;
  }
 }
 function hit(out,e){
  const {at,end,track,velocity}=e,harp=track===1;
  let seed=e.seed;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const amp=velocity*(.91+.16*rand());
  if(track===2){
   const f=(velocity===1?101:144)*(1+.036*(rand()-.5));
   const n=Math.min(out.length-at,19200);
   for(const [ratio,tau,g] of [[1,.112,1],[1.593,.074,.44],[2.136,.056,.23],[2.296,.04,.16],[3.16,.027,.09]])
    mode(out,at,n,f*ratio,tau,amp*g);
   let noise=0;
   for(let i=0;i<Math.min(n,1200);i++){
    noise=.81*noise+rand()-.5;out[at+i]+=amp*noise*.29*(1-i/1200)**4;
   }
   return;
  }
  // Fractional Karplus–Strong loop. Symmetric loss filter has zero phase delay.
  const period=SR/hz(e.midi),d=Math.floor(period),frac=period-d;
  const ring=new Float32Array(d+2),pos=(harp?.24:.135)+rand()*.12;
  let mean=0;
  for(let i=0;i<d;i++){
   const u=i/period;
   mean+=ring[i]=Math.min(u/pos,(1-u)/(1-pos))-.5+.045*(rand()-.5);
  }
  for(let i=0;i<d;i++)ring[i]-=mean/d;
  const tau=(harp?.68:.32)*(.92+.16*rand()),decay=Math.exp(-period/(SR*tau));
  const loss=harp?.09:.18,release=harp?9500:3700;
  const n=Math.min(out.length-at,end-at+release,Math.ceil(5*tau*SR));
  let prev=ring[d-1],last=prev;
  for(let i=0,j=0;i<n;i++){
   const x=ring[j],next=ring[j+1===d?0:j+1];
   const filtered=x+loss*(prev+next-2*x);
   ring[j]=decay*(filtered+frac*(last-filtered));
   prev=x;last=filtered;if(++j===d)j=0;
   const fade=Math.min(1,i/85,(n-i-1)/Math.min(n,release));
   out[at+i]+=amp*x*fade;
  }
 }
 function render(p,track){
  const out=new Float32Array(p.length);
  for(const e of p.events)if(e.track===track)hit(out,e);
  if(track!==2){
   // Parallel soundboard modes with bounded state, no extra song-sized buffer.
   const modes=(track?[[179,.028],[325,.018],[516,.014]]:[[156,.026],[284,.02],[441,.012]])
    .map(([f,t])=>[2*Math.exp(-1/(SR*t))*Math.cos(omega*f),Math.exp(-2/(SR*t)),.000011*f,0,0]);
   for(let i=0;i<out.length;i++){
    const v=out[i];let y=v;
    for(let k=0;k<3;k++){
     const m=modes[k],z=m[0]*m[3]-m[1]*m[4]+v;
     y+=m[2]*(z-m[4]);m[4]=m[3];m[3]=z;
    }
    out[i]=y;
   }
  }
  let peak=0;
  for(let i=0;i<out.length;i++){
   out[i]*=Math.min(1,(out.length-1-i)/1600);
   peak=Math.max(peak,Math.abs(out[i]));
  }
  const scale=[.145,.122,.16][track]/Math.max(.15,peak);
  for(let i=0;i<out.length;i++)out[i]*=scale;
  return out;
 }
 globalThis.AstraBand={tracks,plan,render,hz,chord};
})();
