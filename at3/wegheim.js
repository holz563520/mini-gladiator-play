// WAS DIE DATEI TUT: Beute ins Lager (AT3 Schritt WL9, WEGELAGERER_FAHRPLAN.md): räumt ein, was Träger oder die heimkehrende Bande am Tor abliefern (z.gla.wl.depot aus wegelager.js, WL3).
//   Waren und Karren → Lagerhaus als Beute (Stand Fenced Goods) zum Hehlerwert (hehlerProzent vom Marktwert, wie beim Überfall über Deal with it) · Ausrüstung → Waffenkammer · Gold → Kasse
//   Ochsen → Stall oder Beastrium über heimbringen.js (TF3b), schon verschnitten; ist kein Platz oder kein Zwinger da, kauft Rabies für 40 % vom Zwingerpreis (WL13, wildfang.js raubProzent); auch im Stall behalten sie das Zeichen raub (Regel 24: erbeutet, nie gekauft)
// Nichts doppelt, nichts verloren: Alles liegt immer an genau einer Stelle. Jeder Posten wird erst gebucht und im selben Zug vom Tor genommen, alles innerhalb eines Ticks, also nie halb gespeichert.
// Was keinen Platz findet (Lagerhaus voll, keine Waffenkammer), bleibt am Tor liegen; wegelager.js versucht es jede Spielstunde wieder. Kein eigener Spielstand, alte Stände mit Beute am Tor werden eingeräumt.
//   raeume(z, W) → null (nichts zu tun oder nichts ging) oder {waren, wert, stuecke, gold, karren, stall, beast, rabies, erloes, rest}; rest 1 = am Tor liegt noch etwas
// Wiederverwendet (Regel 17): lagerhaus.js, beute.js (Waffenkammer und Schmied), heimbringen.js, ochsenstall.js. Kosten: nur wenn etwas am Tor liegt, nie je Tick. Nur Weltkern.
// Zahlen in daten/wegelager.json (Vorschläge, Regel 11). Notausschalter ?wl9=0: die Beute bleibt am Tor liegen wie vor WL9.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]wl9=0(?![0-9])/.test(Q);
var JE=24,OCHSE={stufe:2,hp:100,w:[50,50,50,20,50]};      // Stücke je Eintrag (beute.js MAX); ein Zugochse: mittlere Werte, zahm
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function LAG(){return mod('AT3LAGER','lagerhaus.js')}
function BEU(){return mod('AT3BEUTE','beute.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function HEIM(){return mod('AT3HEIM','heimbringen.js')}
function OST(){return mod('AT3OCHSENSTALL','ochsenstall.js')}
function WF(){return mod('AT3WILDFANG','wildfang.js')}
function TI(){return mod('AT3TIERE','tiere.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function D(){return mod('AT3WEGELAGER','wegelager.js').D()}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function istLeer(v){return !v.waren.length&&!v.gold&&!v.stuecke.length&&!v.ochsen.length&&!v.karren}

// ── Waren und Karren ins Lagerhaus: ganz oder gar nicht je Sorte ──
function waren(z,v,R){var L=LAG(),p=D().hehlerProzent/100;if(!L)return;
 v.waren=v.waren.filter(function(e){var g=Math.round(e[3]*p);if(!L.beuteRein(z,e[0],String(e[1]||e[0]).slice(0,40),e[2],g,{art:'w',ort:''}))return true;R.waren+=e[2];R.wert+=g;return false});
 if(v.karren&&L.beuteRein(z,'carts','Carts',v.karren,Math.round(v.karren*D().karrenWert*p),{art:'w',ort:''})){R.karren+=v.karren;v.karren=0}}
function gold(z,v,R){if(!v.gold)return;if(!z.bau){if(!BAU())return;z.bau=BAU().neu()}z.bau.gold+=v.gold;z.bau.zaehler=(z.bau.zaehler|0)+1;R.gold+=v.gold;v.gold=0}
function stuecke(z,v,R){var B=BEU(),W=WAF();if(!v.stuecke.length||!z.wk||!B||!W||W.AUS)return;while(v.stuecke.length){var T=v.stuecke.splice(0,JE);B.einraeumen(z,T,'');R.stuecke+=T.length}}

// ── Ochsen ──
function artNr(sorte){var A=TI().D().arten;for(var i=0;i<A.length;i++){var q=A[i].quelle;if(q&&q.datei==='stier.js'&&q.rasse===sorte)return i}return -1}
// Alle Tabellen vorher laden: Fehlt eine, bleibt der Ochse am Tor, statt halb gebucht zu werden
function tierBereit(){var H=HEIM(),W=WF(),O=OST();if(!H||H.AUS||!W||W.AUS||!O||!TI())return false;try{TI().D();W.D();O.daten();return true}catch(e){if(root.console)console.warn('Ambush oxen:',e);return false}}
function ochsen(z,v,R){if(!v.ochsen.length||!tierBereit())return;var a=z.gla;
 v.ochsen=v.ochsen.filter(function(o,i){var nr=artNr(o.sorte);if(nr<0)return true;
  // Kennung nur für Name und Anlage (heimbringen.js): fest aus Welt, Zeit und Reihe, je Ochse eine andere
  var id=mix((z.wg?z.wg.seed:z.seed)^mix(z.tick+1)^Math.imul(R.stall+R.beast+R.rabies+i+1,0x9e3779b1)),b=HEIM().bringe(z,{id:id,art:nr,sorte:o.sorte,name:o.name,klasse:'rind',raub:1,stufe:OCHSE.stufe,hp:OCHSE.hp,w:OCHSE.w.slice()});if(!b)return true;
  if(b.wo==='rabies'){R.rabies++;R.erloes+=b.gold;return false}
  var T=a.wf.tiere,t=T[T.length-1];t.her=[Math.floor(a.sx/64),Math.floor(a.sy/64)];if(o.schnitt)OST().verschnitten(z,t.id);if(b.wo==='stall')R.stall++;else R.beast++;return false})}

function raeume(z,W){var v=W&&W.depot;if(AUS||!v||!z.gla||!z.gla.platz)return null;var R={waren:0,wert:0,stuecke:0,gold:0,karren:0,stall:0,beast:0,rabies:0,erloes:0,rest:0};
 gold(z,v,R);waren(z,v,R);stuecke(z,v,R);ochsen(z,v,R);
 if(istLeer(v))W.depot=null;else R.rest=1;
 return R.waren||R.stuecke||R.gold||R.karren||R.stall||R.beast||R.rabies||!W.depot?R:null}

var H={get AUS(){return AUS},schalter:function(v){AUS=!!v},OCHSE:OCHSE,raeume:raeume};
if(NODE)module.exports=H;else root.AT3WEGHEIM=H;
})(typeof self!=='undefined'?self:this);
