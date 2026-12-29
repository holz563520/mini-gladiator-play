// WAS DIE DATEI TUT: Spielstart schneller (25.12.2026): holt viele kleine Dateien gleichzeitig in den Zwischenspeicher des Browsers, statt dass jede erst nach der vorigen angefragt wird. self.AT3VORAB.hole(teil).
// Ausgeführt wird hier nichts: spiel.js und die Hintergrundkerne laden alles weiter selbst, in der alten Reihenfolge, nur ohne Wartezeit. Fehlt eine Datei in der Liste oder ist sie veraltet, lädt sie wie bisher.
// Liste daten/vorab.json aus einem echten Start: tools/start-messen.cjs … vorab=1 (neu erzeugen, wenn viele Startdateien dazugekommen sind; tests/at3-start.cjs prüft, dass es jede Datei gibt).
// Teile: feld = Spielfeld bis zum ersten Bild · welt = Weltkern und Kampfkern (sobald gewählt ist, spätestens nach dem Feld) · film = Auswahl und Vorgeschichte (nur im Menü) · unten = Räume unter Tage · karte = Bildkern und seine Helfer.
// Kerne: Die Skripte des Spielfelds meldet der Hauptkern an (preload), alles andere holt ein kleiner Hintergrundkern (dieselbe Datei), der Hauptkern bekommt davon nur „fertig“.
// Mit Schaltern in der Adresse haben die Kerne andere Adressen, dann nur feld und unten. Datensparmodus: nur feld. Aus mit ?schnell=0. Kosten: nur Netz, keine Rechnung.
(function(root){'use strict';
var D=root.document,V='1ed9626f';
if(!D){root.onmessage=function(e){var A=e.data.liste,i=0,s=[],k;function strang(){return i<A.length?root.fetch(A[i++],{priority:'low'}).then(function(r){return r.arrayBuffer()}).catch(function(){}).then(strang):null}
  for(k=0;k<e.data.zugleich;k++)s.push(strang());Promise.all(s).then(function(){root.postMessage(e.data.nr)})};return}
var Q=root.location.search,L=null,DA={},c=root.navigator.connection,SPAR=!!(c&&c.saveData),W=null,warte={},nr=0;
if(/[?&]schnell=0(?![0-9])/.test(Q))return;
function liste(){return L||(L=root.fetch('daten/vorab.json?v='+V).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}}))}
function preload(u){return new Promise(function(ok){var l=D.createElement('link');l.rel='preload';l.as='script';l.href=u;l.onload=l.onerror=ok;D.head.appendChild(l)})}
function hol(A,zugleich){if(!A.length||!root.Worker)return Promise.resolve();if(!W){W=new root.Worker('vorab.js?v='+V);W.onmessage=function(e){var f=warte[e.data];delete warte[e.data];if(f)f()};W.onerror=function(){for(var k in warte)warte[k]();warte={}}}
 return new Promise(function(ok){var n=++nr;warte[n]=ok;W.postMessage({nr:n,liste:A,zugleich:zugleich})})}
function hole(teil){if(DA[teil])return DA[teil];if(teil!=='feld'&&SPAR||/^(welt|film|karte)$/.test(teil)&&Q.length>1)return DA[teil]=Promise.resolve();
 return DA[teil]=liste().then(function(J){var F=root.AT3FELDFIGUR/* PK7a */,A=(J[teil]||[]).concat(F&&F.an&&teil==='welt'?F.DATEIEN:[]).map(function(u){u=u.replace('*',V);return F?F.pfad(u):u}),S=teil==='feld'?A.filter(function(u){return/\.js\?/.test(u)}):[];
  return Promise.all(S.map(preload).concat(hol(A.filter(function(u){return S.indexOf(u)<0}),/^(feld|welt)$/.test(teil)?24:8)))})}
// Reihe im Menü: eins nach dem anderen, bis jemand wählt (darf() = false)
function reihe(L,darf){return L.reduce(function(p,t){return p.then(function(){return darf()?hole(t):null})},Promise.resolve())}
root.AT3VORAB={hole:hole,reihe:reihe};
})(self);
