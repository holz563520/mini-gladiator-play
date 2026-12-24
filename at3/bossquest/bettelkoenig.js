// WAS DIE DATEI TUT: Boss 2 der Geschichte „The Ten Creditors“: Crispin the Beggar King (AT3 Schritt BO11, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/bettelkoenig.json · Texte: sprache/bossquest/bettelkoenig-en.json · Bedienung: bossquest/ablauf.js (Rätsel dort seit BO11 für alle Bosse) · Bettler vor dem Tor: bossquest/bettler-tor.js.
// Vorlauf: Ab dem Tag nach Odo sitzt jeden Tag ein Bettler mehr vor dem Tor (tor(z)), niemand erklärt es. Am fünften Tag liegt der Brief da. Es sind immer dieselben fünf, die auch im Rätsel sitzen.
// Wege:
//  crown     Rätsel „riddle“, dann „theft“: Einer von uns nimmt ihm die Blechkrone ab (die mit den leichtesten Fingern stehen oben, angestellte Taschendiebe zuerst). Danach Duell. Zugabe: Die übrigen vier bleiben am Tor
//            und schenken einmal einen Hinweis in einem späteren Rätsel (faden.bettler, bqHilfe).
//  expose    Rätsel, dann laut seinen Namen rufen: höchstens drei gegen fünf in zwei Wellen. 80 Gold aus der Schale.
//  straight  kein Rätsel, alle verprügeln: drei gegen sechs, vier vorn, zwei hinterher. 80 Gold, steht im Buch der Taten.
//  In crown und expose freiwillig vorher „taxmen“: seine Steuereintreiber in der Gasse. Bringt Gold und einen gestrichenen Bettler im Rätsel. Ausgeraubt humpeln die zwei im Kampf mit, getötet fehlen sie und Crispin ist rasend; dann gehen auch von uns nur zwei (sonst zu leicht, wie bei Odo gemessen).
// Falsch geraten: Die Rags umringen den Mann, der hingegangen ist. falsch(z): 'pay' 15 Gold in die Schale (geht auch auf Pump) · 'run' der Beutel bleibt da (nie mehr, als in der Kasse ist) · 'stay' er behält den Beutel und wird
//  verprügelt (kein Gold, keine Bettruhe, nie ein Unantastbarer). Der Weg bleibt offen, am nächsten Tag sitzen sie neu gemischt da.
// Notausschalter ?bo11=0: Crispin meldet sich nicht (nach Odo bleibt das Tor leer wie vor BO11), ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo11=0(?![0-9])/.test(Q))return;
var ID='bettelkoenig',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,TAG=12000,PLAETZE=5;
function hol(f){if(NODE)return require('../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){return DAT||(DAT=hol('daten/bossquest/bettelkoenig.json'))}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function tot(z){return z.bq.faden.hart.indexOf(ID+':taxmen')>=0}      // Tote bleiben tot, auch wenn er wiederkommt
function besucht(z){return z.bq.r.tat.some(function(t){return/\/taxmen$/.test(t)})}      // in diesem Anlauf schon überfallen, egal auf welchem Weg
function entwischt(z){return z.bq.r.zu.some(function(t){return/\/taxmen$/.test(t)})}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead&&p.g.name}).sort(function(a,b){return a-b})}
// Wer hat die leichtesten Finger? Angestellte Taschendiebe zuerst, dann nach Können (diebregeln.js)
function finger(z){var R=mod('AT3DIEBREGELN','diebregeln.js'),P=z.td&&Array.isArray(z.td.P)?z.td.P.map(function(p){return p.pid}):[];return leute(z).filter(function(i){return !z.gla.per[i].ruht}).map(function(i){return[P.indexOf(i)>=0?1:0,R?R.werte(z.gla.per[i].g).k:0,i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||a[2]-b[2]}).slice(0,12).map(function(e){return e[2]})}
function boss(art){var b=D().crispin[art];return b?{boss:ID,basis:b}:{boss:ID}}
// Die Rags: vorn immer die zwei Steuereintreiber (falls sie leben), dahinter gewöhnliche Untertanen
function rags(z,n){var R=kopie(D().rags),w=tot(z)?R.eintreiber:0;return{bande:n-w,stufe:R.stufe,namen:R.namen.slice(w),waffen:R.waffen.slice(w)}}
function lage(z){return tot(z)?'Ohne':besucht(z)?'Matt':''}
function form(z,sie,art,max,ch,o){var l=lage(z),Z={};if(l==='Ohne')Z.rasend=1;if(l==='Matt'&&art!=='duell')Z.angebissen=['b0','b1'];
 return Object.assign({wir:{min:1,max:max,muss:[],ohne:[]},sie:sie,art:art,ort:'markt',zustand:Z,schonen:[],basis:D().rechnung[ch+l]||D().rechnung[ch],text:ch+(art==='duell'&&l==='Matt'?'':l)},o||{})}
var TAXMEN={id:'taxmen',ort:'gasse',frei:1,form:function(z){if(tot(z)||besucht(z)||entwischt(z))return null;var k=kopie(D().gasse),G=D().gold;
 return{art:'gruppe',wir:{min:1,max:k.trupp,muss:[],ohne:[]},sie:[{bande:k.bande,stufe:k.stufe,namen:k.namen,waffen:k.waffen}],zustand:{},schonen:[],basis:D().rechnung.gasse,wahl:[{id:'rob',gold:G.gasse},{id:'kill',hart:1,gold:G.gasseHart}]}}};
var RAETSEL={id:'riddle',raetsel:1,neu:1};

BQ.melde({id:ID,nr:1,frist:D().frist,raetsel:'bettler',vorlauf:D().vorlauf,
 kontakt:function(z){var L=leute(z).filter(function(i){return !z.gla.per[i].ruht}),k={art:z.bq.r.mal>1?'knock':'letter',dann:'letter',tage:D().frist,zug:9};if(L.length)k.mann=String(z.gla.per[L[hash(ID+z.bq.r.mal)%L.length]].g.name).split(' ')[0].slice(0,20);return k},
 // Was vor dem Tor sitzt: erst einer, jeden Tag einer mehr. Die Schale sieht man, wenn sie im Rätsel vorkommt
 tor:function(z){var B=z.bq,R=BQ.raetselHeute(z),n=B.st===0&&B.r.mal===1?B.vl==null?0:Math.max(0,Math.min(PLAETZE,Math.floor(z.tick/TAG)-B.vl)):PLAETZE;if(!R||!n)return null;var P=R.tafel.plaetze.slice(0,n);
  return{n:n,wer:P.map(function(p){return p.id}),voll:P.map(function(p){return p.werte.bowl==='full'?1:0})}},
 hinweise:function(z){return besucht(z)?1:0},
 wege:[
  {id:'crown',schritte:[TAXMEN,RAETSEL,{id:'theft',form:function(z){return{art:'tat',schon:0,rang:finger(z)}}}],
   kampf:function(z){return form(z,[boss(tot(z)?'rasend':'duell')],'duell',1,'duell')},
   zugabe:function(z){var B=z.bq,R=BQ.raetselHeute(z);B.faden.bettler=1;if(R)B.tor=R.tafel.plaetze.map(function(p){return p.id}).filter(function(i){return !BQ.raetselStimmt(z,i)});return{text:'crown'}}},
  {id:'expose',schritte:[TAXMEN,RAETSEL],
   kampf:function(z){return form(z,[rags(z,4),boss('wellen')],'wellen',tot(z)?2:3,'wellen',{welle:tot(z)?[2,1]:[3,2]})},
   zugabe:function(z){return{gold:gold(z,D().gold.schale)}}},
  {id:'straight',gerade:1,hart:1,schritte:[],
   kampf:function(z){return form(z,[rags(z,5),boss('alle')],'wellen',tot(z)?2:3,'alle',{welle:tot(z)?[3,1]:[4,2]})},
   zugabe:function(z){return{gold:gold(z,D().gold.schale)}}}],
 tat:function(z,t){if(t==='taxmen')return !tot(z)&&!besucht(z)&&!entwischt(z);if(t==='theft')return z.bq.r.tat.indexOf('crown/riddle')>=0;return true},
 falsch:function(z,o,zahle){var p=z.gla.per[o.pid];if(!p)return true;
  if(o.wahl==='pay'){zahle(D().gold.frei);return true}
  if(o.wahl==='run'){var n=z.bau?Math.max(0,Math.min(D().gold.beutel,z.bau.gold|0)):0;if(n)zahle(n);return true}
  if(o.wahl==='stay'){if(BQ.geschuetzt(z).leute.indexOf(o.pid)>=0)return false;p.hp=Math.max(5,Math.min(p.hp==null?100:p.hp,D().pruegel));p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1;return true}
  return false},
 danach:function(z,o){if(o.was==='taxmen'&&o.ok)gold(z,o.daten.hart===1?D().gold.gasseHart:D().gold.gasse);return null}});
if(NODE)module.exports={id:ID,D:D,finger:finger};
})(typeof self!=='undefined'?self:globalThis);
