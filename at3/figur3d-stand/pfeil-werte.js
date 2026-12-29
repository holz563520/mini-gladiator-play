// WAS DIE DATEI TUT: KD6j (KAMPF3D_FAHRPLAN.md): ALLE ZAHLEN der Pfeilrechnung: Zuggewicht, Pfeilgewicht, Spitzen, Kraft, Ampel, Empfehlung. Hier drehen, sonst nirgends. Die Rechnung steht in pfeil.js. Dieselben zwei Dateien nutzt später das Spiel (KQ1a): kein Bild, kein Zufall, nichts aus dem 3D-Kampf.
// Pfund, Gramm, Meter je Sekunde, Joule, Millisekunden. Alle Zahlen sind Vorschläge. tests/kd6j.cjs prüft, dass Spitzen, Rüstung und Haut dieselben sind wie in schaden-werte.js und die Pfundgrenzen dieselben wie DRAW in dist/data.js.
(function(W){'use strict';
const A={
 waffen:{
  bow:     {pfund:{min:30,max:100,schritt:5,normal:50},gramm:62,tempo:43,arme:20/* so viele Gramm der Wurfarme fliegen mit */,gewichte:[45,62,80,100],hoechstens:60/* cm tief */},
  crossbow:{pfund:{min:100,max:400,schritt:25,normal:175},gramm:80,tempo:47,arme:40,gewichte:[55,80,115,145],hoechstens:32}},
 gewichtNamen:[['leicht','light'],['mittel','medium'],['schwer','heavy'],['sehr schwer','siege']],
 empfohlen:.7,                       // passendes Gewicht wächst mit Pfund hoch dies
 energie:.8,                         // Energie der Waffe wächst mit Pfund hoch dies
 passt:.22,                          // so weit (ln) darf das Gewicht daneben liegen, rund 20 %
 fehl:{schwer:.9,leicht:.25/* ein zu leichter Pfeil flattert, bleibt aber der schnellste */,hoechstens:.45,streuung:2.5},
 kraftBogen:{fest:30,dazu:70,voll:60,hoch:.85},          // hält so viel Pfund, wie drawComfort in data.js
 zittern:[1.2,70],                                       // Streuung bei zu starkem Bogen, wie drawAim
 zugZeit:{dazu:.5,voll:70,normal:50},                    // Ziehen dauert länger, wie drawReload. normal: bei dieser Kraft und 50 Pfund ist der Faktor 1
 spannen:{ms:2600/* 175 Pfund bei Kraft 50 */,normal:50,muehelos:[100,300,70]/* Pfund ohne Kraft, dazu bis Kraft 70 */,dazu:.55,hoch:1.5},
 // Spitzen: stelle = Name in schaden-werte.js, [Fläche cm², Wundbreite cm]
 spitzen:{
  duenn: {name:['dünn','thin'],bow:['pfeil-duenn',.045,1.4],crossbow:['bolzen-duenn',.064,1.2]},
  normal:{name:['normal','normal'],bow:['pfeil',.06,2],crossbow:['bolzen',.085,1.7]},
  breit: {name:['breit','broad'],bow:['pfeil-breit',.16,4],crossbow:['bolzen-breit',.227,3.4]}},
 // Stufe 1 und 10: so viele Meter daneben auf einen Meter Entfernung (kampf-werte.js, zielt.daneben auf 120 Punkte)
 daneben:[8/120,1.4/120],
 // ══════ Nur für den Rat ══════ Wie gut ist ein Schuss gegen diese Rüstung? Angepasst an echte Läufe mit schaden.js und innen.js (schaden-pruef.js: 24 Orte, drei Winkel, zwei Minuten)
 rat:{
  weite:10/* Meter */,mann:.22/* halbe Breite, m */,streut:.5/* mittlere Abweichung als Anteil von daneben */,laeuft:.35/* m je s Flugzeit, die er sich bewegt */,
  zyklus:{bow:[500,1600],crossbow:[1250,0]}/* ms: fest, mal Zugzeit; Armbrust dazu das Spannen */,
  // Die 24 Orte aus schaden-pruef.js: [Gewicht, Dicke der Rüstung dort, 1 = Lücke, Auftreffwinkel bei Schlag gerade, 28 und 48 Grad schräg]
  orte:[[1.2,1.15,1,.8,27.5,47.2],[1.2,1.15,0,3.9,27.7,47.3],[1.2,1.15,0,3.7,27.7,47.7],[.5,1.15,0,0,26.9,46.2],[1.4,1,0,20.5,48.4,68.4],[1.4,1,0,17.1,11.1,31.2],[1,1,0,0,27.7,47.6],[1,1,0,8.4,80.1,72.7],[1,1,0,9.8,17.9,37.7],[1.3,1,0,11.3,39.5,58.4],[1.1,1,0,11.3,16.9,37],[.9,1.05,0,2.8,24.4,43.9],
   [1,.8,0,2.8,26.8,46.2],[1,.8,0,2.8,26.8,46.2],[1,.8,0,16.8,24.8,42.7],[1,.8,0,16.8,24.8,42.7],[.6,.8,0,22.3,28.3,44.4],[1,.88,0,25.2,32.4,46.8],[1,.88,0,12.5,30.6,74.1],[.8,.88,0,22.3,27.5,42.6],[.7,.88,0,8.3,28.9,46.5],[.8,.88,0,24.2,31,45.4],[.6,.88,0,5.8,24.2,43.4],[.3,.88,0,26.3,53,67.3]],
  ruestung:{nackt:null,leather:[18,62],medium:[36,50],metal:[92,38]}/* Joule gegen die Normspitze (0,1 cm²), ab diesem Winkel gleitet er ab */,
  guete:[.66,.8,.9,1,1.12,1.25,1.4],norm:[.1,.6],dreh:.85,doppelt:2.2/* so viel mehr Energie, dann gleitet er nicht ab */,haut:2.2,hautWinkel:78,
  // Was er im Körper anrichtet: [höchstens bei 2 cm Breite, wächst mit Breite hoch, Joule hinter Rüstung und Haut, Form]. tot10, tot2, aus = Anteil der Treffer, blut = Prozent Blut je Sekunde
  folgen:{tot10:[0.016,1.51,36.489,21.682],tot2:[0.289,0.268,46.463,2.48],aus:[0.298,0.305,45.359,3.761],blut:[1.382,0.703,37.201,1.719]},
  gesicht:{gerade:41.3,schraeg:61.9/* Joule durch den Schädel */,tot10:0,aus:1/* seit KD4c1-2: gerade durch den Schädel fällt er sofort, tot nach 15 bis 60 Sekunden */,blut:[.1,.6]}/* Lücke im Helm */,nie:{metal:'breit'}/* feste Regel von Thomas */,
  gewicht:{tot10:30,tot2:40,aus:30,blut:4},prall:.002/* je Joule, wenn er nicht durchkommt: nur damit mehr Wucht dann noch vorgeht */,
  knapp:{fehl:.06,pfund:2}/* so knapp daneben gilt noch als passend */,
  gruen:.85,gelb:.6}/* Ampel: Anteil am besten Nutzen */};
W.KDPFEILWERTE=A;if(typeof module==='object'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
