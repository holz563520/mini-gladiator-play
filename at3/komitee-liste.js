// WAS DIE DATEI TUT: Wer im Komitee reden darf (AT3 Schritt KO2, KOMITEE_FAHRPLAN.md, Schnittstelle). Je Phase genau eine Zeile, sonst fasst sie nichts vom Komitee an. self.AT3KOMITEELISTE, geladen von komitee.js im Weltkern.
// {id: Kürzel der Phase, figur: 'voss'|'greasepalm'|'synergus'|'keeneye'|'bliss'|'overdraft', kern: Weltkern-Datei (ruft AT3KOMITEE.melde), text: Sprachdatei für den Hauptkern, aus: Notausschalter der Phase, 'ma' = ?ma=0}
// Beispiel: {id:'MA',figur:'synergus',kern:'komitee/manager.js',text:'sprache/komitee-manager-en.json',aus:'ma'}
// Steht eine Phase nicht (mehr) hier, ist ihr Schalter aus oder lädt ihre Datei nicht, ruhen ihre laufenden Ziele und bleiben gespeichert.
(function(root){
'use strict';
var L=[
 {id:'MA',figur:'synergus',kern:'komitee/manager.js',text:'sprache/komitee-manager-en.json',aus:'ma'},     // KO6: The Ten-Day Drill
 {id:'TK',figur:'synergus',kern:'komitee/tierturnier.js',text:'sprache/komitee-tierturnier-en.json',aus:'tk15'},      // TK15: The Beast Question
 {id:'FI',figur:'greasepalm',kern:'komitee/finanzen.js',text:'sprache/komitee-finanzen-en.json',aus:'fi'},      // FI9: The Price of Everything, Lock It Away, Tell the World, The Purse, Counted Twice
 {id:'HR',figur:'synergus',kern:'komitee/hunderennen.js',text:'sprache/komitee-hunderennen-en.json',aus:'hr10'},       // HR10: One Good Boy
 {id:'PM',figur:'voss',kern:'komitee/intrigen.js',text:'sprache/komitee-intrigen-en.json',aus:'pm'},      // PM7: The Price of Bread
 {id:'SC',figur:'overdraft',kern:'komitee/schatz.js',text:'sprache/komitee-schatz-en.json',aus:'sc'},      // SC10: It Has Moved Up in the World, A Moment of Silence
 {id:'LH',figur:'overdraft',kern:'komitee/lager.js',text:'sprache/komitee-lager-en.json',aus:'lh'},      // LH11: Sit on It, What the Barrels Did
 {id:'BS',figur:'synergus',kern:'komitee/bogen.js',text:'sprache/komitee-bogen-en.json',aus:'bs'},      // BS12: Make Him a Master
 {id:'TS',figur:'keeneye',kern:'komitee/talentscout.js',text:'sprache/komitee-talentscout-en.json',aus:'ts'}      // TS11: What Are We?
];
if(typeof module!=='undefined'&&module.exports)module.exports=L;root.AT3KOMITEELISTE=L;
})(typeof self!=='undefined'?self:globalThis);
