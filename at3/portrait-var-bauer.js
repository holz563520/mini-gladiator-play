// WAS DIE DATEI TUT: PV4 Bauern-Varianten für die Profilbilder (BEWEGUNG_FAHRPLAN.md, Schnittstelle PV): Kittel, Hüte, Feld, Stall, Scheune, Erntezeit, Heu, Sonnenbrand, Sense, Joch, Garbe, Saatbeutel, Hufeisen.
// Daten (Anteile, Farben aus AT3-64, kleine Fassungen mini und karte, Witz) in daten/portrait-var-bauer.json; hier nur die Zeichner. Meldet jede Variante über PORTRAIT.variante(v) an
// (fehlt die Anmeldestelle noch, landet sie in root.PV_WARTE und PV0 holt sie nach). zeichne(Z) wird je Ebene gerufen: rumpf (Kleidung, Tracht, Heu auf den Schultern), kopf (Hüte, Heu, Sonnenbrand),
// vorn (Schmuck), hinten (Hintergrund 160 × 104). Werkzeug aus PB1 (Z.form, Z.kasten, Z.linie, Z.toene, Z.zz); Kittel-Varianten legen ihre Teile über den PB1-Kittel (PORTRAIT._zeichner.kleid).
// Kein Math.random, kein Zustand außerhalb, keine gemalten Menschen oder Tiere (Regel 22; die Kuh ist beim Steuereintreiber). Fehler hier stören das Bild nicht (PV0 fängt sie ab).
(function(root){
'use strict';
var NAME='bauer',D=null;
function daten(){if(D)return D;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){D=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-bauer.json'),'utf8'));return D}}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-bauer.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}

// ── Hilfen ──
function P(){return root.PORTRAIT||root.AT3PORTRAIT}
function schulter(y){return Math.min(84,31+(y-80)*4.4)}          // wie PB1
function kragen(y,t){var u=(y-80)/(17+(t||0));return u<1?21*Math.sqrt(1-u*u):0}
// PB1-Kittel als Grund (Kopie der Ausstattung, nichts wird verändert)
function kittel(Z,tuch){var p=P(),z=p&&p._zeichner,a={},c={},k;if(!z)return;for(k in Z.aus)a[k]=Z.aus[k];a.kleidung='kittel';if(tuch)a.tuch=tuch;for(k in Z)c[k]=Z[k];c.aus=a;z.kleid(c)}
// Kopfmaße (face-shots.js head) in Bildpunkte
function kr(Z,X){X=X==null?Z.x0:X;return function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)}}
function kf(Z,y0,y1,fn,T,o){var X=Z.x0,d=Z.ky(0);Z.form(y0+d,y1+d,function(yy){var s=fn(yy-d);return s?[X+s[0],X+s[1],s[2]?[X+s[2][0],X+s[2][1]]:null]:null},T,o)}
function kl(Z,x0,y0,x1,y1,c,w){Z.linie(Z.x0+x0,Z.ky(y0),Z.x0+x1,Z.ky(y1),c,w)}
// flache Linie aus Stücken (billig statt Bildpunkt für Bildpunkt)
function band(Z,x0,y0,x1,y1,c,h,st){st=st||8;for(var x=x0;x<x1;x+=st){var y=y0+(y1-y0)*(x-x0)/(x1-x0);Z.r(x,y,st,h||1,c)}}
function stirn(Z,R,w,y){for(var x=-w;x<w;x++){R(x,y,1,1,Z.schatten);if(x%2)R(x,y+1,1,1,Z.schatten)}}   // Schatten der Kopfbedeckung

// ── Zeichner je Variante: {ebene: fn(Z, farben)} ──
var ZEICHNE={
 // Kleidung (ersetzt das Kleid)
 flickkittel:{rumpf:function(Z,f){kittel(Z);var sx=Z.x0,L=[[-40,86,9,7],[22,90,11,8],[-13,97,8,6],[30,84,7,6],[-30,95,7,7]],i,x;
  for(i=0;i<L.length;i++){var p=L[i],dx=Math.round((Z.zz(i)-.5)*4),px=sx+p[0]+dx;Z.kasten(px,p[1],p[2],p[3],f[i%f.length]);
   for(x=0;x<p[2];x+=3){Z.r(px+x,p[1]-1,1,1,'#d8c499');Z.r(px+x+1,p[1]+p[3],1,1,'#d8c499')}}   // grobe Stiche
  Z.kasten(sx+26,92,4,3,f[0])}},   // Flicken auf dem Flicken
 kapuzenkittel:{rumpf:function(Z,f){var sx=Z.x0,T=Z.toene(f[0]),y,io;
  Z.form(70,84,function(y){var w=y<74?24+(y-70)*3:36;return[sx-w,sx+w]},T,{lo:.25,hi:.7,glanz:1});   // Wulst im Nacken
  kittel(Z);
  for(y=80;y<92;y++){io=kragen(y);if(!io)break;Z.r(sx-io-5,y,3,1,T.m);Z.r(sx+io+2,y,3,1,T.d);Z.r(sx-io-6,y,1,1,T.o);Z.r(sx+io+5,y,1,1,T.o)}   // Kapuzensaum am Kragen
  Z.linie(sx-22,86,sx-24,100,f[1],1);Z.linie(sx+21,86,sx+23,99,f[1],1);Z.r(sx-25,100,2,2,f[2]);Z.r(sx+22,99,2,2,f[2])}},   // Zugband
 schaffellweste:{rumpf:function(Z,f){kittel(Z);var sx=Z.x0,W=Z.toene(f[0]),y,x,i;
  function io(y){return Math.max(kragen(y)+5,14+(y-80)*.3)}
  for(var s=-1;s<=1;s+=2)Z.form(79,103,function(y){var hw=schulter(y)+2,i0=io(y);return s<0?[sx-hw,sx-i0]:[sx+i0,sx+hw]},W,{lo:.3,hi:.72});   // zwei Fellhälften
  for(y=81;y<103;y+=3)for(x=-82;x<=82;x+=4){var xx=x+(y%2?2:0),ax=Math.abs(xx),hw=schulter(y);if(ax>hw-1||ax<io(y)+2)continue;
   var t=xx/hw;Z.r(sx+xx,y+1,3,1,t>.4?W.o:W.d);if(t<.4)Z.r(sx+xx,y,2,1,Z.zz(x*7+y)<.5?W.l:W.h)}   // Locken
  for(i=0;i<4;i++)Z.r(sx-50+Z.zz(i+60)*100,85+Z.zz(i+70)*16,2,2,f[1])}},   // Kletten gratis
 hemdoffen:{rumpf:function(Z,f){var sx=Z.x0,T=Z.toene(f[0]),y,v,i,H=Z.toene(Z.schatten).o;
  function V(y){return 16-(y-80)*.62}
  for(y=80;y<104;y++){v=V(y);if(v<1)break;Z.r(sx-v,y,v*2,1,Z.haut);Z.r(sx+v*.3,y,Math.max(1,v*.7),1,Z.schatten)}   // Brust
  for(i=0;i<14;i++){var hx=sx-8+Z.zz(i)*16,hy=84+Z.zz(i+20)*10;if(Math.abs(hx-sx)<V(hy)-1)Z.r(hx,hy,1,2,H)}   // Brusthaar
  Z.form(80,103,function(y){var hw=schulter(y),v=V(y);return[sx-hw,sx+hw,v>=1?[sx-v,sx+v]:null]},T,{lo:.2,hi:.66});
  for(y=80;y<90;y++){v=V(y);Z.r(sx-v-6+(y-80)*.3,y,5,1,T.l);Z.r(sx+v+1-(y-80)*.3,y,5,1,T.d)}   // umgeschlagener Kragen
  Z.linie(sx-9,88,sx+3,95,f[1],1);Z.linie(sx+9,88,sx+12,97,f[1],1);   // Schnürung, gelöst
  for(i=0;i<3;i++){Z.linie(sx-44+i*6,90,sx-50+i*6,103,T.d,1);Z.linie(sx+30+i*6,90,sx+36+i*6,103,T.d,1)}}},

 // Kopfbedeckung (ersetzt die Kopfbedeckung)
 breitkrempe:{kopf:function(Z,f){var R=kr(Z),A=Z.toene(f[0]),B=Z.toene(f[1]),C=Z.toene(f[2]),x,i;stirn(Z,R,26,11);
  kf(Z,-18,8,function(y){var u=(8-y)/27,w=22*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},B,{glanz:1});
  kf(Z,4,7,function(){return[-23,23]},Z.toene(f[3]));   // Hutband
  kf(Z,6,13,function(y){var w=54-Math.abs(y-9)*3.5;return[-w,w,y>=8&&y<=11?[-38,-31]:null]},A,{lo:.25,hi:.75});   // Krempe mit Loch
  for(x=-48;x<48;x+=6)R(x,9,3,1,C.l);   // Flechtwerk
  for(x=-53;x<54;x+=2)if(Z.zz(x+300)<.5)R(x,12+(x&1),1,1+Math.round(Z.zz(x+400)*3),A.d);   // ausgefranster Rand
  for(i=0;i<4;i++)kl(Z,-36+i*2,10,-38+i*3,15+i,C.m,1)}},   // Halme hängen aus dem Loch
 spitzhut:{kopf:function(Z,f){var R=kr(Z),A=Z.toene(f[0]),B=Z.toene(f[1]),x,y;stirn(Z,R,26,12);
  kf(Z,-28,12,function(y){var w=1+(y+28)*1.1;return[-w,w]},A,{lo:.22,hi:.7,unten:1});
  for(y=-24;y<12;y+=4)for(x=-44;x<45;x+=5){var xx=x+((y/4)&1)*2;if(Math.abs(xx)<(y+28)*1.1-2)R(xx,y,2,1,B.l)}   // Flechtringe
  for(x=-44;x<=44;x+=3)if(Z.zz(x+500)<.4)R(x,13,1,1+Math.round(Z.zz(x+520)*2),A.d);   // Fransen
  kl(Z,-27,13,-21,66,f[2],1);R(-1,-29,2,2,B.o)}},   // Kinnband, Spitze
 'kopftuch-knoten':{kopf:function(Z,f){var R=kr(Z),A=Z.toene(f[0]),B=Z.toene(f[1]),x,i;stirn(Z,R,24,12);
  function w(y){var u=(11-y)/25;return 31*Math.sqrt(Math.max(0,1-u*u))}
  kf(Z,-26,-9,function(y){var c=26-(y+26)*.4;return[c,c+4]},A);kf(Z,-20,-9,function(y){var c=33-(y+20)*.9;return[c,c+4]},A);   // Zipfel
  kf(Z,-13,11,function(y){var b=w(y);return[-b,b]},A,{glanz:1});
  for(x=-29;x<30;x+=2)R(x,10+((x+29)%6===0?1:0),1,1,A.d);   // Saum
  for(i=0;i<14;i++){var px=Math.round(-24+Z.zz(i)*48),py=Math.round(-9+Z.zz(i+20)*17);if(Math.abs(px)<w(py)-3)R(px,py,2,2,B.l)}   // Tupfen
  Z.kasten(Z.x0+17,Z.ky(-12),7,6,A)}},   // Knoten
 filzzipfel:{kopf:function(Z,f){var R=kr(Z),A=Z.toene(f[0]),B=Z.toene(f[1]),C=Z.toene(f[2]),i,t,x,y;stirn(Z,R,25,11);
  for(var pass=0;pass<2;pass++)for(i=0;i<=32;i++){t=i/32;x=(1-t)*(1-t)*4+2*(1-t)*t*30+t*t*40;y=(1-t)*(1-t)*-10+2*(1-t)*t*-34+t*t*2;var rr=Math.round(10-t*7);   // Zipfel kippt nach rechts
   if(pass===0)R(x-rr-1,y-rr-1,rr*2+2,rr*2+2,A.o);else{R(x-rr,y-rr,rr*2,rr*2,t>.55?A.d:A.m);R(x-rr,y-rr,Math.max(1,rr*.6),1,A.l)}}
  kf(Z,-14,9,function(y){var u=(9-y)/24,b=29*Math.sqrt(Math.max(0,1-u*u));return[-b,b]},A,{glanz:1});
  kf(Z,6,11,function(){return[-30,30]},B,{unten:1});for(x=-28;x<29;x+=3)R(x,7,1,3,B.l);   // Krempe gerollt
  Z.kasten(Z.x0+38,Z.ky(1),6,6,C);for(i=0;i<5;i++)R(37+i*2,8+(i&1),1,2+(i%3),C.m)}},   // Strohbommel

 // Hintergrund (ersetzt den Hintergrund, 160 × 104; Kopf und Rumpf decken die Mitte, darum stehen die Dinge am Rand)
 kornfeld:{hinten:function(Z,f){var r=Z.r,x,y,i,O=Z.toene(f[0]);
  for(y=0;y<44;y++)r(0,y,160,1,y<16||y<26&&y%2?f[3]:'#8ec0cc');
  r(14,8,32,5,'#d2cbbe');r(20,5,16,4,'#d2cbbe');r(16,12,28,2,'#a69f95');r(114,13,24,4,'#d2cbbe');r(119,10,11,3,'#d2cbbe');r(116,16,20,1,'#a69f95');   // Wolken
  for(x=0;x<160;x+=4){var hy=34+Math.round(Math.sin(x*.05)*4+Math.sin(x*.13)*2);r(x,hy,4,46-hy,'#536f26');r(x,hy,4,1,'#6f8c39')}   // Hügel
  for(y=44;y<104;y+=2)r(0,y,160,2,(y>>1)%3?f[0]:O.d);
  for(i=0;i<26;i++){y=46+Math.round(Z.zz(i)*56);x=Math.round(Z.zz(i+40)*150);r(x,y,8+Math.round(Z.zz(i+80)*14),1,f[2])}   // Wind im Korn
  for(y=46;y<104;y+=5)for(x=Math.round(Z.zz(y+600)*4);x<160;x+=4+Math.round((y-44)/18)+(Z.zz(x+y*3)<.3?1:0)){if(x>40&&x<120&&y>14)continue;var hh=2+Math.round((y-44)/14);r(x,y+hh,1,3,O.o);r(x,y,2,hh,(x+y)%3?f[1]:f[2])}   // Ähren am Rand
  for(i=0;i<7;i++){x=Math.round(Z.zz(i+120)*36)+(i&1?120:2);y=58+Math.round(Z.zz(i+130)*40);r(x,y,3,2,'#b8351f');r(x+1,y+2,1,3,'#3b5517')}}},   // Mohn
 stoppelfeld:{hinten:function(Z,f){var r=Z.r,x,y,i,S=['#5e2250',f[3],'#e05a34','#c8963e','#f0c868'],G=Z.toene(f[1]);
  for(y=0;y<40;y++){var b=Math.min(4,Math.floor(y/8)),c=y%8<2&&b>0&&y%2?S[b-1]:S[b];r(0,y,160,1,c)}   // Abendrot, Übergänge gerastert
  for(y=0;y<7;y++){var hw=Math.round(Math.sqrt(49-(7-y)*(7-y)));r(132-hw,32+y,hw*2,1,'#f6ecd0')}   // Sonne geht unter
  for(x=0;x<160;x+=4){var hy=37+Math.round(Math.sin(x*.07)*2);r(x,hy,4,44-hy,'#3a2408')}
  r(0,43,160,61,f[0]);for(y=44;y<104;y+=3)for(x=(y%2)*3;x<160;x+=6){if(x>42&&x<118&&y>16)continue;r(x,y,1,2+((y-44)>>4),f[1])}   // Stoppeln
  for(i=0;i<8;i++)band(Z,0,50+i*7,160,46+i*8,'#6d440e',1);   // Furchen
  var H=[[18,52,9,22],[140,48,8,20],[148,70,12,30],[6,74,12,28]];   // Garbenhocken
  for(i=0;i<H.length;i++){var h=H[i];Z.form(h[1],h[1]+h[3],function(yy){var w=1+(yy-h[1])/h[3]*h[2];return[h[0]-w,h[0]+w]},G,{lo:.3,hi:.65,unten:1});
   r(h[0]-h[2]*.5,h[1]+h[3]*.45,h[2],2,f[2]);for(var k=-2;k<=2;k++)r(h[0]+k*2,h[1]-3+Math.abs(k),1,4,'#f0c868');r(h[0]+h[2]+1,h[1]+h[3]-1,h[2],2,'#6d440e')}}},
 scheune:{hinten:function(Z,f){var r=Z.r,x,y,i,k,B=Z.toene(f[1]),Hb=Z.toene(f[2]);
  r(0,0,160,104,f[0]);for(x=0,i=0;x<160;i++){var bw=11+Math.round(Z.zz(i)*6);r(x,0,1,104,f[3]);r(x+1,0,1,104,B.m);if(Z.zz(i+30)<.4)r(x+3,20+Z.zz(i+50)*60,2,2,f[3]);x+=bw}   // Bretter mit Astlöchern
  for(i=0;i<3;i++){var gx=24+i*52;for(y=0;y<40;y++)if((y+i)%3)r(gx+y*.9,y,2,1,'#d8ac64')}   // Licht durch die Ritzen
  band(Z,0,10,160,4,f[3],4,4);band(Z,0,11,160,5,B.m,1,4);Z.linie(0,26,46,0,f[3],3);Z.linie(160,26,114,0,f[3],3);   // Balken
  var BA=[[1,88],[24,88],[12,72],[2,56]];   // Heuballen links, gestapelt, der oberste schief
  for(i=0;i<BA.length;i++){var bx=BA[i][0],by=BA[i][1];Z.kasten(bx,by,22,15,Hb);for(k=0;k<6;k++)r(bx+2+k*3,by+2,1,12,Hb.d);r(bx,by+5,22,1,f[3]);r(bx,by+11,22,1,f[3]);
   for(k=0;k<4;k++)r(bx+Z.zz(i*9+k)*20,by-1-Z.zz(i*9+k+4)*3,1,3,'#e8cc70')}
  for(i=0;i<2;i++)Z.linie(128+i*16,104,140+i*16,18,B.o,3);for(y=28;y<104;y+=10)Z.linie(127+(104-y)*.14,y,143+(104-y)*.14,y,B.l,2);   // Leiter
  for(i=0;i<30;i++)r(Z.zz(i+200)*160,96+Z.zz(i+230)*8,2+Z.zz(i+260)*4,1,i%2?f[2]:'#e8cc70')}},   // Heu am Boden
 stall:{hinten:function(Z,f){var r=Z.r,x,y,i,W=Z.toene(f[0]),B=Z.toene(f[1]),Hb=Z.toene(f[2]),E=Z.toene(f[3]);
  r(0,0,160,60,f[0]);for(i=0;i<40;i++)r(Z.zz(i)*160,Z.zz(i+40)*58,3+Z.zz(i+80)*6,1,i%2?W.d:W.l);   // Wand, fleckig
  for(y=58;y<104;y+=7){r(0,y,160,7,B.m);r(0,y,160,1,B.l);r(0,y+6,160,1,B.o)}   // Bretter der Box
  r(128,8,22,18,'#d8c499');r(128,8,22,1,B.o);for(x=132;x<150;x+=5)r(x,8,2,18,f[1]);r(126,26,26,2,B.m);   // Fenster mit Gitter
  Z.form(14,40,function(yy){return[4+(yy-14)*.3,40-(yy-14)*.2]},Hb,{lo:.3,hi:.7});for(x=6;x<40;x+=5)Z.linie(x,12,x+6,42,B.o,2);r(3,42,40,3,B.o);   // Heuraufe
  for(i=0;i<9;i++)r(8+Z.zz(i+120)*30,44+Z.zz(i+130)*6,1,4,f[2]);   // Halme hängen raus
  Z.kasten(136,40,6,6,E);r(138,42,2,2,f[0]);for(i=0;i<6;i++)Z.kasten(138,48+i*5,2,3,E);   // Anbindering, Kette leer
  Z.form(84,100,function(yy){return[120,158-(yy-84)*.3]},E,{lo:.2,hi:.6,unten:1});r(121,85,36,2,'#24201d');   // Trog
  for(i=0;i<36;i++)r(Z.zz(i+150)*160,95+Z.zz(i+190)*9,2+Z.zz(i+220)*5,1,i%3?f[2]:'#9a7a28')}},   // Stroh

 // Spuren (kommen dazu)
 heu:{kopf:function(Z,f){for(var i=0;i<7;i++){var x=-22+Z.zz(i)*44,y=-8+Z.zz(i+10)*8,l=5+Z.zz(i+20)*6,d=(Z.zz(i+30)-.5)*10;kl(Z,x,y,x+d,y-l*.6,i%2?f[0]:f[1],1)}},
  rumpf:function(Z,f){for(var i=0;i<7;i++){var s=i%2?1:-1,x=Z.x0+s*(30+Z.zz(i+40)*28),y=82+Z.zz(i+50)*9,d=(Z.zz(i+60)-.5)*12;Z.linie(x,y,x+d,y+4+Z.zz(i+70)*4,i%3?f[0]:f[1],1)}}},
 sonnenbrand:{kopf:function(Z,f){var R=kr(Z,Z.fx),x,y,i;
  for(y=36;y<43;y++)for(x=-3;x<4;x++)if((x+y)%2)R(x,y,1,1,f[0]);   // Nase
  for(y=34;y<40;y++)for(x=-4;x<5;x++)if((x+2*y)%3===0){R(-20+x,y,1,1,f[0]);R(16+x,y,1,1,f[0])}   // Wangen
  for(y=12;y<17;y++)for(x=-18;x<19;x++)if((x+y)%4===0)R(x,y,1,1,f[0]);   // Stirn
  for(y=30;y<38;y+=2){R(-33,y,2,1,f[0]);R(31,y,2,1,f[0])}   // Ohren
  for(i=0;i<5;i++)R(-3+Math.round(Z.zz(i)*6),36+Math.round(Z.zz(i+9)*3),1,1,f[1])}},   // schält sich

 // Tracht (kommt dazu, Rumpfbild unter dem Kopf)
 sense:{rumpf:function(Z,f){var sx=Z.x0,H=Z.toene(f[0]),S=Z.toene(f[1]),i,t;
  Z.linie(sx+46,104,sx-26,6,H.o,3);Z.linie(sx+46,103,sx-26,7,H.m,2);Z.linie(sx+45,103,sx-27,7,H.l,1);   // Stiel hinter dem Kopf
  Z.kasten(sx+12,50,7,3,H);   // Griff
  for(i=0;i<=40;i++){t=i/40;var bx=sx-26-t*58,by=6+t*t*24-t*4,w=Math.max(1,Math.round(5-t*4));Z.r(bx,by-1,2,w+2,S.o);Z.r(bx,by,2,w,S.m);Z.r(bx,by+w-1,2,1,'#d2cbbe')}   // Blatt, Schneide hell
  for(i=0;i<5;i++)Z.r(sx-40-i*9,8+i*1.5,1,1,'#5d0b07')}},   // Rost. Hoffentlich Rost.
 joch:{rumpf:function(Z,f){var sx=Z.x0,H=Z.toene(f[0]),x;
  for(x=-74;x<=74;x+=2){var y0=74+Math.round((x/74)*(x/74)*5);Z.r(sx+x,y0-1,2,9,H.o);Z.r(sx+x,y0,2,2,H.l);Z.r(sx+x,y0+2,2,3,H.m);Z.r(sx+x,y0+5,2,2,H.d)}   // Joch
  for(var s=-1;s<=1;s+=2){Z.kasten(sx+s*70-2,80,4,3,H);Z.linie(sx+s*70,83,sx+s*72,104,'#6c5213',2);Z.linie(sx+s*70,83,sx+s*72,104,f[1],1)}}},   // Seile
 garbe:{rumpf:function(Z,f){var sx=Z.x0,C=Z.toene(f[1]),i;
  Z.form(42,103,function(y){var t=(y-42)/62;return[sx-58+t*(-14)-(1-t)*2,sx-26+t*(-30)]},f[0],{lo:.3,hi:.7});   // Bündel, oben gefächert
  for(i=0;i<3;i++)Z.linie(sx-64+i*6,103,sx-52+i*8,46,i%2?C.d:C.l,1);   // einzelne Halme
  for(i=0;i<11;i++){var ex=sx-59+i*3.2,ey=36+Math.abs(i-5)*1.6+Math.round(Z.zz(i)*2);Z.r(ex-1,ey-1,4,8,C.o);Z.r(ex,ey,2,6,f[1]);Z.r(ex,ey,1,2,C.h)}   // Ähren
  Z.form(72,77,function(yy){return[sx-63,sx-46]},f[2],{unten:1})}},   // Strohband

 // Schmuck (vorn, über allem)
 saatbeutel:{vorn:function(Z,f){var sx=Z.x0,B=Z.toene(f[0]),i;
  Z.linie(sx-38,80,sx+32,101,Z.toene(f[1]).o,3);Z.linie(sx-38,80,sx+32,100,f[1],2);   // Riemen
  Z.form(90,103,function(y){var w=Math.min(9,4+(y-90)*.8);return[sx+34-w,sx+34+w]},B,{glanz:1});Z.linie(sx+28,92,sx+40,92,B.o,1);
  for(i=0;i<5;i++)Z.r(sx+31+Math.round(Z.zz(i)*6),98+i,1,1,f[2])}},   // Körner rieseln aus dem Loch
 hufeisen:{vorn:function(Z,f){var sx=Z.x0,E=Z.toene(f[0]),x,a;
  for(x=-16;x<=16;x++){var yy=80+Math.round((1-x*x/256)*9);Z.r(sx+x,yy,1,1,f[2])}   // Schnur
  for(a=0;a<=12;a++){var an=Math.PI*a/12,hx=sx+Math.round(Math.cos(an)*5),hy=94-Math.round(Math.sin(an)*5);Z.r(hx-1,hy-1,3,3,E.o);Z.r(hx-1,hy-1,2,2,a<6?E.d:E.l)}
  Z.r(sx-7,93,3,6,E.o);Z.r(sx+5,93,3,6,E.o);Z.r(sx-6,93,1,5,E.l);Z.r(sx+6,93,1,5,f[1]);   // Schenkel nach unten: das Glück läuft raus
  Z.r(sx-5,92,1,1,'#24201d');Z.r(sx+4,92,1,1,'#24201d');Z.r(sx,89,1,1,'#24201d')}}};

// ── Varianten bauen und anmelden ──
function variante(e){var Zf=ZEICHNE[e.kurz];if(!Zf)return null;var f=e.farben||[];
 return{id:NAME+':'+e.kurz,stand:e.stand,feld:e.feld,anteil:e.anteil,wenn:e.wenn||null,mini:e.mini,karte:e.karte,de:e.de,witz:e.witz,farben:f,ebenen:Object.keys(Zf),
  zeichne:function(Z){var fn=Zf[Z&&Z.ebene];if(fn)fn(Z,f)}}}
var LISTE=[];
function anmelden(){var d=daten();if(!d||!d.varianten)return LISTE;LISTE=d.varianten.map(variante).filter(Boolean);
 var p=P();LISTE.forEach(function(v){if(p&&typeof p.variante==='function')p.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});return LISTE}
anmelden();
var X={name:NAME,liste:function(){return LISTE},ZEICHNE:ZEICHNE,daten:daten};
root.PV_BAUER=X;
if(typeof module!=='undefined'&&module.exports)module.exports=X;
})(typeof self!=='undefined'?self:this);
