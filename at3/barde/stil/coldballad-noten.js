// WAS DIE DATEI TUT: Noten und Ablauf der Rockballade „Hold Me (I Am Cold)“ (BARDE_FAHRPLAN.md), die eine Stelle für Ton und Bild: der Gesangskern (stil/coldballad.js) singt danach, die Szene (ludus/barde-coldballad.js) bewegt sich danach.
// Alles in Schlägen seit dem ersten Ton (76 je Minute, 4 je Takt), nie in Sekunden. self.AT3COLDNOTEN, auch in Node.
// · Z = Zeilen: ab, dauer, vor (führende Stimme), T/G/D „Ton:Achtel …“ (MIDI, r Pause, + gebunden), v Lautstärke. Tonarten: Strophen fis-Moll, Refrain A-Dur, ab WECHSEL einen Ganzton höher in H-Dur.
// · HUND und EULE = Töne der Tiere [von, bis, MIDI, Kraft 0–1, Art]; Kraft steuert auch Maul, Schnabel und Zittern, wenn kein Ton da ist.
// · E = Augenblicke, an denen Bild und Ton zusammenhängen.
(function(root){
'use strict';
var N={BPM:76,VOR:8,ENDE:94,WECHSEL:56,
 // Je halber Takt ein Akkord. ab Takt 18 der Schlussakkord, danach nichts mehr
 AKKORDE:'F#m D F#m C#m F#m D E E A F#m Bm E F#m F#m D A Bm D E E A E F#m D A C#m Bm E B F# G#m E E F# F# F#'.split(' '),
 Z:[
  {ab:8,dauer:8,vor:'T',T:'r:1 54:1 57:1 56:1 57:3 r:1 r:1 54:1 57:1 54:1 52:3 r:1',v:.62},
  {ab:16,dauer:8,vor:'T',T:'r:1 52:1 57:1 59:1 61:3 r:1 r:1 59:1 59:1 57:1 56:3 r:1',v:.72},
  {ab:24,dauer:8,vor:'D',D:'r:1 54:1 57:1 56:1 57:3 r:1 r:1 57:1 62:1 61:1 61:3 r:1',v:.8},
  {ab:32,dauer:8,vor:'D',D:'r:1 59:1 62:1 59:1 57:2 57:2 59:1 57:1 56:2 r:4',v:.9},
  {ab:40,dauer:8,vor:'T',T:'61:2 57:2 64:2 59:2 61:2 59:2 62:3 r:1',D:'64:2 61:2 68:2 64:2 64:2 61:2 66:3 r:1',G:'45:2 49:2 52:2 47:2 45:2 45:2 50:3 r:1'},
  {ab:48,dauer:8,vor:'T',T:'64:2 61:2 61:3 59:1 62:2 59:2 64:3 r:1',D:'61:2 57:2 64:3 64:1 66:2 62:2 59:3 r:1',G:'45:2 45:2 49:3 49:1 47:2 50:2 52:3 r:1'},
  {ab:56,dauer:8,vor:'T',T:'63:2 59:2 66:2 61:2 63:2 61:2 64:3 r:1',D:'66:2 63:2 61:2 66:2 66:2 63:2 59:3 r:1',G:'47:2 51:2 46:2 54:2 47:2 47:2 52:3 r:1'},
  {ab:64,dauer:10,vor:'T',T:'64:2 63:2 64:2 61:2 66:2 63:2 61:4 +63:2 r:2',D:'59:2 59:2 59:2 58:2 61:2 58:2 66:4 +66:2 r:2',G:'52:2 52:2 47:2 46:2 54:2 46:2 42:4 +47:2 r:2'},
  {ab:78,dauer:3,vor:'T',T:'57:1 r:1 58:1 54:2 r:1',v:.62},
  {ab:90.5,dauer:3.5,vor:'G',G:'47:2 46:1 42:3 r:1',v:.8}],
 // Windspiel: in der Strophe dünn und zitternd über Tullius, im Refrain plötzlich riesig. Der letzte ist der längste und höchste Ton
 HUND:[[10,11.4,69,.38],[14,15.6,68,.42],[18,19.5,73,.48],[22,23.6,71,.52],
  [40,41.8,73,.8],[42,43.8,76,.86],[44,45.8,73,.8],[46,47.6,78,.9],[48,49.8,76,.86],[50,51.8,73,.84],[52,53.8,74,.86],[54,55.7,76,.94],
  [56,57.8,75,.9],[58,59.8,78,.94],[60,61.8,75,.9],[62,63.6,76,.94],[64.5,71.9,78,1],[71.9,74,83,1,'hoch']],
 // Eule: dunkle, lange „Huu“ als zweite Stimme, ganz am Ende ein sattes
 EULE:[[6.6,7.6,54,.35],[26,27.8,57,.5],[29.6,32,57,.62],[33.6,35.6,54,.55],[36.6,38.2,52,.62],
  [40,43.8,57,.7],[44,47.8,54,.7],[48,51.8,57,.72],[52,55.7,59,.76],[56,59.8,59,.85],[60,63.8,59,.85],[64,67.8,56,.88],[68,73.4,54,.95],
  [87.4,90,52,.9,'satt']],
 // Sologitarre (Laute): [von, bis, MIDI, Kraft, Zug von unten in Halbtönen]
 SOLO:[[38.5,39,61,.5],[39,39.5,64,.6],[39.5,40.4,69,.8,2],[43.5,43.75,73,.6],[43.75,45,76,.75,2],[47.25,47.5,69,.6],[47.5,47.75,73,.6],[47.75,48.6,74,.8,1],[51.25,51.5,76,.6],[51.5,51.75,73,.6],[51.75,52.6,71,.7],
  [55.25,55.5,71,.7],[55.5,55.75,76,.8],[55.75,57.2,78,1,2],[59.5,59.75,75,.7],[59.75,61,78,.8,2],[63,63.25,76,.7],[63.25,63.5,75,.7],[63.5,64.4,80,.9,1],[67.5,68,78,.7],[69.5,69.75,75,.7],[69.75,70,78,.75],[70,71.9,82,.8,2],[72,73.8,83,1,1]],
 E:{LANDE:5,AUGE:6,DREH:[32,36.5],BUMM:40,LUFT:[40,73.6],STILLE:74,HERAB:[74.2,76.4],FLUEGEL:76.6,RUHIG:77.3,LIEBT:78,PACK:81,FORT:84.4,FAELLT:84.75,KLING:86,SATT:[87.4,90],SEUFZ:90.5}};
N.wert=function(L,g){for(var i=0;i<L.length;i++){var t=L[i];if(g>=t[0]&&g<t[1]){var a=Math.min(1,(g-t[0])/.18,(t[1]-g)/.22);return t[3]*a}}return 0};      // Maul oder Schnabel ohne Ton, 0–1
N.gehalten=function(g){var L=N.HUND[N.HUND.length-2];return g>=L[0]&&g<N.HUND[N.HUND.length-1][1]};
root.AT3COLDNOTEN=N;if(typeof module!=='undefined'&&module.exports)module.exports=N;
})(typeof self!=='undefined'?self:globalThis);
