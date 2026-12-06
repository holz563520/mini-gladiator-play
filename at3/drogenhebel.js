// WAS DIE DATEI TUT: Drogenhebel der Apotheke (AT3 Schritt N16d, E34, AT3_NEUAUSRICHTUNG.md 9a.2/9b). Drei Hebel je Ort, den die Läufer der Apotheke besuchen:
// 1. Nachschub steuern je Droge: Normal, „Flood the town“ (Straßenjungen verteilen täglich Ware auf Kosten der Parkkasse, Stammkunden wachsen schnell,
//    Obergrenze ×3: ganze Orte werden abhängig) oder „Squeeze“ (Ration: halbe Menge zum dreifachen Preis, Kunden wandern schneller zu den Schmugglern).
// 2. Bann kippen: den Schreiber des Herrschers bestechen (Preis nach Ortsart, Bann von vornherein doppelt so teuer und seltener käuflich). Gelingt es, ist die
//    Droge im Ort für GNADE Tage frei (Marktkern: stadtrechnung.js kippen, verbote.js tag), danach gilt wieder der Problemwert bzw. der alte Bann.
//    Misslingt es, ist das halbe Geld weg und der Verdacht auf die eigenen Rezepturen im Ort steigt.
// 3. Konkurrenz-Apotheke anschwärzen: jeder Ort hat eine erfundene Konkurrenz (Name fest aus Seed und Ort). Gelingt die Anzeige, ist sie ZU Tage zu: eigene
//    Medizin verkauft sich besser, Stammkunden ohne Nachschub bleiben (wohin auch), der Verdacht im Ort halbiert sich (die Wachen haben ihren Schuldigen).
//    Misslingt sie, steigt der Verdacht. Jede weitere Anzeige derselben Konkurrenz glaubt man weniger.
// Folgen ohne Gegenschlag (E15): Orte reagieren mit Verdacht und Bann, nie gegen den Spieler. Weltkern (in apotheke.js eingehängt), Spielstand z.apo.dh,
// Befehl apoHebel {op 0 Nachschub {zelle,d,m}, 1 Bann kippen {zelle,d}, 2 anschwärzen {zelle}}. Kosten fest je Spieltag (Orte ≤ 3, Drogen 4), nie mit der Welt.
// Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?n16d=0 (keine Hebel, alles wie N15e4a).
(function(root){
'use strict';
var M31=2147483647;
var AUS=!!(root.location&&/[?&]n16d=0/.test(root.location.search||''));
// Vorschläge (Regel 11)
var DPREIS=[9,6,3,11], ABH=[3,1,1,2];
var FLUT_KAP=3, FLUT_HAKEN=.06, FLUT_KOST=.5, FLUT_VD=4;          // Flood: Obergrenze ×3; je Tag 6 % der Obergrenze × Abh/3 neue Kunden; kostet 0,5 × Grundpreis je neuem Kunden; Verdacht +4 je Tag
var SQ_MENGE=.5, SQ_PREIS=3, SQ_TREU=.96;                          // Squeeze: halbe Ration, dreifacher Preis, Kunden bleiben nur ×0,96 je Tag
var KIPP_PREIS=[0,120,250,500,1000], KIPP_CH=[0,75,45], GNADE=60, KIPP_VD=30;   // Bann kippen: Preis je Ortsart, Chance % (Problem-Bann, Bann von vornherein ×2 Preis), 60 Tage frei, Verdacht +30 bei Misserfolg
var ANZ_PREIS=[0,40,80,160,320], ANZ_CH=60, ANZ_AB=10, ANZ_MIN=20, ZU=45, ANZ_VD=25, ANZ_ABSATZ=1.3, ANZ_HALB=.5;   // anschwärzen
var TREU=.99, NRIV=12;
function h32(){var h=2166136261;for(var i=0;i<arguments.length;i++){var v=arguments[i]>>>0;for(var j=0;j<4;j++){h^=(v>>>(j*8))&255;h=Math.imul(h,16777619)}}return h>>>0}
function neu(){return{z:{},k:{},r:{}}}   // z: Nachschub je Ort [m0..m3]; k: 'zelle:d' → [frei bis Tag, war von vornherein]; r: Ort → [zu bis Tag, Anzeigen]
function dh(a){return a.dh||(a.dh=neu())}
function rivale(seed,zl){return h32(seed>>>0,zl,0x16d)%NRIV}
function modus(a,zl,d){var Z=!AUS&&a.dh&&a.dh.z[zl];return Z?Z[d]|0:0}
function zu(a,zl,tag){var R=!AUS&&a.dh&&a.dh.r[zl];return !!R&&R[0]>tag}
// Haken für apotheke.js tagRechnen
function kapF(a,zl,d){return modus(a,zl,d)===1?FLUT_KAP:1}
function kauf(a,zl,d){return modus(a,zl,d)===2?{f:SQ_MENGE,p:SQ_PREIS,q:SQ_TREU}:{f:1,p:1,q:TREU}}
function weg(a,zl,tag,q){return zu(a,zl,tag)?TREU:q}                   // ohne Konkurrenz bleiben die Kunden, auch ohne Nachschub
function absatz(a,zl,tag){return zu(a,zl,tag)?ANZ_ABSATZ:1}
// Flood: neue Kunden in den Proben-Teil von a.ku (geht mit dem Druck an den Marktkern), Kosten zurück, Verdacht auf Rezepturen derselben Droge
function flut(a,o,KAP,aktiv){var zl=o[0],Z=!AUS&&a.dh&&a.dh.z[zl];if(!Z)return 0;var kost=0;
 for(var d=0;d<4;d++){if(Z[d]!==1)continue;var cap=(KAP[o[1]]||0)*FLUT_KAP,K=a.ku[zl]||(a.ku[zl]=[0,0,0,0,0,0,0,0]),s=K[d]+K[4+d];if(!(cap>0)||s>=cap)continue;
  var n=Math.min(cap-s,cap*FLUT_HAKEN*ABH[d]/3);K[d]+=n;kost+=Math.round(n*DPREIS[d]*FLUT_KOST);
  aktiv.forEach(function(r){if(r.d!==d)return;var key=zl+':'+r.id;a.hz[key]=Math.round(((a.hz[key]||0)+FLUT_VD)*10)/10})}
 return kost}
// Ende eines Spieltags: Abgelaufenes aufräumen (Log 13: Gnade vorbei, 14: Konkurrenz wieder offen)
function ende(a,tag,log){if(AUS||!a.dh)return;var D=a.dh;
 Object.keys(D.k).forEach(function(q){if(D.k[q][0]<=tag){var p=q.split(':');delete D.k[q];log(a,[tag,13,0,+p[0],+p[1]])}});
 Object.keys(D.r).forEach(function(q){var R=D.r[q];if(R[0]&&R[0]<=tag){R[0]=0;log(a,[tag,14,0,+q,0])}})}
function kippPreis(art,bn){return(KIPP_PREIS[art]||0)*(bn===2?2:1)}
function anzCh(R){return Math.max(ANZ_MIN,ANZ_CH-ANZ_AB*(R?R[1]:0))}
var ART=function(w){var G=function(v,x,y){return typeof v==='number'&&v===Math.floor(v)&&v>=x&&v<=y};
 return !AUS&&!!w&&G(w.op,0,2)&&G(w.zelle,0,0xffffff)&&(w.op===2||G(w.d,0,3))&&(w.op!==0||G(w.m,0,2))};
// Befehl: o = Ort [zelle, art, x, y, name] (schon geprüft), tag, seed, gold() / zahle(g) über die Parkkasse, log, aktiv = Rezepturen
function befehl(z,a,w,o,tag,seed,log,aktiv){if(AUS||!o||!z.bau)return'';var D=dh(a),zl=o[0],gold=z.bau.gold|0,i;
 if(w.op===0){var Z=D.z[zl]||[0,0,0,0];if((Z[w.d]|0)===w.m)return'';Z[w.d]=w.m;if(Z.every(function(x){return !x}))delete D.z[zl];else D.z[zl]=Z;log(a,[tag,11,0,zl,w.d*4+w.m]);return''}
 if(w.op===1){var p=a.pr[zl],bn=p&&p.tag>=tag-3?p.bn[w.d]|0:0;if(!bn)return'keinBann';var key=zl+':'+w.d;if(D.k[key])return'schonFrei';
  var pr=kippPreis(o[1],bn);if(!(pr>0))return'keinBann';if(gold<pr)return'gold';
  if(h32(seed,tag,zl,w.d,0x16d1)%100<KIPP_CH[bn]){z.bau.gold=gold-pr;D.k[key]=[tag+GNADE,bn===2?1:0];p.bn[w.d]=0;log(a,[tag,7,0,zl,w.d]);return''}
  z.bau.gold=gold-Math.round(pr/2);aktiv.forEach(function(r){var q=zl+':'+r.id;a.hz[q]=Math.round(((a.hz[q]||0)+KIPP_VD)*10)/10});log(a,[tag,8,0,zl,w.d]);return''}
 // op 2 anschwärzen
 var R=D.r[zl];if(R&&R[0]>tag)return'schonZu';var ap=ANZ_PREIS[o[1]]||0;if(!(ap>0))return'keineKonkurrenz';if(gold<ap)return'gold';z.bau.gold=gold-ap;
 if(h32(seed,tag,zl,0x16d2,R?R[1]:0)%100<anzCh(R)){D.r[zl]=[tag+ZU,(R?R[1]:0)+1];
  for(i in a.hz)if(i.split(':')[0]===String(zl))a.hz[i]=Math.round(a.hz[i]*ANZ_HALB*10)/10;log(a,[tag,9,0,zl,ap]);return''}
 aktiv.forEach(function(r){var q=zl+':'+r.id;a.hz[q]=Math.round(((a.hz[q]||0)+ANZ_VD)*10)/10});D.r[zl]=[0,(R?R[1]:0)+1];log(a,[tag,10,0,zl,ap]);return''}
// Liste für den Marktkern (über apotheke-ui.js → weltkarte.anfix → marktkern.js → stadtrechnung.js kippen): [zelle, droge, Resttage, von vornherein]*
function kipListe(a,tag){var L=[];if(AUS||!a.dh)return L;Object.keys(a.dh.k).forEach(function(q){var p=q.split(':'),K=a.dh.k[q];if(K[0]>tag)L.push(+p[0],+p[1],K[0]-tag,K[1])});return L}
// Meldung je Ort für das Fenster
function meldOrt(a,o,tag,seed){if(AUS)return null;var zl=o[0],D=a.dh||neu(),R=D.r[zl],p=a.pr[zl],Z=D.z[zl]||[0,0,0,0];
 return{riv:rivale(seed,zl),zu:R&&R[0]>tag?R[0]-tag:0,anz:R?R[1]:0,ch:anzCh(R),ap:ANZ_PREIS[o[1]]||0,m:Z.slice(),
  frei:[0,1,2,3].map(function(d){var K=D.k[zl+':'+d];return K&&K[0]>tag?K[0]-tag:0}),
  kp:[0,1,2,3].map(function(d){var bn=p&&p.tag>=tag-3?p.bn[d]|0:0;return bn?[kippPreis(o[1],bn),KIPP_CH[bn]]:null})}}
function abdruck(a,f){if(!a.dh)return;var D=a.dh;Object.keys(D.z).sort().forEach(function(q){f(+q);D.z[q].forEach(f)});Object.keys(D.k).sort().forEach(function(q){f(D.k[q][0]);f(D.k[q][1])});
 Object.keys(D.r).sort().forEach(function(q){f(+q);f(D.r[q][0]);f(D.r[q][1])})}
function stand(a){return a.dh?JSON.parse(JSON.stringify(a.dh)):null}
function ausStand(d){if(d==null)return null;var G=function(v,x,y){return typeof v==='number'&&v===Math.floor(v)&&v>=x&&v<=y};
 if(typeof d!=='object'||!d.z||!d.k||!d.r)return false;var D=neu(),q;
 for(q in d.z){if(!/^\d+$/.test(q)||!Array.isArray(d.z[q])||d.z[q].length!==4||!d.z[q].every(function(x){return G(x,0,2)}))return false;D.z[q]=d.z[q].slice()}
 for(q in d.k){if(!/^\d+:[0-3]$/.test(q)||!Array.isArray(d.k[q])||d.k[q].length!==2||!G(d.k[q][0],0,M31)||!G(d.k[q][1],0,1))return false;D.k[q]=d.k[q].slice()}
 for(q in d.r){if(!/^\d+$/.test(q)||!Array.isArray(d.r[q])||d.r[q].length!==2||!G(d.r[q][0],0,M31)||!G(d.r[q][1],0,9999))return false;D.r[q]=d.r[q].slice()}
 if(Object.keys(D.z).length+Object.keys(D.k).length+Object.keys(D.r).length>64)return false;return D}
var API={GNADE:GNADE,ZU:ZU,FLUT_KAP:FLUT_KAP,SQ_PREIS:SQ_PREIS,SQ_MENGE:SQ_MENGE,ANZ_ABSATZ:ANZ_ABSATZ,KIPP_PREIS:KIPP_PREIS,ANZ_PREIS:ANZ_PREIS,NRIV:NRIV,
 ART:ART,neu:neu,rivale:rivale,modus:modus,zu:zu,kapF:kapF,kauf:kauf,weg:weg,absatz:absatz,flut:flut,ende:ende,befehl:befehl,kipListe:kipListe,meldOrt:meldOrt,
 abdruck:abdruck,stand:stand,ausStand:ausStand,aus:function(v){if(v!=null)AUS=!!v;return AUS}};
root.AT3DROGENHEBEL=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
