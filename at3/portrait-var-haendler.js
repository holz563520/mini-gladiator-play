// WAS DIE DATEI TUT: Profilbild-Varianten für Händler (AT3 Schritt PV7, BEWEGUNG_FAHRPLAN.md): Turbane, Kappe und Reisehut, Reisemantel, Kaftan und Pelzweste,
// Münzbeutel, Waage und Schuldbuch, Marktstand, Lagerhaus und Kontor als Hintergrund, zwei Kleidfarben und Siegelwachsflecken. Daten und Anteile in daten/portrait-var-haendler.json,
// hier nur die Zeichner. Meldet jede Variante bei PORTRAIT.variante an (PV0); fehlt die Anmeldestelle noch, landet sie in PV_WARTE und PV0 holt sie nach.
// zeichne(Z) wird je Ebene gerufen (Z.ebene = rumpf, kopf, vorn, hinten); Werkzeug aus PB1 (Z.form, Z.kasten, Z.linie, Z.toene, Z.faust, Z.zz). Keine Zufallsfunktion, kein Zustand.
// Kopfmaße wie kopfteil in portraitbild.js (Z.ky(y), Stirn bei y ≈ 10, Kopfbreite ±30); Rumpf 160 × 104, Schultern ab Zeile 80, Mitte Z.x0. Farben nur aus AT3-64.
// Keine gemalten Menschen oder Tiere im Hintergrund (Regel 22). Kosten: nur beim ersten Bild einer Person (Ebenen werden vorgezeichnet).
(function(root){
'use strict';
var NAME='haendler';

// ── Daten (Varianten mit Anteilen) ──
function daten(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-'+NAME+'.json'),'utf8'))}catch(e){}
 try{var v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'',x=new root.XMLHttpRequest();x.open('GET','daten/portrait-var-'+NAME+'.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

// ── Hilfen ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function T(Z,c){return typeof c==='string'?Z.toene(c):c}
// Sparsame Form (5 Blöcke je Zeile statt rund 10 bei Z.form, st = Zeilen je Schritt): Umriss links und rechts, Licht links, Schatten rechts, oben ein Umriss.
// Für Hintergründe und große Flächen; das Feine (Gesicht, Kopfbedeckung) bleibt bei Z.form.
function klumpen(Z,y0,y1,fn,t,st){var Tt=T(Z,t),r=Z.r,y,s,xl,xr,w,erst=true;st=st||1;
 for(y=y0;y<=y1;y+=st){s=fn(y);if(!s){erst=true;continue}xl=Math.round(s[0]);xr=Math.round(s[1]);w=xr-xl;if(w<2)continue;var h=Math.min(st,y1-y+1);
  r(xl,y,w,h,Tt.m);r(xl+1,y,Math.max(1,Math.round(w*.22)),h,Tt.l);r(xr-Math.max(1,Math.round(w*.3)),y,Math.max(1,Math.round(w*.3))-1,h,Tt.d);r(xl,y,1,h,Tt.o);r(xr-1,y,1,h,Tt.o);
  if(erst){r(xl,y,w,1,Tt.o);erst=false}}}
// Kopfkoordinaten (wie kopfteil in portraitbild.js): x um Z.x0, y über Z.ky
function H(Z){var X=Z.x0,o=Z.ky(0);return{
 R:function(x,y,w,h,c){Z.r(X+x,o+y,w,h,c)},
 F:function(y0,y1,fn,t,op){Z.form(o+y0,o+y1,function(yy){var s=fn(yy-o);if(!s)return null;return s[2]?[X+s[0],X+s[1],[X+s[2][0],X+s[2][1]]]:[X+s[0],X+s[1]]},T(Z,t),op)},
 L:function(x0,y0,x1,y1,c,d){Z.linie(X+x0,o+y0,X+x1,o+y1,c,d)},
 K:function(x,y,w,h,t){Z.kasten(X+x,o+y,w,h,T(Z,t))}}}
// Schlagschatten der Kopfbedeckung auf der Stirn
function schlag(Z,h,y,hw){h.R(-hw,y,hw*2,1,Z.schatten);for(var x=-hw+1;x<hw;x+=4)h.R(x,y+1,2,1,Z.schatten)}
// Untergewand wie PB1 (Brust im Ausschnitt, Rumpf in Kleidfarbe)
function untergewand(Z,tief,farbe){var r=Z.r,sx=Z.x0,y;
 for(y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;r(sx-ih,y,ih*2,1,Z.haut);r(sx+4,y,Math.max(1,ih-4),1,Z.schatten)}
 Z.form(80,103,function(y){var hw=schulter(y),io=kragen(y,tief);return io?[sx-hw,sx+hw,[sx-io,sx+io]]:[sx-hw,sx+hw]},T(Z,farbe||Z.aus.tuch||'#3c6b85'),{lo:.2,hi:.66})}

// ── Turbane (Kopf) ──
function turban(Z,a,b,top,hw){var h=H(Z),Ta=Z.toene(a),Tb=Z.toene(b),x,i,n=5;
 schlag(Z,h,13,27);
 function breite(y){var u=(12-y)/(12-top+1);return u<0||u>1?0:hw*Math.sqrt(1-u*u)}
 h.F(top,12,function(y){var w=breite(y);return w>1?[-w,w]:null},Ta,{glanz:1});
 // Wickellagen: schräge Falten, abwechselnd nach links und rechts, nur innerhalb der Kuppel
 for(i=0;i<n;i++){var base=10-(i+.6)*(12-top)/n,sl=i%2?.16:-.16;
  for(x=-hw;x<=hw;x+=3){var y=Math.round(base+x*sl),w=breite(y);if(Math.abs(x)+3>=w-1||y<=top+1)continue;h.R(x,y,3,1,Ta.d);if(x%2===0)h.R(x,y-1,3,1,Ta.l)}}
 // Stirnlage im zweiten Tuch
 h.F(6,12,function(){return[-hw-1,hw+1]},Tb,{unten:1,lo:.2,hi:.72});for(x=-hw+2;x<hw;x+=4)h.R(x,8+(x%8?0:1),2,1,Tb.d);return h}

var KOPF={
 'turban-weiss':function(Z){var h=turban(Z,'#f6ecd0','#d2cbbe',-16,33);h.R(30,7,2,3,'#a69f95');h.R(-31,8,1,2,'#a69f95')},   // eine Falte ist Absicht, die andere Wind
 'turban-indigo':function(Z){var h=turban(Z,'#224a63','#122f43',-17,33);
  h.L(1,-2,6,-17,'#9e774f',2);h.L(2,-3,7,-16,'#d8c499',1);for(var i=0;i<6;i++){h.R(3+i,-6-i*2,3,1,'#d8c499');h.R(1+i,-5-i*2,2,1,'#b49c6c')}   // Feder
  h.K(-4,0,8,7,'#c3a347');h.K(-2,2,4,3,'#b8351f');h.R(-1,2,1,1,'#f6ecd0')},
 'turban-safran':function(Z){var h=turban(Z,'#c8963e','#9c6a20',-22,32),o=Z.ky(0),X=Z.x0,x;
  klumpen(Z,o+9,o+38,function(y){y-=o;return[X+29+(y-9)*.12,X+37+(y-9)*.16]},'#9c6a20',1);
  for(x=33;x<41;x+=2)h.R(x+1,39+(x%4?1:0),1,2+(x%3),'#6d440e')},   // ausgefranstes Tuchende
 'quastenkappe':function(Z){var h=H(Z),Ta=Z.toene('#8c1a10'),i;schlag(Z,h,11,24);
  h.F(-10,10,function(y){var w=20+(y+10)*.22;return[-w,w]},Ta,{glanz:1,lo:.22,hi:.7});h.R(-20,-10,40,1,Ta.l);h.R(-23,9,46,1,Ta.o);
  for(i=-18;i<19;i+=6)h.R(i,-2,1,10,Ta.d);
  h.L(0,-10,17,-8,'#0e0c0b',1);h.K(16,-9,4,3,'#c3a347');for(i=0;i<5;i++)h.L(17+i,-6,15+i*1.5,9+(i%2),i%2?'#24201d':'#3e3934',1)},   // Quaste zeigt zur Kasse
 'breitkrempe':function(Z){var h=H(Z),Ta=Z.toene('#5f3d23'),Tb=Z.toene('#7e5836'),Tc=Z.toene('#5d0b07'),x;schlag(Z,h,13,28);
  h.F(-14,5,function(y){var u=(5-y)/20,w=22*Math.sqrt(Math.max(0,1-u*u));return w>1?[-w,w]:null},Tb,{glanz:1});
  h.F(1,5,function(){return[-22,22]},Tc);h.K(-9,1,5,4,'#c3a347');h.R(-8,2,1,1,'#e8cc70');
  h.F(5,12,function(y){var w=48-Math.abs(y-8)*3.2;return[-w,w+2]},Ta,{lo:.25,hi:.72,unten:1});
  for(x=-46;x<46;x+=3)if(Z.zz(x+900)<.35)h.R(x,12,2,1,Ta.o)}   // abgestoßene Krempe
};

// ── Kleidung (Rumpf) ──
var KLEID={
 reisemantel:function(Z){var r=Z.r,sx=Z.x0,M=Z.toene('#69421c'),L=Z.toene('#482a10'),i,y,s;
  for(s=-1;s<=1;s+=2)klumpen(Z,74,84,function(y){var w=33+(y-74)*.4,io=Math.max(15,22-(y-74)*.5);return s<0?[sx-w,sx-io]:[sx+io,sx+w]},'#5f3d23',1);   // Kapuze im Nacken
  untergewand(Z,0);
  for(s=-1;s<=1;s+=2)klumpen(Z,79,103,function(y){var hw=schulter(y)+3,inn=Math.max(15,hw*.5);return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},M,1);
  for(i=0;i<6;i++){var fx=i<3?sx-62+i*8:sx+44+(i-3)*8;for(y=87;y<104;y+=3)r(fx+Math.round(Math.sin(y*.4+i)),y,1,3,M.d)}
  Z.linie(sx+30,81,sx-22,103,L.o,2);Z.linie(sx+31,80,sx-21,102,L.l,1);Z.kasten(sx+4,91,5,4,'#9c6a20');   // Tragriemen mit Schnalle
  Z.kasten(sx-19,82,5,4,'#c8963e');Z.kasten(sx+14,82,5,4,'#c8963e');Z.linie(sx-14,84,sx+14,84,'#9c6a20',1);
  for(i=0;i<20;i++){var dx=Z.zz(i+300)*2-1,dy=96+Math.round(Z.zz(i+340)*7);if(Math.abs(dx*84)<schulter(dy))r(sx+dx*84,dy,1,1,i%3?'#b49c6c':'#d8c499')}},   // Staub der Straße am Saum
 'kaftan-streif':function(Z){var r=Z.r,sx=Z.x0,G=Z.toene('#d8c499'),S=Z.toene('#8c1a10'),y,x;
  untergewand(Z,6);
  for(x=-81;x<=81;x+=9){for(y=81;y<104;y++)if(Math.abs(x)>=kragen(y,6)+2&&Math.abs(x)<=schulter(y)-3)break;if(y>103)continue;
   r(sx+x,y,2,104-y,G.m);r(sx+x,y,1,104-y,G.l);r(sx+x+2,y,1,104-y,G.d)}
  for(y=80;y<104;y++){var io=kragen(y,6);if(!io)break;r(sx-io-2,y,2,1,G.m);r(sx+io,y,2,1,G.d)}
  Z.form(96,101,function(y){var hw=schulter(y);return[sx-hw,sx+hw]},S,{unten:1,lo:.2,hi:.7});
  Z.kasten(sx-13,94,8,7,S);Z.linie(sx-11,101,sx-14,103,S.d,2);Z.linie(sx-7,101,sx-5,103,S.d,2)},
 pelzweste:function(Z){var r=Z.r,sx=Z.x0,W=Z.toene('#482a10'),P=['#d8c499','#b49c6c','#8a7349'],y,x,s;
  untergewand(Z,0);
  for(s=-1;s<=1;s+=2)klumpen(Z,81,103,function(y){var hw=schulter(y)+1,inn=13+(y-81)*.2;return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},W,1);
  // Pelz: dichter, unruhiger Streifen in drei Tönen über Schultern und Westenkanten, Spitzen unregelmäßig
  for(y=81;y<104;y+=2)for(s=-1;s<=1;s+=2){var ex=sx+s*(14+(y-81)*.2),j=Math.round(Z.zz(y*3+s+500)*3);r(ex-4+j,y,7-j,2,P[1]);r(ex-3+j,y,3,1,P[0]);r(ex+2,y+1,2,1,P[2])}
  for(s=-1;s<=1;s+=2){for(x=15;x<56;x+=2){var ty=79+Math.max(0,(x-34)*.16),hh=4+Math.round(Z.zz(x*2+s+600)*3);r(sx+s*x-(s<0?1:0),ty-1,2,hh,P[1]);if(x%4)r(sx+s*x,ty-1-(x%3?0:1),1,2,P[0]);else r(sx+s*x,ty+hh-2,1,2,P[2])}}
  for(y=86;y<102;y+=5){r(sx-13,y,1,1,W.o);r(sx+12,y,1,1,W.o)}}   // Pelz vom Mantel eines Konkurrenten
};

// ── Schmuck (vorn) ──
var VORN={
 muenzbeutel:function(Z){var r=Z.r,sx=Z.x0,B=Z.toene('#8c602e'),G=Z.toene('#c3a347');
  r(sx-70,96,140,2,'#482a10');r(sx-70,98,140,1,'#24140a');r(sx-70,96,140,1,'#69421c');   // Gürtel
  Z.form(87,103,function(y){var w=y<91?4:Math.min(11,4+(y-91)*1.4);return[sx+30-w,sx+30+w]},B,{glanz:1,lo:.25,hi:.7});
  r(sx+25,90,11,1,G.m);r(sx+25,91,11,1,G.d);Z.linie(sx+35,91,sx+38,96,G.d,1);
  Z.kasten(sx+27,85,3,3,G);Z.kasten(sx+31,86,3,2,G);r(sx+27,85,1,1,G.h);Z.kasten(sx+44,100,3,2,G);r(sx+44,100,1,1,G.h)},   // eine fällt gerade heraus
 waage:function(Z){var sx=Z.x0,hx=sx+30,hy=86,Ms=Z.toene('#9c6a20'),Hi='#f0c868',bx0=hx-16,by0=hy-17,bx1=hx+22,by1=hy-12;
  Z.faust(hx,hy);
  Z.linie(hx+3,hy-1,hx+3,hy-15,Ms.o,2);Z.linie(hx+3,hy-1,hx+3,hy-15,Ms.m,1);
  Z.linie(bx0,by0,bx1,by1,Ms.o,2);Z.linie(bx0,by0-1,bx1,by1-1,Hi,1);Z.kasten(hx+2,hy-17,3,3,Ms);
  function schale(px,py){Z.linie(px-5,py,bx(px),byv(px),Ms.d,1);Z.linie(px+5,py,bx(px),byv(px),Ms.d,1);
   Z.form(py,py+3,function(y){var w=7-(y-py)*1.4;return[px-w,px+w]},Ms,{glanz:1,unten:1})}
  function bx(px){return px<hx?bx0:bx1}function byv(px){return px<hx?by0:by1}
  schale(bx0,hy-4);schale(bx1,hy+2);Z.kasten(bx1-2,hy,3,2,'#c3a347')},   // rechts liegt schwerer, rechts liegt seine Münze
 schuldbuch:function(Z){var r=Z.r,sx=Z.x0,C=Z.toene('#5d0b07'),y;
  Z.kasten(sx-50,84,24,19,C);for(y=86;y<102;y++)r(sx-27,y,2,1,y%2?'#f6ecd0':'#d2cbbe');
  for(y=88;y<101;y+=4)Z.linie(sx-47,y,sx-31,y,C.l,1);r(sx-50,92,24,2,'#482a10');
  Z.kasten(sx-41,95,6,5,'#b8351f');r(sx-40,96,2,1,'#e05a34');Z.linie(sx-39,100,sx-41,103,'#8c1a10',1);Z.linie(sx-37,100,sx-35,103,'#8c1a10',1);
  Z.faust(sx-32,87)}
};

// ── Hintergründe (hinten, 160 × 104, keine Menschen oder Tiere) ──
var HINTEN={
 marktstand:function(Z){var r=Z.r,x,y,i,dy,w;
  r(0,0,160,104,'#3e3934');for(x=4;x<160;x+=9)r(x,22,1,52,'#24201d');
  for(x=0,i=0;x<160;x+=12,i++){var c=i%2?'#f6ecd0':'#b8351f',d=i%2?'#d2cbbe':'#8c1a10';r(x,0,12,21,c);r(x+10,0,2,21,d);if(!(i%2))r(x,0,10,1,'#e05a34');
   r(x,21,1,2,d);r(x+1,21,10,1,c);r(x+3,22,6,1,c)}   // Bogenkante der Markise
  r(0,23,160,1,'#0e0c0b');for(x=0;x<160;x+=4)r(x,24,2,1,'#0e0c0b');
  r(6,24,1,30,'#8c602e');for(i=0;i<5;i++)Z.kasten(3+(i%2)*4,30+i*5,4,4,'#d8c499');   // Knoblauchzopf
  r(146,24,1,12,'#482a10');klumpen(Z,36,44,function(y){var w=6-Math.abs(y-40)*.6;return[146-w,147+w]},'#955f3f',2);
  r(152,24,1,22,'#482a10');klumpen(Z,46,54,function(y){var w=5-Math.abs(y-50)*.5;return[152-w,153+w]},'#6c3f28',2);
  r(0,74,160,30,'#7e5836');for(y=81;y<104;y+=7)r(0,y,160,1,'#5f3d23');r(0,74,160,1,'#9e774f');
  for(i=0;i<2;i++){var jx=13+i*18;klumpen(Z,62,73,function(y){var u=(y-67.5)/6.5;return[jx-9*Math.sqrt(Math.max(0,1-u*u))-1,jx+9*Math.sqrt(Math.max(0,1-u*u))+1]},i?'#6c3f28':'#5f3d23',1);   // bauchige Töpfe
   r(jx-5,60,10,2,'#3e2016');r(jx-4,60,8,1,'#7e5836');r(jx-11,65,2,4,'#3e2016');r(jx+9,65,2,4,'#3e2016');r(jx-6,66,12,1,'#c8963e')}
  klumpen(Z,62,73,function(){return[124,156]},'#b18346',3);for(y=65;y<74;y+=3)for(x=126;x<155;x+=6)r(x+(y%2?3:0),y,2,1,'#8c602e');
  for(i=0;i<6;i++)Z.kasten(127+i*5,58+(i%2),4,4,i===4?'#6f8c39':'#e05a34');
  Z.kasten(140,44,14,9,'#d8c499');Z.linie(142,46,144,51,'#24201d',1);r(147,46,1,6,'#24201d');r(150,46,1,6,'#24201d');   // Preis, für Fremde
  r(0,0,3,104,'#5f3d23');r(157,0,3,104,'#5f3d23');r(2,0,1,104,'#9e774f')},
 lagerhaus:function(Z){var r=Z.r,x,i;
  r(0,0,160,104,'#412614');for(x=0;x<160;x+=13){r(x,0,1,90,'#24140a');r(x+11,0,1,90,'#5f3d23')}
  klumpen(Z,8,15,function(){return[0,160]},'#5f3d23',2);Z.linie(0,16,24,42,'#24140a',2);Z.linie(160,16,136,42,'#24140a',2);
  r(118,0,16,8,'#d8c499');for(x=121;x<133;x+=4)r(x,0,1,8,'#24201d');for(i=0;i<10;i++)r(112+i*2+Z.zz(i)*6,10+i*5,1,1,'#a69f95');   // Staub im Licht
  r(0,90,160,14,'#24201d');for(x=0;x<160;x+=14)r(x,90,1,14,'#0e0c0b');
  function sack(cx,y0,y1,hw){klumpen(Z,y0,y1,function(y){var u=(y-y0)/(y1-y0),w=hw*Math.min(1,.45+u*1.6)*(u>.85?1-(u-.85)*1.5:1);return[cx-w,cx+w]},'#b49c6c',2);r(cx-2,y0-2,4,3,'#5a4a30');
   Z.linie(cx-3,y0+7,cx+3,y0+12,'#5d0b07',1);Z.linie(cx+3,y0+7,cx-3,y0+12,'#5d0b07',1)}
  sack(14,74,103,12);sack(36,80,103,11);sack(22,54,74,10);
  function fass(cx,y0,y1){klumpen(Z,y0,y1,function(y){var b=Math.sin((y-y0)/(y1-y0)*3.14)*2;return[cx-10-b,cx+10+b]},'#7e5836',2);
   for(var k=0;k<3;k++){var hy=y0+3+k*Math.round((y1-y0-6)/2);r(cx-12,hy,24,2,'#3e3934');r(cx-11,hy,6,1,'#7f7870')}r(cx-9,y0-1,18,2,'#9e774f');r(cx-9,y0-1,18,1,'#c09a6c')}
  fass(134,66,103);fass(152,70,103);
  Z.kasten(124,42,28,20,'#9e774f');Z.linie(124,42,151,61,'#5f3d23',2);Z.linie(151,42,124,61,'#5f3d23',2)},   // die Kiste mit dem Kreuz
 kontor:function(Z){var r=Z.r,x,y,i;
  r(0,0,160,104,'#8a7349');for(i=0;i<16;i++)r(Z.zz(i)*160,Z.zz(i+50)*90,4+Z.zz(i+90)*7,1,'#b49c6c');
  Z.kasten(1,8,38,84,'#5f3d23');
  for(y=10;y<88;y+=13)for(x=3;x<36;x+=11){r(x,y,10,12,'#24140a');if(Z.zz(x*7+y)<.8)for(i=0;i<3;i++){var cx=x+2+(i%2)*4,cy=y+3+((i*5)%7);r(cx,cy,3,3,'#f6ecd0');r(cx+1,cy+1,1,1,'#5a4a30');r(cx+2,cy,1,3,'#d2cbbe')}}
  Z.kasten(122,12,34,34,'#9e774f');r(123,13,32,32,'#6093a8');r(123,13,32,8,'#8ec0cc');for(x=127;x<155;x+=6)r(x,13,2,32,'#24201d');r(123,28,32,2,'#24201d');r(121,46,38,3,'#7e5836');
  Z.kasten(124,56,30,20,'#5f3d23');r(125,57,28,18,'#3e2016');for(y=60;y<75;y+=4){r(125,y,28,1,'#a69f95');for(i=0;i<5;i++){var bx=127+i*5+((y/4)%2)*2;r(bx,y-1,3,3,i<2?'#b8351f':'#d8c499');r(bx,y-1,1,1,i<2?'#e05a34':'#f6ecd0')}}
  r(0,94,160,10,'#5f3d23');r(0,94,160,1,'#9e774f')}
};

// ── Spuren (Rumpf) ──
var SPUR={siegelwachs:function(Z){var r=Z.r,sx=Z.x0,i;for(i=0;i<5;i++){var y=86+Math.round(Z.zz(i+700)*15),x=Math.round(sx-44+Z.zz(i+720)*88);
 if(Math.abs(x-sx)<kragen(y,0)+2)x+=x<sx?-24:24;r(x,y,3,2,'#b8351f');r(x,y,1,1,'#e05a34');r(x+1,y+2,1,2,'#8c1a10');r(x+2,y+1,1,1,'#5d0b07')}}};

// Zeichner je Variante: Ebene → Funktion
var ZEICHNER={};
function je(ebene,L){for(var k in L)ZEICHNER[k]=(function(f){var o={};o[ebene]=f;return o})(L[k])}
je('kopf',KOPF);je('rumpf',KLEID);je('vorn',VORN);je('hinten',HINTEN);je('rumpf',SPUR);
ZEICHNER['tuch-indigo']={};ZEICHNER['tuch-safran']={};   // Farbe: nur A.tuch, nichts zu zeichnen

function zeichne(kurz){var L=ZEICHNER[kurz];return function(Z){var f=L&&L[Z&&Z.ebene];if(f)f(Z)}}

// ── Anmeldung ──
var D=daten(),LISTE=[];
if(D)(D.varianten||[]).forEach(function(d){if(!ZEICHNER[d.kurz])return;
 var v={id:NAME+':'+d.kurz,stand:D.stand,feld:d.feld,anteil:d.anteil,wenn:d.wenn||null,zeichne:zeichne(d.kurz),mini:d.mini,karte:d.karte,de:d.de,witz:d.witz};
 if(d.tuch)v.tuch=d.tuch;LISTE.push(v);
 var P=root.PORTRAIT;if(P&&typeof P.variante==='function'){try{P.variante(v)}catch(e){}}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});

var A={name:NAME,daten:D,varianten:LISTE,zeichner:ZEICHNER};
root.PV_HAENDLER=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
