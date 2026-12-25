// WAS DIE DATEI TUT: Klang zum Straßenrap der ganzen Bande „School of the Rusty Spoon“ (BARDE_FAHRPLAN.md, Crew-Rap): staubiger, schwerer Beat mit rund 90 Schlägen. self.AT3STIL.crew = {beat, sprich}. Nur im Hintergrundkern; rap.js lädt sie, wenn der Klang „crew“ dran ist (K.crew.stil).
// · beat: Kette auf Brett auf 2 und 4 (kommt SPAET ms nach dem Schlag, darum schleppt es), Kessel als Bassdrum, Löffel und Klingen als Rhythmus, zwei Takte Leier und Harfe als eiernde Schleife (einmal gerechnet, dann kopiert), Knistern und Staub.
// · Bass um 37 Hz, darüber eine verzerrte Schicht von 140 bis 1.100 Hz: die hört man auch auf dem Handylautsprecher.
// · Teile (lied.stueck.teile): intro (Ketten, Brummen, Schleife von fern), schnell (Tullius), schwer (Gluttonius), stopp (nur Staub und Stimme), refrain (alles), dormius ( Herzschlag, Harfe, kaum Schlagzeug), schluss.
// · sprich: gibt jedem seinen eigenen Stil und wickelt dafür die Stimme aus rap.js ein. fx je Zeile: legende (tief, eintönig, Gewölbe), solo (ganz nah). Refrain: gebrüllt, mit ein paar Kehlen mehr. P = der Lanista, ruft über den Hof.
// Weitere Lieder dieser Bande brauchen nur Text und Teile im Liederbuch. Alles selbst gerechnet, keine Aufnahmen. Gleicher Seed, gleicher Ton.
'use strict';
(()=>{
 const TAU=2*Math.PI,hz=m=>440*2**((m-69)/12),SPAET=17,PEGEL=.86;      // PEGEL: alles zusammen so laut wie die übrigen Raps
 // Muster in Sechzehnteln über zwei Takte: x = Schlag, o = leiser
 const KICK={schnell:'x..o......x..o..x.x.......x.....',schwer:'x.....x.x.......x.....x.x....x..',refrain:'x..x......x.....x.x....x..x.....',dormius:'x.o.............x.o.............'},
  LOEFFEL={schnell:'x.xxx.x.x.xxx.xox.xxx.x.x.x.xxxx',schwer:'x...x...x...x.o.x...x...x...x.oo',refrain:'x.x.x.xxx.x.x.x.x.x.x.xxx.x.xxxx',dormius:'......................o.......o.'},
  // [Schlag, Ton, Länge in Schlägen, Zielton]
  BASS=[[0,26,1.3],[1.75,26,.5],[2.5,29,1.2],[4,27,1.5],[5.75,27,.5],[6.5,32,1.2,27]],BASSLEISE=[[0,26,3],[4,27,3]],
  LEIER=[[0,62],[.75,65],[1.5,68],[2.25,67],[3,62],[4,63],[4.75,67],[5.5,68],[6.25,63],[7,61],[7.5,57]],HARFE=[[1.75,81],[2,80],[3.5,74],[5.25,79],[5.75,75],[7.25,73],[7.5,69]];

 function beat(S,B,seed){
  const {n,at,mix,spiel,kettenT,Z,SR}=B,{tief,hoch,zufall,saite,loeffel,topf,eisen,saege}=AstraWild.klang,ende=S.takte*4,sb=60/S.bpm,F=()=>new Float32Array(n),sub=F(),dreck=F(),tr=F(),mel=F(),luft=F();
  let nr=0;const sd=()=>((seed>>>0)+Math.imul(++nr,7919))>>>0,spaet=SPAET*SR/1000|0,sw=i=>i/4+(i%2?S.k.swing:0),teil=b=>{let t=S.teile[0];for(const x of S.teile)if(x[1]*4<=b+1e-6)t=x;return t;},
   merk=(w,a,v)=>spiel[w].push([a/SR,Math.min(1,v)]);
  // ---------- Schlagzeug ----------
  function kick(b,v){const a=at(b),m=Math.min(n-a,SR*.3|0),r=zufall(sd()),h=hoch(1100);let p=0;for(let i=0;i<m;i++){const t=i/SR,f=46+120*Math.exp(-t/.026)+420*Math.exp(-t/.004);p+=f/SR;tr[a+i]+=v*(1.05*Math.tanh(2.9*Math.sin(TAU*p))*Math.exp(-t/.11)+.55*h(r()*2-1)*Math.exp(-t/.005))*Math.min(1,i/12,(m-i)/600);}merk('G',a,v);}
  // Kette auf Brett: ein Knall mit Holz darunter, danach rasselt das Eisen nach
  function knall(b,v){const a=at(b)+spaet,m=Math.min(n-a,SR*.36|0),r=zufall(sd()),h=hoch(620),t1=tief(6200),t2=tief(6200);let p=0;for(let i=0;i<m;i++){const t=i/SR,e=Math.exp(-t/.007)+.62*Math.exp(-t/.06)+.16*Math.exp(-t/.16);p+=(182+95*Math.exp(-t/.011))/SR;tr[a+i]+=v*(1.55*Math.tanh(1.8*t2(t1(h(r()*2-1)))*e)+.75*Math.sin(TAU*p)*Math.exp(-t/.05))*Math.min(1,i/10,(m-i)/900);}
   eisen(tr,a,1.35*v,sd());kettenT.push([a,Math.min(1,v)]);}
  function tick(b,v){const a=at(b)+(spaet>>1),m=Math.min(n-a,SR*.09|0),r=zufall(sd()),h=hoch(3400),k=1+.03*(r()-.5);for(let i=0;i<m;i++){const t=i/SR;tr[a+i]+=v*(.55*h(r()*2-1)*Math.exp(-t/.012)+.2*Math.sin(TAU*2230*k*t)*Math.exp(-t/.02)+.13*Math.sin(TAU*3410*k*t)*Math.exp(-t/.014))*Math.min(1,i/8,(m-i)/200);}}
  // Klinge an Klinge: Schleifen, das hell ausklingt
  function klinge(b,l,v){const a=at(b),m=Math.min(n-a,SR*(l*sb+.5)|0),z=l*sb,r=zufall(sd()),h=hoch(1500),t1=tief(7000);for(let i=0;i<m;i++){const t=i/SR,u=Math.min(1,t/z),x=t<z?Math.sin(Math.PI*.5*u)**2:Math.exp(-(t-z)/.03);let y=.5*t1(h(r()*2-1))*x*(.75+.25*Math.sin(TAU*(140+260*u)*t));if(t>z*.8){const q=t-z*.8;for(const [f,g,d] of [[1743,.16,.2],[2617,.13,.15],[3989,.08,.1],[5210,.05,.07]])y+=g*Math.sin(TAU*f*q)*Math.exp(-q/d)*Math.min(1,q*400);}tr[a+i]+=v*y*Math.min(1,i/60,(m-i)/400);}merk('G',at(b+l),.5);}
  function rassel(b,l,v){const r=zufall(sd());for(let x=b;x<b+l;x+=.09+.16*r()){const g=v*(.35+.65*r());eisen(tr,at(x),g,sd());kettenT.push([at(x),Math.min(1,g*.6)]);}}
  // Bass: Sinus mit Grummeln; dreck = was der Handylautsprecher davon hört
  function bass(b,m,l,ziel,v){const a=at(b),e=Math.min(n,at(b+l))-a,f0=hz(m),f1=hz(ziel||m),b1=hoch(140),b2=hoch(140),c1=tief(1100),c2=tief(1700);let p=0;for(let i=0;i<e;i++){const t=i/SR,u=ziel?Math.max(0,Math.min(1,(t/sb-l*.45)/.4)):0,f=f0*(f1/f0)**(u*u*(3-2*u))*(1+1.1*Math.exp(-t/.018));p=(p+f/SR)%1;const w=Math.sin(TAU*p),h=v*Math.min(1,i/50,(e-i)/500)*Math.exp(-t/1.1);sub[a+i]+=h*Math.tanh(1.9*w)/.95;dreck[a+i]+=h*c2(c1(b2(b1(Math.tanh(6*(w+.42*Math.sin(2*TAU*p+.4)+.2*Math.sin(TAU*3*p)+.1))))));}merk('T',a,v);}
  // Ruf der Bande unter dem Refrain: „Hoh!“
  function ruf(b,v){const a=at(b),m=Math.min(n-a,SR*.28|0);for(const f0 of [92,104,123,139]){const r=zufall(sd()),b1=tief(760),b2=hoch(260),f1=f0*(1+.05*(r()-.5));let p=r();for(let i=0;i<m;i++){const t=i/SR,f=f1*(1.1-.8*t);p=(p+f/SR)%1;luft[a+i]+=v*.55*b1(b2(saege(p,f/SR)+.3*(r()*2-1)))*Math.min(1,t/.016,(m-i)/SR/.1)*Math.exp(-t/.15);}}}
  // ---------- Ablauf ----------
  rassel(.1,2.6,2.7);klinge(2.6,.9,.6);loeffel(tr,at(3.75),.8,sd());merk('G',at(3.75),.8);
  for(const b of [8,12,16]){kick(b,.55);loeffel(tr,at(b+2),.3,sd());merk('G',at(b+2),.4);}
  rassel(18.6,1.3,.7);
  // Ein tiefes Brummen unter der Legende
  {const a=at(2),e=at(20),t1=tief(260),t2=tief(420);let p=0,q=0;for(let i=a;i<e;i++){const t=(i-a)/SR;p=(p+hz(38)/SR)%1;q=(q+hz(45)*1.004/SR)%1;luft[i]+=.42*t2(t1(saege(p,.0023)+.55*saege(q,.0034)))*Math.min(1,t/2.5,(e-i)/900)*(.8+.2*Math.sin(TAU*.31*t));}}
  for(let i=80;i<ende*4;i++){
   const b=i/4,[t,t0]=teil(b),j=i%32,k=KICK[t];if(!k)continue;const rel=i-t0*16,rest=(S.teile.find(x=>x[1]>t0)||[0,S.takte])[1]*16-i;
   if(t==='dormius'&&rest<=4)continue;                                  // letzter Schlag vor dem zweiten Refrain: Stille
   const z=k[(rel)%32];if(z!=='.')kick(sw(i),(z==='o'?.55:1)*(t==='dormius'?.6:1));
   if(i%8===4)knall(b,t==='dormius'?.3:t==='refrain'?1.05:.95);
   const y=LOEFFEL[t][rel%32];if(y!=='.')tick(sw(i),(i%4===0?.62:.44)*(y==='o'?.5:1));
   if((t==='schnell'||t==='refrain')&&(j===7||j===27)){loeffel(tr,at(sw(i)),.42,sd());merk('G',at(sw(i)),.45);}
   if(t==='schwer'&&(j===6||j===22||j===29)){topf(tr,at(sw(i)),.34,sd());}
   if(t==='refrain'&&i%8===0&&!Z.some(q=>q.ab<b+.3&&q.ab+q.b.at(-1)+.2>b))ruf(b,.8);
   if(rel%64===62&&t!=='dormius')klinge(b,.5,.4);}
  // Einschlag am Anfang jedes lauten Teils
  for(const [t,t0] of S.teile)if(t==='schnell'||t==='refrain'||t==='schwer'){const b=t0*4,a=at(b),m=Math.min(n-a,SR*.9|0),r=zufall(sd());eisen(tr,a,2,sd());topf(tr,a,.5,sd());kick(b,.5);let l=0;for(let i=0;i<m;i++){const u=i/SR;l+=(.03+.4*Math.exp(-u/.04))*((r()*2-1)-l);tr[a+i]+=.7*l*Math.exp(-u/.22)*Math.min(1,(m-i)/900);}ruf(b,.6);kettenT.push([a,1]);}
  // Bass: folgt dem Teil, zwei Takte lang
  for(const [i,[t,t0]] of S.teile.entries()){const e=(S.teile[i+1]?.[1]??S.takte)*4,L=t==='dormius'?BASSLEISE:KICK[t]?BASS:[];for(let c=t0*4;c<e;c+=8)for(const [b,m,l,z] of L)if(c+b<e-(t==='dormius'?1:0))bass(c+b,m,Math.min(l,e-c-b),z,t==='refrain'?1:t==='dormius'?.75:.92);}
  // Der Löffel fällt, wenn der Lanista ruft, und am Ende auf den Boden
  {const st=S.teile.at(-1)[1]*4;eisen(tr,at(st),1.2,sd());topf(tr,at(st),.4,sd());merk('G',at(st),.8);let b=ende-1.75,d=.42;for(let i=0;i<6;i++){loeffel(tr,at(b),1.1*.72**i,sd());merk('G',at(b),.9*.8**i);b+=d;d*=.66;}rassel(ende-6.2,.5,.8);}
  // ---------- Schleife: Leier und Harfe, zwei Takte, eiernd wie auf einer schiefen Scheibe ----------
  const len=at(8)-at(0),aus2=SR*1.2|0,X={};for(const [w,L,v,tau,ton] of [['T',LEIER,.3,.5,-.22],['D',HARFE,.2,.75,.13]]){const y=new Float32Array(len*2+aus2+2000),r=zufall(sd());for(const c of [0,len])for(const [b,m] of L)saite(y,c+Math.round(b*sb*SR),SR*1.1|0,m+ton,v*(b%1?.78:1),tau,.22,sd());
   // Eiern: Lesekopf läuft mal schneller, mal langsamer. Aus der zweiten Runde gelesen, damit der Ausklang in den Anfang hineinreicht
   const z=new Float32Array(len),h=hoch(210),t1=tief(2700),t2=tief(3300);for(let i=0;i<len;i++){const u=i/len,p=len+i+SR*.0021*Math.sin(TAU*3*u)+SR*.0007*Math.sin(TAU*17*u),j=p|0,f=p-j;z[i]=y[j]*(1-f)+y[j+1]*f;}
   for(let k=0;k<2;k++)for(let i=0;i<len;i++){const q=t2(t1(h(Math.tanh(2.4*z[i]))));if(k)y[i]=q;}X[w]=y;}
  const laut={intro:{T:.42,D:0},schnell:{T:1,D:.55},schwer:{T:.32,D:.9},refrain:{T:1,D:1},dormius:{T:0,D:1}};
  for(let b=4;b<ende;b++){const t=teil(b)[0],g=laut[t];if(!g)continue;const naechst=teil(b+1)[0];if(t==='dormius'&&naechst!=='dormius')continue;
   for(const w of ['T','D'])if(g[w]){const a=at(b),e=Math.min(n,at(b+1)),von=at(0),x=X[w];for(let i=a;i<e;i++)mel[i]+=g[w]*x[(i-von)%len];for(const [s] of w==='T'?LEIER:HARFE)if(Math.floor(s)===b%8)merk(w,at(b+s%1),.8);}}
  {let g=0,alt=0;for(let i=0;i<n;i++){/* weiche Kanten, wo die Schleife ein- und aussetzt */const x=mel[i];g+=((x!==0?1:0)-g)*.004;alt+=(x-alt)*.55;mel[i]=alt;}}
  // ---------- Staub: Rauschen, Knistern, einzelne Kratzer ----------
  {const r=zufall(sd()),h=hoch(900),t1=tief(5200);let k=0,kn=0;for(let i=0;i<n;i++){if(r()<13/SR){k=(r()*2-1)*(r()<.12?1:.38);}const x=k;k*=.72;if(r()<.9/SR)kn=.5;kn*=.996;luft[i]+=(.02*t1(h(r()*2-1))+.3*x+.05*kn*(r()*2-1))*Math.min(1,i/2000,(n-i)/2000);}}
  // ---------- Mischen: Die Bassdrum drückt den Bass weg, unter den Worten treten Schleife und Höhen zurück ----------
  const hp=hoch(26),K=spiel.G.map(x=>Math.round(x[0]*SR)).sort((x,y)=>x-y);let j=0;
  for(let i=0;i<n;i++){while(j+1<K.length&&K[j+1]<=i)j++;const s=(i-K[j])/SR,g=s>=0&&s<.4?1-.5*Math.exp(-((s/.06)**2)):1,p=B.platz(i);mix[i]+=PEGEL*hp(.36*sub[i]*g+.92*dreck[i]*g*(.3+.7*p)+.62*tr[i]*(.6+.4*p)+1.25*mel[i]*p+.8*luft[i]);}
 }

 // ---------- Stimmen ----------
 const HALL=[[.031,.42],[.047,.36],[.071,.3],[.103,.25],[.149,.2],[.211,.15],[.293,.11],[.401,.07]];
 function hall(x,SR,v,dunkel){const m=SR*.9|0,y=new Float32Array(x.length+m),t=AstraWild.klang.tief(dunkel);y.set(x);for(let i=0;i<x.length;i++){const w=v*t(x[i]);for(const [d,g] of HALL)y[i+(d*SR|0)]+=w*g;}for(let i=0;i<y.length;i++)y[i]*=Math.min(1,(y.length-i)/2000);return y;}
 // Für eine Zeile eine andere Fassung derselben Stimme, danach ist die Besetzung wie vorher
 function anders(role,neu,f){const E=self.StimmeEN,alt=E.PRESETS[role];E.PRESETS[role]={...alt,...neu};try{return f();}finally{E.PRESETS[role]=alt;}}
 function sprich(roh,z,q,S,v,w){
  const SR=32000,fx=q.fx,ruf=z.teil==='chorus'||fx==='ruf',kopf=(o,sp,neu)=>{const T={...S,k:{...S.k,spread:sp}},f=()=>roh(z,q,T,{...v,ziel:v.ziel*o});return neu?anders(v.role,neu,f):f();},{tief,hoch}=AstraWild.klang;let a,x;
  if(ruf){                                                            // brüllen, dazu zwei Kehlen mehr, leicht verstimmt und zu spät
   a=kopf(w==='G'?1.05:1.14,1.3);const y=a.data;x=new Float32Array(y.length+2400);const h=hoch(500);
   for(let i=0;i<y.length;i++)x[i]=.62*Math.tanh(1.9*(y[i]+.6*h(y[i])));for(const [d,r,g] of [[640,1.014,.15],[1180,.988,.1]]){const t=tief(3000);for(let i=0;i<y.length;i++){const p=i*r,j=p|0;if(j+1>=y.length)break;x[i+d]+=g*t(Math.tanh(2.4*(y[j]+(p-j)*(y[j+1]-y[j]))));}}}
  else if(w==='G'&&fx==='legende'){a=kopf(.86,1);x=hall(a.data.map(u=>.9*u),SR,.26,2200);}
  else if(w==='G'){                                                   // tief und brutal: Rattern unter den Vokalen, übersteuert, die Mitten bleiben klar
   a=kopf(.9,1.25);const y=a.data,h=hoch(1300),e=tief(40);let p=0;x=new Float32Array(y.length);for(let i=0;i<y.length;i++){p+=(31+4*Math.sin(i/2900))/SR;const u=1-.2*(.5+.5*Math.sin(TAU*p));x[i]=.8*Math.tanh(1.5*y[i]*u+.9*h(y[i]));}}
  else if(w==='D'){                                                   // leise und langsam, ganz nah am Ohr: mehr Atem, kaum Melodie, kein Raum
   const E=self.StimmeEN.PRESETS[v.role];a=kopf(.79,.8,{breath:Math.min(.34,(E.breath||0)+.14),rough:.02,shake:0,lively:.7});const y=a.data,h=hoch(1900);x=new Float32Array(y.length);for(let i=0;i<y.length;i++)x[i]=(fx==='solo'?.86:.82)*(y[i]+.7*h(y[i]));}
  else if(w==='P'){a=kopf(1.12,1.7);const y=a.data.map(u=>0.82*Math.tanh(1.7*u));x=hall(y,SR,.42,2600);}
  else{a=kopf(1.04,1.7);x=a.data.map(u=>0.88*Math.tanh(1.25*u));}      // Tullius: schnell und eitel, viel Auf und Ab
  for(let i=0;i<x.length;i++)x[i]*=PEGEL;return{...a,data:x};}
 (self.AT3STIL=self.AT3STIL||{}).crew={band:beat,beat,sprich,BASS,KICK};      // band: so will es holeStil
})();
