// WAS DIE DATEI TUT: Die großen Entscheidungen von Quintus: „The Ten-Day Drill“ (AT3 Schritt KO6, KOMITEE_FAHRPLAN.md) und „The Season“ (MA8a, eigener Abschnitt unten). Phase MA, Redner Quintus, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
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
function sLaeuft(z){return KO.offen(z).some(function(Z){return Z.phase==='MA'&&Z.thema==='season'})}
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

// ── Anmelden: je Thema die eigenen Funktionen ──
function alleThemen(z){var L=themen(z),s;if(sLaeuft(z)){L=L.filter(function(t){return t.art!=='wahl'});KO.offen(z).forEach(function(Z){if(Z.phase==='MA'&&Z.thema==='season'&&Z.n===S_HALB)L.push({id:'season',art:'stand',rang:1,ziel:Z.id,titel:'ma.season.titel'})})}
 else if((s=sThema(z)))L.push(s);return L}
function istS(Z){return !!Z&&Z.thema==='season'}
KO.melde({id:'MA',themen:alleThemen,
 vortrag:function(z,t){if(t.id!=='season')return vortrag(z,t);if(t.art==='wahl')return sWahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return sBericht(z,Z,t.art==='ende')},
 start:function(z,w,Z){return istS(Z)?sStart(z,w,Z):start(z,w,Z)},tag:function(z,Z){return istS(Z)?sTag(z,Z):tag(z,Z)},stand:function(z,Z){return istS(Z)?sStand(z,Z):stand(z,Z)},ende:function(z,Z,wie){return istS(Z)?sEnde(z,Z,wie):ende(z,Z,wie)}});T();
var P={WEG:WEG,MENGE:MENGE,frei:frei,schaetze:schaetze,unser:unser,zaehle:zaehle,season:{thema:sThema,stark:sStark,plaene:sPlaene,wege:sWege,kenn:sKenn,KOPFE:KOPFE,BESTER:BESTER,OWN:OWN,GEDULD:GEDULD}};if(NODE)module.exports=P;root.AT3KOMA=P;
})(typeof self!=='undefined'?self:globalThis);
