// WAS DIE DATEI TUT: Begehbarkeit von Arena Theory 3.0 (Schritt G6a): für jedes Feld und jedes Bewegungsprofil (zu Fuß, Karren), ob und wie schnell man
// dort vorankommt, und ob man über eine Feldkante darf (Wand, Tür, Tor). Reine Rechnung ohne Bildschirm, nur ganze Zahlen (Tempo × 100, 0 = gesperrt).
// Liest nur, was schon da ist: Kartenstück des Weltgenerators (Höhe, Biom, Weltstraße) und Bau-Kartenstück aus bau.js (Gebäudefelder, Kanten, gebaute Wege,
// Rodung). Keine zweite Wahrheit: Natur kommt wie auf der Karte aus natur.js (Seed, Biom, Hang), Wände und Wege aus bau.js.
// Kerne: Weltkern und Helferkerne (Wegsuche in G6b), nie der Hauptkern (Regel 13). Kosten je Feld fest, eine Karte je Kartenstück (64 × 64) auf Abruf,
// nichts hängt von der Weltgröße ab (Regel 14).
// Wiederverwendet aus 2.0 welt-begehbar.js (Thomas 13.11.2026, als Kopie angepasst): Tempo je Boden (Steinstraße 1,15 · Pflaster 1,1 · Kies/Straße/Brücke 1,0 ·
// Trampelpfad 0,95 · Wiese, Erde, Sand 0,85 · Wald, Nadelstreu 0,75 · Fels, Schnee 0,6 · Sumpf 0,45 · Wasser gesperrt), Karren nur auf Kiesweg und besser
// (dazu Weltstraße, Ortsplatz, Brücke und Lagerboden für Ladestellen), große Bäume und Fels sperren, Türen nur zu Fuß, Tore für alle.
// N7a4a1: Orte und Außenposten sperren über ihre Sperrkarte (ortssperre.js), wenn die Wegsuche sie mitgibt (holeB.ort): Tempo der Feldklasse, Hauswände mit Tür,
// Pferchzäune; ohne holeB.ort alles wie vorher. Kartenstücke mit Gebautem des Spielers gehören nie zum Ort (Park gewinnt).
// N12c2b2: Besucher (Wegsuche mit besucher) gehen nicht über den Dienstweg; Arbeiter und Karren schon (holeB.besucher, sonst wie vorher).
// N7a4b1: Hang und Natur rechnen mit dem eingeebneten Gelände der Orte (holeB.ort.hoch), wie der Bildkern es zeigt.
// LB7a (15.12.2026): Karten mit fest (der eigene Ludus, ludusplatz.js) gelten auch in Kartenstücken mit Gebautem (holeB.ort.fest, holeB.ort.hochF), Klasse 14
// (K_FREI) rechnet wie draußen, aber ohne Natur (Rand des Ludus). Ohne solche Karten alles wie vorher.
// G8: ein gefällter Baum (Stumpf, Feld-Merker Bit 3 aus bau.js) sperrt nicht mehr.
// N12a (Thomas 18.11.2026, AT3_WIRTSCHAFT.md 3.5 Punkt 2, umgesetzt 28.11.2026): Karren fahren überall. Tempo für Karren (von Thomas angenommen): Steinstraße 1,15 ·
// Pflaster 1,1 · Kiesweg 1,0 · Trampelpfad 0,8 · Wiese, Erde, Sand 0,6 · Wald ohne Bäume 0,45 · Sumpf 0,25 · Schnee 0,3 · Hang halbes Tempo. Vorschläge (Regel 11): Fels-Boden
// und Eis 0,3 wie Schnee, Buschland 0,5, Regenwald 0,35, Mangroven 0,2, Furt 0,3, Weltpfad 0,8 wie Trampelpfad; Hang gilt je Feld in beide Richtungen (die Wegsuche
// kennt nur Feldtempo, nicht Richtung). Gesperrt bleiben Wasser ohne Furt oder Brücke, Steg, Fähre, Gebäude (außer Ladestelle), Bäume, Fels, Hang ab zwei Stufen.
// Notausschalter ?n12a=0 (Karren wie G6a nur auf Kiesweg und besser); in Node BG.alt(true).
// Vorschlagswerte (G6a, noch nicht von Thomas bestätigt): Hang mit einer Stufe zu Fuß ×0,9, Karren ×0,85; Hang mit zwei und mehr Stufen zu Fuß ×0,7, Karren gesperrt;
// Furt zu Fuß 0,6, Karren gesperrt; Fähre vorerst gesperrt; Gebäudeboden zu Fuß 0,85; geplante Wände sperren nicht, begonnene und fertige schon (wie FP2a).
(function(root){
'use strict';
function OSm(){return root.AT3ORTSSPERRE||(typeof module!=='undefined'&&module.exports?require('./ortssperre.js'):null)}
function NAT(){return root.AT3NATUR||(typeof module!=='undefined'&&module.exports?require('./natur.js'):null)}
var ST=64, F=ST*ST, WX=ST*9600, WY=ST*4800, MEER=2048, LS=6, GW=F*8, F_ROD=2, Z_PLAN=1, Z_FERTIG=3;
var FUSS=0, KARREN=1, PROFIL=['fuss','karren'];
// Tempo je Biom (0 tiefes Meer, 1 Meer, 2 Strand, 3 Wüste, 4 Steppe, 5 Wald, 6 Sumpf, 7 Tundra, 8 Fels, 9 Schnee, 10 Fluss, 11 See, 12 Eis;
// N2c, freigegeben von Thomas 20.11.2026: 13 Grasland 0,85, 14 Savanne 0,85, 15 Mittelmeer-Buschland 0,8, 16 Regenwald 0,6, 17 Mangroven 0,4)
var BIOM=[0,0,85,85,85,75,45,75,60,60,0,0,60,85,85,80,60,40];
// Weltstraße (weltgen W1b: 1 Pfad, 2 Straße, 3 Brücke, 4 Furt, 5 Steg, 6 Ortsplatz, 7 Fähre) je Profil
var WELT=[[0,95,100,100,60,100,100,0],[0,0,100,100,0,0,100,0]];
// N12a: Karren je Biom und auf Weltstraße und gebautem Weg (Reihenfolge wie BIOM, WELT, GEBAUT)
var BIOM_K=[0,0,60,60,60,45,25,60,30,30,0,0,30,60,60,50,35,20], WELT_K=[0,80,100,100,30,0,100,0], GEBAUT_K=[0,80,100,110,115,0];
var ALT=!!(root.location&&/[?&]n12a=0/.test(root.location.search||'')), WELT_A=WELT[1], GEBAUT_A=[0,0,100,110,115,0];
// Gebauter Weg (bau.js: 1 Trampelpfad, 2 Kiesweg, 3 Pflaster, 4 Steinstraße) je Profil, nur wenn fertig
var GEBAUT=[[0,95,100,110,115,100],GEBAUT_K.slice()];
function alt(an){ALT=!!an;WELT[1]=ALT?WELT_A:WELT_K;var g=ALT?GEBAUT_A:GEBAUT_K;for(var i=0;i<6;i++)GEBAUT[1][i]=g[i]}alt(ALT);   // AR1b: 5 Queue Path nur zu Fuß (Besucher führt später AR2)
var DX=[0,-1,0,1], DY=[-1,0,1,0];
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function stufe(h){h=(h-MEER)>>LS;return h<0?0:h}
function sicht(p){return p._s||(p._s={H:new Uint16Array(p.buffer,p.byteOffset,F),B:new Uint8Array(p.buffer,p.byteOffset+F*2,F),W:new Uint8Array(p.buffer,p.byteOffset+F*3,F)})}
// N7a5a0: Ecke am Wasser wie im Bodenbild (ufer.js: Wasser immer waagrecht, Ufer als Böschung); fehlt ein Stück links/oben, zählt es nicht
var UF_=undefined;function UFB(){if(UF_===undefined)UF_=UFm();return UF_}
function UFm(){if(root.AT3UFER)return root.AT3UFER;try{if(typeof module!=='undefined'&&module.exports)return require('./ufer.js');if(typeof importScripts==='function'){importScripts('ufer.js'+((root.location&&root.location.search)||''));return root.AT3UFER||null}}catch(e){}return null}
function hoehe(hole,X,Y,holeB){if(Y>=WY)Y=WY-1;var p=hole(X>>6,Y>>6);if(!p)return -1;var s=sicht(p),q=((Y&63)<<6)|(X&63),u=UFB();return stufe(u?u.eck(hole,sicht,X,Y,false,holeB&&holeB.ort?function(x,y,h,b){return eben(holeB,x,y,h,b)}:null):eben(holeB,X,Y,s.H[q],s.B[q]))}
// N7a4b1: Hangring und Ortsfläche eingeebnet wie im Bild (ortssperre.js hoch), außer in Kartenstücken mit Gebautem (Park gewinnt)
function eben(holeB,X,Y,h,b){var o=holeB&&holeB.ort;if(!o||!o.hoch)return h;return holeB(X>>6,Y>>6)?(o.hochF?o.hochF(X,Y,h,b):h):o.hoch(X,Y,h,b)}   // LB7a: hochF (Ludus) auch neben Gebautem

// Tempo eines Felds. hole(cx,cy) → Kartenstück des Weltgenerators, holeB(cx,cy) → Bau-Puffer (bau.stueck) oder null. −1 = Kartenstück fehlt.
function tempo(hole,holeB,seed,X,Y,p){if(Y<0||Y>=WY)return 0;X=um(X);
 var w=hole(X>>6,Y>>6);if(!w)return -1;var s=sicht(w),q=((Y&63)<<6)|(X&63),a=holeB?holeB(X>>6,Y>>6):null;
 var ob=holeB&&holeB.ort,ofr=false;if(ob&&(!a||ob.fest)){var ov=a?ob.fest(X,Y):ob(X,Y),oc=ov&15;if(ov>=0){if(oc===14)ofr=true;else if(oc!==13)return OSm().tempo(ov,p)}}   // LB7a: feste Karten auch neben Gebautem, 14 = ohne Natur   // N7a5e2: Klasse 13 (K_WELT, Weltboden im Ort) rechnet wie draußen samt Natur   // N7a4a1: Sperrkarte der Orte (Park gewinnt: Stück mit Gebautem nicht)
 var h0=hoehe(hole,X,Y,holeB),mn=h0,mx=h0;for(var k=1;k<4;k++){var h=hoehe(hole,um(X+(k&1)),Y+(k>>1),holeB);if(h<0)return -1;if(h<mn)mn=h;if(h>mx)mx=h}
 var steil=mx-mn,b=s.B[q],wv=s.W[q],t;
 if(ob&&!a&&ob.weg){var w2=ob.weg(X,Y);if(w2>=0)wv=w2}                                          // N7a5b1: Weltweg im Hangring an den Ausgang (wie im Bild)
 if(a&&a[q]){var ga=a[q];t=ga===6?0:ga===7?(p===FUSS?100:0):p===FUSS?85:ga===1?100:0}            // Gebäudeboden; Karren nur ins Lager (Ladestelle); AR1b: Anlage gesperrt, Häuschen zu Fuß
 else{var g=a&&a.length>GW?a[GW+q]:0;
  if(g&&((g>>4)&3)===Z_FERTIG)t=holeB.besucher&&(g>>6)===3?0:GEBAUT[p][g&7];   // N12c2b2: Dienstweg (Klasse 3 in Bits 6–7) für Besucher gesperrt (holeB.besucher setzt die Wegsuche)
  else if(wv)t=WELT[p][wv];
  else{t=p===FUSS?BIOM[b]:ALT?0:BIOM_K[b];
   if(t&&!ofr&&!(a&&(a[3*F+q]&(F_ROD|8)))){var n=NAT().art(seed,X,Y,b,0,steil);if(NAT().sperrt(n))t=0}}}   // natur.js: Bäume und Fels sperren (N2d: Tabelle dort)
 if(!t)return 0;
 if(steil>=2){if(p===KARREN)return 0;t=(t*70/100)|0}else if(steil===1)t=(t*(p===KARREN?(ALT?85:50):90)/100)|0;
 return t}

// Darf man über die Kante an Seite s (0 Nord, 1 West, 2 Süd, 3 Ost) des Felds X,Y? Wand sperrt alle, Tür nur Karren, Tor niemanden; geplant sperrt nicht.
function kante(holeB,X,Y,s,p){if(!holeB)return true;X=um(X);var t,kx=X,ky=Y,arr;
 if(holeB.ort&&!ortKante(holeB,X,Y,s))return false;
 if(s===0){arr=1}else if(s===1){arr=2}else if(s===2){ky=Y+1;arr=1;if(ky>=WY)return false}else{kx=um(X+1);arr=2}
 var a=holeB(kx>>6,ky>>6);if(!a)return true;var v=a[arr*F+(((ky&63)<<6)|(kx&63))];t=v&3;if(!t||((v>>4)&3)===Z_PLAN)return true;
 return t===3||(t===2&&p===FUSS)}

// N7a4a1: Kanten der Sperrkarte (Hauswand mit Tür, Pferchzaun) zwischen X,Y und dem Nachbarn an Seite s; Stücke mit Gebautem gehören nicht zum Ort
function ortKante(holeB,X,Y,s){var nx=um(X+DX[s]),ny=Y+DY[s],o=holeB.ort,a=holeB(X>>6,Y>>6)?-1:o(X,Y),b=ny<0||ny>=WY||holeB(nx>>6,ny>>6)?-1:o(nx,ny);
 return a<0&&b<0?true:OSm().kante(a,b,s)}
// Schritt von X,Y nach Seite s: Tempo des Zielfelds oder 0 (gesperrt), −1 (Kartenstück fehlt).
function schritt(hole,holeB,seed,X,Y,s,p){if(!kante(holeB,X,Y,s,p))return 0;var ny=Y+DY[s];if(ny<0||ny>=WY)return 0;return tempo(hole,holeB,seed,X+DX[s],ny,p)}

// Karte eines Kartenstücks für ein Profil: je Feld ein Byte Tempo (0 gesperrt) und ein Byte Ausgänge (Bit s = Kante s offen). Für die Wegsuche (G6b).
// aus = {t: Uint8Array(4096), k: Uint8Array(4096)} (wird gefüllt). false, wenn ein nötiges Kartenstück fehlt.
function karte(hole,holeB,seed,cx,cy,p,aus){var x0=cx*ST,y0=cy*ST,i,j,X,Y,v;
 for(j=0;j<ST;j++)for(i=0;i<ST;i++){X=x0+i;Y=y0+j;v=tempo(hole,holeB,seed,X,Y,p);if(v<0)return false;aus.t[(j<<6)|i]=v}
 for(j=0;j<ST;j++)for(i=0;i<ST;i++){var o=0;X=x0+i;Y=y0+j;if(aus.t[(j<<6)|i])for(var s=0;s<4;s++)if(kante(holeB,X,Y,s,p))o|=1<<s;aus.k[(j<<6)|i]=o}
 return true}

// N6b4b1: Tempo × 100 auf einer Feldart des Umlands (LD = landwirtschaft.js daten(), id = Kultur). Karren fahren nie über Felder, nur auf Feldwegen;
// gesperrte Feldarten (Nassfelder, Teiche, Pferche, Schuppen) 0. Die Werte stehen in daten/landwirtschaft.json. Die Wegsuche bekommt Felder mit N7a,
// wenn die Ortsbilder in die Kartenstücke kommen; bis dahin nutzen Ortsplan und Tests diese Funktion direkt.
function LWm(){return root.AT3LANDW||(typeof module!=='undefined'&&module.exports?require('./landwirtschaft.js'):null)}
function feldart(LD,id,p){var L=LWm(),b=L&&LD?L.begehbar(LD,id):null;return !b||p===KARREN?0:b.fuss}
var BG={alt:alt,get ALT(){return ALT},BIOM_K:BIOM_K,FUSS:FUSS,KARREN:KARREN,PROFIL:PROFIL,BIOM:BIOM,WELT:WELT,GEBAUT:GEBAUT,tempo:tempo,kante:kante,schritt:schritt,karte:karte,feldart:feldart,hoehe:hoehe};
if(typeof module!=='undefined'&&module.exports)module.exports=BG;else root.AT3BEGEH=BG;
})(typeof self!=='undefined'?self:this);
