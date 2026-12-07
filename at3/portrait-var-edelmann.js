// WAS DIE DATEI TUT: Varianten der Profilbilder für Edelleute (AT3 Schritt PV9): Seide, Brokat, Wappenrock, Hermelin, Perücken, Barett, Ringe, Wappen, Säulenhalle, Garten, Wappensaal.
// Meldet jede Variante bei PORTRAIT.variante an (portraitbild.js, Anschluss PV0); fehlt PORTRAIT noch, kommt sie in root.PV_WARTE (PV0 holt die Liste nach).
// Daten (Anteile, Namen, kleine Fassungen mini/karte, Witz) stehen in daten/portrait-var-edelmann.json, hier nur die Zeichner je Kurzname.
// zeichne(Z) nach der Schnittstelle PV in BEWEGUNG_FAHRPLAN.md: je Ebene einmal (Z.ebene = rumpf, kopf, vorn, hinten), nur Z.r, Z.form, Z.kasten, Z.linie, Z.toene,
// Z.faust, Z.zz; kein Math.random, kein Zustand. Rumpf: 160 × 104, Schultern ab Zeile 80, Mitte Z.x0. Kopf: Z.r(Z.x0 + x, Z.ky(y)) in Kopfmaßen (Stirn um y 8, Augen um y 22).
// Hintergrund: Ebene 'hinten', ganzes Bild 160 × 104; den dunklen Rand legt PV0 darüber. Farben nur AT3-64. Keine gemalten Menschen oder Tiere (Regel 22).
(function(root){
'use strict';

// ── Rumpfmaße wie PB1 (eigene Kopie, damit die Datei nichts Fremdes braucht) ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function rumpf(Z,farbe,tief){var r=Z.r,sx=Z.x0,y;
 for(y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;r(sx-ih,y,ih*2,1,Z.haut);r(sx+4,y,Math.max(1,ih-4),1,Z.schatten)}
 Z.form(80,103,function(y){var hw=schulter(y),io=kragen(y,tief);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},farbe,{lo:.2,hi:.66});return Z.toene(farbe)}
function saum(Z,T,tief,w){var r=Z.r,sx=Z.x0,y;for(y=80;y<80+17+tief;y++){var io=kragen(y,tief);if(!io)break;r(sx-io-w,y,w,1,T.m);r(sx+io,y,w,1,T.d);if(y%2===0)r(sx-io-w,y,1,1,T.l)}}
// Stoffpunkt nur auf dem Kleid (nicht im Ausschnitt, nicht neben der Schulter)
function aufStoff(sx,x,y,tief){return Math.abs(x-sx)>=kragen(y,tief)+2&&Math.abs(x-sx)<=schulter(y)-2}
function glanz(Z,T,tief,n){var r=Z.r,sx=Z.x0,i,y;for(i=0;i<n;i++){var bx=sx-60+i*120/(n-1);for(y=82;y<104;y++){var x=Math.round(bx+(y-82)*.6+Math.sin(y*.5+i)*1.5);if(!aufStoff(sx,x,y,tief))continue;r(x,y,1,1,y%3?T.l:T.h)}}}   // Seidenglanz in Schrägbahnen

// ── Kopf ──
function K(Z){var X=Z.x0;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function kform(Z,y0,y1,fn,T,o){var X=Z.x0;Z.form(Z.ky(y0),Z.ky(y1),function(yy){var s=fn(yy-Z.ky(0));return s?[X+s[0],X+s[1],s[2]?[X+s[2][0],X+s[2][1]]:null]:null},T,o)}
// Schnelle Fläche in Kopfmaßen: je Zeile Umriss, Licht, Grund, Schatten (höchstens 9 Blöcke statt Übergangsmuster; Perücken sind groß, Grenze 1 ms)
function kzeilen(Z,y0,y1,fn,T,st){var X=Z.x0;st=st||1;for(var y=y0;y<=y1;y+=st){var s=fn(y);if(!s)continue;var Y=Z.ky(y),H=Math.min(st,y1-y+1),teile=s[2]?[[s[0],s[2][0]],[s[2][1],s[1]]]:[[s[0],s[1]]];
 for(var t=0;t<teile.length;t++){var a=Math.round(X+teile[t][0]),b=Math.round(X+teile[t][1]),w=b-a;if(w<2)continue;Z.r(a,Y,1,H,T.o);Z.r(b-1,Y,1,H,T.o);if(w<4){Z.r(a+1,Y,w-2,H,T.m);continue}
  var l=Math.max(1,Math.round(w*.22)),d=Math.max(1,Math.round(w*.25));Z.r(a+1,Y,l,H,T.l);Z.r(a+1+l,Y,w-2-l-d,H,T.m);Z.r(b-1-d,Y,d,H,T.d)}}}
// Perückenumriss (außen aw, Gesichtsloch iw), wie PB1 'peruecke', aber höher
function perueckeRand(y,top,lang){var aw=y<6?35*Math.sqrt(Math.max(0,1-((6-y)/(6-top))*((6-y)/(6-top)))):lang?36:35-Math.max(0,y-28)*1.4,iw=y<4?0:y<12?(y-4)*3.2:26;if(lang&&y>40)iw=0;return[aw,iw]}
function locke(R,x,y,T){R(x-1,y+2,5,1,T.o);R(x-1,y,5,2,T.m);R(x,y,2,1,T.h)}

// ── Hintergrund-Helfer ──
function saeule(r,cx,y0,y1,P){r(cx-1,y0,14,y1-y0,P.o);r(cx,y0,12,y1-y0,P.m);r(cx,y0,3,y1-y0,P.l);r(cx+9,y0,3,y1-y0,P.d);for(var y=y0+4;y<y1-4;y+=7)r(cx+5,y,1,5,P.d);
 r(cx-3,y0,18,4,P.o);r(cx-2,y0+1,16,2,P.l);r(cx-3,y1-4,18,4,P.d);r(cx-2,y1-4,16,1,P.m)}
function schild(r,x,y,art,a,b){var j,k;r(x-1,y-1,16,20,'#24201d');for(j=0;j<18;j++){var w=j<11?14:14-(j-10)*2;r(x+(14-w)/2,y+j,w,1,a)}
 if(art===0)for(j=6;j<10;j++)r(x,y+j,14,1,b);   // Balken
 else if(art===1){for(j=0;j<12;j+=4)for(k=(j/4%2)*4;k<14;k+=8)r(x+k,y+j,4,4,b)}   // Schach
 else for(k=0;k<7;k++){r(x+k,y+11-k,2,2,b);r(x+12-k,y+11-k,2,2,b)}   // Sparren
 r(x+1,y,1,10,'#f6ecd0')}

var ZEICHNE={
 // ── Kleidung (Ebene rumpf) ──
 'seide-purpur':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#5e2250',2),G=Z.toene('#c3a347'),i;saum(Z,G,2,3);glanz(Z,T,2,5);
  for(i=0;i<6;i++){var x=sx+(i<3?-48+i*9:22+(i-3)*9),y=94+(i%2)*4;if(!aufStoff(sx,x,y,2))continue;r(x,y,3,1,G.m);r(x+1,y-1,1,3,G.m);r(x+1,y,1,1,G.h)}   // goldene Lilien, je eine pro verkauftem Dorf
  for(i=0;i<2;i++){var s=i?1:-1;Z.linie(sx+s*36,82,sx+s*60,90,G.d,1)}},
 'brokat':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#3b5517',0),G=Z.toene('#9a7a28'),H=Z.toene('#e8cc70'),x,y,k;
  for(y=84;y<104;y+=7)for(x=sx-78+((y/7)%2)*6;x<sx+80;x+=12)for(k=0;k<3;k++){if(aufStoff(sx,x+k,y+k-1,0))r(x+k,y+k-1,1,1,G.m);if(aufStoff(sx,x+k,y-k+3,0))r(x+k,y-k+3,1,1,G.d)}   // Rauten, die den Bauern ein Jahr Brot gekostet haben
  Z.form(74,84,function(y){var io=kragen(Math.max(80,y),0)||21,hw=io+5-(y<78?0:0);return[sx-hw,sx+hw,[sx-io+1,sx+io-1]]},H,{lo:.25,hi:.7});   // Stehkragen: das Kinn muss oben bleiben
  saum(Z,G,0,2)},
 'wappenrock':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#c3a347',-2),R=Z.toene('#8c1a10'),i,k;
  for(i=0;i<3;i++){var ay=88+i*6;for(k=0;k<72;k++){var y=ay+Math.round(k*.42);if(y>103)break;for(var s=-1;s<=1;s+=2){var x=sx+s*k;if(aufStoff(sx,x,y,-2)){r(x,y,1,3,R.m);r(x,y,1,1,R.l);r(x,y+3,1,1,R.d)}}}}   // drei Sparren
  saum(Z,R,-2,2);for(k=0;k<2;k++)Z.linie(sx+(k?50:-50),84,sx+(k?72:-72),103,T.d,1)},
 'hermelin':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#122f43',0),W=Z.toene('#d2cbbe'),y,x,i;
  for(y=80;y<93;y++){var io=kragen(y,0)||12,au=io+9+Math.round(Z.zz(y)*2);r(sx-au,y,au-io,1,y%3?W.h:W.m);r(sx+io,y,au-io,1,y%3?W.m:W.l);r(sx-au,y,1,1,W.d);r(sx+au-1,y,1,1,W.d)}   // Hermelin, ausgefranst
  for(i=0;i<9;i++){var ty=81+(i%4)*3,tx=(i%2?1:-1)*(kragen(ty,0)+3+Math.round(Z.zz(i+40)*4));r(sx+tx,ty,1,3,'#0e0c0b')}   // schwarze Schwänzchen
  for(i=0;i<4;i++){x=sx-46+i*30;if(Math.abs(x-sx)<14)continue;for(y=94;y<104;y++)r(x+Math.round(Math.sin(y*.4+i)),y,1,1,T.d)}
  Z.kasten(sx-3,92,6,4,Z.toene('#c3a347'))},

 // ── Kopf (Ebene kopf) ──
 'peruecke-turm':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),W=Z.toene('#d2cbbe'),Ws=Z.toene('#f6ecd0'),B=Z.toene('#3c6b85'),x,y;
  kzeilen(Z,-26,34,function(y){var p=perueckeRand(y,-26,false);return p[1]>=p[0]?null:[-p[0],p[0],p[1]>1?[-p[1],p[1]]:null]},W,2);
  for(y=-22;y<6;y+=5)for(x=-30;x<=28;x+=8){var ox=x+((y+22)/5%2)*3,ww=perueckeRand(y,-26,false)[0]-4;if(Math.abs(ox)>ww)continue;locke(R,ox,y,Ws)}   // Puderlocken, oben
  for(y=8;y<32;y+=5)for(var s=-1;s<=1;s+=2)locke(R,s*31-1,y,Ws);   // Seitenrollen
  for(x=0;x<16;x++)R(-34+Math.round(Z.zz(x+10)*68),-24+Math.round(Z.zz(x+30)*40),1,1,'#f6ecd0');   // Puder rieselt
  R(26,-10,8,5,B.m);R(28,-11,4,7,B.d);R(26,-10,2,1,B.l);R(29,-9,2,3,B.o)},   // Schleife: das einzig Blaue an ihm, außer dem Blut
 'peruecke-allonge':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),T=Z.toene('#d8ac64'),Tl=Z.toene('#e8cc70'),x,y,s;
  kzeilen(Z,-18,82,function(y){if(y<=40){var p=perueckeRand(y,-18,true);return p[1]>=p[0]?null:[-p[0],p[0],p[1]>1?[-p[1],p[1]]:null]}var w=10-Math.max(0,y-70)*.5,q=Math.sin(y*.3)*2;return[-38,38,[-38+w+q,28-q]]},T,2);   // Locken bis auf die Brust
  for(y=-15;y<80;y+=6)for(x=-36;x<=34;x+=7){var ox=x+((y+15)/4%2)*2;if(y<6&&Math.abs(ox)>perueckeRand(y,-18,true)[0]-4)continue;if(y>=4&&Math.abs(ox)<27)continue;if(y>40&&Math.abs(ox)<29)continue;locke(R,ox,y,Tl)}
  R(-2,-14,4,10,T.d)},   // Mittelscheitel, mit dem Lineal gezogen
 'barett-feder':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),V=Z.toene('#3b1032'),F=Z.toene('#f6ecd0'),G=Z.toene('#c3a347'),i,x;
  for(x=-27;x<27;x++){R(x,10,1,1,Z.schatten);if(x%2)R(x,11,1,1,Z.schatten)}
  kform(Z,-8,9,function(y){var u=(y+8)/17,w=34-Math.abs(u-.55)*14+(y<0?-(-y)*0.6:0);return[-w+4,w+6]},V,{glanz:1,lo:.22,hi:.7});   // schief, wie die Abrechnung
  kform(Z,6,10,function(){return[-32,34]},Z.toene('#5e2250'),{unten:1});
  for(i=0;i<26;i++){var fx=24+i*.9,fy=2-i*1.15+i*i*.03;R(Math.round(fx),Math.round(fy),3,2,F.m);R(Math.round(fx)-1,Math.round(fy)+1,1,1,F.d);if(i%3===0)R(Math.round(fx)+2,Math.round(fy)-1,2,1,F.h)}   // die Feder
  Z.kasten(Z.x0+20,Z.ky(1),4,4,G);R(21,2,1,1,'#f6ecd0')},

 // ── Schmuck (Ebene vorn) ──
 'ringe':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,G=Z.toene('#e8cc70'),hx=sx-18,hy=88,i,C=['#8c1a10','#3c6b85','#536f26','#b46aa0'];Z.faust(hx,hy);
  for(i=0;i<4;i++){r(hx+1+i*2,hy+3,2,1,G.m);r(hx+1+i*2,hy+2,1,1,C[i]);r(hx+1+i*2,hy+4,2,1,G.d)}   // vier Finger, vier Ringe, vier Witwen
  Z.kasten(hx-2,hy+9,12,2,G)},
 'wappenmedaillon':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,G=Z.toene('#c3a347'),x,i;
  for(x=-20;x<=20;x++){var y=80+Math.round((1-x*x/400)*12);r(sx+x,y,1,1,(x&1)?G.l:G.d);r(sx+x,y+1,1,1,G.o)}
  Z.form(91,103,function(y){var w=Math.sqrt(Math.max(0,36-(y-97)*(y-97)))+.5;return[sx-w,sx+w+1]},G,{glanz:1});
  for(i=0;i<7;i++){r(sx-3,94+i,7-Math.max(0,i-4)*2+(i>4?0:0),1,'#5d0b07')}r(sx-1,94,3,5,'#8c1a10');r(sx,93,1,1,'#8c1a10');r(sx-2,95,1,1,'#8c1a10');r(sx+2,95,1,1,'#8c1a10')},   // ein Turm, der Vorbesitzer liegt am Fuß
 'riechflaeschchen':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,G=Z.toene('#c3a347'),Gl=Z.toene('#8ec0cc'),fx=sx+30,i;
  for(i=0;i<14;i++)r(sx+10+i*1.4,80+i*.7,1,1,i%2?G.l:G.d);
  Z.kasten(fx-2,89,5,3,G);Z.form(92,101,function(y){var w=y<94?2:4.5-Math.abs(y-97.5)*.3;return[fx-w,fx+w+1]},Gl,{glanz:1});r(fx-1,95,1,3,'#f6ecd0');r(fx+1,99,2,1,'#b46aa0')}, // Rosenwasser, ein Rest

 // ── Hintergrund (Ebene hinten, 160 × 104) ──
 'saeulenhalle':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,P=Z.toene('#d2cbbe'),x,y,i;
  r(0,0,160,72,'#8ec0cc');r(0,40,160,32,'#6093a8');for(i=0;i<9;i++){var cx=Math.round(Z.zz(i)*150),h=14+Math.round(Z.zz(i+20)*16);r(cx,72-h,6,h,'#273e0d');r(cx+1,72-h-3,4,3,'#273e0d');r(cx+1,72-h,2,h,'#3b5517')}   // Zypressen in der Ferne
  r(0,62,160,20,'#536f26');r(0,62,160,1,'#6f8c39');
  r(0,0,160,12,P.d);r(0,2,160,8,P.m);r(0,2,160,1,P.h);for(x=4;x<160;x+=8)r(x,10,4,2,P.o);   // Gebälk mit Zahnschnitt
  [6,52,96,142].forEach(function(cx){saeule(r,cx,12,82,P)});
  r(0,82,160,22,'#a69f95');for(y=82;y<104;y+=6)for(x=((y-82)/6%2)*10;x<160;x+=20)r(x,y,10,6,'#d2cbbe');r(0,82,160,1,'#7f7870');
  r(118,74,8,8,'#d8ac64');r(119,74,6,1,'#f0c868');r(116,72,12,2,'#9c6a20')},   // eine Urne: Großvater, gut angelegt
 'ziergarten':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,H=Z.toene('#3b5517'),x,y,i;
  r(0,0,160,40,'#8ec0cc');r(0,28,160,12,'#d2cbbe');
  r(0,30,160,34,H.d);for(x=0;x<160;x+=4)r(x,28+Math.round(Z.zz(x)*2),4,3,H.m);for(i=0;i<40;i++)r(Math.round(Z.zz(i+40)*158),32+Math.round(Z.zz(i+90)*30),2,1,H.l);   // Hecke, geschnitten mit der Wasserwaage
  [14,134].forEach(function(cx){Z.form(40,64,function(y){var w=Math.sqrt(Math.max(0,144-(y-52)*(y-52)));return[cx-w,cx+w]},H,{glanz:1})});   // Buchskugeln
  r(0,64,160,40,'#6f8c39');for(y=64;y<104;y+=2){var w=Math.round(10+(y-64)*.9);r(80-w,y,w*2,2,'#d8c499');r(80-w,y,2,2,'#b49c6c');r(80+w-2,y,2,2,'#b49c6c');if(y%6===0)r(80-w+4+Math.round(Z.zz(y)*(w*2-8)),y,2,1,'#a69f95')}   // Kiesweg
  r(56,50,48,16,'#a69f95');r(58,50,44,2,'#d2cbbe');r(60,54,40,8,'#3c6b85');for(x=62;x<98;x+=6)r(x,56,3,1,'#8ec0cc');
  r(78,30,4,22,'#d2cbbe');for(y=24;y<50;y+=3)r(79+Math.round(Math.sin(y)*1),y,2,2,'#8ec0cc');r(74,28,12,3,'#a69f95');   // Fontäne
  Z.linie(28,92,40,86,'#7f7870',1);Z.linie(28,86,40,92,'#7f7870',1);r(26,90,3,3,'#482a10');r(26,84,3,3,'#482a10')},   // die Heckenschere, der Gärtner ist gerade verhindert
 'wappensaal':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,P=Z.toene('#7f7870'),x,y,i;
  r(0,0,160,84,'#5d0b07');for(i=0;i<30;i++)r(Math.round(Z.zz(i)*158),Math.round(Z.zz(i+40)*80),2,6,'#8c1a10');
  [0,74,148].forEach(function(cx){r(cx,0,12,84,P.m);r(cx,0,2,84,P.l);r(cx+10,0,2,84,P.d);for(y=10;y<84;y+=16)r(cx,y,12,1,P.o)});
  schild(r,26,18,0,'#3c6b85','#f6ecd0');schild(r,48,26,1,'#0e0c0b','#e8cc70');schild(r,96,26,2,'#c3a347','#8c1a10');
  r(118,18,16,20,'#8c1a10');r(119,19,14,18,'#b8351f');r(124,16,4,2,'#3e3934');   // hier hing der Onkel, also sein Wappen
  for(i=0;i<2;i++){var bx=i?128:20;Z.linie(bx,48,bx+(i?-10:10),82,'#5f3d23',1);r(bx+(i?-12:2),50,10,18,i?'#224a63':'#536f26');r(bx+(i?-12:2),68,10,2,'#c3a347')}   // Banner, staubig
  r(0,84,160,20,'#3e3934');for(x=0;x<160;x+=16)r(x,84,1,20,'#24201d');r(0,84,160,1,'#7f7870');
  r(80,40,2,10,'#8c602e');r(79,36,4,4,'#f0c868');r(80,34,2,2,'#e05a34')},   // Kerze, brennt für die Ahnen, bezahlt vom Volk

 // ── Spuren ──
 'puderschnee':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,i;for(i=0;i<40;i++){var s=i%2?1:-1,x=sx+s*(22+Math.round(Z.zz(i)*34)),y=80+Math.round(Z.zz(i+60)*9);r(x,y,1+(i%3===0?1:0),1,i%4?'#f6ecd0':'#d2cbbe')}},
 'schoenheitspflaster':function(Z){if(Z.ebene!=='kopf')return;var X=Z.fx!=null?Z.fx:Z.x0,s=Z.zz(7)<.5?-1:1,R=function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)};
  R(s*15-1,33,3,2,'#0e0c0b');R(s*15,32,1,4,'#0e0c0b');R(s*15-2,34,1,1,Z.schatten);R(s*15-1,33,1,1,'#3e3934');R(s*15+2,34,1,1,Z.schatten);for(var i=0;i<6;i++)R(s*(13+i),36+Math.round(i*.6),1,1,i%2?Z.schatten:Z.licht)},   // die Narbe schaut unten heraus

 // ── Farbe (Ebene rumpf: nur Seidenglanz in der neuen Farbe, A.tuch setzt PV0) ──
 'rosenseide':function(Z){if(Z.ebene!=='rumpf')return;glanz(Z,Z.toene('#b46aa0'),0,6)},
 'pfauenblau':function(Z){if(Z.ebene!=='rumpf')return;var T=Z.toene('#224a63');glanz(Z,T,0,6);for(var i=0;i<5;i++){var x=Z.x0-50+i*25;if(aufStoff(Z.x0,x,100,0))Z.r(x,100,2,2,'#3c6b85')}}
};

function JSON_LADEN(){var D=null;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-edelmann.json'),'utf8'))}catch(e){}
 try{if(root.PORTRAIT&&typeof root.PORTRAIT.json==='function'){D=root.PORTRAIT.json('portrait-var-edelmann.json');if(D)return D}}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-edelmann.json?v='+v,false);x.send();if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}

var D=JSON_LADEN(),LISTE=[];
if(D&&D.varianten)D.varianten.forEach(function(d){var kurz=String(d.id).split(':')[1],fn=ZEICHNE[kurz];if(!fn)return;
 var v={id:d.id,stand:d.stand,feld:d.feld,anteil:d.anteil,zeichne:fn,mini:d.mini,karte:d.karte,de:d.de,witz:d.witz};if(d.wenn)v.wenn=d.wenn;if(d.tuch)v.tuch=d.tuch;LISTE.push(v);
 if(root.PORTRAIT&&typeof root.PORTRAIT.variante==='function')try{root.PORTRAIT.variante(v)}catch(e){}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});
var A={ZEICHNE:ZEICHNE,liste:LISTE};
root.PV_EDELMANN=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
