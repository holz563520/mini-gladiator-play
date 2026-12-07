// WAS DIE DATEI TUT: PV1 Profilbild-Varianten für Sklaven und Gladiatoren (BEWEGUNG_FAHRPLAN.md, Schnittstelle PV): Kerkerzelle, Arenatunnel, Sklavenmarkt, Übungshof,
// Brustriemen, Einschultertunika, Kerkerdecke, Lederhaube, Blutbinde, Handketten, Schuldentafel, Fluchtmarke, Brandzeichen, Arenanarben, Arenasand, zwei Kleidfarben.
// Daten (Feld, Anteil, wenn, Minibild, Kartenfigur, Notiz) in daten/portrait-var-sklave.json, hier nur die Zeichner. Meldet jede Variante bei PORTRAIT.variante an
// (fehlt PORTRAIT noch: root.PV_WARTE). Zeichnet je Ebene (hinten 160 × 104, rumpf, kopf, vorn) mit dem PB1-Werkzeug; kein Würfeln, kein Zustand außerhalb.
// Fest je Person über Z.zz (Kennung), keine Wirkung auf Werte oder Kämpfe. Fehlt die Datendatei, meldet sich nichts an (Bild wie ohne PV1).
(function(root){
'use strict';
var NAME='sklave';

// ── Daten laden (Node: Datei; Kern und Seite: Anfrage wie portraitbild.js) ──
function daten(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-'+NAME+'.json'),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-'+NAME+'.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

// ── kleine Hilfen (falls eine Ebene das PB1-Werkzeug nicht mitbringt) ──
function hex(c,f){return/^#[0-9a-f]{6}$/i.test(c||'')?c:f}
function mix(a,b,k){function p(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}var x=p(a),y=p(b);return'#'+x.map(function(v,i){return Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')}).join('')}
function toene(c){c=hex(c,'#8a8370');return{o:mix(c,'#140c08',.6),d:mix(c,'#1c1410',.3),m:c,l:mix(c,'#fff4dc',.2),h:mix(c,'#fffaf0',.45)}}
function T(Z,c){return Z.toene?Z.toene(c):toene(c)}
function zz(Z,n){if(Z.zz)return Z.zz(3000+n);var h=(Z.aus&&Z.aus.h|0)^Math.imul(n+7,0x9e3779b1);h=Math.imul(h^h>>>16,0x7feb352d);h=Math.imul(h^h>>>15,0x846ca68b);return((h^h>>>16)>>>0)/4294967296}
// Form im Kopfmaß (x um die Kopfmitte, y wie face-shots.js head); fx = Gesichtsmitte statt Kopfmitte
function KF(Z,y0,y1,fn,Tn,o,fx){var X=fx?Z.fx:Z.x0,d=Z.ky(0);Z.form(Z.ky(y0),Z.ky(y1),function(Y){var s=fn(Y-d);return s&&[X+s[0],X+s[1],s[2]?[X+s[2][0],X+s[2][1]]:null]},Tn,o)}
function KR(Z,fx){var X=fx?Z.fx:Z.x0;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
// Mini-Schrift 3 × 5 für die Tafeln
var GLYPH={C:'111100100100111',X:'101101010101101',I:'010010010010010',V:'101101101101010',Z:'111001010100111',N:'101111111111101',S:'111100111001111',F:'111100110100100','+':'000010111010000',L:'100100100100111'};
function schrift(r,x,y,s,c){for(var i=0;i<s.length;i++){var g=GLYPH[s[i]];if(g)for(var k=0;k<15;k++)if(g[k]==='1')r(x+i*4+k%3,y+(k/3|0),1,1,c)}}
// nackter Oberkörper (Haut mit Licht links, Brustlinie)
function brust(Z,links){var sx=Z.x0,H=T(Z,Z.haut||'#c19169'),y;Z.form(80,103,function(y){return[links?Math.max(sx-schulter(y),links(y)):sx-schulter(y),sx+schulter(y)]},H,{lo:.22,hi:.68});
 for(var s=links?1:-1;s<=1;s+=2)for(var x=4;x<28;x+=2){y=93+Math.round(Math.pow((x-16)/12,2)*3);Z.r(sx+s*x,y,2,1,H.d);Z.r(sx+s*x,y-1,1,1,H.l)}
 for(y=84;y<104;y+=2)Z.r(sx,y,1,1,H.d)}

// ── Zeichner je Variante ──
var ZEICHNE={
 // Hintergründe: nur Ebene „hinten“, ganzes Bild 160 × 104, nur Z.r
 'sklave:zellengitter':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,n=0;r(0,0,160,104,'#24201d');
  for(y=0;y<104;y+=12)for(x=-((y/12)%2)*10;x<160;x+=20){r(x,y,19,11,zz(Z,n++)<.5?'#3e3934':'#2f2a26');r(x,y,19,1,'#5c5650');r(x,y+11,20,1,'#0e0c0b')}
  for(i=0;i<9;i++){x=Math.round(zz(Z,200+i)*156);for(y=0;y<10+zz(Z,220+i)*30;y+=2)r(x,y,1,2,'#172907')}   // Feuchtigkeit rinnt die Fugen herab
  for(x=4;x<160;x+=17){r(x,0,4,104,'#0e0c0b');r(x+1,0,2,104,'#5c5650');r(x+1,0,1,104,'#7f7870');for(i=0;i<3;i++)r(x+1,Math.round(zz(Z,300+x+i)*100),2,2+Math.round(zz(Z,400+x+i)*3),'#6c3f28')}
  for(var q=0;q<2;q++){y=q?84:12;r(0,y,160,6,'#0e0c0b');r(0,y+1,160,4,'#3e3934');r(0,y+1,160,1,'#5c5650');for(x=5;x<160;x+=17){r(x,y+2,2,2,'#a69f95');r(x+1,y+3,1,1,'#3e3934')}}
  r(131,44,13,15,'#0e0c0b');r(132,45,11,13,'#3e3934');r(132,45,11,1,'#5c5650');r(136,49,3,3,'#0e0c0b');r(137,52,1,3,'#0e0c0b');   // Schloss
  r(10,95,16,1,'#24140a');r(9,96,18,4,'#24140a');r(10,96,16,3,'#5f3d23');r(10,96,16,1,'#7e5836');r(11,97,14,1,'#2a180a')},   // leerer Napf
 'sklave:arenatunnel':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,k,cx=112;r(0,0,160,104,'#0e0c0b');
  var RING=['#24201d','#2f2a26','#3e3934','#4d4842','#5c5650','#7f7870'];
  for(k=5;k>=0;k--){var hw=26+k*13,top=20-k*7;for(y=Math.max(0,top);y<104;y+=2){var u=y<top+hw*.8?(top+hw*.8-y)/(hw*.8):0,w=Math.round(hw*Math.sqrt(Math.max(0,1-u*u)));r(cx-w,y,w*2,2,RING[5-k]);
    if(k&&(y+k*4)%10===0)r(cx-w,y,w*2,1,'#0e0c0b')}}   // Fugen der Tunnelringe
  // Öffnung: Himmel, leere Ränge, Sand
  for(y=20;y<104;y+=y<44?1:2){var u2=y<41?(41-y)/21:0,w2=Math.round(26*Math.sqrt(Math.max(0,1-u2*u2)));if(w2<1)continue;r(cx-w2,y,w2*2,y<44?1:2,y<44?'#f6ecd0':y<62?((y>>2)%2?'#a69f95':'#d2cbbe'):'#d8c499')}
  for(x=cx-24;x<cx+24;x+=5)r(x,62+Math.round(zz(Z,x)*3),2,1,'#b49c6c');for(x=cx-26;x<cx+26;x+=3)r(x,61,1,1,'#7f7870');
  for(x=cx-24;x<=cx+22;x+=6)r(x,20,2,13,'#2a180a');for(y=22;y<33;y+=4)r(cx-26,y,52,2,'#482a10');for(x=cx-24;x<=cx+22;x+=6)r(x,33,2,3,'#0e0c0b');   // Fallgitter, halb oben, Spitzen unten
  for(y=64;y<104;y++){var s=Math.round((y-64)*1.1);r(cx-24-s,y,4,1,'#3e3934');r(cx+20+s,y,4,1,'#3e3934')}r(cx-60,103,120,1,'#5c5650')},
 'sklave:sklavenmarkt':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i;r(0,0,160,104,'#a69f95');
  for(i=0;i<40;i++)r(Math.round(zz(Z,i)*156),Math.round(zz(Z,i+50)*80),3+Math.round(zz(Z,i+100)*6),1,zz(Z,i+150)<.5?'#d2cbbe':'#7f7870');
  for(x=0;x<160;x+=14){var c=(x/14)%2?'#d8c499':'#8c1a10';r(x,0,14,13,c);r(x,0,14,1,mix(c,'#ffffff',.15));for(i=0;i<14;i+=2)r(x+i,13,2,1+Math.round(zz(Z,300+x+i)*3),c)}   // Sonnensegel, ausgefranst
  r(0,13,160,1,'#5d0b07');
  r(27,18,2,2,'#5c5650');for(i=0;i<9;i++){r(28-i*1.6,20+i,1,1,'#482a10');r(29+i*1.6,20+i,1,1,'#482a10')}
  r(8,28,42,26,'#24140a');r(9,29,40,24,'#8c602e');r(9,29,40,1,'#b18346');r(9,29,1,24,'#b18346');r(48,30,1,23,'#482a10');
  schrift(r,15,33,'XII','#24140a');for(i=0;i<16;i++)r(13+i,37-Math.round(i*.3),1,1,'#8c1a10');schrift(r,18,42,'IX','#24140a');schrift(r,30,42,'+','#8c1a10');   // runtergehandelt
  for(y=84;y<104;y++)r(0,y,160,1,(y-84)%5===0?'#2a180a':'#69421c');for(x=0;x<160;x+=23){r(x,84,1,20,'#2a180a');r(x+3,86,1,1,'#a69f95')}r(0,84,160,1,'#8c602e');
  for(i=0;i<3;i++){for(x=0;x<22-i*5;x++){r(124+i*2+x,99-i*3,1,2,'#b49c6c');if(x%3===0)r(124+i*2+x,99-i*3,1,1,'#5a4a30')}}},   // Seilrolle auf dem Podest
 'sklave:ludus-palus':function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i;r(0,0,160,66,'#b49c6c');
  for(i=0;i<30;i++)r(Math.round(zz(Z,i)*156),12+Math.round(zz(Z,i+40)*50),4+Math.round(zz(Z,i+80)*7),1,zz(Z,i+120)<.5?'#d8c499':'#8a7349');
  for(x=0;x<160;x+=9){r(x,0,8,9,'#955f3f');r(x,0,8,1,'#ba815a');r(x+8,0,1,9,'#3e2016');r(x+1,9,6,1+Math.round(zz(Z,200+x)*2),'#6c3f28')}r(Math.round(zz(Z,250)*140)+4,0,8,10,'#b49c6c');   // Ziegel fehlt
  for(i=0;i<3;i++){x=40+i*37;for(y=14;y<30+i*6;y++)r(x+Math.round(Math.sin(y*.7+i)*1.5),y,1,1,'#5a4a30')}   // Risse
  r(0,66,160,38,'#d8c499');for(i=0;i<70;i++)r(Math.round(zz(Z,300+i)*159),67+Math.round(zz(Z,380+i)*36),1,1,zz(Z,460+i)<.6?'#b49c6c':'#f6ecd0');r(0,66,160,1,'#8a7349');
  r(12,24,13,58,'#24140a');r(13,25,4,56,'#9e774f');r(17,25,4,56,'#7e5836');r(21,25,3,56,'#5f3d23');r(16,20,2,6,'#24140a');r(20,22,2,4,'#24140a');
  for(i=0;i<9;i++){y=30+Math.round(zz(Z,600+i)*44);r(13,y,9,1,'#d8ac64');r(14,y+1,6,1,'#5f3d23')}   // Hiebe, alle gegen denselben Feind
  r(116,40,40,3,'#482a10');r(116,62,40,3,'#482a10');r(118,40,2,40,'#2a180a');r(152,40,2,40,'#2a180a');
  for(i=0;i<4;i++){x=123+i*8;r(x,30,4,46,'#24140a');r(x+1,31,2,44,'#c09a6c');r(x-2,48,8,2,'#5f3d23');r(x+1,76,2,4,'#69421c')}},

 // Kleidung (rumpf): ersetzt das Kleid ganz, darum Haut selbst malen
 'sklave:riemen':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,r=Z.r,y,i;brust(Z);
  var L=T(Z,'#5f3d23'),B=T(Z,'#9a7a28'),E=T(Z,'#7e5836');
  for(y=80;y<104;y++){var x0=Math.round(sx+26-(y-80)*2.7);r(x0,y,8,1,L.o);r(x0+1,y,3,1,L.l);r(x0+4,y,3,1,L.d)}for(y=83;y<103;y+=5)Z.kasten(sx+28-(y-80)*2.7,y,2,2,'#a69f95');
  Z.form(71,97,function(y){var xl=sx-68+Math.max(0,y-90)*1.5,xr=y<82?sx-36-(82-y)*2.9:sx-36;return xr-xl<2?null:[xl,xr]},B,{glanz:1,unten:1});
  for(y=78;y<96;y+=5)Z.linie(sx-66+Math.max(0,y-90)*1.5,y,y<82?sx-38-(82-y)*2.9:sx-38,y,B.d,1);   // Schulterschild mit Rillen
  for(i=0;i<5;i++){var y0=82+i*4,e=schulter(y0+2);Z.kasten(sx+e-14,y0,16,3,i%2?E:L)}},   // Armschutz in Lagen
 'sklave:exomis':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,r=Z.r,A=Z.aus,y,x,xr=function(y){return Math.min(sx+schulter(y),sx-12+(y-80)*3.6)};brust(Z,function(y){return xr(y)-2});
  var C=T(Z,hex(A&&A.tuch,'#8a7349'));
  Z.form(78,103,function(y){var l=sx-schulter(Math.max(80,y))-(y<80?0:0);return y<80?[sx-34,sx-14]:[l,xr(y)]},C,{lo:.2,hi:.66});
  for(y=84;y<104;y+=4)for(x=sx-78;x<xr(y)-2;x+=7)r(x+(y%8?3:0),y,2,1,C.d);   // grobes Gewebe
  for(y=80;y<104;y++){var e=xr(y);r(e,y,1,1,C.o);if(zz(Z,y)<.5)r(e+1,y,1+Math.round(zz(Z,y+40)*2),1,C.m)}   // Saum franst aus
  Z.kasten(sx-26,79,6,4,T(Z,'#69421c'));r(sx-27,83,2,5,'#482a10')},   // Knoten auf der Schulter
 'sklave:kerkerdecke':function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,r=Z.r,y,x,i;var W=T(Z,'#5c5650'),S=T(Z,'#7f7870');
  for(y=80;y<104;y++){var ih=kragen(y,-4)*.8;if(!ih)break;r(sx-ih,y,ih*2,1,Z.haut||'#c19169')}
  Z.form(78,103,function(y){var hw=Math.min(88,schulter(Math.max(80,y))+4),io=kragen(y,-4)*.8;return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},W,{lo:.22,hi:.7});
  for(y=88;y<104;y+=9)Z.form(y,y+2,function(yy){var hw=Math.min(88,schulter(yy)+4);return[sx-hw,sx+hw]},S);
  for(i=0;i<5;i++){x=Math.round(sx-50+zz(Z,i)*100);y=Math.round(86+zz(Z,i+10)*14);if(Math.abs(x-sx)<14)x+=30;r(x-1,y-1,5,4,W.o);r(x,y,3,2,'#0e0c0b')}   // Mottenlöcher
  Z.kasten(sx+22,91,9,8,T(Z,'#8c1a10'));for(i=0;i<5;i++)r(sx+21+i*2,90,1,1,'#d8c499');
  for(x=-60;x<60;x+=3)r(sx+x,103,1,1,W.o)},

 // Kopfbedeckungen (kopf, Kopfmaß)
 'sklave:lederhaube':function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z),L=T(Z,'#5f3d23'),D=T(Z,'#3e2016'),x,y;
  R(-24,11,48,1,Z.schatten||'#875e43');
  KF(Z,-8,10,function(y){var u=(10-y)/19,w=31*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},L,{glanz:1});
  for(var s=-1;s<=1;s+=2){Z.kasten(Z.x0+(s<0?-35:25),Z.ky(8),10,28,L);Z.r(Z.x0+(s<0?-34:26),Z.ky(36),8,2,L.d)}
  for(y=-7;y<10;y++)R(0,y,1,1,D.o);for(y=-4;y<9;y+=3){R(-2,y,1,1,'#d8ac64');R(2,y+1,1,1,'#d8ac64')}   // Naht mit Schnur
  for(s=-1;s<=1;s+=2){Z.linie(Z.x0+s*30,Z.ky(40),Z.x0+s*10,Z.ky(62),'#24140a',1);R(s*29-1,36,3,3,'#a69f95')}R(-10,62,21,1,'#24140a')},
 'sklave:blutbinde':function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z),W=T(Z,'#d2cbbe'),x,i;
  KF(Z,6,14,function(y){return[-32,32]},W,{unten:1});for(x=-28;x<30;x+=7)Z.linie(Z.x0+x,Z.ky(6),Z.x0+x+4,Z.ky(14),W.d,1);
  for(i=0;i<12;i++){var bx=-22+Math.round(zz(Z,i)*14),by=7+Math.round(zz(Z,i+30)*6);R(bx,by,2,1,i%3?'#8c1a10':'#5d0b07')}R(-16,13,2,3,'#8c1a10');R(-15,16,1,2,'#5d0b07');   // es tropft noch
  Z.kasten(Z.x0+31,Z.ky(9),5,5,W);Z.linie(Z.x0+33,Z.ky(13),Z.x0+36,Z.ky(30),W.o,3);Z.linie(Z.x0+34,Z.ky(13),Z.x0+37,Z.ky(29),W.m,1);Z.linie(Z.x0+36,Z.ky(13),Z.x0+42,Z.ky(25),W.o,3);Z.linie(Z.x0+37,Z.ky(13),Z.x0+42,Z.ky(24),W.l,1)},

 // Schmuck
 'sklave:handketten':function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,r=Z.r,I=T(Z,'#5c5650'),i,x,y;
  for(i=0;i<26;i++){x=Math.round(sx-46+i*3.6);y=Math.round(78+i*1.05+Math.sin(i*.25)*2);if(i%2){r(x-1,y-1,5,4,I.o);r(x,y,3,2,I.m);r(x,y,1,1,I.h)}else{r(x,y-2,3,6,I.o);r(x+1,y-1,1,4,I.l)}}   // Glieder abwechselnd quer und hochkant
  x=sx+48;y=106-14;Z.kasten(x-6,y-4,4,7,I);Z.kasten(x+3,y-4,4,7,I);r(x-6,y-6,13,3,I.o);r(x-5,y-5,11,1,I.l);r(x-2,y-1,4,2,'#0e0c0b');r(x+6,y+3,2,2,'#6c3f28')},   // offene Schelle, Rost am Scharnier
 'sklave:schuldentafel':function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,r=Z.r,H=T(Z,'#8c602e');
  Z.linie(sx-11,79,sx-18,87,'#482a10',1);Z.linie(sx+11,79,sx+18,87,'#482a10',1);Z.kasten(sx-22,87,44,16,H);
  for(var i=0;i<6;i++)r(sx-20+Math.round(zz(Z,i)*40),88+Math.round(zz(Z,i+9)*13),2+Math.round(zz(Z,i+18)*3),1,H.d);   // Maserung, Kratzer
  schrift(r,sx-12,89,'CCCXII','#24140a');schrift(r,sx-10,96,'+ZINS','#5d0b07')},
 'sklave:fluchtmarke':function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z),E=T(Z,'#3e3934'),B=T(Z,'#9a7a28'),a;
  KF(Z,68,71,function(y){return[-16,16]},E,{unten:1,glanz:1});for(a=0;a<10;a++)R(-2+Math.round(Math.cos(a*.63)*2),73+Math.round(Math.sin(a*.63)*2),1,1,E.m);
  KF(Z,76,86,function(y){var w=5.5*Math.sqrt(Math.max(0,1-Math.pow((y-81)/5.5,2)));return[-w,w]},B,{glanz:1,unten:1});
  for(a=0;a<3;a++)R(-3+((a*5)%3),78+a*3,5-(a%2),1,B.d)},   // eingeritzte Zeilen, unlesbar wie jede Garantie

 // Spuren (kommen dazu)
 'sklave:brandzeichen':function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z,true);
  R(-6,11,12,12,'#ba815a');R(-5,12,10,10,'#d9a47b');R(-3,13,2,8,'#5d0b07');R(-3,13,7,2,'#5d0b07');R(-3,17,5,2,'#5d0b07');R(-2,14,1,6,'#8c1a10');R(-1,14,4,1,'#8c1a10');R(-1,18,2,1,'#8c1a10')},
 'sklave:arenanarben':function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z,true),c=mix(hex(Z.schatten,'#875e43'),'#8c1a10',.35),l='#d9a47b',i,y;
  for(y=14;y<46;y++){if(y>22&&y<32)continue;var x=-22+Math.round((y-14)*.35);R(x,y,2,1,c);R(x+2,y,1,1,l);if(y%5===0){R(x-2,y-1,1,1,c);R(x+3,y+1,1,1,c)}}   // genäht, schief
  for(i=0;i<6;i++)R(6,46+i,1,1,i%2?c:'#5d0b07');R(31,34,3,4,'#3e2016');R(30,35,1,2,c)},
 'sklave:arenasand':function(Z){var i;if(Z.ebene==='kopf'){var R=KR(Z,true);for(i=0;i<26;i++){var x=-24+Math.round(zz(Z,i)*48),y=Math.round(zz(Z,i+40)<.35?-2+zz(Z,i+80)*10:34+zz(Z,i+80)*22);if(Math.abs(x)<5&&y>40&&y<50)continue;R(x,y,1,1,i%3?'#d8c499':'#b49c6c')}
   R(-3,42,2,4,'#8c1a10');R(-3,46,1,5,'#8c1a10');R(-2,46,1,2,'#5d0b07');R(-4,51,2,1,'#5d0b07')}
  else if(Z.ebene==='rumpf'){for(i=0;i<40;i++)Z.r(Z.x0-60+Math.round(zz(Z,200+i)*120),88+Math.round(zz(Z,260+i)*15),1+(i%4===0?1:0),1,i%3?'#d8c499':'#b49c6c')}},

 // Farben: nur A.tuch (aus den Daten), nichts zu zeichnen
 'sklave:farbe-kerkergrau':function(){},
 'sklave:farbe-rostbraun':function(){}
};

// ── Anmelden ──
var LISTE=[];
function anmelden(){var d=daten();if(!d||!d.varianten)return;d.varianten.forEach(function(v){var fn=ZEICHNE[v.id];if(!fn)return;var o={};for(var k in v)o[k]=v[k];
 o.zeichne=function(Z,x){try{fn(Z,x)}catch(e){Z.fehler=(Z.fehler||0)+1}};LISTE.push(o);
 var P=root.PORTRAIT;if(P&&typeof P.variante==='function')P.variante(o);else(root.PV_WARTE=root.PV_WARTE||[]).push(o)})}
anmelden();
var X={name:NAME,varianten:LISTE,ZEICHNE:ZEICHNE,daten:daten,_schrift:schrift};
root.PV_SKLAVE=X;
if(typeof module!=='undefined'&&module.exports)module.exports=X;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
