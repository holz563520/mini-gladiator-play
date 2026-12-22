// WAS DIE DATEI TUT: Kampfkarte „Mangroven“ (KF9, KAMPFKARTEN_FAHRPLAN.md): Bei Ebbe ein Weg. Es ist nicht mehr lange Ebbe.
// Watt mit Prielen, Muschelbänken und Atemwurzeln; Mangroven auf Stelzen, der Flutstrich sitzt über Kopfhöhe; ein Reisebüro, das nur Hinwege verkauft.
// Hinten kommt das Wasser schon zurück: weiße Kante am Horizont, alle Schiffe fahren weg, der Wattweg zum Leuchtturm geht unter. Gemalt wie in sumpf.js. Ablauf:
//  · lage(b,H): wo alles steht, samt Prielen (L.pr). Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart (ART), Uferkanten, dann H.malWeg, dann Muscheln, Krabbenlöcher, Nadeln und Pricken im feinsten Punkt. Nachts leuchtet das Meer.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa zwei Drittel. Fünfter Eintrag 1 = schwimmt.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var WA=['06323e 0a4a57 0f666f 19868a 2fa6a3 5ac4b8 98dfcf d8f6ea','2a2c44 43405c 6d5668 9a6c68 c48660 e6aa70 f8d09a ffeccc'].map(R);
var C={
 schlick:R('2b2220 41342f 5a4a41 746255 8e7b6a a79583 c0b19d d9ccb8'),
 nass:R('20282a 323d3e 48534f 606a63 7b847a 98a094 b8bfb2 d9ded2'),
 sand:R('4b3d30 6b5a45 89765a a69170 bfab86 d3c19d e5d7b7 f3ead2'),
 wasser:WA[0],
 algen:R('22300f 35461a 4c6026 687c35 879849 a7b367 c9cf90'),
 laubA:R('0a2316 11361e 1a4e28 286833 3b833c 589d47 80b859 aed37b daeca9'),
 laubB:R('1b2b0c 2b4113 415e1c 5b7a27 799837 9bb44d bfcb6d dfe197 f2f1c2'),
 wurz:R('27130f 40211a 5d3226 7b4836 99644b b58465 cea686 e4c9ad'),
 tief:R('17120f 271f19 393026 4c4333 605843 787055 948c6e b4ac8c'),
 muschel:R('6a5b55 8e7e75 b4a497 d2c4b5 e8ddcf f6efe4 fffcf4'),
 rosa:R('7d3d48 a4575c c97b75 e3a192 f3c8b3 fce6d4'),
 stein:R('2c2f30 40454a 585e60 727875 8f938c acaea2 c8c8ba e2e1d3'),
 marmor:R('5a5f58 787e74 989d90 b5b9aa cfd1c1 e3e4d6 f4f4ea'),
 pflaster:R('38383a 4c4c4b 63625e 7d7a72 98938a b1aa9b c9c1af e0d9c8'),
 holz:R('241a14 3a2b21 54402f 6f5640 8d7054 aa8c6c c4a888 d9c2a4 ebdabf'),
 grau:R('2b2826 423d39 5b544d 766d63 92887b aea393 c7bdac ddd5c6'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 rost:R('2a1510 45221a 673524 8a4d2e ab6a3c c78a54'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('4a4332 6f664d 958b6c b6ab8a d0c6a5 e4dcc0 f4efdc'),
 leder:R('1a110d 2d1d14 442c1e 5f412c 7d5a3e 9a7655 b5936f'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 tiger:R('6a2c0c 97430f c26216 e28324 f2a546 fac978'),
 weiss:R('8a7f70 a89d8c c2b8a6 d8cfbe eae3d4 f8f4ea'),
 blau:R('12344a 1c506c 2a7190 4594ae 74b8c6 b0dadb'),
 korb:R('33240f 523b1a 745628 96743a b69350 d0b06e e6cd94'),
 stroh:R('4e3a18 725826 977839 b9984f d4b76b e9d592'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 seil:R('3c3220 57492e 75643f 948256 b09e70 c9b98c'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd')};
C.torf=C.tief;C.moos=C.algen;
function t(k){return H.t(k)}
var HO=C.holz,KN=C.kno;
var UM=hex('11110d'),TINTE=hex('16100b'),FARBE=hex('9c2418');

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
 if(o.wl)for(x=0;x<w;x++)for(y=ay+run((hs(x>>2,1,6)-.3)*2);y<h;y++){p=y*w+x;if(d[p])d[p]=y<ay+2?hell(d[p],.5):0}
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
function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w+9,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={mangrove:[116,300,360,480],jung:[60,140,190,268],steg:[128,206,340,356],boot:[108,74,290,180],reuse:[66,96,210,210],glocke:[54,142,200,270],anker:[60,116,210,236],wacht:[62,188,200,330],fels:[54,60,190,160]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,PR=L.pr=[];      // s: Seite des Stegs (1 rechts), der große Priel liegt gegenüber
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function vorm(x,y,G){return H.lauf&&H.lauf.plaetze.some(p=>{return y>p.y-20&&y-G[1]<p.y&&abs(x-p.x)<G[0]+74})}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 function mitte(x,y,m){return hyp((x-1040)/(400+m),(y-800)/(170+m*.6))<1}
 // Priele: Punkte [x,y,halbe Breite], vom Meer nach vorn; Arme laufen spitz aus
 var ph=r()*6,wo=560+r()*90;for(i=0,q=[];i<23;i++){y=186+i*58;q.push([1040-s*(wo+sin(y/128+ph)*92+sin(y/47+ph)*17+(y<420?-(420-y)*.35:0)),y,(19+i*1.2)*(1+sin(i*1.9+ph)*.24)])}PR.push(q);
 function arm(a,l,h,yy,st){var P=[[a[0],a[1],h]];for(var k=1;k<10;k++)P.push([a[0]+st*l*k/9,a[1]+yy*k/9+sin(k*1.15+ph)*24*mi(1,k/3),ma(2,h*(1-k/9.4)*(1+sin(k*2.1+ph)*.25))]);PR.push(P)}
 arm(q[4],150+r()*110,15,46,s);arm(q[14],170+r()*90,22,56,s);arm(q[8],420,26,-50,-s);arm(q[18],460,30,30,-s);
 arm([1040+s*1080,470+r()*60],300+r()*110,30,50,-s);arm([1040+s*1080,1010+r()*80],420+r()*150,40,-20,-s);arm([1040+s*(430+r()*120),186],120*(r()-.5),17,150+r()*50,1);
 function tief(x,y){var m=-99;for(var i=0;i<PR.length;i++)for(var P=PR[i],k=1;k<P.length;k++){var a=P[k-1];if(abs(x-a[0])>170||abs(y-a[1])>150)continue;var e=P[k],dx=e[0]-a[0],dy=(e[1]-a[1])*1.5,u=x-a[0],v=(y-a[1])*1.5,t=(u*dx+v*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;m=ma(m,a[2]+(e[2]-a[2])*t-hyp(u-dx*t,v-dy*t))}
  if(m>-40){if(H.lauf){m=mi(m,(H.lauf.rand(x,y)-30)*.6);var ns=H.lauf.nass(x,y);if(ns>-99)m=mi(m,(-ns-60)*.5)}else if(b.strasse)m=mi(m,(abs(y-H.wegY(x))-60)*.6)}return m}
 var pa=r()*6,px=1040+s*(20+r()*150),pu=1040+s*(20+r()*180);L.blick=px;L.pfad=y=>{return px+(1040-px)*mi(1,ma(0,(y-200)/480))+sin(y/84+pa)*30};L.unten=y=>{return pu+sin(y/70+pa)*24+s*(y-950)*.25};L.seite=s;
 function amWatt(x,y,m){return!H.lauf&&(y<700&&abs(x-L.pfad(y))<52+m||y>930&&abs(x-L.unten(y))<52+m)}
 function platz(art,n,R0,ys,o,xs){var G=GROSS[art],h=G[1]>150?G[1]:0;for(var i=0;i<n;i++)for(var t=0;t<90;t++){var x=run(xs?1040+(t<60?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
   if(x>610&&x<1470&&y>620&&y<975||nah(x,y,R0+16,h)||vorm(x,y,G)||y-R0<864&&y+R0>738||!trocken(x,y,54)||amWatt(x,y,R0+(h?26:10))||tief(x,y)>-(art==='mangrove'?14:R0*.6)||L.some(q=>{return h&&q.ho>150&&abs(q.x-x)<(q.br+G[0])*.86||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>70?140:104)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<G[0]*.7+R0}))continue;
   L.push(ding(art,x,y,R0,flo(r()*1e6),o));return 1}return 0}
 platz('steg',1,46,[452,600],{},[340,700]);platz('boot',1,46,[940,1140]);
 platz('mangrove',1,26,[450,690],{boot:1});platz('mangrove',1+(w>1),26,[440,690]);platz('wacht',1,24,[900,1190]);platz('mangrove',w>2?1:0,26,[1010,1190]);
 platz('reuse',1,34,[430,1190]);platz('glocke',1,26,[440,1190]);platz('anker',1,30,[900,1190]);platz('jung',1,24,[430,690]);platz('jung',1+(w>1),24,[900,1190]);platz('fels',1+(f>1)+(f>2),30,[430,1190]);
 // Rand: Mangroven und Jungwuchs, hinten bleibt der Blick aufs Meer frei
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 function belegt(x,y,m){return L.some(o=>{return o.zier!=null&&o.art==='mangrove'&&hyp(o.x-x,(o.y-y)*1.3)<m})}
 if(b.wasser!==1)for(x=20+r()*60;x<2080;x+=70+r()*70){y=run(286+r()*58);q=abs(x-px)<330?0:r()<.62+w*.08?'mangrove':'jung';if(!q||amWatt(x,y,34)||!trocken(x,y,24)||tief(x,y)>-12)continue;if(q==='mangrove'&&belegt(x,y,170))q='jung';if(nah(x,y,20,GROSS[q][1])||vorm(x,y,GROSS[q])||L.some(o=>{return hyp(o.x-x,o.y-y)<72}))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=440+r()*50;y<1290;y+=100-w*8+r()*70){q=r()<.5+w*.1?'mangrove':'jung';x=run(q==='mangrove'?r()*70:20+r()*150);x=n<0?x:2080-x;if(q==='mangrove'&&belegt(x,y,150))q='jung';if(!trocken(x,y,30)||nah(x,y,44,GROSS[q][1])||vorm(x,y,GROSS[q])||tief(x,y)>-6||L.some(o=>{return hyp(o.x-x,o.y-y)<86}))continue;zier(q,x,run(y))}
 L.nah=nah;L.trocken=trocken;L.tief=tief;L.amWatt=amWatt;L.mitte=mitte;return L}
// false: auf oder hinter einem großen Ding
function frei(L,x,y,m,br){br=br||0;return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.8:m)||(o.art==='boot'||o.art==='steg')&&abs(o.x-x)<o.br+30&&abs(o.y+8-y)<44||abs(o.x-x)<o.br*.85+br&&y<o.y+4&&y>o.y-o.ho||br&&abs(o.x-x)<o.br*.5+br&&y>=o.y&&y<o.y+60})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Große Dinge
var FLUT=-94;      // So hoch stand das Wasser: über Kopfhöhe
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.5,rinde:1,v:.5})}
// Gebogene Stelzwurzel; unter dem Flutstrich nass, dunkel und voller Seepocken
function bogen(ax,ay,cx,cy,bx,by,w,w2,v,k,F){var n=run((hyp(cx-ax,cy-ay)+hyp(bx-cx,by-cy))*1.3);for(var i=0;i<=n;i++){var q=i/n,p=1-q,x=ax*p*p+2*cx*p*q+bx*q*q,y=ay*p*p+2*cy*p*q+by*q*q,dx=(cx-ax)*p+(bx-cx)*q,dy=(cy-ay)*p+(by-cy)*q,l=hyp(dx,dy)||1,m=(w+(w2-w)*q)/2,li=-(-dy/l*.6+dx/l*.8);
  for(var a=-m;a<=m;a+=.8){var X=x-dy/l*a,Y=y+dx/l*a,na=Y>(F==null?FLUT:F)+rau(X/7,k,3)*8,po=na&&hs(X>>1,Y>>1,k)<.022;P(X,Y,po?C.muschel[3+(i&1)]:T(na?C.tief:C.wurz,v+li*a/m*.3+(rau(i/9,a/2+k,k)-.5)*.3+(na?.04:0),X,Y))}}}
var DAB=['01100,11111,01110','0110,1111,1111','00110,01111,11110','1100,11110,01111','111,111,010'].map(s=>{return s.split(',')});
// Laubwolke aus Ballen [x,y,rx,ry]: schattige Unterlage, darauf Blätter
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;B.forEach(q=>{y0=mi(y0,q[1]-q[3]);y1=ma(y1,q[1]+q[3])});
 B.forEach((q,i)=>{function licht(u,v,y){return grund-u*.22-v*.3-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.14:0)}var x,y,u,v;
  for(y=flo(q[1]-q[3]);y<q[1]+q[3];y++)for(x=flo(q[0]-q[2]);x<q[0]+q[2];x++){u=(x-q[0])/q[2];v=(y-q[1])/q[3];if(u*u+v*v<.88+(rau(x/9,y/8,k+i)-.5)*.6)P(x,y,T(r,licht(u,v,y)-.18,x,y))}
  for(var j=0,m=run(q[2]*q[3]/7);j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;u=(hs(n,k,2)*2-1)*sqrt(ma(.03,1.1-v*v));x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+(hs(n,k,3)-.5)*.32+(rau(x/15,y/11,k+9)-.5)*.24,D=DAB[n%5],s=hs(n,k,4)<.5,g=hs(n,k,5)<.02?C.stroh:r;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(x+c-2,y+a-1,T(g,l+(a===0?.12:a===D.length-1?-.13:0),x|0,y|0))}})}
function tang(x,y,l,k){for(var i=0;i<3;i++)for(var s=0,h=l*(.5+hs(k,i,1)*.5);s<h;s++)kas(x+(i-1)*3+sin(s/5+i+k)*1.5,y+s,s<h*.6?2:1,1,T(C.algen,.62-s/h*.45,i,s))}
var DEFS={
 mangrove:(k,o)=>{var l=k%3===1?C.laubB:C.laubA,h=184+hs(k,1,1)*18,nei=(hs(k,2,1)-.5)*30,i,B=[],F=[],x,y,s;
  for(i=0;i<8;i++){x=(i-3.5)*25;B.push([nei+x,-h-34-sin((i+.5)/8*3.14)*34+hs(k,i,2)*12,32,22])}krone(B,l,k,.36);
  for(i=0;i<8;i++){s=i%2?1:-1;x=s*(12+hs(k,i,3)*66);y=-112+hs(k,i,4)*18;bogen(s*3,y,x*.9,y-6,x,-7-hs(k,i,5)*7,6,4,.3,k+i)}
  for(y=-h-26;y<-88;y++){var q=(-88-y)/(h-62),W=13-q*4+(y>-104?(y+104)*.35:0),m=nei*q*q;for(x=-W;x<=W;x++)Q(m+x,y,C.wurz,.58-x/W*.26+(rau((x+y*.2)/3.5,y/20,k)-.5)*.5-(y<-h+4?.14:0),x,y)}
  [[-1,.92,70,48],[1,.86,74,54],[-1,1.06,26,62],[1,1.08,34,66]].forEach((a,i)=>{ast(nei*.7,-h*a[1]+20,nei+a[0]*a[2],-h-a[3]+34,9,C.wurz,k+i)});
  for(i=0;i<11;i++){s=i%2?1:-1;x=s*(14+(i>>1)*15+hs(k,i,6)*26);y=-92-hs(k,i,7)*26;bogen(s*7,y,x*.94,y-14+i*2,x,1+hs(k,i,8)*11,9-(i>>2),5,.52,k+i+9);if(i%3===0)bogen(x*.84,y*.55,x*.84+s*16,y*.5,x+s*17,7,4,3,.5,k+i+30)}
  for(i=0;i<7;i++){x=(i-3)*30+hs(k,i,9)*10;F.push([nei+x,-h-22-sin((i+.5)/7*3.14)*48+hs(k,i,10)*20,30+hs(k,i,11)*8,19+hs(k,i,12)*5])}[-46,0,44].forEach((x,i)=>{F.push([nei+x,-h-(i===1?40:24),34,20])});F.sort((p,q)=>{return p[1]-q[1]});krone(F,l,k+20,.62);
  for(i=0;i<9;i++){x=nei+(hs(k,i,13)-.5)*170;y=-h-2-abs(x-nei)*.1+hs(k,i,14)*8;kas(x-1,y,3,3,C.wurz[4]);for(s=0;s<14+i%3*3;s++)kas(x,y+3+s,s<8?3:2,1,T(C.laubB,.75-s*.03,i,s))}
  tang(-28,-92,16,k);tang(34,-88,13,k+1);if(!o&&k%2)hut(-46,-84,C.stroh,k)},
 jung:k=>{var i,s,x,h=74+hs(k,1,1)*18,l=k%3===1?C.laubA:C.laubB;for(i=0;i<9;i++){s=i%2?1:-1;x=s*(7+(i>>1)*9+hs(k,i,2)*5);bogen(s*2,-34-hs(k,i,3)*16,x*.95,-40,x,2+hs(k,i,4)*7,i<4?4:5,3,i<4?.3:.52,k+i,-34)}ast(0,-34,4,-h-6,9,C.wurz,k);ast(1,-h+20,-24,-h-2,5,C.wurz,k+1);ast(3,-h+16,28,-h-6,5,C.wurz,k+2);
  krone([[0,-h-14,30,18],[-24,-h-4,24,15],[26,-h-8,24,15],[2,-h-26,24,14]],l,k,.58);for(i=0;i<4;i++)kas(-26+i*17,-h+8+(i&1)*3,2,12,C.laubB[5])}};
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+90,(G[2]-6)>>1,G[1]+58,()=>{DEFS[art](v*7+3)},{um:2,schnee:6}))}
function dinge(b,H){return lage(b,H)}
function wellen(g,rx,x,y){var c=nacht?'120,220,240':abend?'255,214,150':'225,250,240';for(var n=0;n<3;n++)for(var a=n*1.3;a<n*1.3+4.4;a+=3/rx){var X=(x||0)+cos(a)*(rx+n*8),Y=(y||0)+sin(a)*(rx+n*8)*.3;H.R(g,X,Y,3,1,'rgba('+c+','+(.6-n*.17)+')')}}
function male(g,d){var k=d.v,G=GROSS[d.art],w=G[2]-6;if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);
 stelle(g,bild(w,G[1]+90,w>>1,G[1]+58,()=>{({mangrove:()=>{DEFS.mangrove(k%60+7,d.boot);if(d.boot)parkplatz()},jung:()=>{DEFS.jung(k%60)},steg:steg,boot:boot,reuse:reuse,glocke:glocke,anker:anker,wacht:wacht,fels:()=>{fels(k)}})[d.art]()},{um:2,schnee:6,leuchtet:d.art==='steg'}))}
function stiefel(x,y,s,r){r=r||C.leder;kas(x-4,y-22,9,18,r[3]);kas(x-4,y-22,3,18,r[5]);kas(x+3,y-22,2,18,r[1]);kas(x-5,y-24,11,4,r[5]);kas(x-3,y-23,7,2,r[0]);klu(x+s*4,y-3,9,4,r,{rau:.03,v:.55,unten:y});kas(x-5+(s<0?-7:0),y,18,2,r[0])}
function sandale(x,y,s){klu(x,y,11,4,C.leder,{rau:.04,v:.62});lin(x-6*s,y-1,x+1,y-8,C.leder[2],2);lin(x+1,y-8,x+7*s,y-2,C.leder[3],2);kas(x-9*s,y-6,3,5,C.leder[2])}
function hut(x,y,r,k){klu(x,y,15,5,r,{rau:.04,v:.6,k:k});klu(x,y-6,8,7,r,{rau:.04,v:.62,unten:y-1,k:k});kas(x-8,y-4,16,2,C.rot[2])}
function pocken(x,y,w,h,n,k){for(var i=0;i<n;i++){var X=x+hs(i,k,1)*w,Y=y+hs(i,k,2)*h;kas(X,Y,3,2,C.muschel[4]);P(X+1,Y+1,C.muschel[0]);P(X,Y-1,C.muschel[5])}}
// Pfahl im Watt: oben trocken, unten nass und bewachsen
function pfosten(x,y0,y1,w,k,v){brett(x+(hs(k,3,3)-.5)*4,y1,x,y0,w,C.grau,{rund:1,rinde:1,k:k,v:v||.52});for(var y=ma(y0,FLUT+hs(k,2,2)*7);y<=y1+2;y++)for(var i=-w;i<=w;i++){var X=x+i,Y=y,o=(flo(Y)-Z.y)*Z.b+flo(X)-Z.x;if(Z.d[o]&&abs(i)<w*.62)Q(X,Y,rau(X/5,Y/9,k)>.6?C.algen:C.tief,(v||.52)-i/w*.35+(hs(X>>1,Y>>1,k)-.5)*.2,X,Y)}pocken(x-w/2,ma(y0+20,-60),w-2,50,ma(3,w),k)}
// Rumpf: um = kieloben
function rumpf(cx,cy,l,h,um,W,k,f){var x,y;for(y=-h*1.6-20;y<h*1.4+20;y++)for(x=-l-8;x<l+8;x++){var u=x*cos(W)+y*sin(W),v=-x*sin(W)+y*cos(W),q=abs(u/l),e,m,pl;if(q>1)continue;e=h*sqrt(1-pow(q,2.6));
  if(um){if(v>2||v<-e)continue;m=v+e;if(v>-3){Q(cx+x,cy+y,C.holz,.78,x,y);continue}pl=(v+h)/8;var te=v<-h*.46;Q(cx+x,cy+y,te?C.grau:f,(te?.36:.62)-(pl-flo(pl)>.84?.26:0)+(m<3?.2:0)-u/l*.14+(rau(u/22,flo(pl)*3,k)-.5)*.3,x,y)}
  else{var o=-pow(q,2.4)*h*.6;if(v<o-sqrt(1-q*q)*7||v>e)continue;if(v<o+sqrt(1-q*q)*6){Q(cx+x,cy+y,C.holz,v<o-sqrt(1-q*q)*7+3?.8:.16,x,y);continue}pl=(v-o)/7;Q(cx+x,cy+y,v>h*.55?C.grau:f,(v>h*.55?.34:.6)-(pl-flo(pl)>.84?.26:0)-u/l*.14+(rau(u/22,flo(pl)*3,k)-.5)*.3,x,y)}}}
// Das Boot blieb beim letzten Hochwasser in der Krone hängen
function parkplatz(){rumpf(6,-226,68,24,0,-.12,4,C.blau);krone([[-54,-196,24,13],[44,-200,30,14]],C.laubA,5,.6);lin(-22,-250,-30,-292,C.grau[4],4);lin(-30,-290,-6,-276,C.weiss[3],2);for(var i=0;i<14;i++)lin(-28+i*1.6,-289+i,-25+i*1.2,-262-i*.6,T(C.weiss,.75-i*.03,i,1),2);
 lin(52,-222,58,-128,C.seil[4],2);klu(58,-122,6,7,C.eisen,{v:.4,rau:.05});bsch(92,30,[t('park1'),t('park2')],-.04,3,HO,-2,-140)}
// Steg des Reisebüros: gebaut für Hochwasser, die Leiter endet weit über dem Boden
function steg(){var i,x,y,F=nacht||abend;[-70,-10,56].forEach((x,i)=>{pfosten(x,-92,-9,8,i+20,.34)});lin(-70,-60,-10,-24,C.grau[1],4);lin(56,-62,-10,-26,C.grau[1],4);
 for(i=0;i<21;i++){x=-116+i*11;if(i===18||i===20)continue;brett(x+7,-106,x,-90,10,C.grau,{k:i,v:.6+hs(i,1,3)*.14,zack:2})}brett(-118,-87,104,-87,7,C.grau,{v:.5,k:4,zack:5});brett(94,-88,114,-58,9,C.grau,{v:.5,k:6,zack:5});
 [-102,-38,26,90].forEach((x,i)=>{pfosten(x,-88,5,12,i+3)});pfosten(-114,-126,-92,7,8);pfosten(70,-128,-92,7,9);for(i=0;i<140;i++)P(-114+i*1.31,-122+sin(i/140*3.14)*13,C.seil[3+(i>>1)%3]);
 // Schalter mit gestreiftem Dach; Kratzer, die nicht vom Alter kommen
 for(i=0;i<8;i++)brett(-52+i*9.4,-168,-52+i*9.4,-100,9.4,HO,{k:i+9,v:.5+hs(i,2,3)*.14});for(y=-154;y<-130;y++)for(x=-44;x<8;x++)Q(x,y,F?C.feuer:C.tief,F?.72-abs(x+18)*.008:.12);kas(-48,-130,62,5,HO[6]);kas(-48,-125,62,2,HO[2]);kas(-6,-136,8,6,C.bronze[5]);kas(-3,-138,2,2,C.bronze[7]);kas(-38,-137,16,7,C.weiss[4]);lin(-36,-134,-26,-134,C.rot[2]);
 for(i=0;i<3;i++)lin(-36+i*7,-122,-44+i*7,-104,HO[8],2);
 for(x=-62;x<27;x++){var e=hs(x>>2,3,3)*7+((x+62)%18<9?4:0);for(y=-190;y<-157+e;y++){var s=sin(x*.36+rau(x/9,y/8,4)*5+y*.05)>.35;if(abs(x+18)>38+(y+190)*.24)continue;Q(x,y,s?C.tief:C.tiger,s?.16:.68-(y+190)*.008-(x+18)*.002,x,y)}}
 tafel(-6,-80,172,24,1,-.015,5);text(t('tour1'),-6,-75,2,TINTE,-.015);tafel(-6,-54,70,16,1,-.03,9);text(t('tour2'),-6,-50,1,FARBE,-.03);lin(-30,-60,-30,-50,C.seil[3]);lin(18,-60,18,-50,C.seil[3]);
 tafel(42,-122,46,28,2,.05,7);text(t('tour3'),42,-119,1,TINTE,.05);text(t('tour4'),42,-105,1,FARBE,.05);
 lin(74,-88,78,-36,HO[6],3);lin(92,-88,94,-42,HO[5],3);for(i=0;i<4;i++)brett(74+i,-78+i*11,93,-77+i*11,3,HO,{v:.7,k:i});lin(-108,-88,-112,-22,C.seil[4],2);kas(-114,-22,4,3,C.seil[5])}
function boot(){rumpf(0,2,94,46,1,.05,3,C.blau);brett(-86,-10,-104,-2,5,HO,{v:.6});pocken(-60,-42,110,16,26,5);tang(-40,-40,18,2);tang(34,-38,22,5);klu(26,-26,10,7,C.tief,{v:.05,rau:.4,k:3});text(t('boot'),-22,-15,1,C.weiss[5],.05,C.blau[0]);sandale(62,8,1);sandale(84,5,1);kas(56,1,3,6,KN[5]);kas(79,-1,3,6,KN[5]);brett(-60,12,8,16,4,HO,{v:.66});klu(-66,11,12,5,HO,{v:.62,rau:.05})}
// Reusen: Korbgeflecht, in der größten sitzt der letzte Kunde
function reuse(){function korb(x,y,l,h,k){for(var j=-h;j<=h;j++)for(var i=-l;i<=l;i++){var q=j/h*j/h,e=l*(1-.12*q);if(abs(i)>e||q>1)continue;var g=(i+300)%7<2||(j+300+(i>>3)%2*2)%5<1.6;Q(x+i,y+j,g?C.korb:C.tief,g?.66-j/h*.3-i/l*.08:.14,i,j)}klu(x-l+2,y,5,h,C.korb,{v:.6,rau:.03});klu(x-l+1,y,3,h*.62,C.tief,{v:.05,rau:0});[-.3,.35].forEach(p=>{for(j=-h;j<=h;j++)kas(x+l*p+sin((j/h+1)*1.57)*3,y+j,3,1,T(C.korb,.8-j/h*.3,p,j))})}
 korb(-20,-20,40,21,1);korb(34,-15,26,15,2);korb(-8,-58,34,17,3);klu(-24,-22,8,8,KN,{rau:.05,v:.7});kas(-28,-24,4,4,UM);kas(-21,-24,4,4,UM);kas(-27,-15,7,1,UM);hut(-24,-30,C.stroh,2);sandale(10,-6,1);bsch(82,29,[t('korb1'),t('korb2')],.05,3,HO,28,-54);pfosten(58,-28,4,5,3);tang(-50,-30,14,3)}
// Flutglocke: zu läuten, sobald man sie nicht mehr erreicht
function glocke(){pfosten(-36,-132,5,10,3);pfosten(36,-130,5,10,4);brett(-48,-130,48,-133,11,C.grau,{k:3,v:.6,zack:3});lin(-34,-104,-14,-126,C.grau[4],4);lin(34,-104,14,-126,C.grau[3],4);for(var y=-122;y<-84;y++){var q=(y+122)/38,W=9+q*q*13+(y>-90?3:0);for(var x=-W;x<=W;x++)Q(x,y,rau(x/6,y/5,3)>.74?C.algen:C.bronze,.66-x/W*.34-(y>-90?.12:0)+(abs(q-.7)<.03?.2:0),x,y)}klu(0,-82,5,5,C.eisen,{v:.5,rau:.03});for(y=-78;y<-20;y++)kas(sin(y/9)*1.6,y,2,1,C.seil[3+(y>>1&1)]);for(y=0;y<4;y++)brett(-5,-40+y*4,7,-39+y*4,4,KN,{rund:1,v:.66,k:y});brett(7,-32,15,-4,5,KN,{rund:1,v:.6});klu(16,0,14,5,C.schlick,{v:.4});bsch(98,30,[t('glocke1'),t('glocke2')],-.03,3,HO,0,-74)}
function anker(){var r=C.rost,i;brett(4,2,-16,-94,11,r,{rund:1,rinde:1,v:.6});ring(-19,-103,9,9,r[4],4);brett(-38,-84,8,-94,7,HO,{rund:1,v:.5});for(var s=-1;s<2;s+=2)for(i=0;i<46;i++){var q=i/46;klu(4+s*q*46,2-q*q*36,7-q*2,6-q*2,r,{v:.56-s*q*.1,k:i,rau:.1})}brett(-48,-22,-38,-50,15,r,{v:.6,w2:3});brett(56,-20,46,-50,15,r,{v:.5,w2:3});
 klu(4,6,34,8,C.schlick,{v:.42,k:3});klu(-34,4,16,5,C.schlick,{v:.46,k:4});for(i=0;i<9;i++)ring(-26-i*4,-100+i*i*1.35,4,3,r[i%2?4:2],2);seestern(12,-34,9,2);pocken(-8,-50,16,40,9,2);bsch(80,16,[t('anker')],-.06,3,HO,4,-72)}
// Hochsitz des Bademeisters, mit Schirm und Flutstrich
function wacht(){var i,x,y;pfosten(-24,-104,0,6,3,.36);pfosten(28,-104,0,6,4,.36);lin(-24,-30,28,-70,C.grau[2],4);pfosten(-34,-104,8,8,5);pfosten(34,-104,8,8,6);for(i=0;i<6;i++)brett(-34,-10-i*15,34,-11-i*15,5,C.grau,{v:.62,k:i,zack:2});
 brett(-42,-106,44,-107,10,HO,{v:.66,k:4});brett(-32,-108,-34,-146,7,HO,{v:.6});brett(32,-108,32,-146,7,HO,{v:.5});brett(-34,-142,34,-143,9,HO,{v:.6,k:3});brett(-34,-128,34,-129,8,HO,{v:.54,k:5});for(y=-124;y<-88;y++)for(x=6;x<26;x++)if(y<-90+hs(x>>1,2,2)*6)Q(x,y,(y+130)%12<6?C.blau:C.weiss,.7-x*.006,x,y);
 brett(-14,-108,-8,-180,4,HO,{rund:1,v:.7});for(x=-52;x<53;x++){var h=sqrt(1-x*x/2809)*28;for(y=-h;y<6+((x+60)%15<8?3:0);y++){if(y>0&&hs(x>>1,2,5)<.2)continue;Q(-8+x,-164+y+x*.08,flo((x/(.4+abs(y+h)/40)+400)/19)%2?C.weiss:C.rot,.7-x*.004-(y+h)*.007,x,y)}}
 bsch(84,30,[t('wacht1'),t('wacht2')],.03,3,HO,0,-84)}
function fels(k){klu(4,-18,42,28,C.stein,{k:k,unten:9,v:.44,rau:.26,korn:.34,moos:.6});klu(-28,-3,24,16,C.stein,{k:k+1,v:.46,unten:10,rau:.26,korn:.34,moos:.4});klu(36,2,12,8,C.stein,{k:k+2,v:.42,rau:.3});for(var i=0;i<26;i++){var x=-38+hs(i,k,1)*78,y=-14+hs(i,k,2)*18;if(abs(x)>30&&y<-6)continue;klu(x,y,4+hs(i,k,3)*2,3,i%5?C.muschel:C.rosa,{v:.6,k:i,rau:.3});P(x,y,C.muschel[0])}tang(18,-22,18,k);tang(-20,-18,13,k+2);if(k%2)seestern(-4,-24,9,k)}
function seestern(x,y,r,k){for(var i=0;i<5;i++){var a=i*1.2566-1.57+(k%5)*.12;brett(x,y,x+cos(a)*r,y+sin(a)*r*.8,r*.62,C.tiger,{rund:1,w2:2,v:.62,k:i})}for(i=0;i<5;i++)P(x+cos(i*1.26)*r*.4,y+sin(i*1.26)*r*.3,C.tiger[5])}

// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function misch(c,z,f){var g=1-f;return pack((c&255)*g+(z&255)*f,(c>>8&255)*g+(z>>8&255)*f,(c>>16&255)*g+(z>>16&255)*f)}
function ufer(x){return 5+rau(x/90,1,b.seed%83)*20+rau(x/17,2,3)*6}      // Zeilen unter OY, bis zu denen hinten das Meer steht
// Wasser: am Rand hell, in der Tiefe dunkel; Glanzstreifen, darin ein Netz aus Licht
function wasserfarbe(x,y,n){var w=rau(x/70,y/7,71),g=rau(x/24,y/2.4,72),c=abs(rau(x/19+y/40,y/8,73)-.5);return T(C.wasser,.64-mi(.42,n/62)+(w-.5)*.3+(g>.74?.22:0)+(c<.035&&n<34?.14:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 gerillter Schlick, 2 nasser Spiegelschlick, 3 Lache, 4 Muschelbank, 5 Wattweg (Sand), 6 Prielrand, 7 Pflaster, 8 Wurzelschlick, 9 Wasser, 10 Algen, 11 Sandbank in der Mitte
function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
function nassBei(x,y){var q=artBei(x,y);return q===9||q===3}
function tatze(x,y,w,g){druck(x,y,8*g,6*g,w,3.6,1);for(var i=0;i<4;i++){var a=w-1.05+i*.7;druck(x+cos(a)*13*g,y+sin(a)*10*g,3.6*g,3*g,0,3.4,.6)}}
function muschel(x,y,r,f,k){for(var j=-r;j<=r*.6;j++)for(var i=-r;i<=r;i++){var q=i*i/r/r+j*j/r/r;if(q>1||j>0&&abs(i)>r*(1-j/r*1.5))continue;P(x+i,y+j,T(f,.8-q*.2-i/r*.12-j/r*.14-((i+j*i/r*.4+40)%3<1&&r>2?.24:0),x,y))}ton(x+r,y+r*.6,.6);ton(x+r+1,y+r*.6-1,.7);ton(x+1,y+r*.7+1,.65)}
function pricke(x,y,h,k){var n=(hs(k,1,4)-.5)*h*.3,i;for(i=0;i<h*.7;i++)ton(x+i*.9,y-i*.18,.72);brett(x,y,x+n,y-h,4,C.grau,{rund:1,k:k,v:.5});kas(x-1,y-h*.42,4,h*.42,C.tief[3]);if(k%3===0){for(i=0;i<14;i++)lin(x+n,y-h+7,x+n+(i-7)*.9,y-h-9-hs(i,k,2)*5,T(C.stroh,.4+i*.04,i,k));kas(x+n-3,y-h+4,6,3,C.seil[4])}else if(k%3===1)for(i=0;i<16;i++)kas(x+n+2+i,y-h+2+sin(i/3)*2,1,9-i*.3-(hs(i>>1,k,3)*4|0),T(C.rot,.75-i*.02,i,k))}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,e;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var MG=L.filter(o=>{return o.art==='mangrove'}),JU=L.filter(o=>{return o.art==='jung'}),n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(300,120,4),n5=R2(150,60,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(210,110,8),n9=R2(110,34,9),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),ti=netz(L.tief),da=netz((x,y)=>{return H.lauf?999:y<800?abs(x-L.pfad(y))/mi(1,.42+(y-200)/420)+ma(0,y-650)*.5:abs(x-L.unten(y))+ma(0,980-y)*.5}),lf=netz((x,y)=>{return H.lauf?H.lauf.rand(x,y):999}),
  wz=netz((x,y)=>{var m=300;MG.forEach(o=>{if(abs(o.x-x)<300)m=mi(m,hyp(o.x-x,(o.y-6-y)*2))});JU.forEach(o=>{m=mi(m,hyp(o.x-x,(o.y-4-y)*2)+44)});return m}),nass=b.wasser||H.lauf&&H.lauf.fluss;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*9+n3(i,j)*5+n7(i,j)*1.6+hs(i,j,4)*.7;
 for(n=0;n<500;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*13,4+z()*6,z()*.8-.4,(z()<.5?1:-1.2)*(1+z()*1.2),.2)}
 // Unten kommen Sandalen herein, dahinter Tatzen. Oben zum Meer hinaus gehen nur noch Tatzen
 if(!H.lauf){for(y=1420,i=0;y>950;y-=23,i++){x=L.unten(y)+(i&1?9:-9)-14;druck(x,y,5,8,.1,3.4,1);druck(x,y+10,3.6,3.4,0,3.4,.6);if(y<1390&&i%2)tatze(L.unten(y)+24+(i&2?10:-10),y+6,-1.6,.95)}for(y=600,i=0;y>250;y-=30*q,i++){q=mi(1,.42+(y-200)/420);tatze(L.pfad(y)+(i&1?11:-11)*q,y,-1.57,q*1.15)}}
 var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:ufer(i*2);L.ufer=nw(GB>>1,6)<-40;
 var schnee=b.schnee,br=b.strasse===2?37:24,DU=abend?hex('e0a070'):nacht?hex('8aa0b4'):hex('d6ddc8'),SP=(abend?R('e8a068 f6c88c'):nacht?R('8fa4b8 b8c8d4'):R('a8d4d6 d8f0ec'));o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;if(j<20&&y<OY+KA[i]){ART[o]=9;continue}
  var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fe=mi(1,.45+j/300),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   v=.5+d*.05+(n1(i,j)-.5)*.18+(n3(i,j)-.5)*.1-ma(0,mi(.1,(k-.8)*.16)),w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),dd=da(i,j)+fr*24,wa=ti(i,j)+fr*11+(n3(i,j)-.5)*20+(n2(i,j)-.5)*12,
   // Rillen: Wellenberge quer zum Wasser, nach hinten enger, stellenweise verwischt
   ri=sin((y+n2(i,j)*46+n3(i,j)*15+x*.07)/(2.1*fe))*mi(1,ma(0,(n5(i,j)-.26)*4)),la=n9(i,j)*.72+n3(i,j)*.2+fr*.3;
  if(nn>fr*18){art=9;c=nn<fr*18+5?C.nass[6]:wasserfarbe(x,y,b.wasser===1&&y<420?mi(nn*.3,11):nn)}
  else if(w<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14,le=hs(spa,ze,9);c=le<.08?wasserfarbe(x,y,6):fx<2||fy<2?C.tief[1+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
   else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(C.schlick,v+.02-(sr<4?.2:0)+(sr>4&&sr<7?.1:0),x,y)}}
  else if(wa>0){art=9;c=wasserfarbe(x,y,wa*1.7);if(wa<9)c=misch(C.nass[4],c,.35+wa*.07)}
  else if(wa>-17+fr*22){art=6;c=T(C.nass,v+.04+wa*.008+sin(wa*1.1)*.05+(rau(x/14,y/3,40)>.72?.16:0),x,y)}
  else{var mk=k*.9+(n2(i,j)-.5)*.34+(n5(i,j)-.5)*.42+fr*.22,wu=wz(i,j)+fr*50+(n2(i,j)-.5)*50,mu=n4(i,j)*.66+n2(i,j)*.3+fr*.5,al=n8(i,j)*.7+n2(i,j)*.26+fr*.4,ns=n5(i,j)*.55+n1(i,j)*.4+fr*.3,pf=dd<40,fern=k>.5&&!pf&&lf(i,j)>8;
   if(wu<92){art=8;c=T(C.tief,v+.06+(dr(x,y,7,4,38)-.5)*.34+(wu>84?.12:0),x,y);if(rau(x/26,y/7,39)>.76)c=misch(c,SP[0],.3)}
   else if(fern&&la>.6&&n9(i,j)>.6){q=la-.6;art=q>.035?3:2;c=misch(T(C.nass,v-.04+(q<.02?-.12:0),x,y),misch(wasserfarbe(x,y,2+q*70),SP[rau(x/40,y/4,45)>.6?1:0],rau(x/90,y/11,46)>.5?.5:.22),mi(.86,ma(0,(q-.012)*9)))}
   else if(pf){art=5;c=T(C.sand,v+ri*.05+.02+(dr(x,y,9,4,41)-.5)*.16-(dd>31?.1:0),x,y)}
   else if(mk<.43){art=11;c=T(C.sand,v-.12+ri*.055+(dr(x,y,12,5,41)-.5)*.14-(mk>.4?.08:0),x,y)}
   else if(mu>.62&&k>.52){art=4;c=mu<.64&&h>(mu-.62)*50?T(C.schlick,v,x,y):T(C.sand,v+.16+ri*.06+(dr(x,y,6,4,37)-.5)*.22,x,y);if(h>.86)c=C.muschel[2+(h*50&3)]}
   else if(al>.585&&k>.48){art=10;c=T(al<.6&&h>.45?C.schlick:C.algen,v-.05+ri*.06+(dr(x,y,9,3,39)-.5)*.5,x,y)}
   else if(ns>.5){art=2;c=T(C.nass,v+.04+ri*.06+(dr(x,y,14,4,38)-.5)*.16,x,y);q=rau(x/54,y/5,47)-(1-k)*.1;if(q>.64)c=misch(c,SP[q>.76?1:0],mi(.6,(q-.62)*3.4))}
   else{art=1;c=T(C.schlick,v-.02+ri*.15+(dr(x,y,7,4,38)-.5)*.12,x,y)}
   if(schnee&&art!==3&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(pf||mk<.43?.5:.3)){c=T(C.schnee,.55+d*.07+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16,x,y);art=0}}
  if(j<64&&art!==9)c=misch(c,DU,(1-j/64)*(.24+n4(i,j)*.36)*(nacht?.5:1));
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 // Uferkante: oben fällt der Schlick ab, unten ein heller Saum
 for(j=5;j<GH-1;j++)for(i=0;i<GB;i++){o=j*GB+i;if(ART[o]!==9)continue;for(n=1;n<5;n++){a=ART[o-n*GB];if(a&&a!==9){x=i*2;y=j*2;for(e=0;e<4;e++)Z.d[(y+(e>>1))*2080+x+(e&1)]=n<3?C.tief[n<2?4:3]:hell(Z.d[(y+(e>>1))*2080+x+(e&1)],.8);break}}a=ART[o+GB];if(a&&a!==9){a=(j*2+2)*2080+i*2;if(hs(i>>2,j>>1,6)<.55)Z.d[a]=Z.d[a+1]=C.wasser[abend?6:7]}}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 for(n=0;n<12000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.9:1.09);
 // Krabbenlöcher mit Kügelchen im Kreis
 for(n=0;n<150;n++){x=z()*2080;y=230+z()*1200;q=artBei(x,y);if(q!==1&&q!==2&&q!==8&&!(q===11&&n%4===0))continue;i=2.4+z()*2;for(a=0;a<9+n%7;a++){e=z()*6.28;j=i+3+z()*11;klu(x+cos(e)*j,y+sin(e)*j*.6,1.7,1.4,C.schlick,{v:.72,rau:0,korn:0});ton(x+cos(e)*j+2,y+sin(e)*j*.6+1,.7)}klu(x,y,i+1.4,i*.8+1,C.schlick,{v:.7,rau:.1});klu(x,y+.6,i,i*.66,C.tief,{v:.02,rau:.05})}
 // Muscheln, Steinchen, Seegras, kleine Seesterne
 for(n=0;n<5200;n++){x=z()*2080;y=OY+32+z()*1210;q=artBei(x,y);if(!(q===4||q===6&&n%7===0||q===5&&n%13===0||q===11&&n%50===0||n%29===0&&q!==9&&q!==3))continue;i=q===11?2:2+z()*(q===4?4:2);if(n%9===0){for(j=0;j<7;j++)kas(x+j*1.4,y-j*.5,3,3-(j>>2),T(j&1?C.rosa:C.muschel,.7-j*.03,x,j))}else if(n%5===0)klu(x,y,i,i*.7,C.stein,{rau:.15,v:.6,korn:.1,k:n});else muschel(x,y,run(i),n%4?C.muschel:C.rosa,n)}
 for(n=0;n<1500;n++){x=z()*2080;y=OY+34+z()*1200;q=artBei(x,y);if(q!==10&&!(q===3&&n%9===0)&&!(q===6&&n%8===0))continue;a=(rau(x/80,y/50,81)-.5)*3;for(i=0;i<5;i++){e=8+z()*13;for(j=0;j<e;j++)P(x+i*2.4+j*(.7+a*.3)+sin(j/4+i)*1.4,y+i*.8-j*.22-sin(j/e*3)*2.4,T(C.algen,.35+j/e*.5+(i&1)*.1,i,j))}ton(x+4,y+4,.75);ton(x+9,y+3,.75)}
 for(n=0;n<26;n++){x=60+z()*1960;y=300+z()*1100;q=artBei(x,y);if(q===9||q===5||q===11||q===7||H.lauf&&lf(x>>1,(y-OY)>>1)<30)continue;for(j=0;j<20;j++)ton(x-8+j,y+5,.75);seestern(x,y,8+n%4,n)}
 // Atemwurzeln: dichte Nadeln, nass glänzend, je näher am Baum, desto mehr
 var GR=[];for(n=0;n<11000;n++){x=z()*2080;y=OY+z()*1248;q=artBei(x,y);if(y>222&&(q===8&&n%5<2||q===6&&n%16===0||q===1&&n%70===0&&li(x>>1,(y-OY)>>1)>.7))GR.push([x,y,z()])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{x=flo(p[0]);y=flo(p[1]);var fe=mi(1,.5+(y-200)/600),h=(7+p[2]*13)*fe,f=p[2]*40&1?C.wurz:C.tief;for(j=0;j<h*.5;j++)ton(x+3+j,y-j*.2,.72);for(j=0;j<h;j++){q=j/h;P(x,y-j,f[mi(7,3+run(q*3.4))]);if(q<.75)P(x+1,y-j,f[2+run(q*2)]);if(q<.3)P(x-1,y-j,f[4])}});
 // Pricken: Stangen am Wattweg oder am Rand des großen Wegs
 if(H.lauf){var W=H.lauf;for(q=100,n=0;q<W.laenge-60;q+=165+z()*50,n++){var p=W.punkt(q),s=n&1?1:-1;e=p.halb+16;x=p.x-p.ry*e*s;y=p.y+p.rx*e*s;if(y<250||W.nass(x,y)>-60||artBei(x,y)===9||W.rand(x,y)<4||W.plaetze.some(r=>{return abs(r.x-x)<90&&abs(r.y-y)<70})||L.some(o=>{return hyp(o.x-x,o.y-y)<o.r+24}))continue;pricke(x,y,(34+z()*14)*W.fern(y),n+4)}}
 else for(e=0;e<2;e++)for(y=e?970:262,n=0;y<(e?1290:640);y+=e?64:26+(y-200)*.12,n++){q=mi(1,.42+(y-200)/420);var s2=n&1?1:-1;x=(e?L.unten(y):L.pfad(y))+s2*50*q;if(b.strasse&&abs(y-H.wegY(x))<br+16||!L.trocken(x,y,10)||L.some(o=>{return o.r&&hyp(o.x-x,o.y-y)<o.r+20}))continue;pricke(x,y,(42+z()*14)*q,n+e*5+b.seed%3)}
 if(L.ufer)for(i=0;i<GB;i++){y=run(OY+KA[i]);for(j=0;j<4;j++)kas(i*2,y+j,2,1,j===1||j===2&&hs(i>>1,1,5)<.6?C.muschel[6]:j===3?C.nass[2]:C.wasser[6]);if(hs(i>>2,2,5)<.3)kas(i*2,y-4,2,1,C.wasser[7])}
 if(nacht){mond(Z.d,.42);
  // Meeresleuchten: am Rand der Priele und in den Wellen, dazu Funken in den Lachen
  for(j=1;j<GH-4;j++)for(i=1;i<GB-1;i++){o=j*GB+i;q=ART[o];if(q!==9&&q!==3||j<20&&j*2<KA[i])continue;x=i*2;y=j*2+OY;var ra=ART[o-GB]!==q||ART[o+GB]!==q||ART[o-1]!==q||ART[o+1]!==q,gl=rau(x/60,y/9,91),fu=hs(i,j,92);if(q===3&&!(ra&&fu<.4)&&fu<.985)continue;if(!ra&&gl<.7&&fu<.992)continue;a=j*2*2080+x;c=hex(ra?'54d8f0':fu>.985?'d8ffff':'2ca4d0');for(e=0;e<4;e++){n=a+(e>>1)*2080+(e&1);Z.d[n]=misch(Z.d[n],c,ra?.5:fu>.985?.95:mi(.75,(gl-.66)*4))}}}
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}

// Ferne: Himmel mit Wolkentürmen, Inseln auf Stelzen, der Wattweg zum Leuchtturm geht unter, dahinter kommt die Flut als weiße Kante. Alle Schiffe fahren weg
function ferne(g){start(b,H);var N=232,s=b.seed%997,x,y,i,j,q,m=LA.blick,HZ=108,sm=LA.seite,c;Z=puffer(0,0,2080,N);
 var HI=abend?R('5a3a62 8a4a66 b85f5c dc7c4c f09c50 fabf68 ffdf98'):nacht?R('0c1430 121d3e 1a2a50 243a62 315074'):R('48a8d0 5fb9da 7dcae2 9fdae8 c2e8ec dff4ee'),WO=abend?R('8a4a5c b8645c e08a5e f8b878 ffe0a8'):nacht?R('1a2846 263a5c 385274 506e8e'):R('9cc4d4 bcdae0 d8ecec f0f8f4 ffffff'),SI=(abend?['7a4450','562f3e','3c2230']:nacht?['1c3050','14233e','0d182c']:['5f9a90','3f7a68','28583f']).map(hex);
 for(y=0;y<HZ;y++)for(x=0;x<2080;x+=2){c=T(HI,.04+y/HZ*.9+(rau(x/300,y/12,s+3)-.5)*.2,x,y);if(nacht&&y<90&&hs(x,y,s)>.9965)c=hex(hs(x,y,9)<.3?'ffffff':'9fb8d8');Z.d[y*2080+x]=Z.d[y*2080+x+1]=c}
 // Sonne oder Mond: der Mond ist groß, er zieht ja auch das Wasser
 var sx=m-sm*230,sy=abend?82:nacht?44:34,R0=nacht?32:abend?30:19;for(y=-80;y<81;y++)for(x=-80;x<81;x++){q=hyp(x,y);if(sy+y<0||sy+y>=HZ)continue;if(q<R0)P(sx+x,sy+y,nacht?hex(rau(x/9+9,y/8,3)>.6?'c8d4dc':'f2f6f0'):hex(abend?'fff0b8':'fffbe0'));else if(q<R0+36&&(hs(x>>1,y>>1,4)-.5)*.5+(q-R0)/36<.4)P(sx+x,sy+y,misch(Z.d[(sy+y)*2080+flo(sx+x)]||0,hex(abend?'ffd890':nacht?'8fb0d8':'ffffff'),nacht?.2:.4))}
 for(i=0;i<9;i++){var X=(i+hs(i,s,1))*240-60,G1=.5+hs(i,s,2)*.9;if(abs(X-sx)<130)continue;var Y0=HZ-16-hs(i,s,3)*30;for(j=0;j<13;j++){var u=(j%7-3)/3,hy=j<7?0:1;klu(X+u*70*G1*(1-hy*.45),Y0-(1-u*u)*26*G1*(1+hy),(26-abs(u)*9)*G1,(17-abs(u)*5)*G1,WO,{rau:.16,v:.62,korn:.06,k:i*13+j,unten:Y0+4,oben:1})}}
 // Meer: hinter der weißen Kante tief und dunkel, davor flach, mit durchscheinendem Sand
 function kante(x){return HZ+15+rau(x/160,3,s)*9+rau(x/23,4,s)*3}
 for(x=0;x<2080;x++){var K=kante(x);for(y=HZ;y<N;y++){q=(y-HZ)/(N-HZ);if(y<K)c=T(C.wasser,.2+(rau(x/50,y/1.6,71)-.5)*.3+(y<HZ+3?.16:0),x,y);else if(y<K+4+hs(x>>2,7,3)*2)c=C.muschel[y<K+3?6:4];else{var sa=rau(x/(120+q*60),y/(7+q*8),s+6);c=T(C.wasser,.46+q*.3+(rau(x/(36+q*50),y/(1.4+q*2.6),72)-.5)*.36+(sa>.6?.1:0),x,y);if(sa>.66)c=misch(c,C.sand[5],mi(.45,(sa-.66)*3))}
   if(abs(x-sx)<26+q*40&&hs(x>>3,y>>1,5)<(nacht||abend?.42:.14))c=misch(c,C.muschel[6],.7);Z.d[y*2080+x]=c}}
 // Der Wattweg: hinten schon überspült, nur die Stangen schauen noch heraus
 function gang(y){q=(y-HZ-8)/(N-HZ-8);return m+sm*(1-q)*(1-q)*150+sin(q*7+s)*16*q}var lx=m+sm*166;
 for(y=HZ+10;y<N;y++){q=(y-HZ-8)/(N-HZ-8);var W=2+q*20,g0=gang(y);for(x=-W;x<=W;x++)if(rau((g0+x)/14,y/2.2,8)<.18+q*.75)P(g0+x+hs(y,1,3)*2,y,T(C.sand,.6+q*.15-abs(x)/W*.12,x,y))}
 for(i=0;i<13;i++){q=i/12;y=HZ+13+pow(q,1.5)*100;x=gang(y)+(i&1?1:-1)*(5+q*20);j=4+q*24;lin(x,y,x+(hs(i,s,4)-.5)*3,y-j,C.grau[nacht?5:2],q>.5?2:1);kas(x-3-q*3,y,6+q*6,1,C.wasser[7])}
 // Leuchtturm bis zur Tür im Wasser
 for(y=0;y<62;y++){W=9-y*.075;for(x=-W;x<=W;x++)Q(lx+x+y*.07*sm,HZ+10-y,(y/11|0)&1?C.rot:C.weiss,.7-x/W*.26,x,y)}x=lx+62*.07*sm;kas(x-7,HZ-53,14,2,C.eisen[2]);kas(x-4,HZ-61,8,8,C.feuer[nacht||abend?5:3]);kas(x-6,HZ-64,12,3,C.rot[1]);kas(x-1,HZ-68,2,4,C.eisen[2]);kas(lx-2,HZ+3,5,7,C.tief[0]);kas(lx-13,HZ+10,27,2,C.muschel[6]);
 // Inseln: Kronen auf Stelzen mit Spiegelbild
 for(i=0;i<9;i++){X=i<5?m-300-i*230-hs(i,s,11)*90:m+300+(i-5)*230+hs(i,s,11)*90;var l=50+hs(i,s,12)*70,n=i%3===0?1:0,by=HZ+(n?6:22+hs(i,s,13)*10);if(abs(X-lx)<l+30)continue;for(j=-l;j<l;j++){var ho=(n?12:24)*sqrt(1-j*j/l/l)*(.6+rau(j/9,i,s)*.8);for(y=0;y<ho;y++)P(X+j,by-(n?3:9)-y,misch(SI[n?0:hs(j>>1,y>>1,i)<.3+y/ho*.4?1:2],HI[HI.length-1],n?.25:.05));if(!n&&(j+200|0)%5===0)lin(X+j,by-9,X+j+(hs(j,i,3)-.5)*9,by,SI[2]);if(hs(j,i,4)<.6)kas(X+j,by+1,2,n?1:2,misch(SI[1],C.wasser[3],.4))}}
 // Schiffe, alle mit vollen Segeln in dieselbe Richtung: weg
 for(i=0;i<6;i++){X=m-sm*(150+i*118+hs(i,s,21)*50);y=HZ+8+(i%3)*2;if(abs(X-sx)<34&&!abend)X-=sm*50;j=.7+hs(i,s,22)*.5;for(q=0;q<16*j;q++)kas(X-sm*(8*j-q),y-(q<3||q>13*j?3:2),1,3,C.leder[2]);lin(X,y-2,X,y-22*j,C.leder[1]);for(q=0;q<17*j;q++){var bw=sin(q/(17*j)*3.14)*5+3;kas(sm>0?X-bw:X,y-21*j+q,bw,1,q%6<2?C.rot[3]:C.weiss[4])}kas(X-9*j,y+1,18*j,1,C.wasser[7])}
 if(nacht){mond(Z.d,.12);for(x=0;x<2080;x++){K=kante(x);for(y=flo(K);y<N;y++){q=rau(x/60,y/3,91);if(y<K+4||q>.74&&hs(x>>1,y,3)<.7){c=(y*2080+x);Z.d[c]=misch(Z.d[c],hex(y<K+4?'8ff4ff':'2cb8e0'),y<K+4?.8:.5)}}}}
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function pfahl(x,y,h,k){brett(x,y+4,x+(hs(k,1,2)-.5)*5,y-h,5,HO,{rund:1,k:k,v:.5})}
function hand(x,y,s){klu(x,y,5,5,KN,{v:.7,rau:.05});for(var i=0;i<4;i++)brett(x,y-3+i*2.4,x+s*8,y-3+i*2.6,3,KN,{rund:1,v:.66,k:i})}
// Das Loch im Netz hat die Form eines Mannes, der rannte
function loch(x,y){return hyp(x+2,(y+52)*1.1)<8||abs(x+1)<9&&y>-46&&y<-20||abs(y+40-abs(x)*.35*(x>0?-1:1))<4&&abs(x)<23||y>=-22&&y<2&&(abs(x+6+(y+22)*.5)<5||abs(x-6-(y+22)*.6)<5)}
function netzwerk(q){for(var y=-66;y<0;y++)for(var x=-44;x<45;x++){var dh=sin((x+44)/88*3.14),X=x+q*sin((y+66)/66*3.14)*3,Y=y+dh*7;if(loch(x,y))continue;var kn=(x+y+400)%9<1.1||(x-y+400)%9<1.1,ra=loch(x+2,y)||loch(x-2,y)||loch(x,y+2);if(y<-63||kn||ra&&hs(x,y,3)<.7)P(X,Y,C.seil[y<-63?5:ra?2:3+(x+y&1)])}for(x=-40;x<44;x+=16)klu(x,-62+sin((x+44)/88*3.14)*7,4,4,C.korb,{v:.62,rau:.05})}
var K={
 // immer da
 zeiten:[150,96,()=>{pfosten(-48,-74,4,6,2);pfosten(48,-72,4,6,3);tafel(0,-76,120,58,4,.02,5);text(t('zeit1'),0,-73,1,TINTE,.02);[['zeit2','zeit3'],['zeit4','zeit5']].forEach((p,i)=>{text(t(p[0]),-30,-58+i*15,1,TINTE,.02);text(t(p[1]),26,-57+i*15,1,i?FARBE:TINTE,.02)});lin(-50,-29,50,-27,C.kno[4],2);tang(-44,-22,10,3)},[56,7]],
 netz:[150,104,()=>{pfosten(-48,-76,5,7,3);pfosten(48,-76,5,7,4);if(H.lauf)netzwerk(0);tafel(0,-92,112,16,1,.02,5);text(t('netz'),0,-88,1,TINTE,.02)},[54,6]],
 angel:[130,92,()=>{var i;for(i=0;i<74;i++)kas(-30+i*.9,-18-i*.86+i*i*.0022,i<30?3:2,2,HO[i%16<2?1:5]);for(i=0;i<54;i++)P(37+sin(i/30)*2,-66+i,C.weiss[4]);klu(38,-10,3,4,C.rot,{v:.7,rau:0});hand(-24,-24,1);hand(-14,-34,1);brett(-26,-20,-34,3,5,KN,{rund:1});brett(-17,-29,-28,3,5,KN,{rund:1,v:.6});klu(-31,5,14,4,C.schlick,{v:.4});bsch(94,16,[t('angel')],-.03,4,HO,2,-6)},[30,6]],
 krabben:[140,60,()=>{klu(-34,-6,22,13,C.schlick,{v:.56,unten:5,rau:.12});klu(-34,-5,7,8,C.tief,{v:.03,rau:.05,unten:4});brett(-28,4,-28,-9,5,HO,{v:.7});for(var i=0;i<5;i++)muschel(-52+i*8,-15-sin(i/4*3.14)*5,3,i&1?C.rosa:C.muschel,i);klu(18,4,8,5,C.schlick,{v:.6});klu(18,4,4,3,C.tief,{v:.02,rau:0});klu(44,3,9,5,C.schlick,{v:.6,k:3});klu(44,3,4,3,C.tief,{v:.02,rau:0});for(i=0;i<3;i++){lin(-34+i*3,-19,-34+i*3,-27+i,C.seil[3])}bsch(82,30,[t('krabbe1'),t('krabbe2')],.03,3,HO,22,-44);pfahl(24,2,16,4)},[52,7]],
 burg:[130,74,()=>{function turm(x,w,h){for(var y=-h;y<3;y++)for(var i=-w;i<=w;i++){if(y<-h+4&&(i+w)%6>3)continue;Q(x+i,y,C.sand,.66-i/w*.24-(y>-3?.1:0)+(rau((x+i)/4,y/3,3)-.5)*.2,i,y)}}klu(-14,2,40,7,C.sand,{v:.5,rau:.15});turm(-14,26,17);turm(-38,8,28);turm(10,8,28);turm(-14,11,36);kas(-17,-12,7,13,C.tief[1]);kas(-39,-20,3,5,C.tief[1]);kas(9,-20,3,5,C.tief[1]);lin(-14,-36,-14,-56,HO[5],2);kas(-13,-56,15,9,C.rot[3]);kas(-10,-53,6,3,C.stroh[4]);klu(16,-24,8,6,C.sand,{v:.5,rau:.3});bsch(76,30,[t('burg1'),t('burg2')],.04,5,HO,26,-10);muschel(-30,3,4,C.rosa,2);muschel(-2,4,3,C.muschel,1)},[46,8]],
 grab:[110,84,()=>{for(var y=-64;y<8;y++)for(var x=-34;x<35;x++){var X=x-y*.1;if(y>-46?abs(X)<30:X*X/900+pow((y+46)/16,2)<1)Q(x,y,y>-14+rau(x/6,1,3)*8?rau(x/4,y/4,6)>.55?C.muschel:C.algen:C.stein,.6-x*.005+(y<-56?.12:0)+(rau(x/8,y/7,4)-.5)*.3)}['grab1','grab2','grab3'].forEach((s,i)=>{text(t(s),-5+i*1.4,-52+i*13,1,C.stein[0],-.02,C.stein[7])});klu(-30,5,17,5,C.schlick,{v:.5});klu(24,6,20,5,C.schlick,{v:.46,k:2});seestern(24,-46,6,3)},[40,7]],
 // wechselnd
 stern:[110,72,()=>{pfahl(0,2,34,3);tafel(0,-52,88,30,2,-.02,6);seestern(-32,-45,7,0);for(var i=0;i<4;i++)for(var j=0;j<5;j++){var a=j*1.2566-1.57,X=-14+i*14;lin(X,-45,X+cos(a)*6,-45+sin(a)*5,TINTE)}text(t('stern'),0,-31,1,TINTE,-.02)},[14,5]],
 post:[120,54,()=>{function fl(x,y,s){brett(x-12*s,y+2,x+8*s,y-3,11,C.blau,{rund:1,v:.62});brett(x+8*s,y-3,x+17*s,y-5,5,C.blau,{rund:1,v:.7});kas(x+17*s-2,y-8,4,5,C.korb[4]);kas(x-6,y-3,9,4,C.weiss[4])}fl(-34,-3,1);fl(32,1,-1);bsch(56,16,[t('post1')],-.05,3,C.weiss,-28,-32);bsch(38,16,[t('post2')],.05,4,C.weiss,34,-26)},[48,6]],
 ring:[110,64,()=>{for(var y=-24;y<25;y++)for(var x=-24;x<25;x++){var q=hyp(x,y);if(q<11||q>22)continue;Q(x-24,y-19,C.marmor,.62-x*.008-y*.01+(q<13?-.2:0)+(rau(x/4,y/9,3)-.5)*.3)}[.8,2.4,3.9,5.5].forEach(a=>{brett(-24+cos(a)*9,-19+sin(a)*9,-24+cos(a)*24,-19+sin(a)*24,6,C.seil,{v:.7})});klu(-24,5,22,5,C.schlick,{v:.42});bsch(74,30,[t('ring1'),t('ring2')],.03,3,HO,24,-36);pfahl(26,2,8,3)},[42,7]],
 auster:[120,66,()=>{var i,x,y;for(y=-34;y<0;y++)for(x=-34;x<35;x++){var q=x*x/1100+pow((y+6)/28,2),w=sin(x*.42)*4;if(q>1||y>-8+w)continue;Q(x-20,y-4,C.rosa,.36+q*.3+((x+300)%9<2?-.1:0),x,y)}klu(-20,-10,24,8,C.rosa,{v:.72,rau:.1});klu(-12,-13,5,5,C.muschel,{v:.8,rau:0});sandale(-34,-12,1);for(y=-12;y<7;y++)for(x=-36;x<37;x++){q=x*x/1260+pow((y+6)/13,2);if(q>1||y<-7+sin(x*.42)*4)continue;Q(x-20,y,C.muschel,.66-q*.3-((x+300)%9<2?.2:0),x,y)}bsch(80,30,[t('auster1'),t('auster2')],-.03,3,HO,26,-46);pfahl(38,2,18,3)},[46,7]],
 truhe:[120,66,()=>{for(var y=-22;y<4;y++)for(var x=-27;x<28;x++)Q(x-22,y,(x+27)%18<3||y>0?C.bronze:HO,.6-x*.005-((y+22)%8<1?.2:0));brett(-50,-36,8,-38,17,HO,{rund:1,v:.5});kas(-49,-24,54,4,C.tief[0]);klu(-36,-25,5,3,C.bronze,{v:.8,rau:0});klu(-10,-24,4,3,C.bronze,{v:.75,rau:0});for(var i=0;i<9;i++)ring(-16+sin(i)*3,-16+i*2.4,2,2,C.eisen[5]);hand(-4,-1,-1);brett(-2,0,14,5,5,KN,{rund:1});bsch(82,30,[t('truhe1'),t('truhe2')],.03,3,HO,20,-52);pfahl(34,2,24,3)},[46,7]],
 floss:[110,70,()=>{for(var i=0;i<6;i++)brett(-42+hs(i,1,2)*5,-8+i*3,42+hs(i,2,2)*5,-10+i*3,5,C.grau,{rund:1,rinde:1,k:i,v:.56});kas(-26,-10,3,17,C.seil[4]);kas(26,-11,3,17,C.seil[4]);kas(-12,-26,18,4,C.rot[3]);kas(-12,-46,4,22,HO[5]);kas(-11,-44,15,3,HO[6]);kas(-11,-37,15,3,HO[6]);kas(-12,-22,3,14,HO[4]);kas(3,-22,3,15,HO[3]);tafel(24,-34,80,16,1,-.04,3);text(t('floss'),24,-30,1,TINTE,-.04);lin(24,-20,24,-6,HO[4],3)},[0,0],1],
 ruder:[100,86,()=>{brett(-12,6,0,-78,5,HO,{rund:1,v:.6});klu(1,-72,6,13,HO,{v:.62,rau:.03});brett(-26,-44,24,-50,5,HO,{rund:1,v:.66});klu(27,-51,12,5,HO,{v:.6,rau:.03});lin(-10,-50,-2,-42,C.seil[4],2);lin(-2,-52,-9,-42,C.seil[5],2);klu(-10,5,24,6,C.schlick,{v:.5});hut(1,-82,C.stroh,2);bsch(80,30,[t('ruder1'),t('ruder2')],.03,3,HO,4,-34)},[34,6]],
 topf:[120,70,()=>{klu(-26,-20,22,24,C.bronze,{rau:.03,v:.5,unten:3});kas(-49,0,46,4,C.bronze[5]);klu(-26,-46,5,4,C.bronze,{v:.6,rau:0});kas(-34,-22,14,10,C.tief[0]);kas(-32,-20,4,3,C.weiss[5]);kas(-26,-20,4,3,C.weiss[5]);lin(-26,-49,-18,-56,C.seil[4],2);bsch(88,30,[t('topf1'),t('topf2')],-.03,3,HO,20,-40);pfahl(34,2,12,3)},[44,7]],
 wurzel:[110,84,()=>{for(var i=0;i<8;i++){var s=i%2?1:-1;bogen(-14,-6,-14+s*(8+i*2),-10,-14+s*(12+i*3),4+i%3,4,3,.6,i,99)}stiefel(-24,2,-1);stiefel(-6,3,1);brett(-22,-20,-24,-44,6,C.wurz,{rund:1,v:.6});brett(-4,-20,-2,-52,6,C.wurz,{rund:1,v:.6});krone([[-24,-50,13,9],[-2,-58,15,10],[-14,-52,12,8]],C.laubB,3,.62);bsch(86,16,[t('wurzel')],.04,3,HO,16,-36);pfahl(40,2,24,3)},[40,7]],
 horn:[110,60,()=>{for(var y=-15;y<16;y++)for(var x=-30;x<27;x++){var w=(x+30)*.27*(1+sin(x*.6)*.08);if(abs(y)>w)continue;Q(x-20,y-12,C.muschel,.7-y*.018-((x+60)%8<2?.18:0),x,y)}klu(2,-11,9,12,C.rosa,{v:.6,rau:.12});klu(4,-10,4,7,C.tief,{v:.2,rau:.05});bsch(66,30,[t('horn1'),t('horn2')],-.04,3,HO,24,-46);pfahl(32,2,18,3)},[40,6]],
 schule:[130,88,()=>{pfosten(-44,-66,4,5,2);pfosten(44,-66,4,5,3);tafel(0,-72,104,46,1,0,3,C.leder);text(t('schule1'),0,-67,1,C.weiss[5]);for(var i=0;i<76;i++)P(-38+i,-50+sin(i/4)*2,C.blau[5]);[-28,-6,18].forEach((x,j)=>{j*=5;ring(x,-46+j,3,3,C.weiss[4]);if(j<9)lin(x,-43+j,x,-34,C.weiss[4]);lin(x-5,-46+j-3,x-2,-41+j,C.weiss[4]);lin(x+5,-46+j-3,x+2,-41+j,C.weiss[4])});tafel(0,-24,96,16,1,.03,6);text(t('schule2'),0,-20,1,FARBE,.03)},[50,6]],
 tuch:[110,56,()=>{for(var y=-14;y<15;y++)for(var x=-34;x<35;x++)Q(x-6+y*.6,y*.6,(x+90)%16<8?C.blau:C.weiss,.72-y*.006+(rau(x/9,y/9,3)-.5)*.16,x,y);sandale(-28,-7,1);sandale(-22,2,1);klu(10,-3,8,4,C.rot,{v:.5,rau:.05});kas(4,-5,12,2,C.weiss[5]);bsch(62,30,[t('tuch1'),t('tuch2')],.04,3,HO,20,-42);pfahl(30,0,14,3)},[42,9]],
 schere:[120,74,()=>{klu(-22,-10,24,15,C.rot,{v:.6,rau:.08,unten:4});klu(-34,-30,9,18,C.rot,{v:.62,rau:.06});klu(-8,-30,7,15,C.rot,{v:.66,rau:.06});for(var i=0;i<5;i++){kas(-27,-40+i*6,3,3,C.muschel[5]);kas(-15,-38+i*5,3,3,C.muschel[5])}brett(-46,-32,10,-46,4,C.eisen,{v:.8});brett(8,-46,20,-49,6,C.bronze,{v:.6});klu(-20,4,26,5,C.schlick,{v:.45});bsch(78,30,[t('schere1'),t('schere2')],-.03,3,HO,22,-34);pfahl(34,2,8,3)},[44,7]],
 perle:[110,58,()=>{klu(-24,-14,18,12,C.muschel,{v:.5,rau:.14});klu(-24,-9,16,7,C.rosa,{v:.7,rau:.05});kas(-28,-15,8,9,C.weiss[5]);kas(-28,-7,3,5,C.weiss[4]);kas(-23,-7,3,5,C.weiss[3]);klu(-24,0,18,5,C.muschel,{v:.62,rau:.1});bsch(68,30,[t('perle1'),t('perle2')],.04,3,HO,20,-42);pfahl(28,2,14,3)},[40,6]],
 uhr:[100,76,()=>{for(var y=-26;y<27;y++){var w=5+pow(abs(y)/26,1.4)*13;for(var x=-w;x<=w;x++){var sa=y<0?y>-9&&abs(x)<w-2:y>4+abs(x)*.5;Q(x-20,y-34,sa?C.sand:C.wasser,sa?.7:.86-x/w*.14-(abs(x)>w-2?.4:0),x,y)}}lin(-20,-34,-20,-20,C.sand[6]);brett(-42,-62,2,-62,6,HO,{v:.7});brett(-42,-5,2,-5,7,HO,{v:.6});kas(-41,-60,3,54,HO[4]);kas(-1,-60,3,54,HO[3]);bsch(58,30,[t('uhr1'),t('uhr2')],-.03,3,HO,20,-40);pfahl(30,2,12,3)},[36,6]],
 flagge:[100,90,()=>{pfosten(-14,-82,4,6,3);for(var i=0;i<40;i++)kas(-12+i,-80+sin(i/6)*3,1,21-(hs(i>>1,2,3)*3|0),T(C.weiss,.7-sin(i/6)*.12,i,1));bsch(80,30,[t('flagge1'),t('flagge2')],.03,3,HO,4,-44)},[18,6]],
 tasche:[110,54,()=>{klu(-24,-9,20,12,C.leder,{v:.56,rau:.05,unten:4});kas(-44,-12,40,3,C.leder[2]);ring(-24,-20,8,6,C.leder[4],2);[-36,-26,-16].forEach((x,i)=>{lin(x,-14,x+3-i*2,-28-i*2,HO[7],2);kas(x-1+3-i*2,-33-i*2,6,6,i&1?C.weiss[4]:C.tiger[4])});bsch(74,30,[t('tasche1'),t('tasche2')],-.03,3,HO,22,-38);pfahl(32,2,10,3)},[44,6]],
 holz:[130,46,()=>{brett(-50,2,40,-10,15,C.grau,{rund:1,rinde:1,v:.66,w2:9,k:3});ast(-10,-5,8,-34,8,C.grau,3);ast(20,-9,44,-26,6,C.grau,5);klu(-48,1,5,7,C.grau,{v:.7,rau:.1});kas(-36,-3,4,4,C.tief[0]);kas(-26,-4,4,4,C.tief[0]);lin(-38,4,-24,2,C.tief[0]);pocken(-10,-8,40,8,9,3)},[48,6]],
 // Schmuck
 nadel:[80,48,k=>{for(var i=0;i<34;i++){var y=-12+i*.5,x=-28+hs(i,k,1)*56,h=9+hs(i,k,2)*17;for(var s=0;s<h;s++)kas(x+(hs(i,k,3)-.5)*s*.14,y-s,s<h*.6?2:1,1,T(C.wurz,.36+s/h*.5,i,s))}},[30,6]],
 keim:[56,62,k=>{for(var i=0;i<3;i++){var x=-13+i*13,h=18+hs(i,k,1)*18;lin(x,3,x+(i-1)*3,-h,C.laubA[4],3);lin(x,3,x+(i-1),-h*.5,C.wurz[4],3);for(var s=0;s<5;s++){var X=x+(i-1)*3,e=[-13,13,-10,10,1][s];brett(X,-h+(s>1?-3:3),X+e,-h+(s===4?-17:s>1?-12:-3),6,C.laubA,{rund:1,w2:2,v:.7-(e>0?.12:0),k:s})}}},[18,5]],
 koralle:[70,48,k=>{var f=k%2?C.rosa:C.tiger;for(var i=0;i<9;i++){var a=-2.6+i*.26,l=13+hs(i,k,1)*13;brett(a*2,2,cos(a)*l,sin(a)*l,5,f,{rund:1,v:.56,k:i});klu(cos(a)*l,sin(a)*l,4,4,f,{v:.74,k:i,rau:.1})}},[18,5]],
 tang:[70,30,k=>{for(var i=0;i<9;i++)for(var s=0;s<22;s++){var x=(i-4)*5+(i-4)*s*.1;kas(x+sin(s/4+i+k)*3,4-s*.55-hs(i,k,1)*3,3,2,T(C.algen,.3+s*.022,i,s))}for(i=0;i<5;i++)klu(-16+i*8,-2-hs(i,k,2)*5,3,2.6,C.stroh,{v:.6,rau:0})},[24,6]],
 seegras:[80,64,k=>{for(var i=0;i<26;i++){var x=-24+i*1.9,l=22+hs(i,k,1)*28,n=(i-13)*.03+(hs(i,k,2)-.5)*.3;for(var s=0;s<l;s++)kas(x*.7+n*s*(.5+s/l),3-s+(i%3),s<l*.5?2:1,1,T(i%5?C.laubB:C.algen,.2+s/l*.6,i,s))}},[20,5]]};
var STETS=['zeiten','netz','angel','krabben','burg','grab'],WECHSEL=['stern','post','ring','auster','truhe','floss','ruder','topf','wurzel','horn','schule','tuch','schere','perle','uhr','flagge','tasche','holz'];
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0]+44,e[1]+14,(e[0]>>1)+22,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,wl:e[4]}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{if(K[n][4])wellen(g,K[n][0]*.34);stelle(g,sprite(n,k|0),flip)}})}
 function gut(x,y,m,w,br){br=(br||80)*.42;return L.trocken(x,y,46)&&!L.nah(x,y,30)&&!L.amWatt(x,y,18+br*.5)&&!L.mitte(x,y,-24)&&frei(L,x,y,74,br)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.35)<m||abs(q.x-x)<br+38&&abs(q.y-y)<74})&&(w?L.tief(x,y)>10:!nassBei(x,y)&&!nassBei(x-br,y)&&!nassBei(x+br,y)&&!nassBei(x,y-12))}
 function platz(n,k,m){var w=K[n][4];if(w)for(var e=0;e<30;e++){var P0=L.pr[flo(z()*L.pr.length)],p=P0[flo(z()*P0.length)];if(p[1]>400&&p[1]<1230&&p[0]>200&&p[0]<1880&&gut(p[0],p[1],m,1))return setze(n,p[0],p[1],k)}else for(var u=0;u<200;u++){var x=250+z()*1580,y=430+z()*770;if(gut(x,y,m,0,K[n][0]))return setze(n,x,y,k)}}
 STETS.forEach(n=>{platz(n,0,128)});for(i=0;i<14&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,i,112)}
 for(i=0;i<15;i++)platz(['nadel','keim','koralle','tang','seegras'][i%5],i%4,72);
 for(i=0;i<130&&A.length<52;i++){var s=i%4,xx=s<2?(s?1870+z()*180:30+z()*180):60+z()*1960,yy=s<2?400+z()*860:s===2?330+z()*110:1190+z()*90;if(!L.trocken(xx,yy,10)||L.nah(xx,yy,40)||L.amWatt(xx,yy,30)||nassBei(xx,yy)||!frei(L,xx,yy,50)||A.some(q=>{return abs(q.x-xx)<72&&abs(q.y-yy)<50}))continue;setze(['seegras','nadel','keim','seegras','koralle','tang'][i%6],xx,yy,i%4,z()<.5)}
 return A}

// Vordergrund: auch von vorn kommt schon Wasser
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,j,sx=0;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}function o(x){return 92-rau(x/120,1,b.seed%91)*34-rau(x/21,2,3)*9+(b.wasser===3?22:0)}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var e=o(x);for(y=ma(8,flo(e-7));y<150;y++){var n=y-e;if(n<0){if(hs(x>>1,y>>1,3)<.5+n*.05)P(x,y,C.nass[4]);continue}Q(x,y,n<4||rau(x/13,y/7,5)>.7&&n<20||n>26&&n<29+rau(x/9,1,8)*4?C.muschel:C.wasser,n<4?.95:n<29&&rau(x/13,y/7,5)>.7?.86:n>26&&n<33&&rau(x/40,2,9)>.35?.8:.78-n/88+(rau(x/50,y/4,7)-.5)*.3)}}},{um:0,leuchtet:0,ohneSchnee:1});g.drawImage(B.c,0,V);
 if(nacht)for(x=0;x<2080;x+=2){y=V+run(o(x));H.R(g,x,y,2,3,'rgba(120,244,255,.85)');if(rau(x/40,2,9)>.35)H.R(g,x,y+28,2,2,'rgba(60,200,240,.7)');if(hs(x,3,3)<.12)H.R(g,x,y+8+hs(x,4,3)*50,2,2,'#c8ffff')}
 for(i=0;i<80&&!sx;i++){x=320+z()*1440;if(!(H.lauf&&H.lauf.rand(x,1260)<130)&&(H.lauf||abs(x-LA.unten(1300))>190))sx=x}sx=sx||400;
 var WU=[0,1].map(k=>{return bild(330,150,165,130,()=>{for(i=0;i<8;i++){var s=i%2?1:-1,m0=(hs(i,k,4)-.5)*110,l=34+i*9,a=-(96+hs(i,k,5)*96);bogen(m0-s*l,6+hs(i,k,3)*8,m0-s*l*.5,a,m0+s*l*.3,a*.42,10,12,i<4?.34:.54,k*20+i,-34);bogen(m0+s*l*.3,a*.42,m0+s*l*.9,a*.36,m0+s*l*1.1,5+hs(i,k,6)*9,12,7,i<4?.34:.54,k*20+i,-34)}for(i=0;i<9;i++)muschel(-110+i*26,2-hs(i,k,2)*8,5,i%3?C.muschel:C.rosa,i)},{um:2})}),SCH=bild(270,110,135,96,()=>{pfosten(-84,-44,8,9,4);pfosten(84,-42,8,9,5);tafel(0,-84,250,54,2,-.02,12);text(t('vorn1'),0,-78,2,TINTE,-.02);text(t('vorn2'),0,-51,2,FARBE,-.02);tang(-104,-34,14,3)},{um:2});
 for(x=40;x<2080;x+=240+z()*230){if(abs(x-sx)<290||!H.lauf&&abs(x-LA.unten(1330))<170||H.lauf&&H.lauf.rand(x,1300)<150)continue;an(WU[z()<.5?0:1],x,V+148,z()<.5)}
 for(x=30;x<2080;x+=66+z()*80){if(abs(x-sx)<160)continue;j=['seegras','tang','koralle','nadel'][flo(z()*4)];an(sprite(j,flo(z()*3)),x,V+o(x)+6+z()*8,z()<.5)}an(SCH,sx,V+104)}

// Bewegtes. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],z=H.zufall(8),i,x,y,N=KRAM.filter(q=>{return q.n==='netz'})[0],M=L.filter(o=>{return o.art==='mangrove'&&o.r})[0];
 var x0;if(L.ufer&&[0,1,-1,2,-2,3,-3].some(n=>{x0=run(L.blick)-190+n*130;return x0>0&&x0<1700&&!L.some(o=>{return abs(o.x-x0-190)<o.br+200&&o.y>190&&o.y-o.ho<236})})){A.push({x:x0,y:190,b:380,h:44,n:12,fps:4,male:(g,k)=>{var hub=(1-cos(k/12*6.283))*.5;Z=puffer(0,0,380,44);for(x=0;x<380;x++){var rd=mi(1,mi(x,379-x)/70),u=2+ufer(x0+x&-2),e=u+hub*13*rd*(.6+rau(x/30,k*.12,3)*.6);for(y=flo(u-3);y<e;y++)P(x,y,y>e-3?C.muschel[6]:T(C.wasser,.76+(rau(x/20,y/3+k*.3,5)-.5)*.3,x,y));if(rd>.2&&hs(x>>2,k,4)<.5)P(x,e-5,C.muschel[5])}if(nacht)for(i=0;i<Z.d.length;i++)if(Z.d[i]===C.muschel[6])Z.d[i]=hex('a0f6ff');var c=H.leinwand(380,44);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),380,44),0,0);g.drawImage(c,0,0)}})}
 if(N&&!H.lauf)A.push({x:N.x-52,y:N.y-74,b:104,h:84,n:8,fps:5,male:(g,k)=>{stelle(g,bild(104,84,52,74,()=>{netzwerk(sin(k/8*6.283))},{um:1}),0,52,74)}});
 if(M)A.push({x:M.x+18,y:M.y-150,b:24,h:160,n:12,fps:10,pause:1.8,male:(g,k)=>{y=20+k*k*1.35;if(k<10){H.R(g,10,y,3,5,'#d8f6ea');H.R(g,10,y,1,2,'#ffffff')}else for(i=0;i<3;i++)H.R(g,3+i*7-(k-10)*2+(k-10)*i*2,150-(k-10)*3+(i&1)*3,2,2,'#98dfcf')}});
 // Ringe und Glitzern in den Prielen
 var PU=[];L.pr.forEach(p=>{p.forEach(q=>{if(q[1]>330&&q[1]<1260&&q[0]>90&&q[0]<1990&&q[2]>16&&L.tief(q[0],q[1])>13&&L.trocken(q[0],q[1],50)&&!KRAM.some(e=>{return hyp(e.x-q[0],e.y-q[1])<80})&&!L.some(o=>{return abs(o.x-q[0])<o.br&&o.y>q[1]-12&&o.y-o.ho<q[1]}))PU.push(q)})});L.glanz=PU;
 PU.filter((q,i)=>{return i%2===0}).slice(0,3).forEach((q,j)=>{A.push({x:run(q[0])-36,y:run(q[1])-14,b:72,h:28,n:8,fps:5,pause:j,hell:nacht,male:(g,k)=>{var c=nacht?'120,240,255':abend?'255,236,180':'240,255,250';if(j===1)for(i=0;i<5;i++){var e=(k+i*3)%8;if(e<5)H.ellipse(g,18+i*9,15+(i%2)*4-e,1+e*.4,1+e*.4,'rgba('+c+',.8)')}else for(i=0;i<9;i++)if((k+i*3)%8<3)H.R(g,8+hs(i,j,1)*54,4+hs(i,j,2)*19,(k+i*3)%8===1?9:4,1,'rgba('+c+',.9)')}})});
 if(nacht)PU.filter((q,i)=>{return i%2===1}).slice(0,3).forEach((q,j)=>{A.push({x:run(q[0])-50,y:run(q[1])-18,b:100,h:36,n:10,fps:4,hell:true,male:(g,k)=>{for(i=0;i<26;i++){var a=hs(i,j,1)*6.28,e=hs(i,j,2),l=sin((k/10+hs(i,j,3))*6.283);if(l>0)H.R(g,50+cos(a)*e*44,18+sin(a)*e*13,l>.7?4:2,l>.7?2:1,l>.7?'#d8ffff':'rgba(70,214,250,.8)')}}})});
 return A}

function licht(b){var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],h=finde(L,'steg');if(b.zeit==='tag')return{richtung:[.3,.3],farbe:[1,1,.99]};if(h)q.push({x:h.x-18,y:h.y-138,r:n?190:110,farbe:[1,.6,.22],kraft:n?.9:.3});
 if(n){q.push({x:L.blick+L.seite*166,y:56,r:170,farbe:[1,.8,.5],kraft:.6});L.pr.forEach((p,j)=>{p.forEach((e,i)=>{if((i+j)%3===0&&e[1]>230&&L.tief(e[0],e[1])>8)q.push({x:e[0],y:e[1],r:150,farbe:[.14,.5,.7],kraft:.4})})})}
 return n?{richtung:[.34,.26],farbe:b.schnee?[.42,.5,.7]:[.44,.55,.8],quellen:q}:{richtung:[1.05,.2],farbe:[1,.82,.66],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';C.wasser=WA[abend?1:0];vorrat.S={};LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'mangroven',weg:{farbe:'33291f 4a3d2f 655442 806c55 9b866a b5a081 cebb99 e4d5b5'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
