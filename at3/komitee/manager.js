// WAS DIE DATEI TUT: Die erste Entscheidung des Komitees, „The Ten-Day Drill“ (AT3 Schritt KO6, KOMITEE_FAHRPLAN.md). Phase MA, Redner Quintus, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
// Drei Wege: shields (Bereich wall), hit (Bereich strength), be (nichts tun, das Thema ruht zehn Tage). Kein eigenes Lernen: Die Männer bekommen den vorhandenen Trainingsbefehl (kellerplan.js befehl, Feld tb), gelernt wird in training.js.
// Wer: alle lebenden Männer ohne Trainingsbefehl des Spielers, höchstens 64. Wer später einen eigenen Befehl (oder Auto) vom Spieler bekommt, gehört wieder ihm: sein tb wird nie mehr angefasst.
//  Erkannt wird unser Befehl am Beginn: Er gilt ab dem laufenden Abschnitt (d.ab), ein Befehl des Spielers danach immer erst ab dem nächsten. Darum ist auch derselbe Bereich vom Spieler unterscheidbar.
// Ende (fertig, Take it down, hinfällig): unser Befehl geht auf Auto, ab dem laufenden Abschnitt. Davor hatte keiner einen, also ist das genau der Stand davor. Reisende zählen mit, der Befehl hängt am Mann.
// BOOKED: was training.js diesen Männern an vollen Übungstagen auf unseren Befehl wirklich eingetragen hat (letzter und nachgeholt: lern, befehl), geteilt durch die Männer vom Start. Gelesen wird es im selben Takt, in dem es
//  eingetragen wird (Hülle um AT3TRAINING.schritt), und liegt sofort in ziel.d. So stimmt es auch nach Laden mitten am Tag. Der Tag der Wahl zählt nicht mit (nur halb auf Befehl). Der zehnte Tag wird erst am Morgen nach dem Ende
//  eingetragen und einmal in den Stand der Chronik nachgetragen (nt:1). Alles andere ist MEASURED (heutiger Schnitt der Männer) oder OUR GUESS.
// Schätzung: dieselben Regeln wie das Training (kellerplan.js tag, training.js verteilen) mit der gemessenen Tagesmenge MENGE, neun volle Tage, gerundet auf halbe Punkte. Messung: tools/ko6-messen.cjs, screenshots/komitee/ko6/messung.txt
// ziel.d = {w: Bereich, ab, m:[pid], n: Zahl beim Start, s:{wert: Summe}, g:{pid: Zuwachs im Hauptwert}, t: letzter gezählter Übungstag}
// Kosten: themen einmal je Tag über die Männer, vortrag nur beim Öffnen und beim Auflegen. Notausschalter ?ma=0 (oder ?ko=0): Thema weg, ein laufendes Ziel ruht samt Befehl. Mit ?ug5b=0, ?ug2b=0, ?ug4a=0, ?lb=0 meldet er kein Thema.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO)return;
var TAG=12000,SLOT=375,TAGE=10,VOLL=9,MIN=4,MAX=64,HALB=5,MENGE=8.6;      // Vorschläge (Regel 11); MENGE: Grundwerte je Mann und Übungstag zusammen bei ganz offener Lernkurve, gemessen
var WEG={shields:{b:'wall',w:['block','teamwork','tactics'],gegen:'strength'},hit:{b:'strength',w:['strength','toughness'],gegen:'block'}},ZEIG=['strength','toughness','block','teamwork','tactics'];
var OB=/[?&](ug5b|ug)=0(?![0-9])/.test(SUCH);
function hol(name,pfad){if(root[name])return root[name];if(NODE)return require('../'+pfad);if(typeof root.importScripts==='function'){try{root.importScripts(pfad+SUCH)}catch(e){}}return root[name]||null}
function K(){return hol('L4KPLAN','ludus/kellerplan.js')}
function T(){var t=hol('AT3TRAINING','training.js');if(t&&!t.ko6)huelle(t);return t}
function bereit(){var t=T(),k=K();return !!t&&!!k&&!OB&&!t.aus()&&!t.wirkAus()&&!k.ZU.wall&&!k.ZU.strength}
function heute(z){return Math.floor(z.tick/TAG)}
function slot(z){return Math.floor(z.tick/SLOT)}
function rund(x,n){var f=Math.pow(10,n==null?2:n);return Math.round(x*f)/f}
function mann(z,pid){var p=z.gla&&z.gla.per[pid];return p&&p.g&&p.g.stats&&!p.g.dead&&!(p.zustand&&p.zustand.tot)?p:null}
function frei(z){var L=[];if(z.gla)Object.keys(z.gla.per).map(Number).sort(function(a,b){return a-b}).forEach(function(i){var p=mann(z,i);if(p&&!p.tb&&!KO.gebunden(z,i)&&L.length<MAX)L.push(i)});return L}
function schnitt(z,L,w){var s=0,n=0;L.forEach(function(i){var p=mann(z,i),v=p&&p.g.stats[w];if(typeof v==='number'&&v===v){s+=v;n++}});return n?rund(s/n):0}
function bester(z,L,w){var m=0;L.forEach(function(i){var p=mann(z,i);if(p&&p.g.stats[w]>m)m=p.g.stats[w]});return rund(m)}
function unser(p,d){var t=p&&p.tb;return !!(t&&d&&t.ab===d.ab&&Array.isArray(t.b)&&t.b.length===1&&t.b[0]===d.w)}
function setze(z,p,b){var tb=K().befehl(p.tb,b,slot(z)-1);if(tb)p.tb=tb;else delete p.tb}      // gilt ab dem laufenden Abschnitt

// ── Was training.js eingetragen hat ──
function plus(e,pid,W){var o=null;(e.lern&&e.lern[pid]||[]).forEach(function(x){var k=x[0].slice(6);if(x[0].indexOf('stats:')===0&&W.indexOf(k)>=0&&x[2]>x[1]){o=o||{};o[k]=x[2]-x[1]}});return o}
function zaehle(z,e){var k=z.ko;if(!e||!e.lern||!e.befehl||!k)return;
 k.ziele.forEach(function(Z){var d=Z.d;if(Z.phase!=='MA'||!d||!d.m||!(e.tag>Z.start)||!(e.tag>d.t))return;var W=WEG[Z.weg].w;d.t=e.tag;k.n++;
  d.m.forEach(function(i){var o=e.befehl.indexOf(i)>=0&&unser(mann(z,i),d)&&plus(e,i,W);if(!o)return;for(var w in o)d.s[w]=rund((d.s[w]||0)+o[w],4);d.g[i]=rund((d.g[i]||0)+(o[W[0]]||0))})});
 // Der letzte Tag eines gerade fertigen Ziels: unsere Männer erkennt man am Befehl, der genau um Mitternacht endete
 k.chronik.forEach(function(Z){if(Z.phase!=='MA'||Z.nt||Z.wie!=='fertig'||Z.ende!==e.tag+1||!Z.stand||!WEG[Z.weg])return;var W=WEG[Z.weg],n=Z.preis[0].n,S={};Z.nt=1;k.n++;
  e.befehl.forEach(function(i){var p=mann(z,i),t=p&&p.tb,v=t&&t.v;if(!v||t.b||t.ab!==Z.ende*32||!v.b||v.b.join()!==W.b)return;var o=plus(e,i,W.w);for(var w in o)S[w]=(S[w]||0)+o[w]});
  Z.stand.wirkung.forEach(function(x){var w=x.k.slice(6);if(x.ehr==='b'&&S[w])x.nach=rund(x.nach+S[w]/n)});var x=Z.stand.wirkung[0],P=Z.lauf&&Z.lauf.p;if(P&&P.length&&x&&Z.lauf.k===x.k)P[P.length-1][1]=x.nach})}
function huelle(t){var alt=t.schritt;t.ko6=1;t.schritt=function(z){var v=z&&z.trn,e0=v&&v.erg,n0=v&&v.nach,r=alt.apply(this,arguments),n=z&&z.trn;
 if(n&&z.ko&&n.erg&&n.erg!==e0)try{if(n.nach!==n0)(n.nach||[]).forEach(function(e){zaehle(z,e)});zaehle(z,n.erg)}catch(x){if(root.console)root.console.warn('KO6:',x)}return r}}

// ── Schätzung: Zuwachs je Mann im Schnitt nach neun vollen Tagen, je Weg und Wert ──
var MERK={k:'',e:null};
function schaetze(z,L){var k=K(),t=T(),d=heute(z),kenn=[z.wg?z.wg.seed:0,d,L.join(),schnitt(z,L,'block'),schnitt(z,L,'strength')].join('|');if(MERK.k===kenn)return MERK.e;var aus={};
 Object.keys(WEG).forEach(function(w){var P=[],i,o=aus[w]={};ZEIG.forEach(function(s){o[s]=0});for(i in z.gla.per){var r=mann(z,i);if(!r)continue;var p=k.person(+i,r,d);p.z={hp:r.hp==null?100:r.hp,ruht:r.ruht|0,alter:r.g.age|0,talent:r.g.potential==null?null:Math.round(r.g.potential)};if(L.indexOf(+i)>=0)p.befehl=[WEG[w].b];P.push(p)}
  var B=k.tag(z.wg?z.wg.seed|0:0,d,P);L.forEach(function(i){var g0=mann(z,i).g,C=g0.caps&&g0.caps.stats,g,q,s;if(!C||!B[i])return;g={stats:Object.assign({},g0.stats),moves:{},body:{},caps:{stats:C}};
   for(q=0;q<3;q++){var S=[],r=0,l={};for(s in C)if(s!=='morale'&&typeof g.stats[s]==='number'&&C[s]>0){S.push(s);r+=Math.pow(Math.max(0,(C[s]-g.stats[s])/C[s]),.65)}
    if(!S.length||!r)return;S.forEach(function(s){l['stats:'+s]=[g.stats[s],g.stats[s]+MENGE*r/S.length*VOLL/3/S.length,C[s]]});var V=t.verteilen(g,l,B[i]);for(s in V)g.stats[s.slice(6)]=V[s][1]}
   ZEIG.forEach(function(s){o[s]+=(g.stats[s]-g0.stats[s])/L.length})})});
 for(var w in aus)for(var s in aus[w])aus[w][s]=Math.round(aus[w][s]*2)/2;MERK={k:kenn,e:aus};return aus}

// ── Vorträge ──
function po(k,n,e,ehr){return{k:'ma.drill.'+k,n:n,e:e,ehr:ehr}}
function wahl(z){var L=frei(z),E=schaetze(z,L),W=ZEIG.map(function(s){return{k:'ma.st.'+s,n:schnitt(z,L,s),marke:bester(z,L,s),ehr:'w'}}),luecke=function(i){return W[i].marke-W[i].n},b=luecke(2)>=luecke(0),n=L.length;
 return{titel:'ma.drill.titel',kurz:['ma.drill.kurz.'+(b?'block':'strength'),{n:n}],
  tafeln:[{d:{art:'balken',titel:'ma.drill.t1',einheit:'wert',werte:W},satz:['ma.drill.s1',{}],zeig:b?2:0,rufe:[['keeneye','ma.drill.r1']]},
   {d:{art:'vergleich',titel:'ma.drill.t2',einheit:'wert',namen:['ma.drill.w.shields','ma.drill.w.hit'],paare:ZEIG.map(function(s){return{k:'ma.st.'+s,vor:E.shields[s],nach:E.hit[s],ehr:'s'}})},satz:['ma.drill.s2',{}],zeig:b?2:0,rufe:[['greasepalm','ma.drill.r2']]}],
  wege:[{id:'shields',name:'ma.drill.w.shields',tage:TAGE,gewinn:[po('g.shields',E.shields.block,'wert','s')],preis:[po('p.men',n,'men','w'),po('p.gold',0,'gold','w')],verzicht:[po('v.shields',0,'wert','s')]},
   {id:'hit',name:'ma.drill.w.hit',tage:TAGE,gewinn:[po('g.hit',E.hit.strength,'wert','s')],preis:[po('p.men',n,'men','w'),po('p.gold',0,'gold','w')],verzicht:[po('v.hit',0,'wert','s')]},
   {id:'be',name:'ma.drill.w.be',tage:TAGE,gewinn:[po('g.be',0,'wert','w')],preis:[po('p.be',0,'gold','w')],verzicht:[po('v.be',TAGE,'days','w')]}]}}
function bericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:stand(z,Z),w=s.wirkung,h=w[0],ist=rund(h.nach-h.vor,1),soll=Z.gewinn[0].n,T0=[{d:{art:'vergleich',titel:'ma.drill.b1',einheit:'wert',paare:w.map(function(x){return{k:x.k,vor:x.vor,nach:x.nach,ehr:x.ehr}})},satz:['ma.drill.bs1',{}],zeig:0}];
 if(Z.lauf&&Z.lauf.p.length>=3)T0.push({d:{art:'verlauf',titel:'ma.drill.b2',einheit:'wert',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:['ma.drill.bs2',{}],zeig:0});
 return{titel:'ma.drill.titel',kurz:ende?['ma.drill.e.'+Z.weg+(ist>=soll*.8?'':'.arm'),{a:soll,b:ist}]:['ma.drill.halb.'+Z.weg,{n:Math.max(0,Z.tage-Z.n),b:ist}],tafeln:T0,wege:[]}}

// ── Stand: BOOKED nur, was training.js eingetragen hat ──
function stand(z,Z){var W=WEG[Z.weg];if(!W)return{teil:0,schritt:['ma.drill.s.start',{}],spieler:null,faeden:[],wirkung:[]};var d=Z.d&&Z.d.m?Z.d:null,L=d?d.m:frei(z),wir=W.w.map(function(s){var k='ma.st.'+s,v=typeof Z.vor[k]==='number'?Z.vor[k]:schnitt(z,L,s);return{k:k,vor:v,nach:d?rund(v+(d.s[s]||0)/d.n):v,e:'wert',ehr:'b',quelle:'ma.drill.q.drill'}}),g=schnitt(z,L,W.gegen);
 wir.push({k:'ma.st.'+W.gegen,vor:g,nach:g,e:'wert',ehr:'w',quelle:'ma.drill.q.men'});
 var da=L.filter(function(i){return mann(z,i)}),dabei=d?da.filter(function(i){return unser(mann(z,i),d)}).length:da.length,F=[{art:'wert',id:W.w[0],k:'ma.st.'+W.w[0]}],r=Math.max(0,Z.tage-Z.n);
 if(d)da.slice().sort(function(a,b){return(d.g[b]||0)-(d.g[a]||0)||a-b}).slice(0,2).forEach(function(i){F.push({art:'person',id:String(i),k:String(mann(z,i).g.name||'?').split(' ')[0].slice(0,14)})});
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:!Z.n?['ma.drill.s.start',{}]:d&&dabei<d.n?['ma.drill.s.weniger',{a:dabei,b:d.n,n:r}]:r===1?['ma.drill.s.letzt',{}]:['ma.drill.s.mitte',{n:r}],spieler:null,faeden:F,wirkung:wir}}

function start(z,weg,Z){var W=WEG[weg];if(weg==='be')return{ok:1,ohne:1};if(!W||!bereit())return{ok:0,grund:'closed'};var L=KO.binde(z,Z.id,frei(z)),d={w:W.b,ab:slot(z),m:L,n:L.length,s:{},g:{},t:Z.start};
 if(!L.length)return{ok:0,grund:'nobody'};L.forEach(function(i){setze(z,z.gla.per[i],[W.b])});z.gla.zaehler++;Z.d=d;return{ok:1}}
function tag(z,Z){var d=Z.d;if(!d||!d.m||!d.m.some(function(i){return unser(mann(z,i),d)}))return'hinfaellig'}      // alle tot, verkauft oder vom Spieler anders eingeteilt
function ende(z,Z){var d=Z.d,n=0;if(!d||!d.m||!z.gla)return;d.m.forEach(function(i){var p=z.gla.per[i];if(unser(p,d)){setze(z,p,[]);n++}});if(n)z.gla.zaehler++}
function themen(z){var L=[];if(!bereit())return L;KO.offen(z).forEach(function(Z){if(Z.phase==='MA'&&Z.thema==='drill'&&Z.n===HALB)L.push({id:'drill',art:'stand',rang:1,ziel:Z.id,titel:'ma.drill.titel'})});
 if(frei(z).length>=MIN)L.push({id:'drill',art:'wahl',rang:3,titel:'ma.drill.titel'});return L}
function vortrag(z,t){if(t.art==='wahl')return wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}

KO.melde({id:'MA',themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});T();
var P={WEG:WEG,MENGE:MENGE,frei:frei,schaetze:schaetze,unser:unser,zaehle:zaehle};if(NODE)module.exports=P;root.AT3KOMA=P;
})(typeof self!=='undefined'?self:globalThis);
