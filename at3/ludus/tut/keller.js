// WAS DIE DATEI TUT: Tutorial „Trainingskeller“ mit dem Drillmeister, Schritt SL14 (SPIELFELD2_FAHRPLAN.md). Nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung.
// · Hinabsteigen, Kraftkammer und Zuteilen zeigt schon VB8 (tut/erste-schritte.js); hier kommt der Rest: Drillmeister, Tafel mit Hall of Shame, Holzwaffen in der Grube, Faustkampf,
//   höchstens zwei Befehle je Mann, Drillglocke, Tagesbericht. Alles sind vorhandene Ansichten (unten/keller-tafel.js, einteilung.js); es wird nichts geläutet und niemand eingeteilt.
// · Beginnt beim ersten Hinabsteigen, bei dem keine andere Führung läuft (nach VB8 also beim zweiten), nie oben von selbst: bedingung() ist darum immer falsch. Sonst „Explain this place“.
// Nach 1.0 box-game.js (Faustkampf) und practice-yard.js (Holz statt Stahl), Texte neu: sprache/tut-keller-en.json. Notausschalter ?sl14=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT;if(!T)return;
var ID='keller',ORT='training-cellar',FAUST='ug-fists',TAFEL='ug7-tafel',GLOCKE='ug7-glocke',direkt=false;      // direkt: über „Explain this place“ gestartet, seine Karte war offen (das Gerüst macht sie beim Start zu)
function U(){return root.L4U||null}
function karte(){var u=U();return u&&u.karteVon?u.karteVon(ORT):null}
function unten(){var k=karte();return !!k&&U().offen()===k.id}
function gibt(id){return function(){return unten()&&!!U().instanz().ortVon(id)}}
function blatt(){return root.L4KTAFEL?root.L4KTAFEL.stand().blatt:null}
function zu(){if(blatt())root.L4KTAFEL.zu()}
function drill(){var f=unten()&&U().instanz().figuren().filter(function(f){return f.drill&&!f.aus&&f.x>0})[0];return f?'figur:'+f.id:'stairs'}      // noch nicht da oder kein Bild: die Treppe
function amBrett(){return unten()&&!!blatt()}
function anKarte(){return unten()&&T.karteAuf(FAUST)}

if(root.addEventListener&&!/[?&]sl14=0(?![0-9])/.test(root.location&&root.location.search||''))root.addEventListener('ludus4u:auf',function(){if(T.gesehen(ID)||T.laeuft())return;
 root.setTimeout(function(){if(unten()&&!T.gesehen(ID)&&!T.laeuft()&&!T.karteAuf()&&!blatt())T.starte(ID).catch(function(e){if(root.console)console.warn('SL14:',e)})},900)});

T.neu({figur:{d:function(){var f=drill();return f.indexOf('figur:')===0?f:null}},id:ID,ort:ORT,titel:'The Training Cellar',
 bedingung:function(){return false},
 anfang:function(){direkt=T.karteAuf(ORT)},
 schritte:[
  {name:'oben',wenn:function(){return !unten()&&!direkt},hell:ORT,zoom:1,zeige:'oben',hinweis:'obenH',warte:'tap:'+ORT},
  {name:'runter',wenn:function(){return !unten()},tu:function(){if(direkt&&!T.karteAuf(ORT)&&root.L4TIPPEN)root.L4TIPPEN.karte(ORT,false);direkt=false},karte:true,offen:true,braucht:function(){return unten()||T.karteAuf(ORT)},zurueck:'oben',fokus:ORT,zoom:1,hell:'dom:.l4karte .l4unten',zeige:'runter',hinweis:'runterH',warte:unten},
  {name:'hallo',tu:zu,braucht:unten,zurueck:'oben',hell:drill,zoom:1.5,zeige:'hallo'},
  {name:'tafel',wenn:gibt(TAFEL),braucht:unten,zurueck:'oben',offen:true,sperre:[TAFEL],hell:TAFEL,zoom:1.6,zeige:'tafel',hinweis:'tafelH',warte:amBrett},
  {name:'wo',wenn:amBrett,braucht:amBrett,zurueck:'tafel',hell:'dom:#ludus4 .ktf .ktr',zeige:'wo'},
  {name:'schande',wenn:amBrett,braucht:amBrett,zurueck:'tafel',offen:true,hell:'dom:#ludus4 .ktf [data-kt="schande"]',zeige:'schande',hinweis:'schandeH',warte:function(){return blatt()==='schande'}},
  {name:'pranger',wenn:amBrett,braucht:amBrett,zurueck:'tafel',hell:'dom:#ludus4 .ktf',zeige:'pranger'},
  {name:'grube',tu:zu,braucht:unten,zurueck:'oben',hell:'ug-pit',zoom:1,zeige:'grube'},
  {name:'faust',braucht:unten,zurueck:'oben',hell:FAUST,zoom:1,sperre:[FAUST],zeige:'faust',hinweis:'faustH',warte:'karte:'+FAUST},
  {name:'befehl',wenn:anKarte,karte:true,braucht:anKarte,zurueck:'faust',fokus:FAUST,zoom:.9,hell:'dom:#ludus4 .l4u .l4karte',zeige:'befehl'},
  {name:'krank',braucht:unten,zurueck:'oben',hell:'ug-benches',zoom:1,zeige:'krank'},
  {name:'glocke',wenn:gibt(GLOCKE),braucht:unten,zurueck:'oben',hell:GLOCKE,zoom:1.6,zeige:'glocke'},
  {name:'schluss',braucht:unten,zurueck:'oben',hell:drill,zoom:1.5,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
