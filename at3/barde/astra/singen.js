// KOPIE für den Barden (BD4), nicht hier ändern. Herkunft: Astra Stimmengenerator/gesang/singen.js, Commit 1e5d24d4 (G07). Lizenz: LICENSES/ und THIRD_PARTY_NOTICES.md daneben.
// G02 · Phrase plans stay local. Event endpoints use cumulative song ticks.
'use strict';
if(typeof module!=='undefined'){require('./partitur.js');require('./ausdruck.js');}
(function(A,P){
 const {SR,FR,core:C}=A, lead=1920,tail=3200;
 const {need,at,attack,voiced,samples}=P;
 const X=AstraAusdruck;
 const defaults={role:'erzaehler',accent:'us',power:'normal'};
 function singer(s){
  const v=s.singer===undefined?defaults:s.singer;
  need(typeof v?.role==='string'&&A.ORDER.includes(v.role)&&Object.hasOwn(A.PRESETS,v.role),
   'Unbekannte Gesangsrolle. Bitte registrierte Stimme wählen.');
  need(['us','uk'].includes(v.accent),'US oder UK wählen.');
  need(['soft','normal','strong'].includes(v.power),'Stimmstärke prüfen.');
  return v;
 }
 function cast(){
  return A.ORDER.map(role=>{
   const {name,pitch}=A.PRESETS[role];
   const center=Math.round(69+12*Math.log2(pitch/440))+7;
   return {role,name,low:Math.max(36,center-8),high:Math.min(76,center+8)};
  });
 }
 function setup({role,accent,power}){

  const V=C.voiceOf(role),S={...A.STYLES.normal},r=C.rng(37);
  C.character(V);
  S.vol=({soft:.62,normal:S.vol,strong:1.35})[power];
  Object.assign(V,{accent,context:true,creak:0,shake:0});
  return {V,S,r};
 }
 function divide(word,count){
  const cuts=[...word.matchAll(/[aeiouy]+/gi)].slice(1).map(m=>m.index-1);
  let from=0;
  return Array.from({length:count},(_,i)=>{
   const end=i===count-1?word.length:Math.min(word.length-count+i+1,
    Math.max(from+1,cuts[i]??Math.round(word.length*(i+1)/count)));
   const part=word.slice(from,end);from=end;return part;
  });
 }
 function analyse(l,v){
  const {V,S,r}=setup(v);
  const plan=t=>C.plan(t.replace(/’/g,"'").replace(/\band\b/gi,'*$&*'),V,S,r,'normal');
  let pl=plan(l.text);
  const words=pl.words.map(w=>w.w.txt),auto=pl.words.map(w=>divide(w.w.txt,w.sy.length));
  need(words.length,'Englischen Liedtext eingeben.');
  const pieces=l.split.trim()?l.split.trim().split(/\s+/).map(w=>w.split('-')):auto;
  need(pieces.length===words.length&&pieces.every((a,i)=>a.every(Boolean)&&a.join('').toLowerCase()===words[i].toLowerCase()),
   'Wörter beibehalten, Silben mit Bindestrichen trennen. Vorschlag: '+auto.map(a=>a.join('-')).join(' '));
  // Keep the lexical pronunciation for regular boundaries and contractions.
  // Extra nuclei requested explicitly are pronounced as individual fragments.
  if(pieces.some((a,i)=>a.length>auto[i].length)){
   pl=plan(pieces.map((a,i)=>a.length>auto[i].length?a.join(' '):words[i]).join(' '));
  }
  const groups=[];
  let wi=0;
  pieces.forEach((a,i)=>{
   const separate=a.length>auto[i].length;
   const ws=pl.words.slice(wi,wi+(separate?a.length:1));wi+=ws.length;
   const units=ws.flatMap(w=>w.sy.map((sy,si)=>({w,sy,parts:pl.segs.filter(s=>s.w===w.w&&s.si===si)})));
   need(units.length>=a.length,'Silbentrennung bei '+words[i]+' prüfen.');
   a.forEach((txt,j)=>{
    const u=units.slice(Math.floor(j*units.length/a.length),Math.floor((j+1)*units.length/a.length));
    const parts=u.flatMap(x=>x.parts);
    need(parts.some(s=>s.vow),'Vokal fehlt bei '+txt+'.');
    groups.push({txt,parts,units:u,word:i});
   });
  });
  need(wi===pl.words.length,'Wortgrenzen prüfen.');
  return {pl,V,S,r,groups,split:pieces.map(a=>a.join('-')).join(' ')};
 }
 function prepare(s,fit=false){
  P.validate(s);
  const v=singer(s),prev=A.accent;
  A.setAccent(v.accent);
  try{
  const plans=s.lines.map((l,i)=>at(i,()=>{
   const p=analyse(l,v),count=p.groups.length;
   if(fit)P.fit(l,count);
   const found=l.events.filter(attack).length;
   need(count===found,count+' Silben brauchen '+count+' Notenanfänge. Gefunden wurden '+found+'.');
   return p;
  }));
  if(fit)P.validate(s);
  return plans;
  }finally{A.setAccent(prev);}
 }
 function phrase(s,l,p,offset,f,more){
  const {pl,V,S,r,groups}=p,base=samples(offset,s.bpm);
  let tick=offset,index=-1;
  const rows=l.events.map((e,j)=>{
   const start=lead+samples(tick,s.bpm)-base;
   tick+=e.ticks;
   const end=lead+samples(tick,s.bpm)-base;
   if(attack(e))index++;
   const g=voiced(e)?groups[index]:null,m=e.midi+s.transpose;
   const row={start,end,t0:start/SR,t1:end/SR,cell:j,kind:e.kind,
    txt:g?g.txt:e.kind==='rest'?'Pause':'Atem',note:g?P.pitch(m):'',hz:g?440*2**((m-69)/12):0};
   if(g)(g.rows??=[]).push(row);
   return row;
  });
  const person=f?.person;
  if(person){
   // Move shared syllable boundaries, never the line end or a rest.
   for(const [j,q] of rows.entries())if(q.hz){
    const prev=rows[j-1];
    if(q.kind!=='tie'&&(!prev||prev.hz)){
     const max=Math.min(384,(q.end-q.start)*.08,prev?(prev.end-prev.start)*.08:384);
     q.start+=Math.round(max*(prev&&j!==person.first?person.rand()*2-1:person.rand()));
     q.t0=q.start/SR;
     if(prev){prev.end=q.start;prev.t1=q.t0;}
    }
    q.cents=(person.i-1.5)*1.6+person.rand()*2-1;
    q.phase=person.rand()*6.283;
    q.weight=.94+.12*person.rand();
   }
  }
  const segs=[],pause=pl.segs.at(-1),end=rows.at(-1).end;
  for(const row of rows){
   if(!row.hz){segs.push({...pause,t0:row.t0,t1:row.t1,d:row.t1-row.t0});continue;}
   if(row.kind==='tie')continue;
   const g=groups.shift(),last=g.rows.at(-1),vowel=g.parts.find(x=>x.vow);
   const vi=g.parts.indexOf(vowel);
   // Reserve at least half of each edge note for the vowel on short notes.
   const lengths=g.parts.map(x=>Math.round(SR*Math.min(.099,Math.max(.043,x.d*(person?.82+.12*person.rand():.88)))));
   const limit=(a,b,budget)=>{
    const sum=lengths.slice(a,b).reduce((x,y)=>x+y,0);
    if(sum>budget)for(let k=a;k<b;k++)lengths[k]=Math.floor(lengths[k]*budget/sum);
   };
   if(row===last){
    lengths[vi]=0;limit(0,lengths.length,(row.end-row.start)*.65);
   }else{
    limit(0,vi,(row.end-row.start)*.5);limit(vi+1,lengths.length,(last.end-last.start)*.5);
   }
   lengths[vi]=last.end-row.start-lengths.reduce((x,y,k)=>x+(k===vi?0:y),0);
   if(f){
    last.gap=X.release(f,last,rows[last.cell+1],lengths[vi],more);
    if(person&&last.gap){
     if(!rows[last.cell+1]&&(person.seed%4===0))last.gap=0;
     else last.gap=Math.round(last.gap*(.7+.3*person.rand()));
    }
    lengths[vi]-=last.gap;
   }
   let pos=row.start;
   g.parts.forEach((x,k)=>{
    const n=lengths[k];
    if(x.cl!=null)for(const key of ['cl','bd','vot'])x[key]*=n/(SR*x.d);
    x.d=n/SR;x.t0=pos/SR;pos+=n;x.t1=pos/SR;segs.push(x);
   });
   if(last.gap)segs.push({...pause,t0:pos/SR,t1:last.t1,d:last.gap/SR});
   for(const {sy,parts} of g.units){
    const v=parts.find(x=>x.vow)||parts[0];
    Object.assign(sy,{t0:parts[0].t0,t1:parts.at(-1).t1,v0:v.t0,v1:v.t1});
   }
   for(const q of g.rows){
    q.v0=Math.max(q.t0,vowel.t0);q.v1=Math.min(q.t1,vowel.t1);
   }
  }
  for(const w of pl.words){w.t0=w.sy[0].t0;w.t1=w.sy.at(-1).t1;}
  pl.dur=(end+tail)/SR;
  pl.segs=[...segs,{...pause,t0:end/SR,t1:pl.dur,d:tail/SR}];
  pl.tones.forEach((t,i)=>{
   const words=pl.words.filter(w=>w.phrase===i);
   t.t0=words[0].t0;t.t1=words.at(-1).t1;
  });
  const T=C.makeTracks(pl,V,S,r);
  if(f)X.shape(T,rows,segs,f,V);
  else {
  let j=0;
  for(let i=0;i<T.n;i++){
   const t=i*FR;
   while(j+1<rows.length&&t>=rows[j].t1+.042)j++;
   const a=rows[j],b=rows[j+1];
   let hz=a.hz||150;
   if(a.hz&&b?.hz&&t>a.t1-.042){
    const u=(t-a.t1+.042)/.084;
    hz*=(b.hz/hz)**(u*u*(3-2*u));
   }
   T.f0[i]=T.clockF0[i]=hz;
  }
  }
  const raw=C.synth(T,{...V,asp:1,air:V.air??.05,effort:S.vol},r,C.rng((person?.seed??37)^0x24ad));
  const data=raw.slice(0,end+tail);
  C.colour(data,V,S,'adaptive',1);
  C.master(data,{room:0,echo:0,vol:singer(s).power==='soft'?.56:1},'adaptive',1,data.length,false,null,V,0);
  C.tameEdges(data,pl.segs);
  const noise=C.rng(person?.seed??37);
  for(const q of rows)if(!q.hz){
   let low=0;
   for(let i=q.start;i<q.end;i++){
    const u=(i-q.start)/Math.min(q.end-q.start,.32*SR);
    low+=.35*(noise()*2-1-low);
    data[i]=q.kind==='breath'&&u<1?.04*low*Math.sin(Math.PI*u)**2:0;
   }
  }
  if(f)X.gaps(data,rows,noise);
  const mouth=[];
  for(let i=0;i<T.n&&i*FR<pl.dur;i+=20)
   mouth.push({t:i*FR,o:T.MO[i]*(T.AV[i]+T.AF[i]+T.AH[i]>.05?1:.3)});
  mouth.push({t:pl.dur,o:0});
  return {data,sr:SR,dur:pl.dur,lead,tail,rows,mouth};
 }
 function render(s,options){
  const f=options?{...X.defaults,...options}:null;
  const prev=A.accent;A.setAccent(singer(s).accent);
  try{
   const plans=prepare(s),rows=[],mouth=[];
   if(plans.length===1)return at(0,()=>phrase(s,s.lines[0],plans[0],0,f,false));
   let offset=0;
   const data=new Float32Array(lead+samples(s.lines.reduce((t,l)=>t+P.ticks(l),0),s.bpm)+tail);
   for(const [line,l] of s.lines.entries()){
    const a=at(line,()=>phrase(s,l,plans[line],offset,f,line+1<plans.length));
    const base=samples(offset,s.bpm),lo=line?lead:0,hi=a.data.length-(line===plans.length-1?0:tail);
    // Trim internal padding, with 4 ms fades at phrase joins.
    for(let i=0;i<128;i++){
     if(line)a.data[lo+i]*=i/128;
     if(line<plans.length-1)a.data[hi-1-i]*=i/128;
    }
    data.set(a.data.subarray(lo,hi),base+lo);
    for(const q of a.rows){
     q.line=line;q.start+=base;q.end+=base;
     for(const k of ['t0','t1','v0','v1'])if(k in q)q[k]+=base/SR;
     if(q.out){q.out.start+=base/SR;q.out.end+=base/SR;}
     rows.push(q);
    }
    for(const m of a.mouth)if(m.t>=lo/SR&&m.t<hi/SR)mouth.push({t:m.t+base/SR,o:m.o});
    offset+=P.ticks(l);
   }
   mouth.push({t:data.length/SR,o:0});
   return {data,sr:SR,dur:data.length/SR,lead,tail,rows,mouth};
  }finally{A.setAccent(prev);}
 }
 const sing=(text,notes,bpm)=>render(P.fromSketch({title:'G01',meter:4,bpm,lines:[[text,notes]]}));
 globalThis.AstraGesang={sing,render,prepare,singer,cast,analyse,phrase};
})(StimmeEN,Partitur);
