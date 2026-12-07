// WAS DIE DATEI TUT: Berufsmerkmale „Küche, Schenke und Handel“ für die Profilbilder (AT3 Schritt PB2b2, BEWEGUNG_FAHRPLAN.md): zeichnet die 37 Dinge in der Hand,
// die der Katalog daten/portraits.json diesem Paket gibt (wer = PB2b2: Breischüssel, Mehlsack, Brotlaib, Hackbeil … und die Dinge der Buden), die Spur „mehl“
// und ein paar kleine Berufszeichen (Fliegen beim Garumsieder, Mehl im Haar des Müllers, Anker am Handrücken des Hafenarbeiters). 33 Berufe: Küche, Schenke, Handel, Buden.
// Meldet sich bei PORTRAIT.teil('hand', id, fn), PORTRAIT.teil('spuren', 'mehl', fn) und PORTRAIT.beruf(id, fn) an (PB1, portraitbild.js); geladen von portraitbild.js
// (pakete[].datei), im Kampfkern per importScripts, in Node per require. Fehlt die Anmeldestelle, passiert nichts.
// Zeichnen wie PB1 im Stil des 1.0-Gesichts: Z.form (Umriss, Licht links oben, Schatten rechts), Z.kasten, Z.linie, Z.toene; Faust bei Z.hand = {x, y} (links oben der Faust,
// 19 × 14, Daumen links unten), Rumpfbild 160 × 104, der Kopf steht in der Mitte (x 50–110), Dinge darum rechts der Faust und darüber. Lage der Faust je Ding in PORTRAIT.HANDLAGE.
// Jede Ebene wird einmal je Person vorgezeichnet (Z.t = 0, nichts bewegt sich), Kosten also nur beim ersten Bild. Farben: Grundfarben aus AT3-64 (Katalog), Licht und Schatten über Z.toene.
// Keine gemalten Menschen oder Tiere (Regel 22): Insekten sind Punkte, Rattenschwanz und Löwentatze sind Reste, der Schrumpfkopf ist ein Lederbeutel mit Stichen.
// Notausschalter ?pb2b2=0 (Kern-Adresse): Datei meldet nichts an, die Berufe bleiben bei PB1 (Faust ohne Ding).
(function(root){
'use strict';
if(root.location&&/[?&]pb2b2=0/.test(root.location.search||''))return;
var P=root.PORTRAIT;
if(!P&&typeof require==='function'&&typeof __dirname!=='undefined'){try{P=require(require('path').join(__dirname,'portraitbild.js'))}catch(e){}}
if(!P||typeof P.teil!=='function')return;

// ── Werkzeug ──
function T(Z,c){return Z.toene(c)}
function fb(Z,id,i,s){var f=Z.f('hand',id)||[];return f[i]||s}
function px(Z,pts,c){for(var i=0;i<pts.length;i+=2)Z.r(pts[i],pts[i+1],1,1,c)}
function oval(cx,cy,rx,ry){return function(y){var u=(y-cy)/ry;if(u*u>1)return null;var w=rx*Math.sqrt(1-u*u);return[cx-w,cx+w+1]}}
// Krug: Bauch um cy, Hals oben; Henkel links
function krug(Z,cx,top,bot,bw,hw,Tk,henkel){var mid=(top+bot)/2+2;
 Z.form(top,bot,function(y){if(y<top+4)return[cx-hw,cx+hw+1];var u=(y-mid)/((bot-top)/2+1),w=Math.max(hw,bw*Math.sqrt(Math.max(0,1-u*u)));return[cx-w,cx+w+1]},Tk,{glanz:1,unten:1});
 Z.r(cx-hw-1,top-1,hw*2+3,2,Tk.l);Z.r(cx-hw-1,top-1,hw*2+3,1,Tk.o);
 if(henkel){for(var i=0;i<9;i++){var a=i/8*3.14,hx=cx-bw-1-Math.round(Math.sin(a)*4),hy=top+4+i*1.3;Z.r(hx-1,hy,3,2,Tk.o);Z.r(hx,hy,1,1,Tk.l)}}}
// Krug mit Schaum (Bierkrug); breite b, Höhe h, x links, y oben
function humpen(Z,x,y,b,h,Th,Ts,ring){Z.form(y,y+h,function(){return[x,x+b]},Th,{lo:.2,hi:.72,unten:1});
 for(var i=0;i<2;i++){var ry=y+3+i*(h-7);Z.r(x,ry,b,2,ring.d);Z.r(x,ry,b,1,ring.l)}
 for(i=0;i<6;i++){var hy=y+3+i*1.4,hx=x+b+Math.round(Math.sin(i/5*3.14)*4);Z.r(hx,hy,2,2,Th.o);Z.r(hx,hy,1,1,Th.l)}
 Z.form(y-4,y+1,function(yy){var d=y+1-yy;return[x-1+(d>3?2:0),x+b+1-(d>3?2:0)]},Ts,{lo:.15,hi:.8});
 Z.r(x+1,y+1,2,5,Ts.m);Z.r(x+1,y+6,1,2,Ts.l)}   // Schaum läuft über

// ── Dinge in der Hand (id → Zeichner; x, y = Faust links oben) ──
var DING={
 breischuessel:function(Z,x,y){var B=T(Z,fb(Z,'breischuessel',0,'#955f3f')),Br=T(Z,fb(Z,'breischuessel',1,'#d8c499')),L=T(Z,'#8c602e'),cx=x+10;
  Z.form(y-13,y-8,function(yy){var w=13-(y-8-yy)*1.9;return[cx-w,cx+w+1]},Br,{lo:.2,hi:.75});
  px(Z,[cx-6,y-10,cx+3,y-11,cx+7,y-9,cx-2,y-12],Br.d);
  Z.form(y-8,y+3,function(yy){var k=(yy-y+8)/11,w=15-6*k*k;return[cx-w,cx+w+1]},B,{glanz:1,unten:1});Z.r(cx-15,y-8,31,1,B.l);
  Z.r(cx+3,y-36,3,25,L.o);Z.r(cx+4,y-36,1,24,L.l);Z.kasten(cx+2,y-39,5,3,L)},   // der Löffel steht
 mehlsack:function(Z,x,y){var S=T(Z,fb(Z,'mehlsack',0,'#d8c499')),M=T(Z,fb(Z,'mehlsack',1,'#f6ecd0'));
  Z.form(y-24,y+26,function(yy){var u=(yy-y-3)/27,w=19*Math.sqrt(Math.max(0,1-u*u*u*u))+(yy<y-17?-6:0);return w<3?null:[x+21-w,x+21+w]},S,{lo:.2,hi:.62,unten:1});
  Z.kasten(x+15,y-29,12,5,T(Z,'#8c602e'));Z.r(x+18,y-33,6,4,S.d);Z.r(x+19,y-33,4,1,S.l);
  for(var i=0;i<4;i++)Z.linie(x+7+i*7,y-14+i*3,x+10+i*7,y+12+i*2,S.d,1);
  Z.r(x+30,y+18,5,4,'#24140a');Z.r(x+31,y+19,3,2,'#0e0c0b');for(i=0;i<5;i++)Z.r(x+31+(i%2),y+23+i*3,1,1,i%2?M.m:M.h);   // Mauseloch, Mehl rieselt
  px(Z,[x+12,y-6,x+26,y,x+20,y+9,x+9,y+14],M.h);Z.faust(x,y)},
 brotlaib:function(Z,x,y){var A=T(Z,fb(Z,'brotlaib',0,'#9c6a20')),K=T(Z,fb(Z,'brotlaib',1,'#c8963e')),cx=x+10;
  Z.form(y-15,y+1,function(yy){var u=(yy-y+7)/8.5,w=15*Math.sqrt(Math.max(0,1-u*u));if(w<2)return null;var xr=cx+w+1;if(yy<y-7)xr=Math.min(xr,cx+6+((yy&1)?1:-1));return[cx-w,xr]},K,{glanz:1,unten:1,lo:.25,hi:.6});
  for(var i=0;i<3;i++)Z.linie(cx-9+i*6,y-6,cx-5+i*6,y-11,A.d,1);Z.r(cx+5,y-8,2,1,A.o);Z.r(cx+7,y-7,6,1,A.o);px(Z,[cx+6,y-14,cx+6,y-12,cx+7,y-10],A.o)},   // angebissen
 hackbeil:function(Z,x,y){var E=T(Z,fb(Z,'hackbeil',0,'#7f7870')),Bl=fb(Z,'hackbeil',1,'#8c1a10'),H=T(Z,'#8c602e');
  Z.r(x+8,y-14,4,32,H.o);Z.r(x+9,y-14,1,31,H.l);
  Z.form(y-33,y-14,function(yy){return[x+3,x+31]},E,{lo:.1,hi:.85,unten:1});Z.r(x+3,y-15,28,1,E.h);Z.r(x+5,y-31,2,2,E.o);
  px(Z,[x+20,y-28,x+21,y-27,x+14,y-22,x+25,y-20,x+26,y-19,x+18,y-17],Bl);
  Z.r(x+27,y-14,2,5,Bl);Z.r(x+28,y-9,1,2,Bl);Z.r(x+28,y-1,1,2,Bl);Z.r(x+29,y+9,1,2,Bl);Z.r(x+29,103-1,2,1,Bl)},   // tropft bis auf den Rahmen
 wurst:function(Z,x,y){var W=T(Z,fb(Z,'wurst',0,'#955f3f')),D=fb(Z,'wurst',1,'#8c1a10'),i,P=[];
  for(i=0;i<9;i++){var a=i/8,px_=x-8+a*38,py=y+2-Math.sin(a*3.14)*9+(a>.6?(a-.6)*30:0);P.push([px_,py])}
  for(i=0;i<P.length;i++){Z.form(P[i][1]-2,P[i][1]+2,function(){return[P[i][0]-2,P[i][0]+3]},W,{lo:.2,hi:.7,unten:1});if(i)Z.r((P[i][0]+P[i-1][0])/2,(P[i][1]+P[i-1][1])/2,1,1,'#24140a')}
  Z.r(P[3][0]-1,P[3][1]-1,2,1,'#c3a347');Z.r(P[3][0]+1,P[3][1]-1,1,1,'#e8cc70');   // ein Ring steckt drin
  for(i=0;i<3;i++)Z.r(P[i*3][0],P[i*3][1]+1,1,1,D)},
 raeucherfisch:function(Z,x,y){var F=T(Z,fb(Z,'raeucherfisch',0,'#6d440e')),G=T(Z,fb(Z,'raeucherfisch',1,'#9c6a20')),I=T(Z,'#5c5650'),cx=x+24;
  Z.linie(x+12,y+4,cx,y+4,I.m,1);Z.r(cx,y+4,1,4,I.m);Z.r(cx-2,y+7,1,2,I.m);
  Z.form(y+9,y+38,function(yy){var u=(yy-y-21)/13,w=5.5*Math.sqrt(Math.max(0,1-u*u))+(yy>y+33?(yy-y-33)*.9:0);return w<1?null:[cx-w,cx+w+1]},F,{glanz:1,unten:1});
  for(var i=0;i<4;i++)Z.r(cx-3,y+14+i*4,6,1,G.m);
  Z.r(cx-2,y+12,2,2,'#f6ecd0');Z.r(cx-2,y+13,1,1,'#0e0c0b');Z.r(cx-3,y+11,4,1,F.o)},   // vorwurfsvolles Auge
 kaeselaib:function(Z,x,y){var K=T(Z,fb(Z,'kaeselaib',0,'#e8cc70')),G=fb(Z,'kaeselaib',1,'#6f8c39'),cx=x+10;
  Z.form(y-8,y+2,function(){return[cx-16,cx+17]},T(Z,'#c3a347'),{lo:.2,hi:.7,unten:1});
  Z.form(y-14,y-8,function(yy){var w=16-Math.max(0,y-11-yy)*1.5;return[cx-w,cx+w+1]},K,{glanz:1});
  for(var i=0;i<12;i++){var gx=cx-16+((i*11)%33),gy=(i%3)?y-8+(i%5)*2:y-14+(i%4);Z.r(gx,gy,(i%3)?2:1,1,i%2?G:'#8fab50')}
  Z.r(cx-5,y-4,2,2,T(Z,'#c3a347').o);Z.r(cx+7,y-2,2,1,T(Z,'#c3a347').o)},
 kochloeffel:function(Z,x,y){var H=T(Z,fb(Z,'kochloeffel',0,'#8c602e')),i;
  for(i=0;i<54;i++){var lx=x+17-i*0.0+(i*0.24),ly=y+14-i;Z.r(lx-1,ly,4,1,H.o);Z.r(lx,ly,1,1,H.l);Z.r(lx+1,ly,1,1,H.m)}
  var sx=x+30,sy=y-46;Z.form(sy-5,sy+6,oval(sx,sy,5,6),T(Z,'#3e2016'),{glanz:1,unten:1});px(Z,[sx-2,sy-2,sx+1,sy+1,sx,sy-4],'#0e0c0b')},   // angekohlt
 bratenspiess:function(Z,x,y){var E=T(Z,fb(Z,'bratenspiess',0,'#5c5650')),F=T(Z,fb(Z,'bratenspiess',1,'#9c6a20'));
  Z.linie(x-6,y+4,x+44,y-16,E.o,2);Z.linie(x-6,y+3,x+44,y-17,E.l,1);
  Z.form(y-26,y-5,function(yy){var u=(yy-y+15)/11,w=10*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[x+29-w,x+29+w+1]},F,{glanz:1,unten:1,lo:.2,hi:.6});
  for(var e=0;e<2;e++){var ex=x+24+e*9;Z.r(ex,y-28,3,2,F.d);Z.r(ex+1,y-30,1,2,F.d);Z.r(ex+1,y-28,1,1,'#ba815a')}   // kleine Öhrchen
  px(Z,[x+23,y-18,x+33,y-13,x+27,y-10,x+31,y-21],F.o);Z.r(x+30,y-4,1,2,'#e8cc70');Z.r(x+30,y-1,1,1,'#e8cc70')},
 pastete:function(Z,x,y){var K=T(Z,fb(Z,'pastete',0,'#c8963e')),D=T(Z,fb(Z,'pastete',1,'#9c6a20')),cx=x+10;
  Z.form(y-4,y+2,function(yy){return[cx-14+(yy-y+4)*.5,cx+15-(yy-y+4)*.5]},D,{unten:1});
  Z.form(y-14,y-4,function(yy){var u=(y-4-yy)/10,w=14*Math.sqrt(Math.max(0,1-u*u));return[cx-w,cx+w+1]},K,{glanz:1,lo:.25,hi:.65});
  for(var i=-2;i<=2;i++)Z.linie(cx+i*5-2,y-5,cx+i*5+2,y-12,D.d,1);
  var R='#d9a47b',Rd=T(Z,R).d;for(i=0;i<14;i++){var tx=cx+13+i*.9,ty=y-5-Math.sin(i/13*4.2)*4-i*.4;Z.r(tx,ty,1,1,R);Z.r(tx,ty+1,1,1,Rd)}},   // ein Schwanz schaut heraus
 honigkuchen:function(Z,x,y){var K=T(Z,fb(Z,'honigkuchen',0,'#9a7a28')),Ho=T(Z,fb(Z,'honigkuchen',1,'#e8cc70'));
  Z.form(y-12,y-1,function(yy){return[x-2,x+23-(yy<y-9?1:0)]},K,{lo:.2,hi:.7,unten:1});
  Z.r(x-1,y-12,23,2,Ho.m);Z.r(x,y-12,8,1,Ho.h);for(var i=0;i<4;i++){Z.r(x+2+i*6,y-10,2,3+(i%2)*3,Ho.m);Z.r(x+2+i*6,y-10,1,2,Ho.h)}
  Z.r(x+5,y+1,1,4,Ho.m);Z.r(x+13,y+1,1,6,Ho.m);Z.r(x+13,y+2,1,1,Ho.h);px(Z,[x+4,y-7,x+10,y-5,x+17,y-8],K.d)},   // klebt an den Fingern
 fischsossenkrug:function(Z,x,y){var K=T(Z,fb(Z,'fischsossenkrug',0,'#6c3f28')),G=fb(Z,'fischsossenkrug',1,'#8ec0cc'),cx=x+10;
  krug(Z,cx,y-30,y+2,12,4,K,true);Z.r(cx-10,y-16,21,2,G);Z.r(cx-10,y-16,21,1,T(Z,G).h);Z.r(cx+2,y-29,2,6,K.o);
  px(Z,[cx+9,y-37,cx-6,y-41,cx+15,y-30],'#0e0c0b');px(Z,[cx+10,y-38,cx-5,y-42,cx+16,y-31],'#d2cbbe')},   // Fliegen, drei Punkte
 oelkanne:function(Z,x,y){var K=T(Z,fb(Z,'oelkanne',0,'#9c6a20')),O=fb(Z,'oelkanne',1,'#c3a347'),cx=x+10;
  Z.form(y-16,y+2,oval(cx,y-7,11,9),K,{glanz:1,unten:1});
  for(var i=0;i<20;i++){var lx=cx+6+i*1.2,ly=y-14-i*.9;Z.r(lx,ly,3,3,K.o);Z.r(lx,ly,2,1,K.l)}
  Z.kasten(cx-3,y-19,6,3,K);Z.r(cx+31,y-29,2,2,O);Z.r(cx+32,y-25,1,2,O);Z.r(cx+32,y-20,1,1,T(Z,O).h)},   // tropft
 loewentatze:function(Z,x,y){var Ta=T(Z,fb(Z,'loewentatze',0,'#9a7a28')),Te=T(Z,fb(Z,'loewentatze',1,'#a69f95')),cx=x+12;
  Z.form(y-4,y+2,oval(cx,y-1,21,3.5),Te,{glanz:1,unten:1});
  Z.form(y-18,y-3,function(yy){var u=(yy-y+10)/8,w=10*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[cx-w,cx+w+1]},Ta,{glanz:1,lo:.2,hi:.65});
  for(var i=0;i<4;i++){var zx=cx-9+i*6;Z.form(y-22,y-17,oval(zx,y-19,3,3),Ta);Z.r(zx,y-25,1,3,'#f6ecd0');Z.r(zx+1,y-24,1,1,'#d2cbbe')}   // Krallen noch dran
  px(Z,[cx-18,y-5,cx-16,y-6,cx-15,y-4,cx+15,y-6,cx+17,y-5,cx+16,y-7],'#536f26');px(Z,[cx-17,y-5,cx+16,y-6],'#8fab50')},   // mit Petersilie
 essigkrug:function(Z,x,y){var K=T(Z,fb(Z,'essigkrug',0,'#955f3f')),V=fb(Z,'essigkrug',1,'#3b1032'),cx=x+10;
  krug(Z,cx,y-24,y+2,10,4,K,true);Z.r(cx-4,y-25,9,2,V);Z.r(cx+3,y-23,2,6,V);Z.r(cx+4,y-17,1,2,V);px(Z,[cx-5,y-10,cx+6,y-6],K.d)},
 malzschaufel:function(Z,x,y){var H=T(Z,fb(Z,'malzschaufel',0,'#8c602e')),Ko=fb(Z,'malzschaufel',1,'#c3a347');
  Z.r(x+8,y-30,4,44,H.o);Z.r(x+9,y-30,1,43,H.l);Z.r(x+10,y-30,1,43,H.m);
  Z.form(y-48,y-29,function(yy){var w=yy>y-34?14-(yy-y+34)*2.4:14;return[x+10-w,x+11+w]},H,{lo:.2,hi:.7,unten:1});
  Z.r(x-3,y-48,27,2,H.d);Z.r(x-3,y-34,27,1,H.d);   // Kante: flach wie ein Brett
  Z.form(y-53,y-47,function(yy){var w=12-(y-47-yy)*1.7;return[x+10-w,x+11+w]},T(Z,Ko),{glanz:1,lo:.2,hi:.7});
  for(var i=0;i<14;i++)Z.r(x-1+(i*7)%23,y-52+(i%4)*2,1,1,i%2?T(Z,Ko).d:T(Z,Ko).h)},   // gewendet im Dunkeln
 bierkrug:function(Z,x,y){humpen(Z,x-3,y-20,22,22,T(Z,fb(Z,'bierkrug',0,'#69421c')),T(Z,fb(Z,'bierkrug',1,'#f6ecd0')),T(Z,'#3e3934'))},
 bierkruege:function(Z,x,y){var Th=T(Z,fb(Z,'bierkruege',0,'#69421c')),Ts=T(Z,fb(Z,'bierkruege',1,'#f6ecd0')),Ri=T(Z,'#3e3934');
  for(var i=3;i>=0;i--)humpen(Z,x-8+i*11,y-16-(i%2)*3,9,16,Th,Ts,Ri)},   // alle in einer Hand
 methorn:function(Z,x,y){var Ho=T(Z,fb(Z,'methorn',0,'#d8c499')),M=fb(Z,'methorn',1,'#e8cc70'),i;
  for(i=0;i<26;i++){var a=i/25,hx=x+2+a*30,hy=y-24+a*a*22,w=Math.max(1,6-a*5);Z.form(hy-w,hy+w,function(){return[hx,hx+2]},Ho,{lo:.3,hi:.7})}
  Z.r(x,y-31,4,13,Ho.o);Z.r(x+1,y-30,2,11,M);Z.r(x+1,y-30,1,4,T(Z,M).h);for(i=0;i<3;i++)Z.r(x+6+i*7,y-24+i*4,1,4,Ho.d);
  Z.r(x+3,y-33,2,1,'#e8cc70');Z.r(x+5,y-33,1,1,'#0e0c0b');Z.r(x+3,y-34,2,1,'#d2cbbe')},   // eine Biene, drei Punkte
 weinheber:function(Z,x,y){var K=T(Z,fb(Z,'weinheber',0,'#9c6a20')),W=fb(Z,'weinheber',1,'#5e2250');
  Z.r(x+8,y-44,4,62,K.o);Z.r(x+9,y-44,1,61,K.l);Z.r(x+10,y-44,1,61,K.m);
  Z.form(y-34,y-20,oval(x+10,y-27,6,7),K,{glanz:1,unten:1});Z.r(x+7,y-27,7,3,W);Z.r(x+9,y-46,3,2,K.d);
  Z.r(x+9,y+17,2,2,W);Z.r(x+12,y+12,1,2,W)},
 gewuerzschale:function(Z,x,y){var S=T(Z,fb(Z,'gewuerzschale',0,'#955f3f')),G=fb(Z,'gewuerzschale',1,'#e8cc70'),cx=x+10;
  Z.form(y-14,y-6,function(yy){var w=12-(y-6-yy)*1.3;return[cx-w,cx+w+1]},T(Z,G),{lo:.2,hi:.5});
  Z.form(y-13,y-6,function(yy){var w=Math.max(0,10-(y-6-yy)*1.3);return w<1?null:[cx+1,cx+w+1]},T(Z,'#b8351f'),{lo:.1,hi:.6});
  Z.form(y-6,y+2,function(yy){var w=15-(yy-y+6)*.8;return[cx-w,cx+w+1]},S,{glanz:1,unten:1});px(Z,[cx-8,y-8,cx+4,y-9,cx-2,y-12,cx+13,y+4,cx+15,y+8],T(Z,'#5c5650').d)},   // Pfeffer mit Beimischung
 handwaage:function(Z,x,y){var H=T(Z,fb(Z,'handwaage',0,'#9c6a20')),E=T(Z,fb(Z,'handwaage',1,'#7f7870')),Hs=T(Z,Z.haut),cx=x+10;
  Z.r(cx-1,y-34,3,35,H.o);Z.r(cx,y-34,1,34,H.l);Z.linie(cx-18,y-32,cx+20,y-36,E.o,2);Z.linie(cx-18,y-33,cx+20,y-37,E.l,1);Z.kasten(cx-1,y-38,3,3,E);
  Z.linie(cx-18,y-32,cx-22,y-18,E.d,1);Z.linie(cx-18,y-32,cx-14,y-18,E.d,1);Z.form(y-18,y-15,function(yy){return[cx-24+(yy-y+18),cx-11-(yy-y+18)]},E,{unten:1});
  Z.linie(cx+20,y-36,cx+16,y-12,E.d,1);Z.linie(cx+20,y-36,cx+24,y-12,E.d,1);Z.form(y-12,y-9,function(yy){return[cx+14+(yy-y+12),cx+27-(yy-y+12)]},E,{unten:1});
  Z.form(y-17,y-11,function(yy){return[cx+19,cx+25-(yy<y-15?1:0)]},Hs,{glanz:1,unten:1});Z.r(cx+20,y-17,4,1,'#d2cbbe')},   // der Daumen auf der Schale
 kiste:function(Z,x,y){var H=T(Z,fb(Z,'kiste',0,'#8c602e')),E=T(Z,fb(Z,'kiste',1,'#5c5650')),i;
  Z.kasten(x-2,y-28,38,30,H);for(i=1;i<4;i++){Z.r(x-2,y-28+i*7.5,38,1,H.o);Z.r(x-2,y-27+i*7.5,38,1,H.l)}
  [[x-2,y-28],[x+31,y-28],[x-2,y-3],[x+31,y-3]].forEach(function(p){Z.kasten(p[0],p[1],5,5,E)});
  Z.r(x+16,y-23,3,11,'#f6ecd0');Z.r(x+12,y-14,11,2,'#f6ecd0');Z.r(x+14,y-12,7,2,'#f6ecd0');Z.r(x+16,y-10,3,2,'#f6ecd0');   // Pfeil nach unten: steht auf dem Kopf
  Z.faust(x,y)},
 kornschaufel:function(Z,x,y){var H=T(Z,fb(Z,'kornschaufel',0,'#69421c')),Ko=T(Z,fb(Z,'kornschaufel',1,'#e8cc70')),cx=x+12;
  Z.form(y-12,y+1,function(yy){var w=14-Math.max(0,yy-y+4)*1.2;return[cx-w,cx+w+1]},H,{lo:.2,hi:.7,unten:1});
  Z.form(y-19,y-11,function(yy){var w=13-(y-11-yy)*1.4;return[cx-w,cx+w+1]},Ko,{glanz:1});px(Z,[cx-7,y-13,cx-2,y-15,cx+4,y-14,cx+8,y-12,cx,y-17],Ko.d);
  var R='#d9a47b';for(var i=0;i<12;i++){var tx=cx+4+i,ty=y-17-Math.round(Math.sin(i/11*3.6)*5);Z.r(tx,ty,1,1,R);Z.r(tx,ty+1,1,1,T(Z,R).d)}},   // die Ratten zählen mit
 zuegel:function(Z,x,y){var L=T(Z,fb(Z,'zuegel',0,'#482a10')),M=T(Z,fb(Z,'zuegel',1,'#69421c'));
  Z.linie(x+17,y+3,158,y-9,L.o,2);Z.linie(x+17,y+3,159,y-10,M.l,1);Z.linie(x+17,y+8,158,y-3,L.o,2);Z.linie(x+17,y+8,159,y-4,M.m,1);
  for(var i=0;i<10;i++){var a=i/9;Z.r(x-2+a*6,y+12+Math.sin(a*3.14)*7,2,2,L.o);Z.r(x-2+a*6,y+12+Math.sin(a*3.14)*7,1,1,M.l)}},   // straff aus dem Bild
 rechenbrett:function(Z,x,y){var R=T(Z,fb(Z,'rechenbrett',0,'#69421c')),K=T(Z,fb(Z,'rechenbrett',1,'#c8963e')),i,j;
  Z.kasten(x-8,y-24,34,24,R);Z.r(x-5,y-21,28,18,R.o);
  for(i=0;i<4;i++){var ry=y-19+i*4;Z.r(x-5,ry+1,28,1,'#a69f95');for(j=0;j<5;j++){var bx=x-4+((i*3+j*5)%7)+j*4+(j>2?6:0);if(i===2&&j===4)continue;Z.r(bx,ry,3,3,K.m);Z.r(bx,ry,1,1,K.h);Z.r(bx+2,ry+2,1,1,K.d)}}
  Z.form(y-12,y-7,function(yy){return[x+17,x+23]},T(Z,Z.haut),{glanz:1,unten:1})},   // eine Kugel unter dem Daumen
 ladehaken:function(Z,x,y){var E=T(Z,fb(Z,'ladehaken',0,'#5c5650')),H=T(Z,fb(Z,'ladehaken',1,'#69421c')),i;
  Z.kasten(x-4,y+3,27,4,H);Z.r(x+8,y-22,4,24,E.o);Z.r(x+9,y-22,1,23,E.l);
  for(i=0;i<=12;i++){var a=3.14+i/12*3.6,hx=x+18+Math.cos(a)*8,hy=y-22-Math.sin(a)*8;Z.r(hx-1,hy-1,3,3,E.o);Z.r(hx,hy,1,1,i<6?E.l:E.m)}
  Z.r(x+25,y-20,1,3,E.h);Z.r(x+25,y-17,1,1,'#d2cbbe')},   // für Säcke und Meinungen
 kalfateisen:function(Z,x,y){var E=T(Z,fb(Z,'kalfateisen',0,'#5c5650')),W=fb(Z,'kalfateisen',1,'#b49c6c'),i;
  Z.r(x+8,y-18,4,20,E.o);Z.r(x+9,y-18,1,19,E.l);Z.form(y-28,y-18,function(yy){var w=2+(y-18-yy)*.5;return[x+10-w,x+11+w]},E,{glanz:1});Z.r(x+4,y-29,13,1,E.h);
  for(i=0;i<7;i++){var wx=x+13+i*2;Z.linie(wx,y-14+(i%3),wx+3+(i%2)*2,y+2+i*2,i%2?'#24140a':W,1)}Z.r(x+14,y-15,8,3,T(Z,W).m);Z.r(x+15,y-15,4,1,T(Z,W).h)},   // teerige Fasern
 muenzstapel:function(Z,x,y){var G=T(Z,fb(Z,'muenzstapel',0,'#c3a347')),H=T(Z,fb(Z,'muenzstapel',1,'#e8cc70')),i,cx=x+10;
  for(i=0;i<6;i++){var cy=y-3-i*3,ox=((i*5)%3)-1;Z.r(cx-7+ox,cy-1,15,4,G.o);Z.r(cx-6+ox,cy,13,2,G.m);Z.r(cx-6+ox,cy,13,1,i===5?H.h:G.l);Z.r(cx+4+ox,cy+1,2,1,G.d)}
  var gx=x+25,Gl=T(Z,'#8ec0cc'),S=T(Z,Z.haut);Z.r(gx,y-16,11,17,Gl.o);Z.r(gx+1,y-15,9,15,Gl.l);Z.r(gx+1,y-14,1,13,Gl.h);
  Z.form(y-12,y-1,function(yy){return[gx+4,gx+8-(yy<y-10?1:0)]},S,{glanz:1,unten:1});Z.r(gx+4,y-12,3,1,'#d2cbbe');Z.r(gx,y-18,11,2,Gl.o)},   // ein einzelner Finger im Glas
 zunftpokal:function(Z,x,y){var G=T(Z,fb(Z,'zunftpokal',0,'#c3a347')),S=T(Z,fb(Z,'zunftpokal',1,'#a69f95')),cx=x+10;
  Z.form(y-58,y-30,function(yy){var u=(yy-y+58)/28,w=19-u*u*13;return[cx-w,cx+w+1]},G,{glanz:1,lo:.2,hi:.7});Z.r(cx-19,y-59,39,2,G.o);Z.r(cx-18,y-58,37,1,G.h);
  Z.r(cx-17,y-47,35,3,S.m);Z.r(cx-17,y-47,35,1,S.l);for(var i=0;i<4;i++)Z.kasten(cx-13+i*8,y-47,3,3,i%2?T(Z,'#8c1a10'):T(Z,'#224a63'));
  Z.form(y-30,y-6,function(yy){return[cx-2-(yy>y-10?(yy-y+10)*.4:0),cx+3+(yy>y-10?(yy-y+10)*.4:0)]},G,{lo:.3,hi:.7});Z.form(y-27,y-24,oval(cx,y-25,5,2),G,{glanz:1})},   // größer als der Kopf
 weinbecher:function(Z,x,y){var B=T(Z,fb(Z,'weinbecher',0,'#955f3f')),W=fb(Z,'weinbecher',1,'#5e2250'),cx=x+10;
  Z.form(y-16,y+1,function(yy){return[cx-8+(yy-y+16)*.15,cx+9-(yy-y+16)*.15]},B,{glanz:1,unten:1});Z.r(cx-8,y-16,17,1,B.o);
  Z.r(cx-7,y-15,15,2,T(Z,'#6093a8').l);Z.r(cx-7,y-13,15,1,W);Z.r(cx-6,y-13,4,1,T(Z,W).l)},   // halb voll, der Rest ist Wasser
 wasserkrug:function(Z,x,y){var K=T(Z,fb(Z,'wasserkrug',0,'#955f3f')),W=fb(Z,'wasserkrug',1,'#6093a8'),cx=x+10,F=T(Z,'#6f8c39');
  krug(Z,cx,y-26,y+2,12,5,K,true);Z.r(cx-10,y-10,21,2,K.d);
  Z.form(y-33,y-26,function(yy){var w=6-Math.max(0,y-30-yy)*1.3;return[cx-w,cx+w+1]},F,{glanz:1});Z.r(cx-4,y-34,2,2,F.l);Z.r(cx+3,y-34,2,2,F.l);px(Z,[cx-4,y-34,cx+4,y-34],'#0e0c0b');   // Deckel: Frosch aus Ton
  Z.r(cx+12,y-24,2,2,W);Z.r(cx+13,y-20,1,2,W)},
 schrumpfkopf:function(Z,x,y){var L=T(Z,fb(Z,'schrumpfkopf',0,'#5f3d23')),D=fb(Z,'schrumpfkopf',1,'#482a10'),Hr=T(Z,(Z.g&&Z.g.appearance&&Z.g.appearance.hair)||'#3e3934'),cx=x+10;
  for(var i=0;i<5;i++)Z.linie(cx-2+i,y+2,cx-3+i*2,y+16,i%2?Hr.m:Hr.o,1);   // am Schopf gehalten, Haar wie beim Verkäufer
  Z.form(y+14,y+31,oval(cx,y+22,8,9),L,{glanz:1,unten:1});
  px(Z,[cx-4,y+20,cx-2,y+22,cx-2,y+20,cx-4,y+22,cx+2,y+20,cx+4,y+22,cx+4,y+20,cx+2,y+22],D);   // Augen zugenäht
  for(i=-3;i<=3;i+=2)Z.r(cx+i,y+26,1,2,D);Z.r(cx-3,y+27,7,1,D)},
 bueste:function(Z,x,y){var M=T(Z,fb(Z,'bueste',0,'#a69f95')),H=T(Z,fb(Z,'bueste',1,'#d2cbbe')),cx=x+10;
  Z.form(y-10,y+1,function(yy){var w=12-Math.max(0,y-4-yy)*1.2;return[cx-w,cx+w+1]},M,{glanz:1,unten:1,lo:.2,hi:.6});
  Z.form(y-16,y-10,function(){return[cx-3,cx+4]},M,{lo:.2,hi:.6});Z.r(cx-4,y-14,9,1,M.o);   // Rille am Hals: Kopf austauschbar
  Z.form(y-30,y-15,oval(cx,y-22,6,8),H,{glanz:1,unten:1});Z.r(cx-3,y-24,2,1,M.d);Z.r(cx+2,y-24,2,1,M.d);Z.r(cx-6,y-30,13,3,T(Z,'#536f26').m);Z.r(cx-5,y-30,4,1,T(Z,'#8fab50').m)},
 spritze:function(Z,x,y){var K=T(Z,fb(Z,'spritze',0,'#c8963e')),G=fb(Z,'spritze',1,'#e8cc70');
  Z.form(y-16,y+1,function(){return[x+5,x+15]},K,{glanz:1,unten:1});Z.r(x+8,y-24,4,8,K.o);Z.r(x+9,y-23,2,7,K.l);Z.r(x+9,y-27,2,3,K.d);
  for(var i=0;i<9;i++)Z.r(x+11+i*3,y-29-Math.sin(i/8*2.6)*8+i*1.2,i%3?1:2,i%3?1:2,i%2?G:T(Z,G).h)},   // gelbe Tropfen
 bluetenkorb:function(Z,x,y){var K=T(Z,fb(Z,'bluetenkorb',0,'#8c602e')),Bl=T(Z,fb(Z,'bluetenkorb',1,'#b46aa0')),i,cx=x+10;
  Z.form(y-10,y+3,function(yy){var w=14-(yy-y+10)*.35;return[cx-w,cx+w+1]},K,{lo:.2,hi:.7,unten:1});
  for(i=0;i<4;i++){Z.r(cx-13,y-7+i*3,27,1,K.d);for(var j=0;j<7;j++)Z.r(cx-12+j*4+(i%2)*2,y-8+i*3,1,2,K.l)}
  for(i=0;i<9;i++){var bx=cx-11+(i*7)%23,by=y-14+(i%3)*2;Z.r(bx,by,3,2,Bl.m);Z.r(bx,by,1,1,Bl.h);if(i%3===0)Z.r(bx+2,by-1,2,1,'#536f26')}
  px(Z,[cx-6,y-12,cx+5,y-13,cx+9,y-11],'#5f3d23')},   // schon einmal aufgekehrt
 faulobst:function(Z,x,y){var O=T(Z,fb(Z,'faulobst',0,'#273e0d')),Fa=fb(Z,'faulobst',1,'#5d0b07'),cx=x+10;
  Z.form(y-17,y-1,oval(cx,y-9,8,8),O,{glanz:1,unten:1});Z.r(cx,y-19,1,3,'#5f3d23');
  px(Z,[cx-3,y-8,cx-2,y-7,cx+2,y-12,cx+3,y-12,cx+3,y-11,cx-4,y-4],Fa);Z.r(cx+1,y-6,3,2,Fa);
  Z.r(x+3,y+3,1,4,Fa);Z.r(x+3,y+9,1,2,Fa);Z.r(x+15,y+14,1,3,Fa)}   // tropft
};
// Lage der Faust (dx zur Mitte, y): Schulterlasten höher, Kiste und Sack an der Schulter, viele Krüge weiter rechts, Faulobst ausholend
var LAGE={fischsossenkrug:[34,84],wasserkrug:[34,84],essigkrug:[34,84],mehlsack:[22,68],kiste:[26,70],bierkruege:[34,84],rechenbrett:[34,84],zunftpokal:[34,84],faulobst:[32,64],zuegel:[26,82],raeucherfisch:[24,62],
 schrumpfkopf:[28,60],wurst:[30,80],bratenspiess:[22,82],handwaage:[38,82],methorn:[26,82]};

// ── Spur „mehl“: Mehlstaub (Gesicht: Stirn, Nasenspitze, eine Wange; Haar: gepudert; Kleid: Handabdrücke; Hände: weiß bis zum Handgelenk) ──
function mehl(Z,s){var f=Z.f('spuren','mehl'),a=f[0]||'#d2cbbe',b=f[1]||'#f6ecd0',st=s&&s.st||1,i,z=function(k){return Z.zz(5000+k)},wo=s&&s.wo;
 if(wo==='gesicht'){var R=function(x,y,w,h,c){Z.r(Z.fx+x,Z.ky(y),w,h,c)};
  for(i=0;i<6+st*4;i++)R(-14+z(i)*26,5+z(i+40)*7,z(i+80)<.4?2:1,1,i%2?a:b);R(-1,43,2,1,b);R(0,42,1,1,a);
  var wx=z(9)<.5?-21:13;for(i=0;i<4+st*2;i++)R(wx+z(i+120)*8,33+z(i+160)*8,1,1,i%3?a:b)}
 else if(wo==='haar'){for(i=0;i<10+st*6;i++)Z.r(Z.x0-24+z(i+200)*48,Z.ky(-6+z(i+240)*10),z(i+280)<.3?2:1,1,i%2?a:b)}
 else if(wo==='kleid'){for(var k=0;k<Math.min(2,st);k++){var hx=Z.x0+(k?14:-30)+Math.round(z(300+k)*8),hy=88+Math.round(z(310+k)*6);   // Handabdruck: jemand hat ihn gepackt
   Z.r(hx,hy+4,7,6,a);Z.r(hx+1,hy+5,5,4,b);for(i=0;i<4;i++)Z.r(hx+i*2,hy,1,4,i%2?b:a);Z.r(hx-2,hy+5,2,2,a)}
  for(i=0;i<8*st;i++)Z.r(Z.x0-40+z(i+340)*80,86+z(i+380)*17,1,1,i%2?a:b)}
 else if(wo==='haende'&&Z.hand){var x=Z.hand.x,y=Z.hand.y;for(i=0;i<10+st*4;i++)Z.r(x+z(i+420)*19,y+z(i+460)*14,1,1,i%2?a:b);Z.r(x+2,y+15,12,1,b)}}

// ── Kleine Berufszeichen (je Ebene; nur wo es den Beruf ausmacht und billig ist) ──
var ZEICHEN={
 'garum-maker':function(Z){if(Z.ebene!=='kopf')return;   // ledig: die Fliegen bleiben
  [[-34,2],[30,-6],[38,14]].forEach(function(p,i){Z.r(Z.x0+p[0],Z.ky(p[1]),1,1,'#0e0c0b');Z.r(Z.x0+p[0]+(i%2?1:-1),Z.ky(p[1])-1,1,1,'#d2cbbe')})},
 miller:function(Z){if(Z.ebene==='kopf')mehl(Z,{wo:'haar',st:2})},   // Mehl im Haar, auch ohne Mütze
 'dock-worker':function(Z){if(Z.ebene!=='vorn'||!Z.hand)return;var x=Z.hand.x+6,y=Z.hand.y+3,c='#224a63';   // Anker auf dem Handrücken
  Z.r(x+2,y,1,6,c);Z.r(x,y+1,5,1,c);Z.r(x,y+5,1,1,c);Z.r(x+4,y+5,1,1,c);Z.r(x+1,y+6,3,1,c)},
 'money-lender':function(Z){if(Z.ebene!=='vorn')return;var x=Z.x0-44,y=96;Z.kasten(x,y,14,6,Z.toene('#3e2016'));Z.r(x+2,y+2,10,1,'#c3a347')},   // Schublade mit Sicherheiten
 'guild-master':function(Z){if(Z.ebene!=='rumpf')return;Z.kasten(Z.x0-8,90,16,6,Z.toene('#c3a347'));Z.r(Z.x0-5,92,10,1,'#8c1a10')}   // Zunftzeichen am Gürtel
};

// ── Anmelden ──
var n=0;
Object.keys(DING).forEach(function(id){P.teil('hand',id,function(Z){if(!Z.hand)return;DING[id](Z,Z.hand.x,Z.hand.y)});n++});
if(P.HANDLAGE)Object.keys(LAGE).forEach(function(id){P.HANDLAGE[id]=LAGE[id]});
P.teil('spuren','mehl',mehl);
Object.keys(ZEICHEN).forEach(function(id){P.beruf(id,ZEICHEN[id])});
var E={DING:DING,LAGE:LAGE,ZEICHEN:ZEICHEN,mehl:mehl,anzahl:n};
root.AT3PB2B2=E;
if(typeof module!=='undefined'&&module.exports)module.exports=E;
})(typeof self!=='undefined'?self:this);
