// WAS DIE DATEI TUT: Die Boten des Intrigenplaners (AT3 Schritt PM2, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMBOTE). Hauptkern, dazu Node für den Test. Trägt Aufträge aus dem Auftragsbuch (buch.js, Weltkern) zum Marktkern und die Antworten zurück.
// bedienen(Meldung, kern): von kernstart.js bei jeder Meldung at3:pm {l:[{q Kennung, art, f 'op'|'h', d, tun, pz}], lage:{tag, orte}}; null = nichts offen. Vorbild raubmarkt.js. Zurück geht der Befehl pmDa.
// Genau einmal: Der Marktkern merkt sich jede Kennung samt Antwort (marktkern.js pmAn), das Auftragsbuch nimmt jede nur einmal. Der Bote darf darum fragen und melden, sooft er will: nach dem Laden, doppelt, zu spät.
// Er fragt, bis der Weltkern nicht mehr fragt. Reine Fragen (ohne tun) und Orte der Lage gibt er nach AUFGEBEN Versuchen auf ({nein:1}), Aufträge nie: Dort heißt keine Antwort nur, dass der Markt noch lädt oder aufholt.
// Kosten: nur solange etwas offen ist, alle zwei Sekunden höchstens 16 Fragen und einmal je Spieltag zwölf Orte. Notausschalter ?pm=0, ?pm2=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm2?=0(?![0-9])/.test(Q),PAUSE=2000,AUFGEBEN=30,MAX_A=2500;
var LM=null,LK=null,LAUF={},UHR=0,NR=0,AN=0;
function karte(){var S=root.AT3SPIEL;return S&&S.karte&&S.karte()||null}
function bedienen(m,kern){LM=m;LK=kern;if(AUS)return;var da={},k;if(m){m.l.forEach(function(e){da[e.q]=1});if(m.lage)m.lage.orte.forEach(function(o){da['o'+m.lage.tag+'/'+o]=1})}for(k in LAUF)if(!da[k])delete LAUF[k];lauf()}
function hebel(f,x){var K=karte();if(!K||!K.hebel||!K.hebel16c)return Promise.resolve(null);return Promise.resolve(f==='h'?K.hebel16c(x):K.hebel(x))}
// Eine Frage je Schlüssel; fertig = {a: Antwort}
function einmal(key,f,x,tun){var L=LAUF[key]||(LAUF[key]={n:0,an:0,a:null});if(L.a||L.an)return Promise.resolve(L);L.an=1;
 return hebel(f,x).then(function(r){var a=r&&(tun?r.pm:f==='h'?r.hebel:r.heb);L.an=0;if(a)L.a=tun||JSON.stringify(a).length<=MAX_A||x.op==='info'?a:{nein:1,grund:'gross'};else if(!tun&&++L.n>=AUFGEBEN)L.a={nein:1};return L},function(){L.an=0;return L})}
function lauf(){var m=LM;if(!m||AN||!m.l.length&&!m.lage)return;AN=1;
 Promise.all([Promise.all(m.l.map(function(e){var x={},n;for(n in e.d)x[n]=e.d[n];x[e.f]=e.art;if(e.tun){x.pm=e.q;x.pz=e.pz}return einmal(e.q,e.f,x,e.tun).then(function(L){return L.a?{kennung:e.q,antwort:L.a}:null})})),
  m.lage?Promise.all(m.lage.orte.map(function(o){return einmal('o'+m.lage.tag+'/'+o,'op',{op:'info',k:o},0)})):null]).then(function(r){AN=0;
  var a=r[0].filter(Boolean),L=r[1]&&r[1].every(function(e){return e.a})?r[1].map(function(e){return e.a}):null;if(LM===m&&LK&&(a.length||L)){var w={q:'pm'+(++NR),a:a};if(L)w.lage={tag:m.lage.tag,a:L.filter(function(i){return !i.nein})};LK.befehl('pmDa',w)}
  if(LM!==m)lauf();else spaeter()},function(){AN=0;spaeter()})}
function spaeter(){if(UHR)return;UHR=root.setTimeout(function(){UHR=0;lauf()},PAUSE);if(UHR&&UHR.unref)UHR.unref()}
var API={AUS:AUS,bedienen:bedienen,lauf:lauf,leeren:function(){LAUF={};LM=null;AN=0}};
if(NODE)module.exports=API;else root.AT3PMBOTE=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
