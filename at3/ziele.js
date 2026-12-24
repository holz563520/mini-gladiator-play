// WAS DIE DATEI TUT: Kleine Ziele nach der Führung, Weltkern-Teil (AT3 Schritt S6, AT3_FAHRPLAN.md): self.AT3ZIELE. Vierzehn Ziele, die sich an den ersten Spieltagen von selbst ergeben. Oberfläche: ludus/ziele.js.
// · Erfüllt wird nur, was im Weltkern wirklich steht (gewonnene Kämpfe in den Büchern, Verkäufe, Tieralbum, Totenbuch …); hier wird nur gelesen. Einzige Buchung: das Gold der Belohnung, je Ziel genau einmal.
// · Immer höchstens drei hängen an der Tafel (die ersten offenen der Reihe). Wer ein späteres zuerst schafft, bekommt es auch sofort. Nichts wird gesperrt.
// · Beginn mit dem Befehl zielStart {} (schickt die Oberfläche nach VB8). Was dann schon erreicht ist, gilt still als erledigt: kein Gold, keine Meldung. So auch in alten Spielständen und nach ?s6=0.
// · Pause, solange ein Boss etwas offen hat (z.bq.st 1 bis 5): Die Zettel sind weg, Erreichtes wird gemerkt (w) und danach zusammen bezahlt. Nichts geht verloren.
// Spielstand z.zi (optional): {v, t letzter Blick (Tick), ok:{Ziel: Spieltag, still = -1}, w:[erreicht, noch nicht bezahlt], bett:[Personen im Krankenbett], n Zähler, lz:{n, ids, gold, tag} letzte Auszahlung}. Unlesbar: beginnt still neu.
// Kerne: nur Weltkern, kein Zufall. Kosten: alle 100 Ticks ein Blick auf die noch offenen Ziele, sind alle erledigt nur ein Vergleich; nichts wächst mit der Welt. Notausschalter ?s6=0: keine Rechnung, keine Zettel, der Stand bleibt liegen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,AUS=/[?&]s6=0(?![0-9])/.test(root.location&&root.location.search||'');
var V=1,TAG=12000,TAKT=100,M31=2147483647,ZETTEL=3,BOERSE=3000,LEUTE=8,GESUND=70;      // Vorschläge (Regel 11): 3.000 Gold in der Truhe (Start 2.000), acht Mann (Start fünf)
function BAU(){return root.AT3BAU||(NODE?require('./bau.js'):null)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function tagVon(z){return Math.floor(z.tick/TAG)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
// Gewonnener Kampf in einem der Bücher (kampfanschluss.js zurueckschreiben, je Kampf genau ein Eintrag); f prüft die Kennung
function sieg(q,f){var B=q&&q.buch&&q.buch.erledigt,k;if(B)for(k in B)if(B[k]&&B[k].sieger===0&&(!f||f(k)))return true;return false}
function leute(z){var P=z.gla.per,L=[],i;for(i in P)if(P[i]&&P[i].g&&!P[i].g.dead)L.push(+i);return L}
function logHat(L,art){return !!L&&Array.isArray(L.log)&&L.log.some(function(e){return e&&e[1]===art})}

// ── Die Ziele in der Reihenfolge der Zettel: [Kennung, Gold, erreicht(z)] ──
var ZIELE=[
 // Jemand hat im Trainingskeller geübt (training.js, Marke trt)
 ['sweat',15,function(z){return leute(z).some(function(i){return z.gla.per[i].trt>=0})}],
 // Sieg in einer fremden Arena (fremdarena.js, Ruf je Stadt [Siege, Niederlagen])
 ['away',40,function(z){var R=z.gla.fa&&z.gla.fa.ruf,k;for(k in R||{})if(R[k]&&R[k][0]>0)return true;return false}],
 // Grom hat eine Waffe geschmiedet (nicht die Mitgift vom Anfang, die ist auf einen Tag davor datiert), und einer trägt sie
 ['grom',15,function(z){var W=z.wk,T={},n=0,p,k,i,s;if(!W||!W.trag||!W.teile)return false;for(p in W.trag)for(k in W.trag[p]){T[W.trag[p][k]]=1;n++}if(!n)return false;
  for(i=0;i<W.teile.length;i++){s=W.teile[i];if(s.kind==='weapon'&&s.src==='forge'&&s.forgedDay>=0&&T[s.id])return true}return false}],
 // Überfall gewonnen (angriffzug.js, raubzug.js), auch ein Raubzug, bei dem niemand Wache stand
 ['raid',40,function(z){var a=z.gla,r=a.rz,k;if(sieg(a.ang)||sieg(r))return true;for(k in r&&r.raub||{})return true;return false}],
 // Etwas am eigenen Markt verkauft (Ware lagerhaus.js, Waffen waffenstand.js)
 ['market',25,function(z){return logHat(z.lag,'vk')||!!z.wv&&z.wv.erl>0}],
 // Volle Stube
 ['bunks',30,function(z){return leute(z).length>=LEUTE}],
 // Tier gefangen (Tieralbum; gekauft werden kann keines, die Hähne der Hühnerfrau zählen nicht)
 ['beast',40,function(z){var A=z.gla.ce&&z.gla.ce.a,k;for(k in A||{})if(k.indexOf('hahn.')!==0)return true;return false}],
 // Jemand ist aus dem Krankenbett wieder aufgestanden (krankenhaus.js, gemerkt in bett)
 ['bed',20,function(z,M){return !!M.auf}],
 // Nachts in einem fremden Haus gewesen und wieder heimgekommen (nachtzug.js)
 ['night',50,function(z){var N=z.gla.na,l=N&&N.letzt,k;if(!N)return false;if(l&&l.heim>0&&l.wahlen>0)return true;for(k in N.raub||{})return true;return false}],
 ['purse',50,function(z){return !!z.bau&&z.bau.gold>=BOERSE}],
 // Kopf verkauft (koepfe.js)
 ['head',25,function(z){return !!z.kpf&&(z.kpf.erl>0||!!z.kpf.log&&z.kpf.log.length>0)}],
 // Hinterhalt an der Straße gewonnen (wegelager.js)
 ['ambush',50,function(z){return sieg(z.gla.wl)}],
 // Eine Runde in einem Turnier gewonnen (arenaturnier.js bucht je Kampf „Zug#Nummer“)
 ['cup',60,function(z){return sieg(z.gla.fa,function(k){return k.indexOf('#')>0})||!!z.tr&&!!z.tr.ehre&&z.tr.ehre.length>0}],
 // Der erste eigene Tote in der Halle (totenbuch.js)
 ['grave',30,function(z){return !!z.tb&&!!z.tb.t&&z.tb.t.length>0}]
];
var NR={};ZIELE.forEach(function(e,i){NR[e[0]]=i});

// ── Ablauf ──
function neu(z){return{v:V,t:z.tick,ok:{},w:[],bett:[],n:1,lz:null}}
function pause(z){return !!z.bq&&z.bq.st>=1&&z.bq.st<=5}
function erreicht(z,e,M){try{return !!e[2](z,M)}catch(x){if(root.console)root.console.warn('S6 '+e[0],x);return false}}
function offen(M){return ZIELE.filter(function(e){return !eigen(M.ok,e[0])&&M.w.indexOf(e[0])<0})}
// Betten: Wer lag und jetzt lebend und gesund (GESUND wie RAUS in krankenhaus.js) draußen ist, ist aufgestanden. Wer krank fortgeschickt wurde, bleibt gemerkt, bis er gesund ist. auf gilt nur für diesen Blick
function betten(z,M){var L=(z.kh&&z.kh.b||[]).filter(function(p){return p>0}),P=z.gla.per;M.bett.forEach(function(p){var r=P[p];if(L.indexOf(p)>=0||!r||!r.g||r.g.dead)return;if(!r.ruht&&(r.hp==null||r.hp>=GESUND))M.auf=true;else L.push(p)});M.bett=L}
// Alles jetzt schon Erreichte gilt still als erledigt. Betten: Gibt es schon Plätze und einer davon ist leer, ist dort schon einmal jemand aufgestanden
function still(z,M){betten(z,M);var K=z.kh&&z.kh.b;if(K&&K.some(function(p){return !p}))M.auf=true;offen(M).forEach(function(e){if(erreicht(z,e,M))M.ok[e[0]]=-1});delete M.auf;M.t=z.tick;M.n++}
function schritt(z){var M=z.zi;if(AUS||!M||z.tick%TAKT||!z.gla||!z.gla.platz)return;
 if(z.tick-M.t>2*TAKT){still(z,M);return}      // war abgeschaltet: nichts nachträglich bezahlen
 M.t=z.tick;var L=offen(M);if(!L.length&&!M.w.length)return;
 betten(z,M);L.forEach(function(e){if(erreicht(z,e,M))M.w.push(e[0])});delete M.auf;
 var p=pause(z)?1:0;if(p!==(M.p|0)){M.n++;if(p)M.p=1;else delete M.p}
 if(M.w.length&&!p)zahle(z,M)}
function zahle(z,M){var g=0,L=M.w.slice(),d=tagVon(z);M.w=[];L.forEach(function(id){M.ok[id]=d;g+=ZIELE[NR[id]][1]});if(!z.bau&&BAU())z.bau=BAU().neu();
 z.bau.gold=(z.bau.gold|0)+g;z.bau.zaehler=(z.bau.zaehler|0)+1;M.lz={n:(M.lz?M.lz.n:0)+1,ids:L,gold:g,tag:d};M.n++}

// ── Befehl ──
var ARTEN={zielStart:function(w){return !!w&&typeof w==='object'&&!Array.isArray(w)}};
function befehl(z,art){if(AUS||art!=='zielStart'||z.zi||!z.gla||!z.gla.platz)return;still(z,z.zi=neu(z))}

// ── Meldung, Fingerabdruck, Spielstand ──
function schluessel(z){var M=z.zi;return AUS||!M?'':z.version+':'+M.n}
function kurz(z){var M=z.zi;if(AUS||!M)return null;var L=offen(M),p=pause(z);
 return{n:M.n,alle:ZIELE.length,fertig:ZIELE.length-L.length,pause:p,zettel:p?[]:L.slice(0,ZETTEL).map(function(e){return{id:e[0],gold:e[1]}}),letzt:M.lz?kopie(M.lz):null}}
function abdruck(M,f){if(!M)return;f(-606);f(M.t);f(M.n);f(M.p|0);ZIELE.forEach(function(e){f(eigen(M.ok,e[0])?M.ok[e[0]]:-2);f(M.w.indexOf(e[0]))});f(M.bett.length);M.bett.forEach(f);f(M.lz?M.lz.n:0)}
function stand(M){return kopie(M)}
function ausStand(d){if(!d||typeof d!=='object'||d.v!==V||!ganz(d.t,0,M31)||!d.ok||typeof d.ok!=='object'||!Array.isArray(d.w))return null;
 var M={v:V,t:d.t,ok:{},w:[],bett:[],n:ganz(d.n,1,M31-1)?d.n:1,lz:null},l=d.lz,k;for(k in d.ok)if(eigen(NR,k)&&ganz(d.ok[k],-1,M31))M.ok[k]=d.ok[k];
 d.w.forEach(function(k){if(typeof k==='string'&&eigen(NR,k)&&!eigen(M.ok,k)&&M.w.indexOf(k)<0)M.w.push(k)});if(Array.isArray(d.bett))M.bett=d.bett.filter(function(p){return ganz(p,1,M31)}).slice(0,500);if(d.p===1)M.p=1;
 if(l&&ganz(l.n,1,M31)&&Array.isArray(l.ids)&&ganz(l.gold,0,M31)&&ganz(l.tag,0,M31))M.lz={n:l.n,ids:l.ids.filter(function(k){return typeof k==='string'&&eigen(NR,k)}),gold:l.gold,tag:l.tag};return M}

var P={AUS:AUS,ARTEN:ARTEN,ZIELE:ZIELE.map(function(e){return{id:e[0],gold:e[1]}}),ZETTEL:ZETTEL,BOERSE:BOERSE,LEUTE:LEUTE,befehl:befehl,schritt:schritt,pause:pause,schluessel:schluessel,kurz:kurz,abdruck:abdruck,stand:stand,ausStand:ausStand,
 aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(NODE)module.exports=P;else root.AT3ZIELE=P;
})(typeof self!=='undefined'?self:this);
