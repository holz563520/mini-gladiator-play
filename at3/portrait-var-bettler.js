// WAS DIE DATEI TUT: Varianten für Bettler-Profilbilder (AT3 Schritt PV2): Lumpen, Kornsack, verblasste Toga, Kochtopf, Kopfverband, Krücke, Napf, Schild „FOR BRED“,
// Brücke, Tempeltreppe, Stadttor, Hinterhof, Flöhe. Meldet jede Variante bei PORTRAIT.variante an (Schnittstelle PV in BEWEGUNG_FAHRPLAN.md; fehlt PORTRAIT noch, in PV_WARTE).
// Anteile, kleine Fassungen (mini, karte), Texte: daten/portrait-var-bettler.json. Hier nur die Zeichner der Nahaufnahme (160 × 104, je Ebene einmal vorgezeichnet von PB1/PV0).
// zeichne(Z) wird je Ebene gerufen und malt nur in der eigenen: hintergrund → 'hinten', kleidung und tracht → 'rumpf', kopf und spuren → 'kopf', schmuck → 'vorn'.
// Farben nur aus AT3-64 (Rattenpergament), Schattierung über Z.toene wie PB1. Kein Spielzufall, kein Zustand: gleiche Person = gleiches Bild auf jedem Gerät.
// Keine gemalten Menschen oder Tiere (Regel 22). Kosten: nur beim ersten Bild einer Person, je Variante einige Hundert Pixelblöcke.
(function(root){
'use strict';
var NAME='bettler';
// ── Farben (AT3-64, Rattenpergament) ──
var C={schwarz:'#0e0c0b',st1:'#24201d',st2:'#3e3934',st3:'#5c5650',st4:'#7f7870',st5:'#a69f95',st6:'#d2cbbe',
 e1:'#24140a',e2:'#412614',e3:'#5f3d23',e4:'#7e5836',e5:'#9e774f',e6:'#c09a6c',
 g3:'#273e0d',g4:'#3b5517',g5:'#536f26',g6:'#6f8c39',
 h2:'#482a10',h3:'#69421c',h4:'#8c602e',h5:'#b18346',h6:'#d8ac64',
 b1:'#2a0604',b2:'#5d0b07',b3:'#8c1a10',b4:'#b8351f',b5:'#e05a34',
 w2:'#122f43',w3:'#224a63',w4:'#3c6b85',w5:'#6093a8',
 s2:'#8a7349',s3:'#b49c6c',s4:'#d8c499',s5:'#f6ecd0',
 br4:'#c8963e',br5:'#f0c868',p3:'#5e2250',p4:'#864075',o4:'#c3a347'};

// ── Rumpfmaße wie PB1 (Schulterbreite und Halsausschnitt) ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function brust(Z,tief){for(var y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;Z.r(Z.x0-ih,y,ih*2,1,Z.haut);Z.r(Z.x0+4,y,Math.max(1,ih-4),1,Z.schatten)}}
// Kopfmaße: Z.ky rechnet die Kopfmaße aus face-shots.js in Bildpunkte um (in PB1 linear)
function kopfR(Z,mitte){var X=mitte!=null?mitte:Z.x0;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function kopfForm(Z,y0,y1,fn,T,o){var k0=Z.ky(0),X=Z.x0;Z.form(Z.ky(y0),Z.ky(y1),function(yy){var s=fn(yy-k0);return s?[X+s[0],X+s[1]].concat(s[2]?[[X+s[2][0],X+s[2][1]]]:[]):null},T,o)}
function schlag(R,Z,y,hw){for(var x=-hw;x<hw;x++){R(x,y,1,1,Z.schatten);if((x+y)%2)R(x,y+1,1,1,Z.schatten)}}   // Schatten der Kopfbedeckung auf der Stirn

// ── Pixelschrift 3 × 5 für Schild und Stempel ──
var SCHRIFT={F:'111100110100100',O:'010101101101010',R:'110101110101101',B:'110101110101110',E:'111100110100111',D:'110101101101110',
 A:'010101111101101',I:'111010010010111',N:'101111111101101',G:'011100101101011'};
function schrift(r,x,y,text,farbe,schief){for(var i=0;i<text.length;i++){var g=SCHRIFT[text[i]];if(!g)continue;
 for(var k=0;k<15;k++)if(g[k]==='1')r(x+i*4+(k%3),y+Math.floor(k/3)+(schief?Math.round(i*schief):0),1,1,farbe)}}

// ── Dunkler Rand des Hintergrunds (statt Verlauf im Schachbrettmuster, nur Palettenfarben) ──
function rand(Z){var r=Z.r,x,y;r(0,0,160,2,C.schwarz);r(0,102,160,2,C.schwarz);r(0,0,2,104,C.schwarz);r(158,0,2,104,C.schwarz);
 for(x=2;x<158;x+=6){r(x,2,2,2,C.st1);r(x+3,100,2,2,C.st1)}for(y=8;y<98;y+=6){r(2,y,2,2,C.st1);r(156,y+3,2,2,C.st1)}}
// Billige Walze für Kopfbedeckungen: je Zeile Umriss, Licht, Grund, Schatten (4–5 Blöcke statt Übergangsmuster)
function walze(R,y0,y1,fn,T,hh){hh=hh||1;for(var y=y0;y<=y1;y+=hh){var s=fn(y),a=Math.round(s[0]),b=Math.round(s[1]),w=b-a,k=Math.min(hh,y1-y+1);if(w<3)continue;var l=Math.round(w*.28)+((y/hh%2)?1:0),m=Math.round(w*.72)+((y/hh%2)?0:1);
 R(a,y,1,k,T.o);R(a+1,y,l-1,k,T.l);R(a+l,y,m-l,k,T.m);R(a+m,y,w-m-1,k,T.d);R(b-1,y,1,k,T.o)}}

var ZEICHNER={
 // ═══ Kleidung (Ebene rumpf) ═══
 'bettler:flickendecke':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(C.e4),i;brust(Z,0);
  Z.form(80,103,function(y){var hw=schulter(y),io=kragen(y,0);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},T,{lo:.2,hi:.66});
  var F=[C.e3,C.g4,C.w3,C.p4,C.s2,C.h4,C.b3];   // sieben Stoffe, sieben Vorbesitzer
  for(i=0;i<11;i++){var py=83+Math.floor(i/5)*8+Math.round(Z.zz(i+30)*2),pw=8+Math.round(Z.zz(i+10)*5),ph=6+Math.round(Z.zz(i+20)*2),
   px=Math.round(sx-52+(i%5)*22+(Math.floor(i/5)%2)*9+Z.zz(i)*5);
   if(py+ph>101||px<sx-schulter(py)+3||px+pw>sx+schulter(py)-3)continue;if(Math.abs(px+pw/2-sx)<kragen(py,0)+pw/2+2)continue;
   var Tp=Z.toene(F[(i+Math.floor(Z.zz(77)*7))%7]);Z.kasten(px,py,pw,ph,Tp);for(var k=1;k<pw-1;k+=3){r(px+k,py-1,1,2,C.s4);r(px+k+1,py+ph-1,1,2,C.s3)}}
  for(var y=80;y<97;y++){var io=kragen(y,0);if(!io)break;if(y%3===0){r(sx-io-2,y,2,1,T.o);r(sx+io,y,2,1,T.o)}}   // ausgefranster Kragen
  for(i=0;i<5;i++)r(sx-40+i*19+Math.round(Z.zz(i+50)*6),100+(i%2),1,4,T.o)},   // lose Fäden
 'bettler:kornsack':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(C.s3),H=Z.toene(Z.haut),x,y;
  for(y=84;y<104;y+=2){var aw=schulter(y),bw=Math.min(aw-7,46);if(aw-bw>1){r(sx-aw,y,aw-bw,2,H.m);r(sx+bw,y,aw-bw,2,H.d);r(sx-aw,y,1,2,H.o);r(sx+aw-1,y,1,2,H.o)}}   // nackte Arme aus den Armlöchern
  brust(Z,-3);
  Z.form(80,103,function(y){var hw=Math.min(schulter(y)-7,46),io=kragen(y,-3);return hw<6?null:[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},T,{lo:.15,hi:.6});
  for(y=84;y<104;y+=4)for(x=-44;x<44;x+=6){var xx=x+(y%8?3:0);if(Math.abs(xx)<Math.min(schulter(y)-8,45)&&Math.abs(xx)>kragen(y,-3)+1)r(sx+xx,y,1,1,T.d)}   // Gewebe
  // Stempel: „(G)RAIN“, das G ist mit dem Riss verschwunden
  schrift(r,sx-10,89,'RAIN',C.b3,.25);for(y=87;y<96;y++)r(sx-16+Math.round(Math.sin(y)*1.2),y,2,1,T.o);r(sx-15,90,1,3,Z.schatten);
  for(y=88;y<97;y++){r(sx-20+((y*3)%2),y,1,1,C.b3)}   // Rest vom G am Riss
  for(x=-38;x<38;x+=2)r(sx+x,101+((x>>2)&1),2,2,(x>>1)%2?C.h4:C.h3)},   // Strick als Gürtel
 'bettler:toga-verblasst':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(C.st5),y,x,i;brust(Z,6);
  Z.form(80,103,function(y){var hw=schulter(y),io=kragen(y,6);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},T,{lo:.2,hi:.66});
  var Tg=Z.toene(C.st4);walze(r,80,103,function(y){var x0=sx-48+(y-80)*1.5;return[x0,x0+30+(y-80)*.6]},Tg,2);
  for(i=0;i<4;i++)for(y=81+i*5;y<104;y+=2){x=sx-44+i*7+(y-80)*1.5;r(x,y,1,2,Tg.d);r(x+1,y,1,2,Tg.l)}
  for(y=80;y<104;y++){x=sx-18+(y-80)*2.1;if((y*7)%5<3)r(x,y,3,1,(y%3)?C.p4:C.st6)}   // Purpurstreifen, ausgewaschen und unterbrochen
  for(i=0;i<5;i++){var lx=Math.round(sx+12+Z.zz(i)*34),ly=Math.round(86+Z.zz(i+9)*14);r(lx-1,ly-1,4,4,T.o);r(lx,ly,2,2,Z.haut)}   // Mottenlöcher
  for(x=-70;x<70;x+=6)r(sx+x,103,2,1,T.o)},
 'bettler:eine-schulter':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(C.st3),H=Z.toene(Z.haut),y;
  function kante(y){return sx+10-(y-80)*2.8+Math.round(Z.zz(y)*3)}
  Z.form(80,103,function(y){return[sx-schulter(y),Math.min(sx+schulter(y),kante(y)+2)]},H,{lo:.2,hi:.7});   // nackte Schulter
  for(var x=-24;x<-4;x++)r(sx+x,83+Math.round((x+14)*(x+14)*.02),1,1,Z.schatten);   // Schlüsselbein
  Z.form(80,103,function(y){var a=kante(y),b=sx+schulter(y);return b-a<2?null:[a,b]},T,{lo:.3,hi:.75});
  for(y=80;y<104;y+=2){var k=kante(y);r(k-2,y,3,1,T.o);if(y%4===0)r(k-4,y+1,3,1,T.d)}   // zerfranste Kante
  Z.kasten(sx+26,79,7,5,Z.toene(C.st2));r(sx+28,84,2,5,C.st2);r(sx+31,84,1,4,C.st2)},   // Knoten auf der Schulter

 // ═══ Kopf (Ebene kopf) ═══
 'bettler:kochtopf':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z),T=Z.toene(C.st4),Rd=Z.toene(C.st5),x;schlag(R,Z,11,26);
  R(-29,-21,58,1,T.o);walze(R,-20,8,function(y){var w=29+(y+20)*.07;return[-w,w]},T);
  walze(R,7,11,function(){return[-34,34]},Rd);R(-34,12,68,1,Rd.o);
  for(x=-24;x<25;x+=7)R(x,-17+Math.round(Z.zz(x+100)*4),2,10+Math.round(Z.zz(x+130)*8),C.st1);   // Ruß vom letzten Feuer
  R(-14,-6,7,5,T.d);R(-13,-6,5,1,T.o);   // Delle
  for(var y=-6;y<0;y++){R(34,y,9,1,y===-6?T.o:T.m);}R(34,0,10,1,T.o);Z.kasten(Z.x0+42,Z.ky(-8),4,9,Z.toene(C.st3))},   // Henkel
 'bettler:kopfverband':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z),T=Z.toene(C.st6),x;
  for(x=-31;x<=31;x++){var y=4+Math.round((x+31)*.2);R(x,y-1,1,1,T.o);R(x,y,1,5,(x+y)%4?T.m:T.l);R(x,y+5,1,1,T.d);if(x%5===0)R(x,y+1,1,3,T.d)}   // schräg, vom Fachmann (ihm selbst)
  R(-26,6,7,5,C.b3);R(-25,7,4,2,C.b4);R(-22,11,2,3,C.b2);   // der tägliche Rübensaft
  kopfForm(Z,14,30,function(y){return[31+(y-14)*.3,35+(y-14)*.5]},T);kopfForm(Z,15,25,function(y){return[34+(y-15)*.6,37+(y-15)*.7]},T)},
 'bettler:krempe':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z),T=Z.toene(C.o4),x;
  kopfForm(Z,6,12,function(y){var w=45-Math.abs(y-9)*2.5;return y<10?[-w,w,[-28,28]]:[-w,w]},T,{lo:.25,hi:.75});
  for(x=-44;x<45;x+=2){if(Z.zz(x+300)<.5)R(x,12+(x%4?0:1),1,1+Math.round(Z.zz(x+330)*2),T.d)}   // Strohenden
  for(x=-18;x<19;x+=9)R(x,6,4,2,C.st1);   // Bissspuren der Ziege
  R(-28,5,2,2,T.l);R(26,5,2,2,T.l)},

 // ═══ Schmuck (Ebene vorn) ═══
 'bettler:napf':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,S=Z.toene(C.h2),N=Z.toene(C.h4),x;
  for(x=-14;x<=14;x++){var yy=80+Math.round((1-(x*x)/196)*9);r(sx+x,yy,1,1,(x%2)?S.l:S.d)}
  Z.form(91,101,function(y){var w=13-Math.max(0,y-95)*1.5;return[sx-w,sx+w]},N,{lo:.2,hi:.7,unten:1});
  r(sx-12,90,24,2,N.o);r(sx-11,90,22,1,C.h2);   // Napfrand innen dunkel
  Z.kasten(sx+3,90,3,1,Z.toene(C.br4));r(sx+4,90,1,1,C.br5);   // die Lockvogelmünze
  for(x=0;x<7;x++)r(sx-5+Math.round(x*.6),92+x,1,1,N.o)},   // Sprung
 'bettler:loeffel':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,S=Z.toene(C.st3),L=Z.toene(C.h5),x;
  for(x=-15;x<=15;x++){var yy=80+Math.round((1-(x*x)/225)*7);r(sx+x,yy,1,1,(x%2)?S.l:S.d)}
  r(sx+1,87,2,8,L.o);r(sx+1,87,1,8,L.l);
  Z.form(94,101,function(y){var w=3.5-Math.abs(y-97.5)*.5;return[sx+2-w,sx+2+w]},L,{glanz:1,unten:1});r(sx+1,96,2,2,L.d)},
 'bettler:fundkette':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,S=Z.toene(C.h2),x,i;
  function yb(x){return 80+Math.round((1-(x*x)/324)*8)}
  for(x=-18;x<=18;x++){r(sx+x,yb(x)+1,1,1,S.o);r(sx+x,yb(x),1,1,x%2?S.l:S.d)}
  var Mu=Z.toene(C.st6);for(i=-12;i<=12;i+=8){if(i===4)continue;var my=yb(i)+1;Z.kasten(sx+i-1,my,4,4,Mu);r(sx+i,my+1,1,1,C.st4);r(sx+i+1,my+2,1,1,C.st4)}   // Schneckenhäuser
  var W=Z.toene(C.s5);Z.kasten(sx-2,yb(0)+2,5,5,W);r(sx,yb(0)+4,1,1,C.schwarz);   // Würfel, auf jeder Seite eine Eins
  var K=Z.toene(C.h3);Z.kasten(sx+4,yb(5)+2,4,4,K);r(sx+5,yb(5)+3,1,1,C.e1);r(sx+6,yb(5)+4,1,1,C.e1)},   // Knopf

 // ═══ Tracht (Ebene rumpf, über der Kleidung) ═══
 'bettler:schild':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,P=Z.toene(C.s3),x;
  Z.linie(sx-14,80,sx-18,89,C.h3,1);Z.linie(sx+14,80,sx+17,89,C.h3,1);
  Z.kasten(sx-20,89,40,14,P);for(x=-18;x<18;x+=5)r(sx+x,90+Math.round(Z.zz(x+400)*10),3,1,P.d);   // Flecken im Brett
  schrift(r,sx-16,92,'FOR',C.st1,0);schrift(r,sx-1,92,'BRED',C.st1,0);r(sx+9,91,2,1,C.st1);   // eingefügtes Komma, das nichts hilft
  r(sx+17,100,3,3,C.h2)},   // abgebrochene Ecke
 'bettler:kruecke':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,H=Z.toene(C.h4),L=Z.toene(C.st6);
  Z.kasten(sx+40,84,18,3,H);for(var x=0;x<8;x++)r(sx+44+x,83+(x%2),1,4,x%2?L.m:L.d);   // umwickelte Achselstütze
  Z.form(87,103,function(y){return[sx+47-(y-87)*.15,sx+51-(y-87)*.15]},H,{lo:.3,hi:.7});
  Z.linie(sx+42,87,sx+46,103,H.o,2);Z.linie(sx+43,87,sx+47,103,H.l,1)},
 'bettler:decke':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(C.b2),x,y;
  function iw(y){return 23+(y-80)*.25}
  Z.form(79,103,function(y){var hw=schulter(y)+3;return[sx-hw,sx+hw,[sx-iw(y),sx+iw(y)]]},T,{lo:.25,hi:.7});
  for(y=80;y<104;y+=7){var a=Math.ceil(iw(y)+2),e=Math.floor(schulter(y)+1);if(e>a){r(sx-e,y,e-a,1,C.b3);r(sx+a,y,e-a,1,C.b3)}}
  for(x=9;x<90;x+=9){var y0=-1,y1=-1;for(y=80;y<104;y++)if(x>iw(y)+1&&x<schulter(y)+2){if(y0<0)y0=y;y1=y}if(y0<0)continue;
   r(sx-x,y0,1,y1-y0+1,C.b1);r(sx+x,y0,1,y1-y0+1,C.b1);r(sx-x+1,y0,1,y1-y0+1,C.b4);r(sx+x+1,y0,1,y1-y0+1,C.b4)}   // Karo
  for(y=82;y<104;y+=2){r(sx-iw(y)-1,y,2,2,T.o);r(sx+iw(y),y,2,2,T.o);r(sx-iw(y)+1,y,1,2,C.b3);r(sx+iw(y)-2,y,1,2,C.b3)}},   // Fransen

 // ═══ Hintergrund (Ebene hinten, 160 × 104) ═══
 'bettler:bruecke':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,n=0;function z(){return Z.zz(n++)}
  r(0,0,160,104,C.st3);for(y=0;y<104;y+=12){r(0,y,160,1,C.st4);for(x=-(y/12%2)*10;x<150;x+=20){if(z()<.4)r(x,y+1,19,10,C.st2);r(x+19,y,1,12,C.st2)}}
  for(y=14;y<104;y+=2){var u=(y-104)/90,hw=Math.round(64*Math.sqrt(Math.max(0,1-u*u)));r(80-hw,y,hw*2,2,y<60?C.schwarz:C.st1)}   // Bogen
  for(var a=0;a<=20;a++){var an=Math.PI*a/20,bx=80-Math.cos(an)*66,by=104-Math.sin(an)*92;if(by>100)continue;r(bx-3,by-3,7,6,C.st4);r(bx-3,by-3,7,1,C.st5);r(bx-3,by+2,7,1,C.st2)}   // Bogensteine
  r(30,84,100,20,C.w2);for(y=86;y<104;y+=4)for(x=32;x<128;x+=10)r(x+Math.round(z()*4),y,3+Math.round(z()*3),1,y%2?C.w3:C.w4);   // schwarzes Wasser
  for(x=0;x<160;x+=3)if(z()<.5)r(x,0,2,2+Math.round(z()*7),C.g4);   // Moos tropft
  for(x=40;x<120;x+=11)r(x+Math.round(z()*5),40+Math.round(z()*20),1,1,C.st4);rand(Z)},   // Tropfen im Dunkel
 'bettler:tempeltreppe':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0;function z(){return Z.zz(200+n++)}
  r(0,0,160,62,C.st3);r(0,0,160,6,C.st5);r(0,6,160,2,C.st4);
  for(i=0;i<4;i++){x=-12+i*48;r(x,8,28,54,C.st6);r(x+20,8,8,54,C.st5);r(x,8,2,54,C.st4);for(var k=4;k<26;k+=6)r(x+k,8,1,54,C.st5);
   r(x-4,54,36,4,C.st6);r(x-4,58,36,4,C.st5);r(x-4,61,36,1,C.st4)}   // Säulenfüße
  for(y=62;y<100;y+=8){r(0,y,160,8,C.st5);r(0,y,160,1,C.st6);r(0,y+6,160,2,C.st4)}   // Stufen
  for(i=0;i<5;i++){x=Math.round(z()*150);y=62+Math.floor(z()*5)*8+2;for(var j=0;j<6;j++)r(x+j,y+Math.round(Math.sin(j)*1.5),1,1,C.st3)}   // Risse
  r(118,79,3,2,C.br4);r(119,79,1,1,C.br5);   // eine verlorene Münze, zu weit weg
  rand(Z)},
 'bettler:stadttor':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,n=0;function z(){return Z.zz(400+n++)}
  r(0,0,160,104,C.st4);for(y=0;y<96;y+=16){r(0,y,160,1,C.st5);r(0,y+15,160,1,C.st2);for(x=-(y/16%2)*14;x<150;x+=28){if(z()<.5)r(x,y+1,27,14,C.st3);r(x+27,y+1,1,14,C.st2)}}
  for(y=20;y<52;y+=2){var u=(y-52)/32,hw=Math.round(38*Math.sqrt(Math.max(0,1-u*u)));r(80-hw,y,hw*2,2,C.s4)}r(42,52,76,18,C.s4);r(42,70,76,10,C.s3);r(42,80,76,24,C.s2);   // Licht von draußen, Straße
  for(y=80;y<104;y+=4)r(46,y,68,1,C.e5);
  for(x=44;x<117;x+=6)r(x,18,2,34,C.st1);for(y=24;y<50;y+=7)r(42,y,76,2,C.st1);for(x=44;x<117;x+=6){r(x,52,2,3,C.st2);r(x,55,2,1,C.st1)}   // Fallgitter halb oben
  for(y=20;y<52;y+=2){var u2=(y-52)/32,hw2=Math.round(38*Math.sqrt(Math.max(0,1-u2*u2)));r(80-hw2-2,y,2,2,C.st2);r(80+hw2,y,2,2,C.st1)}r(40,52,2,52,C.st2);r(118,52,2,52,C.st1);
  rand(Z)},
 'bettler:hinterhof':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0;function z(){return Z.zz(600+n++)}
  r(0,0,160,86,C.e5);for(y=0;y<86;y+=8){r(0,y+7,160,1,C.e3);for(x=-(y/8%2)*9;x<160;x+=18){if(z()<.3)r(x,y,17,7,C.e4);r(x+17,y,1,7,C.e3)}}
  for(i=0;i<5;i++){x=Math.round(z()*150);y=Math.round(z()*70);r(x,y,8,5,C.e6)}   // abgeplatzter Lehm
  r(0,86,160,18,C.e2);for(i=0;i<14;i++)r(Math.round(z()*160),88+Math.round(z()*14),4,1,C.e3);
  for(x=0;x<160;x+=4)r(x,16+Math.round(Math.pow((x-78)/80,2)*6),4,1,C.st1);   // Wäscheleine
  var L=[C.st3,C.b2,C.w3,C.e3,C.g4,C.s2];for(i=0;i<6;i++){x=8+i*25+Math.round(z()*6);var ly=17+Math.round(Math.pow((x-80)/80,2)*6),lw=12+Math.round(z()*6),lh=14+Math.round(z()*12);
   r(x,ly,lw,lh,L[i]);r(x,ly,lw,1,C.st1);r(x+lw-2,ly+1,2,lh-1,C.st1);for(var k=0;k<lw;k+=2)r(x+k,ly+lh,1,1+Math.round(z()*3),L[i]);r(x+2+Math.round(z()*6),ly+4+Math.round(z()*6),2,2,C.st1)}   // Lumpen mit Löchern
  var F=Z.toene(C.h4);walze(r,64,100,function(y){var w=13+Math.round(Math.sin((y-64)/36*Math.PI)*3);return[140-w,140+w]},F,2);r(127,101,27,1,F.o);
  for(y=68;y<100;y+=12){r(126,y,28,2,C.st2);r(126,y,28,1,C.st4)}   // Fass
  rand(Z)},

 // ═══ Spuren (Ebene kopf, kommen dazu) ═══
 'bettler:floehe':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z,Z.fx),i;
  for(i=0;i<9;i++){var x=Math.round(-24+Z.zz(i+900)*48),y=Math.round(44+Z.zz(i+930)*28);if(Math.abs(x)<10&&y<58)x+=x<0?-12:12;R(x,y,2,2,C.b4);R(x,y,1,1,C.b5)}
  for(i=0;i<3;i++)Z.linie(Z.fx-14+i*4,Z.ky(64+i),Z.fx-10+i*4,Z.ky(72+i),Z.schatten,1)},   // Kratzspuren am Hals
 'bettler:pflasterabdruck':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z,Z.fx),x,y,x0=Z.zz(950)<.5?-25:10;
  for(y=0;y<3;y++)for(x=0;x<3;x++){var ox=x0+x*5+(y===1?2:0),oy=35+y*5;R(ox+1,oy+1,3,1,Z.licht);R(ox+1,oy+2,1,1,Z.licht)}   // Pflastersteine heben sich ab
  for(y=34;y<=49;y+=5)R(x0,y,16,1,Z.schatten);for(y=0;y<3;y++)for(x=0;x<=15;x+=5)R(x0+x+(y===1?2:0),35+y*5,1,4,Z.schatten)}
};

// ── Daten laden (PV_DATEN von PV0, sonst Node oder synchron per XHR neben der Datei) ──
function daten(){var d=root.PV_DATEN&&root.PV_DATEN[NAME];if(d)return d;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-'+NAME+'.json'),'utf8'))}catch(e){}
 try{var src=root.document&&root.document.currentScript&&root.document.currentScript.src||(root.location&&root.location.href)||'',v=(String(root.location&&root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'',
  url=src?new URL('daten/portrait-var-'+NAME+'.json',src).href:'daten/portrait-var-'+NAME+'.json',x=new root.XMLHttpRequest();x.open('GET',url+'?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

var D=daten(),LISTE=[];
(D&&D.varianten||[]).forEach(function(e){var fn=ZEICHNER[e.id];if(!fn)return;var v={};for(var k in e)v[k]=e[k];v.zeichne=fn;LISTE.push(v)});
LISTE.forEach(function(v){var P=root.PORTRAIT;if(P&&typeof P.variante==='function'){try{P.variante(v)}catch(e){}}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});

var A={NAME:NAME,ZEICHNER:ZEICHNER,varianten:LISTE,FARBEN:C,daten:daten};
root.AT3PV_BETTLER=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
