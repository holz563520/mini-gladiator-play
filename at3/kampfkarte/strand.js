// WAS DIE DATEI TUT: Kampfkarte „Strand“ (KF13, KAMPFKARTEN_FAHRPLAN.md): Angespült: alles, was woanders schiefging. Oben liegt immer das Meer, die Uferlinie läuft über der Kampffläche (L.ufer).
// Ein Schiffbrüchiger lebt hier im neunzehnten Jahr „vorläufig“: Hütte, Strichliste, Flaschenpost, und in der Mitte steht groß im Sand, was er sich wünscht (nur ohne Weg, SEND HELP → WINE).
// Gemalt Punkt für Punkt in einen Puffer Z wie in wueste.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Warm: Palmen und heller Sand. Kalt (neben): Kiefern, Kies, grünes Meer. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei. Führt der Weg zum Horizont, geht er ins Meer.
//  · boden: 2er-Punkte je Bodenart auf einem Höhenfeld, dann H.malWeg, dann Spülsaum, Tümpel, Steine und Gras im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa die Hälfte.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false,kalt=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 sandW:R('8b8478 a59b89 bcb09a cfc3a9 dfd3b8 ebe1c8 f4ecd8 fcf7e8'),
 sandK:R('6f706c 86867f 9b9a90 aeaca0 bfbcae cfccbe dedbce ecebe0'),
 nass:R('4d4640 625950 786c5f 8d7f6e a2937e b5a78f c8bba2'),
 seeW:R('0f4a6e 17618a 21789c 2f92aa 4aadb4 74c6bf a4dccb d2eedd'),
 seeK:R('1b3740 274a52 355e64 467476 5d8b88 7ea59e a4c0b6 cfddd2'),
 schaum:R('a9cfd0 cbe3df e2f0ea f3f9f4 ffffff'),
 musch:R('8a6f66 b08f82 cfb0a0 e2c9b8 efdccd f7ebdf fffaf2'),
 kies:R('454c52 5a6268 727a7e 8c9294 a5a8a6 bebeb8 d6d4cb'),
 platte:R('2c3336 3b4446 4d5858 626e6b 7a8580 949d95 b2b8ac'),
 lehm:R('5b5044 74675a 8c7d6a a4947c baa98d cfbf9f e2d4b5'),
 pflaster:R('4a4336 60584a 787060 908775 a69d8a bbb29f cec6b4 dfd9ca'),
 fels:R('2b3034 3d454a 535d62 6d777a 899192 a5aaa7 c1c3bc dddcd2'),
 moos:R('263a20 39542a 507238 6f914a 94b066 bccb8c'),
 tang:R('1d1a10 2e2a16 443c1c 5e5226 7b6c33 9a8a48 b9aa66'),
 gruen:R('1a3a24 28522c 3d6d36 588a42 7ba654 a4c270 cddb98'),
 nadel:R('14281f 1e3a2a 2b4f37 3e6846 58835a 7ba077'),
 halm:R('4c5530 68713c 87904d a7ac64 c4c582 dcd9a4 efeac6'),
 stamm:R('35281e 4d3b2b 69523c 866b50 a38767 bea384 d8c2a4'),
 treib:R('2c2826 47413c 635b53 80766b 9b9084 b5ab9d cfc6b8 e6dfd3'),
 holz:R('21160f 36251a 503826 6b4d34 886646 a4815c c09e78 d8bd99'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 rost:R('2a120b 48200f 6b3216 8f4a20 b0662f cd8a4c e4b078'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('5b4f3f 84755c a99a7c c7b999 ddd1b2 eee5cb faf5e6'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('3d170c 5b2413 7a341c 994828 b76038 ce7c4e e09a6c efbb92'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 weiss:R('8a8478 a8a294 c2bcae d8d3c5 eae6da f8f6ee'),
 glas:R('1c4a40 2b6a58 3f8c72 62ad8f 95cdb0 cfeeda'),
 blau:R('16324a 21506e 2f7194 5296b4 8abccd c4dfe2'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 seil:R('4a3c28 665438 84704c a28c64 bda87e d3c19a e6d9ba'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};
function farbig(){C.sand=kalt?C.sandK:C.sandW;C.see=kalt?C.seeK:C.seeW;C.gold=R('fbb468 ffeaaa eef2dc');C.gold[2]=(C.gold[2]&0xfeffffff)>>>0;C.glanz=abend?R('a58a78 c4a488 dcc09c f0dab4'):nacht?R('7f95a8 98b0c2 b6ccd8 d8e8ee'):kalt?R('8fa3a6 a6b8b8 bfcdca d8e2dc'):R('9cc0c4 b4d4d2 cde6de e8f6ec');C.wehe=C.sand.map(c=>{return(c&0xfeffffff)>>>0})}      // Deckkraft 254: Sandwehe, bekommt keinen Umriss
function t(k){return H.t(k)}
var HO=C.treib,KN=C.kno,BR=C.holz;
var UM=hex('1a1618'),TINTE=hex('1a0e08'),FARBE=hex('9c2418');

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
function klu(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=flo(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=flo(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.moos&&v+(rau(x/9,y/6,k+42)-.5)*1.1<-.72+o.moos?T(C.moos,l+.05+(hs(x>>1,y>>1,k)-.5)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/ma(rx,ry))kas(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);FU=o.nach;f();fu();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]>>>24>254||d[p+1]>>>24>254||d[p-w]>>>24>254||d[p+w]>>>24>254)&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 for(i=0;i<d.length;i++)if(d[i]>>>24===254)d[i]=(d[i]|0xff000000)>>>0;if(nacht&&!o.leuchtet)mond(d,.42);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// Schrift: k = Größe eines Punkts, schief = Steigung
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=run(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kas(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kas(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||HO,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{kas(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}
// Sandwehen am Fuß: nach dem Ding, aber vor seinem Schild (sch ruft fu, sonst bild am Ende)
var FU=null;function fu(){var f=FU;FU=null;if(f)f()}
// Brettertafel, Mitte cx, Oberkante y; Zeilen des Schilds mit | getrennt. sch: dazu zwei Beine
function bsch(cx,y,w,n,k,s,r){fu();var z=t(n).split('|');s=s==null?.03:s;tafel(cx,y,w,z.length*14+2,z.length,s,k|0,r);z.forEach((q,i)=>{text(q,cx,y+i*14+3,1,TINTE,s)});return z.length*14+2}
function sch(cx,y,w,n,k,s,r){fu();var h=t(n).split('|').length*14+2;brett(cx-w*.32,y+h-4,cx-w*.32,y+h+11,4,HO,{k:k});brett(cx+w*.32,y+h-4,cx+w*.32,y+h+11,4,HO,{k:k+1});bsch(cx,y,w,n,k,s,r)}
function wehe(x,y,rx,ry,k){klu(x,y,rx,ry,C.wehe,{k:k|0,v:.56,rau:.16,korn:.12})}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={wrack:[182,186,360,330],bug:[96,176,240,316],baum:[104,236,270,394],fels:[62,68,190,170],boot:[66,72,190,176],stuhl:[48,196,170,340],huette:[96,150,270,280],mast:[74,236,190,394],kisten:[54,92,180,202],holz:[66,54,190,152],gras:[48,46,160,142]};
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,x,y,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,MAX=H.lauf?12:14,ph=r()*6,aus=H.lauf?H.lauf.ausgang:[];      // s: Seite des Wracks (1 rechts), die Hütte steht gegenüber
 L.seite=s;L.sx=1040-s*150;
 // Uferlinie: Buchten, bei Wasser oben tiefer im Land; wo ein Weg am Horizont verschwindet, reicht der Sand weiter hinaus
 L.ufer=x=>{var u=(b.wasser===1?306:278)+(H.rau(x/330,1,b.seed%9973)-.5)*74+sin(x/150+ph)*9;aus.forEach(e=>{u-=(u-232)*Math.exp(-pow((x-e)/150,2))});return u};
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m&&y>L.ufer(x)+m}
 function geht(x,y,R0,h,br){return!(x>610&&x<1470&&y>610&&y<985||nah(x,y,R0+16,h)||y-R0<864&&y+R0>738||!trocken(x,y,54)||L.some(q=>{return h&&q.ho>140&&abs(q.x-x)<(q.br+br)*.8||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>74?140:104)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<br*.7+R0}))}
 function platz(art,n,R0,ys,xs){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n&&L.length<MAX;i++)for(var t=0;t<70;t++){var x=run(xs?1040+(t<50?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));if(geht(x,y,R0,h,G[0])){L.push(ding(art,x,y,R0,flo(r()*1e6)));break}}}
 platz('wrack',1,54,[450,530],[330,640]);platz('huette',1,44,[440,560],[-660,-330]);platz('bug',1,40,[920,1170]);platz('stuhl',1,24,[430,690]);platz('baum',1,16,[430,690]);platz('boot',1,34,[910,1180]);platz('kisten',1,30,[910,1180]);platz('mast',1,16,[420,680]);
 platz('fels',1+(f>1),32,[430,1190]);platz('baum',1+(w>1),16,[430,1000]);platz('holz',1,26,[900,1190]);platz('fels',1,30,[900,1190]);platz('holz',1,26,[430,690]);
 // Rand: Bäume nur außen, in der Mitte bleibt der Blick aufs Meer frei
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 for(x=20+r()*90;x<2080;x+=150-w*10+r()*120){y=run(352+r()*24);i=r();var aussen=abs(x-1040)>740,q=aussen&&i<.55?'baum':i<.3?'fels':i<.5?'holz':'gras';if(!trocken(x,y,40)||nah(x,y,24,q==='baum'?232:0)||L.some(o=>{return o.r?abs(o.x-x)<o.br+30&&o.y-o.ho<y:abs(o.x-x)<96}))continue;zier(q,x,y)}
 for(var n=-1;n<2;n+=2)for(y=450+r()*60;y<1270;y+=128-w*10+r()*90){i=r();q=i<.3+w*.05?'baum':i<.52?'fels':i<.66?'holz':'gras';x=run(n<0?24+r()*120:2056-r()*120);if(!trocken(x,y,30)||nah(x,y,44,q==='baum'?232:0)||L.some(o=>{return hyp(o.x-x,o.y-y)<120||q==='baum'&&o.art===q&&abs(o.x-x)<170&&abs(o.y-y)<260}))continue;zier(q,x,run(y))}
 // Gezeitentümpel: nur Boden, sperren niemanden
 L.tu=[];for(i=0;i<160&&L.tu.length<5;i++){x=run(270+r()*1540);y=run(500+r()*680);var a=44+r()*44,c=a*(.32+r()*.1);if(hyp((x-1040)/540,(y-800)/250)<1||!trocken(x,y,90)||nah(x-a,y,34)||nah(x+a,y,34)||nah(x,y,50)||L.some(o=>{return hyp(o.x-x,(o.y-y)*1.5)<a+o.br*.8+10||o.y>y&&o.y-o.ho<y&&abs(o.x-x)<o.br+a*.6})||L.tu.some(q=>{return hyp(q[0]-x,(q[1]-y)*1.6)<330}))continue;L.tu.push([x,y,run(a),run(c)])}
 L.nah=nah;L.trocken=trocken;return L}
// false: Punkt liegt auf oder hinter einem großen Ding oder im Tümpel
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.8:m)||abs(o.x-x)<o.br*.86+(o.zier!=null?0:30)&&y<o.y&&y>o.y-o.ho||(o.art==='wrack'||o.art==='bug'||o.art==='huette')&&abs(o.x-x)<o.br+50&&y>o.y-60&&y<o.y+84})&&!L.tu.some(q=>{return hyp((q[0]-x)/(q[2]+m*.75),(q[1]-y)/(q[3]+m*.5))<1})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Große Dinge
function wedel(x,y,a,l,k){var d=cos(a)<0?-1:1,f=abs(cos(a)),i,q,X,Y;for(i=0;i<l;i++){q=i/l;X=x+cos(a)*i*(1-q*.12);Y=y+sin(a)*i+q*q*l*(.34+f*.4);var w=(4+17*sin(mi(1,q*.86+.12)*3))*(hs(i>>1,k,3)*.35+.75);if(i%2===0){lin(X,Y,X+d*w*(.35+q*.5),Y+w*(.55+f*.45),T(C.gruen,.3+q*.2+(d<0?.12:0)+(hs(i,k,1)-.5)*.2,i,k),2);lin(X,Y,X+d*w*.75,Y-w*(.42-q*.5)+2,T(C.gruen,.56+(d<0?.14:0)+(hs(i,k,2)-.5)*.2,i,k))}P(X,Y,C.gruen[5]);P(X,Y+1,C.gruen[4])}}
function palme(k){var n=k&1?1:-1,h=158+hs(k,1,1)*30,i,x,y,kx=q=>{return n*(sin(q*1.5)*26-q*q*2)};for(i=0;i<=h;i++){var q=i/h,W=9.5-q*4+(q<.07?(1-q/.07)*7:0),m=kx(q);y=8-i;var rg=(i+flo(hs(flo(i/8),k,2)*3))%8;for(x=-W;x<=W;x++)Q(m+x,y,C.stamm,.64-x/W*.32-(rg<2?.24:0)+(rau(x/2,i/5,k)-.5)*.22)}
 x=kx(1);y=8-h;[-2.35,-.8,-1.95,-1.2,-1.58,-2.65,-.5,-3,-.14,-3.4,.26].forEach((a,i)=>{wedel(x,y,a+(hs(i,k,4)-.5)*.25,74+hs(i,k,5)*22,k*9+i)});[[-7,5],[6,6],[0,9]].forEach((p,i)=>{klu(x+p[0],y+p[1],6,6.6,C.leder,{v:.6,rau:.04,k:i})})}
function kiefer(k){var n=k&1?1:-1,h=140+hs(k,1,1)*34,i,x=0,y=8,L=[];for(i=0;i<h;i++){var q=i/h;x=n*(q*q*44+sin(q*5)*5);y=8-i;var W=9-q*5.5+(q<.08?(1-q/.08)*8:0);for(var X=-W;X<=W;X++)Q(x+X,y,C.stamm,.5-X/W*.3+(rau(X/3,i/7,k)-.5)*.5)}
 [[.52,46],[.68,62],[.84,58],[.99,44]].forEach((p,j)=>{var bx=n*(p[0]*p[0]*44+sin(p[0]*5)*5),by=8-h*p[0];brett(bx,by,bx+n*p[1]*.8,by-9,5-j*.6,C.stamm,{rund:1,k:j,w2:2});for(i=0;i<9;i++){var u=i/8,cx=bx+n*(u*p[1]*1.25-16),cy=by-11-sin(u*3)*7+(hs(i,j,k)-.5)*8;klu(cx,cy,14,7,C.nadel,{k:k+i+j*9,v:.55,rau:.5,korn:.5});for(var m=0;m<7;m++)lin(cx-6+m*2,cy-3,cx-4+m*2+n*7,cy-8-hs(m,i,k)*5,C.nadel[3+(m&1)])}})}
function baum(k){(kalt?kiefer:palme)(k)}
function pocken(x,y,rx,ry,n,k){for(var i=0;i<n;i++){var X=x+(hs(i,k,1)-.5)*rx*2,Y=y+(hs(i,k,2)-.5)*ry*2;kas(X-1,Y-1,3,3,C.weiss[3+(i&1)]);P(X,Y,UM);P(X-1,Y+2,C.weiss[1])}}
function behang(x,y,w,l,k){for(var i=0;i<w/4;i++){var X=x-w/2+i*4,m=l*(.4+hs(i,k,4)*.7);for(var s=0;s<m;s++)kas(X+sin(s/4+i)*1.6,y+s,3,1,T(C.tang,.72-s/m*.4+(hs(i,s>>1,k)-.5)*.3,i,s))}}
function felsen(k){klu(6,-20,46,32,C.fels,{k:k,unten:10,v:.52,rau:.28,korn:.3,moos:.34});klu(-28,-5,26,20,C.fels,{k:k+1,v:.46,unten:12,rau:.3,korn:.3});klu(40,3,14,10,C.fels,{k:k+2,v:.5,rau:.3});behang(-26,-16,26,18,k);behang(24,-12,30,17,k+2);pocken(6,-16,24,8,22,k);pocken(-30,-2,14,5,8,k+3);klu(6,10,46,5,C.wehe,{v:.3,rau:.2})}
function treibholz(k){var i;brett(-58,4,44,-14,17,HO,{rund:1,k:k,w2:12,rinde:1,v:.62});brett(-20,-6,-34,-38,8,HO,{rund:1,w2:3,k:k+1,v:.66});brett(10,-12,26,-44,7,HO,{rund:1,w2:2,k:k+2,v:.62});brett(-30,-30,-46,-36,4,HO,{rund:1,k:3});for(i=0;i<7;i++){var a=-1.5+i*.5;brett(42,-13,42+cos(a)*24,-13+sin(a)*24,5,HO,{rund:1,w2:2,k:k+i})}klu(43,-13,9,11,HO,{v:.5,k:k});for(i=0;i<5;i++)kas(-44+i*19,-1-i*3,2,2,UM);behang(-6,0,30,9,k)}
function hafer(k){klu(0,4,42,9,C.wehe,{v:.6,rau:.2,k:k});for(var i=0;i<54;i++){var x=(hs(i,k,7)-.5)*60,l=20+hs(i,k,1)*24-abs(x)*.3,n=(hs(i,k,2)-.4)*.6+x*.008;for(var s=0;s<l;s++){var q=s/l;P(x+n*s*(1+q*1.4),6-s+q*q*6+hs(i,k,3)*4,T(kalt?C.halm:i%3?C.gruen:C.halm,.18+q*.62+(hs(i,k,4)-.5)*.2,i,s))}if(i%9===0){var X=x+n*l*2.3,Y=12-l;for(s=0;s<8;s++)kas(X+n*s,Y-s,2,1,C.halm[5])}}}
// Das Wrack: Rumpf mit Rippen, halb im Sand. „Unsinkbar“, zweiter Versuch
function wrack(k){var i,x,y;function o(x){return-44-pow(abs(x)/150,2.2)*52-(x<0?10:0)}
 for(i=0;i<9;i++){x=-112+i*27;var h=58-abs(i-3)*4+hs(i,k,1)*22;for(var s=0;s<h;s++)kas(x+sin(s/h*1.8)*11-3,o(x)+16-s,8-(s/h*4|0),1,T(BR,.62-(s/h)*.12+(hs(i,s>>2,2)-.5)*.2,i,s))}
 for(x=-150;x<=140;x++){var u=16-pow(abs(x)/150,3)*34;for(y=flo(o(x));y<u;y++){var z=(y-o(x)),pl=flo(z/9),loch=rau((x+400)/34,pl*1.7,k%77)>.66&&pl>0||x>96+hs(pl,3,k%77)*40;if(loch){if(x<100&&z>10)Q(x,y,C.glut,.1+((x+300)%27<6?.5:0))}else Q(x,y,pl===0?C.rot:BR,(pl===0?.5:.56)-(z/90)*.18+(hs(pl,flo((x+pl*31+400)/62),5)-.5)*.2-(z%9<1.6?.3:z%9<3?-.1:0)+(rau(x/26,y/2,3)-.5)*.26);if(!loch&&(x+pl*31+400)%62<2)P(x,y,BR[1])}}
 brett(-150,-106,-164,-138,9,BR,{rund:1,k:2,w2:6});klu(-165,-140,8,8,BR,{v:.62,rau:.05});ringe(-165,-140,3);brett(28,-30,44,-150,8,BR,{rund:1,k:7,zack:9});brett(8,-118,82,-128,5,BR,{rund:1,k:8});lin(80,-126,120,-52,C.seil[3],2);lin(12,-118,-60,-56,C.seil[3],2);
 for(x=0;x<34;x++)for(y=0;y<46-x*.6+hs(x>>2,2,k)*14;y++)if(hs(x>>2,y>>3,6)>.1)Q(12+x,-114-x*.13+y,(x>>3)&1?C.weiss:C.rot,.6+sin(x/4+y/9)*.14);
 behang(-70,-8,60,20,k);pocken(-40,4,60,5,26,k);bsch(-62,-36,104,'wrack',3,-.03);klu(-30,16,96,8,C.wehe,{v:.56,rau:.16});klu(90,14,54,8,C.wehe,{v:.6,rau:.2})}
function ringe(x,y,r){for(var a=0;a<6.3;a+=.2)P(x+cos(a)*r,y+sin(a)*r,BR[1])}
// Der Bug einer Galeere mit aufgemaltem Auge. Es hat alles gesehen
function bug(k){var x,y;for(y=-128;y<12;y++){var q=(y+128)/140,l=-26-34*sin(q*1.9)+(q<.16?(.16-q)*90:0),r=y<-92?l+15+ma(0,y+102)*4:78-q*8+(rau(1,y/8,k%77)-.5)*34;for(x=flo(l);x<=r;x++){var z=(y+x*.16+300)%11,p=flo((y+x*.16+300)/11),ba=p===21||p===22;Q(x,y,ba?C.blau:p===19?C.bronze:p<20?C.rot:BR,.6-(x-l)*.004-(z<1.6?.28:z<3?-.1:0)+(rau(x/24,y/2.4,4)-.5)*.3-(x-l<4?-.16:0))}}
 for(var a=0;a<5;a+=.04){var R1=17-a*2.6;kas(-14+cos(a+2.4)*R1,-140+sin(a+2.4)*R1,7,7,T(C.bronze,.6-sin(a)*.2,a*9,1))}brett(-36,-108,-22,-132,9,C.bronze,{rund:1});
 // Rammsporn
 [[-4,0],[4,3]].forEach(p=>{brett(-52,-10+p[0],-88+p[1],-6+p[0]*1.5,8,C.bronze,{rund:1,v:.62,w2:5})});kas(-60,-18,6,20,C.bronze[3]);
 // Auge mit Träne
 for(y=-14;y<15;y++)for(x=-24;x<25;x++){var e=x*x/576+y*y/(y<0?140:90);if(e<1.35)P(-14+x,-70+y,e>1?UM:hyp(x+3,y+1)<5?UM:hyp(x+3,y+1)<9?C.blau[2+(y<0)]:C.weiss[y<-5?3:5])}kas(-19,-74,3,3,C.weiss[5]);lin(-40,-88,14,-92,UM,4);for(y=0;y<17;y++)kas(-22-(y>10?1:0),-58+y,y>10?5:3,1,C.blau[4]);
 behang(18,-18,34,18,k);pocken(10,0,34,5,16,k);bsch(24,-30,94,'bug',5,.04);klu(4,14,66,8,C.wehe,{v:.56,rau:.18})}
// Hochsitz der Strandwache, unbesetzt
function stuhl(k){var i;brett(-14,-104,-22,-2,5,HO,{k:3,v:.4});brett(18,-104,24,-2,5,HO,{k:4,v:.4});brett(-22,-100,-36,10,7,HO,{k:1,v:.64});brett(24,-100,38,10,7,HO,{k:2,v:.6});brett(-32,-22,34,-22,5,HO,{k:6,v:.6});brett(-22,-152,-22,-100,6,HO,{k:7,v:.66});brett(24,-150,24,-100,6,HO,{k:8,v:.56});for(i=0;i<3;i++)brett(-24,-146+i*13,26,-145+i*13,10,HO,{k:9+i,v:.6-i*.06,zack:3});brett(-30,-102,32,-102,9,HO,{k:13,v:.72,zack:3});brett(-34,-116,-18,-116,5,HO,{k:3,v:.7});brett(20,-116,36,-116,5,HO,{k:3,v:.7});
 // Schirm aus Segeltuch, Helm auf dem Sitz, daneben die Pfeife am Nagel
 brett(2,-196,2,-150,4,HO,{rund:1});for(var x=-46;x<47;x++)for(var y=-192;y<-160;y++){var o=-190+x*x*.011,s=abs(((x+46)/15.4)%1-.5);if(y>o&&y<-172+s*9+abs(x)*.1&&!(x>14&&x<24&&y>-182&&hs(x>>1,y>>1,2)>.3))Q(x+2,y,flo((x+46)/15.4)&1?C.blau:C.weiss,.7-x*.006-(y-o)*.012)}
 klu(2,-115,12,10,C.bronze,{rau:.03,v:.62,unten:-107});kas(-9,-108,23,3,C.bronze[6]);for(i=0;i<16;i++)kas(-6+i,-127-abs(8-i)*-.4,1,5,C.rot[2+i%3]);lin(33,-92,33,-82,C.seil[4]);klu(34,-79,4,3,C.bronze,{v:.7,rau:0});brett(-44,8,-30,-128,3,BR,{rund:1});klu(-29,-133,3,8,C.eisen,{v:.7,rau:.05});
 bsch(0,-92,98,'wache',5,0);for(i=0;i<3;i++)brett(-27-i*3,-38+i*16,29+i*3,-38+i*16,4,HO,{k:i+20,v:.7});wehe(-30,12,20,5,1);wehe(34,12,18,5,2)}
// Rettungsboot für vierzig, gebaut für eine Katze
function boot(k){var x,y;brett(-40,8,40,8,7,BR,{rund:1,k:2});for(x=-46;x<47;x++){var o=-24-x*x*.007,u=4-x*x*.006;for(y=flo(o);y<u;y++)Q(x,y,y<o+5?C.rot:C.weiss,.68-(y-o)*.01-x*.003-((y-o)%7<1.4?.22:0)+(rau(x/14,y/2,k)-.5)*.2)}
 for(x=-38;x<39;x++)for(y=0;y<4;y++)P(x,-24-x*x*.007-y+1,y>2?HO[6]:C.glut[1]);brett(-8,-32,8,-32,5,HO,{v:.7});brett(-54,-4,34,-44,4,HO,{rund:1,v:.66});brett(34,-44,46,-50,9,HO,{v:.66});ring(-28,-12,7,6,C.seil[4],3);
 brett(-52,10,-52,-52,4,HO,{});brett(26,-26,26,-52,4,HO,{});bsch(-12,-68,88,'boot',5,.03);wehe(-30,12,30,5,1);wehe(30,12,26,5,2)}
// Hütte aus Treibgut mit ausgefranstem Dach, vorläufig
function huette(k){var i,j,x,y;for(i=0;i<13;i++){x=-68+i*11.4;if(i>4&&i<8)continue;brett(x,8,x+(hs(i,k,1)-.5)*3,-86-hs(i,k,2)*5,11,i%4===1?BR:i%5===2?C.blau:HO,{k:k+i,v:.5+hs(i,k,3)*.2})}
 for(y=-84;y<9;y++)for(x=-17;x<19;x++)Q(x,y,C.glut,.04+(x>12?.1:0));for(x=-16;x<4+sin(1)*2;x++)for(y=-80;y<-6+hs(x>>2,1,k)*9;y++)Q(x,y,(y+90)%18<9?C.weiss:C.rot,.5+sin(x/2.6)*.22);
 brett(-78,-88,80,-92,7,BR,{rund:1,k:3});brett(-20,8,-20,-88,6,BR,{rund:1,k:5});brett(21,8,21,-88,6,BR,{rund:1,k:6});
 // Dach: Lagen aus Palmwedeln, Enden ungleich
 for(j=0;j<5;j++)for(i=0;i<34;i++){var X=-92+i*5.6+(j&1)*3,m=1-j*.15,Y=-92-j*13;if(hs(i,j,k)<.05)continue;var l=16+hs(i,j,k+1)*13;for(var s=0;s<l;s++)kas(X*m+s*X*.0022,Y-10+s,4-(s/l*2|0),1,T(j%2?C.halm:kalt?C.tang:C.halm,.3+j*.05+hs(i,j,k+2)*.34-s/l*.22+(s<3?.12:0),i,s))}
 brett(-46,-160,50,-158,6,BR,{rund:1,k:9,zack:6});for(i=0;i<5;i++)lin(-34+i*18,-164,-30+i*18,-152,C.seil[5],2);
 // Strichliste, Laterne, Hängematte ohne Baum
 for(i=0;i<19;i++)if(i%5<4)lin(-64+i*2.3+(i/5|0)*2,-62+(i>9?11:0)-(i>9?25:0)*0,-64+i*2.3+(i/5|0)*2,-55+(i>9?11:0),C.weiss[5]);lin(48,-88,48,-74,C.eisen[3]);kas(43,-74,11,14,C.eisen[2]);kas(45,-72,7,10,nacht||abend?C.feuer[4]:C.weiss[2]);kas(48,-72,1,10,C.eisen[2]);
 bsch(52,-46,84,'huette',7,-.03);klu(-54,6,22,6,C.wehe,{v:.6});wehe(56,12,34,6,2)}
// Mast mit Krähennest, schief im Sand
function mast(k){var m=y=>{return(y+4)*-.1};brett(m(8),10,m(-226),-226,10,BR,{rund:1,w2:6,k:k,v:.56});var x=m(-168);brett(-36+x,-196,46+x,-204,5,BR,{rund:1,k:2});for(var i=0;i<9;i++)brett(x-19+i*4.8,-188,x-15+i*3.8,-160,4,BR,{k:i,v:.62-i*.03});brett(x-22,-188,x+24,-188,5,BR,{v:.7});brett(x-17,-164,x+19,-164,4,BR,{v:.44});
 for(i=0;i<9;i++)lin(-30+i*2+x*0,-10-i*17,-10+i*2.6,-11-i*17,C.seil[4]);lin(-34,6,x-15,-160,C.seil[3],2);lin(-12,6,x-3,-160,C.seil[3],2);lin(44+x,-202,34,2,C.seil[2]);kas(32,-2,4,10,BR[4]);klu(x-8,-192,8,6,C.leder,{v:.6});ringe(x+6,-176,3);bsch(4,-70,84,'mast',4,-.05);wehe(-4,12,30,6,1)}
// Frachtstapel
function kisten(k){kiste(-24,6,52,42,3);kiste(30,8,46,38,7);kiste(-2,-34,50,36,5);[[-24,-14],[30,-11]].forEach((p,i)=>{lin(p[0]-18,p[1]-14,p[0]+16,p[1]+14,BR[1],3)});[-14,-2,10].forEach((x,i)=>{klu(x,-74,8,5,C.seil,{v:.62,k:i});kas(x-7,-79,14,2,C.rot[3])});klu(48,8,13,8,C.fels,{v:.5});bsch(-2,-62,94,'kisten',6,.02);behang(-34,-32,20,14,k);wehe(-20,12,44,6,1);wehe(44,13,22,5,2)}
function kiste(x,y,w,h,k,r){for(var i=0;i<3;i++)brett(x-w/2,y-h+(i+.5)*h/3,x+w/2,y-h+(i+.5)*h/3,h/3-1,r||BR,{v:.6,k:k+i,zack:2});brett(x-w/2+3,y-h,x-w/2+3,y,5,r||BR,{v:.72});brett(x+w/2-3,y-h,x+w/2-3,y,5,r||BR,{v:.5})}
var DEFS={baum:baum,fels:felsen,holz:treibholz,gras:hafer,wrack:wrack,bug:bug,stuhl:stuhl,boot:boot,huette:huette,mast:mast,kisten:kisten};
function gross(art,k){var G=GROSS[art],w=G[2]-6;return bild(w,G[1]+90,w>>1,G[1]+58,()=>{DEFS[art](k);if(art==='baum'){wehe(-4,11,22,6,k);if(!vorrat.k&&k<900){vorrat.k=1;bsch(0,-34,74,'baum',4,-.04)}}},{um:art==='gras'?1:2,schnee:6})}
function vorrat(art,v){var S=vorrat.S,n=art+v;return S[n]||(S[n]=gross(art,v*7+903))}
function male(g,d){d.zier!=null?stelle(g,vorrat(d.art,d.zier),d.flip):stelle(g,gross(d.art,d.v%60))}

function sandale(x,y,k){for(var j=-3;j<4;j++)for(var i=-10;i<11;i++)if(i*i/100+j*j/(i>0?12:8)<1)P(x+i,y+j,C.leder[j>1?2:5]);lin(x-3,y-3,x+4,y+3,C.leder[1],2);lin(x+4,y-3,x+4,y+2,C.leder[1],2);P(x+4,y-1,C.bronze[6])}
function schaedel(x,y,k,r){r=r||KN;klu(x,y-8,8,8,r,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,r[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function feder(x,y,l,n){for(var i=0;i<l;i++){var q=i/l,w=q<.25?0:4*sin((q-.25)/.75*2.8);for(var u=-w;u<=w;u++)P(x+n*i+u,y-i,u===0?KN[4]:C.glut[ma(1,3-(abs(u)>w-1?0:1)+(q>.85?2:0))]);if(!w)P(x+n*i,y-i,KN[4])}}
function arm(ax,ay,bx,by){knochen(ax,ay,bx,by);var a=Math.atan2(by-ay,bx-ax);for(var i=-1;i<3;i++)lin(bx,by,bx+cos(a+(i-.5)*.35)*8,by+sin(a+(i-.5)*.35)*8,KN[5])}

// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
// Meer: d = Abstand zum Ufer. Zum Horizont hin feiner und dunkler, am Ufer flach und hell, davor zwei brechende Wellen
var HZ=118;
function meer(x,y,d){var p=ma(.04,mi(1,(y-112)/190)),f=pow(ma(.04,(y-112)/190),.55)*30,r=flo(f),h=f-r,q=1-abs(h*2-1),Y=(y-112)/6.3,w=rau(x/(7+mi(r,30)*1.5)+r*37,r*.7,71)*q+rau(x/60,Y,70)*(1-q),g=rau(x/(4+mi(r,30)*.55)+r*91,r,72)*q,e,a=d+(rau(x/140,3,73)-.5)*26,fl=ma(0,1-d/50),br=0;
 [[34,6],[82,4]].forEach(q=>{var e=a-q[0],m=rau((x+y)/110+q[0],3,74)-.42;if(m>0){if(e>0&&e<q[1]*mi(1,m*7)+rau(x/7,q[0],75)*3)br=1;else if(e>0&&e<20*mi(1,m*7)&&hs(x>>1,y>>1,76)>.72+e*.012)br=1;else if(e<=0&&e>-7)br=-.5}});
 if(br>0&&hs(x>>1,y>>1,75)>.12)return T(C.schaum,.55+w*.6,x,y);if(d<9&&w>.42)return T(C.schaum,.35+w*.5,x,y);
 if(d>12&&(abend||nacht)){e=abs(x-LA.sx)/((abend?52:26)+(y-HZ)*.5);if(e<1&&w*.6+g*.7+rau(x/11,y/2.2,78)*.5>.66+e*.4)return abend?C.gold[e<.5?1:0]:C.gold[2]}
 return T(C.see,.13+p*.1+fl*.52+w*.26+(g>.68?.2:0)+(br<0?.13:0)+(p<.08?.12:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 trockener Sand, 2 Kies, 3 Rippelwatt, 4 Muschelbank, 5 Weg, 6 nasser Sand, 7 Pflaster, 8 Dünengras, 9 Meer, 10 Felsplatte, 12 Tümpel
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,e,sd=b.seed%9973;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);var TI=new Float32Array(GB*GH);
 function furche(x,y,r){for(var j=run((y-r*.8-OY)/2),J=run((y+r*.8-OY)/2);j<=J;j++)for(var i=run((x-r)/2);i<=run((x+r)/2);i++){var q=1.5-1.5*hyp((i*2-x)/r,(j*2+OY-y)/r/.8),o=j*GB+i;TI[o]=ma(TI[o],mi(1,q))}}
 var n1=R2(260,120,1),n2=R2(70,40,2),n3=R2(20,13,3),n4=R2(300,140,4),n5=R2(320,120,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(230,110,8),n9=R2(250,130,9),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),gl=netz((x,y)=>{return rau(x/90,y/7,sd+20)*.7+rau(x/24,y/4,sd+21)*.3}),
  rp=netz((x,y)=>{return(y*.98+x*.1)/(6.5+y/300)+(rau(x/170,y/80,93)-.5)*3.6+(rau(x/34,y/40,94)-.5)}),
  tu=netz((x,y)=>{return L.tu.reduce((m,p)=>{return mi(m,hyp((x-p[0])/p[2],(y-p[1])/p[3]))},9)}),U=[];
 for(i=0;i<GB;i++)U[i]=L.ufer(i*2);
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*6+n3(i,j)*7+n7(i,j)*2.2+hs(i,j,4)*.9;
 for(n=0;n<900;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,6+z()*9,3+z()*4,z()*3,1+z()*1.8,.5)}
 // Spuren: Holzbein (rechts ein Fuß, links ein Loch) kommt aus dem Meer; eine Schleifspur mit zehn Fingern führt hinein
 var SP=[];function sp(x,y,w,art,s){if(!L.trocken(x,y,12)||H.lauf&&H.lauf.rand(x,y)<14)return;var X=x-sin(w)*s,Y=y+cos(w)*s*.7;if(art&&s<0)druck(X,Y,3.6,3,0,6,1.4);else{druck(X,Y,8,4,w,4,1.1);druck(X-cos(w)*9,Y-sin(w)*8,3.6,3.2,w,4,.7);SP.push([X+cos(w)*9,Y+sin(w)*8,w])}}
 var F1=[[1040-L.seite*430,1],[1040+L.seite*250,0]];F1.forEach((f,m)=>{x=f[0];y=L.ufer(x)+14;a=1.3+z()*.4;for(i=0;i<46;i++){a+=(z()-.5)*.34+(y>560?-.05*L.seite*(m?1:-1):0);x+=cos(a)*15;y+=sin(a)*13;sp(x,y,a,f[1],i%2?6:-6)}});
 var DX=1040+(z()-.5)*380,DY=L.ufer(DX);for(i=0;i<17;i++){x=DX+sin(i/5)*8;y=DY+i*9;if(H.lauf&&H.lauf.rand(x,y)<20)break;druck(x,y,15,8,0,3,.5);for(j=-2;j<3;j++)if(j)druck(x+j*(j%2?9:8),y+5,1.8,6,0,4,.4)}
 // Der Wunsch in der Mitte, mit dem Fuß geschrieben: HELP durchgestrichen, darunter WINE
 if(!H.lauf&&!b.strasse)[['gross1',722],['gross2',852]].forEach((s,m)=>{var W=wort(t(s[0])),k=10;for(i=0;i<W.p.length;i+=2){x=1040+(W.p[i]-W.b/2)*k+(hs(i,m,1)-.5)*3+(m?6:0);y=s[1]+(W.p[i+1]-6)*k*.78+(hs(i,m,2)-.5)*3+sin(x/90)*5;furche(x,y,8.6)}if(!m)for(x=1050;x<1040+W.b*5+12;x+=4)for(i=0;i<2;i++)furche(x,s[1]-4+i*19+(x-1050)*(i?-.06:.05)+sin(x/20+i)*4,6)});for(i=0;i<GB*GH;i++)hoch[i]-=TI[i]*6;
 var schnee=b.schnee,br=b.strasse===2?37:24,kg=kalt?.47:.6,mg=.625;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nw(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.12,a0=U[i]-y,w=ma(a0,nn)+pow(ma(0,1-abs(a0-nn)/90),2)*22,c,art,k=li(i,j);
  if(w>fr*12){art=9;c=meer(x,y,w)}
  else{e=-w;var d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,v=.62+d*.04+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.05,mitte=ma(0,.98-k),
    pr=n5(i,j)*.76+n2(i,j)*.24+fr*.3-mitte*.35,sa=n8(i,j)*.78+n2(i,j)*.22+fr*.34-mitte*.5,st=n4(i,j)*.7+n2(i,j)*.3+fr*.4-mitte*.45,ro=n9(i,j)*.8+n2(i,j)*.2+fr*.34+(k>1?.05:0)-mitte*.5,pl=n1(i,j)*.7+n2(i,j)*.3+fr*.4-mitte*.6,
    ww=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),tp=tu(i,j)+fr*.5,nas=e<44+fr*50+(n2(i,j)-.5)*60,gz=gl(i,j);
   if(ww<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.14?T(C.sand,v,x,y):fx<2||fy<2?C.sand[2+(h>.5)]:T(C.pflaster,v+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;q=abs(abs(y-H.wegY(x))-11);c=T(C.lehm,v+.06-(q<4?.13:0)+(q>4&&q<7?.06:0),x,y)}}
   else if(tp<1){art=12;c=T(C.see,.36+tp*tp*.42+(gz-.5)*.5+(tp>.9?.1:0),x,y);if(tp>.94&&h>.4)c=C.schaum[1]}
   else if(tp<1.42){art=6;c=T(C.nass,v-.16+(tp-1)*.6+(gz>.62?.12:0),x,y)}
   else if(nas){art=6;c=gz>.57&&e<60?T(C.glanz,.2+(gz-.57)*3+(h-.5)*.2,x,y):T(C.nass,v-.1+mi(.2,e*.003),x,y)}
   else if(pl>.69){art=10;q=abs(dr(x,y,60,34,44)-.5);c=q<.014?C.platte[0]:T(C.platte,v-.08+(dr(x,y,14,9,45)-.5)*.5+(q<.03?.14:0),x,y);if(dr(x,y,26,14,46)>.66)c=T(C.moos,v-.26+(h-.5)*.2,x,y);else if(h>.975)c=C.weiss[3]}
   else if(pr>.565){art=3;q=sin(rp(i,j)*6.283);var tief=pr>.6&&q<-.5;c=tief?T(C.glanz,.3+(gz-.4)*1.4,x,y):T(q>.1?C.sand:C.nass,q>.1?v-.12+q*.08:v+.2+q*.1,x,y)}
   else if(sa>mg){art=4;var u=x/9+dr(x,y,14,9,61)*4,f=y/6.5+hs(flo(u),1,62)*2;a=flo(u);q=flo(f);u-=a+.5;f-=q+.4;e=hs(a,q,63);n=u*u+f*f;c=e<.16||n>.16+e*.12?T(C.sand,v-.1-(f>.3?.12:0)+(h-.5)*.2,x,y):T(e>.93?C.kies:C.musch,v+.1+(e-.5)*.34-u*.3-f*.4-(abs(u*9%2)<.7?.1:0),x,y);if(sa<mg+.03&&h>.35)c=T(C.sand,v,x,y)}
   else if(st>kg){art=2;a=flo(x/11+dr(x,y,20,14,64)*2);q=flo(y/7+hs(a,2,65)*.8);u=x/11+dr(x,y,20,14,64)*2-a-.5;f=y/7+hs(a,2,65)*.8-q-.5;e=hs(a,q,66);n=u*u+f*f;c=n>.2+e*.06||e<.12?T(C.nass,v-.18,x,y):T(e>.86?C.stamm:C.kies,v+(e-.5)*.4-(u*.5+f*.8)*.5,x,y);if(st<kg+.025&&h>.4)c=T(C.sand,v,x,y)}
   else if(ro>.6){art=8;c=T(h>.8-(ro-.6)*2?C.halm:C.sand,h>.8-(ro-.6)*2?.5+d*.04:v-.03,x,y)}
   else{art=1;c=T(TI[o]>.3?C.nass:C.sand,v+(TI[o]>.3?.16:0)+(h-.5)*.05+(e<120?-(120-e)*.0012:0),x,y)}
   if(schnee&&art!==12&&!nas&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>.32){c=T(C.schnee,.5+d*.06+(n1(i,j)-.5)*.3,x,y);art=0}}
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 if(H.lauf){var ZK=200,alt=Z.d.slice(0,2080*ZK),A0=ART.slice(0,GB*(ZK>>1));H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
  // Der Weg führt ins Meer: unter Wasser scheint er noch ein Stück durch
  for(j=0;j<ZK;j++)for(x=0;x<2080;x++){y=OY+j;e=U[x>>1]-y;if(e<=0||A0[(j>>1)*GB+(x>>1)]!==9)continue;o=j*2080+x;ART[(j>>1)*GB+(x>>1)]=9;if(Z.d[o]===alt[o])continue;q=ma(0,.62-e/46);var c0=alt[o],c1=Z.d[o],mx=s=>{return run((c0>>s&255)*(1-q)+(c1>>s&255)*q)};Z.d[o]=pack(mx(0),mx(8),mx(16))}}
 for(n=0;n<24000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.92:1.07);
 SP.forEach(p=>{for(i=-2;i<3;i++){x=p[0]-sin(p[2])*i*2.4+cos(p[2])*(2-abs(i));y=p[1]+cos(p[2])*i*1.9+sin(p[2])*2;ton(x,y,.72);ton(x+1,y,.76)}});
 // Schaumkante an der Wasserlinie
 for(x=0;x<2080;x++){y=U[x>>1];if(nw(x>>1,(y-OY)>>1)>-60)continue;n=2+rau(x/16,1,sd)*4;for(j=0;j<n;j++)if(artBei(x,y+j-2)===9||artBei(x,y+j-2)===6)P(x,y+j-2,T(C.schaum,.95-j*.1,x,j));if(rau(x/40,4,sd)>.5&&x%3)P(x,y+9+rau(x/22,2,sd)*12,C.schaum[1])}
 // Spülsaum: zwei Linien Treibgut, die untere von der letzten Sturmflut
 function saum(f,dicht,k){for(x=0;x<2080;x+=2.2){if(z()>dicht*(.45+rau(x/70,k,sd)))continue;y=f(x)+(z()-.5)*13;q=artBei(x,y);if(q===9||q===12||q===5||q===7||x>1980&&b.wasser===2||y<OY+8||H.lauf&&H.lauf.rand(x,y)<4)continue;n=z();if(n<.4)tang(x,y,9+z()*24,z()*6.28,flo(z()*99));else if(n<.62)muschel(x,y,flo(z()*9));else if(n<.8){a=z()*.8-.4;e=5+z()*15;ton(x,y+2,.8);lin(x,y,x+cos(a)*e,y+sin(a)*e*.6,HO[3+flo(z()*4)],z()<.3?2:1)}else for(i=0;i<5;i++)ton(x+z()*8,y+z()*5,.72)}}
 saum(x=>{return L.ufer(x)+66+(rau(x/110,8,sd)-.5)*34},.62,1);saum(x=>{return 590+(rau(x/300,9,sd)-.5)*250+pow(abs(x-1040)/1040,2)*170-(abs(x-1040)<460?70:0)},.4,2);saum(x=>{return 1150+(rau(x/260,11,sd)-.5)*150},.5,3);
 // Steine, Muscheln und Krabbenlöcher (die Krabben sind gerade weg)
 for(n=0;n<2600;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q===9||q===7||q===0||q===12||z()<(q===2||q===10?.5:.9))continue;i=1.2+z()*z()*(li(x>>1,(y-OY)>>1)<.55?1.8:4.6);for(j=0;j<i;j++)ton(x+i*.5+j,y+i*.6+1,.76);klu(x,y,i,i*.68,z()<.6?C.kies:C.stamm,{rau:.18,v:.64,korn:.1,k:n})}
 for(n=0;n<240;n++){x=z()*2080;y=300+z()*1130;q=artBei(x,y);if(q===1||q===3||q===6||q===8)if(li(x>>1,(y-OY)>>1)>.6||z()<.2)muschel(x,y,n)}
 for(n=0;n<9;n++){x=z()*2080;y=420+z()*800;if(artBei(x,y)!==1&&artBei(x,y)!==6)continue;for(i=0;i<5;i++){a=x+(z()-.5)*70;e=y+(z()-.5)*34;for(j=0;j<16;j++)ton(a+(z()-.3)*18,e+(z()-.3)*9,.82);klu(a,e,3.4,2.2,C.nass,{v:.02,rau:.1,korn:0});kas(a-3,e-3,6,1,C.sand[6])}}
 // Tümpel: Tang, Muscheln und ein Himmelsstreif darin, Steine am Rand
 L.tu.forEach((p,m)=>{for(i=0;i<9;i++){a=z()*6.28;klu(p[0]+cos(a)*p[2]*1.04,p[1]+sin(a)*p[3]*1.1,5+z()*9,4+z()*5,C.platte,{k:i+m*9,v:.5,moos:z()<.5?.4:0,rau:.25})}for(i=0;i<4;i++)tang(p[0]+(z()-.5)*p[2],p[1]+(z()-.3)*p[3],12+z()*16,z()*6,i);muschel(p[0]-p[2]*.3,p[1]+3,m);for(i=0;i<3;i++)lin(p[0]-p[2]*.4+i*9,p[1]-p[3]*.5+i*4,p[0]+p[2]*(.1+i*.12),p[1]-p[3]*.5+i*4,C.glanz[3])});
 // Strandhafer
 var GR=[];for(n=0;n<2300;n++){x=z()*2080;y=OY+150+z()*1096;q=artBei(x,y);if(!(q===8&&z()<.75||q===1&&z()<.07||q===2&&z()<.1)||li(x>>1,(y-OY)>>1)<.62&&z()<.85||y<L.ufer(x)+90)continue;GR.push([x,y,q,z()])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{x=p[0];y=p[1];var hb=8+p[3]*13,r=p[3]<.55&&!kalt?C.gruen:C.halm;for(i=0;i<14;i++)ton(x+3+i,y+1+(i>>3),.82);for(i=0;i<9;i++){var ne=(i-4)*.17+.16,l=hb*(.6+hs(i,x|0,83)*.6);for(var s=0;s<l;s++){q=s/l;P(x+i*1.3-5+ne*s*(.5+q),y-s,r[mi(r.length-1,run(1+q*4))])}}});
 if(nacht){mond(Z.d,.5);for(i=0;i<Z.d.length;i++)Z.d[i]|=0xff000000}
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}
function tang(x,y,l,a,k){for(var s=0;s<l;s++){a+=sin(s/5+k)*.16;x+=cos(a)*1.2;y+=sin(a)*.7;var w=2+(hs(s>>1,k,1)*2.4|0);ton(x+2,y+w+1,.76);kas(x-(w>>1),y-(w>>2),w+1,w,T(C.tang,.36+sin(s/3+k)*.2+(hs(s,k,2)-.5)*.3,s,k));if(s%7===3)kas(x+(k&1?3:-4),y-1,2,2,C.tang[5])}}
function muschel(x,y,k){var r=[C.musch,C.weiss,C.musch,C.blau,C.rot][k%5].slice(-4),i;x=flo(x);y=flo(y);for(i=0;i<5;i++)ton(x-1+i,y+3,.76);if(k%3===1){for(i=0;i<7;i++)kas(x-3+i,y-1+(i>>2),1,3-(i>>1)*.6+1,r[mi(3,i%2+1+(i<3))])}else{for(i=-3;i<4;i++){var h=run(sqrt(12-i*i));for(var j=0;j<h;j++)P(x+i,y+2-j,i%2?r[1]:r[3])}kas(x-1,y+2,3,1,r[0])}}

// Ferne: Himmel mit Wolken, Meer bis zur Kimm, Leuchtturm mit seinen Erfolgen, eine Insel für einen, Schiffe in verschiedenen Stadien des Untergangs
function ferne(g){var N=230,s=b.seed%997,x,y,i,c,sm=-LA.seite,m=LA.sx;Z=puffer(0,0,2080,N);
 var HI=abend?R('3a3560 6d4070 a84a5c dc6a46 f39a4e fbcb74 ffe9ae'):nacht?R('091028 0f1a36 17284a 223a60 34547c'):kalt?R('7f98a6 94a9b2 aabbbf c0ccca d6dcd4 e6e8de'):R('3f97cc 5eb0da 86c8e2 aeddea d2edee eef8ee'),WO=abend?R('8a4a68 c4605c ee8c5a fbbf7c'):nacht?R('18243e 24344f 34486a 4a6284'):R('b9d0da d3e2e6 eaf2f2 ffffff');
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){var st=0;if(y>=HZ)c=meer(x,y,ma(0,LA.ufer(x)-y));else{c=T(HI,.02+y/HZ*.97+(rau(x/240,y/8,s)-.5)*.08,x,y);var wo=rau(x/170,y/20+s,81)*.62+rau(x/46,y/9,82)*.38;if(wo>.63-(kalt?.1:0)&&y>6)c=T(WO,(wo-.6)*4.4+(rau(x/46,(y+4)/9,82)<rau(x/46,(y-3)/9,82)?-.2:.2),x,y);else if(nacht&&hs(x,y,s)>.991)st=c,c=hex(hs(x,y,3)<.3?'ffe9c0':'eaf0f6')}Z.d[y*2080+x]=c;Z.d[y*2080+x+1]=st||c}
 // Sonne: tagsüber hoch, abends halb im Meer; nachts der Mond. Darunter die Straße aus Licht
 var sx=m;if(!nacht){var R0=abend?52:26,sy=abend?HZ-14:36;for(y=-96;y<97;y++)for(x=-96;x<97;x++){var r2=hyp(x,y);if(sy+y<0||sy+y>=HZ)continue;if(r2<R0)P(sx+x,sy+y,abend?hex(y<-10?'fff2b8':y<12?'ffdf86':'ffc05e'):hex('fffdf0'));else if(r2<R0+44&&(hs(x>>1,y>>1,4)-.5)*.5+(r2-R0)/44<.42)P(sx+x,sy+y,abend?hex('fcae5c'):hex('f2fbf0'))}}
 else for(y=-34;y<35;y++)for(x=-34;x<35;x++)if(x*x+y*y<1120)P(sx+x,50+y,rau(x/9+9,y/9,3)>.6?hex('c4d0dc'):hex('f6f7ea'));
 // Kap mit Bäumen auf der Seite des Wracks
 var KP=abend?R('3a2c40 503848 6c4a4c 8c6250'):kalt?R('46585a 586c6a 6d807a 86968c'):R('3c6a5c 4f8268 6a9a76 8cb488');for(x=0;x<430;x++){var h=(1-pow(x/430,1.4))*46+rau(x/30,1,s)*13*(1-x/430)+(rau(x/7,2,s)-.5)*6;for(y=0;y<h;y++)P(sm>0?x:2079-x,HZ+4-y,T(KP,y<8?.95-hs(x>>2,y>>1,2)*.4:.3+y/h*.4+(rau(x/9,y/5,s)-.5)*.5,x,y))}
 // Insel für einen: Palme, Rauchzeichen, Schild (unleserlich, vermutlich „besetzt“)
 var ix=m+sm*270;for(x=-46;x<47;x++)for(y=0;y<9*(1-x*x/2116);y++)P(ix+x,HZ+8-y,C.sand[abend||nacht?2:5]);for(i=0;i<34;i++)kas(ix+sin(i/16)*9,HZ+2-i,2,1,C.stamm[1]);for(i=0;i<8;i++){var a=-3.2+i*.5;lin(ix+9,HZ-32,ix+9+cos(a)*17,HZ-32+sin(a)*8+5,C.gruen[1+i%2],2)}lin(ix-22,HZ+2,ix-22,HZ-7,UM);kas(ix-27,HZ-12,11,6,HO[5]);
 // Leuchtturm, rundherum seine Kundschaft
 var tx=m-sm*560;for(x=-64;x<65;x++){h=16*(1-pow(abs(x)/64,2))+rau(x/8,1,s)*7;for(y=-3;y<h;y++)P(tx+x,HZ+8-y,T(C.fels,.5-x*.004+(hs(x>>1,y>>1,3)-.5)*.3,x,y))}
 for(y=0;y<74;y++){var W=11-y*.055;for(x=-W;x<=W;x++)P(tx+x,HZ-6-y,T((y/15|0)&1?C.rot:C.weiss,.72-x*.04,x|0,y))}kas(tx-10,HZ-84,21,3,UM);kas(tx-6,HZ-95,13,11,nacht||abend?C.feuer[5]:C.weiss[3]);kas(tx-1,HZ-95,1,11,UM);for(y=0;y<7;y++)kas(tx-8+y,HZ-102+(6-y),17-y*2,1,C.rot[1]);LA.turm=[tx,HZ-90];
 function schiff(x,y,g0,n,h){for(var i=-n;i<=n;i++){var o=y+i*g0;for(var j=0;j<n*.42-abs(i)*.12;j++)if(o+j<h&&(j||abs(i)<n))P(x+i-j*g0,o+j,BR[1+(j&1)])}for(i=0;i<n*1.6;i++)if(y-i<h)kas(x+i*g0,y-i,2,1,BR[2]);for(i=0;i<n*.9;i++)for(j=-n*.5;j<n*.5;j++)if(y-n*.5-i+j*g0<h&&hs(j>>2,i>>2,x|0)>.16)P(x+(n*.5+i)*g0+j,y-n*.5-i+j*g0,C.weiss[abend||nacht?1:3+(i>>2&1)])}
 schiff(tx-88,HZ+3,.42,17,HZ+9);schiff(tx+84,HZ+5,-.6,19,HZ+10);schiff(tx+128,HZ+6,.9,15,HZ+9);schiff(tx-132,HZ+8,-1.2,13,HZ+9);schiff(m+sm*560,HZ-3,0,15,HZ+3);schiff(m+sm*660,HZ-1,.12,13,HZ+3);schiff(m-sm*180,HZ+2,.3,11,HZ+4);
 if(nacht){var alt=Z.d.slice();mond(Z.d,.5);for(y=0;y<N;y++)for(x=0;x<2080;x++){c=alt[y*2080+x];if(y<92&&(c&255)>175&&(c>>16&255)>189||hyp(x-sx,y-50)<36||y<HZ&&hyp(x-tx,y-HZ+90)<8)Z.d[y*2080+x]=c;else Z.d[y*2080+x]|=0xff000000}}
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function flasche(x,y,r,f){klu(x,y,13,7,r,{v:.6,rau:.02,korn:.08});kas(x+f*11-3,y-4,8,6,r[3]);kas(x+(f>0?18:-22),y-4,5,6,BR[5]);kas(x-8,y-4,13,2,r[5])}
function fass(x,y,w,h,k,r){for(var j=-h;j<0;j++){var W=w*(.82+.18*sin((j+h)/h*3.14));for(var i=-W;i<=W;i++){var u=i/W,rf=j>-h*.86&&j<-h*.76||j>-h*.26&&j<-h*.16;Q(x+i,y+j,rf?C.rost:r||BR,.62-u*.34-(abs((u*3+9)%1)<.12&&!rf?.2:0)+(hs(flo(u*3),k,1)-.5)*.12)}}klu(x,y-h,w*.8,w*.26,BR,{v:.2,rau:0,korn:.1})}
var K={
 // immer da
 post:[110,60,()=>{flasche(-28,-1,C.glas,1);for(var i=0;i<3;i++)brett(-2,-24+i*11,54,-24+i*11,12,C.weiss,{v:.74,zack:3,k:i});t('post').split('|').forEach((s,i)=>{text(s,26,-28+i*11,1,i===2?FARBE:TINTE,0)})},[36,6]],
 burg:[212,90,()=>{var r=C.sand;klu(0,2,56,13,C.nass,{v:.42,rau:.08});klu(0,1,50,9,C.see,{v:.55,rau:.08});klu(0,0,40,8,r,{v:.55,rau:.05});[[-30,34],[30,32],[-11,52],[12,46]].forEach((p,i)=>{for(var y=-p[1];y<4;y++)for(var x=-10;x<11;x++){var W=8+(y+p[1])*.05;if(abs(x)<=W&&(y>-p[1]+4||(x+10)%7<4))Q(p[0]+x,y,r,.7-x*.035+(rau(x/3,y/3,i)-.5)*.2)}kas(p[0]-1,-p[1]+13,3,6,UM)});kas(-30,-20,60,24,r[4]);for(var x=-30;x<30;x+=8)kas(x,-24,5,5,r[5]);kas(-30,-20,60,2,r[6]);kas(-7,-14,14,18,UM);brett(0,2,0,15,14,HO,{v:.7});lin(-7,-12,-7,12,C.eisen[3]);lin(7,-12,7,12,C.eisen[3]);lin(-11,-52,-11,-70,HO[5]);for(x=0;x<13;x++)kas(-10+x,-70+x*.3,1,8-x*.6,C.rot[3]);lin(44,8,34,-26,HO[5]);lin(50,7,40,-27,HO[5]);for(x=0;x<6;x++)lin(43-x*1.8,3-x*5.4,49-x*1.8,2-x*5.4,HO[6]);sch(66,-30,72,'burg',3)},[0,0]],
 bein:[110,64,()=>{brett(-34,4,-30,-26,8,BR,{rund:1,w2:12,v:.62});klu(-30,-30,9,6,C.leder,{v:.6,rau:.05});lin(-38,-30,-22,-34,C.bronze[5],2);kas(-37,2,6,4,C.eisen[5]);sandale(-14,6,1);sch(20,-32,88,'bein',3)},[30,6]],
 tuch:[130,56,()=>{for(var y=-14;y<13;y++)for(var x=-52;x<53;x++){var X=x+y*.7;if(abs(X)<42+sin(y)*.8)Q(x,y,flo((X+60)/12)&1?C.blau:C.weiss,.68+sin(X/5+y/6)*.1-(abs(X)>39?.2:0))}klu(-32,-3,10,5,C.weiss,{v:.7,rau:.06});klu(14,4,8,4,C.halm,{v:.6});sandale(34,14,1);sch(4,-38,92,'tuch',2)},[0,0]],
 anker:[160,92,()=>{var i;brett(-30,0,-16,-64,8,C.rost,{rund:1,v:.5});brett(-36,-52,2,-44,6,BR,{});ring(-15,-70,6,6,C.rost[4],3);for(var a=.2;a<2.9;a+=.03)kas(-30+cos(a)*30,-10+sin(a)*15,6,6,T(C.rost,.6-cos(a)*.1,a*30,1));for(i=0;i<16;i++)kas(-12+i*1.6,-72+i*i*.22,3,3,C.seil[4+(i&1)]);for(i=0;i<4;i++)lin(13,-18,15+i*3,-12+i,C.seil[5]);pocken(-28,-30,5,18,7,2);behang(-30,4,30,8,2);wehe(-28,8,34,6,3);sch(34,-36,86,'anker',5)},[36,7]],
 grab:[110,88,()=>{klu(0,4,34,9,C.sand,{k:3,v:.6,rau:.16});brett(-2,2,2,-74,6,HO,{rund:1,v:.6});klu(2,-74,8,13,HO,{v:.66,rau:.06});bsch(0,-54,92,'grab',4,-.04);klu(-22,1,6,3.4,C.halm,{v:.6});for(var i=0;i<6;i++)muschel(-24+i*9.6,11+(i%2)*2,i*3)},[32,6]],
 taucher:[130,66,()=>{var x,y;for(y=-10;y<11;y++)for(x=-34;x<35;x++){var q=x*x/1156+y*y/100;if(q<1)Q(x,y,q>.8?C.nass:C.see,q>.8?.4:.45+rau(x/9,y/2,3)*.4)}[[-6,-3,-12,-28],[5,-3,9,-30]].forEach(p=>{knochen(p[0],p[1],p[2],p[3]);kas(p[2]-7,p[3]-5,14,4,C.leder[4]);kas(p[2]-7,p[3]-2,14,1,C.leder[1]);lin(p[2]-3,p[3],p[2]+3,p[3]+3,C.leder[2],2)});ring(0,-1,13,4,C.schaum[2]);sch(36,-24,78,'taucher',3)},[0,0]],
 schuhe:[140,54,()=>{for(var i=0;i<5;i++){sandale(-46+i*23,6+(i&1)*3,1);if(i===3)knochen(24,3,27,-10)}sch(0,-34,104,'schuhe',2,-.02)},[0,0]],
 // wechselnd
 truhe:[110,74,()=>{kiste(0,8,58,28,3);for(var y=-46;y<-20;y++)for(var x=-29;x<30;x++)if(y>-44+x*x*.012)Q(x,y,BR,y>-26?.2:.55-x*.005);brett(-29,-22,29,-22,4,C.bronze,{});kas(-4,-20,9,9,C.bronze[5]);kas(-1,-16,3,4,UM);[[-16,-24,.2],[2,-27,-.2],[15,-23,.1]].forEach((p,i)=>{brett(p[0]-9,p[1],p[0]+9,p[1]+p[2]*18,10,C.weiss,{v:.76,k:i});lin(p[0]-5,p[1]-1,p[0]+5,p[1]+p[2]*10-1,TINTE)});bsch(0,-10,86,'truhe',4)},[32,6]],
 kreuz:[130,70,()=>{klu(-24,0,26,11,C.sand,{v:.72,rau:.16});for(var y=-7;y<9;y++)for(var x=6;x<50;x++)if(pow((x-28)/20,2)+pow(y/8,2)<1)P(x,y,C.nass[y<-1?0:1]);lin(-4,14,14,20,C.rot[2],4);lin(14,13,-4,21,C.rot[2],4);brett(-26,-6,-18,-56,4,BR,{rund:1});brett(-24,-56,-12,-55,4,BR,{});klu(-27,-4,7,8,C.eisen,{v:.6,rau:.05});sch(22,-38,84,'kreuz',2)},[40,7]],
 fass:[136,66,()=>{fass(-26,8,17,40,2);kas(-30,-8,7,6,BR[2]);lin(-27,-3,-27,8,C.rot[2]);klu(-22,11,14,4,C.rot,{v:.3,rau:.3});sch(24,-32,84,'fass',3)},[34,6]],
 gestell:[140,76,()=>{brett(-50,8,-46,-50,4,HO,{rund:1});brett(50,8,46,-50,4,HO,{rund:1});brett(-54,-48,54,-50,4,HO,{rund:1});[-36,-18,4,30].forEach((x,i)=>{lin(x,-48,x,-38,C.seil[4]);if(i===2){klu(x,-30,9,8,C.bronze,{v:.6,rau:.03,unten:-25});kas(x-8,-26,17,2,C.bronze[6])}else{kas(x-4,-38,8,14,C.leder[4]);kas(x-4,-26,13,5,C.leder[3]);kas(x-4,-21,14,2,C.leder[1])}});bsch(0,-14,96,'gestell',4)},[48,6]],
 amphoren:[130,62,()=>{[-44,-24,-4].forEach((x,i)=>{klu(x,-14,10,17,C.ton,{v:.6-i*.05,rau:.03,k:i});kas(x-5,-38,10,9,C.ton[4]);kas(x-7,-40,14,3,C.ton[6]);ring(x-8,-28,3,5,C.ton[3],2);ring(x+7,-28,3,5,C.ton[2],2)});pocken(-24,-12,26,9,16,4);klu(-4,-12,5,6,C.glut,{v:.1});sch(36,-28,72,'amphoren',2)},[40,6]],
 marmor:[110,70,()=>{for(var y=-22;y<13;y++)for(var x=-26;x<27;x++){var q=hyp(x,y*1.5+6);if(q<25&&q>11)Q(x-20,y-4,C.weiss,.72-x*.008-(q>22||q<13?.2:0)-(abs(rau(x/12,y/9,2)-.5)<.03?.2:0))}lin(2,-6,16,4,C.seil[4],2);sch(22,-36,86,'marmor',3)},[34,6]],
 rad:[140,88,()=>{for(var a=0;a<6.283;a+=.02){var X=-22+cos(a)*26,Y=-34+sin(a)*26;if(Y<4)kas(X-3,Y-3,6,6,T(BR,.6-cos(a)*.1-sin(a)*.2,a*40,1))}for(var i=0;i<8;i++){a=i*.785+.2;brett(-22,-34,-22+cos(a)*36,-34+sin(a)*36,4,BR,{rund:1,k:i})}klu(-22,-34,7,7,C.bronze,{v:.6,rau:.02});arm(-58,-26,-48,-38);arm(14,-56,-2,-52);wehe(-22,5,34,8,1);sch(30,-28,76,'rad',4)},[34,7]],
 lyra:[110,72,()=>{for(var i=0;i<30;i++){var q=i/29;kas(-42+sin(q*3)*-7,-8-i*1.3,5,2,C.bronze[4]);kas(-14+sin(q*3)*7,-8-i*1.3,5,2,C.bronze[5])}brett(-46,-48,-6,-48,4,C.bronze,{});klu(-26,-2,17,9,C.stamm,{v:.6,rau:.03});for(i=0;i<5;i++)if(i!==2)lin(-34+i*4,-46,-33+i*3.6,-6,C.weiss[4]);lin(-26,-46,-14,-24,C.weiss[4]);brett(-2,10,24,6,4,BR,{rund:1});sch(26,-34,84,'lyra',3)},[34,6]],
 eimer:[110,56,()=>{for(var y=-26;y<6;y++)for(var x=-16;x<17;x++)if(abs(x)<16-(y+26)*.12)Q(x-24,y,(y+30)%14<3?C.eisen:BR,.62-x*.02-(abs(x%6)<1?.15:0));klu(-24,-26,15,4,C.glut,{v:.15,rau:0});klu(-22,-8,7,6,C.see,{v:.5,rau:.1});lin(-20,-3,-18,10,C.see[5],3);klu(-12,11,16,4,C.nass,{v:.3,rau:.2});sch(26,-32,72,'eimer',2)},[28,6]],
 ruder:[130,70,()=>{[[-50,6,-34,-58],[-40,8,-20,-54],[-30,8,-6,-58]].forEach((p,i)=>{brett(p[0],p[1],p[2],p[3],4,HO,{rund:1,k:i,v:.62});brett(p[2]-1,p[3]+8,p[2]+3,p[3]-8,10,i===2?C.weiss:HO,{v:.7,k:i,zack:i===1?7:2})});sch(26,-36,88,'ruder',3)},[34,6]],
 waesche:[150,96,()=>{brett(-54,8,-52,-60,5,C.bronze,{rund:1});[-10,0,10].forEach(d=>{lin(-52+d,-60,-52+d,-78+abs(d)*.3,C.bronze[5],3);kas(-54+d,-82+abs(d)*.3,5,5,C.bronze[7])});brett(-63,-60,-41,-60,4,C.bronze,{});brett(56,8,54,-60,4,HO,{rund:1});for(var i=0;i<=106;i++)P(-52+i,-54+sin(i/106*3.14)*8,C.seil[5]);for(var x=0;x<30;x++)for(var y=0;y<34;y++)if(y<9||x>4&&x<26)Q(-30+x,-47+y,C.weiss,.7+sin(x/3)*.12-(y>31?.3:0));for(x=0;x<17;x++)for(y=0;y<24;y++)if(y<8||x<7||x>9)Q(16+x,-47+y,C.see,.6+(x+y)%5*.04);bsch(0,-10,102,'waesche',3)},[52,6]],
 planke:[140,72,()=>{fass(-46,8,14,24,1);brett(-60,-18,44,-26,9,BR,{v:.66,k:2,zack:4});brett(-58,-25,-40,-26,5,C.fels,{});[-10,10,24].forEach((x,i)=>{sandale(x,-26-i,1)});for(var i=0;i<6;i++)lin(43,-18+i*5,43,-16+i*5,C.sand[1]);klu(46,12,12,4,C.nass,{v:.35,rau:.2});bsch(0,-14,98,'planke',4,-.02)},[50,6]],
 kaefig:[110,76,()=>{for(var i=-4;i<5;i++){lin(-28+i*4.4,-10,-28+i*4.4,-34-sqrt(20-i*i)*4,C.bronze[4+(i&1)]);}ring(-28,-10,19,4,C.bronze[5],2);ring(-28,-34,19,4,C.bronze[4],1);kas(-31,-62,7,7,C.bronze[6]);brett(-38,-22,-18,-22,3,BR,{});feder(-30,8,16,.4);feder(-18,10,12,-.3);kas(-14,-32,7,20,C.sand[5]);sch(22,-34,84,'kaefig',3)},[30,6]],
 hai:[90,66,()=>{brett(0,8,0,-20,6,HO,{rund:1});bsch(0,-46,78,'hai',3);for(var i=0;i<13;i++)lin(-24+i*4,6,-22+i*4,6-(i%2?9:7),C.weiss[5],2);brett(-28,8,30,7,6,KN,{rund:1,v:.6})},[22,6]],
 horn:[110,62,()=>{klu(-30,-10,20,14,C.musch,{v:.66,rau:.05});[[-46,-14,9],[-55,-16,6],[-62,-17,3]].slice(0,2).forEach(p=>{klu(p[0],p[1],p[2],p[2]*.9,C.musch,{v:.6,rau:.05})});klu(-24,-5,12,7,C.rot,{v:.86,rau:.04});klu(-22,-4,7,4,C.rot,{v:.4,rau:0});for(var i=0;i<4;i++)lin(-44+i*8,-22+abs(i-2)*2,-40+i*8,-1,C.musch[1]);sch(24,-34,80,'horn',2)},[34,6]],
 anwalt:[110,66,()=>{klu(-26,-18,14,14,C.leder,{v:.66,rau:.05,korn:.4});klu(-31,-20,2.4,2.4,UM&&C.glut,{v:0,rau:0});klu(-21,-20,2.4,2.4,C.glut,{v:0,rau:0});lin(-32,-12,-20,-13,UM,2);kas(-38,-35,25,4,C.glut[1]);kas(-34,-44,17,10,C.glut[2]);for(var i=0;i<9;i++)kas(-31+i,-3+i%2,1,7,C.weiss[4]);brett(-40,7,-12,7,6,BR,{});sch(22,-34,80,'anwalt',3)},[30,6]],
 zurueck:[150,62,()=>{[[-50,4,1],[-24,6,-1],[-40,-5,1],[-16,-4,1],[-30,-13,-1]].forEach((p,i)=>{flasche(p[0],p[1],i%2?C.glas:i===2?C.stamm:C.blau,p[2])});sch(36,-32,76,'zurueck',3)},[44,6]],
 signal:[120,70,()=>{for(var i=0;i<9;i++){var a=-2.7+i*.28;brett(-24+cos(a)*4,4,-24+cos(a)*30,4+sin(a)*32,5,i%2?C.glut:BR,{rund:1,k:i,v:.5})}klu(-24,6,26,6,C.glut,{v:.5,rau:.3,korn:.5});klu(-24,3,9,3,C.feuer,{v:nacht?.7:.4,rau:.3});sch(28,-32,76,'signal',2)},[34,6]],
 kokos:[60,34,()=>{klu(-12,-3,10,9,C.leder,{v:.6,rau:.05,korn:.4});klu(12,0,10,8,C.leder,{v:.5,rau:.05});klu(12,-3,8,5,C.weiss,{v:.8,rau:.03});klu(13,-3,5,3,C.weiss,{v:.3,rau:0});lin(14,-4,26,-14,BR[5],2)},[20,5]],
 // Füllsel
 gras:[70,50,k=>{for(var i=0;i<26;i++){var x=-18+i*1.5,l=14+hs(i,k,1)*20,n=(i-13)*.05+.1;for(var s=0;s<l;s++){var q=s/l;P(x*.5+n*s*(1+q),-s+2+(i%3),T(k%2||kalt?C.halm:C.gruen,.2+q*.7+(hs(i,k,2)-.5)*.2,i,s))}}},[16,5]],
 rest:[80,44,k=>{if(k%4===0){brett(-26,3,22,-6,8,HO,{rund:1,rinde:1,w2:4});brett(2,-3,12,-19,4,HO,{rund:1,w2:1})}else if(k%4===1){klu(0,-1,20,9,C.tang,{v:.4,rau:.5,korn:.6});for(var i=0;i<4;i++)tang(-14+i*8,-2,16,i*1.6,i)}else if(k%4===2){klu(-3,-6,12,9,C.fels,{v:.5,rau:.2,moos:.4});klu(13,0,7,5,C.fels,{v:.55});pocken(-3,-5,7,3,6,k)}else{brett(-24,4,20,-4,7,C.blau,{v:.6,zack:6});brett(-12,-6,26,4,7,BR,{v:.6,zack:6})}},[20,5]]};
var STETS=['post','burg','bein','tuch','anker','grab','taucher','schuhe'],WECHSEL=['truhe','kreuz','fass','gestell','amphoren','marmor','rad','lyra','eimer','ruder','waesche','planke','kaefig','hai','horn','anwalt','zurueck','signal','kokos'];
// Zwei Szenen vor der Kampffläche: ein Floß im neunzigsten Bautag und ein Sonnenbad mit Überlänge
var SZ={
 floss:()=>{var i;for(i=0;i<4;i++)brett(-84+i*5,-16+i*9,30+i*5+(hs(i,1,1)-.5)*20,-20+i*9,10,HO,{rund:1,k:i,v:.62,rinde:1});[-60,8].forEach(x=>{for(i=0;i<16;i++)lin(x+i*.6,-22+i*2.4,x+7+i*.6,-22+i*2.4,C.seil[3+(i&1)],2)});brett(-26,-8,-28,-84,5,HO,{rund:1});for(var x=0;x<30;x++)for(var y=0;y<34-x*.7;y++)Q(-26+x,-80+y+x*.3,C.weiss,.7+sin(x/4)*.12);kas(-20,-66,8,7,C.rot[3]);brett(44,12,78,2,10,HO,{rund:1,k:9});brett(52,16,88,8,10,HO,{rund:1,k:8});brett(26,-20,46,-36,4,BR,{rund:1});klu(47,-37,8,5,C.eisen,{v:.6});sch(62,-36,112,'floss',3)},
 sonne:()=>{var i,x,y;for(y=-10;y<15;y++)for(x=-96;x<62;x++){var X=x+y*.6;if(X>-88&&X<54)Q(x,y,flo((X+100)/14)&1?C.rot:C.blau,.5+sin(X/6)*.06)}klu(-70,-2,13,6,C.weiss,{v:.7,rau:.06});schaedel(-68,3,3);kas(-75,-8,14,4,UM);for(i=0;i<5;i++)kas(-52+i*6,-7,3,13,KN[4+(i&1)]);lin(-56,-1,-20,-1,KN[5],3);knochen(-50,-6,-30,-14);knochen(-30,-14,-60,-14);knochen(-20,-3,14,-6);knochen(14,-6,44,-3);knochen(-20,3,12,7);knochen(12,7,42,6);kas(-24,-6,8,12,KN[4]);fass(74,12,9,20,1);kas(70,-14,3,8,C.halm[5]);sch(6,-62,92,'sonne',3)}};
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+20,e[0]>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,um:n==='gras'?0:1,nach:e[3][0]&&n!=='gras'?()=>{wehe(-e[3][0]*.7,8,e[3][0]*.5,4,1);wehe(e[3][0]*.6,9,e[3][0]*.5,3.6,2)}:null}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 function gut(x,y,m){return L.trocken(x,y,60)&&!L.nah(x,y,34)&&!L.nah(x-44,y,8)&&!L.nah(x+44,y,8)&&hyp((x-1040)/480,(y-800)/215)>1&&frei(L,x,y,78)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m})}
 function platz(n,k,m){for(var t=0;t<120;t++){var x=280+z()*1520,y=430+z()*760;if(gut(x,y,m))return setze(n,x,y,k)}}
 ['floss','sonne'].forEach(n=>{for(var t=0;t<60;t++){var x=330+z()*1420,y=1238+z()*20;if(L.trocken(x-110,y,30)&&L.trocken(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&!L.some(o=>{return abs(o.x-x)<120+o.br&&o.y>y-70})&&!L.tu.some(o=>{return abs(o[0]-x)<200&&o[1]>y-110})&&!A.some(q=>{return abs(q.x-x)<330})){setze(vorrat.S[n]=bild(260,150,130,112,SZ[n],{um:1,nach:n==='floss'?()=>{wehe(-52,21,46,7,2);wehe(20,22,50,6,3)}:null}),x,y);A[A.length-1].br=150;return}}});
 STETS.forEach(n=>{platz(n,0,132)});for(i=0;i<10&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,0,122)}
 for(i=0;i<9;i++)platz(i%3?'rest':'gras',i,86);
 for(i=0;i<70&&A.length<56;i++){var s=i%4,x=s<2?(s?1885+z()*150:45+z()*150):120+z()*1840,y=s<2?430+z()*840:s===2?350+z()*40:1226+z()*60;if(!L.trocken(x,y,36)||L.nah(x,y,40)||!frei(L,x,y,60)||A.some(q=>{return abs(q.x-x)<(q.br||62)&&abs(q.y-y)<(q.br?90:58)}))continue;setze(i%2?'gras':'rest',x,y,i>>1,z()<.5)}
 return A}

// Vordergrund: Dünenkamm mit dichtem Strandhafer, nasse Felsen, ein Netz und der Willkommensgruß
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3,o=[];function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 for(x=0;x<2080;x++)o[x]=108-rau(x/210,1,b.seed%91)*50-rau(x/60,2,3)*9+(see?34:0);
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var an=(o[ma(0,x-3)]-o[mi(2079,x+3)]);for(y=flo(o[x]);y<150;y++){var t0=y-o[x];Q(x,y,see?C.see:C.sand,see?(t0<5?1:.5+rau(x/30,y/3,3)*.4-t0*.004):(t0<3?.93:.58+an*.05-mi(.22,t0*.005)+(rau(x/18,y/9,9)-.5)*.26))}}},{});g.drawImage(B.c,0,V);
 var GS=[0,1,2].map(k=>{return bild(170,132,85,108,()=>{for(var i=0;i<80;i++){var x=(hs(i,k,7)-.5)*84,l=44+hs(i,k,1)*46-abs(x)*.4,n=(hs(i,k,2)-.4)*.5+x*.006;for(var s=0;s<l;s++){var q=s/l;kas(x+n*s*(1+q*1.2),20-s+q*q*10-x*x*.008-hs(i,k,5)*8,q<.6?2:1,1,T(kalt||i%4===0?C.halm:C.gruen,.12+q*.6+(hs(i,k,3)-.5)*.24,i,s))}if(i%10===0)for(s=0;s<13;s++)kas(x+n*l*2.2+n*s,18-l-s,3,1,C.halm[4+(s&1)])}})}),
  FE=[0,1].map(k=>{return bild(230,130,115,104,()=>{klu(0,-20,70,48,C.fels,{k:k+3,v:.46,rau:.24,korn:.3,moos:.36,unten:24});klu(56,2,36,28,C.fels,{k:k+7,v:.42,rau:.26,korn:.3,unten:24});behang(-20,-18,70,34,k);behang(58,-4,40,22,k+3);pocken(-4,-26,40,12,34,k)},{um:2})}),
  NE=bild(250,130,125,108,()=>{brett(-100,20,-92,-88,8,HO,{rund:1,k:2});brett(96,20,90,-78,8,HO,{rund:1,k:3});for(var i=0;i<15;i++)for(var s=0;s<=184;s+=1){var X=-92+s,h=sin(s/184*3.14)*26;var Y=-84+h+i*6;if(i<11&&(s+i*3)%6<5&&!(hyp((X-20)/30,(Y+34)/22)<1))P(X,Y+sin(s/3+i*3)*3,C.seil[2+(i+s>>2&1)])}for(i=0;i<8;i++)klu(-86+i*24,-84+sin((i*24+6)/184*3.14)*26,5,4,C.rot,{v:.6,rau:0,k:i})},{um:0}),
  SCH=bild(270,110,135,96,()=>{brett(-84,-40,-82,8,9,HO,{k:4,v:.42});brett(84,-38,82,8,9,HO,{k:5,v:.42});tafel(0,-84,250,54,2,.015,12);text(t('vorn1'),0,-78,2,TINTE,.015);text(t('vorn2'),0,-51,2,FARBE,.015);behang(-96,-32,30,20,3)},{um:2});
 var sx=0,nx=0,F=KRAM.filter(q=>{return q.br});function weit(x,m){return!F.some(q=>{return abs(q.x-x)<m})}for(i=0;i<60&&!sx;i++){x=300+z()*1480;if(weit(x,300))sx=x}for(i=0;i<60&&!nx;i++){x=200+z()*1680;if(weit(x,270)&&abs(x-sx)>340)nx=x}
 if(nx&&!see)an(NE,nx,V+136);
 for(x=-10;x<2100;x+=62+z()*70){n=z();if(abs(x-sx)<180||abs(x-nx)<170)continue;y=o[ma(0,mi(2079,run(x)))];if(see||n>.8&&weit(x,230))an(FE[n<.9?0:1],x,V+150+z()*14,z()<.5);else an(GS[n*7%3|0],x,V+y+(weit(x,180)?30:58)+z()*12,z()<.5)}if(sx)an(SCH,sx,V+(see?96:112))}

// Bewegtes: Wellen laufen auf den Sand und ziehen sich zurück, ein Segelfetzen weht, das Signalfeuer raucht, das Meer glitzert, nachts die Mondstraße und der Leuchtturm
function leben(){var L=LA,A=[],z=H.zufall(8),i,n,M=finde(L,'mast'),SI=KRAM.filter(q=>{return q.n==='signal'})[0],U=L.ufer,W=[];
 for(n=0;n<140&&W.length<5;n++){var cx=run(170+z()*1740),br=280;if(W.some(q=>{return abs(q-cx)<290})||H.lauf&&H.lauf.ausgang.some(e=>{return abs(e-cx)<br*.5+60})||H.nass(cx-150,400)>-20||H.nass(cx+150,400)>-20||L.concat(KRAM.map(q=>{return{x:q.x,y:q.y,br:40,ho:60}})).some(o=>{return abs(o.x-cx)<o.br+br*.42&&o.y-o.ho<U(cx)+56}))continue;W.push(cx)}
 W.forEach(cx=>{var x0=cx-140,y0=run(U(cx))-34,k0=cx;A.push({x:x0,y:y0,b:280,h:92,n:9,fps:5,pause:1.4,male:(g,k)=>{if(!k)return;var q=k/8,vor=sin(mi(1,q*1.6)*1.57),zu=q>.62?(q-.62)/.38:0;for(var x=0;x<280;x+=2){var u=(x-140)/140,lo=pow(ma(0,1-u*u),1.4),f=U(x0+x)-y0,e=f+lo*vor*(44+rau(x/30,k0,3)*10),a=f+lo*zu*34;if(lo<.03)continue;for(var y=run(a)-2;y<e;y+=2)H.R(g,x,y,2,2,nacht?'rgba(120,160,180,.4)':abend?'rgba(236,176,130,.42)':kalt?'rgba(140,176,176,.46)':'rgba(116,204,200,.5)');for(i=0;i<(zu>.6?1:3);i++)if(hs(x,i,k)>.12+i*.2)H.R(g,x,e-i*2,2,2,i?'rgba(232,246,240,.8)':'#ffffff');if(rau(x/14,(k0+k)/3,5)>.62)H.R(g,x,a+(e-a)*hs(x,k>>1,6),4,1,'rgba(255,255,255,.75)')}}})});
 if(M)A.push({x:M.x+18,y:M.y-214,b:74,h:70,n:6,fps:8,male:(g,k)=>{g.drawImage(bild(74,70,0,0,()=>{for(var X=0;X<62;X++){var w=sin(X/8-k/6*6.283)*X*.08,h=40-X*.3+(hs(X>>2,1,5)*10|0)*(X>30);for(var Y=0;Y<h;Y++)if(!(X>20&&X<30&&Y>10&&Y<19))Q(2+X,10+w+Y,Y%16<7?C.blau:C.weiss,.62+cos(X/8-k/6*6.283)*.2)}},{um:1}).c,0,0)}});
 if(SI)A.push({x:SI.x-46,y:SI.y-118,b:60,h:96,n:8,fps:6,male:(g,k)=>{for(i=0;i<8;i++){var q=((i+k/8)/8)%1,r=3+q*8;for(var j=0;j<14;j++)if(hs(i,j,4)>q*.8)H.R(g,16+q*q*28+(hs(i,j,1)-.5)*r*2,90-q*86+(hs(i,j,2)-.5)*r*1.4,3,3,nacht?'rgba(120,136,172,.55)':'rgba(130,126,130,'+(.6-q*.5).toFixed(2)+')')}}});
 A.push({x:run(L.sx)-90,y:HZ+2,b:180,h:100,n:6,fps:5,hell:true,male:(g,k)=>{for(i=0;i<(nacht||abend?54:34);i++){var y=hs(i,2,4)*96,w=(nacht?20:34)+y*.55;if(hs(i,k,3)<.55&&U(L.sx+(hs(i,4,4)-.5)*2*w)>HZ+y+16)H.R(g,90+(hs(i,4,4)-.5)*2*w,y,3+hs(i,5,4)*(4+y*.14),1+(y>50),abend?'#ffe9a8':nacht?'#eef4e4':'rgba(255,255,255,.85)')}}});
 if(nacht)A.push({x:L.turm[0]-110,y:L.turm[1]-14,b:220,h:28,n:12,fps:4,hell:true,male:(g,k)=>{var a=cos(k/12*6.283)*106;for(i=0;i<abs(a);i+=2)H.R(g,110+(a<0?-i:i),14-i*.09,2,2+i*.18,'rgba(255,232,150,'+(.75-i/abs(a)*.68).toFixed(2)+')');H.R(g,104,9,13,11,'#fff0b0')}});
 return A.filter(a=>{return a.x>0&&a.x+a.b<2080})}

// Licht: Tag fast weiß mit kurzen Schatten, Abend kupfern mit langen, Nacht kaltes Blau; Laterne an der Hütte, Glut im Signalfeuer
function licht(b){if(b.zeit==='tag')return{richtung:[.36,.15]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],HU=finde(L,'huette'),SI=KRAM.filter(q=>{return q.n==='signal'})[0];if(HU)q.push({x:HU.x+48,y:HU.y-62,r:n?210:120,farbe:[1,.5,.14],kraft:n?.8:.35});if(SI&&n)q.push({x:SI.x-24,y:SI.y,r:130,farbe:[1,.4,.1],kraft:.7});
 return n?{richtung:[.62,.24],farbe:[.47,.55,.74],quellen:q,himmel:1}:{richtung:[1.2,.22],farbe:[1,.8,.67],quellen:q,himmel:1}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';kalt=!!b.neben&&[3,6,14,15,16,17].indexOf(b.neben)<0;farbig();vorrat.S={};vorrat.k=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'strand',weg:{farbe:'5e5448 786b5a 93846c ab9b7f c1b192 d4c5a5 e4d8ba f1e8d0'.split(' ')},dinge:lage,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
