// WAS DIE DATEI TUT: Englische Stimme in Arena Theory 3.0 (Schritt V1, window.AT3STIMME). Kleiner Anschluss an den vorhandenen Sprachgenerator:
// startet ../sprech-worker-en.js (lädt ../stimme-en-lex.js + ../stimme-en.js) erst beim ersten Satz, schickt den Text hin und spielt das fertige Tonstück ab.
// Wird selbst erst beim Einschalten der Stimme geladen (spiel.js), die Startlast des Spiels bleibt gleich. stimme-en.js wird nie auf dem Hauptkern geladen.
// Kerne: Rechnen komplett im Hintergrundkern, Hauptkern nur Abspielen (Regel 13). Ohne Worker bleibt die Stimme stumm, statt den Hauptkern zu belasten.
// Zufall: der Seed kommt aus Text und Stimme (gleicher Satz = gleicher Ton), kein Spielzufall, kein Math.random.
// Voice Lab: Stimmen, Aussprache-Wörterbuch und Akzent werden aus dessen Speicher nur GELESEN (mg-voice-en-*), nie geschrieben. Standardakzent: amerikanisch.
// Zwischenspeicher: höchstens 12 Sätze und 6 MB Ton, ältester fliegt zuerst raus.
// GS3b (07.12.2026): lage() sagt, welcher Satz gerade läuft, an welcher Stelle (s) und wie weit der Mund offen ist (aus dem Mundverlauf mouth der Engine, 20 ms je Wert).
// Nur Lesen, für die sprechende Nahaufnahme auf den Antipp-Karten (gerede.js); keine Wirkung auf Ton oder Rechnung.
// SPR6 (25.12.2026, SPRECHBLASEN_FAHRPLAN.md): lage() sagt dazu, wann jedes Wort beginnt (worte: Sekunden, je Wort zwischen Leerzeichen) und welche Stelle man gerade hört (hoer: abzüglich der
// Verzögerung von Lautsprecher oder Kopfhörer). kommt() = Satz, der noch gerechnet wird. gleich(a,b) vergleicht Sätze nur nach Buchstaben, zeichen(L,s) = so viele Zeichen von s sind schon zu hören.
// Die Zeiten kommen aus der Rechnung der Stimme selbst, der Ton bleibt gleich. Notausschalter ?spr6=0, ?spr=0: worte fehlt, jede Schrift läuft im eigenen Takt.
(function(){
'use strict';
var V='e1cd3eeb', ERZAEHLER='erzaehler';
var worker=null, tot=false, seq=0, wartet={}, ctx=null, quelle=null, an=false, wunsch=0;
var cache=[], CACHE_N=12, CACHE_B=6*1048576;
var Z={geladen:false, ladeMs:null, saetze:0, gesprochen:0, ausCache:0, rechenMs:null, dauerS:null, letzter:'', akzent:'us', fehler:null, spricht:false, hintergrund:true};
var OHNE6=/[?&]spr6?=0(?![0-9])/.test(location.search), offen='';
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
 var id=++seq,t0=performance.now();
 return new Promise(function(ja,nein){wartet[id]={ja:ja,nein:nein};W.postMessage({id:id,text:text,voice:voice,seed:hash(key+'|'+text),opt:{},lex:lex,accent:ak})})
 .then(function(d){var ms=performance.now()-t0,R={data:d.data,dur:d.dur,sr:d.sr,mouth:d.mouth,worte:d.worte};
  if(!Z.geladen){Z.geladen=true;Z.ladeMs=ms}else Z.rechenMs=ms;   // der erste Satz enthält das Laden der Stimme
  Z.saetze++;Z.dauerS=d.dur;if(!o.frisch)inCache(k,R);return R})}

function still(){laeuft=null;if(quelle){try{quelle.onended=null;quelle.stop()}catch(e){}try{quelle.disconnect()}catch(e){}quelle=null}if(Z.spricht){Z.spricht=false;melde()}}
function spiele(R,text){if(!ctx)return;still();var b=ctx.createBuffer(1,R.data.length,R.sr),s=ctx.createBufferSource();b.getChannelData(0).set(R.data);s.buffer=b;s.connect(ctx.destination);
 s.onended=function(){if(quelle===s){try{s.disconnect()}catch(e){}quelle=null;laeuft=null;Z.spricht=false;melde()}};quelle=s;laeuft={R:R,t0:ctx.currentTime+.02,text:text||''};s.start(laeuft.t0);Z.spricht=true;Z.gesprochen++;melde()}

// Spricht einen Satz. Der zuletzt gewünschte gewinnt: kommt ein neuer, bevor der alte fertig gerechnet ist, wird der alte nicht mehr abgespielt.
function sag(text,o){text=String(text||'').replace(/\s+/g,' ').trim();if(!an||!text)return Promise.resolve(false);var meiner=++wunsch;Z.letzter=offen=text;
 return rechne(text,o).then(function(R){if(!an||meiner!==wunsch)return false;offen='';spiele(R,text);return true},function(e){if(meiner===wunsch)offen='';Z.fehler=String(e&&e.message||e);melde();return false})}

// Einschalten: Tonausgang muss von spiel.js direkt im Antippen erzeugt und hier übergeben werden (Handy erlaubt Ton nur nach einem Tippen).
function ein(tonCtx){if(tonCtx)ctx=tonCtx;if(!ctx){Z.fehler='no audio output';return false}if(ctx.state==='suspended'&&ctx.resume)ctx.resume();an=true;Z.fehler=tot?Z.fehler:null;melde();return true}
function aus(){an=false;offen='';wunsch++;still();melde()}
// GS3b: laufender Satz {text, t, dauer, mund 0–1} oder null; vor dem Tonstart (20 ms) t = 0 und Mund zu
function mundBei(L,t){if(!L||!L.length)return 0;var a=0,b=L.length-1;if(t<=L[0].t)return L[0].o;if(t>=L[b].t)return L[b].o;while(b-a>1){var m=a+b>>1;if(L[m].t<=t)a=m;else b=m}
 var x=L[a],y=L[b],u=(t-x.t)/Math.max(1e-6,y.t-x.t);return x.o+(y.o-x.o)*u}
function lage(){var L=laeuft;if(!L||!ctx||!quelle)return null;var t=ctx.currentTime-L.t0;
 if(L.worte===undefined)L.worte=OHNE6||!L.R.worte?null:wortzeiten(L.text,L.R.worte,L.R.dur);
 return{text:L.text,t:Math.max(0,t),dauer:L.R.dur,worte:L.worte,hoer:t-verzug(),mund:t<0?0:Math.max(0,Math.min(1,mundBei(L.R.mouth,t)||0))}}
// ── SPR6: Wann beginnt welches Wort? ──
function blank(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').toLowerCase().replace(/[^a-z0-9&%]/g,'')}
function gleich(a,b){return a===b||blank(a)===blank(b)}
// W = [[Wort, Beginn]…] wie gesprochen. „250“ wird als drei Wörter gesprochen, „well-known“ als zwei, Gelächter als eines: Was sich nicht wörtlich findet, teilt sich die Zeit bis zum nächsten gefundenen Wort
function wortzeiten(text,W,dauer){var K=text.split(/\s+/).filter(Boolean),aus=[],j=0,off=[],i,k,m,s,n;W=W.map(function(w){return[blank(w[0]),w[1]]});
 function fuelle(bis){var a=j<W.length&&W[j][1]<bis?W[j][1]:aus.length?bis:0,q;for(q=0;q<off.length;q++)aus[off[q]]=a+(bis-a)*q/off.length;off=[]}
 for(i=0;i<K.length;i++){s=blank(K[i]);aus.push(null);if(!s)continue;n=-1;
  for(k=j;k<W.length&&k<j+18&&n<0;k++){var z='';for(m=k;m<W.length&&z.length<s.length;m++){z+=W[m][0];if(s.indexOf(z)!==0)break;if(z===s){n=k;break}}}
  if(n<0){off.push(i);continue}fuelle(W[n][1]);aus[i]=W[n][1];j=m+1}
 if(off.length)fuelle(Math.max(0,dauer-.12));
 for(i=0;i<aus.length;i++)if(aus[i]==null)aus[i]=i?aus[i-1]:0;      // Gedankenstrich allein: mit dem Wort davor
 return aus}
// Was gerade zu hören ist, liegt hinter der Tonuhr (Lautsprecher wenig, Bluetooth viel)
function verzug(){var v=null,o;try{o=ctx.getOutputTimestamp&&ctx.getOutputTimestamp();if(o&&o.performanceTime>0&&o.contextTime>0)v=ctx.currentTime-o.contextTime-(performance.now()-o.performanceTime)/1000}catch(e){}
 if(v==null||!(v>=-.05&&v<=.6))v=ctx.outputLatency||ctx.baseLatency||0;return Math.max(0,Math.min(.6,v))}
function zeichen(L,s){var re=/\S+/g,m,i=0,n=0;while((m=re.exec(s))&&i<L.worte.length&&L.worte[i]<=L.hoer){n=m.index+m[0].length;i++}return n}
document.addEventListener('visibilitychange',function(){if(document.hidden)still()});

window.AT3STIMME={ein:ein,aus:aus,sag:sag,rechne:rechne,still:still,lage:lage,kommt:function(){return OHNE6?'':offen},gleich:gleich,zeichen:zeichen,wortzeiten:wortzeiten,mundBei:mundBei,istAn:function(){return an},zustand:function(){return Z},
 beiAenderung:function(f){hoerer.push(f)},pruefsumme:function(R){var h=2166136261,d=new Uint8Array(R.data.buffer,R.data.byteOffset,R.data.byteLength);
  for(var i=0;i<d.length;i++){h^=d[i];h=Math.imul(h,16777619)}return(h>>>0)+':'+R.data.length}};
})();
