// WAS DIE DATEI TUT: Die großen Entscheidungen von Quintus: „The Ten-Day Drill“ (AT3 Schritt KO6, KOMITEE_FAHRPLAN.md), „The Season“ (MA8a), „Make Him Famous“ (MA8b), „Hunt the Title“ und „Pick a Sport“ (MA8c), je ein eigener Abschnitt unten. Phase MA, Redner Quintus, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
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

// ══ MA8a: The Season (MANAGER_FAHRPLAN.md, „Große Entscheidungen“ 1) ══
// Der Gesamtplan aus saison.js (AT3SAISON) als große Entscheidung über 30 Tage. Die Wege sind die drei Richtungen protect, home, gold. Hier wird nichts gerechnet und niemand losgeschickt: entwurf liefert die Zahlen, start, morgen und ab führen die Saison.
// Wann: frühestens OWN Tage nach der letzten eigenen Wahl (ohne eine nach ERSTE Tagen), nie neben einem anderen Ziel von Quintus oder einer laufenden Saison. Bleibt die Wahl GEDULD Tage liegen, zieht er sie zurück und fragt nach OWN Tagen wieder:
//  Es gibt keinen Weg „nichts tun“, und eine liegende Wahl hielte sonst jedes andere Thema des Komitees auf. Solange die Saison läuft, schweigt The Ten-Day Drill (derselbe Mann kann nicht zwei Plänen folgen).
// Nur wenn es eine Entscheidung ist: ab KOPFE geprüften Männern, von denen der beste auf Stufe 2 mindestens BESTER Siegchance hat. Darunter ist „Gold now“ gemessen schlechter als die beiden anderen (tools/ma8a-welt.cjs wege).
//  Ein Weg, der gegen einen anderen in Gold, guten Toten und übrigen Toten nirgends besser ist, wird nicht gezeigt.
// Ehrlich: Quintus schweigt, solange der Einsatzplaner gewöhnliche Kämpfe nicht losschicken kann (AT3EINSATZ.KARTE===1 sagt, dass er es kann; kommt mit MA6b). Sonst verspräche er Gold aus Zügen, die nie fahren.
// Männer werden nicht über binde gebunden: AT3TERMINE.frei meldete sie sonst als vergeben, und die Saison fände ihre eigenen Leute nicht. ziel.d = {q: Kennung der Saison}, alles andere steht in z.ma.saison und danach im Buch.
// Wer rechnet weiter: AT3SAISON.morgen einmal je Spieltag, im Takt des Einsatzplaners (Hülle um AT3EINSATZ.schritt, wie KO6 um AT3TRAINING.schritt), nicht in tag: Dort ist nur 1 ms erlaubt, der Entwurf braucht mehrere.
//  Ruft MA14 morgen später selbst aus dem Weltkern, schadet das nicht: ein zweiter Aufruf am selben Tag ändert nichts.
// Kosten: themen ohne Entwurf, der Vortrag drei Entwürfe. Sie teilen sich Turnierchancen, Terminliste und Vorhersagen (teile), das Ergebnis gilt, bis sich etwas ändert. Notausschalter ?ma=0 (oder ?ko=0): Thema weg, die Saison ruht.
var S_TAGE=30,S_HALB=15,OWN=10,ERSTE=12,GEDULD=5,KOPFE=8,BESTER=.85,S_WEGE=['protect','home','gold'],GRUPPE=['super','talent','muell','offen'];
function SA(){return hol('AT3SAISON','saison.js')}
function EI(){var E=hol('AT3EINSATZ','einsatz.js');if(E&&!E.ma8&&typeof E.schritt==='function'){var alt=E.schritt;E.ma8=1;E.schritt=function(z){var r=alt.apply(this,arguments);try{if(z&&z.ko&&sLaeuft(z))sMorgen(z)}catch(x){if(root.console)root.console.warn('MA8a:',x)}return r}}return E}
function sMorgen(z){var S=SA(),s=S&&!S.AUS&&z.ma&&z.ma.saison;if(s&&s.tagM!==heute(z))S.morgen(z)}
function sBereit(){var E=EI();if(!E||E.AUS||E.KARTE!==1)return false;var S=SA();return !!S&&!S.AUS}
function sKenn(Z){return'sz'+Z.id+'t'+Z.start}
function sLaeuft(z){return !!z.ko&&z.ko.ziele.some(function(Z){return Z.phase==='MA'&&Z.thema==='season'})}
// die drei mit den höchsten Grundwerten fragen reicht: alle zu wiegen kostete mit vielen Männern zu viel für themen
function sStark(z){var C=hol('AT3CHANCE','kampfchance.js'),A=hol('AT3ASSESS','assessment.js'),L=[],i,p,s,k;if(!C||C.AUS||!z.gla)return false;
 for(i in z.gla.per){p=mann(z,i);if(!p||(A&&A.bekannt&&!A.bekannt(+i,'kampfwert',z)))continue;s=0;for(k in p.g.stats)if(k!=='morale')s+=+p.g.stats[k]||0;L.push([s,+i,p.g])}
 if(L.length<KOPFE)return false;return L.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).slice(0,3).some(function(e){var c=C.schaetze([e[2]],2);return !c.unbekannt&&c.sieg>=BESTER})}
function sThema(z){var K=z.ko,t=heute(z),w=-1,zurueck=-1,offen=null;if(KO.offen(z).some(function(Z){return Z.phase==='MA'}))return null;
 K.stapel.forEach(function(e){if(e.id==='MA:season')offen=e});if(offen&&t-offen.tag>=GEDULD)return null;
 K.archiv.forEach(function(e){if(e.phase!=='MA'||e.art!=='wahl')return;if(e.wie==='gewaehlt')w=Math.max(w,e.tag);else if(e.thema==='season')zurueck=Math.max(zurueck,e.tag)});K.chronik.forEach(function(e){if(e.phase==='MA')w=Math.max(w,e.start)});
 if(w<0?t<K.seit+ERSTE:t<w+OWN)return null;if(zurueck>=0&&t<zurueck+OWN)return null;
 return sStark(z)&&sBereit()&&!SA().stand(z)?{id:'season',art:'wahl',rang:4,titel:'ma.season.titel'}:null}
var SMERK={k:'',e:null};
function sPlaene(z){var S=SA(),k=[z.wg?z.wg.seed:0,z.tick,z.gla.zaehler,z.ma?JSON.stringify(z.ma).length:0,(z.gla.fa&&z.gla.fa.zug||[]).length],i,p;for(i in z.gla.per){p=z.gla.per[i];k.push(i,p.hp,p.ruht,p.so||'',p.g.dead?1:0)}k=k.join('|');
 if(SMERK.k===k)return SMERK.e;var e={};teile(function(){S_WEGE.forEach(function(w){e[w]=S.entwurf(z,{richtung:w})})});SMERK={k:k,e:e};return e}
// Drei Entwürfe am selben Augenblick fragen dasselbe: Turnierchance, Terminliste, Vorhersage je Mann und Kampfchance nur einmal rechnen. Gilt nur, während f läuft, danach steht alles wieder wie vorher (tests/at3-ma8a.cjs vergleicht mit einzeln gerechneten).
function teile(f){var T=hol('AT3TERMINE','termine.js'),R=hol('AT3KAMPFRAT','kampfrat.js'),H=hol('AT3CHANCE','kampfchance.js'),alt=[],nr=new Map(),n=0;
 function id(g){var i=nr.get(g);if(!i)nr.set(g,i=++n);return i}
 function merke(o,name,key,neu){var a=o&&o[name],M={};if(typeof a!=='function')return;alt.push([o,name,a]);o[name]=function(){var k=key.apply(null,arguments);if(k==null)return neu?neu(a,arguments):a.apply(o,arguments);return k in M?M[k]:(M[k]=a.apply(o,arguments))}}
 function leute(L){return Array.isArray(L)&&L.every(function(g){return g&&g.stats})}
 try{merke(T,'chance',function(z,t,ids,p){return t.id+'|'+ids.join()+'|'+p});merke(T,'liste',function(z,v,a){return v+'|'+a});merke(T,'briefe',function(){return 1});merke(R,'_heimat',function(){return 1});merke(R,'_arenen',function(z){return z.tick});merke(R,'nach',function(g,p){return id(g)+'|'+p});merke(H,'staerke',function(g){return id(g)});
  merke(H,'schaetze',function(L,s){return leute(L)?L.map(id).join()+'|'+s:null});
  merke(R,'chance',function(){return null},function(a,A){return A[2]>0&&leute(A[0])?a.call(R,A[0].map(function(g){return R.nach(g,A[2])}),A[1],0):a.apply(R,A)});return f()}
 finally{alt.forEach(function(e){e[0][e[1]]=e[2]})}}
function sGut(E){return E.tote.super+E.tote.talent}
function sSchlechter(A,B){return A.rechnung<=B.rechnung&&sGut(A)>=sGut(B)&&A.tote.muell>=B.tote.muell}      // B ist nirgends schlechter als A
function sWege(E){var W=S_WEGE.filter(function(w){return E[w].versprochen>0});return W.filter(function(a,i){return !W.some(function(b,j){return a!==b&&sSchlechter(E[a],E[b])&&(!sSchlechter(E[b],E[a])||j<i)})})}
function sRund(x){return x<1000?Math.round(x/50)*50:Math.round(x/100)*100}
function sTage(E,arten){var n=0;E.zeilen.forEach(function(r){r.teile.forEach(function(t){if(arten.indexOf(t.art)>=0)n+=t.bis-t.von+1})});return n}
function sp(k,n,e,ehr){return{k:'ma.season.'+k,n:n,e:e,ehr:ehr}}
function sTote(k,x){x=rund(x,1);return x?sp(k,x,'men','s'):sp(k+'.0',0,'men','s')}
function sWahl(z){var E=sPlaene(z),W=sWege(E);if(W.length<2)W=S_WEGE.filter(function(w){return E[w].versprochen>0}).sort(function(a,b){return E[b].rechnung-E[a].rechnung}).slice(0,2);      // gemessen 1 von 357 Schulen
 if(W.length<2)throw new Error('The Season: kein Plan');var n=E.gold.zeilen.length,G={},zaehl,best=W.reduce(function(a,b){return E[b].rechnung>E[a].rechnung?b:a},W[0]),keller=Math.max.apply(null,W.map(function(w){return sTage(E[w],['train'])}));
 GRUPPE.forEach(function(g){G[g]=0});E.gold.zeilen.forEach(function(r){G[r.gruppe]++});zaehl=GRUPPE.filter(function(g){return g!=='offen'||G.offen});
 function weg(w){var P=E[w],mehr=sRund(E[best].rechnung-P.rechnung),weniger=keller-sTage(P,['train']);
  return{id:w,name:'ma.season.w.'+w,tage:S_TAGE,gewinn:[sp('g.'+w,0,'wert','s'),sp('g.wort',P.versprochen,'gold','s'),sp('g.rechnung',sRund(P.rechnung),'gold','s')],
   preis:[sTote('p.gut',sGut(P)),sTote('p.rest',P.tote.muell),sp('p.zuege',0,'wert','w')],
   verzicht:[w==='gold'?sp('v.gold',Math.round(weniger/n),'days','s'):mehr>0?sp('v.'+w,mehr,'gold','s'):sp('v.'+w+'.0',0,'gold','s'),sp('v.fest',S_TAGE,'days','w')]}}
 return{titel:'ma.season.titel',kurz:['ma.season.kurz',{n:n}],
  tafeln:[{d:{art:'balken',titel:'ma.season.t1',einheit:'men',werte:zaehl.map(function(g){return{k:'ma.season.gr.'+g,n:G[g],ehr:'w'}})},satz:['ma.season.s1',{}],zeig:G.muell?2:1,rufe:[['keeneye','ma.season.r1']]},
   {d:{art:'vergleich',titel:'ma.season.t2',einheit:'days',namen:['ma.season.keller','ma.season.fort'],paare:W.map(function(w){return{k:'ma.season.k.'+w,vor:Math.round(sTage(E[w],['train'])/n),nach:Math.round(sTage(E[w],['road','fight'])/n),ehr:'s'}})},satz:['ma.season.s2',{}],zeig:W.length-1,rufe:[['bliss','ma.season.r2']]},
   {d:{art:'vergleich',titel:'ma.season.t3',einheit:'gold',namen:['ma.season.rechnung','ma.season.wort'],paare:W.map(function(w){return{k:'ma.season.k.'+w,vor:sRund(E[w].rechnung),nach:E[w].versprochen,ehr:'s'}})},satz:['ma.season.s3',{}],zeig:W.indexOf(best),rufe:[['greasepalm','ma.season.r3']]}],
  wege:W.map(weg)}}
// Was von der Saison dieses Ziels da ist: laufend aus stand, vorbei aus dem Buch, sonst null
function sBlatt(z,Z){var S=SA(),q=sKenn(Z),s=S&&S.stand(z),B;if(s&&s.q===q)return s;B=S?S.buch(z).saisons.filter(function(e){return e.q===q}):[];return B[B.length-1]||null}
function sLebende(z){var n=0,i;for(i in z.gla.per)if(mann(z,i))n++;return n}
function sGraeber(b){return b?b.tote.super+b.tote.talent+b.tote.muell:0}
function sStand(z,Z){var b=sBlatt(z,Z),F=[{art:'wert',id:'gold',k:'ma.season.gold'}],E=EI(),r=Math.max(0,Z.tage-Z.n),da={},n=typeof Z.vor['ma.season.leute']==='number'?Z.vor['ma.season.leute']:sLebende(z);
 if(b&&E&&E.liste)E.liste(z).forEach(function(p){if(p.ziel===Z.id)p.ids.forEach(function(w){var i=/^m:(\d+)$/.exec(w),m=i&&mann(z,+i[1]);if(m&&!da[w]&&F.length<4){da[w]=1;F.push({art:'person',id:i[1],k:String(m.g.name||'?').split(' ')[0].slice(0,14)})}})});
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:!Z.n?['ma.season.st.start',{}]:r===1?['ma.season.st.letzt',{}]:['ma.season.st.mitte',{n:r}],spieler:null,faeden:F,
  wirkung:[{k:'ma.season.gold',vor:0,nach:b?b.gezahlt:0,e:'gold',ehr:'w',quelle:'ma.season.q.gold'},{k:'ma.season.leute',vor:n,nach:Math.max(0,n-sGraeber(b)),e:'men',ehr:'w',quelle:'ma.season.q.leute'}]}}
function sBericht(z,Z,ende){var b=sBlatt(z,Z),W=Z.gewinn[1].n,R=Z.gewinn[2].n,st=ende&&Z.stand?Z.stand.wirkung:sStand(z,Z).wirkung,gold=b?b.gezahlt:st[0].nach,T0=[],u=b&&b.urteil;
 T0.push({d:{art:'balken',titel:'ma.season.b1',einheit:'gold',werte:[{k:'ma.season.wort',n:b?b.versprochen:W,ehr:'s'},{k:'ma.season.rechnung',n:b?sRund(b.rechnung):R,ehr:'s'},{k:'ma.season.gezahlt',n:gold,ehr:'w'}]},
  satz:b&&b.geholfen?['ma.season.bs1.hilfe',{n:b.geholfen}]:ende?['ma.season.bs1.ende',{n:SA()?SA().buch(z).blaetter:0}]:['ma.season.bs1',{}],zeig:2});
 if(sGraeber(b))T0.push({d:{art:'balken',titel:'ma.season.b2',einheit:'men',werte:GRUPPE.slice(0,3).map(function(g){return{k:'ma.season.gr.'+g,n:b.tote[g],ehr:'w'}})},satz:['ma.season.bs2',{n:sGraeber(b)}],zeig:b.tote.super?0:b.tote.talent?1:2,rufe:[]});
 if(Z.lauf&&Z.lauf.p.length>=3)T0.push({d:{art:'verlauf',titel:'ma.season.b3',einheit:'gold',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:['ma.season.bs3',{}],zeig:0});
 return{titel:'ma.season.titel',kurz:ende?['ma.season.e.'+(u==='kept'||u==='nearly'||u==='broken'?u:'off'),{a:b?b.versprochen:W,b:gold}]:['ma.season.halb',{a:b?b.versprochen:W,b:gold,n:Math.max(0,Z.tage-Z.n)}],tafeln:T0,wege:[]}}
function sStart(z,weg,Z){if(S_WEGE.indexOf(weg)<0||!sBereit())return{ok:0,grund:'closed'};var S=SA(),r;if(S.stand(z))return{ok:0,grund:'season'};
 r=S.start(z,{q:sKenn(Z),entwurf:{richtung:weg},ziel:Z.id});if(!r.ok)return{ok:0,grund:/^plan\.leer/.test(String(r.grund))?'noplan':'closed'};Z.d={q:sKenn(Z)};return{ok:1}}
function sTag(z,Z){var S=SA(),q=sKenn(Z),s,b;EI();if(!S||S.AUS)throw new Error('Saison fehlt');s=S.stand(z);
 if(s&&s.q===q){if(!Object.keys(z.gla.per).some(function(i){return mann(z,i)}))return'hinfaellig';if(s.tag<=s.bis)return;S.morgen(z);s=S.stand(z);if(s&&s.q===q)return}      // der Tag nach dem letzten: Urteil ins Buch, das rechnet keinen Entwurf mehr
 b=sBlatt(z,Z);return b&&b.urteil!=='off'?'fertig':'hinfaellig'}      // vorbei: Urteil steht im Buch. Vom Spieler anderswo abgebrochen oder verschwunden: hinfällig
function sEnde(z,Z,wie){var S=SA(),s;if(wie==='fertig'||!S)return;s=S.stand(z);if(s&&s.q===sKenn(Z))S.ab(z,s.q)}      // Take it down: CALLED OFF im Buch, wer noch nicht abgereist ist, ist frei

// ══ MA8b: Make Him Famous (MANAGER_FAHRPLAN.md, „Große Entscheidungen“ 2) ══
// Ein Mann wird 20 Tage lang zum Star: Er übt auf Befehl, und Quintus meldet ihn zu jedem Turnier an, das zu ihm passt (Aussicht auf den Turniersieg am Abreisetag mindestens PASST). Losgeschickt wird nur über AT3EINSATZ, gekämpft nur im vorhandenen Turnier.
// Wege: „m<pid>“ der fertige Mann (meistes erwartetes Preisgeld), „m<pid>“ der Lehrling (lernt am meisten, hat aber schon ein passendes Turnier vor sich), „none“ (kein Liebling, das Thema ruht 30 Tage).
//  Gibt es keinen Lehrling, der wenigstens MEHR stärker wächst als der Fertige, ist es keine Entscheidung, und Quintus fragt nicht. Die Kennung trägt den Mann: Angenommen wird nie ein anderer als der gezeigte.
// Wann: erst nach der ersten Antwort an Quintus (The Ten-Day Drill bleibt sein erstes Thema), OWN Tage nach der letzten eigenen Wahl, dasselbe nach WIEDER Tagen, nie neben einem anderen seiner Ziele. Ist The Season fällig, tritt der Star zurück.
// Ehrlich: Der Kalender rechnet Wunden aus früheren Runden nicht ein und verspricht einem Mann zu viel (auf der Leiter gesagt 79 %, gewonnen 39 %). Hier zählt darum die an ganzen Turnieren gemessene Aussicht (WUND): für die Auswahl, das Preisgeld und die Todesgefahr.
// Üben: Bereich strength, Fernkämpfer range. Gemessen (tools/ma8b-welt.cjs ueben): Bei gleicher Lernmenge gewinnt, wer Gewichte hebt, etwas öfter; die Siegchance des Spiels kennt den Unterschied nicht, die Zahlen im Vortrag rechnen ihn darum nicht ein.
//  Hat der Spieler ihm selbst etwas befohlen, bleibt das stehen und das Ziel wartet (Stand.spieler), bis er wieder auf Auto ist.
// Verzicht: Solange das Ziel läuft, lehnen Raubzug (rzLos) und Nachtarbeit (naLos) ihn ab wie jeden Beschäftigten (Hülle um AT3RAUBZUG.befehl und AT3NACHTZUG.befehl). Schickt der Spieler ihn selbst in eine Arena, tritt Quintus von diesem Turnier zurück (einsatz.js).
//  Termine: Sein Plan liegt, sobald ein passendes Turnier in Sicht ist. Pläne kommen der Reihe nach dran, und es läuft nur ein Turnier zugleich: Später Geplante bekommen, was übrig bleibt.
// Tod, Verkauf: hinfaellig, an der Wand „failed upwards“. Ist sein letzter Zug noch nicht gebucht, wartet das Ziel darauf, damit die Siege stimmen.
// ziel.d = {m: pid, b: Bereich, t: letzter Suchtag, z: {k, ort, tag} nächster Auftritt oder null}. Die Tagesarbeit (Suche, Anmelden) läuft einmal je Spieltag in der Hülle um AT3KOMITEE.schritt und schreibt dabei wie KO6 ihr eigenes d; in tag und themen wäre sie zu teuer.
var F_TAGE=20,F_HALB=10,WIEDER=30,PASST=.3,MEHR=.2,F_KOPF=12,M31=2147483647;
// gemessen 28.12.2026 (tools/ma8b-welt.cjs eichung, 1.195 ganze Turniere): [vom Kalender gesagte Siegchance, wirklich gewonnen, gestorben, Anteil am ganzen Preis]. leiter = Stay on the Sand (fünf Runden ohne Pflege), baum = die übrigen Gladiatorenturniere
var WUND={leiter:[[0,0,.35,.1],[.21,.04,.23,.18],[.38,.06,.21,.2],[.52,.13,.21,.27],[.69,.17,.2,.32],[.79,.39,.17,.52],[.89,.77,.08,.85],[.96,.92,.02,.94],[1,1,0,1]],
 baum:[[0,0,.3,.1],[.2,.04,.26,.16],[.37,.08,.25,.27],[.53,.22,.24,.45],[.67,.53,.14,.67],[.81,.7,.09,.8],[.88,.81,.08,.88],[.96,.96,.01,.98],[1,1,0,1]]};
function wund(t,c){if(/challenge$/.test(t.name))return{sieg:c.sieg,tod:c.tod||0,gold:c.sieg};var W=/sand$/.test(t.name)?WUND.leiter:WUND.baum,s=c.sieg;for(var i=1;i<W.length-1&&s>W[i][0];i++);var a=W[i-1],b=W[i],f=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));return{sieg:a[1]+(b[1]-a[1])*f,tod:a[2]+(b[2]-a[2])*f,gold:a[3]+(b[3]-a[3])*f}}
function EZ(){var E=hol('AT3EINSATZ','einsatz.js');return E&&!E.AUS?E:null}
function TE(){var X=hol('AT3TERMINE','termine.js');if(!X||X.AUS)return null;if(!X.ma8b&&typeof X.ueben==='function'){var alt=X.ueben;X.ma8b=1;
  X.ueben=function(z,t,w){var u=alt.apply(X,arguments),Z=u&&gVon(z,+String(w).slice(2));if(Z)u.bereiche=[Z.d.b];return u}}return X}      // der Einsatzplaner übt mit dem Star, was der Star ohnehin übt
function fOffen(z){return z&&z.ko?z.ko.ziele.filter(function(Z){return Z.phase==='MA'&&Z.thema==='star'&&Z.d}):[]}
function fVon(z,pid){return fOffen(z).filter(function(Z){return Z.d.m===pid})[0]||null}
function gVon(z,pid){return fVon(z,pid)||hVon(z,pid)}      // der Star oder ein Mann auf der Titeljagd (MA8c)
function fPid(weg){var m=/^m(\d+)$/.exec(String(weg));return m?+m[1]:0}
function fSperre(name,pfad,art){var X=hol(name,pfad);if(!X||X.ma8b||typeof X.befehl!=='function')return;var alt=X.befehl;X.ma8b=1;X.befehl=function(z,a,w){if(a===art&&w&&Array.isArray(w.ids)&&w.ids.some(function(i){return gVon(z,i)}))
  w=Object.assign({},w,{ids:w.ids.map(function(i){return gVon(z,i)?M31:i})});return alt.call(X,z,a,w)}}      // niemand heißt M31: die Antwort ist die vorhandene für Beschäftigte („nobody“)
function fName(z,pid,neben){var n=String(mann(z,pid).g.name||'?'),k=n.split(' ')[0].slice(0,14),a=neben&&mann(z,neben);return a&&String(a.g.name||'?').split(' ')[0].slice(0,14)===k?n.slice(0,24):k}
function fBereich(g){return g.role==='Fernkämpfer'&&!K().ZU.range?'range':'strength'}
function fWert(b){return b==='range'?'precision':'strength'}
// Die Stufe eines Turniers richtet sich nach dem besten Mann der Schule am Tag der Ansage. Steigt der bis dahin auf, steigt das Turnier mit: Das wird hier vorhergesagt, sonst säße der Lehrling vor Turnieren, die längst zu schwer sind
function fSteigt(z,L){var A=hol('AT3ARENATURNIER','arenaturnier.js'),S=hol('AT3ARENASTUFE','arenastufe.js'),R=hol('AT3KAMPFRAT','kampfrat.js'),d=heute(z),best=null,b=-1,C=hol('AT3CHANCE','kampfchance.js'),i,p,s;if(!A||!A.schildStufe||!S||!R||!C)return L;
 for(i in z.gla.per){p=mann(z,i);if(p&&(s=C.staerke(p.g))>b){b=s;best=p.g}}if(!best)return L;var N={},heuteS=A.schildStufe(best);
 return L.map(function(t){if(t.art!=='gladiator'||t.fest||!/^TR:\d+$/.test(t.id)||t.ansage<=d)return t;var n=Math.min(F_TAGE,t.ansage-d),st=N[n]||(N[n]=A.schildStufe(R.nach(best,n)));if(st<=heuteS||t.stufe>=st)return t;
  return Object.assign({},t,{stufe:st,preis:Math.round(t.preis*S.STUFEN[st].preis/S.STUFEN[t.stufe].preis)})})}
// Passende Gladiatorenturniere für einen Mann bis zum Tag bis (Bogenschießen und Tiere nie: dafür ist WUND nicht gemessen): [{t, c: Aussicht am Abreisetag nach dem Üben}]
function fAussicht(z,t,pid){var c=TE().chance(z,t,['m:'+pid],Math.max(0,Math.max(t.ansage,t.los-1)-heute(z)));return c.unbekannt||c.skulls===5?null:wund(t,c)}
function fTermine(z,L,pid,bis){var d=heute(z);return L.filter(function(t){return t.art==='gladiator'&&!t.einlass&&d<=t.los&&t.tag+t.tage-1<=bis}).map(function(t){return{t:t,c:fAussicht(z,t,pid)}}).filter(function(e){return e.c&&e.c.sieg>=PASST})}
var FM={k:'',e:null,gut:null,wann:''};
function fKand(z){var k=[z.wg?z.wg.seed:0,z.tick,z.gla?z.gla.zaehler:0,z.ko.n].concat(z.gla?Object.keys(z.gla.per).map(function(i){var p=z.gla.per[i];return i+'.'+p.gv+'.'+p.hp+'.'+(p.g?p.g.name:'')}):[]).join('|');if(FM.k===k)return FM.e;var X=TE(),C=hol('AT3CHANCE','kampfchance.js'),A=hol('AT3ASSESS','assessment.js'),R=hol('AT3KAMPFRAT','kampfrat.js'),e=null,d=heute(z);
 if(X&&C&&!C.AUS&&R&&EZ()&&z.gla){var M=frei(z).filter(function(i){return !z.gla.per[i].ruht&&(!A||!A.bekannt||A.bekannt(i,'kampfwert',z))}).map(function(i){return{i:i,g:mann(z,i).g,s:C.staerke(mann(z,i).g)}}).sort(function(a,b){return b.s-a.s||a.i-b.i}).slice(0,F_KOPF),
   T0=M.length>=MIN?fSteigt(z,X.liste(z,d,F_TAGE+1)):[],P=!T0.length?[]:M.map(function(m){m.T=fTermine(z,T0,m.i,d+F_TAGE);m.gold=0;m.tod=1;m.T.forEach(function(e){m.gold+=e.c.gold*e.t.preis;m.tod*=1-e.c.tod});m.tod=1-m.tod;m.nach=R.nach(m.g,F_TAGE);m.mehr=C.staerke(m.nach)-m.s;return m}).filter(function(m){return m.T.length}),
   a=P.slice().sort(function(x,y){return y.gold-x.gold||x.i-y.i})[0],b=a&&P.filter(function(m){return m!==a&&m.mehr>=a.mehr+MEHR&&m.gold<a.gold}).sort(function(x,y){return y.mehr-x.mehr||x.i-y.i})[0];
  if(b){var st=Math.min.apply(null,a.T.concat(b.T).map(function(e){return e.t.stufe}));e=[a,b].map(function(m,j){var h=C.schaetze([m.g],st),n=C.schaetze([m.nach],st);return{pid:m.i,voll:m.g.name,name:fName(z,m.i,(j?a:b).i),T:m.T,gold:m.gold,tod:m.tod,heute:h.sieg,nach:n.sieg,stufe:st}})}}
 var wann=(z.wg?z.wg.seed:0)+'|'+d;if(e)FM.gut=e,FM.wann=wann;else if(FM.wann===wann&&FM.gut&&FM.gut.every(function(m){var p=mann(z,m.pid);return p&&!p.ruht&&!KO.gebunden(z,m.pid)&&p.g.name===m.voll}))e=FM.gut;      // der Kalender lässt eine langsame Frage für den Tag ruhen: dann gilt, was am Morgen stand
 FM.k=k;FM.e=e;return e}
function fThema(z,saison){var Ko=z.ko,t=heute(z),w=-1,f=-1;if(saison||KO.offen(z).some(function(Z){return Z.phase==='MA'})||z.ma&&z.ma.saison)return null;
 Ko.archiv.forEach(function(e){if(e.phase==='MA'&&e.art==='wahl'&&e.wie==='gewaehlt'){w=Math.max(w,e.tag);if(e.thema==='star')f=Math.max(f,e.tag)}});Ko.chronik.forEach(function(e){if(e.phase==='MA'){w=Math.max(w,e.start);if(e.thema==='star')f=Math.max(f,e.start)}});
 return w<0||t<w+OWN||f>=0&&t<f+WIEDER||!bereit()||!fKand(z)?null:{id:'star',art:'wahl',rang:4,titel:'ma.star.titel'}}
function fp(k,n,e,ehr){return{k:'ma.star.'+k,n:n,e:e,ehr:ehr}}
function pz(x){return Math.round(100*x)}
function fZelle(z,k){var A=z.wg&&z.wg.ans;return A&&A.orte?A.orte[k]&0xffffff:null}
function fWahl(z){var E=fKand(z);if(!E)throw new Error('Make Him Famous: keine zwei Kandidaten');var A=E[0],B=E[1],O=[],da={};
 A.T.concat(B.T).map(function(e){return e.t}).sort(function(a,b){return a.tag-b.tag}).forEach(function(t){var c=fZelle(z,t.k);if(!da[t.id]&&c!=null&&O.length<8){da[t.id]=1;if(!O.some(function(o){return o.k===c}))O.push({k:c,name:t.ort||'?'})}});
 function weg(m,j){var n=m.T.length;return{id:'m'+m.pid,name:m.name,tage:F_TAGE,gewinn:[fp(j?'g.jung':'g.alt',0,'wert','s'),fp(n===1?'g.start.1':'g.start',n,'wert','s'),fp('g.gold',sRund(m.gold),'gold','s'),fp('g.nach',pz(m.nach),'pct','s')],
   preis:[fp('p.mann',1,'men','w'),fp('p.tod',Math.max(1,pz(m.tod)),'pct','s'),fp('p.ende',0,'wert','w')],verzicht:[fp('v.raub',F_TAGE,'days','w'),fp('v.andere',0,'wert','w')]}}
 var T0=[{d:{art:'vergleich',titel:'ma.star.t1',einheit:'pct',namen:['ma.star.heute','ma.star.nachher'],paare:E.map(function(m){return{k:m.name,vor:pz(m.heute),nach:pz(m.nach),ehr:'s'}})},satz:['ma.star.s1',{a:A.name,b:B.name,n:A.stufe}],zeig:1,rufe:[['keeneye','ma.star.r1']]},
  {d:{art:'balken',titel:'ma.star.t2',einheit:'pct',werte:E.map(function(m){return{k:m.name,n:Math.max(1,pz(m.tod)),ehr:'s'}})},satz:['ma.star.s2',{}],zeig:1,rufe:[['bliss','ma.star.r2']]}];
 if(O.length)T0.push({d:{art:'karte',titel:'ma.star.t3',orte:O,wege:O.slice(1).map(function(o,i){return[i,i+1]})},satz:['ma.star.s3',{}],rufe:[['greasepalm','ma.star.r3']]});
 return{titel:'ma.star.titel',kurz:['ma.star.kurz',{a:A.name,b:B.name}],tafeln:T0,wege:[weg(A,0),weg(B,1),
  {id:'none',name:'ma.star.w.none',tage:WIEDER,gewinn:[fp('g.none',0,'wert','w')],preis:[fp('p.none',0,'gold','w')],verzicht:[fp('v.none',WIEDER,'days','w')]}]}}
function fEigen(p,d){var b=p&&p.tb?Array.isArray(p.tb)?p.tb:p.tb.b||[]:[];return b.length>0&&b.join()!==d.b}      // der Spieler hat ihm selbst etwas anderes befohlen
function fPlaene(z,Z){var E=EZ();return E?E.liste(z).filter(function(p){return p.ziel===Z.id}):[]}
function fUebe(z,d){var p=mann(z,d.m);if(p&&!fEigen(p,d)&&!(p.tb&&(p.tb.b||p.tb).length)){setze(z,p,[d.b]);z.gla.zaehler++}}
// Einmal je Spieltag: üben lassen und das nächste passende Turnier belegen
function fMorgen(z,Z){var d=Z.d,t=heute(z),E=EZ(),X=TE(),p=mann(z,d.m),P,neu=null,i;d.t=t;if(!E||!X||!p||fEigen(p,d))return;fUebe(z,d);P=fPlaene(z,Z);
 // Passt das belegte Turnier nicht mehr (Stufe gestiegen, Mann verletzt), sagt er ab und sucht weiter
 P=P.filter(function(e){var x,c;if(e.zu!=='vor')return true;x=X.termin(z,e.termin);c=x&&fAussicht(z,x,d.m);if(c&&c.sieg>=PASST)return true;return !E.ab(z,e.q).ok});
 if(P.length)return;d.z=null;var bis=t+Z.tage-Z.n,L=fTermine(z,fSteigt(z,X.liste(z,t,Math.min(30,bis-t+1))).concat(X.briefe(z)),d.m,bis).sort(function(a,b){return a.t.tag-b.t.tag});
 for(i=0;i<L.length&&!neu;i++){var e=L[i].t;if(e.min===1&&E.start(z,{q:'st'+Z.id+'x'+Z.start+'.'+t+'.'+e.id,termin:e.id,ids:['m:'+d.m],ersatz:[],ziel:Z.id}).ok)neu=e}
 if(neu)d.z={k:neu.k,ort:String(neu.ort||'').slice(0,40),tag:neu.tag};z.ko.n++}
function fSperren(){fSperre('AT3RAUBZUG','raubzug.js','rzLos');fSperre('AT3NACHTZUG','nachtzug.js','naLos')}
function fTakt(z){var L=fOffen(z);if(!L.length)return;TE();fSperren();L.forEach(function(Z){if(Z.d.t!==heute(z))fMorgen(z,Z)})}
(function(){var alt=KO.schritt;KO.schritt=function(z){var neuerTag=z&&z.ko&&z.ko.d!==heute(z),r;if(neuerTag)try{if(!fOffen(z).length)fThema(z,null)}catch(x){}      // die Kandidaten einmal am Morgen rechnen, themen findet sie fertig
  r=alt.apply(KO,arguments);try{fTakt(z)}catch(x){if(root.console)root.console.warn('MA8b:',x)}return r}})();
function fAkte(z,Z){var E=hol('AT3EINSATZ','einsatz.js');return E&&E.akte?E.akte(z,Z.id):{siege:0,gold:0,kaempfe:0,n:0,gew:0}}
function fStand(z,Z){var pid=Z.d?Z.d.m:fPid(Z.weg),p=mann(z,pid),d=Z.d||{m:pid,b:p?fBereich(p.g):'strength',z:null},a=Z.d?fAkte(z,Z):{siege:0,gold:0},w=fWert(d.b),k='ma.st.'+w,v=p&&typeof p.g.stats[w]==='number'?rund(p.g.stats[w],1):Z.letzt?Z.letzt.wirkung[2].nach:Z.vor[k]||0,r=Math.max(0,Z.tage-Z.n),F=[{art:'wert',id:'wins',k:'ma.star.siege'}],s,q,eig=p&&Z.d&&fEigen(p,d);
 F.push({art:'person',id:String(pid),k:Z.name});if(d.z&&d.z.ort)F.push({art:'stadt',id:String(d.z.k),k:d.z.ort});
 q=Z.d&&fPlaene(z,Z).some(function(e){return e.zu==='weg'});s=!Z.d||p&&Z.d.t<0?['ma.star.st.start',{}]:!p?['ma.star.st.tot',{}]:q?['ma.star.st.fort',{a:Z.name,ort:d.z&&d.z.ort||'?'}]:d.z?['ma.star.st.plan',{ort:d.z.ort||'?',n:d.z.tag}]:['ma.star.st.leer',{n:r}];
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:s,spieler:eig?{k:'ma.star.eigen',wohin:'men:'+pid}:null,faeden:F,
  wirkung:[{k:'ma.star.siege',vor:0,nach:a.siege,e:'wert',ehr:'w',quelle:'ma.star.q.akte'},{k:'ma.star.gold',vor:0,nach:a.gold,e:'gold',ehr:'w',quelle:'ma.star.q.akte'},{k:k,vor:v,nach:v,e:'wert',ehr:'w',quelle:'ma.star.q.wert'}]}}
function fBericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:fStand(z,Z),W=s.wirkung,a=fAkte(z,Z),soll=Z.gewinn[2].n,T0=[{d:{art:'balken',titel:'ma.star.b1',einheit:'gold',werte:[{k:'ma.star.gesagt',n:soll,ehr:'s'},{k:'ma.star.gezahlt',n:W[1].nach,ehr:'w'}]},satz:['ma.star.bs1',{}],zeig:1},
  {d:{art:'vergleich',titel:'ma.star.b2',einheit:'wert',paare:[{k:W[2].k,vor:W[2].vor,nach:W[2].nach,ehr:'w'}]},satz:['ma.star.bs2',{a:Z.name}],zeig:0}];
 if(Z.lauf&&Z.lauf.p.length>=3&&W[0].nach)T0.push({d:{art:'verlauf',titel:'ma.star.b3',einheit:'wert',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:['ma.star.bs3',{}],zeig:0});
 return{titel:'ma.star.titel',kurz:[ende?a.gew?'ma.star.e.titel':W[0].nach?'ma.star.e.siege':'ma.star.e.nichts':W[0].nach?'ma.star.halb':'ma.star.halb.0',{a:Z.name,b:W[0].nach,n:Math.max(0,Z.tage-Z.n)}],tafeln:T0,wege:[]}}
function fStart(z,weg,Z){if(weg==='none')return{ok:1,ohne:1};var pid=fPid(weg),p=mann(z,pid);if(!p)return{ok:0,grund:'nobody'};if(!bereit()||!EZ()||!TE())return{ok:0,grund:'closed'};if(z.ma&&z.ma.saison)return{ok:0,grund:'season'};
 if(!KO.binde(z,Z.id,[pid]).length)return{ok:0,grund:'nobody'};Z.d={m:pid,b:fBereich(p.g),t:-1,z:null};fUebe(z,Z.d);return{ok:1}}      // das erste Turnier belegt fTakt beim nächsten Schlag
function fTag(z,Z){if(!Z.d)return'hinfaellig';if(mann(z,Z.d.m))return;return Z.n+1<Z.tage&&fPlaene(z,Z).some(function(e){return e.zu==='weg'})?undefined:'hinfaellig'}
function fEnde(z,Z){var d=Z.d,E=EZ(),p;if(!d)return;if(E)fPlaene(z,Z).forEach(function(e){if(e.zu==='vor')E.ab(z,e.q)});p=mann(z,d.m);if(p&&p.tb&&(p.tb.b||p.tb).length&&!fEigen(p,d)){setze(z,p,[]);z.gla.zaehler++}}      // wer schon unterwegs ist, kommt normal heim
function fHalb(z){return fOffen(z).filter(function(Z){return Z.n===F_HALB&&mann(z,Z.d.m)}).map(function(Z){return{id:'star',art:'stand',rang:1,ziel:Z.id,titel:'ma.star.titel'}})}

// ══ MA8c: Hunt the Title (MANAGER_FAHRPLAN.md, „Große Entscheidungen“ 4) ══
// Ziel ist The Emperor's Leftovers. Eine Einladung hat die Schule nur, wenn sie seit dem letzten großen Turnier ein anderes gewonnen hat (arenaturnier.js geladen). Darum erst ein kleines, dann das große. Losgeschickt wird nur über AT3EINSATZ.
// Wege: „one-<pid>“ ein Mann, „two-<pid>-<pid>“ zwei, „no“ (dieses Jahr nicht, ruht 30 Tage). Die Kennung trägt die Männer: Angenommen wird nie ein anderer als der gezeigte. „two“ steht nur da, wenn es mindestens H_PAAR mehr Aussicht oder H_MEHR mal so viel Gold bringt.
// Aussicht = Einladung mal Turniersieg, gerechnet mit der an ganzen Turnieren gemessenen Tafel WUND.gross (tools/ma8c-welt.cjs jagd): Der Kalender rechnet Wunden nicht ein und verspricht hier noch viel mehr als bei den kleinen.
//  Unter H_MIN legt Quintus die Wahl nicht vor. Dann sagt er einmal je WIEDER Tage in einem Bericht ohne Ziel, was fehlt.
// Wann: wie Make Him Famous (erst nach der ersten Antwort, OWN Tage nach seiner letzten Wahl, dasselbe nach WIEDER, nie neben einem anderen seiner Ziele) und nur, solange die Reise ganz in 30 Tage passt. Rang 5, vor The Season und dem Star:
//  Der Tag des großen Turniers steht fest, die anderen können zehn Tage warten. An beiden ist nichts geändert.
// Dauer: bis zum Tag nach der Heimkehr vom großen Turnier. Kommt keine Einladung oder ist alles vorbei, endet das Ziel früher. Alle tot = hinfaellig („failed upwards“), erst wenn der letzte Zug gebucht ist.
// Verzicht: Die Männer sind gebunden (Raub, Nacht, Tageskämpfe und jedes andere Turnier lehnen sie ab). Nach der Einladung gehen sie zu keinem kleinen Turnier mehr, sie üben.
// ziel.d = {m:[pid], b:[Bereich], t: letzter Suchtag, g: Kennung und los: letzter Losschicktag des großen Turniers, inv: Tag der Einladung (0 keine), q: Plan des großen, e:[Turniersieg, Gold, Siege] des großen, z:{k, ort, tag} nächster Auftritt, aus: 1 = kein kleines mehr erreichbar, r: Füllung (fest)}
var H_MIN=.05,H_PAAR=.02,H_MEHR=1.1,H_KOPF=5,H_VOLL=30;
// gemessen 29.12.2026 (tools/ma8c-welt.cjs jagd, Mittel aus zwei Läufen: die Besten von 360 Schulen nach gezieltem Üben, zuletzt 1.410 ganze Turniere allein, 690 zu zweit): [vom Kalender am Tag der Wahl gesagt, gewonnen, gestorben (je Mann), Anteil am ganzen Preis]
// paar: gesagt = Mittel der beiden. Bei sehr guten Männern bringt der zweite keine Aussicht mehr (sie treffen aufeinander und teilen sich die eine Pflege), aber mehr Gold. Über .87 nicht gemessen, darum flach
WUND.gross=[[0,0,.32,.1],[.26,0,.3,.17],[.37,.02,.3,.22],[.54,.09,.24,.28],[.64,.25,.21,.45],[.73,.43,.15,.62],[.84,.54,.15,.68],[.87,.56,.15,.69],[1,.56,.15,.69]];
WUND.paar=[[0,0,.35,.2],[.26,.01,.34,.3],[.36,.09,.28,.43],[.54,.15,.33,.52],[.65,.3,.28,.66],[.72,.39,.25,.77],[.86,.55,.25,.88],[1,.55,.25,.88]];
function eich(W,s){for(var i=1;i<W.length-1&&s>W[i][0];i++);var a=W[i-1],b=W[i],f=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));return{sieg:a[1]+(b[1]-a[1])*f,tod:a[2]+(b[2]-a[2])*f,gold:a[3]+(b[3]-a[3])*f}}
function istGross(t){return/leftovers$/.test(t.name)}
function heimT(t){return t.tag+t.tage-1+Math.ceil(t.weg/TAG)}
function abT(t){return Math.max(t.ansage,t.los-1)}
function hOffen(z){return z&&z.ko?z.ko.ziele.filter(function(Z){return Z.phase==='MA'&&Z.thema==='title'&&Z.d}):[]}
function hVon(z,pid){var r=null;hOffen(z).forEach(function(Z){var i=Z.d.m.indexOf(pid);if(i>=0)r={d:{b:Z.d.b[i]}}});return r}
function hPids(weg){var m=/^(?:one-(\d+)|two-(\d+)-(\d+))$/.exec(String(weg));return !m?[]:m[1]?[+m[1]]:[+m[2],+m[3]]}
function hGeladen(z,tag){var A=hol('AT3ARENATURNIER','arenaturnier.js');return !!(z.tr&&A&&A.geladen&&A.geladen(z.tr,tag))}
// Kleine Turniere, die eine Einladung bringen und nach denen die Männer rechtzeitig wieder daheim sind. Three Coffins nie: dort kämpfen drei
function hKleine(L,B,d){return L.filter(function(t){return t.art==='gladiator'&&/^TR:\d+$/.test(t.id)&&!istGross(t)&&!/coffins$/.test(t.name)&&!t.einlass&&d<=t.los&&heimT(t)<B.los})}
// Einmal am Tag gerechnet (kenn = Tag und Männer): die übrigen Fragen des Tags finden es fertig
function hKenn(z){return[z.wg?z.wg.seed:0,heute(z),z.tr?z.tr.ein:-1].concat(z.gla?Object.keys(z.gla.per).map(function(i){var p=z.gla.per[i];return i+'.'+(p.g?p.g.name+(p.g.dead?'x':''):'')+'.'+(p.ruht|0)+'.'+(p.gv|0)+'.'+(KO.gebunden(z,i)||'')+(p.tb&&(p.tb.b||p.tb).length?'t':'')}):[]).join('|')}
var HM={k:'',e:null},PM={k:'',e:null};
function hLeute(z,n){var C=hol('AT3CHANCE','kampfchance.js'),A=hol('AT3ASSESS','assessment.js');return frei(z).filter(function(i){return !z.gla.per[i].ruht&&(!A||!A.bekannt||A.bekannt(i,'kampfwert',z))}).map(function(i){return{i:i,g:mann(z,i).g,s:C.staerke(mann(z,i).g)}}).sort(function(a,b){return b.s-a.s||a.i-b.i}).slice(0,n)}
function hLage(z){var k=hKenn(z);if(HM.k===k)return HM.e;var e=hRechne(z);HM={k:k,e:e};return e}
function hRechne(z){var X=TE(),C=hol('AT3CHANCE','kampfchance.js'),d=heute(z),L,B,S,M,ge,tage,ein=null,zwei=null;if(!X||!C||C.AUS||!EZ()||!z.gla)return null;L=X.liste(z,d,30);B=L.filter(istGross)[0];if(!B||B.einlass&&B.einlass!=='tr.einlass.einladung')return null;
 ge=!B.einlass;tage=heimT(B)-d+2;if(tage>H_VOLL||tage<5||d>=abT(B))return null;S=ge?[]:fSteigt(z,hKleine(L,B,d));if(!ge&&!S.length)return null;M=hLeute(z,H_KOPF);if(!M.length)return null;
 M.forEach(function(m){var c=X.chance(z,B,['m:'+m.i],Math.max(0,abT(B)-d-(ge?0:3)));m.sagt=c.unbekannt?0:c.sieg;m.c=c.unbekannt||c.skulls===5?null:eich(WUND.gross,c.sieg);m.K=S.map(function(t){return{t:t,c:fAussicht(z,t,m.i)}}).filter(function(e){return e.c&&e.c.sieg>=PASST})});
 function weg(P){var w={m:P,inv:ge?1:0,gold:0,fort:0,T:[]},rest=ge?0:1,lebt=P.map(function(){return 1}),x=0,g=0;
  S.forEach(function(t){var W=P.map(function(m){return m.K.filter(function(e){return e.t===t})[0]}),wer=hWer(W.map(function(e){return e&&e.c}),t),s=1,pre=rest;if(!wer.length)return;w.T.push(t);wer.forEach(function(j){s*=1-W[j].c.sieg;w.gold+=pre*W[j].c.gold*t.preis;lebt[j]*=1-pre*W[j].c.tod});w.inv+=pre*(1-s);rest*=s;w.fort+=pre*(heimT(t)-abT(t)+1)});
  var Q=P[0].c,q=P.length>1&&P[1].c?eich(WUND.paar,(P[0].sagt+P[1].sagt)/2):null;if(Q){x=q?Math.max(q.sieg,Q.sieg):Q.sieg;g=q?Math.max(q.gold,Q.gold):Q.gold}w.sieg=w.inv*x;w.gold+=w.inv*g*B.preis;w.tod=0;P.forEach(function(m,j){w.tod+=(1-lebt[j]*(1-w.inv*(q?q.tod:m.c?m.c.tod:0)))/P.length});w.fort+=w.inv*(heimT(B)-abT(B)+1);return w}
 M.forEach(function(m){var w=weg([m]);if(!ein||w.sieg>ein.sieg)ein=w});M.forEach(function(m){if(m===ein.m[0]||!m.c)return;var w=weg([ein.m[0],m]);if(!zwei||w.sieg>zwei.sieg||w.sieg===zwei.sieg&&w.gold>zwei.gold)zwei=w});if(zwei&&zwei.sieg<ein.sieg+H_PAAR&&zwei.gold<ein.gold*H_MEHR)zwei=null;
 return{B:B,ge:ge,tage:tage,ein:ein,zwei:zwei,best:M.slice().sort(function(a,b){return b.sagt-a.sagt||a.i-b.i})[0],zeig:ein.sieg>=H_MIN}}
// Wer geht zu diesem kleinen Turnier? Alle, die passen, höchstens so viele, wie es nimmt; die besseren zuerst. C = Aussicht je Mann oder null
function hWer(C,t){return C.map(function(c,j){return c&&c.sieg>=PASST?j:-1}).filter(function(j){return j>=0}).sort(function(a,b){return C[b].sieg-C[a].sieg||a-b}).slice(0,t.max)}
// Darf Quintus heute überhaupt fragen? Gilt für alle seine Themen aus MA8c; f = letzter Tag dieses Themas
function hTakt(z,thema){var Ko=z.ko,t=heute(z),w=-1,f=-1;if(Ko.ziele.some(function(Z){return Z.phase==='MA'})||z.ma&&z.ma.saison)return false;
 Ko.archiv.forEach(function(e){if(e.phase==='MA'&&e.art==='wahl'&&e.wie==='gewaehlt'){w=Math.max(w,e.tag);if(e.thema===thema)f=Math.max(f,e.tag)}});Ko.chronik.forEach(function(e){if(e.phase==='MA'){w=Math.max(w,e.start);if(e.thema===thema)f=Math.max(f,thema==='sport'?e.ende:e.start)}});return w>=0&&t>=w+OWN&&!(f>=0&&t<f+WIEDER)&&bereit()}
function hThema(z){if(!hTakt(z,'title'))return null;var e=hLage(z),t=heute(z),da=-1;if(!e)return null;if(e.zeig)return{id:'title',art:'wahl',rang:5,titel:'ma.title.titel'};
 z.ko.archiv.concat(z.ko.stapel).forEach(function(a){if(a.phase==='MA'&&a.thema==='title'&&a.art==='stand'&&!a.ziel)da=Math.max(da,a.tag)});return da>=0&&t<da+WIEDER?null:{id:'title',art:'stand',rang:1,titel:'ma.title.titel'}}
function hp(k,n,e,ehr){return{k:'ma.title.'+k,n:n,e:e,ehr:ehr}}
function hWahl(z){var E=hLage(z);if(!E||!E.zeig)throw new Error('Hunt the Title: keine Aussicht');var W=E.zwei?[E.ein,E.zwei]:[E.ein],B=E.B,A=E.ein.m[0],Zw=E.zwei&&E.zwei.m[1],na=fName(z,A.i,Zw&&Zw.i),nb=Zw&&fName(z,Zw.i,A.i),O=[],St=hol('AT3ARENASTUFE','arenastufe.js').STUFEN[B.stufe],R=hol('AT3ARENATURNIER','arenaturnier.js').ARTEN_T.leftovers;
 E.ein.T.concat(B).forEach(function(t){var c=fZelle(z,t.k);if(c!=null&&O.length<8&&!O.some(function(o){return o.k===c}))O.push({k:c,name:t.ort||'?'})});
 function pc(x){return Math.max(1,pz(x))}
 // sicher ist die Einladung erst, wenn sie da ist
 function ps(w,k){return k==='inv'&&!E.ge?Math.min(99,pz(w.inv)):pz(w[k])}
 var ZE=E.ge?['sieg','tod']:['inv','sieg','tod'];
 function weg(w,zwei){return{id:zwei?'two-'+A.i+'-'+Zw.i:'one-'+A.i,name:zwei?'ma.title.w.two':'ma.title.w.one',tage:E.tage,gewinn:[hp('g.titel',0,'wert','s'),hp(zwei?'g.sieg.two':'g.sieg',pc(w.sieg),'pct','s'),hp('g.gold',sRund(w.gold),'gold','s'),hp('g.voll',B.preis,'gold','w')],
   preis:[hp(zwei?'p.two':'p.one',w.m.length,'men','w'),hp(zwei?'p.tod.two':'p.tod',pc(w.tod),'pct','s'),hp('p.fort',Math.max(1,Math.round(w.fort)),'days','s')],verzicht:[hp(zwei?'v.two':'v.one',E.tage,'days','w'),hp('v.raub',0,'wert','w'),hp('v.plan',0,'wert','w')]}}
 var T0=[{d:W.length>1?{art:'vergleich',titel:'ma.title.t1',einheit:'pct',namen:['ma.title.w.one','ma.title.w.two'],paare:ZE.map(function(k){return{k:'ma.title.k.'+k,vor:ps(W[0],k),nach:ps(W[1],k),ehr:'s'}})}:
   {art:'balken',titel:'ma.title.t1',einheit:'pct',werte:ZE.map(function(k){return{k:'ma.title.k.'+k,n:ps(W[0],k),ehr:'s'}})},satz:['ma.title.s1',{}],zeig:ZE.indexOf('sieg'),rufe:[['bliss','ma.title.r1']]},
  {d:{art:'balken',titel:'ma.title.t2',einheit:'gold',werte:R.preis.map(function(p,i){return{k:'ma.title.runde'+(i+1),n:Math.round(p*St.preis),ehr:'w'}})},satz:['ma.title.s2',{}],zeig:3,rufe:[['greasepalm','ma.title.r2']]}];
 if(O.length>1)T0.push({d:{art:'karte',titel:'ma.title.t3',orte:O,wege:O.slice(1).map(function(o,i){return[i,i+1]})},satz:['ma.title.s3',{ort:B.ort||'?',n:B.tag}],rufe:[['keeneye','ma.title.r3']]});
 return{titel:'ma.title.titel',kurz:['ma.title.kurz.'+(E.ge?'brief':'ohne')+(Zw?'':'.one'),{a:na,b:nb||'',n:B.tag,ort:B.ort||'?'}],tafeln:T0,wege:W.map(function(w,i){return weg(w,i===1)}).concat({id:'no',name:'ma.title.w.no',tage:WIEDER,gewinn:[hp('g.no',0,'wert','w')],preis:[hp('p.no',0,'gold','w')],verzicht:[hp('v.no',WIEDER,'days','w')]})}}
// Was fehlt: der beste Mann gegen einen Gegner der ersten und der letzten zwei Runden, daneben, was er je Kampf bräuchte, damit am Ende H_MIN herauskommt
function hFehlt(z){var E=hLage(z),C=hol('AT3CHANCE','kampfchance.js'),m=E?E.best:hLeute(z,1)[0],W=WUND.gross,s=0;if(!m)throw new Error('Hunt the Title: niemand da');while(s<1&&eich(W,s).sieg<H_MIN)s+=.01;var soll=pz(Math.pow(s,.25)),L=E&&E.B||(TE().liste(z,heute(z),30).filter(istGross)[0]),R=hol('AT3ARENATURNIER','arenaturnier.js').ARTEN_T.leftovers.stufen;
 function p(st){return pz(C.schaetze([m.g],st).sieg||0)}
 return{titel:'ma.title.titel',kurz:['ma.title.fehlt',{a:fName(z,m.i),n:L?L.tag:heute(z)}],tafeln:[{d:{art:'vergleich',titel:'ma.title.f1',einheit:'pct',namen:['ma.title.hat','ma.title.soll'],paare:[{k:'ma.title.frueh',vor:p(R[0]),nach:soll,ehr:'s'},{k:'ma.title.spaet',vor:p(R[3]),nach:soll,ehr:'s'}]},satz:['ma.title.fs1',{a:R[0],b:R[3]}],zeig:1,rufe:[['keeneye','ma.title.fr1']]}],wege:[]}}
function hStart(z,weg,Z){if(weg==='no')return{ok:1,ohne:1};var L=hPids(weg),E=hLage(z);if(!L.length||!L.every(function(i){return mann(z,i)}))return{ok:0,grund:'nobody'};if(!bereit()||!E||!TE())return{ok:0,grund:'closed'};if(z.ma&&z.ma.saison)return{ok:0,grund:'season'};
 if(KO.binde(z,Z.id,L).length<L.length)return{ok:0,grund:'nobody'};Z.d={m:L,b:L.map(function(i){return fBereich(mann(z,i).g)}),t:-1,g:E.B.id,los:E.B.los,inv:E.ge?heute(z):0,q:null,e:null,z:null};fest(Z.d);hUebe(z,Z.d);return{ok:1}}
// Die Tagesarbeit läuft nach dem Aufräumen des Komitees (40 KB). Darum belegt ziel.d von Anfang an so viel, wie es höchstens braucht, und wächst dabei nie
function fest(d){d.r='';d.r=new Array(Math.max(0,330-JSON.stringify(d).length)+1).join('.')}
function hUebe(z,d){d.m.forEach(function(i,j){fUebe(z,{m:i,b:d.b[j]})})}
function hFrei(z,d){return d.m.filter(function(i,j){var p=mann(z,i);return p&&!fEigen(p,{b:d.b[j]})})}      // lebt und folgt Quintus
function hGesund(z,L){return L.filter(function(i){return !z.gla.per[i].ruht})}
// Einmal je Spieltag: üben lassen und das nächste Turnier belegen, erst ein kleines, mit der Einladung das große
function hMorgen(z,Z){var d=Z.d,t=heute(z),E=EZ(),X=TE(),L=hFrei(z,d),tag=+d.g.split(':')[1],P,B,K,G,r;d.t=t;if(!E||!X)return;
 fPlaene(z,Z).forEach(function(e){if(e.zu==='vor'&&e.ids.some(function(w){return L.indexOf(+w.slice(2))<0})){E.ab(z,e.q);d.z=null}});      // wer jetzt einem Befehl des Spielers folgt, wird nicht losgeschickt
 if(!L.length)return;hUebe(z,d);if(!d.inv&&hGeladen(z,tag))d.inv=t;P=fPlaene(z,Z);
 // Mit der Einladung geht keiner mehr zu einem kleinen, und zu einem, das nicht mehr passt, auch nicht
 P=P.filter(function(e){if(e.zu!=='vor'||e.termin===d.g)return true;var x=X.termin(z,e.termin);if(!d.inv&&x&&e.ids.some(function(w){var c=fAussicht(z,x,+w.slice(2));return c&&c.sieg>=PASST}))return true;return !E.ab(z,e.q).ok});if(P.length||d.e)return;d.z=null;z.ko.n++;G=hGesund(z,L);
 function los(e,ids){var q='ti'+Z.id+'x'+Z.start+'.'+t+'.'+e.id,s=E.start(z,{q:q,termin:e.id,ids:ids.map(function(i){return'm:'+i}),ersatz:[],ziel:Z.id});if(s.ok)d.z={k:e.k,ort:String(e.ort||'').slice(0,40),tag:e.tag};return s.ok?q:''}
 if(d.inv){B=t<=d.los&&X.termin(z,d.g);if(!B||B.einlass)return;if(G.length<L.length&&t<abT(B))return;      // liegt einer, wartet der Eintrag bis zum Abreisetag
  G=G.map(function(i){var c=X.chance(z,B,['m:'+i],Math.max(0,abT(B)-t));return[i,c.unbekannt||c.skulls===5?-1:c.sieg]}).sort(function(a,b){return b[1]-a[1]||a[0]-b[0]});r=G.map(function(e){return e[0]});d.q=r.length?los(B,r)||(r.length>1?los(B,r.slice(0,1)):'')||null:null;return}
 K=hKleine(X.liste(z,t,30),{los:d.los},t);if(!K.length){d.aus=1;return}K=fSteigt(z,K);for(r=0;r<K.length;r++){var W=hWer(G.map(function(i){return fAussicht(z,K[r],i)}),K[r]).map(function(j){return G[j]});if(W.length&&(los(K[r],W)||W.length>1&&los(K[r],W.slice(0,1))))return}}
function hTag(z,Z){var d=Z.d,t=heute(z),P,e;if(!d)return'hinfaellig';if(!d.inv&&hGeladen(z,+d.g.split(':')[1]))d.inv=t;if(d.q&&!d.e){e=TE()&&TE().ergebnis(z,d.q);if(e)d.e=[e.sieg,e.gold,e.siege]}P=fPlaene(z,Z);
 if(!d.m.some(function(i){return mann(z,i)}))return Z.n+1<Z.tage&&P.some(function(p){return p.zu==='weg'})?undefined:'hinfaellig';if(P.length)return;if(d.e||t>d.los||d.aus&&!d.inv)return'fertig'}
function hEnde(z,Z){var d=Z.d,E=EZ();if(!d)return;if(E)fPlaene(z,Z).forEach(function(e){if(e.zu==='vor')E.ab(z,e.q)});d.m.forEach(function(i,j){var p=mann(z,i);if(p&&p.tb&&(p.tb.b||p.tb).length&&!fEigen(p,{b:d.b[j]})){setze(z,p,[]);z.gla.zaehler++}})}
function hStand(z,Z){var d=Z.d,L=d?d.m:hPids(Z.weg),da=L.filter(function(i){return mann(z,i)}),a=d?fAkte(z,Z):{siege:0,gold:0},t=heute(z),r=Math.max(0,Z.tage-Z.n),F=[{art:'wert',id:'wins',k:'ma.title.siege'}],P=d?fPlaene(z,Z):[],weg=P.some(function(e){return e.zu==='weg'}),eig=d&&!d.e&&t<=d.los&&da.length&&!weg&&!hFrei(z,d).length,s;
 da.forEach(function(i){F.push({art:'person',id:String(i),k:fName(z,i,L.filter(function(x){return x!==i})[0])})});if(d&&d.z&&d.z.ort)F.push({art:'stadt',id:String(d.z.k),k:d.z.ort});
 s=!d||da.length&&d.t<0?['ma.title.st.start',{}]:!da.length?['ma.title.st.tot',{}]:weg?[d.q?'ma.title.st.gross':'ma.title.st.fort',{ort:d.z&&d.z.ort||'?'}]:d.inv&&!d.e?['ma.title.st.brief',{n:+d.g.split(':')[1]}]:d.e?['ma.title.st.heim',{}]:d.z?['ma.title.st.klein',{ort:d.z.ort||'?',n:d.z.tag}]:['ma.title.st.leer',{n:r}];
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:s,spieler:eig?{k:'ma.title.eigen',wohin:'men:'+da[0]}:null,faeden:F,
  wirkung:[{k:'ma.title.siege',vor:0,nach:a.siege,e:'wert',ehr:'w',quelle:'ma.star.q.akte'},{k:'ma.title.gold',vor:0,nach:a.gold,e:'gold',ehr:'w',quelle:'ma.star.q.akte'},{k:'ma.title.titelZahl',vor:0,nach:d&&d.e&&d.e[0]?1:0,e:'wert',ehr:'w',quelle:'ma.title.q.titel'},{k:'ma.title.leute',vor:L.length,nach:da.length,e:'men',ehr:'w',quelle:'ma.title.q.leute'}]}}
// Zwischenstand: am Tag, an dem die Einladung kommt; war sie schon da oder kommt sie nicht, zur Halbzeit
function hHalb(z){return hOffen(z).filter(function(Z){return Z.n>0&&!Z.d.e&&(Z.d.inv>Z.start?Z.d.inv===heute(z):Z.n===Math.floor(Z.tage/2))}).map(function(Z){return{id:'title',art:'stand',rang:1,ziel:Z.id,titel:'ma.title.titel'}})}
function hBericht(z,Z,ende){var W=(ende&&Z.stand?Z.stand:hStand(z,Z)).wirkung,gesagt=Z.gewinn[1].n,soll=Z.gewinn[2].n,gold=W[1].nach,war=!!W[2].nach,brief=ende?hWarDort(Z):Z.d&&Z.d.inv,T0=[{d:{art:'balken',titel:'ma.title.b1',einheit:'gold',werte:[{k:'ma.star.gesagt',n:soll,ehr:'s'},{k:'ma.star.gezahlt',n:gold,ehr:'w'}]},satz:['ma.title.bs1',{}],zeig:1}];
 if(ende)T0.push({d:{art:'balken',titel:'ma.title.b2',einheit:'men',werte:[{k:'ma.title.hin',n:W[3].vor,ehr:'w'},{k:'ma.title.her',n:W[3].nach,ehr:'w'}]},satz:[W[3].nach<W[3].vor?'ma.title.bs2.tot':'ma.title.bs2',{}],zeig:1});
 if(Z.lauf&&Z.lauf.p.length>=3&&W[0].nach)T0.push({d:{art:'verlauf',titel:'ma.title.b3',einheit:'fights',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:['ma.title.bs3',{}],zeig:0});
 return{titel:'ma.title.titel',kurz:[ende?war?'ma.title.e.titel':brief?'ma.title.e.'+brief:'ma.title.e.keine':brief?'ma.title.halb.brief':'ma.title.halb.ohne',{a:gesagt,b:W[0].nach,n:Math.max(0,Z.tage-Z.n)}],tafeln:T0,wege:[]}}
function hWarDort(Z){var k=Z.stand&&Z.stand.schritt&&Z.stand.schritt[0]||'';return/st\.(heim|gross)$/.test(k)?'fast':/st\.brief$/.test(k)?'nicht':''}      // in der Chronik steht d nicht mehr, der letzte Stand schon

// ══ MA8c: Pick a Sport (MANAGER_FAHRPLAN.md, „Große Entscheidungen“ 3) ══
// 30 Tage nur eine Turnierart: Quintus meldet zu jedem Termin dieser Art den Besten an, der gerade frei ist (Aussicht mindestens PASST). Üben, Anmelden, Losschicken macht AT3EINSATZ, jede Phase mit ihren eigenen Regeln. Hier steht keine Art beim Namen, was sie kann.
// Still, bis zwei Arten in den nächsten 30 Tagen je einen Termin haben, zu dem jemand antreten kann. Wege: die Art mit dem meisten erwarteten Preisgeld, daneben die übrige mit den wenigsten erwarteten Toten, dazu „none“ (30 Tage Ruhe).
// Nach dem Ende ruht das Thema noch einmal WIEDER Tage: Es dauert so lange wie die Pause und reihte sich sonst lückenlos an sich selbst, nichts anderes käme mehr dran.
// Steht hinter The Season, Make Him Famous und Hunt the Title zurück. Solange es läuft, schweigt The Ten-Day Drill als Wahl, sonst bände er die Männer.
// Verzicht: Zu den anderen Arten schickt Quintus 30 Tage niemanden. „Yes, prepare him“ im Kalender beantwortet er dort mit „aus“ (Hülle um AT3EINSATZ.befehl). Der Spieler selbst darf überall hin.
// ziel.d = {a: Art, t: letzter Suchtag, z:{k, ort, tag}}. Niemand wird fest gebunden, die Pläne halten ihre Leute selbst, frühestens P_VOR Tage vor der Abreise und ohne Ersatzmann: Wer wochenlang wartet, verdient nichts (gemessen, tools/ma8c-welt.cjs sport).
var P_TAGE=30,P_HALB=15,P_KOPF=6,P_PLAENE=2,P_VOR=6,P_ARTEN=['gladiator','archery','beast','race'],P_PH={TR:0,BS:1,TK:2,HR:3};
function pArt(t){return P_ARTEN[P_PH[t.ph]]||''}
function pOffen(z){return z&&z.ko?z.ko.ziele.filter(function(Z){return Z.phase==='MA'&&Z.thema==='sport'&&Z.d}):[]}
// Die Besten für einen Termin: [{id, c}], höchstens P_KOPF gefragt (Männer nach Stärke, Tiere wie die Phase sie nennt)
function pBeste(z,t){var X=TE(),C=hol('AT3CHANCE','kampfchance.js'),n=Math.max(0,abT(t)-heute(z));return X.wesen(z,t).filter(function(e){return e.ok}).map(function(e){var m=/^m:/.test(e.id)&&mann(z,+e.id.slice(2));return{id:e.id,s:m?C.staerke(m.g):0}}).sort(function(a,b){return b.s-a.s||(a.id<b.id?-1:1)}).slice(0,P_KOPF)
 .map(function(e){var c=X.chance(z,t,[e.id],n);if(c.unbekannt||c.skulls===5)return null;c=t.ph==='TR'?wund(t,c):{sieg:c.sieg,tod:c.tod||0,gold:c.sieg};return c.sieg>=PASST?{id:e.id,c:c}:null}).filter(Boolean).sort(function(a,b){return b.c.sieg-a.c.sieg||(a.id<b.id?-1:1)})}
function pPasst(t,d,bis){return !t.einlass&&t.min===1&&d<=t.los&&heimT(t)<=bis&&!/coffins$/.test(t.name)&&!!pArt(t)}
function pLage(z){var k=hKenn(z);if(PM.k===k)return PM.e;var X=TE(),C=hol('AT3CHANCE','kampfchance.js'),d=heute(z),A={},L=[],a,b,e=null;if(X&&C&&!C.AUS&&EZ()&&z.gla){X.liste(z,d,30).filter(function(t){return pPasst(t,d,d+P_TAGE)}).forEach(function(t){var w=pBeste(z,t)[0],o;if(!w)return;o=A[pArt(t)]||(A[pArt(t)]={a:pArt(t),n:0,gold:0,tod:0});o.n++;o.gold+=w.c.gold*t.preis;o.tod+=w.c.tod});
  L=P_ARTEN.map(function(x){return A[x]}).filter(Boolean);a=L.slice().sort(function(x,y){return y.gold-x.gold})[0];b=L.filter(function(x){return x!==a}).sort(function(x,y){return x.tod-y.tod||y.gold-x.gold})[0];if(b)e={L:L,W:[a,b]}}PM={k:k,e:e};return e}
function pThema(z){return hTakt(z,'sport')&&pLage(z)?{id:'sport',art:'wahl',rang:4,titel:'ma.sport.titel'}:null}
function pp(k,n,e,ehr){return{k:'ma.sport.'+k,n:n,e:e,ehr:ehr}}
function pWahl(z){var E=pLage(z);if(!E)throw new Error('Pick a Sport: keine zwei Arten');var L=E.L,idx=function(f){var m=0;L.forEach(function(x,i){if(f(x)>f(L[m]))m=i});return m},n=function(x){return'ma.sport.art.'+x.a};
 function balken(t,e,f,s,ruf,ehr){return{d:{art:'balken',titel:'ma.sport.'+t,einheit:e,werte:L.map(function(x){return{k:n(x),n:f(x),ehr:ehr||'s'}})},satz:['ma.sport.'+s,{}],zeig:idx(f),rufe:[ruf]}}
 return{titel:'ma.sport.titel',kurz:['ma.sport.kurz',{n:L.length}],tafeln:[balken('t1','dates',function(x){return x.n},'s1',['keeneye','ma.sport.r1']),balken('t2','gold',function(x){return sRund(x.gold)},'s2',['greasepalm','ma.sport.r2'])].concat(L.some(function(x){return x.tod>=.05})?balken('t3','graves',function(x){return rund(x.tod,1)},'s3',['bliss','ma.sport.r3']):[]),
  wege:E.W.map(function(x){var tod=rund(x.tod,1);return{id:x.a,name:n(x),tage:P_TAGE,gewinn:[pp('g.'+x.a,0,'wert','s'),pp(x.n===1?'g.start.1':'g.start',x.n,'wert','s'),pp('g.gold',sRund(x.gold),'gold','s')],preis:[tod?pp('p.tod',tod,'wert','s'):pp('p.tod.0',0,'wert','s'),pp('p.wer',0,'wert','w')],verzicht:[pp('v.andere',P_TAGE,'days','w'),pp('v.plan',0,'wert','w')]}})
   .concat({id:'none',name:'ma.sport.w.none',tage:WIEDER,gewinn:[pp('g.none',0,'wert','w')],preis:[pp('p.none',0,'gold','w')],verzicht:[pp('v.none',WIEDER,'days','w')]})}}
function pStart(z,weg,Z){if(weg==='none')return{ok:1,ohne:1};if(P_ARTEN.indexOf(weg)<0||!bereit()||!EZ()||!TE())return{ok:0,grund:'closed'};if(z.ma&&z.ma.saison)return{ok:0,grund:'season'};Z.d={a:weg,t:-1,z:null};fest(Z.d);return{ok:1}}
function pMorgen(z,Z){var d=Z.d,t=heute(z),E=EZ(),X=TE(),P,da={},n,bis=t+Z.tage-Z.n;d.t=t;if(!E||!X)return;E.liste(z).forEach(function(p){if(p.termin)da[p.termin]=1});P=fPlaene(z,Z);n=P.filter(function(p){return p.zu==='vor'}).length;
 X.liste(z,t,Math.min(30,bis-t+1)).forEach(function(e){if(n>=P_PLAENE||pArt(e)!==d.a||da[e.id]||!pPasst(e,t,bis)||abT(e)-t>P_VOR)return;var L=pBeste(z,e);if(L.length&&E.start(z,{q:'sp'+Z.id+'x'+Z.start+'.'+t+'.'+e.id,termin:e.id,ids:[L[0].id],ersatz:[],ziel:Z.id}).ok)n++});
 P=fPlaene(z,Z).sort(function(a,b){return a.tag-b.tag})[0];P=P?P.termin&&X.termin(z,P.termin):X.liste(z,t,Math.min(30,bis-t+1)).filter(function(e){return pArt(e)===d.a&&pPasst(e,t,bis)&&pBeste(z,e).length})[0];d.z=P?{k:P.k,ort:String(P.ort||'').slice(0,40),tag:P.tag}:null;z.ko.n++}
function pHuelle(){var E=EZ();if(!E||E.ma8c||typeof E.befehl!=='function')return;var alt=E.befehl;E.ma8c=1;E.befehl=function(z,art,w){var Z=pOffen(z)[0],t=Z&&art==='maPlan'&&w&&w.ziel==null&&TE()&&TE().termin(z,w.termin);if(!t||pArt(t)===Z.d.a)return alt.apply(E,arguments);
  alt.call(E,z,art,Object.assign({},w,{termin:'TR:0'}));if(z.ma&&z.ma.meld&&z.ma.meld.q===w.q)z.ma.meld.grund='aus'}}      // Tag 0 gibt es nicht: abgelehnt wird auf dem vorhandenen Weg, der Grund heißt „Quintus has the day off“
function pStand(z,Z){var d=Z.d,a=d?fAkte(z,Z):{n:0,siege:0,gold:0,tot:0},P=d?fPlaene(z,Z):[],F=[{art:'wert',id:'gold',k:'ma.sport.gold'}],weg=P.some(function(p){return p.zu==='weg'}),r=Math.max(0,Z.tage-Z.n);if(d&&d.z&&d.z.ort)F.push({art:'stadt',id:String(d.z.k),k:d.z.ort});
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:!d||d.t<0?['ma.sport.st.start',{}]:weg&&d.z?['ma.sport.st.fort',{ort:d.z.ort||'?'}]:d.z?['ma.sport.st.plan',{ort:d.z.ort||'?',n:d.z.tag}]:['ma.sport.st.leer',{n:r}],spieler:null,faeden:F,
  wirkung:[{k:'ma.sport.gold',vor:0,nach:a.gold,e:'gold',ehr:'w',quelle:'ma.star.q.akte'},{k:'ma.sport.starts',vor:0,nach:a.n,e:'wert',ehr:'w',quelle:'ma.star.q.akte'},{k:'ma.sport.siege',vor:0,nach:a.gew||0,e:'wert',ehr:'w',quelle:'ma.star.q.akte'},{k:'ma.sport.tote',vor:0,nach:a.tot,e:'wert',ehr:'w',quelle:'ma.star.q.akte'}]}}
function pBericht(z,Z,ende){var W=(ende&&Z.stand?Z.stand:pStand(z,Z)).wirkung,T0=[{d:{art:'balken',titel:'ma.title.b1',einheit:'gold',werte:[{k:'ma.star.gesagt',n:Z.gewinn[2].n,ehr:'s'},{k:'ma.star.gezahlt',n:W[0].nach,ehr:'w'}]},satz:['ma.sport.bs1',{}],zeig:1},
  {d:{art:'balken',titel:'ma.sport.b2',einheit:'dates',werte:[{k:'ma.sport.starts',n:W[1].nach,ehr:'w'},{k:'ma.sport.siege',n:W[2].nach,ehr:'w'},{k:'ma.sport.tote',n:W[3].nach,ehr:'w'}]},satz:[W[3].nach?'ma.sport.bs2.tot':'ma.sport.bs2',{}],zeig:W[3].nach?2:1}];
 return{titel:'ma.sport.titel',kurz:[ende?W[1].nach?'ma.sport.e':'ma.sport.e.leer':W[1].nach?'ma.sport.halb':'ma.sport.halb.leer',{a:W[1].nach,b:W[2].nach,n:Math.max(0,Z.tage-Z.n)}],tafeln:T0,wege:[]}}
function pEnde(z,Z){var E=EZ();if(Z.d&&E)fPlaene(z,Z).forEach(function(e){if(e.zu==='vor')E.ab(z,e.q)})}
function pHalb(z){return pOffen(z).filter(function(Z){return Z.n===P_HALB}).map(function(Z){return{id:'sport',art:'stand',rang:1,ziel:Z.id,titel:'ma.sport.titel'}})}
// Was am Morgen herauskam, gilt in themen einen Augenblick später, wenn sich am Tisch nichts getan hat
var MT={k:'',h:null,p:null};
function mKenn(z){var K=z.ko,A=K.archiv,C=K.chronik;return(z.wg?z.wg.seed:0)+'|'+z.tick+'|'+K.seit+'|'+K.ziele.length+'|'+A.length+'|'+(A.length?A[A.length-1].id:'')+'|'+(C.length?C[C.length-1].id:'')}
// Der Takt beider Themen: am Morgen die Lage rechnen (themen findet sie fertig), danach einmal je Spieltag die Tagesarbeit
(function(){var alt=KO.schritt;KO.schritt=function(z){var neu=z&&z.ko&&z.ko.d!==heute(z),r;if(neu)try{var s=sThema(z),h=hThema(z);MT={k:mKenn(z),h:h,p:!s&&!(h&&h.art==='wahl')&&!fThema(z,null)?pThema(z):null}}catch(x){}
  r=alt.apply(KO,arguments);try{var H=hOffen(z),S=pOffen(z);if(H.length||S.length){TE();fSperren()}if(S.length)pHuelle();H.forEach(function(Z){if(Z.d.t!==heute(z)){hMorgen(z,Z);fest(Z.d)}});S.forEach(function(Z){if(Z.d.t!==heute(z)){pMorgen(z,Z);fest(Z.d)}})}catch(x){if(root.console)root.console.warn('MA8c:',x)}return r}})();

// ── Anmelden: je Thema die eigenen Funktionen ──
function alleThemen(z){var L=themen(z),s,h,f;if(sLaeuft(z)){L=L.filter(function(t){return t.art!=='wahl'});KO.offen(z).forEach(function(Z){if(Z.phase==='MA'&&Z.thema==='season'&&Z.n===S_HALB)L.push({id:'season',art:'stand',rang:1,ziel:Z.id,titel:'ma.season.titel'})})}
 else{if(pOffen(z).length)L=L.filter(function(t){return t.art!=='wahl'});if(z.ko.ziele.some(function(Z){return Z.phase==='MA'}))return L.concat(fHalb(z),hHalb(z),pHalb(z));      // neben einem eigenen Ziel fragt er nichts Großes
  var fertig=MT.k===mKenn(z);if((s=sThema(z)))L.push(s);if((h=fertig?MT.h:hThema(z)))L.push(h);if((f=fThema(z,s)))L.push(f);if(!s&&!f&&!(h&&h.art==='wahl')&&(f=fertig?MT.p:pThema(z)))L.push(f)}return L.concat(fHalb(z),hHalb(z),pHalb(z))}
var TH={drill:{start:start,tag:tag,stand:stand,ende:ende},season:{wahl:sWahl,bericht:sBericht,start:sStart,tag:sTag,stand:sStand,ende:sEnde},star:{wahl:fWahl,bericht:fBericht,start:fStart,tag:fTag,stand:fStand,ende:fEnde},
 title:{wahl:hWahl,bericht:hBericht,start:hStart,tag:hTag,stand:hStand,ende:hEnde},sport:{wahl:pWahl,bericht:pBericht,start:pStart,tag:function(z,Z){if(!Z.d)return'hinfaellig'},stand:pStand,ende:pEnde}};
function von(Z){return TH[Z&&Z.thema]||TH.drill}
KO.melde({id:'MA',themen:alleThemen,
 vortrag:function(z,t){if(t.id==='drill')return vortrag(z,t);var H=TH[t.id];if(t.art==='wahl')return H.wahl(z);if(t.id==='title'&&!t.ziel)return hFehlt(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return H.bericht(z,Z,t.art==='ende')},
 start:function(z,w,Z){return von(Z).start(z,w,Z)},tag:function(z,Z){return von(Z).tag(z,Z)},stand:function(z,Z){return von(Z).stand(z,Z)},ende:function(z,Z,wie){return von(Z).ende(z,Z,wie)}});T();
var P={WEG:WEG,MENGE:MENGE,frei:frei,schaetze:schaetze,unser:unser,zaehle:zaehle,season:{thema:sThema,stark:sStark,plaene:sPlaene,wege:sWege,kenn:sKenn,KOPFE:KOPFE,BESTER:BESTER,OWN:OWN,GEDULD:GEDULD},star:{kandidaten:fKand,thema:fThema,PASST:PASST,wund:wund,WIEDER:WIEDER,TAGE:F_TAGE},
 title:{lage:hLage,thema:hThema,eich:function(x){return eich(WUND.gross,x)},H_MIN:H_MIN},sport:{lage:pLage,thema:pThema}};if(NODE)module.exports=P;root.AT3KOMA=P;
})(typeof self!=='undefined'?self:globalThis);
