// WAS DIE DATEI TUT: PV5 Varianten für den Bauerntölpel (BEWEGUNG_FAHRPLAN.md): schiefe Mützen, Eimer, Kohlblatt, plattgetretener Strohhut, verkehrt geknöpfte und links herum getragene Kittel,
// Latz mit gerutschtem Träger, Heuboden, Misthaufen, Rübenacker, Selbstschnitt, Kuhlecke, Flaum, Stroh, Mist, Halm im Mund, Zwiebelkette, Heubündel, Mistbraun und Rosa.
// Zahlen und Texte in daten/portrait-var-bauerntoelpel.json (Anteile sind Vorschläge, Regel 11), hier nur die Zeichnungen. Meldet jede Variante bei PORTRAIT.variante an
// (fehlt PV0 noch: root.PV_WARTE). zeichne(Z) je Ebene wie PB1: 'hinten' (Hintergrund 160 × 104), 'rumpf', 'kopf' (Kopfmaße face-shots.js: Schädel oben −5, Haaransatz 8,
// Augen 27, Mund 51, Ohren ±32, Kinn um 66), 'vorn'. Kein Math.random, kein Zustand: Zufall nur über Z.zz(n), also fest je Person. Farben nur aus AT3-64.
(function(root){
'use strict';
if(root.AT3PV5)return;
var NAME='bauerntoelpel';

function daten(){var D=null;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){D=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-'+NAME+'.json'),'utf8'));return D}}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-'+NAME+'.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}

// ── Hilfen ──
// Kopf: Maße relativ zur Kopfmitte (bx = Z.x0 für Schädel und Hut, Z.fx für das Gesicht, das der Drehung etwas weiter folgt)
function kopfH(Z,bx){var X=bx==null?Z.x0:bx,o=Z.ky(0);return{
 R:function(x,y,w,h,c){Z.r(X+x,o+y,w,h,c)},
 F:function(y0,y1,fn,T,op){Z.form(o+y0,o+y1,function(yr){var s=fn(yr-o);if(!s)return null;var q=[X+s[0],X+s[1]];if(s[2])q.push([X+s[2][0],X+s[2][1]]);return q},T,op)},
 L:function(x0,y0,x1,y1,c,d){Z.linie(X+x0,o+y0,X+x1,o+y1,c,d)},
 B:function(x,y,w,h,T){Z.kasten(X+x,o+y,w,h,T)}}}
function haarfarbe(Z){var c=Z.g&&Z.g.appearance&&Z.g.appearance.hair;return/^#[0-9a-f]{6}$/i.test(c||'')?c:'#5f3d23'}
// Rumpf wie PB1: Schulterlinie und runder Ausschnitt
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function ausschnitt(y,tief,breit){var u=(y-80)/tief;return u<1?breit*Math.sqrt(1-u*u):0}
function koerper(Z,T,tief,breit){var r=Z.r,sx=Z.x0,y,ih;for(y=80;y<104;y++){ih=ausschnitt(y,tief,breit);if(!ih)break;r(sx-ih,y,ih*2,1,Z.haut);r(sx+3,y,Math.max(1,ih-3),1,Z.schatten)}
 Z.form(80,103,function(y){var hw=schulter(y),io=ausschnitt(y,tief,breit);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},T,{lo:.2,hi:.66})}
// Falten im Kittel (wenige, schräg nach außen)
function falten(Z,T,n,y0,frei){var sx=Z.x0;for(var i=0;i<n;i++){var bx=sx-40+i*80/(n-1),dir=bx<sx?-1:1;if(Math.abs(bx-sx)<frei)continue;
 for(var y=y0;y<104;y++){var x=bx+dir*(y-y0)*.3+Math.sin(y*.5+i)*1.1;if(Math.abs(x-sx)>schulter(y)-3)break;Z.r(x,y,1,1,T.d);if(y%3===0)Z.r(x+1,y,1,1,T.l)}}}
// Balken (Pfahl, Holm): Umriss, Licht links, Schatten rechts, 4 Blöcke statt einer Form
function balken(Z,x,y,w,h,c){var T=Z.toene(c);Z.r(x-1,y,w+2,h,T.o);Z.r(x,y,w,h,T.m);Z.r(x,y,1,h,T.l);Z.r(x+w-1,y,1,h,T.d)}
// fast senkrechter Strich als wenige Balken (statt Pixel für Pixel): R(x,y,w,h,c), y0 < y1
function strich(R,x0,y0,x1,y1,c,w){var n=y1-y0||1,xs=null,ys=y0,y,x;for(y=y0;y<=y1;y++){x=Math.round(x0+(x1-x0)*(y-y0)/n);if(x!==xs){if(xs!==null)R(xs,ys,w||1,y-ys,c);xs=x;ys=y}}R(xs,ys,w||1,y1-ys+1,c)}
function tuchVon(Z,F){var t=Z.aus&&Z.aus.tuch;return/^#[0-9a-f]{6}$/i.test(t||'')?t:F[0]}

// ── Zeichnungen je Variante: fn(Z, F) mit F = Farben aus der Datendatei ──
var ZEICHNE={
 // Kopf ────────────────────────────────────────────────────────────────
 'muetze-schief':function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z),Ta=Z.toene(F[0]),Tb=Z.toene(F[1]),Tc=Z.toene(F[2]),cx=4,x,y;
  function unten(x){return 6+(x+32)*.15}   // links über dem Ohr, rechts tief übers Ohr gezogen
  for(x=-27;x<28;x++){var u=unten(x);H.R(x,Math.round(u)+1,1,1,Z.schatten);if(x%2)H.R(x,Math.round(u)+2,1,1,Z.schatten)}
  H.F(-17,17,function(y){var w=y<8?31*Math.sqrt(Math.max(0,1-((8-y)/26)*((8-y)/26))):31,xl=cx-w,xr=cx+w,g=(y-6)/.15-32;if(y>6)xl=Math.max(xl,g);return xr-xl<1?null:[xl,xr]},Ta,{glanz:1,lo:.22,hi:.7});
  for(x=-24;x<34;x+=3){var top=8-26*Math.sqrt(Math.max(0,1-((x-cx)/31)*((x-cx)/31)))+2,bot=unten(x)-4;if(bot-top>2)H.R(x,Math.round(top),1,Math.round(bot-top),Ta.d)}   // Rippen
  H.F(2,18,function(y){var a=Math.max(cx-32,(y-6)/.15-32),b=Math.min(cx+32,(y-2)/.15-32);return b-a<1?null:[a,b]},Tb,{lo:.3,hi:.75});
  H.L(cx-8,-16,-28,-6,Ta.o,1);H.L(cx-8,-15,-28,-5,Ta.m,1);                                                     // Bommel auf halb acht
  H.F(-9,-1,function(y){var w=4.5*Math.sqrt(Math.max(0,1-((y+5)/4.6)*((y+5)/4.6)));return[-33-w,-33+w]},Tc,{glanz:1,unten:1});
  for(var i=0;i<6;i++)H.R(-37+Math.round(Z.zz(i)*8),-9+Math.round(Z.zz(i+9)*8),1,1,i%2?Tc.d:Tc.h)},
 eimer:function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z),Ta=Z.toene(F[0]),Tb=Z.toene(F[1]),Ti=Z.toene(F[2]),k,x,y;
  function hw(y){return 22+(y+26)*.3}
  for(x=-31;x<32;x++){H.R(x,15,1,1,Z.schatten);if(x%2)H.R(x,16,1,1,Z.schatten)}
  strich(H.R,-34,8,-31,40,Ti.o,2);H.L(-31,40,-15,66,Ti.o,2);H.L(-15,66,0,70,Ti.o,2);H.L(0,70,15,66,Ti.o,2);H.L(15,66,31,40,Ti.o,2);strich(H.R,34,8,31,40,Ti.o,2);   // Henkel als Kinnriemen
  strich(H.R,-33,9,-30,40,Ti.l);H.L(-30,40,-15,65,Ti.l,1);H.L(15,65,30,40,Ti.d,1);strich(H.R,33,9,30,40,Ti.d);
  H.F(-26,14,function(y){return[-hw(y),hw(y)]},Ta,{lo:.2,hi:.68,unten:1});
  for(k=-3;k<=3;k++)strich(H.R,Math.round(k*6.2),-25,Math.round(k*9.4),13,k%2?Ta.o:Ta.d);                      // Dauben
  for(k=-3;k<=3;k++)if(k!==0)strich(H.R,Math.round(k*6.2)+1,-24,Math.round(k*9.4)+1,12,Tb.l);
  H.F(-21,-19,function(y){return[-hw(y)-1,hw(y)+1]},Ti,{unten:1,glanz:1});H.F(6,8,function(y){return[-hw(y)-1,hw(y)+1]},Ti,{unten:1,glanz:1});
  for(k=-2;k<=2;k++){H.R(Math.round(k*12),-20,1,1,Ti.h);H.R(Math.round(k*14),7,1,1,Ti.h)}
  var ax=-14+Math.round(Z.zz(3)*26),ay=-15+Math.round(Z.zz(4)*8);H.B(ax,ay,3,3,Ta);H.R(ax+1,ay+1,1,1,Ta.o);   // Astloch, guckt raus
  var sp=Math.round(Z.zz(5)*5)-2;H.R(Math.round(sp*9.4)-2,11,4,2,Ta.o);H.R(Math.round(sp*9.4)-1,11,2,1,Z.schatten);   // Daube abgesplittert, der Rest hält
  H.R(-35,6,3,4,Ti.o);H.R(32,6,3,4,Ti.o);H.R(-34,7,1,2,Ti.l)},
 kohlblatt:function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z),Ta=Z.toene(F[0]),Tb=Z.toene(F[1]),Tc=Z.toene(F[2]),x,i;
  H.F(-15,10,function(y){var u=(10-y)/26,w=37*Math.sqrt(Math.max(0,1-u*u)),xr=w,d=Math.abs(y+3);if(d<7)xr=Math.min(xr,29-Math.sqrt(49-d*d)+2);return xr+w<1?null:[-w,xr]},Ta,{glanz:1,lo:.2,hi:.7});
  for(x=-36;x<=34;x+=2){if(x>22&&x<32)continue;var ex=Math.abs(x)>27?8+Math.round(Z.zz(x+40)*8):1+Math.round(Z.zz(x+40)*4);   // welke Lappen hängen über die Ohren
   H.R(x,10,2,ex,Ta.m);H.R(x,10,1,ex,Tb.l);H.R(x,10+ex,2,1,Ta.o)}
  for(i=0;i<5;i++)H.R(23+i*2,-6+Math.round(Z.zz(i+90)*7),1,1,Ta.o);                                          // Zahnspuren am Biss
  H.L(0,-13,0,9,Tc.m,2);H.L(-1,-12,-1,8,Tc.h,1);
  for(i=0;i<4;i++){H.L(0,-8+i*4,-(18+i*4),-1+i*3,Tc.d,1);H.L(0,-8+i*4,18+i*3,-1+i*3,Tc.d,1)}},
 'strohhut-platt':function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z),Ta=Z.toene(F[0]),Tb=Z.toene(F[1]),Tc=Z.toene(F[2]),x,y;
  function krempe(x){return 7+Math.max(0,x-4)*.36}   // rechts heruntergetreten, übers Ohr
  function oben(x){return -14+Math.max(0,x+6)*.32}    // Krone von rechts eingedrückt (Huf)
  for(x=-28;x<30;x++){H.R(x,Math.round(krempe(x))+6,1,1,Z.schatten);if(x%2)H.R(x,Math.round(krempe(x))+7,1,1,Z.schatten)}
  H.F(-14,9,function(y){var a=-27+Math.max(0,-4-y)*.4,b=Math.min(23,(y+14)/.32-6);if(y<-11)a+=(-11-y)*2;return b-a<2?null:[a,b]},Tb,{lo:.25,hi:.7,glanz:1});
  for(y=-10;y<5;y+=3)for(x=-24;x<22;x+=5)if(y>oben(x)+1)H.R(x+(y%2?2:0),y,3,1,Ta.d);              // Geflecht
  H.L(-6,-13,22,-5,Ta.o,1);H.L(-5,-12,21,-4,Tb.h,1);                                             // die Kante, wo der Huf stand
  H.F(4,7,function(y){return[-28,23]},Ta,{unten:1});
  H.F(7,24,function(y){var a,b,s=null;for(x=-47;x<=47&&y>krempe(x)+5;x++);a=x;for(x=47;x>=-47&&y<krempe(x);x--);b=x;if(b-a<1)return null;
   if(y>=krempe(22))s=[20,26];return[a,b,s]},Tc,{lo:.25,hi:.75,unten:1});
  for(x=-46;x<46;x+=2){if(x>18&&x<28)continue;if(Z.zz(x+300)<.55)H.R(x,Math.round(krempe(x))+6,1,1+Math.round(Z.zz(x+330)*3),Ta.m)}   // Fransen
  H.L(20,Math.round(krempe(20))+4,17,Math.round(krempe(20))+11,Tb.d,1);H.L(26,Math.round(krempe(26))+4,30,Math.round(krempe(26))+12,Tb.d,1);   // Riss
  H.L(-14,-11,-19,-20,Tc.h,1);H.L(-8,-12,-4,-21,Tb.l,1)},                                                  // zwei Halme stehen ab
 // Haar und Bart ───────────────────────────────────────────────────────
 selbstschnitt:function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z),T=Z.toene(haarfarbe(Z)),x;
  for(x=-26;x<=26;x++){var l=x<-10?15:x<4?11:x<9?6:14;if(x>=-21&&x<=-18)l=21;                                // Stufe, Lücke, vergessenes Büschel
   H.R(x,3,1,l-3,x%3?T.m:T.l);if(x%4===0)H.R(x,5,1,l-6,T.d);H.R(x,l,1,1,T.o)}
  H.L(4,11,4,6,T.o,1);H.L(9,6,9,14,T.o,1);H.R(-10,11,1,4,T.o);H.R(-21,20,4,1,T.o);H.R(5,7,3,3,Z.haut)},
 wirbel:function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z),T=Z.toene(haarfarbe(Z)),i;
  for(i=0;i<6;i++){var bx=3+i*2,tx=bx-3+i*1.2+(i%2),ty=-21+i*1.3;H.L(bx,-4,tx,ty,T.o,2);H.L(bx,-4,tx,ty,i%2?T.m:T.l,1)}
  H.R(1,-23,5,2,T.o);H.R(2,-23,3,1,T.l);H.R(6,-21,2,1,T.m)},                                                 // die Spitze dreht sich, er nicht
 flaum:function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z,Z.fx),T=Z.toene(haarfarbe(Z)),i,x,y;
  for(i=0;i<26;i++){x=-10+Math.round(Z.zz(i)*20);if(x>0&&Z.zz(i+50)<.55)continue;H.R(x,46+Math.round(Z.zz(i+100)*2),1,1,i%3?T.m:F[0])}
  for(i=0;i<40;i++){x=-11+Math.round(Z.zz(i+200)*22);y=57+Math.round(Z.zz(i+300)*9);if(x>2&&Z.zz(i+400)<.6)continue;H.R(x,y,1,1,i%4?T.m:T.l)}},
 // Kleidung ────────────────────────────────────────────────────────────
 verknoepft:function(Z,F){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(tuchVon(Z,F)),Kn=Z.toene(F[1]),Fd=Z.toene(F[2]),y,i;
  koerper(Z,T,8,13);falten(Z,T,6,90,16);
  for(y=88;y<91;y++)for(i=2+(y%2);i<30;i+=2)r(sx+i,y,1,1,T.d);                                                // rechte Hälfte eine Knopflänge tiefer: Schatten unter der Stufe
  Z.form(86,103,function(y){var a=sx-2+(y-86)*.12;return[a-2,a+3]},T,{lo:.3,hi:.6});                             // Leiste
  Z.linie(sx+2,86,sx+18,88,T.o,1);Z.linie(sx+2,87,sx+18,89,T.l,1);                                                // Stufe im Saum der Brust
  Z.form(97,103,function(y){var w=(y-96)*1.6;return w<1?null:[sx-w+1,sx+w+2]},Z.toene(Z.haut),{lo:.3,hi:.7});     // unten blitzt der Bauch
  for(i=0;i<3;i++){Z.kasten(sx-7,89+i*5,3,3,Kn);r(sx-6,90+i*5,1,1,Kn.o);r(sx+3,86+i*5,4,1,T.o);r(sx+3,87+i*5,4,1,T.h)}   // Knöpfe eins tiefer als die Löcher
  Z.kasten(sx-8,83,3,3,Kn);r(sx-7,84,1,1,Kn.o);Z.linie(sx-7,86,sx-5,90,Fd.m,1);                                   // der Knopf ohne Loch
  r(sx+4,101,4,1,T.o);r(sx+4,102,4,1,T.h);                                                                         // das Loch ohne Knopf
  Z.form(80,86,function(y){return[sx-14+(y-80)*.5,sx-6]},T,{unten:1});Z.form(83,91,function(y){return[sx+6,sx+14-(y-83)*.4]},T,{unten:1})},   // Kragen ungleich
 'links-herum':function(Z,F){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,T=Z.toene(tuchVon(Z,F)),Fu=Z.toene(F[2]),s,i,y;
  koerper(Z,T,15,18);falten(Z,T,5,92,18);
  for(s=-1;s<=1;s+=2){Z.linie(sx+s*17,81,sx+s*62,90,T.l,2);for(i=0;i<15;i++)r(sx+s*(19+i*3),82+Math.round(i*.6)-1,1,1,T.o);   // Schulternaht außen
   Z.linie(sx+s*52,92,sx+s*55,103,T.l,2);for(y=93;y<104;y+=3)r(sx+s*53,y,1,1,T.o);
   for(i=0;i<3;i++)Z.linie(sx+s*(60+i*2),89+i,sx+s*(61+i*2),94+i*2+Math.round(Z.zz(i+s*7)*3),T.d,1)}      // Fäden hängen
  for(i=0;i<40;i++){var a=i/40*3.14;r(sx+Math.cos(a)*18,80+Math.sin(a)*15+(i%3?0:1),1,1,T.l)}                // rohe Kante am Ausschnitt
  Z.kasten(sx-37,88,13,10,Fu);for(i=0;i<6;i++){r(sx-38+i*2+Math.round(Z.zz(i+20)),87,1,1,Fu.o);r(sx-38+i*2,98+Math.round(Z.zz(i+30)),1,1,Fu.o)}   // Tasche nach außen
  r(sx-35,91,9,1,Fu.d)},
 latz:function(Z,F){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,Th=Z.toene(F[1]),Tl=Z.toene(F[0]),Tm=Z.toene(F[2]),y;
  koerper(Z,Th,12,15);falten(Z,Th,6,88,20);
  Z.form(88,103,function(y){return[sx-21,sx+21]},Tl,{lo:.2,hi:.7});r(sx-21,89,42,1,Tl.l);
  Z.form(80,88,function(y){var c=sx+31-(y-80)*1.6;return[c-3,c+3]},Tl);                                         // rechter Träger hält
  Z.form(89,103,function(y){var c=sx-19-(y-89)*.9+Math.sin(y*.6);return[c-3,c+2]},Tl,{lo:.3,hi:.7});            // linker hängt
  Z.kasten(sx+15,90,3,3,Tm);r(sx-18,91,2,1,Tl.o);Z.linie(sx-17,91,sx-14,95,Th.d,1);                             // Knopf fehlt, Faden nicht
  Z.kasten(sx-8,94,16,8,Tl);for(var x=-7;x<8;x+=2)r(sx+x,95,1,1,Tl.o)},
 // Hintergrund (ganzes Bild 160 × 104) ─────────────────────────────────
 heuboden:function(Z,F){if(Z.ebene!=='hinten')return;var r=Z.r,Ta=Z.toene(F[0]),Tb=Z.toene(F[1]),Th=Z.toene(F[2]),x,y,i,w;
  for(x=0,i=0;x<160;x+=w,i++){w=9+Math.round(Z.zz(i)*4);var T=i%2?Ta:Tb;r(x,0,w,104,T.m);r(x,0,1,104,T.o);r(x+1,0,1,104,T.l);
   for(y=4;y<64;y+=9+(i%3))r(x+2+Math.round(Z.zz(i*9+y)*(w-4)),y,1,2,T.d)}
  Z.kasten(14,6,18,13,Z.toene('#d8c499'));r(22,6,2,13,'#69421c');r(14,12,18,1,'#69421c');                      // Luke, draußen ist Tag
  Z.kasten(-2,22,164,7,Tb);for(x=4;x<160;x+=13)r(x,24,2,2,Tb.o);
  for(x=126;x<=146;x+=20)for(y=28;y<104;y+=19)balken(Z,x+Math.round((103-y)*.08)-2,y,4,19,'#7e5836');               // Leiter
  for(y=36;y<100;y+=11)Z.linie(124+Math.round((103-y)*.08),y,148+Math.round((103-y)*.08),y,'#5f3d23',2);
  for(x=0;x<160;x+=2){var hy=Math.round(62+Math.sin(x*.07)*6+Z.zz(x+500)*4),u=Z.zz(x*7);r(x,hy,2,104-hy,Th.m);r(x+(x&2?1:0),hy+1+Math.round(Z.zz(x*7+3000)*(102-hy)),1,2,u<.4?Th.l:u<.8?Th.d:'#f0c868');r(x,hy,2,1,Th.o)}
  for(i=0;i<14;i++){var hx=Math.round(Z.zz(i+700)*156),hy2=58+Math.round(Z.zz(i+800)*40);Z.linie(hx,hy2,hx+4-Math.round(Z.zz(i+900)*8),hy2-5,i%2?'#f0c868':'#9c6a20',1)}},
 misthaufen:function(Z,F){if(Z.ebene!=='hinten')return;var r=Z.r,Tm=Z.toene(F[0]),Tn=Z.toene(F[1]),x,y,i;
  r(0,0,160,17,'#6093a8');r(0,17,160,27,F[2]);for(y=17;y<21;y+=2)for(x=(y%4)*2;x<160;x+=4)r(x,y,2,1,'#6093a8');
  for(x=0;x<160;x+=4){var hz=40+Math.round(Math.sin(x*.05)*2);r(x,hz,4,12,x%12?'#6f8c39':'#536f26')}
  r(0,50,160,54,'#7e5836');for(i=0;i<50;i++)r(Math.round(Z.zz(i+1200)*159),50+Math.round(Z.zz(i+1400)*53),1+(i%3?0:1),1,'#412614');
  for(x=6;x<160;x+=22){balken(Z,x,46,3,36,'#9e774f');Z.r(x-1,45,5,1,'#5f3d23')}r(0,56,160,2,'#5f3d23');r(0,64,160,2,'#5f3d23');r(0,56,160,1,'#7e5836');
  for(y=48;y<104;y+=2){var w=Math.round(42*Math.sqrt((y-47)/57)+Math.sin(y*1.3)*1.5),xl=38-w;if(w<2)continue;                 // Haufen in Doppelzeilen: Licht, Grund, Schatten
   r(xl-1,y,w*2+2,2,Tm.o);r(xl,y,Math.round(w*.5),2,Tm.l);r(xl+Math.round(w*.5),y,Math.round(w*.95),2,Tm.m);r(xl+Math.round(w*1.45),y,w*2-Math.round(w*1.45),2,Tm.d)}
  r(34,48,8,1,Tm.o);r(35,49,4,1,Tm.h);
  for(i=0;i<28;i++){var mx=Math.round(10+Z.zz(i+40)*56),my=Math.round(56+Z.zz(i+140)*46);if(Math.abs(mx-38)<42*Math.sqrt((my-48)/56)-2)r(mx,my,2,1,i%3?Tn.m:'#6c5213')}
  strich(r,72,26,58,70,'#5f3d23',3);strich(r,73,27,59,70,'#9e774f',1);                                          // die Gabel steckt, wer zieht sie raus
  for(i=0;i<3;i++)for(y=46;y>16;y-=2){var dx=Math.round(Math.sin(y*.3+i*2)*3);if(Z.zz(i*50+y)<.7)r(22+i*14+dx,y,1+(y%4?0:1),1,y>30?'#a69f95':'#d2cbbe')}},   // es dampft
 ruebenacker:function(Z,F){if(Z.ebene!=='hinten')return;var r=Z.r,Ta=Z.toene(F[0]),x,y,i,k;
  r(0,0,160,16,F[2]);r(0,16,160,24,'#8ec0cc');for(y=17;y<28;y+=2)r(0,y,160,1,F[2]);
  for(x=0;x<160;x+=3){var hh=34+Math.round(Math.sin(x*.04)*3+Math.sin(x*.11)*1.5);r(x,hh,3,46-hh,(x%15?F[1]:'#3b5517'))}
  r(0,44,160,60,Ta.m);
  for(k=-6;k<=6;k++){var x0=80+k*7,x1=80+k*30;for(y=44;y<104;y+=3){var u=(y-44)/60,fx=x0+(x1-x0)*u+Math.sin(y*.21+k)*2.5*u+(Z.zz(k+30)-.5)*8*u;if(fx<-3||fx>160)continue;r(fx,y,2,3,Ta.d);if(y%6===2)r(fx+2,y,1,3,Ta.l)}   // krumm gepflügt
   for(i=0;i<3;i++){var v=.25+i*.33,lx=Math.round(x0+(x1-x0)*v+3),ly=Math.round(44+v*60),s=1+Math.round(v*3);if(lx<-4||lx>163)continue;
    r(lx-s,ly-s*2,s,s*2,'#536f26');r(lx,ly-s*2-1,s,s*2+1,'#b4cc6c');if(v>.5)r(lx-1,ly,3,2,'#864075')}}
  for(x=108;x<160;x+=17){balken(Z,x,58,3,38,'#7e5836');Z.r(x-1,57,5,1,'#5f3d23')}Z.linie(104,66,160,62,'#5f3d23',2);Z.linie(104,80,160,77,'#5f3d23',2)},
 // Spuren ──────────────────────────────────────────────────────────────
 stroh:function(Z,F){var i,a,b;if(Z.ebene==='kopf'){var H=kopfH(Z);
   for(i=0;i<7;i++){var bx=-20+Math.round(Z.zz(i)*40),by=-4+Math.round(Z.zz(i+10)*8),dx=(bx<0?-1:1)*(3+Math.round(Z.zz(i+20)*7)),dy=-(5+Math.round(Z.zz(i+30)*8));
    H.L(bx,by,bx+dx,by+dy,F[2],1);H.L(bx,by-1,bx+dx,by+dy-1,i%2?F[0]:F[1],1)}}
  else if(Z.ebene==='rumpf'){for(i=0;i<9;i++){var s=i%2?1:-1;a=Z.x0+s*(26+Math.round(Z.zz(i+40)*40));b=81+Math.round(Z.zz(i+50)*14);
    Z.linie(a,b,a+Math.round((Z.zz(i+60)-.5)*12),b+2+Math.round(Z.zz(i+70)*4),i%3?F[0]:F[1],1)}}},
 mist:function(Z,F){var i;function klecks(R,x,y,g,i){R(x,y,g+1,g,F[0]);R(x+1,y-1,g-1,1,F[0]);R(x,y,1,1,F[2]);if(i%2)R(x+g,y+g,1,2,F[1])}
  if(Z.ebene==='rumpf'){for(i=0;i<11;i++)klecks(Z.r,Z.x0-44+Math.round(Z.zz(i+80)*88),84+Math.round(Z.zz(i+90)*17),1+Math.round(Z.zz(i+95)*3),i)}
  else if(Z.ebene==='kopf'){var H=kopfH(Z,Z.fx),j=function(n,w){return Math.round((Z.zz(n)-.5)*w)};   // Stirn, Backe, Kinn: wo es halt traf
   klecks(H.R,9+j(1,14),14+j(2,4),2+(Z.zz(3)<.5?1:0),1);klecks(H.R,-19+j(4,6),40+j(5,6),2,0);klecks(H.R,-15+j(6,6),46+j(7,4),1,1);H.R(20+j(8,6),58,1,1,F[1]);H.R(-6+j(9,10),64,2,1,F[0])}},
 halm:function(Z,F){if(Z.ebene!=='kopf')return;var H=kopfH(Z,Z.fx);H.L(9,52,34,42,F[0],2);H.L(10,51,34,41,F[1],1);H.R(34,40,1,2,F[1]);H.R(35,42,1,1,F[0])},
 // Schmuck und Tracht ──────────────────────────────────────────────────
 zwiebelkette:function(Z,F){if(Z.ebene!=='vorn')return;var r=Z.r,sx=Z.x0,Tz=Z.toene(F[0]),Tk=Z.toene(F[1]),Ts=Z.toene(F[2]),x;
  function yk(x){return 80+Math.round((1-x*x/576)*13)}
  for(x=-24;x<=24;x++){r(sx+x,yk(x)+1,1,1,Ts.o);r(sx+x,yk(x),1,1,x%2?Ts.m:Ts.l)}
  [-17,-7,4,14].forEach(function(k,i){var T=i===2?Tk:Tz,cy=yk(k)+5;Z.form(cy-4,cy+4,function(y){var w=4.4*Math.sqrt(Math.max(0,1-((y-cy)/4.6)*((y-cy)/4.6)));return[sx+k-w,sx+k+w+1]},T,{glanz:1,unten:1});
   r(sx+k,cy-6,1,2,T.d);if(i===2){r(sx+k-1,cy-2,1,5,Tk.d);r(sx+k+2,cy-2,1,5,Tk.d)}});
  Z.kasten(sx-7+2,yk(-7)+4,2,2,Tk);r(sx-3,yk(-7)+2,1,1,Tz.o)},                                               // angebissen
 heubuendel:function(Z,F){if(Z.ebene!=='rumpf')return;var r=Z.r,sx=Z.x0,Ta=Z.toene(F[0]),Tb=Z.toene(F[1]),Ts=Z.toene(F[2]),i;
  function c(y){return sx-50+(y-83)*.5}
  Z.form(69,97,function(y){var w=14*Math.sqrt(Math.max(0,1-((y-83)/14.5)*((y-83)/14.5)));return w<1?null:[c(y)-w,c(y)+w]},Ta,{lo:.25,hi:.72,unten:1});
  for(i=0;i<34;i++){var y0=70+Math.round(Z.zz(i+10)*25),x0=c(y0)-10+Math.round(Z.zz(i+20)*20);Z.linie(x0,y0,x0-2,y0-4,i%3?Tb.d:Ta.h,1)}
  for(i=0;i<8;i++)Z.linie(c(70)-6+i*2,70,c(70)-9+i*2+Math.round(Z.zz(i+60)*4),61+Math.round(Z.zz(i+70)*4),i%2?F[0]:Tb.m,1);
  Z.form(81,84,function(y){var w=14;return[c(y)-w,c(y)+w]},Ts,{unten:1});Z.kasten(c(82)+9,80,3,3,Ts);Z.linie(c(82)+11,83,sx-30,92,Ts.m,1)},
 // Farbe: nur A.tuch, gezeichnet wird nichts
 mistbraun:function(){},rosa:function(){}
};

var LISTE=[],D=daten();
function anmelden(v){if(root.PORTRAIT&&typeof root.PORTRAIT.variante==='function')root.PORTRAIT.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)}
if(D&&D.varianten)D.varianten.forEach(function(x){var fn=ZEICHNE[x.kurz];if(!fn)return;var F=x.farben||[];
 var v={id:NAME+':'+x.kurz,stand:D.stand,feld:x.feld,anteil:x.anteil,zeichne:function(Z){fn(Z,F)},mini:x.mini,karte:x.karte,de:x.de,witz:x.witz};
 if(x.wenn)v.wenn=x.wenn;if(x.tuch)v.tuch=x.tuch;LISTE.push(v);anmelden(v)});

var A={NAME:NAME,ZEICHNE:ZEICHNE,varianten:LISTE,daten:daten};
root.AT3PV5=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
