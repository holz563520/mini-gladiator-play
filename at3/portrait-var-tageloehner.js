// WAS DIE DATEI TUT: Profilbild-Varianten für Tagelöhner (AT3 Schritt PV3): Arbeitskittel, Tragegurte, Sonnenbrand, Baustelle, Hafen u. a. als Zeichner für die Nahaufnahme
// (Ebenen 'hinten', 'rumpf', 'kopf', 'vorn' wie PB1), dazu die kleinen Fassungen für Minibild und Kartenfigur aus daten/portrait-var-tageloehner.json.
// Schnittstelle PV (BEWEGUNG_FAHRPLAN.md): beim Laden für jede Variante PORTRAIT.variante(v); fehlt das noch (PV0 parallel gebaut), kommt v in root.PV_WARTE.
// Daten (Anteile, Texte, kleine Fassungen) stehen nur in der JSON-Datei, hier nur das Zeichnen je 'kurz'. Kein Würfeln aus Math, kein Zustand außerhalb,
// jede Zufallszahl aus Z.zz(n) (fest je Person). Farben nur aus AT3-64; Licht und Schatten über Z.toene wie PB1. Keine gemalten Menschen oder Tiere (Regel 22).
// Kosten: nur beim ersten Bild einer Person (Ebenen werden von PB1 vorgezeichnet), je Variante einige Hundert Pixelblöcke.
(function(root){
'use strict';
var NAME='tageloehner',DATEI='daten/portrait-var-tageloehner.json';

// ── Daten laden (wie portraitbild.js den Katalog: Node über fs, im Kern synchron) ──
function daten(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,DATEI),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET',DATEI+'?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

// ── Hilfen (Maße wie PB1: Rumpfbild 160 × 104, Schultern ab Zeile 80; Kopfmaße über Z.ky) ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function zg(){return root.PORTRAIT&&root.PORTRAIT._zeichner}
// Form mit eigener Malfunktion r (für Kopfmaße), sonst Z.form
function F(Z,r,y0,y1,fn,c,o){var G=zg();if(G&&G.form)G.form(r,y0,y1,fn,Z.toene(c),o);else Z.form(y0,y1,fn,c,o)}
// Form in Doppelzeilen: halb so viele Malaufrufe, Textur wie grobes Sackleinen (für große Flächen in Hintergrund und Sackkapuze)
function F2(Z,r,y0,y1,fn,c,o){F(Z,function(x,y,w,h,col){r(x,y0+(y-y0)*2,w,h*2,col)},y0,y0+((y1-y0)>>1),function(yv){return fn(y0+(yv-y0)*2)},c,o)}
function kopfR(Z,fx){var X=fx?Z.fx:Z.x0;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function kasten(r,x,y,w,h,T){r(x-1,y-1,w+2,h+2,T.o);r(x,y,w,h,T.m);r(x,y,w,1,T.l);r(x,y,1,h,T.l);r(x+w-1,y+1,1,h-1,T.d);r(x+1,y+h-1,w-1,1,T.d)}
// Linie: flach als ein Strich je Zeile, steil als ein Punkt je Zeile (wenige Malaufrufe)
function linie(r,x0,y0,x1,y1,c,d){var dx=x1-x0,dy=y1-y0,i,n;d=d||1;
 if(Math.abs(dx)>Math.abs(dy)){n=Math.abs(Math.round(dy))+1;for(i=0;i<n;i++){var xa=x0+dx*i/n,xb=x0+dx*(i+1)/n;r(Math.min(xa,xb),y0+(dy<0?-i:i),Math.abs(xb-xa)+d,d,c)}return}
 n=Math.max(Math.abs(dy),1);for(i=0;i<=n;i++)r(x0+dx*i/n,y0+dy*i/n,d,d,c)}
// Brust im Ausschnitt (wie PB1 kleid), damit der alte Rumpf nicht durchscheint
function brust(Z,tief){var sx=Z.x0,y;for(y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;Z.r(sx-ih,y,ih*2,1,Z.haut||'#ba815a');Z.r(sx+4,y,Math.max(1,ih-4),1,Z.schatten||'#955f3f')}}
// Grundkittel (Schultern und Ausschnitt), Falten, grobe Naht
function kittel(Z,farbe,tief,o){var sx=Z.x0,T=Z.toene(farbe),i,y;brust(Z,tief);
 Z.form(80,103,function(y){var hw=schulter(y)-(o&&o.schmal||0),io=kragen(y,tief);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},farbe,{lo:.2,hi:.66});
 for(y=80;y<80+17+tief;y++){var io=kragen(y,tief);if(!io)break;Z.r(sx-io-2,y,2,1,T.m);Z.r(sx+io,y,2,1,T.d);if(y%2===0)Z.r(sx-io-2,y,1,1,T.l)}
 for(i=0;i<4;i++){var bx=sx-42+i*28,dir=bx<sx?-1:1;for(y=90;y<104;y++){var x=bx+dir*(y-90)*.35+Math.sin(y*.45+i)*1.2;if(Math.abs(x-sx)<kragen(y,tief)+3)continue;Z.r(x,y,1,1,T.d);if(y%3)Z.r(x+1,y,1,1,T.l)}}
 return T}
// dunkler Rand wie PB1 (Verlauf über Z.q, einmal je Person), damit das Gesicht vorn steht
function rand(Z){var q=Z.q,x,y;if(q&&q.createRadialGradient){var vg=q.createRadialGradient(74,44,18,80,52,104);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(8,6,4,.62)');q.fillStyle=vg;q.fillRect(0,0,160,104);return}
 for(x=0;x<160;x+=2){Z.r(x,0,1,1,'#0e0c0b');Z.r(x+1,103,1,1,'#0e0c0b')}for(y=0;y<104;y+=2){Z.r(0,y,1,1,'#0e0c0b');Z.r(159,y+1,1,1,'#0e0c0b')}}   // ohne Zeichenfläche nur ein Saum

var ZEICHNE={
 // ── Kleidung (Ebene rumpf) ──
 'flickkittel':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,T=kittel(Z,'#7e5836',0),i,
   P=[['#b49c6c',-46,88,12,9],['#536f26',18,90,10,11],['#8c602e',-14,96,13,8],['#5c5650',38,84,8,7]];
  for(i=0;i<P.length;i++){var p=P[i],x=sx+p[1]+Math.round(Z.zz(i)*4-2),y=p[2],w=p[3],h=p[4];if(y+h>104)h=104-y;kasten(Z.r,x,y,w,h,Z.toene(p[0]));
   for(var k=0;k<w;k+=3){Z.r(x+k,y-2,1,2,'#d8c499');Z.r(x+k+1,y+h,1,2,'#d8c499')}}   // große Stiche, mit Faden in einer anderen Farbe als alles andere
  for(i=0;i<5;i++){var lx=Math.round(sx-30+Z.zz(i+10)*60),ly=Math.round(86+Z.zz(i+20)*14);Z.r(lx,ly,2,1,T.o);Z.r(lx,ly+1,2,1,Z.schatten||'#955f3f')}},   // Löcher, für die keine Flicken mehr reichten
 'aermellos':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,H=Z.toene(Z.haut||'#ba815a'),y,s;
  // nackte Schultern mit Muskel, darüber ein schmaler Kittel mit ausgefranstem Armloch
  var T=kittel(Z,'#69421c',0,{schmal:20});
  for(s=-1;s<=1;s+=2)Z.form(80,103,function(y){var hw=schulter(y);return s<0?[sx-hw,sx-hw+21]:[sx+hw-21,sx+hw]},Z.haut||'#ba815a',{lo:.18,hi:.7});   // nur die Schulterstreifen
  for(s=-1;s<=1;s+=2)for(y=86;y<100;y++)Z.r(sx+s*(schulter(y)-10),y,1,1,H.d);
  for(s=-1;s<=1;s+=2)for(y=82;y<104;y+=2){var ex=sx+s*(schulter(y)-20);Z.r(ex+(s>0?0:-2),y+Math.round(Z.zz(y+s*7)),2,1,T.o);if(Z.zz(y*3+s)<.5)Z.r(ex+s*2,y,1,2,T.d)}},   // Fransen
 'hemd-offen':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,T=kittel(Z,'#a69f95',8),y,s,i;
  // Schweißrand unter dem Kragen (Ocker, gesprenkelt)
  for(y=82;y<96;y++){var io=Math.round(kragen(y,8));for(s=-1;s<=1;s+=2)for(i=2;i<8;i++){var x=sx+s*(io+i);if((x+y)%2===0&&Z.zz(x*7+y)<.7-(y-82)*.04)Z.r(x,y,1,1,'#9a7a28')}}
  // Schnürung hängt offen herunter
  for(s=-1;s<=1;s+=2){linie(Z.r,sx+s*6,90,sx+s*9,103,'#5f3d23',1);Z.r(sx+s*6,90,1,1,'#3e3934');Z.r(sx+s*5,95,1,1,'#3e3934')}
  linie(Z.r,sx-6,96,sx+2,103,'#7e5836',1)},
 'kapuzenkittel':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,T,y,x;
  // Kapuze liegt hinter dem Hals: wulstiger Rand um den Ausschnitt
  Z.form(74,79,function(y){var w=20+(y-74)*1.6;return[sx-w,sx+w,[sx-w+7,sx+w-7]]},'#3e3934',{lo:.3,hi:.7});   // nur der Ring hinter dem Hals, den Rest malt der Kittel
  T=kittel(Z,'#5c5650',2);
  for(y=80;y<93;y++){var io=kragen(y,2);if(!io)break;Z.r(sx-io-6,y,4,1,T.l);Z.r(sx+io+2,y,4,1,T.d);Z.r(sx-io-7,y,1,1,T.o);Z.r(sx+io+6,y,1,1,T.o)}
  for(x=-12;x<=12;x+=4)Z.r(sx+x,94+Math.round(Z.zz(x+50)),2,1,'#7f7870')},   // Kordel der Kapuze, längst ohne Knoten

 // ── Tracht (Ebene rumpf, über der Kleidung) ──
 'tragegurt':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,L=Z.toene('#5f3d23'),y,i;
  // Sack auf der rechten Schulter (vom Betrachter rechts), Gurt quer zur linken Hüfte
  Z.form(60,86,function(y){var u=(y-73)/13.5,w=19*Math.sqrt(Math.max(0,1-u*u));return w>1?[sx+52-w,sx+52+w]:null},'#b49c6c',{glanz:1,lo:.25,hi:.7});
  var S=Z.toene('#b49c6c');for(y=64;y<84;y+=3)for(i=-14;i<15;i+=4)Z.r(sx+52+i+(y%2?2:0),y,1,1,S.d);
  Z.r(sx+44,70,2,5,'#5f3d23');Z.r(sx+46,70,4,1,'#5f3d23');Z.r(sx+46,72,3,1,'#5f3d23');Z.r(sx+52,70,1,5,'#5f3d23');Z.r(sx+55,70,1,5,'#5f3d23');Z.r(sx+53,72,2,1,'#5f3d23');   // Stempel „FH“, Herkunft verschwiegen
  for(y=80;y<104;y++){var x=Math.round(sx+40-(y-80)*3.2);Z.r(x-1,y,8,1,L.o);Z.r(x,y,6,1,L.m);Z.r(x,y,1,1,L.l);Z.r(x+5,y,1,1,L.d)}
  kasten(Z.r,sx+6,90,8,7,Z.toene('#7f7870'));Z.r(sx+8,92,4,3,'#3e3934')},   // Schnalle
 'joch':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,s,y;
  Z.form(74,81,function(y){return[sx-80,sx+80]},'#8c602e',{glanz:1,unten:1,lo:.2,hi:.75});
  for(s=-1;s<=1;s+=2){Z.r(sx+s*40-1,73,3,2,'#482a10');var ex=sx+s*72;linie(Z.r,ex,80,ex+s*2,104,'#5a4a30',2);linie(Z.r,ex,80,ex+s*2,104,'#b49c6c',1);
   for(y=86;y<104;y+=5)Z.r(ex+s*Math.round((y-80)/12),y,2,1,'#8a7349')}   // Stricke, gedreht
  Z.r(sx-24,77,6,1,'#482a10');Z.r(sx+30,76,4,1,'#482a10')},   // Kerben: hier hat schon einer vorher getragen
 'tragepolster':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,P=Z.toene('#8a7349'),y;
  linie(Z.r,sx-44,88,sx+40,104,'#482a10',2);linie(Z.r,sx-44,87,sx+40,103,'#69421c',1);
  Z.form(72,92,function(y){var u=(y-82)/10.5,w=20*Math.sqrt(Math.max(0,1-u*u));return w>1?[sx-56-w,sx-56+w]:null},'#8a7349',{lo:.25,hi:.7,unten:1});
  for(y=76;y<90;y+=4)linie(Z.r,sx-72,y,sx-42,y+1,P.d,1);for(y=78;y<90;y+=4)Z.r(sx-66+(y%8),y,3,1,P.l)},

 // ── Spuren (kommen dazu) ──
 'sonnenbrand':function(Z){var x,y,s;
  if(Z.ebene==='kopf'){var R=kopfR(Z,true);
   for(y=37;y<45;y++)for(x=-3;x<3;x++)if((x+y)%2===0||y>39&&y<43)R(x,y,1,1,'#b8351f');   // Nase leuchtet
   for(s=-1;s<=1;s+=2)for(y=34;y<43;y++)for(x=0;x<10;x++){var dx=(x-4.5)/5,dy=(y-38.5)/4.5;if(dx*dx+dy*dy<1&&(x+y)%2===0)R(s<0?-21+x:12+x,y,1,1,'#e05a34')}
   for(var i=0;i<7;i++)R(-16+Math.round(Z.zz(i+300)*30),4+Math.round(Z.zz(i+310)*10),2,1,i%2?'#f4c8a0':'#d9a47b')}   // Haut schält sich auf der Stirn
  if(Z.ebene==='rumpf'){var sx=Z.x0;for(y=80;y<86;y++){var io=Math.round(kragen(y,0))-2;for(x=-io;x<io;x++)if((x+y)%2===0)Z.r(sx+x,y,1,1,'#b8351f')}}},
 'schweiss':function(Z){var i,y,s;
  if(Z.ebene==='kopf'){var R=kopfR(Z,true);
   for(i=0;i<6;i++){var x=-22+Math.round(Z.zz(i+400)*44),yy=6+Math.round(Z.zz(i+410)*12);if(i>3){x=i===4?-29:27;yy=20+Math.round(Z.zz(i)*6)}
    R(x,yy,1,1,'#8ec0cc');R(x,yy+1,1,1,'#6093a8');R(x,yy+2,1,1,'#3c6b85')}}   // Perlen auf Stirn und Schläfen
  if(Z.ebene==='rumpf'){var sx=Z.x0,T=Z.toene(Z.aus&&Z.aus.tuch||'#7e5836');
   for(y=81;y<94;y++)for(s=-1;s<=1;s+=2){var io=Math.round(kragen(y,0));for(i=2;i<10;i++){var x2=sx+s*(io+i);if((x2+y)%2===0&&i<10-(y-81)*.5)Z.r(x2,y,1,1,T.o)}}}},
 'kalkstaub':function(Z){var i;
  if(Z.ebene==='rumpf'){var sx=Z.x0;for(i=0;i<46;i++){var s=i%2?1:-1,x=sx+s*(26+Math.round(Z.zz(i+500)*52)),y=80+Math.round(Z.zz(i+520)*12);if(Math.abs(x-sx)<schulter(y)-1)Z.r(x,y,1+(i%4===0?1:0),1,i%3?'#d2cbbe':'#f6ecd0')}}
  if(Z.ebene==='kopf'){var R=kopfR(Z,true);for(i=0;i<22;i++)R(-24+Math.round(Z.zz(i+540)*48),-8+Math.round(Z.zz(i+560)*14),1,1,i%2?'#d2cbbe':'#f6ecd0');
   for(i=0;i<5;i++){R(-20+i*2,22,1,1,'#d2cbbe');R(11+i*2,22,1,1,'#d2cbbe')}   // Brauen grau gepudert
   R(10,40,4,2,'#a69f95')}},   // Wischer an der Wange

 // ── Hintergrund (Ebene hinten, 160 × 104) ──
 'baustelle':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,c;
  r(0,0,160,104,'#6093a8');r(0,0,160,22,'#8ec0cc');for(x=0;x<160;x+=4)r(x+(x%8?2:0),22,2,2,'#8ec0cc');   // Himmel, Übergang im Schachbrett
  // halbe Mauer mit treppiger Oberkante
  for(x=0;x<160;x+=16){var top=56+Math.round(Z.zz(x+600)*3)*6;r(x,top,16,104-top,'#955f3f');for(y=top;y<104;y+=6){r(x,y,16,1,'#ba815a');r(x,y+5,16,1,'#3e2016');r(x+((y/6)%2?7:15),y,1,5,'#3e2016');
    if(Z.zz(x*5+y)<.25)r(x+((y/6)%2?8:0),y+1,7,4,'#6c3f28')}}   // Fugen durchgehend, ab und zu ein dunkler Ziegel
  r(22,66,2,10,'#7f7870');r(18,64,9,3,'#a69f95');   // vergessene Kelle in der Fuge
  // Gerüst: zwei Stangen, Brett, Strebe (Holz mit Licht links)
  for(i=0;i<2;i++){x=i?140:12;r(x-1,0,6,104,'#2a180a');r(x,0,4,104,'#8c602e');r(x,0,1,104,'#b18346');r(x+3,0,1,104,'#69421c');for(y=36;y<46;y+=3)r(x-1,y,6,1,'#5a4a30')}
  r(0,44,160,6,'#2a180a');r(0,45,160,4,'#8c602e');r(0,45,160,1,'#b18346');for(x=8;x<160;x+=31)r(x,46,2,2,'#482a10');
  for(y=50;y<104;y+=2){x=16+Math.round((y-50)*.45);r(x,y,4,2,'#69421c');r(x,y,1,2,'#b18346')}   // Strebe
  // Seilzug mit Eimer, rechts
  kasten(r,124,2,8,6,Z.toene('#69421c'));r(127,8,1,22,'#d8c499');Z.form(30,40,function(y){var w=6-(y-30)*.2;return[128-w,128+w]},'#69421c',{unten:1,lo:.25,hi:.7});r(122,31,13,1,'#a69f95');
  rand(Z)},
 'hafen':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i;
  r(0,0,160,44,'#8ec0cc');for(x=0;x<160;x+=4)r(x+(x%8?2:0),32,2,12,'#6093a8');r(0,40,160,4,'#6093a8');
  // Mast und Rah in der Ferne, Segel gerefft
  r(30,6,1,38,'#3e3934');r(22,12,17,1,'#3e3934');r(23,13,15,2,'#d2cbbe');r(24,15,12,1,'#a69f95');linie(r,31,7,45,40,'#5c5650',1);
  // Wasser mit Wellen
  r(0,44,160,38,'#224a63');for(i=0;i<24;i++){x=Math.round(Z.zz(i+700)*156);y=46+Math.round(Z.zz(i+720)*32);r(x,y,3+(i%3),1,i%2?'#3c6b85':'#6093a8')}
  r(0,44,160,1,'#3c6b85');
  // Steg aus Planken
  for(y=82;y<104;y+=5){r(0,y,160,5,'#69421c');r(0,y,160,1,'#8c602e');r(0,y+4,160,1,'#2a180a');for(x=Math.round(Z.zz(y)*30);x<160;x+=37)r(x,y+1,1,3,'#482a10')}
  // Poller
  for(i=0;i<2;i++){x=i?142:6;kasten(r,x,64,10,20,Z.toene('#482a10'));kasten(r,x-1,62,12,3,Z.toene('#69421c'));linie(r,x,68,x+10,72,'#8a7349',2)}
  // Kistenstapel rechts mit Brandstempel
  kasten(r,116,66,20,16,Z.toene('#8c602e'));kasten(r,124,50,18,15,Z.toene('#b18346'));for(i=0;i<3;i++){r(119+i*6,70,1,9,'#69421c')}r(129,55,2,6,'#2a180a');r(131,55,4,1,'#2a180a');r(131,58,3,1,'#2a180a');
  // aufgeschossenes Tau links
  for(i=0;i<2;i++)for(var u=0;u<24;u++){var an=u/24*6.283;r(26+Math.round(Math.cos(an)*(11-i*4)),92+Math.round(Math.sin(an)*(4-i*2)),3,1,(u+i*5)%4<2?'#b49c6c':'#8a7349')}
  rand(Z)},
 'lagerhaus':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i;
  for(x=0,i=0;x<160;i++){var bw=Math.min(160-x,12+Math.floor(Z.zz(i+800)*8));r(x,0,bw,104,i%2?'#482a10':'#2a180a');r(x,0,1,104,'#24140a');r(x+bw-2,0,1,104,'#5f3d23');x+=bw}
  // Balken mit Kreidestrichen (hören mittendrin auf, der Zähler ist umgefallen)
  Z.form(14,22,function(){return[0,160]},'#69421c',{glanz:1,unten:1});for(i=0;i<11;i++)r(10+i*4,16,1,5,'#d2cbbe');for(x=8;x<54;x+=3)r(x,20-Math.round((x-8)*.087),2,1,'#d2cbbe');for(i=0;i<4;i++)r(118+i*4,16,1,5,'#d2cbbe');
  // Sackstapel links und rechts
  var sack=function(cx,cy){F2(Z,r,cy-7,cy+7,function(yy){var u=(yy-cy)/7.5,w=14*Math.sqrt(Math.max(0,1-u*u*u*u));return[cx-w,cx+w]},'#b49c6c',{lo:.25,hi:.7});r(cx-3,cy-2,6,1,'#5f3d23');r(cx-1,cy,2,2,'#5f3d23');r(cx+11,cy-8,3,3,'#8a7349');r(cx+12,cy-9,1,1,'#d8c499')};   // Zipfel mit Schnur
  var L=[[14,76],[146,76],[26,61],[134,61]];for(i=0;i<L.length;i++)sack(L[i][0],L[i][1]);
  for(i=0;i<16;i++)r(56+Math.round(Z.zz(i+840)*48),30+Math.round(Z.zz(i+880)*50),1,1,'#8a7349');   // Mehlstaub in der Luft
  rand(Z)},

 // ── Kopfbedeckung (Ebene kopf) ──
 'schweisstuch':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z),x,T=Z.toene('#a69f95');
  for(x=-24;x<24;x++){R(x,13,1,1,Z.schatten||'#955f3f');if(x%2)R(x,14,1,1,Z.schatten||'#955f3f')}
  F(Z,R,7,13,function(y){return[-31,31]},'#a69f95',{unten:1,lo:.2,hi:.72});for(x=-28;x<28;x+=5)R(x,9+(x%2?1:0),3,1,T.d);
  F(Z,R,12,26,function(y){return[29+(y-12)*.12,33+(y-12)*.18]},'#7f7870',{unten:1});F(Z,R,12,21,function(y){return[33+(y-12)*.25,36+(y-12)*.3]},'#a69f95',{unten:1});kasten(R,28,7,6,6,T);
  for(x=-20;x<20;x+=7)R(x,11,2,1,'#7f7870')},   // Schweißränder, Jahresringe des Tuchs
 'sackkapuze':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z),y,T=Z.toene('#8a7349');
  F2(Z,R,-22,62,function(y){var aw=y<6?Math.max(2,37*(y+22)/28):37+(y>45?(y-45)*.5:0),iw=y<4?0:y<12?(y-4)*3.3:y<58?27:Math.max(0,27-(y-58)*2);return[-aw,aw,iw>1?[-iw,iw]:null]},'#8a7349',{lo:.2,hi:.62});
  for(y=-12;y<60;y+=5)for(var x=-33;x<34;x+=6){if(y>4&&Math.abs(x)<29)continue;R(x+(y%2?3:0),y,2,1,T.d)}
  R(-28,6,1,52,T.o);R(27,6,1,52,T.o);
  R(-34,30,1,5,'#5f3d23');R(-33,30,2,1,'#5f3d23');R(-33,32,2,1,'#5f3d23');R(-30,30,1,5,'#5f3d23');R(-30,34,2,1,'#5f3d23')},   // „FL“ wie Mehl, nur rückwärts gefaltet
 'strohhut-kaputt':function(Z){if(Z.ebene!=='kopf')return;var R=kopfR(Z),x,i;
  for(x=-25;x<25;x++){R(x,11,1,1,Z.schatten||'#955f3f');if((x+11)%2)R(x,12,1,1,Z.schatten||'#955f3f')}
  F(Z,R,-16,8,function(y){var u=(8-y)/25,w=21*Math.sqrt(Math.max(0,1-u*u));return[-w,w,y>-10&&y<-4?[-7,-1]:null]},'#d8c499',{glanz:1});
  F(Z,R,6,10,function(y){return[-31,31,[17,24]]},'#c3a347',{lo:.25,hi:.75});   // Loch in der Krone, Stück aus der Krempe
  for(x=-29;x<31;x+=5)if(x<16||x>25)R(x,10,2,2,'#9a7a28');
  for(i=0;i<7;i++){var sx=-30+Math.round(Z.zz(i+900)*60);if(sx>15&&sx<26)continue;linie(R,sx,9,sx+Math.round(Z.zz(i+910)*6-3),12+Math.round(Z.zz(i+920)*4),'#e8cc70',1)}
  linie(R,-6,-8,-9,-14,'#e8cc70',1);linie(R,-3,-9,-1,-15,'#e8cc70',1);
  for(x=-18;x<20;x+=3)R(x,2+(x%2?0:1),1,1,'#9a7a28')},

 // ── Schmuck (Ebene vorn) ──
 'lohnmarke':function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,x,i,T=Z.toene('#b18346');
  for(x=-18;x<=18;x++){var yy=80+Math.round((1-(x*x)/324)*8);Z.r(sx+x,yy+1,1,1,'#24140a');Z.r(sx+x,yy,1,1,x%2?'#69421c':'#482a10')}
  kasten(Z.r,sx-4,88,8,11,T);for(i=0;i<3;i++)Z.r(sx-4,90+i*3,3,1,T.o);Z.r(sx+1,92,2,2,'#3e2016');Z.r(sx-1,87,2,1,'#24140a')},   // drei Kerben, ein Brandfleck
 'blechmarke':function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,T=Z.toene('#a69f95'),x0=sx-36,y0=87;
  kasten(Z.r,x0,y0,10,10,T);Z.r(x0+1,y0+1,2,1,T.h);
  Z.r(x0+2,y0+3,1,4,'#3e3934');Z.r(x0+4,y0+3,1,4,'#3e3934');Z.r(x0+6,y0+3,1,4,'#3e3934');Z.r(x0+7,y0+3,1,4,'#3e3934');   // eingeschlagene Nummer, verwischt
  linie(Z.r,x0+5,y0-3,x0+8,y0-1,'#7f7870',1)}   // Nadel
};

// ── Anmelden ──
var DAT=daten(),LISTE=[];
function melde(v){var P=root.PORTRAIT;if(P&&typeof P.variante==='function'){try{P.variante(v)}catch(e){}}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)}
if(DAT&&DAT.varianten)DAT.varianten.forEach(function(d){if(!ZEICHNE[d.kurz])return;
 var v={id:NAME+':'+d.kurz,stand:DAT.stand||[NAME],feld:d.feld,anteil:d.anteil,wenn:d.wenn||null,zeichne:ZEICHNE[d.kurz],mini:d.mini,karte:d.karte,de:d.de,witz:d.witz};
 LISTE.push(v);melde(v)});

var A={NAME:NAME,varianten:LISTE,ZEICHNE:ZEICHNE,daten:DAT};
root.PV_TAGELOEHNER=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
