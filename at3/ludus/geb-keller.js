// WAS DIE DATEI TUT: Das neue Haus Training Cellar auf dem Spielfeld (GEBAEUDE_FAHRPLAN.md, Schritt GB5): ein Fitnessstudio mit Vertrag auf Lebenszeit. Meldet sich bei L4GEB an, nichts anderes fasst es an.
// · Form: grüner Hügel mit Kellertor (Tür bleibt bei 1397, 628), darüber eine riesige Strohpuppe mit Helm, voller Pfeile und Schwerter; links hält sie den Vertrag, rechts winkt sie.
// · raum: Gewölbe, Nische mit neun Stufen, Regal mit Ersatzkopf und Hausordnung wie im Untergeschoss (unten/keller.js). vorn: Hügel, Puppe, Mauer, Schilder auf eigenem Blatt mit gestanztem Tor.
//   Der letzte Schritt legt vorn über raum; danach wird aus beiden Blättern der Ausschnitt für das bewegte Tor genommen, die großen Blätter sind wieder frei.
// · Echos zu unten: Hausordnung, Strichliste Dummies : Gladiators mit denselben Zahlen, Ersatzkopf, Orden der Puppe, Glocke mit Sandale am Seil, Fackeln.
//   Pointe: oben „What doesn't kill you makes you stronger“, unten „What Doesn't Kill You Is Next Week's Lesson“.
// · Bewegt: winkender Arm (groß, auch in der Übersicht); er fällt ab, hängt am Seil und schnellt zurück. Unten rumst es (rums): Staub, Licht auf der Treppe, Schild hüpft, Glocke schwingt, Visier fällt zu,
//   und ab und zu flieht eine Sandale, die am Seil zurückgeholt wird. Dazu Pfeil, Sargdeckel, Handtücher, Eiweißfass, Fackeln, Stroh, Orden, Vertragsecke. Nachts glühen Augen und Schild.
// · Strichliste: Unten zählt L4KELLER.malen.strichliste nur im Speicher; hier wird sie beim Anlegen mitgelesen (nie verändert). War noch niemand unten, stehen oben die Anfangszahlen von dort.
// · Leistung: alles aus vorgezeichneten Bildern, Takt der Teile sinkt in den Pausen (ruht). Kein Spielstand, kein Spielzufall. Notausschalter ?gb5=0. Werkzeug tools/gb-haus.cjs gb5, Test tests/at3-gb5.cjs.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4;if(!G||!L4||!G.werk)return;
var w=G.werk,R=w.R,al=w.al,oval=w.oval,linie=w.linie,klein=w.klein,brett=w.brett,shade=w.shade,hs=w.hs,noise=w.noise,ih=w.ih,O=w.O;
var MASSE={x:1291,y:372,w:246,h:240,fy:612,fuss:{x:1295,y:506,w:242,h:106}},X=MASSE.x,Y=MASSE.y,W=MASSE.w,H0=MASSE.h,FY=612,CX=1397;
var TOR={x:1339,y:522,w:116,h:90},HB=56,DX=1398,SCH={x:1427,y:437},ELL={x:1452,y:431};      // Tor, halbe Torbreite, Mitte der Puppe, Schulter und Ellbogen des Winkarms
var STEIN=['#7a6c5e','#857567','#6e6155','#8f7f6e','#665a4e'],INNEN=['#5e5247','#675a4d','#54493f','#716253','#4c4239'],FUGE='#2c2520',KREIDE='#d8d2c4';
var SACK='#d9b478',STROH=['#f0cf68','#d9ae48','#b88a36','#8f6a2a'],STAHL='#8d98a4',ROT='#c8361f',ORANGE='#d9762a',CREME='#f0e2b8',GOLD='#e0b23c',TUERKIS='#3f8f8a';
var RS=null,FS=null,H=null;
function T(k,o){return H?H.t(k,o):''}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
// Flächen Punkt für Punkt: f(x, y) → [r, g, b, Helligkeit] oder null
function punkte(g,x,y,b,h,f){var c=w.leinwand(b,h),q=c.getContext('2d'),I=q.createImageData(b,h),d=I.data;for(var j=0;j<h;j++)for(var i=0;i<b;i++){var p=f(x+i,y+j);if(!p)continue;var o=(j*b+i)*4;d[o]=p[0]*p[3];d[o+1]=p[1]*p[3];d[o+2]=p[2]*p[3];d[o+3]=255}q.putImageData(I,0,0);g.drawImage(c,x,y);c.width=0}
// GB14: dasselbe mit einer Pause je Zeile
function* punkteG(g,x,y,b,h,f){var c=w.leinwand(b,h),q=c.getContext('2d'),I=q.createImageData(b,h),d=I.data;for(var j=0;j<h;j++){yield;for(var i=0;i<b;i++){var p=f(x+i,y+j);if(!p)continue;var o=(j*b+i)*4;d[o]=p[0]*p[3];d[o+1]=p[1]*p[3];d[o+2]=p[2]*p[3];d[o+3]=255}}q.putImageData(I,0,0);g.drawImage(c,x,y);c.width=0}
function gross(g,s,cx,y,c){g.save();g.translate(Math.round(cx-w.kleinB(s)),Math.round(y));g.scale(2,2);klein(g,s,0,0,c,'left');g.restore()}
function blatt(){if(!FS)FS=w.leinwand(W,H0);var g=FS.getContext('2d');g.save();g.translate(-X,-Y);return g}
function auf(f){return function*(q,h){H=h;var g=blatt(),r;try{r=f(g);if(r&&r.next)yield* r}finally{g.restore()}}}

// ══════ Tor und Mauer ══════
function bogen(d,rand){var b=HB+rand,u=Math.abs(d)/b;return u>=1?null:Math.round(560-(37+rand)*Math.pow(1-Math.pow(u,2.5),1/2.5))}
function* mauer(g,x0,y0,b,h,s,F){R(g,x0,y0,b,h,FUGE);for(var y=y0,k=0;y<y0+h;k++){var rh=7+(hs(k+s)*3|0);for(var x=x0-(hs(k*3+s)*12|0);x<x0+b;){var bw=11+(hs(x*1.3+k*7+s)*9|0),a=Math.max(x,x0),e=Math.min(x+bw-1,x0+b),hh=Math.min(rh-1,y0+h-y);if(e>a&&hh>0){var c=F[(hs(x+k*5+s)*5)|0];R(g,a,y,e-a,hh,c);R(g,a,y,e-a,1,shade(c,1.22));R(g,a,y+hh-1,e-a,1,shade(c,.82));if(hs(x*2+k)>.8)R(g,a+2,y+3,3,1,shade(c,.7))}x+=bw}y+=rh;yield}}

// ══════ Raum ══════
var RAUM=[
 function(g,h){H=h;return mauer(g,TOR.x,TOR.y,58,90,3,INNEN)},function(g){return mauer(g,TOR.x+58,TOR.y,58,90,9,INNEN)},
 function*(g){var i,x;                                                                 // Nische mit neun Stufen wie unten
  for(i=0;i<=12;i++){var a=Math.PI*i/12;x=CX-Math.cos(a)*23;var y=570-Math.sin(a)*21;R(g,x-4,y-4,8,8,FUGE);R(g,x-3,y-3,6,6,shade('#7a6a59',.85+.3*hs(i)));R(g,x-3,y-3,6,1,'#9a8973')}
  for(i=0;i<5;i++)[1370,1417].forEach(function(px,k){R(g,px,571+i*9,7,9,FUGE);R(g,px+1,572+i*9,5,7,shade('#7a6a59',.8+.35*hs(i*3+k)))});
  yield;for(x=-20;x<20;x++){var o=Math.round(20-Math.sqrt(400-(x+.5)*(x+.5)));R(g,CX+x,550+o,1,62-o,'#070505')}
  yield;var yy=612;for(i=0;i<9;i++){var b=20-i*1.1,hh=Math.max(3,7-i*.55),l=1-i/10;yy-=hh;R(g,CX-b,yy,b*2,hh,'rgb('+[134*l+20|0,112*l+14|0,88*l+10|0].join(',')+')');al(g,.35,function(){R(g,CX-b,yy,b*2,1,'#ffe8c0')});al(g,.5,function(){R(g,CX-b,yy+hh-1,b*2,1,'#0a0605')});if(i<5)R(g,CX-b+hs(i*4)*(b*2-8),yy+1,4+hs(i)*4,1,i&1?'#6d1a16':'#3c2c20')}},
 function(g){var i;                                                                    // links Regal mit Ersatzkopf, rechts die Hausordnung, die unten genauso hängt
  R(g,1342,589,28,4,O);R(g,1343,589,26,2,'#b08a55');R(g,1345,593,3,5,'#4a331c');R(g,1364,593,3,5,'#4a331c');klein(g,T('koepfe'),1356,599,KREIDE);
  oval(g,1351,580,7,8,O);oval(g,1351,580,6,7,'#c9a873');oval(g,1349,578,3,4,'#e0c08a');R(g,1345,575,13,3,'#efe6cc');R(g,1350,575,3,3,'#a8281e');[[1348,580],[1353,580]].forEach(function(p){R(g,p[0],p[1],2,2,'#1d120a')});R(g,1348,585,7,1,'#1d120a');for(i=0;i<4;i++)R(g,1347+i*2,570+(i&1),1,3,STROH[i]);
  oval(g,1364,583,4,5,O);R(g,1361,579,7,9,STAHL);R(g,1361,579,2,9,'#c2cad2');R(g,1361,582,7,2,'#15100c');R(g,1364,582,1,6,'#15100c');R(g,1363,575,3,4,ROT);
  brett(g,1420,554,35,50,'#8a6338',21,{ohneNagel:1});R(g,1421,556,33,46,'#e9dcb6');R(g,1421,556,33,1,'#f8efd2');R(g,1436,554,3,3,ROT);klein(g,T('regel0'),1437.5,558,'#9a2a1c');[['regel1',566],['regel1b',572],['regel2',579],['regel2b',585],['regel3',593]].forEach(function(p){klein(g,T(p[0]),1436.5,p[1],'#3a2818')})},
 function(g){al(g,.5,function(){R(g,TOR.x,TOR.y,TOR.w,8,'#0a0605')});al(g,.3,function(){R(g,TOR.x,TOR.y+8,TOR.w,9,'#0a0605')});for(var i=0;i<26;i++)R(g,TOR.x+3+hs(i)*106,607+hs(i*3)*4,3,1,STROH[i&3]);
  if(!RS){RS=w.leinwand(TOR.w,TOR.h);RS.getContext('2d').drawImage(g.canvas,X-TOR.x,Y-TOR.y)}}
];

// ══════ Hügel ══════
function huegel(x){var t=(x-1415)/123;return Math.round(464+76*Math.pow(Math.abs(t),2.6)+hs(x>>2)*3)}
var GR=[rgb('#8fa23f'),rgb('#74883a'),rgb('#62762f'),rgb('#a08a52')];
function wiese(a,e){return auf(function*(g){yield* punkteG(g,a,463,e-a,149,function(x,y){var h=huegel(x);if(y<h)return null;if(y<=h+1)return[36,30,14,1];var n=noise(x*.06,y*.09),n2=ih(x,y),c=n>.72?GR[3]:n>.5?GR[1]:n>.3?GR[0]:GR[2];
  var l=1.2-.0016*(x-1291)-.0022*(y-h)+(n2-.5)*.13;if(y<h+5)l*=1.34;else if(y<h+8)l*=1.15;if(((x*7+y*13)%23)===0)l*=1.25;if(noise(x*.35,y*.12+9)>.74)l*=.8;return[c[0],c[1],c[2],l]})})}
// ══════ Puppe ══════
function leib(y){var v=(y-428)/56;return 24+7*Math.sin(Math.min(1,v*2.4+.25)*1.5)-3*Math.sin(v*Math.PI)+3*v}
function pfeil(g,x,y,a,l,c){var dx=Math.cos(a),dy=Math.sin(a),i;for(i=-1;i<=l;i++)R(g,x+dx*i-1,y+dy*i-1,3,3,O);for(i=0;i<=l;i++)R(g,x+dx*i,y+dy*i,1,1,i%5?'#c89a5a':'#8a6034');
 for(i=l-7;i<=l;i++){var b=i<l-4?1:2;for(var s=-b;s<=b;s++)R(g,x+dx*i-dy*s,y+dy*i+dx*s,1,1,s?c:'#efe6cc')}}
function schwert(g,x,y,a,l){var dx=Math.cos(a),dy=Math.sin(a),i,s;for(i=0;i<=l;i++)for(s=-2;s<=2;s++)R(g,x+dx*i-dy*s,y+dy*i+dx*s,1,1,O);for(i=0;i<=l;i++){R(g,x+dx*i-dy,y+dy*i+dx,1,1,'#7f8a94');R(g,x+dx*i,y+dy*i,1,1,'#cdd6dc');R(g,x+dx*i+dy,y+dy*i-dx,1,1,'#f2f6f8')}
 var hx=x+dx*l,hy=y+dy*l;for(s=-6;s<=6;s++){R(g,hx-dy*s-1,hy+dx*s-1,3,3,O)}for(s=-5;s<=5;s++)R(g,hx-dy*s,hy+dx*s,2,1,GOLD);for(i=1;i<9;i++)R(g,hx+dx*i-1,hy+dy*i-1,4,4,O);for(i=2;i<8;i++)R(g,hx+dx*i,hy+dy*i,2,2,i&1?'#6b2a1c':'#8e4430');oval(g,hx+dx*9.5,hy+dy*9.5,2,2,O);R(g,hx+dx*9.5-1,hy+dy*9.5-1,3,3,GOLD)}
function schurz(g,x0,x1,y,l,s){for(var i=0,x=x0;x<x1;i++,x+=2){var q=l*(.55+.45*hs(i*3+s)),dr=(x-(x0+x1)/2)*.12;linie(g,x-1,y,x+dr-1,y+q+1,O,4)}for(i=0,x=x0;x<x1;i++,x+=2){q=l*(.55+.45*hs(i*3+s));dr=(x-(x0+x1)/2)*.12;linie(g,x,y,x+dr,y+q,STROH[(hs(i*7+s)*4)|0],2)}}
var CS=rgb(SACK),CF=rgb('#a4502e'),CT=rgb(TUERKIS);
function sackFlaeche(g,cx,a,e,halb,s){for(var y=a;y<e;y++){var b=halb(y);R(g,cx-b-1.5,y,2*b+3,1,O)}
 punkte(g,Math.round(cx-40),a,80,e-a,function(x,y){var b=halb(y),d=x+.5-cx;if(Math.abs(d)>b)return null;var u=d/b,l=(1.16-.2*(u+1))*(.62+.42*Math.sqrt(Math.max(0,1-u*u*.92)))+(((x+y)&1)?.05:-.04)+(noise(x*.13+s,y*.13)-.5)*.3+(ih(x,y)-.5)*.06;return[CS[0],CS[1],CS[2],l]})}
function flicken(g,x,y,b,h,c){R(g,x-1,y-1,b+2,h+2,O);R(g,x,y,b,h,c);R(g,x,y,b,1,shade(c,1.25));for(var i=0;i<b;i+=3){R(g,x+i,y-2,1,3,'#efe6cc');R(g,x+i,y+h-1,1,3,'#efe6cc')}}
function gesicht(g){[[1390,407],[1405,407]].forEach(function(p){linie(g,p[0]-3,p[1]-3,p[0]+3,p[1]+3,O,2);linie(g,p[0]+3,p[1]-3,p[0]-3,p[1]+3,O,2)});
 for(var i=-9;i<=9;i++)R(g,DX+i,421-Math.round(i*i*.055),1,2,O);for(i=-8;i<=8;i+=4)R(g,DX+i,418-Math.round(i*i*.055),1,7,O);R(g,DX-6,420,3,3,'#f6efd6');R(g,DX+2,421,3,3,'#f6efd6')}
function helm(g){var y,i;for(i=-19;i<=19;i++){var q=Math.round(12*Math.sqrt(1-i*i/400));R(g,DX+i,387-q,2,q+3,O)}for(i=-18;i<=18;i++){q=Math.round(11*Math.sqrt(1-i*i/361));R(g,DX+i,388-q,1,q,shade(ROT,(i&1?.82:1.12)-i*.008));if(hs(i*3)>.6)R(g,DX+i,386-q,1,2,shade(ROT,1.3))}      // Helmbusch, zerzaust
 for(y=386;y<401;y++){var b=22*Math.sqrt(1-Math.pow((401-y)/17,2)*.92);R(g,DX-b-1,y,2*b+2,1,O);for(i=-Math.round(b);i<=b;i++)R(g,DX+i,y,1,1,shade(STAHL,1.22-.42*Math.abs((i+7)/24)-(y>397?.12:0)+(ih(DX+i,y)-.5)*.06))}
 R(g,DX-25,399,51,5,O);R(g,DX-24,400,49,3,GOLD);R(g,DX-24,400,49,1,'#fbe7a0');for(i=0;i<8;i++)R(g,DX-21+i*6,401,1,1,'#6e4d12');R(g,DX-1,387,3,13,O);R(g,DX,387,1,13,'#fbe7a0');
 [[-23,1],[17,-1]].forEach(function(p){R(g,DX+p[0]-1,403,8,17,O);R(g,DX+p[0],403,6,15,STAHL);R(g,DX+p[0],403,2,15,'#c2cad2');R(g,DX+p[0]+1,416,4,3,shade(STAHL,.8))});oval(g,DX-12,393,3,2,shade(STAHL,.62));R(g,DX-13,392,3,1,'#4b535c')}
function visier(g,z){var y=z===0?394:z===1?399:404,h=z===0?5:z===1?8:11;R(g,DX-17,y-1,35,h+2,O);R(g,DX-16,y,33,h,shade(STAHL,.92));R(g,DX-16,y,33,1,'#dfe6ea');for(var i=0;i<8;i++)R(g,DX-14+i*4,y+2,2,h-3,'#1a1614')}
function axt(g){linie(g,1378,390,1366,378,O,5);linie(g,1378,390,1366,378,'#8a6034',3);linie(g,1378,389,1366,377,'#b98a52',1);for(var i=0;i<9;i++){var b=4+i;linie(g,1380-i+3,386+i-4,1380-i+3+b*.4,386+i+b*.4-3,O,3)}for(i=0;i<8;i++)linie(g,1382-i,384+i-2,1385-i,387+i-1,i<2?'#eef3f5':'#9aa5ae',2)}
// Arm: ein Schlauch aus Sackleinen von A nach B, Stroh quillt aus dem Handgelenk
function schlauch(g,a,b,d){var n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)),i,t;for(i=0;i<=n;i++){t=i/n;oval(g,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,d+1,d+1,O)}for(i=0;i<=n;i++){t=i/n;oval(g,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,d,d,shade(SACK,.8))}for(i=0;i<=n;i++){t=i/n;oval(g,a.x+(b.x-a.x)*t-1,a.y+(b.y-a.y)*t-1,d-2,d-2,hs(i*3)>.8?shade(SACK,.92):SACK)}}
function hand(g,p,a){for(var k=0;k<2;k++)for(var i=-4;i<=4;i++){var q=a+i*.2,l=9+hs(i*5+2)*5-(Math.abs(i)>3?3:0);linie(g,p.x-(k?0:1),p.y-(k?0:1),p.x+Math.cos(q)*l-(k?0:1),p.y+Math.sin(q)*l-(k?0:1),k?STROH[(i+8)%3]:O,k?2:4)}
 var dx=-Math.sin(a),dy=Math.cos(a);for(i=-7;i<=7;i++)R(g,p.x+dx*i-1,p.y+dy*i-1,4,4,O);for(i=-6;i<=6;i++)R(g,p.x+dx*i,p.y+dy*i,2,2,i&1?'#8a6a3a':'#cdb27a')}
function winkArm(g,a){var e=ELL,l=30,p={x:e.x+Math.cos(a)*l,y:e.y+Math.sin(a)*l};schlauch(g,SCH,e,7);schlauch(g,e,p,6);R(g,e.x-3,e.y-4,8,8,TUERKIS);R(g,e.x-3,e.y-4,8,1,'#7cc4bc');hand(g,p,a);var m={x:e.x+Math.cos(a)*17,y:e.y+Math.sin(a)*17};R(g,m.x-4,m.y-1,9,2,'#efe6cc');R(g,m.x-1,m.y-1,3,2,'#b0281c')}

var VORN=[wiese(1291,1312),wiese(1312,1333),wiese(1333,1354),wiese(1354,1375),wiese(1375,1396),wiese(1396,1417),wiese(1417,1438),wiese(1438,1459),wiese(1459,1480),wiese(1480,1501),wiese(1501,1522),wiese(1522,1537),
 auf(function(g){var i,x;for(x=1292;x<1536;x+=2){if(hs(x*1.3)<.35)continue;var h=huegel(x),l=2+(hs(x)*5|0);R(g,x,h-l+1,1,l+2,hs(x*3)>.5?'#a4b852':'#6d8234')}
  for(i=0;i<9;i++){var sx=1300+hs(i*9)*228,sy=huegel(sx)+12+hs(i*4)*40;oval(g,sx,sy,6,4,O);oval(g,sx,sy,5,3,'#8a8572');oval(g,sx-1,sy-1,4,2,'#b3ad98')}
  for(i=0;i<16;i++){x=1296+hs(i*5+2)*236;R(g,x,huegel(x)+6+hs(i)*24,2,2,['#f0d860','#efe6cc','#d86a5a'][i%3])}}),
 // Pfahl, Strohschurz, Leib
 auf(function(g){R(g,DX-6,478,13,28,O);R(g,DX-5,478,11,28,'#7d5834');R(g,DX-5,478,3,28,'#a87c4c');schurz(g,DX-29,DX+30,482,19,5)}),
 auf(function(g){sackFlaeche(g,DX,428,456,leib,3)}),auf(function(g){sackFlaeche(g,DX,456,485,leib,3)}),
 auf(function(g){var i;schlauch(g,{x:1374,y:437},{x:1359,y:423},7);                    // linker Arm hält den Vertrag
  flicken(g,1376,466,11,10,'#a4502e');flicken(g,1411,464,12,13,TUERKIS);R(g,DX-32,480,65,5,O);for(i=0;i<63;i++)R(g,DX-31+i,481+((i>>1)&1),1,2,i%4<2?'#cdb27a':'#8a6a3a');
  oval(g,SCH.x,SCH.y,8,8,O);oval(g,SCH.x,SCH.y,6,6,'#5a3c1c');for(i=0;i<12;i++)linie(g,SCH.x,SCH.y,SCH.x+Math.cos(i*.52)*(6+hs(i)*4),SCH.y+Math.sin(i*.52)*(6+hs(i)*4),STROH[i&3],1);
  schwert(g,1388,456,-2.75,24);R(g,1420,462,0,0,O)}),
 // Kopf mit Helm
 auf(function(g){sackFlaeche(g,DX,391,429,function(y){var v=(y-409)/20;return 21*Math.sqrt(Math.max(.02,1-v*v*.93))},8);schurz(g,DX-14,DX+15,426,6,9);gesicht(g)}),
 auf(function(g){helm(g);visier(g,0);axt(g)}),
 // Pfeile, Umhängeschild „Free trial“, Orden wie bei Gaius unten
 auf(function(g){pfeil(g,1417,474,.55,24,ROT);pfeil(g,1419,416,-.35,15,'#efe6cc');pfeil(g,1383,478,2.5,18,TUERKIS);pfeil(g,1409,451,.12,22,GOLD);pfeil(g,1392,389,-1.95,14,ROT);
  linie(g,1378,430,1374,443,'#5d4a2a',2);linie(g,1417,430,1422,443,'#5d4a2a',2);brett(g,DX-27,442,54,17,CREME,33);klein(g,T('brust1'),DX,444,'#3a2414');klein(g,T('brust2'),DX,451,'#b0281c');
  orden(g,0);R(g,1428,413,22,9,O);R(g,1429,414,20,7,'#f3e8c6');klein(g,T('pfeil'),1439.5,415,'#9a2a1c')}),
 // Vertrag an der Strohhand, mit Dolch, Daumenabdruck und Kleingedrucktem
 auf(function(g){var x=1293,y=426,i;R(g,x-1,y-6,66,6,O);R(g,x,y-5,64,4,'#8a6034');R(g,x,y-5,64,1,'#c89a5a');oval(g,x+63,y-3,3,3,O);oval(g,x+63,y-3,2,2,GOLD);
  for(i=0;i<62;i++){var l=58+Math.round(Math.sin(i*.35)*1.2)+(hs(i>>1)>.8?-2:0);R(g,x+i,y-1,1,l+2,O);R(g,x+i,y-1,1,l,i<2||i>59?'#cdb98a':'#f3e8c6')}for(i=0;i<40;i++)R(g,x+3+hs(i)*54,y+hs(i*3)*54,2,1,'#e2d2a4');
  klein(g,T('vertrag1'),x+26,y+3,'#3a2414');gross(g,T('vertrag2'),x+30.5,y+11,'#a8281c');klein(g,T('vertrag3'),x+31,y+24,'#3a2414');
  for(i=0;i<5;i++)for(var k=0,q=x+5;q<x+56;k++){var b=2+hs(i*9+k)*5|0;R(g,q,y+32+i*2,Math.min(b,x+57-q),1,'#9a8a68');q+=b+1}
  klein(g,T('vertrag4'),x+22,y+46,'#3a2414');R(g,x+4,y+53,37,1,'#3a2414');linie(g,x+44,y+44,x+52,y+52,'#b0281c',2);linie(g,x+52,y+44,x+44,y+52,'#b0281c',2);[[42,53],[54,47],[49,55]].forEach(function(p){R(g,x+p[0],y+p[1],2,1,'#b0281c')});
  hand(g,{x:1357,y:420},2.9)}),
 // Mauer mit Torbogen
 auf(function(g){return mauer(g,1322,504,76,108,31,STEIN)}),auf(function(g){return mauer(g,1398,504,74,108,37,STEIN)}),
 auf(function(g){var i,x,y;R(g,1321,503,1,109,O);R(g,1472,503,1,109,O);for(x=1319;x<1474;x+=11){var c=shade('#a89a86',.85+.3*hs(x));R(g,x-1,499+(hs(x)*2|0),12,8,O);R(g,x,500+(hs(x)*2|0),10,6,c);R(g,x,500+(hs(x)*2|0),10,1,shade(c,1.25))}
  for(x=-HB-7;x<HB+7;x++){var o=bogen(x+.5,7);if(o!=null)R(g,CX+x,o,1,612-o,O)}
  for(i=0;i<17;i++){var a=Math.PI*i/16,cx=CX-Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),2/2.5)*(HB+3),cy=560-Math.pow(Math.sin(a),2/2.5)*40;c=shade('#b3a58e',.82+.34*hs(i*3));R(g,cx-4,cy-4,9,9,O);R(g,cx-3,cy-3,8,7,c);R(g,cx-3,cy-3,8,1,shade(c,1.25))}
  for(i=0;i<6;i++)[CX-HB-6,CX+HB].forEach(function(px,k){c=shade('#a4967f',.82+.34*hs(i*5+k));R(g,px,564+i*8,6,7,c);R(g,px,564+i*8,6,1,shade(c,1.25))});
  al(g,.4,function(){for(i=0;i<46;i++){x=1323+hs(i)*146;R(g,x,506+hs(i*3)*98,2,3+hs(i)*7,'#4e6a3a')}});
  for(i=0;i<22;i++){x=1322+hs(i*7)*148;y=506+hs(i)*3;R(g,x,y,2,3+hs(i*3)*7,'#7d9a3e')}
  [1331,1464].forEach(function(px){al(g,.5,function(){oval(g,px,540,4,13,'#15100c')});R(g,px-4,553,9,4,O);R(g,px-3,554,7,2,'#6a6b71');R(g,px-2,557,4,13,O);R(g,px-1,557,2,12,'#7a5430')})}),
 auf(function(g){for(var x=-HB;x<HB;x++){var o=bogen(x+.5,0);if(o!=null)g.clearRect(CX+x,o,1,612-o)}}),
 // Namensbrett auf zwei Ketten
 auf(function(g){[1344,1450].forEach(function(x){R(g,x-1,498,4,9,O);R(g,x,498,2,8,'#9aa0a2')});brett(g,1334,505,127,17,ROT,41);R(g,1335,506,125,1,GOLD);R(g,1335,520,125,1,GOLD);gross(g,T('name'),CX+1.5,509,'#4a1208');gross(g,T('name'),CX+.5,508,'#fff0c0');
  [1337,1455].forEach(function(x){R(g,x,512,3,3,O);R(g,x,512,2,2,GOLD)})}),
 // linke Seite: Nachtschild, Handtuchstange, Eiweißfass
 auf(function(g){var i;[1296,1318].forEach(function(x){R(g,x-1,486,5,126,O);R(g,x,487,3,125,'#7d5834');R(g,x,487,1,125,'#a87c4c')});nachtschild(g,0);
  brett(g,1294,509,27,21,'#e3c277',51,{ohneNagel:1});klein(g,T('tuch1'),1307.5,511,'#3a2414');klein(g,T('tuch2'),1307.5,517,'#3a2414');klein(g,T('tuch3'),1307.5,523,'#b0281c');
  R(g,1293,534,30,4,O);R(g,1294,535,28,2,'#c89a5a');tuch(g,1295,0,0);tuch(g,1304,1,0);tuch(g,1313,2,0);fass(g)}),
 // rechte Seite: Werbetafel, Strichliste, Hanteln
 auf(function(g){var i;[1470,1527].forEach(function(x){R(g,x-1,462,6,60,O);R(g,x,462,4,60,'#6b4a2c');R(g,x,462,1,60,'#9a7046')});
  brett(g,1465,457,70,43,ORANGE,61);R(g,1467,459,66,1,'#ffd08a');klein(g,T('tafel1'),1500.5,462,'#fff3cf');klein(g,T('tafel2'),1500.5,469,'#3a1408');
  R(g,1470,476,28,22,O);R(g,1471,477,26,20,'#efe2b8');R(g,1503,476,28,22,O);R(g,1504,477,26,20,'#efe2b8');klein(g,T('vorher'),1484,491,'#3a2414');klein(g,T('nachher'),1517.5,491,'#b0281c');
  R(g,1476,486,16,3,O);R(g,1477,486,14,2,'#8a5a34');linie(g,1480,486,1482,481,'#5a3018',1);linie(g,1488,486,1484,481,'#5a3018',1);R(g,1481,480,4,1,'#5a3018');           // vorher eine Sandale, nachher eine Urne
  oval(g,1517,484,5,4,O);oval(g,1517,484,4,3,'#8a96a0');R(g,1514,479,7,2,O);R(g,1515,478,5,1,'#c2cad2');R(g,1515,488,5,1,O);R(g,1515,483,2,2,'#dfe6ea');
  brett(g,1477,503,58,25,'#7a5a34',63,{ohneNagel:1});R(g,1479,505,54,21,'#20211f');klein(g,T('strich1'),1481,508,KREIDE,'left');klein(g,T('strich2'),1481,517,KREIDE,'left');
  [1477,1498].forEach(function(x){R(g,x-1,533,5,79,O);R(g,x,534,3,78,'#5d6670');R(g,x,534,1,78,'#a5b0ba')});
  [[549,'leicht'],[572,'schwer'],[596,'mutter']].forEach(function(p){R(g,1475,p[0]-1,29,10,O);R(g,1476,p[0],27,8,'#e9dcb6');R(g,1476,p[0],27,1,'#f8efd2');klein(g,T(p[1]),1489.5,p[0]+2,p[1]==='mutter'?'#b0281c':'#3a2414')});
  [1482,1496].forEach(function(x){oval(g,x,544,3,3,O);oval(g,x,544,2,2,'#d8a05a');R(g,x-1,542,1,2,'#f6d49a')});R(g,1485,543,9,2,'#8a6034');                               // zwei Brötchen
  [1481,1498].forEach(function(x){oval(g,x,565,5,5,O);oval(g,x,565,4,4,'#8d8776');oval(g,x-1,564,2,2,'#c2baa2')});R(g,1486,564,8,3,O);R(g,1486,565,8,1,'#c2cad2');     // zwei Mühlsteine
  R(g,1477,583,26,5,O);R(g,1478,584,24,3,'#4a525c');R(g,1478,584,24,1,'#9aa5ae');R(g,1484,587,13,5,O);R(g,1486,587,9,4,'#39404a');R(g,1481,591,19,4,O);R(g,1482,592,17,3,'#4a525c')}),       // ein Amboss
 auf(function(g){sarg(g,0);glockenbock(g);al(g,.4,function(){R(g,1294,610,48,2,'#1d160c');R(g,1452,610,83,2,'#1d160c')});for(var i=0;i<30;i++){var x=1294+hs(i*3)*240;if(x>1336&&x<1458)continue;R(g,x,607+hs(i)*3,1,4,'#8fa648')}}),
 function(g){g.drawImage(FS,X,Y);motto(g,0)}
];
function orden(g,s){R(g,DX-6,461,3,5,'#8e2a1c');R(g,DX-3,461,3,5,'#c8b48a');oval(g,DX-3+s,470,5,5,O);oval(g,DX-3+s,470,4,4,GOLD);R(g,DX-5+s,468,2,2,'#fbe7a0');R(g,DX-3+s,469,1,4,'#7c5a14')}
function nachtschild(g,an){brett(g,1294,488,58,16,'#23304a',52);klein(g,T('offen1'),1323.5,490,an?'#fff6c0':'#e9c860');klein(g,T('offen2'),1323.5,497,an===1?'#ff8a6a':'#c87058')}
// Handtücher: zwei aus Leinen, das dritte ist Leder mit Tätowierung. d = Ausschlag unten
function tuch(g,x,k,d){var F=['#efe6cc','#6fa6b0','#d9a07c'][k],l=[34,29,37][k],i,j;for(j=0;j<l;j++){var o=Math.round(d*j*j/(l*l));R(g,x+o-1,537+j,10,1,O);R(g,x+o,537+j,8,1,shade(F,1.04-.01*(j%7)));R(g,x+o,537+j,1,1,shade(F,1.2));R(g,x+o+7,537+j,1,1,shade(F,.75));if(k<2&&(j===l-6||j===l-4))R(g,x+o,537+j,8,1,k?'#efe6cc':ROT)}o=Math.round(d);
 for(i=0;i<8;i+=2)R(g,x+o+i,537+l,1,k===2?1+(hs(i)*4|0):2,shade(F,.8));R(g,x+o-1,537+l-1,10,1,O);if(k===2){o=Math.round(d*.35);R(g,x+2+o,552,2,2,'#7a2a34');R(g,x+5+o,552,2,2,'#7a2a34');R(g,x+2+o,554,5,1,'#7a2a34');R(g,x+3+o,555,3,1,'#7a2a34');R(g,x+4+o,556,1,1,'#7a2a34');R(g,x+1+o,559,1,3,'#38506a');R(g,x+3+o,559,1,3,'#38506a');R(g,x+5+o,559,1,3,'#38506a');R(g,x+2+o,560,5,1,'#38506a')}}
function fass(g){var i,x=1294,y=582;for(i=0;i<30;i++){var b=13+Math.round(1.6*Math.sin(i/29*Math.PI));R(g,1308-b-1,y+i,2*b+2,1,O);for(var k=-b;k<b;k++)R(g,1308+k,y+i,1,1,shade('#8a5f38',(1.2-.5*(k+b)/(2*b))*(((k+40)%6)===0?.6:1)))}[585,606].forEach(function(q){R(g,1293,q,30,2,'#4a525c');R(g,1293,q,30,1,'#9aa5ae')});
 R(g,1292,590,32,14,O);R(g,1293,591,30,12,'#e9dcb6');klein(g,T('protein'),1308.5,592,'#3a2414');R(g,1297,599,22,1,'#b9a878');R(g,1295,600,26,2,'#dccb9c');R(g,1294,580,28,3,O);R(g,1295,581,26,2,'#a8b060')}
function sarg(g,z){var x=1507,y=533,i;function b(j){return j<14?8+j*.42:14-(j-14)*.085}for(i=0;i<79;i++){var q=b(i);R(g,1520-q-1,y+i,2*q+2,1,O);R(g,1520-q,y+i,2*q,1,'#5a3a20');if(i>2&&i<76)R(g,1520-q+2,y+i,2*q-4,1,z?'#0b0705':'#8a5a30')}R(g,1512,532,17,1,O);
 if(!z){for(i=3;i<76;i++){q=b(i);if(i%19===0)R(g,1520-q+2,y+i,2*q-4,1,'#6b4424');R(g,1520-q+2,y+i,1,1,'#b9824c')}[1513,1524].forEach(function(p){R(g,p-1,543,5,12,O);R(g,p,544,3,10,GOLD);R(g,p,544,1,10,'#fbe7a0')});R(g,1517,547,7,4,O);R(g,1517,548,7,2,GOLD);R(g,1504,560,32,17,O);R(g,1505,561,30,15,'#e9dcb6');klein(g,T('sarg1'),1520.5,563,'#3a2414');klein(g,T('sarg2'),1520.5,570,'#b0281c');R(g,1528,585,2,5,GOLD);return}
 // offen: innen dunkel, ein Schild „Next“ schiebt sich vor, der Deckel steht nach links
 if(z===2){R(g,1510,559,20,10,O);R(g,1511,560,18,8,'#e9dcb6');klein(g,T('sarg3'),1520.5,562,'#b0281c');R(g,1520,569,2,26,'#8a6034');for(i=0;i<4;i++)R(g,1517,581+i*3,7,2,'#e8e0c8')}
 for(i=3;i<76;i++){q=b(i);var d=z===2?6:11;R(g,1520-q,y+i,d,1,O);R(g,1520-q+1,y+i,d-2,1,i%19===0?'#6b4424':'#9a6638')}}
function glockenbock(g){R(g,1438,470,5,30,O);R(g,1439,470,3,30,'#7d5834');R(g,1437,466,25,5,O);R(g,1438,467,23,3,'#a07844');R(g,1438,467,23,1,'#c89a5a');linie(g,1442,478,1448,471,'#7a5630',2)}
function glocke(g){var P=[3,5,6,6,7,7,7,8,8,8,9,10,11],y;R(g,-2,-2,5,5,O);R(g,-1,-1,3,3,'#8f9096');for(y=0;y<P.length;y++){var b=P[y];R(g,-b-1,3+y,2*b+3,1,O);R(g,-b,3+y,2*b+1,1,y>10?'#b08428':GOLD);R(g,-b+1,3+y,2,1,'#fbe7a0');R(g,b-2,3+y,3,1,'#8a6418')}R(g,-9,16,19,1,O);R(g,2,8,5,4,'#3d2413');R(g,3,9,3,2,'#74482a');[[3,3],[4,5],[3,7]].forEach(function(p){R(g,p[0],p[1],1,2,O)})}
// Schild unter dem Tor, s = Schiefe in Punkten auf ganzer Breite (hängt links fest)
function motto(g,s){var c=w.leinwand(92,18),q=c.getContext('2d');brett(q,1,1,90,16,'#2f6a66',43);klein(q,T('motto1'),46,3,'#fff0c0');klein(q,T('motto2'),46,10,'#ffc870');for(var i=0;i<92;i+=2){var d=Math.round(s*i/91);if(i===8||i===82)R(g,1351+i,521,2,8+d,'#9aa0a2');g.drawImage(c,i,0,2,18,1351+i,527+d,2,18)}c.width=0}
// Fußmatte (Boden)
function matte(g){var i;R(g,1371,613,53,17,O);R(g,1372,614,51,15,'#8a5a34');for(i=0;i<60;i++)R(g,1372+hs(i)*48,614+hs(i*3)*14,3,1,i&1?'#a87444':'#6e4526');for(i=0;i<9;i++){R(g,1368,614+i*2-(i>7?1:0),3,1,'#b98a52');R(g,1424,614+i*2-(i>7?1:0),3,1,'#b98a52')}klein(g,T('matte1'),CX+.5,616,'#f6e2b0');klein(g,T('matte2'),CX+.5,623,'#f6e2b0')}

// ══════ Strichliste von unten mitlesen ══════
var ZAHL=null,ANFANG={p:214,g:9};
function mitlesen(){var K=root.L4KELLER,M=K&&K.malen;if(!M||!M.strichliste||M.strichliste.gb5)return;var alt=M.strichliste;M.strichliste=function(){return ZAHL=alt.apply(this,arguments)};M.strichliste.gb5=true}
function zahlen(){mitlesen();return ZAHL||ANFANG}

// ══════ Ablauf der Bewegungen ══════ nur aus der Uhr gerechnet, keine zwei gleich lang
var RP=6.7;
function rums(t){t+=2;var n=Math.floor(t/RP),u=t-n*RP-(hs(n*5+1)*1.6);if(u<0){n--;u=t-n*RP-(hs(n*5+1)*1.6)}return{n:n,u:u,sandale:n%2===0,stark:.7+.5*hs(n*3)}}
function wink(t){return -Math.PI/2+.12+.5*Math.sin(t*3.1)*(.75+.25*Math.sin(t*.37))}
var AP=19;
function abfall(t){var u=(t+9)%AP;return u<4.2?u:-1}                                    // Sekunden seit dem Abfallen, −1 = Arm ist dran
var PT={};function teilVon(id){var A=G.teile();for(var i=0;i<A.length;i++)if(A[i].id==='gb5-'+id)return A[i];return null}
function laeuft(id){var p=PT[id]||(PT[id]=teilVon(id));return !!p&&p.zu===2}      // der Verwalter bewegt es gerade (in der Übersicht nie: dort winkt der Arm immer)
// Achtung: L4 rundet die Zeit eines Teils auf seinen Takt ab. Ein Teil bleibt darum nach seinem Einsatz noch 0,7 s wach, sonst spränge es im langsamen Takt in den Einsatz zurück.
function ruht(id,an,f,r){var p=PT[id]||(PT[id]=teilVon(id)),q=an?f:r||1.5;if(p&&p.fps!==q)p.fps=q}

function leben(h){H=h;var N=11,AR={x:1418,y:372,w:80,h:80},ar=null,mv=null,mr=null,mo=null,fl=null,gl=null,sa=null,st=null,hg=null,vi=null,tu=null,pu=null,sn='',i;
 h.bau(function(){mv=h.blatt(TOR.w,TOR.h);mv.getContext('2d').drawImage(FS,X-TOR.x,Y-TOR.y);mr=RS;FS.width=0;FS=RS=null;ar=h.blatt(AR.w*N,AR.h)});
 for(i=0;i<N;i++)(function(i){h.bau(function(){var g=ar.getContext('2d');g.save();g.beginPath();g.rect(i*AR.w,0,AR.w,AR.h);g.clip();g.translate(i*AR.w-AR.x,-AR.y);winkArm(g,-Math.PI/2+.12+(i/(N-1)-.5)*1);g.restore()})})(i);
 h.bau(function(){hg=h.blatt(34,64);var g=hg.getContext('2d');schlauch(g,{x:17,y:9},{x:19,y:28},7);schlauch(g,{x:19,y:28},{x:16,y:44},6);R(g,15,24,8,8,TUERKIS);hand(g,{x:16,y:45},1.6);for(var k=0;k<7;k++)linie(g,17,7,11+k*2,1+(k&1),STROH[k&3],1)});
 for(i=0;i<7;i++)(function(k){h.bau(function(){if(!mo)mo=h.blatt(92*7,34);var g=mo.getContext('2d');g.save();g.beginPath();g.rect(k*92,0,92,34);g.clip();g.translate(k*92-1351,-521);motto(g,(k-3)*3);g.restore()})})(i);
 h.bau(function(){fl=h.blatt(20*4,26);var g=fl.getContext('2d');for(var f=0;f<4;f++){var cx=f*20+10,by=24,hh=12+[0,3,1,-2][f],sw=[0,1,-1,0][f];for(var r=3;r>=1;r--)al(g,.1,function(){oval(g,cx,by-7,3+r*2,4+r*3,'#ffaa46')});R(g,cx-3,by-5,7,5,'#b23c12');R(g,cx-2+sw,by-hh+3,5,hh-5,'#e0661c');R(g,cx-1+sw,by-hh,3,4,'#e0661c');R(g,cx-1,by-6,3,5,'#f6c24a');R(g,cx+sw,by-hh+4,1,4,'#fbe7a0')}});
 h.bau(function(){gl=h.blatt(32*9,28);var roh=w.leinwand(48,48),q=roh.getContext('2d'),g=gl.getContext('2d');g.imageSmoothingEnabled=false;q.translate(24,24);glocke(q);for(var k=0;k<9;k++){g.save();g.beginPath();g.rect(k*32,0,32,28);g.clip();g.translate(k*32+16,4);g.rotate((k-4)*9*Math.PI/180);g.drawImage(roh,-24,-24);g.restore()}roh.width=0});
 h.bau(function(){sa=h.blatt(32*2,82);var g=sa.getContext('2d');for(var k=0;k<2;k++){g.save();g.beginPath();g.rect(k*32,0,32,82);g.clip();g.translate(k*32-1504,-531);sarg(g,k+1);g.restore()}});
 h.bau(function(){st=h.blatt(20,16);vi=h.blatt(36*2,20);var g=vi.getContext('2d');for(var k=0;k<2;k++){g.save();g.beginPath();g.rect(k*36,0,36,20);g.clip();g.translate(k*36-1380,-397);visier(g,k+1);g.restore()}});
 h.bau(function(){pu=h.blatt(24*3,24);var g=pu.getContext('2d');for(var k=0;k<3;k++){var r=5+k*3;oval(g,k*24+12,12,r,r*.8,'#b7a27c');oval(g,k*24+11,11,r*.7,r*.55,'#d6c39a');for(var j=0;j<8;j++)R(g,k*24+12+(hs(j+k)-.5)*r*2,12+(hs(j*3+k)-.5)*r*1.6,1,1,'#8a7656')}});
 h.bau(function(){
  // großes Merkmal: der winkende Arm. In der Übersicht winkt er immer, nah fällt er ab und zu ab
  h.teil({id:'arm',gross:true,rang:0,fps:12,rect:AR,male:function(g,t){var fern=!laeuft('seilarm'),u=fern?-1:abfall(t);ruht('arm',!fern,15,4);if(u>=0)return;var k=Math.round(((wink(t)+Math.PI/2-.12)+.5)*(N-1));g.drawImage(ar,Math.max(0,Math.min(N-1,k))*AR.w,0,AR.w,AR.h,AR.x,AR.y,AR.w,AR.h)}});
  h.teil({id:'seilarm',rang:0,fps:18,rect:{x:1412,y:426,w:44,h:106},male:function(g,t){var u=abfall(t);ruht('seilarm',(t+9)%AP<5.2||(t+9)%AP>AP-.8,15);if(u<0||!laeuft('seilarm'))return;var y,a=0;if(u<.3)y=u*u*320;else if(u<3.5){var v=u-.3;y=29+9*Math.exp(-v*1.9)*Math.cos(v*11);a=5*Math.exp(-v*.5)*Math.sin(v*3.4)}else y=29*Math.max(0,1-(u-3.5)/.13)-(u>3.63?4*Math.exp(-(u-3.63)*7)*Math.cos((u-3.63)*30):0);
    for(var i=0;i<y;i++)R(g,SCH.x+a*i/Math.max(1,y),SCH.y+i,2,1,i&1?'#cdb27a':'#7a6236');g.drawImage(hg,Math.round(SCH.x-16+a),Math.round(SCH.y-8+Math.max(-2,y)))}});
  // Tor: Raum, Licht aus der Tiefe beim Rums, Mauer davor, Schild hüpft
  h.teil({id:'tor',rang:0,fps:12,rect:{x:TOR.x,y:TOR.y-1,w:TOR.w,h:TOR.h+1},male:function(g,t){var r=rums(t),u=r.u,na=h.nacht(),s=u<4?r.stark*3.4*Math.exp(-u*1.1)*Math.cos(u*8.5):0;ruht('tor',u<3.8||u>RP-2.4,12,na?3:1.5);g.drawImage(mr,TOR.x,TOR.y);
    if(na){g.fillStyle='rgba(6,4,14,.4)';g.fillRect(TOR.x,TOR.y,TOR.w,TOR.h)}
    if(u<.5){g.globalAlpha=(1-u*2)*.55;oval(g,CX,584,15,24,'#ff9a3a');oval(g,CX,588,10,16,'#ffd98a');g.globalAlpha=1}else if(na){g.globalAlpha=.2+.05*Math.sin(t*5);oval(g,CX,584,14,22,'#ff9a3a');g.globalAlpha=1}
    g.drawImage(mv,TOR.x,TOR.y);var k=Math.max(0,Math.min(6,Math.round(s)+3));g.drawImage(mo,k*92,0,92,34,1351,521,92,34)}});
  // Staub schießt die Treppe herauf und fällt vor dem Tor zu Boden
  h.teil({id:'staub',rang:1,fps:16,rect:{x:1336,y:548,w:122,h:80},male:function(g,t){var r=rums(t),u=r.u;ruht('staub',u<2.6||u>RP-2.4,15);if(u>1.8)return;for(var i=0;i<14;i++){var v=u-i*.03;if(v<=0)continue;var d=(hs(i*3+r.n)-.5)*2,e=1-Math.exp(-v*3.2),x=CX+d*50*e*r.stark*.8,y=590-20*e*hs(i*7)+16*e+v*5,k=Math.min(2,v*2.6|0);g.globalAlpha=Math.max(0,.95-v*.54);g.drawImage(pu,k*24,0,24,24,Math.round(Math.max(1348,Math.min(1446,x))-12),Math.round(Math.max(560,Math.min(615,y))-12),24,24)}g.globalAlpha=1}});
  // Eine Sandale flieht in drei Sprüngen, dann strafft sich das Seil und holt sie zurück. Kündigen geht nicht
  h.teil({id:'sandale',rang:1,fps:16,rect:{x:1392,y:570,w:82,h:62},male:function(g,t){var r=rums(t),u=r.u-.1,an=r.sandale&&u>0&&u<4.6;ruht('sandale',an||r.u>RP-2.4||u<.2,16);if(!an)return;var x,y,b=621;if(u<.5){x=CX+u*62;y=594-Math.sin(u*2*Math.PI*.5)*22+u*54}else if(u<1.7){var v=(u-.5)/.4,q=v%1;x=1428+v*9;y=b-Math.sin(q*Math.PI)*7}else if(u<3.6){x=1455+(u>2.6?Math.sin(u*38)*1:0);y=b}else{v=(u-3.6)/.28;if(v>1)return;x=1455-58*v;y=b-28*v-Math.sin(v*Math.PI)*12}
    var sl=u<2.4?9:u<3.6?2:0;for(var i=0;i<=20;i++){var z=i/20;R(g,CX+(x-CX)*z,Math.min(628,597+(y-597)*z+Math.sin(z*Math.PI)*sl),3,2,i&1?'#ecd49a':'#6a5228')}
    x=Math.round(x);y=Math.round(y);R(g,x-1,y-2,15,5,O);R(g,x,y-1,13,3,'#8a5a34');R(g,x,y-1,13,1,'#c08850');linie(g,x+3,y-2,x+6,y-6,'#5a3018',1);linie(g,x+10,y-2,x+7,y-6,'#5a3018',1)}});
  h.teil({id:'fackeln',rang:0,fps:9,rect:{x:1321,y:529,w:20,h:26},male:function(g,t){g.drawImage(fl,[0,1,2,1,3,0,2,3][Math.floor(t*9)&7]*20,0,20,26,1321,530,20,26)}});
  h.teil({id:'fackel2',rang:0,fps:8,rect:{x:1454,y:529,w:20,h:26},male:function(g,t){g.drawImage(fl,[2,0,3,1,0,2,1,3][Math.floor(t*8)&7]*20,0,20,26,1454,530,20,26)}});
  // Glocke mit Sandale am Seil, schwingt nach jedem Rums
  h.teil({id:'glocke',rang:1,fps:14,rect:{x:1436,y:467,w:32,h:32},male:function(g,t){var r=rums(t),u=r.u,a=u<5?3.8*r.stark*Math.exp(-u*.75)*Math.sin(u*7.5):0,f=abfall(t);if(f>.25&&f<2.4)a=3*Math.exp(-(f-.25)*1.4)*Math.sin((f-.25)*9);ruht('glocke',u<4.2||u>RP-2.4||f>=0,14);var k=Math.max(0,Math.min(8,Math.round(a)+4)),kx=1452+Math.round(a*-1.3);R(g,kx-1,488,3,5,O);R(g,kx,488,1,4,'#efe6cf');R(g,kx-1,491,3,2,'#efe6cf');g.drawImage(gl,k*32,0,32,28,1436,467,32,28);if(u<.35){R(g,1437,484,2,6,'#fbe7a0');R(g,1465,484,2,6,'#fbe7a0')}}});
  // Visier fällt beim Rums zu und wird langsam wieder hochgedrückt; nachts glühen die Augen
  h.teil({id:'visier',rang:1,fps:8,rect:{x:1379,y:396,w:38,h:22},male:function(g,t){var r=rums(t),u=r.u,na=h.nacht();ruht('visier',u<4||u>RP-2.4,10);if(na){var p=.7+.3*Math.sin(t*1.7);al(g,p,function(){[1390,1405].forEach(function(x){al(g,.35,function(){oval(g,x,407,6,6,'#ff5a20')});oval(g,x,407,4,4,'#ff6a20');oval(g,x,407,2,2,'#ffe08a')})})}
    if(r.n%3===1)return;if(u<2)g.drawImage(vi,36,0,36,20,1380,397,36,20);else if(u<2.8||u<3.2&&(u*12&1))g.drawImage(vi,0,0,36,20,1380,397,36,20)}});
  // Ein Pfeil kommt geflogen, zittert nach, fällt später heraus
  h.teil({id:'pfeil',rang:1,fps:18,rect:{x:1330,y:376,w:62,h:102},male:function(g,t){var P=9.4,n=Math.floor((t+4)/P),u=t+4-n*P,zx=1380+hs(n)*6,zy=434+hs(n*3)*4,a=-2.35;ruht('pfeil',u<1.6||u>7.4,18);if(u<.16){var v=1-u/.16;pfeil(g,zx-26*v,zy-26*v,a,24,'#efe6cc')}else if(u<7.8){v=u-.16;pfeil(g,zx,zy,a+(v<1.2?.22*Math.exp(-v*3.6)*Math.sin(v*46):0),24,n&1?ROT:'#efe6cc');if(v<.5)for(var i=0;i<6;i++)R(g,zx-2+(hs(i+n)-.6)*46*v,zy-(hs(i*3)*26)*v+70*v*v,2,1,STROH[i&3])}
    else if(u<8.4){v=(u-7.8)/.6;pfeil(g,zx-14*v,zy+24*v*v,a+v*.7,17,n&1?ROT:'#efe6cc')}}});
  // Kündigungssarg: Deckel geht auf, „Next“
  h.teil({id:'sarg',rang:1,fps:8,rect:{x:1504,y:531,w:32,h:82},male:function(g,t){var u=(t+5)%13.3;ruht('sarg',u<3.9||u>12.5,8);var k=u<.2?0:u<2.8?1:u<3?0:-1;if(k>=0)g.drawImage(sa,k*32,0,32,82,1504,531,32,82)}});
  // Strichliste: dieselben Zahlen wie unten
  h.teil({id:'strich',rang:1,fps:.5,rect:{x:1515,y:506,w:20,h:18},male:function(g){var z=zahlen(),k=z.p+':'+z.g;if(k!==sn){sn=k;var q=st.getContext('2d');q.clearRect(0,0,20,16);klein(q,T('zahl',{n:z.p}),17-w.kleinB(z.p),1,'#fff0c0','left');klein(q,T('zahl',{n:z.g}),17-w.kleinB(z.g),10,'#f0907a','left')}g.drawImage(st,1515,507)}});
  h.teil({id:'offen',rang:1,fps:4,rect:{x:1288,y:482,w:70,h:28},male:function(g,t){var na=h.nacht();ruht('offen',na,6,.5);if(!na)return;al(g,.28,function(){R(g,1289,484,68,24,'#ffc860')});nachtschild(g,(t%5.3)<.3||(t%7.1)<.15?2:1);for(var i=0;i<15;i++)[486,503].forEach(function(y,k){R(g,1294+i*4,y,2,2,(i+k+(t*3|0))%3?'#ffd860':'#8a5a20')})}});
  // Fass: es blubbert; das Etikett wird ab und zu ehrlich
  h.teil({id:'fass',rang:2,fps:6,rect:{x:1292,y:568,w:32,h:36},male:function(g,t){for(var i=0;i<3;i++){var u=(t*.9+i*.37)%1.3;if(u<1){var x=1300+i*7;R(g,x-1,580-u*3,4,3,O);R(g,x,580-u*3,2,2,u>.85?'#efe6cc':'#c4cc78')}}al(g,.5,function(){for(i=0;i<3;i++){u=(t*.5+i*.33)%1;R(g,1303+i*4+Math.sin(u*6+i)*2,579-u*10,1,2,'#b8c870')}});if((t%11)>8.2){R(g,1293,591,30,7,'#e9dcb6');klein(g,T('protein2').split(' ')[(t%11)>9.6?1:0],1308.5,592,'#b0281c')}}});
  h.teil({id:'stroh',rang:2,fps:9,rect:{x:1366,y:484,w:66,h:20},male:function(g,t){for(var i=0;i<5;i++){var u=((t*.42+hs(i*3))%1);R(g,1372+hs(i*7+Math.floor(t*.42+hs(i*3)))*52+Math.sin(u*9+i)*3,485+u*17,3,1,STROH[i&1])}}});
 })}

G.melde({id:'training-cellar',masse:MASSE,raum:RAUM,vorn:VORN,leben:leben,schilder:['name','motto2','vertrag3','tafel2','brust2','offen2','strich2','tuch3','protein2','mutter','sarg2','sarg3','regel2','koepfe','matte2','pfeil'],
 bilder:function(h){H=h;return[{id:'matte',x:1366,y:612,w:62,h:20,ebene:'boden',male:matte}]}});
root.L4KELLERHAUS={MASSE:MASSE,TOR:TOR,rums:rums,abfall:abfall,wink:wink,zahlen:zahlen,mitlesen:mitlesen,ANFANG:ANFANG};      // Tests und Werkzeuge
})(typeof self!=='undefined'?self:this);
