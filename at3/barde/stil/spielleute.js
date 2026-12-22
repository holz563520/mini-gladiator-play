// WAS DIE DATEI TUT: Klangstil „Spielleute“ für die Skeleton Crew: die Ersatzinstrumente neben dem Pfahl. Tullius mit Drehleier („The Complainer“) oder tiefer Leier, Gluttonius mit Rahmentrommel, Dormius mit Knochenflöte.
// Nur im Hintergrundkern, geladen bei "stil":"spielleute" in melodien.json; Anschluss siehe holeStil in gesang-worker.js. Gleicher Seed, gleicher Ton, alles gerechnet.
// In melodien.json unter band: "spieler":{"T":"drehleier"|"leier","G":"rahmentrommel","D":"floete"} (ohne "G" schweigt die Trommel), "takt":"tanz"|"schenke"|"marsch"|"still", dazu Anteile drehleier, leier, trommel, floete (sonst 1).
// Die Flöte schweigt, solange Dormius singt (er hat nur einen Mund). Sie bleibt tief und weich, damit nichts nach Vogelzwitschern klingt (Thomas, 22.12.2026).
'use strict';
(()=>{
 const TAKT=1920;
 function zufall(s){s=s>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;}
 const hz=m=>440*2**((m-69)/12);
 function tiefpass(x,f,SR){const k=1-Math.exp(-2*Math.PI*f/SR);let a=0,b=0;for(let i=0;i<x.length;i++){a+=k*(x[i]-a);b+=k*(a-b);x[i]=b;}return x;}
 // Eine Schwingung als Tabelle: Obertöne nach Rezept
 const tafel=r=>{const T=new Float32Array(2049);for(let i=0;i<2049;i++)for(let k=0;k<r.length;k++)T[i]+=r[k]*Math.sin(2*Math.PI*(k+1)*i/2048);return T;};
 const SAITE=tafel(Array.from({length:14},(_,k)=>(k%2?.8:1)/(k+1)**1.15)),ROHR=tafel([1,.22,.09,.03]);
 // Gehaltener Ton: an, ab weich; huelle(i) verändert die Lautstärke, bebt = Vibrato in Cent
 function halte(out,T,von,bis,f,g,an,ab,SR,bebt,huelle){
  von=Math.max(0,von|0);bis=Math.min(out.length,bis|0);let p=0;const n=bis-von;
  for(let i=0;i<n;i++){
   const v=bebt?1+bebt*.000578*Math.sin(2*Math.PI*4.8*i/SR)*Math.min(1,i/(.25*SR)):1;p+=f*v/SR;p-=p|0;
   const q=p*2048,j=q|0,e=Math.min(1,i/an,(n-i)/ab);out[von+i]+=g*e*(huelle?huelle(von+i):1)*(T[j]+(q-j)*(T[j+1]-T[j]));
  }
 }
 function band(plan,n,h){
  const {SR,seed,spielt,at,schwinge,pegle,zeilen}=h,s=h.partitur,b=h.m.band||{},wer=b.spieler||{},art=b.takt||'tanz',z=zufall(Math.imul(seed,1540483477)+4711);
  const mix=new Float32Array(n),spiel={T:[],G:[],D:[]},wann=t=>Math.min(n-1,at(t)+Math.floor(SR*.004*z()));
  const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];};
  // Takte mit Akkord: [Anfang in Ticks, Akkordname, Zeile (−1 = Vorspiel), letzter Takt der Zeile, letzter Takt des Lieds]
  const T=[],melodie=[];let t0=0;
  s.lines.forEach((l,k)=>{const len=l.events.reduce((a,e)=>a+e.ticks,0),N=len/TAKT,A=String(l.chords).trim().split(/\s+/);
   for(let i=0;i<N;i++)T.push({t:t0+i*TAKT,a:AstraBand.chord(A[Math.floor(i*A.length/N)],s.transpose),k:k-1,ende:i===N-1,schluss:i===N-1&&k===s.lines.length-1});
   let t=t0;for(const e of l.events){if(e.kind==='note')melodie.push({t,d:e.ticks,m:e.midi+s.transpose,k:k-1});t+=e.ticks;}t0+=len;});
  const refrain=k=>k>=0&&/^(refrain|chorus)$/i.test(zeilen[k].teil||''),schwer=art==='schenke'?[0,640,960,1600]:[0,480,960,1440];

  if(spielt.has('T')&&wer.T==='drehleier'){
   // Rad: zwei Bordunsaiten je Takt, dazu eine Melodiesaite; der Schnarrsteg betont die Schläge
   const x=new Float32Array(n),puls=new Float32Array(n).fill(.62);
   for(const q of T)schwer.forEach((u,i)=>{const p=wann(q.t+u),v=[1,.6,.85,.6][i];if(q.schluss&&i>2)return;spiel.T.push([p/SR,v]);for(let j=0;j<SR*.16&&p+j<n;j++)puls[p+j]=Math.max(puls[p+j],.62+.38*v*Math.min(1,j/500)*Math.exp(-j/(SR*.055)));});
   const H=i=>puls[i];
   for(const q of T){const a=at(q.t)-300,e=at(q.t+(q.schluss?1700:TAKT))+300;halte(x,SAITE,a,e,hz(q.a[0]),.5,900,900,SR,0,H);halte(x,SAITE,a,e,hz(q.a[2])*1.0015,.32,900,900,SR,0,H);}
   for(const m of melodie)halte(x,SAITE,at(m.t),at(m.t+m.d)-200,hz(m.m+12),refrain(m.k)?.2:.13,700,900,SR,6,H);
   T.filter(q=>q.k<0).forEach(q=>[2,3,2,1].forEach((j,i)=>halte(x,SAITE,at(q.t+schwer[i]),at(q.t+(schwer[i+1]??TAKT))-200,hz(q.a[j]+12),.24,700,900,SR,6,H)));
   dazu(pegle(tiefpass(x,2100,SR),.2),b.drehleier??1);
  }
  if(spielt.has('T')&&wer.T==='leier'){
   // Leier: Astras gezupfte Saiten eine Lage tiefer, Bass und Griff im Wechsel, still = einzelne Töne nacheinander
   const E=[],zupf=(t,d,m,v,i=0)=>{const p=wann(t)+Math.floor(i*SR*.011);if(p<n-300)E.push({track:1,at:p,end:Math.min(n,at(t+d)),midi:m,velocity:v,seed:(seed+E.length*131)>>>0});return p;};
   for(const q of T){const a=q.a.map(m=>m>=52?m-12:m);
    if(art==='still')[0,2,3,1,2,3,2,1].forEach((j,i)=>{if(q.schluss&&i>4)return;spiel.T.push([zupf(q.t+i*240,720,a[j]+(i?12:0),i%4?.5:.85)/SR,i%4?.45:.8]);});
    else schwer.forEach((u,i)=>{if(q.schluss&&i>2)return;const v=[1,.6,.85,.6][i];let p;if(i%2===0){p=zupf(q.t+u,600,a[i?2:0],v);if(q.schluss&&i===2)[0,1,2,3].forEach((j,c)=>zupf(q.t+u,960,a[j]+12,.7,c));}else p=[1,2,3].map((j,c)=>zupf(q.t+u,400,a[j]+12,v,c))[0];spiel.T.push([p/SR,v]);});
   }
   dazu(tiefpass(AstraBand.render({length:n,events:E},1),4200,SR),3*(b.leier??1));
  }
  if(spielt.has('G')&&wer.G){
   // Rahmentrommel: tiefer Schlag in die Mitte, trockener am Rand, leise Finger dazwischen
   const x=new Float32Array(n);
   const dum=(t,v)=>{const p=wann(t),d=1+.03*(z()-.5);for(const [f,tau,g] of [[92,.13,1],[147,.08,.4],[196,.05,.18]])schwinge(x,p,f*d,tau,v*g);let y=0;for(let i=0;i<500&&p+i<n;i++){y+=.12*(z()-.5-y);x[p+i]+=v*1.2*y*(1-i/500)**2;}spiel.G.push([p/SR,v]);};
   const tak=(t,v)=>{const p=wann(t),d=1+.04*(z()-.5);for(const [f,tau,g] of [[255,.035,.55],[402,.022,.35],[590,.012,.18]])schwinge(x,p,f*d,tau,v*g);let y=0;for(let i=0;i<360&&p+i<n;i++){y+=.25*(z()-.5-y);x[p+i]+=v*.9*y*(1-i/360)**2;}spiel.G.push([p/SR,v*.8]);};
   const M={tanz:[[0,1],[480,-.6],[720,.55],[960,.85],[1440,-.7],[1680,-.35]],schenke:[[0,1],[640,-.45],[960,.8],[1280,-.25],[1600,-.55]],marsch:[[0,1],[480,-.55],[960,.95],[1440,-.55],[1560,-.3],[1680,-.45]],still:[[0,.7],[960,-.28],[1440,.3]]}[art];
   for(const q of T){for(const [u,v] of M){if(q.schluss&&u>960)continue;v>0?dum(q.t+u,v*(refrain(q.k)?1:.85)):tak(q.t+u,-v);}
    if(q.ende&&!q.schluss&&art!=='still')tak(q.t+(art==='schenke'?1760:1800),.4);}
   dazu(pegle(x,.36),b.trommel??1);
  }
  if(spielt.has('D')){
   // Knochenflöte: Vorspiel, sonst eine ruhige Gegenstimme aus Akkordtönen, nur in Zeilen ohne Dormius
   const x=new Float32Array(n),hoch=m=>{while(m<65)m+=12;while(m>76)m-=12;return m;};let letzter=70;
   const ton=(t,d,m,v)=>{const p=at(t),e=at(t+d)-500,f=hz(m);halte(x,ROHR,p,e,f,v,SR*.045,SR*.05,SR,14);let y=0,w=0;for(let i=p;i<e&&i<n;i++){const u=Math.min(1,(i-p)/900,(e-i)/900);y+=.3*(z()-.5-y);w+=.05*(y-w);x[i]+=v*.16*u*(y-w);}spiel.D.push([p/SR,Math.min(1,v)]);};
   for(const q of T){if(q.k>=0&&zeilen[q.k].wer.includes('D'))continue;
    const nah=q.a.slice(0,3).map(hoch).sort((a,b)=>Math.abs(a-letzter)-Math.abs(b-letzter)),v=q.k<0?.95:.6;
    if(q.schluss){ton(q.t,1500,nah[0],v);continue;}
    if(art==='still'){ton(q.t,q.k<0?960:1440,nah[0],v);ton(q.t+(q.k<0?960:1440),q.k<0?960:480,nah[1],v*.8);letzter=nah[1];}
    else if(q.k<0||q.ende){ton(q.t,schwer[1],nah[0],v);ton(q.t+schwer[1],schwer[2]-schwer[1],nah[1],v*.85);ton(q.t+schwer[2],schwer[3]-schwer[2],nah[0],v);ton(q.t+schwer[3],TAKT-schwer[3],nah[2],v*.8);letzter=nah[2];}
    else{ton(q.t,960,nah[1],v);ton(q.t+960,960,nah[0],v*.9);letzter=nah[0];}
   }
   dazu(pegle(tiefpass(x,2600,SR),.085),b.floete??1);
  }
  return {mix,spiel,kette:spielt.has('G')?[]:null};
 }
 (self.AT3STIL=self.AT3STIL||{}).spielleute={band,klang:{halte,tiefpass,SAITE,ROHR}};   // klang: dieselben Klänge für satz.js
})();
