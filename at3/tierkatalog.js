// WAS DIE DATEI TUT: Tierkatalog von Arena Theory 3.0 (Schritt T4, 07.12.2026): mischt die Katalogarten aus daten/tierkatalog.json zu den Arten aus
// daten/tiere.json (tiere.js) und zum Verhalten aus daten/tierwelt.json (tierwelt.js) dazu. Beide Dateien und die Tierdateien bleiben unverändert.
// Feste Artnummern: die erste Katalogart bekommt die Nummer „ab“ (16), Lücken nach den Arten aus tiere.json werden mit Platzhaltern ohne Vorkommen
// gefüllt (Kennung „_frei<n>“, Biom 31 gibt es nicht, Dichte 0). So bleiben die Kennungen der Katalogtiere gleich, auch wenn tiere.json später wächst.
// Wächst tiere.json über „ab“ hinaus, wird der Katalog nicht gemischt (Meldung in der Konsole) statt Kennungen zu verschieben.
// Anschluss: im Weltkern und im Tierkern vor tiere.js geladen; sobald tiere.js sich als AT3TIERE einträgt, wird der Katalog dazugemischt (setzeDaten),
// egal welches Modul tiere.js zuerst lädt (Weltkern, Jagd, Wildfang, Beastmaster). In Node: require('./tierkatalog.js').anwenden(require('./tiere.js')).
// Beute flieht vor ihrem Jäger: jagt eine Katalogart eine Art aus tierwelt.json, bekommt diese die Katalogart in ihre Fluchtliste (nur dazu, nie weg).
// Bilder: Kartei-Objekte (ST6-Rinder) über tierwelt „bild“; Zeichnungen aus 1.0 (Bär, Katze, Hund/Wolf) als Blatt aus dem Kampfkern (wildblatt.js),
// welche Arten welches Blatt brauchen, sagt blaetter(). Kosten: einmal beim Laden ein paar Dutzend Einträge, nichts je Tick, nichts hängt an der Weltgröße.
// Notausschalter ?t4=0: die Katalogarten bleiben als Daten stehen (alte Stände laden), entstehen aber nicht mehr (Dichte 0), keine Blätter, Bilder wie vorher.
(function(root){
'use strict';
var SUCHE=(root.location&&root.location.search)||'';
var AUS=/[?&]t4=0/.test(SUCHE);
var KAT=null, NODE=typeof module!=='undefined'&&module.exports;

function lies(n){if(NODE)return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten',n),'utf8'));
 var x=new XMLHttpRequest();x.open('GET','daten/'+n+SUCHE,false);x.send();if(x.status!==200&&x.status!==0)throw new Error(n+' '+x.status);return JSON.parse(x.responseText)}
function kat(){return KAT||(KAT=lies('tierkatalog.json'))}
function setzeKatalog(k){KAT=k;return k}
function kopie(o){return JSON.parse(JSON.stringify(o))}

function platzhalter(nr){return{id:'_frei'+nr,name:'(free)',gruppe:'',biome:[31],dichte:0,herde:[1,1],
 werte:{kraft:[0,0],tempo:[0,0],ausdauer:[0,0],wild:[0,0],gehorsam:[0,0]},beute:{},lebend:0,nachwachsen:1,heilen:1,alter:[0,0],leben:1,gefahr:0}}

// tiere.json + Katalog → Inhalt im Format von tiere.json (Arten aus tiere.json zuerst und unverändert, dann Platzhalter, dann der Katalog)
function mische(tj,k,aus){k=k||kat();var basis=(tj&&tj.arten)||[],ab=k.ab|0;
 if(basis.length>ab){if(root.console)console.warn('Tierkatalog: tiere.json hat '+basis.length+' Arten, mehr als ab = '+ab+'; Katalog nicht gemischt');return tj}
 var A=basis.slice(),da={};A.forEach(function(s){da[s.id]=1});
 while(A.length<ab)A.push(platzhalter(A.length));
 k.arten.forEach(function(s){if(da[s.id])throw new Error('tierkatalog.json: '+s.id+' gibt es schon');da[s.id]=1;var c=kopie(s);delete c.welt;delete c.teil;if(aus)c.dichte=0;A.push(c)});
 var r={};for(var key in tj)r[key]=tj[key];r.arten=A;return r}

// tierwelt.json + Katalog → Inhalt im Format von tierwelt.json
function mischeWelt(tw,k,aus){k=k||kat();var r={},key;for(key in tw)r[key]=tw[key];var W={};for(key in (tw.arten||{}))W[key]=tw.arten[key];
 k.arten.forEach(function(s){if(!s.welt)return;var w=kopie(s.welt);if(aus)w.bild={};W[s.id]=w});
 k.arten.forEach(function(s){(s.welt&&s.welt.jagt||[]).forEach(function(p){var q=W[p];if(!q||(q.flieht||[]).indexOf(s.id)>=0)return;q=kopie(q);q.flieht=(q.flieht||[]).concat([s.id]);W[p]=q})});
 r.arten=W;return r}

// Arten mit Blatt aus 1.0: [{id, datei: 'baer'|'katze'|'hund', sorte}]
function blaetter(k){k=k||kat();if(AUS)return[];var L=[];
 k.arten.forEach(function(s){var b=s.welt&&s.welt.bild&&s.welt.bild.blatt;if(b)L.push({id:s.id,datei:b.datei,sorte:b.sorte})});
 for(var id in (k.blattAlt||{}))L.push({id:id,datei:k.blattAlt[id].datei,sorte:k.blattAlt[id].sorte});return L}

// Katalog in ein geladenes tiere.js mischen (einmal)
function anwenden(TI){if(!TI||TI.__t4)return TI;TI.__t4=1;try{TI.setzeDaten(mische(lies('tiere.json'),kat(),AUS))}catch(e){TI.__t4=0;if(root.console)console.warn('Tierkatalog:',e&&e.message||e)}return TI}

var KA={AUS:AUS,kat:kat,setzeKatalog:setzeKatalog,mische:mische,mischeWelt:mischeWelt,blaetter:blaetter,anwenden:anwenden,platzhalter:platzhalter};
if(NODE){module.exports=KA;return}
root.AT3TIERKAT=KA;
// Falle: trägt sich tiere.js später als AT3TIERE ein, wird der Katalog sofort dazugemischt (nur in Kernen ohne Seite: Weltkern, Tierkern)
if(typeof root.importScripts==='function'&&typeof root.document==='undefined'){var TIw=root.AT3TIERE||null;if(TIw)anwenden(TIw);
 try{Object.defineProperty(root,'AT3TIERE',{configurable:true,enumerable:true,get:function(){return TIw},set:function(v){TIw=v;anwenden(v)}})}catch(e){}}
})(typeof self!=='undefined'?self:this);
