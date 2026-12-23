// WAS DIE DATEI TUT: Das neue Haus Forge auf dem Spielfeld (GEBAEUDE_FAHRPLAN.md, Schritt GB6): siebenmal abgebrannt, jedes Mal aus den Resten wieder aufgebaut. Meldet sich bei L4GEB an, nichts anderes fasst es an.
// · Form: verkohltes Schieferdach mit Rostblech, darauf der riesige Blasebalg, rechts der schiefe Schornstein aus Ambossen und Helmen. Die Vorderwand fehlt, nur die Tür steht noch (verschlossen, bei 753, 385).
// · raum: Rückwand, Groms Lager mit Amboss als Kopfkissen, Esse, Werkzeug, Bierfass. vorn: Anbau, Dach, verkohlter Balken, Tür, Schilder. bilder: Vordach aus den sechs alten Türen, Pfosten wie beim alten Haus (Sperrflächen).
// · Eine Kette treibt alles (atem): Der Balg atmet aus → die Esse wird hell → die Luft hebt Amboss um Amboss, Helm um Helm → oben klappt das Visier auf und hustet Rauch und Funken. Jeder fünfte Atemzug ist ein Husten.
// · Pumpt der echte Lehrling (L4.schmiede.glut()), brennt die Esse heller. Glut sitzt auf 832, 358, da hält Grom die Zange hinein (schmiede.js, ESSE und HEIZ).
// · Bewegt: Balg und Schornstein (groß, auch in der Übersicht, der Schornstein steht dort fast still), Rauch, Esse, Amboss am Seil, Brandherd mit Klappe, Löscheimer mit Loch, Bierfass, Käfig, Balkenglut, Schild, Türklopfer, Fahne, Glutflocken, Nachtlicht.
// · Leistung: alles aus vorgezeichneten Bildern, Takt sinkt in den Pausen. Kein Spielstand, kein Spielzufall. Notausschalter ?gb6=0. Werkzeug tools/gb-haus.cjs gb6, Test tests/at3-gb6.cjs.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4;if(!G||!L4||!G.werk)return;
var w=G.werk,R=w.R,al=w.al,oval=w.oval,linie=w.linie,klein=w.klein,brett=w.brett,shade=w.shade,hs=w.hs,noise=w.noise,pfosten=w.pfosten,seil=w.seil,O=w.O;
var M={x:536,y:24,w:452,h:348,fy:370,fuss:{x:536,y:242,w:452,h:128}},FY=370,TX=753,EX=832;
var OFF={x0:690,x1:908,y:268},BASIS=null;                                             // die fehlende Wand; BASIS = Haus ohne bewegte Teile, nur beim Vorzeichnen
var SCHIEFER=['#465063','#3b4455','#525d72','#333b4a','#5b667a'],KOHLE='#1b181a',ROST=['#b5602e','#c97a3c','#96482a','#8d7a66','#d3924e'],GLUT=['#7a1d0e','#d4481a','#f59a2e','#ffe08a'];
var EISEN=['#7f8a92','#4a545c','#c3ced2','#2c343a'],BRONZE=['#b98236','#7c5120','#eec06a','#4d3112'],STEIN=['#6d6258','#7a6d60','#5f554d','#857868','#544b45'],CREME='#eadcb4',ROT='#a3281c';
function T(H,k){return H.t(k)}
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-w.kleinB(s)*f/2),Math.round(y));g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function punkte(g,x,y,b,h,f){var c=w.leinwand(b,h),q=c.getContext('2d'),I=q.createImageData(b,h),d=I.data;for(var i=0;i<b;i++)for(var j=0;j<h;j++){var p=f(x+i,y+j);if(!p)continue;var o=(j*b+i)*4;d[o]=p[0]*p[3];d[o+1]=p[1]*p[3];d[o+2]=p[2]*p[3];d[o+3]=255}q.putImageData(I,0,0);g.drawImage(c,x,y);c.width=0}
// GB14: dieselben zwei Helfer mit Pausen (yield), für die großen Teile
function* punkteG(g,x,y,b,h,f){var c=w.leinwand(b,h),q=c.getContext('2d'),I=q.createImageData(b,h),d=I.data;for(var i=0;i<b;i++){if((i&7)===7)yield;for(var j=0;j<h;j++){var p=f(x+i,y+j);if(!p)continue;var o=(j*b+i)*4;d[o]=p[0]*p[3];d[o+1]=p[1]*p[3];d[o+2]=p[2]*p[3];d[o+3]=255}}q.putImageData(I,0,0);g.drawImage(c,x,y);c.width=0}
function* konturG(g,x,y,b,h,f){var A=w.leinwand(b+2,h+2),a=A.getContext('2d'),B=w.leinwand(b+2,h+2),q=B.getContext('2d');a.translate(1-x,1-y);yield* f(a);q.drawImage(A,0,0);q.globalCompositeOperation='source-in';q.fillStyle=O;q.fillRect(0,0,b+2,h+2);
 g.drawImage(B,x-2,y-1);g.drawImage(B,x,y-1);g.drawImage(B,x-1,y-2);g.drawImage(B,x-1,y);g.drawImage(A,x-1,y-1);A.width=B.width=0}
// Zeichnung mit dunklem Rand rundum (x, y, b, h ganze Zahlen)
function kontur(g,x,y,b,h,f){var A=w.leinwand(b+2,h+2),a=A.getContext('2d'),B=w.leinwand(b+2,h+2),q=B.getContext('2d');a.translate(1-x,1-y);f(a);q.drawImage(A,0,0);q.globalCompositeOperation='source-in';q.fillStyle=O;q.fillRect(0,0,b+2,h+2);
 g.drawImage(B,x-2,y-1);g.drawImage(B,x,y-1);g.drawImage(B,x-1,y-2);g.drawImage(B,x-1,y);g.drawImage(A,x-1,y-1);A.width=B.width=0}
function schein(g,x,y,r,a,c){for(var i=6;i>0;i--)al(g,a,function(){oval(g,x,y,r*i/6,r*.8*i/6,c||'#ff9a3a')})}
function mauer(g,x0,y0,b,h,s,F){R(g,x0,y0,b,h,'#2a2422');for(var y=y0,k=0;y<y0+h;k++){var rh=7+(hs(k+s)*3|0);for(var x=x0-(hs(k*3+s)*12|0);x<x0+b;){var bw=10+(hs(x*1.3+k*7+s)*10|0),a=Math.max(x,x0),e=Math.min(x+bw-1,x0+b),hh=Math.min(rh-1,y0+h-y);
  if(e>a&&hh>0){var c=F[(hs(x+k*5+s)*F.length)|0];R(g,a,y,e-a,hh,c);R(g,a,y,e-a,1,shade(c,1.25));R(g,a,y+hh-1,e-a,1,shade(c,.8));if(hs(x*2+k)>.75)R(g,a+2,y+3,3,1,shade(c,.7))}x+=bw}y+=rh}}
function russ(g,x,y,b,h,n,s){al(g,.5,function(){for(var i=0;i<n;i++){var v=hs(i*3+s);R(g,x+hs(i+s)*b,y+v*v*h,2+hs(i*5)*5,1+hs(i*7)*2,'#120d0c')}})}

// ══════ Ambosse und Helme ══════ cx = Mitte, yb = Unterkante; an = Luft zieht durch, die Augen glühen
function amboss(g,cx,yb,s,c){kontur(g,cx-30,yb-22,60,22,function(g){var i;R(g,cx-16,yb-4,32,4,c[1]);R(g,cx-16,yb-4,32,1,c[0]);R(g,cx-11,yb-6,22,2,c[1]);for(i=0;i<7;i++)R(g,cx-7-(i<2?2:0),yb-13+i,14+(i<2?4:0),1,c[1]);R(g,cx-6,yb-13,3,8,c[0]);
  R(g,cx-19,yb-21,36,9,c[0]);R(g,cx-19,yb-15,36,3,c[1]);R(g,cx-19,yb-21,36,1,c[2]);R(g,cx-19*1,yb-20,2,5,c[2]);for(i=0;i<12;i++)R(g,s>0?cx+17+i:cx-20-i,yb-20+i*.15,1,Math.max(2,7-i*.5),i<9?c[0]:c[2]);for(i=0;i<5;i++)R(g,cx-15+hs(i*3+cx)*28,yb-19+hs(i*5)*4,2,1,c[1]);R(g,cx-s*12,yb-20,3,2,c[3])})}
function dom(g,cx,yb,b,h,c,rund){var F=c.map(rgb);cx=Math.round(cx);punkte(g,cx-(b>>1)-1,yb-h,b+2,h,function(X,Y){var j=Y-yb+h,x=X-cx,r=h*(rund||.55),q=Math.round(j<r?b/2*Math.sqrt(Math.max(0,1-Math.pow((r-j)/r,2))):b/2-(j-r)*.06);if(x<-q||x>=q)return null;
 var u=x/(b/2),f=F[u<-.72?1:u<-.3&&u>-.6?2:u>.82?3:u>.55?1:hs(x*3.1+j*7.7+cx)>.95?1:0];return[f[0],f[1],f[2],1]})}
function auge(g,x,y,b,h,an){R(g,x,y,b,h,'#0d0808');if(an){R(g,x,y,b,h,GLUT[1]);R(g,x+(b>2?1:0),y+(h>2?1:0),Math.max(1,b-2),Math.max(1,h-2),GLUT[3])}}
var HELM=[
 function(g,cx,yb,an){dom(g,cx,yb,34,27,BRONZE,.6);R(g,cx-23,yb-14,46,4,BRONZE[0]);R(g,cx-23,yb-14,46,1,BRONZE[2]);R(g,cx-23,yb-11,46,1,BRONZE[1]);R(g,cx-13,yb-10,26,9,BRONZE[1]);for(var i=0;i<6;i++)auge(g,cx-12+i*4,yb-9,3,7,an);R(g,cx-1,yb-10,2,9,BRONZE[2]);for(i=0;i<5;i++)R(g,cx-14+i*7,yb-19,2,2,BRONZE[2]);linie(g,cx+4,yb-26,cx+9,yb-18,BRONZE[3],1)},   // Murmillo mit breiter Krempe
 function(g,cx,yb,an){dom(g,cx,yb,36,28,EISEN,.7);R(g,cx-1,yb-28,3,16,EISEN[2]);R(g,cx+2,yb-28,1,16,EISEN[3]);[-9,6].forEach(function(d){oval(g,cx+d+2,yb-12,4,4,EISEN[3]);auge(g,cx+d,yb-14,5,5,an)});R(g,cx-15,yb-4,30,2,EISEN[1]);for(var i=0;i<7;i++)R(g,cx-13+i*4,yb-3,1,1,EISEN[2]);linie(g,cx-13,yb-20,cx-7,yb-15,EISEN[3],1);linie(g,cx-12,yb-15,cx-8,yb-20,EISEN[3],1)},   // Secutor: glatt, zwei Augenlöcher
 function(g,cx,yb,an){var c=['#a8452e','#6d2618','#e0805a','#3a120c'];dom(g,cx,yb,35,27,c,.6);auge(g,cx-11,yb-15,9,4,an);auge(g,cx+2,yb-15,9,4,an);auge(g,cx-2,yb-12,4,12,an);R(g,cx-1,yb-16,2,8,c[2]);R(g,cx-17,yb-18,34,2,c[1]);R(g,cx-17,yb-18,34,1,c[2]);R(g,cx-15,yb-9,5,6,'#8f9aa0');R(g,cx-15,yb-9,5,1,'#c9d3d6')}];                                    // korinthisch, rot, mit Flicken
// oberster Helm: 0 zu, 1 halb, 2 offen; das Visier dreht sich um die Niete
function kopfHelm(g,cx,yb,k){kontur(g,cx-26,yb-38,52,38,function(g){var c=['#d3a63e','#8e6a22','#fbe39a','#4d3612'],i;for(i=0;i<9;i++)R(g,cx-10+i*3,yb-33-hs(i*3)*3-(i>2&&i<7?2:0),3,9,i&1?'#c23a2a':'#8e2219');dom(g,cx,yb,34,28,c,.62);auge(g,cx-13,yb-15,26,12,k>0);if(k){R(g,cx-11,yb-6,22,2,GLUT[0]);R(g,cx-4,yb-13,8,6,'#fff3c0')}
  var y=k===0?yb-17:k===1?yb-25:yb-33;R(g,cx-15,y,30,k===2?8:13,c[1]);R(g,cx-15,y,30,1,c[2]);R(g,cx-14,y+1,28,k===2?5:9,c[0]);for(i=0;i<5;i++)R(g,cx-11+i*5,y+(k===2?3:4),3,k===2?1:4,k?c[3]:'#0d0808');oval(g,cx-16,yb-17,2,2,c[2]);oval(g,cx+16,yb-17,2,2,c[1]);R(g,cx-16,yb-3,32,3,c[1])})}
var STAPEL=[['a',1,EISEN],['h',0],['a',-1,['#9a6a44','#64402a','#d09a68','#3a2216']],['h',1],['h',2],['a',1,['#66737c','#39444c','#a9b7bd','#20282e']],['k']],HOCH=[21,25,20,26,25,21,28],VERSATZ=[0,4,-2,4,-3,3,8],SCHLOT={x:832,y:204};

// ══════ Raum ══════
var RAUM=[
 function(g){mauer(g,OFF.x0-4,OFF.y-6,112,92,5,STEIN)},function(g){mauer(g,OFF.x0+108,OFF.y-6,114,92,8,STEIN)},
 function(g){var i,x;al(g,.42,function(){R(g,OFF.x0-4,OFF.y-6,OFF.x1-OFF.x0+8,92,'#1a0f10')});russ(g,OFF.x0,OFF.y-4,216,60,150,3);   // Dielen, angesengt, mit alten Brandringen
  R(g,OFF.x0-4,352,222,18,'#2b1c12');for(i=0;i<5;i++){var y=352+i*4,c=['#5c4028','#6a4a2e','#533823'][i%3];R(g,OFF.x0-4,y,222,3,c);R(g,OFF.x0-4,y,222,1,shade(c,1.2));for(x=OFF.x0+hs(i)*40;x<OFF.x1;x+=34+hs(x)*20)R(g,x,y,1,3,'#24160c')}
  [[784,361,13],[716,364,9],[888,362,10]].forEach(function(p){al(g,.55,function(){oval(g,p[0],p[1],p[2],4,'#130c0a')})});R(g,OFF.x0-4,350,222,2,'#17100d')},
 function*(g,H){var i;                                                                // Groms Lager: Amboss als Kopfkissen (bezogen), angesengte Decke, ein Pantoffel; darüber das Bild seiner Mutter
  R(g,691,343,82,15,O);R(g,692,344,80,5,'#7a5230');R(g,692,344,80,1,'#a57848');[694,764].forEach(function(x){R(g,x-1,348,6,15,O);R(g,x,349,4,13,'#5d3d24')});
  kontur(g,692,329,80,16,function(g){R(g,692,336,80,8,'#cbbd94');R(g,692,336,80,1,'#efe3bd');for(i=0;i<9;i++)R(g,712+i*7,333+(i&1),7,11,['#8f2f2a','#4d6a7e','#c08a34'][i%3]);R(g,712,333,60,1,'#e8a070');for(i=0;i<5;i++)R(g,716+hs(i)*48,335+hs(i*3)*6,4,3,'#1b100c')});
  yield;amboss(g,703,338,-1,['#e3d8b8','#a89a76','#fff6da','#8a7c5c']);for(i=0;i<5;i++)R(g,692+i*5,319,2,2,'#c96a80');
  R(g,712,363,10,3,O);R(g,713,362,8,3,'#a04a34');R(g,713,361,4,2,'#d9b0a0');
  yield;kontur(g,697,282,28,24,function(g){R(g,697,282,28,24,'#b88a3a');R(g,697,282,28,1,'#f0cc7a');R(g,700,285,22,18,'#dccba0')});R(g,704,290,14,4,'#4a545c');R(g,718,290,3,2,'#4a545c');R(g,708,294,6,2,'#4a545c');R(g,705,296,12,2,'#4a545c');klein(g,T(H,'mutter'),711,298,ROT);oval(g,706,287,1,1,ROT);
  R(g,694,312,34,3,O);R(g,695,312,32,2,'#7a5230');[[698,6,'#8a5a34'],[706,8,'#5d7f6a'],[715,5,'#c0a050'],[722,7,'#8a5a34']].forEach(function(p){R(g,p[0]-1,311-p[1],6,p[1]+1,O);R(g,p[0],312-p[1],4,p[1],p[2]);R(g,p[0],312-p[1],4,1,'#f4ecd4')})},
 function(g){var i;                                                                   // Werkzeugwand zwischen Tür und Esse
  R(g,777,284,20,2,O);R(g,777,284,20,1,'#8a6a44');[[779,24,'#7a8890',7],[786,30,'#a8b4b8',5],[793,22,'#6a5a50',6]].forEach(function(p,k){R(g,p[0]-1,286,3,p[1]+1,O);R(g,p[0],286,1,p[1],'#9a7044');R(g,p[0]-p[3]/2-.5,284+p[1],p[3]+1,8,O);R(g,p[0]-p[3]/2+.5,285+p[1],p[3]-1,6,p[2]);R(g,p[0]-p[3]/2+.5,285+p[1],p[3]-1,1,'#dfe9ea')});
  R(g,779,336,16,26,O);R(g,780,337,14,24,'#5a3a24');for(i=0;i<3;i++)R(g,780,341+i*8,14,1,'#8a6240');                                      // Holzkorb: Krücke, Holzbein, Stuhlbein
  linie(g,783,337,780,318,O,3);linie(g,783,337,781,318,'#b08a54',1);R(g,777,316,8,3,O);R(g,778,317,6,1,'#b08a54');R(g,787,322,5,15,O);R(g,788,323,3,14,'#c79a60');R(g,786,320,7,4,O);R(g,787,321,5,2,'#6a3a28');linie(g,794,337,797,325,O,3);linie(g,794,337,797,325,'#8a5a34',1)},
 function(g){var y,i;                                                                 // Esse: Haube, Sturz, Feuerloch, Sockel
  kontur(g,788,262,88,52,function(g){for(y=262;y<306;y++){var b=22+Math.round((y-262)*.44);R(g,EX-b,y,2*b,1,'#70665b')}});
  g.save();g.beginPath();for(y=262;y<306;y++){var b=22+Math.round((y-262)*.44);g.rect(EX-b,y,2*b,1)}g.clip();mauer(g,788,262,88,44,21,['#8a7a68','#786a5c','#9a8a76','#a3563a','#6a5e54']);russ(g,800,262,64,44,60,9);al(g,.3,function(){R(g,858,262,20,44,'#120c0c')});g.restore();
  R(g,787,305,90,11,O);R(g,788,306,88,9,'#a39684');R(g,788,306,88,2,'#cdbfa8');R(g,788,313,88,2,'#776b5e');for(i=0;i<5;i++)R(g,804+i*14,306,1,9,'#6d6256');
  R(g,791,315,82,55,O);mauer(g,792,316,80,54,33,['#8a7a68','#786a5c','#9a8a76','#6a5e54']);R(g,799,315,66,48,O);R(g,800,316,64,46,'#140a08');for(i=0;i<20;i++)R(g,801+hs(i)*58,317+hs(i*3)*18,4,1,'#2a1410');
  R(g,794,361,76,9,O);R(g,795,362,74,7,'#94877a');R(g,795,362,74,1,'#c4b6a2')},
 function*(g,H){var i,j;                                                              // Bierfass auf dem Bock, daneben Groms Krug
  R(g,874,356,34,3,O);[877,900].forEach(function(x){R(g,x-1,358,6,12,O);R(g,x,358,4,11,'#5d3d24')});
  kontur(g,874,322,34,34,function(g){punkte(g,874,322,34,34,function(x,y){var b=17-Math.round(Math.pow(Math.abs(y-339)/17,2)*4),i=x-891;if(i<-b||i>=b)return null;return(i+30)%6===0?[92,52,24,1]:i<-b+4?[122,70,34,1]:i<-2?[184,120,56,1]:i<7?[160,100,46,1]:[122,70,34,1]});
   [324,331,346,352].forEach(function(y){var b=17-Math.round(Math.pow(Math.abs(y-339)/17,2)*4);R(g,891-b,y,2*b,2,'#58626a');R(g,891-b+3,y,8,1,'#c3ced2')})});
  yield;R(g,879,334,24,12,'#2a1810');R(g,880,335,22,10,'#d9b572');klein(g,T(H,'fass1'),891,335,ROT);klein(g,T(H,'fass2'),891,341,'#3a2414')}
];

// ══════ Dächer ══════
var OB=130,UN=264;
function rand(t,r){return[572-32*t+(hs(r*7)*5|0),864+44*t-(hs(r*9)*5|0)]}
function dachReihe(g,r){var y=OB+r*8,t=(y-OB)/(UN-OB),q=rand(t,r);for(var x=q[0]-(r&1)*6;x<q[1];x+=12){var s=r*91+Math.round((x-q[0])/12)*7,a=Math.max(x,q[0]),e=Math.min(x+12+(hs(s)*2|0),q[1]);if(e-a<2)continue;
  var n=noise(x*.021+3,y*.034),c=SCHIEFER[(hs(s)*5)|0],l=1.14-(x-560)/900;if(n>.6)c=hs(s+1)>.4?KOHLE:'#2a2628';else if(hs(s+4)>.93)c='#7d4a34';if(hs(s*1.7)<.03){R(g,a,y,e-a,9,'#0d090a');continue}
  R(g,a-1,y,e-a+1,9,'#12141b');c=shade(c,l*(.9+.2*hs(s+3)));R(g,a,y,e-a-1,7+(hs(s+5)>.7?1:0),c);R(g,a,y,e-a-1,1,shade(c,1.45));R(g,a,y+6,e-a-1,1,shade(c,.7));if(hs(s+6)>.6)R(g,a+3,y+3,4,1,shade(c,.78));if(n>.6&&hs(s+9)>.72)R(g,a+1,y+7,3,1,GLUT[1])}}
function reihen(a,e){return function(g){for(var r=a;r<e;r++)dachReihe(g,r)}}
function blech(g,x,y,b,h,c,s){R(g,x-1,y-1,b+2,h+2,O);R(g,x,y,b,h,c);for(var i=2;i<b;i+=5){R(g,x+i,y,1,h,shade(c,.75));R(g,x+i+1,y,1,h,shade(c,1.25))}for(i=0;i<b*h/40;i++)R(g,x+hs(i+s)*(b-4),y+hs(i*3+s)*(h-2),3,2,shade(c,hs(i*5)>.5?.7:.85));[[1,1],[b-3,1],[1,h-3],[b-3,h-3]].forEach(function(p){R(g,x+p[0],y+p[1],2,2,'#2b1a12')})}
function kohleBalken(g,x,y,b,h,s){R(g,x-1,y-1,b+2,h+2,O);for(var i=0;i<b;i+=1)R(g,x+i,y,1,h,hs(((i/7)|0)+s)>.5?'#2a2220':'#1e1817');for(i=0;i<b;i+=7)R(g,x+i+hs(i+s)*3,y,1,h,'#0b0808');for(i=0;i<b/5;i++)R(g,x+hs(i*3+s)*(b-6),y+(hs(i*7)*(h-1)|0),5,1,'#4a3e3a');R(g,x,y,b,1,'#574a45')}

// ══════ Balg ══════ p 0 zusammengedrückt … 1 voll. Zwei Tropfenbretter, dazwischen Leder in Falten, die Naht ist mehr geworden als das Leder
var BA={x:544,y:98,w:208,h:124,H:742,L:566,y0:201,n:9},LEDER=['#a53d2d','#c07f3e','#75834c','#8c2f45','#546a8c','#b8602f'].map(rgb),NAHT=[.0,.17,.36,.5,.68,.84];
var BRETT=['#a86f3a','#96602f','#b47a42','#8c5629','#9e6834'].map(rgb);
function prof(u){return u<.62?.22+.78*Math.sin(u/.62*Math.PI/2):Math.sqrt(Math.max(0,1-Math.pow((u-.62)/.385,2)))}
function* balg(g,p,teil,H){var auf=16+62*p,hy=function(x){return BA.y0-9-auf*(BA.H-x)/(BA.H-BA.L)},yo=Math.floor(hy(BA.L))-13,u,x,d;
 if(teil<3){var xa=[BA.L-6,622,654][teil],xe=[622,654,BA.H][teil],kx=teil?xa:BA.x+2;yield* konturG(g,kx,yo+8,xe-kx,BA.y+BA.h-10-yo,function*(g){
   if(!teil){R(g,548,BA.y0+1,26,5,'#6d4526');R(g,548,BA.y0+1,26,1,'#a57848')}for(x=Math.max(BA.L,xa);x<xe;x++){u=(BA.H-x)/(BA.H-BA.L);d=prof(u)*11;R(g,x,BA.y0+d-3,1,8,'#5f3c20');R(g,x,BA.y0+d-2,1,1,'#b0804e');R(g,x,BA.y0+d+4,1,1,'#3c2412')}
   yield* punkteG(g,xa,yo,xe-xa,BA.y+BA.h-6-yo,function(x,y){var u=(BA.H-x)/(BA.H-BA.L),e=u>1?1:u,d=prof(e)*11,o=hy(Math.max(x,BA.L))+d+3,un=BA.y0+d-2;if(y<o||y>=un)return null;var v=(y-o)/(un-o)*5,f=v-Math.floor(v),tri=1-Math.abs(f-.5)*2;if(u>1&&(x<BA.L-5*tri||un-o<14))return null;
     for(var i=5;i>0&&u<NAHT[i];i--);var c=LEDER[i],rn=u-NAHT[i],l=(.5+.68*tri)*(1.12-.28*Math.abs(e-.45))*(.93+.14*hs(x*1.7+(v|0)*31+i));if(rn<.012)l*=.55;else if(rn<.026&&((y+((x/3)|0))&3)<2)return[236,220,180,.95];if(noise(x*.09+i*5,v*1.2)>.7)l*=.8;if(tri<.12)l*=.7;return[c[0],c[1],c[2],l]})})}
 else{yield* konturG(g,BA.x+2,yo-1,BA.w-4,BA.y+BA.h-12-yo,function*(g){var yL=hy(BA.L);linie(g,549,yL-6,572,yL,'#8a5a30',5);linie(g,549,yL-6,572,yL,'#c08a50',1);oval(g,549,yL-4,4,4,'#a3281c');
   yield* punkteG(g,BA.L,yo,BA.H-BA.L,BA.y+BA.h-14-yo,function(x,Y){var u=(BA.H-x)/(BA.H-BA.L),d=prof(u)*11,q=Y-hy(x);if(q<-d||q>=d+4)return null;if(q>=d)return q<d+1?[220,170,108,1]:x%9<2&&q<d+3?[240,204,122,1]:[107,67,34,1];
     var v=q/Math.max(d,1),pf=(v+1)*2.5,pl=Math.min(4,Math.floor(pf)),c=BRETT[pl],l=1.1-u*.08;if(Math.abs(u-.24)<.02||Math.abs(u-.8)<.022)c=q<0?[138,150,156]:[90,102,110];else if(pf-pl<.16)c=[90,53,24];if(noise(u*7,v*1.4+4)>.68)l*=.45;return[c[0],c[1],c[2],l]});
   var vx=628,vy=hy(vx);oval(g,vx,vy,13,5,'#5a3518');oval(g,vx,vy-1,12,4,'#d3a63e');oval(g,vx,vy,9,3,p>.5?'#120a08':'#7a2430')})
  brett(g,599,206,88,9,'#e0c078',91,{ohneNagel:1});klein(g,T(H,'leder'),643.5,208,'#3a2010')}}

// ══════ Bewegliche Kleinigkeiten ══════ Ruhebild steht auch im festen Haus
function feuer(g,s,k){var i;oval(g,EX,360,29,5,'#241210');oval(g,EX,357,18+s*2,3+s*.6,GLUT[0]);for(i=0;i<16;i++){var x=EX-24+hs(i)*48,hell=hs(i*3+k)*5<s+1;R(g,x,354+hs(i*7)*6,4,3,hell?GLUT[1]:'#2c1a18');if(hell)R(g,x+1,354+hs(i*7)*6,2,1,GLUT[2])}
 if(!s)return;for(var c=0;c<3;c++)for(i=-3;i<=3;i++){var h=(s*5.2+2-Math.abs(i)*s*.9+hs(i*5+k*11)*s*1.8)*[1,.68,.38][c],b=[7,5,3][c],px=EX+i*(4.4-c)+(hs(i+k*7)*3-1.5);for(var j=0;j<h;j++){var q=b*(1-j/h);R(g,px-q/2+Math.sin(j*.5+k*2+i)*1.2,357-j,Math.max(1,q),1,GLUT[c+1])}}
 schein(g,EX,350,12+s*4,.035)}
function haengeAmboss(g,k,tief){var a=(k-3)*.045,x=TX+Math.sin(a)*30,y=294+(tief||0);linie(g,TX,270,x,y-20,O,3);linie(g,TX,270,x,y-20,'#cdb27a',1);R(g,TX-2,277,3,1,'#e8d8a8');R(g,TX+2,275,3,1,'#cdb27a');amboss(g,Math.round(x),y,1,EISEN);R(g,x-7,y-18,4,3,O);R(g,x+3,y-18,4,3,O);var b=k<3?0:k>3?2:1;R(g,x-7+b,y-17,2,2,'#f6e7b0');R(g,x+3+b,y-17,2,2,'#f6e7b0');R(g,x-3,y-14,6,1,O)}
function klappe(g,k,H){var i;R(g,770,226,32,14,O);oval(g,786,233,14,6,'#0c0708');oval(g,786,234,9,3,k?GLUT[1]:'#2a1210');if(k>1)for(i=-2;i<=2;i++){var h=(k===2?5:k===3?10:14)-Math.abs(i)*2.4+hs(i+k*5)*3;for(var j=0;j<h;j++){R(g,786+i*4-2+j/5,234-j,Math.max(1,4*(1-j/h)),1,j<h*.45?GLUT[2]:GLUT[1])}}
 if(k===5){kontur(g,770,222,32,14,function(g){dom(g,786,236,32,14,EISEN,1);R(g,784,222,4,3,EISEN[2])})}else{kontur(g,798,206,14,32,function(g){for(i=0;i<30;i++){var q=Math.sqrt(1-Math.pow((i-15)/16,2))*9;R(g,801,207+i,q,1,i&3?EISEN[0]:EISEN[1]);R(g,801,207+i,1,1,EISEN[2])}})}
 R(g,797,232,5,5,O);R(g,798,233,3,3,'#d3a63e');brett(g,772,241,30,9,CREME,95,{ohneNagel:1});klein(g,T(H,'klappe'),787.5,243,ROT)}
function eimer(g,k,H){var i;R(g,973,296,3,3,O);linie(g,974,298,966,303,'#8a8f90',1);linie(g,974,298,983,303,'#8a8f90',1);kontur(g,964,303,20,18,function(g){for(i=0;i<18;i++){var e=i/5|0;R(g,965+e,303+i,19-2*e,1,shade('#b03a28',1.15-i*.02))}R(g,967,304,2,12,'#e0705a');R(g,965,303,19,2,'#3a2018')});klein(g,T(H,'eimer1'),974.5,307,'#fbe9c0');klein(g,T(H,'eimer2'),974.5,314,'#fbe9c0');
 if(k){g.fillStyle='#9fd4de';for(i=0;i<24;i++){if(k<3&&i>k*12)break;if(k>3&&i<(k-3)*10)continue;g.fillRect(963-Math.round(Math.sqrt(i)*2.6),320+i,(i+k)%3?2:1,1)}}if(k>1&&k<5){R(g,946,347,2,1,'#dff4f8');R(g,951,346,1,1,'#dff4f8')}}
function kaefig(g,k,H){var a=(k-2)*.07,x=884+Math.sin(a)*12,y=277,i;linie(g,884,268,x,y,'#8a8f90',1);kontur(g,Math.round(x)-9,y,19,22,function(g){x=Math.round(x);for(i=0;i<5;i++)R(g,x-7+i*3.5,y+(i===0||i===4?4:i===2?0:1),1,20,'#e0b84e');R(g,x-8,y+20,17,2,'#a87a28');R(g,x-8,y+9,17,1,'#a87a28');R(g,x+4,y+10,5,9,'#e0b84e')});R(g,x-3,y+18,4,1,'#f4ecd4');R(g,x-1,y+17,3,1,'#f0c040');
 R(g,x-26,y+24,53,15,O);R(g,x-25,y+25,51,13,CREME);klein(g,T(H,'melder1'),x+.5,y+26,'#3a2414');klein(g,T(H,'melder2'),x+.5,y+32,ROT)}
function schildForge(z,k,H){var C=w.leinwand(120,46),g=C.getContext('2d'),f=[0,.02,.045,.03][k];g.save();g.translate(4,7);R(g,6,-6,2,7,'#8a8f90');R(g,104,-6,2,7,'#8a8f90');brett(g,0,0,112,37,'#241d1c',61);for(var i=0;i<14;i++)R(g,i*8+hs(i)*5,hs(i*3)>.5?0:35,4,2,'#0b0808');
 gross(g,T(H,'name'),57,5,4,'#0b0707');gross(g,T(H,'name'),56,4,4,'#e87a2c');g.save();g.beginPath();g.rect(0,4,112,7);g.clip();gross(g,T(H,'name'),56,4,4,'#ffc860');g.restore();
 var s=T(H,'gebaut1'),x=14;klein(g,s,x,28,'#e9dcb6','left');x+=w.kleinB(s)+4;klein(g,T(H,'gebaut2'),x,28,'#8a7c64','left');linie(g,x-1,32,x+4,28,'#f0503c',1);klein(g,T(H,'gebaut3'),x+8,28,'#ffd070','left');g.restore();for(i=0;i<120;i+=2)z.drawImage(C,i,0,2,46,640+i,215+Math.round(i*f),2,46);C.width=0}   // schief in ganzen Punkten, bleibt scharf
function klopfer(g,k){R(g,749,340+(k?1:0),9,8-(k?2:0),O);R(g,750,341,7,2,'#d3a63e');R(g,750,343,2,4-k*2,'#d3a63e');R(g,755,343,2,4-k*2,'#8e6a22');R(g,751,346-k*2,5,2,'#fbe39a')}
function balkenGlut(g,k){for(var i=0;i<26;i++){var x=808+hs(i*3)*96,l=Math.sin(k/6*Math.PI*2+hs(i)*6.3);if(x>796&&x<868)x=870+(x-796)*.48;R(g,x,263+(hs(i*7)*5|0),3+hs(i)*4,1,l>.5?GLUT[2]:l>-.2?GLUT[1]:GLUT[0])}}

function anbau(r){return function(g){for(var i=0;i<6;i++){var y=218+r*12,x=884+i*17-(r&1)*6,e=Math.min(17,968+r*3.4-x);if(e>4)blech(g,x,y,e-1,12,ROST[(hs(r*7+i*3)*5)|0],r*9+i)}}}
// ══════ Vorderseite ══════
var VORN=[
 function(g){mauer(g,906,282,78,88,41,['#94836c','#a08e76','#85745f','#6d6052','#a3563a']);R(g,983,284,1,86,O);russ(g,906,284,76,60,60,4)},
 anbau(0),anbau(1),anbau(2),anbau(3),anbau(4),anbau(5),                              // Blechdach aus Tafeln, jede rostet anders
 function(g,H){var i;
  for(i=0;i<9;i++){var l=3+(hs(i*7)*7|0);R(g,898+i*10,289,9,l+1,O);R(g,898+i*10,289,8,l,ROST[(i*3)%5])}al(g,.45,function(){R(g,906,299,78,4,'#120c0a')});
  // die Schilder aller früheren Schmieden, jedes ein bisschen verbrannter
  [['alt5',0],['alt4',.1],['alt3',.25],['alt2',.5],['alt1',.75]].forEach(function(p,k){var y=297+k*10,b=52,xr=[0,1,0,1,0][k];R(g,911+xr,y-1,b+2,10,O);for(i=0;i<b;i++){var z=noise(i*.12+k*9,k)+Math.abs(i/b-.5)*.8,v=z<p[1]*.95+.05;if(k>2&&(i<k*2-3||i>b-k*2)&&hs(i*3+k)>.3)continue;R(g,912+xr+i,y,1,8,v?'#1e1614':['#c79a58','#b98a4a','#a87c44','#8f6838','#7a5830'][k])}klein(g,T(H,p[0]),938+xr,y+2,k<3?'#2a160a':'#e0b070')})},
 function(g){mauer(g,542,262,146,108,15,STEIN);R(g,541,262,1,108,O);for(var y=262;y<370;y+=6){var b=(hs(y*3)*11)|0;R(g,OFF.x0-4,y,b,6,O);R(g,OFF.x0-4,y,b-1,5,STEIN[(y/6)%5|0])}russ(g,630,262,62,90,90,7);russ(g,542,262,90,40,50,17)},
 reihen(0,1),reihen(1,2),reihen(2,3),reihen(3,4),reihen(4,5),reihen(5,6),reihen(6,7),reihen(7,8),reihen(8,9),reihen(9,10),reihen(10,11),reihen(11,12),reihen(12,13),reihen(13,14),reihen(14,15),reihen(15,16),reihen(16,17),
 function(g){var x,i;for(x=572;x<864;x+=11){if(hs(x*3)<.1)continue;var c=hs(x)>.8?'#7d4a34':'#5d687c',d=Math.round(noise(x*.03,2)*5);R(g,x-1,OB-6+d,12,9,O);R(g,x,OB-5+d,10,6,c);R(g,x,OB-5+d,10,1,shade(c,1.5))}                    // First, eingesunken
  for(x=538;x<908;x+=9){if(hs(x*2.3)<.1)continue;var l=3+(hs(x*1.9)*7|0),k=hs(x*5)>.5;R(g,x-1,UN+1,10,l+2,O);R(g,x,UN+1,8,l,k?KOHLE:'#3b4455');if(k)R(g,x+1,UN+l,4+hs(x)*3,1,GLUT[1])}
  for(i=0;i<8;i++){x=rand(i/8,i)[0];R(g,x-3,OB+i*16.5,5,7,O);R(g,x-2,OB+i*16.5+1,4,5,'#5d687c')}},
 function*(g){var i;                                                                  // Flicken: Blech, Brustpanzer, Schild, Loch mit verkohltem Sparren
  blech(g,758,140,34,20,ROST[1],3);blech(g,592,140,28,17,ROST[3],5);blech(g,860,176,22,20,ROST[0],8);
  yield;kontur(g,752,170,40,28,function(g){oval(g,772,184,19,13,'#0b0708')});for(i=0;i<3;i++)kohleBalken(g,756+i*12,173,5,22,i);kohleBalken(g,753,181,38,5,5);
  yield;kontur(g,868,212,26,26,function(g){oval(g,881,225,12,12,'#3f6f8a');oval(g,881,225,10,10,'#4f86a4');R(g,880,214,2,22,CREME);R(g,870,224,22,2,CREME);oval(g,881,225,3,3,'#d3a63e');linie(g,884,216,889,223,'#16303e',1)});
  yield;kontur(g,646,134,30,26,function(g){for(i=0;i<25;i++){var b=i<4?13:i<14?12:10+((i-14)>>2);R(g,661-b,135+i,2*b,1,i&7?BRONZE[0]:BRONZE[1])}oval(g,655,142,4,4,BRONZE[2]);oval(g,667,142,4,4,BRONZE[2]);oval(g,655,143,3,3,BRONZE[0]);oval(g,667,143,3,3,BRONZE[0]);R(g,660,148,2,9,BRONZE[1]);R(g,663,150,3,5,O)})},
 function*(g){var i,x;                                                                // Böcke unter dem Balg, Kupferdüse, Rohr zum Schornstein, Kragen
  [[586,614],[676,704]].forEach(function(p){al(g,.4,function(){oval(g,(p[0]+p[1])/2,232,22,4,'#07080c')});linie(g,p[0]+6,212,p[0],231,O,6);linie(g,p[0]+7,212,p[0]+1,230,'#8a5a30',4);linie(g,p[1]-8,212,p[1]-1,231,O,6);linie(g,p[1]-7,212,p[1],230,'#6d4526',4)});
  yield;kontur(g,736,188,76,22,function(g){for(i=0;i<74;i++){var b=i<46?10-Math.round(i*.09):6;x=737+i;for(var j=-b;j<b;j++)R(g,x,199+j,1,1,j<-b*.55?'#e0905a':j<-b*.1?'#c0683a':j<b*.5?'#a04e2a':'#6d2f18')}[740,764,786].forEach(function(x,k){R(g,x,189+k*2,4,20-k*4,'#4a545c');R(g,x,189+k*2,1,20-k*4,'#9aa6ac')});R(g,772,196,8,6,'#d9c090');for(i=0;i<3;i++)R(g,773+i*3,195,1,8,'#6a4a2a')});
  yield;kontur(g,802,198,60,22,function(g){mauer(g,802,199,60,20,61,['#8a7a68','#786a5c','#a3563a','#9a8a76']);R(g,802,199,60,2,'#cdbfa8')});russ(g,802,199,58,18,24,3)},
 function(g){var i;                                                                   // Balken über der Lücke, gehalten von Tür und Zange
  kohleBalken(g,684,262,226,8,3);for(i=0;i<5;i++)R(g,690+hs(i)*210,270,3,2+hs(i*3)*4,KOHLE);R(g,904,270,8,100,O);R(g,905,270,6,99,'#4a3020');R(g,905,270,1,99,'#7a5232');for(i=0;i<30;i++)R(g,905,270+hs(i)*60,3+hs(i*3)*3,2,'#16100e');seil(g,904,300,8,3)},
 function(g,H){var i,x;                                                               // die Tür: steht noch, ist abgeschlossen, links und rechts fehlt die Wand
  R(g,728,294,50,76,O);R(g,729,295,48,75,'#7a5230');R(g,729,295,48,2,'#b08050');R(g,729,295,2,75,'#a57848');R(g,775,295,2,75,'#4d3018');R(g,733,299,40,71,O);
  for(i=0,x=734;x<772;i++){var b=Math.min(8,772-x),c=shade('#3f7f94',.86+.26*hs(i*3));R(g,x,300,b,70,c);R(g,x,300,1,70,shade(c,1.35));R(g,x+b-1,300,1,70,shade(c,.55));for(var k=0;k<4;k++)R(g,x+1,302+hs(i*7+k)*60,b-3,1,shade(c,k&1?1.2:.75));var h=5+hs(i*5)*14;R(g,x,370-h,b,h,'#1b1514');R(g,x,369-h,b-1,1,'#6a4030');x+=b}
  [308,352].forEach(function(y){R(g,734,y,30,4,O);R(g,734,y,29,3,'#4a545c');R(g,734,y,29,1,'#9aa6ac')});R(g,734,304,39,29,O);R(g,735,305,37,27,CREME);R(g,735,305,37,1,'#fff4d4');['amboss1','amboss2','amboss3','amboss4'].forEach(function(s,i){klein(g,T(H,s),753.5,306+i*6.5,i===1||i===3?ROT:'#2f2014')});
  R(g,764,342,6,8,O);R(g,765,343,4,6,'#d3a63e');R(g,766,345,2,3,O);klein(g,T(H,'tuer'),753,358,'#e9dcb6')},
 function(g,H){var i;                                                                 // Schilder am Dach
  brett(g,554,226,64,26,'#c9a868',77);['atem1','atem2','atem3'].forEach(function(s,i){klein(g,T(H,s),586.5,229+i*7,i===2?ROT:'#2f2014')});
  R(g,811,247,54,21,O);R(g,812,248,52,19,'#1f7a4a');R(g,812,248,52,1,'#5fc08a');R(g,813,249,50,17,'#1f7a4a');klein(g,T(H,'notausgang1'),838.5,250,'#f4fff0');klein(g,T(H,'notausgang2'),838.5,258,'#f4fff0');
  [[806,257,-1,0],[870,257,1,0]].forEach(function(p){for(i=0;i<4;i++)R(g,p[0]+p[2]*i,p[1]-3+i,1,7-2*i,'#5fe09a')});
  w.zettel(g,868,240,[T(H,'versicherung1'),T(H,'versicherung2'),T(H,'versicherung3')],5,{rot:2})},
 function(g,H){var i;                                                                 // Bausatz für das nächste Mal
  kontur(g,916,349,66,21,function(g){for(i=0;i<4;i++){var y=350+i*5;R(g,917+hs(i)*3,y,63-hs(i*3)*5,5,['#d9b06a','#c99c54','#e2bd7a','#bd8e48'][i]);R(g,917+hs(i)*3,y,60,1,'#f3d898');R(g,918+hs(i)*3,y+2,2,2,'#8a6030')}R(g,922,349,3,21,ROT);R(g,973,349,3,21,ROT);oval(g,924,350,3,2,'#e0503c')});
  R(g,920,349,59,17,O);R(g,921,350,57,15,'#f0e6c4');klein(g,T(H,'bausatz1'),949.5,351,'#2f2014');var s=T(H,'bausatz2');klein(g,s,949.5,358,ROT)},
 function(g){BASIS=L4._leinwand(M.w,M.h);BASIS.getContext('2d').drawImage(g.canvas,0,0)},
 function*(g,H){feuer(g,2,0);yield;balkenGlut(g,0);haengeAmboss(g,3);yield;kaefig(g,2,H)},function*(g,H){klappe(g,5,H);yield;eimer(g,0,H);yield;schildForge(g,0,H);klopfer(g,0)}
];

// ══════ Vordach ══════ die Türen der ersten sechs Schmieden, je älter, desto verkohlter; Pfosten stehen wie beim alten Haus
var VF=407;
var FT=['#7a4a30','#8a3a34','#5f7a48','#c08a34','#5a5f8c','#8c5a3a'].map(rgb);
function vtuer(i){return function(g){var x=541+i*21.6|0,o=280+(hs(i*3)*6|0),h=48+(hs(i*7)*7|0),v=.62-i*.1;kontur(g,x,o-1,23,h+8,function(g){punkte(g,x,o,21,h,function(X,Y){var a=X-x,y=Y-o;if(y>h-6&&hs(a*3+i)>.55+(h-y)*.07)return null;var k=noise(a*.13+i*9,y*.09)+(y/h)*.35-.1;if(k>1.05-v)return[27,24,26,1];if(k>1-v)return[74,42,30,1];
  var c=FT[i];return[c[0],c[1],c[2],(a%7===0?.6:a%7===1?1.25:1)*(1.12-y/h*.25)]});
  R(g,x,o+8,14,2,'#3c444a');R(g,x,o+h-14,14,2,'#3c444a');R(g,x,o+8,14,1,'#8a969c');oval(g,x+16,o+h/2+3,2,2,'#d3a63e')});oval(g,x+10,o+20,6,6,O);oval(g,x+10,o+20,5,5,CREME);klein(g,String(i+1),x+10.5,o+18,ROT)}}
function vordach2(g,H){var i;for(i=0;i<14;i++)if(hs(i*3)>.4)R(g,544+i*9+hs(i)*4,331+hs(i*5)*4,3,1,GLUT[1]);al(g,.3,function(){R(g,546,336,122,4,'#120c0a')});R(g,540,331,132,6,O);R(g,541,332,130,4,'#5d3d24');R(g,541,332,130,1,'#8a6240');
 pfosten(g,542,337,VF-3,5,3,0);R(g,539,VF-4,11,4,O);R(g,540,VF-3,9,2,'#4a3424');seil(g,541,346,7,3);                                                                        // links Holz, rechts eine Riesenzange
 linie(g,663,337,668,352,O,5);linie(g,671,337,666,352,O,5);linie(g,664,337,669,352,EISEN[0],2);linie(g,671,337,667,352,EISEN[1],2);R(g,664,352,8,53,O);R(g,665,352,3,52,EISEN[0]);R(g,665,352,1,52,EISEN[2]);R(g,669,352,2,52,EISEN[1]);oval(g,668,352,4,4,O);oval(g,668,352,3,3,'#d3a63e');R(g,660,VF-4,16,4,O);R(g,661,VF-3,14,2,'#4a3424');
 brett(g,557,329,98,9,'#d8c08a',83);klein(g,T(H,'tueren'),606.5,331,'#3a2010');
 [560,640].forEach(function(x){R(g,x,272,1,10,'#8a8f90')});brett(g,556,262,88,17,'#8f2f2a',85);klein(g,T(H,'garantie1'),600.5,264,'#fbe9c0');klein(g,T(H,'garantie2'),600.5,271,'#ffc860')}

// ══════ Ablauf ══════ nur aus der Uhr gerechnet
var PA=4.8;
function glatt(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
// → {p Füllung 0…1, b Glut 0…1, v Sekunden seit Beginn des Ausatmens (negativ davor), husten}
function atem(t){t*=G.nacht()?.66:1;var n=Math.floor(t/PA),u=t-n*PA,h=((n%5)+5)%5===4,v=u-2.8,p;if(u<2.6)p=glatt(u/2.6);else if(v<0)p=1;else if(h)p=v<.14?1-.45*v/.14:v<.3?.55+.12*(v-.14)/.16:v<.42?.67-.55*(v-.3)/.12:v<.6?.12+.1*Math.sin((v-.42)/.18*Math.PI):0;else p=1-glatt(v/1.5);
 var b=v<0?Math.max(0,.45-u*.4):v<.25?v/.25:v<1.3?1:Math.max(.45,1-(v-1.3)*.9);return{p:p,b:h?Math.min(1,b*1.15):b,v:v,husten:h}}
function hub(i,a){var q=a.v-.12-i*.1;if(q<0||q>.34)return 0;return Math.sin(q/.34*Math.PI)*(a.husten?4:2)}
function visier(a){var q=a.v-.8;return q<0||q>1.25?0:q<.08||q>1.12?1:2}
function neigung(t,a){return Math.sin(t*.83)*2+Math.sin(t*1.9+1)*.7+(a.husten&&a.v>.1?Math.sin((a.v-.1)*13)*5*Math.exp(-(a.v-.1)*1.6):0)}
function brand(t){var u=(t+5)%12.7;return u<4.4?5:u<4.8?0:u<5.6?1:u<6.4?2:u<7.4?3+(Math.floor(u*8)&1?0:0):u<8.6?4-(Math.floor(u*9)&1):5}
var KE={};function teilVon(id){if(KE[id]&&KE[id].id)return KE[id];var L=G.teile();for(var i=0;i<L.length;i++)if(L[i].id==='gb6-'+id)return KE[id]=L[i];return null}
function takt(id,f){var p=teilVon(id);if(p&&p.fps!==f)p.fps=f}
function fern(){return L4.kamera().z<G.NAH}

function leben(H){var jobs=[],B=BASIS;
 function streifen(q,n,male,klar){var c=H.blatt(q[2]*n,q[3]);for(var k=0;k<n;k++)(function(k){[].concat(male).forEach(function(mal,i){H.bau(function*(){var g=c.getContext('2d'),r;g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);if(!klar&&!i)g.drawImage(B,M.x,M.y);r=mal(g,k,H);if(r&&r.next)yield* r;g.restore()})})})(k);return c}
 function teil(id,q,n,fps,rang,male,folge,o){o=o||{};var c=streifen(q,n,male,o.klar);jobs.push(function(){H.teil({id:id,gross:!!o.gross,rang:rang,fps:fps,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3]);if(o.nach)o.nach(g,t)}})})}
 teil('balg',[BA.x,BA.y,BA.w,BA.h],BA.n,10,0,[function(g,k,H){return balg(g,k/(BA.n-1),0,H)},function(g,k,H){return balg(g,k/(BA.n-1),1,H)},function(g,k,H){return balg(g,k/(BA.n-1),2,H)},function(g,k,H){return balg(g,k/(BA.n-1),3,H)}],function(t){takt('balg',fern()?3:10);return Math.round(atem(t).p*(BA.n-1))},{gross:true,klar:true});
 // Schornstein: neun Einzelbilder, zusammengesetzt aus der Uhr
 var SW=62,SH=42,at=H.blatt(SW*9,SH*2);STAPEL.forEach(function(s,i){H.bau(function*(){var g=at.getContext('2d'),j;if(s[0]==='a')amboss(g,i*SW+31,SH-2,s[1],s[2]);else if(s[0]==='h')for(j=0;j<2;j++){yield;kontur(g,i*SW+6,j*SH+10,50,SH-12,function(q){HELM[s[1]](q,i*SW+31,j*SH+SH-2,j)})}else for(j=0;j<3;j++){yield;kopfHelm(g,(i+j)*SW+31,SH-2,j)}})});
 jobs.push(function(){H.teil({id:'schlot',gross:true,rang:0,fps:9,rect:{x:788,y:24,w:96,h:182},male:function(g,t){var weit=fern()&&g.getTransform().a<1.9,a=atem(t),na=H.nacht();takt('schlot',fern()?.4:a.v>0&&a.v<2.2?9:5);var s=weit?1:neigung(t,a),y=SCHLOT.y;for(var i=0;i<7;i++){var h=weit?0:hub(i,a),x=SCHLOT.x+VERSATZ[i]+s*Math.pow(i/6,1.5),an=(h>.5||na)&&STAPEL[i][0]==='h'?1:0,c=i===6?6+(weit?0:visier(a)):i;g.drawImage(at,c*SW,an*SH,SW,SH,Math.round(x)-31,Math.round(y-h)-SH+2,SW,SH);y-=HOCH[i]-1}}})});
 // Rauch und Funken aus dem Visier
 var ra=H.blatt(24*5,24);H.bau(function(){var g=ra.getContext('2d');for(var k=0;k<5;k++){var r=3+k*2;oval(g,k*24+12,12,r,r*.85,'#4c474a');oval(g,k*24+11,11,r-1,r*.7,'#777073');if(k<3)oval(g,k*24+10,10,r*.5,r*.35,k?'#a39a98':'#d98a4a')}});
 jobs.push(function(){H.teil({id:'rauch',rang:1,fps:10,rect:{x:806,y:-22,w:96,h:72},male:function(g,t){var a=atem(t),x0=SCHLOT.x+VERSATZ[6]+Math.round(neigung(t,a)),o=g.globalAlpha,i,u;
   for(i=0;i<3;i++){u=(t*.22+i/3)%1;g.globalAlpha=o*.55*(1-u);g.drawImage(ra,Math.min(4,1+u*4|0)*24,0,24,24,x0-12+u*u*32,16-u*36,24,24)}
   if(a.v>.8)for(i=0;i<(a.husten?6:4);i++){u=(a.v-.8-i*.1)/1.9;if(u<0||u>=1)continue;g.globalAlpha=o*.92*(1-u);g.drawImage(ra,Math.min(4,u*6|0)*24,0,24,24,Math.min(878,x0-12+(i%2?7:-6)*u+u*u*34),24-Math.sqrt(u)*42,24,24)}
   g.globalAlpha=o;if(a.v>.8&&a.v<2)for(i=0;i<(a.husten?16:7);i++){u=(a.v-.8)*(.8+hs(i)*.7);if(u>1)continue;g.fillStyle=u<.4?GLUT[3]:u<.7?GLUT[2]:GLUT[1];g.fillRect(Math.round(Math.max(807,Math.min(899,x0+(hs(i*3)-.45)*80*u))),Math.round(Math.max(-21,34-u*62*(.4+hs(i*7)*.6)+u*u*34)),i%4?1:2,1)}}})});
 // Esse: Stufe aus Atem und Lehrling, zwei Flackerbilder je Stufe
 teil('esse',[798,314,68,50],12,10,0,function(g,k){feuer(g,k>>1,k&1)},function(t){var S=root.L4&&L4.schmiede,z=0;try{z=S&&S.glut?S.glut():0}catch(e){}return Math.max(0,Math.min(5,Math.round(1+atem(t).b*3+z)))*2+(Math.floor(t*9)&1)});
 teil('amboss',[TX-34,270,68,30],8,9,1,function(g,k){haengeAmboss(g,k<7?k:3,k<7?0:3)},function(t){var a=atem(t),u=t%14.3;if(u<.35)return 7;return Math.max(0,Math.min(6,Math.round(3+Math.sin(t*1.7)*1.4+(a.husten&&a.v>.2?2.4*Math.sin(a.v*9):0))))});
 teil('klappe',[768,203,46,49],7,8,2,function(g,k,H){if(k<6)klappe(g,k,H);else{klappe(g,5,H);for(var i=0;i<4;i++)al(g,.7,function(){oval(g,774+i*8,224-hs(i)*8,4,3,'#777073')})}},function(t){var u=(t+5)%12.7;takt('klappe',u>4.2&&u<9.3?8:3);return u>=8.6&&u<9?6:brand(t)});
 teil('eimer',[938,297,48,73],7,8,3,eimer,function(t){var u=t%6.1;takt('eimer',u<3?8:3);return u<.6?1+(u*4|0):u<2.3?3:u<2.9?4+((u-2.3)*4|0):0});
 teil('kaefig',[854,269,60,49],5,6,4,kaefig,function(t){return Math.max(0,Math.min(4,Math.round(2+Math.sin(t*1.3+2)*1.7)))});
 var hof=H.blatt(120,50);H.bau(function(){var g=hof.getContext('2d');g.translate(-640,-216);for(var i=0;i<6;i++)al(g,.09,function(){oval(g,700,236,58-i*6,19-i*2,'#ff7a22')});gross(g,T(H,'name'),700,226,4,'#fff0a8')});
 teil('schild',[640,216,120,50],4,8,3,schildForge,function(t){var a=atem(t);if(!a.husten||a.v<.2||a.v>1.8){takt('schild',H.nacht()?6:3);return 0}takt('schild',10);return[1,2,3,1,2,1,0,1][Math.min(7,(a.v-.2)*6|0)]},{nach:function(g,t){if(!H.nacht())return;var o=g.globalAlpha;g.globalAlpha=o*(.3+.65*atem(t).b);g.drawImage(hof,640,216);g.globalAlpha=o}});
 teil('klopfer',[746,338,15,12],2,8,6,klopfer,function(t){var u=(t+2)%9.1;takt('klopfer',u<1.8||u>8.6?8:2);return u<1.4&&(u*5|0)%2?1:0});
 teil('balken',[868,262,42,8],6,4,5,function(g,k){balkenGlut(g,k)},function(t){return Math.floor(t*2.6)%6});
 // weiße Fahne auf dem Anbau: hat sich dem Feuer schon ergeben, das Feuer hat nicht angenommen
 teil('fahne',[930,182,44,40],6,7,5,function(g,k){kontur(g,932,184,40,36,function(g){R(g,934,185,2,35,'#8a6240');for(var x=0;x<30;x++){var y=187+Math.sin(x*.32-k*1.047)*2.2*(x/30+.3),h=17-(x>20?hs(x*3)*7:0);for(var j=0;j<h;j++){if(Math.pow(x-15,2)+Math.pow(j-9,2)<14||x>26&&hs(x+j*3)>.5)continue;var q=Math.pow(x-15,2)+Math.pow(j-9,2)<26||x>23;R(g,936+x,y+j,1,1,q?'#3a2018':j<2?'#fffaf0':(x+k*3)%12<3?'#c9c2b2':'#ebe4d2')}}})},function(t){return Math.floor(t*7)%6},{klar:true});
 // Bierfass: der Hahn tropft, unten brennt die Pfütze
 jobs.push(function(){H.teil({id:'fass',rang:4,fps:6,rect:{x:882,y:350,w:18,h:20},male:function(g,t){var u=t%1.9;g.fillStyle='#24170c';g.fillRect(889,352,5,4);g.fillStyle='#d3a63e';g.fillRect(890,352,3,3);if(u<.5){g.fillStyle='#f0b040';g.fillRect(891,355+u*22|0,1,2)}var k=Math.floor(t*6)&1;g.fillStyle='#3a5ab0';g.fillRect(886,367-k,3,2+k);g.fillRect(893,366+k,3,3-k);g.fillStyle='#8ac0f0';g.fillRect(887,368,8,1)}});
  // Glutflocken vom Dach
  H.teil({id:'flocken',rang:6,fps:8,rect:{x:750,y:140,w:36,h:56},male:function(g,t){for(var i=0;i<9;i++){var u=(t*(.25+hs(i)*.2)+hs(i*3))%1;g.fillStyle=u<.4?GLUT[3]:u<.75?GLUT[2]:GLUT[0];g.fillRect(Math.round(756+hs(i*7)*24+Math.sin(u*7+i)*3),Math.round(192-u*50),1,1)}g.fillStyle=GLUT[1];for(i=0;i<7;i++)if(Math.sin(t*2+i*2.1)>-.3)g.fillRect(757+(i%3)*12+(i&1)*2,176+hs(i)*16|0,2,1)}})});
 // Nacht: glühende Schrift, Feuerschein durch die fehlende Wand, Licht hinter dem Schlüsselloch
 var nl=H.blatt(260,150);H.bau(function(){var g=nl.getContext('2d');g.translate(-690,-268);for(var i=0;i<9;i++)al(g,.05,function(){g.save();g.beginPath();g.rect(690,270,214,100);g.clip();oval(g,EX,350,120-i*12,80-i*8,'#ff8a2a');g.restore()});for(i=0;i<22;i++)al(g,.2*(1-i/22),function(){R(g,792-i*2.4,370+i*1.5,82+i*4.8,2,'#ff9a3a')})});
 jobs.push(function(){H.teil({id:'licht',rang:1,fps:6,rect:{x:690,y:268,w:260,h:138},male:function(g,t){if(!H.nacht()){takt('licht',.5);return}takt('licht',6);var o=g.globalAlpha;g.globalAlpha=o*(.55+.45*atem(t).b);g.drawImage(nl,0,0,260,138,690,268,260,138);g.globalAlpha=o;g.fillStyle='#ffe08a';g.fillRect(766,345,2,3)}})});
 H.bau(function(){jobs.forEach(function(f){f()});if(BASIS){BASIS.width=0;BASIS=B=null}})}

var da=G.melde({id:'forge',masse:M,raum:RAUM,vorn:VORN,leben:leben,
 bilder:function(){return[{id:'vordach',x:536,y:260,w:142,h:149,fy:VF,fuss:{x:538,y:399,w:136,h:8},male:[0,1,2,3,4,5].map(vtuer).concat(vordach2)}]},
 schilder:['name','gebaut1','gebaut2','gebaut3','atem1','atem2','atem3','leder','notausgang1','notausgang2','amboss1','amboss2','amboss3','amboss4','tuer','garantie1','garantie2','tueren','alt1','alt2','alt3','alt4','alt5','bausatz1','bausatz2','versicherung1','versicherung2','versicherung3','melder1','melder2','eimer1','eimer2','fass1','fass2','klappe','mutter']});
// Antippfläche reicht jetzt bis zu Balg und Schornstein, der Hof davor bleibt wie er war; Grundfläche, Tür, Anker und Wege sind die alten
(function(){var o=da&&L4.ortVon('forge');if(!o)return;var y1=o.box.y+o.box.h;o.poly=[542,y1,542,226,548,104,572,104,640,130,802,130,802,36,868,36,872,130,908,216,982,218,982,y1];o.box={x:542,y:36,w:440,h:y1-36}})();
root.L4FORGEHAUS={atem:atem,visier:visier,brand:brand,hub:hub};
})(typeof self!=='undefined'?self:this);
