// WAS DIE DATEI TUT: Kampfkarte „Regenwald“ (KF7, KAMPFKARTEN_FAHRPLAN.md): Alles lebt, alles hat Hunger, auch der Boden. Hinten ein überwucherter Tempelkopf, seine Zunge aus Steinplatten reicht in die Kampffläche (L.zu; mit Weg fällt sie weg). Im Boden Schlünde mit Zähnen (L.maul).
// Gemalt wie savanne.js Punkt für Punkt in einen Puffer Z, Farben dunkel → hell (LB Laub, ST Stein, RA Rachen …), Licht von links oben. lage(b,H) ist reine Rechnung, auch für den Kampfkern.
// bl() malt jedes große Blatt, rel() Stein und Wurzelgeflecht aus einem Höhenbild. Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort die Hälfte bis zwei Drittel.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sq=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot,cei=Math.ceil;
var H,b,Z,hs,rau,ad=false,nt=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.match(/.{6}/g).map(hex)}
var LB=R('06211b0a322610462f185c392574423b8e495ca8508ac25cbfdc7c'),
TL=R('07222a0d343b144a4d1e625f2f7d724b998575b59aa8d2b4'),
JU=R('1d3c102b57163e751c5893267bb136a5cb4ed1e27c'),
WE=R('24140c3b21115531187045218c5c2ca8773cc49754'),
KR=R('0d2a16143c1c1e52242c6a2c4083385c9c4882b660'),
MO=R('17300f234616335e1c47782460922f80ab42a6c45e'),
ER=R('17100d241a1433261c4434275744346b5644806a56978069'),
LM=R('2c1c14402a1d563b296d4e388463499b7a5eb29376c8ad92'),
SM=R('140f0c2018132e231b3d30254e3f3162513f'),
ZG=R('351d2052303570454b8c5d63a67678bc8f8ed0aaa6e2c8c0'),
SE=R('0b2a2c113b3b1a4f4a27665b3a7f6d589a8382b69cb4d4bc'),
PZ=R('0c2f331345451c5e592d7b704d9a887dbaa4b5d9c4'),
PF=R('23281f353b2e4a513f60685278806790977da8ae96c0c5b0'),
ST=R('1b211d2a322c3c463d505b506672657e8a7a98a391b3bca9ced5c2e6ead9'),
RI=R('1e1a16302a23463e335e5445776c5a918570aca089c6bba4ded5c0'),
FG=R('231a12382a1d50402d6a573f857054a08a6cbaa587d3c0a4'),
BB=R('26330e3c4d1456691c73862a92a23cb0bb55ccd078e6e4a4'),
FA=R('0c2c1415401b1f57232f702c468a3863a34888bc60b0d284'),
HO=R('24160d3824154f352068482c825d3a9b744bb38b5ec8a375dabb90'),
EI=R('17191a282b2c3c40415358596d73738a9090aab0aecdd1cd'),
BZ=R('2a1c0c45301265481b876326a98036c69d4cdfbd6ef3dc9c'),
KN=R('51452f7a6a4ba08f6bbfae88d8caa6eadfc2f7f0dc'),
LD=R('1f120b331e124a2d1b633f277d5434966a45ae8259'),
TO=R('3d170c5b24137a341c994828b76038ce7c4ee09a6cefbb92'),
RA=R('1d0608360a1058121a821e27aa3136ca504ce27d6cf2ac94'),
OR=R('3c0c365f165088246cb03a8ad05ca8e88cc6f7c0e0fff0fa'),
GR=R('4a0f0c7a1a10ac2c14d6481cee7030f9a04cffd07c'),
GE=R('6a3f08996010c98a1cecb434f8d560fff0a0'),
VI=R('1e1038331c584e2f806e4aa69270c6b89ce0dccaf4'),
WS=R('8a7f70a89d8cc2b8a6d8cfbeeae3d4f8f4ea'),
FE=R('8c2a0cb8440fde6a16f39a2cfcc858fff0b0'),
SL=R('4a382066502e846a3ea28752bda36ad3bd86e6d5a6'),
LE=R('0c5a6a1488a022bccc66e4e0b0f8ecf0fffa'),
LF=R('5a14708c24a4c044d0e67cecf8b8fafff0ff'),
SN=R('7f93ab98abc0b0c1d2c6d4e1dae5eeebf2f7fafcfd'),
GL=R('0f0e0e1d1a192f2a2745403b5f58517e766c');
function t(k){return H.t(k)}
var UM=hex('0f120c'),TINTE=hex('1a0e08'),FARBE=hex('9c2418');

// Punkte
function puf(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=flo(x)-Z.x;y=flo(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=flo(x)-Z.x;y=flo(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=flo(v*n+(hs(x>>1,y>>1,77)-.5)*.5);return r[i<0?0:i>=n?n-1:i]}
function Q(x,y,r,v){P(x,y,T(r,v,x,y))}
function kas(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function lin(ax,ay,bx,by,c,w){var n=cei(ma(abs(bx-ax),abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)kas(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
// Streifen von A nach B: ruft f(x,y,s,t,L) für jeden Punkt; s längs, t quer
function strecke(ax,ay,bx,by,w,f){var L=hyp(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=abs(dy)*m+1,Y=abs(dx)*m+1,
x0=ma(flo(mi(ax,bx)-X),Z.x),x1=mi(cei(ma(ax,bx)+X),Z.x+Z.b-1),y0=ma(flo(mi(ay,by)-Y),Z.y),y1=mi(cei(ma(ay,by)+Y),Z.y+Z.h-1);
for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
// Brett, Balken, Ast. o: v Helligkeit, k Seed, rund, zack (Enden ausgefranst), w2 Dicke bei B, rinde
function bre(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=hyp(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
strecke(ax,ay,bx,by,ma(w,o.w2||0),(x,y,s,t)=>{var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(flo(t/3),k,8)*z||L-s<hs(flo(t/3),k,9)*z))return;
var v=v0+(rau(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)-.5)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;Q(x,y,r,v)})}
// Runder, unregelmäßiger Körper: Stein, Beere, Schädel, Topf. moos: oben bewachsen
function klu(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=flo(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=flo(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sq(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
P(x,y,o.moos&&v+(rau(x/9,y/6,k+42)-.5)*1.1<-.72+o.moos?T(MO,l+.05+(hs(x>>1,y>>1,k)-.5)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/ma(rx,ry))kas(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

// Bilder: malen, Umriss, Schnee, Fußschatten; Nullpunkt ax,ay
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function lege(d,w,h){var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);return c}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puf(-ax,-ay,w,h);f();var d=Z.d;
if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(SN,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
if(nt&&!o.leuchtet)mond(d,.42);
var c=lege(d,w,h);Z=alt;return{c:c,ax:ax,ay:ay}}
function sl(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// Schrift: k = Größe eines Punkts, schief = Steigung
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').map((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=run(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kas(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kas(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;bre(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||HO,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].map(q=>{kas(cx+q,Y+s*q-1,2,2,EI[1]);P(cx+q,Y+s*q-1,EI[6])})}}
function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,licht);z.map((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}

// Großes Blatt vom Stiel x,y in Richtung a. o: k Seed, bieg Biegung, v Helligkeit, herz (breit am Stiel), riss Anteil Schlitze, rippe Abstand der Adern, flach (liegt am Boden)
function bl(x,y,a,l,w,r,o){o=o||{};var k=o.k|0,n=l/.7,f=o.flach||1,ri=o.ri||6,v0=o.v==null?.5:o.v;for(var i=0;i<n;i++){var q=i/n,W=w*(o.herz?(q<.24?sq(1-pow((.24-q)/.24,2)*.72):pow(1-(q-.24)/.76,.72)):pow(sin(pow(q,.74)*3.1416),.8));a+=(o.bieg||0)/n;x+=cos(a)*.7;y+=sin(a)*.7*f;var nx=-sin(a),ny=cos(a)*f,li=-(nx*.55+ny*.83);
for(var s=-W;s<=W;s+=.68){var at=abs(s),sg=s<0?-1:1,e=(i*.7-at*.75)/ri,z=flo(e);if(o.riss&&at>W*.3&&e-z<.5&&hs(z,sg+5,k)<o.riss)continue;Q(x+nx*s,y+ny*s,r,v0+li*sg*.15+(at<.9?.27:0)-(e-z<.2&&at>1?.14:0)+(q-.5)*.12+(rau(i/12,s/5,k)-.5)*.18-(W-at<1.3&&W>4?.1:0))}}return[x,y]}
// Stein und Wurzeln aus einem Höhenbild f(x,y) (≤ 0: nichts), beleuchtet von links oben; o.moos: Anteil Bewuchs
function rel(x0,y0,x1,y1,f,r,o){o=o||{};var k=o.k|0,w=x1-x0+3,h=y1-y0+3,A=new Float32Array(w*h),x,y,p;for(y=0;y<h;y++)for(x=0;x<w;x++)A[y*w+x]=ma(0,f(x+x0-1,y+y0-1));
for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;var a=A[p];if(!a)continue;var X=x+x0-1,Y=y+y0-1,g=function(n){return A[n]||a-3},d=(g(p+1)-g(p-1))*.6+(g(p+w)-g(p-w)),l=ma(-.34,mi(.32,d*(o.tief||.055))),v=(o.v||.5)+l+(rau(X/5,Y/4,k)-.5)*(o.korn||.22)+(rau(X/26,Y/20,k+1)-.5)*.2;
if(o.riss&&abs(rau(X/24,Y/30,k+4)-.5)<.012)v-=.24;var m=o.moos&&rau(X/13,Y/10,k+2)*.7+rau(X/4,Y/3,k+3)*.3+l*.7-(o.moosab?(Y-y0)/(y1-y0)*o.moosab:0)>1-o.moos;m?Q(X,Y,MO,.44+l*1.1+(hs(X>>1,Y>>1,k)-.5)*.3):Q(X,Y,r,v)}}
// Höhe eines Bündels runder Stränge [ax,ay,bx,by,dickeA,dickeB,vorn]
function str(x,y,L){var m=0;for(var i=0;i<L.length;i++){var e=L[i],w=e[4]+3;if(y<mi(e[1],e[3])-w||y>ma(e[1],e[3])+w)continue;var dx=e[2]-e[0],dy=e[3]-e[1],q=((x-e[0])*dx+(y-e[1])*dy)/(dx*dx+dy*dy||1);q=q<0?0:q>1?1:q;var u=x-e[0]-dx*q,v=y-e[1]-dy*q,r=e[4]+(e[5]-e[4])*q,d=r*r-u*u-v*v;if(d>0){d=sq(d)+.5+(e[6]||0);if(d>m)m=d}}return m}

// Wo alles steht (reine Rechnung). [halbe Breite, Höhe, Bildbreite, Bildhöhe]
var GROSS={tempel:[136,306,330,490],brett:[104,440,400,660],feige:[84,440,390,660],bambus:[74,280,250,452],falle:[70,122,230,242],altar:[86,96,260,206],stele:[52,156,190,286],hand:[50,136,190,260],fels:[58,64,190,164],baumfarn:[70,190,270,332],banane:[80,186,270,328]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,hoch=b.wasser===1;
function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,mi(m,98),h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
function tro(x,y,m){return H.nass(x,y)<-m}
// Zuerst der Tempelkopf, davor die Zunge
var pa=r()*6,px=780+r()*520,T=null;for(i=0;i<90&&!T;i++){x=i<30?px+(r()-.5)*160:400+r()*1280;y=i<30?436+r()*30:436+r()*150;if(!nah(x,y,80,300)&&tro(x,y,90)&&tro(x-110,y,30)&&tro(x+110,y,30))T=ding('tempel',x,y,62,1)}
if(T){L.push(T);px=T.x}L.tempel=T;L.blick=px;L.pfad=y=>{var q=mi(1,ma(0,(y-(T?T.y:200))/300));return px+(1040-px)*q*q*(3-2*q)+sin(y/70+pa)*12*q};
L.zu=T&&!H.lauf&&!b.strasse?[T.y+2,912]:null;
function pla(art,n,R0,ys){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n&&L.length<14;i++)for(var t=0;t<80;t++){var x=run(290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
if(x>620&&x<1460&&y>620&&y<975||nah(x,y,R0+16,h)||y-R0<864&&y+R0>738||!tro(x,y,54)||abs(x-L.pfad(y))<R0+96&&y<700||h>400&&T&&abs(x-T.x)<330||L.some(q=>h&&q.ho>140&&abs(q.x-x)<(q.br+G[0])*.78||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>74?140:104)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<G[0]*.6+R0))continue;
L.push(ding(art,x,y,R0,flo(r()*1e6)));break}}
pla('brett',1,40,[440,570]);pla('feige',1,32,[440,600]);pla('falle',1,28,[930,1180]);pla('altar',1,38,[930,1190]);pla('hand',1,26,[930,1190]);pla('stele',1,24,[440,690]);pla('bambus',1,30,[440,640]);
pla('brett',w>1?1:0,40,[440,570]);pla('fels',1+(f>1),32,[430,1190]);pla('baumfarn',1,16,[440,690]);pla('banane',1,18,[440,690]);pla('bambus',w>2?1:0,30,[440,640]);pla('fels',1,32,[930,1190]);
// Rand: Stämme bis übers Bild hinaus, Baumfarne, Bananen, Bambus; über dem Tempel bleibt der Blick frei
function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,schatten:y>380,zier:flo(r()*(art==='brett'?3:2)),flip:r()<.5}))}
var A=['brett','banane','baumfarn','brett','bambus','brett'];
if(!hoch)for(n=0;n<2;n++)for(x=-10+n*70;x<2110;x+=(n?168:128)-w*12+r()*70){y=run(n?326+r()*42:246+r()*40);q=n?A[flo(r()*6)]:r()<.8?'brett':'bambus';if(abs(x-px)<(n?190:130)||!tro(x,y,24)||nah(x,y,20,GROSS[q][1]))continue;zier(q,x,y)}
for(n=-1;n<2;n+=2)for(y=440+r()*50;y<1275;y+=112-w*8+r()*56){q=A[flo(r()*6)];x=q==='brett'?-24+r()*50:20+r()*90;x=run(n<0?x:2080-x);if(!tro(x,y,30)||nah(x,y,44,GROSS[q][1])||L.some(o=>hyp(o.x-x,o.y-y)<100))continue;zier(q,x,run(y))}
// Flache Stellen: Schlünde, Pfützen, Leuchtpilze
function flach(n,m,g){var A=[];for(var i=0;i<140&&A.length<n;i++){x=run(290+r()*1500);y=run(430+r()*760);if(!tro(x,y,70)||nah(x,y,m)||hyp((x-1040)/430,(y-800)/190)<1||L.zu&&y<740&&abs(x-L.pfad(y))<150||!frei(L,x,y,m+46)||g.some(G=>G.some(q=>hyp(q[0]-x,(q[1]-y)*1.5)<210))||A.some(q=>hyp(q[0]-x,(q[1]-y)*1.3)<300))continue;A.push([x,y,34+r()*22,15+r()*7])}return A}
L.maul=flach(3,62,[]);L.pf=flach(4,56,[L.maul]);L.pilze=flach(5,40,[L.maul,L.pf]);L.nah=nah;L.tro=tro;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{var h=o.y-y,hohl=o.ho>400;return hyp(o.x-x,h)<(o.zier!=null?m*.6:m)||o.ho<140&&h<0&&h>-100&&abs(o.x-x)<100||abs(o.x-x)<o.br*(hohl?h>290?1.7:h>120?.45:.95:.9)&&h>0&&h<o.ho})}
function finde(L,art){return L.filter(o=>o.art===art&&o.r)[0]}

// Bäume und Pflanzen
// Laubwolke aus Ballen [x,y,rx,ry], von hinten nach vorn: schattige Unterlage, darauf Blätter mit heller Ober- und dunkler Unterkante
function DA(L){return L.map(s=>s.split(','))}
var DAB=DA(['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111']),SCHMAL=DA(['00011,01110,11000','11000,01110,00011','010,010,110,100','010,010,011,001','11110,01111']),NADEL=DA(['10101,01110,00100','0110,1111','10001,11011,01110']);
function krone(B,r,k,grund,D0,dicht){D0=D0||DAB;var y0=1e9,y1=-1e9,n=0;B.map(q=>{y0=mi(y0,q[1]-q[3]);y1=ma(y1,q[1]+q[3])});
B.map((q,i)=>{function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
for(var y=flo(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=flo(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.86+(rau(x/7,y/6,k+i)-.5)*.7)Q(x,y,r,licht(u,v,y)-.17+(rau(x/8,y/6,k+7)-.5)*.2)}
var m=run(q[2]*q[3]/(dicht||6.5));for(var j=0;j<m;j++){n++;v=-1.06+2.12*(j+hs(n,k,1))/m;var br=sq(ma(.04,1.16-v*v));u=(hs(n,k,2)*2-1)*br;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+(hs(n,k,3)-.5)*.34+(rau(x/15,y/11,k+9)-.5)*.22,D=D0[n%D0.length],s=hs(n,k,4)<.5;
for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),x|0,y|0))}})}
function ast(ax,ay,bx,by,w,r,k){bre(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<6;i++){var s=i%2?1:-1,x=s*w*(.4+hs(k,i,1)*.6),l=w*(.7+hs(k,i,2)*.9);bre(x*.7,-2,x+s*l,7+hs(k,i,3)*11,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.5})}}
function lia(x,y,n,l,k,br){for(var i=0;i<n;i++){var X=x+(hs(k,i,1)-.5)*br,L=l*(.4+hs(k,i,2)*.8),w=hs(k,i,3)<.35?3:2;for(var s=0;s<L;s++){var q=X+sin(s/23+i)*2.4*(1+s/90);kas(q,y+s,w,1,KR[1]);P(q,y+s,KR[3]);if(s%9===(i*3)%9&&s>6)bl(q,y+s,s%2?.7:2.4,7,2.6,LB,{v:.55,k:s,ri:9})}if(hs(k,i,4)<.25)klu(X+sin(L/23+i)*3,y+L,3.4,3.4,OR,{rau:.2,v:.7})}}
function brom(x,y,g,k,r){for(var i=0;i<11;i++){var a=-3+i*.285;bl(x,y,a,g*(.75+hs(i,k,1)*.4),g*.11+1,LB,{v:.5+(i%2)*.12,bieg:(a>-1.57?1:-1)*.7,k:i,ri:99})}for(i=0;i<7;i++){a=-2.6+i*.35;bl(x,y-1,a,g*.5,g*.1+1,r||GR,{v:.6,bieg:(a>-1.57?1:-1)*.4,k:i,ri:99})}}
function orc(x,y,k,r){r=r||OR;[[-1.57,5,2.2],[.5,5,2.2],[2.6,5,2.2],[-.4,5.4,3],[-2.7,5.4,3]].map(p=>{bl(x,y,p[0],p[1],p[2],r,{v:.66,ri:99,k:k})});kas(x-1,y,3,3,GE[4]);P(x,y+2,r[1])}
function wedel(x,y,a,l,k,bend,gr,r){r=r||FA;var X=x,Y=y,n=run(l/1.5),i,s,j,L=[];for(i=0;i<n;i++){a+=bend/n*(.4+1.6*i/n);X+=cos(a)*1.5;Y+=sin(a)*1.5;L.push([X,Y,a])}
for(i=0;i<n;i++){var q=i/n,A=L[i];if(i>3&&i%3===0){var w=gr*mi(1,.45+q*2.2)*pow(1-q,.72)+1.5;for(s=-1;s<2;s+=2)for(j=1;j<=w;j++){var b1=A[2]+s*(1.12-j/w*.35),c=T(r,(sin(b1)<.1?.7:.46)+(1-j/w)*-.12+(hs(i,s,k)-.5)*.16,i,j),px=A[0]+cos(b1)*j,py=A[1]+sin(b1)*j+j*j/w*.16;P(px,py,c);if(j<w*.75)P(px,py+1,hell(c,.8))}}P(A[0],A[1],r[5]);P(A[0],A[1]+1,r[1])}}
function farn(gr,k,ph){for(var i=0;i<9;i++){var q=[0,8,1,7,2,6,3,5,4][i],d=q-4,a=-1.57+d*.27+(hs(q,k,1)-.5)*.16;wedel(d*.8,0,a,gr*(1.12-.05*abs(d)-hs(q,k,3)*.16),k+q,d*.3+(d?0:.3)+(ph||0)*(.5+hs(q,k,2)),gr*.25)}}
// Stamm mit Brettwurzeln: Flossen von außen nach vorn, jede mit heller Kante
function brettstamm(k,h,w,r){var bi=(hs(k,1,1)-.5)*34,hb=130+hs(k,2,1)*50,x,y,i;function mitte(y){var q=-y/h;return bi*q*q}
for(y=-h;y<8;y++){var q=-y/h,W=w*(1-.32*q),m=mitte(y);for(x=flo(m-W);x<=m+W;x++){var u=(x+.5-m)/W;if(abs(u)>1)continue;var v=.6-u*.32-ma(0,q-.62)*.7+(rau(u*3+y/60,y/30,k)-.5)*.3-(rau(x/14,y/2.4,k+3)>.74?.13:0),mo=rau(x/12,y/22,k+5)+(u<0?.12:0);mo>.76?Q(x,y,MO,v-.1):mo<.2?Q(x,y,ST,v+.2):Q(x,y,r,v)}}
[[-1,1,-6],[1,1,-6],[-.72,.92,8],[.76,.9,9],[-.3,.8,22],[.36,.84,24]].map((f,i)=>{var s=f[0]<0?-1:1,l=(74+hs(k,i,6)*34)*abs(f[0]),hh=hb*f[1]*(.85+hs(k,i,7)*.3);for(y=-hh;y<f[2];y++){var q=ma(0,(y+hh)/(hh+f[2])),e=s*(w*.55*abs(f[0])+l*pow(q,2.3))+mitte(ma(y,-hh)),n=mitte(y);for(x=mi(n,e);x<=ma(n,e);x++){var d=abs(x-e),in_=abs(x-n)/(abs(e-n)+.1),v=(s<0?.62:.36)-(1-in_)*.2+(rau(x/6+y/14,y/19,k+i)-.5)*.3+(d<3?(s<0?.24:.3):0);if(y>f[2]-rau(x/6,i,k)*9)continue;rau(x/11,y/9,k+i+7)+q*.16>.76?Q(x,y,MO,v):Q(x,y,r,v)}}})}
var GROB=DA(['0011000,0111110,1111111,0111110,0001100','011000,111110,011111,001110','0001110,0111111,1111110,0110000','00100,01110,11111,01110,00100']);
function schirm(k,h,r,W){var B=[],F=[],i,q;for(i=0;i<9;i++)B.push([(i-4)*W*.24,-h+22-abs(i-4)*3+hs(k,i,1)*8,W*.2,20]);for(i=0;i<16;i++){q=hs(k,i,2)*2-1;F.push([q*W*.86,-h-12-sq(1-q*q)*34*hs(k,i,3)+hs(k,i,4)*18,34+hs(k,i,5)*14,20+hs(k,i,6)*8])}for(i=0;i<9;i++)F.push([(i-4)*W*.23,-h+16-abs(i-4)*2+hs(k,i,7)*8,32,17]);
krone(B,r,k,.24,GROB,17);[-.72,-.4,.05,.42,.76].map((e,i)=>{ast(e*4,-h+92-i%2*16,e*W*.8,-h+8,13-abs(e)*5,RI,k+i)});F.sort((p,q)=>p[1]-q[1]);krone(F,r,k+5,.6,GROB,15)}
var DEFS={
brett:k=>{var h=372,r=RI;schirm(k,h,k%3===1?TL:LB,178);brettstamm(k,h-34,25,r);lia(-96,-h+22,4,130,k,90);lia(100,-h+24,4,150,k+3,90);brom(-16,-214-hs(k,4,4)*40,17,k);if(k%2)brom(19,-168,14,k+1,OR);for(var i=0;i<3;i++)orc(-22+hs(k,i,8)*44,-150-i*42,i,i%2?GE.concat(GE[5]):OR)},
// Würgefeige: ein Geflecht aus Wurzeln, innen nur noch die Form des Baums, den es einmal gab
feige:k=>{var h=360,S=[],i,j,a;schirm(k,h,LB,168);for(var y=-h+40;y<2;y++){var W=17+4*sin(y/30);for(var x=-W;x<=W;x++)Q(x,y,GL,.24-x*.008+(rau(x/3,y/14,k)-.5)*.3)}
for(i=0;i<13;i++){a=hs(k,i,1)*6.28;var d=i%2?1:-1,X=cos(a)*30,Y=-h+44;for(j=1;j<15;j++){a+=d*(.2+hs(k,i*15+j,2)*.34);var q=j/14,wi=26+q*q*q*34,nx=cos(a)*wi,ny=-h+44+(h-38)*q+(j===14?sin(a)*10:0);S.push([X,Y,nx,ny,5+(i%3)*1.6,5+(i%3)*1.6+q*2,sin(a)*7]);X=nx;Y=ny}}
rel(-86,-h+30,86,12,(x,y)=>str(x,y,S),FG,{k:k,v:.52,tief:.075,moos:.32,korn:.2});lia(-104,-h+22,3,130,k,80);lia(102,-h+22,3,120,k+5,80)},
bambus:k=>{var L=[],i;for(i=0;i<13;i++)L.push([(hs(k,i,1)-.5)*78,(hs(k,i,2)-.5)*22,170+hs(k,i,3)*96,(hs(k,i,4)-.5)*62,i]);L.sort((p,q)=>p[1]-q[1]);
L.map(p=>{var w=6+hs(k,p[4],5)*4,g=18+hs(k,p[4],6)*9,alt=p[4]%5===3;for(var s=0;s<p[2];s++){var q=s/p[2],m=p[0]+p[3]*q*q,W=w*(1-q*.55)/2,kn=s%g;for(var u=-W;u<W;u++)Q(m+u,p[1]-s,BB,.55-u/W*.3+(alt?.12:0)-(1-(p[1]+11)/22)*.16+(kn<1?-.4:kn<3?.24:kn>g-3?-.08:0)+(rau(u,s/12,k)-.5)*.14);if(kn<1&&q>.45&&hs(s,p[4],7)<.75)for(var j=0;j<4;j++){var a=(hs(s,j,p[4])<.5?-.5:-2.7)+(hs(s,j,8)-.5)*1.2;bl(m,p[1]-s,a,13+hs(s,j,9)*13,2.3,JU,{v:.46+hs(s,j,3)*.2,k:j,bieg:a<-1.57?-.8:.8,ri:99})}}for(j=0;j<7;j++){a=-1.57+(j-3)*.42;bl(p[0]+p[3],p[1]-p[2],a,20,2.6,JU,{v:.6,bieg:(j-3)*.3,ri:99,k:j})}});
for(i=0;i<4;i++){var x=-46+i*30;for(var y=0;y<18+i*3;y++){var W=4*(1-y/(18+i*3))+.6;for(var u=-W;u<=W;u++)Q(x+u,13-y,WE,.6-u*.08+(y%6<1?.2:0))}}},
baumfarn:k=>{var h=104+hs(k,1,1)*26,bi=(hs(k,2,1)-.5)*30,i;for(var y=-h;y<8;y++){var q=-y/h,m=bi*q*q,W=8+(y>-12?(y+12)*.4:0);for(var x=-W;x<=W;x++)Q(m+x,y,WE,.42-x*.03+(((y+abs(x)*.8)%9+9)%9<2?-.24:0)+(hs(m+x>>1,y>>1,k)-.5)*.3)}
for(i=0;i<13;i++){q=[0,12,1,11,2,10,3,9,4,8,5,7,6][i];var d=q-6;wedel(bi,-h+2,-1.57+d*.27+(hs(q,k,3)-.5)*.14,76+hs(q,k,4)*18,k+q,(d?d*.3:.4),15)}for(i=0;i<3;i++){for(var a=0;a<7;a+=.12)kas(bi-7+i*7+cos(a)*(5-a*.6),-h-14-i%2*7+sin(a)*(5-a*.6),2,2,JU[4]);lin(bi-3+i*3,-h,bi-3+i*7,-h-10,JU[3],2)}},
banane:k=>{var h=64+hs(k,1,1)*20,i;for(var y=-h;y<8;y++)for(var x=-9;x<10;x++){var W=9-(-y/h)*2.6;if(abs(x)<W)Q(x,y,BB,.48-x*.032+(rau(x/2.4,y/26,k)-.5)*.5-(rau(x/5,y/18,k+2)>.66?.24:0))}
for(i=0;i<9;i++){var q=[4,0,8,1,7,2,6,3,5][i],d=q-4,a=-1.57+d*.3+(hs(q,k,3)-.5)*.14,l=88+hs(q,k,4)*26;bl(d*1.3,-h+4,a,l,17,abs(d)>3?WE.slice(1).concat(JU[4]):q%2?LB:JU,{v:.5,k:k+q,bieg:d*.36+(d?0:.3),riss:.34,ri:7})}
if(k%2){lin(4,-h+4,24,-h+20,BB[3],4);for(i=0;i<3;i++)for(var j=0;j<6;j++)bl(15+j*3.6,-h+22+i*8,-1.9+j*.22,10,2.6,GE,{v:.56,ri:99,bieg:.5});lin(24,-h+20,25,-h+50,BB[2],3);klu(25,-h+57,6,10,OR,{rau:.05,v:.4})}}};
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+90,(G[2]-6)>>1,G[1]+58,()=>{DEFS[art](v+3)},{um:2}))}

function dinge(b,H){return lage(b,H)}
function male(g,d){var k=d.v,G=GROSS[d.art],w=G[2]-6;if(d.zier!=null)return sl(g,vorrat(d.art,d.zier),d.flip);
function mal(f,o){sl(g,bild(w,G[1]+90,w>>1,G[1]+58,f,Object.assign({um:2,schnee:6},o)))}
if(EIN[d.art]){mal(()=>{EIN[d.art](k)});if(nt&&d.art==='tempel')mal(gesicht,{um:0,leuchtet:1});return}
mal(()=>{DEFS[d.art](k%60);
if(d.art==='feige'){bsch(134,30,[t('feige1'),t('feige2')],-.03,7,HO,0,-128);kn(34,-66,54,-58);for(var i=0;i<4;i++)lin(54,-58,62,-63+i*4,KN[5]);kas(60,-60,3,3,BZ[6])}
if(d.art==='bambus'){bsch(130,30,[t('bambus1'),t('bambus2')],.03,8,HO,0,-62);kn(-52,14,-54,-12);kn(-46,14,-47,-10);klu(-46,15,10,4,KN,{v:.6});for(i=0;i<4;i++)kas(-39+i*3,14,2,3,KN[6])}
if(d.art==='brett'&&!male.o){male.o=1;machete()}})}
function machete(){bre(16,-84,52,-98,5,EI,{v:.75});bre(52,-98,68,-104,6,LD,{rund:1});for(var i=0;i<18;i++)kas(56+sin(i)*3,-104+i*.6,2,2,KR[3+i%3]);lin(22,-90,20,-64,RA[4],2);lin(26,-88,25,-74,RA[3],2)}

// Einzelstücke
function skul(x,y,k,r){r=r||KN;klu(x,y-8,8,8,r,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,r[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function kn(ax,ay,bx,by){bre(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].map(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function san(x,y,k){for(var j=-3;j<4;j++)for(var i=-10;i<11;i++)if(i*i/100+j*j/(i>0?12:8)<1)P(x+i,y+j,LD[j>1?2:5]);lin(x-3,y-3,x+4,y+3,LD[1],2);lin(x+4,y-3,x+4,y+2,LD[1],2);P(x+4,y-1,BZ[6])}
function pilz(x,y,w,r,h){bre(x,y-h,x+1,y,ma(2,w*.4),WS,{v:.6,rund:1,k:x|0});klu(x,y-h,w,w*.74,r,{rau:.05,v:.62,korn:.08,unten:y-h+1});for(var i=-w+1;i<w;i++)P(x+i,y-h+2,r[1]);kas(x-w*.4,y-h-w*.45,2,2,r[r.length-1])}
// Rachen, Zähne und Augen des Tempelkopfs; nachts ein zweites Mal als Leuchtbild darüber
function mund(x,y){return x*x/3364+(y<-42?pow((y+42)/50,2):0)}
function gesicht(){var x,y,i;
for(y=-92;y<6;y++)for(x=-58;x<59;x++){var q=mund(x,y);if(q>=1)continue;var tief=hyp(x/46,(y+30)/50),st=y>-30?flo((y+30)/9)*.07+((y+30)%9<2?.12:0):0;Q(x,y,nt?GR:RA,(nt?.8:ad?.7:.36)-tief*(nt?.8:ad?.55:.32)+st*(1-tief*.4)+(rau(x/9,y/4,5)-.5)*.14-(x<-40+rau(y/9,1,1)*6?.1:0))}
for(i=0;i<7;i++){x=-45+i*15;var l=12+(i%2)*5-(i===4?9:0),o=-42-50*sq(ma(0,1-x*x/3364))-1;for(y=0;y<l+4;y++)for(var u=-6+(y>l-2?2:0);u<7-(y>l-2?2:0);u++)Q(x+u,o+y,KN,.74-u*.03-y*.012+(rau(u/3,y/5,i)-.5)*.2)}
[-49,-35,35,49].map((x,i)=>{for(y=0;y<13+i%2*4;y++)for(var u=-6+(y>9?1:0);u<6;u++)Q(x+u,5-y,KN,.6-u*.03+(y>9?.14:0))});
// Augen: halb offen, schauen auf die Zunge
[-46,46].map(X=>{for(y=-161;y<-150;y++)for(x=-17;x<18;x++)if(x*x/300+pow((y+155)/6,2)<1&&y>-159+x*x*.014)Q(X+x,y,nt?FE:WS,(nt?.6:.7)-(y<-156?.3:0));kas(X-4-X*.05,-157,8,7,UM);kas(X-3-X*.05,-156,2,2,WS[5])});}
function gl(x,y,cx,cy,rx,ry,a){x=(x-cx)/rx;y=(y-cy)/ry;return a*Math.exp(-x*x-y*y)}
var EIN={
tempel:()=>{var x,y,i,s=ST;
rel(-150,-300,150,12,(x,y)=>{var X=abs(x),h=0,q=pow(X/122,3)+pow(abs(y+106)/126,3);if(y>8-X*.05+rau(x/6,1,3)*4)return 0;if(q<1&&y>-222)h=48*pow(1-q,.42);var oh=pow((X-125)/17,2)+pow((y+112)/44,2);if(oh<1&&oh>.12&&h<20)h=18*sq(1-oh)+8;
if(X<134&&y>-268&&y<-218)h=62+mi(6,mi(134-X,mi(y+268,-218-y)));else if(y<=-268){var st=X<112&&y>-282?46:X<80&&y>-294?40:0;if(!st)return 0;return st+(((x+200)%22)<2?-5:0)}
if(!h)return 0;if(h>60)return h;h+=gl(X,y,42,-184+X*.09,36,9,26)+gl(X,y,46,-158,30,15,-30)+gl(X,y,46,-156,21,9,26)-(abs(y+157-pow((X-46)/14,2)*1.2)<1&&abs(X-46)<20?7:0);
h+=gl(x,y,0,-140,10+ma(0,(y+176)*.17),36,34)+gl(X,y,19,-120,11,9,22)+gl(X,y,80,-112,22,24,20)-gl(X,y,9,-114,5,4,26)-gl(X,y,62-(y+100)*.2,-84,5,40,9);q=mund(x,y);if(q<1)return 0;h+=17*Math.exp(-pow((sq(q)-1.14)/.13,2));return h},s,{k:3,v:.55,tief:.05,moos:.36,moosab:.16,riss:1,korn:.2});
gesicht();
text(t('tempel1'),0,-261,2,ST[0],0,s[8]);text(t('tempel2'),0,-236,1,ST[0],0,s[8]);
// Baum auf dem Scheitel greift nach unten
var S=[];[[-112,-276,-146,-150],[-104,-284,-128,-190],[112,-284,132,-196],[116,-276,148,-120],[-126,-250,-134,-40],[130,-230,134,-30]].map((p,n)=>{var X=p[0],Y=p[1];for(i=1;i<8;i++){var q=i/7,a=p[0]+(p[2]-p[0])*q+(hs(n,i,3)-.5)*13,c=p[1]+(p[3]-p[1])*q;S.push([X,Y,a,c,5.5-q*3,5-q*3,4]);X=a;Y=c}});rel(-156,-300,156,0,(x,y)=>str(x,y,S),FG,{k:8,v:.55,tief:.08,korn:.2,moos:.2});
for(i=0;i<15;i++){var a=-2.95+i*.2;bl((i-7)*13,-290-(i%3)*4,a,40+hs(i,2,2)*18,11,i%3?LB:JU,{herz:1,k:i,bieg:(i-7)*.09,v:.52})}for(i=0;i<8;i++)bl((i<4?-134:114)+i%4*7,-268+i%3*8,1.2+hs(i,2,1)*.8,17,6,LB,{herz:1,k:i,v:.5});
brom(-112,-196,17,2);orc(118,-178,1);orc(124,-166,2);orc(112,-164,3);lia(-138,-240,2,120,4,12);lia(136,-244,2,130,7,12);
[[-104,8],[-88,12],[-96,-3],[90,10],[106,7],[98,-4],[120,12]].map((p,i)=>{skul(p[0],p[1]+4,i)});for(i=0;i<5;i++)bl(-134+(i>2?1:0)*250+i*7,14,-2.2+i*.4,26,8,LB,{herz:1,k:i})},
falle:()=>{var i;for(i=0;i<11;i++){var a=-3.05+i*.29;bl(0,6,a,44+hs(i,1,2)*20,8,JU,{v:.4+i%2*.1,k:i,bieg:(i-5)*.14})}
function maul(x,y,g,w,auf){lin(0,4,x*.6,y*.4,JU[2],6);lin(0,4,x*.6,y*.4,JU[4],2);lin(x*.6,y*.4,x,y,JU[2],6);lin(x*.6,y*.4,x,y,JU[4],2);
[1,-1].map(s=>{var a=w+s*auf,nx=cos(a),ny=sin(a);for(var i=-g;i<=g;i+=.6)for(var j=0;j<g*.8;j+=.6){var q=i*i/g/g+j*j/(g*g*.62);if(q>1)continue;var X=x+cos(a)*(i+g)+sin(a)*s*j*.9,Y=y+sin(a)*(i+g)-cos(a)*s*j*.9;Q(X,Y,j<g*.52?RA:JU,j<g*.52?.56+j/g*.5-abs(i)/g*.14+(hs(i|0,j|0,3)<.08?.3:0):.55-j/g*.12)}
for(i=-g*.86;i<=g;i+=g/6){var e=sq(1-i*i/g/g)*g*.0,X=x+cos(a)*(i+g),Y=y+sin(a)*(i+g);lin(X,Y,X-sin(a)*s*9+cos(w)*4,Y+cos(a)*s*9+sin(w)*4,JU[6],1)}})}
maul(-34,-58,17,-2.5,.3);maul(40,-44,14,-.5,.06);maul(4,-72,27,-1.0,.48);san(28,-101,1);lin(22,-106,16,-92,LD[4],2);bre(62,-62,84,-92,3,HO,{v:.7});klu(86,-95,3,5,EI,{rau:0,v:.7});
bre(-34,-10,-34,12,4,HO,{});bre(34,-10,34,12,4,HO,{});bsch(108,30,[t('falle1'),t('falle2')],-.03,4,HO,0,-22)},
altar:()=>{var x,y,i,s=ST;rel(-84,-52,84,14,(x,y)=>{var X=abs(x);if(y>10)return 0;if(y>-12)return X<82?24+mi(4,mi(82-X,y+12)):0;if(y>-40)return X<62?12+(abs(((x+300)%31)-15)<9&&abs(y+26)<8?-5:0):0;return X<76?30+mi(5,mi(76-X,mi(y+52,-39-y))):0},s,{k:6,v:.55,moos:.36,riss:1,tief:.06});
klu(-20,-60,32,13,BZ,{rau:.01,v:.6,oben:-62,korn:.06});for(x=-31;x<32;x++)for(y=-6;y<7;y++)if(x*x/961+y*y/38<1)Q(-20+x,y-62,y<-2?BZ:WS,y<-2?.35:.86-x*.004);kas(-46,-60,2,8,WS[5]);[[-42,-74],[-2,-78],[8,-64]].map(p=>{kas(p[0]-3,p[1],7,1,WS[5]);kas(p[0],p[1]-3,1,7,WS[5])});
// Abtropfgestell mit Schädeln, Handtuch
lin(24,-52,24,-68,HO[5],2);lin(70,-52,70,-68,HO[5],2);lin(22,-56,72,-56,HO[6],2);[32,47,62].map((x,i)=>{skul(x,-56,i);lin(x+7,-64,x+7,-54,HO[4],2)});P(38,-50,SE[6]);kas(46,-49,1,3,SE[6]);for(y=-50;y<-18;y++)for(x=-72;x<-50;x++)if(y<-22-hs(x>>1,1,1)*4)Q(x,y,y%9<2?RA:WS,.7+sin(x*.7)*.14);
bre(-44,-10,-44,16,4,HO,{});bre(44,-10,44,16,4,HO,{});bsch(118,30,[t('altar1'),t('altar2')],.02,6,HO,0,-26)},
stele:()=>{var s=ST;rel(-46,-150,48,12,(x,y)=>{var u=x+y*.09,X=abs(u);if(y>8||X>38||y<-128-sq(ma(0,1-u*u/1444))*17)return 0;var h=20+mi(6,38-X),r=pow(u/24,2)+pow((y+106)/20,2);if(r<1)h+=8*sq(1-r)-(abs(X-9)<4&&abs(y+110)<3?9:0)-(X<13&&abs(y+97-u*u*.03)<2.4?9:0);else if(y>-82&&y<-33)h=20;else if(y>-26&&(flo((u+60)/11)+flo(y/11))%2)h-=4;return h},s,{k:12,v:.58,moos:.34,riss:1,tief:.06});
for(var y=-80;y<-54;y++)for(var x=-33;x<42;x++)Q(x-y*.03|0,y,s,.74+(rau(x/7,y/5,3)-.5)*.16);text(t('stele1'),4,-78,1,s[0],0,s[8]);text(t('stele2'),4,-66,1,s[0],0,s[8]);text(t('stele3'),3,-54,2,RA[2],0,s[9]);for(var i=0;i<6;i++)bl(-34+i*3,12,-2.7+i*.3,24,7,LB,{herz:1,k:i});bl(34,10,-1,28,8,TL,{herz:1});},
hand:()=>{var S=[[0,14,0,-30,19,17],[-12,-34,12,-36,17,17,3],[-10,-48,12,-50,15,15,4],[-22,-58,-30,-92,7,6,4],[-8,-62,-10,-112,7.5,6,5],[6,-62,9,-116,7.5,6,5],[19,-58,25,-100,7,5.5,4],[24,-36,44,-60,8,6,6],[-30,-92,-24,-104,6,5,5],[25,-100,20,-112,5.5,5,5]];rel(-44,-126,54,14,(x,y)=>y>9+rau(x/4,1,1)*4?0:str(x,y,S)-(abs(rau(x/13,y/11,4)-.5)<.02?3:0),ST,{k:4,v:.56,tief:.09,moos:.3,riss:1});
for(var i=0;i<16;i++)klu(-34+i*4.6,9+hs(i,1,1)*5,6,4,i%3?ER:MO,{k:i,v:.6});lin(-9,-106,-34,-62,SL[4],2);lin(-9,-106,30,-62,SL[4],2);bsch(98,30,[t('hand1'),t('hand2')],.05,5,HO,-2,-64);orc(9,-118,1);lia(43,-60,1,50,2,2)},
fels:k=>{var br=.8+hs(k,1,1)*.35,ho=.75+hs(k,2,1)*.4;rel(-52,-52,56,14,(x,y)=>{var h=0;[[6,-16*ho,42*br,32*ho,30],[k&4?-28:26,-2,22,16,20],[k&4?36:-34,2,16,12,16]].map(e=>{var q=pow((x-e[0])/e[2],2)+pow((y-e[1])/e[3],2)+(rau(x/9,y/8,k%99)-.5)*.3;if(q<1&&y<10)h=ma(h,e[4]*sq(1-q)+3)});return h},ST,{k:k%99,v:.5,moos:.52,riss:1,tief:.07});var i;if(k%3<1)brom(14,-42*ho,20,k);else if(k%3<2)for(i=0;i<6;i++)bl(-4+i*3,-40*ho,-2.7+i*.42,24,8,TL,{herz:1,k:i});if(k&8)for(i=0;i<7;i++)pilz(-36+i*5,8-(i%2)*4,4,GE,5+i%3*2)}};


// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>dr(x,y,sx,sy,k))}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(SE,.26+w*.34+(g>.72?.2:0)-mi(.16,n/700)+(n<16?.2:0)+(nt&&w>.7?.2:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 Laub, 2 Moos, 3 schwarze Erde, 4 Kriechkraut, 5 Lehmpfad und Weg, 6 Schlamm, 7 Pflaster, 8 Pfütze, 9 Wasser, 10 Zunge
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,ZU=L.zu;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puf(0,OY,2080,1248);
var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(300,150,4),n5=R2(170,80,5),n6=R2(22,14,6),n7=R2(9,7,7),nass=b.wasser||H.lauf&&H.lauf.fluss,nw=netz(H.nass),we=netz((x,y)=>b.strasse?abs(y-H.wegY(x)):999),
li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sq(u*u+v*v)}),pf=netz((x,y)=>H.lauf||ZU?999:y<760?abs(x-L.pfad(y)):999),
zu=netz((x,y)=>{if(!ZU||y<ZU[0]-16||y>ZU[1])return 9;var q=(y-ZU[0])/(ZU[1]-ZU[0]),h=48+ma(0,q)*82;if(y>ZU[1]-70)h*=sq(ma(.004,1-pow((y-ZU[1]+70)/70,2)));return mi(9,abs(x-L.pfad(y))/h)}),
fl=(P,s)=>netz((x,y)=>{var m=9;P.map(p=>{m=mi(m,hyp((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,s)*.62))});return m}),pu=fl(L.pf,41),mu=fl(L.maul,44);
for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*12+n3(i,j)*7+n7(i,j)*2+hs(i,j,4)*.9;
for(n=0;n<900;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*8,z()*.8-.4,(z()<.45?1:-1.2)*(1+z()*1.8),.2)}
// Zu jedem Schlund führen Sandalen. Zurück führt nichts
L.maul.map((p,k)=>{var w=Math.atan2(p[1]-800,p[0]-1040),l=230;for(i=0;i<9;i++){q=1-i/9;var s=i%2?1:-1;x=p[0]-cos(w)*(l*q+p[2]*.9)-sin(w)*s*8;y=p[1]-sin(w)*(l*q*.8+p[3])+cos(w)*s*6;druck(x,y,8.5,4.8,w,4.6,1);druck(x-cos(w)*11,y-sin(w)*9,4.4,4,w,4.6,.7)}});
var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:5+rau(i/38,1,b.seed%83)*20+rau(i/7,2,3)*7;
var schnee=b.schnee,br=b.strasse===2?37:24;o=0;
for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;if(j<18&&y<OY+KA[i]){ART[o]=9;continue}
var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,v=.5+d*.055+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.12-ma(0,mi(.17,(k-.8)*.22));
if(nn>fr*18){art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+4)c=SM[1]}
else{var w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),p=(y<770?pf(i,j):999)+fr*34,zz=zu(i,j)+fr*.1,pp=pu(i,j)+fr*.4,m=n2(i,j)*.7+n4(i,j)*.42+fr*.5,kr=n4(i,j)*.45+n1(i,j)*.4+fr*.42+(k<.8?(k-.8)*.18:0),er=n5(i,j)*.7+n2(i,j)*.2+fr*.4;
if(nn>-34+fr*40){art=6;c=T(SM,v+(nn+30)*-.004,x,y)}
else if(w<br){if(b.strasse===2){art=7;var ys=y+hs(flo(x/29),2,8)*3,ze=flo(ys/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=ys-ze*14;c=hs(spa,ze,9)<.09||fx<2||fy<2?MO[1+(h>.5)]:T(PF,v+.04+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(LM,v+.02-(sr<4?.13:0)+(sr>4&&sr<7?.06:0),x,y)}}
else if(zz<1){art=10;
// Zunge: Platten in Bogenreihen, Furche in der Mitte, Rand wölbt sich
var mx=x-L.pfad(y),yy=y+mx*mx*.0034,re=flo(yy/36),u1=mx+(re&1)*34+hs(re,1,8)*15+680,sp=flo(u1/68),gx=u1-sp*68,gy=yy-re*36,ka=mi(gx,68-gx,gy*1.2,(36-gy)*1.2)+n7(i,j)*3-1.4;
c=ka<1.3?(h<.3?MO[1]:ZG[h<.7?1:2]):hs(sp,re,9)<.03?T(MO,v,x,y):T(ZG,v+.02+(hs(sp,re,7)-.5)*.16+(gx<6||gy<5?.09:gx>62||gy>31?-.09:0)-ma(0,.3-abs(mx)*.026)+(abs(mx+17)<5?.07:0)-mx*.0009+(zz>.8?(mx<0?.02:-.16)-(zz-.8)*.5:0)+(hs(i>>1,j>>1,6)<.05?.12:0),x,y);if(rau(x/26,y/17,46)-zz*.1<.09)c=T(MO,v+(dr(x,y,5,4,36)-.5)*.3,x,y)}
else if(zz<1.1){art=3;c=T(ER,v-.2,x,y)}
else if(mu(i,j)+fr*.3<1.3){art=3;c=T(ER,v-.1,x,y)}
else if(pp<1){art=8;q=rau(x/40,y/7,33);c=pp>.9?SM[1]:pp>.8?PZ[5]:T(PZ,.3+q*.34+(rau(x/70,y/22,35)-.5)*.4-(pp>.7?.1:0),x,y)}
else if(pp<1.32){art=6;c=T(SM,v,x,y)}
else if(p<22){art=5;c=T(LM,v,x,y)}
else if(m>.665){art=2;c=T(MO,v-.02+(dr(x,y,7,5,36)-.5)*.36,x,y)}
else if(kr>.5){art=4;c=T(KR,v-.03+(dr(x,y,6,5,37)-.5)*.4,x,y)}
else if(er<.4){art=3;c=T(ER,v-.02,x,y)}
else if(er>.56&&k<1.1){art=5;c=T(LM,v-.08+(dr(x,y,9,5,38)-.5)*.2,x,y)}
else{art=1;c=T(h>.4?WE:ER,v-.1+(dr(x,y,7,4,39)-.5)*.34,x,y)}
if(schnee&&art!==8&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(w<br||zz<1?.56:.34)){c=T(SN,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1?.12:0),x,y);art=0}}
ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
function bei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
function mitte(x,y){return li(ma(0,mi(GB-1,x>>1)),ma(0,mi(GH-1,(y-OY)>>1)))}
for(n=0;n<14000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.84:1.14);
// Wurzelnetz: läuft von den Bäumen weg, gabelt sich, taucht unter und wieder auf
function wurzel(x,y,w,l,dick,tief){var a=w,k=x*7+y|0,N=[],r=k%3?RI:FG;for(var s=0;s<l;s++){a+=(rau(s/20,k,3)-.5)*.16;x+=cos(a);y+=sin(a)*.72;var D=dick*(1-s/l*.8)*(rau(s/21,k,5)>.2?1:.3),t=bei(x,y);if(t===9||t===8||t===7||t===10&&s>40)break;if(tief&&s>18&&hs(s,k,8)<.02)wurzel(x,y,a+(hs(s,k,9)<.5?-.7:.7),l*.55,D*.75,tief-1);if(D>.9)N.push([x,y,D,s])}
function rund(f,dx,dy,c){N.map(q=>{var r=q[2]*f,c1=c(q[3]);for(var j=cei(-r);j<=r;j++){var m=sq(r*r-j*j)|0;for(var i=-m;i<=m;i++)P(q[0]+dx*q[2]+i,q[1]+dy*q[2]+j,c1)}})}
N.map(q=>{if(q[3]%2===0)for(var i=0;i<q[2]+2;i++)ton(q[0]+3,q[1]+q[2]+i,.8)});rund(1.05,0,.12,()=>UM);rund(.84,0,.05,s=>r[2+(hs(s>>2,k,4)*2|0)]);rund(.62,-.12,-.16,s=>rau(s/13,k,6)>.66?MO[3]:r[4+(hs(s>>2,k,5)*1.6|0)]);rund(.24,-.2,-.42,s=>rau(s/13,k,6)>.66?MO[5]:r[6+(hs(s>>1,k,7)*1.6|0)])}
L.map(o=>{var B=o.art==='brett',F=o.art==='feige';if(!B&&!F||o.y>1210)return;var m=o.zier!=null?3:9;for(i=0;i<m;i++){a=o.zier!=null?(o.y<400?.9+i*.6:o.x<1040?-.5+i*.5:2.7+i*.5):i/m*6.283+hs(o.x,i,3)*.6;wurzel(o.x+cos(a)*(B?78:44),o.y+sin(a)*17+3,a,90+hs(o.x,i,4)*(o.zier!=null?90:170),o.zier!=null?4.4:6,2)}});
// Schlünde: Lippe aus Moos, rote Kehle, Wurzelzähne rundum
L.maul.map((p,k)=>{var X=p[0],Y=p[1],A=p[2],B=p[3];for(y=-B*1.5;y<=B*1.5;y++)for(x=-A*1.4;x<=A*1.4;x++){q=sq(x*x/A/A+y*y/B/B)*(1+(rau((x+99)/11,(y+99)/7,k)-.5)*.16);if(q<1){var ti=ma(0,q-.18);Q(X+x,Y+y,RA,(nt?.16:.05)+ti*.5+(y<0?-.12:.1)*q+(abs(rau(x/20,y/3,k+3)-.5)<.05?.12:0)+(nt?(1-q)*.5:0))}else if(q<1.27){var li1=1-abs(q-1.13)/.14;Q(X+x,Y+y,rau(x/9,y/6,k+5)>.42?MO:ER,.32+li1*.3-(x/A*.12)-(y/B)*(y<0?.1:-.06))}}
for(i=0;i<17;i++){a=i/17*6.283+.1;q=hs(i,k,4);var l=(7+q*8)*(sin(a)>0?.9:1),ex=X+cos(a)*A*1.02,ey=Y+sin(a)*B*1.04;bre(ex,ey-(sin(a)>.3?3:0),ex-cos(a)*l*.9,ey+(sin(a)>.3?-l*.9:l*.75),5,KN,{w2:1,rund:1,v:.66,k:i})}});
// Moospolster und Kriechkraut
for(n=0;n<460;n++){x=z()*2080;y=OY+z()*1248;if(bei(x,y)===2){q=4+z()*8;klu(x+1,y+2,q,q*.5,MO,{v:.2,korn:.1,k:n});klu(x,y,q,q*.55,MO,{v:.5+z()*.12,korn:.4,k:n})}}
for(n=0;n<5800;n++){x=z()*2080;y=OY+z()*1248;q=bei(x,y);if(!(q===4||q===2&&z()<.1||q===3&&z()<.05||q===1&&z()<.05||q===7&&z()<.03||q===10&&z()<.012))continue;i=2+z()*3.4;var kv=.42+z()*.34;ton(x+2,y+i,.66);ton(x+3,y+i,.7);for(j=-i*.6;j<=i*.6;j++){a=sq(ma(0,1-j*j/(i*i*.36)))*i;for(var u=-a;u<=a;u++)Q(x+u,y+j,z()<.004?JU:KR,kv-j*.06-u*.02+(abs(u)<.8?.14:0))}}
// Laub: viele kleine, darüber einzelne Riesenblätter mit Adern
for(n=0;n<8000;n++){x=z()*2080;y=OY+z()*1244;q=bei(x,y);if(q===9||q===0||z()>[0,.6,.14,.3,.06,.16,.14,.08,.05,0,.05][q]*(mitte(x,y)>.8?1.2:.6))continue;var fr1=z(),r1=fr1<.62?WE:fr1<.9?KR:GR,vv=.4+z()*.34;a=z()*3.14;for(i=-3;i<4;i++)for(j=0;j<(abs(i)<3?2:1);j++){ton(x+cos(a)*i+1,y+sin(a)*i*.6+j+1,.76);Q(x+cos(a)*i,y+sin(a)*i*.6+j,r1,vv-j*.16+(abs(i)<2?.05:0))}}
for(n=0;n<250;n++){x=z()*2080;y=OY+20+z()*1210;q=bei(x,y);var mt=mitte(x,y);if(q>8||q===0||q===7||mt<.45&&z()<.75||H.lauf&&H.lauf.rand(x,y)<14&&z()<.8)continue;var l1=20+z()*(mt>.8?34:18),w1=l1*(.16+z()*.13),a1=z()*6.283,o1={flach:.62,k:n,bieg:z()-.5,herz:n%3===0,riss:n%4===0?.3:0,ri:5};bl.sch(x+3,y+4,a1,l1,w1,o1);bl(x,y,a1,l1,w1,[WE,WE,KR,LB,WE,GR][n%6],Object.assign({v:.44+z()*.1},o1))}
// Blütenblätter und kleine Steine
for(n=0;n<260;n++){x=z()*2080;y=220+z()*1210;q=bei(x,y);if(q===9||q===0)continue;if(n%3){i=1.4+z()*3.4;for(j=0;j<i;j++)ton(x+i*.4+j,y+i*.6+1,.7);klu(x,y,i,i*.7,ST,{rau:.18,v:.5,korn:.1,k:n})}else{r1=n%2?OR:GE;for(i=0;i<5;i++)kas(x+(z()-.5)*30,y+(z()-.5)*16,2+(i&1),2,r1[3+(i%3)])}}
// Sonnenlöcher im Blätterdach: harte helle Flecken, dazwischen Dämmerung
if(!schnee)for(n=0;n<62;n++){x=z()*2080;y=300+z()*1040;var rx=12+z()*44,ry=rx*(.3+z()*.16),fa=nt?1.14:ad?1.14:1.24;for(j=-ry*1.2;j<=ry*1.2;j++)for(i=-rx*1.2;i<=rx*1.2;i++){q=i*i/rx/rx+j*j/ry/ry;if(q<1+(rau((x+i)/9,(y+j)/6,61)-.5)*1.4)ton(x+i+j*.5,y+j,fa)}}
// Kante zum Horizont: dichtes Unterholz
if(KA[GB>>1])for(x=-10;x<2090;x+=9+z()*12){y=OY+KA[ma(0,mi(GB-1,x>>1))]+8;for(i=0;i<4;i++)bl(x,y,-2.5+i*.6+(z()-.5)*.3,13+z()*14,4+z()*3,i%2?LB:TL,{herz:1,v:.32,k:x|0,ri:9})}
if(nt)mond(Z.d,.5);
g.drawImage(lege(Z.d,2080,1248),0,OY);hoch=null}
bl.sch=(x,y,a,l,w,o)=>{for(var i=0;i<l;i+=1){var q=i/l,W=w*sin(pow(q,.7)*3.14);a+=o.bieg/l;x+=cos(a);y+=sin(a)*.62;for(var s=-W;s<W;s++)ton(x-sin(a)*s,y+cos(a)*s*.62,.86)}};

// Ferne: grüner Dunst, Wasserfall, Stufentempel, drei Reihen Dschungel, Lichtbahnen
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,q,m=LA.blick,see=b.wasser===1,sm=m<1040?1:-1;Z=puf(0,0,2080,N);
var D=ad?R('2c14364a1f4c742f5ca84a66dc7468f8ac74ffdc9c'):nt?R('0a1a2c10283c183a4e24506234687a5088947cb0b4'):R('1c4a442c66544686666ea87aa0c890d0e4a8f4f6cc');
for(y=0;y<N;y+=2)for(x=0;x<2080;x+=2){q=hyp((x-m)/520,(y-112)/150);var v=.95-q*.5+(rau(x/120,y/40,s)-.5)*.22+(((x+y*.9-m)%150+150)%150<34+rau(x/80,1,s)*22?.09:0),c=T(D,v,x,y);Z.d[y*2080+x]=Z.d[y*2080+x+1]=Z.d[y*2080+2080+x]=Z.d[y*2080+2081+x]=c}
// Stufentempel und Wasserfall im Dunst
var F1=ad?R('6a30567c3a5c904864'):nt?R('1634481c4054244c60'):R('5c927a6ca0847eae8e'),tx=m-sm*96;for(i=0;i<6;i++)for(y=0;y<15;y++)for(x=-88+i*13;x<=88-i*13;x++)P(tx+x,170-i*15-y,F1[abs(x)<9?2:y>12?2:x>50-i*9?0:1]);for(y=0;y<14;y++)for(x=-15;x<16;x++)P(tx+x,80-y,F1[abs(x)<5&&y<10?0:1]);
var wx=m+sm*92;for(x=-60;x<61;x++){var o=76-abs(x)*.16-rau(x/9,1,s)*9;for(y=0;y<o;y++)P(wx+x*1.3,170-y,F1[rau(x/7,y/14,s)>.5?1:0])}for(y=84;y<180;y++)for(x=-9-(y-84)*.05;x<10+(y-84)*.05;x++)P(wx+x,y,T(D,.8+(rau(x/1.7,y/20,s)-.5)*.5,x,y));
for(i=0;i<3;i++){var r=[ad?R('5a28506a32587c3e60'):nt?R('12303e183a481e4450'):R('3c7a62488a6c569a78'),ad?R('3a1a3e482248562c50'):nt?R('0c2230102a38153240'):R('1e544628624e347256'),ad?R('1e0e2628142e341c36'):nt?R('0614200a1c280e2430'):R('0a2c2610382e174636')][i],ab=[46,84,150][i],un=[168,186,206][i]-(see?26:0);
for(x=-20;x<2100;x+=ab*(.5+hs(x|0,i,s))){if(abs(x-m)<[70,120,190][i])continue;var W=[4,9,17][i]*(.6+hs(x|0,i+4,s)*.7);for(y=0;y<un+6;y++){var w1=W/2+(y>un-30?pow((y-un+30)/30,2)*W*.8:0),mx=x+sin(y/60+x)*3;for(q=-w1;q<w1;q++)P(mx+q,y,r[q<-w1*.4?2:q>w1*.4?0:1])}
// hängende Lianen
if(hs(x|0,7,s)<.6)for(q=0;q<=1;q+=.008)kas(x+q*ab*1.3,30+i*12+sin(q*3.14)*(40+hs(x|0,8,s)*40),i>1?2:1,2,r[0])}
for(x=0;x<2080;x++){var fe=ma(0,1-abs(x-m)/(300-i*40)),ob=[44,34,24][i]+rau(x/40,i,s+3)*[34,38,30][i]+hs(x>>2,i,s)*6-fe*[30,34,40][i],u=un-4-rau(x/28,i,s+6)*[16,26,30][i]*(1-fe*.7)-hs(x>>2,i+3,s)*7;for(y=0;y<ob;y++)P(x,y,r[rau(x/6,y/5,s+i)>.62?2:rau(x/14,y/9,s+i)>.5?1:0]);for(y=flo(u);y<(see?un:N);y++)P(x,y,r[rau(x/6,y/5,s+i+9)>.64?2:rau(x/14,y/9,s+i)>.5?1:0])}
for(x=10;x<2080;x+=[60,80,96][i]*(.6+hs(x|0,i,s+1)*.8))if(abs(x-m)>90+i*50){var h1=[14,24,36][i];for(q=0;q<6;q++){var a=-2.9+q*.52;for(y=0;y<h1*1.5;y++){var X=x+cos(a)*y,Y=un-14-i*3+sin(a)*y+y*y/h1*.34;kas(X,Y,2+i*(y<h1?1:0),2,r[q%3])}}}}
if(see)for(y=un-2;y<N;y++)for(x=0;x<2080;x++)P(x,y,wasserfarbe(x,y,(y-un)*2+8));
// Lichtbahnen schräg durch den Dunst
if(!nt)for(i=0;i<5;i++){q=m-150+i*74+hs(i,1,s)*30;for(y=0;y<N;y++)for(x=0;x<16+i*3+y*.1;x++)if((x+y)%3)ton(q-y*.62+x,y,1.13)}
else for(i=0;i<60;i++){x=hs(i,2,s)*2080;y=130+hs(i,3,s)*70;kas(x,y,2,2,i%2?LE[3]:LF[2])}
if(nt){var K=Z.d.slice();mond(Z.d,.4);for(i=0;i<K.length;i++)if((K[i]&255)>180&&(K[i]>>16&255)>190||K[i]===LE[3])Z.d[i]=K[i]}
g.drawImage(lege(Z.d,2080,N),0,0)}
// Blätterdach über den Stämmen: Laubwolken, Riesenblätter und Lianen von oben herab
function dach(g){var m=LA.blick,z=H.zufall(9),i,x,B=[],hoehe=b.wasser===1?-14:0;var S=bild(2080,330,0,0,()=>{for(x=-20;x<2110;x+=46){var q=mi(1,abs(x-m)/360);B.push([x+z()*20,4+hoehe+q*30+z()*16,44+z()*22,24+q*18])}krone(B,LB,b.seed%97,.3,GROB,14);
for(i=0;i<46;i++){x=z()*2080;var q=mi(1,abs(x-m)/300);if(q<.45)continue;lia(x,hoehe+26+q*20,1+(z()*3|0),90+z()*190*q,i*7,26)}
for(i=0;i<74;i++){x=z()*2080;q=mi(1,abs(x-m)/320);bl(x,hoehe-8+z()*14+q*14,1.57+(z()-.5)*1.5,34+z()*40*q,9+z()*7,[LB,TL,JU,LB][i%4],{herz:i%3>0,riss:i%3?0:.3,k:i,v:.4+z()*.12,bieg:(z()-.5)*.8,ri:7})}},{um:1,ohneSchnee:1});g.drawImage(S.c,-m,-374)}

// Kleinigkeiten
function ha(x,y){bre(x,y,x,y+13,4,HO,{})}
function taro(k,ph,g){for(var i=0;i<7;i++){var d=[0,6,1,5,2,4,3][i]-3,a=-1.57+d*.42,l=26*g+hs(i,k,1)*10,X=d*2+cos(a)*l+(ph||0)*(i%2?3:-2),Y=-l*(.9-abs(d)*.12);for(var q=0;q<1;q+=.03)kas(d*2+(X-d*2)*q*q,Y*q,2,2,JU[2]);bl(X-cos(a)*6,Y-3,d<0?2.5-d*.0:.64,30*g,12*g,k%2?TL:LB,{herz:1,k:k+i,v:.5+(i%2)*.06,bieg:d<0?-.5:.5})}}
function monstera(k,g){for(var i=0;i<8;i++){var d=[0,7,1,6,2,5,3,4][i]-3.5,a=-1.57+d*.4;lin(d*2,2,d*7,-12*g-10+abs(d)*4,JU[1],2);bl(d*7,-12*g-8+abs(d)*4,a,33*g,13*g,LB,{herz:1,riss:.46,k:k+i,v:.5+(i%2)*.07,bieg:d*.16,ri:7})}}
var K={
// immer da
suppe:[150,84,()=>{[[-34,0,46],[-14,4,36],[-52,4,30]].map((p,i)=>{bl(p[0],p[1],-2.7+i*.7,26,6,JU,{k:i});bl(p[0],p[1],-.5,22,6,JU,{k:i});var h=p[2];for(var y=-h;y<2;y++){var q=(y+h)/h,W=9*(.72+.42*sin(q*2.6))*(q>.8?1-(q-.8)*3.4:1);for(var x=-W;x<=W;x++)Q(p[0]+x,p[1]+y,rau(x/3,y/4,i)>.62?RA:JU,.56-x*.03)}klu(p[0],p[1]-h,9,3.6,RA,{v:.7,rau:0});klu(p[0],p[1]-h,6,2,JU,{v:.2,rau:0});bl(p[0]-6,p[1]-h-2,-1.1,20,6,RA,{herz:1,v:.6})});lin(-32,-46,-20,-66,EI[6],2);kas(-22,-69,4,4,EI[7]);ha(34,-14);bsch(82,42,[t('suppe1'),t('suppe2'),t('suppe3')],-.03,3,HO,26,-52)},[44,7]],
ameisen:[140,64,()=>{for(var y=-30;y<7;y++)for(var x=-30;x<31;x++){var w=28*pow((y+32)/38,.7);if(abs(x)<w+hs(x,y>>1,3)*3)Q(x-22,y,LM,.5-x/w*.24+(hs(x>>1,y,4)-.5)*.5)}klu(-22,-29,5,3,ER,{v:0});[[-36,-12],[-10,-6],[-24,-16]].map(p=>{klu(p[0],p[1],3,2,ER,{v:0})});bl(-22,-30,-.6,13,4,JU,{});san(-4,2,1);ha(28,-10);bsch(90,28,[t('ameisen1'),t('ameisen2')],.04,3,HO,24,-34)},[36,7]],
pegel:[80,96,()=>{bre(-14,-84,-12,8,11,HO,{v:.66,k:3,zack:4});for(var i=0;i<9;i++)kas(-19,-78+i*9,i%3?5:10,1,TINTE);[t('pegel1'),t('pegel2'),t('pegel3')].map((s,i)=>{bre(-8,-8-i*28,-8+s.length*7+9,-9-i*28,12,HO,{v:.6,k:i,zack:3});text(s,s.length*3.5-3,-13-i*28,1,i>1?FARBE:TINTE)});klu(-12,8,20,5,SM,{v:.4,rau:.2});klu(8,7,7,5,EI,{rau:.03,v:.6,unten:8})},[26,6]],
abkuerz:[130,70,()=>{ha(-34,-24);ha(26,-24);bsch(104,30,[t('kurz1'),t('kurz2')],.03,5,HO,-4,-54);for(var i=0;i<9;i++)bl(-46+i*11,7,-1.57+(i-4)*.12,24+hs(i,1,1)*16,6,LB,{herz:i%2,k:i,v:.46});lia(40,-56,2,46,3,8)},[44,6]],
wachs:[134,78,()=>{lin(-36,0,8,-2,KN[2],3);for(var i=0;i<5;i++)for(var j=0;j<26;j++)kas(-32+i*8+sin(j/26*2.6)*-5,-j,2,1,T(KN,.8-j*.012,i,j));skul(18,2,1);for(i=0;i<6;i++){var X=-28+i*9;lin(X,-8,X+(i-2)*2,-34-i%3*9,JU[2],2);orc(X+(i-2)*2,-37-i%3*9,i,i%3===1?WS.concat(WS[5]):OR)}orc(14,-15,2);bl(-20,4,-2.7,18,5,LB);bl(8,4,-.4,18,5,LB);ha(6,4);bsch(122,15,[t('wachs')],-.02,6,HO,2,-1)},[38,7]],
// wechselnd
kostprobe:[110,66,()=>{for(var i=0;i<9;i++)bl(-34+i*4,-34+abs(i-4),1.57+(i-4)*.13,26,4.4,GE,{v:.55,ri:99,bieg:(4-i)*.12,k:i});lin(-18,-50,-18,-30,JU[1],5);for(i=0;i<3;i++)kn(-2+i*5,4,2+i*6,-5);ha(28,-10);bsch(66,28,[t('banane1'),t('banane2')],.04,4,HO,24,-36)},[34,6]],
togo:[130,92,()=>{bre(-50,-74,-52,8,6,FG,{rund:1});bre(50,-74,52,8,6,FG,{rund:1});bre(-56,-72,56,-74,6,FG,{rund:1,rinde:1});[-32,-6,22].map((x,i)=>{lin(x,-72,x,-60,WS[4]);klu(x,-42,9+i,19,WS,{v:.6,rau:.05,korn:.3});for(var j=0;j<7;j++)lin(x-9,-56+j*5,x+9,-52+j*5,WS[1+j%2]);i===1&&san(x+3,-21,1);i===2&&kas(x-3,-62,7,4,EI[5])});for(var j=0;j<8;j++)lin(-50,-70+j*4,-50+j*3,-72,WS[3]);bsch(52,15,[t('togo')],-.03,4,HO,0,-14);ha(0,-2)},[50,6]],
duft:[110,62,()=>{for(var i=0;i<5;i++){var a=-1.3+i*1.257;bl(-14+cos(a)*8,-6+sin(a)*4,a,28,15,RA,{flach:.55,v:.52,ri:99,herz:1,k:i})}for(i=0;i<46;i++)klu(-14+(hs(i,1,2)-.5)*62,-6+(hs(i,2,2)-.5)*28,1.6,1.2,WS,{rau:0,v:.7});klu(-14,-7,12,6,RA,{v:.72,rau:.03});klu(-14,-8,8,3.4,ER,{v:0});ha(30,-4);bsch(60,15,[t('duft')],.05,2,HO,26,-18);bre(24,-36,30,-22,4,HO,{v:.7});bre(32,-36,31,-22,4,HO,{v:.6})},[36,8]],
wetter:[120,100,()=>{ha(-34,-8);ha(34,-8);bsch(104,60,[t('wetter1'),t('wetter2'),t('wetter3'),t('wetter4')],0,8,HO,0,-70);bl(-54,-80,-.12,112,13,LB,{v:.5,bieg:.24,ri:8});for(var i=0;i<4;i++)kas(-40+i*26,-54+i%2*9,1,5,PZ[5])},[42,6]],
grab:[116,82,()=>{klu(0,6,34,8,ER,{k:3,v:.6,korn:.5});for(var y=-60;y<6;y++)for(var x=-38;x<39;x++)if(y>-44||x*x/1444+pow((y+44)/17,2)<1)rau(x/9,y/8,9)>.7?Q(x,y,MO,.6-x*.006):Q(x,y,ST,.62-x*.005+(y<-54?.14:0)+(rau(x/8,y/7,4)-.5)*.2);[t('grab1'),t('grab2'),t('grab3')].map((s,i)=>{text(s,0,-51+i*12,1,ST[0],0,ST[8])});[[-36,9,8,14],[-20,10,5,6],[34,9,9,16],[46,10,5,9],[8,11,4,5]].map((p,i)=>{pilz(p[0],p[1],p[2],i%2?GE:GR,p[3])})},[40,7]],
schnecke:[140,62,()=>{klu(-22,-16,24,21,TO,{rau:.02,v:.62,unten:4,korn:.1});for(var a=0;a<16;a+=.03){var q=1-a/16;kas(-22+cos(a)*20*q,-16+sin(a)*17*q,2,2,TO[a%6.28<3?1:2])}klu(-2,0,12,6,LD,{v:.05,rau:.05});kas(-15,3,30,3,KN[4]);ha(34,-8);bsch(80,28,[t('haus1'),t('haus2')],.04,5,HO,30,-34)},[38,7]],
beet:[70,70,()=>{for(var y=-26;y<27;y++)for(var x=-22;x<23;x++){var q=x*x/484+y*y/676;if(q<1&&q>.03+rau(x/4,y/4,2)*.09)Q(x,y-22,q>.86?BZ:RA,.62-x*.012+(abs(x)<3||abs(y)<3?.2:0))}for(var i=0;i<7;i++)bl(0,-20,-2.6+i*.36,28+i%2*7,6,JU,{k:i,herz:1,bieg:(i-3)*.2})},[20,6]],
panzer:[80,64,()=>{for(var y=-42;y<4;y++)for(var x=-22;x<23;x++){var W=20-pow(sin((y+42)/46*3.1),2)*4;if(abs(x)<W&&!(y<-32&&abs(x)<9))Q(x,y,BZ,.6-x*.012+(abs(abs(x)-8)<1.5&&y<-20?.1:0)-(abs(x)<1?.24:0)-(y>-18&&abs(y%8)<1?.2:0))}[[-9,-40],[0,-36],[9,-40],[-20,-30],[20,-28],[-4,-20]].map((p,i)=>{bl(p[0],p[1],-1.57+(i-2.5)*.5,22,6,LB,{herz:1,k:i})});orc(6,-24,1);lia(0,-34,3,30,2,30)},[24,6]],
masken:[110,86,()=>{[-32,0,32].map((X,n)=>{bre(X,-30,X,8,4,HO,{});var Y=-48-(n===1?10:0),r=[GR,GE,SE][n];for(var y=-20;y<21;y++)for(var x=-13;x<14;x++)if(x*x/170+y*y/400<1)Q(X+x,Y+y,HO,.6-x*.018+(abs(x)>9?.1:0));kas(X-9,Y-9,18,3,r[3]);kas(X-8,Y-5,5,n===1?2:4,UM);kas(X+3,Y-5,5,n===1?2:4,UM);kas(X-1,Y-3,3,8,HO[7]);if(n<2){for(x=-6;x<7;x++)kas(X+x,Y+10+(n?1:-1)*x*x*.09,1,3,UM)}else{klu(X,Y+11,8,6,RA,{v:.2,rau:0});for(x=-6;x<7;x+=3)kas(X+x,Y+6,2,3,KN[5])}for(x=-2;x<3;x++)bl(X+x*4,Y-18,-1.57+x*.24,15,3,n===1?TL:r,{ri:99,v:.6})})},[42,6]],
eier:[80,40,()=>{bl(-34,6,-.2,70,17,LB,{herz:1,v:.46});for(var i=0;i<17;i++){var X=-10+(hs(i,1,3)-.5)*34,Y=-1+(hs(i,2,3)-.5)*14;klu(X,Y,3.6,3.4,nt?LE:PZ,{rau:0,v:.8,korn:.04});P(X,Y,UM)}},[34,5]],
sandalen:[60,34,()=>{klu(0,2,24,7,SM,{v:.42,rau:.12});san(-10,-2,1);san(10,1,1);klu(-2,5,3,2.4,PZ,{v:.8,rau:0});klu(4,8,2,1.6,PZ,{v:.8,rau:0})},[0,0]],
// Füllgrün
taro:[130,86,k=>{taro(k,0,1)},[30,7]],monstera:[130,86,k=>{monstera(k,1)},[32,7]],brom:[80,50,k=>{brom(0,2,30,k,[GR,OR,GE,RA][k&3])},[20,5]],
heliko:[90,100,k=>{for(var i=0;i<5;i++)bl((i-2)*4,4,-1.57+(i-2)*.36,52+hs(i,k,1)*14,9,LB,{k:i+k,v:.46,bieg:(i-2)*.2,riss:.1});for(i=0;i<2;i++){var X=-8+i*18;lin(X*.4,2,X,-52-i*14,JU[2],2);for(var j=0;j<6;j++)bl(X,-46-i*14-j*5,j%2?-.5:-2.6,14-j*1.6,4,k%2?GR:OR,{ri:99,v:.6})}},[24,6]],
farnk:[130,84,k=>{farn(44+k*5,k*31,0)},[30,7]]};
var STETS=['suppe','ameisen','pegel','abkuerz','wachs'],WECHSEL=['kostprobe','togo','duft','wetter','grab','schnecke','beet','panzer','masken','eier','sandalen'],GRUEN=['taro','monstera','brom','heliko','farnk','taro','brom'];
// Szenen vor der Kampffläche
var SZ={
matte:()=>{bre(-92,-84,-96,12,12,RI,{rund:1,rinde:1,k:2});bre(92,-88,96,12,12,RI,{rund:1,rinde:1,k:3});for(var x=-88;x<89;x++){var q=1-x*x/7744,o=-66+q*40,w=6+q*18;for(var y=o-(abs(x)<58?w*.5*sq(ma(0,1-x*x/3364)):0);y<o+w;y++)Q(x,y,y<o?KR:SL,y<o?.5+(rau(x/5,y/3,2)-.5)*.6-x*.002:.62-(y-o)/w*.4+(((x>>1)+(y|0))%3?0:-.2))}
for(var i=0;i<16;i++)bl(-54+i*7,-36+sin(i/15*3.1)*-6,-1.57+(hs(i,1,1)-.5)*2.4,13,5,LB,{herz:1,k:i});san(62,-46,1);kas(-66,-50,9,5,KN[5]);lin(-64,-46,-70,-28,KN[5],2);for(i=0;i<3;i++)kas(-72+i*2,-28,1,5,KN[5]);orc(4,-46,1);orc(-22,-44,2);lia(-92,-80,2,60,1,10);ha(0,14);bsch(136,30,[t('matte1'),t('matte2')],.02,6,HO,0,-6)},
kraeuter:()=>{klu(0,2,104,18,ER,{k:2,v:.5,rau:.06,korn:.4});for(var i=0;i<14;i++)klu(-98+i*15,14-abs(i-6.5)*.7,8,5,ST,{k:i,v:.55});for(i=0;i<11;i++){bl(-84+i*4,0,-1.57+(hs(i,1,1)-.5)*1.4,15,4,JU,{k:i,herz:1});wedel(-20+i*4,2,-1.57+(hs(i,2,1)-.5),16,i,.3,3)}
// das dritte Beet: eine Hand treibt aus
bre(60,2,62,-22,9,KN,{rund:1});for(i=0;i<5;i++)lin(62,-20,52+i*5,-36+abs(i-2)*3,KN[5],2);bl(62,-18,-.4,14,5,JU,{herz:1});bl(60,-10,-2.8,12,5,JU,{herz:1});orc(62,-37,1);klu(84,-1,8,5,EI,{rau:.03,v:.6});bre(96,-44,92,4,4,HO,{rund:1});klu(91,2,6,7,EI,{rau:.04,v:.6});
[[-66,t('beet1')],[-2,t('beet2')],[56,t('beet3')]].map((p,i)=>{ha(p[0],20);bsch(p[1].length*7+16,15,[p[1]],[.05,-.04,.03][i],i,HO,p[0],8)})}};
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+14,e[0]>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,leuchtet:n==='eier'&&nt}))}
function pilze(g,k){var r=nt?(k%2?LF:LE):k%2?VI:TL;sl(g,bild(90,60,45,48,()=>{for(var i=0;i<9;i++){var x=-28+hs(i,k,1)*56,y=-8+i*1.7;pilz(x,y,4+hs(i,k,2)*5,r,6+hs(i,k,3)*14)}},{leuchtet:1,fuss:[32,8]}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;A.push({x:L.blick,y:374,male:dach});
function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{sl(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
function flach(x,y,m){return L.maul.concat(L.pf).some(q=>hyp(q[0]-x,(q[1]-y)*1.7)<q[2]+m)||L.pilze.some(q=>hyp(q[0]-x,(q[1]-y)*1.4)<m+30)}
function gut(x,y,m){return L.tro(x,y,46)&&!L.nah(x,y,30)&&!flach(x,y,44)&&hyp((x-1040)/300,(y-806)/140)>1&&frei(L,x,y,64)&&(abs(x-L.pfad(y))>(L.zu?120:56)||y>(L.zu?960:760))&&!A.some(q=>q.n&&hyp(q.x-x,(q.y-y)*1.3)<m)}
function pla(n,k,m){for(var t=0;t<160;t++){var x=270+z()*1540,y=430+z()*760;if(gut(x,y,m))return setze(n,x,y,k)}}
L.pilze.map((p,k)=>{A.push({x:p[0],y:p[1],male:g=>{pilze(g,k)}})});
// Im Schlund steckt etwas: ein Schild, das im Boden versinkt, ein Speer samt Helm, ein Arm mit Fackel
L.maul.map((p,k)=>{setze(bild(150,90,75,74,()=>{if(k===0){bre(-6,-20,2,4,5,HO,{});bsch(104,30,[t('fest1'),t('fest2')],.16,3,HO,-4,-44)}else if(k===1){lin(-6,4,14,-62,HO[5],3);bl(13,-60,-1.3,14,4,EI,{ri:99,v:.7});klu(-14,-1,11,9,EI,{rau:.03,v:.6,unten:2});kas(-16,-14,4,8,RA[4])}else{bre(4,4,0,-24,9,KN,{rund:1});for(var i=0;i<4;i++)lin(-1,-24,-7+i*4,-34,KN[5],2);lin(2,-28,16,-52,HO[4],4);klu(17,-56,5,7,nt||ad?FE:GL,{rau:.2,v:.7})}},{um:1}),p[0],p[1]+p[3]*.5)});
['matte','kraeuter'].map(n=>{for(var t=0;t<60;t++){var x=330+z()*1420,y=1244+z()*18;if(L.tro(x-110,y,30)&&L.tro(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&!flach(x,y-60,90)&&!L.some(o=>abs(o.x-x)<190&&o.y>y-90)&&!A.some(q=>q.n&&abs(q.x-x)<330&&q.y>1060)){setze(vorrat.S[n]=bild(260,150,130,106,SZ[n],{fuss:[96,8,2,6],um:2}),x,y);A[A.length-1].br=150;return}}});
if(L.zu)for(i=0;i<30;i++){n=i%2?-1:1;var sx=L.pfad(560)+n*(118+i*5);if(frei(L,sx,560,60)&&!flach(sx,560,50)){setze(bild(150,84,75,70,()=>{ha(-30,-10);ha(30,-10);bsch(92,28,[t('zunge1'),t('zunge2')],n*.04,4,HO,0,-38);lin(n*-40,-46,n*-56,-38,HO[6],3)},{fuss:[36,6]}),sx,560);break}}
STETS.map(n=>{pla(n,0,120)});var S=A.filter(q=>q.n==='ameisen')[0]||{x:0,y:0};spur(S.n&&S,L.filter(o=>o.art==='brett'&&o.y>400).sort((p,q)=>hyp(p.x-S.x,p.y-S.y)-hyp(q.x-S.x,q.y-S.y))[0]);strahl();
// Blattschneiderspur: grüne Linie vom Bau zum nächsten Baum.
function spur(q,o){if(!q||!o)return;var X=q.x-36,Y=q.y-2,dx=o.x-X,dy=o.y+20-Y,n=hyp(dx,dy)/11|0,a=mi(0,dx)-50,c=mi(0,dy)-50;A.push({x:X,y:375,male:g=>{sl(g,bild(abs(dx)+100,abs(dy)+100,-a,-c,()=>{for(var i=1;i<n;i++){var u=i/n,x=dx*u+sin(u*9)*24*sin(u*3.14),y=dy*u+sin(u*13+1)*13*sin(u*3.14),e=i%13;if(!L.tro(X+x,Y+y,8)||H.lauf&&H.lauf.rand(X+x,Y+y)<4||L.some(o=>frei([o],X+x,Y+y,o.r?40:0)===false))continue;kas(x-3,y+2,8,2,ER[1]);e===9?kn(x-4,y,x+4,y-3):e===12?kas(x-3,y-3,7,4,RA[4]):bl(x-4,y,-.5-hs(i,1,1),9,3.4,i%2?JU:KR,{v:.62,ri:99,k:i})}},{um:0}),0,0,Y-375)}})}
// Lichtbahnen aus der Lücke im Blätterdach
function strahl(){if(!nt)A.push({x:L.blick,y:H.lauf?440:905,male:g=>{if(H.lauf)g.translate(0,465);[-250,-120,30,190].map((q,i)=>{for(var n=0;n<4;n++){var v=g.createLinearGradient(0,-850,0,-50-i*30),f=ad?'rgba(255,190,190,':'rgba(240,255,190,',w=26+i%2*22-n*6;v.addColorStop(0,f+'0)');v.addColorStop(.16,f+'.055)');v.addColorStop(1,f+'0)');g.fillStyle=v;g.beginPath();g.moveTo(q-w,-850);g.lineTo(q+w,-850);g.lineTo(q*1.5+100+w*2,-40);g.lineTo(q*1.5+100-w*2,-40);g.fill()}})}})}
for(i=0;i<7&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];pla(n,0,104)}
for(i=0;i<11;i++)pla(GRUEN[i%7],i%4,88);
// Dichter Rand
for(i=0;i<90&&A.length<59;i++){var s=i%4,x=s<2?(s?1885+z()*170:25+z()*170):90+z()*1900,y=s<2?430+z()*840:s===2?350+z()*30:1226+z()*60;if(!L.tro(x,y,16)||s>2&&!frei(L,x,y,0)||L.nah(x,y,44)||abs(x-L.blick)<190&&y<460||A.some(q=>q.n&&abs(q.x-x)<(q.br||46)&&abs(q.y-y)<(q.br?90:34)))continue;setze(GRUEN[i*3%7],x,y,i%4,z()<.5)}
return A}

// Vordergrund
function vorn(g){var z=H.zufall(6),V=1290,x,i,n,y,see=b.wasser===3;function an(B,x,y,f){sl(g,B,f,run(x),run(y))}
var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var o=108-rau(x/60,1,b.seed%91)*42-rau(x/11,2,3)*16-hs(x>>1,1,4)*5;if(see)o+=26;for(y=ma(20,flo(o));y<150;y++){var v=.4-(y-o)/110+(rau(x/7,y/5,8)-.5)*.5;Q(x,y,see?SM:rau(x/34,y/20,9)>.5?MO:KR,v)}}},{});g.drawImage(B.c,0,V);
var BL=[0,1,2,3].map(k=>bild(230,170,115,150,()=>{if(k===0)taro(4,0,2.1);else if(k===1)monstera(9,2.1);else if(k===2)farn(92,40,0);else{for(i=0;i<7;i++)bl((i-3)*4,6,-1.57+(i-3)*.34,104+hs(i,3,1)*20,17,i%2?JU:LB,{k:i,bieg:(i-3)*.26,riss:.3,ri:8,v:.46})}},{um:2})),
SCH=bild(250,110,125,96,()=>{bre(-72,-40,-70,8,9,HO,{k:4,v:.42});bre(72,-38,70,8,9,HO,{k:5,v:.42});tafel(0,-84,226,54,2,.02,12);text(t('vorn1'),0,-78,2,TINTE,.02);text(t('vorn2'),0,-51,2,FARBE,.02);lia(-104,-82,2,60,2,8);bl(100,-30,-2.2,30,10,LB,{herz:1})},{um:2}),
sx=0,F=KRAM.filter(q=>q.br);for(i=0;i<40&&!sx;i++){x=300+z()*1480;if(!F.some(q=>abs(q.x-x)<290))sx=x}
function eng(x,m){return abs(x-sx)<m||F.some(q=>abs(q.x-x)<m+20)}
for(x=-10;x<2100;x+=66+z()*60){n=z()*4|0;an(BL[n],x,eng(x,150)?V+206:V+152+z()*16,z()<.5)}if(sx)an(SCH,sx,V+108)}

// Bewegtes, klein halten (0,3 ms je Bild): Tropfen, Dampf, Liane, nickendes Blatt, nachts Sporen
function leben(){var L=LA,A=[],z=H.zufall(8),p=L.pf[0],i,x,y;
if(p)A.push({x:p[0]-30,y:p[1]-96,b:60,h:112,n:12,fps:10,pause:.8,male:(g,k)=>{if(k<7)H.R(g,29,k*15,2,k>3?7:5,'#b5d9c4');else{var w=(k-6)*4;H.R(g,30-w,97,w*2,1,'rgba(181,217,196,.8)');H.R(g,30-w*.7,97-w*.22,w*1.4,1,'rgba(181,217,196,.55)');H.R(g,30-w*.7,97+w*.22,w*1.4,1,'rgba(181,217,196,.55)');if(k<9){H.R(g,26,90,2,3,'#b5d9c4');H.R(g,33,88,2,3,'#b5d9c4')}}}});
p=L.pf[1]||p;if(p)A.push({x:p[0]-60,y:p[1]-52,b:120,h:60,n:10,fps:5,male:(g,k)=>{for(i=0;i<9;i++){var q=(k/10+hs(i,1,5))%1,w=16+q*20;x=60+(hs(i,2,5)-.5)*52+sin(q*5+i)*5;g.fillStyle='rgba(214,240,226,'+(.2*sin(q*3.14)).toFixed(2)+')';g.fillRect(run((x-w/2)/2)*2,run((48-q*42)/2)*2,run(w/2)*2,4);g.fillRect(run((x-w/3)/2)*2,run((44-q*42)/2)*2,run(w/3)*2,4)}}});
for(i=0;i<40&&A.length<3;i++){x=300+z()*1480;if(abs(x-L.blick)<200||!L.tro(x,350,20)||!frei(L,x,330,60))continue;(x=>{A.push({x:run(x)-32,y:150,b:64,h:190,n:8,fps:5,male:(g,k)=>{g.drawImage(bild(64,190,32,0,()=>{for(var s=0;s<176;s++){var q=s/176,X=sin(k/8*6.283)*q*q*20+sin(s/20)*2;kas(X,s,3,1,KR[1]);P(X,s,KR[3]);if(s%13===6)bl(X,s,s%2?.7:2.4,10,3.4,LB,{v:.55,k:s,ri:9});if(s===172)orc(X,s+4,1)}},{um:1}).c,0,0)}})})(x)}
for(i=0;i<60&&A.length<4;i++){x=300+z()*1480;y=450+z()*720;if(!L.tro(x,y,40)||L.nah(x,y,60)||!frei(L,x,y,90)||hyp((x-1040)/440,(y-806)/210)<1||KRAM.some(q=>q.n&&hyp(q.x-x,q.y-y)<100)||L.maul.concat(L.pf,L.pilze).some(q=>hyp(q[0]-x,q[1]-y)<120))continue;A.push({x:run(x)-60,y:run(y)-66,b:120,h:78,n:4,fps:3,pause:1.2,male:(g,k)=>{g.drawImage(bild(120,78,60,66,()=>{taro(6,[0,1,.4,-.8][k],1)},{fuss:[28,6]}).c,0,0)}})}
if(nt&&L.pilze[0]){p=L.pilze[0];A.push({x:p[0]-40,y:p[1]-70,b:80,h:66,n:12,fps:5,hell:true,male:(g,k)=>{for(var j=0;j<8;j++){var q=(k/12+hs(j,1,3))%1;H.R(g,10+hs(j,2,4)*58+sin(q*6+j)*4,62-q*56,q<.7?2:1,q<.7?2:1,q<.8?'#66e4e0':'#1488a0')}}})}
return A}

// Licht: Tag grüne Dämmerung, Abend violett, Nacht blaugrün mit Leuchtpilzen, glimmenden Schlünden und dem Tempelmund
function licht(b){if(b.zeit==='tag')return{richtung:[.3,.16],farbe:[.95,1,.95]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],T1=L.tempel;if(T1)q.push({x:T1.x,y:T1.y-30,r:n?230:150,farbe:[1,.42,.14],kraft:n?.85:.35});
if(n){L.pilze.map((p,i)=>{q.push({x:p[0],y:p[1]-8,r:150,farbe:i%2?[.62,.16,.75]:[.08,.6,.66],kraft:.9})});L.maul.map(p=>{q.push({x:p[0],y:p[1],r:80,farbe:[.8,.14,.1],kraft:.6})})}
return n?{richtung:[.3,.18],farbe:b.schnee?[.42,.5,.68]:[.5,.66,.86],quellen:q}:{richtung:[1.05,.22],farbe:[.88,.7,1],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;ad=b.zeit==='abend';nt=b.zeit==='nacht';vorrat.S={};male.o=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'regenwald',weg:{farbe:'2a1812 40261b 563526 6e4834 886048 a27a5e ba9678 d2b494'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>KRAM=kram(),vorn:vorn,licht:licht,leben:leben});
})();
