// KOPIE für den Barden (BD12), nicht hier ändern. Herkunft: Astra Stimmengenerator/gesang/ensemble.js, Commit 4a7e0110 (G06, Stand G09). Lizenz: LICENSES/ und THIRD_PARTY_NOTICES.md daneben.
// G06 · optional score v1 extension. Clock and chord boundaries follow G05.
'use strict';
(()=>{
 const P=Partitur, roles=['Vorsang','Antwort','Gruppe','Chor'], modes=['Melodie','Oberstimme','Unterstimme'];
 function validate(s,cast){
  if(s.ensemble===undefined)return;
  P.need(Array.isArray(s.ensemble)&&s.ensemble.length>=1&&s.ensemble.length<=4,'Eine bis vier Stimmen wählen.');
  for(const p of s.ensemble){
   P.need(typeof p?.name==='string'&&p.name.trim()&&p.name.length<=48&&typeof p.enslaved==='boolean'&&
    cast.some(v=>v.role===p.voice)&&roles.includes(p.role)&&modes.includes(p.mode)&&
    [-2,-1,0,1,2].includes(p.octave)&&Number.isInteger(p.bar)&&p.bar>=1&&p.bar<=1024&&
    typeof p.mask==='string'&&/^[01]{1,16}$/.test(p.mask)&&p.mask.length===s.lines.length,
    'Besetzung prüfen. Name, Stimme, Rolle, Lage, Takt und Zeilenauswahl erforderlich.');
  }
 }
 function preset(s,n,cast){
  const defaults=['erzaehler','rekrutin','schmied','medica'];
  const plan=Array.isArray(s.parts)?s.parts:[];
  return Array.from({length:n||Math.min(4,plan.length||1)},(_,i)=>{
   const a=Array.isArray(plan[i])?plan[i]:[];
   const voice=cast.some(v=>v.role===a[0])?a[0]:defaults[i];
   const name=typeof a[1]==='string'&&a[1].trim()?a[1].slice(0,48):cast.find(v=>v.role===voice).name;
   const mask=s.lines.map((_,j)=>!n&&a[3]?.[j]==='0'?'0':'1').join('');
   return {name,voice,enslaved:false,role:!i?'Vorsang':!n&&s.id==='gate'?'Antwort':n===2?'Gruppe':'Chor',
    mask,bar:1,mode:'Melodie',octave:a[2]===12||(!a.length&&i%2)?1:0};
  });
 }
 // Prefer nearby chord tones. In a passing dissonance use a consonant
 // interval with the melody instead of forcing a second or a tritone.
 function harmony(m,tones,dir,v,last){
  let best,cost=Infinity;
  for(const d of [3,4,7,8,9,12]){
   const x=m+dir*d;
   if(x<36||x>76)continue;
   const penalty=(tones.includes(x%12)?0:40)+Math.max(v.low-x,0,x-v.high)*3+
    (last==null?0:Math.abs(last-x))+.4*d+(d===12?6:0);
   if(penalty<cost){best=x;cost=penalty;}
  }
  return best??m;
 }
 function timeline(s,only){
  let tick=0;
  const lines=s.lines.map((l,line)=>{
   const start=tick,span=P.ticks(l),names=String(l.chords??'').trim().split(/\s+/);
   const root=(l.events.find(P.voiced)?.midi??50)+s.transpose;
   const chords=names.map(n=>(n?AstraBand.chord(n,s.transpose):[root,root+7]).map(x=>x%12));
   const events=l.events.map(e=>{
    const at=tick;tick+=e.ticks;
    return {at,tones:chords[Math.floor((at-start)*names.length/span)]};
   });
   return {line,start,events,span};
  });
  return only==null?lines:[lines[only]];
 }
 function arrange(s,clock,p,v){
  const entry=(p.bar-1)*s.meter*1920/s.unit;
  const dir=modes.indexOf(p.mode)===1?1:-1;
  return clock.map(({line,start,events,span})=>{
   const l=s.lines[line];
   const first=p.mask[line]==='1'?l.events.findIndex((e,j)=>P.attack(e)&&events[j].at>=entry):-1;
   let last;
   const notes=l.events.map((e,j)=>{
    if(!P.voiced(e)||first<0||j<first)return e;
    const m=e.midi+s.transpose+p.octave*12;
    P.need(m>=36&&m<=76,p.name+' · Oktave ändern. Melodie außerhalb C2–E5.');
    last=p.mode===modes[0]?m:harmony(m,events[j].tones,dir,v,last);
    return {...e,midi:last-s.transpose};
   });
   return {line,first,start,span,l:{...l,events:notes}};
  });
 }
 function render(s,expression,only,band,firstIndex=0,window){
  const G=AstraGesang,cast=G.cast(),base=G.singer(s);
  validate(s,cast);
  const fragment=only==null?s:{...s,lines:[s.lines[only]]};
  const backing=AstraBand.plan(fragment),clock=timeline(s,only),origin=clock[0].start;
  const prev=StimmeEN.accent,tracks=[],singers=[];
  StimmeEN.setAccent(base.accent);
  try{
   for(const [index,p] of s.ensemble.entries()){
    const i=index+firstIndex;
    const rows=[],mouth=[];
    const silent=window&&(index>=window.limit||!window.active.includes(index));
    const data=silent?null:new Float32Array(window ? window.end-window.start : backing.length);
    const voice=cast.find(v=>v.role===p.voice),singer={...base,role:p.voice};
    const part=silent?[]:arrange(s,window?[clock[window.line]]:clock,p,voice),score={...s,singer};
    for(const {line,first,start,l,span} of part){
     if(first<0||window&&(window.line!==line||index>=window.limit))continue;
     const offset=start-origin,baseSample=P.samples(offset,s.bpm);
     const seed=101+137*i+31*line+19*cast.indexOf(voice);
     const person={seed,i,first,rand:StimmeEN.core.rng(seed)};
     const plan=G.analyse(l,singer);
     P.need(plan.groups.length===l.events.filter(P.attack).length,'Silbenzahl prüfen.');
     const a=G.phrase(score,l,plan,offset,{...AstraAusdruck.defaults,...expression,person},line+1<s.lines.length);
     const lo=a.rows[first].start,hi=1920+P.samples(offset+span,s.bpm)-baseSample;
     for(let k=0;k<192;k++){
      a.data[lo+k]*=k/192;
      a.data[hi-1-k]*=k/192;
     }
     data.set(a.data.subarray(lo,hi),baseSample+lo-(window?.start||0));
     for(const q of a.rows.slice(first)){
      q.line=only==null?line:0;q.start+=baseSample;q.end+=baseSample;
      for(const key of ['t0','t1','v0','v1'])if(key in q)q[key]+=baseSample/32000;
      if(q.out){q.out.start+=baseSample/32000;q.out.end+=baseSample/32000;}
      rows.push(q);
     }
     for(const m of a.mouth)if(m.t>=lo/32000&&m.t<hi/32000)
      mouth.push({t:m.t+baseSample/32000,o:m.o});
     mouth.push({t:(hi+baseSample)/32000,o:0});
    }
    if(!window||window.end===backing.length)mouth.push({t:(window?.end||data.length)/32000,o:0});
    const outside=rows.filter(q=>{
     const midi=Math.round(69+12*Math.log2(q.hz/440));
     return q.hz&&(midi<voice.low||midi>voice.high);
    }).length;
    singers.push({rows,mouth,outside});tracks.push(data);
   }
  }finally{StimmeEN.setAccent(prev);}
  if(band)for(let i=0;i<3;i++)tracks.push(AstraBand.render(backing,i));
  const rows=singers.flatMap(x=>x.rows).sort((a,b)=>a.start-b.start);
  return {data:tracks.shift(),stems:tracks,singers,rows};
 }
 globalThis.AstraEnsemble={roles,modes,validate,preset,arrange,timeline,render};
})();
