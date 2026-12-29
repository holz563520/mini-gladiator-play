// WAS DIE DATEI TUT: Weltkern von Arena Theory 3.0 (Schritt G2). Ein eigener Hintergrundkern, dem der Spielzustand allein gehört. Taktet sich selbst
// (20 Ticks je Sekunde mal Tempo), nimmt Befehle an, verteilt Aufträge an die Helferkerne und schickt dem Hauptkern je Tick ein kleines Zahlenfeld.
// Kerne: läuft nur als Hintergrundkern (Worker), gestartet von kernstart.js. Lädt nur kern.js (Riesenwelt-Probe, Weltgenerator und Bauen erst bei Bedarf). Der Hauptkern rechnet nichts davon.
// G3: Nachricht stand liefert den Zustand für den Spielstand (kern.js stand), start mit stand setzt ihn exakt wieder ein und vergibt offene Aufträge neu.
// Regeln: kein stilles Vorspulen (bei Überlast läuft die Uhr langsamer und meldet es), Seite im Hintergrund = Welt pausiert,
// Ergebnisse der Helfer werden an festen Ticks übernommen (fehlt eines, wartet die Welt), ohne Helfer rechnet der Weltkern die Aufträge selbst
// in kleinen Scheiben. Zahlenfelder werden übergeben statt kopiert und wiederverwendet. Warteschlangen sind begrenzt.
'use strict';
if(!/[?&]fi1?=0(?![0-9])/.test(self.location.search)){importScripts('kassenbuch.js'+self.location.search);self.AT3KASSENBUCH.an()}   // FI1: Kassenbuch vor allen anderen Dateien (legt Hüllen um alles, was danach geladen wird). Notausschalter ?fi=0
importScripts('kern.js'+self.location.search);
importScripts('tierkatalog.js'+self.location.search);   // T4: Tierkatalog mischt sich in tiere.js, sobald es geladen wird (lädt selbst nichts vorher)
importScripts('wildnis.js'+self.location.search);       // TF0: wo Tiere leben (Zahlen erst bei der ersten Frage); gleich zu Beginn, damit tiere.js und suchtrupp.js immer dasselbe rechnen
var K=self.AT3KERN, KOPF=16, SICHT=256, MAXNACH=3, SCHEIBE=30;
var z=K.neu(1), V=K.verteiler(), helfer=[], puffer=[], sichtbar=true, laeuft=false, modus='halt', timer=null, letzt=0, schuld=0;
var verloren=0, gesamt=0, wartet=false, selbst=0, fremd=0, ueber=false, lauf=null, neuesBild=true;
var ring=new Float32Array(256), ringN=0, p95Us=0, mittelUs=0, letzteUs=0;
for(var i=0;i<3;i++)puffer.push(new Int32Array(KOPF+2*SICHT));
// Riesenwelt-Probe (MK1): Messwerte nur für die Probe im Master-Editor; riesenwelt.js wird erst mit dem ersten Riesenwelt-Befehl geladen.
var rwLetzt=-99, rwUs={nation:0,stueck:0}, rwJobs={nation:0,stueck:0}, warteAb=0, warteMs=0, warteMal=0, setzMs=0, bild=null;
function rwLaden(){if(!self.AT3RW)importScripts('riesenwelt.js'+self.location.search)}
// Weltgenerator (W1a): weltgen.js und weltstrom.js werden erst mit dem ersten Befehl weltseed/blick geladen. Messwerte und Bilddaten nur für die
// Weltansicht im Master-Editor (wsAn): Erdraster einmal als Kopie, jedes neu angekommene Kartenstück als Kopie in einem Umlaufpuffer.
var wsAn=false, wsNurErde=false, wsErdGen=-1, wsLetzt=-99, wsErdUs=[], wsRing=new Float32Array(128), wsN=0, wsMax=0, wsPool=[];
function wsLaden(){if(!self.AT3WS)importScripts('weltgen.js'+self.location.search,'weltstrom.js'+self.location.search)}
function wsNull(){wsErdUs=[];wsN=0;wsMax=0;wsLetzt=-99}
function wsZeit(art,teil,us){if(art==='erde')wsErdUs[teil]=us;else if(art==='gelaende'){wsRing[wsN++&127]=us;if(us>wsMax)wsMax=us}}
function wsSenden(){var w=z.wg;if(!w)return;if(!wsAn){w.frisch.length=0;return}
 if(w.ans&&wsErdGen!==w.gen){wsErdGen=w.gen;var k=new Uint8Array(w.erde);self.postMessage({art:'wsErde',gen:w.gen,seed:w.seed,buf:k},[k.buffer])}
 if(wsNurErde)w.frisch.length=0;
 while(w.frisch.length){var key=w.frisch.shift(),b=w.stuecke.get(key);if(!b)continue;var G=self.AT3WG,c=wsPool.pop()||new Uint8Array(G.ST_BYTES);c.set(b.subarray(0,G.ST_BYTES));
  self.postMessage({art:'wsStueck',gen:w.gen,cx:(key/8192)|0,cy:key%8192,buf:c},[c.buffer])}
 if(z.tick-wsLetzt<5&&z.tick>=wsLetzt)return;wsLetzt=z.tick;
 var n=Math.min(wsN,128),s=Array.prototype.slice.call(wsRing,0,n).sort(function(a,b){return a-b}),t=0;for(var i=0;i<n;i++)t+=s[i];
 self.postMessage({art:'ws',tick:z.tick,gen:w.gen,seed:w.seed,teil:w.teil,teile:self.AT3WG.TEILE,fertig:w.fertig,imSpeicher:w.stuecke.size,bytes:self.AT3WS.bytes(w),kx:w.kx,ky:w.ky,
  erdUs:wsErdUs.slice(),gelP95:n?s[Math.min(n-1,Math.floor(n*.95))]:0,gelMittel:n?t/n:0,gelMax:wsMax,gelJobs:wsN,erdSumme:w.erdSumme,summe:w.summe,helfer:helfer.length,offen:w.bestellt.size,sucht:w.suche})}
// Bauen (G5a): natur.js und bau.js werden erst mit dem ersten Bau-Befehl oder einem Spielstand mit Bau geladen. An den Hauptkern geht nur bei einer Änderung
// eine kleine Nachricht (Bau-Zähler, Gold, Zahl der Baustellen, Ergebnisse der Befehle), nichts je Tick.
// G5b: dazu die geänderten Kartenstücke (je ein Puffer, null = leer), damit die Karte sie zeichnen kann; nach neuer Welt oder Spielstand einmal „leer“.
var bauLetzt=-1, bauGesendet=false, bauVon=null;
var prkAkt=0;      // N18a: nach dem Umschalten des Parks einmal neu melden (Kasse des neuen Parks)
function bauLaden(){if(!self.AT3BAU)importScripts('natur.js'+self.location.search,'bau.js'+self.location.search);if(!self.AT3GELM)importScripts('gelaendemodus.js'+self.location.search);if(!self.AT3TRAMPEL)importScripts('trampel.js'+self.location.search);if(!self.AT3BRU)importScripts('bruecke.js'+self.location.search);karLaden()}   // N12a: Trampelpfade; N11b1: gelaendemodus.js gleich mit (Einebnen beim Bauen, 20 KB, legt nichts an)
// Karren (G6c): begehbar.js, wegsuche.js, wegstrom.js und karren.js mit dem Bau, weil jedes Lager mit Tor von selbst einen Karren bekommt. An den Hauptkern geht,
// solange es Karren gibt, nach jedem Takt eine kleine Zahlenliste (je Karren 6 Zahlen), danach einmal eine leere.
var karGesendet=false;
function karLaden(){if(self.AT3KARREN)return;var q=self.location.search,L=[];if(!self.AT3BEGEH)L.push('begehbar.js'+q);if(!self.AT3WEG)L.push('wegsuche.js'+q);if(!self.AT3WEGSTROM)L.push('wegstrom.js'+q);L.push('karren.js'+q);importScripts.apply(self,L)}
function karSenden(){var g=z.kar;if(!g||!g.k.length){if(karGesendet){karGesendet=false;self.postMessage({art:'karren',tick:z.tick,tempo:z.tempo,buf:new Int32Array(1)})}return}
 var a=self.AT3KARREN.meld(g);karGesendet=true;self.postMessage({art:'karren',tick:z.tick,tempo:z.tempo,buf:a},[a.buffer])}
// Waren und Arbeiter (G7): waren.js und personen.js mit dem Befehl wirtschaft oder einem Spielstand damit. An den Hauptkern gehen die Personen nach jedem Takt
// (je Person 10 Zahlen) und die Waren nur bei einer Änderung (Bestände, Aufträge, Gründe stehender Baustellen).
var warLetzt=-1, warTick=-99, perGesendet=false;
function warLaden(){wsLaden();bauLaden();if(!self.AT3EINKAUF)importScripts('einkauf.js'+self.location.search);if(!self.AT3WAREN)importScripts('waren.js'+self.location.search,'personen.js'+self.location.search,'ketten.js'+self.location.search,'gladiatoren.js'+self.location.search,'ortsnamen.js'+self.location.search,'gebaeuderegeln.js'+self.location.search,'attraktion.js'+self.location.search,'arena-sitze.js'+self.location.search,'arena-sitze-amphitheater.js'+self.location.search,'besucher.js'+self.location.search,'parkbericht.js'+self.location.search,'arena.js'+self.location.search,'kampfanschluss.js'+self.location.search);if(!self.AT3ANGRIFFZUG&&!/[?&](n10b2|n10b)=0/.test(self.location.search))importScripts('angriffzug.js'+self.location.search);if(!self.AT3HATZZUG&&!/[?&](n10c2b|n10c2|hundeHetzen)=0/.test(self.location.search))importScripts('hatzzug.js'+self.location.search);if(!self.AT3HUNDFANG&&!/[?&](n10c2b2c|n10c2b2|n10c2b|n10c2|hundeHetzen)=0/.test(self.location.search))importScripts('hundfang.js'+self.location.search);if(!self.AT3WILDFANG&&!/[?&]t3a=0/.test(self.location.search))importScripts('wildfang.js'+self.location.search,'fpjagd.js'+self.location.search);if(!self.AT3ZUGTIER&&!/[?&](t6b|t3a)=0/.test(self.location.search))importScripts('zugtier.js'+self.location.search);if(!self.AT3BEAST&&!/[?&](t3c|t3a)=0/.test(self.location.search))importScripts('beastmaster.js'+self.location.search)}      // T3c: Beastmaster      // T3a: Wildfang am Zwinger      // N10c2b2c: Hunde fangen      // N10c2b1: Meute läuft hin      // N10b2: Angriff      // G9d2: arena.js, Zurückschreiben aus kampfanschluss.js      // G8: ketten.js gleich mit; G9c1: gladiatoren.js, ortsnamen.js
var tierGesendet=false;
// AR2b: Zuschauer der großen Arena je Takt an den Hauptkern (besucher.js meld, je Zuschauer 9 Zahlen), solange es welche gibt; danach einmal leer. Notausschalter ?ar2b=0
var besGesendet=false, BES_AUS=/[?&]ar2b=0/.test(self.location.search);
// SB1b: Parkgäste (parkgaeste.js) laufen je Takt und hängen sich an die Zuschauer-Meldung (nur im Fenster um den Blick). Notausschalter ?sb1b=0 (auch ?ar2b=0)
var PG_AUS=/[?&]sb1b=0/.test(self.location.search);
function pgAnhaengen(a){if(PG_AUS||BES_AUS||!z||!z.pbt||!z.kb||!self.AT3PARKBETRIEB)return a;if(!self.AT3PARKGAESTE)importScripts('parkgaeste.js'+self.location.search);self.AT3PARKGAESTE.schritt(z);var r=self.AT3PARKGAESTE.meld(z,a||new Int32Array(1));return r&&r[0]?r:a}
// SB23: parkgaeste.js lenkt gehende Gäste nur auf einem Sekundentick (tick % 20) zur Attraktion, an der sie im Parkbetrieb anstehen. Der Takt rechnet mehrere Ticks am Stück
// und rief die Gäste nur danach auf; lief er gleichmäßig schief (z. B. 2 Ticks je Takt auf ungeraden Ticks), traf er diese Sekunde nie, die Gäste bummelten nur (Wüste, Spielbarkeit 3).
// Darum zusätzlich genau auf jedem Sekundentick (ein Aufruf je Spielsekunde, schritt() rechnet einen Tick nie doppelt). Notausschalter ?sb23=0
var SB23_AUS=/[?&]sb23=0/.test(self.location.search);
function pgSekunde(){if(SB23_AUS||z.tick%20||PG_AUS||BES_AUS||!z.pbt||!z.kb||!self.AT3PARKBETRIEB||!self.AT3PARKGAESTE)return;self.AT3PARKGAESTE.schritt(z)}
function besSenden(){var b=!BES_AUS&&z.gla&&z.gla.ar&&z.gla.ar.bes,a=b&&b.v.length&&self.AT3BES?self.AT3BES.meld(z):null;a=pgAnhaengen(a);if(!a&&!besGesendet)return;if(!a)a=new Int32Array(1);besGesendet=a[0]>0;
 self.postMessage({art:'besucher',tick:z.tick,tempo:z.tempo,buf:a},[a.buffer])}
// G9c1: Gladiatoren und Sklavenmarkt (gladiatoren.js meld) nur bei einer Änderung oder einem neuen Spieltag; volle 1.0-Daten nur auf Nachfrage (glaDaten)
// WS2: Schmied (schmied.js), kurze Meldung nur bei einer Änderung; der ganze Laden auf Nachfrage (schmiedDaten)
var smiLetzt='';function smiSenden(){var S=self.AT3SCHMIED,m=z.smi&&S?S.meld(z):null,k=m?m.z+':'+m.tag+':'+m.gemacht:'';if(k===smiLetzt)return;smiLetzt=k;self.postMessage({art:'schmied',meld:m})}
// WK1: Waffenstand (waffenstand.js), kurze Meldung nur bei einer Änderung; Ware, Kunden und Protokoll auf Nachfrage (waffenstandDaten)
var stdLetzt='';function stdSenden(){var S=self.AT3STAND,m=z.wv&&S?S.meld(z):null,k=m?m.z+':'+m.n:'';if(k===stdLetzt)return;stdLetzt=k;self.postMessage({art:'waffenstand',meld:m})}
// MV2: Fuhren (fuhren.js), Meldung nur bei einer Änderung
// LH1: Lager (lagerhaus.js), Meldung {n, sorten, wert} nur bei einer Änderung; nichts, solange das Lager nie gebraucht wurde
var lagG='',lagLetzt='';function lagSenden(){var S=self.AT3LAGER;if(!S||!S.gen||S.lhAus())return;var g=S.gen()+(z.lag?'a':'b');if(g===lagG)return;lagG=g;var m=S.meld(z),k=m.n+':'+m.sorten+':'+m.wert;if(k===lagLetzt)return;lagLetzt=k;self.postMessage({art:'lager',meld:m})}
var fuLetzt='';function fuSenden(){var S=self.AT3FUHREN,m=z.fu&&S?S.meld(z):null,k=m?String(m.z):'';if(k===fuLetzt)return;fuLetzt=k;self.postMessage({art:'fuhren',meld:m})}
// MV13a: Köpfe (koepfe.js), Meldung nur bei einer Änderung
var kpfLetzt='';function kpfSenden(){var S=self.AT3KOEPFE,m=z.kpf&&S?S.meld(z):null,k=m&&(m.v||m.n)?m.v+':'+m.n:'';if(k===kpfLetzt)return;kpfLetzt=k;self.postMessage({art:'koepfe',meld:m})}
// ML1: Maler am Markt (maler.js), Meldung nur bei einer Änderung
// TR1: Turniere in fremden Arenen (arenaturnier.js), Meldung nur bei einer Änderung oder einem neuen Spieltag
var trLetzt='';function trSenden(){var S=self.AT3ARENATURNIER,M=z.tr,x=M&&M.t&&z.gla&&z.gla.fa?z.gla.fa.zug.filter(function(t){return t.tr})[0]:null,k=M&&S?z.version+':'+M.n+':'+Math.floor(z.tick/12000)+(x?':'+x.an:''):'';if(k===trLetzt)return;trLetzt=k;self.postMessage({art:'arenaturnier',meld:k?S.kurz(z):null,tick:z.tick})}
// BS5: Bogenturniere (bogenturnier.js), Meldung nur bei einer Änderung oder einem neuen Spieltag
var bsLetzt='';function bsSenden(){var S=self.AT3BOGENTURNIER,M=z.bs,x=M&&M.t&&z.gla&&z.gla.fa?z.gla.fa.zug.filter(function(t){return t.bs})[0]:null,k=M&&S?z.version+':'+M.n+':'+Math.floor(z.tick/12000)+(x?':'+x.an:''):'';if(k===bsLetzt)return;bsLetzt=k;self.postMessage({art:'bogenturnier',meld:k?S.kurz(z):null,tick:z.tick})}
// AP12: Herausforderung (herausforderung.js), Meldung nur bei einer Änderung oder einem neuen Spieltag
var hfLetzt='';function hfSenden(){var S=self.AT3FORDERUNG,M=z.hf,k=M&&S?z.version+':'+M.n+':'+Math.floor(z.tick/12000):'';if(k===hfLetzt)return;hfLetzt=k;self.postMessage({art:'herausforderung',meld:k?S.kurz(z):null,tick:z.tick})}
var malLetzt='';function malSenden(){var S=self.AT3MALER,m=z.ml&&S?S.meld(z):null,k=m?z.version+':'+m.z:'';if(k===malLetzt)return;malLetzt=k;self.postMessage({art:'maler',meld:m})}
// TD1: Taschendiebe (diebe.js), Meldung nur bei einer Änderung
var diebLetzt='';function diebSenden(){var S=self.AT3DIEBE,m=z.td&&S?S.meld(z):null,k=m?z.version+':'+m.z+':'+m.P.map(function(p){return p.pid+'.'+p.ruht}):'';if(k===diebLetzt)return;diebLetzt=k;self.postMessage({art:'diebe',meld:m})}
// TF3a: Suchtrupp (suchtrupp.js), Meldung nur, wenn sich sein Stand ändert
var suLetzt='';function suSenden(){var S=self.AT3SUCHTRUPP,m=z.gla&&z.gla.su&&S?S.kurz(z):null,k=m?m.n+':'+(m.trupp?m.trupp.q+m.trupp.st:'')+':'+(m.meld?m.meld.tick+m.meld.grund:''):'';if(k===suLetzt)return;suLetzt=k;self.postMessage({art:'suche',meld:m,tick:z.tick})}
// WL3: Bande an der Straße (wegelager.js), Meldung nur, wenn sich ihr Stand ändert
var wlLetzt='';function wlSenden(){var S=self.AT3WEGELAGER,W=z.gla&&z.gla.wl,k=W&&S?W.n+':'+z.version+':'+(W.b?W.b.q+W.b.st:''):'';if(k===wlLetzt)return;wlLetzt=k;self.postMessage({art:'wegelager',meld:k?S.kurz(z):null,tick:z.tick})}
// HU2: Hahnenhof (hahn/hahnhof.js), Meldung bei jeder Änderung, Quittung und jedem neuen Tag; ohne geladene Datei (nie gefragt, kein Hahn) nichts
var huLetzt='';function huSenden(){var S=self.AT3HAHNHOF,k=S&&z.gla?S.kennung(z):'';if(k===huLetzt)return;huLetzt=k;self.postMessage({art:'haehne',meld:k?S.kurz(z):null,tick:z.tick})}
// BT2: Tiertraining (tiertraining.js), Meldung bei Tageswechsel, Befehl und jedem Wechsel im Ablauf der Kämpfe; ohne geladene Datei nichts
var btLetzt='';function btSenden(){var S=self.AT3TIERTRAINING,k=S&&z.gla?S.kennung(z):'';if(k===btLetzt)return;btLetzt=k;self.postMessage({art:'tiertraining',meld:k?S.daten(z):null,tick:z.tick})}
// TK8: Tierstall (tierstall.js), Meldung nach jedem Befehl, jeder Buchung und am neuen Tag; ohne Plan nie
var tksLetzt='';function tksSenden(){var S=self.AT3TIERSTALL,k=S&&z.gla?S.kennung(z):'';if(k===tksLetzt)return;tksLetzt=k;self.postMessage({art:'tierstall',meld:k?S.daten(z):null,tick:z.tick})}
// HR3: Rennstall (rennstall.js), Meldung nach jedem Befehl, jedem Lauf und am neuen Tag; ohne Rennstall nie
var rstLetzt='';function rstSenden(){var S=self.AT3RENNSTALL,k=S&&S.kennung&&z.gla?S.kennung(z):'';if(k===rstLetzt)return;rstLetzt=k;self.postMessage({art:'rennstall',meld:k?S.daten(z):null,tick:z.tick})}
// TK10: Tierturnier (tierturnier.js), Meldung nach jedem Befehl, jedem Kampf und jedem Wechsel im Ablauf; ohne Anmeldung nie
// HR2: Hunderennen (rennturnier.js), Meldung nach jedem Befehl, jedem Lauf und jedem Wechsel im Ablauf; ohne Stand nie
var hrtLetzt='';function hrtSenden(){var S=self.AT3RENNTURNIER,k=S&&z.gla?S.kennung(z):'';if(k===hrtLetzt)return;hrtLetzt=k;self.postMessage({art:'hunderennen',meld:k?S.stand(z):null,tick:z.tick})}
var tktLetzt='';function tktSenden(){var S=self.AT3TIERTURNIER,k=S&&z.gla?S.kennung(z):'';if(k===tktLetzt)return;tktLetzt=k;self.postMessage({art:'tierturnier',meld:k?S.stand(z):null,tick:z.tick})}
// CE1: Tieralbum (tieralbum.js), Meldung nur bei einem neuen Haken
function ceSenden(){var S=self.AT3TIERALBUM,m=S&&z.gla&&z.gla.ceM?S.meldung(z):null;if(m)self.postMessage({art:'tieralbum',meld:m})}
// NA2: Einsatz der Nachtarbeit (nachtzug.js), Meldung nur, wenn sich sein Stand ändert
var naLetzt='';function naSenden(){var S=self.AT3NACHTZUG,W=z.gla&&z.gla.na,k=W&&S?W.n+':'+z.version+':'+(W.b?W.b.q+W.b.st:''):'';if(k===naLetzt)return;naLetzt=k;self.postMessage({art:'nacht',meld:k?S.kurz(z):null,tick:z.tick})}
// RZ1: Raubzug (raubzug.js), Meldung nur, wenn sich sein Stand ändert
var rzLetzt='';function rzSenden(){var S=self.AT3RAUBZUG,W=z.gla&&z.gla.rz,k=W&&S?W.n+':'+z.version+':'+(W.b?W.b.q+W.b.st:''):'';if(k===rzLetzt)return;rzLetzt=k;self.postMessage({art:'raubzug',meld:k?S.kurz(z):null,tick:z.tick})}
// BG2: Kerkerbuch (kerker.js), Meldung nur bei einer Änderung oder einem neuen Spieltag
var kerLetzt='';function kerSenden(){var S=self.AT3KERKER,k=S?S.schluessel(z):'';if(k===kerLetzt)return;kerLetzt=k;self.postMessage({art:'kerker',meld:k?S.daten(z):null,tick:z.tick})}
// BO0: Geschichte der zehn Bosse (bossquest.js), Meldung nur bei einer Änderung oder einem neuen Spieltag
var bqLetzt='';function bqSenden(){var S=self.AT3BOSSQUEST,k=S&&z.gla?S.schluessel(z):'';if(k===bqLetzt)return;bqLetzt=k;self.postMessage({art:'bossquest',meld:k?S.daten(z):null,tick:z.tick})}
// I16b: Lügenbücher (buecher.js, z.dwi.bu), Meldung nur bei einer Änderung und je Spieltag; ohne Bücher nur ein Blick
var buLetzt='';function buSenden(){var B=self.AT3BUECHER,D=z.dwi&&z.dwi.bu&&z.dwi.bu.length&&B?z.dwi.bu:null;if(!D&&!buLetzt)return;var t=Math.floor(z.tick/12000),L=D&&B.meld(z),k=L?t+'|'+L.map(function(b){return b.q}).join():'';if(k===buLetzt)return;buLetzt=k;self.postMessage({art:'buecher',tag:t,l:L||[]})}
// S6: kleine Ziele (ziele.js), Meldung nur bei einer Änderung
var ziLetzt='';function ziSenden(){var S=self.AT3ZIELE,k=S&&z.gla?S.schluessel(z):'';if(k===ziLetzt)return;ziLetzt=k;self.postMessage({art:'ziele',meld:k?S.kurz(z):null,tick:z.tick})}
// KO2: Komitee (komitee.js), Meldung nur bei einer Änderung
var maLetzt='';function maSenden(){var S=self.AT3EINSATZ,k=S&&z&&z.ma?S.schluessel(z):'';if(k===maLetzt)return;maLetzt=k;self.postMessage({art:'manager',meld:k?S.meld(z):null,tick:z.tick})}      // MA6: Pläne von Quintus, nur bei Änderung ({tag, karten, plaene, warnung})
var pmLetzt='';function pmSenden(){var S=z.pm&&self.AT3PMBUCH,k=S?S.schluessel(z):'';if(k===pmLetzt)return;pmLetzt=k;self.postMessage({art:'pm',meld:k?S.meld(z):null})}      // PM2: Botengänge des Intrigenplaners, nur wenn sich die Liste ändert
var koLetzt='';function koSenden(){var S=self.AT3KOMITEE,k=S?S.schluessel(z):'';if(k===koLetzt)return;koLetzt=k;self.postMessage({art:'komitee',meld:k?S.meld(z):null,tick:z.tick})}
// TS2: Talentscout (talentscout.js), Meldung nur bei einer Änderung der Gruppen oder der Kette
var tsLetzt='';function tsSenden(){var S=self.AT3SCOUT,k=S&&z.ts?S.schluessel(z):'';if(k===tsLetzt)return;tsLetzt=k;self.postMessage({art:'scout',meld:k?S.meld(z):null})}
var fiLetzt='';function fiSenden(){var S=self.AT3KASSENBUCH,k=S&&!S.AUS?S.kennung(z):'';if(k===fiLetzt)return;fiLetzt=k;if(k)self.postMessage({art:'kassenbuch',meld:S.meld(z)})}      // FI1: höchstens einmal je Spielstunde und bei jedem Befehl
var glaLetzt='';function glaSenden(){fiSenden();koSenden();pmSenden();maSenden();tsSenden();buSenden();kerSenden();bqSenden();ziSenden();suSenden();wlSenden();naSenden();rzSenden();huSenden();btSenden();tksSenden();rstSenden();tktSenden();hrtSenden();ceSenden();smiSenden();stdSenden();fuSenden();lagSenden();kpfSenden();malSenden();diebSenden();trSenden();bsSenden();hfSenden();var a=z.gla;if(!a){if(glaLetzt){glaLetzt='';self.postMessage({art:'gladiatoren',meld:null})}return}var k=a.zaehler+':'+Math.floor(z.tick/12000)+':'+(z.per?z.per.p.length:0);if(k===glaLetzt)return;glaLetzt=k;
 var gm=self.AT3GLAD.meld(z);self.postMessage({art:'gladiatoren',meld:self.AT3KH?self.AT3KH.meld(z,gm):gm})}      // KH0: Betten dazu
function warSenden(){var g=z.war;if(!g){besSenden();      /* SB1b: Parkgäste auch ohne Wirtschaft */
 if(warLetzt!==-1){warLetzt=-1;self.postMessage({art:'waren',an:0})}if(tierGesendet){tierGesendet=false;self.postMessage({art:'tiere',tick:z.tick,tempo:z.tempo,buf:new Int32Array(1)})}if(perGesendet){perGesendet=false;self.postMessage({art:'personen',tick:z.tick,tempo:z.tempo,buf:new Int32Array(1)})}return}
 besSenden();
 if(z.per){var a=self.AT3PERS.meld(z);perGesendet=true;self.postMessage({art:'personen',tick:z.tick,tempo:z.tempo,buf:a},[a.buffer])}
 if(z.ket&&(z.ket.reh.length||tierGesendet)){var ti=self.AT3KETTEN.tiere(z);tierGesendet=z.ket.reh.length>0;self.postMessage({art:'tiere',tick:z.tick,tempo:z.tempo,buf:ti},[ti.buffer])}      // G8: Rehe je Takt (je Reh 5 Zahlen)
 var dt=Math.abs(z.tick-warTick);if(warLetzt!==-1&&dt<5)return;if(g.zaehler===warLetzt&&!(z.bau&&z.bau.auf.length&&dt>=20)&&!(z.ket&&dt>=40))return;      // höchstens 4× je Sekunde; mit Baustellen mindestens 1× je Sekunde (Gründe)
 warLetzt=g.zaehler;warTick=z.tick;self.postMessage({art:'waren',meld:self.AT3WAREN.meld(z)})}
// Wegsuche (G6b): begehbar.js, wegsuche.js und wegstrom.js erst mit dem ersten Befehl wegProbe oder einem Spielstand mit Wegsuche. An den Hauptkern geht
// nur bei einem neuen Ergebnis eine kleine Nachricht (Feldliste, Orte, Rechenzeit); Rechenzeit je Auftrag nur für die Anzeige, nicht im Zustand.
var wegUs={};
function wegLaden(){wsLaden();bauLaden();if(!self.AT3WEG)importScripts('begehbar.js'+self.location.search,'wegsuche.js'+self.location.search,'wegstrom.js'+self.location.search)}
// Reisen (N13a): reisen.js erst mit dem ersten Befehl reiseProbe oder einem Spielstand mit Reisen (braucht das Netz aus wegsuche.js). Routen rechnen die Helfer
// (Netz je Helfer einmal je Welt). An den Hauptkern höchstens 1× je Sekunde die Zähler (reiSenden), die Lage einzelner Reisen nur auf Nachfrage (reiseInfo).
// Notausschalter ?n13a=0: Befehl reiseProbe wird abgelehnt.
var REI_AUS=/[?&]n13a=0/.test(self.location.search), reiLetzt=-99;
function reiLaden(){wegLaden();if(!self.AT3REISEN)importScripts('reisen.js'+self.location.search);if(!self.AT3REISEGRUND)importScripts('orte.js'+self.location.search,'reisegruende.js'+self.location.search);if(!self.AT3SOLDATEN)importScripts('soldaten.js'+self.location.search);if(!self.AT3STRASSENRANG)importScripts('strassenrang.js'+self.location.search);if(!self.AT3HERRSCHAFT)importScripts('herrschaften.js'+self.location.search);if(!self.AT3STRASSEN)importScripts('strassen.js'+self.location.search)}   // N15d3: Straßenrang   // N13b: wer reist warum (Ortsgrößen aus orte.js); N13c: Soldaten
var RG_AUS=/[?&]n13b=0/.test(self.location.search);   // N13b: Notausschalter, Befehl reiseGruende wird abgelehnt
var SO_AUS=/[?&]n13c=0/.test(self.location.search);
var VK_AUS=/[?&]n13d=0/.test(self.location.search);   // N13d1: Notausschalter Verkehr auf der Karte (Fragen werden leer beantwortet)   // N13c: Notausschalter, Befehl soldaten wird abgelehnt
function tieLaden(){if(!self.AT3TIERE)importScripts('tiere.js'+self.location.search)}   // T1a: Tiergerüst, lädt daten/tiere.json synchron
// T1b: Wildtiere im Sichtbereich (wildsicht.js) erst, wenn die Karte sie wünscht (wildAn); dann je Takt eine kurze Prüfung, an den Hauptkern nur bei Änderung.
// Tierprofil auf Nachfrage (tierProfil). Notausschalter ?t1b=0 (und ?t1a=0): nichts geladen, keine Wildtiere auf der Karte.
var WILD_AUS=/[?&]t1[ab]=0/.test(self.location.search), wildAn=false, WILD=null;
// SL3 Bogner-Laden (SPIELFELD2_FAHRPLAN.md): Befehl bognerKauf {art:'bow'|'crossbow', q 0–6, lb} zwischen zwei Ticks. Preis nach 1.0 lbPrice (ludus/bogner-laden.js, reine Rechnung),
// Gold ab, Stück in den Bogner-Vorrat der Waffenkammer (ausruestung.js bogKauf, Quittung in der Gladiatorenmeldung rue.bq). Wurf ±10 % aus Befehlsnummer und Tick, kein Spielzufall.
// Ohne Waffenkammer (Verwalter erst mit Arena) oder Gold abgelehnt. Notausschalter ?sl3=0.
function bogKauf(nr,w){if(/[?&]sl3=0\b/.test(self.location.search))return 'sl3=0';var a=z&&z.gla,R=self.AT3RUEST;if(!a||!a.rue||!R||!R.bogKauf)return 'no_armoury';
 try{if(!self.L4BOGNER)importScripts('ludus/bogner-laden.js'+self.location.search)}catch(e){return 'no_shop'}var B=self.L4BOGNER;if(!B||!B.gueltig(w))return 'bad';
 return R.bogKauf(z,a,w,B.preis(w.art,w.q,w.lb),B.wurf(nr,z.tick),nr)}
function wildLaden(){tieLaden();if(!self.AT3WILD)importScripts('wildsicht.js'+self.location.search);if(!WILD)WILD=self.AT3WILD.neu()}
// NK14b1: Wo Wildtiere nicht hindürfen (tiersperre.js: Orte, Posten, Ludus, Gebautes im Fenster der Wildtiere), über den Hauptkern an den Tierkern. Nur bei Änderung, geprüft höchstens 2× je Sekunde. Notausschalter ?nk14b=0
var TS=null, TS_AUS=WILD_AUS||/[?&]nk14b1?=0/.test(self.location.search), tsZeit=-1e9, tsUhr=null;
function tsSpaeter(){if(tsUhr==null)tsUhr=setTimeout(function(){tsUhr=null;if(!wildAn||!z||!z.wg)return;if(OW)OW.pruefen();tsSenden()},510)}      // auch bei angehaltener Zeit (dort läuft kein Takt)
function tsSenden(immer){if(TS_AUS)return;var t=performance.now();if(!immer&&t-tsZeit<500){tsSpaeter();return}tsZeit=t;if(!TS){if(!self.AT3TIERSPERRE)importScripts('tiersperre.js'+self.location.search);TS=self.AT3TIERSPERRE.neu()}if(immer)TS.sig='';
 var l=z.gla&&z.gla.lud&&self.AT3GLAD&&self.AT3GLAD.ludLage?self.AT3GLAD.ludLage(z):null;if(l&&!self.AT3LUDUSPLATZ)importScripts('ludusplatz.js'+self.location.search);
 var a=self.AT3TIERSPERRE.sammeln(TS,z,{K:OW_AUS?null:ow(),ludus:l?self.AT3LUDUSPLATZ.karte(l,false):null,tag:Math.floor(z.tick/12000)});if(TS.offen)tsSpaeter();if(a)self.postMessage({art:'tiersperre',gen:a.gen,keys:a.keys,buf:a.buf,ms:a.ms},[a.keys.buffer,a.buf.buffer])}
function wildSenden(immer){if(!wildAn||!z||!z.wg)return;tsSenden(immer);var a=self.AT3WILD.sammeln(WILD,z,immer);if(!a)return;self.postMessage({art:'wild',tick:z.tick,arten:self.AT3WILD.arten(),ms:WILD.ms,buf:a},[a.buffer])}
// N15d3: geänderte Straßenränge an die Karte (über den Hauptkern): nach Start und Laden einmal alle Abweichungen, danach nur neue, höchstens alle SR_TAKT Ticks (30 s bei 1×; gesammelt, damit Fernbilder selten neu entstehen)
var srVon=null,srLetzt=0,SR_TAKT=600;function srSenden(){var s=z&&z.rei&&z.rei.sr,R=self.AT3STRASSENRANG;if(!s||!R||R.AUS||!R.bereit(z))return;s=z.rei.sr;var voll=s!==srVon;if(!voll&&(!s.neu.length||(z.tick-srLetzt<SR_TAKT&&z.tick>=srLetzt)))return;srVon=s;srLetzt=z.tick;var b=R.meld(s,voll);self.postMessage({art:'strassenRang',voll:voll,buf:b},[b.buffer])}
function reiSenden(){if(!z||!z.rei||(z.tick-reiLetzt<20&&z.tick>=reiLetzt))return;reiLetzt=z.tick;srSenden();self.postMessage({art:'reisen',tick:z.tick,st:self.AT3REISEN.zaehler(z)})
 if(HL_AN&&z.rei.gr){var hl=z.rei.hl;if(!hl)z.rei.hl=[];else if(hl.length){var hb=Int32Array.from(hl);hl.length=0;self.postMessage({art:'handelEchte',tick:z.tick,buf:hb},[hb.buffer])}}}   // N15b2c: echte Ankünfte der Händler an den Marktkern (über den Hauptkern)
var HL_AN=!/[?&]n15b2c=0/.test(self.location.search);
function wegSenden(){if(!z.weg||!z.weg.meld.length)return;var M=self.AT3WEGSTROM.meld(z.weg),tr=[];
 for(var i=0;i<M.length;i++){var m=M[i];m.us=wegUs[m.nr]||0;delete wegUs[m.nr];m.helfer=helfer.length;if(m.punkte)tr.push(m.punkte.buffer);if(m.orte)tr.push(m.orte.buffer)}
 self.postMessage({art:'weg',meld:M},tr)}
// N7a4a2 (Thomas 24.11.2026): Sperrkarten der Orte und Posten für die Wegaufträge (ortsweg.js). Erst beim Verteilen bzw. eigenen Rechnen angehängt; fehlt eine,
// bleibt der Auftrag in der Schlange, die Karte wird beim Ortskern bestellt (eigener Kanal von der Karte, sonst eingebettet), und die Welt wartet am
// Fälligkeitstick wie bei einem langsamen Helfer. Notausschalter ?n7a4a2=0. An den Hauptkern höchstens 1× je Sekunde eine kleine Messnachricht.
var OW=null, OW_AUS=/[?&]n7a4a2=0/.test(self.location.search), ORTSPORT=false, OKP, owLetzt=-99;
self.AT3_N7A4A2_AUS=OW_AUS;   // für wegstrom.js/karren.js (gilt) und helfer
function ow(){if(OW)return OW;var q=self.location.search,L=['ortsweg.js'+q];if(!self.AT3ORTSSPERRE)L.push('ortssperre.js'+q);if(!self.AT3WACHSTUM)L.push('ortswachstum.js'+q);   // N7c2: Epoche der Wegaufträge
 importScripts.apply(self,L);
 OW=self.AT3ORTSWEG.neu({hang:!/[?&]n7a4b1=0/.test(self.location.search),aus:OW_AUS,port:ORTSPORT&&OKP===undefined,wach:owWach});if(OKP!==undefined)OW.kanal(OKP||null);return OW}
var OW_ARTEN={weg:1,kweg:1,pweg:1};
function owOk(a){if(OW_AUS||!a||!(a.art in OW_ARTEN))return true;return ow().bereit(z,a)}
function owDran(a){if(OW&&OW.braucht(a))OW.anhaengen(a,ludVon(a));return ludDran(a)}
// LB7a (15.12.2026): der eigene Ludus sperrt die Wegsuche wie ein Ort oder Rastplatz: ein weiterer Eintrag in a.orte (ludusplatz.js fuerAuftrag, Lage aus dem
// Spielstand z.gla.lud), für alle Wegaufträge ab der dort gemerkten Auftragsnummer (gleich bei 0–6 Helfern und nach Laden). Kosten: ein Vergleich je Auftrag.
// AP3b: ludVon(a) = Lage des Ludus, wenn er für diesen Auftrag schon gilt; die Arena-Parks weichen ihm (ortsweg.js), seine Karte kommt vor ihre (Höhen wie im Bild).
function ludVon(a){var G=self.AT3GLAD,P=a&&(a.art in OW_ARTEN)&&z&&z.gla&&z.gla.lud&&G&&G.ludLage?G.ludLage(z):null;return P&&a.nr>=P.ab?P:null}
function ludDran(a){var P=ludVon(a);if(!P)return a;if(!self.AT3LUDUSPLATZ)importScripts('ludusplatz.js'+self.location.search);
 var e=self.AT3LUDUSPLATZ.fuerAuftrag(P,a);if(e){if(!self.AT3ORTSSPERRE)importScripts('ortssperre.js'+self.location.search);var o=a.orte||[];a.orte=o.some(function(q){return q.ap})?self.AT3ARENAPLATZ.sortiert(o,e):o.concat([e])}return a}
function owWach(){if(wildAn&&!TS_AUS){tsZeit=-1e9;tsSenden()}verteilen();if(wartet){if(modus==='lauf')laufen();else{if(timer!=null){clearTimeout(timer);timer=null}takt()}}}
function owSenden(){if(!OW||(z.tick-owLetzt<20&&z.tick>=owLetzt))return;owLetzt=z.tick;self.postMessage({art:'ortsweg',st:OW.stand()})}
var kbLetzt='',kbFort='';function kbSenden(){var k=z.kb;if(!k){if(kbLetzt){kbLetzt='';self.postMessage({art:'komplettbau',meld:null})}return}if(!(z.tick%20))kbFort=self.AT3KOMPLETT.fortKey?self.AT3KOMPLETT.fortKey(z):'';var key=k.zaehler+':'+k.stufe+':'+kbFort;if(key===kbLetzt)return;kbLetzt=key;self.postMessage({art:'komplettbau',meld:self.AT3KOMPLETT.meld(z)})}   // N12e1: nur bei Änderung
function bauSenden(){kbSenden();if(self.AT3HEBEL)self.AT3HEBEL.weltkern(function(){return z},function(m){self.postMessage(m)});      // N16a: Wirtschaftshebel, Spieltage abrechnen, Meldung nur bei Änderung
if(self.AT3LUPPARK)self.AT3LUPPARK.weltkern(function(){return z},function(m){self.postMessage(m)});      // N10e2b: Lupanar, Tagesrechnung einmal je Spieltag, Meldung nur bei Änderung
 var b=z.bau;if(z.bru&&z.bru.meld.length)self.postMessage({art:'bruMeld',meld:z.bru.meld.splice(0)});      // N11b3b: Ergebnisse der Brückenbefehle ans Werkzeug
if(b!==bauVon){bauVon=b;if(bauGesendet){self.postMessage({art:'bau',leer:true,zaehler:0,gold:0,baustellen:0,meld:[]});bauGesendet=false}}
 if(!b){bauLetzt=-1;return}if(z.prk&&z.prk.akt!==prkAkt){prkAkt=z.prk.akt;bauLetzt=-1}var bn=z.bru&&z.bru.neu.size&&self.AT3BRU;if(!b.meld.length&&b.zaehler===bauLetzt&&!b.neu.size&&!bn)return;bauLetzt=b.zaehler;      // N11b3a: auch geänderte Brücken
 var L=self.AT3BAU.geaendert(b),st=[],tr=[];for(var i=0;i<L.length;i++){var a=self.AT3BAU.stueck(b,L[i]);st.push([L[i],a]);if(a)tr.push(a.buffer)}bauGesendet=true;
 var m={art:'bau',zaehler:b.zaehler,gold:b.gold,baustellen:b.auf.length,meld:b.meld.splice(0),stuecke:st};if(bn){m.bru=self.AT3BRU.bild(z);m.bru.forEach(function(e){if(e[1])tr.push(e[1].buffer)})}self.postMessage(m,tr)}
// N11a1 Geländemodus: gelaendemodus.js mit dem ersten Befehl gelAendern oder einem Spielstand mit Gelände (dazu Bau, weil Gold und gebaute Felder dort liegen).
// An den Hauptkern geht nur bei einer Änderung eine Nachricht mit den Ergebnissen und den geänderten Kartenstücken (je ein Puffer); nach neuer Welt einmal „leer“.
var gelGesendet=false, gelVon=null, gelStTick=-1e9, GEL_TAKT=20;   // N11a3: Takt der Geländestücke während Erdarbeit (Vorschlag)
function gelLaden(){bauLaden();if(!self.AT3GELM)importScripts('gelaendemodus.js'+self.location.search)}
function gelSenden(){var g=z.gel;if(g!==gelVon){gelVon=g;if(gelGesendet){gelGesendet=false;self.postMessage({art:'gel',leer:true,zaehler:0,meld:[],stuecke:[]})}}
 if(!g)return;var pl=self.AT3GELM.plan?self.AT3GELM.plan(z):null;if(!g.neu.size&&!g.meld.length&&!pl)return;      // N11a3: plan = geplante Erdarbeit (Punktmuster), nur bei Änderung
 var L=g.auf&&g.auf.length&&z.tick>=gelStTick&&z.tick-gelStTick<GEL_TAKT?[]:self.AT3GELM.geaendert(g),st=[],tr=[];if(L.length)gelStTick=z.tick;      // N11a3: während Erdarbeit Stücke höchstens 1× je Sekunde (Bildkern backt neu)
 if(!L.length&&!g.meld.length&&!pl)return;for(var i=0;i<L.length;i++){var a=self.AT3GELM.stueck(g,L[i]);st.push([L[i],a]);if(a)tr.push(a.buffer)}
 var m={art:'gel',zaehler:g.zaehler,meld:g.meld.splice(0),stuecke:st};if(pl){m.plan=pl;tr.push(pl.buffer)}gelGesendet=true;self.postMessage(m,tr)}
function anw(){var t=performance.now();if(K.anwenden(z)){var d=performance.now()-t;if(d>setzMs)setzMs=d}}
function rwNull(){rwLetzt=-99;rwUs={nation:0,stueck:0};rwJobs={nation:0,stueck:0};warteMs=warteMal=0;setzMs=0}
function rwSenden(){var r=z.rw;if(!r||(z.tick-rwLetzt<5&&z.tick>=rwLetzt))return;rwLetzt=z.tick;
 var m={art:'rw',tick:z.tick,zahl:r.zahl,anteil:r.anteil,schritte:r.schritte,seite:r.seite,kx:r.kx,ky:r.ky,stFertig:r.stFertig,stImSpeicher:r.stuecke.size,
  bytes:self.AT3RW.bytes(r)+z.e.byteLength,nUs:rwUs.nation,nJobs:rwJobs.nation,sUs:rwUs.stueck,sJobs:rwJobs.stueck,warteMs:warteMs,warteMal:warteMal,setzMs:setzMs,bild:null};
 if(r.seite){m.bild=self.AT3RW.vorschau(r,bild||new Uint8Array(3136));bild=null;self.postMessage(m,[m.bild.buffer])}else self.postMessage(m)}

function plane(ms){if(timer==null)timer=setTimeout(function(){timer=null;takt()},ms)}
function version(){if(z.version!==V.version())V.verwerfen(z.version)}
function verteilen(){for(var i=0;i<helfer.length;i++){if(!helfer[i].frei)continue;var a=V.naechster(owOk);if(!a)return;helfer[i].frei=false;owDran(a);   // N7a4a2: nur Aufträge mit allen Sperrkarten
  if(a.art==='weg'&&a.fern&&helfer[i].netz!==a.gen&&self.AT3WEG.netzHat(a.gen)){a.netz=self.AT3WEG.netz();helfer[i].netz=a.gen}   // G6b: Straßennetz je Helfer einmal je Welt
  if(a.art==='reise'&&helfer[i].rnetz!==a.key&&self.AT3REISEN.netzHat(a.key)){a.netz=self.AT3REISEN.netzRoh();helfer[i].rnetz=a.key}   // N13a: Ortsnetz je Helfer einmal je Welt
  helfer[i].port.postMessage(a,a.daten?[a.daten.buffer]:[])}}
function selbstRechnen(a){owDran(a);var t=performance.now();V.ergebnis(a.nr,a.version,K.auftragRechnen(a));selbst++;var us=(performance.now()-t)*1000;if(a.art==='weg')wegUs[a.nr]=us;if(rwUs[a.art]!==undefined){rwUs[a.art]+=us;rwJobs[a.art]++}else wsZeit(a.art,a.teil,us)}
function bereit(){var L=K.faellig(z);for(var i=0;i<L.length;i++){if(V.hat(L[i]))continue;var a=V.wartet(L[i]);
  if(a&&!owOk(a)){V.auf(a);OW.warte(true);return false}   // N7a4a2: Sperrkarte fehlt noch → Welt wartet
  if(helfer.length){if(a)V.auf(a);return false}if(a)selbstRechnen(a)}if(OW)OW.warte(false);return true}
function statistik(us){letzteUs=us;ring[ringN++&255]=us;if(ringN%20)return;var n=Math.min(ringN,256),s=Array.prototype.slice.call(ring,0,n).sort(function(a,b){return a-b}),t=0;
 for(var i=0;i<n;i++)t+=s[i];p95Us=s[Math.min(n-1,Math.floor(n*.95))];mittelUs=t/n}
// LB1a (LUDUSBAU_FAHRPLAN.md): Übungskämpfe im Trainingskeller (training.js, erst geladen, wenn ein Ludus steht; rechnet im eigenen Kampfkern). Notausschalter ?lb1a=0, ?lb=0
var TRB_AUS=/[?&](lb|lb1a)=0\b/.test(self.location.search);function trbSchritt(){if(TRB_AUS||!z.gla||!z.gla.platz||z.tick%100)return;try{if(!self.AT3TRAINING)importScripts('training.js'+self.location.search);self.AT3TRAINING.schritt(z)}catch(e){TRB_AUS=true;console.warn('Training:',e)}}
// LB2: Tagesbericht (ludus/bericht.js), alle 100 Ticks nach dem Training; fertiger Bericht geht einmal an das Spiel. Notausschalter ?lb2=0, ?lb=0
var TBR_AUS=/[?&](lb|lb2)=0\b/.test(self.location.search);function berichtLaden(){if(!self.AT3BERICHT)importScripts('ludus/bericht.js'+self.location.search);return self.AT3BERICHT}
function berichtSchritt(){if(TBR_AUS||!z.gla||!z.gla.platz||z.tick%100)return;try{var r=berichtLaden().schritt(z);if(r)self.postMessage({art:'tagesbericht',bericht:r})}catch(e){TBR_AUS=true;console.warn('Daily report:',e)}}
// MV1: Reisende zum Markt (marktreise.js). Die Weltuhr wartet einmal, bis ihre Daten geladen sind (wie auf einen langsamen Helfer), damit gleiche Welt immer Gleiches rechnet
function mrBereit(){if(!z.wv||!z.rei)return true;if(!self.AT3MARKTREISE)try{importScripts('marktreise.js'+self.location.search)}catch(e){}return !self.AT3MARKTREISE||self.AT3MARKTREISE.vorab(z,owWach)}
function fuBereit(){return !z.fu||!self.AT3FUHREN||self.AT3FUHREN.vorab(z,owWach)}      // MV2: ebenso für die Karren
function kpfBereit(){return !z.kpf||!self.AT3KOEPFE||self.AT3KOEPFE.vorab(z,owWach)}      // MV13a: ebenso für die Köpfe
function malBereit(){return !z.ml||!self.AT3MALER||self.AT3MALER.vorab(z,owWach)}      // ML1: ebenso für die Maler
function btBereit(){return !z.gla||!z.gla.bt||!self.AT3TIERTRAINING||self.AT3TIERTRAINING.vorab(z,owWach)}      // BT2: ebenso, wenn ein Übungskampf zu Ende ist und sein Ergebnis noch gerechnet wird
function tktBereit(){return !z.tkt||!z.tkt.w||!self.AT3TIERTURNIER||self.AT3TIERTURNIER.vorab(z,owWach)}      // TK10: ebenso, solange ein Turnierkampf gerechnet wird
function einTick(){anw();version();if(!bereit()||!btBereit()||!tktBereit()||!mrBereit()||!fuBereit()||!kpfBereit()||!malBereit()){if(!wartet){wartet=true;warteAb=performance.now();warteMal++}return false}if(wartet)warteMs+=performance.now()-warteAb;wartet=false;
 var t=performance.now(),neu=K.schritt(z,V.nimm);version();for(var i=0;i<neu.length;i++){V.auf(neu[i]);if(!OW_AUS&&neu[i].art in OW_ARTEN)ow().vormerken(z,neu[i])}   // N7a4a2: Fenster gleich bestellen
 if(!OW_AUS&&z.war&&z.wg&&z.wg.ans)ow().vorab(z);
 trbSchritt();berichtSchritt();
 statistik((performance.now()-t)*1000);gesamt++;neuesBild=true;pgSekunde();verteilen();return true}

function senden(){if(!neuesBild||!puffer.length)return;neuesBild=false;var b=puffer.pop(),n=Math.min(z.last,SICHT),e=z.e;
 b[0]=z.tick;b[1]=z.tempo;b[2]=letzteUs;b[3]=z.last;b[4]=helfer.length;b[5]=verloren;b[6]=wartet?1:0;b[7]=z.version;b[8]=n;b[9]=z.offen.length;
 b[10]=gesamt;b[11]=ueber?1:0;b[12]=selbst;b[13]=fremd;b[14]=p95Us;b[15]=mittelUs;
 for(var i=0;i<n;i++){b[KOPF+2*i]=e[i*5];b[KOPF+2*i+1]=e[i*5+1]}
 self.postMessage({art:'bild',buf:b},[b.buffer])}

function takt(){if(modus==='lauf'){laufen();return}
 var jetzt=performance.now(),dt=jetzt-letzt;letzt=jetzt;
 if(!laeuft||!sichtbar||z.tempo===0){schuld=0;ueber=false;senden();wsSenden();bauSenden();gelSenden();wegSenden();karSenden();warSenden();glaSenden();wildSenden();if(z.rei&&z.rei.sr&&z.rei.sr!==srVon)srSenden();return}       // Pause: kein Zeitgeber, weiter erst nach Befehl
 schuld+=dt*z.tempo*K.TICKS/1000;
 if(schuld>MAXNACH){verloren+=Math.floor(schuld-MAXNACH);schuld=MAXNACH;ueber=true}
 var ende=jetzt+SCHEIBE;
 while(schuld>=1){if(!einTick())break;schuld-=1;if(performance.now()>ende)break}
 if(schuld<1)ueber=false;
 senden();rwSenden();wsSenden();bauSenden();gelSenden();wegSenden();karSenden();warSenden();glaSenden();wildSenden();owSenden();reiSenden();if(OW)OW.pruefen();
 // Die Welt wartet: offene Aufträge verteilen (nach dem Laden hat sie noch kein Helfer), ein Ergebnis weckt den Takt sofort. Sonst einmal je Sekunde nachsehen, falls ein anderer
 // die Daten geladen hat (koepfeFrage) und niemand weckt; nicht öfter, sonst wären die drei Ladeversuche (500 ms, 1 s) sofort verbraucht. schuld<1 (nach Pause, Hintergrund): normal weiter
 if(wartet&&schuld>=1){verteilen();if(z.tempo===0)neuesBild=true;plane(z.tempo===0?0:1000);return}
 if(!helfer.length&&schuld<1){var a=V.naechster(owOk);if(a)selbstRechnen(a)}        // ohne Helfer: Aufträge in freien Scheiben vorrechnen
 plane(schuld>=1?0:Math.max(1,(1-schuld)*1000/(z.tempo*K.TICKS)))}

// Fester Ablauf für die Kernprobe: so schnell wie möglich, Befehle an festen Laufschritten, am Ende der Fingerabdruck.
function laufen(){var L=lauf,ende=performance.now()+SCHEIBE;
 while(L.s<L.bis){
  while(L.i<L.befehle.length&&L.befehle[L.i].tick<=L.s){var b=L.befehle[L.i++];K.befehl(z,{nr:L.nr++,art:b.art,wert:b.wert})}
  if(!einTick())return;L.s++;
  if(performance.now()>ende){plane(0);return}}
 modus='halt';lauf=null;
 self.postMessage({art:'laufFertig',id:L.id,abdruck:K.abdruck(z),ms:performance.now()-L.t0,ticks:L.s,tick:z.tick,selbst:selbst,fremd:fremd,helfer:helfer.length})}

function vonHelfer(h){return function(e){var d=e.data;h.frei=true;fremd++;if(d.art==='weg')wegUs[d.nr]=d.us;if(rwUs[d.art]!==undefined){rwUs[d.art]+=d.us;rwJobs[d.art]++}else wsZeit(d.art,d.teil,d.us);V.ergebnis(d.nr,d.version,d.wert);verteilen();
 if(wartet){if(modus==='lauf')laufen();else{if(timer!=null){clearTimeout(timer);timer=null}takt()}}}}

// N12c2a „Path sense“: pfadsinn.js und daten/wegklassen.json erst mit der ersten Anfrage. Notausschalter ?n12c2=0 (Antwort „aus“, nichts geprüft).
var PS_AUS=/[?&]n12c2=0/.test(self.location.search), psDaten=null;
function pfadsinn(d){if(PS_AUS){self.postMessage({art:'pfadsinn',id:d.id,aus:true,erg:null});return}
 if(!self.AT3PFAD)importScripts('pfadsinn.js'+self.location.search);
 (d.regeln?Promise.resolve(d.regeln):psDaten?Promise.resolve(psDaten):fetch('daten/wegklassen.json').then(function(r){return r.json()}).then(function(j){psDaten=j;return j}))
  .then(function(W){var t=performance.now(),erg=null,f=null;try{erg=d.welt?psWelt(d.welt,W):self.AT3PFAD.pruefen(d.plan,W)}catch(x){f=String(x&&x.message||x)}
   self.postMessage({art:'pfadsinn',id:d.id,erg:erg,fehler:f,ms:performance.now()-t})})
  .catch(function(x){self.postMessage({art:'pfadsinn',id:d.id,erg:null,fehler:String(x&&x.message||x)})})}
// N12c2b2: Path sense über die gebaute Wegschicht. welt = {x,y,w,h} oder true (Rechteck um die Arena-Anlage, Rand PS_RAND, höchstens PS_MAX × PS_MAX).
// Liest nur bau.js (Wegbyte, Weltstraße über wegTyp) und attraktion.js kurz(); ändert nichts. Ohne Park: Antwort mit grund no_park.
var PS_RAND=24, PS_MAX=256, PSP_AUS=/[?&]n12h2=0/.test(self.location.search);
function psWelt(r,W){var B=self.AT3BAU;if(!B||!z.bau)return{ok:false,fehler:[{grund:'no_park',x:null,y:null}],hinweise:[],zahlen:{}};
 var ar=z.gla&&z.gla.ar,an=ar&&ar.anl&&self.AT3ATT?self.AT3ATT.kurz(ar.anl):null;
 var pk=null;if(r===true&&!PSP_AUS&&z.kb&&z.kb.stufe){if(!self.AT3KBSTUFE)importScripts('kbstufe.js'+self.location.search);pk=self.AT3KBSTUFE.park?self.AT3KBSTUFE.park(z,an):null;if(pk)return pk}      // N12h2: gebauter Park (Komplettbau, samt Arena) statt „No park yet“ bzw. Rechteck um die Arena
 if(r===true||typeof r!=='object'){if(!an||an.x<0)return{ok:false,fehler:[{grund:'no_park',x:null,y:null}],hinweise:[],zahlen:{}};
  r={x:an.x-PS_RAND,y:an.y-PS_RAND,w:an.w+2*PS_RAND,h:an.h+2*PS_RAND}}
 var WX=B.WX||614400,w=Math.min(PS_MAX,Math.max(1,r.w|0)),h=Math.min(PS_MAX,Math.max(1,r.h|0)),x=(((r.x|0)%WX)+WX)%WX,y=Math.max(0,r.y|0),C=new Map();
 var e=self.AT3PFAD.welt({x:x,y:y,w:w,h:h,wx:WX,weg:function(X,Y){var s=B.stk(z.bau,X,Y);return s?s.weg[((Y&63)<<6)|(X&63)]:0},
  strasse:function(X,Y){return B.wegTyp(z,X,Y,C)>10},anlagen:an&&an.x>=0?[an]:[]},W);return e}
// N12d Parkgrundriss und Standortsuche: parkgrundriss.js (mit gebaeuderegeln.js, pfadsinn.js) und vier Datentafeln erst mit der ersten Anfrage.
// Auftrag {w,h,g,erd,bedarf,parktor} = Parkfläche des Spielers; Antwort Vorschläge oder begründete Meldung, nichts wird gebaut. Notausschalter ?n12d=0 (Antwort „aus“).
var PG_AUS=/[?&]n12d=0/.test(self.location.search), pgDaten=null;
function parkgrundriss(d){if(PG_AUS){self.postMessage({art:'parkgrundriss',id:d.id,aus:true,erg:null});return}
 var q=self.location.search;if(!self.AT3REGELN)importScripts('gebaeuderegeln.js'+q);if(!self.AT3PFAD)importScripts('pfadsinn.js'+q);if(!self.AT3PARK)importScripts('parkgrundriss.js'+q);
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (pgDaten?Promise.resolve(pgDaten):Promise.all([j('daten/parkgrundriss.json'),j('daten/gebaeuderegeln.json'),j('daten/gebaeude.json'),j('daten/wegklassen.json')])
   .then(function(x){pgDaten={P:x[0],R:x[1],KAT:x[2].gebaeude,W:x[3]};return pgDaten}))
  .then(function(C){var t=performance.now(),erg=null,f=null;try{erg=self.AT3PARK.suchen(d.auftrag,{P:C.P,R:C.R,KAT:C.KAT,W:C.W})}catch(x){f=String(x&&x.message||x)}
   self.postMessage({art:'parkgrundriss',id:d.id,erg:erg,fehler:f,ms:performance.now()-t})})
  .catch(function(x){self.postMessage({art:'parkgrundriss',id:d.id,erg:null,fehler:String(x&&x.message||x)})})}
// N12d2a Masterplan in Ausbaustufen: masterplan.js (mit parkgrundriss.js) und daten/masterplan.json erst mit der ersten Anfrage. Auftrag {w,h,g,erd,parktor} wie N12d;
// gerechnet wird einmal je Gelände: Ergebnis nach Geländeabdruck zwischengespeichert (neu nur bei Geländeänderung, nie je Bild). Notausschalter ?n12d2=0 (Antwort „aus“).
var MP_AUS=/[?&]n12d2=0/.test(self.location.search), AU_AUS=/[?&]n12d2b=0/.test(self.location.search), WA_AUS=/[?&]n12d2b2=0/.test(self.location.search), mpDaten=null, mpZwischen=new Map();
function masterplan(d){if(MP_AUS||PG_AUS){self.postMessage({art:'masterplan',id:d.id,aus:true,erg:null});return}
 var q=self.location.search;if(!self.AT3REGELN)importScripts('gebaeuderegeln.js'+q);if(!self.AT3PFAD)importScripts('pfadsinn.js'+q);if(!self.AT3PARK)importScripts('parkgrundriss.js'+q);if(!self.AT3MASTER)importScripts('masterplan.js'+q);if(!AU_AUS&&!self.AT3AUSBAU)importScripts('masterausbau.js'+q);if(!AU_AUS&&!WA_AUS&&!self.AT3WACHSEN)importScripts('masterwachsen.js'+q);   // N12d2b1: Ausbau, ?n12d2b=0 aus; N12d2b2: Wachsen, ?n12d2b2=0 aus
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (mpDaten?Promise.resolve(mpDaten):Promise.all([j('daten/parkgrundriss.json'),j('daten/gebaeuderegeln.json'),j('daten/gebaeude.json'),j('daten/wegklassen.json'),j('daten/masterplan.json')])
   .then(function(x){mpDaten={P:x[0],R:x[1],KAT:x[2].gebaeude,W:x[3],M:x[4]};return mpDaten}))
  .then(function(C){var t=performance.now(),erg=null,f=null,ab=0,alt=false;
   // N12d2b2: Auftrag mit Weltlage (welt:{x,y}) → was der Spieler gestaltet hat (AT3GEST, N12ga), wird im Gelände geschützt; der Plan geht darum herum
   if(d.auftrag&&d.auftrag.welt&&self.AT3WACHSEN&&!self.AT3GEST)try{importScripts('gestaltung.js'+q)}catch(x){}
   if(d.auftrag&&d.auftrag.welt&&self.AT3GEST&&self.AT3WACHSEN)self.AT3WACHSEN.gestaltung(d.auftrag,function(X,Y){return self.AT3GEST.geschuetzt(z,X,Y)});
   try{ab=self.AT3MASTER.abdruck(d.auftrag,C.M,C.P);if(mpZwischen.has(ab)){erg=mpZwischen.get(ab);alt=true}
    else{erg=self.AT3MASTER.rechnen(d.auftrag,{P:C.P,R:C.R,KAT:C.KAT,W:C.W,M:C.M,ohneAusbau:AU_AUS,ohneWachsen:WA_AUS});if(mpZwischen.size>=4)mpZwischen.delete(mpZwischen.keys().next().value);mpZwischen.set(ab,erg)}}catch(x){f=String(x&&x.message||x)}
   self.postMessage({art:'masterplan',id:d.id,erg:erg,fehler:f,abdruck:ab,zwischen:alt,ms:performance.now()-t})})
  .catch(function(x){self.postMessage({art:'masterplan',id:d.id,erg:null,fehler:String(x&&x.message||x)})})}
self.onmessage=function(e){var d=e.data;
 if(d.art==='ortskern'){OKP=d.port||null;if(OW)OW.kanal(OKP);return}   // N7a4a2: Kanal zum Ortskern der Karte (null = eingebettet)
 if(d.art==='ortskernWeg'){OKP=null;if(OW)OW.kanal(null);return}
 if(d.art==='start'){ORTSPORT=!!d.ortsPort;(d.ports||[]).forEach(function(p){var h={port:p,frei:true};p.onmessage=vonHelfer(h);helfer.push(h)});
  if(d.stand&&(d.stand.gel||(Array.isArray(d.stand.warte)&&d.stand.warte.some(function(b){return b&&K.GEL_ARTEN&&K.GEL_ARTEN[b[2]]}))))gelLaden();gelVon=undefined;gelGesendet=true;   // N11a1: beim Start einmal „leer“ an die Karte, dann die Stücke des Spielstands
  var ausS=null;if(d.stand&&(d.stand.bau||d.stand.bru||d.stand.kb||d.stand.lup||(Array.isArray(d.stand.warte)&&d.stand.warte.some(function(b){return b&&(K.BAU_ARTEN[b[2]]||K.BRU_ARTEN[b[2]])}))))bauLaden();   // N11b2: Brücken mit bau.js
  if(d.stand&&(d.stand.war||d.stand.per||(Array.isArray(d.stand.warte)&&d.stand.warte.some(function(b){return b&&K.WAR_ARTEN[b[2]]}))))warLaden();
  if(d.stand&&(d.stand.weg||(Array.isArray(d.stand.warte)&&d.stand.warte.some(function(b){return b&&K.WEG_ARTEN[b[2]]}))))wegLaden();bauLetzt=-1;
  if(d.stand&&(d.stand.rei||(Array.isArray(d.stand.warte)&&d.stand.warte.some(function(b){return b&&K.REI_ARTEN[b[2]]}))))reiLaden();   // N13a
  if(d.stand&&(d.stand.tie||(Array.isArray(d.stand.warte)&&d.stand.warte.some(function(b){return b&&K.TIE_ARTEN[b[2]]}))))tieLaden();   // T1a
  if(d.stand){ausS=K.ausStand(d.stand,V.version()+1);if(ausS.fehler){self.postMessage({art:'standFehler',grund:ausS.fehler});return}}   // G3: aus Spielstand
  z=ausS?ausS.z:K.neu(d.seed>>>0,V.version()+1);
  version();
  if(ausS&&ausS.welt){wsLaden();wsNull();var wa=self.AT3WS.ausStand(ausS.welt,z);if(!wa){self.postMessage({art:'standFehler',grund:'Welt'});return}for(var q=0;q<wa.length;q++)ausS.auftraege.push(wa[q])}
  if(ausS&&ausS.weg){var wq=self.AT3WEGSTROM.ausStand(ausS.weg,z);if(!wq){self.postMessage({art:'standFehler',grund:'Weg'});return}for(var q2=0;q2<wq.length;q2++)ausS.auftraege.push(wq[q2])}
  if(ausS&&ausS.kar){karLaden();var kq=self.AT3KARREN.ausStand(ausS.kar,z);if(!kq){self.postMessage({art:'standFehler',grund:'Karren'});return}for(var q3=0;q3<kq.length;q3++)ausS.auftraege.push(kq[q3])}
  if(ausS&&ausS.per){var pq=self.AT3PERS.ausStand(ausS.per,z);if(!pq){self.postMessage({art:'standFehler',grund:'Personen'});return}for(var q4=0;q4<pq.length;q4++)ausS.auftraege.push(pq[q4])}   // G7
  if(ausS&&ausS.rei){var rq=self.AT3REISEN.ausStand(ausS.rei,z);if(!rq){self.postMessage({art:'standFehler',grund:'Reisen'});return}for(var q5=0;q5<rq.length;q5++)ausS.auftraege.push(rq[q5])}reiLetzt=-99;   // N13a
  warLetzt=-1;   // G6c   // G6b   // G4a: Welt aus dem Spielstand, Erde und Stücke neu aus dem Seed
  if(ausS)for(var j=0;j<ausS.auftraege.length;j++)V.auf(ausS.auftraege[j]);rwNull();selbst=fremd=verloren=gesamt=0;schuld=0;laeuft=true;modus='takt';letzt=performance.now();neuesBild=true;
  self.postMessage({art:'bereit',helfer:helfer.length});plane(0)}
 else if(d.art==='leute'&&d.frage==='tierhandel'){var THq=null;try{if(!self.AT3TIERHANDEL)importScripts('tierhandel.js'+self.location.search);THq=z&&z.gla?self.AT3TIERHANDEL.daten(z):null}catch(e){THq=null}self.postMessage({art:'leute',id:d.id,tierhandel:THq})}      // T6c: Tiere an Orte verkaufen oder schenken (Fenster an der Zwingerkarte)
 else if(d.art==='leute'&&d.frage==='parks'){if(!self.AT3PARKS)importScripts('parks.js'+self.location.search);self.postMessage({art:'leute',id:d.id,parks:z?self.AT3PARKS.kurz(z,d.platz):null})}      // N18a: Liste der Parks (und Prüfung eines Bauplatzes), höchstens 8 Einträge
 else if(d.art==='leute'&&(d.frage==='nachtziele'||d.frage==='nachthaus')){try{if(!self.AT3NACHTZIEL)importScripts('nachtziel.js'+self.location.search);self.AT3NACHTZIEL.anfrage(z,d).then(function(r){self.postMessage(r)})}catch(x){self.postMessage({art:'leute',id:d.id,fehler:String(x&&x.message||x)})}}      // NA2 für NA1: Ziele und Haus der Nachtarbeit
 else if(d.art==='leute'&&d.frage==='zugtier')self.postMessage({art:'leute',id:d.id,zug:self.AT3ZUGTIER&&z?self.AT3ZUGTIER.kurz(z,d.kid|0):null});      // T6b: Rind im Joch eines Karrens (Karrenkarte)
 else if(d.art==='leute'&&d.frage==='toten'){var tbu=self.AT3TOTENBUCH,tba=tbu&&z?tbu.daten(z,d):null;if(tba&&d.fans&&self.AT3TOTENFANS)tba.fans=self.AT3TOTENFANS.daten(z,d);self.postMessage({art:'leute',id:d.id,toten:tba})}      // TH0: Totenbuch (eine Etage, ein Grab oder eine Tafelseite)
 else if(d.art==='leute'&&d.frage==='barde')self.postMessage({art:'leute',id:d.id,barde:self.AT3BARDE&&z?self.AT3BARDE.daten(z):null});      // BD1: Meldungen, Topf und Schweigen für den Barden
 else if(d.art==='leute'&&d.frage==='rennen')self.postMessage({art:'leute',id:d.id,rennen:self.AT3RENNEN&&z&&z.pbt?self.AT3RENNEN.kurz(z):null});      // N12k2c1: Hunderennen für Karte und Objektkarte
 else if(d.art==='leute'&&d.frage==='halle'){var TB=self.AT3TOTENHALLEBETRIEB;if(!TB&&z&&z.kb&&z.kb.bauten.some(function(b){return b.id==='hall-of-dead'})){try{importScripts('totenhalle-betrieb.js'+(self.location&&self.location.search||''))}catch(e){}TB=self.AT3TOTENHALLEBETRIEB}self.postMessage({art:'leute',id:d.id,halle:TB&&z?TB.kurz(z):null})}      // N12k5c: Hall of the Fallen (Objektkarte, Gräber)
 else if(d.art==='leute'&&d.frage==='bad'){var BB=self.AT3BADBETRIEB;if(!BB&&z&&z.kb&&z.kb.bauten.some(function(b){return b.id==='arena-bath'||b.id==='massage'})){try{importScripts('bad-betrieb.js'+(self.location&&self.location.search||''))}catch(e){}BB=self.AT3BADBETRIEB}self.postMessage({art:'leute',id:d.id,bad:BB&&z?BB.kurz(z):null})}      // N12k4c1: Arena Baths und Oil & Massage (Objektkarte)
 else if(d.art==='leute'&&d.frage==='tierschau'){var TS=self.AT3TIERSCHAU;if(!TS&&z&&z.kb&&z.kb.bauten.some(function(b){return b.id==='menagerie'||b.id==='beastrium'})){try{importScripts('tierschau.js'+(self.location&&self.location.search||''))}catch(e){}TS=self.AT3TIERSCHAU}self.postMessage({art:'leute',id:d.id,tierschau:TS&&z?TS.kurz(z):null})}      // N12k3c2: Menagerie und Beastrium (Karte, Objektkarte)
 else if(d.art==='leute'&&d.frage==='parkgaeste')self.postMessage({art:'leute',id:d.id,parkgaeste:self.AT3PARKGAESTE&&self.AT3PARKGAESTE.diagnose?self.AT3PARKGAESTE.diagnose(z):null});      // SB23: Wegnetz und Zustände der Parkgäste (Test)
 else if(d.art==='leute'&&d.frage==='gerede'){var MGW=null;try{if(!self.AT3MARKTGEREDE)importScripts('marktgerede.js'+self.location.search);MGW=z&&self.AT3MARKTGEREDE?self.AT3MARKTGEREDE.gerede(z,d.nr|0):null}catch(x){MGW=null}self.postMessage({art:'leute',id:d.id,gerede:MGW})}      // MV8: was ein Besucher von daheim erzählen kann
 else if(d.art==='leute'&&d.frage==='parkkampf'){self.postMessage({art:'leute',id:d.id,kampf:self.AT3PARKKAMPF&&z?self.AT3PARKKAMPF.kurz(z):null})}      // N18b2: offener Kampf eines ruhenden Parks
 else if(d.art==='leute'&&d.frage==='grube'){self.postMessage({art:'leute',id:d.id,grube:self.AT3KAMPFGRUBEBETRIEB&&z&&z.pbt?self.AT3KAMPFGRUBEBETRIEB.kurz(z):null})}      // N12k1c: Kampfgrube (Objektkarte, Kämpfe für den Kampfkern)
 else if(d.art==='leute'&&d.frage==='fw'){self.postMessage({art:'leute',id:d.id,gast:self.AT3FREIWILLIGE&&z&&z.pbt?self.AT3FREIWILLIGE.gast(z,d.gid|0):null})}      // B19: Freiwilliger in der Gästekarte
 else if(d.art==='leute'&&d.frage==='show')self.postMessage({art:'leute',id:d.id,show:self.AT3THEATERSHOW&&z.pbt?self.AT3THEATERSHOW.kurz(z):null});      // N12i2a: Shows im Theater für die Objektkarte
 else if(d.art==='leute'&&d.frage==='stadtruf'){try{if(!self.AT3STADTRUF)importScripts('stadtruf.js'+self.location.search);self.AT3STADTRUF.mitNamen(z,d,function(){bauLaden();if(!self.AT3LEUTE)importScripts('stadtleute.js'+self.location.search);return self.AT3LEUTE}).then(function(r){r.art='leute';r.id=d.id;self.postMessage(r)})}catch(x){self.postMessage({art:'leute',id:d.id,fehler:String(x&&x.message||x)})}}      // D1: Ruf je Stadt, nur gelesen
 else if(d.art==='leute'){try{if(d.dwi)bauLaden();if(!self.AT3LEUTE)importScripts('stadtleute.js'+self.location.search);if(d.frage==='ledger'&&!self.AT3LEDGER)importScripts('crowdledger.js'+self.location.search);(d.frage==='ledger'?self.AT3LEDGER:self.AT3LEUTE).anfrage(z,d).then(function(r){self.postMessage(r)})}catch(x){self.postMessage({art:'leute',id:d.id,fehler:String(x&&x.message||x)})}}      // N14b1: frage 'ledger' → crowdledger.js. N9a: Leute eines Orts aus dem Seed (stadtleute.js)
 else if(d.art==='wildAn'){if(WILD_AUS)return;wildAn=!!d.an;if(wildAn){wildLaden();wildSenden(true)}}      // T1b: Wildtiere für die Karte an/aus
 else if(d.art==='tierProfil'){var tp=null;if(!WILD_AUS&&z){wildLaden();tp=self.AT3WILD.profil(z,+d.tier,self.AT3WG)}self.postMessage({art:'tierProfil',id:d.id,profil:tp})}      // T1b: Tierprofil auf Nachfrage
 else if(d.art==='lagerhalleDaten'){var lhd=null;try{if(!self.AT3LAGERHALLE)importScripts('lagerhalle.js'+self.location.search);lhd=z?self.AT3LAGERHALLE.frage(z,d.o):null}catch(x){lhd=null}self.postMessage({art:'lagerhalleDaten',id:d.id,daten:lhd})}      // LH1: Auskunft der Lagerhalle, liest nur
 else if(d.art==='lagerDaten'){var lgd=null;try{if(!self.AT3LAGER)importScripts('lagerhaus.js'+self.location.search);lgd=z?self.AT3LAGER.daten(z):null}catch(x){lgd=null}self.postMessage({art:'lagerDaten',id:d.id,daten:lgd})}      // LB3: Lagerhaus und Marktstand (lagerhaus.js), nur auf Nachfrage
 else if(d.art==='marktBesucher')self.postMessage({art:'marktBesucher',id:d.id,tick:z?z.tick:0,besucher:z&&z.mr&&self.AT3MARKTREISE?self.AT3MARKTREISE.marktBesucher(z):[]});      // MV1
 else if(d.art==='schaulustige')self.postMessage({art:'schaulustige',id:d.id,tick:z?z.tick:0,besucher:z&&z.mr&&self.AT3MARKTREISE?self.AT3MARKTREISE.schaulustige(z):[]});      // TD9
 else if(d.art==='ochsen'){var O2=null;try{if(!self.AT3OCHSENSTALL&&z&&z.gla&&(z.ost||(z.gla.wf&&z.gla.wf.tiere.some(function(t){return t&&t.art==='stier'}))))importScripts('ochsenstall.js'+self.location.search);O2=self.AT3OCHSENSTALL}catch(x){}self.postMessage({art:'ochsenAntwort',id:d.id,tick:z?z.tick:0,ochsen:O2&&z?O2.ochsen(z):null})}      // MV7a
 else if(d.art==='fuhren'){var F2=self.AT3FUHREN;self.postMessage({art:'fuhrenAntwort',id:d.id,tick:z?z.tick:0,fuhren:F2&&z?F2.fuhren(z):null})}      // MV2: fünf Karren
 else if(d.art==='fuhrZiele'){var zeigZ=function(L){var F3=self.AT3FUHREN;self.postMessage({art:'fuhrZiele',id:d.id,ziele:L&&F3?F3.ziele(z):[],grenzen:F3?F3.grenzen():null})};try{if(!self.AT3FUHREN)importScripts('fuhren.js'+self.location.search);self.AT3FUHREN.laden().then(function(){zeigZ(!!(z&&z.gla&&z.gla.platz))},function(){zeigZ(false)})}catch(x){zeigZ(false)}}      // MV2: wohin ein Karren fahren kann
 else if(d.art==='koepfeFrage'){var KP=self.AT3KOEPFE,zeigK=function(){self.postMessage({art:'koepfeAntwort',id:d.id,tick:z?z.tick:0,koepfe:KP&&z&&d.kopf==null?KP.koepfe(z):[],kopf:KP&&z&&d.kopf!=null?KP.kopf(z,d.kopf):null})};if(KP&&z&&z.kpf&&!KP.AUS)KP.laden().then(zeigK,zeigK);else zeigK()}      // MV13a: alle Köpfe oder die Karte eines Kriegers
 else if(d.art==='waffenstandDaten')self.postMessage({art:'waffenstandDaten',id:d.id,daten:z&&z.wv&&self.AT3STAND?self.AT3STAND.daten(z,d.o||{}):null});      // WK1: Ware, Kunden, Protokoll
 else if(d.art==='hunderennenDaten'){if(!self.AT3RENNTURNIER)try{importScripts('rennturnier.js'+self.location.search)}catch(e){}self.postMessage({art:'hunderennenDaten',id:d.id,daten:z&&z.gla&&self.AT3RENNTURNIER?self.AT3RENNTURNIER.stand(z):null})}      // HR2: nächstes Rennen, laufendes Turnier mit Tafel, offener Lauf
 else if(d.art==='tierturnierDaten'){if(!self.AT3TIERTURNIER)try{importScripts('tierturnier.js'+self.location.search)}catch(e){}self.postMessage({art:'tierturnierDaten',id:d.id,daten:z&&z.gla&&self.AT3TIERTURNIER?self.AT3TIERTURNIER.stand(z):null})}      // TK10: nächster Termin, laufendes Turnier, offener Kampf
 else if(d.art==='rennstallDaten'){if(!self.AT3RENNSTALL)try{importScripts('rennstall.js'+self.location.search)}catch(e){}self.postMessage({art:'rennstallDaten',id:d.id,daten:z&&z.gla&&self.AT3RENNSTALL?self.AT3RENNSTALL.daten(z,d.hund):null})}      // HR3: alle Hunde und Pläne, mit hund Plan, Buch und Sperre eines Hunds
 else if(d.art==='tierstallDaten'){if(!self.AT3TIERSTALL)try{importScripts('tierstall.js'+self.location.search)}catch(e){}self.postMessage({art:'tierstallDaten',id:d.id,daten:z&&z.gla&&self.AT3TIERSTALL?self.AT3TIERSTALL.daten(z,d.tier):null})}      // TK8: alle Tiere und Pläne, mit tier Plan, Buch und Sperre eines Tiers
 else if(d.art==='turnierDaten')self.postMessage({art:'turnierDaten',id:d.id,daten:z&&z.tr&&self.AT3ARENATURNIER?self.AT3ARENATURNIER.daten(z):null});      // TR1: offener Turnierkampf mit allen Kämpferdaten
 else if(d.art==='scoutDaten')self.postMessage({art:'scoutDaten',id:d.id,daten:z&&z.gla&&self.AT3SCOUT?(d.pid?self.AT3SCOUT.mann(z,d.pid):self.AT3SCOUT.blick(z)):null});      // TS2: Kaderblick, mit pid die Seite eines Manns
 else if(d.art==='scoutTun'){if(!self.AT3SCOUTTUN)try{importScripts('scouttun.js'+self.location.search)}catch(x){}self.postMessage({art:'scoutDaten',id:d.id,daten:z&&z.gla&&self.AT3SCOUTTUN?self.AT3SCOUTTUN.auskunft(z,d):null})}      // TS6: Umsetzer, d.was 'liste' (wahl) | 'faellig' | 'gehoert' (id, k) | 'fabian' | 'stand'; Antwort wie scoutDaten
 else if(d.art==='bogenDaten')self.postMessage({art:'bogenDaten',id:d.id,daten:z&&z.bs&&self.AT3BOGENTURNIER?self.AT3BOGENTURNIER.daten(z):null});      // BS5: Treffen mit Feld, Runden, Leiter und Schützen
 else if(d.art==='diebeDaten'){if(!self.AT3DIEBE)try{importScripts('diebe.js'+self.location.search)}catch(e){}self.postMessage({art:'diebeDaten',id:d.id,daten:z&&z.gla&&self.AT3DIEBE?self.AT3DIEBE.daten(z):null})}      // TD1: Plätze, Griffe, Regal, Sammelbuch und alle Männer mit Können
 else if(d.art==='schatzDaten'){if(!self.AT3SCHATZ&&!/[?&]sc2?=0(?![0-9])/.test(self.location.search))try{importScripts('schatz.js'+self.location.search)}catch(e){}var SCD=self.AT3SCHATZ;self.postMessage({art:'schatzDaten',id:d.id,daten:SCD&&z?SCD.bild(z):null})}      // SC2: Bild der Schatzkammer, liest nur; null mit ?sc=0
 else if(d.art==='kassenbuchDaten'){var FB=self.AT3KASSENBUCH;self.postMessage({art:'kassenbuchDaten',id:d.id,daten:FB&&z?d.o&&d.o.was==='einfaelle'?K.einfaelle(z,d.o):d.o&&d.o.was==='tipps'?K.tipps(z)/* FI12 */:FB.frage(z,d.o):null})}      // FI1: liest nur
 else if(d.art==='termineDaten'){if(!self.AT3TERMINE)try{importScripts('termine.js'+self.location.search)}catch(e){}var TM=self.AT3TERMINE,tm=null;try{tm=TM&&!TM.AUS&&z&&z.gla?{tag:Math.floor(z.tick/12000),liste:TM.liste(z,d.von,d.tage),briefe:TM.briefe(z),zuege:TM.zuege(z)}:null}catch(e){}self.postMessage({art:'termineDaten',id:d.id,daten:tm})}      // MA2: gemeinsamer Terminkalender (termine.js), liest nur, lädt erst bei der ersten Frage
 else if(d.art==='komiteeDaten'){var KO=self.AT3KOMITEE;self.postMessage({art:'komiteeDaten',id:d.id,daten:KO&&z?KO.daten(z,d.was,d.wen):null})}      // KO2: Vortrag, Stand oder Archiv, liest nur
 else if(d.art==='malerDaten'){if(!self.AT3MALER)try{importScripts('maler.js'+self.location.search)}catch(e){}self.postMessage({art:'malerDaten',id:d.id,daten:z&&z.gla&&self.AT3MALER?self.AT3MALER.daten(z):null})}      // ML1: Staffeleien, Zaun, Album und alle Männer mit Können und Potenzial
 else if(d.art==='schmiedDaten')self.postMessage({art:'schmiedDaten',id:d.id,daten:z&&z.smi&&self.AT3SCHMIED?self.AT3SCHMIED.daten(z):null});      // WS2: Auslage, Können, Rezepte
 else if(d.art==='berichtDaten'){var tbd=null;try{tbd=z&&!TBR_AUS?berichtLaden().daten(z):null}catch(x){tbd=null}self.postMessage({art:'berichtDaten',id:d.id,daten:tbd})}      // LB2: Anschlagtafel, nur auf Nachfrage
 else if(d.art==='glaDaten'&&d.wo&&d.wo.trophaeen){var TRO=self.AT3TROPHAEEN;if(!TRO)try{importScripts('trophaeen.js'+self.location.search);TRO=self.AT3TROPHAEEN}catch(e){}self.postMessage({art:'glaDaten',id:d.id,daten:TRO?TRO.daten(z):null})}      // BO1: Trophäen im Lager und am Mann
 else if(d.art==='glaDaten'){self.postMessage({art:'glaDaten',id:d.id,daten:self.AT3GLAD&&z.gla?self.AT3GLAD.daten(z,d.wo||{}):null})}      // G9c1: volle 1.0-Daten (Karte G9c2, Kampf G9d)
 else if(d.art==='strasseInfo'){var sri=z&&z.rei&&z.rei.sr&&self.AT3STRASSENRANG;self.postMessage({art:'strasseInfo',id:d.id,info:sri?sri.info(z,d.k|0):null})}   // N15d3: Verkehr einer Straße beim Antippen
 else if(d.art==='reiseOrt'){var ro=z&&z.rei&&self.AT3REISEGRUND;self.postMessage({art:'reiseOrt',id:d.id,k:d.k,tick:z?z.tick:0,an:!!(ro&&z.rei.gr),zahlen:ro?self.AT3REISEGRUND.zahlen(z,d.k|0):null,handel:ro&&self.AT3REISEGRUND.handelOrt?self.AT3REISEGRUND.handelOrt(z,d.k|0,12):null,soldaten:z&&z.rei&&z.rei.so&&self.AT3SOLDATEN?self.AT3SOLDATEN.zahlen(z,d.k|0):null})}   // N13b: Reisende eines Orts (weg, zu Gast, im Kommen); N15b2a: Händler mit Schlüssel für die Ladung
 else if(d.art==='verkehr'){var vr=null;if(!VK_AUS&&z&&(z.rei&&self.AT3REISEN&&self.AT3REISEN.netz()||z.gla&&z.gla.ang&&z.gla.ang.zug.length)){/* N10b2b2: eigene Trupps auch ohne Reisen */if(!self.AT3VERKEHR)importScripts('verkehr.js'+self.location.search);if(!self.AT3HERRSCHAFT)importScripts('herrschaften.js'+self.location.search);vr=self.AT3VERKEHR.frage(z,+d.x0||0,+d.w||0,+d.y0||0,+d.y1||0,z.tick)}var vb=vr?vr.buf:new Int32Array(1);self.postMessage({art:'verkehr',id:d.id,tick:z?z.tick:0,tempo:z?z.tempo:0,aus:VK_AUS,zuGross:!!(vr&&vr.zuGross),voll:!!(vr&&vr.voll),zellen:vr?vr.zellen:0,arbeit:vr?vr.arbeit:0,reich:vr&&vr.reich||null,buf:vb},[vb.buffer])}   // N13d1: Reisen im Kartenausschnitt (verkehr.js)
 else if(d.art==='verkehrInfo'){var vi=null;if(!VK_AUS&&z&&z.rei&&self.AT3REISEN){if(!self.AT3VERKEHR)importScripts('verkehr.js'+self.location.search);if(!self.AT3ORTSNAMEN)importScripts('ortsnamen.js'+self.location.search);vi=self.AT3VERKEHR.info(z,d.platz|0,d.kenn|0)}self.postMessage({art:'verkehrInfo',id:d.id,info:vi})}   // N13d1: Auskunft beim Antippen
 else if(d.art==='reiseInfo'){var ri=z&&z.rei&&self.AT3REISEN,L=[];if(ri)for(var k=0;k<(d.plaetze||[]).length&&k<256;k++)L.push(self.AT3REISEN.lage(z,d.plaetze[k]|0,z.tick));self.postMessage({art:'reiseInfo',id:d.id,tick:z?z.tick:0,st:ri?self.AT3REISEN.zaehler(z):null,lage:L})}   // N13a
 else if(d.art==='befehl'&&d.befehl==='bognerKauf'){var fb=bogKauf(d.nr,d.wert);if(fb)self.postMessage({art:'abgelehnt',nr:d.nr,grund:fb});      // SL3: Bogner-Laden
  if(z&&modus==='takt'&&(z.tempo===0||!sichtbar)){anw();version();neuesBild=true;letzt=performance.now();senden();bauSenden();warSenden();glaSenden();if(z.tempo>0&&sichtbar)plane(0)}}
 else if(d.art==='befehl'){if(K.TIE_ARTEN[d.befehl])tieLaden();if(K.REI_ARTEN[d.befehl]){if(REI_AUS||(RG_AUS&&d.befehl==='reiseGruende')||(SO_AUS&&d.befehl==='soldaten')){self.postMessage({art:'abgelehnt',nr:d.nr,grund:REI_AUS?'n13a=0':d.befehl==='soldaten'?'n13c=0':'n13b=0'});return}reiLaden()}if(K.RW_ARTEN[d.befehl])rwLaden();if(K.WS_ARTEN[d.befehl]){wsLaden();if(d.befehl==='weltseed')wsNull()}if(K.BAU_ARTEN[d.befehl]||K.BRU_ARTEN[d.befehl]||(K.KB_ARTEN&&K.KB_ARTEN[d.befehl])||(K.LUP_ARTEN&&K.LUP_ARTEN[d.befehl]))bauLaden();if(d.befehl==='dwi'||(K.HEB_ARTEN&&K.HEB_ARTEN[d.befehl]))bauLaden();if(K.GEL_ARTEN[d.befehl])gelLaden();if(K.WEG_ARTEN[d.befehl])wegLaden();if(K.WAR_ARTEN[d.befehl])warLaden();var f=K.befehl(z,{nr:d.nr,art:d.befehl,wert:d.wert});
  if(f){self.postMessage({art:'abgelehnt',nr:d.nr,grund:f});return}
  if(modus==='takt'&&(z.tempo===0||!sichtbar)){anw();version();neuesBild=true;letzt=performance.now();senden();bauSenden();gelSenden();warSenden();glaSenden();if(z.tempo>0&&sichtbar)plane(0)}}
 else if(d.art==='puffer'){if(puffer.length<3)puffer.push(d.buf);if(neuesBild&&modus==='takt')senden()}
 else if(d.art==='sichtbar'){sichtbar=!!d.an;letzt=performance.now();schuld=0;if(sichtbar&&modus==='takt')plane(0)}
 else if(d.art==='stand'){var t1=performance.now(),st=K.stand(z),SP=null,roh=null;if(d.pack){try{if(!self.AT3STANDPACK)importScripts('standpack.js'+self.location.search);SP=self.AT3STANDPACK;roh=SP.zerlegen(st)}catch(x){roh=null}}if(roh){var aw={art:'stand',id:d.id,tick:z.tick,abdruck:K.abdruck(z),ganz:st.ganz,roh:roh.length,ms:performance.now()-t1};SP.packen(roh).then(function(p){aw.pack=p;aw.packMs=performance.now()-t1;self.postMessage(aw,[p.bytes.buffer])},function(){aw.stand=st;self.postMessage(aw)})}else self.postMessage({art:'stand',id:d.id,stand:st,tick:z.tick,abdruck:K.abdruck(z),ms:performance.now()-t1})}   // G3: an einer Tickgrenze (Nachrichten kommen nur zwischen Ticks an); SB9: mit pack gepackt im Weltkern (standpack.js), sonst wie bisher
 else if(d.art==='bauPruefen'){bauLaden();var pr=self.AT3BAU.ARTEN.bauWeg(d.wert)?self.AT3BAU.pruefenWeg(z,d.wert):self.AT3BAU.ARTEN.bauWaende(d.wert)?self.AT3BAU.pruefenWaende(z,d.wert):self.AT3BAU.ARTEN.bauBoden(d.wert)||self.AT3BAU.ARTEN.bauEntfernen(d.wert)?(d.wert.art?self.AT3BAU.pruefen(z,d.wert):{ok:true}):{ok:false,grund:'invalid'};self.postMessage({art:'bauPruefen',id:d.id,erg:pr})}   // G5b: Vorschau beim Ziehen (nichts ändert sich)
 else if(d.art==='gelPruefen'){gelLaden();self.postMessage({art:'gelPruefen',id:d.id,erg:self.AT3GELM.pruefen(z,d.wert)})}   // N11a1: Vorschau (nichts ändert sich)
 else if(d.art==='bruPruefen'){bauLaden();self.postMessage({art:'bruPruefen',id:d.id,erg:d.wert?self.AT3BRU.pruefen(z,d.wert):null,anfang:d.anfang?self.AT3BRU.anfang(z,d.anfang.x,d.anfang.y):null,stueck:d.anfang?self.AT3BRU.info(z,d.anfang.x,d.anfang.y):null})}      // N11b3b: auch nur Anfang und angetipptes Stück   // N11b2: Geisterstück (nichts ändert sich), für N11b3
 else if(d.art==='pfadsinn')pfadsinn(d);   // N12c2a: Plan gegen die Wegregeln prüfen (nichts ändert sich)
 else if(d.art==='parkgrundriss')parkgrundriss(d);   // N12d: Baupaket für die Parkfläche suchen (nichts ändert sich)
 else if(d.art==='lastpark'){if(!self.AT3LASTPARK)importScripts('lastpark.js'+self.location.search);self.AT3LASTPARK.anfrage(z,d,{bauLaden:bauLaden,nachBau:function(){version();neuesBild=true;bauSenden()}})}   // N12e0a: Riesenpark als Probewelt (nur ?nosave&lasttest)
 else if(d.art==='masterplan')masterplan(d);
 else if(d.art==='masterpark'){if(!self.AT3MPARK)importScripts('masterpark.js'+self.location.search);self.AT3MPARK.anfrage(z,d,{bauLaden:bauLaden})}   // N12d2c1: Masterplan im echten Park mit Erfolgsprüfung (neu nur bei Geländeänderung)
 else if(d.art==='komplett'){if(!self.AT3KOMPLETT)importScripts('komplettbau.js'+self.location.search);self.AT3KOMPLETT.anfrage(z,d,{bauLaden:bauLaden})}   // N12e1: Plan der ersten Stufe für den Komplettbau (nichts ändert sich)   // N12d2a: Masterplan in Ausbaustufen (einmal je Gelände, nichts ändert sich)
 else if(d.art==='anschluss'){bauLaden();var q2=self.location.search;if(!self.AT3REGELN)importScripts('gebaeuderegeln.js'+q2);if(!self.AT3ANSCHLUSS)importScripts('anschlussplan.js'+q2);self.AT3ANSCHLUSS.anfrage(z,d)}   // N12gb: Anschluss der Anlage vorschlagen (nichts ändert sich)
 else if(d.art==='einflussRand'){bauLaden();if(!self.AT3EINFLUSSBAU)importScripts('einflussbau.js'+self.location.search);self.AT3EINFLUSSBAU.anfrage(z,d)}   // N17b: Rand des Einflussbereichs für die Karte (nur wenn sich etwas geändert hat)
 else if(d.art==='versetzPruefen'){if(!self.AT3VERSETZP)importScripts('versetzpruefen.js'+self.location.search);self.AT3VERSETZP.anfrage(z,d)}   // N12gbb: passt die aufgehobene Arena bzw. das Häuschen hier hin? (nichts ändert sich)
 else if(d.art==='einzel'){if(!self.AT3EINZELBAU)importScripts('einzelbau.js'+self.location.search);self.AT3EINZELBAU.anfrage(z,d,{bauLaden:bauLaden})}   // N12fb: Standort für ein einzelnes Gebäude aus dem Parkbericht (nichts ändert sich)
 else if(d.art==='abdruck'){self.postMessage({art:'abdruck',id:d.id,wert:K.abdruck(z),tick:z.tick,version:z.version})}
 else if(d.art==='rwBild'){bild=d.buf}
 else if(d.art==='wsAn'){wsAn=!!d.an;wsNurErde=!!d.nurErde;wsErdGen=-1;if(wsAn&&z.wg){z.wg.frisch=Array.from(z.wg.stuecke.keys());wsSenden()}}   // G4a: nurErde = Spielkarte (rechnet ihre Stücke im Bildkern selbst)
 else if(d.art==='wsPuffer'){if(wsPool.length<8)wsPool.push(d.buf)}
 else if(d.art==='rwStand'){var t0=performance.now(),st=z.rw?self.AT3RW.stand(z.rw):null;self.postMessage({art:'rwStand',id:d.id,stand:st,ms:performance.now()-t0,bytes:z.rw?self.AT3RW.bytes(z.rw)+z.e.byteLength:z.e.byteLength})}
 else if(d.art==='lauf'){if(d.befehle.some(function(b){return K.RW_ARTEN[b.art]}))rwLaden();if(d.befehle.some(function(b){return K.WS_ARTEN[b.art]})){wsLaden();wsNull()}if(d.befehle.some(function(b){return K.BAU_ARTEN[b.art]||K.BRU_ARTEN[b.art]||(K.KB_ARTEN&&K.KB_ARTEN[b.art])}))bauLaden();if(d.befehle.some(function(b){return K.GEL_ARTEN[b.art]}))gelLaden();if(d.befehle.some(function(b){return K.WAR_ARTEN[b.art]}))warLaden();if(d.befehle.some(function(b){return K.REI_ARTEN[b.art]}))reiLaden();if(d.befehle.some(function(b){return K.TIE_ARTEN[b.art]}))tieLaden();rwNull();if(timer!=null){clearTimeout(timer);timer=null}z=K.neu(d.seed>>>0,V.version()+1);version();selbst=fremd=0;wartet=false;
  lauf={id:d.id,befehle:d.befehle.slice().sort(function(a,b){return a.tick-b.tick}),bis:d.bis,i:0,s:0,nr:0,t0:performance.now()};modus='lauf';laufen()}
 else if(d.art==='testAusfall'){throw new Error('Probe-Ausfall im Weltkern')}};
