// WAS DIE DATEI TUT: Kampfkarte „Tundra“ (KF10, KAMPFKARTEN_FAHRPLAN.md): kalt genug, dass selbst das Pech langsamer kommt. Das Pech ist ein Findling: er kriecht seit Jahren auf ein Fellzelt zu,
// hinter ihm die Schleifrinne mit einem Pflock je Jahr. Ringsum ist jedes Unglück mitten in der Bewegung eingefroren. Boden: Frostmuster wie ein Flickenteppich aus Rost, Gelb und Grau, Schneereste, zugefrorene Tümpel.
// Gemalt Punkt für Punkt in einen Puffer Z wie in sumpf.js: Farben als Reihen dunkel → hell, Licht von links (tiefe Sonne), Wind von links (Bäume, Schneefahnen), danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht, samt Tümpeln (L.tu) und Rinne (L.ri). Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart (ART), Frostmuster als Zellen (zelle), dann H.malWeg, dann Flechten, Heide und Halme im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa die Hälfte. Fünfter Eintrag 1 = steckt im Eis eines Tümpels.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 grau:R('33383a 4d5452 6a716a 878e80 a4aa95 bfc3aa d8dac2'),
 heide:R('2e1c1e 482a28 643a34 804f43 9a6856 b2866f cba98f'),
 gelb:R('403a28 5e5434 807244 a08f58 b9a870 cfc08f e4d9b4'),
 moos:R('242e27 364337 4b5a48 637259 7f8b6d 9da587 c0c4a6'),
 fgelb:R('41361a 6b5722 94792c b8983a d0b450 e2cc78 f0e2a6'),
 kies:R('26262b 3b3a40 535156 6c696b 868180 a09a94 bab3a8 d3ccbe'),
 seg:R('37342a 524c38 6f674a 8b815f a69b77 c0b592 d8cfb0'),
 eis:R('28425c 3f6180 5c84a2 7da6be a0c4d4 c3dde6 e1f0f4 fafefe'),
 wasser:R('0e1a29 16283b 213a52 30506c 466c89 658ca6 90b0c2 c0d5dc'),
 stein:R('292b33 41454f 5a606a 747b84 90979c adb2b2 c8cac5 e1e1d8'),
 pflaster:R('343740 4a4f58 616771 7a8088 949a9e aeb2b2 c6c8c3 dcdcd4'),
 tan:R('0f1c1a 192b26 263f35 355547 496d59 65866e 8aa38a'),
 laub:R('4c1c10 742d18 9c4420 c0662c d88e40 e9b562 f5d892'),
 fell:R('251812 402a1d 5e412d 7d5b40 9c7957 ba9a75 d6bd9a'),
 grim:R('2b2a30 45434a 625f66 827e82 a29d9e c1bcb8 dedad2'),
 torf:R('17141a 272229 3a333a 51484c 6b6060 887b77 a89a92'),
 holz:R('1c1614 30261f 483a2f 625140 7f6b54 9c876c b7a285 cdbb9e dfd1b8'),
 eisen:R('17191e 282b32 3c4048 53585f 6d7378 8a9095 aab0b4 cdd1d2'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('4b4538 716a57 989076 b8ae94 d2c9b0 e6dfca f6f2e4'),
 leder:R('1a110d 2d1d14 442c1e 5f412c 7d5a3e 9a7655 b5936f'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 weiss:R('8a8480 a8a29c c2bcb4 d8d3ca eae6dc f8f6f0'),
 stroh:R('4e3a18 725826 977839 b9984f d4b76b e9d592'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 wein:R('2c0a18 48122a 6a1f3d 8c3454 ab5570 c98397'),
 seil:R('3c3220 57492e 75643f 948256 b09e70 c9b98c'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd')};
function t(k){return H.t(k)}
var HO=C.holz,KN=C.kno;
var UM=hex('12121a'),TINTE=hex('16100b'),FARBE=hex('9c2418');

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
 if(o.wl)for(x=0;x<w;x++)for(y=ay+run((hs(x>>2,1,6)-.3)*2);y<h;y++){p=y*w+x;if(d[p])d[p]=y<ay+2?C.eis[6]:0}
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x580c0f0a}
 if(nacht&&!o.leuchtet)mond(d,.42);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// Schrift: k = Größe eines Punkts, schief = Steigung
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=run(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kas(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kas(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||HO,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{kas(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}
function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}

// Flechten auf Stein: färbt vorhandene Punkte in Flecken um
function flecht(cx,cy,rx,ry,k,m){for(var y=flo(cy-ry);y<cy+ry;y++)for(var x=flo(cx-rx);x<cx+rx;x++){var X=x-Z.x,Y=y-Z.y;if(X<0||Y<0||X>=Z.b||Y>=Z.h)continue;var c=Z.d[Y*Z.b+X],q=rau(x/11,y/8,k+60)+rau(x/3,y/3,k+61)*.22;if(!c||q<(m||.74))continue;var r=rau(x/40,y/30,k+62);P(x,y,T(r>.6?C.laub:r>.35?C.fgelb:C.grau,(c>>8&255)/255*.9+.14,x,y))}}
// Eiszapfen
function zapfen(x,y,l,w){for(var s=0;s<l;s++){var h=ma(1,w*(1-s/l));for(var i=0;i<h;i++)P(x-h/2+i,y+s,C.eis[i<h*.4?7:s>l*.7?6:5])}}
// Schneehaufen
function weh(x,y,rx,ry,k){klu(x,y,rx,ry,C.schnee,{v:.74,rau:.12,korn:.08,k:k,unten:y+ry*.35})}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={pech:[74,104,240,220],zelt:[108,206,320,330],rippen:[120,214,330,350],keller:[108,96,280,230],block:[52,128,230,250],spalt:[72,92,230,210],mann:[54,128,220,250],gestell:[92,112,260,240],birke:[46,78,190,190],krumm:[78,176,270,310],fels:[58,66,190,170]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,TU=L.tu=[];      // s: Seite des Zelts, das Pech kommt von gegenüber
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function vorm(x,y,G){return H.lauf&&H.lauf.plaetze.some(p=>{return y>p.y-20&&y-G[1]<p.y&&abs(x-p.x)<G[0]+74})}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 function mitte(x,y,m){return hyp((x-1040)/(400+m),(y-800)/(170+m*.6))<1}
 function tief(x,y){var m=-99;for(var i=0;i<TU.length;i++){var T=TU[i];m=ma(m,(1-hyp((x-T[0])/T[2],(y-T[1])/T[3]))*T[3])}return m}
 L.seite=s;L.blick=1040+s*(120+r()*200);
 // Die Rinne: das Pech, dahinter seine Jahre, davor das Zelt
 for(i=0;i<80&&!L.ri;i++){var u=i>40,yr=u?960+r()*150:545+r()*85,xp=1040-s*(r()*430-170),xz=xp+s*(330+r()*110),l=0,p=r()*6;if(nah(xp,yr,62,100)||!trocken(xp,yr,60)||nah(xz,yr-24,64,u?0:200)||!trocken(xz,yr-24,70)||vorm(xz,yr,GROSS.zelt)||yr+50>738&&yr-50<864)continue;
  while(l<900&&!nah(xp-s*l,yr,24)&&trocken(xp-s*l,yr,16))l+=20;if(l<240)continue;L.ri={x:run(xp),y:run(yr),l:l,s:s,p:p};L.push(ding('pech',xp,yr,48,1,{s:s}));L.push(ding('zelt',xz,yr-24,50,2,{s:s}))}
 var K=L.ri;L.rinne=(x)=>{return K?K.y+sin((x-K.x)/120+K.p)*11-sin(K.p)*11:0};
 function amRand(x,y,m){if(!K)return false;var d=(K.x-x)*K.s;return d>-280&&d<K.l+20&&abs(y-L.rinne(x))<30+m}      // in der Rinne oder vor dem Pech
 function teich(x,y,rx,ry,k){if(tief(x-rx,y)>-34||tief(x+rx,y)>-34||tief(x,y)>-34||mitte(x+(x<1040?rx:-rx),y,-20)||mitte(x,y+(y<800?ry:-ry),-20)||amRand(x,y,ry+4))return 0;for(var i=0;i<9;i++){var a=i*.7,X=x+cos(a)*rx,Y=y+sin(a)*ry;if(nah(X,Y,16)||!trocken(X,Y,20))return 0}if(nah(x,y,24)||L.some(o=>{return hyp((o.x-x)/(rx+o.r),(o.y-y)/(ry+o.r))<1||y<o.y&&y>o.y-o.ho&&abs(o.x-x)<o.br*.6+rx*.6}))return 0;TU.push([run(x),run(y),run(rx),run(ry),k]);return 1}
 function platz(art,n,R0,ys,o){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n;i++)for(var t=0;t<90;t++){var x=run(290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
   if(x>600&&x<1480&&y>620&&y<975||nah(x,y,R0+16,h)||vorm(x,y,G)||y-R0<864&&y+R0>738||!trocken(x,y,54)||amRand(x,y,R0+4)||K&&y>L.rinne(x)&&y-G[1]<L.rinne(x)&&amRand(x,L.rinne(x),0)||tief(x,y)>-R0*.8||L.some(q=>{return h&&q.ho>140&&abs(q.x-x)<(q.br+G[0])*.86||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>70?112:90)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||y>q.y&&y-G[1]<q.y-6&&abs(q.x-x)<G[0]*.7+R0}))continue;
   L.push(ding(art,x,y,R0,flo(r()*1e6),o));return 1}return 0}
 for(i=0,n=0;i<120&&n<4;i++){q=74+r()*70;n+=teich(260+r()*1560,r()<.42?430+r()*210:930+r()*250,q,q*.42,n&1)}
 if(!K)platz('zelt',1,50,[440,690],{s:s});platz('rippen',1,38,[430,690]);platz('krumm',1+(w>1)+(w>2),20,[430,690]);
 platz('keller',1,46,[900,1190]);platz('block',1,30,[430,1190]);platz('mann',1,24,[900,1190]);platz('gestell',1,38,[430,1190]);platz('spalt',1,40,[430,1190]);platz('fels',1+(f>1)+(f>2),32,[430,1190]);platz('birke',2,20,[430,1190]);L.length=mi(14,L.length);
 // Rand: Krüppelfichten, Zwergbirken, Findlinge
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3)}))}
 var A=['krumm','birke','fels','birke','krumm','fels'];
 if(b.wasser!==1)for(x=20+r()*90;x<2080;x+=130-w*12+r()*120){y=run(296+r()*62);q=A[flo(r()*6)];if(!trocken(x,y,24)||nah(x,y,20,q==='krumm'?176:0)||vorm(x,y,GROSS[q])||L.some(o=>{return hyp(o.x-x,o.y-y)<96}))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=440+r()*60;y<1270;y+=128-w*8+r()*90){q=A[flo(r()*6)];x=run(20+r()*130);x=n<0?x:2080-x;if(!trocken(x,y,30)||nah(x,y,44,q==='krumm'?176:0)||amRand(x,y,20)||vorm(x,y,GROSS[q])||L.some(o=>{return hyp(o.x-x,o.y-y)<108}))continue;zier(q,x,run(y))}
 L.nah=nah;L.trocken=trocken;L.tief=tief;L.amRand=amRand;L.mitte=mitte;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||abs(o.x-x)<o.br+20&&abs(o.y+4-y)<26||abs(o.x-x)<o.br*.95&&y<o.y&&y>o.y-o.ho})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Große Dinge
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.45,rinde:1,v:.5})}
function heide(x,y,n,k,r){for(var i=0;i<n;i++){var a=(hs(i,k,1)-.5)*2.2+.25,l=6+hs(i,k,2)*9;for(var s=0;s<l;s++){P(x+sin(a)*s+(hs(i,k,3)-.5)*n,y-cos(a)*s*.8,T(r||C.heide,.24+s/l*.6,i,s))}}}
var DEFS={
 // Krüppelfichte: Der Wind hat alles nach rechts gekämmt
 krumm:k=>{var h=[158,112,136][k%3],i,j,X=0,Y=2,pts=[];for(i=0;i<4;i++)brett(0,-2,(i%2?1:-1)*(12+i*4),6+i%3,7,C.holz,{rund:1,w2:3,k:k+i,v:.4});
  for(i=0;i<h;i++){var q=i/h;X=q*q*54+sin(i/19+k)*3;Y=2-i*.96;kas(X-(1-q)*5-1,Y,(1-q)*10+3,2,0);for(j=0;j<(1-q)*10+3;j++)Q(X-(1-q)*5-1+j,Y,C.grim,.62-j/((1-q)*10+3)*.45+(rau(j/2,i/9,k)-.5)*.3);pts.push([X,Y])}
  for(i=9;i>0;i--)ast(pts[flo(h*i*.09)][0],pts[flo(h*i*.09)][1],pts[flo(h*i*.09)][0]-8-hs(i,k,3)*8,pts[flo(h*i*.09)][1]-3,3,C.grim,k+i);
  for(i=0;i<11;i++){var q1=.2+i*.075,p=pts[mi(h-1,flo(h*q1))],l=(1.16-q1)*92*(.38+hs(i,k,4)*.8),dk=7+(1-q1)*7;for(j=0;j<l*4.6;j++){var u=hs(j,i,5),v=hs(j,i,6),x=p[0]-2+u*l,y=p[1]+u*u*12-u*7+(v-.4)*(1-u*.7)*dk;lin(x,y,x+5+v*4,y+1+hs(j,i,7)*3,T(C.tan,.82-v*.74+(hs(j,k,8)-.5)*.2,j,i))}ast(p[0],p[1],p[0]-7-hs(i,k,9)*9,p[1]+2,3,C.grim,i);if(i%2)for(j=0;j<l*.7;j++)kas(p[0]+j,p[1]-dk*.5-j*.1+j*j/l*.16,1,2,C.schnee[5+(j&1)])}},
 // Zwergbirke: kniehoch und stolz darauf
 birke:k=>{var i,j;for(i=0;i<9;i++){var a=-1.57+(i-4)*.24+.24+(hs(i,k,1)-.5)*.2,l=34+hs(i,k,2)*26,X=(i-4)*2.2,Y=3,E=[];for(j=0;j<l;j++){X+=cos(a);Y+=sin(a);a+=(hs(j>>3,i,k)-.42)*.05;kas(X,Y,j<l*.5?3:2,2,j%9<2?C.torf[1]:T(C.weiss,.62-(j&1)*.2-j/l*.3,X,Y));if(j>l*.38&&j%5===0)E.push([X,Y])}
   E.forEach((e,n)=>{for(j=0;j<13;j++){var x=e[0]+(hs(j,n,i)-.42)*21,y=e[1]+(hs(j,n,i+9)-.5)*15;kas(x,y,3,2,T(C.laub,.3+hs(j,i,n)*.36-(y-e[1])*.02-(x-e[0])*.012,x,y));P(x,y,T(C.laub,.86,x,y))}})}heide(-10,5,9,k);heide(12,6,9,k+1)},
 fels:k=>{klu(4,-22,44,33,C.stein,{k:k,unten:9,v:.44,rau:.24,korn:.3});klu(-30,-4,22,15,C.stein,{k:k+1,v:.48,unten:9,rau:.24,korn:.3});klu(38,1,12,8,C.stein,{k:k+2,v:.44,rau:.3});flecht(4,-22,56,40,k);heide(-44,9,12,k);heide(40,10,14,k+1,C.gelb);}};
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+90,(G[2]-6)>>1,G[1]+58,()=>{DEFS[art](v*7+3)},{um:art==='birke'?1:2,schnee:6}))}
function dinge(b,H){return lage(b,H)}
function male(g,d){var k=d.v,G=GROSS[d.art],w=G[2]-6;if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier));
 function mal(f,o){stelle(g,bild(w,G[1]+90,w>>1,G[1]+58,f,Object.assign({um:2,schnee:6},o)))}
 if(d.art==='birke'){var erste=!male.o;male.o=1;return mal(()=>{DEFS.birke(k%60+7);if(erste)timber()},{um:1})}
 if(DEFS[d.art])return mal(()=>{DEFS[d.art](k%60+7)});
 mal(()=>{BAU[d.art](d.s||1,k)},d.art==='zelt'?{leuchtet:1}:{})}
function schuh(x,y,s,r){r=r||C.fell;kas(x-4,y-15,9,12,r[3]);kas(x-4,y-15,3,12,r[5]);kas(x+3,y-15,2,12,r[1]);kas(x-5,y-18,11,4,C.weiss[3]);kas(x-3,y-17,7,1,UM);klu(x+s*4,y-3,9,4,r,{rau:.03,v:.55,unten:y})}
function helm(x,y,k){klu(x,y-7,10,10,C.eisen,{rau:.03,v:.62,k:k});kas(x-6,y-6,12,7,UM);kas(x-1,y-7,3,8,C.eisen[5]);kas(x-11,y-9,22,2,C.bronze[5]);kas(x-10,y-5,3,8,C.eisen[4]);kas(x+7,y-5,3,8,C.eisen[3]);for(var i=0;i<13;i++)kas(x-8+i*1.3,y-20-sin(i/12*3.1)*4,2,6,C.rot[2+(i%3)])}
function mutze(x,y,r){r=r||C.rot;for(var i=-11;i<12;i++)for(var j=0;j<13-abs(i)*abs(i)/16;j++)Q(x+i,y-j,r,.72-i*.02-((i+j+30)%4<1?.24:0)-j*.01);for(i=-12;i<13;i++)kas(x+i,y-1,1,5,C.weiss[i&1?4:2]);klu(x+1,y-15,4,4,C.weiss,{v:.7,rau:.2})}
function timber(){[[-30,4,-44,-4],[30,6,58,1]].forEach((p,i)=>{kas(p[0]-2,p[1]-7,5,8,C.weiss[3]);kas(p[0]-2,p[1]-8,5,2,C.stroh[4]);if(i){lin(p[0]+8,p[1]+3,p[2],p[3],C.weiss[4],3);for(var j=0;j<16;j++)kas(p[2]-6+hs(j,1,1)*20,p[3]-8+hs(j,2,1)*13,3,2,C.laub[2+(j%4)])}});lin(-30,-3,-20,-12,C.holz[6],2);kas(-33,-6,6,5,C.eisen[6]);bsch(66,28,[t('holz1'),t('holz2')],-.04,6,HO,-4,-20);pf(-4,8,4)}
function pf(x,y,h){brett(x,y+4,x+1,y-h,5,HO,{rund:1,k:x,v:.5})}
var BAU={
 // Das Pech. Es hat Zeit
 pech:s=>{klu(0,-46,60,52,C.stein,{k:4,unten:9,v:.36,rau:.13,korn:.3});flecht(-4,-60,50,40,5,.8);for(var i=0;i<44;i++){ton(-34+i,-86+i*.5+sin(i/5)*4,.55);ton(14+i*.7,-22+i*.5+sin(i/4)*3,.6)}
  [t('pech1'),t('pech2')].forEach((x,i)=>{text(x,-1,-66+i*25,2,C.weiss[4],.03,C.torf[0])});for(i=0;i<9;i++)klu(s*(50+i*3.4),4-i*.7+hs(i,2,3)*6,11-i*.6,8-i*.4,i%3?C.torf:C.kies,{k:i,v:.5,rau:.3});heide(s*62,2,10,3);[-1,1].forEach(q=>{klu(q*-s*20,7,14,6,C.stein,{k:q+5,v:.4})})},
 // Fellzelt ohne Bewohner: Naht an Naht, Stangen oben, die Klappe schlägt (leben)
 zelt:s=>{var x,y,i;[[-14,-206],[10,-202],[24,-190],[-27,-192]].forEach((p,i)=>{brett(-p[0]*.4,-150,p[0],p[1],5,HO,{rund:1,k:i,v:.56,zack:3})});
  for(y=-166;y<8;y++)for(x=-104;x<105;x++){var q=(y+166)/172,W=9+q*84+sin(q*3.1)*5;if(abs(x)>W+hs(x>>2,y>>3,5)*2||y>3+hs(x>>2,2,2)*5-abs(x)*.02)continue;var u=x/W,re=flo(q*4.2+.4),sp=flo((Math.asin(ma(-1,mi(1,u)))+1.6)*(1.5+re*.55)+hs(re,1,2)),fx=(Math.asin(ma(-1,mi(1,u)))+1.6)*(1.5+re*.55)+hs(re,1,2)-sp,fy=q*4.2+.4-re,h=hs(sp,re,7),naht=fx<.035||fy<.045;Q(x,y,h<.3?C.grim:h<.42?C.weiss:C.fell,naht?.12:.6-u*.3-u*u*.08+(h-.5)*.16+(rau(x/3,y/4.5,sp+re*9)-.5)*.3+(rau(x/13,y/11,sp)-.5)*.4+(fy>.8?-.08:0));if(fy>.84-hs(x>>1,re,4)*.09&&re<4)P(x,y,T(C.weiss,.66-u*.4+(hs(x,y>>1,3)-.5)*.4,x,y));if(!naht&&(fx<.06&&y%6<2||fy<.08&&x%6<2))P(x,y,C.seil[5])}
  // Eingang, darin zwei Paar Schuhe, ordentlich, und eine Tranlampe, die noch brennt
  for(y=-84;y<6;y++)for(x=-30;x<30;x++){var w=(y+88)/92*25;if(abs(x)<w)P(x,y,abs(x)>w-3?C.fell[1]:abend||nacht?T(C.feuer,.1+(y+84)/300-abs(x)/90,x,y):C.torf[y>-14?1:0])}
  schuh(-12,2,1);schuh(-2,4,1);klu(12,-2,7,4,C.stein,{v:.6});kas(11,-11,3,7,C.feuer[4]);kas(12,-13,1,3,C.feuer[5]);
  for(i=0;i<13;i++)if(abs(i-6)>1)klu(-92+i*15.4,6-abs(i-6)*.8,10,7,C.stein,{k:i,v:.5});flecht(0,4,100,9,3,.7);bsch(92,29,[t('zelt1'),t('zelt2')],.03,4,HO,-66,-50);pf(-96,6,20);pf(-38,6,20);bsch(58,15,[t('ruhe')],-.06,8,HO,-84*s,-18);pf(-84*s,8,8)},
 // Mammutrippen als Torbogen, davor der Schädel
 rippen:()=>{var p,s,i,j;for(p=2;p>=0;p--)for(s=-1;s<2;s+=2)for(i=0;i<340;i++){var q=i/340,x=s*(96*(1-pow(q,2.3))+sin(q*3.14)*16+2)+p*17,y=-196*sin(q*1.57)*(1-p*.09)-p*13+4,w=15-q*8-p*1.5;for(j=0;j<w;j++)Q(x-w/2+j,y,C.kno,(p?.4-p*.1:.74)-j/w*.4+(rau(j/2,i/100,p*2+s)-.5)*.3)}
  for(i=0;i<5;i++)klu(-6+i*13,-198+i*-4+i*i,11,8,C.kno,{k:i,v:.62-i*.07,rau:.2});
  // Schädel mit Stoßzähnen
  for(s=-1;s<2;s+=2)for(i=0;i<150;i++){q=i/150;x=s*(12+sin(q*2.3)*60-q*q*14);y=-14+sin(q*2.5)*22-pow(q,2.4)*74;w=14-q*11;for(j=0;j<w;j++)for(var e=0;e<2;e++)Q(x+e,y-w/2+j,C.weiss,.9-j/w*.7+(rau(i/6,j,3)-.5)*.2)}
  for(y=-86;y<7;y++)for(x=-36;x<37;x++){q=(y+86)/92;w=q<.55?33*sqrt(1-pow((q-.42)/.46,2)*(q<.42?1:.5)):31-(q-.55)*44;if(!(abs(x)<w))continue;Q(x,y,C.kno,.7-x*.009-pow(abs(x)/w,3)*.2+(rau(x/7,y/9,3)-.5)*.24-(q>.8?.15:0))}
  [-1,1].forEach(s=>{klu(s*21,-42,7,9,C.torf,{v:.04,rau:.12,k:s+3});klu(s*20,-54,10,3,C.kno,{v:.86,rau:.1})});klu(0,-47,8,11,C.torf,{v:.06,rau:.12});kas(-1,-55,2,16,C.kno[2]);klu(-8,-76,14,6,C.schnee,{v:.8,rau:.2});for(i=0;i<20;i++)P(6+sin(i/2)*3,-80+i,C.kno[1]);
  lin(-34,-168,-36,-124,C.seil[4],2);lin(38,-168,40,-122,C.seil[4],2);bsch(140,31,[t('mammut1'),t('mammut2')],.02,3,HO,2,-126);heide(-96,8,14,2);heide(98,8,14,3,C.gelb);},
 // Erdkeller im Dauerfrost
 keller:()=>{var x,y,i;for(y=-84;y<10;y++)for(x=-104;x<105;x++){var q=x*x/(100*100)+pow((y-8)/88,2);if(q>1+(hs(x>>2,y>>2,3)-.5)*.05)continue;var f=rau(x/22,y/14,4);Q(x,y,f>.62?C.gelb:f>.4?C.heide:C.moos,.62-x*.0022+(y+40)*-.003+(rau(x/3.4,y/3,5)-.5)*.5-(q>.86?.14:0))}for(i=0;i<16;i++){x=-90+i*12;heide(x,8-sqrt(ma(0,1-x*x/9900))*84+4,7,i,i%3?C.heide:C.grau)}
  brett(-2,-58,-2,8,44,C.torf,{v:.06});brett(-26,-62,-26,9,9,HO,{rund:1,v:.6});brett(22,-62,22,9,9,HO,{rund:1,v:.48,k:2});brett(-36,-63,32,-61,10,HO,{rund:1,v:.66,k:3,zack:3});brett(-34,-56,-34,8,20,HO,{v:.56,k:7});brett(-43,-42,-26,-42,3,C.eisen,{v:.6});brett(-43,-10,-26,-10,3,C.eisen,{v:.6});
  for(i=0;i<9;i++)zapfen(-20+i*4.6,-57,7+hs(i,2,2)*16,4);for(i=0;i<3;i++)klu(-10+i*11,0-(i&1)*2,8,6,C.eis,{v:.6,k:i});klu(4,-13,8,6,C.kno,{v:.6});bsch(104,30,[t('keller1'),t('keller2')],-.03,5,HO,8,-94);pf(-30,-64,6);pf(44,-58,8);},
 // Eisblock: alles noch da, nur der Mann fehlt
 block:()=>{var x,y,i;for(i=0;i<2;i++)schuh(-8+i*17,-8,1,C.leder);brett(1,-68,1,-36,30,C.eisen,{v:.6});for(i=0;i<5;i++)kas(-15,-68+i*7,32,2,C.bronze[4]);for(i=0;i<7;i++)kas(-14+i*4.6,-36,3,11,C.leder[3+(i&1)]);helm(1,-76,3);lin(24,-64,30,-22,C.eisen[7],3);kas(20,-68,10,3,C.bronze[5]);klu(-24,-46,9,18,C.rot,{v:.5,rau:.03});klu(-24,-46,3,4,C.bronze,{v:.7});
  for(y=-122;y<8;y++)for(x=-46;x<47;x++){var W=37+(y+122)*.05+(rau(3,y/16,2)-.5)*6,o=-112-(rau(x/14,2,5)-.5)*13;if(abs(x)>W||y<o||y>3+hs(x>>2,1,3)*4)continue;var X=x-Z.x,Y=y-Z.y,c=Z.d[Y*Z.b+X],v=.62-x*.005+(rau((x+y*.4)/7,y/22,6)-.5)*.35+(x<-W+7?.3:0)-(x>W-9?.24:0)+(y<o+6?.3:0);if(abs(x+y*.4+26)<3||abs(x+y*.4+18)<1)v+=.24;P(x,y,c?misch(c,T(C.eis,v,x,y),.45):T(C.eis,v,x,y))}
  for(i=0;i<26;i++){P(20-i*.5+sin(i/3)*2,-104+i,C.eis[7]);P(-30+i*.4,-20+i*.6,C.eis[7])}klu(-34,3,15,7,C.eis,{v:.6,k:3});klu(36,4,13,6,C.eis,{v:.55,k:4});bsch(90,29,[t('eis1'),t('eis2')],.03,4,HO,4,-26);lin(-56,8,-42,1,HO[6],3);kas(-45,-5,7,9,C.eisen[5])},
 // Vom Frost gesprengt
 spalt:()=>{klu(-30,-36,38,44,C.stein,{k:3,unten:9,v:.46,rau:.16,korn:.3});klu(38,-28,30,36,C.stein,{k:8,unten:9,v:.42,rau:.18,korn:.3});flecht(0,-40,76,50,9);for(var y=-68;y<8;y++){var m=5+sin(y/6)*3-y*.02,w=(9-y*.02-(y>-10?3:0));for(var x=-w;x<w;x++)Q(m+x,y,C.eis,.72-x*.035+(rau(x/3,y/5,3)-.5)*.4);P(m-w-1,y,UM);P(m+w,y,UM)}for(var i=0;i<4;i++)klu(-10+i*12,6,7,5,i%2?C.eis:C.stein,{k:i,v:.5});bsch(78,15,[t('riss')],-.04,3,HO,-20,-26);pf(-46,6,18);pf(6,6,18);heide(-60,9,12,2);heide(62,9,10,3)},
 // Suchtrupp Nr. 1: Steinmännchen mit Mütze
 mann:()=>{[[0,-5,27,13],[2,-26,21,13],[-2,-46,18,12],[1,-65,14,11],[0,-85,12,11]].forEach((p,i)=>{klu(p[0],p[1],p[2],p[3],C.stein,{k:i+2,v:.5,rau:.16,unten:i?999:8})});klu(-25,-53,13,5,C.stein,{k:9,v:.56});klu(25,-51,14,5,C.stein,{k:10,v:.46});flecht(0,-40,40,56,4,.8);kas(-5,-87,3,3,UM);kas(4,-87,3,3,UM);kas(-3,-80,7,1,UM);mutze(0,-93);for(var i=0;i<26;i++)kas(-13+i,-74+sin(i/8)*2,1,6,C.rot[i%6<3?3:5]);kas(8,-72,6,18,C.rot[3]);kas(8,-62,6,3,C.rot[5]);
  bsch(100,29,[t('such1'),t('such2')],.04,2,HO,2,-32);heide(-30,8,10,2);heide(32,9,9,5,C.gelb)},
 // Fischgestell; am Ende steht die Hose von allein
 gestell:()=>{[-62,58].forEach((x,i)=>{brett(x-16,7,x+4,-96,7,HO,{rund:1,k:i,v:.5});brett(x+18,5,x-4,-98,7,HO,{rund:1,k:i+3,v:.42})});brett(-80,-88,78,-90,6,HO,{rund:1,k:7,v:.62,zack:3});brett(-76,-52,74,-50,4,HO,{rund:1,k:8,v:.5});
  for(var i=0;i<8;i++){var x=-46+i*12.4,l=24+hs(i,3,3)*7;if(i===5){lin(x,-88,x,-62,C.kno[4]);for(var j=0;j<5;j++)kas(x-4+j*.4,-80+j*4,8-j,1,C.kno[5]);kas(x-2,-62,5,4,C.kno[4]);continue}for(j=0;j<l;j++){var q=j/l,w=q<.14?5-q*20:1+sin((q-.14)*3.6)*5;for(var u=-w;u<w;u++)Q(x+u,-85+j,C.grim,.7-u*.06-(q>.86?.3:0)+(hs(u,j>>1,i)-.5)*.2)}P(x-1,-63+l-24,UM)}
  // Hose, steif gefroren
  brett(24,-46,42,-46,8,C.stroh,{v:.6});brett(26,-42,20,3,11,C.stroh,{v:.6,k:4});brett(40,-42,48,2,11,C.stroh,{v:.46,k:5});for(i=0;i<4;i++)zapfen(19+i*10,2-(i%2)*44+(i>1?2:0),7,3);bsch(84,15,[t('hose')],-.05,5,HO,-24,-34);pf(-24,6,24)}};

// Boden
var GB=1040,GH=624,OY=192,hoch;
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function misch(c,z,f){var g=1-f;return pack((c&255)*g+(z&255)*f,(c>>8&255)*g+(z>>8&255)*f,(c>>16&255)*g+(z>>16&255)*f)}
function wasserfarbe(x,y,n){var w=rau(x/64,y/6,71),g=rau(x/21,y/2.4,72),c=T(C.wasser,.3+w*.42+(g>.7?.2:0)-mi(.14,n/200),x,y);if(abend&&w>.55)c=misch(c,hex('e89a92'),mi(.6,(w-.55)*3));if(nacht&&w>.62)c=misch(c,hex('4fc79a'),mi(.45,(w-.62)*2.4));return c}
// Eis: dunkel und klar in der Mitte, weiß am Rand, Sprünge, eingefrorene Blasen
function eisfarbe(x,y,n){var q=abs(rau(x/44,y/20,43)-.5),e=abs(rau(x/19,y/30,45)-.5),c=T(C.eis,.42+(rau(x/70,y/12,44)-.5)*.5+(n<5?.36-n*.05:0)+(rau(x/26,y/3,46)>.76?.12:0),x,y);if(q<.012||e<.008&&n>4)c=C.eis[7];else if(q<.03)c=misch(c,C.eis[6],.4);if(nacht&&(q=rau(x/90,y/7,47))>.55)c=misch(c,hex('5ce0a0'),mi(.5,(q-.55)*3));return abend?misch(c,hex('f0a0a8'),.24):c}
// Frostmuster: Abstand zur Zellgrenze und Nummer der Zelle. Nach hinten rücken die Zellen zusammen
var ZX=138,ZY=88,ZP,ZB=20,ZN=18;
var REI=[0,-1,1];
function zelle(x,y){var gx=x/ZX+1,gy=y/ZY+1,I=flo(gx),J=flo(gy),d1=1e9,d2=1e9,n=0;for(var a=0;a<3;a++){var j=J+REI[a],r=j<J?gy-J-.1:j>J?J+1.1-gy:0;if(j<0||r>0&&r*r*.74>d2)continue;for(var c=0;c<3;c++){var o=(j*ZB+I+REI[c])*2;if(o<0)continue;var u=ZP[o]-gx,v=(ZP[o+1]-gy)*.86,d=u*u+v*v;if(d<d1){d2=d1;d1=d;n=o}else if(d<d2)d2=d}}zelle.e=(sqrt(d2)-sqrt(d1))*100;return n>>1}
var ART;      // Bodenart je 2er-Punkt: 1 Rentierflechte, 2 Heide (rostrot), 3 Eis, 4 Seggen, 5 Weg und Rinne, 6 Kies, 7 Pflaster, 8 Moos, 9 Wasser, 10 Schnee, 11 gelbe Flechte
function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
var REIHE={1:'grau',2:'heide',4:'seg',6:'kies',8:'moos',11:'gelb'};
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,K=L.ri;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 ZP=new Float32Array(ZB*ZN*2);for(j=0;j<ZN;j++)for(i=0;i<ZB;i++){o=(j*ZB+i)*2;ZP[o]=i+.5+(hs(i,j,b.seed%7919)-.5)*.8;ZP[o+1]=j+.5+(hs(i,j,b.seed%7907+1)-.5)*.8}o=0;
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(300,130,4),n5=R2(170,76,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(250,150,8),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),ti=netz(L.tief),lf=netz((x,y)=>{return H.lauf?H.lauf.rand(x,y):999}),nass=b.wasser||H.lauf&&H.lauf.fluss,
  // Schneefahnen im Windschatten: rechts neben allem, was steht
  le=netz((x,y)=>{var m=-1;L.forEach(o=>{var w=o.r||22,u=(x-o.x-w*.7)/(w*2.6),v=(y-o.y-2)/(w*.42);if(u>-.4&&u<1)m=ma(m,1-ma(0,u)-abs(v)*(.7+ma(0,u)))});return m});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*8+n7(i,j)*3+hs(i,j,4)*.8;
 for(n=0;n<800;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*7,z()*.8-.4,(z()<.4?1:-1.2)*(1+z()*1.6),.2)}
 var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:4+rau(i/38,1,b.seed%83)*18+rau(i/7,2,3)*4;
 var schnee=b.schnee,br=b.strasse===2?37:24,DU=abend?hex('d99aa4'):nacht?hex('5fae9a'):hex('d5dcdc'),dg=999;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16;
  if(j<20&&y<OY+KA[i]){ART[o]=9;continue}
  dg=999;if(K){q=(K.x-x)*K.s;if(q>-20&&q<K.l){dg=abs(y-L.rinne(x))+fr*10+ma(0,q-K.l+90)*.3;if(dg<30)hoch[o]-=dg<20?7-dg*.1:-(30-dg)*.7}}
  // Frostmuster
  var yy=1000*pow((y-120)/1000,.72)-150,mk=k*.9+(n2(i,j)-.5)*.36+(n5(i,j)-.5)*.4+fr*.24,ze=(n8(i,j)-.36)*5+ma(0,k-.6)>.5&&nn<9,id=ze?zelle(x+(n2(i,j)-.5)*60+(n3(i,j)-.5)*18,yy+(n3(i,j)-.5)*26):0,e=zelle.e,gr=(mk<.5?3.4:5.2)+fr*6;
  if(ze&&e<18)hoch[o]+=e<gr?-3.4:(18-e)*.32;
  var d=j&&i?hoch[o]-hoch[o-GB-1]+(hoch[o]-hoch[o-1])*.6:0,v=.5+d*.055+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.14-ma(0,mi(.12,(k-.8)*.2)),w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),
   wa=ma(ti(i,j)+(n3(i,j)-.5)*14,-40)+fr*10,sn=n5(i,j)*.6+n2(i,j)*.26+(n6(i,j)-.5)*.12+(n7(i,j)-.5)*.07+(h-.5)*.03+ma(-.1,le(i,j))*.5+(k-1)*.06-(k<.7?(.7-k)*.5:0)-(schnee?.34:.55)+(j<70?.0016*(70-j):0);
  if(nn>fr*18){if(nn<fr*18+20&&(b.schnee||n5(i,j)>.45)){art=3;c=eisfarbe(x,y,nn>fr*18+16?0:9)}else{art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.eis[6]}}
  else if(w<br){if(b.strasse===2){art=7;var zz=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(zz&1)*15+hs(zz,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-zz*14,l1=hs(spa,zz,9);c=l1<.08?eisfarbe(x,y,2):fx<2||fy<2?C.moos[1+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,zz,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
   else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=sr<3&&n5(i,j)>.5?eisfarbe(x,y,3):T(C.torf,v+.12-(sr<4?.2:0)+(sr>4&&sr<7?.1:0),x,y)}}
  else if(wa>0){if(ti(i,j)+(n2(i,j)-.6)*46+(n3(i,j)-.5)*18+fr*8>17&&b.seed%3&&!schnee){art=9;c=wasserfarbe(x,y,wa*3)}else{art=3;c=eisfarbe(x,y,wa)}if(schnee&&n5(i,j)+fr*.3>.52){art=10;c=T(C.schnee,.66+d*.05,x,y)}}
  else if(wa>-8+fr*14){art=6;c=T(C.torf,v-.08+(h>.8?.2:0),x,y)}
  else if(dg<22){art=5;c=T(dg>17?C.kies:C.torf,v+(rau(x/60,(y-L.rinne(x))/2.2,41)-.5)*.5-(dg<15?.04:-.1),x,y);if(sn>.02&&dg<14)c=T(C.schnee,.6+d*.04,x,y)}
  else if(sn>0){art=10;c=T(C.schnee,.72+d*.07+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.16-(sn<.03?.3-sn*7:0),x,y)}
  else{
   // Jede Zelle hat ihr eigenes Kleid, die Farben kommen in großen Inseln. In der Mitte ruhig und grau
   var hz=ze?hs(id,3,b.seed%331):.5,ge=n4(i,j)*.62+n5(i,j)*.38+(ze?(hz-.5)*.22:0)+fr*.22;
   art=mk<.44?(ge>.43+(n3(i,j)-.5)*.16?1:6):ge>.62?11:ge>.545?2:ge>.45?1:ge>.4?2:ge>.33?4:8;if(ze&&hz>.88&&e>22+fr*16)art=6;
   if(ze&&e<gr){if(n8(i,j)*.5+n2(i,j)*.5>.52&&mk>.5){art=3;c=T(C.eis,.6+d*.04+(e<2?.2:0),x,y)}else{art=6;c=T(C.kies,v-.12+(rau(x/7,y/5,48)-.5)*.6,x,y)}}
   else if(ze&&e<gr+4&&mk>.44&&art!==6){c=T(C.moos,v-.1+(h-.5)*.2,x,y);art=8}
   else{var rr=C[REIHE[art]];c=T(rr,v-.05+(dr(x,y,art===4?3:5,art===4?8:4.4,37)-.5)*(mk<.5?.22:.42)-(art===6?.02:0)+(art===2?.05:0),x,y);if(mk<.8)c=misch(c,T(C.kies,v+.12,x,y),mi(.46,(.8-mk)*1.1));q=(sn+.2)*4+(v-.5)*1.2;if(q>0&&k>.45&&h<q*.5)c=misch(c,C.schnee[3],.62)}}
  q=nacht?130:64;if(j<q&&art!==9)c=misch(c,DU,(1-j/q)*(.3+n4(i,j)*.4)*(nacht?.8:1));
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 // Kante am Eis und am Schnee: oben Schatten, unten heller Saum
 for(j=5;j<GH-1;j++)for(i=0;i<GB;i++){o=j*GB+i;q=ART[o];a=(j*2)*2080+i*2;if((q===9||q===3)&&ART[o-GB*2]&&ART[o-GB*2]!==9&&ART[o-GB*2]!==3)Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=hell(Z.d[a],.5);else if(ART[o-GB]===10&&q!==10&&q!==9)Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=hell(Z.d[a],.6)}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 for(n=0;n<14000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.87:1.11);
 // Eis: weiße Blasen untereinander, Schneegriesel darauf
 for(n=0;n<2600;n++){x=z()*2080;y=OY+z()*1240;if(artBei(x,y)!==3||artBei(x,y-6)!==3)continue;if(n%5)kas(x,y,3+z()*9,1,C.eis[6]);else{q=1+z()*2.4;ring(x,y,q+1,q*.6+.5,C.eis[7],1);P(x,y+4,C.eis[6])}}
 // Kies und Steine, je mit einem Tupfen Flechte
 for(n=0;n<2000;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q!==6&&q!==5&&!(q===1&&n%6===0)||q===5&&H.lauf&&n%4)continue;var ru=li(x>>1,(y-OY)>>1)<.55;i=1.3+z()*z()*(ru?1.8:5);for(j=0;j<i*1.6;j++)ton(x+i*.7+j,y+i*.5,.68);klu(x,y,i,i*.7,n%4?C.stein:C.kies,{rau:.18,v:.62,korn:.1,k:n});if(i>3.4&&n%2)klu(x-1,y-i*.3,i*.4,i*.25,n%3?C.gelb:C.laub,{v:.66,rau:.2})}
 // Bewuchs von hinten nach vorn: Flechtenpolster wie kleine Korallen, Heidezweige mit Beeren, kurze Seggen im Wind, Polsternelken
 var GR=[];for(n=0;n<15000;n++){x=z()*2080;y=OY+z()*1248;q=artBei(x,y);var u=z();if(y<206||!(q===2&&u<.7||q===1&&u<.42||q===4||q===11&&u<.4||q===8&&u<.2||q===6&&u<.05||q===10&&u<.03))continue;GR.push([x,y,q,z()])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{x=p[0];y=p[1];u=p[3];var m0=li(x>>1,(y-OY)>>1),ruhig=m0<.62,fe=mi(1,.45+(y-200)/560),l,s,gz,ne;if(ruhig&&u>.42)return;q=p[2];
  if(q===2||q===10){for(i=0;i<5;i++){l=(5+hs(i,x|0,3)*8)*fe*(ruhig?.6:1);ne=(i-2)*.36+.3;for(s=0;s<l;s++){P(x+i*1.5+ne*s,y-s*.8,T(C.heide,.14+s/l*.7,i,s));if(s>2&&s%3===i%3)kas(x+i*1.5+ne*s-1,y-s*.8,2,1,T(u<.24?C.laub:C.heide,.5+s/l*.4,i,s))}}if(u>.9)[0,1,2].forEach(i=>{kas(x+i*4,y-2-(i&1)*3,2,2,C.rot[3]);P(x+i*4,y-2-(i&1)*3,C.rot[5])});ton(x+7,y+1,.7)}
  else if(q===1||q===11){l=(3+u*6)*fe*(ruhig?.7:1);for(s=2;s<l*1.7;s++)ton(x+s,y+l*.5,.72);for(i=0;i<l*6;i++){var a=hs(i,x|0,5)*6.28,d=sqrt(hs(i,y|0,6))*l,X=x+cos(a)*d,Y=y+sin(a)*d*.62;P(X,Y,T(q===1?C.grau:C.gelb,.62-(X-x)/l*.2-(Y-y)/l*.4+(hs(i,3,7)-.5)*.5,X,Y))}}
  else if(q===4||q===6){for(i=0;i<6;i++){l=(6+hs(i,x|0,8)*9)*fe*(ruhig?.6:1);for(s=0;s<l;s++){var e=s/l;P(x+i*1.7+e*s*.55+(i-2)*.1*s,y-s*(1-e*.25),T(C.seg,.16+e*.8,i,s))}}ton(x+6,y+1,.72)}
  else if(q===8&&u<.6){klu(x,y,6*fe+u*4,4*fe+1,C.moos,{k:x|0,v:.62,korn:.45});if(u<.2)for(i=0;i<9;i++)kas(x-6+hs(i,x|0,3)*12,y-3+hs(i,y|0,3)*5,2,2,i%2?hex('d98aa8'):hex('f0bcd0'))}});
 // Tauwasser glänzt, Reif auf den Kanten
 for(n=0;n<500;n++){x=flo(z()*2080);y=flo(OY+20+z()*1220);q=artBei(x,y);if(q===3||q===9||li(x>>1,(y-OY)>>1)<.5)continue;kas(x,y,1+(n&1),1,C.schnee[5])}
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}

// Ferne: flaches Schneeland, Tafelberge, ein Gletscher, der gerade die dritte Hütte erreicht, ein eingefrorenes Schiff, tiefe Sonne; nachts Nordlicht
function nordlicht(x,y,s,f){var v=0;for(var n=0;n<2;n++){var m=n?96:74,yb=m+sin(x/(170+n*60)+s+n*2+f*.5)*20+sin(x/61+n+f)*7,d=yb-y;if(d<-3||d>74)continue;v=ma(v,(d<0?1+d/3:pow(1-d/74,1.7))*(.45+rau(x/8+f*2,n,s)*.75)*(.35+rau(x/150-f*.3,n+4,s)))}return v}
function nordfarbe(c,v,y){return misch(c,hex(y<46?'8a5ad0':y<62?'4a9ad0':'5cf0a8'),mi(.85,v))}
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,j,q,m=LA.blick,HZ=140,see=b.wasser===1,sm=m<1040?1:-1;Z=puffer(0,0,2080,N);
 var HI=abend?R('54406e 7d5486 ab6c92 d38a96 eeaf9c f8d2ae ffe9c8'):nacht?R('0b1226 101a34 162543 1d3150 28405e'):R('7fa6c4 98b9d0 b1cbd9 c9dbe0 dee7e2 efeedb f8f0d2'),
  FE=(abend?['b08aa8','8f6f92','6d5678']:nacht?['24384f','1c2d42','152233']:['b9cbd6','98aebd','7a909f']).map(hex),SC=abend?R('a07a9a c094aa dcb0b6 f2cfc8 fde6da'):nacht?R('2a4058 385470 4a6a86 6286a0 82a4b8'):R('a3b9ca bccdd9 d3dfe6 e7eef0 f8fafa');
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){var c;if(y<HZ){var w=rau(x/300,y/9,s+3);c=T(HI,.06+y/HZ*.84+(w-.5)*.22,x,y);if(nacht&&hs(x,y,s)>.9965)c=hex('e4eef6');if(nacht&&(q=nordlicht(x,y,s,0))>.03)c=nordfarbe(c,q,y);else if(!nacht&&w>.64)c=misch(c,SC[4],mi(.7,(w-.64)*5))}
  else{q=(y-HZ)/(N-HZ);var f=rau(x/(60+q*90),y/(1.6+q*4),71)*.7+rau(x/19,y/(1+q*2),72)*.3;c=f>.56-q*.05?T(q<.4?C.grau:f>.66?C.heide:C.gelb,.42+(f-.6),x,y):T(SC,.55+(f-.4)*.9,x,y);c=misch(c,HI[HI.length-1],ma(0,.7-q*1.1)*(nacht?.8:1))}Z.d[y*2080+x]=Z.d[y*2080+x+1]=c}
 // Sonne knapp über dem Rand, immer links (von dort fällt das Licht); nachts der Mond hoch
 var sx=250+hs(s,1,1)*260,sy=nacht?40:abend?HZ-8:HZ-34,R0=nacht?17:abend?30:20;for(y=-120;y<121;y++)for(x=-200;x<201;x++){var r2=hyp(x*(nacht?1:.7),y);if(sy+y<0||sy+y>=HZ)continue;if(hyp(x,y)<R0)P(sx+x,sy+y,nacht?hex(rau(x/6+9,y/6,3)>.62?'c4d2de':'f0f6fa'):hex(abend?'fff2c8':'fffdf0'));else{q=(r2-R0)/(nacht?26:110);if(q<1&&(hs(x>>1,y>>1,4)-.5)*.4+q<.5+(.5-q)*.4)P(sx+x,sy+y,misch(Z.d[(sy+y)*2080+flo(sx+x)]||0,hex(abend?'ffd09a':nacht?'9fc0d8':'fff6d4'),(1-q)*(nacht?.2:.62)))}}
 // Tafelberge mit Schneehauben
 function berg(n,ho,k,w){for(var x=0;x<2080;x++){var u=rau(x/w,n,s+k),o=flo(ho*mi(1,ma(0,(u-.34)*4.2))+rau(x/13,n,k)*5+2);for(y=0;y<o;y++){var sn=o-y<5+rau(x/9,1,k)*o*.45;P(x,HZ+1-y,sn?T(SC,.72-(rau(x/15,y/9,k+2)>.5?.32:0),x,y):hell(FE[n],1.06-(rau(x/11,y/18,k+3)>.5?.13:0)))}}}
 berg(0,58,5,170);berg(1,30,6,120);
 // Der Gletscher: eine Wand aus blauem Eis, oben Schnee, davor das Dorf. Haus eins, Haus zwei, Haus zweieinhalb
 var G0=m+sm*90,EI=abend?R('7a5a88 a87a9c cc98ac e8bcc0 fbdcd4'):nacht?R('1a3a58 28587a 3c7a98 5a9cb2 8cc4cc'):R('4a86aa 6ca6c4 94c4d8 bcdee8 e6f5f6');for(x=0;x<760;x++){var X=G0+sm*x,o=(x<70?34+x*.34:58)+rau(X/21,3,s)*9+rau(X/70,4,s)*12-(x>620?(x-620)*.34:0);for(y=0;y<o;y++){var sp=rau(X/5.5,y/40,s+8)+rau(X/17,y/60,s+9)*.5;P(X,HZ+8-y,o-y<7?SC[4-(o-y>4)]:T(EI,.64-(sp>.98?.5:sp>.86?.2:0)+(y/o-.5)*.3+(sm*(x-70)<0?.1:0),X,y))}}
 [-118,-66,-18].forEach((d,i)=>{var X=G0+sm*d;for(y=0;y<20;y++)for(x=-15;x<16;x++)if(abs(x)<13&&y<11||y>9&&abs(x)<15-(y-9)*1.4)if(i<2||x*sm<2||y<6)P(X+x+(i===2?y*.3*-sm:0),HZ+9-y,y>9?(y>15?SC[4]:hell(FE[2],.6)):hell(FE[2],y<7&&abs(x)<3?.35:.8));if(i<2)for(y=0;y<16;y++)kas(X+5+sin(y/4)*2+y*.5,HZ-13-y,2+y*.2,1,misch(FE[0],HI[HI.length-1],.4))});
 for(i=0;i<16;i++)klu(G0-sm*(4-i*2)+hs(i,s,4)*16-8,HZ+7+hs(i,s,5)*7,4,3,EI,{v:.8,k:i,rau:.3});
 // Schiff im Eis, schon lange
 X=m-sm*330;for(y=0;y<20;y++)for(x=-34;x<35;x++)if(abs(x)<34-y*y*.03-(20-y)*.2+ (x*sm>0?2:-6)&&y<16-abs(x)*.12+(abs(x)>26?6:0))P(X+x+y*.3,HZ+14-y+x*.16,T(C.holz,.3+(y%5<1?.2:0)-y*.004,x,y));lin(X+4,HZ,X+22,HZ-54,FE[2],2);lin(X+4,HZ-42,X+34,HZ-36,FE[2]);for(i=0;i<14;i++)P(X+8+i*2,HZ-40+(i&1)+i*.4,SC[4]);
 for(i=0;i<40;i++){x=hs(i,s,8)*2080;q=hs(i,s,9);y=HZ+20+q*60;if(i%5===0){for(j=0;j<3;j++)klu(x+j*2,y-j*(3+q*4),(4-j)*(1+q),(2+q*2),C.stein,{k:i+j,v:.4});continue}for(j=0;j<9+q*12;j++){var X1=x+(hs(j,i,1)-.5)*(30+q*50),l=3+hs(j,i,2)*(4+q*8);lin(X1,y,X1+l*.4,y-l,misch(C.heide[1+(j%4)],FE[1],.5-q*.4))}}
 if(see)for(y=182;y<N;y++)for(x=0;x<2080;x++)P(x,y,y<186+rau(x/20,1,2)*8?C.eis[6]:wasserfarbe(x,y,(y-170)*2));
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function schaedel(x,y,k){klu(x,y-8,8,8,KN,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,KN[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function schild(x,y,w,z,sch,k,h){pf(x,y,h);bsch(w,z.length*14.5,z.map(t),sch,k,HO,x,y-h-z.length*14.5+4)}
// Geweih: eine Stange mit Enden, s = Seite
function stange(x,y,s,h,k){var X=x,Y=y,a=-1.1;for(var i=0;i<h;i++){X+=cos(a)*s;Y+=sin(a);a+=(i<h*.4?.022:-.035);var w=ma(2,5-i/h*3.4);kas(X-w/2,Y-w/2,w,w,T(C.kno,.72-(s>0?.16:0)-i/h*.1+(hs(i>>2,k,1)-.5)*.2,X,Y));if(i>5&&i%flo(h/4)===0)for(var j=0;j<h*.26;j++)kas(X+s*j*.2-1,Y-j,j<h*.13?3:2,1,C.kno[4+(j&1)])}}
function wolle(x,y,n,k,h){for(var i=0;i<n;i++){var X=x+(i-n/2)*4,l=(h||14)+hs(i,k,1)*18;for(var s=0;s<l;s++)P(X+s*s/l*.3,y-s,C.seg[2+(s*4/l|0)]);klu(X+l*.3+2,y-l-1,4,4,C.weiss,{v:.74,rau:.4,korn:.3,k:i});kas(X+l*.3+4,y-l,4,2,C.weiss[4])}}
var K={
 // immer da
 zehen:[130,74,()=>{klu(-26,-1,13,8,C.torf,{v:.2,rau:.05});klu(-34,1,10,6,C.torf,{v:.16,rau:.05});ring(-28,0,20,9,C.schnee[5],2);for(var i=0;i<5;i++)klu(-14+i*.8+(i===4?8:0),-13+i*6,3.6-i*.3,2.8,C.weiss,{v:.6,rau:0,k:i});for(i=0;i<4;i++)P(-15+i*.8,-14+i*6,C.wein[4]);schild(30,0,72,['zeh1','zeh2'],.04,3,16)},[0,0]],
 suppe:[130,84,()=>{lin(-46,4,-34,-58,HO[5],3);lin(-22,4,-34,-58,HO[4],3);lin(-34,-56,-30,-48,C.eisen[4],2);klu(-28,-38,15,12,C.eisen,{v:.4,rau:.03});brett(-38,-49,-14,-40,5,C.eisen,{v:.7});for(var i=0;i<44;i++){var q=i/44,x=-15+q*17,y=-42+q*q*40;kas(x-3,y,7-q*2,2,C.stroh[i%5<2?4:3]);P(x-3,y,C.weiss[5]);if(i%13===5)kas(x-1,y,3,3,C.laub[3])}klu(3,1,15,5,C.stroh,{v:.66,rau:.1});zapfen(-4,-30,9,3);zapfen(-28,-27,8,4);schild(38,0,72,['suppe1','suppe2'],-.04,4,20)},[50,7]],
 pfeil:[150,92,()=>{lin(-54,-42,6,-37,HO[7],3);for(var j=0;j<10;j++)kas(4+j,-41+j*.5,1,10-j,C.eisen[j<3?4:7]);for(var i=0;i<4;i++)kas(-60+i*3,-46+(i&1)*6,5,4,C.rot[3+(i&1)]);for(var y=-60;y<4;y++)for(var x=-20;x<4;x++){var W=9+(y>-30?(y+30)*.08:0)+(rau(1,y/7,3)-.5)*5;if(abs(x+8)<W){var c=Z.d[(y-Z.y)*Z.b+x-Z.x],n=T(C.eis,.6-(x+8)*.03+(rau(x/4,y/11,4)-.5)*.3,x,y);P(x,y,c?misch(c,n,.4):n)}}lin(38,4,38,-34,HO[4],4);helm(38,-36,2);ring(38,-22,11,10,C.rot[3],2);kas(37,-24,3,4,C.rot[3]);bsch(92,15,[t('pfeil')],.03,4,HO,8,-14)},[44,7]],
 grab:[120,86,()=>{for(var y=-68;y<8;y++)for(var x=-38;x<39;x++){var X=x+y*.05;if(y>-50?abs(X)<35:X*X/1225+pow((y+50)/17,2)<1)Q(x,y,y>-4?C.moos:C.stein,.6-x*.005+(y<-60?.14:0)+(rau(x/8,y/7,4)-.5)*.3)}flecht(-20,-50,20,20,3,.7);[t('grab1'),t('grab2'),t('grab3'),t('grab4')].forEach((s,i)=>{text(s,2-i*.6,-55+i*13,1,i%2?FARBE:C.stein[0],.05,C.stein[7])});lin(44,6,50,-24,HO[6],3);kas(38,0,9,3,C.eisen[5]);klu(46,6,9,4,C.torf,{v:.5});lin(39,6,33,2,C.eisen[6],2)},[42,7]],
 tafelk:[120,96,()=>{pf(-34,2,60);pf(28,2,60);tafel(-3,-76,84,56,4,.02,5);[t('grad1'),t('grad2'),t('grad3'),t('grad4')].forEach((s,i)=>{text(s,-12,-73+i*14,1,i===3?FARBE:TINTE,.02)});for(var i=0;i<4;i++)kas(26,-70+i*14,7,2,C.torf[2]);kas(33,-28,9,3,C.rot[3]);for(i=0;i<7;i++)zapfen(-42+i*12,-20,5+hs(i,1,9)*9,3)},[42,6]],
 steht:[110,66,()=>{schuh(-24,3,1,C.leder);schuh(-6,5,1,C.leder);[-24,-6].forEach(x=>{klu(x,-18,5,4,C.eis,{v:.8,rau:.1});zapfen(x+3,-14,9,3)});for(var i=0;i<30;i++){var q=i/30;kas(-12+i*1.1,-30-sin(q*2.7)*9+q*q*34,3,3,C.gelb[i%4?5:6])}klu(24,4,9,4,C.gelb,{v:.76,rau:.2});for(i=0;i<4;i++)zapfen(-6+i*7,-34+(i>2?6:0),6,2)},[34,6]],
 loch:[110,70,()=>{klu(-14,-2,24,11,C.eis,{v:.86,rau:.1});klu(-14,-1,19,8,C.wasser,{v:.2,rau:.12});klu(-14,-6,13,4,C.fell,{v:.6,rau:.05});klu(-14,-11,7,6,C.fell,{v:.66,rau:.05,unten:-6});for(var i=0;i<7;i++){lin(-14+cos(i)*22,-2+sin(i)*10,-14+cos(i+.2)*36,-2+sin(i+.2)*17,C.eis[7])}schild(30,-2,78,['loch1','loch2'],-.05,3,16)},[0,0],1],
 // wechselnd
 wuerfel:[100,60,()=>{[[-26,-10],[0,-7]].forEach((p,i)=>{for(var y=-12;y<13;y++)for(var x=-11;x<12;x++){if(abs(x)>10||abs(y)+abs(x)*.55>12)continue;var o=y+abs(x)*.55<0;Q(p[0]+x,p[1]+y,C.kno,o?.95:x<0?.72:.5)}[[0,-6],[-6,1],[-4,7],[5,4]].forEach(q=>{kas(p[0]+q[0]-1,p[1]+q[1]-1,3,2,UM)});klu(p[0],p[1]+12,8,3,C.eis,{v:.8});zapfen(p[0]+9,p[1]+2,8,2)});schild(28,0,64,['wurf1','wurf2'],.05,3,14)},[38,6]],
 zunge:[90,86,()=>{brett(-14,6,-12,-66,5,C.eisen,{rund:1,v:.6});klu(-12,-68,5,5,C.eisen,{v:.7,rau:.03});klu(-6,-36,6,3.4,C.wein,{v:.86,rau:.1});klu(0,-34,4,3,C.wein,{v:.7,rau:.1});for(var i=0;i<9;i++)zapfen(-16+i,-30-i*3,4,2);schild(20,2,66,['lecken1','lecken2'],-.04,3,14)},[28,6]],
 general:[100,96,()=>{klu(-8,-12,25,20,C.schnee,{v:.76,rau:.06,korn:.08,unten:6});klu(-8,-40,17,16,C.schnee,{v:.8,rau:.05,korn:.08});klu(-8,-61,12,11,C.schnee,{v:.84,rau:.04,korn:.06});kas(-13,-64,3,3,UM);kas(-5,-64,3,3,UM);brett(-8,-60,4,-58,4,C.laub,{v:.7});for(var i=0;i<5;i++)P(-12+i*2,-54+(i%4?1:0),UM);helm(-8,-68,1);kas(-12,-68,4,3,UM);lin(8,-44,30,-58,HO[4],2);lin(-24,-42,-38,-28,HO[4],2);lin(30,-76,30,4,HO[6],2);kas(28,-84,5,10,C.eisen[6]);klu(-24,-26,10,14,C.rot,{v:.5,rau:.03});klu(-24,-26,3,3,C.bronze,{v:.7});bsch(66,29,[t('gen1'),t('gen2')],.03,4,HO,2,-22)},[34,7]],
 feuer:[110,70,()=>{for(var i=0;i<9;i++)klu(-24+cos(i*.7)*19,sin(i*.7)*8,5,4,C.stein,{k:i,v:.5});brett(-38,2,-12,-6,5,HO,{rund:1,v:.36});brett(-36,-7,-10,3,5,HO,{rund:1,v:.42});for(i=0;i<7;i++){var h=15+hs(i,4,4)*22-abs(i-3)*3,x=-36+i*4;for(var s=0;s<h;s++){var w=(1-s/h)*5+1;for(var j=0;j<w;j++)P(x+j-w/2+sin(s/6+i)*2,-3-s,C.eis[j<w*.4?7:4+(i&1)])}}schild(28,2,70,['feuer1','feuer2'],.04,5,14)},[44,8]],
 schlitten:[160,70,()=>{brett(-52,-2,26,-2,4,HO,{rund:1,v:.6});brett(-46,4,32,4,4,HO,{rund:1,v:.5});lin(26,-2,38,-16,HO[6],3);lin(32,4,44,-10,HO[5],3);for(var i=0;i<5;i++)brett(-46+i*15,-10,-42+i*15,2,6,HO,{v:.6,k:i});klu(-28,-20,18,11,C.fell,{v:.5});klu(0,-18,12,9,C.stroh,{v:.5,rau:.05});lin(-46,-20,-10,-24,C.seil[4]);for(i=0;i<4;i++)for(var s=0;s<16+i*3;s++)P(42+s,-10+i*5+sin(s/3+i)*2,C.seil[4]);bsch(72,29,[t('post1'),t('post2')],-.03,3,HO,-8,-54);pf(-8,-20,8)},[54,8]],
 remis:[130,66,()=>{schaedel(-34,2,1);schaedel(34,2,2);stange(-32,-12,1,44,1);stange(-38,-12,-1,24,2);stange(32,-12,-1,44,3);stange(38,-12,1,24,4);bsch(44,15,[t('remis')],0,3,HO,0,-9)},[44,6]],
 mantel:[90,96,()=>{brett(-10,5,-8,-56,5,HO,{rund:1,v:.5});stange(-7,-54,1,38,2);stange(-10,-54,-1,38,4);for(var y=-64;y<-14;y++)for(var x=-12;x<13;x++)if(abs(x)<4+(y+64)*.17&&y<-18+hs(x>>1,1,5)*5)Q(16+x,y,C.rot,.5-x*.02+sin(x*1.1+y*.03)*.2);klu(16,-62,8,4,C.fell,{v:.75,rau:.2,korn:.4});for(var i=0;i<4;i++)zapfen(10+i*4,-22,8,3);bsch(66,29,[t('mantel1'),t('mantel2')],.04,3,HO,-8,-26)},[20,6]],
 sommer:[110,76,()=>{pf(-28,2,34);pf(26,2,34);tafel(-1,-54,86,42,3,-.03,5);[t('som1'),t('som2'),t('som3')].forEach((s,i)=>{text(s,-1,-50+i*14,1,i===2?FARBE:TINTE,-.03)});heide(-34,6,7,1);heide(30,6,7,2)},[36,6]],
 eis:[110,60,()=>{brett(-44,-8,-4,-8,24,HO,{v:.4});for(var i=0;i<9;i++)klu(-38+(i%5)*7.4,-20-(i>4?7:0),6,5,C.eis,{v:.7,k:i,rau:.2});for(i=0;i<3;i++)brett(-46,-15+i*8,-2,-15+i*8,6,HO,{v:.62,k:i,zack:2});schild(26,2,58,['frei1','frei2'],-.04,3,14)},[44,7]],
 wein:[120,64,()=>{for(var i=0;i<7;i++)brett(-52+i*11,6+hs(i,2,1)*4,-46+i*10,-4+hs(i,1,1)*8,5,HO,{v:.5,k:i});ring(-22,3,26,8,C.eisen[4],2);klu(-24,-17,17,21,C.wein,{v:.5,rau:.04,oben:-34,korn:.3});klu(-24,-33,13,4,C.wein,{v:.86,rau:.04});for(i=0;i<20;i++)P(-34+i*.3,-28+i,C.wein[5]);schild(28,2,70,['wein1','wein2'],.03,4,16)},[48,8]],
 fund:[130,64,()=>{weh(-24,-2,34,15,3);[[-34,-14],[-20,-16]].forEach((p,i)=>{for(var y=-9;y<10;y++)for(var x=-5;x<6;x++)if(x*x/25+y*y/90<1)Q(p[0]+x,p[1]+y-6,C.leder,.6-x*.03+(y%4?0:-.2));kas(p[0]-3,p[1]+4,6,7,C.fell[4])});schild(32,2,64,['tau1','tau2'],-.04,3,16)},[0,0]],
 suchzwei:[110,68,()=>{[[-26,-3,15,8],[-25,-15,11,7],[-27,-26,8,6]].forEach((p,i)=>{klu(p[0],p[1],p[2],p[3],C.stein,{k:i,v:.52})});mutze(-27,-30,C.wasser);schild(20,2,72,['zwei1','zwei2'],.04,3,14)},[40,6]],
 handschuh:[70,60,()=>{brett(-2,5,-1,-26,4,HO,{rund:1,v:.5});klu(0,-34,8,9,C.rot,{v:.55,rau:.04});klu(-8,-32,4,5,C.rot,{v:.66,rau:.04});for(var i=0;i<4;i++)brett(-5+i*4,-40,-6+i*4.6,-50+abs(i-1.5)*2,3,KN,{v:.7,k:i});kas(-7,-27,14,4,C.weiss[4])},[12,5]],
 uhr:[100,72,()=>{klu(-20,-36,11,9,C.bronze,{v:.6,rau:.03});klu(-20,-42,10,3,C.eis,{v:.8,rau:.03});kas(-32,-26,24,3,HO[5]);lin(-30,-24,-32,5,HO[5],2);lin(-10,-24,-8,5,HO[4],2);for(var i=0;i<18;i++)kas(-21,-27+i,3-(i>9?1:0),1,C.eis[i%5?6:7]);klu(-20,2,11,5,C.bronze,{v:.5,rau:.03});klu(-20,-1,9,2,C.torf,{v:.1,rau:0});schild(24,2,58,['uhr1','uhr2'],.04,5,16)},[36,6]],
 angel:[110,72,()=>{ring(18,-2,10,5,C.eis[7],3);klu(18,-2,9,4,C.wasser,{v:.15,rau:.05});kas(-34,-16,16,3,HO[6]);lin(-32,-14,-34,0,HO[4],2);lin(-20,-14,-18,0,HO[4],2);lin(-20,-22,16,-46,HO[6],2);for(var i=0;i<44;i++)P(17,-46+i,C.weiss[4]);klu(-26,-19,7,3,C.schnee,{v:.8});helm(-26,-22,2);bsch(66,15,[t('angel')],.03,4,HO,-14,-68);lin(-14,-54,-14,-20,HO[4],2)},[0,0],1],
 geweih:[100,64,k=>{stange(-6,2,1,46,k);stange(-12,2,-1,42,k+3);klu(-9,2,8,5,C.kno,{v:.6});heide(16,5,9,k)},[26,6]],
 zahn:[90,44,k=>{for(var i=0;i<90;i++){var q=i/90,x=-30+q*56+sin(q*3)*5,y=1-sin(q*2.6)*26,w=10-q*8;for(var j=0;j<w;j++)Q(x,y-w/2+j,C.weiss,.86-j/w*.6+(rau(i/6,j,k)-.5)*.2)}klu(-30,2,10,5,C.torf,{v:.45,k:k});heide(28,5,8,k)},[30,5]],
 maennchen:[60,54,k=>{for(var i=0;i<4;i++)klu((hs(i,k,1)-.5)*5,-3-i*9,13-i*2.6,6-i*.5,C.stein,{k:k*5+i,v:.52});flecht(0,-14,16,20,k,.72)},[16,5]],
 woll:[80,60,k=>{wolle(-4,3,9,k)},[20,5]],
 polster:[60,30,k=>{klu(0,-4,19,10,C.moos,{v:.56,k:k,korn:.4,unten:4});for(var i=0;i<46;i++){var a=hs(i,k,1)*6.3,d=sqrt(hs(i,k,2));kas(cos(a)*d*15,-6+sin(a)*d*6,2,2,hex(i%3?'d884a4':'f2c0d2'))}},[20,5]],
 beere:[70,36,k=>{heide(-10,3,16,k);heide(10,4,16,k+4);for(var i=0;i<12;i++){var x=-20+hs(i,k,1)*42,y=-7+hs(i,k,2)*9;kas(x,y,3,3,C.rot[2]);P(x,y,C.rot[5])}},[22,5]]};
var STETS=['zehen','suppe','pfeil','grab','tafelk','steht','loch'],WECHSEL=['wuerfel','zunge','general','feuer','schlitten','remis','mantel','sommer','eis','wein','fund','suchzwei','handschuh','uhr','angel'],KLEIN=['woll','geweih','polster','maennchen','beere','zahn'];
// Vor der Kampffläche: Sie stehen an für den Frühling. Man sieht noch die Hüte
function schlange(){[-84,-50,-16,18].forEach((x,i)=>{klu(x,-14-i*2,16,20+i*3,C.schnee,{v:.76,rau:.08,korn:.08,k:i,unten:6});klu(x,-34-i*5,10,9,C.schnee,{v:.82,rau:.06,korn:.06,k:i+4});if(i===1)helm(x,-39-i*5,2);else if(i===3)mutze(x,-42-i*5,C.gelb);else{klu(x,-41-i*5,15,4,i?C.leder:C.stroh,{rau:.04,v:.6});klu(x,-46-i*5,8,6,i?C.leder:C.stroh,{rau:.04,v:.62,unten:-41-i*5})}});brett(56,8,56,-64,6,HO,{rund:1,v:.5});bsch(92,30,[t('reihe1'),t('reihe2')],.03,3,HO,66,-70);bsch(56,15,[t('reihe3')],-.05,6,HO,60,-34)}
function pflock(i){pf(0,0,20+i%2*4);bsch(22+t('jahr'+i).length*7,15,[t('jahr'+i)],(hs(i,1,3)-.5)*.14,i,HO,0,-32-i%2*4)}
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0]+34,e[1]+14,e[0]+34>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,wl:e[4]}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n,R1=L.ri;
 function setze(n,x,y,k,flip,br){A.push({n:n,x:run(x),y:run(y),br:br,male:g=>{stelle(g,K[n]?sprite(n,k|0):vorrat.S[n],flip)}})}
 function eis(x,y){return artBei(x,y)===3||artBei(x,y)===9||artBei(x,y)===10&&L.tief(x,y)>2}
 function gut(x,y,m,w){return L.trocken(x,y,46)&&!L.nah(x,y,34)&&!L.amRand(x,y,22)&&!L.mitte(x,y,-30)&&frei(L,x,y,72)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m})&&(w?eis(x-26,y)&&eis(x+26,y)&&eis(x,y+7):L.tief(x,y)<-14&&L.tief(x-34,y)<-6&&L.tief(x+34,y)<-6)}
 function platz(n,k,m){var w=K[n][4];if(w)for(var e=0;e<L.tu.length;e++){var T=L.tu[(e+(k|0))%L.tu.length];for(var u=0;u<9;u++){var X=T[0]+(z()-.5)*T[2]*.6,Y=T[1]+(z()-.4)*T[3]*.7;if(gut(X,Y,m||80,1))return setze(n,X,Y,k)}}else for(var t=0;t<160;t++){var x=250+z()*1580,y=430+z()*770;if(gut(x,y,m||96))return setze(n,x,y,k)}}
 // Je Jahr ein Pflock an der Rinne, der letzte steht schon vor dem Zelt
 if(R1){n=mi(6,flo((R1.l-70)/96));for(i=0;i<n;i++){vorrat.S['p'+(n-i)]=bild(80,60,40,48,()=>{pflock(n-i)},{fuss:[14,5,4,1]});setze('p'+(n-i),R1.x-R1.s*(112+i*96),L.rinne(R1.x-R1.s*(112+i*96))-26-(i&1)*3,0,0,44)}vorrat.S.p9=bild(90,60,45,48,()=>{pflock(9)},{fuss:[14,5,4,1]});setze('p9',R1.x+R1.s*150,R1.y+34,0,0,50)}
 for(i=0;i<60;i++){var x=330+z()*1420,y=1236+z()*18;if(L.trocken(x-110,y,30)&&L.trocken(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&L.tief(x,y-30)<-20&&L.tief(x-90,y-20)<-16&&L.tief(x+90,y-20)<-16&&!L.some(o=>{return abs(o.x-x)<190&&o.y>y-110})){vorrat.S.schlange=bild(270,150,130,124,schlange,{fuss:[104,8,-8,4],um:2});setze('schlange',x,y,0,0,150);break}}
 STETS.forEach(n=>{platz(n,0,122)});for(i=0;i<9&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,i,108)}
 for(i=0;i<12;i++)platz(KLEIN[i%6],i%4,66);
 for(i=0;i<120&&A.length<58;i++){var s=i%4,xx=s<2?(s?1880+z()*180:20+z()*180):60+z()*1960,yy=s<2?400+z()*860:s===2?330+z()*110:1200+z()*80;if(!L.trocken(xx,yy,10)||L.nah(xx,yy,40)||L.amRand(xx,yy,20)||L.tief(xx,yy)>-8||!frei(L,xx,yy,60)||A.some(q=>{return abs(q.x-xx)<(q.br||50)&&abs(q.y-yy)<(q.br?90:50)}))continue;setze(KLEIN[i%6],xx,yy,i%4,z()<.5)}
 return A}

// Vordergrund: Findlinge, Heide und Wollgras vor einer Schneewehe
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var o=112-rau(x/90,1,b.seed%91)*36-rau(x/17,2,3)*8;if(see)o+=26;for(y=ma(20,flo(o));y<150;y++){var d=y-o,f=rau(x/46,y/16,5);Q(x,y,d<8+f*22?C.schnee:f>.5?C.heide:C.torf,(d<8+f*22?.84-d*.012:.42-d/200)+(rau(x/(d<30?20:3)+y/9,y/6,8)-.5)*(d<8+f*22?.2:.6))}}},{ohneSchnee:1});g.drawImage(B.c,0,V);
 var FE=[0,1].map(k=>{return bild(200,130,100,100,()=>{klu(0,-26,70-k*16,44-k*8,C.stein,{k:k*3+2,v:.36,rau:.2,korn:.3});flecht(0,-34,76,50,k+3,.72);heide(-60,10,24,k);heide(56,12,24,k+2)},{um:2,schnee:7})}),
  WG=[0,1].map(k=>{return bild(130,110,55,92,()=>{wolle(-4,4,13,k+3,30);heide(-20,6,20,k);heide(16,8,20,k+3)},{um:1})}),HE=bild(150,70,75,50,()=>{for(var i=0;i<6;i++){heide(-50+i*20,8,26,i,i%3===1?C.laub:C.heide)}},{um:1}),
  SCH=bild(280,110,140,96,()=>{brett(-92,-40,-90,8,9,HO,{k:4,v:.42});brett(92,-38,90,8,9,HO,{k:5,v:.42});tafel(0,-84,262,54,2,.02,12);text(t('vorn1'),0,-78,2,TINTE,.02);text(t('vorn2'),0,-51,2,FARBE,.02);for(var i=0;i<12;i++)zapfen(-120+i*21,-31+(i-6)*.4,6+hs(i,3,3)*13,4)},{um:2});
 var sx=0,F=KRAM.filter(q=>{return q.n==='schlange'});for(i=0;i<60&&!sx;i++){x=300+z()*1480;if(!F.some(q=>{return abs(q.x-x)<300})&&!(H.lauf&&H.lauf.rand(x,1260)<130))sx=x}
 for(x=-10;x<2100;x+=56+z()*(see?120:80)){n=z();var e=abs(x-sx)<170||F.some(q=>{return abs(q.x-x)<150});an(e||n<.4?HE:n<.62?FE[n<.5?0:1]:WG[n<.8?0:1],x,V+(e?160:n<.62&&n>=.4?164:148)+z()*12,!e&&n>.62?0:z()<.5)}if(sx)an(SCH,sx,V+106)}

// Bewegtes: Schneegriesel, Zeltklappe, nickendes Wollgras, kalter Hauch aus dem Keller, nachts Nordlicht. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],z=H.zufall(8),i,x,y,n,ZE=finde(L,'zelt'),KE=finde(L,'keller');
 if(ZE)A.push({x:ZE.x-14,y:ZE.y-86,b:62,h:92,n:10,fps:8,pause:.7,male:(g,k)=>{var w=[0,.3,.7,1,.8,.95,.6,.8,.35,.1][k],B=bild(62,92,14,86,()=>{for(var y=-80;y<4;y++){var l=(y+84)/88,a=l*24,c=a-l*8+w*l*26,n=flo(c-l*4)+3;for(var x=0;x<n;x++){var u=x/n;Q(l*2+x+(1-w)*2,y-u*w*10+sin(u*5+y/9+k)*w*2.4,C.fell,.68-u*.34+sin(u*6+k)*.1*w-(u>.9?.3:0)+(rau(x/3,y/9,3)-.5)*.3)}}},{um:1,ohneSchnee:1});g.drawImage(B.c,0,0)}});
 // Griesel: läuft mit dem Wind über den Boden
 for(n=0;n<2;n++)for(i=0;i<60;i++){x=320+z()*1300;y=n?930+z()*240:440+z()*200;if(L.nah(x+90,y,20)||!L.trocken(x,y,30)||!L.trocken(x+180,y,30)||!frei(L,x+60,y,60)||!frei(L,x+130,y,60)||KRAM.some(q=>{return abs(q.x-x-90)<130&&abs(q.y-y+10)<46}))continue;A.push({x:run(x),y:run(y)-16,b:190,h:32,n:12,fps:10,pause:1.5+n*2.2,male:(g,k)=>{var t=k/12;for(var i=0;i<74;i++){var u=hs(i,1,4)*.5+t*1.1-.25,v=hs(i,2,4),a=sin(ma(0,mi(1,u))*3.14);if(a>.08)H.R(g,u*190,4+v*24+sin(u*9+v*6)*3,3+hs(i,3,4)*9,1+(i%5===0?1:0),'rgba(244,249,252,'+(a*(.4+v*.45)).toFixed(2)+')')}}});break}
 for(n=0;n<120;n++){x=260+z()*1560;y=440+z()*730;if(!L.trocken(x,y,50)||L.nah(x,y,60)||L.amRand(x,y,30)||L.mitte(x,y,60)||L.tief(x,y)>-20||!frei(L,x,y,80)||KRAM.some(q=>{return hyp(q.x-x,q.y-y)<86}))continue;A.push({x:run(x)-40,y:run(y)-60,b:84,h:66,n:6,fps:5,pause:1,male:(g,k)=>{var w=sin(k/6*6.283)*.09,B=bild(84,66,34,58,()=>{wolle(-2,3,10,5,20)},{um:1});for(var r=0;r<66;r++)g.drawImage(B.c,0,r,84,1,run((58-r)*w),r,84,1)}});break}
 if(KE)A.push({x:KE.x-26,y:KE.y-26,b:70,h:40,n:10,fps:5,male:(g,k)=>{for(var i=0;i<6;i++){var q=((i+k/10)/6)%1,r=4+q*6;H.ellipse(g,18+q*38,26-q*3+sin(i*2)*3,r*1.4,r*.6,'rgba(214,232,242,'+(.34*(1-q)).toFixed(2)+')')}}});
 if(nacht){var s=b.seed%997,X=run(L.blick+(L.blick<1040?-1:1)*-420);X=ma(20,mi(1720,X));A.push({x:X,y:20,b:320,h:70,n:10,fps:3,hell:true,male:(g,k)=>{for(var x=0;x<320;x+=4)for(var y=0;y<70;y+=5){var f=sin(k/10*6.283)*.7,v=(nordlicht(X+x,20+y,s,f)-nordlicht(X+x,20+y,s,0)*.6)*sin(x/320*3.14);if(v>.06)H.R(g,x,y,4,5,(y<26?'rgba(150,110,220,':y<42?'rgba(90,170,220,':'rgba(120,250,180,')+mi(.6,v).toFixed(2)+')')}}})}
 return A}

// Licht: tiefe Sonne mit langen Schatten, abends rosa Eis, nachts das Grün des Nordlichts und eine Tranlampe
function licht(b){var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],h=finde(L,'zelt');if(b.zeit==='tag')return{richtung:[.95,.3],farbe:[1,.98,.95]};if(h)q.push({x:h.x+6,y:h.y-16,r:n?190:110,farbe:[1,.6,.22],kraft:n?.95:.3});
 return n?{himmel:1,richtung:[.5,.16],farbe:b.schnee?[.42,.52,.7]:[.48,.66,.8],quellen:q}:{richtung:[1.4,.3],farbe:[1,.8,.78],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};male.o=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'tundra',weg:{farbe:'1d1a20 2e2a30 443d42 5b5254 736867 8c807b a69a92 c2b7ac'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
