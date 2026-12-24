// WAS DIE DATEI TUT: Kampfplatz „Fighting Pit“ (KP1, KAMPFPLATZ_FAHRPLAN.md): ein Loch, für das jemand Eintritt nimmt. Erst Keller, dann Grab, geplant war ein Brunnen.
// Vier schiefe Bohlenwände mit Balken in den Ecken, Leiter statt Tor, feuchte Erde mit Sägemehl. Läuft nur im Hintergrundkern (Gerüst: kampfplatz.js).
// Aufbau: ein Punktpuffer Z (1 Punkt = 1 Feldpunkt), der Boden ist ein Höhenbild mit Licht von links oben. Spuren und Mulden drücken das Höhenbild ein und bekommen so von selbst Schatten.
// Bewegte Teile (teil): Ausschnitt ohne das Teil merken, jedes Bild = Ausschnitt + Teil. Bild 0 ist die Ruhelage und steht auch im Grundbild, darum springt nichts.
(function(){'use strict';
var H,S,Z,hs,rau,TEILE=[],SPERRE=[],OBEN=-260,BR=2080,HO=1940;

// ── Farben ──
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(1,2),16),parseInt(s.substr(3,2),16),parseInt(s.substr(5,2),16))}
function R(s){return s.split(' ').map(function(x){return hex('#'+x)})}   // Farbreihe dunkel → hell
var C={
 holz:R('1d130d 2c1d13 3f2a1b 543824 6b4a2f 82603d 9a764d b18e61 c7a97a'),
 grau:R('1a1613 2a2420 3d352e 53493e 6a5e50 827563 9a8c77 b0a28c c5b8a2'),
 rot:R('1c0f0b 301912 48261a 613423 7b462e 935a3b a8704b ba8860 cba27c'),
 rinde:R('17110d 251b14 36281d 4a3828 5f4935 755c44 8b7156 a1886a b69e80'),
 palme:R('2a1d12 3e2c1b 564026 6f5434 896a43 a18155 b69769 c8ad80 d9c49b'),
 stein:R('24221f 383530 4e4a44 66615a 7d7870 958f86 aaa49a beb8ad d3cdc1'),
 lehm:R('3a2516 53361f 6e4a2b 896039 a27748 b78d5b c9a372 d9b98b e7cfa6'),
 eisen:R('161615 252524 383837 4f504e 686966 83847f a1a29b c2c2b9'),
 knochen:R('4a3f30 6d5f49 8f7f64 ad9d7f c8b999 ddd1b4 eee6d0'),
 ton:R('2e160e 47241a 633526 7d4833 965d43 ad7657 c3926f'),
 sack:R('33281a 4b3c27 655236 806a48 9a835c b39c73 cbb58c'),
 seil:R('2e2215 4a3823 6b5333 8d7147 ab8e5e c5aa79'),
 rotstoff:R('3f0c0b 641311 8a1d18 ac2a20 c43c2c d6573f'),
 weiss:R('6f6452 948770 b5a88d d0c4a8 e4dabf f2ebd6'),
 gelb:R('4a3610 6d5118 927022 b48f30 cfab47 e0c268'),
 blatt:R('0e1a0c 172a12 213d19 2f5421 40702b 568b38 74a54b'),
 nadel:R('0a1510 10221a 183226 224533 2f5a42 3f7054'),
 mehl:R('59452f 6e573d 82694b 957b59 a78c67 bba17b'),
 fleck:R('261911 31211a 3d2a20 483227 543b2e 614637 6e5242 7b5f4d'),
 pfuetze:R('1c1a1a 26262a 33373d 454d55 5e6a72')};
var STIL={
 stein:{erde:R('2c211a 3a2c23 49382b 584435 675040 755d4b 836a56 927964'),aussen:R('2f271b 43372a 57483a 6a5946 7d6a54 8f7b63 a18d74'),gras:R('1b2c12 263e18 335220 43682b 557d37 6b9247'),grasMenge:.62,bohle:['holz','holz','grau','rot'],hellBohle:.5,dach:['rotstoff','weiss'],pfosten:'stein'},
 lehm:{erde:R('35241a 453023 563d2c 674a36 775741 87654c 977459 a78468'),aussen:R('5a4028 745435 8d6a45 a38057 b6946a c7a87e d6bb94'),gras:R('5b4a22 74602e 8d773c a48e4e b8a363'),grasMenge:.2,bohle:['palme','palme','grau'],hellBohle:.45,dach:['gelb','rot'],pfosten:'palme'},
 holz:{erde:R('241d17 312720 3f3329 4e4033 5d4d3e 6b5a49 7a6856 897764'),aussen:R('231b13 33281c 453726 574632 6a563f 7c674d 8f795d'),gras:R('15240f 1f3516 2b481e 395c28 4b7134'),grasMenge:.55,bohle:['rinde','rinde','holz'],hellBohle:.5,dach:['gelb','gelb'],pfosten:'rinde'}};

// ── Punkte ──
function puffer(x,y,b,h){return{x:x,y:y,b:b,h:h,d:new Uint32Array(b*h)}}
function P(x,y,c){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function dunkel(x,y,f){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x,c=Z.d[o];if(c)Z.d[o]=pack(Math.min(255,(c&255)*f)|0,Math.min(255,(c>>8&255)*f)|0,Math.min(255,(c>>16&255)*f)|0)}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.55);return r[i<0?0:i>=n?n-1:i]}
function kasten(x,y,b,h,c){for(var j=0;j<h;j++)for(var i=0;i<b;i++)P(x+i,y+j,c)}
function schattenOval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var q=Math.pow((x-cx)/rx,2)+Math.pow((y-cy)/ry,2);if(q<.7||(q<1&&hs(x>>1,y>>1,5)>(q-.7)/.3))dunkel(x,y,f)}}
// Streifen von A nach B: ruft f(x,y,s,t,L) für jeden Punkt; s längs, t quer
function strecke(ax,ay,bx,by,w,f){var L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,x0=Math.floor(Math.min(ax,bx)-Math.abs(dy)*m)-1,x1=Math.ceil(Math.max(ax,bx)+Math.abs(dy)*m)+1,y0=Math.floor(Math.min(ay,by)-Math.abs(dx)*m)-1,y1=Math.ceil(Math.max(ay,by)+Math.abs(dx)*m)+1;
 x0=Math.max(x0,Z.x);y0=Math.max(y0,Z.y);x1=Math.min(x1,Z.x+Z.b-1);y1=Math.min(y1,Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
function schatten(ax,ay,bx,by,w,f){strecke(ax,ay,bx,by,w,function(x,y,s,t){var r=w/2-Math.abs(t);if(r>4||hs(x>>1,y>>1,6)<r/4)dunkel(x,y,f)})}
// Brett oder Balken. o: r Farbreihe, v Helligkeit, k Seed, rund (Stamm), zack (ausgefranste Enden), nagel [s…], nass (Punkte vom Ende B her dunkler), spitz
function brett(ax,ay,bx,by,w,o){var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),mas=o.ruhig||1,v0=o.v==null?.5:o.v,z=o.zack||0,ast=L>70?[[hs(k,1,3)*L,(hs(k,2,3)-.5)*w*.6],[hs(k,3,3)*L,(hs(k,4,3)-.5)*w*.6]]:[];
 strecke(ax,ay,bx,by,w,function(x,y,s,t){var a=Math.abs(t),h=w/2,sg=t<0?-1:1;
  if(z){if(s<hs(Math.floor(t/4),k,8)*z||L-s<hs(Math.floor(t/4),k,9)*z)return}
  if(o.spitz&&s<(a/h)*o.spitz)return;
  if(h-a<1&&hs(s>>3,k,sg+4)<.3)return;
  var v=v0+(rau(s/44,t/3.1,k+11)-.5)*.36*mas+(rau(s/90,t/9,k+12)-.5)*.16;
  if(rau(s/75,t/1.7,k+13)>.74)v-=.13*mas;
  if(o.rund)v+=lit*sg*(a/h)*.3-Math.pow(a/h,3)*.1;
  for(var i=0;i<ast.length;i++){var d=Math.hypot((s-ast[i][0])/2,t-ast[i][1]);if(d<3)v-=.28*mas;else if(d<5.5)v+=.07}
  if(h-a<2.2)v+=lit*sg*.17;if(h-a<1.1&&lit*sg<0)v-=.22;if(o.rahmen&&(h-a<2||s<5||L-s<5))v=(s<5||L-s<5)&&h-a>=2?v-.12:lit*sg>0?.3:.08;
  if(s<3&&!o.rund)v+=.16;
  if(o.nass){var q=(L-s)/o.nass;if(q<1)v-=(1-q)*(.2+.12*rau(x/9,y/14,k+15))}
  P(x,y,T(o.r,v,x,y))});
 if(o.nagel)o.nagel.forEach(function(s,i){var x=ax+(bx-ax)*s/L,y=ay+(by-ay)*s/L,m=(hs(k,i,31)-.5)*w*.4;nagel(x+nx*m,y+ny*m)})}
function nagel(x,y){x=Math.floor(x);y=Math.floor(y);kasten(x,y,3,3,C.eisen[2]);P(x,y,C.eisen[6]);P(x+1,y,C.eisen[5]);P(x,y+1,C.eisen[4]);dunkel(x+1,y+3,.6);dunkel(x+2,y+3,.6);dunkel(x+1,y+4,.75)}
// Runder, unregelmäßiger Körper: Stein, Sack, Schädel, Krug
function klumpen(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.25:o.rau;for(var y=Math.floor(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=Math.floor(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;
  var l=(o.v==null?.5:o.v)-u*.2-v*.27+Math.sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.24:.02);P(x,y,T(r,l,x,y))}}
function seil(ax,ay,bx,by,haeng,w){var n=Math.ceil(Math.hypot(bx-ax,by-ay)+haeng);w=w||4;for(var i=0;i<=n;i++){var q=i/n,x=ax+(bx-ax)*q,y=ay+(by-ay)*q+Math.sin(q*Math.PI)*haeng;for(var j=0;j<w;j++)P(x+(Math.abs(bx-ax)<Math.abs(by-ay)?j:0),y+(Math.abs(bx-ax)<Math.abs(by-ay)?0:j),C.seil[Math.max(0,Math.min(5,(((i>>1)+j)%4<2?4:2)-(j===w-1?1:0)))])}}

// ── Schrift: Pixelschrift als harte Punkte, k = Größe eines Schriftpunkts, schief = Steigung ──
var LETTER={};
function wortbild(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(s.length*8+8,20),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,s,2,1,16,'#000','left');var b=Math.ceil(g.measureText(s).width),d=g.getImageData(0,0,c.width,20).data,p=[];for(var y=0;y<20;y++)for(var x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>110)p.push(x-2,y-1);return LETTER[s]={b:b,p:p}}
function text(s,cx,y,k,c,schief,alt){var w=wortbild(s),x0=Math.round(cx-w.b*k/2);for(var i=0;i<w.p.length;i+=2){var x=w.p[i],yy=w.p[i+1];if(alt&&hs(x,yy,s.length)<alt)continue;kasten(x0+x*k,Math.round(y+yy*k+(x*k-w.b*k/2)*(schief||0)),k,k,c)}}
// Schild aus Brettern: Mitte cx, oben y; zeilen [[Text,Größe]…]
function schild(cx,y,b,h,zeilen,o){o=o||{};var n=o.n||Math.max(1,Math.round(h/30)),f=o.schief||0,k=o.k||9,r=o.r||C.holz;
 schatten(cx-b/2+7,y+h/2+8-f*b/2,cx+b/2+7,y+h/2+8+f*b/2,h,.55);
 for(var i=0;i<n;i++){var yy=y+(i+.5)*h/n,a=(hs(k,i,51)-.5)*10,e=(hs(k,i,52)-.5)*10;brett(cx-b/2+a,yy-f*b/2,cx+b/2+e,yy+f*b/2,h/n-1,{r:r,v:o.v||.76,k:k+i*7,zack:4,ruhig:.4,rahmen:1,nagel:[9,b-12]})}
 var hh=zeilen.reduce(function(s,z){return s+(z[2]||z[1]*13)},0),t=y+(h-hh)/2;zeilen.forEach(function(z){text(z[0],cx,t-z[1]*2,z[1],o.c||hex('#1a0e08'),f,o.alt||0);t+=z[2]||z[1]*13})}

// ── Grundriss: vier schiefe Kanten. rand = Oberkante, fuss = Fuß der Wand ──
var form;
function rand(x){return 40-12*(x-150)/1775+7*Math.sin(x/290+form)+4*Math.sin(x/97)}
function fuss(x){return 233+13*(x-215)/1640+4*Math.sin(x/240+form*2)}
function randL(y){return 150-195*(y-40)/1290+4*Math.sin(y/120+form)}
function fussL(y){return 212-180*(y-232)/1098+4*Math.sin(y/170)}
function randR(y){return 1925+207*(y-28)/1302+4*Math.sin(y/140+form)}
function fussR(y){return 1862+200*(y-246)/1084+4*Math.sin(y/190)}
function drin(x,y){return y>fuss(x)-6&&x>fussL(y)-6&&x<fussR(y)+6&&y<1336}

// ── Boden: Höhenbild in 2er-Punkten, dazu Sägemehl, alte Flecken, Nässe ──
var GB=BR/2,GH=HO/2,hoch,mehl,fleck,nass;
// Grobes Rauschen aus einer Tabelle (Stützpunkt je 8 Feldpunkte), viermal so schnell wie rau je Punkt
function netz(sx,sy,k){var B=GB/4+2|0,Z8=GH/4+2|0,t=new Float32Array(B*Z8),i,j;for(j=0;j<Z8;j++)for(i=0;i<B;i++)t[j*B+i]=rau(i*8/sx,(j*8+OBEN)/sy,k);return function(i,j){var a=i>>2,b=j>>2,u=(i&3)/4,v=(j&3)/4,o=b*B+a;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function gx(x){return Math.round(x/2)}function gy(y){return Math.round((y-OBEN)/2)}
function druck(x,y,rx,ry,w,tief,wulst){var c=Math.cos(w),s=Math.sin(w),m=Math.max(rx,ry)*1.5+2;for(var j=gy(y-m);j<=gy(y+m);j++)for(var i=gx(x-m);i<=gx(x+m);i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OBEN-y,a=(u*c+v*s)/rx,b=(v*c-u*s)/ry,q=a*a+b*b;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.35:wulst)*(1.9-q)}}
function streu(x,y,rx,ry,st,A){var ms=Math.min(38,rx*.8+4);for(var j=gy(y-ry*1.7);j<=gy(y+ry*1.7);j++)for(var i=gx(x-rx*1.7);i<=gx(x+rx*1.7);i++){if(i<0||j<0||i>=GB||j>=GH)continue;var X=i*2,Y=j*2+OBEN,u=(X-x)/rx,v=(Y-y)/ry,q=Math.sqrt(u*u+v*v)+(rau(X/ms,Y/ms*1.4,st*31+x|0)-.5)*.95+(rau(X/9,Y/7,3)-.5)*.35;if(q<1.35)A[j*GB+i]=Math.max(A[j*GB+i],Math.min(1,(1.35-q)*1.5)*st)}}
// Eine Spur Fußabdrücke von A nach B; bis = Anteil, nach dem sie einfach aufhört
function spur(ax,ay,bx,by,bogen,bis,k){var L=Math.hypot(bx-ax,by-ay),n=Math.floor(L/27);for(var i=0;i<n*bis;i++){var q=i/n,w=Math.atan2(by-ay,bx-ax)+Math.cos(q*Math.PI)*bogen/L*3,x=ax+(bx-ax)*q-Math.sin(w)*(Math.sin(q*Math.PI)*bogen+(i%2?8:-8)),y=ay+(by-ay)*q+Math.cos(w)*(Math.sin(q*Math.PI)*bogen+(i%2?6:-6)),d=4.2+hs(i,k,61)*1.6;druck(x,y,8.5,4.8,w,d,1.1);druck(x-Math.cos(w)*11,y-Math.sin(w)*10,4.4,4,w,d,.8)}}
function boden(){var GL=H.w.kp9;hoch=new Float32Array(GB*GH);mehl=new Float32Array(GB*GH);fleck=new Float32Array(GB*GH);nass=new Float32Array(GB*GH);var i,j,o=0,z=H.zufall(1),F=H.MASS.FELD,n1=netz(150,105,1),n2=netz(44,30,2);
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){var x=i*2,y=j*2+OBEN;hoch[o]=n1(i,j)*11+n2(i,j)*6+rau(x/15,y/10,3)*3.4+hs(i,j,4)*.7;if(GL&&drin(x,y))hoch[o]*=.12}
 if(!GL){
 // flache Klumpen und getretene Dellen, zur Mitte hin glatter
 for(i=0;i<900;i++){var a=z()*6.283,q=Math.pow(z(),.42)*1.12,px=F.cx+Math.cos(a)*F.rx*q,py=F.cy+Math.sin(a)*F.ry*q;druck(px,py,5+z()*13,3+z()*7,z()*.8-.4,(z()<.6?1:-1)*(1+z()*1.6)*(.5+q*.6),.2)}
 // Trittspuren: viele wollen zur Leiter, die meisten kommen nicht an
 [[700,900,1036,300,70,1],[1420,1000,1050,300,-90,1],[460,760,1010,320,-60,.55],[1640,800,1080,320,60,.45],[1060,1180,1046,320,40,.62],[860,1130,700,560,-50,.8],[1250,560,1560,980,60,1],[330,900,900,1060,50,.9],[1750,700,1300,1090,40,.8],[230,700,980,330,110,.7],[1180,900,1056,310,-30,1],[980,1240,560,700,60,.7],[1640,1130,1180,860,-40,.9]].forEach(function(s,k){spur(s[0]+z()*60-30,s[1]+z()*40-20,s[2],s[3],s[4],s[5],k)});
 // Schleifspur zur Verliererklappe
 for(i=0;i<=150;i++){q=i/150;px=1010-265*q+Math.sin(q*5)*36;py=820-555*q;druck(px-10,py,5,5,0,1.5,.22);druck(px+10,py,5,5,0,1.5,.22)}
 // Abdruck eines Zuschauers, der die Kante nicht beachtet hat
 [[424,300,11,11,0],[424,330,12,20,0],[398,313,19,5.5,.5],[451,313,19,5.5,-.6],[413,362,6,20,.22],[437,361,6,20,-.3]].forEach(function(d){druck(424+(d[0]-424)*1.15,300+(d[1]-300)*1.1,d[2]*1.25,d[3]*1.15,d[4],11,1.6)});
 }
 // Brunnenanfang und Rückgabegrube
 druck(1660,336,62,32,0,16,1);druck(300,1236,46,24,0,18,2.5);
 // Sägemehl über alten Flecken
 if(!GL){
 var stellen=[[800,640,96,50],[1300,770,130,58],[1000,1010,84,40],[540,930,110,36],[1570,560,84,40],[1100,460,66,30],[330,700,60,38],[1730,930,70,36],[770,1200,104,30],[1400,1150,90,34],[620,440,60,28]];
 stellen.forEach(function(s,k){var x=s[0]+z()*70-35,y=s[1]+z()*50-25,w=z()*6.283,dx=Math.cos(w)*s[2]*.55,dy=Math.sin(w)*s[3]*.6;
  // alter Fleck, daneben Spritzer
  streu(x,y,s[2]*.95,s[3],1,fleck);for(var n=0;n<9;n++){var e=z()*6.283,f=1.1+z()*.9;streu(x+Math.cos(e)*s[2]*f,y+Math.sin(e)*s[3]*f,5+z()*15,3+z()*8,1,fleck)}
  // nur zum Teil zugestreut, mit dem Fuß auseinandergeschoben
  if(k%4===3)return;for(n=0;n<4;n++){var g=.75-n*.13;streu(x+dx*(.4+n*.55)+z()*20-10,y+dy*(.4+n*.5)+z()*12-6,s[2]*g,s[3]*g,.62-n*.08,mehl)}});
 for(i=0;i<26;i++){a=z()*6.283;q=.3+z()*.68;streu(F.cx+Math.cos(a)*F.rx*q,F.cy+Math.sin(a)*F.ry*q,14+z()*30,7+z()*12,i%3?.42:.9,i%3?mehl:fleck)}
 }
 streu(1660,338,50,24,1,nass);streu(170,1010,58,56,1,nass);streu(1880,560,36,60,1,nass);streu(1500,300,70,16,.95,nass);streu(620,1290,120,20,.95,nass);
 malBoden()}
function dichte(x,y){Z.d[y*BR+x]=S.aussen[3]}
// KP9: glatter Boden ohne Tritte, Klumpen, Flecken und Risse; Pfützen, Brunnen und Kram am Rand bleiben
function malBoden(){var GL=H.w.kp9;for(var e=0;e<BR;e++){dichte(e,0);dichte(e,HO-1);dichte(e,1);dichte(e,HO-2)}for(e=0;e<HO;e++){dichte(0,e);dichte(BR-1,e);dichte(1,e);dichte(BR-2,e)}
 var E=S.erde,A=S.aussen,G=S.gras,F=H.MASS.FELD,m1=netz(70,50,21),m2=netz(58,36,22),m3=netz(210,150,25),m4=netz(31,22,26),m5=netz(40,30,27);for(var j=1;j<GH-1;j++)for(var i=1;i<GB-1;i++){var o=j*GB+i,x=i*2,y=j*2+OBEN,inn=drin(x,y),v,c,l=hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6;if(GL&&drin(x+2,y+2)!==drin(x-2,y-2))l=0;
  if(!inn){if(y>rand(x)+8&&y<1316&&x>randL(y)+4&&x<randR(y)-4)continue;var rd=y<700?Math.min(Math.abs(y-rand(x)),y>40?Math.min(Math.abs(x-randL(y)),Math.abs(x-randR(y))):999):Math.min(Math.abs(y-1340),Math.abs(x-randL(y)),Math.abs(x-randR(y)));
   v=.5+l*.05+(m1(i,j)-.5)*.35;c=T(A,v,x,y);var gr=m2(i,j)*.7+rau(x/12,y/8,23)*.3+Math.min(1,rd/150)*.34;if(gr>1.18-S.grasMenge*.6)c=T(G,.5+l*.045+(rau(x/3,y/7,24)-.5)*.7,x,y)}
  else{var u=(x-F.cx)/F.rx,w=(y-F.cy)/F.ry,q=u*u+w*w,k=.04+Math.min(1,q)*.02;v=.56+l*k+(m3(i,j)-.5)*(GL?.05:.3)+(m4(i,j)-.5)*(GL?0:.13);
   // Licht: linke und hintere Wand werfen Schatten, Ecken dunkler
   var dl=x-fussL(y),db=y-fuss(x),sl=66+m5(i,j)*16,sb=44+m5(j,i)*12;if(dl<sl)v-=.17;if(db<sb)v-=.17;if(dl<16||db<12||fussR(y)-x<14)v-=.12;if(q>1&&!GL)v-=.05;
   var fl=fleck[o]>.2+hs(i,j,30)*.3?Math.min(1,fleck[o]*1.3):0;
   if(nass[o]>.62){var gl=rau(x/34,y/7,32);c=T(C.pfuetze,.34+gl*.42+(gl>.72?.2:0),x,y)}else{if(nass[o]>.12)v-=.13*Math.min(1,nass[o]*2);
    var m=mehl[o],h=hs(i,j,33);if(m>.03&&nass[o]<.2&&m>.16+rau(x/7,y/4.4,35)*.42+h*.14)c=T(C.mehl,.45+l*.035+(rau(x/7,y/5,34)-.5)*.3+(h-.5)*.16-(dl<sl||db<sb?.17:0)-(1-m)*.12,x,y);else{c=fl?T(C.fleck,v-.04-fl*.1,x,y):T(E,v,x,y);if(GL){var kk=1+(H.korn(x,y)-1)*1.25;c=pack(Math.min(255,(c&255)*kk)|0,Math.min(255,(c>>8&255)*kk)|0,Math.min(255,(c>>16&255)*kk)|0)}if(m>.03&&h>.9)c=C.mehl[2]}}}
  P(x,y,c);P(x+1,y,c);P(x,y+1,c);P(x+1,y+1,c)}
 // feinster Punkt: Körner, Späne, Kiesel, Risse
 var z=H.zufall(2),n,X,Y;for(n=0;n<(GL?1500:9000);n++){X=z()*BR;Y=OBEN+z()*HO;if(!drin(X,Y))continue;if(z()<.5)dunkel(X,Y,.8);else dunkel(X,Y,1.17)}
 for(n=0;n<(GL?0:2600);n++){X=z()*BR;Y=250+z()*1060;if(!drin(X,Y))continue;o=gy(Y)*GB+gx(X);if(mehl[o]>.12){var hm=z()<.6;P(X,Y,C.mehl[hm?5:1]);P(X+1,Y,C.mehl[hm?5:1]);P(X+2,Y+(z()<.5?1:-1),C.mehl[hm?4:1]);if(z()<.3){P(X+3,Y,C.mehl[4]);P(X+3,Y+1,C.mehl[3])}}}
 for(n=0;n<(GL?0:230);n++){a=z()*6.283;q=Math.sqrt(.3+z()*.95);X=F.cx+Math.cos(a)*F.rx*q;Y=F.cy+Math.sin(a)*F.ry*q;if(!drin(X,Y))continue;var g=1.6+z()*3.2;schattenOval(X+1.5,Y+1.6,g+1.4,g*.8+1,.72);klumpen(X,Y,g,g*.72,n%4?S.erde:C.stein,{v:n%4?.8:.5,k:n,korn:.1})}
 var a;for(n=0;n<(GL?0:26);n++){a=z()*6.283;q=.62+z()*.4;X=F.cx+Math.cos(a)*F.rx*q;Y=F.cy+Math.sin(a)*F.ry*q;var r=z()*6.283;for(var t=0;t<18+z()*36;t++){r+=(z()-.5)*.9;X+=Math.cos(r)*1.6;Y+=Math.sin(r);if(drin(X,Y)){dunkel(X,Y,.66);dunkel(X+1,Y+1,1.12)}}}}

// ── Wände ──
function erdwand(){for(var x=0;x<BR;x+=1)for(var y=Math.floor(rand(x));y<fuss(x);y++){if(y>30&&(x<randL(y)||x>randR(y)))continue;var q=(y-rand(x))/195;P(x,y,T(S.erde,.34-q*.22+(rau(x/50,y/9,71)-.5)*.3+(rau(x/8,y/6,72)-.5)*.2,x,y))}
 for(y=40;y<1336;y++){var a,b;for(x=Math.floor(randL(y));x<fussL(y);x++)P(x,y,T(S.erde,.16+(rau(x/9,y/40,73)-.5)*.25,x,y));for(x=Math.floor(fussR(y));x<randR(y);x++)P(x,y,T(S.erde,.3+(rau(x/9,y/40,74)-.5)*.25,x,y))}}
function lehmziegel(){var n=0;for(var r=0;r<9;r++)for(var x=150-(r%2)*26;x<1920;x+=52,n++){var y=rand(x)+4+r*22,u=x+Math.min(0,0);if(hs(n,1,80)<.08||y>fuss(x)-14)continue;brett(u,y+10,u+49,y+10+(hs(n,2,80)-.5)*3,19,{r:C.lehm,v:.5-r*.025+(hs(n,3,80)-.5)*.16,k:n,zack:3})}}
var PF=[262,628,862,1386,1590,1842];
function hintenBohlen(){var u=0,n=0,zahl=36;while(u<1){var b=(.75+hs(n,1,90)*.55)/zahl,m=u+b/2,xo=150+1775*m,xu=212+1650*m,w=b*1712-2,art=S.bohle[Math.floor(hs(n,2,90)*S.bohle.length)],yo=rand(xo)-2-hs(n,3,90)*11,yu=fuss(xu)+2,fehlt=S.pfosten==='palme'&&hs(n,4,90)<.34;
  if(!fehlt){var schief=(hs(n,5,90)-.5)*9;if(hs(n,6,90)<.12)yo+=22+hs(n,7,90)*26;
   if(S.pfosten==='rinde')brett(xo+schief,yo-6,xu,yu,w+3,{r:C[art],v:.46+(hs(n,8,90)-.5)*.14,k:n*13,rund:1,spitz:art==='rinde'?16:0,nass:80});
   else brett(xo+schief,yo,xu,yu,w,{r:C[art],v:S.hellBohle+(hs(n,8,90)-.5)*.18,k:n*13,zack:5,nass:90,nagel:[58,L2(yo,yu)-46]})}
  u+=b;n++}
 function L2(a,b){return b-a}
 // Moos und Spritzer am Fuß
 for(var x=220;x<1860;x++){var h=rau(x/24,1,95)*26+rau(x/5,2,96)*10;for(var y=0;y<h;y++)if(hs(x>>1,y>>1,97)<.5-y/h*.45)P(x,fuss(x)-y,T(S.pfosten==='palme'?S.erde:C.blatt,.3+hs(x>>1,y,98)*.25,x,y))}}
function gurt(q,w,v){var x0=205,k=0;while(x0<1870){var l=260+hs(k,q*10|0,101)*160,x1=Math.min(1880,x0+l),f=function(x){return rand(x)+(fuss(x)-rand(x))*q};schatten(x0+5,f(x0)+w/2+5,x1+5,f(x1)+w/2+5,12,.55);brett(x0,f(x0),x1,f(x1),w,{r:C[S.pfosten==='rinde'?'rinde':'holz'],v:v,k:k*17+q*100|0,rund:S.pfosten!=='stein',zack:4,nagel:[14,l-16]});x0=x1-8;k++}}
function pfosten(x,k){var a=rand(x)-16,b=fuss(x)+9;schatten(x+20,a+20,x+20,b,22,.5);schattenOval(x+8,b,30,8,.6);
 if(S.pfosten==='stein'){for(var y=b,i=0;y>a;i++){var h=22+hs(k,i,110)*10,o=Math.max(a,y-h);brett(x-20+hs(k,i,111)*4,(y+o)/2,x+18+hs(k,i,112)*5,(y+o)/2,y-o-1,{r:C.stein,v:.56+(hs(k,i,113)-.5)*.2-(b-y<30?.1:0),k:k*20+i,zack:3});y=o}}
 else{brett(x+(hs(k,1,114)-.5)*12,a-8,x,b,34,{r:C[S.pfosten],v:.55,k:k*7,rund:1,nass:60});[.22,.72].forEach(function(q){for(var j=0;j<4;j++)seil(x-18,a+(b-a)*q+j*4,x+16,a+(b-a)*q+j*4+3,2,4)})}}
function seitenwand(li){var y=44,n=0;while(y<1330){var tief=(y-44)/1290,w=30+tief*24+hs(n,1,120)*12,m=y+w/2,yf=232+(m-44)*(1098/1290)+4,xr=li?randL(m):randR(m),xf=li?fussL(yf):fussR(yf),art=S.bohle[Math.floor(hs(n,2,li?121:122)*S.bohle.length)],vor=2+hs(n,3,121)*11,weg=hs(n,4,li?123:124);
  if(weg>(S.pfosten==='palme'?.22:.05))brett(xr+(li?-vor:vor),m,xf+(li?3:-3),yf,w-2,{r:C[art],v:(li?.33:.6)+(hs(n,5,125)-.5)*.14,k:n*11+(li?500:700),rund:S.pfosten==='rinde',zack:5,nass:34,nagel:S.pfosten==='rinde'?null:[22]});
  y+=w;n++}
 // Gurtbalken längs der Wand
 var f=function(m){var yf=232+(m-44)*(1098/1290),a=li?randL(m):randR(m),b=li?fussL(yf):fussR(yf);return[a+(b-a)*.58,m+(yf-m)*.58]},p=f(70);for(var i=0,m2=70;m2<1330;i++){var e=Math.min(1345,m2+330),q=f(e);schatten(p[0]+9,p[1]+4,q[0]+9,q[1]+4,20,.6);brett(p[0],p[1],q[0],q[1],18,{r:C[S.pfosten==='rinde'?'rinde':'holz'],v:li?.44:.62,k:i+(li?40:60),rund:1,nagel:[18,310]});p=q;m2=e}}
function eckbalken(ax,ay,bx,by,w,k,vorn){var d=70;schatten(ax+18,ay+d,bx+18,by+d,w+8,.62);brett(ax,ay,bx,by,w,{r:C[S.pfosten==='palme'?'palme':S.pfosten==='rinde'?'rinde':'holz'],v:.6,k:k,rund:1,nagel:[12,24]});[[ax,ay],[bx,by]].slice(0,vorn?1:2).forEach(function(p,i){klumpen(p[0],p[1],w*.62,w*.62,C.eisen,{v:.4,rau:.05,korn:.1,k:i});nagel(p[0]-2,p[1]-2)})}

// ── Dinge an Wand und Boden ──
function keller(x,y){var b=128,h=150,i;schatten(x+4,y+h/2,x+b+8,y+h/2,h,.6);
 for(var Y=0;Y<h;Y++)for(var X=0;X<b;X++){var u=(X-b/2)/(b/2),bog=Y<58?Math.sqrt(Math.max(0,1-Math.pow((58-Y)/58,2))):1;if(Math.abs(u)>bog)continue;var innen=Math.abs(u)<bog-.2&&Y>14;P(x+X,y+Y,innen?T(S.erde,.02+Y/h*.14,X,Y):T(C.ton,.45-(u>0?.1:0)+(((Y>>3)+(X>>4))%2?.06:-.05)+(Y%8===0?-.25:0)+(hs(X>>1,Y>>1,3)-.5)*.1,X,Y))}
 for(i=0;i<2;i++)brett(x+12,y+88+i*46,x+b-12,y+88+i*46,7,{r:C.holz,v:.45,k:i+3});
 [[30,85],[54,85],[80,85],[42,131],[96,131]].forEach(function(p,i){var X=x+p[0],Y=y+p[1];klumpen(X,Y-15,9,14,C.ton,{v:.5-(i%2)*.08,rau:.04,k:i,korn:.08});kasten(X-3,Y-35,6,7,C.ton[3]);kasten(X-4,Y-36,8,3,C.ton[5])});
 klumpen(x+72,y+118,12,11,C.knochen,{v:.5,rau:.06,k:5});kasten(x+67,y+117,4,4,C.holz[0]);kasten(x+75,y+117,4,4,C.holz[0]);
 brett(x+30,y+94,x+b-30,y+94,11,{r:C.weiss,v:.6,k:4});text(H.t('wein'),x+b/2,y+87,1,hex('#3a2015'))}
function klappe(x,y,f){kasten(x-4,y-4,104,88,C.holz[1]);kasten(x+2,y+2,92,82,hex('#0d0907'));if(f)kasten(x+6,y+70,84,10,hex('#1b120d'));
 var o=f*5;for(var i=0;i<4;i++)brett(x+12+i*23,y+2,x+12+i*23+o*.6,y+78-o*3,21,{r:C.grau,v:.42+(i%2)*.08+f*.02,k:i+60,zack:6,nass:40});brett(x+4,y+20,x+94,y+20-f*.5,8,{r:C.eisen,v:.42,k:3,rund:1,nagel:[6,30,54,78]})}
function tuer(x,y){var i;schatten(x+6,y+86,x+92,y+86,164,.6);for(i=0;i<4;i++)brett(x+11+i*20,y,x+11+i*20,y+166,20,{r:C.rot,v:.5+(i%2)*.06,k:i+80,nass:60});[26,132].forEach(function(q){brett(x,y+q,x+80,y+q,11,{r:C.eisen,v:.4,k:q,rund:1,nagel:[6,26,46,66]})});
 klumpen(x+40,y+64,11,12,C.eisen,{v:.55,rau:.02});klumpen(x+40,y+66,6,7,C.rot,{v:.3,rau:.02});nagel(x+38,y+52);[['tuer1',88],['tuer2',99],['tuer3',110]].forEach(function(t){text(H.t(t[0]),x+40,y+t[1],1,C.weiss[4],0,.08)});
 // Fußleiste aus Erde: hinter der Tür ist nichts
 for(i=0;i<80;i++)for(var j=0;j<8+rau(i/9,1,4)*12;j++)P(x+i,y+166-j,T(S.erde,.4+hs(i>>1,j>>1,5)*.2,i,j))}
function sarg(x,y){schatten(x+6,y+30,x+92,y+30,58,.45);var i;for(i=0;i<58;i++){var e=Math.abs(i-26)*.55;for(var X=e;X<88-e;X++)P(x+X,y+i,T(C.rot,.42+(rau(X/24,i/2.2,6)-.5)*.4+(i<4?.2:0)-(i>52?.2:0)-(X<e+3||X>85-e?.18:0),X,i))}brett(x+18,y+27,x+70,y+27,15,{r:C.gelb,v:.6,k:2,nagel:[]});text(H.t('sarg'),x+44,y+19,1,hex('#2a1606'));nagel(x+14,y+8);nagel(x+70,y+8);nagel(x+14,y+44);nagel(x+70,y+44);
 for(i=0;i<9;i++){klumpen(x+4+i*10,y+60+hs(i,1,7)*5,8,5,S.erde,{v:.45,k:i})}}
function striche(x,y){var c=C.knochen[4];for(var g=0;g<4;g++)for(var i=0;i<5;i++)for(var j=0;j<15;j++){if(i<4)P(x+g*30+i*5+(j>9?1:0),y+j,c);else if(g<3){P(x+g*30-3+j*1.6,y+12-j*.7,c);P(x+g*30-2+j*1.6,y+12-j*.7,c)}}text(H.t('striche'),x+56,y+18,1,c)}
function brunnen(cx,cy){for(var i=0;i<15;i++){var a=i/15*6.283-1.57,x=cx+Math.cos(a)*70,y=cy+Math.sin(a)*36;if(i>4&&i<8)continue;schattenOval(x+5,y+9,19,10,.6);klumpen(x,y,17,13+Math.sin(a)*2,S.pfosten==='palme'?C.lehm:C.stein,{v:.56+(hs(i,1,8)-.5)*.16,k:i*3,rau:.2})}klumpen(cx+92,cy+48,14,10,C.stein,{v:.5,k:77})}
function schaedel(x,y,g){schattenOval(x+3,y+g*.8,g*1.2,g*.5,.6);klumpen(x,y,g,g*.88,C.knochen,{v:.62,rau:.04,korn:.1,k:x|0});kasten(x-g*.5,y+g*.6,g,g*.5,C.knochen[4]);for(var i=0;i<3;i++)kasten(x-g*.35+i*g*.3,y+g*.75,1,g*.35,C.knochen[1]);kasten(x-g*.55,y-g*.05,g*.42,g*.4,C.holz[0]);kasten(x+g*.12,y-g*.05,g*.42,g*.4,C.holz[0]);P(x,y+g*.45,C.holz[0])}
function knochen(x,y,w,l){var a=Math.cos(w)*l/2,b=Math.sin(w)*l/2;schatten(x-a+2,y-b+3,x+a+2,y+b+3,7,.7);brett(x-a,y-b,x+a,y+b,5,{r:C.knochen,v:.66,k:l|0,rund:1});[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(function(p){klumpen(x+a*p[0]-b/l*5*p[1],y+b*p[0]+a/l*5*p[1],3.4,3.2,C.knochen,{v:.66,rau:0,korn:.05})})}
function helm(x,y,g){schattenOval(x+4,y+3,g*1.3,g*.45,.6);klumpen(x,y,g,g*.95,C.eisen,{v:.52,rau:.03,korn:.12,unten:y+2,k:x|0});brett(x-g*1.15,y+1,x+g*1.15,y+3,5,{r:C.gelb,v:.4,k:3});brett(x,y-g*1.05,x+g*.15,y-2,5,{r:C.rotstoff,v:.5,k:2});erdrand(x,y+4,g*1.3)}
function erdrand(x,y,b){for(var i=-b;i<=b;i++){var h=2+rau((x+i)/6,y,9)*5;for(var j=0;j<h;j++)P(x+i,y+j-1,T(S.erde,.62-j*.05+(hs(x+i>>1,y+j>>1,10)-.5)*.2,x+i,y+j))}}
function griff(x,y,w){schatten(x+4,y,x+16,y+9,6,.6);brett(x+Math.cos(w)*-6,y,x+Math.sin(w)*18,y-34,6,{r:C.rot,v:.55,k:4,rund:1});brett(x-14,y-6,x+16,y-2,6,{r:C.gelb,v:.5,k:5});klumpen(x+Math.sin(w)*19,y-37,5,5,C.gelb,{v:.6,rau:0});erdrand(x,y,16)}
function krug(x,y){schattenOval(x+6,y+5,30,8,.6);brett(x+10,y-9,x+31,y-19,13,{r:C.ton,v:.5,k:3,rund:1});klumpen(x-2,y-5,20,14,C.ton,{v:.56,rau:.04,k:8,unten:y+6,korn:.1});brett(x+30,y-28,x+35,y-11,6,{r:C.ton,v:.72,k:4});klumpen(x+34,y-20,2.6,6,C.holz,{v:0,rau:0});for(var i=-13;i<9;i++)P(x+i,y-9-(i*i>90?1:0),C.ton[1]);brett(x+4,y-20,x+20,y-24,4,{r:C.ton,v:.7,k:5});erdrand(x-2,y+5,22)}
function sandale(x,y){schattenOval(x+16,y+8,20,6,.65);strecke(x,y,x+34,y+7,15,function(X,Y,s,t,L){var w=s<16?5.5:7;if(Math.abs(t)>w*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(s-L/2)/(L/2),4))))return;P(X,Y,T(C.holz,(Math.abs(t)>w-2?.42:.72)+(s<13&&Math.abs(t)<w-2?-.12:0),X,Y))});brett(x+20,y-5,x+25,y+13,4,{r:C.rot,v:.5});brett(x+9,y-6,x+11,y+10,4,{r:C.rot,v:.5})}
function zaehne(x,y){for(var i=0;i<4;i++){var a=x+hs(i,x|0,11)*22,b=y+hs(i,x|0,12)*12;kasten(a,b,3,3,C.knochen[5]);kasten(a,b+3,1,2,C.knochen[4]);dunkel(a+1,b+5,.6)}}
function saecke(x,y){[[0,0],[40,6],[18,-24]].forEach(function(p,i){schattenOval(x+p[0]+6,y+p[1]+12,28,10,.6);klumpen(x+p[0],y+p[1],27,18,C.sack,{v:.55,rau:.1,k:i+20});kasten(x+p[0]-27,y+p[1]-5,5,7,C.sack[2]);for(var j=0;j<9;j++)P(x+p[0]-12+j*3,y+p[1]-11,C.sack[2])});text(H.t('saegemehl'),x+20,y-31,1,C.holz[1]);
 for(var i=0;i<130;i++)P(x-26+hs(i,1,13)*88,y+14+hs(i,2,13)*18,C.mehl[2+(i%4)])}
function matte(cx,y){var b=124,h=34;schatten(cx-b/2+3,y+h/2+4,cx+b/2+3,y+h/2+4,h,.6);for(var j=0;j<h;j++)for(var i=0;i<b;i++){var r=i<5||i>b-6;if(r&&(j%4<2||hs(i,j,14)<.2))continue;P(cx-b/2+i,y+j,T(r?C.seil:C.sack,.46+(((i>>1)+(j>>1))%2?.05:-.05)+(rau(i/16,j/9,15)-.5)*.3-(j===5||j===h-6?.16:0),i,j))}text(H.t('matte'),cx,y+9,1,hex('#2b1b10'));
 [[-38,8,0],[-24,20,1],[30,6,1]].forEach(function(p){for(var j=0;j<9;j++)for(var i=0;i<5;i++)if(hs(i,j+p[1],16)<.8)dunkel(cx+p[0]+i,y+p[1]+j,.68)})}
function schaufel(x,y){schatten(x+6,y+2,x+56,y+18,7,.7);brett(x+26,y-92,x+3,y-14,7,{r:C.holz,v:.62,k:6,rund:1});brett(x+17,y-94,x+37,y-88,7,{r:C.holz,v:.6,k:7,rund:1});brett(x+3,y-20,x-4,y+6,22,{r:C.eisen,v:.5,k:8});erdrand(x-3,y+4,17)}
function erdhaufen(x,y,b){schattenOval(x+8,y+8,b*1.1,b*.35,.6);for(var i=0;i<34;i++){var u=(hs(i,1,17)-.5)*2,h=(1-u*u)*b*.55*hs(i,2,17);klumpen(x+u*b*.85,y-h+4,9+hs(i,3,17)*9,6+hs(i,4,17)*5,S.erde,{v:.62,k:i,rau:.3})}}
function kiste(x,y){var i;schatten(x+4,y+40,x+128,y+40,40,.55);kasten(x+4,y-6,112,14,hex('#120c08'));[[24,0,13],[56,-5,15],[92,1,13]].forEach(function(p,i){if(i===1)schaedel(x+p[0],y+p[1]-4,12);else{klumpen(x+p[0],y+p[1],p[2],p[2],i?C.gelb:C.eisen,{v:.5,rau:.03,k:i})}});griffFrei(x+76,y+2);for(i=0;i<3;i++)brett(x,y+13+i*17,x+120,y+13+i*17,16,{r:C.holz,v:.56-(i*.05),k:i+30,zack:3,nagel:[6,112]});brett(x+7,y+4,x+7,y+58,11,{r:C.holz,v:.66,k:41});brett(x+113,y+4,x+113,y+58,11,{r:C.holz,v:.5,k:42});kasten(x+11,y+22,99,15,C.weiss[3]);text(H.t('kiste'),x+60,y+21,1,hex('#3a2015'))}
function griffFrei(x,y){brett(x+4,y-34,x,y+6,6,{r:C.rot,v:.55,k:4,rund:1});brett(x-10,y-10,x+14,y-6,5,{r:C.gelb,v:.5,k:5})}
function fass(x,y,g){schattenOval(x+7,y+3,g*1.1,g*.4,.55);for(var j=0;j<g*2;j++){var q=j/(g*2),w=g*(.8+Math.sin(q*3.14)*.2),reif=(q>.16&&q<.26)||(q>.74&&q<.84);for(var i=-w;i<w;i++)P(x+i,y-j,T(reif?C.eisen:C.holz,.55-(i/w)*.24+((Math.floor((i+w)/8)%2)?.04:-.04)-(Math.floor(i+w)%8===0?.14:0),x+i,y-j))}for(j=-g*.3;j<g*.3;j++)for(i=-g*.8;i<g*.8;i++)if(i*i/(g*g*.64)+j*j/(g*g*.09)<1)P(x+i,y-g*2+j,T(C.holz,.66+(rau(i/12,j/1.5,4)-.5)*.3,i,j))}

// ── Oben an der Kante: was man von draußen kennt ──
function streifen(x,y,b,h,nr,o){o=o||{};var z1=C[S.dach[0]],z2=C[S.dach[1]];for(var i=0;i<b;i++){var u=i/b,f=Math.floor(u*nr),lappen=Math.abs(Math.sin(u*nr*Math.PI))*9+hs(i>>2,1,19)*3;for(var j=0;j<h+lappen;j++){var sch=(1-j/h)*(o.schraeg||0);var r=f%2?z2:z1;if(o.flick&&f===o.flick&&j>h*.3&&j<h*.72)r=C.gelb;P(x+i+sch,y+j,T(r,.72-j/h*.2+(rau(i/14,j/20,20)-.5)*.2-(j>h?.3:0)-(j>h-3&&j<h?.14:0),x+i,y+j))}}}
function stand(x,y,b){[x+8,x+b-8].forEach(function(p){brett(p,y-92,p,y,8,{r:C.holz,v:.5,k:p|0})});for(var i=0;i<3;i++)brett(x+4,y-34+i*13,x+b-4,y-34+i*13,12,{r:C.holz,v:.6-i*.06,k:i+90});kasten(x+10,y-58,b-20,18,C.holz[0]);for(i=0;i<6;i++)klumpen(x+22+i*(b-44)/5,y-46,8,7,i%2?C.ton:C.gelb,{v:.55,k:i,rau:.1});
 if(S.dach[0]==='gelb'&&S.pfosten==='rinde')stroh(x-12,y-128,b+24,44);else streifen(x-12,y-128,b+24,40,9,{schraeg:10,flick:6});SPERRE.push([x-12,y-128,x+b+12,y])}
function stroh(x,y,b,h){for(var i=0;i<b;i++){var l=h+hs(i>>1,1,25)*13,o=hs(i>>2,2,25)*5;for(var j=o;j<l;j++)P(x+i,y+j,T(C.gelb,.66-j/h*.16-((j+(hs(i>>1,3,25)*9|0))%26)/26*.26+(hs(i>>1,j>>4,26)-.5)*.4,x+i,y+j))}}
function zelt(x,y,g){var sp=S.pfosten==='rinde';schattenOval(x+14,y+2,g*.8,g*.16,.6);for(var j=0;j<g*1.25;j++){var q=j/(g*1.25),w=sp?q*g*.55:(q<.62?Math.pow(q/.62,1.35)*g*.7:g*.7*(1-(q-.62)*.18));for(var i=-w;i<w;i++){var f=Math.floor((i/w+1)*(sp?2.5:4)),r=sp?C.sack:(f%2?C[S.dach[1]]:C[S.dach[0]]);P(x+i,y-g*1.25+j,T(r,.64-(i/w)*.22+(rau(i/9,j/16,27)-.5)*.2-(!sp&&q>.6&&q<.66?.25:0)-(sp&&(j%23<2)?.12:0),x+i,j))}}
 for(j=0;j<g*.42;j++)for(i=-g*.13*(j/(g*.42));i<g*.13*(j/(g*.42));i++)P(x+i-g*.1,y-g*.42+j,hex('#140d0a'));brett(x,y-g*1.42,x,y-g*1.2,4,{r:C.holz,v:.4});SPERRE.push([x-g*.7,y-g*1.3,x+g*.7,y])}
function baum(x,y,g){schattenOval(x+12,y+2,g*.4,g*.12,.6);var i,j,k;if(S.pfosten==='palme'){brett(x+8,y-g*1.1,x,y,10,{r:C.palme,v:.45,k:x|0,rund:1});for(k=0;k<9;k++){var a=k/9*6.283;for(i=0;i<g*.6;i++){var X=x+8+Math.cos(a)*i,Y=y-g*1.1+Math.sin(a)*i*.45+i*i/(g*1.1);for(j=-3;j<4;j++)if(hs(i>>1,j,k)<.75)P(X+j*.4,Y+Math.abs(j)*1.5,T(C.blatt,.75-Math.abs(j)*.12-(Math.sin(a)>.2?.1:0),X,Y))}}}
 else{var na=S.pfosten==='rinde',r=na?C.nadel:C.blatt;for(j=0;j<g*1.6;j++){var q=j/(g*1.6),w=na?(q*.5+((j%22)/22)*.16)*g*.62:Math.sin(Math.pow(q,.7)*2.9+.12)*g*.24;for(i=-w;i<w;i++){if(Math.abs(i)>w-4&&hs(x+i>>1,j>>1,28)<.45)continue;P(x+i,y-g*1.6+j-4,T(r,.5-(i/w)*.26+(hs(x+i>>1,j>>2,29)-.5)*.45,x+i,j))}}kasten(x-4,y-6,8,8,C.holz[2])}SPERRE.push([x-g*.3,y-g*1.5,x+g*.3,y])}
function aussenmauer(){var i,x=0;if(S.pfosten==='rinde')for(i=0;x<BR;i++){var w=17+hs(i,1,35)*9;brett(x+w/2,-262+hs(i,2,35)*14,x+w/2,-196,w,{r:C.rinde,v:.42+(hs(i,3,35)-.5)*.16,k:i+900,rund:1,spitz:12});x+=w}
 else for(var r=0;r<3;r++)for(x=-(r%2)*24,i=0;x<BR;i++){w=40+hs(i,r,36)*26;if(!(r===0&&hs(i,4,36)<.25))brett(x,-240+r*18,x+w-2,-240+r*18,17,{r:S.pfosten==='palme'?C.lehm:C.stein,v:.66-r*.1+(hs(i,r,37)-.5)*.14,k:i*3+r+300,zack:3});x+=w}
 for(x=0;x<BR;x++)for(var y=-196;y<-184;y++)if(y<-190||hs(x>>1,y>>1,38)<.5)dunkel(x,y,.6)}
function graeber(x,y){for(var i=0;i<4;i++){klumpen(x+i*46,y+10,20,8,S.erde,{v:.55,k:i});if(S.pfosten==='stein'){kasten(x+i*46-9,y-24,18,28,C.stein[5]);kasten(x+i*46-7,y-27,14,3,C.stein[6]);kasten(x+i*46+6,y-24,3,28,C.stein[3])}else{brett(x+i*46,y-30,x+i*46,y+3,6,{r:C.holz,v:.55});brett(x+i*46+7,y-25,x+i*46+7,y+3,5,{r:C.holz,v:.45})}}SPERRE.push([x-20,y-30,x+160,y+16])}
function gelaender(x0,x1){var y=function(x){return rand(x)-10};[x0,x0+64].forEach(function(x,i){brett(x+(i?9:0),y(x)-46,x,y(x)+4,9,{r:C.holz,v:.55,k:x|0})});brett(x0-4,y(x0)-38,x0+70,y(x0)-36,8,{r:C.holz,v:.62,k:3});brett(x0+66,y(x0)-34,x0+116,y(x0)+14,8,{r:C.holz,v:.6,k:4,zack:12});brett(x1,y(x1)-44,x1-3,y(x1)+4,9,{r:C.holz,v:.5,k:6,zack:8})}

// ── Bewegte Teile ──
function teil(x,y,b,h,n,fps,pause,mal){var g=puffer(x,y,b,h),A=Z,i,j;for(j=0;j<h;j++)for(i=0;i<b;i++)g.d[j*b+i]=A.d[(y+j-A.y)*A.b+x+i-A.x];
 function bild(k){var f=puffer(x,y,b,h);f.d.set(g.d);var alt=Z;Z=f;mal(k);Z=alt;return f}
 var r=bild(0);for(j=0;j<h;j++)for(i=0;i<b;i++)A.d[(y+j-A.y)*A.b+x+i-A.x]=r.d[j*b+i];
 TEILE.push({x:x,y:y,b:b,h:h,n:n,fps:fps,pause:pause,male:function(q,k){zeige(q,bild(k),0,0)}})}
// Punkte ohne Zwischenleinwand ins Bild (putImageData kennt die Verschiebung der Leinwand nicht, darum hier dazugerechnet)
function zeige(g,p,x,y){var m=g.getTransform();g.putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer),p.b,p.h),m.e+x,m.f+y)}
function leiter(d){var l=function(q,s){return[1040+s*(34-q*4)+d*q*q,274-q*306]};schatten(1024,276,1030+d,-6,12,.55);schatten(1092,276,1086+d,-6,12,.55);
 for(var i=0;i<9;i++){var q=.07+i*.105,a=l(q,-1),b=l(q,1);if(i===5){brett(a[0]-3,a[1],a[0]+22,a[1]+9,8,{r:C.holz,v:.6,k:i,zack:9});continue}if(i===3){knochen((a[0]+b[0])/2,a[1],.03,70);continue}brett(a[0]-5,a[1]+(i%2)*3,b[0]+5,b[1]-(i%3)*2,9,{r:C.holz,v:.66,k:i*9,rund:1})}
 [-1,1].forEach(function(s){var a=l(0,s),m=l(.5,s),b=l(1,s);brett(m[0],m[1],a[0],a[1],12,{r:C.holz,v:.62,k:s+3,rund:1});brett(b[0],b[1],m[0],m[1]+1,12,{r:C.holz,v:.68,k:s+9,rund:1})});[.17,.6].forEach(function(q){[-1,1].forEach(function(s){var p=l(q,s);for(var j=0;j<3;j++)seil(p[0]-7,p[1]+j*4,p[0]+7,p[1]+j*4+2,1,3)})})}
function eimer(y,f){seil(1660,-22,1660,y-30,0,4);schattenOval(1666,342,28,10,y>250?.6:.8);for(var a=0;a<3.14;a+=.05)kasten(1660+Math.cos(a)*19,y-12-Math.sin(a)*18,2,2,C.eisen[4]);for(var j=0;j<34;j++){var w=21-j*.18;for(var i=-w;i<w;i++)P(1660+i,y-12+j,T(j%22>4&&j%22<9?C.eisen:C.holz,.56-(i/w)*.24-(Math.floor(i+w)%9===0?.16:0),i,j))}for(i=-20;i<20;i++)for(j=-5;j<5;j++)if(i*i/400+j*j/25<1)P(1660+i,y-12+j,j<-2?C.holz[1]:hex('#120c08'));brett(1652,y-34,1656,y-10,7,{r:C.knochen,v:.62,k:1,rund:1});klumpen(1651,y-36,5,4,C.knochen,{v:.65,rau:0});klumpen(1657,y-37,4,4,C.knochen,{v:.6,rau:0})}
function winde(){[1618,1702].forEach(function(x){schatten(x+8,-20,x+8,22,12,.6);brett(x,-74,x,20,12,{r:C.holz,v:.58,k:x,rund:1})});brett(1610,-52,1712,-52,18,{r:C.rinde,v:.6,k:5,rund:1});for(var i=0;i<6;i++)kasten(1650+i*4,-62,3,21,C.seil[i%2?3:4]);brett(1712,-52,1726,-34,6,{r:C.eisen,v:.5});SPERRE.push([1606,-80,1730,26])}
function tafel(h,rueck){var x=718,y=-52;[652,784].forEach(function(p){brett(p,-104,p,16,10,{r:C.holz,v:.5,k:p})});brett(640,-102,796,-102,8,{r:C.holz,v:.6,k:3});var b=132,H2=Math.max(6,84*h);brett(x-b/2-4,y,x+b/2+4,y,H2+8,{r:C.holz,v:.62,k:8});for(var j=0;j<H2;j++)for(var i=0;i<b;i++)P(x-b/2+i,y-H2/2+j,T(C.eisen,.2+(rau(i/20,j/12,45)-.5)*.16,i,j));if(h>.9){text(H.t(rueck?'tafel3':'tafel1'),x,y-37,2,C.weiss[5],0,.06);text(H.t(rueck?'tafel4':'tafel2'),x,y-3,2,C.weiss[rueck?4:4],0,.1)}}
function wackelbohle(d){var x=1330;if(d)for(var j=0;j<150;j++)for(var i=0;i<9;i++)if(hs(i,j,46)<.5)P(x-27+i,70+j,S.erde[2+(i%3)]);brett(x-3+d*.4,rand(x)-4,x+d,fuss(x)+2-Math.abs(d)*.6,46,{r:C.grau,v:.56+d*.012,k:91,zack:5,nass:80,nagel:[30]});brett(x-10,120,x+18,150,9,{r:C.holz,v:.66,k:4,nagel:[5,34]});
 if(d)for(i=0;i<26*Math.abs(d)/6;i++)kasten(x-30+hs(i,d+9,47)*60,fuss(x)-4+hs(i,d+9,48)*20,2,2,S.erde[4+(i%3)])}
function rieseln(k){for(var i=0;i<46;i++){var q=((i*37%46)/46+k/8)%1;if(hs(i,1,49)<.25)continue;var y=58+q*q*196,x=930+(hs(i,2,49)-.5)*(8+q*22);kasten(x,y,i%5?2:3,i%5?3:3,S.erde[4+(i%4)])}klumpen(930,254,24,6,S.erde,{v:.66,k:3,rau:.3})}
function wimpel(k){brett(1128,-128,1128,26,7,{r:C.holz,v:.55,k:2,rund:1});for(var i=0;i<54;i++){var w=Math.sin(i/9-k*1.047)*i/11,h=30-i*.42;for(var j=0;j<h;j++){if(i>44&&hs(i>>1,j>>1,50)<.4)continue;P(1132+i,-124+w+j+i*.2,T(C.rotstoff,.62+Math.cos(i/9-k*1.047)*.2,i,j))}}}
function trinkgeld(s){[1424,1516].forEach(function(p){brett(p,-92,p,18,9,{r:C.holz,v:.5,k:p})});brett(1414,-90,1526,-90,11,{r:C.holz,v:.62,k:5});seil(1444+s*.3,-86,1442+s,-70,0,3);seil(1494+s*.3,-86,1492+s,-70,0,3);brett(1430+s,-50,1508+s,-50,40,{r:C.holz,v:.42,k:6,zack:3});
 // dieselben Buchstaben wie draußen am Tor, nur anders herum aufgehängt
 text(H.t('trinkgeld')[0],1448+s,-68,2,C.weiss[5],.1);text(H.t('trinkgeld')[1],1469+s,-72,2,C.weiss[5]);text(H.t('trinkgeld')[2],1490+s,-67,2,C.weiss[5]);schaedel(1470,-103,9)}
function klappeTeil(f){klappe(700,162,f)}

// ── Vorn ──
function vorn(){var x,n,z=0;schatten(-5,1343,2085,1343,14,.6);
 for(x=-8,n=0;x<BR;n++){var w=34+hs(n,1,130)*24,y=1322+5*Math.sin(x/260+form)+hs(n,2,130)*5,art=S.bohle[Math.floor(hs(n,3,130)*S.bohle.length)];if(hs(n,4,130)>.05){if(S.pfosten==='rinde')klumpen(x+w/2,y+6,w/2,13,C.rinde,{v:.6,rau:.05,k:n}),klumpen(x+w/2,y+4,w/2-5,9,C.holz,{v:.72,rau:.05,k:n+4,korn:.3});else{brett(x+1,y+15,x+w-1,y+15,16,{r:C[art],v:.34,k:n+200,zack:2});brett(x+1,y,x+w-1,y,16,{r:C[art],v:.74,k:n+300,zack:2})}}x+=w}
 for(x=0;x<BR;x++){var h=8+rau(x/22,1,131)*12;for(var j=0;j<h;j++)P(x,1338+j+3*Math.sin(x/260+form),T(rau(x/40,2,132)<S.grasMenge*.7?S.gras:S.aussen,.62-j*.02+(hs(x>>1,j>>1,133)-.5)*.35,x,j))}
 brett(-10,1351,700,1354,15,{r:C[S.pfosten==='palme'?'palme':'holz'],v:.62,k:5,rund:1,nagel:[60,320,600]});brett(690,1355,1370,1350,15,{r:C[S.pfosten==='palme'?'palme':'holz'],v:.58,k:6,rund:1,nagel:[30,330,640]});brett(1362,1350,2090,1356,15,{r:C[S.pfosten==='palme'?'palme':'holz'],v:.64,k:7,rund:1,nagel:[30,330,640]});
 [120,500,900,1310,1700,1990].forEach(function(x,i){brett(x,1313,x+(hs(i,1,134)-.5)*8,1378,26,{r:S.pfosten==='stein'?C.holz:C[S.pfosten],v:.6,k:i+140,rund:1});for(var j=0;j<3;j++)seil(x-14,1344+j*4,x+14,1346+j*4,2,4)});
 schild(1104,1330,226,66,[[H.t('vorn1'),2],[H.t('vorn2'),2]],{schief:-.02,k:33});
 // Budendach ganz vorn: dieselben Streifen wie draußen
 if(S.pfosten==='rinde'){stroh(1540,1552,420,96);brett(1532,1554,1968,1550,12,{r:C.rinde,v:.6,k:3,rund:1})}else {brett(1572,1600,1572,1690,12,{r:C.holz,v:.5,k:1});brett(1936,1600,1936,1690,12,{r:C.holz,v:.5,k:2});streifen(1540,1552,420,84,14,{flick:5});brett(1532,1550,1968,1546,12,{r:C.holz,v:.66,k:3,rund:1,nagel:[20,210,410]})}
 fass(150,1660,34);fass(222,1672,30)}

function alles(){var i;TEILE=[];SPERRE=[];
 aussenmauer();
 zelt(196,-92,104);baum(70,-120,78);baum(560,-128,74);baum(1236,-128,70);baum(1960,-120,84);graeber(840,-136);stand(1290,-112,118);stand(1770,-104,150);
 erdwand();if(S.pfosten==='palme')lehmziegel();
 seitenwand(true);seitenwand(false);hintenBohlen();gurt(.24,17,.6);gurt(.8,19,.52);PF.forEach(pfosten);
 if(S.pfosten==='stein')for(i=0;i<62;i++){var x=226+i*26.5;if(x>690&&x<812||x>990&&x<1090)continue;klumpen(x,fuss(x)-2-(i%3)*4,15,11,C.stein,{v:.42+(hs(i,1,60)-.5)*.16,k:i})}
 keller(486,82);tuer(384,72);
 schild(1206,66,184,66,[[H.t('leiter1'),2],[H.t('leiter2'),2]],{schief:-.025,k:8});
 sarg(1474,184);
 striche(884,96);
 // Boden am Rand
 brunnen(1660,336);saecke(520,300);matte(1040,284);
 schaedel(1846,470,11);helm(178,592,17);helm(1905,1040,18);griff(1938,960,.3);krug(116,880);krug(1420,282);sandale(640,300);knochen(1560,1262,.4,46);knochen(236,560,-.5,40);knochen(860,1300,.1,44);zaehne(1210,290);zaehne(520,1244);zaehne(1700,470);sandale(1900,1120);
 erdhaufen(402,1262,50);schaufel(236,1262);
 brett(300,1180,300,1276,9,{r:C.holz,v:.5,k:7});schild(300,1172,128,62,[[H.t('graben1'),2],[H.t('graben2'),2]],{schief:.04,k:6});
 kiste(1770,1208);
 eckbalken(340,190,130,540,26,5);eckbalken(1756,198,1960,560,26,7);eckbalken(60,1120,262,1330,30,9,1);eckbalken(2040,1110,1800,1330,30,11,1);
 // Schilder
 gelaender(330,560);brett(424,-40,424,24,10,{r:C.holz,v:.5});schild(424,-98,206,66,[[H.t('kante1'),2],[H.t('kante2'),2]],{schief:.035,k:1});SPERRE.push([318,-100,566,30]);
 schild(750,98,112,54,[[H.t('verlierer'),2],['',1]],{r:C.weiss,v:.66,k:2,n:1});text(H.t('verlierer2'),750,137,1,hex('#4a1410'));
 schild(1492,64,206,96,[[H.t('steh1'),2],[H.t('steh2'),2],[H.t('steh3'),2]],{schief:.02,k:4});
 schild(1800,76,178,66,[[H.t('brunnen1'),2],[H.t('brunnen2'),2]],{schief:-.03,k:5});
 winde();SPERRE.push([636,-108,800,24],[1410,-116,1530,24],[996,-60,1100,30],[1118,-130,1190,30]);
 teil(976,-50,140,344,8,9,5,function(k){leiter([0,3,6,2,-4,-2,2,1][k])});
 teil(1608,-40,104,400,14,6,6,function(k){eimer([318,318,290,250,205,160,120,90,90,96,150,210,270,318][k])});
 teil(630,-112,176,140,12,8,7,function(k){tafel([1,.7,.35,.1,.4,.75,1,1,1,1,.5,.2][k],k>3&&k<10)});
 teil(690,152,120,102,8,8,9,function(k){klappeTeil([0,2,4,5,3,0,2,1][k])});
 teil(1290,20,84,256,7,10,8,function(k){wackelbohle([0,4,9,6,-3,2,0][k])});
 teil(890,50,84,216,8,10,4,rieseln);
 teil(1120,-136,74,166,6,7,0,wimpel);
 teil(1408,-118,122,140,8,8,3,function(k){trinkgeld([0,2,4,2,0,-2,-4,-2][k])})}

self.AT3KAMPFPLATZ.melde({id:'pit',
 raenge:function(g,h){H=h;S=STIL[H.stil]||STIL.stein;hs=H.hs;rau=H.rau;form=(H.seed%628)/100;Z=puffer(0,OBEN,BR,HO)},
 boden:function(){boden()},
 wand:function(g){alles();zeige(g,Z,0,OBEN)},
 vorn:function(g){var a=Z;Z=puffer(0,1192,BR,488);vorn();zeige(g,Z,0,1192);Z=a},
 // Stehplätze: ganz dicht an der Kante, dahinter lockerer. Bei 35 % voll wird die erste Reihe so trotzdem ein Gedränge.
 plaetze:function(){var A=[],k=0,N=H.figur,W=N?.8:1,AB=N?14:0;function dazu(x,y,r,hinten,g){var s=N?(hinten?96:N.steht):g*48;k++;x+=(hs(k,1,140)-.5)*14;y+=(hs(k,2,140)-.5)*10;if(x<14||x>BR-14)return;for(var i=0;i<SPERRE.length;i++){var q=SPERRE[i];if(x+22>q[0]&&x-22<q[2]&&y-s<q[3]&&y>q[1]&&y<q[3]+12)return}
   A.push({x:x,y:y,reihe:r,hinten:hinten,gross:g,blick:Math.atan2((y-784)/516,(x-1040)/904)})}
  for(var r=0;r<5;r++)for(var x=16;x<BR;x+=[10,20,34,46,60][r]*W){var y=rand(Math.max(150,Math.min(1925,x)))-14-r*36-AB/2;if(x>140&&x<1935)dazu(x,y,r,false,1.4)}
  for(y=44;y<1080;y+=11*W)for(r=0;r<4;r++){if(r&&hs(y,r,141)<.55)continue;dazu(randL(y)-26-AB-r*38,y,r,false,1.45);dazu(randR(y)+26+AB+r*38,y,r,false,1.45)}
  for(r=0;r<5;r++)for(x=20;x<BR;x+=[14,22,34,44,50][r]*W){y=(N?1452:1428)+r*44;if(x>980&&x<1230&&r<1)continue;if(x>1500&&y>1500)continue;if(x<270&&y>1530)continue;dazu(x,y,r,true,1.7)}
  return A},
 leben:function(){return TEILE}});
})();
