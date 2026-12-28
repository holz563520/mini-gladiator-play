// WAS DIE DATEI TUT: Gesang und Instrumente des Order of the Open Palm, der drei Mönche in der Halle der Toten (Phase MO, MOENCHE_FAHRPLAN.md): ruhiger dreistimmiger Gesang über einem liegenden Grundton,
//   dazu drei neue Instrumente: singende Kelche (gläsern, langsam anschwellend), Knochenorgel (weich, hauchig, wie Holzpfeifen) und die Glocke am Klingelbeutel. Kein Schlagzeug. self.AstraOrden = {singe, stimme, lies}.
// Eigener Weg im Hintergrundkern, nur für Lieder mit der Melodie „orden-…“: gesang-worker.js lädt diese Datei und orden.json erst dann. Alle anderen Lieder rührt sie nicht an. Nie im Hauptkern laden.
// Auftrag: {lied:{melodie:'orden-<name>'}, seed}. Zum Messen: spur:'stimme' = nur die Sänger mit Worten, spur:'band' = alles andere (Instrumente, Summen, Geist), nur:'L' = ein Sänger allein und ohne Hall.
// orden.json, je Lied: bpm (56 bis 66), schlaege (Länge), ausklang (Sekunden), laut, wie = übernimmt alles Fehlende von einem anderen Lied, hall {sek, nass, dunkel, stimmen}, pegel {L, G, P, X, kelche, orgel, glocke},
//   zeilen: ab (Schlag ab 0), text, laut {wort: Lautschrift} und sinn bei Latein, atem (Schläge Luft davor), teile {L|G|P: [Noten, Lautstärke]}: alle Teile einer Zeile singen denselben Text; der erste Teil führt.
//     Noten „MIDI:Schläge …“, r = Pause, +MIDI = Bindung auf derselben Silbe.
//   summen {G|P: [[ab, Noten, Stärke], …]} = mit geschlossenem Mund, ohne Worte und ohne Mundbewegung. geist [[ab, Noten, Text, laut, Stärke], …] = eine ferne Stimme, nur im Hall.
//   kelche [[von, bis, MIDI, Stärke], …], weichen = so viel bleibt von den Kelchen, solange Worte gesungen werden · orgel [[von, bis, "MIDI MIDI …", Stärke], …] · glocke [[Schlag, Stärke], …] (klingt nur, wenn es um Geld geht).
// Heraus wie bei allen Liedern: kopf, je Zeile ein stueck, fertig. Dazu kopf.orden = Einsätze je Instrument {K, O, B: [[Sekunde, Stärke], …]} und kopf.zeilen = [{von, bis, wer, text, sinn}].
// Die Stimmen sind frei gebaute Rollen aus Astra, kein Nachbau eines echten Sängers oder Chors. Melodie und Satz sind eigene Arbeit. Keine Aufnahmen. Gleicher Seed = gleicher Ton, höchstens 80 s, 32.000 Hz, 16 Bit.
// Benutzt aus dem Kern: SR, VOR, BLENDE, V, singbar, deckel, luft, weg, holeStil (Gewölbe aus stil/choral.js).
'use strict';
self.AstraOrden=(()=>{
 const TAU=2*Math.PI,weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x),hz=m=>440*2**((m-69)/12);
 const zufall=seed=>{let s=seed>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;};
 const tief=f=>{const k=1-Math.exp(-TAU*f/SR);let a=0;return x=>a+=k*(x-a);},hoch=f=>{const t=tief(f);return x=>x-t(x);};
 let J=null;const hole=()=>J?Promise.resolve(J):fetch('orden.json?v='+V).then(r=>{if(!r.ok)throw Error('orden.json '+r.status);return r.json();}).then(j=>J=j);
 const lies=t=>t.trim().split(/\s+/).map(x=>{const [m,b]=x.split(':');return{kind:m==='r'?'rest':m[0]==='+'?'tie':'note',midi:m==='r'?50:+m.replace('+',''),b:+b};});

 // wie: alles Fehlende kommt vom genannten Lied, pegel wird je Wert übernommen
 function stueck(A,name,tiefe=0){const roh=Object.hasOwn(A.lieder,name)&&A.lieder[name];if(!roh||tiefe>4)return null;if(!roh.wie)return roh;const b=stueck(A,roh.wie,tiefe+1);return b&&{...b,...roh,pegel:{...b.pegel,...roh.pegel}};}

 // ---------- Stimmen ----------
 // Lucrus führt hell und weich, Gravamen trägt ganz unten, Pius schwebt leise darüber, der Geist kommt von weit her. [Rolle aus Astra, Form, Art]
 // Art: kraft, cent = Tiefe des späten Schwingens, unten/oben = Grenzen in Hz, vorn = Anteil um 1.900 Hz (Worte), an = wie weit der erste Ton von unten kommt (Halbtöne)
 const GLATT={rough:.012,growl:0,creak:0,shake:0,slur:0,wild:0,fx:[1,1,1]};
 const MOENCH={
  L:['bote',{pitch:150,size:1.0,oq:.55,tilt:.66,breath:.07,presence:.8},{kraft:'normal',cent:13,unten:110,oben:8500,vorn:1.5,an:.4}],
  G:['richter',{pitch:88,size:1.15,oq:.52,tilt:.6,breath:.05,presence:.7},{kraft:'normal',cent:7,unten:60,oben:7000,vorn:1.2,an:.3}],
  P:['rekrut',{pitch:176,size:.93,oq:.6,tilt:.7,breath:.11,presence:.7},{kraft:'soft',cent:9,unten:150,oben:8000,vorn:.9,an:.25}],
  X:['hauptmann',{pitch:112,size:1.08,oq:.6,tilt:.7,breath:.16,presence:.6},{kraft:'soft',cent:16,unten:120,oben:2600,vorn:.4,an:.6}]};
 function stimme(z,bpm,w,noten,summt=false){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,[rolle,werte,art]=MOENCH[w],latein=!!z.laut&&!summt,singer={role:'orden',accent:latein?'us':'uk',power:art.kraft},seed=307+w.charCodeAt(0)*11,N=lies(noten);
  const akzent=E.accent,lexikon=E.getLexicon();let a;
  E.PRESETS.orden={...E.PRESETS[rolle],...GLATT,...werte,role:rolle};E.ORDER.push('orden');E.setAccent(singer.accent);if(latein)E.setLexicon(z.laut);
  X.shape=(T,rows,segs,f,voice)=>{
   form(T,rows,segs,{...f,vibrato:false},voice);
   for(const [j,q] of rows.entries())if(q.hz){
    const d=q.v1-q.v0,erst=!rows[j-1]?.hz,letzt=!rows[j+1]?.hz,a0=Math.max(0,Math.floor(q.t0*1000)),e=Math.min(T.n,Math.ceil(q.t1*1000)),ein=q.v0+Math.max(.38,d*.5),takt=4.9+.1*(seed%4);
    for(let i=a0;i<e;i++){const t=i/1000,u=(t-q.v0)/d;
     if(d>.8&&t>ein){const g=weich((t-ein)/.5)*weich((q.v1-t)/.14),s=Math.sin(TAU*takt*(t-ein));T.f0[i]=T.clockF0[i]*=2**(art.cent*g*s/1200);T.AV[i]*=1+.025*g*s;}   // lange Töne schwingen erst in der zweiten Hälfte, und nur wenig
     if(erst&&t<q.v0+.2)T.f0[i]=T.clockF0[i]*=2**(-art.an*Math.min(1,d/.7)*Math.exp(-Math.max(0,t-q.v0)/.04)/12);                                                // der erste Ton wird kurz von unten genommen
     if(d>.6&&u>0&&u<1){T.AV[i]*=.9+.16*Math.sin(Math.PI*Math.min(1,u*1.1));if(letzt)T.AV[i]*=1-.6*weich((u-.5)/.5);}                                  // anschwellen, am Zeilenende lang ausklingen
     T.F1[i]=Math.max(T.F1[i],1.03*T.f0[i]);}
   }};
  try{
   const text=summt?N.filter(q=>q.kind==='note').map(()=>'moo').join(' '):singbar(z.text),p=AstraGesang.analyse({text,split:summt?'':z.teilung||''},singer),t=b=>Math.round(b*480);
   if(p.groups.length!==N.filter(q=>q.kind==='note').length)throw Error('Notes do not fit: '+text+' ('+p.split+', '+w+')');
   const ev=N.map(q=>({kind:q.kind,midi:q.midi,ticks:t(q.b)}));if(z.atem&&!summt)ev.unshift({kind:'breath',midi:45,ticks:t(z.atem)});
   a=AstraGesang.phrase({bpm,transpose:0,singer},{text,split:p.split,chords:'',events:ev},p,0,{...X.defaults,person:{seed,i:w==='L'?1:2+'GPX'.indexOf(w),first:ev[0].kind==='note'?0:1,rand:E.core.rng(seed)}},false);
  }finally{X.shape=form;delete E.PRESETS.orden;E.ORDER.splice(E.ORDER.indexOf('orden'),1);E.setLexicon(lexikon);E.setAccent(akzent);}
  // Nur Klangfarbe und Ausgleich, keine Verzerrung. Summen: so dumpf, dass der Mund zu klingt
  const x=a.data,h=hoch(art.unten),mi=hoch(1900),ob=tief(summt?560:art.oben),ob2=tief(summt?900:art.oben*1.4),hu=tief(12);let e=0,c=0;
  for(let i=0;i<x.length;i++){let y=h(x[i]);y=ob2(ob(y+(summt?0:art.vorn)*mi(y)));const n=hu(Math.abs(y));x[i]=y/(.04+n)**.4;}
  for(const y of x)if(Math.abs(y)>.02){e+=y*y;c++;}a.g=c?.125/Math.sqrt(e/c):1;
  a.ab=Math.round((a.rows.find(r=>r.kind!=='breath')?.t0??a.lead??0)*SR);return a;       // ab: Abtastwert, an dem der erste Schlag der Noten liegt
 }

 // ---------- Instrumente ----------
 // Singender Kelch: fast reiner Ton mit wenig Obertönen, schwillt langsam an, der kreisende Finger lässt ihn leise schweben, am Rand reibt es kaum hörbar. Klingt nach, wenn der Finger geht.
 function kelch(x,a,e,m,v,z){
  const f=hz(m)*2**((z()-.5)*4/1200),n=x.length,an=SR*(.9+.5*z()),nach=SR*1.6,kreis=2.6+1.7*z(),p0=TAU*z(),p1=TAU*z(),bis=Math.min(n,e+Math.round(nach*2.4));let r=0,r2=0,ph=0;
  for(let i=Math.max(0,a);i<bis;i++){
   const t=(i-a)/SR,o=weich((i-a)/an)*(i<e?1:Math.exp(-(i-e)/(nach*.42))),schweb=1+.07*Math.sin(TAU*kreis*t+p0)+.03*Math.sin(TAU*.31*t+p1);
   ph+=f*(1+.0006*Math.sin(TAU*.23*t+p1))/SR;ph-=ph|0;const q=TAU*ph;r+=.5*(z()-.5-r);r2+=.08*(r-r2);
   x[i]+=v*o*schweb*(Math.sin(q)+.1*Math.sin(2*q+p0)+.035*Math.sin(3*q)+.02*o*Math.sin(2.71*q+p1)+(i<e?.5*(r-r2)*Math.sin(q+1):0));
  }
 }
 // Knochenorgel: gedeckte Holzpfeife. Grundton, dazu vor allem ungerade Obertöne, Luft rauscht im Rohr mit, beim Ansprechen ein kurzes Hauchen. Der Wind schwankt ein wenig.
 function pfeife(x,a,e,m,v,z){
  const f=hz(m),n=x.length,an=SR*(.1+.04*z()),ab=SR*.22,p0=TAU*z(),bis=Math.min(n,e+Math.round(ab)),k=1-Math.exp(-TAU*f*1.6/SR);let ph=0,r=0,r2=0,r3=0;
  for(let i=Math.max(0,a);i<bis;i++){
   const t=(i-a)/SR,o=weich((i-a)/an)*weich((bis-i)/ab),wind=1+.03*Math.sin(TAU*.7*t+p0)+.012*Math.sin(TAU*5.3*t+p0);
   ph+=f/SR;ph-=ph|0;const q=TAU*ph;r+=k*(z()-.5-r);r2+=k*(r-r2);r3+=.02*(r2-r3);const hauch=(r2-r3)*(1.1+5*Math.exp(-t/.05));
   x[i]+=v*o*wind*(Math.sin(q)+.08*Math.sin(2*q)+.24*Math.sin(3*q+.4)+.07*Math.sin(5*q+.9)+hauch);
  }
 }
 // Glocke am Klingelbeutel: klein und hell, Teiltöne einer gegossenen Glocke (Unterton, Schlagton, kleine Terz, Quinte, Oktave …), jeder verklingt für sich
 const TEILE=[[.5,.5,1.5],[1,1,1.1],[1.19,.45,.8],[1.5,.3,.6],[2,.4,.5],[2.51,.2,.32],[3.01,.16,.24],[4.07,.09,.16]];
 function glocke(x,a,m,v,z){
  const f=hz(m),n=x.length;
  for(const [mal,g,tau] of TEILE){const w=TAU*f*mal*(1+.0015*(z()-.5))/SR,d=Math.exp(-1/(SR*tau)),p=TAU*z();let o=v*g;for(let i=a;i<n&&o>1e-5;i++){x[i]+=o*Math.min(1,(i-a)/40)*Math.sin(w*(i-a)+p);o*=d;}}
  let r=0;for(let i=0;i<500&&a+i<n;i++){r+=.4*(z()-.5-r);x[a+i]+=v*.6*r*(1-i/500)**2;}      // der Klöppel
 }

 async function singe(d,M,t0){
  const {id}=d,seed=d.seed>>>0,name=String(d.melodie||d.lied.melodie).replace(/^orden-/,''),S=stueck(await hole(),name);
  if(!S||!Array.isArray(S.zeilen)||!S.zeilen.length)throw Error('Unknown chant: '+name);
  const bpm=S.bpm,at=b=>VOR+Math.round(b*60/bpm*SR),n=at(S.schlaege)+Math.round(SR*S.ausklang),P={L:1,G:1,P:1,X:1,kelche:1,orgel:1,glocke:1,...S.pegel},H=S.hall,z=zufall(Math.imul(seed,1540483477)+4201);
  if(n>SR*80)throw Error('Song longer than 80 s');
  const worte=!d.spur||d.spur==='stimme',rest=!d.spur||d.spur==='band',allein=d.nur||'',mix=new Float32Array(n),raum=new Float32Array(n),orden={K:[],O:[],B:[]},VORAUS=Math.round(SR*.05);
  // Instrumente
  if(rest&&!allein){
   const x=new Float32Array(n);for(const [von,bis,m,v=1] of S.kelche||[]){kelch(x,at(von),at(bis),m,v,z);orden.K.push([at(von)/SR,Math.min(1,v)]);}
   // Die Kelche machen Platz, solange jemand Worte singt (weichen = Rest ihrer Stärke), und blühen in den Pausen und im Ausklang wieder auf
   const platz=new Float32Array(n).fill(1),bleibt=S.weichen??1,r=SR*.5;
   if(bleibt<1)for(const q of S.zeilen){const a=at(q.ab),e=at(q.ab+lies(Object.values(q.teile)[0][0]).reduce((s,x)=>s+x.b,0));for(let i=Math.max(0,a-r);i<Math.min(n,e+r);i++)platz[i]=Math.min(platz[i],1-(1-bleibt)*weich(Math.min(1,(i-a+r)/r,(e+r-i)/r)));}
   const f=tief(5200);for(let i=0;i<n;i++){const y=f(x[i])*.05*P.kelche*platz[i];mix[i]+=.55*y;raum[i]+=1.2*y;}
   await luft();if(weg.delete(id))return;
   const o=new Float32Array(n);for(const [von,bis,toene,v=1] of S.orgel||[]){String(toene).split(' ').forEach((m,i)=>pfeife(o,at(von)-800,at(bis),+m,v*(i?.8:1),z));orden.O.push([at(von)/SR,Math.min(1,v)]);}
   const g=tief(2400),g2=tief(3200);for(let i=0;i<n;i++){const y=g2(g(o[i]))*.045*P.orgel;mix[i]+=.8*y;raum[i]+=.9*y;}
   const b=new Float32Array(n);for(const [ab,v=1] of S.glocke||[]){glocke(b,at(ab),S.glockenton||86,v,z);orden.B.push([at(ab)/SR,Math.min(1,v)]);}
   for(let i=0;i<n;i++){const y=b[i]*.035*P.glocke;mix[i]+=.7*y;raum[i]+=1.1*y;}
   await luft();if(weg.delete(id))return;
  }
  // Stimmen: jede Stimme jeder Zeile als eigene Partie; der erste Teil führt die Zeile (Silben, Sprechblase)
  const partien=[];S.zeilen.forEach((q,k)=>Object.entries(q.teile).forEach(([w,[noten,v=1]],i)=>partien.push({k,w,q,noten,v,haupt:!i})));
  for(const w of ['G','P'])for(const [ab,noten,v=1] of S.summen?.[w]||[])partien.push({k:-1,w,q:{ab},noten,v,summt:true});
  for(const [ab,noten,text,laut,v=1] of S.geist||[])partien.push({k:-1,w:'X',q:{ab,text,laut},noten,v,geist:true});
  const mundN=Math.ceil(n/SR/.02)+2,mund={L:new Uint8Array(mundN),G:new Uint8Array(mundN),P:new Uint8Array(mundN),X:new Uint8Array(mundN)},zu=new Map(),zeilen=[];
  for(const p of partien){
   const laut=p.summt||p.geist?rest:worte;if(allein?p.w!==allein||p.summt:!laut)continue;
   await luft();if(weg.delete(id))return;
   const a=stimme(p.q,bpm,p.w,p.noten,p.summt),von=at(p.q.ab)-a.ab-VORAUS,g=a.g*p.v*P[p.w]*(p.summt?.3:p.geist?.5:1),nass=allein?0:p.geist?2.4:H.stimmen??1,trocken=p.geist?.12:1;
   for(let i=Math.max(0,-von);i<a.data.length&&von+i<n;i++){const x=g*a.data[i];mix[von+i]+=trocken*x;raum[von+i]+=nass*x;}
   if(p.summt)continue;
   for(const x of a.mouth){const j=Math.round((x.t+von/SR)/.02);if(j>=0&&j<mundN)mund[p.w][j]=Math.max(mund[p.w][j],Math.round(255*Math.max(0,Math.min(1,x.o))));}
   if(p.k<0)continue;
   const y=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+von/SR,r.t1+von/SR,r.txt,r.note]),e=zu.get(p.k)||zu.set(p.k,{lage:{},silben:null}).get(p.k);e.lage[p.w]=y.map(x=>x[3]);if(p.haupt)e.silben=y;
  }
  S.zeilen.forEach((q,k)=>{const L=lies(Object.values(q.teile)[0][0]),lang=L.reduce((s,x)=>s+x.b,0);zeilen.push({von:at(q.ab)/SR,bis:at(q.ab+lang)/SR,wer:Object.keys(q.teile).join(''),text:q.text,...(q.sinn?{sinn:q.sinn}:{})});});
  const base=S.zeilen.map(q=>at(q.ab)-VOR-(q.atem?Math.round(q.atem*60/bpm*SR):0)),grenze=[0,...base.slice(1).map(b=>Math.max(0,b+VOR-BLENDE)),n];
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm,melodie:'orden-'+name,vor:VOR/SR,taktS:60/bpm,schlag:[],start:grenze.slice(0,-1).map(x=>x/SR),zeile0:S.zeilen.map(q=>at(q.ab)/SR),bandMs:performance.now()-t0,
   wer:S.zeilen.map(q=>Object.keys(q.teile)),orden,zeilen,rollen:{L:MOENCH.L[0],G:MOENCH.G[0],P:MOENCH.P[0]}}});
  // Gewölbe über alles, dann in Stücke je Zeile
  const aus=new Float32Array(n),hall=allein?null:holeStil('choral').gewoelbe(SR,H.sek,H.dunkel??.6,H.vorlauf??.035)(raum),ende=SR*Math.min(1.8,S.ausklang*.8);
  for(let i=0;i<n;i++)aus[i]=deckel(S.laut*(mix[i]+(hall?H.nass*hall[i]:0))*weich((n-1-i)/ende));
  for(let k=0;k<S.zeilen.length;k++){
   await luft();if(weg.delete(id))return;
   const t1=performance.now(),letzte=k===S.zeilen.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,pcm=new Int16Array(bis-von);
   for(let i=0;i<pcm.length;i++){let x=aus[von+i];if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&pcm.length-i<=BLENDE)x*=(pcm.length-i-.5)/BLENDE;pcm[i]=Math.round(x*32767);}
   const j0=Math.floor((von+(k?BLENDE:0))/SR/.02),j1=Math.min(mundN,Math.ceil(bis/SR/.02)+1),muender={},alle=new Uint8Array(j1-j0);
   for(const w of ['L','G','P','X']){const m=mund[w].slice(j0,j1);if(m.some(y=>y>0)){muender[w]=m;m.forEach((y,i)=>{if(y>alle[i])alle[i]=y;});}}
   const q=zu.get(k)||{lage:{},silben:[]};
   self.postMessage({id,stueck:{k,pcm,mund:alle,stimmen:muender,mund0:j0*.02,silben:q.silben||[],lage:q.lage,ms:performance.now()-t1}},[pcm.buffer,alle.buffer,...Object.values(muender).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,stimme,lies};
})();
