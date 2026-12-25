// WAS DIE DATEI TUT: Die ernsten, schönen Lieder der Skeleton Crew (BD22 bis BD24, BARDE_FAHRPLAN.md): mehrstimmig ausgeschriebene Sätze, jede Stimme mit eigenen Tönen, Längen und Einsätzen.
// Teil des Hintergrundkerns: gesang-worker.js lädt diese Datei und satz.json erst, wenn ein Lied mit der Melodie „satz-…“ kommt; alle anderen Lieder gehen ihren alten Weg. Nie im Hauptkern laden.
// satz.json, je Lied: bpm (Viertel), eh (Ticks je Zähleinheit, 480 = Viertel, 240 = Achtel), takt (Einheiten je Takt), takte, tempo [[Einheit, Faktor], …] (dazwischen gleitend), akkorde (je Takt, „F/E“ = halber Takt),
//   zeilen: ab (Einheit), je Sänger T, G, D „Ton:Länge …“ mit MIDI-Zahl, r = Pause, +Ton = Bindung auf derselben Silbe; vor = führende Stimme; worte {T:[von, bis]} = singt nur diese Wörter; v = Lautstärke.
//   floete, leier, trommel, bordun: Begleitung (siehe spiele). synth: Synthesizer-Band aus stil/synth.js (Melodie „satz-synth-…“). hall.echo = [Einheiten, Stärke]: Nachklang der Stimmen. hall: sek, nass, dunkel. wie = übernimmt alles von dort. Alles gerechnet, gleicher Seed = gleicher Ton, höchstens 60 s, 32.000 Hz, 16 Bit.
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
   dazu(pegle(K.tiefpass(x,2300,SR),.1*S.floete.laut),1,.9);
  }
  // Rahmentrommel (Gluttonius): Muster je Takt, + = tiefer Schlag, − = Finger am Rand
  if(S.trommel){
   const x=new Float32Array(n);
   for(const [von,bis,muster,kraft=1] of S.trommel.takte)for(let k=von;k<bis;k++)for(const [u,w] of S.trommel.muster[muster]){
    const p=at(k*T+u)+Math.floor(SR*.004*z()),d=1+.03*(z()-.5),v=Math.abs(w)*kraft,tief=w>0;if(p>=n-400)continue;
    for(const [f,tau,g] of tief?[[88,.15,1],[141,.09,.38],[188,.05,.15]]:[[236,.04,.5],[371,.024,.28],[545,.012,.12]])schwinge(x,p,f*d,tau,v*g);
    let y=0;const L=tief?600:380;for(let i=0;i<L&&p+i<n;i++){y+=(tief?.1:.2)*(z()-.5-y);x[p+i]+=v*(tief?1:.7)*y*Math.min(1,i/24)*(1-i/L)**2;}
    spiel.G.push([p/SR,Math.min(1,v)]);}
   dazu(pegle(K.tiefpass(x,2600,SR),.3*S.trommel.laut),1,.35);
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
  await luft();if(weg.delete(id))return;
  const klang=holeStil('spielleute').klang,gewoelbe=holeStil('choral').gewoelbe;
  spiele(S,{n,at,mix,raum,spiel,klang},seed+17);
  if(S.synth){if(!self.AstraWild)importScripts('wild.js?v='+V);if(!self.AT3STIL.synth)importScripts('stil/synth.js?v='+V);AT3STIL.synth.spiele(S,{n,at,mix,raum,spiel},seed+17);}
  await luft();if(weg.delete(id))return;
  const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.05);for(const w of WER)spiel[w]=ordne(spiel[w]);
  // Zeilenanfang = Einsatz der führenden Stimme
  const base=S.zeilen.map((q,k)=>partien.find(p=>p.k===k&&p.haupt).von),grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n],werZ=S.zeilen.map((q,k)=>WER.filter(w=>partien.some(p=>p.k===k&&p.w===w)));
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:S.bpm,melodie:name,stimme:st.role,vor:VOR/SR,taktS:S.takt*S.eh/480*60/S.bpm,schlag:spiel.T.map(([a,v])=>[a,v,0]),start:grenze.slice(0,-1).map(x=>x/SR),zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t0,
   mehr:!nurT,nurT,spiel,wer:werZ,satz:true,rollen:{T:stimmen.T.role,G:stimmen.G.role,D:stimmen.D.role}}});
  const mundN=Math.ceil(n/SR/.02)+2,mund={T:new Uint8Array(mundN),G:new Uint8Array(mundN),D:new Uint8Array(mundN)},H=S.hall,halle=gewoelbe(SR,H.sek,H.dunkel??.6,H.vorlauf??.03),aus=new Float32Array(n);
  let fertig=0;const offen=partien.slice().sort((a,b)=>a.von-b.von),zu=new Map();
  for(let k=0;k<S.zeilen.length;k++){
   const t1=performance.now(),letzte=k===S.zeilen.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE;
   // Alles singen, was vor dem Ende dieses Stücks einsetzt (Stimmen dürfen in die nächste Zeile hineinklingen), und die führende Stimme der Zeile für die Silben
   while(offen.length&&(offen[0].von+VOR<bis||offen[0].k<=k)){
    await luft();if(weg.delete(id))return;
    const p=offen.shift(),a=stimmeVon(p,p.w,stimmen[p.w],stimmen[p.w].power,S.bpm,WER.indexOf(p.w)),g=1.3*a.g*p.v*[1,.86,.76][p.viele-1]*(p.viele>1?(p.haupt?1.12:.88):1)*(S.stimmen?.[p.w]??1),m=Math.min(a.data.length,n-p.von);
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
