'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN IM SPIEL (koennen-spiel.js) · M.skillGame · Schritt KS15 aus KOENNEN_FAHRPLAN.md
// Schaltet die Könnensstufen (koennen-stufen.js und dist/koennen/*.js) im Arenakampf ein. Nur Grafik: Zeiten, Treffer, Schaden,
// Kampfregeln und Kampfzufall bleiben unverändert, gespeichert wird nur die Einstellung.
//
// An/aus: Einstellung „Kampfbewegungen nach Können“ (S.options.skillMoves, Standard an). Notausschalter (je genau der bisherige
// Zeichner): localStorage['mg-koennen']='off', Adresse ?koennen=0, in der Konsole MG.skillMovesOff=true. Wirft die Könnensstufen-
// Rechnung einen Fehler, schaltet sie sich für diese Sitzung selbst ab (M.skillGame.error), der Kampf läuft weiter.
//
// Große Kämpfe: ab mehr als P.max Figuren im Kampf aus (dieselbe Grenze wie einfache Figuren und Figuren-Zwischenspeicher in
// arena.js), wieder an bei höchstens P.back. Auch bei Darstellung „einfach“ aus. Dazu nach gemessener Bildzeit: sind mehr als P.busy
// Figuren im Kampf und hat der Bildtakt-Regler von arena.js (M.fpsGovernor) schon auf P.low Bilder/s oder weniger herunterschalten
// müssen, gehen die Stufen aus, bis er P.rest Sekunden (Kampfzeit) wieder darüber liegt. Gemessen (screenshots/ks15/kosten.txt):
// rund 1–4 ms je Bild, unabhängig von der Anzahl; kleine Kämpfe bleiben darum immer an.
//
// Umschalten mitten im Kampf ohne Sprung: je Kämpfer (a._ksOff) und nur zwischen zwei Bewegungen. An: der Kampfschritt blendet
// aus der bisherigen Haltung ein. Aus: er blendet zuerst aus (a._ksFade, kampfschritt.js), dann übernimmt der bisherige Zeichner.
//
// Merker der Könnensstufen (a._ks…) sind am Kämpfer nicht aufzählbar: Sie kommen nicht in den Spielstand (der laufende Kampf wird
// jede Sekunde gesichert) und stören keine Kopien. Zeitlupen-Wiederholung (kino-kamera.js): zeigt dieselbe Stufe und Ausführung
// wie der echte Schlag, danach geht es mit den echten Merkern weiter. Vorschau der Techniken: eigene Stufe, ohne Abweichen.
// Fertige Bildfolgen (koennen-bildfolgen.js) bleiben im Spiel aus (Befund KS13c: kein Gewinn).
// Editor und Messseite setzen M.skillMoves.active ausdrücklich (true/false), das hat Vorrang; null = wie im Spiel.
// =====================================================================================================
(()=>{
const M=window.MG,KS=M?.skillMoves;if(!KS||M.skillGame)return;
const S=M.s,P={max:60,back:56,busy:40,low:20,rest:10};
const NAMES=['_ks','_ksAbst','_ksAufstehen','_ksB','_ksBash','_ksE','_ksKick','_ksSchritt','_ksSh','_ksTritt','_ksOff','_ksFade','_ksClock','_ksDev'];
const G=M.skillGame={P,error:null,NAMES};
let hard=false;try{hard=localStorage.getItem('mg-koennen')==='off'||new URLSearchParams(location.search).get('koennen')==='0';}catch{}
const allowed=()=>!hard&&!M.skillMovesOff&&!G.error&&S.options?.skillMoves!==false;

// ---------------------------------------------------------------- Merker am Kämpfer (nicht aufzählbar)
const ready=new WeakSet();
function prepare(a){ready.add(a);for(const k of NAMES){const v=undefined;try{Object.defineProperty(a,k,{value:v,writable:true,enumerable:false,configurable:true});}catch{}}}

// ---------------------------------------------------------------- Zustand des Kampfs
let forced=null,battle=null,key=null,on=false,any=false,preview=false,size=0;
const now=()=>S.battle?.time??0;
// zwischen zwei Bewegungen? (dann fällt das Umschalten nicht auf)
function calm(a){return !(a.wind>0||a.swing>0||a.kickTimer>0||a.postKickPose>0||a.shieldBashTimer>0||a.dodgeTimer>0||a.jumpTimer>0||a.stagger>0||a.fallTimer>0&&!a.down||a.kneeTimer>0||a.riseHold>0||a.pierceContact||a.finisher||a.rearFinish||a.block||a.guardTime>0||M.blockContact?.planned?.(a)||a._ksE?.st||a._ksTritt?.st||a._ksBash?.live);}
// Nachlauf einer Bewegung (Abstechen, Tritt, Schildstoß, Ausweichen) läuft noch; sein Beginn steht erst nach dem nächsten Zeichnen
// fest, darum muss die Figur zweimal nacheinander ruhig sein
const tail=a=>{const t=now(),k=K=>K?.tEnd!=null&&t-K.tEnd>=0&&t-K.tEnd<.8;return k(a._ksE)||k(a._ksTritt)||k(a._ksBash)||!!a._ksAbst?.end&&k(a._ksAbst);};
const was=new WeakSet();
function settled(a){const c=calm(a)&&!tail(a),r=c&&was.has(a);if(c)was.add(a);else was.delete(a);return r;}
// liegt (noch nicht im Aufstehen): hier tragen die Stufen nichts bei, sofort umschalten
const lies=a=>!!a.g?.dead||!!a.down||a.fallTimer>0&&a.state!=='rising'&&a.fallTimer>=(a.riseDuration||1.25);
let slow=false,slowT=0;
function tight(b,n){const g=M.fpsGovernor,t=b.time;if(n<=P.busy||!g?.auto)return slow=false;if(g.fps<=P.low){slow=true;slowT=t;}else if(slow&&t-slowT>=P.rest)slow=false;return slow;}
function wanted(b){if(!allowed()||S.options?.figures==='simple')return false;const n=b.actors.length;if(tight(b,n))return false;return on||size===0?n<=(on||size===0?P.max:P.back):n<=P.back;}
function update(){const b=S.battle,fresh=b!==battle;
 if(fresh){battle=b;size=0;on=false;any=false;slow=false;replay.clear();}
 if(!b)return;
 const w=wanted(b);size=b.actors.length;
 if(fresh){on=any=w;for(const a of b.actors){if(!ready.has(a))prepare(a);a._ksOff=!w;}return;}
 on=w;if(!on&&!any)return;
 const SP=KS.step,t=now();let left=0;
 for(const a of b.actors){if(!ready.has(a)){prepare(a);a._ksOff=!on;}
  const gone=lies(a),still=(on?a._ksOff:!a._ksOff)&&!gone&&settled(a);
  if(on){if(a._ksFade!=null&&!a._ksOff)a._ksFade=null;// doch wieder an: Ausblenden zurücknehmen
   if(a._ksOff&&(gone||still)){const wp=M.weapon?.(a);if(wp&&SP)SP.sState(a,wp);/* noch aus: merkt „jetzt“, der Kampfschritt blendet ab hier ein */a._ksFade=null;a._ksOff=false;if(a._ks)a._ks.prev='';}}
  else if(!a._ksOff){if(gone){a._ksOff=true;a._ksFade=null;}else if(a._ksFade==null){if(still)a._ksFade=t;}else if(t-a._ksFade>=(SP?.P.fadeIn||.35)&&still){a._ksOff=true;a._ksFade=null;}}
  if(!a._ksOff)left++;}
 any=on||left>0;}

// ---------------------------------------------------------------- Wiederholung in Zeitlupe: derselbe Schlag, dieselbe Stufe
const replay=new Map(),log=new WeakMap(),OTHER=['_ksTritt','_ksBash','_ksE','_ksAufstehen','_ksAbst'];
const copy=v=>v&&typeof v==='object'?{...v}:v;
// Verlauf der letzten Schläge je Kämpfer (Kampfzeit des ersten Bilds, Wahl), geschrieben nach jeder gezeichneten Schlaghaltung
function note(a){const K=a._ks;if(!K?.cur||replay.size||M.kinoReplay?.active)return;let L=log.get(a);if(!L)log.set(a,L=[]);const l=L[L.length-1];if(l&&l.n===K.n&&l.b===battle)return;L.push({t:now(),n:K.n,C:{...K.cur},b:battle});if(L.length>8)L.shift();}
function replayStep(){const R=M.kinoReplay,ids=R?.active?R.ids:null;
 if(!ids){if(replay.size){for(const [a,m] of replay)for(const k of NAMES)if(k!=='_ksOff'&&k!=='_ksFade')a[k]=m[k];replay.clear();}return;}
 for(const a of S.battle?.actors||[]){if(!ids.has(a.id)||!ready.has(a))continue;
  if(!replay.has(a)){const m={};for(const k of NAMES)m[k]=copy(a[k]);replay.set(a,m);
   for(const k of OTHER)if(a[k]?.cur&&a[k].n>0)a[k]={...a[k],n:a[k].n-1};/* die Wahl hängt nur von Kämpfer und Nummer ab: gleiche Nummer = gleiches Bild */}
  const L=log.get(a),t=R.t;if(!L||t==null)continue;let e=null;for(const x of L)if(x.b===battle&&(!e||x.t<=t+.034))e=x;
  if(e)a._ks={prev:a.wind>0?'w':a.swing>0?'s':'',n:e.n,cur:e.C};}}

Object.defineProperty(KS,'active',{configurable:true,enumerable:true,get(){
 if(forced!=null)return forced;if(preview)return true;const b=S.battle;if(!b){if(battle)update();return false;}
 const r=!!M.kinoReplay?.active,o=allowed(),k=b.time+(r?'r'+M.kinoReplay.t:'')+(o?'o':'')+(S.options?.figures||'')+b.actors.length;
 if(k!==key||b!==battle){key=k;try{update();replayStep();}catch(e){trip(e);}}
 return any;},set(v){forced=v==null?null:!!v;}});

// ---------------------------------------------------------------- Fehler: abschalten statt den Kampf zu stören
function trip(e){if(forced!=null)throw e;if(!G.error){G.error=e;console.error('Könnensstufen abgeschaltet:',e);}any=false;on=false;if(battle)for(const a of battle.actors)a._ksOff=true;}
for(const k of ['pose','motion','evade','blockPose','shieldPose','shieldLook']){const f=KS[k];if(typeof f!=='function')continue;
 KS[k]=function(a,w,m){try{const r=f.apply(this,arguments);if(k==='pose'&&forced==null&&!preview)note(a);return r;}catch(e){trip(e);return k==='motion'?m:null;}};}

// ---------------------------------------------------------------- Vorschau der Techniken (techniques.js, M.renderTechnique)
// Die Vorschau baut die Figur in jedem Bild neu; die Merker werden hier von Bild zu Bild mitgegeben, die Uhr ist die der Vorschau.
{const draw=M.renderTechnique;let keep=null;
 if(typeof draw==='function')M.renderTechnique=function(canvas,a,dummy,...r){
  if(forced!=null||S.battle||!allowed()||!a?.g)return draw.call(this,canvas,a,dummy,...r);
  const t=a.animationClock??0;if(!keep||keep.g!==a.g||t<keep.t)keep={g:a.g,t,m:{}};keep.t=t;
  prepare(a);Object.assign(a,keep.m);a._ksClock=t;a._ksDev=false;if(dummy?.g)dummy._ksOff=true;
  preview=true;try{return draw.call(this,canvas,a,dummy,...r);}finally{preview=false;for(const k of NAMES)keep.m[k]=a[k];}};}

// ---------------------------------------------------------------- Einstellung (neben „Natürliche Kampfbewegungen“)
{const opts=M.injuryOptions;if(typeof opts==='function'&&!opts.__koennen){M.injuryOptions=(...x)=>opts(...x)+`<div class="list-row"><span>Kampfbewegungen nach Können<br><small>Anfänger kämpfen ungelenk, Meister ruhig und genau. Nur Darstellung, gleiche Regeln. Bei mehr als ${P.max} Kämpfern automatisch aus, auf langsamen Geräten schon bei mehr als ${P.busy}.</small></span><select class="select" id="skillMoves"><option value="on"${S.options?.skillMoves!==false?' selected':''}>An</option><option value="off"${S.options?.skillMoves===false?' selected':''}>Aus</option></select></div>`;M.injuryOptions.__koennen=true;}
 const change=M.schoolChange;M.schoolChange=ev=>{if(ev?.target?.id==='skillMoves'){(S.options??={}).skillMoves=ev.target.value!=='off';M.persist?.();return true;}return change?.(ev);};}

G.stats=()=>({allowed:allowed(),on,any,size,slow,off:battle?battle.actors.filter(a=>a._ksOff).length:0,fading:battle?battle.actors.filter(a=>a._ksFade!=null).length:0,error:G.error&&String(G.error)});
G.calm=calm;
})();
