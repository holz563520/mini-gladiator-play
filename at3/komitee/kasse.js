// WAS DIE DATEI TUT: Silvius zeigt den Verlauf der Kasse als Zwischenstand ohne Wahl (AT3 Schritt KO10, KOMITEE_FAHRPLAN.md, „So meldet sich eine Phase an“). Phase FI, Redner Silvius, Weltkern, nichts zu sehen.
// Das kleinste ganze Beispiel für einen Anschluss: nur diese Datei, sprache/komitee-kasse-en.json und eine Zeile in komitee-liste.js. FI9 ersetzt es durch komitee/finanzen.js.
// Alle sieben Tage, sobald sieben volle Tage gezählt sind. Kein Ziel, kein Gold, keine Männer, kein eigenes Gedächtnis: Alles kommt aus AT3KOMITEE.tage (MEASURED). Kosten: ein Vergleich je Spieltag.
// Notausschalter ?fi=0 (oder ?ko=0): kein Thema mehr.
(function(root){
'use strict';
var KO=root.AT3KOMITEE;if(!KO)return;
var TAG=12000,ALLE=7,ZURUECK=30;      // Vorschläge (Regel 11): Abstand der Berichte in Tagen, Länge des Verlaufs
function heute(z){return Math.floor(z.tick/TAG)}

// Einmal je Spieltag: Gibt es heute etwas zu sagen? Ein Zwischenstand ohne Ziel trägt kein Feld ziel.
function themen(z){return heute(z)%ALLE===0&&KO.tage(z,'gold',ALLE).length>=ALLE?[{id:'kasse',art:'stand',rang:1,titel:'fi.kasse.titel'}]:[]}

// Erst beim Öffnen: Kurzfassung, zwei Tafeln, keine Wege. Jede Zahl ist gemessen, also Stempel w.
function vortrag(z){var G=KO.tage(z,'gold',ZURUECK),a=G[Math.max(0,G.length-ALLE)][1],b=G[G.length-1][1],hoch=Math.max.apply(null,G.map(function(p){return p[1]})),d=b-a;
 return{titel:'fi.kasse.titel',kurz:['fi.kasse.kurz.'+(d>0?'mehr':d<0?'weniger':'gleich'),{n:Math.abs(d)}],
  tafeln:[{d:{art:'verlauf',titel:'fi.kasse.t1',einheit:'gold',reihen:[{k:'fi.kasse.gold',p:G,ehr:'w'}]},satz:['fi.kasse.s1',{n:G.length}],zeig:0,rufe:[['synergus','fi.kasse.r1']]},
   {d:{art:'balken',titel:'fi.kasse.t2',einheit:'gold',werte:[{k:'fi.kasse.damals',n:a,ehr:'w'},{k:'fi.kasse.heute',n:b,ehr:'w'},{k:'fi.kasse.hoch',n:hoch,ehr:'w'}]},satz:['fi.kasse.s2',{}],zeig:1}],
  wege:[]}}

// Ohne Wahl gibt es nie ein Ziel: start, tag, stand und ende werden nie gerufen, müssen aber da sein.
function nein(){return{ok:0,grund:'no'}}
function leer(){return{teil:0,schritt:null,spieler:null,faeden:[],wirkung:[]}}
KO.melde({id:'FI',themen:themen,vortrag:vortrag,start:nein,tag:function(){},stand:leer,ende:function(){}});
})(typeof self!=='undefined'?self:globalThis);
