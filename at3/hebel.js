// WAS DIE DATEI TUT: Wirtschaft manipulieren, Weltkern-Teil (AT3 Schritt N16a, AT3_NEUAUSRICHTUNG.md 9a.2): Lager des Spielers, gekaufte Betriebe und
// künstliche Mängel im Spielstand (z.heb), Gold über die Parkkasse (z.bau.gold). Befehl „hebel“ mit op:
//   kauf {k, w, m, gold}      Aufkaufen: Gold weg, Ware ins Lager (der Marktkern hat den Vorrat des Orts schon gesenkt)
//   verkauf/flut {k, w, m, gold}  Ware aus dem Lager gegen Gold (Verkauf zum Marktpreis, Überschwemmen zum Schleuderpreis)
//   betrieb {k, typ, name, gold, ertrag, aus, id}  Betrieb kaufen; liefer {id, liefer 0–100}  Liefermenge an den Markt (Rest ins Lager)
//   mangel {k, w, gold, id, bis, m}  Lagerverwalter bestechen (Vorrat versteckt bis Tag bis); beute {id, gold}  verstecktes Lager verkauft
// Abrechnung je Spieltag (Erträge der Betriebe, zurückgehaltene Ware ins Lager) über den Haken weltkern(hol, post) in weltkern.js, nur nach Spieltagen gezählt
// (gleiches Ergebnis, egal wann gerechnet), höchstens 60 Tage auf einmal. Meldung „hebel“ an den Hauptkern nur bei Änderung. Kein Gegenschlag (E15).
// Kosten: nichts je Tick, je Spieltag eine Schleife über höchstens 40 Betriebe. Notausschalter ?n16a=0 (Befehle abgelehnt, Knopf weg).
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]n16a=0/.test(Q);
var TAG=12000, STAND=1, MAXB=40, MAXV=24, MAXW=64, MAXLOG=20, MAXT=60, GMAX=10000000, OPS=['kauf','verkauf','flut','betrieb','liefer','mangel','beute'];
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function S(v,n){return typeof v==='string'&&v.length>0&&v.length<=n}
function Z(v){return typeof v==='number'&&isFinite(v)&&v>=0&&v<=1e9}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function r2(x){return Math.round(x*100)/100}

// ── Befehl prüfen (ändert nichts) ──
var ARTEN={hebel:function(w){if(AUS||!w||typeof w!=='object'||OPS.indexOf(w.op)<0)return false;var o=w.op;
 if(w.gold!=null&&!G(w.gold,0,GMAX))return false;
 if(o==='kauf'||o==='verkauf'||o==='flut')return G(w.k,0,1048575)&&S(w.w,40)&&Z(w.m)&&w.m>0&&G(w.gold,0,GMAX);
 if(o==='betrieb')return G(w.k,0,1048575)&&S(w.typ,40)&&(w.name==null||S(w.name,60))&&G(w.gold,0,GMAX)&&G(w.ertrag,0,100000)&&G(w.id,1,2147483647)&&
  Array.isArray(w.aus)&&w.aus.length>0&&w.aus.length<=4&&w.aus.every(function(e){return Array.isArray(e)&&e.length===2&&S(e[0],40)&&Z(e[1])});
 if(o==='liefer')return G(w.id,1,2147483647)&&G(w.liefer,0,100);
 if(o==='mangel')return G(w.k,0,1048575)&&S(w.w,40)&&G(w.gold,0,GMAX)&&G(w.id,1,2147483647)&&G(w.bis,0,2147483647)&&Z(w.m);
 if(o==='beute')return G(w.id,1,2147483647)&&G(w.gold,0,GMAX);
 return false}};
function neu(z){return{format:STAND,zaehler:0,tag:z?tagVon(z):0,lager:{},betr:[],vst:[],log:[],ein:0,aus:0}}
function kasse(z){if(!z.bau&&BAU())z.bau=BAU().neu();return z.bau}
function gold(z,d){var b=kasse(z);if(!b)return false;if(d<0&&(b.gold|0)<-d)return false;b.gold+=d;if(b.zaehler!=null)b.zaehler++;return true}
function log(z,H,nr,w,ok,grund){H.log.push({nr:nr|0,tick:z.tick|0,op:w.op,k:w.k==null?-1:w.k|0,w:w.w||w.typ||'',m:r2(+w.m||0),gold:w.gold|0,ok:ok?1:0,grund:grund||''});if(H.log.length>MAXLOG)H.log.shift();H.zaehler++;return grund||null}
function befehl(z,art,w,nr){if(art!=='hebel'||AUS)return null;if(!z.heb)z.heb=neu(z);var H=z.heb;abrechnen(z);var o=w.op,L=H.lager,g=w.gold|0;
 if(o==='kauf'){if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');L[w.w]=r2((L[w.w]||0)+w.m);H.aus+=g;if(Object.keys(L).length>MAXW)delete L[Object.keys(L)[0]];return log(z,H,nr,w,1)}
 if(o==='verkauf'||o==='flut'){if(!((L[w.w]||0)>=w.m-1e-6))return log(z,H,nr,w,0,'no_stock');L[w.w]=r2(L[w.w]-w.m);if(L[w.w]<=0.004)delete L[w.w];gold(z,g);H.ein+=g;return log(z,H,nr,w,1)}
 if(o==='betrieb'){if(H.betr.length>=MAXB)return log(z,H,nr,w,0,'too_many');if(H.betr.some(function(b){return b.id===w.id}))return log(z,H,nr,w,0,'twice');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');
  H.betr.push({id:w.id,k:w.k,typ:w.typ,name:w.name||w.typ,ertrag:w.ertrag,aus:w.aus.map(function(e){return[e[0],r2(e[1])]}),liefer:100,tag:tagVon(z),preis:g});H.aus+=g;return log(z,H,nr,w,1)}
 if(o==='liefer'){var b=H.betr.filter(function(x){return x.id===w.id})[0];if(!b)return log(z,H,nr,w,0,'no_business');b.liefer=w.liefer;return log(z,H,nr,w,1)}
 if(o==='mangel'){if(H.vst.length>=MAXV)return log(z,H,nr,w,0,'too_many');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');H.vst.push({id:w.id,k:w.k,w:w.w,bis:w.bis,m:r2(w.m),preis:g});H.aus+=g;return log(z,H,nr,w,1)}
 if(o==='beute'){var i=-1;H.vst.forEach(function(v,j){if(v.id===w.id)i=j});if(i<0)return log(z,H,nr,w,0,'no_cache');H.vst.splice(i,1);gold(z,g);H.ein+=g;return log(z,H,nr,w,1)}
 return null}
// Spieltage abrechnen: Ertrag × Liefermenge in die Kasse, zurückgehaltene Ware ins Lager; abgelaufene Verstecke (zurück im Markt) fallen weg
function abrechnen(z){var H=z.heb;if(!H)return false;var tg=tagVon(z);if(tg<=H.tag){if(tg<H.tag)H.tag=tg;return false}var d=Math.min(MAXT,tg-H.tag),g=0;H.tag=tg;
 H.betr.forEach(function(b){g+=Math.round(b.ertrag*b.liefer/100*d);if(b.liefer<100)b.aus.forEach(function(e){H.lager[e[0]]=r2((H.lager[e[0]]||0)+e[1]*(100-b.liefer)/100*d)})});
 if(g>0){gold(z,g);H.ein+=g}var n0=H.vst.length;H.vst=H.vst.filter(function(v){return v.bis>tg});H.zaehler++;H.gestern={tag:tg,gold:g,tage:d,weg:n0-H.vst.length};return true}

// ── Spielstand und Fingerabdruck ──
function abdruck(H,f){f(-6161);f(H.tag|0);f(H.ein|0);f(H.aus|0);f(H.betr.length);H.betr.forEach(function(b){f(b.id|0);f(b.k|0);f(b.liefer|0);f(b.ertrag|0)});
 f(H.vst.length);H.vst.forEach(function(v){f(v.id|0);f(v.bis|0)});Object.keys(H.lager).sort().forEach(function(w){f(Math.round(H.lager[w]*100))})}
function ganz(o){return JSON.parse(JSON.stringify(o))}
function stand(H){return{format:STAND,zaehler:H.zaehler|0,tag:H.tag|0,lager:ganz(H.lager),betr:ganz(H.betr),vst:ganz(H.vst),ein:H.ein|0,aus:H.aus|0}}
function ausStand(d){if(!d||d.format!==STAND||!G(d.tag,0,2147483647)||!d.lager||typeof d.lager!=='object'||!Array.isArray(d.betr)||d.betr.length>MAXB||!Array.isArray(d.vst)||d.vst.length>MAXV)return null;
 var L={},ok=true;Object.keys(d.lager).slice(0,MAXW).forEach(function(w){if(!S(w,40)||!Z(d.lager[w]))ok=false;else L[w]=d.lager[w]});
 if(!ok||!d.betr.every(function(b){return b&&G(b.id,1,2147483647)&&G(b.k,0,1048575)&&S(b.typ,40)&&G(b.ertrag,0,100000)&&G(b.liefer,0,100)&&Array.isArray(b.aus)&&b.aus.length<=4&&b.aus.every(function(e){return Array.isArray(e)&&S(e[0],40)&&Z(e[1])})})
  ||!d.vst.every(function(v){return v&&G(v.id,1,2147483647)&&G(v.k,0,1048575)&&S(v.w,40)&&G(v.bis,0,2147483647)}))return null;
 var H=neu(null);H.tag=d.tag;H.zaehler=d.zaehler|0;H.lager=L;H.ein=d.ein|0;H.aus=d.aus|0;
 H.betr=d.betr.map(function(b){return{id:b.id,k:b.k,typ:b.typ,name:S(b.name,60)?b.name:b.typ,ertrag:b.ertrag,aus:b.aus.map(function(e){return[e[0],e[1]]}),liefer:b.liefer,tag:b.tag|0,preis:b.preis|0}});
 H.vst=d.vst.map(function(v){return{id:v.id,k:v.k,w:v.w,bis:v.bis,m:+v.m||0,preis:v.preis|0}});return H}

// ── Haken in weltkern.js (bauSenden): Spieltage abrechnen, Meldung nur bei Änderung ──
var WK={letzt:''};
function meld(z){var H=z.heb;return{tag:tagVon(z),zaehler:H.zaehler,lager:ganz(H.lager),betr:ganz(H.betr),vst:ganz(H.vst),log:H.log.slice(-6),ein:H.ein,aus:H.aus,gestern:H.gestern||null,gold:z.bau?z.bau.gold|0:0}}
function weltkern(hol,post){var z=hol();if(!z||!z.heb){if(WK.letzt){WK.letzt='';post({art:'hebel',meld:null})}return}if(!AUS)abrechnen(z);
 var key=z.heb.zaehler+':'+tagVon(z);if(key!==WK.letzt){WK.letzt=key;post({art:'hebel',meld:meld(z)})}}

var API={AUS:AUS,ARTEN:ARTEN,OPS:OPS,MAXB:MAXB,MAXV:MAXV,TAG:TAG,neu:neu,befehl:befehl,abrechnen:abrechnen,abdruck:abdruck,stand:stand,ausStand:ausStand,meld:meld,weltkern:weltkern,_wk:WK};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3HEBEL=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
