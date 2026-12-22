// WAS DIE DATEI TUT: Kampfkarte „Sumpf“ (KF8, KAMPFKARTEN_FAHRPLAN.md): der Boden ist eine Meinung. Jemand hat hier Bauland verkauft, der Sumpf hat jeden Käufer behalten.
// Schwarze Tümpel mit Ölschlieren, Entengrütze, Torf, Moos, Seggen; tote Weiden mit Bartflechten, schiefe Pfahlhütte, gesunkenes Boot, Schornstein eines versunkenen Hauses, Stadtgründer bis zur Brust im Schlamm.
// Gemalt Punkt für Punkt in einen Puffer Z wie in savanne.js und wald2.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht, samt Tümpeln (L.tu). Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart (ART), Uferkanten, dann H.malWeg, dann Knüppel, Blätter und Seggen im feinsten Punkt. Auf dem Weg liegen Stücke von Knüppeldamm.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa zwei Drittel. Fünfter Eintrag 1 = schwimmt oder steckt im Wasser.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 torf:R('1d1512 2c211b 3f3128 534236 695647 806b59 99846f b39f88'),
 matte:R('3b3324 524832 6b6044 857857 9e906b b5a780 cabd97 ddd2b0'),
 moos:R('26301a 38461f 4e6029 697c36 87984a a6b164 c4c985'),
 rotmoos:R('3a1f1f 55302b 73453a 90604c ab7c62 c49b7e'),
 seg:R('1c2614 2f3d1b 475424 646f30 858a42 a9a75a ccc47c'),
 gruetze:R('2a3a18 3b4e20 50672a 687f36 839648 a3b063 c6cb88'),
 wasser:R('0a0f11 10191b 182527 223436 31484a 486260 688280 95aa9e'),
 schlamm:R('17110e 251c17 352a22 483b30 5e4f41 786756 958472 b8a994'),
 pflaster:R('343a32 464e44 5a6256 70786a 878e7e a0a694 babfac d0d3c3'),
 stein:R('2e332f 424944 59615a 737b71 8f968a abb1a3 c6cabb dfe1d3'),
 marmor:R('5a5f58 787e74 989d90 b5b9aa cfd1c1 e3e4d6 f4f4ea'),
 weide:R('1b181b 2e292c 443d3f 5d5553 7a7069 988d82 b5aa9b d1c8b6'),
 dunkel:R('0f0b10 191218 261a20 38252a 573434 8a4a34 c4703a eda456'),
 bart:R('2c3a30 44574a 617766 829a83 a5b9a0 c6d4bb'),
 holz:R('1c1611 2f261e 46392d 5f4f3e 7b6850 988366 b29c7d c8b596 dccdb0'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 rost:R('2a1510 45221a 673524 8a4d2e ab6a3c c78a54'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('4a4332 6f664d 958b6c b6ab8a d0c6a5 e4dcc0 f4efdc'),
 leder:R('1a110d 2d1d14 442c1e 5f412c 7d5a3e 9a7655 b5936f'),
 ziegel:R('2f1a17 4a2820 683a2c 85503c 9f6a50 b8876a'),
 reet:R('2a2519 403926 5a5136 766b48 93875e b0a478 ccc196'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 weiss:R('8a7f70 a89d8c c2b8a6 d8cfbe eae3d4 f8f4ea'),
 stroh:R('4e3a18 725826 977839 b9984f d4b76b e9d592'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 irr:R('1d5a4a 2f8a6a 52c08c 8ae8b0 c6ffd6 f2fff4'),
 seil:R('3c3220 57492e 75643f 948256 b09e70 c9b98c'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd')};
C.glut=C.eisen;
var OEL=['6a4f86','3c7a80','86743a','8a5068'].map(hex);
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
function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={weide:[128,262,380,430],huette:[112,236,300,330],boot:[112,110,300,220],stumpf:[46,84,170,170],kamin:[70,112,220,200],gruender:[52,118,200,210],bulte:[46,60,170,160],fels:[54,56,180,150],erle:[34,210,130,320]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,TU=L.tu=[];      // s: Seite der Hütte (1 rechts), die Abkürzung liegt gegenüber
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function vorm(x,y,G){return H.lauf&&H.lauf.plaetze.some(p=>{return y>p.y-20&&y-G[1]<p.y&&abs(x-p.x)<G[0]+74})}      // stünde vor einem Schild am Weg
 function trocken(x,y,m){return H.nass(x,y)<-m}
 function mitte(x,y,m){return hyp((x-1040)/(400+m),(y-800)/(170+m*.6))<1}
 // > 0: im Tümpel, ungefähr in Punkten
 function tief(x,y){var m=-99;for(var i=0;i<TU.length;i++){var T=TU[i];m=ma(m,(1-hyp((x-T[0])/T[2],(y-T[1])/T[3]))*T[3])}return m}
 var pa=r()*6,px=800+r()*480,pu=1040-s*(60+r()*200);L.blick=px;L.pfad=y=>{return px+(1040-px)*mi(1,ma(0,(y-200)/480))+sin(y/84+pa)*30};L.unten=y=>{return pu+sin(y/70+pa)*22-s*(y-950)*.35};L.seite=s;
 function amDamm(x,y,m){return!H.lauf&&(y<690&&abs(x-L.pfad(y))<44+m||y>940&&abs(x-L.unten(y))<44+m)}
 function teich(x,y,rx,ry,k){if(tief(x-rx,y)>-24||tief(x+rx,y)>-24||tief(x,y)>-30||mitte(x+(x<1040?rx:-rx),y,-20)||mitte(x,y+(y<800?ry:-ry),-20))return 0;for(var i=0;i<9;i++){var a=i*.7,X=x+cos(a)*rx,Y=y+sin(a)*ry;if(nah(X,Y,16)||!trocken(X,Y,20))return 0}if(nah(x,y,24))return 0;TU.push([run(x),run(y),run(rx),run(ry),k]);return 1}
 function platz(art,n,R0,ys,o,xs){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n;i++)for(var t=0;t<80;t++){var x=run(xs?1040+(t<56?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
   if(x>600&&x<1480&&y>620&&y<975||nah(x,y,R0+16,h)||vorm(x,y,G)||y-R0<864&&y+R0>738||!trocken(x,y,54)||amDamm(x,y,R0+(h?20:8))||art!=='huette'&&art!=='boot'&&tief(x,y)>-(art==='weide'?18:R0*.7)||L.kurz&&(hyp((x-L.kurz[0])/(L.kurz[2]+G[0]*.8),(y-L.kurz[1])/(L.kurz[3]+R0))<1||h&&y>L.kurz[1]-20&&y-h<L.kurz[1]&&abs(x-L.kurz[0])<L.kurz[2]+G[0]*.7)||L.some(q=>{return h&&q.ho>140&&abs(q.x-x)<(q.br+G[0])*.82||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>70?136:100)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<G[0]*.7+R0}))continue;
   L.push(ding(art,x,y,R0,flo(r()*1e6),o));return 1}return 0}
 // Erst die Abkürzung mit der Kolonne, dann Hütte und Boot mit ihrem Wasser, dann freie Tümpel, dann der Rest
 for(i=0;i<90&&!L.kurz;i++){n=i<50?-s:s;x=1040+n*(330+r()*330);y=i%3?455+r()*120:1010+r()*110;if(amDamm(x-n*100,y,20)||!teich(x,y,150-(i>60?30:0),50,0))continue;L.kurz=TU[0]}
 if(platz('huette',1,44,[452,560],{},[330,700])){q=L[0];TU.push([q.x+4,q.y-6,150,48,1])}
 n=L.length;if(platz('boot',1,44,[950,1130])&&L.length>n){q=L[n];TU.push([q.x-6,q.y-2,168,54,0])}
 for(i=0,n=0;i<150&&n<6;i++){x=250+r()*1580;y=r()<.45?430+r()*230:930+r()*250;q=62+r()*70;if(amDamm(x,y,q*(r()<.5?.3:.9)))continue;if(L.some(o=>{return abs(o.x-x)<o.r+q&&abs(o.y-y)<o.r+q*.4||y<o.y&&y>o.y-o.ho&&abs(o.x-x)<o.br*.6+q*.5}))continue;n+=teich(x,y,q,q*.4,i&1)}
 platz('weide',2+(w>1)+(w>2),22,[450,690]);platz('gruender',1,32,[900,1180]);platz('kamin',1,34,[900,1190]);platz('stumpf',1,26,[430,1190]);
 platz('bulte',1,26,[430,690]);platz('bulte',1+(w>1),26,[900,1190]);platz('fels',(f>0)+(f>2),30,[430,1190]);platz('stumpf',1,24,[900,1190],{b:1});
 // Rand: Weiden, tote Erlen, Seggenbulte
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 var A=['erle','weide','erle','bulte','weide','erle'];
 if(b.wasser!==1)for(x=10+r()*70;x<2080;x+=92-w*9+r()*76){y=run(306+r()*54);q=A[flo(r()*6)];if(amDamm(x,y,34)||!trocken(x,y,24))continue;if(q==='weide'&&(abs(x-px)<330||L.some(o=>{return o.zier!=null&&o.art===q&&abs(o.x-x)<230})))q='erle';if(q==='erle'&&abs(x-px)<200)q='bulte';if(nah(x,y,20,q==='bulte'?0:GROSS[q][1])||vorm(x,y,GROSS[q]))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=430+r()*60;y<1270;y+=112-w*10+r()*80){q=A[flo(r()*6)];x=run(q==='weide'?r()*60:20+r()*130);x=n<0?x:2080-x;if(!trocken(x,y,30)||nah(x,y,44,q==='bulte'?0:GROSS[q][1])||vorm(x,y,GROSS[q])||L.some(o=>{return hyp(o.x-x,o.y-y)<108}))continue;zier(q,x,run(y))}
 L.nah=nah;L.trocken=trocken;L.tief=tief;L.amDamm=amDamm;L.mitte=mitte;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||(o.art==='boot'||o.art==='huette')&&abs(o.x-x)<o.br+34&&abs(o.y+8-y)<44||abs(o.x-x)<o.br*(o.art==='weide'?.8:.9)&&y<o.y&&y>o.y-o.ho})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Große Dinge
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.45,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<6;i++){var s=i%2?1:-1,x=s*w*(.4+hs(k,i,1)*.6),l=w*(.7+hs(k,i,2)*.9);brett(x*.7,-3,x+s*l,6+hs(k,i,3)*11,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.46})}}
function RI(){return abend?C.dunkel:C.weide}
function BA(){return abend?R('2a2420 41362a 5c4a34 7e6440 a5824e cda468'):C.bart}
function bartflechte(x,y,l,k){for(var i=0;i<4;i++){var h=l*(.45+hs(k,i,1)*.55),X=x+(i-1.5)*2.4;for(var s=0;s<h;s++){var q=s/h;kas(X+sin(s/7+i+k)*1.3,y+s,q<.6?2:1,1,T(BA(),.72-q*.5+(hs(i,s>>1,k)-.5)*.3,X,y+s))}}}
var DEFS={
 // Tote Kopfweide: dicker, gedrehter Stamm, knorriger Kopf, lange kahle Ruten, daran graue Bärte
 weide:k=>{var r=RI(),h=132+hs(k,1,1)*34,nei=(hs(k,2,1)-.5)*50,x,y,i,j,E=[];
  function rute(i,vorn){var a=-1.57+(hs(k,i,3)-.5)*2.7,l=84+hs(k,i,4)*78,X=nei+cos(a)*16,Y=-h+sin(a)*10,vx=cos(a)*1.35,vy=sin(a)*1.05-.45;for(j=0;j<l;j++){X+=vx;Y+=vy;vy+=.0165;vx*=.991;var q=j/l;kas(X,Y,q<.22?5:q<.45?3:q<.8?2:1,q<.3?3:2,T(r,(vorn?.6:.32)-q*.12+(hs(j>>2,i,k)-.5)*.2,X,Y));if(j>22&&j%21===i%21&&Y<-46)E.push([X,Y,9+hs(j,i,k)*(vorn?34:26)*(.4+q*.9),i*9+j])}}
  for(i=0;i<9;i++)rute(i,0);E.forEach(e=>{if(e[1]+e[2]<-20)bartflechte(e[0],e[1],e[2],e[3])});E=[];wurzelfuss(r,22,k);
  for(y=-h-10;y<8;y++){var p=ma(0,-y/h),W=19+(y>-34?pow((y+34)/40,2)*14:0)+(p>.72?pow((p-.72)/.28,2)*15:0)+sin(y/17+k)*2.6-(y<-h?(-h-y)*1.6:0),m=nei*p*p+sin(y/33+k)*6;for(x=flo(-W);x<=W;x++){var u=x/W,fa=rau((x+y*.42)/6,y/44,k+3);if(y>3+hs(x>>2,k,2)*4)continue;Q(m+x,y,y>-46&&u<.3&&rau(x/8,y/9,k+5)+y/90>.32?C.moos:r,.56-u*.28-u*u*.12+(fa-.5)*.75+(rau(x/3,y/4,k)-.5)*.14-(fa<.3?.12:0),x,y)}}
  for(i=0;i<7;i++)klu(nei+(i-3)*9,-h-6-hs(k,i,6)*9,10+hs(k,i,7)*4,9,r,{k:k+i,v:.56,rau:.3,korn:.4});var ho=-h*.52;klu(nei*.27+4,ho,8,13,C.torf,{v:.02,rau:.2,k:k});ring(nei*.27+4,ho,9,14,r[6],1);
  for(i=9;i<21;i++)rute(i,1);E.forEach(e=>{if(e[1]+e[2]<-16)bartflechte(e[0],e[1],e[2],e[3])});for(i=0;i<3;i++)klu(-17+i*3+nei*.1*i,-24-i*17,8,3.4,C.stroh,{v:.5,rau:.1,k:i})},
 // Tote Erle: Spieß mit abgebrochener Spitze und Baumpilzen
 erle:k=>{var r=RI(),h=[196,112,158][k%3],n=[14,-26,-8][k%3],i;wurzelfuss(r,11,k);if(k%3===1){ast(n,-h+4,n-44,-h+26,9,r,k);bartflechte(n-34,-h+24,40,k)}if(k%3===2){ast(n*.4,-h*.45,34,-h*.98,10,r,k+4);ast(30,-h*.8,48,-h*.9,5,r,k+5);bartflechte(32,-h*.86,38,k)}for(i=0;i<(k%3===1?3:6);i++){var y=-h*(.34+i*.11),s=i%2?1:-1,l=16+hs(k,i,2)*26;ast(n*-y/h,y,n*-y/h+s*l,y-10-hs(k,i,3)*18,5,r,k+i);if(i%2)bartflechte(n*-y/h+s*l*.8,y-10,14+hs(k,i,4)*20,k+i)}brett(0,5,n,-h,17,r,{rund:1,rinde:1,k:k,w2:6,v:.54,zack:9});for(i=0;i<(k%3?k%3*2-1:0);i++)klu((k%3===1?-8:9)+n*.2*i,-30-i*13,8,3,C.stroh,{v:.56,rau:.1,k:i})},
 bulte:k=>{klu(0,-8,34,18,C.torf,{k:k,v:.4,unten:9,rau:.2,korn:.4,moos:.9});for(var i=0;i<150;i++){var a=(hs(i,k,1)-.5)*2,x=a*26,y=-14-sqrt(1-a*a)*10+hs(i,k,2)*12,l=20+hs(i,k,3)*26,X=x,Y=y,vx=a*.9+(hs(i,k,4)-.5)*.5,vy=-1.1,h1=.25+hs(i,k,5)*.3;for(var s=0;s<l;s++){X+=vx;Y+=vy;vy+=.045;if(Y>8)break;P(X,Y,T(abend?C.reet:i%6?C.seg:C.reet,h1+(s/l)*.55,i,s))}}}};
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+90,(G[2]-6)>>1,G[1]+58,()=>{DEFS[art](v*7+3)},{um:art==='bulte'?1:2,schnee:6}))}
function dinge(b,H){return lage(b,H)}
function wellen(g,rx,x,y){var c=nacht?'120,160,190':abend?'255,190,120':'190,210,190';for(var n=0;n<3;n++)for(var a=n*1.3;a<n*1.3+4.4;a+=3/rx){var X=(x||0)+cos(a)*(rx+n*9),Y=(y||0)+sin(a)*(rx+n*9)*.3;H.R(g,X,Y,3,1,'rgba('+c+','+(.5-n*.15)+')')}}
function male(g,d){var k=d.v,G=GROSS[d.art],w=G[2]-6;if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);
 function mal(f,o){stelle(g,bild(w,G[1]+90,w>>1,G[1]+58,f,Object.assign({um:2,schnee:6},o)))}
 if(d.art==='weide'){var erste=!male.o;male.o=1;return mal(()=>{DEFS.weide(k%60+7);if(erste)fundbuero()})}
 if(d.art==='huette'){wellen(g,104,6,-2);return mal(huette,{leuchtet:1})}if(d.art==='boot'){wellen(g,96,-6,2);return mal(boot,{wl:1})}
 if(d.art==='kamin')return mal(kamin);if(d.art==='gruender')return mal(gruender);if(d.art==='bulte')return mal(()=>{DEFS.bulte(k%60)});if(d.art==='stumpf')return mal(()=>{stumpf(d.b)});
 mal(()=>{klu(4,-18,42,30,C.stein,{k:k,unten:9,v:.42,rau:.26,korn:.34,moos:.75});klu(-28,-3,24,16,C.stein,{k:k+1,v:.44,unten:10,rau:.26,korn:.34,moos:.6});klu(36,2,12,8,C.stein,{k:k+2,v:.42,rau:.3});halme(-42,9,12,k);halme(46,12,13,k+1)})}
function halme(x,y,h,k){for(var i=0;i<9;i++)for(var s=0,l=h*(.7+hs(i,k,1)*.7);s<l;s++)P(x-8+i*2+(i-4)*s*.09,y-s,T(C.seg,.2+s/l*.7,i,s))}
function stiefel(x,y,s,r){r=r||C.leder;kas(x-4,y-22,9,18,r[3]);kas(x-4,y-22,3,18,r[5]);kas(x+3,y-22,2,18,r[1]);kas(x-5,y-24,11,4,r[5]);kas(x-3,y-23,7,2,r[0]);klu(x+s*4,y-3,9,4,r,{rau:.03,v:.55,unten:y});kas(x-5+(s<0?-7:0),y,18,2,r[0])}
function hut(x,y,r,k){klu(x,y,15,5,r,{rau:.04,v:.6,k:k});klu(x,y-6,8,7,r,{rau:.04,v:.62,unten:y-1,k:k});kas(x-8,y-4,16,2,C.rot[2])}
// Das Fundbüro an der ersten Weide: Schuhe an Schnüren, alle ohne Füße. Fast alle
function fundbuero(){[[-58,-92,1],[-36,-74,-1],[38,-86,1],[62,-70,-1],[84,-98,1]].forEach((p,i)=>{lin(p[0],p[1]-70,p[0],p[1]-24,C.seil[3]);stiefel(p[0],p[1],p[2],i%2?C.leder:C.rost);if(i===3){kas(p[0]-2,p[1]-32,4,10,KN[5]);klu(p[0],p[1]-33,4,3,KN,{v:.8,rau:0})}});bsch(104,30,[t('fund1'),t('fund2')],-.04,3,HO,0,-54)}
// Pfahlhütte: Alles um denselben Winkel gekippt, ein Pfahl fehlt, die Leiter führt ins Wasser
function huette(){var W=-.1,i,x,y;function r(x,y){return[x*cos(W)-y*sin(W),x*sin(W)+y*cos(W)-(1-cos(W))]}function br(a,c,d,e,w,f,o){var p=r(a,c),q=r(d,e);brett(p[0],p[1],q[0],q[1],w,f,o)}
 [[-74,-4],[-24,-12],[30,-12]].forEach((p,i)=>{var q=r(p[0]+8,-50);brett(q[0],q[1],p[0],p[1],8,HO,{rund:1,rinde:1,k:i,v:.32})});
 [[-88,4],[-6,6],[78,5]].forEach((p,i)=>{var q=r(p[0]+6,-44);brett(q[0],q[1],p[0]+(i===2?16:0),p[1],11,HO,{rund:1,rinde:1,k:i+5,v:.48});klu(p[0]+(i===2?16:0),p[1]-6,8,6,C.moos,{v:.4,k:i,rau:.3})});
 br(60,-44,84,-22,9,HO,{rund:1,zack:9,v:.5});
 for(i=0;i<15;i++){x=-77+i*11;br(x,-150+hs(i,1,3)*3,x,-46,11.5,HO,{k:i+20,v:.36+hs(i,2,3)*.16})}
 br(-98,-47,102,-47,10,HO,{k:40,v:.64,zack:5});br(-94,-40,98,-40,6,HO,{k:41,v:.3});
 // Tür angelehnt, Fenster, Wasserstandsstriche, Wäscheleine ohne Wäsche, Laterne
 br(-46,-138,-46,-53,30,C.torf,{v:.08});br(-53,-137,-53,-53,17,HO,{k:33,v:.62});br(-60,-116,-46,-116,4,C.eisen,{v:.5});br(-60,-72,-46,-72,4,C.eisen,{v:.5});var F=nacht||abend;br(34,-126,34,-92,32,F?C.feuer:C.torf,{v:F?.8:.14});br(34,-126,34,-92,3,HO,{v:.4});br(18,-109,50,-109,3,HO,{v:.4});br(14,-90,54,-90,5,HO,{v:.7});br(14,-128,54,-128,5,HO,{v:.6});br(19,-126,19,-93,8,C.rot,{v:.4,zack:3});
 // Reetdach, unten ausgefranst, mit Loch und Moos
 for(var l=0;l<5;l++)for(i=0;i<54;i++){var q=(i+hs(i,l,6))/54*2-1,o=-226+l*17,a=q*(52+l*13),e=q*(68+l*13);if(l>1&&l<4&&i>37&&i<42)continue;br(a,o,e,o+25+hs(i,l,7)*12+(l===4?hs(i,3,7)*14:0),4,hs(i>>2,l,9)<.13?C.moos:C.reet,{v:.36+hs(i,l,8)*.34-(l?0:-.1),k:i+l*60})}
 br(-58,-227,58,-227,9,C.reet,{v:.72,k:9,zack:4});[-40,-8,26].forEach(x=>{br(x-7,-236,x+6,-216,4,HO,{v:.6})});
 // Leiter und Schild
 lin(-66,-52,-78,4,HO[6],4);lin(-46,-50,-58,6,HO[5],4);for(i=0;i<4;i++)brett(-68-i*2.4,-42+i*12,-48-i*2.4,-41+i*12,4,HO,{v:.7,k:i});
 var p=r(4,-75);bsch(76,29,[t('keller1'),t('keller2')],W+.02,4,HO,p[0]+20,p[1]-3);p=r(92,-100);lin(p[0]-10,p[1]-14,p[0]+6,p[1]-16,C.eisen[4],2);lin(p[0]+4,p[1]-14,p[0]+4,p[1]-4,C.eisen[4]);kas(p[0]-1,p[1]-4,11,14,C.eisen[2]);kas(p[0]+1,p[1]-2,7,9,F?C.feuer[4]:C.torf[1])}
// Das Boot heißt Trockenübung: Bug oben, Heck längst unten
function boot(){var W=-.2,x,y,i;ast(24,-24,44,-104,9,HO,3);brett(6,-84,76,-98,5,HO,{rund:1});for(x=0;x<44;x++){var h=30+rau(x/6,1,3)*22-(x>30?(x-30)*1.2:0);for(y=0;y<h;y++)if(rau(x/6,y/6,8)>.22)Q(22+x-y*.2,-86-x*.2+y,x>14&&x<26?C.rot:C.weiss,.56+sin(x*.4+y*.05)*.2-y*.004)}
 for(y=-80;y<8;y++)for(x=-110;x<110;x++){var u=x*cos(W)+y*sin(W)-2,v=-x*sin(W)+y*cos(W)+8,q=u/98;if(abs(q)>1)continue;var o=-24-pow(abs(q),2.4)*17,m=-24+sqrt(1-q*q)*10-pow(abs(q),2.4)*17,k=24*sqrt(1-pow(abs(q),2.6))-12*q*q;if(v<o-sqrt(1-q*q)*7||v>k)continue;
   if(v<m){var ra=v<o-sqrt(1-q*q)*7+3;Q(x,y,ra?HO:C.torf,ra?.7:.12+((u+200)%34<7&&v>o-3?.42:0),x,y)}else{var pl=(v-m)/8.5,z=pl-flo(pl);Q(x,y,HO,.56-(z>.84?.3:0)+(z<.14?.16:0)-flo(pl)*.05-q*.06+(rau(u/22,flo(pl)*3,5)-.5)*.34+(v<m+4?.18:0),x,y)}}
 for(i=0;i<9;i++)klu(-60+i*13,-2-hs(i,1,3)*8-i*2,6,4,C.moos,{v:.44,k:i,rau:.3});klu(-52,-8,12,7,C.torf,{v:.05,rau:.4,k:3});text(t('boot'),36,-27,1,C.weiss[5],-.2,C.torf[0]);lin(78,-42,104,-10,C.seil[4],2)}
function stumpf(zwei){var r=RI(),i,x,y;wurzelfuss(r,24,5);for(y=-40;y<8;y++)for(x=-34;x<35;x++){var W=25+(y>-10?(y+10)*.5:0)+sin(x)*.6;if(abs(x)>W||y>3+hs(x>>2,1,2)*5)continue;Q(x,y,y>-18&&rau(x/8,y/8,6)>.5?C.moos:r,.54-x*.008+(rau(x/3.6,y/26,4)-.5)*.6)}for(y=-9;y<10;y++)for(x=-25;x<26;x++){var q=x*x/625+y*y/80;if(q<1)Q(x,y-40,HO,.72-(sin(sqrt(q)*15)>.5?.2:0)-(q>.86?.2:0)+(rau(x/6,y/3,3)-.5)*.2)}
 if(zwei){klu(-4,-46,14,5,C.stroh,{v:.5,rau:.1});for(i=0;i<5;i++){lin(-10+i*5,-46,-11+i*6,-58-(i%2)*7,C.weiss[3],2);klu(-11+i*6,-60-(i%2)*7,5,3.4,nacht?C.irr:C.gruetze,{v:.7,rau:.05})}for(i=0;i<3;i++)klu(24,-12-i*9,9,3,C.stroh,{v:.6,k:i,rau:.1});return}
 stiefel(-9,-40,-1);stiefel(9,-38,1);bsch(84,15,[t('stiefel')],.05,3,HO,2,-20)}
// Nur der Schornstein schaut noch heraus, daneben der First. Es raucht
function kamin(){var i,j,x,y;for(i=0;i<26;i++)brett(-62+i*3.4,-15-i*.5+hs(i,1,3)*3,-70+i*4,8+hs(i,2,3)*3,4.6,i%7===3?C.moos:HO,{v:.34+hs(i,3,3)*.3,k:i});brett(-66,-14,22,-28,6,HO,{v:.6,zack:4});
 for(y=-86;y<9;y++)for(x=-21;x<22;x++){var m=20-y*.12,ze=flo((y+100)/8),v=x+(ze&1)*8+60,fu=(y+100)%8<1.5||v%16<1.5;Q(m+x,y,fu?C.stein:y>-20&&rau(x/7,y/7,3)>.46?C.moos:C.ziegel,(fu?.24:.5+(hs(flo(v/16),ze,4)-.5)*.4)-x*.012+(rau(x/3,y/3,5)-.5)*.14,x,y)}brett(3,-88,57,-88,11,C.stein,{v:.62,zack:3});klu(24,-96,11,9,C.ziegel,{rau:.03,v:.5,unten:-90});klu(24,-103,9,3,C.torf,{v:.04,rau:0});
 bsch(66,15,[t('kamin')],-.08,5,HO,24,-58);lin(-40,-20,-44,-58,C.eisen[4],2);lin(-56,-50,-30,-54,C.eisen[5],2);lin(-30,-54,-36,-59,C.eisen[5],2);lin(-30,-54,-35,-49,C.eisen[5],2);text(t('nord'),-58,-63,1,C.eisen[6])}
// Der Stadtgründer, bis zur Brust gegründet
function gruender(){var M=C.marmor,i,x,y;brett(22,-30,46,-78,15,M,{rund:1,k:3,v:.6,w2:11});brett(46,-78,70,-100,9,M,{rund:1,v:.66,w2:7});klu(72,-103,6,6,M,{rau:.05,v:.7});brett(74,-105,88,-111,4,M,{rund:1,v:.75});
 for(y=-44;y<9;y++)for(x=-42;x<43;x++){var W=y<-26?20+(y+44)*1.1:39-(y+26)*.1;if(abs(x)>W)continue;var f=sin((x+y*.6)*.32);Q(x-4,y,y>-6&&rau(x/8,y/6,2)>.4?C.moos:M,.6-x*.006+(x>-26?f*.16:0)+(rau(x/7,y/8,4)-.5)*.2)}kas(-10,-54,13,14,M[2]);klu(-4,-70,15,19,M,{rau:.02,v:.62,korn:.14});
 for(i=0;i<13;i++)klu(-19+i*2.5,-81-sin(i/12*3.14)*8,4,3,i%4===1?C.moos:M,{v:.55,k:i,rau:.1});kas(-13,-75,7,2,M[1]);kas(0,-75,7,2,M[1]);kas(-12,-72,5,3,M[5]);kas(1,-72,5,3,M[5]);kas(-12,-71,5,1,M[0]);kas(1,-71,5,1,M[0]);kas(-4,-73,3,10,M[6]);kas(-1,-71,2,9,M[2]);kas(-5,-62,6,1,M[1]);kas(-9,-58,11,2,M[0]);kas(-7,-55,7,1,M[2]);lin(-16,-80,-9,-58,M[1]);kas(-15,-66,4,14,C.moos[2]);
 klu(-36,3,16,6,C.schlamm,{v:.4,k:3});klu(30,5,20,6,C.schlamm,{v:.42,k:4});bsch(96,30,[t('gruender1'),t('gruender2')],-.05,5,HO,-6,-24)}

// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function misch(c,z,f){var g=1-f;return pack((c&255)*g+(z&255)*f,(c>>8&255)*g+(z>>8&255)*f,(c>>16&255)*g+(z>>16&255)*f)}
// Schwarzes Wasser: waagrechte Spiegelstreifen, stellenweise Ölschlieren in Ringen
function wasserfarbe(x,y,n){var w=rau(x/64,y/6,71),g=rau(x/21,y/2.4,72),c=T(C.wasser,.27+w*.4+(g>.7?.18:0)-mi(.14,n/200),x,y),o=rau(x/170,y/46,74);if(o>.5){var r=rau(x/58,y/17,73)*7+rau(x/19,y/7,75)*.8,e=r-flo(r);if(e<.3)c=misch(c,OEL[flo(r)&3],.75*(1-abs(e-.15)/.15)*mi(1,(o-.5)*8))}if(abend&&w>.62)c=misch(c,hex('d8793a'),mi(.6,(w-.62)*3));return c}
var EIS=R('2f4650 43606b 5b7a84 77979f 95b1b6 b4c9cb');
var ART;      // Bodenart je 2er-Punkt: 1 Moos, 2 Torf, 3 Entengrütze, 4 Seggen, 5 Damm und Weg, 6 Schlamm, 7 Pflaster, 8 rotes Schwingmoos, 9 Wasser, 10 dürres Schilf, 11 Schilfmatte
function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
function nassBei(x,y){var q=artBei(x,y);return q===9||q===3}
// Ein Knüppel: Schatten, runder Stamm, helle Schnittfläche
function knueppel(ax,ay,bx,by,w,k){strecke(ax,ay+w*.55,bx+2,by+w*.55,w,(x,y)=>{ton(x,y,.55)});brett(ax,ay,bx,by,w,HO,{rund:1,rinde:1,k:k,v:.38+hs(k,1,7)*.16,zack:3});if(w>5)klu(bx,by,2,w*.42,HO,{v:.8,rau:.05,k:k});if(hs(k,2,7)<.3){var q=.2+hs(k,3,7)*.5;for(var i=0;i<16;i++)P(ax+(bx-ax)*q+i,ay+(by-ay)*q-w*.3+hs(i,k,1)*3,C.moos[3+(i&1)])}for(var X=mi(ax,bx);X<ma(ax,bx);X+=6){var j=(run(ay+(by-ay)*(X-ax)/(bx-ax||1))-OY)>>1;for(var o=0;o<3;o++)if(j>=0&&j<GH&&X>=0&&X<2078)ART[j*GB+(X+o*2>>1)]=5}}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(300,130,4),n5=R2(170,76,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(230,120,8),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),ti=netz(L.tief),da=netz((x,y)=>{return H.lauf?999:y<700?abs(x-L.pfad(y))/mi(1,.42+(y-200)/420):y>930?abs(x-L.unten(y)):999}),lf=netz((x,y)=>{return H.lauf?H.lauf.rand(x,y):999}),nass=b.wasser||H.lauf&&H.lauf.fluss;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*7+n7(i,j)*2.6+hs(i,j,4)*.8;
 for(n=0;n<900;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*7,z()*.8-.4,(z()<.5?1:-1.2)*(1+z()*1.6),.2)}
 // Eine kurze Geschichte in Stiefelabdrücken: Sie werden tiefer. Am Ende schwimmt ein Hut
 L.hut=null;L.tu.slice(1).forEach(T=>{if(L.hut||L.some(o=>{return o.r&&(o.art==='huette'||o.art==='boot')&&hyp(o.x-T[0],o.y-T[1])<60}))return;var s=T[0]<1040?1:-1,x0=T[0]+s*(T[2]-14),k=0;for(i=0;i<18;i++)if(L.nah(x0+s*i*20,T[1]-i,16)||!L.trocken(x0+s*i*20,T[1],20)||L.some(o=>{return hyp(o.x-x0-s*i*20,o.y-T[1])<o.r+20}))k=1;if(k)return;L.hut=[T[0]+s*T[2]*.3,T[1]];for(i=0;i<18;i++){var e=1-i/18;druck(x0+s*i*20,T[1]-i+(i%2?7:-7),10+e*3,5+e*2,0,2.4+e*5,1.2);druck(x0+s*(i*20+13),T[1]-i+(i%2?7:-7),5,4.4+e*2,0,2.4+e*5,.8)}});
 var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:4+rau(i/38,1,b.seed%83)*22+rau(i/7,2,3)*7;
 var schnee=b.schnee,br=b.strasse===2?37:24,DU=abend?hex('d08a58'):nacht?hex('7d92a0'):hex('c3c9a6');o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   v=.5+d*.05+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.12-ma(0,mi(.12,(k-.8)*.2)),w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),dd=da(i,j)+fr*26,
   rand=k>.8?mi(26,(n4(i,j)-.6)*230+(k-.8)*26):-99,wa=ma(ti(i,j)+(n3(i,j)-.5)*16,mi(rand,(lf(i,j)-26)*.5,(abs(dd)-46)*.6))+fr*14;
  if(j<20&&y<OY+KA[i]){ART[o]=9;continue}
  if(nn>fr*18){art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.schlamm[4]}
  else if(w<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14,le=hs(spa,ze,9);c=le<.08?wasserfarbe(x,y,20):fx<2||fy<2?C.moos[1+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
   else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(C.schlamm,v+.12-(sr<4?.2:0)+(sr>4&&sr<7?.1:0),x,y)}}
  else if(wa>0){var gz=n5(i,j)*.7+n2(i,j)*.3+fr*.35+(ti(i,j)>-6?.02:.06);art=gz>.545?3:9;if(art===9)c=wasserfarbe(x,y,wa*4);else if(schnee){q=abs(rau(x/34,y/13,43)-.5);c=q<.018?C.schnee[6]:T(EIS,.55+(rau(x/50,y/9,44)-.5)*.7-(gz<.56?.25:0),x,y)}else c=T(C.gruetze,.5+(n1(i,j)-.5)*.3+(dr(x,y,5,3,38)-.5)*.35-(gz<.56?.22:0)-(rau(x/26,y/7,39)>.76?.2:0),x,y)}
  else if(wa>-9+fr*16){art=6;c=T(C.schlamm,v-.1+wa*.004+(rau(x/11,y/3,40)>.74?.3:0),x,y)}
  else{var hg=n4(i,j)*.34+n5(i,j)*.3+n2(i,j)*.24+fr*.34-(k<.8?(.8-k)*.2:0),mk=k*.9+(n2(i,j)-.5)*.34+fr*.24,ro=n8(i,j)*.7+n2(i,j)*.24+fr*.4;
   if(mk<.42){art=11;c=mk<.24+(n5(i,j)-.5)*.2?T(C.torf,v+.2+(dr(x,y,12,6,41)-.5)*.16,x,y):T(C.matte,v-.06+(rau((x+y*2.2)/4,(y-x*.3)/16,42)-.5)*.28+(mk>.4?-.1:0),x,y)}
   else if(dd<30&&(y<700||y>930)){art=2;c=T(C.torf,v-.06,x,y)}
   else if(ro>.6&&k>.5){art=8;c=T(ro<.62&&h>.4?C.moos:C.rotmoos,v-.06+(dr(x,y,6,5,37)-.5)*.4,x,y)}
   else if(hg>.47){art=4;c=T(C.seg,v-.06+(dr(x,y,3.2,8,37)-.5)*.42,x,y)}
   else if(ro<.31&&k>.45){art=10;c=T(C.reet,v-.08+(dr(x,y,3,11,38)-.5)*.4,x,y)}
   else if(hg>.4){art=1;c=T(C.moos,v+(dr(x,y,8,6,39)-.5)*.34-(hg<.41?.14:0),x,y)}
   else{art=2;c=T(C.torf,v+.05+(dr(x,y,7,4,38)-.5)*.26,x,y)}
   if(schnee&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(dd<30||mk<.42?.5:.25)){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(dd<30||mk<.42?.5:.25);c=T(C.schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1?.12:0)-(q<.035?.2:0),x,y);art=0}}
  if(j<54&&art!==9)c=misch(c,DU,(1-j/54)*(.3+n4(i,j)*.4)*(nacht?.5:1));
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 // Uferkante: oben dunkle Böschung über dem Wasser, unten ein heller nasser Saum
 for(j=5;j<GH-1;j++)for(i=0;i<GB;i++){o=j*GB+i;q=ART[o];if(q!==9&&q!==3)continue;for(n=1;n<5;n++){a=ART[o-n*GB];if(a&&a!==9&&a!==3){x=i*2;y=j*2;for(var e=0;e<4;e++)Z.d[(y+(e>>1))*2080+x+(e&1)]=n<4?C.torf[n<2?2:n<3?1:0]:hell(Z.d[(y+(e>>1))*2080+x+(e&1)],.62);break}}a=ART[o+GB];if(a&&a!==9&&a!==3){a=(j*2+2)*2080+i*2;Z.d[a]=Z.d[a+1]=C.schlamm[6]}}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 for(n=0;n<16000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.87:1.11);
 // Entengrütze im feinsten Punkt, Seerosen, treibende Blätter
 for(n=0;n<60000;n++){x=flo(z()*2080);y=flo(OY+z()*1246);q=artBei(x,y);if(q===3&&!schnee)kas(x,y,2,1+(n&1),C.gruetze[1+(z()*5.4|0)]);else if(q===9&&!schnee&&(artBei(x+12,y)===3||artBei(x-12,y)===3||z()<.02))kas(x,y,2,1,C.gruetze[2+(n&3)])}
 for(n=0;n<360;n++){x=z()*2080;y=OY+30+z()*1200;if(artBei(x,y)!==9||artBei(x+12,y+3)!==9||artBei(x-12,y-3)!==9||nass&&H.nass(x,y)>90&&n%4)continue;i=5+z()*7;a=z()*6;for(j=-i*.45;j<=i*.45;j++)for(e=-i;e<=i;e++){q=e*e/i/i+j*j/(i*i*.2);if(q>1||abs(Math.atan2(j*2.2,e)-(a>3.14?a-6.28:a))<.34)continue;if(q>.7&&j>0)ton(x+e,y+j+2,.5);Q(x+e,y+j,C.moos,.56-e/i*.12-j/i*.3-(q>.74?.16:0))}if(n%5===0&&!nacht){klu(x,y-3,4,3,C.weiss,{v:.75,rau:.2,korn:.1});kas(x,y-4,2,2,C.stroh[4])}}
 // Knüppeldamm: von hinten zur Mitte, unten hinaus. Dort, wo man ihn braucht, fehlt er. Auf dem Weg nur stückweise
 if(H.lauf){var W=H.lauf,sl=160+z()*120;while(sl<W.laenge-120){var len=110+z()*90;for(a=0;a<len;a+=10*W.fern(q=W.punkt(sl+a).y)){var p=W.punkt(sl+a),w2=p.halb*(.8+z()*.22);n++;if(z()<.09||W.nass(p.x,p.y)>-90||W.quer&&hyp(W.quer[0]-p.x,W.quer[1]-p.y)<190)continue;var nx=-p.ry,ny=p.rx,sg=nx<0?-1:1;if(p.y<236)continue;q=(z()-.5)*5;knueppel(p.x-nx*w2*sg+q,p.y-ny*w2*sg,p.x+nx*w2*sg+q,p.y+ny*w2*sg+(z()-.5)*5,9*W.fern(p.y),n)}sl+=len+190+z()*220}}
 else for(e=0;e<2;e++){y=e?958:226;var ende=e?1290:680,luecke=0;while(y<ende){n++;q=e?1:mi(1,.42+(y-200)/420);x=e?L.unten(y):L.pfad(y);if(luecke>0)luecke--;else if(z()<.07)luecke=2+z()*4|0;var auf=b.strasse&&abs(y-H.wegY(x))<br+4;if(!luecke&&!auf&&L.trocken(x,y,10)&&artBei(x,y)!==0||z()<.12&&!auf){var hl=(38+z()*9)*q,sch=(z()-.5)*(z()<.1?26:6)*q;knueppel(x-hl+(z()-.5)*8,y-sch,x+hl,y+sch,9*q,n)}y+=9.4*q}}
 for(n=0;n<900;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q!==2&&q!==6&&!(q===1&&n%3===0)&&!(q===11&&n%5===0))continue;i=1.2+z()*z()*(li(x>>1,(y-OY)>>1)<.55?1.6:4.2);for(j=0;j<i;j++)ton(x+i*.4+j,y+i*.6+1,.7);klu(x,y,i,i*.7,n%3?C.stein:C.torf,{rau:.18,v:.6,korn:.1,k:n,moos:n%4?0:.6})}
 // Seggen und Schilfhalme, von hinten nach vorn, in Büscheln, die nach allen Seiten überhängen
 var GR=[];for(n=0;n<15000;n++){x=z()*2080;y=OY+z()*1248;q=artBei(x,y);if(y<212||!(q===4||q===1&&z()<.2||q===10&&z()<.7||q===2&&z()<.05||q===8&&z()<.16||q===6&&z()<.3||q===9&&z()<.012||q===0&&z()<.12||q===11&&z()<.03))continue;GR.push([x,y,q,z()])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{x=p[0];y=p[1];var mitte=ma(0,1-li(x>>1,(y-OY)>>1)),fe=mi(1,.5+(y-200)/600),hb=(p[2]===4?11+p[3]*13:p[2]===10||p[2]===6?12+p[3]*14:5+p[3]*6)*(1-mitte*.6)*fe,gz=p[2]===10||p[2]!==4&&p[3]<.3?C.reet:schnee&&p[3]<.4?C.schnee:C.seg,m=p[2]===4?7:5,hu=(rau(x/60,y/30,82)-.5)*2.6;if(p[2]===9)kas(x-5,y+1,12,1,C.wasser[6]);
  for(i=0;i<m;i++){var ne=(i-(m-1)/2)*.2+(rau(x/150,y/60,81)-.5)*.3,l=hb*(.65+hs(i,x|0,83)*.5);for(var s=0;s<l;s++){q=s/l;P(x+i*1.6+ne*s*(.3+q),y-s*(1-q*abs(ne)*.5),gz[ma(0,mi(6,run(.5+q*4.2+hu*q+(i&1)*.6)))])}}ton(x+4,y+1,.7);ton(x+6,y+1,.75)});
 // Moospolster, Sonnentau, Reisig
 for(n=0;n<420;n++){x=z()*2080;y=230+z()*1200;q=artBei(x,y);if(q===1&&n%2||q===8&&n%3)klu(x,y,5+z()*9,3+z()*4,q===8?C.rotmoos:C.moos,{k:n,v:.6,korn:.5});else if(q===2||q===10||q===1){var a1=z()*3.14,l1=8+z()*16;for(i=0;i<l1;i++){ton(x+cos(a1)*i+1,y+sin(a1)*i*.6+2,.7);P(x+cos(a1)*i,y+sin(a1)*i*.6,C.weide[i%5?5:3])}}}
 // Kante zum Horizont: Schilf im Dunst
 if(KA[GB>>1])for(x=0;x<2080;x+=2+z()*4){if(!H.lauf&&abs(x-L.pfad(210))<22)continue;y=OY+KA[x>>1]+4;n=8+rau(x/40,3,5)*22+z()*8;for(j=0;j<n;j++)P(x+j*.08*(z()<.5?1:.6),y-j,misch(C.reet[mi(6,1+(j>>2))],DU,nacht?.1:.35));if(n>27)kas(x+1,y-n,2,6,C.leder[2])}
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}

// Ferne: Dunst in Schichten, tote Bäume, ein Aquädukt, das Bogen für Bogen untergeht
function baum(x,y,h,c,k){var n=(hs(k,1,3)-.5)*h*.24,i;for(i=0;i<h;i++)kas(x+n*i/h,y-i,1+(h-i)*.045,1,c);for(i=0;i<7;i++){var q=.35+i*.09,s=i%2?1:-1,l=h*(.12+hs(k,i,4)*.22);lin(x+n*q,y-h*q,x+n*q+s*l,y-h*q-l*.55,c);lin(x+n*q+s*l,y-h*q-l*.55,x+n*q+s*l*1.35,y-h*q-l*.2,c)}}
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,j,q,m=LA.blick,HZ=138,sm=m<1040?1:-1,see=b.wasser===1;Z=puffer(0,0,2080,N);
 var HI=abend?R('4a3040 6f3f42 9c5540 c87440 e59a50 f5c070 ffdf9a'):nacht?R('101a28 172534 20333f 2c444c 3b585a'):R('8b9a86 9caa90 adb99a bfc8a6 d0d6b2 e0e3c0'),SI=abend?['b5704a','8f5040','66383a','402630']:nacht?['32484f','263a42','1b2c35','121f28']:['a9b395','8d9a80','6f7e6a','505f52'];SI=SI.map(hex);
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){var c;if(y<HZ){var w=rau(x/260,y/13,s+3);c=T(HI,.08+y/HZ*.8+(w-.5)*.34,x,y);if(nacht&&y<70&&hs(x,y,s)>.997)c=hex('dfeaf0')}else{q=(y-HZ)/(N-HZ);var f=rau(x/(70+q*60),y/(1.5+q*5),71)+(rau(x/12,y/(1+q*2),72)-.5)*.5;c=misch(T(C.wasser,.3+f*.5,x,y),HI[HI.length-2],ma(0,.75-q*.8))}Z.d[y*2080+x]=Z.d[y*2080+x+1]=c}
 // Sonne ohne Lust, nachts der Mond
 var sx=m-sm*250,sy=abend?96:46,R0=abend?34:nacht?22:20;for(y=-90;y<91;y++)for(x=-90;x<91;x++){var r2=hyp(x,y);if(sy+y<0||sy+y>=HZ)continue;if(r2<R0)P(sx+x,sy+y,abend?hex((y+40)%11<2&&y>0?'f0a860':'ffe0a0'):nacht?hex(rau(x/7+9,y/7,3)>.62?'cdd6cc':'eef3e4'):hex('f3f3da'));else if(r2<R0+40&&(hs(x>>1,y>>1,4)-.5)*.5+(r2-R0)/40<.36)P(sx+x,sy+y,misch(Z.d[(sy+y)*2080+flo(sx+x)]||0,hex(abend?'ffc878':'f0f2d8'),nacht?.18:.4))}
 function band(n,ho,k){for(var x=0;x<2080;x++){var o=ho*(.4+rau(x/46,n,s+k)*.9)+rau(x/7,n,k)*6;for(y=0;y<o;y++)P(x,HZ+2-y,SI[n])}for(x=10;x<2080;x+=30+hs(x,n,k)*70-n*6)if(abs(x-m)>50+n*26)baum(x,HZ+4+n*5,34+n*20+hs(x,n,k+1)*30,SI[n],x|0)}
 band(0,17,5);
 // Aquädukt: jeder Pfeiler tiefer als der vorige
 var ax=m+sm*120,AC=misch(SI[1],hex(abend?'7a3c34':nacht?'4a6468':'6f7c6a'),nacht?.6:.7);for(i=0;i<13;i++){var X=ax+sm*i*56,ab=pow(i,1.75)*1.05+(hs(i,s,5)-.5)*2,kip=ab*.0025*sm;for(y=0;y<92;y++)for(x=0;x<56;x++){var Y=HZ-92+y+ab+x*sm*kip*(i>7?3:1);if(Y>HZ+4)continue;var u=(x-28)/19,bo=y>38?1:y>18?sqrt(ma(0,1-pow((38-y)/20,2))):0,kl=(x%19-9)/7;if(y<15?y>4&&y<13&&abs(kl)<1&&(y-13)*(y-13)/81+kl*kl<1:abs(u)<bo)continue;if(i===6&&y<16&&x>20)continue;P(X+x,Y,hell(AC,(y===0||y===15?1.14:1)-(x>46?.16:0)+(hs(x>>2,y>>1,s)-.5)*.12))}}
 band(1,9,6);
 for(y=HZ-34;y<HZ+22;y++)for(x=0;x<2080;x++){q=(rau(x/190,y/15,s+9)-.42)*1.7*(1-abs(y-HZ+4)/32);if(q>0)P(x,y,misch(Z.d[y*2080+x],HI[HI.length-1],mi(.8,q)))}
 band(2,3,7);
 // Schilfinseln und Pfähle im Wasser davor
 for(i=0;i<46;i++){x=hs(i,s,8)*2080;q=hs(i,s,9);y=HZ+16+q*62;if(abs(x-m)<40+q*50)continue;if(i%4===3){for(j=0;j<4;j++)kas(x+j*13,y-12-hs(i,j,2)*8,2+q*2,18,SI[3]);continue}for(j=0;j<34+q*40;j++){var X1=x+(hs(j,i,1)-.5)*(60+q*70),l=5+hs(j,i,2)*(9+q*16);lin(X1,y,X1+(hs(j,i,3)-.5)*5,y-l,misch(C.reet[1+(j%4)],SI[2],.5-q*.4));if(j%7===0)kas(X1,y-l-2,2,4,C.leder[2])}}
 if(see)for(y=186;y<N;y++)for(x=0;x<2080;x++)P(x,y,wasserfarbe(x,y,(y-170)*2));
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function schaedel(x,y,k){klu(x,y-8,8,8,KN,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,KN[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function pfahl(x,y,h,k){brett(x,y+4,x+(hs(k,1,2)-.5)*5,y-h,5,HO,{rund:1,k:k,v:.5})}
function blatt(x,y,r){for(var j=-r*.42;j<=r*.42;j++)for(var i=-r;i<=r;i++){var q=i*i/r/r+j*j/(r*r*.18);if(q<1&&!(i>0&&abs(j)<i*.16))Q(x+i,y+j,C.moos,.66-i/r*.12-j/r*.4-(q>.75?.18:0))}}
function rohr(k,h){for(var i=0;i<17;i++){var x=-20+i*2.5,l=h*(.55+hs(i,k,1)*.5),n=(i-8)*.018+(hs(i,k,3)-.5)*.1,kol=i%3===1;for(var s=0;s<l;s++){var q=s/l;kas(x*.7+n*s*(.5+q),-s+2+(i%3),kol?2:q<.5?3:2,1,T(kol?C.reet:C.seg,.12+q*.66+(hs(i,k,2)-.5)*.2,i,s))}if(kol){x=x*.7+n*l*1.5;for(s=0;s<17;s++)kas(x-1,-l-10+s,5,1,T(C.leder,.62-s*.012,i,s));kas(x+1,-l-17,1,7,C.reet[5])}else if(l>h*.7)for(s=0;s<13;s++)P(x*.7+n*l*1.5+s*(n<0?-.7:.7),-l+2+s*s*.09,C.seg[4])}}
function helm(x,y,u,k){if(y-10>u)return;klu(x,y-6,9,9,C.eisen,{rau:.03,v:.6,unten:u,k:k});if(y-2<u)kas(x-10,y-3,20,ma(1,mi(3,u-y+3)),C.bronze[5]);if(k%3)for(var i=0;i<9;i++)kas(x-1+(i>>2),y-20+i*.6-(k&1),3,mi(8,u-y+20),C.rot[2+(i%3)])}
var K={
 // immer da
 schild:[190,124,()=>{pfahl(-52,8,84,2);pfahl(54,8,72,3);tafel(-2,-88,58,38,1,.1,7);lin(-2,-84,-2,-60,FARBE,5);for(var i=0;i<9;i++)kas(-2-9+i,-66+i,(9-i)*2,1,FARBE);tafel(0,-28,158,36,1,.1,3);text(t('schild'),0,-19,2,TINTE,.1);for(i=0;i<9;i++)klu(-70+i*17,2-hs(i,1,3)*3+(i-4)*1.6,7,4,C.moos,{k:i,v:.5,rau:.3})},[0,0],1],
 kolonne:[210,110,()=>{brett(88,6,82,-78,4,HO,{rund:1,v:.6});klu(82,-84,6,5,C.bronze,{v:.7,rau:.03});brett(66,-66,98,-68,4,C.bronze,{v:.6});brett(82,-65,82,-38,28,C.rot,{v:.5,zack:7});text(t('legion'),82,-56,1,C.bronze[7]);for(var j=0;j<2;j++)for(var i=0;i<6;i++){var x=58-i*24-j*10,y=-12+j*13+i*1.7;helm(x,y+i*1.3,-6+j*13,i+j*2);if(i&&i<5&&(i+j)%2===0){lin(x+13,y+6,x+15,y-34+i*7,HO[6],2);kas(x+14,y-43+i*7,3,9,C.eisen[6])}}},[0,0],1],
 umfrage:[150,86,()=>{pfahl(-34,2,40,2);pfahl(26,2,40,3);tafel(-4,-62,84,42,2,-.03,5);text(t('frage'),-4,-56,1,TINTE,-.03);text(t('ja'),-20,-35,1,TINTE,-.03);for(var i=0;i<4;i++)lin(6+i*5,-34,5+i*5,-26,FARBE);[[-58,0],[46,-2],[60,6],[-46,9]].forEach((p,i)=>{hut(p[0],p[1],i%2?C.leder:C.stroh,i)})},[50,8]],
 grab:[110,84,()=>{for(var y=-64;y<8;y++)for(var x=-34;x<35;x++){var X=x+y*.14;if(y>-46?abs(X)<30:X*X/900+pow((y+46)/16,2)<1)Q(x,y,rau(x/9,y/9,6)>.68||y>-6?C.moos:C.stein,.6-x*.005+(y<-56?.12:0)+(rau(x/8,y/7,4)-.5)*.3)}[t('grab1'),t('grab2'),t('grab3')].forEach((s,i)=>{text(s,6-i*1.8,-49+i*14,1,i===1?FARBE:C.stein[0],.12,C.stein[7])});klu(-34,5,15,5,C.schlamm,{v:.5});klu(26,6,18,5,C.schlamm,{v:.46,k:2})},[40,7]],
 pegel:[110,116,()=>{brett(0,6,3,-92,9,HO,{rund:1,k:3,v:.5});[t('tief1'),t('tief2'),t('tief3'),t('tief4')].forEach((s,i)=>{brett(-2,-10-i*21,52,-12-i*21,13,HO,{v:.66,k:i,zack:3});text(s,27,-16-i*21,1,i===3?FARBE:TINTE,-.04);kas(-6,-10-i*21,8,2,C.weiss[4])});hut(3,-93,C.stroh,2)},[0,0],1],
 bad:[150,84,()=>{klu(-14,-12,34,18,HO,{rau:.02,v:.48,unten:5,oben:-14});for(var i=0;i<9;i++)lin(-46+i*8,-13,-43+i*7.2,3,HO[1]);kas(-47,-5,66,3,C.eisen[4]);klu(-14,-15,33,9,C.schlamm,{rau:.03,v:.42});klu(-20,-16,6,3,C.schlamm,{v:.8,rau:0});klu(-3,-18,4,3,C.schlamm,{v:.8,rau:0});brett(8,-20,26,-15,12,C.weiss,{v:.66});kas(12,-21,3,11,C.rot[3]);lin(-40,-18,-52,-38,HO[5],3);klu(-53,-41,5,4,C.stroh,{v:.6});bsch(82,29,[t('bad1'),t('bad2')],.03,5,HO,28,-60);pfahl(58,0,34,4)},[46,7]],
 laterne:[120,112,()=>{brett(-20,6,-14,-92,7,HO,{rund:1,rinde:1,k:4,v:.5});brett(-16,-86,14,-92,5,HO,{rund:1,v:.6});lin(12,-90,12,-80,C.eisen[4],2);lin(12,-80,8,-76,C.eisen[5],2);bsch(82,29,[t('lampe1'),t('lampe2')],.04,7,HO,2,-60);halme(-20,8,16,3)},[20,6]],
 // wechselnd
 hand:[80,70,()=>{lin(-3,6,-2,-30,KN[4],3);lin(3,6,3,-30,KN[5],3);klu(0,-37,8,8,KN,{v:.7,rau:.1});for(var i=0;i<4;i++)brett(-1,-42+i*4,10,-41+i*4,4,KN,{rund:1,v:.6,k:i});brett(-4,-40,-5,-56,4,KN,{rund:1,v:.75});bsch(38,15,[t('hand')],.06,2,HO,18,-26)},[0,0],1],
 krone:[110,62,()=>{blatt(-14,-2,32);klu(-14,-7,14,7,C.rot,{rau:.03,v:.4});for(var x=-13;x<14;x++){var o=abs((x+13)%9-4)*2.2;kas(-14+x,-22+o,1,14-o,T(C.bronze,.72-x*.014+(x%9<2?.1:0),x,1))}[-13,-4,5,13].forEach((x,i)=>{klu(-14+x,-24,2.4,2.4,i%2?C.rot:C.irr,{rau:0,v:.7})});bsch(64,29,[t('kuss1'),t('kuss2')],-.03,4,HO,22,-46);pfahl(44,2,20,3)},[0,0],1],
 ochse:[130,60,()=>{brett(-44,-16,44,-20,9,HO,{rund:1,v:.56,k:3});[-1,1].forEach(s=>{for(var i=0;i<26;i++)kas(s*(14+i*.9)-2,-8-i*(.4+i*.034),6-(i>>2),4,T(KN,.8-i*.018,i,2));lin(s*36,-16,s*36,3,C.leder[3],3)});klu(0,-5,16,8,C.schlamm,{v:.4,rau:.2});bsch(54,15,[t('ochse')],-.03,4,HO,0,-46);lin(-20,-32,-18,-18,C.seil[3]);lin(20,-33,20,-20,C.seil[3])},[0,0],1],
 eimer:[130,66,()=>{klu(-34,-10,13,15,HO,{rau:.02,v:.52,unten:4,oben:-18});kas(-47,-8,26,2,C.eisen[5]);klu(-34,-18,12,4,C.torf,{v:.06,rau:0});klu(-30,-1,4,4,UM?C.torf:0,{v:0,rau:.1});for(var i=0;i<12;i++)P(-28+i*.6,3+i*.3,C.wasser[6]);lin(-10,4,-4,-46,HO[6],3);kas(-10,-52,14,4,HO[5]);bsch(72,29,[t('drain1'),t('drain2')],-.03,3,HO,24,-36);pfahl(24,2,10,3)},[44,7]],
 egel:[100,52,()=>{for(var x=-22;x<10;x++)for(var y=-8;y<9;y++)if(y*y<60-(x>4?(x-4)*8:0))Q(x-10,y-5,C.wasser,.74-y*.03-(abs(y)>6?.3:0)+(y===-4?.2:0));kas(-34,-11,3,12,HO[6]);klu(8,3,6,3,HO,{v:.7});brett(-28,-6,-12,-6,8,C.weiss,{v:.7});bsch(68,29,[t('egel1'),t('egel2')],.04,3,HO,12,-42);pfahl(30,2,16,4)},[36,6]],
 butter:[130,64,()=>{klu(-30,-13,17,20,HO,{rau:.02,v:.5,unten:5,oben:-26});kas(-47,-20,34,3,C.eisen[4]);kas(-47,-4,34,3,C.eisen[4]);klu(-30,-26,15,5,C.stroh,{rau:.05,v:.8});klu(-26,-29,7,4,C.stroh,{v:.9,rau:.1});lin(-22,-28,-8,-42,C.eisen[6],2);bsch(86,42,[t('butter1'),t('butter2'),t('butter3')],-.02,6,HO,20,-46);pfahl(44,2,8,3)},[44,7]],
 parzelle:[160,58,()=>{[[-60,-12],[56,-14],[66,-1],[-68,-1]].forEach((p,i,A)=>{pfahl(p[0],p[1],22,i);var q=A[(i+1)%4];for(var s=0;s<=60;s++){var e=s/60;P(p[0]+(q[0]-p[0])*e,p[1]-17+(q[1]-p[1])*e+sin(e*3.14)*5,C.seil[4]);P(p[0]+(q[0]-p[0])*e,p[1]-16+(q[1]-p[1])*e+sin(e*3.14)*5,C.seil[2])}});bsch(92,29,[t('land1'),t('land2')],.06,3,HO,0,-40)},[0,0],1],
 ente:[80,50,()=>{klu(-4,-6,19,9,HO,{rau:.03,v:.6,unten:0});klu(14,-18,7,7,C.moos,{rau:.03,v:.5});kas(20,-18,7,3,C.stroh[4]);kas(15,-21,2,2,UM);brett(-22,-9,-12,-13,5,HO,{v:.7});[[-12,-30],[-4,-34],[3,-27]].forEach((p,i)=>{lin(-8+i*5,-10,p[0]-3+i*2,p[1],HO[7]);kas(p[0]-5+i*2,p[1]-4,5,5,i%2?C.rot[3]:C.weiss[4])})},[0,0],1],
 seil:[110,54,()=>{pfahl(-30,-6,26,3);for(var i=0;i<44;i++){var y=-24+sin(i/44*1.6)*24;kas(-28+i,y,2,2,C.seil[i%4<2?3:5])}klu(24,-2,14,9,C.stein,{v:.5,moos:.6});lin(12,-8,34,2,C.seil[5],2);bsch(68,15,[t('seil')],-.05,5,HO,-8,-46)},[0,0],1],
 rute:[90,56,()=>{lin(-24,-40,-14,-20,HO[5],3);lin(-4,-40,-14,-20,HO[6],3);lin(-14,-20,-14,4,HO[5],3);klu(-14,5,12,4,C.wasser,{v:.6,rau:.1});bsch(52,29,[t('rute1'),t('rute2')],.04,6,HO,20,-34);pfahl(22,2,8,2)},[34,6]],
 karte:[100,54,()=>{for(var y=-32;y<9;y++)for(var x=-38;x<39;x++)if(abs(x)<36+hs(y>>1,x>0?1:2,3)*3)Q(x,y+x*.06,C.kno,.76-x*.003+(rau(x/10,y/8,3)-.5)*.2);[t('karte1'),t('karte2'),t('karte3')].forEach((s,i)=>{text(s,-6,-30+i*12,1,i===2?FARBE:TINTE,.06);if(i<2)lin(-24,-24+i*12,14,-23+i*12,C.rot[2])});klu(28,-10,6,4,C.wasser,{v:.6})},[36,6]],
 faehre:[120,100,()=>{pfahl(-26,4,84,3);brett(-28,-80,4,-82,5,HO,{rund:1,v:.6});lin(0,-80,0,-74,C.seil[4]);klu(0,-66,9,9,C.bronze,{rau:.02,v:.62,unten:-62});kas(-11,-63,22,3,C.bronze[5]);klu(0,-58,2.4,3,C.eisen,{rau:0});lin(0,-56,1,-30,C.seil[5]);bsch(76,29,[t('faehre1'),t('faehre2')],.03,5,HO,6,-42);klu(24,4,16,5,C.schlamm,{v:.4});kas(14,-2,3,5,KN[5]);kas(19,-4,3,7,KN[5]);kas(24,-3,3,6,KN[4]);kas(29,-1,3,4,KN[4])},[26,6]],
 groma:[110,106,()=>{brett(-10,6,8,-84,5,HO,{rund:1,v:.6,k:3});brett(-22,-80,38,-92,4,HO,{v:.7});brett(0,-94,18,-78,4,HO,{v:.6});[[-20,-80],[36,-92],[1,-93],[17,-78]].forEach(p=>{lin(p[0],p[1],p[0],p[1]+34,C.seil[4]);klu(p[0],p[1]+37,3,4,C.bronze,{rau:0,v:.6})});tafel(2,-34,60,17,1,.3,4);text(t('groma'),2,-30,1,TINTE,.3)},[18,6]],
 stelzen:[90,96,()=>{lin(-14,6,-26,-80,HO[6],4);kas(-29,-34,10,4,HO[4]);lin(10,6,14,-44,HO[5],4);kas(8,-8,10,4,HO[4]);stiefel(-27,-34,-1);klu(-14,6,9,4,C.schlamm,{v:.5});klu(11,6,8,4,C.schlamm,{v:.5})},[22,6]],
 rippen:[130,56,()=>{lin(-46,0,44,-2,KN[2],4);for(var i=0;i<7;i++)for(var s=0;s<2;s++){var x=-34+i*11,h=(s?34:27)*(.6+.4*sin((i+1)/8*3.14));for(var j=0;j<h;j++){var q=j/h;kas(x+(s?6:0)+sin(q*2.6)*(s?9:-6),-j,3-(q*2|0),1,T(KN,(s?.72:.4)-q*.1,i,j))}}schaedel(54,2,3);for(i=0;i<5;i++)klu(-38+i*18,3,10,4,i%2?C.moos:C.schlamm,{v:.46,k:i})},[54,7]],
 fass:[90,60,()=>{klu(0,-14,20,17,HO,{rau:.03,v:.5,oben:-26});kas(-20,-20,40,3,C.rost[3]);kas(-20,-7,40,3,C.rost[3]);klu(2,-26,17,5,C.torf,{v:.05,rau:.05});[-7,2,10].forEach((x,i)=>{kas(x,-34-(i%2)*4,3,11,KN[5]);klu(x+1,-35-(i%2)*4,2.4,2,KN,{v:.8,rau:0})});kas(-9,-24,24,3,KN[4])},[0,0],1],
 pilz:[60,44,k=>{for(var i=0;i<7;i++){var x=-20+i*6.5,h=8+hs(i,k,1)*15;kas(x,-h,3,h+2+(i%3),C.weiss[2]);klu(x+1,-h-2,5+hs(i,k,2)*3,4,nacht?C.irr:C.bart,{rau:.04,v:.72,korn:.1})}},[24,6]],
 tau:[50,40,k=>{for(var i=0;i<11;i++){var a=-2.9+i*.27,l=13+hs(i,k,1)*13,x=cos(a)*l,y=sin(a)*l*.9;lin(0,2,x,y,C.gruetze[2]);klu(x,y,4.4,3.6,C.rot,{v:.55,k:i,rau:.1});for(var j=0;j<6;j++)P(x+cos(j)*6,y+sin(j)*5,j%2?C.rot[5]:C.weiss[5])}},[14,5]],
 woll:[60,50,k=>{for(var i=0;i<11;i++){var x=-20+i*4,h=16+hs(i,k,1)*20;lin(x*.6,2,x,-h,C.seg[4]);klu(x+2,-h-1,3.4,4.4,C.weiss,{v:.52,rau:.5,korn:.5,k:i})}},[18,5]],
 rohr:[80,96,k=>{rohr(k,62+k*6)},[18,5]]};
var STETS=['umfrage','grab','pegel','bad','laterne'],WECHSEL=['hand','krone','ochse','eimer','egel','butter','parzelle','ente','seil','rute','karte','faehre','groma','stelzen','rippen','fass'];
// Vor der Kampffläche: das Musterdorf des Maklers, drei Häuser in drei Stadien
function muster(){[-70,-4,56].forEach((x,i)=>{var h=[34,17,3][i],y,j;for(y=-h;y<2;y++)for(j=-17;j<18;j++)Q(x+j,y,C.weiss,.62-j*.01+(rau(j/6,y/6,i)-.5)*.2);if(i<2){kas(x-5,-ma(h-10,6),10,ma(h-10,6),C.leder[1]);if(!i)kas(x+8,-26,6,7,C.wasser[2])}for(j=0;j<15;j++)brett(x-9+j*1.3,-h-20+(i===2?6:0),x-23+j*3.3,-h+3+hs(j,i,2)*4,4,C.ziegel,{v:.4+hs(j,i,3)*.3,k:j});klu(x,3,24,5,C.schlamm,{v:.44,k:i})});brett(-104,8,86,10,8,HO,{v:.55,k:3,zack:6});bsch(128,30,[t('makler1'),t('makler2')],-.02,8,HO,-6,14);pfahl(-56,46,8,2);pfahl(46,46,8,3)}
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+14,e[0]>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,wl:e[4],leuchtet:n==='pilz'}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip,br){A.push({n:n,x:run(x),y:run(y),br:br,male:g=>{if(K[n]&&K[n][4])wellen(g,K[n][0]*.32);stelle(g,typeof n==='string'?K[n]?sprite(n,k|0):vorrat.S[n]:n,flip)}})}
 function gut(x,y,m,w){return L.trocken(x,y,46)&&!L.nah(x,y,30)&&!L.amDamm(x,y,24)&&!L.mitte(x,y,-30)&&frei(L,x,y,72)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m+(q.n==='kolonne'||q.n==='schild'?40:0)})&&!(L.hut&&abs(y-L.hut[1])<40&&(abs(x-L.hut[0])<90||(x-L.hut[0])*(1040-L.hut[0])>0&&abs(x-L.hut[0])<440))&&(w?nassBei(x-20,y)&&nassBei(x+20,y)&&nassBei(x,y+6)&&nassBei(x,y-8):!nassBei(x,y)&&!nassBei(x-26,y)&&!nassBei(x+26,y))}
 function platz(n,k,m){var w=K[n][4];if(w&&n!=='pegel')for(var e=1;e<L.tu.length;e++){var T=L.tu[(e+(k|0))%L.tu.length];for(var u=0;u<4;u++){var X=T[0]+(z()-.5)*T[2]*.9,Y=T[1]+(z()-.3)*T[3]*.8;if(gut(X,Y,m||90,1))return setze(n,X,Y,k)}}for(var t=0;t<150;t++){var x=250+z()*1580,y=430+z()*770;if(gut(x,y,m||96,w))return setze(n,x,y,k)}}
 var kz=L.kurz;if(kz){setze('schild',kz[0]-kz[2]*.36,kz[1]-kz[3]*.5);setze('kolonne',kz[0]+kz[2]*.2,kz[1]+kz[3]*.5)}
 for(i=0;i<60;i++){var x=330+z()*1420,y=1232+z()*20;if(L.trocken(x-110,y,30)&&L.trocken(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&!L.amDamm(x,y,120)&&!L.some(o=>{return abs(o.x-x)<170&&o.y>y-90})){vorrat.S.muster=bild(260,140,130,86,muster,{fuss:[96,8,-2,8],um:2});setze('muster',x,y,0,0,150);break}}
 STETS.forEach(n=>{platz(n,0,118)});for(i=0;i<13&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,i,100)}
 for(i=0;i<9;i++)platz(['pilz','tau','woll'][i%3],i%4,70);
 for(i=0;i<120&&A.length<58;i++){var s=i%4,xx=s<2?(s?1870+z()*180:30+z()*180):60+z()*1960,yy=s<2?400+z()*860:s===2?330+z()*110:1190+z()*90;if(!L.trocken(xx,yy,10)||L.nah(xx,yy,40)||L.amDamm(xx,yy,30)||A.some(q=>{return abs(q.x-xx)<(q.br||46)&&abs(q.y-yy)<(q.br?100:44)||q.n==='schild'&&abs(q.x-xx)<120&&yy>q.y&&yy<q.y+110}))continue;setze(i%7===3?'woll':'rohr',xx,yy,i%4,z()<.5)}
 return A}

// Vordergrund: Schilf und Rohrkolben, dazwischen schwarzes Wasser und eine Bitte
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var o=114-rau(x/70,1,b.seed%91)*34-rau(x/9,2,3)*12-hs(x>>1,1,4)*6;if(see)o+=26;for(y=ma(20,flo(o));y<150;y++){var v=.4-(y-o)/130+(rau(x/3+y/9,y/16,8)-.5)*.6;Q(x,y,y-o<7?C.moos:rau(x/60,y/9,5)>.6?C.wasser:C.torf,v)}}},{});g.drawImage(B.c,0,V);
 var GS=[0,1,2].map(k=>{return bild(170,140,85,124,()=>{for(var e=0;e<3;e++){var alt=Z.x;Z.x-=(e-1)*30;rohr(k*3+e,74+e*8+k*5);Z.x=alt}},{um:2})}),BU=bild(170,120,85,96,()=>{DEFS.bulte(9)},{um:1}),
  SCH=bild(250,110,125,96,()=>{brett(-76,-40,-74,8,9,HO,{k:4,v:.42});brett(76,-38,74,8,9,HO,{k:5,v:.42});tafel(0,-84,234,54,2,.025,12);text(t('vorn1'),0,-78,2,TINTE,.025);text(t('vorn2'),0,-51,2,FARBE,.025)},{um:2});
 // Das Schild steht nicht vor dem Musterdorf
 var sx=0,F=KRAM.filter(q=>{return q.br});for(i=0;i<60&&!sx;i++){x=300+z()*1480;if(!F.some(q=>{return abs(q.x-x)<290})&&!(H.lauf&&H.lauf.rand(x,1260)<130))sx=x}
 for(x=-10;x<2100;x+=34+z()*(see?90:52)){n=z();var e=abs(x-sx)<150||F.some(q=>{return abs(q.x-x)<150});if(e||n>.8)an(BU,x,V+(e?166:150)+z()*10,n<.9);else an(GS[n*7%3|0],x,V+150+z()*26,z()<.5)}if(sx)an(SCH,sx,V+106)}

// Bewegtes: Blasen, ein Hut, der untergeht und es sich anders überlegt, Schilf, Dunst, Rauch, nachts Irrlichter. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],z=H.zufall(8),i,x,y,KA=finde(L,'kamin'),hu=L.hut,T=L.tu.slice(2).filter(T=>{return!KRAM.some(q=>{return abs(q.x-T[0])<80&&abs(q.y-T[1])<60})&&!(hu&&hyp(hu[0]-T[0],hu[1]-T[1])<90)&&!L.some(o=>{return abs(o.x-T[0])<o.br+40&&o.y>T[1]-30&&o.y-o.ho<T[1]+20})})[0];
 if(hu)A.push({x:run(hu[0])-26,y:run(hu[1])-20,b:52,h:34,n:16,fps:2,pause:2,male:(g,k)=>{var t=k<11?k*1.5:k<13?30:k===13?-3:0;wellen(g,12+(k%4)*2,26,21);if(t<18)g.drawImage(bild(52,34,26,20,()=>{hut(0,t,C.leder,3)},{wl:1,um:1}).c,0,0);else for(var i=0;i<4;i++)H.R(g,20+i*4,18-(i+k)%3,3,3,'#95aa9e')}});
 if(T)A.push({x:T[0]-40,y:T[1]-22,b:80,h:36,n:8,fps:5,pause:1.5,male:(g,k)=>{for(i=0;i<7;i++){var q=(k+i*3)%8,x=8+hs(i,1,3)*60,y=12+hs(i,2,3)*18,r=q<5?1+q*.8:0;if(r){H.ellipse(g,x,y-q*.5,r+1,r*.8+1,'#10191b');H.ellipse(g,x,y-q*.5,r,r*.8,'#688280');H.R(g,x-1,y-r*.7-q*.5,1,1,'#e8f0dc')}else if(q<7)for(var a=0;a<6;a++)H.R(g,x+cos(a)*(q+1),y+sin(a)*(q-1)*.5,2,1,'rgba(200,215,195,.6)')}}});
 for(var n=0;n<120&&A.length<3;n++){x=260+z()*1560;y=440+z()*730;if(!L.trocken(x,y,50)||L.nah(x,y,60)||L.amDamm(x,y,40)||L.mitte(x,y,60)||!frei(L,x,y,80)||KRAM.some(q=>{return hyp(q.x-x,q.y-y)<86}))continue;A.push({x:run(x)-45,y:run(y)-88,b:90,h:94,n:6,fps:5,pause:1.2,male:(g,k)=>{var w=sin(k/6*6.283)*.05,B=bild(90,94,45,86,()=>{rohr(5,60)},{um:1});for(var r=0;r<94;r++)g.drawImage(B.c,0,r,90,1,run((86-r)*w),r,90,1)}})}
 // Dunst über dem Wasser hinten
 A.push({x:run(L.blick+(L.blick<1040?1:-1)*260)-105,y:216,b:210,h:32,n:10,fps:3,male:(g,k)=>{for(i=0;i<32;i+=2)for(x=0;x<210;x+=4){var q=(sin((x/210+k/10)*6.283+i*.16)*.3+rau(x/40,i/9,4)-.25)*sin(x/210*3.14)*sin(i/32*3.14);if(q>.06)H.R(g,x,i,4,2,(abend?'rgba(240,180,120,':nacht?'rgba(130,160,175,':'rgba(224,228,196,')+mi(.5,q*.7).toFixed(2)+')')}}});
 if(KA)A.push({x:KA.x-10,y:KA.y-164,b:58,h:62,n:10,fps:6,male:(g,k)=>{for(i=0;i<7;i++){var q=((i+k/10)/7)%1,r=2.5+q*7;H.ellipse(g,34+q*q*14+sin(q*9)*2,58-q*50,r,r*.8,'rgba('+(nacht?'110,125,140,':'176,176,160,')+(.42*(1-q)).toFixed(2)+')')}}});
 if(nacht)irr(L).slice(0,3).forEach((p,j)=>{A.push({x:p[0]-20,y:p[1]-40,b:40,h:44,n:8,fps:6,hell:true,male:(g,k)=>{var X=20+sin(k/8*6.283+j)*3,Y=18+cos(k/8*6.283)*5;[[17,'rgba(82,192,140,.2)'],[11,'rgba(138,232,176,.4)'],[7,'#8ae8b0'],[4,'#f2fff4']].forEach(e=>{H.ellipse(g,X,Y,e[0],e[0]*1.1,e[1])});H.R(g,X-1,Y+10+(k&1)*3,2,3,'#52c08c')}})});
 return A}
function irr(L){return L.tu.filter((T,i)=>{return i!==1}).slice(0,5).map(T=>{return[T[0]+run(T[2]*.35),T[1]-10]})}

// Licht: Tag fahl und weich, Abend Dunst in Orange, Nacht blaugrün mit Irrlichtern, warmes Fenster in der Hütte
function licht(b){var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],h=finde(L,'huette');if(b.zeit==='tag')return{richtung:[.34,.13],farbe:[.97,1,.93]};if(h)q.push({x:h.x+22,y:h.y-108,r:n?170:100,farbe:[1,.55,.16],kraft:n?.95:.3});if(n)irr(L).forEach(p=>{q.push({x:p[0],y:p[1]-14,r:190,farbe:[.3,.95,.62],kraft:.72})});
 return n?{richtung:[.4,.17],farbe:b.schnee?[.42,.5,.66]:[.46,.62,.78],quellen:q}:{richtung:[1.05,.2],farbe:[1,.8,.6],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};male.o=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'sumpf',weg:{farbe:'1f1713 30251d 45372c 5b4a3b 715e4c 88745f a08c75 b9a78f'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
