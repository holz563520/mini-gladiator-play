// WAS DIE DATEI TUT: Quintus Suggests im Spiel (AT3 Schritt MA5, MANAGER_FAHRPLAN.md; L4KAMPFZETTEL): kleiner Zettel an der Missionstafel, Zeile in der Tafel, Seite mit höchstens drei Karten (manager/zettel.js), ein Tipp schickt los.
// Eine Datei mit drei Rollen, Bau wie rennen/rat.js (HR8):
//  1. RECHNUNG (Worker und Node): kein zweites Rechenwerk. ../kampfrat.js (MA3) läuft unverändert. Der Hauptkern hat keinen Weltstand, nur Meldungen; stand(E) stellt daraus so viel her, wie kampfrat.js liest:
//     Leute (kern.glaDaten), wer frei ist (fremdarena-ui.js kader), Bettruhe, Fragezeichen, Züge, Herausforderung, dazu die nächsten Arenen aus dem Bildkern (Frage „arena“ liste, wie „Kampf wählen“).
//     Spieltage dahinter rechnet spielTag aus dem nächsten Kampftag und dem Takt der Klasse. bogen(E) ist die Karte der Bogenschützen nach der Regel von bogenturnier-termine.js tagesrat (Zahlen fertig aus kern.bogenDaten und kern.termine).
//     mische(R, P) legt beide zusammen: höchstens drei Karten, je Sinn eine, die beste Rechnung gewinnt, nie ein Mann zweimal (Regel 8).
//  2. Worker (new Worker('ludus/kampfzettel.js')): rechnet neben dem Bild, danach ist er wieder weg.
//  3. Seite im Hauptkern: L4KAMPFZETTEL.an(o) (Lader in spiel.js), auf(), zu(), offen(), rat().
// Losgeschickt wird mit demselben Befehl fremdKampf wie aus „Kampf wählen“ (kampfwahl.js befehl), mit denselben Gegnern, die auf der Karte stehen (gleicher seed). Davor geht maSchick (einsatz.js, MA6) mit derselben q,
//  damit der Kampf in Quintus' Trefferliste kommt. Die Karte der Bogenschützen geht als maPlan (ihr tat).
// Gerechnet wird, wenn die Tafel oder die Seite aufgeht, und nur, wenn sich etwas geändert hat (Tag, Leute, Züge, Herausforderung). Solange die Seite offen ist, bleibt der Zettel stehen; neu gibt es ihn nur am neuen Tag oder
//  wenn ein gezeigter Mann nicht mehr kann (Regel 6).
// Hausregel: kampfrat.js schlägt solche Arenen nicht vor. Nur eine Herausforderung kann dort stattfinden; dann gilt hier die Chance mit Regel, die Todesgefahr heißt „unknown“, unter 40 % oder bei fünf Totenköpfen fällt die Karte weg.
// Kosten: geschlossen nichts je Bild, ein kleines vorgezeichnetes Bild an der Tafel. Offen malt nach dem Aufbau nichts mehr; Gesichter eines nach dem anderen im Kampfkern. Nichts im Spielstand.
// Texte: sprache/manager-en.json, sprache/kampfzettel-en.json. Notausschalter ?ma5=0, ?ma=0 (Tafel und Tor wie vorher).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,WORKER=!NODE&&!D&&typeof root.importScripts==='function',Q=root.location&&root.location.search||'';
var AUS=/[?&]ma5?=0(?![0-9])/.test(Q),TAG=12000,MAXK=3,VERSUCH=.4,REIHE=['safe','challenge','try','home'];

// ══════ 1. Rechnung ══════
// Nächster Kampftag ab Tag ab: a.in = Tage von heute bis zum nächsten, danach alle takt Tage
function spielTag(a,heute,ab,takt){var d=heute+a.in;if(!(a.in>=0)||!(takt>0))return -1;while(d<ab)d+=takt;return d}
// E = {tag, tick, per:{pid:{g, hp, ruht, ruhe, u, frei, geb}}, zuege, tot, hf, arenen:[{k, name, klasse, stufe, tage, in, regel}], bogen}
function stand(E){var per={},id,p,Z=[];for(id in E.per){p=E.per[id];if(p&&p.g)per[id]={g:p.g,hp:p.hp,ruht:p.ruht?1:0}}for(id=0;id<E.zuege;id++)Z.push({q:'z'+id,ids:[]});
 return{tick:E.tick,gla:{per:per,sx:0,sy:0,fa:{zug:Z,tot:E.tot||{}}},wg:{seed:1,ans:{kopf:[1],orte:[0]}},hf:E.hf?{offen:E.hf}:null}}
// Was kampfrat.js von der Welt wissen will, aus E. Die Tagesreisen sind gerundet, die Liste aber genau nach Weg geordnet: i*.01 hält diese Reihenfolge
function umwelt(E,FA,takte){var A={};E.arenen.forEach(function(a){A[a.k]=a});function P(id){return E.per[+id]||{}}
 return{AT3TURNIERKAL:{umkreis:function(w,h,weit){return E.arenen.filter(function(a){return a.tage<=weit}).map(function(a,i){return{k:a.k,t:a.tage*TAG+i*.01,stufe:a.stufe}})}},
  AT3ARENAPARK:{naechster:function(w,k,ab){var a=A[k];return a?spielTag(a,E.tag,ab,takte[a.klasse]):-1},von:function(w,k){return A[k]?{name:A[k].name}:null}},
  AT3HAUSREGEL:{von:function(w,k){return A[k]&&A[k].regel||0}},AT3SCHULE:{schule:function(){return null}},AT3GLAD:{ludTor:function(){return[0,0]}},
  AT3FREMDARENA:{frei:function(z,a,id){return !!P(id).frei},_parkKn:function(){return{k:0,x:0,y:0}},meile:function(){return 0},totVon:FA.totVon,kaderNr:FA.kaderNr},
  AT3KH:{bettruhe:function(z,id){return P(id).ruhe|0}},AT3ASSESS:{bekannt:function(id){return !P(id).u}},AT3KOMITEE:{gebunden:function(z,id){return P(id).geb||null}}}}
// Bogenschützen: Bedingungen und Felder wie bogenturnier-termine.js tagesrat. B = {plan, t, schuetzen} (kern.bogenDaten), T = {liste, zuege} (kern.termine)
function bogen(E,B,T,geplant){var p=B&&!B.t&&B.plan,t=p&&T&&T.liste?T.liste.filter(function(x){return x.id==='BS:'+p.tag})[0]:null,L,b,g,n;
 if(!t||!t.fest||E.tag!==Math.max(t.ansage,t.los-1)||t.einlass||!T.zuege||T.zuege.frei<1||geplant)return null;n=p.stufe>1?p.stufe:1;
 L=B.schuetzen.filter(function(s){var m=E.per[s.pid];return s.frei&&m&&m.g&&!m.u&&!m.ruhe&&!m.ruht&&!m.geb&&s.sieg}).map(function(s){return{s:s,c:s.gross&&s.sieg.gross||s.sieg.offen}}).sort(function(a,b){return b.c.sieg-a.c.sieg||a.s.pid-b.s.pid});
 if(!L.length||L[0].c.sieg<VERSUCH)return null;b=L[0];g=b.s.gross&&b.s.sieg.gross?1:0;
 var preis=p.preis[g?n:1];
 return{id:'BS:rat:'+E.tag,ph:'BS',sinn:b.c.sieg>=.8?'safe':'try',wir:['m:'+b.s.pid],sie:{name:'bs.rivals',ort:t.ort,bild:{art:'field',n:g?7:11}},arena:{k:t.k,name:t.arena},sieg:b.c.sieg,tod:0,skulls:b.c.skulls,preis:preis,mal:1,
  heim:t.tag+t.tage-1+Math.ceil(t.weg/TAG),satz:['bs.rat',{}],rechnung:b.c.sieg*preis,tat:{art:'maPlan',wahl:{termin:t.id,ids:['m:'+b.s.pid],ersatz:L.slice(1,2).map(function(x){return'm:'+x.s.pid})}}}}
// R = Rat von kampfrat.js, P = Karten der Phasen. Ergibt R mit höchstens drei Karten; frei = freie Züge
function wertVon(k){return k.rechnung!=null?k.rechnung:(k.sieg||0)*(k.preis||0)*(k.mal||1)}
function mische(R,P,frei){if(!P||!P.length)return R;var L=R.karten.filter(function(k){return k.sinn!=='home'}).concat(P.filter(function(k){return k&&REIHE.indexOf(k.sinn)>=0&&k.skulls<5})).sort(function(a,b){return wertVon(b)-wertVon(a)}),sinn={},mann={},ph={},K=[];
 L.concat(R.karten.filter(function(k){return k.sinn==='home'})).forEach(function(k){var heim=k.sinn==='home';if(K.length>=MAXK||sinn[k.sinn]||(k.ph!=='MA'&&ph[k.ph])||k.wir.some(function(w){return mann[w]})||(!heim&&K.length>=frei))return;sinn[k.sinn]=1;ph[k.ph]=1;k.wir.forEach(function(w){mann[w]=1});K.push(k)});
 K.sort(function(a,b){return REIHE.indexOf(a.sinn)-REIHE.indexOf(b.sinn)});return Object.assign({},R,{karten:K,leer:K.some(function(k){return k.sinn!=='home'})?null:R.leer})}

if(NODE){module.exports={AUS:AUS,spielTag:spielTag,stand:stand,umwelt:umwelt,bogen:bogen,mische:mische};return}

// ══════ 2. Worker ══════
if(WORKER){var LADE=root.importScripts;
 // Die Dateien des Weltkerns nennen ihre Nachbarn ab at3/, dieser Worker wohnt eins tiefer
 var drauf=function(u){return/^([a-z]+:|\/)/.test(u)?u:'../'+u};root.importScripts=function(){return LADE.apply(root,[].map.call(arguments,drauf))};
 var FE=root.fetch;root.fetch=function(u,o){return FE.call(root,typeof u==='string'?drauf(u):u,o)};
 var XH=root.XMLHttpRequest;root.XMLHttpRequest=function(){var x=new XH(),o=x.open;x.open=function(m,u,a){return o.call(x,m,drauf(u),a)};return x};
 root.onmessage=function(e){var d=e.data,E=d.E,t0,R,U,n;try{
   root.importScripts('arenapark.js'+Q,'fremdarena.js'+Q);var T={},KL=root.AT3ARENAPARK.KLASSEN,FA=root.AT3FREMDARENA;for(n in KL)if(KL[n])T[n]=KL[n].takt;U=umwelt(E,FA,T);for(n in U)root[n]=U[n];
   if(d.ars)root.importScripts('arsenal.js'+Q);root.importScripts('arenastufe.js'+Q,'kampfchance.js'+Q,'kampfwahl.js'+Q,'kampfrat.js'+Q);
   var los=function(){t0=root.performance.now();R=root.AT3KAMPFRAT.rat(stand(E));root.postMessage({R:mische(R,[bogen(E,E.bogen,E.termine,E.geplant)].filter(Boolean),3-E.zuege),ms:root.performance.now()-t0})},A=root.AT3ARSENAL;
   if(d.ars&&A&&A.laden)Promise.resolve(A.laden()).then(los,los).catch(function(x){root.postMessage({fehler:String(x&&x.stack||x)})});else los()}catch(x){root.postMessage({fehler:String(x&&x.stack||x)})}};
 return}
if(!D||root.L4KAMPFZETTEL||AUS)return;

// ══════ 3. Seite und Zettel im Hauptkern ══════
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/ludus\/[^/]*([?#].*)?$/,''),GB=248,GH=208,KB=204,AB=480,AH=300,NEAR=48,WEIT=2;
var O=null,TX=null,NEIN=null,RAT=null,RECHNET=null,DAT={},S=null,GEPLANT={},GES={},ARE={},MESS={rat:0,holen:0,bau:0,gesichter:0},FEHLER=0;
function warn(e){if(root.console)console.warn('MA5 suggests:',e)}
function el(n,k){var e=D.createElement(n);if(k)e.className=k;return e}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function UI(){return root.AT3FREMDARENAUI}
function KW(){return root.AT3KAMPFWAHL}
function lage(){var G=O&&O.o&&O.o.glad();return G&&G.platz&&G.fa&&!G.fa.aus?G:null}
function kern(){return O.o.kern}
function zustand(){return kern().zustand||{}}
function forderung(){var H=zustand().herausforderung;return H&&H.offen&&!H.offen.st?H.offen:null}

// ── Wer kann heute? dieselben Gründe wie in „Kampf wählen“, dazu wer sonst gerade fort ist (Karren, Suchtrupp, Wegelagerer, Nachttrupp) ──
function leute(G){var Z=zustand(),fort={},geb={},B=Z.wegelager,N=Z.nacht,L=[];function weg(I){(I||[]).forEach(function(i){fort[i]=1})}
 if(G.su&&G.su.trupp)weg(G.su.trupp.ids);if(B){if(B.st)weg(B.ids);(B.traeger||[]).forEach(function(q){weg(q.ids)})}if(N&&N.st)weg(N.ids);
 (Z.komitee&&Z.komitee.ziele||[]).forEach(function(z){(z.maenner||[]).forEach(function(i){geb[i]=z.id||1})});
 vorbereitet().forEach(function(p){p.ids.concat(p.ersatz).forEach(function(w){if(w.charAt(0)==='m')geb[+w.slice(2)]='plan'})});      // MA7: wer für einen Termin übt, steht auf keiner Karte zum Losschicken
 UI().kader(G).forEach(function(k){var p=G.per[k.id]||{};L.push({id:k.id,name:k.name||'?',hp:k.hp,ruht:p.ruht?1:0,ruhe:p.bett&&p.bett.ruhe|0,u:p.u?1:0,gv:p.gv|0,geb:geb[k.id]||0,frei:!k.grund&&!fort[k.id]&&!p.fuhre?1:0})});return L}
function siegel(G,L){var h=forderung(),b=zustand().bogenturnier;return JSON.stringify([G.heute|0,(G.fa.zug||[]).length,h?h.id:0,b?[b.n,!!b.t]:0,G.fa.tot,L.map(function(m){return[m.id,m.hp,m.ruht,m.ruhe,m.u,m.gv,m.geb,m.frei]})])}

// ── Daten holen, rechnen lassen, Karten bereitmachen ──
function vorbereiten(){return O.d?Promise.resolve():O.datei().then(function(){return Promise.all([O.o.fa(),O.skript('kampfchance.js','AT3CHANCE'),O.skript('gesicht.js','AT3GESICHT'),O.skript('manager/zettel.js','AT3ZETTEL')])}).then(function(){O.d=1})}
function holeLeute(L){return Promise.all(L.map(function(m){var st=m.hp+'.'+m.gv+'.'+m.u,a=DAT[m.id];if(a&&a.st===st)return a.g;return kern().glaDaten({person:m.id}).then(function(d){var g=d&&d.g||null;DAT[m.id]={st:st,g:g};return g},function(){return null})})).then(function(R){var P={};L.forEach(function(m,i){m.g=R[i];P[m.id]=m});for(var k in DAT)if(!P[k])delete DAT[k];return P})}
function holeArenen(G){var h=O.o.heim();if(!h)return Promise.resolve([]);return O.o.frage({was:'liste',filter:'near',n:NEAR,tag:G.heute|0,x:h.x,y:h.y,tot:G.fa.tot||null,stufen:1}).then(function(d){return(d&&d.L||[]).filter(function(a){return a.stufe&&a.tage<=WEIT})})}
function holeBogen(G){var b=zustand().bogenturnier;if(!b||!b.plan||b.t||!kern().bogenDaten||!kern().termine)return Promise.resolve([null,null]);return Promise.all([kern().bogenDaten(),kern().termine(G.heute|0,Math.max(1,Math.min(30,b.plan.tag-(G.heute|0)+1)))]).catch(function(e){warn(e);return[null,null]})}
function rechne(E){return new Promise(function(ja,nein){var W=new root.Worker(AT3+'ludus/kampfzettel.js'+(Q?Q+(V?'&v='+V:''):VV));function ende(){W.terminate()}
  W.onmessage=function(e){ende();if(e.data.fehler)nein(new Error(e.data.fehler));else{MESS.rat=e.data.ms;ja(e.data.R)}};W.onerror=function(e){ende();nein(new Error(e&&e.message||'worker'))};W.postMessage({E:E,ars:root.AT3ARSENAL?1:0})})}
function karteFrage(G,k,ab){var h=O.o.heim();return O.o.frage({was:'karte',k:k,tag:ab,x:h.x,y:h.y,tot:G.fa.tot||null,stufen:1})}
function wuerfel(){return(Math.random()*4294967296)>>>0}
// Zu einer Karte von kampfrat.js alles, was Bild und Befehl brauchen: Arenakarte K, Gegner w, Gesichter. Fehlt etwas, fällt die Karte weg (nie ein Knopf, der nichts tut)
function rueste(p,E,G){var w=p.tat&&p.tat.wahl;if(p.sinn==='home')return Promise.resolve(p);if(p.tat.art==='maPlan')return karteFrage(G,p.arena.k,E.tag).then(function(K){p.K=K;return K?p:null},function(){return null});
 var A=E.arenen.filter(function(a){return a.k===w.k})[0],H=w.hf?E.hf:null;
 return karteFrage(G,w.k,A?Math.floor(E.tick/TAG+A.tage+.1):E.tag).then(function(K){if(!K||!K.schulen||!K.schulen.length||!K.punkt)return null;p.K=K;p.tage=K.tage==null?A?A.tage:0:K.tage;
  if(!H){var s=K.schulen.filter(function(x){return x.s===w.s})[0]||K.schulen[0];p.w={s:s.s,gk:K.k,ort:K.ort,name:s.name,sp:w.spieltag,mal:p.mal};return p}
  var c=root.AT3CHANCE.schaetze(w.ids.map(function(i){return{g:E.per[i].g,id:i,u:E.per[i].u}}),w.stufe,K.regel||0);if(c.unbekannt||c.sieg<VERSUCH||c.skulls>=5)return null;p.sieg=c.sieg;p.skulls=c.skulls;p.tod=K.regel?null:c.tod;p.heim=E.tag+Math.max(1,Math.ceil(2*p.tage));
  return O.o.frage({was:'kader',k:H.k,hk:H.gk,s:H.s,tag:E.tag,tot:G.fa.tot||null}).then(function(d){if(!d||!d.schule)return null;p.w={s:H.s,gk:H.gk,ort:d.schule.ort,name:d.schule.name,sp:null,mal:1,hf:H.id,hn:H.n,preis:H.preis};return p})
 }).then(function(p){if(!p)return null;p.seed=wuerfel();p.sie.name=p.w.name;p.sie.ort=p.w.ort;
  p.geg=UI().gegner({zug:{seed:p.seed,k:p.K.k,ort:p.K.ort,gr:p.K.gr,s:p.w.s,gk:p.w.gk,gort:p.w.ort,stufe:p.K.stufe|0},tot:root.AT3FREMDARENA.totVon((G.fa.tot||{})[p.w.gk],p.w.s)},p.wir.length,G.wseed>>>0);if(p.geg.length!==p.wir.length)return null;
  UI().herkunft(p.K.k,p.w.gk,p.w.s,G).then(function(h){p.bes=h&&h.bes||''},function(){});return p})}
// Der Zettel von heute; rechnet nur, wenn sich seit dem letzten Mal etwas geändert hat
function rat(){var G=lage();if(!G)return Promise.resolve(null);return vorbereiten().then(function(){var L,s,E,t0;G=lage();if(!G)return null;L=leute(G);s=siegel(G,L);if(RAT&&RAT.siegel===s)return RAT;if(RECHNET&&RECHNET.s===s)return RECHNET.p;
 t0=root.performance.now();E={tag:G.heute|0,zuege:(G.fa.zug||[]).length,tot:G.fa.tot||{},hf:forderung(),geplant:0};E.tick=zustand().tick>=E.tag*TAG&&zustand().tick<(E.tag+1)*TAG?zustand().tick:E.tag*TAG+TAG/2;
 var m={s:s};RECHNET=m;m.p=Promise.all([holeLeute(L),holeArenen(G),holeBogen(G)]).then(function(r){E.per=r[0];E.arenen=r[1];E.bogen=r[2][0];E.termine=r[2][1];E.geplant=E.bogen&&E.bogen.plan&&GEPLANT[E.bogen.plan.tag]?1:0;MESS.holen=root.performance.now()-t0;return rechne(E)})
  .then(function(R){return Promise.all(R.karten.map(function(p){return rueste(p,E,G)})).then(function(K){var war=R.karten.some(function(p){return p.sinn!=='home'});R.karten=K.filter(Boolean);if(war&&!R.karten.some(function(p){return p.sinn!=='home'}))R.leer='leer.drinnen';
   R.unb=L.filter(function(x){return x.u&&x.frei&&!x.geb}).length;R.siegel=s;R.leute=E.per;R.arenen=E.arenen;FEHLER=0;RAT=R;return R})});
 m.p.then(function(){if(RECHNET===m)RECHNET=null},function(){if(RECHNET===m)RECHNET=null});return m.p})}
// Kann der Zettel so stehen bleiben? Neuer Tag oder ein gezeigter Mann fällt aus = nein
function gilt(R){var G=lage(),F={};if(!G||(G.heute|0)!==R.tag)return false;leute(G).forEach(function(m){F[m.id]=m.frei&&!m.ruht&&!m.geb});var H=forderung();
 return R.karten.every(function(p){return p.weg||(!(p.w&&p.w.hf)||!!H&&H.id===p.w.hf)&&p.wir.every(function(w){return F[+w.slice(2)]})})}

// ── Losschicken ──
function name1(p){return R1(p.wir[0]).name}
function R1(w){return S&&S.R&&S.R.leute[+w.slice(2)]||{name:'?'}}
function schick(p){var G=lage(),q,ids,b;if(!S||p.weg||Date.now()<S.sperre||!G)return;if((G.fa.zug||[]).length>=(G.fa.maxz||3)){p.nein=t('zet.voll');return zeichne()}
 q='ma'+Date.now().toString(36);p.nein='';p.weg=1;p.q=q;
 if(p.tat.art==='maPlan'){GEPLANT[+String(p.tat.wahl.termin).split(':')[1]]=1;kern().befehl('maPlan',Object.assign({q:q},p.tat.wahl))}
 else{ids=p.tat.wahl.ids;b=KW().befehl(p.K,p.w,ids,p.seed,q,p.bes||'',null);if(!/[?&]ma6=0(?![0-9])/.test(Q))kern().befehl('maSchick',{q:q,karte:p.id});O.o.befehl(b);S.letzt=b;if(UI()._ui&&UI()._ui.wartet)UI()._ui.wartet[q]={ids:ids,t:Date.now()}}
 if(O.o.info)O.o.info(p.wir.length>1?t('zet.info.n',{n:p.wir.length}):t('zet.info.1',{name:name1(p)}));zeichne()}
function abgelehnt(G){var m=G.fa.meld,x=null;if(!m||m.ok||!S.R)return;S.R.karten.forEach(function(p){if(p.weg&&p.q===m.q)x=p});if(!x)return;x.weg=0;x.q='';x.nein=NEIN['nein.'+m.grund]||NEIN.nein||'';if(UI()._ui&&UI()._ui.wartet)delete UI()._ui.wartet[m.q];zeichne()}

// ── Gesichter und Arenen (einmal je Zettel, eines nach dem anderen) ──
function gesicht(key,g){var c=el('canvas');c.width=c.height=KB;c.dataset.g=key;male(c,key);if(g&&!GES[key]&&!S.will.some(function(w){return w.key===key}))S.will.push({key:key,g:g});return c}
function male(c,key){var k=c.getContext('2d'),X=root.AT3GESICHT;if(GES[key]){k.drawImage(GES[key],-22,0);return}k.fillStyle='#1c1712';k.fillRect(0,0,KB,KB);if(X&&X.riss)k.drawImage(X.riss(),14,6,176,220)}
function holen(){var X=S,KA=root.AT3Kampf,F=root.AT3GESICHT,w,t0,kn;if(!X||X.malt||!X.will.length||!X.ka)return;if(!F||F.AUS||!KA||!KA.nahbild){X.will=[];return}if(KA.dringend&&KA.dringend()){clearTimeout(X.warte);X.warte=root.setTimeout(holen,80);return}
 w=X.will.shift();X.malt=true;t0=root.performance.now();kn=F.knapp(w.g);KA.nahbild({id:'ma5',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'calm'},'',O.o.v).then(function(r){if(!r||!r.bild)return;if(S!==X){r.bild.close();return}var c=el('canvas');c.width=GB;c.height=GH;c.getContext('2d').drawImage(r.bild,36,0,GB,GH,0,0,GB,GH);r.bild.close();GES[w.key]=c;MESS.gesichter++;
  [].forEach.call(X.F.querySelectorAll('canvas[data-g]'),function(z){if(z.dataset.g===w.key)male(z,w.key)})},warn).then(function(){X.malt=false;if(S===X)X.warte=root.setTimeout(holen,Math.max(16,root.performance.now()-t0))})}
// Das Arenabild von „Kampf wählen“ (780 × 744, Mitte bei 366) in halber Größe, damit die ganze Arena zu erkennen ist
function arena(K){var c=el('canvas'),q=K.klasse+'-'+K.stil,g;c.width=AB;c.height=AH;c.style.width=AB+'px';c.style.height=AH+'px';g=c.getContext('2d');g.fillStyle=K.stil==='lehm'?'#c4a56c':K.stil==='holz'?'#66863e':'#8aab4a';g.fillRect(0,0,AB,AH);
 if(!ARE[q]){ARE[q]=KW().arenaMalen(el('canvas'),K,O.o.json);ARE[q].catch(function(e){delete ARE[q];warn(e)})}ARE[q].then(function(b){var w=b.width/2,h=b.height/2;g.imageSmoothingQuality='low';g.drawImage(b,0,0,b.width,b.height,(AB-w)/2,AH/2-183,w,h);c.dataset.da='1'},function(){});return c}
// Die Gegner der Schützen sind ein ganzes Feld: eine Zielscheibe statt eines Gesichts
function scheibe(){var c=el('canvas'),g,F=['#2a1a10','#efe3c0','#a3241a','#efe3c0','#a3241a','#f0cc5a'],i,x,y,r;c.width=c.height=KB;g=c.getContext('2d');g.fillStyle='#66863e';g.fillRect(0,0,KB,KB);g.fillStyle='#4a3424';g.fillRect(54,150,12,54);g.fillRect(138,150,12,54);
 for(i=0;i<F.length;i++){r=[84,78,62,46,30,12][i];g.fillStyle=F[i];for(y=-r;y<r;y+=6){x=Math.floor(Math.sqrt(Math.max(0,r*r-(y+3)*(y+3)))/6)*6;g.fillRect(102-x,96+y,2*x,6)}}g.fillStyle='#3a2616';g.fillRect(114,42,6,48);g.fillStyle='#e8e2d0';g.fillRect(108,30,18,18);g.fillStyle='#3a2616';g.fillRect(66,114,6,42);g.fillStyle='#e8e2d0';g.fillRect(60,150,18,12);return c}

// ── MA7: Gesicht eines eigenen Manns für What's On (ludus/kalender.js), auch ohne offenen Tageszettel. Ein kleiner Vorrat, eines nach dem anderen ──
var BIL={},BW=[],BM=0;
function bildnis(id){var c=el('canvas'),b=BIL[id];c.width=c.height=KB;c.dataset.b=id;male(c,'b'+id);if(b)c.getContext('2d').drawImage(b.c,0,0);var p=lage()&&lage().per[id],st=p?p.gv+'.'+(p.u||0):'';if(p&&(!b||b.st!==st)&&!BW.some(function(x){return x.id===id})){BW.push({id:id,st:st});bildHolen()}return c}
function bildHolen(){var F,KA,w;if(BM||!BW.length)return;w=BW.shift();BM=1;Promise.all([vorbereiten(),O.o.anschluss()]).then(function(){F=root.AT3GESICHT;KA=root.AT3Kampf;if(!F||F.AUS||!KA||!KA.nahbild)return null;return kern().glaDaten({person:w.id})}).then(function(d){if(!d||!d.g)return null;var kn=F.knapp(d.g);return KA.nahbild({id:'ma7',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'calm'},'',O.o.v)}).then(function(r){if(!r||!r.bild)return;
  var c=el('canvas'),k=Object.keys(BIL);c.width=c.height=KB;c.getContext('2d').drawImage(r.bild,36,0,GB,GH,-22,0,GB,GH);r.bild.close();if(k.length>=8)delete BIL[k[0]];BIL[w.id]={c:c,st:w.st};[].forEach.call(D.querySelectorAll('canvas[data-b="'+w.id+'"]'),function(z){z.getContext('2d').drawImage(c,0,0)})}).catch(warn).then(function(){BM=0;root.setTimeout(bildHolen,30)})}

// ── MA7: Pläne von Quintus auf dem Tageszettel ──
var AUS7=/[?&]ma[67]=0(?![0-9])/.test(Q);
function meldung(){return !AUS7&&zustand().manager||null}
function vorbereitet(){var m=meldung();return m?m.plaene.filter(function(p){return p.zu==='vor'&&p.karte!==1&&p.termin}).sort(function(a,b){return a.tag-b.tag}):[]}
// Keep him home: wer für einen Termin gebraucht wird, steht dort statt der allgemeinen Karte (höchstens drei Karten bleiben es)
function mitPlan(R){var p=vorbereitet()[0],K,q;if(!p||!R.karten||R.laedt)return R;K=R.karten.filter(function(k){return k.sinn!=='home'});if(K.length>=MAXK)return R;q=(p.teile||[]).filter(function(x){return x.von<=R.tag&&R.tag<=x.bis})[0];
 return Object.assign({},R,{karten:K.concat([{id:'MA:plan:'+p.q,ph:'MA',sinn:'home',wir:[p.ids[0]],sie:null,arena:null,plan:{termin:p.termin,tag:p.tag,name:(q=(p.teile||[]).filter(function(x){return x.art==='fight'})[0])&&q.k||'',sieg:p.chance&&!p.chance.unbekannt?p.chance.sieg:null},satz:[(p.teile||[]).some(function(x){return x.art==='rest'&&x.von<=R.tag&&R.tag<=x.bis})?'rat.plan.rest':'rat.plan',{}],tat:null}])})}

// ── Seite ──
var SPRUNG={waffen:function(){return oeffner('armoury')||oeffner('forge')},training:function(){return root.L4&&root.L4.unten?function(){root.L4.unten('training-cellar')}:null},medicus:function(){return oeffner('medicus')},markt:function(){return oeffner('slave-market')}};
function oeffner(id){var T=root.L4TIPPEN,x=T&&T.oeffner?T.oeffner(id):null;return x&&x.tun?x.tun:null}
function kalenderDa(){var L=root.L4MISSION;return L&&L.arten?L.arten().filter(function(a){return a.gruppe==='quintus'&&a.id!=='quintus-suggests'&&(!a.zeigt||a.zeigt())})[0]||null:null}      // MA4 hängt What's On in dieselbe Gruppe
function zO(){var m=meldung();return{still:AUS7?null:m&&m.still?1:0,texte:TX,wurzel:AT3,v:V,kalender:!!kalenderDa(),kann:function(h){return !!(SPRUNG[h]&&SPRUNG[h]())},tu:tu,wer:function(w){var m=R1(w);return{name:m.name,bild:function(){return gesicht('m'+(m.g&&root.AT3GESICHT?root.AT3GESICHT.stempel(m.g,null):w),m.g)}}},
 gegner:function(b,i){var p=S.R.karten.filter(function(x){return x.sie&&x.sie.bild===b})[0],k=p&&p.geg&&p.geg[i];return k?{name:k.name,bild:function(){return gesicht('f'+p.w.gk+'.'+k.nr,k.g)}}:{name:t('zet.feld',{n:b.n}),bild:scheibe}},
 arena:function(a){var p=a&&S.R.karten.filter(function(x){return x.K&&x.K.k===a.k})[0];return arena(p?p.K:{klasse:1,stil:'holz'})}}}
function tu(was,p){if(!S||Date.now()<S.sperre)return;if(was==='schick')return schick(p);if(was==='still'){var m=meldung();kern().befehl('maStill',{q:'ms'+Date.now().toString(36),an:m&&m.still?0:1});return}
 if(was==='plan'){zu();if(root.L4KALENDER)root.L4KALENDER.auf({termin:p,von:'zettel'});return}if(was==='zu')return zu();
 if(was==='zurueck'){zu();if(root.L4MISSION)root.L4MISSION.tafel('mission-board');return}
 if(was==='kalender'){var k=kalenderDa();zu();if(k)root.L4MISSION.go(k.id);return}
 if(was==='aendern'){if(p.weg)return;if(p.tat.art==='maPlan'){var B=root.AT3BOGENUI;if(B&&B.auf){zu();Promise.resolve(B.auf()).catch(warn)}return}
  var w=p.w;S.wahl=1;return KW().auf(Object.assign({},O.o,{vor:{k:p.K.k,tage:p.tage,ids:p.tat.wahl.ids,s:w.s,gk:w.gk,sp:w.sp,seed:p.seed,hf:w.hf?{id:w.hf,n:w.hn,preis:w.preis,name:w.name,ort:w.ort}:null}})).catch(warn)}
 if(was==='selbst'){zu();return KW().auf(O.o).catch(warn)}
 var f=SPRUNG[was]&&SPRUNG[was]();if(f){zu();f()}}
function zeichne(){var X=S,y=0,t0=root.performance.now(),alt=X.F.querySelector('.mq-rolle'),fo=D.activeElement&&X.F.contains(D.activeElement);if(alt)y=alt.scrollTop;if(X.blatt)X.blatt.weg();X.will=[];X.blatt=root.AT3ZETTEL.zeige(X.F,X.R&&mitPlan(X.R)||{tag:X.tag,karten:[],hurt:[],leer:null,laedt:1},zO());alt=X.F.querySelector('.mq-rolle');if(alt)alt.scrollTop=y;if(fo||X.neu){X.neu=0;X.F.focus({preventScroll:true})}MESS.bau=root.performance.now()-t0;holen()}
function lade(){var X=S;if(X.laedt)return;X.laedt=1;rat().then(function(R){X.laedt=0;if(S!==X)return;if(!R)return zu();X.R=R;X.fertig=1;X.sperre=Math.max(X.sperre,Date.now()+250);zeichne()},function(e){warn(e);X.laedt=0;if(S!==X)return;if(++FEHLER<3)root.setTimeout(function(){if(S===X)lade()},1500);else{X.R={tag:X.tag,karten:[],hurt:[],leer:'leer.aus'};X.fertig=1;zeichne()}})}
function verdeckt(an){var L=root.L4;if(L&&L.verdeckt&&!(root.AT3ANKUNFT&&root.AT3ANKUNFT.laeuft&&root.AT3ANKUNFT.laeuft()))L.verdeckt(an?{ms:4,alle:120}:null)}
function auf(){var G=lage();if(!G||!TX)return false;if(S)zu();stil();var F=el('div');F.id='ma5';F.tabIndex=-1;F.setAttribute('role','presentation');D.body.appendChild(F);S={F:F,R:null,tag:G.heute|0,will:[],malt:false,sperre:Date.now()+300,vor:D.activeElement,neu:1,fertig:0};var X=S;D.addEventListener('keydown',taste,true);verdeckt(true);X.uhr=root.setInterval(takt,400);
 O.o.anschluss().then(function(){X.ka=1;if(S===X)holen()},warn);vorbereiten().then(function(){if(S!==X)return;if(!X.R&&!(RAT&&gilt(RAT)))zeichne();lade()},function(e){warn(e);if(S===X)zu()});return true}
function zu(){var X=S;if(!X)return;S=null;clearInterval(X.uhr);clearTimeout(X.warte);D.removeEventListener('keydown',taste,true);if(!(KW()&&KW().zustand()))verdeckt(false);[].forEach.call(X.F.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.F.remove();for(var k in GES)GES[k].width=GES[k].height=0;GES={};for(k in ARE)ARE[k].then(function(b){b.width=b.height=0},function(){});ARE={};
 if(RAT&&RAT.karten.some(function(p){return p.weg}))RAT=null;if(X.ka&&root.AT3Kampf&&root.AT3Kampf.nahbild)root.AT3Kampf.nahbild({id:'ma5',weg:1},'',O.o.v).catch(function(){});if(X.vor&&X.vor.focus)try{X.vor.focus({preventScroll:true})}catch(e){}}
// Nur bei offener Seite, 2,5-mal je Sekunde: Antwort des Weltkerns, neuer Tag, Mann fällt aus, „Kampf wählen“ darüber
function takt(){var X=S,G=lage(),W=KW()&&KW().zustand();if(!X)return;if(!G)return zu();if(X.wahl){if(W){if(W.phase==='weg')X.fort=1;return}X.wahl=0;if(X.fort)return zu();verdeckt(true)}
 if(!X.fertig||X.laedt)return;abgelehnt(G);if(X.R&&X.R.leer!=='leer.aus'&&!gilt(X.R)){RAT=null;X.tag=G.heute|0;lade()}else if(X.R&&X.R.leer&&X.R.siegel&&siegel(G,leute(G))!==X.R.siegel)lade()}
function taste(e){if(!S||KW()&&KW().zustand())return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zu()}else if(e.key==='Tab'){var B=[].slice.call(S.F.querySelectorAll('button')),i=B.indexOf(D.activeElement);if(!B.length)return;if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}}}
function stil(){if(D.getElementById('ma5Css'))return;var s=el('style');s.id='ma5Css';s.textContent='#ma5{position:fixed;inset:0;z-index:9640;background:#2c1c12}#ma5:focus{outline:0}#ma5 .mq{padding-top:env(safe-area-inset-top)}#ma5 .mq-stempel{flex:none;padding:5px 9px;border:3px double #3b5517;color:#3b5517;font-size:21px;transform:rotate(-3deg);white-space:nowrap}#ma5 .mq-nein{color:#5d0b07;margin-top:4px}#ma5 .mq-krank p{flex:1}';D.head.appendChild(s)}

// ── Zettel an der Tafel (24 × 27 Weltpunkte, links; rechts hängt die Herausforderung) ──
function maleZettel(g){function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}var i,G='#f0cc5a',Gd='#a87a1c';
 R(3,5,19,21,'#2e2014');R(1,3,20,21,'#22150c');R(2,4,18,19,'#f3e6bf');R(2,4,18,1,'#fffbe8');R(18,5,2,18,'#dcc896');R(2,21,18,2,'#e4d3a4');[[3,6],[8,20],[15,18]].forEach(function(p){R(p[0],p[1],2,1,'#d8c08a')});      // Papier, Rand, Knick, Flecken
 for(i=0;i<18;i+=4)R(2+i,23,2+(i>>2&1),1,'#f3e6bf');R(2,4,2,1,'#7a5c3a');R(19,22,1,2,'#7a5c3a');
 // Quintus' Lorbeer
 [[5,10],[4,12],[5,14],[7,16]].forEach(function(p,j){R(p[0],p[1],2,2,j%2?G:Gd);R(p[0],p[1],1,1,'#fff0a8');R(21-p[0]-1,p[1],2,2,j%2?Gd:G);R(21-p[0]-1,p[1],1,1,'#fff0a8')});R(10,17,2,2,'#8e1f2a');R(9,19,1,2,'#8e1f2a');R(12,19,1,2,'#5d0b07');
 // darin zwei gekreuzte Klingen
 for(i=0;i<6;i++){R(8+i,9+i,1,1,'#3a2616');R(13-i,9+i,1,1,'#3a2616')}R(8,14,1,1,'#b8402e');R(13,14,1,1,'#b8402e');
 R(4,6,12,1,'#8e1f2a');R(4,8,3,1,'#8a7a5c');R(15,8,3,1,'#8a7a5c');
 R(10,2,3,3,'#5a120c');R(10,2,2,2,'#c8402e');R(10,2,1,1,'#f0a090')}
function haenge(){var L=root.L4,b=root.L4MISSION&&root.L4MISSION.bild;if(!L||!b||!L.bild)return;L.bild({id:'ma5-zettel',x:b.x+6,y:b.y+b.h-4-Math.round((b.h-4)*.68)+1,w:24,h:28,fy:b.fy+.3,ebene:'sortiert',fuss:b.fuss,male:maleZettel})}

// ── Zeile in der Missionstafel ──
function tafelNeu(){var L=root.L4MISSION,id=L&&L.offen&&L.offen(),k=D.querySelector('#ludus4 .l4karte'),l=id&&k&&!k.hidden&&k.dataset.id===id&&k.querySelector('.l4m-liste'),y;if(!l)return;y=l.scrollTop;L.tafel(id);l=k.querySelector('.l4m-liste');if(l)l.scrollTop=y}
var FRAGT=0;
function zeile(){var G=lage(),n;if(!G)return{ja:false,warum:t('taf.nie')};var L=UI()&&O.d?leute(G):null,s=L?siegel(G,L):'';
 if(RAT&&RAT.siegel===s){n=RAT.karten.filter(function(p){return p.sinn!=='home'}).length;return{ja:true,rot:!n,warum:n?t(n===1?'taf.1':'taf.n',{n:n}):t('taf.0')}}
 if(!FRAGT&&FEHLER<3){FRAGT=1;rat().then(function(){FRAGT=0;tafelNeu()},function(e){FRAGT=0;FEHLER++;warn(e)})}return{ja:true,warum:t('taf.denkt')}}
function anmelden(){root.L4MISSION.art({id:'quintus-suggests',gruppe:'quintus',gruppenName:t('taf.gruppe'),still:true,zeigt:function(){return !!lage()},name:function(){return t('zet.titel')},text:function(){return t('taf.text')},bereit:zeile,oeffne:function(){return Promise.resolve({ok:auf()})}});haenge();tafelNeu()}
// o = {kampf() → dasselbe o wie für „Kampf wählen“, datei() lädt kampfwahl.js, skript(src, glob)}
function an(o){if(O||!root.L4MISSION)return;O={o:null,datei:o.datei,skript:o.skript};O.o=o.kampf();var c=el('link');c.rel='stylesheet';c.href=AT3+'manager/manager.css'+VV;D.head.appendChild(c);
 return Promise.all(['manager-en','kampfzettel-en','kampfwahl-en','bogen-termine-en','manager-plan-en'].map(function(f){return O.o.json('sprache/'+f+'.json')})).then(function(r){var b=r[3];NEIN=r[2].texte;TX=Object.assign({},b.texte||b,r[0].texte,r[1].texte,r[4].texte);anmelden();root.addEventListener('at3:manager',function(){if(S&&S.fertig&&S.R)zeichne()})}).catch(warn)}
root.L4KAMPFZETTEL={an:an,auf:auf,zu:zu,offen:function(){return S},rat:rat,mess:MESS,zettel:function(){return RAT},mische:mische,bildnis:bildnis,TEXTE:function(){return TX}};
})(typeof self!=='undefined'?self:this);
