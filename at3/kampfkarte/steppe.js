// WAS DIE DATEI TUT: Kampfkarte „Steppe“ (KF3, KAMPFKARTEN_FAHRPLAN.md). Idee: Nichts, so weit das Auge reicht, und davon reichlich. Weiter Himmel, goldenes Büschelgras, rissige Erde, Salz und die Spur einer Herde, die es eilig hatte.
// Gemalt wie wald2.js: Punkt für Punkt in einen Puffer Z, Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, die auch der Kampfkern benutzt; daran darf die Tageszeit nichts ändern.
//  · ferne: Himmel bis zur Kante KA (Wolken, Abendsonne, Sterne). boden: ab KA in einem Stück bis unten, nach hinten blasser und feiner, damit die Weite stimmt.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL liegt je Fundort etwa die Hälfte. Hohes (über 45 Punkte) nur außerhalb der Kampffläche, weil Figuren immer davor gemalt werden.
(function(){'use strict';
var H,b,Z,hs,rau,abend=false,nacht=false,KA=152;

// ── Farben ──
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 halm:R('3b2d14 584420 77602c 947a3a ae944a c5ab5d dac578 ecdc9c'),
 feder:R('544a31 71643f 8f8158 ab9c70 c3b588 d6caa0 e6dcba'),
 ocker:R('5a1f12 7a2e1a'),
 gruen:R('2c3218 41481f 596029 727937 8b9049 a7a964'),
 stroh:R('5d4822 755d2d 8b7139 a08546 b29755 c2a966 d0ba7c'),
 erde:R('4a3320 604529 785635 8f6a42 a47d50 b89161 caa677 dbbc90'),
 rot:R('4c2b1c 663a26 805032 996541 ae7a51 c09067 d2aa82'),
 riss:R('5a4834 745f46 8d765a a58c6d b9a182 cbb698 dccbb0'),
 salz:R('8a8270 a29a87 b7af9c c9c2b0 d8d2c2 e9e4d6'),
 schlamm:R('3a2c1e 4b3a28 5d4933 705a41 846c50'),
 see:R('1d4a55 296472 387f8a 519a9f 78b5b2 a5d0c6 d2e8dc'),
 weg:R('5e4730 77593b 906d49 a7825a bb966c cdaa81 dcbf9a'),
 pflaster:R('3a352c 544d41 6d6556 857c6b 9c9382 b3aa98 c8c0ae'),
 stein:R('2b2620 433b31 5e5446 7a6e5b 968973 b0a38b c7bba2 dad0ba ebe4d2'),
 moos:R('5a5426 787033 978c40 b39b46 c98f3e d8a651 e6c276'),
 dorn:R('21160f 34241a 4a3527 624937 7c604a 977a61 b2967b'),
 grau:R('241f1a 3a332b 544a3f 6f6355 8a7d6c a59885 beb29f d4cab8'),
 holz:R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 schnitt:R('6d4a28 8c6438 a87e4a c2985f d7b27a e8cb98'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 knochen:R('6a5a40 8f7e5e b09e7a cbbb97 e0d3b2 f0e7cd fbf7e8'),
 horn:R('17120f 2a221c 40362c 5a4d3f 776855'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('4f2212 6f331b 8f4627 ab5c36 c47749 d99663'),
 stoff:R('3a1512 5a201a 7c2f25 9b4433 b65e48 cd7f66'),
 plane:R('6a604c 8a7f66 aa9e82 c6bb9f dcd3b9 ede7d3'),
 blau:R('142533 1e384b 2b5068 3c6a85 5587a0 7ca8ba'),
 distel:R('3a1f4a 573068 77478a 9a68ac bb90c8'),
 seil:R('33261a 4e3c28 6d563a 8c7250 aa8f69 c6ac86'),
 gold:R('6a4a12 98701e c89a30 e8c458 fbe39a'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};
var DUNKEL=R('2a2012 33281a 3f3219 4c3d1f 5a4a26'),UM=hex('1a110a'),TX=hex('1f120a');

// ── Punkte ──
function puffer(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.5);return r[i<0?0:i>=n?n-1:i]}
function kasten(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function linie(ax,ay,bx,by,c,w){var n=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)kasten(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
// Streifen von A nach B: ruft f(x,y,s,t,L) für jeden Punkt; s längs, t quer
function strecke(ax,ay,bx,by,w,f){var L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=Math.abs(dy)*m+1,Y=Math.abs(dx)*m+1,
 x0=Math.max(Math.floor(Math.min(ax,bx)-X),Z.x),x1=Math.min(Math.ceil(Math.max(ax,bx)+X),Z.x+Z.b-1),y0=Math.max(Math.floor(Math.min(ay,by)-Y),Z.y),y1=Math.min(Math.ceil(Math.max(ay,by)+Y),Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
// Brett, Balken oder Ast. o: v Helligkeit, k Seed, rund, zack (ausgefranste Enden), w2 Dicke am Ende B, rinde (grobe Furchen)
function brett(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
 strecke(ax,ay,bx,by,Math.max(w,o.w2||0),function(x,y,s,t){var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=Math.abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(Math.floor(t/3),k,8)*z||L-s<hs(Math.floor(t/3),k,9)*z))return;
  var v=v0+(rau(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)-.5)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-Math.pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;P(x,y,T(r,v,x,y))})}
// Runder, unregelmäßiger Körper: Stein, Beere, Schädel, Topf. moos: oben bewachsen
function klumpen(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=Math.floor(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=Math.floor(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+Math.sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.moos&&v+(rau(x/9,y/6,k+42)-.5)*1.1<-.72+o.moos?T(C.moos,l+.05+(hs(x>>1,y>>1,k)-.5)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/Math.max(rx,ry))kasten(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w||1,w||1,c)}

// ── Bilder: Puffer malen, Umriss, Schnee, Schlagschatten am Boden → Zeichenfläche mit Nullpunkt ax,ay ──
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 if(nacht&&!o.leuchtet)mond(d,.42);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// ── Schrift: Pixelschrift als harte Punkte, k = Größe eines Schriftpunkts, schief = Steigung ──
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach(function(r,y){for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=Math.round(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=Math.round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kasten(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=Math.round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kasten(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||C.holz,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(function(q){kasten(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}
function schild(x,y,w,h,n,s,k,Z1,o){tafel(x,y,w,h,n,s,k,o);var hh=h/n;Z1.forEach(function(t,i){if(t)text(H.t(t),x,Math.round(y+hh*i+(hh-9)/2),1,TX,s)})}
function pfahl(x,y,h,k){brett(x,-h,x+hs(k,1,1)*3-1,y,6,C.holz,{rund:1,k:k,v:.46,zack:3})}

// ── Wo alles steht (reine Rechnung) ──
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,x,y,s=b.wasser===2?1:b.wasser===4?-1:r()<.5?-1:1,hoch=b.wasser===1,pa=r()*6;      // s: dorthin lief die Herde
 function nah(x,y,m){return H.lauf?!H.lauf.frei(x,y,m):b.strasse&&Math.abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 L.s=s;L.spur=function(x){return 806+(x-1040)*s*.21+Math.sin(x/250+pa)*40};
 // hinten in der Mitte: der Wegweiser, daneben das Tor ohne Zaun
 L.sx=Math.round(1040-s*(150+r()*150));L.sy=372;L.tx=Math.round(L.sx+s*(330+r()*180));if(hoch){L.sy=470;L.sx=1040-s*876;L.tx=0}else if(!trocken(L.tx,372,70))L.tx=0;
 function platz(art,n,R0,ys,o){for(var i=0;i<n&&L.length<14;i++)for(var t=0;t<50;t++){var x=Math.round(300+r()*1480),y=Math.round(ys[0]+r()*(ys[1]-ys[0]));
   if(x>640&&x<1440&&y>610&&y<960||nah(x,y,R0+16)||y-R0<864&&y+R0>738||!trocken(x,y,R0+46)||y<720&&y>L.sy&&(Math.abs(x-L.sx)<R0+(R0<16?170:96)&&y<L.sy+290||L.tx&&Math.abs(x-L.tx)<R0+(R0<16?215:80)&&y<L.sy+290)||L.some(function(q){return(R0<16||q.r<16)&&Math.abs(q.x-x)<150+(q.r>40||R0>40?50:0)&&Math.abs(q.y-y)<260||Math.hypot((q.x-x)*.8,q.y-y)<q.r+R0+(q.r+R0>60?78:96)}))continue;
   L.push(Object.assign({art:art,x:x,y:y,r:R0,hp:9999,v:Math.floor(r()*1e6)},o));break}}
 platz('huegel',1,58,[950,1130],{mb:330,mh:260});platz('findling',1,46,[450,650],{mb:230,mh:220});platz('wagen',1,46,[930,1150],{mb:320,mh:260});platz('baum',1+w,15,[430,640],{mb:280,mh:420});
 platz('stein',1,21,[440,1160],{mb:170,mh:220});platz('fels',1+Math.min(2,f),30,[440,1180],{mb:170,mh:150});platz('dorn',f>1?2:3,25,[430,1180],{mb:200,mh:190});
 if(L.tx)L.push({art:'tor',x:L.tx,y:372,mb:300,mh:240,v:1});
 // Zierde am Rand: Federgras, Dornen, Steine. Die Mitte bleibt leer, das ist der Witz der Gegend
 function zier(art,n){for(var i=0;i<n;i++){var q=r(),x=q<.36?14+r()*180:q<.72?1886+r()*180:140+r()*1800,y=q<.72?410+r()*860:r()<.5?250+r()*124:1222+r()*56;x=Math.round(x);y=Math.round(y);var v=Math.floor(r()*3),fl=r()<.5;
  if(!trocken(x,y,26)||nah(x,y,30)||y<L.sy+20&&(Math.abs(x-L.sx)<130||L.tx&&Math.abs(x-L.tx)<120)||L.some(function(p){return Math.hypot(p.x-x,(p.y-y)*1.5)<(p.r||30)+(art==='dorn'?66:38)}))continue;L.push({art:art,x:x,y:y,zier:v,flip:fl,mb:art==='dorn'?200:130,mh:art==='dorn'?190:120})}}
 zier('dorn',9+w*2);zier('fels',4+f*2);zier('feder',44);
 L.nah=nah;L.trocken=trocken;
 // Lager (glüht nachts noch), Salzpfannen, rissige Pfannen
 L.lager=[Math.round(1040-s*430),1000];for(i=0;i<60;i++){x=Math.round(330+r()*1420);y=Math.round(900+r()*270);if(trocken(x,y,60)&&!nah(x,y,30)&&frei(L,x,y,96)){L.lager=[x,y];break}}
 L.pf=[];for(i=0;i<9;i++)L.pf.push([200+r()*1680,420+r()*800,150+r()*210,60+r()*70,i%3]);      // zwei von drei rissig, eine salzig
 return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(function(o){if(o.zier!=null)return Math.hypot(o.x-x,o.y-y)<m*.6;var q=MA[o.art]||[60,60];return Math.hypot(o.x-x,o.y-y)<m||Math.abs(o.x-x)<q[0]&&y<o.y&&y>o.y-q[1]})}
var MA={huegel:[150,168],findling:[100,130],wagen:[140,130],baum:[70,190],stein:[46,140],fels:[60,50],dorn:[74,84],tor:[110,140]};

// ── Gras ──
// ein Büschel: n Halme, h hoch, r Farbreihe, lehnt nach rechts (Wind), ph = Biegung für die Bewegung
function bueschel(x,y,n,h,r,k,ph,aehre){var i,s;for(i=-n*.5|0;i<n*.6;i++)ton(x+i*1.2+2,y+1,.72);for(i=0;i<n;i++){var j=i%2?n-1-(i>>1):i>>1,q=n>1?j/(n-1)-.5:0,l=h*(1-Math.abs(q)*.7)*(.7+hs(k,i,1)*.45),ne=q*1.5+.28+(ph||0)+(hs(k,i,2)-.5)*.4,hl=(hs(k,i,3)-.5)*.3;
  for(s=0;s<l;s++){var u=s/l,X=x+q*n*1.1+ne*s*(.35+u*.5),v=.2+u*.62+hl;P(X,y-s,r[Math.max(0,Math.min(r.length-1,v*r.length|0))]);if(h>22&&u<.5)P(X+1,y-s,r[Math.max(0,(v-.2)*r.length|0)]);
   if(aehre&&u>.62){P(X+1,y-s,r[r.length-1-(s&1)]);if(s&1)P(X-1,y-s,r[r.length-2])}}}}

function dicht(x,y,n,h,r,k,ph,aehre){bueschel(x-1,y-1,n*1.3|0,h*.86,DUNKEL,k+500,ph);bueschel(x,y,n,h,r,k,ph,aehre)}

// ── Dornbusch: geknickte Ruten mit Seitentrieben und Dornen, hinten dunkel, vorn hell, kaum ein Blatt ──
function busch(k,gr){for(var i=0;i<30;i++){var h1=(i*.618+hs(k,1,1))%1,f=i/30*3.6|0,a=-1.57+(h1-.5)*2.6,x=(h1-.5)*16*gr,y=3+i/12,l=(62+hs(k,i,3)*34)*gr*(1-Math.abs(h1-.5)*.35);
  for(var n=0;n<6;n++){var L1=l/6*(.8+hs(i,n,k)*.4),w=n<1?4:n<3?3:2,A=a+(hs(i,n,k+1)-.5)*1.1,X=x+Math.cos(A)*L1,Y=Math.min(8,y+Math.sin(A)*L1),c=C.dorn[Math.min(6,f+(n>3?1:0))];linie(x,y,X,Y,c,w);if(w>2)linie(x-1,y-1,X-1,Y-1,C.dorn[Math.min(6,f+2)],1);
   if(n){var s=hs(i,n,k+2)<.5?-1:1,B=A+s*(.7+hs(i,n,k+3)*.6),q=(9+hs(i,n,k+4)*13)*gr,tx=X+Math.cos(B)*q,ty=Math.min(8,Y+Math.sin(B)*q);linie(X,Y,tx,ty,c,n<3?2:1);[.35,.7].forEach(function(p){P(X+(tx-X)*p+Math.sin(B)*2,Y+(ty-Y)*p-Math.cos(B)*2,C.dorn[Math.min(6,f+3)])});
    if(f>1&&hs(i,n,k+5)<.3){kasten(tx-1,ty-1,3,2,C.gruen[3]);P(tx-1,ty-1,C.gruen[5])}}
   P((x+X)/2-Math.sin(A)*3,(y+Y)/2+Math.cos(A)*3,C.dorn[Math.min(6,f+3)]);x=X;y=Y}}}

// ── Große Dinge ──
function kritzel(s,x,y,k){s.split(',').forEach(function(z,j){for(var i=0;i<z.length;i++)if(z[i]==='1'){kasten(x+i*k,y+j*k,k,k,C.ocker[hs(x+i,y+j,3)<.75?1:0])}})}
var MANN='0100,1110,0101,0100,1010',WISENT='1000001100,0100011111,0011111111,0111111110,0101000101,0101000101',FLUCHT='0010,1110,0111,0100,1010';
function vorrat(art,v){var S=vorrat.S,n=art+v;if(S[n])return S[n];
 return S[n]=art==='dorn'?bild(196,150,98,112,function(){busch(v*7+3,1-v*.12)},{um:1,schnee:3,fuss:[44,9]}):art==='fels'?bild(120,90,60,62,function(){fels(v+20,.8-v*.14)},{um:2}):
  bild(120,100,54,82,function(){dicht(-10,2,14,44+v*6,C.halm,v+5,0,1);dicht(10,4,18,58+v*5,C.feder,v+9,0,1);dicht(-2,8,20,32,C.halm,v+13)},{um:0,schnee:3,fuss:[24,6]})}
function fels(k,g){klumpen(8*g,-15*g,40*g,26*g,C.stein,{k:k,moos:.45,unten:8});klumpen(-24*g,-2,22*g,14*g,C.stein,{k:k+1,v:.56,moos:.3});klumpen(32*g,3,13*g,9*g,C.stein,{k:k+2});for(var i=0,x=-2,y=-34*g;i<26*g;i++){x+=hs(i,k,3)*2-.7;y+=1.2;P(x,y,C.stein[1]);P(x+1,y,C.stein[7])}bueschel(-38*g,8,7,13,C.halm,k);bueschel(24*g,12,8,12,C.halm,k+2)}
function dinge(b,H){return lage(b,H).slice()}
function male(g,d){if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);var k=d.v;
 if(d.art==='dorn'){var wer=male.d=(male.d||0)+1;return stelle(g,bild(196,150,98,112,function(){busch(k%97,1.05);
   // was hängen blieb: ein Ärmel, ein Hut, eine Fahne aus Hosenbein
   if(wer%3===1){brett(8,-58,38,-44,11,C.blau,{zack:6,v:.62,k:3});klumpen(7,-59,4,6,C.leder,{v:.5});}
   else if(wer%3===2){klumpen(-10,-76,19,5,C.stroh,{rau:.08,v:.5});klumpen(-10,-81,10,9,C.stroh,{rau:.05,v:.66,unten:-77});kasten(-19,-80,19,3,C.stoff[3])}
   else{brett(20,-58,48,-66,9,C.stoff,{zack:9,v:.6});brett(20,-52,42,-52,8,C.stoff,{zack:9,v:.5,k:4})}},{um:1,schnee:3,fuss:[50,10]}))}
 if(d.art==='fels')return stelle(g,bild(140,110,70,76,function(){fels(k%97,1.12)},{um:2}));
 if(d.art==='baum'){var erster=!male.b;male.b=1;return stelle(g,bild(250,370,125,290,function(){baum(k%97,1);if(erster){pfahl(-44,14,38,3);schild(-44,-46,92,30,2,-.04,5,['wald1','wald2'])}},{um:2,schnee:1,fuss:[40,9]}))}
 if(d.art==='stein')return stelle(g,bild(130,170,65,130,function(){for(var y=-108;y<10;y++)for(var x=-34;x<35;x++){var q=(y+108)/118,m=7-q*9,w=(17+q*7)*(y<-94?Math.sqrt(Math.max(0,1-Math.pow((-94-y)/14,2))):1)+(rau(y/11,x<0?1:5,3)-.5)*5,u=(x-m)/w;if(Math.abs(u)>1||y>4+(1-u*u)*5)continue;P(x,y,T(rau(x/8,y/10,4)>.7?C.moos:C.stein,.6-u*.3-q*.1+(rau(x/4,y/7,5)-.5)*.32,x,y))}
   for(y=-94;y<-20;y++)if(hs(y,1,6)<.8)P(14-(y+94)*.12+(rau(y/5,2,7)-.5)*7,y,C.stein[1]);for(y=-52;y<-46;y++)kasten(-19,y,43,1,C.seil[1+(y+52)%4]);schild(2,-45,74,16,1,.05,8,['marke']);bueschel(-24,8,9,20,C.halm,4);bueschel(22,10,10,17,C.halm,8)},{um:2,schnee:1,fuss:[34,8]}));
 if(d.art==='findling')return findling(g,k);if(d.art==='huegel')return huegel(g,d);if(d.art==='wagen')return wagen(g,d);if(d.art==='tor')return tor(g)}
// der eine tote Baum: grau, kahl, gespalten
function baum(k){function a(x,y,w,l,d,n){var X=x+Math.cos(w)*l,Y=y+Math.sin(w)*l;brett(x,y,X,Y,d,C.grau,{rund:1,w2:d*.62,rinde:1,k:k+n,v:.56});if(n>4||d<2.4)return;var g=n<1?.62:.5+hs(k,n*7+X|0,2)*.3;a(X,Y,w-.42-hs(k,X|0,3)*.4,l*(g+.12),d*.62,n+1);a(X,Y,w+.4+hs(k,Y|0,4)*.45,l*g,d*.58,n+1);if(n===1||n===2)a(x+(X-x)*.6,y+(Y-y)*.6,w+(hs(k,n,5)<.5?-1:1)*1.1,l*.5,d*.4,n+2)}
 for(var i=0;i<6;i++){var s=i%2?1:-1;brett(s*3,-6,s*(14+i*6),5+hs(k,i,6)*7,8,C.grau,{rund:1,w2:2,k:i,v:.5})}a(0,4,-1.62+(hs(k,1,1)-.5)*.2,96,22,0);
 for(var y=-70;y<-34;y++){var w=5*Math.sin((y+70)/36*3.14);kasten(-1-w/2,y,w,1,C.grau[0])}P(-1,-55,C.moos[5]);P(1,-55,C.moos[5]);bueschel(-18,10,9,16,C.halm,k);bueschel(20,12,8,14,C.halm,k+1)}
// Findling: drei Ritzbilder. Männer jagen Wisent. Wisent bemerkt Männer. Wisent jagt Männer.
function findling(g,k){stelle(g,bild(214,190,107,140,function(){klumpen(6,-48,74,58,C.stein,{k:7,rau:.16,v:.56,moos:.24,unten:14});klumpen(-62,-2,28,18,C.stein,{k:9,moos:.4});klumpen(66,2,20,12,C.stein,{k:11});
  for(var y=-90;y<-10;y++)for(var x=-52;x<62;x++)if(rau(x/20,y/14,3)+Math.min(1,Math.min(x+52,62-x,y+90,-10-y)/9)*.6>.72)P(x,y,T(C.stein,.68-(x+y)*.0012+(rau(x/7,y/5,6)-.5)*.16,x,y));
  var UMGEKEHRT=WISENT.split(',').map(function(z){return z.split('').reverse().join('')}).join(',');
  [-45,-30,-15].forEach(function(x,i){kritzel(MANN,x,-83+i%2*2,3);kritzel(MANN,x,-60+i%2*2,3)});kritzel(UMGEKEHRT,14,-85,3);kritzel(WISENT,14,-62,3);
  kritzel(UMGEKEHRT,-46,-37,3);kritzel(FLUCHT,0,-35,3);kritzel(FLUCHT,20,-37,3);kritzel('01000,00110,11001',38,-26,3);
  kasten(-46,-65,100,1,C.stein[3]);kasten(-46,-42,102,1,C.stein[3]);bueschel(-34,14,10,18,C.halm,2);bueschel(40,16,11,16,C.halm,3);bueschel(4,17,7,11,C.halm,5)},{um:2,schnee:6,fuss:[84,14]}))}
// Grabhügel: der höchste Punkt weit und breit, mit Fahne und Höhenangabe
function huegel(g,d){stelle(g,bild(320,250,160,190,function(){var x,y,i;for(y=-96;y<26;y++)for(x=-130;x<131;x++){var u=x/126,h=Math.cos(Math.min(1.57,Math.abs(u)*1.57)),ob=-92*Math.pow(h,.9)+(rau(x/14,1,4)-.5)*7,un=22*Math.sqrt(Math.max(0,1-u*u));if(y<ob||y>un)continue;var q=(y-ob)/(un-ob+1),n=rau(x/16,y/9,6);P(x,y,T(n>.62?C.erde:C.stroh,.7-u*.24-q*.3+(rau(x/5,y/3.4,7)-.5)*.34,x,y))}
  for(i=0;i<74;i++){x=(hs(i,1,2)*2-1)*112;y=-88*Math.pow(Math.cos(Math.abs(x)/126*1.57),.9)*(1-hs(i,2,2)*.95)+4;if(Math.abs(x)<30&&y>-48)continue;bueschel(x,y,6+hs(i,3,2)*4,9+hs(i,4,2)*8,hs(i,5,2)<.7?C.halm:C.feder,i)}
  // Steinkammer: der Deckel steht einen Spalt offen, von innen
  klumpen(-25,-14,9,26,C.stein,{k:3,rau:.1,unten:18});klumpen(26,-14,9,26,C.stein,{k:4,rau:.1,unten:18});kasten(-17,-34,35,52,hex('0c0806'));klumpen(0,-42,40,9,C.stein,{k:5,rau:.08,v:.6});for(y=-34;y<18;y++)for(x=-6;x<18;x++)P(x+(y+34)*.06,y,T(C.stein,.56-x*.008+(rau(x/6,y/7,9)-.5)*.3,x,y));
  [-12,-9,-6,-3].forEach(function(q,i){kasten(-9,q-6,6,2,C.knochen[4]);P(-4,q-6,C.knochen[2])});
  for(i=0;i<9;i++){var a=.25+i*.33;if(Math.abs(Math.cos(a))<.3)continue;klumpen(Math.cos(a)*122,Math.sin(a)*23+1,10,8,C.stein,{k:i+20,moos:.2})}
  for(i=0;i<16;i++){x=-118+i*15.5;if(x>-32&&x<34)continue;bueschel(x,Math.sqrt(Math.max(0,1-x*x/15800))*24+4,7,9+hs(i,7,2)*8,C.halm,i+40)}
  brett(0,-148,0,-86,4,C.holz,{rund:1,v:.6});for(x=0;x<34;x++)for(y=0;y<17-(x>24?(x-24)*.9:0);y++)P(2+x,-147+y+Math.sin(x/5)*2,T(C.stoff,.62+Math.sin(x/5)*.16-y*.01,x,y));
  pfahl(84,16,34,6);schild(84,-42,96,30,2,.04,9,['gipfel1','gipfel2'])},{um:2,schnee:1}))}
function rad(x,y,r,k,fehlt,f){var g=f||1;ring(x+(f?1:3),y+(f?4:0),r*.86,r*g,C.holz[1],4);ring(x,y,r*.86,r*g,C.holz[5],4);ring(x-1,y-1,r*.86,r*g,C.holz[7],1);for(var i=0;i<8;i++){if(i===fehlt)continue;var a=i*.785+.2;linie(x,y,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.94*g,C.holz[i%2?3:4],4)}klumpen(x,y,6,f?4:7,C.holz,{rau:.03,v:.7});kasten(x-2,y-2,4,4,C.eisen[2])}
function wagen(g,d){var f=d.x>1040;stelle(g,bild(310,230,155,170,function(){var i,x,y;rad(70,-24,34,1,9);
  // Kasten bricht in der Mitte ab
  for(i=0;i<5;i++)brett(-50+i*7,-22-i*11+4,104,-38-i*11,11,C.holz,{k:i*5+2,v:.5+i%2*.08,zack:i?22:8});brett(-34,-8,108,-26,8,C.holz,{rund:1,k:8,v:.36});[20,62,100].forEach(function(x,i){brett(x,-24-i*3,x+2,-92-i*4,7,C.holz,{k:i+30,v:.62})});
  // zwei Spriegel, Plane in Fetzen
  [36,92].forEach(function(x,i){for(var a=0;a<3.14;a+=.03)kasten(x-Math.cos(a)*17,-88-Math.sin(a)*52,3,3,C.holz[a<1?6:3])});
  for(x=24;x<106;x++){var o=-140+Math.sin((x-24)/82*3.14)*7,l=30+rau(x/9,1,5)*46-(x>58&&x<74?26:0);for(y=o;y<o+l;y++)P(x,y,T(C.plane,.72-(y-o)/l*.4+Math.sin(x/4.5)*.12,x,y))}
  brett(-54,14,14,-14,8,C.holz,{rund:1,k:9,v:.55,zack:12});brett(-92,18,-44,10,7,C.holz,{k:12,v:.5,zack:14});brett(-70,4,-30,20,6,C.holz,{k:13,v:.6,zack:10});rad(-72,20,32,2,2,.36);bueschel(-76,24,8,17,C.halm,8);
  [[-104,20],[-84,8],[-62,24],[-22,24]].forEach(function(p,i){brett(p[0],p[1],p[0]+9+i*2,p[1]-3+i,3,C.schnitt,{v:.6,k:i})});bueschel(-34,20,9,15,C.halm,3);bueschel(104,14,11,20,C.halm,4)},{um:2,schnee:6,fuss:[104,16,10,4]}),f);stelle(g,bild(120,50,60,25,function(){schild(0,-15,98,30,2,f?.07:-.07,21,['wagen1','wagen2'])},{um:1,schnee:1}),false,f?-64:64,-60)}
// Tor ohne Zaun: abgeschlossen, mit Kette
function tor(g){stelle(g,bild(270,210,135,170,function(){var i;[-76,76].forEach(function(x,i){brett(x,-124,x,6,14,C.holz,{rund:1,rinde:1,k:i+3,v:.52,zack:6});klumpen(x,-126,9,5,C.holz,{v:.7,rau:.1});klumpen(x+3,6,17,6,C.erde,{k:i,v:.5})});for(i=0;i<4;i++)brett(-66,-98+i*25,66,-96+i*25,10,C.holz,{k:i*4+9,v:.6,zack:5});brett(-62,-20,62,-98,9,C.holz,{k:31,v:.5});
  [-58,56].forEach(function(x){brett(x,-104,x,-14,9,C.holz,{k:x&7,v:.66})});for(i=0;i<9;i++)ring(56+i*3,-57+Math.sin(i/8*3.14)*9,2,2,C.eisen[4+i%2*2]);kasten(66,-52,13,12,C.gold[2]);kasten(66,-52,13,2,C.gold[4]);kasten(71,-47,3,4,UM);ring(72,-54,4,5,C.eisen[5],2);schild(-2,-88,100,30,2,.03,14,['tor1','tor2']);
  // der Trampelpfad führt außen herum
  bueschel(-70,10,10,17,C.halm,2);bueschel(66,12,9,20,C.halm,6);bueschel(-10,8,8,13,C.halm,7)},{um:2,schnee:1,fuss:[84,6]}))}

// ── Himmel und Ferne ──
function ferne(g){start(b,H);var s=b.seed%997,x,y,i,h=KA+44,D=nacht?R('050815 080d20 0c142e 121e3f 1a2b52 243b66 304c79'):abend?R('3c2a56 5e3560 8a3c5a b34a4e d25a3e e6703a f08c40 f7a94e'):R('5d95b8 76a8c4 92bacd aeccd5 cadcd8 e2e6d6 f1ecd4 f9f4e2'),sx=1040+L0().s*380;Z=puffer(0,0,2080,h);
 for(y=0;y<h;y++)for(x=0;x<2080;x++){var v=Math.pow(y/KA,nacht?1.1:.85)*(nacht?.92:.96)+(rau(x/150,y/14,s)-.5)*.1;if(nacht){var m=y-92+(x-1040)*L0().s*.085,n=rau(x/60,y/22,s+4);v+=Math.exp(-m*m/800)*(.16+n*.34)}else if(abend){var q=Math.hypot((x-sx)/3,y-KA)/150;v+=q<1?(1-q)*.2:0}Z.d[y*2080+x]=T(D,v,x,y)}
 if(nacht){for(i=0;i<3400;i++){x=hs(i,1,s)*2080;y=hs(i,2,s)*KA;m=y-92+(x-1040)*L0().s*.085;v=hs(i,3,s);if(Math.abs(m)>26&&v<.35)continue;P(x,y,v>.97?hex('ffffff'):v>.8?hex('c9d6f0'):hex(i%3?'7f92bd':'5d6f9d'));if(v>.985){P(x-1,y,hex('9fb0d8'));P(x+1,y,hex('9fb0d8'));P(x,y-1,hex('9fb0d8'));P(x,y+1,hex('9fb0d8'))}}
  // Sternbild: ein Pfeil, der auch nur wegzeigt
  var X=L0().sx+L0().s*330,W=L0().s,N=[[-74,58],[-38,50],[-4,56],[34,46],[70,50],[46,28],[52,74]];[[0,1],[1,2],[2,3],[3,4],[4,5],[4,6]].forEach(function(e){var p=N[e[0]],q=N[e[1]];for(var t=.12;t<.9;t+=.045)P(X+W*(p[0]+(q[0]-p[0])*t),p[1]+(q[1]-p[1])*t,hex('6f84b4'))});N.forEach(function(p){x=X+W*p[0];y=p[1];kasten(x-1,y-1,3,3,hex('ffffff'));kasten(x-3,y,7,1,hex('b9c8ec'));kasten(x,y-3,1,7,hex('b9c8ec'));P(x,y,hex('ffffff'))})}
 else{if(abend)for(y=-88;y<1;y++)for(x=-66;x<67;x++){q=x*x+(y+26)*(y+26);if(q<3600&&!(y>-44&&(y+50)%8<(y+50)/11))P(sx+x,KA+y,q>3250?hex('fbbf5e'):T(R('fcc865 fddb84 feeaa8 fff6d0'),.95+(y+26)/120,x,y))}
  // Wolken: flache Unterseite, Ballen darüber, zum Horizont kleiner
  for(i=0;i<9;i++){var cy=24+i*13+hs(i,1,s)*8,gk=1.25-i*.115,cx=(hs(i,2,s)+i*.37)%1*2300-110,wb=(80+hs(i,3,s)*70)*gk,CW=abend?R('7a3f5c a34f58 cc6a50 ea9455 f8c078 fde2a8'):R('a9bfc8 c3d2d5 d9e1de e9ebe3 f6f4ea fffef8');
   for(y=-46*gk;y<4;y++)for(x=-wb;x<wb;x++){var o=0;for(var j=0;j<7;j++){var bx=(j-3)*wb*.27,br=wb*(.34-Math.abs(j-3)*.055)*(.8+hs(i,j,5)*.4),e=Math.hypot(x-bx,(y+2)*1.7);if(e<br)o=Math.max(o,1-e/br)}if(o+(rau((x+cx)/9,y/5,s+i)-.5)*.16>.08&&y<1+rau((x+cx)/20,i,9)*3)P(cx+x,cy+y,T(CW,(abend?.75+y/(46*gk)*.6:.42-y/(46*gk)*.75)-x/wb*.12+(rau((x+cx)/12,y/7,s)-.5)*.25,x,y))}}}
 // Hügel im Dunst, ganz flach. Davor winzig: noch ein Tor, noch ein Baum, noch ein Wegweiser
 var F=nacht?R('131d3a 1a2747 223256'):abend?R('6e3a4c 8d4a4c ab604e'):R('a7b0a0 b6b99f c6c4a2');for(i=0;i<3;i++)for(x=0;x<2080;x++){o=KA-14+i*5-rau(x/(260-i*60),i,s+6)*(17-i*3)+(hs(x>>1,i,7)<.2);for(y=o;y<h;y++)P(x,y,F[i])}
 var K=nacht?hex('0b1226'):abend?hex('4b2433'):hex('7d7c5e');x=L0().sx-L0().s*300;kasten(x,KA-13,1,13,K);kasten(x-5,KA-12,6,2,K);kasten(x+1,KA-9,5,2,K);x-=L0().s*190;kasten(x,KA-9,1,9,K);kasten(x+11,KA-9,1,9,K);kasten(x,KA-7,11,1,K);kasten(x,KA-4,11,1,K);x+=L0().s*930;kasten(x,KA-16,2,16,K);linie(x,KA-9,x-6,KA-17,K);linie(x,KA-11,x+6,KA-19,K);
 // Staub der Herde, die längst weiter ist
 for(i=0;i<240;i++){var t=hs(i,1,3);x=1040+L0().s*(700+t*330);y=KA-2-hs(i,2,3)*(26*(1-t)+4);var r=2+hs(i,3,3)*6*(1.2-t),SF=nacht?F[2]:abend?hex('d98a5a'):hex('e6d9b4');for(var a=-r;a<r;a++)for(j=-r*.6;j<r*.6;j++)if(a*a+j*j*2.6<r*r&&(a+j+i|0)%2===0)P(x+a,y+j,SF)}
 // das Gerüst dunkelt nachts und abends ab Zeile 80 langsam ab: vorher um dasselbe aufhellen
 var f=licht(b).farbe;if(f)for(y=80;y<h;y++){t=Math.min(1,(y-80)/70);for(x=0;x<2080;x++){var c=Z.d[y*2080+x];Z.d[y*2080+x]=pack(Math.min(255,(c&255)/(1-t+t*f[0])),Math.min(255,(c>>8&255)/(1-t+t*f[1])),Math.min(255,(c>>16&255)/(1-t+t*f[2])))}}
 var c1=H.leinwand(2080,h);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,h),0,0);g.drawImage(c1,0,0)}

// ── Boden ──
var OY=KA,GB=1040,GH=(1440-KA)/2,hoch;
function tief(y){return y<440?440-(440-y)*(1+(440-y)/110):y}      // nach hinten rücken die Muster zusammen
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return function(i,j){var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz(function(x,y){return dr(x,tief(y),sx,sy,k)})}
function druck(x,y,rx,ry,w,t,wulst){var c=Math.cos(w),s=Math.sin(w),m=Math.max(rx,ry)*1.4+2,j0=Math.round((y-m-OY)/2),i0=Math.round((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=t*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?t*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/60,y/4,71),g=rau(x/18,y/2.4,72);return T(C.see,.7-Math.min(.42,n/170)+(w-.5)*.3+(g>.72?.16:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 Stroh, 2 Erde, 3 rote Erde, 4 rissig, 5 Salz, 6 Schlamm, 7 Pflaster, 8 Herdenspur, 9 Wasser, 10 Weg, 0 Schnee
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1440-OY);
 var n1=R2(230,120,1),n2=R2(70,38,2),n3=R2(27,15,3),n4=R2(340,150,4),n6=R2(22,12,6),nw=netz(H.nass),we=netz(function(x,y){return b.strasse?Math.abs(y-H.wegY(x)):999}),sp=netz(function(x,y){return Math.abs(y-L.spur(x))}),
  pf=[0,1,2].map(function(a){return netz(function(x,y){var m=9;L.pf.forEach(function(p){if(p[4]===a)m=Math.min(m,Math.hypot((x-p[0])/p[2],(y-p[1])/p[3])*(.6+dr(x,y,70,40,41)*.8))});return m})}),li=netz(function(x,y){var u=(x-1040)/760,v=(y-800)/340;return Math.sqrt(u*u+v*v)});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*6+hs(i,j,4)*.9;
 for(n=0;n<900;n++){x=z()*2080;y=300+z()*1140;druck(x,y,7+z()*15,3+z()*6,z()*.8-.4,(z()<.45?1:-1.2)*(1+z()*1.6),.2)}
 // Die Herde: hunderte Hufe, alle in eine Richtung. Davor ein Paar Sandalen, die Schritte werden länger, dann hören sie auf
 function huf(x,y,w,t){var c=Math.cos(w),s=Math.sin(w);druck(x-s*3.6,y+c*3.2,6.4,2.9,w+.16,t,.6);druck(x+s*3.6,y-c*3.2,6.4,2.9,w-.16,t,.6)}
 function lauf(x){return Math.atan2(L.spur(x+10*L.s)-L.spur(x),10*L.s)}
 for(n=0;n<860;n++){x=z()*2120-20;q=(z()+z()-1)*92;huf(x,L.spur(x)+q,lauf(x)+(z()-.5)*.4,2.1+z()*2.4)}
 for(n=0;n<9;n++){x=1040+(n-4)*52;huf(x,L.spur(x)+94+n%2*9,lauf(x)+3.14,6)}      // einer lief zurück: hatte etwas vergessen
 for(x=-560,n=0;x<470;n++,x+=26+n*2.6){q=1040+L.s*x;var w=lauf(q),yy=L.spur(q)+(n%2?9:-9)-8;druck(q,yy,8.5,4.6,w,8,1.4);druck(q-Math.cos(w)*11,yy-Math.sin(w)*9,4.4,3.8,w,8,1.2)}
 L.platt=[Math.round(1040+L.s*520),Math.round(L.spur(1040+L.s*520))];
 var schnee=b.schnee,br=b.strasse===2?37:24;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nw(i,j),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,ty=tief(y),
   v=.55+d*.046+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.1-Math.max(0,Math.min(.1,(k-1)*.14));
  if(nn>fr*18){art=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+5)c=C.salz[4]}
  else{var w1=we(i,j)+fr*(b.strasse===2?10:20),st=n4(i,j)*.5+n1(i,j)*.2+n2(i,j)*.3+fr*.5,p4=pf[0](i,j)+fr*.5,p5=pf[1](i,j)+fr*.6,p6=pf[2](i,j)*.6+n2(i,j)*.62+fr;
   if(nn>-5+fr*10){art=6;c=T(C.schlamm,v+.1,x,y)}
   else if(nn>-52+fr*50){art=5;c=T(C.salz,v+.02,x,y)}
   else if(w1<br){if(b.strasse===2){art=7;var ze=Math.floor((y+hs(Math.floor(x/29),2,8)*3)/14),v1=(x+(ze&1)*15+hs(ze,3,8)*8),spa=Math.floor(v1/29),fx=v1-spa*29,fy=y+hs(Math.floor(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.09?T(C.erde,v-.1,x,y):fx<2||fy<2?C.erde[1+(h>.5)]:T(C.pflaster,v+.06+(hs(spa,ze,7)-.5)*.24+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=10;var ri=Math.abs(Math.abs(y-H.wegY(x))-11);c=T(C.weg,v+.06-(ri<4?.13:0)+(ri>4&&ri<7?.06:0),x,y)}}
   else if(sp(i,j)<78+fr*70){art=8;c=T(C.erde,v+.04+(dr(x,y,9,3,38)-.5)*.16,x,y)}
   else if(p5<1){art=5;c=p5>.86?T(C.riss,v+.12,x,y):T(C.salz,v-.02+(rau(x/9,ty/5,36)-.5)*.2,x,y)}
   else if(p4<1){art=4;c=T(C.riss,v-.02+(p4>.9?-.08:0)+(rau(x/8,ty/5,37)-.5)*.14,x,y)}
   else if(p6<1){art=3;c=T(C.rot,v+(dr(x,ty,8,4,38)-.5)*.24,x,y)}
   else if(st>.47){art=1;var gr=n2(i,j)*.55+n1(i,j)*.45+fr*.25;c=gr>.6?T(C.gruen,v+.02+(dr(x,ty,3.4,8,39)-.5)*.3,x,y):T(gr<.4?C.feder:C.stroh,v-.05+(dr(x,ty,3.4,8,39)-.5)*.34,x,y)}
   else{art=2;c=T(C.erde,v+.02+(dr(x,ty,7,4,40)-.5)*.24,x,y)}
   if(schnee&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(art===8||w1<br?.55:.3)){c=T(C.schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16,x,y);art=0}}
  ART[o]=art;var a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:function(x,y,a){x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:7}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<16000;n++)ton(z()*2080,OY+z()*1288,z()<.5?.86:1.12);
 // Trockenrisse und Salzkanten: verschobenes Wabennetz, Kanten im feinsten Punkt
 function waben(gx,gy,art,dunkel){var N=[],X=Math.ceil(2080/gx)+1,Y=Math.ceil(1100/gy)+1,i,j;for(j=0;j<Y;j++)for(i=0;i<X;i++)N.push([i*gx+(hs(i,j,81)-.5)*gx*.9,360+(j+(i+j&1?-.17:.17))*gy+(hs(i,j,82)-.5)*gy*.8]);
  function kante(p,q,k){var l=Math.hypot(q[0]-p[0],q[1]-p[1]);for(var s=0;s<l;s++){var x=p[0]+(q[0]-p[0])*s/l+(rau(s/6,k,83)-.5)*5,y=p[1]+(q[1]-p[1])*s/l+(rau(s/6,k,84)-.5)*4;if(artBei(x,y)!==art)continue;if(dunkel){P(x,y,C.erde[0]);if(k%3)P(x+1,y,C.erde[1]);P(x,y+(k%3?1:0),C.erde[0]);ton(x,y+2,1.13);ton(x+1,y+2,1.1)}else{ton(x,y+2,.86);ton(x+1,y+1,.88);P(x,y,C.salz[5]);if(k%2)P(x,y-1,C.salz[5])}}}
  for(j=0;j<Y;j++)for(i=0;i<X-1;i++){var o=j*X+i;kante(N[o],N[o+1],o);if((i+j&1)&&j<Y-1)kante(N[o],N[o+X],o+7)}}
 waben(23,25,4,true);waben(36,40,5,false);
 // Kiesel, Halme am Boden, Hufkanten
 for(n=0;n<1500;n++){x=z()*2080;y=330+z()*1100;q=artBei(x,y);if(q===9||q===0||q===5&&z()<.6)continue;if(n%3){i=1+z()*2.4|0;ton(x+1,y+i+1,.7);ton(x+2,y+i+1,.7);kasten(x,y,i+2,i+1,C.stein[4+(z()*2|0)]);kasten(x,y,i+1,1,C.stein[7])}else{w=z()*3.14;for(i=0;i<9;i++)P(x+Math.cos(w)*i,y+Math.sin(w)*i*.6,C.halm[4+(i>>2)])}}
 // Dunst: nach hinten in die Farbe der Ferne
 var DU=nacht?[58,74,116]:abend?[226,150,96]:[226,214,172];for(y=0;y<250;y++){q=Math.pow(1-y/250,1.7)*(nacht?.85:.8);for(x=0;x<2080;x++){o=y*2080+x;c=Z.d[o];Z.d[o]=pack((c&255)*(1-q)+DU[0]*q,(c>>8&255)*(1-q)+DU[1]*q,(c>>16&255)*(1-q)+DU[2]*q)}}
 // Gras in Inseln, von hinten nach vorn: hinten klein, vorn hoch, in der Mitte niedergetreten
 var M=7600;for(n=0;n<M;n++){y=OY+8+Math.pow(n/M,1.12)*1280+z()*6;x=z()*2080;q=artBei(x,y);var di=[.1,1,.24,.16,.05,.03,0,.02,.035,0,.05][q]*(.35+n2(x>>1,Math.min(GH-1,y-OY>>1))*1.3);if(z()>di)continue;var p=Math.min(1,.26+(y-OY)/420),mi=li(x>>1,Math.min(GH-1,y-OY>>1)),hh=(8+z()*9)*p*(mi<.8?.72:1.12),f=n4(x>>1,Math.min(GH-1,y-OY>>1))+z()*.34;bueschel(x,y,4+z()*6*p|0,hh,f>.94?C.gruen:f>.84&&mi>.8?C.feder:C.halm,n,0,f>.84&&f<.94&&mi>.8)}
 // kleine Blumen: vier Stück auf zwanzigtausend Schritt
 for(n=0;n<4;n++){x=300+z()*1480;y=430+z()*760;if(artBei(x,y)===9)continue;kasten(x,y-6,1,7,C.gruen[3]);kasten(x-2,y-8,5,2,C.stoff[4]);kasten(x-1,y-9,3,4,C.stoff[5]);P(x,y-8,C.gold[4])}
 // KF20: Wolkenschatten ziehen in großen Flecken über die Weite, der Kampfplatz in der Mitte bleibt hell
 if(!nacht&&!abend)for(y=OY+60;y<1440;y+=4)for(x=0;x<2080;x+=4){w=rau(x/430+y/900,y/150,b.seed%997+91)*.8+rau(x/70,y/34,92)*.2-Math.max(0,.3-Math.hypot((x-1040)/2000,(y-800)/900))+(hs(x>>2,y>>2,93)-.5)*.02;if(w>.52)for(i=0;i<16;i++)if(y+(i>>2)<1440)ton(x+(i&3),y+(i>>2),w>.55?.8:.9)}
 if(nacht)mond(Z.d,.5);
 var c1=H.leinwand(2080,1288);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1288),0,0);g.drawImage(c1,0,OY);
 // die Horizontkante ist aus Halmen, nicht aus Lineal
 if(b.wasser!==1){var kc='rgb('+DU.map(function(v){return Math.round(v*(nacht?.55:.94))}).join()+')';g.fillStyle=kc;for(x=0;x<2080;x+=2)if(hs(x,2,5)<.6){i=1+hs(x,1,5)*4|0;g.fillRect(x,OY-i,1,i)}}hoch=null}

// ── Kleinigkeiten ──
function knochen(ax,ay,bx,by,w){brett(ax,ay,bx,by,w||3,C.knochen,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(function(p){klumpen(p[0]-1,p[1]-1.4,2.4,2,C.knochen,{v:.75,rau:0});klumpen(p[0]+1,p[1]+1.4,2.4,2,C.knochen,{v:.6,rau:0})})}
function schaedel(x,y,k){klumpen(x,y-8,8,8,C.knochen,{rau:.06,v:.66,k:k});kasten(x-4,y-4,9,5,C.knochen[4]);kasten(x-5,y-9,4,4,UM);kasten(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function bueffel(x,y,g){[-1,1].forEach(function(s){for(var a=0;a<1;a+=.02){var X=x+s*(8+a*22)*g,Y=y-(27+Math.sin(a*2.2)*3-(a>.45?-Math.pow((a-.45)*5,2)*1.9:0))*g,w=(7-a*5)*g;klumpen(X,Y,w*.6,w*.6,C.horn,{rau:0,v:.72-a*.3,korn:.1})}});for(var j=-32;j<3;j+=1/g){var q=(j+32)/35,w=(q<.3?13-q*4:11.8-(q-.3)*8.6)*g;for(var i=-w;i<=w;i++)P(x+i,Math.round(y+j*g),T(C.knochen,.76-i/w*.2-q*.12+(rau(i/3,j/6,3)-.5)*.2,i,j*g))}kasten(x-9*g,y-21*g,6*g,6*g,UM);kasten(x+4*g,y-21*g,6*g,6*g,UM);kasten(x-3*g,y-6*g,2*g,5*g,C.knochen[0]);kasten(x+2*g,y-6*g,2*g,5*g,C.knochen[0]);for(j=-28*g;j<-10*g;j++)P(x+(j&2?1:0),y+j,C.knochen[1])}
function sandale(x,y,w,k){for(var s=-9;s<10;s++)for(var t=-4;t<5;t++)if(s*s/81+t*t/(s>0?20:13)<1){var X=x+Math.cos(w)*s-Math.sin(w)*t,Y=y+(Math.sin(w)*s+Math.cos(w)*t)*.8;kasten(X,Y,2,1,C.leder[Math.abs(t)>2?2:5])}linie(x-Math.sin(w)*4,y+3,x+Math.cos(w)*5,y-3,C.leder[1],2)}
function hocker(x,y){brett(x-9,y-15,x-12,y,3,C.holz,{v:.4});brett(x+9,y-15,x+12,y,3,C.holz,{v:.36});brett(x-2,y-14,x-2,y+3,3,C.holz,{v:.46});brett(x-13,y-16,x+13,y-16,5,C.holz,{v:.68,k:x|0})}
function helm(x,y,r){klumpen(x,y-8,13,13,C.eisen,{rau:.03,v:.62,korn:.08,unten:y});kasten(x-14,y-2,28,3,C.eisen[r?3:4]);kasten(x-1,y-20,3,18,C.gold[2]);P(x-1,y-20,C.gold[4])}
var K={
 // der Wegweiser: fünf Arme, eine Auskunft
 weiser:[210,190,function(){brett(0,-168,1,8,12,C.holz,{rund:1,rinde:1,k:3,v:.52,zack:8});[[-1,-160,-.1],[1,-139,.05],[-1,-117,.07],[1,-96,-.12],[-1,-73,-.04]].forEach(function(a,i){var s=a[0],y=a[1],x0=s*8,x1=s*78,k=i*9+4;for(var X=Math.min(-s*14,x1);X<=Math.max(-s*14,x1);X++)for(var j=-9;j<10;j++){var e=78-X*s;if(e<Math.abs(j)*.95||e>90-hs(j,k,2)*5)continue;P(X,y+j+X*a[2],T(C.holz,.66+(rau(X/26,j/2.6,k)-.5)*.34+(j<-7?.14:j>7?-.2:0),X,j))}kasten(-1,y-1,3,3,C.eisen[1]);P(-1,y-1,C.eisen[6]);text(H.t('weg'),s*38,Math.round(y-5+s*38*a[2]),1,TX,a[2])});klumpen(1,7,20,7,C.stein,{k:3,rau:.3});bueschel(-14,10,8,16,C.halm,1);bueschel(16,11,9,14,C.halm,2)},[34,8]],
 bueffel:[90,60,function(){bueffel(0,0,1);bueschel(-22,5,6,12,C.halm,3);bueschel(20,6,7,10,C.halm,4)},[24,6]],
 lager:[120,64,function(){var i;klumpen(0,-1,20,8,C.glut,{korn:.6,v:.42});brett(-14,3,12,-7,5,C.glut,{rund:1,v:.3});brett(-12,-8,14,2,5,C.glut,{rund:1,v:.36,k:2});for(i=0;i<9;i++)kasten(-10+hs(i,1,4)*20,-5+hs(i,2,4)*7,2,1,hex(nacht||abend?i%2?'ff9a3c':'ffd27a':'8a4a2a'));for(i=0;i<11;i++){var a=i/11*6.283+.2;klumpen(Math.cos(a)*24,Math.sin(a)*11,6,5,C.stein,{k:i})}hocker(46,4);klumpen(-42,-4,9,7,C.ton,{rau:.05,v:.55});kasten(-48,-11,12,2,C.ton[1])},[44,10]],
 wegknochen:[150,50,function(){for(var i=0;i<5;i++)knochen(-62+i*21,0+i%2*3,-48+i*21,-2+i%2*3);knochen(66,-1,48,-14,4);knochen(66,1,48,14,4);schaedel(-3,-10,2)},[60,6]],
 bogen:[80,50,function(){for(var a=0;a<1.25;a+=.03)kasten(-26+Math.sin(a)*20,-2-a*22,3,3,C.holz[a>.6?5:3]);for(a=0;a<1.1;a+=.03)kasten(8+a*22,2-Math.sin(a*1.5)*13,3,3,C.holz[a>.5?5:3]);linie(-25,-4,-8,3,C.seil[4]);linie(-8,3,30,0,C.seil[4]);for(var i=0;i<4;i++)P(-7+i*3,-3+i%2*2,C.schnitt[4])},[28,5]],
 grab:[110,70,function(){klumpen(2,6,34,9,C.erde,{k:3,v:.56,korn:.4});for(var y=-46;y<4;y++)for(var x=-38;x<39;x++)if(Math.abs(x)<37+(rau(y/7,x<0?1:3,2)-.5)*4&&y>-46+Math.pow(Math.abs(x)/38,4)*14)P(x,y,T(C.stein,.62-x*.004-(y+46)*.003+(rau(x/6,y/5,8)-.5)*.2,x,y));['grab1','grab2','grab3'].forEach(function(t,i){text(H.t(t),0,-39+i*13,1,C.stein[0],0,C.stein[8])});bueschel(-36,8,6,12,C.halm,2);bueschel(36,8,7,13,C.halm,5)},[38,8]],
 karte:[90,60,function(){for(var y=-34;y<8;y++)for(var x=-34;x<35;x++)if(Math.abs(x)<33+hs(y>>1,x<0?1:2,3)*3&&y>-33+hs(x>>1,4,3)*2&&y<6-hs(x>>1,5,3)*2)P(x,y,T(C.plane,.76+(rau(x/12,y/9,2)-.5)*.2-(Math.abs(x+11)<1||Math.abs(y+14)<1?.2:0),x,y));linie(-28,-4,-10,-4,TX);kasten(-28,-6,1,4,TX);kasten(-10,-6,1,4,TX);text(H.t('karte'),12,-10,1,TX);klumpen(-31,-31,4,3,C.stein,{k:1});klumpen(31,5,4,3,C.stein,{k:2});klumpen(31,-31,4,3,C.stein,{k:3})},[34,4]],
 kiste:[100,64,function(){brett(-30,-28,30,-28,5,C.holz,{v:.3});kasten(-28,-30,56,8,hex('100a06'));for(var i=0;i<3;i++)brett(-32,-20+i*11,32,-20+i*11,10,C.holz,{v:.6,k:i*5+2});[-30,30].forEach(function(x){brett(x,-32,x,6,6,C.holz,{v:.52,k:x&3})});brett(-40,8,-16,-34,8,C.holz,{v:.66,k:8});text(H.t('kiste1'),4,-22,1,TX);text(H.t('kiste2'),4,-9,1,TX)},[36,7]],
 garten:[136,50,function(){klumpen(-8,0,24,8,C.erde,{v:.4,rau:.1});[[-36,-7],[-24,-10],[-10,-11],[4,-10],[16,-7]].forEach(function(p){brett(p[0],p[1]-9,p[0],p[1],3,C.holz,{v:.6})});brett(-37,-13,18,-13,3,C.holz,{v:.7});linie(-9,2,-7,-24,hex('8fae3a'),2);linie(-7,-24,-3,-29,hex('b4cc58'));linie(-8,-8,-13,-17,hex('8fae3a'));[[-37,4],[-24,8],[-10,9],[4,8],[18,4]].forEach(function(p){brett(p[0],p[1]-9,p[0],p[1],3,C.holz,{v:.66})});brett(-38,1,19,1,3,C.holz,{v:.74});schild(33,-34,58,15,1,.05,5,['garten']);brett(34,-19,34,3,3,C.holz)},[36,8]],
 warten:[130,64,function(){brett(-20,-38,-20,0,3,C.holz);hocker(-40,2);hocker(-6,3);hocker(36,2);schaedel(36,-17,3);knochen(26,4,44,6);schild(-20,-46,94,15,1,-.03,3,['warten'])},[44,6]],
 platt:[110,50,function(){// flach getreten: Hut, Tasche, Brief
   for(var y=-7;y<8;y++)for(var x=-22;x<23;x++){var q=x*x/484+y*y/49;if(q<1+(rau(x/4,y/3,2)-.5)*.3)P(x,y,T(C.stroh,(q<.3?.8:.55)+Math.sin(q*16)*.12,x,y))}kasten(-9,-2,19,2,C.stoff[2]);klumpen(32,2,12,4,C.leder,{rau:.2,v:.5});kasten(-42,-1,13,7,C.plane[4]);kasten(-40,1,9,1,C.eisen[2]);kasten(-40,3,6,1,C.eisen[2]);sandale(20,12,.5,1);[-6,4].forEach(function(p){klumpen(p,1,3,2,C.schlamm,{v:.3,rau:0})})},[4,3]],
 // wechselnd
 pfeile:[80,56,function(){sandale(0,4,.1,1);[[-9,1,-30,-28],[-4,0,-14,-36],[2,0,4,-38],[7,1,22,-33],[11,3,34,-22]].forEach(function(p,i){linie(p[0],p[1],p[2],p[3],C.holz[5]);linie(p[0]+1,p[1],p[2]+1,p[3],C.holz[3]);for(var j=0;j<4;j++){var c=i===1?C.stoff[4]:C.feder[5];kasten(p[2]-2,p[3]+j*2,2,1,c);kasten(p[2]+2,p[3]+j*2,2,1,c)}})},[18,5]],
 ergeben:[70,70,function(){brett(0,-46,2,4,4,C.holz,{rund:1,v:.6});for(var x=0;x<36;x++)for(var y=0;y<24;y++)if(x<32+hs(y>>1,1,2)*4&&Math.hypot(x-11,y-9)>2.5&&Math.hypot(x-22,y-15)>2.5)P(2+x,-45+y+Math.sin(x/5)*2,T(C.plane,.82+Math.sin(x/5)*.14-y*.006,x,y));[[14,-36,-16,-50],[25,-30,2,-46],[1,-20,-24,-28]].forEach(function(p){linie(p[0],p[1],p[2],p[3],C.holz[4]);kasten(p[2]-2,p[3]-2,4,1,C.stoff[4]);kasten(p[2]-2,p[3]+2,4,1,C.stoff[4])});klumpen(1,4,9,4,C.stein,{k:3})},[14,4]],
 sattel:[80,50,function(){klumpen(0,-9,23,10,C.leder,{rau:.06,v:.56,korn:.1});klumpen(-18,-17,6,9,C.leder,{rau:.03,v:.66});klumpen(17,-15,7,6,C.leder,{rau:.03,v:.6});kasten(-10,-14,20,2,C.leder[6]);brett(-4,-4,-6,8,4,C.leder,{v:.7});ring(-6,10,4,3,C.eisen[5],2);linie(16,-4,34,5,C.leder[3],2)},[25,5]],
 loecher:[110,44,function(){[[-34,0,13],[4,-7,10],[32,3,12]].forEach(function(p,i){klumpen(p[0],p[1]-1,p[2]+6,p[2]*.6+2,C.erde,{k:i,v:.66,korn:.4});klumpen(p[0]+1,p[1],p[2]*.66,p[2]*.34,C.schlamm,{v:0,rau:.06,korn:0})});brett(33,-1,42,-19,3,C.eisen,{v:.8});kasten(37,-20,10,2,C.gold[3]);kasten(-38,-2,2,2,C.gold[4]);kasten(-32,-2,2,2,C.gold[4])},[40,6]],
 distel:[70,60,function(k){[-12,2,15].forEach(function(x,i){var h=20+hs(i,k,1)*16;brett(x,2,x+4,-h,2,C.gruen,{v:.6});for(var j=0;j<7;j++){var s=j%2?1:-1,w=(9-j)*(.6+hs(i,j,k)*.6);linie(x+j*.6,-j*3,x+s*w,-j*3-2-w*.5,C.gruen[2+j%3],2);P(x+s*(w+1),-j*3-3-w*.5,C.gruen[5])}klumpen(x+4,-h-2,4,4,C.gruen,{rau:.1,v:.5});for(j=-4;j<5;j++)linie(x+4,-h-4,x+4+j,-h-9+Math.abs(j)*.6,C.distel[2+(j+4)%3])})},[18,5]],
 helmgras:[60,50,function(){bueschel(0,-14,13,22,C.halm,3,0,1);klumpen(0,-6,15,12,C.eisen,{rau:.03,v:.58,unten:2,oben:-15,korn:.08});kasten(-14,-15,29,2,C.eisen[2]);kasten(-9,-4,5,2,UM);klumpen(4,3,15,3,C.erde,{k:2})},[17,4]],
 tisch:[80,40,function(){klumpen(-14,-1,8,6,C.stein,{k:2});klumpen(14,0,8,6,C.stein,{k:4});klumpen(0,-10,28,8,C.stoff,{rau:.02,v:.56,korn:.08});ring(0,-10,26,7,C.gold[2],2);klumpen(0,-12,6,3,C.gold,{rau:.02,v:.6});klumpen(-15,-14,5,5,C.ton,{rau:.04,v:.6});knochen(9,-14,20,-11);kasten(4,-16,5,3,C.leder[5])},[28,5]],
 krug:[70,40,function(){klumpen(-8,-7,13,10,C.ton,{rau:.04,v:.56});kasten(4,-13,8,10,C.ton[3]);kasten(11,-15,3,14,C.ton[4]);kasten(12,-12,3,8,UM);[[20,2],[26,-1],[15,5]].forEach(function(p,i){brett(p[0],p[1],p[0]+7,p[1]-2+i,5,C.ton,{v:.6,zack:3})});for(var i=0;i<26;i++)kasten(16+hs(i,1,2)*22,1+hs(i,2,2)*4,2,1,C.riss[5])},[22,5]],
 rad:[90,64,function(){rad(0,-20,24,3,4);klumpen(-4,5,19,4,C.erde,{k:3,v:.6});bueschel(14,6,8,16,C.halm,2)},[22,5]],
 rippen:[110,56,function(){for(var i=0;i<7;i++){var x=-32+i*11;for(var a=0;a<1.95;a+=.04)kasten(x+Math.sin(a)*10,-Math.sin(a*1.5+.2)*(29-Math.abs(i-3)*3),3,2,T(C.knochen,.9-a*.25,i,a*9|0))}brett(-42,2,42,-1,5,C.knochen,{v:.5,rund:1});bueschel(-10,6,7,14,C.halm,1);bueschel(24,6,6,12,C.halm,2)},[44,6]],
 fladen:[80,44,function(){[[-20,2,13],[12,3,11],[30,-2,8]].forEach(function(p,i){for(var j=0;j<3;j++)klumpen(p[0],p[1]-j*3.4,p[2]-j*3.4,p[2]*.36-j*.7,C.schlamm,{rau:.08,v:.5+j*.08,k:i+j,korn:.12})});brett(-19,-26,-19,-8,2,C.holz);for(var y=0;y<9;y++)kasten(-17,-26+y,12-Math.abs(y-4)*2,1,C.stoff[4])},[30,5]],
 haut:[120,40,function(){for(var s=0;s<96;s++){var x=-48+s,y=Math.sin(s/9)*8,w=s<8?2+s*.3:4.4*(1-Math.pow(s/100,4));for(var t=-w;t<=w;t++)P(x,y+t*.9-3,T(C.feder,.66-t*.05+((s>>1)+(t>0?1:0))%3*.1,s,t))}kasten(-47,-5,2,1,UM)},[30,4]],
 wuerfel:[60,40,function(){klumpen(-10,-6,8,8,C.leder,{rau:.04,v:.6,korn:.08});kasten(-15,-13,11,2,UM);[[6,-2],[16,1]].forEach(function(p){kasten(p[0],p[1]-6,8,8,C.knochen[5]);kasten(p[0],p[1]+1,8,2,C.knochen[2]);P(p[0]+4,p[1]-3,UM);P(p[0]+3,p[1]-3,UM)});for(var i=0;i<4;i++)kasten(-2+i*6,8-i%2*2,4,2,C.gold[2+i%2])},[20,4]],
 ei:[70,40,function(){klumpen(0,-4,22,10,C.stein,{k:6,rau:.1,v:.4});klumpen(-3,-10,11,4.5,C.salz,{rau:.2,v:.9,korn:.05});klumpen(-3,-11,4,2.6,C.gold,{rau:.02,v:.72});[[17,2],[22,-1]].forEach(function(p){klumpen(p[0],p[1],4,3,C.feder,{rau:.2,v:.85})})},[22,5]],
 sohlen:[110,40,function(){for(var i=0;i<4;i++)sandale(-42+i*22,i%2*8-3,.05,i);kasten(-43,-4,4,3,C.erde[1]);kasten(-20,4,5,3,C.erde[1]);kasten(1,-4,6,3,C.erde[1]);kasten(22,3,9,4,C.erde[1])},[3,3]],
 feder:[60,50,function(){[[0,0,-14,-32],[6,2,12,-34]].forEach(function(p,i){for(var s=0;s<1;s+=.02){var x=p[0]+(p[2]-p[0])*s,y=p[1]+(p[3]-p[1])*s,w=s<.25?0:4.4*Math.sin((s-.25)/.75*2.7);for(var t=-w;t<=w;t++)P(x+t,y+Math.abs(t)*.8,T(i?C.grau:C.feder,(s>.75?.1:.75)-t*.03,x,y));P(x,y,C.knochen[5])}})},[10,4]],
 trommel:[70,50,function(){klumpen(0,-9,19,14,C.leder,{rau:.02,v:.52,korn:.1,unten:3});klumpen(0,-18,19,7,C.plane,{rau:.02,v:.72,korn:.08});klumpen(3,-18,7,3.4,C.schlamm,{rau:.4,v:0,korn:0});for(var i=0;i<7;i++)linie(-18+i*6,-14,-15+i*6,1,C.seil[4]);knochen(24,3,36,-7)},[21,5]],
 eisen:[70,30,function(){for(var i=0;i<4;i++){var x=-24+i*16;for(var a=-.5;a<3.7;a+=.12)kasten(x+Math.cos(a)*5.4,-3+Math.sin(a)*5*(i===2?-1:1),3,2,C.eisen[i===2?6:4])}},[4,3]],
 leck:[70,44,function(){klumpen(0,-12,18,17,C.salz,{rau:.14,v:.7,k:3,unten:4});for(var i=0;i<4;i++)klumpen(-6+i*5,-22+i%2*6,4,6,C.salz,{rau:.02,v:.3,korn:0})},[19,5]]};
var STETS=['bueffel','wegknochen','grab','karte','kiste','garten','warten','bogen'],WECHSEL=['pfeile','ergeben','sattel','loecher','distel','helmgras','tisch','krug','rad','rippen','fladen','haut','wuerfel','ei','sohlen','feder','trommel','eisen','leck'];
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0]+12,e[1]+20,e[0]/2+6|0,e[1],function(){e[2](k)},{fuss:e[3],schnee:1}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:Math.round(x),y:Math.round(y),male:function(g){stelle(g,sprite(n,k|0),flip)}})}
 function platz(n,k,m){for(var t=0;t<70;t++){var x=270+z()*1540,y=420+z()*770;if(!L.trocken(x,y,60)||L.nah(x,y,18)||Math.hypot((x-1040)/(K[n][1]>50?420:250),(y-808)/(K[n][1]>50?165:96))<1||!frei(L,x,y,68)||A.some(function(q){return Math.hypot(q.x-x,(q.y-y)*1.4)<(m||90)}))continue;setze(n,x,y,k);return}}
 setze('weiser',L.sx,L.sy);setze('lager',L.lager[0],L.lager[1]);if(L.trocken(L.platt[0],L.platt[1],30)&&frei(L,L.platt[0],L.platt[1],50))setze('platt',L.platt[0],L.platt[1]);
 STETS.forEach(function(n){platz(n,0,112)});
 for(i=0;i<12&&Wa.length;i++){n=Wa.splice(Math.floor(z()*Wa.length),1)[0];platz(n,Math.floor(z()*3),96)}
 for(i=0;i<2;i++)platz('distel',1+i%3,80);
 return A}

// ── Vordergrund: hohes Gras, das den Blick von unten rahmt ──
function vorn(g){var z=H.zufall(6),V=1290,x,i,n,see=b.wasser===3,sx=420+z()*400+(z()<.5?840:0),bx=sx>1040?sx-560-z()*200:sx+560+z()*200;function an(B,x,y,f){stelle(g,B,f,Math.round(x),Math.round(y))}
 function gras(n,y0,h0,h1,s){return bild(2080,150,0,0,function(){for(var i=0;i<n;i++){var x=(i+z())*2080/n,d=.55+rau(x/90,s,b.seed%91)*.9,r=z();if(s===2&&Math.abs(x-sx)<120)d*=.7;dicht(x,y0+z()*12,9+z()*6|0,(h0+z()*(h1-h0))*d,see?r<.7?C.gruen:C.halm:r<.62?C.halm:r<.9?C.feder:C.gruen,i+s*999,0,r>.45)}},{um:0,schnee:3})}
 an(gras(130,150,58,104,1),0,V);
 if(!see){an(bild(210,130,105,110,function(){pfahl(-60,27,58,3);pfahl(60,27,56,4);tafel(0,-84,196,46,2,-.02,12);text(H.t('vorn1'),0,-82,2,TX,-.02);text(H.t('vorn2'),0,-59,2,TX,-.02)},{um:2,schnee:1}),sx,V+112);
  an(bild(150,120,75,100,function(){brett(0,-60,2,18,9,C.holz,{rund:1,rinde:1,v:.5});bueffel(0,-48,1.3)},{um:2,schnee:4}),bx,V+116)}
 an(gras(100,158,30,64,2),0,V)}

// ── Bewegtes: Steppenläufer rollt hin und kommt zurück (auch er findet nichts), Windhose, zitterndes Gras, Trugbild; nachts eine Sternschnuppe ──
function leben(){var L=LA,z=H.zufall(7),A=[],i;function ort(br,x0,x1,y0,y1){for(var t=0;t<80;t++){var x=x0+z()*(x1-x0),y=y0+z()*(y1-y0);if(L.trocken(x,y,40)&&L.trocken(x+br,y,40)&&frei(L,x,y,60)&&frei(L,x+br*.5,y,60)&&frei(L,x+br,y,60)&&y>0)return[Math.round(x),Math.round(y)]}return null}
 var p=ort(140,660,1260,560,1010),D=function(g,B,x,y){g.drawImage(B.c,Math.round(x-B.ax),Math.round(y-B.ay))};
 if(p){var kugel=[0,1,2,3,4,5,6,7].map(function(w){return bild(50,56,25,46,function(){var a=w*.785,i,s;klumpen(0,-17,13,13,C.dorn,{v:.16,rau:.2});for(i=0;i<15;i++){var e=hs(i,1,3)*6.283+a,r=17,d=.5+hs(i,2,3)*1.6;for(s=0;s<1;s+=.05){var u=e+d*s,q=r*(1-.55*Math.sin(s*3.14)*hs(i,3,3));P(Math.cos(u)*q,-17+Math.sin(u)*q,C.halm[1+(i%4)+(Math.sin(u)<-.2?1:0)])}}},{um:1,fuss:[14,4,2,1]})});
  A.push({x:p[0]-26,y:p[1]-49,b:176,h:54,n:18,fps:9,pause:5,vorn:false,male:function(g,k){var q=(1-Math.cos(k/18*6.283))/2,x=24+q*128,h=Math.abs(Math.sin(q*6.28))*6*Math.sin(k/18*3.14);D(g,kugel[(Math.round(x/13)%8+8)%8],x,49-h)}})}
 p=ort(70,250,1760,430,600);if(p)A.push({x:p[0]-30,y:p[1]-76,b:60,h:82,n:8,fps:8,pause:0,male:function(g,k){for(var i=0;i<170;i++){var u=hs(i,1,8),a=hs(i,2,8)*6.283+k*.785,w=(4+u*u*18),x=30+Math.cos(a)*w+Math.sin(u*5+k*.785)*4*u,y=76-u*70+Math.sin(a)*w*.22;H.R(g,x,y,u>.5?3:2,2,nacht?'rgba(120,136,176,.32)':abend?'rgba(240,170,110,.4)':'rgba(240,222,176,.42)')}}});
 for(i=0;i<1;i++){p=ort(20,640,1420,560,1040);if(p)(function(i,p){A.push({x:p[0]-28,y:p[1]-32,b:60,h:40,n:4,fps:5,pause:1.2+i,male:function(g,k){D(g,bild(60,40,28,32,function(){bueschel(-12,0,8,18,C.halm,i+3,[0,.2,.34,.12][k]);bueschel(8,2,9,23,C.feder,i+7,[0,.24,.38,.14][k],1);bueschel(-2,5,9,15,C.halm,i+9,[0,.2,.3,.1][k])},{um:1}),28,32)}})})(i,p)}
 if(nacht)A.push({x:Math.round(1040-L.s*420),y:14,b:180,h:70,n:10,fps:16,pause:7,hell:true,male:function(g,k){if(!k)return;for(var i=0;i<26;i++){var q=k*17-i*2;if(q>0&&q<170)H.R(g,L.s>0?q:178-q,4+q*.34,i<3?2:1,i<3?2:1,i<4?'#ffffff':i<13?'#b9c8ec':'#5f74a6')}}});
 else if(b.wasser!==1)A.push({x:Math.round(1040-L.s*330)-90,y:KA+7,b:180,h:14,n:6,fps:5,hell:true,male:function(g,k){for(var i=0;i<30;i++){var y=1+hs(i,1,4)*11,m=1-Math.abs(y-6)/8,w=(20+hs(i,2,4)*50)*m,x=90+(hs(i,3,4)-.5)*130*m+Math.sin(k*1.047+i)*5;H.R(g,x-w/2,y,w,1,abend?'rgba(255,206,140,.55)':i%3?'rgba(176,212,222,.6)':'rgba(255,255,250,.7)')}}});
 return A}

// ── Licht ──
function licht(b){if(b.zeit==='tag')return{};if(b.zeit==='abend')return{farbe:[1,.8,.66],himmel:true};
 var L=lage(b,self.AT3KAMPFKARTE.rechner(b));return{farbe:b.schnee?[.42,.5,.7]:[.5,.6,.9],himmel:true,quellen:[{x:L.lager[0],y:L.lager[1]-4,r:170,farbe:[1,.5,.18],kraft:.8}]}}
var LA=null;function L0(){return LA}
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};male.d=male.b=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'steppe',dinge:dinge,ferne:function(g,b1,H1){start(b1,H1);ferne(g)},boden:function(g){boden(g)},male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
