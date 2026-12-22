// WAS DIE DATEI TUT: Rüstung schützt (nur Arena Theory 3.0, GAME_RULES.md „Rüstung schützt“). self.MG.ruestregel, gefragt von sim.js; 1.0 und 2.0 laden die Datei nicht und rechnen wie immer.
//  faktor(schutz, grund) → Schadensfaktor eines Treffers: ohne Rüstung genau grund (0,3), mit mehr Schutz immer kleiner. Der feste Abzug (Schutz × 0,55) aus 1.0 bleibt davor.
//  blut(schutz) → Anteil der Blutung einer Schnitt- oder Stichwunde unter Rüstung (sonst halten Gepanzerte länger durch und verbluten dafür).
//  hals(schutz) → Anteil der Chance, dass der Halsschnitt von hinten gelingt (der Helm deckt den Hals; in 1.0 zählte er hier nicht).
//  last(g, gewicht) → Gewicht, das auf Puste und Schlagkraft drückt: Waffen und Schild voll, Rüstung nur zum Teil. Das Lauftempo rechnet weiter mit dem vollen Gewicht.
//  tempo(teile, leicht) → Tempobonus, wenn etwas Schwereres als Leder getragen wird (1.0: gar keiner), nach dem schwersten Stück.
// Warum: In 1.0 stieg der Faktor mit dem Schutz, starke Treffer taten auf Rüstung mehr weh als auf Haut, und volle Rüstung bremste die Erholung so, dass Geharnischte halb so oft zuschlugen.
// Geladen vor sim.js von kampfkern.js („nur Ergebnis“) und kampffenster.js (Ansehen), darum in beiden gleich. Übungskämpfe schalten sie ab (KK.uebung). Notausschalter ?ruest=0.
(function(root){
'use strict';
var M=root.MG;if(!M||/[?&]ruest=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var P={schutz:.6,halb:14,last:.15,verstaerkt:1.13,metall:1.08,blut:.9,blutHalb:8,hals:.7,halsHalb:10};
function faktor(schutz,grund){return schutz>0?grund*(1-P.schutz*schutz/(schutz+P.halb)):grund}
function blut(schutz){return schutz>0?1-P.blut*schutz/(schutz+P.blutHalb):1}
function hals(schutz){return schutz>0?1-P.hals*schutz/(schutz+P.halsHalb):1}
function last(g,gewicht){var L=M.armorItems(g),n=0;for(var i=0;i<L.length;i++)n+=M.itemStats(L[i]).weight;if(n&&M.beltRelief)n-=M.beltRelief(g);return n?gewicht-n*(1-P.last):gewicht}      // GU1: was der Gürtel trägt, ist in gewicht schon abgezogen
function tempo(teile,leicht){return teile.some(function(i){return i.material!=='leather'&&i.material!=='medium'})?P.metall:Math.min(leicht,P.verstaerkt)}
M.ruestregel={P:P,faktor:faktor,blut:blut,hals:hals,last:last,tempo:tempo};
})(typeof self!=='undefined'?self:globalThis);
