// WAS DIE DATEI TUT: Sklavenmarkt „Slave Market“ als Parkattraktion (AT3 Schritt N12k6). Bauvorschlag am Plantisch als Einzelbau (einzelvorschlag.js lädt diese Datei,
// Weltkern einzelbau.js suchenAttr/bauenAttr wie beim Theater: Tor zur Straße, Warteschlange vom Eingangshäuschen zum Tor, Weg vom Tor zum Ausgangshäuschen, Regel 20),
// sobald der Park Stufe 4 hat und der Sklavenmarkt erfunden ist (erfindungen.json „slave-market“, Parkstufe 4) oder ?sklavenmarktFrei=1; höchstens einer je Park.
// Bild je Drehung: sklavenmarkt-vorn/-vorn-i/-hinten/-hinten-i (tools/at3-sklavenmarkt.py, lastpark.json „slave-market“), Punkte je Lage in daten/sklavenmarkt.json.
// Betrieb ohne neue Spielregeln: Antippen öffnet den vorhandenen Sklavenmarkt aus G9c1/G9c2 (dieselben 5 Kandidaten je Spieltag, Preis wie 1.0, Kauf glaKauf);
// Zuschauer gehen sichtbar hinein (sklavenmarkt-gaeste.js), der Händler steht als echte Figur auf der Bühne. Notausschalter ?n12k6=0.
(function(root){
'use strict';
var ID='slave-market',ABSTUFE=4,loc=root.location&&root.location.search||'',AUS=/[?&]n12k6=0/.test(loc),FREI=/[?&]sklavenmarktFrei=1/.test(loc);
var LAGEN=['sklavenmarkt-vorn','sklavenmarkt-vorn-i','sklavenmarkt-hinten','sklavenmarkt-hinten-i'];      // Tor Süd, Ost, Nord, West = dreh 0–3
// o = {k: Komplettbau des Parks, P: Plantisch, KAT: Katalog nach id, t: Texte, name: Name}; gibt den Eintrag für den Plantisch oder null
function vorschlag(o){var k=o&&o.k,P=o&&o.P;if(AUS||!k||!(k.stufe>=1))return null;
 if(!FREI&&k.stufe<ABSTUFE)return null;                                                                 // die Erfindung kommt erst ab Parkstufe 4
 if((k.bauten||[]).some(function(b){return b.id===ID}))return null;                                    // steht schon oder ist im Bau
 if(!FREI&&!(P&&P.erfunden&&P.erfunden().indexOf(ID)>=0))return null;
 var g=o.KAT&&o.KAT[ID],G=g&&g.groesse&&g.groesse.w?g.groesse:{w:8,h:8};
 return{id:'sm-'+ID,art:'attraktion',bid:ID,tk:'sklave',tx:'sklave',name:o.name?o.name(ID):'Slave Market',grund:o.t?o.t('sklave.grund'):'',kosten:G.w*G.h+26,ablehnen:function(){}}}
function lageVon(dreh){return LAGEN[(dreh|0)&3]}
// Gehört ein Bild (Kennung der Kartei) zum Sklavenmarkt des Parks?
function istBild(id){return LAGEN.indexOf(String(id))>=0}
var API={id:ID,LAGEN:LAGEN,ABSTUFE:ABSTUFE,vorschlag:vorschlag,lageVon:lageVon,istBild:istBild,aus:function(v){if(v!=null)AUS=!!v;return AUS},frei:function(v){if(v!=null)FREI=!!v;return FREI}};
root.AT3EINZEL_ATTR=root.AT3EINZEL_ATTR||{};root.AT3EINZEL_ATTR[ID]=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3SKLAVENMARKT=API;
})(typeof self!=='undefined'?self:this);
