// WAS DIE DATEI TUT: Wölfe und Hunde der Wildnis im Kampf (Schritt TF2a, TIERFANG_FAHRPLAN.md; Anmeldung bei fangtier.js als wolf und hund). Echte Wölfe aus dist/hund.js statt einer
// Hunderasse ihrer Stufe. Gekämpft wird wie die Hatz im Kampf aus 1.0 (arena-core.js), nur endet er ohne Urteil der Menge, wie der Hundefang aus 1.0.
// Stufe wie überall in AT3: so stark wie ein Mensch dieser Stufe (Kampfwert 33 + 14 × Stufe). Mit den Werten aus 1.0 wäre jeder Wolf so stark wie eine Legende.
// Fang wie 1.0: Wer sich unterwirft, wird mit Netz sicher gehalten, ohne reißt er sich zur Hälfte los; wer davonläuft, ist weg.
(function(root){
'use strict';
var NAME={wolf:'Wolf',apenninwolf:'Scrub Wolf',polarwolf:'Tundra Wolf',aethiopwolf:'Highland Wolf',
 lurcher:'Lurcher',barsoi:'Borzoi',deerhound:'Deerhound',taigan:'Taigan',metzgerhund:"Butcher's Dog",hirtenhund:"Herder's Dog",schaeferhund:'German Shepherd',ridgeback:'Ridgeback',saupacker:'Boar Hound',komondor:'Komondor',bullterrier:'Bull Terrier',mastiff:'Old Mastiff',mastino:'Neapolitan Mastiff',corso:'Cane Corso',alaunt:'Alaunt',molosser:'Molossian',presa:'Presa',fila:'Fila',boerboel:'Boerboel',owtscharka:'Ovcharka',tosa:'Tosa',dogo:'Dogo',dogge:'Great Dane'};      // hund.js nennt die Rassen deutsch, das Spiel ist englisch
// Istwerte strecken, bis der Kampfwert passt (wie kampfkern.js erzeugeTeams bei Laborhunden)
function strecke(D,kw){for(var j=0;j<8;j++){var jetzt=root.DOG.kw(D,false),f=Math.max(.6,Math.min(1.6,Math.pow(kw/jetzt,.9))),k;if(Math.abs(jetzt-kw)<1.5)break;
 for(k in D.stats)D.stats[k]=Math.max(3,Math.min(99,Math.round(D.stats[k]*f)));for(k in D.caps)D.caps[k]=Math.max(D.caps[k],D.stats[k])}return D}
function raus(a){return a.dog?root.DOG.out(a):a.down||a.surrendered||a.g.dead}
function klasse(sorten){return{art:'dog',dateien:{kern:[],bild:[]},sorten:sorten,fang:{netz:1,ohne:.5},haltAmEnde:true,
 erzeuge:function(w){var D=strecke(root.AT3FANGTIER._wuerfle(root.DOG,w.sorte,w.seed),33+14*w.stufe);if(NAME[w.sorte])D.breedName=NAME[w.sorte];return D},
 bau:function(spec){return root.AN.build(spec)},
 // arena-core.js hält 1,1 s nach dem letzten Gegner das Urteil der Menge: kurz vorher ist hier Schluss
 schritt:function(b){if(b.endAt==null||b.time-b.endAt<1)return;var da=function(t){return b.actors.some(function(a){return a.team===t&&!raus(a)})},v=da(0),r=da(1);b.ende={winner:v&&r?-1:v?0:r?1:-1,at:b.time,timeout:v&&r}},
 ergebnis:function(b){var T={};b.actors.forEach(function(a){if(a.dog)T[a.unitKey]={zusatz:true,aufgabe:!a.g.dead&&!!a.submit&&!a.fled,weg:!a.g.dead&&!!a.fled}});return T}}}
var A=root.AT3FANGART=root.AT3FANGART||{};
A.wolf=klasse({wolf:'wolf',apenninwolf:'apenninwolf',polarwolf:'polarwolf',hochlandwolf:'aethiopwolf'});A.hund=klasse({});
if(typeof module!=='undefined'&&module.exports)module.exports=A.wolf;
})(typeof self!=='undefined'?self:globalThis);
