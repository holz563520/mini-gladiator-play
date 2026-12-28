// WAS DIE DATEI TUT: Das neue Haus Beastrium auf dem Spielfeld (GEBAEUDE_FAHRPLAN.md, Schritt GB4): ein Streichelzoo, der keiner mehr ist. Meldet sich bei L4GEB an, nichts anderes fasst es an.
// · Form: riesiger Teddykopf aus Bohlen, durch dessen Maul man geht (Tür bleibt bei 1148, 600), ein Ohr abgebissen; dahinter das rosa-weiße Schindeldach mit Beulen von innen, links der Käfig.
// · raum: Gewölbe, Treppe hinab, Fackeln, Gitter, Stroh und Kreide wie im Untergeschoss (unten/beastrium.js, Farben L4UBAU.P). vorn: Dach, Kopf, Wand, Schilder auf eigenem Blatt mit gestanzten Löchern.
//   Der letzte Schritt legt vorn über raum; danach werden aus beiden Blättern die Ausschnitte für die bewegten Teile genommen, die großen Blätter sind wieder frei.
// · Echos zu unten: „Do Not Feed Your Fingers“, Treppe mit Fackeln, Käfig mit Kreidetafel und geflicktem Draht. Pointe: oben „Waiting list: short“, unten „Waiting list: long“ (Gruft der Tiere).
// · Bewegt: Dachbeule (groß, auch in der Übersicht), Kiefer mit Sabber, Fackeln, Käfig (Fleischhaken, Kette, Augen), Klappauge, Loch, Nase (leuchtet nachts, dampft), Ballon, Schindel in den Eimer, Staub, Fliegen.
// · Tiere (Regel 24): Augen und „Beasts: n“ nur mit echten eigenen Tieren (Zwinger AT3SPIEL.glad.zw, Wildfang glaDaten wf ohne Rinder im Stall), sonst „Closed. They got out. The keeper didn't.“ Gemalt wird kein Tier.
// · Leistung: alles aus vorgezeichneten Bildern, Takt der Teile sinkt in den Pausen (takt). Kein Spielstand, kein Spielzufall. Notausschalter ?gb4=0. Werkzeug tools/gb-haus.cjs gb4, Test tests/at3-gb4.cjs.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4;if(!G||!L4||!G.werk)return;
var w=G.werk,R=w.R,al=w.al,oval=w.oval,linie=w.linie,klein=w.klein,brett=w.brett,shade=w.shade,hs=w.hs,noise=w.noise,ih=w.ih,O=w.O;
var MASSE={x:962,y:374,w:284,h:228,fy:600,fuss:{x:964,y:493,w:280,h:107}},X=MASSE.x,Y=MASSE.y,W=MASSE.w,H0=MASSE.h,FY=600,CX=1148;
var MAUL={x:1092,y:490,w:112,h:110},KAE={x:990,y:528,w:70,h:52};                    // Ausschnitte: Maul und Käfigfenster
var FELL='#c0733a',CREME='#ecd3a0',LIPPE='#7c2430',GAUMEN='#b84a5c',ZAHN='#f3e8c8',MINZE='#7fb09a',ROSA='#c96a80',WEISS='#ead9b4',NACKT='#86705c',KREIDE='#d8d2c4';
var STEIN=['#5e5247','#675a4d','#54493f','#716253','#4c4239'],FUGE='#2c2520';
var RS=null,FS=null,H=null;                                                          // Blätter Raum und Vorderseite, nur während des Vorzeichnens
function T(k,o){return H?H.t(k,o):''}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
// Flächen Punkt für Punkt: f(x, y) → [r, g, b, Helligkeit] oder null
function punkte(g,x,y,b,h,f){var c=w.leinwand(b,h),q=c.getContext('2d'),I=q.createImageData(b,h),d=I.data;for(var j=0;j<h;j++)for(var i=0;i<b;i++){var p=f(x+i,y+j);if(!p)continue;var o=(j*b+i)*4;d[o]=p[0]*p[3];d[o+1]=p[1]*p[3];d[o+2]=p[2]*p[3];d[o+3]=255}q.putImageData(I,0,0);g.drawImage(c,x,y);c.width=0}
// GB14: dasselbe mit einer Pause je Zeile
function* punkteG(g,x,y,b,h,f){var c=w.leinwand(b,h),q=c.getContext('2d'),I=q.createImageData(b,h),d=I.data;for(var j=0;j<h;j++){yield;for(var i=0;i<b;i++){var p=f(x+i,y+j);if(!p)continue;var o=(j*b+i)*4;d[o]=p[0]*p[3];d[o+1]=p[1]*p[3];d[o+2]=p[2]*p[3];d[o+3]=255}}q.putImageData(I,0,0);g.drawImage(c,x,y);c.width=0}
function gross(g,s,cx,y,c){g.save();g.translate(Math.round(cx-w.kleinB(s)),Math.round(y));g.scale(2,2);klein(g,s,0,0,c,'left');g.restore()}

// ══════ Maulform ══════ obere Kante als Bogen, breites Grinsen
function maulOben(x){var d=Math.abs(x+.5-CX)/51;return d>=1?null:Math.round(534-40*Math.pow(1-Math.pow(d,2.7),1/2.7))}
function maulForm(g,rand,f){for(var x=CX-51-rand;x<CX+51+rand;x++){var u=(x+.5-CX)*51/(51+rand),d=Math.abs(u)/51;if(d>=1)continue;var o=Math.round(534-(40+rand)*Math.pow(1-Math.pow(d,2.7),1/2.7));f(x,o)}}

// ══════ Raum ══════
function mauer(g,x0,y0,b,h,s){R(g,x0,y0,b,h,FUGE);for(var y=y0,k=0;y<y0+h;k++){var rh=7+(hs(k+s)*3|0);for(var x=x0-(hs(k*3+s)*12|0);x<x0+b;){var bw=11+(hs(x*1.3+k*7+s)*9|0),a=Math.max(x,x0),e=Math.min(x+bw-1,x0+b),hh=Math.min(rh-1,y0+h-y);if(e>a&&hh>0){var c=STEIN[(hs(x+k*5+s)*5)|0];R(g,a,y,e-a,hh,c);R(g,a,y,e-a,1,shade(c,1.22));if(hs(x*2+k)>.8)R(g,a+2,y+3,3,1,shade(c,.7))}x+=bw}y+=rh}}
function stroh(g,x,y,b,h,n,s){for(var i=0;i<n;i++)R(g,x+hs(i+s)*(b-5),y+hs(i*3+s)*(h-1),3+hs(i*7+s)*3,1,['#a8904e','#8a7848','#c4aa60','#6a5c38'][i&3])}
var RAUM=[
 function(g,h){H=h;mauer(g,MAUL.x,MAUL.y,56,110,3)},function(g){mauer(g,MAUL.x+56,MAUL.y,56,110,9)},
 function(g){var i,x;                                                                 // Treppe hinab zwischen den Fackeln, Nischenbogen wie unten
  for(i=0;i<=12;i++){var a=Math.PI*i/12;x=CX-Math.cos(a)*30;var y=558-Math.sin(a)*27;R(g,x-4,y-4,9,9,FUGE);R(g,x-3,y-3,7,7,shade('#7a6a59',.85+.3*hs(i)));R(g,x-3,y-3,7,1,'#9a8973')}
  for(i=0;i<5;i++)[1114,1176].forEach(function(px,k){R(g,px,560+i*9,7,9,FUGE);R(g,px+1,561+i*9,5,7,shade('#7a6a59',.8+.35*hs(i*3+k)))});
  for(x=-26;x<26;x++){var o=Math.round(26-Math.sqrt(26*26-(x+.5)*(x+.5)));R(g,CX+x,533+o,1,67-o,'#070505')}
  var yy=600;for(i=0;i<8;i++){var b=26-i*1.7,hh=Math.max(3,8-i*.75),l=1-i/8.6;yy-=hh;var c='rgb('+[134*l+20|0,112*l+14|0,88*l+10|0].join(',')+')';R(g,CX-b,yy,b*2,hh,c);al(g,.35,function(){R(g,CX-b,yy,b*2,1,'#ffe8c0')});al(g,.5,function(){R(g,CX-b,yy+hh-2,b*2,2,'#0a0605')});if(i<5)R(g,CX-b+hs(i*4)*(b*2-8),yy+1,5+hs(i)*4,1,i&1?'#6d1a16':'#3c2c20')}
  stroh(g,CX-24,588,46,12,10,4);R(g,CX-2,583,9,1,'#6d1a16');R(g,CX+3,576,7,1,'#6d1a16')},
 function(g){var i;                                                                   // links kleiner Käfig wie unten, rechts die Belegschaft
  R(g,1093,560,20,40,'#0c0806');for(i=0;i<4;i++)R(g,1094+i*5,561,4,38,['#4a3420','#553c25'][i&1]);R(g,1097,580,12,16,'#0b0806');stroh(g,1093,592,21,7,16,11);
  for(i=0;i<5;i++){R(g,1094+i*5,558,2,41,'#2e2e32');R(g,1094+i*5,558,1,41,'#6a6b74')}R(g,1093,557,21,2,'#55565c');R(g,1093,578,21,2,'#3a3a3e');R(g,1093,597,21,3,'#5e4426');R(g,1108,576,5,6,'#7a6334');
  R(g,1097,562,16,10,'#5e4426');R(g,1098,563,14,8,'#343633');klein(g,T('kaefige'),1105,565,KREIDE);
  R(g,1178,545,21,7,'#3a2616');klein(g,T('belegschaft'),1188.5,546,'#f0dcae');
  [[1183,554],[1183,567],[1183,580]].forEach(function(p,k){R(g,p[0],p[1],16,12,O);R(g,p[0]+1,p[1]+1,14,10,'#b08a3c');R(g,p[0]+2,p[1]+2,12,8,k===0?'#e9dcb6':'#3b4640');
   if(k){R(g,p[0]+5,p[1]+4,6,1,'#7d8a80');R(g,p[0]+4,p[1]+7,8,3,'#7d8a80')}if(k===2)for(i=0;i<3;i++)linie(g,p[0]+4+i*3,p[1]+1,p[0]+2+i*3,p[1]+11,'#efe6cc',1);if(k===1){linie(g,p[0]+2,p[1]+2,p[0]+13,p[1]+9,'#a8281e',1);linie(g,p[0]+13,p[1]+2,p[0]+2,p[1]+9,'#a8281e',1)}});R(g,1183,555,16,10,'#e9dcb6');klein(g,T('frei'),1190.5,557,'#9a2a1c')},
 function(g){                                                                         // das Schild, das unten genauso hängt; Fackelhalter mit Ruß
  brett(g,1119,512,58,16,'#7a5a34',21);klein(g,T('finger1'),CX,514,'#24160c');klein(g,T('finger2'),CX,521,'#24160c');
  [1106,1190].forEach(function(x){al(g,.4,function(){oval(g,x,523,5,11,'#0c0806')});R(g,x-1,536,3,9,'#3a3a3e');R(g,x-4,536,9,3,'#55565c')});al(g,.3,function(){R(g,MAUL.x,MAUL.y,MAUL.w,19,'#0a0605')})},
 function(g){var i,x=KAE.x,y=KAE.y,b=KAE.w,h=KAE.h;                                   // Käfig: Bretter mit Kratzern, Höhle, Schiefertafel, Stroh
  for(i=0;i<b;i+=9){R(g,x+i,y,9,h,'#2a1c10');R(g,x+i+1,y,7,h,hs(i)<.5?'#4a3420':'#5a4028');R(g,x+i+1,y,1,h,'#6e5034')}
  R(g,x,y,b,5,'#1c120a');for(i=0;i<9;i++){var kx=x+4+hs(i*5)*(b-14),ky=y+8+hs(i*9)*22;for(var q=0;q<4;q++)R(g,kx+q*2,ky+q,1,6,'#a58c62')}
  R(g,x+38,y+18,28,34,O);for(i=0;i<8;i++){var r=Math.round(Math.sqrt(64-i*i)/8*13);R(g,x+52-r,y+18-i,r*2,1,'#0b0806')}R(g,x+39,y+18,26,34,'#0b0806');
  R(g,x+4,y+9,15,12,'#6b4a2c');R(g,x+5,y+10,13,10,'#343633');klein(g,T('tafel'),x+11,y+12,KREIDE);
  R(g,x,y+h-9,b,9,'#3a2a18');stroh(g,x,y+h-9,b,8,64,31);R(g,x+20,y+h-5,10,2,'#6d1a16');R(g,x+30,y+h-6,8,1,'#e4d8b8');R(g,x+29,y+h-7,2,3,'#e4d8b8');R(g,x+37,y+h-7,2,3,'#e4d8b8')},
 function(g){if(!RS){RS=w.leinwand(W,H0);RS.getContext('2d').drawImage(g.canvas,0,0)}haken(g,0,false,0);kette(g,0,0)}
];
// Fleischhaken (a = Ausschlag, fleisch, hub) und Kette (zug 0 bis 1, zit = Zittern), beide hinter dem Gitter
function haken(g,a,leer,hub){var x0=KAE.x+42,y0=KAE.y,l=17-hub,i,x=0;for(i=0;i<l;i++){x=x0+a*i/17*7;R(g,x,y0+i,1,1,i&1?'#8a8f90':'#4a4c50')}var y=y0+l;R(g,x-1,y,3,1,'#c9cfcc');R(g,x+1,y,1,5,'#aeb4b4');R(g,x-3,y+4,4,1,'#aeb4b4');R(g,x-3,y+2,1,2,'#aeb4b4');if(leer)return;
 oval(g,x-1,y+10,6,7,O);oval(g,x-1,y+10,5,6,'#a8382e');oval(g,x-2,y+8,3,3,'#cf6450');R(g,x-4,y+11,7,1,'#ecd0b0');R(g,x-2,y+16,3,5,O);R(g,x-1,y+16,1,5,'#efe6cc');R(g,x-2,y+20,3,1,'#efe6cc')}
function kette(g,zug,zit){var x0=KAE.x+2,y0=KAE.y+30,x1=KAE.x+44,y1=KAE.y+28,i;R(g,x0-1,y0-3,4,7,'#1d1a17');for(i=0;i<=21;i++){var t=i/21,y=y0+(y1-y0)*t+Math.sin(t*Math.PI)*(1-zug)*13+(zit&&i%2?zit:0);R(g,x0+(x1-x0)*t,y,2,1,i&1?'#9aa0a2':'#54575c');if(i&1)R(g,x0+(x1-x0)*t,y+1,1,1,'#2c2e32')}}

// ══════ Dach ══════ rosa und weiße Streifen, abgewetzt; Beulen heben die Schindeln an
var DACHX=1106,OB=398,UN=506;
var BEULEN=[{x:986,y:470,a:7,rx:13,ry:12},{x:1148,y:392,a:4,rx:26,ry:10},{x:1235,y:470,a:8,rx:11,ry:16}];      // schon da
function hoehe(x,y,b){var d=0,i,B=b?BEULEN.concat([b]):BEULEN;for(i=0;i<B.length;i++){var u=(x-B[i].x)/B[i].rx,v=(y-B[i].y)/B[i].ry,q=u*u+v*v;if(q<5)d+=B[i].a*Math.exp(-q)}return d}
function dachReihe(g,r,b,xa,xe){var y=OB+r*6,t=(y-OB)/(UN-OB),x0=990-26*t+(hs(r*7)*5|0),x1=1222+20*t-(hs(r*9)*5|0);for(var x=x0-(r&1)*4;x<x1;x+=8){if(xa!=null&&(x+9<xa||x>xe))continue;var s=r*91+Math.round((x-x0)/8)*7;
  var hb=hoehe(x+4,y,b),hu=hoehe(x+4,y+7,b),yo=Math.round(y-hb),yu=Math.round(y+8-hu),st=Math.floor((x+4-CX+(x+4-CX)*(1-t)*.12+700)/22)&1,k=hs(s),c=st?ROSA:WEISS;if(k>.82)c=NACKT;else if(k>.7)c=shade(c,.8);
  var l=1+(hoehe(x+8,y+3,b)-hoehe(x,y+3,b))*.05-(x-990)/1100+(hu-hb)*.055,a=Math.max(x,x0),e=Math.min(x+8,x1);if(e<=a)continue;c=shade(c,l*(.9+.2*hs(s+3)));
  if(hs(s*1.7)<.022){R(g,a,yo,e-a,yu-yo,'#20130e');continue}
  R(g,a-1,yo,e-a+1,yu-yo+1,'#4a2028');R(g,a,yo,e-a-1,yu-yo-1,c);R(g,a,yo,e-a-1,1,shade(c,1.28));R(g,a,yu-2,e-a-1,1,shade(c,.72));if(k<.3)R(g,a+2,yo+3,3,1,shade(c,.75));if(hb>5&&hs(s+8)>.6)R(g,a,yu-1,e-a,2,'#170c0a')}}
function reihen(a,e){return function*(){var g=blatt();for(var r=a;r<e;r++){dachReihe(g,r);yield}frei(g)}}
function blatt(){if(!FS)FS=w.leinwand(W,H0);var g=FS.getContext('2d');g.save();g.translate(-X,-Y);return g}
function frei(g){g.restore()}
function auf(f){return function*(q,h){H=h;var g=blatt(),r;try{r=f(g);if(r&&r.next)yield* r}finally{frei(g)}}}

// ══════ Kopf ══════
function halb(y){var v=(y-398)/84;return v<0?0:v<1?84*Math.pow(1-Math.pow(1-v,2.3),1/2.3):84-(y-482)*.03}
var CF=rgb(FELL),CC=rgb(CREME),CN=rgb('#8c6a4a'),CW=rgb('#d98a6a');
function kopf(a,e){return auf(function*(g){for(var y=a;y<e;y++){var b=halb(y);R(g,CX-b-1,y,2*b+2,1,O)}
 yield* punkteG(g,CX-86,a,172,e-a,function(x,y){var b=halb(y),dx=x+.5-CX;if(Math.abs(dx)>b-1)return null;var u=dx/b,pl=(u+1)*8.5,p=Math.floor(pl),r=pl-p,n=noise(x*.07+p*9,y*.022+p),n2=ih(x,y);
  var mx=dx/66,my=(y-532)/66,m=mx*mx+my*my<1&&y>470,bk=Math.pow((Math.abs(dx)-62)/13,2)+Math.pow((y-492)/9,2)<1,c=m?CC:bk?CW:CF;if(n>.7+(n2-.5)*.12)c=CN;
  var l=(1.18-.34*(u+1)/2)*(.62+.42*Math.sqrt(Math.max(0,1-u*u*.93)))*(.93+.14*hs(p*3.1));if(r<.09)l*=.55;else if(r<.2)l*=1.12;if(noise(x*.5+p*5,y*.045+3)>.68)l*=.88;if(y<404)l*=1.18;
  if(m&&mx*mx+my*my>.95)l*=.72;return[c[0],c[1],c[2],l+(n2-.5)*.05]})})}
function ohr(g,x,y,s){oval(g,x,y,21,21,O);oval(g,x,y,20,20,FELL);oval(g,x-2,y-3,17,16,shade(FELL,1.16));oval(g,x+s,y+2,12,12,shade('#d98a92',.72));oval(g,x+s,y+3,11,11,'#d98a92');for(var i=0;i<26;i++)R(g,x-16+hs(i*3+x)*30,y-16+hs(i*7+x)*26,1+hs(i)*4,1,shade(FELL,.8))}
var VORN=[auf(function(g){for(var y=OB;y<UN+3;y++){var t=(y-OB)/(UN-OB);R(g,990-26*t,y,231+45*t,1,'#3a1a20')}}),
 reihen(0,2),reihen(2,4),reihen(4,6),reihen(6,8),reihen(8,10),reihen(10,12),reihen(12,14),reihen(14,16),reihen(16,18),
 auf(function(g){var x,i;for(x=990;x<1222;x+=9){if(hs(x*3)<.09)continue;var y=395-Math.round(hoehe(x+4,398))-(hs(x)>.7?1:0);R(g,x-1,y,10,7,O);R(g,x,y+1,8,5,shade(ROSA,.95));R(g,x,y+1,8,1,shade(ROSA,1.45))}      // First
  for(x=963;x<1230;x+=8){var l=3+(hs(x*1.9)*5|0);if(hs(x*2.3)<.1)continue;var c=(x>>4)&1?ROSA:WEISS;R(g,x-1,UN-1,9,l+2,'#3a1a20');R(g,x,UN-1,7,l,shade(c,.78))}
  al(g,.35,function(){for(i=0;i<16;i++)R(g,970+hs(i)*90,410+hs(i*3)*86,3+hs(i*5)*5,2,'#6f8a4a')})}),
 auf(function*(g){var i;ohr(g,1088,404,2);yield;ohr(g,1208,404,-2);yield;                          // rechtes Ohr: abgebissen, das Dach schaut durch
  g.save();g.globalCompositeOperation='destination-out';[[1225,390,9],[1216,381,7],[1230,402,6]].forEach(function(p){oval(g,p[0],p[1],p[2],p[2],'#000')});g.restore();
  var f=g;[[1225,390,9],[1216,381,7]].forEach(function(p){for(i=0;i<9;i++){var a=Math.PI*(.45+i*.085);var x=p[0]+Math.cos(a)*(p[2]+1),y=p[1]+Math.sin(a)*(p[2]+1);R(f,x,y,2,2,'#e2b070')}});
  [[1078,390],[1082,388]].forEach(function(p){linie(g,p[0],p[1],p[0]+5,p[1]+14,'#6a3a1c',1)})}),
 kopf(398,402),kopf(402,406),kopf(406,410),kopf(410,415),kopf(415,421),kopf(421,428),kopf(428,441),kopf(441,454),kopf(454,467),kopf(467,480),kopf(480,493),kopf(493,506),kopf(506,519),kopf(519,533),kopf(533,547),kopf(547,561),kopf(561,575),kopf(575,588),kopf(588,601),
 // linke Wand: minzgrüne Bretter, von innen zerkratzt
 auf(function(g){var i,x;R(g,969,509,97,92,O);for(i=0,x=970;x<1065;i++){var b=Math.min(1065-x,8+(hs(i*5)*4|0)),c=hs(i*3)>.78?NACKT:shade(MINZE,.86+.24*hs(i));R(g,x,509,b,82,c);R(g,x,509,1,82,shade(c,1.25));R(g,x+b-1,509,1,82,shade(c,.6));for(var k=0;k<5;k++)R(g,x+1,512+hs(i*7+k)*74,b-3,1,shade(c,k&1?1.12:.8));x+=b}
  al(g,.42,function(){R(g,970,509,95,4,'#1c100c');R(g,1059,509,6,82,'#1c100c')});
  R(g,969,590,97,11,O);for(i=0;i<9;i++){var c2=shade('#8d8776',.8+.35*hs(i*3));R(g,970+i*11,591,10,8,c2);R(g,970+i*11,591,10,1,shade(c2,1.3))}
  [[975,540],[979,545],[983,541]].forEach(function(p){linie(g,p[0],p[1],p[0]+3,p[1]+20,'#3c5a4c',1)})}),
 // Gesicht: ein Auge lacht noch (Klappe), das andere ist ein vernageltes Loch; Nase ist eine rote Laterne
 auf(function*(g){var i;klappe(g,0);yield;oval(g,1186,447,14,12,O);oval(g,1186,447,12,10,'#0b0605');loch(g);
  [[1098,430,1122,425],[1172,424,1198,432]].forEach(function(p){linie(g,p[0],p[1],p[2],p[3],O,5);linie(g,p[0]+1,p[1]+1,p[2]-1,p[3]+1,'#6e3c1c',3)});
  oval(g,CX,474,21,12,O);oval(g,CX,474,19,10,'#7a1f24');oval(g,CX,473,17,8,'#a42c2e');oval(g,CX-6,469,6,3,'#e2776a');R(g,CX-9,468,4,1,'#ffd9c8');R(g,CX-1,463,2,21,'#5a2a1a');R(g,CX-19,473,38,1,'#5a2a1a');R(g,CX-3,460,6,4,'#8a8f90');R(g,CX-1,485,2,8,O);
  [[1071,506,1086,520],[1225,506,1210,520]].forEach(function(p){linie(g,p[0],p[1],p[2],p[3],'#6a3418',2)});
  for(i=0;i<8;i++)oval(g,(i&1?1100:1196)+hs(i)*8-4,482+hs(i*3)*12,1,1,'#8a5a38')}),
 // Lippe und Unterkiefer
 auf(function*(g){maulForm(g,7,function(x,o){R(g,x,o,1,601-o,O)});yield;maulForm(g,6,function(x,o){R(g,x,o,1,601-o,LIPPE);R(g,x,o,1,2,'#b84a4a')});yield;maulForm(g,2,function(x,o){R(g,x,o,1,601-o,'#4a121c')})}),
 // Schilder am Kopf: Stirn, Maßlatte „so lecker musst du sein“, Tage seit dem letzten Wärter (Zahl abgebissen), Stiefel
 auf(function*(g){stirn(g,0);yield;
  brett(g,1067,526,24,62,'#e3c277',61,{ohneNagel:1});klein(g,T('mass0'),1079,529,'#3a2414');klein(g,T('mass1'),1079,536,'#9a2a1c');R(g,1068,543,22,1,'#3a2414');
  [['mass2',547],['mass3',560],['mass4',573]].forEach(function(p){klein(g,T(p[0]),1079,p[1],'#3a2414');R(g,1068,p[1]+7,14,1,'#9a2a1c');R(g,1068,p[1]+10,7,1,'#3a2414')});
  yield;g.save();g.translate(0,-12);brett(g,1206,524,27,46,'#d8cfae',63,{ohneNagel:1});['tage1','tage2','tage3','tage4'].forEach(function(k,i){klein(g,T(k),1219.5,527+i*7,'#3a2414')});
  R(g,1210,556,19,14,O);R(g,1211,557,17,13,'#2c3731');oval(g,1221,565,7,5,'#5a3018');oval(g,1226,568,6,5,'#5a3018');[[1214,561],[1217,559],[1220,559],[1224,561]].forEach(function(p){R(g,p[0],p[1],2,2,'#a8794a')});R(g,1212,559,1,6,'#e8d9a0');g.restore();
  [[1209,0],[1221,1]].forEach(function(p){var x=p[0];R(g,x-1,582,8,17,O);R(g,x+5,592,6,7,O);R(g,x,583,6,15,'#5a3a26');R(g,x+5,593,5,5,'#5a3a26');R(g,x,583,6,2,'#8a5f3e');R(g,x,597,10,1,'#2a180e');R(g,x+2,576+p[1]*2,2,8,'#efe6cc');R(g,x+1,575+p[1]*2,2,2,'#efe6cc');R(g,x+4,575+p[1]*2,1,2,'#efe6cc')})}),
 // großes Schild an der Traufe: PETTING nur schlecht durchgestrichen; darunter die Warteliste
 auf(function(g){[[978,460],[1052,460]].forEach(function(p){R(g,p[0],p[1],3,16,O);R(g,p[0]+1,p[1],1,15,'#b8bdb8')});
  brett(g,966,473,98,37,'#2f4f62',71);R(g,968,475,94,1,'#d8a83c');R(g,968,507,94,1,'#d8a83c');gross(g,T('name'),1016,479,'#14232c');gross(g,T('name'),1015,478,'#f4dc92');
  var a=T('alt'),b=T('alt2'),A=w.kleinB(a)*2,x=1015-(A+w.kleinB(b)*2+6)/2;gross(g,a,x+A/2,493,'#f0a8b4');gross(g,b,x+A+6+w.kleinB(b),493,'#f0a8b4');linie(g,x-3,501,x+A+2,495,'#e0402f',1);
  brett(g,974,513,82,9,'#d9b572',73);klein(g,T('schlange'),1015,515,'#3a2414')}),
 // Dachflicken: „Roof is fine.“ und Bretter über einem alten Loch; Käfigrahmen, Aushang, Eimer
 auf(function(g){brett(g,972,442,34,18,'#a08a62',81);klein(g,T('dach1'),989,445,'#2a1a0e');klein(g,T('dach2'),989,452,'#9a2a1c');linie(g,1054,444,1068,456,O,5);linie(g,1054,445,1067,456,'#9a7a50',3);linie(g,1068,443,1055,457,O,5);linie(g,1067,444,1056,456,'#b18d5c',3);
  R(g,KAE.x-5,KAE.y-4,KAE.w+10,KAE.h+8,O);R(g,KAE.x-4,KAE.y-3,KAE.w+8,KAE.h+6,'#a4506a');R(g,KAE.x-4,KAE.y-3,KAE.w+8,1,'#e08aa0');R(g,KAE.x-1,KAE.y-1,KAE.w+2,KAE.h+2,O);
  w.zettel(g,997,584,[' ',T('kinder2')],5);linie(g,999,590,1017,586,'#f0705c',1);klein(g,T('kinder1'),1000,586,'#3a2818','left');
  eimer(g)}),
 // Löcher ausstanzen, dann Gitter und Unterkiefer davor
 auf(function*(g){g.clearRect(KAE.x,KAE.y,KAE.w,KAE.h);for(var x=CX-51;x<CX+51;x++){var o=maulOben(x);if(o!=null)g.clearRect(x,o,1,FY-o)}
  yield;gitter(g);yield;kiefer(g);R(g,X,600,W,2,'rgba(0,0,0,0)');al(g,.4,function(){R(g,968,600,276,2,'#1d160c')})}),
 function*(g){g.drawImage(FS,X,Y);yield;zaehne(g,0)}
];
function klappe(g,z){oval(g,1110,447,14,12,O);oval(g,1110,447,12,10,'#0b0605');if(z>=3)return;var h=[10,6,2][z];R(g,1098,437,24,1,O);for(var y=-10;y<=10;y++){if(z&&y>h-6)break;var b=Math.round(12*Math.sqrt(1-y*y/100.5));R(g,1110-b,447+y,2*b+1,1,shade(CREME,1.02-.01*y))}if(!z){for(var i=-7;i<=7;i++)R(g,1110+i,447-Math.round(4*Math.cos(i*.2))+1,1,3,O);[-8,8].forEach(function(d){linie(g,1110+d,446,1110+d*1.3,443,O,1)})}else R(g,1100,447+h-6,20,1,'#6a4a2a')}
function loch(g){linie(g,1171,441,1201,447,O,7);linie(g,1171,442,1200,448,'#9a7a50',5);linie(g,1171,442,1200,448,'#c4a070',1);linie(g,1174,458,1197,453,O,6);linie(g,1174,459,1196,454,'#86683f',4);[[1173,443],[1197,449],[1176,460],[1193,456]].forEach(function(p){R(g,p[0],p[1],2,2,'#1d1a17')})}
function stirn(g,n){var L=n?['auf1','auf2','auf3']:['zu1','zu2','zu3'];brett(g,1110,399,76,24,'#efe0b4',65);L.forEach(function(k,i){klein(g,T(k,{n:n}),CX,401+i*7,i===2?'#9a2a1c':'#2f2014')})}
function eimer(g){var x=1039,b=600,i;R(g,x-1,b-17,28,17,O);for(i=0;i<16;i++){var e=i>10?1:0;R(g,x+e,b-16+i,26-2*e,1,shade('#7d929b',1.1-i*.02))}R(g,x+1,b-15,2,13,'#b9ccd2');R(g,x,b-17,26,2,'#38262a');oval(g,x+7,b-18,4,2,'#a8382e');R(g,x+13,b-23,2,7,'#efe6cc');R(g,x+12,b-24,2,2,'#efe6cc');R(g,x+15,b-24,1,2,'#efe6cc');klein(g,T('eimer'),x+13,b-9,'#1c2428')}
function gitter(g){var x=KAE.x,y=KAE.y,b=KAE.w,h=KAE.h,i,j;for(i=4;i<b;i+=8){for(j=0;j<h;j++){var d=i===36?-Math.round(4*Math.sin(j/h*Math.PI)):i===44?Math.round(5*Math.sin(j/h*Math.PI)):0;R(g,x+i+d-1,y+j,4,1,'#17161a');R(g,x+i+d,y+j,2,1,'#4c4e56');R(g,x+i+d,y+j,1,1,'#8b8e98')}}
 R(g,x,y+24,33,3,'#17161a');R(g,x,y+24,33,1,'#6a6c74');R(g,x+52,y+24,18,3,'#17161a');R(g,x+52,y+24,18,1,'#6a6c74');for(i=0;i<9;i++)R(g,x+8+i,y+15+((i*3)%4),1,1,'#c8b48a');for(i=0;i<9;i++)R(g,x+56+i,y+38+((i*3)%4),1,1,'#c8b48a');
 R(g,x+2,y+22,8,9,O);R(g,x+3,y+23,6,7,'#b08a3c');R(g,x+5,y+26,2,3,'#2a1a08')}
// Unterkiefer: Zahnfleisch und Hauer links und rechts, die Mitte bleibt frei (Zunge = Fußmatte)
function zahn(g,x,y,b,h,auf_,c){for(var i=0;i<h;i++){var t=i/h,q=Math.max(1,Math.round(b*Math.sqrt(1-t*t)));var yy=auf_?y-i:y+i;R(g,x-q/2-1,yy,q+2,1,O)}for(i=0;i<h-1;i++){t=i/h;q=Math.max(1,Math.round(b*Math.sqrt(1-t*t)));yy=auf_?y-i:y+i;R(g,x-q/2,yy,q,1,shade(c,1-.2*(1-t)));R(g,x-q/2,yy,Math.max(1,q*.35),1,shade(c,1.08))}}
function kiefer(g){[[1097,592,24],[1175,592,24]].forEach(function(p){R(g,p[0],p[1]-1,p[2],10,O);R(g,p[0],p[1],p[2],8,GAUMEN);R(g,p[0],p[1],p[2],1,'#e07a88')});
 zahn(g,1101,593,7,16,1,ZAHN);zahn(g,1109,593,7,11,1,'#d8c894');zahn(g,1117,594,6,8,1,ZAHN);zahn(g,1195,593,7,17,1,ZAHN);zahn(g,1187,593,7,10,1,ZAHN);zahn(g,1179,594,6,8,1,'#d8a83c')}
// Oberkiefer, d Punkte heruntergeklappt; eine Sandale steckt noch
var ZX=[1101,1110,1120,1131,1143,1155,1166,1177,1187,1196],ZL=[12,15,12,15,11,12,16,12,15,12];
function zaehne(g,d){for(var x=CX-51;x<CX+51;x++){var o=maulOben(x);if(o==null)continue;R(g,x,o,1,4+d,GAUMEN);R(g,x,o+3+d,1,1,'#7a2434');R(g,x,o,1,1,'#4a121c')}
 ZX.forEach(function(x,i){if(i===5){R(g,x-4,maulOben(x)+3+d,8,2,'#7a2434');return}zahn(g,x,maulOben(x)+4+d,i%3===0?8:7,ZL[i],0,i===7?'#d8a83c':i===3?'#d9c68e':ZAHN)});
 var y=maulOben(1155)+5+d;R(g,1151,y,8,12,O);R(g,1152,y+1,6,10,'#8a5a34');R(g,1152,y+1,2,10,'#b07c4c');linie(g,1152,y+3,1157,y+6,'#3a2010',1);linie(g,1157,y+3,1152,y+6,'#3a2010',1)}

// ══════ Zunge als Fußmatte (Boden) ══════
function zunge(g){for(var y=0;y<27;y++){var b=y<16?27:Math.round(27*Math.sqrt(1-Math.pow((y-16)/11.5,2)));R(g,CX-b-1,599+y,2*b+2,1,O);R(g,CX-b,599+y,2*b,1,shade('#d0596c',1.08-y*.008));R(g,CX-b,599+y,2,1,'#ee8c98')}R(g,CX-20,626,40,1,O);
 for(var i=0;i<34;i++)R(g,CX-23+hs(i)*46,601+hs(i*3)*18,2,1,hs(i*5)>.5?'#e88490':'#a83e52');klein(g,T('matte1'),CX,604,'#5a1420');klein(g,T('matte2'),CX,612,'#5a1420')}

// ══════ Tiere: nur echte eigene ══════
var PROBE=null,TIERE=0,FRAGT=false;
function zaehle(){var S=root.AT3SPIEL,z=S&&S.glad,k=S&&S.kern&&S.kern(),zw=z&&Array.isArray(z.zw)?z.zw.filter(function(e){return Array.isArray(e)&&typeof e[0]==='string'&&e[0]}).length:0,wf=z&&z.wf&&z.wf.tiere|0;
 if(!wf||!k||!k.glaDaten){TIERE=zw;return}if(FRAGT)return;FRAGT=true;k.glaDaten({wf:1}).then(function(d){FRAGT=false;var L=d&&(d.wf&&d.wf.tiere||d.tiere)||[];TIERE=zw+L.filter(function(t){return t&&typeof t.id==='string'&&!t.wo}).length},function(){FRAGT=false})}
function tiere(){return PROBE==null?Math.max(0,TIERE-(root.L4KAEFIGKARREN?root.L4KAEFIGKARREN.unterwegs():0)):PROBE}      // TK11: Wer im Käfigkarren unterwegs ist, ist nicht im Haus
var NAHUHR=0;function zaehlTakt(){var r=MASSE,k=L4.kamera();if((!L4.laeuft||L4.laeuft())&&k.cw&&k.z>=G.NAH&&r.x<k.x+k.cw/k.z/2&&r.x+r.w>k.x-k.cw/k.z/2&&r.y<k.y+k.ch/k.z/2&&r.y+r.h>k.y-k.ch/k.z/2||!NAHUHR++)zaehle();root.setTimeout(zaehlTakt,6000)}

// ══════ Ablauf der Bewegungen ══════ nur aus der Uhr gerechnet, keine zwei gleich lang
// Beule: alle 7,5 s eine Nummer (Klopfen und Stoß, langes Drücken, doppelter Stoß), abwechselnd an zwei Stellen. → {k: Stelle, a: 0…1, nach: Sekunden seit dem Zurückfallen}
var BP=7.5;
function beule(t){t+=1.2;var n=Math.floor(t/BP),u=t-n*BP,art=(hs(n*3+1)*3)|0,k=hs(n*7+2)>.5?1:0,a=0,ende=3.2,s=function(t0,d,h){var q=(u-t0)/d;return q>0&&q<1?h*Math.sin(q*Math.PI):0};
 if(art===0){a=Math.max(s(.2,.3,.4),s(.7,.3,.45));if(u>1.3&&u<3.2){var q=u-1.3;a=q<.18?q/.18:q<1.5?1-.06*Math.sin(q*22):Math.max(0,1-(q-1.5)/.16)}}
 else if(art===1){ende=4.4;if(u<ende){a=u<3.4?Math.pow(u/3.4,.7)*(.93+.07*Math.sin(u*9)):u<4.2?1-.05*Math.sin(u*40):Math.max(0,1-(u-4.2)/.15)}}
 else{ende=2.7;a=Math.max(s(.2,.45,.8),u>1.1&&u<2.7?(u<1.25?(u-1.1)/.15:u<2.5?1:1-(u-2.5)/.2):0)}
 return{k:k,a:Math.max(0,Math.min(1,a)),nach:u-ende,n:n}}
// Kiefer: tags schnappt er ab und zu ein Stück zu und federt nach, nachts atmet er langsam
function biss(t){if(G.nacht())return 2.4+2.4*Math.sin(t*1.1);var P=11.3,u=(t+4)%P;return u<.16?u/.16*8:u<.9?8:u<1.5?8*(1-(u-.9)/.6):u<1.9?1.4*Math.sin((u-1.5)*15):u>6&&u<6.2?(u-6)*15:u>=6.2&&u<6.7?3*(1-(u-6.2)/.5):0}
function takt(p,f){if(p&&p.fps!==f)p.fps=f}
var PT={};function ruht(id,an,f){takt(PT[id]||(PT[id]=teilVon(id)),an?f:2)}      // in der Pause nur zwei Blicke je Sekunde, kurz vor dem Einsatz wieder voller Takt
function teilVon(id){var T=G.teile();for(var i=0;i<T.length;i++)if(T[i].id==='gb4-'+id)return T[i];return null}
// Augenpaar: blinzelt, schaut umher
function augen(g,x,y,s,t,f,b){var u=(t*.7+hs(s)*9)%(3.4+hs(s*3)*3);if(u<.16||hs(Math.floor(t/7+s*5)+s)<.22)return;var d=hs(Math.floor(t/1.9+s))>.6?1:0;b=b||4;g.fillStyle=f;g.fillRect(x+d,y,2,2);g.fillRect(x+b+d,y,2,2);g.fillStyle='#fff6c0';g.fillRect(x+d,y,1,1);g.fillRect(x+b+d,y,1,1)}
var GELB=['#f2c230','#e8902c','#b8dc48','#f0d860'];

var ORT=[{x:1006,y:416,rx:16,ry:13},{x:1040,y:412,rx:15,ry:14}];      // hier drückt es von innen
function leben(h){H=h;var B1={x:974,y:376,w:94,h:66},N=8,bs=null,mv=null,mr=null,kv=null,kr=null,zb=null,fl=null,kl=null,lo=null,st=null,sn=-1,ba=null,i;
 var aus=function(q,S){var c=h.blatt(q.w,q.h);c.getContext('2d').drawImage(S,X-q.x,Y-q.y);return c};
 h.bau(function(){mv=aus(MAUL,FS)});h.bau(function(){mr=aus(MAUL,RS)});h.bau(function(){kv=aus(KAE,FS);kr=aus(KAE,RS)});h.bau(function(){RS.width=FS.width=0;RS=FS=null;bs=h.blatt(B1.w*N,B1.h*2);var g=bs.getContext('2d');g.imageSmoothingEnabled=false});
 for(i=0;i<N*2;i++)(function(i){[0,3,6].forEach(function(half){h.bau(function(){var g=bs.getContext('2d'),k=i%N,s=i>>1>=N/2?1:0;s=i>=N?1:0;g.save();g.beginPath();g.rect(k*B1.w,s*B1.h,B1.w,B1.h);g.clip();g.translate(k*B1.w-B1.x,s*B1.h-B1.y);
   var b=Object.assign({a:(k+1)/N*17},ORT[s]);   for(var r=half;r<half+3;r++)dachReihe(g,r,b,ORT[s].x-34,ORT[s].x+34);
   if(half===6)for(var x=990;x<1068;x+=9){var y=395-Math.round(hoehe(x+4,398,b));if(y<393){R(g,x-1,y,10,12,O);R(g,x,y+1,8,5,shade(ROSA,1.05));R(g,x,y+1,8,1,shade(ROSA,1.45))}}g.restore()})})})(i);
 h.bau(function(){zb=h.blatt(MAUL.w,46);var g=zb.getContext('2d');g.translate(-MAUL.x,-MAUL.y);zaehne(g,8)});
 h.bau(function(){fl=h.blatt(24*4,30);var g=fl.getContext('2d');for(var f=0;f<4;f++){var cx=f*24+12,by=26,hh=9+[0,2,1,-1][f],sw=[0,1,-1,0][f];for(var r=3;r>=1;r--)al(g,.1,function(){oval(g,cx,by-6,4+r*2,4+r*3,'#ffaa46')});
   R(g,cx-3,by-4,7,4,'#b23c12');R(g,cx-2+sw,by-hh+2,5,hh-4,'#e0661c');R(g,cx-1+sw,by-hh,3,3,'#e0661c');R(g,cx-1,by-5,3,4,'#f6c24a');R(g,cx+sw,by-hh+3,1,3,'#fbe7a0')}});
 h.bau(function(){kl=h.blatt(30*4,26);var g=kl.getContext('2d');for(var k=0;k<4;k++){g.save();g.beginPath();g.rect(k*30,0,30,26);g.clip();g.translate(k*30-1095,-434);klappe(g,k);g.restore()}
  lo=h.blatt(32,26);g=lo.getContext('2d');g.translate(-1171,-434);loch(g);
  ba=h.blatt(17,24);g=ba.getContext('2d');oval(g,8,9,8,8.6,O);oval(g,8,9,7,8,'#d8402e');oval(g,6,6,3,3,'#f08468');R(g,5,4,2,2,'#ffe0d0');R(g,7,18,3,2,O);klein(g,'!',8.5,8,'#f8d8b0')});
 h.bau(function(){st=h.blatt(80,28)});
 h.bau(function(){
  // großes Merkmal: Beule von innen
  var tb;h.teil({id:'beule',gross:true,rang:0,fps:12,rect:B1,male:function(g,t){var b=beule(t),k=Math.round(b.a*N)-1;takt(tb=tb||teilVon('beule'),L4.kamera().z<G.NAH?(b.nach<-.02?4:.4):b.nach<-.02||b.nach>BP-6.2?12:1.5);if(k>=0)g.drawImage(bs,k*B1.w,b.k*B1.h,B1.w,B1.h,B1.x,B1.y,B1.w,B1.h)}});
  // Maul: Raum, Augen auf der Treppe, Fackeln, Kiefer, Lippe davor, Sabber
  h.teil({id:'maul',rang:0,fps:8,rect:MAUL,male:function(g,t){var n=tiere(),na=h.nacht(),d=Math.round(biss(t)),q;g.drawImage(mr,MAUL.x,MAUL.y);if(na){g.fillStyle='rgba(6,4,14,.42)';g.fillRect(MAUL.x,MAUL.y,MAUL.w,MAUL.h)}
    if(n>1)augen(g,1139,549,3,t,GELB[0],6);if(n>3)augen(g,1152,556,8,t,GELB[2],5);if(n>5)augen(g,1099,585,5,t,GELB[1],4);
    if(na){g.fillStyle='rgba(255,160,60,.14)';g.fillRect(1095,512,22,46);g.fillRect(1179,512,22,46)}
    for(q=0;q<2;q++)g.drawImage(fl,[0,1,2,1,3,0,2,3][(Math.floor(t*8)+q*3)&7]*24,0,24,30,(q?1190:1106)-12,511,24,30);
    {var zy=Math.max(0,8-d);g.drawImage(zb,0,zy,MAUL.w,46-zy,MAUL.x,MAUL.y-8+d+zy,MAUL.w,46-zy)};g.drawImage(mv,MAUL.x,MAUL.y);
    var u=(t+1)%4.7,x=1131,y0=514+d;if(u<2.2){g.fillStyle='#d8ecec';g.fillRect(x,y0,1,2+u*3|0);g.fillRect(x-1,y0+2+u*3|0,2,2)}else if(u<2.7){var v=(u-2.2)*2;g.fillStyle='#d8ecec';g.fillRect(x-1,Math.min(596,522+v*v*78)|0,2,3)}else if(u<3){g.fillStyle='#d8ecec';g.fillRect(x-4,597,2,1);g.fillRect(x+3,596,2,1);g.fillRect(x-1,599,3,1)}}});
  // Käfig: Haken pendelt mit Fleisch, ein Ruck, dann ist er leer (nur mit Tieren), neues Fleisch kommt von oben; Kette spannt sich, ohne Tiere hängt sie schlaff
  h.teil({id:'kaefig',rang:1,fps:8,rect:KAE,male:function(g,t){var n=tiere(),na=h.nacht(),u=t%17,leer=false,hub=0,a=.45*Math.sin(t*1.9),z=0,zi=0;g.save();g.beginPath();g.rect(KAE.x,KAE.y,KAE.w,KAE.h);g.clip();g.drawImage(kr,KAE.x,KAE.y);
    if(n){if(u>7&&u<7.25){a=1.6;zi=1}if(u>=7.2){leer=true;a=1.5*Math.exp(-(u-7.2)*.45)*Math.cos((u-7.2)*7)}if(u>14){leer=u<15;hub=u<15?(u-14)*17:(16-u)*17;hub=Math.max(0,hub);a=0}
     if(u>4&&u<7.2){z=Math.min(1,(u-4)*1.6);zi=Math.floor(t*12)&1}else if(u>=7.2&&u<8)z=1-(u-7.2)/.8}
    if(na){g.fillStyle='rgba(6,4,14,.55)';g.fillRect(KAE.x,KAE.y,KAE.w,KAE.h)}
    if(n){augen(g,KAE.x+39-(z>.5?3:0),KAE.y+37,1,t,GELB[3],7);if(n>2)augen(g,KAE.x+55,KAE.y+31,6,t,GELB[1],5);if(n>4&&na)augen(g,KAE.x+7,KAE.y+37,9,t,GELB[2],5)}
    kette(g,z,zi);haken(g,a,leer,hub);g.drawImage(kv,KAE.x,KAE.y);g.restore()}});
  // Klappauge: geht auf; dahinter ein großes Auge oder, wenn alle Tiere fort sind, ein Zettel des Wärters
  h.teil({id:'auge',rang:1,fps:8,rect:{x:1095,y:434,w:30,h:26},male:function(g,t){var u=(t+3)%9.7;ruht('auge',u<3||u>8.8,8);var k=u<.12?1:u<.24?2:u<2.6?3:u<2.75?2:u<2.9?1:0;g.drawImage(kl,k*30,0,30,26,1095,434,30,26);if(k<3)return;
    if(tiere()){var d=u<1.2?-3:3,o=u>1.15&&u<1.3?1:5;oval(g,1110+d,447,6,o,'#e8a82c');if(o>1){oval(g,1110+d,447,4,4,'#f6d864');R(g,1110+d,443,1,9,'#120804');R(g,1108+d,445,1,1,'#fffbe0')}}
    else{var y=u<.6?447-(.6-u)*-14:447;R(g,1101,y-4,18,9,'#e9dcb6');klein(g,T('hilfe'),1110,y-2,'#9a2a1c')}}});
  h.teil({id:'loch',rang:2,fps:2,rect:{x:1171,y:434,w:32,h:26},male:function(g,t){if(tiere()>1){augen(g,1181,451,4,t,GELB[0],6);g.drawImage(lo,1171,434)}}});
  // Nase: rote Laterne, nachts an; Dampf aus den Nasenlöchern
  h.teil({id:'nase',rang:1,fps:8,rect:{x:1112,y:452,w:72,h:40},male:function(g,t){var u=(t+2)%5.9;ruht('nase',h.nacht()||u<1.6||u>5,7);if(h.nacht()){var p=.75+.25*Math.sin(t*1.1);al(g,.16*p,function(){oval(g,CX,473,34,18,'#ff4a30');oval(g,CX,473,26,14,'#ff6a40')});al(g,.75*p,function(){oval(g,CX,473,16,8,'#ff5a3c');oval(g,CX,473,9,5,'#ffc890')})}
    if(u<1.5)for(var i=0;i<6;i++){var v=u-(i>>1)*.18;if(v<=0||v>1.1)continue;var s=i&1?1:-1;al(g,.6*(1-v/1.1),function(){oval(g,CX+s*(9+v*20),480+v*5,1+v*3,1+v*2.4,'#f0ead8')})}}});
  // Stirnschild: echte Zahl eigener Tiere
  h.teil({id:'stirn',rang:1,fps:1,rect:{x:1108,y:397,w:80,h:28},male:function(g){var n=tiere();if(n!==sn){sn=n;var q=st.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,80,28);q.translate(-1108,-397);stirn(q,n)}g.drawImage(st,1108,397)}});
  // Ballon: eine Hand hält ihn noch
  h.teil({id:'ballon',rang:2,fps:6,rect:{x:1221,y:484,w:23,h:100},male:function(g,t){var a=2.6*Math.sin(t*.9)+1.1*Math.sin(t*2.3),bx=1233+a*.6,by=497+Math.sin(t*1.3);g.fillStyle='#efe6cc';for(var i=0;i<68;i++){var s=i/68;g.fillRect(Math.round(1233+a*.6*(1-s)*(1-s)+Math.sin(s*7+t)*1),Math.round(by+15+i),1,1)}g.drawImage(ba,Math.round(bx-8),Math.round(by-9));
    R(g,1231,574,7,8,O);R(g,1232,575,5,6,'#c9a878');R(g,1232,577,5,1,'#8a6a44');R(g,1233,580,3,4,'#efe6cc')}});
  // nach dem Stoß: Schindel rutscht vom Dach in Balbus' Eimer, Staub aus der Traufe
  h.teil({id:'schindel',rang:2,fps:18,rect:{x:1040,y:436,w:28,h:158},male:function(g,t){var b=beule(t),u=b.nach;ruht('schindel',!(b.n%2)&&u>-.9&&u<2.7,16);if(u<0||u>2.6||b.n%2)return;var y=u<.7?440+u*u*78:478+(u-.7)*(u-.7)*330;if(y<580){var q=Math.floor(u*9)&1,x=1055-u*4;if(u<.7){R(g,x-1,y-1,9,8,O);R(g,x,y,7,6,ROSA)}else{R(g,x-1,y-1,q?9:6,q?5:9,O);R(g,x,y,q?7:4,q?3:7,q?ROSA:WEISS)}}else if(u<1.9){var v=u-1.27;for(var i=0;i<6;i++)R(g,1052+(i-2.5)*4*v*3,580-(18+i%3*7)*v+60*v*v,1,1,i&1?'#e8d8b0':'#a8382e')}}});
  h.teil({id:'staub',rang:2,fps:14,rect:{x:968,y:430,w:98,h:60},male:function(g,t){var b=beule(t),u=b.nach;ruht('staub',u>-.9&&u<1.4,12);if(u<0||u>1.3)return;var cx=ORT[b.k].x;for(var i=0;i<22;i++){var s=hs(i*3+b.n)-.5,x=cx+s*50+s*40*u,y=434+hs(i*5)*8+u*22*(.5+hs(i))+u*u*8;if(x<969||x>1063||y>487)continue;g.globalAlpha=Math.max(0,.85-u*.65);g.fillStyle=i%3?'#ead9ae':'#a88a68';var q=i%4?1:2;g.fillRect(Math.round(x),Math.round(y),q,q)}g.globalAlpha=1}});
  h.teil({id:'fliegen',rang:3,fps:7,rect:{x:1038,y:564,w:30,h:20},male:function(g,t){if(h.nacht())return;g.fillStyle='#15100c';for(var i=0;i<4;i++){var q=t*(2.6+i*.7)+i*2;g.fillRect(Math.round(1053+Math.sin(q)*10+Math.sin(q*2.7)*2),Math.round(574+Math.cos(q*1.3)*7),1,1)}}});
  zaehlTakt();tafel(h)})}
// CE3: Klappzahlen auf dem Dach und Sammeltafel vor dem Haus (tieralbum-tafel.js). hub = wie weit die Beule den First bei x anhebt
var SK=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
function hub(x,t){var b=beule(t),k=Math.round(b.a*8)/8;return k?hoehe(x,398,Object.assign({a:k*17},ORT[b.k]))-hoehe(x,398):0}
function tafel(h){if(/[?&]ce[13]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;if(root.L4BEASTTAFEL)return root.L4BEASTTAFEL.bau(h);if(!SK)return;
 var s=root.document.createElement('script');s.src=SK.replace(/geb-beastrium\.js/,'tieralbum-tafel.js');s.onload=function(){if(root.L4BEASTTAFEL)root.L4BEASTTAFEL.bau(h)};s.onerror=function(){s.remove();if(root.console)console.warn('CE3: tieralbum-tafel.js')};root.document.head.appendChild(s)}

G.melde({id:'beastrium',masse:MASSE,raum:RAUM,vorn:VORN,leben:leben,schilder:['name','alt','schlange','zu3','auf3','dach2','mass4','tage4','finger2','frei','kinder2','matte2','eimer','tafel','hilfe'],
 bilder:function(h){H=h;return[{id:'zunge',x:1118,y:598,w:60,h:30,ebene:'boden',male:zunge}]}});
root.L4BEASTHAUS={MASSE:MASSE,MAUL:MAUL,KAE:KAE,beule:beule,hub:hub,biss:biss,tiere:tiere,zaehle:zaehle,probe:function(n){PROBE=n}};      // Tests und Werkzeuge
})(typeof self!=='undefined'?self:this);
