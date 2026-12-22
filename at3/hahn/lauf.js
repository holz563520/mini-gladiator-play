// WAS DIE DATEI TUT: Verbindet den Hahnenbetrieb (Schritt HU10a, HUEHNER_FAHRPLAN.md), self.AT3HAHNLAUF. Kampf starten aus der Karte des Hahns (kaefige.js) und bei der Hühnerfrau (markt.js).
// · kaempfen(ids) → Promise {ok, sieg, preis, haehne, grund}: lädt hahn/arena.js (HU8), hält die Weltuhr an wie jeder Kampf (AT3SPIEL.uhrHalt, sichert danach), öffnet Auswahl, Angebote, Kampf und
//   Ergebnis und wartet die Buchung im Weltkern ab. Ohne Kampf verlassen: ok 0, grund „closed“, nichts gebucht. Doppelt tippen öffnet einmal.
// · darf(): ob es den Kampf gibt (für die Knöpfe). Kosten: nichts je Bild, geladen wird erst mit Markt oder Käfig. Notausschalter ?hu=0, ?hu8=0, ?hu10=0 (Knöpfe weg, sonst alles wie HU6).
(function(G){
'use strict';
var H=G.AT3HAHNHANDEL,L={VERSION:1,an:!/[?&]hu(?:3|8|10)?=0(?![0-9])/.test(G.location&&G.location.search||'')},laeuft=null;
function spiel(){return G.AT3SPIEL||null}
L.darf=function(){var S=spiel();return !!(L.an&&H&&H.an&&H.kern()&&S&&S.lf&&S.lf.anschluss)};
L.offen=function(){return !!laeuft};
L.kaempfen=function(ids){if(laeuft)return laeuft;if(!L.darf())return Promise.resolve({ok:0,grund:'off'});var S=spiel();
 function uhr(an){try{if(S.uhrHalt)S.uhrHalt(an)}catch(e){}}
 laeuft=H.skript('arena.js','AT3HAHNARENA').then(function(){
  return G.AT3HAHNARENA.oeffne({kern:H.kern(),anschluss:S.lf.anschluss,V:S.lf.V,pause:function(){uhr(true)},weiter:function(){uhr(false)},wahl:ids||[]})})
 .then(function(e){var q=e.gebucht;return{ok:q&&q.ok?1:0,grund:q?q.grund:'slow',sieg:e.sieg,preis:e.preis,haehne:e.haehne}},
  function(x){var g=x&&x.message;if(g!=='closed'&&g!=='abgebrochen'){console.warn('HU10 Kampf:',x);return{ok:0,grund:g==='off'?'off':'fehler'}}return{ok:0,grund:'closed'}})
 .then(function(e){laeuft=null;return e});return laeuft};
G.AT3HAHNLAUF=L;
})(typeof self!=='undefined'?self:globalThis);
