// WAS DIE DATEI TUT: Marktkern von Arena Theory 3.0 (Schritt N15a). Eigener Hintergrundkern, der die Märkte aller Orte reihum Tag für Tag rechnet (markt.js)
// und beim Antippen eines Orts dessen Markt meldet. Bekommt von der Karte (weltkarte.js) die Erde (eigene Kopie wie der Ortskern) und den Spieltag; ohne zweiten
// Hintergrundkern lädt der Bildkern diese Datei eingebettet und rechnet in seinen Pausen (Regel 13). Nachrichten: welt {gen, seed, buf}, spieltag {tag},
// frage {id, k} → markt {id, k, tag, gruppen, waren}. Arbeit in Zeitanteilen von SCH ms: je Ort einmal die Ströme (Ortsbilanz, Landwirtschaft, Platz wie im
// Bildkern, rund 0,4 ms), danach je Spieltag und Ort rund 0,3 µs. Einwohner zur Spielzeit wie im Bildkern (ortswachstum.js mit dem Platz aus aussenposten.js).
// Kein Spielzufall, nichts gespeichert: gleicher Seed + gleicher Spieltag = gleicher Markt auf jedem Gerät; nach dem Laden wird reihum aufgeholt.
// Notausschalter ?n15a=0 (Karte startet ihn nicht, keine Marktzeile); ?n7c2=0 rechnet ohne Wachstum (Faktor 1).
(function(){
'use strict';
var Q=self.location.search, eingebettet=!!self.AT3_MARKTKERN_EINGEBETTET;
var DATEIEN=[['weltgen.js','AT3WG'],['ortsnamen.js','AT3ORTSNAMEN'],['orte.js','AT3ORTE'],['aussenposten.js','AT3POSTEN'],['landwirtschaft.js','AT3LANDW'],
 ['ortswachstum.js','AT3WACHSTUM'],['markt.js','AT3MARKT']];
importScripts.apply(self,DATEIEN.filter(function(d){return !self[d[1]]}).map(function(d){return d[0]+Q}));
var G=self.AT3WG, ON=self.AT3ORTSNAMEN, O=self.AT3ORTE, AP=self.AT3POSTEN, LW=self.AT3LANDW, WA=self.AT3WACHSTUM, MK=self.AT3MARKT;
var N7C2=!/[?&]n7c2=0/.test(Q)&&!!WA&&!WA.AUS, SCH=eingebettet?2:4;   // eingebettet im Bildkern kürzere Anteile
var A=null, seed=0, gen=-1, MD=null, PD=null, laden=null, M=null, OO=null, n=0, ZIEL=0, cur=0, timer=0, fragen=[], ST={orte:0,flussMs:0,maxOrtMs:0,tagMs:0,maxSchMs:0,runden:0};
function json(f){return fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function daten(){if(laden)return laden;
 laden=Promise.all(['gebaeude','rezepte','kulturen','landwirtschaft','waren','stufen','markt'].map(json)).then(function(r){
  PD=O.daten(r[0],r[1],r[2]);MD=MK.daten(r[6],r[4],LW.daten(r[3],r[0],r[4],r[1]),r[1],r[5]);return MD},function(e){laden=null;throw e});return laden}
function antwort(m){if(eingebettet){if(self.AT3_MARKTKERN_ANTWORT)self.AT3_MARKTKERN_ANTWORT(m)}else self.postMessage(m)}
// Ort vorbereiten: Ströme aus der Grundbilanz, Ortsdaten fürs Wachstum (Platz wie bildkern.js gpl)
function bereit(k){if(M.hat[k])return;var r=O.roh(seed,A,k,ON),b=O.bilanz(seed,r,PD);MK.setze(MD,M,k,MK.fluss(MD,LW,b));
 if(!N7C2){OO[k]=null;return}
 var gP;try{var z=A.orte[k]&0xffffff,P0=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),F2=AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,O):null;
  gP=WA.platz(AP,r.g,AP.posten(seed,b,AP.umgebung(seed,A,k),PD,P0,F2),P0,F2)}catch(x){gP=r.g}
 OO[k]=WA.ort(O,seed,A,k,gP)}
function faktor(k,ep){var o=OO[k];if(!o||!(ep>0))return 1;return WA.stand(seed,o,ep).einw/o.einw0}
function vor(k){bereit(k);MK.bis(MD,M,k,ZIEL,faktor,WA?WA.EPOCHE:10)}
// Reihum: jeder Ort bis zum heutigen Spieltag, in Zeitanteilen; Fragen gehen vor
function weiter(){if(timer||!M)return;timer=setTimeout(lauf,0)}
function lauf(){timer=0;if(!M)return;var t0=performance.now(),g=gen;
 while(fragen.length){var f=fragen.shift();if(f.k>=0&&f.k<n){vor(f.k);var I=MK.info(MD,M,f.k),r=O.roh(seed,A,f.k,ON),fl=MK.fluss(MD,LW,O.bilanz(seed,r,PD));
   I.art='markt';I.id=f.id;I.gen=g;I.waren=MK.details(MD,M,f.k,fl).slice(0,12);I.stufe=fl.stufe;antwort(I)}else antwort({art:'markt',id:f.id,gen:g,fehler:'k'})}
 while(cur<n&&performance.now()-t0<SCH){var neu=!M.hat[cur],t1=neu?performance.now():0;vor(cur);if(neu){var dt=performance.now()-t1;ST.orte++;ST.flussMs+=dt;if(dt>ST.maxOrtMs)ST.maxOrtMs=dt}cur++}
 var d=performance.now()-t0;ST.tagMs+=d;if(d>ST.maxSchMs)ST.maxSchMs=d;
 if(cur<n||fragen.length)weiter();else ST.runden++}
function nachricht(d){
 if(d.art==='welt'){if(d.gen===gen&&A&&(d.seed>>>0)===seed)return;gen=d.gen;seed=d.seed>>>0;A=d.ans||G.ansicht(d.buf.buffer);M=null;cur=0;
  daten().then(function(){if(!A)return;n=Math.min(A.orte.length,A.kopf?A.kopf[0]:A.orte.length);M=MK.neu(MD,n);OO=new Array(n);cur=0;weiter()},function(){})}
 else if(d.art==='spieltag'){var t=Math.max(0,d.tag|0);if(t!==ZIEL){if(t<ZIEL&&M)M.hat.fill(0);ZIEL=t;cur=0;weiter()}}   // zurück in der Zeit (Probe, älterer Stand): von Tag 0 neu
 else if(d.art==='frage'){fragen.push({id:d.id,k:d.k|0});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}
 else if(d.art==='stand')antwort({art:'marktStand',id:d.id,tag:ZIEL,n:n,fertig:cur>=n,st:ST})}
self.AT3MARKTKERN={nachricht:nachricht};
if(!eingebettet)self.onmessage=function(e){nachricht(e.data)};
})();
