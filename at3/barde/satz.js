// WAS DIE DATEI TUT: Die ernsten, schönen Lieder der Skeleton Crew (BD22 bis BD24, nordische Lieder, Geisterballaden, BARDE_FAHRPLAN.md): mehrstimmig ausgeschriebene Sätze, jede Stimme mit eigenen Tönen, Längen und Einsätzen.
// Teil des Hintergrundkerns: gesang-worker.js lädt diese Datei und satz.json erst, wenn ein Lied mit der Melodie „satz-…“ kommt; alle anderen Lieder gehen ihren alten Weg. Nie im Hauptkern laden.
// satz.json, je Lied: bpm (Viertel), eh (Ticks je Zähleinheit, 480 = Viertel, 240 = Achtel), takt (Einheiten je Takt), takte, tempo [[Einheit, Faktor], …] (dazwischen gleitend), akkorde (je Takt, „F/E“ = halber Takt),
//   zeilen: ab (Einheit), je Sänger T, G, D „Ton:Länge …“ mit MIDI-Zahl, r = Pause, +Ton = Bindung auf derselben Silbe; vor = führende Stimme; worte {T:[von, bis]} = singt nur diese Wörter; v = Lautstärke.
//   Nordisch (satz-nord-…, alles freiwillig, ohne die Felder bleibt jeder Ton wie er war): brummen {laut, stellen:[[von, bis, Ton, Stärke], …]} = Gluttonius brummt ohne Worte fast wie Kehlgesang (nie, während er singt), kehle 0–1 = dasselbe Knurren eine Oktave tiefer in seinen gesungenen Tönen,
//   schwellen [[Einheit, Faktor], …] = Lautstärke der Begleitung, dazwischen gleitend; trommel.tief (Faktor der Tonhöhe), trommel.lang (Nachklang), trommel.fell (Obertöne des tiefen Schlags, damit ihn auch ein Handy hörbar macht), trommel.hall.
//   wolf {laut, stellen:[[ab, Noten, Stärke, Nähe 0–1], …]}: ein Wolf heult als eigene Stimme in der Tonart, gleitet von Ton zu Ton und fällt am Ende ab; Nähe 0 = nur noch als Hall aus der Ferne. Sein Maul geht als kopf.tiere.W hinaus (Bild: ludus/barde-wolf.js).
//   summen: je Sänger [[ab, Noten, Stärke], …], tief gesummt unter den Zeilen der anderen, ohne Worte und ohne Mundbewegung (Geisterballaden). floete: nah, fern = trockener Anteil und Anteil im Hall, hell = Grenze in Hz (klingt wie aus der Ferne).
//   floete, leier, trommel, bordun: Begleitung (siehe spiele). synth: Synthesizer-Band aus stil/synth.js (Melodie „satz-synth-…“). reggae: Reggae-Band aus stil/reggae.js (Melodie „satz-reggae-…“). hall.echo = [Einheiten, Stärke]: Nachklang der Stimmen. hall: sek, nass, dunkel. wie = übernimmt alles von dort. Alles gerechnet, gleicher Seed = gleicher Ton, höchstens 60 s, 32.000 Hz, 16 Bit.
// Benutzt aus dem Kern: SR, VOR, BLENDE, WER, sprache, singbar, deckel, luft, weg, schwinge, pegle, holeStil (Klänge aus stil/spielleute.js, Gewölbe aus stil/choral.js).
'use strict';
self.AstraSatz=(()=>{
 const FEIN=24,weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x),hz=m=>440*2**((m-69)/12);
 const zufall=seed=>{let s=seed>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;};
 let J=null;
 const hole=()=>J?Promise.resolve(J):fetch('satz.json?v='+V).then(r=>{if(!r.ok)throw Error('satz.json '+r.status);return r.json();}).then(j=>J=j);
 const lies=t=>t.trim().split(/\s+/).map(x=>{const [m,b]=x.split(':');return{art:m==='r'?'rest':m[0]==='+'?'tie':'note',midi:m==='r'?50:+m.replace('+',''),b:+b};});
 function stueck(j,name){
  const roh=Object.hasOwn(j.lieder,name)&&j.lieder[name];if(!roh)throw Error('Unknown setting: '+name);
  return roh.wie?{...j.lieder[roh.wie],...roh}:roh;
 }
 // Zähleinheit → Abtastwert, mit gleitendem Tempo
 function uhr(S){
  const N=S.takte*S.takt*FEIN,t=new Float64Array(N+1),je=SR*60/S.bpm*S.eh/480/FEIN,P=S.tempo||[[0,1]];
  for(let i=0,p=0;i<N;i++){const u=i/FEIN;while(p+1<P.length&&P[p+1][0]<=u)p++;const a=P[p],b=P[p+1],f=b?a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]):a[1];t[i+1]=t[i]+je/f;}
  return u=>{const x=Math.max(0,Math.min(N,u*FEIN)),i=Math.min(N-1,x|0);return VOR+Math.round(t[i]+(t[i+1]-t[i])*(x-i));};
 }

 // ---------- Begleitung ----------
 function spiele(S,B,seed){
  const {n,at,mix,raum,spiel}=B,K=B.klang,z=zufall(Math.imul(seed,1540483477)+929),T=S.takt;
  const akk=(k,h)=>{const a=S.akkorde[Math.min(k,S.akkorde.length-1)].split('/');return AstraBand.chord(a[Math.min(a.length-1,h)],0);};
  const dazu=(x,trocken,nass)=>{for(let i=0;i<n;i++){mix[i]+=trocken*x[i];raum[i]+=nass*x[i];}};
  // Leier (Tullius): je Takt ein Muster [[Einheit, Akkordton 0–7, Stärke], …], von Takt … bis; der Akkordton 4–7 liegt eine Oktave höher
  if(S.leier){
   const E=[];for(const [von,bis,muster] of S.leier.takte)for(let k=von;k<bis;k++)for(const [u,j,v] of S.leier.muster[muster]){
    const a=akk(k,u>=T/2?1:0),m=a[j&3]+(j>3?12:0)-(j<0?12:0),p=at(k*T+u)+Math.floor(SR*.006*z());
    if(p<n-400){E.push({track:1,at:p,end:Math.min(n,at(k*T+u+(S.leier.klingt||4))),midi:j<0?a[0]-(a[0]>=50?12:0):m,velocity:v*(.94+.12*z()),seed:(seed+E.length*131)>>>0});spiel.T.push([p/SR,v]);}}
   E.sort((a,b)=>a.at-b.at);dazu(pegle(K.tiefpass(AstraBand.render({length:n,events:E},1),S.leier.hell||3400,SR),.2*S.leier.laut),1,.55);
  }
  // Flöte (Dormius): ausgeschriebene Phrasen, tief und weich, mit etwas Atem
  if(S.floete){
   const x=new Float32Array(n);
   for(const [ab,noten,v=1] of S.floete.stellen){let u=ab;for(const q of lies(noten)){
    if(q.art!=='rest'){const p=at(u),e=at(u+q.b)-260;K.halte(x,K.ROHR,p,e,hz(q.midi),v,SR*.06,SR*.07,SR,12);let a=0,b=0;for(let i=p;i<e&&i<n;i++){const h=Math.min(1,(i-p)/1500,(e-i)/1500);a+=.3*(z()-.5-a);b+=.05*(a-b);x[i]+=v*.13*h*(a-b);}spiel.D.push([p/SR,Math.min(1,v*.8)]);}
    u+=q.b;}}
   dazu(pegle(K.tiefpass(x,S.floete.hell||2300,SR),.1*S.floete.laut),S.floete.nah??1,S.floete.fern??.9);
  }
  // Brummen (Gluttonius, ohne Worte): Stimmbänder als Obertonreihe über der halben Tonhöhe, der Rachen öffnet und schließt sich langsam. Weich gedeckelt bei 1.700 Hz, damit nichts pfeift
  if(S.brummen){
   const x=new Float32Array(n),STUFEN=9;
   for(const [von,bis,m,v=1] of S.brummen.stellen){
    const a=at(von),e=Math.min(n,at(bis)),f=hz(m)/2,K0=Math.floor(1700/f),tafeln=[];
    for(let q=0;q<STUFEN;q++){const u=q/(STUFEN-1),F1=300+190*u,F2=620+360*u,T=new Float32Array(2049);let kraft=0;
     for(let k=1;k<=K0;k++){const h=k*f,g=(k%2?.62:1)*Math.max(1,k/2)**-.75*(.16+Math.exp(-(((h-F1)/120)**2))+.75*Math.exp(-(((h-F2)/110)**2)))*(1-(h/1750)**4);kraft+=g*g/2;for(let i=0;i<2049;i++)T[i]+=g*Math.sin(2*Math.PI*k*i/2048+k*k*.045);}
     const g=1/Math.sqrt(kraft);for(let i=0;i<2049;i++)T[i]*=g;tafeln.push(T);}
    let p=0,w=0,z1=0,z2=0;const an=SR*.9,ab=SR*.55,L=e-a;
    for(let i=0;i<L;i++){
     if(!(i&31)){z1+=.004*(z()-.5-z1);z2+=.01*(z()-.5-z2);}
     p+=f*(1+.35*z1)/SR;p-=p|0;const t=i/SR;w=(STUFEN-1.001)*(.5-.5*Math.cos(2*Math.PI*t/5.6));
     const j=w|0,q=p*2048,o=q|0,r=q-o,A=tafeln[j],B2=tafeln[j+1],s0=A[o]+r*(A[o+1]-A[o]),s1=B2[o]+r*(B2[o+1]-B2[o]);
     x[a+i]+=v*weich(i/an)*weich((L-i)/ab)*(1+1.5*z2)*(s0+(w-j)*(s1-s0));
    }
    B.brummt.push([a/SR,e/SR,v]);
   }
   dazu(K.tiefpass(x,1900,SR),.06*S.brummen.laut,.045*S.brummen.laut);
  }
  // Rahmentrommel (Gluttonius): Muster je Takt, + = tiefer Schlag, − = Finger am Rand
  if(S.trommel){
   const x=new Float32Array(n);
   for(const [von,bis,muster,kraft=1] of S.trommel.takte)for(let k=von;k<bis;k++)for(const [u,w] of S.trommel.muster[muster]){
    const p=at(k*T+u)+Math.floor(SR*.004*z()),d=1+.03*(z()-.5),v=Math.abs(w)*kraft,tief=w>0;if(p>=n-400)continue;
    for(const [f,tau,g] of tief?[[88,.15,1],[141,.09,.38],[188,.05,.15]]:[[236,.04,.5],[371,.024,.28],[545,.012,.12]])schwinge(x,p,f*d*(S.trommel.tief??1),tau*(S.trommel.lang??1),v*g*(f>88?S.trommel.fell??1:1));
    let y=0;const L=tief?600:380;for(let i=0;i<L&&p+i<n;i++){y+=(tief?.1:.2)*(z()-.5-y);x[p+i]+=v*(tief?1:.7)*y*Math.min(1,i/24)*(1-i/L)**2;}
    spiel.G.push([p/SR,Math.min(1,v)]);}
   dazu(pegle(K.tiefpass(x,2600,SR),.3*S.trommel.laut),1,S.trommel.hall??.35);
  }
  // Bordun der Drehleier: lange Töne [[von, bis, "Töne" | "akkord", Stärke], …] in Einheiten; schwillt an und ab, auf Wunsch mit Puls auf den Schlägen
  if(S.bordun){
   const x=new Float32Array(n),puls=S.bordun.puls?new Float32Array(n).fill(1-S.bordun.puls):null;
   if(puls)for(const [von,bis] of S.bordun.stellen)for(let u=von;u<bis;u++){const s=u%T===0?1:.55,p=at(u);spiel.T.push([p/SR,s]);for(let i=0;i<SR*.2&&p+i<n;i++)puls[p+i]=Math.max(puls[p+i],1-S.bordun.puls*(1-s*Math.min(1,i/500)*Math.exp(-i/(SR*.09))));}
   const ton=(a,e,m,v)=>K.halte(x,K.SAITE,a,e,hz(m),v,SR*(S.bordun.an||.35),SR*(S.bordun.ab||.4),SR,3,puls?i=>puls[i]:null);
   for(const [von,bis,was,v=1] of S.bordun.stellen){
    if(was!=='akkord'){was.split(' ').forEach((m,i)=>ton(at(von),at(bis),+m+(i?.012:0),v*(i?.7:1)));if(!puls)spiel.T.push([at(von)/SR,.4]);continue;}
    for(let u=von;u<bis;){const k=Math.floor(u/T),geteilt=S.akkorde[k].includes('/'),e=Math.min(bis,geteilt&&u%T<T/2?k*T+T/2:(k+1)*T),a=akk(k,u%T>=T/2?1:0);[0,2,1].forEach((j,i)=>ton(at(u)-600,at(e)+2400,a[j],v*[1,.7,.4][i]));if(!puls)spiel.T.push([at(u)/SR,.4]);u=e;}}
   dazu(pegle(K.tiefpass(x,S.bordun.hell||1300,SR),.12*S.bordun.laut),1,.6);
  }
  // Melodie auf der Drehleier: [[ab, Noten, Stärke], …]
  if(S.drehleier){
   const x=new Float32Array(n);for(const [ab,noten,v=1] of S.drehleier.stellen){let u=ab;for(const q of lies(noten)){if(q.art!=='rest'){const p=at(u);K.halte(x,K.SAITE,p,at(u+q.b)-300,hz(q.midi),v,900,1300,SR,8,null);spiel.T.push([p/SR,.8*v]);}u+=q.b;}}
   dazu(pegle(K.tiefpass(x,S.drehleier.hell||1900,SR),.11*S.drehleier.laut),1,.5);
  }
  // Schwellen: erst jetzt, die Stimmen kommen danach dazu
  if(S.schwellen){const P=S.schwellen;let q=0;const O=P.map(x=>at(x[0]));for(let i=0;i<n;i++){while(q+1<P.length&&i>=O[q+1])q++;const g=q+1<P.length&&i>O[q]?P[q][1]+(P[q+1][1]-P[q][1])*weich((i-O[q])/(O[q+1]-O[q])):P[q][1];mix[i]*=g;raum[i]*=g;}}
  // Wolf: Grundton stark, wenige Obertöne, die mit dem offenen Maul kommen; schwingt sich hinauf, steht, sinkt. Nach den Schwellen, er gehört nicht zur Begleitung
  if(S.wolf){
   const x=new Float32Array(n),fern=new Float32Array(n),je=.02,W=new Uint8Array(Math.ceil(n/SR/je)+1);
   for(const [ab,noten,v=1,nah=1] of S.wolf.stellen){
    const N=lies(noten),a=at(ab);let u=ab,vor=N[0].midi-4,ph=0,j1=0,j2=0,r1=0,r2=0;const P=N.map(q=>{const p=[at(u),q.midi];u+=q.b;return p;}),e=Math.min(n,at(u)),L=e-a;
    for(let i=0,k=0;i<L;i++){
     if(k+1<P.length&&a+i>=P[k+1][0]){vor=P[k][1];k++;}
     if(!(i&63)){j1+=.05*(z()-.5-j1);j2+=.02*(z()-.5-j2);}
     const t=i/SR,rest=(L-i)/SR,ende=k+1<P.length?P[k+1][0]:e,g=Math.min(SR*.5,.75*(ende-P[k][0]));
     const m=vor+(P[k][1]-vor)*weich((a+i-P[k][0])/g)-5*(1-weich(rest/.5))+.2*weich((t-.9)/1.4)*Math.sin(2*Math.PI*4.6*t+3*j2)+1.1*j1;
     ph+=hz(m)/SR;ph-=ph|0;const o=weich(t/.38)*weich(rest/.7)*(.82+.18*weich(t/1.6)),q=2*Math.PI*ph;
     r1+=.12*(z()-.5-r1);r2+=.02*(r1-r2);
     const y=v*o*(Math.sin(q)+.46*o*Math.sin(2*q)+.27*o*Math.sin(3*q)+.13*o*o*Math.sin(4*q)+.05*o*o*Math.sin(5*q)+.22*(r1-r2));
     x[a+i]+=nah*y;fern[a+i]+=y;
     if(!(i%640)&&nah>.3){const j=Math.round((a+i)/SR/je);W[j]=Math.max(W[j],Math.round(255*Math.min(1,o)));}
    }}
   for(let i=0;i<n;i++){mix[i]+=.13*S.wolf.laut*x[i];raum[i]+=.12*S.wolf.laut*fern[i];}
   B.tiere={je,W,E:new Uint8Array(0)};
  }
 }
 // Kehle: im gesungenen Ton schlägt die halbe Tonhöhe mit, dem echten Verlauf (Gleiten, Beben) nach; die Lautheit bleibt
 function knurre(a,tiefe){
  const x=a.data,R=a.rows.filter(r=>r.hz);let j=0,ph=0,vor=0,nach=0;
  for(let i=0;i<x.length;i++){const t=i/SR;while(j+1<R.length&&t>=R[j].t1)j++;ph+=AstraAusdruck.pitch(R[j],t)*2**((R[j].cents||0)/1200)/2/SR;ph-=ph|0;const y=x[i],g=1-tiefe*(.5+.5*Math.cos(2*Math.PI*ph));vor+=y*y;x[i]=y*g;nach+=x[i]*x[i];}
  const g=nach?Math.sqrt(vor/nach):1;for(let i=0;i<x.length;i++)x[i]*=g;
 }

 // ---------- Singen ----------
 function stimmeVon(P,w,st,power,bpm,idx){
  StimmeEN.setAccent(st.accent);sprache(P.z);
  try{
   const singer={role:st.role,accent:st.accent,power},p=AstraGesang.analyse({text:P.text,split:P.split},singer);
   if(p.groups.length!==P.events.filter(e=>e.kind==='note').length)throw Error('Notes do not fit: '+P.text+' ('+w+')');
   const s={title:'Skeleton Crew',version:1,ppq:480,meter:4,unit:4,bpm,transpose:0,singer,lines:[{text:P.text,split:p.split,chords:'C',events:P.events}],
    ensemble:[{name:w,voice:st.role,enslaved:false,role:'Vorsang',mask:'1',bar:1,mode:'Melodie',octave:0}]};
   const a=AstraEnsemble.render(s,{},null,false,idx),x=a.data;let e=0,c=0;for(const y of x)if(Math.abs(y)>.01){e+=y*y;c++;}
   return{data:x,rows:a.singers[0].rows,mouth:a.singers[0].mouth,g:c?.125/Math.sqrt(e/c):1};
  }finally{sprache();}
 }
 async function singe(d,M,t0){
  const {id,lied}=d,seed=d.seed>>>0,nurT=!!d.nurT,name=String(d.melodie||lied.melodie),S=stueck(await hole(),name),st=M.stimmen[d.stimme]||M.stimmen[M.stimme],cast=AstraGesang.cast(),stimmen={};
  if(lied.zeilen.length!==S.zeilen.length)throw Error('This setting needs '+S.zeilen.length+' lines');
  for(const w of WER){const q=w==='T'?st:M.trio[w].stimmen[d[w]]||M.trio[w].stimmen[M.trio[w].wahl];stimmen[w]={...cast.find(c=>c.role===q.role),accent:st.accent,power:q.power};}
  const at=uhr(S),n=at(S.takte*S.takt)+Math.round(SR*S.ausklang),mix=new Float32Array(n),raum=new Float32Array(n),spiel={T:[],G:[],D:[]};
  if(n>SR*60)throw Error('Song longer than 60 s');
  const tick=SR*60/480/S.bpm;                                        // Abtastwerte je Tick: Tempowechsel stecken in den Tonlängen
  // Jede Stimme jeder Zeile als eigene Partie. Zu langsames Gerät (nurT): Tullius singt nur die führende Stimme, notfalls eine Oktave tiefer.
  const partien=[],meine=GAST&&S.zeilen.flatMap((q,k)=>nurT||q.T?lies(q[nurT&&!q.T?q.vor||(q.D?'D':'G'):'T']).filter(x=>x.art!=='rest').map(x=>x.midi):[]);if(GAST)gastOktave(meine);      // BG4: ein Boss singt für Tullius
  S.zeilen.forEach((q,k)=>{
   const z=lied.zeilen[k],wer=WER.filter(w=>q[w]),vor=q.vor||(wer.includes('D')?'D':wer[0]);
   for(const w of nurT?[vor]:wer){
    const N=lies(q[w]),worte=singbar(z.text).split(' '),trenn=String(z.teilung||'').split(' '),teil=q.worte?.[w];let u=q.ab,i=0;while(N[i].art==='rest')u+=N[i++].b;const ab=u,events=[];let bis=0;
    let hoch=0;if(GAST&&(w==='T'||nurT)){const m=N.filter(x=>x.art!=='rest').map(x=>x.midi);hoch=12*[0,-1,1].map(o=>[daneben(m,GAST.v,12*o)+(o===GAST.oktave?0:1.5*m.length),o]).sort((a,b)=>a[0]-b[0])[0][1];}else if(nurT){const m=N.filter(x=>x.art!=='rest').map(x=>x.midi),v=stimmen.T,kost=o=>m.reduce((a,x)=>a+Math.max(0,x+o-v.high)+Math.max(0,v.low-x-o),0);hoch=[0,-12,12].sort((a,b)=>kost(a)-kost(b))[0];}
    for(;i<N.length;i++){u+=N[i].b;const e=Math.round((at(u)-at(ab))/tick);events.push({kind:N[i].art,midi:N[i].midi+(N[i].art==='rest'?0:hoch),ticks:e-bis});bis=e;}
    partien.push({k,w:nurT?'T':w,haupt:w===vor,z,text:teil?worte.slice(teil[0],teil[1]).join(' ').replace(/[,:;]$/,'.'):worte.join(' '),split:trenn.length===worte.length?trenn.slice(...(teil||[])).join(' '):'',events,von:at(ab)-VOR,v:(q.v??1)*(q.laut?.[w]??1),viele:nurT?1:wer.length});
   }});
  if(S.summen&&!nurT)for(const w of WER)for(const [ab,noten,v=1] of S.summen[w]||[]){const N=lies(noten),events=[];let u=ab,bis=0;       // mit geschlossenem Mund: führt keine Zeile, bewegt keine Lippen
   for(const q of N){u+=q.b;const e=Math.round((at(u)-at(ab))/tick);events.push({kind:q.art,midi:q.midi,ticks:e-bis});bis=e;}
   partien.push({k:Infinity,w,summt:true,z:{},text:N.filter(q=>q.art==='note').map(()=>'moo').join(' '),split:'',events,von:at(ab)-VOR,v:.27*v,viele:1});}
  await luft();if(weg.delete(id))return;
  const klang=holeStil('spielleute').klang,gewoelbe=holeStil('choral').gewoelbe;
  const brummt=[],gibt={n,at,mix,raum,spiel,klang,brummt};spiele(S,gibt,seed+17);
  if(S.synth){if(!self.AstraWild)importScripts('wild.js?v='+V);if(!self.AT3STIL.synth)importScripts('stil/synth.js?v='+V);AT3STIL.synth.spiele(S,{n,at,mix,raum,spiel},seed+17);}
  if(S.reggae){if(!self.AstraWild)importScripts('wild.js?v='+V);if(!self.AT3STIL.reggae)importScripts('stil/reggae.js?v='+V);AT3STIL.reggae.spiele(S,{n,at,mix,raum,spiel},seed+17);}
  await luft();if(weg.delete(id))return;
  const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.05);for(const w of WER)spiel[w]=ordne(spiel[w]);
  // Zeilenanfang = Einsatz der führenden Stimme
  const base=S.zeilen.map((q,k)=>partien.find(p=>p.k===k&&p.haupt).von),grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n],werZ=S.zeilen.map((q,k)=>WER.filter(w=>partien.some(p=>p.k===k&&p.w===w)));
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:S.bpm,melodie:name,stimme:st.role,vor:VOR/SR,taktS:S.takt*S.eh/480*60/S.bpm,schlag:spiel.T.map(([a,v])=>[a,v,0]),start:grenze.slice(0,-1).map(x=>x/SR),zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t0,
   mehr:!nurT,nurT,spiel,wer:werZ,satz:true,...(gibt.tiere?{tiere:gibt.tiere}:{}),rollen:{T:stimmen.T.role,G:stimmen.G.role,D:stimmen.D.role}}});
  const mundN=Math.ceil(n/SR/.02)+2,mund={T:new Uint8Array(mundN),G:new Uint8Array(mundN),D:new Uint8Array(mundN)},H=S.hall,halle=gewoelbe(SR,H.sek,H.dunkel??.6,H.vorlauf??.03),aus=new Float32Array(n);
  for(const [a,e,v] of brummt)for(let j=Math.round(a/.02);j<e/.02&&j<mundN;j++){const t=j*.02;mund.G[j]=Math.round(255*(.1+.16*Math.min(1,v)*(.5-.5*Math.cos(2*Math.PI*(t-a)/5.6)))*Math.min(1,(t-a)/.6,Math.max(0,(e-t)/.4)));}
  let fertig=0;const offen=partien.slice().sort((a,b)=>a.von-b.von),zu=new Map();
  for(let k=0;k<S.zeilen.length;k++){
   const t1=performance.now(),letzte=k===S.zeilen.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE;
   // Alles singen, was vor dem Ende dieses Stücks einsetzt (Stimmen dürfen in die nächste Zeile hineinklingen), und die führende Stimme der Zeile für die Silben
   while(offen.length&&(offen[0].von+VOR<bis||offen[0].k<=k)){
    await luft();if(weg.delete(id))return;
    const p=offen.shift(),a=stimmeVon(p,p.w,stimmen[p.w],stimmen[p.w].power,S.bpm,WER.indexOf(p.w)),g=1.3*a.g*p.v*[1,.86,.76][p.viele-1]*(p.viele>1?(p.haupt?1.12:.88):1)*(S.stimmen?.[p.w]??1),m=Math.min(a.data.length,n-p.von);
    if(p.summt){const y=klang.tiefpass(klang.tiefpass(a.data,520,SR),900,SR);let e=0,c=0;for(const x of y)if(Math.abs(x)>.004){e+=x*x;c++;}const h=c?1.3*.125/Math.sqrt(e/c)*p.v:0;for(let i=0;i<m;i++){mix[p.von+i]+=h*y[i];raum[p.von+i]+=h*y[i]*(H.stimmen??1);}continue;}
    if(S.kehle&&p.w==='G')knurre(a,S.kehle);
    for(let i=0;i<m;i++){const x=g*a.data[i];mix[p.von+i]+=x;raum[p.von+i]+=x*(H.stimmen??1);}
    if(H.echo)for(let j=1,d=Math.round(SR*60/S.bpm*S.eh/480*H.echo[0]);j<4;j++)for(let i=0,e=g*H.echo[1]**j;i<m&&p.von+i+j*d<n;i++)raum[p.von+i+j*d]+=e*a.data[i];
    for(const x of a.mouth){const j=Math.round((x.t+p.von/SR)/.02);if(j>=0&&j<mundN)mund[p.w][j]=Math.max(mund[p.w][j],Math.round(255*Math.max(0,Math.min(1,x.o))));}
    const y=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+p.von/SR,r.t1+p.von/SR,r.txt,r.note]),q=zu.get(p.k)||zu.set(p.k,{lage:{},silben:null}).get(p.k);q.lage[p.w]=y.map(x=>x[3]);if(p.haupt)q.silben=y;
   }
   const w=halle(raum.slice(fertig,bis));for(let i=fertig;i<bis;i++)aus[i]=deckel(S.laut*(mix[i]+H.nass*w[i-fertig])*weich((n-1-i)/(SR*Math.min(1.6,S.ausklang*.8))));fertig=bis;
   const pcm=new Int16Array(bis-von);
   for(let i=0;i<pcm.length;i++){let x=aus[von+i];if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&pcm.length-i<=BLENDE)x*=(pcm.length-i-.5)/BLENDE;pcm[i]=Math.round(x*32767);}
   // Mund: alle, die in diesem Stück singen, auch wenn ihr Ton aus der Zeile davor kommt
   const j0=Math.floor((von+(k?BLENDE:0))/SR/.02),j1=Math.min(mundN,Math.ceil(bis/SR/.02)+1),muender={},alle=new Uint8Array(j1-j0);
   for(const x of WER){const m=mund[x].slice(j0,j1);if(werZ[k].includes(x)||m.some(y=>y>0))muender[x]=m;m.forEach((y,i)=>{if(y>alle[i])alle[i]=y;});}
   const q=zu.get(k);
   self.postMessage({id,stueck:{k,pcm,mund:alle,stimmen:muender,mund0:j0*.02,silben:q.silben,lage:q.lage,ms:performance.now()-t1}},[pcm.buffer,alle.buffer,...Object.values(muender).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,lies};
})();
