// WAS DIE DATEI TUT: Welche Turnierphasen im gemeinsamen Terminkalender stehen (AT3 Schritt MA2, MANAGER_FAHRPLAN.md, Schnittstelle Teil 1). Je Phase genau eine Zeile, sonst fasst sie nichts vom Kalender an. self.AT3TERMINELISTE, geladen von termine.js.
// {id: 'TR'|'BS'|'HR'|'TK' (legt die Startplätze fest, AT3TERMINE.PLAETZE), art: Wort für die Anzeige, datei: Weltkern-Datei (ruft AT3TERMINE.melde), aus: Notausschalter der Phase, 'hr' = ?hr=0}
// Beispiel: {id:'HR', art:'race', datei:'hunderennen-termine.js', aus:'hr'}
// Steht eine Phase nicht hier, ist ihr Schalter aus, fehlt ihre Datei oder wirft sie beim Laden, fehlen ihre Termine still. Alle anderen laufen weiter.
(function(root){
'use strict';
var L=[
 {id:'TR',art:'gladiator',datei:'termine-tr.js',aus:'tr'},      // MA2: Gladiatorenturniere aus turnierkalender.js, dazu die offene Herausforderung als Brief
 {id:'BS',art:'archery',datei:'bogenturnier-termine.js',aus:'bs'},      // BS10: Bogenturniere an den Tagen 9 und 21
 {id:'TK',art:'beast',datei:'tierturnier-termine.js',aus:'tk'},      // TK10: Tierturniere an den Tagen 16 und 28
 {id:'HR',art:'race',datei:'hunderennen-termine.js',aus:'hr'}      // HR2: Hunderennen an den Tagen 3, 14 und 26
];
if(typeof module!=='undefined'&&module.exports)module.exports=L;root.AT3TERMINELISTE=L;
})(typeof self!=='undefined'?self:globalThis);
