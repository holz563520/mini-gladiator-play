// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, SF4): die Schmiede lebt. Amboss, Schleifstein, Blasebalg, Löschfass, Werkzeugwand, zwei Werkbänke und
// Kohlekiste stehen als einzelne Teile im Schmiedehof. Langer Druck (0,45 s) greift ein Teil, Ziehen verschiebt es, es rastet im 8er-Raster auf den nächsten freien
// Platz ein (grün), sonst springt es zurück. Lage im AT3-Spielstand (Feld spiel.l4s über AT3SPIELSTAND.ludusTeile, fehlt es: Grundaufstellung).
// Schmied und Lehrling (echte 1.0-Figuren, einmal vorgezeichnet in schmiede-leute.png, tools/sf4-schmiedeleute.cjs) gehen zu den Teilen, wo sie gerade stehen:
// Schmied wärmt an der Esse, hämmert am Amboss (Funken), löscht im Fass (Dampf), holt Werkzeug, ab und zu dreht er den Schleifstein (Funken); Lehrling holt Kohle,
// pumpt den Blasebalg (Glut der Esse wird heller), arbeitet an der Werkbank. Wege im kleinen Hofraster (8 × 8), um die Teile herum.
// · Größen in Figurenhöhen (Regel 9): Amboss 0,35, Schleifstein 0,5, Blasebalg 0,4 lang, Fass 0,45, Werkbank 0,5, Kiste 0,35, Werkzeugwand 1,25.
//   Arbeitsplätze nach den Abständen der 1.0-Schmiede (forge-ui.js stations, arena.js Werkstatthaltungen): Hammerkopf trifft die Amboss-Bahn, Zange liegt in der Esse.
// · Überlappung (Regel 6, 12): jedes Teil ein vorgezeichnetes Bild, ebene 'sortiert', fy = vordere Fußlinie (wandert beim Verschieben mit). Bewegte Teile
//   (Blasebalg, Schleifstein) als Leben 'sortiert' mit fy knapp hinter dem Teil, Funken und Dampf als Leben 'oben', Glut der Esse als Leben 'sortiert' an der Hauswand.
//   Sperrfläche je Teil: Grundfläche plus L4.RAND zur Seite (wie die Häuser), Arbeitsplatz davor bleibt frei.
// · Freie Plätze: im Schmiedehof (orte.js forge.hof), nicht in Sperrflächen anderer Dinge, nicht auf den Wegen (20 Punkte um jede Kante des Wegnetzes bleiben frei)
//   und nicht vor der Esse. Alle Arbeitsplätze müssen von der Schmiedetür aus erreichbar bleiben. Grundflächen überlappen nie.
// · Leistung (Regel 5, 13): Teile und alle Bewegungsbilder einmal vorgezeichnet, je Bild nur drawImage. Leben ruhen (Bildrate fast 0), solange niemand arbeitet.
//   Eigene Rechnung nur in einem kleinen Takt (Lage der zwei Leute), außer Sicht alle 0,5 s.
// Schnittstelle für Werkzeuge und spätere Schritte: L4.schmiede (teile, lage, setze, gueltig, plaetze, stand, laden, grund, glut, leute, zufall).
// · Grom (15.12.2026): der Schmied ist Grom Ironeye (dist/grom.js, Bogen grom-schmied.png, Werkzeug tools/at3-grom-bogen.cjs). Nach links hat er eigene Zeilen, weil Eisenauge, Narben und
//   Ohrstumpf beim Spiegeln auf die falsche Seite kämen. Antippen: ludus/grom.js. Notausschalter ?grom=0 (vorheriger Schmied, nicht antippbar).
// · KH9a (MEDICUS_FAHRPLAN.md): Grom besucht Valeria. grom.fort() gibt seine Figur an unten/kh-valeria.js ab, bis grom.daheim() sie zurückholt; solange macht der Lehrling allein Unsinn (UNSINN).
// Notausschalter: ?sf4=0 (dann bleibt der Schmiedehof leer). Test: ?sf4zufall=N stellt die Teile zufällig (Seed N) auf freie Plätze.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var L4=root.L4;if(!L4||!L4.ortVon||L4.schmiede)return;
var Q=root.location&&root.location.search||'';
if(/[?&]sf4=0\b/.test(Q))return;
var FORGE=L4.ortVon('forge');if(!FORGE||!FORGE.hof)return;
var M=L4.MASS,RAND=L4.RAND,Z=L4.ZELLE,GK=L4.gehkarte;
function m(f){return Math.round(f*M)}
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function oval(g,x,y,rx,ry,c){g.fillStyle=c;var ri=Math.round(ry);for(var dy=-ri;dy<=ri;dy++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));g.fillRect(Math.round(x)-w,Math.round(y)+dy,w*2+1,1)}}
function linie(g,x0,y0,x1,y1,c,d){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,d||1,d||1,c)}
function al(g,a,f){var o=g.globalAlpha;g.globalAlpha=a;f();g.globalAlpha=o}
function leinwand(w,h){return L4._leinwand?L4._leinwand(w,h):(function(){var c=root.document.createElement('canvas');c.width=w;c.height=h;return c})()}

// ── Schmiedehof und Esse (aus orte.js / haeuser-ost.js: Hauswand FY, Esse rechts neben der Tür) ──
var HOF=FORGE.hof,FY=FORGE.rect.y+FORGE.rect.h,TUER=FORGE.tuer;
var ESSE={x:TUER.x+40+39,y:FY-12};                       // Mitte der Glut (haeuser-ost.js: EX=TX+40, EW=78, Glut bei FY-12)
var HEIZ={x:ESSE.x-32,y:FY+12,dir:1};                     // Schmied an der Esse: Zange (1.0: +35, −28) liegt in der Glut
var GX0=Math.floor((HOF.x-8)/Z),GY0=Math.floor((FY+2)/Z),GX1=Math.ceil((HOF.x+HOF.w+8)/Z),GY1=Math.ceil((HOF.y+HOF.h+16)/Z),GW=GX1-GX0,GH=GY1-GY0;
var urGk=null,zone=null,gasse=null;                       // Gehkarte vor SF4, erlaubte Zellen, Wegzellen (frei halten)

// ── Teile: Maße in Weltpunkten (w breit, h hoch über der Fußlinie, d tief), Arbeitsplatz (dx, dy vom Fußpunkt, Blickrichtung), Grundaufstellung (cx, fy) ──
var TEILE=[
 {id:'werkzeugwand',name:'Tool wall',w:46,h:m(1.25),d:10,ap:{dx:-6,dy:12,dir:-1},grund:[576,384]},
 {id:'werkbank1',name:'Workbench',w:58,h:m(.5),d:16,ap:{dx:-31,dy:8,dir:1},grund:[640,392]},
 {id:'amboss',name:'Anvil',w:34,h:m(.35),d:12,ap:{dx:-26,dy:9,dir:1},grund:[704,440]},
 {id:'schleifstein',name:'Grindstone',w:34,h:m(.5),d:14,ap:{dx:-29,dy:6,dir:1},grund:[608,448]},
 {id:'werkbank2',name:'Workbench',w:58,h:m(.48),d:16,ap:{dx:-31,dy:8,dir:1},grund:[872,432]},
 {id:'kohlekiste',name:'Coal box',w:32,h:m(.35),d:14,ap:{dx:-18,dy:8,dir:1},grund:[872,392]},
 {id:'blasebalg',name:'Bellows',w:26,h:20,d:12,ap:{dx:-24,dy:4,dir:1},grund:[928,400]},
 {id:'loeschfass',name:'Quenching barrel',w:24,h:m(.45),d:14,ap:{dx:-36,dy:4,dir:1},grund:[816,432]}];
var T={};TEILE.forEach(function(t){T[t.id]=t;t.cx=t.grund[0];t.fy=t.grund[1]});

// ── Zeichnungen der Teile (einmal vorgezeichnet; Ursprung = linke Kante, Fußlinie bei Bildhöhe − 4) ──
var UNTEN=4;
function schatten(g,t){al(g,.28,function(){oval(g,t.w/2+2,t.h+2+1,t.w/2+1,3,'#231d14')})}
var MALER={
 amboss:function(g,t){var b=t.h+2,cx=t.w/2+2;
  R(g,cx-7,b-12,14,12,'#6e4e30');R(g,cx-7,b-12,3,12,'#86613c');for(var i=0;i<4;i++)R(g,cx-6+i*4,b-11+(i%2)*3,1,8,'#553b24');R(g,cx-8,b-2,16,2,'#4a3422');   // Holzklotz
  R(g,cx-6,b-14,12,3,'#3a3f42');R(g,cx-9,b-19,20,5,'#4b5256');R(g,cx-9,b-19,20,1,'#8e989c');R(g,cx+11,b-18,5,3,'#4b5256');R(g,cx+15,b-17,2,1,'#4b5256');   // Bahn und Horn
  R(g,cx-11,b-18,2,3,'#3f4548');R(g,cx-3,b-19,2,1,'#2a2e30');R(g,cx+5,b-19,1,1,'#2a2e30');R(g,cx-4,b-17,3,1,'#5e676b')},          // Kerbe in der Bahn
 schleifstein:function(g,t){var b=t.h+2,x=2;
  R(g,x+1,b-8,30,7,'#6e5236');R(g,x+1,b-8,30,1,'#8a6a46');R(g,x+3,b-7,26,4,'#3c4a4c');R(g,x+3,b-7,26,1,'#5b6e70');           // Trog mit trübem Wasser
  R(g,x+5,b-20,3,19,'#5b4330');R(g,x+24,b-20,3,19,'#5b4330');R(g,x+5,b-20,1,19,'#7a5c40');R(g,x+24,b-20,1,19,'#7a5c40');      // Gestell
  linie(g,x+27,b-16,x+31,b-12,'#5b4330',2);R(g,x+30,b-13,3,4,'#3a2a1e')},                                                       // Kurbel
 blasebalg:function(g,t){var b=t.h+2,x=2;
  R(g,x+3,b-6,3,6,'#5b4330');R(g,x+18,b-6,3,6,'#5b4330');R(g,x+1,b-8,24,3,'#6e5236');R(g,x+1,b-8,24,1,'#8a6a46');              // Bock
  R(g,x+22,b-12,6,3,'#5e6266');R(g,x+26,b-12,2,2,'#2a2e30')},                                                                    // Düse
 loeschfass:function(g,t){var b=t.h+2,x=2,w=t.w,h=t.h;
  for(var i=0;i<w;i+=4){var c=['#7a5534','#8a6240','#6e4b2e'][(i/4)%3];R(g,x+i,b-h+1,4,h-1,c);R(g,x+i,b-h+1,1,h-1,'#9a7250')}
  R(g,x,b-h+3,w,2,'#3c3f40');R(g,x,b-5,w,2,'#3c3f40');R(g,x,b-h+3,w,1,'#6e7274');                                               // Reifen
  oval(g,x+w/2,b-h+1,w/2-1,3,'#2c2a22');oval(g,x+w/2,b-h+1,w/2-3,2,'#25343a');R(g,x+4,b-h+1,5,1,'#5f7a82');                       // Wasser
  R(g,x+w-6,b-12,4,5,'#c9bfa4');R(g,x+w-5,b-11,2,1,'#8e8570');R(g,x+w-6,b-8,1,2,'#c9bfa4')},                                     // Lumpen im Riss
 werkzeugwand:function(g,t){var b=t.h+2,x=2,w=t.w,top=b-t.h;
  R(g,x,top+4,3,t.h-4,'#4e3826');R(g,x+w-3,top+4,3,t.h-4,'#4e3826');                                                             // Pfosten
  for(var yy=top+6;yy<b-14;yy+=6)R(g,x+3,yy,w-6,5,yy%12?'#7a5c3e':'#6e5236'),R(g,x+3,yy,w-6,1,'#94724e');
  R(g,x-1,top+3,w+2,3,'#5b4330');R(g,x+1,top+2,4,1,'#5b4330');R(g,x+w-6,top+1,5,2,'#5b4330');                                     // ausgefranste Kante oben
  linie(g,x+8,top+10,x+8,top+30,'#4b5147',1);linie(g,x+10,top+10,x+11,top+30,'#4b5147',1);                                       // Zange
  R(g,x+16,top+10,1,16,'#7a5232');R(g,x+14,top+8,5,4,'#515e55');                                                                 // Hammer
  R(g,x+24,top+10,1,14,'#7a5232');R(g,x+22,top+9,6,3,'#6e7a72');                                                                 // zweiter Hammer
  al(g,.55,function(){R(g,x+32,top+9,7,2,'#2a2018');R(g,x+35,top+11,1,14,'#2a2018')});                                          // Umriss eines Werkzeugs, das fehlt
  linie(g,x+12,top+34,x+30,top+40,'#9aa2a0',1);R(g,x+10,top+33,3,3,'#7a5232');                                                   // Feile
  R(g,x+3,b-14,w-6,2,'#5b4330')},
 werkbank:function(g,t){var b=t.h+2,x=2,w=t.w,top=b-t.h;
  R(g,x+2,top+4,4,t.h-4,'#5b4330');R(g,x+w-6,top+4,4,t.h-4,'#5b4330');R(g,x+4,b-8,w-8,2,'#4e3826');                              // Beine, Querbrett
  R(g,x,top,w,5,'#8a6a46');R(g,x,top,w,1,'#a8855a');R(g,x,top+4,w,1,'#5b4330');for(var i=6;i<w;i+=11)R(g,x+i,top+1,1,3,'#6e5236');
  R(g,x+3,top-4,7,4,'#4b5256');R(g,x+3,top-4,7,1,'#8e989c');R(g,x+5,top+5,3,5,'#4b5256')},                                       // Schraubstock
 kohlekiste:function(g,t){var b=t.h+2,x=2,w=t.w,top=b-t.h;
  R(g,x,top+3,w,t.h-3,'#6e5236');for(var i=0;i<w;i+=8)R(g,x+i,top+3,1,t.h-3,'#4e3826');R(g,x,top+3,w,1,'#8a6a46');R(g,x,b-3,w,1,'#4e3826');
  for(var k=0;k<26;k++)R(g,x+2+hs(k)*(w-5),top+hs(k*3.1)*4,3,2,hs(k*7)>.5?'#1f1d1c':'#34302c');                                  // Kohle
  linie(g,x+w-9,top-8,x+w-5,top+4,'#7a5232',2);R(g,x+w-11,top-11,6,4,'#4b5256')}};                                               // Schaufel steckt drin
MALER.werkbank1=function(g,t){MALER.werkbank(g,t);var top=t.h+2-t.h;
 linie(g,20,top-1,44,top-3,'#c4cfbd',1);R(g,44,top-4,4,2,'#7a5232');R(g,28,top+1,2,1,'#a33a28')};                                // krumme Klinge mit Blutfleck
MALER.werkbank2=function(g,t){MALER.werkbank(g,t);var top=t.h+2-t.h;
 R(g,16,top-3,14,3,'#5e676b');R(g,30,top-3,3,3,'#7a5232');for(var i=0;i<7;i++)R(g,38+i*2,top+1,1,3,'#3a2414');R(g,38,top+2,13,1,'#3a2414')};   // Helm mit Delle, Strichliste

function teilBild(t){var c=leinwand(t.w+4,t.h+2+UNTEN+2),g=c.getContext('2d');g.imageSmoothingEnabled=false;schatten(g,t);(MALER[t.id]||MALER.werkbank)(g,t);return c}

// ── Bewegte Teile, Funken, Dampf, Glut: kleine Bildstreifen, einmal vorgezeichnet ──
var N8=8;
function streifen(w,h,n,male){var c=leinwand(w*n,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;for(var i=0;i<n;i++){g.save();g.translate(i*w,0);male(g,i);g.restore()}return{c:c,w:w,h:h,n:n}}
var BALG=streifen(30,26,N8,function(g,i){var p=(1-Math.cos(i/N8*2*Math.PI))/2,top=6+Math.round(p*5);   // p 0 = offen, 1 = zusammengedrückt
 for(var y=top;y<18;y+=2)R(g,5,y,18-(y-top)/3,2,y%4?'#7a4a2e':'#5e3822');R(g,5,top,18,2,'#8a6a46');R(g,4,17,20,2,'#6e5236');R(g,9,top+3,4,3,'#9a6a44');   // Leder mit Flicken
 linie(g,6,top+1,1,top-2,'#5b4330',2);R(g,0,top-4,3,3,'#3a2a1e')});                                                            // Hebel zum Lehrling
var RAD=streifen(22,22,4,function(g,i){oval(g,11,11,9,9,'#8a7e64');oval(g,11,11,8,8,'#a3967a');R(g,3,10,16,1,'#8a7e64');
 for(var k=0;k<3;k++){var a=(i/4+k/3)*2*Math.PI;R(g,11+Math.cos(a)*6,11+Math.sin(a)*6,2,2,'#6e6450')}R(g,10,10,3,3,'#3a2a1e')});
var FUNKEN=streifen(40,30,N8,function(g,i){var u=i/(N8-1);for(var n=0;n<7;n++){var a=-Math.PI*(.15+n/7*.7),r=4+u*(10+hs(n)*8);
 R(g,20+Math.cos(a)*r,24+Math.sin(a)*r+u*u*6,1,1,n%2?'#ffd899':'#e99a46');if(u<.5)R(g,20+Math.cos(a)*r*.6,24+Math.sin(a)*r*.6,1,1,'#fff0c0')}});
var DAMPF=streifen(24,34,N8,function(g,i){for(var n=0;n<4;n++){var u=((i/N8)+n/4)%1;al(g,(1-u)*.55,function(){R(g,8+n*3+Math.sin(u*5+n)*2,28-u*24,2+u*4,3+u*3,'#d3d3bd')})}});
var GLUT=streifen(44,30,4,function(g,i){var k=(i+1)/4;al(g,.35+.5*k,function(){oval(g,22,20,12+k*4,7+k*2,'#f08a30')});al(g,.5+.4*k,function(){oval(g,21,19,6+k*3,4+k,'#ffd870')});
 for(var n=0;n<3+i*2;n++)R(g,8+hs(n+i*9)*28,4+hs(n*3+i)*14,1,2,'#ffe3a2')});

// ── Gehkarte, freie Plätze ──
function zi(cx,cy){return(cy-GY0)*GW+(cx-GX0)}
function inGitter(cx,cy){return cx>=GX0&&cy>=GY0&&cx<GX1&&cy<GY1}
function dSeg(px,py,a,b){var vx=b.x-a.x,vy=b.y-a.y,l=vx*vx+vy*vy,u=l?Math.max(0,Math.min(1,((px-a.x)*vx+(py-a.y)*vy)/l)):0;return Math.hypot(a.x+u*vx-px,a.y+u*vy-py)}
function vorbereiten(){urGk=new Uint8Array(GW*GH);zone=new Uint8Array(GW*GH);gasse=new Uint8Array(GW*GH);
 var N=L4.netz(),kanten=[],seen={};for(var a in N.nach)N.nach[a].forEach(function(e){var k=a<e[0]?a+'|'+e[0]:e[0]+'|'+a;if(seen[k])return;seen[k]=1;kanten.push([N.map[a],N.map[e[0]]])});
 for(var cy=GY0;cy<GY1;cy++)for(var cx=GX0;cx<GX1;cx++){var i=zi(cx,cy),x=cx*Z+Z/2,y=cy*Z+Z/2;urGk[i]=GK.wert(x,y);
  var drin=x>=HOF.x&&x<=HOF.x+HOF.w&&y>=FY&&y<=HOF.y+HOF.h&&urGk[i]!==2;
  for(var k=0;k<kanten.length&&drin;k++)if(dSeg(x,y,kanten[k][0],kanten[k][1])<20){gasse[i]=1}
  if(Math.abs(x-HEIZ.x)<16&&y<HEIZ.y+10)gasse[i]=1;                                                  // vor der Esse bleibt Platz für den Schmied
  zone[i]=drin?1:0}}
function x0(t){return t.cx-Math.round(t.w/2)}
function sperre(t,cx,fy){return{x:cx-Math.round(t.w/2)-RAND,y:fy-t.d-Z,w:t.w+2*RAND,h:t.d+Z+2}}   // wie die Häuser: seitlich L4.RAND, vorn bis fy + 2
function fuss(t,cx,fy){return{x:cx-Math.round(t.w/2)-4,y:fy-t.d,w:t.w+8,h:t.d+2}}
function zellen(r,f){for(var cy=Math.floor(r.y/Z);cy<=Math.floor((r.y+r.h)/Z);cy++)for(var cx=Math.floor(r.x/Z);cx<=Math.floor((r.x+r.w)/Z);cx++){var mx=cx*Z+Z/2,my=cy*Z+Z/2;
 if(mx>=r.x&&mx<=r.x+r.w&&my>=r.y&&my<=r.y+r.h)if(f(cx,cy)===false)return false}return true}
function schnitt(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h}
function platz(t,cx,fy){return{x:cx+t.ap.dx,y:fy+t.ap.dy,dir:t.ap.dir}}
// Belegte Zellen: Sperrflächen aller Teile (mit lage: {id:[cx,fy]} als Vorschlag)
function belegung(lage){var b=new Uint8Array(GW*GH);TEILE.forEach(function(t){var p=lage[t.id];zellen(sperre(t,p[0],p[1]),function(cx,cy){if(inGitter(cx,cy))b[zi(cx,cy)]=1})});return b}
function frei(b,cx,cy){if(!inGitter(cx,cy))return false;var i=zi(cx,cy);return urGk[i]!==2&&!b[i]}
function erreichbar(b,ziele){var start=[Math.floor(TUER.x/Z),Math.floor((TUER.y+4)/Z)];if(!inGitter(start[0],start[1]))return true;
 var w=new Uint8Array(GW*GH),q=[start],i=0;w[zi(start[0],start[1])]=1;
 while(i<q.length){var c=q[i++];for(var d=0;d<4;d++){var nx=c[0]+[1,-1,0,0][d],ny=c[1]+[0,0,1,-1][d];if(!frei(b,nx,ny)||w[zi(nx,ny)])continue;w[zi(nx,ny)]=1;q.push([nx,ny])}}
 for(var k=0;k<ziele.length;k++){var zx=Math.floor(ziele[k].x/Z),zy=Math.floor(ziele[k].y/Z);if(!inGitter(zx,zy)||!w[zi(zx,zy)])return false}return true}
function lageJetzt(){var o={};TEILE.forEach(function(t){o[t.id]=[t.cx,t.fy]});return o}
// Darf Teil t bei (cx, fy) stehen, während die anderen bleiben (oder wie in lage stehen)?
var WARUM='';   // Grund der letzten Ablehnung (für Tests und das Werkzeug)
function gueltig(id,cx,fy,lage){var t=T[id];WARUM='raster';if(!t||cx%Z||fy%Z)return false;lage=lage||lageJetzt();var L={};for(var k in lage)L[k]=lage[k];L[id]=[cx,fy];
 WARUM='ausserhalb';if(!zellen(fuss(t,cx,fy),function(x,y){return inGitter(x,y)&&zone[zi(x,y)]===1&&!gasse[zi(x,y)]}))return false;
 WARUM='weg';if(!zellen(sperre(t,cx,fy),function(x,y){return!inGitter(x,y)||!gasse[zi(x,y)]}))return false;
 var f=fuss(t,cx,fy);for(var j=0;j<TEILE.length;j++){var o=TEILE[j];if(o===t)continue;WARUM='ueberlappt '+o.id;if(schnitt(f,fuss(o,L[o.id][0],L[o.id][1])))return false}
 var b=belegung(L),ziele=[HEIZ];for(j=0;j<TEILE.length;j++){var p=platz(TEILE[j],L[TEILE[j].id][0],L[TEILE[j].id][1]);WARUM='arbeitsplatz '+TEILE[j].id;if(!frei(b,Math.floor(p.x/Z),Math.floor(p.y/Z)))return false;ziele.push(p)}
 WARUM='unerreichbar';if(!erreichbar(b,ziele))return false;WARUM='';return true}
function plaetze(id,lage){var out=[];for(var fy=GY0*Z;fy<GY1*Z;fy+=Z)for(var cx=GX0*Z;cx<GX1*Z;cx+=Z)if(gueltig(id,cx,fy,lage))out.push([cx,fy]);return out}
function gehkarteSetzen(){for(var cy=GY0;cy<GY1;cy++)for(var cx=GX0;cx<GX1;cx++){var i=zi(cx,cy),v=urGk[i];if(GK.d[cy*GK.b+cx]!==v)GK.d[cy*GK.b+cx]=v}
 TEILE.forEach(function(t){GK.setze(sperre(t,t.cx,t.fy),2)});belegt=belegung(lageJetzt())}
var belegt=null;

// ── Bilder und Leben anmelden ──
function bildLage(t){var b=t.bild;b.x=x0(t)-2;b.y=t.fy-t.h-2;b.fy=t.fy;b.fuss=fuss(t,t.cx,t.fy);
 if(t.anim){var a=t.anim;a.rect.x=t.cx+a.dx;a.rect.y=t.fy+a.dy;a.fy=t.fy+.5}}
function anmelden(){TEILE.forEach(function(t){var img=teilBild(t);t.bild=L4.bild({id:'sf4-'+t.id,ort:null,x:0,y:0,w:img.width,h:img.height,fy:t.fy,img:img,ebene:'sortiert'});
  if(t.id==='blasebalg')t.anim=L4.leben({id:'sf4-balg',rect:{x:0,y:0,w:BALG.w,h:BALG.h},dx:-15,dy:-BALG.h+1,ebene:'sortiert',fy:0,fps:.0001,male:function(g,tt){var aktiv=werk('blasebalg');
   var i=aktiv?Math.floor(tt/PER.bench*N8)%N8:0;g.drawImage(BALG.c,i*BALG.w,0,BALG.w,BALG.h,this.rect.x,this.rect.y,BALG.w,BALG.h)}});
  if(t.id==='schleifstein')t.anim=L4.leben({id:'sf4-rad',rect:{x:0,y:0,w:RAD.w,h:RAD.h},dx:-11,dy:-m(.5)-1,ebene:'sortiert',fy:0,fps:.0001,male:function(g,tt){var aktiv=werk('schleifstein');
   var i=aktiv?Math.floor(tt*8)%4:0;g.drawImage(RAD.c,i*RAD.w,0,RAD.w,RAD.h,this.rect.x,this.rect.y,RAD.w,RAD.h)}});
  bildLage(t)});
 FUNK=L4.leben({id:'sf4-funken',rect:{x:0,y:0,w:FUNKEN.w,h:FUNKEN.h},ebene:'oben',fps:.0001,male:function(g,tt){if(!werk('amboss'))return;var u=tt%PER.hammer;if(u<.66||u>.94)return;
  var s=Math.min(N8-1,Math.floor((u-.66)/.28*N8));g.drawImage(FUNKEN.c,s*FUNKEN.w,0,FUNKEN.w,FUNKEN.h,this.rect.x,this.rect.y,FUNKEN.w,FUNKEN.h)}});   // Schlag bei 0,66–0,94 des 1,2-s-Takts, wie das Bild des Schmieds
 FUNKS=L4.leben({id:'sf4-funken-stein',rect:{x:0,y:0,w:FUNKEN.w,h:FUNKEN.h},ebene:'oben',fps:.0001,male:function(g,tt){if(!werk('schleifstein'))return;var s=Math.floor(tt*12)%N8;
  g.drawImage(FUNKEN.c,s*FUNKEN.w,0,FUNKEN.w,FUNKEN.h,this.rect.x,this.rect.y,FUNKEN.w,FUNKEN.h)}});
 DAMPFL=L4.leben({id:'sf4-dampf',rect:{x:0,y:0,w:DAMPF.w,h:DAMPF.h},ebene:'oben',fps:.0001,male:function(g,tt){if(!werk('loeschfass'))return;var i=Math.floor(tt*6)%N8;g.drawImage(DAMPF.c,i*DAMPF.w,0,DAMPF.w,DAMPF.h,this.rect.x,this.rect.y,DAMPF.w,DAMPF.h)}});
 GLUTL=L4.leben({id:'sf4-glut',rect:{x:ESSE.x-GLUT.w/2,y:ESSE.y-20,w:GLUT.w,h:GLUT.h},ebene:'sortiert',fy:FY+.5,fps:.0001,male:function(g,tt){if(!werk('blasebalg')||root.L4GEB&&L4GEB.ersetzt('forge'))return;   // GB0: das neue Haus malt seine Glut selbst (L4.schmiede.glut())
  var p=(1-Math.cos((tt%PER.bench)/PER.bench*2*Math.PI))/2,i=Math.min(3,Math.floor(p*4));g.drawImage(GLUT.c,i*GLUT.w,0,GLUT.w,GLUT.h,this.rect.x,this.rect.y,GLUT.w,GLUT.h)}});
 effekteLage()}
var FUNK=null,FUNKS=null,DAMPFL=null,GLUTL=null;
// Lage der Funken und des Dampfs folgt den Teilen; geändert nur beim Verschieben (dann malt das Feld ohnehin ganz neu), nie während ein Leben läuft.
function effekteLage(){var a=T.amboss,s=T.schleifstein,f=T.loeschfass,r;
 r=FUNK.rect;r.x=a.cx-19;r.y=a.fy-a.h-24;r=FUNKS.rect;r.x=s.cx-26;r.y=s.fy-m(.5)-14;
 r=DAMPFL.rect;r.x=f.cx-DAMPF.w/2;r.y=f.fy-f.h-DAMPF.h+6}

// ── Schmied und Lehrling ──
var CW=72,CH=84,AX=24,AY=70;                                         // Aufbau von schmiede-leute.png (tools/sf4-schmiedeleute.cjs)
var ZEILE={schmied:{stand:0,walk:1,heat:2,hammer:3,quench:4,grind:5,rack:6},lehrling:{stand:7,walk:8,bench:9}};
var NBILD={stand:1,walk:8,heat:2,hammer:8,quench:8,grind:2,rack:2,bench:8},PER={stand:1,walk:2*Math.PI/5,heat:1.6,hammer:1.2,quench:Math.PI,grind:1,rack:1.2,bench:2*Math.PI/5};
var GROM=!/[?&]grom=0\b/.test(Q),GBOGEN=null,GLINKS=7,GZEILE={stand:0,walk:1,heat:2,hammer:3,quench:4,grind:5,rack:6},gromHalt=false,GAPI={tippen:null,halt:function(an){gromHalt=!!an}},ALLEIN=false;
var BOGEN=null,TEMPO=34,SCHRITT=TEMPO*PER.walk;                     // 1.0-Gang: 34 Weltpunkte je Sekunde
// Arbeitsplan wie die 1.0-Schmiede (forge-ui.js masterJobs/helperJobs): [Ort, Haltung, Sekunden]; Schleifstein nur jede zweite Runde
var PLAN={schmied:[['esse','heat',4],['amboss','hammer',7],['loeschfass','quench',3],['schleifstein','grind',5,2],['werkzeugwand','rack',2],['werkbank2','stand',3]],
 lehrling:[['kohlekiste','bench',3],['blasebalg','bench',8],['werkbank1','bench',4],['blasebalg','bench',7],['werkbank1','stand',2]]};
// KH9a: allein in der Schmiede probiert der Lehrling alles aus, was er sonst nicht anfassen darf
var UNSINN=[['amboss','bench',6],['loeschfass','bench',3],['schleifstein','bench',5],['werkzeugwand','bench',2],['amboss','bench',4],['esse','stand',2],['blasebalg','bench',4]];
function plan(p){return ALLEIN&&p.wer==='lehrling'?UNSINN:PLAN[p.wer]}
var LEUTE=[],halt=false;   // halt: Werkzeuge frieren alles ein (Vergleich Teilneuzeichnen = Vollbild)
function leute(){[['schmied',HEIZ.x,HEIZ.y],['lehrling',T.blasebalg.cx-24,T.blasebalg.fy+4]].forEach(function(e,n){
 var p={id:'sf4-'+e[0],wer:e[0],x:e[1],y:e[2],fy:e[2],bw:CW-AX,bh:AY+2,dir:1,job:n?1:0,runde:0,jt:0,weg:null,lauf:0,haltung:'stand',male:function(g,tt){figurMalen(g,this,tt)}};
 if(!n&&GROM){p.tw=15;p.th=62;p.tippen=function(){if(GAPI.tippen)GAPI.tippen()}}
 LEUTE.push(p);L4.figur(p);jobStart(p)})}
function ziel(p){var j=plan(p)[p.job];if(j[0]==='esse')return HEIZ;var t=T[j[0]];return platz(t,t.cx,t.fy)}
function werk(id){if(halt)return false;for(var i=0;i<LEUTE.length;i++){var p=LEUTE[i];if(!p.fremd&&!p.weg&&p.haltung!=='stand'&&!greif&&plan(p)[p.job][0]===id)return true}return false}
function jobStart(p){var pl=plan(p);for(var n=0;n<pl.length;n++){var j=pl[p.job];if(j[3]&&p.runde%j[3])p.job=(p.job+1)%pl.length;else break}   // ab und zu: Schleifstein überspringen
 p.jt=0;var z=ziel(p);p.weg=route(p.x,p.fy,z.x,z.y);p.haltung='stand';if(!p.weg||!p.weg.length)p.weg=null;else p.haltung='walk'}
function weiter(p){var pl=plan(p);p.job=(p.job+1)%pl.length;if(p.job===0)p.runde++;jobStart(p)}
function neuPlanen(){LEUTE.forEach(function(p){if(!p.fremd)jobStart(p)})}
// Wege im Hofraster (4er-Nachbarn plus Diagonalen ohne Eckenschnitt), dann geglättet (Sichtlinie über freie Zellen)
function route(xa,ya,xb,yb){var s=[Math.floor(xa/Z),Math.floor(ya/Z)],e=[Math.floor(xb/Z),Math.floor(yb/Z)];
 if(!inGitter(s[0],s[1])||!inGitter(e[0],e[1]))return[{x:xb,y:yb}];if(s[0]===e[0]&&s[1]===e[1])return Math.hypot(xb-xa,yb-ya)>1?[{x:xb,y:yb}]:[];
 var vor=new Int32Array(GW*GH).fill(-1),q=[zi(s[0],s[1])],i=0,ei=zi(e[0],e[1]);vor[q[0]]=q[0];
 var ok=function(cx,cy){return inGitter(cx,cy)&&(frei(belegt,cx,cy)||zi(cx,cy)===ei)};
 while(i<q.length&&vor[ei]<0){var c=q[i++],cx=c%GW+GX0,cy=Math.floor(c/GW)+GY0;
  for(var d=0;d<8;d++){var dx=[1,-1,0,0,1,1,-1,-1][d],dy=[0,0,1,-1,1,-1,1,-1][d],nx=cx+dx,ny=cy+dy;if(!ok(nx,ny))continue;if(dx&&dy&&(!ok(cx+dx,cy)||!ok(cx,cy+dy)))continue;
   var ni=zi(nx,ny);if(vor[ni]>=0)continue;vor[ni]=c;q.push(ni)}}
 if(vor[ei]<0)return[{x:xb,y:yb}];var zz=[],k=ei;while(k!==vor[k]){zz.unshift(k);k=vor[k]}
 var pts=zz.map(function(c){return{x:(c%GW+GX0)*Z+Z/2,y:(Math.floor(c/GW)+GY0)*Z+Z/2}});pts[pts.length-1]={x:xb,y:yb};
 var glatt=[],a={x:xa,y:ya},j=0;while(j<pts.length){var best=j;for(var n=pts.length-1;n>j;n--)if(sicht(a,pts[n],ei)){best=n;break}glatt.push(pts[best]);a=pts[best];j=best+1}
 return glatt}
function sicht(a,b,ei){var n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/4);for(var i=1;i<n;i++){var x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n,cx=Math.floor(x/Z),cy=Math.floor(y/Z);
 if(!inGitter(cx,cy)||(!frei(belegt,cx,cy)&&zi(cx,cy)!==ei))return false}return true}
function schritt(p,dt){if(p.fremd)return;if(gromHalt&&p.wer==='schmied'){p.haltung='stand';return}      // spricht mit dem Spieler
 if(greif&&p.weg==null&&plan(p)[p.job][0]===greif.t.id){p.haltung='stand';return}   // sein Teil hängt gerade in der Luft: warten
 if(p.weg){var z=p.weg[0],dx=z.x-p.x,dy=z.y-p.fy,d=Math.hypot(dx,dy),st=Math.min(d,dt*TEMPO*(ALLEIN&&p.wer==='lehrling'?1.7:1));
  if(d<.5){p.x=z.x;p.fy=z.y;p.weg.shift();if(!p.weg.length){p.weg=null;var zz=ziel(p);p.dir=zz.dir||1;p.haltung=plan(p)[p.job][1]}}
  else{p.x+=dx/d*st;p.fy+=dy/d*st;p.lauf+=st;if(Math.abs(dx)>.3)p.dir=dx>0?1:-1;p.haltung='walk'}
  p.y=p.fy;return}
 p.haltung=greif?'stand':plan(p)[p.job][1];p.jt+=dt;if(p.jt>=plan(p)[p.job][2])weiter(p)}
function figurMalen(g,p,tt){var x=Math.round(p.x),fy=Math.round(p.fy);
 if(!BOGEN){R(g,x-5,fy-m(.95),10,m(.95),'#5b4a3a');R(g,x-4,fy-m(1),8,7,'#b88a64');return}   // Ersatzbild bis der Bogen geladen ist
 var an=p.haltung,z=ZEILE[p.wer][an];if(z==null){an='stand';z=ZEILE[p.wer].stand}
 var n=NBILD[an],i=an==='walk'?Math.floor(p.lauf/SCHRITT*n)%n:n>1?Math.floor((tt%PER[an])/PER[an]*n)%n:0;
 if(GBOGEN&&p.wer==='schmied'){var gz=(GZEILE[an]+(p.dir<0?GLINKS:0))*CH;if(p.dir<0){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(GBOGEN,i*CW,gz,CW,CH,-AX,fy-AY,CW,CH);g.restore()}else g.drawImage(GBOGEN,i*CW,gz,CW,CH,x-AX,fy-AY,CW,CH);if(p.verkehrt)schuerze(g,x,fy,p.dir<0?-1:1);return}
 if(p.dir<0){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(BOGEN,i*CW,z*CH,CW,CH,-AX,fy-AY,CW,CH);g.restore()}
 else g.drawImage(BOGEN,i*CW,z*CH,CW,CH,x-AX,fy-AY,CW,CH)}
// KH9a: Schürze falsch herum: vorn nackte Brust, gekreuzte Bänder und die Schleife, der Lederlatz hängt hinten
function schuerze(g,x,fy,d){var neu=self.AT3FELDFIGUR&&self.AT3FELDFIGUR.an?4:0;/* PK7a: im neuen Bogen liegt links im Bild der vordere Arm, die Brust daneben */function q(a,y,w,h,c){a+=neu;R(g,d>0?x+a:x-a-w,fy+y,w,h,c)}
 if(!neu){q(-11,-34,4,23,'#2b2620');q(-10,-33,2,21,'#51463a')}q(-6,-34,8,11,'#a5694a');q(-6,-34,2,11,'#8a5439');q(-3,-30,3,1,'#8a5439');q(-6,-23,9,12,'#3f5b59');q(-6,-23,2,12,'#33494a');q(-6,-12,9,1,'#263638');
 for(var i=0;i<8;i++){q(-6+i,-34+i,1,2,'#d8c79a');q(1-i,-34+i,1,2,'#d8c79a')}q(-6,-24,8,2,'#d8c79a');q(-6,-27,3,3,'#efe2bb');q(0,-27,3,3,'#efe2bb');q(-5,-26,1,1,'#8a7a55');q(1,-26,1,1,'#8a7a55');q(-3,-26,3,3,'#b8a676');q(-5,-22,1,5,'#efe2bb');q(0,-22,1,6,'#efe2bb')}
function schmied(){return LEUTE[0]}
GAPI.da=function(){return!!GBOGEN&&LEUTE.length>1&&!greif};GAPI.redet=function(){return gromHalt};
GAPI.fort=function(){var p=schmied();p.fremd=true;p.weg=null;p.haltung='stand';ALLEIN=true;LEUTE[1].job=0;jobStart(LEUTE[1]);return p};
GAPI.daheim=function(){var p=schmied();p.fremd=false;p.verkehrt=false;p.job=0;if(L4.figuren().indexOf(p)<0)L4.figur(p);jobStart(p);ALLEIN=false;LEUTE[1].job=0;jobStart(LEUTE[1])};
GAPI.zeig=function(an){var p=schmied(),da=L4.figuren().indexOf(p)>=0;if(an&&!da)L4.figur(p);else if(!an&&da)L4.entferne(p.id)};
GAPI.hofweg=function(x,y){return route(x,y,TUER.x,TUER.y+4)};GAPI.lehrling=function(){return LEUTE[1]};GAPI.schritt=SCHRITT;GAPI.male=function(g,p,t){figurMalen(g,p,t)};
function bogenLaden(){var src=(root.document&&root.document.currentScript&&root.document.currentScript.src)||SKRIPT;if(!src||!root.Image)return;
 var v=(src.match(/[?&]v=([^&#]+)/)||[])[1];if(GROM){var gm=new root.Image();gm.onload=function(){var c=leinwand(gm.width,gm.height);c.getContext('2d').drawImage(gm,0,0);GBOGEN=c;L4.neuZeichnen()};gm.src=pk7(src.replace(/[^/?#]*([?#].*)?$/,'')+'grom-schmied.png'+(v?'?v='+v:''))}
 var im=new root.Image();im.onload=function(){var c=leinwand(im.width,im.height);c.getContext('2d').drawImage(im,0,0);BOGEN=c;L4.neuZeichnen()};   // als Leinwand (Regel aus SF0: keine Image-Daten je Bild)
 im.src=pk7(src.replace(/[^/?#]*([?#].*)?$/,'')+'schmiede-leute.png'+((src.match(/[?&]v=([^&#]+)/)||[])[0]?'?v='+src.match(/[?&]v=([^&#]+)/)[1]:''))}
var SKRIPT=root.document&&root.document.currentScript&&root.document.currentScript.src||'';

// ── Takt: Lage der Leute, Bildraten der Leben (fast 0 = ruht, kein Neumalen) ──
var letzt=0,uhr=0;
function takt(){uhr=0;var jetzt=(root.performance?root.performance.now():Date.now())/1000,dt=letzt?Math.min(.1,jetzt-letzt):0;letzt=jetzt;
 if(!halt)for(var i=0;i<LEUTE.length;i++)schritt(LEUTE[i],dt);
 if(FUNK)FUNK.fps=werk('amboss')?12:.0001;if(FUNKS)FUNKS.fps=werk('schleifstein')?12:.0001;if(DAMPFL)DAMPFL.fps=werk('loeschfass')?6:.0001;if(GLUTL)GLUTL.fps=werk('blasebalg')?8:.0001;
 TEILE.forEach(function(t){if(t.anim)t.anim.fps=werk(t.id)?(t.id==='blasebalg'?N8/PER.bench:8):.0001});
 if(L4.laeuft&&L4.laeuft()&&root.requestAnimationFrame)root.requestAnimationFrame(takt);else uhr=setTimeout(takt,500)}

// ── Greifen und Verschieben (langer Druck), Einrasten, Rückfall ──
var greif=null,MARKE=null;
var LANG=450;
function treffer(x,y){var best=null;TEILE.forEach(function(t){var l=x0(t)-4,r=x0(t)+t.w+4;if(x>=l&&x<=r&&y>=t.fy-t.h-6&&y<=t.fy+6&&(!best||t.fy>best.fy))best=t});return best}
var NAH=[];for(var ny=-4;ny<=4;ny++)for(var nx=-5;nx<=5;nx++)NAH.push([nx,ny,nx*nx+ny*ny]);NAH.sort(function(a,b){return a[2]-b[2]});   // nächste Plätze zuerst
var nahMerk={k:'',v:null};
function naechster(t,cx,fy){var k=t.id+cx+','+fy;if(nahMerk.k===k)return nahMerk.v;var lage=lageJetzt(),v=null;   // erster gültiger Platz nach Abstand (meist schon der erste)
 for(var i=0;i<NAH.length&&!v;i++){var x=cx+NAH[i][0]*Z,y=fy+NAH[i][1]*Z;if(gueltig(t.id,x,y,lage))v=[x,y]}nahMerk.k=k;nahMerk.v=v;return v}
function setzeLage(t,cx,fy){t.cx=cx;t.fy=fy;bildLage(t);effekteLage();L4.neuZeichnen()}
function anbinden(){var cv=root.document&&root.document.getElementById('l4Cv');if(!cv||cv._sf4)return;cv._sf4=1;var rahmen=cv.parentNode,uhrL=0,start=null,eigen=false;
 function lokal(e){var r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 function abbrechenKern(id){eigen=true;try{cv.dispatchEvent(new root.PointerEvent('pointercancel',{pointerId:id,bubbles:true}))}catch(x){}eigen=false}
 rahmen.addEventListener('pointerdown',function(e){if(eigen||e.target!==cv)return;if(start){clearTimeout(uhrL);start=null;return}   // zweiter Finger: kein Greifen
  var p=lokal(e),w=L4.welt(p[0],p[1]),t=treffer(w.x,w.y);if(!t)return;start={id:e.pointerId,sx:p[0],sy:p[1],t:t,wx:w.x,wy:w.y};
  uhrL=setTimeout(function(){if(!start)return;nahMerk.k='';greif={t:t,id:start.id,alt:[t.cx,t.fy],ox:w.x-t.cx,oy:w.y-t.fy,ziel:[t.cx,t.fy],ok:true};start=null;abbrechenKern(greif.id);
   try{if(root.navigator&&root.navigator.vibrate)root.navigator.vibrate(15)}catch(x){}cv.style.cursor='grabbing';markeZeigen();LEUTE.forEach(function(p){if(plan(p)[p.job][0]===t.id)p.haltung='stand'});L4.neuZeichnen()},LANG)},true);
 rahmen.addEventListener('pointermove',function(e){if(eigen)return;if(start&&e.pointerId===start.id){var p=lokal(e);if(Math.hypot(p[0]-start.sx,p[1]-start.sy)>6){clearTimeout(uhrL);start=null}return}
  if(!greif||e.pointerId!==greif.id)return;e.stopPropagation();e.preventDefault();var q=lokal(e),w=L4.welt(q[0],q[1]),t=greif.t;
  var cx=Math.round((w.x-greif.ox)/Z)*Z,fy=Math.round((w.y-greif.oy)/Z)*Z,n=naechster(t,cx,fy);greif.ok=!!n;greif.ziel=n||[cx,fy];
  if(greif.ziel[0]!==t.cx||greif.ziel[1]!==t.fy)setzeLage(t,greif.ziel[0],greif.ziel[1]);markeZeigen()},true);
 function hoch(e){if(eigen)return;if(start&&e.pointerId===start.id){clearTimeout(uhrL);start=null;return}if(!greif||e.pointerId!==greif.id)return;e.stopPropagation();
  var t=greif.t;if(!greif.ok||e.type==='pointercancel')setzeLage(t,greif.alt[0],greif.alt[1]);greif=null;cv.style.cursor='';markeWeg();
  if(t.cx!==t._gesichert[0]||t.fy!==t._gesichert[1])sichern();gehkarteSetzen();neuPlanen();L4.neuZeichnen()}
 rahmen.addEventListener('pointerup',hoch,true);rahmen.addEventListener('pointercancel',hoch,true);
 cv.addEventListener('contextmenu',function(e){if(greif||start)e.preventDefault()});
 // Hinweis in der Namenskarte der Schmiede (englisch, wie das Spiel)
 root.addEventListener('ludus4:tap',function(e){if(!e.detail||e.detail.id!=='forge')return;setTimeout(function(){var k=rahmen.querySelector('.l4karte');if(!k||k.hidden||k.dataset.id!=='forge'||k.querySelector('.sf4tipp'))return;
  var p=root.document.createElement('p');p.className='leise sf4tipp';p.textContent='Long-press a tool to move it. The smith will follow, grumbling.';k.appendChild(p)},0)})}
function markeZeigen(){var t=greif&&greif.t;if(!t)return;var f=fuss(t,t.cx,t.fy);
 if(!MARKE)MARKE=L4.leben({id:'sf4-marke',rect:{x:0,y:0,w:0,h:0},ebene:'oben',fps:.0001,male:function(g){if(!greif)return;var r=this.rect,c=greif.ok?'#9fe07a':'#e0533a';
  R(g,r.x,r.y,6,2,c);R(g,r.x,r.y,2,6,c);R(g,r.x+r.w-6,r.y,6,2,c);R(g,r.x+r.w-2,r.y,2,6,c);R(g,r.x,r.y+r.h-2,6,2,c);R(g,r.x,r.y+r.h-6,2,6,c);R(g,r.x+r.w-6,r.y+r.h-2,6,2,c);R(g,r.x+r.w-2,r.y+r.h-6,2,6,c)}});
 var r=MARKE.rect;r.x=f.x-2;r.y=t.fy-t.h-6;r.w=f.w+4;r.h=t.h+12;L4.neuZeichnen()}
function markeWeg(){if(MARKE){L4.entferne('sf4-marke');MARKE=null}}

// ── Spielstand: {v:1, t:{id:[cx,fy]}} in spiel.l4s (spielstand.js); fehlt es oder passt etwas nicht, gilt die Grundaufstellung ──
function stand(){var o={v:1,t:{}};TEILE.forEach(function(t){o.t[t.id]=[t.cx,t.fy]});return o}
function sichern(){TEILE.forEach(function(t){t._gesichert=[t.cx,t.fy]});var S=root.AT3SPIELSTAND;var st=stand(),grund=TEILE.every(function(t){return t.cx===t.grund[0]&&t.fy===t.grund[1]});
 if(S&&S.ludusTeile)S.ludusTeile(grund?null:st);return st}
function laden(o){if(!o||o.v!==1||!o.t)return false;var lage=lageJetzt(),neu={};TEILE.forEach(function(t){var p=o.t[t.id];neu[t.id]=Array.isArray(p)&&p.length===2&&isFinite(p[0])&&isFinite(p[1])?[+p[0],+p[1]]:t.grund});
 var ok=TEILE.every(function(t){return gueltig(t.id,neu[t.id][0],neu[t.id][1],neu)});if(!ok)return false;
 TEILE.forEach(function(t){t.cx=neu[t.id][0];t.fy=neu[t.id][1];t._gesichert=[t.cx,t.fy];bildLage(t)});effekteLage();gehkarteSetzen();neuPlanen();L4.neuZeichnen();return true}
function grund(){var o={v:1,t:{}};TEILE.forEach(function(t){o.t[t.id]=t.grund});laden(o);sichern()}
function zufall(seed){var s=(seed>>>0)||1,rnd=function(){s=(s*16807)%2147483647;return s/2147483647};
 for(var runde=0;runde<3;runde++)TEILE.forEach(function(t){var pl=plaetze(t.id);if(pl.length){var p=pl[Math.floor(rnd()*pl.length)];t.cx=p[0];t.fy=p[1];bildLage(t)}});
 effekteLage();gehkarteSetzen();neuPlanen();L4.neuZeichnen();return lageJetzt()}

// ── Start ──
vorbereiten();anmelden();TEILE.forEach(function(t){t._gesichert=[t.cx,t.fy]});
if(!TEILE.every(function(t){return gueltig(t.id,t.cx,t.fy)})&&root.console)root.console.warn('SF4: Grundaufstellung passt nicht in den Schmiedehof');
gehkarteSetzen();leute();bogenLaden();
function ausSpielstand(){var S=root.AT3SPIELSTAND;if(!greif&&S&&S.ludusTeile){var o=S.ludusTeile();if(o)laden(o)}}
ausSpielstand();root.addEventListener('at3:ludusteile',ausSpielstand);
var zm=Q.match(/[?&]sf4zufall=(\d+)/);if(zm)zufall(+zm[1]);
var st0=L4.start;if(st0)L4.start=function(){var r=st0.apply(this,arguments);anbinden();takt();return r};
if(root.document&&root.document.getElementById('l4Cv')){anbinden();takt()}

L4.schmiede={teile:function(){return TEILE.map(function(t){return{id:t.id,name:t.name,cx:t.cx,fy:t.fy,w:t.w,h:t.h,d:t.d,platz:platz(t,t.cx,t.fy),sperre:sperre(t,t.cx,t.fy),fuss:fuss(t,t.cx,t.fy)}})},
 lage:lageJetzt,gueltig:gueltig,warum:function(){return WARUM},plaetze:plaetze,stand:stand,laden:laden,grund:grund,zufall:zufall,heiz:HEIZ,grom:GROM?GAPI:null,gromBild:function(){return!!GBOGEN},
 setze:function(id,cx,fy){var t=T[id];if(!t||!gueltig(id,cx,fy))return false;setzeLage(t,cx,fy);gehkarteSetzen();neuPlanen();sichern();return true},
 glut:function(){return werk('blasebalg')?1:0},                     // für SF7 (Glut der Esse): 1, solange der Lehrling pumpt
 leute:function(){return LEUTE.map(function(p){return{id:p.id,x:p.x,fy:p.fy,haltung:p.haltung,ort:plan(p)[p.job][0],geht:!!p.weg}})},
 _raster:function(){var o=[];for(var cy=GY0;cy<GY1;cy++){var l=String(cy*Z).padStart(4)+' ';for(var cx=GX0;cx<GX1;cx++){var i=zi(cx,cy);l+=urGk[i]===2?'#':gasse[i]?'=':zone[i]?(belegt&&belegt[i]?'x':'.'):' '}o.push(l)}return o.join('\n')},
 anhalten:function(b){halt=!!b;L4.neuZeichnen()},
 _takt:function(dt){for(var i=0;i<LEUTE.length;i++)schritt(LEUTE[i],dt)}};
})(typeof self!=='undefined'?self:this);
