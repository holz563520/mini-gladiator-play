// WAS DIE DATEI TUT: Die lauten Lieder der Skeleton Crew, Techno (zwei Fassungen: hart, albern), Rock, Punk, Heavy Metal und Death Metal. Teil des Hintergrundkerns: gesang-worker.js lädt diese Datei
// und wild.json erst, wenn ein Lied mit der Melodie „wild-…“ kommt; alle anderen Lieder gehen ihren alten Weg. Nie im Hauptkern laden.
// Techno: Kessel = harte Bassdrum, Kette und Löffel = Hi-Hat, Laute = pumpender Bass, Harfe = schnelle Tonfolge, Dormius schnarcht die Pause vor dem Drop.
// Rock: Laute verzerrt mit Quintakkorden und Solo, Harfe = Bass, Kessel und Kette = Schlagzeug. Es spielen immer alle drei, auch wenn einer nicht singt.
// Punk: Laute schrammelt drei Akkorde, Harfe = polternder Bass, Kessel = Schlagzeug, dazu Klatschen; aus = Schlag, auf dem alle aufhören (nur einer nicht).
// Heavy Metal (Melodie „wild-metal“): metal(). Zwei Gitarren im Galopp mit eigenem, warmem Verstärker, Doppelschläge, Eisen auf der Zwei und Vier, zweistimmiges Solo (solo und solo2). Weitere Metal-Lieder: Noten in wild.json, fertig.
// Metal mit Hund (Melodie „wild-metal-hound“, "hund":1): dieselbe Band, dazu Pudding aus stil/hound.js nach dem Plan in stil/hound-takt.js: Schritte statt Trommel, Hecheln statt Hi-Hat, Knurren unter dem Bass, Bellen statt Eisen auf der Zwei und Vier, Lefzen statt Wirbel, Jaulen statt zweiter Sologitarre. Eigene Teile suppe und ruhe, fx weint (Gluttonius schluchzt) und fluester.
// Death Metal (Melodie „wild-death“): death() spielt, rachen() macht aus Gluttonius einen Growl oder lässt ihn höflich sprechen, halle() gibt Dormius einen Kirchenhall. fx je Zeile: growl, rede, hall, schrei, dazu laut = Lautstärke der Zeile. Hörprobe: tools/bd-wild.cjs.
// Techno über echte Kämpfe (BD16, Melodie „wild-sieg“, „wild-gross“, „wild-niederlage“, „wild-alltag“, „wild-langeweile“): Lieder mit stueck aus kampftechno.js, Ablauf und Länge beweglich, Klang in kampf(). Flöte und Drehleier aus stil/spielleute.js.
// Benutzt aus dem Kern: schwinge, holeStil, SR, VOR, BLENDE, WER, werVon, singbar, zerlege, lagen, deckel, luft, weg, kesselschlag, kette, schnarche, pegle. Gleicher Seed, gleicher Ton. Höchstens 60 s, 32.000 Hz, 16 Bit.
'use strict';
self.AstraWild=(()=>{
 const TAU=2*Math.PI,hz=m=>440*2**((m-69)/12);
 const zufall=seed=>{let s=seed>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;};
 let W=null;
 const hole=()=>W?Promise.resolve(W):fetch('wild.json?v='+V).then(r=>{if(!r.ok)throw Error('wild.json '+r.status);return r.json();}).then(j=>W=j);
 // Moll wird Dur: C, F und G werden Cis, Fis und Gis, dazu die passenden Akkorde
 const DUR={Am:'A',F:'D',G:'E'},hell=m=>[0,5,7].includes(m%12)?m+1:m;
 function stueck(j,name){
  const roh=Object.hasOwn(j.lieder,name)&&j.lieder[name];if(!roh)throw Error('Unknown tune: '+name);
  const S=roh.wie?{...j.lieder[roh.wie],...roh}:{...roh};
  S.zeilen=S.zeilen.map(z=>({...z,noten:z.noten.split(' ').map(n=>{const [m,b]=n.split(':');return{midi:m==='r'?0:S.dur?hell(+m):+m,b:+b};})}));
  if(S.dur)S.akkorde=S.akkorde.map(a=>DUR[a]||a);
  return S;
 }
 const akkordBei=(S,b)=>{const a=(S.akkorde[Math.floor(b/4)]||S.akkorde.at(-1)).split('/');return a[Math.min(a.length-1,Math.floor(b%4/4*a.length))];};
 const grund=n=>({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0)),moll=n=>/m$/.test(n);
 const teilBei=(S,b)=>{let t=S.teile[0][0];for(const [n,k] of S.teile)if(k*4<=b)t=n;return t;};

 // ---------- Klänge ----------
 // Filter mit Resonanz (Chamberlin), f in Hz, q klein = pfeift
 function filter(q){let l=0,b=0;return(x,f)=>{const w=Math.PI*Math.min(f,5200)/SR,k=2*w*(1-w*w/6);l+=k*b;const h=x-l-q*b;b+=k*h;return{l,b,h};};}
 function tief(f){const a=1-Math.exp(-TAU*f/SR);let y=0;return x=>y+=a*(x-y);}
 function hoch(f){const t=tief(f);return x=>x-t(x);}
 // Harte Bassdrum: fallender Ton, Anschlag, dazu das Blech des Kessels
 function bumm(out,at,v,hart,seed){
  const n=Math.min(out.length-at,SR*.34|0);let p=0;
  for(let i=0;i<n;i++){const t=i/SR,f=(hart?47:54)+(hart?250:150)*Math.exp(-t/.02)+30*Math.exp(-t/.09);p+=f/SR;
   const e=Math.exp(-t/(hart?.15:.1))*Math.min(1,(n-i)/400);out[at+i]+=v*.62*Math.tanh((hart?2.6:1.4)*Math.sin(TAU*p)*e)*Math.min(1,i/20);}
  const k=new Float32Array(Math.min(out.length-at,SR*.3|0));kesselschlag(k,0,.9,seed,true);for(let i=0;i<k.length;i++)out[at+i]+=v*(hart?.2:.42)*k[i]*Math.min(1,(k.length-i)/200);
 }
 // Kette und Löffel als Becken: hohes Rauschen und ein paar schiefe Blechtöne
 function becken(out,at,v,tau,seed){
  const r=zufall(seed),n=Math.min(out.length-at,Math.ceil(SR*tau*6)),a=hoch(6200),b=hoch(6200),F=[5230,6870,8410,10350,12100].map(f=>TAU*f*(1+.03*(r()-.5))/SR);
  for(let i=0;i<n;i++){let y=b(a(r()*2-1))*1.5;for(const w of F)y+=.13*Math.sin(w*i);out[at+i]+=v*y*Math.exp(-i/SR/tau)*Math.min(1,i/8,(n-i)/60);}
 }
 // Kettenschlag auf dem Kesselrand: klingt wie eine Snare
 function klatsch(out,at,v,seed,tau=.075){
  const r=zufall(seed),n=Math.min(out.length-at,Math.ceil(SR*tau*6)),a=hoch(900),b=tief(7500);
  for(let i=0;i<n;i++){const t=i/SR;out[at+i]+=v*(b(a(r()*2-1))*.75*Math.exp(-t/tau)+.55*Math.sin(TAU*(188*t+.6*(1-Math.exp(-t/.012))))*Math.exp(-t/.05))*Math.min(1,i/10);}
  kette(out,at,v*1.6,seed);
 }
 // Gezupfte Saite. tau: wie lange sie klingt, dumpf 0–.5
 function saite(out,at,n,midi,v,tau,dumpf,seed){
  const r=zufall(seed),per=SR/hz(midi),d=Math.floor(per),fr=per-d,ring=new Float32Array(d+2),pos=.13+.08*r();let m=0;n=Math.min(n,out.length-at);if(n<=0)return;
  for(let i=0;i<d;i++){const u=i/per;m+=ring[i]=Math.min(u/pos,(1-u)/(1-pos))-.5+.22*(r()-.5);}for(let i=0;i<d;i++)ring[i]-=m/d;
  const dec=Math.exp(-per/(SR*tau));let prev=ring[d-1],last=prev;
  for(let i=0,j=0;i<n;i++){const x=ring[j],nx=ring[j+1===d?0:j+1],y=x+dumpf*(prev+nx-2*x);ring[j]=dec*(y+fr*(last-y));prev=x;last=y;if(++j===d)j=0;out[at+i]+=v*x*Math.min(1,i/20,(n-i)/260);}
 }
 // Verstärker: zweimal übersteuern, dann ein Lautsprecher, der oben und unten zumacht
 function amp(x,vor,von=0,bis=x.length){
  const a=hoch(110),b=tief(5200),c=tief(3900),d=tief(3900),e=hoch(75),m=filter(.9);
  for(let i=von;i<bis;i++){let y=a(x[i])*vor;y=Math.tanh(y+.18)-.178;y=Math.tanh(b(y)*2.6);y=e(d(c(y)));x[i]=y+.55*m(y,1900).b;}
 }
 // Sägezahn ohne scharfe Kante (polyBLEP)
 const saege=(p,dt)=>{let y=2*p-1;if(p<dt){const t=p/dt;y-=t+t-t*t-1;}else if(p>1-dt){const t=(p-1)/dt;y-=t*t+t+t+1;}return y;};

 // Vorrat: jeder Schlagzeugklang wird in vier Spielarten einmal gerechnet und danach nur noch kopiert (spart zwei Drittel der Rechenzeit)
 const lager=new Map();
 function schlagzeug(name,laenge,mache){return(out,at,v,seed)=>{const k=name+(seed>>>3)%4;let x=lager.get(k);if(!x){x=new Float32Array(SR*laenge|0);mache(x,1000+97*((seed>>>3)%4));lager.set(k,x);}const n=Math.min(x.length,out.length-at);for(let i=0;i<n;i++)out[at+i]+=v*x[i];};}
 const bummH=schlagzeug('bh',.36,(x,s)=>bumm(x,0,1,true,s)),bummW=schlagzeug('bw',.36,(x,s)=>bumm(x,0,1,false,s)),kettchen=schlagzeug('k',.1,(x,s)=>kette(x,0,1,s)),loeffel=schlagzeug('l',.36,(x,s)=>kesselschlag(x,0,1,s,true)),topf=schlagzeug('t',.6,(x,s)=>kesselschlag(x,0,.9,s,false));
 const HAT={},hat=(out,at,v,tau,s)=>(HAT[tau]=HAT[tau]||schlagzeug('h'+tau,Math.min(3,tau*6),(x,q)=>becken(x,0,1.7,tau,q)))(out,at,v,s),KL={},hand=(out,at,v,s,tau=.075)=>(KL[tau]=KL[tau]||schlagzeug('c'+tau,Math.max(.4,tau*6),(x,q)=>klatsch(x,0,1,q,tau)))(out,at,v,s);

 // ---------- Techno ----------
 function techno(S,B,seed){
  const {n,at,mix,spiel,kettenT}=B,hart=S.fassung==='hart',ton=new Float32Array(n),tr=new Float32Array(n),ende=S.takte*4,kicks=[];
  const s0=seed>>>0;let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0;
  // Schlagzeug
  for(let b=0;b<ende;b++){
   const t=teilBei(S,b),im=b%4;
   if(t==='pause'||t==='stille'||(t==='aufbau'&&b>=54)||(t==='schluss'&&b>=115))continue;
   kicks.push(at(b));(hart?bummH:bummW)(tr,at(b),t==='drop'?1.12:.86,sd());spiel.G.push([at(b)/SR,1]);
   if(t!=='intro'||b>=4){
    hat(tr,at(b+.5),hart?.3:.24,.055,sd());kettenT.push([at(b+.5),.8]);kettchen(tr,at(b+.5),.9,sd());
    for(const q of [.25,.75])hat(tr,at(b+q+(hart?0:.07)),hart?.13:.1,.016,sd());
   }
   if((t==='drop'||t==='strophe'||t==='schluss')&&im%2){hand(tr,at(b),t==='drop'?.55:.26,sd());}
   if(!hart&&(t==='drop'||t==='strophe'))for(const q of im===3?[.5,.75]:im===1?[.75]:[])loeffel(tr,at(b+q),.34,sd());   // Löffel klappern dazwischen
  }
  // Aufbau: Wirbel wird dichter, Rauschen steigt
  for(let b=40;b<54;){hand(tr,at(b),.1+.2*(b-40)/14,sd(),.045);spiel.G.push([at(b)/SR,.6]);b+=b<48?1:b<52?.5:.25;}
  {const f=filter(.35),r=zufall(s0+5),a=at(44),e=at(54.5);for(let i=a;i<e;i++){const u=(i-a)/(e-a);tr[i]+=.16*u*u*f(r()*2-1,300+4600*u*u).b*Math.min(1,(e-i)/300);}}
  // Nach dem Drop und am Schluss: Kette fliegt aufs Brett
  for(const b of [72,88,104]){hat(tr,at(b),.3,.42,sd());kettchen(tr,at(b),2,sd());kettenT.push([at(b),1]);}
  // Bass (Laute, tiefe Saiten): pumpt zwischen den Schlägen
  {const f=filter(hart?.38:.6),lp=tief(3000);let p=0;
   const spielt=(b,len,m,v,zug)=>{const a=at(b),z=Math.min(n-a,at(b+len)-a);for(let i=0;i<z;i++){const t=i/SR,u=zug?hz(m)*2**(zug*Math.exp(-t/.045)/12):hz(m),e=Math.min(1,i/60,(z-i)/200);
     p=(p+u/SR)%1;const x=(hart?saege(p,u/SR):.7*saege(p,u/SR)+.3*Math.sin(TAU*p)),c=hart?140+1500*Math.exp(-t/.055):220+900*Math.exp(-t/.09);
     ton[a+i]+=v*e*(lp(Math.tanh((hart?1.9:1.2)*f(x,c).l))*.42+.3*Math.sin(TAU*p));}
    spiel.T.push([a/SR,v]);};
   for(let b=0;b<ende;b++){const t=teilBei(S,b);if(t==='pause'||t==='stille'||(t==='intro'&&b<4)||(t==='aufbau'&&b>=48)||(t==='schluss'&&b>=115))continue;
    const g=grund(akkordBei(S,b)),m=g>=8?24+g:g<4?36+g:24+g,tieff=m<28?m+12:m;
    if(hart)for(const q of [.25,.5,.75])spielt(b+q,.235,tieff+(q===.75&&b%4===3?12:0),q===.5?1:.78);
    else{spielt(b,.3,tieff,.62);spielt(b+.5,.42,tieff+(b%2?7:12),1,9);}}}
  // Harfe: Sechzehntel über den Akkord, in der Pause langsam und schön
  {const ev=[],muster=hart?[0,12,7,15,12,7,19,12,0,15,7,12,24,19,15,7]:[0,7,12,16,19,16,12,7,0,12,7,16,24,16,19,12];
   for(let i=0;i<ende*4;i++){const b=i/4,t=teilBei(S,b);if(t==='stille'||t==='intro'&&b<4||(t==='aufbau'&&b>=54)||(t==='schluss'&&b>=115))continue;
    if(t==='pause'&&(i%2||b>=68))continue;
    const c=akkordBei(S,b),g=57+(grund(c)+3)%12-12,k=muster[t==='pause'?(i/2)%16:i%16],terz=k%12===3||k%12===4?(k-k%12)+(moll(c)?3:4):k;
    const v=t==='pause'?.7:i%4===0?.55:i%4===2?.85:.7;ev.push({track:1,at:at(b),end:at(b+(t==='pause'?1.5:.25)),midi:g+terz+(t==='drop'?12:0),velocity:v,seed:sd()});
    if(i%4===2||t==='pause')spiel.D.push([at(b)/SR,v]);}
   const h=AstraBand.render({length:n,events:ev},1),f=filter(hart?.22:.7),v=filter(.5);
   // Klappe auf, Klappe zu: im Aufbau öffnet sich der Klang, im Drop ist er offen
   let c=900,t='intro';for(let i=0;i<n;i++){if(i%64===0){const b=(i-VOR)/SR*S.bpm/60;t=teilBei(S,Math.max(0,b));c=t==='drop'?2300+1500*Math.sin(TAU*b/16):t==='aufbau'?600+3600*Math.min(1,(b-40)/14)**2:t==='pause'?5000:t==='schluss'?3000-150*(b-104):900+600*Math.sin(TAU*b/32);if(!hart)c=Math.max(c,2600);}
    const y=f(h[i]*(t==='pause'?1:hart?6:3),c).l;ton[i]+=t==='pause'?1.9*h[i]:hart?.27*Math.tanh(1.5*y):.34*Math.tanh(y);}}
  // Fassungen: hart = kurze verzerrte Harfenakkorde, albern = Kamm mit Pergament (trötet die Melodie mit)
  if(hart)for(let b=72;b<104;b++){const c=akkordBei(S,b),g=57+(grund(c)+3)%12-12;if(b%4!==1&&b%4!==2)continue;const a=at(b+(b%4===1?.5:.75)),x=new Float32Array(SR*.2|0);
    for(const k of [0,7,12,moll(c)?15:16])saite(x,0,x.length,g+k,.5,.3,.05,sd());for(let i=0;i<x.length&&a+i<n;i++)ton[a+i]+=.2*Math.tanh(4*x[i])*Math.min(1,(x.length-i)/900);}
  else{
   const L=[];for(const k of [12,13,14,15,17,18])if(S.zeilen[k]){let b=S.zeilen[k].ab;for(const t of S.zeilen[k].noten){L.push([b,t.b,t.midi+12]);b+=t.b;}}
   for(const [b,l,m] of [[88,.5,69],[88.5,.5,73],[89,.5,76],[89.5,.25,73],[89.75,.25,76],[93.5,.5,76],[94,.5,74],[94.5,.5,71],[95,.5,68],[95.5,.5,71]])L.push([b,l,m]);
   const f1=filter(.28),f2=filter(.3),d=hoch(300);let p=0;
   for(const [b,l,m] of L){const a=at(b),z=Math.min(n-a,at(b+l*.92)-a);for(let i=0;i<z;i++){const t=i/SR,u=hz(m)*2**((-1.6*Math.exp(-t/.035)+.35*Math.sin(TAU*6.2*t)*Math.min(1,t/.2))/12);p=(p+u/SR)%1;
     const x=Math.tanh(3*saege(p,u/SR)+.8*Math.sin(TAU*p*2));ton[a+i]+=.17*d(f1(x,1150).b+.7*f2(x,2500).b)*Math.min(1,i/160,(z-i)/240);}}
   for(const b of [6,22,38])schnarch(tr,at(b),at(b+2)-at(b),1.1);
  }
  // Das Schnarchen: leise zur ersten Trommel, laut in der Pause vor dem Drop (bis ihn die anderen wecken)
  schnarch(tr,at(0),at(7.3)-at(0),1.1);schnarch(tr,at(63.3),at(69)-at(63.3),2.4);schnarch(tr,at(125.4),n-at(125.4),1.5);
  // Ganz am Schluss ein Löffel an den Kessel
  topf(tr,at(125),.8,sd());spiel.G.push([at(125)/SR,.8]);
  // Pumpen: jeder Schlag drückt Bass und Harfe weg
  const tiefe=hart?.82:.6;let k=0,lt=1,zl=1;
  for(let i=0;i<n;i++){while(k+1<kicks.length&&kicks[k+1]<=i)k++;const t=(i-kicks[k])/SR,g=t>=0&&t<.6?1-tiefe*Math.exp(-((t/.13)**2)):1;{if(i%64===0){const t=teilBei(S,Math.max(0,(i-VOR)/SR*S.bpm/60));zl=t==='drop'?1.4:t==='strophe'?.85:1.05;}lt+=(zl-lt)*.002;}ton[i]*=g*lt*B.platz(i);mix[i]+=.62*ton[i]+.5*tr[i];}
 }
 function schnarch(out,at,len,v){const x=schnarche(),n=Math.min(len,x.length,out.length-at);for(let i=0;i<n;i++)out[at+i]+=v*x[i]*Math.min(1,(n-i)/500);}

 // ---------- Rock ----------
 function rock(S,B,seed){
  const {n,at,mix,spiel,kettenT}=B,tr=new Float32Array(n),git=new Float32Array(n),bass=new Float32Array(n),s0=seed>>>0;let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0;
  const wurzel=c=>{const g=grund(c);return g>=4?36+g:48+g;};            // E2 bis Es3
  // Laute: Quintakkord, zweimal gespielt (breiter), offen oder mit der Hand gedämpft
  const griff=(b,len,c,zu)=>{const r=wurzel(c),a=at(b),z=at(b+len)-a,v=zu?.8:1;for(let k=0;k<2;k++)[0,7,12].forEach((q,j)=>{if(zu&&j===2)return;saite(git,a+j*(zu?18:45)+k*260,z-(zu?120:40),r+q+(k?.06:-.03),v*[1,.8,.7][j],zu?.07:1.7,zu?.2:.05,sd());});spiel.T.push([a/SR,zu?.55:1]);};
  const riff=(t0,c)=>{const R=c==='Em'?['Em','G','D']:c==='C'?['C','C','D']:c==='D'?['D','G','D']:[c,c,'D'];griff(t0,.75,R[0]);griff(t0+.75,.25,R[0],1);griff(t0+1,.5,R[0],1);griff(t0+1.5,.5,R[1]);griff(t0+2,.5,R[0],1);griff(t0+2.5,.5,R[2]);griff(t0+3,1,R[0]);};
  const T=S.takte;
  for(let k=1;k<T;k++){
   const b=k*4,t=teilBei(S,b),c=akkordBei(S,b),c2=akkordBei(S,b+2),l=k+1<T?teilBei(S,b+4)!==t:false;
   // Laute
   if(t==='riff')riff(b,'Em');
   else if(t==='strophe'){if((k-3)%2===0)for(let i=0;i<8;i++)griff(b+i/2,.5,c,!(i===0));else riff(b,c);}
   else if(t==='refrain'){griff(b,1.5,c);griff(b+1.5,.5,c);griff(b+2,1,c2);griff(b+3,.5,c2);griff(b+3.5,.5,c2);}
   else if(t==='solo'){griff(b,2,c);griff(b+2,1.5,c);griff(b+3.5,.5,c);}
   else if(t==='ende'&&k===T-2)griff(b,4.2,c);
   // Bass: die tiefen Harfensaiten, durchgehende Achtel
   if(t==='ende'){if(k===T-2){saite(bass,at(b),at(b+4)-at(b),wurzel(c)-12,1,1.6,.16,sd());spiel.D.push([at(b)/SR,1]);}}
   else for(let i=0;i<8;i++){const x=i<4?c:c2,q=t==='refrain'&&i===7?7:0;saite(bass,at(b+i/2),at(b+i/2+.48)-at(b+i/2),wurzel(x)-12+q,i%2?.8:1,.7,.16,sd());spiel.D.push([at(b+i/2)/SR,i%2?.6:1]);}
   // Schlagzeug
   if(t==='ende'){if(k===T-2){bummW(tr,at(b),1,sd());hat(tr,at(b),.42,.75,sd());kettchen(tr,at(b),2.4,sd());spiel.G.push([at(b)/SR,1]);kettenT.push([at(b),1]);}continue;}
   for(const [q,v] of t==='refrain'?[[0,1],[1.5,.8],[2,1],[3.5,.7]]:[[0,1],[2,1],[2.5,.75]]){bummW(tr,at(b+q),v*.95,sd());spiel.G.push([at(b+q)/SR,v]);}
   for(const q of [1,3]){hand(tr,at(b+q),.62,sd(),.1);topf(tr,at(b+q),.5,sd());spiel.G.push([at(b+q)/SR,.9]);kettenT.push([at(b+q),.9]);}
   for(let i=0;i<8;i++)hat(tr,at(b+i/2),i%2?.13:.2,t==='refrain'||t==='solo'?.07:.022,sd());
   if(k===S.teile.find(x=>x[0]===t&&x[1]<=k&&k<x[1]+4&&k===x[1])?.[1]){hat(tr,at(b),.36,.5,sd());kettchen(tr,at(b),2.2,sd());kettenT.push([at(b),1]);}
   if(l)for(let i=0;i<4;i++){hand(tr,at(b+3+i/4),.34+.09*i,sd(),.06);topf(tr,at(b+3+i/4),.7,sd());}   // Überleitung auf dem Kessel
  }
  for(let i=0;i<4;i++){loeffel(tr,at(i),.75,sd());loeffel(tr,at(i)+40,.5,sd());spiel.G.push([at(i)/SR,.8]);}   // Einzählen mit den Löffeln
  loeffel(tr,at(T*4-1),.7,sd());spiel.G.push([at(T*4-1)/SR,.7]);
  amp(git,3.4);
  // Solo: eine lang klingende Saite, die sich ziehen lässt
  const so=new Float32Array(n);let p=0;
  for(const [b,len,m,von] of S.solo){const a=at(b),z=Math.min(n-a,at(b+len)-a+200);for(let i=0;i<z;i++){const t=i/SR,zug=von?(von-m)*(1-Math.min(1,t/.13)**2*(3-2*Math.min(1,t/.13))):0,vib=len>=1?.32*Math.sin(TAU*5.6*t)*Math.min(1,Math.max(0,(t-.18)/.2)):0,u=hz(m)*2**((zug+vib)/12);
    p=(p+u/SR)%1;so[a+i]+=(saege(p,u/SR)*.6+.4*Math.sin(TAU*p))*(.55+.45*Math.exp(-t/.25))*Math.min(1,i/50,(z-i)/200);}
   spiel.T.push([a/SR,1]);}
  amp(so,3,at(S.solo[0][0]),Math.min(n,at(S.solo.at(-1)[0]+S.solo.at(-1)[1])+2000));
  {const d=Math.round(SR*.375);for(let i=n-1;i>=d;i--)so[i]+=.3*so[i-d]+(i>=2*d?.12*so[i-2*d]:0);}
  const lp=tief(900);
  for(let i=0;i<n;i++)mix[i]+=(.22*git[i]+.2*so[i])*B.platz(i)+.42*Math.tanh(1.6*lp(bass[i]))+.46*tr[i];
 }

 // ---------- Punk ----------
 // Klatschen: vier Händepaare, die sich nie ganz einig sind
 const klapp=schlagzeug('kp',.3,(x,s)=>{const r=zufall(s);for(let h=0;h<4;h++){const a=Math.round(SR*(.006*h+.004*r())),f=filter(.55),m=1050+420*r(),g=hoch(500);for(let i=a;i<x.length;i++){const t=(i-a)/SR;x[i]+=.62*g(f(r()*2-1,m).b)*(Math.exp(-t/.011)+.16*Math.exp(-t/.06))*Math.min(1,i/8,(x.length-i)/300);}}});
 // Drei Akkorde, Laute schrammelt durchgehend Achtel (Harfe = Bass, Kessel = Schlagzeug). Strophe, Gebrüll, Bass und Klatschen, volle Wucht, zu früh Schluss, einer spielt weiter.
 function punk(S,B,seed){
  const {n,at,mix,spiel,kettenT}=B,tr=new Float32Array(n),git=new Float32Array(n),bass=new Float32Array(n),s0=seed>>>0;let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0;
  const wurzel=c=>{const g=grund(c);return g>=4?36+g:48+g;},r=zufall(s0+3),aus=S.aus,T=S.takte;            // aus: der Schlag, auf dem alle aufhören
  const trommle=(b,v)=>{bummW(tr,at(b),v,sd());spiel.G.push([at(b)/SR,Math.min(1,v)]);},peng=(b,v)=>{hand(tr,at(b),.62*v,sd(),.085);topf(tr,at(b),.5*v,sd());spiel.G.push([at(b)/SR,.9*v]);},blech=(b,v)=>{hat(tr,at(b),v,.5,sd());kettchen(tr,at(b),2,sd());kettenT.push([at(b),1]);};
  // Ein Schlag über die Saiten: abwärts von tief nach hoch, aufwärts umgekehrt, zweimal gespielt, dazu das Kratzen der Hand
  const schramm=(b,len,c,v,ab,zu)=>{const w=wurzel(c),a=at(b)+Math.round(90*(r()-.5)),e=at(b+len)-at(b),G=zu?[0,7]:ab?[0,7,12,16]:[16,12,7];
   for(let k=0;k<2;k++)G.forEach((q,j)=>saite(git,a+j*(ab?70:55)+k*230,e-60,w+q+(k?.07:-.04),v*(q===16?.34:q===12?.7:1),zu?.09:1.1,zu?.16:.03,sd()));
   const h=hoch(1800),z=Math.min(900,n-a);for(let i=0;i<z;i++)git[a+i]+=.16*v*h(r()*2-1)*Math.min(1,i/30)*(1-i/z)**2;spiel.T.push([a/SR,Math.min(1,v)]);};
  const zupf=(b,len,m,v)=>{saite(bass,at(b),at(b+len)-at(b),m,v,.8,.07,sd());spiel.D.push([at(b)/SR,Math.min(1,v)]);};
  for(let k=1;k<T;k++){
   const b=k*4,t=teilBei(S,b),t1=k+1<T?teilBei(S,b+4):'',c=akkordBei(S,b),W0=wurzel(c)-12,neu=teilBei(S,b-4)!==t,wild=t==='refrain'||t==='wucht',da=x=>b+x<aus-.01,w=t==='wucht'?1.12:1;
   if(t==='bruch'){                                                          // nur Bass und Klatschen, zuletzt schaukelt sich der Kessel hoch
    const L=[0,0,12,0,7,0,10,12],m=33;L.forEach((q,i)=>zupf(b+i/2,.47,m+q,i%2?.85:1));
    for(const q of [1,2.5,3]){klapp(tr,at(b+q),q===2.5?.6:.95,sd());spiel.G.push([at(b+q)/SR,.6]);}
    if(k>=S.wirbel)for(let i=0;i<8;i++){const u=((k-S.wirbel)*8+i)/16;topf(tr,at(b+i/2),.3+.6*u,sd());hand(tr,at(b+i/2),.1+.4*u,sd(),.05);spiel.G.push([at(b+i/2)/SR,.3+.6*u]);}
    continue;}
   if(t==='nachzug'){                                                        // Dormius schläft und zupft weiter, erst sicher, dann merkt er etwas
    [[-1.5,0,1],[-1,0,1],[-.5,12,1],[0,0,1],[.5,0,.95],[1,12,1],[1.5,0,.85],[2,7,.8],[2.62,0,.6],[3.4,12,.42]].forEach(([q,m,v])=>zupf(b+q,q>2?.75:.47,45+m,v));continue;}
   if(t==='ende')continue;
   // Laute: Strophe halb zugehalten mit offenen Schlägen, sonst alles offen
   for(let i=0;i<8;i++)if(da(i/2)){const offen=wild||t==='riff'||i===0||i===3||i===6;schramm(b+i/2,.5,c,(i%2?.82:1)*w,i%2===0,!offen);}
   // Bass poltert in Achteln und läuft am Taktende zum nächsten Akkord
   const nach=wurzel(akkordBei(S,Math.min(b+4,T*4-1)))-12;for(let i=0;i<8;i++)if(da(i/2))zupf(b+i/2,.47,i===7&&nach!==W0?nach+(nach>W0?-2:2):i===5&&wild?W0+7:W0,i%2?.85:1);
   // Schlagzeug: treibende Trommel, Kettenschlag auf zwei und vier, im Gebrüll Becken offen
   for(const q of wild?[0,.5,2,2.5]:[0,1.5,2])if(da(q))trommle(b+q,(q%1?.78:.98)*w);
   for(const q of [1,3])if(da(q))peng(b+q,w);
   for(let i=0;i<8;i++)if(da(i/2))hat(tr,at(b+i/2),(i%2?.13:.2)*w,wild?.055:.022,sd());
   if(neu)blech(b,wild?.4:.28);else if(wild&&k%4===2)blech(b,.16);
   if(t1&&t1!==t&&t1!=='nachzug'&&t1!=='bruch')for(let i=0;i<6;i++){const q=2.5+i/4;topf(tr,at(b+q),.5+.07*i,sd());hand(tr,at(b+q),.16+.05*i,sd(),.05);}      // rumpelt über den Kessel ins nächste Stück
  }
  // Der Schluss: alle auf einen Schlag, dann würgt die Hand die Saiten ab
  schramm(aus,.55,akkordBei(S,aus),1.15,true,false);zupf(aus,.5,wurzel(akkordBei(S,aus))-12,1);trommle(aus,1.1);peng(aus,1);
  for(let i=0;i<4;i++){loeffel(tr,at(i),.75,sd());spiel.G.push([at(i)/SR,.8]);}
  amp(git,2.5);
  const lp=tief(1500),kn=filter(.8),biss=hoch(1300),stopp=at(aus+.62);let zu=1,st=1,sz=1;
  for(let i=0;i<n;i++){if(i>stopp)zu*=.9975;if(i%64===0)sz=S.staerke[teilBei(S,Math.max(0,(i-VOR)/SR*S.bpm/60))]||1;st+=(sz-st)*.004;const x=lp(bass[i]),y=Math.tanh(2.1*x);mix[i]+=st*(S.pegel.laute*(git[i]+.35*biss(git[i]))*zu*B.platz(i)+S.pegel.bass*(y+.55*kn(Math.tanh(3*bass[i]),1100).b)+S.pegel.trommel*tr[i]);}
 }
 // Rotzig: dieselbe Stimme, durch den Kessel gebrüllt. Hebt die Mitten, darum bleibt der Text vorn
 function rotz(d){const a=hoch(700),f=filter(.9),y=new Float32Array(d.length);let e=0,g=0;for(let i=0;i<d.length;i++){const m=Math.tanh(5*a(d[i]));y[i]=.86*d[i]+.17*m+.13*f(m,2500).b;e+=d[i]*d[i];g+=y[i]*y[i];}const k=g?Math.sqrt(e/g):1;for(let i=0;i<y.length;i++)y[i]*=k;return y;}
 // ---------- Heavy Metal ----------
 // Verstärker mit doppelter Abtastrate, damit beim Übersteuern nichts Schrilles zurückklappt. Danach Bauch bei 750 Hz, oben sanft zu.
 function roehre(x,vor,zu=3300,von=0,bis=x.length){
  const a=hoch(210),k=1-Math.exp(-Math.PI*5200/SR),e=hoch(100),c=tief(zu),d=tief(zu),m=filter(1.1);let alt=0,l1=0,l2=0;
  for(let i=von;i<bis;i++){const y=a(x[i])*vor;for(const u of [(alt+y)/2,y]){const z=Math.tanh(1.7*Math.tanh(u+.12)-.2);l1+=k*(z-l1);l2+=k*(l1-l2);}alt=y;const q=d(c(e(l2)));x[i]=q+.8*m(q,850).b;}
 }
 const snare=schlagzeug('ms',.42,(x,s)=>{const r=zufall(s),a=hoch(500),b=tief(5200);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=(b(a(r()*2-1))*(.95*Math.exp(-t/.06)+.18*Math.exp(-t/.16))+.75*Math.sin(TAU*(186*t+.9*(1-Math.exp(-t/.014))))*Math.exp(-t/.065))*Math.min(1,i/10,(x.length-i)/400);}});
 const tritt=schlagzeug('mt',.26,(x,s)=>{const r=zufall(s),b=tief(3200);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=(50+150*Math.exp(-t/.014))/SR;x[i]=(.95*Math.tanh(1.7*Math.sin(TAU*p)*Math.exp(-t/.07))+.5*b(r()*2-1)*Math.exp(-t/.005))*Math.min(1,i/16,(x.length-i)/300);}});
 const TOM={},tom=(out,at,v,f,s)=>(TOM[f]=TOM[f]||schlagzeug('mo'+f,.6,(x,q)=>{const r=zufall(q),b=tief(2200);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=f*(1+.5*Math.exp(-t/.03))/SR;x[i]=(.9*Math.sin(TAU*p)*Math.exp(-t/.14)+.4*b(r()*2-1)*Math.exp(-t/.018))*Math.min(1,i/16,(x.length-i)/500);}}))(out,at,v,s);
 // Becken nur aus gefiltertem Rauschen: die Blechtöne von becken() würden in so dichter Folge pfeifen
 const ZI={},zisch=(out,at,v,tau,s)=>(ZI[tau]=ZI[tau]||schlagzeug('mz'+tau,Math.min(2.6,tau*5),(x,q)=>{const r=zufall(q),a=hoch(3800),b=hoch(3800),c=tief(8500);for(let i=0;i<x.length;i++)x[i]=1.9*c(b(a(r()*2-1)))*Math.exp(-i/SR/tau)*Math.min(1,i/8,(x.length-i)/200);}))(out,at,v,s);
 function metal(S,B,seed){
  const {n,at,mix,spiel,kettenT}=B,tr=new Float32Array(n),g1=new Float32Array(n),g2=new Float32Array(n),bass=new Float32Array(n),s0=seed>>>0;let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0;
  const wurzel=c=>38+(grund(c)+10)%12,tiefer=c=>{const m=wurzel(c)-12;return m<28?m+12:m;};                    // Gitarre ab D2, Bass ab E1
  // Griff: jede Gitarre für sich, die zweite einen Hauch später und verstimmt. zu = Handballen auf den Saiten
  const griff=(b,len,c,zu,v=1)=>{const w=wurzel(c),a=at(b),z=at(b+len)-a;[g1,g2].forEach((g,k)=>[0,7,12].forEach((q,j)=>{if(zu&&j===2)return;saite(g,a+j*(zu?10:34)+k*230,z-(zu?90:30),w+q+(k?.05:-.04),v*[1,.8,.65][j]*(zu?.85:1),zu?.085:2.4,zu?.17:.04,sd());}));spiel.T.push([a/SR,(zu?.55:1)*Math.min(1,v)]);};
  const zupf=(b,len,m,v=1)=>{saite(bass,at(b),at(b+len)-at(b)-60,m,v,.8,.13,sd());spiel.D.push([at(b)/SR,Math.min(1,v)]);};
  const kick=(b,v=1)=>{tritt(tr,at(b),v,sd());spiel.G.push([at(b)/SR,Math.min(1,v)]);},schlag=(b,v=1)=>{snare(tr,at(b),.72*v,sd());spiel.G.push([at(b)/SR,Math.min(1,v)]);},amboss=(b,v)=>{eisen(tr,at(b),v,sd());kettenT.push([at(b),Math.min(1,v)]);},krach=(b,v=1)=>zisch(tr,at(b),.3*v,.6,sd());
  const GAL=[[0,.5],[.5,.25],[.75,.25]],galopp=(b,c,ab=0,bis=4)=>{for(let q=ab;q<bis;q++)for(const [o,l] of GAL)griff(b+q+o,l,c,true,o?.85:1);},galoppB=(b,c,c2)=>{for(let q=0;q<4;q++)for(const [o,l] of GAL)zupf(b+q+o,l,tiefer(q<2?c:c2),o?.75:1);};
  const wirbel=(b,len)=>{const T=[190,150,118,92],m=Math.round(len*4);for(let i=0;i<m;i++){const f=T[Math.min(3,Math.floor(i/m*4))];tom(tr,at(b+i/4),.55+.35*i/m,f,sd());spiel.G.push([at(b+i/4)/SR,.8]);}};
  const T=S.takte,hund=!!S.hund,klar=hund&&new Float32Array(n);
  for(let k=0;k<T;k++){
   const b=k*4,t=teilBei(S,b),[c,c2=c]=(S.akkorde[k]||S.akkorde.at(-1)).split('/'),rel=k-S.teile.find(x=>x[0]===t&&x[1]<=k&&!S.teile.some(y=>y[1]>x[1]&&y[1]<=k))[1],neu=!rel,letzter=k+1<T&&teilBei(S,b+4)!==t;
   if(hund&&t==='riff'){                                      // Mit Hund: erst nur seine Schritte, dann kommt die Band aus der Tiefe dazu
    if(rel===1){galopp(b,c,0,4);galoppB(b,c,c);for(let i=0;i<4;i++)zisch(tr,at(b+i),.05+.03*i,.06,sd());}
    else if(rel===2){griff(b,1,c);griff(b+1,.5,c,true);griff(b+1.5,.5,c,true);griff(b+2,.5,'F');griff(b+2.5,.5,'G');griff(b+3,1,c);for(const [q,l,x] of [[0,1,c],[1,.5,c],[1.5,.5,c],[2,.5,'F'],[2.5,.5,'G'],[3,1,c]])zupf(b+q,l,tiefer(x));krach(b);for(const q of [0,1,2,3])schlag(b+q,.45+.15*q);amboss(b,.8);}
   }else if(hund&&t==='strophe'&&rel<4){                      // Halbes Tempo, schwer: der Hund ist die Trommel
    griff(b,1.5,c);griff(b+1.5,.5,c,true);galopp(b,c,2,4);zupf(b,1.45,tiefer(c));zupf(b+1.5,.48,tiefer(c));for(const q of [2,3])for(const [o,l] of GAL)zupf(b+q+o,l,tiefer(c),o?.7:.9);
    kick(b,.8);kick(b+3.5,.6);kick(b+3.75,.6);schlag(b+2,1);for(let i=0;i<4;i++)zisch(tr,at(b+i),.12,.09,sd());if(neu)krach(b);
   }else if(t==='suppe'){                                     // Er frisst, die Band hält den Atem an
    griff(b,rel?2.4:1,c,false,.75);kick(b,.8);kick(b+2,.55);if(!rel){schlag(b+3,.35);}for(let q=0;q<(rel?2.5:4);q+=.5)zupf(b+q,.46,tiefer(c),q%1?.6:.85);
   }else if(t==='ruhe'){                                      // Ruhige Stelle: Zupfgitarre ohne Verstärker, sein Schnarchen gibt den Takt
    const w=wurzel(c)+12,L=[0,7,12,moll(c)?15:16,19,moll(c)?15:16,12,7];for(let i=0;i<8;i++){saite(klar,at(b+i/2),SR*1.6|0,w+L[i],i%2?.55:.8,1.5,.1,sd());spiel.T.push([at(b+i/2)/SR,.45]);}zupf(b,3.8,tiefer(c),.6);kick(b+2,.3);if(!neu)kick(b,.35);
   }else if(hund&&t==='stille'){}
   else if(hund&&t==='ende'){                                 // Schluss: zwei Schläge auf F, ein Wirbel, dann steht E-Dur
    if(!rel){griff(b,2,c,false,1.15);zupf(b,1.9,tiefer(c));kick(b);schlag(b);krach(b,1.1);amboss(b,1);griff(b+2,1,c,false,1.1);zupf(b+2,.9,tiefer(c));for(const q of [1,1.5,2,2.25,2.5,2.75])kick(b+q,.85);wirbel(b+2,1);
     const a=at(b+3);griff(b+3,5+S.nach*S.bpm/60,c2,false,1.3);saite(bass,a,n-a,tiefer(c2),1.2,2.4,.1,sd());spiel.D.push([a/SR,1]);kick(b+3,1.2);schlag(b+3,1.1);zisch(tr,a,.4,.9,sd());amboss(b+3,1.3);tom(tr,a,1,92,sd());}
   }else if(t==='riff'){                                            // Vorspiel: Galopp auf D, dann drei Griffe
    galopp(b,c,0,2);if(rel%2){griff(b+2,.5,'F');griff(b+2.5,.5,'C');griff(b+3,1,c);}else{griff(b+2,.5,'C');griff(b+2.5,.5,'Bb');griff(b+3,.5,'C');griff(b+3.5,.5,c,true);}
    galoppB(b,c,c);for(const q of [0,.5,.75,2,2.5,2.75])kick(b+q);schlag(b+1);schlag(b+3);for(let i=0;i<4;i++)zisch(tr,at(b+i),.17,.06,sd());if(neu)krach(b);
   }else if(t==='strophe'){                                   // Strophe: offener Griff auf der Eins, sonst Handballen, Platz für die Worte
    griff(b,.5,c);for(const [o,l] of GAL.slice(1))griff(b+o,l,c,true,.85);galopp(b,c,1,rel%2?3:4);if(rel%2){griff(b+3,.5,c);griff(b+3.5,.5,c,true);}
    galoppB(b,c,c);for(const q of [0,.75,2,2.5,2.75])kick(b+q,q%1?.8:1);schlag(b+1,.9);schlag(b+3,.9);if(!hund)for(let i=0;i<8;i++)zisch(tr,at(b+i/2),i%2?.09:.14,.022,sd());if(neu)krach(b,.9);if(rel%4===3)amboss(b+3,.8);
   }else if(t==='steigerung'){                                // Steigerung: Achtel zu zweit nach oben, dann steht der Akkord unter dem langen Ton
    if(!rel){for(let i=0;i<8;i++){griff(b+i/2,.5,i<4?c:c2,false,.55);zupf(b+i/2,.48,tiefer(i<4?c:c2));}for(let i=0;i<4;i++){kick(b+i);schlag(b+i+.5,.35+.08*i);}}
    else if(rel===1){griff(b,8,c,false,1.1);zupf(b,3.9,tiefer(c));kick(b);krach(b);amboss(b,1);for(const q of [1,2,3])kick(b+q,.8);}
    else{for(let i=0;i<8;i++)zupf(b+i/2,.48,tiefer(c),.7+.04*i);for(let i=0;i<8;i++){kick(b+i/2,.7+.04*i);}for(let i=0;i<(hund?0:14);i++){snare(tr,at(b+i/4),.12+.032*i,sd());}spiel.G.push([at(b+3.5)/SR,1]);}
   }else if(t==='refrain'){                                   // Refrain: offene Griffe, durchgehende Doppelschläge, Eisen auf der Zwei und Vier
    griff(b,1.5,c);griff(b+1.5,.5,c);griff(b+2,1,c2);griff(b+3,.5,c2);griff(b+3.5,.5,c2);galoppB(b,c,c2);
    for(let q=0;q<4;q++)for(const [o] of GAL)if(!(letzter&&q>1))kick(b+q+o,o?.72:1);
    for(const q of [1,3])if(!(letzter&&q===3)){schlag(b+q);if(!hund)amboss(b+q,.75);}for(let i=0;i<4;i++)zisch(tr,at(b+i),.19,.16,sd());if(rel%2===0)krach(b);if(letzter)wirbel(b+2,2);
   }else if(t==='solo'){                                      // Solo: Galopp darunter, die zwei Melodien darüber
    griff(b,.5,c);for(const [o,l] of GAL.slice(1))griff(b+o,l,c,true,.85);galopp(b,c,1,2);griff(b+2,.5,c2);for(const [o,l] of GAL.slice(1))griff(b+2+o,l,c2,true,.85);galopp(b,c2,3,4);galoppB(b,c,c2);
    for(let q=0;q<4;q++)for(const [o] of GAL)kick(b+q+o,o?.7:.95);schlag(b+1);if(!letzter){schlag(b+3);}else wirbel(b+3,1);for(let i=0;i<4;i++)zisch(tr,at(b+i),.17,.12,sd());if(neu)krach(b);
   }else if(t==='stille'){                                    // Stille: nur die Kette, dann der Anlauf zum Schluss
    if(!rel){griff(b,.5,c);zupf(b,.5,tiefer(c));kick(b);krach(b,.5);}else{amboss(b+1.5,.9);wirbel(b+2,2);for(let i=0;i<4;i++)griff(b+2+i/2,.5,c,true);}
   }else if(t==='ende'){
    if(!rel){for(const [q,x] of [[0,c],[2,c2]]){griff(b+q,2,x,false,1.1);zupf(b+q,1.9,tiefer(x));kick(b+q);kick(b+q+1);schlag(b+q+1);krach(b+q);amboss(b+q,1);kick(b+q+1.5,.8);kick(b+q+1.75,.8);}}
    else if(rel===1){griff(b,4,c,false,1.15);for(let i=0;i<8;i++)zupf(b+i/2,.48,tiefer(c));krach(b,1.1);amboss(b,1.1);for(let i=0;i<16;i++){kick(b+i/4,i%4?.6:.95);tom(tr,at(b+i/4),.3+.025*i,i%2?92:118,sd());}for(let i=0;i<4;i++)zisch(tr,at(b+i),.2,.3,sd());}
    else{const a=at(b);griff(b,5.8,c,false,1.25);saite(bass,a,n-a,tiefer(c),1.2,2.2,.1,sd());spiel.D.push([a/SR,1]);kick(b,1.2);schlag(b,1.1);zisch(tr,a,.4,.9,sd());amboss(b,1.3);tom(tr,a,1,92,sd());}
   }}
  roehre(g1,5,4300);roehre(g2,4.2,3700);
  // Die zwei Melodiegitarren: jede mit eigenem Verstärker, sonst knurren sie gegeneinander
  const solo=new Float32Array(n),leit=(L,wer,laut)=>{const x=new Float32Array(n);let p=0;
   for(const [b,len,m,von] of L){const a=at(b),z=Math.min(n-a,at(b+len)-a+120);for(let i=0;i<z;i++){const t=i/SR,w=Math.min(1,t/.11),zug=von?(von-m)*(1-w*w*(3-2*w)):0,vib=len>=1?.26*Math.sin(TAU*5.4*t)*Math.min(1,Math.max(0,(t-.2)/.25)):0,u=hz(m)*2**((zug+vib)/12);p=(p+u/SR)%1;x[a+i]+=(.5*saege(p,u/SR)+.5*Math.sin(TAU*p))*(.6+.4*Math.exp(-t/.3))*Math.min(1,i/60,(z-i)/160);}spiel[wer].push([a/SR,1]);}
   const v=at(L[0][0]),e=L.at(-1);roehre(x,2.6,2700,v,Math.min(n,at(e[0]+e[1])+3000));for(let i=v;i<n;i++)solo[i]+=laut*x[i];};
  leit(S.solo,'T',1);if(S.solo2)leit(S.solo2,'D',.85);
  {const d=Math.round(SR*45/S.bpm);for(let i=n-1;i>=d;i--)solo[i]+=.26*solo[i-d]+(i>=2*d?.1*solo[i-2*d]:0);}
  // Mischen: solange gesungen wird, weichen die Gitarren zurück, am meisten dort, wo die Worte liegen
  const lp=tief(1400),tb=tief(110),m1=filter(1),aus=at(T*4)-SR*.4,rein=hoch(28);
  let P=null;if(hund){if(!self.AT3HUNDELAUT)importScripts('stil/hound.js?v='+V);P=self.AT3HUNDELAUT.spur({n,at,SR,seed:s0,zufall,sek:x=>x*60/S.bpm,kette:kettenT,luft:i=>1-(1-B.platz(i))/.34});B.rufe=P.rufe;}
  for(let i=0;i<n;i++){const pl=B.platz(i),g=g1[i]+.9*g2[i],w=(1-pl)/.34,f=i>aus?Math.max(0,1-(i-aus)/(n-aus))**1.5:1;
   mix[i]+=f*((.23*(g-.85*w*m1(g,1900).b)*(1-.25*w)+.17*solo[i])+.27*rein(Math.tanh(1.7*lp(bass[i])))+.33*(tr[i]-.35*tb(tr[i])));
   if(P)mix[i]+=f*(S.pegel.tief*P.tief[i]+S.pegel.hund*P.laut[i]+S.pegel.weint*P.G[i]+.3*klar[i]);}
 }

 // ---------- Techno über echte Kämpfe (BD16) ----------
 // Ablauf, Text und Wahl kommen als lied.stueck aus kampftechno.js, Noten und Muster aus wild.json unter kampf. Je Silbe genau eine Note.
 const NAMEN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],LEITER={moll:[0,2,3,5,7,8,10],dur:[0,2,4,5,7,9,11]};
 const naechst=(ziel,erlaubt)=>{for(let d=0;d<7;d++)for(const m of [ziel-d,ziel+d])if(erlaubt.includes((m%12+12)%12))return m;return ziel;};
 function baue(j,lied){
  const q=lied.stueck,k=Object.hasOwn(j.kampf||{},q.klang)&&j.kampf[q.klang];if(!k)throw Error('Unknown sound: '+q.klang);
  const F=k.folgen[q.folge].split(' ').map(a=>NAMEN[(grund(a)+q.ton+12)%12]+(moll(a)?'m':'')),akkorde=Array.from({length:q.takte},(_,t)=>{const x=q.teile.filter(y=>y[1]<=t).at(-1);return F[(t-x[1])%4];});
  const S={bpm:q.bpm,takte:q.takte,teile:q.teile,akkorde,laut:k.laut,stil:'kampf',k,q},leiter=LEITER[k.tongeschlecht].map(x=>(x+9+q.ton+12)%12),M=k.melodien[q.mel];
  S.zeilen=q.zeilen.map((z,i)=>{const ziel=M[z.form].split(' ').map(Number),platz=/^[ab]$/.test(z.form)?lied.zeilen[i].schlag:null,noten=[];
   if(z.b[0])noten.push({midi:0,b:z.b[0]});
   z.b.forEach((b,n)=>{const c=akkordBei(S,z.ab+b),g=grund(c),lang=(n+1<z.b.length?z.b[n+1]:z.ende)-b,ton=ziel[Math.min(ziel.length-1,platz?platz[n]:n)]+q.ton;
    noten.push({midi:naechst(ton,(z.ab+b)%1===0?[g,g+(moll(c)?3:4),g+7].map(x=>x%12):leiter),b:lang});});
   return{ab:z.ab,noten,fx:z.fx||'',kraft:z.kraft};});
  return S;
 }
 // Zählt Astra bei einem fremden Namen anders als der Dichter: überzählige Noten binden oder die längste teilen, die Zeile bleibt gleich lang
 function passend(noten,n){const N=noten.map(x=>({...x})),da=()=>N.filter(x=>x.midi).length;
  while(da()>n){let b=-1;for(let i=1;i<N.length;i++)if(N[i].midi&&N[i-1].midi&&(b<0||N[i].b+N[i-1].b<N[b].b+N[b-1].b))b=i;if(b<0)break;N[b-1].b+=N[b].b;N.splice(b,1);}
  while(da()<n){let b=0;N.forEach((x,i)=>{if(x.midi&&(!N[b].midi||x.b>N[b].b))b=i;});N[b].b/=2;N.splice(b,0,{...N[b]});}
  return N;}
 // Dumpfes Eisen statt heller Kette: tiefe Teiltöne und viel Geräusch, nichts zwitschert
 const eisen=schlagzeug('e',.5,(x,s)=>{const r=zufall(s),t=tief(1500),u=tief(1500);for(const [f,tau,g] of [[173,.07,.5],[287,.055,.4],[431,.04,.3],[718,.028,.18]])schwinge(x,0,f*(1+.03*(r()-.5)),tau,g);for(let i=0;i<x.length;i++){const v=i/SR;x[i]=.5*x[i]+1.6*u(t(r()*2-1))*(Math.exp(-v/.05)+(v>.06?.5*Math.exp(-(v-.06)/.05):0));x[i]*=Math.min(1,i/20,(x.length-i)/400);}});
 // Rahmentrommel wie in stil/spielleute.js: tief in die Mitte, trocken am Rand
 const dum=schlagzeug('d',.8,(x,s)=>{const r=zufall(s);for(const [f,tau,g] of [[92,.13,1],[147,.08,.4],[196,.05,.18]])schwinge(x,0,f*(1+.03*(r()-.5)),tau,g*.5);let y=0;for(let i=0;i<500;i++){y+=.12*(r()-.5-y);x[i]+=1.2*y*(1-i/500)**2;}for(let i=0;i<x.length;i++)x[i]*=Math.min(1,(x.length-i)/800);});
 const tak=schlagzeug('a',.25,(x,s)=>{const r=zufall(s);for(const [f,tau,g] of [[255,.035,.55],[402,.022,.35],[590,.012,.18]])schwinge(x,0,f*(1+.04*(r()-.5)),tau,g*.6);let y=0;for(let i=0;i<360;i++){y+=.25*(r()-.5-y);x[i]+=.9*y*(1-i/360)**2;}});
 const teilAb=(S,b)=>{let t=S.teile[0];for(const x of S.teile)if(x[1]*4<=b)t=x;return t;};

 function kampf(S,B,seed){
  const {n,at,mix,spiel,kettenT}=B,{k,q}=S,ende=S.takte*4,s0=seed>>>0,tr=new Float32Array(n),ton=new Float32Array(n),kicks=[],P=k.schlag,sw=k.schwung||0,oed=q.klang==='langeweile',rahmen=q.spieler.G==='rahmentrommel';
  let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0,x16=(s,i)=>s[i%16]==='x',wo=i=>i/4+(i%2?sw:0);
  const teilEnde=b=>{for(const x of S.teile)if(x[1]*4>b)return x[1]*4;return ende;},schlussAb=S.teile.at(-1)[1]*4,worte=ende-8,pauseT=S.teile.find(x=>x[0]==='pause'),pa=pauseT[1]*4,pe=teilEnde(pa),wegAb=pa+q.wegAb;
  const trommle=(b,v)=>{kicks.push(at(b));(q.klang==='niederlage'||oed||k.basston==='rund'?bummW:bummH)(tr,at(b),v,sd());if(rahmen)dum(tr,at(b),v*.5,sd());spiel.G.push([at(b)/SR,Math.min(1,v)]);};
  // Welche Abschnitte haben Schlag, welche nur Saiten?
  const still=(b,t)=>t==='pause'||b>=worte+.5;                      // die letzten zwei Takte gehören dem Schlusswort
  // ── Schlagzeug ──
  for(let i=0;i<ende*4;i++){
   const b=i/4,[t,t0]=teilAb(S,b),im=i%16,laut=t==='drop'?1:t==='strophe'||t==='halb'?.7:.86,rel=b-t0*4,letzte=teilEnde(b)-b<=1;
   if(still(b,t)||(t==='intro'&&rel<(oed?0:4)))continue;
   const wirbel=t==='aufbau'&&!oed&&teilEnde(b)-b<=2,luecke=t==='drop'&&!oed&&(rel%16>=15);     // vor jedem vierten Takt im Drop ein Wirbel statt der Trommel
   if(i%4===0&&!wirbel&&!luecke&&!(t==='halb'&&(b%2)))trommle(b,t==='drop'?1.12:laut);
   if(luecke){hand(tr,at(b),.22+.05*(i%4),sd(),.05);if(rahmen)tak(tr,at(b),.5,sd());else topf(tr,at(b),.4,sd());spiel.G.push([at(b)/SR,.6]);}
   if(oed){if(x16(P.loeffel,i)&&t!=='intro'){loeffel(tr,at(b),.45,sd());spiel.G.push([at(b)/SR,.4]);}continue;}
   if(x16(P.hut,i))hat(tr,at(wo(i)),.26*laut,t==='drop'&&q.klang==='gross'?.09:.05,sd());
   if(x16(P.fein,i)&&t!=='intro')hat(tr,at(wo(i)),.1*laut,.016,sd());
   if(x16(P.hand,i)&&t!=='intro'&&t!=='aufbau')hand(tr,at(b),t==='drop'?.5:.24,sd());
   if(x16(P.loeffel,i)&&t!=='intro'&&t!=='aufbau'){loeffel(tr,at(wo(i)),.4*laut,sd());spiel.G.push([at(wo(i))/SR,.4]);}
   if(rahmen&&(im===6||im===14||im===11)&&t!=='aufbau'){tak(tr,at(b),.45*laut,sd());spiel.G.push([at(b)/SR,.4]);}
   if(x16(P.eisen,i)&&(rel%8===0||k.schwung)){eisen(tr,at(wo(i)),t==='drop'?.8:.5,sd());kettenT.push([at(wo(i)),.8]);}
  }
  // ── Aufbau: der Wirbel wird dichter, das Rauschen steigt. In der Langeweile passiert nichts ──
  const rausch=(a,e,v)=>{const f=filter(.35),r=zufall(s0+5),x=at(a),y=at(e);for(let i=x;i<y;i++){const u=(i-x)/(y-x);tr[i]+=v*u*u*f(r()*2-1,300+(k.dunkel?2600:4400)*u*u).b*Math.min(1,(y-i)/300);}};
  const roll=(a,e,v)=>{for(let b=a;b<e-.1;){const u=(b-a)/(e-a);hand(tr,at(b),v*(.35+.65*u),sd(),.045);if(rahmen)tak(tr,at(b),.4*u,sd());spiel.G.push([at(b)/SR,.6]);b+=u<.4?1:u<.75?.5:.25;}};
  const auf=S.teile.find(x=>x[0]==='aufbau');if(auf&&!oed){const a=auf[1]*4,e=teilEnde(a);roll(a,e,.24);rausch(a+4,e,.13);}
  // ── Der Weg zum Drop ──
  if(q.weg==='wirbel'){if(oed)for(let b=wegAb;b<pe-1;b+=1)loeffel(tr,at(b),.4,sd());else{roll(wegAb,pe-.5,.4);rausch(wegAb,pe-.4,.2);}for(let b=wegAb;b<pe-1;b++)spiel.G.push([at(b)/SR,.7]);}
  else if(q.weg==='stille'){loeffel(tr,at(pe-2),.5,sd());spiel.G.push([at(pe-2)/SR,.4]);}
  else if(q.weg==='schnarchen')schnarch(tr,at(wegAb-.4),at(pe-2.7)-at(wegAb-.4),2.2);
  else{for(let b=wegAb;b<Math.min(wegAb+3,pe-3);b++)trommle(b,1.12);eisen(tr,at(Math.min(wegAb+3,pe-3)),1.2,sd());kettenT.push([at(Math.min(wegAb+3,pe-3)),1]);}      // falscher Drop: er fällt über die eigenen Füße
  const falschBis=q.weg==='falsch'?Math.min(wegAb+3,pe-3):0;
  // Eisen und Blech, wenn der Drop einschlägt
  for(const x of S.teile)if(x[0]==='drop'){if(!oed)hat(tr,at(x[1]*4),k.dunkel?.16:.28,.42,sd());eisen(tr,at(x[1]*4),1.3,sd());kettenT.push([at(x[1]*4),1]);}
  // Schnarchen: leise am Anfang und Ende, in der Langeweile ist es das führende Instrument
  const singtD=(a,e)=>q.zeilen.some((z,i)=>B.wer[i].includes('D')&&z.ab<e&&z.ab+z.ende>a);
  schnarch(tr,at(0),at(7)-at(0),1.1);if(!oed)schnarch(tr,at(ende-2.2),n-at(ende-2.2),1.2);
  else for(let b=8;b<ende;b+=8)if(!singtD(b,b+6)&&!(b>=pa-6&&b<pe))schnarch(tr,at(b),at(b+7.5)-at(b),2.2);
  topf(tr,at(ende-1),.8,sd());spiel.G.push([at(ende-1)/SR,.8]);
  // ── Bass ──
  const spielt=(b,t)=>t==='pause'?b>=wegAb&&b<falschBis:b<worte+.5&&!(t==='intro'&&b<4&&!oed)&&!(t==='aufbau'&&!oed&&teilEnde(b)-b<=4);
  {const muster=k.bass[q.bass],hart=k.basston==='hart',tiefe=k.basston==='tief',f=filter(hart?.42:.7),lp=tief(hart?3000:1500);let p=0;
   for(let i=0;i<ende*4;i++){const z=muster[i%16],b=i/4,t=teilBei(S,b);if(z==='.'||z==='-'||!spielt(b,t))continue;let l=1;while(muster[i%16+l]==='-')l++;
    const c=akkordBei(S,b),m=28+(grund(c)+8)%12+({0:0,3:moll(c)?3:4,5:7,8:12})[z],a=at(wo(i)),e=Math.min(n-a,at(wo(i)+l/4-.02)-a),v=(t==='drop'?1:.85)*(tiefe?.95:.8);
    for(let j=0;j<e;j++){const s=j/SR,h=Math.min(1,j/60,(e-j)/200);p=(p+hz(m)/SR)%1;const w=saege(p,hz(m)/SR),y=f(hart?w:.55*w+.45*Math.sin(TAU*p),hart?130+1300*Math.exp(-s/.06):tiefe?160+260*Math.exp(-s/.3):200+800*Math.exp(-s/.08)).l;ton[a+j]+=v*h*(lp(Math.tanh((hart?1.8:1.2)*y))*.4+.34*Math.sin(TAU*p));}
    if(q.rollen.bass!=='G')spiel[q.rollen.bass].push([a/SR,v]);}}
  // ── Führendes Instrument und Begleitung ──
  const klang=self.AT3STIL.spielleute.klang,mel=new Float32Array(n),nahe=(m,lo)=>{while(m<lo)m+=12;while(m>=lo+12)m-=12;return m;};
  const stufe=(c,z)=>({1:0,3:moll(c)?3:4,5:7,8:12,9:moll(c)?15:16,c:19})[z];
  const instrument=w=>q.spieler[w]||(w==='T'?'laute':'harfe'),zupf=[[],[]];
  function note(w,b,l,m,v){const ins=instrument(w),a=at(b),e=Math.min(n-1,at(b+l));if(e-a<400)return;
   if(ins==='floete'){if(singtD(b,b+l))return;const h=nahe(m,65);klang.halte(mel,klang.ROHR,a,e-300,hz(h),.34*v,SR*.03,SR*.04,SR,12);}
   else if(ins==='drehleier'){const t0=a;klang.halte(mel,klang.SAITE,a,e-150,hz(nahe(m,57)),.3*v,500,700,SR,5,i=>.65+.5*Math.exp(-(i-t0)/(SR*.06)));}
   else zupf[ins==='laute'?0:1].push({track:ins==='laute'?0:1,at:a,end:Math.min(n,e+(l>=1?SR*.5|0:SR*.12|0)),midi:ins==='leier'?nahe(m,45):m,velocity:Math.min(1,v),seed:sd()});
   spiel[w].push([a/SR,Math.min(1,v)]);}
  const F=q.rollen.fuehrung,riff=k.riff[q.riff];
  for(let i=0;i<ende*4;i++){const b=i/4,t=teilBei(S,b),rel=i-teilAb(S,b)[1]*16,z=riff[(rel%32+32)%32];
   if(t==='pause'){if(b<wegAb&&i%2===0&&(!oed||i%8===0)){const c=akkordBei(S,b),L=['1','5','8','9','8','5','3','5'];note(F,b,1.4,57+(grund(c)+3)%12-(grund(c)+3>=12?0:0)+stufe(c,L[i/2%8])-12,.6);}if(!(b>=wegAb&&b<falschBis))continue;}
   if(z==='.'||z==='-'||b>=worte+.5||(t==='halb'&&rel%32>15))continue;if(t==='strophe'&&q.klang!=='langeweile'&&rel%32<16&&q.klang!=='alltag')continue;      // in der Strophe antwortet es nur
   let l=1;while(riff[(rel%32+l)]==='-')l++;const c=akkordBei(S,b),g=45+(grund(c)+3)%12;
   note(F,wo(i),Math.max(l,1.6)/4,g+stufe(c,z),t==='drop'||t==='zwischen'?1:t==='aufbau'?.8:.6);}
  // Begleitung: Harfe in Sechzehnteln oder gehaltene Drehleier, je nachdem wer frei ist
  const frei=['T','D'].filter(w=>w!==F&&!(w==='D'&&oed));
  for(const w of frei){const ins=instrument(w);if(ins==='harfe'&&q.klang!=='niederlage')for(let i=0;i<ende*4;i++){const b=i/4,t=teilBei(S,b);if(t==='pause'||t==='intro'&&b<4||b>=worte||t==='strophe'&&i%2||t==='aufbau'&&teilEnde(b)-b<=2)continue;const c=akkordBei(S,b),L=q.riff?'1589c985':'18598c59';note(w,b,.24,45+(grund(c)+3)%12+stufe(c,L[i%8])+(t==='drop'?12:0),t==='drop'?.6:.4);}
   else if(ins==='floete')for(let b=4;b<worte;b+=4){const t=teilBei(S,b);if(t==='drop'||t==='zwischen')for(const [o,l,z] of [[0,1,'5'],[1.5,.5,'8'],[2,1.5,'3']])note(w,b+o,l,57+(grund(akkordBei(S,b))+3)%12+stufe(akkordBei(S,b),z),.7);}
   else if(ins==='harfe')for(let b=8;b<worte;b+=2){if(teilBei(S,b)==='pause')continue;const c=akkordBei(S,b);note(w,b,1.8,45+(grund(c)+3)%12+stufe(c,b%4?'5':'1'),.5);}}
  // Der Schluss: ein letzter Akkord, ganz lang
  {const c=akkordBei(S,worte);for(const z of ['1','5','8',...(oed?[]:['9'])])note(F,worte,6,45+(grund(c)+3)%12+stufe(c,z),.7);}
  for(const h of [0,1])if(zupf[h].length){const x=AstraBand.render({length:n,events:zupf[h].sort((a,b)=>a.at-b.at)},h),hart=k.basston==='hart',f=filter(.8);for(let i=0;i<n;i++)mel[i]+=(hart?.5*Math.tanh(5*f(x[i],3400).l)+.8*x[i]:2.6*x[i]);}
  pegle(mel,oed?.34:.5);
  if(k.dunkel){const a=tief(k.dunkel),b=tief(k.dunkel);for(let i=0;i<n;i++)mel[i]=b(a(mel[i]))*1.15;}
  // ── Pumpen und mischen ── jeder Schlag drückt Bass und Saiten weg, vor dem Drop ist einen Atemzug lang Luft
  const tiefe=k.basston==='hart'?.8:.55,luftAb=at(pe-.45),luftBis=at(pe)-60,rein=hoch(20);let j=0,lt=1,zl=1;
  for(let i=0;i<n;i++){while(j+1<kicks.length&&kicks[j+1]<=i)j++;const s=(i-kicks[j])/SR,g=s>=0&&s<.6?1-tiefe*Math.exp(-((s/.12)**2)):1;if(i%64===0){const t=teilBei(S,Math.max(0,(i-VOR)/SR*S.bpm/60));zl=t==='drop'?1.3:t==='pause'?.95:t==='strophe'||t==='halb'?.68:.85;}lt+=(zl-lt)*.002;
   const l=i>luftAb&&i<luftBis?Math.max(0,1-(i-luftAb)/1600):1,x=(ton[i]*g*1.05+mel[i]*(.35+.65*g)*(q.klang==='gross'?1.15:1))*lt*B.platz(i);mix[i]+=rein(l*(.62*x+.5*tr[i]));}
 }

 // ---------- Death Metal („Cold Soup“) ----------
 // Laute = zwei tief gestimmte verzerrte Gitarren (tiefste Saite H), Kessel = Doppelbass-Trommel in Sechzehnteln, Kette = Snare und Becken, dazu ein knurrender Bass. Im Refrain öffnet sich alles und Dormius' Harfe klingt darüber.
 // Muster je Takt in Sechzehnteln: Zahl = Halbtöne über H, x = Saite mit der Hand gedämpft, . = Pause. Ab dem Teil „stille“ ist die Musik ganz weg, dort spricht nur noch einer.
 const trampel=schlagzeug('dm',.17,(x,s)=>{const r=zufall(s),a=tief(3600);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=(50+135*Math.exp(-t/.013))/SR;x[i]=(.95*Math.tanh(1.8*Math.sin(TAU*p))*Math.exp(-t/.05)+.8*a(r()*2-1)*Math.exp(-t/.0035))*Math.min(1,i/12,(x.length-i)/500);}});
 function death(S,B,seed){
  const {n,at,mix,spiel,kettenT}=B,tr=new Float32Array(n),git=new Float32Array(n),bass=new Float32Array(n),s0=seed>>>0,H=35,ende=S.takte*4,stille=S.teile.find(x=>x[0]==='stille')[1]*4;let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0;
  const R=S.riff,wurzel=c=>H+(grund(c)-11+12)%12,teilEnde=b=>{for(const x of S.teile)if(x[1]*4>b)return x[1]*4;return ende;};
  const pick=(b,len,m,v,zu,quint)=>{const a=at(b),z=at(b+len)-a;for(let k=0;k<2;k++)(quint?[0,7,12]:[0]).forEach((q,j)=>saite(git,a+k*170+j*30,z-(zu?60:10),m+q+(k?.05:-.04),v*[1,.85,.65][j],zu?.1:quint?2.4:.8,zu?.18:.06,sd()));};
  // Bass: Sägezahn durch ein Filter, übersteuert, damit man ihn auch auf dem Handy knurren hört
  {const f=filter(.45),lp=tief(1500);let p=0;B.knurr=(b,len,m,v)=>{const a=at(b),z=Math.min(n-a,at(b+len)-a);for(let i=0;i<z;i++){const t=i/SR,u=hz(m)/SR;p=(p+u)%1;const y=saege(p,u);bass[a+i]+=v*Math.min(1,i/50,(z-i)/160)*(.5*Math.sin(TAU*p)+.62*lp(Math.tanh(2.4*f(y,320+1100*Math.exp(-t/.07)).l)));}};}
  const kick=(b,v)=>{trampel(tr,at(b),v,sd());spiel.G.push([at(b)/SR,Math.min(1,v)]);},snare=(b,v)=>{hand(tr,at(b),v,sd(),.06);topf(tr,at(b),v*.5,sd());kettenT.push([at(b),Math.min(1,v*1.4)]);};
  for(let k=0;k<S.takte;k++){
   const b=k*4,[t,t0]=S.teile.filter(x=>x[1]<=k).at(-1);if(b>=stille)break;const rel=k-t0,letzter=b+4===teilEnde(b);
   if(t==='zaehlen'){for(let i=0;i<4;i++){loeffel(tr,at(b+i),.8,sd());spiel.G.push([at(b+i)/SR,.7]);}continue;}
   if(rel===0){hat(tr,at(b),.32,.5,sd());eisen(tr,at(b),.7,sd());kettenT.push([at(b),1]);}
   if(t==='rasen'||t==='strophe'){
    const Z=R[t][rel%R[t].length];
    for(let i=0;i<16;i++){const z=Z[i];if(z==='.')continue;const zu=z==='x',m=H+(zu?0:parseInt(z,36));pick(b+i/4,.25,m,zu?.75:1,zu);B.knurr(b+i/4,.24,m,i%4?.7:.9);if(i%2===0)spiel.T.push([at(b+i/4)/SR,zu?.6:1]);}
    for(let i=0;i<16;i++)if(!(letzter&&i>11))kick(b+i/4,i%4===0?.9:.66);
    // Rasen: Snare auf jedem Achtel dazwischen. Unter dem Gesang nur auf der Zwei und Vier, damit man die Worte versteht
    if(t==='rasen')for(let i=0;i<8;i++){if(!(letzter&&i>5))snare(b+i/2+.25,.36);hat(tr,at(b+i/2),.13,.03,sd());}
    else for(let i=0;i<4;i++){snare(b+i+.5,i%2?.42:.3);hat(tr,at(b+i),.12,.03,sd());}
   }else if(t==='refrain'){
    // Wo Dormius singt, bleibt fast nur die Harfe über liegenden Akkorden; wo Tullius ruft, schlägt alles wieder zu
    const m=wurzel(akkordBei(S,b)),zart=rel%4<3;pick(b,zart?4:2,m,zart?.5:1,false,true);B.knurr(b,3.9,m,zart?.5:.95);spiel.T.push([at(b)/SR,zart?.6:1]);
    if(zart){kick(b,.6);snare(b+2,.2);for(const q of [0,1,2,3])hat(tr,at(b+q),.07,.05,sd());}
    else{pick(b+2,2,m,1,false,true);spiel.T.push([at(b+2)/SR,1]);hat(tr,at(b),.28,.5,sd());for(let i=0;i<16;i++)if(!(letzter&&i>11))kick(b+i/4,i%4===0?.9:.6);for(const q of [1,2,3])if(q<3||!letzter)snare(b+q,.45);}
   }else if(t==='langsam'){
    // Halb so schnell und schwer: lange Akkorde, die Snare kommt erst im nächsten Takt
    for(const [o,l,d] of R.langsam[rel%2]){pick(b+o,l,H+d,1.05,false,true);B.knurr(b+o,l*.96,H+d,1);kick(b+o,1);spiel.T.push([at(b+o)/SR,1]);}
    if(rel%2){snare(b,.75);hat(tr,at(b),.2,.35,sd());for(let i=8;i<16;i++)if(!letzter||i<12)kick(b+i/4,.55);}else{hat(tr,at(b),.22,.35,sd());hat(tr,at(b+2),.13,.2,sd());}
   }else if(t==='ende'&&rel===0){pick(b,7.6,H,1.1,false,true);B.knurr(b,7,H,.95);kick(b,1);snare(b,.6);spiel.T.push([at(b)/SR,1]);}
   if(letzter&&t!=='ende')for(let i=0;i<4;i++){snare(b+3+i/4,.3+.07*i);kick(b+3+i/4,.6);}
  }
  amp(git,4.2);
  // Harfe, nur im Refrain: Achtel über den Akkord
  const ev=[];for(const [t,t0] of S.teile)if(t==='refrain')for(let i=0,b=t0*4;b<teilEnde(t0*4);i++,b+=.5){const c=akkordBei(S,b),g=59+(grund(c)-11+12)%12-(grund(c)%12>=5&&grund(c)!==11?12:0),k=[0,7,12,moll(c)?15:16,19,moll(c)?15:16,12,7][i%8];ev.push({track:1,at:at(b),end:at(b+1.5),midi:g+k,velocity:i%4?.65:.9,seed:sd()});spiel.D.push([at(b)/SR,i%4?.6:1]);}
  const h=AstraBand.render({length:n,events:ev},1),rein=hoch(30),aus=at(stille-.1)-1900,teilG={rasen:1,strophe:.68,refrain:.8,langsam:.9,ende:1};let g=1,ziel=1;
  for(let i=0;i<n;i++){if(i%64===0){const b=Math.max(0,(i-VOR)/SR*S.bpm/60),x=S.teile.filter(y=>y[1]*4<=b).at(-1);ziel=x[0]==='refrain'&&(Math.floor(b/4)-x[1])%4<3?.42:teilG[x[0]]||1;}g+=(ziel-g)*.002;const pl=B.platz(i),leer=i<aus?1:Math.max(0,1-(i-aus)/1900);
   mix[i]+=leer*rein(.21*git[i]*g*pl+.3*bass[i]*(.6+.4*pl)+2.4*h[i]+.44*tr[i]*(.72+.28*pl));}
 }
 // Weinerlich: die Stimme zittert in der Tonhöhe und bricht kurz ein, mal mehr, mal weniger
 function weint(x){const y=new Float32Array(x.length);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,s=.5+.5*Math.sin(TAU*.9*t);p+=TAU*(6.1+.8*Math.sin(3*t))/SR;const q=i-150-(34+58*s)*(1+Math.sin(p)),j=Math.floor(q),f=q-j;y[i]=(j<0?0:x[j]+((x[j+1]||0)-x[j])*f)*(1-(.12+.24*s)*(.5+.5*Math.sin(p+1.2)));}return y;}
 // Gleichmäßig laut: laute Töne etwas zurück, leise Mitlaute nach vorn, damit kein einzelner Ton heraussticht
 function eben(a){const h=tief(9),x=a.data;let e=0,c=0;const y=x.map(v=>{const n=h(Math.abs(v)*a.g);return v/(.03+n)**.78;});for(const v of y)if(Math.abs(v)>.01){e+=v*v;c++;}const g=c?.125/Math.sqrt(e/c)/a.g:1;return y.map(v=>v*g);}
 // Kirchenhall für die eine schöne Stimme: vier Kammfilter und zwei Allpässe, 1,6 s Ausklang
 function halle(x){
  const n=x.length+SR*1.6|0,y=new Float32Array(n),lp=tief(3800),ein=hoch(250);
  for(const [d,k] of [[1187,.8],[1321,.785],[1453,.77],[1609,.755]]){const r=new Float32Array(d);let s=0;for(let i=0,j=0;i<n;i++){const v=r[j];s+=.35*(v-s);r[j]=(i<x.length?x[i]:0)+k*s;y[i]+=.25*v;if(++j===d)j=0;}}
  for(const d of [223,77]){const r=new Float32Array(d);for(let i=0,j=0;i<n;i++){const v=r[j],e=y[i]+.6*v;r[j]=e;y[i]=v-.6*e;if(++j===d)j=0;}}
  for(let i=0;i<n;i++)y[i]=lp(ein(y[i]))*Math.min(1,(n-i)/3000);return y;
 }

 // ---------- Growl und Sprechen (nur Death Metal, fx „growl“ und „rede“) ----------
 // Growl: Astra spricht die Zeile auf einem tiefen, fast festen Ton, mit halb so schnell flatternden Taschenfalten und viel Atem im Rachen; danach Übersteuern und Klarheit in den Mitten, damit man die Worte versteht.
 // Rede: Astras eigene Sprechmelodie, höflich und trocken. Für die Dauer der Zeile gibt es eine Rolle mehr, danach ist die Besetzung wieder wie vorher.
 const RACHEN={growl:{pitch:92,size:1.08,rough:.22,growl:0,slur:0,breath:.12,fx:[1,1,1],creak:0,presence:.9,oq:.4},rede:{pitch:104,size:1,rough:.03,growl:0,slur:0,breath:.06,fx:[1,1,1],creak:0,presence:.8,oq:.44},fluester:{pitch:112,size:1,rough:0,growl:0,slur:0,breath:.1,fx:[1,1,1],creak:0,presence:1,oq:.5}};
 function rachen(z,v,seed){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,tiefe=z.fx==='growl',l=z.s.lines[0],singer={role:'rachen',accent:z.s.singer.accent,power:'normal'};
  E.PRESETS.rachen={...E.PRESETS[v.role],role:'rachen',...RACHEN[z.fx]};E.ORDER.push('rachen');
  X.shape=(T,rows,segs,f,voice)=>{
   const rede=T.f0.slice(0,T.n);form(T,rows,segs,f,voice);if(z.fx==='fluester')for(let i=0;i<T.n;i++){T.AH[i]+=.34*T.AV[i];T.AV[i]=0;}const N=rows.filter(r=>r.kind==='note'),h=Array.from(rede).filter((_,i)=>i%10===0&&T.AV[i]>.2).sort((a,b)=>a-b),mitte=h[h.length>>1]||104;let j=0;
   for(let i=0;i<T.n;i++){const t=i*.001;while(j+1<N.length&&t>=N[j+1].t0)j++;const r=N[j],w=r?t-r.v0:0;
    if(tiefe){T.f0[i]=T.clockF0[i]=r.hz*2**((1.6*Math.exp(-Math.max(0,w)/.05)-1.5*Math.min(1,Math.max(0,w)/1.2))/12);T.SUB[i]=.75;T.CHA[i]=.5;T.BR[i]=.5;T.AV[i]*=1.05;}
    else T.f0[i]=T.clockF0[i]=108*2**(Math.max(-7,Math.min(9,1.25*12*Math.log2(Math.max(40,rede[i])/mitte)))/12);}};
  let a;try{const p=zerlege(l.text,{},singer);a=AstraGesang.phrase({bpm:z.s.bpm,transpose:0,singer},{text:l.text,split:p.split,chords:'',events:l.events},p,0,{...X.defaults,slide:false,vibrato:false,link:false,soft:false,air:false},false);}
  finally{X.shape=form;delete E.PRESETS.rachen;E.ORDER.splice(E.ORDER.indexOf('rachen'),1);}
  const x=a.data,unten=hoch(tiefe?85:110),mitten=hoch(1300),oben=tief(tiefe?5200:6500),oben2=tief(6000),spitz=tief(4300),huelle=tief(24),nach=hoch(75),r=zufall(seed);let e=0,c=0,ph=0,f=31;
  for(let i=0;i<x.length;i++){let y=unten(x[i]);
   if(tiefe){if((ph+=f/SR)>=1){ph-=1;f=31*(1+.24*(r()-.5));}y*=.4+.85*Math.sin(Math.PI*ph)**2;}      // die Taschenfalten: langsames, unregelmäßiges Rattern
   y+=(tiefe?2.6:.9)*oben(mitten(y));const n=huelle(Math.abs(y));y/=(.03+n)**.55;x[i]=y;}
  for(const y of x)if(Math.abs(y)>.03){e+=y*y;c++;}const g=c?.16/Math.sqrt(e/c):1;e=0;c=0;
  for(let i=0;i<x.length;i++){x[i]=nach(oben2(tiefe?spitz(Math.tanh(3.1*g*x[i]+.12)-.119):Math.tanh(1.3*g*x[i])/1.2));if(Math.abs(x[i])>.01){e+=x[i]*x[i];c++;}}
  return{data:x,rows:a.rows,mouth:a.mouth,g:c?.125/Math.sqrt(e/c):1};
 }

 // ---------- Singen ----------
 // Eine Zeile einer Stimme, für sich gerechnet. Kommt sie noch einmal vor, wird sie nur kopiert.
 function vorbereite(S,lied,st,stimmen,nurT){
  if(lied.zeilen.length!==S.zeilen.length)throw Error('This tune needs '+S.zeilen.length+' lines');
  StimmeEN.setAccent(st.accent);
  return S.zeilen.map((q,i)=>{
   const z=lied.zeilen[i],text=singbar(z.text),p=zerlege(text,S.q?z:{},{role:st.role,accent:st.accent,power:'normal'}),wer=nurT?['T']:werVon(z);if(S.q)q={...q,noten:passend(q.noten,p.groups.length)};
   if(p.groups.length!==q.noten.filter(x=>x.midi).length)throw Error('Notes do not fit: '+z.text);
   const summe=q.noten.reduce((a,x)=>a+x.b,0),rest=Math.ceil(summe)-summe,events=q.noten.map(x=>({kind:x.midi?'note':'rest',midi:x.midi||50,ticks:Math.round(480*x.b)}));
   if(rest>.2)events.push({kind:'rest',midi:50,ticks:Math.round(480*rest)});else if(rest)events.at(-1).ticks+=Math.round(480*rest);
   const laenge=Math.ceil(summe),chords=Array.from({length:laenge},(_,b)=>akkordBei(S,q.ab+b)).join(' ');
   return{wer,art:z.art==='ruf'?'ruf':wer.length>1?'zusammen':'solo',ab:q.ab,laenge,fx:q.fx||'',kraft:q.kraft,mehr:q.laut,
    s:{title:'Skeleton Crew',version:1,ppq:480,meter:4,unit:4,bpm:S.bpm,transpose:0,singer:{role:st.role,accent:st.accent,power:'normal'},lines:[{text,split:p.split,chords,events}]}};
  });
 }
 function stimmeVon(P,w,p,stimmen,vorrat){
  const kraft=P.kraft||stimmen[w].power,k=JSON.stringify([w,p.mode,p.octave,kraft,P.s.lines]);if(vorrat.has(k))return vorrat.get(k);
  const s={...P.s,singer:{...P.s.singer,power:kraft},ensemble:[p]},a=AstraEnsemble.render(s,{},null,false,WER.indexOf(w)),x={data:a.data,rows:a.singers[0].rows,mouth:a.singers[0].mouth,kraft};
  // Kräftige und leise Stimmen kommen verschieden laut heraus: auf gleiche mittlere Lautheit bringen
  let e=0,c=0;for(const y of x.data)if(Math.abs(y)>.01){e+=y*y;c++;}x.g=c?.125/Math.sqrt(e/c):1;
  vorrat.set(k,x);return x;
 }
 async function singe(d,M,t0){
  const {id,lied,seed}=d,nurT=!!d.nurT,name=String(d.melodie||lied.melodie),S=lied.stueck?baue(await hole(),lied):stueck(await hole(),name),st=M.stimmen[d.stimme]||M.stimmen[M.stimme],cast=AstraGesang.cast(),stimmen={};
  for(const w of WER){const q=w==='T'?st:M.trio[w].stimmen[d[w]]||M.trio[w].stimmen[M.trio[w].wahl];stimmen[w]={...cast.find(c=>c.role===q.role),power:q.power};}
  const Z=vorbereite(S,lied,st,stimmen,nurT),at=b=>VOR+Math.round(b*60/S.bpm*SR),n=at(S.takte*4)+(S.nach?Math.round(S.nach*SR):3200),mix=new Float32Array(n),spiel={T:[],G:[],D:[]},kettenT=[];
  if(n>SR*60)throw Error('Song longer than 60 s');
  if(GAST)gastOktave(Z.filter(z=>z.wer.includes('T')).flatMap(z=>z.s.lines[0].events.filter(Partitur.voiced).map(e=>e.midi)));      // BG4: ein Boss singt für Tullius
  // Platz für die Worte: solange gesungen wird, treten Laute und Harfe etwas zurück
  const fenster=Z.map(z=>[at(z.ab),at(z.ab+z.laenge)]);let fi=0,pl=1;
  const platz=i=>{if(!i){fi=0;pl=1;}while(fi<fenster.length-1&&i>=fenster[fi][1])fi++;const ziel=i>=fenster[fi][0]-900&&i<fenster[fi][1]?.66:1;return pl+=(ziel-pl)*.0009;};
  await luft();if(weg.delete(id))return;
  if(S.q)holeStil('spielleute');
  const B={n,at,mix,spiel,kettenT,platz,wer:Z.map(z=>z.wer)};
  (S.q?kampf:S.stil==='rock'?rock:S.stil==='punk'?punk:S.stil==='metal'?metal:S.stil==='death'?death:techno)(S,B,(seed>>>0)+17);
  await luft();if(weg.delete(id))return;
  const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.05);
  for(const w of WER)spiel[w]=ordne(spiel[w]);
  const schlag=ordne([...spiel.T.map(([a,v])=>[a,v,0]),...kettenT.map(([a,v])=>[a/SR,0,v])]);
  const base=Z.map(z=>at(z.ab)-VOR),grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n];
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:S.bpm,melodie:name,stimme:st.role,vor:VOR/SR,taktS:240/S.bpm,schlag,start:grenze.slice(0,-1).map(x=>x/SR),zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t0,
   mehr:!nurT,nurT,spiel,wer:Z.map(z=>z.wer),teile:S.teile.map(([k,b])=>[k,at(b*4)/SR]),rollen:{T:stimmen.T.role,G:stimmen.G.role,D:stimmen.D.role},...(B.rufe?{rufe:B.rufe}:{})}});      // rufe: Maul des Hundes, siehe gesang.js
  const vorrat=new Map(),dazu=(x,g,a,schritt=1)=>{const m=Math.min(Math.floor((x.length-2)/schritt),n-a);for(let i=0;i<m;i++){const p=i*schritt,j=p|0;mix[a+i]+=g*(schritt===1?x[j]:x[j]+(x[j+1]-x[j])*(p-j));}};
  for(let k=0;k<Z.length;k++){
   await luft();if(weg.delete(id))return;
   const t1=performance.now(),z=Z[k],b=base[k],letzte=k===Z.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,muender={},lage={};let silben=null;
   const mundN=Math.ceil(((letzte?n:base[k+1]+VOR)-b)/SR/.02)+1,mund=new Uint8Array(mundN);
   StimmeEN.setAccent(st.accent);
   const kehle=RACHEN[z.fx];
   for(const {w,p,haupt} of kehle?z.wer.map((w,i)=>({w,haupt:!i})):lagen(z.s,AstraEnsemble.timeline(z.s),0,0,z.wer,S.hoch?{...stimmen,T:{...stimmen.T,high:S.hoch}}:stimmen,S.chor)){
    const a=kehle?rachen(z,stimmen[w],(seed>>>0)+k*131):stimmeVon(z,w,p,stimmen,vorrat),m=z.wer.length,g=1.38*a.g*[1,.8,.68][m-1]*(m>1?(haupt?1.12:.88):1)*({T:1,G:1.08,D:1}[w])*(z.mehr||1);
    const ton=S.stil==='punk'?(a.rotz=a.rotz||rotz(a.data)):z.fx==='schrei'?a.data.map(x=>.42*Math.tanh(3.4*a.g*x)/a.g):z.fx==='hall'?eben(a):z.fx==='weint'?weint(a.data):a.data;
    dazu(ton,g*(S.stimme?.[teilBei(S,z.ab)]||1),b);
    if(z.fx==='hall')dazu(halle(ton),g*.5,b);
    if(z.fx==='menge'){dazu(a.data,g*.36,b+560,1.007);dazu(a.data,g*.3,b+930,.9935);}                                          // klingt nach einer ganzen Kneipe
    if(z.fx==='halle')for(const [s,v,t] of [[.043,.2,1],[.097,.17,1],[.171,.13,1.002],[.29,.1,.998],[.43,.06,1]])dazu(a.data,g*v,b+Math.round(s*SR),t);                       // steht in einer großen Halle
    if(z.fx==='echo'){const e=at(.75)-VOR;for(let j=1;j<4;j++)dazu(a.data,g*.36**j,b+e*j);}
    const mu=muender[w]=new Uint8Array(mundN);for(const x of a.mouth){const j=Math.round(x.t/.02);if(j>=0&&j<mundN){mu[j]=Math.round(255*Math.max(0,Math.min(1,x.o)));if(mu[j]>mund[j])mund[j]=mu[j];}}
    const y=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+b/SR,r.t1+b/SR,r.txt,r.note]);lage[w]=y.map(x=>x[3]);if(haupt)silben=y;
   }
   const aus=new Int16Array(bis-von),G=S.laut;
   for(let i=0;i<aus.length;i++){let x=deckel(G*mix[von+i]);if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&aus.length-i<=BLENDE)x*=(aus.length-i-.5)/BLENDE;if(letzte)x*=Math.min(1,(aus.length-1-i)/1600);aus[i]=Math.round(x*32767);}
   self.postMessage({id,stueck:{k,pcm:aus,mund,stimmen:muender,mund0:b/SR,silben,lage,ms:performance.now()-t1}},[aus.buffer,mund.buffer,...Object.values(muender).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,baue,passend,rachen,klang:{filter,tief,hoch,zufall,hz,saite,saege,schlagzeug,bummH,bummW,hat,loeffel,topf,eisen,dum,tak,schnarch}};   // klang: dieselben Klänge für rap.js (BD17)
})();
