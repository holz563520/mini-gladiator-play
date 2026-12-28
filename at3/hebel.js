// WAS DIE DATEI TUT: Wirtschaft manipulieren, Weltkern-Teil (AT3 Schritt N16a, AT3_NEUAUSRICHTUNG.md 9a.2): Lager des Spielers, gekaufte Betriebe und
// künstliche Mängel im Spielstand (z.heb), Gold über die Parkkasse (z.bau.gold). Befehl „hebel“ mit op:
//   kauf {k, w, m, gold}      Aufkaufen: Gold weg, Ware ins Lager (der Marktkern hat den Vorrat des Orts schon gesenkt)
//   verkauf/flut {k, w, m, gold}  Ware aus dem Lager gegen Gold (Verkauf zum Marktpreis, Überschwemmen zum Schleuderpreis)
//   betrieb {k, typ, name, gold, ertrag, aus, id}  Betrieb kaufen; liefer {id, liefer 0–100}  Liefermenge an den Markt (Rest ins Lager)
//   mangel {k, w, gold, id, bis, m}  Lagerverwalter bestechen (Vorrat versteckt bis Tag bis); beute {id, gold}  verstecktes Lager verkauft
// Abrechnung je Spieltag (Erträge der Betriebe, zurückgehaltene Ware ins Lager) über den Haken weltkern(hol, post) in weltkern.js, nur nach Spieltagen gezählt
// (gleiches Ergebnis, egal wann gerechnet), höchstens 60 Tage auf einmal. Meldung „hebel“ an den Hauptkern nur bei Änderung. Kein Gegenschlag (E15).
// PM13 (INTRIGENPLANER_FAHRPLAN.md, nur mit ?pm13=1): neu gekaufte und zurückgehaltene Ware gehört einem Ort (H.lo {Ort: {Ware: Menge}}) und fährt mit gemieteten Karren weiter:
//   karren {k Ziel, von, w, m, n Karren, an Ankunftstag, gold, id}, höchstens fünf Karren zugleich, frühestens am nächsten Tag da. Ware aus alten Ständen (H.lager) bleibt überall verkäuflich.
//   Neue Verstecke (dk) zahlen höchstens das 1,25-Fache der Bestechung und alle zusammen höchstens 60 Gold Gewinn je Tag (Topf H.tp [Tag, Rest], höchstens 420), Betriebe mit ant geben nur diesen Anteil (%) der zurückgehaltenen Ware ab. Ohne Schalter kommt Ware aus H.lo zurück in H.lager.
// Kosten: nichts je Tick, je Spieltag eine Schleife über höchstens 40 Betriebe. Notausschalter ?n16a=0 (Befehle abgelehnt, Knopf weg).
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]n16a=0/.test(Q);
var AUS_B=AUS||/[?&]n16b=0/.test(Q);   // N16b: Rechte, Gildenlieferung, Kredite (?n16b=0 aus)
var RARTEN=['mono','maut','sperre','gpreis','gmenge','gziel'],MAXR=32,MAXK=16,OPS_B=['recht','einzug','zurueck','kredit'];
var TAG=12000, STAND=1, MAXB=40, MAXV=24, MAXW=64, MAXLOG=20, MAXT=60, GMAX=10000000, OPS=['kauf','verkauf','flut','betrieb','liefer','mangel','beute'];
var PM13=!AUS&&/[?&]pm13=1\b/.test(Q),MAXLO=128,KARREN=5,JE=60,DECKEL=1.25,JETAG=60,TOPF=420;if(PM13)OPS.push('karren');
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function S(v,n){return typeof v==='string'&&v.length>0&&v.length<=n}
function Z(v){return typeof v==='number'&&isFinite(v)&&v>=0&&v<=1e9}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function r2(x){return Math.round(x*100)/100}

// ── Befehl prüfen (ändert nichts) ──
var ARTEN={hebel:function(w){if(AUS||!w||typeof w!=='object'||(OPS.indexOf(w.op)<0&&(AUS_B||OPS_B.indexOf(w.op)<0)))return false;var o=w.op;
 if(OPS_B.indexOf(o)>=0)return pruefB(w);
 if(w.gold!=null&&!G(w.gold,0,GMAX))return false;
 if(o==='kauf'||o==='verkauf'||o==='flut')return G(w.k,0,1048575)&&S(w.w,40)&&Z(w.m)&&w.m>0&&G(w.gold,0,GMAX);
 if(o==='betrieb')return G(w.k,0,1048575)&&S(w.typ,40)&&(w.name==null||S(w.name,60))&&G(w.gold,0,GMAX)&&G(w.ertrag,0,100000)&&G(w.id,1,2147483647)&&
  Array.isArray(w.aus)&&w.aus.length>0&&w.aus.length<=4&&w.aus.every(function(e){return Array.isArray(e)&&e.length===2&&S(e[0],40)&&Z(e[1])});
 if(o==='liefer')return G(w.id,1,2147483647)&&G(w.liefer,0,100);
 if(o==='mangel')return G(w.k,0,1048575)&&S(w.w,40)&&G(w.gold,0,GMAX)&&G(w.id,1,2147483647)&&G(w.bis,0,2147483647)&&Z(w.m);
 if(o==='beute')return G(w.id,1,2147483647)&&G(w.gold,0,GMAX);
 if(o==='karren')return G(w.k,0,1048575)&&G(w.von,0,1048575)&&w.k!==w.von&&S(w.w,40)&&Z(w.m)&&w.m>0&&G(w.n,1,KARREN)&&w.m<=w.n*JE&&G(w.an,0,2147483647)&&G(w.gold,0,GMAX)&&G(w.id,1,2147483647);
 return false}};
// N16b: Form der neuen Befehle. recht {k, art, w (Ware oder Gruppe), gold, id, bis, m (Menge je Tag ins Lager, nur gziel)}; einzug {id, gold} (Maut abholen);
// zurueck {id, gold} (Markt hat abgelehnt: Recht weg, Gold zurück); kredit {k, an herr|betr, typ, name, gold, zins %, bis, risiko %, id, ertrag (Pfand je Tag), aus (Pfandbetrieb)}
function pruefB(w){var o=w.op;if(o==='recht')return G(w.k,0,1048575)&&RARTEN.indexOf(w.art)>=0&&(w.w==null||S(w.w,40))&&G(w.gold,0,GMAX)&&G(w.id,1,2147483647)&&G(w.bis,0,2147483647)&&(w.m==null||Z(w.m));
 if(o==='einzug'||o==='zurueck')return G(w.id,1,2147483647)&&G(w.gold,0,GMAX);
 if(o==='kredit')return G(w.k,0,1048575)&&(w.an==='herr'||w.an==='betr')&&S(w.name,60)&&(w.typ==null||S(w.typ,40))&&G(w.gold,1,GMAX)&&G(w.zins,0,100)&&G(w.bis,0,2147483647)&&G(w.risiko,0,100)&&G(w.id,1,2147483647)&&G(w.ertrag,0,100000)&&
  Array.isArray(w.aus)&&w.aus.length<=4&&w.aus.every(function(e){return Array.isArray(e)&&e.length===2&&S(e[0],40)&&Z(e[1])});
 return false}
function neu(z){return{format:STAND,zaehler:0,tag:z?tagVon(z):0,lager:{},betr:[],vst:[],log:[],ein:0,aus:0,rec:[],kred:[],klog:[]}}
function kasse(z){if(!z.bau&&BAU())z.bau=BAU().neu();return z.bau}
function gold(z,d){var b=kasse(z);if(!b)return false;if(d<0&&(b.gold|0)<-d)return false;b.gold+=d;if(b.zaehler!=null)b.zaehler++;return true}
// PM13: Ware an Orten
function loDazu(H,k,w,m){if(!PM13){H.lager[w]=r2((H.lager[w]||0)+m);return}var L=H.lo||(H.lo={}),o=L[k]||(L[k]={});o[w]=r2((o[w]||0)+m)}
function topf(H,tg){return H.tp?Math.min(TOPF,H.tp[1]+JETAG*Math.max(0,tg-H.tp[0])):TOPF}
function loHat(H,k,w){return H.lo&&H.lo[k]&&H.lo[k][w]||0}
function loWeg(H,k,w,m){var o=H.lo[k];o[w]=r2(o[w]-m);if(o[w]<=0.004)delete o[w];if(!Object.keys(o).length)delete H.lo[k];if(!Object.keys(H.lo).length)delete H.lo}
function loZahl(H){var n=0;for(var k in H.lo||{})n+=Object.keys(H.lo[k]).length;return n}
function loAuf(H){Object.keys(H.lo||{}).forEach(function(k){Object.keys(H.lo[k]).forEach(function(w){H.lager[w]=r2((H.lager[w]||0)+H.lo[k][w])})});(H.fa||[]).forEach(function(f){H.lager[f.w]=r2((H.lager[f.w]||0)+f.m)});delete H.lo;delete H.fa;H.zaehler++}   // Schalter aus: nichts geht verloren
function log(z,H,nr,w,ok,grund){H.log.push({nr:nr|0,tick:z.tick|0,op:w.op,k:w.k==null?-1:w.k|0,w:w.w||w.typ||'',m:r2(+w.m||0),gold:w.gold|0,ok:ok?1:0,grund:grund||''});if(H.log.length>MAXLOG)H.log.shift();H.zaehler++;return grund||null}
function befehl(z,art,w,nr){if(art!=='hebel'||AUS)return null;if(!z.heb)z.heb=neu(z);var H=z.heb;abrechnen(z);var o=w.op,L=H.lager,g=w.gold|0;
 if(o==='kauf'&&PM13){if(!loHat(H,w.k,w.w)&&loZahl(H)>=MAXLO)return log(z,H,nr,w,0,'too_many');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');loDazu(H,w.k,w.w,w.m);H.aus+=g;return log(z,H,nr,w,1)}
 if(o==='karren')return karren(z,H,w,nr,g);
 if(o==='kauf'){if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');L[w.w]=r2((L[w.w]||0)+w.m);H.aus+=g;if(Object.keys(L).length>MAXW)delete L[Object.keys(L)[0]];return log(z,H,nr,w,1)}
 if(o==='verkauf'||o==='flut'){var hier=PM13?loHat(H,w.k,w.w):0;if(!((L[w.w]||0)+hier>=w.m-1e-6))return log(z,H,nr,w,0,'no_stock');var ml=Math.min(hier,w.m),mr=r2(w.m-ml);if(ml>0)loWeg(H,w.k,w.w,ml);if(mr>0&&L[w.w]!=null){L[w.w]=r2(L[w.w]-mr);if(L[w.w]<=0.004)delete L[w.w]}gold(z,g);H.ein+=g;return log(z,H,nr,w,1)}
 if(o==='betrieb'){if(H.betr.length>=MAXB)return log(z,H,nr,w,0,'too_many');if(H.betr.some(function(b){return b.id===w.id}))return log(z,H,nr,w,0,'twice');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');
  H.betr.push({id:w.id,k:w.k,typ:w.typ,name:w.name||w.typ,ertrag:w.ertrag,aus:w.aus.map(function(e){return[e[0],r2(e[1])]}),liefer:100,tag:tagVon(z),preis:g});if(PM13&&G(w.ant,1,99))H.betr[H.betr.length-1].ant=w.ant;H.aus+=g;return log(z,H,nr,w,1)}
 if(o==='liefer'){var b=H.betr.filter(function(x){return x.id===w.id})[0];if(!b)return log(z,H,nr,w,0,'no_business');b.liefer=w.liefer;return log(z,H,nr,w,1)}
 if(o==='mangel'){if(H.vst.length>=MAXV)return log(z,H,nr,w,0,'too_many');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');H.vst.push({id:w.id,k:w.k,w:w.w,bis:w.bis,m:r2(w.m),preis:g});if(PM13)H.vst[H.vst.length-1].dk=1;H.aus+=g;return log(z,H,nr,w,1)}
 if(OPS_B.indexOf(o)>=0)return befehlB(z,H,w,nr,o,g);
 if(o==='beute'){var i=-1;H.vst.forEach(function(v,j){if(v.id===w.id)i=j});if(i<0)return log(z,H,nr,w,0,'no_cache');if(PM13&&H.vst[i].dk){var vp=H.vst[i].preis,tr=topf(H,tagVon(z));g=Math.min(g,Math.floor(vp*DECKEL),vp+tr);if(g>vp)H.tp=[tagVon(z),tr-(g-vp)];w={op:o,id:w.id,gold:g}}H.vst.splice(i,1);gold(z,g);H.ein+=g;return log(z,H,nr,w,1)}
 return null}
// PM13: Ware auf gemietete Karren laden, Miete sofort
function karren(z,H,w,nr,g){var F=H.fa||[],n=w.n;F.forEach(function(f){n+=f.n});if(n>KARREN)return log(z,H,nr,w,0,'no_cart');if(F.some(function(f){return f.id===w.id}))return log(z,H,nr,w,0,'twice');
 if(!(loHat(H,w.von,w.w)>=w.m-1e-6))return log(z,H,nr,w,0,'no_stock');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');loWeg(H,w.von,w.w,Math.min(w.m,loHat(H,w.von,w.w)));
 (H.fa||(H.fa=[])).push({id:w.id,von:w.von,k:w.k,w:w.w,m:r2(w.m),n:w.n,an:Math.max(tagVon(z)+1,w.an)});H.aus+=g;return log(z,H,nr,w,1)}
// N16b: Rechte (bezahlt beim Setzen), Maut abholen, Rückgabe, Kredite (Summe beim Ausleihen weg, am Ende Rückzahlung mit Zins oder Pfand)
function befehlB(z,H,w,nr,o,g){var R=H.rec||(H.rec=[]),K=H.kred||(H.kred=[]);
 if(o==='recht'){if(R.length>=MAXR)return log(z,H,nr,w,0,'too_many');if(R.some(function(r){return r.id===w.id}))return log(z,H,nr,w,0,'twice');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');
  R.push({id:w.id,k:w.k,art:w.art,w:w.w||'',bis:w.bis,m:w.art==='gziel'?r2(+w.m||0):0,ab:tagVon(z),preis:g,gold:0});H.aus+=g;return log(z,H,nr,w,1)}
 var r=R.filter(function(x){return x.id===w.id})[0];
 if(o==='einzug'){gold(z,g);H.ein+=g;if(r)r.gold+=g;return log(z,H,nr,w,1)}   // Maut auch nach Ablauf des Rechts abholbar
 if(o==='zurueck'){if(!r)return log(z,H,nr,w,0,'no_right');R.splice(R.indexOf(r),1);g=Math.min(g,r.preis|0);gold(z,g);H.aus-=g;return log(z,H,nr,w,1)}
 if(o==='kredit'){if(K.length>=MAXK)return log(z,H,nr,w,0,'too_many');if(K.some(function(x){return x.id===w.id}))return log(z,H,nr,w,0,'twice');if(!gold(z,-g))return log(z,H,nr,w,0,'no_gold');
  K.push({id:w.id,k:w.k,an:w.an,typ:w.typ||'',name:w.name,summe:g,zins:w.zins,bis:w.bis,risiko:w.risiko,ertrag:w.ertrag,aus:w.aus.map(function(e){return[e[0],r2(e[1])]}),tag:tagVon(z)});if(PM13&&G(w.ant,1,99))K[K.length-1].ant=w.ant;H.aus+=g;return log(z,H,nr,w,1)}
 return null}
// Fällt der Kredit aus? Fest aus der Kennung (gleich auf jedem Gerät), Wahrscheinlichkeit risiko %
function faellt(x){var h=Math.imul(x.id^0x5bd1e995,0x9e3779b1)>>>0;h^=h>>>15;h=Math.imul(h,0x85ebca6b)>>>0;h=(h^(h>>>13))>>>0;return(h%100)<x.risiko}
function abrechnenB(H,tg,t0){var R=H.rec,K=H.kred,g=0;
 if(R&&R.length){R.forEach(function(r){if(r.art!=='gziel'||!(r.m>0))return;var d=Math.min(tg,r.bis)-Math.max(t0,r.ab);if(d>0)loDazu(H,r.k,r.w,r.m*d)});H.rec=R.filter(function(r){return r.bis>tg})}
 if(K&&K.length){var B=[];K.forEach(function(x){if(x.bis>tg){B.push(x);return}var e={id:x.id,name:x.name,tag:x.bis,summe:x.summe,ok:1,gold:0,pfand:''};
   if(faellt(x)){e.ok=0;if(H.betr.length<MAXB){var amt=x.an==='herr';H.betr.push({id:x.id,k:x.k,typ:amt?'office':x.typ||'business',name:amt?'Office: '+x.name:x.name,ertrag:x.ertrag,aus:amt?[]:x.aus,liefer:100,tag:x.bis,preis:0,pfand:1});if(x.ant&&!amt)H.betr[H.betr.length-1].ant=x.ant;e.pfand=amt?'office':'business'}}
   else{e.gold=Math.floor(x.summe*(100+x.zins)/100);g+=e.gold}(H.klog||(H.klog=[])).push(e);if(H.klog.length>8)H.klog.shift()});H.kred=B}
 return g}
// Spieltage abrechnen: Ertrag × Liefermenge in die Kasse, zurückgehaltene Ware ins Lager; abgelaufene Verstecke (zurück im Markt) fallen weg
function abrechnen(z){var H=z.heb;if(!H)return false;if(!PM13&&(H.lo||H.fa))loAuf(H);var tg=tagVon(z);if(tg<=H.tag){if(tg<H.tag)H.tag=tg;return false}var d=Math.min(MAXT,tg-H.tag),g=0,t0=H.tag;H.tag=tg;
 H.betr.forEach(function(b){g+=Math.round(b.ertrag*b.liefer/100*d);if(b.liefer<100)b.aus.forEach(function(e){loDazu(H,b.k,e[0],e[1]*(100-b.liefer)/100*d*(PM13&&b.ant?b.ant/100:1))})});
 if(PM13&&H.fa){H.fa=H.fa.filter(function(f){if(f.an>tg)return true;loDazu(H,f.k,f.w,f.m);return false});if(!H.fa.length)delete H.fa}
 g+=abrechnenB(H,tg,Math.max(t0,tg-MAXT));   // N16b
 if(g>0){gold(z,g);H.ein+=g}var n0=H.vst.length;H.vst=H.vst.filter(function(v){return v.bis>tg});H.zaehler++;H.gestern={tag:tg,gold:g,tage:d,weg:n0-H.vst.length};return true}

// ── Spielstand und Fingerabdruck ──
function abdruck(H,f){f(-6161);f(H.tag|0);f(H.ein|0);f(H.aus|0);f(H.betr.length);H.betr.forEach(function(b){f(b.id|0);f(b.k|0);f(b.liefer|0);f(b.ertrag|0)});
 f(H.vst.length);H.vst.forEach(function(v){f(v.id|0);f(v.bis|0)});Object.keys(H.lager).sort().forEach(function(w){f(Math.round(H.lager[w]*100))});
 if((H.rec&&H.rec.length)||(H.kred&&H.kred.length)){f(-6162);(H.rec||[]).forEach(function(r){f(r.id|0);f(r.bis|0)});(H.kred||[]).forEach(function(x){f(x.id|0);f(x.bis|0);f(x.summe|0)})}
 if(H.tp){f(-6164);f(H.tp[0]);f(H.tp[1])}
 if(H.lo||H.fa){f(-6163);Object.keys(H.lo||{}).sort().forEach(function(k){f(k|0);Object.keys(H.lo[k]).sort().forEach(function(w){f(Math.round(H.lo[k][w]*100))})});(H.fa||[]).forEach(function(x){f(x.id|0);f(x.k|0);f(x.an|0);f(Math.round(x.m*100))})}}   // PM13; N16b, ohne Rechte und Kredite wie bisher
function ganz(o){return JSON.parse(JSON.stringify(o))}
function stand(H){var o=stand0(H);if(H.lo)o.lo=ganz(H.lo);if(H.fa)o.fa=ganz(H.fa);if(H.tp)o.tp=H.tp.slice();return o}
function stand0(H){return{format:STAND,zaehler:H.zaehler|0,tag:H.tag|0,lager:ganz(H.lager),betr:ganz(H.betr),vst:ganz(H.vst),ein:H.ein|0,aus:H.aus|0,rec:ganz(H.rec||[]),kred:ganz(H.kred||[]),klog:ganz(H.klog||[])}}
function ausStand(d){if(!d||d.format!==STAND||!G(d.tag,0,2147483647)||!d.lager||typeof d.lager!=='object'||!Array.isArray(d.betr)||d.betr.length>MAXB||!Array.isArray(d.vst)||d.vst.length>MAXV)return null;
 var L={},ok=true;Object.keys(d.lager).slice(0,MAXW).forEach(function(w){if(!S(w,40)||!Z(d.lager[w]))ok=false;else L[w]=d.lager[w]});
 if(!ok||!d.betr.every(function(b){return b&&G(b.id,1,2147483647)&&G(b.k,0,1048575)&&S(b.typ,40)&&G(b.ertrag,0,100000)&&G(b.liefer,0,100)&&Array.isArray(b.aus)&&b.aus.length<=4&&b.aus.every(function(e){return Array.isArray(e)&&S(e[0],40)&&Z(e[1])})})
  ||!d.vst.every(function(v){return v&&G(v.id,1,2147483647)&&G(v.k,0,1048575)&&S(v.w,40)&&G(v.bis,0,2147483647)}))return null;
 var H=neu(null);H.tag=d.tag;H.zaehler=d.zaehler|0;H.lager=L;H.ein=d.ein|0;H.aus=d.aus|0;
 H.betr=d.betr.map(function(b){return{id:b.id,k:b.k,typ:b.typ,name:S(b.name,60)?b.name:b.typ,ertrag:b.ertrag,aus:b.aus.map(function(e){return[e[0],e[1]]}),liefer:b.liefer,tag:b.tag|0,preis:b.preis|0}});
 H.vst=d.vst.map(function(v){return{id:v.id,k:v.k,w:v.w,bis:v.bis,m:+v.m||0,preis:v.preis|0}});
 // N16b: Rechte und Kredite (alte Stände ohne: leer)
 var rec=d.rec==null?[]:d.rec,kred=d.kred==null?[]:d.kred;if(!Array.isArray(rec)||rec.length>MAXR||!Array.isArray(kred)||kred.length>MAXK)return null;
 if(!rec.every(function(r){return r&&G(r.id,1,2147483647)&&G(r.k,0,1048575)&&RARTEN.indexOf(r.art)>=0&&G(r.bis,0,2147483647)&&Z(+r.m||0)})||
  !kred.every(function(x){return x&&G(x.id,1,2147483647)&&G(x.k,0,1048575)&&(x.an==='herr'||x.an==='betr')&&G(x.summe,1,GMAX)&&G(x.zins,0,100)&&G(x.risiko,0,100)&&G(x.bis,0,2147483647)&&G(x.ertrag,0,100000)&&Array.isArray(x.aus)}))return null;
 H.rec=rec.map(function(r){return{id:r.id,k:r.k,art:r.art,w:S(r.w,40)?r.w:'',bis:r.bis,m:+r.m||0,ab:r.ab|0,preis:r.preis|0,gold:r.gold|0}});
 H.kred=kred.map(function(x){return{id:x.id,k:x.k,an:x.an,typ:S(x.typ,40)?x.typ:'',name:S(x.name,60)?x.name:'?',summe:x.summe,zins:x.zins,bis:x.bis,risiko:x.risiko,ertrag:x.ertrag,aus:x.aus.slice(0,4).map(function(e){return[String(e[0]).slice(0,40),+e[1]||0]}),tag:x.tag|0}});
 H.klog=Array.isArray(d.klog)?d.klog.slice(-8).filter(function(e){return e&&typeof e==='object'}).map(function(e){return{id:e.id|0,name:String(e.name||'').slice(0,60),tag:e.tag|0,summe:e.summe|0,ok:e.ok?1:0,gold:e.gold|0,pfand:String(e.pfand||'').slice(0,10)}}):[];
 // PM13: nur vorhanden, wenn der Stand mit ?pm13=1 gespielt wurde; Unlesbares fällt still weg
 d.betr.forEach(function(b,i){if(G(b.ant,1,99))H.betr[i].ant=b.ant});d.vst.forEach(function(v,i){if(v.dk)H.vst[i].dk=1});kred.forEach(function(x,i){if(G(x.ant,1,99))H.kred[i].ant=x.ant});
 if(Array.isArray(d.tp)&&G(d.tp[0],0,2147483647)&&G(d.tp[1],0,TOPF))H.tp=[d.tp[0],d.tp[1]];
 if(d.lo&&typeof d.lo==='object')Object.keys(d.lo).forEach(function(k){var o=d.lo[k];if(!/^\d{1,7}$/.test(k)||!o||typeof o!=='object')return;Object.keys(o).forEach(function(w){if(!S(w,40)||!Z(o[w])||!(o[w]>0))return;if(!H.lo)H.lo={};(H.lo[k]||(H.lo[k]={}))[w]=o[w]})});
 if(Array.isArray(d.fa)){var F=d.fa.filter(function(f){return f&&G(f.id,1,2147483647)&&G(f.k,0,1048575)&&G(f.von,0,1048575)&&S(f.w,40)&&Z(f.m)&&G(f.n,1,KARREN)&&G(f.an,0,2147483647)}).slice(0,KARREN);if(F.length)H.fa=F.map(function(f){return{id:f.id,von:f.von,k:f.k,w:f.w,m:f.m,n:f.n,an:f.an}})}
 return H}

// ── Haken in weltkern.js (bauSenden): Spieltage abrechnen, Meldung nur bei Änderung ──
var WK={letzt:''};
function meld(z){var o=meld0(z);if(PM13){o.lo=ganz(z.heb.lo||{});o.fa=ganz(z.heb.fa||[]);o.topf=topf(z.heb,tagVon(z))}return o}
function meld0(z){var H=z.heb;return{tag:tagVon(z),zaehler:H.zaehler,lager:ganz(H.lager),betr:ganz(H.betr),vst:ganz(H.vst),log:H.log.slice(-6),ein:H.ein,aus:H.aus,rec:ganz(H.rec||[]),kred:ganz(H.kred||[]),klog:ganz(H.klog||[]),gestern:H.gestern||null,gold:z.bau?z.bau.gold|0:0}}
function weltkern(hol,post){var z=hol();if(!z||!z.heb){if(WK.letzt){WK.letzt='';post({art:'hebel',meld:null})}return}if(!AUS)abrechnen(z);
 var key=z.heb.zaehler+':'+tagVon(z);if(key!==WK.letzt){WK.letzt=key;post({art:'hebel',meld:meld(z)})}}

var API={PM13:PM13,KARREN:KARREN,JE:JE,DECKEL:DECKEL,JETAG:JETAG,TOPF:TOPF,AUS:AUS,AUS_B:AUS_B,OPS_B:OPS_B,RARTEN:RARTEN,faellt:faellt,ARTEN:ARTEN,OPS:OPS,MAXB:MAXB,MAXV:MAXV,TAG:TAG,neu:neu,befehl:befehl,abrechnen:abrechnen,abdruck:abdruck,stand:stand,ausStand:ausStand,meld:meld,weltkern:weltkern,_wk:WK};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3HEBEL=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
