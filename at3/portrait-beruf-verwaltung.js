// WAS DIE DATEI TUT: Berufspaket PB2a „Verwaltung und Herrschaft“ für die Profilbilder (BEWEGUNG_FAHRPLAN.md, 07.12.2026): zeichnet die 19 Dinge in der Hand,
// die der Katalog daten/portraits.json diesem Paket gibt (wer = PB2a: Zepter, Reichsapfel, Bronzefalke, Schriftrolle, Münzwaage, Schädelstab, Beutekelch, Amtsstab,
// Siegelstempel, Kommandostab, Opfermesser, erbrochener Brief, Goldlöffel, Münzbeutel, Botenrolle, Schwammstock, Kanalhaken, Silbertablett, Nachttopf), den Helm mit Busch
// und je Beruf (17, Aufteilung aus PB0) ein kleines eigenes Merkmal. Brustzeichen der Herrscher macht PV10, das Ding in der Hand macht diese Datei.
// Wird von portraitbild.js (PB1) im Kampfkern geladen (Liste pakete im Katalog) und meldet sich über PORTRAIT.teil, PORTRAIT.beruf und PORTRAIT.HANDLAGE an.
// Zeichnet nur mit dem PB1-Werkzeug (Z.form, Z.kasten, Z.linie, Z.toene, Z.r), Farben nur aus AT3-64, kein Math.random, kein Zustand: gleiche Person = gleiches Bild.
// Jede Ebene wird von PB1 je Person einmal vorgezeichnet, die Kosten fallen also nur beim ersten Bild einer Person an. Notausschalter ?pb2a=0 (Kern-Adresse).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]pb2a=0/.test(root.location.search||''));

// ── Werkzeug ──
function T(Z,c){return Z.toene(c)}
function fb(Z,id,i,alt){var f=Z.f('hand',id)||[];return f[i]||f[0]||alt}
// senkrechter Stab mit Umriss, Licht links, Schatten rechts; die Faust (fy … fy+12) bleibt frei, damit die Finger ihn halten
function stab(Z,x,y0,y1,w,Tt,fy){var r=Z.r,y;for(y=y0;y<=y1;y++){if(fy!=null&&y>fy&&y<fy+13)continue;r(x-1,y,1,1,Tt.o);r(x,y,1,1,Tt.l);if(w>2)r(x+1,y,w-2,1,Tt.m);r(x+w-1,y,1,1,Tt.d);r(x+w,y,1,1,Tt.o)}
 r(x-1,y0-1,w+2,1,Tt.o)}
// schräger Stab (Kommandostab, Löffel, Pfeil): Linie aus Kästchen mit Licht oben
function schraeg(Z,x0,y0,x1,y1,w,Tt){Z.linie(x0,y0+1,x1,y1+1,Tt.o,w+1);Z.linie(x0,y0,x1,y1,Tt.m,w);Z.linie(x0,y0,x1,y1,Tt.l,1)}
function kugel(Z,cx,cy,rad,Tt,o){Z.form(cy-rad,cy+rad,function(y){var u=(y-cy)/(rad+.5),w=rad*Math.sqrt(Math.max(0,1-u*u));return w<.6?null:[cx-w,cx+w+1]},Tt,o||{glanz:1,unten:1})}

// ── Dinge in der Hand (Ebene vorn, Z.hand = linke obere Ecke der Faust, 19 × 14) ──
var HAND={
 // Goldstab mit Adler; der Adler schielt, weil er dreißig Jahre lang auf den Thron geschaut hat
 zepter:function(Z){var x=Z.hand.x,y=Z.hand.y,G=T(Z,fb(Z,'zepter',0,'#c3a347')),H=T(Z,fb(Z,'zepter',1,'#e8cc70')),r=Z.r,cx=x+8;
  stab(Z,cx,y-46,y+20,3,G,y);for(var k=y-40;k<y-2;k+=9){r(cx-1,k,5,2,G.o);r(cx-1,k,5,1,H.l)}kugel(Z,cx+1,y-48,3,H);
  Z.form(y-60,y-53,function(yy){var u=yy-y+60;return[cx-10+u*.6,cx+13-u*.6]},H,{lo:.2,hi:.7,unten:1});            // Schwingen
  for(var i=0;i<4;i++){r(cx-9+i*2,y-55+i,1,2,G.d);r(cx+11-i*2,y-55+i,1,2,G.d)}
  Z.form(y-66,y-58,function(yy){return yy<y-64?[cx-1,cx+4]:[cx-2,cx+5]},H,{glanz:1});kasten2(Z,cx+4,y-63,3,1,G);     // Kopf und Schnabel
  r(cx,y-63,1,1,'#0e0c0b');r(cx+2,y-63,1,1,'#0e0c0b')},                                                      // beide Augen zur Mitte: schielt
 // Goldkugel mit Kreuz und Steinband; die Delle stammt vom letzten Thronrat
 reichsapfel:function(Z){var x=Z.hand.x,y=Z.hand.y,G=T(Z,fb(Z,'reichsapfel',0,'#c3a347')),Ro=T(Z,fb(Z,'reichsapfel',1,'#8c1a10')),r=Z.r,cx=x+9,cy=y-8;
  kugel(Z,cx,cy,10,G);for(var xx=-9;xx<=9;xx++){var yy=cy+Math.round(xx*xx*.025);r(cx+xx,yy,1,2,(xx+20)%3?G.d:G.h)}
  for(var j=-6;j<=6;j+=6)kasten2(Z,cx+j-1,cy,2,2,Ro);
  for(var d=0;d<5;d++){r(cx+4+d,cy-7+Math.round(d*.4),1,2,G.o);r(cx+4+d,cy-5+Math.round(d*.4),1,1,G.l)}             // Delle
  stab(Z,cx-1,cy-19,cy-11,3,G);r(cx-4,cy-17,9,2,G.o);r(cx-3,cy-17,7,1,G.l)},
 // Bronzestatuette eines Jagdfalken auf einem Sockel (kein echtes Tier, Regel 22); der echte ist mit dem Vorgänger davongeflogen
 falke:function(Z){var x=Z.hand.x,y=Z.hand.y,B=T(Z,fb(Z,'falke',0,'#9c6a20')),L=T(Z,fb(Z,'falke',1,'#c8963e')),P=T(Z,'#536f26'),r=Z.r,cx=x+9;
  Z.kasten(cx-6,y-4,13,3,B);
  Z.form(y-20,y-5,function(yy){var u=(yy-y+20)/15;return[cx-3-u*4,cx+4+u*2]},L,{lo:.25,hi:.65,unten:1});            // Leib
  Z.form(y-26,y-19,function(yy){return[cx-3,cx+4]},L,{glanz:1});r(cx+4,y-24,3,2,B.o);r(cx+4,y-24,2,1,B.m);r(cx+1,y-24,1,1,'#0e0c0b');
  for(var i=0;i<4;i++)r(cx-6+i,y-16+i*3,5,1,B.d);for(i=0;i<3;i++)r(cx-2+i*3,y-8,1,2,P.m)},                             // Federritzen, Grünspan
 // halb offene Schriftrolle mit Siegel
 schriftrolle:function(Z){var x=Z.hand.x,y=Z.hand.y,Pa=T(Z,fb(Z,'schriftrolle',0,'#d8c499')),Hl=T(Z,fb(Z,'schriftrolle',1,'#f6ecd0')),r=Z.r,cx=x+8,i;
  stab(Z,cx,y-22,y+17,4,Pa,y);
  Z.form(y-20,y-2,function(yy){return[cx+4,cx+22-Math.max(0,yy-y+8)*.6]},Hl,{lo:.15,hi:.85,unten:1});
  for(i=0;i<5;i++)r(cx+7,y-17+i*3,9-(i*3)%5,1,'#7f7870');Z.kasten(cx+14,y-6,4,4,T(Z,'#8c1a10'))},
 // Münzwaage: zwei Schalen, eine steht schief (die mit den Steuern)
 muenzwaage:function(Z){var x=Z.hand.x,y=Z.hand.y,Bz=T(Z,fb(Z,'muenzwaage',0,'#c8963e')),G=T(Z,fb(Z,'muenzwaage',1,'#c3a347')),r=Z.r,cx=x+9,by=y-22;
  stab(Z,cx-1,by,y,2,Bz,y);Z.linie(cx-16,by-3,cx+16,by+3,Bz.o,2);Z.linie(cx-16,by-4,cx+16,by+2,Bz.l,1);kasten2(Z,cx-2,by-3,3,3,G);
  var sch=function(px,py){Z.linie(px,py-12,px-6,py,Bz.d,1);Z.linie(px,py-12,px+6,py,Bz.d,1);Z.form(py,py+3,function(yy){var w=8-(yy-py)*1.5;return[px-w,px+w]},Bz,{unten:1})};
  sch(cx-16,by+9);sch(cx+16,by+15);for(var i=0;i<3;i++)kasten2(Z,cx+12+i*3,by+13-(i%2),2,1,G)},                    // rechts liegt mehr Geld
 // Stab mit Tierschädel (Knochen, kein Tierbild): Hörner, leere Augen
 schaedelstab:function(Z){var x=Z.hand.x,y=Z.hand.y,H=T(Z,fb(Z,'schaedelstab',0,'#69421c')),K=T(Z,fb(Z,'schaedelstab',1,'#d2cbbe')),r=Z.r,cx=x+8,ty=y-52;
  stab(Z,cx,ty+8,y+22,4,H,y);for(var i=0;i<3;i++)r(cx-1,ty+14+i*3,6,1,'#5f3d23');
  Z.form(ty-6,ty+12,function(yy){var u=yy-ty;return u<0?[cx-6,cx+10]:[cx-5+u*.25,cx+9-u*.25]},K,{lo:.25,hi:.7,unten:1});
  r(cx-3,ty-2,3,3,'#24201d');r(cx+4,ty-2,3,3,'#24201d');r(cx+1,ty+7,2,1,'#3e3934');r(cx+2,ty+9,1,1,'#3e3934');
  Z.form(ty-11,ty-4,function(yy){var u=ty-4-yy;return[cx-6-u*1.6,cx-4-u*1.6]},K,{unten:1});Z.form(ty-11,ty-4,function(yy){var u=ty-4-yy;return[cx+8+u*1.6,cx+10+u*1.6]},K,{unten:1})},
 // Kelch aus der Beute, das fremde Wappen grob durchgekratzt
 pluenderkelch:function(Z){var x=Z.hand.x,y=Z.hand.y,G=T(Z,fb(Z,'pluenderkelch',0,'#c3a347')),W=T(Z,fb(Z,'pluenderkelch',1,'#5e2250')),r=Z.r,cx=x+9;
  Z.form(y-20,y-6,function(yy){var u=(yy-y+20)/14;return[cx-9+u*6,cx+10-u*6]},G,{glanz:1});r(cx-8,y-20,17,1,W.m);r(cx-7,y-19,15,1,W.d);
  stab(Z,cx-1,y-6,y+17,3,G,y);Z.form(y+17,y+19,function(){return[cx-6,cx+7]},G,{unten:1});
  Z.kasten(cx-3,y-17,6,6,T(Z,'#8c1a10'));Z.linie(cx-4,y-18,cx+3,y-11,'#f0c868',1);Z.linie(cx+3,y-18,cx-4,y-11,'#f0c868',1)},
 // kurzer Amtsstab mit Goldknauf
 richtstab:function(Z){var x=Z.hand.x,y=Z.hand.y,H=T(Z,fb(Z,'richtstab',0,'#69421c')),G=T(Z,fb(Z,'richtstab',1,'#c3a347')),cx=x+8;
  stab(Z,cx,y-28,y+18,3,H,y);kugel(Z,cx+1,y-31,4,G);Z.kasten(cx-1,y-24,5,2,G);Z.kasten(cx-1,y+16,5,2,G)},
 // Siegelstempel, tropft rot; was er siegelt, gilt, auch wenn es niemand gelesen hat
 siegelstempel:function(Z){var x=Z.hand.x,y=Z.hand.y,Bz=T(Z,fb(Z,'siegelstempel',0,'#9c6a20')),Ro=T(Z,fb(Z,'siegelstempel',1,'#8c1a10')),r=Z.r,cx=x+9;
  kugel(Z,cx,y-5,4,Bz);stab(Z,cx-1,y-2,y+15,3,Bz,y);Z.form(y+15,y+19,function(){return[cx-6,cx+7]},Bz,{unten:1});
  r(cx-5,y+20,11,2,Ro.m);r(cx-5,y+20,4,1,Ro.l);r(cx-3,y+22,2,4,Ro.m);r(cx+3,y+22,2,2,Ro.d);r(cx+3,y+24,1,1,Ro.m)},
 // Kommandostab, rot umwickelt; die Siege stehen auf der Wicklung, die Niederlagen darunter
 kommandostab:function(Z){var x=Z.hand.x,y=Z.hand.y,Ro=T(Z,fb(Z,'kommandostab',0,'#8c1a10')),G=T(Z,fb(Z,'kommandostab',1,'#c3a347')),i;
  schraeg(Z,x+6,y+18,x+18,y-22,3,Ro);for(i=0;i<6;i++){var u=i/6;Z.linie(x+9+u*9.6-1,y-17+u*32,x+9+u*9.6+3,y-19+u*32,Ro.d,1)}
  Z.kasten(x+17,y-26,4,4,G);Z.kasten(x+4,y+17,4,3,G)},
 // gebogenes Opfermesser, roter Rand
 opfermesser:function(Z){var x=Z.hand.x,y=Z.hand.y,Bz=T(Z,fb(Z,'opfermesser',0,'#c8963e')),Ro=T(Z,fb(Z,'opfermesser',1,'#8c1a10')),r=Z.r,cx=x+9,yy;
  stab(Z,cx-1,y-6,y+16,3,T(Z,'#482a10'),y);Z.kasten(cx-4,y-7,9,2,Bz);
  for(yy=y-30;yy<y-8;yy++){var u=(y-8-yy)/22,bx=cx-1+Math.round(u*u*9),w=Math.max(1,Math.round(4-u*3));r(bx-1,yy,w+2,1,'#3e3934');r(bx,yy,w,1,yy%3?'#d2cbbe':'#f6ecd0');r(bx+w,yy,1,1,Ro.m)}},
 // erbrochener Brief, Siegel durchgebrochen: der Empfänger weiß es noch nicht
 'brief-offen':function(Z){var x=Z.hand.x,y=Z.hand.y,Pa=T(Z,fb(Z,'brief-offen',0,'#f6ecd0')),Ro=T(Z,fb(Z,'brief-offen',1,'#8c1a10')),r=Z.r,i;
  Z.form(y-24,y+2,function(yy){var s=(yy-y)*.15;return[x-4+s,x+22+s]},Pa,{lo:.12,hi:.85,unten:1});
  for(i=0;i<6;i++)r(x-1+i*.15*4,y-20+i*3,14+(i*7)%9,1,'#7f7870');Z.linie(x-4,y-11,x+22,y-11,Pa.d,1);
  Z.kasten(x+3,y-14,3,4,Ro);Z.kasten(x+8,y-13,3,4,Ro);r(x+7,y-12,1,3,Pa.l)},
 // goldener Löffel auf dem Weg zum Mund; er zittert (doppelte Kante)
 goldloeffel:function(Z){var x=Z.hand.x,y=Z.hand.y,G=T(Z,fb(Z,'goldloeffel',0,'#e8cc70'));
  Z.linie(x+3,y+1,x-12,y-13,'#c3a347',1);schraeg(Z,x+4,y+2,x-10,y-12,2,G);
  Z.form(y-20,y-11,function(yy){var u=(yy-y+16)/5;return Math.abs(u)>1?null:[x-17-Math.sqrt(1-u*u)*5,x-14+Math.sqrt(1-u*u)*5]},G,{glanz:1,unten:1});
  Z.r(x-21,y-20,1,8,'#c3a347')},
 // praller Münzbeutel; eine fremde Hand hält noch die Schnur (am Bildrand, mehr ist von ihrem Besitzer nicht übrig)
 muenzbeutel:function(Z){var x=Z.hand.x,y=Z.hand.y,Le=T(Z,fb(Z,'muenzbeutel',0,'#69421c')),G=T(Z,fb(Z,'muenzbeutel',1,'#c3a347')),r=Z.r,cx=x+9;
  Z.form(y+4,y+24,function(yy){var u=(yy-y-15)/10;return[cx-11*Math.sqrt(Math.max(0,1-u*u))-1,cx+11*Math.sqrt(Math.max(0,1-u*u))+1]},Le,{glanz:1});
  r(cx-5,y+3,11,2,Le.o);for(var i=0;i<3;i++)Z.kasten(cx-6+i*5,y+1-(i%2),3,2,G);
  Z.linie(cx+6,y+5,159,y-2,'#d8c499',1);Z.form(y-6,y+1,function(yy){return[153,160]},T(Z,'#955f3f'),{lo:.4,hi:.9});r(153,y-4,1,1,'#3e2016');r(153,y-1,1,1,'#3e2016')},
 // Lederrohr mit Papyrus, ein Pfeil steckt drin
 briefrolle:function(Z){var x=Z.hand.x,y=Z.hand.y,Le=T(Z,fb(Z,'briefrolle',0,'#69421c')),Pa=T(Z,fb(Z,'briefrolle',1,'#f6ecd0')),r=Z.r,cx=x+6;
  Z.form(y-28,y-23,function(){return[cx+1,cx+6]},Pa,{});stab(Z,cx,y-23,y+18,7,Le,y);r(cx-1,y-12,9,2,Le.o);r(cx-1,y+14,9,2,Le.o);
  schraeg(Z,cx+20,y-31,cx+4,y-15,1,T(Z,'#8c602e'));r(cx+18,y-34,4,2,'#a69f95');r(cx+20,y-32,3,2,'#d2cbbe')},
 // Schwamm am Stock, in verdächtigem Braun; tropft
 schwammstock:function(Z){var x=Z.hand.x,y=Z.hand.y,H=T(Z,fb(Z,'schwammstock',0,'#8c602e')),S=T(Z,fb(Z,'schwammstock',1,'#9a7a28')),r=Z.r,cx=x+8,i;
  stab(Z,cx,y-36,y+18,3,H,y);Z.form(y-50,y-36,function(yy){var u=(yy-y+43)/7;return[cx-6-Math.sqrt(Math.max(0,1-u*u))*2,cx+9+Math.sqrt(Math.max(0,1-u*u))*2]},S,{lo:.3,hi:.65,unten:1});
  for(i=0;i<7;i++)r(cx-5+Z.zz(300+i)*13,y-48+Z.zz(310+i)*11,1,1,S.o);r(cx+2,y-34,1,3,'#5f3d23');r(cx-3,y-33,1,2,'#5f3d23')},
 // langer Kanalhaken mit Algen
 kanalhaken:function(Z){var x=Z.hand.x,y=Z.hand.y,H=T(Z,fb(Z,'kanalhaken',0,'#69421c')),E=T(Z,fb(Z,'kanalhaken',1,'#5c5650')),r=Z.r,cx=x+8,ty=y-74,i;
  stab(Z,cx,ty,y+20,3,H,y);stab(Z,cx,ty-6,ty+4,3,E);Z.linie(cx+2,ty-7,cx+9,ty-9,E.o,3);Z.linie(cx+9,ty-9,cx+11,ty-2,E.o,3);Z.linie(cx+3,ty-7,cx+9,ty-8,E.l,1);
  for(i=0;i<4;i++){var ax=cx-1+i*3,al=5+Math.round(Z.zz(320+i)*6);r(ax,ty+2,1,al,i%2?'#536f26':'#6f8c39');r(ax,ty+2+al,1,1,'#3b5517')}r(cx+10,ty-2,1,6,'#6f8c39')},
 // Silbertablett flach auf der Hand, ein Becher darauf (der Wein ist vorgekostet, zweimal)
 silbertablett:function(Z){var x=Z.hand.x,y=Z.hand.y,Si=T(Z,fb(Z,'silbertablett',0,'#a69f95')),Hl=T(Z,fb(Z,'silbertablett',1,'#d2cbbe')),cx=x+9;
  Z.form(y-4,y,function(yy){return[cx-22+(y-yy)*.5,cx+22-(y-yy)*.5]},Hl,{lo:.1,hi:.8,unten:1});Z.r(cx-20,y-3,40,1,Si.h);
  Z.form(y-16,y-5,function(yy){var w=yy<y-13?5:yy>y-7?2:4;return[cx+2-w,cx+3+w]},Si,{glanz:1,unten:1});Z.r(cx-2,y-16,9,1,'#5d0b07')},
 // bemalter Nachttopf, Deckel sitzt nicht ganz
 nachttopf:function(Z){var x=Z.hand.x,y=Z.hand.y,K=T(Z,fb(Z,'nachttopf',0,'#955f3f')),G=T(Z,fb(Z,'nachttopf',1,'#c3a347')),r=Z.r,cx=x+9;
  Z.form(y-16,y+4,function(yy){var u=(yy-y+5)/11;return[cx-12*Math.sqrt(Math.max(0,1-u*u*.6))-1,cx+12*Math.sqrt(Math.max(0,1-u*u*.6))+1]},K,{glanz:1,unten:1});
  for(var i=-10;i<=10;i++)r(cx+i,y-7+Math.round(i*i*.01),1,2,(i+20)%4?G.m:G.h);for(i=-8;i<=8;i+=4)Z.kasten(cx+i,y-2,2,2,T(Z,'#3c6b85'));
  Z.form(y-21,y-17,function(yy){var s=(yy-y+21)*.2;return[cx-11+s+3,cx+11+s+3]},K,{unten:1});Z.kasten(cx+2,y-24,4,2,G)}
};
function kasten2(Z,x,y,w,h,Tt){Z.kasten(x,y,w,h,Tt)}
// Lage der Faust (dx zur Bildmitte, y): Löffel zum Mund, Beutel und Stempel höher (sonst hängen sie unter dem Bildrand), Tablett vorgestreckt
var HANDLAGE={goldloeffel:[24,62],muenzbeutel:[30,72],siegelstempel:[30,74],silbertablett:[28,76],nachttopf:[26,80],'brief-offen':[28,80]};

// ── Helm mit Busch (Ebene kopf, Kopfmaße wie face-shots.js head: Schädel oben −5, Haaransatz um 8, Augen 27, Ohren ±32) ──
function helmBusch(Z){var X=Z.x0,R=function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)},f=Z.f('kopf','helm-busch')||[],E=T(Z,f[0]||'#7f7870'),G=T(Z,f[1]||'#c8963e'),Ro=T(Z,f[2]||'#8c1a10'),x,y;
 for(x=-26;x<26;x++){R(x,12,1,1,Z.schatten);if(x%2)R(x,13,1,1,Z.schatten)}
 var F=function(y0,y1,fn,Tt,o){Z.form(Z.ky(y0),Z.ky(y1),function(yy){var s=fn(yy-Z.ky(0));return s?[X+s[0],X+s[1]]:null},Tt,o)};
 F(-6,11,function(y){var u=(11-y)/18,w=31*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},E,{glanz:1});   // flacher als ein Eisenhelm, sonst schaut der Busch aus dem Bild
 F(9,12,function(){return[-32,32]},G,{unten:1});for(x=-28;x<29;x+=7)R(x,10,2,1,G.h);                            // Goldrand mit Nieten
 for(var s=-1;s<=1;s+=2)F(11,40,function(y){var w=y<30?7:7-(y-30)*.5;return s<0?[-33,-33+w]:[33-w,33]},E,{lo:.3,hi:.7,unten:1});   // Wangenklappen
 R(-1,-5,3,15,E.d);R(0,-5,1,15,E.l);
 for(x=-26;x<=26;x+=2){var top=-10+Math.round(Math.abs(x)*Math.abs(x)*.004)+(Z.zz(700+x)<.3?1:0),hh=-3-top+Math.round(Math.abs(x)*.12);R(x,top,2,hh+1,Ro.o);R(x,top,2,hh,(x+30)%6<2?Ro.l:Ro.m);if(hh>3)R(x+1,top+2,1,hh-3,Ro.d)}   // Querbusch, rot gefärbtes Rosshaar
 F(-4,-2,function(){return[-27,27]},G,{unten:1})}

// ── je Beruf ein eigenes Merkmal (jede Funktion malt nur in ihrer Ebene) ──
function K(Z){var X=Z.fx;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
var BERUF={
 // Siegelring am Daumen, zum Küssen hingehalten
 ruler:{vorn:function(Z){if(!Z.hand)return;var Gd=T(Z,'#c3a347');Z.kasten(Z.hand.x+1,Z.hand.y+8,5,3,Gd);Z.kasten(Z.hand.x+2,Z.hand.y+6,3,2,T(Z,'#8c1a10'));Z.r(Z.hand.x+2,Z.hand.y+6,1,1,'#e05a34')}},
 // Amtsmarke an der Schärpe
 headman:{rumpf:function(Z){var sx=Z.x0;Z.kasten(sx-44,83,6,6,T(Z,'#9c6a20'));Z.r(sx-42,85,2,2,'#f0c868')}},
 // Federkiel hinter dem rechten Ohr, ein Tintenklecks am Kinn
 chancellor:{kopf:function(Z){var R=K(Z);Z.linie(Z.fx+28,Z.ky(10),Z.fx+38,Z.ky(34),'#a69f95',2);Z.linie(Z.fx+29,Z.ky(10),Z.fx+34,Z.ky(22),'#f6ecd0',1);R(37,33,2,2,'#0c1a24');R(-4,58,3,2,'#0c1a24')}},
 // eine Münze hinter dem Ohr, die beim Zählen verirrt ist
 treasurer:{kopf:function(Z){Z.kasten(Z.fx+33,Z.ky(24),5,5,T(Z,'#c3a347'));Z.r(Z.fx+34,Z.ky(25),2,1,'#f0c868')}},
 // roter Feldherrnumhang über der linken Schulter
 marshal:{rumpf:function(Z){var sx=Z.x0,Ro=T(Z,'#8c1a10');Z.form(78,103,function(y){var w=Math.min(36,10+(y-78)*1.6);return[sx-62,sx-62+w]},Ro,{lo:.3,hi:.7});
  for(var y=84;y<104;y+=4)Z.r(sx-58+(y-84)*.6,y,1,3,Ro.d);Z.kasten(sx-36,82,4,4,T(Z,'#c3a347'))}},
 // Aschezeichen auf der Stirn
 'high-priest':{kopf:function(Z){var R=K(Z);R(-3,14,7,1,'#5c5650');R(0,12,1,6,'#5c5650');R(-2,13,1,1,'#7f7870');R(2,16,1,1,'#7f7870')}},
 // Dolchgriff am Kragen; für den Fall, dass jemand dieses Bild zu lange anschaut
 spymaster:{rumpf:function(Z){var sx=Z.x0,M=T(Z,'#5c5650');Z.kasten(sx+22,81,3,10,T(Z,'#3e3934'));Z.kasten(sx+19,90,9,2,M);Z.kasten(sx+22,93,3,6,M)}},
 // Beutel hinter dem Rücken, ein Zipfel und ein Klimpern schauen hervor
 magistrate:{rumpf:function(Z){var sx=Z.x0,Le=T(Z,'#69421c');Z.form(92,103,function(y){return[sx-70,sx-58+(y-92)*.3]},Le,{glanz:1});Z.kasten(sx-62,95,2,2,T(Z,'#c3a347'));Z.r(sx-61,95,1,1,'#f0c868')}},
 // rote Weinnase
 governor:{kopf:function(Z){var R=K(Z);R(-3,39,7,5,'#b8351f');R(-2,40,3,2,'#e05a34');R(-1,44,4,1,'#8c1a10');R(-18,38,4,2,'#ba815a');R(14,38,4,2,'#ba815a')}},
 // Griffel hinter dem Ohr
 'senate-clerk':{kopf:function(Z){Z.linie(Z.fx+29,Z.ky(14),Z.fx+37,Z.ky(34),'#5c5650',2);Z.linie(Z.fx+29,Z.ky(14),Z.fx+33,Z.ky(24),'#a69f95',1)}},
 // Schweißperlen auf der Stirn; der Löffel ist noch voll
 'food-taster':{kopf:function(Z){var R=K(Z);[[-14,14],[-3,12],[9,15],[17,19]].forEach(function(p){R(p[0],p[1],2,3,'#8ec0cc');R(p[0],p[1],1,1,'#f6ecd0')})}},
 // Schuldliste aus dem Gürtel, länger als der Gürtel
 'tax-collector':{rumpf:function(Z){var sx=Z.x0,Pa=T(Z,'#d8c499');Z.form(86,103,function(){return[sx-34,sx-27]},Pa,{lo:.2,hi:.8});for(var y=88;y<103;y+=3)Z.r(sx-32,y,4,1,'#7f7870');Z.kasten(sx-35,85,9,2,Pa)}},
 // Botenflügel aus Bronze an der Schulter (Schmuckblech, kein Vogel)
 courier:{rumpf:function(Z){var sx=Z.x0,B=T(Z,'#9c6a20');for(var i=0;i<3;i++)Z.form(80+i*3,84+i*3,function(y){return[sx+42+i*4,sx+52+i*3]},B,{glanz:1,unten:1})}},
 // Holzklammer auf der Nase
 'latrine-cleaner':{kopf:function(Z){var R=K(Z),H=T(Z,'#8c602e');Z.kasten(Z.fx-5,Z.ky(37),3,7,H);Z.kasten(Z.fx+3,Z.ky(37),3,7,H);R(-2,39,5,2,'#5c5650')}},
 // Algenfäden auf den Schultern
 'channel-scraper':{rumpf:function(Z){var sx=Z.x0;for(var s=-1;s<=1;s+=2)for(var i=0;i<4;i++){var ax=sx+s*(36+i*5),al=6+Math.round(Z.zz(400+i+s*10)*8);Z.r(ax,81+Math.abs(i),1,al,i%2?'#536f26':'#6f8c39');Z.r(ax,81+Math.abs(i)+al,1,1,'#3b5517')}}},
 // weißes Mundtuch über der linken Schulter
 'house-servant':{rumpf:function(Z){var sx=Z.x0,W=T(Z,'#f6ecd0');Z.form(79,100,function(y){return[sx-50+(y-79)*.2,sx-38+(y-79)*.1]},W,{lo:.2,hi:.75,unten:1});Z.r(sx-47,92,7,1,'#d2cbbe')}},
 // Spitzenjabot unter dem Kinn (vorn, sonst liegt der Hals darüber)
 chamberlain:{vorn:function(Z){var sx=Z.x0,W=T(Z,'#f6ecd0');for(var i=0;i<4;i++)Z.form(84+i*4,88+i*4,function(y){var w=6+i*1.5;return[sx-w,sx+w+1]},W,{lo:.25,hi:.7,unten:1});for(var x=-9;x<10;x+=2)Z.r(sx+x,100,1,1,'#d2cbbe')}}
};

// ── Anmeldung bei PB1 ──
var IDS=Object.keys(HAND);
function an(P){if(AUS||!P||typeof P.teil!=='function')return false;
 IDS.forEach(function(id){P.teil('hand',id,function(Z){if(Z.hand)HAND[id](Z)})});
 P.teil('kopf','helm-busch',helmBusch);
 if(P.HANDLAGE)for(var k in HANDLAGE)if(!P.HANDLAGE[k])P.HANDLAGE[k]=HANDLAGE[k];
 Object.keys(BERUF).forEach(function(id){var b=BERUF[id];P.beruf(id,function(Z){var fn=b[Z.ebene];if(fn)fn(Z)})});return true}
var P=root.PORTRAIT;
if(!P&&typeof require==='function'&&typeof __dirname!=='undefined'){try{P=require(require('path').join(__dirname,'portraitbild.js'))}catch(e){}}
var EX={an:an,HAND:HAND,HANDLAGE:HANDLAGE,BERUF:BERUF,helmBusch:helmBusch,IDS:IDS,AUS:AUS,angemeldet:an(P)};
root.PB2A=EX;
if(typeof module!=='undefined'&&module.exports)module.exports=EX;
})(typeof self!=='undefined'?self:this);
