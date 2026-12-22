// WAS DIE DATEI TUT: Englische Stimme in Arena Theory 3.0 (Schritt V1, window.AT3STIMME). Kleiner Anschluss an den vorhandenen Sprachgenerator:
// startet ../sprech-worker-en.js (lädt ../stimme-en-lex.js + ../stimme-en.js) erst beim ersten Satz, schickt den Text hin und spielt das fertige Tonstück ab.
// Wird selbst erst beim Einschalten der Stimme geladen (spiel.js), die Startlast des Spiels bleibt gleich. stimme-en.js wird nie auf dem Hauptkern geladen.
// Kerne: Rechnen komplett im Hintergrundkern, Hauptkern nur Abspielen (Regel 13). Ohne Worker bleibt die Stimme stumm, statt den Hauptkern zu belasten.
// Zufall: der Seed kommt aus Text und Stimme (gleicher Satz = gleicher Ton), kein Spielzufall, kein Math.random.
// Voice Lab: Stimmen, Aussprache-Wörterbuch und Akzent werden aus dessen Speicher nur GELESEN (mg-voice-en-*), nie geschrieben. Standardakzent: amerikanisch.
// Zwischenspeicher: höchstens 12 Sätze und 6 MB Ton, ältester fliegt zuerst raus.
// GS3b (07.12.2026): lage() sagt, welcher Satz gerade läuft, an welcher Stelle (s) und wie weit der Mund offen ist (aus dem Mundverlauf mouth der Engine, 20 ms je Wert).
// Nur Lesen, für die sprechende Nahaufnahme auf den Antipp-Karten (gerede.js); keine Wirkung auf Ton oder Rechnung.
// Erzähler „Henker“ (Thomas, 22.12.2026, Astra 3.0): Werte HENKER und HENKER_OPT, dazu die Sprechfassung BETONT (*Wort* = betont; der Untertitel bleibt ohne Sternchen).
// LAUT hebt nur den Erzähler auf feste Lautheit, damit er in Filmen über Lied und Lärm verständlich bleibt. Neue Filmsätze: hier Betonungen nachtragen; fehlt einer, betont Astra selbst.
(function(){
'use strict';
var V='e9214fd1', ERZAEHLER='erzaehler';
var HENKER={name:'Narrator',role:'erzaehler',pitch:74,range:10.5,speed:.82,size:1.18,oq:.46,tilt:.7,breath:.1,rough:.2,creak:.55,shake:0,room:.26,growl:.22,presence:.85,comp:1,lively:1.3,slur:.03,fx:[1,.98,1]},
 HENKER_OPT={source:'strong',tone:'cinematic',room:.13,emotion:'threatening',intensity:45}, LAUT=-12;
var BETONT={
 'Twelve men went in. It was meant to be a short afternoon.':'*Twelve* men went in. It was meant to be a *short* afternoon.',
 'This is Mutter. Twelve hundred kilos. The arrows only hurt her feelings.':'This is *Mutter*. *Twelve* hundred kilos. The arrows only hurt her *feelings*.',
 'Number nine wore a very good helmet.':'Number *nine* wore a *very* good helmet.',
 'Number ten played dead. Mutter helped.':'Number *ten* played *dead*. Mutter *helped*.',
 'Mutter collected faces.':'Mutter collected *faces*.',
 'This is Grom. Back then he still had two eyes.':'This is *Grom*. Back then he still had *two* eyes.',
 'Mutter took Grom.':'*Mutter* took *Grom*.',
 'Grom took Mutter.':'*Grom* took *Mutter*.',
 'The Medicus offered him an eyepatch. Grom wanted iron.':'The Medicus offered him an *eyepatch*. Grom wanted *iron*.',
 'And for the teeth, gold. Just to impress the ladies.':'And for the *teeth*, *gold*. Just to impress the *ladies*.',
 'And so they called him Grom Ironeye.':'And so they called him *Grom* *Ironeye*.',
 'Long before you owned a ludus, the arena owned you.':'Long before *you* owned a ludus, the arena owned *you*.',
 'You were eighteen. They sold you for forty silver. The donkey cost more.':'You were *eighteen*. They sold you for *forty* silver. The *donkey* cost more.',
 'Your first fight lasted nine seconds.':'Your first fight lasted *nine* seconds.',
 'You kept getting up. It was not talent. It was a habit.':'You *kept* getting up. It was not *talent*. It was a *habit*.',
 'Then you lost less. Then you forgot how.':'Then you lost *less*. Then you forgot *how*.',
 'Your price went up. Your share did not.':'Your *price* went up. Your *share* did *not*.',
 'They ran out of men. So they tried animals.':'They ran *out* of men. So they tried *animals*.',
 'Somehow, you were always lucky.':'Somehow, *you* were *always* lucky.',
 'The man next to you was not.':'The man *next* to you was *not*.',
 'The fights got harder. Luck got tired.':'The fights got *harder*. Luck got *tired*.',
 'A hundred fights. A hundred times you walked out. Some of them on your own legs.':'A *hundred* fights. A hundred times you walked *out*. *Some* of them on your *own* legs.',
 'At last, your owner agreed to set you free. After one final fight.':'At *last*, your owner agreed to set you *free*. After one *final* fight.',
 'He arranged it himself. You were not supposed to win.':'He arranged it *himself*. You were *not* supposed to *win*.',
 'You did not win your freedom to become a better man.':'You did *not* win your freedom to become a *better* man.',
 'You won it to stand on the right side of the whip.':'You won it to stand on the *right* side of the *whip*.',
 'Buy gladiators. Send them into the arena. Collect the gold.':'*Buy* gladiators. *Send* them into the arena. *Collect* the *gold*.',
 'And if ten thousand poor bastards have to die for it … oh well.':'And if *ten* thousand poor bastards have to *die* for it … oh *well*.',
 'This time, you are the one selling the tickets.':'*This* time, *you* are the one selling the *tickets*.'},
TEMPO={   // schneller, damit der Satz mit seinem Untertitel endet
 "This is Mutter. Twelve hundred kilos. The arrows only hurt her feelings.":1.21,
 "Number nine wore a very good helmet.":1.12,
 "Number ten played dead. Mutter helped.":1.18,
 "The Medicus offered him an eyepatch. Grom wanted iron.":1.03,
 "And for the teeth, gold. Just to impress the ladies.":1.18,
 "You were eighteen. They sold you for forty silver. The donkey cost more.":1.18,
 "Your first fight lasted nine seconds.":1.03,
 "You kept getting up. It was not talent. It was a habit.":1.06,
 "Your price went up. Your share did not.":1.03,
 "They ran out of men. So they tried animals.":1.18,
 "The fights got harder. Luck got tired.":1.06,
 "At last, your owner agreed to set you free. After one final fight.":1.03,
 "He arranged it himself. You were not supposed to win.":1.06,
 "Buy gladiators. Send them into the arena. Collect the gold.":1.06,
 "This time, you are the one selling the tickets.":1.03};
var worker=null, tot=false, seq=0, wartet={}, ctx=null, quelle=null, an=false, wunsch=0;
var cache=[], CACHE_N=12, CACHE_B=6*1048576;
var Z={geladen:false, ladeMs:null, saetze:0, gesprochen:0, ausCache:0, rechenMs:null, dauerS:null, letzter:'', akzent:'us', fehler:null, spricht:false, hintergrund:true};
var hoerer=[], laeuft=null;      // GS3b: {R, t0 (Tonzeit des Starts), text}
function melde(){for(var i=0;i<hoerer.length;i++)try{hoerer[i](Z)}catch(e){}}

function lies(k){try{return localStorage.getItem(k)}catch(e){return null}}
function akzent(){var a=lies('mg-voice-en-accent');return a==='uk'?'uk':'us'}
function lexikon(){try{var o=JSON.parse(lies('mg-voice-en-lex-v1')||'null');return o&&typeof o==='object'&&Object.keys(o).length?o:null}catch(e){return null}}
// Stimme aus dem Voice Lab: nur wenn dort ein vollständiger Satz Werte liegt. Felder, die der Erzähler nicht hat, ausdrücklich leer setzen,
// sonst ergänzt die Engine sie aus der Ansager-Stimme (voiceOf mischt Objekte über „moderator“).
var KANN_FEHLEN=['style','presence','comp','air','fx','growl','nasal','wild','tvar','accent'];
function stimmeVon(key){try{var o=JSON.parse(lies('mg-voice-en-voices-v1')||'null'),u=o&&o[key];
  if(!u||typeof u!=='object')return key;var v={},k;
  for(k in u){var w=u[k];if(typeof w==='number'&&isFinite(w))v[k]=w;else if(k==='style'&&typeof w==='string')v[k]=w;else if(k==='accent'&&(w==='us'||w==='uk'))v[k]=w;
   else if(k==='fx'&&Array.isArray(w)&&w.length===3&&w.every(function(x){return typeof x==='number'&&isFinite(x)}))v[k]=w.slice()}
  if(!(v.pitch>0&&v.range>0&&v.speed>0&&v.size>0))return key;
  KANN_FEHLEN.forEach(function(f){if(!(f in v))v[f]=undefined});return v}catch(e){return key}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

function erzaehler(text){var v=Object.assign({},HENKER);if(TEMPO.hasOwnProperty(text))v.speed*=TEMPO[text];return v}
function starte(){if(worker||tot)return worker;
 if(typeof Worker==='undefined'){tot=true;Z.fehler='no background core';return null}
 try{worker=new Worker('../sprech-worker-en.js?v='+V);
  worker.onmessage=function(e){var d=e.data||{},w=wartet[d.id];if(!w)return;delete wartet[d.id];if(d.error)w.nein(new Error(d.error));else w.ja(d)};
  worker.onerror=function(e){tot=true;Z.fehler='voice worker: '+(e&&e.message||'failed');try{worker.terminate()}catch(x){}worker=null;
   for(var id in wartet){wartet[id].nein(new Error(Z.fehler));delete wartet[id]}melde()};
 }catch(e){tot=true;Z.fehler=String(e&&e.message||e);worker=null}
 return worker}

function ausCache(k){for(var i=0;i<cache.length;i++)if(cache[i].k===k){var c=cache.splice(i,1)[0];cache.push(c);return c}return null}
function inCache(k,R){cache.push({k:k,R:R});var b=0,i;for(i=0;i<cache.length;i++)b+=cache[i].R.data.byteLength;
 while(cache.length>1&&(cache.length>CACHE_N||b>CACHE_B)){b-=cache[0].R.data.byteLength;cache.shift()}}

// Rechnet einen Satz im Hintergrundkern. o.frisch = Zwischenspeicher umgehen (nur für Tests und Messung).
function rechne(text,o){o=o||{};var key=o.stimme||ERZAEHLER,ak=akzent(),voice=stimmeVon(key),lex=lexikon();
 var k=ak+'|'+key+'|'+(typeof voice==='string'?'':JSON.stringify(voice))+'|'+text,c=o.frisch?null:ausCache(k);Z.akzent=ak;
 if(c){Z.ausCache++;return Promise.resolve(c.R)}
 var W=starte();if(!W)return Promise.reject(new Error(Z.fehler||'voice unavailable'));
 var id=++seq,t0=performance.now(),henker=voice===ERZAEHLER;   // eine eigene Erzählerstimme aus dem Voice Lab geht vor
 return new Promise(function(ja,nein){wartet[id]={ja:ja,nein:nein};W.postMessage({id:id,text:henker&&BETONT.hasOwnProperty(text)?BETONT[text]:text,voice:henker?erzaehler(text):voice,seed:hash(key+'|'+text),opt:henker?HENKER_OPT:{},laut:key===ERZAEHLER?LAUT:undefined,lex:lex,accent:ak})})
 .then(function(d){var ms=performance.now()-t0,R={data:d.data,dur:d.dur,sr:d.sr,mouth:d.mouth};
  if(!Z.geladen){Z.geladen=true;Z.ladeMs=ms}else Z.rechenMs=ms;   // der erste Satz enthält das Laden der Stimme
  Z.saetze++;Z.dauerS=d.dur;if(!o.frisch)inCache(k,R);return R})}

function still(){laeuft=null;if(quelle){try{quelle.onended=null;quelle.stop()}catch(e){}try{quelle.disconnect()}catch(e){}quelle=null}if(Z.spricht){Z.spricht=false;melde()}}
function spiele(R,text){if(!ctx)return;still();var b=ctx.createBuffer(1,R.data.length,R.sr),s=ctx.createBufferSource();b.getChannelData(0).set(R.data);s.buffer=b;s.connect(ctx.destination);
 s.onended=function(){if(quelle===s){try{s.disconnect()}catch(e){}quelle=null;laeuft=null;Z.spricht=false;melde()}};quelle=s;laeuft={R:R,t0:ctx.currentTime+.02,text:text||''};s.start(laeuft.t0);Z.spricht=true;Z.gesprochen++;melde()}

// Spricht einen Satz. Der zuletzt gewünschte gewinnt: kommt ein neuer, bevor der alte fertig gerechnet ist, wird der alte nicht mehr abgespielt.
function sag(text,o){text=String(text||'').replace(/\s+/g,' ').trim();if(!an||!text)return Promise.resolve(false);var meiner=++wunsch;Z.letzter=text;
 return rechne(text,o).then(function(R){if(!an||meiner!==wunsch)return false;spiele(R,text);return true},function(e){Z.fehler=String(e&&e.message||e);melde();return false})}

// Einschalten: Tonausgang muss von spiel.js direkt im Antippen erzeugt und hier übergeben werden (Handy erlaubt Ton nur nach einem Tippen).
function ein(tonCtx){if(tonCtx)ctx=tonCtx;if(!ctx){Z.fehler='no audio output';return false}if(ctx.state==='suspended'&&ctx.resume)ctx.resume();an=true;Z.fehler=tot?Z.fehler:null;melde();return true}
function aus(){an=false;wunsch++;still();melde()}
// GS3b: laufender Satz {text, t, dauer, mund 0–1} oder null; vor dem Tonstart (20 ms) t = 0 und Mund zu
function mundBei(L,t){if(!L||!L.length)return 0;var a=0,b=L.length-1;if(t<=L[0].t)return L[0].o;if(t>=L[b].t)return L[b].o;while(b-a>1){var m=a+b>>1;if(L[m].t<=t)a=m;else b=m}
 var x=L[a],y=L[b],u=(t-x.t)/Math.max(1e-6,y.t-x.t);return x.o+(y.o-x.o)*u}
function lage(){var L=laeuft;if(!L||!ctx||!quelle)return null;var t=ctx.currentTime-L.t0;
 return{text:L.text,t:Math.max(0,t),dauer:L.R.dur,mund:t<0?0:Math.max(0,Math.min(1,mundBei(L.R.mouth,t)||0))}}
document.addEventListener('visibilitychange',function(){if(document.hidden)still()});

window.AT3STIMME={ein:ein,aus:aus,sag:sag,rechne:rechne,still:still,lage:lage,mundBei:mundBei,istAn:function(){return an},zustand:function(){return Z},
 beiAenderung:function(f){hoerer.push(f)},pruefsumme:function(R){var h=2166136261,d=new Uint8Array(R.data.buffer,R.data.byteOffset,R.data.byteLength);
  for(var i=0;i<d.length;i++){h^=d[i];h=Math.imul(h,16777619)}return(h>>>0)+':'+R.data.length}};
})();
