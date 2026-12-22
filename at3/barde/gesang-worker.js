// WAS DIE DATEI TUT: Hintergrundkern für den Gesang des Barden (BD4). Macht aus einem Lied (astra-lyrics/1 aus dichter.js) Noten und rechnet Zeile für Zeile
// ein fertig gemischtes Tonstück: Stimme, Laute, Trommel und die Kette auf dem Brett. Nur aus gesang.js gestartet, nie im Hauptkern laden.
// Rechnet mit der Kopie von Astra in astra/ (G01 bis G05, 32.000 Hz, eine Stimme). Gleiches Lied und gleicher Seed ergeben genau denselben Ton.
// Hinein: {id, lied, seed, stimme?, melodie?} oder {weg:id} (Rechnung nach der laufenden Zeile abbrechen).
// Hinaus: {id, kopf} mit Zeiten, Schlägen und Takten, dann je Zeile {id, stueck}, am Ende {id, fertig}, bei Fehlern {id, fehler}.
'use strict';
self.window=self;
const V='dab56d7d', SR=32000, VOR=1920, NACH=3200, BLENDE=320;       // BLENDE: 10 ms Überblendung zwischen zwei Stücken, damit nichts knackt
importScripts(...['stimme-en-lex','stimme-en','partitur','ausdruck','singen','instrumente'].map(n=>'astra/'+n+'.js?v='+V));
let MEL=null;
const holeMelodien=()=>MEL?Promise.resolve(MEL):fetch('melodien.json?v='+V).then(r=>{if(!r.ok)throw Error('melodien.json '+r.status);return r.json();}).then(j=>MEL=j);

// Der Dichter darf die Melodie auch englisch oder nach dem Anlass nennen
const NAMEN={mock:'spott',mocking:'spott',spottlied:'spott',dirge:'trauer',funeral:'trauer',trauerlied:'trauer',tod:'trauer',march:'marsch',victory:'marsch',sieg:'marsch',siegesmarsch:'marsch',lament:'klage',complaint:'klage',klagelied:'klage'};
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
function noten(form,sch){
 const takte=Math.max(2,Math.ceil((sch.at(-1)+1)/4)),takt=i=>i===takte-1?1:0;
 if(takte>8)throw Error('Line too long');
 const events=[];
 if(sch[0])events.push({kind:'rest',midi:50,ticks:sch[0]*480});
 sch.forEach((b,i)=>{
  let n=(i+1<sch.length?sch[i+1]:takte*4)-b;
  events.push({kind:'note',midi:form.toene[takt(b>>2)][b%4],ticks:480*Math.min(8,n)});
 });
 return {takte,events,chords:Array.from({length:takte},(_,i)=>form.akkorde[takt(i)]).join(' ')};
}
function bauen(M,{lied,seed,stimme,melodie}){
 const zeilen=lied?.zeilen;
 if(!Array.isArray(zeilen)||!zeilen.length||zeilen.length>15)throw Error('A song needs 1 to 15 lines');
 seed=seed>>>0;
 const st=M.stimmen[stimme]||M.stimmen[M.stimme],mk=melodieName(M,melodie||lied.melodie,seed),m=M.melodien[mk];
 const singer={role:st.role,accent:st.accent,power:st.power};
 const alle=[...m.strophe,...m.refrain].flatMap(z=>z.toene.flat()),lo=Math.min(...alle),hi=Math.max(...alle);
 // Lage: Melodie in die Mitte der Stimme, der Seed verschiebt um höchstens einen Halbton
 const transpose=Math.round((st.tief+st.hoch-lo-hi)/2)+(seed>>>4)%3-1;
 const bpm=Math.min(132,Math.max(80,m.bpm+(seed>>>8)%5-2));
 const score={title:'Tullius',version:1,ppq:480,meter:4,unit:4,bpm,transpose,singer,lines:[]};
 StimmeEN.setAccent(st.accent);
 let nS=0,nR=0;
 const plaene=zeilen.map(z=>{
  const refrain=/^(refrain|chorus)$/i.test(z.teil||''),form=refrain?m.refrain[nR++%2]:m.strophe[nS++%4];
  const text=singbar(z.text),p=zerlege(text,z,singer);
  const n=noten(form,schlaege(p.groups,z.schlag));
  score.lines.push({text,split:'',chords:n.chords,events:n.events});
  return p;
 });
 Partitur.validate(score);
 // Ein Takt Vorspiel nur für Laute und Trommel
 const band={...score,lines:[{text:'la',split:'',chords:m.vorspiel,events:[{kind:'rest',midi:50,ticks:1920}]},...score.lines]};
 return {score,band,plaene,st,mk,seed};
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
 const L=bauen(M,d),{score,band,plaene,st}=L;
 const plan=AstraBand.plan(band),n=plan.length,mix=AstraBand.render(plan,0),tr=AstraBand.render(plan,2);
 const hits=new Map();
 for(const e of plan.events){
  if(e.track===2)kette(mix,e.at,e.velocity,e.seed^L.seed);
  if(e.track===0||e.track===2){const h=hits.get(e.at)||[e.at/SR,0,0];h[e.track===0?1:2]=Math.max(h[e.track===0?1:2],e.velocity);hits.set(e.at,h);}
 }
 // Der zweite, angeschlagene Ton auf der Eins (10 ms später) zählt nicht als eigener Schlag
 const schlag=[...hits.values()].sort((a,b)=>a[0]-b[0]).filter((h,i,a)=>!i||h[0]-a[i-1][0]>.05);
 for(let i=0;i<n;i++)mix[i]=2.6*mix[i]+1.85*tr[i];   // Stimme rund 8 dB über Laute und Trommel, wie in Astras Mischer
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
let kette_=Promise.resolve();                                 // ein Lied nach dem anderen
self.onmessage=({data:d})=>{
 if(d.weg){weg.add(d.weg);return;}
 kette_=kette_.then(()=>{if(weg.delete(d.id))return;return singe(d);}).catch(e=>self.postMessage({id:d.id,fehler:String(e&&e.message||e)}));
};
