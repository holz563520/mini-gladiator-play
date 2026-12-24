// WAS DIE DATEI TUT: Tutorial „Sklavenmarkt“ mit Gaius, Schritt VB7 (VOLLBILD_FAHRPLAN.md), zugleich Muster für alle weiteren: nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung.
// Nach 1.0 trader.js (Einzug, Begrüßung, Ware, Preis, markierter Kandidat, Kauf, Abschied). Gaius und die Kandidaten sind die echten Figuren aus npc.js; gekauft wird über die vorhandene Karte
// und den vorhandenen Befehl glaKauf. Anders als 1.0: ein Kauf statt fünf, kein Zwang (Skip in jeder Blase). Texte sprache/tut-sklavenmarkt-en.json.
(function(root){
'use strict';
var T=root.L4TUT;if(!T)return;
var ORT='slave-market',PODEST={x:166,y:1118,w:356,h:112},GAIUS='figur:sf6-haendler',vorher=null,neu=-1;
function G(){return root.AT3SPIEL&&root.AT3SPIEL.glad||null}
function modus(){return root.L4NPC?root.L4NPC.modus():''}
function lot(){var g=G();return g&&g.lot?g.lot.slice(0,5):[]}
function da(){return lot().some(Boolean)&&(modus()==='einzug'||modus()==='markt')}
function zieht(){return modus()==='einzug'&&da()}
function preis(){var g=G();return g&&g.preis||100}
function reicht(){var g=G();return !!g&&(g.gold|0)>=preis()}
function reihe(){return lot().map(function(c,i){return c?'figur:sf6-kand-'+i:null}).filter(Boolean)}
function offen(){return da()&&T.karteAuf('haendler')}
function zurueck(){return da()?'waehle':'schluss'}
function gekauft(){var L=lot();if(!vorher)return false;for(var i=0;i<vorher.length;i++)if(vorher[i]&&!L[i]){neu=i;return true}return false}

T.neu({id:'sklavenmarkt',ort:ORT,titel:'Gaius explains the slave market',figur:{g:GAIUS},
 bedingung:function(){var g=G();return !!g&&(g.heute|0)<3&&da()},      // erste drei Spieltage: ältere Spielstände werden nicht belästigt
 anfang:function(){vorher=null;neu=-1},
 werte:function(){return{preis:preis()}},
 schritte:[
  {name:'leer',wer:'schild',wenn:function(){return !da()},hell:PODEST,zoom:1,zeige:'leer'},
  {name:'zug1',immer:true,wenn:zieht,fokus:GAIUS,hell:GAIUS,zoom:1.25,zeige:'platz',warte:5000},
  {name:'zug2',immer:true,wenn:zieht,fokus:GAIUS,hell:GAIUS,zoom:1.25,zeige:'los',warte:5500},
  {name:'zug3',immer:true,wenn:zieht,fokus:GAIUS,hell:GAIUS,zoom:1.25,zeige:'husten',warte:function(){return !zieht()}},
  {name:'hallo',wenn:da,hell:GAIUS,zoom:1.6,zeige:'hallo'},
  {name:'ware',wenn:da,hell:PODEST,zoom:1.05,zeige:'ware'},
  {name:'preis',wenn:da,hell:GAIUS,zoom:1.6,zeige:'preis'},
  {name:'waehle',sicher:true,wenn:da,braucht:da,zurueck:'schluss',hell:reihe,zoom:1.05,zeige:'waehle',hinweis:'tippen',warte:'karte:haendler',
   sperre:function(){return reihe().map(function(x){return x.slice(6)})}},
  {name:'pleite',karte:true,wenn:function(){return offen()&&!reicht()},fokus:PODEST,hell:'dom:.l4karte',zeige:'pleite'},
  {name:'papiere',karte:true,wenn:function(){return offen()&&reicht()},braucht:offen,zurueck:zurueck,fokus:PODEST,zoom:1,hell:'dom:.l4karte',zeige:'papiere'},
  {name:'kauf',karte:true,offen:true,wenn:function(){return offen()&&reicht()},braucht:function(){return offen()||gekauft()},zurueck:zurueck,fokus:PODEST,zoom:1,hell:'dom:.l4karte',marke:'dom:.l4karte [data-l4kauf]',zeige:'kauf',hinweis:'kaufen',
   tu:function(){vorher=lot();var b=root.document.querySelector('#ludus4 .l4karte [data-l4kauf]');if(b)b.scrollIntoView({block:'nearest'})},warte:gekauft},
  {name:'verkauft',wenn:function(){return neu>=0},fokus:function(){return 'figur:sf6-kand-'+neu},hell:function(){return 'figur:sf6-kand-'+neu},zoom:1.3,zeige:'verkauft'},
  {name:'bett',wenn:function(){return neu>=0},sicher:true,hell:'barracks',zoom:1,zeige:'bett'},
  {name:'schluss',wer:'g',wenn:da,hell:GAIUS,zoom:1.5,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
