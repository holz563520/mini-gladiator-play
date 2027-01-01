// WAS DIE DATEI TUT: Klang der Band im Trainingskeller (Phase KM, KELLERMUSIK_FAHRPLAN.md): Motivations-Death-Metal. Tiefe Gitarrenwand, Doppelbass, schwerer Marsch, acht Instrumente aus dem Ludus, Growl und tiefer Gesang mit gerolltem R. self.AstraKeller = {singe, stimme, namen}.
// Eigener Weg im Hintergrundkern, nur für Lieder mit der Melodie „keller-…“: gesang-worker.js lädt dann wild.js (Klänge, Growl) und diese Datei. Alle anderen Lieder rührt sie nicht an. Nie im Hauptkern laden.
// Auftrag: {lied:{melodie:'keller-<name>', namen:['Brutus', …]}, seed}. namen: 0 bis 6 Leute, die gerade üben; weniger als sechs wiederholen sich, ganz ohne ruft Gravius „Nobody!“. spur:'band' oder 'stimme' = nur diese Hälfte (Messen).
// Noten, Text und Ablauf: kellerband.json. Je Lied: tempo [[ab Takt, Schläge je Minute], …], takte, ausklang (Sekunden), laut, teile [[Name, ab Takt], …],
//   riff {Teil: [Takt, …]} = Sechzehntel „MIDI:Länge“, x = Handballen, r = Pause; solo [[Instrument, ab Schlag, Noten „MIDI:Schläge“, Stärke], …]; pegel je Spur,
//   zeilen: ab (Schlag ab 0), wer (G Gravius, C Chor mit Gravius), art (growl, gesang, rede), noten „MIDI:Schläge …“, text (mit {name1} … {name6}, dann platz = Schläge statt noten), latein {wort: Lautschrift}, sinn, v = Lautstärke.
// Heraus wie bei allen Liedern: kopf (dazu kopf.keller = Schläge je Musiker für das Bild, kopf.zeilen = gesungener Text mit Namen), je Zeile ein stueck, fertig. Die Stimmen sind frei gebaute Rollen aus Astra, kein Nachbau eines echten Sängers. Keine Aufnahmen. Gleicher Seed = gleicher Ton.
// Klarer Gesang (KM12, nur Lieder mit satz statt zeilen): stimmen {Kürzel: Rolle aus SAENGER}, satz [{ab, text, atem (Schläge Luft davor), kraft, teile {Kürzel: [Noten, Lautstärke, wie viele Sänger]}}, …]; alle Teile einer Zeile singen denselben Text im selben Schlag.
//   KM13: mit: true = weitere Stimmen steigen in die laufende Zeile ein (eigenes stueck, steht nicht in kopf.zeilen). {ab, wer:'T', art:'rede', text, dauer, rein:true} = ein gesprochenes Wort von Thud, unverzerrt.
// Instrumentalstücke (KM14, art:'spiel', zeilen: []): keine Stimme, je Teil ein stueck. takt {Teil: [Takt, …]} = Schläge von Thud je Takt, „K0 F1 S2:.7“ = Zeichen, Schlag im Takt, Stärke (K Fußtrommel, F Fell, S Stiefel, E Topf, C Kette, B Blech, b kleines Blech, D Dumpf, W Wirbel über einen Schlag).
//   Teile mit Ziffer am Ende (runde2) nehmen takt und riff vom Namen ohne Ziffer, wenn sie keine eigenen haben. solo kennt zusätzlich orgel (Gravius führt), schelle (kurze Glocke) und kessel (Thuds gestimmte Kessel).
//   wie: 'name' übernimmt alles Fehlende von einem anderen Lied. luecke = wie tief die Gitarren im Bereich der Worte (um 1.900 Hz) ausweichen. leise: true im Auftrag = nur leise Orgel und Harfe (Probe ohne Band).
'use strict';
self.AstraKeller=(()=>{
 const TAU=2*Math.PI,SEK=125,weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x),hz=m=>440*2**((m-69)/12);
 let J=null;const hole=()=>J?Promise.resolve(J):fetch('kellerband.json?v='+V).then(r=>{if(!r.ok)throw Error('kellerband.json '+r.status);return r.json();}).then(j=>J=j);
 const lies=t=>t.trim().split(/\s+/).map(x=>{const [m,b]=x.split(':');return{kind:m==='r'?'rest':'note',midi:m==='r'?45:+m,b:+b};});

 // ---------- Stimmen ----------
 // Gravius: tief, groß, eng gedrückt, knurrt leicht mit; Chor: rau und weit hinten; Thud und der Mann beim Training sprechen
 const FORM={G:{pitch:80,size:1.21,rough:.1,growl:.14,creak:.12,breath:.05,oq:.42,tilt:.42,presence:.95,slur:0},C:{rough:.09,growl:.05,creak:0,breath:.07,presence:.85,slur:0},
  T:{pitch:128,size:1.02,rough:.05,growl:0,creak:0,breath:.07,presence:.95,slur:0},R:{pitch:170,size:.95,rough:.02,growl:0,creak:.1,breath:.14,presence:.95,slur:0}};
 const CHOR=[['krassus',0,1,0],['hauptmann',0,.8,520],['moderator',7,.85,300],['wirt',7,.7,780],['schmiedin',12,.62,430]];
 function stimme(z,bpm,art,rolle,plus,nr){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,singer={role:'keller',accent:z.latein?'us':'uk',power:'strong'},rede=!!z.rede;
  E.PRESETS.keller={...E.PRESETS[rolle],...FORM[art],role:'keller'};E.ORDER.push('keller');E.setAccent(singer.accent);if(z.latein)E.setLexicon(z.latein);
  X.shape=(T,rows,segs,f,voice)=>{
   const vor=T.f0.slice(0,T.n);form(T,rows,segs,f,voice);
   if(rede){const h=Array.from(vor).filter((_,i)=>i%10===0&&T.AV[i]>.2).sort((a,b)=>a-b),mitte=h[h.length>>1]||120;for(let i=0;i<T.n;i++)T.f0[i]=T.clockF0[i]=voice.pitch*Math.max(.6,Math.min(1.8,vor[i]/mitte));}
   else if(art==='G')for(const r of rows)if(r.hz){      // jeder Ton wird von unten angedrückt und sackt am Ende ab
    const a=Math.floor(r.t0*1000),e=Math.min(T.n,Math.ceil(r.t1*1000));for(let i=a;i<e;i++){const t=(i-a)/1000,u=(e-i)/1000,c=-1.5*Math.exp(-t/.05)-(u<.13&&r.t1-r.t0>.6?1.3*(1-u/.13):0);T.f0[i]=T.clockF0[i]*=2**(c/12);T.SUB[i]=Math.max(T.SUB[i],.24);}}
   // Gerolltes R: die Zungenspitze schlägt 25-mal je Sekunde an, F3 bleibt oben (kein englisches R)
   if(!rede)for(const s of segs)if(s.p==='r'){const a=Math.floor(s.t0*1000),e=Math.min(T.n,Math.ceil(s.t1*1000)+12);for(let i=Math.max(0,a);i<e;i++){const q=.5+.5*Math.cos(TAU*25*(i-a)/1000);T.AV[i]*=.16+1.05*q**.7;T.AH[i]*=.3;T.F1[i]=Math.max(T.F1[i],430);T.F2[i]=T.F2[i]*.4+.6*1350;T.F3[i]=Math.max(T.F3[i],2450);}}
  };
  let a;
  try{
   const p=AstraGesang.analyse({text:z.text,split:z.teilung||''},singer),tick=480;let ev;
   if(z.noten)ev=lies(z.noten).map(q=>({kind:q.kind,midi:q.midi+(q.kind==='rest'?0:plus),ticks:Math.round(q.b*tick)}));
   else{const d=z.dauer*tick/p.groups.length;ev=p.groups.map((_,i)=>({kind:'note',midi:48,ticks:Math.round(d*(i+1))-Math.round(d*i)}));}
   if(p.groups.length!==ev.filter(e=>e.kind==='note').length)throw Error('Notes do not fit: '+z.text+' ('+p.split+')');
   // Das R am Silbenanfang bekommt mehr Zeit, sonst kann es nicht rollen
   if(!rede)for(const g of p.groups)for(const s of g.parts)if(s.p==='r')s.d*=art==='G'?2.1:1.5;
   a=AstraGesang.phrase({bpm,transpose:0,singer},{text:z.text,split:p.split,chords:'',events:ev},p,0,{...X.defaults,vibrato:art==='C',slide:art!=='G',air:false,link:!rede},false);
  }finally{X.shape=form;delete E.PRESETS.keller;E.ORDER.splice(E.ORDER.indexOf('keller'),1);if(z.latein)E.setLexicon({});}
  const x=a.data,{hoch,tief}=AstraWild.klang,h=hoch(art==='G'?60:140),mi=hoch(1700),ob=tief(8200),hu=tief(18);let e=0,c=0;
  for(let i=0;i<x.length;i++){let y=h(x[i]);y+=(art==='G'?3.6:2)*mi(y);const n=hu(Math.abs(y));y/=(.03+n)**.5;x[i]=y;}
  for(const y of x)if(Math.abs(y)>.03){e+=y*y;c++;}const g=c?.16/Math.sqrt(e/c):1;e=0;c=0;
  for(let i=0;i<x.length;i++){x[i]=ob(z.rein?1.4*g*x[i]:Math.tanh((art==='G'?2:1.4)*g*x[i]));if(Math.abs(x[i])>.01){e+=x[i]*x[i];c++;}}
  a.g=c?.125/Math.sqrt(e/c):1;return a;
 }

 // Growl aus wild.js (rachen), hier zweimal übereinander: einmal der Riese, einmal tiefer und später. Das R rollt auch im Growl.
 function growl(z,bpm,noten,seed){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,G=AstraGesang,satz=G.phrase,{hoch,tief}=AstraWild.klang;if(z.latein)E.setLexicon(z.latein);
  X.shape=(T,rows,segs,f,voice)=>{form(T,rows,segs,f,voice);for(const s of segs)if(s.p==='r'){const a=Math.floor(s.t0*1000),e=Math.min(T.n,Math.ceil(s.t1*1000)+12);for(let i=Math.max(0,a);i<e;i++){T.AV[i]*=.14+1.1*(.5+.5*Math.cos(TAU*24*(i-a)/1000))**.7;T.AH[i]*=.3;T.F2[i]=T.F2[i]*.4+.6*1350;T.F3[i]=Math.max(T.F3[i],2450);}}};
  G.phrase=(s,l,p,...r)=>{for(const g of p.groups)for(const q of g.parts)if(q.p==='r')q.d*=1.8;return satz(s,l,p,...r);};
  const eine=(role,q)=>AstraWild.rachen({fx:'growl',s:{bpm,singer:{accent:z.latein?'us':'uk'},lines:[{text:z.text,events:noten.map(n=>({kind:n.kind,midi:n.midi+q,ticks:Math.round(n.b*480)}))}]}},{role},seed+q);
  try{const a=eine('schmied',0),b=eine('krassus',-5),n=a.data.length,x=new Float32Array(n),sp=SR*.011|0,h=hoch(70),t=tief(420);let e=0,c=0;
   for(let i=0;i<n;i++){const y=.78*a.g*a.data[i]+(i>=sp&&i-sp<b.data.length?.55*b.g*b.data[i-sp]:0);x[i]=Math.tanh(2.2*h(y+.5*t(y)));if(Math.abs(x[i])>.02){e+=x[i]*x[i];c++;}}
   return{data:x,rows:a.rows,mouth:a.mouth,g:c?.14/Math.sqrt(e/c):1};
  }finally{X.shape=form;G.phrase=satz;if(z.latein)E.setLexicon({});}
 }
 // Ein Name, gleich wie lang, passt in seinen Platz: kurze Silben vorn, die letzte bleibt liegen. Beinamen fallen weg, wenn es sonst zu eng wird.
 function namen(roh,platz){
  let t=String(roh??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z' -]/g,'').replace(/-/g,' ').trim().replace(/\s+/g,' ')||'Nobody';
  const zaehle=x=>zerlege(x,{},{role:'schmied',accent:'uk',power:'normal'}).groups.length;let n;
  try{n=zaehle(t);if(n>5){t=t.split(' ')[0];n=zaehle(t);}}catch(e){t='Nobody';n=3;}
  const kurz=n>1?Math.min(.5,(platz-.7)/(n-1)):0,rest=platz-kurz*(n-1),noten=Array.from({length:n},(_,i)=>({kind:'note',midi:i===n-1?38:i?40:41,b:i===n-1?rest:kurz}));
  return{text:t+'!',noten};
 }

 // Growl aus wild.js (rachen), hier zweimal übereinander: einmal der Riese, einmal tiefer und später. Das R rollt auch im Growl.
 function growl(z,bpm,noten,seed){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,G=AstraGesang,satz=G.phrase,{hoch,tief}=AstraWild.klang;if(z.latein)E.setLexicon(z.latein);
  X.shape=(T,rows,segs,f,voice)=>{form(T,rows,segs,f,voice);for(const s of segs)if(s.p==='r'){const a=Math.floor(s.t0*1000),e=Math.min(T.n,Math.ceil(s.t1*1000)+12);for(let i=Math.max(0,a);i<e;i++){T.AV[i]*=.14+1.1*(.5+.5*Math.cos(TAU*24*(i-a)/1000))**.7;T.AH[i]*=.3;T.F2[i]=T.F2[i]*.4+.6*1350;T.F3[i]=Math.max(T.F3[i],2450);}}};
  G.phrase=(s,l,p,...r)=>{for(const g of p.groups)for(const q of g.parts)if(q.p==='r')q.d*=1.8;return satz(s,l,p,...r);};
  const eine=(role,q)=>AstraWild.rachen({fx:'growl',s:{bpm,singer:{accent:z.latein?'us':'uk'},lines:[{text:z.text,events:noten.map(n=>({kind:n.kind,midi:n.midi+q,ticks:Math.round(n.b*480)}))}]}},{role},seed+q);
  try{const a=eine('schmied',0),b=eine('krassus',-5),n=a.data.length,x=new Float32Array(n),sp=SR*.011|0,h=hoch(70),t=tief(420);let e=0,c=0;
   for(let i=0;i<n;i++){const y=.78*a.g*a.data[i]+(i>=sp&&i-sp<b.data.length?.55*b.g*b.data[i-sp]:0);x[i]=Math.tanh(2.2*h(y+.5*t(y)));if(Math.abs(x[i])>.02){e+=x[i]*x[i];c++;}}
   return{data:x,rows:a.rows,mouth:a.mouth,g:c?.14/Math.sqrt(e/c):1};
  }finally{X.shape=form;G.phrase=satz;if(z.latein)E.setLexicon({});}
 }
 // Ein Name, gleich wie lang, passt in seinen Platz: kurze Silben vorn, die letzte bleibt liegen. Beinamen fallen weg, wenn es sonst zu eng wird.
 function namen(roh,platz){
  let t=String(roh??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z' -]/g,'').replace(/-/g,' ').trim().replace(/\s+/g,' ')||'Nobody';
  const zaehle=x=>zerlege(x,{},{role:'schmied',accent:'uk',power:'normal'}).groups.length;let n;
  try{n=zaehle(t);if(n>5){t=t.split(' ')[0];n=zaehle(t);}}catch(e){t='Nobody';n=3;}
  const kurz=n>1?Math.min(.5,(platz-.7)/(n-1)):0,rest=platz-kurz*(n-1),noten=Array.from({length:n},(_,i)=>({kind:'note',midi:i===n-1?38:i?40:41,b:i===n-1?rest:kurz}));
  return{text:t+'!',noten};
 }

 // Growl aus wild.js (rachen), hier zweimal übereinander: einmal der Riese, einmal tiefer und später. Das R rollt auch im Growl.
 function growl(z,bpm,noten,seed){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,G=AstraGesang,satz=G.phrase,{hoch,tief}=AstraWild.klang;if(z.latein)E.setLexicon(z.latein);
  X.shape=(T,rows,segs,f,voice)=>{form(T,rows,segs,f,voice);for(const s of segs)if(s.p==='r'){const a=Math.floor(s.t0*1000),e=Math.min(T.n,Math.ceil(s.t1*1000)+12);for(let i=Math.max(0,a);i<e;i++){T.AV[i]*=.14+1.1*(.5+.5*Math.cos(TAU*24*(i-a)/1000))**.7;T.AH[i]*=.3;T.F2[i]=T.F2[i]*.4+.6*1350;T.F3[i]=Math.max(T.F3[i],2450);}}};
  G.phrase=(s,l,p,...r)=>{for(const g of p.groups)for(const q of g.parts)if(q.p==='r')q.d*=1.8;return satz(s,l,p,...r);};
  const eine=(role,q)=>AstraWild.rachen({fx:'growl',s:{bpm,singer:{accent:z.latein?'us':'uk'},lines:[{text:z.text,events:noten.map(n=>({kind:n.kind,midi:n.midi+q,ticks:Math.round(n.b*480)}))}]}},{role},seed+q);
  try{const a=eine('schmied',0),b=eine('krassus',-5),n=a.data.length,x=new Float32Array(n),sp=SR*.011|0,h=hoch(70),t=tief(420),zahn=AstraWild.klang.filter(.8);let e=0,c=0;
   for(let i=0;i<n;i++){const y=.78*a.g*a.data[i]+(i>=sp&&i-sp<b.data.length?.55*b.g*b.data[i-sp]:0);x[i]=Math.tanh(2*h(y+.4*t(y)+1.5*zahn(y,2300).b));if(Math.abs(x[i])>.02){e+=x[i]*x[i];c++;}}
   return{data:x,rows:a.rows,mouth:a.mouth,g:c?.14/Math.sqrt(e/c):1};
  }finally{X.shape=form;G.phrase=satz;if(z.latein)E.setLexicon({});}
 }
 // Ein Name, gleich wie lang, passt in seinen Platz: kurze Silben vorn, die letzte bleibt liegen. Beinamen fallen weg, wenn es sonst zu eng wird.
 function namen(roh,platz){
  let t=String(roh??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z' -]/g,'').replace(/-/g,' ').trim().replace(/\s+/g,' ')||'Nobody';
  const zaehle=x=>zerlege(x,{},{role:'schmied',accent:'uk',power:'normal'}).groups.length;let n;
  try{n=zaehle(t);if(n>5){t=t.split(' ')[0];n=zaehle(t);}}catch(e){t='Nobody';n=3;}
  const kurz=n>1?Math.min(.5,(platz-.7)/(n-1)):0,rest=platz-kurz*(n-1),noten=Array.from({length:n},(_,i)=>({kind:'note',midi:i===n-1?38:i?40:41,b:i===n-1?rest:kurz}));
  return{text:t+'!',noten};
 }

 // Growl aus wild.js (rachen), hier zweimal übereinander: einmal der Riese, einmal tiefer und später. Das R rollt auch im Growl.
 function growl(z,bpm,noten,seed){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,G=AstraGesang,satz=G.phrase,{hoch,tief}=AstraWild.klang;if(z.latein)E.setLexicon(z.latein);
  X.shape=(T,rows,segs,f,voice)=>{form(T,rows,segs,f,voice);for(const s of segs)if(s.p==='r'){const a=Math.floor(s.t0*1000),e=Math.min(T.n,Math.ceil(s.t1*1000)+12);for(let i=Math.max(0,a);i<e;i++){T.AV[i]*=.14+1.1*(.5+.5*Math.cos(TAU*24*(i-a)/1000))**.7;T.AH[i]*=.3;T.F2[i]=T.F2[i]*.4+.6*1350;T.F3[i]=Math.max(T.F3[i],2450);}}};
  G.phrase=(s,l,p,...r)=>{for(const g of p.groups)for(const q of g.parts)if(q.p==='r')q.d*=1.8;return satz(s,l,p,...r);};
  const eine=(role,q)=>AstraWild.rachen({fx:'growl',s:{bpm,singer:{accent:z.latein?'us':'uk'},lines:[{text:z.text,events:noten.map(n=>({kind:n.kind,midi:n.midi+q,ticks:Math.round(n.b*480)}))}]}},{role},seed+q);
  try{const a=eine('schmied',0),b=eine('krassus',-5),n=a.data.length,x=new Float32Array(n),sp=SR*.011|0,h=hoch(70),t=tief(420),zahn=AstraWild.klang.filter(.8);let e=0,c=0;
   for(let i=0;i<n;i++){const y=.78*a.g*a.data[i]+(i>=sp&&i-sp<b.data.length?.55*b.g*b.data[i-sp]:0);x[i]=Math.tanh(2*h(y+.4*t(y)+1.5*zahn(y,2300).b));if(Math.abs(x[i])>.02){e+=x[i]*x[i];c++;}}
   return{data:x,rows:a.rows,mouth:a.mouth,g:c?.14/Math.sqrt(e/c):1};
  }finally{X.shape=form;G.phrase=satz;if(z.latein)E.setLexicon({});}
 }
 // Ein Name, gleich wie lang, passt in seinen Platz: kurze Silben vorn, die letzte bleibt liegen. Beinamen fallen weg, wenn es sonst zu eng wird.
 function namen(roh,platz){
  let t=String(roh??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z' -]/g,'').replace(/-/g,' ').trim().replace(/\s+/g,' ')||'Nobody';
  const zaehle=x=>zerlege(x,{},{role:'schmied',accent:'uk',power:'normal'}).groups.length;let n;
  try{n=zaehle(t);if(n>5){t=t.split(' ')[0];n=zaehle(t);}}catch(e){t='Nobody';n=3;}
  const kurz=n>1?Math.min(.5,(platz-.7)/(n-1)):0,rest=platz-kurz*(n-1),noten=Array.from({length:n},(_,i)=>({kind:'note',midi:i===n-1?38:i?40:41,b:i===n-1?rest:kurz}));
  return{text:t+'!',noten};
 }

 // satz: summen=true hält den Mund geschlossen. Eine Mmm-Silbe je Ton, auch bei mehrstimmigen Phrasen.
 // ---------- Klarer Gesang (KM12) ----------
 // Frei erfundene Rollen aus Astra, geglättet: kein Knurren, kein Knarren, kein Übersteuern. halb = Vibrato in Cent
 const SAENGER={G:['schmied',{pitch:94,size:1.15,oq:.5,tilt:.56,breath:.05,presence:.85}],K:['spaeher',{size:1.05,oq:.5,tilt:.62,breath:.05,presence:.8}],T:['wirt',{size:1.12,oq:.5,breath:.05,presence:.75}],C:['krassus',{pitch:80,size:1.19,oq:.49,tilt:.55,breath:.05,presence:.75}],
  R:['tribunin',{oq:.5,tilt:.68,breath:.06,presence:.85}],B:['frau',{size:.88,oq:.54,tilt:.62,breath:.08,presence:.85}],H:['chronistin',{oq:.52,tilt:.62,breath:.07,presence:.75}]};
 const GLATT={rough:.012,growl:0,creak:0,shake:0,slur:0,wild:0,fx:[1,1,1]};
 function klar(z,bpm,wer,noten,nr=0){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,[rolle,werte]=SAENGER[wer],singer={role:'keller',accent:'uk',power:z.kraft||'strong'},seed=211+wer.charCodeAt(0)*7+nr*53,vorn=nr===0,cent=vorn?26:16;
  E.PRESETS.keller={...E.PRESETS[rolle],...GLATT,...werte,role:rolle};E.ORDER.push('keller');E.setAccent('uk');let a;
  X.shape=(T,rows,segs,f,voice)=>{
   form(T,rows,segs,{...f,vibrato:false},voice);
   // Resonanzen und nasale Kopplung des /m/ aus StimmeEN, mit ruhigem An- und Abschwellen.
   if(z.hauch)for(let i=0;i<T.n;i++){
    T.AH[i]+=T.AV[i]*z.hauch*.55;T.AV[i]*=1-z.hauch;
   }
   if(z.summen)for(let i=0;i<T.n;i++){
    const scale=1/(werte.size||1),u=i/T.n;
    T.F1[i]=260*scale;T.F2[i]=1050*scale;T.F3[i]=2100*scale;T.F4[i]=3300*scale;
    T.NZ[i]=430;T.MO[i]=0;if(T.jaw)T.jaw[i]=0;
    if(z.offen){
     const o=weich((u-.17)/.32)*z.offen,a=weich((u-.55)/.35)*o;
     T.F1[i]+=(205*o+305*a)*scale;T.F2[i]+=(-220*o+440*a)*scale;
     T.NZ[i]*=1-o;T.MO[i]=.45*o+.4*a;if(T.jaw)T.jaw[i]=T.MO[i];
    }
    T.AV[i]*=(.78+.22*Math.sin(Math.PI*u))*weich(i/125)*weich((T.n-i)/180);
   }
   for(const [j,q] of rows.entries())if(q.hz){
    const d=q.v1-q.v0,erst=!rows[j-1]?.hz,letzt=!rows[j+1]?.hz,a=Math.max(0,Math.floor(q.t0*1000)),e=Math.min(T.n,Math.ceil(q.t1*1000)),ein=q.v0+Math.max(.3,d*.46),takt=5.2+.1*(seed%4);
    for(let i=a;i<e;i++){const t=i/1000,u=(t-q.v0)/d;
     if(d>.62&&t>ein){const w=weich((t-ein)/.35)*weich((q.v1-t)/.1),s=Math.sin(TAU*takt*(t-ein)+(nr?seed:0));T.f0[i]=T.clockF0[i]*=2**(cent*w*s/1200);T.AV[i]*=1+.035*w*s;}   // lange Töne schwingen erst in der zweiten Hälfte
     if(erst&&t<q.v0+.2)T.f0[i]=T.clockF0[i]*=2**(-.55*Math.min(1,d/.7)*Math.exp(-Math.max(0,t-q.v0)/.04)/12);                                                               // der erste Ton wird kurz von unten genommen
     if(d>.6&&u>0&&u<1){T.AV[i]*=.93+.12*Math.sin(Math.PI*Math.min(1,u*1.15));if(letzt)T.AV[i]*=1-.5*weich((u-.62)/.38);}                                      // anschwellen, am Zeilenende ausklingen
     T.F1[i]=Math.max(T.F1[i],1.03*T.f0[i]);}                                                                                                              // hohe Töne: der Mund geht weiter auf
   }};
  try{
   const text=z.summen?z.text.replace(/mmm/gi,"moo"):z.text,p=AstraGesang.analyse({text,split:z.teilung||''},singer),t=b=>Math.round(b*480),N=lies(noten);
   if(p.groups.length!==N.filter(q=>q.kind==='note').length)throw Error('Notes do not fit: '+z.text+' ('+p.split+')');
   const ev=N.map(q=>({kind:q.kind,midi:q.midi,ticks:t(q.b)}));if(z.atem)ev.unshift({kind:'breath',midi:45,ticks:t(z.atem)});
   a=AstraGesang.phrase({bpm,transpose:0,singer},{text,split:p.split,chords:'',events:ev},p,0,{...X.defaults,person:{seed,i:vorn?1:nr,first:ev[0].kind==='note'?0:1,rand:E.core.rng(seed)}},false);
  }finally{X.shape=form;delete E.PRESETS.keller;E.ORDER.splice(E.ORDER.indexOf('keller'),1);}
  // Nur Klangfarbe und Ausgleich, keine Verzerrung
  const x=a.data,{hoch,tief}=AstraWild.klang,mann='GKTC'.includes(wer),h=hoch(mann?70:140),mi=hoch(1900),ob=tief(9500),hu=tief(12);let e=0,c=0;
  for(let i=0;i<x.length;i++){let y=h(x[i]);y=ob(y+(mann?2.3:.9)*mi(y));const n=hu(Math.abs(y));x[i]=y/(.04+n)**.4;}
  if(z.summen){
   const f=tief(640+850*(z.offen||0)),g=tief(1050+1750*(z.offen||0));if(!z.offen)a.mouth=[];
   for(let i=0;i<x.length;i++)x[i]=g(f(x[i]));
  }
  for(const y of x)if(Math.abs(y)>.02){e+=y*y;c++;}a.g=c?.125/Math.sqrt(e/c):1;return a;
 }

 // ---------- Band ----------
 // Verstärker für die ganz tiefen Saiten: doppelte Abtastrate, zwei Stufen, dann ein großer Kasten (Wumms bei 110, Mitten zurück, Zähne bei 2.500 Hz, oben steil zu)
 function wand(x,vor,zu){
  const {hoch,tief,filter}=AstraWild.klang,a=hoch(150),v=filter(.9),k=1-Math.exp(-Math.PI*6500/SR),e=hoch(48),c=[tief(zu),tief(zu),tief(zu*1.15)],u1=filter(.8),m=filter(.8),o=filter(.7),mi=filter(.9);let alt=0,l1=0,l2=0;
  for(let i=0;i<x.length;i++){const r=a(x[i]),y=(r+.7*v(r,800).b)*vor;for(const u of [(alt+y)/2,y]){const z=Math.tanh(2.2*Math.tanh(1.3*u+.1)-.22);l1+=k*(z-l1);l2+=k*(l1-l2);}alt=y;let q=e(l2);q=q+.55*u1(q,112).b-.45*m(q,430).b+.7*mi(q,1250).b+1.9*o(q,2700).b;x[i]=c[2](c[1](c[0](q)));}
 }
 function band(S,B,seed){
  const {n,at,mix,raum,spiel}=B,{filter,hoch,tief,zufall,saite,saege,hat,schlagzeug,eisen,dum}=AstraWild.klang,F=()=>new Float32Array(n);
  const g1=F(),g2=F(),bass=F(),tr=F(),leit=F(),pf=F(),metall=F(),orgel=F(),trocken=F(),krug=F();let nr=0;const sd=()=>((seed>>>0)+Math.imul(++nr,7919))>>>0,z=zufall(seed+5),merk=(w,b,v)=>spiel[w].push([at(b)/SR,Math.min(1,v)]);

  // Thud: Fußtrommeln mit Schnabel, Fell auf Zwei und Vier, Kessel, Stiefel, Blech
  const kick=schlagzeug('kbk',.22,(x,s)=>{const r=zufall(s),b=tief(5200),h=hoch(1800);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=(48+190*Math.exp(-t/.009))/SR;x[i]=(1.05*Math.tanh(1.9*Math.sin(TAU*p)*Math.exp(-t/.062))+.9*h(b(r()*2-1))*Math.exp(-t/.0045)+.25*Math.sin(TAU*3100*t)*Math.exp(-t/.003))*Math.min(1,i/10,(x.length-i)/300);}});
  const fell=schlagzeug('kbf',.5,(x,s)=>{const r=zufall(s),a=hoch(700),b=tief(6800);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=(b(a(r()*2-1))*(1.05*Math.exp(-t/.075)+.22*Math.exp(-t/.2))+.85*Math.sin(TAU*(172*t+1.1*(1-Math.exp(-t/.013))))*Math.exp(-t/.075))*Math.min(1,i/8,(x.length-i)/400);}});
  const KE={},kessel=(at0,f,v)=>(KE[f]=KE[f]||schlagzeug('kbt'+f,.8,(x,s)=>{const r=zufall(s),b=tief(1900);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=f*(1+.55*Math.exp(-t/.035))/SR;x[i]=(Math.tanh(1.4*Math.sin(TAU*p)*Math.exp(-t/.2))+.5*b(r()*2-1)*Math.exp(-t/.02))*Math.min(1,i/14,(x.length-i)/600);}}))(tr,at0,v,sd());
  const BE={},blech=(b,v,tau)=>(BE[tau]=BE[tau]||schlagzeug('kbb'+tau,Math.min(2.8,tau*5),(x,s)=>{const r=zufall(s),a=hoch(3200),h=hoch(4200),c=tief(9500),m=filter(.35);for(let i=0;i<x.length;i++){const w=r()*2-1;x[i]=(1.7*c(h(a(w)))+.12*m(w,1150).b)*Math.exp(-i/SR/tau)*Math.min(1,i/8,(x.length-i)/300);}}))(tr,at(b),v,sd());
  const stiefel=schlagzeug('kms',.3,(x,s)=>{const r=zufall(s);for(let q=0;q<5;q++){const o=r()*.034*SR|0,f=tief(900+500*r()),h=hoch(130);let p=0;for(let i=0;i+o<x.length;i++){const t=i/SR;p+=(74+45*Math.exp(-t/.02))/SR;x[i+o]+=(.8*h(f(r()*2-1))*Math.exp(-t/.032)+.24*Math.sin(TAU*p)*Math.exp(-t/.06))*Math.min(1,i/14,(x.length-i-o)/300);}}});
  const K=(b,v=1)=>{kick(tr,at(b),v,sd());merk('T',b,v);},FE=(b,v=1)=>{fell(tr,at(b),.8*v,sd());merk('T',b,v);},tritt=(b,v)=>{stiefel(tr,at(b),v,sd());merk('S',b,v);},E=(b,v)=>eisen(tr,at(b),v,sd()),kette=(b,v)=>hat(tr,at(b),v,.05,sd());
  const doppel=(b,l,v=.8,je=4)=>{for(let i=0;i<l*je;i++)K(b+i/je,v*(i%je?.8:1));},wirbel=(b,l,v=.8)=>{const T=[176,138,104,78],N=Math.round(l*4);for(let i=0;i<N;i++){kessel(at(b+i/4),T[Math.min(3,i/N*4|0)],v*(.65+.35*i/N));merk('T',b+i/4,v);}};

  // Gitarrenwand: zwei Verstärker, jeder mit eigener, leicht verstimmter Hand; darunter der Bass
  const griff=(b,len,m,v,zu)=>{const a=at(b),l=at(b+len)-a;[[g1,0,-.05],[g1,310,.07],[g2,150,.02],[g2,460,-.08]].forEach(([g,dt,c])=>[0,7,12].forEach((q,j)=>{if(zu&&j===2)return;saite(g,a+dt+j*(zu?8:30),l-(zu?Math.min(l*.2,300):60),m+q+c,v*[1,.85,.6][j]*(zu?.9:1),zu?.1:3,zu?.15:.035,sd());}));};
  {const f=filter(.6),lp=tief(1700);let p=0;B.tiefton=(b,len,m,v)=>{const a=at(b),e=Math.min(n,at(b+len))-a,u=hz(m)/SR;for(let i=0;i<e;i++){const t=i/SR;p=(p+u)%1;bass[a+i]+=v*Math.min(1,i/60,(e-i)/200)*(.62*Math.sin(TAU*p)+.6*lp(Math.tanh(2.6*f(saege(p,u),350+1300*Math.exp(-t/.06)).l)));}};}
  const riff=(b,zeile,v=1)=>{let u=0;for(const w of zeile.split(' ')){const [m,l]=w.split(':'),q=l/4;if(m!=='r'){const zu=m.endsWith('x'),k=parseInt(m,10);griff(b+u,q*.99,k,v*(u%1?.9:1),zu);B.tiefton(b+u,q*.95,k,v*(zu?.85:1));}u+=q;}};

  // Gravius: Schmiede-Orgel, Pfeifen aus Beinschienen. Jede spricht mit einem Schnaufer an und steht ein wenig schief
  const orgeln=(b,len,L,v)=>{const a=at(b),e=Math.min(n,at(b+len)+SR*.05|0);L.forEach((m,j)=>{const f=hz(m+[.05,-.06,.03,-.04][j%4])/SR,h=filter(.5),r=zufall(sd());let p=z(),q=z();for(let i=a;i<e;i++){const t=(i-a)/SR,u=Math.min(1,t/.07,(e-i)/1800),w=1+.0016*Math.sin(TAU*4.1*t+j);p+=f*w;q+=f*2.003*w;if(p>=1)p-=1;if(q>=1)q-=1;
    orgel[i]+=v*u*(.42*Math.sin(TAU*p)+.3*Math.sin(TAU*3*p)+.24*saege(p,f)+.2*saege(q,f*2)+.12*Math.sin(TAU*5*p)+.5*h(r()*2-1,hz(m)*3).b*Math.exp(-t/.05))/Math.sqrt(L.length);}});merk('O',b,v);};
  // Tintina: Glocken mit Riss. Unterton, kleine Terz, Quinte, Oktave und zwei schiefe Töne, die gegeneinander schlagen
  const glocke=(b,m,v,lang=1)=>{const a=at(b),f=hz(m),N=Math.min(n-a,SR*4.5*lang|0),T=[[.5,2.4,.5],[1,1.7,.5],[1.004,1.5,.3],[1.19,1.3,.45],[1.5,.9,.25],[2,.8,.4],[2.51,.45,.22],[2.67,.4,.2],[3.03,.3,.18],[4.2,.16,.14]];for(const [q,d,g] of T){const w=TAU*f*q/SR;if(f*q>12000)continue;const c=2*Math.cos(w),k=Math.exp(-1/(SR*d*lang));let y1=-Math.sin(w),y0=0,h=v*g;for(let i=0;i<N;i++){const y=c*y0-y1;y1=y0;y0=y;metall[a+i]+=h*y0*Math.min(1,i/12,(N-i)/900);h*=k;}}E(b,.35*v);merk('B',b,v);};
  // Ossian: Rippen mit Suppenlöffeln. Trocken, hohl, sofort wieder weg
  const knochen=(b,m,v)=>{const a=at(b),f=hz(m),N=Math.min(n-a,SR*.32|0),r=zufall(sd()),h=filter(.25);for(let i=0;i<N;i++){const t=i/SR;trocken[a+i]+=v*(.8*Math.sin(TAU*f*t)*Math.exp(-t/.055)+.5*Math.sin(TAU*f*2.74*t)*Math.exp(-t/.022)+.28*Math.sin(TAU*f*5.3*t)*Math.exp(-t/.009)+.9*h(r()*2-1,1150).b*Math.exp(-t/.007))*Math.min(1,i/6,(N-i)/200);}merk('K',b,v);};
  // Cordula: Harfe aus einem Geschütz. Hart gerissen, die Sehne knallt nach
  const harfe=(b,len,m,v)=>{const a=at(b),l=Math.min(n-a,SR*(m<50?2.6:1.9)|0),r=zufall(sd()),h=filter(.4);saite(trocken,a,l,m,1.15*v,1.3,.045,sd());saite(trocken,a+70,l,m+.06,.6*v,1,.03,sd());saite(trocken,a+25,l,m+12,.3*v,.5,.08,sd());for(let i=0;i<900&&a+i<n;i++)trocken[a+i]+=v*.7*h(r()*2-1,1700).b*Math.exp(-i/160);if(m<42){dum(tr,a,.5*v,sd());E(b,.35*v);}merk('H',b,v);};
  // Quietus: Tonkrüge mit alten Beschwerden. Deckel auf, die Klage kommt heraus, Deckel zu
  const klage=(b,len,m,v)=>{const a=at(b),l=Math.min(n,at(b+len)-300)-a,V1=[[430,860,2300],[720,1150,2500],[340,720,2250]],r=zufall(sd()),h1=filter(.13),h2=filter(.12),h3=filter(.16),br=hoch(900);let p=z();for(let i=0;i<l;i++){const t=i/SR,u=i/l,q=m-2.2*Math.exp(-t/.07)-(u>.72?3.5*((u-.72)/.28)**1.6:0)+.38*Math.sin(TAU*5.6*t)*Math.min(1,t/.25),d=hz(q)/SR;p+=d;if(p>=1)p-=1;
    const w=u<.45?weich(u/.45):1-weich((u-.45)/.55),x=u<.45?V1[0]:V1[2],F3=[0,1,2].map(k=>x[k]+(V1[1][k]-x[k])*w),y=saege(p,d)*.7+.1*br(r()*2-1);krug[a+i]+=v*Math.min(1,i/700,(l-i)/500)*(h1(y,F3[0]).b*.5+h2(y,F3[1]).b*.42+h3(y,F3[2]).b*.2);}
   const deck=(o,g)=>{const c=filter(.09);for(let i=0;i<1500&&a+o+i<n;i++)krug[a+o+i]+=g*c(i<30?r()*2-1:0,980+260*z()*0).b*Math.exp(-i/420);};deck(0,.5*v);deck(Math.max(0,l),.8*v);merk('Q',b,v);};
  // Gerald, der Dudelsack (seit 28.12.2026 spielt ihn Thud, seine Schläge stehen weiter unter F): enge Pfeife mit zwei festen Resonanzen, kurzer Vorschlag vor langen Tönen, drei Brummpfeifen
  const pfeife=(b,len,m,v)=>{const spiele=(p0,p1,q,g)=>{const e=Math.min(n,p1);let p=z();const f=hz(q)/SR,r1=filter(.32),r2=filter(.4);for(let i=p0;i<e;i++){const t=(i-p0)/SR,d=f*2**((-.35*Math.exp(-t/.018)+.07*Math.sin(TAU*5.3*t)*Math.min(1,t/.4))/12);p+=d;if(p>=1)p-=1;const y=(p<.24?1:-.32)*.5+.35*saege(p,d);pf[i]+=g*Math.min(1,(i-p0)/90,(e-i)/110)*(.34*y+.55*r1(y,1180).b+.62*r2(y,2500).b);}};
   const a=at(b),e=at(b+len)-60,vs=len>=.99?SR*.034|0:0;if(vs)spiele(a,a+vs,m+3,v*.75);spiele(a+vs,e,m,v);merk('F',b,v);};
  const brumme=(von,bis,m,v)=>{const a=Math.max(0,at(von)-SR*.2|0),e=Math.min(n,at(bis));[[0,.5],[7,.26],[12,.34]].forEach(([q,g],j)=>{const d=hz(m+q+[0,.03,-.04][j])/SR;let p=z();for(let i=a;i<e;i++){const u=weich((i-a)/(SR*.3))*weich((e-i)/(SR*.18));p+=d*2**(-3*(1-weich((i-a)/(SR*.26)))/12);if(p>=1)p-=1;pf[i]+=.3*v*g*u*(saege(p,d)*.6+.4*Math.sin(TAU*p));}});};
  // Ruptura: Schleifstein auf Klinge. Gestrichen, zieht sich in jeden Ton hinein, kratzt und sprüht
  let vor=0;const stein=(b,len,m,v)=>{const a=at(b),e=Math.min(n,at(b+len)+200),r=zufall(sd()),h=filter(.35),von=vor||m-3;let p=z(),q=z();vor=m;for(let i=a;i<e;i++){const t=(i-a)/SR,d=hz(m+(von-m)*Math.exp(-t/.05)+.32*Math.sin(TAU*5.8*t)*Math.min(1,Math.max(0,(t-.18)/.25)))/SR;p+=d;q+=d*1.4983;if(p>=1)p-=1;if(q>=1)q-=1;const rad=.78+.22*Math.sin(TAU*11*t);leit[i]+=v*Math.min(1,(i-a)/220,(e-i)/260)*rad*(.6*saege(p,d)+.22*saege(q,d*1.5)+.35*h(r()*2-1,3100).b*(.35+.65*Math.exp(-t/.08)));}merk('R',b,v);};
  const SPIEL={stein,knochen:(b,l,m,v)=>knochen(b,m,v),harfe,klage,pfeife,glocke:(b,l,m,v)=>glocke(b,m,v),orgel:(b,l,m,v)=>orgeln(b,l,[m,m+12],v),schelle:(b,l,m,v)=>glocke(b,m,v,.4),kessel:(b,l,m,v)=>{kessel(at(b),hz(m),v);merk('T',b,v);}};
  const SCHLAG={K:(q,v)=>K(q,v),F:(q,v)=>FE(q,v),S:(q,v)=>tritt(q,.5*v),E:(q,v)=>E(q,.5*v),C:(q,v)=>kette(q,.16*v),B:(q,v)=>blech(q,.4*v,.7),b:(q,v)=>blech(q,.14*v,.14),D:(q,v)=>dum(tr,at(q),.4*v,sd()),W:(q,v)=>wirbel(q,1,.9*v)};

  if(B.leise){for(const [ab,len,L,v] of S.orgel){orgeln(ab,len,L,v);L.slice(0,4).forEach((m,j)=>harfe(ab+j*.02,len,m<48?m+12:m,.5*v));}}
  else{const T=S.teile,endet=i=>T[i+1]?T[i+1][1]:S.takte;
  T.forEach(([t,ab],i)=>{const bis=endet(i),t0=t.replace(/\d+$/,''),R=S.riff[t]||S.riff[t0]||[],TK=S.takt&&(S.takt[t]||S.takt[t0]);for(let k=ab;k<bis;k++){
   const b=k*4,rel=k-ab,letzter=k+1===bis,Z=R[rel%(R.length||1)];
   if(Z)riff(b,Z,t==='schwer'?1.05:1);
   if(TK){const zt=TK[rel%TK.length];if(zt)for(const w of zt.split(' ')){const [p,g]=w.slice(1).split(':');SCHLAG[w[0]](b+ +p,g==null?1:+g);}}   // KM14: Thuds Schläge aus kellerband.json
   // KM12: Auftakt, Schritt (Strophe), Hymne (Refrain), Stand (Schluss)
   if(t==='auftakt'){tritt(b+2,.6);tritt(b+3,.6);for(const q of [2,2.75,3,3.5])FE(b+q,.35+.12*(q-2));kessel(at(b+2),62,.7);}
   else if(t==='schritt'){K(b);K(b+2);K(b+2.75,.7);for(let q=0;q<4;q++){tritt(b+q,.5);kette(b+q+.5,.14);}FE(b+1,.75);FE(b+3,.8);if(!rel)blech(b,.32,.6);if(letzter){wirbel(b+3,1,.7);}}
   else if(t==='hymne'){for(let q=0;q<4;q+=.5)K(b+q,q%1?.65:1);FE(b+1,1);FE(b+3,1);E(b+1,.4);E(b+3,.4);for(let q=0;q<4;q++){tritt(b+q,.4);blech(b+q,.1,.12);}if(rel%2===0)blech(b,.38,.7);if(rel%4===0)glocke(b,S.glocken?.[rel/4|0]||45,.6);if(rel%4===3)for(const q of [3.25,3.5,3.75])K(b+q,.7);}
   else if(t==='stand'){K(b,1.15);FE(b,1.05);blech(b,.42,.9);kessel(at(b),62,1);E(b,.8);glocke(b,45,.9,1);}
   if(t==='einzug'){for(let q=0;q<4;q++){tritt(b+q,.55+.1*rel);kette(b+q+.5,.16);}kessel(at(b),62,.7+.15*rel);kessel(at(b+2),62,.6+.15*rel);glocke(b,45,.5);if(letzter){wirbel(b+2,2,.95);for(let q=0;q<8;q++)FE(b+2+q/4,.2+.08*q);}}
   else if(t==='wucht'||t==='finale'){doppel(b,letzter?2:4,.86);if(letzter)wirbel(b+2,2,1);
    FE(b+1);if(!letzter)FE(b+3);E(b+1,.55);E(b+3,.55);for(let q=0;q<4;q++){tritt(b+q,.35);blech(b+q,t==='finale'?.2:.14,.14);}if(rel%2===0)blech(b,.42,.7);}
   else if(t==='namen'||t==='namen2'){               // Schlag, Name, Antwort: die Band lässt ihm die Luft
    K(b);FE(b,.6);blech(b,.34,.5);E(b,.6);for(const q of [.5,1,1.5])tritt(b+q,.5);if(letzter&&t==='namen'){doppel(b,2,.7);for(const q of [.5,.75,1.25])FE(b+q,.55);wirbel(b+2,2,1.05);doppel(b+2,2,.7);}   // Thud allein
    else{K(b+1.5,.7);K(b+1.75,.7);for(const q of [2,2.5,3]){K(b+q);FE(b+q,q===3?1:.8);}blech(b+3,.3,.4);E(b+2,.6);}}
   else if(t==='gerald'){K(b);K(b+.75,.75);K(b+2);K(b+2.5,.75);K(b+2.75,.75);if(rel%2){doppel(b+3,1,.7);}FE(b+1);FE(b+3);for(let q=0;q<4;q++){tritt(b+q,.45);kette(b+q+.5,.2);dum(tr,at(b+q+(q%2?.5:0)),.3,sd());}if(!rel)blech(b,.42,.7);}
   else if(t==='spruch'){for(let q=0;q<4;q++)tritt(b+q,.62);kessel(at(b),62,1);kessel(at(b+2.5),78,.7);if(rel===0){K(b);blech(b,.4,.8);}if(letzter){wirbel(b+2.5,1.5,.9);}}
   else if(t==='jagd'){doppel(b,4,rel<4?.5:.72,4);FE(b+1,.9);if(!(letzter))FE(b+3,.9);for(let q=0;q<4;q++)blech(b+q,rel<4?.09:.16,.09);if(rel%4===0)blech(b,.42,.7);if(letzter){wirbel(b+2,2,1);}}
   else if(t==='schwer'){K(b,1.15);kessel(at(b),58,1.1);K(b+1.5,.9);K(b+1.75,.9);FE(b+2,1.15);kessel(at(b+2),78,.8);E(b+2,.8);K(b+3.5,.85);blech(b,.45,.9);for(let q=0;q<4;q++)blech(b+q,.13,.2);glocke(b,rel%2?40:45,1);if(letzter)doppel(b+3,1,.8);}
   else if(t==='leer'){kessel(at(b),58,.55);tritt(b+2,.5);if(letzter)glocke(b,45,.45);}
   else if(t==='schluss'&&!rel){for(const q of [0,.5,1])(K(b+q,1.1),FE(b+q,1.05),blech(b+q,.4,.6),kessel(at(b+q),62,1));glocke(b+1,45,1.1,1.3);E(b+1,1);}
  }});
  for(const [w,ab,noten,v=1] of S.solo){let u=ab;vor=0;for(const q of lies(noten)){if(q.kind==='note')SPIEL[w](u,q.b,q.midi,v);u+=q.b;}if(w==='pfeife')brumme(ab,u,45,v);}
  for(const [ab,len,L,v] of S.orgel)orgeln(ab,len,L,v);}
  // Am Ende geht Gerald die Luft aus
  if(S.luft!=null){const a=at(S.luft),L=Math.min(n-a,SR*1.7|0),r1=filter(.3);let p=0;for(let i=0;i<L;i++){const u=i/L,f=hz(69)*2**((-19*u**1.5+(.3+1.6*u)*Math.sin(TAU*(5+4*u)*i/SR))/12)/SR;p+=f;if(p>=1)p-=1;const y=saege(p,f);pf[a+i]+=.5*Math.min(1,i/700)*(1-u)**.8*(.35*y+.6*r1(y,1100).b);}merk('F',S.luft,.7);}

  wand(g1,3.4,5600);wand(g2,2.8,4800);wand(leit,1.5,3600);
  const d=Math.round(SR*.28);for(let i=n-1;i>=d;i--)leit[i]+=.24*leit[i-d];
  const rein=hoch(30),bt=tief(1800),mt=tief(7000),L=B.leise?{...S.pegel,...S.pegelLeise}:S.pegel,wort=filter(1);
  for(let i=0;i<n;i++){const u=B.platz(i),s=B.solo(i),w0=(L.wand*(g1[i]+.9*g2[i]))*(.35+.65*u)*s*(u<.99?u:1),w=S.luecke?w0-S.luecke*Math.min(1,(1-u)*2.5)*wort(w0,1900).b:w0,t=L.trommel*tr[i]*(.72+.28*u),o=L.orgel*orgel[i]*(.4+.6*u),q=L.glocke*mt(metall[i])*(.5+.5*u),f=L.pfeife*pf[i]*(.35+.65*u),k=L.trocken*trocken[i],y=L.krug*krug[i],l=L.stein*leit[i];
   mix[i]+=rein(w+L.bass*bt(bass[i])*(.6+.4*u)*(.5+.5*s)+t+o+q+f+k+y+l);raum[i]+=.05*w+.22*t+.5*o+.6*q+.5*f+.4*k+.6*y+.3*l;}
 }

 // Nur Partituren mit farben verwenden diese Register. [Spur, Register, Schlag, Noten, Pegel, Änderungen].
 // an/aus in ms, vib/cent in Cent, versatz in Halbtönen. Ausklang läuft beim Wechsel weiter.
 // Punktiertes Echo, je Reflexion ein weiterer Tiefpass. Kein zusätzlicher Liedpuffer.
 function reflexion(at,b,g,mix,raum){
  const d=at(b+.75)-at(b),{hoch,tief}=AstraWild.klang,h=hoch(164),t=[2400,1520,960,630,440,340].map(tief);
  return (j,x)=>{
   let y=h(x)*g;
   for(let k=0;k<t.length;k++){
    j+=d;if(j>=mix.length)break;
    y=t[k](y);mix[j]+=y;raum[j]+=.51*y;y*=.61;
   }
  };
 }
 function farbband(S,bank,B,seed,wahl){
  const {mix,raum,spiel,at,n,platz}=B,{zufall,tief}=AstraWild.klang;
  const spektren={
   arc:[1,.19,.1,.07,.03],piston:[1,.24,.13],turbine:[1,.28,.18,.065],foil:[1,.18,.51,.22,.11,.21,.07,.11],
   reedpipe:[1,.12,.58,.046,.16,.03,.063],tine:[1,.49,.06,.12],rail:[.81,.16,.26,.05],vent:[.12],ratchet:[.44,.17,.13],tank:[1,.33,.13],
   prisma:[1,.38,.28,.13,.18,.083,.061,.038],
   organ:[1,.62,.21,.33,0,.1,0,.09],pad:[1,.42,.3,.16,.12,.06],saw:[1,.55,.34,.25,.2,.17,.14,.12,.11,.1,.09,.08],
   sub:[1,.46,.16],bow:[1,.74,.48,.21,.28,.16,.12,.11,.05],reed:[.84,.22,.61,.09,.37,.1,.21,.05,.09],
   jar:[.63,.88,.12,.28,.05,.13],pluck:[1,.58,.33,.23,.12,.08],glass:[.36,1,.04,.48,.06,.12,.03,.19],
   drum:[1,.55,.22,.21,.13],kick:[1,.28,.1],skin:[.22,.11],metal:[.3,.14,.6,.05,.5],bone:[.78,.26],bell:[.84,.51,.29,.2]
  };
  // Eine Periode je tatsächlich benutzter Wellenform. Keine Spurpuffer in Liedlänge.
  const tab=new Map(),N=4096,{sin,exp,min,max,round}=Math;
  function welle(art){
   if(tab.has(art))return tab.get(art);
   const a=new Float32Array(N);
   spektren[art].forEach((g,j)=>{for(let i=0;i<N;i++)a[i]+=g*sin(TAU*i*(j+1)/N)});
   tab.set(art,a);return a;
  }
  let satzklang,nr=0;
  for(const [w,name,b,noten,v,option] of S.farben){
   const rnd=zufall(seed+7919*++nr),reg=bank[w],neu=wahl[w]?.farbe;
   const p={...(Object.hasOwn(reg,neu)?reg[neu]:reg[name]),...option},gain=pegel(wahl,w)*v;
   if(!gain)continue;
   const art=p.art,dr=w==='T',schlag=p.schlag,kurz=/^(pluck|bell|metal|bone|glass|rail|tine|ratchet|tank)$/.test(art);
   function ton(ab,len,m,st){
    const a=max(0,at(ab)+round((rnd()-.5)*SR*(dr?.008:.017))),f=hz(m+(p.versatz||0)+12*(p.oktave||0)+((p.cent||0)+rnd()*6-3)/100);
    const halt=dr?0:min(at(ab+len)-at(ab),SR*(p.kurz||20)),ende=round(SR*p.aus/1000),l=min(n-a,halt+ende);
    const attack=1/max(1,p.an*SR/1000),lp=tief(p.filter),delay=round(.28125*SR),g=gain*st*(.94+.08*rnd());
    if(p.satzklang){
     if(!self.AstraSatzklang)importScripts('orchester.js?v='+V);
     satzklang??=self.AstraSatzklang(SR);
     spiel[w].push([a/SR,min(1,st*v*3)]);
     return satzklang({p,f,l,halt,ende,attack,g,a,rnd,mix,raum,platz,refl:p.reflex&&reflexion(at,ab,p.reflex,mix,raum)});
    }
    const wave=welle(art),sinus=welle('sub'),satt=p.satt||0,schweb=art==='pad'||art==='bow';
    const ratio=({metal:4.71,bone:2.73,bell:1.192,drum:1.51,jar:2.02})[art]||(schweb?1.004:0);
    const noise=({kick:.4,drum:.66,skin:1.2,metal:.38,bone:.44,pluck:.18,bow:.046,jar:.072})[art]||0;
    const fall=exp(-1/(SR*(art==='skin'?.046:.014))),decay=exp(-(dr?5:3.2)/max(1,l));
    const refl=p.reflex&&reflexion(at,ab,p.reflex,mix,raum);
    // Prisma: zwei leicht verstimmte Seitenstimmen, kurzer gläserner Anschlag.
    const prism=art==='prisma',glanz=prism?exp(-1/(SR*.096)):0;
    // Nur bei gewähltem Register: FM mit abklingendem Modulator oder inharmonische Teiltöne.
    const extra=p.neu,abfall=extra?exp(-1/(SR*p.tau)):0;
    let farbe=0,licht=1,vor=0;
    let ph=0,mod=0,sweep=art==='piston'?4.1:art==='kick'?3.2:art==='drum'?.88:0,h=1,e=1;
    spiel[w].push([a/SR,min(1,st*v*3)]);
    for(let i=0;i<l;i++){
     const dt=f*N/SR*(1+sweep+(p.vib?.000578*p.vib*sin(i*TAU*5.13/SR)*min(1,i/9000):0));
     ph+=dt;mod+=dt*ratio;sweep*=fall;
     let y=wave[ph&4095]+(ratio?.43*sinus[mod&4095]:0);
     if(extra){
      const z=wave[(ph*p.ratio)&4095];
      if(art==='arc')y=.73*wave[(ph+(85+licht*573)*z)&4095]+.28*wave[(ph*1.003+214)&4095]+.18*wave[(ph*.996-83)&4095];
      if(art==='piston')y+=licht*(.45*z+.29*(rnd()*2-1));
      if(art==='turbine')y=wave[(ph+z*(70+235*licht))&4095]+.21*wave[(ph*2.005)&4095];
      if(art==='foil')y=.66*y+.35*z+.22*wave[(ph*.994)&4095]+.18*licht*wave[(ph*5.28)&4095];
      if(art==='reedpipe')y=.76*y+.25*z+.12*wave[(ph*3.007)&4095];
      if(art==='tine')y+=licht*(.48*z+.24*wave[(ph*6.79)&4095]);
      if(art==='rail')y+=.61*z+.51*wave[(ph*3.82)&4095]+licht*.6*wave[(ph*6.41)&4095];
      if(art==='vent'||art==='ratchet'){
       const r=rnd()*2-1;y+=(r-vor)*(art==='vent'?.91:.28)+z*licht;vor=r;
      }
      if(art==='tank')y+=.44*z+licht*.37*wave[(ph*3.58)&4095];
      licht*=abfall;
     }else if(prism){
      const funke=sinus[(ph*2.013)&4095]*licht;
      y=.61*wave[(ph+funke*168)&4095]+.23*wave[(ph*1.0036+255)&4095]+.23*wave[(ph*.9961-223)&4095]+.13*funke;
      licht*=glanz;
     }else if(p.flug){
      const u=weich(i/(SR*.26)),a=.063+p.flug*(.13+.47*u)*(.48+.52*e);
      y=(y+.32*wave[(ph*1.005)&4095]+.28*wave[(ph*.996)&4095])*.73;
      farbe+=a*(y-farbe);y=farbe;e*=decay;
     }
     if(noise)y+=noise*(rnd()*2-1)*(art==='bow'||art==='jar'?1:h);
     h*=fall;
     if(satt)y=y*(1+satt)/(1+satt*Math.abs(y));
     let env=min(1,i*attack)*weich((l-i)/ende);
     if(kurz||dr){env*=e;e*=decay}
     if(p.puls)env*=.68+.32*sin(TAU*p.puls*i/(at(ab+1)-at(ab))+1.57);
     const j=a+i,x=lp(y)*env*g*platz(j);
     mix[j]+=x;raum[j]+=x*p.hall;
     if(refl)refl(j,x);
     if(p.echo&&j+delay<n)mix[j+delay]+=p.echo*x;
    }
   }
   let ab=b;
   for(const q of lies(noten)){
    if(q.kind==='note'){
     if(p.folge){for(let j=0;j*.5<q.b;j++)ton(ab+j*.5,min(.46,q.b-j*.5),q.midi+[0,7,12,7][j%4],j?.73:1)}
     else if(schlag){const pattern={2:[0,.25],3:[0,.5,.75],4:[0,.43],6:[0,.16,.32,.48,.64,.8]}[schlag];
      pattern.forEach((t,j)=>ton(ab+t,q.b,q.midi,schlag===6?.35+.12*j:j?.59:1))}
     else ton(ab,q.b,q.midi,1);
    }
    ab+=q.b;
   }
  }
  const clean=AstraWild.klang.hoch(28);
  for(let i=0;i<n;i++)mix[i]=clean(mix[i]);
 }
 function pegel(wahl,w){
  const p=wahl[w];
  return p?.stumm||Object.values(wahl).some(x=>x.solo)&&!p?.solo?0:Math.min(1.5,Math.max(0,p?.laut??1));
 }

 // Schnitte aus der einmal erzeugten Vokalphrase. Pro Schnitt: Schlag, Länge,
 // Halbtonversatz, Pegel, Quellposition in Sekunden und optional rückwärts.
 function schnitte(z,a,start,g,at,mix,raum,nass,mund){
  const echo=z.reflex&&reflexion(at,z.ab,z.reflex,mix,raum);
  for(const [b,d,h,v,quelle,rueck] of z.chops){
   const j=start+VOR+at(z.ab+b)-at(z.ab),rate=2**(h/12),q=Math.round(quelle*SR);
   const l=Math.min(at(z.ab+b+d)-at(z.ab+b),mix.length-j,Math.floor((a.data.length-1-q)/rate));
   for(let i=0;i<l;i++){
    const u=q+(rueck?l-1-i:i)*rate,k=Math.floor(u);
    const env=weich(i/192)*weich((l-i)/508);
    const x=(a.data[k]+(a.data[k+1]-a.data[k])*(u-k))*g*v*env;
    mix[j+i]+=x;raum[j+i]+=nass*x;if(echo)echo(j+i,x);
   }
   if(mund)for(let k=Math.ceil(j/(.02*SR));k<(j+l)/(.02*SR)&&k<mund.length;k++)mund[k]=Math.max(mund[k],Math.min(240,Math.round(v*215)));
  }
 }

 // Frühe Reflexionen und zwei gedämpfte Rückwege, nur im Hintergrundkern.
 function werkhalle(at,send){
  const ring=new Float32Array(32768),mask=ring.length-1;
  const {hoch,tief}=AstraWild.klang,hp=hoch(194),lp=tief(4840),nah=tief(2700),fern=tief(1530);
  const a=at(.75)-at(0),b=at(1.25)-at(0);
  let p=0;
  return (mix,raum,von,bis)=>{
   for(let j=von;j<bis;j++){
    const x=lp(hp(raum[j]));
    const A=nah(ring[(p-a)&mask]),B=fern(ring[(p-b)&mask]);
    const e=.49*ring[(p-1193)&mask]-.35*ring[(p-1969)&mask]+.28*ring[(p-3167)&mask]-.2*ring[(p-5221)&mask];
    ring[p]=x+.39*A-.23*B;p=(p+1)&mask;
    const y=send*(e+.47*A+.33*B);
    mix[j]+=y;raum[j]+=.28*y;
   }
  };
 }
 // ---------- Lied ----------
 async function singe(d,M,t0){
  const {id}=d,seed=d.seed>>>0,name=String(d.melodie||d.lied.melodie).replace(/^keller-/,''),A=await hole();let S=Object.hasOwn(A.lieder,name)&&A.lieder[name];if(S?.wie)S={...A.lieder[S.wie],...S};if(S?.satz)S={...S,zeilen:S.satz.map(z=>z.teile?{...z,wer:Object.keys(z.teile).join(''),noten:Object.values(z.teile)[0][0]}:z)};if(S&&d.leise&&S.lautLeise)S={...S,laut:S.lautLeise};if(!S||!S.zeilen)throw Error('Unknown cellar song: '+name);
  // Tempo: Stücke mit eigenem Schlag; at() rechnet Schläge in Abtastwerte um
  const TE=S.tempo.map(([k,bpm])=>({b:k*4,bpm,s:0}));for(let i=1;i<TE.length;i++)TE[i].s=TE[i-1].s+(TE[i].b-TE[i-1].b)*60/TE[i-1].bpm;
  const bei=b=>{let t=TE[0];for(const x of TE)if(x.b<=b+1e-6)t=x;return t;},at=b=>{const t=bei(b);return VOR+Math.round((t.s+(b-t.b)*60/t.bpm)*SR);},n=at(S.takte*4)+Math.round(SR*S.ausklang);if(n>SR*SEK)throw Error('Song longer than '+SEK+' s');
  const wer6=(d.lied?.namen||S.namen).filter(Boolean).slice(0,6),Z=S.zeilen.map(q=>{const y={...q},m=/^\{name(\d)\}$/.exec(q.text);if(m){const e=namen(wer6.length?wer6[(m[1]-1)%wer6.length]:'',q.platz);y.text=e.text;y.N=e.noten;}else y.N=q.noten&&lies(q.noten);y.dauer=q.chops?q.dauer:y.N?y.N.reduce((a,x)=>a+x.b,0):q.dauer;return y;});
  if(!Z.length)for(const [,k] of S.teile)Z.push({ab:k*4,dauer:0,wer:'',text:'',stumm:1});   // Instrumentalstück: je Teil ein Stück ohne Stimme
  const mix=new Float32Array(n),raum=new Float32Array(n),spiel={O:[],R:[],F:[],T:[],S:[],H:[],B:[],K:[],Q:[]};
  // Platz für die Worte und für die Soli: solange jemand vorn steht, geht die Wand zurück
  const huelle=(L)=>{const P=new Float32Array((n>>6)+2).fill(1);for(const [a,e,v] of L)for(let i=Math.max(0,a>>6);i<e>>6&&i<P.length;i++)P[i]=Math.min(P[i],v);for(let i=1;i<P.length;i++)P[i]=P[i-1]+(P[i]-P[i-1])*(P[i]<P[i-1]?.16:.06);return P;};
  const P=huelle(Z.filter(z=>!z.stumm).map(z=>[at(z.ab)-SR*.04,at(z.ab+z.dauer),S.farben&&z.summen?(S.platz??(z.offen?.51:.53)):z.wer==='C'?S.weicht[1]:S.weicht[0]])),Q=huelle(S.solo.map(([w,ab,noten,v,unter=.5])=>[at(ab)-SR*.03,at(ab+lies(noten).reduce((a,q)=>a+q.b,0)),unter]));
  await luft();if(weg.delete(id))return;
  const wahl=S.farben?d.klang||{}:{};
  if(S.farben&&d.spur!=='stimme')farbband(S,A.register,{at,n,mix,raum,spiel,platz:i=>(d.leise?.16:1)*P[i>>6]},seed+17,wahl);
  else if(d.spur!=='stimme')band(S,{n,at,mix,raum,spiel,leise:d.leise,platz:i=>P[i>>6],solo:i=>Q[i>>6]},seed+17);await luft();if(weg.delete(id))return;
  const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.04);for(const w in spiel)spiel[w]=ordne(spiel[w]);
  const grenze=[0,...Z.slice(1).map(z=>at(z.ab-(z.atem||0))-VOR-BLENDE),n];
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:S.tempo[1][1],tempo:TE.map(t=>[t.s,t.bpm]),melodie:'keller-'+name,titel:S.titel,stimme:'keller',vor:VOR/SR,taktS:240/S.tempo[1][1],schlag:spiel.T.map(([a,v])=>[a,v,0]),start:grenze.slice(0,-1).map(x=>x/SR),zeile0:Z.map(z=>at(z.ab)/SR),bandMs:performance.now()-t0,keller:spiel,teile:S.teile.map(([t,k])=>[t,at(k*4)/SR]),wer:Z.map(z=>[...z.wer]),zeilen:Z.filter(z=>!z.stumm&&!z.mit).map(z=>({wer:z.wer,text:z.text,sinn:z.sinn||'',von:at(z.ab)/SR,bis:at(z.ab+z.dauer)/SR}))}});
  const pause=S.stille?.map(at),werk=S.hall.werk&&werkhalle(at,S.hall.werk);
  const halle=holeStil('choral').gewoelbe(SR,S.hall.sek,S.hall.dunkel,S.hall.vorlauf),mundN=Math.ceil(n/SR/.02)+2,mund={};let fertig=0;const vorrat=new Map();
  for(let k=0;k<Z.length;k++){
   const t1=performance.now(),z=Z[k],letzte=k===Z.length-1,bis=letzte?n:grenze[k+1]+BLENDE,von=grenze[k],bpm=bei(z.ab).bpm,ab=at(z.ab-(z.atem||0))-VOR;let silben=null;
   const G=['G','schmied',0,1.12,0],chor=CHOR.map(([r,q,v,s])=>['C',r,q,v*.62,s]),wer=z.art==='growl'?[['X','',0,1.25,0]]:z.wer==='C'?[['X','',-7,.75,0],G,...chor]:z.wer==='T'?[['T','wirt',0,1.25,0]]:[[...G.slice(0,3),1.25,0]];
   // Klarer Gesang: je Kürzel ein bis drei Sänger, die weiteren etwas später und leiser
   if(z.teile&&d.spur!=='band')for(const [w,[noten,v=1,wieviele=1]] of Object.entries(z.teile))for(let q=0;q<wieviele;q++){
    const vol=S.farben?pegel(wahl,z.summen?'M':'V'):1;
    if(!vol||d.nur&&!d.nur.includes(w))continue;await luft();if(weg.delete(id))return;
    const key=[z.text,!!z.summen,z.offen,z.hauch,z.teilung,noten,z.kraft,z.atem,w,q,bpm].join('|');let a=vorrat.get(key);if(!a){a=klar(z,bpm,w,noten,q);if(S.farben&&vorrat.size>=4)vorrat.delete(vorrat.keys().next().value);vorrat.set(key,a);}
    const start=ab+q*430+(S.farben?Object.keys(z.teile).indexOf(w)*823:0),g=vol*(S.gesang??1)*1.3*a.g*v*(z.v??1)*(q?.62:1),m=Math.min(a.data.length,n-start),nass=z.raum??(z.teile&&(q||v<.7)?.6:.34);
    if(z.chops){
     schnitte(z,a,start,g,at,mix,raum,nass,q?null:(mund[w]??=new Uint8Array(mundN)));
     if(!silben)silben=z.chops.map(([b,d])=>[at(z.ab+b)/SR,at(z.ab+b+d)/SR,z.text,'']);
     continue;
    }
    const refl=z.reflex&&reflexion(at,z.ab,z.reflex,mix,raum);
    for(let i=Math.max(0,-start);i<m;i++){const x=g*a.data[i];mix[start+i]+=x;raum[start+i]+=x*nass;if(refl)refl(start+i,x);}
    if(!q){const X=mund[w]=mund[w]||new Uint8Array(mundN);for(const x of a.mouth){const j=Math.round((x.t+start/SR)/.02);if(j>=0&&j<mundN)X[j]=Math.max(X[j],Math.round(255*Math.max(0,Math.min(1,x.o))));}}
    if(!silben)silben=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+ab/SR,r.t1+ab/SR,r.txt,r.note]);
   }
   else if(d.spur!=='band'&&!z.stumm)for(const [art,rolle,q,v,spaet] of wer){
    await luft();if(weg.delete(id))return;
    const key=[z.text,z.noten||z.platz,z.art,art,rolle,bpm].join('|');let a=vorrat.get(key);if(!a)vorrat.set(key,a=art==='X'?growl(z,bpm,z.N.map(x=>({...x,midi:x.midi+q})),seed+31):stimme(z.art==='rede'?{...z,rede:1}:z,bpm,art,rolle,q));
    const g=(S.gesang??1)*1.3*a.g*v*(z.v??1),m=Math.min(a.data.length,n-ab-spaet),nass=art==='C'?.9:z.art==='rede'?.3:.4;
    for(let i=0;i<m;i++){const x=g*a.data[i];mix[ab+spaet+i]+=x*(art==='C'?.8:1);raum[ab+spaet+i]+=x*nass;}
    const w=art==='X'?'G':art;if(art!=='X'||z.art==='growl'){const X=mund[w]=mund[w]||new Uint8Array(mundN);for(const x of a.mouth){const j=Math.round((x.t+ab/SR)/.02);if(j>=0&&j<mundN)X[j]=Math.max(X[j],Math.round(255*Math.max(0,Math.min(1,x.o))));}}
    if(!silben)silben=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+ab/SR,r.t1+ab/SR,r.txt,r.note]);
   }
   if(werk)werk(mix,raum,fertig,bis);
   const w=halle(raum.slice(fertig,bis)),pcm=new Int16Array(bis-von);
   for(let i=fertig;i<bis;i++)mix[i]=deckel(S.laut*(mix[i]+S.hall.nass*w[i-fertig])*weich((n-1-i)/(SR*Math.min(1.2,S.ausklang*.7))));if(pause){
    const [a,b,c,d]=pause;
    for(let i=Math.max(fertig,a);i<Math.min(bis,d);i++)mix[i]*=weich((b-i)/(b-a))+weich((i-c)/(d-c));
   }
   fertig=bis;
   for(let i=0;i<pcm.length;i++){let x=mix[von+i];if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&pcm.length-i<=BLENDE)x*=(pcm.length-i-.5)/BLENDE;pcm[i]=Math.round(x*32767);}
   const j0=Math.floor(von/SR/.02),j1=Math.min(mundN,Math.ceil(bis/SR/.02)+1),stimmen={},alle=new Uint8Array(j1-j0);for(const x in mund){const m=mund[x].slice(j0,j1);if(m.some(y=>y)){stimmen[x]=m;m.forEach((y,i)=>{if(y>alle[i])alle[i]=y;});}}
   self.postMessage({id,stueck:{k,pcm,mund:alle,stimmen,mund0:j0*.02,silben:z.stumm?[]:silben||[],lage:{},ms:performance.now()-t1}},[pcm.buffer,alle.buffer,...Object.values(stimmen).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,stimme,klar,namen};
})();
