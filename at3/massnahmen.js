// WAS DIE DATEI TUT: Die Verbesserungen im Weltkern (AT3 Schritt FI7, FINANZEN_FAHRPLAN.md „What We Could Do“, Schnittstelle Teil 3): AT3MASSNAHMEN. Zehn kleine Einfälle von Silvius,
// vom Spieler ausgelöst, mit Laufzeit, Preis, Nebenwirkung, Ruhezeit und Messung. Nur Rechnung, nichts zu sehen (Karten und Szenen bringt FI8). Zahlen in daten/massnahmen.json.
// · hebel(z, Stelle, wert): die eine Zeile in barde.js, waffenstand.js, maler.js (zwei Stellen), diebe.js, totenfans.js (zwei Stellen) und schmied.js. Ohne laufenden Einfall kommt genau wert zurück
//   (dieselbe Zahl, dasselbe Feld), die Dateien rechnen dann Punkt für Punkt wie vorher. Stellen: musik.chancen [Münze, Beschimpfung, Spucke] · stand.schild · maler.schild (Ruhmfaktor) · maler.skizze 0|1 ·
//   diebe.griffe · tote.muenze (Hundertstel) · tote.andrang (Tausendstel Besucher) · grom.grenze (Gold für Material am Tag; „deckel“: höchstens die Hälfte dessen, was er an den fünf Tagen davor im Mittel ausgab).
// · Regeln: je Quelle höchstens einer, zusammen höchstens drei, nach dem Ende hat die Quelle fünf Tage Ruhe. Laufzeit = Tage × 12.000 Ticks ab dem Befehl. Nebenwirkungen laufen nur über die Hebel,
//   also über die vorhandenen Regeln der Quelldatei (Münzchance, Beutel, Feilschen, Ruf, Prügel, Andrang), nie über einen eigenen Abzug.
// · Gold ändert diese Datei nur für den Preis: einmal beim Befehl (schale), je Tag genau einmal (bezahlen, der erste Tag beim Befehl) oder je verkauftem Bild (rahmen,
//   abgerechnet am Tageswechsel und am Ende). Reicht das Gold nicht, beginnt der Einfall nicht; fehlt der Tageslohn, endet er. Bezahltes bleibt bezahlt. Im Kassenbuch steht es unter 'massnahme'.
// · Befehle: fiMassnahme {q, id} · fiStopp {q, id}; jeder gilt je q genau einmal (die letzten 32 q). Stopp: der Nutzen endet sofort, die Nebenwirkung beginnt ab jetzt in voller Länge, die Ruhe auch.
// · Messung: vor = Mittel der Quelle an den fünf vollen Tagen davor, nach = Mittel während der Laufzeit, beides aus dem Kassenbuch (Topf und Schalen kommen einen Tag später in die Kasse: verzug).
// · Spielstand z.fi.m (im Kassenbuch, nicht im Fingerabdruck): {v, L:[{q, id, ab, bis, nb: Ende der Nebenwirkung, vor, z: bezahlte Tage, vk: Bilder beim letzten Abrechnen, s: gestoppt, h0, nach}],
//   R:{Quelle: Tick, bis zu dem sie ruht}, q:[letzte 32], A:[letzte zehn beendete {id, quelle, ab, bis, vor, nach, stopp}], t: Tick des letzten Blicks}. Ein kaputtes Feld beginnt still neu.
// · Notausschalter ?fi=0, ?fi7=0: Datei wird nicht geladen, hebel ist dann nirgends da, z.fi.m bleibt unberührt liegen. Laufende Einfälle ruhen: Beim nächsten Blick mit Schalter an wird alles um die
//   verpasste Zeit verschoben (t). Kerne: nur Weltkern und Node. Kosten: hebel ohne Einfall zwei Vergleiche, schritt einmal je Spielstunde und nur, wenn z.fi.m da ist.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports, SUCH=root.location&&root.location.search||'', AUS=/[?&]fi[17]?=0(?![0-9])/.test(SUCH);
var TAG=12000, STD=500, V=1, M31=2147483647, MAXQ=32, MAXA=10, MAXL=8;
var DAT=null, EIN=null, FEHL=0;
function D(){if(DAT||FEHL>2)return DAT;try{if(NODE)DAT=require('./daten/massnahmen.json');else{var x=new XMLHttpRequest();x.open('GET','daten/massnahmen.json'+SUCH,false);x.send();DAT=JSON.parse(x.responseText)}}catch(e){FEHL++;DAT=null;if(root.console)console.warn('Ideas:',e)}
 if(DAT){EIN={};DAT.einfaelle.forEach(function(d){EIN[d.id]=d})}return DAT}
function KB(){return root.AT3KASSENBUCH||(NODE?require('./kassenbuch.js'):null)}
function ganz(v,min){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=M31}
function tagVon(t){return Math.floor(t/TAG)}
function rund2(x){return Math.round(x*100)/100}

// ── Spielstand ──
function neu(z){return{v:V,L:[],R:{},q:[],A:[],t:z.tick}}
function heil(m){if(!m||m.v!==V||!Array.isArray(m.L)||m.L.length>MAXL||!m.R||typeof m.R!=='object'||Array.isArray(m.R)||!Array.isArray(m.q)||m.q.length>MAXQ||!Array.isArray(m.A)||m.A.length>MAXA||!ganz(m.t,0))return false;var k,i,e;
 for(i=0;i<m.L.length;i++){e=m.L[i];if(!e||typeof e.id!=='string'||e.id.length>24||typeof e.q!=='string'||!ganz(e.ab,0)||!ganz(e.bis,e.ab)||!ganz(e.nb,e.bis)||!ganz(e.z|0,0)||!ganz(e.vk|0,0)||!(e.vor==null||typeof e.vor==='number')||!(e.h0==null||Array.isArray(e.h0)&&e.h0.length===2&&ganz(e.h0[0],0)&&ganz(e.h0[1],0))||!(e.nach==null||typeof e.nach==='number'))return false}
 for(k in m.R)if(k.length>24||!ganz(m.R[k],0))return false;
 return m.q.every(function(x){return typeof x==='string'&&x.length<=40})&&m.A.every(function(a){return a&&typeof a.id==='string'&&a.id.length<=24})}
function mVon(z,anlegen){var F=z&&z.fi;if(!F)return null;var m=F.m;if(m&&m.v===V&&m.L)return m;if(!anlegen)return null;return F.m=neu(z)}
// Nach dem Laden (kern.js ausStand): kaputt beginnt still neu; wurde ohne diese Datei weitergespielt (?fi=0), ruhte alles so lange
function geladen(z){var F=z&&z.fi;if(AUS||!F||F.m==null)return;var ok=false;try{ok=heil(F.m)}catch(e){ok=false}if(!ok){delete F.m;return}ruhen(z,F.m)}
function ruhen(z,m){var g=z.tick-m.t,k;if(g<=2*STD){if(g<0)m.t=z.tick;return}g-=STD;m.L.forEach(function(e){e.ab+=g;e.bis+=g;e.nb+=g});for(k in m.R)m.R[k]+=g;m.t=z.tick}

// ── Die Zeile in den Quelldateien ──
function wende(h,w,e){if(h.art==='deckel'){if(typeof w!=='number')return w;return e.vor==null?Math.floor(w*h.wert):Math.min(w,Math.floor(e.vor*h.wert))}      // höchstens dieser Anteil vom Mittel der Tage davor (ohne Mittel: vom Wert)
 if(h.art==='plus'){if(!Array.isArray(w))return w;return w.map(function(x,i){var y=x+(h.wert[i]||0);return h.min&&y<h.min[i]?h.min[i]:y})}
 if(h.art==='mal'){if(typeof w!=='number')return w;var r=w*h.wert;if(h.rund==='rund')r=Math.round(r);else if(h.rund==='ab')r=Math.floor(r);return h.min!=null&&r<h.min?h.min:r}
 return h.art==='setze'?h.wert:w}
function hebel(z,stelle,wert){var F=z&&z.fi,m=F&&F.m,L=m&&m.L;if(!L||!L.length||AUS||!D())return wert;var t=z.tick,i,e,d,h;
 for(i=0;i<L.length;i++){e=L[i];d=EIN[e.id];if(!d||t<e.ab)continue;h=t<e.bis?d.hebel:t<e.nb?d.neben&&d.neben.hebel:null;h=h&&h[stelle];if(h)wert=wende(h,wert,e)}
 return wert}

// ── Kasse und Buch ──
function zahle(z,g){var b=z.bau;if(!b||!(g>0)||b.gold<g)return false;b.gold-=g;b.zaehler=(b.zaehler|0)+1;return true}
function heute(z,d){var h=z.fi.h[d.quelle];return h?h[d.mass==='aus'?1:0]:0}
// Mittel der Quelle an den vollen Tagen davor (höchstens vorTage), null ohne vollen Tag
function vorher(z,d){var K=KB();if(!K)return null;var n=DAT.regeln.vorTage,L=K.tage(z,n+1),s=0,c=0,i,e;for(i=0;i<L.length-1;i++){e=L[i].q[d.quelle];s+=e?e[d.mass==='aus'?1:0]:0;c++}return c?rund2(s/c):null}
function seit(z,d,h0){var K=KB();if(!K||!h0)return null;var L=K.tage(z,60),s=-h0[1],i,e;for(i=0;i<L.length;i++)if(L[i].tag>=h0[0]){e=L[i].q[d.quelle];s+=e?e[d.mass==='aus'?1:0]:0}return s}
function bilder(z){return z.ml&&z.ml.zahl?z.ml.zahl.verk|0:0}

// ── Ablauf ──
function laeuft(e,t){return t<e.bis}
// Preis je Bild: so viele Bilder seit dem letzten Abrechnen, höchstens was in der Kasse liegt
function rahmen(z,e,d){var n=bilder(z)-e.vk;e.vk=bilder(z);if(n>0&&z.bau){var g=Math.min(Math.max(0,z.bau.gold),n*d.preis.gold);if(g>0)zahle(z,g)}}
// Der Nutzen endet jetzt (von selbst oder mit Stop it): Nebenwirkung und Ruhe beginnen
function ende(z,m,e,d,stopp){var t=z.tick;if(stopp){e.s=1;e.bis=t;e.nb=t+((d.neben&&d.neben.tage)|0)*TAG}e.f=1;if(d.preis.je==='bild')rahmen(z,e,d);m.R[d.quelle]=e.bis+DAT.regeln.ruhe*TAG}
function ablage(m,e,d){m.A.push({id:e.id,quelle:d.quelle,ab:tagVon(e.ab),bis:tagVon(e.bis),vor:e.vor,nach:e.nach==null?null:e.nach,stopp:e.s?1:0});if(m.A.length>MAXA)m.A.splice(0,m.A.length-MAXA)}
function weiter(z,m){var t=z.tick,i,e,d,v,k;
 for(i=0;i<m.L.length;i++){e=m.L[i];d=EIN[e.id];if(!d){m.L.splice(i--,1);continue}v=(d.verzug|0)*TAG;
  if(!e.f){
   if(d.preis.je==='tag'){var soll=Math.min(d.tage,Math.floor((Math.min(t,e.bis-1)-e.ab)/TAG)+1);while((e.z|0)<soll){if(zahle(z,d.preis.gold))e.z=(e.z|0)+1;else{ende(z,m,e,d,1);break}}}
   if(!e.f&&d.preis.je==='bild'&&t%TAG===0)rahmen(z,e,d);
   if(!e.f&&t>=e.bis)ende(z,m,e,d,0)}
  if(!e.h0&&t>=e.ab+v)e.h0=[z.fi.d,heute(z,d)];
  if(e.f&&e.nach===undefined&&t>=e.bis+v){var s=seit(z,d,e.h0),n=(e.bis-e.ab)/TAG;e.nach=s==null||n<=0?null:rund2(s/n)}
  if(e.f&&e.nach!==undefined&&t>=e.nb){ablage(m,e,d);m.L.splice(i--,1)}}
 for(k in m.R)if(m.R[k]<=t)delete m.R[k]}
// Einmal je Spielstunde (kern.js, nur wenn z.fi.m da ist)
function schritt(z){var m=mVon(z);if(AUS||!m||!z.fi.h)return;if(!m.L.length){var k,r=0;for(k in m.R){r=1;break}if(!r){m.t=z.tick;return}}if(!D())return;ruhen(z,m);m.t=z.tick;weiter(z,m)}

// Warum es gerade nicht geht: '' = geht. running (die Quelle hat schon einen), three (drei laufen), rest (Quelle ruht), gold (Preis nicht in der Kasse), off
function grund(z,m,d){if(AUS||!z||!z.fi||!z.bau)return'off';var t=z.tick,n=0,i,e,x;
 if(m)for(i=0;i<m.L.length;i++){e=m.L[i];if(!laeuft(e,t))continue;n++;x=EIN[e.id];if(x&&x.quelle===d.quelle)return'running'}
 if(m&&m.R[d.quelle]>t)return'rest';if(n>=DAT.regeln.zusammen)return'three';
 if(d.preis.je!=='bild'&&d.preis.gold>0&&z.bau.gold<d.preis.gold)return'gold';return''}
function okQ(q){return typeof q==='string'?q.length>0&&q.length<=40:ganz(q,0)}
function befehl(z,art,w){if(AUS||!z||!z.fi||!z.bau||!w||!D())return 0;var m=mVon(z,1),q=String(w.q),d=EIN[w.id],t=z.tick,i,e;
 if(m.q.indexOf(q)>=0)return 0;m.q.push(q);if(m.q.length>MAXQ)m.q.splice(0,m.q.length-MAXQ);
 if(!Object.prototype.hasOwnProperty.call(EIN,w.id)||!d)return 0;ruhen(z,m);m.t=t;weiter(z,m);
 if(art==='fiMassnahme'){if(grund(z,m,d))return 0;
  if(d.preis.je!=='bild'&&d.preis.gold>0&&!zahle(z,d.preis.gold))return 0;
  e={q:q,id:d.id,ab:t,bis:t+d.tage*TAG,nb:t+(d.tage+((d.neben&&d.neben.tage)|0))*TAG,vor:vorher(z,d),z:d.preis.je==='tag'?1:0,vk:bilder(z)};if(!(d.verzug|0))e.h0=[z.fi.d,heute(z,d)];
  m.L.push(e);return 1}
 if(art==='fiStopp'){for(i=0;i<m.L.length;i++){e=m.L[i];if(e.id===d.id&&!e.f&&laeuft(e,t)){ende(z,m,e,d,1);weiter(z,m);return 1}}return 0}
 return 0}

// ── Schnittstelle ──
// Eine Karte wie in finanzen/buch.js (FI2): gewinn = Gold je Tag (gemessen, sonst geschätzt, null = keine Zahl), preis = Gold, neben = Kennung der Nebenwirkung, geht = 1 oder der Grund
function zeile(z,m,d){var g=grund(z,m,d),M=d.gemessen,r={id:d.id,name:d.name,quelle:d.quelle,tage:d.tage,gewinn:M?M.gewinn:d.geschaetzt.gewinn,preis:d.preis.gold,preisJe:d.preis.je,neben:d.neben.id,nebenTage:d.neben.tage|0,gemessen:M?1:0,geht:g||1};
 if(M)r.zahlen={rest:M.rest,ohne:M.ohne,pm:M.pm,preis:M.preis,danach:M.danach,kasse:M.kasse,neben:M.neben||null};else if(d.geschaetzt.text)r.text=d.geschaetzt.text;
 if(g==='rest')r.frei=tagVon(m.R[d.quelle])+1;return r}
function liste(z,quelle){if(AUS||!D())return[];var m=mVon(z);return DAT.einfaelle.filter(function(d){return !quelle||d.quelle===quelle}).map(function(d){return zeile(z,m,d)})}
function laufend(z){var m=mVon(z);if(AUS||!m||!m.L.length||!D())return[];var t=z.tick,R=[];
 m.L.forEach(function(e){var d=EIN[e.id];if(!d)return;if(!laeuft(e,t)&&t>=e.nb)return;R.push({q:e.q,id:e.id,quelle:d.quelle,ab:tagVon(e.ab),bis:tagVon(e.bis),neben:tagVon(e.nb),vor:e.vor,phase:laeuft(e,t)?'laeuft':'neben',abT:e.ab,bisT:e.bis,nebenT:e.nb,stopp:e.s?1:0})});return R}
function akte(z){var m=mVon(z);return m?JSON.parse(JSON.stringify(m.A)):[]}
// Frage aus dem Hauptkern: kern.kassenbuch({was:'einfaelle', id: Quelle}) → {liste, laufend, akte, regeln, ruhe:{Quelle: erster freier Tag}}
function daten(z,o){if(AUS||!z||!z.fi||!D())return null;var m=mVon(z),R={},k;if(m)for(k in m.R)if(m.R[k]>z.tick)R[k]=tagVon(m.R[k])+1;
 return{liste:liste(z,o&&o.id?String(o.id):''),laufend:laufend(z),akte:akte(z),regeln:JSON.parse(JSON.stringify(DAT.regeln)),ruhe:R}}

var ARTEN={fiMassnahme:function(w){return !!w&&typeof w==='object'&&okQ(w.q)&&typeof w.id==='string'&&w.id.length>0&&w.id.length<=24},fiStopp:function(w){return ARTEN.fiMassnahme(w)}};
var K={AUS:AUS,ARTEN:ARTEN,liste:liste,hebel:hebel,laufend:laufend,akte:akte,daten:daten,befehl:befehl,schritt:schritt,geladen:geladen,einfaelle:function(){return D()?JSON.parse(JSON.stringify(DAT.einfaelle)):[]}};
if(NODE)module.exports=K;if(!AUS)root.AT3MASSNAHMEN=K;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
