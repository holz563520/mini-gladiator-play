// WAS DIE DATEI TUT: Zeichner für die Kampfbilder der Betriebe (AT3 Schritt RZ2, RAUBZUG_FAHRPLAN.md; self.AT3BETRIEBZEICHNER). Läuft nur im Hintergrundkern von kampfkarte.js, gerufen aus betriebplatz.js.
// Malt, was das Gerüst hinstellt: Wachfeuer, Barrikade, Turm, Alarmglocke, Hundehütte (leer, Kette gesprengt), Karrenplatz, Haufen (aus raubladen.js), dazu den Boden der alten Geländekarte. Drei Fassungen: grün, trocken, kalt.
// werkzeug(H) legt die Holz-, Stein- und Schilderzeichner in den Werkzeugkasten, auch für die 28 Bilder (Strich wie Fighting Pit, 1 Punkt = 1 Feldpunkt, Licht von links oben):
//   H.C Farbreihen dunkel → hell · H.zeichnung(b,h,ax,ay,f) → Bild mit Umriss, f malt um den Fußpunkt 0,0; darin: H.brett(ax,ay,bx,by,breite,{r,v,k,rund,zack,spitz,nagel}) Brett oder Balken ·
//   H.klumpen(x,y,rx,ry,r,{k,v,rau}) Stein, Sack · H.seil(ax,ay,bx,by,haeng,dick) · H.kasten(x,y,b,h,farbe) · H.punkt(x,y,farbe) · H.dunkel(x,y,faktor) · H.schild(x,y,b,h,[[Text,Größe]],{k,r,schief}) · H.dach(x,y,b,h,r,k) ausgefranst
// Nie Math.random: gleicher Betrieb = gleiches Bild. Keine Menschen, keine Tiere (Regel 22). Dächer ausgefranst (Regel 23).
(function(G){
'use strict';
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={holz:R('1d130d 2c1d13 3f2a1b 543824 6b4a2f 82603d 9a764d b18e61 c7a97a'),grau:R('1a1613 2a2420 3d352e 53493e 6a5e50 827563 9a8c77 b0a28c c5b8a2'),rinde:R('17110d 251b14 36281d 4a3828 5f4935 755c44 8b7156 a1886a b69e80'),bleich:R('2a1d12 3e2c1b 564026 6f5434 896a43 a18155 b69769 c8ad80 d9c49b'),
 stein:R('24221f 383530 4e4a44 66615a 7d7870 958f86 aaa49a beb8ad d3cdc1'),sand:R('3a2a1a 57412a 73583a 8f704b a8875d bf9f73 d2b58a e2caa3'),eisen:R('161615 252524 383837 4f504e 686966 83847f a1a29b c2c2b9'),bronze:R('2b1a0a 4a2e10 6e4818 936624 b58636 d0a550 e8c878 f7e4a8'),knochen:R('4a3f30 6d5f49 8f7f64 ad9d7f c8b999 ddd1b4 eee6d0'),
 stroh:R('3d2c10 5c451b 7c6027 9b7c36 b8984a cfb165 e2c985'),palme:R('33280f 51401b 6e5829 8c7338 a68c49 bfa662'),schindel:R('1c1a1a 2c2a2b 3e3b3c 524e4e 676261 7d7774 958e89'),seil:R('2e2215 4a3823 6b5333 8d7147 ab8e5e c5aa79'),rot:R('3f0c0b 641311 8a1d18 ac2a20 c43c2c d6573f'),leder:R('22130b 3a2214 543420 70482d 8a5c3b a5744d')};
var FASSUNG={gruen:{holz:C.rinde,brett:C.holz,stein:C.stein,dach:C.stroh},trocken:{holz:C.bleich,brett:C.bleich,stein:C.sand,dach:C.palme},kalt:{holz:C.grau,brett:C.rinde,stein:C.stein,dach:C.schindel}};
var Z=null,H=null,hs,rau;

// ── Punkte: ein Puffer Z, Koordinaten um den Fußpunkt ──
function P(x,y,c){x=Math.floor(x)+Z.ax;y=Math.floor(y)+Z.ay;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function dunkel(x,y,f){x=Math.floor(x)+Z.ax;y=Math.floor(y)+Z.ay;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x,c=Z.d[o];if(c)Z.d[o]=pack(Math.min(255,(c&255)*f)|0,Math.min(255,(c>>8&255)*f)|0,Math.min(255,(c>>16&255)*f)|0)}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.55);return r[i<0?0:i>=n?n-1:i]}
function kasten(x,y,b,h,c){for(var j=0;j<h;j++)for(var i=0;i<b;i++)P(x+i,y+j,c)}
function brett(ax,ay,bx,by,w,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,lit=dy*.55-dx*.83,h=w/2,v0=o.v==null?.5:o.v,z=o.zack||0,m=h+1;
 for(var y=Math.floor(Math.min(ay,by)-Math.abs(dx)*m)-1;y<=Math.max(ay,by)+Math.abs(dx)*m+1;y++)for(var x=Math.floor(Math.min(ax,bx)-Math.abs(dy)*m)-1;x<=Math.max(ax,bx)+Math.abs(dy)*m+1;x++){
  var u=x+.5-ax,q=y+.5-ay,s=u*dx+q*dy,t=q*dx-u*dy,a=Math.abs(t),sg=t<0?-1:1;if(s<0||s>L||a>h)continue;
  if(z&&(s<hs(Math.floor(t/3),k,8)*z||L-s<hs(Math.floor(t/3),k,9)*z))continue;if(o.spitz&&s<a/h*o.spitz)continue;if(h-a<1&&hs(s>>3,k,sg+4)<.3)continue;
  var v=v0+(rau(s/34,t/2.6,k+11)-.5)*.36;if(rau(s/60,t/1.7,k+13)>.74)v-=.13;if(L>60){var e=Math.hypot((s-hs(k,1,3)*L)/2,t-(hs(k,2,3)-.5)*w*.5);if(e<2)v-=.26;else if(e<3.6)v+=.07}
  if(o.rund)v+=lit*sg*(a/h)*.3-Math.pow(a/h,3)*.1;if(h-a<1.8)v+=lit*sg*.17;if(s<2.5&&!o.rund)v+=.14;if(o.spitz&&s<o.spitz*1.3)v+=.22;P(x,y,T(o.r||C.holz,v,x,y))}
 if(o.nagel)o.nagel.forEach(function(s){nagel(ax+dx*s,ay+dy*s)})}
function nagel(x,y){kasten(x,y,2,2,C.eisen[2]);P(x,y,C.eisen[6]);dunkel(x+1,y+2,.6);dunkel(x,y+2,.7)}
function klumpen(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.25:o.rau;for(var y=Math.floor(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=Math.floor(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2)+50,y/(ry*.6+2)+50,k+40)-.5)*2*rh;if(q>e||o.unten!=null&&y>o.unten)continue;q/=e;
  var l=(o.v==null?.5:o.v)-u*.2-v*.27+Math.sqrt(1-q)*.1+(rau(x/4+90,y/3.4+90,k+41)-.5)*.2;if(q>.8)l-=u*.5+v>0?.24:.02;P(x,y,T(r,l,x,y))}}
function seil(ax,ay,bx,by,haeng,w,r){r=r||C.seil;w=w||3;var n=Math.ceil(Math.hypot(bx-ax,by-ay)+haeng),st=Math.abs(bx-ax)<Math.abs(by-ay);for(var i=0;i<=n;i++){var q=i/n,x=ax+(bx-ax)*q,y=ay+(by-ay)*q+Math.sin(q*Math.PI)*haeng;for(var j=0;j<w;j++)P(x+(st?j:0),y+(st?0:j),r[Math.max(0,Math.min(r.length-1,((i>>1)+j)%4<2?4:2)-(j===w-1?1:0))])}}
// Schrift als harte Punkte, k = Größe eines Schriftpunkts
var LETTER={};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(s.length*8+8,20),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,s,2,1,16,'#000','left');var b=Math.ceil(g.measureText(s).width),d=g.getImageData(0,0,c.width,20).data,p=[];for(var y=0;y<20;y++)for(var x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>110)p.push(x-2,y-1);return LETTER[s]={b:b,p:p}}
function text(s,cx,y,k,c,schief){var w=wort(s),x0=Math.round(cx-w.b*k/2);for(var i=0;i<w.p.length;i+=2)kasten(x0+w.p[i]*k,Math.round(y+w.p[i+1]*k+(w.p[i]*k-w.b*k/2)*(schief||0)),k,k,c)}
function schild(cx,y,b,h,zeilen,o){o=o||{};var n=Math.max(1,Math.round(h/15)),f=o.schief||0,k=o.k||9,i,hh=0,t;for(i=0;i<n;i++){var yy=y+(i+.5)*h/n,a=(hs(k,i,51)-.5)*5,e=(hs(k,i,52)-.5)*5;brett(cx-b/2+a,yy-f*b/2,cx+b/2+e,yy+f*b/2,h/n,{r:o.r||C.holz,v:.78,k:k+i*7,zack:3,nagel:[5,b-6]})}
 zeilen.forEach(function(z){hh+=z[1]*12});t=y+(h-hh)/2;zeilen.forEach(function(z){text(z[0],cx,t-z[1]*2,z[1],hex('1a0e08'),f);t+=z[1]*12})}
// Dach oder Dachfläche von vorn: Lagen mit ungleichen Enden, Schatten unter jeder Lage, hier und da fehlt ein Stück. Mitte oben x,y; oben schmaler (o.oben = Breite am First)
function dach(cx,y,b,h,r,k,o){o=o||{};var lage=o.lage||11,n=Math.max(2,Math.round(h/lage)),oben=o.oben==null?b:o.oben;for(var l=n-1;l>=0;l--){var y0=y+l*h/n,y1=y+(l+1)*h/n,br=oben+(b-oben)*(l+1)/n;
  for(var x=Math.floor(-br/2);x<br/2;x++){var bu=Math.floor((x+l*3.5)/(o.stueck||6)),q=(x+l*3.5)/(o.stueck||6)-bu,e=(hs(bu,l,k+1)-.35)*7+(hs(x,l,k+2)-.5)*(o.halm==null?3:o.halm),fehlt=l&&hs(bu,l,k+3)>.95;var ein=Math.abs(x)-(oben+(b-oben)*l/n)/2+2+hs(bu,l,k+4)*3,ys=Math.floor(y0+Math.max(0,ein)/Math.max(1,(b-oben)/n/2)*(y1-y0));
   for(var yy=ys;yy<y1+e;yy++){var v=.62-(yy-y0)/(y1-y0+8)*.12-(q<.14?.2:0)+(hs(bu,l,k+5)-.5)*.24-(x/br)*.18+(rau(x/1.6+40,yy/7+l*9+40,k+6)-.5)*.3;if(fehlt)v-=.36;if(l&&yy-y0<2.5)v-=.24;P(cx+x,yy,T(r,v,x+99,yy+999))}
   if(l===n-1)dunkel(cx+x,Math.floor(y1+e)+1,.55),dunkel(cx+x,Math.floor(y1+e)+2,.65)}}}

// Bild aus dem Puffer: malen, bei Schnee Hauben auflegen, Umriss
function zeichnung(b,h,ax,ay,f,o){o=o||{};var alt=Z;Z={b:b,h:h,ax:ax,ay:ay,d:new Uint32Array(b*h)};f();var z=Z;Z=alt;if(o.schnee)schneehaube(z,o.schnee);var c=H.leinwand(b,h);c.getContext('2d',{willReadFrequently:true}).putImageData(new ImageData(new Uint8ClampedArray(z.d.buffer),b,h),0,0);var B={c:c,ax:ax,ay:ay};return o.umriss===0?B:H.umriss(B,'#17100b',o.umriss||2)}
function schneehaube(z,dick){var L=[],x,y,o;for(x=0;x<z.b;x++){var luft=9;for(y=0;y<z.h;y++){o=y*z.b+x;if(!z.d[o]){luft++;continue}if(luft>7&&y<z.ay-3)L.push([x,y]);luft=0}}
 L.forEach(function(p){var n=Math.round(dick*(.5+rau(p[0]/7+30,p[1]/20+30,91)*.9));for(var j=-1;j<n;j++){var q=(p[1]+j)*z.b+p[0];if(p[1]+j<0||j>=0&&!z.d[q])continue;z.d[q]=j>=n-1?pack(150,170,196):j>n*.5?pack(204,217,230):pack(238,244,250)}})}
function werkzeug(h){H=h;hs=h.hs;rau=h.rau;LETTER={};h.C=C;h.FASSUNG=FASSUNG;h.zeichnung=zeichnung;h.brett=brett;h.klumpen=klumpen;h.seil=seil;h.kasten=kasten;h.punkt=P;h.dunkel=dunkel;h.schild=schild;h.dach=dach;h.wort=text}
function wahl(n,b,k){var t=H.noetig&&H.noetig[n];return Array.isArray(t)?t[Math.floor(hs(b.seed&0xffff,k,5)*t.length)%t.length]:'?'}
function F(b){return FASSUNG[b.fassung]||FASSUNG.gruen}

// ── Wachposten ──
// Flamme in Bild i von 6: Zunge aus Rauschen, unten gelb, oben rot
var FL=[0x8a1d14,0xc23a18,0xe8641e,0xf6952c,0xfcc84e,0xfff0a8].map(function(c){return pack(c>>16&255,c>>8&255,c&255)});
function flamme(i,gross){var h=46*gross,b=17*gross;for(var y=0;y<h;y++)for(var x=-24;x<=24;x++){var t=y/h,w=b*Math.pow(1-t,.75)*(.75+.5*rau(y/9-i*1.9+60,3,i%6+7)),m=Math.sin(y/8-i*1.05)*4*t,d=Math.abs(x-m)/w,n=d+t*.55+(rau(x/5+40,y/7-i*1.7+40,21)-.5)*.7;if(n>1)continue;P(x,-9-y,FL[Math.max(0,Math.min(5,Math.floor((1-n)*7.4)))])}
 for(var k=0;k<3;k++){var q=(i/6+k*.37)%1;P((hs(k,1,3)-.5)*30+Math.sin(q*9+k)*4,-30-q*44,FL[q<.6?4:2])}}
function feuer(b,k){var f=F(b),i,a;return zeichnung(120,130,60,112,function(){
 for(i=0;i<5;i++){a=Math.PI+(i+.5)/5*Math.PI;klumpen(Math.cos(a)*24,-6+Math.sin(a)*8,6.5,5,f.stein,{k:k+i,v:.42})}
 for(var y=-13;y<3;y++)for(var x=-20;x<=20;x++)if(x*x/400+(y+5)*(y+5)/56<1)P(x,y,T([hex('140d0a'),hex('241712'),hex('3a2018'),hex('8a2a14'),hex('d85a1e')],.15+rau(x/3+20,y/2+20,k)*.75,x+50,y+50));
 brett(-21,-3,15,-15,8,{r:C.rinde,v:.3,rund:1,k:k+3});brett(20,-2,-13,-16,8,{r:C.rinde,v:.34,rund:1,k:k+4});brett(-4,1,5,-19,7,{r:C.rinde,v:.28,rund:1,k:k+5});flamme(0,1);
 for(i=0;i<6;i++){a=(i+.4)/6*Math.PI;klumpen(Math.cos(a)*25,-3+Math.sin(a)*8,7,5.5,f.stein,{k:k+i+20,v:.5})}
 // zwei Astgabeln, daran ein Stiefel am Spieß: das Abendessen des Letzten, der hier einbrach
 brett(-38,0,-37,-44,5,{r:f.holz,rund:1,k:k+6});brett(-37,-38,-43,-49,3,{r:f.holz,k:1});brett(-37,-38,-31,-50,3,{r:f.holz,k:2});brett(38,1,37,-43,5,{r:f.holz,rund:1,k:k+7});brett(37,-37,31,-48,3,{r:f.holz,k:3});brett(37,-37,43,-49,3,{r:f.holz,k:4});brett(-46,-45,46,-44,4,{r:f.holz,v:.6,rund:1,k:k+8});
 brett(9,-51,9,-31,10,{r:C.leder,v:.5,k:k+9});klumpen(14,-32,10,5,C.leder,{k:k+10,v:.45,rau:.1,unten:-29});kasten(4,-52,11,3,C.leder[5]);kasten(5,-28,19,2,C.leder[0])},{})}
function barrikade(b,k){var f=F(b),x;return zeichnung(170,130,85,108,function(){
 brett(-50,-52,-22,0,9,{r:f.holz,v:.4,rund:1,k:k+1,spitz:9});brett(16,-54,46,-1,9,{r:f.holz,v:.4,rund:1,k:k+2,spitz:9});
 for(x=-3;x<=3;x++)brett(x*15-12+hs(x+9,k,2)*4,-58-hs(x+9,k,1)*10,x*15+6,-12,6,{r:f.brett,v:.55,rund:1,k:k+x+30,spitz:11});
 brett(-60,-27,58,-30,12,{r:f.holz,v:.52,rund:1,k:k+3,zack:4});brett(-22,-54,-52,2,9,{r:f.holz,v:.55,rund:1,k:k+4,spitz:9});brett(48,-52,18,3,9,{r:f.holz,v:.55,rund:1,k:k+5,spitz:9});
 for(var i=0;i<3;i++){seil(-43,-34+i*4,-31,-23+i*4,0,3);seil(27,-35+i*4,40,-24+i*4,0,3)}
 schild(-1,-40,Math.max(60,wahl('barrikade',b,k).length*7+16),17,[[wahl('barrikade',b,k),1]],{k:k+11,r:f.brett,schief:.05});
 schild(5,-20,Math.max(60,wahl('barrikade2',b,k).length*7+10),14,[[wahl('barrikade2',b,k),1]],{k:k+12,r:C.grau,schief:-.03})},{schnee:b.schnee?4:0})}
function glocke(b,k){var f=F(b);return zeichnung(130,150,65,132,function(){var y,x;
 brett(-30,2,-28,-88,9,{r:f.holz,rund:1,k:k+1});brett(30,2,28,-88,9,{r:f.holz,rund:1,k:k+2});brett(-28,-62,-13,-80,5,{r:f.holz,k:k+3});brett(28,-62,13,-80,5,{r:f.holz,k:k+4});brett(-39,-84,39,-84,10,{r:f.holz,v:.58,rund:1,k:k+5});dach(0,-108,96,20,f.dach,k,{oben:74,lage:10});
 kasten(-3,-79,6,7,C.eisen[3]);for(y=0;y<34;y++){var t=y/34,w=6+t*6+Math.pow(t,5)*9+(y<4?-3+y*.7:0);for(x=-Math.round(w);x<=w;x++){var v=.62-(x/w)*.34-(x/w>.55?.14:0)+(y>28?.12:0)-(y===27||y===9?.28:0)+(rau(x/3+30,y/4+30,k)-.5)*.16;if(x<-w*.35&&x>-w*.62)v+=.2;P(x,-73+y,T(C.bronze,v,x+40,y+40))}}
 kasten(-20,-40,41,2,C.bronze[1]);klumpen(1,-36,4,4,C.eisen,{k:k,rau:.05});seil(2,-34,5,-8,0,3);klumpen(5,-6,3,4,C.seil,{k:k,rau:.1});
 schild(0,-31,Math.max(78,wahl('glocke',b,k).length*7+12),26,[[wahl('glocke',b,k),1],[wahl('glocke2',b,k),1]],{k:k+8,r:f.brett,schief:-.02})},{schnee:b.schnee?4:0})}
function huette(b,k){var f=F(b);return zeichnung(170,120,70,98,function(){var i,x,y;
 for(i=0;i<8;i++)brett(-28+i*8,-40-(4-Math.abs(i-3.5))*5.5,-28+i*8,1,8,{r:f.brett,v:.46+hs(i,k,4)*.14,k:k+i,zack:2});
 for(y=-30;y<1;y++)for(x=-13;x<=13;x++){var q=y<-17?x*x+(y+17)*(y+17)<169:1;if(q)P(x,y,T([hex('0a0706'),hex('140d0a'),hex('201610')],.25+(y+30)/60+(hs(x>>1,y>>1,k)-.5)*.3,x+30,y+60))}
 for(i=0;i<9;i++){var a=Math.PI+i/8*Math.PI;P(Math.cos(a)*14,-17+Math.sin(a)*14,f.brett[7]);P(Math.cos(a)*14.6,-17+Math.sin(a)*14.6,f.brett[6])}
 // zwei Dachflächen, die linke im Licht
 for(i=0;i<6;i++){var u=i/6;brett(-3-u*36,-66+u*32,-14-u*36,-56+u*32,13,{r:f.dach,v:.68-(i%2)*.06,k:k+i+20,zack:4});brett(3+u*36,-66+u*32,14+u*36,-56+u*32,13,{r:f.dach,v:.42-(i%2)*.06,k:k+i+40,zack:4})}brett(-2,-72,3,-60,8,{r:f.holz,v:.6,k:k});
 schild(0,-44,Math.max(38,wahl('huette',b,k).length*7+6),13,[[wahl('huette',b,k),1]],{k:k+9,r:C.bleich});
 // Pflock, Kette, letztes Glied aufgebogen; Napf mit Knochen
 brett(36,2,35,-13,6,{r:f.holz,rund:1,k:k+60});for(i=0;i<9;i++){x=38+i*5.2;y=-3+Math.sin(i*.9)*4;for(a=0;a<7;a+=.5)if(i<8||a>1.6)P(x+Math.cos(a)*3.2,y+Math.sin(a)*2.1,C.eisen[a>3?6:3])}
 klumpen(-46,-2,11,5,C.leder,{k:k+61,rau:.05,v:.6});for(x=-8;x<=8;x++)for(y=-2;y<=2;y++)if(x*x/64+y*y/5<1)P(-46+x,-5+y,hex('1c120c'));brett(-54,-9,-39,-4,3,{r:C.knochen,v:.8,k:3});klumpen(-55,-10,2.6,2.6,C.knochen,{k:1,v:.8});klumpen(-38,-3,2.6,2.6,C.knochen,{k:2,v:.8})},{schnee:b.schnee?4:0})}
function turm(b,k){var f=F(b);return zeichnung(210,300,105,276,function(){var i,x;
 // hintere Beine und Streben, dann Leiter, vordere Beine, Bühne, Dach
 brett(-28,-12,-24,-150,8,{r:f.holz,v:.3,rund:1,k:k+1});brett(30,-12,26,-150,8,{r:f.holz,v:.28,rund:1,k:k+2});brett(-28,-30,28,-92,6,{r:f.brett,v:.28,k:k+3});brett(28,-30,-27,-92,6,{r:f.brett,v:.26,k:k+4});
 brett(-12,-2,-6,-146,5,{r:f.brett,v:.6,k:k+5});brett(10,-2,12,-146,5,{r:f.brett,v:.56,k:k+6});for(i=0;i<12;i++)if(i!==4)brett(-14+i*.5,-10-i*12,13+i*.2,-11-i*12+(i===7?6:0),4,{r:f.brett,v:.66,k:k+i+7});
 brett(-46,2,-38,-152,11,{r:f.holz,v:.52,rund:1,k:k+20});brett(47,2,38,-152,11,{r:f.holz,v:.46,rund:1,k:k+21});brett(-44,-32,-20,-60,6,{r:f.brett,v:.55,k:k+22});brett(45,-32,21,-60,6,{r:f.brett,v:.45,k:k+23});brett(-44,-66,42,-128,7,{r:f.brett,v:.56,k:k+24,nagel:[5,100]});brett(-42,-128,-20,-112,7,{r:f.brett,v:.5,k:k+25});
 for(i=0;i<9;i++)brett(-60+i*13.6,-158,-60+i*13.6,-142+hs(i,k,3)*4,13,{r:f.brett,v:.4+hs(i,k,2)*.2,k:k+30+i,zack:3});brett(-64,-158,64,-158,7,{r:f.holz,v:.66,rund:1,k:k+40});
 // Pfosten und dunkler Innenraum
 for(x=-46;x<=46;x++)for(i=-214;i<-160;i++)P(x,i,T([hex('120c09'),hex('1e140e'),hex('2c1e15')],.35+(i+214)/120+(hs(x>>1,i>>1,k)-.5)*.3,x+60,i+300));
 brett(-50,-156,-50,-222,8,{r:f.holz,v:.55,rund:1,k:k+41});brett(50,-156,50,-222,8,{r:f.holz,v:.42,rund:1,k:k+42});
 for(i=0;i<8;i++)brett(-54+i*15.4,-160,-54+i*15.4,-186-hs(i,k,7)*6,14,{r:f.brett,v:.46+hs(i,k,6)*.16,k:k+50+i,zack:4});brett(-60,-180,60,-181,6,{r:f.holz,v:.62,rund:1,k:k+60});
 // Schild außen dran, Laterne, Speere griffbereit
 for(i=-14;i<=14;i++)for(x=-14;x<=14;x++){var d=Math.hypot(x,i);if(d<14)P(-32+x,-172+i,d<3.5?T(C.bronze,.75-x*.04-i*.04,x+30,i+30):d>11.5?T(C.eisen,.6-x*.03-i*.03,x+30,i+30):T((Math.floor((Math.atan2(i,x)+Math.PI)/Math.PI*4)&1)?C.rot:C.knochen,.62-x*.02-i*.02,x+30,i+30))}
 brett(26,-184,30,-216,3,{r:f.brett,v:.6,k:1});brett(33,-184,35,-218,3,{r:f.brett,v:.6,k:2});for(i=0;i<9;i++){kasten(30-(i<5?i/2:(8-i)/2),-225+i,1+(i<5?i:8-i),1,C.eisen[6]);kasten(35-(i<5?i/2:(8-i)/2),-227+i,1+(i<5?i:8-i),1,C.eisen[5])}
 kasten(10,-212,10,13,C.eisen[1]);kasten(12,-210,6,9,FL[4]);kasten(14,-208,2,6,FL[5]);kasten(14,-216,2,4,C.eisen[3]);
 dach(0,-262,148,46,f.dach,k,{oben:26,lage:11});brett(-16,-262,16,-262,7,{r:f.holz,v:.6,rund:1,k:k+61});
 schild(6,-138,Math.max(66,wahl('turm',b,k).length*7+12),16,[[wahl('turm',b,k),1]],{k:k+70,r:C.bleich,schief:.04})},{schnee:b.schnee?6:0})}
var MALER={feuer:feuer,barrikade:barrikade,glocke:glocke,huette:huette,turm:turm};
function male(g,d,b){var k=((b.seed^d.x*31^d.y)>>>0)%9000+100;if(d.art==='haufen')return haufen(g,d.w,d.fuell,d.eigen,b);var B=MALER[d.art](b,k);g.drawImage(B.c,-B.ax,-B.ay)}
// bewegte Flamme über dem Feuer; in Bild 0 so wie im stehenden Bild, sechs Bilder im Kreis
function feuerteil(p){return{x:p.x-30,y:p.y-86,b:60,h:80,n:6,fps:9,hell:true,male:function(g,i){var B=zeichnung(60,80,30,86,function(){flamme(i,1.08)},{umriss:0});g.drawImage(B.c,0,0)}}}

// ── Haufen ──
function haufen(g,w,f,eigen){if(eigen){g.save();eigen(g,f,H);g.restore();return}G.AT3RAUBLADEN.malHaufen(g,w,f,!!G.AT3BETRIEBPLATZ.TIERE[w],1)}
function haufenbild(e,f){var X=G.AT3BETRIEBPLATZ;return H.bild(X.HB,X.HH,X.HB>>1,X.HH-12,function(g){haufen(g,e.w,f,e.eigen)})}

// ── Karrenplatz: zertretener Boden, zwei Radspuren vom unteren Rand, Bremskeile, ein Pfosten mit Ring ──
function karrenplatz(g,kp,b){var X=kp[0]-75,Y=kp[1]+2,s=b.seed&0xffff,i,x,y,schnee=b.schnee||b.biom===9,dk=schnee?'rgba(70,84,108,':'rgba(38,24,12,',hell=schnee?'rgba(246,250,255,':'rgba(255,236,196,';
 function fleck(x,y,br,ho,c,a){g.fillStyle=c+a.toFixed(2)+')';g.fillRect(Math.round(x),Math.round(y),br,ho)}
 for(y=-46;y<=38;y+=2)for(x=-190;x<=210;x+=2){var d=x*x/36100+y*y/1700+(rau(x/26+80,y/12+80,s)-.5)*.9;if(d<.8)fleck(X+60+x,Y-6+y,2,2,dk,.13+(hs(x,y,s)<.4?.08:0)+(d<.45?.09:0))}
 // Spuren: Bogen von links unten zum Karren; Rille dunkel, unterer Rand hell aufgeworfen, dazwischen Tritte der Zieher
 for(var r=0;r<2;r++)for(i=0;i<=700;i++){var t=i/700,px=X-620+620*t,py=Y+(r?9:-9)+Math.pow(1-t,2.2)*46+Math.sin(t*9+s%7)*3;if(px<0||hs(i>>2,r,s+4)>t*4)continue;if(rau(i/14+60,r+60,s+3)<.2)continue;fleck(px,py,2,4,dk,.34);fleck(px,py+4,2,2,hell,.2);if(hs(i,r,s)<.12)fleck(px,py-2,3,2,hell,.16)}
 for(i=0;i<26;i++){x=X-560+i*22;y=Y+Math.pow(1-(x-X+620)/620,2.2)*46+(i%2?3:-3);if(x>4&&i>4&&x<X-30){fleck(x,y,7,4,dk,.26);fleck(x+1,y+4,6,1,hell,.18)}}
 var f=F(b),B=zeichnung(60,40,30,30,function(){brett(-20,0,-6,-9,9,{r:f.brett,v:.62,k:s%50,zack:2});brett(20,0,7,-9,9,{r:f.brett,v:.5,k:s%50+3,zack:2})});g.drawImage(B.c,X-30,Y-18);
 B=zeichnung(40,80,20,70,function(){brett(0,2,1,-46,10,{r:f.holz,rund:1,k:s%90});for(var a=0;a<6.3;a+=.12){P(-1+Math.cos(a)*6,-30+Math.sin(a)*6,C.eisen[a>3?6:3]);P(-1+Math.cos(a)*5,-30+Math.sin(a)*5,C.eisen[2])}seil(-5,-27,-8,0,3,3)},{schnee:b.schnee?4:0});H.schatten(g,B,X-128,Y-24);g.drawImage(B.c,X-148,Y-94)}

// ── Boden der alten Geländekarte ohne Licht: Himmel behält seine Tageszeit, das Licht legt kampfkarte.js mit den Feuern darüber ──
function gelaende(g,b){var FP=G.AT3FANGPLATZ,K=G.AT3KAMPFKARTE,m=FP.groesse(b),A=K.tagbild&&K.tagbild(),q={};if(!A){for(var k in b)q[k]=b[k];q.ohneLicht=1;A=FP.punkte(q)}
 var c=H.leinwand(m.B,m.Z);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(A.buffer),m.B,m.Z),0,0);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,m.W,m.H)}

G.AT3BETRIEBZEICHNER={C:C,FASSUNG:FASSUNG,werkzeug:werkzeug,male:male,feuerteil:feuerteil,haufenbild:haufenbild,karrenplatz:karrenplatz,gelaende:gelaende};
})(typeof self!=='undefined'?self:globalThis);
