// WAS DIE DATEI TUT: PB2b1 Berufsmerkmale Handwerk fürs Profilbild: zeichnet die 45 Dinge in der Hand der 46 Handwerksberufe (Schulmeister bis Fahnenmacher) und das Maßband um den Hals.
// Anmeldung bei portraitbild.js (PB1): PORTRAIT.teil('hand', id, zeichne) und PORTRAIT.teil('tracht', 'messband', zeichne); Lage der Faust je Ding über PORTRAIT.HANDLAGE[id] = [dx, y].
// Dazu ein Merkmal am Kopf über PORTRAIT.beruf: der Maler hat einen zweiten Pinsel quer im Mund, Zimmermann, Baumeister und Sargtischler einen Stift hinterm Ohr.
// Geladen von portraitbild.js im Kampfkern (Katalog daten/portraits.json, pakete[].datei); fehlt die Datei, bleibt der Beruf ohne Ding. Welche Berufe: Feld paket = 'PB2b1' im Katalog.
// Zeichnen: Pixelbild 160 × 104, Mitte Z.x0, Schultern ab Zeile 80, Mund um Zeile 66, Augen um Zeile 46. Z.hand = {x, y} = linke obere Ecke der Faust (19 × 14, gemalt von PB1).
// Dinge, die durch die Faust gehen, werden erst gemalt, dann kommt die Faust (Z.faust) noch einmal darüber, damit die Finger vorn liegen.
// Kein Spielzufall (nur Z.zz aus der Kennung), kein Zustand außerhalb: gleiche Person = gleiches Bild. Kosten nur beim ersten Bild einer Person (Ebenen vorgezeichnet, PB1).
// Farben nur aus dem Katalog bzw. AT3-64. Keine gemalten Menschen oder Tiere (Regel 22): der Pelz ist flach, nur zwei Schlitze verraten die Herkunft, der Schädel im Spiegel ist Deko.
(function(root){
'use strict';

// ── kleine Helfer ──
function F(Z,id){var f=Z.f('hand',id)||[];return f}
function T(Z,c,alt){return Z.toene(c||alt||'#69421c')}
// Stab mit Umriss, Licht oben links (w = Breite in Bildpunkten)
function stab(Z,x0,y0,x1,y1,Tn,w){w=w||2;Z.linie(x0-1,y0-1,x1-1,y1-1,Tn.o,w+2);Z.linie(x0,y0,x1,y1,Tn.m,w);Z.linie(x0,y0,x1,y1,Tn.l,1);if(w>2)Z.linie(x0+w-1,y0,x1+w-1,y1,Tn.d,1)}
// Faust noch einmal über das Ding (Finger vorn)
function faust(Z){if(Z.hand)Z.faust(Z.hand.x,Z.hand.y)}
// Ring/Ellipse aus Bildpunkten (Dicke d), Teil eines Kreises von a0 bis a1 (Bogenmaß)
function bogen(Z,cx,cy,rx,ry,d,c,a0,a1,n){n=n||Math.round((rx+ry)*2);for(var i=0;i<=n;i++){var a=a0+(a1-a0)*i/n;Z.r(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,d,d,typeof c==='function'?c(a):c)}}
function ellipse(Z,cx,cy,rx,ry,Tn,o){Z.form(Math.round(cy-ry),Math.round(cy+ry),function(y){var u=(y-cy)/ry;if(u*u>1)return null;var w=rx*Math.sqrt(1-u*u);return[cx-w,cx+w]},Tn,o||{glanz:1,unten:1})}
var GLUT={o:'#5d0b07',d:'#b8351f',m:'#e05a34',l:'#e8cc70',h:'#f6ecd0'};

// ── die 45 Dinge (je: Z, x, y = Faust oben links, f = Farben aus dem Katalog) ──
var D={
 // Schulmeister: biegsame Rute, die Spitze abgewetzt (vom vielen Lehren)
 rute:function(Z,x,y,f){var H=T(Z,f[0]),i,px,py,ox=x+9,oy=y+12;for(i=0;i<=40;i++){var u=i/40;px=ox-u*30+Math.sin(u*3)*4;py=oy-u*70+u*u*14;Z.r(px-1,py,3,2,H.o);Z.r(px,py,1,1,u<.85?H.m:H.l);if(u>.85)Z.r(px+1,py,1,1,H.h)}faust(Z)},
 // Säger: grobe Säge, ein Zahn rot
 saege:function(Z,x,y,f){var B=T(Z,f[0]),H=T(Z,f[1]),i;Z.form(y-46,y+1,function(yy){var u=(y+1-yy)/47;return[x+3+u*2,x+15-u*3]},B,{glanz:1});
  for(i=0;i<14;i++){var ty=y-44+i*3,tx=x+15-((y+1-ty)/47)*3;Z.r(tx,ty,2,2,i===6?'#8c1a10':B.o);Z.r(tx,ty,1,1,i===6?'#b8351f':B.d)}Z.kasten(x+6,y-16,3,3,B);
  Z.kasten(x+1,y-2,17,14,H);Z.r(x+6,y+2,8,5,H.o);faust(Z)},
 // Zimmermann: Hobel auf der Faust, ein Span ringelt sich
 hobel:function(Z,x,y,f){var H=T(Z,f[0]),E=T(Z,f[1]),i;Z.form(y-12,y,function(yy){return[x-6+(yy<y-9?2:0),x+24]},H,{glanz:1,unten:1});Z.kasten(x+8,y-17,4,6,E);Z.kasten(x-3,y-15,5,4,H);
  for(i=0;i<20;i++){var a=i*.55;Z.r(x-6-i*.5+Math.cos(a)*(5-i*.18),y-20+Math.sin(a)*(5-i*.18)-i*.4,2,1,i%3?'#d8c499':'#b18346')}},
 // Böttcher: Fassreifen vor der Brust, mit Nieten
 fassreifen:function(Z,x,y,f){var E=T(Z,f[0]),cx=x-10,cy=y+4;bogen(Z,cx,cy,24,15,3,E.o,0,6.283,120);bogen(Z,cx,cy,23,14,2,function(a){return Math.sin(a)<-.3?E.l:Math.cos(a)>.5?E.d:E.m},0,6.283,110);
  for(var i=0;i<6;i++){var a=i*1.047+.3;Z.r(cx+Math.cos(a)*23,cy+Math.sin(a)*14,2,2,E.h)}faust(Z)},
 // Wagner: Speichenrad, oberer Rand im Bild, eine Speiche fehlt
 speichenrad:function(Z,x,y,f){var H=T(Z,f[0]),N=T(Z,f[1]),cx=x+12,cy=y+44,i;for(i=0;i<8;i++){if(i===2)continue;var a=-Math.PI/2+(i-3.5)*.24;stab(Z,cx+Math.cos(a)*30,cy+Math.sin(a)*30,cx+Math.cos(a)*36,cy+Math.sin(a)*36,N,2)}
  bogen(Z,cx,cy,40,40,4,H.o,3.75,5.68,120);bogen(Z,cx,cy,39,39,3,function(a){return a<4.3?H.l:a>5.2?H.d:H.m},3.75,5.68,110);for(i=0;i<7;i++){var b=3.85+i*.29;Z.r(cx+Math.cos(b)*38,cy+Math.sin(b)*38,2,2,'#5c5650')}faust(Z)},
 // Steinmetz: Richtscheit mit Lot, das Lot hängt schief (wie die Rechnung)
 fluchtstab:function(Z,x,y,f){var H=T(Z,f[0]),E=T(Z,f[1]);Z.kasten(x+6,y-64,6,80,H);for(var i=0;i<9;i++)Z.r(x+6,y-58+i*8,3,1,H.o);Z.r(x+11,y-62,3,2,E.o);
  Z.linie(x+13,y-60,x+24,y-24,'#d8c499',1);Z.form(y-25,y-17,function(yy){var w=Math.max(1,3.5-Math.abs(yy-y+21)*.6);return[x+24-w,x+25+w]},E,{glanz:1,unten:1});faust(Z)},
 // Bildhauer: abgebrochene Marmornase zwischen Daumen und Finger, schuldbewusst
 marmornase:function(Z,x,y,f){var M=T(Z,f[0]);Z.form(y-12,y+1,function(yy){var u=(yy-y+12)/13;return[x+4+(1-u)*4,x+10+u*3]},M,{glanz:1,unten:1});Z.r(x+5,y-2,2,2,M.o);Z.r(x+10,y-2,2,2,M.o);Z.r(x+11,y-12,2,6,M.d);Z.r(x+3,y-1,1,2,M.h)},
 // Kalkbrenner: Schaufel mit weißem Haufen
 kalkschaufel:function(Z,x,y,f){var H=T(Z,f[0]),K=T(Z,f[1]);stab(Z,x+10,y+14,x+2,y-38,H,3);Z.form(y-56,y-38,function(yy){var u=(yy-y+56)/18;return[x-9+u*3,x+11-u*2]},T(Z,'#7f7870'),{unten:1});
  Z.form(y-63,y-52,function(yy){var u=(yy-y+63)/11;var w=1+u*9;return[x+1-w,x+1+w]},K,{glanz:1});for(var i=0;i<4;i++)Z.r(x-6+i*4,y-50+(i%2)*3,1,1,K.h);faust(Z)},
 // Mörtelmischer: Rührholz, Mörtel tropft
 ruehrholz:function(Z,x,y,f){var H=T(Z,f[0]),M=T(Z,f[1]);stab(Z,x+9,y+14,x+4,y-40,H,3);Z.form(y-50,y-36,function(yy){var w=5-Math.abs(yy-y+43)*.25;return[x+5-w,x+7+w]},M,{glanz:1,unten:1});
  for(var i=0;i<3;i++){var dx=x+1+i*4,dy=y-34+i*5;Z.r(dx,dy,2,3,M.d);Z.r(dx,dy+4+i,2,2,M.m)}faust(Z)},
 // Ziegelbrenner: Ziegelform mit Ziegel, ein Pfotenabdruck darin (die Katze hat mitgeholfen)
 ziegelform:function(Z,x,y,f){var H=T(Z,f[0]),Zi=T(Z,f[1]);Z.kasten(x-8,y-16,30,16,H);Z.kasten(x-5,y-13,24,10,Zi);Z.r(x+2,y-9,4,3,Zi.o);[[x+1,y-12],[x+4,y-13],[x+7,y-12]].forEach(function(p){Z.r(p[0],p[1],1,1,Zi.o)});Z.r(x+12,y-7,5,1,Zi.d);for(var i=0;i<5;i++){Z.r(x-7+i*6,y-15,3,1,H.d);Z.r(x-6+i*6,y-2,2,1,H.l);Z.r(x-3+(i*5)%22,y-11+(i*3)%7,1,1,Zi.l)}},
 // Köhler: Schürhaken mit glühender Spitze
 schuerhaken:function(Z,x,y,f){var E=T(Z,f[0]);stab(Z,x+9,y+14,x-14,y-52,E,2);Z.linie(x-14,y-52,x-22,y-50,E.o,3);Z.linie(x-22,y-50,x-22,y-44,E.o,3);Z.linie(x-15,y-51,x-21,y-49,GLUT.m,1);Z.linie(x-21,y-49,x-21,y-45,GLUT.l,1);Z.r(x-21,y-44,1,1,GLUT.h);faust(Z)},
 // Gerber: Schabmesser, breiter Bogen mit zwei Griffen, Haare dran
 schabmesser:function(Z,x,y,f){var E=T(Z,f[0]),H=T(Z,f[1]),i;for(i=0;i<=40;i++){var px=x-30+i,py=y-6-Math.sin(i/40*Math.PI)*7;Z.r(px,py-1,1,4,E.o);Z.r(px,py,1,1,E.l);Z.r(px,py+1,1,1,E.m)}
  Z.kasten(x-36,y-10,6,5,H);Z.kasten(x+10,y-10,6,5,H);for(i=0;i<6;i++)Z.linie(x-24+i*5,y-10-Math.sin((i*5+6)/40*Math.PI)*7,x-25+i*5+(i%2),y-14-Math.sin((i*5+6)/40*Math.PI)*7,'#3e3934',1)},
 // Talgsieder: Kelle, ein Faden aus Fett
 talgkelle:function(Z,x,y,f){var E=T(Z,f[0]),Fe=T(Z,f[1]);stab(Z,x+9,y+14,x-8,y-36,E,2);ellipse(Z,x-12,y-40,9,6,E);ellipse(Z,x-12,y-42,7,3,Fe,{glanz:1});
  Z.linie(x-18,y-36,x-20,y-24,Fe.m,1);Z.r(x-21,y-23,2,2,Fe.l);faust(Z)},
 // Spinner: Spindel mit Wollknäuel oben
 spindel:function(Z,x,y,f){var H=T(Z,f[0]),W=T(Z,f[1]);Z.linie(x+9,y-30,x+9,y+16,H.o,3);Z.linie(x+10,y-30,x+10,y+16,H.l,1);ellipse(Z,x+10,y-2,7,2,H,{unten:1});
  ellipse(Z,x+10,y-36,8,8,W);for(var i=0;i<5;i++)bogen(Z,x+10,y-36,7-i,3+i*.4,1,W.d,3.6+i*.2,5.8,12);Z.linie(x+17,y-34,x+28,y-12,W.l,1);faust(Z)},
 // Weber: Webschiffchen, der rote Faden führt aus dem Bild
 webschiffchen:function(Z,x,y,f){var H=T(Z,f[0]),R=T(Z,f[1]);Z.form(y-9,y-1,function(yy){var w=Math.max(1,4-Math.abs(yy-y+5));return[x-10+(4-w)*3,x+26-(4-w)*3]},H,{glanz:1,unten:1});Z.kasten(x+4,y-6,8,2,R);
  Z.linie(x+26,y-5,x+48,y-10,R.m,1);Z.linie(x+48,y-10,159,y-8,R.m,1)},
 // Färber: Färbestock mit tropfendem Tuch
 faerbestock:function(Z,x,y,f){var H=T(Z,f[0]),B=T(Z,f[1]);stab(Z,x+9,y+14,x-4,y-44,H,2);Z.form(y-46,y-22,function(yy){var u=(yy-y+46)/24;return[x-14+Math.sin(u*5)*2,x+4+u*4]},B,{lo:.3,hi:.6});
  for(var i=0;i<4;i++){Z.r(x-12+i*5,y-21+i%2*2,1,2+i,B.d);Z.r(x-12+i*5,y-16+i*2,1,1,B.m)}faust(Z)},
 // Purpurfärber: Purpurtuch über den Arm gelegt (riecht nach Schnecke)
 purpurtuch:function(Z,x,y,f){var P=T(Z,f[0]),Q=T(Z,f[1]),i;Z.form(y+9,103,function(yy){var u=(yy-y-9)/(103-y-9);return[x-12-u*6+Math.sin(u*9)*2,x+25+u*3]},P,{lo:.25,hi:.6});
  for(i=0;i<6;i++)Z.linie(x-8+i*6,y+12,x-12+i*7,103,i%2?Q.m:P.d,1);Z.r(x-13,y+9,39,2,Q.l);for(i=0;i<5;i++)Z.r(x-10+i*8,y+10,3,1,Q.h)},
 // Schneider: große Bügelschere, offen
 schere:function(Z,x,y,f){var E=T(Z,f[0]),L=T(Z,f[1]);stab(Z,x+8,y+2,x-16,y-40,E,2);stab(Z,x+11,y+2,x+16,y-42,L,2);Z.r(x+9,y-2,3,3,E.o);Z.r(x+10,y-1,1,1,E.h);bogen(Z,x+9,y+8,8,5,2,E.d,0,6.283,40);faust(Z)},
 // Togaweber: Ballen Togastoff unter dem Arm, rollt ab
 togaballen:function(Z,x,y,f){var W=T(Z,f[0]),C=T(Z,f[1]),i;Z.form(y-14,y+6,function(yy){return[x-22,x+26]},W,{glanz:1,unten:1});ellipse(Z,x-22,y-4,4,10,C);for(i=1;i<4;i++)bogen(Z,x-22,y-4,i,i*2.4,1,W.d,0,6.283,16);
  Z.form(y+6,103,function(yy){var u=(yy-y-6)/40;return[x-18-u*3,x-6-u*2]},C,{lo:.3,hi:.7});faust(Z)},
 // Seidenschneider: Ballen Seide, glänzt, mit spitzen Fingern gehalten
 seidenballen:function(Z,x,y,f){var S=T(Z,f[0]),R=T(Z,f[1]);Z.form(y-12,y-1,function(yy){return[x-8,x+22]},S,{glanz:1,unten:1});ellipse(Z,x-8,y-6,3,6,R);for(var i=0;i<5;i++)Z.r(x-2+i*5,y-10+(i%2),3,1,S.h);Z.r(x+18,y-3,2,4,Z.haut)},
 // Schuster: Sandale, Sohle mit Loch zum Betrachter
 sandale:function(Z,x,y,f){var L=T(Z,f[0]),M=T(Z,f[1]);Z.form(y-34,y+2,function(yy){var u=(yy-y+34)/36;var w=4+Math.sin(u*Math.PI)*3+(u<.3?1:0);return[x+9-w,x+10+w]},L,{glanz:1,unten:1});
  ellipse(Z,x+10,y-16,2,3,{o:'#0e0c0b',d:'#0e0c0b',m:'#2a180a',l:'#2a180a',h:'#3e3934'},{});for(var i=0;i<5;i++)Z.r(x+5+i*2,y-30,1,1,M.l);Z.linie(x+4,y-26,x+15,y-6,M.d,1)},
 // Kürschner: Pelz über der Hand, flach gegerbt, nur zwei Löcher verraten, wo vorher jemand hinausgeschaut hat
 pelz:function(Z,x,y,f){var P=T(Z,f[0]),G=T(Z,f[1]),i;Z.form(y-12,y+4,function(yy){var u=(yy-y+12)/16;return[x+1-u*2,x+18+u*2]},P,{glanz:1});
  for(i=0;i<5;i++)Z.r(x+2+i*4,y-13-(i%2),2,2,P.o);Z.r(x+6,y-7,3,1,'#0e0c0b');Z.r(x+11,y-6,3,1,'#0e0c0b');faust(Z);
  Z.form(y+11,103,function(yy){var u=(yy-y-11)/(103-y-11);return[x-8-u*5+Math.sin(yy*.9),x+24+u*3+Math.cos(yy*.6)]},P,{lo:.25,hi:.6});
  for(i=0;i<18;i++)Z.r(x-8+(i*7)%32,y+13+(i*11)%(92-y),1,3,i%2?P.d:G.m);for(i=0;i<8;i++)Z.r(x-10+i*5,103-(i%3),2,2,P.o)},
 // Seiler: Schlinge, sauber geknüpft, Henkersgröße (Lieferung frei Galgen)
 schlinge:function(Z,x,y,f){var S=T(Z,f[0]),H=T(Z,f[1]),i;bogen(Z,x+9,y-24,11,14,3,S.o,0,6.283,100);bogen(Z,x+9,y-24,10,13,2,function(a){return Math.sin(a+.7)<0?S.l:S.m},0,6.283,90);
  for(i=0;i<6;i++){Z.kasten(x+6,y-10+i*3,7,2,i%2?S:T(Z,'#d8c499'))}Z.linie(x+9,y+8,x+11,y+16,S.o,2);faust(Z)},
 // Seifensieder: grober Seifenklotz, ein Haar klebt dran
 seifenstueck:function(Z,x,y,f){var W=T(Z,f[0]),G=T(Z,f[1]);Z.kasten(x-1,y-12,20,12,W);Z.r(x+1,y-11,4,2,W.h);Z.r(x+12,y-6,4,3,G.m);Z.linie(x+4,y-8,x+9,y-5,'#3e3934',1);Z.linie(x+9,y-5,x+11,y-9,'#3e3934',1);for(var i=0;i<6;i++){Z.r(x+(i*7)%17,y-10+(i*5)%8,2,1,i%2?W.d:G.l)}Z.r(x+17,y-11,1,10,W.d)},
 // Kerzenzieher: Kerzenbund am Docht gehalten, eine krumm
 kerzen:function(Z,x,y,f){var W=T(Z,f[0]),G=T(Z,f[1]);for(var i=0;i<4;i++){var kx=x+2+i*4,len=24+(i%2)*4;Z.r(kx+1,y+10,1,4,'#3e3934');
  if(i===2){for(var j=0;j<len;j++){var bx=kx+Math.round(Math.sin(j/len*2.4)*4);Z.r(bx-1,y+14+j,5,1,W.o);Z.r(bx,y+14+j,2,1,j%5?G.l:W.m);Z.r(bx+2,y+14+j,1,1,G.d)}}
  else{Z.r(kx-1,y+14,5,len,W.o);Z.r(kx,y+14,2,len-1,W.l);Z.r(kx+2,y+14,1,len-1,G.m)}}},
 // Töpfer: Tonkrug mit feinem Sprung
 tonkrug:function(Z,x,y,f){var K=T(Z,f[0]),D2=T(Z,f[1]);Z.form(y-26,y+1,function(yy){var u=(yy-y+26)/27;var w=u<.2?4:4+Math.sin((u-.2)/.8*Math.PI)*7;return[x+9-w,x+10+w]},K,{glanz:1,unten:1});
  Z.kasten(x+4,y-28,11,3,K);bogen(Z,x+20,y-16,4,7,2,K.o,-1.6,1.6,20);Z.linie(x+6,y-22,x+8,y-14,D2.o,1);Z.linie(x+8,y-14,x+6,y-8,D2.o,1);Z.r(x+5,y-20,2,4,K.h)},
 // Glasbläser: Pfeife am Mund, die Blase am Ende sieht aus wie ein Gesicht
 glaspfeife:function(Z,x,y,f){var E=T(Z,f[0]),G=T(Z,f[1]),sx=Z.x0,yy=y+5;stab(Z,sx+6,yy,sx+70,yy,E,2);ellipse(Z,sx+76,yy,7,8,G);Z.r(sx+73,yy-3,2,2,G.o);Z.r(sx+78,yy-3,2,2,G.o);Z.linie(sx+73,yy+3,sx+79,yy+3,G.o,1);
  Z.r(sx+71,yy-6,2,2,'#f6ecd0');Z.r(sx+80,yy+1,2,2,GLUT.m);faust(Z)},
 // Parfümeur: kleines Duftfläschchen, Finger abgespreizt
 flakon:function(Z,x,y,f){var G=T(Z,f[0]),L=T(Z,f[1]);Z.form(y-12,y+1,function(yy){var u=(yy-y+12)/13;var w=u<.3?1.5:2+Math.sin((u-.3)/.7*Math.PI)*3;return[x+8-w,x+9+w]},G,{glanz:1,unten:1});Z.kasten(x+7,y-15,3,3,T(Z,'#8c602e'));
  Z.r(x+6,y-6,1,3,L.h);Z.form(y+2,y+5,function(){return[x+18,x+26]},T(Z,Z.haut),{unten:1})},
 // Maler: Pinsel in der Hand (der zweite steckt quer im Mund, siehe unten)
 pinsel:function(Z,x,y,f){var H=T(Z,f[0]),R=T(Z,f[1]);stab(Z,x+9,y+14,x+6,y-28,H,2);Z.form(y-36,y-27,function(yy){var u=(yy-y+36)/9;return[x+5-u,x+9+u]},T(Z,'#3e3934'));Z.form(y-40,y-34,function(yy){var u=(y-34-yy)/6;return[x+6+u,x+9-u]},R,{});faust(Z)},
 // Schmelzer: Schmelzkelle mit leuchtendem Rand
 schmelzkelle:function(Z,x,y,f){var E=T(Z,f[0]);stab(Z,x+9,y+14,x-10,y-28,E,3);ellipse(Z,x-16,y-32,11,7,E);ellipse(Z,x-16,y-34,9,3,GLUT,{glanz:1});bogen(Z,x-16,y-34,10,4,1,GLUT.l,3.2,6.2,30);
  for(var i=0;i<3;i++)Z.r(x-20+i*4,y-40-i*3,1,1,i%2?GLUT.l:GLUT.m);faust(Z)},
 // Bronzegießer: Gussform, ein halbes hohles Feldherrengesicht
 gussform:function(Z,x,y,f){var L=T(Z,f[0]),B=T(Z,f[1]);Z.form(y-30,y+2,function(yy){var u=(yy-y+30)/32;var w=Math.sin(u*Math.PI)*12+2;return[x+9-w,x+10]},L,{unten:1});
  Z.form(y-26,y-2,function(yy){var u=(yy-y+26)/24;var w=Math.sin(u*Math.PI)*9+1;return[x+9-w,x+9]},T(Z,'#482a10'));Z.r(x+2,y-18,4,2,'#0e0c0b');Z.r(x+6,y-14,3,6,L.d);Z.r(x+3,y-6,5,1,L.d);Z.r(x+10,y-29,1,31,B.l)},
 // Silberschmied: Silberkelch, an der Kante schimmert Bronze durch
 silberkelch:function(Z,x,y,f){var S=T(Z,f[0]),L=T(Z,f[1]);Z.form(y-30,y-16,function(yy){var u=(yy-y+30)/14;var w=8-u*u*6;return[x+9-w,x+10+w]},S,{glanz:1,unten:1});Z.r(x+1,y-30,4,1,'#c8963e');
  Z.kasten(x+8,y-16,3,10,S);Z.form(y-6,y-1,function(yy){var w=2+(yy-y+6);return[x+9-w,x+10+w]},S,{unten:1});Z.r(x+3,y-27,2,6,L.h)},
 // Goldschmied: Ring in der Zange, vor ein zugekniffenes Auge gehalten
 'goldring-zange':function(Z,x,y,f){var G=T(Z,f[0]),E=T(Z,f[1]),ex=Z.x0+8,ey=40;stab(Z,x+6,y+3,ex+3,ey+6,E,2);stab(Z,x+10,y+3,ex+6,ey+6,E,2);
  bogen(Z,ex+3,ey+2,4,4,2,G.o,0,6.283,30);bogen(Z,ex+3,ey+2,3,3,1,function(a){return Math.sin(a)<0?G.h:G.m},0,6.283,24);faust(Z)},
 // Spiegelpolierer: Handspiegel zum Betrachter, darin ein Totenschädel
 handspiegel:function(Z,x,y,f){var B=T(Z,f[0]),S=T(Z,f[1]),cx=x+9,cy=y-22;stab(Z,x+8,y+14,x+8,y-8,B,3);ellipse(Z,cx,cy,13,15,B,{unten:1});ellipse(Z,cx,cy,10,12,S,{lo:.2,hi:.8});
  var W=T(Z,'#f6ecd0');Z.form(cy-8,cy+3,function(yy){var w=yy<cy-5?4:5;return[cx-w,cx+w+1]},W,{});Z.kasten(cx-3,cy+3,7,3,W);Z.r(cx-3,cy-3,3,3,'#0e0c0b');Z.r(cx+2,cy-3,3,3,'#0e0c0b');Z.r(cx,cy+1,1,2,'#3e3934');
  for(var i=0;i<4;i++)Z.r(cx-2+i*2,cy+4,1,2,'#3e3934');Z.r(cx-8,cy-9,2,4,S.h);faust(Z)},
 // Schmied: Hammer auf der Schulter
 hammer:function(Z,x,y,f){var E=T(Z,f[0]),H=T(Z,f[1]);stab(Z,x+9,y+8,x-6,y-28,H,3);Z.form(y-40,y-24,function(yy){return[x-14,x-1]},E,{glanz:1,unten:1});Z.r(x-14,y-40,13,2,E.l);Z.r(x-2,y-38,1,12,E.d);faust(Z)},
 // Waffenschmied: Schwertklinge ohne Griff, am Lappen gehalten
 schwertklinge:function(Z,x,y,f){var E=T(Z,f[0]),L=T(Z,f[1]);Z.form(y-60,y+4,function(yy){var u=(yy-y+60)/64;var w=u<.1?u*30:3+u*.6;return[x+9-w,x+10+w]},E,{glanz:1,lo:.3,hi:.62});Z.r(x+9,y-50,1,50,L.h);
  faust(Z);Z.form(y-1,y+12,function(yy){return[x-1+Math.sin(yy)*1,x+20]},T(Z,'#b49c6c'),{lo:.3,hi:.7,unten:1});Z.linie(x+2,y+2,x+18,y+6,'#8c602e',1)},
 // Rüstungsschmied: Brustplatte mit Loch, ein Finger steckt durch
 brustplatte:function(Z,x,y,f){var E=T(Z,f[0]),L=T(Z,f[1]),cx=x+2;Z.form(y-6,103,function(yy){var u=(yy-y+6)/30;return[cx-20+u*2,cx+20-u*2]},E,{glanz:1,lo:.3,hi:.65});Z.linie(cx,y-6,cx,103,E.d,1);
  for(var i=0;i<5;i++)Z.r(cx-17+(i%2)*34,y-3+i*5,2,2,L.h);ellipse(Z,cx+8,y+8,3,3,{o:'#0e0c0b',d:'#0e0c0b',m:'#0e0c0b',l:'#0e0c0b',h:'#0e0c0b'},{});Z.form(y+6,y+10,function(){return[cx+7,cx+11]},T(Z,Z.haut),{unten:1})},
 // Bogenbauer: Bogen, die Sehne nah am Ohr
 bogen:function(Z,x,y,f){var H=T(Z,f[0]),S=T(Z,f[1]),i,ox=Z.x0+30;for(i=0;i<=60;i++){var u=i/60,yy=6+u*98,xx=ox+6+Math.sin(u*Math.PI)*22;Z.r(xx-1,yy,4,2,H.o);Z.r(xx,yy,2,1,u<.5?H.l:H.m)}
  Z.linie(ox+6,6,ox+5,103,S.m,1);faust(Z)},
 // Peitschenmacher: Peitsche, aufgerollt, dreischwänzig
 peitsche:function(Z,x,y,f){var L=T(Z,f[0]),H=T(Z,f[1]),i;for(i=0;i<3;i++)bogen(Z,x+6,y-8,12-i*2,7-i,2,i%2?L.l:L.m,0,6.283,50);Z.kasten(x+6,y-2,6,14,H);
  for(i=0;i<3;i++)Z.linie(x+14+i*2,y+4,x+20+i*4,Math.min(103,y+30+i*4),i===1?L.l:L.o,1);faust(Z)},
 // Prothesenmacher: Holzbein, geschultert, trägt noch eine Sandale (der Vorbesitzer braucht sie nicht mehr)
 holzbein:function(Z,x,y,f){var H=T(Z,f[0]),L=T(Z,f[1]);Z.form(y-10,y+2,function(yy){return[x+2,x+17]},L,{glanz:1,unten:1});stab(Z,x+8,y-8,x+16,y-52,H,6);Z.r(x+10,y-26,8,2,H.o);
  Z.form(y-62,y-52,function(yy){return[x+9,x+29]},T(Z,'#69421c'),{glanz:1,unten:1});Z.linie(x+11,y-60,x+26,y-55,'#482a10',1);Z.linie(x+12,y-55,x+26,y-61,'#482a10',1);faust(Z)},
 // Verbandmacher: Verbandrolle, frisch gefaltet, alter Fleck
 verbandrolle:function(Z,x,y,f){var W=T(Z,f[0]),R=T(Z,f[1]);ellipse(Z,x+9,y-6,10,8,W);bogen(Z,x+9,y-6,5,4,1,W.d,0,6.283,20);Z.r(x+11,y-9,4,3,R.m);Z.r(x+12,y-8,2,1,R.o);
  Z.form(y-2,Math.min(103,y+26),function(yy){var u=(yy-y+2)/28;return[x+17+u*3,x+22+u*3]},W,{unten:1})},
 // Sargtischler: Sargdeckel hinter der Schulter, Strichmaß daran
 sargdeckel:function(Z,x,y,f){var H=T(Z,f[0]),L=T(Z,f[1]),cx=Z.x0+50;Z.form(0,103,function(yy){var w=yy<20?6+yy*.25:11-(yy-20)*.05;return[cx-w,cx+w]},H,{glanz:1,lo:.3,hi:.7});for(var i=0;i<10;i++)Z.r(cx-3,4+i*10,4,1,L.h);Z.linie(cx+2,30,cx+2,90,H.d,1);faust(Z)},
 // Grabsteinmetz: kleiner Grabstein, der Name ist noch frei
 grabstein:function(Z,x,y,f){var S=T(Z,f[0]),L=T(Z,f[1]);Z.form(y-28,y,function(yy){var u=yy-y+28;var w=u<7?Math.sqrt(49-(7-u)*(7-u))+3:10;return[x+9-w,x+10+w]},S,{glanz:1,unten:1});Z.r(x+3,y-20,13,1,S.d);Z.r(x+3,y-8,13,1,S.d);Z.r(x+3,y-20,1,12,S.d);Z.r(x+15,y-20,1,12,S.d);Z.r(x+8,y-26,3,1,L.h);Z.r(x+9,y-27,1,3,L.h)},
 // Baumeister: Bauplan, verkehrt herum gehalten (das Haus steht auf dem Dach)
 bauplan:function(Z,x,y,f){var P=T(Z,f[0]),B=f[1]||'#224a63';Z.kasten(x-20,y-24,38,26,P);for(var i=0;i<4;i++)Z.r(x-17,y-20+i*5,32,1,'#d8c499');Z.linie(x-10,y-18,x+6,y-18,B,1);Z.linie(x-10,y-18,x-10,y-8,B,1);Z.linie(x+6,y-18,x+6,y-8,B,1);
  Z.linie(x-12,y-8,x-2,y-1,B,1);Z.linie(x+8,y-8,x-2,y-1,B,1);Z.linie(x-12,y-8,x+8,y-8,B,1);Z.r(x-4,y-17,3,4,B);faust(Z)},
 // Fahnenmacher: Fahne, halb genäht, die Nadel steckt
 fahne:function(Z,x,y,f){var R=T(Z,f[0]),G=T(Z,f[1]),i;stab(Z,x+9,y+14,x+9,y-50,T(Z,'#8c602e'),2);Z.form(y-50,y-22,function(yy){var u=(yy-y+50)/28;return[x+11,x+40+Math.sin(u*6)*2-(u>.8?(u-.8)*20:0)]},R,{lo:.2,hi:.6});
  for(i=0;i<10;i++)Z.r(x+12+i*3,y-50,2,2,i<6?G.m:R.d);Z.r(x+13,y-36,24,1,R.d);Z.linie(x+30,y-30,x+38,y-40,'#d2cbbe',1);Z.r(x+38,y-41,1,1,'#f6ecd0');Z.linie(x+30,y-30,x+24,y-26,G.l,1);faust(Z)}
};
// Lage der Faust je Ding [dx von der Mitte, y]: zum Auge, zum Mund, auf die Schulter, an den Wurf; sonst PB1-Standard [30, 84]
var LAGE={pelz:[30,68],purpurtuch:[30,72],marmornase:[26,72],'goldring-zange':[22,58],glaspfeife:[34,61],bogen:[34,62],hammer:[40,82],holzbein:[38,82],kerzen:[30,62],flakon:[30,76],schere:[32,82],
 sandale:[30,80],seidenballen:[32,82],handspiegel:[30,84],fahne:[26,84],brustplatte:[24,84]};

// ── Maßband um den Hals (Rumpf-Ebene, zwei hängende Enden mit Strichen) ──
function messband(Z){var f=Z.f('tracht','messband')||[],W=T(Z,f[0],'#f6ecd0'),R=f[1]||'#8c1a10',sx=Z.x0,s,i,y;
 for(s=-1;s<=1;s+=2){for(y=79;y<104;y++){var x=sx+s*(14+(y-79)*.15)+(s>0?(y>96?Math.sin(y)*1:0):0);Z.r(x-3,y,7,1,W.o);Z.r(x-2,y,5,1,y%2?W.l:W.m);Z.r(x+2,y,1,1,W.d);if((y-79)%3===0)Z.r(s<0?x-1:x+1,y,1,1,R)}
  Z.r(sx+s*14-1,103,3,1,W.d)}
 for(i=-13;i<=13;i++){var yk=78-Math.round(Math.sqrt(Math.max(0,1-(i*i)/196))*1);Z.r(sx+i,yk,1,2,W.o);if(Math.abs(i)>9)Z.r(sx+i,yk,1,1,W.l)}}

// ── Merkmal am Kopf je Beruf ──
// Maler: zweiter Pinsel quer im Mund; Zimmermann, Baumeister und Sargtischler: Stift hinterm Ohr
function imMund(Z){if(Z.ebene!=='kopf')return;var sx=Z.fx,y=63,H=T(Z,'#8c602e');Z.linie(sx-25,y+1,sx+20,y-2,H.o,4);Z.linie(sx-24,y+2,sx+19,y-1,H.m,2);Z.linie(sx-24,y+2,sx+19,y-1,H.l,1);
 Z.kasten(sx+20,y-4,4,5,T(Z,'#5c5650'));Z.form(y-4,y+1,function(yy){return[sx+24,sx+31-Math.abs(yy-y+2)]},T(Z,'#3c6b85'),{});Z.r(sx+30,y-2,2,1,'#224a63')}
function stift(Z){if(Z.ebene!=='kopf')return;var sx=Z.x0,T2=T(Z,'#c8963e');Z.linie(sx+24,40,sx+34,30,T2.o,3);Z.linie(sx+24,40,sx+34,30,T2.m,1);Z.r(sx+34,29,2,2,'#3e3934')}
var BERUF={painter:imMund,carpenter:stift,'master-builder':stift,'coffin-maker':stift};

// ── anmelden ──
var P=root.PORTRAIT,ANZ=0;
function anmelden(P){if(!P||typeof P.teil!=='function')return false;
 Object.keys(D).forEach(function(id){var fn=D[id];P.teil('hand',id,function(Z){var h=Z.hand;if(!h)return;fn(Z,h.x,h.y,F(Z,id))});ANZ++});
 P.teil('tracht','messband',function(Z){if(Z.ebene==='rumpf')messband(Z)});
 if(P.HANDLAGE)for(var k in LAGE)P.HANDLAGE[k]=LAGE[k];
 Object.keys(BERUF).forEach(function(b){P.beruf(b,BERUF[b])});return true}
anmelden(P);
var E={paket:'PB2b1',HAND:D,LAGE:LAGE,BERUF:BERUF,messband:messband,anmelden:anmelden};
root.PB2B1=E;
if(typeof module!=='undefined'&&module.exports)module.exports=E;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
