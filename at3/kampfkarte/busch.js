// WAS DIE DATEI TUT: Kampfkarte „Mittelmeer-Busch“ (KF4, KAMPFKARTEN_FAHRPLAN.md): Ferienort am Meer, heller Kalk, rote Erde, Lavendel, gedrehte Oliven, Zypressen, eine Tempelruine und eine Hecke mit Zähnen.
// Gemalt wird Punkt für Punkt in einen Puffer Z wie in wald2.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart, dann H.malWeg, dann Laub, Schatten, Polster im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa die Hälfte.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var KALK=R('5e4d38 7a664b 95805f ac9571 bfa984 cfbb98 dccbac e8dbc2'),KALKROSA=R('55383a 74504c 8f665d a97d6e c09382 d2a995 e2c0ab f0d6c2'),OLIV=R('1c2415 2c3820 3f4e2e 55663f 6f8056 8b9a72 a7b38f c3cbad'),OLIVS=R('20261f 363e35 525b4f 727b6a 949b86 b4b9a2 d0d2bc eeeeda');
var C={
 olive:OLIV,rinde:R('1d1712 2f271f 463b2f 5e5142 776855 90806a a99a82 c3b59c'),
 rot:R('2a100b 431a10 602717 7f3820 a04d2a bf6637 d88347 eaa05c f6bd78'),
 zyp:R('0c1710 14251a 1d3422 28452b 365836 476c42 5b8150 74975f'),
 pinie:R('152411 203518 2e4a20 40602a 567737 6e8f46 88a65a a4bc74'),
 kiefer:R('21140e 35211a 4c3022 65412c 7f5437 986944 b08056 c4986c d6b086'),
 mast:R('10200f 1a3015 27441c 385924 4c702f 63873d 7d9e50 9bb56a'),
 moos:R('2a3318 3a4520 4c592a 5f6d36 748244 8b9856 a3ae6c'),
 gras:R('4a3c1c 645226 806a32 9b8240 b59a52 ccb26a dfc988'),
 erde:R('3d1c12 55291a 6e3a26 874d35 9d6246 b17a5a c49474 d6af92'),
 pfad:R('4f3a26 684e34 806345 987857 ad8c69 c09f7c d1b392'),
 lavb:R('232c1c 34402a 485639 5e6d4a 77865f 919e78 adb794'),
 lav:R('2f2350 443270 5c4691 765eac 917bc2 ad9ad6 cabbe8'),
 thym:R('2c3321 3f472f 545d3e 6b744f 838b63 9ca37a b6bb95'),
 rosa:R('6d2648 943a63 b85683 d47da3 eaa8c2 f8d3e0'),
 kies:R('554a3b 6c5f4d 847661 9b8c75 b0a28a c4b7a0 d6cbb7 e6ddcd'),
 schlamm:R('4a3c2b 5e4e39 746249 8a775a a08c6c b6a282'),
 see:R('0b3b4a 104f60 176678 208092 349bab 58b7c0 8cd2d2 c4ecE4'),
 stein:R('3d382f 554e42 6f6757 89806e a39a86 bab19c cfc7b3 e2dccb f2eee2'),
 mar:R('56524d 76716a 958f86 afa99e c5bfb2 d6d1c4 e5e1d6 f4f1e9'),
 pflaster:R('4a4336 60584a 787060 908775 a69d8a bbb29f cec6b4 dfd9ca'),
 holz:R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 schnitt:R('6d4a28 8c6438 a87e4a c2985f d7b27a e8cb98'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('51452f 7a6a4b a08f6b bfae88 d8caa6 eadfc2 f7f0dc'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('3d170c 5b2413 7a341c 994828 b76038 ce7c4e e09a6c efbb92'),
 kakt:R('14301c 1f4527 2d5c33 3f7541 568d50 71a463 90ba7b b3d09b'),
 frucht:R('4c0d1c 77162a a3263a c84250 e0696b f09a90'),
 zitr:R('8a5c0c b38116 d6a526 efc63f fbdf6c fff2ac'),
 stoff:R('3a1512 5a201a 7c2f25 9b4433 b65e48 cd7f66'),
 blau:R('142c48 1e4468 2c5f8a 447eaa 68a0c6 98c2dc cbe2ee'),
 seil:R('4a3820 66502e 846a3e a28752 bda36a d3bd86 e6d5a6'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};
function t(k){return H.t(k)}
var HO=C.holz,MR=C.mar,KN=C.kno,LE=C.leder,ST=C.stoff;
var UM=hex('1d130c'),TINTE=hex('1a0e08'),FARBE=hex('9c2418');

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

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={olive:[122,300,350,440],zypresse:[40,330,150,460],pinie:[120,320,350,460],busch:[58,74,170,170],zahn:[74,100,220,190],kaktus:[60,104,200,190],saeule:[40,118,150,190],fels:[52,60,160,160],trommel:[62,50,190,140],sockel:[60,104,190,190],mauer:[90,110,860,300],tempel:[190,270,440,380]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===4?1:b.wasser===2?-1:r()<.5?-1:1,hoch=b.wasser===1,FL=H.lauf&&H.lauf.fluss;      // s = −1: Terrassenmauer links, Kiesrinne rechts
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 var pa=r()*6,px=760+r()*560;L.pfad=y=>{return px+(1040-px)*mi(1,ma(0,(y-200)/480))+sin(y/84+pa)*34};L.seite=s;L.blick=px;
 L.rinne=y=>{return 1040-s*(FL?5e3:560+sin(y/170+pa)*70+ma(0,y-800)*.5-ma(0,560-y)*.45)+sin(y/41+pa)*9};
 // Tempelruine: hinter der Kampffläche
 var hx=-999;if(!hoch)for(i=0;i<16&&hx<0;i++){q=run(1040+(i&1?s:-s)*(400+(i>>1)*46+r()*40));if(q<1790&&q>290&&abs(q-L.pfad(300))>250&&!nah(q,374,90,250)&&trocken(q,374,30))hx=q}
 // Mosaik unten neben der Mitte
 L.mo=null;for(i=0;i<8&&!L.mo;i++){x=1040+(i&1?-s:s)*(190+r()*230);y=1035+r()*85;if([-130,0,130].every(d=>{return trocken(x+d,y+50,30)&&trocken(x+d,y-50,30)&&!nah(x+d,y,70)}))L.mo={x:run(x/2)*2,y:run(y/2)*2}}
 function platz(art,n,R0,ys,o){var G=GROSS[art],h=G[1]>150?G[1]:0;for(var i=0;i<n;i++)for(var t=0;t<50;t++){var x=run(290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
   if(x>620&&x<1440&&y>620&&y<960||h&&abs(x-hx)<270||nah(x,y,R0+16,h)||y-R0<864&&y+R0>738||!trocken(x,y,50)||abs(x-L.pfad(y))<R0+44&&y<700||L.mo&&abs(x-L.mo.x)<150+R0&&y>L.mo.y-50-R0&&y-G[1]<L.mo.y+60||L.some(q=>{return h&&q.ho>99&&abs(q.x-x)<(art==='zypresse'?92:150)||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>70?140:112)}))continue;
   L.push(ding(art,x,y,R0,flo(r()*1e6),o));break}}
 if(trocken(1040+s*772,1100,60)&&!nah(1040+s*772,1100,70))L.push(ding('mauer',1040+s*772,1090+r()*40,44,1,{s:s}));
 platz('sockel',1,30,[440,600]);platz('zahn',1,32,[900,1170]);platz('olive',1+(w>0)+(w>2),27,[440,640]);platz('zypresse',1+(w>1),17,[420,640]);
 platz('kaktus',1,26,[440,1170]);platz('saeule',1,24,[430,700]);platz('trommel',1,30,[900,1190]);platz('fels',1+(f>1),31,[440,1190]);platz('busch',1+(w>1),25,[900,1190]);
 if(hx>0)L.push(ding('tempel',hx,374,0,3,{hp:0,r:undefined}));
 // Das Schild: hinten am Pfad, wo nichts davor steht, sonst seitlich am Rand
 var sx=0,sy=377;if(!hoch)for(i=0;i<70&&!sx;i++){q=run(L.pfad(377)+(i%2?1:-1)*(110+i*12));if(q>250&&q<1830&&abs(q-hx)>290&&!nah(q,377,60)&&frei(L,q,377,110)&&!L.some(o=>{return abs(o.x-q)<112+o.br*.85&&o.y>370&&o.y-o.ho<362}))sx=q}
 if(!sx){sy=470;[-s,s].some(q=>{sx=1040+q*(b.wasser===2||b.wasser===4?790:870);return trocken(sx-70,sy,30)&&trocken(sx+70,sy,30)&&!nah(sx,sy,60)})}L.sx=sx;L.sy=sy;
 // Rand: Zypressen, Oliven, Pinien; in der Mitte bleibt der Blick aufs Meer frei
 var A=['zypresse','olive','zypresse','pinie','zypresse','olive','busch'];
 function zier(art,x,y){var o=ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5});L.push(o)}
 if(!hoch)for(n=0;n<2;n++)for(x=-20+n*50;x<2110;x+=(n?122:88)-w*8+r()*48){y=run(n?318+r()*46:226+r()*46);q=A[flo(r()*7)];var bl=abs(x-L.blick)<330;if(abs(x-hx)<(n?215:120)||abs(x-L.pfad(y))<70||!trocken(x,y,24)||r()<.5-w*.12||bl&&q!=='busch'&&q!=='zypresse'||bl&&r()<.55)continue;
   if(n&&abs(x-sx)<GROSS[q][0]+100&&sy<400)q='busch';if(nah(x,y,20,q==='busch'?0:GROSS[q][1]))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=(hoch?430:436)+r()*40;y<1280;y+=104-w*10+r()*56){q=A[flo(r()*7)];if(sy>400&&(sx-1040)*n>0&&y>sy-20&&y<sy+390)q='busch';x=q==='zypresse'?22+r()*90:q==='busch'?30+r()*110:-30+r()*62;x=run(n<0?x:2080-x);
  if(r()<.4-w*.12||!trocken(x,y,30)||nah(x,y,44,q==='busch'?0:GROSS[q][1])||n===s&&y>1000&&q!=='busch'||n===s&&y>985&&y<1210)continue;zier(q,x,run(y))}
 // Lavendelfelder: am Rand und in den Ecken, nie in der Mitte
 L.lav=[];for(i=0;i<80&&L.lav.length<6;i++){x=300+r()*1480;y=430+r()*690;q=[run(x),run(y),64+r()*66,30+r()*28];if(hyp((x-1040)/440,(y-800)/220)<1||!trocken(x,y,70)||nah(x,y,60)||abs(x-L.pfad(y))<120&&y<700||abs(x-L.rinne(y))<150||L.mo&&abs(x-L.mo.x)<250&&abs(y-L.mo.y)<120||L.lav.some(p=>{return hyp(p[0]-x,(p[1]-y)*2)<330}))continue;L.lav.push(q)}
 L.nah=nah;L.trocken=trocken;L.hx=hx;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||abs(o.x-x)<o.br*.85&&y<o.y&&y>o.y-o.ho||o.art==='mauer'&&abs(y-o.y+20)<90&&(x-o.x)*o.s>-70})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Bäume
// Laubwolke aus Ballen [x,y,rx,ry], von hinten nach vorn: schattige Unterlage, darauf Blätter mit heller Ober- und dunkler Unterkante
function DA(L){return L.map(s=>{return s.split(',')})}
var DAB=DA(['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111']),SCHMAL=DA(['00011,01110,11000','11000,01110,00011','010,010,110,100','010,010,011,001','11110,01111']),NADEL=DA(['10101,01110,00100','0110,1111','10001,11011,01110']);
function krone(B,r,k,grund,D0,dicht){D0=D0||DAB;var y0=1e9,y1=-1e9,n=0;B.forEach(q=>{y0=mi(y0,q[1]-q[3]);y1=ma(y1,q[1]+q[3])});
 B.forEach((q,i)=>{function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=flo(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=flo(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.86+(rau(x/7,y/6,k+i)-.5)*.7)Q(x,y,r,licht(u,v,y)-.17+(rau(x/8,y/6,k+7)-.5)*.2)}
  var m=run(q[2]*q[3]/(dicht||6.5));for(var j=0;j<m;j++){n++;v=-1.06+2.12*(j+hs(n,k,1))/m;var br=sqrt(ma(.04,1.16-v*v));u=(hs(n,k,2)*2-1)*br;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+(hs(n,k,3)-.5)*.34+(rau(x/15,y/11,k+9)-.5)*.22,D=D0[n%D0.length],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),x|0,y|0))}})}
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<6;i++){var s=i%2?1:-1,x=s*w*(.4+hs(k,i,1)*.6),l=w*(.7+hs(k,i,2)*.9);brett(x*.7,-2,x+s*l,7+hs(k,i,3)*11,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.5})}}
// gedrehter Ölbaumstamm: vier Stränge winden sich umeinander, dazwischen sieht man in die hohle Mitte
function drehstamm(k,h,w,bi){var r=C.rinde,warm=abend?C.kiefer:null;for(var y=-h;y<10;y++){var q=-y/h,W=w*(1-.42*q+.16*sin(q*7+k))+(y>-34?pow((y+34)/34,2)*w*.5:0),m=bi*q*q+sin(q*4+k)*4;for(var x=flo(m-W-4);x<=m+W+4;x++){var best=-9,v=0,ro=(rau(x/9,y/9,k+3)-.5)*5,i;
   for(i=0;i<4;i++){var a=k+i*1.571+q*3.1,sx=m+cos(a)*W*.62,sw=W*.44,u=(x+ro*.5-sx)/sw,d=sin(a);if(abs(u)>1||y>4+hs(x>>2,k,2)*6)continue;var z=d*1.3+sqrt(1-u*u);if(z>best){best=z;v=.52-u*.24+d*.15-(x-m)/W*.12+(rau(u*3.4+i*9,y/17+u*.8,k+i)-.5)*.6-ma(0,q-.8)*.6}}
   if(best>-9)P(x,y,warm&&v>.58?T(warm,v-.04,x,y):T(r,v,x,y));else if(abs(x-m)<W*.7&&y<-4)P(x,y,hex('150e0a'))}}}
var DEFS={
 olive:k=>{var r=nacht?OLIVS:C.olive,h=92+hs(k,1,1)*26,bi=(hs(k,2,1)-.5)*50,i,B=[],F=[],t=-h-72;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*36+hs(k,i,4)*16,t+30-sin(i/5*3.14)*34+hs(k,i,5)*18,34,23]);
  for(i=0;i<13;i++){var a=i*2.4+k,e=.35+hs(k,i,6)*.65;F.push([bi+cos(a)*92*e,t+sin(a)*54*e-6,24+hs(k,i,8)*15,17+hs(k,i,9)*11])}
  krone(B,r,k,.38,SCHMAL,5);wurzelfuss(C.rinde,24,k);drehstamm(k,h,25,bi);ast(bi-6,-h+12,bi-74,-h-58,15,C.rinde,k);ast(bi+8,-h+10,bi+70,-h-66,14,C.rinde,k+1);ast(bi,-h+8,bi+6,-h-80,15,C.rinde,k+2);ast(bi*.5+14,-h*.6,bi+58,-h*.86,8,C.rinde,k+4);
  F.sort((p,q)=>{return p[1]-q[1]});krone(F,r,k+20,.62,SCHMAL,4.6);
  for(i=0;i<46;i++){var f=F[i%13],x=f[0]+(hs(k,i,11)-.5)*f[2]*1.5,y=f[1]+(hs(k,i,12)-.2)*f[3];kas(x,y,3,4,hex(i%3?'2a1c33':'4a5320'));P(x,y,hex(i%3?'7d6a90':'a3ad5e'))}},
 zypresse:k=>{var h=282+hs(k,1,1)*44,W=27+hs(k,2,1)*7,r=C.zyp,i;brett(0,-24,0,4,11,C.rinde,{rund:1,k:k,rinde:1});brett(-3,-2,-13,5,5,C.rinde,{rund:1,k:k});brett(3,-2,12,4,5,C.rinde,{rund:1,k:k+1});
  function wd(q){return W*mi(1,pow(q,.58)*1.14)*(q>.82?1-(q-.82)*2:1)}function bieg(q){return sin(k+q*2)*(1-q)*9}
  for(var y=-h;y<-10;y++){var q=(y+h)/(h-10),m=bieg(q),w=wd(q);for(var x=flo(m-w-6);x<=m+w+6;x++){var u=(x+.5-m)/w;if(abs(x-m)>w+(rau(y/8,u>0?1:7,k)-.5)*12)continue;var f=rau((x-m)/3.4+3,(y+abs(x-m)*1.7)/19,k);Q(x,y,r,.44-u*.3+(f-.5)*.74-(abs(u)>.8&&u>0?.1:0))}}
  for(i=0;i<210;i++){q=.02+hs(k,i,3)*.95;w=wd(q);u=hs(k,i,4)*2-1;x=bieg(q)+u*w;y=-h+q*(h-14);var l=5+hs(k,i,5)*9;for(var j=0;j<l;j++)kas(x+(j>l*.6?0:u*1.5),y-j,j<l*.5?2:1,1,T(r,.6-u*.32+j/l*.16+(hs(k,i,6)-.5)*.2,i,j))}
  for(i=0;i<7;i++){q=.3+hs(k,i,7)*.6;klu(bieg(q)+(hs(k,i,8)-.5)*wd(q)*1.3,-h+q*h,3,3,C.rinde,{rau:.05,v:.36})}},
 pinie:k=>{var h=216+hs(k,1,1)*26,bi=(hs(k,1,2)-.5)*70,i,B=[],F=[];wurzelfuss(C.kiefer,13,k);for(var y=-h;y<8;y++){var q=-y/h,m=bi*q*q,w=12*(1-.35*q)+(y>-20?(y+20)*.3:0);for(var x=flo(m-w);x<=m+w;x++){var u=(x+.5-m)/w;if(abs(u)>1||y>2+hs(x>>2,k,2)*6)continue;var pl=rau(x/5,y/11,k);Q(x,y,abend&&u<.2?C.rot:C.kiefer,.58-u*.28+(pl>.62?-.24:(pl-.4)*.3))}}
  for(i=0;i<5;i++){var s=i%2?1:-1;ast(bi*(.7+i*.05),-h*(.8+i*.04),bi+s*(80-i*9),-h-18-i*5,8,C.kiefer,k+i)}
  for(i=0;i<7;i++)B.push([bi+(i-3)*30,-h-18+abs(i-3)*3,28,13]);for(i=0;i<11;i++){q=(i/10-.5)*2;F.push([bi+q*98,-h-34-sqrt(1-q*q*.94)*24+hs(k,i,3)*8,27,15])}for(i=0;i<5;i++)F.push([bi+(i-2)*34,-h-36+hs(k,i,4)*10,27,14]);krone(B,C.pinie,k,.26,NADEL,5);F.sort((p,q)=>{return p[1]-q[1]});krone(F,C.pinie,k+3,.62,NADEL,5)},
 busch:k=>{var B=[],i;for(i=0;i<9;i++){var a=i*2.4+k;B.push([cos(a)*30*(.4+hs(k,i,1)*.7),-24+sin(a)*15-hs(k,i,2)*10,19+hs(k,i,3)*8,14+hs(k,i,4)*6])}B.sort((p,q)=>{return p[1]-q[1]});for(i=0;i<5;i++)ast((i-2)*5,3,(i-2)*17,-22,5,C.rinde,k+i);krone(B,C.mast,k,.56);for(i=0;i<20;i++){var f=B[i%9];kas(f[0]+(hs(k,i,5)-.5)*30,f[1]+(hs(k,i,6)-.5)*18,2,2,k%2?C.rosa[4]:C.frucht[3+i%2])}}};
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+90,(G[2]-6)>>1,G[1]+58,()=>{DEFS[art](v+3)},{um:art==='busch'?1:2,schnee:6,leuchtet:art==='olive'}))}

// Mauerwerk und Marmor
// Trockenmauer: unregelmäßige Steine, dunkle Fugen. Liefert 0 außerhalb
function mauerstein(x,y,k){var j=flo((y+(rau(x/26,1,k)-.5)*7)/14),fy=y+(rau(x/26,1,k)-.5)*7-j*14,X=x+hs(j,3,k)*30+(j&1)*13,w=26,i=flo(X/w+(hs(j,flo(X/w),k)-.5)*.5),h=hs(i,j,k+5),e=2.2+rau(x/4,y/4,k)*2;var a=X-(i+.5)*w,rand=mi(w/2-abs(a)*.98+2,fy,14-fy);if(rand<e-2)return hex('2e2318');return T(h<.3?C.kies:h<.45?KALK:C.stein,.4+h*.2+(fy<4?.17:fy>11?-.16:0)-a*.006+(rau(x/5,y/4,k+7)-.5)*.26,x,y)}
// Säulenschaft mit Rillen von yo bis yu, halbe Breite w
function schaft(cx,yo,yu,w,k,bruch){for(var x=-w;x<=w;x++){var u=(x+.5)/w,ri=sin(Math.asin(u)*7),o=yo+(bruch?rau(x/6,2,k)*bruch+hs(x>>1,3,k)*2:0),un=yu+sqrt(1-u*u)*4;for(var y=flo(o);y<un;y++)P(cx+x,y,T(MR,.56-u*.3+ri*.1+(rau((cx+x)/9,y/15,k)-.5)*.2-(rau((cx+x)/2.5,y/26,k+4)>.78?.18:0)+(bruch&&y<o+3?.2:0),x,y))}}
function quader(x,y,w,h,k,v){for(var j=0;j<h;j++)for(var i=0;i<w;i++){if((i<2||i>w-3)&&(j<2||j>h-3)&&hs(i,j,k)<.6)continue;P(x+i,y+j,T(MR,(v||.6)+(j<2?.2:j>h-3?-.2:0)+(i<2?.1:i>w-3?-.16:0)-(i/w-.5)*.16+(rau((x+i)/11,(y+j)/6,k)-.5)*.24,x+i,y+j))}}
function riss(x,y,n,k){for(var i=0;i<n;i++){x+=hs(i,k,3)*2.4-1.2;y+=1;P(x,y,MR[1]);P(x+1,y,MR[7])}}
function efeu(x,y,n,k,b1){for(var i=0;i<n;i++){var X=x+(hs(i,k,1)-.5)*b1,Y=y+hs(i,k,2)*n*.5;klu(X,Y,4,3,C.mast,{k:k+i,v:.55,korn:.3})}}
// Krug aus Ton von A (Fuß) nach B (Mündung)
function krug(ax,ay,bx,by,w,o){o=o||{};var L=hyp(bx-ax,by-ay),dx=(bx-ax)/L,dy=(by-ay)/L,lit=dy*.55*-1+dx*.83,nx=-dy,ny=dx,r=o.r||C.ton;if(!o.ohne)[-1,1].forEach(s=>{var X=ax+dx*L*.93,Y=ay+dy*L*.93,U=ax+dx*L*.66+nx*s*w*.44,V=ay+dy*L*.66+ny*s*w*.44,M=X+nx*s*w*.52-dx*L*.05,N=Y+ny*s*w*.52-dy*L*.05;lin(X,Y,M,N,r[4],3);lin(M,N,U,V,r[3],3)});
 strecke(ax,ay,bx,by,w,(x,y,s,t)=>{var q=s/L,p=q<.1?.24+q:q<.72?.34+.66*sin((q-.1)/.62*2.5+.35):q<.93?.32:.44,h=w/2*p;if(abs(t)>h||o.bruch&&q>o.bruch+rau(t/3,1,3)*.12)return;P(x,y,q>.95?UM:T(r,.56+lit*(t/h)*.3-(abs(t)/h>.85?.12:0)+(rau(x/5,y/5,7)-.5)*.16-(q>.5&&q<.55||q>.42&&q<.45?.34:0),x,y))})}

function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}
function dinge(b,H){return lage(b,H)}
function male(g,d){var k=d.v,G=GROSS[d.art],w=G[2]-6;if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);
 function mal(f,o){stelle(g,bild(w,G[1]+90,w>>1,G[1]+58,f,Object.assign({um:2,schnee:6,leuchtet:d.art==='olive'||d.art==='tempel'},o)))}
 if(d.art==='olive'){var erste=!male.o;male.o=1;return mal(()=>{DEFS.olive(k%60+7);if(erste){bsch(74,30,[t('friede1'),t('friede2')],.03,4,HO,0,-66);[[-24,-76,-52,-88],[20,-49,50,-60],[8,-70,30,-92]].forEach((p,i)=>{lin(p[0],p[1],p[2],p[3],HO[6],2);for(var j=0;j<4;j++)kas(p[2]+(p[2]>0?-j*2:j*2)-1,p[3]+j-3,2,6,i===1?ST[4]:KN[5])})}else{for(var i=0;i<11;i++)kas(-13+i*2.4,-44+abs(i-5)*.8,2,3,C.rinde[0]);brett(-4,-58,28,-86,5,C.eisen,{v:.7});kas(-7,-62,5,12,C.bronze[4])}})}
 if(d.art==='zypresse')return mal(()=>{DEFS.zypresse(k%60+7)});
 if(d.art==='busch')return mal(()=>{DEFS.busch(k%60)});
 if(d.art==='zahn')return mal(zahn);if(d.art==='kaktus')return mal(()=>{kaktus(k)});if(d.art==='sockel')return mal(sockel);if(d.art==='tempel')return mal(tempel);if(d.art==='mauer')return mauer(g,d);
 if(d.art==='fels')return mal(()=>{klu(8,-14,42,30,C.stein,{k:k,unten:12,v:.54,moos:.25});klu(-20,0,25,18,C.stein,{k:k+1,v:.58});klu(30,6,14,9,C.stein,{k:k+2});for(var i=0,x=-2,y=-36;i<30;i++){x+=hs(i,k,3)*2-.6;y+=1.2;P(x,y,C.stein[1]);P(x+1,y,C.stein[7])}
   for(i=0;i<70;i++){var a=i*.22,q=2+i*.13;P(17+cos(a)*q,-13+sin(a)*q*.9,C.stein[2]);P(18+cos(a)*q,-12+sin(a)*q*.9,C.stein[8])}polster(-30,12,9,C.thym,C.rosa,k);polster(38,13,7,C.thym,C.rosa,k+1)});
 if(d.art==='saeule')return mal(()=>{quader(-32,-12,64,20,k,.56);quader(-28,-22,56,11,k+1,.66);schaft(0,-104,-21,22,k,16);text(t('gaius1'),0,-76,1,FARBE,0,MR[7]);text(t('gaius2'),0,-65,1,FARBE,0,MR[7]);text(t('gaius3'),0,-54,1,FARBE,0,MR[7]);text(t('gaius4'),0,-6,1,MR[0],0,MR[7]);efeu(-17,-46,16,k,14)});
 if(d.art==='trommel')return mal(()=>{[[-30,-2,20],[16,2,22]].forEach((p,n)=>{for(var y=-p[2];y<=p[2];y++)for(var x=-26;x<24;x++){var u=y/p[2],e=sqrt(1-u*u)*8,X=p[0]+x,Y=p[1]-p[2]+y+4;if(x<-20-e*.6+8||x>16+e)continue;if(x>16-e){var q=sqrt(pow((x-16)/8,2)+u*u);if(q<=1){P(X,Y,q<.18?UM:T(MR,.74-u*.12+(rau(x/3,y/4,n)-.5)*.2-(q>.88?.2:0),x,y));continue}}P(X,Y,T(MR,.5-u*.36+sin(Math.asin(u)*7)*.1+(rau(X/13,y/6,n+k)-.5)*.2,x,y))}});polster(-52,6,8,C.thym,C.rosa,3);efeu(-26,-30,9,2,22)})}
// Die Hecke mit Zähnen: zwei Früchte als Augen, Dornen als Gebiss, davor ein Hinweis und eine einzelne Sandale
function zahn(){DEFS.busch(11);var B=[[-34,-34,24,20],[32,-36,25,20],[0,-58,30,20],[-24,-56,20,16],[24,-58,20,15],[-44,-14,18,14],[43,-14,18,14]],x,y,i;krone(B,C.mast,5,.6);
 for(y=-42;y<-8;y++)for(x=-34;x<35;x++){var m=-25-(x*x)/130+3,h=13*sqrt(ma(0,1-x*x/1100));if(abs(y-m)<h+(hs(x>>1,y>>1,3)-.5)*3)P(x,y,y-m>h*.4?hex('4a1218'):hex('120a0a'))}
 for(i=-6;i<7;i++){x=i*5;m=-22-x*x/130;h=13*sqrt(1-x*x/1100);var l=6+hs(i,2,4)*4;for(y=0;y<l;y++){var q=ma(1,run((1-y/l)*4));kas(x-(q>>1),m-h+y,q,1,KN[y<2?4:6]);if(i<6)kas(x+2-(q>>1),m+h-y,q,1,KN[y<2?3:5])}}
 [-17,17].forEach(X=>{klu(X,-54,9,7,C.mast,{v:.02,rau:.1,korn:.05});klu(X,-54,5,5,C.zitr,{rau:0,v:.62,korn:.05});kas(X-1,-57,2,6,UM);lin(X-9,-62-(X<0?-0:4),X+9,-62-(X<0?4:0),C.mast[1],3)});
 brett(-52,-6,-52,14,5,HO,{k:3});brett(18,-6,18,14,5,HO,{k:4});bsch(114,30,[t('hecke1'),t('hecke2')],-.02,9,HO,-17,-16);sandale(56,10,1)}
function sandale(x,y,k){for(var j=-3;j<4;j++)for(var i=-10;i<11;i++)if(i*i/100+j*j/(i>0?12:8)<1)P(x+i,y+j,LE[j>1?2:5]);lin(x-3,y-3,x+4,y+3,LE[1],2);lin(x+4,y-3,x+4,y+2,LE[1],2);P(x+4,y-1,C.bronze[6])}
function kaktus(k,ohne){var F=[[0,-14,17,20,0],[-20,-36,15,18,-.5],[17,-40,16,19,.4],[-32,-62,12,15,-.5],[-8,-60,13,16,.1],[30,-66,13,16,.4],[10,-76,11,14,0],[34,-22,12,14,.9],[-38,-18,11,13,-.9]].sort((p,q)=>{return p[1]-q[1]});
 F.forEach((p,n)=>{var c=cos(p[4]),s=sin(p[4]);for(var y=-22;y<23;y++)for(var x=-22;x<23;x++){var u=(x*c+y*s)/p[2],v=(y*c-x*s)/p[3],q=u*u+v*v;if(q>1)continue;P(p[0]+x,p[1]+y,T(C.kakt,.56-u*.2-v*.22-(q>.84?.2:0)+(q<.84&&q>.7&&u<0?.12:0)+(rau(x/6,y/6,n)-.5)*.14,x,y));if((x+n*3)%7===0&&(y+(flo(x/7)&1)*3)%7===0&&q<.8){P(p[0]+x,p[1]+y,KN[6]);P(p[0]+x+1,p[1]+y-1,KN[5]);P(p[0]+x-1,p[1]+y-1,KN[4])}}
  if(n<6)for(var i=0;i<3;i++){var a=p[4]-1.57+(i-1)*.55;klu(p[0]+cos(a)*p[2],p[1]+sin(a)*p[3]-2,3.6,5,C.frucht,{rau:.04,v:.6,k:i})}});
 if(ohne)return;brett(0,-12,0,12,5,HO,{k:k});bsch(80,16,[t('umarmung')],.05,7,HO,0,-22);lin(-26,-8,-22,8,ST[4],3)}
// Sockel ohne Statue: Putzringe, abgeplatzter Rand, oben noch zwei Fußabdrücke, daneben Meißelstaub
function sockel(){quader(-48,-10,96,20,2,.5);quader(-42,-20,84,11,3,.64);quader(-41,-76,82,57,4,.6);quader(-46,-88,92,13,5,.68);for(var y=-98;y<-87;y++)for(var x=-42;x<43;x++)if(abs(x)<42-(y+98<4?(4-y-98)*2:0))Q(x,y,MR,.86+(rau(x/9,y/3,2)-.5)*.2);
 [-13,11].forEach((X,n)=>{for(y=-4;y<4;y++)for(x=-9;x<10;x++)if(x*x/81+y*y/14<1)P(X+x,-93+y+n*2,MR[y>1?4:2])});text(t('statue1'),0,-64,1,MR[0],0,MR[7]);text(t('statue2'),0,-51,1,MR[0],0,MR[7]);text(t('statue3'),0,-34,1,FARBE);riss(30,-74,30,4);efeu(-42,-40,20,3,14);[[52,6],[58,2],[47,10],[-55,8]].forEach((p,i)=>{klu(p[0],p[1],5-i%2,3,MR,{k:i,v:.66})})}
// Tempelruine mit Restgiebel; die Götter sind aus
function tempel(){var i,x,y;for(i=0;i<3;i++)quader(-170+i*9,-6-i*10,340-i*18,12,20+i,.52+i*.07);[-128,-62,4].forEach((X,n)=>{quader(X-22,-34,44,8,n,.66);schaft(X,-196,-33,16,n+3);quader(X-24,-206,48,11,n+6,.7);quader(X-19,-196,38,5,n+9,.5)});
 quader(70-22,-34,44,8,7,.66);schaft(70,-92,-33,16,8,22);quader(136-22,-34,44,8,9,.66);schaft(136,-58,-33,16,10,14);
 for(y=-232;y<-206;y++)for(x=-156;x<44;x++){if(x>34-rau(y/5,1,3)*22)continue;Q(x,y,MR,.6+(y<-228?.2:y>-209?-.2:0)+(rau(x/12,y/7,4)-.5)*.24)}text(t('tempel'),-64,-224,2,MR[0],0,MR[7]);
 for(y=-262;y<-232;y++)for(x=-162;x<0;x++){var o=-232-(x+162)*.19-3;if(y<o||x>-24-rau(y/6,3,5)*34)continue;P(x,y,y<o+4?MR[6]:T(MR,.46+(rau(x/12,y/8,6)-.5)*.24,x,y))}
 efeu(-128,-200,34,5,26);efeu(-30,-232,16,6,60);
 // Altar mit Feuerschale, davor ein Haufen unbeantworteter Zettel
 quader(-52,-64,38,31,31,.6);klu(-33,-66,17,7,C.bronze,{rau:.03,v:.6,oben:-68});if(nacht||abend){klu(-33,-72,10,8,C.zitr,{rau:.4,v:.7});klu(-33,-70,6,5,C.zitr,{v:.95})}else klu(-33,-69,12,3,C.glut,{v:.5});
 for(i=0;i<16;i++)brett(24+hs(i,1,2)*34,-28-hs(i,2,2)*11,32+hs(i,1,2)*34,-30-hs(i,3,2)*11,6,KN,{v:.72,k:i});quader(96,6,46,14,40,.6);riss(-100,-226,18,3)}
// Terrassenmauer: läuft aus der Karte hinaus, oben Lavendel, in der Nische ein Krug, an der Ecke rieselt es
function mauer(g,d){var B=bild(480,260,400,200,()=>{var x,y,i;for(x=-400;x<42;x++){var o=-74+(rau(x/60,1,3)-.5)*12+(x>10?(x-10)*.5+hs(x>>3,2,2)*12:0),u=8+ma(0,x-20)*.2;for(y=flo(o);y<u;y++){var c=mauerstein(x,y,5);if(y<o+9)c=T(C.stein,.68+(y<o+2?.16:0)-((x+flo(o/9)*7)%38===0?.4:0)+(rau(x/8,y/4,3)-.5)*.2,x,y);P(x,y,c)}}
  for(y=-44;y<-6;y++)for(x=-214;x<-176;x++)if(y>-34||pow(x+195,2)+pow(y+34,2)<330)P(x,y,hex(x<-206?'2c2118':'140d09'));krug(-195,-7,-195,-40,22);
  for(i=0;i<26;i++){x=-392+i*15+hs(i,1,3)*8;lavendel(x,-73+hs(i,2,3)*4,13+hs(i,3,3)*6,i)}for(i=0;i<5;i++)efeu(-350+i*76,-66,13,i,26);
  // Stufen, die ins Leere führen
  for(i=0;i<4;i++)for(y=0;y<13;y++)for(x=0;x<40;x++)P(-120+i*19+x,-14-i*15+y,y>9?hex('2e2318'):T(C.stein,(y<4?.8:.5)-x*.003+(rau((x+i*30)/7,y/3,i)-.5)*.2,x,y));klu(40,4,13,9,C.stein,{k:3,v:.6});klu(56,10,8,5,C.stein,{k:4,v:.6});klu(26,12,6,4,C.stein,{k:6,v:.64})},{um:2,schnee:7});
 var S=bild(130,50,65,34,()=>{brett(-38,-14,-38,8,5,HO,{v:.4});brett(38,-12,38,8,5,HO,{v:.4,k:3});bsch(110,30,[t('mauer1'),t('mauer2')],.03,31,HO,0,-32)},{fuss:[50,5,3,8]});
 g.save();if(d.s>0)g.scale(-1,1);g.drawImage(B.c,-400,-200);g.restore();stelle(g,S,0,d.s*150,38)}

// Polster und Lavendel
function polster(x,y,q,r,bl,k){klu(x+1,y+2,q,q*.5,r,{v:.1,korn:.1,k:k});klu(x,y,q,q*.55,r,{v:.54,korn:.5,k:k});for(var i=0;i<q*1.3;i++){var u=hs(i,k,1)*2-1,v=hs(i,k,2)*2-1;if(u*u+v*v<.8)P(x+u*q,y+v*q*.5-1,bl[3+i%3])}}
function lavendel(x,y,h,k,ph){var i,s,n=run(h*.95);klu(x,y-1,h*.55,h*.24,C.lavb,{k:k,v:.42,korn:.4});for(i=0;i<n;i++){var u=(i+hs(i,k,1))/n*2-1,l=h*(.72+hs(i,k,2)*.4)*(1-u*u*.35),X=x+u*h*.4,ne=u*.55+(ph||0);for(s=0;s<l;s++){var xx=X+ne*s*(.5+s/l*.7),q=s/l;if(q<.5)P(xx,y-s,T(C.lavb,.35+q*.6-u*.1,i,s));else kas(xx-(s&1),y-s,2,1,T(C.lav,.25+q*.5-u*.16+(s%3?0:-.18)+(hs(i,s,k)-.5)*.2,i,s))}}}

// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(C.see,.36+w*.3+(g>.72?.2:0)-mi(.26,n/420)+(n<16?.22:0)+(nacht&&w>.7?.2:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 Kalk, 2 rote Erde, 3 Kies, 4 Trockengras, 5 Pfad und Weg, 6 nasser Sand, 7 Pflaster, 8 Mosaik, 9 Wasser, 10 Felsplatten, 11 Lavendelerde, 12 Thymian
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,K1=abend?KALKROSA:KALK;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(330,170,4),n5=R2(150,64,5),n6=R2(22,14,6),n7=R2(9,7,7),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),pf=netz((x,y)=>{return H.lauf?999:y<760?abs(x-L.pfad(y)):hyp(x-1040,y-760)}),ri=netz((x,y)=>{return abs(x-L.rinne(y))}),
  la=netz((x,y)=>{var m=9;L.lav.forEach(p=>{m=mi(m,hyp((x-p[0])/p[2],(y-p[1])/p[3]))});return m});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*6+n7(i,j)*2.4+hs(i,j,4)*.9;
 for(n=0;n<1300;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,6+z()*14,4+z()*7,z()*.8-.4,(z()<.45?1:-1.1)*(1+z()*1.6),.2)}
 // Spuren: Ziegen auf dem Pfad, Sandalen in die Hecke hinein (keine heraus), Marmorfüße vom Sockel zum Meer
 var ZA=finde(L,'zahn'),SO=finde(L,'sockel'),FU=[];
 if(!H.lauf)for(i=0;i<30;i++){y=250+i*17;x=L.pfad(y)+(i%2?9:-9)+z()*12-6;druck(x-3,y,2.4,4,0,5,.4);druck(x+3,y,2.4,4,0,5,.4)}
 function gang(ax,ay,bx,by,bogen,f){var l=hyp(bx-ax,by-ay),w=Math.atan2(by-ay,bx-ax),m=l/30|0;for(var i=0;i<m;i++){var q=i/m,s=i%2?1:-1,x=ax+(bx-ax)*q-sin(w)*(sin(q*3.14)*bogen+s*9),y=ay+(by-ay)*q+cos(w)*(sin(q*3.14)*bogen+s*7);druck(x,y,8.5,4.6,w,4.6,1);druck(x-cos(w)*11,y-sin(w)*9,4.4,4,w,4.6,.7);if(f)FU.push([x,y])}}
 if(ZA){n=ZA.x<1040?1:-1;gang(ZA.x+n*330,ZA.y-90,ZA.x+n*62,ZA.y+4,30);gang(ZA.x+n*210,ZA.y+76,ZA.x+n*50,ZA.y+16,-14)}
 if(SO)gang(SO.x+20,SO.y-20,L.pfad(300)+(SO.x<L.pfad(300)?-60:60),300,24,1);
 var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:6+rau(i/38,1,b.seed%83)*30+rau(i/7,2,3)*7;
 var schnee=b.schnee,br=b.strasse===2?37:24;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nw(i,j),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   v=.5+d*.05+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.12-ma(0,mi(.14,(k-.8)*.2));
  if(j<24&&y<OY+KA[i]){ART[o]=9;continue}
  if(nn>fr*18){ART[o]=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.kies[7]}
  else{var p=pf(i,j)+fr*34,w=we(i,j)+fr*(b.strasse===2?10:20),m=n2(i,j)+fr*.5,gr=n4(i,j)*.5+n1(i,j)*.3+fr*.4,rr=ri(i,j)+fr*44,ro=n5(i,j)*.62+n1(i,j)*.38+fr*.42+(k<.9?.03:0),lv=la(i,j)+fr*.5;
   if(nn>-34+fr*40){art=6;c=T(C.schlamm,v+(nn+30)*-.004,x,y)}
   else if(w<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.07?T(C.erde,v-.1,x,y):fx<2||fy<2?C.pfad[1+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;var sp=abs(abs(y-H.wegY(x))-11);c=T(C.pfad,v+.04-(sp<4?.13:0)+(sp>4&&sp<7?.06:0),x,y)}}
   else if(rr<44){art=3;var gx=flo(x/11),gy=flo(y/8),be=99,bi=0;for(var a=-1;a<2;a++)for(var e=-1;e<2;e++){var hx=(gx+a+.15+hs(gx+a,gy+e,61)*.7)*11-x,hy=((gy+e+.15+hs(gx+a,gy+e,62)*.7)*8-y)*1.35,dd=hx*hx+hy*hy;if(dd<be){be=dd;bi=hs(gx+a,gy+e,63);var lx=hx+hy}}
     c=rr>30&&bi<(rr-30)/14||n3(i,j)>.62?T(C.pfad,v,x,y):be>15+bi*22?T(C.kies,v-.24,x,y):T(bi<.1?C.erde:bi<.5?K1:C.kies,v-.05+(bi-.5)*.22+lx*.026,x,y)}
   else if(p<19||k<.2+fr*.4){art=5;c=T(C.pfad,v+.06,x,y)}
   else if(lv<1){art=11;c=T(C.erde,v-.08+(((y-(x*.12|0))%26+26)%26<9?-.12:.04),x,y)}
   else if(m>.71){art=10;var s1=abs(rau((x+y*.4)/38,(y-x*.2)/24,64)-.5),s2=abs(rau((x-y*.6)/52,(y+x*.15)/30,65)-.5);c=m<.73?T(K1,v-.14,x,y):s1<.02||s2<.016?T(K1,v-.24,x,y):T(h<.4?K1:C.kies,v+.05+(s1<.05||s2<.04?.1:0)+(dr(x,y,5,4,36)-.5)*.16,x,y)}
   else if(ro<.345){art=2;c=T(C.erde,v+.03+(dr(x,y,7,4,38)-.5)*.28,x,y)}
   else if(gr>.505){art=4;c=T(C.gras,v-.1+(dr(x,y,3.2,8,37)-.5)*.36,x,y)}
   else if(m<.27){art=12;c=T(C.thym,v+(dr(x,y,6,5,35)-.5)*.4-.05,x,y)}
   else{art=1;c=T(ro<.39&&h>.4?C.pfad:K1,v-.03+(dr(x,y,8,5,39)-.5)*.2,x,y)}
   if(schnee&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(p<19||w<br?.5:.27)){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(p<19||w<br?.5:.27);c=T(C.schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1?.12:0)-(q<.035?.2:0),x,y);art=0}}
  ART[o]=nn>fr*18?9:art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(L.mo)mosaik(L.mo);
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<20000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.86:1.12);
 // Marmorstaub in den Fußspuren der Statue
 FU.forEach(p=>{for(i=0;i<9;i++)P(p[0]-9+z()*18,p[1]-5+z()*10,MR[5+(i&1)])});
 // Harte, kurze Schatten: unter jeder Krone liegt ein scharfer Fleck mit Lichtlöchern
 L.forEach(o=>{var R=o.art==='olive'?[104,38]:o.art==='pinie'?[104,34]:o.art==='zypresse'?[34,15]:0;if(!R||nacht)return;for(j=-R[1]*1.2;j<=R[1]*1.2;j++)for(i=-R[0]*1.2;i<=R[0]*1.2;i++){x=o.x+i+26;y=o.y+j+12;q=i*i/R[0]/R[0]+j*j/R[1]/R[1];if(q<1+(rau(x/13,y/7,61)-.5)*.9&&rau(x/6,y/3.4,62)<.72)ton(x,y,abend?.9:.8)}});
 for(n=0;n<3000;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q===9||q===7||q===8||q===0||q===5&&z()<.75||q===11)continue;i=1.2+z()*z()*(li(x>>1,(y-OY)>>1)<.55?2.6:5);var f=q===2&&z()<.4?C.erde:z()<.6?K1:C.stein;for(j=0;j<i;j++)ton(x+i*.4+j,y+i*.6+1,.7);klu(x,y,i,i*.7,f,{rau:.18,v:.66,korn:.1,k:n})}
 for(n=0;n<10500;n++){x=z()*2080;y=OY+z()*1248;q=artBei(x,y);if(y<212||!(q===4||q===12&&z()<.12||q===1&&z()<.11||q===2&&z()<.09||q===10&&z()<.04))continue;var hb=3+z()*(li(x>>1,(y-OY)>>1)<.7?5:10),gz=z()<.2?C.thym:C.gras;for(i=0;i<5;i++){var ne=(i-2)*.32;for(var s=0;s<hb;s++)P(x+i*1.5+ne*s*.7,y-s,gz[mi(6,1+(s/hb*4|0)+(i&1))])}ton(x+3,y+1,.75);ton(x+5,y+1,.75);ton(x+7,y+1,.8)}
 for(n=0;n<900;n++){x=z()*2080;y=216+z()*1220;q=artBei(x,y);if(q===12||(q===1||q===10)&&z()<.07){i=4+z()*7;polster(x,y,i,C.thym,z()<.6?C.rosa:C.lav,n)}}
 // Zistrosen, Mohn, Olivenlaub
 for(n=0;n<520;n++){x=z()*2080;y=220+z()*1216;q=artBei(x,y);if(q>4&&q<10||q===0)continue;if(n%4===0&&li(x>>1,(y-OY)>>1)>.5){var bl=n%3?MR[7]:n%8?C.rosa[4]:C.rot[5];for(i=0;i<4;i++){var fx1=x+z()*24,fy1=y+z()*13;kas(fx1,fy1+2,1,3,C.thym[2]);kas(fx1-2,fy1,5,2,bl);kas(fx1-1,fy1-1,3,4,bl);P(fx1,fy1,C.zitr[3])}}else if(n%4===1){var a1=z()*3.14,l1=8+z()*15;for(i=0;i<l1;i++){ton(x+cos(a1)*i+1,y+sin(a1)*i*.6+2,.7);P(x+cos(a1)*i,y+sin(a1)*i*.6,C.rinde[i%5?6:4])}}}
 L.forEach(o=>{if(o.art==='olive'||o.art==='pinie')for(i=0;i<190;i++){var a=z()*6.283,e=sqrt(z())*120;x=o.x+cos(a)*e;y=o.y+10+sin(a)*e*.4;if(artBei(x,y)===9)continue;if(o.art==='olive'&&i%6===0){ton(x+1,y+3,.7);kas(x,y,2,2,hex('38242f'))}else{ton(x+1,y+1,.8);kas(x,y,3,1,(o.art==='olive'?C.olive:C.kiefer)[4+i%3])}}});
 // Kante zum Meer: Grasbüschel, Polster und Brocken
 if(KA[GB>>1])for(x=0;x<2080;x+=9+z()*22){y=OY+KA[x>>1]+3;n=z();if(n<.4)polster(x,y,5+z()*8,C.mast,C.rosa,x|0);else if(n<.6)klu(x,y,5+z()*9,4+z()*5,C.stein,{k:x|0,v:.56});else for(i=0;i<9;i++)for(j=0;j<7+z()*8;j++)P(x+i*2+(i-4)*j*.14,y+2-j,C.gras[1+(j>>1)])}
 // Lavendel in Reihen, von hinten nach vorn
 var LV=[];L.lav.forEach((p,m)=>{for(j=-p[3];j<p[3];j+=17){var e=sqrt(1-j*j/p[3]/p[3])*p[2];for(i=-e;i<e;i+=13){x=p[0]+i+z()*4;y=p[1]+j+x*.12-p[0]*.12+z()*3;if(z()<.09||artBei(x,y)===9||H.lauf&&H.lauf.rand(x,y)<8)continue;LV.push([x,y,(p[1]>620&&p[1]<980?13:16)+z()*7,LV.length])}}});
 for(n=0;n<90;n++){x=z()*2080;y=300+z()*980;q=artBei(x,y);if((q===1||q===10||q===12)&&li(x>>1,(y-OY)>>1)>.62)LV.push([x,y,11+z()*8,n])}
 LV.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{for(i=0;i<9;i++)ton(p[0]-3+i,p[1]+2,.72);lavendel(p[0],p[1],p[2]*(schnee?.7:1),p[3]%40)});
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}
// Mosaik einer verschwundenen Eingangshalle: Willkommen, darunter ein Lächeln mit zu vielen Zähnen. Steinchen 4 × 4 Punkte, viele fehlen
function mosaik(M){var B=62,N=27,F=new Uint8Array(B*N),i,j,w=wort(t('mosaik')),x0=run((B-w.b)/2);for(j=0;j<N;j++)for(i=0;i<B;i++){var r=mi(i,j,B-1-i,N-1-j);F[j*B+i]=r===0?3:r===1?1:r===2?(i+j)%4<2?2:1:1}
 for(i=0;i<w.p.length;i+=2){var px=x0+w.p[i],py=1+w.p[i+1];if(px>2&&px<B-3&&py>2&&py<N-3)F[py*B+px]=3}
 for(i=-17;i<18;i++){var y=run(20-i*i/70);for(j=-3;j<4;j++){var e=3.4-i*i/110;if(abs(j)>e)continue;F[(y+j)*B+31+i]=abs(j)>e-1||abs(i)>15?2:j===0||(i+18)%4===0?3:4}}
 var FA=[0,KALK,C.rot,C.blau,MR];for(j=0;j<N;j++)for(i=0;i<B;i++){var x=M.x-B*2+i*4,Y=M.y-N*2+j*4+run((i-31)*.06)*2,fe=rau(i/7,j/5,b.seed%89)+mi(i,j,B-1-i,N-1-j)*.028+(hs(i,j,6)-.5)*.2;if(fe<.36){if(fe>.3)ton(x+1,Y+1,.8);continue}var f=F[j*B+i],v=(f===1?.66:f===2?.4:f===4?.9:.26)+(hs(i,j,7)-.5)*.22;kas(x,Y,4,4,C.pfad[3]);kas(x,Y,3,3,T(FA[f],v,x,Y));P(x,Y,T(FA[f],v+.14,x,Y));ART[((Y-OY)>>1)*GB+(x>>1)]=ART[((Y-OY)>>1)*GB+(x>>1)+1]=ART[(((Y-OY)>>1)+1)*GB+(x>>1)]=ART[(((Y-OY)>>1)+1)*GB+(x>>1)+1]=8}}

// Ferne: Meer, Inseln, ein Berg, der leise raucht, Hänge mit Terrassen und Häusern
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,m=LA.blick,HZ=104,see=b.wasser===1;Z=puffer(0,0,2080,N);
 var HI=abend?R('7d5a86 a8688a cf7d86 e89a80 f4b989 fad6a4'):nacht?R('141d3a 1a2648 243358 30426a 41557c 586d90'):R('3f86bd 5b9dcd 7bb4da 9dcae4 c0deec dcedf0'),FE=abend?R('5a4468 6f5276 866184 9d7090'):R('4f7d9c 638eaa 7a9fb7 92b0c3'),GR=abend?R('3f3040 553c44 6e4b48 8a5d4e a87558 c69268'):R('2c4a38 3c5e42 53744e 70895c 93a070 b8b78c');
 for(y=0;y<N;y++)for(x=0;x<2080;x++){var c;if(y<HZ){var w=rau(x/170,y/34,s)*.55+rau(x/44,y/17,s+1)*.3+rau(x/13,y/8,s+2)*.15;c=T(HI,.06+y/HZ*.86,x,y);if(w>.6&&y<90)c=T(abend?C.rosa:MR,nacht?.12:.9+(rau(x/44,(y-6)/17,s+1)-rau(x/44,(y+4)/17,s+1))*-.7-(rau(x/13,y/8,s+2)-.5)*.2-y/500,x,y);if(nacht&&hs(x,y,s)>.9975)c=hex('eaf0f6')}
   else{var q=(y-HZ)/(N-HZ),f=rau(x/(30+q*40),y/(1.2+q*3),71);c=T(C.see,.3+f*.34-q*.16+(rau(x/9,y/1.6,72)>.8-q*.1?.24:0),x,y);var gl=1-abs(x-m-90)/(46+q*130);if(abend&&gl>0&&rau(x/(9+q*16),y/1.5,73)<gl*.75)c=C.rot[5+(gl>.4)+(f>.5)]}
   Z.d[y*2080+x]=c}
 var sx=m+90;if(!nacht){for(y=-26;y<27;y++)for(x=-26;x<27;x++){var r2=x*x+y*y;if(r2<(abend?640:0)&&y+78<HZ)P(sx+x,78+y,r2<420?hex('fff0c4'):hex('fbd08c'))}}
 else{for(y=-17;y<18;y++)for(x=-17;x<18;x++)if(x*x+y*y<270)P(sx+x,38+y,rau(x/6+9,y/6,3)>.62?hex('cfd6cf'):hex('f4f6e6'));for(i=0;i<240;i++){y=HZ+hs(i,1,5)*90;kas(sx+(hs(i,2,5)-.5)*(20+(y-HZ)*1.6),y,4+hs(i,3,5)*9,1,hex('dfe8ee'))}}
 // Inseln und der Rauchberg
 function insel(cx,w,h,r,e){for(var x=-w;x<w;x++){var u=x/w,o=e?ma(9,h*pow(1-abs(u),1.35))+rau(x/14,2,s)*6:h*(1-u*u)*(.7+rau(x/40,1,s+cx)*.6);if(e&&abs(x)<13)o=h*.86-rau(x/3,3,s)*4;for(var y=0;y<o;y++)P(cx+x,HZ-y,T(r,.62-u*.3-y/h*.1+(rau((x+y*u*2)/11,y/9,s)-.5)*.5,x,y))}}
 insel(m-210,150,74,FE,1);for(i=0;i<44;i++)for(x=0;x<30;x++){var rx=m-210+sin(i/9)*5+i*1.5+(hs(i,x,4)-.5)*(9+i*.8);y=HZ-64-i;if(y>0&&hs(i,x,6)>i/52)P(rx,y,nacht&&i<5?C.rot[5]:T(nacht?FE:MR,nacht?.5:.5-i*.004+(rx<m-206+i*1.5?.2:0),x,i))}
 insel(m+260,120,17,FE);insel(m+30,60,9,FE);
 // drei Segel, eins davon nur noch zur Hälfte
 [[m-70,122,1],[m+150,132,1.3],[m+226,118,.8]].forEach((p,n)=>{var k=p[2];for(y=0;y<22*k;y++)for(x=0;x<y*.62;x++)if(n!==2||y<13)P(p[0]+x-(n===2?y*.5:0),p[1]-22*k+y,T(MR,(nacht?.3:.85)-x/22,x,y));if(n<2){kas(p[0]-8*k,p[1]+1,24*k,4*k,HO[2]);kas(p[0]-6*k,p[1]+4*k,20*k,1,C.see[6])}else kas(p[0]-14,p[1]-6,20,1,C.see[6])});
 // Hänge links und rechts, nach vorn dunkler
 for(i=0;i<3;i++){var ab=[330,470,640][i];for(x=0;x<2080;x++){var d=abs(x-m)-ab+(rau(x/160,i,s+5)-.5)*150;if(d<0)continue;var hh=mi([96,76,50][i],sqrt(d)*[5,4.4,3.4][i])+(rau(x/90,i+3,s)-.5)*26+rau(x/17,i,s+2)*5,fu=mi(N,[150,176,N][i]+d*.45),o=[150,176,N-16][i]-hh;for(y=ma(0,flo(o));y<fu;y++){var te=(y-o+rau(x/50,i,s+8)*8)%15;P(x,y,te<2&&rau(x/30,flo((y-o)/15),s+i)>.35?T(KALK,(abend||nacht?.4:.62)-i*.06,x,y):T(GR,.66-i*.16-(te>11?.1:0)+(rau(x/8,y/4,s+i)-.5)*.5,x,y))}
   if(d>40&&hs(x,i,s+9)<.03+i*.014){var hz=9+i*7+hs(x,i,3)*10,zy=hs(x,i,4)<.6,wo=y0(x);for(y=0;y<hz;y++){w=zy?sin(mi(1,y/hz+.08)*2.6)*(2+i):sqrt(1-pow(y/hz*1.7-1,2)||0)*(5+i*2);for(q=-w;q<=w;q++)P(x+q,wo-hz+y,T(C.zyp,.45-q*.05+(hs(q|0,y,i)-.5)*.3,q,y))}}}
  function y0(x){return[156,182,N-10][i]-hh}}
 // weiße Häuser am Hang, eins ohne Dach
 for(i=0;i<9;i++){x=m+(i%2?1:-1)*(520+hs(i,s,3)*430);y=112+hs(i,s,4)*36;w=16+hs(i,s,5)*12;if(x<20||x>2050)continue;for(q=0;q<14;q++)for(var a=0;a<w;a++)P(x+a,y+q,T(MR,(nacht?.35:.8)-(a>w*.6?.24:0)-q*.008,a,q));if(i!==4)for(q=0;q<6;q++)for(a=-2-q*.4;a<w+2+q*.4;a++)if(q<5||hs(a|0,i,2)<.7)P(x+a,y-6+q,T(C.ton,.6+(q<1?.2:0)-(a>w*.6?.14:0)+((a|0)%3?0:-.14),a,q));kas(x+4,y+4,3,4,nacht||abend?C.zitr[4]:C.see[0]);kas(x+w-7,y+4,3,4,nacht&&i%3?C.zitr[4]:C.see[0])}
 if(see)for(y=176;y<N;y++)for(x=0;x<2080;x++)P(x,y,wasserfarbe(x,y,(y-170)*2));
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function schaedel(x,y,k,r){r=r||KN;klu(x,y-8,8,8,r,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,r[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function pfosten(w,h,z,x,y,k){brett(x,y,x,y+h+16,4,HO,{k:k});bsch(w,h,z,.03,k,HO,x,y)}
// Strohschirm, rechts fehlt ein Bissen
function schirm(x,y,h,w,biss){brett(x,y-h,x+2,y,4,HO,{rund:1,v:.6});for(var j=0;j<w*.62;j++){var q=j/(w*.62),W=w*pow(q,.75);for(var i=-W;i<=W;i++){if(biss&&hyp(i-w*.86,j-w*.42)<w*.34+hs(i>>2,j>>2,3)*4)continue;if(q>.86&&hs(i>>1,2,5)<.45)continue;P(x+i,y-h-6+j*.72+abs(i)*.12,T(C.seil,.62-i/w*.24-(j%9<2?.26:0)+(rau(i/2.2/(q+.25),j/9,4)-.5)*.5,i|0,j))}}}
function frucht(x,y,r,k){klu(x,y,3.4,3,r,{rau:.06,v:.62,k:k,korn:.05})}
var K={
 // immer da
 schild:[240,150,()=>{brett(-88,-104,-86,8,8,C.rinde,{rund:1,k:3,rinde:1});brett(88,-104,86,8,8,C.rinde,{rund:1,k:4,rinde:1});tafel(0,-122,206,66,2,-.03,5);text(t('schild1'),0,-114,2,TINTE,-.03);text(t('schild2'),0,-81,2,TINTE,-.03);brett(-30,-54,-30,-44,2,C.seil,{});brett(30,-56,30,-46,2,C.seil,{});tafel(0,-46,96,30,1,.05,8);text(t('schild3'),0,-39,2,FARBE,.05);
   // Lavendel am Fuß und ein aufgemalter Stern, vier sind abgekratzt
   for(var i=0;i<6;i++)lavendel(-100+i*7+(i>2?160:0),6,15,i);for(i=0;i<5;i++){var x=-42+i*21;if(i)lin(x-3,-126,x+3,-121,C.schnitt[4]);else{kas(x-3,-126,7,2,C.zitr[3]);kas(x-1,-129,3,8,C.zitr[3])}}},[90,6]],
 karte:[110,60,()=>{kas(-34,-24,68,28,KN[5]);kas(-34,3,68,2,KN[2]);kas(-34,-24,68,1,KN[6]);kas(24,-22,8,7,C.rot[4]);kas(26,-20,4,3,C.zitr[3]);text(t('karte1'),-4,-20,1,UM);text(t('karte2'),0,-8,1,FARBE);klu(-30,2,5,3,C.stein,{k:2})},[34,5]],
 wein:[150,60,()=>{for(var y=-7;y<9;y++)for(var x=-30;x<40;x++)if(x*x/900+y*y/46<.8+rau(x/8,y/5,4)*.5)P(x+6,y,T(C.frucht,.18+rau(x/9,y/3,5)*.16+(y<-3?.12:0),x,y));krug(-42,2,2,-8,25);pfosten(68,16,[t('wein')],44,-28,5)},[50,8]],
 buch:[150,56,()=>{for(var s=-1;s<2;s+=2)for(var y=-18;y<9;y++)for(var x=1;x<38;x++)P(s*x-30,y+run(sin(x/38*3)*-3),T(KN,.8-(x<4?.3:0)-(s>0?.06:0)-(y>4?.3:0),x,y));text(t('buch1'),-49,-13,1,UM);text(t('buch2'),-49,-3,1,UM);text(t('buch3'),-11,-13,1,FARBE);text(t('buch4'),-11,-3,1,FARBE);lin(10,2,24,-14,MR[7],3);lin(8,4,12,0,UM);klu(26,2,5,5,C.eisen,{rau:0,v:.4});kas(23,-3,6,2,UM)},[44,5]],
 fuss:[80,60,()=>{quader(-22,-8,44,14,3,.6);for(var y=-34;y<-6;y++)for(var x=-16;x<20;x++){var ok=y<-18?abs(x+6)<8-(y+34)*.1+(hs(x>>1,y>>2,2)):x>-15&&x<17-ma(0,-y-12)*1.6;if(ok)Q(x,y,MR,.74-x*.012+(y<-31?.16:0)-(y>-9?.3:0)+(rau(x/6,y/6,3)-.5)*.16)}for(x=0;x<4;x++)kas(6+x*3,-10,1,4,MR[2]);lin(-13,-24,2,-20,LE[3],2);lin(-2,-20,8,-9,LE[3],2);kas(-15,-7,33,2,LE[2])},[24,6]],
 hut:[80,44,()=>{klu(0,-2,24,7,C.seil,{rau:.05,v:.55,korn:.4});klu(-1,-9,12,9,C.seil,{rau:.05,v:.64,unten:-3,korn:.4});kas(-12,-7,23,3,ST[4]);for(var i=0;i<6;i++){kas(10+i*3,-5+hs(i,1,2)*2,2,3,UM)}},[24,5]],
 korb:[110,50,()=>{klu(-18,-10,16,12,C.seil,{rau:.03,v:.5,korn:.1});for(var i=0;i<40;i++)P(-32+(i*7)%28,-18+(i*5)%16,C.seil[i&1?1:5]);klu(-5,-9,6,10,LE,{v:.08,rau:0});ring(-5,-9,7,11,C.seil[5],2);for(i=0;i<30;i++){var x=2+hs(i,1,3)*40,y=3-hs(i,2,3)*10;kas(x,y,3,4,hex(i%3?'3a2a44':'5d6a2a'));P(x,y,hex(i%3?'8d7a9c':'aab565'))}},[40,7]],
 scherben:[90,40,k=>{krug(-24,-2,-2,-12,20,{bruch:.55,ohne:1});for(var i=0;i<9;i++){var x=4+hs(i,k,2)*28,y=2-hs(i,k,3)*9;brett(x,y,x+4+hs(i,k,4)*5,y-3,5,C.ton,{v:.6,k:i,zack:3})}},[32,6]],
 // wechselnd
 grab:[120,76,()=>{klu(0,6,40,8,C.erde,{k:3,v:.55,korn:.5});for(var y=-50;y<6;y++)for(var x=-42;x<43;x++)if(y>-38||x*x/1764+pow((y+38)/13,2)<1)Q(x,y,C.stein,.6-x*.004+(y<-46?.14:0)+(rau(x/8,y/7,4)-.5)*.3);text(t('grab1'),0,-34,1,C.stein[0],0,C.stein[8]);text(t('grab2'),0,-22,1,C.stein[0],0,C.stein[8]);sandale(-26,9,1);sandale(2,12,2);sandale(28,9,3)},[44,7]],
 uhr:[90,64,()=>{quader(-12,-30,24,34,4,.56);for(var y=-12;y<13;y++)for(var x=-34;x<35;x++)if(x*x/1156+y*y/150<1)P(x,y-32,T(MR,.76-x*.004+(y>8?-.2:0),x,y));for(var i=0;i<9;i++){var a=i/8*3.14+3.14;lin(cos(a)*24,-32-sin(a)*-6,cos(a)*30,-32-sin(a)*-9,MR[1])}brett(0,-32,8,-46,3,C.bronze,{});text(t('uhr'),0,-31,1,FARBE)},[18,6]],
 koffer:[110,56,()=>{klu(-16,-10,22,12,LE,{rau:.05,v:.55});kas(-28,-20,4,21,LE[1]);kas(-8,-21,4,22,LE[1]);lin(-22,-23,-10,-23,LE[5],3);klu(8,-6,11,8,ST,{v:.5});kas(18,-22,34,20,KN[5]);lin(6,-20,18,-14,C.seil[4]);text(t('koffer1'),35,-21,1,UM);text(t('koffer2'),35,-12,1,FARBE)},[36,6]],
 menue:[100,76,()=>{brett(-26,-52,-32,6,5,HO,{});brett(26,-52,32,6,5,HO,{k:2});kas(-32,-52,64,42,C.glut[2]);brett(-34,-53,34,-53,4,HO,{v:.7});brett(-34,-10,34,-10,4,HO,{v:.6});text(t('menue1'),0,-48,1,KN[6]);text(t('menue2'),0,-36,1,KN[5]);text(t('menue3'),0,-22,1,C.zitr[4]);kas(-16,-12,33,1,C.zitr[3])},[34,5]],
 ziege:[70,50,()=>{klu(0,-8,7,10,KN,{v:.64,rau:.08});klu(0,-1,5,4,KN,{v:.7});kas(-5,-10,3,3,UM);kas(3,-10,3,3,UM);[-1,1].forEach(s=>{var a=-1.57+s*.4,x=s*5,y=-15;for(var i=0;i<34;i++){a+=s*.075;x+=cos(a)*1.3;y+=sin(a)*1.3;kas(x-2,y-2,5-(i>>3),5-(i>>3),T(LE,.75-(i%5<2?.3:0),i,y|0))}});lin(-8,2,12,4,C.rinde[4],2);for(var i=0;i<4;i++)kas(-12+i*7,1+(i&1)*3,4,2,C.olive[5])},[17,5]],
 zitronen:[90,46,()=>{kas(-24,-16,40,18,HO[2]);for(var i=0;i<3;i++)brett(-25,-13+i*6,16,-13+i*6,5,HO,{k:i,v:.6});for(i=0;i<9;i++)frucht(-20+i*4.4,-18-(i%3)*3,C.zitr,i);[[24,1],[32,-3],[39,3]].forEach((p,i)=>{frucht(p[0],p[1],C.zitr,i)});klu(33,-5,3,2,MR,{v:.9,rau:0})},[34,6]],
 feigen:[90,44,()=>{klu(-8,-4,20,8,C.ton,{rau:.03,v:.55,oben:-7});for(var i=0;i<9;i++)klu(-20+i*3,-9-(i%3)*3,4,5,i%4?C.lav:C.frucht,{rau:.1,v:.4,k:i});brett(18,-18,24,3,3,C.eisen,{v:.7});kas(16,-24,6,8,LE[4])},[26,6]],
 laute:[90,44,()=>{klu(-14,-6,16,10,HO,{rau:.02,v:.66,korn:.1});klu(-12,-6,4,3,LE,{v:.05,rau:0});brett(0,-8,32,-18,5,HO,{v:.35});kas(31,-22,7,6,HO[2]);for(var i=0;i<3;i++)lin(-22,-5-i*2,32,-17-i,C.seil[6]);for(i=0;i<3;i++)lin(-26+i*3,-14,-22+i*3,-2,HO[1])},[30,6]],
 presse:[100,60,()=>{for(var y=-24;y<8;y++)for(var x=-30;x<31;x++){var e=sqrt(1-x*x/900)*8;if(y<-16-e||y>e)continue;P(x,y,y<-16+e?T(C.stein,.74+sin(Math.atan2((y+16)*3,x)*9)*.14,x,y):T(C.stein,.46-x*.007+(rau(x/7,y/6,3)-.5)*.3,x,y))}kas(-4,-20,9,6,UM);brett(0,-18,40,-34,5,HO,{rund:1,v:.6});for(y=0;y<6;y++)kas(-6+y,7+y,14-y,1,C.olive[5]);kas(-22,-28,12,9,C.eisen[3]);klu(-16,-26,8,5,C.eisen,{v:.6,rau:0})},[34,8]],
 helm:[60,48,()=>{klu(0,-4,14,10,C.bronze,{rau:.03,v:.55,oben:-8});for(var i=0;i<6;i++)lavendel(-9+i*4,-6,19,i+2);kas(-14,-6,28,3,C.bronze[5]);kas(-13,0,4,7,C.bronze[3])},[16,5]],
 grill:[110,56,()=>{for(var i=0;i<9;i++){var a=i/9*6.283;klu(cos(a)*20,-2+sin(a)*8,5,4,C.stein,{k:i})}klu(0,-3,14,5,C.glut,{korn:.6,v:.3});for(i=0;i<12;i++)P(-10+hs(i,1,2)*20,-5+hs(i,2,2)*5,C.rot[5]);lin(-34,2,-30,-20,C.eisen[2],2);lin(34,2,30,-20,C.eisen[2],2);lin(-36,-19,36,-19,C.eisen[5],2);sandale(-14,-19,1);klu(4,-19,5,4,C.ton,{v:.4});sandale(19,-19,2)},[34,7]],
 bad:[120,56,()=>{for(var y=-26;y<6;y++)for(var x=-44;x<45;x++){var w=44-ma(0,y+4)*1.6;if(abs(x)<w&&(y>-22||abs(x)>34))Q(x,y,C.bronze,.56-x*.005+(y<-21?.2:0)-(y>0?.24:0)+(rau(x/9,y/8,3)-.5)*.2)}for(y=-24;y<-15;y++)for(x=-37;x<38;x++)if(x*x/1369+pow((y+19)/5,2)<1)Q(x,y,C.see,.5+rau(x/9,y/2,3)*.3);schaedel(24,-17,3);knochen(-34,-24,-18,-20);knochen(-28,-27,-12,-19);klu(-2,-20,4,3,C.zitr,{rau:0,v:.7})},[44,7]],
 fisch:[60,34,()=>{klu(0,-2,20,7,C.blau,{rau:.02,v:.75});klu(0,-3,15,4.5,MR,{rau:0,v:.75});lin(-10,-4,8,-4,KN[2],1);for(var i=0;i<5;i++)lin(-7+i*3,-7,-8+i*3,-1,KN[2]);klu(10,-4,3,2.6,KN,{v:.4});lin(-10,-4,-14,-7,KN[2]);lin(-10,-4,-14,-1,KN[2])},[20,5]],
 netz:[110,40,()=>{for(var y=-14;y<8;y++)for(var x=-46;x<46;x++)if(x*x/2100+y*y/150<.8+rau(x/8,y/6,2)*.3&&((x+y*2)%8===0||(x-y*2)%8===0))P(x,y,C.olive[1+(x&1)]);for(var i=0;i<34;i++){x=-34+hs(i,1,3)*66;y=-9+hs(i,2,3)*13;kas(x,y,3,3,hex(i%4?'3a2a44':'5d6a2a'));P(x,y,hex('9484a0'))}brett(20,2,52,-8,4,HO,{rund:1,v:.6})},[0,0]],
 thymian:[60,34,k=>{for(var i=0;i<4;i++)polster(-14+hs(i,k,1)*28,-hs(i,k,2)*9,7+hs(i,k,3)*5,C.thym,k%2?C.lav:C.rosa,k*7+i)},[20,5]],
 agave:[100,66,k=>{for(var i=0;i<13;i++){var q=[0,12,1,11,2,10,3,9,4,8,5,7,6][i],a=-2.95+q*.23,l=36-abs(q-6)*1.2+hs(q,k,1)*6;strecke(0,0,cos(a)*l*1.1,sin(a)*l*(.6+.25*sin(-a)),11,(x,y,s,t,L)=>{var h=5.5*pow(1-s/L,.7)*(s<5?.8:1);if(abs(t)<h)P(x,y,h-abs(t)<1.2?C.kakt[7]:s>L-4?LE[2]:T(C.see,.42-t*.04+(q%2?.08:0)-s*.002,x,y))})}},[34,7]]};
var STETS=['karte','wein','buch','fuss','hut','korb','scherben'],WECHSEL=['grab','uhr','koffer','menue','ziege','zitronen','feigen','laute','presse','helm','grill','bad','fisch','netz'];
// Zwei Szenen vor der Kampffläche: Liegen unterm Schirm, Privatstrand
var SZ={
 liegen:()=>{[[-58,0],[40,6]].forEach((p,n)=>{var x=p[0],y=p[1];[-34,30].forEach(q=>{brett(x+q,y-14,x+q,y+4,4,HO,{v:.4})});brett(x-38,y-14,x+38,y-14,7,HO,{v:.6,k:n});brett(x-36,y-16,x-56,y-42,7,HO,{v:.6,k:n+2});for(var i=-36;i<36;i++)kas(x+i,y-20,1,5+(i>30?6:0),((i+99)/6|0)%2?MR[6]:n?ST[4]:C.blau[3])});
  brett(-90,-18,-114,-44,7,C.blau,{v:.65});schaedel(-108,-40,2);klu(-108,-54,15,4,C.seil,{v:.6,rau:.04});klu(-108,-59,8,6,C.seil,{v:.66,rau:.04,unten:-55});for(var i=0;i<5;i++)lin(-92+i*5,-31+i*2,-86+i*5,-21,KN[5],2);knochen(-68,-23,-44,-24);knochen(-42,-24,-22,-23);knochen(-68,-26,-46,-28);knochen(-44,-28,-22,-26);kas(-20,-31,3,9,KN[4]);
  schirm(-8,4,92,54,1);kas(-14,-14,20,3,HO[6]);kas(-6,-11,4,14,HO[3]);klu(-6,-19,4,5,C.bronze,{v:.65,rau:0});klu(20,-24,8,3,MR,{v:.7});bsch(100,30,[t('liege1'),t('liege2')],.02,6,HO,52,-10);sandale(-84,10,1);sandale(-60,13,2)},
 strand:()=>{for(var y=-26;y<20;y++)for(var x=-104;x<105;x++){var q=x*x/9800+y*y/440;if(q<.8+(rau(x/14,y/7,3)-.5)*.5)P(x,y+4,T(C.seil,.7+(rau(x/19,y/4,4)-.5)*.34-(q>.8?.16:0)+(hs(x,y,2)-.5)*.1,x,y))}for(y=-8;y<8;y++)for(x=-34;x<35;x++)P(x+y*.5-20,y+4,(((x+99)/7|0)%2)?MR[6]:C.blau[3]);
  schirm(44,0,84,46);sandale(-72,10,1);sandale(-68,17,2);klu(72,8,9,8,C.seil,{v:.62,rau:.04,oben:1});klu(84,12,7,6,C.seil,{v:.6,rau:.04});klu(72,1,6,5,C.seil,{v:.7});lin(72,-4,72,-13,HO[6]);kas(73,-13,6,4,ST[4]);klu(18,12,5,3.4,C.rosa,{v:.7});brett(-74,-26,-74,-4,5,HO,{});bsch(112,30,[t('strand1'),t('strand2')],-.02,4,HO,-74,-52);
  // zehn Knochenzehen schauen aus dem Sand
  for(var i=0;i<10;i++)kas(-8+i*3+(i>4?4:0),-14-(i%5===2?2:0),2,5,KN[5])}};
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+14,e[0]>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 function platz(n,k,m){for(var t=0;t<80;t++){var x=270+z()*1540,y=430+z()*760;if(!L.trocken(x,y,50)||L.nah(x,y,30)||hyp((x-1040)/250,(y-808)/96)<1||!frei(L,x,y,72)||abs(x-L.pfad(y))<50&&y<700||L.mo&&abs(x-L.mo.x)<170&&y>L.mo.y-60&&y<L.mo.y+100||L.lav.some(p=>{return hyp((x-p[0])/(p[2]+40),(y-p[1])/(p[3]+26))<1})||A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<(m||96)}))continue;setze(n,x,y,k);return}}
 setze('schild',L.sx,L.sy);
 ['liegen','strand'].forEach((n,k)=>{for(var t=0;t<60;t++){var x=330+z()*1420,y=1236+z()*26;if(L.trocken(x-110,y,30)&&L.trocken(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&!L.some(o=>{return abs(o.x-x)<180&&o.y>y-70})&&!A.some(q=>{return abs(q.x-x)<330&&q.y>900})){setze(vorrat.S[n]=bild(260,150,130,116,SZ[n],{fuss:[100,6,4,4]}),x,y);A[A.length-1].br=150;return}}});
 STETS.forEach(n=>{platz(n,0,120)});
 for(i=0;i<12&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,flo(z()*3),104)}
 for(i=0;i<7;i++)platz(i%3?'thymian':'agave',1+i,84);
 // Agaven, Büsche und Polster dicht am Rand
 for(i=0;i<46&&A.length<58;i++){var s=i%4,x=s<2?(s?1885+z()*150:45+z()*150):120+z()*1840,y=s<2?430+z()*840:s===2?340+z()*30:1226+z()*60;if(!L.trocken(x,y,16)||L.nah(x,y,40)||abs(x-L.pfad(y))<60&&y<400||A.some(q=>{return abs(q.x-x)<(q.n==='schild'?140:q.br||40)&&abs(q.y-y)<(q.br?90:50)})||L.some(o=>{return o.art==='mauer'&&abs(o.y-y)<100&&(x-o.x)*o.s>-100||o.art==='tempel'&&abs(o.x-x)<190&&y<430}))continue;
  if(i%5<2)setze('agave',x,y,i%3,z()<.5);else if(i%5<4)setze('thymian',x,y,i%4);else setze(vorrat('busch',i%3),x,y,0,z()<.5)}
 return A}

// Vordergrund: Lavendel, Agaven, Kaktusfeigen, ein liegender Krug, unten rahmt trockenes Gestrüpp
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var o=112-rau(x/60,1,b.seed%91)*46-rau(x/11,2,3)*14-hs(x>>1,1,4)*6;if(see)o+=26;for(y=ma(20,flo(o));y<150;y++){var v=.44-(y-o)/110+(rau(x/7,y/5,8)-.5)*.5;P(x,y,see?T(C.schlamm,v,x,y):rau(x/50,y/20,9)>.52?T(C.mast,v,x,y):T(C.gras,v-.1,x,y))}}},{});g.drawImage(B.c,0,V);
 if(see){for(i=0;i<130;i++){x=z()*2080;var h=36+z()*60;g.fillStyle='#1d130c';for(n=0;n<h;n+=2)g.fillRect(run(x+n*n*.002)-1,V+148-n,5,3);for(n=0;n<h;n+=2)H.R(g,x+n*n*.002,V+148-n,3,2,n/h>.6?'#ccb26a':'#806a32')}return}
 var LV=[0,1,2].map(k=>{return bild(190,110,95,92,()=>{for(var i=0;i<5;i++)lavendel(-44+i*22,-(i&1)*8,40+hs(i,k,2)*16,i+k*5)},{um:1})}),AG=bild(210,140,105,112,()=>{for(var i=0;i<15;i++){var q=[0,14,1,13,2,12,3,11,4,10,5,9,6,8,7][i],a=-2.95+q*.2,l=88-abs(q-7)*2;strecke(0,0,cos(a)*l,sin(a)*l*.92,22,(x,y,s,t,L)=>{var h=11*pow(1-s/L,.65)*(s<9?.8:1);if(abs(t)<h)P(x,y,h-abs(t)<2?C.kakt[7]:s>L-7?LE[2]:T(C.see,.4-t*.025+(q%2?.08:0)+(rau(s/20,t/3,q)-.5)*.14,x,y))})}},{um:2}),
  KR=bild(170,90,85,66,()=>{krug(-66,4,58,-14,62);klu(66,-2,8,4,C.frucht,{v:.2});for(var i=0;i<8;i++)polster(-60+i*16,12,10,C.thym,C.rosa,i)},{um:2}),SCH=bild(210,110,105,96,()=>{brett(-62,-40,-60,8,9,HO,{k:4,v:.42});brett(62,-38,60,8,9,HO,{k:5,v:.42});tafel(0,-84,200,54,2,.02,12);text(t('vorn1'),0,-78,2,TINTE,.02);text(t('vorn2'),0,-51,2,TINTE,.02)},{um:2}),
  KA=bild(170,150,85,130,()=>{kaktus(5,1)},{um:2});
 // Das Schild steht nicht vor Liegen und Strand
 var sx=0,F=KRAM.filter(q=>{return q.br});for(i=0;i<40&&!sx;i++){x=300+z()*1480;if(!F.some(q=>{return abs(q.x-x)<270}))sx=x}if(sx)an(SCH,sx,V+108);
 function eng(x,m){return abs(x-sx)<m||F.some(q=>{return abs(q.x-x)<m+14})}var kr=z()*1500+90,ka=z()*1600+100;
 for(x=-10;x<2100;x+=66+z()*70){n=z();if(eng(x,140)){an(LV[n*3|0],x,V+166,n<.5);continue}if(x>kr){kr=9e3;an(KR,x+40,V+130);x+=100}else if(x>ka){ka=9e3;an(KA,x+10,V+146,z()<.5);x+=50}else if(n<.4)an(LV[n*7|0],x,V+142+z()*16,z()<.5);else if(n<.62)an(vorrat('busch',n*18%3|0),x,V+140+z()*14,z()<.5);else{an(AG,x,V+158,z()<.5);x+=40}}}

// Bewegtes: Lavendel wogt, Zikaden flimmern über dem Busch, Staub rieselt aus der Mauer, das Meer glitzert, nachts blinzelt die Hecke. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],ZA=finde(L,'zahn'),MA=finde(L,'mauer'),i;
 L.lav.slice(0,1).forEach((p,j)=>{var x=p[0],y=p[1]+p[3]*.8;if(!frei(L,x,y,60))return;A.push({x:run(x)-45,y:run(y)-26,b:90,h:34,n:6,fps:5,pause:1+j,male:(g,k)=>{g.drawImage(bild(90,34,45,26,()=>{for(var i=0;i<6;i++)lavendel(-32+i*13,(i&1)*3,17+hs(i,j,3)*4,i+j*9,sin((k-i*.7)/6*6.283)*.2)}).c,0,0)}})});
 var BU=L.filter(o=>{return o.art==='busch'&&o.r})[0]||ZA;if(BU&&!nacht)A.push({x:BU.x-36,y:BU.y-108,b:72,h:38,n:8,fps:10,pause:1.6,male:(g,k)=>{for(i=0;i<9;i++)if(hs(i,k,3)<.5)H.R(g,6+hs(i,2,4)*60+(k&1)*2,6+hs(i,3,4)*26-(k%3),3,1,abend?'rgba(255,214,160,.7)':'rgba(255,255,235,.75)')}});
 if(MA)A.push({x:MA.x+MA.s*-30-14,y:MA.y-56,b:28,h:66,n:9,fps:8,pause:3,male:(g,k)=>{for(i=0;i<12;i++){var q=k/9*1.3-hs(i,1,3)*.35;if(q>0&&q<1)H.R(g,12+(hs(i,2,3)-.5)*(3+q*12),4+q*q*56,2,2,'rgba(232,214,180,'+(.85-q*.5).toFixed(2)+')')}}});
 if(b.wasser!==1)A.push({x:run(L.blick)-20,y:108,b:120,h:42,n:6,fps:4,hell:true,male:(g,k)=>{for(i=0;i<13;i++)if(hs(i,k,5)<.42)H.R(g,hs(i,1,6)*110,3+hs(i,2,6)*36,4+hs(i,3,6)*6,1,nacht?'rgba(200,220,240,.7)':abend?'rgba(255,226,170,.85)':'rgba(255,255,255,.8)')}});
 if(ZA&&nacht)A.push({x:ZA.x-26,y:ZA.y-62,b:52,h:16,n:14,fps:6,pause:1.5,hell:true,male:(g,k)=>{var h=k===9||k===11?1:k===10?0:6;if(h)[9,43].forEach(x=>{H.R(g,x-4,8-h/2,8,h,'#e8c040');H.R(g,x-1,8-h/2,2,h,'#1d130c');H.R(g,x-3,8-h/2,2,1,'#fff6c0')})}});
 return A}

// Licht: Tag hart und kurz, Abend rosa, Nacht silbern mit Feuerschale im Tempel
function licht(b){if(b.zeit==='tag')return{richtung:[.26,.13]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],ZA=finde(L,'zahn');if(L.hx>0)q.push({x:L.hx-33,y:300,r:n?230:150,farbe:[1,n?.43:.3,.04],kraft:n?.85:.35});if(n&&ZA)q.push({x:ZA.x,y:ZA.y-50,r:70,farbe:[.8,.66,.2],kraft:.5});
 return n?{farbe:b.schnee?[.42,.5,.68]:[.5,.6,.86],quellen:q}:{farbe:[1,.85,.8],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};male.o=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'busch',weg:{farbe:'5a4630 735a3e 8c7050 a58862 bd9f78 d0b590 e0c9a8 eedcc0'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
