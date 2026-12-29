// WAS DIE DATEI TUT: PK7a (KOERPER_FAHRPLAN.md): der Kampfkern, der die Leute auf dem Spielfeld und im Ludus im neuen Körper mit rundem Kopf malt. Startet kampfkern.js unverändert (seine Prüfsumme bleibt, aufgezeichnete Kämpfe laufen weiter) und hüllt nur die Aufträge aus LEUTE ein.
// Der Kern rechnet auch echte Kämpfe („nur Ergebnis“). Darum ist alles nur geliehen, wie in natur/buehne.js: lade() merkt sich, was die Dateien aus dist/figur/ an self und MG ändern, und nimmt es sofort zurück; mit(f) setzt es nur für die Dauer eines Bildauftrags ein.
//   Ein Kampf sieht davon nie etwas (tests/pk7a.cjs gleich). Geladen wird erst beim ersten Bildauftrag.
// Nicht dabei: Geister, Gräber und Kerker (PK8b), Bogenturnier und Weltkarte (PK8c; eigene Gladiatoren in der neuen Nahansicht seit NK12c1, unten), Porträts und Menüs (PK8d), Körperansicht. Geht etwas schief, malt der Kern wie bisher (AT3FELDKERN.fehler).
importScripts('kampfkern.js'+self.location.search);
(function(G){'use strict';
var KK=G.AT3Kampfkern,v=(G.location.search.match(/[?&]v=([^&]*)/)||[])[1]||'';
var LEUTE=['ludusbild','uebungsbild','mannbild','lanista','haendler','malerbild','diebbild','verfolgerbild','nachtbild'];
var DATEIEN=['figur/ruestung','figur/teile','figur/zierrat','figur/arsenal','figur/besondere','figur/wunden','figur/maler','at3/kampflauf','at3/kampflauf/schwung'];
var L=null,tief=0,API=G.AT3FELDKERN={LEUTE:LEUTE,DATEIEN:DATEIEN,fehler:null,aus:false,stellen:function(){return L}};
function foto(){return[G,G.MG].map(function(o){var m=new Map();Object.getOwnPropertyNames(o).forEach(function(k){m.set(k,Object.getOwnPropertyDescriptor(o,k))});return[o,m]})}
function stelle(o,k,d){if(d)Object.defineProperty(o,k,d);else delete o[k]}
function gleich(a,b){return !!a&&!!b&&Object.is(a.value,b.value)&&a.get===b.get&&a.set===b.set}
function lade(){KK.leutebild({gs:[]})/* richtet den Kern ein (vorbereiten), das bleibt */;var vor=foto();L=[];
 try{DATEIEN.forEach(function(n){importScripts('../'+n+'.js?v='+v)});if(!G.MG.koerperNeu)throw Error('figur/maler.js fehlt');G.MG.koepfeRund=true;
  G.AT3LAUF.mantel=function(){return false};wehen(G.AT3LAUF.schwung)}
 finally{vor.forEach(function(p){var o=p[0],m=p[1],da=Object.getOwnPropertyNames(o);da.forEach(function(k){var d=Object.getOwnPropertyDescriptor(o,k),a=m.get(k);if(!gleich(a,d))L.push([o,k,a||null,d])})});
  L.forEach(function(x){stelle(x[0],x[1],x[2])})}}
// Umhang beim Gehen: Jedes Bild des Streifens steht für sich, das Tuch hinge darum in allen acht gleich steif. Hier läuft seine Uhr, bis die Welle dort ist, wo das Bild im Doppelschritt steht: eine Welle je Doppelschritt, das letzte Bild passt ans erste.
// Dieselbe Rechnung wie schwinge() in kampflauf/schwung.js (Tempo der Welle nach Gewicht und Tempo)
function wehen(S){if(!S||!S.tuch)return;var alt=S.tuch,P2=Math.PI*2;S.tuch=function(a,back,cx,cy,hub,kipp,lod,zeit,breit){if(a.state!=='move'||!(a.moveSpeed>1.5))return alt.apply(this,arguments);
 var s=G.MG.s,b=s.battle,v=a.moveSpeed/Math.max(.3,a.renderScale||1),w=Math.max(0,Math.min(1,((a.g.weight||80)-62)/46)),rate=1.3+(8.5-2.6*w)*Math.min(1.2,v/125),T=1+(((a.phase||0)%P2+P2)%P2)/rate,t;
 s.battle=null;try{alt(a,back,cx,cy,hub,kipp,lod,9,breit);alt(a,back,cx,cy,hub,kipp,lod,1,breit);for(t=1;T-t>1e-6;){t=Math.min(T,t+.095);alt(a,back,cx,cy,hub,kipp,lod,t,breit)}return alt(a,back,cx,cy,hub,kipp,lod,T,breit)}finally{s.battle=b}}}
API.mit=function(f){if(tief||API.aus)return f();if(!L)try{lade()}catch(e){API.fehler=String(e&&e.stack||e);API.aus=true;console.error('PK7a abgeschaltet:',e);return f()}
 tief=1;L.forEach(function(x){x[2]=Object.getOwnPropertyDescriptor(x[0],x[1])||null;stelle(x[0],x[1],x[3])});
 try{return f()}finally{L.forEach(function(x){x[3]=Object.getOwnPropertyDescriptor(x[0],x[1])||null;stelle(x[0],x[1],x[2])});tief=0}};
LEUTE.forEach(function(n){var f=KK[n];KK[n]=function(){var t=this,a=arguments;return API.mit(function(){return f.apply(t,a)})}});
// NK12c1: Blätter der eigenen Gladiatoren für die neue Nahansicht (kartenleute.js, erst beim ersten Auftrag geladen). Ein eigener Auftrag vor denen des Kampfkerns, damit kampfkern.js unverändert bleibt. wunsch {g, m, pose, mantel} → ein Stück (NK12c5: mantel 1–5 = unter Kapuze und Umhang)
var alt=G.onmessage;G.onmessage=function(e){var d=e.data;
 // TH6b: der Freiwillige der Halle der Toten, geteilt (opferbild.js). wunsch {g} → {bild, cw, ch, ax, ay, n}
 if(d&&d.art==='opferbild'){try{if(!G.AT3OPFERBILD)importScripts('opferbild.js?v='+v);var o=API.mit(function(){return G.AT3OPFERBILD(G.MG,d.wunsch.g)});if(API.aus)throw Error('neue Körper fehlen: '+API.fehler);
   // Sein Geist sieht aus wie die Geister der Halle: im neuen Körper erst, wenn auch sie umgestellt sind (PK8b: geisterbild in LEUTE)
   var gf=function(){return G.AT3OPFERBILD.geist(G.MG,d.wunsch.g)};o.geist=LEUTE.indexOf('geisterbild')<0?gf():API.mit(gf);G.postMessage({nr:d.nr,ergebnis:o},[o.bild,o.geist.bild])}
  catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)})}return}
 if(!d||d.art!=='kartenblatt')return alt.apply(this,arguments);
 try{var w=d.wunsch,t=G.performance.now();if(!G.AT3LEUTE){KK.kfiguren({gs:[],lasten:false})/* lädt at3-64.js */;importScripts('kartenleute.js?v='+v)}
  var s=G.MG.s,rng=s.rng,b;try{b=G.AT3LEUTE.stueck(G.MG,G.AT3_64,w.g,w.m,w.pose,w.mantel|0)}finally{s.rng=rng}if(API.aus)throw Error('neue Körper fehlen: '+API.fehler);
  b.ms=G.performance.now()-t;G.postMessage({nr:d.nr,ergebnis:b},[b.p64.buffer])}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)})}};
})(self);
