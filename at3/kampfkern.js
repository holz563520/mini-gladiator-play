// WAS DIE DATEI TUT: Kampfkern von Arena Theory 3.0 (Schritt G9a, G9b: erzeugt auch die Laborkämpfer Mensch, Hund, Löwe; G9d3: Arenakampf „nur Ergebnis“, tägliche Heilung wie 1.0). Eigener Hintergrundkern, der die UNVERÄNDERTEN Kampfdateien aus 1.0 lädt
// (wie der Spionage-Worker arena-spy-worker.js) und Kampfaufträge aus kampfanschluss.js rechnet: gleicher Seed + gleiche Kämpfer = gleicher Kampf.
// Kerne: läuft nur als Worker, getrennt vom Weltkern; wird erst gestartet, wenn ein Kampf gebraucht wird. Ein Kampf zur Zeit.
// Gleichheit: 1.0 rechnet mit Kommazahlen. Auf demselben Gerät ist das Ergebnis immer gleich; die Welt übernimmt nur das fertige Ergebnis
// (Kampfanschluss, genau einmal) und rechnet den Kampf nie nach.
// In Node-Tests wird diese Datei nach den 1.0-Dateien geladen (ohne importScripts), dann steht KK.rechne direkt bereit.
'use strict';
(function(G){
var DATEIEN=['arena-headless','data','household','management','scout','sim','benchmark','school','world','forge','spy','guertel-art','arena','techniques','manager','school-ui','world-ui','mobile','ludus','intro','forge-ui','forge-intro','scene-nav','barracks','trader','wanderer-talk','wanderers','smith-wrath','archer-plot','hall','lion','hahn-engine','hahn-arena','arena-beasts','hund','arena-core'];
var imWorker=typeof importScripts==='function'&&typeof G.document==='undefined';
// L3 (LOEWE_FAHRPLAN.md): auch „nur Ergebnis“ mit Abreißen (L1) und Gesicht abziehen (L4a) wie im Kampffenster; Notausschalter ?l3=0. Muss vor arena-beasts.js stehen.
if(imWorker&&!/[?&]l3=0/.test(G.location&&G.location.search||''))G.LOEWE_ABRISS=G.LOEWE_SKALP=true;
var KK={DATEIEN:DATEIEN,bereit:false};G.AT3Kampfkern=KK;
// Laden: die 1.0-Dateien in fester Reihenfolge. Vor world.js bekommt 1.0 eine leere Schulwelt, sonst erzeugt world.js beim Laden 30 Schulen
// mit 540 Gladiatoren (rund 10 s), die AT3 nie braucht: AT3-Kämpfer kommen aus der AT3-Welt. Die Kampfrechnung selbst bleibt unverändert.
KK.lade=function(laufe){DATEIEN.forEach(function(n){if(n==='world'){var S=G.MG.s;
  S.world={version:1,schools:[{id:'at3-leer',name:'',roster:[],teams:[],history:[],strength:1,rankPoints:0,fame:0,wins:0,losses:0}],people:{},teams:{},weapons:{},names:{},lastDay:S.day,log:[],spyReports:[]};}
 if(n==='sim')laufe('at3/ruestregel');      // Rüstung schützt (nur AT3), Notausschalter ?ruest=0
 laufe(n);if(n==='hund')laufe('at3/hundenamen');      // HD1: englische Rassennamen
 // G9d3: der Tageswechsel aus data.js, bevor andere 1.0-Teile ihn umhüllen (Welt, Händler, Haushalt …). Er enthält die Heilung von 1.0 (Erschöpfung, Blut,
 // Körperteile, Brüche, innere Verletzungen, Behandlung, Moral, Alter). AT3 nutzt ihn unverändert für die tägliche Heilung (KK.heile).
 if(n==='data')KK.tagRoh=G.MG.advanceDay;});};
// TH5: Diese vier Dateien rechnen nur im Kampffenster mit. Ein eigener Kampfkern mit ?probe=1 (kampfarchiv.js) rechnet damit einen angesehenen Kampf ohne Bild nach.
// TH5b: Der Fußstoß nach dem Schnitt von hinten läuft auch bei „nur Ergebnis“ im Rechenschritt (kampfmitschrift.js, Schalter stoss). Notausschalter ?th5b=0: Mann bleibt wie vorher stehen.
KK.th5b=!/[?&]th5b=0(?![0-9])/.test(G.location&&G.location.search||'');
KK.PROBE=['reach-ai','hit-contact','block-contact','gangarten'];KK.PROBE_LOEWE=['gladiator-boden','katze-boden'];
var v='';if(imWorker){G.window=G;v=(G.location.search.match(/[?&]v=([^&]*)/)||[])[1]||'';KK.lade(function(n){importScripts('../'+n+'.js?v='+v);});
 if(/[?&]pk=1(?![0-9])/.test(G.location.search))importScripts('../figur/ruestung.js?v='+v,'../figur/teile.js?v='+v,'../figur/zierrat.js?v='+v/* PK3c */,'../figur/arsenal.js?v='+v/* PK3b */,'../figur/besondere.js?v='+v,'../figur/wunden.js?v='+v/* PK4 */,'../figur/maler.js?v='+v);      // PK2b (KOERPER_FAHRPLAN.md): neuer Körper in den Bildern, rechnet nichts
 if(/[?&]probe=1/.test(G.location.search)){KK.PROBE.forEach(function(n){importScripts('../'+n+'.js?v='+v);});KK.wieFenster=true;}}
// G9b: Erzeugung der Laborkämpfer braucht zusätzlich arena-challenges.js aus 1.0 (Bausteine der Herausforderungen: Gladiator mit Ausrüstung nach
// Stufe, Löwe nach Stärke, Kampfwert). Erst bei der ersten Erzeugung geladen; ändert an der Kampfrechnung nichts. In Node lädt der Test die Datei vorher.
KK.ZUSATZ='arena-challenges';
// L3b1 (LOEWE_FAHRPLAN.md): kämpft ein Löwe mit, kommt er als neue Katze (loewe-katze.js, Regeln aus katze-kampf.js). Erst beim ersten Löwenkampf geladen; Notausschalter ?l3b=0.
// In Node lädt der Test über KK.ladeLoewe.
KK.l3b=!/[?&]l3b?=0/.test(G.location&&G.location.search||'');
// TF2d: Was wilde Raubkatzen (fangtier/katze.js) schon geladen haben, nicht noch einmal laden, sonst stünde ein zweiter Katzenkampf neben dem ersten
KK.katzeDa=function(n){var C=G.KATZE,K=C&&C.K;return n==='katze'?!!C:n==='katze-koepfe'?!!(C&&C.COATS&&C.COATS.ocelot):n==='katze-kampf'?!!K:n==='katze-beinzug'?!!(K&&K.LD):false;};
function loewe(listen){if(!KK.l3b||!listen.some(function(l){return (l||[]).some(function(u){return u&&u.kind==='lion';});}))return;
 if(!G.AT3LK){if(KK.ladeLoewe)KK.ladeLoewe();else if(imWorker){importScripts('loewe-katze.js?v='+v);G.AT3LK.KERN.concat(KK.wieFenster?KK.PROBE_LOEWE:[]).forEach(function(n){if(!KK.katzeDa(n))importScripts('../'+n+'.js?v='+v);});}else return;}
 if(!G.AT3LK.start())throw new Error('loewe-katze.js: Katzendateien fehlen');}
// TF2a (TIERFANG_FAHRPLAN.md): wilde Tiere (fangtier.js, Klassen in fangtier/). Klassen- und Tierdateien kommen erst, wenn eine Klasse gebraucht wird. In Node lädt der Test über KK.ladeFang(pfad ab dist/).
var fangDa={};
function fangtier(namen,mehr){var lade=function(n){if(fangDa[n])return;if(KK.ladeFang)KK.ladeFang(n);else if(imWorker)importScripts('../'+n+'.js?v='+v);fangDa[n]=1;};
 if(!G.AT3FANGTIER){lade('at3/fangplatz');lade('at3/fangtier');}var F=G.AT3FANGTIER;if(!F)throw new Error('fangtier.js fehlt');if(F.AUS)throw new Error('fangtier.js ist aus (?tf2=0)');
 // Was andere Teile (Kartenblätter, Löwe) schon geladen haben, nicht noch einmal laden
 if(G.BAER)fangDa.baer=1;if(G.BAER&&G.BAER.COATS&&G.BAER.COATS.brown)fangDa['baer-koepfe']=1;if(G.GLADI_BODEN)fangDa['gladiator-boden']=1;
 ['katze','katze-koepfe','katze-kampf','katze-beinzug'].forEach(function(n){if(KK.katzeDa(n))fangDa[n]=1;});
 namen.forEach(function(k){var n=F.NAME[k];if(!n)throw new Error('fangtier: Klasse '+k+' gibt es nicht');if(!(G.AT3FANGART&&G.AT3FANGART[n]))lade('at3/fangtier/'+F.DATEI[n]);G.AT3FANGART[n].dateien.kern.forEach(lade);});(mehr||[]).forEach(lade);return F;}
// wunsch: ein Tier {klasse, sorte, seed, stufe} oder eine Liste → Kämpfer oder Liste
KK.fangtier=function(w){vorbereiten();var L=[].concat(w),r=L.map(fangtier(L.map(function(x){return x.klasse;})).erzeuge);return Array.isArray(w)?r:r[0];};
// Kampf in der Wildnis „nur Ergebnis“, Zufall wie KK.rechne
KK.fang=function(auftrag){vorbereiten();var M=G.MG,t0=(G.performance||Date).now(),F=fangtier([]);fangtier([F.artVon(auftrag.spec)]);l3Null();
 var altZufall=Math.random,altRng=M.s.rng,z=(auftrag.seed>>>0)^0x9e3779b9,r;M.s.rng=(auftrag.seed>>>0)||1;
 Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 try{r=F.rechne(auftrag);}finally{Math.random=altZufall;M.s.rng=altRng;KK.letzteSpec=KK.letzteKennung=KK.letzterKampf=null;}
 if(G.AT3TOETER)G.AT3TOETER.eintragen(M,r.kampf,r.erg.einheiten);if(G.AT3CHRONIK)G.AT3CHRONIK.eintragen(M,r.kampf,r.erg.einheiten);
 r.erg.rechenMs=Math.round(((G.performance||Date).now()-t0)*10)/10;return r.erg;};
// NA11 (NACHTARBEIT_FAHRPLAN.md): Kampf im Zimmer und in der Gasse „nur Ergebnis“ (nachtkampf.js). Erst beim ersten Nachtkampf geladen; in Node lädt der Test die Datei vorher.
KK.nacht=function(auftrag){vorbereiten();if(!G.AT3NACHTKAMPF&&imWorker)importScripts('nachtkampf.js?v='+v);l3Null();var M=G.MG,t0=(G.performance||Date).now(),z=Math.random,r=M.s.rng,e;
 try{e=G.AT3NACHTKAMPF.rechne(auftrag);}finally{Math.random=z;M.s.rng=r;KK.letzteSpec=KK.letzteKennung=KK.letzterKampf=null;}e.rechenMs=Math.round(((G.performance||Date).now()-t0)*10)/10;return e;};
// RZ5 (RAUBZUG_FAHRPLAN.md): Kampf auf dem Kampfbild eines Betriebs „nur Ergebnis“ (raubkampf.js mit Bausteinen aus nachtkampf.js). Erst beim ersten Raubzug geladen; in Node lädt der Test die Dateien vorher.
KK.raub=function(auftrag){vorbereiten();if(imWorker){if(!G.AT3NACHTKAMPF)importScripts('nachtkampf.js?v='+v);if(!G.AT3RAUBKAMPF)importScripts('raubkampf.js?v='+v);if(auftrag.boss/* BO4a: Bosskampf, Regeln in bosskampf.js */){if(!G.AT3WEGKAMPF)importScripts('wegkampf.js?v='+v);if(!G.AT3BOSSKAMPF)importScripts('bosskampf.js?v='+v);}}l3Null();var M=G.MG,t0=(G.performance||Date).now(),z=Math.random,r=M.s.rng,e;
 try{e=G.AT3RAUBKAMPF.rechne(auftrag);}finally{Math.random=z;M.s.rng=r;KK.letzteSpec=KK.letzteKennung=KK.letzterKampf=null;}e.rechenMs=Math.round(((G.performance||Date).now()-t0)*10)/10;return e;};
// BO4b (BOSSE_FAHRPLAN.md): Bosskampf mit Hunden oder Hähnen „nur Ergebnis“ (bosstier.js). Dateien erst beim ersten solchen Kampf; in Node lädt der Test über KK.ladeFang.
KK.bosstier=function(auftrag){vorbereiten();[['AT3NACHTKAMPF','nachtkampf'],['AT3BOSSKAMPF','bosskampf'],['AT3HAHN','hahn/rassen'],['AT3HAHNDORF','hahn/dorfplatz'],['AT3BOSSTIER','bosstier']].forEach(function(x){if(G[x[0]])fangDa['at3/'+x[1]]=1;});
 fangtier(auftrag.bt.art==='hahn'?[]:['hund'],auftrag.bt.art==='hahn'?['at3/hahn/rassen','at3/hahn/dorfplatz','at3/bosstier']:['at3/nachtkampf','at3/bosstier'].concat(auftrag.bt.rasend?['at3/bosskampf']:[]));l3Null();
 var M=G.MG,t0=(G.performance||Date).now(),alt=Math.random,r=M.s.rng,z=(auftrag.seed>>>0)^0x9e3779b9,e;M.s.rng=(auftrag.seed>>>0)||1;Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 try{e=G.AT3BOSSTIER.rechne(auftrag);}finally{Math.random=alt;M.s.rng=r;KK.letzteSpec=KK.letzteKennung=KK.letzterKampf=null;}e.rechenMs=Math.round(((G.performance||Date).now()-t0)*10)/10;return e;};
// HU3 (HUEHNER_FAHRPLAN.md): kämpft ein Hahn mit, bucht hahn/anschluss.js Wunden, Siege und Gelerntes wie im Kampffenster, und der Hahn (u.R) kommt im Ergebnis zurück. Erst beim ersten
// Hahnenkampf geladen; Notausschalter ?hu3=0, ?hu=0. In Node lädt der Test über KK.ladeHahn. Rückgabe: Funktion, die den Kalender der Hähne zurückstellt, oder null ohne Hahn.
KK.hu3=!/[?&]hu3?=0(?![0-9])/.test(G.location&&G.location.search||'');
function hahn(listen,tag){if(!KK.hu3||!listen.some(function(l){return (l||[]).some(function(u){return u&&u.kind==='rooster';});}))return null;
 if(!G.AT3HAHNAN){if(KK.ladeHahn)KK.ladeHahn();else if(imWorker)importScripts('hahn/anschluss.js?v='+v);}if(!G.AT3HAHNAN)throw new Error('hahn/anschluss.js fehlt');
 return G.AT3HAHNAN.tag(tag);}
// BT1 (TIERTRAINING_FAHRPLAN.md): Übungskampf Tier gegen Tier, nie tödlich (tieruebung.js). wunsch {seed, sorte, a, b} oder eine Liste davon → Ergebnis oder Liste. Dateien erst bei Bedarf
KK.tieruebung=function(w){vorbereiten();var L=[].concat(w);fangtier([],['at3/tieruebung']);var U=G.AT3TIERUEBUNG;
 var r=L.map(function(x){fangtier(U.klassen(x),U.dateien(x.sorte));return U.rechne(x);});return Array.isArray(w)?r:r[0];};
// TK2 (TIERTURNIER_FAHRPLAN.md): ernster Kampf im Turnierring mit Handtuch (tierring.js). wunsch {seed, sorte, form, a, b, tuch, halt}, eine Liste davon oder {frage:'kann', sorte, form}. Arten in tierring/ kommen erst, wenn sie gebraucht werden
KK.tierring=function(w){vorbereiten();var L=[].concat(w);fangtier([],['at3/tierring']);var R=G.AT3TIERRING;
 var r=L.map(function(x){var z=R.AUS?null:R.zusatz(x.sorte,x.form||'tier');if(z)try{fangtier([],[z]);}catch(e){if(x.frage!=='kann')throw new Error('tierring: '+x.sorte+' ('+(x.form||'tier')+') kann noch nicht in den Ring ('+(e&&e.message||e)+')');}
  if(x.frage==='kann')return R.kann(x.sorte,x.form||'tier');fangtier(R.klassen(x),R.dateien(x));return R.rechne(x);});return Array.isArray(w)?r:r[0];};
// BT4 (TIERTRAINING_FAHRPLAN.md): der Übungskampf als kleiner Bildstreifen für die Sandgrube (uebungsfilm.js, erst beim ersten Auftrag geladen). wunsch siehe dort
KK.uebungsfilm=function(w){vorbereiten();if(!G.AT3UEBUNGSFILM)fangtier([],['at3/tieruebung','at3/uebungsfilm']);if(w.auftrag){var UE=G.AT3TIERUEBUNG;fangtier(UE.klassen(w.auftrag),UE.dateien(w.auftrag.sorte));fangtier([],G.AT3UEBUNGSFILM.dateien(w.auftrag));}return G.AT3UEBUNGSFILM.frage(w);};
function zusatz(){if(!G.Challenges&&imWorker)importScripts('../'+KK.ZUSATZ+'.js?v='+v);if(!G.Challenges)throw new Error('arena-challenges.js fehlt');}

function vorbereiten(){
 if(KK.bereit)return;
 var M=G.MG,S=M.s;S.started=true;S.lion={stage:'done',recruits:[],base:[]};S.medic={stage:'skip'};M.persist=function(){return true;};
 G.AN.headless=true;G.HahnArena.headless=true;G.Beasts.fx=false;
 // Die Kopie, die AN.headlessRun baut, abgreifen, um die Kämpferdaten nach dem Kampf zurückzugeben (1.0 bleibt unverändert, nur umhüllt)
 var bau=G.AN.build;G.AN.build=function(spec){KK.letzteSpec=spec;var MS=KK.mitSeed!=null&&G.AT3MITSCHRIFT,w=arguments,b=MS?MS.bau(G.MG,KK.mitSeed,function(){return bau.apply(G.AN,w);}):bau.apply(this,w);KK.letzteKennung=b&&b.id;KK.letzterKampf=b;if(MS)MS.start(G.MG,b,{seed:KK.mitSeed,stoss:KK.wieFenster||KK.th5b,auf:KK.mitAuf,spur:KK.spur});else if(KK.mitSeed!=null&&KK.th5b)KK.stossKampf=b;if(KK.arenaboss)G.AT3BOSSKAMPF.arena(G.MG,b,KK.arenaboss);/* BO13 */return b;};
 if(!G.AT3TOETER&&imWorker)importScripts('kampftoeter.js?v='+v);if(G.AT3TOETER)G.AT3TOETER.an(M);      // WS4: Töter und Waffe je Totem (in Node lädt der Test die Datei vorher)
 if(!G.AT3MITSCHRIFT&&imWorker&&!/[?&]th5=0(?![0-9])/.test(G.location.search))importScripts('kampfmitschrift.js?v='+v);
 // TH5b: ohne Mitschrift (?th5=0) läuft der Fußstoß nach dem Schnitt von hinten hier im Rechenschritt weiter (sonst bleibt der Mann bis zum Kampfende stehen); nur „nur Ergebnis“ und Arena, nicht Training
 if(!G.AT3MITSCHRIFT&&KK.th5b&&typeof M.fixedStep==='function'&&!M.fixedStep.th5b){var fsAlt=M.fixedStep;M.fixedStep=function(dt){var b=S.battle,t=b&&b.time,r=fsAlt.apply(this,arguments);if(b&&b===KK.stossKampf&&S.battle===b&&!b.result&&b.time!==t&&M.stepFinishPush)M.stepFinishPush(dt);return r;};M.fixedStep.th5b=1;}
 if(!G.AT3CHRONIK&&imWorker)importScripts('kampfchronik.js?v='+v);if(G.AT3CHRONIK)G.AT3CHRONIK.an(M);      // TH2: Taten je Kämpfer (nach WS4)
 if(!G.AT3ANKUNFT&&imWorker&&KK.ankunft)importScripts('kampfankunft.js?v='+v);      // Schlag bei der Ankunft: gilt nur für Aufträge mit dem Merker ankunft (kampfanschluss.js)
 if(!G.AT3TROPHAEEN&&imWorker)importScripts('trophaeen.js?v='+v);if(G.AT3TROPHAEEN)G.AT3TROPHAEEN.kampf(M);      // BO1: Trophäe zählt bei „nur Ergebnis“ wie im Kampffenster (dort relics.js), nie doppelt
 KK.bereit=true;}

// WL7 (WEGELAGERER_FAHRPLAN.md): Auftrag mit Feld wl = Kampf auf der Kampfkarte mit Weg (wegkampf.js, KF19b), erst beim ersten solchen Kampf geladen; danach ist alles wieder wie vorher
function wegelager(a){if(!a.wl)return null;if(!G.AT3WEGKAMPF&&imWorker)importScripts('wegkampf.js?v='+v);if(!G.AT3WEGKAMPF)throw new Error('wegkampf.js fehlt');return G.AT3WEGKAMPF;}
// Auftrag aus kampfanschluss.js → Ergebnis {auftrag, sieger:0 blau|1 rot|-1 keiner, zeit, zeitAus, haengt, rechenMs, einheiten:[…]}
KK.rechne=function(auftrag){
 if(auftrag.modus==='bosstier')return KK.bosstier(auftrag);      // BO4b
 if(auftrag.spec&&auftrag.spec.wild)return KK.fang(auftrag);      // TF2a
 if(auftrag.spec&&auftrag.spec.nacht)return KK.nacht(auftrag);      // NA11
 if(auftrag.spec&&auftrag.spec.raub)return KK.raub(auftrag);      // RZ5
 vorbereiten();
 var M=G.MG,AN=G.AN,t0=(G.performance||Date).now();
 loewe([auftrag.spec.blue,auftrag.spec.red]);var HU=hahn([auftrag.spec.blue,auftrag.spec.red],auftrag.tag);
 M.s.rng=auftrag.seed>>>0;
 l3Null();
 // G9b: Hunde und Löwen würfeln in 1.0 mit Math.random (Menschen mit MG.s.rng). Damit gleicher Seed auch bei Tieren denselben Kampf ergibt,
 // bekommt der Kampfkern für die Dauer eines Kampfs einen Math.random aus dem Seed. 1.0 bleibt unverändert; nur dieser Kern ist betroffen.
 var altZufall=Math.random,z=(auftrag.seed>>>0)^0x9e3779b9;
 Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 var o;if(auftrag.arenaboss){if(!G.AT3BOSSKAMPF&&imWorker)importScripts('bosskampf.js?v='+v);KK.arenaboss=auftrag.arenaboss;}/* BO13: Pells Endkampf in der Arena */KK.mitSeed=auftrag.seed>>>0;KK.mitAuf=auftrag.mitAuf;var WL=null,wz=null;try{WL=wegelager(auftrag);if(WL)wz=WL.an(M,auftrag.wl,auftrag.spec);o=AN.headlessRun(auftrag.spec);}catch(e){if(HU)HU();throw e;}finally{Math.random=altZufall;KK.mitSeed=null;KK.arenaboss=null;if(WL){if(wz)wz();WL.aus(M);}}
 var nachher={};var sp=KK.letzteSpec;KK.letzteSpec=null;
 // Die Kampfkennung von 1.0 (Uhrzeit + Zufall) steht in Wunden und Narben; sie wird durch die Auftragskennung ersetzt (gleicher Auftrag = gleiche Daten)
 var bid=sp&&KK.letzteKennung,ersetze=function(x){if(!x)return null;var t=JSON.stringify(x);return JSON.parse(bid?t.split(JSON.stringify(bid)).join(JSON.stringify('at3:'+auftrag.id)):t);};
 KK.letzteKennung=null;
 var kb=KK.letzterKampf;KK.letzterKampf=null;
 if(HU)try{G.AT3HAHNAN.buchen(M,kb,o,{ohneBild:true});}finally{HU();}
 if(sp)[].concat(sp.blue,sp.red).forEach(function(u){nachher[u.key]=ersetze(u.g||u.D||u.L||(HU?u.R:null));});
 var erg={auftrag:auftrag.id,seed:auftrag.seed>>>0,sieger:o.winner,zeit:o.time,zeitAus:!!o.timeout,haengt:!!o.stuck,
  rechenMs:Math.round(((G.performance||Date).now()-t0)*10)/10,
  einheiten:o.units.map(function(u){return {key:u.key,art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
   verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',verlust:u.loss,g:nachher[u.key]||null};})};
 if(G.AT3TOETER&&kb)G.AT3TOETER.eintragen(M,kb,erg.einheiten);if(G.AT3CHRONIK&&kb)G.AT3CHRONIK.eintragen(M,kb,erg.einheiten);return erg;};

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
  var bild=null;if(!w.ohneBild&&typeof G.OffscreenCanvas==='function'){try{var c=new G.OffscreenCanvas(80,100);M.renderPortrait(c,g,{unarmored:true});bild=c.transferToImageBitmap?c.transferToImageBitmap():null;}catch(e){bild=null;}}
  bilder.push(bild);});
 return {karten:karten,bilder:bilder};};

// ---------- GM4 (GLADIATORMENUE_FAHRPLAN.md): wie selten ist er? ----------
// Tafel für das Gladiatormenü (ludus/talent.js), einmal je Sitzung: Anteil der Männer am Sklavenmarkt, die „so gut oder besser“ sind, gerechnet aus dem Generator, nicht aus einer Stichprobe.
// mann[t] = Talent, unverändert buy-odds.js human (dieselbe Zahl wie beim Kauf). waffe[v] = Obergrenze einer Waffenart: 1.0 personalCap würfelt 32-mal mit .52 + Talent × .0026.
// zwei[v] = dasselbe für die vier Zweihänder (besondere.js TWO): Riesen (1 von 150) bekommen dort rund 30 ± 4 dazu, das macht hohe Werte viel häufiger. klassen = 1.0-Klassenregel je Platz.
// Ändert sich der Generator, wird tests/at3-gm4.cjs rot. Kein Spielzufall, schreibt nichts.
KK.seltenheit=function(){vorbereiten();var M=G.MG;if(imWorker){if(!M.buyOdds)importScripts('../'+KK.ZUSATZ_KARTE+'.js?v='+v);if(!M.special)importScripts('../'+KK.ZUSATZ_MARKT+'.js?v='+v);}
 var MAX=150,mann=[1],w=new Array(MAX+1).fill(0),z=new Array(MAX+1).fill(0),lf=[0],R=M.special.CHANCE,N=0,i,t,k,d,p,q,g=[],K={};
 for(i=1;i<=32;i++)lf[i]=lf[i-1]+Math.log(i);for(t=1;t<=100;t++)mann[t]=M.buyOdds.human({potential:t}).atLeast;mann[101]=0;
 for(t=1;t<=100;t++){q=mann[t]-mann[t+1];if(q<1e-15)continue;p=.52+t*.0026;for(k=0;k<=32;k++)w[Math.round(1+99*k/32)]+=q*Math.exp(lf[32]-lf[k]-lf[32-k]+k*Math.log(p)+(32-k)*Math.log(1-p));}
 for(d=10;d<=50;d++){g[d]=Math.exp(-(d-30)*(d-30)/32);N+=g[d];}
 w.forEach(function(x,i){if(!x)return;z[i]+=x*(1-R);for(d=10;d<=50;d++)z[Math.min(MAX,i+d)]+=x*R*g[d]/N;});
 function ab(L){for(var i=MAX-1;i>=0;i--)L[i]+=L[i+1];return L;}
 M.roles.forEach(function(r){var x={role:r};K[r]={secondary:M.weaponDefs.filter(function(e){return !e.ammo&&['net','javelin','throwaxe'].indexOf(e.id)<0&&M.allowedMelee(x,e.id);}).map(function(e){return e.id;}),
  weapon:M.weaponDefs.filter(function(e){return M.allowedRanged(x,e.id);}).map(function(e){return e.id;})};});
 return {mann:mann,waffe:ab(w),zwei:ab(z),zweihaender:M.special.TWO.slice(),klassen:K};};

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
  KK.mitSeed=w.seed>>>0;KK.mitAuf=w.mitAuf;var b=AN.build(A.spec(L,o,false));KK.mitSeed=null;b.league=0;A.place(b,L);S.battle=b;var bid=KK.letzteKennung;KK.letzteKennung=null;KK.letzteSpec=null;
  b.aufForm=true;try{var LD=M.outsideLeader;if(LD&&LD.attachArena){b.neu=false;try{LD.attachArena(b,{leaderId:KK.wieFenster&&w.fuehrer||S.arenaLeaderId});}finally{b.neu=true;}}}catch(e){}
  if(KK.wieFenster&&G.AT3MITSCHRIFT)G.AT3MITSCHRIFT.gong(M,b);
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
  var erg={auftrag:w.id,arena:1,praemie:Math.max(0,Math.round(+r.gold||0)),gewonnen:r.won?1:0,auf:st,angesehen:false,spekt:+r.spect||0,ruhmMul:+r.fameMul||1,
   sieger:out.winner,zeit:out.time,einheiten:out.units.map(function(u){return {key:String(u.key),art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
    verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',g:u.team===0?ersetze(GV(u.key)):null};})};
  if(G.AT3CHRONIK)G.AT3CHRONIK.eintragen(M,b,erg.einheiten);return erg;      // TH2
 }finally{Math.random=altZufall;S.battle=null;S.roster=altRoster;S.buildings=altBau;}};
// B4: Gebäudestufen von 1.0 (+3 % Lerntempo je Stufe, data.js) für Training Yard und Armoury; ohne lern unverändert
KK.lernBau=function(alt,lern){var b={};for(var k in alt)b[k]=alt[k];if(lern)['training','strength','endurance','weapons','archery'].forEach(function(k){if(lern[k])b[k]=Math.max(b[k]|0,1);});return b;};

// ---------- LB1a (LUDUSBAU_FAHRPLAN.md): Übungskämpfe im Trainingskeller ----------
// Echte 1.0-Kämpfe ohne Bildschirm, je zwei Trainierende, auf isolierten Kopien (AN.build + M.fixedStep wie AN.headlessRun). Übernommen wird nur das Gelernte:
// a.learning aus learn() im Kampf, dazu das 1.0-Rundum-Training nach dem Kampf (M.applyLearningBonus), mal faktor (Vorschlag 0,5), bis zur Obergrenze (caps).
// Verletzungen, Blut, Erschöpfung, Ausrüstung, Ruhm und Moral der Kopien verfallen, niemand stirbt. Paare nach 1.0-Kampfwert (barracks.info), Stärkste zuerst;
// bei ungerader Zahl kämpft der Letzte noch einmal gegen seinen Vordermann, nur er lernt daraus. Spielzufall (MG.s.rng, Math.random) wird danach zurückgesetzt.
// wunsch {seed, faktor, budget (ms), gs:[{pid, g}], paare (aus dem ersten Aufruf), ab, bis (UG8: nur Paare vor dieser Nummer, für zwei Kerne)} → {paare:[[pidA, pidB, nurA]], kw:{pid}, ab (nächstes Paar), erg:[…], ms}
// erg je Paar: {a, b, nur, sieger (pid oder 0), zeit, haengt, treffer:{pid: eingesteckte Treffer} (UG2a, für die blauen Flecken in training.js), lern:{pid:{pfad:[vorher, nachher, obergrenze]}}, caps:{pid: caps, nur wenn dem Original fehlend}}
KK.uebung=function(w){
 vorbereiten();var RR=G.MG.ruestregel;G.MG.ruestregel=null;      // Übungskämpfe zählen nur fürs Lernen und rechnen wie bisher, damit das Training gleich schnell bleibt
 var M=G.MG,S=M.s,AN=G.AN,now=function(){return (G.performance||Date).now();},t0=now(),alt={rng:S.rng,battle:S.battle},altZufall=Math.random;
 var gs=(w&&w.gs)||[],nach={},kw={},f=Math.max(0,Math.min(1,w.faktor==null?.5:+w.faktor)),budget=Math.max(0,w.budget==null?2000:+w.budget),sek=Math.max(5,Math.min(G.AN.TMAX,w.sek==null?KK.UEB_SEK:+w.sek)),erg=[];
 gs.forEach(function(e){if(e&&e.g)nach[e.pid]=e.g;});
 try{
  var paare=w.paare;if(!paare){var L=gs.filter(function(e){return e&&e.g&&!e.g.dead;}).map(function(e){var k=0;try{k=+M.barracks.info(e.g).kw||0;}catch(x){}kw[e.pid]=Math.round(k*10)/10;return {pid:e.pid,kw:k};});
   L.sort(function(a,b){return b.kw-a.kw||a.pid-b.pid;});paare=[];for(var i=0;i+1<L.length;i+=2)paare.push([L[i].pid,L[i+1].pid,0]);if(L.length>1&&L.length%2)paare.push([L[L.length-1].pid,L[L.length-2].pid,1]);}
  var ab=Math.max(0,w.ab|0);
  for(var bis=w.bis==null?paare.length:Math.min(paare.length,w.bis|0);ab<bis;ab++){if(erg.length&&now()-t0>budget)break;erg.push(uebKampf(paare[ab],nach,f,((w.seed>>>0)^Math.imul(ab+1,0x9e3779b1))>>>0,M,S,AN,sek));}
  return {paare:paare,kw:kw,ab:ab,erg:erg,ms:Math.round((now()-t0)*10)/10};}
 finally{G.MG.ruestregel=RR;Math.random=altZufall;S.rng=alt.rng;S.battle=alt.battle;S.records=[];S.inventory=[];KK.letzteSpec=null;KK.letzteKennung=null;}};
KK.UEB_SEK=60;
function uebKampf(p,nach,f,seed,M,S,AN,sek){
 var ga=nach[p[0]],gb=nach[p[1]],r={a:p[0],b:p[1],nur:p[2]|0,sieger:0,punkte:0,zeit:0,treffer:{},lern:{},caps:{}};if(!ga||!gb)return r;
 var kop=function(g){g=JSON.parse(JSON.stringify(g));g.enemy=false;return g;},z=seed^0x9e3779b9;
 S.rng=seed||1;Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 l3Null();M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;
 var b=AN.build({blue:[{kind:'human',key:'a',g:kop(ga),row:'front'}],red:[{kind:'human',key:'b',g:kop(gb),row:'front'}],title:'Training',small:true});KK.letzteSpec=null;KK.letzteKennung=null;
 S.battle=b;var out=null,hoer=function(o){out=o;};AN.listeners.push(hoer);
 var dt=1/60,limit=Math.ceil(sek/dt),n=0;while(S.battle&&!out&&n<limit){M.fixedStep(dt);n++;}
 if(!out){out=AN.outcome(b,-1);r.ende=1;}var hi=AN.listeners.indexOf(hoer);if(hi>=0)AN.listeners.splice(hi,1);S.battle=null;
 var hp=function(t){var u=out.units.filter(function(u){return u.team===t;})[0];return u&&!u.dead&&!u.down?+u.health||0:-1;};
 r.sieger=out.winner===0?p[0]:out.winner===1?p[1]:hp(0)>hp(1)+.5?p[0]:hp(1)>hp(0)+.5?p[1]:0;r.punkte=out.winner!==0&&out.winner!==1?1:0;r.zeit=out.time;
 b.actors.forEach(function(a){var pid=a.unitKey==='a'?p[0]:a.unitKey==='b'?p[1]:null;if(pid==null)return;r.treffer[pid]=a.hitsTaken|0;if(r.nur&&pid!==p[0])return;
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

// ---------- KH3: Eingriffe des Medicus (Stuhl, Operation, Annähen, Nachnähen; eingriff.js, dort auch die Beschreibung) ----------
// doktor.js und annaehen.js aus 1.0 kommen erst mit dem ersten Eingriff dazu (KK.ladeEingriff, in Node vom Test gesetzt).
if(imWorker)KK.ladeEingriff=function(){importScripts('../doktor.js?v='+v,'../annaehen.js?v='+v);};
function eingriffe(){vorbereiten();if(!G.AT3EINGRIFF&&imWorker)importScripts('eingriff.js?v='+v);return G.AT3EINGRIFF;}
KK.eingriff=function(w){return eingriffe().kern(KK,G,w);};
KK.eingriffInfo=function(w){return eingriffe().auskunft(KK,G,w);};
// TS4 (TALENTSCOUT_FAHRPLAN.md): Arztplan und Kette des Talentscouts (scoutmed.js, dort die Beschreibung). Erst mit der ersten Anfrage geladen, rechnet nur auf Anfrage; Notausschalter ?ts=0, ?ts4=0.
function scoutmed(){eingriffe();if(imWorker){if(!G.AT3CHANCE)importScripts('kampfchance.js?v='+v);if(!G.AT3SCOUTMED)importScripts('scoutmed.js?v='+v);}return G.AT3SCOUTMED;}
KK.arztplan=function(w){return scoutmed().arztplan(KK,G,w);};
KK.kette=function(w){return scoutmed().kette(KK,G,w);};
KK.liegebild=function(w){vorbereiten();
 // KH6d: neuer Pixelstil am Annähtisch (liege-neu.js über den Teilekern); geht dort etwas schief, kommt wie bisher das Bild aus 1.0
 if(w.neu&&imWorker)try{if(!G.MG.figurRuestung)importScripts('../figur/ruestung.js?v='+v);if(!G.MG.figurTeile)importScripts('../figur/teile.js?v='+v);if(!G.AT3LIEGENEU)importScripts('liege-neu.js?v='+v);return G.AT3LIEGENEU[w.neu==='geht'?'geht':'liegt'](G.MG,w);}catch(e){if(w.neu==='geht')throw e;if(G.console)console.warn('KH6d: '+(e&&e.stack||e));}
 if(imWorker&&!G.AT3LIEGE)importScripts('liegebild.js?v='+v);return G.AT3LIEGE.male(G.MG,w);};      // KH6a: liegende Figur und abgetrenntes Glied fürs Krankenhaus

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
function talentMarke(c,T,M,y0){y0=y0||0;var k=c.getContext('2d'),s='T'+T,f=KK.TALENTFARBE[Math.max(1,Math.min(10,M.barracks.tierOf(T).level))-1];k.save();k.setTransform(1,0,0,1,0,0);k.font='bold 12px monospace';k.textBaseline='middle';k.textAlign='left';
 var b=Math.ceil(k.measureText(s).width)+6;k.globalAlpha=1;k.fillStyle='#14100c';k.fillRect(2,83+y0,b,15);k.strokeStyle=f;k.lineWidth=1;k.strokeRect(2.5,83.5+y0,b-1,14);k.fillStyle=f;k.fillText(s,5,91+y0);k.restore();}
// Person → 1.0-Figur mit Aussehen, Kleidfarbe und Talent (gemeinsam für Minibild und Nahaufnahme: immer dieselbe Person)
function leuteFigur(g0,M){if(g0.ganz)return {g:g0,tal:null};      // GS4: Gladiator mit seinem eigenen Aussehen
 var g=JSON.parse(JSON.stringify(g0)),tuch=g.tuch,tal=g.talent;delete g.tuch;delete g.talent;if(tal!=null)g.potential=tal;delete g.appearance;M.ensureIdentity&&M.ensureIdentity(g);g.appearance=Object.assign({},g.appearance||{},tuch?{cloth:tuch}:{});return {g:g,tal:tal};}
// GS4 (gesicht.js): Standbilder für Listen, Kopf aus der Nahaufnahme. wunsch {gs:[g …] (höchstens 4), hoch} → {bilder:[ImageBitmap|null …], ms}; g.ganz = eigenes Aussehen, sonst Stadtleute
function nahKern(){if(!G.AT3NAHKERN)importScripts('nahaufnahme.js?v='+v);return G.AT3NAHKERN;}
function nahLade(){importScripts('../face-shots.js?v='+v);}
KK.gesichter=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[],fehler='';
 try{(w&&w.gs||[]).slice(0,4).forEach(function(g0){try{var f=leuteFigur(g0,M);aus.push(nahKern().standbild(M,f.g,{hoch:w.hoch,marke:f.tal==null?null:function(c){talentMarke(c,f.tal,M,c.height-100);}},nahLade));}catch(e){aus.push(null);fehler=String(e&&e.stack||e);}});}
 finally{M.s.rng=rng;}
 return {bilder:aus,ms:(G.performance||Date).now()-t0,fehler:fehler};};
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
// MV3 (MARKT_FAHRPLAN.md): Person aus stadtfigur.js figur() für den Marktplatz (Eintrag mit leute:true): Gesicht, Haar, Bart, Kleidfarbe, Panzer und Helm aus derselben Wahl wie ihr Porträt
// (portraitbild.js). Das Ergebnis trägt dazu kleid {kopf (Form aus dem Katalog), farben}: die Kopfbedeckung malt ludus/kunden.js in den Streifen. Gekaufte Stücke in g.enemyGear gehen vor.
function leuteKleid(g0,M){var g=leuteFigur(g0,M).g,P,A=null;if(!G.AT3PORTRAIT&&imWorker)try{importScripts('portraitbild.js?v='+v)}catch(e){}P=G.AT3PORTRAIT;if(P)try{A=P.miniVorher(g,{})}catch(e){}if(!A)return {g:g,kleid:null};
 g=P.frisur(g,A);var V=A.vf.kopf,form=V?typeof V.mini.hut==='string'?V.mini.hut:'filzkappe':A.kopf,T=P.katalog().bauteile.kopf.filter(function(b){return b.id===form})[0],f=(T&&T.farben||[]).slice(),R=g.enemyGear.armor,
  teil=function(def,mat){if(!R[def])R[def]={id:'mv3-'+def,kind:'armor',def:def,q:mat==='metal'?2:1,material:mat,durability:70,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},blood:0}};
 if(V&&/^#/.test(V.karte.hut||''))f=[V.karte.hut];      // Variante: ihre eigene Farbe (A.mhut und A.karte kann schon die Frisur überschrieben haben)
 var TR=P.katalog().bauteile.tracht.filter(function(b){return b.id===A.tracht})[0],tf=TR&&TR.farben||[];if(/^(priesterrock|livree|kostuem)$/.test(A.tracht)&&tf[0])g.appearance.cloth=tf[0];      // verdeckt im Porträt das ganze Kleid
 if(A.tracht==='lederpanzer')teil('chestplate','leather');else if(A.tracht==='kettenhemd')teil('chestplate','metal');if(/^(helm|topfhelm|helm-busch)$/.test(form)){teil('helm','metal');form='keine'}
 return {g:g,kleid:{kopf:form,farben:f,tuch:g.appearance.cloth,tracht:A.tracht,trachtFarben:tf,beruf:A.beruf}};}
KK.ludusbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[],P=Math.PI,sn=M.shieldNearOff,sm=M.skillMoves;
 try{M.shieldNearOff=true;M.skillMoves=HINTEN;(w&&w.gs||[]).slice(0,4).forEach(function(e){if(!e||!e.g||typeof G.OffscreenCanvas!=='function'){aus.push(null);return;}
  try{var lk=e.leute?leuteKleid(e.g,M):null,g=lk?lk.g:JSON.parse(JSON.stringify(e.g)),c=new G.OffscreenCanvas(LB.CW*LB.N,LB.CH*2),k=c.getContext('2d'),e2=.6*Math.max(140,Math.min(215,g.height||180))/180,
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
   if(w.schmal||w.nur==='sparren'){var sp=w.nur==='sparren',zs=zuschnitt(c,sp?4:12,2,LB.CW,LB.CH,LB.AX,LB.AY,!!w.halb,sp?12:0);zs.id=e.id;zs.sitz=sitzH;aus.push(zs);return;}      // UG0
   aus.push({id:e.id,bild:c.transferToImageBitmap(),cw:LB.CW,ch:LB.CH,ax:LB.AX,ay:LB.AY,n:LB.N,sitz:sitzH,kleid:lk&&lk.kleid||undefined});}catch(err){aus.push(null);}});}
 finally{M.s.rng=rng;M.shieldNearOff=sn;M.skillMoves=sm;}
 return {bilder:aus,ms:(G.performance||Date).now()-t0};};
// GM2 (GLADIATORMENUE_FAHRPLAN.md): die Figur für die Bühne im Gladiatormenü (ludus/mann.js): derselbe Zeichner wie ludusbild (stehend, nach rechts, volle Ausrüstung), nur größer gezeichnet statt gestreckt.
// wunsch {g, hoch (1 bis 10), pfeile (GM5: mit Pfeilen hält ein Fernkämpfer den Bogen)} → {bild, w, h, ax, ay, hoch}; Maße in Punkten des Spielfelds mal hoch. Kein Spielzufall.
KK.mannbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,sn=M.shieldNearOff,sm=M.skillMoves,S=Math.max(1,Math.min(10,+w.hoch||8)),W=116,H=80,AX=48,AY=74,c=new G.OffscreenCanvas(W*S,H*S),k=c.getContext('2d');
 try{M.shieldNearOff=true;M.skillMoves=HINTEN;k.imageSmoothingEnabled=false;k.scale(S,S);k.translate(AX,AY);M.renderLudusActors(k,[{g:JSON.parse(JSON.stringify(w.g)),team:0,ammo:w.pfeile|0,energy:100,index:0,baseX:0,baseY:0,down:false,fallSide:-1,id:'gm2',cool:0,x:0,y:0,a:0,state:'idle',moveSpeed:0,phase:0}])}
 finally{M.s.rng=rng;M.shieldNearOff=sn;M.skillMoves=sm}
 return {bild:c.transferToImageBitmap(),w:W*S,h:H*S,ax:AX*S,ay:AY*S,hoch:S}};
// GM5 (GLADIATORMENUE_FAHRPLAN.md): das Körperbild aus 1.0 (arena.js renderBody ohne Rüstung: Narben, Wunden, fehlende Glieder in vollen Farben) für die Seite Body im Gladiatormenü (ludus/mann-seiten.js).
// wunsch {g} → {bild 300 × 360 (ohne die deutsche Zeile unten), teile:[{id, p:[[x, y] …]}]} = dieselben Flächen, auf die 1.0 beim Antippen hört, in Bildpunkten. Kein Spielzufall.
KK.koerperbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,g=JSON.parse(JSON.stringify(w.g)),c=new G.OffscreenCanvas(300,390),z=new G.OffscreenCanvas(300,360),k=3.7*g.height/180,b=Math.max(.98,Math.min(1.18,.85+g.weight/420))*(g.statureWide||1),F;
 try{F=M.renderBody(c,g,'',true)||[]}finally{M.s.rng=rng}
 z.getContext('2d').drawImage(c,0,0);return {bild:z.transferToImageBitmap(),teile:F.map(function(f){return {id:f.id,p:f.points.map(function(q){return [150+q[0]*k*b,352+q[1]*k]})}})}};
// UG0 (UNTERGRUND_FAHRPLAN.md): sparsame Bildstreifen. Grundstreifen: wunsch.schmal → nur Spalten 0–11 (gehen, stehen, sitzen, umschauen), auf den wirklich bemalten
// Kasten zugeschnitten, wunsch.halb → halbe Größe. Sparren (Spalten 12–15) ist dann der eigene Streifen 'sparren', geladen nur, solange gesparrt wird.
// Jeder Streifen trägt seinen Maßstab k: gezeichnet wird mit cw × k, ch × k, Fußpunkt ax × k, ay × k (1 = volle, 2 = halbe Größe). Maße immer gerade, damit halbieren genau aufgeht.
function zuschnitt(c,cols,rows,cw,ch,ax,ay,halb,von){von=von||0;var d=c.getContext('2d').getImageData(von*cw,0,cols*cw,rows*ch).data,W=cols*cw,x0=cw,y0=ch,x1=0,y1=0,x,y,r,o;
 for(y=0;y<rows*ch;y++)for(x=0,o=y*W*4+3;x<W;x++,o+=4)if(d[o]){r=x%cw;if(r<x0)x0=r;if(r>x1)x1=r;r=y%ch;if(r<y0)y0=r;if(r>y1)y1=r}
 if(x1<x0){x0=ax-2;x1=ax+1;y0=ay-2;y1=ay+1}x0-=(ax-x0)&1;y0-=(ay-y0)&1;x0=Math.max(0,x0);y0=Math.max(0,y0);var w=x1-x0+1,h=y1-y0+1;w+=w&1;h+=h&1;
 var k=halb?2:1,t=new G.OffscreenCanvas(w/k*cols,h/k*rows),g=t.getContext('2d');g.imageSmoothingEnabled=!!halb;g.imageSmoothingQuality='high';
 for(y=0;y<rows;y++)for(x=0;x<cols;x++){var sw=Math.min(w,cw-x0),sh=Math.min(h,ch-y0);g.drawImage(c,(von+x)*cw+x0,y*ch+y0,sw,sh,x*w/k,y*h/k,sw/k,sh/k)}
 return {bild:t.transferToImageBitmap(),cw:w/k,ch:h/k,ax:(ax-x0)/k,ay:(ay-y0)/k,n:cols,k:k,bytes:t.width*t.height*4}}
// WK2 (WAFFENKAMMER_FAHRPLAN.md): Waffenbilder für die Waffenkammer unter Tage. Dieselben Zeichner wie 1.0 renderGear (Form und Güte), aber ohne Hintergrund, im Maßstab
// der Hand eines Gladiators auf dem Spielfeld (Faktor 0,6 wie renderLudusActors, × hoch), Waffen hängend (Spitze nach unten), Schilde nur von vorn. Darauf: Rost und Scharten
// in drei Zustandsstufen (gut ab 60 %, abgenutzt ab 25 %, kaputt darunter), Blut ab AT3-Stufe 1. Gleiche Stücke nur einmal (Schlüssel Sorte, Güte, Material, Zustand, Stufe).
// wunsch {stuecke:[kurz] (höchstens 400), hoch} → {bild (ein Bogen), teile:{schluessel:{x, y, w, h, ax, ay}}, n, ms, bytes}. ax, ay = Griff (Haken) im Bild. Kein Spielzufall.
var WB_DREH=Math.PI/2+.35,WB={weapon:.6/1.25,shield:.6/1.65,armor:.6/1.65},WB_GRUND='#172327';
function wbStufeZ(s){var z=s&&s.zustand!=null?s.zustand:1;return z>=.6?0:z>=.25?1:2}
KK.waffenSchluessel=function(s){return [s.kind,s.def,s.q|0,s.mat||s.material||'metal',wbStufeZ(s),Math.min(5,s.stufe|0)].join('|')+(s.modell?'|'+s.modell:'')};
KK.waffenbild=function(w){vorbereiten();var M=G.MG,t0=(G.performance||Date).now(),hoch=Math.max(.5,Math.min(3,+(w&&w.hoch)||1)),S=Math.round(160*hoch),teile={},liste=[],sa=M.shieldArt;
 function hs(a,b){var x=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;x=Math.imul(x^(x>>>13),1274126177);x^=x>>>16;return (x>>>0)/4294967296}
 try{M.shieldArt={on:function(){return false}};(w&&w.stuecke||[]).slice(0,400).forEach(function(s){if(!s||typeof G.OffscreenCanvas!=='function')return;var key=KK.waffenSchluessel(s);if(teile[key])return;
  var item={id:'wk-'+key,kind:s.kind,def:s.def,q:Math.max(0,Math.min(6,s.q|0)),material:s.mat||s.material||'metal',durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},blood:0};if(s.modell)item.modell=s.modell;
  var c=new G.OffscreenCanvas(S,S),k=c.getContext('2d',{willReadFrequently:true}),fr=k.fillRect,tr=k.translate,sc=k.scale,erst=0,zw=0;
  k.fillRect=function(x,y,ww,hh){if(!x&&!y&&ww===120&&hh===76&&String(this.fillStyle).toLowerCase()===WB_GRUND)return;return fr.call(this,x,y,ww,hh)};
  k.translate=function(x,y){if(!erst++){tr.call(this,S/2,S/2);if(s.kind==='weapon')k.rotate(WB_DREH);return}return tr.call(this,x,y)};
  k.scale=function(a,b){if(!zw++)return sc.call(this,WB[s.kind]*hoch,WB[s.kind]*hoch);return sc.call(this,a,b)};
  try{M.renderGear({width:0,height:0,getContext:function(){return k}},item)}catch(err){return}
  k.fillRect=fr;k.translate=tr;k.scale=sc;k.setTransform(1,0,0,1,0,0);
  // Griff (Haken): Hand der 1.0-Waffe bei (−8, 0), mitgedreht; Schild und Rüstung hängen oben in der Mitte
  var q=k.getImageData(0,0,S,S),d=q.data,x0=S,y0=S,x1=-1,y1=-1,x,y,o,st=wbStufeZ(s),ks=Math.min(5,s.stufe|0),sd=key.length*131+key.charCodeAt(4)*7;
  for(y=0;y<S;y++)for(x=0;x<S;x++){o=(y*S+x)*4;if(d[o+3]<40){d[o+3]=0;continue}d[o+3]=255;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
   var r=d[o],gg=d[o+1],b=d[o+2],grau=Math.abs(r-gg)<26&&Math.abs(gg-b)<30&&r>70,z=hs(x*7+y*131,sd);
   if(grau&&st>0&&z<(st===1?.22:.5)){var f=z<.08?[124,52,24]:z<.2?[150,78,38]:[112,86,64];d[o]=f[0];d[o+1]=f[1];d[o+2]=f[2]}       // Rost und Flecken
   if(grau&&ks>0&&z>1-.05*ks-.02){d[o]=110+(z*60|0);d[o+1]=18;d[o+2]=14}}                                                              // Blut, das nicht mehr abgeht
  if(x1<0)return;
  if(st===2&&s.kind!=='armor')for(var n=0;n<3;n++){var sy=y0+Math.round((y1-y0)*(.45+n*.17)),sx;for(sx=x1;sx>x0&&d[(sy*S+sx)*4+3]===0;sx--);if(sx>x0){o=(sy*S+sx)*4;d[o+3]=0;if(sx-1>x0)d[o-1]=0}}   // Scharten an der Schneide
  k.putImageData(q,0,0);
  var RW=WB_DREH,ax=s.kind==='weapon'?Math.round(S/2-8*WB.weapon*hoch*Math.cos(RW)):Math.round((x0+x1)/2),ay=s.kind==='weapon'?Math.round(S/2-8*WB.weapon*hoch*Math.sin(RW)):y0;
  liste.push({key:key,c:c,x0:x0,y0:y0,w:x1-x0+1,h:y1-y0+1,ax:ax-x0,ay:ay-y0})});}
 finally{M.shieldArt=sa}
 // ein Bogen, Reihen nach Höhe
 liste.sort(function(a,b){return b.h-a.h});var BW=512,px=0,py=0,rh=0;liste.forEach(function(e){if(px+e.w+1>BW){px=0;py+=rh+1;rh=0}e.px=px;e.py=py;px+=e.w+1;rh=Math.max(rh,e.h)});
 var H=Math.max(1,py+rh),bg=new G.OffscreenCanvas(BW,H),g=bg.getContext('2d');liste.forEach(function(e){g.drawImage(e.c,e.x0,e.y0,e.w,e.h,e.px,e.py,e.w,e.h);teile[e.key]={x:e.px,y:e.py,w:e.w,h:e.h,ax:e.ax,ay:e.ay}});
 return {bild:bg.transferToImageBitmap(),teile:teile,n:liste.length,hoch:hoch,ms:(G.performance||Date).now()-t0,bytes:BW*H*4}};
// TH1 (TOTENHALLE_FAHRPLAN.md): Geister der Halle der Toten. Dieselbe 1.0-Figur wie ludusbild (stehend, mit Ausrüstung und fehlenden Körperteilen), einmal fertig eingefärbt:
// art 'geist' = blau und durchscheinend, Umriss leuchtet, Füße lösen sich in Schwaden auf (3 Spalten = 3 Schwadenbilder), 'stein' = Statue (1 Spalte), 'echt' = unverändert (1 Spalte).
// wunsch {gs:[{id, art, g | look | saat, zeug}] (höchstens 12)}: g = ganze 1.0-Daten; look = Momentaufnahme beim Tod wie hall.js ({appearance,height,weight,muscle,fat,missing,gear});
// saat = erfundener Toter aus einer Zahl, zeug = [Waffe, Schild, [Rüstungsteile]]; nichts davon = grauer Geist ohne Gesicht. → {bilder:[{id, bild, cw, ch, ax, ay, n, bytes}|null …], ms}
// mass (optional, TH3) = Maßstab der Figur, für die kleinere Statue auf dem Sockel. Verbraucht keinen Spielzufall. Blick nach rechts, gespiegelt wird beim Zeichnen. Notausschalter ?th1=0 (die Halle fragt dann nicht).
KK.geisterbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[],sn=M.shieldNearOff,sm=M.skillMoves,W=LB.CW,H=LB.CH,AX=LB.AX,AY=LB.AY;
 function stueck(k,d){return d?{id:'th-'+d,kind:k,def:d,q:1,material:'metal',durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},blood:0}:null}
 function person(e){if(e.g)return JSON.parse(JSON.stringify(e.g));M.s.rng=((e.saat==null?1:e.saat)>>>0)||1;var L=e.look,g,C=G.crypto,ku='th-'+(((e.saat==null?1:e.saat)>>>0)||1);      // gleiche Saat = gleicher Toter: 1.0 leitet das Aussehen aus der Zufallskennung ab
  if(C&&C.randomUUID)Object.defineProperty(C,'randomUUID',{value:function(){return ku},configurable:true});try{g=M.makeGladiator(0)}finally{if(C&&Object.prototype.hasOwnProperty.call(C,'randomUUID'))delete C.randomUUID}g.scars=[];
  if(L){Object.assign(g.appearance,JSON.parse(JSON.stringify(L.appearance||{})));['height','weight','muscle','fat'].forEach(function(k){if(L[k]!=null)g[k]=L[k]});(L.missing||[]).forEach(function(k){if(g.body&&g.body[k])g.body[k].missing=true})}
  else if(e.saat==null)Object.assign(g.appearance,{skin:'#9a8a78',shade:'#7d6f60',hair:'#3b3a35',cloth:'#5c5a52'});
  var ge=L&&L.gear||{},z=e.zeug,ar={};if(z)(z[2]||[]).forEach(function(d){ar[d]=stueck('armor',d)});
  g.equipment={weapon:null,secondary:null,shield:null,armor:{}};g.enemyGear={weapon:z?stueck('weapon',z[0]):ge.weapon||null,secondary:null,shield:z?stueck('shield',z[1]):ge.shield||null,armor:z?ar:ge.armor||{}};return g}
 function farbe(l,r){var i=0;while(i<r.length-2&&l>r[i+1][0])i++;var a=r[i],b=r[i+1],u=Math.max(0,Math.min(1,(l-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u]}
 var BLAU=[[0,20,34,66],[70,58,100,160],[140,126,180,232],[235,232,247,255]],STEIN=[[0,40,39,36],[80,92,90,82],[160,150,147,134],[240,205,201,186]];
 try{M.shieldNearOff=true;M.skillMoves=HINTEN;(w&&w.gs||[]).slice(0,12).forEach(function(e){if(!e||typeof G.OffscreenCanvas!=='function'){aus.push(null);return}
  try{var g=person(e),c=new G.OffscreenCanvas(W,H),k=c.getContext('2d',{willReadFrequently:true}),art=e.art||'geist',n=art==='geist'?3:1,ohne=art!=='geist'&&art!=='stein'&&e.saat==null&&!e.g&&!e.look;
   k.save();k.translate(AX,AY);if(e.mass)k.scale(e.mass,e.mass);M.renderLudusActors(k,[{g:g,team:0,ammo:0,energy:100,index:0,baseX:0,baseY:0,down:false,fallSide:-1,id:'th-'+e.id,cool:0,x:0,y:0,a:0,state:'idle',moveSpeed:0,phase:0}]);k.restore();
   var q=k.getImageData(0,0,W,H),d=q.data,t=new G.OffscreenCanvas(W*n,H),z=t.getContext('2d',{willReadFrequently:true}),o=z.createImageData(W*n,H),a=o.data,x,y,i,j,f,v;
   if(art==='echt'&&!ohne)z.drawImage(c,0,0);
   else{for(f=0;f<n;f++)for(y=0;y<H;y++)for(x=0;x<W;x++){var sx=x,h=AY-y,al=1;      // h = Höhe über dem Fuß
     if(art==='geist'){if(h<-1)continue;if(h<20){var u=(20-h)/20;sx=x+Math.round(Math.sin(y*.55+f*2.09)*2.6*u);al=Math.pow(Math.max(0,h+1)/21,.8);v=((x*7+y*13+f*5)*2654435761>>>0)/4294967296;if(v<u*.62)continue}}
     if(sx<0||sx>=W)continue;i=(y*W+sx)*4;j=(y*W*n+f*W+x)*4;
     if(d[i+3]<60){if(art==='geist'&&h>6){var rand=(sx>0&&d[i-1]>150)||(sx<W-1&&d[i+7]>150)||(y>0&&d[i-W*4+3]>150)||(y<H-1&&d[i+W*4+3]>150);if(rand){a[j]=196;a[j+1]=228;a[j+2]=255;a[j+3]=Math.round(92*al)}}continue}
     var l=d[i]*.3+d[i+1]*.59+d[i+2]*.11,r=farbe(l,art==='stein'?STEIN:BLAU),m=art==='stein'?.04:.14;
     a[j]=r[0]*(1-m)+d[i]*m;a[j+1]=r[1]*(1-m)+d[i+1]*m;a[j+2]=r[2]*(1-m)+d[i+2]*m;a[j+3]=art==='stein'?d[i+3]:Math.round(196*al)}
    z.putImageData(o,0,0)}
   var b=zuschnitt(t,n,1,W,H,AX,AY,false,0);b.id=e.id;b.name=g.name;aus.push(b)}catch(err){aus.push(null);w.fehler=String(err&&err.message||err)}})}
 finally{M.s.rng=rng;M.shieldNearOff=sn;M.skillMoves=sm}
 return {bilder:aus,ms:(G.performance||Date).now()-t0,fehler:w&&w.fehler||''}};
// Übungsstreifen für das Trainingsgelände: wunsch {gs:[{id, g, uebung, dir}] (höchstens 4)} → {bilder:[{id, uebung, dir, bild, cw, ch, ax, ay, k, n, treffer, dauer:[ms je Bild]}|null …], ms}.
// uebung: hauen, bogen, armbrust, heben, druecken, klettern, balancieren, boxen (je 12 Bilder, eine Richtung: dir 0 rechts, 1 links) und sparren (4 Bilder, beide Richtungen in
// zwei Zeilen). treffer = Nummer des Bilds, in dem der Schlag sitzt, der Schuss fliegt oder der Stein aufsetzt. Gezeichnet mit der 1.0-Figur (renderLudusActors); Hände, Füße
// und Rumpf über den vorhandenen Anschluss der Könnensstufen (M.skillMoves), Gerät in der Hand über M.figureDecor, beides nur für die Dauer des Auftrags gesetzt.
// Holzwaffen und Holzschilde mit weapon-art.js/schild-art.js (erst beim ersten Auftrag geladen, danach wieder abgehängt, damit die übrigen Bilder gleich bleiben).
var UEB=KK.UEBUNGEN={
 // Tragen (Rückmeldung Thomas 25.12.2026): etwas bringen, ohne eigene Waffe. bringen = auf beiden Händen vor dem Leib, schultern = lange Waffe über der Schulter; 0–7 gehen, 8 stehen, 9 umsehen, 10 ans Regal reichen, 11 bücken.
 // Mit hand (Mitte), haende [[rechts x, y, links x, y]] in Weltpunkten zum Fuß und haut: das Ding malt, wer die Figur zeichnet, die Finger kommen danach darüber
 bringen:{treffer:10,dauer:[90,90,90,90,90,90,90,90,200,200,200,200]},
 schultern:{treffer:10,dauer:[90,90,90,90,90,90,90,90,200,200,200,200]},
 hauen:{treffer:6,dauer:[130,90,90,110,150,45,110,90,60,80,90,140]},
 bogen:{treffer:8,dauer:[170,140,110,110,120,160,220,260,60,90,130,190]},
 armbrust:{treffer:9,dauer:[170,190,190,190,170,150,160,200,240,70,110,200]},
 heben:{treffer:10,dauer:[180,150,130,130,170,120,90,230,190,130,120,320]},
 druecken:{treffer:5,dauer:[140,120,110,110,90,140,160,130,110,110,120,130]},
 schieben:{treffer:5,dauer:[130,110,110,120,100,130,150,130,110,110,110,120]},      // MV0 (MARKT_FAHRPLAN.md): Karren schieben (wie druecken, ohne Schild); Klinge polieren
 polieren:{treffer:4,dauer:[80,70,70,70,90,70,70,70,90,70,70,80]},
 kaemmen:{treffer:5,dauer:[150,130,90,80,80,90,170,110,90,90,100,120]},      // MV13b (MARKT_FAHRPLAN.md): der Barbier kämmt einen Kopf an der Leine (Kampfarm von oben nach unten, die andere Hand hält ihn fest), mit hand
 klettern:{treffer:6,dauer:[140,110,90,90,100,130,140,110,90,90,100,130]},
 balancieren:{treffer:6,dauer:[140,130,130,120,140,60,150,100,110,120,120,140]},
 boxen:{treffer:7,dauer:[120,90,90,90,110,120,120,70,90,90,130,110]},
 pruefling:{treffer:9,dauer:[90,90,90,90,90,90,90,90,200,200,120,120]},      // KH7: Stationen im Assessment Center, mit hand
 ziehen:{treffer:6,dauer:[110,90,90,90,100,120,170,110,90,90,90,110]},      // UG4a: am Seil ziehen und nachgreifen; Klimmzug (Hände an der Stange, wer zeichnet, hebt die Figur)
 klimmzug:{treffer:6,dauer:[220,130,110,110,120,150,240,170,100,100,130,200]},
 deichsel:{treffer:3,dauer:[90,80,80,90,80,80,90,80,80,90,80,80]},      // MV5 (MARKT_FAHRPLAN.md): Karren an der Deichsel ziehen (Hände hinter dem Leib am Querholz); Last auf dem Kopf tragen (0–7 gehen, 8–11 abwerfen);
 tragen:{treffer:10,dauer:[90,90,90,90,90,90,90,90,120,90,70,120]},      // in der Kette auffangen (0–5) und weiterwerfen (6–11). Mit hand = Handmitte je Bild; rueck = Rückenansicht
 werfen:{treffer:9,dauer:[120,70,80,90,90,80,80,80,70,60,90,120]},
 feilschen:{treffer:10,dauer:[200,200,200,200,200,200,200,200,200,200,200,200]},      // MV12 (MARKT_FAHRPLAN.md): keine Übung, zwölf Gesten in Paaren: Kunde (Hand aufhalten, abwinken, Münzen zählen, weinen, Arme hoch und auf die Ware zeigen, Handschlag)
 handeln:{treffer:10,dauer:[200,200,200,200,200,200,200,200,200,200,200,200]}};      // und Händler hinter dem Tisch (fordern, leiden, abwinken, Münze beißen und Verbeugung, Schulterzucken und zählen, Handschlag über den Tisch)
// Schild am abgewandten Arm (Rückmeldung Thomas 15.12.2026): in allen Übungsstreifen und in den Grundstreifen (ludusbild) liegt der Rumpf vor dem Schild, wie schon bei KS6. Dafür gilt für die Dauer des Auftrags die
// Reihenfolge ohne KS-Schild (M.shieldNearOff) über den vorhandenen Anschluss M.skillMoves; die Schildhand rückt so weit vor, dass man ihn vor der Brust noch gut sieht. 1.0 bleibt unverändert
var HINTEN={active:true,motion:function(a,w,r){return r},pose:function(a,w,o,m,off,an){if(!o.shield||a.shieldBashTimer>0||a.swingKind==='spin')return null;return {main:m,off:{x:Math.max(off.x,o.chest.x+12),y:o.chest.y+9},angle:an}}};
var ZC={W:176,H:164,AX:78,AY:132},ART={};
// Beide malen ihre Waffenbilder einmal auf document.createElement('canvas'); im Kern steht dort nur eine Attrappe, darum bekommen sie genau für ihr Zeichnen eine OffscreenCanvas
function mitBild(A){if(!A)return null;var o=Object.assign({},A);['draw','sprite','dripPoint'].forEach(function(n){if(A[n])o[n]=function(){var d=G.document,ce=d&&d.createElement;if(!imWorker||!d)return A[n].apply(A,arguments);
 d.createElement=function(x){return x==='canvas'?new G.OffscreenCanvas(1,1):ce.apply(d,arguments)};try{return A[n].apply(A,arguments)}finally{d.createElement=ce}}});return o}
function holzart(M){if(!ART.w){var sw=M.weaponArt,ss=M.shieldArt;if(!sw&&imWorker)importScripts('../weapon-art.js?v='+v);if(!ss&&imWorker)importScripts('../schild-art.js?v='+v);ART.w=mitBild(M.weaponArt);ART.s=mitBild(M.shieldArt);M.weaponArt=sw;M.shieldArt=ss}return ART}
// NG2 (ARSENAL_FAHRPLAN.md): Arsenal-Stücke (Feld modell). Der Kern malt Grundwaffen weiter ohne weapon-art.js; erst das erste Stück mit Modell lädt arsenalbild.js und den abgehängten Waffenzeichner
G.MG&&imWorker&&(function(M){var aus=/[?&]ng2?=0(?![0-9])/.test(G.location.search);M.modellKunst=function(){return holzart(M).w};
 M.modellBild=function(it){if(aus||!it||!it.modell)return null;try{importScripts('arsenalbild.js?v='+v)}catch(e){aus=true;return null}return M.modellBild(it)};
 // NG3: Schilde und Rüstungen ebenso, gezeichnet von arsenalruestung.js; Grundstücke malt der Kern wie bisher
 var aus3=aus||/[?&]ng3=0(?![0-9])/.test(G.location.search);['modellSchild','modellRuestung'].forEach(function(n){M[n]=function(it){if(aus3||!it||!/^n[sr]\d{3}$/.test(it.modell))return null;try{if(!G.AT3ARSENALBILD)importScripts('arsenalbild.js?v='+v);importScripts('arsenalruestung.js?v='+v)}catch(e){aus3=true;return null}return M[n](it)}})})(G.MG);
function leih(def,kind){return {id:'ug-leih-'+def,kind:kind||'weapon',def:def,q:0,durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},blood:0,trainingWood:true}}
// Haltung je Bild: [Körper tiefer, Vorlage, Hand rechts x, y, Hand links x, y, Fuß rechts x, y, Fuß links x, y, Neigung]; Figurenkoordinaten von 1.0 (Boden 0, Schulter −49, Blick nach +x)
var HALT={
 bringen:[[5,-2,25,-39.0,20,-35.0,14,0,-14,0,-0.02],[3,-2,25,-38.8,20,-34.8,7,0,-7,-4,-0.02],[1.5,-2,25,-38.5,20,-34.5,0,0,0,-6,-0.02],[3,-2,25,-38.8,20,-34.8,-7,0,7,-4,-0.02],[5,-2,25,-39.0,20,-35.0,-14,0,14,0,-0.02],[3,-2,25,-39.2,20,-35.2,-7,-4,7,0,-0.02],[1.5,-2,25,-39.5,20,-35.5,0,-6,0,0,-0.02],[3,-2,25,-39.2,20,-35.2,7,-4,-7,0,-0.02],[2,-2,25,-39,20,-35,4,0,-5,0,-0.03],[2,-1,25,-40,20,-36,4,0,-5,0,0.05],[1,5,30,-62,25,-57,6,0,-6,0,0.02],[8,14,30,-27,25,-24,7,0,-8,0,0.16]],
 schultern:[[5,3,22,-49.0,6.5,-29.5,14,0,-14,0,0.03],[3,3,22,-48.8,1.2,-28.3,7,0,-7,-4,0.03],[1.5,3,22,-48.5,-4.0,-27.0,0,0,0,-6,0.03],[3,3,22,-48.8,-9.2,-28.3,-7,0,7,-4,0.03],[5,3,22,-49.0,-14.5,-29.5,-14,0,14,0,0.03],[3,3,22,-49.2,-9.2,-28.3,-7,-4,7,0,0.03],[1.5,3,22,-49.5,-4.0,-27.0,0,-6,0,0,0.03],[3,3,22,-49.2,1.2,-28.3,7,-4,-7,0,0.03],[2,1,22,-49,-7,-27,4,0,-5,0,0],[2,1,22,-49,-7,-27,4,0,-5,0,0.05],[1,5,29,-60,20,-50,6,0,-6,0,0.02],[8,14,30,-30,22,-26,7,0,-8,0,0.16]],
 schieben:[[3,8,23,-45,26,-40,6,0,-10,0,.07],[4,10,23,-45,26,-40,6,0,-12,0,.1],[5,12,24,-44,27,-39,9,-3,-14,0,.13],[6,14,24,-44,27,-39,11,0,-15,0,.15],[6,14,24,-44,27,-39,11,0,-13,-3,.14],[7,16,25,-43,28,-38,11,0,-9,0,.17],
  [7,16,25,-43,28,-38,10,0,-10,0,.16],[6,13,24,-44,27,-39,9,0,-13,0,.13],[5,11,24,-44,27,-39,7,-3,-13,0,.1],[4,9,23,-45,26,-40,3,0,-12,0,.08],[4,8,23,-45,26,-40,4,0,-8,-3,.07],[3,8,23,-45,26,-40,6,0,-9,0,.07]],
 deichsel:[[6.6,13.2,-25,-36,-19,-35,14,0,-12,0,0.17],[5.8,11.9,-25,-36,-19,-35,12.3,0,-10.3,-2.5,0.17],[4.2,10.6,-25,-36,-19,-35,7.5,0,-5.5,-4.3,0.17],[3.4,10.8,-25,-36,-19,-35,1,0,1,-5,0.17],[4.2,12.1,-25,-36,-19,-35,-5.5,0,7.5,-4.3,0.17],[5.8,13.4,-25,-36,-19,-35,-10.3,0,12.3,-2.5,0.17],[6.6,13.2,-25,-36,-19,-35,-12,0,14,0,0.17],[5.8,11.9,-25,-36,-19,-35,-10.3,-2.5,12.3,0,0.17],[4.2,10.6,-25,-36,-19,-35,-5.5,-4.3,7.5,0,0.17],[3.4,10.8,-25,-36,-19,-35,1,-5,1,0,0.17],[4.2,12.1,-25,-36,-19,-35,7.5,-4.3,-5.5,0,0.17],[5.8,13.4,-25,-36,-19,-35,12.3,-2.5,-10.3,0,0.17]],
 tragen:[[3.7,1,11,-80.8,-7,-80.8,10,0,-10,0,0.02],[2.5,1,11,-82,-7,-82,7.1,0,-7.1,-3.5,0.02],[1.3,1,11,-83.2,-7,-83.2,0,0,0,-5,0.02],[2.5,1,11,-82,-7,-82,-7.1,0,7.1,-3.5,0.02],[3.7,1,11,-80.8,-7,-80.8,-10,0,10,0,0.02],[2.5,1,11,-82,-7,-82,-7.1,-3.5,7.1,0,0.02],[1.3,1,11,-83.2,-7,-83.2,0,-5,0,0,0.02],[2.5,1,11,-82,-7,-82,7.1,-3.5,-7.1,0,0.02],[7,-5,6,-76,-10,-74,6,0,-8,0,-0.08],[3,4,20,-80,8,-82,8,0,-8,0,0.08],[2,10,32,-66,24,-64,10,0,-8,-2,0.16],[3,6,22,-46,16,-44,8,0,-8,0,0.06]],
 werfen:[[4,-5,-24,-54,-29,-48,6,0,-8,0,-0.06],[4,-6,-25,-52,-30,-46,6,0,-8,0,-0.08],[7,-5,-20,-42,-27,-37,6,0,-9,0,-0.07],[11,-3,-9,-31,-17,-28,7,0,-9,0,-0.03],[12,0,2,-28,-7,-26,7,0,-9,0,0.02],[11,3,10,-29,1,-27,7,0,-9,0,0.06],[8,5,18,-35,9,-32,8,0,-9,0,0.08],[5,8,25,-46,17,-43,9,0,-8,0,0.1],[3,9,30,-56,23,-52,9,0,-8,-2,0.12],[2,10,33,-63,26,-59,9,0,-8,-3,0.13],[3,6,26,-58,20,-54,8,0,-8,0,0.07],[4,-2,-12,-50,-18,-45,7,0,-8,0,-0.02]],
 feilschen:[[-3,3,24,-46,6,-32,4,0,-5,0,.03],[-3,4,27,-53,6,-32,4,0,-5,0,.04],[-3,-3,17,-65,9,-61,4,0,-6,0,-.05],[-3,-4,25,-60,2,-65,4,0,-6,0,-.07],[-2,4,16,-43,11,-40,4,0,-5,0,.08],[-2,4,20,-49,11,-40,4,0,-5,0,.08],
  [-1,5,10,-67,6,-66,4,0,-5,0,.14],[3,7,10,-64,6,-63,5,0,-6,0,.2],[-4,-2,22,-74,-19,-70,5,0,-6,0,-.04],[-1,8,30,-38,-4,-34,6,0,-6,0,.1],[-5,12,28,-88,-3,-33,6,0,-7,0,.11],[-5,12,28,-84,-3,-33,6,0,-7,0,.12]],
 handeln:[[-3,4,25,-49,8,-33,4,0,-5,0,.04],[-3,2,20,-69,8,-33,4,0,-5,0,0],[-3,-5,9,-54,-12,-39,4,0,-6,0,-.1],[-2,-7,9,-54,5,-71,4,0,-7,0,-.14],[-3,-2,18,-64,9,-61,4,0,-6,0,-.04],[-3,-3,25,-60,2,-64,4,0,-6,0,-.06],
  [-3,1,11,-67,4,-37,4,0,-5,0,0],[0,13,15,-36,8,-34,6,0,-8,0,.3],[-3,-1,21,-55,-19,-55,4,0,-5,0,0],[-2,4,18,-46,11,-41,4,0,-5,0,.08],[1,15,33,-33,10,-32,8,0,-8,0,.19],[1,15,33,-29,10,-32,8,0,-8,0,.2]],
 kaemmen:[[0,4,22,-70,21,-38,5,0,-6,0,0.04],[0,4,24,-71,21,-38,5,0,-6,0,0.04],[0,4,27,-68,21,-38,5,0,-6,0,0.04],[0,4,29,-63,21,-38,5,0,-6,0,0.09],[0,4,30,-57,21,-38,5,0,-6,0,0.09],[0,4,29,-51,21,-38,5,0,-6,0,0.09],[0,4,28,-46,21,-38,5,0,-6,0,0.09],[0,4,25,-46,21,-38,5,0,-6,0,0.09],[0,4,23,-51,21,-38,5,0,-6,0,0.04],[0,4,22,-58,21,-38,5,0,-6,0,0.04],[0,4,21,-64,21,-38,5,0,-6,0,0.04],[0,4,21,-68,21,-38,5,0,-6,0,0.04]],
 polieren:[[4,12,14,-27,33,-25,6,0,-6,0,0.12],[4,12,19,-26,33,-25,6,0,-6,0,0.135],[4,12,24,-26,33,-25,6,0,-6,0,0.15],[4,12,28,-26,33,-25,6,0,-6,0,0.162],[4,12,31,-26,33,-25,6,0,-6,0,0.171],[4,12,28,-26,33,-25,6,0,-6,0,0.162],[4,12,24,-26,33,-25,6,0,-6,0,0.15],[4,12,19,-26,33,-25,6,0,-6,0,0.135],[4,12,14,-27,33,-25,6,0,-6,0,0.12],[4,12,20,-27,33,-25,6,0,-6,0,0.138],[4,12,26,-26,33,-25,6,0,-6,0,0.156],[4,12,21,-26,33,-25,6,0,-6,0,0.141]],
 heben:[[15,11,18,-22,9,-22,4,0,-3,0,0],[15,9,18,-23,9,-23,4,0,-3,0,-.02],[9,6,17,-31,8,-31,4,0,-3,0,-.02],[4,2,16,-42,6,-42,4,0,-3,0,0],[2,-2,14,-52,3,-52,4,0,-3,0,-.03],[7,-1,13,-55,2,-55,5,0,-4,0,0],
  [1,0,11,-70,0,-70,5,0,-4,0,0],[0,-1,11,-76,-2,-76,5,0,-4,0,-.02],[0,1,13,-76,0,-76,5,0,-4,0,.03],[4,4,16,-52,6,-52,4,0,-3,0,0],[14,11,18,-23,9,-23,4,0,-3,0,.02],[5,10,12,-31,6,-31,5,0,-4,0,.05]],
 druecken:[[3,6,15,-44,22,-47,6,0,-9,0,.05],[4,8,16,-43,23,-47,6,0,-11,0,.08],[5,9,17,-43,23,-47,9,-3,-12,0,.1],[6,11,18,-42,24,-46,11,0,-13,0,.12],[6,10,17,-42,22,-46,11,0,-10,-3,.1],[8,15,22,-41,30,-45,11,0,-8,0,.17],
  [8,14,22,-41,29,-45,11,0,-9,0,.16],[7,11,19,-42,26,-46,9,0,-11,0,.1],[5,7,16,-43,22,-47,7,-3,-11,0,.04],[4,4,14,-44,20,-48,3,0,-10,0,0],[4,3,14,-44,20,-48,4,0,-7,-3,-.02],[3,5,15,-44,21,-47,6,0,-8,0,.02]],
 klettern:[[0,2,14,-76,14,-52,6,-7,4,-15,0],[0,2,14,-72,14,-56,6,-9,4,-12,.02],[0,1,14,-67,13,-63,6,-11,4,-9,.03],[0,1,14,-62,11,-70,6,-13,4,-7,.03],[0,1,14,-57,12,-76,6,-15,4,-6,.02],[0,2,14,-53,14,-77,6,-16,4,-6,0],
  [0,2,14,-52,14,-76,6,-15,4,-7,0],[0,2,14,-56,14,-72,6,-12,4,-9,-.02],[0,1,13,-63,14,-67,6,-9,4,-11,-.03],[0,1,11,-70,14,-62,6,-7,4,-13,-.03],[0,1,12,-76,14,-57,6,-6,4,-15,-.02],[0,2,14,-77,14,-53,6,-6,4,-16,0]],
 balancieren:[[2,0,15,-42,-4,-44,0,0,-1,0,0],[3,-2,14,-45,-5,-42,0,0,-1,0,-.08],[2,1,16,-40,-3,-45,0,0,-1,0,.07],[3,-1,14,-43,-5,-43,0,0,-1,0,-.04],[5,-5,7,-44,-12,-43,1,0,-3,0,-.07],[4,4,22,-46,3,-44,5,-3,-2,0,.04],
  [4,9,30,-47,11,-45,9,0,-3,0,.09],[4,8,28,-46,9,-44,9,0,-3,0,.08],[2,2,20,-50,1,-40,8,-9,-2,0,-.1],[2,-3,16,-54,-4,-40,6,-12,-2,0,-.16],[3,2,16,-40,-3,-48,3,-4,-2,0,.1],[2,0,15,-42,-4,-44,0,0,-1,0,.03]],
 boxen:[[3,1,17,-57,11,-54,7,0,-7,0,0],[5,0,15,-56,10,-55,7,0,-7,0,-.02],[3,5,33,-58,9,-55,9,0,-7,0,.04],[3,3,23,-57,10,-55,8,0,-7,0,.02],[3,0,16,-57,11,-54,7,0,-7,0,0],[6,-4,10,-52,14,-56,7,0,-8,0,-.06],
  [7,-6,3,-48,16,-57,7,0,-9,0,-.09],[3,11,38,-60,6,-54,10,0,-6,-1,.1],[3,10,36,-59,6,-54,10,0,-6,-1,.09],[3,4,22,-56,10,-55,8,0,-7,0,.03],[10,4,16,-54,12,-52,7,0,-8,0,.05],[5,2,17,-57,11,-54,7,0,-7,0,.01]],
 ziehen:[[0,4,15,-78,15,-67,7,0,-8,0,.02],[1,3,15,-74,15,-63,7,0,-8,0,0],[3,1,15,-67,15,-56,7,0,-8,0,-.03],[6,-2,15,-58,15,-47,8,0,-9,0,-.07],[9,-5,15,-48,15,-38,9,0,-10,0,-.11],[11,-7,15,-41,15,-31,9,0,-10,0,-.14],
  [11,-7,15,-40,15,-30,9,0,-10,0,-.14],[10,-5,15,-41,15,-40,9,0,-10,0,-.1],[7,-2,15,-42,15,-58,8,0,-9,0,-.05],[4,1,15,-50,15,-69,8,0,-9,0,-.01],[2,3,15,-64,15,-70,7,0,-8,0,.01],[0,4,15,-76,15,-68,7,0,-8,0,.02]],
 // KH7 (MEDICUS_FAHRPLAN.md): ein Streifen für die Stationen 1 bis 4 im Assessment Center: 0–3 Last über dem Kopf tragen, 4–7 Last hinter sich herziehen, 8 am Haken hängen, 9 hochgezogen, 10 Arme hoch vor Schreck, 11 Hände schützend am Kopf
 pruefling:[[3.7,1,11,-80.8,-7,-80.8,10,0,-10,0,.02],[1.3,1,11,-83.2,-7,-83.2,0,0,0,-5,.02],[3.7,1,11,-80.8,-7,-80.8,-10,0,10,0,.02],[1.3,1,11,-83.2,-7,-83.2,0,-5,0,0,.02],
  [6.6,13.2,-25,-36,-19,-35,14,0,-12,0,.17],[3.4,10.8,-25,-36,-19,-35,1,0,1,-5,.17],[6.6,13.2,-25,-36,-19,-35,-12,0,14,0,.17],[3.4,10.8,-25,-36,-19,-35,1,-5,1,0,.17],
  [0,0,12,-79,-4,-79,3,-3,-3,-2,0],[0,-1,12,-54,-4,-54,4,-11,-2,-12,0],[-3,-3,24,-80,-19,-78,9,-5,-9,-2,-.05],[7,6,13,-68,2,-66,7,0,-8,0,.14]],
 klimmzug:[[0,0,12,-79,-4,-79,3,-3,-3,-2,0],[0,0,12,-78,-4,-78,4,-4,-3,-3,0],[0,1,12,-74,-4,-74,5,-7,-2,-6,.02],[0,1,12,-68,-4,-68,6,-10,-1,-9,.03],[0,1,12,-62,-4,-62,6,-12,-1,-11,.03],[0,0,12,-57,-4,-57,5,-12,-2,-12,.02],
  [0,-1,12,-54,-4,-54,4,-11,-2,-12,0],[0,-1,12,-54,-4,-54,3,-10,-3,-11,-.02],[0,0,12,-60,-4,-60,4,-7,-3,-9,-.01],[0,0,12,-69,-4,-69,5,-4,-4,-6,0],[0,0,12,-77,-4,-77,4,-2,-4,-3,.02],[0,0,12,-79,-4,-79,2,-2,-4,-2,-.01]]};
// ARM1: Hier halten beide Hände etwas vor dem Körper: Unterarm und Hand des hinteren Arms liegen vor dem Rumpf (arena.js a.armFront). Über Schulterhöhe (Stein gestemmt) und in allen
// anderen Übungen (Seil, Klimmzug, Last auf dem Kopf, Deichsel) bleibt der hintere Arm ganz hinter Rumpf und Kopf, sonst läge er quer über dem Gesicht
var ARMVORN=['bringen','schieben','polieren','kaemmen','heben','balancieren','boxen','werfen','feilschen','handeln'];
function kl(v,n){v|=0;return ((v%n)+n)%n}
// Gerät in den Händen: Stein, Amphore oder Balkenstück (heben), Polsterstange (balancieren), Lederriemen (boxen); danach die Fäuste noch einmal darüber
function geraet(P,u,f,art,haut,schatten,senk){var c=P.ctx,R=function(x,y,w,h,s){c.fillStyle=s;c.fillRect(Math.round(x),Math.round(y),w,h)},m=P.mainHand,o=P.offHand;
 function faust(h){R(h.x-3,h.y-2,6,5,'#29332d');R(h.x-2,h.y-1,4,3,haut);R(h.x-2,h.y-1,3,1,'#e7c195')}
 if(u==='boxen'){[o,m].forEach(function(h){R(h.x-4,h.y-3,8,7,'#2c1d12');R(h.x-3,h.y-2,6,5,'#7a4a28');R(h.x-3,h.y-2,6,1,'#a8703e');R(h.x-3,h.y,6,1,'#4d2d18');R(h.x+1,h.y-2,1,5,'#c79a5c')});return}
 if(u==='balancieren'){var w=Math.atan2(m.y-o.y,m.x-o.x);c.save();c.translate((m.x+o.x)/2,(m.y+o.y)/2);c.rotate(w);R(-27,-2,56,4,'#2f2013');R(-27,-1,56,2,'#8a5f35');R(-27,-1,56,1,'#b48750');
  [-33,23].forEach(function(x){R(x,-6,13,12,'#2f2617');R(x+1,-5,11,10,'#b9a472');R(x+1,-5,11,3,'#d8c795');R(x+1,3,11,2,'#8a7850');R(x+4,-5,1,10,'#6c5437');R(x+9,-5,1,10,'#6c5437');R(x+6,-1,2,3,'#7d3a2c')});c.restore();faust(o);faust(m);return}
 if(u==='heben'){var am=f===11,x=am?19:(m.x+o.x)/2+1,y=am?-senk-8:(m.y+o.y)/2-2,unten=f<2||f===10||am;if(art===1&&unten)y-=4;
  if(art===1){R(x-6,y-14,12,27,'#2f1b10');R(x-5,y-13,10,25,'#a85f35');R(x-8,y-8,16,14,'#2f1b10');R(x-7,y-7,14,12,'#b96d3d');R(x-6,y-6,3,9,'#d9935c');R(x+4,y-7,3,12,'#83431f');R(x-4,y-17,8,4,'#2f1b10');R(x-3,y-16,6,2,'#d9935c');R(x-3,y-12,6,2,'#d7bd7c');R(x-7,y,14,1,'#5e2c14');R(x+1,y-5,1,5,'#5e2c14');R(x+2,y-1,1,4,'#5e2c14')}
  else if(art===2){R(x-19,y-6,38,12,'#24170d');R(x-18,y-5,36,10,'#6f4826');R(x-18,y-5,36,3,'#946539');R(x-18,y+3,36,2,'#4a2d16');R(x-19,y-5,4,10,'#b98b55');R(x-18,y-2,2,4,'#7c5530');R(x-9,y-6,2,12,'#59625c');R(x+8,y-6,2,12,'#59625c');R(x-3,y-1,7,1,'#4a2d16');R(x+12,y,4,1,'#4a2d16')}
  else{R(x-9,y-8,18,16,'#262724');R(x-11,y-5,22,11,'#262724');R(x-8,y-7,16,14,'#7c7a70');R(x-10,y-4,20,9,'#7c7a70');R(x-7,y-7,12,3,'#a5a294');R(x-9,y-4,5,3,'#97948a');R(x-8,y+4,16,3,'#56554d');R(x+6,y-3,4,7,'#63625a');R(x-2,y-3,1,5,'#494841');R(x-1,y+1,3,1,'#494841');R(x+3,y-1,1,3,'#494841')}
  if(unten&&f!==0&&f!==11){R(x-15,-senk-2,4,2,'#b9a98a');R(x+12,-senk-3,4,2,'#b9a98a');if(f===10){R(x-19,-senk-5,3,2,'#d0c3a6');R(x+17,-senk-6,3,2,'#d0c3a6');R(x-13,-senk-7,2,2,'#d0c3a6')}}
  faust(o);faust(m)}}
// UG3c (UNTERGRUND_FAHRPLAN.md): alle Attacken aus 1.0 an der Haupuppe. uebung 'att:<Schlüssel aus M.moveNames>[:Anlauf in Weltpunkten]' oder 'combo:slash+thrust+…' (2 bis 4).
// Bewegungen wie die Attackenvorschau (techniques.js: dieselben Figurenfelder, Abstände und Ziele), Zeiten aus M.meleeTiming; Ausholen × WUCHT_AUS, im Treffer kurz stehen bleiben.
// Zusätzlich im Ergebnis: folge (Spalte je Schritt), dauer und vor je Schritt (vor = Weltpunkte zur Puppe hin), treffern [{i, art}], wurf/zug (Schritt: Sand fliegt, Klinge
// kommt heraus), ruhe (Spalte zum Verschnaufen), stand (Abstand Fuß bis Puppenmitte), kann [[Attacke, Können]] = was er mit Waffe, Schild und Klasse in 1.0 darf, combo = Können.
// WAFFEN der Sonderattacken wie SPECIALS in gangarten.js (der Kern lädt die Datei nicht, tests/at3-ug3c.cjs vergleicht beide).
var STUMPF=['club','mace','hammer'],SPITZ=['spear','trident','javelin','dagger','gladius','short','rapier','long','greatsword','halberd'],WUCHT_AUS=1.4;
var SONDER=KK.SONDER={heartStab:['spear','trident','javelin','dagger','gladius','short','rapier','long'],lungStab:SPITZ,organStab:SPITZ,gutting:['axe','doubleaxe','long','greatsword','gladius','short','halberd'],
 ribBreaker:STUMPF,pelvisBreaker:['hammer','mace'],throatBlow:STUMPF,collarBreaker:STUMPF.concat('axe','doubleaxe'),neckBreaker:STUMPF};
// Ziel an der Puppe: Höhe über seinem Fußpunkt (er steht 4 Punkte vor dem der Puppe), Abstand vor der Mitte (Weltpunkte)
var ZIEL={slash:[41,4],overhead:[54,3],thrust:[38,9],spin:[40,4],charge:[53,3],pierce:[37,9],heartStab:[44,9],lungStab:[39,9],organStab:[29,9],gutting:[29,6],ribBreaker:[42,6],pelvisBreaker:[27,6],throatBlow:[54,5],collarBreaker:[51,9],neckBreaker:[56,3]};
function uebWaffe(M,g){var ge=g.enemyGear||(g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}}),nah=[M.gear(g,'weapon'),M.gear(g,'secondary')].filter(function(i){return i&&!M.definition(i).ammo})[0],sch=M.gear(g,'shield');
 g.equipment=g.equipment||{};ge.weapon=Object.assign({},nah||leih(g.role==='Fernkämpfer'?'dagger':'gladius'),{blood:0,trainingWood:true});ge.secondary=null;g.equipment.weapon=g.equipment.secondary=null;if(sch)ge.shield=Object.assign({},sch,{trainingWood:true})}
KK.attacken=function(g0){vorbereiten();var M=G.MG,g=JSON.parse(JSON.stringify(g0));uebWaffe(M,g);return darf(M,g)};
function darf(M,g){var a={g:g,ammo:0,closeCombat:true,energy:100},w=M.itemStats(g.enemyGear.weapon),b=M.limbState(g).canBurst,mo=g.moves||{},o=['slash','overhead','thrust'];
 if(b)o.push('spin','kick','sand');if(M.usableShield(a)&&!w.twoHand)o.push('shieldBash');if(b&&g.role!=='Assassine'&&g.role!=='Fernkämpfer'&&!g.body.belly.internal)o.push('charge');
 if(M.piercingAttack({technique:'thrust'},w))o.push('pierce');for(var k in SONDER)if(SONDER[k].indexOf(w.id)>=0)o.push(k);
 return o.map(function(k){var v=mo[k];return[k,Math.round(v==null?(mo[M.SPECIAL_MOVES[k]]==null?20:mo[M.SPECIAL_MOVES[k]])*.5:v)]})}
function attacke(M,e,halb){var g=JSON.parse(JSON.stringify(e.g)),d=e.dir?1:0,P=Math.PI;uebWaffe(M,g);
 var tl=e.uebung.split(':'),W=M.itemStats(g.enemyGear.weapon),kann=darf(M,g),geht=function(k){return kann.some(function(x){return x[0]===k})},sp=M.combatStepRate||1.12,ms=function(s){return Math.round(s*1000/sp)},
  liste=(tl[0]==='combo'?tl[1].split('+').slice(0,4):[tl[1]]).map(function(k){return geht(k)?k:'slash'}),anl=tl[2]==null?40:Math.max(16,Math.min(60,+tl[2]||40)),
  breit=Math.max(1,M.clamp(.85+g.weight/420,.98,1.18)*(g.statureWide||1)),stand=Math.round(M.clamp((W.range+15)*.75,42,90)*.6*breit+8),klinge=SPITZ.indexOf(W.id)>=0,Z=[],S=[],ix={},tr=[],wurf=-1,zug=-1,nah=Math.max(0,stand-Math.round(21*breit+8)),
  base={g:g,team:0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:d?P:0,down:false,fallSide:-1,id:'ug-'+e.id,cool:0,phase:0,moveSpeed:0,closeCombat:true,practice:true};
 function zelle(p,vor,ziel,stich){var st=p.technique==='thrust'&&klinge&&(stich||p.swing===.45?2:11),k=JSON.stringify([p,ziel||st?[vor,ziel]:0]);if(ix[k]==null){ix[k]=Z.length;Z.push({p:p,vor:vor,ziel:ziel,stich:stich,schnitt:st||0})}return ix[k]}
 function schritt(p,t,vor,ziel,stich){vor=Math.round(vor||0);S.push([zelle(p,vor,ziel,stich),Math.max(30,Math.round(t)),vor]);return S.length-1}
 function deckung(t,vor){return schritt({state:'guard'},t,vor)}
 // gehen oder rennen von a nach b: Schrittphase aus dem Weg, die Füße rutschen nicht
 function geh(a,b,je,t,lauf){var n=Math.max(1,Math.ceil(Math.abs(b-a)/je)),v=lauf?150:60,st=M.walkStride(g,v);for(var i=1;i<=n;i++){var x=a+(b-a)*i/n;
   schritt({state:lauf?'charge':'move',moveSpeed:v,gaitStride:st,gaitForward:b<a?-1:1,gaitDepth:0,phase:Math.round(x/.6*2*P/st*100)/100},t,x)}}
 function hieb(k,nr,letzter){var te=M.SPECIAL_MOVES[k]||k,T=M.meleeTiming(g,W,te),erst=!nr,z=ZIEL[k],av=k==='slash'?nr%3:0,wi=ms(T.wind*WUCHT_AUS*(erst?1:.6)),sw=ms(T.swing*.55),dr=te==='spin',vo=te==='thrust'?6:0,
   aus=function(q,t){schritt({state:'attack',technique:te,wind:+(1-q).toFixed(3),windMax:1,attackVariant:av},t,0)},zu=function(q,t,v){return schritt({state:'attack',swingKind:te,technique:te,swingMax:1,swing:+(1-q).toFixed(3),attackVariant:av},t,v,z)};
  (erst?[[.35,.28],[.7,.28],[.97,.44]]:[[.5,.4],[.97,.6]]).forEach(function(q){aus(q[0],wi*q[1])});
  var vorher=dr?[.14,.26,.36,.46]:vo?(erst?[.1,.24]:[.2]):erst?[.18,.3]:[.28];vorher.forEach(function(q,i){zu(q,sw/vorher.length,vo*(i+1)/(vorher.length+1))});
  tr.push({i:zu(.55,letzter?150:105,vo),art:k});if(letzter){if(dr){zu(.74,80,0);zu(.9,90,0)}else if(vo){zu(.26,80,vo*.6);zu(.1,90,0)}else{zu(.42,80,0);zu(.3,90,0)}}}
 deckung(110,0);
 if(liste.length>1)liste.forEach(function(k,i){hieb(k,i,i===liste.length-1)});
 else{var k=liste[0];
  if(k==='kick'||k==='shieldBash'){var T=M.meleeTiming(g,W,k),kt=k==='kick',mx=kt?.48:.44,wi=ms(T.wind*WUCHT_AUS),st=ms(mx/6),pose=function(q){var o={state:kt?'kick':'shieldbash',technique:k};o[kt?'kickTimer':'shieldBashTimer']=+(mx*(1-q)).toFixed(4);return o};
   if(nah>2)geh(0,nah,7,75);[[.5,.45],[.97,.55]].forEach(function(q){schritt({state:'attack',technique:k,wind:1-q[0],windMax:1},wi*q[1],nah)});
   schritt(pose(.22),st,nah);schritt(pose(.36),st,nah);tr.push({i:schritt(pose(.5),140,nah),art:k});schritt(pose(.68),st,nah);schritt(pose(.84),st,nah);deckung(90,nah);if(nah>2)geh(nah,0,7,85)}
  else if(k==='charge'){geh(0,-anl,8,105);deckung(190,-anl);geh(-anl,-4,9,75,true);[.18,.3].forEach(function(q,i){schritt({state:'attack',swingKind:'overhead',technique:'overhead',swingMax:1,swing:1-q},ms(.5*.13),i*3-1,ZIEL.charge)});
   tr.push({i:schritt({state:'attack',swingKind:'overhead',technique:'overhead',swingMax:1,swing:.45},170,6,ZIEL.charge),art:k});schritt({state:'attack',swingKind:'overhead',technique:'overhead',swingMax:1,swing:.6},90,4,ZIEL.charge);deckung(120,4);geh(4,0,7,90)}
  else if(k==='sand'){[.12,.28,.42].forEach(function(q){schritt({state:'sandkick',sandKick:+(.62*(1-q)).toFixed(4)},ms(.09),0)});wurf=schritt({state:'sandkick',sandKick:.31},ms(.12),0);schritt({state:'sandkick',sandKick:.62*.32},ms(.1),0);schritt({state:'sandkick',sandKick:.62*.14},ms(.1),0);tr.push({i:deckung(160,0),art:k})}
  else if(k==='pierce'){var T2=M.meleeTiming(g,W,'thrust'),wa=ms(T2.wind*WUCHT_AUS),op=JSON.parse(JSON.stringify(g)),steck=function(q,t,v){return schritt({state:'piercing',technique:'thrust',pierceContact:{target:'puppe',part:'chest',left:+(.5*(1-q)).toFixed(3),len:.5}},t,v,null,op)};
   [[.35,.28],[.7,.28],[.97,.44]].forEach(function(q){schritt({state:'attack',technique:'thrust',wind:+(1-q[0]).toFixed(3),windMax:1},wa*q[1],0)});schritt({state:'attack',swingKind:'thrust',technique:'thrust',swingMax:1,swing:.78},ms(T2.swing*.5),4,ZIEL.pierce);
   tr.push({i:steck(.08,60,6),art:k});steck(.25,90,8);steck(.45,260,8);steck(.62,90,7);zug=steck(.78,80,4);steck(.95,110,1)}
  else hieb(k,0,true)}
 deckung(120,0);var ruhe=zelle({state:'idle'},0);
 var n=Z.length,c=new G.OffscreenCanvas(ZC.W*n,ZC.H),x=c.getContext('2d',{willReadFrequently:true}),r=d?-1:1;
 Z.forEach(function(q,i){x.save();x.beginPath();x.rect(i*ZC.W,0,ZC.W,ZC.H);x.clip();x.translate(i*ZC.W+(d?ZC.W-ZC.AX:ZC.AX),ZC.AY);var o=Object.assign({},base,q.p);
  if(q.ziel)o.contactPoint={x:r*(stand-q.vor-q.ziel[1])/.6,y:-q.ziel[0]/.6};if(q.stich)o.previewVictim={g:q.stich,x:r*(stand-q.vor-ZIEL.pierce[1])/.6,y:0,a:d?0:P};
  try{M.renderLudusActors(x,[o]);if(q.schnitt){var kx=stand-q.vor-q.schnitt;x.clearRect(d?-kx-90:kx,-100,90,90)}}finally{x.restore()}});      // was in der Puppe steckt, sieht man nicht
 var z=zuschnitt(c,n,1,ZC.W,ZC.H,d?ZC.W-ZC.AX:ZC.AX,ZC.AY,halb);c.width=c.height=1;
 return Object.assign(z,{id:e.id,uebung:e.uebung,dir:d,treffer:tr[0].i,treffern:tr,folge:S.map(function(s){return s[0]}),dauer:S.map(function(s){return s[1]}),vor:S.map(function(s){return s[2]}),wurf:wurf,zug:zug,ruhe:ruhe,stand:stand,kann:kann,
  combo:Math.round(g.moves&&g.moves.combo||0),waffe:W.id})}
// FS46 (NATUERLICH_FAHRPLAN.md): Schlagen, Boxen, Schießen und Sparren mit den natürlichen Bewegungen des Kampffensters (natur/buehne.js, erst beim ersten Streifen geladen). null = der bisherige Streifen; aus mit ?fs46=0, ?fs=0 oder nach einem Fehler
var AUS46=!imWorker||/[?&]fs(46|2|3|33)?=0(?![0-9])/.test(G.location&&G.location.search||'')||KK.wieFenster;
function natur46(M,e,halb,A){var u=e.uebung,att=/^(att|combo):/.test(u);if(AUS46||e.leute||!att&&!/^(hauen|boxen|bogen|armbrust|sparren)$/.test(u))return null;var wa=M.weaponArt,sa=M.shieldArt,r;
 try{if(!G.AT3BUEHNE)importScripts('../natur/buehne.js?v='+v);var B=G.AT3BUEHNE;if(!B.an){AUS46=true;return null}M.weaponArt=A.w;M.shieldArt=A.s;var g=JSON.parse(JSON.stringify(e.g)),id=+e.id||0,li=!!e.dir,ge=g.enemyGear||(g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}}),eig=M.gear(g,'weapon'),leer=function(sch){ge.weapon=ge.secondary=null;g.equipment=g.equipment||{};g.equipment.weapon=g.equipment.secondary=null;if(!sch)ge.shield=g.equipment.shield=null};
  if(!att&&/^(boxen|bogen|armbrust)$/.test(u)){leer();if(u!=='boxen'){var bo=u==='bogen'?'bow':'crossbow';ge.weapon=eig&&eig.def===bo?Object.assign({},eig,{blood:0}):leih(bo);g.role='Fernkämpfer'}}else uebWaffe(M,g);
  var W=ge.weapon&&M.itemStats(ge.weapon)||{},breit=Math.max(1,M.clamp(.85+g.weight/420,.98,1.18)*(g.statureWide||1)),stand=u==='boxen'?42:Math.round(M.clamp(((W.range||40)+15)*.75,42,90)*.6*breit+8),o={g:g,links:li,stand:stand,Z:ZC,AUS:WUCHT_AUS,zuschnitt:zuschnitt,halb:halb};
  if(att){var tl=u.split(':'),kann=darf(M,g),geht=function(k){return kann.some(function(x){return x[0]===k})};o.liste=(tl[0]==='combo'?tl[1].split('+').slice(0,4):[tl[1]]).map(function(k){return geht(k)?k:'slash'});o.anl=tl[2]==null?40:Math.max(16,Math.min(60,+tl[2]||40));o.nah=Math.max(0,stand-Math.round(21*breit+8));o.ziele=ZIEL;o.klinge=SPITZ.indexOf(W.id)>=0;
   r=B.attacke(M,o);r.kann=kann;r.combo=Math.round(g.moves&&g.moves.combo||0);r.waffe=W.id}
  else{o.u=u;o.art=['spear','trident','dagger'].indexOf(W.id)>=0?'thrust':kl(id,3)===2?'overhead':'slash';o.ziel=null;r=B.uebung(M,o)}
  r.id=e.id;r.uebung=u;r.dir=u==='sparren'?0:li?1:0;return r}
 catch(err){KK.fs46Fehler=String(err&&err.stack||err);if(typeof console!=='undefined')console.error('FS46 abgeschaltet:',err);AUS46=true;return null}
 finally{M.weaponArt=wa;M.shieldArt=sa}}
KK.uebungsbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[],P=Math.PI,alt={sm:M.skillMoves,fd:M.figureDecor,wa:M.weaponArt,sa:M.shieldArt,sn:M.shieldNearOff};
 try{var A=holzart(M);(w&&w.gs||[]).slice(0,4).forEach(function(e){if(!e||!e.g||typeof G.OffscreenCanvas!=='function'){aus.push(null);return;}
  try{var u=e.uebung,f46=natur46(M,e,!!w.halb,A);if(f46){aus.push(f46);return}/* FS46 */if(u==='sparren'){M.weaponArt=alt.wa;M.shieldArt=alt.sa;var r=KK.ludusbild({gs:[{id:e.id,g:e.g}],nur:'sparren'}).bilder[0];if(r){r.uebung=u;r.dir=0}aus.push(r);return}
   if(u!=='sparren'){M.shieldNearOff=true;M.skillMoves=HINTEN}
   if(/^(att|combo):/.test(u)){M.weaponArt=A.w;M.shieldArt=A.s;aus.push(attacke(M,e,!!w.halb));return}      // UG3c
   var U=UEB[u];if(!U){aus.push(null);return}M.weaponArt=A.w;M.shieldArt=A.s;
   var lk=e.leute?leuteKleid(e.g,M):null,g=lk?lk.g:JSON.parse(JSON.stringify(e.g)),d=e.dir?1:0,ge=g.enemyGear||(g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}}),eig=M.gear(g,'weapon'),sch=M.gear(g,'shield'),id=+e.id||0,T=HALT[u],f=0,senk=0;
   g.equipment=g.equipment||{};var leer=function(){ge.weapon=null;ge.secondary=null;if(g.equipment){g.equipment.weapon=null;g.equipment.secondary=null}},ohneSchild=function(){ge.shield=null;g.equipment.shield=null};
   var base={g:g,team:0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:e.rueck?(d?-2:-1):d?P:0,down:false,fallSide:-1,id:'ug-'+e.id,cool:0,phase:0,moveSpeed:0,closeCombat:true},bild,HD=null,hd0=null;
   if(u==='hauen'){var nah=eig&&!['bow','crossbow','net','javelin','throwaxe'].includes(eig.def)?eig:M.gear(g,'secondary');leer();ge.weapon=Object.assign({},nah&&M.weaponDefs.some(function(x){return x.id===nah.def})?nah:leih('gladius'),{blood:0,trainingWood:true});if(sch)ge.shield=Object.assign({},sch,{trainingWood:true});
    var stich=['spear','trident','dagger'].includes(ge.weapon.def),art=stich?'thrust':kl(id,3)===2?'overhead':'slash',wi=[0,.3,.6,.9,.995],sw=[.3,.55,.6,.48,.36,.2];
    bild=function(i){return i===0||i===11?{state:'guard',practice:true}:i<5?{state:'attack',practice:true,technique:art,wind:1-wi[i],windMax:1}:{state:'attack',practice:true,swingKind:art,swingMax:1,swing:1-sw[i-5]}}}
   else if(u==='bogen'||u==='armbrust'){var bo=u==='bogen'?'bow':'crossbow';var eigen=eig&&eig.def===bo?eig:null;leer();ohneSchild();ge.weapon=eigen?Object.assign({},eigen,{blood:0}):leih(bo);g.role='Fernkämpfer';base.closeCombat=false;base.ammo=5;
    if(bo==='bow'){var zug=[.02,.12,.35,.6,.82,.96,.999,.999];bild=function(i){return i<8?{state:'attack',technique:'shoot',wind:1-zug[i],windMax:1,fullDraw:true}:i<11?{state:'attack',swingKind:'shoot',swingMax:.3,swing:[.29,.2,.08][i-8],fullDraw:i<10}:{state:'idle'}}}
    else bild=function(i){return i<6?{state:'reload',reloadDuration:1,reloadTimer:1-[.08,.2,.36,.54,.7,.9][i]}:i<9?{state:'guard',practice:false}:i<11?{state:'attack',swingKind:'shoot',swingMax:.3,swing:i===9?.27:.1}:{state:'attack',swingKind:'shoot',swingMax:.3,swing:.01}}}
   else{leer();if(u==='druecken')ge.shield=Object.assign({},sch||leih(kl(id,2)?'roundshield':'scutum','shield'),{trainingWood:true});else ohneSchild();
    var haut=g.appearance&&g.appearance.skin||'#b89066',sk=g.appearance&&g.appearance.shade||'#7a5a3a',art2=kl(id,3);
    bild=function(i){f=i;senk=T[i][0];return {state:'guard',practice:true,armFront:ARMVORN.indexOf(u)>=0&&(T[i][5]>-60||u==='feilschen'&&(i===6||i===7))}};
    M.skillMoves={active:true,motion:function(a,x,r){r.lean+=T[f][1];r.tilt+=T[f][10];return r},evade:function(){var t=T[f],fu=u==='boxen'||u==='druecken'?8:u==='balancieren'?7:9;return {lift:t[0],feet:{r:{x:t[6]-fu,y:t[7],toe:t[7]<-5?.25:0},l:{x:t[8]+fu,y:t[9],toe:t[9]<-5?.25:0}}}},
     pose:function(){var t=T[f];return {main:{x:t[2],y:t[3]},off:{x:t[4],y:t[5]},angle:0}}};
    var eine=u==='feilschen'||u==='handeln'||u==='kaemmen';if(eine||u==='deichsel'||u==='tragen'||u==='werfen'||u==='schieben'||u==='pruefling'||u==='bringen'||u==='schultern')HD=[];var beide=u==='bringen'||u==='schultern';if(beide)HD.beide=[];M.figureDecor=function(a,p){if(HD&&p.layer==='front'&&p.mainHand&&p.offHand){var m4=p.ctx.getTransform(),hx=eine?p.mainHand.x:(p.mainHand.x+p.offHand.x)/2,hy=eine?p.mainHand.y:(p.mainHand.y+p.offHand.y)/2;HD[f]=[Math.round((m4.a*hx+m4.c*hy+m4.e-hd0[0])*10)/10,Math.round((m4.b*hx+m4.d*hy+m4.f-hd0[1])*10)/10];if(beide)HD.beide[f]=[p.mainHand,p.offHand].reduce(function(l,h){return l.concat(Math.round((m4.a*h.x+m4.c*h.y+m4.e-hd0[0])*10)/10,Math.round((m4.b*h.x+m4.d*h.y+m4.f-hd0[1])*10)/10)},[])}if(p.layer==='front')geraet(p,u,f,art2,haut,sk,senk);else if(alt.fd)alt.fd(a,p)}}
   var c=new G.OffscreenCanvas(ZC.W*12,ZC.H),k=c.getContext('2d');
   for(var i=0;i<12;i++){k.save();k.beginPath();k.rect(i*ZC.W,0,ZC.W,ZC.H);k.clip();k.translate(i*ZC.W+ZC.AX+(d?ZC.W-2*ZC.AX:0),ZC.AY);hd0=[i*ZC.W+ZC.AX+(d?ZC.W-2*ZC.AX:0),ZC.AY];try{M.renderLudusActors(k,[Object.assign({},base,bild(i))]);if(u==='klettern'||u==='klimmzug'||u==='pruefling'&&(i===8||i===9))k.clearRect(-60,-2,120,40)}finally{k.restore()}}      // am Seil kein Schatten unter den Füßen
   var z=zuschnitt(c,12,1,ZC.W,ZC.H,d?ZC.W-ZC.AX:ZC.AX,ZC.AY,!!w.halb);z.id=e.id;z.uebung=u;z.dir=d;z.treffer=U.treffer;z.dauer=U.dauer;if(lk&&lk.kleid)z.kleid=lk.kleid;if(HD){if(HD.beide){z.haende=HD.beide;z.haut=haut;delete HD.beide}z.hand=HD}aus.push(z);}
  catch(err){aus.push(null);KK.uebFehler=String(err&&err.stack||err)}
  finally{M.shieldNearOff=alt.sn;M.skillMoves=alt.sm;M.figureDecor=alt.fd;M.weaponArt=alt.wa;M.shieldArt=alt.sa}});}
 finally{M.s.rng=rng;M.shieldNearOff=alt.sn;M.skillMoves=alt.sm;M.figureDecor=alt.fd;M.weaponArt=alt.wa;M.shieldArt=alt.sa}
 return {bilder:aus,ms:(G.performance||Date).now()-t0,fehler:KK.uebFehler||''};};
// NF5 (SPIELFELD2_FAHRPLAN.md): der Lanista aus 1.0 für Spielfeld 4.0 (ludus/npc.js). Ruft die unveränderten 1.0-Funktionen aus ludus.js auf: randomOwner würfelt sein Aussehen, ownerFigure
// macht die Figur daraus, gezeichnet wie auf dem 1.0-Spielfeld (renderLudusActors mit lanista:true: Toga, Maßstab 0,7 statt 0,6). Rechter Arm ab und Mantel wie in 1.0 nach dem Intro (intro.js keeper).
// Alle Würfe (Math.random, Kennung, MG.s.rng) kommen nur während des Aufrufs aus dem Welt-Seed, danach gilt wieder alles wie vorher: kein Spielzufall verbraucht, gleiche Welt = gleicher Lanista.
// wunsch {seed} → {owner, g, bild, fw, fh, ax, ay, sk, col, ms}: Spalten gehen 0–7, stehen 8, umschauen 9–10; Zeile 0 nach rechts, Zeile 1 nach links; sk Bildpunkte je Weltpunkt.
var LAN={W:60,H:78,AX:30,AY:70,SK:1.6,N:11};
KK.lanistaFigur=function(seed,wahl){vorbereiten();var M=G.MG,rng=M.s.rng,mr=Math.random,c=G.crypto,eigen=c&&Object.prototype.hasOwnProperty.call(c,'randomUUID'),ru=c&&c.randomUUID,z=(seed>>>0)^0x4C414E49,n=0;
 try{Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  if(c)c.randomUUID=function(){return 'l4-lanista-'+(seed>>>0).toString(16)+'-'+(n++);};
  M.s.rng=(seed^0x9E3779B9)>>>0;var o=Object.assign(M.ludus.randomOwner(),{name:'Lanista',lostArm:'r',veteran:true});
  if(wahl&&wahl.appearance){var wa=wahl.appearance,k;o.name=wahl.name||o.name;o.height=184;o.weight=92;for(k in {skin:1,shade:1,hair:1,style:1,beard:1,faceSeed:1})if(wa[k]!=null)o.appearance[k]=wa[k];}      // VB6: der gewählte Mann aus der Vorgeschichte (Maße wie lanistawahl.js), Kleid weiter aus dem Seed
  return {owner:o,g:JSON.parse(JSON.stringify(M.ludus.ownerFigure(o)))};}
 finally{M.s.rng=rng;Math.random=mr;if(c){if(eigen)c.randomUUID=ru;else delete c.randomUUID;}}};
KK.lanista=function(w){var t0=(G.performance||Date).now(),F=KK.lanistaFigur(w.seed>>>0,w.wahl),M=G.MG,rng=M.s.rng,mr=Math.random,P=Math.PI,S=LAN.SK,fw=Math.round(LAN.W*S),fh=Math.round(LAN.H*S),ax=Math.round(LAN.AX*S),ay=Math.round(LAN.AY*S),
  c=new G.OffscreenCanvas(fw*LAN.N,fh*2),k=c.getContext('2d'),steht=JSON.parse(JSON.stringify(F.g)),geht=JSON.parse(JSON.stringify(F.g));      // zwei Kopien: der Mantel federt je Figur, stehend hängt er, gehend weht er
 try{Math.random=function(){return .25;};
  var zelle=function(col,dir,g,x){k.save();k.beginPath();k.rect(col*fw,dir*fh,fw,fh);k.clip();k.translate(col*fw+ax,dir*fh+ay);k.scale(S,S);
   M.renderLudusActors(k,[Object.assign({g:g,lanista:true,team:0,ammo:0,energy:100,index:12,baseX:0,baseY:0,x:0,y:0,a:dir?P:0,state:'idle',moveSpeed:0,phase:0},x)]);k.restore();};
  for(var d=0;d<2;d++){for(var f=0;f<8;f++)zelle(f,d,geht,{state:'move',moveSpeed:40,phase:f/8*2*P});zelle(8,d,steht,{});zelle(9,d,steht,{a:d?P-1:1});zelle(10,d,steht,{a:d?P+.35:-.35});}}
 finally{M.s.rng=rng;Math.random=mr;}
 return {owner:F.owner,g:F.g,bild:c.transferToImageBitmap(),fw:fw,fh:fh,ax:ax,ay:ay,sk:S,col:{gehen:[0,8],stehen:[8,1],umschauen:[9,2]},ms:(G.performance||Date).now()-t0};};
// NF4 (SPIELFELD2_FAHRPLAN.md): der Sklavenhändler aus 1.0 für Spielfeld 4.0 (ludus/npc.js). Ruft die unveränderten 1.0-Funktionen selbst auf: M.trader.figure (trader.js) macht aus der Person die Figur,
// renderLudusActors (arena.js) malt sie mit trader:true (Tunika, Turban, Peitsche, Maßstab 0,69), die Gesten mit traderPose, poseK und gest wie in trader.js. Alle Würfe (Vorlage aus makeGladiator)
// kommen nur während des Aufrufs aus einem festen Wert, danach ist jeder Zufall und die Person in MG.s.trader wie vorher: gleicher Mann in jeder Welt, nichts gespeichert.
// wunsch {person:{name, height, weight, appearance}} → {bild, peitsche, fw, fh, ax, ay, pw, pax, sk, col, ms}. bild: Zeile 0 geht (0–7) und steht (8) nach rechts, Zeile 1 dasselbe nach links,
// ab Zeile 2 die Gesten (nur nach rechts, zum Podest): col[pose] = [erste Zelle, Anzahl], 9 Zellen je Zeile. peitsche: ein Schlag in 12 breiten Zellen (pw, pax). sk Bildpunkte je Weltpunkt.
var HDL={W:64,H:75,AX:30,AY:67,PW:120,PAX:43,SK:1.6,SP:9,ZEILEN:4,HIEB:12};KK.HAENDLER=HDL;
KK.haendlerFigur=function(person){vorbereiten();var M=G.MG,T=M.trader.state,alt=T.person,rng=M.s.rng,mr=Math.random,c=G.crypto,eigen=c&&Object.prototype.hasOwnProperty.call(c,'randomUUID'),ru=c&&c.randomUUID,z=0x47414955,n=0;
 try{Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  if(c)c.randomUUID=function(){return 'l4-haendler-'+(n++);};
  M.s.rng=0x47414955;T.person=JSON.parse(JSON.stringify(person));return JSON.parse(JSON.stringify(M.trader.figure()));}
 finally{T.person=alt;M.s.rng=rng;Math.random=mr;if(c){if(eigen)c.randomUUID=ru;else delete c.randomUUID;}}};
KK.haendler=function(w){var t0=(G.performance||Date).now(),g=KK.haendlerFigur(w.person),M=G.MG,rng=M.s.rng,mr=Math.random,P=Math.PI,Z=HDL,S=Z.SK,R=Math.round,fw=R(Z.W*S),fh=R(Z.H*S),ax=R(Z.AX*S),ay=R(Z.AY*S),pw=R(Z.PW*S),pax=R(Z.PAX*S),
  c=new G.OffscreenCanvas(fw*Z.SP,fh*Z.ZEILEN),k=c.getContext('2d'),c2=new G.OffscreenCanvas(pw*Z.HIEB,fh),k2=c2.getContext('2d'),col={gehen:[0,8],stehen:[8,1]},nr=2*Z.SP;
 var zelle=function(k,x,y,b,a0,dir,x0){k.save();k.beginPath();k.rect(x,y,b,fh);k.clip();k.translate(x+a0,y+ay);k.scale(S,S);
  M.renderLudusActors(k,[Object.assign({g:g,trader:true,team:0,ammo:0,energy:100,index:40,x:0,y:0,a:dir?P:0,state:'idle',moveSpeed:0,phase:0},x0)]);k.restore();},
  geste=function(name,n,x0){col[name]=[nr,n];for(var i=0;i<n;i++,nr++)zelle(k,nr%Z.SP*fw,Math.floor(nr/Z.SP)*fh,fw,ax,0,x0(i));};
 var ok=M.torsoNeu;      // der neue Oberkörper (OK1, OK2) gilt nur in AT3 und schöbe Schultern und Arme nach außen: Gaius bleibt genau wie in 1.0
 try{Math.random=function(){return .25;};M.torsoNeu=false;
  for(var d=0;d<2;d++){for(var f=0;f<8;f++)zelle(k,f*fw,d*fh,fw,ax,d,{state:'move',moveSpeed:10,phase:f/8*2*P});zelle(k,8*fw,d*fh,fw,ax,d,{});}
  // gest so, dass sin(gest·9) aus 1.0 in gleichen Schritten einmal herumläuft (Münzen: |sin|, halber Umlauf)
  geste('rufen',1,function(){return{traderPose:'shout',poseK:.5,gest:0}});geste('zeigen',4,function(i){return{traderPose:'point',poseK:.5,gest:i/4*2*P/9}});
  geste('schimpfen',6,function(i){return{traderPose:'rant',poseK:.5,gest:i/6*2*P/9}});geste('muenzen',4,function(i){return{traderPose:'coins',poseK:.5,gest:i/4*P/9}});
  for(f=0;f<Z.HIEB;f++)zelle(k2,f*pw,0,pw,pax,0,{traderPose:'whip',poseK:(f+.5)/Z.HIEB,gest:0});}
 finally{M.s.rng=rng;Math.random=mr;M.torsoNeu=ok;}
 return {g:g,bild:c.transferToImageBitmap(),peitsche:c2.transferToImageBitmap(),fw:fw,fh:fh,ax:ax,ay:ay,pw:pw,pax:pax,sk:S,sp:Z.SP,hieb:Z.HIEB,col:col,ms:(G.performance||Date).now()-t0};};
// MV13b (MARKT_FAHRPLAN.md): Schrumpfkopf aus der Figur. Grundlage ist der abgeschlagene Kopf aus 1.0 (arena.js drawDetached über M.renderForgeEffects): Gesichtszüge, Haar, Bart und Haut genau die des
// Kämpfers, hier nur verändert wie beim Trocknen: Gesicht schmaler und kürzer, Haar und Bart nicht (darum wirken sie zu lang), Haut ledrig und faltig, Augen und Lippen zugenäht, Narbe am selben Fleck wie in arena.js.
// frisch = noch nicht getrocknet: blass, nichts genäht, blutiger Hals. wunsch {gs:[{id, g (AT3KOEPFE.figur, narben in g.scars), frisch}] (höchstens 12), gross: auch das große Bild und das Porträt zu Lebzeiten}
// → {bilder:[{id, bild (n Drehungen nebeneinander, 0 schaut nach links, n−1 nach rechts), n, s (Bildpunkte je 1.0-Punkt), cw, ch, ax, ay (Scheitelpunkt in der Zelle), gross: {bild, s, cw, ch, ax, ay}|null,
// portraet (80 × 100)|null}|null …], ms, fehler}. Verbraucht keinen Spielzufall, ohne Math.random: gleicher Kopf = gleiches Bild.
var SKF={W:36,H:60,AX:17,AY:20,KLEIN:2,GROSS:6,R:7.6,WINKEL:[-62,-42,-21,0,21,42,62]};KK.SCHRUMPF=SKF;
KK.schrumpfkopf=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),aus=[],fehler='',W=SKF.W,H=SKF.H,AX=SKF.AX,AY=SKF.AY,DUNKEL=[40,26,20],RAND=[30,19,13];
 function rgb(c){c=String(c||'#888888');return[1,3,5].map(function(i){return parseInt(c.slice(i,i+2),16)||0})}
 function mi(a,b,k){return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
 function mal(c,k){return[c[0]*k,c[1]*k,c[2]*k]}
 function weit(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])}
 function saat(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
 function rs(x,y,s){var n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177))|0;n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296}
 // Der echte Kopf aus 1.0, ein Punkt = ein Punkt, ohne Helm (das Gesicht ist die Ware) und ohne Schatten am Boden
 function roh(g){var c=new G.OffscreenCanvas(W,H),k=c.getContext('2d',{willReadFrequently:true}),e=g.height/180*1.14*.6,q=JSON.parse(JSON.stringify(g)),leer=function(){return{weapon:null,secondary:null,shield:null,armor:{}}};q.enemyGear=leer();q.equipment=leer();
  k.translate(AX,AY);k.scale(1/e,1/e);k.ellipse=function(){};M.renderForgeEffects(k,[{x:0,y:0,z:0,angle:0,part:'head',seed:0,g:q,trocken:true/* KR5 */}],[]);return k.getImageData(0,0,W,H).data}
 var RUND=M.koepfeRund===true;
 // Vorlage von vorn in s Bildpunkten je Punkt: Farbe und Art (1 Haut, 2 Haar, 3 genäht oder gemalt) je Bildpunkt, u, v = Lage im 1.0-Kopf
 function vorlage(e,s){var g=e.g,ap=g.appearance,S=saat(e.id+'|'+g.name),D=roh(g),haar=rgb(ap.hair),haut=rgb(ap.skin),schatt=rgb(ap.shade),hd=mi(haar,[18,15,18],.45),hl=mi(haar,[201,163,116],.3),F=M.faceTraits(g),fr=!!e.frisch,x,y,i,j,
   art=new Uint8Array(W*H),far=[],TW=W*s,TH=H*s,C=new Float32Array(TW*TH*3),A=new Uint8Array(TW*TH),eig=function(n){return rs(n,11,S)};
  for(y=0;y<H;y++)for(x=0;x<W;x++){i=y*W+x;var p=[D[i*4],D[i*4+1],D[i*4+2]],u=x-AX,v=y-AY,dh=Math.min(weit(p,haar),weit(p,hd),weit(p,hl)),ds=Math.min(weit(p,haut),weit(p,schatt));far.push(p);if(D[i*4+3]<128)continue;
   if(dh<16&&dh<=ds){art[i]=2;continue}if(weit(p,[51,55,43])<8){art[i]=4;continue}      // 4 = Umriss aus 1.0, wird neu gezogen
   if(v>=10&&p[0]>p[1]*1.8)continue;      // die Wunde am Hals ist gesäubert
   art[i]=1;if(p[0]>110&&p[0]>p[1]*1.9&&p[0]>p[2]*1.9&&v>=6)far[i]=schatt;
   if(v>=1&&v<=6&&u>=-6&&u<=7&&(weit(p,[248,232,199])<40||weit(p,[53,43,39])<30||weit(p,rgb(F.iris))<30)||v>=6&&v<=10&&u>=-4&&u<=6&&(weit(p,[53,43,39])<30||weit(p,[248,232,199])<40))far[i]=haut}      // offene Augen und Zähne: kommt beides unter den Faden
  for(y=0;y<H;y++)for(x=0;x<W;x++)if(art[y*W+x]===4){var n=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(q){var z=art[(y+q[1])*W+x+q[0]];if(z===1||z===2)n++});art[y*W+x]=0}
  var leder=function(c){return fr?mi(c,[168,160,140],.24):mi(mal(c,.94),[104,58,28],.22)};
  function punkt(X,Y,c,a){if(X<0||Y<0||X>=TW||Y>=TH)return;var o=Y*TW+X;C[o*3]=c[0];C[o*3+1]=c[1];C[o*3+2]=c[2];A[o]=a}
  for(y=0;y<H;y++)for(x=0;x<W;x++){i=y*W+x;if(!art[i])continue;var c0=art[i]===1?leder(far[i]):far[i];for(j=0;j<s*s;j++){var X=x*s+j%s,Y=y*s+(j/s|0),li;
    if(art[i]===1){li=.97+.1*(rs(X>>(s>3?1:0),Y>>(s>3?1:0),S)-.5);
     if(!fr){var uu=X/s-AX,vv=Y/s-AY,f=Math.sin(vv*2.7+Math.sin(uu*.7+eig(1)*6)*.9);      // Falten: Stirn und Wangen quer, um den Mund längs
      if(f>.84)li*=.86;else if(f<-.88)li*=1.07;if(vv>5&&Math.sin(uu*2.9+eig(2)*6)>.86)li*=.84;if(uu>-6&&uu<7&&vv>=0&&vv<=5.5)li*=.88}}
    else{li=.94+.22*(rs(X,Y>>2,S+3)-.5)-(rs(X>>1,0,S+5)>.8?.16:0)}
    punkt(X,Y,mal(c0,li),art[i])}}
  function r(u,v,b,h,c,a){for(var Y=Math.round((v+AY)*s);Y<Math.round((v+h+AY)*s);Y++)for(var X=Math.round((u+AX)*s);X<Math.round((u+b+AX)*s);X++){if(a===0&&!A[Y*TW+X])continue;punkt(X,Y,c,a||3)}}
  // Narbe: dieselben drei Striche wie figureSurface in arena.js (Kopfpunkt y + 1), als Naht
  if((g.scars||[]).some(function(q){return q.part==='head'})){var nd=mal(leder(schatt),.72),nh=mi(leder([221,169,151]),[235,190,170],.35);r(-1.2,-2,1,3,nd,0);r(-.2,-2,.6,3,nh,0);r(0,1,.8,3,nh,0);r(-2,1,3,.8,nd,0);for(i=0;i<4;i++)r(-2,-1.6+i*1.4,2.4,.35,[50,30,22],0)}
  // Augen an ihrer Stelle (Abstand und schiefe Lage wie im Kampf): zugezogen, eingesunken, vernäht
  var faden=fr?null:[[222,206,164],[54,36,28],[176,64,44],[206,176,112]][(eig(3)*4)|0],sch=s>3?.34:.5,off=F.lipOff>0?1:F.lipOff<0?-1:0;
  [-4,3].forEach(function(e0,k){var ex=e0+(e0<0?-F.gap:F.gap)*(F.gap>0?1:0),ey=e0>0?Math.min(1,F.uneven):0,y0=2.6+ey;r(ex-.5,1.2+ey,4,3.6,mal(leder(schatt),fr?.96:.78),0);if(s>3)r(ex,1.6+ey,3,1.2,mal(leder(haut),.86),0);
   r(ex-.4,0+ey*.5,3.8,.9,mi(hd,DUNKEL,.45),0);r(ex-.2,y0+.5,3.4,.6,DUNKEL,0);r(ex-.2,y0+.9+(k?0:.1),.7,.5,DUNKEL,0);if(!fr)for(i=0;i<3;i++)r(ex+.3+i*1.05,y0-.35+(i&1)*.25,sch,1.9,faden,0)});
  // Mund: Naht mit langen Fäden. Hasenzahn, Hauer und Zungenspitze schauen dazwischen heraus
  var mx=-2.6+off,mb=7,my=8.1,voll=ap.beard===7;r(mx-.4,my-.7,mb+.8,2.2,mal(leder(schatt),fr?.95:.8),0);r(mx,my,mb,.7,DUNKEL,0);r(mx-.4,my+(F.q<0?.5:-.3),.8,.6,DUNKEL,0);r(mx+mb-.5,my+(F.q<0?.5:-.3),.8,.6,DUNKEL,0);
  if(F.buck)r(off,my+.5,1.8,1.1,[236,224,188],0);if(F.fang)r(2+off,my+.5,.9,1.4,[236,224,188],0);if(F.tongue)r(off+.6,my+.6,1.7,1.2,[150,62,62],0);
  var faeden=[];if(!fr)for(i=0;i<5;i++){r(mx+.6+i*1.4,my-.9+(i&1)*.3,sch,2.4,faden,0);if(i%2===0)faeden.push([mx+.6+i*1.4,my+1.4,5+eig(20+i)*6])}
  // Nasenlöcher: im Kampf sieht man sie kaum, am Trockenkopf schon
  if(!fr){r(.9,6.3,.7,.7,DUNKEL,0);r(2.5,6.3,.7,.7,DUNKEL,0)}
  return{s:s,TW:TW,TH:TH,C:C,A:A,art:art,S:S,haar:haar,hd:hd,hl:hl,leder:leder,haut:haut,schatt:schatt,faden:faden,faeden:faeden,fr:fr,F:F,ap:ap,eig:eig,kahl:ap.style===0||ap.style===7||ap.style===10}}
 // Eine Ansicht: Kopf um th gedreht. Der Umriss bleibt stehen, das Gesicht wandert über die Rundung, hinten kommt Haar oder kahles Leder
 var KW=40,KH=66,KX=20,KY=20;
 function ansicht(V,th,z,x0){var s=V.s,cw=KW*s,ch=KH*s,B=new Float32Array(cw*ch*4),R=SKF.R,si=Math.sin(th),X,Y,i,fr=V.fr;
  function setz(X,Y,c,li){X|=0;Y|=0;if(X<0||Y<0||X>=cw||Y>=ch)return;var o=(Y*cw+X)*4;B[o]=c[0]*li;B[o+1]=c[1]*li;B[o+2]=c[2]*li;B[o+3]=255}
  function enge(v){return fr?1:v<-3?.97:.97-.2*Math.pow(Math.min(1,(v+3)/14),1.3)}      // Kiefer schmaler als die Stirn
  function quelle(v){return fr||v<-4?v:-4+(v+4)*1.14}      // Gesicht kürzer
  function weite(v){return !RUND?R:v<-8?4.3:v<-7?6.1:v<-6?6.9:R}      // KR5: oben rund wie der Kopf im Kampf, nur mit ?kr=1
  var tief=fr?11:9.2,lang=[],st=V.ap.style;
  // Strähnen: an jeder Seite, an der er Haar hatte, hängt es weiter herunter, als das Gesicht reicht
  for(i=-9;i<=10;i++){var u=-1e9;for(Y=H-1;Y>=0;Y--)if(V.art[Y*W+Math.max(0,Math.min(W-1,i+AX))]===2){u=Y-AY;break}if(u>-1e9&&u>-6)lang.push([i,u])}
  function straehne(x,y,l,c,k){for(var t=0;t<l*s;t++){var q=t/(l*s),b=Math.max(1,Math.round(s*(.95-q*.6))),sx=(x+KX)*s+Math.sin(q*2.6+k*2.1)*s*.8*q+(k%3-1)*q*s*.7;for(var j=0;j<b;j++)setz(sx+j,(y+KY)*s+t,c,(1.04-q*.3)*(j?.86:1.08))}}
  if(!V.kahl||st===10){for(i=0;i<19;i++){var bx=-7.4+i*.84,bl=(fr?7:13)+V.eig(40+i)*(fr?4:9)+(st===3?7:st===2||st===11?3:0)-Math.abs(i-9)*.12;var mitte=Math.abs(i-9)<6;if(mitte&&st!==3||st===10&&Math.abs(i-9)<4)continue;if(mitte)bl*=.7;      // unter dem Kinn frei, sonst sähe ein Bartloser bärtig aus
   straehne(bx*(.92),3,bl,mal(i%3?V.hd:V.haar,mitte?.6:.84),i)}}
  else if(st===0)for(i=0;i<4;i++){straehne(i<2?-7.4+i:6.4+(i-2),2,4+V.eig(40+i)*4,V.haar,i)}
  // Kopf
  for(Y=0;Y<ch;Y++){var v=(Y+.5)/s-KY,qv=quelle(v),e=enge(v);for(X=0;X<cw;X++){var d=((X+.5)/s-KX-.5)/e,u0=d+.5,TY=Math.floor((qv+AY)*s),T0=Math.floor((u0+AX)*s);if(TY<0||TY>=V.TH||T0<0||T0>=V.TW)continue;
    var a0=V.A[TY*V.TW+T0],kern=Math.abs(d)<weite(qv)&&qv>=-9&&qv<11;if(!a0&&!(kern&&qv<10&&Math.abs(d)<R-.6-Math.max(0,qv-6)*.5))continue;var c=null,li=1.1-.3*(d+R)/(2*R)-(qv>4?(qv-4)*.012:0);
    if(kern&&th){var ph=Math.asin(Math.max(-1,Math.min(1,d/R)))-th,o;if(Math.abs(ph)<1.5){o=TY*V.TW+Math.floor((R*Math.sin(ph)+.5+AX)*s);if(V.A[o])c=[V.C[o*3],V.C[o*3+1],V.C[o*3+2]];li*=.86+.14*Math.cos(ph)}
     if(!c){var ohr=Math.abs(Math.abs(ph)-1.72)<.17&&qv>1&&qv<6.5;c=ohr?mal(V.leder(V.schatt),.95):(V.kahl&&!(st===10&&qv>-2)||qv>(st===1?1:7)-(rs(X,9,V.S)*2))?mal(V.leder(V.haut),.86+.1*rs(X,Y,V.S)):mal(rs(X>>1,0,V.S)>.7?V.hd:V.haar,.86+.16*rs(X,Y>>2,V.S))}}
    else if(a0){o=TY*V.TW+T0;c=[V.C[o*3],V.C[o*3+1],V.C[o*3+2]]}else c=mal(V.leder(V.schatt),.9);
    setz(X,Y,c,li)}}
  // Nase steht im Halbprofil über den Umriss hinaus
  if(Math.abs(si)>.3){var nr=V.F.redNose?V.leder([192,96,90]):V.leder(V.schatt),nx=si*R*1.04,nb=1+Math.abs(si)*1.5;for(Y=0;Y<3.4*s;Y++)for(X=0;X<nb*s*(.45+Y/(3.4*s)*.6);X++)setz((nx+.5+KX)*s+(si>0?X-s*.3:-X+s*.3),(2.4+KY)*s+Y,nr,si>0?.82:1.06)}
  // Strähnen vor den Schläfen und der Bart, der weiterwächst (tut er nicht, die Haut zieht sich zurück)
  lang.forEach(function(q,k){var am=q[0],un=q[1],seite=am<-5||am>5;if(seite&&un>0&&!V.kahl)straehne((am+(am<0?.4:-.4))*.96,Math.min(un,10)-1,(fr?1.5:5)+V.eig(60+k)*(fr?2:6),k&1?V.haar:mal(V.hl,.92),k)});
  if(V.ap.beard&&V.ap.beard!==4&&V.ap.beard!==6){var bb=V.ap.beard===7?11:V.ap.beard===5?4:8,by=V.ap.beard===7?15:V.ap.beard===5?11:V.ap.beard===3?11:9.4,vs=Math.sin(th)*4;for(i=0;i<bb;i++)straehne(.5+vs+(i-(bb-1)/2)*.86,by-(fr?0:1.6)-Math.abs(i-(bb-1)/2)*.35,(fr?1:3.4)+V.eig(80+i)*(fr?1:4),i%3?V.haar:V.hd,i)}
  V.faeden.forEach(function(q,k){var ph=Math.asin(Math.max(-1,Math.min(1,(q[0]-.5)/R)))+th;if(Math.abs(ph)>1.35)return;var fx=.5+R*Math.sin(ph)*.82;for(var t=0;t<q[2]*s;t++)setz((fx+KX)*s+Math.sin(t/s*.7+k*2)*s*.35,(q[1]-1+KY)*s+t,V.faden,1-t/(q[2]*s)*.15)});
  if(fr)for(i=-3;i<5;i++)for(Y=0;Y<(1.6+V.eig(90+i)*1.6)*s;Y++)for(X=0;X<s;X++)setz((i+KX)*s+X,(10.4+KY)*s+Y,[138,36,30],.8+V.eig(95+i)*.35);      // frisch: der Hals
  // Umriss
  var O=z.createImageData(cw,ch),P=O.data,w2=s>3?2:1;for(Y=0;Y<ch;Y++)for(X=0;X<cw;X++){i=(Y*cw+X)*4;if(B[i+3]){P[i]=B[i];P[i+1]=B[i+1];P[i+2]=B[i+2];P[i+3]=255;continue}var an=0;for(var y2=-w2;y2<=w2&&!an;y2++)for(var x2=-w2;x2<=w2;x2++){if(x2*x2+y2*y2>w2*w2+.5)continue;var yy=Y+y2,xx=X+x2;if(yy>=0&&yy<ch&&xx>=0&&xx<cw&&B[(yy*cw+xx)*4+3]){an=1;break}}if(an){P[i]=RAND[0];P[i+1]=RAND[1];P[i+2]=RAND[2];P[i+3]=255}}
  z.putImageData(O,x0,0)}
 function streifen(e,s){var V=vorlage(e,s),n=SKF.WINKEL.length,c=new G.OffscreenCanvas(KW*s*n,KH*s),z=c.getContext('2d');for(var i=0;i<n;i++)ansicht(V,SKF.WINKEL[i]/180*Math.PI,z,i*KW*s);return{bild:c.transferToImageBitmap(),n:n,s:s,cw:KW*s,ch:KH*s,ax:(KX+.5)*s,ay:(KY-(V.ap.style===4||V.ap.style===5?15:8))*s}}
 try{(w&&w.gs||[]).slice(0,12).forEach(function(e){if(!e||!e.g||!e.g.appearance||typeof G.OffscreenCanvas!=='function'){aus.push(null);return}
  try{var b=streifen(e,SKF.KLEIN);b.id=e.id;b.gross=b.portraet=null;if(w.gross){b.gross=streifen(e,SKF.GROSS);if(w.gs4){b.portraet=nahKern().standbild(M,Object.assign({},e.g,{ganz:true,equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{}}}),{lebte:true},nahLade)}else{var c=new G.OffscreenCanvas(80,100);M.renderPortrait(c,e.g,{unarmored:true});b.portraet=c.transferToImageBitmap()}}aus.push(b)}catch(err){aus.push(null);fehler=String(err&&err.stack||err)}})}
 finally{M.s.rng=rng}
 return{bilder:aus,ms:(G.performance||Date).now()-t0,fehler:fehler}};
// GS3a: ein Bild der sprechenden Nahaufnahme (nahaufnahme.js, 1.0 face-shots.js, beides erst beim ersten Bild geladen). wunsch {id, g (nur beim ersten Mal), t, talk, mood, yaw}
// → {bild, ms} oder {fehlt:true}, wenn der Kern die Person (noch) nicht kennt. Merkt die letzten 4 Personen, verbraucht keinen Spielzufall.
var NAHG=new Map();
// Grom Ironeye (dist/grom.js, erst bei Bedarf geladen): fester Schmied, immer dieselbe Figur; verbraucht keinen Spielzufall (nahbild stellt MG.s.rng wieder her)
function gromFigur(M){if(!M.grom&&imWorker)importScripts('../grom.js?v='+v);var g=M.makeGladiator(0);g.id='grom';g.name=M.grom.NAME;g.appearance=M.grom.look();g.height=M.grom.height;g.weight=M.grom.weight;g.scars=[];g.kills=0;
 g.equipment={weapon:null,secondary:null,shield:null,armor:{}};g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};return g;}
KK.nahbild=function(w){vorbereiten();var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now();
 try{if(w.weg){NAHG.delete(w.id);if(!NAHG.size&&G.AT3GESICHTKERN)G.AT3GESICHTKERN.frei();return {weg:true};}      // GS4: Karte zu
  if(w.g){NAHG.delete(w.id);NAHG.set(w.id,w.g.grom?gromFigur(M):leuteFigur(w.g,M).g);if(NAHG.size>4)NAHG.delete(NAHG.keys().next().value);}var g=NAHG.get(w.id);if(!g)return {fehlt:true};
  if(!G.AT3NAHKERN)importScripts('nahaufnahme.js?v='+v);
  return {bild:G.AT3NAHKERN.male(M,g,w,function(){importScripts('../face-shots.js?v='+v);}),ms:(G.performance||Date).now()-t0};}
 finally{M.s.rng=rng;}};

// KH5: ein Bild des Behandlungsstuhls (ludus/unten/kh-stuhl.js, dort auch die Beschreibung); doktor.js und face-shots.js kommen erst mit dem ersten Bild dazu
KK.stuhlbild=function(w){vorbereiten();if(!G.AT3STUHLKERN){importScripts('ludus/unten/kh-stuhl.js?v='+v);try{importScripts('doktor-nah.js?v='+v)}catch(e){console.warn('doktor-nah.js',e)}}return G.AT3STUHLKERN.male(G,w,nahLade,function(){importScripts('../doktor.js?v='+v)});};
// ML2 (malbild.js): ein Gemälde der Maler am Markt. w {bild, gross, fort} → {img, w, h, titel, ms}
KK.malbild=function(w){vorbereiten();if(!G.AT3TOTENBUCH)importScripts('totenbuch.js?v='+v);if(!G.AT3MALBILD)importScripts('malbild.js?v='+v);return G.AT3MALBILD.imKern(G.MG,G.AT3TOTENBUCH,nahLade,w||{});};

// ML3 (MALER_FAHRPLAN.md): Maler am Markt, Haltungen und Gang in sechs Kleidungen; Zeichnung in ludus/maler.js. wunsch {gs:[{id, g, kleid 0–5, dir}] (höchstens 2), gang}
KK.malerbild=function(w){vorbereiten();if(!G.L4MALERKERN)importScripts('ludus/maler.js?v='+v);
 if(w&&w.katze&&imWorker){if(!G.KATZE)importScripts('../katze.js?v='+v);if(!G.KATZE.COATS||!G.KATZE.COATS.ocelot)importScripts('../katze-koepfe.js?v='+v);}      // ML6: die Marktkatze
 var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),r;try{r=G.L4MALERKERN.male(M,w,{zuschnitt:zuschnitt})}finally{M.s.rng=rng}r.ms=(G.performance||Date).now()-t0;return r;};

// TD2 (TASCHENDIEB_FAHRPLAN.md): Taschendieb (sechs Verkleidungen) und Verfolger; Zeichnung in ludus/dieb-figur.js. diebbild {id, g, stufe 0–5, nur:[Haltung …], tag, mantel}, verfolgerbild {id, g, leute, stock, nur} oder {gs:[…] (höchstens 4)}
// → {bilder:[{id, halt:{Haltung:{bild, cw, ch, ax, ay, n, zeilen, dauer, hand, weg, treffer, abst}}, bytes}|null …], ms}. Aus mit ?td2=0, ?td=0
KK.td2=!/[?&]td2?=0(?![0-9])/.test(G.location&&G.location.search||'');
function diebFigur(w,verf){if(!KK.td2)return{bilder:[],ms:0,aus:true};vorbereiten();if(!G.L4DIEBKERN)importScripts('ludus/dieb-figur.js?v='+v);var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),r;try{r=G.L4DIEBKERN.kern(M,w,verf,{leute:leuteKleid})}finally{M.s.rng=rng}r.ms=(G.performance||Date).now()-t0;return r}
KK.diebbild=function(w){return diebFigur(w,false)};KK.verfolgerbild=function(w){return diebFigur(w,true)};

// NA18 (NACHTARBEIT_FAHRPLAN.md): Haltungen der echten Figuren für die Überraschungen der Nachtarbeit; Zeichnung in nachtueber/figur.js. wunsch {gs:[{id, g, posen:[…], kleid}], hund:{rasse, seed, posen}} → {bilder:[{bild, cw, ch, ax, ay, k, n}|null …], ms}
KK.nachtbild=function(w){vorbereiten();if(!G.AT3NACHTFIGUR)importScripts('nachtueber/figur.js?v='+v);var M=G.MG,rng=M.s.rng,t0=(G.performance||Date).now(),r;try{r=G.AT3NACHTFIGUR.male(M,w,G)}finally{M.s.rng=rng}r.ms=(G.performance||Date).now()-t0;return r};

// TH5: Prüfsumme über alles, was einen Kampf rechnet. Ist sie gleich geblieben, geht ein aufgezeichneter Kampf beim Wiederansehen genauso aus.
// Die Baukennung zählt nicht mit, sonst gälte nach jeder Veröffentlichung alles als neu.
KK.stand=function(){var L=DATEIEN.concat(KK.ZUSATZ_ARENA,KK.PROBE,KK.PROBE_LOEWE,['katze','katze-koepfe','katze-kampf','katze-beinzug','arena-leader-ui','at3/kampfkern','at3/kampffenster','at3/ruestregel','at3/kampfmitschrift','at3/kampfankunft','at3/wegkampf','at3/loewe-katze','at3/loewe-arena','at3/trophaeen']).map(function(n){return '../'+n+'.js?v='+v;});
 return Promise.all(L.map(function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.text();}).then(function(t){t=t.replace(/\bBUILD='[^']*'/g,'');var h=0x811c9dc5;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;});})).then(function(H){
  var t=H.join(',')+(KK.th5b?'':'|th5b0')+(G.MG.ruestregel?'':'|ruest0')+(G.MG.belts&&G.MG.belts.off?'|gu0':'')+'|'+((G.navigator&&navigator.userAgent.match(/(Chrome|Version|Firefox)\/\d+/)||[''])[0]),h=0x811c9dc5;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193);}return('0000000'+(h>>>0).toString(16)).slice(-8);});};

// Merker ankunft im Auftrag (Rückmeldung Thomas 22.12.2026): Schlag bei der Ankunft (kampfankunft.js) für genau diesen Kampf. Aufträge ohne Merker (alte Aufzeichnungen) laufen wie damals; Notausschalter ?ankunft=0.
KK.ankunft=!/[?&]ankunft=0(?![0-9])/.test(G.location&&G.location.search||'');
['rechne','arena'].forEach(function(n){var f=KK[n];KK[n]=function(w){vorbereiten();var A=G.AT3ANKUNFT;if(!A)return f.apply(KK,arguments);A.soll=!!(KK.ankunft&&w&&w.ankunft);try{return f.apply(KK,arguments);}finally{A.soll=false;}};});

if(imWorker){
 G.onmessage=function(e){var d=e.data;if(d.art==='stand'){KK.stand().then(function(x){G.postMessage({nr:d.nr,ergebnis:x});},function(err){G.postMessage({nr:d.nr,fehler:String(err&&err.message||err)});});return;}
  if(d.art==='ksitz'){try{var r=KK.ksitz(d.wunsch),tr=[];r.blaetter.forEach(function(x){['s1','s2','s4','vh'].forEach(function(k){if(x[k])tr.push(x[k].p64.buffer)})});G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // N12i1c1
  if(d.art==='hblatt'){try{var r=KK.hblatt(d.wunsch),tr=[];r.blaetter.forEach(function(x){if(x.p64)tr.push(x.p64.buffer)});G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // N12k2c2
  if(d.art==='lblatt'){try{var rl=KK.lblatt(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rl},rl.bilder.map(function(x){return x.p64.buffer}));}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // L3b3
  if(d.art==='wblatt'){try{var rw=KK.wblatt(d.wunsch),tw=[];rw.blaetter.forEach(function(x){(x.bilder||[]).forEach(function(b){tw.push(b.p64.buffer)})});G.postMessage({nr:d.nr,ergebnis:rw},tw);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // T4
  if(d.art==='eingriff'||d.art==='eingriffInfo'||d.art==='arztplan'||d.art==='kette'){try{G.postMessage({nr:d.nr,ergebnis:KK[d.art](d.wunsch)});}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // KH3, TS4
  if(d.art==='liegebild'){try{var rk=KK.liegebild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rk},[rk.bild].concat(rk.glied?[rk.glied.bild]:[]));}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // KH6a
  if(d.art==='uebungsfilm'){try{var rf=KK.uebungsfilm(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rf},(rf.bilder||[]).filter(Boolean));}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // BT4
  if(d.art==='lanista'){try{var rn=KK.lanista(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rn},[rn.bild]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // NF5
  if(d.art==='haendler'){try{var rh=KK.haendler(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rh},[rh.bild,rh.peitsche]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // NF4
  if(d.art==='nahbild'){try{var r=KK.nahbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:r},r.bild?[r.bild]:[]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // GS3a
  if(d.art==='stuhlbild'){try{var rs=KK.stuhlbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rs},rs.bild?[rs.bild]:[]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // KH5
  if(d.art==='malbild'){try{var rm=KK.malbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rm},rm.img?[rm.img]:[]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // ML2
  if(d.art==='malerbild'){try{var rm=KK.malerbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rm},rm.bilder.filter(Boolean).map(function(x){return x.bild}));}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // ML3
  if(d.art==='diebbild'||d.art==='verfolgerbild'){try{var rt=KK[d.art](d.wunsch),tt=[];rt.bilder.forEach(function(x){if(x)for(var h in x.halt)tt.push(x.halt[h].bild)});G.postMessage({nr:d.nr,ergebnis:rt},tt);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // TD2
  if(d.art==='nachtbild'){try{var ru=KK.nachtbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:ru},ru.bilder.filter(Boolean).map(function(x){return x.bild}));}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // NA18
  if(d.art==='koerperbild'){try{var kb=KK.koerperbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:kb},[kb.bild]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // GM5
  if(d.art==='mannbild'){try{var rb=KK.mannbild(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rb},[rb.bild]);}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // GM2
  if(d.art==='gesichter'){try{var rg=KK.gesichter(d.wunsch);G.postMessage({nr:d.nr,ergebnis:rg},rg.bilder.filter(Boolean));}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}      // GS4
  if(d.art==='kfiguren'||d.art==='knah'){try{var r=d.art==='knah'?KK.knah(d.wunsch):KK.kfiguren(d.wunsch),tr=[];r.blaetter.forEach(function(x){tr.push(x.p64.buffer);if(x.vh)tr.push(x.vh.p64.buffer);});if(r.lasten)tr.push(r.lasten.p64.buffer);G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}
  if(d.art==='figuren'){try{var r=KK.figuren(d.wunsch),tr=[];r.figuren.forEach(function(x){tr.push(x.voll.buffer,x.p64.buffer);});G.postMessage({nr:d.nr,ergebnis:r},tr);}
   catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}return;}
  var f=d.art==='kampf'?function(){return KK.rechne(d.auftrag);}:d.art==='erzeuge'?function(){return KK.erzeuge(d.wunsch);}:d.art==='fangtier'?function(){return KK.fangtier(d.wunsch);}:d.art==='tieruebung'?function(){return KK.tieruebung(d.wunsch);}:d.art==='tierring'?function(){return KK.tierring(d.wunsch);}:d.art==='wuerfle'?function(){return KK.wuerfle(d.wunsch);}:d.art==='karten'?function(){return KK.karten(d.wunsch);}:d.art==='seltenheit'?function(){return KK.seltenheit();}:
  d.art==='arena'?function(){return KK.arena(d.wunsch);}:d.art==='heile'?function(){return KK.heile(d.wunsch);}:d.art==='uebung'?function(){return KK.uebung(d.wunsch);}:d.art==='behandle'?function(){return KK.behandle(d.wunsch);}:d.art==='leutebild'?function(){return KK.leutebild(d.wunsch);}:d.art==='ludusbild'?function(){return KK.ludusbild(d.wunsch);}:d.art==='uebungsbild'?function(){return KK.uebungsbild(d.wunsch);}:d.art==='geisterbild'?function(){return KK.geisterbild(d.wunsch);}:d.art==='waffenbild'?function(){return KK.waffenbild(d.wunsch);}:d.art==='schrumpfkopf'?function(){return KK.schrumpfkopf(d.wunsch);}:null;if(!f)return;
  try{G.postMessage({nr:d.nr,ergebnis:f()});}catch(err){G.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)});}};
 // G9b: Ladezeit und geladene Dateien des Kampfkerns melden (eigene Zeitleiste des Kerns)
 var res=[];try{res=G.performance.getEntriesByType('resource');}catch(e){}
 G.postMessage({bereit:true,ladeMs:Math.round(G.performance.now()),dateien:res.length,bytes:res.reduce(function(a,x){return a+(x.encodedBodySize||x.transferSize||0);},0),
  entpackt:res.reduce(function(a,x){return a+(x.decodedBodySize||0);},0)});}
})(typeof self!=='undefined'?self:globalThis);
