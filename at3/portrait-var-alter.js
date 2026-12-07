// WAS DIE DATEI TUT: Profilbild-Varianten „Alter und Zustand“ (AT3 PV14, BEWEGUNG_FAHRPLAN.md): Falten, Greisengesicht, Altersflecken, zahnlos, Zahnlücke, Augenklappe,
// frisch verprügelt, schiefe Nase, Holzbein über der Schulter, Arm in der Schlinge, graue Strähnen, Geheimratsecken, grauer Bart, Kopfverband.
// Wahl, Anteile, kleine Fassungen (mini, karte) und Notizen stehen in daten/portrait-var-alter.json, hier nur die Zeichner. Meldet jede Variante bei PORTRAIT.variante an
// (fehlt PORTRAIT noch: root.PV_WARTE, PV0 holt die Liste nach). Zeichnet je Ebene einmal (PB1 legt die Ebenen je Person vor), kein Zufall, kein Zustand.
// Farben aus AT3-64 (Palette A); Falten und Schatten nehmen die Haut- und Schattenfarbe des 1.0-Gesichts, damit sie auf jeder Haut sitzen.
// Kopfmaße wie PB1 (Z.ky, Kopf-y): Brauen ≈ 16, Augen ≈ 25 bei x ±15, Nase 30–40, Mund ≈ 50, Kinn ≈ 60, Ohren x ±30. Notausschalter: ?pv=0 (PV0) schaltet alle Varianten ab.
(function(root){
'use strict';
var NAME='alter', D=null;

// ── Daten (wie portraitbild.js katalog: Node über fs, Kern und Browser über synchrones Laden) ──
function daten(){if(D)return D;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){D=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-alter.json'),'utf8'));return D}}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-alter.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}

// ── Helfer: Kopf-Koordinaten (x ab Gesichtsmitte, y in Kopfmaß) ──
function kopf(Z,mitHaar){var x0=mitHaar?Z.x0:(Z.fx!=null?Z.fx:Z.x0),ky=Z.ky||function(y){return 10+y};
 return{R:function(x,y,w,h,c){Z.r(x0+x,ky(y),w,h,c)},
  L:function(xa,ya,xb,yb,c){Z.linie(x0+xa,ky(ya),x0+xb,ky(yb),c,1)},
  Q:function(y0,y1,fn,T){var k0=ky(0);zeilen(Z.r,ky(y0),ky(y1),function(Y){var s=fn(Y-k0);return s?[x0+s[0],x0+s[1]]:null},T)},
  F:function(y0,y1,fn,T,o){var k0=ky(0);Z.form(ky(y0),ky(y1),function(Y){var s=fn(Y-k0);return s?[x0+s[0],x0+s[1]]:null},T,o)}}}
// Schnelle Fläche: je Zeile Umriss, Licht links, Grund, Schatten rechts (4–5 Blöcke statt Übergangsmuster; für große Flächen wegen der 1-ms-Grenze)
function zeilen(r,y0,y1,fn,T,st){st=st||1;for(var y=y0;y<=y1;y+=st){var s=fn(y),h=Math.min(st,y1-y+1);if(!s)continue;var a=Math.round(s[0]),b=Math.round(s[1]),w=b-a;if(w<2)continue;
 r(a,y,1,h,T.o);r(b-1,y,1,h,T.o);if(w<4){r(a+1,y,w-2,h,T.m);continue}var l=Math.max(1,Math.round(w*.22)),d=Math.max(1,Math.round(w*.25));
 r(a+1,y,l,h,T.l);r(a+1+l,y,w-2-l-d,h,T.m);r(b-1-d,y,d,h,T.d)}}
function seite(Z,n){return Z.zz(n)<.5?-1:1}
var GRAU=['#7f7870','#a69f95','#d2cbbe'];

// Falten: Stirn (unterbrochen), Krähenfüße, Nasolabial — Grundlage für das Greisengesicht
function falten(Z,k,tief){var S=Z.schatten,Li=Z.licht,i,x,y;
 for(i=0;i<(tief?4:3);i++){y=5+i*3;for(x=-15+i;x<=12-i;x+=4){if((x+i*3)%12===0)continue;var dy=Math.round(Math.sin(x*.28+i)*.7);k.R(x,y+dy,3,1,S);k.R(x+1,y+dy+1,2,1,Li)}}
 for(var s=-1;s<=1;s+=2)for(i=0;i<(tief?4:3);i++)k.L(s*21,23+i*2,s*(25+i),21+i*3,S);   // Krähenfüße
 for(s=-1;s<=1;s+=2){k.L(s*7,38,s*12,46,S);k.L(s*12,46,s*13,51,S);k.R(s*8+(s<0?1:-1),39,1,3,Li)}
 k.L(-4,14,-2,18,S);k.L(4,14,2,18,S)}   // Zornesfalten zwischen den Brauen

var ZEICHNE={
 falten:function(Z){if(Z.ebene!=='kopf')return;falten(Z,kopf(Z),false)},
 'tiefe-falten':function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),S=Z.schatten,Li=Z.licht,s,x,i;falten(Z,k,true);
  for(s=-1;s<=1;s+=2){var ex=s*15;for(x=-5;x<=5;x++){var yy=31+Math.round(x*x*.06);k.R(ex+x,yy,1,1,S);if(x>-4&&x<4)k.R(ex+x,yy-1,1,1,Li)}   // Tränensäcke
   k.L(s*17,48,s*19,57,S);k.L(s*19,57,s*16,61,S);k.R(s*18,50,1,4,Li)}                                                     // hängende Wangen
  for(i=0;i<3;i++)for(x=-9;x<=7;x+=4)k.R(x,63+i*3+Math.round(Math.abs(x+1)*.15),3,1,S)},                         // Halsfalten
 altersflecken:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),i,P=[[-14,6],[9,4],[-23,20],[21,19],[-19,38],[17,41],[3,9],[-6,2]];
  for(i=0;i<P.length;i++){if(Z.zz(30+i)<.3)continue;var w=1+Math.round(Z.zz(40+i)*2),h=1+Math.round(Z.zz(50+i));k.R(P[i][0],P[i][1],w,h,'#9e774f');if(w>1)k.R(P[i][0],P[i][1],1,1,'#7e5836')}},
 zahnlos:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),S=Z.schatten,Li=Z.licht,x;
  for(x=-8;x<=8;x+=2){k.R(x,46-(Math.abs(x)>5?0:1),1,2,S);k.R(x,54,1,2,S)}       // Kräuselfalten über und unter dem Mund
  k.R(-7,50,14,1,'#3e2016');k.R(-9,51,2,1,S);k.R(7,51,2,1,S);                     // eingefallener Mundstrich
  for(x=-6;x<=6;x++)k.R(x,58+Math.round(x*x*.05),1,1,Li)},                       // Kinn nach oben gedrückt
 zahnluecke:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),s=seite(Z,1)*3;
  k.R(s-3,50,2,2,'#24201d');k.R(s-1,50,3,3,'#d8c499');k.R(s-1,50,2,2,'#f6ecd0');k.R(s+1,52,1,1,'#b49c6c');k.R(s+2,50,2,2,'#24201d')},
 augenklappe:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),s=seite(Z,2),ex=s*15,Le=Z.toene('#24201d');
  k.L(ex-s*5,22,-s*29,8,'#0e0c0b');k.L(ex-s*5,23,-s*29,9,'#3e3934');k.L(ex+s*5,26,s*31,30,'#0e0c0b');k.L(ex+s*5,27,s*31,31,'#3e3934');   // Riemen
  k.F(20,32,function(y){var u=(y-26)/6.5,w=7*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[ex-w,ex+w]},Le,{glanz:1,unten:1});
  k.R(ex-2,24,2,1,'#5c5650');k.R(ex+3,29,1,1,'#5c5650')},                          // Naht, abgewetzt
 verpruegelt:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),s=seite(Z,3),ex=s*15,x;
  k.R(ex-4,20,9,1,'#864075');k.R(ex-6,21,13,2,'#864075');k.R(ex-7,23,3,7,'#5e2250');k.R(ex+5,23,3,7,'#864075');k.R(ex-6,30,13,2,'#5e2250');k.R(ex-5,32,11,2,'#3b1032');k.R(ex-3,34,7,1,'#5e2250');k.R(ex-5,22,2,1,'#b46aa0');   // Veilchen
  k.F(4,11,function(y){var u=(y-7.5)/3.8,w=5*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[-s*12-w,-s*12+w]},Z.toene('#ba815a'),{glanz:1});k.R(-s*12-1,6,2,1,'#b8351f');  // Beule
  k.R(-3,41,1,5,'#8c1a10');k.R(-3,46,1,1,'#5d0b07');k.R(2,41,1,3,'#8c1a10');      // Nasenbluten
  k.R(s*5,49,2,3,'#b8351f');k.R(s*5,52,1,2,'#8c1a10');                            // aufgeplatzte Lippe
  for(x=0;x<4;x++)k.R(-s*(16+x),40+x*2,1,2,'#8c1a10')},                            // Kratzer
 'gebrochene-nase':function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),s=seite(Z,4),S=Z.schatten,Li=Z.licht;
  var O='#3e2016';k.L(s,28,s*3,33,O);k.L(s*3,33,s*4,35,O);k.L(s*4,35,s*2,41,O);k.L(-s,29,s*1,33,S);k.L(s,33,-s,40,S);k.R(s*3-(s>0?1:0),31,2,2,Li);k.R(s*2,32,1,1,Li);k.R(-s*2,34,1,4,Li)},   // Höcker, Knick
 holzbein:function(Z){if(Z.ebene!=='vorn')return;var r=Z.r,x0=Z.x0,W=Z.toene('#8c602e'),Le=Z.toene('#482a10'),Ei=Z.toene('#5c5650'),y,i;
  // Holzbein schräg über der linken Schulter: dünne Spitze mit Eisenring oben, unten die Schale für den Stumpf mit zwei Lederriemen und Schnalle
  function mitte(y){return x0-28-(y-42)*.62}
  zeilen(r,42,103,function(y){var w=y<54?1.5:y<80?2.5+(y-54)*.04:3.5+(y-80)*.42;return[mitte(y)-w,mitte(y)+w]},W,2);
  for(y=50;y<100;y+=6)r(mitte(y)-1,y,1,3,W.d);                                    // Maserung
  zeilen(r,41,44,function(y){return[mitte(y)-3,mitte(y)+3]},Ei);r(mitte(41)-1,41,2,1,Ei.h);
  r(mitte(80)-3,80,7,1,W.o);r(mitte(81)-3,81,7,1,W.h);                            // Kante der Schale
  for(i=0;i<2;i++){y=88+i*7;Z.linie(mitte(y)-11,y-1,mitte(y)+11,y+2,Le.o,2);Z.linie(mitte(y)-10,y-1,mitte(y)+10,y+1,Le.l,1)}
  Z.kasten(Math.round(mitte(91))+6,90,3,3,Z.toene('#9a7a28'));                    // Schnalle
  // Faust, die es festhält (einfache Zeilen statt Z.faust: hält die 1-ms-Grenze), Ärmel in der Kleidfarbe
  var fx=Math.round(mitte(66))-5,K=Z.toene(Z.aus&&Z.aus.kleidung!=='lendentuch'&&Z.aus.tuch||Z.haut),H=Z.toene(Z.haut);H.d=Z.schatten;
  zeilen(r,72,103,function(y){var u=(y-72)*.3;return[fx+1+u,fx+14+u]},K,3);
  zeilen(r,61,71,function(y){return[fx,fx+13]},H,11);r(fx,61,13,1,H.o);r(fx,71,13,1,H.d);for(i=0;i<3;i++)r(fx+4+i*3,62,1,7,H.o);r(fx-2,66,6,4,H.m);r(fx-2,66,6,1,H.l);r(fx-3,66,1,4,H.o)},
 armschlinge:function(Z){if(Z.ebene!=='rumpf')return;var x0=Z.x0,Le=Z.toene('#b49c6c'),y;
  Z.linie(x0+12,79,x0+30,103,Le.o,3);Z.linie(x0+12,79,x0+30,103,Le.m,2);         // Schlinge um den Hals
  zeilen(Z.r,86,103,function(y){return[x0-34+(103-y)*.4,x0+20+(y-86)*.5]},Le);
  for(y=90;y<103;y+=4)Z.linie(x0-28+(103-y)*.4,y,x0+10,y+2,Le.d,1);              // Falten im Leinen
  Z.r(x0-6,92,5,3,'#8c1a10');Z.r(x0-5,95,3,1,'#5d0b07');Z.r(x0-4,91,2,1,'#b8351f')},   // Blutfleck
 'graue-straehnen':function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z,true),i,s;
  for(i=0;i<6;i++){var x=-20+i*8+Math.round(Z.zz(60+i)*3);k.L(x,-5+(i%2),x+3,8+(i%3),GRAU[1+(i%2)]);k.R(x+1,-2,1,2,GRAU[0])}
  for(s=-1;s<=1;s+=2)for(i=0;i<3;i++)k.L(s*(26+i),12+i*2,s*(27+i),26+i*2,GRAU[i===1?2:1])},
 geheimratsecken:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z,true),T=Z.toene(Z.haut),s;T.d=Z.schatten;
  for(s=-1;s<=1;s+=2)k.F(1,14,function(y){var a=s*(11+(14-y)*.15),b=s*(22-(14-y)*.35);return[Math.min(a,b),Math.max(a,b)]},T,{glanz:1});
  for(s=-1;s<=1;s+=2){k.R(s*12,2,1,2,GRAU[1]);k.R(s*20,6,1,2,GRAU[2])}},
 'grauer-bart':function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z),i;
  for(i=0;i<34;i++){var x=-18+Math.round(Z.zz(70+i)*36),y=44+Math.round(Z.zz(110+i)*17);if(Math.abs(x)<8&&y>47&&y<54)continue;k.R(x,y,1,1,GRAU[1+(i%2)])}
  k.L(-3,55,-2,62,GRAU[2]);k.L(3,56,2,62,GRAU[1])},
 kopfverband:function(Z){if(Z.ebene!=='kopf')return;var k=kopf(Z,true),Le=Z.toene('#d8c499'),x;
  k.Q(2,12,function(y){return[-31,31]},Le);k.R(-30,12,61,1,Le.o);
  for(x=-28;x<=24;x+=8)k.L(x,2,x+6,12,Le.d);                                      // Wicklungen
  k.Q(-6,3,function(y){var w=26-(3-y)*1.6;return w<6?null:[-w,w]},Le);           // Lage über den Scheitel
  k.R(-30,12,4,6,Le.m);k.R(-29,18,3,4,Le.d);                                      // loses Ende
  k.R(14,4,7,5,'#8c1a10');k.R(15,5,4,2,'#b8351f');k.R(16,9,2,2,'#5d0b07')}         // Blutfleck
};

// ── Anmelden ──
function varianten(){var d=daten();if(!d)return[];return d.varianten.map(function(e){var z=ZEICHNE[e.kurz];if(!z)return null;
 return{id:NAME+':'+e.kurz,stand:e.stand||'*',feld:e.feld,anteil:e.anteil,wenn:e.wenn||null,zeichne:z,mini:e.mini,karte:e.karte,de:e.de,witz:e.witz}}).filter(Boolean)}
var L=varianten();
L.forEach(function(v){var P=root.PORTRAIT;try{if(P&&typeof P.variante==='function')P.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)}catch(e){}});
var A={NAME:NAME,varianten:L,ZEICHNE:ZEICHNE};
root.PV_ALTER=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
