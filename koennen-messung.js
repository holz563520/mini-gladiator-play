'use strict';
// WAS DIE DATEI TUT: KÖNNENSSTUFEN-MESSUNG (koennen-messung.html, KS0 „Vorher messen“, 13.12.2026): feste Messreihe mit festem Kampfzufall,
// 10/20/50 je Seite, ganzes Feld (wie im Spiel und immer 60), nahe Ansicht, mit Nahaufnahmen. Misst Figurenzeit, Bildzeit, langsame Bilder,
// Tempo, Speicher, Ladezeit. Nur Messung: Benchmarkkampf (benchmark.js, isolierte Kopie, nichts gespeichert), Kampfregeln unverändert.
// Schnittstelle für Werkzeuge: window.KS0.run({quick}) liefert die Ergebnisse (tools/ks0-messen.cjs, tests/koennen-ks0-browser.cjs).
// KS13 (14.12.2026): Messreihe wählbar: bisher (KS0, ohne Könnensstufen), mit Könnensstufen, mit Könnensstufen und fertigen
// Bildfolgen (koennen-bildfolgen.js), oder Vergleich aller drei abwechselnd (gleiche Kämpfe). KS0.run({variant}) mit
// 'ks0'|'ks'|'sf'|'cmp' (ohne Angabe 'ks0', wie bisher); tools/ks13-messen.cjs.
// KS13b (14.12.2026): 'sf' = Stufen + ruhige Haltungen als Schleifen (Grundeinstellung von koennen-bildfolgen.js: Schleifen an,
// Schlag-Bildfolgen aus); Ergebnis nennt den Anteil der Figurenbilder aus Schleifen und den Speicher der Schleifenbilder.
(()=>{
const M=window.MG,S=M.s,IS=M.injuryShots,$=id=>document.getElementById(id);
const SPLIT0={stage:0,ground:0,stains:0,pools:0,actors:0,rest:0,frames:0};
/* Figuren-Zwischenspeicher fest auf der Grundstufe des Spiels (15-mal, Bitmap), damit vorher/nachher vergleichbar bleibt */
const RT={actor:null,none:false,arena:true,effects:true,uncapped:false,stage:'',liveFps:15,liveCopy:'bitmap',split:{...SPLIT0}};M.renderTest=RT;
const SIZES=[10,20,50],SEED=n=>7300+n;
const VARIANTS={ks0:'bisher (KS0)',ks:'mit Stufen',sf:'Stufen + Schleifen (KS13b/c)',spiel:'wie im Spiel (KS15)'};
function variant(v){const KS=M.skillMoves,SF=M.skillFrames;if(KS)KS.active=v==='spiel'?null:v!=='ks0';/* KS15: null = Regeln des Spiels (koennen-spiel.js: ab mehr als 60 Figuren aus) */if(SF){SF.on=v==='sf';SF.reset();SF.resetStats();}}
const VIEWS=[['feld','ganzes Feld, wie im Spiel',{zoom:1,fps:0,cu:'off'}],['feld60','ganzes Feld, immer 60',{zoom:1,fps:60,cu:'off'}],['nah','nah 2×, wie im Spiel',{zoom:2,fps:0,cu:'off'}],['nahauf','mit Nahaufnahmen',{zoom:1,fps:0,cu:'all'}]];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fmt=(v,d=1)=>(Number.isFinite(v)?v:0).toFixed(d).replace('.',',');
const pct=(arr,p)=>{if(!arr.length)return 0;const c=[...arr].sort((a,b)=>a-b);return c[Math.min(c.length-1,Math.floor(c.length*p))];};
const heap=()=>performance.memory?performance.memory.usedJSHeapSize/1048576:null;

// ---------------------------------------------------------------- Nahaufnahmen auf eigener Fläche wie im Könnensstufen-Editor
let shots=0;
if(IS?.config){IS.config.host=()=>$('cuCv');const on0=IS.config.onShot;IS.config.onShot=(on,o)=>{try{on0?.(on,o);}catch(e){}if(on)shots++;$('cuWrap').style.display=on?'':'none';};}

// ---------------------------------------------------------------- Kampfende: kein Finale, Kampf bleibt stehen
const realEnd=M.endBenchmark;let mine=false,ended=null;
M.endBenchmark=(w,r)=>{if(mine)return realEnd(w,r);if(ended==null)ended=S.battle?.time||0;return null;};
function stop(){if(S.battle?.benchmark){mine=true;try{realEnd(-1,'Messung');}catch(e){}mine=false;}}

// ---------------------------------------------------------------- Aufzeichnung je Bild (aus der Spielschleife)
let rec=null;
const base=M.benchmarkSample;
M.benchmarkSample=(wallMs,simMs,paintMs,painted,steps,dropped)=>{try{base?.(wallMs,simMs,paintMs,painted,steps,dropped);}catch(e){}
 const r=rec;if(!r)return;const b=S.battle;
 if(painted&&r.firstAt==null)r.firstAt=performance.now();
 if(!r.on)return;
 r.wall.push(wallMs);r.simAll+=simMs;
 if(painted){r.frames++;r.cost.push(simMs+paintMs);r.paint+=paintMs;r.sim+=simMs;}
 const a=RT.split.actors;if(painted)r.act.push(a-r.lastAct);r.lastAct=a;
 if(b){if(r.t0==null)r.t0=b.time;r.t1=b.time;}
 const h=heap();if(h!=null)r.heapMax=Math.max(r.heapMax,h);};

function lineup(){const b=S.battle;if(!b)return '';let h=0;for(const a of b.actors){const s=(a.g?.name||'')+'|'+(M.weapon?.(a)?.id||'')+'|'+Math.round(a.x)+','+Math.round(a.y);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;}return (h>>>0).toString(16);}

function setup(n,v){stop();ended=null;shots=0;$('cuWrap').style.display='none';
 IS?.setStage?.('standard');
 const err=M.startBenchmark({count:n,count0:n,count1:n,role0:'mixed',role1:'mixed',weapon0:'class',weapon1:'class',shield0:'auto',shield1:'auto',armor0:'auto',armor1:'auto',quality0:2,quality1:2,seed:SEED(n),league:0});
 if(err)throw Error(err);
 const b=S.battle;b.paused=false;M.benchmarkFinale=false;S.options.speed=1;S.options.closeups=v.cu;
 RT.uncapped=v.fps===60;if(M.fpsGovernor){M.fpsGovernor.fixed=v.fps;M.fpsGovernor.reset?.();}M.resetBenchmarkRender?.();
 const a=b.actors.find(x=>!x.g.dead&&x.team===0)||b.actors[0];M.focus?.(v.zoom>1?a?.id:null);M.setZoom?.(v.zoom);
 return lineup();}

async function measure(n,key,label,v,warm,secs,vr='ks0'){
 variant(vr);const t0=performance.now();rec={on:false,firstAt:null,wall:[],cost:[],act:[],frames:0,paint:0,sim:0,simAll:0,lastAct:RT.split.actors,t0:null,t1:null,heapMax:0};
 const sig=setup(n,v);const r=rec;
 for(let i=0;i<40&&r.firstAt==null;i++)await wait(50);
 const startMs=r.firstAt!=null?r.firstAt-t0:null;
 await wait(warm);
 r.lastAct=RT.split.actors;r.t0=null;const shots0=shots;r.on=true;const w0=performance.now();
 await wait(secs);
 r.on=false;const wallS=(performance.now()-w0)/1000;rec=null;const sf=vr==='sf'&&M.skillFrames?M.skillFrames.stats():null;
 const b=S.battle,alive=b?[0,1].map(t=>b.actors.filter(a=>a.team===t&&!a.g.dead).length):[0,0];
 const slow33=r.wall.filter(x=>x>33.4).length,slow50=r.wall.filter(x=>x>50).length,game=(r.t1??0)-(r.t0??0);
 return {n,key,label,sig,variant:vr,vlabel:VARIANTS[vr],sf,secs:wallS,fps:r.frames/wallS,cost:r.frames?r.cost.reduce((s,x)=>s+x,0)/r.frames:0,p95:pct(r.cost,.95),max:r.cost.length?Math.max(...r.cost):0,
  paint:r.frames?r.paint/r.frames:0,actors:r.act.length?r.act.reduce((s,x)=>s+x,0)/r.act.length:0,actP95:pct(r.act,.95),sim:r.frames?r.sim/r.frames:0,
  slow33:r.wall.length?slow33/r.wall.length:0,slow50:r.wall.length?slow50/r.wall.length:0,slow50n:slow50,ticks:r.wall.length,wallP95:pct(r.wall,.95),
  tempo:wallS?game/wallS:0,heapEnd:heap(),heapMax:r.heapMax||null,startMs,alive,shots:shots-shots0,ended,quality:M.renderMetrics?.()?.quality??1};}

function device(){return `${innerWidth}×${innerHeight} px, Pixeldichte ${devicePixelRatio||1}, ${navigator.hardwareConcurrency||'?'} Kerne, ${/Mobi|Android/i.test(navigator.userAgent)?'Handy':'PC'}`;}
function pageLoad(){const e=performance.getEntriesByType?.('navigation')?.[0];return {loadMs:e?.loadEventEnd||null,scriptsMs:window.KS0_T0!=null?KS0_READY-window.KS0_T0:null};}
const KS0_READY=performance.now();

const cls=(v,good,mid,inv)=>inv?(v<=good?'ok':v<=mid?'mid':'bad'):(v>=good?'ok':v>=mid?'mid':'bad');
function render(list){
 $('res').innerHTML='<tr><th class="l">je Seite</th><th class="l">Ansicht</th><th>Bilder/s</th><th>Bildzeit Ø · 95 % · max (ms)</th><th>Zeichnen (ms)</th><th>Figuren Ø · 95 % (ms)</th><th>Logik (ms)</th><th>langsam &gt;33 · &gt;50 ms</th><th>Tempo</th><th>Speicher Ende · max (MB)</th><th>Kampfstart (ms)</th></tr>'+
 list.map(r=>`<tr><td class="l">${r.n}</td><td class="l">${r.variant&&r.variant!=='ks0'||list.some(x=>x.variant!==list[0].variant)?r.vlabel+' · ':''}${r.label}${r.sf?` (aus Schleifen ${Math.round((r.sf.loops.share||0)*100)} % der Figurenbilder, ${fmt(r.sf.peakMb,0)} MB)`:''}${r.shots?` (${r.shots} Nahaufn.)`:''}${r.ended!=null?' · Kampf vorbei':''}</td><td class="${cls(r.fps,50,30)}">${fmt(r.fps,0)}</td><td class="${cls(r.cost,16.7,33,1)}">${fmt(r.cost)} · ${fmt(r.p95)} · ${fmt(r.max,0)}</td><td>${fmt(r.paint)}</td><td>${fmt(r.actors)} · ${fmt(r.actP95)}</td><td>${fmt(r.sim)}</td><td class="${cls(r.slow50*100,1,5,1)}">${fmt(r.slow33*100,0)} % · ${fmt(r.slow50*100,0)} %</td><td class="${cls(r.tempo*100,95,80)}">${fmt(r.tempo*100,0)} %</td><td>${r.heapEnd!=null?fmt(r.heapEnd,0)+' · '+fmt(r.heapMax,0):'–'}</td><td>${r.startMs!=null?fmt(r.startMs,0):'–'}</td></tr>`).join('');}
function text(res){const L=[res.variant&&res.variant!=='ks0'?'Arena Theory · Könnensstufen-Messung KS13b/c ('+(res.variant==='cmp'?'Vergleich bisher / Stufen / Schleifen':res.variant==='spiel15'?'KS15, Vergleich bisher / wie im Spiel':res.variant==='dauer'?'KS15, Dauerlauf':VARIANTS[res.variant])+')':'Arena Theory · Könnensstufen-Messung KS0 (vorher)','Gerät: '+res.device,`Seite geladen ${res.page.loadMs!=null?fmt(res.page.loadMs,0)+' ms':'–'}`,''];
 for(const r of res.runs)L.push(`${r.n} je Seite, ${r.variant!=='ks0'||res.runs.some(x=>x.variant!==r.variant)?r.vlabel+', ':''}${r.label}: ${fmt(r.fps,0)} Bilder/s, Bildzeit ${fmt(r.cost)} ms (95 % ${fmt(r.p95)}, max ${fmt(r.max,0)}), Zeichnen ${fmt(r.paint)}, Figuren ${fmt(r.actors)} (95 % ${fmt(r.actP95)}), Logik ${fmt(r.sim)}, langsam ${fmt(r.slow33*100,0)}/${fmt(r.slow50*100,0)} %, Tempo ${fmt(r.tempo*100,0)} %, Speicher ${r.heapEnd!=null?fmt(r.heapEnd,0)+'/'+fmt(r.heapMax,0)+' MB':'–'}, Kampfstart ${r.startMs!=null?fmt(r.startMs,0):'–'} ms${r.shots?', '+r.shots+' Nahaufnahmen':''}${r.ended!=null?', Kampf vorbei':''}${r.sf?`, Figurenbilder aus Schleifen ${Math.round((r.sf.loops.share||0)*100)} % von ${r.sf.loops.calls}, Wiederverwendung ${Math.round(r.sf.loops.hitRate*100)} % (aus Schleifen ${r.sf.loops.copies}, neu ${r.sf.loops.paints}, Nachbarbild ${r.sf.loops.near}, direkt ${r.sf.loops.direct}, Speicher ${fmt(r.sf.peakMb)} MB von ${r.sf.limitMb}, verdrängt ${r.sf.evicted})`:''}, Aufstellung ${r.sig}`);
 return L.join('\n');}

let busy=false,last=null;
// KS15 Dauerlauf: Kämpfe 10 und 20 je Seite im Wechsel wie im Spiel über längere Zeit (Wärme, Speicher): wird es mit der Zeit langsamer?
async function dauer(opt){const end=performance.now()+(opt.minutes||12)*60000,runs=[];let i=0;
 try{do{const n=i%2?20:10;i++;$('progress').textContent=`Dauerlauf, Kampf ${i}, noch ${Math.max(0,Math.ceil((end-performance.now())/60000))} Minuten …`;
   const r=await measure(n,'feld','Minute '+fmt((opt.minutes||12)-(end-performance.now())/60000,0),VIEWS[0][2],opt.quick?800:4000,opt.quick?1500:26000,'spiel');runs.push(r);render(runs);}while(performance.now()<end);
  last={device:device(),page:pageLoad(),runs,ua:navigator.userAgent,variant:'dauer'};$('progress').textContent='Fertig. Ergebnis kopieren und in den Chat einfügen.';$('copy').disabled=false;return last;
 }finally{stop();variant('ks0');busy=false;$('run').disabled=false;}}
async function run(opt={}){
 if(busy)throw Error('Messung läuft schon');busy=true;$('run').disabled=true;$('copy').disabled=true;
 const vr=opt.variant||'ks0';if(vr==='dauer')return await dauer(opt);const cmp=vr==='cmp'||vr==='spiel15',vars=vr==='cmp'?['ks0','ks','sf']:vr==='spiel15'?['ks0','spiel']:[vr];
 const sizes=opt.quick?[10]:opt.sizes||SIZES,views=opt.quick?VIEWS.filter(v=>v[0]==='feld'||v[0]==='nahauf'):opt.views?VIEWS.filter(v=>opt.views.includes(v[0])):cmp?VIEWS.filter(v=>v[0]==='feld'||v[0]==='nah'):VIEWS,runs=[];
 try{let i=0;const total=sizes.length*views.length*vars.length;
  for(const n of sizes)for(const [key,label,v] of views)for(const x of vars){i++;$('progress').textContent=`Messe ${n} je Seite, ${vars.length>1?VARIANTS[x]+', ':''}${label} … (${i}/${total})`;
   const warm=opt.quick?1500:n>=50?6000:4000,secs=opt.quick?2500:8000;
   runs.push(await measure(n,key,label,v,warm,secs,x));render(runs);}
  last={device:device(),page:pageLoad(),runs,ua:navigator.userAgent,variant:vr};
  $('progress').textContent='Fertig. Ergebnis kopieren und in den Chat einfügen.';$('copy').disabled=false;return last;
 }finally{stop();variant('ks0');busy=false;$('run').disabled=false;}}
$('run').onclick=()=>run({variant:$('variant')?.value||'ks0'}).catch(e=>{$('progress').textContent='Fehler: '+e.message;});
$('copy').onclick=async()=>{if(!last)return;const t=text(last);try{await navigator.clipboard.writeText(t);$('copy').textContent='Kopiert ✓';}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');$('copy').textContent='Kopiert ✓';}catch(_){}a.remove();}setTimeout(()=>$('copy').textContent='Ergebnis kopieren',2000);};
$('device').textContent='Gerät: '+device();
window.KS0={run,text:()=>last&&text(last),VIEWS,SIZES,VARIANTS,setup,stop,variant};
/* Ruhebild: kleiner Kampf, bis die Messung startet */
try{setup(5,{zoom:1,fps:0,cu:'off'});}catch(e){$('progress').textContent='Fehler: '+e.message;}
})();
