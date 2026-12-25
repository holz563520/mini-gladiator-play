// WAS DIE DATEI TUT: Siegchance eigener Gladiatoren gegen eine Arena der Stufe 1–5, ohne zu kämpfen (AT3 Schritt AW1, TURNIER_FAHRPLAN.md). self.AT3CHANCE.
//  schaetze(eigene, stufe) → {sieg, tod, wort, skulls} oder {unbekannt:1}. eigene = 1–3 Kämpfer, jeder entweder Gladiatordaten (g wie aus kern.glaDaten({person})) oder {g, id, u}:
//   id = pid (fragt AT3ASSESS, falls geladen), u = Feld u aus AT3SPIEL.glad.per[pid]. Ist bei einem ein Wert noch „?“, kommt nur {unbekannt:1}, nie eine Zahl. Ebenso bei fehlenden oder toten Kämpfern, 0 oder
//   mehr als 3 Leuten, ungültiger Stufe und mit Notausschalter; die Anzeige braucht dafür nur WORT_UNBEKANNT.
//   sieg 0–1 = Chance, dass die eigene Seite gewinnt (unentschieden zählt nicht als Sieg) · tod 0–1 = Todesgefahr je Mann, nicht für die ganze Gruppe · skulls 1–5 und wort nach REIHEN.
//  Die Gegner sind gleich viele Kämpfer aus schulen.js auf dieser Stufe (arenastufe.js), gesund, mit gemischten Waffen. Wer genau antritt, geht nicht ein.
// Rechnung: jeder Kämpfer bekommt eine Stärke (Kampfwerte, Körper, Waffenführung, Kampfzüge, Waffe mit Güte und Zustand, Rüstung (TR6), Gesundheit, Blut, Erschöpfung, fehlende Glieder), die Gruppe den
//  Mittelwert; der Abstand zur Schwelle der Stufe ergibt über eine S-Kurve die Chance. Alle Zahlen sind an echten 1.0-Kämpfen eingemessen (Messwerte bei den Schritten AW1 und TR6), nicht ausgedacht.
//  Grundlage war pWin aus 1.0 (arena-challenges.js); dessen Kampfwert M.power kennt weder Körper noch Waffenführung, in denen eigene Leute durch Training vor allem wachsen.
//  Rüstung zählt seit TR6 mit (Schutz aller Teile zusammen, gleiche Rechnung wie itemStats in 1.0), weil sie seit „Rüstung schützt“ (ruestregel.js) wirklich hilft. Ein Schild änderte die Siegquote in keiner Messung nachweisbar.
// ACHTUNG: Die Schwellen gelten für die STUFEN aus arenastufe.js in EICHUNG. Ändert sich dort etwas, neu einmessen (tools/at3-aw1-messen.cjs, tools/at3-tr6-messen.cjs, tools/at3-aw1-anpassen.py); tests/at3-aw1.cjs schlägt dann an.
//  AP8b: schaetze(eigene, stufe, regel) mit Hausregel (hausregel.js): gerechnet wird mit der Ausrüstung nach der Regel und den dort eingemessenen Schwellen. Ohne regel ist alles wie vorher.
//  P3: vierter Wert kauf = Angebot aus kampfkauf.js: die Schwelle sinkt um den dort eingemessenen Wert (hub). Ohne kauf ist alles wie vorher.
// Reine Rechnung ohne Zufall, ohne Bildschirm, ohne Spielstand; rechnet nur auf Anfrage. Noch von niemandem geladen (kommt mit AW2). Notausschalter ?aw=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]aw=0(&|$)/.test(root.location.search||''));
// ab dieser Siegchance: Totenköpfe und Text (Regel 4 im Fahrplan)
var REIHEN=[[.8,1,'Likely win'],[.6,2,'Good odds'],[.4,3,'Coin toss'],[.15,4,'Bring a shovel'],[0,5,'Say goodbye']], WORT_UNBEKANNT='Nobody knows';
// ── eingemessen 23.12.2026 (TR6) ──
var GEWICHT={lnst:0.851,st:1.612,body:1.596,skill:0.83,moves:0.837,q:2.502,armor:0.856,net:0.565,hp:2.859,blood:3.716,fat:1.388,minpart:1.165,faust:-2.159,hand:0.453,foot:0.1,leg:0.759,arm:0.453};
var WAFFE={gladius:0,dagger:-0.043,short:-0.277,long:0.257,axe:0.303,doubleaxe:0.535,club:-0.084,mace:-0.112,hammer:0.31,spear:1.727,trident:1.466,halberd:0.555,greatsword:0.539,bow:-0.09,crossbow:-0.623,javelin:0.184,throwaxe:-0.091};
var STEIL=[0,1,1.023,1.127], SCHWELLE=[null,13.271,15.144,18.246,21.094,24.413], TOD=[0.446,0.93,-0.656,1.61];
// Fingerabdruck der Gegnerstufen, für die das gilt: Grundwert, Körper, Waffenführung, Kampfzüge, Güte
var EICHUNG='14,18,10,8,0|24,31,25,16,0|40,52,50,35,1|56,66,66,50,2|76,80,82,70,3';
var FERN={bow:1,crossbow:1,javelin:1,throwaxe:1}, SCHWER={head:3,neck:3,chest:3,belly:3};
var ARM=[['lfa','lua','ls'],['rfa','rua','rs']], HAND=['lh','rh'], BEIN=[['lsh','lt'],['rsh','rt']], FUSS=['lf','rf'];

function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function zahl(x,sonst){x=+x;return x===x&&x!==Infinity&&x!==-Infinity?x:sonst}
function mittel(o){var s=0,n=0;for(var k in o){s+=zahl(o[k],0);n++}return n?s/n:0}
// NG9: Ein Arsenal-Stück verschiebt Schaden gegen Tempo, Reichweite und Durchschlag; sein Schaden allein sagte bis zu 24 % zu wenig oder 22 % zu viel. Es zählt die Stärke seiner Stufe (arsenal.js rang). Ohne rolls ist das Modell
// nur ein Bild (Gegner, NG5) und zählt wie die Grundwaffe. Im Hauptkern hat angriff.js das Arsenal schon geladen; fehlt es, gilt der Schaden wie vorher.
function ARS(){return root.AT3ARSENAL||(typeof module!=='undefined'&&module.exports?require('./arsenal.js'):null)}
function wurf(i,rolle){var v=i.rolls&&i.rolls[rolle];if(rolle==='protection'&&vorteil(i))return 1;var A=v!=null&&i.modell&&rolle==='damage'?ARS():null;return v==null?1:A&&A.rang?A.rang(i):v}
// NG10: Schild und Rüstung der Stufen 6+, 6++ und T zählen mit der gemessenen Stärke ihrer Stufe (die Waffe tut es schon über rang), Rüstung je Teil ein Achtel; ihr Schutz gilt dann wie der des gewöhnlichen Legendary
function vorteil(i){var A=i&&i.modell&&i.rolls?ARS():null;return A&&A.vorteil?Math.log(A.vorteil(i)):0}
// Güte und Zustand wie itemStats in 1.0
function guete(i,rolle){rolle=rolle||'damage';return(i.q===0?.78:Math.pow(4,(zahl(i.q,0)-1)/5))*(.55+.45*kl(zahl(i.durability/i.maxDurability,1),0,1))*(1+kl(i.forgeQuality||0,-.1,.1)+kl(i.refinement&&i.refinement.bonus||0,0,.1))*(rolle==='damage'?1+(i.up&&i.up.sharp||0)*.005:1)*wurf(i,rolle)}
// Schutz aller getragenen Teile zusammen (Grundschutz und Stoff aus data.js, 1.0)
var SCHUTZ={helm:10,chestplate:15,leftarm:9,rightarm:9,leftleg:11,rightleg:11,leftshoulder:10,rightshoulder:10,belt:5}, STOFF={leather:.65,medium:.82};
function schutz(A){var s=0,k,i;for(k in A||{}){i=A[k];if(i&&SCHUTZ[i.def])s+=SCHUTZ[i.def]*(STOFF[i.material]||1)*guete(i,'protection')}return s}
// BO1: Trophäe (g.relic, trophaeen.js): ihre Punkte zählen auf die Waffenführung der passenden Waffe, die er trägt. Ohne Trophäe ist die Rechnung unverändert
function trophaee(g,e){var r=g.relic,n=r&&!g.notorious?kl(zahl(r.n,0),0,10):0;if(!n||!r.w||![e.weapon,e.secondary].some(function(i){return i&&i.def===r.w}))return 0;var m=zahl(g.mastery&&g.mastery[r.w],0)+15;return GEWICHT.skill*Math.log((m+n)/m)}
function staerke(g){var W=GEWICHT,B=g.body,e=g.enemyGear||{},st=Math.max(1,mittel(g.stats)),kr=0,n=0,hp=0,m=0,min=100,k,v;
 for(k in B){var p=B[k],w=SCHWER[k]||1;kr+=zahl(p.strength,0)+zahl(p.agility,0)+zahl(p.robust,0);n+=3;if(p.missing)continue;v=kl(zahl(p.hp,100),0,100);hp+=v*w;m+=w;if(v<min)min=v}
 var nah=e.secondary&&!FERN[e.secondary.def]?e.secondary:e.weapon&&!FERN[e.weapon.def]&&e.weapon.def!=='net'?e.weapon:null,fern=e.weapon&&FERN[e.weapon.def]?e.weapon:null,waffe=nah||fern;
 var s=W.lnst*Math.log(st)+W.st*st/50+W.body*Math.log(Math.max(1,kr/(n||1)))+W.skill*Math.log((waffe?zahl(g.mastery&&g.mastery[waffe.def],0):20)+15)+W.moves*Math.log(mittel(g.moves)+10);
 if(g.relic)s+=trophaee(g,e);
 if(waffe)s+=W.q*Math.log(Math.max(.1,guete(waffe)));else s+=W.faust;
 if(nah)s+=WAFFE[nah.def]||0;if(fern)s+=WAFFE[fern.def]||0;if(nah&&e.weapon&&e.weapon.def==='net')s+=W.net;
 s+=W.hp*Math.log(Math.max(20,m?hp/m:0)/100)+W.minpart*Math.log(Math.max(5,min)/100)+W.blood*Math.log(kl(zahl(g.blood,100),30,100)/100)-W.fat*kl(zahl(g.fatigue,0),0,100)/100;
 s+=W.armor*Math.log(1+schutz(e.armor)/20);
 s+=W.q*vorteil(e.shield);for(k in e.armor||{})s+=W.q*vorteil(e.armor[k])/8;
 var ab=function(x){return !!(B[x]&&B[x].missing)};
 for(k=0;k<2;k++){if(ARM[k].some(ab))s-=W.arm;else if(ab(HAND[k]))s-=W.hand;if(BEIN[k].some(ab))s-=W.leg;else if(ab(FUSS[k]))s-=W.foot}
 return s}
function daten(x){return x&&x.g&&typeof x.g==='object'?x.g:x}
function kennt(x){if(!x.g)return true;if(x.u)return false;var A=root.AT3ASSESS;return !(A&&A.bekannt&&x.id!=null&&!A.bekannt(x.id,'kampfwert'))}
function reihe(p){for(var i=0;i<REIHEN.length;i++)if(p>=REIHEN[i][0])return REIHEN[i];return REIHEN[4]}
function hub(kauf,stufe,regel){var K=kauf?root.AT3KAMPFKAUF||(typeof module!=='undefined'&&module.exports?require('./kampfkauf.js'):null):null;return K?K.hub(kauf,stufe,regel):0}      // P3
function schaetze(eigene,stufe,regel,kauf){if(regel)return mitRegel(eigene,stufe,regel,kauf);var n=Array.isArray(eigene)?eigene.length:0,s=0,i,x,g;if(AUS||n<1||n>3||SCHWELLE[stufe]==null)return{unbekannt:1};
 for(i=0;i<n;i++){x=eigene[i];g=daten(x);if(!g||!g.stats||!g.body||g.dead||!kennt(x))return{unbekannt:1};s+=staerke(g)}
 var z=STEIL[n]*(s/n-SCHWELLE[stufe]+hub(kauf,stufe)),p=1/(1+Math.exp(-z)),r=reihe(p);
 return{sieg:p,tod:TOD[0]/(1+Math.exp(TOD[1]*(z-TOD[2]-(n>1?TOD[3]:0)))),wort:r[2],skulls:r[1]}}

// AP8b: todesgefahr (tod) ist mit Regel nicht eingemessen und fehlt darum
function mitRegel(eigene,stufe,regel,kauf){var H=root.AT3HAUSREGEL||(typeof module!=='undefined'&&module.exports?require('./hausregel.js'):null),c=schaetze(eigene,stufe),S=H&&H.SCHWELLEN[regel],n,s=0,p,r;if(c.unbekannt||!S||S[stufe]==null)return{unbekannt:1};n=eigene.length;
 eigene.forEach(function(x){s+=staerke(H.anlegen(JSON.parse(JSON.stringify(daten(x))),regel,stufe,'x'))});p=1/(1+Math.exp(-STEIL[n]*(H.STEIL[regel]||1)*(s/n-S[stufe]+hub(kauf,stufe,regel))));r=reihe(p);return{sieg:p,wort:r[2],skulls:r[1]}}

var P={schaetze:schaetze,SCHWELLE:SCHWELLE,staerke:staerke,schutz:schutz,reihe:reihe,REIHEN:REIHEN,WORT_UNBEKANNT:WORT_UNBEKANNT,EICHUNG:EICHUNG,aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3CHANCE=P;
})(typeof self!=='undefined'?self:this);
