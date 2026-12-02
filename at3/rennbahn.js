// WAS DIE DATEI TUT: Rennbahn „Racetrack“ (N12k2, Fahrplan N12k): Stufen, Bild je Drehung und Bahngeometrie des Dog Track aus rennbahn-daten.js
// (erzeugt von tools/at3-rennbahn.py aus demselben Bauplan wie die 4 Ganzbilder). Teil a: Daten, Tor, Bilder, Stehplätze an der Bande, Spuren der Hunde.
// Bauen (b) und Rennen mit echten, gefangenen Hunden aus 1.0 (c, Regel 24) kommen dazu. Läuft überall (Hauptkern, Weltkern, Node), rechnet nur auf Abruf.
(function(G){
'use strict';
var D=(typeof module!=='undefined'&&module.exports)?require('./rennbahn-daten.js'):G.AT3RENNBAHNDATEN;
// Drehung wie gebaeuderegeln.js (Vierteldrehungen gegen den Uhrzeigersinn): Tor Süd, Ost, Nord, West
var BILD=['rennbahn-hund','rennbahn-hund-i','rennbahn-hund-hinten','rennbahn-hund-hinten-i'];
// Stufen aus gebaeude.json („groesse.stufen“); nur der Dog Track hat Bilder. Pferde- und Wagenrennen vorgemerkt, bis es Pferde als echte Tiere gibt.
var STUFEN=[{name:'Dog Track',w:12,h:36,tier:'hund',bilder:BILD},{name:'Horse Track',w:20,h:64,tier:'pferd',bilder:null,vorgemerkt:true},{name:'Great Circus',w:28,h:96,tier:'pferd',bilder:null,vorgemerkt:true}];
function bild(dreh){return BILD[(dreh|0)&3]}
function lage(dreh){return D&&D[bild(dreh)]||null}
// Länge einer Spur in Feldern (1/16-Feld-Punkte), einmal je Lage und Spur gemerkt
var LEN={};
function laengen(L,k){var key=L.w+'/'+L.h+'/'+L.tor+'/'+k;if(LEN[key])return LEN[key];var p=L.spuren[k],s=[0],i;
 for(i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])/16);return LEN[key]=s}
function laenge(dreh,k){var L=lage(dreh);if(!L)return 0;var s=laengen(L,k|0);return s[s.length-1]}
// Punkt auf Spur k (0 innen … 5 außen) nach f Feldern ab der Startbox, in 1/16 Feld ab der linken oberen Ecke der Fläche; dazu Laufrichtung (Bogenmaß)
function punkt(dreh,k,f){var L=lage(dreh);if(!L)return null;var p=L.spuren[k|0],s=laengen(L,k|0),n=s.length,i=1;
 if(f<=0)i=1;else if(f>=s[n-1])i=n-1;else while(i<n-1&&s[i]<f)i++;
 var t=Math.max(0,Math.min(1,(f-s[i-1])/((s[i]-s[i-1])||1))),a=p[i-1],b=p[i];
 return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,r:Math.atan2(b[1]-a[1],b[0]-a[0]),ziel:f>=s[n-1]}}
// Stehplätze: alle oder eine Reihe (0 = an der Bande, 1–3 Holzstufen)
function plaetze(dreh,reihe){var L=lage(dreh);if(!L)return[];if(reihe==null)return L.plaetze;return L.plaetze.filter(function(p){return p[3]===reihe})}
var R={BILD:BILD,STUFEN:STUFEN,SPUREN:6,bild:bild,lage:lage,laenge:laenge,punkt:punkt,plaetze:plaetze};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else G.AT3RENNBAHN=R;
})(typeof self!=='undefined'?self:this);
