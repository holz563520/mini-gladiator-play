// WAS DIE DATEI TUT: Kampfkern von Arena Theory 3.0 (Schritt G9a, G9b: erzeugt auch die Laborkämpfer Mensch, Hund, Löwe; G9d3: Arenakampf „nur Ergebnis“, tägliche Heilung wie 1.0). Eigener Hintergrundkern, der die UNVERÄNDERTEN Kampfdateien aus 1.0 lädt
// (wie der Spionage-Worker arena-spy-worker.js) und Kampfaufträge aus kampfanschluss.js rechnet: gleicher Seed + gleiche Kämpfer = gleicher Kampf.
// Kerne: läuft nur als Worker, getrennt vom Weltkern; wird erst gestartet, wenn ein Kampf gebraucht wird. Ein Kampf zur Zeit.
// Gleichheit: 1.0 rechnet mit Kommazahlen. Auf demselben Gerät ist das Ergebnis immer gleich; die Welt übernimmt nur das fertige Ergebnis
// (Kampfanschluss, genau einmal) und rechnet den Kampf nie nach.
// In Node-Tests wird diese Datei nach den 1.0-Dateien geladen (ohne importScripts), dann steht KK.rechne direkt bereit.
'use strict';
(function(G){
var DATEIEN=['arena-headless','data','household','management','scout','sim','benchmark','school','world','forge','spy','arena','techniques','manager','school-ui','world-ui','mobile','ludus','intro','forge-ui','forge-intro','scene-nav','barracks','trader','wanderer-talk','wanderers','smith-wrath','archer-plot','hall','lion','hahn-engine','hahn-arena','arena-beasts','hund','arena-core'];
var imWorker=typeof importScripts==='function'&&typeof G.document==='undefined';
// L3 (LOEWE_FAHRPLAN.md): auch „nur Ergebnis“ mit Abreißen (L1) und Gesicht abziehen (L4a) wie im Kampffenster; Notausschalter ?l3=0. Muss vor arena-beasts.js stehen.
if(imWorker&&!/[?&]l3=0/.test(G.location&&G.location.search||''))G.LOEWE_ABRISS=G.LOEWE_SKALP=true;
var KK={DATEIEN:DATEIEN,bereit:false};G.AT3Kampfkern=KK;
// Laden: die 1.0-Dateien in fester Reihenfolge. Vor world.js bekommt 1.0 eine leere Schulwelt, sonst erzeugt world.js beim Laden 30 Schulen
// mit 540 Gladiatoren (rund 10 s), die AT3 nie braucht: AT3-Kämpfer kommen aus der AT3-Welt. Die Kampfrechnung selbst bleibt unverändert.
KK.lade=function(laufe){DATEIEN.forEach(function(n){if(n==='world'){var S=G.MG.s;
  S.world={version:1,schools:[{id:'at3-leer',name:'',roster:[],teams:[],history:[],strength:1,rankPoints:0,fame:0,wins:0,losses:0}],people:{},teams:{},weapons:{},names:{},lastDay:S.day,log:[],spyReports:[]};}
 laufe(n);
 // G9d3: der Tageswechsel aus data.js, bevor andere 1.0-Teile ihn umhüllen (Welt, Händler, Haushalt …). Er enthält die Heilung von 1.0 (Erschöpfung, Blut,
 // Körperteile, Brüche, innere Verletzungen, Behandlung, Moral, Alter). AT3 nutzt ihn unverändert für die tägliche Heilung (KK.heile).
 if(n==='data')KK.tagRoh=G.MG.advanceDay;});};
var v='';if(imWorker){G.window=G;v=(G.location.search.match(/[?&]v=([^&]*)/)||[])[1]||'';KK.lade(function(n){importScripts('../'+n+'.js?v='+v);});}
// G9b: Erzeugung der Laborkämpfer braucht zusätzlich arena-challenges.js aus 1.0 (Bausteine der Herausforderungen: Gladiator mit Ausrüstung nach
// Stufe, Löwe nach Stärke, Kampfwert). Erst bei der ersten Erzeugung geladen; ändert an der Kampfrechnung nichts. In Node lädt der Test die Datei vorher.
KK.ZUSATZ='arena-challenges';
// L3b1 (LOEWE_FAHRPLAN.md): kämpft ein Löwe mit, kommt er als neue Katze (loewe-katze.js, Regeln aus katze-kampf.js). Erst beim ersten Löwenkampf geladen; Notausschalter ?l3b=0.
// In Node lädt der Test über KK.ladeLoewe.
KK.l3b=!/[?&]l3b?=0/.test(G.location&&G.location.search||'');
function loewe(listen){if(!KK.l3b||!listen.some(function(l){return (l||[]).some(function(u){return u&&u.kind==='lion';});}))return;
 if(!G.AT3LK){if(KK.ladeLoewe)KK.ladeLoewe();else if(imWorker){importScripts('loewe-katze.js?v='+v);G.AT3LK.KERN.forEach(function(n){importScripts('../'+n+'.js?v='+v);});}else return;}
 if(!G.AT3LK.start())throw new Error('loewe-katze.js: Katzendateien fehlen');}
function zusatz(){if(!G.Challenges&&imWorker)importScripts('../'+KK.ZUSATZ+'.js?v='+v);if(!G.Challenges)throw new Error('arena-challenges.js fehlt');}

function vorbereiten(){
 if(KK.bereit)return;
 var M=G.MG,S=M.s;S.started=true;S.lion={stage:'done',recruits:[],base:[]};S.medic={stage:'skip'};M.persist=function(){return true;};
 G.AN.headless=true;G.HahnArena.headless=true;G.Beasts.fx=false;
 // Die Kopie, die AN.headlessRun baut, abgreifen, um die Kämpferdaten nach dem Kampf zurückzugeben (1.0 bleibt unverändert, nur umhüllt)
 var bau=G.AN.build;G.AN.build=function(spec){KK.letzteSpec=spec;var b=bau.apply(this,arguments);KK.letzteKennung=b&&b.id;return b;};
 KK.bereit=true;}

// Auftrag aus kampfanschluss.js → Ergebnis {auftrag, sieger:0 blau|1 rot|-1 keiner, zeit, zeitAus, haengt, rechenMs, einheiten:[…]}
KK.rechne=function(auftrag){
 vorbereiten();
 var M=G.MG,AN=G.AN,t0=(G.performance||Date).now();
 loewe([auftrag.spec.blue,auftrag.spec.red]);
 M.s.rng=auftrag.seed>>>0;
 l3Null();
 // G9b: Hunde und Löwen würfeln in 1.0 mit Math.random (Menschen mit MG.s.rng). Damit gleicher Seed auch bei Tieren denselben Kampf ergibt,
 // bekommt der Kampfkern für die Dauer eines Kampfs einen Math.random aus dem Seed. 1.0 bleibt unverändert; nur dieser Kern ist betroffen.
 var altZufall=Math.random,z=(auftrag.seed>>>0)^0x9e3779b9;
 Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 var o;try{o=AN.headlessRun(auftrag.spec);}finally{Math.random=altZufall;}
 var nachher={};var sp=KK.letzteSpec;KK.letzteSpec=null;
 // Die Kampfkennung von 1.0 (Uhrzeit + Zufall) steht in Wunden und Narben; sie wird durch die Auftragskennung ersetzt (gleicher Auftrag = gleiche Daten)
 var bid=sp&&KK.letzteKennung,ersetze=function(x){if(!x)return null;var t=JSON.stringify(x);return JSON.parse(bid?t.split(JSON.stringify(bid)).join(JSON.stringify('at3:'+auftrag.id)):t);};
 KK.letzteKennung=null;
 if(sp)[].concat(sp.blue,sp.red).forEach(function(u){nachher[u.key]=ersetze(u.g||u.D||u.L);});
 return {auftrag:auftrag.id,seed:auftrag.seed>>>0,sieger:o.winner,zeit:o.time,zeitAus:!!o.timeout,haengt:!!o.stuck,
  rechenMs:Math.round(((G.performance||Date).now()-t0)*10)/10,
  einheiten:o.units.map(function(u){return {key:u.key,art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
   verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',verlust:u.loss,g:nachher[u.key]||null};})};};

// ---------- G9b: Laborkämpfer erzeugen (Kampf-Labor im Master-Editor) ----------
// wunsch: {seed, teams:{blau:{art:'human'|'dog'|'lion', n:1–10, stufe:0–6}, rot:{…}}}. Stufe heißt bei allen Arten: so stark wie ein Mensch dieser
// Stufe (Kampfwert 33 + 14 × Stufe, die Umrechnung der 1.0-Herausforderungen). Gleicher Seed = gleiche Kämpfer. Ergebnis: {blau:[{kaempfer, reihe}], rot:[…]}
var FELD={human:'g',dog:'D',lion:'L'};KK.FELD=FELD;
KK.erzeuge=function(w){
 vorbereiten();zusatz();
 var M=G.MG,CH=G.Challenges,DOG=G.DOG,P=CH.P,r=CH.rngOf(w.seed>>>0),cl=function(x,a,b){return Math.max(a,Math.min(b,x));};
 var pick=function(a){return a[Math.floor(r()*a.length)];};
 M.s.rng=(w.seed>>>0)^0x5bd1e995;   // 1.0-Erzeugung (makeGladiator, Ausrüstung) würfelt mit MG.s.rng
 // 1.0 vergibt Kennungen mit crypto.randomUUID, und das Aussehen hängt an der Kennung (ensureIdentity). Für gleiche Kämpfer bei gleichem Seed
 // bekommt die Erzeugung kurz eigene, aus dem Seed gewürfelte Kennungen; danach gilt wieder die echte Funktion.
 var c=G.crypto,eigen=Object.prototype.hasOwnProperty.call(c,'randomUUID'),altUUID=c.randomUUID,ru=CH.rngOf((w.seed>>>0)^0x2545f491);
 var hex=function(n){var t='';for(var i=0;i<n;i++)t+=Math.floor(ru()*16).toString(16);return t;};
 c.randomUUID=function(){return hex(8)+'-'+hex(4)+'-4'+hex(3)+'-'+'89ab'[Math.floor(ru()*4)]+hex(3)+'-'+hex(12);};
 try{return erzeugeTeams(w,M,CH,DOG,P,r,cl,pick);}finally{if(eigen)c.randomUUID=altUUID;else delete c.randomUUID;}};
function erzeugeTeams(w,M,CH,DOG,P,r,cl,pick){
 var out={};
 ['blau','rot'].forEach(function(seite){var t=(w.teams&&w.teams[seite])||{},art=FELD[t.art]?t.art:'human',n=cl(t.n|0,1,10),q=cl(+t.stufe||0,0,6),kw=33+14*q,L=[];
  for(var i=0;i<n;i++){var daten,reihe='front';
   if(art==='human'){ // wie humanGroup in arena-challenges.js
    var rolle=i>0&&r()<.25?pick(['Assassine','Fernkämpfer']):'Soldat';daten=CH.gladiator(r,{q:q,role:rolle,kwTarget:kw});
    if(rolle==='Fernkämpfer'||n===10&&i>=5)reihe='back';}
   else if(art==='dog'){ // wie dog() in arena-challenges.js (dort nicht ausgeführt): Rasse nach Stufe, frisch gewürfelt, Istwerte bis zum Kampfwert strecken
    var B=DOG.BREEDS,qq=cl((kw-33)/14,-1,6),pool=B.filter(function(b){return Math.abs(DOG.targetQ(b.soll)-qq)<=1.2;}),b=pick(pool.length?pool:B);
    daten=DOG.create(b.id,Math.floor(r()*4294967295));
    for(var j=0;j<8;j++){var jetzt=DOG.kw(daten,false);if(Math.abs(jetzt-kw)<1.5)break;var f=cl(Math.pow(kw/jetzt,.9),.6,1.6);
     for(var k in daten.stats)daten.stats[k]=cl(Math.round(daten.stats[k]*f),3,99);for(k in daten.caps)daten.caps[k]=Math.max(daten.caps[k],daten.stats[k]);}}
   else{ // wie lionGroup: Löwenstärke aus der Gruppenstärke eines gleich starken Menschen
    var E=Math.pow(kw/30,P.gamma),score=cl(Math.pow(E/P.cl,1/P.gl),.08,2.4);daten=CH.lion(r,{score:score});}
   var einheit={kind:art};einheit[FELD[art]]=daten;
   L.push({reihe:reihe,kaempfer:{id:seite[0]+(i+1),name:daten.name||'?',art:art,herkunft:{art:'labor',ortId:null,name:'Kampf-Labor (Testkämpfer)'},geburtsort:null,
    kw:Math.round(CH.kw(einheit)*10)/10,rolle:art==='human'?daten.role:(art==='dog'?daten.breedName:daten.epithet)||'',g:JSON.parse(JSON.stringify(daten))}});}
  out[seite]=L;});
 return out;};

// ---------- G9c1: Sklavenmarkt (Thomas 17.11.2026: genau so ausgewürfelt wie in 1.0) ----------
// Wie trader.js stock() in 1.0: je Kandidat makeGladiator(0), danach special.roll (besondere.js: ab und zu Klein-/Riesenwuchs). 1.0 bleibt unverändert;
// besondere.js wird erst beim ersten Würfeln geladen und ändert an der Kampfrechnung nichts. MG.s.rng kommt aus dem Wunsch (Weltseed und Spieltag),
// Math.random (besondere.js, Kennungen) bleibt wie in 1.0 frei. wunsch: {seed, n:1–64}. Ergebnis: Liste fertiger 1.0-Gladiatoren (Kopien).
KK.ZUSATZ_MARKT='besondere';
KK.wuerfle=function(w){vorbereiten();if(!G.MG.special&&imWorker)importScripts('../'+KK.ZUSATZ_MARKT+'.js?v='+v);
 var M=G.MG,n=Math.max(0,Math.min(64,w.n|0)),out=[];M.s.rng=(w.seed>>>0)||1;
 for(var i=0;i<n;i++){var g=M.makeGladiator(0);out.push(JSON.parse(JSON.stringify(M.special?M.special.roll(g):g)));}
 return out;};

// ---------- G9c2: Kandidatenkarte (Thomas 17.11.2026: wie 1.0) ----------
// Liest die Gladiatoren nur mit den unveränderten 1.0-Teilen: barracks.js info/analysis (Kampfwert, Talentstufe, Klassen, Plus/Minus), buy-odds.js
// (Seltenheit, erst beim ersten Aufruf geladen) und das Porträt aus arena.js renderPortrait auf einer OffscreenCanvas (ohne OffscreenCanvas, z. B. in Node:
// kein Bild). Verbraucht keinen Spielzufall und schreibt nichts. Texte bleiben deutsch (1.0), das Spiel übersetzt sie mit sprache/handel-en.json.
// wunsch: {lot:[g|null …]}. Ergebnis: {karten:[…|null], bilder:[ImageBitmap|null …]}
KK.ZUSATZ_KARTE='buy-odds';
var LOWKEYS=['tactics','strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','teamwork','experience'];
KK.karten=function(w){vorbereiten();var M=G.MG,B=M.barracks,rng=M.s.rng;try{return karten(w,M,B);}finally{M.s.rng=rng;}};      // 1.0 würfelt beim Lesen teils mit MG.s.rng: danach zurücksetzen
function karten(w,M,B){
 if(!M.buyOdds&&imWorker){try{importScripts('../'+KK.ZUSATZ_KARTE+'.js?v='+v);}catch(e){}}
 var karten=[],bilder=[];
 (w.lot||[]).forEach(function(g){if(!g){karten.push(null);bilder.push(null);return;}
  var d=B.info(g),an=B.analysis(g,d),o=M.buyOdds?M.buyOdds.human(g):null,klein=function(x){return {g:x.group,m:x.m,text:x.text};};
  var tief=Object.keys(g.stats||{}).filter(function(k){return LOWKEYS.indexOf(k)>=0;}).sort(function(a,b){return g.stats[a]-g.stats[b];}).slice(0,2);
  karten.push({id:g.id,name:g.name,alter:g.age|0,groesse:g.height|0,gewicht:g.weight|0,wuchs:g.stature||'',traits:(g.traits||[]).slice(),
   talent:d.talent,stufe:d.tier.level,stufeName:d.tier.name,kw:d.kw,best:d.best,
   klassen:M.roles.map(function(r){var c=d.classes[r];return {rolle:r,ist:Math.round(c.ist),pot:Math.round(c.pot),waffe:(M.weaponDefs.find(function(x){return x.id===c.weapon;})||{}).name||c.weapon,wpot:Math.round(c.weaponPot)};}),
   plus:an.plus.slice(0,3).map(klein),minus:an.minus.slice(0,2).map(klein),tief:tief,
   odds:o?{atLeast:o.atLeast,better:o.better}:null});
  var bild=null;if(typeof G.OffscreenCanvas==='function'){try{var c=new G.OffscreenCanvas(80,100);M.renderPortrait(c,g,{unarmored:true});bild=c.transferToImageBitmap?c.transferToImageBitmap():null;}catch(e){bild=null;}}
  bilder.push(bild);});
 return {karten:karten,bilder:bilder};};

// ---------- G9d3: Arenakampf „nur Ergebnis“ (Thomas 17.11.2026) ----------
// Genau wie der angesehene Kampf im Kampffenster (aufstellung-ui.js fight() im Spielmodus), nur ohne Bildschirm: dieselbe Gruppe, dasselbe Angebot, derselbe Seed,
// Aufstellung mit A.place, Anführer ab 5 Kämpfern (outside-leader.js attachArena), Messung mit A.tracker (Gelübde, Held, Ruhm), Bewertung A.judge, danach dasselbe
// wie settle() der Aufstellung (Ruhm, Gefallene, Kampfbuch). Gerechnet wird mit der unveränderten 1.0-Engine wie im Aufstellungs-Worker (aufstellung-worker.js).
// Die zusätzlichen 1.0-Dateien werden erst beim ersten Arenakampf geladen und ändern an den anderen Kämpfen nichts (der Anführer greift nur, wenn er angehängt ist).
// wunsch: {id, seed, kader:[g …], auf (Aufstellung, Format S.aufstellung), offer, heute}. Ergebnis wie die Nachricht „ergebnis“ des Kampffensters (Modus kampf),
// dazu spekt (Spektakel) und ruhmMul (Ruhmfaktor) aus A.judge für die Tickets, kills/ursache je Einheit für den Ergebnisbericht.
KK.ZUSATZ_ARENA=['arena-calibration','arena-challenges','aufstellung-core','outside-leader'];
function zusatzArena(){if(imWorker){if(!G.ARENA_CALIBRATION)importScripts('../arena-calibration.js?v='+v);zusatz();if(!G.Aufstellung)importScripts('../aufstellung-core.js?v='+v);
  if(!(G.MG&&G.MG.outsideLeader))importScripts('../outside-leader.js?v='+v);}
 if(!G.Aufstellung)throw new Error('aufstellung-core.js fehlt');
 if(!G.AT3LA){if(KK.ladeLA)KK.ladeLA();else if(imWorker)importScripts('loewe-arena.js?v='+v);}if(G.AT3LA)G.AT3LA.start();}      // L3b2: Kampfwert gebuchter Löwen (A.kw, A.tracker)
// L3: arena-beasts.js mischt seine Zähler in den eigenen Zufall des Abreißens (L1) und Gesichtabziehens (L4a); je Kampf auf null, sonst wäre ein gleicher
// Auftrag mit Löwen nach einem anderen Kampf anders (Gleichheitsprobe, „nur Ergebnis“)
function l3Null(){var BZ=G.Beasts;if(BZ){if(BZ.stats)BZ.stats={tears:0,snaps:0,rolls:0};if(BZ.skStats)BZ.skStats={flays:0,snaps:0,blocked:0,starts:0};}}
KK.l3Null=l3Null;
KK.arena=function(w){
 vorbereiten();zusatzArena();loewe([w.offer&&w.offer.enemy]);l3Null();
 var M=G.MG,S=M.s,A=G.Aufstellung,AN=G.AN,altZufall=Math.random,z=(w.seed>>>0)^0x9e3779b9,altRoster=S.roster,altBau=S.buildings;S.buildings=KK.lernBau(altBau,w.lern);
 var st=JSON.parse(JSON.stringify(w.auf||{}));['lineup','vows','fallen','log'].forEach(function(k){if(!Array.isArray(st[k]))st[k]=[];});if(typeof st.fame!=='number')st.fame=0;if(st.hero===undefined)st.hero=null;
 S.roster=(w.kader||[]).map(function(g){g=JSON.parse(JSON.stringify(g));g.enemy=false;return g;});S.day=(w.heute|0)+1;S.rng=(w.seed>>>0)||1;S.battle=null;
 var GG=function(id){return S.roster.find(function(g){return g.id===id;});};
 var VOR={};S.roster.forEach(function(g){VOR[g.id]=g;});var GV=function(id){return GG(id)||VOR[id]||null;};      // K0: 1.0 nimmt Tote nach dem Kampf aus dem Kader; ihre Daten kommen aus VOR
 var fit=function(g){try{return M.lineupEligibility?M.lineupEligibility(g):M.army&&M.army.eligibility?M.army.eligibility(g):{ok:!g.dead,causes:[]};}catch(e){return {ok:!g.dead,causes:[]};}};
 try{
  var L=st.lineup.filter(function(x){return GG(x.id);}).map(function(x){var g=GG(x.id);return {id:g.id,g:g,kw:A.kw(g),role:g.role,slot:{row:x.row,lane:x.lane}};});
  if(!L.length)return {auftrag:w.id,arena:1,fehler:'nobody'};
  var bad=L.filter(function(x){return !fit(x.g).ok;});if(bad.length)return {auftrag:w.id,arena:1,fehler:'unfit',name:bad[0].g.name};
  var o=JSON.parse(JSON.stringify(w.offer)),kwBefore={};L.forEach(function(x){kwBefore[x.id]={kw:x.kw,role:x.role};});
  Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;
  var b=AN.build(A.spec(L,o,false));b.league=0;A.place(b,L);S.battle=b;var bid=KK.letzteKennung;KK.letzteKennung=null;KK.letzteSpec=null;
  b.aufForm=true;try{var LD=M.outsideLeader;if(LD&&LD.attachArena){b.neu=false;try{LD.attachArena(b,{leaderId:S.arenaLeaderId});}finally{b.neu=true;}}}catch(e){}
  var T=A.tracker(b,L,o,{vows:st.vows,hero:st.hero,fame:st.fame}),out=null;AN.listeners.push(function(x){out=x;});
  var dt=1/60,limit=Math.ceil((AN.TMAX+60)/dt)+5400,n=0;while(S.battle&&!out&&n<limit){M.fixedStep(dt);n++;T.tick();}
  if(!out){out=AN.outcome(b,-1);out.stuck=true;}
  var r=T.done(out);S.battle=null;S.records=[];S.inventory=[];
  // wie settle() in aufstellung-ui.js
  st.fame=Math.max(-50,Math.min(150,st.fame+r.fameDelta));
  r.units.filter(function(u){return u.team===0;}).forEach(function(u){var g=GV(u.key);
   if(g){g.auf=g.auf||{};g.auf.fights=(g.auf.fights||0)+1;g.auf.kills=(g.auf.kills||0)+(u.kills||0);}
   if(u.dead||(g&&g.dead)){st.fallen.push({name:u.name,kw:(kwBefore[u.key]||{}).kw||0,role:(kwBefore[u.key]||{}).role||'',day:S.day||1,cause:u.cause});if(st.hero===u.key)st.hero=null;}});
  st.lineup=st.lineup.filter(function(x){return GG(x.id)&&!GG(x.id).dead;});st.log.push({day:S.day||1,label:o.label,skulls:o.skulls,won:r.won,gold:r.gold});if(st.log.length>60)st.log.shift();
  var ersetze=function(x){if(!x)return null;var t=JSON.stringify(x);return JSON.parse(bid?t.split(JSON.stringify(bid)).join(JSON.stringify('at3:'+w.id)):t);};
  return {auftrag:w.id,arena:1,praemie:Math.max(0,Math.round(+r.gold||0)),gewonnen:r.won?1:0,auf:st,angesehen:false,spekt:+r.spect||0,ruhmMul:+r.fameMul||1,
   sieger:out.winner,zeit:out.time,einheiten:out.units.map(function(u){return {key:String(u.key),art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
    verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',g:u.team===0?ersetze(GV(u.key)):null};})};
 }finally{Math.random=altZufall;S.battle=null;S.roster=altRoster;S.buildings=altBau;}};
// B4: Gebäudestufen von 1.0 (+3 % Lerntempo je Stufe, data.js) für Training Yard und Armoury; ohne lern unverändert
KK.lernBau=function(alt,lern){var b={};for(var k in alt)b[k]=alt[k];if(lern)['training','strength','endurance','weapons','archery'].forEach(function(k){if(lern[k])b[k]=Math.max(b[k]|0,1);});return b;};

// ---------- LB1a (LUDUSBAU_FAHRPLAN.md): Übungskämpfe im Trainingskeller ----------
// Echte 1.0-Kämpfe ohne Bildschirm, je zwei Trainierende, auf isolierten Kopien (AN.build + M.fixedStep wie AN.headlessRun). Übernommen wird nur das Gelernte:
// a.learning aus learn() im Kampf, dazu das 1.0-Rundum-Training nach dem Kampf (M.applyLearningBonus), mal faktor (Vorschlag 0,5), bis zur Obergrenze (caps).
// Verletzungen, Blut, Erschöpfung, Ausrüstung, Ruhm und Moral der Kopien verfallen, niemand stirbt. Paare nach 1.0-Kampfwert (barracks.info), Stärkste zuerst;
// bei ungerader Zahl kämpft der Letzte noch einmal gegen seinen Vordermann, nur er lernt daraus. Spielzufall (MG.s.rng, Math.random) wird danach zurückgesetzt.
// wunsch {seed, faktor, budget (ms), gs:[{pid, g}], paare (aus dem ersten Aufruf), ab} → {paare:[[pidA, pidB, nurA]], kw:{pid}, ab (nächstes Paar), erg:[…], ms}
// erg je Paar: {a, b, nur, sieger (pid oder 0), zeit, haengt, lern:{pid:{pfad:[vorher, nachher, obergrenze]}}, caps:{pid: caps, nur wenn dem Original fehlend}}
KK.uebung=function(w){
 vorbereiten();var M=G.MG,S=M.s,AN=G.AN,now=function(){return (G.performance||Date).now();},t0=now(),alt={rng:S.rng,battle:S.battle},altZufall=Math.random;
 var gs=(w&&w.gs)||[],nach={},kw={},f=Math.max(0,Math.min(1,w.faktor==null?.5:+w.faktor)),budget=Math.max(0,w.budget==null?2000:+w.budget),sek=Math.max(5,Math.min(G.AN.TMAX,w.sek==null?KK.UEB_SEK:+w.sek)),erg=[];
 gs.forEach(function(e){if(e&&e.g)nach[e.pid]=e.g;});
 try{
  var paare=w.paare;if(!paare){var L=gs.filter(function(e){return e&&e.g&&!e.g.dead;}).map(function(e){var k=0;try{k=+M.barracks.info(e.g).kw||0;}catch(x){}kw[e.pid]=Math.round(k*10)/10;return {pid:e.pid,kw:k};});
   L.sort(function(a,b){return b.kw-a.kw||a.pid-b.pid;});paare=[];for(var i=0;i+1<L.length;i+=2)paare.push([L[i].pid,L[i+1].pid,0]);if(L.length>1&&L.length%2)paare.push([L[L.length-1].pid,L[L.length-2].pid,1]);}
  var ab=Math.max(0,w.ab|0);
  for(;ab<paare.length;ab++){if(erg.length&&now()-t0>budget)break;erg.push(uebKampf(paare[ab],nach,f,((w.seed>>>0)^Math.imul(ab+1,0x9e3779b1))>>>0,M,S,AN,sek));}
  return {paare:paare,kw:kw,ab:ab,erg:erg,ms:Math.round((now()-t0)*10)/10};}
 finally{Math.random=altZufall;S.rng=alt.rng;S.battle=alt.battle;S.records=[];S.inventory=[];KK.letzteSpec=null;KK.letzteKennung=null;}};
KK.UEB_SEK=60;
function uebKampf(p,nach,f,seed,M,S,AN,sek){
 var ga=nach[p[0]],gb=nach[p[1]],r={a:p[0],b:p[1],nur:p[2]|0,sieger:0,punkte:0,zeit:0,lern:{},caps:{}};if(!ga||!gb)return r;
 var kop=function(g){g=JSON.parse(JSON.stringify(g));g.enemy=false;return g;},z=seed^0x9e3779b9;
 S.rng=seed||1;Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 l3Null();M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;
 var b=AN.build({blue:[{kind:'human',key:'a',g:kop(ga),row:'front'}],red:[{kind:'human',key:'b',g:kop(gb),row:'front'}],title:'Training',small:true});KK.letzteSpec=null;KK.letzteKennung=null;
 S.battle=b;var out=null,hoer=function(o){out=o;};AN.listeners.push(hoer);
 var dt=1/60,limit=Math.ceil(sek/dt),n=0;while(S.battle&&!out&&n<limit){M.fixedStep(dt);n++;}
 if(!out){out=AN.outcome(b,-1);r.ende=1;}var hi=AN.listeners.indexOf(hoer);if(hi>=0)AN.listeners.splice(hi,1);S.battle=null;
 var hp=function(t){var u=out.units.filter(function(u){return u.team===t;})[0];return u&&!u.dead&&!u.down?+u.health||0:-1;};
 r.sieger=out.winner===0?p[0]:out.winner===1?p[1]:hp(0)>hp(1)+.5?p[0]:hp(1)>hp(0)+.5?p[1]:0;r.punkte=out.winner!==0&&out.winner!==1?1:0;r.zeit=out.time;
 b.actors.forEach(function(a){var pid=a.unitKey==='a'?p[0]:a.unitKey==='b'?p[1]:null;if(pid==null||(r.nur&&pid!==p[0]))return;
  try{M.applyLearningBonus(a);}catch(x){}
  var orig=nach[pid],L=a.learning||{},cp=a.g.caps||{},o={},da=false;if(!orig)return;
  for(var pfad in L){var m=+L[pfad];if(!(m>0)||pfad==='stats:morale')continue;var i=pfad.indexOf(':'),gr=pfad.slice(0,i),k=pfad.slice(i+1),v,c;
   try{v=M.learningValue(orig,gr,k);c=gr==='body'?(cp.body&&cp.body[k.split('.')[0]]||{})[k.split('.')[1]]:(cp[gr]||{})[k];}catch(x){continue;}
   if(!Number.isFinite(v)||!(c>0))continue;var neu=Math.min(c,v+f*m);if(neu>v){o[pfad]=[v,neu,c];da=true;}}
  if(da)r.lern[pid]=o;if(!orig.caps&&a.g.caps)r.caps[pid]=JSON.parse(JSON.stringify(a.g.caps));});
 return r;}

// ---------- G9d3: tägliche Heilung wie 1.0 (Thomas 17.11.2026: „Heilen wie 1.0“) ----------
// Ruft den unveränderten Tageswechsel aus data.js (KK.tagRoh, siehe KK.lade) für die übergebenen Gladiatoren auf. Was der Tageswechsel sonst noch anfasst
// (Markt, Sponsor, Verkäufe, Haushalt), ist für diese Dauer abgeschaltet und wird danach zurückgesetzt. Spital (hospital 1) nur mit fertiger Infirmary (w.spital, B4), keine Behandlung.
// wunsch {tag (AT3-Spieltag), tage (1–30), gs:[g …]} → [{g, hp (Gesundheit 0–100 wie 1.0 health), ruht (schwer verletzt nach den Kasernenregeln aus 1.0)}]
// Schwer verletzt = 1.0 M.army.eligibility meldet eine Verletzungsursache (Körperteil, Gesundheit, Schwere, Blutung, Bruch); Erschöpfung, Reserve usw. zählen nicht.
var NICHT_VERLETZT=/Erschöpfung|Reserve|geschont|Schmiedelehre|nicht aktiv/;
KK.verletzt=function(g){var M=G.MG;try{var e=M.army&&M.army.eligibility?M.army.eligibility(g):{ok:true,causes:[]};return (e.causes||[]).some(function(c){return !NICHT_VERLETZT.test(c);});}catch(e){return false;}};
KK.heile=function(w){
 vorbereiten();if(!KK.tagRoh)throw new Error('Tageswechsel aus data.js fehlt');
 var M=G.MG,S=M.s,tage=Math.max(1,Math.min(30,w.tage|0)),alt={roster:S.roster,day:S.day,lastMarket:S.lastMarket,sponsor:S.sponsor,battle:S.battle,rng:S.rng},cs=M.chargeSold,hd=M.householdDay,hosp=S.buildings.hospital;
 try{S.buildings.hospital=w.spital?1:0;M.chargeSold=null;M.householdDay=null;S.battle=null;S.sponsor=null;S.day=Math.max(0,(w.tag|0)-tage);S.lastMarket=S.day+1e9;
  S.roster=(w.gs||[]).map(function(g){return JSON.parse(JSON.stringify(g));});KK.tagRoh(tage);
  return S.roster.map(function(g){return {g:g,hp:Math.max(0,Math.min(100,Math.round(M.health(g)))),ruht:g.dead?0:KK.verletzt(g)?1:0};});}
 finally{S.buildings.hospital=hosp;M.chargeSold=cs;M.householdDay=hd;S.roster=alt.roster;S.day=alt.day;S.lastMarket=alt.lastMarket;S.sponsor=alt.sponsor;S.battle=alt.battle;S.rng=alt.rng;}};

// ---------- K0: Medicus wie 1.0 (Thomas 18.11.2026: Stufen und Kosten wie 1.0, Gebäude am festen Platz, keine Automatik) ----------
// Unverändertes treat() und medicalCost() aus data.js: Stufe 1 „Medicus“, 2 „Premium“, 3 „Special care“ (medic.js TIER), danach heilt der Tageswechsel (KK.heile)
// vier Tage schneller wie in 1.0. Ohne Spital und ohne Medicus-Ausbau (buildings.hospital/medic = 0). Gold und Speichern von 1.0 sind dabei abgeschaltet.
// wunsch {gs:[g …]} → [{id, kosten:[k1,k2,k3], hp, ruht, laeuft (Stufe der laufenden Behandlung, 0 = keine), tage (Resttage)}]
// wunsch {gs:[g], tier 1–3} → {g, kosten, hp, ruht}
KK.behandle=function(w){
 vorbereiten();var M=G.MG,S=M.s,alt={roster:S.roster,gold:S.gold,stats:S.stats,batch:M.batchSaving,hosp:S.buildings.hospital,med:S.buildings.medic};
 try{M.batchSaving=true;S.buildings.hospital=0;S.buildings.medic=0;
  var gs=(w.gs||[]).map(function(g){return JSON.parse(JSON.stringify(g));});S.roster=gs;
  if(!w.tier)return gs.map(function(g){return {id:String(g.id),kosten:[1,2,3].map(function(t){return M.medicalCost(g,t);}),hp:Math.max(0,Math.min(100,Math.round(M.health(g)))),
   ruht:KK.verletzt(g)?1:0,laeuft:g.healing&&g.healing.days>0?g.healing.tier|0:0,tage:g.healing?g.healing.days|0:0};});
  var g=gs[0],t=w.tier|0;if(!g||t<1||t>3)throw new Error('Behandlung: Gladiator oder Stufe fehlt');
  var k=M.medicalCost(g,t);S.gold=k+1;S.stats={spent:0};M.treat(g.id,t);
  return {g:g,kosten:k,hp:Math.max(0,Math.min(100,Math.round(M.health(g)))),ruht:KK.verletzt(g)?1:0};}
 finally{S.roster=alt.roster;S.gold=alt.gold;S.stats=alt.stats;M.batchSaving=alt.batch;S.buildings.hospital=alt.hosp;S.buildings.medic=alt.med;}};

// F1a (Thomas 18.11.2026): Kartenfiguren wie 2.0 für das Musterblatt im Master-Editor. figurbild.js und at3-64.js erst beim ersten Auftrag laden.
// wunsch {seed, n, besucher, palette} → siehe figurbild.js. Verbraucht keinen Spielzufall (MG.s.rng wird zurückgesetzt).
KK.figuren=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);if(!G.AT3Figurbild)importScripts('figurbild.js?v='+v);}
 return G.AT3Figurbild.figuren(G.MG,G.AT3_64,w||{});};

// F1b (Thomas 18.11.2026): Kartenblätter der Personen fürs Spiel (AT3-64). wunsch {gs:[{pid,g}], lasten, palette} → siehe figurbild.js karte
KK.kfiguren=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);if(!G.AT3Figurbild)importScripts('figurbild.js?v='+v);}
 return G.AT3Figurbild.karte(G.MG,G.AT3_64,w||{});};

// F1c (Thomas 18.11.2026): Nahblätter (volle 1.0-Figur, AT3-64) für die Zoomstufe 2×. wunsch wie kfiguren → siehe figurbild.js nahKarte
KK.knah=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);if(!G.AT3Figurbild)importScripts('figurbild.js?v='+v);}
 return G.AT3Figurbild.nahKarte(G.MG,G.AT3_64,w||{});};

// N12i1c1 (Thomas 01.12.2026): Sitzbilder der Besuchertypen (ganze Sitzpose aus derselben Figur, sitzbild.js). wunsch {btypen, bseed, stufen, vh, palette}
KK.ksitz=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);if(!G.AT3Figurbild)importScripts('figurbild.js?v='+v);if(!G.AT3Sitzbild)importScripts('sitzbild.js?v='+v);}
 return G.AT3Sitzbild.karte(G.MG,G.AT3_64,G.AT3Figurbild,w||{});};

// N12k2c2: Blätter der Rennhunde (1.0-Hundezeichnung, AT3-64, hundblatt.js). wunsch {hunde:[{id, seed, stufe}], palette}
KK.hblatt=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);if(!G.AT3Hundblatt)importScripts('hundblatt.js?v='+v);}
 return G.AT3Hundblatt.karte(KK,G.AT3_64,w||{});};

// L3b3 (LOEWE_FAHRPLAN.md): Bild der Wildlöwen (Massai-Löwe der neuen Katze, Löwe und Löwin, rechts und links, AT3-64, loewenblatt.js). wunsch {palette}
KK.lblatt=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);if(!G.KATZE)importScripts('../katze.js?v='+v);if(!G.KATZE.COATS||!G.KATZE.COATS.ocelot)importScripts('../katze-koepfe.js?v='+v);
 if(!G.AT3Loewenblatt)importScripts('loewenblatt.js?v='+v);}return G.AT3Loewenblatt.blatt(G.AT3_64,w||{});};

// T4 (Tierkatalog): Bilder der Wildtiere aus den 1.0-Zeichnern Bär, Katze, Hund/Wolf (wildblatt.js), Zeichner erst bei Bedarf geladen. wunsch {arten:[{id, datei, sorte}], palette}
KK.wblatt=function(w){vorbereiten();if(imWorker){if(!G.AT3_64)importScripts('at3-64.js?v='+v);var L=(w&&w.arten)||[],da=function(n){return L.some(function(e){return e.datei===n})};
 if(da('katze')){if(!G.KATZE)importScripts('../katze.js?v='+v);if(!G.KATZE.COATS||!G.KATZE.COATS.ocelot)importScripts('../katze-koepfe.js?v='+v);}
 if(da('baer')){if(!G.BAER)importScripts('../baer.js?v='+v);if(!G.BAER.COATS||!G.BAER.COATS.brown)importScripts('../baer-koepfe.js?v='+v);}
 if(!G.AT3Wildblatt)importScripts('wildblatt.js?v='+v);}return G.AT3Wildblatt.blatt(G.AT3_64,w||{});};

// N9c (Rangordnung): Gesicht und ganze Figur der Stadtleute für ihr Profil. Gladiator aus stadtfigur.js gladiator (ohne Aussehen), Aussehen aus 1.0 ensureIdentity
// über die feste Kennung (wie das Musterblatt F1a), Kleidfarbe je Stand; Gesicht mit arena.js renderPortrait (80 × 100, wie die Kandidatenkarte G9c2), Figur mit
// renderSimpleFigure (einfache 1.0-Figur wie F1, 48 × 84, stehend). Verbraucht keinen Spielzufall. wunsch {gs:[g …]} (höchstens 4) → {bilder:[{gesicht, figur}|null …], ms}
// GS1: g.talent (stadtfigur.js) wird hier zum Talent der Figur (g.potential), das Gesicht folgt damit derselben 1.0-Regel wie die Kandidatenkarte; unten links das
// Talent-Abzeichen aus 1.0 (talent-tags.js, Farbe je Stufe). Ohne g.talent (?gs1=0) wie N9c.
KK.TALENTFARBE=['#6f7774','#7d8580','#8f9a8f','#a3b58c','#88baa6','#7fb1d6','#dfb66d','#f0c46a','#c79cf0','#ff7a6a'];
function talentMarke(c,T,M){var k=c.getContext('2d'),s='T'+T,f=KK.TALENTFARBE[Math.max(1,Math.min(10,M.barracks.tierOf(T).level))-1];k.save();k.setTransform(1,0,0,1,0,0);k.font='bold 12px monospace';k.textBaseline='middle';k.textAlign='left';
 var b=Math.ceil(k.measureText(s).width)+6;k.globalAlpha=1;k.fillStyle='#14100c';k.fillRect(2,83,b,15);k.strokeStyle=f;k.lineWidth=1;k.strokeRect(2.5,83.5,b-1,14);k.fillStyle=f;k.fillText(s,5,91);k.restore();}
// Person → 1.0-Figur mit Aussehen, Kleidfarbe und Talent (gemeinsam für Minibild und Nahaufnahme: immer dieselbe Person)
function leuteFigur(g0,M){var g=JSON.parse(JSON.stringify(g0)),tuch=g.tuch,tal=g.talent;delete g.tuch;delete g.talent;if(tal!=null)g.potential=tal;delete g.appearance;M.ensureIdentity&&M.ensureIdentity(g);g.appearance=Object.assign({},g.appearance||{},tuch?{cloth:tuch}:{});return {g:g,tal:tal};}
KK.leutebild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[];
 try{(w&&w.gs||[]).slice(0,4).forEach(function(g0){if(!g0||typeof G.OffscreenCanvas!=='function'){aus.push(null);return;}
  try{var f0=leuteFigur(g0,M),g=f0.g,tal=f0.tal,pb=null;
   // PB1: einfache Fassung im Minibild (portraitbild.js): Kleidfarbe nach Stand, Hintergrundton, Kopfbedeckung grob; ?pb1=0 bzw. ohne Katalog wie vorher
   if(!G.AT3PORTRAIT&&imWorker)try{importScripts('portraitbild.js?v='+v)}catch(e){}if(G.AT3PORTRAIT)try{pb=G.AT3PORTRAIT.miniVorher(g,w)}catch(e){pb=null}
   var c1=new G.OffscreenCanvas(80,100);M.renderPortrait(c1,g,{unarmored:true});if(pb)try{G.AT3PORTRAIT.miniNachher(c1,pb)}catch(e){}if(tal!=null)talentMarke(c1,tal,M);
   // PV0: ganze Figur mit Kleid-, Hut- und Akzentfarbe der Variante (dieselbe Wahl wie die Karte); ohne Variante wie vorher
   var kv=pb&&pb.karte,gf=kv?G.AT3PORTRAIT.karteG(g,kv):g,c2=new G.OffscreenCanvas(48,84),k=c2.getContext('2d',{willReadFrequently:!!kv});M.renderSimpleFigure(k,{g:gf,team:0,ownCloth:true,x:24,y:78,z:0,a:0,energy:100,ammo:0,index:0,baseX:0,baseY:0,state:'idle',moveSpeed:0,phase:0});
   if(kv&&kv.akzent)try{G.AT3PORTRAIT.akzent(k,48,84,gf.appearance.cloth,kv.akzent,(g.height||180)/180)}catch(e){}
   aus.push({gesicht:c1.transferToImageBitmap(),figur:c2.transferToImageBitmap(),haut:g.appearance.skin||'',tuch:g.appearance.cloth||''});}catch(e){aus.push(null);}});}
 finally{M.s.rng=rng;}
 return {bilder:aus,ms:(G.performance||Date).now()-t0};};
// SF5 (SPIELFELD_FAHRPLAN.md): Bildstreifen der eigenen Gladiatoren für Spielfeld 4.0 (ludus/leute.js) mit dem Zeichner des 1.0-Spielfelds (renderLudusActors, Faktor 0,6,
// Ausrüstung sichtbar). Je Gladiator ein Bild: Spalten gehen 0–7, stehen 8, sitzen 9 (aus „stehen“: Oberschenkel zum Betrachter gestaucht wie sitzbild.js), umschauen 10–11,
// trainieren 12–15; Zeile 0 nach rechts, Zeile 1 nach links; Fußpunkt (AX, AY) je Zelle. wunsch {gs:[{id, g}] (höchstens 4)} → {bilder:[{id, bild, cw, ch, ax, ay, n}|null …], ms}.
// Verbraucht keinen Spielzufall. Notausschalter ?sf5=0 (leute.js fragt dann nicht).
var LB={CW:68,CH:92,AX:34,AY:86,N:16};KK.LUDUSBILD=LB;
KK.ludusbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[],P=Math.PI;
 try{(w&&w.gs||[]).slice(0,4).forEach(function(e){if(!e||!e.g||typeof G.OffscreenCanvas!=='function'){aus.push(null);return;}
  try{var g=JSON.parse(JSON.stringify(e.g)),c=new G.OffscreenCanvas(LB.CW*LB.N,LB.CH*2),k=c.getContext('2d'),e2=.6*Math.max(140,Math.min(215,g.height||180))/180,
    base={g:g,team:0,ammo:0,energy:100,index:0,baseX:0,baseY:0,down:false,fallSide:-1,id:'l4-'+e.id,cool:0},sitzH=0;
   var zelle=function(col,dir,x){k.save();k.beginPath();k.rect(col*LB.CW,dir*LB.CH,LB.CW,LB.CH);k.clip();k.translate(col*LB.CW+LB.AX,dir*LB.CH+LB.AY);
    try{M.renderLudusActors(k,[Object.assign({},base,{x:0,y:0,a:dir?P:0,state:'idle',moveSpeed:0,phase:0},x)]);}catch(err){}k.restore();};
   for(var d=0;d<2;d++){for(var f=0;f<8;f++)zelle(f,d,{state:'move',moveSpeed:40,phase:f/8*2*P});zelle(8,d,{});
    zelle(10,d,{phase:1.3,a:d?P-1:1});zelle(11,d,{phase:2.6,a:d?P+.35:-.35});
    // trainieren mit der eigenen Waffe aus Holz wie der Übungshof von 1.0 (practice-yard.js trainingWood); wer keine hat, bekommt ein Holzschwert (nur im Bild)
    var gw=JSON.parse(JSON.stringify(g)),ew=gw.enemyGear||(gw.enemyGear={weapon:null,secondary:null,shield:null,armor:{}}),wf=M.gear(g,'weapon');
    ew.weapon=Object.assign({},wf||{id:'l4-holz',kind:'weapon',def:'gladius',q:0,durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0}},{blood:0,trainingWood:true});
    [{state:'guard'},{state:'attack',swingKind:'slash',swing:.15},{state:'attack',swingKind:'slash',swing:.45},{state:'attack',swingKind:'slash',swing:.8}].forEach(function(x,i){x.g=gw;x.closeCombat=true;zelle(12+i,d,x);});
    // sitzen: Hüfte 26, Knie 13 Einheiten über dem Fuß (wie sitzbild.js); Oberkörper sinkt, Oberschenkel auf 30 % gestaucht, Unterschenkel bleiben
    var sx=8*LB.CW,sy=d*LB.CH,dx=9*LB.CW,hy=Math.round(LB.AY-26*e2),ky=Math.round(LB.AY-13*e2),T=ky-hy,q=Math.max(1,Math.round(T*.3)),ab=T-q;sitzH=LB.AY-(hy+ab);
    k.drawImage(c,sx,sy,LB.CW,hy,dx,sy+ab,LB.CW,hy);k.drawImage(c,sx,sy+hy,LB.CW,T,dx,sy+hy+ab,LB.CW,q);k.drawImage(c,sx,sy+ky,LB.CW,LB.CH-ky,dx,sy+ky,LB.CW,LB.CH-ky);}
   aus.push({id:e.id,bild:c.transferToImageBitmap(),cw:LB.CW,ch:LB.CH,ax:LB.AX,ay:LB.AY,n:LB.N,sitz:sitzH});}catch(err){aus.push(null);}});}
 finally{M.s.rng=rng;}
 return {bilder:aus,ms:(G.performance||Date).now()-t0};};
// GS3a: ein Bild der sprechenden Nahaufnahme (nahaufnahme.js, 1.0 face-shots.js, beides erst beim ersten Bild geladen). wunsch {id, g (nur beim ersten Mal), t, talk, mood, yaw}
// → {bild, ms} oder {fehlt:true}, wenn der Kern die Person (noch) nicht kennt. Merkt die letzten 4 Personen, verbraucht keinen Spielzufall.
var NAHG=new Map();
KK.nahbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now();
 try{if(w.g){NAHG.delete(w.id);NAHG.set(w.id,leuteFigur(w.g,M).g);if(NAHG.size>4)NAHG.delete(NAHG.keys().next().value);}var g=NAHG.get(w.id);if(!g)return {fehlt:true};
  if(!G.AT3NAHKERN)importScripts('nahaufnahme.js?v='+v);
  return {bild:G.AT3NAHKERN.male(M,g,w,function(){importScripts('../face-shots.js?v='+v);}),ms:(G.performance||Date).now()-t0};}
 finally{M.s.rng=rng;}};

if(imWorker){
 G.onmessage=function(e){var d=e.data;if(d.art==='ksitz'){try{var r=KK.ksitz(d.wunsch),tr=[];r.blaetter.forEach(function(x){['s1','s2','s4','vh'].forEach(function(k){if(x[k])tr.push(x[k].p64.buffer)})});G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // N12i1c1
  if(d.art==='hblatt'){try{var r=KK.hblatt(d.wunsch),tr=[];r.blaetter.forEach(function(x){if(x.p64)tr.push(x.p64.buffer)});G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // N12k2c2
  if(d.art==='lblatt'){try{var rl=KK.lblatt(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rl},rl.bilder.map(function(x){return x.p64.buffer}));}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // L3b3
  if(d.art==='wblatt'){try{var rw=KK.wblatt(d.wunsch),tw=[];rw.blaetter.forEach(function(x){(x.bilder||[]).forEach(function(b){tw.push(b.p64.buffer)})});G.postMessage({nr:d.nr,ergebnis:rw},tw);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // T4
  if(d.art==='nahbild'){try{var r=KK.nahbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:r},r.bild?[r.bild]:[]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // GS3a
  if(d.art==='kfiguren'||d.art==='knah'){try{var r=d.art==='knah'?KK.knah(d.wunsch):KK.kfiguren(d.wunsch),tr=[];r.blaetter.forEach(function(x){tr.push(x.p64.buffer);if(x.vh)tr.push(x.vh.p64.buffer);});if(r.lasten)tr.push(r.lasten.p64.buffer);G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}
  if(d.art==='figuren'){try{var r=KK.figuren(d.wunsch),tr=[];r.figuren.forEach(function(x){tr.push(x.voll.buffer,x.p64.buffer);});G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}
  var f=d.art==='kampf'?function(){return KK.rechne(d.auftrag);}:d.art==='erzeuge'?function(){return KK.erzeuge(d.wunsch);}:d.art==='wuerfle'?function(){return KK.wuerfle(d.wunsch);}:d.art==='karten'?function(){return KK.karten(d.wunsch);}:
  d.art==='arena'?function(){return KK.arena(d.wunsch);}:d.art==='heile'?function(){return KK.heile(d.wunsch);}:d.art==='uebung'?function(){return KK.uebung(d.wunsch);}:d.art==='behandle'?function(){return KK.behandle(d.wunsch);}:d.art==='leutebild'?function(){return KK.leutebild(d.wunsch);}:d.art==='ludusbild'?function(){return KK.ludusbild(d.wunsch);}:null;if(!f)return;
  try{G.postMessage({nr:d.nr,ergebnis:f()});}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}};
 // G9b: Ladezeit und geladene Dateien des Kampfkerns melden (eigene Zeitleiste des Kerns)
 var res=[];try{res=G.performance.getEntriesByType('resource');}catch(e){}
 G.postMessage({bereit:true,ladeMs:Math.round(G.performance.now()),dateien:res.length,bytes:res.reduce(function(a,x){return a+(x.encodedBodySize||x.transferSize||0);},0),
  entpackt:res.reduce(function(a,x){return a+(x.decodedBodySize||0);},0)});}
})(typeof self!=='undefined'?self:globalThis);
