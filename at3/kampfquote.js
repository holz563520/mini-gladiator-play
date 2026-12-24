// WAS DIE DATEI TUT: Der Ansager im Kampffenster nennt dieselbe Siegchance wie „Kampf wählen“ (Rückmeldung „Kleine Fehler vom 24.12.“). window.AT3QUOTE, nur im Kampffenster.
//  Vorher spielte moderator.js (1.0) den Kampf mit einem eigenen, groben Modell (spy.js) vor und zeigte die Überlebenschance je Mann; „Kampf wählen“ nennt die an echten Kämpfen eingemessene Siegchance (kampfchance.js).
//  Trägt der Auftrag chance (fremdarena-ui.js: {sieg, wort, skulls} oder {unbekannt:1}), gilt nur noch die: eigene Seite sieg, Gegner der Rest, dazu dasselbe Wort. Kennt niemand die Werte, nennt auch der Ansager keine Zahl.
//  vorschau(b, alt) → Vorschau für lineup() in moderator.js, ohne chance unverändert alt(b) · satz(g, od) → ein Satz des Ansagers · setze(chance, reihe, Texte)
// Angeschlossen über sprache/kampf-en/moderator.json (code). Nur Anzeige: Kampf, Zufall und Ausgang bleiben gleich. Einmal vor dem Kampf, nichts je Bild. Texte: sprache/kampfquote-en.json. Notausschalter ?quote=0
(function(root){
'use strict';
var C=null,REIHE=null,T={},ALT='';
function setze(c,reihe,texte){C=c||null;REIHE=reihe;T=texte||{}}
function seite(p,r){return{survive:Math.max(.01,Math.min(.99,p)),die:0,down:0,fine:0,wort:r[2],skulls:r[1]}}
function vorschau(b,alt){if(!C||b.benchmark)return alt(b);if(C.unbekannt)return null;
 var S=[seite(C.sieg,[0,C.skulls,C.wort]),seite(1-C.sieg,REIHE(1-C.sieg))],f={};b.actors.forEach(function(a){if(a.g)f[a.g.id]=S[a.team?1:0]});
 return{f:f,win:C.skulls===3?[.5,.5]:[C.sieg,1-C.sieg],trials:0}}      // „Coin toss“: der Ansager nennt keinen Favoriten
function satz(g,od){var L=(T['q.'+od.skulls]||[]).filter(function(s){return s!==ALT}),s=L[Math.floor(Math.random()*L.length)]||'';ALT=s;return s.replace(/\{name\}/g,g.name).replace(/\{p\}/g,Math.round(od.survive*100))}
var P={setze:setze,vorschau:vorschau,satz:satz};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3QUOTE=P;
})(typeof self!=='undefined'?self:this);
