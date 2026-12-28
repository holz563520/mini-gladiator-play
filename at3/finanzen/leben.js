// WAS DIE DATEI TUT: FI6 (FINANZEN_FAHRPLAN.md): Leben um Silvius Greasepalm (self.L4SILVIUSLEBEN): Wortwechsel an jedem Halt des Rundgangs, 23 kleine Szenen am Stand und unterwegs, 31 Sätze für die Bühne in The Books.
// · Texte: ../sprache/finanzen-leben-en.json (Aufbau dort im Hinweis). Jede Zahl kommt aus kern.kassenbuch({was:'bild'}), aus dem Plan des Rundgangs (sack) oder aus der Lage des Stands; fehlt sie, fällt der Satz weg.
// · Auswahl (auch Node, tests/at3-fi6.cjs): lage(…) macht aus Kassenbuch und Einfällen (FI7) die Lage eines Halts, waehle(…) nimmt daraus einen Wortwechsel, der an den letzten RUHE Abenden nicht dran war. Reihenfolge:
//   Todestag (nur Halle) → laufender Einfall (gepeitscht, beleidigt, bezahlt, …) → Rekord → nichts oder Gold und Allgemeines gemischt. Gemerkt wird nur, was zu hören war, zwölf Abende lang (localStorage, nie im Spielstand).
// · Todestag eines eigenen Manns: Sätze mit † (Witz über Tote) entfallen überall, an der Halle gibt es nur die stillen Sätze aus „trauer“.
// · Nachbarn sind immer die echten Figuren des Felds (Gaius, Diebe, Maler, Tullius, Gluttonius, Dormius, Totengräber, Gladiatoren, Refund und Krähen vom Markt über L4MARKTLEBEN.leih, Ochsen am Ring). Hehler, Wachstube,
//   Wärter und die Halle antworten als Stimme aus dem Haus. Ist ein Nachbar nicht da, sagt Silvius nur seinen ersten Satz. Neu gemalt sind nur Münze, Rechnung und Beutel; Refund, Krähe, Ratte und Träger im Hof sind die Bilder aus FI2.
// · Anschluss: hängt sich selbst ein. Stand: umhüllt L4FINANZSTAND.neu (Feld und Seite). Rundgang: L4SILVIUS.halt (true = sein fester Satz schweigt) und L4SILVIUS.plan/lage. Bucht nichts, ruft keinen Befehl.
//   Spielt FI8 an einem Halt eine Szene, schweigt hier alles (fremd). schweig(station) bricht den Wortwechsel dort ab. sagt() = was heute zu hören war.
// · Leistung: außerhalb von 16 bis 19:30 Uhr und ohne Szene nur viermal je Sekunde ein Blick auf den Rundgang; außer Sicht redet und spielt niemand.
// Notausschalter: ?fi=0, ?fi4=0, ?fi6=0 (Datei wird nicht geladen, Stand und Rundgang wie nach FI5). Bilder und Video tools/fi6-bilder.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
// ══════ Rechnung (auch Node) ══════
var RUHE=10,MERK=12,IDEE={peitsche:1,anfeuern:1,bezahlen:1,teurer:1,billiger:1,schneller:1,rahmen:1,taschen:1,schale:1};
// Zeile „†s: … | t: …“ → {id, tod, z: [[Sprecher, Text], …]}
function lies(s,id){var tod=s.charAt(0)==='†';return{id:id,tod:tod?1:0,z:(tod?s.slice(1):s).split(' | ').map(function(t){return[t.charAt(0),t.slice(3)]})}}
function toepfe(H){var O={},n,k;for(n in H){O[n]={};for(k in H[n])O[n][k]=H[n][k].map(function(s,i){return lies(s,k+i)})}return O}
function streu(a,b,c){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h^(c|0),0x27D4EB2F);h^=h>>>16;return h>>>0}
// tage = Kassenbuch (ältester zuerst, heute als letzter), ids = Quellen der Station → {w: Einnahmen der letzten sieben fertigen Tage, b: bester fertiger Tag, n: fertige Tage}
function rueckblick(tage,ids){var T=(tage||[]).slice(0,-1),b=0,w=0;T.forEach(function(t,i){var e=0;ids.forEach(function(q){if(t.q[q])e+=t.q[q][0]});if(e>b)b=e;if(i>=T.length-7)w+=e});return{w:T.length?w:null,b:b,n:T.length}}
// o = {nr, plus, sack, kasse, tage, ids, laufend, trauer} → {pot: Vorrang, art: 'gold'|'nichts', zahl: {g, b, w, s, k}, trauer}
function lage(o){var r=rueckblick(o.tage,o.ids||[]),pot=null,z={};if(o.nr>=9?o.sack>0:o.plus>0){if(o.nr<9)z.g=o.plus}if(o.sack>0)z.s=o.sack;if(o.kasse>0)z.k=o.kasse;if(r.w>0)z.w=r.w;if(r.b>0)z.b=r.b;
 if(o.nr===7&&o.trauer)pot='trauer';else{(o.laufend||[]).forEach(function(e){if((o.ids||[]).indexOf(e.quelle)<0||pot)return;if(e.phase==='laeuft'&&IDEE[e.id])pot=e.id;else if(e.phase==='neben'&&e.id==='peitsche')pot='beleidigt'});
  if(!pot&&o.nr<9&&r.n>=5&&r.b>0&&o.plus>r.b)pot='rekord'}
 return{pot:pot,art:(o.nr>=9?o.sack:o.plus)>0?'gold':'nichts',zahl:z,trauer:o.trauer?1:0}}
function tausend(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function fuelle(s,Z){var ok=true,t=s.replace(/\{(\w+)\}/g,function(_,k){if(Z[k]===undefined||Z[k]===null){ok=false;return''}return tausend(Z[k])});return ok?t:null}
function passt(e,L){return !(L.trauer&&e.tod)&&e.z.every(function(z){return fuelle(z[1],L.zahl)!==null})}
// P = Töpfe einer Station, L = lage(), LOG = [[tag, id], …] dieser Station → Wortwechsel oder null. Gleicher Abend, gleiche Antwort
function waehle(P,L,LOG,tag,saat){var alt={},da=null;(LOG||[]).forEach(function(e){if(e[0]===tag)da=e[1];if(alt[e[1]]===undefined||e[0]>alt[e[1]])alt[e[1]]=e[0]});
 function hole(id){for(var k in P)for(var i=0;i<P[k].length;i++)if(P[k][i].id===id)return P[k][i];return null}
 if(da){var d=hole(da);if(d&&passt(d,L))return d}
 function topf(k){return(P[k]||[]).filter(function(e){return passt(e,L)})}function frisch(A){return A.filter(function(e){return alt[e.id]===undefined||tag-alt[e.id]>=RUHE||alt[e.id]>tag})}
 function eins(A,q){return A[streu(saat,tag*31+q,A.length)%A.length]}
 var A;if(L.pot){A=frisch(topf(L.pot));if(A.length)return eins(A,1)}
 if(L.pot==='trauer'){A=topf('trauer')}else{var B=frisch(topf(L.art)),C=frisch(topf('egal'));if(B.length&&(!C.length||streu(saat,tag,7)%100<45))return eins(B,2);if(C.length)return eins(C,3);A=topf(L.art).concat(topf('egal'))}
 if(!A.length)return null;return A.sort(function(x,y){return(alt[x.id]===undefined?-1:alt[x.id])-(alt[y.id]===undefined?-1:alt[y.id])})[0]}
// Merkliste: höchstens MERK Abende, Einträge aus der Zukunft (anderer Spielstand) fallen weg
function merke(LOG,tag,id){return(LOG||[]).filter(function(e){return e[0]<tag&&tag-e[0]<MERK}).concat([[tag,id]])}
var RECHNUNG={RUHE:RUHE,lies:lies,toepfe:toepfe,rueckblick:rueckblick,lage:lage,fuelle:fuelle,waehle:waehle,merke:merke,streu:streu};
if(NODE){module.exports=RECHNUNG;return}

// ══════ Texte und Merkliste ══════
var D=root.document,F=root.L4FINANZSTAND,SUCH=root.location&&root.location.search||'';if(!D||!F||/[?&]fi6?=0(?![0-9])/.test(SUCH))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?[^#]*/)||[''])[0],SPEICHER='at3-silvius-leben',MERKEN=!/[?&]nosave\b/.test(SUCH);
var TX=null,P=null,LOG={},L4=root.L4,M={bereit:false,fehler:'',saetze:0,szenen:0,n:0,ms:0,max:0},HEUTE=[],TRAUER=0,ZN=20261231;
function zf(){ZN=ZN*16807%2147483647;return ZN/2147483647}      // nur Darstellung, kein Spielzufall
function jetzt(){return root.performance.now()}
if(MERKEN)try{var alt0=JSON.parse(root.localStorage.getItem(SPEICHER)||'null');if(alt0&&alt0.v===1&&alt0.L)LOG=alt0.L}catch(e){}
function speichern(){if(MERKEN)try{root.localStorage.setItem(SPEICHER,JSON.stringify({v:1,L:LOG}))}catch(e){}}
function notiere(k,tag,id){LOG[k]=merke(Array.isArray(LOG[k])?LOG[k]:[],tag,id);speichern()}
var BEREIT=root.fetch(BASIS+'../sprache/finanzen-leben-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('finanzen-leben-en.json '+r.status);return r.json()}).then(function(j){TX=j;P=toepfe(j.halte);M.bereit=true;return true})
 ['catch'](function(e){M.fehler=String(e&&e.message||e);if(root.console)root.console.warn('FI6:',e);return false});

// ══════ Am Stand: Abläufe wie in stand.js (function*, S = Bühne, Bildpunkte ab Fußpunkt) ══════
function*warte(S,s){var t=S.t+s;while(S.t<t)yield}
function dauer(n){var f=F.folgen()[n];return f.b.length/f.fps}
function*spiele(S,n,mal){S.pose(n);yield*warte(S,dauer(n)*(mal||1))}
function*geh(S,a,x,v){a.li=x<a.x;a.geht=1;while(Math.abs(a.x-x)>1){a.x+=(x>a.x?1:-1)*Math.min(Math.abs(x-a.x),v*S.dt);yield}a.x=x;a.geht=0}
function*flieg(S,k,x,y,s){var a=k.x,b=k.y,t=S.t;k.fliegt=1;k.li=x<a;while(S.t<t+s){var u=(S.t-t)/s;k.x=a+(x-a)*u;k.y=b+(y-b)*u-Math.sin(u*3.14)*14;yield}k.x=x;k.y=y;k.fliegt=0}
function*sag(S,n,i,wer,nach){var s=TX.szenen[n][i].slice(3),d=1.5+s.length*.045;S.blase={s:s,wer:wer||null,bis:S.t+d};yield*warte(S,d+(nach||0))}
function*runter(S,v){S.pose('ducken',{einmal:1});S.sink=0;while(S.sink<78){S.sink+=v*S.dt;yield}}
function*rauf(S,v){while(S.sink>0){S.sink=Math.max(0,S.sink-v*S.dt);yield}}
// Ein echter Mann oder Dieb des Felds, der gerade am Stand steht: {fig, x, y}, x und y in Bildpunkten ab Fußpunkt des Stands
function amStand(L){var O=root.L4FINANZEN.ort,b=null;L.forEach(function(p){var dx=p.x-O.x,dy=p.y-O.y;if(Math.abs(dx)<105&&dy>4&&dy<95&&(!b||Math.abs(dx)<Math.abs(b.x-O.x)))b=p});return b}
function maenner(){return root.L4LEUTE?root.L4LEUTE.liste().filter(function(f){return f.sicht}).map(function(f){return{x:f.xf,y:f.fyf,f:f}}):[]}
function diebe(){var D4=root.L4DIEBE,o=[];if(D4)for(var i=0;i<2;i++){var l=D4.lage(i);if(l&&!l.versteck&&D4.figur(i))o.push({x:l.x,y:l.y,nr:i})}return o}
function mund(p){var O=root.L4FINANZEN.ort;return{x:(p.x-O.x)*2,y:(p.y-O.y)*2-6}}
var FELD={mann:1,dieb:1},STAND={
 // Eine Ratte will einen Kredit. Sicherheit: Käse
 kredit:function*(S){var r=S.ratte={x:200,y:44,li:1,geht:1};S.pose('umsehen');yield*geh(S,r,50,70);S.pose('reden');yield*sag(S,'kredit',0,null,.2);S.pose('lauschen',{einmal:1});r.li=0;yield*warte(S,.5);r.li=1;yield*warte(S,.7);S.pose('geben',{einmal:1});S.wurf('muenze',22,-74,40,36,.7);yield*warte(S,.65);r.muenze=1;S.pose('zwinkern');S.blase=null;var g=sag(S,'kredit',1),h=geh(S,r,220,62);r.li=0;while(!h.next().done){g.next();yield}S.ratte=null;yield*g},
 // Refund verpfändet einen Knochen und nimmt Pfand und Münze wieder mit
 pfand:function*(S){var h=S.hund;h.frei=0;h.z=null;h.y=16;if(h.x>-60)h.x=-190;h.knochen=1;yield*geh(S,h,-40,58);yield*warte(S,.4);h.knochen=0;S.wurf('knochen',-24,6,-4,-72,.6);yield*warte(S,.7);S.pose('riechen');yield*sag(S,'pfand',0);S.pose('schreck',{einmal:1});S.wurf('knochen',-4,-72,-24,6,.5);yield*warte(S,.55);h.knochen=1;S.pose('finger');S.blase=null;var g=sag(S,'pfand',1),w=geh(S,h,-200,70);while(!w.next().done){g.next();yield}h.knochen=0;h.frei=1;yield*g},
 // Eine Krähe zahlt eine Münze ein und hebt sie gleich wieder ab
 einlage:function*(S){var k=S.kraehe={x:-190,y:-190,li:0,fliegt:1,muenze:1};S.pose('zaehlen');yield*flieg(S,k,-122,-62,1.4);S.pose('schreck',{einmal:1});yield*sag(S,'einlage',0);k.muenze=0;S.wurf('muenze',-112,-70,-6,-66,.5);yield*warte(S,.5);S.pose('riechen');yield*warte(S,1.1);k.li=0;S.blase={s:TX.szenen.einlage[1].slice(3),wer:k,bis:S.t+1};S.wurf('muenze',-6,-66,-112,-70,.5);yield*warte(S,.55);k.muenze=1;S.pose('umsehen');yield*warte(S,.6);yield*flieg(S,k,-200,-200,1.2);S.kraehe=null;S.pose('weinen');yield*sag(S,'einlage',2)},
 // Der Träger bekommt endlich etwas: eine Quittung über seine eigenen Schulden
 quittung:function*(S){var a=S.traeger={x:-210,y:18,n:'tgehen',li:0};S.pose('zaehlen');yield*geh(S,a,-116,46);a.n='tfordern';yield*sag(S,'quittung',0,a);S.pose('zwinkern');yield*sag(S,'quittung',1);S.pose('geben',{einmal:1});S.wurf('zettel',4,-76,-100,-30,.8);yield*warte(S,.9);a.n='tkratzen';yield*sag(S,'quittung',2,a);S.pose('reden');yield*sag(S,'quittung',3);a.n='tgehen';S.pose('kaemmen');yield*geh(S,a,-222,38);S.traeger=null;yield*warte(S,.4)},
 // Goldregen. Es sind Knöpfe
 knopfregen:function*(S){S.pose('lauschen',{einmal:1});yield*warte(S,.5);for(var i=0;i<7;i++)(function(i){var x=-84+i*27,t=.12*i;S.lose.push({k:'muenze',x:x,y:-230,bis:S.t+1.1+t+.5,f:function(o,u){var q=Math.max(0,(u*(1.6+t)-t)/1.1);o.x=x+q*6;o.y=q<=0?-400:q<1?-230+q*q*(236+i%3*7):6+i%3*7-Math.sin(Math.min(1,(q-1)*2.4)*3.14)*9}})})(i);S.pose('weinen');yield*warte(S,1);yield*sag(S,'knopfregen',0);S.pose('riechen');yield*warte(S,.9);S.laut('CLINK',-60,2);S.pose('stirn');yield*sag(S,'knopfregen',1)},
 // Jemand hat „audit“ gesagt: er taucht ab, die Papiere fliegen
 pruefung:function*(S){S.pose('schreck',{einmal:1});yield*sag(S,'pruefung',0);S.pose('umsehen');yield*warte(S,.6);yield*runter(S,190);for(var i=0;i<6;i++){S.wurf('zettel',-20+i*10,-54,-120+i*48,10-(i%3)*8,.9+i*.1);yield*warte(S,.22)}S.wackel=1;yield*sag(S,'pruefung',1);S.wackel=0;yield*warte(S,.5);S.pose('umsehen');yield*rauf(S,60);yield*spiele(S,'stirn',1)},
 // Der Goldzahn aus dem Rechenbrett fehlt
 zahn:function*(S){S.pose('zaehlen');yield*warte(S,.8);S.zahnweg=1;S.pose('schreck',{einmal:1});yield*sag(S,'zahn',0);yield*spiele(S,'mantel',1);yield*spiele(S,'finger',.6);S.pose('zwinkern');S.wurf('zahn',6,-104,-46,-70,.7);yield*warte(S,.7);S.zahnweg=0;yield*sag(S,'zahn',1)},
 // Er will Refund eine Sonnenuhr verkaufen. Refund schläft ein
 sonnenuhr:function*(S){var h=S.hund;h.frei=0;h.z=null;h.y=18;yield*geh(S,h,h.x>0?112:-112,46);h.li=h.x>0;S.pose('mantel');yield*sag(S,'sonnenuhr',0,null,.3);h.z='schlaf';h.frei=1;h.bis=9;yield*spiele(S,'mantel',1);S.pose('reiben');yield*sag(S,'sonnenuhr',1)},
 // Ratte und Krähe wollen dieselbe Münze aus der Falle. Die Krähe gewinnt
 kindheit:function*(S){var k=S.kraehe={x:210,y:-190,li:1,fliegt:1},r=S.ratte={x:-180,y:40,li:0,geht:1};S.pose('umsehen');var a=flieg(S,k,132,6,1.6),b=geh(S,r,62,140),x,y;do{x=a.next().done;y=b.next().done;yield}while(!x||!y);yield*sag(S,'kindheit',0);r.li=0;yield*geh(S,r,76,24);S.falle=2;S.ruck=1.2;S.laut('SNAP',88,-18);var g=geh(S,r,-200,190);k.li=1;yield*warte(S,.1);S.pose('schreck',{einmal:1});for(var f=0;!g.next().done;){if(!f&&r.x<20){f=1;k.muenze=1;S.blase={s:TX.szenen.kindheit[1].slice(3),wer:k,bis:S.t+1}}yield}S.ratte=null;yield*flieg(S,k,220,-190,1.3);S.kraehe=null;S.pose('reden');yield*sag(S,'kindheit',2);S.falle=0},
 // Ein echter Gladiator kommt vorbei und fragt
 mann:function*(S){var p=amStand(maenner());if(!p)return;var w=mund(p),id=p.f.id,da=1,nach=function(){var f=maenner().filter(function(q){return q.f.id===id})[0];if(!f){da=0;return}var m=mund(f);w.x=m.x;w.y=m.y},T=TX.szenen.mann;for(var i=0;i<T.length;i++){var g=sag(S,'mann',i,T[i].charAt(0)==='a'?w:null);S.pose(['umsehen','zwinkern','lauschen','reden'][i]);while(!g.next().done){nach();if(!da||Math.hypot(w.x,w.y)>330)return;yield}}},
 // Ein echter Taschendieb schaut sich die Waage an. Er steht, solange geredet wird
 dieb:function*(S){var p=amStand(diebe()),D4=root.L4DIEBE;if(!p||!D4.nimm(p.nr,0))return;S.leihe=p.nr;var w=mund(p);S.pose('zaehlen');yield*sag(S,'dieb',0,w);S.pose('umsehen');yield*sag(S,'dieb',1);yield*sag(S,'dieb',2,w);yield*spiele(S,'finger',1);D4.frei(p.nr);S.leihe=null}
};
var NAMEN=Object.keys(STAND),RUHES=130;
function geht(S,n){if(S.fi6seite&&FELD[n])return false;if(n==='mann')return!!amStand(maenner());if(n==='dieb')return!!amStand(diebe());return true}
function starte(S,n){if(S.szene)S.abbruch();S.name=n;S.szene=STAND[n](S);S.letzte[n]=S.t;S.mess.szenen++;M.szenen++;return true}
var ST={};function buehnensatz(S){var k='b'+TRAUER,L=ST[k],A=TX.buehne,Z={k:S.lage.gold>0?S.lage.gold:null,ein:S.lage.heute[0]>0?S.lage.heute[0]:null,aus:S.lage.heute[1]>0?S.lage.heute[1]:null};
 for(var v=0;v<A.length*2;v++){if(!L||!L.length)L=ST[k]=A.map(function(s,i){return[zf(),i]}).sort(function(a,b){return a[0]-b[0]}).map(function(e){return e[1]});var s=A[L.pop()];if(s.charAt(0)==='†'){if(TRAUER)continue;s=s.slice(1)}s=fuelle(s,Z);if(s)return s}return null}
// Neue Bühne: Szenen und Sätze aus dieser Datei kommen im Wechsel mit denen aus stand.js dran, nie zwei zugleich, keine zweimal in RUHES Sekunden
function haenge(S){var takt=S.takt,spruch=S.spruch,abbruch=S.abbruch,dran=1;
 S.abbruch=function(){if(S.leihe!=null){var i=S.leihe;S.leihe=null;if(root.L4DIEBE)root.L4DIEBE.frei(i)}return abbruch.apply(S,arguments)};
 S.spruch=function(k){if(TX&&!k&&(TRAUER||S.fi6seite||zf()<.45)){var s=buehnensatz(S);if(s){S.blase={s:s,wer:null,bis:S.t+1.6+s.length*.045};return}}return spruch.apply(S,arguments)};
 S.takt=function(dt){if(TRAUER)S.letzte.traeger=S.t;      // „He is also dead.“ entfällt am Todestag
  if(TX&&!S.ruhig&&!S.nurMarotten&&!S.szene&&S.pause-dt<=0&&S.da()&&--dran<=0){dran=2+(zf()*2|0);
   var K=NAMEN.filter(function(n){return(S.letzte[n]===undefined||S.t-S.letzte[n]>=RUHES)&&geht(S,n)});K.sort(function(a,b){return(S.letzte[a]===undefined?-1:S.letzte[a])-(S.letzte[b]===undefined?-1:S.letzte[b])||(FELD[b]|0)-(FELD[a]|0)});if(K.length){var N=K.filter(function(n){return S.letzte[n]===undefined}),f=N.filter(function(n){return FELD[n]});starte(S,f[0]||(N.length?N[N.length*zf()|0]:K[0]));S.pause=1}}
  return takt.apply(S,arguments)};
 S.starteFI6=function(n){return!!STAND[n]&&geht(S,n)&&starte(S,n)};return S}
var neu0=F.neu;F.neu=function(){var S=haenge(neu0.apply(F,arguments));S.fi6seite=!!(root.L4FINANZEN&&root.L4FINANZEN.offen&&root.L4FINANZEN.offen());return S};

// ══════ Unterwegs ══════
var SV=null,B=null,BT=-1,FRAGT=0,PLAN=null,GESAGT={},REDE=null,SPIEL=null,UHR=0,AKTE=[],AB=[];
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.kassenbuch&&k.zustand?k:null}
function sichtbar(x,y,r){var c=L4.kamera(),w=c.cw/2/c.z+(r||0),h=c.ch/2/c.z+(r||0);return c.z>.5&&x>c.x-w&&x<c.x+w&&y>c.y-h&&y<c.y+h+20}
function holen(tag){var k=kern();if(!k||FRAGT===tag)return;FRAGT=tag;Promise.all([k.kassenbuch({was:'bild',tage:60}),k.kassenbuch({was:'einfaelle'})['catch'](function(){return null})]).then(function(r){if(FRAGT!==tag)return;B={tage:r[0]&&r[0].tage||[],kasse:r[0]&&r[0].kasse?r[0].kasse.gold:0,laufend:r[1]&&Array.isArray(r[1].laufend)?r[1].laufend:[]};BT=tag},function(){FRAGT=0})}
root.addEventListener('at3:kassenbuch',function(e){if(B&&e.detail&&e.detail.gold>=0)B.kasse=e.detail.gold});
function lageVon(nr){var p=PLAN,h=null,ids=[],q;p.halte.forEach(function(e){if(e.nr===nr)h=e});for(q in SV.rechnung.STATION)if(SV.rechnung.STATION[q]===nr)ids.push(q);
 return lage({nr:nr,plus:h?h.plus:0,sack:h?h.nach:nr>=9?p.summe:0,kasse:B&&BT===p.tag?B.kasse:0,tage:B&&BT===p.tag?B.tage:[],ids:ids,laufend:B&&BT===p.tag?B.laufend:[],trauer:TRAUER})}

// ── Wer spricht: {fig: Objekt mit einem Mund, wo: Stelle knapp über dem Scheitel, geste} oder null, wenn er nicht da ist ──
var HAUS={f:{x:1126,y:1052},w:{x:742,y:1330},b:{x:352,y:372},k:{x:1148,y:548}};
function figur(id){var A=L4.figuren();for(var i=0;i<A.length;i++)if(A[i].id===id)return A[i];return null}
function gemalt(id,h){var f=figur(id);return f&&f.x>0?{fig:f,wo:function(){return{x:f.x,y:(f.fy==null?f.y:f.fy)-h}}}:null}
var WER={
 s:function(){return{fig:WER,wo:function(){var l=SV.lage();if(!l)return null;if(l.was==='zaehlen')return{x:1398,y:940};return{x:l.feld.x,y:l.feld.y-86}}}},
 g:function(){var K=root.L4MARKTLEBEN,p=K&&K.wer&&K.wer('gaius');if(!p||K.tuchZu&&K.tuchZu(1,K.stunde()))return null;return{fig:p.fig,wo:function(){return p.fig?{x:p.fig.x,y:p.fig.fy-61}:null},geste:function(s){if(p.pose==='stehen'){p.dir=s.x>p.fig.x?0:1;p.pose='umschauen';p.t=0;return function(){if(p.pose==='umschauen')p.pose='stehen'}}}}},
 d:function(){var b=null,s=SV.lage();diebe().forEach(function(p){if(Math.hypot(p.x-s.feld.x,p.y-s.feld.y)<150&&!b)b=p});if(!b)return null;var f=root.L4DIEBE.figur(b.nr);return{fig:f,nr:b.nr,wo:function(){var l=root.L4DIEBE.lage(b.nr);return l?{x:l.x,y:l.y-60}:null},geste:function(){if(root.L4DIEBE.nimm(b.nr,0))return function(){root.L4DIEBE.frei(b.nr)}}}},
 m:function(){var A=root.L4MALER,n=-1;if(!A)return null;[0,1].forEach(function(i){var l=A.lage(i);if(n<0&&l.wer&&l.bereit&&!l.heim&&!l.geht)n=i});if(n<0)return null;return{fig:A.plaetze[n],nr:n,wo:function(){var l=A.lage(n);return l.wer?{x:l.x,y:l.y-64-l.kiste}:null},geste:function(){var v=A.lage(n).haltung;if(v!=='malen'&&v!=='ueben'&&v!=='warten')return;A.haltung(n,'zeigen');return function(){if(A.lage(n).haltung==='zeigen')A.haltung(n,v)}}}},
 t:function(){var A=root.L4BARDE;if(!A||!A.mess.bereit||A.lage().haltung==='schlafen')return null;var o=gemalt('bd3-tullius',66);if(o)o.geste=function(){if(A.lage().haltung==='stehen')A.haltung('meckern',2200)};return o},
 u:function(){return gemalt('bd11-gluttonius',58)},o:function(){return gemalt('bd11-dormius',58)},
 r:function(){var N=root.L4NPC,p=N&&N.personen().filter(function(q){return q.id==='graeber'&&q.an})[0];if(!p||!sichtbar(p.x,p.fy,-24))return null;return{fig:p,wo:function(){return p.an?{x:p.x,y:p.fy-68}:null},geste:function(s){if(p.akt&&p.akt.art==='gehen')return;p.dir=s.x>p.x?0:1;p.pose='umschauen';p.t2=0}}}
};
function wer(k){if(HAUS[k])return{fig:HAUS[k],wo:function(){return HAUS[k]}};return WER[k]?WER[k]():null}
var OHNE={t:1,u:1,o:1,d:1,c:1,e:1};      // Musiker, Diebe und Tiere reden im Spiel ohne Anführungszeichen
function sprich(k,text,ms,o){o=o||wer(k);if(!o)return false;var w=o.wo();if(!w||!sichtbar(w.x,w.y+40))return false;var s=OHNE[k]?text:'“'+text+'”';var mund=L4.sprecher?L4.sprecher(o.fig,o.wo):undefined,b=null;
 if(root.L4BLASE&&mund){if(!(root.L4TUT&&root.L4TUT.still&&root.L4TUT.still()))b=root.L4BLASE.sag(mund,s,{ms:ms,wo:L4,ruf:true,geduld:700,meiden:k==='s'?drunter:koerper});if(b){BLASEN.push(b);if(BLASEN.length>40)BLASEN.shift()}}else L4.zeige({x:Math.round(w.x),y:Math.round(w.y)},s,{ms:ms,wer:mund});M.saetze++;HEUTE.push({tag:PLAN?PLAN.tag:-1,nr:SPIEL&&SPIEL.nr!==undefined&&!REDE?SPIEL.nr:REDE?REDE.nr:-1,wer:k,s:text});if(HEUTE.length>400)HEUTE.shift();return true}
// Kein Kasten steht auf Silvius, seinem Sack, der Zahl über seinem Kopf oder beim Zählen auf der Summe über dem Sack
var BLASEN=[];function koerper(){var l=SV.lage();if(!l)return[];if(l.was==='zaehlen')return[{x:1366,y:962,w:62,h:44},{x:1428,y:972,w:56,h:68}];var x=l.feld.x,y=l.feld.y,n=l.groesse?26:0,h=l.station>0&&l.station<9?sackSeite(l.station):0;return[{x:x-20-(h<0?n:0),y:y-64,w:40+(h?n:0),h:66}]}
// Seine eigenen Sätze stehen über ihm, nie zu seinen Füßen: lieber einen Augenblick warten, bis der Platz oben frei ist
function drunter(){var A=koerper(),l=SV.lage();if(l&&l.was!=='zaehlen')A.push({x:l.feld.x-75,y:l.feld.y-20,w:150,h:95});return A}
function lesezeit(s){return 1500+s.length*38}function abstand(s){return Math.max(1.15,Math.min(2.3,.75+s.length*.026))}

// ── Wortwechsel ── der erste Satz fällt schon beim Herankommen, die Antwort im Halt, der letzte oft im Weggehen
function rede(nr){var L=lageVon(nr),e=waehle(P[nr],L,LOG[nr],PLAN.tag,nr*7919+17);if(!e)return false;var z=e.z,leute={};z.forEach(function(q){if(q[0]!=='s'&&!leute[q[0]])leute[q[0]]=wer(q[0])});
 var i;for(i=1;i<z.length;i++)if(z[i][0]!=='s'&&!leute[z[i][0]]){z=z.slice(0,1);break}      // Nachbar nicht da: nur der erste Satz
 var R=REDE={nr:nr,z:z.map(function(q){return[q[0],fuelle(q[1],L.zahl)]}),i:0,t:0,leute:leute,enden:[],id:e.id};if(!redeWeiter(R)){REDE=null;return false}notiere(nr,PLAN.tag,e.id);return true}
function redeWeiter(R){var q=R.z[R.i++],l=SV.lage(),o=R.leute[q[0]];if(!sprich(q[0],q[1],lesezeit(q[1]),o))return false;if(o&&o.geste&&l&&!o.schon){o.schon=1;try{var f=o.geste(l.feld);if(f)R.enden.push(f)}catch(e){}}R.t=abstand(q[1]);return true}
function redeEnde(){var R=REDE;REDE=null;if(R)R.enden.forEach(function(f){try{f()}catch(e){}})}
function redeTakt(dt){var R=REDE;if(!R)return;R.t-=dt;if(R.t>0)return;if(R.i>=R.z.length||!redeWeiter(R)){if(R.schluss||!R.enden.length){redeEnde();return}R.schluss=1;R.i=R.z.length;R.t=1.4}}

// ── Eigene Darsteller im Hof (Refund, Krähe, Ratte, Träger aus silvius.png) und lose Dinge ── a = {x, y, z, n: Bildfolge, li, t, last}
var DING={},NR=0;function ding(k){var c=DING[k];if(c)return c;var R=function(g,x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)},O='#1c1208',g;
 if(k==='muenze'){c=L4._leinwand(12,10);g=c.getContext('2d');R(g,0,1,12,8,O);R(g,1,0,10,10,O);R(g,2,2,8,7,'#a8761a');R(g,2,1,8,6,'#e8b93e');R(g,3,1,6,2,'#ffe48a');R(g,5,3,2,3,'#7a5410')}
 else if(k==='zettel'){c=L4._leinwand(16,20);g=c.getContext('2d');R(g,0,0,16,20,O);R(g,2,2,12,16,'#e8dcb4');R(g,2,2,12,2,'#f8efd0');R(g,12,4,2,14,'#c4b284');[6,9,12].forEach(function(y,i){R(g,4,y,7-i*2,1,'#5a4628')});R(g,8,14,4,3,'#a8322a')}
 else{c=L4._leinwand(20,22);g=c.getContext('2d');R(g,3,6,14,16,O);R(g,1,9,18,11,O);R(g,3,9,14,11,'#7a4a26');R(g,5,8,8,10,'#96602e');R(g,6,9,4,5,'#b07c40');R(g,13,12,3,7,'#5a3418');R(g,5,2,10,6,O);R(g,6,3,8,3,'#96602e');R(g,5,6,10,2,'#d8b24a');R(g,8,13,4,3,'#d8b24a')}return DING[k]=c}
function darsteller(o){o.t=0;o.z=o.z||0;o.fig=L4.figur({id:'fi6-'+(++NR),art:'tier',x:o.x,y:o.y,fy:o.y,bw:46,bh:o.hoch||70,unten:10,male:function(g){g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(o.x*2)/2,Math.round(o.y*2)/2);g.scale(.5,.5);if(o.n){F.schatten(g,0,0,o.n.charAt(0)==='t'?18:o.n==='ratte'?9:o.n==='kraehe'?7:16,3);F.figur(g,o.n,o.steht?0:o.t,0,-o.z*2,o.li);
  if(o.flug){g.fillStyle='#1b1a20';var fl=(o.t*12|0)%2;g.fillRect(-8,-o.z*2-(fl?16:6),16,fl?4:3)}}
  if(o.last){var c=ding(o.last),d=o.li?-1:1;g.drawImage(c,Math.round(d*(o.n==='kraehe'?11:o.n==='ratte'?12:40)-c.width/2),Math.round(-o.z*2-(o.n==='kraehe'?14:o.n==='ratte'?14:30)))}if(o.wurf){c=ding(o.wurf);g.drawImage(c,-(c.width>>1),Math.round(-o.z*2-c.height))}g.restore()}});AKTE.push(o);return o}
function stell(o){o.fig.x=Math.round(o.x);o.fig.y=o.fig.fy=Math.round(o.y);o.fig.bh=(o.hoch||70)+Math.ceil(Math.max(0,o.z))}
function fort(o){if(o&&o.fig){L4.entferne(o.fig.id);o.fig=null}var i=AKTE.indexOf(o);if(i>=0)AKTE.splice(i,1)}
function*pause(s){var t=0;while(t<s)t+=yield}
function*lauf(o,x,y,v){for(;;){var dt=yield,dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);if(d<v*dt+.4){o.x=x;o.y=y;stell(o);return}if(Math.abs(dx)>2)o.li=dx<0;o.x+=dx/d*v*dt;o.y+=dy/d*v*dt;stell(o)}}
function*schweb(o,x,y,z,s){var a=o.x,b=o.y,c=o.z,t=0;o.flug=o.n?1:0;if(o.n)o.li=x<a;while(t<s){var dt=yield;t+=dt;var u=Math.min(1,t/s);o.x=a+(x-a)*u;o.y=b+(y-b)*u;o.z=c+(z-c)*u+Math.sin(u*Math.PI)*(o.n?12:16);stell(o)}o.z=z;o.flug=0;stell(o)}
function*wurf(W,k,A,Z,s){var o=darsteller({x:A[0],y:A[1],z:A[2],wurf:k,hoch:40});yield*schweb(o,Z[0],Z[1],Z[2],s);fort(o)}
function zeile(n,i){return TX.szenen[n][i].slice(3)}
function*text(n,i,wen,nach){var s=zeile(n,i);sprich(TX.szenen[n][i].charAt(0),s,lesezeit(s),wen);yield*pause(nach||abstand(s))}
function sil(){var l=SV.lage();return l?l.feld:{x:0,y:0}}
function sackSeite(nr){var S=PLAN?PLAN.S:[];for(var i=0;i<S.length;i++)if(S[i].nr===nr)return S[i].li0?1:-1;return 1}      // im Halt steht der Sack hinter ihm, also gegen seine letzte Gehrichtung
// Marktszene mit geliehenem Tier (Refund oder Krähe vom Platz): f läuft in der Regie von marktleben.js, hier wird nur gewartet
function*leih(n,tier,f){var K=root.L4MARKTLEBEN,S=K&&K.leih?K.leih({n:'fi6-'+n,braucht:[tier],f:f}):null;if(!S)return;SPIEL.aus=function(){if(!S.zuende)K.beende(S)};while(!S.zuende)yield}
function tierDa(tier){var K=root.L4MARKTLEBEN;if(!K||!K.mess.bereit)return false;var s=sil(),nah=function(a,r){return a&&!a.s&&!a.fl&&Math.hypot(a.x-s.x,a.y-s.y)<r};return tier==='hund'?nah(K.hund(),250):K.kraehen().some(function(k){return nah(k,900)})}
function ochse(){var O=root.L4OCHSEN,s=sil(),b=null;if(O)O.ochsen().forEach(function(o){if(o.st!=='ring'||o.job||o.ru)return;var R=O.RINGE[o.ring];if(R&&Math.abs(R.x-s.x)<190&&(!b||Math.abs(R.x-s.x)<Math.abs(b.R.x-s.x)))b={o:o,R:R}});return b}
var WEG={
 // Refund bringt eine Münze, die niemand vermisst
 refund:{wo:[2,3,6],geht:function(){return tierDa('hund')},f:function*(nr){yield*leih('refund','hund',function*(S,W){var a=W.hund(),s=sil();a.last='muenze';a.schnell=true;var g=W.lauf(a,s.x-sackSeite(nr)*30,s.y+9,118),e=g.next(),z=0;while(!e.done){var d=yield;z+=d;if(z>2.8)return;e=g.next(d)}if(!e.value)return;a.schnell=false;a.li=sackSeite(nr)<0;a.tut='sitzt';s=sil();sprich('s',zeile('refund',0),2900);yield*W.warte(1.7);a.tut='bellt';a.last=null;W.wirf(a.x,a.y-10,3,'kruemel');yield*W.warte(.6);sprich('s',zeile('refund',1),3000);a.tut='kratzt';yield*W.warte(1.7)})}},
 // Eine Krähe holt sich eine Münze aus dem Sack
 kraehe:{wo:[2,3,5,6],geht:function(){return tierDa('kraehe')&&PLAN&&lageVon(NRJ).zahl.s>0},f:function*(nr){yield*leih('kraehe','kraehe',function*(S,W){var a=W.kraehe();if(!a)return;var p=SV.rechnung.HALT[nr].p,x=p[0]+sackSeite(nr)*30;yield*W.flug(a,x,p[1]-34,p[1]+3,300,30);a.li=sackSeite(nr)>0;a.tut='pickt';sprich('s',zeile('kraehe',0),2700);yield*W.warte(1.1);a.last='muenze';a.tut='ruft';sprich('c',zeile('kraehe',1),1300,{fig:a,wo:function(){return{x:a.x,y:a.y-20}}});yield*W.warte(.5);W.wirf(a.x,a.y,3,'feder');yield*W.flug(a,x+sackSeite(nr)*120,p[1]-90,p[1]+4,190,20);sprich('s',zeile('kraehe',2),3000);yield*W.warte(.3)})}},
 // Ein Ochse frisst eine Rechnung
 rechnung:{wo:[5],geht:function(){return!!ochse()},f:function*(){var b=ochse(),s=sil();if(!b)return;sprich('s',zeile('rechnung',0),2600);yield*pause(1);yield*wurf(0,'zettel',[s.x+8,s.y+2,34],[b.R.kx,b.R.ky,22],.85);var o=b.o;if(o.st==='ring'&&!o.job&&!o.ru){o.clip='fressen';o.cf=0;o.ct=0;o.kau=3.5;o.runter=true;o.neu=true}root.L4MARKTLEBEN&&root.L4MARKTLEBEN.wirf(b.R.kx,b.R.ky,5,'haar');sprich('e',zeile('rechnung',1),1600,{fig:b.R,wo:function(){return{x:b.R.kx,y:b.R.ky-34}}});yield*pause(1.1);sprich('s',zeile('rechnung',2),2200);yield*pause(1)}},
 // Er verkauft einem Dieb dessen eigenen Beutel zurück
 beutel:{wo:[4],geht:function(){return!!WER.d()},f:function*(){var d=WER.d();if(!d)return;var D4=root.L4DIEBE;if(!D4.nimm(d.nr,0))return;SPIEL.aus=function(){D4.frei(d.nr)};var w=function(){var l=D4.lage(d.nr)||sil();return[l.x,l.y+2,24]},s=sil();yield*wurf(0,'beutel',w(),[s.x+4,s.y+3,30],.6);sprich('s',zeile('beutel',0),2800);yield*pause(1.6);sprich('d',zeile('beutel',1),2300,d);yield*pause(1.2);s=sil();yield*wurf(0,'muenze',w(),[s.x,s.y+3,30],.5);yield*wurf(0,'beutel',[s.x+4,s.y+3,30],w(),.5);sprich('s',zeile('beutel',2),2600);yield*pause(1)}},
 // Ein Maler trifft ihn mit Farbe
 farbe:{wo:[5],geht:function(){return!!WER.m()},f:function*(){var m=WER.m();if(!m)return;var g=m.geste(sil()),K=root.L4MARKTLEBEN,s=sil();if(g)SPIEL.aus=g;for(var i=0;i<4;i++){if(K)K.wirf(s.x+6,s.y-38,5,'farbe');yield*pause(.12)}sprich('s',zeile('farbe',0),2700);yield*pause(1.5);sprich('m',zeile('farbe',1),2700,m);yield*pause(1.6);sprich('s',zeile('farbe',2),2300);yield*pause(1)}},
 // Eine Münze für die Kunst: hinein in den Helm und wieder heraus
 leihgabe:{wo:[6],geht:function(){return wachBarde()},f:function*(){var T=root.L4BARDE.topf,s=sil();sprich('s',zeile('leihgabe',0),2500);yield*pause(.7);yield*wurf(0,'muenze',[s.x+6,s.y+2,32],[T.x,T.y+1,12],.6);yield*pause(.45);sprich('t',zeile('leihgabe',1),2600);yield*wurf(0,'muenze',[T.x,T.y+1,12],[sil().x+4,sil().y+2,30],.6);yield*pause(1);sprich('s',zeile('leihgabe',2),2200);yield*pause(1)}},
 // Tullius verbeugt sich, Silvius sucht unter dem Helm
 verbeugung:{wo:[6],geht:function(){return wachBarde()},f:function*(){root.L4BARDE.haltung('verbeugen',2600);sprich('t',zeile('verbeugung',0),2300);yield*pause(1.3);sprich('s',zeile('verbeugung',1),2700);yield*pause(1.8);sprich('t',zeile('verbeugung',2),2300);yield*pause(1)}},
 // Die Ratte ist der Buchhalter des Hehlers
 buchhalter:{wo:[1],geht:function(){return true},f:function*(){var r=darsteller({x:1120,y:1117,n:'ratte',li:0,last:'zettel',hoch:30}),p=SV.rechnung.HALT[1].p;yield*lauf(r,p[0]-22,p[1]+3,42);r.steht=1;sprich('s',zeile('buchhalter',0),2500);yield*pause(1.4);sprich('f',zeile('buchhalter',1),1700);yield*pause(1);sprich('s',zeile('buchhalter',2),2700);yield*pause(1);r.steht=0;yield*lauf(r,1118,1117,46);fort(r)}},
 // Der Träger holt ihn am Beastrium ein
 lohn:{wo:[8],geht:function(){return true},f:function*(){var p=SV.rechnung.HALT[8].p,q=-sackSeite(8),a=darsteller({x:1052,y:694,n:'tgehen',li:0});yield*lauf(a,1118,690,92);yield*lauf(a,p[0]+q*50,p[1]+16,70);a.n='tfordern';a.li=q>0;var m={fig:a,wo:function(){return a.fig?{x:a.x,y:a.y-62}:null}};sprich('x',zeile('lohn',0),1500,m);yield*pause(1.6);sprich('s',zeile('lohn',1),2900);yield*pause(2.6);a.n='tbeutel';sprich('x',zeile('lohn',2),2500,m);yield*pause(2.4);a.n='tgehen';yield*lauf(a,1118,692,54);yield*lauf(a,1040,694,54);fort(a)}},
 // Eine Krähe besucht jemanden in der Halle
 besuch:{wo:[7],tod:1,geht:function(){return true},f:function*(){var p=SV.rechnung.HALT[7].p,q=-sackSeite(7),k=darsteller({x:p[0]+q*150,y:p[1]+14,z:96,n:'kraehe',li:q>0,hoch:60});yield*schweb(k,p[0]+q*58,p[1]+14,0,1.1);sprich('s',zeile('besuch',0),2300);yield*pause(1.4);sprich('c',zeile('besuch',1),1300,{fig:k,wo:function(){return k.fig?{x:k.x,y:k.y-20}:null}});yield*pause(1.1);sprich('s',zeile('besuch',2),2700);yield*pause(1.6);yield*schweb(k,p[0]+q*190,p[1]-10,120,1.2);fort(k)}},
 // Er wirft mit Gaius eine Münze. Sie kommt nicht wieder herunter
 wette:{wo:[3],geht:function(){return!!WER.g()},f:function*(){var g=WER.g();if(!g)return;var e=g.geste(sil());if(e)SPIEL.aus=e;sprich('s',zeile('wette',0),3200);yield*pause(1.3);var s=sil(),o=darsteller({x:s.x-10,y:s.y+3,z:40,wurf:'muenze',hoch:110});yield*schweb(o,s.x-10,s.y+3,86,.4);sprich('g',zeile('wette',1),2400,g);yield*pause(.5);yield*schweb(o,sil().x+sackSeite(3)*28,sil().y+3,30,.5);fort(o);yield*pause(.5);sprich('s',zeile('wette',2),2200);yield*pause(1)}},
 // Beim Zählen landet eine Krähe neben dem Sack (nie davor: über dem Sack steht die Summe)
 'dieb-am-sack':{wo:[9],geht:function(){return PLAN&&PLAN.summe>0},f:function*(){var x=1492,y=1052,k=darsteller({x:x+90,y:y,z:120,n:'kraehe',li:1,hoch:60});yield*schweb(k,x,y,0,.8);sprich('s',zeile('dieb-am-sack',0),2500);yield*pause(1.1);k.last='muenze';sprich('c',zeile('dieb-am-sack',1),1200,{fig:k,wo:function(){return k.fig?{x:k.x,y:k.y-k.z-14}:null}});yield*pause(.3);yield*schweb(k,x+110,y-4,130,1);fort(k)}}
};
var NRJ=0;function wachBarde(){var A=root.L4BARDE;return!!A&&A.mess.bereit&&A.lage().haltung==='stehen'}
// Jeden Abend, ohne Worte: Refund trägt eine heruntergefallene Münze hinterher bis zur Ludustür und trottet zurück
function*tuerhund(){var S=root.L4FINANZEN.stand(),h=S&&S.hund,O=root.L4FINANZEN.ort;if(!S||S.szene||!h||!h.frei)return;var o=darsteller({x:O.x+h.x/2,y:O.y+h.y/2,n:'hgehen',li:h.li,hoch:36});S.hund={x:-9999,y:16,li:0,frei:0};SPIEL.aus=function(){S.hund=h;h.frei=1;h.z='schnuppern';h.bis=3;h.geht=0;fort(o)};
 yield*lauf(o,1452,1040,150);o.last='muenze';for(var p of [[1476,964],[1476,928],[1450,892],[1408,872]])yield*lauf(o,p[0],p[1],118);o.n='hstehen';yield*pause(.8);o.last=null;o.li=1;yield*pause(1.6);o.n='hgehen';for(p of [[1450,892],[1476,928],[1476,964],[1455,1040]])yield*lauf(o,p[0],p[1],74);h.x=140;h.y=20}
function szeneAus(){var X=SPIEL;if(!X)return;SPIEL=null;try{X.it.return()}catch(e){}if(X.aus)try{X.aus()}catch(e){}AKTE.slice().forEach(fort)}
function spiele1(n,it,nr){szeneAus();SPIEL={n:n,it:it,aus:null,nr:nr,vor:M.saetze};M.szenen++;try{if(it.next().done){szeneAus();return false}}catch(e){M.fehler=n+': '+String(e&&e.message||e);szeneAus();return false}return true}      // false: der Nachbar ist im letzten Augenblick abgesprungen, dann redet er normal
// Kam in einer Szene niemand zu Wort (Refund war der Weg versperrt), redet er doch noch normal
function szeneTakt(dt){var X=SPIEL;if(!X)return;try{if(X.it.next(dt).done){szeneAus();if(M.saetze===X.vor&&X.nr!==undefined&&PLAN){var l=SV.lage();if(l&&(l.station===X.nr||l.was==='geh'))rede(X.nr)}}}catch(e){M.fehler=X.n+': '+String(e&&e.stack||e).slice(0,300);szeneAus()}}
// Welche Szene passt an diesem Halt? Etwa jeder dritte Halt, keine zweimal an RUHE Abenden, nur bis Tempo 2
function szeneFuer(nr,tempo){if(tempo>2||nr===7&&TRAUER)return null;var K=[],k,l=LOG.sz||[],tag=PLAN.tag;NRJ=nr;if(streu(tag,nr,5)%100>=38)return null;
 for(k in WEG)if(WEG[k].wo.indexOf(nr)>=0&&!(TRAUER&&WEG[k].tod)&&!l.some(function(e){return e[1]===k&&e[0]<=tag&&tag-e[0]<RUHE}))K.push(k);K=K.filter(function(k){return WEG[k].geht()});return K.length?K[streu(tag,nr,K.length)%K.length]:null}
// Spielt FI8 an diesem Halt eine Szene zu einem Einfall (finanzen/szenen.js, gleiche Wahl wie haltet dort), gehört der Halt ihr: hier schweigt dann alles
var FREMD=0,ORT8={peitsche:'musik',anfeuern:'musik',bezahlen:'musik',teurer:'stand',billiger:'stand',schneller:'maler',rahmen:'maler',taschen:'diebe',schale:'tote',schrank:'grom'};
function fremd(nr){var X=root.L4FINANZSZENEN,l=X&&X.lage&&X.lage();if(!X||!PLAN||nr<1||nr>8||nr===7&&TRAUER)return false;if(FREMD===nr||l&&l.station===nr&&l.haelt)return true;
 if(!X.mess.bereit||l&&l.haelt)return false;return X.offen().some(function(id){var q=ORT8[id];return X.ORTE[q]===nr||X.ART[id]&&q!=='musik'&&!PLAN.halte.some(function(h){return h.nr===X.ORTE[q]})})}
function beginne(nr,tempo){if(GESAGT[nr])return GESAGT[nr]===1;if(fremd(nr)){redeEnde();if(SPIEL&&SPIEL.n!=='tuerhund')szeneAus();GESAGT[nr]=2;return false}redeEnde();if(SPIEL&&SPIEL.n!=='tuerhund')szeneAus();var n=szeneFuer(nr,tempo),ok;if(n&&spiele1(n,WEG[n].f(nr),nr)){LOG.sz=(LOG.sz||[]).filter(function(e){return e[0]<=PLAN.tag&&PLAN.tag-e[0]<MERK});LOG.sz.push([PLAN.tag,n]);speichern();ok=true}else ok=rede(nr);
 if(ok)GESAGT[nr]=1;return ok}
function amHalt(e){if(!M.bereit||!SV||!SV.plan())return false;TRAUER=e.trauer?1:0;PLAN=SV.plan();var k=kern(),nr=e.station;if(GESAGT[nr])return GESAGT[nr]===1;if(redetNoch()&&!fremd(nr)){SPAETER={nr:nr,bis:UHR+1.5};return true}return beginne(nr,k&&k.zustand.tempo||1)}
// Der vorige Wortwechsel darf ausreden: der nächste wartet darauf, im Halt höchstens anderthalb Sekunden
var SPAETER=null;function redetNoch(){return SPIEL&&SPIEL.n!=='tuerhund'||REDE&&REDE.i<REDE.z.length}
function spaeter(tempo){var W=SPAETER;if(!W||redetNoch()&&UHR<W.bis)return;SPAETER=null;beginne(W.nr,tempo||1)}
// ── Takt ── Der erste Satz beginnt VOR Sekunden vor dem Halt, wenn beide im Bild sind
var VOR=1.2;function takt(dt){UHR+=dt;var l=SV.lage(),p=SV.plan();TRAUER=SV.trauer()?1:0;if(p!==PLAN){PLAN=p;GESAGT={};SPAETER=null;FREMD=0;redeEnde()}if(!p||!l){redeTakt(dt);szeneTakt(dt);for(var j=0;j<AKTE.length;j++)AKTE[j].t+=dt;return}
 if(BT!==p.tag)holen(p.tag);var k=kern(),tempo=k&&k.zustand.tempo||0;
 if(l.was==='geh'&&l.ziel>0&&l.ziel<9&&FREMD!==l.ziel&&fremd(l.ziel))FREMD=l.ziel;
 if(M.bereit&&BT===p.tag&&tempo&&l.was==='geh'&&l.ziel>0&&l.ziel<9&&!GESAGT[l.ziel]&&!redetNoch()&&sichtbar(l.feld.x,l.feld.y-40,-20)){for(var i=0;i<p.S.length;i++){var s=p.S[i];if(s.nr===l.ziel){if((s.t0-l.tick)/(20*tempo)<VOR)beginne(l.ziel,tempo);break}}}
 if(M.bereit&&l.tick>=9546&&l.tick<9600&&p.summe>0&&tempo&&tempo<=2&&!SPIEL&&!GESAGT.hund){GESAGT.hund=1;if(sichtbar(1440,1000,60))spiele1('tuerhund',tuerhund())}
 redeTakt(dt);szeneTakt(dt);spaeter(tempo);for(i=0;i<AKTE.length;i++)AKTE[i].t+=dt}
var ALT=0;function schleife(ts){if(!L4.laeuft||!L4.laeuft()){ALT=0;return root.setTimeout(wach,400)}var dt=ALT?Math.min(.1,(ts-ALT)/1000):0;ALT=ts;var a=jetzt();try{takt(dt)}catch(e){M.fehler=String(e&&e.stack||e).slice(0,400)}a=jetzt()-a;M.n++;M.ms+=a;if(a>M.max)M.max=a;
 if(SV.lage()||SPIEL||REDE)root.requestAnimationFrame(schleife);else{ALT=0;root.setTimeout(wach,250)}}
function wach(){if(SV&&(SV.lage()||SPIEL||REDE))root.requestAnimationFrame(schleife);else{if(SV)TRAUER=SV.trauer()?1:0;root.setTimeout(wach,250)}}
(function warten(n){SV=root.L4SILVIUS;L4=root.L4;if(SV&&SV.halt){for(var i=0;i<=10;i++)AB.push(SV.halt(i,amHalt));wach()}else if(n<240)root.setTimeout(function(){warten(n+1)},250)})(0);

root.L4SILVIUSLEBEN={bereit:BEREIT,mess:M,rechnung:RECHNUNG,szenen:{stand:NAMEN,weg:Object.keys(WEG)},texte:function(){return TX},sagt:function(){return HEUTE.slice()},blasen:function(){return BLASEN.slice()},trauer:function(){return!!TRAUER},
 schweig:function(nr){if(REDE&&REDE.nr===nr)redeEnde();if(SPIEL&&SPIEL.n!=='tuerhund')szeneAus();GESAGT[nr]=2},
 laeuft:function(){return SPIEL?SPIEL.n:REDE?'rede '+REDE.nr+' '+REDE.id:''},
 // nur für Prüfwerkzeuge
 _log:function(l){if(l)LOG=l;return LOG},_spiele:function(n,nr){PLAN=SV.plan();return!!WEG[n]&&spiele1(n,WEG[n].f(nr),nr)},_geht:function(n,nr){NRJ=nr;PLAN=SV.plan();return WEG[n].geht()},_neu:function(){GESAGT={};PLAN=null;BT=-1;FRAGT=0;redeEnde();szeneAus()},_lage:function(nr){PLAN=SV.plan();return lageVon(nr)}};
})(typeof self!=='undefined'?self:this);
