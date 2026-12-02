// WAS DIE DATEI TUT: Kampfgrube „Fighting Pit“ (N12k1) als Parkattraktion. N12k1b: Bauvorschlag am Plantisch als Einzelbau (einzelvorschlag.js,
// Weltkern einzelbau.js suchenAttr/bauenAttr wie beim Theater: Tor zur Straße, Warteschlange vom Eingangshäuschen zum Tor, Weg vom Tor zum Ausgangshäuschen),
// wenn der Park keine Kampfgrube hat (der Masterplan baut sie sonst schon mit dem First Loop) und sie erfunden ist (Plantisch) oder ?kampfgrubeFrei=1.
// Bild je Drehung und Stehplätze: kampfgrube-plaetze.js (N12k1a). Betrieb mit Kämpfen über den Kampfkern G9 folgt in N12k1c.
// Kerne: Hauptkern rechnet nur den Vorschlag (eine Zeile beim Öffnen des Plantischs), Suche und Bau im Weltkern. Notausschalter ?n12k1b=0.
(function(root){
'use strict';
var ID='fighting-pit',loc=root.location&&root.location.search||'',AUS=/[?&]n12k1b=0/.test(loc),FREI=/[?&]kampfgrubeFrei=1/.test(loc);
// o = {k: Komplettbau des Parks, P: Plantisch, KAT: Katalog nach id, t: Texte, name: Name}; gibt den Eintrag für den Plantisch oder null
function vorschlag(o){var k=o&&o.k,P=o&&o.P;if(AUS||!k||!(k.stufe>=1))return null;
 if((k.bauten||[]).some(function(b){return b.id===ID}))return null;                                    // steht schon (First Loop) oder ist im Bau
 if(!FREI&&!(P&&P.erfunden&&P.erfunden().indexOf(ID)>=0))return null;
 var g=o.KAT&&o.KAT[ID],G=g&&g.groesse&&g.groesse.w?g.groesse:{w:9,h:9};
 return{id:'kg-'+ID,art:'attraktion',bid:ID,tk:'grube',tx:'grube',name:o.name?o.name(ID):'Fighting Pit',grund:o.t?o.t('grube.grund'):'',kosten:G.w*G.h+26,ablehnen:function(){}}}
var API={id:ID,vorschlag:vorschlag,aus:function(v){if(v!=null)AUS=!!v;return AUS},frei:function(v){if(v!=null)FREI=!!v;return FREI}};
root.AT3EINZEL_ATTR=root.AT3EINZEL_ATTR||{};root.AT3EINZEL_ATTR[ID]=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3KAMPFGRUBE=API;
})(typeof self!=='undefined'?self:this);
