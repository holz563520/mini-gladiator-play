// WAS DIE DATEI TUT: Hintergrundkern für den Gesang des Barden (BD4). Macht aus einem Lied (astra-lyrics/1 aus dichter.js) Noten und rechnet Zeile für Zeile
// ein fertig gemischtes Tonstück: Stimme, Laute, Trommel und die Kette auf dem Brett. Nur aus gesang.js gestartet, nie im Hauptkern laden.
// Zu zweit und zu dritt (BD12): Zeilen mit wer:['T','G','D'] und art, jeder mit eigener Stimme, Lage und eigenem Mund, dazu Harfe (Dormius) und Kessel (Gluttonius).
// Lieder ohne wer (oder nur mit Tullius) laufen unverändert durch singe().
// Eigener Stil: Melodien mit "stil":"name" in melodien.json holen ihre Begleitung aus stil/name.js statt von Laute, Harfe und Kessel (Anschluss siehe holeStil). Nur dann wird die Datei geladen.
// Die lauten Lieder (Melodie „wild-…“, Techno, Rock, Heavy Metal und Death Metal) rechnet wild.js, erst bei Bedarf geladen.
// Den Sprechgesang (Melodie „rap-…“, BD17) rechnet rap.js, ebenso erst bei Bedarf geladen; Schlagzeug und Filter kommen aus wild.js.
// Die ernsten mehrstimmigen Lieder (Melodie „satz-…“, BD22 bis BD24) rechnet satz.js, ebenso erst bei Bedarf geladen.
// Die Mönche in der Halle der Toten (Melodie „orden-…“, Phase MO) rechnet orden.js, ebenso erst bei Bedarf geladen.
// Gast (BG4, GEFAENGNIS_FAHRPLAN.md): mit gast:<Kennung> singt einer der 90 Bosse alles, was sonst Tullius singt, Stimme aus boss-stimmen.json (erst dann geladen). Ohne gast bleibt jeder Weg, wie er war.
// Rechnet mit der Kopie von Astra in astra/ (G01 bis G06, 32.000 Hz). Gleiches Lied und gleicher Seed ergeben genau denselben Ton.
// Hinein: {id, lied, seed, stimme?, melodie?, G?, D?, nurT?, gast?}, {weg:id} (Rechnung nach der laufenden Zeile abbrechen) oder {id, ton:Name} (kurzer Ton, sofort).
// Hinaus: {id, kopf} mit Zeiten, Schlägen und Takten, dann je Zeile {id, stueck}, am Ende {id, fertig}, für Töne {id, tonstueck}, bei Fehlern {id, fehler}.
'use strict';
self.window=self;
const V='e17f8553', SR=32000, VOR=1920, NACH=3200, BLENDE=320;       // BLENDE: 10 ms Überblendung zwischen zwei Stücken, damit nichts knackt
importScripts(...['stimme-en-lex','stimme-en','partitur','ausdruck','singen','instrumente','ensemble'].map(n=>'astra/'+n+'.js?v='+V));
let MEL=null;
const holeMelodien=()=>MEL?Promise.resolve(MEL):fetch('melodien.json?v='+V).then(r=>{if(!r.ok)throw Error('melodien.json '+r.status);return r.json();}).then(j=>MEL=j);

// Der Dichter darf die Melodie auch englisch oder nach dem Anlass nennen
const NAMEN={mock:'spott',mocking:'spott',spottlied:'spott',dirge:'trauer',funeral:'trauer',trauerlied:'trauer',tod:'trauer',march:'marsch',victory:'marsch',sieg:'marsch',siegesmarsch:'marsch',lament:'klage',complaint:'klage',klagelied:'klage',freedom:'freiheit',freiheitslied:'freiheit',lullaby:'wiege',wiegenlied:'wiege',schlaflied:'wiege'};
function melodieName(M,name,seed){
 const n=String(name??'').toLowerCase(),k=NAMEN[n]||n;
 return Object.hasOwn(M.melodien,k)?k:['spott','klage','marsch'][seed%3];
}
// Astra liest nur Buchstaben und einfache Satzzeichen. Die Sprechblase behält den Originaltext.
function singbar(t){
 const s=String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[‘’´`]/g,"'").replace(/\s*[–—]\s*/g,', ')
  .replace(/[^A-Za-z '.,;:!?-]/g,' ').replace(/\s+/g,' ').trim();
 if(!/[a-z]/i.test(s))throw Error('Line without words: '+t);
 return s;
}
// Silben auf Schläge: betonte Silben mehrsilbiger Wörter auf die Eins und Drei. Passt die Vorgabe des Dichters (steigende Schläge), gilt sie.
function schlaege(groups,vorgabe){
 if(Array.isArray(vorgabe)&&vorgabe.length===groups.length&&vorgabe.every((b,i)=>Number.isInteger(b)&&b>=(i?vorgabe[i-1]+1:0)&&b<=(i?vorgabe[i-1]+4:3)))return vorgabe.slice();
 let b=0;
 return groups.map(g=>{
  const mehr=groups.filter(x=>x.word===g.word).length>1;
  if(mehr&&g.units[0].sy.stressed&&b%2)b++;
  return b++;
 });
}
// Silben nach Astras Wörterbuch. Zählt der Dichter weniger (Va-le-rius statt Va-le-ri-us), kommen zwei Silben auf eine Note, die Aussprache bleibt.
function zerlege(text,z,singer){
 const p=AstraGesang.analyse({text,split:''},singer),soll=Array.isArray(z.schlag)?z.schlag.length:0;
 if(!soll||soll>=p.groups.length||typeof z.teilung!=='string')return p;
 const je=t=>t.split(' ').map(w=>w.split('-').length),a=je(p.split),b=je(z.teilung);
 if(a.length!==b.length||b.some((n,i)=>n>a[i]))return p;
 try{const q=AstraGesang.analyse({text,split:z.teilung},singer);return q.groups.length===soll?q:p;}catch(e){return p;}
}
// Mehrere Takte Vorspiel oder Instrumente nach einer Zeile (danach): je Takt ein Akkord, z. B. "Am F"
const akkorde=a=>String(a??'').trim().split(/\s+/).filter(Boolean);
const pausen=a=>a.map(()=>({kind:'rest',midi:50,ticks:1920}));
// Andere Sprache (Latein): Zeilen mit laut {wort: Lautschrift} bekommen für die Dauer der Zeile ein eigenes Wörterbuch. Zeilen ohne laut rühren nichts an.
let fremd=false;
function sprache(z){if(z&&z.laut){StimmeEN.setLexicon(z.laut);fremd=true;}else if(fremd){StimmeEN.setLexicon({});fremd=false;}}
// Eigener Rhythmus (form.frei, Lied mit takt): Schläge dürfen gebrochen sein, toene = ein Ton je Silbe, lange Töne enden nach anderthalb Schlägen
function freieNoten(form,sch){
 const events=[],t=b=>Math.round(b*480);if(sch[0])events.push({kind:'rest',midi:50,ticks:t(sch[0])});
 sch.forEach((b,i)=>{const n=t(sch[i+1]??8)-t(b),d=n<960?n:720;events.push({kind:'note',midi:form.toene[Math.min(i,form.toene.length-1)],ticks:d});if(n>d)events.push({kind:'rest',midi:50,ticks:n-d});});
 const danach=akkorde(form.danach);events.push(...pausen(danach));
 return {takte:2,events,chords:[...form.akkorde,...danach].join(' ')};
}
function noten(form,sch,schwung=480){
 const takte=Math.max(2,Math.ceil((sch.at(-1)+1)/4)),takt=i=>i===takte-1?1:0;
 if(takte>8)throw Error('Line too long');
 const events=[],lage=b=>b*480+(b%2?schwung-480:0);          // wiegend: der erste von zwei Schlägen ist länger
 if(sch[0])events.push({kind:'rest',midi:50,ticks:lage(sch[0])});
 sch.forEach((b,i)=>{
  const n=lage(i+1<sch.length?sch[i+1]:takte*4)-lage(b);
  events.push({kind:'note',midi:form.toene[takt(b>>2)][b%4],ticks:Math.min(3840,n)});
 });
 const danach=akkorde(form.danach);events.push(...pausen(danach));
 return {takte,events,chords:[...Array.from({length:takte},(_,i)=>form.akkorde[takt(i)]),...danach].join(' ')};
}
const WER=['T','G','D'];
const werVon=z=>{const w=Array.isArray(z.wer)?WER.filter(x=>z.wer.includes(x)):[];return w.length?w:['T'];};
const mehrere=lied=>lied.zeilen.some(z=>werVon(z).some(x=>x!=='T'))||(Array.isArray(lied.spielt)&&lied.spielt.some(x=>x==='G'||x==='D'));
function bauen(M,{lied,seed,stimme,melodie}){
 const zeilen=lied?.zeilen;
 if(!Array.isArray(zeilen)||!zeilen.length||zeilen.length>15)throw Error('A song needs 1 to 15 lines');
 seed=seed>>>0;
 const st=M.stimmen[stimme]||M.stimmen[M.stimme],mk=melodieName(M,melodie||lied.melodie,seed),m=M.melodien[mk];
 const singer={role:st.role,accent:st.accent,power:st.power};
 const alle=[...m.strophe,...m.refrain].flatMap(z=>z.toene.flat()),lo=Math.min(...alle),hi=Math.max(...alle);
 // Lage: Melodie in die Mitte der Stimme, der Seed verschiebt um höchstens einen Halbton
 const transpose=Math.round((st.tief+st.hoch-lo-hi)/2)+(seed>>>4)%3-1;
 let bpm=Math.min(m.schwung?160:132,Math.max(Math.min(80,m.bpm-2),m.bpm+(seed>>>8)%5-2));
 const score={title:'Tullius',version:1,ppq:480,meter:4,unit:4,bpm,transpose,singer,lines:[]};
 StimmeEN.setAccent(st.accent);
 let nS=0,nR=0;
 const plaene=zeilen.map(z=>{
  const refrain=/^(refrain|chorus)$/i.test(z.teil||''),form=refrain?m.refrain[nR++%m.refrain.length]:m.strophe[nS++%m.strophe.length];
  const text=singbar(z.text);sprache(z);const p=zerlege(text,z,singer);
  const n=form.frei&&Array.isArray(z.schlag)&&z.schlag.length===p.groups.length?freieNoten(form,z.schlag):noten(form.frei?{...form,toene:[0,4].map(i=>form.toene.slice(i,i+4).concat(form.toene.at(-1),form.toene.at(-1),form.toene.at(-1)).slice(0,4))}:form,schlaege(p.groups,z.schlag),m.schwung);
  score.lines.push({text,split:'',chords:n.chords,events:n.events});
  return p;
 });
 sprache();
 if(GAST)gastTonart(M,score,zeilen,st);
 if(m.fest)bpm=score.bpm=m.bpm;                                                           // festes Tempo, z. B. Swing
 const vor=akkorde(m.vorspiel),hoechstens=m.fest?0:m.hoechstens||(mehrere(lied)?58:0);            // Sekunden; lange Lieder laufen lieber etwas schneller als zu lang
 if(hoechstens)score.bpm=bpm=Math.min(160,Math.max(bpm,Math.ceil((1920*vor.length+score.lines.reduce((n,l)=>n+Partitur.ticks(l),0))/8/hoechstens)));
 Partitur.validate(score);
 // Vorspiel ohne Gesang, je Akkord ein Takt
 const band={...score,lines:[{text:'la',split:'',chords:m.vorspiel,events:pausen(vor)},...score.lines]};
 return {score,band,plaene,st,mk,m,seed};
}
// ---------- Ein Boss als Gast (BG4) ----------
// Für die Dauer eines Liedes kommt eine 31. Stimme „gast“ in Astras Besetzung: eine vorhandene Rolle mit eigener Höhe und Größe. Sie steht hinten, darum behalten alle anderen ihre Zufallswerte.
// Danach ist alles wieder weg. Lage: Die Tonart rückt bei mehreren höchstens vier Halbtöne, sonst wird um ganze Oktaven verschoben, nie gequetscht.
let GAST=null,STIMMEN=null;
const holeStimmen=()=>STIMMEN?Promise.resolve(STIMMEN):fetch('boss-stimmen.json?v='+V).then(r=>{if(!r.ok)throw Error('boss-stimmen.json '+r.status);return r.json();}).then(j=>STIMMEN=j);
const daneben=(toene,v,um)=>toene.reduce((n,m)=>n+Math.max(0,v.low-m-um,m+um-v.high)+(m+um<37||m+um>76?50:0),0);
// toene: MIDI-Zahlen aller Zeilen des Gastes. Beste Oktave fürs ganze Lied, bei Gleichstand die geschriebene
function gastOktave(toene){GAST.oktave=[0,-1,1].map(o=>[daneben(toene,GAST.v,12*o)+.1*Math.abs(o),o]).sort((a,b)=>a[0]-b[0])[0][1];}
function gastTonart(M,score,zeilen,st){
 const toene=score.lines.map(l=>l.events.filter(Partitur.voiced).map(e=>e.midi)),alle=toene.flat(),lo=Math.min(...alle),hi=Math.max(...alle),cast=AstraGesang.cast();
 if(!mehrere({zeilen})){                                     // allein: ganz in seiner eigenen Tonart
  score.transpose=Math.max(37-lo,Math.min(76-hi,Math.round((st.tief+st.hoch-lo-hi)/2)));GAST.oktave=0;return;}
 const v={T:GAST.v};for(const w of ['G','D'])v[w]=cast.find(c=>c.role===M.trio[w].stimmen[M.trio[w].wahl].role);
 // Ausgangspunkt ist die Tonart von Tullius
 const t=M.stimmen[M.stimme],mitte=Math.round((t.tief+t.hoch-lo-hi)/2),meine=toene.filter((_,i)=>werVon(zeilen[i]).includes('T')).flat();let best=Infinity;
 for(const r of [0,-1,1,-2,2,-3,3,-4,4]){
  const um=mitte+r;if(lo+um<36||hi+um>76)continue;
  let c=2*Math.min(...[0,-12,12].map(o=>daneben(meine,v.T,um+o)))+.4*alle.length*Math.abs(r)/4;
  toene.forEach((n,i)=>{for(const w of werVon(zeilen[i]))if(w!=='T')c+=Math.min(daneben(n,v[w],um),daneben(n,v[w],um-12));});
  if(c<best){best=c;score.transpose=um;}
 }
 gastOktave(meine.map(m=>m+score.transpose));
}
// Lieder ohne Tullius: Der Gast singt in den gemeinsamen Zeilen mit, gibt es keine, im Refrain, sonst in der letzten Zeile
function gastZeilen(lied){
 const Z=lied.zeilen;if(!Array.isArray(Z)||!Z.length||Z.some(z=>werVon(z).includes('T')))return lied;
 let dabei=Z.map(z=>werVon(z).length>1);if(!dabei.includes(true))dabei=Z.map(z=>/^(refrain|chorus)$/i.test(z.teil||''));if(!dabei.includes(true))dabei[Z.length-1]=true;
 return{...lied,zeilen:Z.map((z,i)=>dabei[i]?{...z,wer:['T',...werVon(z)],art:'zusammen'}:z)};
}
// Lispeln: s wird th, nur in den Worten des Gastes
function lispelnd(analyse){return(l,v)=>{
 if(v.role!=='gast')return analyse(l,v);
 const alt=StimmeEN.getLexicon(),neu={...alt};
 for(const w of (l.text+' '+l.split.replace(/-/g,' ')).toLowerCase().replace(/’/g,"'").match(/[a-z']+/g)||[]){
  const p=StimmeEN.pron(w);if(p.ph.some(x=>x==='s'||x==='z'))neu[w]=p.ph.map((x,i)=>(i===p.st?"'":'')+(x==='s'?'T':x==='z'?'D':x)).join('');}
 StimmeEN.setLexicon(neu);try{return analyse(l,v);}finally{StimmeEN.setLexicon(alt);}
};}
async function alsGast(d){
 const M=await holeMelodien(),J=await holeStimmen(),b=Object.hasOwn(J,d.gast)&&J[d.gast],analyse=AstraGesang.analyse;
 if(!b)throw Error('Unknown guest: '+d.gast);
 try{
  StimmeEN.PRESETS.gast={...StimmeEN.PRESETS[b.role],role:b.role,name:'Guest',pitch:b.pitch,size:b.size};StimmeEN.ORDER.push('gast');
  const v=AstraGesang.cast().find(c=>c.role==='gast');GAST={id:d.gast,v,oktave:0};
  M.stimmen.gast={role:'gast',accent:'us',power:b.power,tief:v.low,hoch:v.high,laut:b.laut};
  if(b.lispelt)AstraGesang.analyse=lispelnd(analyse);
  await singe({...d,stimme:'gast',lied:gastZeilen(d.lied)});
 }finally{
  GAST=null;delete M.stimmen.gast;delete StimmeEN.PRESETS.gast;AstraGesang.analyse=analyse;const i=StimmeEN.ORDER.indexOf('gast');if(i>=0)StimmeEN.ORDER.splice(i,1);
 }
}
// Kette auf dem Brett: kurzes, helles Klirren zu den Trommelschlägen
function kette(out,at,v,seed){
 let s=seed>>>0;const z=()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 for(let k=0;k<5;k++){
  const f=2300+3600*z(),ab=at+Math.floor(z()*1100),n=Math.min(out.length-ab,1900),w=2*Math.PI*f/SR,d=Math.exp(-1/(SR*(.007+.012*z())));
  let a=.013*v*(.6+.4*z());
  for(let i=0;i<n;i++){out[ab+i]+=a*Math.sin(w*i)*Math.min(1,i/12);a*=d;}
 }
}
const deckel=x=>{const a=Math.abs(x);return a<.7?x:Math.sign(x)*(.7+.28*Math.tanh((a-.7)/.28));};
const weg=new Set();
const luft=()=>new Promise(ja=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();ja();};c.port2.postMessage(0);});
async function singe(d){
 const {id}=d,M=await holeMelodien(),t=performance.now();
 if(/^wild-/.test(d.melodie||d.lied?.melodie||'')){if(!self.AstraWild)importScripts('wild.js?v='+V);return AstraWild.singe(d,M,t);}   // Techno und Rock: eigener Weg
 if(/^rap-/.test(d.melodie||d.lied?.melodie||'')){if(!self.AstraWild)importScripts('wild.js?v='+V);if(!self.AstraRap)importScripts('rap.js?v='+V);return AstraRap.singe(d,M,t);}   // Sprechgesang (BD17): eigener Weg
 if(/^keller-/.test(d.melodie||d.lied?.melodie||'')){if(!self.AstraWild)importScripts('wild.js?v='+V);if(!self.AstraKeller)importScripts('kellerband.js?v='+V);return AstraKeller.singe(d,M,t);}   // Band im Trainingskeller (Phase KM): eigener Weg
 if(/^orden-/.test(d.melodie||d.lied?.melodie||'')){if(!self.AstraOrden)importScripts('orden.js?v='+V);return AstraOrden.singe(d,M,t);}   // Mönche in der Halle der Toten (Phase MO): eigener Weg
 if(/^satz-/.test(d.melodie||d.lied?.melodie||'')){if(!self.AstraSatz)importScripts('satz.js?v='+V);return AstraSatz.singe(d,M,t);}   // Ausgeschriebene mehrstimmige Sätze: eigener Weg
 if((d.melodie||d.lied?.melodie)==='ballade-cold'){if(!self.AT3STIL?.coldballad)importScripts('stil/coldballad.js?v='+V);return AT3STIL.coldballad.singe(d,M,t);}   // „Hold Me (I Am Cold)“: eigener Weg, mit Windspiel und Eule
 const L=bauen(M,d),{score,band,plaene,st}=L;
 if(mehrere(d.lied)||L.m.stil)return singeMehr(d,M,L,t);
 const bd=L.m.band||{},gL=2.6*(bd.laute??1),gT=1.85*(bd.trommel??1);
 const plan=AstraBand.plan(band),n=plan.length,mix=AstraBand.render(plan,0),tr=AstraBand.render(plan,2);
 const hits=new Map();
 for(const e of plan.events){
  if(e.track===2)kette(mix,e.at,e.velocity,e.seed^L.seed);
  if(e.track===0||e.track===2){const h=hits.get(e.at)||[e.at/SR,0,0];h[e.track===0?1:2]=Math.max(h[e.track===0?1:2],e.velocity);hits.set(e.at,h);}
 }
 // Der zweite, angeschlagene Ton auf der Eins (10 ms später) zählt nicht als eigener Schlag
 const schlag=[...hits.values()].sort((a,b)=>a[0]-b[0]).filter((h,i,a)=>!i||h[0]-a[i-1][0]>.05);
 for(let i=0;i<n;i++)mix[i]=gL*mix[i]+gT*tr[i];   // Stimme rund 8 dB über Laute und Trommel, wie in Astras Mischer
 // Anfang jeder Zeile in Abtastwerten; die Stimme setzt VOR Werte später ein
 const base=[];let ticks=1920;
 for(const l of score.lines){base.push(Partitur.samples(ticks,score.bpm));ticks+=Partitur.ticks(l);}
 const grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n],taktS=240/score.bpm;
 self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:score.bpm,melodie:L.mk,stimme:st.role,vor:VOR/SR,taktS,schlag,start:grenze.slice(0,-1).map(x=>x/SR),
  zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t}});
 let ofs=1920,rest=null;
 for(let k=0;k<score.lines.length;k++){
  await luft();
  if(weg.delete(id))return;
  const t1=performance.now(),l=score.lines[k];
  StimmeEN.setAccent(st.accent);
  const a=AstraGesang.phrase(score,l,plaene[k],ofs,AstraAusdruck.defaults,k+1<score.lines.length);
  plaene[k]=null;ofs+=Partitur.ticks(l);
  const letzte=k===score.lines.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,b=base[k];
  // Stimme dieser Zeile: ohne Vorlauf, ohne Nachlauf (außer am Schluss), 4 ms Blende an den Rändern
  const lo=VOR,hi=a.data.length-(letzte?0:NACH),g=st.laut;
  for(let i=0;i<128;i++){a.data[lo+i]*=i/128;a.data[hi-1-i]*=i/128;}
  const aus=new Int16Array(bis-von);
  for(let i=0;i<aus.length;i++){
   const p=von+i,q=p-b;
   let x=mix[p]+(q>=lo&&q<hi?g*a.data[q]:0);
   if(rest&&i<BLENDE)x+=g*rest[i];                       // Ende der vorigen Stimme reicht in die Überblendung
   x=deckel(x);
   if(k&&i<BLENDE)x*=(i+.5)/BLENDE;
   if(!letzte&&aus.length-i<=BLENDE)x*=(aus.length-i-.5)/BLENDE;
   aus[i]=Math.round(x*32767);
  }
  rest=letzte?null:a.data.slice(hi-BLENDE,hi);
  const mund=new Uint8Array(a.mouth.length-1);
  for(let i=0;i<mund.length;i++)mund[i]=Math.round(255*Math.max(0,Math.min(1,a.mouth[i].o)));
  const silben=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+b/SR,r.t1+b/SR,r.txt,r.note]);
  self.postMessage({id,stueck:{k,pcm:aus,mund,mund0:b/SR,silben,ms:performance.now()-t1}},[aus.buffer,mund.buffer]);
 }
 self.postMessage({id,fertig:true,ms:performance.now()-t});
}

// ---------- Zu zweit und zu dritt (BD12) ----------
// Kessel „Second Helping“: Zeltplane auf Blech. Dumpfer Schlag, kurzes blechernes Scheppern, zwei Löffel
function schwinge(out,at,f,tau,g){
 const n=Math.min(out.length-at,Math.ceil(SR*tau*7)),r=Math.exp(-1/(SR*tau)),w=2*Math.PI*f/SR,a=2*r*Math.cos(w),b=r*r;let y=0,z=0;
 for(let i=0;i<n;i++){const x=a*y-b*z+(i?0:Math.sin(w));z=y;y=x;out[at+i]+=g*x;}
}
function kesselschlag(out,at,v,seed,nurLoeffel){
 let s=seed>>>0;const z=()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296,d=1+.05*(z()-.5);
 if(at>=out.length)return;
 if(!nurLoeffel)for(const [f,tau,g] of v>.8?[[84,.085,1],[137,.05,.5],[205,.03,.22]]:[[118,.06,1],[191,.04,.42]])schwinge(out,at,f*d,tau,v*g);
 for(const [f,tau,g] of [[418,.05,.2],[697,.042,.17],[1153,.034,.13],[1694,.026,.09],[2387,.018,.06]])schwinge(out,at,f*d*(1+.02*(z()-.5)),tau,v*g*(nurLoeffel?1.3:1)*(.7+.6*z()));
 let h=0;for(let i=0;i<260&&at+i<out.length;i++){const x=z()-.5;out[at+i]+=v*.35*(x-h)*(1-i/260)**3;h=x;}   // Löffel trifft auf
}
function kessel(schlaege,n){
 const out=new Float32Array(n);for(const h of schlaege)kesselschlag(out,h.at,h.v,h.seed,h.loeffel);
 return pegle(out,.16);
}
function pegle(out,ziel){let p=0;for(const x of out)p=Math.max(p,Math.abs(x));if(p>0)for(let i=0;i<out.length;i++)out[i]*=ziel/p;return out;}

// ---------- Eigene Stile ----------
// Anschluss für alle Stile: stil/<name>.js trägt sich als self.AT3STIL.<name> = {band(plan, n, hilfe)} ein und gibt {mix, spiel:{T,G,D}} zurück (auch als Promise).
//   plan = AstraBand.plan (Anschläge der gewöhnlichen Begleitung, brauchbar oder nicht), n = Länge in Abtastwerten.
//   mix = Float32Array(n), fertig abgemischt (Stimme kommt danach dazu); länger als n = Ausklang nach dem letzten Ton. spiel = je Musiker [[Sekunde, Stärke 0–1], …] für die Bewegung im Bild.
//   hall (freiwillig, sonst kein Hall) = Funktion(Float32Array Stimmen) → gleich lange Stimmen mit Hall. Bekommt das ganze Lied ab Wert 0 der Reihe nach und lückenlos, darf sich also etwas merken.
//   hilfe = {SR, seed, bpm, takt (Abtastwerte je Takt), at(ticks) → Abtastwert, m (Melodie aus melodien.json), zeilen:[{at, ende, text, teil, wer, art}] (ohne Vorspiel, ende mit danach),
//            spielt:Set, stimmen:{T,G,D}, luft() (nach jeder längeren Rechnung abwarten), weg() (true = abgebrochen, dann aufhören), kette, kesselschlag, schwinge, pegle,
//            partitur (Astra-Partitur mit chords, transpose, Zeile 0 = Vorspiel)}. AstraBand, AstraGesang und StimmeEN sind im Kern global da.
//   In melodien.json gehen mit und ohne Stil: vorspiel mit mehreren Akkorden (je einer ein Takt) und je Zeile danach:"Am F" (Takte ohne Gesang). Lieder mit Stil kommen immer durch singeMehr.
//   Freiwillig zurück: kette [[Sekunde, Stärke]] für die Kette im Bild, stimme(ton, wer, von) verändert die gesungene Zeile eines Sängers an Ort und Stelle (von = Abtastwert im Lied).
//   Freiwillig zurück: mund {T,G,D: [[von, bis, Weite 0–1], …]} in Sekunden, nach der Zeit geordnet, für Pfiffe und Zwischenrufe, die nicht im Text stehen (nur Bild).
//   Freiwillig in melodien.json "schwung":640 (Ticks des ersten von zwei Schlägen, sonst 480): wiegender Takt, dann auch Tempo bis 160.
//   Freiwillig in melodien.json "fest":1 (genau dieses Tempo) und je Zeile "frei":1 (toene = ein Ton je Silbe, Rhythmus aus takt im Liederbuch, auch halbe Schläge).
//   Freiwillig in melodien.json "strophenlage":{"D":["Melodie",0]}: feste Lage einer Nebenstimme außerhalb des Refrains.
function holeStil(name){
 if(!/^[a-z][a-z0-9]{1,23}$/.test(name))throw Error('Bad style name: '+name);
 self.AT3STIL=self.AT3STIL||{};
 if(!self.AT3STIL[name])importScripts('stil/'+name+'.js?v='+V);
 const s=self.AT3STIL[name];if(!s||typeof s.band!=='function')throw Error('Style without band: '+name);
 return s;
}

// Wer singt in welcher Lage? Die Hauptstimme behält die Melodie, die anderen suchen sich eine Lage, die ihrer Stimme liegt.
function lagen(s,clock,line,k,wer,stimmen,fest){
 const zusammen=wer.length>1,haupt=wer.includes('T')?'T':wer.includes('D')?'D':'G';
 const maske=s.lines.map((_,i)=>i===line?'1':'0').join('');
 return wer.map(w=>{
  const v=stimmen[w],neben=zusammen&&w!==haupt;
  const gast=w==='T'&&GAST,wahl=gast?[0,-1,1].sort((a,b)=>(b===GAST.oktave)-(a===GAST.oktave)).map(o=>['Melodie',o]):neben&&fest?.[w]?[fest[w]]:w==='G'?[['Melodie',-1],...(neben?[['Unterstimme',0]]:[]),['Melodie',0]]:w==='D'&&neben?[['Oberstimme',0],['Unterstimme',0],['Melodie',0]]:[['Melodie',0],['Melodie',-1]];
  let best=null,kosten=Infinity;
  wahl.forEach(([mode,octave],i)=>{
   const p={name:w,voice:v.role,enslaved:false,role:'Vorsang',mask:maske,bar:1,mode,octave};
   let c=gast?(i?1.5*s.lines[line].events.filter(Partitur.voiced).length:0):i*(neben&&w==='D'?3:.9);const zu=mode==='Oberstimme'?.35:1;   // leise Kopfstimme darf etwas über den Umfang
   try{for(const e of AstraEnsemble.arrange(s,[clock[line]],p,v)[0].l.events)if(Partitur.voiced(e)){const m=e.midi+s.transpose;c+=zu*Math.max(0,v.low-m,m-v.high)+4*Math.max(0,m-v.high-5);}}catch(e){return;}
   if(c<kosten){best=p;kosten=c;}
  });
  if(!best)throw Error('No range for voice '+w);
  return {w,p:best,haupt:w===haupt};
 });
}
async function singeMehr(d,M,L,t){
 const {id,lied,nurT}=d,{score,band,plaene,st,m}=L,s=band,zeilen=lied.zeilen,cast=AstraGesang.cast();
 // Wer spielt: alle, die im Lied vorkommen, oder ausdrücklich lied.spielt. Zu langsames Gerät (nurT): Tullius singt alles, die anderen spielen nur.
 const spielt=new Set(zeilen.flatMap(werVon));if(Array.isArray(lied.spielt))lied.spielt.forEach(x=>WER.includes(x)&&spielt.add(x));if(nurT)spielt.add('T');
 const werZ=zeilen.map(z=>nurT?['T']:werVon(z)),art=zeilen.map((z,i)=>z.art==='ruf'?'ruf':werZ[i].length>1?'zusammen':'solo');
 const stimmen={};
 for(const w of WER){const q=w==='T'?st:M.trio[w].stimmen[d[w]]||M.trio[w].stimmen[M.trio[w].wahl];stimmen[w]={...cast.find(c=>c.role===q.role),laut:q.laut,power:q.power};}
 s.lines.forEach((l,i)=>{if(i)l.split=plaene[i-1].split;});
 s.singer={...score.singer};
 const plan=AstraBand.plan(s),clock=AstraEnsemble.timeline(s),bd=m.band||{};let n=plan.length,mix=new Float32Array(n),hall=null,hallRest=null;
 const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];};
 const ruf=e=>e.line>0&&art[e.line-1]==='ruf',schlagT=new Map(),spiel={T:[],G:[],D:[]};
 const merke=(at,j,v)=>{const h=schlagT.get(at)||[at/SR,0,0];h[j]=Math.max(h[j],v);schlagT.set(at,h);};
 const base=clock.slice(1).map(c=>Partitur.samples(c.start,s.bpm));let verstelle=null,rufe=null;
 if(m.stil){
  await luft();
  const r=await holeStil(m.stil).band(plan,n,{SR,seed:L.seed,bpm:s.bpm,takt:Partitur.samples(1920,s.bpm),at:x=>VOR+Partitur.samples(x,s.bpm),m,spielt,stimmen,partitur:s,
   zeilen:zeilen.map((z,i)=>({at:VOR+base[i],ende:VOR+(base[i+1]??Partitur.samples(clock[i+1].start+clock[i+1].span,s.bpm)),text:z.text,teil:z.teil,wer:werZ[i],art:art[i]})),
   luft,weg:()=>weg.has(id),kette,kesselschlag,schwinge,pegle});
  if(weg.delete(id))return;
  if(r.mix.length>n){n=r.mix.length;mix=new Float32Array(n);}hall=r.hall||null;
  dazu(r.mix,1);for(const w of WER)spiel[w]=(r.spiel&&r.spiel[w]||[]).slice();
  for(const [t,v] of spiel.T)schlagT.set(t,[t,v,0]);
  for(const [t,v] of r.kette||[])schlagT.set(t,[t,schlagT.get(t)?.[1]||0,v]);
  verstelle=r.stimme;rufe=r.mund;
 }else{
 await luft();
 if(spielt.has('T')){
  dazu(AstraBand.render(plan,0),2.6*(bd.laute??1));
  for(const e of plan.events)if(e.track===0){merke(e.at,1,e.velocity);spiel.T.push([e.at/SR,e.velocity]);}
  if(!spielt.has('G'))dazu(AstraBand.render(plan,2),1.1*(bd.trommel??1));
 }
 await luft();                                              // zwischendurch kurze Töne und Abbrüche durchlassen
 if(spielt.has('D')){
  dazu(AstraBand.render(plan,1),2.3*(bd.harfe??1));
  for(const e of plan.events)if(e.track===1)spiel.D.push([e.at/SR,e.velocity]);
 }
 await luft();if(weg.delete(id))return;
 if(spielt.has('G')){
  const H=[],beat=Partitur.samples(480,s.bpm);
  for(const e of plan.events)if(e.track===2){
   H.push({at:e.at,v:e.velocity,seed:e.seed^L.seed,loeffel:false});
   const at=e.at+beat;if(at<n-SR/4)H.push({at,v:ruf(e)?.62:.36,seed:e.seed+77^L.seed,loeffel:true});   // Löffel am Rand, beim Zwischenruf lauter
  }
  dazu(kessel(H,n),1.9*(bd.trommel??1));
  for(const h of H)spiel.G.push([h.at/SR,h.v]);
 }
 if(spielt.has('T'))for(const e of plan.events)if(e.track===2){kette(mix,e.at,e.velocity*(bd.trommel??1),e.seed^L.seed);merke(e.at,2,e.velocity);}
 }
 const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.05);
 for(const w of WER)spiel[w]=ordne(spiel[w]);
 const grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n];
 self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:s.bpm,melodie:L.mk,stimme:st.role,vor:VOR/SR,taktS:240/s.bpm,schlag:ordne([...schlagT.values()]),start:grenze.slice(0,-1).map(x=>x/SR),
  zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t,mehr:!nurT,nurT:!!nurT,spiel,rufe:rufe||null,wer:werZ,rollen:{T:stimmen.T.role,G:stimmen.G.role,D:stimmen.D.role}}});
 for(let k=0;k<zeilen.length;k++){
  await luft();
  if(weg.delete(id))return;
  const t1=performance.now(),letzte=k===zeilen.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,b=base[k],wer=werZ[k];
  const summe=new Float32Array(bis-von),muender={},mundN=Math.ceil(((letzte?n:base[k+1]+VOR)-b)/SR/.02)+1,mund=new Uint8Array(mundN);let silben=null;const lage={};
  sprache(zeilen[k]);
  for(const {w,p,haupt} of lagen(s,clock,k+1,k,wer,stimmen,/^(refrain|chorus)$/i.test(zeilen[k].teil||'')?null:m.strophenlage)){
   s.ensemble=[p];s.singer.power=stimmen[w].power;
   const a=AstraEnsemble.render(s,{},null,false,WER.indexOf(w),{line:k+1,start:von,end:bis,limit:1,active:[0]}),q=a.singers[0];
   // Zu mehreren etwas leiser je Stimme, die Melodie bleibt vorn; ein Zwischenruf darf lauter sein
   const g=stimmen[w].laut*[1,.84,.74][wer.length-1]*(wer.length>1?(haupt?1.08:.86):1)*(art[k]==='ruf'?1.1:1);
   if(verstelle)verstelle(a.data,w,von);
   for(let i=0;i<summe.length;i++)summe[i]+=g*a.data[i];
   const mu=muender[w]=new Uint8Array(mundN);
   for(const x of q.mouth){const j=Math.round((x.t-b/SR)/.02);if(j>=0&&j<mundN){mu[j]=Math.round(255*Math.max(0,Math.min(1,x.o)));if(mu[j]>mund[j])mund[j]=mu[j];}}
   const y=q.rows.filter(r=>r.kind==='note').map(r=>[r.t0,r.t1,r.txt,r.note]);
   lage[w]=y.map(x=>x[3]);if(haupt)silben=y;
  }
  delete s.ensemble;sprache();
  if(hall){                                                 // jeder Wert geht genau einmal durch den Hall, die Überblendung kommt aus der vorigen Zeile
   const ab=k?BLENDE:0;summe.set(hall(summe.slice(ab)),ab);if(k)summe.set(hallRest,0);hallRest=summe.slice(-BLENDE);
  }
  const aus=new Int16Array(bis-von);
  for(let i=0;i<aus.length;i++){
   let x=deckel(mix[von+i]+summe[i]);
   if(k&&i<BLENDE)x*=(i+.5)/BLENDE;
   if(!letzte&&aus.length-i<=BLENDE)x*=(aus.length-i-.5)/BLENDE;
   aus[i]=Math.round(x*32767);
  }
  self.postMessage({id,stueck:{k,pcm:aus,mund,stimmen:muender,mund0:b/SR,silben,lage,ms:performance.now()-t1}},[aus.buffer,mund.buffer,...Object.values(muender).map(x=>x.buffer)]);
 }
 self.postMessage({id,fertig:true,ms:performance.now()-t});
}

// ---------- Kurze Töne für die Pause vor dem Lied ----------
// Stimmen der drei Instrumente und ein leises Schnarchen. Ohne Stimme, darum in wenigen Millisekunden fertig.
const TOENE={
 'stimmen-T':()=>zupfe(0,2.9,[[0,56.55],[.42,56.8],[.84,57],[1.3,50],[1.62,57],[1.94,62],[1.97,57],[2,50]],.2),
 'stimmen-D':()=>zupfe(1,3.2,[[0,55],[.2,59],[.4,62],[.62,66.35],[1.25,66.7],[1.7,67],[2.05,62],[2.2,59],[2.35,55]],.17),
 'stimmen-G':()=>{const n=SR*2|0;return kessel([[.02,1],[.5,.6],[.72,.6],[1.2,.45,1],[1.34,.45,1],[1.48,1]].map(([a,v,l],i)=>({at:a*SR|0,v,seed:911+i*37,loeffel:!!l})),n).map(x=>x*1.5);},
 'schnarchen':schnarche};
function zupfe(track,sek,toene,pegel){
 const length=SR*sek|0;
 return pegle(AstraBand.render({length,events:toene.map(([a,midi],i)=>({track,at:(a*SR|0)+64,end:length,midi,velocity:.8,seed:4001+i*131}))},track),pegel);
}
// Einatmen: flatterndes Gaumensegel. Ausatmen: weicher Hauch mit etwas Pfeifen.
function schnarche(){
 const n=SR*3.1|0,out=new Float32Array(n),z=StimmeEN.core.rng(1917);let a=0,b=0,c=0,d=0,ph=0,pf=0;
 for(let i=0;i<n;i++){
  const t=i/SR,x=z()*2-1;let y=0;
  if(t<1.35){
   const u=t/1.35,h=Math.sin(Math.PI*u)**1.3;ph+=(24+9*u)/SR;const f=ph%1,puls=Math.exp(-f*5.5);
   a+=.16*(x*(.25+puls)-a);b+=.05*(a-b);y=h*(1.5*(a-b)+.5*puls*Math.sin(2*Math.PI*(105+30*u)*f/(24+9*u)));
  }else if(t>1.6&&t<2.95){
   const u=(t-1.6)/1.35,h=Math.sin(Math.PI*Math.min(1,u*1.05))**1.5;c+=.09*(x-c);d+=.02*(c-d);pf+=(640-150*u)/SR;
   y=h*(.55*(c-d)+.035*Math.sin(2*Math.PI*pf));
  }
  out[i]=y;
 }
 return pegle(out,.13);
}
function ton(d){
 try{const f=Object.hasOwn(TOENE,d.ton)&&TOENE[d.ton];if(!f)throw Error('Unknown sound: '+d.ton);const x=f(),p=new Int16Array(x.length),r=400;
  for(let i=0;i<p.length;i++)p[i]=Math.round(32767*Math.max(-1,Math.min(1,x[i]*Math.min(1,(p.length-1-i)/r))));
  self.postMessage({id:d.id,tonstueck:p,sr:SR},[p.buffer]);
 }catch(e){self.postMessage({id:d.id,tonfehler:String(e&&e.message||e)});}
}
let kette_=Promise.resolve();                                 // ein Lied nach dem anderen
self.onmessage=({data:d})=>{
 if(d.weg){weg.add(d.weg);return;}
 if(d.ton){ton(d);return;}                                    // drängelt sich zwischen zwei Zeilen vor
 kette_=kette_.then(()=>{if(weg.delete(d.id))return;return d.gast?alsGast(d):singe(d);}).catch(e=>self.postMessage({id:d.id,fehler:String(e&&e.message||e)}));
};
