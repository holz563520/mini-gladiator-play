// WAS DIE DATEI TUT: Varianten der Profilbilder für Bürger (AT3 Schritt PV8): Togen und Tuniken in vielen Farben, Hüte, Stadthaus, Bad, Wahlwand, Latrine, Schmuck.
// Meldet jede Variante bei PORTRAIT.variante an (portraitbild.js, Anschluss PV0); fehlt PORTRAIT noch, kommt sie in root.PV_WARTE (PV0 holt die Liste nach).
// Daten (Anteile, Namen, kleine Fassungen mini/karte, Witz) stehen in daten/portrait-var-buerger.json, hier nur die Zeichner je Kurzname.
// zeichne(Z) nach der Schnittstelle PV in BEWEGUNG_FAHRPLAN.md: je Ebene einmal (Z.ebene = rumpf, kopf, vorn, hinten), nur Z.r, Z.form, Z.kasten, Z.linie, Z.toene,
// Z.faust, Z.zz; kein Math.random, kein Zustand. Rumpf: 160 × 104, Schultern ab Zeile 80, Mitte Z.x0. Kopf: Z.r(Z.x0 + x, Z.ky(y)) in Kopfmaßen (Krempe um y 8–12).
// Hintergrund: Ebene 'hinten', ganzes Bild 160 × 104 in festen Bildpunkten. Farben nur AT3-64. Keine gemalten Menschen oder Tiere (Regel 22).
(function(root){
'use strict';

// ── Rumpfmaße wie PB1 (eigene Kopie, damit die Datei nichts Fremdes braucht) ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
// Brust im Ausschnitt, Körper mit Ausschnitt, Saum am Kragen; gibt die Töne des Stoffs zurück
function rumpf(Z,farbe,tief){var r=Z.r,sx=Z.x0,y;
 for(y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;r(sx-ih,y,ih*2,1,Z.haut);r(sx+4,y,Math.max(1,ih-4),1,Z.schatten)}
 Z.form(80,103,function(y){var hw=schulter(y),io=kragen(y,tief);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},farbe,{lo:.2,hi:.66});return Z.toene(farbe)}
function saum(Z,T,tief,w){var r=Z.r,sx=Z.x0,y;for(y=80;y<80+17+tief;y++){var io=kragen(y,tief);if(!io)break;r(sx-io-w,y,w,1,T.m);r(sx+io,y,w,1,T.d);if(y%2===0)r(sx-io-w,y,1,1,T.l)}}
function falten(Z,T,n,y0,tief){var r=Z.r,sx=Z.x0;for(var i=0;i<n;i++){var bx=sx-42+i*84/(n-1),dir=bx<sx?-1:1;
 for(var y=y0;y<104;y++){var x=bx+dir*(y-y0)*.35+Math.sin(y*.45+i)*1.2;if(Math.abs(x-sx)<kragen(y,tief)+3||Math.abs(x-sx)>schulter(y)-2)continue;r(x,y,1,1,T.d);if(y%3)r(x+1,y,1,1,T.l)}}}
// Togabahn: von der rechten Schulter (Bildsicht) schräg nach links unten, mit Faltenwurf
function bahn(Z,farbe,mitStreif){var r=Z.r,sx=Z.x0,T=Z.toene(farbe),y,i,x;
 Z.form(79,103,function(y){var x0=sx+12-(y-79)*1.7;return[x0,x0+34+(y-79)*.5]},T,{lo:.15,hi:.6});
 for(i=0;i<4;i++)for(y=81+i*5;y<104;y++){x=sx+16+i*7-(y-79)*1.7;r(x,y,1,1,T.d);r(x+1,y,1,1,T.l)}
 if(mitStreif)for(y=79;y<104;y++){x=sx+42-(y-79)*1.2;r(x,y,3,1,mitStreif.m);r(x,y,1,1,mitStreif.l);r(x+2,y,1,1,mitStreif.d)}
 return T}

// ── Kopf: Schatten der Krempe auf der Stirn und Kuppel ──
function K(Z){var X=Z.x0;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function kform(Z,y0,y1,fn,T,o){var X=Z.x0;Z.form(Z.ky(y0),Z.ky(y1),function(yy){var s=fn(yy-Z.ky(0));return s?[X+s[0],X+s[1],s[2]?[X+s[2][0],X+s[2][1]]:null]:null},T,o)}
function schlag(Z,y,hw){var R=K(Z);for(var x=-hw;x<hw;x++){R(x,y,1,1,Z.schatten);if((x+y)%2)R(x,y+1,1,1,Z.schatten)}}
function kuppel(Z,y0,y1,hw,T,o){kform(Z,y0,y1,function(y){var u=(y1-y)/(y1-y0+1),w=hw*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},T,o||{glanz:1})}

// ── Hintergrund: dunkler Rahmen (nur 8 Blöcke; den weichen Rand legt PB1/PV0 darüber) ──
function rand(Z){var r=Z.r;r(0,0,160,2,'#0e0c0b');r(0,102,160,2,'#0e0c0b');r(0,0,2,104,'#0e0c0b');r(158,0,2,104,'#0e0c0b');r(2,2,156,1,'#24201d');r(2,101,156,1,'#24201d');r(2,2,1,99,'#24201d');r(157,2,1,99,'#24201d')}

var ZEICHNE={
 // ── Kleidung (Ebene rumpf) ──
 'tunika-clavi':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#b18346',0),S=Z.toene('#8c1a10'),y,s;saum(Z,T,0,2);falten(Z,T,4,90,0);
  for(s=-1;s<=1;s+=2)for(y=80;y<104;y++){var x=sx+s*(kragen(y,0)?kragen(y,0)+4:15)-(s<0?3:0);x=s<0?Math.min(x,sx-18):Math.max(x,sx+15);r(x,y,3,1,S.m);r(x,y,1,1,S.l);r(x+2,y,1,1,S.d)}},   // schmale Streifen, breite Ansprüche
 'tunika-saum':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#3c6b85',2),G=Z.toene('#d8c499'),y,i;falten(Z,T,4,92,2);
  for(y=80;y<99;y++){var io=kragen(y,2);if(!io)break;r(sx-io-4,y,4,1,G.m);r(sx+io,y,4,1,G.d);if((y>>1)%2){r(sx-io-3,y,1,1,'#8c1a10');r(sx+io+2,y,1,1,'#8c1a10')}}
  for(i=0;i<5;i++)r(sx-40+i*19,100+(i%2),2,2,G.l)},   // gestickt von der Schwiegermutter, jede Masche ein Vorwurf
 'toga-candida':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#d2cbbe',6),B=bahn(Z,'#f6ecd0'),i;
  for(i=0;i<26;i++)r(sx-50+Math.round(Z.zz(i)*100),82+Math.round(Z.zz(i+40)*21),1,1,i%3?B.h:'#f6ecd0');   // Kreidestaub: weißer als die Weste
  r(sx-30,96,4,1,T.d);r(sx-29,97,2,1,T.d)},
 'toga-pulla':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#5c5650',6);bahn(Z,'#3e3934');falten(Z,T,3,92,6);
  r(sx-38,90,3,3,'#24201d');r(sx-37,91,1,1,'#7f7870')},   // Trauerkleid, privat liest er schon das Testament
 'pallium':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#a69f95',0),M=Z.toene('#536f26'),s,F=Z.toene('#9c6a20');saum(Z,T,0,2);
  for(s=-1;s<=1;s+=2)Z.form(79,103,function(y){var hw=schulter(y)+3,inn=Math.max(14,hw*.44);return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},M,{lo:.3,hi:.75});
  for(s=0;s<6;s++){var bx=s<3?sx-74+s*14:sx+30+(s-3)*14;Z.linie(bx,90,bx+(s<3?-3:3),103,M.d,1)}
  Z.kasten(sx+28,83,7,6,F);r(sx+30,85,3,2,F.h)},
 'paenula':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#69421c',-4),Rl=Z.toene('#482a10'),Kn=Z.toene('#c8963e'),y,i;
  Z.form(78,86,function(y){var io=kragen(y,-4),hw=io+7;return[sx-hw-4,sx+hw+4,io?[sx-io,sx+io]:null]},Rl,{lo:.25,hi:.7,unten:1});   // Kapuze, im Nacken gerollt
  for(y=92;y<104;y++)r(sx-1,y,2,1,T.o);for(i=0;i<3;i++){Z.kasten(sx-2,93+i*4,4,2,Kn)}falten(Z,T,4,90,-4)},   // für Regen, Spucke und Theaterkritik
 'synthesis':function(Z){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=rumpf(Z,'#8c1a10',3),G=Z.toene('#c8963e'),i;saum(Z,G,3,3);falten(Z,T,5,91,3);
  for(i=0;i<5;i++){var fx=sx-44+Math.round(Z.zz(i+60)*88),fy=88+Math.round(Z.zz(i+70)*12);if(Math.abs(fx-sx)<22)fx+=fx<sx?-24:24;r(fx,fy,3,2,i%2?'#5d0b07':'#d8ac64');r(fx+1,fy+2,1,1,i%2?'#5d0b07':'#d8ac64')}},   // Wein und Fischsoße, Gang für Gang

 // ── Kopf (Ebene kopf) ──
 'petasus':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),A=Z.toene('#8a7349'),B=Z.toene('#5a4a30'),x;schlag(Z,11,27);
  kuppel(Z,-12,5,19,A);kform(Z,4,6,function(){return[-19,19]},B);kform(Z,5,11,function(y){var w=46-Math.abs(y-7.5)*4;return[-w,w+1]},A,{lo:.22,hi:.72});
  for(x=-42;x<44;x+=5)R(x,10+(Math.abs(x)>30?1:0),2,1,A.d);Z.linie(Z.x0-22,Z.ky(11),Z.x0-24,Z.ky(34),B.d,1)},   // Kinnband, falls der Wind politisch wird
 'pileus':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),A=Z.toene('#c09a6c'),B=Z.toene('#9e774f'),i;schlag(Z,11,25);
  kform(Z,-28,8,function(y){var w=Math.min(29,3+(y+28)*.78);return[-w,w]},A,{glanz:1,lo:.2,hi:.66});kform(Z,6,10,function(){return[-30,30]},B,{unten:1});
  for(i=0;i<14;i++)R(-20+Math.round(Z.zz(i+200)*40),-14+Math.round(Z.zz(i+220)*18),1,1,A.d)},   // Freigelassen, und erwähnt es bei jeder Gelegenheit
 'badetuch':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),A=Z.toene('#d2cbbe'),S=Z.toene('#3c6b85'),x,i;schlag(Z,12,26);
  kuppel(Z,-20,10,33,A);kform(Z,-4,0,function(y){var w=32-Math.abs(y+2)*.5;return[-w,w]},S);
  for(i=0;i<5;i++)Z.linie(Z.x0-26+i*11,Z.ky(-16+Math.abs(i-2)*2),Z.x0-18+i*11,Z.ky(9),A.d,1);
  kform(Z,-10,4,function(y){return[22+(y+10)*.2,34-Math.abs(y+3)*.6]},A);for(x=0;x<3;x++)R(-34+x,16+x*6,1,2,'#8ec0cc')},   // frisch aus dem Bad, das Tuch gehört jemand anderem
 'efeukranz':function(Z){if(Z.ebene!=='kopf')return;var R=K(Z),D=Z.toene('#3b5517'),L=Z.toene('#6f8c39'),x;
  for(x=-30;x<=30;x+=3){var y=4+Math.round(x*.12+Math.abs(x)*.08);R(x-1,y-1,4,4,D.o);R(x,y,2,2,(x/3)%2?D.m:L.m);R(x,y,1,1,L.l)}
  R(31,9,3,6,D.o);R(32,10,1,4,L.m);R(32,14,2,2,L.l);   // hängt noch vom Gelage herab
  for(x=0;x<3;x++)Z.kasten(Z.x0-18+x*3,Z.ky(2+(x%2)),1,1,Z.toene('#24201d'))},

 // ── Hintergrund (Ebene hinten, 160 × 104) ──
 'atrium':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,P=Z.toene('#d2cbbe');
  r(0,0,160,104,'#c09a6c');for(i=0;i<40;i++)r(Math.round(Z.zz(i)*160),Math.round(Z.zz(i+50)*60),3+Math.round(Z.zz(i+99)*6),1,'#b18346');
  r(46,0,68,10,'#24201d');r(50,0,60,7,'#6093a8');r(50,6,60,1,'#8ec0cc');   // Dachöffnung, darüber Himmel und Steuerschätzer
  for(y=10;y<60;y++)if(y%2)r(56+(y>>3),y,48-(y>>2),1,'#d8ac64');   // Lichtschacht
  r(0,58,160,22,'#8c1a10');r(0,58,160,1,'#24201d');r(0,79,160,1,'#5d0b07');
  for(i=0;i<2;i++){var cx=i?128:18;r(cx-1,0,16,84,P.o);r(cx,0,14,84,P.m);r(cx,0,3,84,P.l);r(cx+11,0,3,84,P.d);for(y=4;y<84;y+=8)r(cx+6,y,1,5,P.d);r(cx-3,0,20,4,P.o);r(cx-2,1,18,2,P.l);r(cx-3,80,20,4,P.d)}
  r(0,84,160,20,'#a69f95');r(30,88,100,12,'#d2cbbe');r(34,90,92,8,'#224a63');for(x=38;x<122;x+=7)r(x,92+(x%3),4,1,'#3c6b85');r(60,94,6,1,'#8ec0cc');   // Becken, eine Münze für die Götter, zwei für den Klempner
  r(142,74,10,10,'#955f3f');r(143,74,8,1,'#ba815a');for(i=0;i<5;i++)r(140+i*3,64+(i%2)*3,2,10,'#536f26');rand(Z)},
 'thermen':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i;
  r(0,0,160,104,'#6093a8');for(y=0;y<84;y+=8)for(x=(y/8%2)*8;x<160;x+=16)r(x+1,y+1,7,7,'#8ec0cc');for(y=0;y<84;y+=8){r(0,y,160,1,'#3c6b85');r(0,y+1,160,1,'#d2cbbe')}for(x=0;x<160;x+=8)r(x,0,1,84,'#3c6b85')
  r(104,18,34,48,'#122f43');for(i=0;i<17;i++){var w=Math.round(Math.sqrt(289-(16-i)*(16-i)));r(121-w,18-17+i,w*2,1,'#122f43')}r(108,60,26,6,'#224a63');   // Nische, darin Dampf
  r(0,84,160,20,'#d2cbbe');r(0,84,160,2,'#f6ecd0');r(0,92,160,12,'#224a63');for(x=4;x<160;x+=9)r(x,95+(x%4),5,1,'#6093a8');
  r(22,86,7,4,'#482a10');r(23,86,5,1,'#69421c');   // eine Sandale am Rand, ihr Besitzer ist nicht wieder aufgetaucht
  for(i=0;i<7;i++){var px=Math.round(Z.zz(i+300)*150),py=10+Math.round(Z.zz(i+320)*70),pw=8+Math.round(Z.zz(i+340)*14);for(y=0;y<5;y++){var ww=pw-Math.abs(y-2)*4;for(x=(y%2)*2;x<ww;x+=4)r(px+(pw-ww)/2+x,py+y,2,1,'#d2cbbe')}}
  rand(Z)},
 'wahlwand':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,j;
  r(0,0,160,104,'#d8c499');for(i=0;i<50;i++)r(Math.round(Z.zz(i+400)*160),Math.round(Z.zz(i+460)*104),3+Math.round(Z.zz(i+520)*7),1,'#b49c6c');
  for(j=0;j<3;j++){var bx=6+j*52,by=10+(j%2)*8;r(bx,by,44,34,'#f6ecd0');r(bx,by,44,1,'#8c1a10');r(bx,by+33,44,1,'#8c1a10');
   for(y=by+5;y<by+30;y+=6)for(x=bx+3;x<bx+40;){var w=2+Math.round(Z.zz(x*7+y+j)*5);r(x,y,w,3,'#8c1a10');r(x,y+3,1,1,'#5d0b07');x+=w+2}}   // Wahlaufrufe: jeder verspricht Brot, keiner Spiele, alle lügen
  Z.linie(58,18,98,52,'#24201d',2);Z.linie(98,18,58,52,'#24201d',2);   // dieser Kandidat ist inzwischen anderweitig verhindert
  for(x=0;x<160;x+=4)r(x,72+Math.round(Z.zz(x+600)*3),4,32,'#8a7349');r(0,88,160,16,'#5a4a30');for(i=0;i<12;i++)r(Math.round(Z.zz(i+700)*150),78+Math.round(Z.zz(i+720)*20),2,6,'#5a4a30');rand(Z)},
 'latrine':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,P=Z.toene('#d2cbbe');r(0,0,160,104,'#5c5650');
  for(y=0;y<70;y+=23)for(x=-(y/23%2)*20;x<160;x+=40){r(x,y,39,22,Z.zz(x+y+800)<.5?'#a69f95':'#7f7870');r(x,y,39,1,'#d2cbbe');r(x,y+22,40,1,'#5c5650')}
  r(0,68,160,16,P.o);r(0,69,160,14,P.m);r(0,69,160,2,P.h);for(x=8;x<160;x+=30){r(x,70,10,7,'#24201d');r(x+4,77,2,6,'#24201d');r(x+1,70,8,1,'#0e0c0b')}   // hier wird Politik gemacht, sitzend
  r(0,84,160,20,'#5c5650');r(0,90,160,8,'#224a63');for(x=3;x<160;x+=8)r(x,92+(x%3),4,1,'#3c6b85');
  Z.linie(132,46,146,88,'#8c602e',2);r(128,40,9,8,'#d8ac64');r(129,41,4,2,'#f0c868');r(134,45,2,2,'#9c6a20');   // Schwamm am Stock, für alle, Fragen keine
  rand(Z)},

 // ── Schmuck (Ebene vorn) ──
 'siegelring':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,G=Z.toene('#c3a347'),hx=sx-16,hy=88;Z.faust(hx,hy);
  Z.kasten(hx+3,hy+7,7,4,G);Z.kasten(hx+5,hy+5,3,3,Z.toene('#8c1a10'));r(hx+5,hy+5,1,1,'#e05a34')},   // siegelt alles, auch Beschwerden über den Nachbarn
 'strigilis':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,E=Z.toene('#a69f95'),O=Z.toene('#955f3f'),i;
  Z.linie(sx+26,80,sx+38,92,'#482a10',1);Z.linie(sx+27,80,sx+32,93,'#482a10',1);
  for(i=0;i<12;i++){var a=i/12*6.283;r(sx+35+Math.round(Math.cos(a)*3),94+Math.round(Math.sin(a)*3),1,1,i<5?'#c8963e':'#9c6a20')}
  for(i=0;i<12;i++){var x=sx+38+i*.9,y=93+i-Math.round(i*i*.06);r(x,y,3,2,E.o);r(x,y,2,1,i<6?E.h:E.m)}   // Schaber: was er abkratzt, verkauft der Bademeister als Heilmittel
  Z.form(95,103,function(y){var w=y<97?2:5-Math.abs(y-100)*.4;return[sx+29-w,sx+29+w]},O,{glanz:1})},
 'kette-bronze':function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,B=Z.toene('#9c6a20'),M=Z.toene('#c8963e'),x,i;
  for(x=-18;x<=18;x++){var yy=80+Math.round((1-(x*x)/324)*10);r(sx+x,yy+1,1,1,B.o);r(sx+x,yy,1,1,x%2?B.l:B.d)}
  for(i=0;i<20;i++){var a=i/20*6.283;r(sx+Math.round(Math.cos(a)*4),95+Math.round(Math.sin(a)*4),2,2,M.o)}Z.form(92,98,function(y){var w=Math.sqrt(Math.max(0,9-(y-95)*(y-95)))+.5;return[sx-w,sx+w+1]},M,{glanz:1});
  r(sx-1,94,3,1,M.d);r(sx,93,1,3,M.d)}   // die letzte Münze des Vermögens, gelocht, damit sie nicht auch noch geht
};

function JSON_LADEN(){var D=null;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-buerger.json'),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-buerger.json?v='+v,false);x.send();if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}

var D=JSON_LADEN(),LISTE=[];
if(D&&D.varianten)D.varianten.forEach(function(d){var kurz=String(d.id).split(':')[1],fn=ZEICHNE[kurz];if(!fn)return;
 var v={id:d.id,stand:d.stand,feld:d.feld,anteil:d.anteil,zeichne:fn,mini:d.mini,karte:d.karte,de:d.de,witz:d.witz};if(d.wenn)v.wenn=d.wenn;LISTE.push(v);
 if(root.PORTRAIT&&typeof root.PORTRAIT.variante==='function')try{root.PORTRAIT.variante(v)}catch(e){}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});
var A={ZEICHNE:ZEICHNE,liste:LISTE};
root.PV_BUERGER=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
