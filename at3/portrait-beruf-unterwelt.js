// WAS DIE DATEI TUT: Berufspaket PB2e für die Profilbilder (BEWEGUNG_FAHRPLAN.md): Glaube, Straße und Unterwelt, 25 Berufe vom Priester bis zum Wurzelgräber.
// Zeichnet die 23 Dinge in der Hand, die der Katalog (daten/portraits.json, wer = PB2e) diesem Paket gibt (PORTRAIT.teil('hand', id, zeichne)), und je Beruf ein
// kleines Merkmal (PORTRAIT.beruf(id, zeichne)): Maßband des Bestatters, Holzbein des Bettlers über der Schulter, Lupe des Pfandleihers, versteinerte Wange des
// Gorgonen-Steinbrechers, Namensschild „ME“ des Lethe-Schöpfers … Kleider, Kopfbedeckungen, Trachten und Spuren zeichnet PB1, hier nichts davon doppelt.
// Geladen von portraitbild.js über pakete[].datei (im Kampfkern per importScripts, in Node per require). zeichne(Z) wird je Ebene einmal gerufen und malt nur in
// seiner Ebene ('rumpf', 'kopf', 'vorn'); Dinge in der Hand nur in 'vorn' an Z.hand (Faust oben links, 19 × 14). Werkzeug wie PB1: Z.form, Z.kasten, Z.linie, Z.toene.
// Farben nur aus AT3-64, kein Spielzufall (feste Zahlen über Z.zz), kein Zustand. Kosten: nur beim ersten Bild einer Person (Ebenen vorgezeichnet), je Ding
// einige Dutzend bis gut 300 Pixelblöcke. Keine gemalten Menschen oder Tiere (Regel 22); die Wurzel beißt trotzdem. Lage der Faust je Ding in HANDLAGE (Vorschläge).
(function(root){
'use strict';
var C={schwarz:'#0e0c0b',st1:'#24201d',st2:'#3e3934',st3:'#5c5650',st4:'#7f7870',st5:'#a69f95',st6:'#d2cbbe',
 e2:'#412614',e3:'#5f3d23',e4:'#7e5836',e5:'#9e774f',e6:'#c09a6c',
 g3:'#273e0d',g4:'#3b5517',g5:'#536f26',g6:'#6f8c39',g7:'#8fab50',g8:'#b4cc6c',
 h2:'#482a10',h3:'#69421c',h4:'#8c602e',h5:'#b18346',h6:'#d8ac64',
 b2:'#5d0b07',b3:'#8c1a10',b4:'#b8351f',b5:'#e05a34',
 w3:'#224a63',w4:'#3c6b85',w5:'#6093a8',w6:'#8ec0cc',
 s2:'#8a7349',s3:'#b49c6c',s4:'#d8c499',s5:'#f6ecd0',
 br3:'#9c6a20',br4:'#c8963e',br5:'#f0c868',p2:'#3b1032',p3:'#5e2250',p4:'#864075',p5:'#b46aa0',o4:'#c3a347',o5:'#e8cc70'};

// ── kleine Helfer ──
function F(Z,id,i,d){var f=Z.f('hand',id)||[];return Z.toene(f[i]||d)}
function knopf(r,x,y,T){r(x-1,y-1,3,3,T.o);r(x,y,1,1,T.h)}
// kleiner Ring aus Punkten (Rauchringe, Lupe, Ohrringe); w/h Halbachsen
function ring(r,cx,cy,w,h,c,c2,n){n=n||Math.max(10,Math.round((w+h)*2.4));for(var a=0;a<n;a++){var an=a/n*6.283;r(cx+Math.round(Math.cos(an)*w),cy+Math.round(Math.sin(an)*h),1,1,c2&&an>3.4&&an<5.8?c2:c)}}
// Kopfmaße (face-shots head): Z.ky(y) rechnet in Bildpunkte um, x relativ zur Mitte
function kopfR(Z,X){X=X==null?Z.x0:X;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
// Pixelschrift 3 × 5 (nur was gebraucht wird)
var SCHRIFT={M:['101','111','111','101','101'],E:['111','100','110','100','111']};
function schrift(r,x,y,txt,c){for(var i=0;i<txt.length;i++){var g=SCHRIFT[txt[i]];if(!g)continue;for(var yy=0;yy<5;yy++)for(var xx=0;xx<3;xx++)if(g[yy][xx]==='1')r(x+i*4+xx,y+yy,1,1,c)}}

// ── Dinge in der Hand (Ebene 'vorn'; x, y = Faust oben links) ──
var HAND={
 // Opferschale: Münzen und ein Knopf (Opfer nach Vermögen)
 opferschale:function(Z,x,y){var r=Z.r,S=F(Z,'opferschale',0,C.br4),G=F(Z,'opferschale',1,C.o5),i;
  for(i=0;i<5;i++){var mx=x+1+i*3.6,my=y-11+(i%2)-(i===2?2:0);r(mx-1,my-1,5,4,G.o);r(mx,my,3,2,i%2?G.m:G.l);r(mx,my,1,1,G.h)}
  r(x+13,y-14,6,4,C.st1);r(x+14,y-13,4,2,C.st3);r(x+14,y-13,1,1,C.st1);r(x+16,y-13,1,1,C.st1);    // der Knopf, Spende eines Senators
  Z.form(y-8,y+1,function(yy){var u=(yy-y+8)/9;return[x+9-12+u*u*6,x+10+12-u*u*6]},S,{glanz:1,unten:1});r(x-1,y-8,22,1,S.h)},
 // Urne: Deckel klebt, zur Sicherheit
 urne:function(Z,x,y){var r=Z.r,U=F(Z,'urne',0,C.st2),B=F(Z,'urne',1,C.h4);
  Z.form(y-26,y+1,function(yy){var u=yy-y+26,w=u<4?3.5:u<9?3.5+(u-4)*1.2:u<20?9.5-Math.max(0,u-15)*.5:7.5-(u-20)*.6;if(u>=24)w=5;return[x+10-w,x+10+w]},U,{glanz:1,unten:1});
  r(x+2,y-15,17,2,B.m);r(x+2,y-15,17,1,B.l);r(x+3,y-12,15,1,B.d);
  Z.kasten(x+5,y-30,11,3,U);Z.kasten(x+9,y-33,3,2,B);r(x+14,y-27,1,3,C.s4);r(x+6,y-27,1,2,C.s4)},   // Harz am Deckelrand
 // Grabschaufel über der Schulter, frische Erde am Blatt
 grabschaufel:function(Z,x,y){var r=Z.r,E=F(Z,'grabschaufel',0,C.st3),H=F(Z,'grabschaufel',1,C.e2),i;
  for(i=0;i<=38;i++){var px=x+8+i*.42,py=y+2-i;r(px-1,py,5,1,H.o);r(px,py,1,1,H.l);r(px+1,py,1,1,H.m);r(px+2,py,1,1,H.d)}
  var bx=x+25,by=y-54;Z.form(by,by+18,function(yy){var u=yy-by;return[bx-8+(u>13?(u-13)*1.4:u<2?2-u:0),bx+9-(u>13?(u-13)*1.4:u<2?2-u:0)]},E,{glanz:1,unten:1});r(bx-2,by+3,1,10,E.d);
  for(i=0;i<12;i++)r(bx-6+Z.zz(40+i)*13,by+2+Z.zz(60+i)*6,2,1,i%2?C.e3:C.e2);r(bx-1,by+18,3,3,H.d)},
 // Räucherkegel: dünne Rauchlinie direkt in die Nase
 raeucherkegel:function(Z,x,y){var r=Z.r,K=F(Z,'raeucherkegel',0,C.br3),R=F(Z,'raeucherkegel',1,C.st5),i,n=26;
  Z.form(y-9,y,function(yy){var w=(yy-y+9)*.6;return[x+9-w,x+10+w]},K,{unten:1});r(x+9,y-10,2,1,C.b5);r(x+9,y-11,1,1,C.br5);
  var x1=Z.fx+3,y1=Z.ky(42);for(i=0;i<=n;i++){var t=i/n,px=(x+9)*(1-t)+x1*t+Math.sin(t*9)*2*(1-t),py=(y-12)*(1-t)+y1*t-Math.sin(t*3.1)*6;r(px,py,1,1,i%3?R.m:R.l)}},
 // Wurfknochen: drei Knöchelchen in der Luft
 knochenwurf:function(Z,x,y){var r=Z.r,K=F(Z,'knochenwurf',0,C.st6),H=F(Z,'knochenwurf',1,C.s5);
  function kn(bx,by,quer){if(quer){r(bx-2,by-2,10,6,K.o);r(bx,by,6,2,K.m);r(bx-1,by-1,2,4,H.m);r(bx+5,by-1,2,4,K.m);r(bx-1,by-1,1,1,H.h);r(bx+6,by+2,1,1,K.d)}
   else{r(bx-2,by-2,6,10,K.o);r(bx,by,2,6,K.m);r(bx-1,by-1,4,2,H.m);r(bx-1,by+5,4,2,K.m);r(bx-1,by-1,1,1,H.h);r(bx+2,by+6,1,1,K.d)}}
  kn(x+2,y-12,1);kn(x+11,y-24,0);kn(x+16,y-11,1);
  r(x+5,y-5,1,2,K.d);r(x+13,y-14,1,2,K.d);r(x+18,y-5,1,2,K.d)},   // Flugstriche
 // Fächer: verdeckt das halbe Lächeln
 faecher:function(Z,x,y){var r=Z.r,P=F(Z,'faecher',0,C.p4),G=F(Z,'faecher',1,C.o5),cx=x+4,cy=y+2,a,rad;
  for(a=3.5;a<=4.95;a+=.045){var k=Math.floor((a-3.5)/.18);for(rad=4;rad<=15;rad++){var px=cx+Math.cos(a)*rad,py=cy+Math.sin(a)*rad;
   r(px,py,1,1,rad>=14?G.m:rad===13?G.d:(k%2?P.m:P.l))}}
  for(a=3.5;a<=4.96;a+=.36)Z.linie(cx,cy,cx+Math.cos(a)*13,cy+Math.sin(a)*13,P.o,1);
  r(cx-1,cy-1,3,3,G.o);r(cx,cy,1,1,G.h)},
 // Goldzahn gegen das Licht gehalten; Herkunft nicht fragen
 goldzahn:function(Z,x,y){var r=Z.r,G=F(Z,'goldzahn',0,C.o5),bx=x+3,by=y-11;
  Z.form(by,by+6,function(yy){var u=yy-by;return[bx-(u<1?0:1),bx+6+(u<1?0:1)]},G,{glanz:1});r(bx-1,by+6,3,4,G.o);r(bx+5,by+6,3,4,G.o);r(bx,by+6,1,3,G.m);r(bx+6,by+6,1,3,G.d);r(bx+2,by+6,3,1,G.d);
  r(bx+1,by-4,1,2,C.s5);r(bx+1,by-6,1,1,C.br5);r(bx-4,by+1,2,1,C.s5);r(bx+6,by+1,2,1,C.s5);r(bx-3,by-3,1,1,C.br5);r(bx+5,by-3,1,1,C.br5)},
 // Bettelschale: eine Münze, festgeklebt (Wechselgeld gibt es nicht)
 bettelschale:function(Z,x,y){var r=Z.r,H=F(Z,'bettelschale',0,C.h3),M=F(Z,'bettelschale',1,C.o4);
  Z.form(y-7,y+1,function(yy){var u=(yy-y+7)/8;return[x+9-11+u*u*5,x+10+11-u*u*5]},H,{glanz:1,unten:1});r(x-2,y-7,24,1,H.d);
  Z.kasten(x+7,y-9,4,2,M);r(x+8,y-7,2,1,C.s4);Z.linie(x+15,y-6,x+13,y,H.o,1)},   // Leimtropfen und ein Sprung
 // abgeschnittener Geldbeutel, die Schnur baumelt
 'geschnittener-beutel':function(Z,x,y){var r=Z.r,L=F(Z,'geschnittener-beutel',0,C.h3),M=F(Z,'geschnittener-beutel',1,C.o4),i;
  Z.form(y-15,y+1,function(yy){var u=yy-y+15;var w=u<3?2+u:u<6?3.5:3.5+Math.min(5,(u-5)*.9);return[x+10-w,x+10+w]},L,{glanz:1,unten:1});
  r(x+6,y-11,9,1,L.o);for(i=0;i<3;i++)r(x+7+i*3,y-9,1,1,L.o);r(x+12,y-6,3,2,M.m);r(x+12,y-6,1,1,M.h);
  for(i=0;i<16;i++){var px=x+8-i*.8,py=y-15-Math.sin(i/15*3.1)*5+i*.9;r(px,py,1,1,i%2?L.d:L.m)}r(x-5,y-2,1,2,L.m);r(x-6,y-1,1,2,L.d);r(x-4,y-1,1,2,L.d)},
 // Schlagring über den Knöcheln, Faust unter dem Kinn
 schlagring:function(Z,x,y){var r=Z.r,E=F(Z,'schlagring',0,C.st3),M=F(Z,'schlagring',1,C.br3),i;
  r(x-1,y-1,21,6,E.o);r(x,y,19,4,E.m);r(x,y,19,1,E.l);r(x,y+3,19,1,E.d);for(i=0;i<4;i++){var fx=x+1+i*4.5;r(fx,y-3,3,3,M.o);r(fx+1,y-2,1,1,M.h);r(fx,y+1,3,1,M.d)}},
 // Silberlöffel als Fächer, fremdes Wappen
 silberloeffel:function(Z,x,y){var r=Z.r,S=F(Z,'silberloeffel',0,C.st5),H=F(Z,'silberloeffel',1,C.st6),i;
  for(i=0;i<5;i++){var a=-2.25+i*.28,ex=x+9+Math.cos(a)*22,ey=y+1+Math.sin(a)*22;Z.linie(x+9,y+1,ex,ey,S.o,2);Z.linie(x+9,y+1,ex,ey,i%2?S.m:H.m,1);
   Z.form(Math.round(ey)-5,Math.round(ey)+1,function(yy){var u=yy-ey+2;var w=2.6-Math.abs(u)*.35;return[ex-w,ex+w+1]},H,{glanz:1,unten:1});
   if(i===2){r(ex,ey-2,1,1,C.b3);r(ex+1,ey-2,1,1,C.w3)}}},   // Wappen der Familie, die nicht mehr isst
 // Fässchen unter dem Arm, Aufschrift mehrfach überstrichen
 faesschen:function(Z,x,y){var r=Z.r,H=F(Z,'faesschen',0,C.h3),L=F(Z,'faesschen',1,C.h4),bx=x+14,by=y-8,i;
  Z.form(by,by+22,function(yy){var u=(yy-by-11)/11;return[bx-9+u*u*2,bx+10-u*u*2]},L,{glanz:1,unten:1});
  for(i=0;i<4;i++)r(bx-6+i*4,by+1,1,20,L.d);[3,18].forEach(function(o){r(bx-9,by+o,19,2,C.st2);r(bx-9,by+o,19,1,C.st4)});
  r(bx-5,by+8,10,2,C.e3);r(bx-4,by+11,9,2,C.h5);r(bx-6,by+10,12,1,C.st1);r(bx-3,by+13,7,1,C.b3)},   // FISCH, darüber FISCH, darüber FISCH
 // Mondranke: bleiche Blüte, wächst schon ins Ohr
 mondranke:function(Z,x,y){var r=Z.r,G=F(Z,'mondranke',0,C.g5),B=F(Z,'mondranke',1,C.st6),x1=Z.fx+31,y1=Z.ky(46),n=30,i;
  for(i=0;i<=n;i++){var t=i/n,px=(x+8)*(1-t)+x1*t+Math.sin(t*7)*3,py=y*(1-t)+y1*t;r(px,py,2,1,G.o);r(px,py,1,1,G.m);
   if(i%7===3){r(px+2,py-1,3,2,G.l);r(px+2,py,1,1,G.d)}}
  var bx=x+10,by=y-7;for(i=0;i<5;i++){var a=i/5*6.283;r(bx+Math.round(Math.cos(a)*3),by+Math.round(Math.sin(a)*3),2,2,B.m)}r(bx,by,2,2,C.o5);r(bx-1,by-1,1,1,B.h)},
 // Trockenbündel an der Schnur
 trockenbuendel:function(Z,x,y){var r=Z.r,G=F(Z,'trockenbuendel',0,C.g3),S=F(Z,'trockenbuendel',1,C.s2),i;
  r(x+9,y+10,1,8,S.d);r(x+7,y+17,5,2,S.m);
  Z.form(y+19,y+33,function(yy){var u=yy-y-19;return[x+10-3-u*.35,x+10+3+u*.35]},G,{unten:1});
  for(i=0;i<6;i++)r(x+5+i*2,y+30+(i%2)*2,1,4,i%2?G.d:G.l);for(i=0;i<3;i++)r(x+7+i*2,y+21+i*3,2,1,G.h)},
 // Stein mit Augen: schaut zurück
 'starrender-stein':function(Z,x,y){var r=Z.r,S=F(Z,'starrender-stein',0,C.st3),W=F(Z,'starrender-stein',1,C.st6);
  Z.form(y-14,y+1,function(yy){var u=yy-y+14;var w=u<2?5+u*2:u<12?9.5-(u%5===2?1:0):9.5-(u-11)*1.2;return[x+10-w,x+10+w]},S,{glanz:1,unten:1});
  [[x+4,y-10],[x+12,y-10]].forEach(function(p){r(p[0]-1,p[1]-1,6,4,S.o);r(p[0],p[1],4,2,W.m);r(p[0]+1,p[1],2,2,C.schwarz);r(p[0]+1,p[1],1,1,C.s5)});
  Z.linie(x+3,y-4,x+8,y-2,S.o,1)},
 // Handmühle mit feiner Wolke
 staubmuehle:function(Z,x,y){var r=Z.r,S=F(Z,'staubmuehle',0,C.st3),M=F(Z,'staubmuehle',1,C.st5),i;
  Z.form(y-6,y+1,function(){return[x,x+20]},S,{glanz:1,unten:1});Z.form(y-12,y-6,function(){return[x+1,x+19]},M,{glanz:1,unten:1});
  r(x+14,y-20,2,8,C.e3);Z.kasten(x+13,y-22,5,2,C.h4);r(x+9,y-13,3,1,M.o);
  for(i=0;i<22;i++){var a=Z.zz(200+i),b=Z.zz(240+i);r(x-3-a*12,y-8-b*14+a*4,(i%3?1:2),1,(i+Math.round(a*9))%2?C.st6:C.st5)}},
 // Lethe-Kelle: Knoten im Stiel, um sich an etwas zu erinnern
 'lethe-kelle':function(Z,x,y){var r=Z.r,H=F(Z,'lethe-kelle',0,C.br3),W=F(Z,'lethe-kelle',1,C.w6);
  r(x+8,y-26,4,27,H.o);r(x+9,y-26,1,26,H.l);r(x+10,y-26,1,26,H.d);r(x+7,y-15,6,4,H.o);r(x+8,y-14,4,2,H.m);r(x+12,y-13,3,1,H.d);
  Z.form(y-33,y-26,function(yy){var u=(yy-y+33)/7;return[x+10-7+u*u*3,x+11+7-u*u*3]},H,{unten:1});r(x+5,y-32,11,2,W.m);r(x+6,y-32,3,1,W.h);
  r(x+3,y-27,1,2,W.m);r(x+3,y-24,1,1,W.l)},   // ein Tropfen, schon vergessen
 // versiegelte Flasche, Wachs bis über die Finger
 wachsflasche:function(Z,x,y){var r=Z.r,G=F(Z,'wachsflasche',0,C.w5),W=F(Z,'wachsflasche',1,C.b3),i;
  Z.form(y-18,y+2,function(yy){var u=yy-y+18;return[x+10-(u<3?3+u:6),x+10+(u<3?3+u:6)]},G,{glanz:1,unten:1});Z.form(y-25,y-18,function(){return[x+8,x+13]},G);
  Z.form(y-28,y-21,function(yy){var u=yy-y+28;return[x+7-(u>4?1:0),x+14+(u>4?1:0)]},W,{glanz:1,unten:1});r(x+7,y-21,1,5,W.m);r(x+13,y-21,1,3,W.d);
  for(i=0;i<5;i++){var dx=x+1+i*4.3,l=2+Math.round(Z.zz(300+i)*4);r(dx,y,2,l,W.m);r(dx,y,1,1,W.h);r(dx,y+l,2,1,W.d)}},   // die eigenen Finger, gleich mit versiegelt
 // weinende Beeren, jede mit einem Tropfen
 'weinende-beeren':function(Z,x,y){var r=Z.r,B=F(Z,'weinende-beeren',0,C.p4),T=F(Z,'weinende-beeren',1,C.w6),i;
  Z.linie(x+9,y,x+10,y-6,C.g4,1);for(i=0;i<7;i++){var bx=x+3+(i%3)*4+(i>2&&i<5?2:0)+(i>4?1:0),by=y-17+Math.floor(i/3)*4;
   r(bx-1,by-1,5,5,B.o);r(bx,by,3,3,B.m);r(bx,by,1,1,B.h);r(bx+2,by+2,1,1,B.d);if(i%2===0){r(bx+1,by+3,1,2,T.m);r(bx+1,by+5,1,1,T.h)}}},
 // Presshebel quer im Bild (früher beim Gericht im Einsatz)
 presshebel:function(Z,x,y){var r=Z.r,H=F(Z,'presshebel',0,C.h3),P=F(Z,'presshebel',1,C.p2),i,x0=x-62,y0=y+16,x1=x+74,y1=y-14,n=x1-x0;
  for(i=0;i<=n;i++){var px=x0+i,py=y0+(y1-y0)*i/n;r(px,py-2,1,6,H.o);r(px,py-1,1,1,H.l);r(px,py,1,2,H.m);r(px,py+2,1,1,H.d);if(i%23===5)r(px,py-1,3,4,P.m)}
  r(x1-3,y1-3,5,7,C.st2);r(x1-2,y1-2,2,1,C.st4)},
 // zweiköpfiges Schilf: ein Halm, zwei Spitzen, eine beißt
 doppelschilf:function(Z,x,y){var r=Z.r,D=F(Z,'doppelschilf',0,C.g4),L=F(Z,'doppelschilf',1,C.g6),i;
  r(x+8,y-26,3,27,D.o);r(x+9,y-26,1,26,L.m);
  for(i=0;i<12;i++){r(x+9-i*.7,y-26-i,2,1,D.o);r(x+9-i*.7,y-26-i,1,1,L.l);r(x+10+i*.6,y-26-i,2,1,D.o);r(x+10+i*.6,y-26-i,1,1,L.m)}
  Z.form(y-46,y-37,function(yy){var u=yy-y+46;return[x+1-1.5+Math.abs(u-4)*.2,x+1+2.5-Math.abs(u-4)*.2]},C.e3,{glanz:1,unten:1});
  Z.form(y-47,y-37,function(yy){var u=yy-y+47;return u===4||u===5?[x+16,x+19]:[x+15,x+21]},C.e3,{glanz:1,unten:1});
  r(x+14,y-43,3,2,C.schwarz);r(x+14,y-43,1,1,C.s5);r(x+16,y-42,1,1,C.s5);r(x+5,y-41,1,1,C.b4)},   // der linke blutet schon
 // Rauchschale: Schwaden in Ringen
 rauchschale:function(Z,x,y){var r=Z.r,S=F(Z,'rauchschale',0,C.st1),R=F(Z,'rauchschale',1,C.st5),i;
  Z.form(y-6,y+1,function(yy){var u=(yy-y+6)/7;return[x+10-10+u*u*5,x+11+10-u*u*5]},S,{glanz:1,unten:1});r(x+5,y-7,10,1,C.b4);r(x+8,y-8,3,1,C.b5);
  for(i=0;i<3;i++)ring(r,x+10+(i%2?2:-1),y-14-i*9,3+i*1.5,1.5+i*.5,R.m,R.d)},
 // dreiköpfige Wurzel, jede Knolle mit Biss
 dreikopfwurzel:function(Z,x,y){var r=Z.r,W=F(Z,'dreikopfwurzel',0,C.e3),L=F(Z,'dreikopfwurzel',1,C.e5),i;
  [[x+1,y-11],[x+9,y-17],[x+16,y-10]].forEach(function(p,j){Z.form(p[1],p[1]+7,function(yy){var u=yy-p[1];var w=u<1?2:u<6?3.5:2;return[p[0]+2-w,p[0]+3+w]},j===1?L:W,{glanz:1,unten:1});
   r(p[0],p[1]+4,5,1,C.schwarz);r(p[0]+1,p[1]+4,1,1,C.s5);r(p[0]+3,p[1]+4,1,1,C.s5);Z.linie(p[0]+2,p[1]+8,x+9,y+1,W.d,1)});
  for(i=0;i<4;i++)r(x+3+i*4,y+1,1,3+i%2*2,W.m)}};
// Lage der Faust je Ding [dx zur Mitte, y oben] (Vorschläge, Regel 11)
var LAGE={opferschale:[28,84],urne:[30,86],grabschaufel:[24,84],raeucherkegel:[24,80],knochenwurf:[28,78],faecher:[8,60],goldzahn:[20,52],bettelschale:[26,84],
 'geschnittener-beutel':[28,82],schlagring:[-12,72],silberloeffel:[26,84],faesschen:[30,86],mondranke:[30,82],trockenbuendel:[36,62],'starrender-stein':[28,82],
 staubmuehle:[30,84],'lethe-kelle':[30,86],wachsflasche:[28,84],'weinende-beeren':[28,82],presshebel:[-4,84],doppelschilf:[30,86],rauchschale:[28,84],dreikopfwurzel:[28,82]};

// ── Merkmale je Beruf (je Ebene; kleine Zugaben, Witz aus dem Katalog) ──
function nurIn(e,fn){return function(Z){if(Z.ebene===e)fn(Z,Z.r,Z.x0)}}
var BERUF={
 // Stola mit dem Zeichen des Allsehenden Opferstocks (erfundener Glaube)
 priest:nurIn('rumpf',function(Z,r,x){[-1,1].forEach(function(s){for(var y=82;y<104;y++){var bx=x+s*(13+(y-82)*.25);r(bx-3,y,7,1,C.p2);r(bx-2,y,5,1,y%2?C.p3:C.p4);r(bx-2,y,1,1,C.p5)}});
  Z.kasten(x-17,95,5,5,C.o4);r(x-15,97,1,1,C.schwarz)}),
 // Kerzenstummel hinterm Ohr, für Notfälle und Nachtischopfer
 'shrine-tender':nurIn('kopf',function(Z,r,x){var R=kopfR(Z);R(31,30,3,10,C.st2);R(32,31,1,8,C.s5);R(33,31,1,8,C.s3);R(32,28,1,2,C.st1);R(32,26,1,2,C.br5)}),
 // Maßband über der Schulter: merkt sich die Größe
 undertaker:nurIn('rumpf',function(Z,r,x){for(var i=0;i<=56;i++){var px=x-50+i*1.2,py=81+i*.4-Math.sin(i/56*3.1)*3;r(px,py-1,2,5,C.s2);r(px,py,2,3,C.s4);r(px,py,2,1,C.s5);if(i%3===0)r(px,py,1,2,C.st1);if(i%12===0)r(px,py+2,1,1,C.b3)}
  Z.kasten(x+19,98,4,5,C.br3)}),
 // Erdklumpen auf der Schulter
 gravedigger:nurIn('rumpf',function(Z,r,x){for(var i=0;i<6;i++){var px=x+36+Z.zz(i)*16,py=84+Z.zz(i+9)*4;Z.kasten(px,py,3+(i%2),2,i%2?C.e3:C.e2)}}),
 // Duftsäckchen am Schürzenband, jedes ein anderes Kopfweh
 'incense-maker':nurIn('rumpf',function(Z,r,x){[[-24,C.p4],[-17,C.g5],[-10,C.br4]].forEach(function(p,i){r(x+p[0]+2,94,1,3,C.st2);Z.kasten(x+p[0],97+(i%2),5,5,p[1]);r(x+p[0]+1,97+(i%2),3,1,C.st2)})}),
 // Münzfransen am Kopftuch, eine aus jeder Zukunft
 'fortune-teller':nurIn('kopf',function(Z,r,x){var R=kopfR(Z),G=Z.toene(C.o4);for(var i=-24;i<=24;i+=6){var yy=11+Math.round(i*i/240);R(i,yy,1,2,C.br3);R(i-1,yy+2,3,3,G.o);R(i,yy+3,1,1,G.h)}
  for(var a=0;a<12;a++){var an=a/12*6.283;R(33+Math.round(Math.cos(an)*3),52+Math.round(Math.sin(an)*3),1,1,a<4?G.h:G.m)}}),
 // Gästebuch an der Brust (rotes Band), dazu der Schönheitsfleck
 madam:function(Z){var r=Z.r,x=Z.x0;if(Z.ebene==='rumpf'){Z.kasten(x-34,88,9,12,C.p2);r(x-33,89,1,10,C.s4);r(x-29,86,2,16,C.b3);r(x-29,101,1,2,C.b4)}
  if(Z.ebene==='kopf'){var R=kopfR(Z,Z.fx);R(-13,44,2,2,C.p2);R(-13,44,1,1,C.p3)}},
 // Würfel an der Schnur: das Haus gewinnt
 'den-keeper':nurIn('rumpf',function(Z,r,x){for(var i=-14;i<=14;i++)r(x+i,84+Math.round((1-i*i/196)*8),1,1,C.st2);
  [[-6,0],[1,1],[8,0]].forEach(function(p,j){var dx=x+p[0],dy=91+p[1]+(j===1?2:0);Z.kasten(dx,dy,5,5,C.st6);r(dx+2,dy+2,1,1,C.schwarz);if(j!==1){r(dx+1,dy+1,1,1,C.schwarz);r(dx+3,dy+3,1,1,C.schwarz)}})}),
 // Lupe im rechten Auge, Kette zum Kragen
 pawnbroker:nurIn('kopf',function(Z,r,x){var R=kopfR(Z,Z.fx),G=Z.toene(C.o4),a,an;for(a=0;a<28;a++){an=a/28*6.283;var cx=14+Math.round(Math.cos(an)*7),cy=28+Math.round(Math.sin(an)*6);R(cx,cy,1,1,G.o)}
  for(a=0;a<28;a++){an=a/28*6.283;R(14+Math.round(Math.cos(an)*6),28+Math.round(Math.sin(an)*5),1,1,an>3.6&&an<5.6?G.h:an<1.6?G.d:G.m)}
  R(11,25,2,1,C.s5);R(10,26,1,1,C.s5);R(17,31,1,1,C.w6);for(var i=0;i<14;i++)R(20+i*.5,33+i*2,1,1,i%2?G.l:G.d)}),
 // Holzbein über der Schulter (nach Feierabend ausgezogen)
 beggar:nurIn('rumpf',function(Z,r,x){var H=Z.toene(C.h4);for(var i=0;i<=30;i++){var px=x-62+i*.75,py=104-i;r(px-3,py,7,1,H.o);r(px-2,py,2,1,H.l);r(px,py,2,1,H.m);r(px+2,py,1,1,H.d)}
  Z.form(70,78,function(yy){var u=yy-70;return[x-41-5+u*.1,x-41+6-u*.1]},C.e3,{glanz:1,unten:1});r(x-46,74,12,1,C.e2);r(x-47,97,8,1,C.st3);r(x-40,73,1,1,C.st4)}),
 // drei Beutel unterm Umhang, jeder von jemand anderem
 cutpurse:nurIn('rumpf',function(Z,r,x){[[-28,C.h3],[-22,C.p3],[-16,C.w3]].forEach(function(p,i){var px=x+p[0],py=92+(i%2)*3;Z.form(py,py+7,function(yy){var u=yy-py;return[px-(u<2?1:3),px+(u<2?2:4)]},p[1],{unten:1});r(px-1,py-1,3,1,C.st1)})}),
 // Blumenkohlohr, die erste Regel wurde nicht immer befolgt
 'pit-boss':nurIn('kopf',function(Z,r,x){var R=kopfR(Z),S=Z.toene(Z.haut);Z.form(Z.ky(36),Z.ky(50),function(yy){var u=yy-Z.ky(36);return[x+29,x+35+(u%4===1?1:0)]},S,{glanz:1,unten:1});R(31,40,1,1,S.d);R(32,45,1,1,S.d);R(33,42,1,1,S.o)}),
 // Futter des Umhangs: Ringe und Löffel hängen innen
 fence:nurIn('rumpf',function(Z,r,x){[-24,-21,20,24].forEach(function(dx,i){var px=x+dx,py=88+i*3;r(px,py-3,1,3,C.st3);if(i%2){r(px-1,py,3,3,C.o4);r(px,py+1,1,1,C.st2)}else{r(px-1,py,3,2,C.st6);r(px,py+2,1,4,C.st5)}})}),
 // Augenklappe links, Riemen schräg über die Stirn
 smuggler:nurIn('kopf',function(Z,r,x){var R=kopfR(Z,Z.fx);for(var i=-30;i<=26;i++){var yy=Math.round(16+(i+30)*.2);if(i<-21||i>-11)R(i,yy,1,1,C.st1)}
  Z.form(Z.ky(23),Z.ky(33),function(yy){var u=yy-Z.ky(23);return[Z.fx-23+(u<2?1:0),Z.fx-10-(u<2||u>8?1:0)]},C.st2,{glanz:1,unten:1})}),
 // Ranke rollt sich schon ins Ohr
 'vine-tender':nurIn('kopf',function(Z,r,x){var R=kopfR(Z);for(var i=0;i<14;i++){var an=i*.55;R(33+Math.round(Math.cos(an)*(4-i*.22)),47+Math.round(Math.sin(an)*(4-i*.22)),1,1,i%2?C.g5:C.g6)}R(36,42,2,2,C.st6);R(36,42,1,1,C.o5)}),
 // Schnur quer über die Brust, dran hängt die Ware
 drier:nurIn('rumpf',function(Z,r,x){for(var i=-40;i<=40;i++)r(x+i,86+Math.round((1-i*i/1600)*6),1,1,C.s2);
  [-30,-12,8,26].forEach(function(dx,j){var px=x+dx,py=87+Math.round((1-dx*dx/1600)*6);r(px,py,1,3,C.s2);Z.form(py+3,py+10,function(yy){var u=yy-py-3;return[px-1-u*.3,px+2+u*.3]},j%2?C.g3:C.g4,{unten:1})})}),
 // Wange wird schon Stein (seit Dienstag)
 'gorgon-quarryman':nurIn('kopf',function(Z,r,x){var R=kopfR(Z,Z.fx),y,xx;for(y=34;y<54;y++)for(xx=-28;xx<-14;xx++){var d=Math.abs(xx+21)/7+Math.abs(y-44)/10+Z.zz(xx*7+y)*.35;
   if(d<1.1)R(xx,y,1,1,d>.95?C.st2:(xx+y)%2?C.st4:C.st5)}R(-24,38,1,4,C.st2);R(-23,42,3,1,C.st2);R(-19,45,1,5,C.st2)}),
 // Verband um die Faust (wegen der Mühlsteine)
 grinder:nurIn('vorn',function(Z,r,x){var h=Z.hand;if(!h)return;for(var i=0;i<3;i++){r(h.x-1,h.y+3+i*3,21,2,C.st5);r(h.x-1,h.y+3+i*3,21,1,C.st6)}r(h.x+12,h.y+6,2,2,C.b3)}),
 // Namensschild „ME“, damit er morgen weiß, wer er ist
 'lethe-water-carrier':nurIn('rumpf',function(Z,r,x){for(var i=-10;i<=10;i++)r(x+i,82+Math.round((1-i*i/100)*6),1,1,C.st2);Z.kasten(x-6,89,13,8,C.s4);schrift(r,x-4,90,'ME',C.st1)}),
 // zwei Flaschen in der Schürzentasche
 bottler:nurIn('rumpf',function(Z,r,x){[[-30,C.w4],[-24,C.g4]].forEach(function(p){Z.form(90,101,function(yy){return yy<93?[x+p[0]+1,x+p[0]+3]:[x+p[0],x+p[0]+4]},p[1],{glanz:1});r(x+p[0]+1,88,2,2,C.b3)});
  Z.kasten(x-33,97,15,6,C.s3)}),
 // Saftspritzer auf der Brust und ein Weinblatt am Kragen
 'bacchant-vintner':nurIn('rumpf',function(Z,r,x){for(var i=0;i<12;i++)r(x-30+Z.zz(70+i)*60,86+Z.zz(90+i)*16,1+(i%3===0?1:0),1,i%2?C.p3:C.p4);
  Z.form(82,89,function(yy){var u=yy-82;return[x+14-u*.6,x+16+u*.6+(u===3?2:0)]},C.g5,{glanz:1,unten:1})}),
 // alte Gerichtsmarke mit Waage, nie zurückgegeben
 'tear-presser':nurIn('rumpf',function(Z,r,x){Z.kasten(x-30,88,8,9,C.br3);r(x-27,89,1,6,C.st1);r(x-29,90,6,1,C.st1);r(x-29,91,1,2,C.st1);r(x-24,91,1,1,C.st1)}),
 // ein Finger fehlt, Verband am Stumpf
 'hydra-reed-cutter':nurIn('vorn',function(Z,r,x){var h=Z.hand;if(!h)return;r(h.x+5,h.y-1,4,5,C.s4);r(h.x+5,h.y-1,4,1,C.s5);r(h.x+6,h.y+1,2,1,C.b3);r(h.x+8,h.y,1,4,C.s2)}),
 // Rauch kommt doch irgendwo heraus: aus den Ohren
 'smoke-curer':nurIn('kopf',function(Z,r,x){var R=kopfR(Z);[-1,1].forEach(function(s){for(var i=0;i<6;i++)R(s*(34+i*.6)+Math.round(Math.sin(i*1.3)*1.5),44-i*3,1+(i%2),1,i%2?C.st5:C.st4)})}),
 // Bissspuren am Kragen, dreimal
 'root-digger':nurIn('rumpf',function(Z,r,x){for(var j=0;j<3;j++){var bx=x+30+j*6,by=84+j*2;for(var i=0;i<5;i++)r(bx+i,by+(i===0||i===4?0:1),1,1,C.st1);r(bx+1,by+2,3,1,Z.haut)}})};

// ── Anmelden (im Kampfkern self.PORTRAIT, in Node das Modul portraitbild.js) ──
function portrait(){var P=root.PORTRAIT;if(!P&&typeof require==='function'){try{P=require(require('path').join(__dirname,'portraitbild.js'))}catch(e){}}return P}
function anmelden(){var P=portrait();if(!P||typeof P.teil!=='function')return false;
 Object.keys(LAGE).forEach(function(id){if(P.HANDLAGE)P.HANDLAGE[id]=LAGE[id]});
 Object.keys(HAND).forEach(function(id){var fn=HAND[id];P.teil('hand',id,function(Z){if(Z.ebene==='vorn'&&Z.hand)fn(Z,Z.hand.x,Z.hand.y)})});
 Object.keys(BERUF).forEach(function(id){P.beruf(id,BERUF[id])});return true}
var A={HAND:HAND,BERUF:BERUF,LAGE:LAGE,FARBEN:C,anmelden:anmelden,angemeldet:anmelden()};
root.AT3PB2E=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
