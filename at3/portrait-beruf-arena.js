// WAS DIE DATEI TUT: Berufspaket PB2d der Profilbilder (BEWEGUNG_FAHRPLAN.md): Militär, Wache, Arena, Heiler und Apotheker, 30 Berufe vom Gladiator bis zum Leichenschlepper.
// Zeichnet die Bauteile mit wer = 'PB2d' aus daten/portraits.json (2 Helme, 30 Dinge in der Hand) über PORTRAIT.teil und je Beruf ein eigenes kleines Merkmal über PORTRAIT.beruf
// (Augenklappe des Ausbilders, Löcher im Kettenhemd, Fingerverband des Tierpflegers …). Trachten, übrige Kopfbedeckungen und Spuren zeichnet PB1 (portraitbild.js).
// Ebenen wie in portraitbild.js beschrieben: 'rumpf' (Bild 160 × 104, Brust ab y 80, Mitte Z.x0), 'kopf' (Kopfmaße face-shots.js head: Scheitel −5, Haaransatz 8, Augen 27,
// Mund 51, Kinn ~66, Ohren ±32; Bildpunkt über Z.ky) und 'vorn' (über allem; Z.hand = linke obere Ecke der Faust, 19 × 14). Stäbe laufen hinter der Faust durch (Faust neu darüber), Hängendes (Eimer, Handtuch, Seil, Schild, Leine) liegt über dem Ärmel.
// Der Mund bleibt frei (die Ebene ist vorgezeichnet, der Mund spricht). Fest je Person (nur Z.zz), nichts gespeichert, keine Wirkung auf Werte. Lage der Faust je Ding in HANDLAGE.
// Kosten: alles nur beim einmaligen Vorzeichnen der Ebene (je Person und Kopfstellung), danach nichts mehr. Notausschalter: ?pb1=0 schaltet die Profilbilder samt Paket ab.
(function(root){
'use strict';
var P=root.PORTRAIT;
if(!P&&typeof require==='function'){try{P=require(require('path').join(__dirname,'portraitbild.js'))}catch(e){}}
if(!P)return;

// ── Werkzeug ──
function T(Z,c){return Z.toene(c)}
function farbe(Z,art,id,i,f){var L=Z.f(art,id)||[];return/^#[0-9a-f]{6}$/i.test(L[i]||'')?L[i]:f}
// Stab mit Umriss und Licht links
function stab(Z,x0,y0,x1,y1,c,w){var S=T(Z,c);w=w||2;Z.linie(x0-1,y0-1,x1-1,y1-1,S.o,w+2);Z.linie(x0,y0,x1,y1,S.m,w);Z.linie(x0,y0,x1,y1,S.l,1)}
function griff(Z,x,y){Z.faust(x,y)}   // Faust neu über den Stab: er läuft hinter den Fingern durch
function kreis(Z,cx,cy,ra,rb,c,n){for(var a=0;a<n;a++){var an=a/n*6.283;Z.r(cx+Math.round(Math.cos(an)*ra),cy+Math.round(Math.sin(an)*rb),1,1,c)}}
function oval(Z,cx,cy,rx,ry,S,o){Z.form(cy-ry,cy+ry,function(y){var u=(y-cy)/(ry+.5),w=rx*Math.sqrt(Math.max(0,1-u*u));return w<.5?null:[cx-w,cx+w]},S,o||{glanz:1})}
function K(Z){return function(x,y,w,h,c){Z.r(Z.x0+x,Z.ky(y),w,h,c)}}      // Kopfmaße, folgt dem Kopf
function G(Z){return function(x,y,w,h,c){Z.r(Z.fx+x,Z.ky(y),w,h,c)}}      // Kopfmaße, folgt dem Gesicht
function schulter(y){return Math.min(84,31+(y-80)*4.4)}

// ── Kopfbedeckungen (wer = PB2d) ──
P.teil('kopf','helm',function(Z){var R=K(Z),A=T(Z,farbe(Z,'kopf','helm',1,'#7f7870')),B=T(Z,farbe(Z,'kopf','helm',2,'#a69f95')),x,y;
 for(x=-26;x<26;x++){R(x,12,1,1,Z.schatten);if(x%2)R(x,13,1,1,Z.schatten)}
 Z.form(Z.ky(-15),Z.ky(10),function(yy){var y=yy-Z.ky(0),u=(10-y)/26,w=31*Math.sqrt(Math.max(0,1-u*u));return[Z.x0-w,Z.x0+w]},A,{glanz:1});
 for(var s=-1;s<=1;s+=2)Z.form(Z.ky(9),Z.ky(36),function(yy){var y=yy-Z.ky(0),w=7-Math.max(0,y-28)*.6;return s<0?[Z.x0-33,Z.x0-33+w]:[Z.x0+33-w,Z.x0+33]},s<0?B:A,{unten:1});   // Wangenklappen
 Z.form(Z.ky(8),Z.ky(11),function(){return[Z.x0-33,Z.x0+33]},A,{unten:1});for(x=-30;x<31;x+=8){R(x,9,2,2,A.o);R(x,9,1,1,B.h)}   // Stirnband mit Nieten
 R(-1,-14,2,22,A.d);R(0,-14,1,22,B.l);   // Grat
 for(x=-6;x<=6;x++){var d=Math.round(3-Math.abs(x)*.45);R(x+5,-3+d,1,1,A.o);R(x+5,-2+d,1,1,x<0?A.d:B.l)}R(3,0,4,1,A.d);   // Delle über der Stirn: gespart am Schmied, bezahlt am Schädel
 for(y=-8;y<6;y+=3)R(-22+(y%2),y,1,1,B.h)});
P.teil('kopf','topfhelm',function(Z){var R=K(Z),A=T(Z,farbe(Z,'kopf','topfhelm',0,'#3e3934')),B=T(Z,farbe(Z,'kopf','topfhelm',1,'#5c5650')),x,i;
 for(x=-30;x<30;x++){R(x,23,1,1,Z.schatten);if(x%2)R(x,24,1,1,Z.schatten)}
 Z.form(Z.ky(-14),Z.ky(21),function(yy){var y=yy-Z.ky(0);return[Z.x0-31-(y>14?1:0),Z.x0+31+(y>14?1:0)]},A,{lo:.2,hi:.7});   // gerader Topf, rutscht bis auf die Augen
 Z.form(Z.ky(-16),Z.ky(-13),function(){return[Z.x0-32,Z.x0+32]},B,{unten:1});Z.form(Z.ky(19),Z.ky(22),function(){return[Z.x0-33,Z.x0+33]},B,{unten:1});
 Z.form(Z.ky(-4),Z.ky(2),function(yy){var y=yy-Z.ky(0);return[Z.x0+31,Z.x0+41-Math.abs(y+1)]},B,{unten:1});R(34,-2,4,2,A.o);   // Henkel
 for(i=0;i<7;i++){var bx=-28+Math.round(Z.zz(i+40)*54),bl=1+Math.round(Z.zz(i+50)*4);R(bx-1,22,4,bl+1,'#8a8370');R(bx,22,2,bl,'#d8c499');R(bx,22,1,1,'#f6ecd0')}   // Breirest von gestern
 for(i=0;i<3;i++)R(-20+i*9,-9+i,5,1,B.h)});

// ── Dinge in der Hand (x, y = linke obere Ecke der Faust) ──
var HL=P.HANDLAGE;
HL.vertrag=[14,80];HL.laterne=[30,72];HL.speer=[50,80];HL.kurzschwert=[10,84];HL.moerser=[14,84];HL.wunderflasche=[28,74];HL.sandeimer=[32,66];HL.programm=[18,80];
HL.kissen=[22,84];HL.wetttafel=[36,82];HL.oelflasche=[30,76];HL.maske=[36,76];HL.fackel=[34,76];HL.preisschild=[30,68];HL.handtuch=[30,70];HL.absperrseil=[30,76];HL.hundeleine=[26,72];
var H={};
H.holzschwert=function(Z,x,y){var W=T(Z,farbe(Z,'hand','holzschwert',1,'#b18346')),D=T(Z,farbe(Z,'hand','holzschwert',0,'#8c602e')),i;
 Z.form(y-48,y+2,function(yy){var u=yy-(y-48);return u<4?[x+9-u,x+10+u]:[x+6,x+14]},W,{lo:.3,hi:.7});for(i=0;i<5;i++){var ky=y-42+i*8+Math.round(Z.zz(i+60)*3);Z.r(x+13,ky,2,2,W.o);Z.r(x+13,ky+2,1,1,W.d)}   // Kerben: jede ein Sieg des anderen
 for(i=0;i<4;i++)Z.r(x+9,y-38+i*9,1,4,W.d);Z.kasten(x-3,y-3,26,3,D);griff(Z,x,y)};
H.vertrag=function(Z,x,y){var Pa=T(Z,farbe(Z,'hand','vertrag',0,'#f6ecd0')),Rt=T(Z,farbe(Z,'hand','vertrag',1,'#8c1a10')),i;
 Z.form(y-8,y+19,function(yy){var s=Math.round(Math.sin((yy-y)*.4)*.6);return[x-26+s,x+4+s]},Pa,{lo:.15,hi:.8});Z.r(x-27,y-9,32,2,Pa.d);Z.r(x-27,y+19,32,2,Pa.d);   // eingerollte Ränder
 for(i=0;i<5;i++)Z.linie(x-23,y-4+i*3,x-10+((i*7)%9),y-4+i*3,Pa.o,1);Z.linie(x-23,y+12,x-16,y+12,Pa.o,1);
 oval(Z,x-8,y+13,4,3,Rt,{lo:.3,hi:.7});for(i=0;i<3;i++)kreis(Z,x-8,y+13,1+i,1+i*.7,Rt.o,8+i*4);   // roter Daumenabdruck, Tinte war gerade aus
 Z.linie(x-23,y+15,x-20,y+18,Pa.o,1);Z.linie(x-20,y+15,x-23,y+18,Pa.o,1);griff(Z,x,y)};
H.laterne=function(Z,x,y){var E=T(Z,farbe(Z,'hand','laterne',0,'#3e3934')),L=T(Z,farbe(Z,'hand','laterne',1,'#e8cc70')),cx=x+10,i;
 Z.linie(cx-3,y+1,cx-3,y-4,E.o,1);Z.linie(cx+3,y+1,cx+3,y-4,E.o,1);Z.r(cx-3,y-5,7,1,E.m);
 Z.kasten(cx-8,y-27,17,4,E);Z.form(y-23,y-8,function(){return[cx-7,cx+7]},L,{lo:.2,hi:.8});Z.kasten(cx-9,y-8,19,3,E);
 for(i=-6;i<=6;i+=6)Z.r(cx+i,y-23,1,15,E.o);Z.r(cx-1,y-18,3,6,'#fffaf0');Z.r(cx,y-20,1,2,L.h);Z.r(cx-2,y-31,5,4,E.o);Z.r(cx-1,y-30,3,2,E.m);
 for(i=0;i<9;i++){var gx=cx-12-Math.round(Z.zz(i+70)*10),gy=y-30+Math.round(Z.zz(i+80)*24);if((gx+gy)%2)Z.r(gx,gy,1,1,L.l)}griff(Z,x,y)};   // Schein fällt auf ihn, nicht auf den Dieb
H.speer=function(Z,x,y){var S=T(Z,farbe(Z,'hand','speer',0,'#69421c')),M=T(Z,farbe(Z,'hand','speer',1,'#7f7870'));
 Z.r(x+7,0,5,104,S.o);Z.r(x+8,0,2,104,S.l);Z.r(x+10,0,1,104,S.d);
 Z.form(0,20,function(yy){var w=yy<12?1+yy*.38:Math.max(1,5.5-(yy-12)*.6);return[x+9.5-w,x+9.5+w]},M,{glanz:1});Z.kasten(x+7,21,6,4,S);Z.r(x+8,9,1,7,M.h);griff(Z,x,y)};
H.kurzschwert=function(Z,x,y){var M=T(Z,farbe(Z,'hand','kurzschwert',0,'#7f7870')),S=T(Z,farbe(Z,'hand','kurzschwert',1,'#69421c'));
 Z.form(y+1,y+9,function(yy){var u=Math.abs(yy-y-5);return[x-38+u*1.6,x+2]},M,{glanz:1});Z.linie(x-34,y+5,x-2,y+5,M.h,1);
 Z.kasten(x-2,y-4,3,18,S);Z.r(x-1,y-3,1,16,'#c3a347');griff(Z,x,y)};
H.knochensaege=function(Z,x,y){var E=T(Z,farbe(Z,'hand','knochensaege',0,'#7f7870')),B=farbe(Z,'hand','knochensaege',1,'#5d0b07'),i;
 Z.linie(x+5,y,x+5,y-34,E.o,3);Z.linie(x+6,y,x+6,y-34,E.l,1);for(i=0;i<16;i++){Z.r(x+3,y-33+i*2,2,1,E.o);if(i%3===0)Z.r(x+3,y-33+i*2,2,2,B)}   // Zähne, frisch benutzt
 stab(Z,x+6,y-35,x+20,y-35,'#69421c',2);stab(Z,x+20,y-35,x+20,y-6,'#69421c',2);stab(Z,x+20,y-6,x+12,y-1,'#69421c',2);Z.r(x+5,y-36,3,3,E.o);
 for(i=0;i<5;i++)Z.r(x+4+Math.round(Z.zz(i+90)*2),y-22+i*4,1,2+(i%2),B);griff(Z,x,y)};
H.moerser=function(Z,x,y){var S=T(Z,farbe(Z,'hand','moerser',0,'#7f7870')),Gr=T(Z,farbe(Z,'hand','moerser',1,'#536f26')),i;
 stab(Z,x+16,y-12,x+27,y-26,'#a69f95',3);
 Z.form(y-12,y+3,function(yy){var u=(yy-y+12)/15,w=13-u*u*6;return[x+9-w,x+9+w]},S,{lo:.25,hi:.7});Z.form(y-12,y-10,function(){return[x-3,x+21]},Gr,{glanz:1});
 for(i=0;i<5;i++)Z.r(x-1+i*5,y-11+(i%2),2,1,Gr.h);for(i=0;i<4;i++)Z.r(x+3+Math.round(Math.sin(i*1.7)*2)+i*2,y-16-i*4,1+(i%2),1,i%2?'#d2cbbe':'#a69f95')};   // Dampf, riecht nach Erfolg und Kröte
H.wunderflasche=function(Z,x,y){var Gl=T(Z,farbe(Z,'hand','wunderflasche',0,'#6f8c39')),Pa=T(Z,farbe(Z,'hand','wunderflasche',1,'#f6ecd0')),cx=x+9;
 Z.form(y-34,y-26,function(){return[cx-2,cx+3]},Gl);Z.kasten(cx-3,y-38,7,4,T(Z,'#8c602e'));
 oval(Z,cx,y-12,10,14,Gl,{lo:.2,hi:.7});Z.r(cx-7,y-20,2,8,Gl.h);
 Z.kasten(cx-8,y-12,16,7,Pa);Z.r(cx-6,y-10,4,1,'#b8351f');Z.r(cx-1,y-10,6,1,'#3c6b85');Z.r(cx-6,y-8,10,1,Pa.o);
 oval(Z,cx+2,y-19,3,3,T(Z,'#f6ecd0'),{glanz:1});Z.r(cx+2,y-19,2,2,'#2b4a2a');Z.r(cx+2,y-19,1,1,'#0e0c0b');Z.r(cx-1,y-19,1,1,'#b8351f');   // es schaut zurück
 griff(Z,x,y)};
H.uebungsstock=function(Z,x,y){var S=farbe(Z,'hand','uebungsstock',0,'#69421c');stab(Z,x-22,y+18,x+34,y-36,S,3);
 Z.r(x+19,y-23,3,3,'#3e3934');Z.r(x+20,y-24,2,3,'#f6ecd0');Z.r(x+20,y-24,1,1,'#ffffff');   // ein Zahn steckt im Holz, Besitzer unbekannt, Lücke bekannt
 griff(Z,x,y)};
H.startfahne=function(Z,x,y){var Tu=T(Z,farbe(Z,'hand','startfahne',0,'#f6ecd0')),Rt=T(Z,farbe(Z,'hand','startfahne',1,'#b8351f'));stab(Z,x+9,y+2,x+9,y-38,'#69421c',2);
 Z.form(y-38,y-15,function(yy){var u=yy-(y-38),w=21-u*.25+Math.sin(u*.5)*1.5;return[x+11,x+11+w]},Tu,{lo:.2,hi:.7});
 for(var yy=y-38;yy<=y-15;yy++){var u=yy-(y-38),w=21-u*.25+Math.sin(u*.5)*1.5;Z.r(x+10+w,yy,1,1,Rt.m);if(u<2||u>21)Z.r(x+11,yy,w,1,Rt.m)}Z.r(x+8,y-41,3,3,'#c3a347');griff(Z,x,y)};
H.sandeimer=function(Z,x,y){var Ho=T(Z,farbe(Z,'hand','sandeimer',0,'#69421c')),Sa=T(Z,farbe(Z,'hand','sandeimer',1,'#d8c499')),cx=x+9,i;
 for(i=0;i<=20;i++){var an=i/20*3.1416;Z.r(cx-Math.round(Math.cos(an)*11),y+12-Math.round(Math.sin(an)*9),1,1,'#3e3934')}
 Z.form(y+12,y+31,function(yy){var w=11-(yy-y-12)*.12;return[cx-w,cx+w]},Ho,{lo:.25,hi:.7});for(i=-8;i<=8;i+=4)Z.r(cx+i,y+13,1,18,Ho.d);Z.r(cx-11,y+16,23,2,'#3e3934');Z.r(cx-10,y+26,21,2,'#3e3934');
 Z.form(y+11,y+13,function(){return[cx-10,cx+10]},Sa,{glanz:1});for(i=0;i<3;i++){Z.r(cx+8+i*3,y+30+i*2,1,2,i===1?'#8c1a10':Sa.d)}};   // daneben tropft es, nicht nur Sand
H.sitzkeil=function(Z,x,y){var Ho=T(Z,farbe(Z,'hand','sitzkeil',0,'#8c602e'));
 Z.form(y-20,y+2,function(yy){var u=(yy-y+20)/22;return[x+2,x+3+u*16]},Ho,{lo:.25,hi:.7});Z.linie(x+7,y-6,x+7,y-1,Ho.o,1);Z.linie(x+9,y-6,x+11,y-1,Ho.o,1);Z.linie(x+13,y-6,x+11,y-1,Ho.o,1);   // IV: hält Reihe vier
 griff(Z,x,y)};
H.absperrseil=function(Z,x,y){var Se=T(Z,farbe(Z,'hand','absperrseil',0,'#5d0b07')),Me=T(Z,farbe(Z,'hand','absperrseil',1,'#b49c6c')),i;
 for(i=0;i<3;i++){Z.linie(x+2+i,y+16+i*3,x+21+i,y+12+i*3,Se.o,3);Z.linie(x+3+i,y+16+i*3,x+21+i,y+12+i*3,i%2?Se.m:Se.l,1)}   // einmal um den Arm, dreimal, sicher ist sicher
 for(i=0;i<14;i++){var sx=x-2-i*2,sy=y+6+Math.round(i*i*.08);Z.r(sx,sy,2,3,Se.o);Z.r(sx,sy,2,1,Se.l)}Z.kasten(x-31,y+20,5,5,Me);};
H.strohbesen=function(Z,x,y){var St=T(Z,farbe(Z,'hand','strohbesen',0,'#9a7a28')),S=farbe(Z,'hand','strohbesen',1,'#69421c'),i;stab(Z,x+9,y+4,x+22,y-46,S,2);
 for(i=0;i<16;i++){var bx=x+14+i,lg=20+Math.round(Z.zz(i+100)*8);Z.linie(x+22,y-46,bx-6+i*.3,y-46-lg,i%3?St.m:St.d,1)}Z.r(x+18,y-50,9,3,'#3e3934');
 for(i=0;i<4;i++){var wx=x+30+i*5+Math.round(Z.zz(i+110)*4),wy=y-62-i*6;Z.r(wx,wy,2,1,'#2a0604');Z.r(wx-1,wy+1,1,1,'#2a0604');Z.r(wx+2,wy+1,1,1,'#2a0604')}   // die Wanzen gehen, die Flöhe bleiben
 griff(Z,x,y)};
H.fleischkeule=function(Z,x,y){var Fl=T(Z,farbe(Z,'hand','fleischkeule',0,'#8c1a10')),Kn=T(Z,farbe(Z,'hand','fleischkeule',1,'#d2cbbe')),i;
 Z.form(y-6,y+3,function(){return[x+6,x+13]},Kn);oval(Z,x+9,y-17,12,12,Fl,{lo:.2,hi:.7});Z.r(x+1,y-24,5,2,Fl.h);Z.r(x+3,y-21,2,1,'#e8d8c0');
 for(i=0;i<5;i++){var an=-.9+i*.45,bx=x+9+Math.round(Math.cos(an)*12),by=y-17+Math.round(Math.sin(an)*12);Z.r(bx-1,by,3,2,'#2a0604')}   // Abdruck großer Zähne, nicht seiner
 griff(Z,x,y)};
H.hundeleine=function(Z,x,y){var Le=T(Z,'#8c602e'),Ri=T(Z,farbe(Z,'hand','hundeleine',1,'#7f7870')),i,px=x+2,py=y+7;
 for(i=0;i<34;i++){var nx=x+1-i*1.3,ny=y+7+Math.sin(i*.16)*9+i*.2;Z.r(nx-1,ny-1,4,4,Le.o);Z.r(nx,ny,2,2,Le.m);Z.r(nx,ny,2,1,Le.h);px=nx;py=ny}
 var Ha=T(Z,farbe(Z,'hand','hundeleine',0,'#482a10'));Z.form(py-4,py+10,function(yy){var u=(yy-py-3)/7.5,w=8*Math.sqrt(Math.max(0,1-u*u)),iw=w-3;return w<1?null:[px-14-w,px-14+w,iw>1&&yy>py-2&&yy<py+8?[px-14-iw,px-14+iw]:null]},Ha,{lo:.3,hi:.7});
 for(i=0;i<5;i++){var an=-2.6+i*.55;Z.r(px-14+Math.round(Math.cos(an)*9),py+3+Math.round(Math.sin(an)*8),2,2,Ri.h)}Z.r(px-7,py+1,3,4,Ri.m);Z.r(px-21,py+2,2,4,Ha.o);   // das Halsband ist offen, der Hund nicht mehr da
 for(i=0;i<3;i++)Z.r(px+1+i,py+3+i,1,2,Le.d)};
H.fangnetz=function(Z,x,y){var Ne=T(Z,farbe(Z,'hand','fangnetz',0,'#b49c6c')),Sc=farbe(Z,'hand','fangnetz',1,'#d8c499'),cx=x+22,cy=y-58,X,Y;stab(Z,x+9,y+4,x+20,y-46,'#69421c',2);
 for(Y=-5;Y<=22;Y++)for(X=-14;X<=14;X++){var w=14-Math.max(0,Y-4)*.55;if(Math.abs(X)>w)continue;if((X-4)*(X-4)+(Y-10)*(Y-10)<30)continue;   // Loch in Bärengröße
  if((X+Y)%4===0||(X-Y)%4===0)Z.r(cx+X,cy+Y,1,1,(X+Y)%8?Ne.m:Sc)}
 kreis(Z,cx,cy-5,14,3,Ne.o,40);kreis(Z,cx,cy-6,14,3,'#8c602e',40);griff(Z,x,y)};
H['schluessel-schwert']=function(Z,x,y){var M=T(Z,farbe(Z,'hand','schluessel-schwert',0,'#a69f95')),Me=T(Z,farbe(Z,'hand','schluessel-schwert',1,'#c3a347')),i;
 Z.form(y-54,y-2,function(yy){var u=yy-(y-54);return u<5?[x+9.5-u*.8,x+9.5+u*.8]:[x+6,x+13]},M,{glanz:1});Z.r(x+9,y-48,1,44,M.h);Z.kasten(x-4,y-5,27,4,T(Z,'#5c5650'));
 Z.linie(x+20,y+2,x+24,y+10,'#3e3934',1);Z.kasten(x+20,y+10,10,8,Me);for(i=0;i<3;i++){Z.linie(x+21,y+11+i*2,x+28,y+11+i*2,Me.o,1);Z.linie(x+21,y+12+i*2,x+28,y+10+i*2,'#8c1a10',1)}   // drei Namen, alle durch
 griff(Z,x,y)};
H.programm=function(Z,x,y){var Pa=T(Z,farbe(Z,'hand','programm',0,'#f6ecd0')),Rt=farbe(Z,'hand','programm',1,'#8c1a10'),i;
 Z.form(y-10,y+18,function(){return[x-22,x+4]},Pa,{lo:.15,hi:.8});Z.linie(x-19,y-7,x-5,y-7,Pa.o,1);Z.linie(x-19,y-6,x-5,y-6,Pa.o,1);
 for(i=0;i<5;i++){Z.linie(x-19,y-1+i*4,x-11+((i*5)%6),y-1+i*4,Pa.d,1);Z.r(x-5,y-1+i*4,2,1,Pa.o)}Z.linie(x-21,y+6,x-6,y+2,Rt,1);Z.linie(x-21,y+7,x-6,y+3,Rt,1);   // der Verlierer steht schon fest
 griff(Z,x,y)};
H.kissen=function(Z,x,y){var Ki=T(Z,farbe(Z,'hand','kissen',0,'#8c1a10')),Go=T(Z,farbe(Z,'hand','kissen',1,'#c3a347')),i;
 Z.form(y-3,y+9,function(yy){var u=Math.abs(yy-y-3)/6;return[x-24+u*2,x+6-u*2]},Ki,{lo:.2,hi:.7});Z.linie(x-21,y+3,x+3,y+3,Ki.d,1);
 for(i=0;i<2;i++){var tx=i?x+5:x-25;Z.r(tx,y-4,2,2,Go.m);Z.r(tx,y-2,1,4,Go.d);Z.r(tx,y+9,2,2,Go.m);Z.r(tx,y+11,1,4,Go.d)}griff(Z,x,y)};   // flachgesessen von Senatoren, also besonders flach
H.wetttafel=function(Z,x,y){var Ra=T(Z,farbe(Z,'hand','wetttafel',0,'#482a10')),Kr=farbe(Z,'hand','wetttafel',1,'#d2cbbe'),i;
 Z.kasten(x-3,y-30,26,26,Ra);Z.r(x-1,y-28,22,22,'#24201d');for(i=0;i<4;i++){var ly=y-25+i*5;for(var j=0;j<4+(i%3);j++)Z.r(x+1+j*3,ly,1,3,Kr);if(i%2)Z.linie(x,ly+2,x+14,ly,Kr,1)}
 Z.r(x+16,y-24,2,2,Kr);Z.r(x+16,y-15,3,1,Kr);griff(Z,x,y)};
H.oelflasche=function(Z,x,y){var Gl=T(Z,farbe(Z,'hand','oelflasche',0,'#9c6a20')),Go=T(Z,farbe(Z,'hand','oelflasche',1,'#c3a347')),cx=x+9;
 Z.form(y-30,y-20,function(){return[cx-2,cx+2]},Gl);Z.kasten(cx-3,y-33,6,3,Go);oval(Z,cx,y-9,9,11,Gl,{glanz:1});Z.r(cx-6,y-15,2,7,Gl.h);
 Z.r(cx+7,y-6,1,3,Go.m);Z.r(cx+7,y-2,1,1,Go.l);griff(Z,x,y);for(var i=0;i<4;i++)Z.r(x+2+i*4,y+2,2,1,'#fff4dc')};   // die Hände glänzen, die Kunden auch
H.handtuch=function(Z,x,y){var Tu=T(Z,farbe(Z,'hand','handtuch',0,'#f6ecd0')),i;
 Z.form(y+9,103,function(yy){var u=yy-y-9;return[x-1+u*.25,x+21+u*.25]},Tu,{lo:.2,hi:.7});for(i=0;i<3;i++)Z.r(x+4+i*6,y+12,1,103-y-12,Tu.d);
 Z.r(x-1,y+9,23,2,Tu.o);Z.r(x,y+9,21,1,'#a69f95');for(i=0;i<22;i+=2)Z.r(x+i+5,101,1,2,'#8a8370');};   // grauer Rand, nie gewaschen, nur gewechselt
H.maske=function(Z,x,y){var Ma=T(Z,farbe(Z,'hand','maske',0,'#f6ecd0')),Rt=T(Z,farbe(Z,'hand','maske',1,'#8c1a10')),cx=x+9,cy=y-18,i;stab(Z,cx,y+2,cx,y-6,'#69421c',2);
 oval(Z,cx,cy,11,13,Ma,{lo:.2,hi:.7});for(i=-1;i<=1;i+=2){Z.r(cx+i*5-2,cy-5,5,3,'#140c08');Z.linie(cx+i*5-3,cy-8,cx+i*5+2,cy-9,Ma.o,1)}
 for(i=-6;i<=6;i++){var my=cy+3+Math.round(Math.sqrt(36-i*i)*.6);Z.r(cx+i,my,1,1,Rt.o);if(Math.abs(i)<5)Z.r(cx+i,cy+4,1,my-cy-4,Rt.m)}Z.r(cx-9,cy+1,3,2,Rt.l);Z.r(cx+7,cy+1,3,2,Rt.l);   // sie lacht, er nicht
 griff(Z,x,y)};
H.rechen=function(Z,x,y){var Ho=farbe(Z,'hand','rechen',0,'#8c602e'),Hk=T(Z,farbe(Z,'hand','rechen',1,'#b49c6c')),i,hy=y-72;stab(Z,x+9,y+4,x+18,hy+2,Ho,2);
 Z.kasten(x+2,hy-2,32,3,T(Z,Ho));for(i=0;i<8;i++){Z.r(x+3+i*4,hy+1,2,7,Hk.o);Z.r(x+3+i*4,hy+1,1,6,Hk.l)}
 var oh=T(Z,Z.haut);Z.r(x+20,hy+5,5,7,oh.o);Z.r(x+21,hy+6,3,5,oh.m);Z.r(x+22,hy+7,1,3,Z.schatten);Z.r(x+21,hy+6,1,1,oh.h);   // ein Ohr, hört nichts mehr, hängt trotzdem gern dabei
 griff(Z,x,y)};
H.takelseil=function(Z,x,y){var Se=T(Z,farbe(Z,'hand','takelseil',0,'#d8c499')),Dk=farbe(Z,'hand','takelseil',1,'#69421c'),i;
 Z.r(x+7,0,5,y+4,Se.o);for(i=0;i<y+4;i++)Z.r(x+8,i,3,1,i%4<2?Se.m:Se.l);for(i=0;i<y;i+=4)Z.r(x+10,i+2,1,2,Dk);
 for(i=0;i<8;i++){var ly=y+12+i,lx=x+3-Math.round(Math.sin(i*.4)*3);Z.r(lx,ly,3,1,Se.o)}griff(Z,x,y)};
H.fackel=function(Z,x,y){var Ho=farbe(Z,'hand','fackel',0,'#482a10'),Fl=farbe(Z,'hand','fackel',1,'#e05a34'),cx=x+9,i;stab(Z,cx,y+4,cx,y-22,Ho,3);
 Z.kasten(cx-4,y-30,9,8,T(Z,'#3e3934'));for(i=0;i<3;i++)Z.r(cx-4,y-28+i*3,9,1,'#5c5650');
 var F=[[0,-46,1],[-2,-42,2],[1,-41,2],[-4,-37,3],[2,-38,3],[-5,-34,10],[-3,-38,6],[-2,-35,5]];F.forEach(function(p,j){Z.r(cx+p[0],y+p[1],p[2]+1,j<3?4:3,j<5?Fl:'#e8723a')});
 Z.r(cx-2,y-36,4,4,'#e8cc70');Z.r(cx-1,y-34,2,2,'#fffaf0');griff(Z,x,y)};   // eine Leuchte, rein beruflich
H.leichenhaken=function(Z,x,y){var St=farbe(Z,'hand','leichenhaken',0,'#5c5650'),Hk=T(Z,farbe(Z,'hand','leichenhaken',1,'#2a0604')),i,tx=x+22,ty=y-68;stab(Z,x+9,y+4,tx,ty,St,2);
 for(i=0;i<=14;i++){var an=-1.6+i/14*3.4,hx=tx-6+Math.round(Math.cos(an)*6),hy=ty-2+Math.round(Math.sin(an)*7);Z.r(hx-1,hy-1,3,3,Hk.o);Z.r(hx,hy,2,1,i<4?'#5c5650':Hk.m)}
 Z.r(tx-12,ty+1,2,3,'#5d0b07');griff(Z,x,y)};
H.kerkerschluessel=function(Z,x,y){var E=T(Z,farbe(Z,'hand','kerkerschluessel',0,'#5c5650')),Ro=farbe(Z,'hand','kerkerschluessel',1,'#6d440e'),i;
 Z.r(x+7,y-38,5,40,E.o);Z.r(x+8,y-38,2,40,E.l);Z.r(x+10,y-38,1,40,E.d);
 Z.kasten(x+11,y-38,7,4,E);Z.kasten(x+11,y-31,5,3,E);Z.r(x+13,y-37,2,2,Ro);Z.r(x+12,y-30,1,1,Ro);
 for(i=0;i<4;i++)Z.r(x+8+(i%2),y-26+i*6,1,2,Ro);kreis(Z,x+9,y+11,6,4,E.o,28);kreis(Z,x+9,y+10,6,4,E.m,24);griff(Z,x,y);kreis(Z,x+20,y+6,4,4,E.m,16)};   // passt in jedes Schloss, das er selbst gebaut hat
H.preisschild=function(Z,x,y){var Ho=T(Z,farbe(Z,'hand','preisschild',0,'#8c602e')),Ki=farbe(Z,'hand','preisschild',1,'#d2cbbe'),i;
 Z.linie(x+5,y+4,x+2,y+13,'#3e3934',1);Z.linie(x+13,y+4,x+16,y+13,'#3e3934',1);Z.kasten(x-6,y+13,27,13,Ho);
 function X(px,py,c){Z.linie(px,py,px+3,py+5,c,1);Z.linie(px+3,py,px,py+5,c,1)}function I(px,py,c){Z.r(px,py,1,6,c)}
 X(x-3,y+15,Ki);X(x+2,y+15,Ki);Z.linie(x-4,y+18,x+7,y+17,'#8c1a10',1);X(x+9,y+19,Ki);I(x+14,y+19,Ki);I(x+16,y+19,Ki);   // XX durch, XII daneben: heute im Angebot
 };
Object.keys(H).forEach(function(id){P.teil('hand',id,function(Z){if(Z.hand)H[id](Z,Z.hand.x,Z.hand.y)})});

// ── Merkmale je Beruf (eins je Beruf, zu seinem Witz) ──
function brustgurt(Z,c){var Gu=T(Z,c);Z.form(80,103,function(y){var x0=Z.x0+38-(y-80)*3.1;return[x0-4,x0+4]},Gu,{lo:.25,hi:.7})}
function beutel(Z,bx,by,c){var Le=T(Z,c);Z.form(by,by+11,function(y){var w=4+Math.min(2,(y-by)*.6);return[bx-w,bx+w]},Le,{glanz:1});Z.linie(bx-5,by+2,bx+5,by+2,Le.o,1)}
var B={
 gladiator:{rumpf:function(Z){brustgurt(Z,'#69421c');for(var y=84;y<104;y+=5)Z.r(Z.x0+36-(y-80)*3.1,y,2,1,'#c3a347')},   // Schultergurt; die Nummer auf der Brust wechselt öfter
  vorn:function(Z){if(!Z.hand)return;var Bi=T(Z,'#d8c499'),x=Z.hand.x,y=Z.hand.y;for(var i=0;i<4&&y+16+i*3<104;i++){Z.r(x+2+i,y+15+i*3,17,2,Bi.o);Z.r(x+3+i,y+15+i*3,15,1,i%2?Bi.m:Bi.l)}}},   // Armbinden statt Rüstung
 lanista:{rumpf:function(Z){beutel(Z,Z.x0-34,90,'#c3a347');beutel(Z,Z.x0-22,93,'#c3a347');Z.r(Z.x0-35,89,1,2,'#3e3934')},   // zwei Beutel: Einnahmen und noch mehr Einnahmen
  kopf:function(Z){var R=K(Z);for(var i=0;i<5;i++)R(-14+i*7,-3+(i%2),4,1,'#fffaf0')}},
 watchman:{kopf:function(Z){var R=G(Z),s,x;for(s=-1;s<=1;s+=2)for(x=-5;x<=5;x++)R(s*15+x,32+Math.round(Math.abs(x)*.2),1,1,Z.schatten)},   // Ringe unter den Augen: Nachtschicht seit Gründung der Stadt
  rumpf:function(Z){var Me=T(Z,'#c3a347');Z.linie(Z.x0-12,82,Z.x0-22,96,'#482a10',1);Z.kasten(Z.x0-26,96,7,3,Me)}},
 soldier:{rumpf:function(Z){for(var i=0;i<3;i++){var hx=Z.x0-30+i*17+Math.round(Z.zz(i+200)*6),hy=88+Math.round(Z.zz(i+210)*10);Z.r(hx-1,hy-1,5,4,'#2a0604');Z.r(hx,hy,3,2,'#140c08');Z.r(hx+1,hy+2,2,1,'#5d0b07')}}},   // ein Loch je Vorbesitzer
 escort:{rumpf:function(Z){var Ki=T(Z,'#69421c');Z.kasten(Z.x0-40,92,14,10,Ki);Z.r(Z.x0-40,95,14,1,'#5c5650');Z.kasten(Z.x0-35,96,4,3,T(Z,'#c3a347'));Z.r(Z.x0-34,97,1,1,'#140c08')}},   // Steuerkiste mit Schloss, der Schlüssel liegt beim Herrn
 recruit:{rumpf:function(Z){var Fl=T(Z,'#b8351f'),cx=Z.x0-24,cy=90;for(var y=0;y<8;y++){var w=y<2?[2,1,2][0]+y*2:8-y;Z.r(cx-w,cy+y,w*2,1,y<2?Fl.l:Fl.m)}for(var i=-6;i<=6;i+=3)Z.r(cx+i,cy-1,1,1,'#f6ecd0')}},   // Herzflicken von Mutter, der Feind lacht zuerst
 medicus:{rumpf:function(Z){var Lu=T(Z,'#d2cbbe');Z.form(78,96,function(y){var x0=Z.x0-50+(y-78)*.4;return[x0,x0+11]},Lu,{lo:.2,hi:.7});for(var i=0;i<4;i++)Z.r(Z.x0-47+i*3,84+i*3,2,2,'#5d0b07');Z.linie(Z.x0+2,90,Z.x0+4,101,'#3e3934',1);Z.r(Z.x0+1,89,3,1,'#a69f95')}},   // Lappen über der Schulter, Nadel und Faden griffbereit
 apothecary:{rumpf:function(Z){var c=['#6f8c39','#3c6b85','#8c1a10'];Z.r(Z.x0-46,97,40,3,'#482a10');for(var i=0;i<3;i++){var vx=Z.x0-42+i*12,Gl=T(Z,c[i]);Z.kasten(vx,90,5,7,Gl);Z.r(vx+1,88,3,2,'#8c602e');Z.r(vx+1,91,1,3,Gl.h)}}},   // drei Fläschchen: Heilung, Schlaf, Erbschaft
 quack:{rumpf:function(Z){var Go=T(Z,'#c3a347');Z.linie(Z.x0-14,82,Z.x0-24,92,'#b8351f',2);Z.linie(Z.x0-34,82,Z.x0-24,92,'#3c6b85',2);oval(Z,Z.x0-24,96,4,4,Go);Z.r(Z.x0-25,95,2,2,Go.h)}},   // Medaille, selbst verliehen
 trainer:{kopf:function(Z){var R=G(Z),Kl=T(Z,'#2a2420'),x;Z.linie(Z.fx-30,Z.ky(15),Z.fx+30,Z.ky(13),Kl.o,1);Z.linie(Z.fx-30,Z.ky(14),Z.fx+30,Z.ky(12),Kl.m,1);
  Z.form(Z.ky(22),Z.ky(33),function(yy){var u=Math.abs(yy-Z.ky(27.5))/6,w=7*Math.sqrt(Math.max(0,1-u*u));return[Z.fx+15-w,Z.fx+15+w]},Kl,{glanz:1})}},   // Augenklappe: sein bester Schüler
 'arena-master':{rumpf:function(Z){var Go=T(Z,'#c3a347'),Sa=T(Z,'#d8c499'),cx=Z.x0-30,cy=90;Z.kasten(cx-4,cy,9,2,Go);Z.kasten(cx-4,cy+11,9,2,Go);
  for(var y=0;y<9;y++){var w=Math.max(1,Math.round(Math.abs(y-4)*.9));Z.r(cx-w,cy+2+y,w*2+1,1,y<4?'#a69f95':Sa.m)}Z.r(cx,cy+6,1,2,Sa.l)}},   // Sanduhr bis zur zweiten Pause
 'pit-hand':{rumpf:function(Z){for(var i=0;i<30;i++)Z.r(Z.x0-50+Z.zz(i+220)*100,84+Z.zz(i+230)*19,1,1,i%3?'#d8c499':'#b49c6c')}},   // Sand bis in die Taschen
 'bench-warden':{rumpf:function(Z){var Sc=T(Z,'#482a10');for(var x=-16;x<=16;x++){var y=82+Math.round((1-x*x/256)*9);Z.r(Z.x0+x,y,1,1,Sc.o)}
  for(var i=-12;i<=12;i+=4){var y2=83+Math.round((1-i*i/256)*9);Z.r(Z.x0+i-1,y2,2,3,i%8?'#f6ecd0':'#c3a347')}}},   // Fundsachen an der Schnur: Zähne und Münzen, abwechselnd
 'queue-warden':{rumpf:function(Z){for(var i=0;i<4;i++){var Ma=T(Z,i%2?'#d2cbbe':'#8c602e');Z.kasten(Z.x0-40+i*5,86+i*3,4,4,Ma);Z.r(Z.x0-39+i*5,87+i*3,1,2,Ma.o)}Z.linie(Z.x0-41,85,Z.x0-22,97,'#3e3934',1)}},   // Marken mit Nummern, die Toten geben sie nicht zurück
 'barracks-orderly':{rumpf:function(Z){var De=T(Z,'#8a8370');Z.form(79,99,function(y){var w=y<84?(y-79)*2.4:12;return[Z.x0-58,Z.x0-58+w*2]},De,{lo:.25,hi:.7});
  for(var y=82;y<99;y+=4)Z.r(Z.x0-56,y,22,1,De.d);Z.r(Z.x0-50,90,5,3,'#5d0b07')}},   // Decke über der Schulter, der Fleck ist vom Vorbesitzer
 'beast-keeper':{vorn:function(Z){if(!Z.hand)return;var Bi=T(Z,'#d2cbbe'),x=Z.hand.x,y=Z.hand.y;Z.r(x+12,y,8,11,Bi.o);Z.r(x+13,y+1,6,9,Bi.m);for(var i=0;i<3;i++)Z.r(x+13,y+2+i*3,6,1,Bi.d);Z.r(x+15,y+5,2,2,'#8c1a10')}},   // Verband, wo Finger waren
 'kennel-keeper':{rumpf:function(Z){for(var i=0;i<8;i++){var bx=Z.x0-40+i*6;Z.r(bx,100+(i%2),3,4,'#24201d');if(i%2)Z.r(bx+1,99,1,1,'#24201d')}}},   // Saum mit Bissspuren
 'beast-catcher':{rumpf:function(Z){var Fl=T(Z,'#8c1a10');Z.linie(Z.x0-20,80,Z.x0-38,94,'#b49c6c',1);oval(Z,Z.x0-38,98,5,4,Fl,{lo:.2,hi:.7});Z.r(Z.x0-40,96,2,1,Fl.h)}},   // Köder am Band; der Lehrling heißt heute anders
 'armoury-master':{kopf:function(Z){var R=K(Z),Kr=T(Z,'#d2cbbe');R(26,22,8,3,Kr.o);R(27,22,6,2,Kr.m);R(27,22,6,1,Kr.h)},   // Kreidestummel hinter dem Ohr, für die zweite Ausgabe
  rumpf:function(Z){var Me=T(Z,'#c3a347');for(var i=0;i<5;i++){Z.r(Z.x0-38+i*4,88,1,6+(i%2)*2,'#3e3934');Z.kasten(Z.x0-39+i*4,94+(i%2)*2,3,3,Me)}}},
 usher:{rumpf:function(Z){var Me=T(Z,'#c3a347');oval(Z,Z.x0-30,89,4,4,Me);Z.r(Z.x0-31,88,2,2,Me.h);Z.r(Z.x0-30,91,1,1,Me.o)}},   // Messingmarke: darf Sie zu Ihrem Platz und vom Leben trennen
 bookmaker:{kopf:function(Z){var R=K(Z),Kr=T(Z,'#d2cbbe');R(27,21,7,3,Kr.o);R(28,21,5,2,Kr.m)},
  rumpf:function(Z){beutel(Z,Z.x0-36,91,'#482a10');beutel(Z,Z.x0-24,93,'#8c602e');Z.r(Z.x0-37,96,2,2,'#c3a347')}},   // zwei Beutel: deine Wette, sein Gewinn
 masseur:{kopf:function(Z){var R=K(Z);for(var i=0;i<6;i++)R(-18+i*7,-4+(i%2),4,1,'#fffaf0')},
  rumpf:function(Z){for(var i=0;i<8;i++)Z.r(Z.x0-30+Z.zz(i+240)*60,86+Z.zz(i+250)*16,2,1,'#fff4dc')}},   // Öl überall, nur nicht im Krug
 'bath-attendant':{kopf:function(Z){var R=G(Z);for(var i=0;i<5;i++){var tx=-18+Math.round(Z.zz(i+260)*36),ty=11+Math.round(Z.zz(i+270)*6);R(tx,ty,1,2,'#d2e6ee');R(tx,ty+2,1,1,'#ffffff')}},   // Dampf oder Angstschweiß
  rumpf:function(Z){for(var i=0;i<3;i++){var wx=Z.x0-36+i*24,wy=92+(i%2)*4;Z.form(wy,wy+5,function(y){var w=5-Math.abs(y-wy-2.5);return[wx-w,wx+w]},T(Z,'#3e3934'),{lo:.5,hi:.9})}}},
 actor:{kopf:function(Z){var R=G(Z);for(var s=-1;s<=1;s+=2)for(var i=0;i<8;i++)R(s*15+Math.round(Math.sin(i*.9)),31+i*2,1,2,'#24201d')},   // die Schminke läuft, das Stück auch noch
  rumpf:function(Z){var Ho=T(Z,'#8c602e');Z.form(84,102,function(y){return[Z.x0-36+(y-84)*.5,Z.x0-33+(y-84)*.5]},Ho);Z.kasten(Z.x0-38,88,8,2,T(Z,'#c3a347'))}},   // Holzdolch im Gürtel, für den Tod im dritten Akt
 'sand-raker':{rumpf:function(Z){for(var i=0;i<40;i++){var y=96+Math.round(Z.zz(i+280)*8);Z.r(Z.x0-56+Z.zz(i+290)*112,y,1,1,i%4?'#d8c499':'#8c1a10')}}},   // Rotes unter Gelbem, Gelbes überall
 'awning-sailor':{kopf:function(Z){var R=G(Z);R(-4,38,8,6,'#c8604c');R(-3,39,3,1,'#e8907a');R(-21,36,8,4,'#c8604c');R(13,36,8,4,'#c8604c')}},   // Sonnenbrand: das Dach ist für die Zuschauer
 'torch-bearer':{kopf:function(Z){var R=G(Z);for(var s=-1;s<=1;s+=2)for(var x=0;x<10;x++){if((x*7)%3===0)continue;R(s*15-5+x,20+((x*3)%2),1,1,'#2a2420')}R(-3,8,6,2,'#2a2420')}},   // Augenbrauen nur noch angedeutet
 'corpse-hauler':{kopf:function(Z){var R=K(Z),Tu=T(Z,'#5c5650');Z.form(Z.ky(66),Z.ky(74),function(yy){var y=yy-Z.ky(0),w=20-Math.abs(y-70)*1.2;return[Z.x0-w,Z.x0+w]},Tu,{lo:.2,hi:.7});for(var i=-14;i<=14;i+=7)R(i,68,1,5,Tu.d)}},   // Tuch für die Nase, hängt meist unten: man gewöhnt sich
 jailer:{rumpf:function(Z){var E=T(Z,'#5c5650');for(var i=0;i<9;i++){var cx=Z.x0-44+i*3,cy=94+Math.round(Math.sin(i*.6)*3);Z.r(cx,cy,3,2,E.o);Z.r(cx,cy,2,1,i%2?E.l:E.m)}kreis(Z,Z.x0-18,98,4,3,E.o,20);kreis(Z,Z.x0-18,97,4,3,E.l,16)}},   // Fesseln am Gürtel, falls einer zu früh geht
 'slave-trader':{kopf:function(Z){var R=K(Z),Go=T(Z,'#c3a347');for(var a=0;a<14;a++){var an=a/14*6.283;R(-33+Math.round(Math.cos(an)*3),50+Math.round(Math.sin(an)*3),1,1,a<5?Go.h:a<9?Go.m:Go.d)}},
  rumpf:function(Z){var Pe=T(Z,'#2a2420');for(var i=0;i<3;i++)kreis(Z,Z.x0-36,92,9-i*2,5-i,i%2?Pe.m:Pe.o,30);Z.linie(Z.x0-28,92,Z.x0-14,103,Pe.m,1)}}   // Peitsche zusammengerollt: zum Vorführen, sagt er
};
Object.keys(B).forEach(function(id){P.beruf(id,function(Z){var f=B[id][Z.ebene];if(f)f(Z)})});

root.AT3PB2D={hand:H,beruf:B,ids:Object.keys(B),teile:['kopf:helm','kopf:topfhelm'].concat(Object.keys(H).map(function(k){return'hand:'+k}))};
if(typeof module!=='undefined'&&module.exports)module.exports=root.AT3PB2D;
})(typeof self!=='undefined'?self:this);
