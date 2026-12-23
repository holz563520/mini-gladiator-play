// WAS DIE DATEI TUT: Schwierigkeitsstufen 1–5 der Arena-Parks (AT3 Schritt AP11, ARENAPARK_FAHRPLAN.md). Jede Arena hat eine feste Stufe, unabhängig von ihrer Bauklasse.
// Die Stufe bestimmt Werte und Ausrüstung der Gegner und das Preisgeld; gekämpft wird immer auf der Stufe der Arena, auch gegen Gastschulen.
//  von(w,k) → Stufe 1–5 (0 = keine Arena oder ausgeschaltet), fest aus Seed und Ort, Verteilung je Ortsgröße (VERTEILUNG) · preis(stufe,n) → Gold für n eigene Kämpfer
//  anwenden(K,stufe) → Kopie des Kämpfers aus schulen.js (oder fremdarena-ui.js) auf dieser Stufe; Name, Nummer, Aussehen, Waffenart, Herkunft, Schule und Besitzer bleiben.
// w = {seed, A} und k = Ortsnummer wie arenapark.js. Reine Rechnung ohne Math.random und ohne Bildschirm, auf jedem Kern gleich; nichts wird gespeichert.
// Persönliche Unterschiede bleiben: jeder Wert behält seinen Abstand (höchstens ± 10) vom Grundwert, mit dem der Kämpfer erzeugt wurde. Der Grundwert folgt aus der Güte
// seiner Waffe (Güte 0/1/2/3 = G4/G5/G6/G7 = 32/40/48/56, Regel aus fremdarena-ui.js und schulen.js). K.stufe und K.abstand merken beides, darum darf man mehrmals anwenden.
// Einmessen: tools/at3-arenastufe-messen.cjs rechnet echte 1.0-Kämpfe ohne Bildschirm; Ergebnisse in ARENAPARK_FAHRPLAN.md (AP11). Alle Zahlen sind Vorschläge (Regel 11).
// Kosten: von() eine Größenabfrage und eine Mischung, anwenden() eine Kopie; nie eine Schleife über alle Orte (Regel 14).
// Braucht vorher geladen: orte.js (nur für von). Texte: sprache/arenastufe-en.json (as.name.<stufe>, as.satz.<stufe>). Notausschalter ?ap=0 oder ?ap11=0: von() gibt 0,
// anwenden() lässt den Kämpfer, wie er ist; dann gelten Werte und Preisgeld der Klasse (arenapark.js, schulen.js).
// NG9 (ARSENAL_FAHRPLAN.md): Weil anwenden() die Ausrüstung neu baut, trug in Arena und Turnier niemand ein Arsenal-Modell. Jetzt würfelt es wie schulen.js (NG5) neu: nur das Feld modell, also nur das Bild, Werte und Ausgang des Kampfs
// bleiben. Notausschalter ?ng5=0, ?ng=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap(11)?=0(&|$)/.test(root.location.search||''));
var AB=4, ROH=[32,40,48,56], SPANNE=10;
// je Stufe: Grundwert, Körperwerte (Kraft, Beweglichkeit, Robustheit je Körperteil), Führung der eigenen Waffe, Kampfzüge, Güte, Rüstungsstoff, Rüstungsteile, Gold je Kämpfer.
// Körper und Waffenführung gehören dazu: eigene Leute wachsen im Training vor allem dort (nach 20 Übungstagen rund 66), Grundwerte allein machten die Gegner kaum schwerer.
var ARM2=['chestplate','helm'], ARM4=ARM2.concat(['leftleg','rightleg']), ARM6=ARM4.concat(['leftarm','rightarm']);
var STUFEN=[null,
 {basis:14,koerper:18,kunst:10,zuege:8,q:0,stoff:'leather',teile:['chestplate'],preis:50},
 {basis:24,koerper:31,kunst:25,zuege:16,q:0,stoff:'leather',teile:ARM2,preis:100},
 {basis:40,koerper:52,kunst:50,zuege:35,q:1,stoff:'medium',teile:ARM2,preis:200},
 {basis:56,koerper:66,kunst:66,zuege:50,q:2,stoff:'metal',teile:ARM4,preis:300},
 {basis:76,koerper:80,kunst:82,zuege:70,q:3,stoff:'metal',teile:ARM6,preis:500}];
// Anteil je Stufe in Prozent nach Ortsgröße
var VERTEILUNG={4:[60,40,0,0,0],5:[10,25,35,25,5],6:[0,0,20,45,35],7:[0,0,0,35,65]};
var ZUEGE=['charge','backstep','thrust','spin','sand','dodge','slash','overhead','kick','rise','recover','rearFinish','shieldBash','groundFinish','pierce','combo'];

function OR(){if(root.AT3ORTE)return root.AT3ORTE;if(typeof module!=='undefined'&&module.exports)return require('./orte.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('orte.js'+((root.location&&root.location.search)||''))}catch(e){return null}}return root.AT3ORTE||null}
// 32-Bit-Mischung wie überall in AT3, eigenes Salz
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function wurf(seed,zelle){return mix(mix((seed>>>0)^Math.imul(zelle+1,0x9e3779b1)^0x57f11a)^0xc2b2ae35)%100}
function aus(g,h){var V=VERTEILUNG[g],s=0;if(!V)return 0;for(var i=0;i<5;i++){s+=V[i];if(h<s)return i+1}return 0}
// gleiche Prüfung wie arenapark.js: Grundgröße des Orts, nicht die gewachsene
function von(w,k){var A=w&&w.A,O;if(AUS||!A||!A.orte||!A.kopf||typeof k!=='number'||k!==Math.floor(k)||k<0||k>=A.kopf[0]||!(O=OR()))return 0;
 var g=O.groesse(w.seed>>>0,A,k);return g<AB?0:aus(g,wurf(w.seed,A.orte[k]&0xffffff))}
function gueltig(s){return s===1||s===2||s===3||s===4||s===5}
function preis(s,n){return gueltig(s)?STUFEN[s].preis*Math.max(0,n|0):0}

function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function stueck(id,kind,def,q,stoff){var o={id:id,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(stoff)o.material=stoff;return o}
var AUS5=!!(root.location&&/[?&]ng5?=0(?![0-9])/.test(root.location.search||''));
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3ARSENAL||null}
function modelle(g){var A=AUS5?null:ARS(),E=g.enemyGear;if(!A)return;[E.weapon,E.shield].concat(Object.keys(E.armor).map(function(n){return E.armor[n]})).forEach(function(i){if(!i||i.modell)return;
 var nr=A.wuerfle({id:i.id+'|'+g.name,kind:i.kind,def:i.def,q:i.q,material:i.material},0,'gegner');if(nr)i.modell=nr})}
function anwenden(K,stufe){if(AUS||!gueltig(stufe)||!K||!K.g||!K.g.stats||!K.g.enemyGear)return K;
 var T=STUFEN[stufe],gurt=!!(K.g.enemyGear.armor&&K.g.enemyGear.armor.belt),g=JSON.parse(JSON.stringify(K.g)),E=g.enemyGear,st=g.stats,namen=Object.keys(st),ab=K.abstand,R={},su=0,x;
 if(!ab){var b=ROH[kl(E.weapon?E.weapon.q|0:0,0,3)];ab={};namen.forEach(function(n){ab[n]=kl(st[n]-b,-SPANNE,SPANNE)})}
 namen.forEach(function(n){st[n]=kl(T.basis+(ab[n]||0),5,95);su+=st[n]});
 for(x in g.body){var B=g.body[x];B.strength=B.agility=B.robust=T.koerper}
 if(E.weapon){g.mastery=g.mastery||{};g.mastery[E.weapon.def]=T.kunst;E.weapon=stueck(E.weapon.id,'weapon',E.weapon.def,T.q)}
 if(E.shield)E.shield=stueck(E.shield.id,'shield',E.shield.def,T.q);
 g.moves=g.moves||{};ZUEGE.forEach(function(n){g.moves[n]=T.zuege});
 E.armor={};T.teile.forEach(function(n){E.armor[n]=stueck(g.id+':'+n,'armor',n,T.q,T.stoff)});if(gurt)E.armor.belt=stueck(g.id+':belt','armor','belt',T.q,T.stoff);      // GU4: wer schon einen Gürtel trägt, behält ihn, in Güte und Stoff der Stufe
 modelle(g);for(x in K)R[x]=K[x];R.g=g;R.staerke=Math.round(su/namen.length);R.stufe=stufe;R.abstand=ab;return R}

var P={STUFEN:STUFEN,VERTEILUNG:VERTEILUNG,ROH:ROH,von:von,preis:preis,anwenden:anwenden,aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3ARENASTUFE=P;
})(typeof self!=='undefined'?self:this);
