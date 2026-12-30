// WAS DIE DATEI TUT: KD3 (KAMPF3D_FAHRPLAN.md): ALLE ZAHLEN zum Verstellen: Gewicht, Kraft, Gelenke, Gleichgewicht, Fallen, Aufstehen. Hier drehen, sonst nirgends. Alle Zahlen sind Vorschläge.
// Maße in Figurenpunkten: 1,75 m = 74 Punkte, ein Meter = 42,3 Punkte. Winkel in Grad, Kraft in Newtonmeter wie beim echten Menschen, Gewicht in Kilo.
(function(W){'use strict';
const WERTE={
 zeit:{schritt:1/60,teile:12},                                  // feste Schritte: 60 je Sekunde, jeder in 12 kleine geteilt
 welt:{schwere:560,boden:3,reibung:.9,meter:42.3},              // Schwerkraft wie in FS11 (schwerkraft.js), Boden = Sohle der stehenden Figur

 // Gewicht je Körperteil als Anteil am ganzen Mann. Das Fett aus dem Spiel legt sich auf Becken und Brust (fett: Anteil je Fettpunkt über 13)
 gewicht:{becken:.19,brust:.255,kopf:.075,oberarm:.028,unterarm:.024,schenkel:.135,wade:.045,fuss:.018,fett:.004},

 // Gelenke. kraft: stärkste Muskelkraft (Nm, Mann mit Kraft 50) · weich: bei so viel Grad Abweichung zieht der Muskel mit voller Kraft · daempf: wie schnell Schwung im Gelenk verschwindet
 // Kugelgelenke: vor, rueck, aussen, innen = wie weit das Glied schwenkt; drehAus, drehEin = wie weit es sich um sich selbst dreht. Scharniere: von, bis = Beugung (0 gestreckt)
 gelenk:{
  taille:{kraft:230,weich:16,daempf:20,vor:62,rueck:26,aussen:30,innen:30,drehAus:38,drehEin:38},
  hals:{kraft:42,weich:16,daempf:22,vor:42,rueck:38,aussen:32,innen:32,drehAus:62,drehEin:62},
  schulter:{kraft:62,weich:20,daempf:14,vor:172,rueck:52,aussen:150,innen:38,drehAus:40,drehEin:80},
  ellbogen:{kraft:55,weich:18,daempf:14,von:2,bis:146},          // beugt nur nach vorn, darum steht der Ellbogen immer hinten
  huefte:{kraft:210,weich:16,daempf:14,vor:122,rueck:22,aussen:48,innen:20,drehAus:38,drehEin:24},
  knie:{kraft:200,weich:16,daempf:14,von:2,bis:142},             // beugt nur nach hinten
  knoechel:{kraft:110,weich:18,daempf:16,vor:32,rueck:52,aussen:16,innen:16,drehAus:14,drehEin:14}},
 // So stark wirkt „stärke“ aus dem Spiel (0 bis 100): Kraft 15 → 0,72-fach, 45 → 0,96, 95 → 1,36
 kraft:{fest:.6,je:.008},
 // Was die Muskeln in jeder Lage leisten (1 = alles)
 muskel:{steht:1,geht:1,faengt:.85,faellt:.42,liegt:.09,stehtAuf:1,bewusstlos:0},

 // Gleichgewicht: Die Beine tragen ihn nur, solange ein Fuß steht, und nur von einem Punkt unter den Sohlen aus. Alles andere muss ein Schritt fangen.
 gleich:{
  halt:1.5,                     // wie entschlossen er den Schwerpunkt über die Füße zurückholt
  tragen:[95,15],               // Federn der Beine: Härte und Dämpfung der Körperhöhe
  hoechst:2.4,                  // so viel Körpergewicht drücken die Beine höchstens (Mann mit Kraft 50)
  gegen:[45,8],                 // KD4b: hält das Becken beim Vorbeugen im Lot (Härte, Dämpfung)
  aufrecht:[150,19],            // Aufrichten des Beckens: Härte und Dämpfung
  aufrechtKraft:420,            // … höchstens (Nm)
  rand:1.2,                     // so weit darf der Schwerpunkt über den Rand der Füße, bevor ein Schritt kommt
  reaktion:[.15,.05],           // Sekunden bis zum Schritt: Anfänger, Veteran
  schritt:[.27,.18],            // Dauer eines Fangschritts: Anfänger, Veteran
  weit:[25,33],                 // weitester Fangschritt
  viele:[3,5],                  // so viele Fangschritte schafft er, bevor er fällt
  verloren:[29,40],             // liegt der Schwerpunkt so weit neben den Füßen, ist nichts mehr zu retten
  nachziehen:[.40,.30],         // danach zieht er den anderen Fuß nach
  ruhig:.45,                    // Dauer eines ruhigen Schritts zurück in den Stand
  hub:5},                       // so hoch hebt er dabei den Fuß
 fallen:{nachgeben:[.30,.20],schlaff:.09,arme:1.15},// Sekunden, bis die Beine nicht mehr tragen: Anfänger, Veteran; schlaff = bewusstlos
 liegen:{ruhe:.35,pause:[1.5,.5]},                    // so lange muss er still sein, so lange bleibt er dann liegen (Anfänger, Veteran)
 aufstehen:{dauer:[2.6,1.3],feder:[130,20],hoechst:2.3},
 gehen:{antrieb:5.5,hoechst:.55,seite:14,los:30,schub:2},           // los: Tempo, mit dem er losgeht; schub: so viel stärker drückt er dabei ab (KD4b, der erste Schritt war zu kurz)
 // ══════ Lebendiger Körper (KD4b, leben.js) ══════ Paare gelten für [Anfänger, Veteran] oder [frisch, am Ende]
 griff:{knie:26000,boden:42000,wunde:7000,weich:2e-6},                // so fest stützt oder hält eine Hand (Körpergewicht des Normalen: rund 43000)
 leben:{
  atem:{zug:[3.6,1.25],weit:[.62,1.75],neuling:.22,flach:.55},        // Sekunden je Atemzug [ruhig, keuchend], wie weit sich die Brust hebt (Figurenpunkte), Anfänger atmen schneller, flach = Lungenstich
  puste:{rennt:.05,faellt:.16,steht:.045},                            // außer Atem kommen und sich erholen, je Sekunde
  zittern:{angst:1.15,muede:.5,blut:.45,neuling:.3,koennen:.6},       // Ausschlag der Hand in Figurenpunkten; koennen: so viel davon nimmt der Veteran weg
  last:[2.4,6.2],weg:4.4,                                             // so lange steht er auf einem Bein, so weit wandert das Gewicht
  trippeln:[2.6,13],                                                  // Sekunden zwischen zwei kleinen Schritten auf der Stelle
  klein:[4.2,8.5],                                                    // Sekunden zwischen zwei kleinen Dingen (umsehen, durchatmen, Stirn wischen …)
  tief:[-.2,1.6],                                                     // so tief steht er in den Knien
  lid:{pause:[2.2,5.2],zu:.12,schwer:.3,doppelt:.18},                 // Blinzeln: Abstand, Dauer, Dauer bei Müden, Anteil doppelt
  blick:{ruhig:[1.6,4.2],angst:[.28,.95]},                            // so lange bleibt der Blick an einer Stelle
  augen:{an:.19,ab:.09,tief:.04,ruhe:.2,rasch:.08,weit:.3,hinten:1.75},// KF03, Blick zum Gegner: Winkel zum erreichten Kopf (Bogenmaß), ab dem die Augen zur Seite gehen und wieder geradeaus, nach oben etwas später; so lange muss er gelten (Sekunden), rasch bei großer Abweichung; hinten = nicht mehr zu sehen
  wanken:3.8,                                                         // Schwanken bei Blutverlust
  versuch:[1,.55],bricht:{ruecken:.45,bauch:.36},                     // misslungener erster Versuch beim Aufstehen: Wahrscheinlichkeit bei Stufe 1 und 3, Stelle im Ablauf, an der er zusammensackt
  schwung:{haar:[62,5.2],zopf:[70,4.6],bart:[95,7],busch:[210,7.5],rock:[120,8.5],/* KD8f0: Behang am Gürtel, weit = größter Ausschlag */riemen:[125,8.5],netz:[80,7],weit:.36,/* KD6k */koecher:[420,15],koecherWeit:.1},// Federn: Härte, Dämpfung
  wind:16}};                                                          // leichter Wind in der Arena, 0 = aus
W.KD3WERTE=WERTE;if(typeof module==='object'&&module.exports)module.exports=WERTE;
})(typeof self!=='undefined'?self:globalThis);
