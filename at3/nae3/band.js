// Der alte Editor liefert bei zwei Vorlagen nur die Melodie. In der Probe
// den echten MO3-Textgenerator mit einem lokalen Beispielgrab speisen.
function integrateBand(frame){
 const w=frame.contentWindow,B=w.AT3EDITORBANDS;if(!B)return;
 const list=B.lieder,load=B.lade;
 const songs=new Map();
 // Der historische Transport lässt strophen aus. Nur für den Gesangsworker
 // dieses eingebetteten Editors die zwei Vorlagen vervollständigen.
 w.Worker=class extends w.Worker{
  constructor(url,options){super(url,options);this.vocal=String(url).split('?')[0].endsWith('gesang-worker.js')}
  postMessage(d,...args){
   const item=this.vocal&&songs.get(d.lied?.melodie);
   if(item)d={...d,lied:{...d.lied,strophen:item.strophen,werte:item.werte,ernst:item.ernst}};
   return super.postMessage(d,...args)
  }
 };
 let ready;
 B.lade=function(k){
  if(k!=='orden')return load(k);
  ready??=new Promise((resolve,reject)=>{
   const s=w.document.createElement('script');s.src='ordentext.js';s.onload=resolve;
   s.onerror=()=>reject(Error('Ordensdichter fehlt'));w.document.head.append(s)
  }).then(()=>w.AT3ORDENTEXT.lade('../'));
  return Promise.all([load(k),ready])
 };
 B.lieder=function(k){
  const entries=list(k);
  if(k==='orden')for(const e of entries){
   if(!['candles','candles-ernst'].includes(e.id))continue;
   const song=w.AT3ORDENTEXT.lied({lied:'candles',sorte:e.id==='candles'?'lob':'ernst',nr:1,seed:7},{nr:1,n:'Brutus',k:1},null,[]).lied;
   const zeilen=song.strophen.flatMap(s=>s.zeilen).map((z,i)=>({...z,wer:z.wer==='C'?['L','G','P']:Array.from(z.wer),stueck:i}));
   Object.assign(e.lied,{strophen:song.strophen,werte:song.werte,ernst:song.ernst,zeilen});
   songs.set(e.lied.melodie,song);e.unter='Grabprobe · Brutus'
  }
  return entries
 }
}
