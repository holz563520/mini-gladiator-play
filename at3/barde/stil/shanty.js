// WAS DIE DATEI TUT: Klangstil „Shanty“ für die Skeleton Crew: Kessel stampft, Kette rasselt, Laute schrammelt, Harfe wiegt wie Seegang, alles im Sechsachtel. Nur im Hintergrundkern (gesang-worker.js lädt sie bei "stil":"shanty" in melodien.json).
// band(plan, n, hilfe) → {mix, spiel:{T,G,D}} wie im Kopf von gesang-worker.js beschrieben, dazu kette und (nur betrunken) stimme.
// In melodien.json: "schwung":640 macht aus je zwei Schlägen lang-kurz, "band":{"blau":0…1} betrunken: Anschläge kommen zu spät, eine Saite ist verstimmt, die Tonhöhe schwankt.
// Gleicher Seed, gleicher Ton. Keine Aufnahmen, alles gerechnet.
'use strict';
(()=>{
 const TAKT=1920,HALB=960,ACHTEL=320;                      // ein Takt = zwei wiegende Schläge zu je drei Achteln
 function zufall(s){s=s>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;}
 // Kette am Pfahl: viele kleine, helle Glieder kurz hintereinander
 function rassel(out,at,v,z,SR,lang){
  const N=lang?26:11,spanne=SR*(lang?.34:.085);
  for(let k=0;k<N;k++){
   const ab=at+Math.floor(spanne*(k+z())/N),f=1900+4300*z(),w=2*Math.PI*f/SR,d=Math.exp(-1/(SR*(.006+.016*z()))),n=Math.min(out.length-ab,1800);
   let a=v*(.35+.65*z())*(lang?1-.7*k/N:1);
   for(let i=0;i<n;i++){out[ab+i]+=a*Math.sin(w*i)*Math.min(1,i/10);a*=d;}
  }
 }
 // Stiefel auf Brettern. Im Refrain stampfen alle, nie ganz gleichzeitig
 function stampf(out,at,v,z,SR,schwinge,fuesse){
  for(let k=0;k<fuesse;k++){
   const ab=at+Math.floor(k*SR*(.004+.012*z())),d=1+.12*(z()-.5);if(ab>=out.length)return;
   schwinge(out,ab,61*d,.075,v);schwinge(out,ab,128*d,.035,.45*v);
   let h=0;for(let i=0;i<420&&ab+i<out.length;i++){h+=.22*(z()-.5-h);out[ab+i]+=v*1.6*h*(1-i/420)**2;}
  }
 }
 // Schwankende Tonhöhe: langsam wandernde Verzögerung. Rechnet mit der Liedzeit, darum ohne Naht zwischen zwei Zeilen
 function schwanke(x,von,SR,blau,f,phase){
  const w=2*Math.PI*f/SR,A=blau*.0185*SR/(2*Math.PI*f),y=new Float32Array(x.length);
  for(let i=0;i<x.length;i++){
   const q=i-A*(1+Math.sin(w*(von+i)+phase)),j=Math.floor(q),r=q-j;
   if(j>=0&&j+1<x.length)y[i]=x[j]+r*(x[j+1]-x[j]);
  }
  x.set(y);
 }
 function band(plan,n,h){
  const {SR,seed,spielt,at:zeit,kesselschlag,schwinge,pegle}=h,s=h.partitur,refrain=h.zeilen.map(x=>/^(refrain|chorus)$/i.test(x.teil||'')),b=h.m.band||{},blau=Math.max(0,Math.min(1,b.blau||0));
  const z=zufall(Math.imul(seed,1540483477)+77),mix=new Float32Array(n),spiel={T:[],G:[],D:[]},ketteS=[],saiten=[],trommel=new Float32Array(n),boden=new Float32Array(n),eisen=new Float32Array(n);
  const hatT=spielt.has('T'),hatG=spielt.has('G'),hatD=spielt.has('D');
  // Zeitpunkt in Abtastwerten: nüchtern fast genau, betrunken zu spät und ungleich
  const wann=(t,mehr=1)=>Math.min(n-1,zeit(t)+Math.floor(SR*mehr*(.004*z()+blau*.034*z())));
  const zupf=(track,at,bis,midi,v)=>{if(at<n-200)saiten.push({track,at,end:Math.max(at+400,Math.min(n,bis)),midi,velocity:v,seed:(seed+saiten.length*131+track*971)>>>0});};
  function schrumm(t,dauer,akkord,v,auf){
   const at=wann(t),bis=zeit(t+dauer),toene=auf?[3,2,1]:[0,1,2,3],schritt=SR*((auf?.006:.009)+blau*.007);
   toene.forEach((k,i)=>zupf(0,at+Math.floor(i*schritt*(.8+.4*z())),bis,akkord[k]+(k===2?.32*blau:0),v*(1-.07*i)));
   spiel.T.push([at/SR,v]);
  }
  const kessel=(t,v,loeffel)=>{const at=wann(t,.6);kesselschlag(trommel,at,v,Math.floor(z()*4e9),loeffel);spiel.G.push([at/SR,v]);};
  const klirr=(t,v,lang)=>{const at=wann(t);rassel(eisen,at,v,z,SR,lang);ketteS.push([at/SR,v]);};
  let start=0;
  s.lines.forEach((l,k)=>{
   const lang=l.events.reduce((a,e)=>a+e.ticks,0),takte=lang/TAKT,namen=String(l.chords).trim().split(/\s+/),ref=k>0&&refrain[k-1],letzte=k===s.lines.length-1;
   for(let i=0;i<takte;i++){
    const t=start+i*TAKT,akk=AstraBand.chord(namen[Math.floor(i*namen.length/takte)],s.transpose),ende=i===takte-1,schluss=letzte&&ende,laut=ref?1:.82;
    if(hatT){
     schrumm(t,HALB,akk,laut);schrumm(t+2*ACHTEL,ACHTEL,akk,.5*laut,true);
     schrumm(t+HALB,schluss?HALB:2*ACHTEL,akk,.86*laut);
     if(!schluss){if(ref||ende)schrumm(t+HALB+ACHTEL,ACHTEL,akk,.4*laut,true);schrumm(t+HALB+2*ACHTEL,ACHTEL,akk,.55*laut,true);}
    }
    if(hatG){
     kessel(t,1);kessel(t+HALB,ref||schluss?1:.78);
     if(!schluss){kessel(t+2*ACHTEL,.34,true);kessel(t+HALB+2*ACHTEL,ende?.6:.38,true);if(ende&&!ref)kessel(t+HALB+ACHTEL,.42,true);}
    }
    // Gestampft wird immer, auch wenn einer schläft
    for(const [u,v] of [[0,1],[HALB,.8]])stampf(boden,wann(t+u,.5),v*(ref?1:.72),z,SR,schwinge,ref||schluss?Math.max(1,spielt.size):1);
    klirr(t+ACHTEL,.5*laut);klirr(t+HALB+ACHTEL,.62*laut);if(ref)klirr(t+HALB,.8);
    if(schluss)klirr(t+HALB+2*ACHTEL,1,true);               // am Ende fällt die Kette einfach hin
    if(hatD){
     const welle=[[0,0,.8],[ACHTEL,2,.45],[2*ACHTEL,3,.5],[HALB,2,.62],[HALB+ACHTEL,3,.42],[HALB+2*ACHTEL,1,.45]];
     for(const [u,j,v] of schluss?welle.slice(0,4):welle){const at=wann(t+u);zupf(1,at,zeit(t+u+HALB),akk[j]-(j?0:12),v);spiel.D.push([at/SR,v]);}
    }
   }
   start+=lang;
  });
  const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];},p={length:n,events:saiten};
  if(hatT)dazu(AstraBand.render(p,0),2.8*(b.laute??1));
  if(hatD)dazu(AstraBand.render(p,1),1.5*(b.harfe??1));
  if(blau)schwanke(mix,0,SR,.55*blau,.31,1.1);              // nur die Saiten leiern
  if(hatG)dazu(pegle(trommel,.36),b.trommel??1);
  dazu(pegle(boden,.38),b.stampf??1);dazu(pegle(eisen,.1),b.kette??1);
  const PH={T:0,G:2.2,D:4.1},FR={T:.43,G:.29,D:.36};
  return {mix,spiel,kette:ketteS,stimme:blau?(x,w,von)=>schwanke(x,von,SR,blau,FR[w],PH[w]):null};
 }
 (self.AT3STIL=self.AT3STIL||{}).shanty={band};
})();
