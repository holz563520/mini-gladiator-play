// WAS DIE DATEI TUT: Orte wachsen und schrumpfen mit der Spielzeit (AT3 N7c1): Einwohner und Größe je Ort und Spieltag, fest aus dem Seed, ohne Speicher je Ort.
// Entscheidungen Thomas (28.11.2026): Orte treiben langsam aus dem Seed; Wachsen in die nächste Größe nur, wenn das Ortsbild zwischen die eigenen Posten passt,
// sonst wird der Ort nur dichter; Außenposten, Straßen und Sitze bleiben bei der Grundgröße (orte.js groesse). Baustelle beim Wechsel kommt mit N7c3.
// Rechnung: glattes Rauschen über die Zeit (zwei Lagen, Perioden P1/P2 Epochen) je Ortszelle, Epoche = EPOCHE Spieltage; Ausschlag in der Log-Skala höchstens
// ln(MIN) … ln(MAX) der Grundeinwohner, in STUFEN Schritten je Größenklasse (Stand ändert sich selten und in Sprüngen); in den ersten RAMPE Epochen langsam
// anwachsend, am Spieltag 0 genau der Grundstand. Größe aus den Einwohnern (orte.js EINW), höchstens ±1 Klasse, nie unter den Sitz, oben nur mit Platz.
// Alle Zahlen sind Vorschläge (Regel 11), von Thomas am 28.11.2026 so freigegeben.
// Kerne: reine Rechnung ohne Bildschirm, rund 1 µs je Ort und Spieltag; Platzprüfung einmal je Ort mit den Posten aus aussenposten.js. Nichts hängt an der
// Weltgröße, nichts wird gespeichert: gleicher Seed + gleicher Ort + gleicher Spieltag = gleicher Stand auf jedem Gerät und jedem Kern.
// Notausschalter ?n7c=0: jeder Ort bleibt beim Grundstand.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n7c=0/.test(root.location.search||''));
var EPOCHE=10, STUFEN=8, MIN=0.7, MAX=1.4, P1=8, P2=32, W1=0.45, W2=0.55, RAMPE=4, EMIN=20, EMAX=20000;
var LMIN=Math.log(MIN), LMAX=Math.log(MAX);
// gleiche Klassen wie orte.js (EINW); hier nur die Grenzen, damit die Datei ohne orte.js rechnen kann
var EINW=[null,null,[20,60],[60,250],[250,1000],[1000,3000],[3000,10000],[10000,20000]];

function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hz(seed,zelle,lage,i){return mix((seed>>>0)^Math.imul(zelle+1,0x9e3779b1)^Math.imul(lage+1,0x85ebca6b)^Math.imul(i+1,0xc2b2ae35))}
function sym(h){return(h>>>8)/8388608-1}                   // −1 … 1
// Wertrauschen über die Epochen, Periode P, weich (smoothstep)
function lage(seed,z,l,e,P){var i=Math.floor(e/P),f=(e-i*P)/P,a=sym(hz(seed,z,l,i)),b=sym(hz(seed,z,l,i+1)),s=f*f*(3-2*f);return a+(b-a)*s}
function epoche(tag){return tag>0?Math.floor(tag/EPOCHE):0}
// Ausschlag −1 … 1 in Epoche e (vor der Rampe kleiner, Epoche 0 = 0)
function ausschlag(seed,z,e){if(e<=0)return 0;var x=W1*lage(seed,z,1,e,P1)+W2*lage(seed,z,2,e,P2);return x*Math.min(1,e/RAMPE)}
// Schrittweite der Stufen in der Log-Skala für die Grundgröße g0
function schritt(g0){var E=EINW[g0]||EINW[7];return Math.log(E[1]/E[0])/STUFEN}
function klasse(E,g0){var A=EINW[g0];if(A&&E>=A[0]&&E<=A[1])return g0;for(var g=2;g<=7;g++)if(E<EINW[g][1])return g;return 7}

// Größe, in die der Ort mit Platz wachsen darf (g0 oder g0 + 1). AP = aussenposten.js; posten = Posten des Orts (je .weg = Abstand zum Ortspunkt in Feldern);
// P = Ortspunkt [x, y]; F = fremde Orte [[x, y, Radius]] (aussenposten.js fremde), beide optional. Ohne AP: nur die Grundgröße.
function platz(AP,g0,posten,P,F){if(!AP||g0>=7)return g0;var g=g0+1,r=AP.halb(g),i;
 for(i=0;posten&&i<posten.length;i++)if(posten[i].weg<r+AP.EIGEN)return g0;
 if(P&&F)for(i=0;i<F.length;i++)if(AP.abst(P[0],P[1],F[i][0],F[i][1])<r+F[i][2])return g0;
 return g}

// Stand des Orts in Epoche e. o = {zelle, g0, einw0, sitz, gPlatz}; Ergebnis {e, q (Stufe −… +), einw, g, dicht (wollte wachsen, kein Platz)}
function stand(seed,o,e){var g0=o.g0;if(AUS||e<=0)return{e:e<0?0:e,q:0,einw:o.einw0,g:g0,dicht:false};
 var d=schritt(g0),x=ausschlag(seed,o.zelle,e),l=x>=0?x*LMAX:-x*LMIN,q=Math.round(l/d),E=Math.round(o.einw0*Math.exp(q*d));
 if(E<EMIN)E=EMIN;if(E>EMAX)E=EMAX;
 var lo=Math.max(2,g0-1,o.sitz||0),hi=Math.min(7,g0+1,o.gPlatz==null?g0:o.gPlatz),g=klasse(E,g0),dicht=false;
 if(g<lo){g=lo;E=Math.max(E,EINW[g][0])}
 if(g>hi){dicht=g>g0;g=hi;E=Math.min(E,EINW[g][1]-1)}
 return{e:e,q:q,einw:E,g:g,dicht:dicht}}
function amTag(seed,o,tag){return stand(seed,o,epoche(tag))}
// Wechsel: hat sich der Stand zu Beginn der Epoche des Tags geändert? {seit (erster Spieltag des Stands), vorher (Stand davor) | null}
function wechsel(seed,o,tag){var e=epoche(tag),s=stand(seed,o,e);if(e<=0)return{stand:s,seit:0,vorher:null};var v=stand(seed,o,e-1);
 return{stand:s,seit:e*EPOCHE,vorher:v.g!==s.g||v.einw!==s.einw?v:null}}

// Ortsdaten für stand(): O = orte.js, A = Erde, k = Ortsnummer, gPlatz aus platz() (fehlt es: kein Wachsen über die Grundgröße)
function ort(O,seed,A,k,gPlatz){var z=A.orte[k]&0xffffff,g0=O.groesse(seed,A,k);return{k:k,zelle:z,g0:g0,einw0:O.grundEinw(seed,z,g0),sitz:O.sitze(A)[k]||0,gPlatz:gPlatz==null?g0:gPlatz}}
// Rohdaten und Ortsbilanz zur Spielzeit: r = orte.js roh() (Grundstand), s = stand(); r bleibt unverändert, die Kopie trägt die Größe zur Spielzeit
function roh(r,s){var c={},x;for(x in r)c[x]=r[x];c.g=s.g;c.g0=r.g;return c}
function bilanz(O,seed,r,D,s){return O.bilanz(seed,roh(r,s),D,s.einw)}

var P={AUS:AUS,EPOCHE:EPOCHE,STUFEN:STUFEN,MIN:MIN,MAX:MAX,P1:P1,P2:P2,RAMPE:RAMPE,EINW:EINW,
 epoche:epoche,ausschlag:ausschlag,schritt:schritt,klasse:klasse,platz:platz,stand:stand,amTag:amTag,wechsel:wechsel,ort:ort,roh:roh,bilanz:bilanz};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3WACHSTUM=P;
})(typeof self!=='undefined'?self:this);
