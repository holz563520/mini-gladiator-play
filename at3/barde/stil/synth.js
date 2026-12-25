// WAS DIE DATEI TUT: Träumerische Synthesizer-Band für die ausgeschriebenen mehrstimmigen Lieder (Melodie „satz-synth-…“, BARDE_FAHRPLAN.md): breite Flächen, laufende Tonfolgen, pulsierender Bass, große Trommel mit abgeschnittenem Hall, singendes Solo, dazu ein knarrender Karren.
// Teil des Hintergrundkerns: satz.js lädt sie (und wild.js für Filter, Sägezahn, Becken und runde Bassdrum) erst, wenn ein Satz in satz.json „synth“ hat; alle anderen Lieder gehen ihren alten Weg. Nie im Hauptkern laden. Den Gesang rechnet satz.js.
// Felder unter synth, Zeiten in Zähleinheiten des Satzes, laut je Klang freiwillig:
//   flaeche {hell:[[Einheit, Hz], …]} · lauf {muster:[Akkordton 0–7, …] in Sechzehnteln, stark:[[Einheit, 0–1], …], hell:[…]} · bass {stark:[…], hell:[…]} · trommel {von, bis, wirbel:[Einheit, …]} · glas ["Einheit:MIDI", …]
//   laut [[Einheit, Stärke], …] = ganze Band · solo [[ab, "Ton:Länge …"], …] · karren {stark:[…]} · ende [von, bis] = hier blendet die Band aus, der Karren bleibt. Kurven gleiten zwischen den Punkten.
// Hände: T zupft den Bass und das Solo, G schlägt die Trommel, D die Tonfolge. Gleicher Seed, gleicher Ton. 32.000 Hz.
'use strict';
(self.AT3STIL=self.AT3STIL||{}).synth=(()=>{
 const {sin,exp,min,max,floor,PI,tanh,abs}=Math,TAU=2*PI;
 const kurve=P=>u=>{let i=0;while(i+1<P.length&&P[i+1][0]<=u)i++;const a=P[i],b=P[i+1];return !b||u<=a[0]?a[1]:a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);};
 const pegle=(x,ziel)=>{let p=0;for(let i=0;i<x.length;i++){const a=x[i]<0?-x[i]:x[i];if(a>p)p=a;}if(p>0){p=ziel/p;for(let i=0;i<x.length;i++)x[i]*=p;}return x;};
 function spiele(S,B,seed){
  const Y=S.synth,{n,at,mix,raum,spiel}=B,{saege,zufall,hz,bummW,hat,tief,hoch,filter}=self.AstraWild.klang,T=S.takt,ENDE=S.takte*T,z=zufall(Math.imul(seed,1597334677)+77);
  const akk=u=>{const a=S.akkorde[min(S.akkorde.length-1,floor(u/T+1e-6))].split('/');return AstraBand.chord(a[min(a.length-1,u%T>=T/2-1e-6?1:0)],0).map(m=>m%12);};
  const nahe=(pc,lo)=>lo+((pc-lo)%12+12)%12,band=new Float32Array(n),weit=new Float32Array(n);
  const dazu=(x,trocken,nass)=>{for(let i=0;i<n;i++){band[i]+=trocken*x[i];weit[i]+=nass*x[i];}};
  const schritt=SR*30/S.bpm*S.eh/240|0;                                   // Abtastwerte je Zähleinheit bei gleichmäßigem Tempo
  const echo=(x,d,g)=>{for(let i=d;i<n;i++)x[i]+=g*x[i-d];};
  // Kurve je 64 Werte einmal lesen; Einheit aus der Zeit (Tempo ist gleichmäßig)
  const einheit=i=>(i-at(0))/schritt;
  // Zwei weiche Tiefpässe hintereinander mit wandernder Grenze
  const klappe=(x,K)=>{let a=0,b=0,k=0;for(let i=0;i<n;i++){if(i%64===0)k=1-exp(-TAU*K(einheit(i))/SR);a+=k*(x[i]-a);b+=k*(a-b);x[i]=b;}return x;};

  // Flächen: je Akkord vier Töne, jeder dreimal leicht verstimmt, langsam an- und abschwellend; danach ein schwebender Chorus
  {const x=new Float32Array(n);
   for(let u=0;u<ENDE;){const A=akk(u);let e=u+T/2;while(e<ENDE&&akk(e).join()===A.join())e+=T/2;
    const p=max(0,at(u)-SR*.05|0),q=min(n,at(e)+SR*.55|0),an=SR*(u?.22:1.1),ab=SR*.75;
    const M=[[nahe(A[0],45),.75],[nahe(A[1],54),.8],[nahe(A[2],54),.8],[nahe(A[0],59),.7],[nahe(A[0]+2,62),.3]];
    for(const [m,v] of M)for(const c of [-.085,.01,.09]){const d=hz(m+c+.02*(z()-.5))/SR;let f=z();for(let i=p;i<q;i++){f+=d;if(f>=1)f-=1;x[i]+=v*saege(f,d)*min(1,(i-p)/an,(q-i)/ab);}}
    u=e;}
   klappe(x,kurve(Y.flaeche.hell));
   const D=1024,r=new Float32Array(D),y=new Float32Array(n);for(let i=0;i<n;i++){r[i&1023]=x[i];const l=(f,p)=>{const d=330+120*sin(TAU*f*i/SR+p),j=d|0,g=d-j;return r[(i-j)&1023]*(1-g)+r[(i-j-1)&1023]*g;};y[i]=.6*x[i]+.42*l(.31,0)+.42*l(.23,2.1);}
   pegle(y,.23*(Y.flaeche.laut??1));dazu(y,1,.55);}

  // Tonfolge in Sechzehnteln über zwei Oktaven, mit Echo auf der punktierten Achtel
  {const x=new Float32Array(n),V=kurve(Y.lauf.stark),H=kurve(Y.lauf.hell),M=Y.lauf.muster;
   for(let i=0;i<ENDE*2;i++){const u=i/2,v=V(u)*(i%4===0?1:i%2?.62:.8)*(.94+.12*z());if(v<.03)continue;
    const A=akk(u).map(c=>nahe(c,57)).sort((a,b)=>a-b),j=M[i%M.length],m=A[j%3]+12*floor(j/3),p=at(u),l=min(n-p,SR*.34|0),d=hz(m)/SR,h=H(u);let f=z(),g=z(),a=0,b=0,k=0;
    for(let t=0;t<l;t++){if(t%32===0)k=1-exp(-TAU*min(6000,h*(.35+exp(-t/(SR*.075))))/SR);f+=d;if(f>=1)f-=1;g+=d*.5015;if(g>=1)g-=1;a+=k*(.7*saege(f,d)+.4*(g<.5?1:-1)-a);b+=k*(a-b);x[p+t]+=v*b*min(1,t/70,(l-t)/900)*exp(-t/(SR*.15));}
    if(i%2===0)spiel.D.push([p/SR,min(1,v)]);}
   echo(x,schritt*1.5|0,.36);pegle(x,.17*(Y.lauf.laut??1));dazu(x,1,.6);}

  // Bass: pulsierende Achtel, runder Grundton mit warmen Obertönen (die hört auch ein Handylautsprecher)
  const kicks=[];
  {const x=new Float32Array(n),V=kurve(Y.bass.stark),H=kurve(Y.bass.hell);let f=0;
   for(let u=0;u<ENDE;u++){const v=V(u)*(u%2?.8:1);if(v<.03)continue;const m=nahe(akk(u)[0],33)+(u%8===7&&v>.6?12:0),p=at(u),l=min(n-p,schritt*.93|0),d=hz(m)/SR,h=H(u);let a=0,b=0;
    for(let t=0;t<l;t++){f+=d;if(f>=1)f-=1;const k=1-exp(-TAU*h/SR)*1,c=k*(.45+.55*exp(-t/(SR*.09)));a+=c*(saege(f,d)-a);b+=c*(a-b);x[p+t]+=v*(tanh(1.7*b)*.75+.5*sin(TAU*f))*min(1,t/90,(l-t)/500);}
    spiel.T.push([p/SR,min(1,v)]);}
   pegle(x,.21*(Y.bass.laut??1));dazu(x,1,.03);}

  // Große Trommel mit abgeschnittenem Hall auf zwei und vier, runde Bassdrum, leise Becken
  if(Y.trommel){const x=new Float32Array(n),becken=new Float32Array(n),Q=Y.trommel;let nr=0;const sd=()=>(seed+Math.imul(++nr,7919))>>>0;
   const gross=(p,v,f0,lang)=>{const l=min(n-p,SR*(lang+.06)|0),t1=tief(2600),t2=tief(3600),h=hoch(170),r=zufall(sd());let f=0;for(let t=0;t<l;t++){const s=t/SR;f+=f0*(1+.55*exp(-s/.03))/SR;const zu=s<lang?1:max(0,1-(s-lang)/.05);
     x[p+t]+=v*(.95*sin(TAU*f)*exp(-s/.13)+h(t2(t1(r()*2-1)))*(1.5*exp(-s/.045)+.95*exp(-s/.34))*zu)*min(1,t/30);}};
   for(let u=Q.von;u<Q.bis;u++){const p=at(u),i=u%T,wirbel=Q.wirbel?.includes(u);
    if(i===0||i===4||i===5&&floor(u/T)%2){bummW(x,p,i===5?.55:.95,sd());kicks.push(p);spiel.G.push([p/SR,.8]);}
    if(i===2||i===6){gross(p,.8,176,.3);spiel.G.push([p/SR,1]);}
    if(i%2)hat(becken,p,.13,.05,sd());
    if(wirbel)for(const [o,f] of [[0,150],[.5,128]]){gross(at(u+o),.6,f,.22);spiel.G.push([at(u+o)/SR,.8]);}}
   const p=at(Q.bis);gross(p,.8,96,.55);bummW(x,p,.9,sd());spiel.G.push([p/SR,1]);
   // Rauschen, das in den Refrain hineinzieht: kein Schlag, nur Luft
   {const a=at(Q.von-T),e=at(Q.von),r=zufall(sd()),f=filter(.6);for(let i=a;i<e;i++){const u=(i-a)/(e-a);becken[i]+=.1*u*u*f(r()*2-1,500+2600*u*u).b*min(1,(e-i)/500);}}
   const t1=tief(5200);for(let i=0;i<n;i++)becken[i]=t1(becken[i]);
   pegle(x,.36*(Q.laut??1));dazu(x,1,.34);dazu(becken,1.1,.25);}

  // Gläserne Einzeltöne in den Atempausen
  if(Y.glas){const x=new Float32Array(n);for(const g of Y.glas){const [u,m]=g.split(':').map(Number),p=at(u),d=TAU*hz(m)/SR,l=min(n-p,SR*2|0);for(let t=0;t<l;t++){const s=t/SR;x[p+t]+=(sin(d*t+1.1*exp(-s/.35)*sin(3.003*d*t))+.3*sin(1.003*d*t))*exp(-s/.55)*min(1,t/60,(l-t)/2000);}}
   echo(x,schritt*3|0,.3);pegle(x,.062);dazu(x,1,1.3);}

  // Solo: ein singender Ton, der von Note zu Note gleitet, mit spätem Vibrato
  if(Y.solo){const x=new Float32Array(n);
   for(const [ab,noten] of Y.solo){let u=ab,vor=0,f=0,g=.3,c=0,a=0,b=0;const N=noten.split(' ').map(q=>q.split(':').map(Number)),e0=at(ab+N.reduce((s,q)=>s+q[1],0)),p0=at(ab);
    for(const [m,len] of N){const p=at(u),e=at(u+len),vo=vor||m-2;spiel.T.push([p/SR,1]);
     for(let i=p;i<e;i++){const s=(i-p)/SR,ton=vo+(m-vo)*(1-exp(-s/.028)),vib=.2*sin(TAU*5.1*s)*min(1,max(0,(s-.28)/.45)),d=hz(ton+vib)/SR,d2=d*1.0045;f+=d;if(f>=1)f-=1;g+=d2;if(g>=1)g-=1;c+=d*.5;if(c>=1)c-=1;
      const k=1-exp(-TAU*(1500+900*exp(-s/.2)+250*vib*5)/SR);a+=k*(.5*saege(f,d)+.5*saege(g,d2)+.22*sin(TAU*c)-a);b+=k*(a-b);x[i]+=b*(.82+.25*exp(-s/.12))*min(1,(i-p0)/600,(e0-i)/5000);}
     vor=m;u+=len;}}
   echo(x,schritt*3|0,.27);pegle(x,.25*(Y.sololaut??1));dazu(x,1,.75);}

  // Band zusammen: die Bassdrum drückt sie sanft weg, am Ende blendet sie aus
  {const [von,bis]=Y.ende.map(at),L=kurve(Y.laut||[[0,1]]);let j=-1,l=1;for(let i=0;i<n;i++){while(j+1<kicks.length&&kicks[j+1]<=i)j++;if(i%64===0)l=L(einheit(i));const s=j<0?9:(i-kicks[j])/SR,g=l*(s<.4?1-.16*exp(-((s/.11)**2)):1)*(i<von?1:i>=bis?0:(.5+.5*Math.cos(PI*(i-von)/(bis-von)))**1.3);mix[i]+=g*band[i];raum[i]+=g*weit[i];}}

  // Karren: Holz reibt in der Achse (ruckender Ton zwischen Brettern), Räder rumpeln. Bleibt als Letztes übrig
  if(Y.karren){const x=new Float32Array(n),rumpeln=new Float32Array(n),V=kurve(Y.karren.stark),r=zufall(seed+4711);
   const knarr=(p,lang,f0,f1,v)=>{const l=min(n-p,SR*lang|0),F=[[640,.09],[1130,.07],[1890,.08]].map(([f,q])=>[f*(.96+.08*r()),filter(q)]);let f=0,st=0,w=1;for(let t=0;t<l;t++){const u=t/l,d=(f0+(f1-f0)*sin(PI*u*.8))/SR;f+=d*w;st*=.86;if(f>=1){f-=1;st=.7+.6*r();w=.82+.36*r();}const y=st*.5+.04*(r()-.5);let s=0;F.forEach(([m,q],i)=>{s+=[1,.7,.35][i]*q(y,m).b;});x[p+t]+=v*s*Math.sin(PI*min(1,u*1.04))**.7;}};
   const klopf=(p,v)=>{for(const [f,tau,g] of [[118,.05,1],[214,.03,.5],[390,.016,.3]])schwinge(x,p,f*(.95+.1*r()),tau,v*g);};
   for(let p=at(0)-SR*.02|0,k=0;p<n-SR*.75;k++){const v=.8+.3*r();knarr(p,.5+.12*r(),66+14*r(),158+34*r(),v);knarr(p+SR*(.66+.05*r())|0,.27+.06*r(),96+12*r(),70,.55*v);if(p+SR<n){klopf(p+SR*(.58+.04*r())|0,.5);klopf(p+SR*(1.02+.05*r())|0,.32);}p+=SR*(1.22+.1*r())|0;}
   {let a=0,b=0;for(let i=0;i<n;i++){a+=.03*(r()-.5-a);b+=.004*(a-b);rumpeln[i]=(a-b)*(.75+.25*sin(TAU*.8*i/SR));}}
   pegle(x,.34);pegle(rumpeln,.05);for(let i=0;i<n;i++){const v=V(einheit(i))*(Y.karren.laut??1),y=v*(x[i]+rumpeln[i]);mix[i]+=y;raum[i]+=.12*y;}}
 }
 return{spiele};
})();
