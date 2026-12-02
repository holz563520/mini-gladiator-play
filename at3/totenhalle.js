// WAS DIE DATEI TUT: Hall of the Fallen als Parkattraktion von Arena Theory 3.0, Teil N12k5a (Daten, Tor, Bilder): ordnet die echten Gefallenen aus dem
// Spielstand (Arena-Stand „gefallen“: Name, Ursache, Tag, Kampf, Schädel) den 18 Grabsteinen der Ganzbilder halle-tote-* zu, mit Stufe, Titel und Inschrift
// (aus 2.0 hall.js/welt-halle.js übernommen, englisch, schwarzer Humor). Daten in daten/totenhalle.json (Grabplätze je Lage aus tools/at3-totenhalle.py).
// Reine Rechnung ohne Zufall und ohne Bildschirm (fest aus Name, Tag und Kampf), läuft in Node, Editor und Spiel. Kosten nur je Gefallenem (höchstens 60), nie je Weltgröße.
// Bauen und Anschluss: N12k5b, Betrieb (Besucher, Priester, Ruhm, Antippen): N12k5c. Notausschalter ?n12k5=0: keine Zuordnung (alle Steine frei).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n12k5=0/.test(root.location.search||''));
var LAGEN=['halle-tote-vorn','halle-tote-vorn-i','halle-tote-hinten','halle-tote-hinten-i'];   // Tor Süd, Ost, Nord, West = dreh 0–3 (wie lastpark.json „richtung“)
function liste(x){return Array.isArray(x)?x:[]}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function wahl(L,schl,salz){L=liste(L);return L.length?L[hash(schl+'|'+salz)%L.length]:''}
function schluessel(g){return String(g&&g.name||'?')+'|'+(g&&g.tag|0)+'|'+String(g&&g.kampf||'')}

// Stufe 1–5 des Grabs: Schädel des Kampfs (1–5), Überfall (0 Schädel) = stufeUeberfall
function stufe(D,g){var s=g&&g.skulls|0;if(s<=0)return D&&D.stufeUeberfall|0||2;return Math.max(1,Math.min(5,s))}
function eintrag(D,g){var st=stufe(D,g),k=schluessel(g),raid=!((g&&g.skulls|0)>0);
 return{name:String(g&&g.name||'?').slice(0,80),stufe:st,stufeName:liste(D.stufen)[st]||'',titel:wahl((D.titel||{})[st],k,'titel'),
  inschrift:raid&&liste(D.ueberfall).length?wahl(D.ueberfall,k,'epi'):wahl((D.inschriften||{})[st],k,'epi'),
  ursache:String(g&&g.ursache||''),tag:g&&g.tag|0,kampf:String(g&&g.kampf||'')}}

// Reihenfolge der Halle: höhere Stufe zuerst, dann die jüngeren Toten, dann der Name (fest)
function ordnen(D,gef){return liste(gef).map(function(g,i){var e=eintrag(D,g);e.nr=i;return e}).sort(function(a,b){return b.stufe-a.stufe||b.tag-a.tag||b.nr-a.nr||(a.name<b.name?-1:a.name>b.name?1:0)})}
function lageVon(dreh){return LAGEN[(dreh|0)&3]}

// Gräber einer Lage belegen: die Besten auf die größten Steine; das offene Grab bleibt „Reserved“; wer keinen Stein bekommt, steht an der Wand der Halle.
function belegen(D,gef,dreh){var L=D&&D.lagen&&D.lagen[lageVon(dreh)];if(!L)return null;
 var G=L.graeber.map(function(q,i){return{i:i,x:q[0],y:q[1],stein:q[2],offen:!!q[3],stehen:[q[4],q[5]],e:null}});
 var frei=G.filter(function(g){return !g.offen}).sort(function(a,b){return b.stein-a.stein||a.i-b.i}),E=AUS?[]:ordnen(D,gef),n=Math.min(frei.length,E.length);
 for(var k=0;k<n;k++)frei[k].e=E[k];
 G.forEach(function(g){var t=g.offen?D.offen:D.leer;g.titel=g.e?g.e.name:(t&&t.titel)||'';g.text=g.e?g.e.inschrift:(t&&t.text)||''});
 return{lage:lageVon(dreh),w:L.w,h:L.h,tor:L.tor,tuer:L.tuer,altar:L.altar,priester:L.priester,kerzen:L.kerzen,graeber:G,wand:E.slice(n),alle:E.length}}

var TH={AUS:AUS,LAGEN:LAGEN,stufe:stufe,eintrag:eintrag,ordnen:ordnen,lageVon:lageVon,belegen:belegen};
if(typeof module!=='undefined'&&module.exports)module.exports=TH;else root.AT3_TOTENHALLE=TH;
})(typeof self!=='undefined'?self:typeof window!=='undefined'?window:this);
