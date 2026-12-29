// WAS DIE DATEI TUT: Cassian Voss im Komitee (AT3 Schritt PM7, INTRIGENPLANER_FAHRPLAN.md). Phase PM: meldet sich bei AT3KOMITEE an, sucht Ziele, bereitet Vorträge vor, führt die Ketten und schreibt Zettel und Berichte. Weltkern und Node, zeichnet nichts.
// Jede Strategie steht in einer eigenen Datei (strategie-1.js, danach PM8, PM9, PM14) und meldet sich mit AT3PMKETTE.strategie(S) an. Hier steht nur, was für alle gleich ist:
//  Mappe (z.pm.m[S.id]): das eine Ziel, das Cassian gerade vorbereitet. Er fragt den Markt (buch.js frage), legt die Zettel der Glieder ab, beobachtet jeden Tag den Preis und prüft die Wege. Auf den Tisch kommt sie nach SEHEN Tagen mit mindestens zwei Wegen.
//   {k, c, l Angaben aus der Lage, x Notizen der Strategie, i Glied in Arbeit (−1 = alle gefragt), A Antworten dazu, r Runde, tz Tag der Zettel, n {Weg: [geht, Grund, Preis, Tage, Männer]}, st 1 = geprüft, p Preisverlauf}
//  Lauf (z.pm.l[Ziel]): {s, w, k, g, ware, p Preisverlauf, x Notizen}, dazu z.pm.ber[Ziel] = was der Schlussbericht braucht (die letzten drei). p = [[Tag, mit uns, ohne uns]], Gold für 100 Stück; „ohne uns“ ist der Schattenmarkt aus PM2.
// Felder einer Strategie S über die feste Schnittstelle hinaus (id, titel, wege, kern):
//  thema, rang · findet(Ziele aus lage.js, z) → [{c, wert, l}] · zettel(c) → [[Glied, Angaben]] welche Zettel er vom Markt braucht · mehr {frag(c, A, M), akt(c, A, M)} eigene Fragen für die Tafeln
//  frage(Glied, Frage, M) → Frage: die Vorschau eines Glieds auf die ganze Kette beziehen · lies(Glied, Antworten, M) → Antworten, dasselbe für die Auskunft · weg.bau(z, M) → Kette oder null · weg.selten: teuer zu prüfen, darum nur mit neuen Zetteln und zum Vortrag · taugt(z, M) → '' oder Grund, warum die Stadt nicht taugt · vortrag(z, M, Wege) · stand(z, Z, L, M) → {faeden, wirkung} · taeglich(z, Z, L) auch an Wartetagen · vorTag(z, Z, L) nur an Arbeitstagen · ernte(z, Z, L) → Angaben für den Bericht · bericht(z, Z, B)
// Freigabe: von Thomas am 28.12.2026 erteilt, Cassian redet im Spiel (FREI=true). Laufende Ziele laufen auch mit ?pm7=0 weiter.
// Kosten: themen nur Vergleiche und höchstens ein paar Fragen, geprüft wird erst, wenn die Antworten des Markts da sind. Höchstens zwölf Orte je Spieltag. Notausschalter ?pm=0, ?pm7=0: keine neuen Vorträge.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO)return;
var FREI=true,REDET=(FREI||NODE||/[?&]pm7=1(?![0-9])/.test(Q))&&!/[?&]pm7=0(?![0-9])/.test(Q);
var ID='PM',TAG=12000,SEHEN=3,FRISCH=4,RUHE=20,NEIN=5,JE_TAG=3,VERLAUF=40,HER=10,RUNDEN=5;      // Vorschläge (Regel 11): Tage Beobachtung vor dem Vortrag, Zettel neu nach so vielen Tagen, dieselbe Stadt erst wieder nach so vielen, eine abgelehnte nach NEIN Tagen; so viele Städte prüft er höchstens am Tag
function teil(g,f){if(NODE)return root[g]=require('./intrigen/'+f);if(!root[g]&&typeof root.importScripts==='function')root.importScripts('komitee/intrigen/'+f+Q);return root[g]||null}
var BU=teil('AT3PMBUCH','buch.js'),LG=teil('AT3PMLAGE','lage.js'),KE=teil('AT3PMKETTE','kette.js'),GM=teil('AT3PMMARKT','glied-markt.js'),GW=teil('AT3PMWORT','glied-wort.js'),MA=teil('AT3PMMAENNER','glied-maenner.js');
teil('AT3PMS1','strategie-1.js');      // PM7: S1 The Price of Bread
// teil('AT3PMS2','strategie-2.js');   // PM8: S2, S4, S5
// teil('AT3PMS3','strategie-3.js');   // PM9: S3, S7, S8
// teil('AT3PMKLEIN','klein.js');      // PM10: Small Favours, Zwischenstände, Berichte
teil('AT3PMIDEEN','ideen.js');         // PM12: The White Book
// teil('AT3PMS4','strategie-4.js');   // PM14: S6, S9, S10
if(!BU||!LG||!KE||!GM||!GW||!MA)return;

function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function heute(z){return Math.floor(z.tick/TAG)}
function gold(z){return z.bau?z.bau.gold:0}
function feld(z,f){if(!obj(z.pm))z.pm={};if(!obj(z.pm[f]))z.pm[f]={};return z.pm[f]}
function hat(z,f,id){return z.pm&&obj(z.pm[f])&&obj(z.pm[f][id])?z.pm[f][id]:null}
function alle(){return KE.strategien().filter(function(S){return !!S.thema})}
function vonThema(t){return alle().filter(function(S){return S.thema===t})[0]||null}
function vonId(id){return alle().filter(function(S){return S.id===id})[0]||null}

// ── Der Preis, einmal am Tag: der echte (Vorschau ohne Eingriff, Feld jetzt) und der ohne uns (Angebot = der schlechtere aus Markt und Schattenmarkt) ──
function schau(z,art,id,L,k,w,g){var t=heute(z);if(L.pt===t)return;if(BU.frage(z,['p',art,id,'m',t],'vorschau',{k:k,tage:1,e:{art:'liefer',g:g,m:0}})&&BU.frage(z,['p',art,id,'o',t],'angebot',{k:k,l:[w]}))L.pt=t}
function preisDa(L,zu,a,w,g){var t=zu[4],h=L.ph&&L.ph[0]===t?L.ph:(L.ph=[t,0,0,0]),x;if(zu[3]==='m'){x=(a.gruppen||[]).filter(function(e){return e.id===g})[0];if(x)h[1]=x.jetzt}else{x=a.w&&a.w[w];if(x){h[2]=x.p;h[3]=x.b}}
 if(!(h[1]>0&&h[2]>0&&h[3]>0))return;delete L.ph;if(!L.p)L.p=[];L.p.push([t,Math.round(h[1]*h[3]*100),Math.round(h[2]*h[3]*100)]);if(L.p.length>VERLAUF)L.p.splice(1,1)}

// ── Die Mappe: eine Stadt suchen, den Markt fragen, die Wege prüfen ──
function neueMappe(z,S){var N=feld(z,'nm'),t=heute(z),F,x,k;for(k in N)if(!(N[k]>t))delete N[k];F=S.findet(LG.ziele(z,t),z).filter(function(e){return N[e.c.k]==null});if(!F.length)return null;x=F[0];
 return feld(z,'m')[S.id]={k:x.c.k,c:Object.assign(kopie(x.c),{markt:{}}),l:kopie(x.l||{}),x:{},i:0,A:{},r:0,tz:-99,n:{},st:0,p:[]}}
// Taugt nicht: gleich die nächste Stadt, höchstens JE_TAG am Tag
function weg(z,S,M){var P=z.pm,t=heute(z),N;feld(z,'nm')[M.k]=t+NEIN;delete P.m[S.id];if(API.sag)API.sag(M);if(!Array.isArray(P.mt)||P.mt[0]!==t)P.mt=[t,0];if(++P.mt[1]<JE_TAG){N=neueMappe(z,S);if(N)arbeite(z,S,N)}}
function offen(z,S){return (z.pm.fr||[]).some(function(e){return e.zu[0]==='m'&&e.zu[1]===S.id})}
// Reihenfolge: zuerst die eigenen Fragen der Strategie (mehr), dann je Glied ein Zettel. S.frage darf die Vorschau eines Glieds auf die ganze Kette beziehen
function arbeite(z,S,M){var L=S.zettel(M.c),n,F,e,c,id;
 while(M.i>=0&&!offen(z,S)){n=M.i-1;if(n>=L.length){M.i=-1;M.A={};M.tz=heute(z);bewerte(z,S,M);return}
  if(n<0)F=S.mehr?S.mehr.frag(M.c,M.A,M):[];else{e=L[n];id=e[0];c=Object.assign({},M.c,e[1]);F=GM.fragen(id,c,M.A,z);if(S.frage)F=F.map(function(f){return S.frage(id,f,M)})}
  if(F.length&&M.r++<RUNDEN){F.every(function(f){return BU.frage(z,['m',S.id,f.n,M.k],f.art,f.d)});if(offen(z,S))return;M.r--;return}      // Buch voll: morgen weiter
  if(n<0){if(S.mehr)M.x=S.mehr.akt(M.c,M.A,M)}else M.c.markt[GM.schluessel(id,c)]=GM.akte(id,c,S.lies?S.lies(id,M.A,M):M.A,z);
  M.A={};M.r=0;M.i++}}
// Alles geladen? Stadtleute (glied-wort.js) und Häuser der Nachtarbeit (nachtziel.js, kommt nach dem Laden etwas später). Sonst fiele der Weg durch die Nacht still weg
var HAUS=false;
function allesDa(z){if(!GW.fertig(z)){GW.bereit();return false}if(!HAUS){var T=root.AT3NACHTZIEL,h;if(!T&&!NODE&&typeof root.importScripts==='function'){try{root.importScripts('nachtziel.js'+Q)}catch(e){}T=root.AT3NACHTZIEL}if(T&&T.haus){h=T.haus(z,0,0);if(h&&h.grund==='loading')return false}HAUS=true}return true}
function leute(z,c){var L=MA.frei(z,{ziel:c.ziel||''}),n=Math.max(0,MA.daheim(z)-3);return L.slice(0,Math.min(6,n))}
function mitLeuten(z,M){var c=kopie(M.c),L=leute(z,c);if(L.length)c.ids=L;return c}
function bewerte(z,S,M){if(!allesDa(z))return;var c;M.nein=S.taugt(z,M);if(M.nein){weg(z,S,M);return}
 S.wege.forEach(function(W){if(W.selten&&M.n[W.id]&&M.n[W.id][0]&&M.tz!==heute(z))return;var K=W.bau(z,M),R;if(!K){M.n[W.id]=[0,'target',0,0];return}c=mitLeuten(z,M);R=KE.pruefe(z,K,c);M.n[W.id]=[R.ok?1:0,R.grund,R.preis,Math.max(W.tage,R.tage),R.maenner]});M.st=1;M.tb=heute(z)}
function geht(z,M){var n=0,id,w;for(id in M.n){w=M.n[id];if(w[0]&&w[2]<=gold(z)&&w[3]<=30)n++}return n}
function taeglich(z,S){var M=hat(z,'m',S.id),t=heute(z);if(!M){M=neueMappe(z,S);if(!M)return null}
 if(M.i<0&&t-M.tz>=FRISCH){M.i=0;M.A={};M.r=0}if(M.i>=0)arbeite(z,S,M);if(!hat(z,'m',S.id))return null;if(M.p.length>HER)M.p.splice(0,M.p.length-HER);schau(z,'m',S.id,M,M.k,M.c.w,M.c.g);return M}
// Antwort des Markts (buch.js, außerhalb von themen): Hier darf gerechnet werden
function antwort(z,zu,a){var S,M,L;if(zu[0]==='m'){S=vonId(zu[1]);M=S&&hat(z,'m',zu[1]);if(!M||M.k!==zu[3]||M.i<0)return;M.A[zu[2]]=a;arbeite(z,S,M);return}
 if(zu[0]!=='p')return;if(zu[1]==='l'){L=hat(z,'l',zu[2]);if(L)preisDa(L,zu,a,L.ware,L.g);return}
 S=vonId(zu[2]);M=S&&hat(z,'m',zu[2]);if(!M)return;preisDa(M,zu,a,M.c.w,M.c.g);if(M.i<0&&!M.ph&&M.tb!==heute(z))bewerte(z,S,M)}
BU.antwort=antwort;

// ── Themen: einmal je Spieltag ──
function themen(z){var L=[],da={},l=z.pm&&z.pm.l,id,S;KE.schritt(z);MA.nachsehen(z);
 KO.offen(z).forEach(function(Z){if(Z.phase!==ID)return;da[Z.id]=1;var x=hat(z,'l',Z.id);S=vonThema(Z.thema);if(x)schau(z,'l',Z.id,x,x.k,x.ware,x.g);if(x&&S&&S.taeglich)S.taeglich(z,Z,x)});for(id in l||{})if(!da[id])delete l[id];
 if(!REDET)return L;BU.gang(z);if(!(z.ko.ziele.length<3))return L;
 alle().forEach(function(S){if(KO.offen(z).some(function(Z){return Z.phase===ID&&Z.thema===S.thema}))return;var M=taeglich(z,S);if(M&&M.st&&M.p.length>=SEHEN&&geht(z,M)>=2)L.push({id:S.thema,art:'wahl',rang:S.rang||3,titel:S.titel})});return L}

// ── Vortrag ──
// Gleich nach dem Laden eines Spielstands fehlen die Leute der Städte noch ein paar Sekunden: Dann gelten die Zahlen der letzten Prüfung. Angenommen wird erst, wenn alles da ist
function gemerkt(z,S,M){return S.wege.filter(function(W){var n=M.n[W.id];return n&&n[0]&&n[2]<=gold(z)&&n[3]<=30}).map(function(W){var n=M.n[W.id];return{W:W,kette:null,preis:n[2],maenner:n[4]|0,tage:n[3]}})}
function wegeVon(z,S,M){var L=[];if(!allesDa(z))return gemerkt(z,S,M);
 S.wege.forEach(function(W){var K=W.bau(z,M),R=K&&KE.pruefe(z,K,mitLeuten(z,M)),t;if(!R||!R.ok||R.preis>gold(z))return;t=Math.max(W.tage,R.tage);if(t<=30)L.push({W:W,kette:K,preis:R.preis,maenner:R.maenner,tage:t})});return L}
function vortrag(z,t){var S,M,L,Z;if(t.art==='wahl'){S=vonThema(t.id);M=S&&hat(z,'m',S.id);if(!M)throw new Error('keine Mappe');L=wegeVon(z,S,M);if(L.length<2)throw new Error('weniger als zwei Wege');return S.vortrag(z,M,L)}
 Z=KO.ziel(z,t.ziel);S=Z&&vonThema(Z.thema);if(!S)throw new Error('Ziel fehlt: '+t.ziel);return S.bericht(z,Z,hat(z,'ber',Z.id)||{p:[],x:{}})}

// ── Annehmen, Tag, Zettel, Ende ──
function start(z,w,Z){var S=vonThema(Z.thema),M=S&&hat(z,'m',S.id),e,r,c;if(!M)return{ok:0,grund:'target'};e=wegeVon(z,S,M).filter(function(x){return x.W.id===w})[0];if(!e)return{ok:0,grund:'way'};if(!e.kette)return{ok:0,grund:'loading'};c=mitLeuten(z,M);
 e.W.kette=e.kette;r=KE.start(z,Z,{s:S.id,w:w,c:c});if(!r.ok)return r;      // Die Ziele eines Wegs stehen erst mit der Stadt fest, darum bekommt der Weg seine Kette hier. kette.js legt sofort eine Kopie an
 feld(z,'l')[Z.id]={s:S.id,w:w,k:M.k,g:M.c.g,ware:M.c.w,p:M.p.slice(-1),t0:heute(z),x:Object.assign({name:M.l.name},S.merke?S.merke(z,M,Z,e):{})};feld(z,'nm')[M.k]=heute(z)+RUHE;delete z.pm.m[S.id];Z.d={};return{ok:1}}
function tag(z,Z){var S=vonThema(Z.thema),L=hat(z,'l',Z.id),r;if(S&&L&&S.vorTag)S.vorTag(z,Z,L);r=KE.tag(z,Z);return r||undefined}
function stand(z,Z){var S=vonThema(Z.thema),L=hat(z,'l',Z.id),e=KE.stand(z,Z),x=S?S.stand(z,Z,L,L?null:hat(z,'m',S.id)):{faeden:[],wirkung:[]};if(L&&e.schritt[1]&&e.schritt[1].ort==='')e.schritt[1].ort=L.x.name;      // E29 weiß erst unterwegs, wohin der Raubwagen fährt
 return{teil:e.teil,schritt:e.schritt,spieler:e.spieler,faeden:x.faeden,wirkung:x.wirkung}}
function ende(z,Z,wie){var S=vonThema(Z.thema),L=hat(z,'l',Z.id),B,k;if(S&&L){try{B=feld(z,'ber');B[Z.id]={w:L.w,p:L.p,x:Object.assign({},L.x,S.ernte(z,Z,L)),wie:wie};k=Object.keys(B);if(k.length>3)delete B[k[0]]}finally{delete z.pm.l[Z.id]}}KE.ende(z,Z,wie)}

var API={sag:null,mappe:function(z,id){return hat(z,'m',id)},lauf:function(z,id){return hat(z,'l',id)},wege:wegeVon,redet:REDET};      // sag: nur für Tests und Werkzeuge
if(NODE)module.exports=API;root.AT3PM=API;
KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});
})(typeof self!=='undefined'?self:globalThis);
