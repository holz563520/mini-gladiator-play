// WAS DIE DATEI TUT: Der Ring für Tierturniere (Schritt TK2, TIERTURNIER_FAHRPLAN.md; self.AT3TIERRING). Ein ernster Kampf Tier gegen Tier derselben Art, nur Rechnung, keine Oberfläche:
// Hunde mit Wölfen, Katzen und Bären. Gekämpft wird mit den vorhandenen Attacken (fangtier.js und die Tierdateien, alle unverändert), neu ist nur, wann der Kampf endet.
// Läuft im Kampfkern (kampfkern.js KK.tierring, Auftrag 'tierring') und im Kampffenster (Dateien laden, dann lauf(auftrag)).
//
// Schnittstelle (fest, siehe Fahrplan):
//  kann(sorte, form) → 0|1, form 'tier'|'mann'. Gilt für das, was geladen ist; KK.tierring({frage:'kann', sorte, form}) lädt vorher nach
//  rechne({seed, sorte, form, a, b, tuch:[a, b], halt}) → {sieger:0|1|-1, zeit, ende:'tuch'|'aufgabe'|'tot'|'zeit' (TK5, TK6: 'schub', 'ko'), a:{hp, tot, lern}, b:{hp, tot}}
//   a, b = {key, klasse, sorte, seed, stufe, hp} wie tieruebung.js, aber hp 1–100 ohne Untergrenze · tuch 45|35|25|15|0 je Seite, fehlt es: 35, 0 = kein Handtuch
//   halt = Sekunde, in der der Spieler (immer Seite a) sein Handtuch selbst warf, oder null. Den Wert liefert lauf().wirf()
//   lern = Gelerntes, das der Kampf selbst mitbringt (nur Hähne, TK6), sonst null. Was Hund, Katze und Bär lernen, rechnet tiertraining.js aus Sieg oder Niederlage
//  lauf(auftrag) → derselbe Kampf in Schritten zum Zeichnen: b, ende(), schritt(n), mal(f), ergebnis() wie tieruebung.js, dazu wirf() → Sekunde für halt (null, wenn schon Schluss war) und stand() → {zeit, hp:[a, b], tuch:[a, b]}
//  klassen(auftrag), dateien(auftrag) = was der Lader vorher braucht · zusatz(sorte, form) = Datei einer Art, die nicht hier steht
//
// Ende, in dieser Reihenfolge nach jedem Sechzigstel: Ein Tier ist tot (tot), unterwirft sich oder flieht (aufgabe) · eines fällt unter seine Grenze (tuch) ·
// der Spieler wirft (tuch) · nach 120 s (zeit).
// Trifft es beide im selben Schritt oder läuft die Uhr ab, gewinnt das gesündere; sieger -1 gibt es nur, wenn beide tot oder genau gleich gesund sind.
// Handtuch: Startet ein Tier verletzt, liegt seine Grenze mindestens 15 Punkte unter seiner Gesundheit. Mit Handtuch ab 25 stirbt es nie: Der eine Biss, der aus 25 gleich 0 machen würde, lässt ihm den letzten Rest.
// Bei 15 fliegt es manchmal zu spät (gemessen 2 % der Hunde), ohne Handtuch ist der Tod echt. Kein Tier verliert ein Körperteil.
//
// Weitere Arten melden sich an, ohne diese Datei zu ändern: AT3TIERRING.art[sorte] (TK5 rind, TK6 hahn) oder AT3TIERRING.art.mann (TK7) =
//  {start(b), schritt(b), ende(b)}: nach dem Aufbau, nach jedem Schritt, und ende(b) → null (weiter) oder {ende, sieger}; fehlt ende oder gibt es undefined zurück, gelten die Regeln oben.
//  b.ring = {w, a, b, sorte, form, n (Sechzigstel), tuch:[Grenzen], ende, sieger}
//  Wahlweise: klassen:[Namen aus fangtier.js], dateien:[], einheit:'bull', bau(w) → fertiger Kampf (dann setzt die Art auch die Gesundheit), gesund(a), raus(a), sek, ergebnis(b, e) → e
// Kosten: nichts, bis der erste Ringkampf kommt. Kein Eingriff in M.fixedStep, gerechnet wird nur innerhalb des Aufrufs. Notausschalter ?tk2=0 und ?tk=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]tk2?=0(?![0-9])/.test(root.location.search||''));
var SEK=120,VORGABE=35,ABSTAND=15,SICHER=25,REST=.01,BLUT=17;      // REST, BLUT: so viel bleibt einem Tier mit Handtuch ab SICHER immer (verblutet wird bei 14 und 16, hund.js, baer-kampf.js, katze-kampf.js)
var EIGEN={hund:{einheit:'dog',klassen:['hund','wolf']},katze:{einheit:'cat',klassen:['katze']},baer:{einheit:'bear',klassen:['baer']}};
var ZUSATZ={rind:'at3/tierring/rind',hahn:'at3/tierring/hahn',mann:'at3/tierring/mann'};
var ART={};
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function schluessel(sorte,form){return form==='mann'?'mann':sorte}
function finde(sorte,form){var k=schluessel(sorte,form);return hat(ART,k)?ART[k]:hat(EIGEN,k)?EIGEN[k]:null}
function kann(sorte,form){if(AUS||form!=='tier'&&form!=='mann')return 0;var A=finde(sorte,form);return A&&(!A.kann||A.kann(sorte,form))?1:0}
function zusatz(sorte,form){var k=schluessel(sorte,form);return hat(ZUSATZ,k)&&!hat(ART,k)?ZUSATZ[k]:null}
function art(w){if(AUS)throw new Error('tierring.js ist aus (?tk2=0)');var f=w.form||'tier';if(!kann(w.sorte,f))throw new Error('tierring: '+w.sorte+' ('+f+') kann noch nicht in den Ring');return finde(w.sorte,f)}
function klemme(x,lo,hi){return Math.max(lo,Math.min(hi,x))}
function startHp(t){return t.hp==null?100:klemme(+t.hp||0,1,100)}
function gesund(a){return a.dog?root.DOG.health(a):a.bear?root.BAER.K.health(a):a.katze?root.KATZE.K.health(a):root.STIER.K.health(a)}
function raus(a){return !!(a.submit||a.fled||a.fleeing||a.aufgabe||a.surrendered)}
function wurf(w,i){var t=w.tuch&&w.tuch[i];return t==null?VORGABE:Math.max(0,+t||0)}
function linie(w,i){var t=wurf(w,i),x=i?w.b:w.a;return t&&!Array.isArray(x)?Math.max(2,Math.min(t,startHp(x)-ABSTAND)):0}

function boden(o,k,min){var v=Math.max(min,+o[k]);Object.defineProperty(o,k,{configurable:true,enumerable:true,get:function(){return v},set:function(x){v=x>min?x:min}})}
function setze(a,hp,sicher){if(hp<100)for(var p in a.max)a.tissue[p]=a.max[p]*hp/100;
 if(sicher){['kopf','hals','brust'].forEach(function(p){boden(a.tissue,p,a.max[p]*REST)});boden(a,'blood',BLUT)}}
function einheit(A,t,key){var F=root.AT3FANGTIER;if(A.klassen.indexOf(F.NAME[t.klasse])<0)throw new Error('tierring: '+t.klasse+' passt nicht zur Sorte');
 var D=F.erzeuge({klasse:t.klasse,sorte:t.sorte,seed:t.seed,stufe:t.stufe}).g;D.id=String(D.id||'t')+'-'+key;      // Geschwister aus demselben Seed bleiben unterscheidbar
 return{kind:A.einheit,key:key,row:'front',D:D}}
function bau(w){var A=art(w),F=root.AT3FANGTIER,b,von=function(k){return b.actors.find(function(x){return x.unitKey===k})};
 if(A.bau)b=A.bau(w);else{if(!F)throw new Error('tierring: fangtier.js fehlt');b=F.bau({blue:[einheit(A,w.a,'a')],red:[einheit(A,w.b,'b')],title:'The Ring'},w.seed>>>0);
  setze(von('a'),startHp(w.a),wurf(w,0)>=SICHER);setze(von('b'),startHp(w.b),wurf(w,1)>=SICHER)}
 b.ring={w:w,art:A,sorte:w.sorte,form:w.form||'tier',a:von('a'),b:von('b'),n:0,tuch:[linie(w,0),linie(w,1)],ende:null,sieger:-1};if(A.start)A.start(b);if(w.halt!=null&&bild(w.halt)<=0)schluss(b,'tuch',1);return b}

function schluss(b,ende,sieger){var R=b.ring;R.ende=ende;R.sieger=sieger;b.ende={winner:sieger,at:b.time,timeout:ende==='zeit'}}
function bild(sek){return Math.round(+sek*60)}
function besser(x,y){return x===y?-1:x>y?0:1}
function pruefe(b){var R=b.ring,A=R.art,e=A.ende?A.ende(b):undefined;if(e)return schluss(b,e.ende,e.sieger);
 if(e===undefined){var g=A.gesund||gesund,f=A.raus||raus,t0=!!R.a.g.dead,t1=!!R.b.g.dead,o0=t0||f(R.a),o1=t1||f(R.b),h0=g(R.a),h1=g(R.b),u0=h0<R.tuch[0],u1=h1<R.tuch[1];
  // stirbt eines, während das andere eben aufgibt, gewinnt das lebende
  if(o0||o1)return schluss(b,t0||t1?'tot':'aufgabe',t0!==t1?(t0?1:0):o0&&o1?(t0?-1:besser(h0,h1)):o0?1:0);
  if(u0||u1)return schluss(b,'tuch',u0&&u1?besser(h0,h1):u0?1:0)}
 if(R.w.halt!=null&&R.n>=bild(R.w.halt))return schluss(b,'tuch',1);
 // b.ende ohne Schluss von hier: die Kampfdatei hat selbst aufgehört, dann läuft auch keine Zeit mehr
 if(R.n>=(A.sek||SEK)*60||b.ende)schluss(b,'zeit',e===undefined?besser(Math.round(h0),Math.round(h1)):-1)}
function takt(b){root.MG.fixedStep(1/60);b.ring.n++;if(b.ring.art.schritt)b.ring.art.schritt(b);pruefe(b)}
function ergebnis(b){var R=b.ring,g=R.art.gesund||gesund,E=function(a){var t=a.g.dead?1:0;return{hp:t?0:klemme(Math.round(g(a)),1,100),tot:t}},a=E(R.a),e;a.lern=null;
 e={sieger:R.sieger,zeit:Math.round(R.n/6)/10,ende:R.ende,a:a,b:R.b?E(R.b):null};return R.art.ergebnis?R.art.ergebnis(b,e)||e:e}

// Derselbe Kampf Schritt für Schritt (wie tieruebung.js lauf). Zufall und Kampfstand gelten nur während des Aufrufs, dazwischen steht alles wie vorher; mal(f) zeichnet mit eigenem Zufall
function lauf(w){var M=root.MG,S=M.s,z=(w.seed>>>0)^0x9e3779b9,rng=(w.seed>>>0)||1,b=null,TEILE=['stains','limbs','swings','floaters','shake'],F={stains:[],limbs:[],swings:[],floaters:[],shake:0},feld={battle:null,records:S.records,inventory:S.inventory};art(w);
 function zufall(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 function um(f,still){var mr=Math.random,alt={rng:S.rng,battle:S.battle,records:S.records,inventory:S.inventory},mf={},q=7;TEILE.forEach(function(k){mf[k]=M[k];M[k]=F[k]});S.rng=still?1:rng;Math.random=still?function(){q=q*16807%2147483647;return q/2147483647}:zufall;S.battle=feld.battle;S.records=feld.records;S.inventory=feld.inventory;
  try{return f()}finally{if(!still){rng=S.rng;TEILE.forEach(function(k){F[k]=M[k]});feld={battle:S.battle,records:S.records,inventory:S.inventory}}Math.random=mr;S.rng=alt.rng;S.battle=alt.battle;S.records=alt.records;S.inventory=alt.inventory;TEILE.forEach(function(k){M[k]=mf[k]})}}
 um(function(){b=bau(w);S.battle=b});T._letzter=b;var g=b.ring.art.gesund||gesund;
 return{b:b,ende:function(){return !!b.ring.ende},schritt:function(n){um(function(){while(n-->0&&!b.ring.ende)takt(b)});return !!b.ring.ende},mal:function(f){return um(f,true)},ergebnis:function(){return ergebnis(b)},
  wirf:function(){if(b.ring.ende)return null;schluss(b,'tuch',1);return Math.round(b.ring.n/60*1000)/1000},
  stand:function(){return{zeit:b.ring.n/60,hp:[b.ring.a,b.ring.b].map(function(a){return a?a.g.dead?0:g(a):null}),tuch:b.ring.tuch.slice()}}}}
// „Nur Ergebnis“ ist lauf() in einem Zug: ansehen und rechnen können nicht auseinanderlaufen
function rechne(w){var L=lauf(w),n=(finde(w.sorte,w.form||'tier').sek||SEK)*60+60;L.schritt(n);if(!L.ende())throw new Error('tierring: Kampf steht still');return L.ergebnis()}

var T={AUS:AUS,SEK:SEK,VORGABE:VORGABE,ABSTAND:ABSTAND,SICHER:SICHER,art:ART,kann:kann,zusatz:zusatz,
 klassen:function(w){var A=art(w);return A.bau&&!A.klassen?[]:w.form==='mann'?[w.a.klasse]:[w.a.klasse,w.b.klasse]},dateien:function(w){return(art(w).dateien||[]).slice()},
 rechne:rechne,lauf:lauf,_letzter:null};
root.AT3TIERRING=T;if(typeof module!=='undefined'&&module.exports)module.exports=T;
})(typeof self!=='undefined'?self:globalThis);
