// WAS DIE DATEI TUT: Kampfkarte „Wüste“ (KF6, KAMPFKARTEN_FAHRPLAN.md): Hier ist jeder schon einmal vorbeigekommen. Manche sind noch da. Dünen, Salzkruste, Steinpflaster, eine versunkene Stadt mit freigewehten Fliesen.
// Rund um die Kampffläche läuft ein ausgetretener Kreis: Gaius geht seit Jahren im Kreis (RING), sein Name steht darum immer wieder auf dem Obelisken. Erst Sandalen, dann barfuß, dann auf allen vieren.
// Gemalt Punkt für Punkt in einen Puffer Z wie in savanne.js: Farben als Reihen dunkel → hell (Sandschatten sind blau), Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung. Mit Weg (b.lauf) fragt nah() H.lauf.frei.
//  · boden: 2er-Punkte je Bodenart auf einem Höhenfeld (Rippeln, Dünenkämme), dann H.malWeg, dann Steine, Gras und Sandwehen im feinsten Punkt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort etwa zwei Drittel.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 sand:R('6c6a8a 8f879c b1a2a0 cfb99f e2cda8 eedcb8 f5e8ca fcf4dd'),
 orange:R('6b5568 8d6a68 b08268 cb9a6e dcaf7c e8c290 f2d5a8 f9e6c4'),
 salz:R('8a93a8 a9aeba c4c5c6 d8d6cf e7e4da f2f0e8 fbfaf5'),
 pfl:R('4c4550 655a5c 7e6f69 978475 ae9884 c4ad95 d8c4aa'),
 lehm:R('5a4448 77594f 93705a ad8868 c3a07c d6b893 e7cfae'),
 blau:R('1f4456 2b6072 3d7f8c 5c9ea4 88babb b9d6cf'),
 rotf:R('6b2f28 8c4234 aa5a44 c37a5c d79c7c e8bfa2'),
 see:R('17474e 21626a 30807f 4c9d92 7dbca4 b9d9bd e4f0d8'),
 pflaster:R('4a4336 60584a 787060 908775 a69d8a bbb29f cec6b4 dfd9ca'),
 stein:R('4b3434 6a4a42 8a6350 a87d62 c29a78 d6b592 e8cfae f6e6cd'),
 fels:R('46292c 673c37 8b5243 ac6d51 c98b65 dea981 eec7a2 f9e2c6'),
 marmor:R('5f6072 80808a a19d9c bfb9ae d5cebf e6e0d2 f3efe5 fdfbf6'),
 kak:R('152c1e 1f4229 2f5d35 457a41 639651 86b065 aecb84 d4e4ae'),
 dorn:R('33271e 4c3a29 685036 846a45 a08558 bba272 d3bf92'),
 halm:R('5b4a2a 7c6737 9d8547 bba25a d3bd76 e6d597 f3e9bd'),
 gruen:R('24401f 38602a 54813a 7aa352 a2c272'),
 holz:R('2b1d15 42301f 5d462d 7a5f3f 967852 b0926a c7ac84 dcc6a1 ece0c4'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 bronze:R('2a1c0c 453012 65481b 876326 a98036 c69d4c dfbd6e f3dc9c'),
 kno:R('5b4f3f 84755c a99a7c c7b999 ddd1b2 eee5cb faf5e6'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('3d170c 5b2413 7a341c 994828 b76038 ce7c4e e09a6c efbb92'),
 rot:R('4a0f12 6e171a 94231f b83728 d6553a ea7f5c'),
 weiss:R('8a7f70 a89d8c c2b8a6 d8cfbe eae3d4 f8f4ea'),
 feuer:R('8c2a0c b8440f de6a16 f39a2c fcc858 fff0b0'),
 seil:R('4a3820 66502e 846a3e a28752 bda36a d3bd86 e6d5a6'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};C.moos=C.sand;C.wehe=C.sand.map(c=>{return(c&0xfeffffff)>>>0});      // Deckkraft 254: Sandwehe, bekommt keinen Umriss
function t(k){return H.t(k)}
var HO=C.holz,KN=C.kno;
var UM=hex('20151a'),TINTE=hex('1a0e08'),FARBE=hex('9c2418');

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
function bsch(w,h,z,schief,k,licht,cx,y){fu();tafel(cx||0,y,w,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}
// Sandwehen am Fuß: nach dem Ding, aber vor seinem Schild (sch ruft fu, sonst bild am Ende)
var FU=null;function fu(){var f=FU;FU=null;if(f)f()}
// Schild auf zwei Beinen, Oberkante y
function sch(cx,y,w,z,k,s,r){fu();var h=z.length*14+2;brett(cx-w*.32,y+h-4,cx-w*.32,y+h+11,4,HO,{k:k});brett(cx+w*.32,y+h-4,cx+w*.32,y+h+11,4,HO,{k:k+1});bsch(w,h,z,s==null?.03:s,k,r||HO,cx,y)}
function wehe(x,y,rx,ry,k){klu(x,y,rx,ry,C.wehe,{k:k|0,v:.62,rau:.16,korn:.12})}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var GROSS={brunnen:[104,160,290,300],saeule:[40,200,120,344],wrack:[108,122,290,244],kopf:[88,120,240,240],obelisk:[40,206,120,360],nadel:[66,250,220,420],hand:[52,124,170,250],kaktus:[56,156,170,290],dorn:[54,56,180,160],fels:[60,64,190,166]},RING=[1040,800,470,212];
function ding(art,x,y,r,v,o){var G=GROSS[art];return Object.assign({art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]},o)}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,q,x,y,n,s=b.wasser===2?-1:b.wasser===4?1:r()<.5?-1:1,hoch=b.wasser===1,MAX=H.lauf?12:14;      // s: Seite des Brunnens (1 rechts), die Säulen stehen gegenüber
 function nah(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 var pa=r()*6,px=820+r()*440;L.pfad=y=>{return px+(1040-px)*mi(1,ma(0,(y-200)/480))+sin(y/84+pa)*30};L.seite=s;L.blick=px;L.fl=null;
 function geht(x,y,R0,h,br){return!(x>610&&x<1470&&y>610&&y<985||nah(x,y,R0+16,h)||y-R0<864&&y+R0>738||!trocken(x,y,54)||abs(x-L.pfad(y))<R0+46&&y<700||L.some(q=>{return h&&q.ho>140&&abs(q.x-x)<(q.br+br)*.8||hyp(q.x-x,q.y-y)<q.r+R0+(q.r+R0>74?140:104)||q.y>y&&q.y-q.ho<y&&abs(q.x-x)<q.br*.8+R0||h&&y>q.y&&y-h<q.y-10&&abs(q.x-x)<br*.7+R0}))}
 function platz(art,n,R0,ys,o,xs){var G=GROSS[art],h=G[1]>140?G[1]:0;for(var i=0;i<n&&L.length<MAX;i++)for(var t=0;t<70;t++){var x=run(xs?1040+(t<50?s:-s)*(xs[0]+r()*(xs[1]-xs[0])):290+r()*1500),y=run(ys[0]+r()*(ys[1]-ys[0]));if(geht(x,y,R0,h,G[0])){L.push(ding(art,x,y,R0,flo(r()*1e6),o));break}}}
 platz('brunnen',1,46,[440,560],{},[330,680]);
 // Säulenreihe: vier Plätze schräg hintereinander auf den freigewehten Fliesen, was nicht passt, liegt längst
 for(i=0;i<40&&!L.fl;i++){x=1040-(i<28?s:-s)*(330+r()*330);y=450+r()*80;var S=[-210,-70,70,210].map((d,n)=>{return[run(x+d),run(y+(n-1.5)*20*s)]}).filter(p=>{return p[0]>260&&p[0]<1820&&geht(p[0],p[1],20,186,34)});if(S.length>(i<22?2:1)){L.fl=[run(x),run(y+34),290,96];S.forEach((p,n)=>{L.push(ding('saeule',p[0],p[1],20,n+(H.hs(b.seed,3,3)*2|0)*4))})}}
 platz('wrack',1,42,[930,1160]);platz('kopf',1,42,[900,1180]);platz('obelisk',1,23,[420,690]);platz('kaktus',1,17,[440,690],{b:1});platz('hand',1,26,[910,1190]);platz('nadel',1,34,[420,600]);
 platz('fels',1+(f>1),32,[430,1190]);platz('dorn',1+(w>1),20,[900,1190]);platz('kaktus',w>0?1:0,17,[430,690]);platz('dorn',1,20,[430,690]);
 // Der Sarkophag (Kleinigkeit ohne Wirkung): hinten, wo nichts davor steht, sonst seitlich am Rand
 var sx=0,sy=372;if(!hoch)for(i=0;i<280&&!sx;i++){n=[372,392,430,470][flo(i/70)];q=run(L.pfad(n)+(i%2?1:-1)*(120+i%70*12));if(q>(H.lauf?420:250)&&q<(H.lauf?1660:1830)&&!nah(q,n,64)&&trocken(q-90,n,20)&&trocken(q+90,n,20)&&frei(L,q,n,112)&&!L.some(o=>{return abs(o.x-q)<108+o.br*.85&&o.y>n-7&&o.y-o.ho<n+4})){sx=q;sy=n}}
 if(!sx){sy=470;[-s,s].some(q=>{sx=1040+q*(b.wasser===2||b.wasser===4?790:870);return trocken(sx-70,sy,30)&&trocken(sx+70,sy,30)&&!nah(sx,sy,60)})}L.sx=sx;L.sy=sy;
 // Rand: Felsnadeln, Kakteen, Dornen, Brocken. Der Himmel in der Mitte bleibt frei
 function zier(art,x,y){L.push(ding(art,x,y,0,0,{hp:0,r:undefined,zier:flo(r()*3),flip:r()<.5}))}
 var A=['kaktus','dorn','fels','nadel','dorn','kaktus'];
 if(!hoch)for(x=20+r()*90;x<2080;x+=170-w*14+r()*110){y=run(312+r()*42);q=A[flo(r()*6)];if(abs(x-L.pfad(y))<80||!trocken(x,y,24))continue;if(q==='nadel'&&(abs(x-L.blick)<480||abs(x-sx)<220||L.some(o=>{return o.zier!=null&&o.art===q&&abs(o.x-x)<420})))q='dorn';if(abs(x-sx)<150&&sy<400||nah(x,y,20,q==='dorn'?0:GROSS[q][1]))continue;zier(q,x,y)}
 for(n=-1;n<2;n+=2)for(y=440+r()*60;y<1270;y+=140-w*12+r()*90){q=A[flo(r()*6)];if(sy>400&&(sx-1040)*n>700&&y>sy-60&&y<sy+290)continue;x=q==='nadel'?-6+r()*50:30+r()*120;x=run(n<0?x:2080-x);if(!trocken(x,y,30)||nah(x,y,44,q==='dorn'?0:GROSS[q][1])||L.some(o=>{return hyp(o.x-x,o.y-y)<120||q==='nadel'&&o.zier!=null&&o.art===q&&abs(o.x-x)<300&&abs(o.y-y)<360}))continue;zier(q,x,run(y))}
 L.nah=nah;L.trocken=trocken;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return hyp(o.x-x,o.y-y)<(o.zier!=null?m*.6:m)||abs(o.x-x)<o.br*.86+(o.zier!=null?0:30)&&y<o.y&&y>o.y-o.ho||(o.art==='wrack'||o.art==='brunnen'||o.art==='kopf')&&abs(o.x-x)<140&&y>o.y&&y<o.y+44})}
function finde(L,art){return L.filter(o=>{return o.art===art&&o.r})[0]}

// Große Dinge
var LAUB=[['0110','1111','0110'],['010','111'],['00100','01110','11111']];
// Felsnadel: Schichten aus rotem und hellem Stein, vom Wind in der Mitte dünner
function nadel(k){var h=196+hs(k,1,1)*36,x,y,a=hs(k,2,1)*6;for(y=-h;y<9;y++){var q=(y+h)/h,W=(17+9*sin(q*9+a)*(1-q*.4)+22*q*q+(q<.24?13*(1-pow((q-.13)/.13,2)):0)+(rau(y/7,1,k)-.5)*9)*(q<.03?.5+q*16:1),m=(rau(y/70,2,k)-.5)*26*(1-q);if(q>.95)W+=hs(y,2,k)*6;
  for(x=flo(m-W);x<=m+W;x++){var u=(x-m)/W,s=rau(y/7.5+x*.012,3,k),r=s>.62?C.stein:C.fels;Q(x,y,r,.6-u*.34-(u>.55?.12:0)+(s-.5)*.46+(dr(x,y,4,11,k+4)-.5)*.22-(rau(y/3+x*.03,4,k)>.8?.14:0),x,y)}}
 for(var i=0;i<4;i++)klu((hs(k,i,5)-.5)*90,2+hs(k,i,6)*6,8+hs(k,i,7)*9,6+hs(k,i,8)*5,C.fels,{k:k+i,v:.52})}
function wuchs(ax,ay,bx,by,w,k){strecke(ax,ay,bx,by,w,(x,y,s,q)=>{var u=q/(w/2),rp=abs(((q+w)*7/w)%1-.5)*2;Q(x,y,C.kak,.62-u*(abs(by-ay)>abs(bx-ax)?-.3:.2)*(by<ay?-1:1)-u*u*.14-(rp<.34?.2:0)+(rau(s/6,q,k)-.5)*.12)});klu(bx,by,w/2,w/2.4,C.kak,{k:k,v:.66,rau:.03})}
function kaktus(k){var h=104+hs(k,1,2)*34,i,A=[[-1,.42+hs(k,2,2)*.12,24,34+hs(k,3,2)*20],[1,.3+hs(k,4,2)*.2,24,30+hs(k,5,2)*34]];A.forEach((a,i)=>{var y=-h*a[1],x=a[0]*a[2]*1.2;wuchs(0,y,x,y-4,13,k+i);klu(x,y-3,7.5,7.5,C.kak,{rau:.03,v:.5});wuchs(x,y-3,x,y-a[3],14,k+i+3)});wuchs(0,8,0,-h,25,k);
 for(i=0;i<54;i++){var y=-hs(k,i,6)*h,x=(hs(k,i,7)-.5)*22;P(x,y,C.weiss[5]);P(x+1,y-1,C.weiss[3])}if(k%3!==1)[[0,-h-5],[A[0][0]*29,-h*A[0][1]-A[0][3]-5]].forEach(p=>{klu(p[0],p[1],5,3.4,C.rot,{v:.75,rau:.2});P(p[0],p[1]-1,C.feuer[5])})}
function dorn(k){var i,j;for(i=0;i<15;i++){var a=-2.8+i*.18,l=26+hs(k,i,1)*22,x=(i-7)*2,y=2,n=a;for(j=0;j<3;j++){var e=x+cos(n)*l*.42,f=y+sin(n)*l*.42;brett(x,y,e,f,4-j,C.dorn,{rund:1,k:i,v:.42+j*.12});if(j)for(var m=0;m<3;m++){var c=n+(m-1)*.8;lin(e,f,e+cos(c)*9,f+sin(c)*7,C.dorn[3+m])}x=e;y=f;n+=(hs(k,i,j+3)-.5)*1.1}}for(i=0;i<16;i++)kas((hs(k,i,7)-.5)*74,-14-hs(k,i,8)*30,2,2,i%3?C.halm[4]:C.gruen[3])}
function felsen(k){klu(8,-20,46,30,C.fels,{k:k,unten:10,v:.5,rau:.28,korn:.3});klu(-28,-6,26,20,C.stein,{k:k+1,v:.5,unten:12,rau:.3,korn:.3});klu(12,-44,24,13,C.stein,{k:k+4,v:.58,rau:.3,korn:.3});klu(40,4,13,9,C.fels,{k:k+2,v:.5,rau:.3});for(var i=0,x=2,y=-38;i<30;i++){x+=hs(i,k,3)*2-.8;y+=1.2;P(x,y,C.fels[0]);P(x+1,y,C.fels[7])}}
var DEFS={nadel:nadel,kaktus:kaktus,dorn:dorn,fels:felsen},FUSS={brunnen:[[-62,8,34,8],[54,10,46,9]],saeule:[[-14,5,28,10],[16,8,24,8]],wrack:[[-64,12,40,10],[24,14,56,9]],kopf:[[-54,8,40,13],[40,10,52,12]],obelisk:[[-18,6,30,9],[20,9,22,7]],nadel:[[-34,8,34,9],[30,10,38,8]],hand:[[-26,7,30,10],[22,9,30,9]],kaktus:[[-3,8,20,6]],dorn:[[0,6,30,7]],fels:[[-30,12,34,7],[34,12,24,6]]};
function gross(art,f,o){var G=GROSS[art],w=G[2]-6;return bild(w,G[1]+90,w>>1,G[1]+58,f,Object.assign({um:2,schnee:6,nach:()=>{FUSS[art].forEach((p,i)=>{wehe(p[0],p[1],p[2],p[3],i)})}},o))}
function vorrat(art,v){var S=vorrat.S,n=art+v;return S[n]||(S[n]=gross(art,()=>{DEFS[art](v*7+3)},art==='dorn'?{um:1}:null))}
function male(g,d){var k=d.v%60;if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);
 stelle(g,gross(d.art,()=>{({brunnen:brunnen,saeule:saeule,wrack:wrack,kopf:kopf,obelisk:obelisk,hand:hand}[d.art]||DEFS[d.art])(d.art==='saeule'?d.v:k);if(d.art==='kaktus'&&d.b)duell();if(d.art==='nadel')seil()},d.art==='dorn'?{um:1}:d.art==='brunnen'?{leuchtet:0}:null))}
// Quader in Reihen mit Fugen; W(y) halbe Breite, m(y) Mitte
function quader(y0,y1,W,m,r,k,hh,bb,v){for(var y=y0;y<y1;y++){var w=W(y),c=m(y),z=flo((y-y0)/hh),fy=(y-y0)%hh;for(var x=flo(c-w);x<=c+w;x++){var u=(x-c)/w,X=x+99+(z&1)*bb/2,s=flo(X/bb),fx=X-s*bb;Q(x,y,r,(v||.6)-u*.3-u*u*.08+(hs(s,z,k)-.5)*.24+(fx<1.5||fy<1.5?-.3:fx<3||fy<3?.1:0)+(rau(x/4,y/4,k)-.5)*.16)}}}
// Der Brunnen: trocken, die Schlange davor wartet noch
function brunnen(k){var i,x,y;brett(-40,-28,-42,-122,8,HO,{k:1,rund:1});brett(40,-28,42,-122,8,HO,{k:2,rund:1});
 // Innenwand, Finger von innen auf dem Rand
 for(y=-52;y<-20;y++)for(x=-46;x<47;x++){var q=x*x/2116+(y+36)*(y+36)/196;if(q<1)Q(x,y,C.stein,q>.62?.7-x*.003-(y>-36?-.1:.1):.02+(y+50)*.004)}
 quader(-34,9,y=>{return 46},()=>{return 0},C.stein,3,12,19,.62);for(x=-46;x<47;x++){var o=-36+sqrt(ma(0,1-x*x/2116))*14;for(y=-37;y<o;y++)if((y+36)/14>-1&&x*x/2116+(y+36)*(y+36)/196<.62)P(x,y,hex(y>-30?'241c26':'120d14'));else if(y<o)Q(x,y,C.stein,.8-x*.003)}
 [-19,13].forEach(X=>{for(i=0;i<4;i++){lin(X+i*4,-37,X+i*4-1,-25-(i%3),KN[5],2);P(X+i*4,-31,KN[1])}});
 brett(-50,-104,50,-106,7,HO,{k:4,rund:1});klu(0,-105,9,8,C.dorn,{rau:.05,v:.55});lin(0,-98,0,-74,C.seil[4],2);klu(0,-66,9,9,HO,{rau:.03,v:.5});kas(-9,-72,19,2,C.eisen[5]);knochen(-3,-80,5,-70);
 // Dach: ungleiche Schindeln
 for(i=0;i<3;i++)for(var j=0;j<11;j++){x=-60+j*11.4-i*1.5+(i&1)*5;if(hs(i,j,8)<.08)continue;brett(x+(5-j)*(2-i)*1.6,-150+i*11,x,-134+i*11+hs(i,j,9)*5,11,HO,{k:i*20+j,v:.44+hs(j,i,4)*.26,zack:4})}
 bsch(112,30,[t('brunnen1'),t('brunnen2')],.02,6,HO,0,-24);
 // Laterne; wer wartet: zwei Schädel und Sandalen, einer mit Kissen
 lin(42,-104,56,-104,C.eisen[3],2);lin(56,-104,56,-96,C.eisen[3]);kas(51,-96,11,14,C.eisen[2]);kas(53,-94,7,10,nacht||abend?C.feuer[4]:C.weiss[2]);kas(56,-94,1,10,C.eisen[2]);
 sandale(66,12,1);schaedel(68,8,2);sandale(92,15,1);schaedel(93,11,3);knochen(80,18,100,20);kas(-72,-14,14,20,C.ton[4]);klu(-65,-14,8,3,C.ton,{v:.1,rau:0});kas(-72,-10,14,2,C.ton[6])}
// Säulen einer versunkenen Stadt; v & 3 = welche: hoch mit Kapitell, abgebrochen, mit Schild, umgeknickt
function saeule(v){var n=v&3,h=[148,72,128,100][n],x,y;for(y=-h;y<9;y++){var q=(y+h)/h,W=16+q*3,o=n===1||n===3?rau(1,2,v)*0+0:0;for(x=-W;x<=W;x++){if(o===0&&(n&1)&&y<-h+(rau((x+40)/7,1,v)*22))continue;var u=x/W,ka=abs(((x/W+1)*3.2)%1-.5)*2;Q(x,y,C.marmor,.66-u*.32-u*u*.1-(ka<.36?.18:0)+(rau(x/5,y/14,v)-.5)*.24-((y+200)%44<2?.24:0))}}
 if(!(n&1)){kas(-19,-h-3,39,4,C.marmor[3]);klu(0,-h-9,23,8,C.marmor,{rau:.05,v:.66,korn:.12});[-1,1].forEach(s=>{klu(s*21,-h-8,7,7,C.marmor,{rau:.03,v:.62});ring(s*21,-h-8,3,3,C.marmor[1])});brett(-28,-h-19,28,-h-19,8,C.marmor,{v:.72,zack:3})}
 if(n===1)lin(-6,-60,4,-20,C.marmor[1]);if(n===2)bsch(76,15,[t('stock')],-.05,3,HO,0,-62);if(n===3){klu(30,2,15,14,C.marmor,{rau:.06,v:.58});ring(28,2,8,8,C.marmor[2]);ring(28,2,4,4,C.marmor[2])}
 if(n===0){for(var i=0;i<4;i++)kas(-9+i*5,-90,2,9,C.marmor[1]);lin(-12,-83,10,-88,C.marmor[1],2)}}
// Kopf einer Riesenstatue, bis zur Nase im Sand; ein Auge weint Sand (leben)
function kopf(){var x,y,i;for(y=-108;y<9;y++)for(x=-78;x<79;x++){var ki=x*.96+y*.1,ko=y-x*.07,q=(ko+112)/118,W=40+34*sin(mi(1,q*1.15+.12)*1.45);if(q<0||abs(ki)>W||ko<-108+ki*ki*.012)continue;var ge=abs(ki)<43&&ko>-84,st=((ko+(ge?0:abs(ki)*.5)+300)/9|0)&1,u=ki/W;
  Q(x,y,C.stein,ge?.68-u*.3+(rau(x/8,y/8,4)-.5)*.2:(st?.66:.42)-u*.3+(rau(x/8,y/8,4)-.5)*.2-(abs(abs(ki)-44)<2?.25:0))}
 function k(x,y,w,h,c){for(var i=0;i<w;i++)kas(x+i,y+(x+i)*.07,1,h,c)}
 k(-44,-90,88,7,C.stein[2]);k(-44,-90,88,2,C.stein[7]);klu(0,-92,7,11,C.bronze,{rau:.03,v:.6});
 [-1,1].forEach(s=>{k(s*22-14,-66,28,4,C.stein[1]);k(s*22-13,-54,26,12,C.weiss[4]);k(s*22-14,-56,28,3,C.stein[0]);k(s*22-13,-43,26,2,C.stein[1]);k(s*22-2,-54,9,11,C.blau[1]);k(s*22,-52,4,6,UM);kas(s*22+1,-52+s*2,2,2,C.weiss[5])});
 for(y=-50;y<2;y++){var w=5+(y+50)*.16;for(x=-w;x<=w;x++)Q(x,y,C.stein,.76-x*.05-(x>w-3?.2:0))}kas(-9,-3,5,4,C.stein[0]);kas(6,-3,5,4,C.stein[0]);for(i=0,x=30;i<44;i++){x+=(hs(i,3,3)-.42)*3;P(x,-104+i,C.stein[0]);P(x+1,-104+i,C.stein[0]);P(x+2,-104+i,C.stein[7])}
 sch(-46,-6,84,[t('kopf1'),t('kopf2')],7,.05,C.marmor)}
// Obelisk mit Gästeliste. Einer kam öfter
function obelisk(){for(var y=-196;y<-18;y++){var W=y<-178?(y+197)*.95:17.5+(y+178)*.062;for(var x=flo(-W);x<=W;x++)Q(x,y,y<-178?C.bronze:C.stein,(x<W*.4?.7:.4)-x*.004+(rau(x/7,y/12,5)-.5)*.2+(abs(x-W*.4)<1?.2:0))}
 quader(-22,10,()=>{return 35},()=>{return 0},C.stein,8,16,24,.64);[t('gaius'),t('titus'),t('gaius'),t('livia'),t('gaius'),t('gaius'),t('gaius')].forEach((s,i)=>{text(s,-2,-164+i*18,1,i===6?FARBE:C.stein[0],0,C.stein[7]);if(i===1||i===3)lin(-20,-159+i*18,15,-161+i*18,C.rot[3],2)});fu();text(t('liste'),0,-13,1,C.stein[0],0,C.stein[7])}
// Riesenhand, offen nach oben
function hand(){brett(0,14,0,-34,50,C.stein,{rund:1,w2:44,k:3,v:.6});klu(0,-46,33,26,C.stein,{rau:.04,v:.6,k:4});[[-24,-60,-36,-96,14],[-9,-64,-13,-112,15],[7,-64,9,-110,15],[22,-60,30,-94,14]].forEach((f,i)=>{brett(f[0],f[1]+12,f[2],f[3],f[4],C.stein,{rund:1,w2:12,k:i,v:.62});klu(f[2],f[3],6.4,6.4,C.stein,{rau:.04,v:.68});kas(f[2]-3,f[3]-3,6,5,C.stein[7]);[.35,.7].forEach(q=>{var X=f[0]+(f[2]-f[0])*q,Y=f[1]+(f[3]-f[1])*q;lin(X-6,Y,X+6,Y+2,C.stein[1])})});
 brett(24,-34,46,-58,15,C.stein,{rund:1,w2:12,k:9,v:.56});klu(46,-59,6.6,6.6,C.stein,{rau:.04,v:.62});for(var i=0;i<26;i++){P(-20+i*1.4,-44+sin(i/8)*7,C.stein[1]);P(-16+i*1.2,-34+sin(i/6)*4,C.stein[1])}klu(-2,-52,10,5,C.bronze,{rau:.02,v:.6});klu(-2,-54,8,3,C.glut,{v:.2,rau:0});
 sch(0,-14,76,[t('hand1'),t('hand2')],4)}
// Karrenwrack: Verkauft Sand
function rad(cx,cy,r,k){for(var i=0;i<8;i++){var a=i*.785+k;lin(cx,cy,cx+cos(a)*r,cy+sin(a)*r,HO[5],3)}for(i=0;i<r*7;i++){a=i/r/7*6.283;if(hs(k*9,a*3|0,3)<.06)continue;kas(cx+cos(a)*r-2,cy+sin(a)*r-2,4,4,T(HO,.55-cos(a)*.1-sin(a)*.2,i,1))}klu(cx,cy,5,5,HO,{rau:0,v:.5})}
function wrack(){var i;rad(-54,-10,25,.3);for(i=0;i<4;i++){for(var a=0;a<3.14;a+=.02)kas(-58+i*34+cos(a)*3+(i*.05),-52-i*5-sin(a)*38,3,3,HO[4]);}
 // Planenrest
 for(var x=-60;x<12;x++)for(var y=-94;y<-50+rau(x/9,1,4)*26-16;y++){var o=-88-(x+60)*.12+abs(sin((x+58)/34*3.14))*5;if(y>o&&hs(x>>3,y>>4,6)>.12)Q(x,y,C.weiss,.7+sin(x*.3+y*.08)*.1-(x+20)*.003)}
 brett(-78,-46,66,-66,9,HO,{k:3,v:.6,zack:7});brett(-76,-36,68,-56,9,HO,{k:4,v:.5,zack:8});brett(-74,-26,70,-46,9,HO,{k:5,v:.56,zack:6});brett(66,-46,104,2,6,HO,{k:7,zack:5});rad(34,-18,25,.7);
 [[-30,-52],[-8,-56],[14,-60],[2,-68]].forEach((p,i)=>{klu(p[0],p[1],14,10,C.seil,{rau:.08,v:.62,k:i});kas(p[0]-3,p[1]-11,6,4,C.seil[2])});[[74,2],[88,6]].forEach((p,i)=>{klu(p[0],p[1],14,9,C.seil,{rau:.08,v:.6,k:i+5})});klu(60,8,11,5,C.sand,{v:.8,rau:.1});
 sch(-32,-24,92,[t('karren1'),t('karren2')],5,-.03)}
// Duell mit einem Kaktus. Es steht neun zu null
function duell(){klu(0,-112,17,13,C.bronze,{rau:.03,v:.6,unten:-106,k:2});kas(-18,-107,36,3,C.bronze[6]);kas(-2,-131,5,9,C.rot[3]);klu(0,-130,11,4,C.rot,{v:.62});brett(-46,-72,-4,-62,5,C.eisen,{v:.8});lin(-42,-78,-39,-64,C.bronze[4],3);brett(-55,-74,-46,-72,4,C.leder,{});for(var y=-15;y<16;y++)for(var x=-15;x<16;x++)if(x*x+y*y<225)Q(x+30,y-30,x*x+y*y>150?C.bronze:C.rot,.62-x*.014-y*.01);klu(30,-30,4,4,C.bronze,{v:.7,rau:0});sch(-8,-24,72,[t('duell1'),t('duell2')],6);sandale(36,14,1);sandale(46,19,1)}
// Seil an der Nadel: unten Sandalen, oben eine Fahne
function seil(){lin(-8,-150,-13,-40,C.seil[4],2);for(var i=0;i<6;i++)kas(-12-i*.6,-138+i*18,4,3,C.seil[6]);lin(4,-196,4,-236,HO[5],3);for(var x=0;x<24;x++)for(var y=0;y<13-x*.35;y++)P(6+x,-236+y+sin(x/4)*2,C.rot[y<3?4:3]);sandale(-22,12,1);sandale(-6,16,1)}

function sandale(x,y,k){for(var j=-3;j<4;j++)for(var i=-10;i<11;i++)if(i*i/100+j*j/(i>0?12:8)<1)P(x+i,y+j,C.leder[j>1?2:5]);lin(x-3,y-3,x+4,y+3,C.leder[1],2);lin(x+4,y-3,x+4,y+2,C.leder[1],2);P(x+4,y-1,C.bronze[6])}
function schaedel(x,y,k,r){r=r||KN;klu(x,y-8,8,8,r,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,r[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function feder(x,y,l,n){for(var i=0;i<l;i++){var q=i/l,w=q<.25?0:4*sin((q-.25)/.75*2.8);for(var u=-w;u<=w;u++)P(x+n*i+u,y-i,u===0?KN[4]:C.glut[ma(1,3-(abs(u)>w-1?0:1)+(q>.85?2:0))]);if(!w)P(x+n*i,y-i,KN[4])}}
// Boden
var GB=1040,GH=624,OY=192,hoch;
// Raster: Stützpunkt je 8 Punkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=ma(rx,ry)*1.4+2,j0=run((y-m-OY)/2),i0=run((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(C.see,.5+w*.3+(g>.72?.2:0)-mi(.4,n/300)+(n<16?.24:0)+(nacht&&w>.7?.2:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 Rippelsand, 2 Steinpflaster, 3 Salzkruste, 4 Fliesen, 5 Weg und Pfad, 6 feuchter Sand, 7 Pflaster, 8 roter Sand, 9 Wasser, 10 Lehmschollen, 11 Kreisspur
// Fliese im Muster der versunkenen Stadt: Rand, Stern, Ecken; einige fehlen, viele liegen unter Sand
function fliese(u,v,v0,h){var a=flo(u/30),c=flo(v/19),fx=u-a*30,fy=(v-c*19)*30/19,q=hs(a,c,61);if(q<.09)return 0;if(fx<2||fy<3)return C.pfl[1+(h>.5)];var X=abs(fx-16),Y=abs(fy-16),m=X+Y,F=(a+c)&1?C.blau:C.rotf,r=m<6?C.weiss:m<11?F:X>9&&Y>9?F:C.weiss;return T(r,v0+(q-.5)*.24+(r===C.weiss?.14:.04)+(abs(fx-fy*q*2-6)<1.2&&q>.7?-.3:0),fx,fy)}
// Punkt auf Gaius' Kreis: a Winkel → [x,y,Richtung]
function kreis(a){var w=1+(rau(a*1.6+3,2,b.seed%89)-.5)*.13;return[RING[0]+cos(a)*RING[2]*w,RING[1]+sin(a)*RING[3]*w,Math.atan2(cos(a)*RING[3],-sin(a)*RING[2])]}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,fl=L.fl||[-9e3,0,1,1];hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(260,120,1),n2=R2(70,40,2),n3=R2(27,18,3),n4=R2(330,150,4),n5=R2(210,92,5),n6=R2(22,14,6),n7=R2(9,7,7),n8=R2(240,130,8),nw=netz(H.nass),we=netz((x,y)=>{return b.strasse?abs(y-H.wegY(x)):999}),
  li=netz((x,y)=>{var u=(x-1040)/720,v=(y-800)/330;return sqrt(u*u+v*v)}),pf=netz((x,y)=>{return H.lauf?999:y<640?abs(x-L.pfad(y)):999}),
  tf=netz((x,y)=>{return hyp((x-fl[0])/fl[2],(y-fl[1])/fl[3])}),
  // Dünenkämme: Phase läuft nach unten, am Horizont enger; Rippeln: feine Wellen, die um die Kämme biegen
  du=netz((x,y)=>{var t=(y-150)/1300;return 7.2*pow(t,.62)+1.15*sin(x/330+b.seed%7)*.5+(rau(x/300,y/260,91)-.5)*1.5+x/2600}),dm=netz((x,y)=>{var u=(x-1040)/640,v=(y-800)/300,k=sqrt(u*u+v*v);return mi(1,ma(0,(rau(x/360,y/170,92)-.34)*4))*mi(1,ma(0,(k-.72)*2.6))}),
  rp=netz((x,y)=>{return(y*.95+x*.26)/(7.5+y/260)+(rau(x/210,y/110,93)-.5)*5+(rau(x/46,y/60,94)-.5)*.9}),
  kr=netz((x,y)=>{var u=(x-RING[0])/RING[2],v=(y-RING[1])/RING[3];return hyp(u,v)/(1+(rau(Math.atan2(v,u)*1.6+3+(v<0?6.283*1.6:0),2,b.seed%89)-.5)*.13)}),nass=b.wasser||H.lauf&&H.lauf.fluss;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*7+n3(i,j)*4+n7(i,j)*1.3+hs(i,j,4)*.7;
 for(n=0;n<500;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,8+z()*16,4+z()*7,z()*.8-.4,(z()<.5?1:-1)*(1+z()*1.4),.2)}
 // Der Kreis: erst Sandalen (mit Absatz), dann barfuß, zuletzt Hände, Knie und eine Schleifspur. Dazu fremde Spuren, die alle hier vorbeikommen und nicht umkehren
 var ZE=[];L.a0=-.5+z()*.8;L.ende=kreis(L.a0+6.0);
 function spur(x,y,w,s,art){if(H.lauf&&H.lauf.rand(x,y)<14||!L.trocken(x,y,14))return;var X=x-sin(w)*s,Y=y+cos(w)*s*.7;if(art===2){druck(X,Y,8,6,w,4,1);druck(x+cos(w)*14-sin(w)*s*.7,y+sin(w)*10+cos(w)*s*.5,5,4,w,4,1);ZE.push([X,Y,w,.8])}else{druck(X,Y,8.4,4.2,w,art?3.6:4.4,1);if(!art)druck(X-cos(w)*11,Y-sin(w)*9,4.2,3.8,w,4.6,.7);else ZE.push([X+cos(w)*9,Y+sin(w)*8,w,1])}}
 for(i=0;i<92;i++){a=L.a0+i/92*5.9;q=kreis(a);spur(q[0],q[1],q[2],i%2?6:-6,i<44?0:i<74?1:2);if(i<60){q=kreis(a+.03);spur(q[0]*1.02-20.8,q[1]*1.035-28,q[2],i%2?5:-5,0)}}
 [[250,1130,620,-60],[1830,620,-520,-90],[1500,1190,420,-160]].forEach((s,n)=>{for(i=0;i<16;i++)spur(s[0]+s[2]*i/16,s[1]+s[3]*i/16+sin(i/3+n)*9,Math.atan2(s[3],s[2]),i%2?6:-6,n===1?1:0)});
 var KA=[];for(i=0;i<GB;i++)KA[i]=nw(i,6)>-40?0:7+rau(i/60,1,b.seed%83)*26+rau(i/13,2,3)*4;
 var schnee=b.schnee,br=b.strasse===2?37:24;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;if(j<24&&y<OY+KA[i]){ART[o]=9;continue}
  var h=hs(i,j,30),nn=nass?nw(i,j):-99,c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.12,e,m=dm(i,j),p=du(i,j),f=p-flo(p),
   R0=sin(rp(i,j)*6.283),rk=k<.85?.55:1,dune=m*(nacht?1.35:1)*(f<.03?.16:f<.36?-.4*(1-(f-.03)/.33):(f-.36)*.2),
   v=.64+d*.045+(n1(i,j)-.5)*.16+(n3(i,j)-.5)*.06+dune,rip=(R0>.5?.085:R0<-.55?-.1:0)*rk*(f<.3&&m>.4?.3:1);
  if(nn>fr*18){art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.lehm[5]}
  else{var pp=(y<650?pf(i,j):999)+fr*30,w=(b.strasse?we(i,j):999)+fr*(b.strasse===2?10:20),tt=(abs(x-fl[0])<380?tf(i,j):9)+fr*.5+(n2(i,j)-.5)*.7,st=n5(i,j)*.64+n2(i,j)*.22+fr*.36+(m>.3?-.12:0)-ma(0,.95-k)*.3,sa=n8(i,j)*.8+n2(i,j)*.2+fr*.24-(m>.3?.1:0)-ma(0,.95-k)*.45,ro=n4(i,j)*.8+n2(i,j)*.2+fr*.3,kk=abs(kr(i,j)-1)*300+fr*16;
   if(H.lauf&&H.lauf.rand(x,y)<30)kk=99;
   if(nn>-30+fr*40){art=6;c=T(C.lehm,v-.1+(nn+30)*-.004,x,y)}
   else if(w<br){if(b.strasse===2){art=7;var ze=flo((y+hs(flo(x/29),2,8)*3)/14),v1=x+(ze&1)*15+hs(ze,3,8)*8,spa=flo(v1/29),fx=v1-spa*29,fy=y+hs(flo(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.12?T(C.sand,v,x,y):fx<2||fy<2?C.sand[2+(h>.5)]:T(C.pflaster,v+.02+(hs(spa,ze,7)-.5)*.22+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;var sr=abs(abs(y-H.wegY(x))-11);c=T(C.lehm,v+.1-(sr<4?.13:0)+(sr>4&&sr<7?.06:0),x,y)}}
   else if(tt<1&&(e=dr(x,y,74,15,44)*.8+fr*.12)<.55&&(q=fliese(x-fl[0]+900,y-fl[1]+570,v-(tt>.9?.12:0)-(e>.52?.16:0),h))){art=4;c=q}
   else if(kk<17){art=11;c=T(C.sand,v-.1-(kk>12?.05:0)+(h-.5)*.05,x,y)}
   else if(pp<19){art=5;c=T(C.sand,v-.08,x,y)}
   else if(sa>.655){
     // Salz: große Vielecke mit aufgeworfenen Rändern; am Rand dünn über Lehm
     var gx=flo(x/40),gy=flo(y/25),b1=1e9,b2=1e9,bi=0;for(a=-1;a<2;a++)for(e=-1;e<2;e++){var hx=(gx+a+.1+hs(gx+a,gy+e,61)*.8)*40-x,hy=((gy+e+.1+hs(gx+a,gy+e,62)*.8)*25-y)*1.5,dd=hx*hx+hy*hy;if(dd<b1){b2=b1;b1=dd;bi=hs(gx+a,gy+e,63)}else if(dd<b2)b2=dd}
     var sp=sqrt(b2)-sqrt(b1);if(sa<.685){art=10;c=sp<2.4?C.lehm[1]:T(C.lehm,v+.04+(bi-.5)*.2+(sp<5?.12:0),x,y)}else{art=3;c=T(C.salz,v+(sp<2?-.24:sp<6?.26:.02)+(bi-.5)*.14+(h-.5)*.05,x,y)}}
   else if(st>.535){art=2;c=T(C.pfl,v+.1+(dr(x,y,4,3,38)-.5)*.42,x,y);if(st<.55&&h>.45)c=T(C.sand,v,x,y)}
   else if(ro>.57){art=8;c=T(C.orange,v+rip+(h-.5)*.04,x,y)}
   else{art=1;c=T(ro>.55&&h>.5?C.orange:C.sand,v+rip+(h-.5)*.04,x,y)}
   if(schnee&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(pp<17||w<br||kk<17||tt<1?.5:.3)){c=T(C.schnee,.5+d*.075+dune+rip*.6+(n1(i,j)-.5)*.3-(k>1?.1:0),x,y);art=0}}
  ART[o]=art;a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 // Körnung im feinsten Punkt, helle Kanten der Rippeln
 for(n=0;n<26000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.92:1.07);
 ZE.forEach(p=>{for(i=-2;i<3;i++){x=p[0]-sin(p[2])*i*2.4+cos(p[2])*(2-abs(i));y=p[1]+cos(p[2])*i*1.9+sin(p[2])*2;ton(x,y,.7);ton(x+1,y,.74);ton(x,y+1,1.12)}});
 // Mumienbinde: vom Sarkophag weg, dann nur noch Fußspuren
 x=L.sx+26;y=L.sy+8;q=x<1040?1:-1;for(i=0;i<230;i++){x+=q*.86;y+=.16+cos(i/17)*.55;a=artBei(x,y);if(a===9||a===7||H.lauf&&H.lauf.rand(x,y)<8)break;for(j=0;j<6;j++)P(x,y+j,j===0?C.weiss[5]:j===5?C.weiss[1]:(i%13<1?C.weiss[1]:C.weiss[4]));ton(x,y+6,.75);ton(x,y+7,.85)}
 // Kiesel: dicht auf dem Steinpflaster, sonst einzeln
 for(n=0;n<5200;n++){x=z()*2080;y=OY+z()*1244;q=artBei(x,y);if(q===2?z()<.12:q===9||q===7||q===0||z()<.88)continue;i=1.2+z()*z()*(li(x>>1,(y-OY)>>1)<.55?2:q===2?4.4:3.4);for(j=0;j<i;j++)ton(x+i*.5+j,y+i*.6+1,.76);a=z();klu(x,y,i,i*.68,a<.4?C.pfl:a<.75?C.stein:C.fels,{rau:.18,v:.64,korn:.1,k:n})}
 // Dürres Gras, vom Wind gekämmt, jedes mit einer kleinen Sandfahne im Windschatten
 var GR=[];for(n=0;n<1300;n++){x=z()*2080;y=OY+34+z()*1210;q=artBei(x,y);if(!(q===8&&z()<.5||q===1&&z()<.22||q===2&&z()<.5||q===6))continue;if(li(x>>1,(y-OY)>>1)<.62&&z()<.8)continue;GR.push([x,y,q,z()])}
 GR.sort((p,q)=>{return p[1]-q[1]}).forEach(p=>{x=p[0];y=p[1];var hb=(p[2]===6?9+p[3]*13:5+p[3]*9)*mi(1,.5+(y-200)/700),r=p[2]===6?C.gruen:C.halm;for(i=0;i<16;i++){ton(x+4+i,y+1+(i>>3),.8);if(i<11)ton(x+4+i,y+2+(i>>2),.86)}
  for(i=0;i<8;i++){var ne=(i-4)*.2+.22,l=hb*(.6+hs(i,x|0,83)*.6);for(var s=0;s<l;s++){q=s/l;P(x+i*1.3-5+ne*s*(.5+q),y-s,r[mi(r.length-1,run(.4+q*4.4))])}}});
 // Kante zum Horizont: Kämme mit einzelnen Halmen
 if(KA[GB>>1])for(x=0;x<2080;x+=1){y=OY+KA[x>>1];for(j=0;j<3;j++)P(x,y+j,C.sand[7-j]);if(hs(x,1,9)<.03)for(j=0;j<7;j++){P(x+j*.4,y-j,C.halm[2]);P(x+3+j*.6,y-j*.8,C.halm[3])}}
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}

// Ferne: Dünenmeer in vier Lagen, drei Pyramiden (eine unfertig, eine verkehrt herum gebaut), dazwischen flirrt eine Oase, die es nicht gibt
function ferne(g){start(b,H);var N=230,s=b.seed%997,x,y,i,q,m=LA.blick,HZ=128,sm=m<1040?1:-1,see=b.wasser===1;Z=puffer(0,0,2080,N);
 var HI=abend?R('4b2a50 7c3a50 b04e42 d8713a ee9a48 f8c26c ffe2a0'):nacht?R('0b1330 111d40 1a2b54 28406c 3e5c88'):R('4f9cc4 74b4d0 9fcbd6 c4dcd6 e2e8d2 f4efd4'),DU=abend?R('5c2c3c 843c3c ab5438 cf7440 e89a56 f6bf7c'):R('a08f9c bfa598 d7bd9c e6d0a8 f2e1bd faf0d4'),PY=abend?R('5a2f3e 7c4040 a85c42 d08650 eeb070'):R('a8959a bba492 d0b794 e2cca4 f1e0bc');
 for(y=0;y<N;y++)for(x=0;x<2080;x+=2){var c=T(HI,.02+y/HZ*.96+(rau(x/240,y/8,s)-.5)*.09,x,y),st=0;if(nacht&&y<HZ&&hs(x,y,s)>.991-(rau(x/200+y/60,y/50,s)>.62?.02:0))st=c,c=hex(hs(x,y,3)<.3?'ffe9c0':'eaf0f6');Z.d[y*2080+x]=c;Z.d[y*2080+x+1]=st||c}
 // Sonne oder großer Mond
 var sx=m-sm*190;if(!nacht){var R0=abend?50:27,sy=abend?HZ-26:40;for(y=-90;y<91;y++)for(x=-90;x<91;x++){var r2=hyp(x,y);if(sy+y<0)continue;if(r2<R0)P(sx+x,sy+y,abend?hex(y<0?'fff0b0':'ffcf70'):hex('fffdf0'));else if(r2<R0+40&&(hs(x>>1,y>>1,4)-.5)*.5+(r2-R0)/40<.42)P(sx+x,sy+y,abend?hex('fbb45c'):hex('fdf6d2'))}}
 else for(y=-34;y<35;y++)for(x=-34;x<35;x++)if(x*x+y*y<1120)P(sx+x,48+y,rau(x/9+9,y/9,3)>.6?hex('c4d0dc'):hex('f6f7ea'));
 // Pyramiden: linke Seite Licht, rechte Schatten, Steinlagen
 function pyr(px,h,w,art){for(var y=0;y<h;y++){var W=art===2?w*(y/h)+2:w*(1-y/h);if(art===1&&y>h*.72)break;for(var x=-W;x<=W;x++){var l=x<W*.24?.74:.3;P(px+x,HZ+10-y,T(PY,l+(y%5<1?-.12:0)+(rau(x/7,y/5,h)-.5)*.2,x|0,y))}}
  if(art===1){for(i=0;i<5;i++)lin(px+w*.3+i*4,HZ+10-h*(.68-i*.02),px+w*.3+i*4,HZ+10-h*.68-22,PY[0]);lin(px+w*.3-3,HZ+10-h*.7-14,px+w*.3+24,HZ+10-h*.7-16,PY[0]);for(y=0;y<h*.28;y++)for(x=-w*(.28-y/h);x<=w*(.28-y/h);x++)P(px-w*1.35+x,HZ+12-y,T(PY,x<w*.06?.74:.3,x|0,y))}
  if(art===2){for(i=-1;i<2;i+=2)lin(px+i*w*.5,HZ+10-h*.5,px+i*w*.85,HZ+10,PY[0],2)}}
 pyr(m+sm*330,82,112,0);pyr(m+sm*545,56,78,1);pyr(m+sm*730,40,42,2);
 // Dünenlagen
 for(q=0;q<4;q++){var top=[];for(x=0;x<2082;x++){var a=rau(x/(210-q*20),q+3,s),e=rau(x/(74-q*6),q+9,s);top[x]=[HZ+2,HZ+14,HZ+34,HZ+58][q]-(1-abs(a*2-1))*[12,17,24,30][q]-e*[3,4,6,8][q]}
  for(x=0;x<2080;x++){for(y=ma(0,flo(top[x]));y<N;y++){var t0=y-top[x],e=run(x+t0*(1.5-q*.2)*sm+(rau(x/26,y/9,q)-.5)*8),an=top[ma(0,mi(2080,e))]-top[ma(0,mi(2080,e))+1],l=(an>0?.72:.72+an*3.6)-(an<0?.12:0)+t0*.003+(rau(x/70,y/3,q)-.5)*.16;if(t0<2)l=.92;l-=(3-q)*.03;P(x,y,T(DU,l,x,y))}}}
 // Die Oase: Palmen stehen auf dem Kopf im Dunst
 if(!see&&!nacht){var ox=m-sm*520;for(y=0;y<9;y++)for(x=-120+y*6;x<121-y*6;x++)if(hs(x>>3,y,5)>.18)P(ox+x,HZ+12+y,C.see[mi(6,4+(hs(x>>2,y,6)*3|0))]);[-60,-22,6,48].forEach((d,n)=>{var h=22+n%3*6;for(i=0;i<h;i++)P(ox+d+sin(i/9)*3,HZ+12-i,C.gruen[1]);for(i=0;i<7;i++){var a=-3.1+i*.52;lin(ox+d+1,HZ+12-h,ox+d+cos(a)*12,HZ+12-h+sin(a)*5+3,C.gruen[1+i%3])}for(i=0;i<h*.6;i+=2)P(ox+d+sin(i/9)*3,HZ+21+i,C.gruen[3])})}
 // Pfosten der alten Karawanenstraße
 for(i=0;i<9;i++){q=i/9;y=HZ+34+q*q*70;x=LA.pfad(200)+34+(1-q)*sm*60;lin(x,y,x,y-6-q*20,C.holz[2],1+(q>.5))}
 if(see)for(y=176;y<N;y++)for(x=0;x<2080;x++)P(x,y,wasserfarbe(x,y,(y-170)*2));
 if(nacht){var alt=Z.d.slice();mond(Z.d,.5);for(y=0;y<HZ-20;y++)for(x=0;x<2080;x++){c=alt[y*2080+x];if((c&255)>175&&(y<92&&(c>>16&255)>189||hyp(x-sx,y-48)<36))Z.d[y*2080+x]=c}}
 var c1=H.leinwand(2080,N);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,N),0,0);g.drawImage(c1,0,0)}

// Kleinigkeiten
function rippen(x,y,n,h){lin(x-n*5,y,x+n*5,y-2,KN[2],3);for(var i=0;i<n;i++)for(var j=0;j<h;j++){var q=j/h;kas(x-n*4.5+i*9+sin(q*2.7)*7,y-j,3-(q*2|0),1,T(KN,.82-q*.15,i,j))}}
function arm(ax,ay,bx,by){knochen(ax,ay,bx,by);var a=Math.atan2(by-ay,bx-ax);for(var i=-1;i<3;i++)lin(bx,by,bx+cos(a+(i-.5)*.35)*8,by+sin(a+(i-.5)*.35)*8,KN[5])}
function kiste(x,y,w,h,k){for(var i=0;i<3;i++)brett(x-w/2,y-h+(i+.5)*h/3,x+w/2,y-h+(i+.5)*h/3,h/3-1,HO,{v:.6,k:k+i,zack:2});kas(x-w/2+2,y-h,3,h,HO[3]);kas(x+w/2-5,y-h,3,h,HO[3])}
var K={
 // immer da
 sarg:[210,190,()=>{var x,y,i;function form(X,h,f){for(y=-h;y<7;y++){var q=(y+h)/h,W=q<.2?13+sin(q/.2*1.57)*5:q<.27?18+(q-.2)*170:30-(q-.27)*15;for(x=-W;x<=W;x++)f(X+x+y*.05,y,x/W,q,W-abs(x))}}
   form(-32,136,(x,y,u,q,r)=>{r<4?Q(x,y,C.bronze,.72-u*.3):Q(x,y,C.glut,.06+ma(0,.24-hyp(u,q-.4)*.4))});
   for(i=0;i<5;i++){x=-46+i*7;lin(x,-96+i*3,x+3,-64+i*9,C.weiss[3+i%2],2)}lin(-52,-30,-22,4,C.weiss[4],4);
   form(36,130,(x,y,u,q,r)=>{var s=(y+300)%18;Q(x,y,r<3?C.bronze:q<.24?abs(u)<.6?C.bronze:(s%6<3?C.blau:C.bronze):s<5?C.blau:s<8?C.bronze:s<13?C.rotf:C.bronze,.66-u*.3)});
   [-6,6].forEach(d=>{kas(30+d-3,-114,6,3,C.weiss[5]);kas(30+d-1,-114,3,3,UM);kas(30+d-4,-118,8,2,UM)});kas(27,-102,7,2,C.rot[1]);kas(28,-98,5,12,C.blau[1]);lin(18,-62,46,-78,C.bronze[7],3);lin(48,-62,20,-78,C.bronze[7],3);
   sch(-32,-58,98,[t('sarg1'),t('sarg2')],3,-.03)},[70,9]],
 wieder:[90,92,()=>{brett(0,-66,2,8,7,HO,{rund:1,k:2});bsch(74,30,[t('wieder1'),t('wieder2')],.05,3,HO,2,-74);for(var i=0;i<14;i++)lin(-22+i*3+(i>4?3:0)+(i>9?3:0),-36,-22+i*3+(i>4?3:0)+(i>9?3:0),-30,C.weiss[4]);brett(-26,-33,28,-32,10,HO,{v:.5,zack:3});for(i=0;i<16;i++)if(i%5!==4)lin(-22+i*3,-36,-22+i*3,-30,C.weiss[5]);else lin(-22+i*3-12,-30,-22+i*3-1,-36,C.weiss[5])},[18,5]],
 schlauch:[80,56,()=>{klu(0,3,20,7,C.sand,{v:.6,rau:.2});brett(-2,4,2,-22,4,KN,{rund:1,v:.6});brett(4,4,6,-21,3,KN,{rund:1});klu(4,-25,6,5,KN,{v:.65,rau:.05});for(var i=0;i<4;i++)lin(-1+i*3,-28,-3+i*4,-39+abs(i-1)*2,KN[5],2);lin(9,-24,15,-30,KN[5],2);klu(4,-38,12,6,C.leder,{v:.6,rau:.12});lin(12,-42,20,-46,C.leder[5],3);P(22,-42,C.see[5]);lin(-6,-36,6,-34,C.leder[1])},[16,5]],
 teppich:[120,60,()=>{for(var y=-22;y<9;y++)for(var x=-46;x<47;x++){var X=x-y*.5,r=43+sin(y*.6)*2;if(abs(X)>r)continue;var w=sin(X*.22+sin(y*.5)*2+y*.9);Q(x,y,abs(X)>r-4||y<-19||y>5?C.weiss:C.see,abs(X)>r-4||y<-19||y>5?.6:.42+w*.16-(y>3?.1:0))}for(y=-22;y<9;y+=3){lin(-46+y*.5+2,y,-51+y*.5,y+1,C.weiss[4]);lin(44+y*.5,y,50+y*.5,y+1,C.weiss[4])}lin(-14,-2,-2,-8,C.leder[1]);sch(8,-44,80,[t('teppich')],2)},[0,0]],
 uhr:[100,96,()=>{var y,x;klu(6,4,40,9,C.sand,{v:.72,rau:.16,korn:.1});klu(20,-2,20,9,C.sand,{v:.8,rau:.1,korn:.1});brett(-28,-2,-6,-74,5,HO,{k:2});brett(10,4,32,-66,5,HO,{k:3});brett(-34,-2,14,8,8,HO,{v:.65,k:5});brett(-12,-78,38,-66,8,HO,{v:.7,k:4});for(y=-68;y<2;y++){var q=(y+34)/34,W=3+abs(q)*15+(abs(q)>.8?2:0),m=2-y*.3-9;for(x=-W;x<=W;x++){if(q>.1&&x>2&&y>-26&&y<-8)continue;var s=q>.35||q<0&&q>-.3;P(m+x,y,s?T(C.sand,.7-x*.02,x|0,y):T(C.salz,abs(abs(x)-W)<2?.9:x<-W*.4?.8:.42,x|0,y))}}lin(6,-18,12,-2,C.sand[6],3);sch(-6,-22,84,[t('uhr1'),t('uhr2')],3,-.03)},[38,8]],
 kamel:[176,66,()=>{var i;klu(-8,-16,30,13,C.rot,{v:.5,rau:.08});klu(-26,-26,8,12,C.leder,{v:.55,rau:.06});klu(12,-25,8,11,C.leder,{v:.55,rau:.06});klu(-8,-23,14,5,C.leder,{v:.14,rau:.1});for(i=0;i<9;i++){lin(-36+i*7,-9,-36+i*7,-1+(i&1)*3,C.feuer[3],2);kas(-37+i*7,0+(i&1)*3,4,3,C.feuer[1+(i&1)*2])}for(i=0;i<5;i++)klu(-26+i*9,-14,2.6,2.6,C.weiss,{v:.7,rau:0});lin(-34,-20,-58,2,C.seil[4],2);klu(-60,4,5,4,C.bronze,{v:.7,rau:.02});sch(46,-26,80,[t('kamel1'),t('kamel2')],2)},[36,7]],
 kamin:[90,70,()=>{quader(-44,8,()=>{return 13},()=>{return 0},C.rotf,4,8,13,.62);kas(-17,-48,35,6,C.rotf[4]);kas(-17,-48,35,2,C.rotf[5]);kas(-10,-47,21,3,UM);brett(20,8,46,6,12,C.seil,{v:.55,k:3,zack:3});bsch(80,15,[t('kamin')],-.04,5,HO,2,-24)},[24,6]],
 grab:[100,80,()=>{klu(4,5,36,8,C.sand,{k:3,v:.62,rau:.2});for(var y=-62;y<6;y++)for(var x=-31;x<32;x++)if(y>-46||x*x/961+pow((y+46)/16,2)<1)Q(x+y*.06,y,C.stein,.64-x*.005+(y<-56?.14:0)+(rau(x/8,y/7,4)-.5)*.3);text(t('grab1'),-2,-50,1,C.stein[0],0,C.stein[7]);text(t('grab2'),-2,-37,1,C.stein[0],0,C.stein[7]);text(t('grab3'),-1,-24,1,C.stein[0],0,C.stein[7]);text(t('grab4'),-1,-11,1,FARBE)},[38,7]],
 schaufel:[150,66,()=>{var i;klu(-16,0,26,12,C.sand,{v:.74,rau:.16,korn:.14});for(var y=-6;y<8;y++)for(var x=8;x<44;x++)if(pow((x-26)/18,2)+pow((y-1)/7,2)<1)P(x,y,C.leder[y<-1?0:1]);brett(-18,-8,-12,-58,4,HO,{rund:1,v:.6});brett(-18,-58,-6,-57,4,HO,{});klu(-19,-6,7,8,C.eisen,{v:.6,rau:.05});sch(30,-42,88,[t('schaufel1'),t('schaufel2')],2);arm(26,4,32,-8)},[42,8]],
 // wechselnd
 besen:[120,64,()=>{for(var y=-10;y<11;y++)for(var x=-50;x<40;x++)if(abs(x+y*.6)<42)if((x+y*2)%7===0)P(x,y,C.sand[3]);else if((x+y*2)%7===1)P(x,y,C.sand[7]);brett(26,-2,14,-56,4,HO,{rund:1,v:.6});for(var i=0;i<9;i++)lin(24+i*.8,-8,19+i*2.4,8,C.halm[2+i%4],2);kas(22,-11,10,3,C.rot[3]);sch(-18,-32,86,[t('besen')],2)},[0,0]],
 fisch:[110,76,()=>{var i;kiste(0,6,72,24,3);for(i=0;i<3;i++){var y=-20-i%2*4,x=-20+i*20;lin(x-12,y,x+10,y,KN[4],2);for(var j=0;j<5;j++)lin(x-8+j*4,y-4,x-7+j*4,y+4,KN[5]);klu(x+12,y,5,4,KN,{v:.7,rau:.04});P(x+13,y-1,UM);lin(x-12,y,x-17,y-5,KN[5],2);lin(x-12,y,x-17,y+5,KN[5],2)}brett(-30,-18,-30,-58,4,HO,{});brett(30,-18,30,-58,4,HO,{});bsch(88,28,[t('fisch1'),t('fisch2')],-.03,4,HO,0,-62)},[40,7]],
 flasche:[80,40,()=>{klu(-14,-6,15,8,C.blau,{v:.6,rau:.02,korn:.08});kas(0,-10,12,6,C.blau[3]);kas(11,-11,5,8,HO[5]);kas(-22,-9,14,3,C.blau[5]);brett(8,2,36,6,13,C.weiss,{v:.72,zack:2});text(t('flasche'),21,-1,1,TINTE,.1)},[24,5]],
 schirm:[90,80,()=>{var i,x,y;for(x=-34;x<35;x++)for(y=-62;y<-34;y++){var o=-62+x*x*.017,s=abs(((x+34)/14)%1-.5);if(y>o&&y<-38+s*8)Q(x,y,flo((x+34)/14)&1?C.rot:C.weiss,.66-x*.006-(y+62)*.006)}brett(0,-64,1,4,3,HO,{rund:1});kas(-1,-68,3,6,C.bronze[6]);sch(0,-28,76,[t('schirm')],2);klu(20,4,8,5,C.leder,{v:.5,rau:.05})},[22,6]],
 lampe:[90,56,()=>{klu(0,-10,15,8,C.bronze,{rau:.02,v:.62});lin(12,-12,25,-19,C.bronze[5],4);kas(23,-21,5,3,C.bronze[7]);ring(-18,-11,6,5,C.bronze[4],2);klu(0,-19,6,3,C.bronze,{v:.7,rau:0});klu(0,-23,2,2,C.bronze,{v:.9,rau:0});kas(-6,-2,13,5,C.bronze[3]);bsch(72,15,[t('lampe')],.03,2,HO,2,3)},[22,5]],
 burg:[110,70,()=>{var r=C.orange;[[-22,30],[0,42],[22,28]].forEach((p,i)=>{for(var y=-p[1];y<6;y++)for(var x=-9;x<10;x++){var W=8+(y+p[1])*.05;if(abs(x)<=W&&(y>-p[1]+4||(x+9)%7<4))Q(p[0]+x,y,r,.66-x*.03+(rau(x/3,y/3,i)-.5)*.2)}});kas(-28,-14,56,20,r[4]);kas(-28,-14,56,2,r[6]);klu(0,2,5,8,C.leder,{v:.1,rau:0,unten:5});lin(0,-42,0,-56,HO[4]);kas(1,-56,10,6,C.rot[3]);klu(44,0,7,8,C.blau,{v:.6,rau:.03});ring(44,-6,7,6,C.eisen[4]);sch(-4,-20,72,[t('burg1'),t('burg2')],2)},[40,7]],
 treppe:[120,66,()=>{var i;for(i=0;i<5;i++)brett(-30+i*3,-24+i*5,30-i*3,-24+i*5,5,C.stein,{v:.72-i*.1,k:i});klu(0,2,28,8,C.sand,{v:.7,rau:.2});brett(-36,-32,-32,8,6,C.stein,{v:.7});brett(36,-32,32,8,6,C.stein,{v:.5});brett(38,8,54,-30,12,HO,{v:.55,k:2,zack:2});klu(46,-8,2,2,C.bronze,{v:.8,rau:0});bsch(90,15,[t('treppe')],.02,3,HO,0,-42)},[36,7]],
 krug:[130,60,()=>{klu(-34,-12,15,16,C.ton,{rau:.02,v:.56});kas(-41,-32,14,8,C.ton[4]);kas(-43,-34,18,3,C.ton[6]);lin(-26,-28,-18,-14,C.ton[3],3);for(var i=0;i<5;i++)lin(-28+i,-18+i*3,-25+i*(i%2),-15+i*3,UM);klu(-12,4,8,3,C.ton,{v:.45,rau:.3});sch(22,-28,74,[t('krug1'),t('krug2')],2,-.03)},[22,6]],
 glas:[70,30,()=>{for(var i=0;i<13;i++){var x=-24+hs(i,1,7)*48,y=-6+hs(i,2,7)*11,h=3+hs(i,3,7)*9;for(var j=0;j<h;j++)kas(x+j*.3,y-j,ma(1,(h-j)*.5),1,(j+i)%4<1?C.weiss[5]:C.blau[2+i%3])}},[0,0]],
 kugel:[120,30,()=>{for(var i=0;i<46;i++){var x=-52+i*2,y=sin(i/7)*5;P(x,y-3,C.sand[1]);P(x,y+3,C.sand[1]);if(i%3===0){P(x+1,y-5,C.sand[2]);P(x+1,y+5,C.sand[2])}else kas(x,y,2,1,C.sand[3])}schaedel(48,2,3)},[0,0]],
 engel:[110,60,()=>{var i,j;for(i=0;i<2;i++)for(var a=-1.1;a<1.2;a+=.02)for(j=20;j<40;j+=1)if(hs(j,a*30|0,1)<.7)P((i?1:-1)*cos(a)*j,-10+sin(a)*j*.5,(j+(a*20|0))%5?C.sand[4]:C.sand[1]);schaedel(0,-22,3);rippen(0,-6,3,9);[-1,1].forEach(s=>{knochen(s*10,-14,s*22,-20);arm(s*22,-20,s*34,-26);knochen(s*5,-2,s*12,8);knochen(s*12,8,s*16,18)})},[0,0]],
 kompass:[110,50,()=>{klu(-26,-4,15,10,C.bronze,{rau:.01,v:.6});klu(-26,-6,11,7,C.weiss,{rau:0,v:.75,korn:.05});lin(-32,-9,-26,-6,C.rot[3],2);lin(-26,-6,-18,-3,C.blau[1],2);klu(-46,-6,9,7,C.bronze,{rau:.01,v:.7});bsch(66,28,[t('kompass1'),t('kompass2')],.03,2,HO,24,-28);brett(24,0,24,8,4,HO,{})},[34,6]],
 topf:[60,70,()=>{klu(0,-6,14,12,C.eisen,{rau:.02,v:.58,oben:-12});kas(-16,-13,33,3,C.eisen[6]);wuchs(0,-10,0,-38,12,3);wuchs(4,-24,13,-25,7,4);wuchs(13,-24,13,-34,7,5);klu(0,-45,4,3,C.rot,{v:.8,rau:.1});for(var i=0;i<9;i++)P(-4+hs(i,1,2)*9,-14-i*3,C.weiss[5])},[18,5]],
 anker:[100,80,()=>{var i;brett(-6,-2,8,-62,7,C.eisen,{rund:1,v:.5});brett(-10,-50,24,-42,6,HO,{});ring(9,-67,5,5,C.eisen[4],3);for(i=0;i<7;i++)klu(14+i*5,-60+i*i*1.5,3.4,2.6,C.eisen,{v:.6,rau:0,k:i});for(var a=.2;a<2.9;a+=.03)kas(-6+cos(a)*26,-10+sin(a)*13,5,5,C.eisen[3]);klu(0,6,34,7,C.sand,{v:.66,rau:.16})},[34,6]],
 ski:[80,84,()=>{[-8,6].forEach((x,i)=>{brett(x,4,x+6,-64,6,HO,{v:.72,k:i});lin(x+6,-64,x+13,-70,HO[7],4);kas(x+1,-28,8,4,C.leder[2])});lin(24,4,30,-50,HO[4],2);ring(25,-2,4,3,HO[3]);bsch(72,15,[t('ski')],-.03,2,HO,0,-20)},[22,5]],
 spaten:[60,30,()=>{sandale(-16,0,1);sandale(-2,2,1);for(var i=0;i<4;i++)lin(8+i*5,-4+i,8+i*5,-10+i-(i%2)*3,C.feuer[2+i%3]);lin(14,6,24,4,C.glut[1],2)},[0,0]],
 geier:[90,120,()=>{ast2(-6,8,-2,-88,9);ast2(-3,-60,-30,-84,6);ast2(-2,-72,28,-98,6);bsch(78,28,[t('geier1'),t('geier2')],.03,3,HO,2,-52);feder(-24,4,20,-.3);feder(16,8,22,.35);for(var i=0;i<14;i++)kas(-6+hs(i,1,3)*7,-84+hs(i,2,3)*70,2,3,C.weiss[4]);kas(20,-104,18,4,C.weiss[4]);kas(23,-103,3,9,C.rot[3])},[26,6]],
 // Füllsel
 halm:[70,50,k=>{for(var i=0;i<24;i++){var x=-18+i*1.5,l=16+hs(i,k,1)*20,n=(i-12)*.05+.12;for(var s=0;s<l;s++){var q=s/l;P(x*.5+n*s*(1+q),-s+2+(i%3),T(C.halm,.12+q*.78+(hs(i,k,2)-.5)*.2,i,s))}}},[16,5]],
 kugelkak:[70,40,k=>{[[0,-10,15,13],[20,-4,9,8]].slice(0,1+k%2).forEach((p,n)=>{for(var y=-p[3];y<=p[3];y++)for(var x=-p[2];x<=p[2];x++){var u=x/p[2],v=y/p[3],q=u*u+v*v;if(q<1){var g=Math.asin(ma(-1,mi(1,u/sqrt(ma(.02,1-v*v)))))*3;Q(p[0]+x,p[1]+y,C.kak,.6-u*.3-v*.26-(abs(g%1)<.24?.22:0))}}for(var i=0;i<18;i++)P(p[0]+(hs(i,k,3)-.5)*p[2]*1.8,p[1]+(hs(i,k,4)-.5)*p[3]*1.6,C.weiss[5]);klu(p[0],p[1]-p[3],4,2.6,C.rot,{v:.85,rau:.2})})},[16,5]]};
function ast2(ax,ay,bx,by,w){brett(ax,ay,bx,by,w,C.dorn,{rund:1,k:w,w2:w*.4,rinde:1})}
var STETS=['wieder','uhr','schlauch','teppich','kamel','kamin','grab','schaufel'],WECHSEL=['besen','fisch','flasche','schirm','lampe','burg','treppe','krug','glas','kugel','engel','kompass','topf','anker','ski','spaten','geier'];
// Zwei Szenen vor der Kampffläche: der Ruderer, der von Wasser gehört hatte, und ein Spiel, bei dem noch jemand am Zug ist
var SZ={
 boot:()=>{var x,y;for(x=-88;x<89;x++){var o=-26-x*x*.0024+abs(x)*.02,u=14-x*x*.0021;for(y=o;y<u;y++)Q(x,y,HO,.62-(y-o)*.008-x*.001+((y-o)%9<1.4?-.25:0)+(rau(x/22,y/2,3)-.5)*.3-(x>40&&x<54&&y>-14&&y<-2?.6:0));kas(x,o-2,1,4,HO[7])}
  rippen(-6,-32,3,20);lin(-6,-34,-4,-62,KN[4],3);schaedel(-4,-62,3);klu(-4,-79,17,4,C.halm,{v:.6,rau:.05});klu(-4,-83,8,6,C.halm,{v:.66,rau:.05});arm(4,-54,24,-40);arm(-12,-54,-30,-40);
  brett(28,-46,62,12,4,HO,{rund:1,v:.66});brett(60,8,70,22,11,HO,{v:.7});brett(-34,-46,-66,10,4,HO,{rund:1,v:.66});brett(-64,8,-74,22,11,HO,{v:.7});bsch(98,15,[t('boot')],.02,3,HO,2,-12)},
 spiel:()=>{var i,j;klu(0,2,46,10,C.stein,{v:.42,k:2,rau:.08});for(j=0;j<5;j++)for(i=0;i<9;i++)kas(-30+i*7-j*1.5,-15+j*4,7,4,(i+j)&1?C.leder[2]:C.weiss[4]);kas(-32,-17,64,2,HO[6]);[[-20,-12,1],[-6,-8,0],[8,-13,1],[19,-6,0],[2,-2,1]].forEach(p=>{klu(p[0],p[1]-3,3,4,p[2]?C.rot:C.glut,{v:.6,rau:0})});
  [-1,1].forEach(s=>{klu(s*64,4,17,8,C.fels,{v:.5,k:s+3});rippen(s*62,-12,3,18);lin(s*62,-14,s*60,-42,KN[4],3);schaedel(s*60,-42,3+s);knochen(s*56,-4,s*40,8);if(s<0)arm(s*56,-32,s*36,-22);else{knochen(56,-32,46,-20);knochen(46,-20,56,-38)}});klu(60,-59,12,5,C.rot,{v:.6,rau:.05});klu(60,-63,7,5,C.rot,{v:.7,rau:.05});for(i=0;i<9;i++)lin(-66,-34+i,-54-i%3,-34+i*1.3,C.weiss[3]);klu(86,8,6,8,C.ton,{v:.55,rau:.03});
  sch(0,0,84,[t('spiel')],3,-.02)}};
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+14,e[0]>>1,e[1]-6,()=>{e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3,um:n==='glas'||n==='kugel'||n==='engel'?0:n==='sarg'?2:1,nach:e[3][0]&&n!=='halm'?()=>{wehe(-e[3][0]*.7,8,e[3][0]*.5,4,1);wehe(e[3][0]*.6,9,e[3][0]*.5,3.6,2)}:null}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 function gut(x,y,m){var q=hyp((x-RING[0])/RING[2],(y-RING[1])/RING[3]);return L.trocken(x,y,46)&&!L.nah(x,y,30)&&q>(y>RING[1]?1.2:1.13)&&frei(L,x,y,72)&&(abs(x-L.pfad(y))>54||y>640)&&!(abs(x-L.sx)<240&&y<L.sy+70)&&!A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m})}
 function platz(n,k,m){for(var t=0;t<110;t++){var x=270+z()*1540,y=430+z()*760;if(gut(x,y,m||96))return setze(n,x,y,k)}}
 setze('sarg',L.sx,L.sy);
 // Am Kreis: der Wegweiser mit der Strichliste, am Ende Hut und Hand
 if(!H.lauf){for(i=0;i<12;i++){var p=kreis(L.a0+.5+i*.5),x=p[0]+(p[0]>1040?44:-44),y=p[1]+(p[1]>800?22:-14);if(L.trocken(x,y,40)&&!L.nah(x,y,30)&&frei(L,x,y,70)&&(abs(x-L.pfad(y))>60||y>640)){setze('wieder',x,y);break}}if(L.trocken(L.ende[0],L.ende[1],30)&&!L.nah(L.ende[0],L.ende[1],20))setze(bild(80,40,40,28,()=>{klu(-14,0,17,5,C.halm,{v:.6,rau:.05});klu(-14,-5,9,6,C.halm,{v:.66,rau:.05});kas(-22,-4,17,2,C.rot[3]);arm(4,4,18,1);klu(4,6,8,3,C.sand,{v:.6})}),L.ende[0],L.ende[1],0,L.ende[2]>1.57||L.ende[2]<-1.57)}
 ['boot','spiel'].forEach(n=>{for(var t=0;t<60;t++){var x=330+z()*1420,y=1236+z()*22;if(L.trocken(x-110,y,30)&&L.trocken(x+110,y,30)&&!L.nah(x-90,y-20,60)&&!L.nah(x+90,y-20,60)&&!L.some(o=>{return abs(o.x-x)<180&&o.y>y-80})&&!A.some(q=>{return abs(q.x-x)<330&&q.y>1060})){setze(vorrat.S[n]=bild(260,150,130,106,SZ[n],{um:2,nach:()=>{if(n==='boot'){wehe(-52,17,46,9,2);wehe(40,19,50,9,3)}else{wehe(-66,12,26,6,2);wehe(66,13,24,6,3)}}}),x,y);A[A.length-1].br=150;return}}});
 STETS.forEach(n=>{if(!A.some(q=>{return q.n===n}))platz(n,0,122)});for(i=0;i<12&&Wa.length;i++){n=Wa.splice(flo(z()*Wa.length),1)[0];platz(n,0,104)}
 for(i=0;i<8;i++)platz(i%3?'halm':'kugelkak',i%4,80);
 for(i=0;i<60&&A.length<54;i++){var s=i%4,x=s<2?(s?1885+z()*150:45+z()*150):120+z()*1840,y=s<2?430+z()*840:s===2?340+z()*30:1226+z()*60;if(!L.trocken(x,y,16)||L.nah(x,y,40)||abs(x-L.pfad(y))<60&&y<400||A.some(q=>{return abs(q.x-x)<(q.n==='sarg'?120:q.br||44)&&abs(q.y-y)<(q.br?90:54)}))continue;setze(i%3===2?'kugelkak':'halm',x,y,i%4,z()<.5)}
 return A}

// Vordergrund: ein Dünenkamm rahmt unten, darauf Gras, Kakteen, ein Rippenbogen und der Abschiedsgruß
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3,o=[];function an(B,x,y,f){stelle(g,B,f,run(x),run(y))}
 for(x=0;x<2080;x++)o[x]=104-rau(x/210,1,b.seed%91)*52-rau(x/60,2,3)*9+(see?30:0);
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var an=(o[ma(0,x-3)]-o[mi(2079,x+3)]);for(y=flo(o[x]);y<150;y++){var t0=y-o[x],R0=sin((y*.9+x*.2)/1.5+(rau(x/90,y/40,8)-.5)*9);Q(x,y,C.sand,t0<3?.93:.56+an*.05-mi(.2,t0*.004)+(R0>.5?.07:R0<-.5?-.09:0)+(rau(x/50,y/20,9)-.5)*.12)}}},{});g.drawImage(B.c,0,V);
 if(see){for(i=0;i<90;i++){x=z()*2080;var h=30+z()*50;for(n=0;n<h;n+=2)H.R(g,x+n*n*.002,V+148-n,3,2,n/h>.6?'#a2c272':'#38602a')}return}
 var GS=[0,1,2].map(k=>{return bild(130,100,65,88,()=>{for(var i=0;i<34;i++){var x=-26+i*1.6,l=30+hs(i,k,1)*40,n=(i-17)*.03+.14;for(var s=0;s<l;s++){var q=s/l;kas(x*.6+n*s*(1+q),-s+6,q<.5?2:1,1,T(C.halm,.1+q*.8+(hs(i,k,2)-.5)*.2,i,s))}}})}),
  KA=[0,1].map(k=>{return bild(170,150,85,134,()=>{k?(wuchs(0,14,0,-92,30,4),wuchs(0,-30,30,-34,16,5),wuchs(30,-32,30,-72,17,6),klu(0,-108,7,5,C.rot,{v:.8})):[[-30,-6,26,24],[18,-2,30,28]].forEach((p,n)=>{for(var y=-p[3];y<=p[3];y++)for(var x=-p[2];x<=p[2];x++){var u=x/p[2],v=y/p[3];if(u*u+v*v<1){var g=Math.asin(ma(-1,mi(1,u/sqrt(ma(.02,1-v*v)))))*4;Q(p[0]+x,p[1]+y,C.kak,.6-u*.3-v*.26-(abs(g%1)<.24?.22:0))}}klu(p[0],p[1]-p[3],7,4,C.rot,{v:.85,rau:.2})});for(var i=0;i<60;i++){var X=(hs(i,k,3)-.5)*(k?26:90),Y=k?-i*1.7:(hs(i,k,4)-.5)*40;if(Z.d[(Y+134|0)*170+(X+85|0)])lin(X,Y,X+2,Y-3,C.weiss[5])}},{um:2})}),
  RI=bild(270,150,135,134,()=>{for(var i=0;i<6;i++)for(var j=0;j<112-abs(i-2)*11;j++){var q=j/(112-abs(i-2)*11);kas(-100+i*36+sin(q*2.7)*30,8-j,9-(q*6|0),2,T(KN,.84-q*.14+(i%2)*-.05,i,j))}},{um:2}),
  SCH=bild(230,110,115,96,()=>{brett(-66,-40,-64,8,9,HO,{k:4,v:.42});brett(66,-38,64,8,9,HO,{k:5,v:.42});tafel(0,-84,212,54,2,.02,12);text(t('vorn1'),0,-78,2,TINTE,.02);text(t('vorn2'),0,-51,2,FARBE,.02)},{um:2});
 var sx=0,F=KRAM.filter(q=>{return q.br}),rx=0;function weit(x,m){return!F.some(q=>{return abs(q.x-x)<m})}for(i=0;i<60&&!sx;i++){x=300+z()*1480;if(weit(x,280))sx=x}for(i=0;i<60&&!rx;i++){x=200+z()*1680;if(weit(x,250)&&abs(x-sx)>330)rx=x}
 if(rx)an(RI,rx,V+146);
 for(x=-10;x<2100;x+=70+z()*90){n=z();if(abs(x-sx)<150||abs(x-rx)<150)continue;if(!weit(x,180)||n<.7)an(GS[n*7%3|0],x,V+o[ma(0,mi(2079,run(x)))]+26+z()*12,z()<.5);else an(KA[n<.86?0:1],x,V+140+z()*22,z()<.5)}if(sx)an(SCH,sx,V+112)}

// Bewegtes: Eine Sandfahne zieht flach über den Sand, ein Zeltfetzen flattert, das Statuenauge weint Sand, der Schornstein raucht, die Oase flimmert. Klein halten: Grenze 0,3 ms je Bild
function leben(){var L=LA,A=[],z=H.zufall(8),i,x,y,KO=finde(L,'kopf'),KM=KRAM.filter(q=>{return q.n==='kamin'})[0],n;
 if(KM)A.push({x:KM.x-14,y:KM.y-128,b:56,h:82,n:8,fps:6,male:(g,k)=>{for(i=0;i<8;i++){var q=((i+k/8)/8)%1,r=3+q*8;for(var j=0;j<16;j++)if(hs(i,j,4)>q*.8)H.R(g,14+q*q*28+(hs(i,j,1)-.5)*r*2,78-q*74+(hs(i,j,2)-.5)*r*1.4,3,3,nacht?'rgba(120,136,172,.55)':'rgba(120,108,112,'+(.62-q*.5).toFixed(2)+')')}}});
 if(KO)A.push({x:KO.x+16,y:KO.y-42,b:12,h:44,n:6,fps:9,male:(g,k)=>{for(i=0;i<44;i+=2)if((i+k*7)%14<10)H.R(g,5+(i>>4),i,2+(i>34?2:0),2,(i+k)%4?'#f0dfba':'#c6ae93')}});
 for(n=0;n<80;n++){x=300+z()*1480;y=460+z()*700;if(!L.trocken(x,y,50)||L.nah(x,y,60)||!frei(L,x,y,90)||hyp((x-1040)/560,(y-800)/290)<1||KRAM.some(q=>{return hyp(q.x-x,q.y-y)<92}))continue;
  A.push({x:run(x)-14,y:run(y)-72,b:84,h:80,n:6,fps:8,male:(g,k)=>{g.drawImage(bild(84,80,14,72,()=>{brett(-2,6,0,-66,5,HO,{rund:1});for(var X=0;X<58;X++){var w=sin(X/8-k/6*6.283)*X*.09,h=26-X*.16+(hs(X>>2,1,5)*8|0)*(X>34);for(var Y=0;Y<h;Y++)if(!(X>18&&X<27&&Y>8&&Y<14))Q(2+X,-62+w+Y,Y%12<5?C.rotf:C.weiss,.62+cos(X/8-k/6*6.283)*.2)}lin(0,-66,0,-38,C.seil[4],2)},{um:1}).c,0,0)}});break}
 if(!b.schnee)A.push({x:run(560+z()*240),y:run(650+z()*60),b:150,h:26,n:9,fps:9,pause:4,male:(g,k)=>{for(i=0;i<30;i++){var q=k/8-hs(i,1,3)*.35;if(q>0&&q<.7)H.R(g,4+q*130+hs(i,2,3)*50,22-hs(i,3,3)*12-sin(q*4)*5,7+hs(i,4,3)*9,1,'rgba(255,246,216,'+(.75-q*.9).toFixed(2)+')')}}});
 if(!nacht&&b.wasser!==1)A.push({x:run(L.blick+(L.blick<1040?-1:1)*520)-80,y:118,b:160,h:36,n:8,fps:7,male:(g,k)=>{for(i=0;i<16;i++)if(hs(i,k>>1,3)<.6)H.R(g,hs(i,2,4)*140+(k&1)*2,3+hs(i,3,4)*30,8+hs(i,4,4)*14,1,abend?'rgba(255,220,150,.7)':'rgba(250,252,244,.8)')}});
 return A.filter(a=>{return a.x>0&&a.x+a.b<2080})}

// Licht: Tag fast weiß mit kurzen Schatten, Abend kupfern mit langen, Nacht kaltes Blau, am Brunnen eine Laterne
function licht(b){if(b.zeit==='tag')return{richtung:[.36,.15]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),n=b.zeit==='nacht',q=[],BR=finde(L,'brunnen');if(BR)q.push({x:BR.x+56,y:BR.y-84,r:n?210:120,farbe:[1,.5,.14],kraft:n?.8:.35});
 return n?{richtung:[.62,.24],farbe:b.schnee?[.4,.47,.62]:[.47,.53,.72],quellen:q,himmel:1}:{richtung:[1.2,.22],farbe:[1,.74,.55],quellen:q}}
var LA=null,KRAM=[];
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'wueste',weg:{farbe:'6a5658 8a7066 a98a72 bf9e7c d0b18a dfc49c ebd6b2 f5e8cc'.split(' ')},dinge:lage,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{return KRAM=kram()},vorn:vorn,licht:licht,leben:leben});
})();
