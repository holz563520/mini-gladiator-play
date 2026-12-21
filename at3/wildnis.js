// WAS DIE DATEI TUT: Wo wilde Tiere leben (AT3 Schritt TF0, TIERFANG_FAHRPLAN.md): fern von Orten, Starke weiter draußen und seltener, Streuner nur an Orten.
// Reine Rechnung ohne Zustand und ohne Zufall aus dem Spiel: gleicher Seed = gleiche Tiere, auf jedem Kern gleich (nur ganze Zahlen; die Wurzel ist überall genau gleich).
// abstand(seed, A, cx, cy): Felder von der Mitte des Kartenstücks zum nächsten Ort (A = Erde aus weltgen.js ansicht), höchstens DECKEL (weiter weg zählt gleich).
// lebtHier(art, abstand, wurf): wurf 0–999. Näher als „ab“ nie, dann steigt der Anteil über „anstieg“ Felder bis zur vollen Häufigkeit (daten/wildnis.json).
// filter(G, seed, A, cx, cy): Gruppen aus tiere.js entstehen(), die bleiben. Die Gruppen selbst und ihre Nummer g ändern sich nie (Kennungen gespeicherter Tiere).
// klasse(art): 'streuner', 'wildhund', 'wolf', 'baer', 'rind', 'katze' oder 'wild'. art ist überall Art aus tiere.js D().arten, Artnummer oder Kennung.
// Benutzt von tiere.js lebend() (damit von Wildfang, Jägerhütte, Jagd in First Person, Beastmaster) und wildsicht.js (Karte, davon lebt der Tierkern).
// Kosten (Regel 14): je Kartenstück einmal höchstens 25 Erdzellen ansehen, dann gemerkt (höchstens MERK Stücke). Nichts hängt an der Weltgröße, nichts je Tick.
// Wiederverwendet (Regel 17): Lage der Orte aus weltgen.js ortPunkt, Mischer wie weltgen.js. Ohne fertige Erde (Tests, Weltaufbau) bleibt alles ungefiltert.
// Notausschalter ?tf=0 oder ?tf0=0 (Node: AT3_TF0=0): alles wie vorher.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
var AUS=!!(root.location&&/[?&]tf0?=0(?![0-9])/.test(root.location.search||''))||!!(NODE&&process.env&&process.env.AT3_TF0==='0');
var ST=64, SX=9600, WX=SX*ST, DECKEL=2000, MERK=16384;
var DAT=null;
function lade(){if(NODE)return require('./daten/wildnis.json');
 var x=new XMLHttpRequest();x.open('GET','daten/wildnis.json'+(root.location&&root.location.search||''),false);x.send();   // synchron wie tiere.json: gleicher Zustand, egal wie schnell das Netz ist
 if(x.status!==200&&x.status!==0)throw new Error('wildnis.json '+x.status);return JSON.parse(x.responseText)}
function setzeDaten(j){var d={anstieg:j.anstieg,bis:j.streunerBis,gefahr:j.gefahr,pracht:{},kl:{}},k;
 j.pracht.forEach(function(id){d.pracht[id]=1});for(k in j.klassen)j.klassen[k].forEach(function(id){d.kl[id]=k});return DAT=d}
function D(){return DAT||setzeDaten(lade())}
function WG(){return root.AT3WG||(NODE?require('./weltgen.js'):null)}
function TI(){return root.AT3TIERE||(NODE?require('./tiere.js'):null)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}

// ── Arten ──
function artVon(a){if(a&&typeof a==='object')return a;var T=TI(),d=T&&T.D(),s=d&&(typeof a==='number'?d.arten[a]:d.arten[d.nach[a]]);return s||{id:String(a),gefahr:0}}
function klasse(art){var s=artVon(art);return s.mensch?'streuner':s.klasse||D().kl[s.id]||'wild'}
function regel(art){var s=artVon(art),d=D(),r=d.gefahr[s.gefahr|0];return{ab:r.ab,haeufig:d.pracht[s.id]?1000:r.haeufig}}
function lebtHier(art,abst,wurf){if(AUS)return true;var s=artVon(art),d=D();if(klasse(s)==='streuner')return abst<=d.bis;
 var r=regel(s),e=abst-r.ab;if(e<=0)return false;return wurf*d.anstieg<r.haeufig*(e<d.anstieg?e:d.anstieg)}

// ── Abstand zum nächsten Ort ──
var C={A:null,seed:-1,m:new Map()};
function abstand(seed,A,cx,cy){seed=seed>>>0;if(C.A!==A||C.seed!==seed)C={A:A,seed:seed,m:new Map()};
 var k=cy*SX+cx,v=C.m.get(k);if(v!==undefined)return v;
 var G=WG(),GW=G.GW,GH=G.GH,zx=cx>>4,zy=cy>>4,x=cx*ST+32,y=cy*ST+32,b=DECKEL*DECKEL;
 // Ringe um die eigene Erdzelle: ein Ort in Ring r+1 liegt mindestens r × 1.024 Felder weg (Orte liegen im Inneren ihrer Zelle), also reichen drei Ringe bis DECKEL
 for(var r=0;r<=2&&(r<2||b>G.ZF*G.ZF);r++)for(var v2=-r;v2<=r;v2++){var Y=zy+v2;if(Y<0||Y>=GH)continue;
  for(var u=-r;u<=r;u+=v2===-r||v2===r||!r?1:2*r){var X=((zx+u)%GW+GW)%GW;if(!(A.ort[Y*GW+X]&15))continue;
   var p=G.ortPunkt(seed,A,X,Y),dx=Math.abs(p[0]-x)%WX,dy=p[1]-y;if(dx>WX/2)dx=WX-dx;var e=dx*dx+dy*dy;if(e<b)b=e}}
 v=Math.floor(Math.sqrt(b));if(C.m.size>=MERK)C.m.clear();C.m.set(k,v);return v}

// ── Filter ──
function wurf(seed,cx,cy,g){return mix((seed>>>0)^Math.imul(cx+1,0x27d4eb2d)^Math.imul(cy+1,0x165667b1)^Math.imul(g+1,0x9e3779b9)^0x7f0a11ed)%1000}
function filter(L,seed,A,cx,cy){if(AUS||!L.length||!A||!A.ort||!A.E)return L;var arten=TI().D().arten,d=abstand(seed,A,cx,cy);
 return L.filter(function(g){return lebtHier(arten[g.a],d,wurf(seed,cx,cy,g.g))})}

var W={abstand:abstand,lebtHier:lebtHier,filter:filter,klasse:klasse,regel:regel,wurf:wurf,D:D,setzeDaten:setzeDaten,gemerkt:function(){return C.m.size},DECKEL:DECKEL,MERK:MERK,AUS:AUS};
if(NODE)module.exports=W;else root.AT3WILDNIS=W;
})(typeof self!=='undefined'?self:this);
