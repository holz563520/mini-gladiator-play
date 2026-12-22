// WAS DIE DATEI TUT: Kampfkarte „Schnee“ (KF12, KAMPFKARTEN_FAHRPLAN.md): Die Spuren führen alle hin. Stiefel, Kufen, Skier, Holzbein, Tatzen: Alles läuft vom Rand in die zertretene Mitte. Hinaus führt nichts.
// Schnee ist hier nie nur weiß: blaue und lila Schatten, Windgangeln mit hellem Kamm, Wehen, Harschplatten, klares Eis, gefrorene Heide, zertretener Schnee. Groß: verschneite Tannen, Schneegeister, Iglu mit zweitem Ausgang, Eisblock, Schneemann mit echtem Helm. Hinten ein Schiff im Packeis.
// Gemalt Punkt für Punkt in einen Puffer Z wie in sumpf.js und wald2.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht, samt Eisflächen (L.tu) und Spuren (L.sp). Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei, die Spuren enden dann am Weg.
//  · boden: 2er-Punkte je Bodenart (ART), Höhe (hoch) und Schatten (SH) für Wehen und Abdrücke, H.malWeg, dann Büschel, Brocken und Funkeln im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa zwei Drittel. Fünfter Eintrag 1 = liegt auf dem Eis.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
// Schnee in zwei Reihen (blau, lila) je Tageszeit; am Abend Kämme wie Pfirsich, Schatten blau
var SN={tag:[R('54749c 6f8fb4 8caaca a6c0da bdd2e4 d2e0eb e4ecf1 f7f6f0'),R('62689a 7f86b2 9ca3c8 b5bbd8 cacfe2 dbdeea e9eaf0 faf6f2')],abend:[R('3f5290 5a6aa8 7c86bc a2a0c8 c8b6c8 e6c8c0 f8dac0 fff0dc'),R('4b4e90 6a66a8 8f82ba b69cc2 d8b2c0 efc6b8 fcdabc ffeed8')]};SN.nacht=SN.tag;
var C={
 eis:R('0f3550 1c5570 2f7690 4d96ac 74b4c2 9dcfd4 c6e6e6 f0fbf8'),
 matsch:R('50453f 6b5d53 86776a 9f9184 b6aaa0 ccc3bb dfd9d3'),
 erde:R('2b2422 42363a 5b4b48 75635b 8f7d71 a9988a c2b5a7'),
 heide:R('3a2a22 5a4128 7c5b34 9c7745 b8955c d0b17a e4cc9e'),
 beer:R('4a1420 701d2a 982c36 bf4545 dc6b5c'),
 see:R('0a1c2a 10293a 18384c 234a60 326076 4a7c90 6c9cac 9cc2ca'),
 tanne:R('0a1a1c 102829 183836 224a44 2e5f53 3f7564 558c76 72a38b'),
 rinde:R('1a1416 2c2224 413334 584745 715d58 8b766c a69185 c0ae9f'),
 birke:R('3e3a40 625d62 87828a aba6aa c9c5c6 dedbd9 f0eeea'),
 stein:R('22262e 363c46 4d5561 67707c 838c97 a0a8b0 bcc2c6 d6dadb'),
 pflaster:R('363c46 4a525e 606a76 79838e 929ba4 abb2b8 c3c8cb d9dcdc'),
 holz:R('20140f 36231a 503627 6e4d37 8b664a a68160 bf9d7a d5b998 e8d3b6'),
 eisen:R('15191e 272d34 3c444c 565f68 727c84 919aa0 b2babd d6dcdc'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('4a4332 6f664d 958b6c b6ab8a d0c6a5 e4dcc0 f4efdc'),
 leder:R('1e120c 34201a 4e3024 6c4531 8b5d42 a87857 c49774'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 blau:R('16243c 22395c 33547f 4d74a0 7398be a2bdd6'),
 weiss:R('8a8278 aaa296 c6bfb2 dcd6ca eee9de fbf8f0'),
 stroh:R('4e3a18 725826 977839 b9984f d4b76b e9d592'),
 seil:R('3c3220 57492e 75643f 948256 b09e70 c9b98c'),
 karot:R('8a3a10 b4541a d97428 f09a48'),
 gelb:R('a88a24 cbae3a e6d060 f6ea9a')};
var t=k=>H.t(k),HO=C.holz,KN=C.kno,UM=hex('141822'),TINTE=hex('140e12'),FARBE=hex('9c2418');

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
// Runder, unregelmäßiger Körper: Stein, Beere, Schädel, Topf. haube: oben verschneit
function klu(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=flo(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=flo(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.haube&&v+(rau(x/9,y/6,k+42)-.5)*.9<-.72+o.haube?T(C.schnee,l+.2,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/ma(rx,ry))kas(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

// Bilder: malen, Umriss, Schnee, Fußschatten; Nullpunkt ax,ay
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 if(o.schnee!==0)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=1+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58502814}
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


// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={tanne:[74,330,200,480],iglu:[128,112,360,260],wache:[48,132,180,240],block:[70,140,230,260],geist:[44,190,150,330],zacken:[56,96,190,190],fels:[56,60,190,160],jung:[36,136,120,250],kahl:[56,226,220,330]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,schatten:false,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,j,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,TU=L.tu=[];      // s: Seite des Iglus (1 rechts), das große Eis liegt gegenüber
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function vorm(x,y,G){return H.lauf&&H.lauf.plaetze.some(p=>y>p.y-20&&y-G[1]<p.y&&abs(x-p.x)<G[0]+74)}      // stünde vor einem Schild am Weg
 function trocken(x,y,m){return H.nass(x,y)<-m}
 function mitte(x,y,m){return hyp((x-1040)/(400+m),(y-800)/(170+m*.6))<1}
 function tief(x,y){var m=-99;for(var i=0;i<TU.length;i++){var T=TU[i];m=ma(m,(1-hyp((x-T[0])/T[2],(y-T[1])/T[3]))*T[3])}return m}      // > 0: auf dem Eis
 L.blick=760+r()*560;L.seite=s;      // dort bleibt der Horizont frei: Blick auf das Schiff
 function teich(x,y,rx,ry,k){if(tief(x-rx,y)>-24||tief(x+rx,y)>-24||tief(x,y)>-34||mitte(x+(x<1040?rx:-rx),y,-20)||mitte(x,y+(y<800?ry:-ry),-20))return 0;for(var i=0;i<9;i++){var a=i*.7,X=x+cos(a)*rx,Y=y+sin(a)*ry;if(nah(X,Y,16)||!trocken(X,Y,20))return 0}if(nah(x,y,24))return 0;TU.push([run(x),run(y),run(rx),run(ry),k]);return 1}
 function platz(art,n,R0,ys,o,xs){var G=GROSS[art],h=G[1]>150?G[1]:0;for(var i=0;i<n;i++)for(var t=0;t<80;t++){var x=run(xs?1040+(t<56?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
   if(x>600&&x<1480&&y>620&&y<975||nah(x,y,R0+16,h)||vorm(x,y,G)||y-R0<864&&y+R0>738||!trocken(x,y,54)||tief(x,y)>-R0*.7||h&&y-h<290&&abs(x-L.blick)<130||L.some(q=>h&&q.ho>150&&abs(q.x-x)<(q.br+G[0])*.86||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>70?130:100)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<G[0]*.7+q.br*.7))continue;
   L.push(ding(art,x,y,R0,flo(r()*1e6),o));return 1}return 0}
 for(i=0;i<60&&!TU.length;i++){n=i<40?-s:s;teich(1040+n*(360+r()*330),i%3?455+r()*110:1010+r()*100,170-(i>30?40:0),56,0)}
 platz('iglu',1,60,[470,600],{},[360,680]);platz('wache',1,26,[440,640]);platz('block',1,38,[930,1180]);
 for(i=0,n=0;i<120&&n<3;i++){x=260+r()*1560;y=r()<.45?430+r()*230:930+r()*250;q=64+r()*66;if(L.some(o=>abs(o.x-x)<o.r+q+20&&abs(o.y-y)<o.r+q*.45||y<o.y&&y>o.y-o.ho&&abs(o.x-x)<o.br*.6+q*.5))continue;n+=teich(x,y,q,q*.38,1)}
 platz('tanne',2+(w>0)+(w>1),22,[430,690]);platz('geist',1+(w<2),20,[430,680]);platz('zacken',1+(f<2),32,[900,1190]);platz('fels',1+(f>0)+(f>2),32,[430,1190]);
 platz('jung',2+(w>1),16,[930,1190]);platz('kahl',1,13,[430,680]);platz('zacken',1,32,[430,680]);
 // Rand ringsum, von hinten nach vorn
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 var A=['tanne','geist','tanne','jung','tanne','kahl','zacken','tanne'];
 function rand(x,y,q,m){if(!trocken(x,y,26)||nah(x,y,m,GROSS[q][1]>150?GROSS[q][1]:0)||vorm(x,y,GROSS[q])||L.some(o=>o.r&&(hyp(o.x-x,o.y-y)<o.r+50||y>o.y&&y-GROSS[q][1]<o.y-20&&abs(o.x-x)<o.br*.7+GROSS[q][0]*.7)))return;zier(q,x,y)}
 if(b.wasser!==1)for(n=0;n<2;n++)for(x=10+n*40+r()*50;x<2080;x+=96-w*10+r()*80){y=run(n?312+r()*56:236+r()*34);q=A[flo(r()*8)];if(!n)q=q==='kahl'||q==='geist'?'zacken':'jung';i=abs(x-L.blick);if(i<250)q=i<180?'':'jung';if(r()<(n?.4:.12)-w*.08||!q)continue;rand(run(x),y,q,20)}
 for(n=-1;n<2;n+=2)for(y=430+r()*60;y<1270;y+=106-w*10+r()*76){q=A[flo(r()*8)];x=run(16+r()*(q==='tanne'?90:140));rand(n<0?x:2080-x,run(y),q,44)}
 // Spuren: vom Rand in die Mitte, nie umgekehrt. Art: 0 Stiefel, 1 Schlitten, 2 Skier, 3 Holzbein, 4 Tatzen, 5 barfuß und immer leichter bekleidet, 6 kriechend
 L.sp=[];var AR=[5,1,0,2,4,3,6,0,0],a0=r()*6.28;
 for(i=0;i<AR.length;i++)for(j=0;j<14;j++){var a=a0+i*.698+(r()-.5)*(.3+j*.1),X=mi(2060,ma(20,1040+cos(a)*1130)),Y=mi(1286,ma(334,800+sin(a)*620)),E=[1040+cos(a)*310,800+sin(a)*112],bo=(r()-.5)*150,l=hyp(E[0]-X,E[1]-Y),W=[],ok=1;if(l<170)continue;
   for(n=0;n<=l;n+=6){q=n/l;x=X+(E[0]-X)*q-(E[1]-Y)/l*sin(q*3.14)*bo;y=Y+(E[1]-Y)*q+(E[0]-X)/l*sin(q*3.14)*bo;if(H.lauf&&H.lauf.rand(x,y)<14)break;if(n%24===0&&(H.nass(x,y)>-16||tief(x,y)>-12||L.some(o=>o.r?hyp(o.x-x,(o.y-y)*1.2)<o.r+34:hyp(o.x-x,o.y-y)<22))){ok=0;break}W.push([x,y])}
   if(ok&&W.length>24){L.sp.push({a:AR[i],P:W});break}}
 L.spur=(x,y,m)=>L.sp.some(S=>S.P.some((p,i)=>i%5===0&&abs(p[0]-x)<m&&abs(p[1]-y)<m*.62));
 L.nah=nah;L.trocken=trocken;L.tief=tief;L.mitte=mitte;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||o.art==='iglu'&&abs(o.x-x)<o.br+40&&abs(o.y+6-y)<54||abs(o.x-x)<o.br*.9&&y<o.y&&y>o.y-o.ho)}
function finde(L,art){return L.filter(o=>o.art===art&&o.r)[0]}

// Große Dinge
function pfahl(x,y,h,k){brett(x,y+4,x+(hs(k,1,2)-.5)*5,y-h,5,HO,{rund:1,k:k,v:.5})}
function zapfen(x,y,l,w){for(var j=0;j<l;j++){var u=w*(1-j/l);for(var i=0;i<u;i++)P(x+i-u/2,y+j,C.eis[i<1?7:i>u-1.2?3:5])}}
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function schaedel(x,y,k){klu(x,y-8,8,8,KN,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,KN[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function stiefel(x,y,s,r){r=r||C.leder;kas(x-4,y-22,9,18,r[3]);kas(x-4,y-22,3,18,r[5]);kas(x+3,y-22,2,18,r[1]);kas(x-5,y-24,11,4,r[5]);kas(x-3,y-23,7,2,r[0]);klu(x+s*4,y-3,9,4,r,{rau:.03,v:.55,unten:y});kas(x-5+(s<0?-7:0),y,18,2,r[0])}
function helm(x,y,r){klu(x,y,14,15,r,{rau:.02,v:.62,unten:y+2,korn:.08});kas(x-15,y+1,31,4,r[3]);kas(x-15,y+1,31,1,r[6]);kas(x-2,y-14,3,17,r[5]);kas(x+6,y+4,7,10,r[4]);kas(x-13,y+4,6,10,r[5]);for(var i=0;i<22;i++){var u=(i-11)/11;kas(x-1+i-11,y-19-sqrt(1-u*u)*8,2,9,C.rot[2+(i%3)])}}
// Tanne, Lage um Lage von unten: grüne Nadeln, darauf ein Schneepolster mit blauer Unterseite; o.leer: ein Ast hat seinen Schnee schon abgeworfen
function tanne(k,h,W,leer){var n=ma(5,run(h/30)),l=C.tanne,i,x,y;for(y=-h*.3;y<9;y++)for(x=-9;x<10;x++){var w=5+h/90+(y>-8?(y+8)*.35:0);if(abs(x)<w)Q(x,y,C.rinde,.55-x/w*.3+(rau(x/2,y/12,k)-.5)*.4)}
 for(i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*h*.9/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.8,sx=(hs(k,i,5)-.5)*8*(1-q)*mi(1,h/200),sk=mi(1,hh/46);
  for(x=-Math.ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%15+15)%15-7)/7,un=yt+hh*(.6+.42*pow(a,1.5))+(z*9-a*3+hs(x>>1,i,k)*3)*sk,ob=yt+hh*pow(a,1.25)*.86,po=rau(x/13+30,i,k+3),de=i===leer&&u>-.2?-9:un-(5+z*4+(1-po)*15*(1-a*.5))*sk;
   for(y=flo(ob);y<un;y++){if(y<de&&po>.2){var e=de-y;Q(x+sx,y,C.schnee,.86-u*.24-(e<5?.34-e*.05:0)-(y-yt<hh*.36&&i?.22:0)+(rau((x+sx)/7,y/5,k+i)-.5)*.24)}else{var v=.5-u*.26+(un-y)/hh*.1-(y-yt<hh*.34&&i?.18:0)+(rau((x+sx)/2.4+abs(x)*.2,(y-abs(x)*.55)/6,k+i)-.5)*.42+(un-y<3?.14:0);Q(x+sx,y,l,v)}}
   if(h>90&&a>.3&&a<.95&&hs(x,i,k+8)<.05)zapfen(x+sx,un-1,5+hs(x,i,9)*9,2)}}}
// Schneegeist: ein Bäumchen, ganz vom Schnee verschluckt. Zwei Löcher schauen zur Mitte
function geist(k,wo){var h=148+hs(k,1,1)*34,s=wo||(hs(k,2,1)<.5?-1:1),bi=s*(14+hs(k,3,1)*16),i,x,y,q;for(y=-h+22;y<6;y++){q=(y+h)/h;x=bi*pow(1-q,2)*1.5;for(i=-9-q*24;i<9+q*24;i++)if(hs((i+99)>>1,y>>2,k)<.9)Q(x+i,y,C.tanne,.44-i*.008+(rau(i/3,y/7,k)-.5)*.5)}
 lin(-20,-62,-52,-82,C.rinde[3],4);lin(-52,-82,-64,-94,C.rinde[3],2);lin(-50,-81,-66,-78,C.rinde[4],2);lin(24,-68,54,-58,C.rinde[2],4);lin(54,-58,64,-66,C.rinde[2],2);lin(52,-59,64,-50,C.rinde[2],2);klu(-40,-78,11,5,C.schnee,{v:.75,korn:.1});klu(42,-66,10,5,C.schnee,{v:.7,korn:.1});
 for(i=0;i<9;i++){q=1-i/9;var se=i&1?1:-1;x=bi*pow(1-q,2)*1.5+se*(3+hs(k,i,4)*13)*q;y=-6-pow(1-q,.94)*(h-22);klu(x,y,14+24*pow(q,.7)*(.7+hs(k,i,5)*.5),15+9*q+hs(k,i,7)*5,C.schnee,{k:k+i,v:.62,rau:.34,korn:.14,unten:y+9+hs(k,i,6)*8});if(i<7)for(var e=0,p=hs(i,3,k)*26-13;e<17;e++){var u=p*q+(e-8)*2.2,m=6*sin((e+.5)/17*3.14)*(.6+hs(e,i,k)*.8);lin(x+u,y+15-m*.7,x+u*1.1,y+15+m,C.tanne[1+(hs(e,k,i)*4|0)],2)}}
 x=bi*1.02+wo*4;y=-h+36;klu(x-8,y,5,7,C.tanne,{v:.02,rau:.12,korn:0});klu(x+8,y+1,5,8,C.tanne,{v:.02,rau:.12,korn:0});klu(x+2,y+21,5,4+k%4*2,C.tanne,{v:.02,rau:.2,korn:0});kas(x-8+wo*2,y,2,2,C.eis[6]);kas(x+8+wo*2,y+1,2,2,C.eis[6]);for(i=0;i<3;i++)zapfen(x-1+i*3,y+24,5+i%2*4,2);for(i=0;i<6;i++)buckel(-38+i*15,5+(i&1)*3,14,i)}
function kahl(k){var r=C.birke,h=200,n=(hs(k,1,3)-.5)*30,i,s;for(i=0;i<9;i++){s=i%2?1:-1;var q=.38+i*.065,l=52-i*3.5+hs(k,i,4)*14,x=n*q,y=-h*q,X=x+s*l,Y=y-l*.62;ast(x,y,X,Y,6-i*.3,r,k+i);ast(x+s*l*.55,y-l*.34,x+s*l*.75,y-l*.98,3.4,r,k+i+9);lin(X,Y,X+s*9,Y+7,r[3],2);for(var j=0;j<3;j++)zapfen(x+s*l*(.3+j*.28),y-l*.62*(.3+j*.28)+3,8+hs(k,i*3+j,5)*15,3)}
 for(var y=-h;y<9;y++){var q=-y/h,w=9*(1-.7*q)+(y>-14?(y+14)*.25:0);for(var x=flo(n*q-w);x<=n*q+w;x++){var u=(x-n*q)/w;Q(x,y,r,rau(x/6,y/3,k)>.74?.12:.76-u*.36+(rau(x/3,y/11,k)-.5)*.14)}}}
// Eis: Körper aus Facetten, durchscheinend; f(u,v) → Helligkeit
function kristall(cx,cy,w,h,k,n){for(var j=0;j<h;j++){var q=j/h,W=w*(n?(.3+.7*pow(q,.6)):1);for(var i=-W;i<=W;i++){var u=i/W,fa=u<-.35+n*q*.2?.82:u<.4-q*.1?.6:.34;if(n&&j<(u+1)*w*.5*(hs(k,1,1)<.5?1:0)+(1-u)*w*.4*(hs(k,1,1)<.5?0:1))continue;Q(cx+i+(1-q)*(hs(k,2,1)-.5)*w*.8,cy-h+j,C.eis,fa-q*.22+(rau((i+j)/14,(j-i)/34,k)-.5)*.34+(abs(rau(i/12+j/20,j/26,k+3)-.5)<.025?.4:0))}}}
function zacken(k){[[-30,-2,15,48],[26,0,17,58],[-8,2,20,88],[8,8,13,38],[-38,8,11,24],[42,8,10,22]].forEach((p,i)=>kristall(p[0]+hs(k,i,3)*6-3,p[1],p[2],p[3]*(.8+hs(k,i,2)*.35),k+i,1));for(var i=0;i<9;i++)klu(-46+i*12,6+hs(i,k,1)*4,12,7,C.schnee,{v:.66,k:i,korn:.1})}
function fels(k){klu(10,-16,44,30,C.stein,{k:k,haube:.72,unten:12});klu(-24,0,25,17,C.stein,{k:k+1,haube:.55,v:.56});klu(34,6,15,10,C.stein,{k:k+2,haube:.4});for(var i=0;i<4;i++)zapfen(-6+i*11,-8+hs(i,k,3)*5,9+hs(i,k,4)*11,4);for(i=0;i<7;i++)klu(-42+i*14,11,12,5,C.schnee,{v:.66,k:i,korn:.1})}
var DEFS={tanne:k=>tanne(k,300+hs(k,1,1)*36,74,3+k%4),jung:k=>tanne(k,112+hs(k,1,1)*26,34,k%2),geist:k=>geist(k,0),kahl:kahl,zacken:zacken,fels:fels};
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+70,(G[2]-6)>>1,G[1]+42,()=>DEFS[art](v*7+3),{um:2,schnee:/kahl|fels/.test(art)?5:0}))}
function dinge(b,H){return lage(b,H)}
function iglu(){var Rx=78,Ry=88,i,x,y,q;for(y=-Ry;y<8;y++)for(x=-Rx;x<=Rx;x++){var yy=mi(0,y)/Ry;if(x*x/Rx/Rx+yy*yy>1)continue;var re=flo((y+Ry+x*x/300)/15),br=22-re*.4,sp=x/sqrt(ma(.05,1-yy*yy))+(re&1)*11+400,fx=((sp%br)+br)%br,fy=((y+Ry+x*x/300)%15),k=hs(flo(sp/br),re,5);Q(x,y,C.schnee,fx<2||fy<2?.18:.68-x/Rx*.3+(k-.5)*.18+(fx<4||fy<4?.12:0)-(y>-14?.1:0)+(rau(x/5,y/4,3)-.5)*.1)}
 // Haupteingang links vorn: Tunnel, warmes Licht, Fell davor
 for(y=-50;y<14;y++)for(x=-84;x<-14;x++){q=hyp((x+50)/34,mi(0,y+12)/38);if(q<1)Q(x,y,q<.62?C.leder:C.schnee,q<.62?.08+(y+30)*.004:.82-(x+50)/34*.24-(q<.7?.3:0)+(hs(flo(Math.atan2(y+12,x+50)*3),1,3)-.5)*.2)}
 for(y=-20;y<11;y++)for(x=-66;x<-34;x++)if(hyp((x+50)/19,mi(0,y+10)/16)<1)P(x,y,misch(C.gelb[0],C.karot[1],(y+20)/34));for(x=-68;x<-31;x++)for(y=8;y<17;y++)if(hs(x>>1,1,2)>(y-10)*.14)Q(x,y,C.leder,.6+(rau(x/3,y/3,2)-.5)*.6);
 // Zweiter Ausgang rechts, von innen: ausgefranstes Loch, Blöcke fliegen hinaus, vier Kratzer
 for(y=-56;y<9;y++)for(x=20;x<72;x++){q=hyp((x-46)/20,(y+20)/30)+(rau(x/8,y/8,9)-.5)*.5;if(q<1)Q(x,y,C.leder,q>.84?.5:.04)}for(i=0;i<4;i++)lin(26+i*8,-74+i*3,34+i*9,-46+i*2,C.eis[2],2);
 [[84,2,0],[104,12,1],[72,16,2],[122,3,3],[92,22,4]].forEach(p=>{brett(p[0]-9,p[1]-6+p[2]%2*4,p[0]+9,p[1]-6-p[2]%3*3,13,C.schnee,{v:.7,k:p[2]});brett(p[0]-9,p[1]+1+p[2]%2*4,p[0]+9,p[1]+1-p[2]%3*3,3,C.schnee,{v:.3})});
 kas(6,-104,7,20,C.stein[3]);kas(6,-104,2,20,C.stein[5]);for(i=0;i<9;i++)klu(-80+i*20,10+hs(i,2,2)*4,14,6,C.schnee,{v:.68,k:i,korn:.1});
 bsch(74,16,[t('tuer1')],.03,4,HO,-52,-66);bsch(86,29,[t('tuer2'),t('tuer3')],-.05,7,HO,92,-42);pfahl(92,12,26,2)}
function wache(wo){var i;klu(0,-18,34,28,C.schnee,{rau:.06,v:.66,korn:.1,unten:9});klu(1,-56,25,22,C.schnee,{rau:.05,v:.7,korn:.1,k:2});klu(1,-86,18,17,C.schnee,{rau:.05,v:.74,korn:.1,k:3});[-48,-60].forEach(y=>kas(wo*4,y,4,4,UM));lin(-20,-60,-46,-74,C.rinde[4],3);lin(-46,-74,-54,-70,C.rinde[4],2);lin(-46,-74,-50,-84,C.rinde[4],2);lin(22,-60,42,-52,C.rinde[3],3);brett(42,10,41,-124,4,HO,{rund:1,v:.66});brett(41,-122,41,-140,9,C.eisen,{v:.7,w2:1});
 helm(1,-94,C.bronze);[-6,8].forEach(x=>{kas(x-1+wo*2,-88,4,5,UM);P(x+wo*2,-87,C.weiss[5])});brett(1+wo*2,-81,1+wo*20,-77,5,C.karot,{rund:1,w2:1,v:.62});for(i=0;i<5;i++)kas(-8+i*4+wo*2,-73+abs(i-2)*-1.4,2,2,UM);
 // Unten schaut heraus, wer der Schneemann vorher war
 kas(-33,-6,14,3,KN[5]);for(i=0;i<4;i++)lin(-33,-5+i,-42,-10+i*4,KN[4+(i&1)],2);kas(14,3,12,5,C.leder[4]);kas(14,3,12,1,C.leder[6]);kas(24,-1,4,8,C.leder[3]);tafel(-4,-38,68,17,1,-.06,8);text(t('wache'),-4,-35,1,TINTE,-.06)}
function block(){var i,x,y;for(y=-128;y<8;y++)for(x=-46;x<47;x++){var o=-116-(x+46)*.1+rau(x/9,1,4)*7,e=x>24;if(y<o)continue;var ka=abs(x-24)<1.6||y-o<3;Q(x,y,C.eis,ka?.95:(e?.36:.6)-(y+60)*.0013+(rau((x+y)/22,(y-x)/60,6)-.5)*.3+(abs(rau(x/16+y/40,y/22,7)-.5)<.016?.4:0))}
 function im(x,y,c,f){x=flo(x);y=flo(y);var p=(y-Z.y)*Z.b+x-Z.x;if(Z.d[p])Z.d[p]=misch(Z.d[p],c,f||.72)}
 for(i=0;i<96;i++)for(x=0;x<3;x++)im(-30+i*.42+x,4-i*1.12,HO[5-x]);for(i=0;i<15;i++)for(x=-i*.36;x<=i*.36;x++)im(11+x-i*.4,-118+i+2,C.eisen[x<0?7:5],.8);
 for(y=-26;y<27;y++)for(x=-21;x<22;x++){var q=hyp(x/21,y/26);if(q<1)im(-8+x,-48+y,q>.86?C.bronze[5]:q<.24?C.bronze[6-(x>0)]:abs(abs(x)-abs(y)*.8)<3?C.weiss[3]:C.rot[3-(x+y>10)],.76)}
 for(i=0;i<16;i++)im(-34+hs(i,1,2)*54,-100+hs(i,2,2)*96,C.eis[7],1);for(i=0;i<9;i++)klu(-48+i*12,9+hs(i,1,1)*4,12,6,C.schnee,{v:.66,k:i,korn:.1});for(i=0;i<5;i++)zapfen(-40+i*13,-110+i,8+hs(i,3,3)*14,4);
 lin(56,8,52,-46,HO[5],4);kas(47,-52,14,9,C.eisen[4]);kas(47,-52,14,2,C.eisen[6]);bsch(116,30,[t('krieg1'),t('krieg2')],.03,6,HO,0,-28)}
function male(g,d){stelle(g,dingbild(d),d.flip)}
function dingbild(d){if(d.zier!=null)return vorrat(d.art,d.zier);var S=vorrat.S,sn=d.x+'|'+d.y;if(S[sn])return S[sn];var k=d.v,G=GROSS[d.art],w=G[2]-6,wo=d.x<980?1:d.x>1100?-1:0;
 var f={iglu:iglu,wache:()=>wache(wo||1),block:block,geist:()=>geist(k%40,wo),kahl:()=>{kahl(k%50);if(!male.k){male.k=1;lin(17,-104,17,-70,C.seil[4]);klu(17,-60,11,12,C.leder,{rau:.05,v:.5});kas(9,-71,17,3,C.leder[5]);bsch(62,17,[t('beutel')],.05,3,HO,20,-46)}}}[d.art]||(()=>DEFS[d.art](k%60+5));
 return S[sn]=bild(w,G[1]+80,w>>1,G[1]+36,f,{um:2,schnee:/kahl|block/.test(d.art)?5:d.art==='wache'?3:0})}

// Boden
var GB=1040,GH=624,OY=192,hoch,SH;
// Grobes aus einer Tabelle, Stützpunkt je 8 Feldpunkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>dr(x,y,sx,sy,k))}
// Abdruck: Vertiefung mit Wulst, blauer Schatten darin
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var o=j*GB+i,u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1){hoch[o]-=tief*(1-q*q*.6);SH[o]=ma(SH[o],tief*.042)}else if(q<1.9)hoch[o]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
// Schneewehe: links oben sanft und hell, scharfer Kamm, dahinter blauer Schatten
function wehe(x,y,w,A){for(var j=run((y-A*2.4-OY)/2);j<(y+A*1.5+w*.2-OY)/2;j++)for(var i=run((x-w)/2);i<(x+w)/2;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=(i*2-x)/w,e=1-u*u,q=j*2+OY-y-u*u*w*.2-(rau(i/9,3,x|0)-.5)*7,o=j*GB+i;if(q<0&&q>-A*2.2*e)SH[o]-=.17*e*(1+q/(A*2.2*e));else if(q>=0&&q<A*e)SH[o]+=(.3*(1-q/(A*e))+.08)*e}}
function misch(c,z,f){var g=1-f;return pack((c&255)*g+(z&255)*f,(c>>8&255)*g+(z>>8&255)*f,(c>>16&255)*g+(z>>16&255)*f)}
// Offenes Wasser mit Schollen
function wasserfarbe(x,y,n){var s=rau(x/58,y/24,71)+(rau(x/15,y/8,73)-.5)*.2-mi(.12,n/500);if(s>.56)return s<.585?C.eis[2]:T(C.schnee,.5+(s-.56)*.8+(rau(x/12,y/6,74)-.5)*.2,x,y);var w=rau(x/50,y/5,75);return T(C.see,.26+w*.42+(s>.52?.2:0)+(rau(x/15,y/2.4,72)>.72?.2:0),x,y)}
function eisfarbe(x,y,ta){var w=rau(x/34,y/15,49)*1.1,r=abs(rau(x/80+w+y/70,y/34-w*.5,43)-.5),q=abs(rau(x/33+y/40+w,y/17,44)-.5),v=.36+(rau(x/90,y/30,45)-.5)*.5+(rau((x+y)/26,y/5,46)-.5)*.16+(ta<9?.2-ta*.02:0)-(ta<3?.4:0);if(r<.012)return C.eis[7];if(r<.03)v-=.14;if(q<.009)v+=.3;if(hs(x>>1,y>>1,47)>.992)v+=.34;if(abend&&rau(x/70,y/4,48)>.66)return misch(T(C.eis,v+.1,x,y),hex('f2a878'),.45);return T(C.eis,v,x,y)}
// Harschplatten: Abstand zur Fuge; PK Zufall der Platte, PV oben (0) bis unten (1)
var PK=0,PV=0;function platte(x,y){x/=52;y/=27;var a=flo(x),c=flo(y),m=9,n=9;for(var j=c-1;j<c+2;j++)for(var i=a-1;i<a+2;i++){var u=x-i-hs(i,j,61)*.9,v=y-j-hs(i,j,62)*.9,d=u*u+v*v;if(d<m){n=m;m=d;PK=hs(i,j,63);PV=v+.5}else if(d<n)n=d}return sqrt(n)-sqrt(m)}
var ART;      // Bodenart je 2er-Punkt: 1 Pulver, 2 Windgangeln, 3 Harsch, 4 Heide, 5 Weg, 6 zertreten, 7 Pflaster, 8 Eis, 9 Wasser, 10 nackte Erde
function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
function spuren(L){L.sp.forEach((S,k)=>{var p=S.P,a=S.a,m=p.length,i,s=1;function w(i){var q=p[mi(m-1,i+2)],r=p[ma(0,i-2)];return Math.atan2(q[1]-r[1],q[0]-r[0])}
  function tritt(i,d,f){var e=w(i);f(p[i][0]-sin(e)*d,p[i][1]+cos(e)*d*.8,e)}
  for(i=0;i<m;i++){if(a===0||a===5){if(i%4===0){s=-s;tritt(i,s*8,(x,y,e)=>{var gr=a?.8:1;druck(x,y,8.5*gr,5*gr,e,7,2);druck(x-cos(e)*10,y-sin(e)*8,4.6,4.2,e,7,1.4);if(a)for(var q=-1;q<2;q++)druck(x+cos(e+q*.5)*9,y+sin(e+q*.5)*7,1.9,1.7,e,7,0)})}}
   else if(a===1){tritt(i,-17,(x,y,e)=>druck(x,y,6,3,e,6,2));tritt(i,17,(x,y,e)=>druck(x,y,6,3,e,6,2));if(i%4===0)tritt(i,(hs(i,k,3)-.5)*22,(x,y,e)=>druck(x,y,4,3.4,e,4,.7))}
   else if(a===2){tritt(i,-9,(x,y,e)=>druck(x,y,5,3.2,e,4.6,1.4));tritt(i,9,(x,y,e)=>druck(x,y,5,3.2,e,4.6,1.4));if(i%9===0){s=-s;tritt(i,s*26,(x,y,e)=>druck(x,y,3,3,e,8,1.4))}}
   else if(a===3){if(i%8===0)tritt(i,8,(x,y,e)=>{druck(x,y,8.5,5,e,7,2);druck(x-cos(e)*10,y-sin(e)*8,4.6,4.2,e,7,1.4)});if(i%8===4)tritt(i,-8,(x,y,e)=>druck(x,y,3.6,3.6,e,10,2))}
   else if(a===4){if(i%5===0){s=-s;tritt(i,s*11,(x,y,e)=>{druck(x,y,10,8,e,7,2);for(var q=-1.5;q<2;q++)druck(x+cos(e+q*.42)*15,y+sin(e+q*.42)*12,3,2.6,e,8,0)})}}
   else{tritt(i,0,(x,y,e)=>druck(x,y,7,11,e,4,1.2));if(i%6===0){s=-s;tritt(i,s*21,(x,y,e)=>{druck(x,y,5,4,e,7,1);for(var q=-1;q<2;q++)druck(x+cos(e+q*.4)*8,y+sin(e+q*.4)*7,2,1.6,e,7,0)})}}}})}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,e;hoch=new Float32Array(GB*GH);SH=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(300,130,4),n5=R2(210,90,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(230,120,8),nw=netz(H.nass),we=netz((x,y)=>b.strasse?abs(y-H.wegY(x)):999),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),ti=netz(L.tief),wl=netz((x,y)=>(x*.34+y+rau(x/120,y/70,51)*70+rau(x/40,y/30,52)*14)/19),nass=b.wasser||H.lauf&&H.lauf.fluss,frei0=(x,y,m)=>L.tief(x,y)<-m*.5&&H.nass(x,y)<-m&&!(H.lauf&&H.lauf.rand(x,y)<m*.6);
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*10+n3(i,j)*5+n7(i,j)*1.6+hs(i,j,4)*.7;
 for(n=0;n<60;n++){x=z()*2080;y=230+z()*1190;q=70+z()*130;if(!L.mitte(x,y,150)&&frei0(x,y,40)&&frei0(x-q*.7,y,20)&&frei0(x+q*.7,y,20))wehe(x,y,q,12+q*.13*(.7+z()*.6))}
 // Um jedes große Ding hat der Wind eine Mulde gegraben
 L.forEach(d=>{q=d.r||(/jung|kahl/.test(d.art)?12:20);wehe(d.x+q*.5,d.y+q*.7,q*2.2,q*.55)});
 spuren(L);
 // Die Mitte: hier kamen alle an
 for(n=0;n<44;n++){a=z()*6.283;q=.35+sqrt(z())*.65;x=1040+cos(a)*q*335;y=800+sin(a)*q*130;e=a+3.14+(z()-.5)*2.6;for(i=0;i<5;i++){q=i&1?7:-7;x+=cos(e)*23;y+=sin(e)*17;if(hyp((x-1040)/335,(y-800)/130)>1)continue;var X=x-sin(e)*q,Y=y+cos(e)*q*.8;druck(X,Y,8,4.6,e,2.7,.7);druck(X-cos(e)*10,Y-sin(e)*8,4.2,3.9,e,2.7,.5)}}
 var br=b.strasse===2?37:24,DU=abend?hex('f0b890'):nacht?hex('9fb4cc'):hex('dfe8ec'),SA=C.schnee,SB=C.lila,see=b.wasser===1,KA=[];for(i=0;i<GB;i++)KA[i]=4+rau(i/44,1,b.seed%83)*22+rau(i/8,2,3)*6;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   sh=SH[o],v=.6+d*.05+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.1-sh-ma(0,mi(.1,(k-.9)*.16)),w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),ta=ti(i,j)+(n3(i,j)-.5)*12+fr*9;
  if(nn>fr*18){art=9;c=nn<fr*18+14?T(C.eis,.78-(nn-fr*18)*.035+(n7(i,j)-.5)*.3,x,y):wasserfarbe(x,y,nn);if(nn<fr*18+4)c=C.eis[7]}
  else if(w<br){if(b.strasse===2&&n2(i,j)*.6+n5(i,j)*.3+fr*.4<.5){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14;c=fx<2||fy<2?SA[3]:T(C.pflaster,v-.06+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
   else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(b.strasse===2||n2(i,j)+fr>.5?C.tritt:C.matsch,v+.04-(sr<4?.2:0)+(sr>4&&sr<7?.1:0),x,y)}}
  else if(ta>0){art=8;c=eisfarbe(x,y,ta);q=n3(i,j)*.6+n5(i,j)*.5+fr*.4;if(q>.7+ma(0,ta)*.014)c=T(SA,.5+(q-.7)*1.6,x,y)}
  else{var mk=k*.92+(n2(i,j)-.5)*.32+fr*.24,ex=n4(i,j)*.52+n2(i,j)*.3+n6(i,j)*.14+fr*.2-(k<.75?(.75-k)*.5:0)-sh*.12,ha=n8(i,j)*.68+n2(i,j)*.26+fr*.2,wi=n5(i,j)+(n2(i,j)-.5)*.3;
   if(mk<.44){art=6;q=n3(i,j)*.5+n2(i,j)*.5+fr*.3;c=T(C.tritt,v-.03+(n7(i,j)-.5)*.16,x,y);if(q>.52)c=misch(c,T(C.matsch,v-.02+(n7(i,j)-.5)*.2,x,y),mi(.62,(q-.52)*6)*mi(1,(.44-mk)*9))}
   else if(ex>.632){art=ex>.69?10:4;c=ex<.641?T(SA,v-.26,x,y):art===10?T(C.erde,v-.1+(n7(i,j)-.5)*.4,x,y):T(C.heide,v-.16+(dr(x,y,3.4,7,37)-.5)*.5,x,y);q=rau(x/30,y/11,38)+(n6(i,j)-.5)*.5+(.7-ex)*1.4;if(q>.62)c=T(SA,v+(q<.66?-.14:.04),x,y)}
   else if(ha>.565&&k>.5){art=3;q=platte(x+(n3(i,j)-.5)*14,y+(n6(i,j)-.5)*8);var ri=mi(1,(ha-.565)*22);c=T(SA,v+.04+(PK-.5)*.2*ri+(PV-.5)*-.16*ri-(q<.1?.3*ri:q<.2&&PV>.5?.1*ri:0)+(q<.24&&q>=.1&&PV<.5?.14*ri:0),x,y)}
   else if(wi>.5&&k>.5){art=2;var p=wl(i,j),st=rau(x/64,y/26,53)+(wi-.5)*.7,f=p-flo(p);q=st>.42?mi(1,(st-.42)*4):0;v+=f<.1?.24*q:f<.38?-.3*q*(1-(f-.1)/.4):f>.86?.1*q:0;c=T(n1(i,j)+fr*.5>.5?SA:SB,v,x,y)}
   else{art=1;c=T(n1(i,j)*.6+n5(i,j)*.4+fr*.5>.5?SA:SB,v+(dr(x,y,40,12,41)-.5)*.2,x,y)}}
  if(j<18&&!see&&y<OY+KA[i]){ART[o]=9;continue}
  if(j<18&&!see&&y<OY+KA[i]+5)c=SA[7];else if(j<54&&art!==9)c=misch(c,DU,(1-j/54)*(.35+n4(i,j)*.4)*(nacht?.5:1));
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 // Eiskante: oben blauer Absatz, unten heller Saum
 for(j=5;j<GH-1;j++)for(i=0;i<GB;i++){o=j*GB+i;if(ART[o]!==8)continue;for(n=1;n<5;n++){a=ART[o-n*GB];if(a&&a!==8&&a!==9){q=(j*2)*2080+i*2;for(e=0;e<4;e++)Z.d[q+(e>>1)*2080+(e&1)]=n<2?SA[0]:n<3?SB[1]:hell(Z.d[q+(e>>1)*2080+(e&1)],.72);break}}a=ART[o+GB];if(a&&a!==8&&a!==9){a=(j*2+2)*2080+i*2;Z.d[a]=Z.d[a+1]=SA[7]}}
 imEis(L);
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 for(n=0;n<9000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.93:1.05);
 // Unter den Tannen liegen Nadeln, Zapfen und abgeworfene Klumpen
 L.forEach(d=>{if(!/tanne|jung/.test(d.art))return;n=d.art==='jung'?70:220;for(i=0;i<n;i++){a=z()*6.28;q=z()*z()*(n>99?92:44);x=d.x+cos(a)*q;y=d.y+4+sin(a)*q*.5;if(artBei(x,y)>6&&artBei(x,y)<10)continue;kas(x,y,1+(i&1),1,i%3?C.tanne[2+i%3]:C.rinde[3])}for(i=0;i<5;i++){x=d.x+(z()-.5)*120;y=d.y+10+z()*26;if(artBei(x,y)<4)klu(x,y,4+z()*6,3+z()*3,SA,{v:.7,k:i,korn:.1})}});
 // Halme und Heide, von hinten nach vorn
 var GR=[];for(n=0;n<11000;n++){x=z()*2080;y=214+z()*1220;q=artBei(x,y);if(q===4||q===10&&z()<.3||(q===1||q===3)&&z()<.012)GR.push([x,y,q,z()])}
 GR.sort((p,q)=>p[1]-q[1]).forEach(p=>{x=p[0];y=p[1];var hb=(p[2]===4?6:8)+p[3]*9,gz=p[3]<.14?C.beer:C.heide;for(i=0;i<5;i++){var ne=(i-2)*.24+(rau(x/150,y/60,81)-.4)*.5,l=hb*(.6+hs(i,x|0,83)*.5);for(var s=0;s<l;s++){q=s/l;Q(x+i*1.6+ne*s*(.3+q),y-s,q>.8&&i%2?SA:gz,q>.8&&i%2?.95:.25+q*.5)}}ton(x+4,y+1,.8)});
 // Steine, Eissplitter, Schneebrocken
 for(n=0;n<620;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q>6&&q!==10||q===5)continue;i=1.4+z()*z()*(li(x>>1,(y-OY)>>1)<.55?1.6:5);if(q!==10&&n%7){if(q!==3&&q!==6&&n%3)continue;for(j=0;j<i*1.6;j++)ton(x+i*.4+j,y+i*.6+1,.82);klu(x,y,i,i*.7,n%4?SA:C.eis,{v:.72,rau:.3,korn:.1,k:n});continue}for(j=0;j<i;j++)ton(x+i*.4+j,y+i*.6+1,.7);klu(x,y,i,i*.7,C.stein,{rau:.18,v:.6,korn:.1,k:n,haube:i>3?.6:0})}
 // Glitzern: einzelne Punkte, manche als kleiner Stern
 for(n=0;n<2200;n++){x=flo(z()*2080);y=flo(230+z()*1200);q=artBei(x,y);if(q>3&&q!==8||li(x>>1,(y-OY)>>1)<.4)continue;P(x,y,nacht?C.eis[7]:C.weiss[5]);if(n%9===0){P(x-1,y,SA[7]);P(x+1,y,SA[7]);P(x,y-1,SA[7]);P(x,y+1,SA[7])}}
 // Hasenspur, die mitten im Schnee aufhört: links und rechts zwei Flügel, eine Beere Blut
 for(n=0;n<80;n++){x=330+z()*1400;y=z()<.5?440+z()*200:950+z()*200;q=x<1040?-1:1;if([0,40,80,120,160,200].some(e=>artBei(x+q*e,y)>3||!frei(L,x+q*e,y,40)||L.spur(x+q*e,y,50)))continue;for(i=0;i<8;i++){a=x+q*(210-i*24);e=y+sin(i)*4;[[0,-3],[0,3],[-q*8,-1],[-q*13,2]].forEach(p=>kas(a+p[0],e+p[1],3,2,SA[1]))}for(i=0;i<9;i++)for(e=-1;e<2;e+=2)lin(x+e*(7+i*4),y-7+i*1.4,x+e*(12+i*5),y+3+i*.5,SA[2],2);kas(x-1,y+1,4,3,C.rot[3]);kas(x+5,y+5,2,2,C.rot[2]);L.hase=[x,y];break}
 if(nacht){mond(Z.d,.46);lichtband()}
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=SH=null;schatten(g,L)}
// Schlagschatten legt diese Karte selbst: auf Schnee sind sie blau, nicht grau
function schatten(g,L){var da={},r=licht(b).richtung;self.AT3FANGPLATZ.hindernisse(b).forEach(o=>{da[o.x+'|'+o.y]=1});L.forEach(d=>{if(d.zier==null&&!da[d.x+'|'+d.y])return;var B=dingbild(d),s=H.leinwand(B.c.width,B.c.height),k=s.getContext('2d');k.drawImage(B.c,0,0);k.globalCompositeOperation='source-in';k.fillStyle=nacht?'#0c1636':abend?'#33408a':'#2c4c8c';k.fillRect(0,0,s.width,s.height);
  g.save();g.globalAlpha=.42;g.imageSmoothingEnabled=false;g.transform(d.flip?-1:1,0,-r[0],-r[1],d.x+(d.flip?B.ax:-B.ax)+B.ay*r[0],d.y+B.ay*r[1]);g.drawImage(s,0,0);g.restore()})}
// Nachts liegt das Nordlicht als grüner und violetter Schimmer auf dem Schnee
function lichtband(){var I=finde(LA,'iglu');if(I)for(var v=-90;v<110;v++)for(var u=-170;u<170;u++){var q=1-hyp(u/165,v/(v<0?60:105)),X=I.x-54+u,Y=I.y+14+v,p=(Y-OY)*2080+X;if(q>0&&X>=0&&X<2080&&Z.d[p]){q*=q*1.1;Z.d[p]=misch(Z.d[p],pack(255,176,84),mi(.7,q))}}
 for(var y=0;y<624;y+=2)for(var x=0;x<1040;x+=2){var s=(rau(x/150+y/400,y/90,b.seed%991)-.5)*2*(1-y/900);if(abs(s)<.12)continue;var gr=s>0,f=(abs(s)-.12)*.34;for(var j=0;j<4;j++)for(var i=0;i<4;i++){var o=(y*2+j)*2080+x*2+i,c=Z.d[o],l=(c>>8&255)/170;if(c)Z.d[o]=misch(c,gr?pack(40*l,185*l,165*l):pack(130*l,90*l,200*l),f)}}}
// Tief im klaren Eis: eine Ausrüstung auf dem Weg nach unten, daneben von unten gekratzt eine Frage
function imEis(L){var T0=L.tu[0];if(!T0)return;function ins(x,y,w,h,f,st){var alt=Z,B=puffer(-w/2|0,-h/2|0,w,h),i,j,c;Z=B;f();Z=alt;for(j=0;j<h;j++)for(i=0;i<w;i++){c=B.d[j*w+i];if(!c)continue;var X=run(x+i-w/2),Y=run(y+j-h/2);if(artBei(X,Y)!==8)continue;var o=(Y-Z.y)*2080+X;if(Z.d[o]!==C.eis[7])Z.d[o]=misch(Z.d[o],c,st)}}
 var x=T0[0],y=T0[1],r=T0[2];ins(x-r*.42,y-2,90,60,()=>{klu(0,0,30,17,C.bronze,{rau:0,v:.6});klu(0,0,25,13,C.rot,{rau:0,v:.6});klu(0,-1,7,5,C.bronze,{rau:0,v:.7});lin(-22,0,22,0,C.weiss[3],3)},.62);
 ins(x-r*.1,y+4,160,40,()=>{lin(-66,14,52,-10,HO[6],4);for(var i=0;i<20;i++)kas(50+i,-10-i*.2-(5-i*.25),1,10-i*.5,C.eisen[6])},.6);
 ins(x+r*.48,y-20,100,44,()=>{text(t('eis1'),0,-12,1,C.eis[7]);text(t('eis2'),0,2,1,C.eis[7])},.85);ins(x+r*.42,y+20,60,40,()=>{klu(0,3,8,9,C.leder,{rau:.05,v:.6});[-8,-3,2,7].forEach((q,i)=>lin(q*.8,-2,q*1.3,-12-(i===1||i===2?4:0),C.leder[5],4));lin(7,4,14,-2,C.leder[4],4)},.7)}

// Ferne: Himmel, drei Ketten Berge mit Schneefahnen, Packeis, darin ein Schiff, das auf den Frühling wartet
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,j,q,c,m=run(LA.blick),HZ=140,see=b.wasser===1;Z=puffer(0,0,2080,N);
 var HI=abend?R('3f4c86 6a639c a37ba4 d6929a f4ae8c fcca98 ffe4b4'):nacht?R('070d20 0b1530 11203f 182c4e 213a5c'):R('6f9fcb 86b2d6 9dc3de b6d3e4 cfe1e8 e4ebe8 f4f0e2'),KE=(abend?['c99cac','9a7ba4','6c6496']:nacht?['233552','1c2b47','15223a']:['bfd3e2','9db9d2','7d9dbf']).map(hex),LI=(abend?['ffd9ae','fcc49c','f2ac92']:nacht?['4a6488','3f587a','36496a']:['f6f5ee','eef2f3','e2ebf1']).map(hex);
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){if(y<HZ){var w=rau(x/280,y/11,s+3);c=T(HI,.06+y/HZ*.84+(w-.5)*.3,x,y);if(nacht){if(hs(x,y,s)>.9975)c=hex('dfeaf6');for(i=0;i<3;i++){var f=26+i*17+sin(x/170+i*2+s)*17+rau(x/70,i,s)*24,l=y<f+44&&y>f-34?(y>f?1-(y-f)/44:1+(y-f)/34):0;if(l>0){l*=.35+rau(x/9,i,s+5)*.75;c=misch(c,i===1?hex('9a5cd0'):hex('46e6a4'),mi(.72,l*.62))}}}}
   else{q=(y-HZ)/(N-HZ);var u=rau(x/(60+q*90),y/(2+q*8),71)+(rau(x/14,y/(1+q*3),72)-.5)*.4;c=u>.64&&(see||q<.6)?misch(T(C.see,.4+u*.4,x,y),HI[HI.length-2],nacht?.1:.4*(1-q)):T(C.schnee,.72+(u-.5)*.7-q*.1,x,y);if(nacht)c=misch(c,hex('1c3050'),.66)}
   Z.d[y*2080+x]=Z.d[y*2080+x+1]=c}
 if(!nacht){x=m>1040?m-560:m+560;for(y=-17;y<18;y++)for(i=-17;i<18;i++){q=i*i+y*y;if(q<290)P(x+i,(abend?104:52)+y,q<190?hex(abend?'fff0c0':'fffdf0'):hex(abend?'ffd890':'fdf6da'))}}
 // Berge: Lichtseite links, jede Kette mit eigenen Zacken
 L3=[];for(i=0;i<3;i++){var ho=[70,54,30][i],wi=[210,140,90][i];for(x=0;x<2080;x++){q=rau(x/wi,i,s+9);var za=1-abs(q*2-1),hh=ho*(.3+za*.85)+(rau(x/17,i,s+11)-.5)*[17,13,8][i]+rau(x/5,i,s+12)*3;if(abs(x-m)<260)hh*=.45+.55*abs(x-m)/260;var top=flo(HZ-hh);if(i===0&&za>.93&&x>120&&x<1960&&!L3.some(p=>abs(p[0]-x)<330))L3.push([x,top]);
   for(y=top;y<HZ+2;y++){var e=rau((x+(y-top)*.7)/21,y/40,s+i*7),f2=e+(rau(x/6,y/7,s+i)-.5)*.35;P(x,y,misch(f2>.5?LI[i]:KE[i],HI[HI.length-2],ma(0,(y-HZ+34)/34*.45)))}}}
 for(x=0;x<2080;x++){q=rau(x/40,3,s)*7+rau(x/9,4,s)*4;for(y=HZ-q;y<HZ+3;y++)P(x,y,misch(LI[1],C.eis[4],y>HZ?.5:.12))}
 schiff(m,HZ+44);
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}
var L3=[];
// Das Schiff: vom Eis gehoben, Masten schief, Segel in Fetzen, Eiszapfen an der Reling
function schiff(m,Y){var B=bild(420,190,210,150,()=>{var i,x,y;function r(x){return -44-pow(abs(x+10)/118,2.4)*30-(x>70?10:0)}
  brett(-54,-46,-70,-142,6,HO,{rund:1,v:.5});brett(26,-46,16,-136,6,HO,{rund:1,v:.5});brett(-98,-122,-36,-112,4,HO,{v:.6});brett(-14,-118,46,-108,4,HO,{v:.6});brett(-124,-70,-176,-96,5,HO,{rund:1,v:.5});
  for(i=0;i<2;i++)for(x=0;x<56;x++){var fe=flo(x/8);for(y=0;y<38-hs(fe,i,4)*26;y++)if(rau(x/7,y/8,i+3)>.2)Q((i?-12:-95)+x,(i?-116:-119)+x*.16+y,C.weiss,.6-x*.005+(rau(x/9,y/20,5)-.5)*.5)}
  [[-70,-142,-126,-70],[-70,-142,16,-136],[16,-136,106,-78]].forEach(p=>lin(p[0],p[1],p[2],p[3],C.rinde[2]));
  for(x=-130;x<112;x++)for(y=flo(r(x));y<4;y++){var q=(y+44)/48,u=(x+10)/122;if(abs(u)>1-q*q*.22)continue;var pl=(y+100)%9;Q(x,y,HO,.46-u*.12-q*.16+(pl<1?-.22:pl<2?.1:0)+(rau(x/30,y/3,6)-.5)*.3)}
  for(x=-128;x<110;x+=2){kas(x,r(x)-3,2,4,HO[6]);if(hs(x,1,6)<.34)zapfen(x,r(x)+1,6+hs(x,2,6)*15,3)}for(i=0;i<7;i++){kas(-84+i*24,-27,7,6,C.eis[0]);lin(-81+i*24,-22,-90+i*24,4,HO[5],2)}
  brett(-46,-28,86,-22,15,C.weiss,{v:.72,k:3,zack:3});text(t('schiff'),20,-30,1,FARBE,.045);for(i=0;i<16;i++)kristall(-140+i*17,12+hs(i,1,3)*5,11,14+hs(i,2,3)*26,i,1);for(i=0;i<20;i++)klu(-150+i*15,14+hs(i,3,3)*5,15,7,C.schnee,{v:.62,k:i,korn:.1})},{um:1,schnee:4}),k=B.c.getContext('2d').getImageData(0,0,420,190),d=new Uint32Array(k.data.buffer),DU=hex(abend?'e8b09c':nacht?'1b2c48':'c8dae6');
 for(var y=0;y<190;y++)for(var x=0;x<420;x++){var c=d[y*420+x];if(c>>>24>99)P(m-210+x,Y-150+y,misch(c|0xff000000,DU,nacht?.34:.24))}}

// Kleinigkeiten: [Breite, Höhe, malen, Fußschatten, 1 = auf dem Eis]
function buckel(x,y,r,k){klu(x,y,r,r*.42,C.schnee,{v:.68,k:k,korn:.1})}
function flamme(x,y,h,r){for(var j=0;j<h;j++){var q=j/h,w=h*.3*sin(3.14*pow(1-q,.7))*(1-q*.3)+1;for(var i=-w;i<=w;i++)Q(x+i+sin(j*.35)*q*4,y-j,r,.55-i/w*.25+q*.2)}}
var K={
 zurueck:[150,96,()=>{pfahl(-34,2,70,1);pfahl(36,2,70,4);tafel(0,-70,128,46,2,-.03,3);text(t('weg1'),0,-65,2,TINTE,-.03);text(t('weg2'),0,-38,1,FARBE,-.03);buckel(-34,4,14,1);buckel(36,4,15,2)},[46,6]],
 folge:[150,70,()=>{pfahl(-30,2,34,2);pfahl(32,2,34,3);brett(-62,-40,52,-42,19,HO,{v:.64,k:5,zack:3});brett(50,-52,68,-41,7,HO,{v:.6});brett(50,-31,68,-41,7,HO,{v:.55});text(t('folge1'),-4,-46,1,TINTE,-.02);tafel(0,-28,116,16,1,.03,6);text(t('folge2'),0,-25,1,FARBE,.03);buckel(-30,4,11,3);buckel(32,4,12,4)},[40,6]],
 fischloch:[130,76,()=>{klu(-20,2,30,12,C.see,{v:.1,rau:.08,korn:.1});ring(-20,2,30,12,C.eis[7],2);for(var i=0;i<7;i++)lin(-20+cos(i)*30,2+sin(i)*12,-20+cos(i+.1)*42,2+sin(i+.1)*18,C.eis[7]);[[20,6],[36,6],[24,-1],[38,-1]].forEach(p=>lin(p[0],p[1]-14,p[0]-2,p[1],HO[4],3));klu(29,-14,13,5,HO,{rau:.02,v:.7});lin(22,-10,-14,-30,HO[6],2);lin(-14,-30,-17,3,C.seil[5]);bsch(100,29,[t('fisch1'),t('fisch2')],.04,4,HO,14,-56);pfahl(50,-14,14,2)},[0,0],1],
 kopfueber:[116,72,()=>{[-10,8].forEach((x,i)=>{var s=i?1:-1;brett(x,4,x+s*3,-22,9,C.blau,{rund:1,v:.5});kas(x+s*3-5,-38,10,16,C.leder[3]);kas(x+s*3-5,-38,3,16,C.leder[5]);klu(x+s*8,-40,10,4,C.leder,{v:.5,rau:.04});kas(x+s*8-9,-45,18,2,C.leder[1])});for(var i=0;i<6;i++)buckel(-24+i*10,4+(i&1)*3,10,i);bsch(102,16,[t('tief')],-.04,5,HO,2,-18);},[30,7]],
 schlitten:[150,64,()=>{lin(-50,3,40,3,HO[5],3);lin(-46,-6,44,-6,HO[3],3);lin(40,3,54,-12,HO[6],3);lin(44,-6,56,-18,HO[4],3);for(var i=0;i<6;i++)if(i!==3)brett(-44+i*15,-14,-42+i*15,0,11,HO,{v:.62,k:i,zack:i===4?8:1});klu(-32,-20,13,9,C.seil,{v:.5});lin(56,-14,70,2,C.leder[4],2);ring(66,2,8,4,C.leder[5],2);ring(52,8,8,4,C.leder[4],2);schaedel(-2,-14,2);bsch(108,16,[t('schlitten')],.05,7,HO,-10,-44);pfahl(-20,-8,18,2)},[56,7]],
 zunge:[116,86,()=>{brett(0,6,0,-58,8,C.eisen,{rund:1,v:.6});klu(0,-60,7,6,C.bronze,{rau:.02,v:.7});klu(9,-36,8,4,C.rot,{v:.8,rau:.08});kas(4,-38,6,4,C.rot[4]);kas(15,-37,3,3,C.rot[1]);zapfen(9,-33,10,3);kas(17,-34,1,5,C.rot[2]);bsch(102,16,[t('zunge')],-.05,3,HO,0,-22);buckel(0,5,14,2);kas(18,4,4,2,C.rot[3]);kas(24,7,2,2,C.rot[2])},[16,5]],
 thermo:[80,96,()=>{pfahl(0,2,76,3);brett(0,-84,0,-6,52,HO,{v:.6,k:4,zack:5});kas(-20,-76,5,62,C.weiss[4]);kas(-19,-28,3,14,C.rot[3]);klu(-18,-13,5,5,C.rot,{rau:0,v:.6});[t('thermo1'),t('thermo2'),t('thermo3')].forEach((s,i)=>{text(s,7,-70+i*20,1,i===2?FARBE:TINTE);kas(-15,-66+i*20,4,1,TINTE)});buckel(0,4,16,1)},[18,5]],
 engel:[150,70,()=>{for(var y=-32;y<14;y++)for(var x=-50;x<51;x++){var u=abs(x),rd=hyp(u-6,(y+16)*1.25),wi=Math.atan2((y+16)*1.25,u-6),kk=hyp(x/7.5,(y+25)/7),f=kk<1||u<8&&y>-20&&y<4||u>6&&rd<43+sin(wi*14)*2&&wi>-.62&&wi<.72||y>-4&&y<13&&u<8+(y+4)*.95;if(f){var kt=kk<1?kk>.75:u<8?0:rd>38;Q(x,y,C.schnee,(kt?.62:.3)+(rau(rd/5,wi*5,2)-.5)*.34)}}[[-14,-8],[-6,-12],[4,-9],[12,-13]].forEach((p,i)=>{lin(p[0]-4,p[1]-8,p[0]+4,p[1]+16,C.rot[2],3);lin(p[0]-4,p[1]-8,p[0]+4,p[1]+16,C.rot[3],1)});ring(0,-34,10,3,C.bronze[6],2);bsch(128,29,[t('engel1'),t('engel2')],.03,4,HO,0,16)},[0,0]],
 zitrone:[110,56,()=>{for(var y=-9;y<10;y++)for(var x=-26;x<27;x++)if(hyp(x/25,y/8)+(rau(x/5,y/3,3)-.5)*.6<1)Q(x-18,y,C.gelb,.6+(rau(x/6,y/3,4)-.5)*.6);klu(-20,-5,8,6,C.gelb,{v:.7});kas(-24,-15,3,9,HO[6]);bsch(76,29,[t('zitrone1'),t('zitrone2')],-.04,5,HO,14,-42);pfahl(22,2,10,1)},[0,0]],
 munition:[90,48,()=>{[[-22,0],[-6,2],[10,0],[-14,-11],[2,-11],[-6,-22]].forEach((p,i)=>klu(p[0],p[1],9,8.4,C.schnee,{v:.72,rau:.05,k:i,korn:.1}));klu(2,-11,4,4,C.weiss,{rau:0,v:.9});kas(1,-12,3,3,C.blau[2]);P(2,-11,UM);lin(10,-3,20,-14,C.eisen[6],2);kas(17,-17,6,5,HO[3]);bsch(46,15,[t('munition')],.05,2,HO,28,-12);pfahl(34,4,4,1)},[34,6]],
 grab:[100,64,()=>{klu(0,-20,24,30,C.stein,{rau:.05,v:.6,unten:5,haube:.3});[t('grab1'),t('grab2'),t('grab3')].forEach((s,i)=>text(s,0,-34+i*12,1,C.stein[0],0,C.stein[7]));for(var i=0;i<6;i++)buckel(-30+i*12,6+(i&1)*2,11,i);zapfen(-14,-40,9,3);zapfen(12,-41,13,3)},[30,6]],
 fest:[140,112,()=>{tanne(9,88,28,-1);[[-9,-36],[8,-46],[-3,-58],[14,-26],[-17,-20],[2,-24]].forEach((p,i)=>klu(p[0],p[1],3.4,3.4,i%3===1?C.weiss:i%3?C.bronze:C.rot,{rau:0,v:.7}));kas(8,-47,2,2,C.blau[2]);for(var i=0;i<16;i++)kas(-15+i*2,-40+sin(i*.35)*5+i*.5,2,2,KN[5]);schaedel(0,-84,1);bsch(126,29,[t('fest1'),t('fest2')],-.02,6,HO,0,-9);lin(-30,14,-8,14,FARBE,2)},[28,6]],
 paket:[104,50,()=>{brett(-18,-12,18,-12,26,HO,{v:.6,k:2});kas(-18,-26,36,4,HO[7]);kas(-3,-26,6,28,C.rot[3]);kas(-3,-26,2,28,C.rot[5]);klu(-7,-29,7,4,C.rot,{v:.6});klu(7,-29,7,4,C.rot,{v:.6});kas(16,-6,6,3,KN[5]);kas(17,-2,6,3,KN[4]);kas(17,2,4,5,C.rot[2]);bsch(92,15,[t('paket')],.03,3,C.weiss,0,8)},[24,6]],
 warm:[110,48,()=>{kas(-26,-8,34,9,C.rot[2]);kas(-26,-8,34,2,C.rot[4]);kas(-23,-15,28,7,C.blau[3]);kas(-23,-15,28,2,C.blau[5]);kas(-20,-20,22,5,C.weiss[3]);kas(-20,-20,22,1,C.weiss[5]);helm(-9,-24,C.eisen);bsch(66,15,[t('warm')],.05,3,HO,14,-6);pfahl(34,4,2,1)},[26,5]],
 stiefel:[60,40,()=>{stiefel(-8,2,-1);klu(14,-1,12,4,C.leder,{v:.6,rau:.04});kas(3,-6,14,6,C.leder[3]);kas(1,-7,3,8,C.leder[5])},[18,4]],
 mantel:[70,30,()=>{klu(0,-3,26,8,C.rot,{rau:.3,v:.5,korn:.4});klu(-10,-6,10,5,C.rot,{v:.6});ring(-14,-6,3,3,C.bronze[6],2)},[24,5]],
 tunika:[70,30,()=>{klu(0,-2,22,7,C.weiss,{rau:.35,v:.6,korn:.3});lin(-18,-3,16,1,C.leder[4],3);kas(-2,-3,4,4,C.bronze[5])},[20,5]],
 zehen:[144,52,()=>{klu(-14,-14,15,17,C.eis,{rau:.02,v:.72,korn:.06,unten:3});for(var i=0;i<9;i++){klu(-22+(i%3)*8,-5-flo(i/3)*8,3.4,4.6,i%4?KN:C.blau,{rau:.04,v:.7,k:i});kas(-24+(i%3)*8,-9-flo(i/3)*8,3,2,C.weiss[5])}kas(-28,-33,28,5,HO[4]);kas(-28,-33,28,1,HO[7]);bsch(72,29,[t('zehen1'),t('zehen2')],.04,3,HO,32,-26);pfahl(30,3,2,1)},[34,5]],
 rettung:[104,64,()=>{brett(-26,-11,8,-11,24,HO,{rund:1,v:.56,k:2});[-22,-9,4].forEach(x=>kas(x,-23,3,24,C.eisen[4]));klu(10,-11,5,11,HO,{rau:.02,v:.72});kas(9,-8,3,3,UM);kas(10,-4,2,8,C.bronze[5]);klu(14,5,9,3,C.bronze,{v:.6});ring(-9,-26,9,5,C.leder[4],2);pfahl(28,2,30,2);bsch(74,29,[t('rettung1'),t('rettung2')],-.04,4,HO,12,-60)},[30,6]],
 schwerter:[120,64,()=>{pfahl(-40,2,34,1);pfahl(36,2,34,2);brett(-46,-32,42,-34,6,HO,{v:.66});for(var i=0;i<5;i++){var x=-32+i*15;kas(x-5,-31,11,3,C.leder[4]);zapfen(x+.5,-28,24-i%2*7,8);kas(x-1,-38,3,7,C.leder[5])}bsch(82,29,[t('schwert1'),t('schwert2')],.02,4,HO,0,-62);buckel(-40,4,10,1);buckel(36,4,10,2)},[42,5]],
 wein:[116,44,()=>{for(var y=-6;y<9;y++)for(var x=-30;x<31;x++)if(hyp(x/29,y/7)+(rau(x/7,y/3,3)-.5)*.5<1)Q(x+2,y,C.rot,.5+(rau(x/9,y/2,4)-.5)*.6+(y<-3?.2:0));klu(-18,-10,8,11,C.leder,{v:.66,rau:.04});kas(-21,-26,6,8,C.leder[5]);[[8,-2],[18,2],[2,3]].forEach(p=>{brett(p[0]-4,p[1]-4,p[0]+4,p[1]-4,8,C.eis,{v:.8})});bsch(92,15,[t('wein')],-.04,3,HO,10,-26);pfahl(26,2,10,1)},[0,0]],
 frei:[90,50,()=>{klu(0,3,30,8,C.eis,{v:.6,rau:.2});buckel(-6,0,14,2);kas(-14,-2,4,4,UM);kas(-4,-3,4,4,UM);brett(0,3,18,6,5,C.karot,{rund:1,w2:1,v:.6});lin(20,-2,38,-10,C.rinde[3],2);lin(-22,0,-40,-6,C.rinde[3],2);bsch(68,15,[t('frei')],.05,3,HO,0,-28);pfahl(-20,0,14,1)},[0,0]],
 feuer:[70,58,()=>{for(var i=0;i<8;i++)klu(cos(i*.785)*20,2+sin(i*.785)*8,6,4.5,C.stein,{k:i,haube:.5});brett(-14,2,14,-3,6,C.rinde,{rund:1});brett(-12,-4,13,3,6,C.rinde,{rund:1,k:2});[[-7,-2,24],[7,-1,28],[0,1,40]].forEach(p=>flamme(p[0],p[1],p[2],C.eis));kas(-1,-14,2,8,C.eis[7]);lin(20,4,32,-16,HO[5],2);klu(33,-18,5,4,KN,{v:.7})},[26,7]],
 fische:[120,72,()=>{pfahl(-42,2,46,1);pfahl(38,2,46,2);brett(-48,-46,44,-47,4,HO,{rund:1,v:.6});for(var i=0;i<5;i++){var x=-32+i*15;lin(x,-45,x,-38,C.seil[4]);if(i===3){kas(x-4,-38,9,11,C.leder[4]);for(var j=0;j<4;j++)kas(x-4+j*2.4,-27,2,7-(j===3?3:0),C.leder[5]);kas(x+5,-35,3,6,C.leder[3])}else{klu(x,-35,4,4,KN,{v:.7,rau:0});P(x,-36,UM);lin(x,-32,x,-14,KN[5]);for(j=0;j<4;j++)kas(x-4+j*.6,-29+j*4,9-j*1.2,1,KN[4]);kas(x-3,-14,7,2,KN[4])}}bsch(100,15,[t('fische')],.03,4,HO,0,-10)},[44,5]],
 karte:[100,52,()=>{for(var y=-36;y<2;y++)for(var x=-34;x<35;x++)if(abs(x)<33+hs(y>>1,x>0?1:2,3)*3)Q(x,y+x*-.05,C.weiss,.86-(rau(x/14,y/10,3)-.5)*.16-(y>-2?.3:0));lin(8,-24,14,-18,FARBE,2);lin(14,-24,8,-18,FARBE,2);text(t('karte'),0,-11,1,TINTE,-.05);[[-30,-33],[29,-36]].forEach(p=>kas(p[0],p[1],3,3,C.eisen[3]))},[34,5]],
 schaufel:[118,58,()=>{klu(-14,2,22,9,C.schnee,{v:.2,rau:.1});klu(-14,3,15,5,C.see,{v:.1,rau:.1});buckel(18,-2,20,3);buckel(26,-8,12,4);brett(18,-4,27,-46,4,HO,{rund:1,v:.62});kas(21,-49,13,4,HO[6]);bsch(106,16,[t('graben')],.04,3,HO,-2,-30);pfahl(-34,0,14,1)},[0,0]],
 skier:[70,96,()=>{[[-9,-8],[7,9]].forEach((p,i)=>{brett(p[0],4,p[1],-80,6,HO,{v:.66,k:i});brett(p[1],-79,p[1]+(i?5:-5),-88,5,HO,{v:.7});kas(p[0]-4+(i?1:0),-34,9,5,C.leder[4])});lin(18,4,22,-56,HO[5],2);klu(18,0,5,2,HO,{v:.6});kas(19,-60,8,10,C.rot[3]);buckel(0,5,18,1)},[18,5]],
 pfeile:[70,46,()=>{[[-14,2,-26,-26],[0,4,-4,-30],[13,1,20,-25],[20,5,34,-16]].forEach((p,i)=>{lin(p[0],p[1],p[2],p[3],HO[6]);lin(p[0]+1,p[1],p[2]+1,p[3],HO[3]);for(var j=0;j<4;j++){kas(p[2]-2,p[3]+j*2,2,1,C.rot[4]);kas(p[2]+2,p[3]+j*2,2,1,C.weiss[4])}buckel(p[0],p[1]+2,6,i)})},[18,4]],
 bart:[60,40,()=>{schaedel(0,0,2);for(var i=0;i<6;i++)zapfen(-6+i*2.6,-1,7+(i%3)*4,2.6);klu(-1,-18,10,5,C.rot,{v:.5,rau:.05});klu(8,-24,4,4,C.weiss,{v:.8});knochen(12,4,26,0)},[14,5]],
 rippen:[120,56,()=>{lin(-46,0,44,-2,KN[2],4);for(var i=0;i<7;i++)for(var s=0;s<2;s++){var x=-34+i*11,h=(s?34:27)*(.6+.4*sin((i+1)/8*3.14));for(var j=0;j<h;j++){var q=j/h;kas(x+(s?6:0)+sin(q*2.6)*(s?9:-6),-j,3-(q*2|0),1,T(KN,(s?.72:.4)-q*.1,i,j))}}for(i=0;i<8;i++)buckel(-42+i*12,3+(i&1)*2,12,i)},[50,6]],
 laterne:[60,66,()=>{pfahl(0,4,52,2);brett(-2,-50,16,-53,4,HO,{v:.6});lin(14,-51,14,-46,C.eisen[4]);kas(7,-46,15,17,C.eisen[2]);kas(9,-44,11,13,nacht||abend?hex('ffd27a'):C.eis[5]);if(nacht||abend)kas(12,-40,5,8,hex('fff3c8'));kas(14,-44,1,13,C.eisen[1]);kas(5,-48,19,3,C.eisen[5]);buckel(0,5,12,1)},[14,4]],
 beeren:[80,48,k=>{for(var i=0;i<8;i++){var a=-2.35+i*.22,l=24+hs(i,k,2)*17,X=(i-3.5)*1.6,Y=2;for(var s=0;s<l;s++){a+=(hs(i,s>>2,k)-.5)*.22;X+=cos(a);Y+=sin(a);kas(X,Y,s<l*.5?2:1,2,C.rinde[4]);if(s>9&&s%6===i%6){kas(X+(s%4?2:-3),Y,3,3,C.beer[2+(s&1)]);P(X+(s%4?2:-3),Y,C.weiss[5])}}kas(X-2,Y-2,5,2,C.schnee[6])}buckel(0,3,14,k)},[22,5]],
 splitter:[70,44,k=>{for(var i=0;i<5;i++)kristall(-20+i*10+hs(i,k,1)*4,3+i%2*2,5+hs(i,k,2)*3,14+hs(i,k,3)*22,k+i,1)},[26,5]],
 huegel:[80,30,k=>{klu(0,-2,26+k%3*3,10,C.schnee,{v:.62,k:k,korn:.1});klu(8,-6,12,6,C.schnee,{v:.76,k:k+1,korn:.1})},[28,6]],
 zwerg:[50,64,k=>{tanne(k+20,48+k%3*6,17,-1)},[15,4]]};
var STETS=['fischloch','kopfueber','munition','grab','thermo','engel'],WECHSEL=['schlitten','zunge','zitrone','fest','paket','zehen','rettung','schwerter','wein','frei','feuer','fische','karte','schaufel','skier','pfeile','bart','rippen','laterne'],BREIT={zurueck:1,folge:1};
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+(n==='engel'?48:26),e[0]>>1,e[1]-2,()=>e[2](k),{fuss:e[3][0]?e[3]:null,schnee:/engel|zitrone|wein|karte|munition|huegel|zwerg|fest/.test(n)?0:3,um:n==='huegel'?0:1}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n,x,y,S;
 function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>stelle(g,sprite(n,k|0),flip)})}
 function gut(x,y,m,eis){return L.trocken(x,y,46)&&!L.nah(x,y,30)&&!L.mitte(x,y,-10)&&frei(L,x,y,74)&&!(L.hase&&abs(L.hase[0]-x)<90&&abs(L.hase[1]-y)<50)&&!A.some(q=>hyp(q.x-x,(q.y-y)*1.4)<m+(BREIT[q.n]?30:0))&&(eis?artBei(x-30,y)===8&&artBei(x+20,y)===8&&artBei(x-10,y+10)===8:artBei(x,y)!==8&&artBei(x-34,y)!==8&&artBei(x+34,y)!==8&&!L.spur(x,y,30)&&frei(L,x-40,y,30)&&frei(L,x+40,y,30))}
 function platz(n,k,m){var e=K[n][4];if(e)for(var i=1;i<=L.tu.length;i++){var T=L.tu[i%L.tu.length];for(var u=0;u<6;u++){var X=T[0]+(z()-.3)*T[2]*.7,Y=T[1]+(z()-.5)*T[3]*.5;if(gut(X,Y,60,1))return setze(n,X,Y,k)}}for(var t=0;t<150;t++){x=250+z()*1580;y=430+z()*770;if(gut(x,y,m,0))return setze(n,x,y,k)}}
 // Der Rückweg steht am Rand vor unberührtem Schnee, der Wegweiser am Anfang einer Spur
 for(i=0;i<140;i++){n=i&1?1:-1;x=1040+n*(i<90?880+z()*60:500+z()*330);y=i<90?500+z()*640:384;if(L.trocken(x-70,y,30)&&L.trocken(x+70,y,30)&&!L.nah(x-60,y,40)&&!L.nah(x+60,y,40)&&!L.spur(x,y,74)&&!L.some(o=>abs(o.x-x)<o.br*.8+60&&o.y>y-20&&o.y-o.ho<y+6)&&artBei(x-64,y)!==8&&artBei(x+64,y)!==8&&artBei(x,y+20)!==8){setze('zurueck',x,y);break}}
 for(i=0;i<L.sp.length*3;i++){S=L.sp[i%L.sp.length].P;n=S[mi(S.length-1,14+(i/L.sp.length|0)*12)];x=n[0]+(n[0]<1040?20:-20);y=n[1]-34;if(x>150&&x<1930&&y>400&&L.trocken(x,y,40)&&!L.nah(x,y,50)&&frei(L,x,y,80)&&frei(L,x-58,y,40)&&frei(L,x+58,y,40)&&!L.sp.some(q=>q.P.some(p=>abs(p[0]-x)<56&&abs(p[1]-y+4)<16))&&!A.some(q=>hyp(q.x-x,q.y-y)<150)){setze('folge',x,y,0);break}}
 // Einem wurde beim Laufen immer wärmer: Stiefel, Mantel, Tunika, am Ende alles ordentlich gefaltet
 S=L.sp.filter(q=>q.a===5)[0];if(S)['stiefel','mantel','tunika','warm'].forEach((n,i)=>{var p=S.P[flo(S.P.length*(.2+i*.22))];x=p[0];y=p[1]+(i&1?20:-20);if(!L.mitte(x,y,-20)&&!L.nah(x,y,14)&&!A.some(q=>hyp(q.x-x,q.y-y)<60))setze(n,x,y,0)});
 STETS.forEach(n=>platz(n,0,112));for(i=0;i<12&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,i,98)}
 for(i=0;i<12;i++)platz(['beeren','splitter','huegel','zwerg'][i%4],i,66);
 for(i=0;i<140&&A.length<58;i++){S=i%4;x=S<2?(S?1870+z()*180:30+z()*180):60+z()*1960;y=S<2?400+z()*860:S===2?330+z()*110:1190+z()*90;if(!L.trocken(x,y,16)||L.nah(x,y,34)||artBei(x,y)===8||L.spur(x,y,30)||A.some(q=>abs(q.x-x)<54+(BREIT[q.n]?40:0)&&abs(q.y-y)<44+(BREIT[q.n]?60:0))||L.some(o=>o.r&&hyp(o.x-x,o.y-y)<o.r+60))continue;setze(['zwerg','huegel','beeren','zwerg','splitter'][i%5],x,y,i%6,z()<.5)}
 return A}

// Vordergrund: Wehe mit Halmen und Tannenspitzen, dazwischen ein Versprechen
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 var TA=[0,1,2].map(k=>bild(150,170,75,150,()=>tanne(k*7+2,120+k*9,42,-1),{um:2,schnee:0})),BU=[0,1].map(k=>bild(110,70,55,56,()=>{K.beeren[2](k+3)},{um:2})),EI=bild(130,100,65,86,()=>{for(var i=0;i<6;i++)kristall(-40+i*16,6,9,34+hs(i,3,3)*42,i+4,1)},{um:2});
 var sx=0;for(i=0;i<60&&!sx;i++){x=300+z()*1480;if(!KRAM.some(q=>q.y>1200&&abs(q.x-x)<150)&&!(H.lauf&&H.lauf.rand(x,1260)<130))sx=x}
 for(x=-10;x<2100;x+=60+z()*96){n=z();if(abs(x-sx)<170||H.lauf&&H.lauf.rand(x,1280)<60)continue;if(n<.5&&!see)an(TA[n*6|0],x,V+148+z()*30,n<.25);else if(n<.75)an(BU[n>.62?1:0],x,V+112+z()*12,z()<.5);else an(EI,x,V+128,z()<.5)}
 if(sx)an(bild(230,110,115,92,()=>{brett(-66,-40,-64,14,9,HO,{k:4,v:.42});brett(66,-38,64,14,9,HO,{k:5,v:.42});tafel(0,-80,188,52,2,.02,12);text(t('vorn1'),0,-74,2,TINTE,.02);text(t('vorn2'),0,-48,2,FARBE,.02)},{um:2}),sx,V+104);
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var k=x/330+rau(x/240,1,5)*.9,f=k-flo(k),o=(see?124:112)-(f<.72?pow(f/.72,1.6):1-pow((f-.72)/.28,.7))*34-rau(x/50,2,b.seed%91)*9;for(y=ma(20,flo(o));y<150;y++){var e=y-o;Q(x,y,rau(x/80,y/30,6)>.5?C.schnee:C.lila,(e<4?.94:.74-e*.006)-(f>.72?.34*sin((f-.72)/.28*3.14)*mi(1,e/8+.3):0)+(rau(x/26,y/7,8)-.5)*.2+(abs((y+x*.12+rau(x/60,y/20,9)*22)%17-8)<1.4?-.12:0))}}},{schnee:0,um:1});g.drawImage(B.c,0,V)}

// Bewegtes: Schnee fällt (vor den Figuren), Fahnen über den Kämmen, Schnee rutscht vom Ast, Schneefegen, Glitzern, nachts Nordlicht. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],z=H.zufall(8),i,x,y,W=abend?'255,232,208':nacht?'176,200,232':'255,255,255';
 [[960,640]].forEach((p,e)=>A.push({x:p[0]+run(z()*60),y:p[1]+run(z()*40),b:100,h:104,n:12,fps:8,vorn:true,male:(g,k)=>{for(var i=0;i<12;i++){var q=(hs(i,e,3)+k/12)%1,s=1+(i%3),x=8+hs(i,e,4)*64+sin(q*6.283+i)*6+q*12;H.R(g,x,q*100,s,s,'rgba('+W+','+(sin(q*3.14)*.85).toFixed(2)+')')}}}));
 L3.slice(0,1).forEach((p,e)=>A.push({x:p[0]-4,y:ma(0,p[1]-16),b:120,h:34,n:10,fps:7,hell:true,male:(g,k)=>{for(var y=0;y<32;y+=2)for(var x=0;x<118;x+=3){var u=x/118,m=rau(((x/120-k/10+1)%1)*5+ (y>>3)*7,y/6,e+9),f=(1-u)*(1-abs(y-16+u*8)/(5+u*11))*(.35+m);if(f>.16)H.R(g,x,y,3,2,'rgba('+W+','+mi(.75,f).toFixed(2)+')')}}}));
 var TN=L.filter(o=>o.art==='tanne'&&o.r)[0];if(TN)A.push({x:TN.x-66,y:TN.y-176,b:70,h:180,n:12,fps:11,pause:5,male:(g,k)=>{if(!k||k>10)return;for(var i=0;i<26;i++){var q=ma(0,k/10*1.25-hs(i,1,5)*.3),x=30+(hs(i,2,5)-.5)*(18+q*36),y=16+q*q*150;if(y<172&&q)H.R(g,x,y,3-(i%3)*.7,2+(i&1),'rgba('+W+','+(1-q*.6).toFixed(2)+')')}}});
 for(i=0;i<40;i++){x=300+z()*1300;y=i&1?470+z()*130:980+z()*180;if(L.trocken(x,y,60)&&L.trocken(x+180,y,60)&&!L.nah(x+90,y,60)&&!L.some(o=>abs(o.x-x-90)<o.br+90&&o.y>y-10&&o.y-o.ho<y+20)){A.push({x:run(x),y:run(y),b:190,h:22,n:9,fps:9,pause:1.6,male:(g,k)=>{for(var j=0;j<11;j++)for(var x=0;x<44;x+=4){var X=(k/9*150-40+hs(j,2,3)*60+x),f=sin((k+.5)/9*3.14)*(x/44)*.62;if(X>0&&X<186)H.R(g,X,2+j*1.8+sin(x/14+j)*1.6,4,1,'rgba('+W+','+f.toFixed(2)+')')}}});break}}
 if(nacht)A.push({x:run(L.blick)-150,y:14,b:300,h:76,n:8,fps:3,hell:true,male:(g,k)=>{for(var x=0;x<300;x+=4){var f=18+sin(x/44+k/8*6.283)*8,s=sin(x/300*3.14)*(.2+.16*sin(x/9+k/8*6.283));H.R(g,x,f,4,16,'rgba(90,240,180,'+s.toFixed(2)+')');H.R(g,x,f+16,4,18,'rgba(110,130,230,'+(s*.6).toFixed(2)+')')}}});
 else for(i=0;i<40;i++){x=500+z()*1000;y=950+z()*180;if(L.trocken(x,y,40)&&!L.nah(x,y,50)&&frei(L,x,y,70)){A.push({x:run(x)-50,y:run(y)-30,b:100,h:60,n:8,fps:4,male:(g,k)=>{for(var i=0;i<9;i++)if((k+i*3)%8<2){var x=8+hs(i,1,6)*84,y=8+hs(i,2,6)*44,s=(k+i*3)%8?2:4;H.R(g,x-s,y,s*2+1,1,'#fffbe8');H.R(g,x,y-s,1,s*2+1,'#fffbe8')}}});break}}
 return A}

// Licht: Tag klar und kühl, Abend Pfirsich mit blauen Schatten, Nacht: Der Schnee leuchtet selbst, dazu Nordlicht, warmes Iglu, Laterne
function licht(b){var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],h=finde(L,'iglu');if(b.zeit==='tag')return{richtung:[.46,.2],farbe:[.97,.99,1]};if(h)q.push({x:h.x-50,y:h.y+8,r:n?190:95,farbe:[1,.5,.12],kraft:n?.8:.25});if(n)q.push({x:L.blick,y:230,r:760,farbe:[.04,.34,.2],kraft:.5});if(n&&LA)KRAM.forEach(k=>{if(k.n==='laterne')q.push({x:k.x+14,y:k.y-20,r:150,farbe:[1,.62,.22],kraft:.9})});
 return n?{richtung:[.36,.18],farbe:[.52,.57,.66],quellen:q,himmel:1}:{richtung:[1.05,.24],farbe:[1,.94,.92],quellen:q,himmel:1}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';C.schnee=SN[b.zeit][0];C.lila=SN[b.zeit][1];C.tritt=abend?R('4f5c8c 68729e 868aae a59fb8 c0b2c0 d8c3c2 ebd4c6 f8e6d4'):R('52698c 6c84a5 88a0bc a3b8ce b9cadb ccd9e4 dde6eb eef1ef');vorrat.S={};male.k=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'schnee',weg:{farbe:'4a4448 635c5e 7f7876 9c9692 b5b0ad ccc9c6 dedddb f0efec'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>KRAM=kram(),vorn:vorn,licht:licht,leben:leben});
})();
