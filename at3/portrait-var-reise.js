// WAS DIE DATEI TUT: Profilbild-Varianten für Besucher und Reisende (AT3 Schritt PV11): Pilger, Karawane, Flüchtlinge, Gaukler, Steuereintreiber und Boten je Reisegrund (N13b),
// dazu Straßenstaub und ausgeblichenes Tuch für alle Reisenden. Zahlen, Texte und kleine Fassungen (Minibild, Kartenfigur) stehen in daten/portrait-var-reise.json, hier nur die Zeichner.
// Anmeldung je Variante über PORTRAIT.variante(v) (PV0); fehlt die Anmeldestelle noch, landen die Varianten in PV_WARTE und PV0 holt sie nach.
// Zeichnen wie PB1 (Z.form, Z.kasten, Z.linie, Z.toene; Kleider bauen auf den PB1-Kleidern aus PORTRAIT._zeichner auf), nur Farben aus AT3-64, kein Math.random, kein Zustand.
// Ebenen: 'rumpf' (Kleidung, Tracht, Spuren), 'kopf' (Kopfbedeckung, Kopfmaße über Z.ky), 'vorn' (Schmuck), 'hinten' (Hintergrund 160 × 104). Keine gemalten Menschen oder Tiere.
// Kosten: nur beim ersten Bild einer Person (PB1 merkt die Ebenen). Notausschalter: ?pv=0 (PV0) bzw. diese Datei nicht laden.
(function(root){
'use strict';
var DATEI='daten/portrait-var-reise.json';

// ── Daten laden (Node: require, Kern und Hauptkern: synchron wie der PB0-Katalog) ──
function daten(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,DATEI),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET',DATEI+'?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

// ── Werkzeug ──
function W(){var P=root.PORTRAIT||root.AT3PORTRAIT;return P&&P._zeichner}
function T(Z,c){return Z.toene(c)}
// Kopfmaße → Bildpunkte (wie kopfteil in portraitbild.js: x relativ zur Mitte Z.x0, y über Z.ky)
function KR(Z){return function(x,y,w,h,c){Z.r(Z.x0+x,Z.ky(y),w,h,c)}}
function FK(Z,y0,y1,fn,Tn,o){W().form(KR(Z),y0,y1,fn,typeof Tn==='string'?Z.toene(Tn):Tn,o)}
function kuppel(Z,y0,y1,hw,Tn,o){FK(Z,y0,y1,function(y){var u=(y1-y)/(y1-y0+1),w=hw*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},Tn,o||{glanz:1})}
// Rumpfmaße wie portraitbild.js (Schulterlinie und Ausschnitt), damit Muster genau auf dem Kleid liegen
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+(tief|0));return u<1?21*Math.sqrt(1-u*u):0}
function aufKleid(x,y,sx){var d=Math.abs(x-sx);return d<schulter(y)-1&&d>kragen(y,0)+1}
// erste Zeile einer Spalte auf dem Kleid (darunter bleibt sie bis zum Bildrand auf dem Kleid), 104 = nie
function kleidAb(x,sx){for(var y=80;y<104;y++)if(aufKleid(x,y,sx))return y;return 104}
// PB1-Kleid als Grundlage (Kopie der Ausstattung, nichts wird verändert)
function grund(Z,kleid,tuch){var w=W();if(!w)return;var Zc=Object.create(Z),A={},k;for(k in Z.aus)A[k]=Z.aus[k];A.kleidung=kleid;A.tuch=tuch;Zc.aus=A;w.kleid(Zc)}
// Mantelbahnen links und rechts wie der PB1-Mantel, aber in eigener Farbe (der PB1-Mantel nimmt die Katalogfarbe)
function mantel(Z,innen,aussen){var sx=Z.x0,Tm=T(Z,aussen),s;grund(Z,'tunika',innen);
 for(s=-1;s<=1;s+=2)Z.form(79,103,function(y){var hw=schulter(y)+3,inn=Math.max(12,hw*.42);return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},Tm,{lo:.3,hi:.75});return Tm}
function mantelAb(x,sx){var d=Math.abs(x-sx);for(var y=79;y<104;y++){var hw=schulter(y)+3;if(d<hw-1&&d>Math.max(12,hw*.42)+1)return y}return 104}
// dunkler Rand im Schachbrettmuster, damit das Gesicht vorn steht (statt des PB1-Verlaufs)
function rand(Z){var y,c='#0e0c0b';Z.r(0,0,3,104,c);Z.r(157,0,3,104,c);Z.r(3,0,154,2,c);
 for(y=0;y<104;y+=2){Z.r(3,y,3,1,c);Z.r(154,y,3,1,c)}for(y=1;y<104;y+=4){Z.r(6,y,3,1,c);Z.r(151,y,3,1,c)}Z.r(6,3,148,1,c)}
function himmel(Z,oben,unten,bis){var y;for(y=0;y<bis;y++)Z.r(0,y,160,1,y<bis*.35?oben:y>=bis*.65?unten:(y%2?unten:oben))}

// ── Zeichner je Variante ──
var Z_={
 // Pilger
 pilgerkutte:function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,Tk=T(Z,'#5f3d23'),Tc=T(Z,'#c09a6c'),y,s;mantel(Z,'#7e5836','#5f3d23');
  // zurückgeschlagene Kapuze hinter dem Hals
  Z.form(74,86,function(y){var a=24+(y-74)*1.1,i=y<80?0:kragen(y,0)+2;return[sx-a,sx+a,i>1?[sx-i,sx+i]:null]},Tk,{lo:.25,hi:.7});
  // Kordel mit Knoten, links und rechts vom Ausschnitt herab
  for(s=-1;s<=1;s+=2){Z.linie(sx+s*12,86,sx+s*15,103,Tc.o,2);Z.linie(sx+s*12,86,sx+s*15,103,Tc.m,1);for(y=90;y<103;y+=6)Z.kasten(sx+s*(12+(y-86)*.18)-1,y,3,2,Tc)}},
 pilgerhut:function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z),Ta=T(Z,'#412614'),Tb=T(Z,'#3e3934'),Tz=T(Z,'#a69f95'),x;
  for(x=-25;x<25;x++)R(x,11+(x&1),1,1,Z.schatten);
  kuppel(Z,-15,6,22,Ta);FK(Z,4,7,function(){return[-22,22]},Tb,{unten:1});
  FK(Z,6,12,function(y){var w=46-Math.abs(y-9)*4;return[-w,w+1]},Ta,{lo:.25,hi:.72});
  // vorn hochgeschlagene Krempe, unregelmäßiger Rand (Regel 23 sinngemäß: nie gerade abgeschnitten)
  FK(Z,-6,7,function(y){var w=y<-3?10+(y+6)*3:19-(y>3?(y-3)*.5:0);return[-w,w]},Ta,{lo:.3,hi:.75});for(x=-18;x<19;x+=3)R(x,-5+(x%2?1:0),2,1,Ta.o);
  // Blechabzeichen: Rad des Heiligen Umweg
  Z.kasten(Z.x0-3,Z.ky(-2),7,7,Tz);R(0,-1,1,5,Tz.d);R(-2,1,5,1,Tz.d);R(0,1,1,1,Tz.h)},
 pilgerabzeichen:function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,Tz=T(Z,'#a69f95'),Th=T(Z,'#d2cbbe'),Tc=T(Z,'#7e5836'),x,i;
  for(x=-22;x<=22;x++){var y=80+Math.round((1-x*x/484)*15);Z.r(sx+x,y+1,1,1,Tc.o);Z.r(sx+x,y,1,1,x%3?Tc.m:Tc.l)}
  // fünf Formen: Rad, Schlüssel, Auge, Hand, Stern (alle erfunden, keine echte Religion)
  [-17,-9,0,9,17].forEach(function(bx,j){var by=81+Math.round((1-bx*bx/484)*15),Tt=j%2?Th:Tz;
   if(j===0){Z.kasten(sx+bx-2,by+1,5,5,Tt);Z.r(sx+bx,by+2,1,3,Tt.o);Z.r(sx+bx-1,by+3,3,1,Tt.o)}
   else if(j===1){Z.kasten(sx+bx-1,by+1,3,3,Tt);Z.r(sx+bx,by+4,1,4,Tt.d);Z.r(sx+bx+1,by+6,1,1,Tt.d)}
   else if(j===2){Z.kasten(sx+bx-3,by+2,7,4,Tt);Z.r(sx+bx,by+3,1,2,'#122f43')}
   else if(j===3){Z.kasten(sx+bx-2,by+2,5,5,Tt);for(i=0;i<3;i++)Z.r(sx+bx-2+i*2,by,1,2,Tt.m)}
   else{Z.r(sx+bx,by+1,1,7,Tt.o);Z.r(sx+bx-3,by+4,7,1,Tt.o);Z.r(sx+bx,by+2,1,5,Tt.h);Z.r(sx+bx-2,by+4,5,1,Tt.h)}})},
 wegschrein:function(Z){if(Z.ebene!=='hinten')return;var x,y,i,Ts=T(Z,'#a69f95');
  himmel(Z,'#8ec0cc','#d8c499',52);
  for(x=0;x<160;x+=2){var h1=46+Math.round(Math.sin(x*.05)*4+Math.sin(x*.13)*2),h2=54+Math.round(Math.sin(x*.07+2)*3);Z.r(x,h1,2,h2-h1,'#6f8c39');Z.r(x,h1,1,1,'#8fab50');Z.r(x,h2,2,62-h2,'#536f26')}
  Z.r(0,62,160,42,'#7e5836');for(i=0;i<60;i++)Z.r(Z.zz(i)*160,62+Z.zz(i+70)*42,2,1,i%2?'#5f3d23':'#9e774f');
  // Landstraße bis zum Horizont, mit Fahrspuren
  for(y=56;y<104;y++){var hw=(y-55)*1.7;Z.r(80-hw,y,hw*2,1,'#d8c499');Z.r(80-hw*.55,y,1,1,'#b49c6c');Z.r(80+hw*.55,y,1,1,'#b49c6c');if(y%3===0)Z.r(80-hw,y,2,1,'#b49c6c')}
  // Wegschrein links: Steinpfeiler mit Nische, Kerze, Dachstein mit ausgefranster Kante
  Z.kasten(16,34,16,48,Ts);for(y=40;y<80;y+=7)Z.r(16,y,16,1,Ts.d);Z.r(19,42,10,14,'#24201d');Z.r(21,50,2,5,'#f6ecd0');Z.r(21,48,2,2,'#f0c868');Z.r(22,47,1,1,'#e05a34');
  for(x=12;x<36;x++)Z.r(x,30+(x%3?0:1),1,4+(x%4===1?1:0),x<24?'#7f7870':'#5c5650');Z.r(12,33,24,1,'#3e3934');
  // Gebetsbänder rechts an einer Stange
  Z.r(138,16,2,66,'#69421c');Z.r(138,16,1,66,'#8c602e');for(i=0;i<6;i++){var fx=104+i*6,fy=18+Math.round(Math.abs(i-2.5)*1.5);Z.linie(fx,fy,fx+6,fy+1,'#3e3934',1);Z.r(fx+1,fy+1,4,6-(i%2),['#b8351f','#e8cc70','#3c6b85','#8fab50','#b46aa0','#f6ecd0'][i])}
  rand(Z)},
 // Karawane
 karawanenmantel:function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,x,y;mantel(Z,'#9e774f','#d8c499');
  for(x=sx-86;x<sx+86;x+=11){y=Math.max(mantelAb(x,sx),mantelAb(x+1,sx));if(y<104){Z.r(x,y,1,104-y,'#6c5213');Z.r(x+1,y,1,104-y,'#9a7a28')}y=mantelAb(x+5,sx);if(y<104)Z.r(x+5,y+(y&1),1,1,'#b18346'),Z.r(x+5,y+4,1,2,'#b18346'),Z.r(x+5,y+11,1,1,'#b18346')}
  // ausgefranster Saum an den Schultern
  for(x=-84;x<=84;x+=3){var sy=80+Math.max(0,(Math.abs(x)-31)/4.4);if(Math.abs(x)>30&&sy<104)Z.r(sx+x,Math.round(sy)+1,1,2,'#8a7349')}},
 staubtuch:function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z),Ta=T(Z,'#d8c499'),Tb=T(Z,'#b49c6c'),x,y;
  for(x=-25;x<25;x++)R(x,12+(x&1),1,1,Z.schatten);
  kuppel(Z,-15,10,31,Ta);for(x=-24;x<25;x+=5)Z.linie(Z.x0+x,Z.ky(-10+Math.abs(x)*.15),Z.x0+x*1.15,Z.ky(9),Ta.d,1);
  // gedrehter Wulst über der Stirn
  FK(Z,6,11,function(){return[-32,32]},Tb,{unten:1});for(x=-30;x<31;x+=4){R(x,7,2,1,Tb.h);R(x+2,9,2,1,Tb.d)}
  // Schwanz rechts, ausgefranst
  FK(Z,8,44,function(y){return[28+(y-8)*.15,35+(y-8)*.12]},Ta,{lo:.2,hi:.6});for(y=40;y<47;y++)if(y%2)R(31+(y%3),y,1,2,Ta.d);
  // heruntergezogener Mundschutz um den Hals
  FK(Z,60,78,function(y){var w=21+(y-60)*.45,h=y<70?(70-y)*2.1:0;return[-w,w,h>1?[-h,h]:null]},Tb,{lo:.2,hi:.65});
  for(x=-18;x<19;x+=6)Z.linie(Z.x0+x,Z.ky(70+Math.abs(x)*-.4+7),Z.x0+x*1.15,Z.ky(78),Tb.d,1);for(x=-20;x<21;x+=3)R(x,78,2,1+(x&1),Tb.o)},
 zollmarken:function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,Tc=T(Z,'#5c5650'),Th=T(Z,'#b18346'),Tw=T(Z,'#b8351f'),i;
  Z.linie(sx-34,81,sx+28,103,Tc.o,2);Z.linie(sx-34,81,sx+28,103,Tc.l,1);
  for(i=0;i<5;i++){var tx=sx-26+i*12,ty=84+Math.round(i*12*22/62);Z.r(tx+1,ty,1,2,Tc.d);Z.kasten(tx-1,ty+2,5,7,Th);Z.r(tx,ty+4,3,1,Th.d);Z.kasten(tx,ty+6,3,2,Tw);Z.r(tx+1,ty+6,1,1,Tw.h)}},
 karawanserei:function(Z){if(Z.ebene!=='hinten')return;var x,y,i,s;
  Z.r(0,0,160,104,'#d8c499');for(y=0;y<84;y+=9){Z.r(0,y+8,160,1,'#8a7349');for(x=-(y/9%2)*10;x<160;x+=20){if(Z.zz(x*7+y)<.35)Z.r(x,y,19,8,'#b49c6c');Z.r(x+19,y,1,8,'#b49c6c')}}
  // zwei Bögen, innen schattig
  [[6,48],[112,154]].forEach(function(b){var m=(b[0]+b[1])/2,hw=(b[1]-b[0])/2;for(y=14;y<14+hw;y++){var w=Math.sqrt(Math.max(0,hw*hw-Math.pow(14+hw-y,2)));Z.r(m-w-2,y,w*2+4,1,'#8a7349');Z.r(m-w,y,w*2,1,'#5a4a30')}
   y=14+hw;Z.r(m-hw-2,y,hw*2+4,84-y,'#8a7349');Z.r(m-hw,y,hw*2,84-y,'#5a4a30');Z.r(m-hw,41,hw*.5,43,'#3e3934')});
  Z.r(0,84,160,20,'#b49c6c');for(i=0;i<40;i++)Z.r(Z.zz(i)*160,85+Z.zz(i+40)*18,2,1,'#8a7349');
  // Säcke links, Kisten rechts
  for(s=0;s<3;s++){var cx=14+s*13,cy=90-(s===1?6:0),Tsk=T(Z,s===1?'#c09a6c':'#9e774f');
   for(y=cy-9;y<=cy+10;y++){var u=(y-cy)/10,w=Math.round(8*Math.sqrt(Math.max(0,1-u*u*.6)));Z.r(cx-w,y,w*2,1,Tsk.o);Z.r(cx-w+1,y,w*2-2,1,Tsk.m);Z.r(cx-w+1,y,Math.max(1,w*.6),1,Tsk.l);Z.r(cx+w-1-Math.round(w*.5),y,Math.round(w*.5),1,Tsk.d)}
   Z.r(cx-w,cy+10,w*2,1,Tsk.o);Z.r(cx-2,cy-11,4,2,Tsk.o);Z.r(cx-1,cy-6,2,1,Tsk.h)}
  var Tk=T(Z,'#8c602e');Z.kasten(124,82,22,16,Tk);Z.kasten(130,68,16,13,Tk);Z.r(124,89,22,1,Tk.d);Z.r(130,74,16,1,Tk.d);Z.r(134,71,6,2,'#3a2a08');
  // Laterne am Haken
  Z.r(80,0,1,8,'#3e3934');Z.kasten(77,8,7,8,T(Z,'#6d440e'));Z.r(79,10,3,4,'#f0c868');
  rand(Z)},
 // Flüchtlinge
 fluchtdecke:function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,Td=T(Z,'#3c6b85'),x,y;grund(Z,'kittel','#7e5836');
  Z.form(78,103,function(y){var a=Math.min(86,schulter(y)+2+(y<84?0:1)),i=kragen(y,4)+3;return[sx-a,sx+a,i>1?[sx-i,sx+i]:null]},Td,{lo:.22,hi:.66});
  for(x=sx-86;x<sx+86;x+=7){var d=Math.abs(x-sx);for(y=79;y<104&&(d>=Math.min(86,schulter(y)+2)-1||d<=kragen(y,4)+4);y++);if(y<104)Z.r(x,y,1,104-y,'#224a63')}
  for(y=85;y<104;y+=7){var a2=Math.min(86,schulter(y)+2)-1,i2=kragen(y,4)+5;if(i2>5){Z.r(sx-a2,y,a2-i2,1,'#122f43');Z.r(sx+i2,y,a2-i2,1,'#122f43')}else Z.r(sx-a2,y,a2*2,1,'#122f43')}
  // ausgefranster Deckenrand am Ausschnitt
  for(y=80;y<100;y+=2){var k=kragen(y,4)+3;if(k>3){Z.r(sx-k-1,y,1,2,Td.d);Z.r(sx+k,y,1,2,Td.d)}}
  Z.kasten(sx-3,94,6,3,T(Z,'#b18346'));Z.r(sx+3,95,3,1,'#69421c')},
 fluchtbuendel:function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,Tg=T(Z,'#7e5836'),Tb=T(Z,'#5c5650'),Tp=T(Z,'#3e3934');
  // Bündel hinter der linken Schulter, verknotet
  Z.form(66,86,function(y){var u=(y-77)/11;return[sx-58+Math.abs(u)*6,sx-30-Math.abs(u)*4]},Tb,{glanz:1,lo:.25,hi:.7});Z.kasten(sx-40,64,5,4,Tb);Z.r(sx-42,62,2,3,Tb.m);Z.r(sx-34,61,2,4,Tb.d);
  // Pfannenstiel schaut heraus
  Z.linie(sx-52,72,sx-60,56,Tp.o,3);Z.linie(sx-52,71,sx-59,57,Tp.l,1);
  // Riemen quer über die Brust
  Z.linie(sx-34,80,sx+30,103,Tg.o,4);Z.linie(sx-34,80,sx+30,103,Tg.m,3);Z.linie(sx-33,80,sx+31,103,Tg.l,1);Z.kasten(sx+8,94,4,4,T(Z,'#7f7870'))},
 'verlassene-strasse':function(Z){if(Z.ebene!=='hinten')return;var x,y,i;
  himmel(Z,'#7f7870','#a69f95',50);
  // Rauchsäule rechts
  for(y=0;y<50;y++){var cx=128+Math.round(Math.sin(y*.15)*5+(50-y)*.25),w=Math.round(4+(50-y)*.18),o=y%2;Z.r(cx-w+o,y,w*2-o,1,'#5c5650');Z.r(cx-(w>>1),y,w,1,'#3e3934')}
  Z.r(0,50,160,54,'#412614');for(x=0;x<160;x+=3){var h=50+Math.round(Math.sin(x*.09)*2);Z.r(x,h,3,1,'#24140a');if(Z.zz(x)<.6)Z.r(x,h+4+Z.zz(x+300)*40,1,2+Z.zz(x+600)*3,'#24140a');if(Z.zz(x+900)<.15)Z.r(x,h+6+Z.zz(x+1200)*40,1,1,'#e05a34')}
  for(y=52;y<104;y++){var hw=(y-51)*1.5;Z.r(80-hw,y,hw*2,1,'#8a7349');if(y%4===0)Z.r(80-hw*.3,y,2,1,'#5a4a30')}
  // verkohlter Stumpf links
  Z.form(34,60,function(y){return y<40?[22,24+(y-34)*.5]:[20,30]},T(Z,'#24201d'),{lo:.15,hi:.5});Z.linie(28,40,36,30,'#24201d',2);Z.r(36,29,1,2,'#e05a34');
  // umgestürzter Meilenstein mit Kerben (XL)
  var Tm=T(Z,'#a69f95');Z.kasten(110,84,22,10,Tm);Z.linie(114,86,118,91,Tm.o,1);Z.linie(118,86,114,91,Tm.o,1);Z.r(121,86,1,6,Tm.o);Z.r(121,91,4,1,Tm.o);Z.r(110,94,22,1,'#24140a');
  rand(Z)},
 // Gaukler
 gauklerwams:function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,x,y,a;grund(Z,'tunika','#b8351f');
  for(y=81;y<104;y++){var v=y-80,hw=5-Math.abs((v%12)-6),s0=schulter(y)-1,k0=kragen(y,0)+1;if(hw<0)continue;
   for(var cx0=sx-84+6;cx0<sx+84;cx0+=12){if(!((Math.floor((cx0-sx+84)/12)+Math.floor(v/12))%2))continue;var xl=cx0-hw,xr=cx0+hw+1;
    xl=Math.max(xl,sx-s0);xr=Math.min(xr,sx+s0);if(xr<=xl)continue;if(xl<sx+k0&&xr>sx-k0){if(xl<sx-k0)Z.r(xl,y,sx-k0-xl,1,'#c3a347');if(xr>sx+k0)Z.r(sx+k0,y,xr-sx-k0,1,'#c3a347')}else{Z.r(xl,y,xr-xl,1,'#c3a347')}
    if(hw>0){if(aufKleid(cx0-hw,y,sx))Z.r(cx0-hw,y,1,1,'#9a7a28');if(aufKleid(cx0+hw,y,sx))Z.r(cx0+hw,y,1,1,'#9a7a28')}}}
  // Halskrause mit Zacken
  for(a=-20;a<=20;a+=1){var ky=80+Math.round((1-a*a/400)*13),z=(a&3)<2?0:2;Z.r(sx+a,ky-1-z,1,3+z,'#0e0c0b');Z.r(sx+a,ky-z,1,2+z,(a&3)<2?'#f6ecd0':'#d8c499')}},
 schellenkappe:function(Z){if(Z.ebene!=='kopf')return;var R=KR(Z),Tr=T(Z,'#b8351f'),Tg=T(Z,'#c3a347'),Tb=T(Z,'#5e2250'),Tsch=T(Z,'#f0c868'),s;
  for(var x=-25;x<25;x++)R(x,11+(x&1),1,1,Z.schatten);
  // zwei Zipfel, links rot, rechts gelb, hängen zur Seite
  for(s=-1;s<=1;s+=2)FK(Z,-14,30,function(y){var t=(y+14)/44,c=16+24*Math.sin(t*1.5708)+(t>.75?(t-.75)*-12:0),w=10*(1-t)+2;return s<0?[-c-w,-c+w]:[c-w,c+w]},s<0?Tr:Tg,{lo:.25,hi:.7});
  FK(Z,-16,9,function(y){var u=(9-y)/26,w=29*Math.sqrt(Math.max(0,1-u*u));return y<-14?null:[-w,0]},Tr,{glanz:1});FK(Z,-16,9,function(y){var u=(9-y)/26,w=29*Math.sqrt(Math.max(0,1-u*u));return y<-14?null:[0,w]},Tg);
  FK(Z,6,10,function(){return[-30,30]},Tb,{unten:1});for(x=-28;x<29;x+=6)R(x,8,2,1,Tb.h);
  for(s=-1;s<=1;s+=2){var bx=s<0?-41:37;Z.kasten(Z.x0+bx,Z.ky(30),5,5,Tsch);R(bx+2,33,1,1,Tsch.o);R(bx+1,31,1,1,Tsch.h)}},
 gauklerwagen:function(Z){if(Z.ebene!=='hinten')return;var x,y,i;
  for(x=0,i=0;x<160;i++){var bw=12+(i*7)%5;Z.r(x,24,bw,80,i%2?'#864075':'#5e2250');Z.r(x,24,1,80,'#3b1032');x+=bw}
  // Plane oben, gestreift, ausgefranster Rand
  for(y=0;y<26;y++){var o=Math.round(y*.3)%20;Z.r(0,y,160,1,'#d8c499');for(x=10-o;x<160;x+=20)Z.r(x,y,10,1,'#b8351f')}
  for(x=0;x<160;x+=3)Z.r(x,24+(x%2),3,2+(Z.zz(x)<.4?1:0),'#8c1a10');
  // gemalte Sterne und Mond
  [[22,46],[48,70],[118,42],[140,74],[30,88],[100,62]].forEach(function(p,j){var c=j%2?'#e8cc70':'#f0c868';Z.r(p[0],p[1]-2,1,5,c);Z.r(p[0]-2,p[1],5,1,c);Z.r(p[0],p[1],1,1,'#f6ecd0')});
  for(y=-7;y<=7;y++){var w=Math.round(Math.sqrt(49-y*y));Z.r(136-w,50+y,w*2,1,'#e8cc70');Z.r(139-w,50+y-1,w*2,1,y>-6&&y<6?'#5e2250':'#e8cc70')}
  // Rad unten rechts
  var cx=146,cy=104;for(i=0;i<40;i++){var a=i/40*6.283;Z.r(cx+Math.cos(a)*20,cy+Math.sin(a)*20,3,3,'#482a10')}for(i=0;i<6;i++){var a2=i/6*3.1416;Z.linie(cx,cy,cx+Math.cos(a2+3.1416)*19,cy+Math.sin(a2+3.1416)*19,'#69421c',2)}
  rand(Z)},
 jonglierbaelle:function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,Tn=T(Z,'#d8ac64'),i;
  Z.linie(sx-14,81,sx+16,90,Tn.o,1);Z.linie(sx+14,81,sx+18,90,Tn.o,1);
  [['#b8351f',13,92],['#3c6b85',22,93],['#e8cc70',17,99]].forEach(function(b){var Tb=T(Z,b[0]);Z.form(b[2]-4,b[2]+4,function(y){var u=(y-b[2])/4.5,w=4.5*Math.sqrt(Math.max(0,1-u*u));return[sx+b[1]-w,sx+b[1]+w]},Tb,{glanz:1})});
  for(i=0;i<5;i++){Z.linie(sx+10+i*3,89,sx+12+i*3,103,Tn.d,1)}Z.linie(sx+10,96,sx+26,96,Tn.d,1);Z.kasten(sx+15,88,4,2,Tn)},
 arenakokarde:function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0-16,Tr=T(Z,'#b8351f'),Tg=T(Z,'#f0c868'),i;
  Z.form(97,104,function(y){return[sx-4+(y-97)*.3,sx-1]},Tr);Z.form(97,104,function(y){return[sx+1,sx+4+(y-97)*.4]},Tg);
  for(i=0;i<12;i++){var a=i/12*6.283;Z.r(sx+Math.cos(a)*5-1,91+Math.sin(a)*5-1,3,3,Tr.o)}for(i=0;i<12;i++){var a2=i/12*6.283;Z.r(sx+Math.cos(a2)*4-1,91+Math.sin(a2)*4-1,2,2,i%2?Tr.m:Tr.l)}
  Z.kasten(sx-2,89,4,4,Tg);Z.r(sx-1,90,1,1,Tg.h)},
 steuerbeutel:function(Z){if(Z.ebene!=='vorn')return;var sx=Z.x0,Tk=T(Z,'#a69f95'),Tb=T(Z,'#69421c'),Ts=T(Z,'#7f7870'),y;
  for(y=82;y<92;y+=2){var kx=sx+10+(y-82)*.4;Z.r(kx,y,2,2,Tk.o);Z.r(kx,y,1,1,y%4?Tk.l:Tk.m)}
  Z.form(91,103,function(y){var u=(y-98)/7;return[sx+5-Math.sqrt(Math.max(0,1-u*u))*3,sx+19+Math.sqrt(Math.max(0,1-u*u))*3]},Tb,{glanz:1});Z.r(sx+8,91,9,2,Tb.o);
  Z.kasten(sx+9,96,6,5,Ts);Z.r(sx+11,97,2,1,Ts.o);Z.r(sx+11,99,2,1,Ts.o)},
 botenrohr:function(Z){if(Z.ebene!=='rumpf')return;var sx=Z.x0,Tr=T(Z,'#8c602e'),Tc=T(Z,'#c8963e'),Tg=T(Z,'#482a10');
  Z.form(58,88,function(y){return[sx+33,sx+41]},Tr,{lo:.3,hi:.7});Z.kasten(sx+32,56,10,5,Tc);Z.r(sx+36,61,2,6,'#b8351f');Z.kasten(sx+35,66,4,3,T(Z,'#8c1a10'));
  Z.linie(sx-30,103,sx+34,80,Tg.o,4);Z.linie(sx-30,103,sx+34,80,Tg.m,3);Z.linie(sx-30,102,sx+34,79,Tg.l,1);Z.kasten(sx+20,84,4,4,Tc)},
 // Staub der Straße (kommt dazu)
 strassenstaub:function(Z){var i,x,y;if(Z.ebene==='rumpf'){for(i=0;i<140;i++){x=Z.x0-80+Z.zz(i)*160;y=80+Math.floor(Z.zz(i+200)*Z.zz(i+400)*24);if(aufKleid(x,y,Z.x0))Z.r(x,y,1,1,i%3?'#d8c499':'#b49c6c')}}
  else if(Z.ebene==='kopf'){var R=KR(Z);for(i=0;i<90;i++){x=-24+Math.round(Z.zz(i+600)*48);y=-12+Math.round(Z.zz(i+700)*18);if(x*x/576+(y-6)*(y-6)/324<1)R(x,y,1,1,i%4?'#d8c499':'#f6ecd0')}}},
 // ausgeblichen: nur das Tuch (A.tuch über die Daten), nichts zu zeichnen
 ausgeblichen:function(){}
};

// ── Anmelden ──
function varianten(){var D=daten();if(!D)return[];var G=D.gruppen||{};
 return(D.varianten||[]).map(function(d){var v={id:'reise:'+d.kurz,stand:d.stand==='*'?'*':(G[d.stand]||[d.stand]).slice(),feld:d.feld,anteil:d.anteil,wenn:d.wenn||null,
  zeichne:Z_[d.kurz],mini:d.mini,karte:d.karte,de:d.de,witz:d.witz};if(d.tuch)v.tuch=d.tuch;return v}).filter(function(v){return typeof v.zeichne==='function'})}
var L=varianten(),P=root.PORTRAIT;
L.forEach(function(v){if(P&&typeof P.variante==='function'){try{P.variante(v)}catch(e){}}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});
var A={varianten:L,zeichner:Z_,DATEI:DATEI};root.AT3PV_REISE=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
