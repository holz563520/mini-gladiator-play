// WAS DIE DATEI TUT: Kampfkarte „Savanne“ (KF5, KAMPFKARTEN_FAHRPLAN.md): der Speisesaal, wir stehen auf dem Tisch. Goldgras, rote Erde, Schirmakazien, ein Affenbrotbaum als Küche, Termitentürme, gedeckter Steintisch.
// In der Mitte ist ein riesiger Teller ausgetreten, links liegt eine Gabel, rechts ein Messer aus hellen Steinen (gedeck). Ganz zu sehen erst weit herausgezoomt.
// Gemalt Punkt für Punkt in einen Puffer Z wie in busch.js und wald2.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart, dann Spuren und Gedeck, dann H.malWeg, dann Schatten, Steine und hohes Gras im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa zwei Drittel.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 gold:R('5c3b12 7c5316 9f7024 bd8c36 d2a548 e3bd5e f1d280'),
 hoch:R('60400c 855a12 a97619 c8932a deb044 efcd6b fae69a'),
 erde:R('4c2315 682f1b 854025 a05331 b86a42 cb8558 dda577 ecc49b'),
 sand:R('74542f 93703f b18d55 caa86e dcc088 ead4a3 f5e7c3'),
 tonerde:R('3a2a1e 553f2d 735840 907153 aa8a68 c1a27e d5ba97 e8d4b4'),
 asche:R('211812 33261d 473629 5d4837 766049 8f785e'),
 jung:R('2e4a19 436722 5d8730 7ba443 9dbf60'),
 pfad:R('5d3420 7a472b 965c3a ae7450 c38e69 d6aa86'),
 schlamm:R('38281d 4d3828 654c37 7e634a 967a5e ae9476'),
 see:R('26403c 33544e 446a61 5b8374 7a9c87 9fb69b cbd5b8'),
 pflaster:R('4a4336 60584a 787060 908775 a69d8a bbb29f cec6b4 dfd9ca'),
 stein:R('43352d 5c4a3f 786455 937e6c ad9884 c3b09b d6c7b3 e8dccb f5eee0'),
 akl:R('1c2a12 293c18 3a5320 506c2a 698536 859e48 a4b860 c6d283'),
 aka:R('0f0b0c 1a1213 281a17 3a251b 54331d 7c4a20 b36d2a e89a3e'),
 rinde:R('231811 38281c 503b2a 6b523b 87694d a28363 bd9f7d d6bd9b'),
 bao:R('33231f 4b352e 684c42 846558 a07f6e ba9b87 d0b5a0 e4cfba'),
 baoa:R('2a1518 45221f 683526 8f4d2e b56a3a d58b4d ecaf6c fbd393'),
 term:R('3f1b10 5b2817 7a3a20 994e2c b4653c ca8052 dc9e70 ecbf97'),
 dorn:R('26260f 393817 524e20 6d672c 8a8139 a89c4c c5b869'),
 moos:R('5e4a1c 7a6428 988038 b59c4c cdb768 e0cf8a'),
 holz:R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('51452f 7a6a4b a08f6b bfae88 d8caa6 eadfc2 f7f0dc'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('3d170c 5b2413 7a341c 994828 b76038 ce7c4e e09a6c efbb92'),
 aloe:R('1d3a30 2a5140 3b6a51 528466 709e7d 95b798 bcd0b4'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 weiss:R('8a7f70 a89d8c c2b8a6 d8cfbe eae3d4 f8f4ea'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 seil:R('4a3820 66502e 846a3e a28752 bda36a d3bd86 e6d5a6'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};
function t(k){return H.t(k)}
var HO=C.holz,KN=C.kno;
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
function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={akazie:[150,250,400,430],baobab:[170,330,430,500],termite:[52,150,200,230],stumpf:[52,190,210,280],tisch:[112,90,280,190],reste:[88,104,220,220],fels:[58,64,190,160],dorn:[50,62,170,160]},TELLER=[1040,800,300,138];
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,hoch=b.wasser===1;      // s: Seite des Affenbrotbaums (1 rechts), Wasserloch gegenüber
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 var pa=r()*6,px=780+r()*520;L.pfad=y=>{return px+(1040-px)*mi(1,ma(0,(y-200)/480))+sin(y/84+pa)*34};L.seite=s;L.blick=px;
 // Wasserloch, seit Wochen trocken
 L.loch=null;for(i=0;i<40&&!L.loch;i++){n=i<20?-s:s;x=1040+n*(430+r()*270);y=i%3?1000+r()*110:490+r()*80;if([-150,0,150].every(d=>{return trocken(x+d,y+60,60)&&trocken(x+d,y-60,60)&&!nah(x+d,y,90)})&&(y>900||abs(x-L.pfad(y))>260))L.loch=[run(x),run(y),142,56]}
 var lo=L.loch;function amLoch(x,y,m){return lo&&hyp((x-lo[0])/(lo[2]+m),(y-lo[1])/(lo[3]+m*.6))<1}
 function platz(art,n,R0,ys,o,xs){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n;i++)for(var t=0;t<70;t++){var x=run(xs?1040+(t<50?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));
   if(x>620&&x<1460&&y>620&&y<975||nah(x,y,R0+16,h)||y-R0<864&&y+R0>738||!trocken(x,y,54)||abs(x-L.pfad(y))<R0+46&&y<700||amLoch(x,y,R0+34)||lo&&h&&y>lo[1]&&y-h<lo[1]+40&&abs(x-lo[0])<130+G[0]||L.some(q=>{return h&&q.ho>140&&abs(q.x-x)<(q.br+G[0])*.78||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>74?140:104)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<G[0]*.6+R0}))continue;
   L.push(ding(art,x,y,R0,flo(r()*1e6),o));break}}
 platz('baobab',1,46,[450,560],{},[330,700]);platz('tisch',1,42,[960,1130]);platz('akazie',1+(w>1)+(w>2),19,[450,650]);platz('stumpf',1,27,[440,690]);platz('termite',1,29,[430,700]);
 platz('reste',1,34,[900,1190]);platz('termite',1+(f>2),29,[900,1190],{b:1});platz('fels',1+(f>1),32,[430,1190]);platz('dorn',1+(w>1),24,[900,1190]);platz('dorn',1,24,[430,690]);
 // Das Schild: hinten am Pfad, wo nichts davor steht, sonst seitlich am Rand
 var sx=0,sy=377;if(!hoch)for(i=0;i<280&&!sx;i++){n=[377,396,430,470][flo(i/70)];q=run(L.pfad(n)+(i%2?1:-1)*(110+i%70*12));if(q>250&&q<1830&&!nah(q,n,60)&&trocken(q-90,n,20)&&trocken(q+90,n,20)&&!amLoch(q,n,70)&&frei(L,q,n,110)&&!L.some(o=>{return abs(o.x-q)<112+o.br*.85&&o.y>n-7&&o.y-o.ho<n-15})){sx=q;sy=n}}
 if(!sx){sy=470;[-s,s].some(q=>{sx=1040+q*(b.wasser===2||b.wasser===4?790:870);return trocken(sx-70,sy,30)&&trocken(sx+70,sy,30)&&!nah(sx,sy,60)})}L.sx=sx;L.sy=sy;
 // Rand: einzelne Schirme, Dornbüsche, kleine Türme. Der Himmel in der Mitte bleibt frei
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 var A=['akazie','dorn','termite','akazie','dorn'];
 if(!hoch)for(x=20+r()*90;x<2080;x+=150-w*14+r()*90){y=run(316+r()*42);q=A[flo(r()*5)];if(abs(x-L.pfad(y))<80||!trocken(x,y,24))continue;if(q==='akazie'&&(abs(x-L.blick)<430||abs(x-sx)<270&&sy<400||L.some(o=>{return o.zier!=null&&o.art===q&&abs(o.x-x)<300})))q='dorn';if(abs(x-sx)<150&&sy<400||nah(x,y,20,q==='dorn'?0:GROSS[q][1]))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=440+r()*60;y<1270;y+=130-w*12+r()*80){q=A[flo(r()*5)];if(sy>400&&(sx-1040)*n>700&&y>sy-20&&y<sy+290)q='dorn';x=q==='akazie'?-10+r()*70:30+r()*120;x=run(n<0?x:2080-x);if(!trocken(x,y,30)||nah(x,y,44,q==='dorn'?0:GROSS[q][1])||amLoch(x,y,60)||L.some(o=>{return hyp(o.x-x,o.y-y)<120}))continue;zier(q,x,run(y))}
 L.nah=nah;L.trocken=trocken;L.amLoch=amLoch;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||abs(o.x-x)<o.br*(y<o.y-150?.85:o.art==='akazie'?.2:o.art==='baobab'?.76:.85)&&y<o.y&&y>o.y-o.ho||o.art==='tisch'&&abs(o.x-x)<140&&y>o.y&&y<o.y+44})}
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
// Schirmakazie: dünner Stamm, gespreizte Äste, darauf ein flacher Teller aus Laub in zwei Lagen
var LAUB;
var DEFS={
 akazie:k=>{var h=172+hs(k,1,1)*44,bi=(hs(k,2,1)-.5)*60,s=bi<0?-1:1,i,q,B=[],F=[],F2=[],rr=abend?C.aka:C.rinde,mx=bi*.4,my=-h*.46;
  for(i=0;i<9;i++)B.push([bi+(i-4)*31,-h+6-abs(i-4)*1.2,27,8]);
  for(i=0;i<13;i++){q=(i/12-.5)*2;F.push([bi+q*136,-h-10-sqrt(1-q*q*.9)*15+hs(k,i,3)*6,30,11])}for(i=0;i<7;i++)F.push([bi+(i-3)*34,-h-14+hs(k,i,4)*8,28,11]);
  for(i=0;i<8;i++){q=(i/7-.5)*2;F2.push([bi+s*34+q*78,-h-42-sqrt(1-q*q*.9)*11+hs(k,i,5)*5,25,10])}
  krone(B,LAUB,k,.2,NADEL,5);wurzelfuss(rr,9,k);brett(0,4,mx,my,22,rr,{rund:1,rinde:1,k:k,w2:14,v:.52});
  [-112,-66,-20,34,80,116].forEach((e,i)=>{var ex=bi+e,m=mx+(ex-mx)*.42,ny=my-(h+my)*(.62+hs(k,i,7)*.14);ast(mx,my+4,m,ny,11-abs(e)*.03,rr,k+i);ast(m,ny+2,ex,-h-6,6,rr,k+i+9);ast(m,ny,ex-e*.3,-h-8,4,rr,k+i+20)});ast(bi*.6,-h*.7,bi+s*36,-h-42,7,rr,k+3);
  F.sort((p,q)=>{return p[1]-q[1]});krone(F2,LAUB,k+3,.62,NADEL,4.4);krone(F,LAUB,k+5,.6,NADEL,4.4)},
 dorn:k=>{var B=[],i,x,y;for(i=0;i<8;i++){var a=i*2.4+k;B.push([cos(a)*28*(.4+hs(k,i,1)*.7),-22+sin(a)*13-hs(k,i,2)*10,17+hs(k,i,3)*7,11+hs(k,i,4)*5])}B.sort((p,q)=>{return p[1]-q[1]});for(i=0;i<7;i++)ast((i-3)*4,3,(i-3)*15,-26-hs(k,i,9)*14,4,C.rinde,k+i);krone(B,abend?C.aka:C.dorn,k,.58,SCHMAL,7);
  for(i=0;i<34;i++){var f=B[i%8];x=f[0]+(hs(k,i,5)-.5)*34;y=f[1]+(hs(k,i,6)-.5)*20;var d=hs(k,i,7)<.5?1:-1;lin(x,y,x+d*4,y-4,C.weiss[3+(i&1)])}},
 termite:k=>{turm(k,k%3)}};
// Termitenturm: mehrere Kegel, Rippen, Löcher
function turm(k,n){var S=[[-20,66+hs(k,1,1)*24,17],[20,54+hs(k,2,1)*30,16],[2,112+hs(k,3,1)*26,21],[-32,28,12],[33,26,12],[8,40,24]],r=abend?C.baoa:C.term;S.forEach((s,i)=>{for(var y=-s[1];y<7;y++){var q=(y+s[1])/s[1],w=s[2]*(.2+.8*pow(q,.62))+(rau(y/7,i,k)-.5)*7,m=s[0]+(rau(y/19,i+4,k)-.5)*12*(1-q);if(q>.93)w+=(q-.93)*50;for(var x=flo(m-w);x<=m+w;x++){var u=(x-m)/w;Q(x,y,r,.56-u*.3+(rau(x/3.6,y/12,k+i)-.5)*.5-(u>.8?.12:0)+(y<-s[1]+5?.12:0)-(q>.95?.1:0))}}});
 for(var i=0;i<13;i++){var s=S[i%6],y=-6-hs(k,i,4)*s[1]*.75,x=s[0]+(hs(k,i,5)-.5)*s[2];klu(x,y,2.6,3.2,C.leder,{v:.08,rau:.1});P(x-1,y+3,r[6]);P(x,y+4,r[6])}}
function vorrat(art,v){var S=vorrat.S,n=art+v,G=GROSS[art];return S[n]||(S[n]=bild(G[2]-6,G[1]+90,(G[2]-6)>>1,G[1]+58,()=>{DEFS[art](v+3)},{um:art==='dorn'?1:2,schnee:6}))}

function dinge(b,H){return lage(b,H)}
function male(g,d){var k=d.v,G=GROSS[d.art],w=G[2]-6;if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);
 function mal(f,o){stelle(g,bild(w,G[1]+90,w>>1,G[1]+58,f,Object.assign({um:2,schnee:6},o)))}
 if(d.art==='akazie'){var erste=!male.o;male.o=1;return mal(()=>{DEFS.akazie(k%60+7);if(erste)gast()})}
 if(d.art==='baobab')return mal(()=>{baobab(k)},{leuchtet:1});if(d.art==='dorn')return mal(()=>{DEFS.dorn(k%60)});
 if(d.art==='termite')return mal(()=>{turm(k%90,1);d.b?legion():(brett(-28,-14,-28,10,4,HO,{k:3}),brett(28,-14,28,10,4,HO,{k:4}),bsch(126,30,[t('turm1'),t('turm2')],-.03,9,HO,0,-34))});
 if(d.art==='stumpf')return mal(stumpf);if(d.art==='tisch')return mal(tisch,{leuchtet:1});if(d.art==='reste')return mal(reste);
 mal(()=>{klu(10,-20,46,32,C.stein,{k:k,unten:10,v:.4,rau:.3,korn:.34});klu(-26,-4,28,20,C.stein,{k:k+1,v:.44,unten:12,rau:.3,korn:.34});klu(12,-46,22,13,C.stein,{k:k+4,v:.5,rau:.34,korn:.34});klu(38,4,13,9,C.stein,{k:k+2,v:.42,rau:.3});for(var i=0,x=2,y=-40;i<34;i++){x+=hs(i,k,3)*2-.8;y+=1.2;P(x,y,C.stein[1]);P(x+1,y,C.stein[7])}for(i=0;i<4;i++)lin(-34+i*5,-12+i,-31+i*5,3+i,C.stein[1]);halme(-44,10,7,k);halme(46,14,8,k+1)})}
// Der Gast oben im Baum: eine Leiter ohne untere Sprossen, eine baumelnde Sandale, viele Tage im Stamm
function gast(){lin(-22,-6,-10,-104,HO[5],3);lin(-6,-6,2,-104,HO[4],3);for(var i=4;i<9;i++)brett(-20+i*1.4,-10-i*11,-3+i*.8,-11-i*11,3,HO,{v:.65,k:i});brett(-19,-19,-13,-22,3,HO,{zack:3});kas(-24,-8,6,2,C.schnitt?C.schnitt[4]:HO[8]);
 brett(-34,-118,34,-121,7,HO,{k:8,v:.6,zack:4});lin(24,-118,25,-92,C.seil[4]);sandale(25,-88,1);for(i=0;i<9;i++)kas(6+(i%5)*3,-62+flo(i/5)*9,1,6,C.weiss[4]);lin(5,-55,20,-61,C.weiss[4])}
function halme(x,y,h,k){for(var i=0;i<9;i++)for(var s=0,l=h*(.7+hs(i,k,1)*.7);s<l;s++)P(x-8+i*2+(i-4)*s*.07,y-s,T(C.hoch,.2+s/l*.7,i,s))}
// Affenbrotbaum: dicke Flasche, Stummeläste, in der Höhle die Küche
function baobab(k){var r=abend?C.baoa:nacht?R('1b2338 28344f 374767 495c7e 5e7394 778cab 94a8c2 b6c6d8'):C.bao,lb=nacht?R('142234 1c2f42 273f50 345162 446675 5a7d8a'):LAUB,h=212,i,x,y,F=[],E=[],AE=[];
 for(i=0;i<9;i++){var q=(i/8-.5)*2,a=-1.57+q*1.25,l=66+hs(k,i,1)*34,bx=q*46,ex=bx+cos(a)*l*1.15,ey=-h+16+sin(a)*l-(1-abs(q))*10;AE.push([bx*.8,-h+36-(1-abs(q))*8,ex,ey,34-abs(q)*8,k+i,abs(q)]);for(var j=0;j<3;j++){var c=a+(j-1)*.75,m=22+hs(k,i*3+j,2)*20,fx=ex+cos(c)*m,fy=ey+sin(c)*m;E.push([ex,ey,fx,fy,k+i*3+j]);F.push([fx,fy,17+hs(k,i,j+3)*8,8+hs(k,i,j+6)*4])}}
 for(y=-h;y<12;y++){var p=-y/h,W=62-10*p+13*sin(p*3.1)+(y>-30?pow((y+30)/30,2)*22:0)-(p>.86?pow((p-.86)/.14,2)*34:0);for(x=flo(-W-6);x<=W+6;x++){var u=x/W;if(abs(u)>1||y>4+hs(x>>2,k,2)*7)continue;var fa=rau(x/10+rau(y/50,1,k)*2,y/64,k+3);Q(x,y,r,.6-u*.3-u*u*.12+(fa-.5)*.6+(rau(x/4,y/4,k)-.5)*.14-(fa<.3?.1:0)-(y>-3?.12:0))}}
 for(i=0;i<9;i++){y=-30-i*20;lin(-60+hs(i,k,4)*20,y,-34+hs(i,k,5)*20,y+3,r[2]);}
 AE.sort((p,q)=>{return p[6]-q[6]}).forEach(e=>{ast(e[0],e[1],e[2],e[3],e[4],r,e[5])});E.forEach(e=>{ast(e[0],e[1],e[2],e[3],9,r,e[4])});
 F.sort((p,q)=>{return p[1]-q[1]});krone(F,lb,k,.6,SCHMAL,6);for(i=0;i<9;i++){var f=F[i*3];lin(f[0],f[1]+4,f[0],f[1]+18,r[2]);klu(f[0],f[1]+22,4,6,C.dorn,{rau:.05,v:nacht?.2:.55,k:i})}
 // Höhle mit Herdfeuer
 for(y=-70;y<3;y++)for(x=-26;x<27;x++){var e=x*x/576+(y<-40?pow((y+40)/28,2):0);if(e<1.24&&e>=1)P(x+4,y,r[y<-40?6:1]);if(e<1){var gl=1-hyp(x/24,(y+10)/46);P(x+4,y,gl>0?T(nacht||abend?C.feuer:C.leder,(nacht||abend?-.1:-.1)+gl*(nacht||abend?.9:.5)+(rau(x/4,y/6,3)-.5)*.2,x,y):hex('150b08'))}}
 klu(5,-8,13,9,C.eisen,{rau:.03,v:.3});kas(-8,-14,27,2,C.eisen[4]);for(i=0;i<5;i++)lin(-2+i*4,3,2+i*2,-3,C.feuer[2+i%3],2);lin(-14,-58,22,-58,C.leder[3],2);[-10,0,9,17].forEach((x,i)=>{lin(x,-58,x,-50,C.seil[3]);i===1?sandale(x+1,-46,1):i===2?klu(x,-45,4,6,C.rot,{v:.5}):knochen(x,-50,x,-40)});
 bsch(130,32,[t('kueche1'),t('kueche2')],-.03,9,HO,2,-112);
 // Kelle, Pfanne, Kreidestriche, Kratzer am Türrahmen
 lin(42,-78,42,-46,C.eisen[5],2);klu(42,-42,5,4,C.eisen,{rau:.03,v:.6});lin(54,-76,54,-58,C.eisen[3],3);klu(54,-50,8,8,C.eisen,{rau:.03,v:.35});for(i=0;i<4;i++){lin(-52+i*5,-62+i*2,-47+i*5,-34+i*2,r[0],2);lin(-50+i*5,-62+i*2,-45+i*5,-34+i*2,r[7])}
 schaedel(-44,-4,2);klu(56,2,12,9,C.ton,{rau:.03,v:.55});klu(56,-6,9,3,C.leder,{v:.1,rau:0});halme(-72,9,13,k);halme(76,9,12,k+3)}
// Die Meßlatte: Kratzspuren wie Kinder am Türrahmen, die letzte weit über Kopfhöhe
function stumpf(){var r=abend?C.aka:C.rinde,i,x,y,k=5;wurzelfuss(r,30,k);for(x=-31;x<32;x++){var u=x/31,o=-176+rau(x/6,1,k)*46+(x>8?18:0);for(y=flo(o);y<9-abs(u)*4;y++){var W=26+(y>-26?(y+26)*.25:0)+3*sin(y/30);if(abs(x)>W)continue;Q(x,y,y<o+7?HO:r,(y<o+7?.75:.56)-u*.28+(rau(x/4,y/22,k)-.5)*.55)}}ast(-20,-120,-52,-150,12,r,3);
 [[-26,t('alter1')],[-58,t('alter2')],[-94,t('alter3')],[-140,t('alter4')]].forEach((p,n)=>{for(i=0;i<4;i++){var a=-20+i*(4+n),l=9+n*5;lin(a,p[0],a+3+n,p[0]+l,r[0],n>1?3:2);lin(a+(n>1?3:2),p[0],a+5+n+(n>1),p[0]+l,HO[8])}brett(6,p[0]+8,48,p[0]+6,13,HO,{v:.68,k:n,zack:3});text(p[1],27,p[0]+3,1,n===3?FARBE:TINTE,-.04)})}
// Eine Schildwache, die zu lange stillstand: Die Termiten haben um sie herumgebaut
function legion(){var r=C.term;brett(27,-4,38,-118,3,HO,{v:.6});for(var y=0;y<17;y++)kas(38-(y>>2)-1+y*-.1,-134+y,ma(1,(y>>2)*2+1),1,C.eisen[6-(y>>3)]);klu(0,-82,12,11,C.bronze,{rau:.03,v:.62,unten:-75});kas(-11,-76,23,2,C.bronze[6]);kas(-7,-74,15,10,UM);[-3,4].forEach(x=>{kas(x-1,-71,2,2,C.weiss[5])});kas(-1,-98,4,7,C.rot[3]);klu(0,-97,10,3,C.rot,{v:.6});
 for(y=-20;y<21;y++)for(var x=-13;x<14;x++)if(x*x/169+y*y/400<1&&x<9+hs(y,1,1)*5)Q(x-22,y-36,x*x/169+y*y/400>.8?C.bronze:C.rot,.6-x*.012+(abs(x)<3||abs(y)<3?.25:0));sandale(-12,8,1);sandale(16,9,2)}
// Steintisch: rotes Tuch, vier Teller, einer noch belegt, Leuchter aus Geweih
function tisch(){var i,x,y;klu(-58,-6,24,20,C.stein,{k:3,unten:12,v:.42});klu(56,-6,26,20,C.stein,{k:4,unten:12,v:.42});
 for(y=-66;y<-10;y++)for(x=-110;x<111;x++){var o=-44-sqrt(ma(0,1-x*x/12100))*20+(rau(x/20,1,3)-.5)*5,v=-44+sqrt(ma(0,1-x*x/12100))*18+(rau(x/16,2,3)-.5)*4;if(y<o||y>v+13)continue;y>v?Q(x,y,C.stein,.4-x*.0012+(rau(x/9,y/6,5)-.5)*.4):Q(x,y,C.stein,.76+(rau(x/14,y/5,4)-.5)*.3-(y>v-2?-.12:0))}
 for(y=-58;y<-4;y++)for(x=-66;x<67;x++){var r=abs(x)<62?0:hs(y>>1,3,2)*5,u=-9-abs(sin(x*.19))*7+(x>30?-5:0);if(abs(x)>66-r||y>u)continue;var ka=((x+99)/8&1)^((y+(y>-27?1:0)+99)/(y>-27?8:6)&1);Q(x,y,ka?C.rot:C.weiss,(y>-27?.5+sin(x*.19)*.16:.72)-x*.0016)}
 [[-78,-46],[-34,-34],[30,-34],[80,-45]].forEach((p,n)=>{klu(p[0],p[1],17,7,C.weiss,{rau:.02,v:.72,korn:.05});ring(p[0],p[1],12,4.4,C.weiss[1]);if(n<3){lin(p[0]-21,p[1]-3,p[0]-23,p[1]+5,KN[5],2);lin(p[0]+21,p[1]-3,p[0]+23,p[1]+5,KN[5],2)}});
 schaedel(80,-44,3);klu(-34,-35,7,2.6,C.rot,{v:.15,rau:.3});knochen(24,-36,36,-33);klu(-78,-48,4,2,C.bronze,{v:.8,rau:0});
 // Becher, Salz, Leuchter
 klu(-54,-52,5,6,C.bronze,{rau:0,v:.6});kas(-55,-47,3,5,C.bronze[3]);klu(-54,-42,5,2,C.bronze,{v:.5});klu(54,-53,5,5,C.bronze,{rau:0,v:.6});
 brett(0,-44,0,-72,4,KN,{rund:1});[-1,1].forEach(s=>{lin(0,-62,s*12,-64,KN[4],3);lin(s*12,-64,s*17,-78,KN[5],3);lin(s*9,-64,s*8,-72,KN[4],2)});lin(0,-70,0,-82,KN[5],3);[[-17,-80],[0,-84],[17,-80]].forEach((p,i)=>{kas(p[0]-2,p[1]-8+(i===1?3:0),5,10-(i===1?3:0),C.weiss[5]);P(p[0]+2,p[1]-3,C.weiss[2]);kas(p[0],p[1]-10+(i===1?3:0),1,2,UM);if(nacht||abend){klu(p[0],p[1]-13+(i===1?3:0),2.4,5,C.feuer,{rau:.05,v:.85,korn:0})}});
 bsch(104,16,[t('kopf')],.02,5,HO,44,-6);brett(6,8,6,14,4,HO,{});brett(82,9,82,16,4,HO,{})}
// Elefantenschädel, blank geputzt, eine Gabel steckt noch
function sandale(x,y,k){for(var j=-3;j<4;j++)for(var i=-10;i<11;i++)if(i*i/100+j*j/(i>0?12:8)<1)P(x+i,y+j,C.leder[j>1?2:5]);lin(x-3,y-3,x+4,y+3,C.leder[1],2);lin(x+4,y-3,x+4,y+2,C.leder[1],2);P(x+4,y-1,C.bronze[6])}
function reste(){var i,x,y,q;[-1,1].forEach(s=>{klu(s*17,-60,24,19,KN,{k:3+s,v:.54,rau:.05})});klu(0,-44,38,24,KN,{k:5,v:.5,rau:.05});klu(0,-22,26,20,KN,{k:6,v:.44,rau:.05});klu(0,-52,15,9,C.leder,{v:.06,rau:.1});kas(-1,-60,3,17,KN[4]);
 [-1,1].forEach(s=>{klu(s*29,-34,6,7,C.leder,{v:.06,rau:.1});klu(s*15,-9,12,13,KN,{v:.5,rau:.04});x=s*17;y=-6;for(i=0;i<74;i++){var a=.95-i*.03;x+=s*cos(a)*1.1;y+=sin(a)*.95;var w=ma(2,13-i*.15);for(q=-w/2;q<w/2;q++)for(var e=0;e<2;e++)P(x+(i>34?q*.6:0)+e,y+q*(i>34?.8:1),T(KN,.86-(q/w)*.6-(i<9?.2:0),x,y))}});
 for(i=0,x=-20,y=-74;i<22;i++){x+=hs(i,2,3)*2.6-1;y+=1.1;P(x,y,KN[1]);P(x+1,y,KN[6])}lin(16,-72,30,-104,C.eisen[6],3);[-5,0,5].forEach(q=>{lin(30+q*.9,-104+q*.4,34+q*.9,-115+q*.4,C.eisen[7],2)});lin(25,-106,35,-102,C.eisen[6],2);
 brett(-30,20,-30,38,4,HO,{});brett(30,20,30,38,4,HO,{});bsch(82,16,[t('reste')],.03,9,HO,0,17)}

// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(C.see,.36+w*.3+(g>.72?.2:0)-mi(.26,n/420)+(n<16?.22:0)+(nacht&&w>.7?.2:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 kurzes Gras, 2 rote Erde, 3 Sand, 4 hohes Gras, 5 Pfad und Weg, 6 Schlamm, 7 Pflaster, 8 Schollen, 9 Wasser, 10 Brandfleck, 11 Teller
var PR;
function pranke(x,y,w,k){druck(x,y,13,10,w,2.2*k,.5);PR.push([x,y,w,k])}
// Tatze im feinsten Punkt: Ballen und vier Zehen
function tatze(p){var c=cos(p[2]),s=sin(p[2]),k=.82+p[3]*.18;function oval(u,v,r,q){var X=p[0]+u*c*k-v*s*k,Y=p[1]+(u*s+v*c)*.78*k;for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++){var d=x*x+y*y*1.6;if(d<r*r*k){ton(X+x,Y+y,q);if(y>r*.45)ton(X+x,Y+y+2,1.1)}}}var f=p[3]>1?.55:.68;oval(-2,0,8,f);[-1.5,-.5,.5,1.5].forEach(i=>{oval(12-abs(i)*2.4,i*6.4,4,f)})}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,TE=TELLER,lo=L.loch||[-9e3,0,1,1];PR=[];hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(350,150,4),n5=R2(190,84,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(260,150,8),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),pf=netz((x,y)=>{return H.lauf?999:y<670?abs(x-L.pfad(y)):999}),
  te=netz((x,y)=>{return hyp((x-TE[0])/TE[2],(y-TE[1])/TE[3])}),lh=netz((x,y)=>{return hyp((x-lo[0])/lo[2],(y-lo[1])/lo[3])}),
  ad=netz((x,y)=>{return mi(abs(y-(1000+150*sin(x/430+b.seed%6)+60*sin(x/170))),abs(y-(540+90*sin(x/350+b.seed%5)+30*sin(x/120))))}),nass=b.wasser||H.lauf&&H.lauf.fluss;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*10+n3(i,j)*6+n7(i,j)*2.4+hs(i,j,4)*.9;
 for(n=0;n<1100;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,6+z()*14,4+z()*7,z()*.8-.4,(z()<.45?1:-1.1)*(1+z()*1.6),.2)}
 // Spuren. Hufe zum Wasserloch, ein Kreis um die Akazie mit dem Gast, und eine kurze Geschichte in drei Teilen: Sandalen, Tatzen dahinter, danach nur noch Tatzen, tiefer
 var HU=[],SL=[],AK=finde(L,'akazie'),TI=finde(L,'tisch');
 if(L.loch)for(i=0;i<70;i++){a=z()*6.283;q=1.08+z()*.34;HU.push([lo[0]+cos(a)*lo[2]*q,lo[1]+sin(a)*lo[3]*q])}
 if(AK)for(i=0;i<16;i++){a=i/16*6.283;pranke(AK.x+cos(a)*(96+i%2*14),AK.y+6+sin(a)*(36+i%2*9),a+1.57,.8)}
 var sp=null;if(!H.lauf)for(i=0;i<40&&!sp;i++){x=420+z()*300;y=985+z()*200;q=i&1?-1:1;if(q<0)x=2080-x;var ok=1;for(j=0;j<9;j++)if(L.amLoch(x+q*j*80,y,60)||!L.trocken(x+q*j*80,y,30)||L.nah(x+q*j*80,y,20)||L.some(o=>{return hyp(o.x-x-q*j*80,o.y-y)<74}))ok=0;if(ok)sp=[x,y,q]}
 L.spur=sp;if(sp){x=sp[0];for(i=0;i<13;i++){a=i%2?1:-1;druck(x,sp[1]+a*6,8.5,4.4,0,4.6,1);druck(x-sp[2]*11,sp[1]+a*6,4.4,4,0,4.6,.7);x+=sp[2]*(17+i*2.4)}q=x;for(i=0;i<8;i++)pranke(sp[0]+sp[2]*(-20+i*52),sp[1]-15+(i%2?9:-9),sp[2]>0?0:3.14,.8);for(i=0;i<26;i++)SL.push([q+(z()-.5)*78,sp[1]+(z()-.5)*34]);SL.forEach(p=>{druck(p[0],p[1],9+z()*8,3+z()*3,z()*3,4.5,1)});for(i=1;i<8;i++)pranke(q+sp[2]*(26+i*36),sp[1]+(i%2?10:-10)-i*3,sp[2]>0?-.1:3.24,1.5);L.ende=[q,sp[1]]}
 var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:6+rau(i/38,1,b.seed%83)*26+rau(i/7,2,3)*7;
 var schnee=b.schnee,br=b.strasse===2?37:24;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   v=.5+d*.05+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.12-ma(0,mi(.12,(k-.8)*.2));
  if(j<24&&y<OY+KA[i]){ART[o]=9;continue}
  if(nn>fr*18){art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.schlamm[5]}
  else{var p=(y<680?pf(i,j):999)+fr*30,w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),tt=(abs(x-TE[0])<350?te(i,j):9)+fr*.13,ll=(abs(x-lo[0])<260?lh(i,j):9)+fr*.3,hg=n4(i,j)*.62+n2(i,j)*.24+fr*.34-(k<.75?(.75-k)*.16:0),ro=n5(i,j)*.66+n2(i,j)*.2+fr*.4-(k<.8?.03:0),bf=n8(i,j)+fr*.3,sa=ad(i,j)+fr*40;
   if(nn>-34+fr*40){art=6;c=T(C.schlamm,v+(nn+30)*-.004,x,y)}
   else if(w<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.07?T(C.erde,v-.1,x,y):fx<2||fy<2?C.pfad[1+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(C.pfad,v+.06-(sr<4?.13:0)+(sr>4&&sr<7?.06:0),x,y)}}
   else if(ll<1){art=8;
     // Schollen: Vieleck je Zelle, helle Oberkante, dunkler Spalt, Ränder hochgebogen
     var gx=flo(x/19),gy=flo(y/12),b1=1e9,b2=1e9,bi=0,lx=0;for(a=-1;a<2;a++)for(var e=-1;e<2;e++){var hx=(gx+a+.12+hs(gx+a,gy+e,61)*.76)*19-x,hy=((gy+e+.12+hs(gx+a,gy+e,62)*.76)*12-y)*1.5,dd=hx*hx+hy*hy;if(dd<b1){b2=b1;b1=dd;bi=hs(gx+a,gy+e,63);lx=hx+hy}else if(dd<b2)b2=dd}
     var sp1=sqrt(b2)-sqrt(b1),tief=ll<.42+fr*.4;c=sp1<1.9?C.schlamm[0]:T(tief?C.schlamm:C.tonerde,(tief?.5:.44)+(bi-.5)*.3+lx*.022+(sp1<4.4?(lx>0?.24:-.12):0)+(h-.5)*.08,x,y)}
   else if(ll<1.42){art=6;c=T(C.tonerde,v-.12+(ll-1)*.2,x,y)}
   else if(tt<1){art=11;c=T(tt>.8&&tt<.86?C.erde:C.pfad,v+.1+(tt<.8?.02:tt<.86?-.12:tt>.95?.12:.03)+(dr(x,y,40,9,41)-.5)*.14,x,y)}
   else if(tt<1.07){art=2;c=T(C.erde,v-.16,x,y)}
   else if(p<17){art=5;c=T(C.pfad,v+.06,x,y)}
   else if(sa<13){art=3;c=T(C.sand,v+.04+sin((x*.5+y*1.6+n3(i,j)*40)*.35)*.09,x,y)}
   else if(bf>.8&&k>.5){art=10;c=T(C.asche,v-.02+(dr(x,y,5,4,38)-.5)*.3+(bf<.815?.24:0),x,y)}
   else if(hg>.485){art=4;c=T(C.hoch,v-.1+(dr(x,y,3.2,9,37)-.5)*.4,x,y)}
   else if(ro<.42){art=2;c=T(C.erde,v+.06+(dr(x,y,7,4,38)-.5)*.24,x,y)}
   else{art=1;c=T(ro<.45&&h>.45?C.erde:C.gold,v-.04+(dr(x,y,4,7,39)-.5)*.34,x,y)}
   if(schnee&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(p<17||w<br||tt<1?.5:.27)){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(p<17||w<br||tt<1?.5:.27);c=T(C.schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1?.12:0)-(q<.035?.2:0),x,y);art=0}}
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<18000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.87:1.11);
 if(!schnee)PR.forEach(p=>{if(!H.lauf||H.lauf.rand(p[0],p[1])>16)tatze(p)});HU.forEach(p=>{for(j=-3;j<4;j++)for(i=-5;i<6;i++)if(i&&i*i/26+j*j/12<1)ton(p[0]+i,p[1]+j,j<2?.7:1.1)});
 SL.forEach(p=>{for(i=0;i<10;i++){x=p[0]+(z()-.5)*26;y=p[1]+(z()-.5)*10;kas(x,y,2,1+(i&1),C.rot[i%3])}});
 // Messerschnitte auf dem Teller
 for(n=0;n<9;n++){x=1040+(z()-.5)*400;y=800+(z()-.5)*150;q=30+z()*60;a=-.5+z()*.3;for(i=0;i<q;i++){var ux=x+cos(a)*i,uy=y+sin(a)*i*.7;if(artBei(ux,uy)===11){ton(ux,uy,.8);ton(ux,uy+1,.86);ton(ux,uy+2,1.09)}}}
 gedeck(L,artBei);
 // Schatten der Schirme: breit und flach, mit Lichtlöchern
 L.forEach(o=>{if(o.art!=='akazie'||nacht)return;for(j=-46;j<=46;j++)for(i=-170;i<=170;i++){x=o.x+i+(abend?70:34);y=o.y+j+10;q=i*i/21000+j*j/1300;if(q<1+(rau(x/13,y/7,61)-.5)*.9&&rau(x/6,y/3.4,62)<.74)ton(x,y,abend?.86:.77)}});
 for(n=0;n<1700;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q===9||q===7||q===8||q===0||(q===5||q===11||q===4)&&z()<.8)continue;i=1.2+z()*z()*(li(x>>1,(y-OY)>>1)<.55?2.4:4.6);for(j=0;j<i;j++)ton(x+i*.4+j,y+i*.6+1,.7);klu(x,y,i,i*.7,z()<.5?C.erde:C.stein,{rau:.18,v:.62,korn:.1,k:n})}
 // Gras, von hinten nach vorn: hohes in dichten Büscheln, alles vom Wind in eine Richtung gekämmt; im Brandfleck frisches Grün
 var GR=[];for(n=0;n<14000;n++){x=z()*2080;y=OY+z()*1248;q=artBei(x,y);if(y<214||!(q===4||q===1&&z()<.62||q===2&&z()<.05||q===10&&z()<.62||q===3&&z()<.03||q===6&&!b.wasser&&z()<.05))continue;GR.push([x,y,q,z()])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{x=p[0];y=p[1];var mitte=ma(0,1-li(x>>1,(y-OY)>>1)),fe=mi(1,.55+(y-200)/700),hb=(p[2]===4?13+p[3]*13:p[2]===10?4+p[3]*4:5+p[3]*6)*(1-mitte*.5)*fe,gz=p[2]===10?C.jung:schnee&&p[3]<.4?C.schnee:p[2]===4?C.hoch:C.gold,wi=.16+(rau(x/150,y/60,81)-.4)*.7,m=p[2]===4?6:5,hu=(rau(x/60,y/30,82)-.5)*2.4;
  for(i=0;i<m;i++){var ne=(i-m/2)*.13+wi,l=hb*(.65+hs(i,x|0,83)*.5);for(var s=0;s<l;s++){q=s/l;P(x+i*1.7+ne*s*(.4+q),y-s,gz[ma(0,mi(gz.length-1,run(.6+q*4.2+hu*q+(i&1)*.5)))])}if(p[2]===4&&l>15)kas(x+i*1.7+ne*l*1.4-1,y-l-1,2,3,gz[5])}ton(x+4,y+1,.7);ton(x+6,y+1,.72);ton(x+8,y+1,.8)});
 // Verkohlte Halme, dürres Holz, Akazienlaub, gelbe Blüten
 for(n=0;n<620;n++){x=z()*2080;y=220+z()*1216;q=artBei(x,y);if(q===9||q===0||q===7||q===8||q===11)continue;if(q===10){i=3+z()*8;lin(x,y,x+2,y-i,C.asche[0],1+(i>8))}else if(n%5===1){var a1=z()*3.14,l1=8+z()*15;for(i=0;i<l1;i++){ton(x+cos(a1)*i+1,y+sin(a1)*i*.6+2,.7);P(x+cos(a1)*i,y+sin(a1)*i*.6,C.rinde[i%5?6:4])}}else if(n%7===0&&!schnee&&li(x>>1,(y-OY)>>1)>.5)for(i=0;i<5;i++){x+=z()*14-5;y+=z()*8-3;kas(x,y,1,4,C.jung[1]);kas(x-1,y-2,3,2,n%2?C.feuer[4]:C.weiss[5])}}
 // Kante zum Horizont: hohes Gras und Brocken
 if(KA[GB>>1])for(x=0;x<2080;x+=4+z()*9){y=OY+KA[x>>1]+4;n=z();if(n<.05)klu(x,y,5+z()*8,4+z()*4,C.stein,{k:x|0,v:.56});else for(i=0;i<6;i++)for(j=0;j<5+n*9;j++)P(x+i*2+(i-2)*j*.12+j*.2,y+2-j,C.hoch[mi(6,1+(j>>1))])}
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}
// Gabel links, Messer rechts vom Teller, aus hellen Steinen gelegt. Auf dem Weg liegt nichts
function gedeck(L,artBei){var S=[],i,x,n=0;function zug(pts){for(var i=1;i<pts.length;i++){var a=pts[i-1],e=pts[i],l=hyp(e[0]-a[0],e[1]-a[1]),m=ma(1,run(l/11));for(var j=0;j<m;j++)S.push([a[0]+(e[0]-a[0])*j/m,a[1]+(e[1]-a[1])*j/m])}}
 x=TELLER[0]-378;zug([[x-4,925],[x-6,800],[x-26,778],[x-28,690]]);zug([[x+4,925],[x+6,800],[x+26,778],[x+28,690]]);zug([[x-10,768],[x-10,690]]);zug([[x+10,768],[x+10,690]]);zug([[x-4,928],[x+6,928]]);zug([[x-28,690],[x-8,690]]);zug([[x+10,690],[x+30,690]]);
 x=TELLER[0]+378;zug([[x-6,925],[x-6,815],[x-24,798],[x-27,730],[x-14,692],[x+8,674],[x+8,925],[x-6,925]]);
 S.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{n++;var X=p[0]+(hs(n,b.seed%97,1)-.5)*4,Y=p[1]+(hs(n,b.seed%97,2)-.5)*3,q=artBei(X,Y);if(hs(n,b.seed%97,3)<.05||q===9||q===5||q===7||q===8||H.lauf&&H.lauf.rand(X,Y)<6)return;for(i=0;i<8;i++)ton(X-3+i,Y+4,.66);klu(X,Y,5+hs(n,1,4)*2,3.8+hs(n,2,4)*1.4,C.weiss,{k:n,v:.58,rau:.2,korn:.16})})}

// Ferne: flirrende Ebene, Tafelberg mit Tischtuch, Schirme wie Scherenschnitte, Rauch und nachts Buschfeuer
function mini(x,y,h,r,k){var s=h*.72,i;for(i=0;i<h;i++)kas(x+sin(i/h*2+k)*h*.05,y-i,h>26?2+(i<h*.2):1,1,r[1]);if(h>14)[-.5,.5].forEach(q=>{lin(x+h*.04,y-h*.55,x+q*s,y-h*.95,r[1])});for(var v=0;v<h*.24;v++){var w=s*sqrt(1-pow(v/(h*.24)*1.5-.9,2)||0);for(i=-w;i<=w;i++)if(abs(i)<w-2||hs(x+i,v,k)<.6)P(x+i,y-h*1.08+v,T(r,.7-v/(h*.24)*.5-(i/s)*.1+(hs((x+i)>>1,v,k)-.5)*.3,i|0,v))}}
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,q,m=LA.blick,HZ=126,sm=m<1040?1:-1,see=b.wasser===1;Z=puffer(0,0,2080,N);
 var HI=abend?R('5b2f4e 8a3d4c b85240 df7034 f3983c fcc258 ffe08a'):nacht?R('0f1730 17223f 213052 304266 45597c'):R('5fa3bd 86b9bd b2cbb0 d8d79c f0dd8a fbe9a6'),EB=abend?R('3a1a1c 5a2920 7e3d24 a3552b c57636 e29c4a'):R('7c5a1e 99742a b48f3c cda951 e0c06c efd58d'),BE=abend?R('4a2438 5f2f3e 773c40 8f4b42'):R('8a7a70 9d8b7c b09d8a c4b299'),MI=abend?R('120a0c 1b0f10 27150f'):R('3d4a24 526030 6d7a3e 8a9450');
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){var c,st=0;if(y<HZ){c=T(HI,.02+y/HZ*.94+(rau(x/210,y/9,s)-.5)*.12,x,y);if(nacht&&hs(x,y,s)>.9935)st=c,c=hex(hs(x,y,3)<.3?'ffe9c0':'eaf0f6');else{var w=rau(x/190,y/7,s+3);if(w>.74&&y>20&&y<92)c=T(HI,.2+y/HZ*.94+(w-.74),x,y)}}
   else{q=(y-HZ)/(N-HZ);var f=rau(x/(60+q*60),y/(1.6+q*5),71)+(rau(x/9,y/(1+q*2),72)-.5)*.5;c=T(EB,.3+f*.5-(1-q)*.06+(y<HZ+4?.2:0),x,y)}Z.d[y*2080+x]=c;Z.d[y*2080+x+1]=st||c}
 // Sonne oder Mond
 var sx=m-sm*170;if(!nacht){var R0=abend?52:30,sy=abend?HZ-22:44;for(y=-90;y<91;y++)for(x=-90;x<91;x++){var r2=hyp(x,y);if(sy+y>=HZ||sy+y<0)continue;if(r2<R0)P(sx+x,sy+y,abend?hex(y>18&&(y%7)<2?'f9a43c':y<0?'fff0b0':'ffd268'):hex('fffbe4'));else if(r2<R0+34&&(hs(x>>1,y>>1,4)-.5)*.5+(r2-R0)/34<.4)P(sx+x,sy+y,abend?hex('fbb84c'):hex('fff2bc'))}}
 else for(y=-24;y<25;y++)for(x=-24;x<25;x++)if(x*x+y*y<560)P(sx+x,42+y,rau(x/7+9,y/7,3)>.62?hex('d9d2b8'):hex('fbf3d2'));
 // Tafelberg, darauf eine Wolke als Tischtuch mit Spitzenrand
 var tx=m+sm*330;for(x=-235;x<236;x++){var a=abs(x),o=a<150?66:66-(a-150)*.72-rau(x/9,1,s)*9;o-=rau(x/40,2,s)*3;for(y=0;y<o;y++)P(tx+x,HZ-y,T(BE,.66-x/800+(rau(x/8,y/22,s)-.5)*.55-(y%19<2?.1:0),x,y));
  if(a<172){var u=a<150?14+abs(sin(x*.13))*9+(rau(x/30,5,s)-.5)*14:12-(a-150)*.3,ob=a<150?5+rau(x/24,6,s)*9:3;for(y=-u;y<ob;y++)if(!(y<-u+4&&(x+400)%9<2))P(tx+x,HZ-66-y+(a>150?(a-150)*.72:0),T(nacht?R('4a5a78 647594 8293ae'):C.weiss,nacht?.5+y*.02:.66+y*.02+sin(x*.13)*.1,x,y))}}
 // Rauch, nachts darunter eine Feuerlinie
 [m-sm*430,m+sm*760].forEach((px,n)=>{for(i=0;i<104;i++)for(x=0;x<44;x++){q=(hs(i,x,4)-.5)*(7+i*.5);if(hs(i>>1,x>>1,6)>i/150)P(px+q+i*i*.012*sm+sin(i/11+n)*5,HZ-i,T(nacht?R('1c2438 2a3048 5a3a34'):abend?R('4a2030 6a3034 8f4a38'):R('9a8f7a b3a88c cabf9e'),.5+q*-.02-i*.003,x,i))}if(!see)for(x=-90;x<91;x++){var hf=(nacht||abend?3+rau(x/4,n,s)*9:2)*(1-abs(x)/95);for(y=0;y<hf;y++)P(px+x,HZ+2-y,nacht||abend?C.feuer[mi(5,ma(0,5-(y*.8|0)))]:C.asche[2])}});
 // Schirme und Türme, nach vorn größer
 var ME=[];for(i=0;i<58;i++){q=hs(i,s,3);x=hs(i,s,4)*2080;q=q*q;if(abs(x-m)<60+q*120)continue;ME.push([x,HZ+3+q*84,9+q*50,i])}ME.push([sx-24,HZ+4,34,99],[sx+40,HZ+3,20,98]);ME.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{if(p[3]%9===4)for(y=0;y<p[2]*.6;y++)kas(p[0]-(y*.12+1),p[1]-p[2]*.6+y,y*.24+2,1,T(abend?MI:C.term,.7,p[0],y));else mini(p[0],p[1],p[2],MI,p[3])});
 for(i=0;i<700;i++){q=hs(i,s,7);x=hs(i,s,8)*2080;y=HZ+12+q*96;for(var e=0;e<2+q*6;e++)P(x+e*.3,y-e,EB[4+(e>2)])}
 if(see)for(y=176;y<N;y++)for(x=0;x<2080;x++)P(x,y,wasserfarbe(x,y,(y-170)*2));
 if(nacht){var alt=Z.d.slice();mond(Z.d,.5);for(i=0;i<alt.length;i++){c=alt[i];if(i<2080*(HZ+3)&&(c&255)>170&&(c>>16&255)<140)Z.d[i]=c}}
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function schaedel(x,y,k,r){r=r||KN;klu(x,y-8,8,8,r,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,r[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function feder(x,y,l,n){for(var i=0;i<l;i++){var q=i/l,w=q<.25?0:4*sin((q-.25)/.75*2.8);for(var u=-w;u<=w;u++)P(x+n*i+u,y-i,u===0?KN[4]:C.glut[ma(1,3-(abs(u)>w-1?0:1)+(q>.85?2:0))]);if(!w)P(x+n*i,y-i,KN[4])}}
function fackel(x,y,h,k){for(var i=0;i<11;i++){var a=-2.9+i*.26;strecke(x,y,x+cos(a)*h*.5,y+sin(a)*h*.34-2,7,(X,Y,s,t,L)=>{var w=3.4*pow(1-s/L,.7);if(abs(t)<w)P(X,Y,T(C.aloe,.5-t*.08+(i%2?.1:0),X,Y))})}for(i=0;i<3;i++){var X=x+(i-1)*h*.16,l=h*(.75+hs(i,k,1)*.3);lin(x+(i-1)*2,y-4,X,y-l,C.aloe[2],2);for(var j=0;j<h*.34;j++){var w=1+j*.16;kas(X-w,y-l-h*.1+j,w*2+1,1,C.rot[mi(5,3+(hs(j,i,k)*3|0))])}}}
var K={
 // immer da
 schild:[190,170,()=>{brett(0,-60,2,10,10,C.rinde,{rund:1,k:3,rinde:1});for(var y=-62;y<63;y++)for(var x=-62;x<63;x++){var q=hyp(x,y)/62;if(q>1)continue;Q(x,y-88,HO,.76-(x+y)*.0012+(q>.84?(x+y<0?.14:-.14):q>.79?-.3:0)+(rau(x/26,y/3,4)-.5)*.34+(rau(x/3,y/3,5)-.5)*.08)}text(t('schild'),0,-104,2,TINTE);text(t('gruppe'),0,-80,1,TINTE);[6,5,4,3].forEach((n,i)=>{x=-33+i*22;text(String(n),x,-64,2,i===3?FARBE:TINTE);if(i<3)lin(x-9,-49,x+9,-65,C.rot[2],3)});
   // echte Gabel und Messer daneben
   lin(-80,-118,-80,-46,C.eisen[5],3);kas(-86,-120,13,4,C.eisen[6]);[-86,-81,-76].forEach(x=>{kas(x,-138,2,19,C.eisen[6])});lin(80,-84,80,-46,HO[5],5);for(y=0;y<52;y++)kas(77,-136+y,y<12?2+y*.4:7,1,C.eisen[y%9<1?6:7]);lin(-80,-60,-56,-66,C.seil[4]);lin(80,-60,56,-66,C.seil[4]);halme(-14,8,14,2);halme(12,9,12,3)},[40,7]],
 rechnung:[90,66,()=>{klu(0,0,30,9,C.stein,{k:3,v:.6});for(var y=-46;y<0;y++)for(var x=-27;x<28;x++)if(y<-4||hs(x>>2,1,2)*4>y+4)Q(x+(y*.06|0),y,KN,.8-x*.003+(y<-44?.1:0)+(rau(x/9,y/5,3)-.5)*.14);text(t('bill1'),0,-42,1,UM);kas(-20,-31,40,1,KN[1]);text(t('bill2'),0,-28,1,UM);text(t('bill3'),0,-16,1,FARBE);klu(-20,-1,6,4,C.stein,{k:5,v:.7})},[32,6]],
 tips:[90,44,()=>{klu(-14,-4,18,9,C.ton,{rau:.03,v:.55,oben:-9});klu(-14,-8,14,4,C.leder,{v:.12,rau:0});for(var i=0;i<8;i++)klu(-23+i*2.6,-9-(i%3)*2,2.4,2,i%4===1?C.bronze:KN,{rau:.1,v:.75,k:i});ring(-6,-12,3,2.4,C.bronze[6],2);bsch(36,15,[t('tips')],.05,3,HO,24,-15);brett(24,-2,24,6,3,HO,{})},[30,6]],
 sattel:[110,60,()=>{klu(-10,-14,26,11,C.leder,{rau:.08,v:.5,korn:.2});klu(-32,-22,7,10,C.leder,{rau:.05,v:.6});klu(14,-22,8,9,C.leder,{rau:.05,v:.6});klu(-8,-22,11,6,C.leder,{v:.1,rau:.3});for(var i=0;i<4;i++)lin(-22+i*4,-10,-19+i*4,2,C.leder[0],2);lin(6,-6,9,6,C.leder[2],3);ring(10,8,5,4,C.eisen[5],2);bsch(66,15,[t('sattel')],-.04,6,HO,16,-2);klu(-34,2,5,3,KN,{v:.7})},[36,7]],
 rippen:[130,66,()=>{lin(-46,0,44,-2,KN[2],4);for(var i=0;i<8;i++)for(var s=0;s<2;s++){var x=-38+i*11,h=(s?40:33)*(.6+.4*sin((i+1)/9*3.14));for(var j=0;j<h;j++){var q=j/h;kas(x+(s?6:0)+sin(q*2.6)*(s?9:-6),-j*(q>.8?.96:1),3-(q*2|0),1,T(KN,(s?.8:.45)-q*.1,i,j))}}bsch(74,15,[t('rippen')],.03,2,HO,2,-4);halme(-52,5,17,4);halme(48,5,16,5)},[54,7]],
 zahn:[100,72,()=>{for(var i=0;i<7;i++){var x=-20+i*4,a=(i-3)*3;lin(x*.6-14,-4,x-14+a,-54+abs(i-3)*3,HO[4+i%3],2);klu(x-14+a,-55+abs(i-3)*3,2.4,3,C.schnitt||HO,{v:.85,k:i})}klu(-14,-6,15,13,C.ton,{rau:.03,v:.55,oben:-12});kas(-27,-12,27,2,C.ton[6]);bsch(74,15,[t('zahn')],.03,4,HO,12,-6)},[36,7]],
 finger:[70,40,()=>{klu(0,-5,16,10,C.bronze,{rau:.03,v:.52,oben:-9});klu(0,-9,14,4,C.see,{rau:0,v:.7,korn:.1});klu(4,-9,5,3,C.feuer,{rau:0,v:.8});klu(4,-9,3,1.6,C.weiss,{rau:0,v:.9});kas(-15,-2,3,7,C.bronze[3]);brett(-30,3,-16,1,9,C.weiss,{v:.7});kas(-28,1,10,1,C.rot[3])},[20,5]],
 fuenf:[140,62,()=>{for(var s=-1;s<2;s+=2)for(var y=-30;y<9;y++)for(var x=1;x<44;x++)if(s<0||x<43-hs(y>>1,4,2)*(y>-6?14:2))P(s*x,y+run(sin(x/44*3)*-3),T(KN,.8-(x<4?.3:0)-(s>0?.06:0)-(y>5?.3:0),x,y));text(t('fuenf1'),-22,-26,1,UM);text(t('fuenf2'),-22,-14,1,UM);text(t('fuenf3'),22,-27,1,UM);text(t('fuenf4'),21,-14,1,FARBE);for(var i=0;i<4;i++)lin(38+i*4,-7+i,28+i*4,8,C.leder[1],2);feder(-54,6,22,.2)},[46,5]],
 // wechselnd
 grab:[110,84,()=>{klu(0,6,38,8,C.erde,{k:3,v:.55,korn:.5});for(var y=-62;y<6;y++)for(var x=-30;x<31;x++)if(y>-46||x*x/900+pow((y+46)/16,2)<1)Q(x,y,C.stein,.58-x*.005+(y<-56?.14:0)+(rau(x/8,y/7,4)-.5)*.3);text(t('grab1'),0,-46,1,C.stein[0],0,C.stein[8]);text(t('grab2'),0,-33,1,C.stein[0],0,C.stein[8]);text(t('grab3'),0,-19,1,FARBE);klu(-32,6,9,4,C.ton,{v:.55,rau:.03});klu(-32,4,7,2,C.leder,{v:.1})},[40,7]],
 gong:[130,104,()=>{brett(-36,-76,-40,8,6,C.rinde,{rund:1,k:2});brett(36,-76,40,8,6,C.rinde,{rund:1,k:3});brett(-46,-76,46,-78,6,C.rinde,{rund:1,k:4});[-12,12].forEach(x=>{lin(x,-74,x*.8,-62,C.seil[4])});klu(0,-46,22,22,C.bronze,{rau:.01,v:.6,korn:.12});ring(0,-46,18,18,C.bronze[2]);klu(0,-46,6,6,C.bronze,{rau:0,v:.7});for(var i=0;i<4;i++)lin(4+i*4,-62+i,-2+i*4,-46+i*2,C.bronze[0],2);knochen(46,-30,40,-6);bsch(66,28,[t('gong1'),t('gong2')],.02,7,HO,0,-16)},[44,6]],
 salz:[100,60,()=>{for(var y=-34;y<6;y++)for(var x=-24;x<25;x++){var w=22-6*sin((y+34)/40*3.1)+(rau(y/6,x>0?1:2,3)-.5)*6;if(abs(x)<w)Q(x-14,y,C.weiss,.76-x*.01+(rau(x/9,y/9,5)-.5)*.3-(rau(x/7,y/12,6)>.66?.18:0))}bsch(94,15,[t('salz')],-.03,6,HO,0,-3)},[40,7]],
 geier:[110,120,()=>{ast(-10,8,-4,-84,11,C.rinde,3);ast(-5,-60,-42,-92,7,C.rinde,4);ast(-5,-70,34,-98,7,C.rinde,5);ast(16,-86,20,-104,4,C.rinde,6);bsch(82,28,[t('geier1'),t('geier2')],.03,3,HO,2,-52);feder(-34,2,20,-.3);feder(18,8,22,.35);feder(-44,-94,15,.2);for(var i=0;i<16;i++)kas(-8+hs(i,1,3)*8,-80+hs(i,2,3)*70,2,3,C.weiss[4]);klu(34,6,5,3,KN,{v:.7})},[34,6]],
 stuhl:[80,70,()=>{[[-16,-4],[14,-6]].forEach(p=>{brett(p[0],-22,p[0]-2,p[1]+10,4,HO,{v:.45})});brett(-20,-24,18,-24,7,HO,{v:.62});brett(-19,-24,-23,-58,5,HO,{});brett(15,-24,14,-44,5,HO,{zack:4});brett(-24,-54,10,-50,10,HO,{v:.66,zack:3});klu(17,-55,12,10,C.leder,{v:.02});bsch(44,15,[t('stuhl')],-.05,4,HO,-3,-42);kas(-18,-32,18,8,C.rot[3]);kas(-18,-32,18,2,C.rot[5])},[24,6]],
 ei:[60,58,()=>{klu(0,-4,13,9,C.bronze,{rau:.03,v:.55,oben:-8});klu(0,-20,13,16,C.weiss,{rau:0,v:.72,korn:.06,oben:-28});for(var x=-10;x<11;x++)kas(x,-29-hs(x>>1,2,3)*5,1,5,C.weiss[4]);klu(0,-28,9,3,C.feuer,{rau:0,v:.75});lin(4,-28,18,-44,C.eisen[6],2);klu(19,-46,4,3,C.eisen,{v:.8,rau:0});for(var i=0;i<3;i++)klu(-20+i*6,4+(i&1)*3,4,3,C.weiss,{v:.7,k:i})},[20,5]],
 antilope:[80,80,()=>{klu(0,-14,9,15,KN,{v:.64,rau:.06});klu(0,-2,6,6,KN,{v:.7});kas(-7,-17,4,4,UM);kas(4,-17,4,4,UM);kas(-2,-3,2,4,UM);kas(1,-3,2,4,UM);[-1,1].forEach(s=>{for(var i=0;i<46;i++)kas(s*(5+i*.34+sin(i/6)*3.4)-2,-26-i*.9,5-(i>>4),2,T(C.glut,.75-(i%6<2?.4:0)-i*.002,i,1))});kas(-13,8,28,3,C.erde[2])},[17,5]],
 kessel:[110,74,()=>{lin(-30,6,-4,-60,HO[4],3);lin(30,6,-2,-60,HO[5],3);lin(-3,-56,-3,-36,C.eisen[3]);klu(-3,-20,20,17,C.eisen,{rau:.03,v:.38,oben:-30});klu(-3,-30,18,5,C.ton,{v:.35,rau:.05});sandale(-8,-32,1);knochen(4,-30,10,-44);for(var i=0;i<6;i++)lin(-18+i*6,8,-10+i*3,0,C.rinde[1+i%3],3);for(i=0;i<9;i++)P(-14+hs(i,1,2)*24,3+hs(i,2,2)*4,C.feuer[3])},[34,7]],
 trommel:[80,60,()=>{klu(0,-14,18,20,C.rinde,{rau:.02,v:.5,unten:6,oben:-30});for(var y=-6;y<7;y++)for(var x=-19;x<20;x++)if(x*x/361+y*y/40<1)Q(x,y-30,C.weiss,.7-x*.01);for(x=-3;x<4;x++)for(y=-3;y<4;y++)if(x*x+y*y<11)P(x*2,y-29,UM);for(var i=0;i<6;i++){lin(-17+i*7,-25,-13+i*6,4,C.seil[5]);lin(-13+i*6,-24,-17+i*7,4,C.seil[4])}knochen(24,6,38,0)},[24,6]],
 zebra:[80,74,()=>{lin(24,8,30,-60,HO[5],3);for(var y=-30;y<31;y++)for(var x=-18;x<19;x++){var q=x*x/324+y*y/900;if(q>1||hyp(x-17,y+13)<13+hs(y>>1,2,2)*3)continue;Q(x,y-26,sin(y*.62+x*x*.02+rau(x/7,y/7,3)*3)>.1?C.weiss:C.glut,.62-x*.01-(q>.86?.2:0))}lin(0,-54,0,0,HO[3],2)},[24,6]],
 kalebasse:[80,44,()=>{klu(-8,-8,14,11,C.sand,{rau:.02,v:.55});klu(8,-16,7,7,C.sand,{rau:.02,v:.6});kas(12,-24,5,6,C.leder[3]);lin(-20,-8,4,-16,C.leder[2],2);for(var i=0;i<4;i++)kas(-14+i*4,-9+(i&1)*3,2,2,C.leder[1]);klu(20,3,12,3,C.schlamm,{v:.3,rau:.3})},[22,5]],
 mist:[90,40,()=>{for(var i=0;i<30;i++)ton(-40+i*2,5+(i%3),.7);lin(-42,4,14,1,C.erde[1]);lin(-42,8,14,6,C.erde[1]);klu(20,-9,13,12,C.schlamm,{rau:.04,v:.5,korn:.4});kas(12,-13,10,3,C.schlamm[0]);kas(24,-12,5,3,C.schlamm[0]);klu(-30,1,5,4,C.schlamm,{v:.5,k:2})},[16,5]],
 haut:[110,34,()=>{for(var i=0;i<90;i++){var x=-44+i,y=sin(i/11)*8,w=4.5*sin(mi(1,(i+6)/60)*1.57)*(i>70?1-(i-70)/24:1);for(var q=-w;q<=w;q++)P(x,y+q*.8,((i>>2)+(q|0))%3===0?C.sand[2]:C.sand[5])}},[0,0]],
 helm:[70,44,()=>{klu(0,-6,16,12,C.eisen,{rau:.03,v:.6,unten:1});kas(-17,-2,34,3,C.eisen[6]);kas(-2,-20,4,16,C.rot[3]);for(var i=0;i<4;i++)klu(-9+i*6,-9+(i&1)*4,2,2,C.glut,{v:.05,rau:0});klu(24,2,5,3,KN,{v:.7})},[20,5]],
 wurst:[90,44,()=>{for(var i=0;i<5;i++)klu(-26+i*12,-3-(i%2)*7,5,11,C.seil,{rau:.04,v:.5,k:i});lin(-28,-16,26,-12,C.seil[5],2);klu(32,2,5,5,C.rot,{v:.5})},[34,6]],
 messer:[80,50,()=>{klu(-6,-2,24,9,C.stein,{k:4,v:.6});brett(-22,-12,12,-16,8,C.eisen,{v:.75});brett(12,-16,26,-18,6,HO,{v:.5});for(var i=0;i<7;i++)kas(-20+i*5,-9+hs(i,1,2)*2,2,2,UM);klu(-4,-5,8,3,C.rot,{v:.2,rau:.3})},[28,6]],
 platte:[100,40,()=>{klu(0,-3,36,10,C.eisen,{rau:.01,v:.7,korn:.06});klu(0,-4,29,7,C.eisen,{rau:.01,v:.82,korn:.04});sandale(-9,-7,1);sandale(10,-3,1);for(var i=0;i<9;i++)klu(-24+(i*13)%50,(i%3)*3-7,3,2.4,C.jung,{k:i,v:.6});klu(26,-6,4,3,C.feuer,{rau:0,v:.8})},[38,7]],
 bar:[170,84,()=>{klu(-40,-4,15,13,C.stein,{k:2,v:.5});klu(36,-4,16,13,C.stein,{k:7,v:.5});brett(-64,-20,60,-22,11,HO,{v:.62,k:3,zack:5});[-44,-26,4,40].forEach((x,i)=>{i===2?(klu(x,-27,8,4,C.ton,{v:.5,rau:.02})):(klu(x,-32,5,7,C.ton,{v:.55,rau:.02,k:i}),kas(x-4,-39,9,2,C.ton[1]))});brett(-34,-40,-34,-66,3,HO,{});brett(34,-40,34,-66,3,HO,{});bsch(104,30,[t('bar1'),t('bar2')],-.03,5,HO,0,-72);klu(18,-29,3,4,C.glut,{rau:0,v:.4})},[60,8]],
 sandale:[50,24,()=>{sandale(0,0,1);lin(8,-3,16,-7,C.leder[2],2)},[12,4]],
 halm:[70,60,k=>{for(var i=0;i<26;i++){var x=-20+i*1.6,l=26+hs(i,k,1)*22,n=(i-13)*.03+.12;for(var s=0;s<l;s++){var q=s/l;kas(x*.55+n*s*(1+q),-s+2+(i%3),q<.6?2:1,1,T(C.hoch,.12+q*.76+(hs(i,k,2)-.5)*.2,i,s))}if(i%2)kas(x*.55+n*l*2-1,-l-1,3,6,C.hoch[5+(i&1)])}},[22,6]],
 aloe:[80,66,k=>{fackel(0,2,44+k*4,k)},[20,6]]};
var STETS=['rechnung','tips','sattel','rippen','zahn','finger','fuenf'],WECHSEL=['grab','gong','salz','geier','stuhl','ei','antilope','kessel','trommel','zebra','kalebasse','mist','haut','helm','wurst','messer','platte'];
// Zwei Szenen vor der Kampffläche: das Frühstückszelt und die Hauben des Küchenchefs
var SZ={
 zelt:()=>{var x,y,i;for(y=-66;y<9;y++){var q=(y+66)/75,l=-72-q*34+(rau(y/7,1,3)-.5)*5,m=26-q*30;for(x=flo(l);x<m+q*78;x++){var o=-66+sin((x+72)/98*3.14)*9;if(x<m&&y<o)continue;var in_=x>=m;if(in_&&x>m+q*78-hs(y,1,1)*2)continue;var sc=0;for(i=0;i<4;i++){var e=x+64-i*15+(y+30)*.4;if(!in_&&e>-1&&e<4&&y>-50+i*5&&y<-12+i*4)sc=1}
   P(x,y,sc||in_&&x>m+5&&x<m+q*78-6?T(C.leder,.1+(sc?0:q*.12),x,y):T(C.sand,(in_?.8:.62-(x+40)*.001)+sin((x+y*.3)*.24)*.05+(rau(x/12,y/18,4)-.5)*.34-(y>5?.2:0),x,y))}}
  brett(26,-78,26,-52,4,HO,{});brett(-72,-76,-72,-58,4,HO,{});lin(-72,-66,-118,10,C.seil[4]);lin(26,-66,96,14,C.seil[4]);
  brett(24,2,86,8,20,C.weiss,{v:.62});brett(40,0,90,5,12,C.rot,{v:.5,zack:9});klu(28,-3,8,8,C.weiss,{v:.78,rau:.05});klu(66,-8,14,4,C.bronze,{rau:.02,v:.65});klu(62,-12,5,4,C.weiss,{v:.85,rau:0});klu(70,-11,4,3,C.feuer,{v:.75,rau:0});sandale(100,14,1);bsch(74,28,[t('zelt1'),t('zelt2')],.03,6,HO,-58,-6);brett(-82,20,-82,28,4,HO,{});brett(-34,21,-34,29,4,HO,{})},
 haube:()=>{klu(0,-2,92,17,C.stein,{k:4,v:.62,rau:.1});klu(0,-10,84,11,C.stein,{k:5,v:.78,rau:.08});[-54,0,54].forEach((x,i)=>{klu(x,-12,24,7,C.weiss,{rau:.01,v:.72,korn:.05});if(i<2){klu(x,-17,18,17,C.eisen,{rau:.01,v:.66,unten:-14,korn:.1});kas(x-19,-15,38,2,C.eisen[7]);klu(x,-37,4,4,C.bronze,{rau:0,v:.7})}else{klu(x+32,-9,15,15,C.eisen,{rau:.01,v:.6,korn:.1});klu(x+30,-8,10,11,C.glut,{rau:.01,v:.2});[[-9,-33],[9,-33],[0,-38]].forEach(p=>{klu(x+p[0],p[1],9,8,C.weiss,{v:.8,rau:.04})});brett(x,-31,x,-13,19,C.weiss,{v:.74});kas(x-9,-17,19,2,C.rot[3])}});sandale(-2,-10,1);kas(-60,-13,3,3,KN[5]);kas(-55,-12,3,3,KN[5]);kas(-50,-13,3,3,KN[5]);
  bsch(116,28,[t('koch1'),t('koch2')],-.02,8,HO,-8,2);brett(-54,26,-54,34,4,HO,{});brett(40,26,40,34,4,HO,{})}};
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+14,e[0]>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n,lo=L.loch;
 function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 function gut(x,y,m){return L.trocken(x,y,46)&&!L.nah(x,y,30)&&!L.amLoch(x,y,30)&&hyp((x-1040)/330,(y-806)/168)>1&&!(abs(abs(x-1040)-378)<64&&y>660&&y<975)&&frei(L,x,y,72)&&(abs(x-L.pfad(y))>50||y>680)&&!(L.spur&&abs(y-L.spur[1])<36&&(x-L.spur[0])*L.spur[2]>-40&&(x-L.spur[0])*L.spur[2]<760)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m})}
 function platz(n,k,m){for(var t=0;t<90;t++){var x=270+z()*1540,y=430+z()*760;if(gut(x,y,m||96))return setze(n,x,y,k)}}
 setze('schild',L.sx,L.sy);if(L.ende)setze('sandale',L.ende[0]+8,L.ende[1]+12);
 if(lo)setze('bar',lo[0]+(z()<.5?-1:1)*30,lo[1]-lo[3]-6);
 ['zelt','haube'].forEach(n=>{for(var t=0;t<60;t++){var x=330+z()*1420,y=1236+z()*26;if(L.trocken(x-110,y,30)&&L.trocken(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&!L.amLoch(x,y-50,110)&&!L.some(o=>{return abs(o.x-x)<180&&o.y>y-80})&&!A.some(q=>{return abs(q.x-x)<330&&q.y>1060})){setze(vorrat.S[n]=bild(260,150,130,106,SZ[n],{fuss:[92,8,2,6],um:2}),x,y);A[A.length-1].br=150;return}}});
 STETS.forEach(n=>{platz(n,0,124)});for(i=0;i<12&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,0,106)}
 for(i=0;i<8;i++)platz(i%4?'halm':'aloe',i%4,84);
 // Hohes Gras und Aloen dicht am Rand
 for(i=0;i<60&&A.length<58;i++){var s=i%4,x=s<2?(s?1885+z()*150:45+z()*150):120+z()*1840,y=s<2?430+z()*840:s===2?340+z()*30:1226+z()*60;if(!L.trocken(x,y,16)||L.nah(x,y,40)||L.amLoch(x,y,20)||abs(x-L.pfad(y))<60&&y<400||A.some(q=>{return abs(q.x-x)<(q.n==='schild'?110:q.br||40)&&abs(q.y-y)<(q.br?90:50)}))continue;setze(i%5===2?'aloe':'halm',x,y,i%3,z()<.5)}
 return A}

// Vordergrund: hohes Gras rahmt unten, dazwischen Aloen, ein kleiner Turm und die Bitte der Küche
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3;function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var o=112-rau(x/60,1,b.seed%91)*40-rau(x/9,2,3)*16-hs(x>>1,1,4)*8;if(see)o+=26;for(y=ma(20,flo(o));y<150;y++){var v=.42-(y-o)/120+(rau(x/3+y/9,y/16,8)-.5)*.7;Q(x,y,see?C.schlamm:C.hoch,v)}}},{});g.drawImage(B.c,0,V);
 if(see){for(i=0;i<130;i++){x=z()*2080;var h=36+z()*60;g.fillStyle='#1d130c';for(n=0;n<h;n+=2)g.fillRect(run(x+n*n*.002)-1,V+148-n,5,3);for(n=0;n<h;n+=2)H.R(g,x+n*n*.002,V+148-n,3,2,n/h>.6?'#deb952':'#74500f')}return}
 var GS=[0,1,2].map(k=>{return bild(170,120,85,104,()=>{for(var i=0;i<46;i++){var x=-46+i*2,l=48+hs(i,k,1)*44,n=(i-23)*.012+.14;for(var s=0;s<l;s++){var q=s/l;kas(x+n*s*(1+q),-s+6,q<.7?3:2,1,T(C.hoch,.1+q*.72+(hs(i,k,2)-.5)*.24,i,s))}if(i%2)for(s=0;s<13;s++)kas(x+n*l*2-1+(s&1),-l-6+s,3,1,C.hoch[4+(s+i)%3])}},{um:1})}),AL=bild(150,150,75,130,()=>{fackel(0,4,96,3);fackel(-26,8,62,5)},{um:2}),
  SCH=bild(230,110,115,96,()=>{brett(-66,-40,-64,8,9,HO,{k:4,v:.42});brett(66,-38,64,8,9,HO,{k:5,v:.42});tafel(0,-84,212,54,2,.02,12);text(t('vorn1'),0,-78,2,TINTE,.02);text(t('vorn2'),0,-51,2,FARBE,.02)},{um:2});
 // Das Schild steht nicht vor Zelt und Hauben
 var sx=0,F=KRAM.filter(q=>{return q.br});for(i=0;i<40&&!sx;i++){x=300+z()*1480;if(!F.some(q=>{return abs(q.x-x)<280}))sx=x}
 function eng(x,m){return abs(x-sx)<m||F.some(q=>{return abs(q.x-x)<m+20})}
 for(x=-10;x<2100;x+=44+z()*46){n=z();if(eng(x,140)){an(GS[n*3|0],x,V+178,n<.5);continue}if(n<.72)an(GS[n*7%3|0],x,V+146+z()*18,z()<.5);else if(n<.86){an(AL,x,V+146,z()<.5);x+=30}else an(vorrat('dorn',n*18%3|0),x,V+142+z()*14,z()<.5)}if(sx)an(SCH,sx,V+108)}

// Bewegtes: Gras kippt im Wind, Luft flimmert, Staub zieht über den Teller, Kerzen und Herd flackern, nachts brennt es am Horizont. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],TI=finde(L,'tisch'),BA=finde(L,'baobab'),z=H.zufall(8),i,x,y;
 for(var n=0;n<90&&A.length<1;n++){x=300+z()*1480;y=440+z()*730;if(!L.trocken(x,y,50)||L.nah(x,y,60)||L.amLoch(x,y,40)||!frei(L,x,y,90)||[TI,BA].some(o=>{return o&&abs(o.y-40-y)<250&&abs(o.x-x)<740})||hyp((x-1040)/440,(y-806)/210)<1||KRAM.some(q=>{return hyp(q.x-x,q.y-y)<96}))continue;((x,y,j)=>{A.push({x:run(x)-50,y:run(y)-46,b:100,h:52,n:6,fps:6,pause:1+j*1.4,male:(g,k)=>{g.drawImage(bild(100,52,50,44,()=>{for(var i=0;i<34;i++){var X=-28+i*1.6,l=22+hs(i,j,1)*16,w=.18+sin((k-i*.1)/6*6.283)*.22;for(var s=0;s<l;s++){var q=s/l;kas(X+w*s*(.4+q)+(i-17)*q*.5,-s+3+i%3,q<.6?2:1,1,T(C.hoch,.08+q*.76+(hs(i,j,2)-.5)*.3,i,s))}if(i%2)kas(X+w*l*1.4+(i-17)*.5-1,-l+i%3,3,6,C.hoch[5+(i&1)])}},{um:1}).c,0,0)}})})(x,y,A.length)}
 if(!nacht)A.push({x:run(L.blick)-70,y:112,b:150,h:30,n:8,fps:9,male:(g,k)=>{for(i=0;i<15;i++)if(hs(i,k>>1,3)<.6)H.R(g,hs(i,2,4)*130+(k&1)*2,4+hs(i,3,4)*22,8+hs(i,4,4)*12,1,abend?'rgba(255,214,130,.6)':'rgba(255,250,214,.7)')}});
 if(!b.schnee)A.push({x:900,y:850,b:150,h:44,n:10,fps:8,pause:5,male:(g,k)=>{for(i=0;i<26;i++){var q=k/9-hs(i,1,3)*.3;if(q>0&&q<.8)H.R(g,6+q*110+hs(i,2,3)*24,36-hs(i,3,3)*10-q*18,3,2,'rgba(232,190,140,'+(.6-q*.7).toFixed(2)+')')}}});
 if(TI&&(nacht||abend))A.push({x:TI.x-24,y:TI.y-106,b:48,h:20,n:5,fps:7,hell:true,male:(g,k)=>{[7,24,41].forEach((x,i)=>{var h=5+(hs(k,i,3)*5|0);H.R(g,x-2,14-h,4,h,'#f39a2c');H.R(g,x-1+(k&1),16-h,2,h-3,'#fff0b0')})}});
 if(BA&&!b.wasser&&nacht)A.push({x:run(L.blick+(L.blick<1040?-1:1)*430)-60,y:112,b:120,h:20,n:6,fps:6,hell:true,male:(g,k)=>{for(i=0;i<40;i++){var h=2+hs(i,k,5)*9*(1-abs(i-20)/24);H.R(g,i*3,16-h,3,h,i%3?'#de6a16':'#fcc858')}}});
 return A}

// Licht: Tag grell und kurz, Abend glühend mit langen Schatten, Nacht blau mit Kerzen und Herdfeuer
function licht(b){if(b.zeit==='tag')return{richtung:[.32,.14]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],TI=finde(L,'tisch'),BA=finde(L,'baobab');if(TI)q.push({x:TI.x,y:TI.y-70,r:n?210:120,farbe:[1,.6,.2],kraft:n?.8:.3});if(BA)q.push({x:BA.x+4,y:BA.y-14,r:n?230:130,farbe:[1,.46,.1],kraft:n?.85:.35});
 return n?{richtung:[.5,.2],farbe:b.schnee?[.42,.5,.68]:[.5,.6,.88],quellen:q}:{richtung:[1.25,.22],farbe:[1,.8,.62],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};male.o=0;LAUB=abend?C.aka:C.akl;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'savanne',weg:{farbe:'4c2315 6a3520 87492d a3603d ba7a54 ce966f dfb38d eed0ae'.split(' ')},dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
