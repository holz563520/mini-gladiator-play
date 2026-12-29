// WAS DIE DATEI TUT: Spielkern von Arena Theory 3.0 (Schritt G2). Reine Rechnung ohne Bildschirm: Zustand, Befehle, Uhr (20 feste Ticks je Sekunde),
// Zufall in vier getrennten Strömen, Fingerabdruck des Zustands, Verteiler für Helferaufträge. Läuft unverändert im Weltkern (weltkern.js),
// in den Helfern (helfer.js), im Master-Editor (Kernprobe) und in Node-Tests.
// Kerne: diese Datei wird nur in Hintergrundkernen geladen, nie auf dem Hauptkern des Spiels (Regel 13).
// Gleichheit: Die Spiellogik rechnet nur mit ganzen Zahlen (keine Winkel-, Wurzel- oder Kommarechnung), damit gleicher Seed und gleiche Befehle
// auf jedem Gerät denselben Zustand ergeben. Helferergebnisse werden an einem festen Tick in Reihenfolge der Auftragsnummer übernommen,
// darum ist das Ergebnis gleich, egal wie viele Helfer rechnen und wie schnell sie sind.
// Probelast: Platzhalter-Einheiten und Probeaufträge sind nur Messlast für G2/MK1, kein Spielinhalt. Sie fallen weg, sobald echte Systeme da sind.
// Riesenwelt-Probe (MK1): Befehle nationen/anteil/welt/reise und die Auftragsarten nation/stueck liegen in riesenwelt.js und hängen sich hier ein.
// Ohne solchen Befehl bleibt z.rw leer, riesenwelt.js wird nicht geladen und der Fingerabdruck ist derselbe wie in G2.
// Weltgenerator (W1a): Befehle weltseed/blick liegen in weltstrom.js, die Auftragsarten erde/gelaende rechnet weltgen.js; beide hängen sich hier ein.
// Ohne solchen Befehl bleibt z.wg leer, die Dateien werden nicht geladen und der Fingerabdruck ist derselbe wie in G2.
// Bauen (G5a): Befehle bauBoden, bauEntfernen, bauWand, bauTuer, bauDach, bauHuelle, bauPause, bauAbbruch liegen in bau.js und hängen sich hier ein.
// Ohne solchen Befehl bleibt z.bau leer, bau.js wird nicht geladen und der Fingerabdruck ist derselbe wie bisher. Im Spielstand steckt der Bau exakt (bau:).
// Spielstand (G3): stand(z) und ausStand(d) sichern den Zustand an einer Tickgrenze und stellen ihn exakt wieder her (gleicher Fingerabdruck).
// Wiederverwendet: Seed-Zufall nach dem Muster rnd() aus fpwelt.js (xorshift), hier mit dem Stand im Zustand und in getrennten Strömen.
(function(root){
'use strict';
var TICKS=20;                         // Ticks je Spielsekunde bei 1×
var STROEME=['welt','wirtschaft','kampf','kosmetik'];
var MAX_LAST=1000000, MAX_WARTE=256;  // Obergrenzen: Probe-Einheiten (1 Mio. nur als Anschlag in der Kernprobe), wartende Befehle
var FELD=256, RAND=64*FELD;           // Probefläche 64 × 64 Felder, Lage in 1/256 Feld
var TEMPO_V=40, DENK=8;               // Schritt je Tick, Denk-Runden je Einheit (Messlast)
var FERN=64, JE_TICK=4, FRIST=4;      // Probe-Fernregionen, Aufträge je Tick, Ticks bis zur Übernahme
var MAX_SCHLANGE=64;                  // Verteiler: höchstens so viele wartende Aufträge

// Riesenwelt-Teil: im Hintergrundkern vorher mit importScripts geladen (weltkern.js, helfer.js), in Node bei Bedarf nachgeladen.
function RW(){if(root.AT3RW)return root.AT3RW;if(typeof module!=='undefined'&&module.exports)return require('./riesenwelt.js');return nachladen(['riesenwelt.js'])?root.AT3RW:null}
// Im Hintergrundkern selbst laden (wie weltkern.js rwLaden/wsLaden): beim Laden eines Spielstands prüft ausStand wartende Befehle, bevor weltkern.js diese Dateien holt.
function nachladen(L){if(typeof root.importScripts!=='function')return false;var q=root.location&&root.location.search||'';root.importScripts.apply(root,L.map(function(f){return f+q}));return true}
var RW_ARTEN={nationen:1,anteil:1,welt:1,reise:1};
// Weltgenerator-Teil (W1a): gleiches Muster. weltstrom.js = Befehle, Vergabe, Übernahme (nur Weltkern); weltgen.js = Rechnung (Helferkerne).
function WS(){if(root.AT3WS)return root.AT3WS;if(typeof module!=='undefined'&&module.exports)return require('./weltstrom.js');return nachladen(['weltgen.js','weltstrom.js'])?root.AT3WS:null}
function WG(){return root.AT3WG||(typeof module!=='undefined'&&module.exports?require('./weltgen.js'):null)}
var WS_ARTEN={weltseed:1,weltdichte:1,weltnamen:1,blick:1}, WG_AUFTRAG={erde:1,gelaende:1};
// Bauen (G5a): gleiches Muster. bau.js = Gebäudefelder, Räume, Wände, Baustellen, Gold (nur Weltkern). Ohne Bau-Befehl bleibt z.bau leer und der Fingerabdruck wie bisher.
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
// Wegsuche (G6b): gleiches Muster. wegstrom.js = Befehl wegProbe, Vergabe, Übernahme, Spielstand (nur Weltkern); wegsuche.js = Rechnung (Helferkerne).
// Ohne Befehl wegProbe bleibt z.weg leer, die Dateien werden nicht geladen und der Fingerabdruck ist derselbe wie bisher.
function WEG(){return root.AT3WEGSTROM||(typeof module!=='undefined'&&module.exports?require('./wegstrom.js'):null)}
function SUCHE(){return root.AT3WEG||(typeof module!=='undefined'&&module.exports?require('./wegsuche.js'):null)}
var WEG_ARTEN={wegProbe:1};
// Karren (G6c): karren.js hängt sich an den Bau (Pendel-Automatik: jedes Lager mit fertigem Tor bekommt einen Karren). Auftragsart „kweg“ = Wegsuche eines Karrens
// (rechnet wie „weg“ in wegsuche.js). Ohne Lager mit Tor bleibt z.kar leer und der Fingerabdruck derselbe wie bisher.
function KAR(){return root.AT3KARREN||(typeof module!=='undefined'&&module.exports?require('./karren.js'):null)}
// Waren und Arbeiter (G7): waren.js = Bestände, Lieferaufträge, Material für Baustellen; personen.js = Arbeiter (Laufen, Aufgaben, Fähigkeiten). Beide nur im
// Weltkern, eingeschaltet mit dem Befehl „wirtschaft“. Auftragsart „pweg“ = Wegsuche einer Person (rechnet wie „weg“). Ohne den Befehl bleiben z.war und z.per
// leer, Bauen und Karren laufen wie bisher und der Fingerabdruck ist derselbe.
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
// Erste Ketten (G8): ketten.js = Holz, Nahrung, Wasser, Essen, Rehe, Stümpfe, Automatik mit Sollbeständen. Nur im Weltkern, eingeschaltet mit dem Befehl
// „ketten“ (nach „wirtschaft“). Ohne den Befehl bleibt z.ket leer und alles läuft wie in G7.
function APO(){if(root.AT3APOTHEKE)return root.AT3APOTHEKE;if(typeof module!=='undefined'&&module.exports)return require('./apotheke.js');if(typeof root.importScripts==='function'&&!/[?&]n15e3=0/.test(root.location&&root.location.search||'')){try{root.importScripts('apotheke.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3APOTHEKE||null}   // N15e3a: Apotheke mit Rezepturen
function EKF(){return root.AT3EINKAUF||(typeof module!=='undefined'&&module.exports?require('./einkauf.js'):null)}   // N12b1: Einkauf des Verwalters
function PBR(){return root.AT3PARKBERICHT||(typeof module!=='undefined'&&module.exports?require('./parkbericht.js'):null)}   // N12g2: Parkbericht
function TP(){return root.AT3TRAMPEL||(typeof module!=='undefined'&&module.exports?require('./trampel.js'):null)}   // N12a: Trampelpfade aus Verkehr
function WAF(){if(root.AT3WAFFEN)return root.AT3WAFFEN;if(typeof module!=='undefined'&&module.exports)return require('./waffen.js');if(typeof root.importScripts==='function'){try{root.importScripts('waffen.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3WAFFEN||null}      // WS0: Waffenkammer mit einzelnen Stücken (z.wk), entsteht mit den Gladiatoren
function SMI(){if(root.AT3SCHMIED)return root.AT3SCHMIED;if(typeof module!=='undefined'&&module.exports)return require('./schmied.js');if(typeof root.importScripts==='function'){try{root.importScripts('schmied.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3SCHMIED||null}      // WS2: der Schmied arbeitet wie in 1.0 (z.smi), entsteht nach der Waffenkammer
var TOB_V=false;function TOB(){if(root.AT3TOTENBUCH)return root.AT3TOTENBUCH;if(typeof module!=='undefined'&&module.exports)return require('./totenbuch.js');if(!TOB_V&&typeof root.importScripts==='function'){TOB_V=true;try{root.importScripts('totenbuch.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3TOTENBUCH||null}      // TH0: Totenbuch (z.tb), entsteht mit den Gladiatoren
var SMI_ARTEN={schmiedKauf:1,schmiedNein:1,schmiedRep:1,schmiedVerfeinern:1,schmiedFeuer:1,schmiedHelfer:1};      // schmiedFeuer: WS9a, schmiedHelfer: WS9b
function STD(){if(root.AT3STAND)return root.AT3STAND;if(typeof module!=='undefined'&&module.exports)return require('./waffenstand.js');if(typeof root.importScripts==='function'){try{root.importScripts('waffenstand.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3STAND||null}      // WK1: Marktstand für Waffen (z.wv)
function MRM(){if(root.AT3MARKTREISE)return root.AT3MARKTREISE;if(typeof module!=='undefined'&&module.exports)return require('./marktreise.js');if(typeof root.importScripts==='function'){try{root.importScripts('marktreise.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3MARKTREISE||null}      // MV1: Reisende zum Markt (z.mr)
var STD_ARTEN={standHin:1,standZurueck:1};
function TOF(){if(root.AT3TOTENFANS)return root.AT3TOTENFANS;if(typeof module!=='undefined'&&module.exports)return require('./totenfans.js');if(typeof root.importScripts==='function'){try{root.importScripts('totenfans.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3TOTENFANS||null}      // TH8: Fans und Opfergeld der Toten (im Totenbuch z.tb)
var TOF_ARTEN={totenSchale:1,ordenTon:1};      // ordenTon: MO8, Tonart der Mönche (ordenkasse.js über totenfans.js)
var KRH_V=false;function KRH(){if(root.AT3KH)return root.AT3KH;if(typeof module!=='undefined'&&module.exports)return require('./krankenhaus.js');if(!KRH_V&&typeof root.importScripts==='function'){KRH_V=true;try{root.importScripts('krankenhaus.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3KH||null}      // KH0: Betten im Krankenhaus (z.kh)
var ASS_V=false;function ASS(){if(root.AT3ASSESS)return root.AT3ASSESS;if(typeof module!=='undefined'&&module.exports)return require('./assessment.js');if(!ASS_V&&typeof root.importScripts==='function'){ASS_V=true;try{root.importScripts('assessment.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3ASSESS||null}      // KH2: Fragezeichen (z.kh.u), entsteht erst mit dem ersten Kauf
var KPF_V=false;function KPF(){if(root.AT3KOEPFE)return root.AT3KOEPFE;if(typeof module!=='undefined'&&module.exports)return require('./koepfe.js');if(!KPF_V&&typeof root.importScripts==='function'){KPF_V=true;try{root.importScripts('koepfe.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3KOEPFE||null}      // MV13a: Köpfe aus der Arena (z.kpf), entstehen mit den Gladiatoren
var KPF_ARTEN={kopfVerkauf:1};
var MAL_V=false;function MAL(){if(root.AT3MALER)return root.AT3MALER;if(typeof module!=='undefined'&&module.exports)return require('./maler.js');if(!MAL_V&&typeof root.importScripts==='function'){MAL_V=true;try{root.importScripts('maler.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3MALER||null}      // ML1: Maler am Markt (z.ml), erst mit dem ersten Befehl malerHin
var MAL_ARTEN={malerHin:1,malerWeg:1};
var DIE_V=false;function DIE(){if(root.AT3DIEBE)return root.AT3DIEBE;if(typeof module!=='undefined'&&module.exports)return require('./diebe.js');if(!DIE_V&&typeof root.importScripts==='function'){DIE_V=true;try{root.importScripts('diebe.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3DIEBE||null}      // TD1: Taschendiebe (z.td), erst mit dem ersten Befehl diebHin
var DIE_ARTEN={diebHin:1,diebWeg:1,diebWie:1};
var HFO_ARTEN={hfNein:1,hfBrief:1},HFO_V=false;function HFO(){if(root.AT3FORDERUNG)return root.AT3FORDERUNG;if(typeof module!=='undefined'&&module.exports)return require('./herausforderung.js');if(!HFO_V&&typeof root.importScripts==='function'){HFO_V=true;try{root.importScripts('herausforderung.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3FORDERUNG||null}      // AP12: fremde Schulen fordern heraus (z.hf), erst nach dem ersten Arenakampf
var ATR_V=false;function ATR(){if(root.AT3ARENATURNIER)return root.AT3ARENATURNIER;if(typeof module!=='undefined'&&module.exports)return require('./arenaturnier.js');if(!ATR_V&&typeof root.importScripts==='function'){ATR_V=true;try{root.importScripts('arenaturnier.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3ARENATURNIER||null}      // TR1: Turniere in fremden Arenen (z.tr), erst nach drei Arenakämpfen
var ATR_ARTEN={trMeld:1,trErgebnis:1,trPflege:1,trAuf:1};
var MAE_V=false;function MAE(){if(root.AT3EINSATZ)return root.AT3EINSATZ;if(typeof module!=='undefined'&&module.exports)return require('./einsatz.js');if(!MAE_V&&typeof root.importScripts==='function'){MAE_V=true;try{root.importScripts('einsatz.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3EINSATZ||null}      // MA6: Einsatzplaner von Quintus (z.ma), erst mit dem ersten Befehl
var MAE_ARTEN={maPlan:1,maAb:1,maStill:1,maSchick:1};
var BST_V=false;function BST(){if(root.AT3BOGENTURNIER)return root.AT3BOGENTURNIER;if(typeof module!=='undefined'&&module.exports)return require('./bogenturnier.js');if(!BST_V&&typeof root.importScripts==='function'){BST_V=true;try{root.importScripts('bogenturnier.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3BOGENTURNIER||null}      // BS5: Bogenturniere (z.bs), erst mit einem eigenen Schützen
var BST_ARTEN={bsMeld:1,bsSehen:1,bsWeiter:1,bsLeiter:1,bsSchuss:1,bsNimm:1,bsHeim:1};
function MGR(){if(root.AT3MARKTGEREDE)return root.AT3MARKTGEREDE;if(typeof module!=='undefined'&&module.exports)return require('./marktgerede.js');if(typeof root.importScripts==='function'){try{root.importScripts('marktgerede.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3MARKTGEREDE||null}      // MV8: Bestellungen und Ruf (z.mg)
var SOU_V=false;function SOU(){if(root.AT3SOUVENIRS)return root.AT3SOUVENIRS;if(typeof module!=='undefined'&&module.exports)return require('./souvenirs.js');if(!SOU_V&&typeof root.importScripts==='function'){SOU_V=true;try{root.importScripts('souvenirs.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3SOUVENIRS||null}      // MV6: Fans und Kleinkram (z.fan)
var OST_V=false;function OST(){if(root.AT3OCHSENSTALL)return root.AT3OCHSENSTALL;if(typeof module!=='undefined'&&module.exports)return require('./ochsenstall.js');if(!OST_V&&typeof root.importScripts==='function'){OST_V=true;try{root.importScripts('ochsenstall.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3OCHSENSTALL||null}      // MV7a: Rinder im Stall oder Beastrium (z.ost)
var OST_ARTEN={ostArbeit:1,ostSchnitt:1,ostUmzug:1};
function hatRinder(z){var w=z.gla&&z.gla.wf;return !!w&&Array.isArray(w.tiere)&&w.tiere.some(function(t){return t&&t.art==='stier'})}
function FUH(){if(root.AT3FUHREN)return root.AT3FUHREN;if(typeof module!=='undefined'&&module.exports)return require('./fuhren.js');if(typeof root.importScripts==='function'){try{root.importScripts('fuhren.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3FUHREN||null}      // MV2: fünf Karren (z.fu), erst mit dem ersten Befehl fuhreLos
function SUT(){if(root.AT3SUCHTRUPP)return root.AT3SUCHTRUPP;if(typeof module!=='undefined'&&module.exports)return require('./suchtrupp.js');if(typeof root.importScripts==='function'){try{root.importScripts('suchtrupp.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3SUCHTRUPP||null}      // TF3a: Suchtrupp (z.gla.su), erst mit dem ersten Befehl
function WLG(){if(root.AT3WEGELAGER)return root.AT3WEGELAGER;if(typeof module!=='undefined'&&module.exports)return require('./wegelager.js');if(typeof root.importScripts==='function'){try{root.importScripts('wegelager.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3WEGELAGER||null}      // WL3: Bande an der Straße (z.gla.wl), erst mit dem ersten Befehl
function HUH(){if(root.AT3HAHNHOF)return root.AT3HAHNHOF;if(typeof module!=='undefined'&&module.exports)return require('./hahn/hahnhof.js');if(typeof root.importScripts==='function'){try{root.importScripts('hahn/hahnhof.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3HAHNHOF||null}      // HU2: Hahnenhof (z.gla.hu), erst mit dem ersten Befehl
function ALB(){if(root.AT3TIERALBUM)return root.AT3TIERALBUM;if(typeof module!=='undefined'&&module.exports)return require('./tieralbum.js');if(!ALB_V&&typeof root.importScripts==='function'){ALB_V=true;try{root.importScripts('tieralbum.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3TIERALBUM||null}var ALB_V=false;      // CE1: Tieralbum (z.gla.ce)
var ALB_ARTEN={ceGesehen:1};
var HUH_ARTEN={huKauf:1,huVerkauf:1,huSchlacht:1,huErgebnis:1};
function BTT(){if(root.AT3TIERTRAINING)return root.AT3TIERTRAINING;if(typeof module!=='undefined'&&module.exports)return require('./tiertraining.js');if(typeof root.importScripts==='function'){try{root.importScripts('tiertraining.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3TIERTRAINING||null}      // BT2: Tiertraining (z.gla.bt)
var BTT_ARTEN={btFrei:1,btFreiSorte:1};
var TKS_V=false;function TKS(){if(root.AT3TIERSTALL)return root.AT3TIERSTALL;if(typeof module!=='undefined'&&module.exports)return require('./tierstall.js');if(!TKS_V&&typeof root.importScripts==='function'){TKS_V=true;try{root.importScripts('tierstall.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3TIERSTALL||null}      // TK8: Tierstall (z.tks), Pläne und Buch der Tierturniere
var TKS_ARTEN={tkTag:1,tkPlan:1,tkFrei:1};
var TKT_V=false;function TKT(){if(root.AT3TIERTURNIER)return root.AT3TIERTURNIER;if(typeof module!=='undefined'&&module.exports)return require('./tierturnier.js');if(!TKT_V&&typeof root.importScripts==='function'){TKT_V=true;try{root.importScripts('tierturnier.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3TIERTURNIER||null}      // TK10: Tierturnier (z.tkt), Anmeldung, Ringe, Preis, Heimreise
var TKT_ARTEN={tkMeld:1,tkKampf:1,tkGenug:1,tkHeim:1};
var HRT_V=false;function HRT(){if(root.AT3RENNTURNIER)return root.AT3RENNTURNIER;if(typeof module!=='undefined'&&module.exports)return require('./rennturnier.js');if(!HRT_V&&typeof root.importScripts==='function'){HRT_V=true;try{root.importScripts('rennturnier.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3RENNTURNIER||null}      // HR2: Hunderennen als Turnier (z.hrt), Ansage, Anmeldung, Läufe, Preis, Heimreise
var HRT_ARTEN={hrMeld:1,hrLauf:1,hrAuf:1,hrWette:1};      // hrWette: HR9
// HR3: Rennstall (z.hr), Frische, Lauftraining, Pläne und Buch der Hunderennen. RSK(f) = der Rennstall, wenn er f kann (ein Ersatz im Test kann weniger)
var RST_V=false;function RST(){if(root.AT3RENNSTALL)return root.AT3RENNSTALL;if(typeof module!=='undefined'&&module.exports)return require('./rennstall.js');if(!RST_V&&typeof root.importScripts==='function'){RST_V=true;try{root.importScripts('rennstall.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3RENNSTALL||null}
function RSK(f){var S=RST();return S&&typeof S[f]==='function'?S:null}
var RST_ARTEN={hrUebung:1,hrPlan:1,hrFrei:1};
function NAZ(){if(root.AT3NACHTZUG)return root.AT3NACHTZUG;if(typeof module!=='undefined'&&module.exports)return require('./nachtzug.js');if(typeof root.importScripts==='function'){try{root.importScripts('nachtzug.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3NACHTZUG||null}      // NA2: Einsatz der Nachtarbeit (z.gla.na), erst mit dem ersten Befehl
var BRD_V=false;function BRD(){if(root.AT3BARDE)return root.AT3BARDE;if(typeof module!=='undefined'&&module.exports)return require('./barde.js');if(!BRD_V&&typeof root.importScripts==='function'){BRD_V=true;try{root.importScripts('barde.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3BARDE||null}      // BD1: Meldungen für den Barden (z.bd)
var BRD_ARTEN={bardeTopf:1,bardeStill:1};
function RZG(){if(root.AT3RAUBZUG)return root.AT3RAUBZUG;if(typeof module!=='undefined'&&module.exports)return require('./raubzug.js');if(typeof root.importScripts==='function'){try{root.importScripts('raubzug.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3RAUBZUG||null}      // RZ1: Raubzug (z.gla.rz), erst mit dem ersten Befehl
function KER(){if(root.AT3KERKER)return root.AT3KERKER;if(typeof module!=='undefined'&&module.exports)return require('./kerker.js');if(!KER_V&&typeof root.importScripts==='function'){KER_V=true;try{root.importScripts('kerker.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3KERKER||null}var KER_V=false;      // BG2: Kerkerbuch (z.bg), erst mit dem ersten besiegten Berüchtigten
var KER_ARTEN={kerkerPfahl:1,kerkerZelle:1};
var BQU_V=false;function BQU(){if(root.AT3BOSSQUEST)return root.AT3BOSSQUEST;if(typeof module!=='undefined'&&module.exports)return require('./bossquest.js');if(!BQU_V&&typeof root.importScripts==='function'){BQU_V=true;try{root.importScripts('bossquest.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3BOSSQUEST||null}      // BO0: Geschichte der zehn Bosse (z.bq), erst mit dem ersten eingebauten Boss
var BQU_ARTEN={bqGesehen:1,bqRuf:1,bqWeg:1,bqTat:1,bqRaetsel:1,bqFalsch:1,bqHilfe:1,bqRettung:1,bqKampf:1,bqErgebnis:1,bqRunde:1,bqPflege:1,bqWache:1,bqNacht:1};
var ZIE_V=false;function ZIE(){if(root.AT3ZIELE)return root.AT3ZIELE;if(typeof module!=='undefined'&&module.exports)return require('./ziele.js');if(!ZIE_V&&typeof root.importScripts==='function'){ZIE_V=true;try{root.importScripts('ziele.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3ZIELE||null}      // S6: kleine Ziele (z.zi), erst mit dem Befehl zielStart
var ZIE_ARTEN={zielStart:1};
var SCO_V=false;function SCO(){if(root.AT3SCOUT)return root.AT3SCOUT;if(typeof module!=='undefined'&&module.exports)return require('./talentscout.js');if(!SCO_V&&typeof root.importScripts==='function'){SCO_V=true;try{root.importScripts('talentscout.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3SCOUT||null}      // TS2: Kaderblick des Talentscouts (z.ts)
var TUN_V=false;function TUN(){if(root.AT3SCOUTTUN)return root.AT3SCOUTTUN;if(typeof module!=='undefined'&&module.exports)return require('./scouttun.js');if(!TUN_V&&typeof root.importScripts==='function'){TUN_V=true;try{root.importScripts('scouttun.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3SCOUTTUN||null}      // TS6: Umsetzer des Talentscouts (z.ts.b, warte, kette)
var TUN_ARTEN={tsTun:1,tsZurueck:1,tsKette:1,tsKetteAb:1,tsSchnitt:1},TUN_NACH={waffeArt:1,glaTraining:1,glaSorte:1,rangLieb:1,glaKlasse:1,numerius:1,glaEingriff:1};      // TS6: nach diesen Befehlen des Spielers gehört die Stelle ihm
var KOM_V=false;function KOM(){if(root.AT3KOMITEE)return root.AT3KOMITEE;if(typeof module!=='undefined'&&module.exports)return require('./komitee.js');if(!KOM_V&&typeof root.importScripts==='function'){KOM_V=true;try{root.importScripts('komitee.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3KOMITEE||null}      // KO2: Komitee (z.ko), mit den Gladiatoren
var KOM_ARTEN={koGesehen:1,koWaehle:1,koAb:1,koLaeute:1};
var PMB_V=false;function PMB(){if(root.AT3PMBUCH)return root.AT3PMBUCH;if(typeof module!=='undefined'&&module.exports)return require('./komitee/intrigen/buch.js');if(!PMB_V&&typeof root.importScripts==='function'){PMB_V=true;try{root.importScripts('komitee/intrigen/buch.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3PMBUCH||null}      // PM2: Auftragsbuch des Intrigenplaners (z.pm), erst mit dem ersten Auftrag
var PMB_ARTEN={pmDa:1};
function TRO(){if(root.AT3TROPHAEEN)return root.AT3TROPHAEEN;if(typeof module!=='undefined'&&module.exports)return require('./trophaeen.js');if(!TRO_V&&typeof root.importScripts==='function'){TRO_V=true;try{root.importScripts('trophaeen.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3TROPHAEEN||null}var TRO_V=false;      // BO1: Trophäen (z.tro), erst mit dem ersten besiegten Berüchtigten
var TRO_ARTEN={troGib:1};
var RZ_ARTEN={rzLos:1,rzWahl:1,rzErgebnis:1,rzLaden:1,rzMarkt:1,rzFehlt:1};
var NAZ_ARTEN={naLos:1,naTu:1,naErgebnis:1,naHeim:1};
var WLG_ARTEN={wlLos:1,wlFuer:1,wlWahl:1,wlErgebnis:1,wlUmzug:1,wlSchicken:1,wlHeim:1,wlKisten:1};
var SUT_ARTEN={suchLos:1,suchWahl:1,suchErgebnis:1,suchZurueck:1};
var FUH_ARTEN={fuhreLos:1,fuhreZurueck:1,fuhreMarkt:1};
var TBF_ARTEN={totenFreiwilliger:1};      // TH6: der Freiwillige aus dem Intro der Halle der Toten (totenbuch.js freiwilligerBefehl), genau einmal je Spielstand
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function KET(){return root.AT3KETTEN||(typeof module!=='undefined'&&module.exports?require('./ketten.js'):null)}
function LEU(){if(root.AT3LEUTE)return root.AT3LEUTE;if(typeof module!=='undefined'&&module.exports)return require('./stadtleute.js');if(typeof root.importScripts==='function'){root.importScripts('stadtleute.js'+(root.location&&root.location.search||''));return root.AT3LEUTE}return null}   // N9a: Kontakte der Stadtleute
var WAR_ARTEN={numerius:1,waffeGib:1,waffeNimm:1,waffeFest:1,waffeRuhe:1,rangArt:1,rangLieb:1,waffeArt:1,ruestFest:1,ruestStufe:1,ruestMarkt:1,apoRezept:1,apoWeg:1,apoArt:1,apoHebel:1,apoMarkt:1,einkauf:1,einkaufMarkt:1,wirtschaft:1,lieferung:1,personRolle:1,faust:1,ketten:1,gladiatoren:1,glaLot:1,glaKauf:1,glaRekrut:1,bmProbe:1,arenaTermin:1,arenaAbsage:1,arenaErgebnis:1,arenaSetzen:1,arenaHaus:1,glaHeil:1,glaKlasse:1,glaTraining:1,glaSorte:1,glaEingriff:1,glaMut:1,glaBehandle:1,angriff:1,angriffErgebnis:1,fremdKampf:1,fremdErgebnis:1,hatz:1,hatzErgebnis:1,fangErgebnis:1,hundVerkauf:1,wfFalle:1,bmErgebnis:1,wfAuto:1,wfVerkauf:1,fpJagd:1};      // T3d: Jagd in First Person (fpjagd.js über waren.js)      // T3a: Wildfang (wildfang.js über gladiatoren.js)      // N10c2b2b: Hunde verkaufen (hundfang.js)      // N10c2b2c: Hunde fangen (hundfang.js über gladiatoren.js)      // N10c2b1: Meute läuft hin (hatzzug.js)      // N10b2: Angriff (angriffzug.js über gladiatoren.js)      // N18c5a: fremdKampf, fremdErgebnis (fremdarena.js über gladiatoren.js)      // G9d3: Heilung      // G9d2: Arena      // G9c1: gladiatoren, glaLot, glaKauf (gladiatoren.js über waren.js)
// N11a1 Geländemodus: gelaendemodus.js (nur Weltkern), erst mit dem ersten Befehl gelAendern. Ohne ihn bleibt z.gel leer und der Fingerabdruck wie bisher.
function GELM(){return root.AT3GELM||(typeof module!=='undefined'&&module.exports?require('./gelaendemodus.js'):null)}
var GEL_ARTEN={gelAendern:1,gelAbbruch:1};   // N11a3: Abbruch geplanter Erdarbeit
// N11b2 Brücke / Hochweg: bruecke.js (nur Weltkern, mit bau.js geladen). Ohne Befehl bleibt z.bru leer und der Fingerabdruck wie bisher.
function BRU(){return root.AT3BRU||(typeof module!=='undefined'&&module.exports?require('./bruecke.js'):null)}
var BRU_ARTEN={bruStueck:1,bruZurueck:1,bruEntfernen:1};
// Reisen (N13a): reisen.js = Reisen als Datensätze, Ereignis-Warteschlange, Routen als Helferauftrag „reise“, Spielstand (nur Weltkern; Routen in den Helfern).
// Ohne Befehl reiseProbe bleibt z.rei leer, die Datei wird nicht geladen und der Fingerabdruck ist derselbe wie bisher.
function REI(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}
var REI_ARTEN={reiseProbe:1,reiseGruende:1,soldaten:1,strassenRang:1};   // N13b: reiseGruende {an} = wer reist warum (reisegruende.js); N13c: soldaten {an} (soldaten.js)
function TIE(){return root.AT3TIERE||(typeof module!=='undefined'&&module.exports?require('./tiere.js'):null)}   // T1a: Tiergerüst (nur Änderungen, Nachwachsen als Ereignis)
var TIE_ARTEN={tierWeg:1,tierWunde:1};
function ZUG(){return root.AT3ZUGTIER||(typeof module!=='undefined'&&module.exports?require('./zugtier.js'):null)}   // T6b: Zugtiere (Rinder im Joch der Karren), im Weltkern mit wildfang.js geladen
var ZUG_ARTEN={zugtier:1};
function DWI(){if(root.AT3DWI)return root.AT3DWI;if(typeof module!=='undefined'&&module.exports)return require('./dealwithit.js');if(typeof root.importScripts==='function'){root.importScripts('dealwithit.js'+(root.location&&root.location.search||''));return root.AT3DWI}return null}   // N10a2: Deal with it (Folgen im Spielstand)
var DWI_ARTEN={dwi:1};
// LB3 Lagerhaus aus Überfällen (LUDUSBAU_FAHRPLAN.md): lagerhaus.js, erst mit dem ersten Befehl lagerEin. Ohne ihn bleibt z.lag leer und der Stand wie bisher.
function LAG(){if(root.AT3LAGER)return root.AT3LAGER;if(typeof module!=='undefined'&&module.exports)return require('./lagerhaus.js');if(typeof root.importScripts==='function'){root.importScripts('lagerhaus.js'+(root.location&&root.location.search||''));return root.AT3LAGER}return null}
var LAG_ARTEN={lagerEin:1,lagerVerkauf:1};
// LH1 Lagerhalle (LAGERHALLE_FAHRPLAN.md): lagerhalle.js, Auskunft und Spielstand z.lh (Preise des Heimatorts, Sperren). Lädt auch mit ?lh=0, damit z.lh im Spielstand bleibt.
var LHA_V=false;function LHA(){if(root.AT3LAGERHALLE)return root.AT3LAGERHALLE;if(typeof module!=='undefined'&&module.exports)return require('./lagerhalle.js');if(!LHA_V&&typeof root.importScripts==='function'){LHA_V=true;try{root.importScripts('lagerhalle.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3LAGERHALLE||null}
var LH_ARTEN={lhPreise:1};
// N12ga Manuelle Gestaltung: gestaltung.js (nur Weltkern), erst mit dem Befehl gestAn. Ohne ihn bleibt z.ges leer und der Fingerabdruck wie bisher.
function GES(){if(root.AT3GEST)return root.AT3GEST;if(typeof module!=='undefined'&&module.exports)return require('./gestaltung.js');if(typeof root.importScripts==='function'){root.importScripts('gestaltung.js'+(root.location&&root.location.search||''));return root.AT3GEST}return null}
var GES_ARTEN={gestAn:1,gestFrei:1,gestSchutz:1,anlageUmzug:1,anBauen:1,kbUmzug:1};      // N12gb: anBauen (anschlussplan.js über gestaltung.js); N12gbbb: kbUmzug (kbversetzen.js)
// N12e1 Komplettbau nach Zustimmung: komplettbau.js (nur Weltkern, braucht bau.js), erst mit dem Befehl kbBauen. Ohne ihn bleibt z.kb leer und der Fingerabdruck wie bisher.
function PBT(){if(root.AT3PARKBETRIEB)return root.AT3PARKBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./parkbetrieb.js');if(typeof root.importScripts==='function'){root.importScripts('parkbetrieb.js'+(root.location&&root.location.search||''));return root.AT3PARKBETRIEB}return null}   // SB1a
function KB(){if(root.AT3KOMPLETT)return root.AT3KOMPLETT;if(typeof module!=='undefined'&&module.exports)return require('./komplettbau.js');if(typeof root.importScripts==='function'){root.importScripts('komplettbau.js'+(root.location&&root.location.search||''));return root.AT3KOMPLETT}return null}
var KB_ARTEN={kbBauen:1,ebBauen:1,pbWeg:1};
// N12k1c Kampfgrube: Ergebnis eines Kampfs aus dem Kampfkern (kampfgrube-betrieb.js, Spielstand im Parkbetrieb). Notausschalter ?n12k1c=0 (Befehl tut nichts)
function KGB(){if(root.AT3KAMPFGRUBEBETRIEB)return root.AT3KAMPFGRUBEBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./kampfgrube-betrieb.js');if(typeof root.importScripts==='function'){root.importScripts('kampfgrube-betrieb.js'+(root.location&&root.location.search||''));return root.AT3KAMPFGRUBEBETRIEB}return null}
// LB2 Tagesbericht (LUDUSBAU_FAHRPLAN.md): ludus/bericht.js, nur wenn ein Stand z.trb hat. Ohne ihn bleibt der Stand wie bisher.
function TBR(){if(root.AT3BERICHT)return root.AT3BERICHT;if(typeof module!=='undefined'&&module.exports)return require('./ludus/bericht.js');if(typeof root.importScripts==='function'){root.importScripts('ludus/bericht.js'+(root.location&&root.location.search||''));return root.AT3BERICHT}return null}
var KG_ARTEN={grubeKampf:1};      // N12fb: Einzelbau und Vorschlag ablehnen (einzelbau.js über komplettbau.js)
// B19 Freiwillige: Befehl fw ({fw:1,q} Quote, {fw:1,ang,an} Angebot, {fw:1,bude,anw} Anwerber) an freiwillige.js (Spielstand im Parkbetrieb). Notausschalter ?b19=0 (Befehl tut nichts)
function FWB(){if(root.AT3FREIWILLIGE)return root.AT3FREIWILLIGE;if(typeof module!=='undefined'&&module.exports)return require('./freiwillige.js');if(typeof root.importScripts==='function'){root.importScripts('freiwillige.js'+(root.location&&root.location.search||''));return root.AT3FREIWILLIGE}return null}
var FW_ARTEN={fw:1,freiwillige:1};      // Art „freiwillige“ wie freiwillige-ui.js (Teil C), „fw“ als Kurzform
// N10e2b Lupanar im Spiel: lupanarpark.js (nur Weltkern, braucht bau.js), erst mit dem Befehl lupSetzen. Ohne ihn bleibt z.lup leer und der Fingerabdruck wie bisher.
function LUPP(){if(root.AT3LUPPARK)return root.AT3LUPPARK;if(typeof module!=='undefined'&&module.exports)return require('./lupanarpark.js');if(typeof root.importScripts==='function'){root.importScripts('lupanarpark.js'+(root.location&&root.location.search||''));return root.AT3LUPPARK}return null}
var LUP_ARTEN={lupSetzen:1,lupAusbau:1,lupBuch:1};
// N16a Wirtschaft manipulieren: hebel.js (Lager, Betriebe, Verstecke des Spielers, z.heb), erst mit dem Befehl hebel. Ohne ihn bleibt z.heb leer und der Fingerabdruck wie bisher.
function HEB(){if(root.AT3HEBEL)return root.AT3HEBEL;if(typeof module!=='undefined'&&module.exports)return require('./hebel.js');if(typeof root.importScripts==='function'){root.importScripts('hebel.js'+(root.location&&root.location.search||''));return root.AT3HEBEL}return null}
// N17b Einflussbereich beim Bauen: einflussbau.js, Ansprüche (z.einf) erst mit dem Befehl einflussAnspruch. Ohne ihn bleibt z.einf leer und der Fingerabdruck wie bisher.
function EIN(){if(root.AT3EINFLUSSBAU)return root.AT3EINFLUSSBAU;if(typeof module!=='undefined'&&module.exports)return require('./einflussbau.js');if(typeof root.importScripts==='function'){root.importScripts('einflussbau.js'+(root.location&&root.location.search||''));return root.AT3EINFLUSSBAU}return null}
var EIN_ARTEN={einflussAnspruch:1};
var HEB_ARTEN={hebel:1};
// N18a Mehrere Arena-Parks: parks.js (nur Weltkern), erst mit dem Befehl parkGruenden. Ohne ihn bleibt z.prk leer und Spielstand und Fingerabdruck wie bisher.
function PRK(){if(root.AT3PARKS)return root.AT3PARKS;if(typeof module!=='undefined'&&module.exports)return require('./parks.js');if(typeof root.importScripts==='function'){root.importScripts('parks.js'+(root.location&&root.location.search||''));return root.AT3PARKS}return null}
// T6c Tiere als Handelsware und Geschenk: tierhandel.js (nur Weltkern), erst mit dem ersten Befehl. Ohne ihn bleibt z.thd leer und der Fingerabdruck wie bisher.
// FI1: Kassenbuch (kassenbuch.js). Liest nur, ändert nie Gold. Notausschalter ?fi=0: nicht geladen (immer = nur zum Laden und Sichern eines Stands, der schon ein Buch hat)
var FI_AUS=/[?&]fi1?=0(?![0-9])/.test(root.location&&root.location.search||''),FI_V=false;
function FIB(immer){if(FI_AUS&&!immer)return null;if(root.AT3KASSENBUCH)return root.AT3KASSENBUCH;if(typeof module!=='undefined'&&module.exports){var f=require('./kassenbuch.js');f.an();return f}if(!FI_V&&typeof root.importScripts==='function'){FI_V=true;try{root.importScripts('kassenbuch.js'+(root.location&&root.location.search||''));root.AT3KASSENBUCH.an()}catch(e){}}return root.AT3KASSENBUCH||null}
// SC2: Rechnung der Schatzkammer (schatz.js). Liest nur, ändert nie Gold; z.sc ist nicht im Fingerabdruck. Notausschalter ?sc=0: nicht geladen, z.sc unberührt mitgespeichert
var SC_AUS=/[?&]sc2?=0(?![0-9])/.test(root.location&&root.location.search||''),SC_V=false;
function SCH(){if(SC_AUS)return null;if(root.AT3SCHATZ)return root.AT3SCHATZ;if(typeof module!=='undefined'&&module.exports)return require('./schatz.js');if(!SC_V&&typeof root.importScripts==='function'){SC_V=true;try{root.importScripts('schatz.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3SCHATZ||null}
// FI7: Verbesserungen (massnahmen.js). Nur mit Kassenbuch; Notausschalter ?fi=0, ?fi7=0: nicht geladen, hebel in den Quelldateien gibt es dann nicht
var FIM_AUS=FI_AUS||/[?&]fi7=0(?![0-9])/.test(root.location&&root.location.search||''),FIM_V=false,FIM_ARTEN={fiMassnahme:1,fiStopp:1};
function FIM(){if(FIM_AUS||!FIB())return null;if(root.AT3MASSNAHMEN)return root.AT3MASSNAHMEN;if(typeof module!=='undefined'&&module.exports)return require('./massnahmen.js');if(!FIM_V&&typeof root.importScripts==='function'){FIM_V=true;try{root.importScripts('massnahmen.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3MASSNAHMEN||null}
// FI12: Räte von Silvius (finanztipp.js). Nur mit Kassenbuch, ändert nie Gold; Notausschalter ?fi=0, ?fi12=0: nicht geladen, z.fi.t unberührt
var FIT_AUS=FI_AUS||/[?&]fi12=0(?![0-9])/.test(root.location&&root.location.search||''),FIT_V=false,FIT_ARTEN={fiTipp:1};
function FIT(){if(FIT_AUS||!FIB())return null;if(root.AT3FINANZTIPP)return root.AT3FINANZTIPP;if(typeof module!=='undefined'&&module.exports)return require('./finanztipp.js');if(!FIT_V&&typeof root.importScripts==='function'){FIT_V=true;try{root.importScripts('finanztipp.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3FINANZTIPP||null}
function THD(){if(root.AT3TIERHANDEL)return root.AT3TIERHANDEL;if(typeof module!=='undefined'&&module.exports)return require('./tierhandel.js');if(typeof root.importScripts==='function'){try{root.importScripts('tierhandel.js'+(root.location&&root.location.search||''))}catch(e){return null}return root.AT3TIERHANDEL}return null}
var THD_ARTEN={tierVerkauf:1,tierGeschenk:1,thAuto:1};
var PRK_ARTEN={parkGruenden:1,parkWechsel:1,parkGold:1,parkReise:1,parkFracht:1,parkTurnier:1,parkTurnierKampf:1,parkGast:1};      // N18c4: parkTurnier, parkTurnierKampf, parkGast      // N18c3: parkFracht      // N18c2a: parkReise      // N10e3b: lupBuch (Folgen von Einladen und Druck aus dem Buch)
var BAU_ARTEN={bauBoden:1,bauEntfernen:1,bauWand:1,bauTuer:1,bauDach:1,bauHuelle:1,bauPause:1,bauAbbruch:1,bauWaende:1,bauTuerWechsel:1,bauWeg:1};   // G6a: bauWeg

function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function dreh(z){z^=z<<13;z>>>=0;z^=z>>>17;z^=z<<5;return z>>>0}

// ── Zustand ──
function neu(seed,version){var z={};setze(z,seed,version||1);return z}
function setze(z,seed,version){seed=seed>>>0;
 z.seed=seed;z.version=version;z.tick=0;z.tempo=1;z.last=0;z.auftragNr=0;z.angewandt=0;
 z.zufall=new Uint32Array(STROEME.length);for(var i=0;i<STROEME.length;i++)z.zufall[i]=mix(seed+Math.imul(i+1,0x9e3779b9))||1;
 z.e=new Int32Array(0);               // Probe-Einheiten: je 5 Zahlen x, y, Zielx, Ziely, Sinn
 z.fern=new Int32Array(FERN);for(var r=0;r<FERN;r++)z.fern[r]=mix(seed^Math.imul(r+1,0x85ebca6b))|0;
 z.rw=null;                           // Riesenwelt-Probe (MK1), entsteht erst mit dem ersten Riesenwelt-Befehl
 z.wg=null;                           // Weltgenerator (W1a), entsteht erst mit dem ersten Befehl weltseed oder blick
 z.bau=null;                          // Bauen (G5a), entsteht erst mit dem ersten Bau-Befehl
 z.sc=null;                           // Schatzkammer (SC2), entsteht mit dem ersten Tick; nicht im Fingerabdruck
 z.fi=null;                           // Kassenbuch (FI1), entsteht mit dem ersten Blick auf die Kasse; nicht im Fingerabdruck
 z.weg=null;                          // Wegsuche (G6b), entsteht erst mit dem ersten Befehl wegProbe
 z.kar=null;                          // Karren (G6c), entsteht erst mit dem ersten Lager mit fertigem Tor
 z.war=null;z.per=null;                // Waren und Arbeiter (G7), entstehen erst mit dem Befehl wirtschaft
 z.gla=null;                          // Gladiatoren und Sklavenmarkt (G9c1), entstehen erst mit dem Befehl gladiatoren
 z.ket=null;                          // Erste Ketten (G8), entstehen erst mit dem Befehl ketten
 z.leu=null;                          // N9a: Stadtleute mit Kontakt (stadtleute.js), entstehen erst mit dem ersten Kontakt
 z.gel=null;                          // Geländemodus (N11a1), entsteht erst mit dem ersten Befehl gelAendern
 z.bru=null;                          // Brücken (N11b2), entstehen erst mit dem ersten Befehl bruStueck
 z.rei=null;                          // Reisen (N13a), entstehen erst mit dem Befehl reiseProbe
 z.dwi=null;z.lag=null;z.lh=null;z.trb=null;z.ges=null;z.kb=null;z.lup=null;z.heb=null;z.einf=null;          // N16a: Wirtschaftshebel erst mit hebel. N10e2b: Lupanar erst mit lupSetzen. N12e1: Komplettbau erst mit kbBauen. N12ga: Gestaltung erst mit gestAn. N10a2: Deal with it, entsteht erst mit dem ersten Befehl dwi
 z.pb=null;                           // N12g2: Parkbericht (nur Bericht, nicht im Fingerabdruck)
 z.prk=null;                          // N18a: mehrere Parks, erst mit parkGruenden
 z.wk=null;                           // WS0: Waffenkammer, erst mit den Gladiatoren (ausruestung.js)
 z.smi=null;
 z.wv=null;                           // WK1: Marktstand für Waffen, erst mit der ersten Ware                          // WS2: Schmied, erst nach der Waffenkammer
 z.mr=null;                           // MV1: Reisende zum Markt am Ludus, erst mit der ersten Ware am Stand
 z.bq=null;                           // BO0: Geschichte der zehn Bosse, erst mit dem ersten eingebauten Boss
 z.pm=null;                           // PM2: Auftragsbuch und Lage des Intrigenplaners
 z.ko=null;                           // KO2: Komitee, erst mit den Gladiatoren
 z.zi=null;                           // S6: kleine Ziele, erst mit dem Befehl zielStart
 z.bg=null;                           // BG2: Kerkerbuch, erst mit dem ersten Insassen
 z.tro=null;                          // BO1: Trophäen, erst mit dem ersten Fund
 z.fu=null;                           // MV2: Fuhren, erst mit dem ersten Befehl fuhreLos
 z.kh=null;                           // KH0, KH2, KH3: Krankenhaus und Assessment Center, erst bei Bedarf
 z.kpf=null;                          // MV13a: Köpfe, erst mit den Gladiatoren
 z.hf=null;                           // AP12: Herausforderungen fremder Schulen
 z.tkt=null;z.tktM=null;              // TK10: Tierturnier, erst mit der ersten Anmeldung
 z.hrt=null;z.hrtM=null;              // HR2: Hunderennen, erst wenn ein Rennen angesagt ist und ein Hund im Zwinger steht
 z.tks=null;z.tksM=null;              // TK8: Tierstall, erst mit dem ersten Plan oder Turnierkampf
 z.hr=null;z.hrM=null;                // HR3: Rennstall, erst mit dem ersten Plan, Lauftag oder Rennen
 z.tr=null;                           // TR1: Turniere in fremden Arenen
 z.ma=null;                           // MA6: Pläne von Quintus, erst mit dem ersten Befehl
 z.ml=null;                           // ML1: Maler am Markt, erst mit dem ersten Befehl malerHin
 z.td=null;                           // TD1: Taschendiebe, erst mit dem ersten Befehl diebHin
 z.mg=null;                           // MV8: Bestellungen und Ruf, erst mit dem ersten Besucher
 z.fan=null;                          // MV6: Fans und Kleinkram, erst mit dem ersten Besucher
 z.ost=null;                          // MV7a: Rinder, erst wenn es welche gibt
 z.bd=null;                           // BD1: Meldungen für den Barden, erst mit den Gladiatoren
 z.tb=null;                           // TH0: Totenbuch, erst mit den Gladiatoren
 z.thd=null;                          // T6c: Tierhandel, erst mit dem ersten Befehl tierVerkauf/tierGeschenk/thAuto
 z.pbt=null;                          // SB1a: Parkbetrieb (Gäste, Eintritt, Buden), entsteht mit dem ersten fertigen Gebäude des Komplettbaus
 z.apo=null;                          // N15e3a: Apotheke (Befehl apoRezept)
 z.ek=null;                           // N12b1: Einkauf des Verwalters (Befehl einkauf)
 z.tp=null;                           // N12a: Trampelpfade aus Verkehr, entstehen erst mit dem ersten Schritt einer Figur auf freiem Parkboden
 z.tie=null;                          // T1a: Tiere, nur Änderungen; entstehen erst mit dem ersten Befehl tierWeg/tierWunde
 z.offen=[];z.warte=[];return z}

// ── Zufall: getrennte Ströme, Stand liegt im Zustand ──
function zufall(z,strom){var v=dreh(z.zufall[strom]);z.zufall[strom]=v;return v}
function zufallBis(z,strom,n){return zufall(z,strom)%n}

// ── Befehle: Laufnummer, Ziel-Tick, Art, Wert. Geprüft beim Annehmen, angewendet nur an Tickgrenzen in Reihenfolge der Laufnummer ──
var ARTEN={
 tempo:function(w){return w===0||w===1||w===2||w===3},
 last:function(w){return w===(w|0)&&w>=0&&w<=MAX_LAST},
 neu:function(w){return typeof w==='number'&&w>=0&&w<=4294967295&&w===Math.floor(w)}
};
// Eine gemeinsame Prüfung für Annehmen (befehl) und Laden (ausStand): was angenommen wird, muss sich wartend speichern und wieder laden lassen.
// Neue Befehlsarten nur hier eintragen: [Arten, Modul, Name der Prüfliste im Modul].
var MAX_TICK=2147483647, BEFEHLSARTEN=[[RW_ARTEN,RW],[WS_ARTEN,WS],[BAU_ARTEN,BAU],[GEL_ARTEN,GELM],[BRU_ARTEN,BRU],[WEG_ARTEN,WEG],[WAR_ARTEN,WAR],[REI_ARTEN,REI],[TIE_ARTEN,TIE],[ZUG_ARTEN,ZUG],[DWI_ARTEN,DWI],[LAG_ARTEN,LAG],[LH_ARTEN,LHA],
 [GES_ARTEN,GES],[KB_ARTEN,KB],[LUP_ARTEN,LUPP],[HEB_ARTEN,HEB],[EIN_ARTEN,EIN],[PRK_ARTEN,PRK],[KG_ARTEN,KGB,'BEFEHLE'],[FW_ARTEN,FWB,'BEFEHLE'],[THD_ARTEN,THD],[SMI_ARTEN,SMI],[STD_ARTEN,STD],[TOF_ARTEN,TOF],[FUH_ARTEN,FUH],[SUT_ARTEN,SUT],[WLG_ARTEN,WLG],[NAZ_ARTEN,NAZ],[RZ_ARTEN,RZG],[KER_ARTEN,KER],[BQU_ARTEN,BQU],[KOM_ARTEN,KOM],[TRO_ARTEN,TRO],[HUH_ARTEN,HUH],[BTT_ARTEN,BTT],[ALB_ARTEN,ALB],[TBF_ARTEN,TOB,'BEFEHLE'],[KPF_ARTEN,KPF],[MAL_ARTEN,MAL],[DIE_ARTEN,DIE],[ATR_ARTEN,ATR],[TKS_ARTEN,TKS],[TKT_ARTEN,TKT],[HRT_ARTEN,HRT],[BST_ARTEN,BST],[HFO_ARTEN,HFO],[OST_ARTEN,OST],[BRD_ARTEN,BRD],[ZIE_ARTEN,ZIE]];
BEFEHLSARTEN.push([FIM_ARTEN,FIM]);      // FI7
BEFEHLSARTEN.push([FIT_ARTEN,FIT]);      // FI12
BEFEHLSARTEN.push([MAE_ARTEN,MAE]);      // MA6
BEFEHLSARTEN.push([TUN_ARTEN,TUN]);      // TS6
BEFEHLSARTEN.push([RST_ARTEN,RST]);      // HR3
BEFEHLSARTEN.push([PMB_ARTEN,PMB]);      // PM2
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function ganzBis(v,max){return typeof v==='number'&&v===Math.floor(v)&&v>=0&&v<=max}
function pruefer(art){if(typeof art!=='string')return null;if(eigen(ARTEN,art))return ARTEN[art];
 for(var i=0;i<BEFEHLSARTEN.length;i++){var L=BEFEHLSARTEN[i];if(eigen(L[0],art)){var m=L[1](),A=m&&m[L[2]||'ARTEN'];return A&&A[art]||null}}return null}
function befehlFehler(nr,tick,art,wert){var p=pruefer(art);
 if(!p)return'unbekannter Befehl';
 if(!p(wert))return'ungültiger Wert';
 if(!ganzBis(nr,MAX_TICK))return'keine Laufnummer';
 return ganzBis(tick,MAX_TICK)?null:'ungültiger Tick'}
function befehl(z,b){if(!b)return'unbekannter Befehl';
 var t=b.tick==null?z.tick:b.tick,f=befehlFehler(b.nr,t,b.art,b.wert);if(f)return f;
 if(z.warte.length>=MAX_WARTE)return'zu viele wartende Befehle';
 z.warte.push({nr:b.nr,tick:t<z.tick?z.tick:t,art:b.art,wert:b.wert});return null}
function anwenden(z){if(!z.warte.length)return 0;
 var jetzt=[],rest=[],i;for(i=0;i<z.warte.length;i++)(z.warte[i].tick<=z.tick?jetzt:rest).push(z.warte[i]);
 if(!jetzt.length)return 0;jetzt.sort(function(a,b){return a.nr-b.nr});z.warte=rest;var FK=FIB(),SK=SCH();
 for(i=0;i<jetzt.length;i++){var b=jetzt[i];
  if((z.tks||z.tkt)&&TKS()&&TKS().sperrt(z,b.art,b.wert)){z.angewandt++;continue}      // TK8: verplante Tiere werden nicht verkauft oder verschickt
  if((z.hr||z.hrt)&&RSK('sperrt')&&RST().sperrt(z,b.art,b.wert)){z.angewandt++;continue}      // HR3: wer im Rad, unterwegs oder am Start ist, wird nicht verkauft oder verschickt
  if(b.art==='tempo')z.tempo=b.wert;
  else if(b.art==='last')lastSetzen(z,b.wert);
  else if(b.art==='neu'){var w=z.warte,a=z.angewandt;setze(z,b.wert,z.version+1);z.warte=w;z.angewandt=a;for(var k=0;k<w.length;k++)w[k].tick=0}
  else if(WS_ARTEN[b.art]){var g0=z.wg?z.wg.gen:0;WS().befehl(z,b.art,b.wert);if(z.wg.gen!==g0){z.zi=null;z.kh=null;z.bau=null;z.weg=null;z.kar=null;z.war=null;z.per=null;z.ket=null;z.gla=null;z.leu=null;z.gel=null;z.bru=null;z.rei=null;z.tp=null;z.ek=null;z.apo=null;z.pb=null;z.pbt=null;z.tie=null;z.dwi=null;z.lag=null;z.lh=null;z.trb=null;z.ges=null;z.kb=null;z.lup=null;z.heb=null;z.prk=null;z.einf=null;z.thd=null;z.wk=null;z.smi=null;z.wv=null;z.mr=null;z.fu=null;z.tb=null;z.kpf=null;z.ml=null;z.tks=null;z.tr=null;z.ost=null;z.bd=null;z.bg=null;z.tro=null;z.bq=null;z.ko=null;z.pm=null;z.fi=null;z.sc=null}}   // neue Welt = Gebautes weg (FI1: auch das Kassenbuch)
  else if(BAU_ARTEN[b.art]){BAU().befehl(z,b.art,b.wert,b.nr);if(z.ges)GES().merk(z,b.art,b.wert)}      // N12ga: eigene Gestaltung schützen
  else if(GEL_ARTEN[b.art])GELM().befehl(z,b.art,b.wert,b.nr);
  else if(BRU_ARTEN[b.art])BRU().befehl(z,b.art,b.wert,b.nr);      // N11b2
  else if(WEG_ARTEN[b.art])WEG().befehl(z,b.art,b.wert,b.nr);
  else if(WAR_ARTEN[b.art]){var hw=b.art==='glaHeil'&&z.tr&&ATR()?ATR().heilung(z,b.wert):b.wert;if(b.art==='glaHeil'&&z.bq&&z.bq.r&&(z.bq.r.tu||z.bq.r.gef)&&BQU())hw=BQU().heilung(z,hw);/* BO13, BO15 */WAR().befehl(z,b.art,hw);if(z.ges)GES().merk(z,b.art,b.wert)}
  else if(EIN_ARTEN[b.art])EIN().befehl(z,b.art,b.wert);      // N17b
  else if(PRK_ARTEN[b.art]){if(z.bau)PRK().befehl(z,b.art,b.wert)}      // N18a: nur mit Kasse (z.bau)
  else if(HEB_ARTEN[b.art]){if(!z.bau&&BAU())z.bau=BAU().neu();HEB().befehl(z,b.art,b.wert,b.nr)}      // N16a
  else if(LUP_ARTEN[b.art]){if(!z.bau&&BAU())z.bau=BAU().neu();LUPP().befehl(z,b.art,b.wert,b.nr)}      // N10e2b
  else if(THD_ARTEN[b.art])THD().befehl(z,b.art,b.wert);      // T6c
  else if(SMI_ARTEN[b.art]){if(SMI())SMI().befehl(z,b.art,b.wert)}      // WS2
  else if(STD_ARTEN[b.art]){if(STD())STD().befehl(z,b.art,b.wert)}      // WK1
  else if(TOF_ARTEN[b.art]){if(TOF())TOF().befehl(z,b.art,b.wert)}      // TH8
  else if(WLG_ARTEN[b.art]){if(z.gla&&WLG())WLG().befehl(z,b.art,b.wert)}      // WL3
  else if(ZIE_ARTEN[b.art]){if(z.gla&&ZIE())ZIE().befehl(z,b.art,b.wert)}      // S6
  else if(KOM_ARTEN[b.art]){if(z.gla&&KOM())KOM().befehl(z,b.art,b.wert)}      // KO2
  else if(PMB_ARTEN[b.art]){if(z.pm&&PMB())PMB().befehl(z,b.art,b.wert)}      // PM2
  else if(TUN_ARTEN[b.art]){if(z.gla&&TUN())TUN().befehl(z,b.art,b.wert)}      // TS6
  else if(BRD_ARTEN[b.art]){if(BRD())BRD().befehl(z,b.art,b.wert)}      // BD1
  else if(RZ_ARTEN[b.art]){if(z.gla&&RZG())RZG().befehl(z,b.art,b.wert)}      // RZ1
  else if(NAZ_ARTEN[b.art]){if(z.gla&&NAZ())NAZ().befehl(z,b.art,b.wert)}      // NA2
  else if(ALB_ARTEN[b.art]){if(z.gla&&ALB())ALB().befehl(z,b.art,b.wert)}      // CE1
  else if(HUH_ARTEN[b.art]){if(z.gla&&HUH())HUH().befehl(z,b.art,b.wert)}      // HU2
  else if(BTT_ARTEN[b.art]){if(z.gla&&BTT())BTT().befehl(z,b.art,b.wert)}      // BT2
  else if(SUT_ARTEN[b.art]){if(z.gla&&SUT())SUT().befehl(z,b.art,b.wert)}      // TF3a
  else if(FUH_ARTEN[b.art]){if(FUH())FUH().befehl(z,b.art,b.wert)}      // MV2
  else if(KER_ARTEN[b.art]){if(KER())KER().befehl(z,b.art,b.wert)}      // BG2
  else if(BQU_ARTEN[b.art]){if(z.gla&&BQU())BQU().befehl(z,b.art,b.wert)}      // BO0
  else if(TRO_ARTEN[b.art]){if(TRO())TRO().befehl(z,b.art,b.wert)}      // BO1
  else if(KPF_ARTEN[b.art]){if(KPF())KPF().befehl(z,b.art,b.wert)}      // MV13a
  else if(TKS_ARTEN[b.art]){if(z.gla&&TKS())TKS().befehl(z,b.art,b.wert)}      // TK8
  else if(RST_ARTEN[b.art]){if(z.gla&&RSK('befehl'))RST().befehl(z,b.art,b.wert)}      // HR3
  else if(TKT_ARTEN[b.art]){if(z.gla&&TKT())TKT().befehl(z,b.art,b.wert)}      // TK10
  else if(HRT_ARTEN[b.art]){if(z.gla&&HRT())HRT().befehl(z,b.art,b.wert)}      // HR2: Hunderennen
  else if(ATR_ARTEN[b.art]){if(ATR())ATR().befehl(z,b.art,b.wert)}      // TR1
  else if(MAE_ARTEN[b.art]){if(z.gla&&MAE())MAE().befehl(z,b.art,b.wert)}      // MA6
  else if(BST_ARTEN[b.art]){if(BST())BST().befehl(z,b.art,b.wert)}      // BS5
  else if(HFO_ARTEN[b.art]){if(HFO())HFO().befehl(z,b.art,b.wert)}      // AP12
  else if(MAL_ARTEN[b.art]){if(MAL())MAL().befehl(z,b.art,b.wert)}      // ML1
  else if(DIE_ARTEN[b.art]){if(DIE())DIE().befehl(z,b.art,b.wert)}      // TD1
  else if(OST_ARTEN[b.art]){if(OST())OST().befehl(z,b.art,b.wert)}      // MV7a
  else if(TBF_ARTEN[b.art]){if(TOB())TOB().freiwilligerBefehl(z,b.wert)}      // TH6
  else if(KG_ARTEN[b.art])KGB().befehl(z,b.art,b.wert);      // N12k1c
  else if(FW_ARTEN[b.art])FWB().befehl(z,b.wert);      // B19
  else if(KB_ARTEN[b.art]){if(!z.bau&&BAU())z.bau=BAU().neu();KB().befehl(z,b.art,b.wert,b.nr)}      // N12e1
  else if(GES_ARTEN[b.art]){if(b.art!=='gestAn'&&!z.bau&&BAU())z.bau=BAU().neu();GES().befehl(z,b.art,b.wert,b.nr)}      // N12ga
  else if(REI_ARTEN[b.art])REI().befehl(z,b.art,b.wert);
  else if(TIE_ARTEN[b.art])TIE().befehl(z,b.art,b.wert);      // T1a
  else if(ZUG_ARTEN[b.art]){if(ZUG())ZUG().befehl(z,b.art,b.wert)}      // T6b
  else if(DWI_ARTEN[b.art]){if(!z.bau&&BAU())z.bau=BAU().neu();DWI().befehl(z,b.art,b.wert,LEU())}      // N10a2: Deal with it
  else if(LH_ARTEN[b.art]){if(LHA())LHA().befehl(z,b.art,b.wert)}      // LH1: Preise des Heimatorts, je Tag einmal
  else if(LAG_ARTEN[b.art])LAG().befehl(z,b.art,b.wert);      // LB3: Lagerhaus (nach dwi in Reihenfolge der Laufnummer)
  else if(FIM_ARTEN[b.art]){if(FIM())FIM().befehl(z,b.art,b.wert)}      // FI7
  else if(FIT_ARTEN[b.art]){if(FIT())FIT().befehl(z,b.art,b.wert)}      // FI12
  else RW().befehl(z,b.art,b.wert);
  if(z.ts&&TUN_NACH[b.art]&&TUN())TUN().nach(z,b.art,b.wert);      // TS6: was der Spieler anfasst, gehört ihm; Ergebnis eines Eingriffs für die Kette
  if(FK)FK.schluss(z,b.art);      // FI1: Rest dieses Befehls ins Kassenbuch
  if(b.art==='glaKauf'&&FIT())FIT().gekauft(z);      // FI12: wer wann gekauft wurde
  if(SK)SK.tag(z);      // SC2: Stufe der Schatzkammer nachziehen (liest nur)
  z.angewandt++}
 return jetzt.length}
function lastSetzen(z,n){var alt=z.e,vor=alt.length/5,e=new Int32Array(n*5);e.set(n<vor?alt.subarray(0,n*5):alt);
 for(var i=vor;i<n;i++){var p=i*5;e[p]=zufallBis(z,0,RAND);e[p+1]=zufallBis(z,0,RAND);e[p+2]=zufallBis(z,0,RAND);e[p+3]=zufallBis(z,0,RAND);e[p+4]=zufall(z,0)|0}
 z.e=e;z.last=n}

// ── Helferaufträge ──
// Fällige Aufträge dieses Ticks (Nummern). Der Weltkern rechnet den Tick erst, wenn alle Ergebnisse da sind.
// G6b: Aufträge haben verschiedene Fristen (Weg 20 Ticks, sonst 4), darum wird die ganze (kurze, begrenzte) Liste angesehen, nicht nur der Anfang.
function faellig(z){var L=[];for(var i=0;i<z.offen.length;i++)if(z.offen[i].faellig<=z.tick)L.push(z.offen[i].nr);return L}
// Rechnung eines Auftrags (läuft im Helfer oder, ohne Helfer, im Weltkern). Nur ganze Zahlen.
function auftragRechnen(a){if(WG_AUFTRAG[a.art])return WG().rechnen(a);if(a.art==='weg'||a.art==='kweg'||a.art==='pweg')return SUCHE().rechnen(a);if(a.art==='reise')return REI().rechnen(a);if(a.art!=='probe')return RW().rechnen(a);var v=(a.ein^0x5bd1e995)>>>0||1;for(var i=0;i<a.runden;i++)v=dreh(v);return v|0}

// ── Ein Tick. holen(nr) liefert das Ergebnis eines fälligen Auftrags. Gibt die neu vergebenen Aufträge zurück. ──
// Einmal im ersten Tick nach dem Laden (dann sind auch die Personen da): verwaiste Zieher und Rinder heimrufen (fuhren.js), alte Bock-Zähler richten (ochsenstall.js). Heile Stände ändern sich nicht
function nachLaden(z){var fort=!!z.per&&z.per.p.some(function(c){return c.auf===14}),t=z.ost&&z.ost.t,joch=false,zahl=false,id;for(id in t){if(t[id].k>0)joch=true;if(t[id].b>t[id].n)zahl=true}
 if((fort||joch)&&FUH())FUH().heimrufen(z,GLA()&&GLA().unterwegs);if(zahl&&OST())OST().zaehlerHeil(z)}
function schritt(z,holen){
 anwenden(z);
 var i,o=z.offen,n=0,F=[];
 for(i=0;i<o.length;i++)if(o[i].faellig<=z.tick)F.push(o[i]);
 if(F.length){F.sort(function(a,b){return a.nr-b.nr});z.offen=o=o.filter(function(q){return q.faellig>z.tick})}
 for(n=0;n<F.length;n++){var q=F[n];if(WG_AUFTRAG[q.art])WS().uebernehmen(z,q,holen(q.nr));else if(q.art==='weg')WEG().uebernehmen(z,q,holen(q.nr));else if(q.art==='kweg'){if(KAR())KAR().uebernehmen(z,q,holen(q.nr))}else if(q.art==='pweg'){if(PERS())PERS().uebernehmen(z,q,holen(q.nr))}else if(q.art==='reise'){if(z.rei)REI().uebernehmen(z,q,holen(q.nr));else holen(q.nr)}else if(q.art)RW().uebernehmen(z,q,holen(q.nr));else z.fern[q.region]=holen(q.nr)|0}     // feste Reihenfolge: Auftragsnummer
 var e=z.e,N=z.last,p,x,y,d,s,r;
 for(i=0;i<N;i++){p=i*5;x=e[p];y=e[p+1];
  d=e[p+2]-x;x+=d>TEMPO_V?TEMPO_V:d<-TEMPO_V?-TEMPO_V:d;d=e[p+3]-y;y+=d>TEMPO_V?TEMPO_V:d<-TEMPO_V?-TEMPO_V:d;
  if(x===e[p+2]&&y===e[p+3]){e[p+2]=zufallBis(z,0,RAND);e[p+3]=zufallBis(z,0,RAND)}
  s=e[p+4];for(r=0;r<DENK;r++){s^=s<<13;s^=s>>>17;s^=s<<5}
  e[p]=x;e[p+1]=y;e[p+4]=s^x^(y<<3)}
 var neuL=[],runden=4000+(N>>1);
 for(i=0;i<JE_TICK;i++){var nr=z.auftragNr++,reg=nr%FERN,a={nr:nr,version:z.version,vorrang:0,art:'probe',region:reg,ein:z.fern[reg]^nr,runden:runden,faellig:z.tick+FRIST};
  o.push({nr:nr,region:reg,faellig:a.faellig,ein:a.ein,runden:runden});neuL.push(a)}
 if(z.rw)RW().ausgeben(z,neuL);
 if(z.wg)WS().ausgeben(z,neuL);
 if(z.bau)BAU().schritt(z);
 if(z.gel&&z.gel.auf.length)GELM().schritt(z);      // N11a3: Erdbaustellen nach dem Bau, vor den Arbeitern
 if(z.war){WAR().schritt(z);if(z.ket)KET().schritt(z);PERS().schritt(z,neuL);if(z.gla)GLA().schritt(z)}      // G7: nach dem Bau (sehen fertige Lager und Baustellen dieses Ticks), vor den Karren
 if(z.gla&&!z.tb&&TOB())TOB().start(z);             // TH0: einmal je Spielstand, übernimmt die alte Liste der Gefallenen
 if(z.gla&&KRH())KRH().schritt(z);                 // KH0: ein Vergleich je Tick, Betten nur bei einer Änderung der Gladiatoren und einmal je Spielstunde
 if(z.gla&&!z.kpf&&KPF())KPF().start(z);            // MV13a: einmal je Spielstand, übernimmt frühere Enthauptungen aus dem Totenbuch
 if(z.kh&&z.kh.u&&z.tick%100===0&&ASS())ASS().schritt(z);      // KH2: nur, solange jemand Fragezeichen hat
 if(z.tb&&z.tb.t.length&&z.tick%100===0&&TOF())TOF().schritt(z);      // TH8: einmal je Spieltag Besucher und Opfergeld
 if(z.tick%20===0&&z.gla&&(z.tro||z.bg||z.gla.ang&&z.gla.ang.beute)&&TRO())TRO().schritt(z);      // BO1: nur, wenn schon ein Berüchtigter fiel oder Beute kam
 if(z.wk&&z.tick%500===0&&SMI())SMI().schritt(z);   // WS2: einmal je Spielstunde, Tagesware einmal je Spieltag
 if(z.wv&&z.tick%500===0&&MRM())MRM().schritt(z);   // MV1: einmal je Spielstunde, wer bricht zum Markt auf, wer ist wieder daheim
 if(z.wv&&z.tick%500===0&&STD())STD().schritt(z);   // WK1: einmal je Spielstunde, fällige Kunden am Waffenstand
 if(z.mr&&z.tick%500===0&&MGR())MGR().schritt(z);   // MV8: einmal je Spielstunde nach dem Stand: Bestellungen, Urteil und Ruf
 if(z.kpf&&z.mr&&z.tick%500===0&&KPF())KPF().schritt(z);   // MV13a: einmal je Spielstunde, wer am Markt ist, schaut auch nach den Köpfen
 if(z.mr&&z.wv&&z.tick%500===0&&SOU())SOU().schritt(z);   // MV6: einmal je Spielstunde, wer am Markt ist, schaut nach dem Kleinkram
 if(z.gla&&z.tick%20===0&&(z.tks||root.AT3EINSATZ)&&TKS())TKS().schritt(z);   // TK8: einmal je Spieltag, nach dem Training
 if(z.gla&&(z.hrt?z.hrt.w||z.tick%20===0:z.tick%12000===40)&&HRT())HRT().schritt(z);   // HR2: Hunderennen; ohne Stand nur ein Blick je Spieltag, ein Lauf braucht zwei Ticks
 if(z.hr&&!z.gla){z.hr=null;z.hrM=null}else if(z.gla&&z.tick%20===0&&(z.hr||z.hrt||root.AT3EINSATZ)&&RSK('schritt'))RST().schritt(z);   // HR3: einmal je Spieltag, nach Training und Tierstall; neue Welt = Rennstall weg
 if(z.gla&&z.tkt&&(z.tkt.w||z.tick%20===0)&&TKT())TKT().schritt(z);   // TK10: Tierturnier; wartet ein Kampf auf sein Ergebnis, gleich im nächsten Tick
 if(z.gla&&z.tick%20===0&&(z.tr||z.gla.fa||z.gla.ar)&&ATR())ATR().schritt(z);   // TR1: Ankunft beim Turnier, einmal je Spieltag das Schild
 if(z.gla&&z.tick%20===0&&(z.bs||z.gla.fa&&z.gla.fa.zug.length||z.tick%500===0)&&BST())BST().schritt(z);   // BS5: Ankunft beim Bogenturnier, einmal je Spieltag das Schild
 if(z.gla&&z.tick%500===0&&(z.hf||z.gla.fa||z.gla.ar)&&HFO())HFO().schritt(z);   // AP12: einmal je Spielstunde
 if(z.ml&&z.tick%500===0&&MAL())MAL().schritt(z);   // ML1: einmal je Spielstunde nach allen anderen Ständen: Bilder, Kunden, Üben
 if(z.td&&z.tick%10===0&&DIE())DIE().schritt(z);   // TD1: fällige Griffe und Finderlohn, zur vollen Stunde die Opferwahl, nach allen Ständen und dem Maler
 if(z.gla&&z.kar&&ZUG())ZUG().schritt(z);          // T6b: Automatik der Zugtiere vor den Karren
 if(z.bau&&KAR())KAR().schritt(z,neuL);              // G6c: Karren nach dem Bau (sehen die Änderungen dieses Ticks)
 if(z.tp&&TP())TP().schritt(z);
 if(z.kb)KB().schritt(z);                           // N12e1: Baufolge, einmal je Sekunde
 if(z.kb&&PBT())PBT().schritt(z);                  // SB1a: Parkbetrieb, einmal je Sekunde
 if(z.prk)PRK().schritt(z);                         // N18a: Pacht und Lohn des aktiven Parks, einmal je Spieltag
 if(z.thd)THD().schritt(z);                         // T6c: Lieferungen alle 20 Ticks, Verwalter einmal je Spieltag
 if(z.ges)GES().schritt(z);                         // N12ga: wartender Umzug, einmal je Sekunde
 if(z.tie)TIE().schritt(z);                         // T1a: fällige Ereignisse (Nachwachsen, Heilen), sonst ein Blick auf den Haufen                     // N12a: ein Kartenstück je Tick auf Zuwachsen prüfen
 if(z.weg)WEG().ausgeben(z,neuL);                    // G6b: nach dem Bau, damit das Paket alle Änderungen dieses Ticks sieht
 if(z.geladen){z.geladen=0;if(z.gla)nachLaden(z)}      // Funde am Markt: einmal nach dem Laden
 if(z.fu&&FUH())FUH().schritt(z);                   // MV2: alle 20 Ticks ein Blick auf die fünf Karren, vor den Reisen
 if(z.gla&&z.tick%12000===0&&(z.ost||hatRinder(z))&&OST())OST().tag(z);      // MV7a: Rinder füttern und ausruhen, einmal je Spieltag
 if(z.gla&&z.tick%500===0&&BQU())BQU().schritt(z);      // BO0: einmal je Spielstunde, nach allen Zügen und Heimkehrern
 if(z.zi&&z.tick%100===0&&ZIE())ZIE().schritt(z);      // S6: nach allen Ständen, was heute von selbst fertig wurde
 if(z.rei){REI().vorab(z);REI().schritt(z,neuL)}      // N13a: Ereignisse dieses Ticks, dann Routenaufträge
 if(z.gla&&z.tick%100===0&&BRD())BRD().schritt(z);      // BD1: ganz zum Schluss, was es Neues für den Barden gibt
 if(z.gla&&z.ma&&z.tick%100===0&&MAE())MAE().schritt(z);      // MA6: nach Turnier, Heimkehr und Training, was Quintus für seine Pläne zu tun hat
 if(z.gla&&z.tick%100===0&&KOM())KOM().schritt(z);      // KO2: nach allen anderen, die Arbeit einmal je Spieltag
 if(z.pm&&z.tick%20===0&&PMB())PMB().schritt(z);      // PM2: neue Aufträge gehen auf den Weg
 if(z.gla&&z.tick%100===0&&SCO())SCO().tag(z);      // TS2: Gruppen und Trend, die Arbeit einmal je Spieltag
 if(z.ts&&z.gla&&z.tick%100===0&&TUN())TUN().schritt(z);      // TS6: Wartende einmal je Spieltag, Kette
 if(z.fi&&z.fi.m&&z.tick%500===0&&FIM())FIM().schritt(z);      // FI7: laufende Einfälle, einmal je Spielstunde, vor dem Schluss des Kassenbuchs
 if(z.fi&&z.fi.t&&z.tick%500===0&&FIT())FIT().schritt(z);      // FI12: befolgte Räte messen, einmal je Spielstunde
 var FK=FIB();if(FK)FK.schluss(z,'tick');      // FI1: Rest dieses Ticks, Tagesabschluss, Stichzeit
 z.tick++;var SK=SCH();if(SK)SK.tag(z);      // SC2: nach Kassenbuch und Uhr (liest nur); kehrt sofort um, solange sich weder Kasse noch Viertelstunde ändern
 return neuL}

// ── Fingerabdruck: Prüfsumme über den ganzen Zustand ──
function abdruck(z){var h=0x811c9dc5,i;function f(v){h=Math.imul(h^(v&255),0x01000193);h=Math.imul(h^((v>>>8)&255),0x01000193);h=Math.imul(h^((v>>>16)&255),0x01000193);h=Math.imul(h^(v>>>24),0x01000193)}
 f(z.seed);f(z.tick);f(z.tempo);f(z.last);f(z.auftragNr);
 for(i=0;i<z.zufall.length;i++)f(z.zufall[i]);for(i=0;i<z.fern.length;i++)f(z.fern[i]);
 var e=z.e,n=z.last*5;for(i=0;i<n;i++)f(e[i]);
 if(z.rw)RW().abdruck(z.rw,f);
 if(z.wg)WS().abdruck(z.wg,f);
 if(z.bau)BAU().abdruck(z.bau,f);
 if(z.gel)GELM().abdruck(z.gel,f);
 if(z.bru)BRU().abdruck(z.bru,f);
 if(z.weg)WEG().abdruck(z.weg,f);
 if(z.kar)KAR().abdruck(z.kar,f);
 if(z.war)WAR().abdruck(z.war,f);
 if(z.per)PERS().abdruck(z.per,f);
 if(z.ket)KET().abdruck(z.ket,f);
 if(z.gla)GLA().abdruck(z.gla,f);
 if(z.gla&&ZUG())ZUG().abdruck(z,f);      // T6b: nur mit Joch-Feldern
 if(z.rei)REI().abdruck(z.rei,f);
 if(z.tp)TP().abdruck(z.tp,f);
 if(z.ek)EKF().abdruck(z.ek,f);      // N12b1
 if(z.apo&&APO())APO().abdruck(z.apo,f);      // N15e3a
 if(z.tie)TIE().abdruck(z.tie,f);
 if(z.ges)GES().abdruck(z.ges,f);      // N12ga
 if(z.kb)KB().abdruck(z.kb,f);      // N12e1
 if(z.pbt&&PBT())PBT().abdruck(z.pbt,f);      // SB1a
 if(z.lup)LUPP().abdruck(z.lup,f);      // N10e2b
 if(z.heb)HEB().abdruck(z.heb,f);      // N16a
 if(z.prk)PRK().abdruck(z,f);      // N18a
 if(z.einf)EIN().abdruck(z.einf,f);      // N17b
 if(z.wk&&WAF())WAF().abdruck(z.wk,f);      // WS0
 if(z.smi&&SMI())SMI().abdruck(z.smi,f);      // WS2
 if(z.wv&&STD())STD().abdruck(z.wv,f);      // WK1
 if(z.mr&&MRM())MRM().abdruck(z.mr,f);      // MV1
 if(z.fu&&FUH())FUH().abdruck(z.fu,f);      // MV2
 if(z.bg&&KER())KER().abdruck(z.bg,f);      // BG2
 if(z.bq&&BQU())BQU().abdruck(z.bq,f);      // BO0
 if(z.zi&&ZIE())ZIE().abdruck(z.zi,f);      // S6
 if(z.ko&&KOM())KOM().abdruck(z.ko,f);      // KO2
 if(z.pm&&PMB())PMB().abdruck(z.pm,f);      // PM2
 if(z.ts&&SCO())SCO().abdruck(z.ts,f);      // TS2
 if(z.ts&&TUN())TUN().abdruck(z.ts,f);      // TS6
 if(z.tro&&TRO())TRO().abdruck(z.tro,f);      // BO1
 if(z.tb&&TOB())TOB().abdruck(z.tb,f);      // TH0
 if(z.kh&&KRH())KRH().abdruck(z.kh,f);      // KH0
 if(z.kh&&ASS())ASS().abdruck(z.kh,f);      // KH2
 if(z.kpf&&KPF())KPF().abdruck(z.kpf,f);      // MV13a
 if(z.tks&&TKS())TKS().abdruck(z.tks,f);      // TK8
 if(z.hrt&&HRT())HRT().abdruck(z.hrt,f);      // HR2
 if(z.hr&&RSK('abdruck'))RST().abdruck(z.hr,f);      // HR3
 if(z.tkt&&TKT())TKT().abdruck(z.tkt,f);      // TK10
 if(z.tr&&ATR())ATR().abdruck(z.tr,f);      // TR1
 if(z.ma&&MAE())MAE().abdruck(z.ma,f);      // MA6: nur mit Plänen
 if(z.bs&&BST())BST().abdruck(z.bs,f);      // BS5
 if(z.hf&&HFO())HFO().abdruck(z.hf,f);      // AP12
 if(z.ml&&MAL())MAL().abdruck(z,f);      // ML1
 if(z.td&&DIE())DIE().abdruck(z,f);      // TD1
 if(z.mg&&MGR())MGR().abdruck(z.mg,f);      // MV8
 if(z.fan&&SOU())SOU().abdruck(z.fan,f);      // MV6
 if(z.ost&&OST())OST().abdruck(z.ost,f);      // MV7a
 if(z.thd)THD().abdruck(z.thd,f);      // T6c
 if(z.bd&&BRD())BRD().abdruck(z.bd,f);      // BD1
 return('0000000'+(h>>>0).toString(16)).slice(-8)}

// ── Spielstand (G3): Zustand an einer Tickgrenze als einfache Zahlenlisten (JSON-tauglich) und zurück ──
// Gesichert wird alles, was der Fingerabdruck sieht, dazu wartende Befehle und offene Probeaufträge (die werden nach dem Laden neu vergeben,
// gleiche Nummer, gleicher Eingang, gleicher Fälligkeits-Tick: darum ist der Fingerabdruck nach dem Laden exakt gleich).
// Riesenwelt-Probe (rw) gehört nicht zum Spiel. Weltgenerator (wg, seit G4a im Spiel): gesichert werden Seed, Dichte, Blick und die Zählwerte (weltstrom.js stand),
// Erde und Kartenstücke entstehen beim Laden neu aus dem Seed. stand.ganz=false meldet, dass etwas davon nicht exakt gesichert ist.
var STAND=1;
function stand(z){var off=[],ganz=!z.rw,i;
 for(i=0;i<z.offen.length;i++){var o=z.offen[i];if(o.art){if(!((o.art==='gelaende'&&z.wg)||(o.art==='weg'&&z.weg)||(o.art==='kweg'&&z.kar)||(o.art==='pweg'&&z.per)||(o.art==='reise'&&z.rei)))ganz=false;continue}off.push([o.nr,o.region,o.faellig,o.ein|0,o.runden|0])}
 if(z.wg&&!WS().exakt(z.wg))ganz=false;
 return{hr:z.hr?RSK('stand')?RST().stand(z.hr):z.hr:undefined/* HR3 */,ma:z.ma?MAE()?MAE().stand(z.ma):z.ma:undefined,/* MA6 */ts:z.ts?SCO()?SCO().stand(z.ts):z.ts:undefined,ko:z.ko?KOM()?KOM().stand(z.ko):z.ko:undefined,pm:z.pm?PMB()?PMB().stand(z.pm):z.pm:undefined/* PM2 */,fi:z.fi?FIB(1)?FIB(1).stand(z.fi):z.fi:undefined,sc:z.sc?SCH()?SCH().stand(z.sc):z.sc:undefined,zi:z.zi?ZIE()?ZIE().stand(z.zi):z.zi:undefined,tro:z.tro?TRO()?TRO().stand(z.tro):z.tro:undefined,bq:z.bq?BQU()?BQU().stand(z.bq):z.bq:undefined,bg:z.bg?KER()?KER().stand(z.bg):z.bg:undefined,hf:z.hf?HFO()?HFO().stand(z.hf):z.hf:undefined,tr:z.tr?ATR()?ATR().stand(z.tr):z.tr:undefined,tks:z.tks?TKS()?TKS().stand(z.tks):z.tks:undefined,tkt:z.tkt?TKT()?TKT().standVon(z.tkt):z.tkt:undefined,hrt:z.hrt?HRT()?HRT().standVon(z.hrt):z.hrt:undefined,bs:z.bs?BST()?BST().stand(z.bs):z.bs:undefined,bd:z.bd?BRD()?BRD().stand(z.bd):z.bd:undefined,kh:z.kh?KRH()?KRH().stand(z.kh):z.kh:undefined,ml:z.ml?MAL()?MAL().stand(z.ml):z.ml:undefined,td:z.td?DIE()?DIE().stand(z.td):z.td:undefined,fan:z.fan?SOU()?SOU().stand(z.fan):z.fan:undefined,ost:z.ost?OST()?OST().stand(z.ost):z.ost:undefined,mg:z.mg?MGR()?MGR().stand(z.mg):z.mg:undefined,kpf:z.kpf?KPF()?KPF().stand(z.kpf):z.kpf:undefined,fu:z.fu?FUH()?FUH().stand(z.fu):z.fu:undefined,mr:z.mr&&MRM()?MRM().stand(z.mr):undefined,trb:z.trb&&TBR()?TBR().stand(z.trb):undefined,lag:z.lag&&LAG()?LAG().stand(z.lag):undefined,lh:z.lh?LHA()?LHA().stand(z.lh):z.lh:undefined,pb:z.pb&&PBR()?PBR().stand(z.pb):undefined,pbt:z.pbt&&PBT()?PBT().stand(z.pbt):undefined,format:STAND,ganz:ganz,seed:z.seed>>>0,tick:z.tick,tempo:z.tempo,last:z.last,auftragNr:z.auftragNr,angewandt:z.angewandt,
  zufall:Array.from(z.zufall),fern:Array.from(z.fern),e:Array.from(z.e),offen:off,
  warte:z.warte.map(function(b){return[b.nr,b.tick,b.art,b.wert]}),
  welt:z.wg?WS().stand(z.wg,z):null,bau:z.bau?BAU().stand(z.bau):null,weg:z.weg?WEG().stand(z.weg,z):null,kar:z.kar?KAR().stand(z.kar,z):null,war:z.war?WAR().stand(z.war):null,per:z.per?PERS().stand(z.per,z):null,ket:z.ket?KET().stand(z.ket):null,gla:z.gla?GLA().stand(z.gla):null,leu:z.leu?LEU().stand(z.leu):null,gel:z.gel?GELM().stand(z.gel):null,bru:z.bru?BRU().stand(z.bru):null,rei:z.rei?REI().stand(z.rei,z):null,tp:z.tp&&TP()?TP().stand(z.tp):null,ek:z.ek&&EKF()?EKF().stand(z.ek):null,apo:z.apo&&APO()?APO().stand(z.apo):undefined,tie:z.tie?TIE().stand(z.tie):null,dwi:z.dwi?DWI().stand(z.dwi,z):null,ges:z.ges?GES().stand(z.ges):null,kb:z.kb?KB().stand(z.kb):null,lup:z.lup?LUPP().stand(z.lup):undefined,heb:z.heb?HEB().stand(z.heb):undefined,prk:z.prk?PRK().stand(z):undefined,einf:z.einf?EIN().stand(z.einf):undefined,thd:z.thd&&THD()?THD().stand(z.thd):undefined,wk:z.wk&&WAF()?WAF().stand(z.wk):undefined,smi:z.smi&&SMI()?SMI().stand(z.smi):undefined,wv:z.wv&&STD()?STD().stand(z.wv):undefined,tb:z.tb?TOB()?TOB().stand(z.tb):z.tb:undefined}}
// Prüft streng (fremde oder kaputte Stände werden abgelehnt, nicht halb geladen). Gibt {z, auftraege} oder {fehler} zurück.
function ausStand(d,version){
 function ganzZ(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
 function liste(L,n,pruef){if(!Array.isArray(L)||(n>=0&&L.length!==n))return false;for(var i=0;i<L.length;i++)if(!pruef(L[i]))return false;return true}
 var I32=function(v){return ganzZ(v,-2147483648,2147483647)},U32=function(v){return ganzZ(v,0,4294967295)},MAXT=2147483647;
 if(!d||d.format!==STAND)return{fehler:'unbekanntes Format'};
 if(!U32(d.seed)||!ganzZ(d.tick,0,MAXT)||!ARTEN.tempo(d.tempo)||!ARTEN.last(d.last)||!ganzZ(d.auftragNr,0,MAXT)||!ganzZ(d.angewandt,0,MAXT))return{fehler:'Kopfwerte'};
 if(!liste(d.zufall,STROEME.length,function(v){return U32(v)&&v>0})||!liste(d.fern,FERN,I32)||!liste(d.e,d.last*5,I32))return{fehler:'Zahlenfelder'};
 if(!liste(d.offen,-1,function(o){return Array.isArray(o)&&o.length===5&&ganzZ(o[0],0,d.auftragNr-1)&&ganzZ(o[1],0,FERN-1)&&ganzZ(o[2],0,MAXT)&&I32(o[3])&&ganzZ(o[4],0,MAXT)})||d.offen.length>MAX_SCHLANGE)return{fehler:'offene Aufträge'};
 if(!liste(d.warte,-1,function(b){return Array.isArray(b)&&b.length===4&&!befehlFehler(b[0],b[1],b[2],b[3])})||d.warte.length>MAX_WARTE)return{fehler:'wartende Befehle'};
 var z=neu(d.seed,version);
 z.tick=d.tick;z.tempo=d.tempo;z.last=d.last;z.auftragNr=d.auftragNr;z.angewandt=d.angewandt;
 z.zufall=Uint32Array.from(d.zufall);z.fern=Int32Array.from(d.fern);z.e=Int32Array.from(d.e);
 z.warte=d.warte.map(function(b){return{nr:b[0],tick:b[1],art:b[2],wert:b[3]}});
 if(d.bau){z.bau=BAU()&&BAU().ausStand(d.bau);if(!z.bau)return{fehler:'Bau'}}
 if(d.gel){z.gel=GELM()&&GELM().ausStand(d.gel);if(!z.gel)return{fehler:'Gelände'}}   // N11a1: vor der Welt, weltstrom.js wendet es auf die Stücke an
 if(d.bru){z.bru=BRU()&&BRU().ausStand(d.bru);if(!z.bru)return{fehler:'Brücken'}}   // N11b2
 if(d.war){z.war=WAR()&&WAR().ausStand(d.war);if(!z.war)return{fehler:'Waren'}}
 if(d.ket){z.ket=d.war&&KET()?KET().ausStand(d.ket):null;if(!z.ket)return{fehler:'Ketten'}}
 if(d.gla){z.gla=d.war&&GLA()?GLA().ausStand(d.gla):null;if(!z.gla)return{fehler:'Gladiatoren'}}
 if(d.leu){z.leu=LEU()?LEU().ausStand(d.leu):null;if(!z.leu)return{fehler:'Leute'}}      // N9a: nur Personen mit Kontakt      // G9c1      // G7: Personen (per) kommen nach der Welt (personen.js ausStand)
 if(d.pbt&&PBT())z.pbt=PBT().ausStand(d.pbt);      // SB1a: kaputter Betrieb wird verworfen (beginnt neu)
 if(d.pb&&PBR())z.pb=PBR().ausStand(d.pb);      // N12g2: kaputter Bericht wird verworfen, das Spiel lädt trotzdem
 if(d.ek){z.ek=d.war&&EKF()?EKF().ausStand(d.ek):null;if(!z.ek)return{fehler:'Einkauf'}}      // N12b1
 if(d.apo&&APO())z.apo=d.war?APO().ausStand(d.apo):null;      // N15e3a: kaputte Apotheke wird verworfen (Rezepturen weg, Spiel lädt)
 if(d.tp){z.tp=d.bau&&TP()?TP().ausStand(d.tp):null;if(!z.tp)return{fehler:'Trampelpfade'}}      // N12a
 if(d.tie){z.tie=TIE()?TIE().ausStand(d.tie):null;if(!z.tie)return{fehler:'Tiere'}}      // T1a
 if(d.ges){z.ges=GES()?GES().ausStand(d.ges):null;if(!z.ges)return{fehler:'Gestaltung'}}      // N12ga
 if(d.kb){z.kb=d.bau&&KB()?KB().ausStand(d.kb):null;if(!z.kb)return{fehler:'Komplettbau'}}      // N12e1
 if(d.heb){z.heb=HEB()?HEB().ausStand(d.heb):null;if(!z.heb)return{fehler:'Hebel'}}      // N16a
 if(d.einf){z.einf=EIN()?EIN().ausStand(d.einf):null;if(!z.einf)return{fehler:'Einfluss'}}      // N17b
 if(d.thd){z.thd=THD()?THD().ausStand(d.thd):null;if(!z.thd)return{fehler:'Tierhandel'}}      // T6c
 if(d.wk&&d.gla&&WAF())z.wk=WAF().ausStand(d.wk);      // WS0: kaputte Waffenkammer beginnt neu (Getragenes bleibt)
 if(d.smi&&d.gla&&SMI())z.smi=SMI().ausStand(d.smi);      // WS2: unlesbarer Schmied beginnt neu
 if(d.wv&&d.gla&&STD())z.wv=STD().ausStand(d.wv);      // WK1: Ware am Stand (unlesbar: beginnt leer)
 if(d.mr&&d.gla&&MRM())z.mr=MRM().ausStand(d.mr);      // MV1: vor den Reisen (reisen.js braucht die Meile bis zum Tor); unlesbar: beginnt leer, wer unterwegs ist, kehrt heim
 if(d.fu&&d.gla)z.fu=FUH()?FUH().ausStand(d.fu):null;      // MV2: vor den Reisen wie MV1
 if(d.mg&&d.mr)z.mg=MGR()?MGR().ausStand(d.mg):null;      // MV8: unlesbar: beginnt leer
 if(d.kh&&d.gla)z.kh=KRH()?KRH().ausStand(d.kh):d.kh;      // KH0: ohne kh werden die Betten beim ersten Tick vergeben
 if(z.kh&&ASS())z.kh=ASS().ausStand(z.kh);      // KH2: kaputte Fragezeichen fallen allein weg (dann gilt er als geprüft)
 if(d.fan)z.fan=SOU()?SOU().ausStand(d.fan):d.fan;      // MV6: unlesbar: beginnt leer
 if(d.gla)z.bg=KER()?KER().ausStand(d.bg,z,d):d.bg||null;      // BG2: früher Besiegte ziehen mit ein; Unlesbares fällt einzeln weg
 if(d.bq&&d.gla)z.bq=BQU()?BQU().ausStand(d.bq,z):d.bq;      // BO0: nach dem Kerkerbuch; Unlesbares beginnt nur diesen Boss neu, ließ sich die Datei nicht laden, bleibt alles unberührt
 if(d.zi&&d.gla)z.zi=ZIE()?ZIE().ausStand(d.zi):d.zi;      // S6: unlesbar: beginnt still neu (die Oberfläche schickt zielStart)
 if(d.tro&&d.gla)z.tro=TRO()?TRO().ausStand(d.tro):d.tro;      // BO1: Kaputtes fällt einzeln weg
 if(d.tks&&d.gla)z.tks=TKS()?TKS().ausStand(d.tks):d.tks;      // TK8: unlesbar beginnt neu, die Tiere sind dann frei
 if(d.hrt&&d.gla)z.hrt=HRT()?HRT().ausStand(d.hrt):d.hrt;      // HR2: unlesbar beginnt neu, wer unterwegs war, ist daheim
 if(d.hr&&d.gla)z.hr=RSK('ausStand')?RST().ausStand(d.hr):d.hr;      // HR3: unlesbar beginnt still neu, die Hunde sind dann frei
 if(d.tkt&&d.gla)z.tkt=TKT()?TKT().ausStand(d.tkt):d.tkt;      // TK10: unlesbar beginnt neu, wer unterwegs war, ist daheim
 if(d.tr&&d.gla)z.tr=ATR()?ATR().ausStand(d.tr):d.tr;      // TR1: unlesbar beginnt leer
 if(d.ma&&d.gla)z.ma=MAE()?MAE().ausStand(d.ma):null;      // MA6: unlesbar beginnt still neu
 if(d.bs&&d.gla)z.bs=BST()?BST().ausStand(d.bs):d.bs;      // BS5: unlesbar beginnt leer, wer unterwegs ist, kommt heim
 if(d.hf&&d.gla)z.hf=HFO()?HFO().ausStand(d.hf):d.hf;      // AP12: unlesbar beginnt leer
 if(d.ml&&d.gla)z.ml=MAL()?MAL().ausStand(d.ml):d.ml;      // ML1: unlesbar: leere Staffeleien; ließ sich die Datei nicht laden, bleibt alles unberührt
 if(d.td&&d.gla)z.td=DIE()?DIE().ausStand(d.td):d.td;      // TD1: unlesbar: leere Plätze; ließ sich die Datei nicht laden, bleibt alles unberührt
 if(d.ost&&d.gla)z.ost=OST()?OST().ausStand(d.ost):d.ost;      // MV7a: unlesbar beginnt neu (alle Rinder im Beastrium)
 if(d.tb&&d.gla&&d.tb.f)TOF();if(d.tb&&d.gla)z.tb=TOB()?TOB().ausStand(d.tb):d.tb;      // TH0: unlesbares Buch entsteht neu aus der alten Liste; ließ sich die Datei nicht laden, bleibt es unberührt
 if(d.gla)z.kpf=KPF()?KPF().ausStand(d.kpf,z):d.kpf||null;      // MV13a: nach dem Totenbuch, aus dem alte Stände ihre Köpfe bekommen
 if(d.bd&&d.gla)z.bd=BRD()?BRD().ausStand(d.bd):d.bd;      // BD1: unlesbar beginnt neu
 if(d.prk){z.prk=d.bau&&PRK()?PRK().ausStand(d.prk):null;if(!z.prk)return{fehler:'Parks'}}      // N18a
 if(d.lup){z.lup=d.bau&&LUPP()?LUPP().ausStand(d.lup):null;if(!z.lup)return{fehler:'Lupanar'}}      // N10e2b
 if(d.dwi){z.dwi=DWI()?DWI().ausStand(d.dwi):null;if(!z.dwi)return{fehler:'Deal with it'}}      // N10a2
 if(d.lh)z.lh=LHA()?LHA().ausStand(d.lh):d.lh;      // LH1: kaputte Zeilen fallen einzeln weg; ließ sich die Datei nicht laden, bleibt der Abschnitt unberührt
 if(d.lag){z.lag=LAG()?LAG().ausStand(d.lag):null}      // LB3: kaputtes Lager fällt allein weg, der Stand lädt trotzdem
 if(d.trb){z.trb=TBR()?TBR().ausStand(d.trb):null}      // LB2: kaputte Berichte fallen allein weg
 if(z.wk&&WAF().nachLaden)WAF().nachLaden(z);      // NG10
 if(d.ts&&d.gla)z.ts=SCO()?SCO().ausStand(d.ts,z):d.ts;      // TS2: unlesbar beginnt still neu; mit ?ts=0 bleibt alles unberührt
 if(z.ts&&TUN())TUN().ausStand(z.ts,z);      // TS6: eigene Felder prüfen; abgeschaltet gelten Fabians Trainingsbefehle und Lieblinge nicht mehr
 if(d.ko&&d.gla)z.ko=KOM()?KOM().ausStand(d.ko,z):d.ko;      // KO2: unlesbar beginnt still neu; mit ?ko=0 bleibt alles unberührt
 if(d.pm&&d.gla)z.pm=PMB()?PMB().ausStand(d.pm):d.pm;      // PM2: kaputtes Buch beginnt leer; mit ?pm=0 bleibt alles unberührt
 if(d.fi)z.fi=FIB(1)?FIB(1).ausStand(d.fi,z):d.fi;      // FI1: kaputtes Kassenbuch beginnt still neu; mit ?fi=0 kommt nur die Rücklage zurück in die Kasse
 if(d.sc)z.sc=SCH()?SCH().ausStand(d.sc,z):d.sc;      // SC2: kaputtes Feld beginnt still neu; mit ?sc=0 bleibt es unberührt
 if(z.fi&&z.fi.m&&FIM())FIM().geladen(z);      // FI7: kaputte Einfälle beginnen still neu; ohne ?fi=0 weitergespielt: sie haben geruht
 if(z.fi&&z.fi.t&&FIT())FIT().geladen(z);      // FI12: kaputte Räte beginnen still neu
 z.geladen=1;
 var auftraege=[];z.offen=d.offen.map(function(o){
  auftraege.push({nr:o[0],version:z.version,vorrang:0,art:'probe',region:o[1],ein:o[3],runden:o[4],faellig:o[2]});
  return{nr:o[0],region:o[1],faellig:o[2],ein:o[3],runden:o[4]}});
 return{z:z,auftraege:auftraege,welt:d.welt||null,weg:d.weg||null,kar:d.kar||null,per:d.per||null,rei:d.rei||null}}      // N13a: Reisen nach der Welt (reisen.js ausStand)

// ── Verteiler: wartende Aufträge (nach Vorrang, dann Nummer), Ergebnisse je Nummer, Veraltetes wird verworfen. Begrenzt. ──
function verteiler(max){max=max||MAX_SCHLANGE;var schlange=[],fertig={},version=1,nFertig=0;
 return{
  auf:function(a){if(a.version!==version)return false;if(schlange.length>=max)return false;
   var i=schlange.length;while(i>0&&(schlange[i-1].vorrang<a.vorrang||(schlange[i-1].vorrang===a.vorrang&&schlange[i-1].nr>a.nr)))i--;schlange.splice(i,0,a);return true},
  naechster:function(f){if(!f)return schlange.length?schlange.shift():null;for(var i=0;i<schlange.length;i++)if(f(schlange[i]))return schlange.splice(i,1)[0];return null},   // N7a4a2: f = nur bereite Aufträge
  ergebnis:function(nr,v,wert){if(v!==version||fertig[nr]!==undefined)return false;fertig[nr]=wert;nFertig++;return true},
  hat:function(nr){return fertig[nr]!==undefined},
  nimm:function(nr){var w=fertig[nr];delete fertig[nr];nFertig--;return w},
  wartet:function(nr){for(var i=0;i<schlange.length;i++)if(schlange[i].nr===nr)return schlange.splice(i,1)[0];return null},
  verwerfen:function(neueVersion){version=neueVersion;schlange=[];fertig={};nFertig=0},
  version:function(){return version},laenge:function(){return schlange.length},fertige:function(){return nFertig},max:max}}

var K={THD_ARTEN:THD_ARTEN,PRK_ARTEN:PRK_ARTEN,HEB_ARTEN:HEB_ARTEN,KG_ARTEN:KG_ARTEN,FW_ARTEN:FW_ARTEN,LUP_ARTEN:LUP_ARTEN,KB_ARTEN:KB_ARTEN,GES_ARTEN:GES_ARTEN,DWI_ARTEN:DWI_ARTEN,BRU_ARTEN:BRU_ARTEN,TIE_ARTEN:TIE_ARTEN,REI_ARTEN:REI_ARTEN,WAR_ARTEN:WAR_ARTEN,BAU_ARTEN:BAU_ARTEN,GEL_ARTEN:GEL_ARTEN,WEG_ARTEN:WEG_ARTEN,RW_ARTEN:RW_ARTEN,WS_ARTEN:WS_ARTEN,WG_AUFTRAG:WG_AUFTRAG,TICKS:TICKS,STROEME:STROEME,MAX_LAST:MAX_LAST,MAX_WARTE:MAX_WARTE,FELD:FELD,RAND:RAND,FERN:FERN,JE_TICK:JE_TICK,FRIST:FRIST,MAX_SCHLANGE:MAX_SCHLANGE,
 neu:neu,zufall:zufall,zufallBis:zufallBis,befehl:befehl,anwenden:anwenden,faellig:faellig,auftragRechnen:auftragRechnen,schritt:schritt,abdruck:abdruck,
 verteiler:verteiler,stand:stand,ausStand:ausStand,STAND:STAND};
K.einfaelle=function(z,o){var M=FIM();return M&&z?M.daten(z,o):null};      // FI7: Frage kern.kassenbuch({was:'einfaelle'})
K.tipps=function(z){var M=FIT();return M&&z?M.daten(z):null};      // FI12: Frage kern.kassenbuch({was:'tipps'})
if(typeof module!=='undefined'&&module.exports)module.exports=K;else root.AT3KERN=K;
})(typeof self!=='undefined'?self:this);
