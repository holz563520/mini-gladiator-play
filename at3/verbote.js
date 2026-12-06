// WAS DIE DATEI TUT: Verbote je Stadt (AT3 N15e2a, E34, AT3_NEUAUSRICHTUNG.md 9b). Je Ort und Vice ein Bann: wegen Problem (Problemwert aus stadtrechnung.js
// an tageHoch Tagen in Folge über schwelle; Aufhebung frühestens nach mindestTage, wenn er auf aufheben gesunken ist) oder von vornherein (je Reich und Vice
// nach Herrschaftssystem, Herrscher mit Prinzipien je Teilherrschaft; fest aus dem Seed, hebt sich nicht von selbst auf). Folgen in stadtrechnung.js:
// Schwarzmarkt (Leistbarkeit mit Preis × aufschlag, nur zugang über Schmuggler und Hehler, Elendsviertel behält seinen Schmuggel) und Beschlagnahme
// (Wachen fangen je Tag beschlag des gebannten Anteils der Vice-Lieferung ab und zählen ihn; keine Rückwirkung auf den Markt). Zahlen in daten/verbote.json, alle Vorschläge (Regel 11).
// Läuft im Marktkern mit der Stadtrechnung, je Ort und Tag ein Vergleich je Vice. Speicher je Ort und Vice 3 Byte, Spielstand mit der Stadtrechnung.
// Notausschalter ?n15e2=0 (Marktkern lädt die Datei nicht, alles wie vorher).
(function(root){
'use strict';
var SYS=['empire','kingdom','principality','republic','merchant-league','theocracy','tribal-lands','robber-barony'];   // wie handel.js / systeme.json
var BANN_PROBLEM=1,BANN_VORAB=2;
function zz(s,a,b){var h=Math.imul((s>>>0)^Math.imul(a+1,0x9e3779b1)^Math.imul(b+7,0x85ebca6b),0xc2b2ae35)>>>0;h=Math.imul(h^(h>>>15),0x27d4eb2f)>>>0;return((h^(h>>>13))>>>0)/4294967296}

// Daten: VJ = verbote.json, V = Vices der Stadtrechnung (stadtrechnung.js daten().V mit echt)
function daten(VJ,V){var vo=VJ.vorab||{};
 return{VJ:VJ,schwelle:+VJ.schwelle||60,tageHoch:Math.max(1,VJ.tageHoch|0),aufheben:+VJ.aufheben||0,mindestTage:Math.max(0,VJ.mindestTage|0),
  vorab:SYS.map(function(s){var x=vo[s]||[0,0];return[+x[0]||0,+x[1]||0]}),prinzipien:+VJ.prinzipien||0,aufschlag:Math.max(1,+VJ.aufschlag||1),
  zugang:Math.min(1,Math.max(0,VJ.zugang==null?1:+VJ.zugang)),beschlag:Math.min(1,Math.max(0,+VJ.beschlag||0)),echt:(V||[]).map(function(v){return !!v.echt})}}

// Herrschaft eines Orts aus der Welt A (wie handel.js herr): unterste Einheit, Reich, System des Reichs (−1 = keine)
function herrschaft(A,k){var hs=A&&A.hs;if(!hs||!hs.ort||!hs.tab)return{low:-1,top:-1,sys:-1};var u=hs.ort[k]-1,t=u,i=0;
 while(t>=0&&hs.tab[t*4]>0&&i++<32)t=hs.tab[t*4]-1;return{low:u,top:t,sys:t<0?-1:(hs.tab[t*4+2]&255)>>2}}

// Bann von vornherein für Ort k (S = Stadtrechnung-Zustand mit ban, bh; NV Vices). h = herrschaft(A,k), seed. Setzt nur BANN_VORAB, löscht alte Vorab-Banne
function vorab(VD,S,k,NV,h,seed){var o=k*NV,p=h.sys>=0&&h.sys<SYS.length?VD.vorab[h.sys]:[0,0],pr=h.low>=0&&zz(seed,h.low,0x5e2a)<VD.prinzipien;
 for(var v=0;v<NV;v++){var e=VD.echt[v],q=e?p[0]:p[1],ja=(h.top>=0&&q>0&&zz(seed^0x15e2,h.top,v)<q)||(pr&&e);
  if(ja){S.ban[o+v]=BANN_VORAB;S.bh[o+v]=0}else if(S.ban[o+v]===BANN_VORAB){S.ban[o+v]=0;S.bh[o+v]=0}}}

// Ein Tag: Problemwert pw einer Vice an Stelle i (Ort k, Vice v). Bann nach Dauer über der Schwelle, Aufhebung nach Mindestdauer unter „aufheben“
function tag(VD,S,i,pw){var b=S.ban[i],c=S.bh[i];
 if(S.bg&&S.bg[i]){var g=S.bg[i],r=(g&0x7fff)-1;S.bg[i]=r>0?(g&0x8000)|r:0;S.ban[i]=r>0||!(g&0x8000)?0:BANN_VORAB;S.bh[i]=0;return}   // N16d: Bann gekippt (Bestechung), danach Problemwert bzw. der alte Bann
 if(b===BANN_VORAB)return;
 if(b===0){if(pw>=VD.schwelle){c++;if(c>=VD.tageHoch){S.ban[i]=BANN_PROBLEM;c=0}}else c=0}
 else{if(c<65535)c++;if(c>=VD.mindestTage&&pw<=VD.aufheben){S.ban[i]=0;c=0}}
 S.bh[i]=c}

// Beschlagnahme für d Tage: Anteil der gebannten Vices × Vice-Lieferung je Tag × beschlag × d. Rückgabe: Menge
function beschlag(VD,anteil,lieferung,d){if(!(anteil>0)||!(lieferung>0)||!(d>0)||!VD.beschlag)return 0;return lieferung*Math.min(1,anteil)*VD.beschlag*d}

var API={SYS:SYS,BANN_PROBLEM:BANN_PROBLEM,BANN_VORAB:BANN_VORAB,daten:daten,herrschaft:herrschaft,vorab:vorab,tag:tag,beschlag:beschlag,zz:zz};
root.AT3VERBOTE=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
