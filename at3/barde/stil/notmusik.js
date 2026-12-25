// WAS DIE DATEI TUT: Klangstil „Notmusik“ für die Skeleton Crew (BD21, BARDE_FAHRPLAN.md): Dudelsack aus einer Schweineblase (Dormius), Maultrommel (Gluttonius) und Fidel mit einer einzigen Saite (Tullius).
// Nur im Hintergrundkern, geladen bei "stil":"notmusik" in melodien.json; Anschluss siehe holeStil in gesang-worker.js. Gleicher Seed, gleicher Ton, alles gerechnet, keine Aufnahmen.
// In melodien.json unter band: "spieler":{"T":"fidel"|"leier"|"drehleier","G":"maultrommel"|"rahmentrommel","D":"dudelsack"|"floete"|"harfe"} (was nicht neu ist, spielt stil/spielleute.js, die Harfe kommt aus Astra),
//   "takt" wie bei spielleute, "schlaf":[Zeile, Zeile]: nach dieser Zeile schläft Dormius ein, der Sack jault langsam aus und kommt in der zweiten wieder (nur, wenn Dormius die erste allein singt),
//   "klemmt":Zeile: ab hier steckt die Maultrommel fest und brummt auch, wenn Gluttonius singt, "falsch":1: Strophen vornehm und leise, der Refrain poltert (Wunschlied). Dazu Anteile fidel, maul, sack, harfe, stampf (sonst 1).
// Weich und tief: Jede Stimme geht durch einen Tiefpass unter 1.700 Hz, kein Ton beginnt hart, die Fidel gleitet statt zu kratzen. Singt Dormius allein, schweigt die Pfeife und nur der Sack brummt weiter; im gemeinsamen Refrain geht sie leise mit.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.spielleute))importScripts('stil/spielleute.js?v=7f5b1405');
if(!self.AT3STIL.shanty)importScripts('stil/shanty.js?v=7f5b1405');
(()=>{
 const TAKT=1920,{tiefpass}=self.AT3STIL.spielleute.klang,{zufall,stampf}=self.AT3STIL.shanty.teile,{sin,exp,min,max,floor,PI,abs}=Math,hz=m=>440*2**((m-69)/12),glatt=u=>{u=max(0,min(1,u));return u*u*(3-2*u);};
 const tafel=r=>{const T=new Float32Array(2049);for(let i=0;i<2049;i++)for(let k=0;k<r.length;k++)T[i]+=r[k]*sin(2*PI*(k+1)*i/2048);return T;};
 const DARM=tafel(Array.from({length:12},(_,k)=>1/(k+1)**1.25)),ROHR=tafel(Array.from({length:12},(_,k)=>(k%2?.6:1)/(k+1)**.95)),SINUS=tafel([1]);
 const lies=(T,p)=>{const q=p*2048,j=q|0;return T[j]+(q-j)*(T[j+1]-T[j]);};
 // Resonanz des Kastens (zweipolig), gibt der Saite Holz
 function kasten(x,f,q,g,SR,out){const r=exp(-PI*f/q/SR),a=2*r*Math.cos(2*PI*f/SR),b=r*r,e=(1-r)*g;let y=0,z=0;for(let i=0;i<x.length;i++){const v=e*x[i]+a*y-b*z;z=y;y=v;out[i]+=v;}}

 // ---------- Fidel ---------- eine Saite, ein Finger: Töne [von, bis, midi, Stärke] in Abtastwerten, dazwischen gleitet er; der Bogen setzt weich an und wechselt mit einem kleinen Atem
 function fidel(L,n,SR,z){
  const x=new Float32Array(n);let p=0,m=L.length?L[0][2]:57,g=0,y=0,w=0;L.sort((a,b)=>a[0]-b[0]);
  L.forEach(([a,e,ziel,v],k)=>{
   const naechst=L[k+1]?L[k+1][0]:n,bis=min(n,max(e,naechst-e<SR*.05?naechst:e)),von=m,neu=a>(L[k-1]?L[k-1][1]:-1e9)+SR*.05,L1=neu?SR*.05:SR*.085;
   for(let i=max(0,a);i<bis+SR*.09&&i<min(n,naechst);i++){
    const j=i-a,u=j/L1,beb=.16*glatt((j/SR-.18)/.35)*sin(2*PI*4.7*i/SR);m=neu?ziel-.55*(1-glatt(u)):von+(ziel-von)*glatt(u);
    const soll=i<bis?v*(.55+.45*glatt(j/(.13*SR)))*(1-.25*glatt((i-bis+.12*SR)/(.12*SR))):0;g+=(soll-g)*(soll>g?.0012:.0009);
    p+=hz(m+beb)/SR;p-=p|0;y+=.09*(z()-.5-y);w+=.02*(y-w);x[i]+=g*(lies(DARM,p)+.5*(y-w));}
   m=ziel;});
  tiefpass(x,1500,SR);const o=x.map(v=>.55*v);kasten(x,262,5,.9,SR,o);kasten(x,430,6,.7,SR,o);kasten(x,760,7,.35,SR,o);return tiefpass(o,1700,SR);
 }

 // ---------- Maultrommel ---------- eine Zunge brummt tief, der Mund davor formt den Ton: Obertöne unter einer wandernden Resonanz
 function boing(out,at,midi,v,f0,f1,sek,eng,SR){
  const f=hz(midi),K=min(16,floor(1450/f)),n=min(out.length-at,floor(sek*2.6*SR)),A=new Float32Array(K),ph=new Float32Array(K);if(at<0||n<=0)return;
  for(let i=0;i<n;i+=32){
   const t=i/SR,u=min(1,t/sek),F=f0+(f1-f0)*sin(PI*min(1,u*.9+.05)),h=min(1,i/(.006*SR))*exp(-t/(sek*.62))*min(1,(n-i)/(.03*SR));
   for(let k=0;k<K;k++){const d=((k+1)*f-F)/eng;A[k]=v*h*((k===0?.55:k===1?.28:.05)+1.15*exp(-d*d))/(1+.03*k);}
   const fz=f*(1+.012*exp(-t*22));
   for(let k=0;k<K;k++){const s=(k+1)*fz/SR,a=A[k];if(a<1e-4){ph[k]=(ph[k]+32*s)%1;continue;}let p=ph[k];for(let j=0;j<32&&i+j<n;j++){out[at+i+j]+=a*lies(SINUS,p);p+=s;if(p>=1)p-=1;}ph[k]=p;}
  }
 }

 // ---------- Dudelsack ---------- druck(i) → [Halbtöne, Stärke]: beim Anblasen kommt der Ton von unten, schläft Dormius ein, sinkt er und jault aus
 function druckKurve(n,SR,ab,schlaf){
  const H=new Float32Array(n),V=new Float32Array(n);
  const an=(a,bis)=>{for(let i=max(0,a);i<min(n,bis);i++){const u=(i-a)/(.62*SR);H[i]=-6*(1-glatt(u))**1.4+.05*sin(2*PI*.9*i/SR);V[i]=glatt(u*1.3);}};
  an(ab,schlaf?schlaf[0]:n);
  if(schlaf){const [a,b,c]=schlaf;for(let i=a;i<min(n,b);i++){const u=(i-a)/(b-a),t=(i-a)/SR;H[i]=-11*u**1.55+(.1+.75*u)*sin(2*PI*(2.1*t+.12*t*t))*glatt(u*3);V[i]=(1-u)**.75*glatt((1-u)*9);}an(c,n);}
  const ende=floor(.75*SR);for(let i=max(0,n-ende);i<n;i++){const u=1-(n-i)/ende;H[i]-=4*u*u;V[i]*=1-glatt(u);}
  return{H,V};
 }
 function sackTon(out,a,e,midi,v,D,SR,an,ab,cent){let p=0;a=max(0,a|0);e=min(out.length,e|0);const f=hz(midi+(cent||0)/100)/SR;let ff=f;for(let i=a;i<e;i++){if(!((i-a)&15))ff=f*2**(D.H[i]/12);p+=ff;p-=p|0;const g=v*D.V[i]*min(1,(i-a)/an,(e-i)/ab);if(g>1e-5)out[i]+=g*lies(ROHR,p);}}

 async function band(plan,n0,h){
  const {SR,seed,spielt,at,pegle,schwinge,zeilen}=h,s=h.partitur,b=h.m.band||{},wer=b.spieler||{},z=zufall(Math.imul(seed,1540483477)+2121),n=n0,mix=new Float32Array(n),spiel={T:[],G:[],D:[]},falsch=!!b.falsch,neu=()=>new Float32Array(n);
  const wann=t=>max(0,min(n-1,at(t)+floor(SR*.005*z()))),dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];};
  // Vorhandene Instrumente spielen genau wie im Stil „Spielleute“
  const alt=new Set();if(spielt.has('T')&&/^(leier|drehleier)$/.test(wer.T))alt.add('T');if(spielt.has('G')&&wer.G==='rahmentrommel')alt.add('G');if(spielt.has('D')&&wer.D==='floete')alt.add('D');
  if(alt.size){const r=self.AT3STIL.spielleute.band(plan,n,{...h,spielt:alt});dazu(r.mix,1);for(const w of alt)spiel[w]=r.spiel[w];await h.luft();}
  // Takte mit Akkord, Melodie mit Zeile (−1 = Vorspiel), danach = Takte ohne Gesang nach einer Zeile
  const T=[],melodie=[];let t0=0;
  s.lines.forEach((l,k)=>{const len=l.events.reduce((a,e)=>a+e.ticks,0),N=len/TAKT,A=String(l.chords).trim().split(/\s+/);
   for(let i=0;i<N;i++)T.push({t:t0+i*TAKT,i,a:AstraBand.chord(A[floor(i*A.length/N)],s.transpose),k:k-1,stumm:k===0||i>1,ende:i===1&&k>0,schluss:i===N-1&&k===s.lines.length-1});
   let t=t0;for(const e of l.events){if(e.kind==='note')melodie.push({t,d:e.ticks,m:e.midi+s.transpose,k:k-1});t+=e.ticks;}t0+=len;});
  const refrain=k=>k>=0&&/^(refrain|chorus)$/i.test(zeilen[k].teil||''),singt=(k,w)=>k>=0&&zeilen[k].wer.includes(w),wiegend=b.takt==='schenke'||h.m.schwung>480,zwei=wiegend?640:480;
  const lage=(m,lo)=>{while(m<lo)m+=12;while(m>=lo+12)m-=12;return m;};

  if(spielt.has('T')&&wer.T==='fidel'){
   const L=[],ton=(t,d,m,v)=>{const a=wann(t);L.push([a,at(t+d),m,v]);spiel.T.push([a/SR,min(1,v)]);};let zuletzt=57;
   const nah=a=>{let g=null;for(const m of a.slice(0,3)){for(const q of [lage(m,45),lage(m,45)+12])if(q<=64&&q!==zuletzt&&(g===null||abs(q-zuletzt)<abs(g-zuletzt)))g=q;}return zuletzt=g;};
   for(const q of T){
    const g=lage(q.a[0],45);
    if(q.schluss){ton(q.t,1700,g,.9);continue;}
    if(q.stumm){                                              // Vorspiel und Zwischenspiel: die Saite singt allein, mit Schleifern
     [[0,q.a[2]],[zwei,q.a[1]],[960,q.a[2]],[960+zwei,q.a[0]]].forEach(([u,m],i,A)=>ton(q.t+u,(A[i+1]?A[i+1][0]:TAKT)-u-30,lage(m,50),i%2?.75:1));zuletzt=lage(q.a[0],50);continue;}
    if(refrain(q.k)){const M=melodie.filter(m=>m.t>=q.t&&m.t<q.t+TAKT);if(falsch)[0,480,960,1440].forEach((u,i)=>ton(q.t+u,i%2?260:380,i%2?lage(q.a[2],45):g,i%2?.7:1));else for(const m of M)ton(m.t,min(m.d,q.t+TAKT-m.t)-25,m.m>64?m.m-12:m.m,.8);if(!falsch&&M.length)zuletzt=M.at(-1).m;continue;}
    if(q.ende){ton(q.t,930,nah(q.a),.62);ton(q.t+960,zwei-20,nah(q.a),.75);ton(q.t+960+zwei,960-zwei-20,nah(q.a),.75);}     // Antwort, wenn die Zeile ausklingt
    else{ton(q.t,930,nah(q.a),.6);ton(q.t+960,930,nah(q.a),.6);}
   }
   dazu(pegle(fidel(L,n,SR,z),.2),b.fidel??1);await h.luft();
  }

  if(spielt.has('G')&&wer.G==='maultrommel'){
   const x=neu(),klemmt=b.klemmt??1e9;
   const hieb=(q,u,v,f0,f1,sek,eng=190)=>{const a=wann(q.t+u);boing(x,a,lage(q.a[0],38),v,f0,f1,sek,eng,SR);spiel.G.push([a/SR,min(1,v)]);};
   // Melodieton: der Oberton, der dem Akkordton am nächsten liegt
   const oberton=(q,j)=>{const f=hz(lage(q.a[0],38)),F=hz(lage(q.a[j],67));return f*Math.round(F/f);};
   for(const q of T){
    const g=singt(q.k,'G')&&!q.stumm,r=refrain(q.k);
    if(g&&q.k<klemmt){if(q.ende&&q.k+1===klemmt)hieb(q,1500,.8,300,900,.3);continue;}
    const v=(g?.6:1)*(r?1:falsch?.5:.8);
    if(q.schluss){hieb(q,0,1,260,980,.62);continue;}
    if(q.stumm){[[0,0],[480,2],[720,1],[960,2],[1440,0],[1680,1]].forEach(([u,j],i)=>{const F=oberton(q,j);hieb(q,wiegend&&u%480?u+80:u,i%2?.75:1,F*.85,F,.3,95);});continue;}
    if(falsch&&!r){hieb(q,0,v,240,420,.42);if(q.ende)hieb(q,960,v*.8,240,520,.42);continue;}      // vornehm: nur ein leises Brummen
    [[0,1,260,820],[480,.55,300,520],[720,.6,320,900],[960,.95,260,760],[1440,.6,300,1000],...(r?[[1200,.45,300,600],[1680,.5,340,860]]:[])].forEach(([u,w,f0,f1])=>hieb(q,wiegend&&u%480?u+80:u,v*w,f0,f1,.24));
   }
   spiel.G.sort((a,c)=>a[0]-c[0]);dazu(pegle(tiefpass(x,1500,SR),.24),b.maul??1);await h.luft();
  }

  if(spielt.has('D')&&wer.D==='dudelsack'){
   const x=neu(),p=neu(),erste=T[0],grund=lage(AstraBand.chord(String(h.m.bordun||String(s.lines[0].chords).trim().split(/\s+/)[0]),s.transpose)[0],38);
   // Einschlafen: gegen Ende der Zeile, in der er selbst müde wird, bis kurz in die nächste; geweckt wird er vor seiner eigenen
   let schlaf=null;const S=b.schlaf;if(S&&zeilen[S[0]]&&zeilen[S[1]]&&zeilen[S[0]].wer.join()==='D'){const letzter=T.filter(q=>q.k===S[0]).at(-1),a=at(T.find(q=>q.k===S[0]).t+TAKT+480);schlaf=[a,min(at(letzter.t+TAKT)+floor(.9*SR),a+floor(4.6*SR)),at(T.find(q=>q.k===S[1]).t)];}
   const start=at(erste.t)-floor(.3*SR),D=druckKurve(n,SR,start,schlaf),wach=t=>{const a=at(t);return!schlaf||a<schlaf[0]-800||a>=schlaf[2]-800;};
   // Bordun: Grundton, Oktave und eine leise Quinte, ein Hauch gegeneinander verstimmt
   for(const [m,v,c] of [[grund,.5,0],[grund+12,.42,4],[grund+19,.16,-3]])sackTon(x,max(0,start),n,m,v,D,SR,3000,3000,c);
   if(falsch)for(const q of T){if(q.stumm||refrain(q.k))continue;const a=at(q.t),e=at(q.t+TAKT);for(let i=a;i<e&&i<n;i++)x[i]*=1-.6*min(1,(i-a+(q.i?1e9:0))/3000)*min(1,(e-i+(q.i?0:1e9))/3000);}
   const ton=(t,d,m,v)=>{if(!wach(t))return;const a=wann(t);sackTon(p,a,at(t+d),m,v,D,SR,SR*.028,SR*.04,2);spiel.D.push([a/SR,min(1,v)]);};
   const pfeife=(t,d,m,v)=>{if(d>420){ton(t,70,m+2,v*.55);ton(t+70,d-95,m,v);}else ton(t,d-25,m,v);};      // kleiner Vorschlag, wie ihn Sackpfeifer machen
   for(const q of T){
    if(q.schluss){if(!singt(q.k,'D'))pfeife(q.t,1300,lage(q.a[0],57),.8);continue;}
    if(q.stumm){const M=q.i%2?[[0,480,1],[480,240,0],[720,240,1],[960,480,2],[1440,480,1]]:[[0,480,0],[480,240,1],[720,240,2],[960,480,1],[1440,240,2],[1680,240,1]];for(const [u,d,j] of M)pfeife(q.t+u,d,lage(q.a[j],57),u%960?.75:1);continue;}
    if(singt(q.k,'D')&&!refrain(q.k))continue;
    if(refrain(q.k)){const v=singt(q.k,'D')?.5:.8;for(const m of melodie)if(m.t>=q.t&&m.t<q.t+TAKT)pfeife(m.t,min(m.d,q.t+TAKT-m.t),m.m,v);continue;}      // der volle Sack hält auch, während er mitsingt
    if(wach(q.t+960))for(const u of q.ende||falsch?[0]:[960])spiel.D.push([at(q.t+u)/SR,.35]);      // nur Bild: Er drückt den Sack weiter, sonst setzt er bei langen Tönen ab
    if(falsch)continue;
    if(q.ende){pfeife(q.t+960,240,lage(q.a[1],57),.6);pfeife(q.t+1200,240,lage(q.a[2],57),.6);pfeife(q.t+1440,480,lage(q.a[0],57),.7);}
    else pfeife(q.t,1900,lage(q.a[2],57),.34);
   }
   pegle(tiefpass(x,900,SR),.1);pegle(tiefpass(p,1500,SR),.1);dazu(x,b.sack??1);dazu(p,b.pfeife??1);await h.luft();
  }
  if(spielt.has('D')&&wer.D==='harfe'){
   dazu(tiefpass(AstraBand.render(plan,1),2300,SR),1.9*(b.harfe??1));for(const e of plan.events)if(e.track===1)spiel.D.push([e.at/SR,e.velocity]);
  }
  // Ohne Trommel stampfen sie den Takt auf den Boden, dumpf
  if(!alt.has('G')){
   const x=neu();for(const q of T){const r=refrain(q.k);if(falsch&&!r&&!q.stumm)continue;for(const [u,v] of q.schluss?[[0,1]]:r?[[0,1],[960,.8]]:[[0,.75],[960,.45]])stampf(x,wann(q.t+u),v,z,SR,schwinge,r?3:1);}
   dazu(pegle(tiefpass(x,700,SR),.3),b.stampf??1);
  }
  for(const w of ['T','G','D'])spiel[w].sort((a,c)=>a[0]-c[0]);
  return{mix,spiel,kette:[]};
 }
 self.AT3STIL.notmusik={band};
})();
