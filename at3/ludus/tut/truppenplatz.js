// WAS DIE DATEI TUT: Tutorial „Truppenplatz“ mit dem Drillmeister, Schritt SL14 (SPIELFELD2_FAHRPLAN.md). Nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung.
// · Kartentisch, Sparren auf dem Hof (SF5), dann die Aufstellung. AT3 hat keine Formation wie 1.0 (aufstellung-game.js), nur die Wahl von ein bis drei Männern auf „Kampf wählen“ (AW2, ../../kampfwahl.js).
//   Genau die wird gezeigt: Gesichter antippen, andere Schule, sichere und gefährliche Arena. Losgeschickt wird hier niemand, am Ende geht es zurück. Den ersten Kampf selbst zeigt VB8.
// · Beginnt beim ersten Antippen des Platzes, solange keine andere Führung läuft, nie von selbst: bedingung() ist darum immer falsch. Sonst „Explain this place“.
// Texte sprache/tut-truppenplatz-en.json. Notausschalter ?sl14=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='truppenplatz',ORT='troop-yard',BRETT='mission-board',TISCH={x:704,y:1034,w:184,h:84},GEDULD=15000,t0=0,platz=null;
function el(q){var e=D.querySelector(q);return e&&!e.hidden&&e.getClientRects().length?e:null}
function sichtbar(q){return function(){var e=el(q),k=e&&e.parentElement,b,c;if(!e)return null;while(k&&k!==D.body&&!(k.scrollHeight>k.clientHeight+1&&/auto|scroll/.test(root.getComputedStyle(k).overflowY)))k=k.parentElement;
 if(k&&k!==D.body){b=e.getBoundingClientRect();c=k.getBoundingClientRect();if(b.bottom>c.bottom+1||b.top<c.top-1)k.scrollTop+=b.bottom>c.bottom?b.bottom-c.bottom+4:b.top-c.top-4}return 'dom:'+q}}      // rollt die Stelle in der Karte herein (wie VB8)
// Zwei, die gerade sparren; sonst ihr leerer Platz auf dem Hof. Einmal je Schritt gesucht: gehen die zwei fort, springt die Kamera nicht weg
function sparren(){return platz||(platz=suche())}
function suche(){var P=root.L4PLAN&&root.L4PLAN.PLAETZE.sparren,L=root.L4LEUTE&&root.L4LEUTE.liste?root.L4LEUTE.liste().filter(function(f){return f.tat==='sparren'&&f.sicht&&f.mode==='da'}):[],a=L[0],b,p;
 if(a){b=L.filter(function(f){return f!==a&&Math.abs(f.x-a.x)<70&&Math.abs(f.fy-a.fy)<20})[0];if(b)return{x:Math.min(a.x,b.x)-24,y:Math.min(a.fy,b.fy)-66,w:Math.abs(a.x-b.x)+48,h:78}}
 p=P?P[0]:[[618,802],[664,802]];return{x:p[0][0]-24,y:p[0][1]-66,w:p[1][0]-p[0][0]+48,h:78}}
function kannKampf(){var M=root.L4MISSION,a,b;if(!root.AT3KAMPFSTART||!M)return false;try{a=M.arten().filter(function(x){return x.id==='foreign-arena'})[0];b=a&&a.bereit();return !!b&&!!b.ja}catch(e){return false}}
function wahl(){var K=root.AT3KAMPFWAHL;return K&&K.zustand()||null}
function bereit(){var w=wahl();return !!w&&w.bereit&&w.phase==='wahl'}

if(root.addEventListener&&!/[?&]sl14=0(?![0-9])/.test(root.location&&root.location.search||''))root.addEventListener('ludus4:tap',function(e){if(!e.detail||e.detail.id!==ORT||T.gesehen(ID)||T.laeuft())return;
 root.setTimeout(function(){if(T.karteAuf(ORT)&&!T.gesehen(ID)&&!T.laeuft())T.starte(ID).catch(function(x){if(root.console)console.warn('SL14:',x)})},700)});

T.neu({id:ID,ort:ORT,titel:'The Troop Yard',
 bedingung:function(){return false},
 schritte:[
  {name:'hallo',hell:ORT,zoom:1.1,zeige:'hallo'},
  {name:'tisch',hell:TISCH,zoom:1.6,zeige:'tisch'},
  {name:'sparren',tu:function(){platz=null},hell:sparren,zoom:1.6,zeige:'sparren'},
  {name:'niemand',wenn:function(){return !kannKampf()},hell:BRETT,zoom:1.4,zeige:'niemand'},
  {name:'tafel',wenn:function(){return kannKampf()&&!wahl()},hell:BRETT,zoom:1.6,zeige:'tafel',hinweis:'tafelH',warte:'tap:'+BRETT},
  {name:'auftrag',wenn:function(){return T.karteAuf(BRETT)},karte:true,offen:true,fokus:BRETT,zoom:1,hell:sichtbar('#ludus4 .l4karte [data-l4m-art="foreign-arena"]'),marke:'dom:#ludus4 .l4karte [data-l4m="foreign-arena"]',
   zeige:'auftrag',hinweis:'auftragH',warte:function(){return !T.karteAuf(BRETT)||!!wahl()}},
  {name:'suche',seite:true,wenn:function(){return kannKampf()&&!bereit()},tu:function(){t0=Date.now()},braucht:function(){return !!wahl()||Date.now()-t0<GEDULD},zurueck:'schluss',zeige:'suche',warte:bereit},
  {name:'leute',seite:true,offen:true,wenn:bereit,braucht:bereit,zurueck:'schluss',hell:'dom:#awF .leute',zeige:'leute',hinweis:'leuteH'},
  {name:'gegner',seite:true,wenn:bereit,braucht:bereit,zurueck:'schluss',hell:'dom:#awF .rot',zeige:'gegner'},
  {name:'arenen',seite:true,wenn:bereit,braucht:bereit,zurueck:'schluss',hell:'dom:#awF .arenen',zeige:'arenen'},
  {name:'heim',seite:true,offen:true,wenn:bereit,braucht:function(){return !wahl()||bereit()},zurueck:'schluss',hell:'dom:#awF .zur',zeige:'heim',hinweis:'heimH',warte:function(){return !wahl()}},
  {name:'schluss',hell:ORT,zoom:1.1,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
