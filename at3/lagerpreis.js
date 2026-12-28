// WAS DIE DATEI TUT: Preise und Verkaufsorte der Lagerhalle „The Stockpile“ (LAGERHALLE_FAHRPLAN.md, Schritt LH6, Schnittstelle Teil 3). Hauptkern und Node, root.AT3LAGERPREIS. Nichts zu sehen.
// orte(id, m) → Promise [{ort, name, tage, gold, stand:0|1, t, angebot}], bester zuerst: höchstens drei Städte in Karrenweite und der eigene Marktstand. gold gilt immer für die ganze Menge m.
//   Städte: die Karrenziele des Weltkerns (kern.fuhrZiele, höchstens 24, gesperrte Orte und Fehden fehlen), je Stadt eine Frage an den Marktkern (Hebel „angebot“, ändert dort nichts).
//   Stand: fester Wert aus dem Lager (kern.lagerhalle ware), wie lagerVerkauf ihn zahlt. tage = Fahrt hin in Spieltagen (eine Nachkommastelle), t = dasselbe in Ticks.
//   Antwortet kein Markt (Karte nicht gestartet, Marktkern rechnet noch oder schweigt), trägt die Liste still = 1 und text = STILL („No news from the markets“); der Stand steht trotzdem da.
// erloes(angebot, id, m): reine Rechnung, dieselbe wie der Verkauf im Marktkern (marktkern.js verkauf: Preis fällt mit der Menge, markt.js ziel). angebot = Feld angebot einer Zeile aus orte();
//   so rechnet die Oberfläche eine andere Menge neu, ohne den Marktkern noch einmal zu fragen (Regel 7). Hier steht kein Wirtschaftskern: nur diese eine Preisformel, gegen markt.js geprüft (tests/at3-lh6.cjs).
// merken(): einmal je Spieltag die zwölf Preisfaktoren des Heimatorts als Befehl lhPreise {tag, ort, p} an den Weltkern (lagerhalle.js, Spielstand z.lh.p). Heimatort = das nächste Karrenziel
//   (die Stadt vor dem Tor). Eine Frage an den Marktkern mit zwölf Waren, eine je Preisgruppe (Reihenfolge gruppen aus daten/lagerhalle.json). → Promise 'ok'|'twice'|'still'|'no_town'|'aus'.
// starten(): hängt merken() an den Tagesbericht (einmal je Spieltag) und versucht es einmal kurz nach dem Start; schweigt der Markt, bis zu VERSUCHE-mal im Abstand von NOCHMAL ms.
// Kosten: nichts je Bild, nichts je Tick. Eine Frage orte() = höchstens 24 kurze Nachrichten an den Marktkern, merken() eine. Notausschalter ?lh=0 und ?lh6=0 (leere Liste, kein Befehl).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&](lh|lh6)=0(?![0-9])/.test(Q),TAG=12000,MAX_ORTE=24,MAX_STAEDTE=3,GR=12,WARTE=5000,NOCHMAL=15000,VERSUCHE=6,STILL='No news from the markets';
var PROBE=null,LETZT=-1,GRUPPEN=null,SRC=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
function kern(){if(PROBE&&PROBE.kern)return PROBE.kern;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function karte(){if(PROBE&&PROBE.karte)return PROBE.karte;var S=root.AT3SPIEL;return S&&S.karte?S.karte():null}
function warte(ms){return new Promise(function(ok){root.setTimeout(function(){ok(null)},ms)})}
function leise(p){return Promise.resolve(p).then(function(x){return x==null?null:x},function(){return null})}

// ── Preis der ganzen Menge (wie markt.js ziel und marktkern.js zielNach, verkauf) ──
function ziel(J,v,a,b){if(!(b>0))return a>0?J.pMin:1;var S=J.sollTage,r=(v+a*S)/(2*b*S),f=r>0?Math.pow(r,-J.elast):J.pMax;return f<J.pMin?J.pMin:f>J.pMax?J.pMax:f}
function erloes(A,id,m){m=Math.max(0,Math.floor(+m||0));if(!A||!m)return 0;
 if(A.stand)return A.id===id&&A.m>0?Math.round(A.wert*m/A.m):0;      // Marktstand: fester Wert je Einheit (lagerhaus.js lagerVerkauf)
 var x=A.w&&A.w[id];if(!x||!A.mj)return 0;var p2=Math.min(x.p,ziel(A.mj,Math.max(0,x.v+m),x.an,x.be));return Math.floor(m*x.b*(x.p+p2)/2)}

// ── Fragen ──
// Karrenziele des Weltkerns, nächste zuerst: [{ort, name, t, offen}], höchstens 24
function ziele(){var K=kern();if(!K||!K.fuhrZiele)return Promise.resolve([]);return leise(K.fuhrZiele()).then(function(a){return a&&Array.isArray(a.ziele)?a.ziele.slice(0,MAX_ORTE):[]})}
// Angebot eines Orts für höchstens 16 Waren; null, wenn der Marktkern nicht antwortet
function angebot(k,W){var M=karte();if(!M||!M.hebel)return Promise.resolve(null);var ms=PROBE&&PROBE.warte||WARTE;
 return Promise.race([leise(M.hebel({op:'angebot',k:k,l:W})),warte(ms)]).then(function(a){return a&&a.heb&&a.heb.w?a.heb:null})}
function besser(a,b){return b.gold-a.gold||a.tage-b.tage||b.stand-a.stand||a.ort-b.ort}
function orte(id,m){var R=[];R.still=0;R.text='';m=Math.floor(+m||0);if(AUS||typeof id!=='string'||!id||id.length>40||!(m>=1))return Promise.resolve(R);var K=kern();
 return Promise.all([ziele(),K&&K.lagerhalle?leise(K.lagerhalle({was:'ware',id:id})):null]).then(function(a){
  var W=a[1],Z=a[0].filter(function(z){return z&&z.offen&&z.ort>=0});
  if(W&&W.m>0&&W.wert>=0){var S={stand:1,id:id,m:W.m,wert:W.wert};R.push({ort:-1,name:'',tage:0,gold:erloes(S,id,m),stand:1,t:0,angebot:S})}
  return Promise.all(Z.map(function(z){return angebot(z.ort,[id])})).then(function(A){var L=[],da=0;
   A.forEach(function(g,i){if(!g)return;da++;if(!g.w[id])return;var z=Z[i];L.push({ort:z.ort,name:String(z.name||'?'),tage:Math.round(z.t*10/TAG)/10,gold:erloes(g,id,m),stand:0,t:z.t,angebot:g})});
   if(Z.length&&!da){R.still=1;R.text=STILL}
   L.sort(besser);L.slice(0,MAX_STAEDTE).forEach(function(e){R.push(e)});R.sort(besser);return R})})}

// ── Tagespreise des Heimatorts ──
// Eine Ware je Preisgruppe, in der Reihenfolge von lhPreise
function gruppen(){if(GRUPPEN)return Promise.resolve(GRUPPEN);var p;
 if(PROBE&&PROBE.daten)p=Promise.resolve(PROBE.daten);else if(NODE)p=Promise.resolve(require('./daten/lagerhalle.json'));
 else p=root.fetch(SRC?SRC.replace(/lagerpreis\.js/,'daten/lagerhalle.json'):'daten/lagerhalle.json'+Q).then(function(r){if(!r.ok)throw new Error('lagerhalle.json '+r.status);return r.json()});
 return p.then(function(d){var W=[],g;for(var id in d.gruppeVon){g=d.gruppeVon[id];if(g>=0&&g<GR&&W[g]===undefined)W[g]=id}for(g=0;g<GR;g++)if(W[g]===undefined)return null;return GRUPPEN=W},function(){return null})}
function merken(){if(AUS)return Promise.resolve('aus');var K=kern();if(!K||!K.befehl)return Promise.resolve('still');
 return Promise.all([ziele(),gruppen(),LETZT<0&&K.lagerhalle?leise(K.lagerhalle({was:'preise',gruppe:0,n:1})):null]).then(function(a){var Z=a[0],G=a[1],P=a[2];
  if(P&&P.length&&P[P.length-1][0]>LETZT)LETZT=P[P.length-1][0];      // was der Spielstand schon hat
  if(!Z.length||!G)return 'no_town';var h=Z[0];
  return angebot(h.ort,G).then(function(A){if(!A||!(A.tag>=0))return 'still';var p=[];
   for(var g=0;g<GR;g++){var x=A.w[G[g]];if(!x||!(x.p>0)||!(x.p<=100))return 'still';p.push(Math.round(x.p*10000)/10000)}
   if(A.tag<=LETZT)return 'twice';K.befehl('lhPreise',{tag:A.tag,ort:h.ort,p:p});LETZT=A.tag;return 'ok'})})}

// ── Einmal je Spieltag ──
var LAEUFT=0,GESTARTET=false;
// Nach dem Tagesbericht hat der Marktkern den neuen Tag oft noch nicht gerechnet ('twice'): dann später noch einmal. Beim Start heißt 'twice' dagegen: der Stand hat den Tag schon
function tagespreis(ev){if(LAEUFT)return;LAEUFT=1;var n=0,start=!ev;(function noch(){merken().then(function(r){if(r==='ok'||r==='aus'||r==='no_town'||(start&&r==='twice')||++n>=VERSUCHE){LAEUFT=0;return}root.setTimeout(noch,PROBE&&PROBE.nochmal||NOCHMAL)},function(){LAEUFT=0})})()}
function starten(){if(AUS||GESTARTET||!root.addEventListener)return;GESTARTET=true;root.addEventListener('at3:tagesbericht',tagespreis);root.setTimeout(function(){tagespreis()},PROBE&&PROBE.nochmal||NOCHMAL)}

var N={AUS:AUS,STILL:STILL,MAX_ORTE:MAX_ORTE,orte:orte,erloes:erloes,merken:merken,starten:starten,ziel:ziel,
 probe:function(o){PROBE=o||null;LETZT=-1;GRUPPEN=null;if(o&&o.aus!=null)AUS=N.AUS=!!o.aus}};
if(NODE)module.exports=N;else root.AT3LAGERPREIS=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
