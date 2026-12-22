// WAS DIE DATEI TUT: Kampfkarte „Gebirge“ (KF11, KAMPFKARTEN_FAHRPLAN.md): Der Ausblick ist umsonst. Der Rückweg nicht. Ein Hochplateau über den Wolken: Felsplatten, Geröll, Almgras, unten und an einer Ecke bricht der Fels ab.
// Der Pfad kommt vom Horizont herauf und endet an der Kante. Hinauf ist frei, hinunter kostet 500; wer das nicht hat, ist noch da oder schon unten.
// Gemalt Punkt für Punkt in einen Puffer Z wie in wueste.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. L.tief(x,y) > 0 = jenseits der Kante. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart, Felsstufen aus einem Stufenbild (LV), Abgrund mit Nebel, dann H.malWeg, dann Steine und Gras im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa zwei Drittel, an der Kante die Szenen aus SZ.
(function(){'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 platte:R('45475a 5e5f6d 78767c 918b85 a89f91 beb29e d2c6ae e7dcc6'),
 fels:R('2c2e40 414459 5a5d70 757683 918f92 aea9a2 cac2b2 e6dcc8'),
 wand:R('29283a 3d3a4c 554f5d 70666b 8b7f7c a89a8e c6b7a4'),
 geroell:R('3f4152 575967 70707a 8a8789 a49e97 bdb4a6 d8cdba'),
 kies:R('4f4b53 696265 847a76 9d9186 b5a896 ccbea8 e0d3bc'),
 gras:R('1b3320 28492a 386134 4d7b3b 679544 85ae55 a6c56e c8dc94'),
 moos:R('22371d 355227 4d6f2f 688b3b 86a74e a7c068'),
 flechte:R('6b5140 8c6a3f ae8544 c9a355 dfc27c eedca8'),
 see:R('123b4c 1d5667 2f7684 4e979c 7db7b4 b2d5cf e6f3ee'),
 pflaster:R('43444d 5a5a60 726f70 8a8582 a19a92 b8afa3 cfc5b5 e2d9c8'),
 nebel:R('8399bb a0b4cf bccbde d3deea e6edf3 f6f9fa'),
 rinde:R('2b1a18 47291f 66402b 865a3a a5764e c1946a d8b48c'),
 nadel:R('0e2420 17362b 224b36 316241 44794c 5f925a 80ab6c a5c587'),
 holz:R('271b18 3d2b22 574030 745840 917252 ac8d68 c5a984 dcc6a4 efe2c8'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('5b4f3f 84755c a99a7c c7b999 ddd1b2 eee5cb faf5e6'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('3d170c 5b2413 7a341c 994828 b76038 ce7c4e e09a6c efbb92'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 blau:R('1a2c4a 28446a 3b628c 5785ad 82aac8 b4cfdf'),
 weiss:R('8a7f70 a89d8c c2b8a6 d8cfbe eae3d4 f8f4ea'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 seil:R('4a3820 66502e 846a3e a28752 bda36a d3bd86 e6d5a6'),
 kaese:R('8a5a16 b57e22 d9a336 efc254 f8da80 fdeeb4'),
 schnee:R('7488ad 8fa3c4 aabcd8 c5d3e6 dce6f0 eef3f8 fcfdfe'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};
function t(k){return H.t(k)}
var HO=C.holz,KN=C.kno;
var UM=hex('1b1720'),TINTE=hex('1a0e08'),FARBE=hex('9c2418');

// Punkte
function puffer(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=flo(x)-Z.x;y=flo(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=flo(x)-Z.x;y=flo(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=flo(v*n+(hs(x>>1,y>>1,77)-.5)*.5);return r[i<0?0:i>=n?n-1:i]}
function Q(x,y,r,v){P(x,y,T(r,v,x,y))}
function kas(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function lin(ax,ay,bx,by,c,w){var n=Math.ceil(ma(abs(bx-ax),abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)kas(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
// Streifen von A nach B: ruft f(x,y,s,t,L) für jeden Punkt; s längs, t quer
function strecke(ax,ay,bx,by,w,f){var L=hyp(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=abs(dy)*m+1,Y=abs(dx)*m+1,
 x0=ma(flo(mi(ax,bx)-X),Z.x),x1=mi(Math.ceil(ma(ax,bx)+X),Z.x+Z.b-1),y0=ma(flo(mi(ay,by)-Y),Z.y),y1=mi(Math.ceil(ma(ay,by)+Y),Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
// Brett, Balken, Ast. o: v Helligkeit, k Seed, rund, zack (Enden ausgefranst), w2 Dicke bei B, rinde
function brett(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=hyp(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
 strecke(ax,ay,bx,by,ma(w,o.w2||0),(x,y,s,t)=>{var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(flo(t/3),k,8)*z||L-s<hs(flo(t/3),k,9)*z))return;
  var v=v0+(rau(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)-.5)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;Q(x,y,r,v)})}
// Runder, unregelmäßiger Körper: Stein, Beere, Schädel, Topf. moos: oben bewachsen
function klu(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=flo(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=flo(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.moos&&v+(rau(x/9,y/6,k+42)-.5)*1.1<-.72+o.moos?T(C.moos,l+.05+(hs(x>>1,y>>1,k)-.5)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/ma(rx,ry))kas(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

// Bilder: malen, Umriss, Schnee, Fußschatten; Nullpunkt ax,ay
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 if(nacht&&!o.leuchtet)mond(d,.42);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// Schrift: k = Größe eines Punkts, schief = Steigung
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=run(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kas(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kas(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||HO,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{kas(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}
function bsch(w,h,z,schief,k,r,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,r);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}
// Schild auf zwei Beinen, Oberkante y
function sch(cx,y,w,z,k,s){var h=z.length*14+2;[-1,1].forEach(d=>{brett(cx+d*w*.32,y+h-4,cx+d*w*.32,y+h+11,4,HO,{k:k+d})});bsch(w,h,z,s==null?.03:s,k,HO,cx,y)}
// Vieleck, in dem X,Y liegt: VS Abstand zur Fuge, VB Zufall des Stücks, VX,VY Richtung zu seiner Mitte
var VS,VB,VX,VY;function zelle(X,Y,gb,gh,k){var gx=flo(X/gb),gy=flo(Y/gh),m1=1e9,m2=1e9,p=gb/gh;for(var a=-1;a<2;a++)for(var e=-1;e<2;e++){var ux=(gx+a+.1+hs(gx+a,gy+e,k)*.8)*gb-X,uy=((gy+e+.1+hs(gx+a,gy+e,k+1)*.8)*gh-Y)*p,d=ux*ux+uy*uy;if(d<m1){m2=m1;m1=d;VB=hs(gx+a,gy+e,k+2);VX=ux;VY=uy}else if(d<m2)m2=d}VS=sqrt(m2)-sqrt(m1)}
// Schutt am Fuß, dazwischen Gras
function schutt(x,y,w,n,k){for(var i=0;i<n;i++){var X=x+(hs(k,i,31)-.5)*w,Y=y+hs(k,i,32)*8,l=2.5+hs(k,i,33)*5;if(i%4===3)buschel(X,Y,8+hs(k,i,34)*7,k+i,C.gras);else klu(X,Y,l*1.25,l*.8,C.fels,{k:k+i,v:.6,korn:.2})}}
function buschel(x,y,h,k,r){for(var i=0;i<9;i++){var n=(i-4)*.17,l=h*(.6+hs(i,k,83)*.6);for(var s=0;s<l;s++)P(x+i*1.2-5+n*s*(.5+s/l),y-s,r[mi(r.length-1,run(1+s/l*4.6+(i&1)*.6))])}}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={kasse:[92,176,270,310],stollen:[118,142,300,270],turm:[62,262,230,430],wackel:[70,196,230,340],gipfel:[74,216,230,370],kiefer:[132,246,320,400],latsche:[62,62,200,170],fels:[62,70,200,170]},RING=[1040,800,470,212];
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,W=H.lauf,hoch=b.wasser===1,MAX=W?12:14,sd=b.seed%977;      // s: Seite der abgebrochenen Ecke (1 rechts)
 function nah(x,y,m,h){return W?!W.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 // Die Kante: unten quer, an einer Ecke hinauf bis zur Brücke. Der Weg und der Fluss behalten ihren Grat
 var kt=690+r()*130,e=1040+s*980;if(W){if(W.l===2||W.l===3){s=W.l===2?1:-1;e=1040+s*980;kt=ma(kt,760)}else{if(W.hoch(e)>W.hoch(2080-e)){s=-s;e=2080-e}kt=ma(kt,W.hoch(e)+190)}}else if(b.strasse)kt=ma(kt,H.wegY(e)+150);
 var ecke=kt<1090,rand=x=>{var k=ecke?(s*(x-1040)-850)/64:0;k=k<0?0:k>1?1:k;k=k*k*(3-2*k);return(1259+(H.rau(x/120,1,sd)-.5)*24+(H.rau(x/24,2,sd)-.5)*11)*(1-k)+(kt+(H.rau(x/20,4,sd)-.5)*20)*k};
 L.rand=rand;L.kt=ecke?kt:0;L.seite=s;L.tief=(x,y)=>{return b.wasser===3?-99:y-rand(x+(ecke&&s*(x-1040)>780?(H.rau(y/52,7,sd)-.5)*56+(H.rau(y/14,8,sd)-.5)*22:0))};
 function fest(x,y,m){return trocken(x,y,m)&&L.tief(x-m,y)<-14&&L.tief(x+m,y)<-14}
 var pa=r()*6,px=820+r()*440;L.pfad=y=>{return px+(1040-px)*mi(1,ma(0,(y-200)/480))+sin(y/84+pa)*30};L.blick=px;
 // Unten: wo der Pfad zur Kante läuft und nicht wiederkommt
 L.rx=1040-s*(170+r()*250);for(i=0;i<30&&(nah(L.rx,1240,90)||!trocken(L.rx,1240,90));i++)L.rx=420+r()*1240;L.ab=y=>{return 1040+(L.rx-1040)*mi(1,ma(0,(y-800)/420))+sin((y-800)/70)*16};
 // Rinnsal: von hinten um die Mitte herum und über die Kante
 var ra=r()*6;L.bach=!W&&(b.wasser===0||b.wasser===2||b.wasser===4)?y=>{return 1040+s*(330+270*mi(1,ma(0,(y-300)/420))+(y>1000?-(y-1000)*.3:0))+sin(y/66+ra)*24+sin(y/23+ra)*6}:null;
 function bn(x,y,m){return L.bach&&abs(x-L.bach(y))<m}
 function geht(x,y,R0,h,br){return!(x>610&&x<1470&&y>610&&y<985||nah(x,y,R0+16,h)||y-R0<864&&y+R0>738||!fest(x,y,54)||bn(x,y,ma(R0+20,br*.95))||abs(x-L.pfad(y))<R0+46&&y<700||abs(x-L.ab(y))<R0+40&&y>850||L.some(q=>{return h&&q.ho>140&&abs(q.x-x)<(q.br+br)*.95||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>74?146:110)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<br*.7+R0}))}
 function platz(art,n,R0,ys,o,xs){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n&&L.length<MAX;i++)for(var t=0;t<80;t++){var x=run(xs?1040+(t<50?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));if(geht(x,y,R0,h,G[0])){L.push(ding(art,x,y,R0,flo(r()*1e6),o));break}}}
 platz('stollen',1,50,[440,560],{},[-690,-330]);platz('kasse',1,42,[930,1130],{},[-700,-330]);platz('wackel',1,32,[430,680]);platz('gipfel',1,36,[430,690]);platz('turm',1,36,[420,600],{b:1});
 platz('kiefer',1+(w>1),24,[430,690]);platz('fels',1+(f>1),34,[900,1180]);platz('latsche',1+(w>0),22,[900,1190]);platz('fels',1+(f>2),34,[430,690]);platz('latsche',2,22,[430,690]);platz('kiefer',w>2?1:0,24,[1000,1180]);
 // Rand: Türme, Kiefern, Latschen, Brocken. In der Mitte bleibt der Ausblick frei
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 var A=['latsche','kiefer','fels','turm','latsche','fels'];if(w>1)A[5]='kiefer';
 if(!hoch)for(x=20+r()*90;x<2080;x+=165-w*12+r()*110){y=run(316+r()*42);q=A[flo(r()*6)];if(abs(x-L.pfad(y))<84||bn(x,y,60)||!trocken(x,y,24))continue;if((q==='turm'||q==='kiefer')&&(abs(x-L.blick)<430||L.some(o=>{return o.zier!=null&&o.ho>200&&abs(o.x-x)<(o.art===q?330:190)})))q=x&1?'latsche':'fels';if(nah(x,y,20,GROSS[q][1]>99?GROSS[q][1]:0))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=440+r()*60;y<1240;y+=136-w*12+r()*90){q=A[flo(r()*6)];x=q==='turm'?-6+r()*50:30+r()*120;x=run(n<0?x:2080-x);if(!trocken(x,y,30)||L.tief(x,y)>-30||ecke&&n===s&&y>kt-60||nah(x,y,44,GROSS[q][1]>99?GROSS[q][1]:0)||L.some(o=>{return hyp(o.x-x,o.y-y)<124||q==='turm'&&o.art===q&&o.zier!=null&&abs(o.x-x)<300&&abs(o.y-y)<360}))continue;zier(q,x,run(y))}
 L.nah=nah;L.trocken=trocken;L.fest=fest;L.bn=bn;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||abs(o.x-x)<o.br*.86+(o.zier!=null?0:48)&&y<o.y&&y>o.y-o.ho||o.r&&o.mb>225&&o.art!=='kiefer'&&abs(o.x-x)<150&&y>o.y-20&&y<o.y+(o.art==='wackel'||o.art==='gipfel'?96:60)})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Große Dinge
// Fels in kantigen Stücken: W(y) halbe Breite, m(y) Mitte; Absätze oben hell und mit Gras
function klotz(y0,y1,W,m,r,k,bb,hh,v,o){o=o||{};for(var y=flo(y0);y<y1;y++){var w=W(y),c=m(y),A=w*(1+(rau(y/15,1,k)-.5)*.36+(rau(y/5,1,k+1)-.5)*.1),B=w*(1+(rau(y/13,4,k)-.5)*.4+(rau(y/5,4,k+1)-.5)*.1);for(var x=flo(c-A);x<=c+B;x++){var u=(x-c)/w;if(y>y1-10&&rau(x/7,1,k+6)*12<y-y1+10)continue;
  zelle(x+(rau(x/17,y/13,k+3)-.5)*12+y*.2,y+(rau(x/21,y/15,k+4)-.5)*10-x*.14,bb,hh,k+60);var l=(v||.56)-u*.2-(u>.34?.14:0)+(VB-.5)*.34+(VS<1.7?-.26:VS<4.6?(VY>0||VX>bb*.2?.2:-.09):0)+ma(-.1,mi(.1,(VX+VY)*.0035))+(rau(x/5,y/5,k)-.5)*.18;
  if(VS<7+hs(x>>1,2,7)*4&&VS>1.6&&VY>bb*.2&&VB>(o.gras==null?.6:o.gras))Q(x,y,C.gras,.55-u*.2+(hs(x,y>>1,3)-.5)*.3);else Q(x,y,rau(x/8,y/8,k+8)+rau(x/30,y/30,k+9)*.5>1.15?C.flechte:r,l)}}}
// Kissen aus Nadeln [x,y,rx,ry], von hinten nach vorn
function kissen(B,k){B.forEach((q,i)=>{klu(q[0],q[1]+3,q[2],q[3],C.nadel,{k:k+i,v:.2,rau:.3});var m=run(q[2]*q[3]/7);for(var j=0;j<m;j++){var v=-1+2*j/m,u=(hs(j,k+i,2)*2-1)*sqrt(ma(.05,1.08-v*v)),x=q[0]+u*q[2],y=q[1]+v*q[3],l=.6-u*.2-v*.27+(hs(j,k+i,3)-.5)*.24;for(var n=-2;n<3;n++)lin(x,y,x+n*2.6,y-6+abs(n)*1.8,T(C.nadel,l+(n<0?.09:n>0?-.07:.02),x|0,y|0))}})}
// Bergkiefer: der Wind hat sie erzogen
function kiefer(k){var P1=[[0,8],[7,-46],[-7,-104],[16,-158],[52,-196]],i,r=C.rinde;kissen([[-30,-128,27,11],[72,-150,33,12],[30,-176,34,12]],k);
 for(i=0;i<5;i++){var s=i%2?1:-1;brett(s*4,0,s*(16+i*6),9+i%3*3,8,r,{rund:1,w2:2,k:i,rinde:1,v:.45})}
 [[-5,-98,-34,-120,8],[14,-150,74,-144,8],[34,-178,98,-188,7],[10,-140,-2,-196,6]].forEach((a,i)=>{brett(a[0],a[1],a[2],a[3],a[4],r,{rund:1,w2:3,k:k+i,rinde:1})});
 for(i=0;i<4;i++){brett(P1[i][0],P1[i][1],P1[i+1][0],P1[i+1][1]-2,21-i*3.4,r,{rund:1,w2:17.6-i*3.4,k:k+3,rinde:1,v:.56});klu(P1[i+1][0],P1[i+1][1],8.6-i*1.6,7,r,{k:i,v:.54,rau:.1})}
 brett(8,-50,-22,-66,6,C.kno,{rund:1,w2:2,k:4,v:.5,zack:5});kissen([[-4,-206,29,12],[54,-206,38,15],[98,-194,28,12],[80,-226,31,12],[26,-226,27,11]].map((q,i)=>{return[q[0]+(hs(k,i,1)-.5)*10,q[1]+(hs(k,i,2)-.5)*8,q[2],q[3]]}),k+9);schutt(0,6,60,7,k)}
function latsche(k){var i;for(i=0;i<5;i++)brett((i-2)*5,4,(i-2)*20,-18-i%2*9,5,C.rinde,{rund:1,w2:3,k:i,rinde:1});kissen([[-30,-16,24,12],[28,-18,27,13],[-8,-30,27,14],[14,-10,25,11],[-20,-4,22,9]].map((q,i)=>{return[q[0]+(hs(k,i,1)-.5)*10,q[1]+(hs(k,i,2)-.5)*6,q[2],q[3]]}),k);for(i=0;i<5;i++)klu(-34+hs(k,i,5)*68,-8-hs(k,i,6)*24,2.6,3.4,C.rinde,{rau:.05,v:.6})}
function felsen(k){var a=k%3,h=[62,44,68][a];klotz(-h,12,y=>{return[11+mi(27,(y+62)*1.15)+(y+62)*.12,26+mi(20,(y+44)*1.6),9+mi(12,(y+68)*.9)+(y+68)*.2][a]},y=>{return[8+(y+30)*.22,2,14-(y+30)*.24][a]},C.fels,k,[30,38,24][a],[24,20,34][a],.6);if(a!==1)klotz(-32-a*5,14,y=>{return 8+mi(17,(y+32+a*5)*1.2)},y=>{return-30-(y+10)*.2},C.fels,k+1,22,17,.64);else klu(24,-46,15,9,C.platte,{k:k,v:.62,moos:.4});klu(42,8,12,8,C.fels,{k:k+2,v:.55});schutt(0,10,96,7,k)}
function turm(k){var a=hs(k,2,1)*6,h=212+hs(k,1,1)*36;klotz(-h,10,y=>{var q=(y+h)/h;return(8+q*22+15*q*q+7*sin(q*11+a))*(q<.06?.45+q*9:1)},y=>{return sin(y/70+a)*9},C.fels,k,25,34,.6);klotz(-h*.52,12,y=>{var q=(y+h*.52)/h/.52;return 8+q*17},y=>{return-30+y*.03},C.fels,k+1,20,26,.64);klotz(-h*.34,14,y=>{return 7+(y+h*.34)/h*46},y=>{return 33},C.fels,k+2,19,22,.5);schutt(0,10,110,10,k)}
// Am Turm: Haken, daran ein Handschuh, der noch festhält; darunter hängt das Seil bis zu einem Hut
function haken(){lin(-6,-176,-6,-60,C.seil[1],3);for(var i=0;i<29;i++)kas(-7,-175+i*4,3,2,C.seil[5]);kas(-12,-181,14,4,C.eisen[6]);ring(-6,-174,4,4,C.eisen[5],2);
 klu(-6,-160,7,8,C.leder,{rau:.05,v:.7});for(i=0;i<4;i++)kas(-12+i*3,-168+(i&1),3,7,C.leder[4+(i&1)]);kas(-13,-154,14,5,C.rot[3]);lin(-6,-60,-11,-46,C.seil[4]);lin(-6,-60,-1,-48,C.seil[5]);
 klu(-46,14,15,5,C.leder,{v:.6,rau:.05});klu(-46,9,8,6,C.leder,{v:.66,rau:.05});kas(-54,10,16,2,C.rot[3])}
// Wackelstein: tausend Jahre lang ist nichts passiert
function wackel(k){klotz(-78,10,y=>{var q=(y+78)/88;return 11+q*q*30+(q<.1?5:0)},y=>{return y*.05},C.fels,k,22,17,.56);klotz(-172,-72,y=>{var q=(y+122)/50;return 54*pow(ma(.05,1-pow(abs(q),2.6)),.6)},y=>{return 9-(y+122)*.16},C.fels,k+5,34,27,.62,{gras:.8});
 brett(-44,8,-30,-86,5,HO,{rund:1,k:3,v:.6});kas(-35,-92,12,6,C.leder[4]);schutt(0,8,96,8,k);sch(40,-18,88,[t('wackel1'),t('wackel2')],4,-.03);sandale(-14,15,1);lin(-24,11,-4,11,KN[5],2)}
// Der höchste Punkt, jedes Jahr ein Stein mehr; die Leiter hilft nach
function gipfel(k){klotz(-88,12,y=>{return 25+mi(20,(y+88)*.9)+(y+88)*.12},y=>{return-4+(y+40)*.08},C.fels,k,32,26,.6);[[-4,-98,27,15],[2,-120,21,12],[-3,-138,16,10],[3,-153,11,8],[0,-165,7,5]].forEach((q,i)=>{klu(q[0],q[1],q[2],q[3],i%2?C.platte:C.fels,{k:k+i,v:.6,rau:.12});if(i<2)klu(q[0]-8,q[1]-q[3]+1,9,3,C.moos,{k:i,v:.6})});
 brett(34,10,19,-132,4,HO,{k:2,v:.62});brett(52,10,35,-132,4,HO,{k:3,v:.5});for(var i=0;i<10;i++)if(i!==4)brett(34-i*1.6,0-i*13,52-i*1.8,-1-i*13,4,HO,{k:i,v:.7});lin(0,-168,0,-206,HO[6],2);for(i=0;i<22;i++)for(var y=0;y<13-i*.3;y++)P(2+i,-206+y+sin(i/4)*2,C.rot[y<3?4:3]);schutt(-4,10,110,8,k);sch(-34,-24,106,[t('gipfel1'),t('gipfel2')],6,.02)}
// Stollenmund: Balken, Gleis, Lore. Drinnen war jemand schneller
function stollen(k){var i,x,y;klotz(-134,10,y=>{var q=(y+134)/144;return 26+mi(50,q*170)+q*28},y=>{return sin(y/30)*4-6},C.fels,k,40,31,.58,{gras:.45});
 for(y=-78;y<9;y++)for(x=-33;x<34;x++)Q(x,y,C.glut,.02+ma(0,(y+36)*.003)+(abs(x)>26?.06:0)+(y>-6?.12:0));[[-15,-40],[13,-52]].forEach(p=>{kas(p[0],p[1],3,3,hex('d8c890'));kas(p[0]+8,p[1],3,3,hex('d8c890'))});
 brett(-37,10,-32,-80,12,HO,{rund:1,k:1,rinde:1,v:.6});brett(37,10,33,-80,12,HO,{rund:1,k:2,rinde:1,v:.46});brett(-50,-82,50,-86,15,HO,{rund:1,k:3,rinde:1,v:.62,zack:6});brett(-30,-60,-14,-76,6,HO,{k:5});brett(30,-60,15,-76,6,HO,{k:6,v:.4});
 for(i=0;i<5;i++)brett(-24-i*3,2+i*10,24-i*7,3+i*10,6,HO,{k:i+8,v:.5,zack:4});lin(-15,-6,-28,50,C.eisen[5],3);lin(13,-6,-9,50,C.eisen[6],3);
 lin(44,-78,54,-78,C.eisen[3],2);kas(49,-76,11,14,C.eisen[2]);kas(51,-74,7,10,nacht||abend?C.feuer[4]:C.weiss[2]);kas(54,-74,1,10,C.eisen[2]);
 // Lore voll Helme
 [[62,8],[74,4],[86,9]].forEach((p,i)=>{klu(p[0],p[1]-36,10,9,i%2?C.bronze:C.eisen,{v:.62,rau:.04})});for(y=-34;y<6;y++)for(x=-29;x<30;x++)if(abs(x)<29-(y+34)*.22)Q(75+x,y,C.eisen,.56-x*.006+(y<-30?.25:0)+(abs(x)%19<2?-.18:0)+(rau(x/6,y/5,2)-.5)*.3);[58,90].forEach(X=>{ring(X,8,6,6,C.eisen[1],3);klu(X,8,4,4,C.eisen,{v:.7,rau:0})});
 bsch(84,30,[t('mine1'),t('mine2')],-.03,4,HO,-2,-124);schutt(-64,8,60,7,k)}
// Die Kasse für den Rückweg
function kasse(k){var i,x,y;klotz(-20,10,y=>{return 58},y=>{return 0},C.fels,k,22,13,.6,{gras:2});for(i=0;i<9;i++)brett(-48+i*12,-16,-48+i*12,-108,12,HO,{k:i+4,v:.5+hs(i,k,2)*.16-i*.012});
 kas(-34,-82,68,36,UM);for(y=-80;y<-48;y++)for(x=-32;x<33;x++)Q(x,y,C.glut,.12+(y+80)*.004);
 // Am Schalter: Geldsack, Waage mit Ringen, darüber die Uhr ohne Zeiger
 klu(-14,-54,10,9,C.leder,{v:.6,rau:.1});kas(-18,-66,8,4,C.seil[4]);klu(14,-50,13,4,C.bronze,{v:.7,rau:.03});for(i=0;i<6;i++)ring(6+i*3.4,-54-(i%2)*3,2.4,2.4,C.kaese[3+i%3]);brett(-42,-44,42,-44,8,HO,{v:.72,k:31,zack:2});
 // Markise, dann Schindeln, unten ausgefranst
 for(x=-54;x<55;x++){var z=((x+66)%18)<9;for(y=-98+abs(x)*.02;y<-80+(((x+66)%9)-4>0?3:0)+hs(x>>2,1,k)*3;y++)Q(x,y,z?C.rot:C.weiss,.68-(y+98)*.012)}
 for(i=0;i<4;i++)for(var j=0;j<11;j++){x=-63+j*12.6+(i&1)*5;if(hs(i,j,8)<.06)continue;brett(x+(5-j)*(3-i)*2.4,-150+i*12,x+(5-j)*(2.4-i)*1.6,-133+i*12+hs(i,j,9)*6,12,C.wand,{k:i*20+j,v:.5+hs(j,i,4)*.26,zack:4})}
 lin(58,-104,68,-104,C.eisen[3],2);kas(62,-102,11,14,C.eisen[2]);kas(64,-100,7,10,nacht||abend?C.feuer[4]:C.weiss[2]);kas(67,-100,1,10,C.eisen[2]);
 brett(-70,12,-70,-74,6,HO,{rund:1,k:3});bsch(84,32,[t('kasse1'),t('kasse2')],-.03,8,HO,-52,-42);
 // Pfand der Leute, die weniger als 500 hatten
 sandale(64,14,1);sandale(76,10,2);brett(86,14,78,-34,4,HO,{rund:1,v:.6});klu(92,8,10,8,C.leder,{v:.5});klu(58,2,9,8,C.bronze,{v:.62,rau:.04,unten:4});schutt(6,12,100,6,k)}
var DEFS={turm:turm,kiefer:kiefer,latsche:latsche,fels:felsen,wackel:wackel,gipfel:gipfel,stollen:stollen,kasse:kasse};
function gross(art,f){var G=GROSS[art],w=G[2]-6;return bild(w,G[1]+90,w>>1,G[1]+30,f,{um:art==='latsche'?1:2,schnee:6})}
function vorrat(art,v){var S=vorrat.S,n=art+v;return S[n]||(S[n]=gross(art,()=>{DEFS[art](v*7+3)}))}
function male(g,d){if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);stelle(g,gross(d.art,()=>{DEFS[d.art](d.v%60);if(d.b)haken()}))}
function sandale(x,y,k){for(var j=-3;j<4;j++)for(var i=-10;i<11;i++)if(i*i/100+j*j/(i>0?12:8)<1)P(x+i,y+j,C.leder[j>1?2:5]);lin(x-3,y-3,x+4,y+3,C.leder[1],2);lin(x+4,y-3,x+4,y+2,C.leder[1],2);P(x+4,y-1,C.bronze[6])}
function schaedel(x,y,k){var r=KN;klu(x,y-8,8,8,r,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,r[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function rippen(x,y,n,h){lin(x-n*5,y,x+n*5,y-2,KN[2],3);for(var i=0;i<n;i++)for(var j=0;j<h;j++){var q=j/h;kas(x-n*4.5+i*9+sin(q*2.7)*7,y-j,3-(q*2|0),1,T(KN,.82-q*.15,i,j))}}
function arm(ax,ay,bx,by){knochen(ax,ay,bx,by);var a=Math.atan2(by-ay,bx-ax);for(var i=-1;i<3;i++)lin(bx,by,bx+cos(a+(i-.5)*.35)*8,by+sin(a+(i-.5)*.35)*8,KN[5])}
function kiste(x,y,w,h,k){for(var i=0;i<3;i++)brett(x-w/2,y-h+(i+.5)*h/3,x+w/2,y-h+(i+.5)*h/3,h/3-1,HO,{v:.6,k:k+i,zack:2});kas(x-w/2+2,y-h,3,h,HO[3]);kas(x+w/2-5,y-h,3,h,HO[3])}
// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(C.see,.5+w*.3+(g>.72?.2:0)-mi(.4,n/300)+(n<16?.24:0)+(nacht&&w>.7?.2:0),x,y)}
function feder(x,y,l,n){for(var i=0;i<l;i++){var q=i/l,w=q<.25?0:4*sin((q-.25)/.75*2.8);for(var u=-w;u<=w;u++)P(x+n*i+u,y-i,u===0?KN[4]:C.glut[ma(1,3-(abs(u)>w-1?0:1)+(q>.85?2:0))]);if(!w)P(x+n*i,y-i,KN[4])}}
var ART,LV,NE;      // ART je 2er-Punkt: 1 Felsplatte, 2 Geröll, 3 Almgras, 4 Kies, 5 Weg und Pfad, 6 Moos am Wasser, 7 Pflaster, 8 Flechtenfels, 9 Wasser, 10 Altschnee, 11 Stufe, 12 Abgrund
function nebelreihe(){return abend?R('8d6f8e b68497 d99c98 efb99c f8d5ae fdebca'):C.nebel}
// Abgrund: d Punkte unter der Kante. Erst Wand, dann Nebel
function abgrund(x,y,d,h){var f=(d-46)/120+(rau(x/74,y/22,81)-.5)*1.1+(rau(x/22,y/9,82)-.5)*.3;if(d<4)return C.wand[0];if(f+(h-.5)*.22>.5){var w=rau(x/110,y/15,83)*.62+rau(x/34,y/7,84)*.3;return T(NE,.12+w*.9-mi(.2,ma(0,.8-f)*.4),x,y)}
 zelle(x+(rau(x/26,y/30,86)-.5)*22,y+(rau(x/30,y/22,87)-.5)*26,40,74,85);if(VS<8&&VS>2&&VY>9&&VB>.66)return T(C.gras,.42+(h-.5)*.4,x,y);return T(C.wand,.56+(VB-.5)*.44+(VS<2.4?-.28:VS<6?(VY>0||VX>6?.2:-.08):0)+VX*.008-d*.0018+(d<11?.14:0)+(rau(x/5,y/9,88)-.5)*.26,x,y)}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,W=H.lauf;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);LV=new Uint8Array(GB*GH);NE=nebelreihe();Z=puffer(0,OY,2080,1248);
 var n1=R2(260,120,1),n2=R2(70,40,2),n3=R2(27,18,3),n4=R2(300,140,4),n5=R2(190,90,5),n6=R2(22,14,6),n8=R2(230,120,8),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),pf=netz((x,y)=>{return W?999:mi(y<650?abs(x-L.pfad(y)):999,y>860?abs(x-L.ab(y)):999)}),lr=netz((x,y)=>{return W?W.rand(x,y):999}),
  ba=netz((x,y)=>{return L.bach?abs(x-L.bach(y)):999}),
  te=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330,w=mi(1,ma(0,(sqrt(u*u+v*v)-.86)*3));return 5.5+w*((800-y)/330+(rau(x/300,y/170,95)-.5)*3+(rau(x/60,y/46,96)-.5)*.7)});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){hoch[o]=n2(i,j)*8+n3(i,j)*5+hs(i,j,4)*.8;LV[o]=flo(te(i,j)+(n6(i,j)-.5)*.16)}
 // Spuren im Kies: viele zur Kante, keine zurück. Nur Hufe kommen wieder
 function schritt(x,y,w,s){var X=x-sin(w)*s,Y=y+cos(w)*s*.7;druck(X,Y,8.4,4.2,w,4.6,1);druck(X-cos(w)*11,Y-sin(w)*9,4.2,3.8,w,4.6,.7)}
 if(!W)for(n=0;n<2;n++)for(i=0;i<(n?13:15);i++){y=n?890+i*27:300+i*29;x=n?L.ab(y):L.pfad(y);q=n?L.ab(y+9):L.pfad(y+9);if(L.trocken(x,y,14))schritt(x+(i%3-1)*4,y,Math.atan2(9,q-x),i%2?7:-7)}
 var KA=[],RA=[];for(i=0;i<GB;i++){KA[i]=nw(i,6)>-40?0:8+rau(i/46,1,b.seed%83)*24+flo(rau(i/9,2,3)*3)*4;RA[i]=b.wasser===3?9999:L.rand(i*2)}
 var schnee=b.schnee,ek=L.kt&&b.wasser!==3,br=b.strasse===2?37:24;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;if(j<24&&y<OY+KA[i]){ART[o]=9;continue}
  var h=hs(i,j,30),nn=nw(i,j),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.12,tf=ek&&(x-1040)*L.seite>780?L.tief(x,y):y-RA[i],e,
   v=.55+d*.04+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.08-ma(0,mi(.1,(k-.9)*.14))-(k<.8?.03:0),l0=lr(i,j),ab=ba(i,j)+fr*9,bw=y>1150?7:5+n2(i,j)*3;
  if(tf>0&&!(l0<30+fr*50+mi(26,tf*.2))&&!(W&&W.fluss&&nn>-30+fr*30)){art=12;
   if(nn>fr*18||ab<bw){q=rau(x/3.4,y/60-tf*.004,89);c=tf>120+rau(x/30,y/20,90)*60?abgrund(x,y,tf,h):T(C.see,.55+q*.55-tf*.001,x,y)}else c=abgrund(x,y,tf,h)}
  else if(nn>fr*18){art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.kies[4]}
  else if(ab<bw&&L.trocken(x,y,0)){art=9;q=rau(x/5,y/16,71);c=ab<bw-2.4?T(C.see,.4+q*.6,x,y):C.see[1]}
  else{var pp=pf(i,j)+fr*30,w=we(i,j)+fr*(b.strasse===2?10:20),m=n2(i,j),gr=n4(i,j)*.72+m*.3+fr*.4-ma(0,.95-k)*.34+(ab<60?.08:0),ge=n5(i,j)*.74+m*.24+fr*.4-ma(0,.9-k)*.3,fl=n8(i,j)*.8+n3(i,j)*.24+fr*.3-ma(0,1.1-k)*.26,mk=n5(i,j)*.3+(1-n8(i,j))*.75+fr*.2-ma(0,1.05-k)*.5,
    st=0;if(l0>44&&o>9*GB&&LV[o-7*GB]>LV[o])for(e=1;e<8;e++)if(LV[o-e*GB]>LV[o]){st=e;break}var sh=4+n3(i,j)*4;
   if(nn>-28+fr*40||ab<bw+7+fr*14){art=6;c=T(C.moos,v+(dr(x,y,5,4,36)-.5)*.4,x,y)}
   else if(w<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.1?T(C.kies,v,x,y):fx<2||fy<2?C.pflaster[1+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(C.kies,v+.08-(sr<4?.13:0)+(sr>4&&sr<7?.06:0),x,y)}}
   else if(st&&st<=sh&&pp>26){art=11;c=T(C.wand,st<2?.2:.6+(rau(x/7+m*3,y/40,97)-.5)*.75-st*.028,x,y)}
   else if(pp<21){art=5;c=T(C.kies,v+.04+(h-.5)*.06,x,y)}
   else if(!schnee&&mk>.77&&nn<-60){art=10;c=T(C.schnee,mk<.785?.3:.7+d*.05+(n1(i,j)-.5)*.3,x,y)}
   else if(gr>.62){art=3;c=T(C.gras,v-.03+(dr(x,y,3.2,7,37)-.5)*.34,x,y)}
   else{var gk=ge>.58;zelle(x+(m-.5)*(gk?12:60),y+(n3(i,j)-.5)*(gk?6:24),gk?19:86,gk?12:52,61);var sp=VS,bi=VB,bx=VX,by=VY;
     if(gk){art=2;c=T(C.geroell,v+(sp<2.2?-.26:.04)+(bi-.5)*.34+(bx+by)*.022,x,y);if(ge<.6&&h>.5)c=T(C.kies,v,x,y)}
     else{var lu=(sp<2.6?-.3:sp<6?(by>0||bx>4?.17:-.05):0)*(k<.8?.62:1)+(bi-.5)*(k<.8?.1:.19)+(bx*(bi-.4)+by*.35)*.0021;art=1;
      if(sp<4&&m>.52&&k>.5){art=3;c=T(C.gras,v-.05+(h-.5)*.3,x,y)}
      else if(fl>.6&&rau(x/13,y/10,98)>.52){art=8;c=T(C.flechte,v+lu-.06+(rau(x/4,y/3,99)-.5)*.5,x,y)}
      else if(m<.26&&k>.6){art=4;c=T(C.kies,v+(h-.5)*.12,x,y)}
      else c=T(C.platte,v+lu+(dr(x,y,34,4,38)-.5)*.13+(h-.5)*.03,x,y)}}
   if(art!==11&&l0>44&&o<GB*(GH-1)&&LV[o+GB]<LV[o]&&pp>26&&art!==10)c=T(art===3?C.gras:C.platte,.9,x,y);else if(st&&art!==11)c=hell(c,.82);
   if(schnee&&art!==11&&m*.5+n1(i,j)*.3+fr*.5>(pp<17||w<br?.5:.3)){c=T(C.schnee,.55+d*.075+(n1(i,j)-.5)*.3-(k>1?.1:0),x,y);art=0}
   if(tf>-5&&tf<=0&&art!==0)c=T(art===3?C.gras:C.platte,.94,x,y)}
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(W)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<26000;n++){x=z()*2080;y=OY+z()*1248;if(artBei(x,y)!==12)ton(x,y,z()<.5?.91:1.08)}
 // Spitzen, die aus dem Nebel schauen
 if(b.wasser!==3)for(n=0;n<9;n++){x=n<3&&L.kt?1040+L.seite*(950+z()*80):60+z()*1960;y=n<3&&L.kt?L.kt+230+z()*360:1392+z()*30;if(L.tief(x,y)<96||W&&W.rand(x,y)<90||!L.trocken(x,y,50))continue;q=30+z()*36;for(j=-q;j<14;j++){a=(j+q)*.42*(1+(rau(j/6,n,7)-.5)*.6);for(i=-a;i<a;i++)if((h=artBei(x+i,y+j))===12&&hs((x+i)>>1,(y+j)>>1,8)>(j+q)/(q+14)*1.1-.25)Q(x+i,y+j,C.wand,.62-(i>a*.1?.3:0)+(rau((x+i)/6,(y+j)/9,n)-.5)*.3+(j+q)/(q+14)*.3)}}
 // Steine: im Geröll dicht, sonst einzeln
 for(n=0;n<5600;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q===2?z()<.3:q===9||q===7||q===0||q===10||q===12||z()<.86)continue;i=1.2+z()*z()*(li(x>>1,(y-OY)>>1)<.55?2:q===2?5.4:3.6);for(j=0;j<i;j++)ton(x+i*.5+j,y+i*.6+1,.74);klu(x,y,i,i*.7,z()<.6?C.fels:C.geroell,{rau:.18,v:.66,korn:.1,k:n})}
 // Gras: im Almgras dicht, in Ritzen und an Stufen einzeln; dazu Enzian und Dotter
 var GR=[];for(n=0;n<9000;n++){x=z()*2080;y=OY+26+z()*1218;q=artBei(x,y);a=li(x>>1,(y-OY)>>1);if(q===3?z()<(a<.6?.5:.85):q===6?z()<.4:q<5&&q>0&&z()<.03)GR.push([x,y,q,z(),a])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach((p,n)=>{x=p[0];y=p[1];var hb=(p[4]<.7?4:5+p[3]*7)*mi(1,.5+(y-200)/700),f=p[2]===6?C.moos:C.gras;ton(x+2,y+1,.8);ton(x+4,y+1,.8);for(i=0;i<5;i++){var ne=(i-2)*.24;for(var s=0;s<hb;s++)P(x+i*1.5-3+ne*s,y-s,f[mi(f.length-1,run(1.4+s/hb*4+(i&1)))])}
  if(p[4]>.6&&hs(n,3,3)<.09){i=hs(x>>7,y>>6,5);var bl=i<.4?C.blau[3]:i<.7?C.weiss[5]:C.kaese[3];kas(x-1,y-hb-1,3,1,bl);kas(x,y-hb-2,1,3,bl);P(x,y-hb-1,i<.4?C.weiss[5]:C.feuer[3])}});
 // Kante zum Horizont
 if(KA[GB>>1])for(x=0;x<2080;x++){y=OY+KA[x>>1];for(j=0;j<3;j++)P(x,y+j,C.platte[7-j]);if(hs(x>>2,1,9)<.1)for(j=0;j<6;j++)P(x+(j*.4),y-j,C.gras[3+(x&1)])}
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=LV=null}

// Ferne: drei Bergketten über einem Wolkenmeer, in der Mitte der große Berg. Eine Treppe führt über einen Gipfel hinaus, auf einer Nadel steht ein Haus, dessen Leiter nicht reicht
function misch(a,b,t){t=t<0?0:t>1?1:t;var r=(a&255)*(1-t)+(b&255)*t,g=(a>>8&255)*(1-t)+(b>>8&255)*t,l=(a>>16&255)*(1-t)+(b>>16&255)*t;return pack(r|0,g|0,l|0)}
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,q,m=LA.blick,see=b.wasser===1,z=H.zufall(11),sm=m<1040?1:-1;NE=nebelreihe();Z=puffer(0,0,2080,N);
 var HI=abend?R('3e2a58 6b3a68 a34d68 d96f58 f29a5c fbc77e ffe6b0'):nacht?R('0a1230 101c40 192a54 27406e 3d5e8c'):R('2f78b8 4a92c8 72aed6 9cc8e0 c2deea e2eff2'),FE=abend?R('3c2a4c 5a3a5a 8c4c5c c86a56 ee9660 fbc488'):R('48587a 5b6d8d 7485a2 93a0b4 b4bcc6 d3d6d8'),SN=abend?R('6a5284 8f6a96 c27e92 f09a80 fcc28c ffe4b8'):R('7d97c0 98b0d2 b8cbe2 d6e3f0 eff5fa ffffff');
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){var c=T(HI,.02+y/150*.96+(rau(x/240,y/8,s)-.5)*.1,x,y),st=0;if(!nacht&&rau(x/130,y/7,s+3)>.76)c=T(HI,.2+y/150,x,y);if(nacht&&hs(x,y,s)>.99)st=c=hex(hs(x,y,3)<.3?'ffe9c0':'eaf0f6'),st=0;Z.d[y*2080+x]=c;Z.d[y*2080+x+1]=c}
 var mx=m-sm*330;if(nacht)for(y=-34;y<35;y++)for(x=-34;x<35;x++)if(x*x+y*y<1120)P(mx+x,48+y,rau(x/9+9,y/9,3)>.6?hex('c4d0dc'):hex('f6f7ea'));
 if(!nacht&&!abend)for(y=-60;y<61;y++)for(x=-60;x<61;x++){i=hyp(x,y);if(i<22)P(mx+x,44+y,hex('fffdf0'));else if((hs(x>>1,y>>1,4)-.5)*.5+(i-22)/34<.42)P(mx+x,44+y,hex('eef4e8'))}
 var KE=[];for(q=0;q<3;q++){var B=[];for(x=-60+z()*60;x<2140;x+=[190,150,120][q]*(.6+z()*.8))if(q||abs(x-m)>120)B.push([x,[50,92,132][q]+z()*[38,30,24][q],.62+z()*.4,.62+z()*.4,x|0]);if(!q)B.push([m+sm*40,9,.92,1.12,3],[m+sm*160,52,.8,.7,5],[m-sm*96,60,.7,.9,8]);KE.push(B);
  B.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{for(x=ma(0,p[0]-250|0);x<mi(2080,p[0]+250);x++){var d=x-p[0],t0=p[1]+abs(d)*(d<0?p[2]:p[3])*(1-abs(d)/900)+(rau(x/13,p[4],q)-.5)*mi(15,abs(d)*.6)+(rau(x/4,p[4],q+3)-.5)*mi(6,abs(d));
   for(y=ma(0,flo(t0));y<N-20;y++){var dy=y-p[1],G=p[0]+dy*.16+(rau(y/13,p[4],4)-.5)*(8+dy*.8),f=rau(d/(dy+22)*7+9,y/34,p[4]),l=(x<G?.74:.27)+(f-.5)*.66+(rau(x/5,y/9,q+7)-.5)*.16,sn=dy<[46,24,9][q]*(.45+f*1.1)+(rau(x/4,1,p[4])-.5)*18-(x<G?0:8)||f>.66&&dy<[90,54,30][q]&&rau(x/6,y/12,p[4])>.4;
    c=sn?T(SN,l+.12,x,y):T(FE,l-.1+(2-q)*.03-(abend&&x>=G?.1:0),x,y);var dn=(y-[118,144,166][q])/62+(2-q)*.07+(rau(x/50,y/9,q+11)-.5)*.3;P(x,y,misch(c,NE[3],flo(ma(0,mi(.95,dn))*8)/8))}}})}
 // Treppe ins Nichts und das Haus auf der Nadel
 var e=KE[1].filter(p=>{return abs(p[0]-m)>260&&p[0]>120&&p[0]<1960&&KE[0].every(k=>{return abs(k[0]-p[0]-60*sm)>105})})[0];if(e){var tx=e[0],ty=e[1];for(i=-9;i<12;i++){kas(tx+i*5*sm,ty-i*4-(i<0?0:2),6,2,SN[i<0?4:5]);kas(tx+i*5*sm,ty-i*4+2-(i<0?0:2),6,2,FE[0])}}
 var nx=m-sm*560;if(nx<90||nx>1990)nx=m+sm*640;for(y=62;y<190;y++){i=4+(y-62)*.1+rau(y/6,1,s)*4;for(x=-i;x<i;x++)P(nx+x,y,misch(T(FE,x<0?.62:.2,x|0,y),NE[3],flo(ma(0,(y-110)/70)*8)/8))}
 kas(nx-9,49,18,13,HO[abend?2:4]);kas(nx+2,53,4,5,nacht||abend?C.feuer[4]:UM);for(i=0;i<9;i++)kas(nx-11+i,48-i,22-i*2,2,HO[1+(i&1)]);kas(nx-5,56,4,6,HO[1]);for(i=0;i<9;i++){kas(nx-12,62+i*4,1,4,HO[1]);kas(nx-8,62+i*4,1,4,HO[1]);kas(nx-12,63+i*4,5,1,HO[1])}
 // Wolkenmeer
 for(x=0;x<2080;x++)for(q=0;q<3;q++){var to=[158,176,196][q]-rau(x/46,q,s+5)*22-abs(sin(x/(27+q*11)+rau(x/90,q,s)*8))*(9+q*2);for(y=flo(to);y<N;y++)P(x,y,T(NE,(y-to<3?.9:.8-(y-to)*.016)+(rau(x/24,y/7,q)-.5)*.3-(2-q)*.04,x,y))}
 if(see)for(y=176;y<N;y++)for(x=0;x<2080;x++)P(x,y,wasserfarbe(x,y,(y-170)*2));
 if(nacht){var alt=Z.d.slice();mond(Z.d,.62);for(y=0;y<130;y++)for(x=0;x<2080;x++){c=alt[y*2080+x];if(c===hex('ffe9c0')||c===hex('eaf0f6')||hyp(x-mx,y-48)<35&&(c&255)>190||c===C.feuer[4])Z.d[y*2080+x]=c}}
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
// Strichmann der Höhlenmalerei: Kopf x,y; Arme a, Beine l
function strich(x,y,a,l,c){ring(x,y,2,2,c,1);lin(x,y+2,x,y+10,c,2);lin(x-5,y+4-a,x+5,y+4+a*.4,c);lin(x,y+10,x-4,y+16-l,c);lin(x,y+10,x+4,y+16+l*.4,c)}
function geiss(x,y,c){kas(x-5,y,10,4,c);lin(x-4,y+4,x-5,y+9,c);lin(x+4,y+4,x+4,y+9,c);kas(x+4,y-3,4,4,c);lin(x+5,y-3,x,y-8,c);lin(x+7,y-3,x+2,y-9,c)}
function helm(x,y,r){klu(x,y,9,9,r,{v:.64,rau:.03,unten:y+3});kas(x-10,y+2,20,3,r[5]);kas(x-1,y-12,3,6,C.rot[3])}
function hut(x,y){klu(x,y,15,5,C.leder,{v:.62,rau:.05});klu(x,y-5,8,6,C.leder,{v:.68,rau:.05});kas(x-8,y-4,16,2,C.rot[3])}
function edel(x,y,k){for(var i=0;i<6;i++){var a=i*1.05+k;lin(x,y,x+cos(a)*4,y+sin(a)*3,C.weiss[5],2)}kas(x-1,y-1,3,2,C.kaese[3])}
var K={
 // immer da
 horn:[240,84,()=>{var i,x;for(i=0;i<150;i++){x=-72+i;var w=3+pow(i/150,3)*7;brett(x,-7+sin(i/48)*3-(i>120?(i-120)*.55:0),x+2,-7+sin(i/48)*3-(i>120?(i-119)*.55:0),w*2,HO,{v:.62,rund:1,k:2})}ring(80,-26,8,11,HO[7],2);klu(81,-26,6,9,C.glut,{v:.06,rau:0});for(i=0;i<4;i++)kas(-50+i*34,-13,4,12,C.rot[2+(i&1)]);
   for(i=0;i<14;i++)klu(-92+hs(i,1,5)*36,4-hs(i,2,5)*30*(1-abs(i-7)/12),9+hs(i,3,5)*8,7+hs(i,4,5)*5,C.fels,{k:i,v:.58});sandale(-52,6,1);sandale(-48,12,2);sch(24,-6,74,[t('horn')],3)},[0,0]],
 rohr:[120,104,()=>{[[-20,8],[4,12],[20,4]].forEach((p,i)=>{brett(0,-40,p[0],p[1],5,HO,{rund:1,k:i})});brett(-24,-38,30,-62,11,C.bronze,{rund:1,v:.66,w2:16});brett(-32,-35,-24,-38,8,C.bronze,{rund:1,v:.5});klu(30,-62,5,8,C.see,{v:.8,rau:0});kas(-3,-42,9,14,C.eisen[3]);kas(0,-39,3,1,UM);sch(12,-24,84,[t('rohr1'),t('rohr2')],5)},[24,6]],
 buch:[120,92,()=>{klotz(-34,8,y=>{return 20-(y+34)*.1},y=>{return 0},C.fels,3,20,16,.6,{gras:2});for(var y=-84;y<-32;y++)for(var x=-46;x<47;x++){var X=x+(y+58)*.16;if(abs(X)<46)Q(x,y+abs(X)*.06,C.weiss,abs(X)<1.5?.2:.74-(abs(X)<6?.16:0)+(X<0?.05:0)-(y>-36?.3:0))}text(t('buch1'),4,-78,1,TINTE);text(t('buch2'),2,-65,1,TINTE);text(t('buch3'),0,-52,1,FARBE);feder(44,-46,26,.4)},[24,6]],
 echo:[96,116,()=>{brett(0,-92,2,8,7,HO,{rund:1,k:2});bsch(66,16,[t('echo1')],-.03,3,HO,0,-96);bsch(54,16,[t('echo1')],.04,4,HO,2,-74);bsch(38,16,[t('echo2')],-.05,5,HO,0,-52);schutt(0,6,40,4,2)},[14,5]],
 malerei:[210,104,()=>{var c=C.ton[2],r=C.ton[1];klotz(-90,8,y=>{return 58+mi(16,(y+90)*.9)},y=>{return 0},C.platte,7,900,700,.66,{gras:2});schutt(0,6,150,16,4);lin(-66,-10,-20,-56,r,2);lin(-20,-56,14,-56,r,2);lin(14,-56,18,-8,r,2);strich(-52,-42,3,3,c);strich(-10,-74,5,0,c);strich(38,-46,-6,-7,c);for(var i=0;i<4;i++)lin(32+i*4,-62,32+i*4,-54,C.ton[4]);for(i=0;i<5;i++)lin(28+i*6,-8,30+i*5,-13+(i&1)*3,c);geiss(56,-30,c);kas(59,-37,8,2,c);kas(61,-40,4,3,c);[[-62,-76],[-46,-80]].forEach(p=>{klu(p[0],p[1]+4,4,4,C.ton,{v:.6,rau:.05});for(i=0;i<4;i++)lin(p[0]-4+i*2.5,p[1]+3,p[0]-6+i*3.6,p[1]-4,C.ton[4],1)})},[66,8]],
 fond:[156,74,()=>{[-50,2].forEach((x,i)=>{brett(x,-46,x,6,8,HO,{rund:1,k:i})});brett(-58,-38,14,-40,6,HO,{v:.68,k:4,zack:6});brett(-54,-20,0,-20,5,HO,{k:5,zack:3});kiste(38,2,30,24,3);kas(30,-23,16,2,UM);klu(38,-27,4,4,C.kaese,{v:.7,rau:0});sch(-24,-34,98,[t('fond1'),t('fond2')],3,.02)},[56,7]],
 fund:[150,76,()=>{klu(8,-18,31,26,C.fels,{k:5,v:.6,unten:6,rau:.16});sandale(-50,4,1);sandale(-47,11,1);arm(60,6,68,-2);sch(8,-14,104,[t('fund1'),t('fund2')],3,-.04)},[34,8]],
 // wechselnd
 livia:[120,70,()=>{klu(-10,3,18,6,C.geroell,{v:.6});brett(-10,2,-8,-20,4,KN,{rund:1,v:.66});brett(-5,2,-3,-19,3,KN,{rund:1});klu(-6,-23,6,5,KN,{rau:.05,v:.7});for(var i=0;i<4;i++)lin(-10+i*3,-26,-9+i*2.6,-34,KN[5],2);for(i=0;i<5;i++){lin(-6,-30,-18+i*6,-46-(i&1)*5,C.gras[4]);edel(-18+i*6,-47-(i&1)*5,i)}bsch(76,16,[t('livia')],.04,3,C.weiss,16,-14)},[18,5]],
 seil:[150,60,()=>{for(var i=0;i<150;i++){var a=i/150*18.8,r=17-i*.03;kas(-26+cos(a)*r,-2+sin(a)*r*.42-(i>>5)*2,3,2,C.seil[(i>>1)%3+2])}lin(-10,2,16,8,C.seil[4],3);for(i=0;i<5;i++)lin(16,8,22+i%2*3,4+i*2,C.seil[5]);sch(26,-42,90,[t('seil1'),t('seil2')],3)},[26,6]],
 bock:[90,70,()=>{schaedel(0,2,3);[-1,1].forEach(s=>{for(var i=0;i<44;i++){var a=i/44*2.5;kas(s*(5+sin(a)*22)-3,-14-(1-cos(a))*17+(i%6<1?-1:0),7-(i>>3),5-(i>>4),T(C.leder,.75-(i%6<2?.3:0)-(s>0?.1:0),i,s))}});brett(19,-34,36,-44,8,C.leder,{v:.6,zack:2});lin(24,-40,30,-34,C.leder[1],2);klu(-14,5,7,4,C.fels,{v:.6})},[20,5]],
 sack:[120,62,()=>{klu(-20,-14,17,17,C.leder,{v:.56,rau:.1,unten:4});klu(-20,-30,15,6,C.rot,{v:.6,rau:.06});kas(-31,-20,22,3,C.leder[1]);kas(-22,-22,5,7,C.bronze[5]);lin(-34,-26,-38,-2,C.leder[2],3);sch(18,-28,66,[t('sack1'),t('sack2')],3,.05)},[26,6]],
 stock:[130,84,()=>{brett(-40,-34,40,-36,7,HO,{v:.66,k:3});brett(-38,-40,-40,8,6,HO,{rund:1});brett(38,-40,40,8,6,HO,{rund:1,k:2});brett(-22,6,-16,-62,4,C.rinde,{rund:1,v:.7});klu(-16,-63,4,4,C.rinde,{v:.8,rau:0});[-2,12,26].forEach(x=>{kas(x-3,-40,7,4,UM)});sch(4,-26,110,[t('stock1'),t('stock2')],4)},[42,6]],
 schlitten:[120,60,()=>{klu(-6,-12,40,11,C.bronze,{v:.6,rau:.03});klu(-6,-15,30,6,C.rot,{v:.5,rau:.03});klu(-6,-17,6,4,C.bronze,{v:.8,rau:0});brett(-46,2,38,4,4,HO,{v:.66});brett(-46,2,-52,-9,4,HO,{v:.6});lin(-52,-9,-60,2,C.seil[4]);sch(16,-34,72,[t('brems1'),t('brems2')],3)},[46,6]],
 flug:[140,80,()=>{[-1,1].forEach(s=>{lin(0,-22,s*52,-44,HO[5],3);lin(s*52,-44,s*62,-26,HO[4],2);for(var i=0;i<12;i++){var x=s*(6+i*4.6),y=-24-i*1.7,l=30-abs(i-5)*1.7;if((i*7+s)%5===2)continue;for(var j=0;j<l;j++)kas(x+s*j*.2,y+j,4-(j/l*3|0),1,T(C.weiss,.9-j/l*.5-(i&1)*.12,i,j))}});kas(-7,-30,14,22,C.leder[3]);kas(-7,-26,14,2,C.leder[5]);klu(-24,3,8,3,C.kaese,{v:.75,rau:.2});sch(4,-16,86,[t('flug1'),t('flug2')],3,-.04)},[46,7]],
 nest:[80,50,()=>{for(var i=0;i<110;i++){var a=i*1.7,r=17+hs(i,1,2)*9;lin(cos(a)*r,-7+sin(a)*r*.42,cos(a+.6)*r,-7+sin(a+.6)*r*.42-3,C.rinde[1+i%5])}klu(0,-9,15,5,C.leder,{v:.06,rau:0});[-7,3].forEach(x=>{klu(x,-11,4.6,5.6,C.blau,{rau:0,v:.9,korn:.05})});schaedel(13,-5,2);feder(-18,-6,20,-.4)},[25,6]],
 kaese:[150,60,()=>{for(var y=-26;y<4;y++)for(var x=-26;x<27;x++){var o=sqrt(ma(0,1-x*x/676))*9;if(y<-17-o||y>-6+o||x>4&&y<-17+o&&x-4>abs(y+17)*1.4&&y>-30)continue;Q(x-20,y,C.kaese,y<-17+o?.86:.5-x*.006)}[[-34,-8],[-20,-3],[-10,-9],[-26,-21]].forEach(p=>{klu(p[0],p[1],2.6,2.2,C.kaese,{v:.12,rau:0})});brett(0,-16,16,-24,4,C.eisen,{v:.8});brett(16,-24,26,-29,5,HO,{rund:1});sch(28,-14,92,[t('kaese1'),t('kaese2')],3)},[44,7]],
 bau:[116,60,()=>{klu(0,-6,34,18,C.moos,{k:3,v:.5,korn:.3,unten:6});klu(0,-4,13,10,C.glut,{v:0,rau:.06,korn:0,unten:4});kas(-13,4,26,4,HO[4]);sch(2,-42,94,[t('bau1'),t('bau2')],3,-.03);kas(-24,-1,5,7,C.ton[4]);edel(-22,-5,1)},[34,7]],
 such:[130,90,()=>{for(var i=0;i<16;i++)klu(-44+hs(i,1,6)*84,4-hs(i,2,6)*24*(1-abs(i-8)/12),8+hs(i,3,6)*9,6+hs(i,4,6)*6,C.fels,{k:i,v:.58});[[-38,-4],[-16,-16],[14,-14],[38,-4]].forEach((p,i)=>{lin(p[0],p[1],p[0]+2,p[1]-38,HO[6],2);for(var x=0;x<15;x++)for(var y=0;y<9-x*.5;y++)P(p[0]+3+x,p[1]-38+y+sin(x/3+i)*1.4,C.rot[y<3?4:3])});arm(48,4,56,-10);sch(0,-22,86,[t('such1'),t('such2')],3)},[52,8]],
 schlaf:[120,64,()=>{brett(-46,0,30,-4,18,C.blau,{v:.6,rund:1,zack:3});for(var i=0;i<4;i++)brett(-36+i*18,-9,-34+i*18,7,3,C.weiss,{v:.6});klu(-44,-6,10,6,C.weiss,{v:.7});sandale(38,4,1);sandale(50,8,1);sch(4,-42,86,[t('schlaf1'),t('schlaf2')],3)},[44,7]],
 suppe:[96,76,()=>{for(var i=0;i<9;i++){var a=i/9*6.283;klu(cos(a)*20,sin(a)*8,6,5,C.fels,{k:i,v:.58})}klu(0,0,13,5,C.feuer,{v:nacht||abend?.7:.35,korn:.9});lin(-24,6,0,-54,HO[4],3);lin(24,6,0,-54,HO[5],3);lin(0,-54,0,-28,C.eisen[4]);klu(0,-17,16,13,C.eisen,{v:.42,rau:.03,oben:-24});klu(0,-25,14,4,C.kaese,{v:.4,rau:0});brett(4,-25,10,-39,9,C.leder,{v:.62});lin(5,-31,12,-28,C.leder[1],2);bsch(80,15,[t('suppe')],-.03,3,HO,0,-8)},[26,8]],
 kuh:[110,92,()=>{brett(-14,-74,-12,8,7,HO,{rund:1});brett(-18,-70,20,-72,6,HO,{k:2});lin(14,-70,14,-62,C.leder[3],3);for(var y=-62;y<-38;y++)for(var x=-13;x<14;x++)if(abs(x)<8+(y+62)*.22)Q(14+x,y,C.bronze,.66-x*.02+(y>-42?.2:0));kas(12,-38,4,4,C.eisen[3]);sch(2,-32,90,[t('kuh1'),t('kuh2')],3)},[20,6]],
 zelt:[110,72,()=>{for(var y=-52;y<6;y++)for(var x=-44;x<45;x++){var w=(y+52)*.74;if(abs(x)<w&&!(y>-6&&hs(x>>2,1,3)*6<y+3))Q(x,y,x<-w*.1?C.ton:C.weiss,x<-w*.1?.7+(rau(x/9,y/14,3)-.5)*.2:.5+(rau(x/9,y/14,3)-.5)*.3)}for(y=-34;y<5;y++)for(x=0;x<(y+34)*.34;x++)P(-14-x,y+0,UM);lin(0,-58,0,-50,HO[6],3);lin(-44,4,-54,8,C.seil[4]);lin(44,4,54,8,C.seil[4]);for(var i=0;i<5;i++)kas(8+i*4,-22+i*3,3,8,UM);helm(-34,6,C.eisen)},[48,7]],
 knochenmann:[80,60,()=>{for(var i=0;i<7;i++)klu(sin(i*2)*2,-3-i*6,13-i*1.5,4.6,i&1?C.platte:C.fels,{k:i,v:.62,rau:.12});klu(0,-47,4,4,C.fels,{v:.7});helm(18,2,C.bronze);knochen(-26,4,-12,2)},[20,5]],
 // Füllsel
 edel:[60,30,k=>{for(var i=0;i<6;i++){var x=-18+hs(i,k,1)*36,y=-hs(i,k,2)*7;lin(x,y+3,x,y-5,C.gras[4]);kas(x-2,y+1,5,2,C.gras[3]);edel(x,y-6,i)}},[17,4]],
 rose:[80,46,k=>{for(var i=0;i<11;i++)klu(-25+(i*4%11)*5,-3-hs(i,k,2)*17*(1-abs(i*4%11-5)/9),9,7,C.nadel,{k:i,v:.55,korn:.6});for(i=0;i<26;i++){var x=-28+hs(i,k,3)*56,y=-2-hs(i,k,4)*22;if(abs(x)<30-abs(y+10))kas(x,y,3,2,i%3?hex('d8476a'):hex('f08aa0'))}},[28,6]],
 halm:[60,44,k=>{buschel(0,2,26,k,C.gras);buschel(8,4,18,k+3,C.gras);buschel(-9,4,17,k+5,C.gras);klu(12,4,6,4,C.fels,{k:k,v:.6})},[14,4]],
 stein:[70,40,k=>{klu(-8,-6,15,11,C.fels,{k:k,v:.6,moos:k&1?.5:0});klu(10,-2,9,7,C.platte,{k:k+1,v:.6});klu(-2,3,5,4,C.fels,{k:k+2,v:.66})},[22,5]]};
var STETS=['horn','rohr','buch','echo','malerei','fond','fund'],WECHSEL=['livia','seil','bock','sack','stock','schlitten','flug','nest','kaese','bau','such','schlaf','suppe','kuh','zelt','knochenmann'];
// Szenen an der Kante: Rastplatz, Aussichtsbrett, Malplatz
var SZ={
 rast:()=>{brett(-52,-92,-52,8,9,HO,{rund:1,k:2});brett(52,-92,52,8,9,HO,{rund:1,k:3});tafel(0,-104,152,38,1,-.02,5);text(t('rast'),0,-92,2,TINTE,-.02);for(var y=-60;y<2;y++){var w=y<-30?13:32-(y+30)*1.02;for(var x=-w;x<=w;x++)Q(x,y,w-abs(x)<3||y<-57?C.wand:C.rot,.62-x*.005+(rau(x/9,y/3,4)-.5)*.3)}kiste(84,6,34,16,2);klu(84,-13,15,5,C.rot,{v:.6,rau:.05});schutt(-52,6,40,4,3)},
 brett:()=>{brett(-96,-14,66,26,15,HO,{v:.62,k:3,zack:8});klu(-72,-28,27,20,C.fels,{k:4,v:.6,rau:.14});klu(-30,8,15,8,C.fels,{k:6,v:.5});sandale(38,10,1);sandale(50,13,1);sch(-4,-54,86,[t('brett1'),t('brett2')],4,.02)},
 maler:()=>{var x,y;brett(-26,-74,-42,8,5,HO,{k:1});brett(22,-74,36,10,5,HO,{k:2});brett(-2,-76,2,-2,4,HO,{v:.4});for(y=-72;y<-26;y++)for(x=-34;x<35;x++){var q=y+72-abs(x+8)*.9-8,f=x<12+rau(y/7,1,2)*9;Q(x,y,abs(x)>32||y<-70||y>-29?C.weiss:!f?C.weiss:q>0?(q<12?C.schnee:C.fels):C.blau,!f?.86:q>0?.74-(x>-8?.24:0):.78)}brett(-40,-25,40,-24,5,HO,{v:.7});
   klu(-60,2,12,6,HO,{v:.66,rau:.08});[0,1,2,3].forEach(i=>{klu(-66+i*4,1+(i&1)*2,2,1.6,[C.blau,C.rot,C.kaese,C.gras][i],{v:.6,rau:0})});lin(-50,8,-34,12,HO[6],2);sch(66,-30,84,[t('maler1'),t('maler2')],3)}};
// Die Brücke: das Geländer hört auf, die andere Seite auch
function bruecke(){var X=q=>{return 6+q*176},Y=q=>{return-6+q*58+sin(q*3)*26},i,q;[[-4,-24],[14,8]].forEach((p,n)=>{for(i=0;i<60;i++){q=i/60;if(q>(n?.66:.8))break;kas(p[0]+X(q),p[1]+Y(q)-44+sin(q*3)*9,3,3,C.seil[4+(i&1)]);if(i%7===3)lin(p[0]+X(q),p[1]+Y(q)-42+sin(q*3)*9,p[0]+X(q),p[1]+Y(q),C.seil[3])}});
 for(i=0;i<17;i++){q=i/17;if(i===6||i===10||i===11||i>12&&i!==14)continue;brett(X(q)-6,Y(q)-24,X(q)+13,Y(q)+10,10,HO,{k:i,v:.6,zack:3})}
 [[0,-24],[18,10]].forEach((p,n)=>{brett(p[0],p[1]-62,p[0],p[1]+14,12,C.rinde,{rund:1,k:n,rinde:1,v:.6});for(i=0;i<4;i++)kas(p[0]-7,p[1]-46+i*3,14,2,C.seil[3+(i&1)])});q=.8;lin(X(q)-4,Y(q)-60,X(q)+12,Y(q)-6,C.seil[4],2);brett(X(q)+6,Y(q)-8,X(q)+22,Y(q)+4,8,HO,{zack:3})}
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+22,e[0]>>1,e[1]+2,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,um:1}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip,br){A.push({n:n,x:run(x),y:run(y),br:br,male:g=>{stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 function gut(x,y,m){return L.fest(x,y,46)&&!L.nah(x,y,30)&&!L.bn(x,y,66)&&hyp((x-RING[0])/RING[2],(y-RING[1])/RING[3])>(y>RING[1]?1.14:1.08)&&frei(L,x,y,78)&&(abs(x-L.pfad(y))>62||y>640)&&(abs(x-L.ab(y))>70||y<860)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m+(q.br?30:0)||abs(q.x-x)<66&&abs(y-q.y)<104})}
 function platz(n,k,m){for(var t=0;t<130;t++){var x=270+z()*1540,y=430+z()*740;if(gut(x,y,m))return setze(n,x,y,k)}}
 if(L.kt){i=L.seite;var bx=1040+i*858,by=L.kt-8;if(!L.nah(bx,by,40)){setze(bild(230,190,30,110,bruecke,{um:2}),bx,by,0,i<0,120);setze(bild(100,60,50,44,()=>{sch(0,-28,78,[t('bruecke')],3,-.05)}),bx-i*62,by+4,0,0,60)}}
 // Kante: der Rastplatz da, wo der Pfad endet
 [['rast',240,130],['brett',240,96],['maler',250,96]].forEach((e,j)=>{for(var t=0;t<70;t++){var x=j||L.nah(L.rx,1232,110)?320+z()*1440:L.rx,y=run(L.rand(x))-(j===1?16:18);if(b.wasser===3)y=1236;if(L.trocken(x-110,y,24)&&L.trocken(x+110,y,24)&&!L.nah(x-90,y-20,50)&&!L.nah(x+90,y-20,50)&&!L.bn(x,y,130)&&L.tief(x-90,y)<2&&L.tief(x+90,y)<2&&!L.some(o=>{return abs(o.x-x)<170&&o.y>y-70})&&!A.some(q=>{return abs(q.x-x)<250&&q.y>1060})){setze(bild(e[1],e[2]+44,e[1]>>1,e[2]+12,SZ[e[0]],{um:2}),x,y,0,0,120);return}}});
 STETS.forEach(n=>{platz(n,0,126)});for(i=0;i<11&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,0,108)}
 for(i=0;i<9;i++)platz(['edel','halm','rose','stein'][i%4],i%4,80);
 for(i=0;i<80&&A.length<56;i++){var s=i%4,x=s<2?(s?1885+z()*150:45+z()*150):120+z()*1840,y=s<2?430+z()*800:s===2?344+z()*30:1214+z()*26;if(!L.trocken(x,y,16)||L.tief(x,y)>-12||L.tief(x-26,y)>-8||L.tief(x+26,y)>-8||L.nah(x,y,40)||L.bn(x,y,40)||abs(x-L.pfad(y))<60&&y<400||abs(x-L.ab(y))<60&&y>860||A.some(q=>{return abs(q.x-x)<(q.br||48)&&abs(q.y-y)<(q.br?90:54)}))continue;setze(['rose','halm','stein','edel','rose'][i%5],x,y,i%4,z()<.5)}
 return A}

// Vordergrund: Nebelbänke und Gipfel mit Kiefern, die aus der Tiefe heraufragen, dazu der Abschiedsgruß
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3,W=H.lauf;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 if(see){for(i=0;i<90;i++){x=z()*2080;var h=30+z()*50;for(n=0;n<h;n+=2)H.R(g,x+n*n*.002,V+148-n,3,2,n/h>.6?'#85ae55':'#386134')}return}
 function weg(x,m){return W&&(W.rand(x,1400)<m||W.nass(x,1400)>-mi(m,90))||b.wasser&&H.nass(x,1380)>-40}
 var ZA=[0,1,2].map(k=>{return bild(300,170,150,150,()=>{klotz(-104+k*14,24,y=>{var q=(y+104-k*14)/128;return 6+q*70+q*q*40},y=>{return sin(y/30+k)*8},C.fels,k*5+2,36,30,.5,{gras:.6})},{um:2,schnee:7})}),
  KI=[0,1].map(k=>{return bild(170,130,85,112,()=>{for(var i=0;i<5;i++)brett((i-2)*6,20,(i-2)*26,-34-i%2*18,8,C.rinde,{rund:1,w2:3,k:i,rinde:1});kissen([[-48,-32,34,16],[46,-36,36,17],[-10,-56,38,18],[24,-20,34,14],[-28,-8,34,13]],k*7+1)},{um:2})}),
  SCH=bild(230,110,115,96,()=>{brett(-66,-40,-64,8,9,HO,{k:4,v:.42});brett(66,-38,64,8,9,HO,{k:5,v:.42});tafel(0,-84,212,54,2,.02,12);text(t('vorn1'),0,-78,2,TINTE,.02);text(t('vorn2'),0,-51,2,FARBE,.02)},{um:2});
 var F=KRAM.filter(q=>{return q.br===120&&q.y>1100});function weit(x,m){return!F.some(q=>{return abs(q.x-x)<m})}var sx=0;for(i=0;i<90&&!sx;i++){x=300+z()*1480;if(weit(x,i<60?270:190)&&!weg(x,170)&&!LA.bn(x,1290,170))sx=x}
 for(x=20+z()*60;x<2080;x+=170+z()*130){if(abs(x-sx)<190||weg(x,130))continue;n=z();i=weit(x,190)?0:44;an(ZA[n*3|0],x,V+116+i,z()<.5);if(n<.6)an(KI[n<.3?0:1],x-20+n*50,V+70+i+n*30,z()<.5)}
 if(sx){an(ZA[1],sx-60,V+148);an(ZA[0],sx+60,V+154,1)}
 // Nebel davor, unten dicht
 NE=nebelreihe();var B=bild(2080,150,0,0,()=>{for(y=66;y<150;y++)for(x=0;x<2080;x++){if(W&&weg0(x,y))continue;var d=(y-112)/60+(rau(x/90,y/17,61)-.5)*1.5+(rau(x/26,y/8,62)-.5)*.4;if(d+(hs(x>>1,y>>1,7)-.5)*.3>.32)Q(x,y,NE,.45+d*.2+(rau(x/70,y/9,63)-.5)*.5)}},{um:0,ohneSchnee:1});
 function weg0(x,y){return W.rand(x,V+y)<16||W.nass(x,V+y)>-10}g.drawImage(B.c,0,V);if(sx)an(SCH,sx,V+104)}

// Bewegtes: Nebel zieht im Abgrund, Steinchen rollen, das Brückenseil pendelt, eine Hose zeigt den Wind, nachts eine Sternschnuppe. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],z=H.zufall(8),x,y,n,i;NE=nebelreihe();
 if(L.kt){i=L.seite;x=1040+i*996;y=L.kt+36;A.push({x:x-24,y:y,b:48,h:96,n:10,fps:7,male:(g,k)=>{g.drawImage(bild(48,96,24,0,()=>{var a=sin(k/10*6.283)*.2;for(var j=0;j<76;j++)kas(sin(a*j/76*1.4)*j,j,3,1,C.seil[3+(j>>1)%3]);var X=sin(a*1.4)*76;kas(X-8,74,17,5,HO[5]);kas(X-8,77,17,2,HO[3])},{um:1}).c,0,0)}});
  A.push({x:run(i>0?1908:12),y:L.kt+250,b:160,h:44,n:12,fps:4,male:nebel})}
 function nebel(g,k){var c=NE.slice(3).map(c=>{return'rgba('+(c&255)+','+(c>>8&255)+','+(c>>16&255)+',.32)'});for(var j=0;j<9;j++){var q=(hs(j,1,3)+k/12)%1,s=sin(q*3.14),w=(18+hs(j,2,3)*20)*s,h=(5+hs(j,3,3)*6)*s,X=24+q*112,Y=14+hs(j,4,3)*18;for(var v=-h;v<=h;v+=2){var u=sqrt(1-v*v/h/h)*w*(.8+hs(j,v|0,5)*.4);H.R(g,run((X-u)/2)*2,run((Y+v)/2)*2,run(u)*2,2,c[v<0?2:0])}}}
 for(n=0;n<3;n++){x=260+z()*1400;if(b.wasser!==3&&L.trocken(x+80,1340,60)&&!(H.lauf&&(H.lauf.rand(x,1340)<20||H.lauf.rand(x+160,1340)<20))&&!L.nah(x+80,1330,90)&&!L.bn(x+80,1300,110)){A.push({x:run(x),y:1330,b:160,h:44,n:12,fps:4,vorn:true,male:nebel});break}}
 for(n=0;n<90;n++){x=300+z()*1480;y=450+z()*700;if(!L.fest(x,y,60)||L.nah(x,y,60)||L.bn(x,y,60)||!frei(L,x,y,96)||hyp((x-1040)/560,(y-800)/290)<1||KRAM.some(q=>{return hyp(q.x-x,q.y-y)<98||abs(q.x-x)<(q.br||70)+20&&y<q.y&&y>q.y-120}))continue;
  A.push({x:run(x)-34,y:run(y)-84,b:104,h:100,n:6,fps:8,male:(g,k)=>{g.drawImage(bild(104,100,34,84,()=>{brett(0,8,0,-78,5,HO,{rund:1});for(var X=0;X<62;X++)for(var j=0;j<2;j++){var e=X>20?(X-20)/42:0,w=sin(X/9-k/6*6.283+j*.7*e)*X*.08+X*.12+(j?e*13:-e*7);for(var Y=0;Y<15-e*3;Y++)Q(2+X,-78+w+Y+j*14,X<4?C.leder:X>57?C.weiss:C.blau,.62+cos(X/9-k/6*6.283)*.2-(Y>11-e*3?.18:0)-(j&&X>32&&X<41&&Y>3&&Y<10?.4:0))}sch(4,-22,68,[t('hose')],3)},{um:1,fuss:[12,4]}).c,0,0)}});break}
 var T1=finde(L,'turm');if(T1)A.push({x:T1.x+30,y:T1.y-66,b:70,h:86,n:14,fps:14,pause:6,male:(g,k)=>{[[0,0],[9,3],[4,5]].forEach((p,i)=>{var q=ma(0,k-p[1])/9;if(k<p[1]||q>1)return;var X=4+p[0]+q*46,Y=q*66-abs(sin(q*9))*9*(1-q)+8;H.R(g,X,Y-1,6-i,8-i,'#1b1720');H.R(g,X-1,Y,8-i,6-i,'#1b1720');H.R(g,X,Y,6-i,6-i,'#5a5d70');H.R(g,X,Y,4-i,4-i,'#cac2b2')})}});
 if(nacht&&b.wasser!==1)A.push({x:run(ma(40,mi(1800,L.blick+320))),y:8,b:170,h:60,n:9,fps:16,pause:9,hell:true,male:(g,k)=>{for(var i=0;i<8;i++)if(k>=i)H.R(g,8+(k-i*.5)*17,4+(k-i*.5)*5,9-i,2,i<2?'#fff6d8':i<5?'#a8bce0':'#5a74a8')}});
 return A.filter(a=>{return a.x>=0&&a.x+a.b<=2080})}

// Licht: Tag klar und hart, Abend Alpenglühen, Nacht Mond auf dem Fels; Laternen an Kasse und Stollen
function licht(b){if(b.zeit==='tag')return{richtung:[.5,.2]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[];[['stollen',54,-66],['kasse',67,-94]].forEach(e=>{var o=finde(L,e[0]);if(o)q.push({x:o.x+e[1],y:o.y+e[2],r:n?210:120,farbe:[1,.56,.12],kraft:n?1.15:.4})});
 return n?{richtung:[.55,.22],farbe:b.schnee?[.4,.47,.62]:[.45,.51,.73],quellen:q,himmel:1}:{richtung:[1.2,.22],farbe:[1,.77,.66],quellen:q,himmel:1}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'gebirge',weg:{farbe:'3f3b44 57515a 6f6769 8a7f7a a2968b b9ac9c cfc2ae e3d7c2'.split(' ')},dinge:lage,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
