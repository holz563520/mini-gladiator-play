// WAS DIE DATEI TUT: PV6 Handwerker-Varianten fürs Profilbild (Zunftkittel, Wams, Schürzen, Mützen, Werkstattwände, Zunftmarke, Späne, Ruß, Zunftfarben).
// Schnittstelle PV (BEWEGUNG_FAHRPLAN.md): lädt beim Laden seine Daten daten/portrait-var-handwerker.json und meldet jede Variante bei PORTRAIT.variante(v) an
// (fehlt die Anmeldestelle noch, landet sie in root.PV_WARTE, PV0 holt die Liste nach). Die Zeichner stehen unten unter dem Kurznamen hinter dem Doppelpunkt der Kennung.
// zeichne(Z) wird je Ebene einmal gerufen (Z.ebene = hinten 160 × 104, rumpf, kopf, vorn) und malt nur in seiner Ebene; Werkzeug Z.form, Z.kasten, Z.linie, Z.toene, Z.zz.
// Kein Spielzufall (nur Z.zz aus der Kennung), kein Zustand außerhalb: gleiche Person = gleiches Bild. Kosten: nur beim ersten Bild einer Person (Ebenen werden je Person vorgezeichnet).
// Farben nur AT3-64 Palette A (aus der JSON). Keine gemalten Menschen oder Tiere (Regel 22). Anteile sind Vorschläge (Regel 11).
(function(root){
'use strict';
var DATEI='daten/portrait-var-handwerker.json';

// ── Daten laden (einmal, synchron wie der Katalog in portraitbild.js) ──
function lade(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function'&&typeof __dirname!=='undefined')
  return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,DATEI),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET',DATEI+'?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

// ── kleine Helfer (Maße wie portraitbild.js: Schultern ab Zeile 80, Mitte Z.x0) ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function T(Z,c){return Z.toene(c)}
// Brust im Ausschnitt (wie kleid() in portraitbild.js)
function brust(Z,tief,unten){var r=Z.r,sx=Z.x0;for(var y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;var c=unten&&y>=unten?unten:null;
 r(sx-ih,y,ih*2,1,c?c.m:Z.haut);r(sx+4,y,Math.max(1,ih-4),1,c?c.d:Z.schatten)}}
// Grundform des Rumpfs mit Ausschnitt
function rumpf(Z,Tt,tief){var sx=Z.x0;Z.form(80,103,function(y){var hw=schulter(y),io=kragen(y,tief);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},Tt,{lo:.2,hi:.66})}
function falten(Z,Tt,n,y0){var r=Z.r,sx=Z.x0;for(var i=0;i<n;i++){var bx=sx-44+i*88/(n-1),d=bx<sx?-1:1;
 for(var y=y0;y<104;y++){var x=bx+d*(y-y0)*.35+Math.sin(y*.45+i)*1.2;if(Math.abs(x-sx)<kragen(y,0)+3)continue;r(x,y,1,1,Tt.d);if(y%3)r(x+1,y,1,1,Tt.l)}}}
// Kopfebene: R malt in Kopfmaßen (Z.ky), F = form in Kopfmaßen
function kopfR(Z){var X=Z.x0;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function kopfF(Z){var X=Z.x0,k0=Z.ky(0);return function(y0,y1,fn,Tt,o){Z.form(k0+y0,k0+y1,function(yy){var s=fn(yy-k0);if(!s)return null;
 return[X+s[0],X+s[1],s[2]?[X+s[2][0],X+s[2][1]]:null]},Tt,o)}}
function kuppel(F,y0,y1,hw,Tt,dx,o){dx=dx||0;F(y0,y1,function(y){var u=(y1-y)/(y1-y0+1),w=hw*Math.sqrt(Math.max(0,1-u*u));return[-w+dx,w+dx]},Tt,o||{glanz:1})}
function schlag(Z,R,y,hw){for(var x=-hw;x<hw;x++){R(x,y,1,1,Z.schatten);if((x+y)%2)R(x,y+1,1,1,Z.schatten)}}   // Schatten der Mütze auf der Stirn
// Krug aus 5 Bändern (wenige Pixelblöcke): Hals, Bauch, Fuß
function krug(r,cx,by,hh,bw,Tj){var bh=Math.max(2,Math.round((hh-4)/5)),y=by-bh*5,W=[.55,.9,1,.85,.6];r(cx-3,y-4,6,5,Tj.o);r(cx-2,y-3,4,4,Tj.m);r(cx-2,y-3,1,4,Tj.l);
 W.forEach(function(k,i){var w=Math.round(bw*k)+1,yy=y+i*bh;r(cx-w-1,yy,w*2+2,bh,Tj.o);r(cx-w,yy,w*2,bh,Tj.m);r(cx-w,yy,2,bh,Tj.l);r(cx+w-2,yy,2,bh,Tj.d)});r(cx-bw,y+bh*2,bw*2,1,Tj.d)}
function gurt(Z,Tt,y0,s,w){var sx=Z.x0;Z.linie(sx+s*(w),y0,sx+s*(w+8),80,Tt.o,2);Z.linie(sx+s*(w-1),y0,sx+s*(w+7),81,Tt.m,1)}

// ── Zeichner je Variante (Kurzname) ──
var ZEICHNER={
 // Kleidung (Ebene rumpf, ersetzt die Kurztunika)
 zunftkittel:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,Tt=T(Z,Z.aus.tuch),B=T(Z,f[0]),Fl=T(Z,f[1]),y,x;
  brust(Z,0);rumpf(Z,Tt,0);
  for(y=80;y<97;y++){var io=kragen(y,0);if(!io)break;r(sx-io-3,y,3,1,B.m);r(sx+io,y,3,1,B.d);if(y%2===0)r(sx-io-3,y,1,1,B.l)}   // Borte am Kragen
  Z.kasten(sx-2,97,4,7,B);falten(Z,Tt,4,91);
  Z.kasten(sx-60,87,12,9,Fl);for(x=0;x<12;x+=3){r(sx-60+x,86,1,1,B.l);r(sx-60+x,96,1,1,B.l)}r(sx-56,90,4,1,B.h);r(sx-55,89,2,3,B.h);   // Zunftfleck mit Stichen
  var P=T(Z,f[2]);Z.kasten(sx+40,93,8,7,{o:P.o,m:Tt.d,l:Tt.m,d:P.m,h:Tt.l});Z.linie(sx+41,94,sx+46,99,Tt.l,1);Z.linie(sx+46,94,sx+41,99,Tt.l,1)},   // Flicken
 lederwams:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,L=T(Z,f[0]),S=T(Z,f[1]),Fk=T(Z,f[2]),H=T(Z,f[3]),y,i;
  brust(Z,8,H);for(y=80;y<84;y++){var ih=kragen(y,8);r(sx-ih,y,ih*2,1,Z.haut)}   // oben Haut, darunter das Hemd
  rumpf(Z,L,8);
  for(y=84;y<102;y+=4){var a=kragen(y,8),b=kragen(y+3,8);if(!a)break;Z.linie(sx-a,y,sx+b,y+3,S.o,1);Z.linie(sx+a-1,y,sx-b,y+3,S.m,1)}   // Schnürung
  for(i=0;i<3;i++){var px=sx-54+Math.round(Z.zz(i)*6)+i*38,py=86+Math.round(Z.zz(i+9)*8);if(Math.abs(px-sx)<20)px+=24;   // Flicken mit Stichen
   Z.kasten(px,py,9,7,Fk);for(var k=0;k<9;k+=2){r(px+k,py-1,1,1,S.m);r(px+k,py+7,1,1,S.m)}}
  falten(Z,L,3,93);for(y=80;y<104;y+=2){r(sx-schulter(y)+2,y,1,1,L.l)}},
 hemdweste:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,H=T(Z,f[0]),W=T(Z,f[1]),K=T(Z,f[2]),y;
  brust(Z,4);rumpf(Z,H,4);falten(Z,H,3,88);
  for(var s=-1;s<=1;s+=2)Z.form(82,103,function(y){var hw=schulter(y)+1,inn=Math.max(13,kragen(y,4)+2)+(y-82)*.25;return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},W,{lo:.25,hi:.7});
  for(y=84;y<104;y+=3){var e=Math.max(13,kragen(y,4)+2)+(y-82)*.25;r(sx-e-2,y,1,1,W.l);r(sx+e+1,y,1,1,W.l)}   // Steppnaht an der Kante
  Z.kasten(sx-18,92,3,3,K);Z.kasten(sx-19,99,3,3,K);r(sx+16,95,2,1,W.o)},   // zwei Knöpfe, rechts nur noch das Knopfloch

 // Tracht (Ebene rumpf, über der Kleidung)
 schmiedeschuerze:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,L=T(Z,f[0]),M=T(Z,f[1]),G=f[2],i;
  for(var s=-1;s<=1;s+=2)gurt(Z,L,85,s,15);
  Z.form(84,103,function(y){var w=y<90?15:15+(y-90)*.7;return[sx-w,sx+w]},M,{lo:.18,hi:.62});
  for(i=86;i<104;i+=5)r(sx-14,i,28,1,L.m);   // Riefen im Leder
  for(i=0;i<5;i++){var bx=sx-12+Math.round(Z.zz(i+30)*22),by=88+Math.round(Z.zz(i+40)*13),bw=1+Math.round(Z.zz(i+50)*2);r(bx-1,by-1,bw+2,bw+2,L.o);r(bx,by,bw,bw,'#0e0c0b');r(bx-1,by-1,1,1,G)}   // Brandlöcher, Glutrand
  Z.kasten(sx-4,97,8,4,L)},
 zimmermannsschuerze:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,C=T(Z,f[0]),D=T(Z,f[1]),Y=T(Z,f[2]),N=T(Z,f[3]),i,y;
  for(var s=-1;s<=1;s+=2)gurt(Z,D,90,s,18);
  Z.form(89,103,function(y){var w=20+(y-89)*.5;return[sx-w,sx+w]},C,{lo:.22,hi:.7});
  for(i=0;i<5;i++){var nx=sx-11+i*3+Math.round(Z.zz(i+60)*1);r(nx,93-Math.round(Z.zz(i+70)*3),1,4,N.d);r(nx-1,92-Math.round(Z.zz(i+70)*3),3,1,N.l)}   // Nagelköpfe
  Y.d=D.d;for(i=0;i<4;i++){Z.kasten(sx+5+i*2,88+i*0,2,9,Y);r(sx+5+i*2,90+i,2,1,'#24201d')}   // Zollstock
  Z.kasten(sx-14,95,28,8,D);for(y=96;y<103;y+=2)r(sx-13,y,1,1,C.l);r(sx-14,95,28,1,C.h)},   // Tasche
 toepferschuerze:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,A=T(Z,f[0]),B=T(Z,f[1]),H=T(Z,f[2]),i,k;
  for(var s=-1;s<=1;s+=2)gurt(Z,A,88,s,17);
  Z.form(87,103,function(y){var w=18+(y-87)*.55;return[sx-w,sx+w]},A,{lo:.2,hi:.68});
  for(i=0;i<9;i++){var bx=sx-18+Math.round(Z.zz(i+80)*34),by=89+Math.round(Z.zz(i+90)*13);r(bx,by,3+Math.round(Z.zz(i+100)*4),1,B.m);r(bx+1,by+1,2,1,B.l)}   // Tonschmiere
  var HD=[[-14,92],[4,96],[-4,99]];for(i=0;i<3;i++){var hx=sx+HD[i][0],hy=HD[i][1];r(hx,hy,4,3,H.m);for(k=0;k<4;k++)r(hx+k,hy-2-(k===1||k===2?1:0),1,2,H.m);r(hx-1,hy+1,1,2,H.m)}},   // drei Handabdrücke
 werkzeuggurt:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,L=T(Z,f[0]),E=T(Z,f[1]),Hz=T(Z,f[2]),i;
  Z.form(80,103,function(y){var x0=sx-50+(y-80)*3.3;return[x0,x0+7]},L,{lo:.25,hi:.7});
  for(i=0;i<4;i++){var y=83+i*5,x=sx-50+(y-80)*3.3;Z.kasten(Math.round(x)-1,y,9,2,L);
   if(i===0){Z.kasten(Math.round(x)+2,y-7,2,6,Hz);r(Math.round(x)+2,y-9,2,2,E.l)}   // Meißel
   if(i===1){Z.linie(x+1,y-1,x-2,y-8,E.d,1);Z.linie(x+4,y-1,x+6,y-8,E.m,1);r(x+1,y-2,3,1,E.o)}   // Zange
   if(i===2){Z.kasten(Math.round(x)+3,y-5,2,4,Hz);r(Math.round(x)+3,y-8,1,3,E.h)}}   // Pfriem
  Z.kasten(sx+22,96,6,5,E);r(sx+24,98,2,1,L.o)},   // Schnalle

 // Kopf (Ebene kopf, ersetzt die Kopfbedeckung)
 zunftbarett:function(Z,f){if(Z.ebene!=='kopf')return;var R=kopfR(Z),F=kopfF(Z),B=T(Z,f[0]),O=T(Z,f[1]),N=T(Z,f[2]),x;
  schlag(Z,R,11,25);
  F(-13,8,function(y){var u=(y+13)/21,w=33*Math.sqrt(Math.max(0,1-(1-u)*(1-u)*1.1));return[-w+3,w+9]},B,{glanz:1,lo:.2,hi:.6});   // weich, nach rechts gekippt
  for(x=-22;x<34;x+=7)R(x,-4+Math.round(Math.abs(x-6)*.08),1,8,B.d);   // Falten im Stoff
  F(6,10,function(y){return[-30,30]},O,{unten:1});R(-28,7,56,1,O.h);
  Z.kasten(Z.x0+18,Z.ky(-2),3,3,N)},   // Zunftnadel
 lederhaube:function(Z,f){if(Z.ebene!=='kopf')return;var R=kopfR(Z),F=kopfF(Z),L=T(Z,f[0]),M=T(Z,f[1]),N=T(Z,f[2]),x,y,s;
  schlag(Z,R,11,25);kuppel(F,-12,10,30,L);
  R(-1,-11,1,21,L.o);for(y=-9;y<10;y+=3){R(-3,y,1,1,M.l);R(2,y,1,1,M.l)}   // Mittelnaht
  F(8,11,function(){return[-31,31]},M,{unten:1});
  for(s=-1;s<=1;s+=2){F(9,25,function(y){var a=31+(y-9)*.05;return s<0?[-a-4,-a+3]:[a-3,a+4]},M,{unten:1});R(s<0?-32:31,26,1,6,L.d)}   // Ohrenklappen, Bänder
  for(x=-24;x<=24;x+=12)Z.kasten(Z.x0+x,Z.ky(2),2,2,N)},   // Nieten
 gesellenzipfel:function(Z,f){if(Z.ebene!=='kopf')return;var R=kopfR(Z),F=kopfF(Z),A=T(Z,f[0]),B=T(Z,f[1]),i;
  schlag(Z,R,12,25);
  F(-15,14,function(y){var u=(y+15)/29,c=8+Math.sqrt(u)*30,w=Math.max(2,9-u*7);return[c-w,c+w]},A,{lo:.3,hi:.75});   // Zipfel hängt nach rechts (eine Form)
  kuppel(F,-15,8,29,A);for(i=-24;i<26;i+=4)R(i,-5+Math.round(Math.abs(i)*.12),1,12-Math.round(Math.abs(i)*.12),A.d);
  F(5,11,function(){return[-31,31]},B,{unten:1});for(i=-29;i<30;i+=3)R(i,7,1,3,B.l);
  Z.kasten(Z.x0+38,Z.ky(12),4,4,T(Z,f[2]))},   // Endknoten aus Garnrest

 // Hintergrund (Ebene hinten, 160 × 104, ersetzt die Wand)
 schmiede:function(Z,f){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0,z=function(){return Z.zz(200+n++)};
  r(0,0,160,104,f[1]);
  for(y=0;y<104;y+=16)for(x=-Math.round(z()*14);x<160;){var w=Math.min(18+Math.round(z()*14),161-x);r(x,y,w-1,15,z()<.35?f[2]:f[1]);r(x,y,w-1,1,f[2]);r(x,y+15,w,1,f[0]);r(x+w-1,y,1,16,f[0]);x+=w}
  r(0,0,160,5,f[0]);[[6,3],[10,5],[14,8],[19,12]].forEach(function(b){for(x=b[0]%3;x<160;x+=b[1])r(x,b[0],2,2,f[0])});   // Ruß oben, nach unten dünner
  for(y=58;y<104;y++){var hw=y<70?Math.sqrt(Math.max(0,144-(70-y)*(70-y)))*1.7:20;r(24-hw,y,hw*2,1,f[0])}   // Esse
  for(y=72;y<104;y++){var gw=y<80?(y-72)*1.6:14;r(24-gw,y,gw*2,1,f[3]);if(y>84)r(24-gw+3,y,gw*2-6,1,f[4])}
  for(i=0;i<10;i++)r(10+z()*28,86+z()*16,2,1,f[5]);for(i=0;i<6;i++)r(14+z()*22,52+z()*24,1,1,f[5]);   // Glut und Funken
  r(128,10,3,3,f[6]);Z.linie(129,12,124,46,f[6],2);Z.linie(130,12,136,46,f[6],2);r(122,46,4,3,f[2]);r(135,46,4,3,f[2]);   // Zange am Haken
  for(i=0;i<3;i++){var hx=66+i*16,up=i===1;for(var a=0;a<9;a++){var an=Math.PI*a/8,px=hx+Math.cos(an)*5,py=up?14-Math.sin(an)*5:9+Math.sin(an)*5;r(px,py,2,2,f[6])}r(hx-1,up?13:7,2,2,f[0])}},   // Hufeisen, eins verkehrt
 zimmerei:function(Z,f){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0,z=function(){return Z.zz(300+n++)};
  for(x=0,i=0;x<160;i++){var bw=13+Math.floor(z()*8),c=i%2?f[0]:f[1];r(x,0,bw,104,c);r(x,0,1,104,'#2a180a');if(z()<.6)r(x+3+z()*6,10+z()*80,3,2,'#2a180a');x+=bw}
  r(0,16,160,5,f[2]);r(0,16,160,1,f[3]);r(0,21,160,1,'#2a180a');   // Werkzeugbrett
  for(i=0;i<4;i++)r(16+i*38,19,2,4,f[4]);
  for(y=24;y<57;y++){var sw=Math.round(18-(y-24)*.25);r(8,y,sw,1,y<26?'#d2cbbe':f[5]);r(8+sw,y,1,1,f[4]);if(y%2)r(8,y,1,1,'#3e3934')}r(8,56,14,1,f[4]);r(10,14,12,10,f[3]);r(13,17,6,4,f[0]);   // Säge
  Z.kasten(54,23,3,30,Z.toene(f[2]));Z.kasten(48,22,15,6,Z.toene(f[4]));   // Hammer
  r(92,23,3,32,f[5]);r(92,52,20,3,f[5]);for(y=26;y<52;y+=4)r(94,y,1,1,'#24201d');   // Winkel
  r(130,19,2,4,f[4]);for(y=24;y<58;y+=2){var w=18-(y-24)*.25;r(126,y,1,2,f[3]);r(126+w,y,1,2,f[3])}r(126,24,18,1,f[3]);r(126,57,10,1,f[3]);   // leerer Haken, heller Umriss der verliehenen Säge
  for(i=0;i<24;i++)r(z()*160,96+z()*8,3,1,i%2?f[3]:f[2])},   // Späne am Boden
 toepferei:function(Z,f){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0,z=function(){return Z.zz(400+n++)},Tk=Z.toene(f[4]),Tb=Z.toene(f[5]),Tc=Z.toene(f[2]);
  r(0,0,160,104,f[1]);for(i=0;i<40;i++)r(z()*160,z()*104,2+z()*5,1,i%2?f[2]:f[0]);
  for(var b=0;b<2;b++){var by=b?82:42;r(0,by,160,5,f[3]);r(0,by,160,1,'#8c602e');r(0,by+5,160,1,'#2a180a');
   for(i=0;i<4;i++){var cx=14+i*40+b*14,hh=14+Math.round(z()*8),bw=5+Math.round(z()*3),Tj=[Tk,Tb,Tc][(i+b)%3];
    if(b===0&&i===2){r(cx-6,by-4,6,4,Tj.m);r(cx-6,by-4,6,1,Tj.l);r(cx+2,by-2,3,2,Tj.d);r(cx+6,by-1,2,1,Tj.m);continue}   // zerbrochener Krug
    krug(r,cx,by,hh,bw,Tj)}}},
 weberei:function(Z,f){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0,z=function(){return Z.zz(500+n++)},Hz=Z.toene(f[5]);
  r(0,0,160,104,f[1]);for(i=0;i<50;i++)r(z()*160,z()*104,3+z()*6,1,f[0]);
  Z.kasten(96,4,4,96,Hz);Z.kasten(150,4,4,96,Hz);Z.kasten(96,6,58,4,Hz);Z.kasten(96,88,58,4,Hz);   // Webstuhl
  for(x=101;x<150;x+=3)r(x,10,1,78,f[2]);   // Kettfäden
  for(y=62;y<88;y++){var c=y%8<3?f[3]:y%8<5?f[4]:f[2];r(101,y,49,1,c);if(y%2&&y%8<5)for(x=101+(y%4);x<150;x+=6)r(x,y,2,1,f[2])}   // halbes Streifentuch
  r(101,61,49,1,'#24201d');
  for(i=0;i<5;i++){var sx2=12+i*15,sc=[f[3],f[4],f[2],f[3],f[4]][i];r(sx2+2,24,1,4,'#24201d');Z.kasten(sx2,28,6,9,Z.toene(sc));r(sx2+1,30,4,1,f[2])}   // Garnrollen
  for(i=0;i<22;i++){var kx=30+Math.cos(i*.9)*(4+i*.3),ky=60+Math.sin(i*1.3)*(3+i*.2);r(kx,ky,1,1,f[3])}Z.linie(34,62,58,90,f[3],1)},   // Knoten, der Faden zum Boden

 // Schmuck (Ebene vorn)
 zunftmarke:function(Z,f){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,B=T(Z,f[0]),D=T(Z,f[1]),L=T(Z,f[2]),x;
  for(x=-20;x<=20;x++){var y=80+Math.round((1-(x*x)/400)*10);r(sx+x,y,1,1,L.m);if(x%3===0)r(sx+x,y+1,1,1,L.o)}
  Z.kasten(sx-5,90,10,10,B);r(sx-2,92,1,6,D.o);r(sx-4,92,6,2,D.d);r(sx-4,92,6,1,D.o);r(sx+2,96,2,2,B.h)},   // Hammer eingeschlagen

 // Spuren (kommen dazu)
 saegespaene:function(Z,f){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,i;
  for(i=0;i<12;i++){var a=Z.zz(i+600),px=sx-56+Math.round(a*112),py=82+Math.round(Z.zz(i+620)*18);if(Math.abs(px-sx)<kragen(py,0)+2)px+=px<sx?-22:22;
   r(px,py,3,1,f[0]);r(px+3,py+1,1,2,f[0]);r(px,py+2,3,1,f[1]);r(px-1,py+1,1,1,f[2])}},   // eingerollte Späne
 versengt:function(Z,f){if(Z.ebene!=='kopf')return;var R=kopfR(Z),x,y;
  for(y=13;y<21;y++)for(x=-18+(y%2);x<12;x+=2)if(Z.zz(x*7+y)<.45)R(x,y,1,1,f[1]);   // Ruß auf der Stirn
  for(x=6;x<20;x+=2)R(x,22+(x%4?0:1),2,1,f[0]);   // angesengte Braue
  for(y=38;y<44;y++)for(x=-25+(y%2);x<-13;x+=2)R(x,y,1,1,f[2])},   // Wischer auf der Wange

 // Zunftfarben: ändern nur das Tuch (A.tuch), nichts zu zeichnen
 'farbe-schmiede':function(){},'farbe-zimmerer':function(){},'farbe-weber':function(){},'farbe-faerber':function(){}
};

// ── anmelden ──
var D=lade(),L=[];
(D&&D.varianten||[]).forEach(function(d){var kurz=String(d.id).split(':')[1],fn=ZEICHNER[kurz];if(!fn)return;var f=d.farben||[];
 var v={};for(var k in d)v[k]=d[k];v.zeichne=function(Z){try{fn(Z,f)}catch(e){Z.fehler=(Z.fehler||0)+1}};L.push(v)});
var P=root.PORTRAIT;
L.forEach(function(v){if(P&&typeof P.variante==='function')P.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});
var E={paket:'handwerker',varianten:L,ZEICHNER:ZEICHNER};
root.PV_HANDWERKER=E;
if(typeof module!=='undefined'&&module.exports)module.exports=E;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
