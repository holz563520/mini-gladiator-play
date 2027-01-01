// Wird ausschließlich vom Kellerband-Worker bei einem Register mit "satzklang" geladen.
// Eine Tabelle pro Spektrum und Oktavgrenze, keine Puffer in Spurlänge.
self.AstraSatzklang = function(SR){
 const cache=new Map(),N=4096,mask=N-1,tau=2*Math.PI;
 function tafel(p,f){
  const n=Math.min(p.spektrum.length,Math.floor(.46*SR/f)),key=p.spektrum.join(',')+'/'+n;
  if(cache.has(key))return cache.get(key);
  const a=new Float32Array(N);
  for(let k=1;k<=n;k++)for(let j=0;j<N;j++)a[j]+=p.spektrum[k-1]*Math.sin(tau*k*j/N+.13*k*(k-1));
  cache.set(key,a);return a;
 }
 return function({p,f,l,halt,ende,attack,g,a,rnd,mix,raum,platz,refl}){
  const w=tafel(p,f),d=N*f/SR,breite=(p.breite||0)*.000578,
   rate=tau*(4.4+rnd()*1.1)/SR,vib=(p.vib||0)*.000578,
   fall=Math.exp(-1/(SR*(p.fall||.055))),dec=p.tau?Math.exp(-1/(SR*p.tau)):1,
   start=.87+.26*rnd(),zug=p.zug||0,flug=p.flug||0,chor=p.gruppe||0,
   rau=p.rau||0,glanz=Math.min(1,.32+Math.abs(g)*2.25),off=1-Math.exp(-tau*p.filter/SR),
   trem=(p.trem||0)*tau/SR,drift=rnd()*tau;
  let ph=0,u=rnd()*N,v=rnd()*N,e=1,h=1,y=0,z=0,alt=0,dx=d,alpha=off,bogen=1;
  for(let i=0;i<l;i++){
   const t=i/l,ein=Math.min(1,i*attack*start),aus=Math.min(1,(l-i)/ende);
   if(!(i&31)){
    const sw=Math.sin(i*rate+drift)*Math.min(1,i/(.34*SR));
    dx=d*(1-zug*h+vib*sw+flug*(.5-t));
    bogen=(1+(p.wuchs||0)*(t-.5))*(trem?.74+.26*Math.cos(i*trem):1);
    alpha=off*Math.min(1,.13+glanz*(.65*ein+.31*h+.29*t));
   }
   ph+=dx;u+=dx*(1+breite);v+=dx*(1-breite*.83);
   let x=w[ph&mask];
   if(chor)x=(x+chor*(w[u&mask]+.91*w[v&mask]))/(1+.69*chor);
   if(p.modus)x+=p.modus*w[(ph*p.ratio)&mask];
   if(rau){const r=rnd()*2-1;x+=rau*(r-alt*.68)*(p.fell?1:.13+.87*h);alt=r}
   y+=alpha*(x-y);z+=alpha*(y-z);
   const j=i+a,s=z*g*ein*aus*aus*(3-2*aus)*bogen*e*platz(j);
   mix[j]+=s;raum[j]+=s*p.hall;if(refl)refl(j,s);
   e*=dec;h*=fall;
  }
 };
};
