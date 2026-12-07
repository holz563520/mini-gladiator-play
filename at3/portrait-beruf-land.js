// WAS DIE DATEI TUT: Berufspaket PB2c „Landwirtschaft und Rohstoffe“ für die Profilbilder (BEWEGUNG_FAHRPLAN.md, Welle 4): zeichnet die 51 Dinge in der Hand der 53 Berufe
// des Pakets (Holzfäller bis Schwefelgräber), den Imkerschleier und den Schwefelstaub (Bauteile mit wer = PB2c in daten/portraits.json) und drei Berufszusätze
// (Hufabdruck auf der Brust des Stallknechts, dicke Backe des Silberbergmanns, Schwielen des Wasserträgers vom Joch).
// Wird von portraitbild.js (PB1) im Kampfkern geladen (Liste pakete[] im Katalog) und meldet sich über PORTRAIT.teil / PORTRAIT.beruf an; Lage der Faust je Ding in PORTRAIT.HANDLAGE.
// Zeichnet nur mit dem PB1-Werkzeug (Z.form, Z.kasten, Z.linie, Z.toene), Farben aus dem Katalog bzw. AT3-64, Zufall nur über Z.zz, kein Zustand, keine Wirkung auf Werte.
// Kosten: jede Ebene wird von PB1 je Person einmal vorgezeichnet, das Paket kostet also nur beim ersten Bild einer Person (gemessen in tests/at3-pb2c-browser.cjs).
// Regel 22 (keine gemalten Tiere): nur Erzeugnisse (Fisch, gerupftes Huhn, erlegter Hase, Tonferkel); Biene, Wurm und Egel sind je ein bis drei Bildpunkte, aus dem Katalog.
(function(root){
'use strict';

// ── Werkzeug ──
// Z.hand = {x,y}: linke obere Ecke der Faust (19 × 14, Daumen links unten); Stiele werden über und unter der Faust gemalt, damit die Faust sie wirklich hält
function W(Z,id){var f=Z.f('hand',id)||[];return{a:Z.toene(f[0]||'#69421c'),b:Z.toene(f[1]||f[0]||'#7f7870'),fa:f[0]||'#69421c',fb:f[1]||f[0]||'#7f7870'}}
function inFaust(Z,x,y){var h=Z.hand;return h&&y>=h.y-1&&y<=h.y+14&&x>=h.x-3&&x<=h.x+19}
// Stiel von (x0,y0) nach (x1,y1), Breite d, mit Umriss und Lichtkante; die Faust bleibt davor
function stiel(Z,x0,y0,x1,y1,T,d){var n=Math.max(Math.abs(y1-y0),Math.abs(x1-x0),1),i,x,y;d=d||2;
 for(i=0;i<=n;i++){x=Math.round(x0+(x1-x0)*i/n);y=Math.round(y0+(y1-y0)*i/n);if(inFaust(Z,x,y)||inFaust(Z,x+d,y))continue;Z.r(x-1,y-1,d+2,d+2,T.o)}
 for(i=0;i<=n;i++){x=Math.round(x0+(x1-x0)*i/n);y=Math.round(y0+(y1-y0)*i/n);if(inFaust(Z,x,y)||inFaust(Z,x+d,y))continue;Z.r(x,y,d,d,T.m);Z.r(x,y,1,1,T.l);if(d>2)Z.r(x+d-1,y,1,1,T.d)}}
function oval(Z,cx,cy,rw,rh,T,o){Z.form(Math.round(cy-rh),Math.round(cy+rh),function(y){var u=(y-cy)/(rh+.5),w=rw*Math.sqrt(Math.max(0,1-u*u));return w<.5?null:[cx-w,cx+w]},T,o||{glanz:1,unten:1})}
function px(Z,x,y,c){Z.r(x,y,1,1,c)}
// Halm mit Ähre bzw. Blüte am Ende
function halm(Z,x0,y0,x1,y1,c,kopf,kc){Z.linie(x0,y0,x1,y1,c,1);if(kopf)for(var i=0;i<kopf;i++)Z.r(x1-1+(i%2),y1-i-1,2,1,i%2?kc:c)}

// ── Lage der Faust je Ding: [dx von der Mitte, y] (PB1-Vorgabe [30, 84]) ──
var LAGE={wasserjoch:[44,86],weizengarbe:[22,86],hafersack:[30,88],kohlkopf:[34,56],apfelkorb:[30,70],lavendelstrauss:[18,64],safranfaeden:[30,72],
 huhn:[32,62],ziegenmilch:[32,78],hufeisen:[32,74],pfauenfeder:[30,80],'erlegter-hase':[34,46],purpurschnecke:[30,76],auster:[30,76],goldpfanne:[30,80],
 schwefelbrocken:[46,72],seidenraupen:[30,76],kuhglocke:[18,92],grubenlampe:[30,74],lehmklumpen:[30,78],silbererz:[30,88],ferkel:[26,88],honigwabe:[30,76],
 kupfererz:[30,78],zinnerz:[30,78],siebenschlaefer:[28,84],eisenkeil:[30,76],harzeimer:[30,74]};

// ── Dinge in der Hand (Feld „zeichnen“ im Katalog) ──
var HAND={
 // Balken quer über den Schultern, Eimerränder unten; das Wasser ist frisch, der Frosch bleibt ungemalt (Regel 22)
 wasserjoch:function(Z,x,y,F){var s=Z.x0;Z.form(77,81,function(yy){return[s-70,s+70]},F.a,{unten:1,lo:.2,hi:.8});
  [[-62,-52],[52,62]].forEach(function(e,i){var ex=s+(e[0]+e[1])/2;Z.linie(ex-4,81,ex-6,96,'#5a4a30',1);Z.linie(ex+4,81,ex+6,96,'#5a4a30',1);
   Z.form(96,104,function(yy){return[s+e[0]-3,s+e[1]+3]},F.a,{lo:.2,hi:.7});Z.r(s+e[0]-2,97,e[1]-e[0]+4,2,F.b.m);Z.r(s+e[0],97,4,1,F.b.h)})},
 // kurzer Stiel, das Scheit steckt noch auf der Klinge
 spaltaxt:function(Z,x,y,F){stiel(Z,x+9,y+14,x+2,y-24,F.b,3);Z.form(y-34,y-22,function(yy){return[x-6,x+8-Math.max(0,y-28-yy)]},F.a,{glanz:1,unten:1});
  Z.form(y-44,y-30,function(yy){return[x-16,x+2]},Z.toene('#8c602e'),{unten:1});oval(Z,x-16,y-37,2,6,Z.toene('#c09a6c'),{unten:1});px(Z,x-16,y-37,'#7e5836')},
 // langer Stiel auf der Schulter, das Blatt hinter dem Kopf hervor
 holzfaelleraxt:function(Z,x,y,F){stiel(Z,x+12,y+14,x+16,y-58,F.b,3);Z.form(y-68,y-50,function(yy){var u=yy-(y-59);return[x+18,x+29-Math.abs(u)*.15]},F.a,{glanz:1,unten:1});
  Z.r(x+28,y-66,1,14,F.a.h)},
 // zartes Bäumchen mit Wurzelballen; pflanzt für die Enkel, der Holzfäller hat auch welche
 setzling:function(Z,x,y,F){oval(Z,x+9,y-3,8,5,F.b);Z.linie(x+9,y-8,x+10,y-34,F.b.o,1);Z.linie(x+10,y-8,x+11,y-34,F.b.m,1);
  [[-6,-14],[6,-20],[-5,-26],[5,-31],[0,-37]].forEach(function(b,i){oval(Z,x+10+b[0],y+b[1],3,2,F.a,{glanz:i%2,unten:1})})},
 // Eimer, ein Harzfaden zieht bis zum Kinn
 harzeimer:function(Z,x,y,F){Z.form(y+2,y+18,function(yy){var w=9+(yy-y-2)*.15;return[x+9-w,x+10+w]},F.a,{lo:.2,hi:.7,unten:1});Z.r(x-1,y+5,21,2,'#3e3934');
  Z.r(x+1,y+2,17,2,F.b.m);Z.r(x+3,y+2,5,1,F.b.h);Z.linie(x+6,y+2,Z.x0+6,72,F.b.l,1);Z.linie(x+7,y+2,Z.x0+7,72,F.fb,1)},
 // auf der Schulter, eine Spitze fehlt
 spitzhacke:function(Z,x,y,F){stiel(Z,x+12,y+14,x+14,y-46,F.b,3);Z.form(y-52,y-46,function(yy){var u=yy-(y-49);return[x-4+Math.abs(u),x+32-Math.abs(u)*2.4]},F.a,{glanz:1,unten:1});
  Z.form(y-48,y-45,function(yy){return[x-10,x-3]},F.a,{unten:1})},
 // platt geschlagener Keil
 eisenkeil:function(Z,x,y,F){Z.form(y-22,y+1,function(yy){var u=(yy-y+22)/23;return[x+5+u*3,x+14-u*3]},F.b,{glanz:1});Z.form(y-25,y-21,function(yy){return[x+2,x+17]},F.a,{unten:1})},
 // Sand rieselt, ein Zahn darin
 schaufel:function(Z,x,y,F){stiel(Z,x+9,y+14,x+9,y-28,F.b,3);Z.form(y-50,y-28,function(yy){var u=(yy-y+50)/22;return[x+1+u*3,x+20-u*3]},F.a,{glanz:1,unten:1});
  for(var i=0;i<9;i++)Z.r(x+3+Math.round(Z.zz(i)*14),y-52-Math.round(Z.zz(i+20)*6),1,1,i%2?'#c8963e':'#d8ac64');Z.r(x+12,y-53,2,2,'#f6ecd0');px(Z,x+12,y-53,'#a69f95')},
 // Lehm mit Fingerabdrücken
 lehmklumpen:function(Z,x,y,F){oval(Z,x+9,y-5,10,7,F.b);for(var i=0;i<3;i++){var cx=x+4+i*5,cy=y-7+(i%2)*3;Z.r(cx-1,cy,3,1,F.a.d);px(Z,cx-2,cy+1,F.a.d);px(Z,cx+2,cy+1,F.a.d);Z.r(cx-1,cy+2,3,1,F.a.d)}},
 // Sichel mit einem Arm voll Schilf; ein Egel hängt daran
 'sichel-schilf':function(Z,x,y,F){for(var i=0;i<6;i++)halm(Z,x+2+i*3,y+6,x-8+i*5,y-34-(i%3)*5,i%2?F.b.m:F.b.d,3,'#5f3d23');stiel(Z,x+15,y+14,x+16,y-2,Z.toene('#69421c'),2);
  for(var a=0;a<12;a++){var an=-1.2+a*.22;Z.r(x+20+Math.round(Math.cos(an)*9),y-6+Math.round(Math.sin(an)*9),2,2,a<3?F.a.h:F.a.m)}Z.r(x+23,y+4,2,3,'#24201d');px(Z,x+23,y+4,'#5c5650')},
 // schmal, das Torfstück hat die Form eines Schuhs
 torfspaten:function(Z,x,y,F){stiel(Z,x+9,y+14,x+9,y-22,F.a,3);Z.form(y-46,y-22,function(yy){return[x+5,x+14]},Z.toene('#5c5650'),{glanz:1,unten:1});
  Z.form(y-56,y-46,function(yy){return[x+2,yy>y-50?x+22:x+12]},F.b,{unten:1});Z.r(x+3,y-47,19,1,'#24140a')},
 // im Arm wie ein Kind
 weizengarbe:function(Z,x,y,F){for(var i=0;i<14;i++){var o=i-7;halm(Z,x+10+o,y+16,x-14+o*1.6,y-26+Math.abs(o)*.7,i%2?F.a.m:F.a.d,4,F.fb)}
  Z.form(y-6,y-2,function(yy){return[x-9,x+10]},Z.toene('#8c602e'),{unten:1})},
 // zwei Hölzer an einer Schnur
 dreschflegel:function(Z,x,y,F){stiel(Z,x+9,y+14,x+11,y-30,F.a,3);Z.linie(x+12,y-31,x+16,y-36,'#b49c6c',1);stiel(Z,x+16,y-36,x+34,y-44,F.b,3)},
 // umgehängt wie beim Pferd: Futtersack vor der Brust, der Riemen geht um den Nacken
 hafersack:function(Z,x,y,F){var s=Z.x0;Z.linie(s-24,78,s-12,90,'#5f3d23',2);Z.linie(s+24,78,s+12,90,'#5f3d23',2);Z.form(88,104,function(yy){var w=13+(yy-88)*.25;return[s-w,s+w]},F.a,{lo:.25,hi:.7});
  Z.r(s-13,88,26,2,F.b.m);for(var i=0;i<6;i++)px(Z,s-10+i*4,87,F.fb)},
 // auf Augenhöhe gehalten; der Kohl sieht ihm ähnlich
 kohlkopf:function(Z,x,y,F){oval(Z,x+9,y-9,11,10,F.a);oval(Z,x+9,y-9,7,7,F.b,{glanz:1});for(var i=-1;i<=1;i++)Z.linie(x+9,y-2,x+9+i*8,y-15,F.a.d,1);px(Z,x+6,y-11,'#0e0c0b');px(Z,x+12,y-11,'#0e0c0b')},
 // kleine Hakenklinge
 rebmesser:function(Z,x,y,F){stiel(Z,x+9,y+1,x+9,y-6,F.b,3);Z.form(y-20,y-6,function(yy){return[x+7,x+12]},F.a,{glanz:1});for(var i=0;i<5;i++)Z.r(x+12-i,y-21-Math.round(Math.sin(i*.5)*3),2,2,F.a.m);px(Z,x+8,y-23,F.a.h)},
 // Frieden, aber als Schlagstock gehalten
 olivenzweig:function(Z,x,y,F){stiel(Z,x+9,y+14,x+2,y-36,Z.toene('#5f3d23'),3);for(var i=0;i<8;i++){var t=i/8,lx=x+9-7*t*1.0-(i%2?5:-4),ly=y-6-30*t;Z.form(ly-1,ly+1,function(yy){return[lx-3,lx+3]},i%2?F.a:F.b)}
  Z.r(x-4,y-30,3,3,'#3b5517');Z.r(x+6,y-22,3,3,'#24201d')},
 // Korb hängt an der Faust; ein Wurm winkt
 apfelkorb:function(Z,x,y,F){for(var a=0;a<14;a++){var an=Math.PI+a*Math.PI/13;Z.r(x+9+Math.round(Math.cos(an)*12),y+16+Math.round(Math.sin(an)*12),2,2,F.a.d)}
  [[2,13],[8,11],[14,13],[5,9],[11,8]].forEach(function(p){oval(Z,x+p[0]+1,y+p[1]+2,3,3,F.b)});Z.r(x+11,y+4,1,3,'#d9a47b');px(Z,x+12,y+3,'#d9a47b');
  Z.form(y+16,y+30,function(yy){var w=12-(yy-y-16)*.2;return[x+9-w,x+10+w]},F.a,{lo:.2,hi:.7,unten:1});for(var j=0;j<3;j++)Z.r(x,y+19+j*4,20,1,F.a.d)},
 // blaue Blüten
 flachsbuendel:function(Z,x,y,F){for(var i=0;i<9;i++){var o=i-4;halm(Z,x+9+o*.6,y+2,x+9+o*2.4,y-30-Math.abs(o)%2*3,'#8a7349',0);Z.r(x+8+o*2.4,y-33-Math.abs(o)%2*3,3,2,F.fa);px(Z,x+9+o*2.4,y-33-Math.abs(o)%2*3,'#8ec0cc')}
  Z.r(x+3,y-2,13,2,F.fb)},
 // lange Fasern, hängen links und rechts herab
 hanfbuendel:function(Z,x,y,F){for(var i=0;i<10;i++){var o=i-5;Z.linie(x+9+o*.5,y-4,x+9+o*2.5,y-30,i%2?F.a.m:F.a.d,1);Z.linie(x+9+o*.5,y-4,x+o*3,Math.min(103,y+14+Math.abs(o)),i%2?F.b.m:F.b.d,1)}
  Z.r(x+2,y-4,15,3,'#8c602e')},
 // Kräuterbund mit Schildchen; Totenkopf drauf, umgedreht
 kraeuterbund:function(Z,x,y,F){for(var i=0;i<8;i++){var o=i-4;halm(Z,x+9+o*.5,y+2,x+9+o*2,y-22-(i*7)%5,F.a.d,0);oval(Z,x+9+o*2,y-24-(i*7)%5,2,2,i%2?F.b:F.a,{unten:1})}
  Z.linie(x+15,y-6,x+22,y-2,'#5a4a30',1);Z.kasten(x+21,y-2,7,6,'#d8c499');Z.r(x+23,y+1,3,2,'#24201d');px(Z,x+23,y,'#24201d');px(Z,x+25,y,'#24201d')},
 // unter die Nase gehalten
 lavendelstrauss:function(Z,x,y,F){for(var i=0;i<7;i++){var o=i-3,tx=x-8+o*3,ty=y-20-Math.abs(o)*2;Z.linie(x+8,y+2,tx,ty,F.b.m,1);for(var k=0;k<4;k++)Z.r(tx-1+(k%2),ty-k*2-1,2,2,k%2?F.a.m:F.a.l)}},
 // knorrig, roter Schnitt
 faerberwurzel:function(Z,x,y,F){Z.form(y-26,y+1,function(yy){var u=(yy-y+26);return[x+5+Math.sin(u*.5)*2,x+12+Math.sin(u*.4)*2]},F.b,{lo:.2,hi:.7});Z.linie(x+6,y-14,x-1,y-20,F.b.o,2);Z.linie(x+12,y-8,x+19,y-14,F.b.o,1);
  oval(Z,x+9,y-27,4,2,F.a,{glanz:1,unten:1});Z.r(x+8,y-28,2,1,'#e05a34')},
 // drei Fäden, mit Pinzette; danach niest der Kunde
 safranfaeden:function(Z,x,y,F){Z.linie(x+9,y+1,x+7,y-16,'#a69f95',1);Z.linie(x+11,y+1,x+12,y-16,'#7f7870',1);for(var i=0;i<3;i++)Z.linie(x+9+i,y-16,x+6+i*3,y-24,F.fa,1)},
 // Trauerschleife und Hochzeitsband an einem Strauß
 rosenstrauss:function(Z,x,y,F){for(var i=0;i<5;i++){var o=i-2;Z.linie(x+9,y+2,x+9+o*5,y-18-Math.abs(o)*-1,F.b.m,1)}
  [[-10,-17],[0,-21],[10,-17],[-5,-13],[5,-13]].forEach(function(p,i){oval(Z,x+9+p[0],y+p[1],3,3,F.a,{glanz:i%2,unten:1});px(Z,x+9+p[0],y+p[1],'#5d0b07')});
  Z.linie(x+4,y+4,x-2,y+16,'#24201d',2);Z.linie(x+14,y+4,x+20,y+18,'#f6ecd0',2)},
 // drei Zinken, Heu
 heugabel:function(Z,x,y,F){stiel(Z,x+9,y+14,x+9,y-40,F.a,3);Z.form(y-43,y-40,function(){return[x+2,x+18]},Z.toene('#7f7870'),{unten:1});
  for(var i=0;i<3;i++){Z.r(x+2+i*7,y-62,2,20,'#3e3934');Z.r(x+3+i*7,y-62,1,19,'#a69f95')}for(var k=0;k<22;k++)Z.r(x-2+Math.round(Z.zz(k+40)*22),y-66+Math.round(Z.zz(k+70)*12),2,1,k%2?F.fb:F.b.l)},
 // Korb voll Pilze, einer mit Punkten, angebissen
 pilzkorb:function(Z,x,y,F){Z.form(y+2,y+16,function(yy){var w=13-(yy-y-2)*.3;return[x+9-w,x+10+w]},F.a,{lo:.2,hi:.7,unten:1});for(var j=0;j<3;j++)Z.r(x-2,y+5+j*4,23,1,F.a.d);
  [[-5,'#9e774f'],[3,'#c09a6c'],[11,F.fb]].forEach(function(p,i){oval(Z,x+4+i*6,y,4,3,Z.toene(p[1]),{glanz:1,unten:1})});px(Z,x+15,y-2,'#f6ecd0');px(Z,x+17,y,'#f6ecd0');Z.r(x+19,y-2,2,2,'#0e0c0b')},
 // Wabe tropft
 honigwabe:function(Z,x,y,F){Z.form(y-16,y+1,function(yy){return[x+1,x+19]},F.a,{lo:.2,hi:.7,unten:1});for(var r=0;r<4;r++)for(var c=0;c<5;c++)Z.r(x+3+c*3+(r%2),y-14+r*4,2,2,F.a.d);
  Z.r(x+5,y+2,1,4,F.fb);Z.r(x+14,y+2,1,6,F.fb);px(Z,x+14,y+8,F.b.h)},
 // Krümmung oben, Bissspuren
 hirtenstab:function(Z,x,y,F){stiel(Z,x+9,y+14,x+9,y-60,F.a,3);for(var a=0;a<16;a++){var an=Math.PI+a*Math.PI/15;Z.r(x+16+Math.round(Math.cos(an)*7),y-60+Math.round(Math.sin(an)*7),3,3,a===15?F.a.o:F.a.m)}
  px(Z,x+9,y-30,F.a.o);px(Z,x+11,y-27,F.a.o);px(Z,x+9,y-24,F.a.o)},
 // hängt am eigenen Hals; die Kuh war schneller beim Tausch
 kuhglocke:function(Z,x,y,F){var s=Z.x0;Z.linie(s-22,77,s,84,'#5f3d23',2);Z.linie(s+22,77,s,84,'#5f3d23',2);Z.form(84,97,function(yy){var w=3+(yy-84)*.4;return[s-w,s+w]},F.a,{glanz:1,unten:1});
  Z.r(s-1,97,2,2,'#3e3934')},
 // Sparferkel aus Ton unter dem Arm (kein echtes Tier)
 ferkel:function(Z,x,y,F){oval(Z,x+6,y-4,12,7,F.a);oval(Z,x-6,y-4,3,3,F.b);px(Z,x-7,y-5,F.b.o);px(Z,x-5,y-5,F.b.o);Z.r(x+3,y-11,7,1,'#24201d');px(Z,x,y-7,'#0e0c0b');Z.r(x+16,y-7,2,1,F.b.d);
  Z.r(x-1,y+2,2,2,F.b.d);Z.r(x+12,y+2,2,2,F.b.d)},
 // gerupftes Huhn, an den Füßen gehalten; Dienstag weiß es mehr
 huhn:function(Z,x,y,F){Z.linie(x+8,y+1,x+8,y-6,'#c8963e',1);Z.linie(x+11,y+1,x+12,y-6,'#c8963e',1);oval(Z,x+10,y+24,8,11,F.a);Z.linie(x+10,y+34,x+13,y+42,F.b.d,2);
  for(var i=0;i<8;i++)px(Z,x+5+Math.round(Z.zz(i+90)*10),y+16+Math.round(Z.zz(i+95)*16),F.b.d)},
 // Milcheimer, ein Hufabdruck im Holz
 ziegenmilch:function(Z,x,y,F){Z.form(y+3,y+22,function(yy){var w=9+(yy-y-3)*.1;return[x+9-w,x+10+w]},F.a,{lo:.2,hi:.7,unten:1});Z.r(x,y+8,20,1,'#3e3934');Z.r(x,y+17,20,1,'#3e3934');
  Z.r(x+2,y+3,16,2,F.b.m);Z.r(x+7,y+11,2,4,F.a.o);Z.r(x+11,y+11,2,4,F.a.o);Z.r(x+8,y+15,4,1,F.a.o)},
 // falsch herum, das Glück läuft aus
 hufeisen:function(Z,x,y,F){var T=F.a;for(var a=0;a<15;a++){var an=a*Math.PI/14;Z.r(x+9+Math.round(Math.cos(an)*8),y-12-Math.round(Math.sin(an)*-9),3,3,T.o)}
  for(a=0;a<15;a++){an=a*Math.PI/14;Z.r(x+10+Math.round(Math.cos(an)*8),y-11-Math.round(Math.sin(an)*-9),1,1,a<7?T.h:T.m)}for(var i=0;i<3;i++)px(Z,x+3+i*6,y+1+i,'#c3a347')},
 // Masttopf mit Luftlöchern, nur ein Schwänzchen schaut heraus
 siebenschlaefer:function(Z,x,y,F){Z.form(y-20,y+1,function(yy){var u=(yy-y+10)/11;return[x+9-10*Math.sqrt(Math.max(0,1-u*u*.5)),x+10+10*Math.sqrt(Math.max(0,1-u*u*.5))]},F.a,{glanz:1});
  for(var i=0;i<4;i++)px(Z,x+3+i*4,y-12+(i%2)*4,F.b.o);Z.r(x+2,y-21,16,2,F.b.m);Z.linie(x+17,y-21,x+23,y-27,'#7e5836',1);px(Z,x+23,y-28,'#9e774f')},
 // schräg, kitzelt die Nase
 pfauenfeder:function(Z,x,y,F){Z.linie(x+9,y+1,Z.x0+4,48,'#c8963e',1);for(var i=0;i<14;i++){var t=i/14,fx=Math.round(x+9+(Z.x0+4-x-9)*t),fy=Math.round(y+1+(48-y-1)*t);Z.r(fx-2,fy,2,1,F.b.m);Z.r(fx+1,fy,2,1,F.b.d)}
  oval(Z,Z.x0+4,46,3,3,F.a,{unten:1});Z.r(Z.x0+3,45,2,2,'#c8963e');px(Z,Z.x0+4,46,'#0c1a24')},
 // erlegter Hase, an den Ohren; war bewaffnet, erzählt er
 'erlegter-hase':function(Z,x,y,F){Z.r(x+6,y+12,3,8,F.a.m);Z.r(x+11,y+12,3,8,F.a.d);oval(Z,x+10,y+25,6,6,F.a);oval(Z,x+10,y+40,8,10,F.a,{lo:.2,hi:.75});px(Z,x+8,y+25,'#0e0c0b');
  Z.r(x+9,y+31,2,3,F.fb);Z.r(x+10,y+50,2,3,'#f6ecd0')},
 // gezackt, zugeschnappt, ein Stück Stiefel darin
 fangeisen:function(Z,x,y,F){Z.form(y-18,y-3,function(yy){return[x-2,x+21]},Z.toene('#5a4a30'),{unten:1});Z.kasten(x+2,y-24,16,6,F.a);for(var i=0;i<6;i++){Z.r(x+3+i*3,y-18,2,3,F.a.l);Z.r(x+3+i*3,y-6,2,3,F.a.l)}
  Z.linie(x+9,y-3,x+9,y+1,F.fa,1);Z.r(x+6,y-24,3,1,F.fb)},
 // über der Schulter; ein Helm hängt drin
 fischernetz:function(Z,x,y,F){var s=Z.x0;for(var i=0;i<8;i++){Z.linie(x+2+i*4,y,s+44+i*3,66,F.a.m,1);Z.linie(x+2+i*4,y,x+2+i*4+(i%2?6:-6),y+20,F.a.d,1)}for(var k=0;k<5;k++)Z.linie(x,y+4+k*4,x+34,y-2+k*4,F.a.d,1);
  oval(Z,x+22,y+12,6,5,Z.toene('#7f7870'));Z.r(x+16,y+15,13,2,'#5c5650');Z.r(x+21,y+7,2,2,F.fb)},
 // Gehäuse auf der Handfläche
 purpurschnecke:function(Z,x,y,F){Z.form(y-14,y+1,function(yy){var u=(yy-y+14)/15;return[x+3+u*2,x+16-Math.abs(u-.5)*6]},F.b,{glanz:1});for(var a=0;a<10;a++){var an=a*.7;px(Z,x+10+Math.round(Math.cos(an)*a*.5),y-7+Math.round(Math.sin(an)*a*.5),F.a.d)}
  Z.linie(x+16,y-14,x+20,y-19,F.b.d,1);Z.r(x+3,y,4,2,F.fa)},
 // halb offen
 auster:function(Z,x,y,F){Z.form(y-6,y+1,function(yy){return[x-1,x+20]},F.a,{lo:.2,hi:.7,unten:1});Z.form(y-12,y-6,function(yy){return[x+1,x+18-(y-6-yy)]},F.a,{unten:1});
  Z.r(x+3,y-6,13,2,F.b.m);Z.r(x+9,y-6,2,2,'#f6ecd0');px(Z,x+10,y-6,'#d2cbbe')},
 // weiße Zinken
 salzrechen:function(Z,x,y,F){stiel(Z,x+9,y+14,x+9,y-50,F.a,3);Z.form(y-53,y-50,function(){return[x-6,x+25]},F.a,{unten:1});for(var i=0;i<7;i++){Z.r(x-5+i*4,y-49,2,6,F.b.o);px(Z,x-5+i*4,y-49,F.b.h)}},
 // Öllämpchen, kleine Flamme (ruht, Zeichenarbeit Regel 20)
 grubenlampe:function(Z,x,y,F){Z.linie(x+9,y+1,x+9,y-4,'#3e3934',1);Z.form(y-14,y-3,function(yy){var u=(yy-y+8)/6;return[x+1+Math.abs(u)*3,x+19-Math.abs(u)*3+(yy<y-9?5:0)]},F.a,{glanz:1,unten:1});
  Z.r(x+3,y-14,13,1,F.a.h);oval(Z,x+23,y-19,2,4,Z.toene(F.fb),{unten:0});Z.r(x+23,y-20,1,2,'#f6ecd0')},
 // grün und rötlich
 kupfererz:function(Z,x,y,F){oval(Z,x+9,y-6,9,7,Z.toene('#5c5650'));for(var i=0;i<10;i++)Z.r(x+3+Math.round(Z.zz(i)*12),y-11+Math.round(Z.zz(i+10)*9),2,2,i%3?F.fa:F.fb)},
 // dunkel mit hellen Körnern
 zinnerz:function(Z,x,y,F){oval(Z,x+9,y-6,9,7,F.a);for(var i=0;i<12;i++)px(Z,x+3+Math.round(Z.zz(i+30)*12),y-11+Math.round(Z.zz(i+40)*9),i%2?F.fb:'#d2cbbe')},
 // ein Krümel in der Faust; der Rest steckt im Mundwinkel (Beruf silver-miner)
 silbererz:function(Z,x,y,F){Z.kasten(x+15,y-3,4,3,F.a);px(Z,x+16,y-3,F.fb)},
 // genau ein Bildpunkt Gold
 goldpfanne:function(Z,x,y,F){Z.form(y-6,y+1,function(yy){var u=(yy-y+2.5)/4;return[x-6+Math.abs(u)*3,x+26-Math.abs(u)*3]},F.a,{lo:.2,hi:.7,unten:1});Z.r(x-2,y-4,24,2,'#5a4a30');Z.r(x+4,y-3,6,1,'#7e5836');px(Z,x+14,y-4,F.fb)},
 // auf Armlänge gehalten
 schwefelbrocken:function(Z,x,y,F){oval(Z,x+9,y-6,8,6,F.a);for(var i=0;i<6;i++)px(Z,x+4+Math.round(Z.zz(i+60)*10),y-10+Math.round(Z.zz(i+70)*7),F.b.d);for(i=0;i<3;i++)px(Z,x+6+i*4,y-16-i*2,'#d8c499')},
 // Körner in der Reihe
 pfefferrispe:function(Z,x,y,F){Z.linie(x+9,y+1,x+6,y-26,F.a.m,1);for(var i=0;i<9;i++){var cy=y-4-i*2.6,cx=x+9-i*.35;Z.r(cx-2,cy,2,2,F.b.m);Z.r(cx+1,cy,2,2,F.b.m);px(Z,cx-2,cy,'#5c5650')}
  oval(Z,x+15,y-16,4,2,F.a,{unten:1})},
 // weiße Ovale, liebevoll gehalten
 seidenraupen:function(Z,x,y,F){Z.form(y-14,y+1,function(yy){var u=(yy-y+6)/8;return[x+9-12*Math.sqrt(Math.max(0,1-u*u)),x+10+12*Math.sqrt(Math.max(0,1-u*u))]},F.a,{lo:.2,hi:.7,unten:1});Z.linie(x-2,y-6,x+21,y-6,F.a.d,1);
  [[2,-10],[9,-9],[15,-11],[5,-3],[12,-3]].forEach(function(p){oval(Z,x+p[0]+1,y+p[1]+1,2,2,F.b,{glanz:1,unten:1})})},
 // Büschel über dem Kopf
 papyrusstaengel:function(Z,x,y,F){for(var i=0;i<3;i++){var tx=x+2+i*8,ty=y-70+i*6;stiel(Z,x+7+i*3,y+14,tx,ty,F.a,1);for(var k=0;k<9;k++){var an=-2.6+k*.32;Z.linie(tx,ty,tx+Math.round(Math.cos(an)*8),ty+Math.round(Math.sin(an)*7),k%2?F.b.m:F.b.l,1)}}}
};

// ── Kopf: Imkerschleier (Hut mit Netz über dem Gesicht, eine Biene ist innen) ──
function schleier(Z){var f=Z.f('kopf','schleier')||[],T=Z.toene(f[0]||'#d8c499'),N=f[1]||'#a69f95',X=Z.fx,R=function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)},x,y;
 Z.form(Z.ky(-16),Z.ky(6),function(yy){var y0=yy-Z.ky(0),u=(6-y0)/23,w=24*Math.sqrt(Math.max(0,1-u*u));return[X-w,X+w]},T,{glanz:1});
 Z.form(Z.ky(5),Z.ky(9),function(){return[X-42,X+42]},T,{unten:1});
 for(y=10;y<64;y++)for(x=-34+Math.round((y-10)*.08);x<=34-Math.round((y-10)*.08);x++)if((x%3===0&&y%2===0)||(y%4===0&&x%2===0))R(x,y,1,1,N);
 for(y=10;y<64;y++){R(-35-Math.round((y-10)*.03),y,1,1,T.o);R(35+Math.round((y-10)*.03),y,1,1,T.o)}R(-34,63,69,1,T.d);
 R(12,32,3,2,'#e8cc70');R(13,32,1,2,'#0e0c0b');R(12,31,2,1,'#d2cbbe')}   // die Biene ist drin, er auch

// ── Spur: Schwefelstaub als gelber Schleier (gesicht, haar, kleid) ──
function schwefel(Z,s){var f=Z.f('spuren','schwefel')||[],a=f[0]||'#e8cc70',b=f[1]||'#c3a347',st=s&&s.st||1,i,x,y;
 if(Z.ebene==='kopf'&&s.wo==='gesicht'){for(y=10;y<60;y+=2)for(x=-24;x<25;x+=2){if(Math.abs(y-27)<4&&Math.abs(x)>6&&Math.abs(x)<20)continue;var k=Z.zz(x*7+y*13+300);if(k<.12*st)Z.r(Z.fx+x+(y%4?1:0),Z.ky(y),1,1,k<.05*st?a:b)}}
 else if(Z.ebene==='kopf'&&s.wo==='haar'){for(i=0;i<10*st;i++)Z.r(Z.x0-22+Z.zz(i+400)*44,Z.ky(-4+Z.zz(i+430)*12),1,1,i%2?a:b)}
 else if(Z.ebene==='rumpf'&&s.wo==='kleid'){for(y=82;y<104;y+=2)for(x=-48;x<49;x+=2){if(Z.zz(x*5+y*11+500)<.1*st)Z.r(Z.x0+x+(y%4?1:0),y,1,1,(x+y)%3?b:a)}}}

// ── Berufszusätze (je Ebene einmal von PB1 gerufen) ──
var BERUF={
 // Hufabdruck auf der Brust, er zeigt ihn gern
 'stable-hand':function(Z){if(Z.ebene!=='rumpf')return;var s=Z.x0-14,c='#3e2016';for(var a=0;a<11;a++){var an=a*Math.PI/10;Z.r(s+Math.round(Math.cos(an)*6),92-Math.round(Math.sin(an)*7),2,2,c)}Z.r(s-1,96,2,1,c);Z.r(s+5,96,2,1,c)},
 // die Backe ist dick: Silbererz im Mundwinkel
 'silver-miner':function(Z){if(Z.ebene!=='kopf')return;var X=Z.fx+19,T=Z.toene(Z.haut);Z.form(Z.ky(41),Z.ky(55),function(yy){var u=(yy-Z.ky(48))/7.5;return[X-3,X+3+5*Math.sqrt(Math.max(0,1-u*u))]},T,{lo:.1,hi:.5});
  Z.r(X+1,Z.ky(51),2,1,'#d2cbbe')},
 // Wasserträger: Schwielen, wo das Joch drückt
 'water-carrier':function(Z){if(Z.ebene!=='rumpf')return;Z.r(Z.x0-40,79,8,2,Z.toene(Z.haut).d);Z.r(Z.x0+32,79,8,2,Z.toene(Z.haut).d)}
};

function anmelden(P){if(!P||P._pb2c)return P;P._pb2c=true;
 Object.keys(LAGE).forEach(function(k){if(P.HANDLAGE&&!P.HANDLAGE[k])P.HANDLAGE[k]=LAGE[k]});
 Object.keys(HAND).forEach(function(k){P.teil('hand',k,function(Z){var h=Z.hand;if(!h)return;HAND[k](Z,h.x,h.y,W(Z,k))})});
 P.teil('kopf','schleier',schleier);P.teil('spuren','schwefel',schwefel);
 Object.keys(BERUF).forEach(function(k){P.beruf(k,BERUF[k])});return P}

var P=root.PORTRAIT||root.AT3PORTRAIT;
if(!P&&typeof require==='function'&&typeof __dirname!=='undefined'){try{P=require(require('path').join(__dirname,'portraitbild.js'))}catch(e){}}
anmelden(P);
var EX={anmelden:anmelden,HAND:HAND,LAGE:LAGE,BERUF:BERUF,schleier:schleier,schwefel:schwefel};
root.AT3PB2C=EX;
if(typeof module!=='undefined'&&module.exports)module.exports=EX;
})(typeof self!=='undefined'?self:this);
