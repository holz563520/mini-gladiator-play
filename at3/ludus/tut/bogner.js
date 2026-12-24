// WAS DIE DATEI TUT: Tutorial „Bogner“ mit Orontes, Schritt SL13 (SPIELFELD2_FAHRPLAN.md). Nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung, keine eigene Schleife.
// · Nach 1.0 bogner.js (Vorstellung, Pfeil im Kopf, Bogen, Armbrust, Pfund, Kraft) und archer-plot.js („Pfeil im Hinterkopf“) als kurze Szene: zwei Männer tuscheln über Grom, Orontes führt den Schuss an
//   seiner Scheibe vor (sein echter Schuss aus npc.js, nur zum richtigen Zeitpunkt), Grom merkt kaum etwas. Es stirbt niemand, nichts im Spielstand ändert sich. Ohne Darlehen, ohne Apfelschuss, ohne Kaufzwang.
// · Orontes und Grom sind die echten Figuren vom Spielfeld, der Laden ist die vorhandene Ansicht (../bogner-laden.js). Der Spieler öffnet ihn selbst und stellt einen Bogen auf mehr Pfund.
// · Startet beim ersten Betreten des Ladens (die Frage kommt einmal je Sekunde); ein angefangenes geht nach dem Laden des Spielstands weiter. Texte sprache/tut-bogner-en.json.
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='bogner',ORT='bowyer',ORO='figur:sf6-orontes',GROM='figur:sf4-schmied',WAHL='bow:1',BLATT='#ludus4 .l4bog',LB=50,geschossen=0,ab=0;
function B(){var b=root.L4BOGNER;return b&&b.laden&&b.offen?b:null}
function kann(){var b=B();return !!b&&!!b.texte()}
function offen(){var b=B();return !!b&&b.offen()}
function figur(w,sonst){return function(){var i=w.slice(6);return root.L4.figuren().some(function(f){return f.id===i})?w:sonst}}
var oro=figur(ORO,ORT),grom=figur(GROM,'forge');
function pfund(){var e=D.querySelector(BLATT+' [data-bglb="'+WAHL+'"]');return e?+e.value:LB}
function kraft(){var b=root.L4BOGNER;return b&&b.kraft?b.kraft('bow',pfund()):0}
// Stelle im Laden: rollt sie herein, sobald sie außerhalb liegt (nach dem Drehen, nach dem Umstellen); unten im Blatt, damit die Blase darüber Platz hat
function stelle(q){return function(){var k=D.querySelector(BLATT),e=k&&k.querySelector(q),b,c;if(!e)return null;b=e.getBoundingClientRect();c=k.getBoundingClientRect();
 if(b.top<c.top+4||b.bottom>c.bottom-4)k.scrollTop+=b.bottom-(c.bottom-14);return 'dom:.l4bog '+q}}
function zeile(z,q){return stelle('[data-bg="'+z+'"]'+(q?' '+q:''))}
function rein(){root.L4.karteZu()}      // die Karte des Hauses liegt unter dem Laden und nähme der Blase den Platz
function raus(){var b=B();if(b&&b.offen())b.zu()}
// Orontes schießt sonst nur ab und zu (npc.js wandern → schuss); hier bekommt er denselben Schuss jetzt: hin zum Stand, zielen, Pfeil in die Scheibe
function vorfuehren(){geschossen=0;ab=Date.now();var N=root.L4NPC,p=N&&N.personen().filter(function(x){return x.id==='orontes'})[0];if(!p||!p.an)return;
 var x=Math.round(p.x),y=Math.round(p.fy),l=Math.hypot(1405-x,351-y);p.schuss={pf:{pt:[{x:x,y:y},{x:1405,y:351}],l:[0,l],len:l},d:0,stufe:0};p.akt={art:'extra',t:0}}
function bahn(){var b=root.L4.bilder().filter(function(x){return x.id==='sf3-bowyer-scheibe'})[0];return b?[oro,{x:b.x,y:b.y,w:b.w,h:b.h}]:[oro]}
function getroffen(){if(!geschossen&&root.L4.lebendes().some(function(l){return l.id==='sf6-pfeil'}))geschossen=Date.now();return geschossen?Date.now()-geschossen>2200:Date.now()-ab>12000}
function imLaden(name,o){o.name=name;o.karte=true;o.wenn=o.wenn||offen;o.braucht=offen;o.zurueck='laden';o.fokus=ORT;o.zoom=1;return o}

T.neu({figur:{g:'sf4-schmied'},id:ID,ort:ORT,titel:'Orontes explains his bows and crossbows',kopf:'sf6-orontes',
 bedingung:function(){var b=B();if(!b)return false;if(T.stand().some(function(x){return String(x).indexOf(ID+'@')===0}))return true;if(!b.mess().offen)return false;
  if(b.offen()&&!T.laeuft()){T.starte(ID);return false}return true},      // im Laden ist das Feld verdeckt, das Gerüst finge erst nach dem Schließen an
 anfang:function(){raus()},
 werte:function(){return{lb:pfund(),k:kraft()}},
 schritte:[
  {name:'hallo',hell:oro,zoom:1.6,zeige:'hallo'},
  {name:'pfeil',hell:oro,zoom:1.9,zeige:'pfeil'},
  {name:'medicus',hell:oro,zoom:1.9,zeige:'medicus'},
  {name:'laden',sicher:true,wenn:kann,offen:true,hell:ORT,zoom:1,sperre:[ORT,'sf6-orontes'],zeige:'laden',hinweis:'ladenH',warte:offen},
  imLaden('regal',{tu:rein,hell:stelle('.bgk'),zeige:'regal'}),
  imLaden('bogen',{hell:zeile('bow:1'),zeige:'bogen'}),
  imLaden('armbrust',{hell:zeile('crossbow:1'),zeige:'armbrust'}),
  imLaden('pfund',{wenn:function(){return offen()&&pfund()<=LB},offen:true,hell:zeile(WAHL,'select'),marke:'dom:.l4bog [data-bglb="'+WAHL+'"]',zeige:'pfund',hinweis:'pfundH',warte:function(){return pfund()>LB}}),
  imLaden('schaden',{hell:zeile(WAHL),zeige:'schaden'}),
  imLaden('kraft',{hell:zeile(WAHL,'.bgi'),zeige:'kraft'}),
  imLaden('winde',{hell:zeile('crossbow:1','.bgi'),zeige:'winde'}),
  imLaden('lager',{hell:stelle('.bgg'),zeige:'lager'}),
  {name:'grom',sicher:true,tu:raus,hell:grom,zoom:1.5,zeige:'grom'},
  {name:'psst',wer:'a',hell:grom,zoom:1.7,zeige:'psst'},
  {name:'daneben',wer:'b',hell:grom,zoom:1.7,zeige:'daneben'},
  {name:'kurz',wer:'a',hell:grom,zoom:1.7,zeige:'kurz'},
  {name:'schuss',tu:vorfuehren,hell:bahn,zoom:1.5,zeige:'schuss',warte:getroffen},
  {name:'fliege',wer:'g',hell:grom,zoom:1.9,zeige:'fliege'},
  {name:'eimer',hell:oro,zoom:1.6,zeige:'eimer'},
  {name:'schluss',hell:oro,zoom:1.6,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
