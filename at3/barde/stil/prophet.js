// WAS DIE DATEI TUT: Klang zum Straßenrap „The Turnip Prophet“ (BD27, BARDE_FAHRPLAN.md): düsterer, karger, verzerrter Beat mit sehr tiefem, gleitendem Bass. self.AT3STIL.prophet = {beat}. Nur im Hintergrundkern; rap.js lädt sie, wenn der Klang „prophet“ dran ist (K.prophet.stil).
// Gefühlt 70 Schläge, gezählt wird in 140: Kettenklatschen auf dem dritten Schlag, Löffel-Hi-Hats doppelt so schnell mit Wirbeln.
// · Bass: Sinus um 41 Hz mit langem Ausklang, gleitet; darüber eine verzerrte Schicht von 130 bis 1.000 Hz, damit man ihn auch auf dem Handylautsprecher hört, der unter 200 Hz nichts abgibt.
// · q.drop = [[Schlag, Stille davor in Schlägen, Stärke], …]: davor verstummt die ganze Band (nur die Stimme bleibt), dann knallt es. Dieselbe Liste führt das Hüpfen in ludus/barde-prophet.js.
// · q.laute = [[Schlag, Laut, Schläge], …]: Wasser, Blubb, Zug, Riss, Klimper, Glocke, Schnarch, Gähn. Chor und Rufe aus eigenen Formanten. Alles selbst gerechnet, keine Aufnahmen. Gleicher Seed, gleicher Ton.
'use strict';
(()=>{
 const TAU=2*Math.PI,hz=m=>440*2**((m-69)/12);
 // Vier Takte Bass: [Schlag, Ton, Länge, Zielton, ab wann er gleitet]
 const BASS=[[0,28,1.4],[1.5,28,1.9],[3.5,31,.5],[4,29,1.4],[5.5,29,1.2,28,.5],[7,28,.9],[8,28,1.4],[9.5,28,1.9,35,1.1],[11.5,33,.5],[12,29,1.4],[13.5,29,1.7,26,.8]],
  KICK=[0,1.5,3.5,4,5.5,7.25,8,9.5,11.5,12,13.5,15.25],
  LAUTE=[[0,40],[1,40],[1.5,41],[3,40],[4,41],[5,41],[5.5,46],[7,45],[8,40],[9,40],[9.5,41],[11,43],[12,41],[13,40],[13.5,38],[15,41]],
  HARFE=[[2.5,76],[6,77],[6.5,76],[10.5,82],[11,81],[14,77],[14.5,76],[15.5,71]];
 function beat(S,B,seed){
  const {n,at,mix,spiel,kettenT,Z,SR}=B,{q}=S,{tief,hoch,zufall,saege,saite,loeffel,topf,eisen,schnarch,dum}=AstraWild.klang,ende=S.takte*4,sb=60/S.bpm,F=()=>new Float32Array(n);
  const sub=F(),dreck=F(),tr=F(),hut=F(),chor=F(),mel=F(),fx=F();let nr=0;const sd=()=>((seed>>>0)+Math.imul(++nr,7919))>>>0,rein=(b,v)=>[at(b)/SR,v];
  const drops=q.drop||[],teil=b=>{let t=S.teile[0];for(const x of S.teile)if(x[1]*4<=b)t=x;return t;},still=b=>drops.some(d=>b>=d[0]-d[1]-1e-6&&b<d[0]-1e-6),istDrop=b=>drops.find(d=>Math.abs(d[0]-b)<.01),
   nachDrop=(b,w)=>drops.some(d=>b>d[0]+.01&&b<d[0]+w-.01),darf=(b,x)=>{const l=teil(b)[2];return!l||l.split(' ').includes(x);},nur=t=>t==='stopp'||t==='schluss';

  // ---------- Bass ----------
  function bass(b,m,l,ziel,ab,v,sturz){
   const a=at(b),e=Math.min(n,at(b+l))-a,f0=hz(m),f1=hz(ziel||m),gl=(ab||0)*sb,b1=hoch(135),b2=hoch(135),c1=tief(1000),c2=tief(1700);let p=0;
   for(let i=0;i<e;i++){const t=i/SR;let f=f0;if(ziel){const u=Math.max(0,Math.min(1,(t-gl)/.16));f=f0*(f1/f0)**(u*u*(3-2*u));}f*=1+(sturz?2.6:1.5)*Math.exp(-t/(sturz?.045:.02));
    p=(p+f/SR)%1;const w=Math.sin(TAU*p),h=v*Math.min(1,i/40,(e-i)/420)*Math.exp(-t/(sturz?1.5:.95));
    sub[a+i]+=h*Math.tanh(1.8*w)/.95;
    dreck[a+i]+=h*c2(c1(b2(b1(Math.tanh(7*(w+.4*Math.sin(2*TAU*p+.5)+.16*Math.sin(TAU*3*p)+.12))))));}
   spiel.T.push(rein(b,Math.min(1,v)));}
  // ---------- Bassdrum: kurz, hart, mit Klick ----------
  function kick(b,v){const a=at(b),m=Math.min(n-a,SR*.24|0),r=zufall(sd()),h=hoch(1400);let p=0;for(let i=0;i<m;i++){const t=i/SR,f=50+165*Math.exp(-t/.022)+500*Math.exp(-t/.004);p+=f/SR;tr[a+i]+=v*(1.02*Math.tanh(2.6*Math.sin(TAU*p))*Math.exp(-t/.085)+.5*h(r()*2-1)*Math.exp(-t/.0045))*Math.min(1,i/12,(m-i)/500);}spiel.G.push(rein(b,Math.min(1,v)));}
  // ---------- Kette auf Brett: das Klatschen ----------
  function klatsch(b,v){const a=at(b),m=Math.min(n-a,SR*.42|0),r=zufall(sd()),h=hoch(700),t1=tief(4200),t2=tief(5200);for(let i=0;i<m;i++){const t=i/SR;let e=0;for(const o of [0,.009,.019,.027])if(t>=o)e+=Math.exp(-(t-o)/(o===.027?.075:.0045));tr[a+i]+=v*1.25*Math.tanh(1.5*t2(t1(h(r()*2-1)))*e)*Math.min(1,i/14,(m-i)/900);}
   eisen(tr,a,1.15*v,sd());kettenT.push([a,Math.min(1,v)]);}
  function tick(b,v,offen){const a=at(b),m=Math.min(n-a,SR*(offen?.22:.07)|0),r=zufall(sd()),h=hoch(5200),h2=hoch(3600);for(let i=0;i<m;i++)hut[a+i]+=v*h2(h(r()*2-1))*Math.exp(-i/SR/(offen?.07:.014))*Math.min(1,i/8,(m-i)/150);}
  // ---------- Mönche ----------
  const FORM=[[420,80,1],[760,100,.55],[2450,180,.06]],WELLE=new Map(),welle=m=>{if(WELLE.has(m))return WELLE.get(m);const N=2048,w=new Float32Array(N+1),f=hz(m);let x=0;for(let h=1;h*f<3600;h++){let g=.05;for(const [c,b,a] of FORM)g+=a/(1+((h*f-c)/b)**2);g*=h**-.6;for(let i=0;i<=N;i++)w[i]+=g*Math.sin(TAU*h*i/N+h*h*.7);}for(const y of w)x=Math.max(x,Math.abs(y));for(let i=0;i<=N;i++)w[i]/=x;WELLE.set(m,w);return w;};
  const rc=zufall(sd());function moench(b,l,m,v){const w=welle(m),a=at(b),z=Math.min(n,at(b+l)+SR*.3|0);for(let k=0;k<3;k++){const c=(k-1)*9+4*(rc()-.5),d=2048*hz(m)*2**(c/1200)/SR,von=a+(SR*.05*rc()|0),r=TAU*(4.1+rc())/SR;let p=2048*rc(),vb=1;for(let i=von;i<z;i++){const j=i-von;if(!(j&31))vb=1+.004*Math.min(1,j/SR/.7)*Math.sin(r*j);p+=d*vb;while(p>=2048)p-=2048;const q0=p|0;chor[i]+=v*(w[q0]+(p-q0)*(w[q0+1]-w[q0]))*Math.min(1,j/(SR*.09),(z-i)/(SR*.3));}}}
  // Ruf der Meute: „Huh!“, kurz und aus vielen Kehlen
  function ruf(b,v){const a=at(b),m=Math.min(n-a,SR*.3|0);for(const f0 of [98,117,131,147,166]){const r=zufall(sd()),b1=AstraWild.klang.tief(900),b2=hoch(320),b3=tief(2400),fv=f0*(1+.05*(r()-.5));let p=r();for(let i=0;i<m;i++){const t=i/SR,f=fv*(1.12-.45*t/.3);p=(p+f/SR)%1;const y=saege(p,f/SR)+.35*(r()*2-1);chor[a+i]+=v*.5*(b1(b2(y))+.3*b3(y))*Math.min(1,t/.018,(m-i)/SR/.12)*Math.exp(-t/.16);}}}

  // ---------- Ablauf ----------
  for(let c=0;c<ende;c+=16){
   for(const b0 of KICK){const b=c+b0;if(b>=ende||nur(teil(b)[0])||!darf(b,'bumm')||still(b)||istDrop(b)||nachDrop(b,1.4))continue;kick(b,b0%4?.8:.95);}
   for(const [b0,m,l,z,ab] of BASS){const b=c+b0;if(b>=ende||nur(teil(b)[0])||!darf(b,'bass')||still(b)||istDrop(b)||nachDrop(b,3.4))continue;bass(b,m,l,z,ab,teil(b)[0]==='refrain'?.95:.85);}
   for(const [L,w,v] of [[LAUTE,'T',.2],[HARFE,'D',.12]])for(const [b0,m] of L){const b=c+b0;if(b>=ende||nur(teil(b)[0])||!darf(b,w)||still(b))continue;const a=at(b),l=Math.min(n-a,SR*(w==='T'?.55:1.1)|0);saite(mel,a,l,m,v*(b0%4?.8:1),w==='T'?.75:.9,.12,sd());spiel[w].push(rein(b,b0%2?.6:.9));}
  }
  for(let i=0;i<ende*4;i++){const b=i/4,t=teil(b)[0];if(nur(t)||still(b))continue;
   if(i%16===8&&darf(b,'klapp'))klatsch(b,t==='refrain'?1:.88);if(i%64===61&&darf(b,'klapp'))klatsch(b,.4);
   if(!darf(b,'hut')||nachDrop(b,1))continue;if(i%2===0)tick(b,i%4===0?.34:.24,i%32===12);
   if(i%32===26||i%64===46)for(let j=1;j<6;j++)tick(b+j/6,.13+.03*j);if(i%64===20)for(let j=1;j<8;j++)tick(b+j/8,.3-.024*j);if(i%32===14)tick(b+.25,.2);}
  for(let t=0;t<S.takte;t+=2){const b=t*4,[x]=teil(b);if(!darf(b,'chor'))continue;const v=x==='refrain'?1:x==='intro'?1.05:.62,u=t%4?1:0,l=Math.min(8,ende-b);for(const [m,g] of [[40,1],[47,.6],[52,x==='refrain'||x==='intro'?.5:.22]])moench(b,l,m+u,.2*v*g);}
  S.teile.forEach(([t,t0],i)=>{const a=t0*4,e=(S.teile[i+1]?.[1]??S.takte)*4;if(t==='refrain')for(let b=a+2;b<e;b+=2)if(!still(b)&&!Z.some(z=>z.ab<b+.5&&z.ab+z.ende>b))ruf(b,.6);});
  // Einschläge: Rasseln, das hochzieht, Stille, dann alles auf einmal
  for(const [b,vor,v=1] of drops){const a=at(b),z=at(b-vor),w=Math.min(z,SR*sb*1.6|0),r=zufall(sd()),h=hoch(900),m=Math.min(n-a,SR*1.3|0),r2=zufall(sd());
   if(!nur(teil(b-vor-.5)[0]))for(let i=0;i<w;i++){const u=i/w;fx[z-w+i]+=.2*v*u*u*h(r()*2-1)*(.4+.6*(Math.sin(TAU*(9+26*u*u)*i/SR)>0?1:0))*Math.min(1,(w-i)/60);}
   kick(b,1.12*v);bass(b,28,3.5,b%32===8?35:0,1.6,1.05*v,true);klatsch(b,.75*v);topf(tr,a,.55*v,sd());ruf(b,.75*v);let l=0;for(let i=0;i<m;i++){const t=i/SR;l+=(.02+.4*Math.exp(-t/.05))*((r2()*2-1)-l);fx[a+i]+=.75*v*l*Math.exp(-t/.33)*Math.min(1,(m-i)/900);}}
  for(const [b,art,l=1] of q.laute||[]){const a=at(b),m=Math.min(n-a,SR*sb*l|0),r=zufall(sd());
   if(art==='schnarch')schnarch(fx,a,m,1.5);
   else if(art==='wasser'){const h=hoch(500),t1=tief(3200);for(let i=0;i<m;i++){const u=i/m;fx[a+i]+=.55*t1(h(r()*2-1))*(.5+.5*Math.sin(TAU*(11+5*Math.sin(TAU*3*i/SR))*i/SR))*Math.sin(Math.PI*Math.min(1,u*1.02))**.7;}}
   else if(art==='blubb'){for(let k=0;k*.11<m/SR;k++){const s=a+(SR*(.11*k+.04*r())|0),f=170+220*r(),w=SR*.09|0;let p=0;for(let i=0;i<w&&s+i<n;i++){p+=f*(1+1.1*i/w)/SR;fx[s+i]+=.3*Math.sin(TAU*p)*Math.sin(Math.PI*i/w);}}}
   else if(art==='zug'){let p=0;const c=tief(1500),h=hoch(250);for(let i=0;i<m;i++){const u=i/m;p=(p+(46+70*u*u)/SR)%1;fx[a+i]+=.6*u*c(h(saege(p,.003)))*(.6+.4*(r()));}for(let k=0;k<5*l;k++)eisen(fx,at(b+k/5*l/l),.35+.08*k,sd());}
   else if(art==='riss'){eisen(fx,a,2,sd());topf(fx,a,.4,sd());for(const f of [1870,2790,4130,5210]){for(let i=0;i<SR*.5&&a+i<n;i++)fx[a+i]+=.13*Math.sin(TAU*f*i/SR)*Math.exp(-i/SR/.09);}}
   else if(art==='klimper')for(let k=0;k<9;k++){const s=a+(SR*(.055*k+.035*r())|0),f=2100+2600*r();for(let i=0;i<SR*.16&&s+i<n;i++)fx[s+i]+=.12*(Math.sin(TAU*f*i/SR)+.5*Math.sin(TAU*f*2.76*i/SR))*Math.exp(-i/SR/.035)*Math.min(1,i/12);}
   else if(art==='glocke')for(const [k,g,t0] of [[1,.5,.9],[2.01,.35,.6],[2.74,.3,.45],[4.1,.16,.25],[5.4,.1,.16]])for(let i=0;i<SR*1.8&&a+i<n;i++)fx[a+i]+=.34*g*Math.sin(TAU*392*k*i/SR)*Math.exp(-i/SR/t0)*Math.min(1,i/20);
   else if(art==='gaehn'){let p=0;const c=tief(900),d=tief(1500),h=hoch(200);for(let i=0;i<m;i++){const u=i/m,f=95+75*Math.sin(Math.PI*Math.min(1,u*1.15))-30*u;p=(p+f/SR)%1;const y=saege(p,f/SR)+.5*(r()*2-1);fx[a+i]+=.55*(1.4*c(h(y))+.5*d(y))*Math.sin(Math.PI*u)**.7;}}}

  // ---------- Mischen ---------- Die Band schweigt vor jedem Einschlag; unter den Worten treten Mitten und Höhen zurück, der Sub kaum
  const f=tief(3000),hp=hoch(27),tor=new Float32Array(n).fill(1),RAND=SR*.012|0;for(const [b,vor] of drops){const z=at(b),v=at(b-vor);for(let i=Math.max(0,v-RAND);i<z;i++)tor[i]=Math.min(tor[i],i<v?(v-i)/RAND:0);}
  let j=0;const K=spiel.G.map(x=>Math.round(x[0]*SR)).sort((x,y)=>x-y);
  for(let i=0;i<n;i++){while(j+1<K.length&&K[j+1]<=i)j++;const s=(i-K[j])/SR,g=s>=0&&s<.4?1-.55*Math.exp(-((s/.05)**2)):1,p=B.platz(i),w=tor[i];
   mix[i]+=w*hp(.54*sub[i]*g*(.76+.24*p)+.8*dreck[i]*g*(.15+.85*p)+.5*tr[i]*(.5+.5*p)+.55*hut[i]*p+.74*p*p*p*chor[i]+.75*p*p*f(Math.tanh(2.2*mel[i])))+.5*(tor[i]?fx[i]:0);}
 }
 (self.AT3STIL=self.AT3STIL||{}).prophet={band:beat,beat,BASS,KICK};      // band: so will es holeStil
})();
