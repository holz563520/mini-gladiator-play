// KOPIE für den Barden (BD4), nicht hier ändern. Herkunft: Astra Stimmengenerator/gesang/partitur.js, Commit 1e5d24d4 (G07). Lizenz: LICENSES/ und THIRD_PARTY_NOTICES.md daneben.
// G02 · Score v1. One quarter = 480 ticks, BPM always counts quarters.
'use strict';
(()=>{
 const names='C C# D D# E F F# G G# A A# B'.split(' ');
 const pitch=m=>names[m%12]+(Math.floor(m/12)-1);
 const ticks=l=>l.events.reduce((n,e)=>n+e.ticks,0);
 const samples=(t,bpm)=>Math.round(t*32000*60/(480*bpm));
 const note=(midi=50,ticks=480,kind='note')=>({kind,midi,ticks});
 const attack=e=>e.kind==='note';
 const voiced=e=>attack(e)||e.kind==='tie';
 function need(ok,message){if(!ok)throw Error(message);}
 function at(line,fn){
  try{return fn();}catch(e){e.line=line;throw e;}
 }
 function fromSketch(s){
  return {...s,version:1,ppq:480,unit:4,transpose:0,lines:s.lines.map(([text,notes,chords])=>({
   text,split:'',chords,events:notes.split(' ').map(n=>{
    const [p,d]=n.split(':');
    return note((Number(p.at(-1))+1)*12+names.indexOf(p.slice(0,-1)),480*Number(d||1));
   })
  }))};
 }
 // G03 · audition range, not a physiological limit. Never shift on selection.
 function register(s,{low,high}){
  const notes=s.lines.flatMap(l=>l.events.filter(voiced).map(e=>e.midi));
  const min=Math.min(...notes),max=Math.max(...notes);
  const outside=m=>m<low||m>high;
  const count=t=>notes.filter(m=>outside(m+t)).length;
  const candidates=[0,-12,12,-24,24,-36,36,-48,48].map(d=>s.transpose+d)
   .filter(t=>Math.abs(t)<=24&&min+t>=36&&max+t<=76);
  const cost=t=>count(t)*100+Math.abs(min+max+2*t-low-high);
  const best=candidates.sort((a,b)=>cost(a)-cost(b))[0];
  return {best,outside,count:count(s.transpose)};
 }
 function validate(s){
  const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  need(s?.version===1&&s.ppq===480,'Erwartet wird Astra-Partitur v1 mit 480 Ticks pro Viertel.');
  need(typeof s.title==='string'&&s.title.trim()&&s.title.length<=100,'Titel mit 1–100 Zeichen eingeben.');
  need(int(s.bpm,40,220),'Tempo zwischen 40 und 220 BPM wählen.');
  need(int(s.meter,1,12)&&[2,4,8,16].includes(s.unit),'Takt mit 1–12 Schlägen und Nenner 2, 4, 8 oder 16 wählen.');
  need(int(s.transpose,-24,24),'Versatz zwischen −24 und +24 Halbtönen wählen.');
  need(Array.isArray(s.lines)&&int(s.lines.length,1,16),'1 bis 16 Zeilen erlaubt.');
  let total=0;
  s.lines.forEach((l,i)=>at(i,()=>{
   need(typeof l?.text==='string'&&l.text.length<=200&&/[a-z]/i.test(l.text)&&!(/[^a-z '’.,;:!?-]/i.test(l.text)),'Englische Wörter und Satzzeichen eingeben (max. 200 Zeichen).');
   need(typeof l.split==='string'&&l.split.length<=300,'Silbentrennung fehlt oder ist zu lang.');
   need(Array.isArray(l.events)&&int(l.events.length,1,64),'1 bis 64 Noten oder Pausen pro Zeile erlaubt.');
   let canTie=false;
   for(const [j,e] of l.events.entries()){
    const n='Feld '+(j+1)+' · ';
    need(e&&['note','tie','rest','breath'].includes(e.kind),n+'unbekannter Notentyp.');
    need(int(e.ticks,1,3840)&&samples(e.ticks,s.bpm)>=2560,n+'mindestens 80 ms, höchstens acht Viertel. Länge erhöhen oder Tempo senken.');
    need(e.kind!=='tie'||canTie,n+'Bindung braucht direkt davor einen Ton.');
    canTie=voiced(e);
    if(canTie)need(int(e.midi,0,127)&&int(e.midi+s.transpose,36,76),n+'Ton außerhalb C2–E5. Versatz oder Ton ändern.');
   }
   const t=ticks(l);total+=t;
   need(samples(t,s.bpm)<=32000*24,'Zeile auf höchstens 24 Sekunden kürzen.');
   need(samples(total,s.bpm)<=32000*90,'Lied auf höchstens 90 Sekunden kürzen.');
  }));
  return total;
 }
 function parse(json){
  need(typeof json==='string'&&json.length<=65536,'Maximal 64 KiB pro Datei.');
  let s;try{s=JSON.parse(json);}catch{throw Error('Keine gültige JSON-Datei.');}
  validate(s);return s;
 }
 // Preserve rests and ties attached to retained attacks when text changes.
 function fit(l,count){
  need(count>0&&count<=64,'1 bis 64 Silben pro Zeile verwenden.');
  let n=0;
  l.events=l.events.filter(e=>{if(attack(e))n++;return n<=count;});
  while(n++<count)l.events.push(note(l.events.filter(voiced).at(-1)?.midi));
 }
 globalThis.Partitur={register,note,attack,voiced,pitch,ticks,samples,validate,parse,fit,fromSketch,need,at};
})();
