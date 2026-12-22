// WAS DIE DATEI TUT: Beute vom Raubzug selbst verkaufen (AT3 Schritt RZ7, RAUBZUG_FAHRPLAN.md; self.AT3RAUBMARKT). Hauptkern, dazu Node für den Test. Verbindet den Trupp im Weltkern (raubzug.js) mit dem Marktkern.
// orte(R) → Versprechen: die Städte für raubladen.js zeige({orte}); R = Antwort von kern.raubzug() beim Aufladen (R.orte: Ort, Fahrzeit, Sperre). Dazu je Ort erloes([[Ware, Menge]]) = Gold, das der Markt heute für genau
//   diese Ladung zahlt: dieselbe Rechnung wie marktkern.js hebelAn „verkauf“, Ware für Ware, große Mengen drücken den Preis. Bis zur Ankunft kann sich der Markt bewegen. Antwortet er nicht, ist der Ort mit Grund gesperrt.
// bedienen(Meldung, kern): von kernstart.js bei jeder Meldung at3:raubzug. „frage“ (Trupp steht am Markt) → verkaufen wie eine Fuhre (fuhren.js handeln) → Befehl rzMarkt. „fehlt“ (Merkzettel des Weltkerns) → die
//   Beute aus dem Markt des beraubten Orts nehmen → Befehl rzFehlt.
// Genau einmal: je Kennung läuft nur ein Handel; was schon verkauft ist, merkt sich handeln(); fertig ist er erst, wenn der Weltkern nicht mehr fragt. Gold bucht allein der Weltkern, und nur auf die erste Antwort.
// Kosten: nur beim Öffnen der Ladeansicht und bei der Ankunft, nichts je Bild, nichts je Tick. Texte sprache/raubmarkt-en.json. Notausschalter ?rz7=0, ?rz=0: keine Stadt zur Wahl, kein Handel, die Ware fährt heim.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]rz7?=0(?![0-9])/.test(Q),SKRIPT=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
var BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VER=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',ANH=VER?'?v='+VER:'',PAUSE=2000,AUFGEBEN=30;
var TX=null,FUL=null,LM=null,LK=null,LAUF={},LNR=0,UHR=0;
function texte(){if(TX)return Promise.resolve(TX);if(NODE)return Promise.resolve(TX=require('./sprache/raubmarkt-en.json'));return root.fetch(BASIS+'sprache/raubmarkt-en.json'+ANH).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){return TX=j},function(){return{}})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function karte(){var S=root.AT3SPIEL;return S&&S.karte&&S.karte()||null}
function fuhren(){if(NODE)return Promise.resolve(require('./fuhren.js'));if(root.AT3FUHREN)return Promise.resolve(root.AT3FUHREN);
 return FUL||(FUL=new Promise(function(ja,nein){var s=root.document.createElement('script');s.src=BASIS+'fuhren.js'+ANH;s.onload=function(){ja(root.AT3FUHREN)};s.onerror=function(){FUL=null;nein(new Error('fuhren.js'))};root.document.head.appendChild(s)}))}
function warte(ms){return new Promise(function(ok){root.setTimeout(ok,ms)})}

// ── Preis der ganzen Ladung (wie markt.js ziel und marktkern.js zielNach, verkauf) ──
function ziel(J,v,a,b){if(!(b>0))return a>0?J.pMin:1;var S=J.sollTage,r=(v+a*S)/(2*b*S),f=r>0?Math.pow(r,-J.elast):J.pMax;return f<J.pMin?J.pMin:f>J.pMax?J.pMax:f}
// A = Antwort des Marktkerns auf op „angebot“, L = [[Ware, Menge]] in der Reihenfolge des Verkaufs. Waren einer Gruppe teilen sich Vorrat und Preis
function erloes(A,L){var gold=0,V={};(L||[]).forEach(function(e){var x=A&&A.w[e[0]],m=Math.max(0,+e[1]||0);if(!x||!m)return;var v=V[x.g]==null?x.v:V[x.g],p2=Math.min(x.p,ziel(A.mj,Math.max(0,v+m),x.an,x.be));V[x.g]=v+m;gold+=Math.floor(m*x.b*(x.p+p2)/2)});return gold}

// ── Städte für das Aufladen ──
function angebot(k,W,o){var n=0;return(function noch(){var K=karte();if(!K||!K.hebel)return Promise.resolve(null);
 return Promise.race([Promise.resolve(K.hebel({op:'angebot',k:k,l:W})),warte(o.warten*4).then(function(){return null})]).then(function(a){if(a&&a.heb)return a.heb;return ++n>=o.versuche?null:warte(o.warten).then(noch)},function(){return null})})()}
function grund(e,R){if(e.grund==='blocked')return t('ort.zu');if(e.k===R.ziel.k&&!e.tage){var W=R.ziel.waren.concat(R.ziel.tiere||[]);return t('ort.eigen',{w:W.length?W[0].name||W[0].w:'Loot'})}return t(!e.tage?'ort.heute':e.tage===1?'ort.gestern':'ort.beraubt',{n:e.tage})}
function orte(R,o){if(AUS||!R||!R.ziel||!R.orte||!R.orte.length)return Promise.resolve([]);o={warten:o&&o.warten||500,versuche:o&&o.versuche||8};var W=R.ziel.waren.concat(R.ziel.tiere||[]).map(function(e){return e.w});
 return texte().then(function(){return Promise.all(R.orte.map(function(e){var x={k:e.k,name:e.name,t:e.t,grund:e.grund?grund(e,R):'',preise:{},erloes:function(){return 0}};if(x.grund)return x;
  return angebot(e.k,W,o).then(function(A){if(!A){x.grund=t('ort.still');return x}for(var w in A.w)x.preise[w]=A.w[w].b*A.w[w].p;x.erloes=function(L){return erloes(A,L)};return x})}))})}

// ── Ankunft am Markt, Merkzettel ──
function bedienen(m,kern){LM=m;LK=kern;if(AUS)return;var da={};if(m&&m.frage)da['v'+m.frage.q]=1;(m&&m.fehlt||[]).forEach(function(e){da['f'+e.q]=1});for(var k in LAUF)if(!da[k]&&LAUF[k].fertig)delete LAUF[k];lauf()}
function lauf(){var m=LM;if(!m)return;if(m.frage)einmal('v'+m.frage.q,function(L){return verkaufen(m.frage,L)},'rzMarkt');(m.fehlt||[]).forEach(function(e){einmal('f'+e.q,function(L){return wegnehmen(e,L)},'rzFehlt')})}
function einmal(key,tu,art){var L=LAUF[key]||(LAUF[key]={n:0,an:0,fertig:0,id:++LNR});if(L.an||L.fertig)return;L.an=1;tu(L).then(function(w){L.an=0;if(LAUF[key]!==L)return;if(w&&LK){L.fertig=1;LK.befehl(art,w)}else spaeter()},function(){L.an=0;spaeter()})}
function spaeter(){if(UHR)return;UHR=root.setTimeout(function(){UHR=0;lauf()},PAUSE);if(UHR&&UHR.unref)UHR.unref()}
function verkaufen(q,L){return fuhren().then(function(F){return F.handeln({art:'bringen',nr:1,q:'rz'+q.q+'/'+L.id,ort:q.ort,l:q.l,waffen:0,kasse:0})}).then(function(e){return e?{q:q.q,l:e.l}:null})}
function wegnehmen(e,L){var K=karte();if(!K||!K.sabotage)return Promise.resolve(null);return Promise.resolve(K.sabotage(e.ort,[{weg:e.l}])).then(function(a){return a&&a.sab||++L.n>=AUFGEBEN?{q:e.q}:null})}

var API={get AUS(){return AUS},orte:orte,erloes:erloes,bedienen:bedienen,leeren:function(){LAUF={}}};
if(NODE)module.exports=API;else root.AT3RAUBMARKT=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
