// WAS DIE DATEI TUT: Gladiatoren und Sklavenmarkt im Weltkern von Arena Theory 3.0 (Schritt G9c1). Jede Person ist ein Gladiator mit den Daten aus 1.0,
// einem benannten Herkunftsort und einem Geburtsort aus dem Weltnetz. Fester Marktstand am Startplatz, jeden Spieltag 5 Kandidaten, Kaufen für 100 Gold.
// Entscheidungen Thomas (17.11.2026): Gladiatoren bekommt man wie in 1.0 vom Sklavenmarkt, GENAU so ausgewürfelt wie in 1.0 (1:1). Alle Personen sind
// Gladiatoren, auch die 5 vom Start. Aufgaben teilt vorerst die Automatik ein. Alles im Spiel englisch.
// Würfeln: NICHT hier. Der Weltkern rechnet nur ganze Zahlen und kennt 1.0 nicht. Er meldet „braucht“ (Spieltag, Zahl der Startpersonen ohne Daten); das Spiel
// lässt den Kampfkern (kampfkern.js, unverändertes 1.0) würfeln, genau wie trader.js stock(): makeGladiator(0), danach special.roll, und schickt das Ergebnis mit
// dem Befehl glaLot zurück. Die Daten (g) liegen hier unverändert und undurchsucht im Zustand und im Spielstand (1.0-Format, für den Kampf in G9d).
// Herkunft (Thomas 16.11.2026): Beim Einschalten werden die 8 nächsten benannten Orte um den Startplatz gemerkt (Dorf, Stadt, Hafen; Namen aus ortsnamen.js).
// Jeder Gladiator bekommt daraus einen Herkunftsort (näher = häufiger, aus dem Strom „wirtschaft“) und einen Geburtsort (meist derselbe, sonst ein Nachbarort).
// Kaufen: Befehl glaKauf {i}: Kandidat i des heutigen Tags, 100 Gold aus der Baukasse (wie 1.0 PRICE), neue Person am Marktstand. Ein neuer Tag bringt 5 neue,
// Unverkaufte gehen (wie 1.0). Einschalten: Befehl „gladiatoren {an:1}“ (das Spiel schickt ihn nach „wirtschaft“ und für ältere Stände beim Laden).
// G9d3 Heilung (Thomas 17.11.2026: „Heilen wie 1.0, schonen“): Ein neuer Spieltag meldet „heil“ (Tag, Zahl der Tage seit der letzten Heilung, höchstens 30). Das Spiel
// lässt den Kampfkern die 1.0-Heilung rechnen (KK.heile: unveränderter Tageswechsel aus data.js) und schickt glaHeil {tag, liste:[{pid, gv, g, hp, ruht}]}. Übernommen
// wird nur, wenn gv (Datenstand des Gladiators, wächst bei jedem Kampf und jeder Heilung) noch passt. hp (Gesundheit 0–100) macht leicht Verletzte langsamer,
// ruht = schwer verletzt: keine Arbeit, liegt in der Unterkunft (personen.js).
// K0 Medicus (Thomas 18.11.2026: „Medicus als Gebäude“, Stufen und Kosten wie 1.0, keine Automatik): fester Platz md (erstes begehbares Feld ab 3 Felder
// westlich des Startplatzes, nicht auf Marktstand oder Arena). Befehl glaBehandle {pid, gv, tier 1–3, kosten, g, hp, ruht}: Das Spiel lässt den Kampfkern
// die Behandlung wie 1.0 rechnen (KK.behandle: unverändertes treat() aus data.js, Kosten medicalCost) und schickt das Ergebnis; hier nur Gold, Datenstand, Übernahme.
// UG5a Klassenwahl (UNTERGRUND_FAHRPLAN.md): Befehl glaKlasse {pid, klasse:'Soldat'|'Fernkämpfer'|'Assassine'} wie 1.0 setClass (scout.js): nur g.role ändert sich, unpassende
// Ausrüstung geht in die Waffenkammer (ausruestung.js ablegen), neue gibt der Verwalter zur nächsten Spielstunde aus. Quittung a.klq {n, id, klasse, ok, grund, ab} nur im Speicher,
// in der Meldung als kl; nicht in a.meld, weil Marktkarte und Tagesbericht dort Käufe lesen. Notausschalter ?ug5a=0 oder ?ug=0.
// UG5b Selbst einteilen: Befehl glaTraining {pid, bereiche:[0 bis 2 Kennungen aus kellerplan.js]}, leer = Auto. Setzt das Feld tb (kellerplan.js befehl), gilt ab dem nächsten
// Abschnitt (45 Spielminuten). Quittung a.trq {n, id, bereiche, ok, grund} wie oben, in der Meldung tr. Wunden, Reisen und Kämpfe halten den Befehl nicht auf, er wartet. ?ug5b=0.
// NA5 Nachtarbeit: Feld g.na = [s, l, k, f] in Zehnteln (nachtlernen.js, optional), Frage nachtkoennen {pid}, Übungsbereiche der Nachtschule als Befehl. ?na=0, ?na5=0.
// Kerne: nur Weltkern; Kosten je Tick ein Vergleich, alles andere nur bei einem Befehl oder einmal je Spieltag. Hängt nicht von der Weltgröße ab.
(function(root){
'use strict';
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function KET(){return root.AT3KETTEN||(typeof module!=='undefined'&&module.exports?require('./ketten.js'):null)}
function WG(){return root.AT3WG||(typeof module!=='undefined'&&module.exports?require('./weltgen.js'):null)}
function AR(){return root.AT3ARENA||(typeof module!=='undefined'&&module.exports?require('./arena.js'):null)}
function HZ(){var h=root.AT3HATZZUG||(typeof module!=='undefined'&&module.exports?require('./hatzzug.js'):null);return h&&!h.AUS?h:null}      // N10c2b1: Meute läuft hin
function FUH(){return root.AT3FUHREN||(typeof module!=='undefined'&&module.exports?require('./fuhren.js'):null)}      // MV2: Zieher der Karren sind fort
function ANG(){var a=root.AT3ANGRIFFZUG||(typeof module!=='undefined'&&module.exports?require('./angriffzug.js'):null);return a&&!a.AUS?a:null}      // N10b2: Angriff im Spiel
function TU(){if(root.AT3PARKTURNIER)return root.AT3PARKTURNIER;if(typeof module!=='undefined'&&module.exports)return require('./parkturnier.js');if(typeof root.importScripts==='function'){try{root.importScripts('parkturnier.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3PARKTURNIER||null}      // N18c4
function FA(){if(root.AT3FREMDARENA)return root.AT3FREMDARENA;if(typeof module!=='undefined'&&module.exports)return require('./fremdarena.js');if(typeof root.importScripts==='function'){try{root.importScripts('fremdarena.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3FREMDARENA||null}      // N18c5a: Antreten in fremden Arenen
function HF(){var h=root.AT3HUNDFANG||(typeof module!=='undefined'&&module.exports?require('./hundfang.js'):null);return h&&!h.AUS?h:null}      // N10c2b2c: Hunde fangen
function WF(){var h=root.AT3WILDFANG||(typeof module!=='undefined'&&module.exports?require('./wildfang.js'):null);return h&&!h.AUS?h:null}      // T3a: Wildfang am Zwinger
// WL3: Bande an der Straße (Spielstand a.wl), geladen erst mit dem ersten Befehl oder einem Stand damit
// BT2: Tiertraining (Spielstand a.bt), geladen erst mit dem ersten Befehl, der ersten Frage oder einem Stand damit
function BTT(){if(root.AT3TIERTRAINING)return root.AT3TIERTRAINING;if(typeof module!=='undefined'&&module.exports)return require('./tiertraining.js');if(typeof root.importScripts==='function'){try{root.importScripts('tiertraining.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3TIERTRAINING||null}
// HU2: Hahnenhof (Spielstand a.hu), geladen erst mit dem ersten Befehl, der ersten Frage oder einem Stand damit
function HUH(){if(root.AT3HAHNHOF)return root.AT3HAHNHOF;if(typeof module!=='undefined'&&module.exports)return require('./hahn/hahnhof.js');if(typeof root.importScripts==='function'){try{root.importScripts('hahn/hahnhof.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3HAHNHOF||null}
function ALB(){if(root.AT3TIERALBUM)return root.AT3TIERALBUM;if(typeof module!=='undefined'&&module.exports)return require('./tieralbum.js');if(!ALB_V&&typeof root.importScripts==='function'){ALB_V=true;try{root.importScripts('tieralbum.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3TIERALBUM||null}var ALB_V=false;      // CE1: Tieralbum (z.gla.ce)
function WLG(){if(root.AT3WEGELAGER)return root.AT3WEGELAGER;if(typeof module!=='undefined'&&module.exports)return require('./wegelager.js');if(typeof root.importScripts==='function'){try{root.importScripts('wegelager.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3WEGELAGER||null}
// RZ1: Raubzug (Spielstand a.rz), geladen erst mit dem ersten Befehl oder einem Stand damit
function RZG(){if(root.AT3RAUBZUG)return root.AT3RAUBZUG;if(typeof module!=='undefined'&&module.exports)return require('./raubzug.js');if(typeof root.importScripts==='function'){try{root.importScripts('raubzug.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3RAUBZUG||null}
// NA2: Einsatz der Nachtarbeit (Spielstand a.na), geladen erst mit dem ersten Befehl oder einem Stand damit
function MAL(){return root.AT3MALER||(typeof module!=='undefined'&&module.exports?require('./maler.js'):null)}      // ML1: Maler am Markt (z.ml), kern.js hat die Datei dann schon geladen
function DIE(){return root.AT3DIEBE||(typeof module!=='undefined'&&module.exports?require('./diebe.js'):null)}      // TD1: Taschendiebe (z.td)
function malBleibt(alt,g){return alt&&alt.mal&&MAL()?MAL().behalte(alt,g):g}      // ML1: Heilung rechnet mit einer Abschrift, inzwischen Gelerntes geht nicht verloren
function NAZ(){if(root.AT3NACHTZUG)return root.AT3NACHTZUG;if(typeof module!=='undefined'&&module.exports)return require('./nachtzug.js');if(typeof root.importScripts==='function'){try{root.importScripts('nachtzug.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3NACHTZUG||null}
function NPF(){if(root.AT3NACHTPFAD)return root.AT3NACHTPFAD;if(typeof module!=='undefined'&&module.exports)return require('./nachtpfad.js');if(typeof root.importScripts==='function'){try{root.importScripts('nachtpfad.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3NACHTPFAD||null}      // NA9b
function WKA(){if(root.AT3WEGKARTE)return root.AT3WEGKARTE;if(typeof module!=='undefined'&&module.exports)return require('./wegkarte.js');if(typeof root.importScripts==='function'){try{root.importScripts('wegkarte.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3WEGKARTE||null}      // WL6: Fragen der Karte (Straßen, Vorschau, Lage)
// TF3a: Suchtrupp mit Ochsenkarren (Spielstand a.su), geladen erst mit der ersten Frage, dem ersten Befehl oder einem Stand damit
function SUT(){if(root.AT3SUCHTRUPP)return root.AT3SUCHTRUPP;if(typeof module!=='undefined'&&module.exports)return require('./suchtrupp.js');if(typeof root.importScripts==='function'){try{root.importScripts('suchtrupp.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3SUCHTRUPP||null}
function BMS(){var h=root.AT3BEAST||(typeof module!=='undefined'&&module.exports?require('./beastmaster.js'):null);return h&&!h.AUS?h:null}      // T3c: Beastmaster-Mission
function WAF(){if(!root.AT3WAFFEN&&typeof module!=='undefined'&&module.exports)return require('./waffen.js');if(!root.AT3WAFFEN&&typeof root.importScripts==='function'){try{root.importScripts('waffen.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3WAFFEN||null}      // WS0: jede Waffe ein eigenes Stück
function SMI(){return root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null)}      // WS9b: Helfer in der Schmiede; mit z.smi hat kern.js die Datei schon geladen
function KAM(){if(!root.AT3KAMMER&&typeof module!=='undefined'&&module.exports)return require('./waffenkammer.js');if(!root.AT3KAMMER&&typeof root.importScripts==='function'){try{root.importScripts('waffenkammer.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3KAMMER||null}      // WK0: Ordnung in der Waffenkammer (Regale, Seiten, Vitrinen), nur Auskunft
function RUE(){if(!root.AT3RUEST&&typeof module!=='undefined'&&module.exports)return require('./ausruestung.js');if(!root.AT3RUEST&&typeof root.importScripts==='function'&&!/[?&]b6=0/.test(root.location&&root.location.search||'')){try{root.importScripts('ausruestung.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3RUEST||null}      // B6: Waffen und Rüstung vom Markt
// B4: Ludus-Gebäude (ludusbauten.js, erst geladen, wenn ein Park steht): Infirmary heilt mit, Cells halten Unverkaufte zurück
function LB(z){if(root.AT3LUDUSB)return root.AT3LUDUSB;if(typeof module!=='undefined'&&module.exports)return require('./ludusbauten.js');if(z&&!z.kb&&!z.prk)return null;
 if(typeof root.importScripts==='function'){try{root.importScripts('ludusbauten.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3LUDUSB||null}
function VZM(){if(/[?&]n15e4c=0/.test(root.location&&root.location.search||''))return null;if(root.AT3VICEZELT)return root.AT3VICEZELT;if(typeof module!=='undefined'&&module.exports)return require('./vicezelt.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('vicezelt.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3VICEZELT||null}      // N15e4c: Vice Tent und Mutmacher
function ASS(){if(!root.AT3ASSESS&&typeof module!=='undefined'&&module.exports)return require('./assessment.js');if(!root.AT3ASSESS&&typeof root.importScripts==='function'){try{root.importScripts('assessment.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ASSESS||null}      // KH2: Fragezeichen für neu Gekaufte
function EIN(){if(!root.AT3EINGRIFF&&typeof module!=='undefined'&&module.exports)return require('./eingriff.js');if(!root.AT3EINGRIFF&&typeof root.importScripts==='function'){try{root.importScripts('eingriff.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3EINGRIFF||null}      // KH3: Stuhl, Operation, Annähen, geladen erst mit der ersten Frage
function RUHE(z,id){var k=root.AT3KH||(typeof module!=='undefined'&&module.exports?require('./krankenhaus.js'):null);return !!k&&k.bettruhe(z,id)>0}      // KH3: Bettruhe nach einem Eingriff
function ON(){return root.AT3ORTSNAMEN||(typeof module!=='undefined'&&module.exports?require('./ortsnamen.js'):null)}
var MED_MAX=1e6, STAND=1, HEIL_MAX=30, PREIS=100, LOT=5, ORTE=8, GLEICH=70, TAG=12000, MAX_G=4096, WX=64*9600;   // PREIS, LOT wie trader.js (1.0); GLEICH: % Geburtsort = Herkunftsort (Vorschlag)
var ART=['','dorf','stadt','hafen','hafen'];   // Ortsart im Weltnetz: 1 Dorf, 2 Stadt, 3 Hafendorf, 4 Hafenstadt
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function wuerfel(z){var v=z.zufall[1];v^=v<<13;v>>>=0;v^=v>>>17;v^=v<<5;v>>>=0;z.zufall[1]=v||1;return v}      // Strom „wirtschaft“ (wie ketten.js)
function tag(z){return Math.floor(z.tick/TAG)}

// ── Orte: die ORTE nächsten benannten Orte (Erdzellen im Umkreis 3, wie startplatz.js naechsterOrt) ──
function orteUm(z,x,y,R,ANZ){R=R||3;ANZ=ANZ||ORTE;var w=z.wg,G=WG(),N=ON();if(!w||!w.ans||!w.ans.ort||!G)return[];var A=w.ans,GW=G.GW,GH=G.GH,ZF=G.ZF,zx=Math.floor(x/ZF),zy=Math.floor(y/ZF),L=[];
 for(var v=-R;v<=R;v++)for(var u=-R;u<=R;u++){var X=((zx+u)%GW+GW)%GW,Y=zy+v;if(Y<0||Y>=GH)continue;var i=Y*GW+X,a=A.ort[i]&15;if(!a||a>4)continue;
  var p=G.ortPunkt(w.seed>>>0,A,X,Y),ox=p[0]+(zx+u-X)*ZF,e=(ox-x)*(ox-x)+(p[1]-y)*(p[1]-y);L.push([i,a,um(p[0]),p[1],e,N?N.name(w.seed>>>0,i,a,A.vk):'']);}
 L.sort(function(a,b){return a[4]-b[4]||a[0]-b[0]});return L.slice(0,ANZ).map(function(o){return[o[0],o[1],o[2],o[3],o[5]]})}
function ort(o){return{art:ART[o[1]],ortId:o[0],name:o[4],x:o[2],y:o[3]}}
// Herkunft: Ort k mit Gewicht ORTE-k (der nächste 8×, der fernste 1×); Geburtsort GLEICH % derselbe, sonst ein anderer der Liste
function herkunft(z,a){var O=a.orte;if(!O.length)return null;var n=O.length,s=n*(n+1)/2,r=wuerfel(z)%s,k=0;while(r>=n-k){r-=n-k;k++}
 var b=k;if(n>1&&wuerfel(z)%100>=GLEICH){b=wuerfel(z)%(n-1);if(b>=k)b++}
 var h=ort(O[k]),gb=ort(O[b]);return{her:{art:h.art,ortId:h.ortId,name:h.name},geb:{ortId:gb.ortId,name:gb.name,x:gb.x,y:gb.y}}}

// ── Marktstand: erstes begehbares Feld ab 3 Felder östlich des Startplatzes (Spirale bis 6), sonst der Startplatz selbst ──
function standFeld(z,x,y){var P=PERS();for(var r=0;r<=6;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
  var X=um(x+3+dx),Y=y-1+dy;if(P&&P.gangbar(z,X,Y))return[X,Y]}
 return[x,y]}

function neu(z){var s=z.war;return{zaehler:1,mx:0,my:0,orte:[],tag:-1,frage:-1,lot:[],per:{},verkauft:0,meld:[],sx:s?s.sx:0,sy:s?s.sy:0,platz:false,hl:-1}}
function start(z){if(z.gla||!z.war||!z.per)return;z.gla=neu(z)}
// Platz und Orte erst, wenn die Kartenstücke um den Start da sind (sonst ist kein Feld begehbar): einmal versuchen je Sekunde, nach 10 s den Startplatz nehmen
function platz(z,a){if(a.platz)return;if(z.tick%20)return;var s=standFeld(z,a.sx,a.sy);if(s[0]===a.sx&&s[1]===a.sy&&(a.versuche=(a.versuche|0)+1)<10)return;
 a.mx=s[0];a.my=s[1];a.orte=orteUm(z,a.sx,a.sy);a.platz=true;a.zaehler++}
function schritt(z){var a=z.gla;if(!a)return;platz(z,a);if(!a.platz)return;var d=tag(z);
 if(a.tag!==d&&a.frage!==d){a.frage=d;a.zaehler++}
 if(a.hl<0){a.hl=d;a.zaehler++}else if(a.hl<d&&a.hf!==d){a.hf=d;a.zaehler++}      // G9d3: Heilung fällig (einmal melden)
 AR().schritt(z);medPlatz(z,a);bhPlatz(z,a);bhSperren(z,a);ludPlatz(z,a);zgPlatz(z,a);zgSperren(z,a);if(ANG())ANG().schritt(z);if(FA())FA().schritt(z);if(HZ())HZ().schritt(z);if(z.tick%500===0&&RUE())RUE().schritt(z,a);if(WF())WF().schritt(z);if(a.su&&SUT())SUT().schritt(z);if(a.wl&&WLG())WLG().schritt(z);if(a.na&&NAZ())NAZ().schritt(z);if(a.rz&&RZG())RZG().schritt(z);if(a.hu&&HUH())HUH().schritt(z);if(a.bt&&BTT())BTT().schritt(z);if((a.zg||a.hu||a.ce)&&ALB())ALB().schritt(z)}      // HU2      // WL3      // TF3a      // T3a: Wildfang      // B6      // N10b2: Angriff (Ankunft, Heimkehr)      // G9d2: Arena und Kampftermin; K0: Medicus; N12f2c: Bauhütte
// K0: Platz des Medicus, sobald Marktstand und Arena stehen (einmal je Sekunde versuchen, nach 10 s neben den Startplatz)
function medPlatz(z,a){if(a.md||!a.ar||!a.ar.platz||z.tick%20)return;var P=PERS(),r=a.ar,f=null;
 for(var q=0;q<=6&&!f;q++)for(var dy=-q;dy<=q&&!f;dy++)for(var dx=-q;dx<=q;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==q)continue;
  var X=um(a.sx-3+dx),Y=a.sy+dy;if((X===a.mx&&Y===a.my)||(X===r.ax&&Y===r.ay))continue;if(P&&P.gangbar(z,X,Y)){f=[X,Y];break}}
 if(!f&&(a.mdv=(a.mdv|0)+1)<10)return;a.md=f||[um(a.sx-1),a.sy];a.zaehler++}
// N12f2c: Platz der Bauhütte (The Drafting Shed, 5 × 4, Tür nach Süden) als erstes Gebäude im Park, sobald der Marktstand steht (einmal je Sekunde, höchstens 10 Versuche).
// Alle 20 Felder und das Feld vor der Tür (dort steht der Baumeister) gangbar, nicht auf Marktstand, Medicus oder Arena. Nur Platz und Bild, die Fläche wird
// noch nicht gesperrt (kommt mit dem Komplettbau N12e / Gestaltung N12g). Notausschalter im Spiel ?n12f2c=0 (Spiel zeigt sie dann nicht).
// N12f2c2b (30.11.2026): Die Fläche wird jetzt im Weltkern gesperrt wie eine Anlage (bau.js anlageSchreiben, eigener Raum BH_RAUM): Komplettbau, Einzelbau, Arena,
// Häuschen, Umzug und Wege des Spielers sehen sie als belegt, Bäume darauf sind gerodet. Gesucht wird nur noch auf Feldern, die eine Anlage tragen dürfen (kein Weg,
// keine Straße, nichts Gebautes); Felder, die schon zur Hütte gehören, zählen als frei (alter Stand ohne bh findet denselben Platz). Ältere Stände: sperren, sobald
// die Kartenstücke da sind (einmal je Sekunde), Felder mit Weg, Gebautem oder eigener Gestaltung bleiben dabei unberührt (Empfehlung ohne Rückfrage).
// Befehl bmProbe {id, kosten}: Probelauf einer Erfindung (plantisch.js) bezahlen, Gold aus der Baukasse, Meldung {bm:1, ok, grund, id, kosten}.
// Notausschalter ?n12f2c2b=0: keine Sperre, Suche wie vorher, bmProbe kostet nichts (Meldung ok mit kosten 0).
var N12H_AUS=!!(root.location&&/[?&]n12h(Bh)?=0/.test(root.location.search||''));      // N12h: Notausschalter für die Platzsuche der Bauhütte
var BH_W=5,BH_H=4,BH_RAUM=0x3b00001,BH_KOSTEN_MAX=100000,BH_AUS=!!(root.location&&/[?&]n12f2c2b=0/.test(root.location.search||''));
function GES(){return root.AT3GEST||(typeof module!=='undefined'&&module.exports?require('./gestaltung.js'):null)}
function bhRaum(){return(BAU().RAUM_ANL|BH_RAUM)>>>0}
function bhEigen(z,X,Y){if(!z.bau)return false;var f=BAU().feld(z,X,Y);return !!f&&f.raum===bhRaum()}
function bhSperren(z,a){if(BH_AUS||!a.bh||a.bhs||z.tick%20)return;var B=BAU(),G=GES(),C=new Map(),r=bhRaum(),L=[];
 for(var j=0;j<BH_H;j++)for(var i=0;i<BH_W;i++){var X=um(a.bh[0]+i),Y=a.bh[1]+j,b=B.anlageBoden(z,X,Y,C,r);if(b==='too_far')return;
  if(typeof b==='string'||(z.ges&&G&&G.geschuetzt(z,X,Y)))continue;L.push(X,Y)}
 if(L.length)B.anlageSchreiben(z,L,B.A_ANLAGE,r);a.bhs=1;a.zaehler++}
// N17b-Fix (07.12.2026): Die Bauhütte ist das Startgebäude und sucht ihren Platz ohne Einflussprüfung (anlageBoden frei=true), sonst fand sie neben einem Ort
// (Ortsfläche bremst den Einfluss, z. B. ?nosave Seed 1 am ersten Dorf) nie Platz und der Park blieb ohne Plantisch. Ihre Felder geben danach selbst Einfluss.
function bhPlatz(z,a){if(a.bh||a.bhv>=10||!a.platz||z.tick%20)return;var P=PERS(),r=a.ar||{},f=null,C=new Map(),warte=0;if(!P)return;
 function frei(x0,y0){for(var j=0;j<=BH_H;j++)for(var i=0;i<BH_W;i++){if(j===BH_H&&i!==2)continue;var X=um(x0+i),Y=y0+j;
   if((X===a.mx&&Y===a.my)||(a.md&&X===a.md[0]&&Y===a.md[1])||(r.ax!=null&&X===r.ax&&Y===r.ay))return false;
   if(j<BH_H&&!BH_AUS&&bhEigen(z,X,Y))continue;
   if(j<BH_H&&!BH_AUS&&!N12H_AUS){var g=BAU().anlageBoden(z,X,Y,C,0,0,true);if(g==='too_far')warte=1;if(typeof g==='string'||g[1]-g[0]>1)return false;continue}      // N12h: Bäume unter der Hütte rodet bhSperren, darum zählt hier nur der Boden (Wald, Regenwald, Mangroven fanden sonst nie Platz)
   if(!P.gangbar(z,X,Y))return false;
   if(j<BH_H&&!BH_AUS&&typeof BAU().anlageBoden(z,X,Y,C,0,0,true)==='string')return false}return true}
 for(var q=0;q<=8&&!f;q++)for(var dy=-q;dy<=q&&!f;dy++)for(var dx=-q;dx<=q;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==q)continue;
  var X0=um(a.sx+6+dx),Y0=a.sy-3+dy;if(frei(X0,Y0)){f=[X0,Y0];break}}
 if(!f&&warte&&!N12H_AUS)return;a.bhv=(a.bhv|0)+1;if(f){a.bh=f;a.bhs=0;a.zaehler++}}      // N12h: Gelände noch nicht geladen (too_far) zählt nicht als Versuch
// N10c2b2a: Platz des Zwingers (The Kennels, 5 × 4, Tor nach Süden) westlich des Startplatzes, sobald die Bauhütte steht (oder aufgegeben hat); einmal je Sekunde,
// höchstens 10 Versuche. Alle Felder und das Feld vor dem Tor gangbar, nicht auf Marktstand, Medicus, Arena oder Bauhütte. Wie die Bauhütte nur Platz und Bild, die Fläche
// wird noch nicht gesperrt. Vor dem Tor startet die Meute (hatzzug.js). Notausschalter im Spiel ?n10c2b2=0 (Spiel zeigt ihn nicht, Meute startet am Ludus-Platz).
var ZG_W=5,ZG_H=4,ZG_AUS=!!(root.location&&/[?&](n10c2b2|n10c2b|n10c2|hundeHetzen)=0/.test(root.location.search||''));
// HR0 (27.12.2026, HUNDERENNEN_FAHRPLAN.md): Der Zwinger fand auf der festen Startkarte nie Platz, weil auf jedem dritten bis vierten Feld ein Baum steht (alle 289
// Plätze scheiterten, zehn Versuche, dann für immer Schluss). Jetzt wie bei der Bauhütte (N12h): unter dem Zwinger zählt nur der Boden (anlageBoden frei=true, höchstens
// eine Stufe Höhenunterschied), Bäume und Sträucher rodet zgSperren, das die Fläche einmal als Anlage sperrt (eigener Raum ZG_RAUM). Das Feld vor dem Tor bleibt
// begehbar (dort startet die Meute) und wird nicht angefasst. Noch nicht geladenes Gelände zählt nicht als Versuch. Alte Stände: zgv beginnt beim Laden bei 0, sie
// suchen also neu; ein vorhandener Zwinger bleibt, wo er ist, und wird nachträglich gesperrt (Felder mit Weg, Gebautem oder eigener Gestaltung bleiben unberührt).
// Notausschalter ?hr0=0 (auch ?hr=0): Suche wie bisher, keine Sperre.
var ZG_RAUM=0x3b00002,HR0_AUS=!!(root.location&&/[?&]hr0?=0/.test(root.location.search||''));
function zgRaum(){return(BAU().RAUM_ANL|ZG_RAUM)>>>0}
function zgSperren(z,a){if(HR0_AUS||ZG_AUS||!a.zg||a.zgs||z.tick%20)return;var B=BAU(),G=GES(),C=new Map(),r=zgRaum(),L=[];
 for(var j=0;j<ZG_H;j++)for(var i=0;i<ZG_W;i++){var X=um(a.zg[0]+i),Y=a.zg[1]+j,b=B.anlageBoden(z,X,Y,C,r,0,true);if(b==='too_far')return;
  if(typeof b==='string'||(z.ges&&G&&G.geschuetzt(z,X,Y)))continue;L.push(X,Y)}
 if(L.length)B.anlageSchreiben(z,L,B.A_ANLAGE,r);a.zgs=1;a.zaehler++}
function zgPlatz(z,a){if(ZG_AUS||a.zg||a.zgv>=10||!a.platz||(!a.bh&&(a.bhv|0)<10)||z.tick%20)return;var P=PERS(),r=a.ar||{},f=null,C=new Map(),warte=0;if(!P)return;
 function inBh(X,Y){if(!a.bh)return false;var u=((X-a.bh[0])%WX+WX)%WX,v=Y-a.bh[1];return u<=BH_W&&v>=-1&&v<=BH_H}
 function frei(x0,y0,alt){for(var j=0;j<=ZG_H;j++)for(var i=0;i<ZG_W;i++){if(j===ZG_H&&i!==2)continue;var X=um(x0+i),Y=y0+j;
   if((X===a.mx&&Y===a.my)||(a.md&&X===a.md[0]&&Y===a.md[1])||(r.ax!=null&&X===r.ax&&Y===r.ay)||inBh(X,Y)||ludIn(a,X,Y))return false;      // LB7a: nicht auf den Ludus
   if(j<ZG_H&&!alt){var g=BAU().anlageBoden(z,X,Y,C,zgRaum(),0,true);if(g==='too_far')warte=1;if(typeof g==='string'||g[1]-g[0]>1)return false;continue}      // HR0: Bäume rodet zgSperren, hier zählt nur der Boden
   if(!P.gangbar(z,X,Y))return false}return true}
 for(var alt=HR0_AUS?1:0;alt<2&&!f;alt++){      // erst nach der neuen Regel; findet die nichts (steiles Gelände), wie bisher: alle Felder begehbar. So verliert keine Welt ihren Zwinger.
  for(var q=0;q<=8&&!f;q++)for(var dy=-q;dy<=q&&!f;dy++)for(var dx=-q;dx<=q;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==q)continue;
   var X0=um(a.sx-10+dx),Y0=a.sy+1+dy;if(frei(X0,Y0,alt)){f=[X0,Y0];break}}
  if(!f&&warte)return}
 a.zgv=(a.zgv|0)+1;if(f){a.zg=f;a.zgs=0;a.zaehler++}}      // HR0: Gelände noch nicht geladen (too_far) zählt nicht als Versuch
// ── LB7a (15.12.2026): Lage des eigenen Ludus (ludus-welt, 12 × 10 Felder, ludusplatz.js) im Weltkern. Eine Lage, eine Quelle: gesucht wird hier einmal je Spiel
// mit derselben Suche wie in LB6 (ludusplatz.js setze: Marktstand ein Feld vor dem Tor, sonst der billigste Platz in der Nähe), sobald Marktstand und Bauhütte
// stehen (die Bauhütte steht als Anlage in z.bau und wird so gemieden; nach 30 s auch ohne sie). Fehlende Kartenstücke rechnet der Weltkern dafür selbst aus dem
// Seed, die Kamera spielt keine Rolle. Die Lage steht im Spielstand und im Fingerabdruck (a.lud = [x, y, Höhenstufe, eingeebnet 0/1, erste Auftragsnummer]) und
// geht mit der Meldung an das Spiel (ludus: {x, y, w, d, h, flach, tor}); der Bildkern bekommt sie fest und sucht nicht mehr. Die Wegsuche sperrt damit
// (weltkern.js ludDran) für alle Wegaufträge ab der gemerkten Auftragsnummer: gleich bei 0–6 Helfern und nach Laden. Eingeebnet wird nur, wenn rund um den
// Startplatz außer der Bauhütte nichts gebaut ist (kein Weg, kein Gebäude, keine große Arena, kein Komplettbau; alte Stände mit Park bleiben, wie sie sind). Notausschalter ?lb7=0 (auch ?lb6=0, ?lb=0, ?lb4=0, ?park=1).
var LB7=!(root.location&&/[?&](lb7a?=0|lb6?=0|lb=0|lb4?=0|ludus4=0|park=1)\b/.test(root.location.search||''));
function LUP(){if(root.AT3LUDUSPLATZ)return root.AT3LUDUSPLATZ;if(typeof module!=='undefined'&&module.exports)return require('./ludusplatz.js');
 try{if(typeof importScripts==='function')importScripts('ludusplatz.js'+((root.location&&root.location.search)||''))}catch(x){}return root.AT3LUDUSPLATZ||null}
function ludSicht(p){return p._s||(p._s={H:new Uint16Array(p.buffer,p.byteOffset,4096),B:new Uint8Array(p.buffer,p.byteOffset+8192,4096),W:new Uint8Array(p.buffer,p.byteOffset+12288,4096)})}
function ludLage(z){var a=z&&z.gla,l=a&&a.lud;return LB7&&l?{x:l[0],y:l[1],w:12,d:10,h:l[2],flach:!!l[3],ab:l[4]}:null}
function ludIn(a,X,Y){var l=LB7&&a.lud;if(!l)return false;var i=((X-l[0])%WX+WX)%WX;return i<12&&Y>=l[1]&&Y<l[1]+10}
function ludPlatz(z,a){if(!LB7||a.lud||!a.platz||z.tick%20)return;var w=z.wg,G=WG();if(!w||!w.ans||!w.stuecke||!G||!G.ausschnitt)return;
 a.ldv=(a.ldv|0)+1;if(a.ldv<30&&!BH_AUS&&!(a.bh?a.bhs:(a.bhv|0)>=10))return;      // erst, wenn die Bauhütte entschieden und eingetragen ist
 var L=LUP();if(!L)return;var C=new Map(),B=BAU(),b=z.bau,bhR=bhRaum(),r=a.ar||{},fremd=0;
 function stueck(cx,cy){if(cy<0||cy>=4800)return null;cx=((cx%9600)+9600)%9600;var k=cx*8192+cy,p=w.stuecke.get(k)||C.get(k);
  if(!p){p=G.ausschnitt(w.ans,cx,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:w.seed,cx:cx,cy:cy,daten:p});if(z.gel&&root.AT3GELM&&root.AT3GELM.aufStueck)root.AT3GELM.aufStueck(z.gel,k,p);C.set(k,p)}return p}
 function gebaut(X,Y){if(!b||Y<0)return 0;var s=B.stk(b,um(X),Y);if(!s)return 0;var q=((Y&63)<<6)|(um(X)&63);return s.art[q]?(s.raum[q]===bhR?1:2):s.weg[q]?2:0}
 for(var dy=-40;dy<=30;dy++)for(var dx=-40;dx<=40;dx++)if(gebaut(um(((a.mx+dx)%WX+WX)%WX),a.my+dy)===2)fremd++;
 var flach=!fremd&&!r.anl&&!(z.kb&&z.kb.stufe>=1),sp=[[a.mx,a.my,1,1]];if(a.md)sp.push([a.md[0],a.md[1],1,1]);if(a.zg&&!ZG_AUS)sp.push([a.zg[0],a.zg[1],ZG_W,ZG_H]);if(r.ax!=null)sp.push([r.ax,r.ay,1,1]);
 var e=L.neu({WX:WX,MEER:2048,LS:6,sicht:ludSicht,stufe:function(h){h=(h-2048)>>6;return h<0?0:h},stueck:stueck,bauFrei:function(X,Y){return !gebaut(X,Y)}}).setze({mx:a.mx,my:a.my,sperr:sp,flach:flach});
 if(!e)return;a.lud=[e.x,e.y,e.h,flach?1:0,z.auftragNr|0];a.zaehler++}
function ludMeld(z){var P=ludLage(z);if(!P)return null;var L=LUP();return{x:P.x,y:P.y,w:P.w,d:P.d,h:P.h,flach:P.flach,tor:L?L.tor(P):null}}
// Feld vor dem Tor zur Welt (Ziel und Start für alle, die zum Ludus wollen oder von dort kommen), sonst der Marktstand
function ludTor(z){var P=ludLage(z),L=P&&LUP();return L?L.tor(P):z&&z.gla?[z.gla.mx,z.gla.my]:null}
// Feld vor dem Tor des Zwingers (Start und Heimkehr der Meute), sonst der Ludus-Platz
function zgTor(a){return a.zg&&!ZG_AUS?[um(a.zg[0]+2),a.zg[1]+ZG_H]:[a.sx,a.sy]}
// Startpersonen ohne Gladiatordaten (die Spielstartfünf, Stände von vor G9c)
function ohne(z){var g=z.per,L=[];if(!g)return L;for(var i=0;i<g.p.length;i++)if(!z.gla.per[g.p[i].id])L.push(g.p[i].id);return L}
// G9d3: Heilung fällig? {tag, tage}
function heil(z){var a=z.gla;if(!a||!a.platz||a.hl<0)return null;var d=tag(z);if(a.hl>=d)return null;var r={tag:d,tage:Math.min(HEIL_MAX,d-a.hl)},L=LB(z);if(L&&L.heilung(z))r.spital=1;return r}      // B4: Infirmary
function braucht(z){var a=z.gla;if(!a||!a.platz)return null;var d=tag(z),n=ohne(z).length;if(a.tag===d&&!n)return null;return{tag:d,lot:a.tag===d?0:LOT,start:n}}

// KH2: gerade nicht im Ludus (Angriff, fremde Arena, Turnier, Karren) oder kurz vor dem eigenen Kampf: dann wartet das Assessment Center
function unterwegs(z,pid){var T=z.gla&&z.gla.ar&&z.gla.ar.termin;return !!((ANG()&&ANG().weg(z,pid))||(FA()&&FA().weg(z,pid))||(z.prk&&z.prk.tu&&TU()&&TU().weg(z,pid))||(z.fu&&FUH()&&FUH().weg(z,pid))||(z.gla&&z.gla.su&&SUT()&&SUT().weg(z,pid))||(z.gla&&z.gla.wl&&WLG()&&WLG().weg(z,pid))||(z.gla&&z.gla.na&&NAZ()&&NAZ().weg(z,pid))||(z.gla&&z.gla.rz&&RZG()&&RZG().weg(z,pid))||(T&&T.ids.indexOf(pid)>=0&&z.tick>=T.tag*TAG+TAG/2-KL_VOR))}
var KLASSEN=['Soldat','Fernkämpfer','Assassine'],KL_AUS=/[?&](ug5a|ug)=0\b/.test(root.location&&root.location.search||''),KL_MORGEN=1200,KL_VOR=600;      // UG5a; Fristen wie ausruestung.js MORGEN, VOR_KAMPF
// Gesperrt, solange Kampf oder Heilung mit einer Kopie rechnen: ihr Ergebnis würde die neue Klasse überschreiben oder verfallen
function klasse(z,a,w){var p=a.per[w.pid],T=a.ar&&a.ar.termin,n=0,grund='';
 if(KL_AUS)grund='off';else if(!p||!p.g||p.g.dead)grund='gone';else if((p.g.role||'Soldat')===w.klasse)grund='same';
 else if((ANG()&&ANG().weg(z,w.pid))||(FA()&&FA().weg(z,w.pid))||(z.prk&&z.prk.tu&&TU()&&TU().weg(z,w.pid))||(z.fu&&FUH()&&FUH().weg(z,w.pid))||(a.su&&SUT()&&SUT().weg(z,w.pid))||(a.wl&&WLG()&&WLG().weg(z,w.pid))||(a.na&&NAZ()&&NAZ().weg(z,w.pid))||(a.rz&&RZG()&&RZG().weg(z,w.pid)))grund='away';
 else if(T&&T.ids.indexOf(w.pid)>=0&&z.tick>=T.tag*TAG+TAG/2-KL_VOR)grund='fight';
 else if(a.hl>=0&&a.hl<tag(z)&&z.tick%TAG<KL_MORGEN)grund='medicus';
 else if((n=p.g.enemyGear?RUE()?RUE().ablegen(z,a,w.pid,w.klasse):-1:0)<0)grund='no_armoury';
 if(!grund){p.g.role=w.klasse;p.gv=(p.gv|0)+1}
 a.klq={n:((a.klq&&a.klq.n)|0)+1,id:w.pid,klasse:w.klasse,ok:grund?0:1,grund:grund,ab:grund?0:n};a.zaehler++}

function NAL(){if(!root.AT3NACHTLERNEN&&typeof module!=='undefined'&&module.exports)return require('./nachtlernen.js');if(!root.AT3NACHTLERNEN&&typeof root.importScripts==='function'){try{root.importScripts('nachtlernen.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3NACHTLERNEN||null}      // NA5
function KPL(){if(!root.L4KPLAN&&typeof module!=='undefined'&&module.exports)return require('./ludus/kellerplan.js');if(!root.L4KPLAN&&typeof root.importScripts==='function'){try{root.importScripts('ludus/kellerplan.js'+(root.location&&root.location.search||''))}catch(e){}}return root.L4KPLAN||null}
var TR_AUS=/[?&](ug5b|ug)=0\b/.test(root.location&&root.location.search||''),TR_B=['dummies','range','strength','pit','wall','course','beam','fists','benches','nlocks','nfloor','nbeds','nroof'],TR_SLOT=TAG*45/1440;      // UG5b
function trainiere(z,a,w){var p=a.per[w.pid],K=KPL(),grund='';
 if(TR_AUS||!K)grund='off';else if(!p||!p.g||p.g.dead)grund='gone';else if(w.bereiche.some(function(b){return K.ZU[b]}))grund='closed';
 if(!grund){var tb=K.befehl(p.tb,w.bereiche,Math.floor(z.tick/TR_SLOT));if(tb)p.tb=tb;else delete p.tb}
 a.trq={n:((a.trq&&a.trq.n)|0)+1,id:w.pid,bereiche:w.bereiche.slice(),ok:grund?0:1,grund:grund};a.zaehler++}
function tbDruck(t,f){for(;t;t=t.v){f(-5200);f(t.ab|0);(t.b||[]).forEach(function(b){f(TR_B.indexOf(b)+1)})}}

function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}
var ARTEN={
 gladiatoren:function(w){return !!w&&w.an===1},
 glaLot:function(w){return !!w&&w.tag===Math.floor(w.tag)&&w.tag>=0&&Array.isArray(w.lot)&&(w.lot.length===0||w.lot.length===LOT)&&w.lot.every(istG)&&
  Array.isArray(w.start)&&w.start.length<=64&&w.start.every(istG)},
 glaBehandle:function(w){return !!w&&w.pid===Math.floor(w.pid)&&w.pid>=1&&w.gv===Math.floor(w.gv)&&w.gv>=0&&(w.tier===1||w.tier===2||w.tier===3)&&
  w.kosten===Math.floor(w.kosten)&&w.kosten>=0&&w.kosten<=MED_MAX&&istG(w.g)&&w.hp===Math.floor(w.hp)&&w.hp>=0&&w.hp<=100&&(w.ruht===0||w.ruht===1)},      // K0
 glaKauf:function(w){return !!w&&w.i===Math.floor(w.i)&&w.i>=0&&w.i<LOT+3&&w.tag===Math.floor(w.tag)},
 glaRekrut:function(w){var gz=function(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b},tx=function(v){return typeof v==='string'&&v.length<=60};      // N10d3b
  return !!w&&gz(w.k,0,1048575)&&gz(w.nr,0,4194303)&&tx(w.q)&&tx(w.name)&&tx(w.ort)&&gz(w.alter,18,120)&&istG(w.g)},
 bmProbe:function(w){return !!w&&typeof w.id==='string'&&/^[a-z0-9-]{1,60}$/.test(w.id)&&w.kosten===Math.floor(w.kosten)&&w.kosten>=0&&w.kosten<=BH_KOSTEN_MAX},      // N12f2c2b
 glaHeil:function(w){return !!w&&w.tag===Math.floor(w.tag)&&w.tag>=0&&Array.isArray(w.liste)&&w.liste.length<=MAX_G&&w.liste.every(function(e){return !!e&&e.pid===Math.floor(e.pid)&&e.pid>=1&&
  e.gv===Math.floor(e.gv)&&e.gv>=0&&istG(e.g)&&e.hp===Math.floor(e.hp)&&e.hp>=0&&e.hp<=100&&(e.ruht===0||e.ruht===1)})},
 fangErgebnis:function(w){return !!HF()&&HF().ARTEN.fangErgebnis(w)},      // N10c2b2c
 hundVerkauf:function(w){return !!HF()&&!!HF().ARTEN.hundVerkauf&&HF().ARTEN.hundVerkauf(w)},      // N10c2b2b: Rabies kauft Hunde an
 wfFalle:function(w){return !!WF()&&WF().ARTEN.wfFalle(w)},wfAuto:function(w){return !!WF()&&WF().ARTEN.wfAuto(w)},wfVerkauf:function(w){return !!WF()&&WF().ARTEN.wfVerkauf(w)},bmErgebnis:function(w){return !!BMS()&&BMS().ARTEN.bmErgebnis(w)},      // T3c
      // T3a
 glaKlasse:function(w){return !!w&&w.pid===Math.floor(w.pid)&&w.pid>=1&&KLASSEN.indexOf(w.klasse)>=0},      // UG5a
 glaTraining:function(w){return !!w&&w.pid===Math.floor(w.pid)&&w.pid>=1&&Array.isArray(w.bereiche)&&w.bereiche.length<=2&&w.bereiche.every(function(b,i){return TR_B.indexOf(b)>=0&&w.bereiche.indexOf(b)===i})},      // UG5b
 glaSorte:function(w){return !!w&&w.pid===Math.floor(w.pid)&&w.pid>=1&&(w.sorte===''||w.sorte==='muell'||w.sorte==='talent'||w.sorte==='super')},      // KH2: Einordnung aus 1.0 (sortierung.js)
 glaEingriff:function(w){return !!EIN()&&EIN().gueltig(w)},      // KH3
 ruestStufe:function(w){return !!RUE()&&RUE().ARTEN.ruestStufe(w)},ruestMarkt:function(w){return !!RUE()&&RUE().ARTEN.ruestMarkt(w)},      // B6
 waffeGib:function(w){return !!WAF()&&WAF().ARTEN.waffeGib(w)},waffeNimm:function(w){return !!WAF()&&WAF().ARTEN.waffeNimm(w)},waffeFest:function(w){return !!WAF()&&WAF().ARTEN.waffeFest(w)},waffeRuhe:function(w){return !!WAF()&&!!WAF().ARTEN.waffeRuhe&&WAF().ARTEN.waffeRuhe(w)},      // WS0, WK0
 rangArt:function(w){return !!WAF()&&WAF().ARTEN.rangArt(w)},rangLieb:function(w){return !!WAF()&&WAF().ARTEN.rangLieb(w)},waffeArt:function(w){return !!WAF()&&WAF().ARTEN.waffeArt(w)},ruestFest:function(w){return !!WAF()&&WAF().ARTEN.ruestFest(w)},numerius:function(w){return !!WAF()&&WAF().ARTEN.numerius(w)},      // GM1, GM7
 glaMut:function(w){return !!VZM()&&VZM().ARTEN.glaMut(w)},      // N15e4c: Mutmacher
 hatz:function(w){return !!HZ()&&HZ().ARTEN.hatz(w)},hatzErgebnis:function(w){return !!HZ()&&HZ().ARTEN.hatzErgebnis(w)},      // N10c2b1
 fremdKampf:function(w){return !!FA()&&FA().ARTEN.fremdKampf(w)},fremdErgebnis:function(w){return !!FA()&&FA().ARTEN.fremdErgebnis(w)},      // N18c5a
 angriff:function(w){return !!ANG()&&ANG().ARTEN.angriff(w)},angriffErgebnis:function(w){return !!ANG()&&ANG().ARTEN.angriffErgebnis(w)},      // N10b2
 arenaTermin:function(w){return AR().ARTEN.arenaTermin(w)},arenaSetzen:function(w){return AR().ARTEN.arenaSetzen(w)},arenaHaus:function(w){return AR().ARTEN.arenaHaus(w)},arenaAbsage:function(w){return AR().ARTEN.arenaAbsage(w)},arenaErgebnis:function(w){return AR().ARTEN.arenaErgebnis(w)}};      // G9d2
function rec(z,a,g){var h=herkunft(z,a);return{g:JSON.parse(JSON.stringify(g)),her:h?h.her:null,geb:h?h.geb:null}}
function melde(a,m){a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++}
function befehl(z,art,w){
 if(art==='gladiatoren'){start(z);return}
 if(z.smi&&SMI()&&SMI().sperrt(z,art,w))return;      // WS9b: wer Grom hilft, kämpft nicht (Arena, Überfall)
 if(z.gla&&z.gla.wl&&WLG()&&WLG().sperrt(z,art,w))return;      // WL3: ebenso, wer an der Straße lauert
 if(z.gla&&z.gla.rz&&RZG()&&RZG().sperrt(z,art,w))return;      // RZ1: ebenso, wer beim Raubzug ist
 if(z.gla&&z.gla.na&&NAZ()&&NAZ().sperrt(z,art,w))return;      // NA2: ebenso, wer nachts unterwegs ist
 if(z.gla&&z.gla.su&&SUT()&&SUT().sperrt(z,art,w))return;      // TF3a: wer mit dem Suchtrupp fort ist, kämpft nicht anderswo
 if(art==='arenaTermin'&&z.gla&&w.ids.some(function(id){return RUHE(z,id)})){melde(z.gla,{tick:z.tick,arena:1,ok:0,grund:'nobody'});return}      // KH3: Bettruhe sperrt auch die Arena; alle anderen Wege fragen ruht, das bis zum Ende der Bettruhe steht
 if(art==='arenaTermin'||art==='arenaAbsage'||art==='arenaErgebnis'||art==='arenaSetzen'||art==='arenaHaus'){AR().befehl(z,art,w);return}
 if(art==='fangErgebnis'||art==='hundVerkauf'){if(HF())HF().befehl(z,art,w);return}      // N10c2b2c, N10c2b2b
 if(art==='wfFalle'||art==='wfAuto'||art==='wfVerkauf'){if(WF())WF().befehl(z,art,w);return}if(art==='bmErgebnis'){if(BMS())BMS().befehl(z,art,w);return}      // T3c
      // T3a
 if(art==='hatz'||art==='hatzErgebnis'){if(HZ())HZ().befehl(z,art,w);return}      // N10c2b1
 if(art==='fremdKampf'||art==='fremdErgebnis'){if(FA())FA().befehl(z,art,w);return}      // N18c5a
 if(art==='angriff'||art==='angriffErgebnis'){if(ANG())ANG().befehl(z,art,w);return}      // N10b2      // AR1b: arenaSetzen, arenaHaus      // G9d2
 var a=z.gla;if(!a||!a.platz)return;var d=tag(z),i;
 if(art==='waffeGib'||art==='waffeNimm'||art==='waffeFest'||art==='waffeRuhe'||art==='rangArt'||art==='rangLieb'||art==='waffeArt'||art==='ruestFest'||art==='numerius'){if(WAF())WAF().befehl(z,a,art,w);return}      // WS0
 if(art==='ruestStufe'||art==='ruestMarkt'){if(RUE())RUE().befehl(z,a,art,w);return}      // B6
 if(art==='bmProbe'){if(!a.bh){melde(a,{tick:z.tick,bm:1,ok:0,grund:'no_shed',id:w.id});return}var k=BH_AUS?0:w.kosten;      // N12f2c2b: Probelauf bezahlen
  if(!z.bau)z.bau=BAU().neu();if(z.bau.gold<k){melde(a,{tick:z.tick,bm:1,ok:0,grund:'no_gold',id:w.id,kosten:k});return}
  z.bau.gold-=k;z.bau.zaehler++;melde(a,{tick:z.tick,bm:1,ok:1,id:w.id,kosten:k});return}
 if(art==='glaLot'){
  if(w.lot.length&&w.tag===d&&a.tag!==d){var LZ=LB(z);a.zl=LZ?LZ.nachschub(z,a.zl,a.lot,d):[];      // B4: Cells
   a.lot=w.lot.map(function(g){return rec(z,a,g)});a.tag=d;a.verkauft=0}      // veraltete Lieferungen (anderer Tag) fallen weg
  var L=ohne(z);for(i=0;i<L.length&&i<w.start.length;i++)a.per[L[i]]=rec(z,a,w.start[i]);
  a.zaehler++;return}
 if(art==='glaHeil'){if(w.tag!==d||a.hl>=d)return;      // G9d3: veraltete Heilung (anderer Tag) fällt weg
  w.liste.forEach(function(e){var p=a.per[e.pid];if(!p||(p.gv|0)!==e.gv)return;p.g=malBleibt(p.g,JSON.parse(JSON.stringify(e.g)));p.hp=e.hp;p.ruht=e.ruht||(RUHE(z,e.pid)?1:0);/* KH3 */p.gv=e.gv+1});a.hl=d;a.zaehler++;return}
 if(art==='glaBehandle'){var p=a.per[w.pid];      // K0: Medicus
  if(!a.md||!p||!p.g||p.g.dead||(p.gv|0)!==w.gv){melde(a,{tick:z.tick,med:1,ok:0,grund:'gone',id:w.pid});return}
  if(!z.bau)z.bau=BAU().neu();if(z.bau.gold<w.kosten){melde(a,{tick:z.tick,med:1,ok:0,grund:'no_gold',id:w.pid,kosten:w.kosten});return}
  z.bau.gold-=w.kosten;z.bau.zaehler++;p.g=malBleibt(p.g,JSON.parse(JSON.stringify(w.g)));p.hp=w.hp;p.ruht=w.ruht;p.gv=w.gv+1;
  melde(a,{tick:z.tick,med:1,ok:1,id:w.pid,name:p.g.name,tier:w.tier,kosten:w.kosten});return}
 if(art==='glaKlasse'){klasse(z,a,w);return}      // UG5a
 if(art==='glaTraining'){trainiere(z,a,w);return}      // UG5b
 if(art==='glaSorte'){var so=a.per[w.pid];if(so&&(so.so||'')!==w.sorte){if(w.sorte)so.so=w.sorte;else delete so.so;a.zaehler++}return}      // KH2: liegt neben g, damit Heilung und Kämpfe (Kopien von g) sie nicht überschreiben
 if(art==='glaEingriff'){if(EIN())EIN().buche(z,a,w);return}      // KH3
 if(art==='glaMut'){if(VZM())VZM().befehl(z,art,w);return}      // N15e4c
 if(art==='glaRekrut'){rekrut(z,a,w);return}      // N10d3b
 if(art==='glaKauf'){var zi=w.i-LOT,ze=zi>=0&&a.zl?a.zl[zi]:null,k=zi>=0?ze&&ze.r:a.lot[w.i];      // B4: ab LOT die Zellen
  if(w.tag!==a.tag||a.tag!==d||!k){melde(a,{tick:z.tick,ok:0,grund:'gone'});return}
  if(!z.bau)z.bau=BAU().neu();if(z.bau.gold<PREIS){melde(a,{tick:z.tick,ok:0,grund:'no_gold'});return}
  var id=PERS().dazu(z,a.mx,a.my);if(!id){melde(a,{tick:z.tick,ok:0,grund:'full'});return}
  z.bau.gold-=PREIS;z.bau.zaehler++;a.per[id]=k;if(zi>=0)a.zl[zi]=null;else a.lot[w.i]=null;a.verkauft++;if(ASS())ASS().melden(z,id);/* KH2 */melde(a,{tick:z.tick,ok:1,id:id,name:k.g.name});return}}
// N10d3b (30.11.2026): Entführte Person kommt als Gladiator in den eigenen Ludus (Weg 3 aus handlungen-n10d3.js). Das Spiel würfelt im Kampfkern wie am Sklavenmarkt
// und schickt glaRekrut {k, nr, q, name, alter, ort, g}. Angenommen nur, wenn der dwi-Befehl die Person dieses Orts in den letzten 2 Spieltagen in den Ludus gebracht hat
// (z.dwi.o[k].weg[nr] = [Tag, 3]) und sie noch nicht da ist (Marke rk am Gladiator). Neue Person am Marktstand wie ein Kauf, Herkunft und Geburtsort = ihr Ort.
// Spielerschutz: Ist der Park voll, verkaufen die Männer sie weiter (Weg wird 1) und der Spieler bekommt den Preis aus dem Protokoll zurück (einmal).
// Notausschalter ?n10d3b=0 (das Spiel schickt dann keinen Befehl; hier zusätzlich abgelehnt).
var RK_AUS=!!(root.location&&/[?&](n10d3b|n10d3)=0/.test(root.location.search||''));
function rekrut(z,a,w){var O=z.dwi&&z.dwi.o&&z.dwi.o[String(w.k)],e=O&&O.weg&&O.weg[w.nr],key=w.k+':'+w.nr,id;
 if(RK_AUS||!e||e[1]!==3||tag(z)-(e[0]|0)>2){melde(a,{tick:z.tick,rk:1,ok:0,grund:'gone',name:w.name});return}
 for(id in a.per)if(a.per[id]&&a.per[id].rk===key)return;      // schon im Ludus (doppelter Befehl)
 id=PERS().dazu(z,a.mx,a.my);
 if(!id){var L=z.dwi.log,n=0;for(var i=L.length-1;i>=0;i--)if(L[i].q===w.q&&L[i].ok&&L[i].h==='entfuehren'){n=L[i].preis|0;break}
  e[1]=1;if(!z.bau)z.bau=BAU().neu();z.bau.gold+=n;z.bau.zaehler++;melde(a,{tick:z.tick,rk:1,ok:0,grund:'full',name:w.name,n:n});return}
 var g=JSON.parse(JSON.stringify(w.g)),oa=a.orte.filter(function(x){return x[0]===w.k})[0],o={art:oa?ART[oa[1]]:'stadt',ortId:w.k,name:w.ort};      // Ortsart aus der Herkunftsliste, sonst Stadt
 a.per[id]={g:g,her:o,geb:{ortId:w.k,name:w.ort,x:a.mx,y:a.my},rk:key};if(ASS())ASS().melden(z,id);/* KH2 */melde(a,{tick:z.tick,rk:1,ok:1,id:id,name:g.name,alter:w.alter,ort:w.ort})}
// Tote nimmt arena.js heraus (G9d3); hier fällt zusätzlich weg, wer nicht mehr in der Personenliste steht
function aufraeumen(z){var a=z.gla,g=z.per;if(!a||!g)return;var da={};for(var i=0;i<g.p.length;i++)da[g.p[i].id]=1;for(var id in a.per)if(!da[id])delete a.per[id]}

// ── An das Spiel: kleine Übersicht (keine vollen 1.0-Daten), nur bei einer Änderung (zaehler) ──
function kurz(r){var g=r.g,s=g.stats||{},w=function(x){return x==null?null:Math.round(x)};return{ks:r.ks,tb:TR_AUS?undefined:r.tb,      /* UG2b: Klasse und Schwächen vom Tagesanfang, Trainingsbefehl (kellerplan.js person) */name:g.name,alter:g.age|0,groesse:g.height|0,gewicht:g.weight|0,
 klasse:g.role||'Soldat',talent:w(g.potential),wuchs:g.stature||'',her:r.her,geb:r.geb,hp:r.hp==null?100:r.hp,ruht:r.ruht|0,gv:r.gv|0,so:r.so,werte:{str:w(s.strength),sta:w(s.stamina),agi:w(s.agility),dex:w(s.dexterity)}}}
function meld(z){var a=z.gla;if(!a)return null;aufraeumen(z);var per={};for(var id in a.per){per[id]=kurz(a.per[id]);if(z.kh&&z.kh.u&&z.kh.u[id]&&ASS())ASS().meldung(z,id,per[id]);      /* KH2 */if(z.bq&&z.bq.fort===+id&&ANG()&&ANG().weg(z,+id))per[id].fort=1;      /* BO14: bei Wim */if(z.fu&&FUH()&&FUH().weg(z,id))per[id].fuhre=FUH().karreVon(z,+id);      /* MV2: Nummer des Karrens, den er zieht */if(z.smi&&SMI()&&SMI().hilftGrom(z,id))per[id].hilft=1;      /* WS9b */if(z.ml&&MAL()&&MAL().malt(z,id))per[id].malt=1;      /* ML1 */if(z.td&&DIE()&&DIE().stiehlt(z,id))per[id].stiehlt=1;      /* TD1 */if(a.per[id].vz&&VZM())VZM().kurz(z,a.per[id],per[id]);if(a.rue&&RUE())per[id].rue=RUE().kurz(a.per[id].g)}
 return{wf:WF()?WF().kurz(z):null,zaehler:a.zaehler,platz:a.platz,markt:[a.mx,a.my],ludus:ludMeld(z),      /* LB7a */medicus:a.md?a.md.slice():null,bauhuette:a.bh?a.bh.slice():null,zwinger:a.zg&&!ZG_AUS?{x:a.zg[0],y:a.zg[1],tor:zgTor(a)}:null,zw:z.dwi&&z.dwi.zw?z.dwi.zw.map(function(e){return e.slice()}):null,wseed:z.wg?z.wg.seed>>>0:0,ang:ANG()?ANG().kurz(z):null,fa:FA()?FA().kurz(z):null,su:a.su&&SUT()?SUT().kurz(z):null,wl:a.wl&&WLG()?WLG().kurz(z):null,      /* TF3a */tu:z.prk&&TU()?TU().kurz(z):null,      /* N18c4 */hz:HZ()?HZ().kurz(z):null,tag:a.tag,heute:tag(z),preis:PREIS,gold:z.bau?z.bau.gold:BAU().START_GOLD,
  lot:a.tag===tag(z)?a.lot.concat((a.zl||[]).map(function(e){return e&&e.r})).map(function(r){return r?ASS()?ASS().aus()?kurz(r):ASS().verdecke(kurz(r),1):kurz(r):null}):[],zellen:(a.zl||[]).map(function(e){return e?{name:e.r.g.name,alter:e.r.g.age|0,ort:e.r.her?e.r.her.name:'',bis:e.bis}:null}),braucht:braucht(z),heil:heil(z),per:per,meld:a.meld.slice(),kl:a.klq||null,ei:a.eiq||null,tr:a.trq||null,orte:a.orte.map(function(o){return{ortId:o[0],art:ART[o[1]],name:o[4]}}),arena:AR().kurz(z),rue:a.rue&&RUE()?RUE().meld(z,a):null,wk:z.wk&&WAF()?WAF().meld(z):null}}
// Volle 1.0-Daten einer Person oder eines Kandidaten (G9c2 Karte, G9d Kampf); nur auf Nachfrage
function daten(z,wo){var a=z.gla;if(!a)return null;if(wo.waffen)return z.wk&&WAF()&&!WAF().AUS?WAF().liste(z):null;      /* WS0 */if(wo.rang)return z.wk&&WAF()&&!WAF().AUS?WAF().rang(z):null;      /* GM1 */if(wo.nachtkoennen)return NAL()?NAL().koennen(z,wo.nachtkoennen.pid):null;      /* NA5 */if(wo.kammer)return KAM()&&!KAM().AUS&&WAF()&&!WAF().AUS?KAM().daten(z,wo.kammer):null;      /* WK0 */if(wo.eingriff)return EIN()?EIN().daten(z,wo.eingriff):null;      /* KH3 */if(wo.angriff)return ANG()?ANG().daten(z,String(wo.angriff)):null;if(wo.fremd)return FA()?FA().daten(z,String(wo.fremd)):null;if(wo.turnier)return TU()?TU().daten(z,String(wo.turnier)):null;      /* N18c4 */if(wo.hatz)return HZ()?HZ().daten(z,String(wo.hatz)):null;if(wo.fang)return HF()?HF().daten(z):null;if(wo.wf)return WF()?WF().daten(z):null;if(wo.bm)return BMS()?BMS().daten(z):null;if(wo.suche)return a.su&&SUT()?SUT().daten(z,wo):null;if(wo.album)return ALB()?wo.album===2?ALB().kurz(z):ALB().liste(z):null;      /* CE1 */if(wo.haehne)return HUH()?HUH().daten(z):null;      /* HU2 */if(wo.tiertraining)return BTT()?BTT().daten(z):null;      /* BT2 */if(wo.raubzug)return a.rz&&RZG()?RZG().daten(z,wo):null;      /* RZ1 */if(wo.nachtPfad)return a.na&&NPF()?NPF().daten(z,wo.nachtPfad):null;      /* NA9b */if(wo.nacht)return a.na&&NAZ()?NAZ().daten(z):null;      /* NA2 */if(wo.wegelager)return a.wl&&WLG()?WLG().daten(z,wo):null;      /* WL3 */if(wo.wlKarte)return WKA()?WKA().daten(z,wo.wlKarte):null;      /* WL6 */if(wo.gebiete)return SUT()?SUT().gebiete(z,wo.gebiete):[];      /* TF3a */      // T3c
      // T3a
      // N10c2b2c      // N10c2b1      // N10b2: Kampf eines fälligen Trupps
 if(wo.arena){var DA=AR().daten(z);if(DA)DA.kader=DA.kader.filter(function(k){return !(z.smi&&SMI()&&SMI().hilft(z,k.pid))&&!RUHE(z,k.pid)&&!((a.ang||z.bq&&z.bq.fort)&&ANG()&&ANG().weg(z,k.pid))&&!(a.fa&&FA()&&FA().weg(z,k.pid))&&!(z.fu&&FUH()&&FUH().weg(z,k.pid))&&!(a.su&&SUT()&&SUT().weg(z,k.pid))&&!(a.wl&&WLG()&&WLG().weg(z,k.pid))&&!(a.na&&NAZ()&&NAZ().weg(z,k.pid))&&!(a.rz&&RZG()&&RZG().weg(z,k.pid))});return DA}      // N18c5a: auch ohne Angriff      // G9d2: Kampffenster
 if(wo.heil){var L=[];for(var id in a.per){var q=a.per[id];if(q&&q.g&&!q.g.dead)L.push({pid:+id,gv:q.gv|0,g:q.g})}return JSON.parse(JSON.stringify({tag:tag(z),liste:L}))}      // G9d3: alle Lebenden zur Heilung
 if(wo.figur){var F=[];wo.figur.forEach(function(id){var q=a.per[id];if(q&&q.g)F.push({pid:+id,gv:q.gv|0,g:a.rue&&RUE()?RUE().ohne(q.g):q.g})});return JSON.parse(JSON.stringify(F))}      // F1b: Aussehen für die Kartenblätter
 var r=wo.person!=null?a.per[wo.person]:a.tag===tag(z)?(wo.i>=LOT?(a.zl&&a.zl[wo.i-LOT]||{}).r:a.lot[wo.i]):null;return r?JSON.parse(JSON.stringify(r)):null}

function abdruck(a,f){f(a.platz?1:0);f(a.mx);f(a.my);f(a.tag);f(a.frage);f(a.verkauft);f(a.orte.length);
 var ids=Object.keys(a.per).map(Number).sort(function(x,y){return x-y});f(ids.length);ids.forEach(function(id){f(id);var r=a.per[id];f(r.her?r.her.ortId:-1);f(r.geb?r.geb.ortId:-1);f(r.gv|0);f(r.hp==null?100:r.hp);f(r.ruht|0);var kl=KLASSEN.indexOf(r.g&&r.g.role);if(kl>0)f(-5100-kl);if(r.so)f(-5150-r.so.length);      /* KH2 */if(r.tb)tbDruck(r.tb,f);if(r.g&&r.g.na&&NAL())NAL().abdruck(r.g,f);      /* NA5 */if(r.vz&&VZM())VZM().abdruck(r,f)});f(a.hl)
 a.lot.forEach(function(r){f(r?(r.her?r.her.ortId:-1)+1:0)});if(a.zl&&a.zl.length)a.zl.forEach(function(e){f(e?e.bis:-1);f(e&&e.r.her?e.r.her.ortId:-1)});AR().abdruck(a.ar,f);if(a.md){f(a.md[0]);f(a.md[1])}if(a.bh){f(a.bh[0]);f(a.bh[1]);if(a.bhs)f(1)}if(a.zg){f(a.zg[0]);f(a.zg[1])}if(a.lud)a.lud.forEach(f);if(a.ang&&ANG())ANG().abdruck(a.ang,f);if(a.fa&&FA())FA().abdruck(a.fa,f);if(a.hz&&HZ())HZ().abdruck(a.hz,f);if(a.fang&&HF())HF().abdruck(a.fang,f);if(a.wf&&WF())WF().abdruck(a.wf,f);if(a.bst&&BMS())BMS().abdruck(a.bst,f);if(a.su&&SUT())SUT().abdruck(a.su,f);if(a.wl&&WLG())WLG().abdruck(a.wl,f);if(a.na&&NAZ())NAZ().abdruck(a.na,f);if(a.rz&&RZG())RZG().abdruck(a.rz,f);if(a.hu&&HUH())HUH().abdruck(a.hu,f);if(a.bt&&BTT())BTT().abdruck(a.bt,f);if(a.ce&&ALB())ALB().abdruck(a.ce,f);      /* HU2 */      // T3a
if(a.rue&&RUE())RUE().abdruck(a.rue,f)}      // N10b2: nur mit Angriff      // K0: Medicus; N12f2c: Bauhütte
function stand(a){var r={format:STAND,zaehler:a.zaehler,mx:a.mx,my:a.my,orte:a.orte.map(function(o){return o.slice()}),tag:a.tag,frage:a.frage,lot:a.lot.slice(),per:Object.assign({},a.per),verkauft:a.verkauft,
 sx:a.sx,sy:a.sy,platz:a.platz,versuche:a.versuche|0,hl:a.hl,hf:a.hf|0,ar:AR().stand(a.ar),md:a.md?a.md.slice():null,mdv:a.mdv|0,bh:a.bh?a.bh.slice():null,bhv:a.bhv|0,bhs:a.bhs?1:0,zg:a.zg?a.zg.slice():null,zgv:a.zgv|0,zgs:a.zgs?1:0,lud:a.lud?a.lud.slice():null,ang:a.ang&&ANG()?ANG().stand(a.ang):null,hz:a.hz&&HZ()?HZ().stand(a.hz):null};if(a.fang&&HF())r.fang=HF().stand(a.fang);if(a.wf&&WF())r.wf=WF().stand(a.wf);if(a.bst&&BMS())r.bst=BMS().stand(a.bst);if(a.fa&&FA())r.fa=FA().stand(a.fa);if(a.su&&SUT())r.su=SUT().stand(a.su);if(a.wl){var ws=WLG()?WLG().stand(a.wl):a.wl;if(ws)r.wl=ws}if(a.na){var ns=NAZ()?NAZ().stand(a.na):a.na;if(ns)r.na=ns}if(a.rz){var rs=RZG()?RZG().stand(a.rz):a.rz;if(rs)r.rz=rs}if(a.hu){var hs=HUH()?HUH().stand(a.hu):a.hu;if(hs)r.hu=hs}if(a.bt)r.bt=BTT()?BTT().stand(a.bt):a.bt;if(a.ce)r.ce=ALB()?ALB().stand(a.ce):a.ce;      /* HU2 */      // T3a
if(a.rue&&RUE())r.rue=RUE().stand(a.rue);if(a.zl&&a.zl.length)r.zl=a.zl.slice();return r}      // N10c2b2c: nur mit Fang
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.orte)||!Array.isArray(d.lot)||!d.per||typeof d.per!=='object')return null;
 var okR=function(r){return r===null||(r&&istG(r.g))};if(!d.lot.every(okR))return null;for(var id in d.per)if(!okR(d.per[id])||d.per[id]===null)return null;
 var ar=d.ar==null?null:AR().ausStand(d.ar);if(ar===false)return null;
 var ang=d.ang==null||!ANG()?null:ANG().ausStand(d.ang);if(ang===false)return null;var hz=d.hz==null||!HZ()?null:HZ().ausStand(d.hz);if(hz===false)return null;var fg=d.fang==null||!HF()?null:HF().ausStand(d.fang);if(fg===false)return null;var wf=d.wf==null||!WF()?null:WF().ausStand(d.wf);if(wf===false)return null;var bst=d.bst==null||!BMS()?null:BMS().ausStand(d.bst);if(bst===false)return null;var fa=d.fa==null||!FA()?null:FA().ausStand(d.fa);if(fa===false)return null;var su=d.su==null||!SUT()?null:SUT().ausStand(d.su);if(su===false)return null;var rz=d.rz==null?null:RZG()?RZG().ausStand(d.rz):d.rz;      /* RZ1: verhindert nie das Laden */var na=d.na==null?null:NAZ()?NAZ().ausStand(d.na):d.na;      /* NA2: verhindert nie das Laden */var wl=d.wl==null?null:WLG()?WLG().ausStand(d.wl):d.wl;var hu=d.hu==null?null:HUH()?HUH().ausStand(d.hu):d.hu;      /* HU2: verhindert nie das Laden */var bt=d.bt==null?null:BTT()?BTT().ausStand(d.bt):d.bt;      /* BT2: verhindert nie das Laden */      /* WL3: verhindert nie das Laden */      /* TF3a */      // N18c5a: Stände ohne fa laden      // T3c
      // T3a
      // N10c2b2c      // N10c2b1      // N10b2: Stände ohne Angriff laden wie bisher      // G9d2: Stände von vor G9d2 haben keine Arena (entsteht von selbst)
 var zl=d.zl&&LB(null)?LB(null).ausStand(d.zl,okR):[];      // B4
 return{zl:zl,rue:d.rue&&RUE()?RUE().ausStand(d.rue):null,fang:fg,wf:wf,bst:bst,fa:fa,su:su,wl:wl,na:na,rz:rz,hu:hu,bt:bt,ce:d.ce==null?null:ALB()?ALB().ausStand(d.ce):d.ce,      /* CE1: verhindert nie das Laden */ar:ar,ang:ang,hz:hz,zaehler:d.zaehler|0,mx:d.mx|0,my:d.my|0,orte:d.orte.map(function(o){return o.slice()}),tag:d.tag|0,frage:d.frage|0,lot:d.lot.slice(),per:Object.assign({},d.per),verkauft:d.verkauft|0,meld:[],
  sx:d.sx|0,sy:d.sy|0,platz:!!d.platz,versuche:d.versuche|0,hl:typeof d.hl==='number'&&d.hl===Math.floor(d.hl)&&d.hl>=-1?d.hl:-1,hf:d.hf|0,
  md:Array.isArray(d.md)&&d.md.length===2&&d.md.every(function(v){return v===Math.floor(v)&&v>=0})?d.md.slice():null,mdv:d.mdv|0,
  bh:Array.isArray(d.bh)&&d.bh.length===2&&d.bh.every(function(v){return v===Math.floor(v)&&v>=0})?d.bh.slice():null,bhv:0,bhs:d.bhs===1?1:0,
  zg:Array.isArray(d.zg)&&d.zg.length===2&&d.zg.every(function(v){return v===Math.floor(v)&&v>=0})?d.zg.slice():null,zgv:0,zgs:d.zgs===1?1:0,      /* HR0: ohne zgs = Fläche wird einmal gesperrt */
  lud:Array.isArray(d.lud)&&d.lud.length===5&&d.lud.every(function(v){return v===Math.floor(v)&&v>=0&&v<2147483647})&&d.lud[0]<WX&&d.lud[1]<307200&&d.lud[3]<2?d.lud.slice():null}}      // LB7a: ohne lud = Lage wird einmal gesucht      // N10c2b2a: ohne zg = Zwinger entsteht von selbst      // N12f2c: ohne bh = Bauhütte entsteht von selbst      // K0: ohne md = Medicus entsteht von selbst      // G9d3: ohne hl = ab dem nächsten Tag

var GL={unterwegs:unterwegs,KLASSEN:KLASSEN,ludLage:ludLage,ludTor:ludTor,LB7:LB7,MED_MAX:MED_MAX,STAND:STAND,HEIL_MAX:HEIL_MAX,heil:heil,PREIS:PREIS,LOT:LOT,ORTE:ORTE,GLEICH:GLEICH,ARTEN:ARTEN,start:start,schritt:schritt,befehl:befehl,braucht:braucht,meld:meld,daten:daten,
 abdruck:abdruck,stand:stand,rekrut:rekrut,ausStand:ausStand,orteUm:orteUm,istG:istG,MAX_G:MAX_G,zgTor:zgTor,ZG_W:ZG_W,ZG_H:ZG_H,BH_RAUM:BH_RAUM,bhRaum:bhRaum,ZG_RAUM:ZG_RAUM,zgRaum:zgRaum,hr0Aus:function(v){if(v!=null)HR0_AUS=!!v;return HR0_AUS},aus:function(v){if(v!=null)BH_AUS=!!v;return BH_AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=GL;else root.AT3GLAD=GL;
})(typeof self!=='undefined'?self:this);
