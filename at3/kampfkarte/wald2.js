// WAS DIE DATEI TUT: Kampfkarte „Wald“, zweite Fassung (KF1b, KAMPFKARTEN_FAHRPLAN.md): dichter Herbstwald mit Lichtung, Bäume mit Gesichtern, mondblaue Nacht. Jeder zweite Waldfund zeigt sie (b.f = 2), sonst kommt wald.js. Zweites Muster für die anderen Karten.
// Gemalt wird Punkt für Punkt in einen Puffer Z (wie kampfplatz/pit.js), Farben als Reihen dunkel → hell, Licht immer von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, die auch der Kampfkern benutzt; daran darf die Tageszeit nichts ändern.
//  · boden: Höhenbild in 2er-Punkten (Laub, Moos, Nadeln, Gras, Erde, Schlamm, Pfad, Weg, Wasser), darüber Wurzeln, Blätter und Halme im feinsten Punkt.
//  · Bäume: Zierbäume am Rand kommen aus einem Vorrat (je Art zwei bis drei, auch gespiegelt), Hindernisse sind Einzelstücke mit Augen, Kerben und Herz.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL liegt je Fundort etwa die Hälfte. Hohes (über 45 Punkte) nur außerhalb der Kampffläche, weil Figuren immer davor gemalt werden.
(function(){'use strict';
var H,b,Z,hs,rau,abend=false,nacht=false;

// ── Farben ──
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 eiche:R('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),
 rot:R('2a100b 431a10 602717 7f3820 a04d2a bf6637 d88347 eaa05c f6bd78'),
 kiefer:R('21140e 35211a 4c3022 65412c 7f5437 986944 b08056 c4986c d6b086'),
 birke:R('4a463f 6f6a60 938d81 b2ac9f cbc6b9 dedacd ebe8dd f5f3ea'),
 laubA:R('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),
 laubB:R('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),
 laubC:R('2e160b 4a2410 693516 88491d a65f27 bf7833 d29246 e0ab5e ecc47c'),
 birkenlaub:R('27330f 394815 4e5e1d 667627 808e34 9ba544 b4b957 cac96f ddd88c'),
 tanne:R('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 moos:R('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352'),
 gras:R('1f2d13 2c3f1a 3b5222 4c662c 5f7a38 748d47 8a9f59'),
 erde:R('2a1e15 38291d 483626 594431 6a533c 7b6249 8d7358 9f8569'),
 laub:R('33200f 452c15 583a1c 6b4824 7e572d 916738 a37845 b48a55'),
 nadeln:R('2c1a10 3d2416 50301d 633d25 764b2e 895a39 9b6b47'),
 schlamm:R('1f1812 2b2119 382c21 463829 554533 65533e'),
 himmel:R('1e2e30 2b4042 3d5759 557274 728f8f 94adab b9cbc6'),
 see:R('12262a 183236 204043 2a5052 376263 4a7776 648f8b 8cb0a8'),
 stein:R('22231f 353731 4a4d45 60645a 777b70 8e9286 a5a89b bcbfb2 d2d4c8'),
 pflaster:R('2b2923 3d3a32 504c42 645f53 787265 8c8678 a09a8b b4ae9f'),
 holz:R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 schnitt:R('6d4a28 8c6438 a87e4a c2985f d7b27a e8cb98'),
 grau:R('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 knochen:R('51452f 7a6a4b a08f6b bfae88 d8caa6 eadfc2 f7f0dc'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 pilz:R('4a0f0b 74180f 9f2416 c5361f dd5535 ee7d58'),
 hut:R('4b2d19 6b4325 8a5c36 a7774b c29364 d8b083'),
 stiel:R('8a7a5e b0a07f cfc1a0 e6dbc0 f6efdc'),
 farn:R('16260e 203614 2d4a1b 3c5f24 4d752f 618b3d 78a04e 93b565'),
 beere:R('1a1024 2d1a3c 472a5a 684282 9a78b0'),
 stoff:R('3a1512 5a201a 7c2f25 9b4433 b65e48 cd7f66'),
 blau:R('142533 1e384b 2b5068 3c6a85 5587a0 7ca8ba'),
 seil:R('33261a 4e3c28 6d563a 8c7250 aa8f69 c6ac86'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 leucht:R('1f5a58 2f8a80 4cbca6 84e4c8 c0f8e0 f0fff6'),
 glut:R('0f0e0e 1d1a19 2f2a27 45403b 5f5851 7e766c')};
var UM=hex('17100b'),BLATT=['laub','laubC','birkenlaub','nadeln'];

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

// ── Wo alles steht (reine Rechnung) ──
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,s=b.wasser===4?1:b.wasser===2?-1:r()<.5?-1:1,hoch=b.wasser===1;      // s = −1: der Riese liegt links
 function nah(x,y,m){return H.lauf?!H.lauf.frei(x,y,m,m===44?430:0):b.strasse&&Math.abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 function platz(art,n,R0,ys,o){for(var i=0;i<n;i++)for(var t=0;t<40;t++){var x=Math.round(290+r()*1500),y=Math.round(ys[0]+r()*(ys[1]-ys[0]));
   if(x>620&&x<1440&&y>620&&y<960||nah(x,y,R0+16)||y-R0<864&&y+R0>738||!trocken(x,y,50)||Math.abs(x-L.pfad(y))<R0+44&&y<700||L.some(function(q){return art!=='fels'&&art!=='stumpf'&&q.mh>400&&Math.abs(q.x-x)<118||Math.hypot(q.x-x,q.y-y)<q.r+R0+(q.r+R0>70?150:112)}))continue;
   L.push(Object.assign({art:art,x:x,y:y,r:R0,hp:9999,v:Math.floor(r()*1e6)},o));break}}
 var pa=r()*6,px=700+r()*680;L.pfad=function(y){return px+(1040-px)*Math.min(1,Math.max(0,(y-200)/480))+Math.sin(y/92+pa)*30};
 L.seite=s;
 if(trocken(1040+s*772,1100,60)&&!nah(1040+s*772,1100,70))L.push({art:'riese',x:1040+s*772,y:1096+Math.round(r()*40),r:44,hp:9999,mb:800,mh:300,s:s,v:1});
 platz('eiche',1+(w>1)+(w>2),32,[430,610],{mb:350,mh:520});platz('tanne',w>1?2:w,22,[410,640],{mb:200,mh:480});platz('birke',1+(w>1),15,[420,640],{mb:200,mh:470});
 platz('stumpf',2,25,[900,1180],{mb:130,mh:130});platz('fels',1+f,31,[440,1180],{mb:150,mh:150});platz('jung',1+(w>1),17,[930,1180],{mb:130,mh:240});platz('birke',w>2?1:0,15,[980,1180],{mb:200,mh:470});
 // Hochsitz: hinter der Kampffläche, drei Beine
 var hx=Math.round(1040-s*(430+r()*260));if(!hoch){while(Math.abs(hx-L.pfad(330))<130)hx-=s*30;L.push({art:'sitz',x:hx,y:374,mb:260,mh:420,v:3})}else hx=-999;
 // Das Schild: hinten am Pfad, wo keine Krone davor steht, sonst seitlich am Rand; die Randbäume lassen es frei
 var sx=0,sy=377,q;if(!hoch)for(i=0;i<60&&!sx;i++){q=Math.round(L.pfad(377)+(i%2?1:-1)*(74+i*14));if(q>250&&q<1830&&Math.abs(q-hx)>170&&frei(L,q,377,90)&&frei(L,q-84,320,10)&&frei(L,q+84,320,10))sx=q}
 if(!sx){sy=470;[-s,s].some(function(q){sx=1040+q*(b.wasser===2||b.wasser===4?800:880);return trocken(sx-70,sy,30)&&trocken(sx+70,sy,30)})}L.sx=sx;L.sy=sy;
 // Wald ringsum, von hinten nach vorn
 var A=['eiche','tanne','birke','eiche','tanne','kiefer'],n,x,y;
 if(!hoch)for(n=0;n<2;n++)for(x=-20+n*50;x<2110;x+=(n?128:104)-w*(n?16:12)+r()*46){y=Math.round(n?322+r()*46:244+r()*46);i=r();if(Math.abs(x-L.pfad(y))<(n?80:46)||Math.abs(x-hx)<(n?150:60)||!trocken(x,y,24)||r()<(n?.62:.46)-w*.15)continue;L.push(zier(A[Math.floor(i*A.length)],x,y))}
 for(n=-1;n<2;n+=2)for(y=(hoch?430:436)+r()*40;y<1290;y+=118-w*14+r()*46){i=r();var schmal=i<.62;x=schmal?20+r()*88:-24+r()*66;if(sy>400&&(sx-1040)*n>0&&y>sy-20&&y<sy+390){schmal=1;x=r()*8-6}x=Math.round(n<0?x:2080-x);if(r()<.42-w*.15||!trocken(x,y,30)||nah(x,y,44)||n===s&&y>1030&&(y<1290||schmal))continue;L.push(zier(schmal?(i<.36?'tanne':'birke'):i<.86?'eiche':'kiefer',x,Math.round(y)))}
 function zier(art,x,y){return{art:art,x:Math.round(x),y:y,zier:Math.floor(r()*(art==='eiche'?4:3)),flip:r()<.5,mb:art==='eiche'?350:200,mh:art==='eiche'?520:480}}
 // Pilzringe (leuchten nachts): nie auf Weg oder im Wasser
 L.pilze=[];for(i=0;i<60&&L.pilze.length<4;i++){x=300+r()*1480;y=440+r()*730;if(!trocken(x,y,60)||nah(x,y,40)||Math.abs(x-L.pfad(y))<70||!frei(L,x,y,108)||L.pilze.some(function(q){return Math.hypot(q.x-x,q.y-y)<330}))continue;L.pilze.push({x:Math.round(x),y:Math.round(y)})}
 L.pf=[];for(i=0;i<60&&L.pf.length<5;i++){x=280+r()*1520;y=430+r()*760;if(trocken(x,y,60)&&!nah(x,y,40)&&frei(L,x,y,80)&&!L.pilze.concat(L.pf.map(function(q){return{x:q[0],y:q[1]}})).some(function(q){return Math.hypot(q.x-x,q.y-y)<(q.v?0:250)}))L.pf.push([x,y,34+r()*46,12+r()*15])}
 L.nah=nah;L.trocken=trocken;L.hx=hx;return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(function(o){if(o.zier!=null&&o.y<y-20)return false;var br=o.art==='riese'?90:o.art==='eiche'?120:o.art==='birke'||o.art==='tanne'?66:44,ho=o.art==='eiche'?350:o.art==='birke'||o.art==='tanne'?330:o.art==='riese'?130:o.art==='jung'?180:50;return Math.hypot(o.x-x,o.y-y)<m||Math.abs(o.x-x)<br&&y<o.y&&y>o.y-ho||o.art==='riese'&&Math.abs(y-o.y)<70&&(x-o.x)*o.s>-60})}

// ── Bäume ──
// Laubwolke aus Ballen [x,y,rx,ry], von hinten nach vorn: erst eine schattige Unterlage, darauf Blätter von oben nach unten, jedes mit heller Ober- und dunkler Unterkante
var DAB=['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111'].map(function(s){return s.split(',')});
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;grund=grund||.56;B.forEach(function(q){y0=Math.min(y0,q[1]-q[3]);y1=Math.max(y1,q[1]+q[3])});
 B.forEach(function(q,i){function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=Math.floor(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=Math.floor(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+(rau(x/9,y/8,k+i)-.5)*.5)P(x,y,T(r,licht(u,v,y)-.16+(rau(x/8,y/6,k+7)-.5)*.2,x,y))}
  var m=Math.round(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var br=Math.sqrt(Math.max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*br;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+(hs(n,k,3)-.5)*.3+(rau(x/15,y/11,k+9)-.5)*.22,D=DAB[n%5],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),x|0,y|0))}})}
// Stamm mit Wurzelanlauf. o: h Höhe, w halbe Dicke, bieg, moos
function stamm(o,r,k){var ab=abend?C.rot:null;for(var y=-o.h;y<26;y++){var q=-y/o.h,w=o.w*(1-.3*q)+(y>-46?Math.pow((y+46)/46,2.2)*o.w*(o.glatt?.3:.62):0),m=(o.bieg||0)*q*q;if(y>4)w*=Math.max(0,1-(y-4)/22);
  for(var x=Math.floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,zack=y>2?hs(x>>3,k,3)*13:0;if(Math.abs(u)>1+(rau(y/7,u>0?1:9,k)-.5)*.12||y>(o.glatt?1+zack*.3:4+zack)+(1-Math.abs(u))*(o.glatt?3:8))continue;
   var f=rau((x-m)/w*4.6+rau(y/26,x/30,k+2)*1.6,y/(o.glatt?60:24),k+1),v=.56-u*.3+(f-.5)*(o.glatt?.2:.46)-Math.max(0,q-.7)*.5-(y>8?.1:0);if(!o.glatt&&f<.3)v-=.12;
   var mo=o.moos&&u<.5&&rau(x/10,y/16,k+5)+(y>-50?.22:0)-q*.5>.62;
   P(x,y,mo?T(C.moos,v+(hs(x>>1,y>>1,k)-.5)*.25,x,y):ab&&u<.1&&f>.42?T(ab,v-.14,x,y):T(r,v,x,y))}}}
// Astloch als Auge: Rindenwulst, dunkle Höhle, darin ein heller Rest Holz, der zur Lichtung schaut
function auge(x,y,w,r,wohin,muede){var h=w*(muede?.5:.78);for(var j=-Math.ceil(h+4);j<=h+4;j++)for(var i=-w-4;i<=w+4;i++){var q=i*i/w/w+j*j/h/h,e=i*i/(w+3.5)/(w+3.5)+j*j/(h+3)/(h+3);if(q<1)P(x+i,y+j,q>.62&&j<0?hex('0b0705'):j>h*.45?r[1]:hex('140c08'));else if(e<1)P(x+i,y+j,j<0||i<0?r[6]:r[2])}
 var px=x+Math.round(wohin*w*.36),n=w>6?3:2;kasten(px-1,y-1,n,n,r[r.length-3]);P(px-1,y-1,r[r.length-1])}
function mund(x,y,w,r){for(var i=-w;i<=w;i++){var d=Math.round(Math.cos(i/w*1.5)*-3+(hs(i>>1,y,3)*2));kasten(x+i,y+d,1,Math.abs(i)<w*.6?4:2,hex('140c08'));P(x+i,y+d-1,r[5])}}
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<5;i++){var s=i%2?1:-1,x=s*w*(.5+hs(k,i,1)*.5),l=w*(.7+hs(k,i,2)*.7);brett(x*.7,0,x+s*l,8+hs(k,i,3)*12,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.46})}}
var DEFS={
 eiche:function(k,o){var r=C.eiche,l=[C.laubA,C.laubB,C.laubA,C.laubC][k&3],h=150+hs(k,1,1)*30,bi=(hs(k,2,1)-.5)*30,i,B=[],F=[],t=-h-96;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*42+hs(k,i,4)*20,t+30-Math.sin(i/5*3.14)*44+hs(k,i,5)*18,46,38]);
  for(i=0;i<8;i++){var a=i*2.4+k;F.push([bi+Math.cos(a)*(40+hs(k,i,6)*52),t+Math.sin(a)*(26+hs(k,i,7)*26)-8,36+hs(k,i,8)*14,28+hs(k,i,9)*12])}
  krone(B,l,k,.4);wurzelfuss(r,30,k);stamm({h:h,w:29,bieg:bi,moos:1},r,k);ast(bi-8,-h+26,bi-82,-h-64,20,r,k);ast(bi+8,-h+20,bi+78,-h-72,18,r,k+1);ast(bi,-h+10,bi+8,-h-90,20,r,k+2);if(hs(k,3,1)<.6)ast(bi*.4+20,-h*.62,bi+74,-h*.8-14,11,r,k+4);
  F.sort(function(p,q){return p[1]-q[1]});krone(F,l,k+20,.6)},
 birke:function(k,o){var h=250,bi=(hs(k,1,1)-.5)*46,i,B=[],r=C.birke;for(i=0;i<5;i++)B.push([bi*(.6+i*.1)+(i%2?26:-24)+hs(k,i,2)*12,-h+80-i*26,28,20]);krone(B,C.birkenlaub,k,.36);
  for(var y=-h;y<14;y++){var q=-y/h,w=11*(1-.55*q)+(y>-20?(y+20)*.22:0),m=bi*q*q;if(y>4)w*=.8;for(var x=Math.floor(m-w);x<=m+w;x++){var u=(x+.5-m)/w;if(Math.abs(u)>1||y>6+hs(x>>2,k,2)*8)continue;var rz=rau(x/7+3,y/3.1,k+3),v=.78-u*.3+(rau(x/3,y/9,k)-.5)*.12;P(x,y,rz>.76||y>-26&&rau(x/4,y/9,k+4)>.4+(-y)/60?T(C.grau,.2+(rz-.7)*.4,x,y):abend&&u<0?T(C.rot,v+.06,x,y):T(r,v,x,y))}}
  [[-.5,-34,-26],[.62,30,-30],[.7,-26,-34],[.42,24,-22]].forEach(function(a,i){var Y=-h*Math.abs(a[0]),X=bi*a[0]*a[0];brett(X,Y,X+a[1],Y+a[2],5,C.grau,{w2:2,rund:1,k:k+i,v:.35})});
  B=[];for(i=0;i<9;i++)B.push([bi*(.55+i*.055)+(i%2?1:-1)*(14+hs(k,i,5)*24)*(1-i*.07),-h*.62-i*17+hs(k,i,6)*10,21+hs(k,i,7)*9,15+hs(k,i,8)*6]);krone(B,C.birkenlaub,k+9,.62);
  for(i=0;i<34;i++){var X=B[i%9][0]+(hs(k,i,11)-.5)*44,Y=B[i%9][1]+12+hs(k,i,12)*8,n=4+hs(k,i,13)*9;for(q=0;q<n;q+=2)kasten(X+(q>>2&1),Y+q,2,2,T(C.birkenlaub,.35+hs(i,q,3)*.35,i,q))}},
 tanne:function(k,o){var h=o.h||(300+hs(k,1,1)*50),n=Math.round(h/30),W=o.h?h*.26:72,l=C.tanne;for(var i=0;i<4&&!o.h;i++)brett((i-1.5)*6,-2,(i-1.5)*17,5+i%2*3,6,C.eiche,{rund:1,w2:2,k:i,v:.4});stamm({h:h*.4,w:o.h?5:9,glatt:1},C.eiche,k);for(i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*Math.pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=(hs(k,i,5)-.5)*8;
   for(var x=-Math.ceil(w);x<=w;x++){var u=x/w,a=Math.abs(u),z=Math.abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*Math.pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*Math.pow(a,1.25)*.86;
    for(var y=Math.floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+Math.abs(x)*.2,(y-Math.abs(x)*.55)/6,k+i)-.5)*.42+(un-y<4?.12:0);P(x+sx*(1-q),y,T(l,v,x,y))}}}},
 kiefer:function(k,o){var h=250,bi=(hs(k,1,1)-.5)*50,i,B=[];stamm({h:h,w:13,bieg:bi},C.kiefer,k);ast(bi*.6,-h*.72,bi-46,-h*.9,8,C.kiefer,k);ast(bi*.7,-h*.8,bi+50,-h-4,8,C.kiefer,k+1);
  for(i=0;i<7;i++)B.push([bi+(i-3)*21+(hs(k,i,2)-.5)*16,-h-18-Math.sin(i/6*3.14)*34+hs(k,i,3)*26,31,15]);B.push([bi-46,-h*.92,27,12],[bi+50,-h-4,27,12]);krone(B,C.tanne,k,.58)}};
function vorrat(art,v){var S=vorrat.S,n=art+v;return S[n]||(S[n]=bild(art==='eiche'?344:196,art==='eiche'?480:440,art==='eiche'?172:98,art==='eiche'?430:392,function(){DEFS[art](v+(art==='eiche'?0:3),{})},{um:2,schnee:7}))}

function dinge(b,H){var L=lage(b,H);return L.map(function(o){return o})}
function male(g,d){if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);var wo=d.x<900?1:d.x>1180?-1:0,k=d.v,t=H.t;
 if(d.art==='eiche'){var erste=!male.e;male.e=1;var zwei=!erste&&!male.z;if(zwei)male.z=1;
  return stelle(g,bild(344,500,172,372,function(){DEFS.eiche(k*4+(k%3),{});var r=C.eiche;auge(-11,-112,8,r,wo);auge(12,-116,7,r,wo,k%2);
   if(erste){mund(2,-93,9,r);var y=-76,i;for(i=0;i<17;i++){var x=-19+(i%5)*5+(Math.floor(i/5)%2)*22+(i>9?1:0),Y=y+Math.floor(i/10)*13;if(i%5===4)linie(x-20,Y+8,x-1,Y+2,r[8]);else{kasten(x,Y,2,10,hex('1a100a'));kasten(x+2,Y+1,1,9,r[8])}}text(t('kerbe1'),0,-49,1,hex('1a100a'));text(t('kerbe2'),0,-37,1,hex('1a100a'));text(t('kerbe3'),0,-25,1,hex('1a100a'))}
   else if(zwei){for(i=0;i<63;i++){var a=i/10,X=16*Math.pow(Math.sin(a),3),W=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);kasten(X*1.45,-62-W*1.45,2,2,r[8]);kasten(X*1.45-1,-63-W*1.45,2,2,hex('1a100a'))}text(t('herz1'),0,-76,1,hex('1a100a'));linie(3,-71,16,-73,hex('1a100a'),2);text(t('herz2'),0,-63,1,hex('1a100a'))}
   else{brett(20,-58,62,-74,6,C.holz,{rund:1,v:.6,k:3});klumpen(17,-57,10,14,C.eisen,{rau:.05,v:.6});kasten(8,-70,8,28,C.eisen[1])}},{um:2,schnee:7}))}
 if(d.art==='tanne')return stelle(g,bild(196,440,98,392,function(){DEFS.tanne(k%50+7,{})},{um:2,schnee:7}));
 if(d.art==='birke')return stelle(g,bild(196,440,98,392,function(){DEFS.birke(k%50+7,{});auge(0,-78,5,C.birke,wo);auge(-2,-124,4,C.birke,wo,1)},{um:2,schnee:6}));
 if(d.art==='jung')return stelle(g,bild(110,200,55,170,function(){DEFS.tanne(k%50,{h:130+k%30})},{um:2}));
 if(d.art==='fels')return stelle(g,bild(130,110,65,80,function(){klumpen(8,-14,42,28,C.stein,{k:k,moos:.7,unten:12});klumpen(-20,0,24,16,C.stein,{k:k+1,moos:.5,v:.56});klumpen(30,6,14,9,C.stein,{k:k+2});for(var i=0,x=-4,y=-34;i<30;i++){x+=hs(i,k,3)*2-.6;y+=1.2;P(x,y,C.stein[1]);P(x+1,y,C.stein[7])}auge(20,-20,5,C.stein,wo,1);auge(3,-21,5,C.stein,wo,1)},{um:2}));
 if(d.art==='stumpf')return stelle(g,bild(120,100,60,70,function(){stumpf(28,30,k);if(!male.s){male.s=1;brett(6,-32,34,-62,5,C.holz,{rund:1,v:.6,k:4});klumpen(5,-35,10,7,C.eisen,{rau:.05,v:.62,unten:-31})}else{brett(-12,-44,-12,-30,11,C.holz,{v:.6,rund:1,k:4});ring(-4,-38,3,3,C.holz[6],2);kasten(-16,-45,9,2,C.holz[1]);[[4,-33],[13,-30]].forEach(function(p){kasten(p[0],p[1],6,6,C.knochen[5]);kasten(p[0],p[1]+5,6,1,C.knochen[2]);P(p[0]+2,p[1]+2,UM);P(p[0]+4,p[1]+3,UM)})}},{um:2}));
 if(d.art==='riese')return riese(g,d);if(d.art==='sitz')return sitz(g)}
function stumpf(w,h,k){wurzelfuss(C.eiche,w*.9,k);for(var y=-h;y<14;y++)for(var x=-w-8;x<=w+8;x++){var q=(y+h)/(h+14),W=w+q*q*7,u=x/W;if(Math.abs(u)>1||y>10*Math.sqrt(1-u*u)+hs(x>>2,k,2)*4||y<-h+(1-Math.sqrt(1-u*u))*0)continue;var f=rau(u*6,y/20,k);P(x,y,rau(x/9,y/9,k+2)>.66?T(C.moos,.6-u*.3,x,y):T(C.eiche,.52-u*.3+(f-.5)*.5,x,y))}
 for(y=-10;y<=10;y++)for(x=-w;x<=w;x++){var e=Math.sqrt(x*x/w/w+y*y/100);if(e>1)continue;P(x,y-h,e>.88?C.eiche[3]:T(C.schnitt,.72+Math.sin(e*w*1.05+rau(x/6,y/4,k)*2)*.16-(Math.abs(Math.atan2(y*2.6,x)-1)<.07?.5:0),x,y))}}
// Der umgestürzte Riese: Wurzelteller mit Gesicht, Stamm zeigt aus der Karte hinaus
function riese(g,d){var B=bild(480,270,400,200,function(){var r=C.eiche,i,x,y;ast(-210,-66,-248,-142,17,r,3);ast(-246,-138,-232,-168,8,r,4);ast(-120,-70,-96,-124,12,r,5);
  for(y=-108;y<16;y++)for(x=-400;x<-16;x++){var q=-x/400,m=-46+q*8,w=46-q*13,u=(y-m)/w;if(Math.abs(u)>1)continue;var f=rau(x/26,u*5,3),v=.6-u*.36+(f-.5)*.42;P(x,y,u<-.25+rau(x/16,y/9,5)*.5&&rau(x/40,y/22,6)>.3?T(C.moos,v+(hs(x>>1,y>>1,3)-.5)*.2,x,y):f<.28?T(r,v-.18,x,y):T(r,v,x,y))}
  for(i=0;i<5;i++){x=-300+i*17;y=-22+hs(i,2,2)*12;klumpen(x,y,9,5,C.hut,{rau:.05,v:.62,unten:y+1,k:i});kasten(x-7,y+2,14,1,C.stiel[2])}
  for(i=0;i<26;i++){var a=i/26*6.283,l=52+hs(i,1,7)*30,X=6+Math.cos(a)*l*.52,Y=-56+Math.sin(a)*l*.98;if(Y>14)Y=14;brett(6+Math.cos(a)*14,-54+Math.sin(a)*26,X,Y,10,C.erde,{rund:1,w2:2,k:i,v:.62,rinde:1})}
  klumpen(6,-54,32,58,C.erde,{rau:.3,v:.44,korn:.5,unten:14,k:2});for(i=0;i<14;i++){a=i*2.4;klumpen(6+Math.cos(a)*22*hs(i,3,3),-54+Math.sin(a)*46*hs(i,4,3),3,2.5,C.stein,{k:i})}
  for(i=0;i<9;i++){a=i/9*6.283+.3;linie(6+Math.cos(a)*8,-54+Math.sin(a)*14,6+Math.cos(a+.5)*26,-54+Math.sin(a+.3)*46,C.kiefer[5],2)}
  auge(-4,-74,8,C.erde,1);auge(17,-73,7,C.erde,1);mund(7,-40,12,C.erde);
  },{um:2,schnee:7});
 // zwei leere Stiefel schauen unter dem Stamm hervor, daneben das Schild
 var F=bild(70,50,35,30,function(){for(var i=0;i<2;i++){var x=-11+i*23+0;klumpen(x+(i?2:-2),-13,7,9,C.leder,{rau:.04,v:.66,korn:.1,k:i});klumpen(x,-1,5,5,C.leder,{rau:.04,v:.5,korn:.1,k:i+3});kasten(x-5,-6,10,1,C.leder[1]);for(var j=0;j<6;j++)P(x-3+(j%3)*3+(i?2:-2),-17+(j/3|0)*5,C.eisen[6])}},{fuss:[26,6,2,2]});
 var T1=bild(150,60,75,44,function(){brett(-40,-14,-40,8,6,C.holz,{v:.4});brett(40,-12,40,8,6,C.holz,{v:.4,k:3});tafel(0,-40,136,30,2,.03,31);text(H.t('riese1'),0,-37,1,hex('1a0e08'),.03);text(H.t('riese2'),0,-23,1,hex('1a0e08'),.03)},{fuss:[60,5,3,8]});
 g.save();if(d.s>0)g.scale(-1,1);g.drawImage(B.c,-400,-200);g.restore();stelle(g,F,0,d.s*86,16);stelle(g,T1,0,d.s*182,46)}
// Hochsitz auf drei Beinen, das vierte liegt daneben. Darunter Kratzspuren bis obenhin
function sitz(g){var B=bild(250,340,125,300,function(){var r=C.holz,i;brett(-36,-196,-54,-6,9,r,{rund:1,k:1,v:.42});brett(44,-196,56,-12,9,r,{rund:1,k:2,v:.38});
  brett(-50,-70,52,-130,5,r,{k:5,v:.42});brett(52,-66,-44,-128,5,r,{k:6,v:.4});brett(-50,-190,-66,6,10,r,{rund:1,k:3,v:.6});brett(40,-190,44,-128,10,r,{rund:1,k:4,v:.6,zack:14});
  for(i=0;i<9;i++)if(i!==4)brett(-14,-14-i*20,18,-16-i*20+(i===6?9:0),4,r,{k:i+20,v:.7});brett(-14,4,-10,-192,5,r,{k:7,v:.55});brett(18,4,14,-192,5,r,{k:8,v:.55});
  for(i=0;i<8;i++)brett(-62+i*15,-262,-61+i*15,-194,14,r,{k:i+30,v:i%3?.42:.5,zack:3});kasten(-30,-252,60,26,hex('120b07'));brett(-34,-225,34,-224,6,r,{v:.7,k:41});
  for(i=0;i<6;i++){var y=-300+i*9;for(var x=-78+i*1;x<78;x+=9){var n=11+hs(x,i,3)*7;if(hs(x,i,4)>.05)brett(x+hs(x,i,5)*4,y-Math.abs(x)*0,x+hs(x,i,6)*5,y+n,8,C.seil,{v:.42+hs(x,i,7)*.3+(x<0?.08:0),k:x+i*9,zack:5})}}
  kasten(-70,-246,140,3,hex('1a100a'));tafel(0,-218,104,22,1,-.04,17);text(H.t('sitz'),0,-212,1,hex('1a0e08'),-.04);
  [[-58,-120],[-62,-60],[48,-170]].forEach(function(p,q){for(i=0;i<4;i++){linie(p[0]-5+i*4,p[1]-9,p[0]-8+i*4,p[1]+8,C.schnitt[5]);}})
  },{um:2,schnee:6}),L=bild(170,50,85,30,function(){brett(-74,-2,66,-14,11,C.holz,{rund:1,k:9,v:.62,zack:10});for(var i=0;i<4;i++)linie(-6+i*5,-14,-10+i*5,0,C.schnitt[5],1)},{fuss:[72,6,3,2]});
 stelle(g,B);stelle(g,L,0,74,22)}

// ── Boden ──
var GB=1040,GH=624,OY=192,hoch;
// Grobes aus einer Tabelle, Stützpunkt je 8 Feldpunkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return function(i,j){var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz(function(x,y){return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=Math.cos(w),s=Math.sin(w),m=Math.max(rx,ry)*1.4+2,j0=Math.round((y-m-OY)/2),i0=Math.round((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(C.see,.2+w*.32+(g>.7?.2:0)-Math.min(.12,n/900)+(n<16?.16:0)+(nacht&&w>.7?.2:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 Laub, 2 Moos, 3 Nadeln, 4 Gras, 5 Erde, 6 Schlamm, 7 Pflaster, 8 Pfütze, 9 Wasser
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n4=R2(330,170,4),n5=R2(150,64,5),n6=R2(22,14,6),nw=netz(H.nass),we=netz(function(x,y){return b.strasse?Math.abs(y-H.wegY(x)):999}),
  li=netz(function(x,y){var u=(x-1040)/720,v=(y-800)/330;return Math.sqrt(u*u+v*v)}),pf=netz(function(x,y){if(y<760)return Math.abs(x-L.pfad(y));return Math.min(Math.hypot(x-1040,y-760),Math.abs(y-(900+(x-1040)*-L.seite*.16+Math.sin(x/70)*16))+((x-1040)*-L.seite<0?200:0))});
 var PF=L.pf;
 var pu=netz(function(x,y){var m=9;PF.forEach(function(p){m=Math.min(m,Math.hypot((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,41)*.62))});return m});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*12+n3(i,j)*6+hs(i,j,4)*.9;
 for(n=0;n<1300;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*8,z()*.8-.4,(z()<.45?1:-1.2)*(1+z()*1.8),.2)}
 // Spuren: der Trupp vor uns ging hinein, etwas mit Tatzen ging hinaus, dazwischen wurde geschleift
 function schritt(ax,ay,bx,by,bogen,tatze){var l=Math.hypot(bx-ax,by-ay),w=Math.atan2(by-ay,bx-ax),m=l/(tatze?34:27)|0;for(var i=0;i<m;i++){var q=i/m,s=i%2?1:-1,x=ax+(bx-ax)*q-Math.sin(w)*(Math.sin(q*3.14)*bogen+s*9),y=ay+(by-ay)*q+Math.cos(w)*(Math.sin(q*3.14)*bogen+s*7);
   if(tatze){druck(x,y,8,6,w,6,1);for(var t=-1.5;t<2;t++)druck(x+Math.cos(w+t*.45)*13,y+Math.sin(w+t*.45)*10,2.6,2.2,w,6,0)}else{druck(x,y,8.5,4.8,w,4.6,1);druck(x-Math.cos(w)*11,y-Math.sin(w)*9,4.4,4,w,4.6,.7)}}}
 schritt(L.pfad(330),330,1010,740,20);schritt(L.pfad(300)+16,300,900,860,-40);schritt(1240,700,1500,1190,50);var sx=-L.seite;schritt(1040+sx*120,890,1040+sx*800,1000,-26,1);
 for(i=0;i<190;i++){q=i/190;x=1040+sx*(60+q*800);y=868+q*96+Math.sin(q*7)*20;druck(x,y-9,6,5,0,2,.3);druck(x,y+9,6,5,0,2,.3)}
 L.schleif=[1040+sx*860,964];
 var schnee=b.schnee,br=b.strasse===2?37:24;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nw(i,j),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=li(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,so=n5(i,j)+fr*.4,
   v=.53+d*.05+(n1(i,j)-.5)*.2+(n3(i,j)-.5)*.1-Math.max(0,Math.min(.17,(k-.8)*.22));if(!nacht&&k<1.5&&so>.66)v+=.085;
  if(nn>fr*18){ART[o]=9;c=wasserfarbe(x,y,nn);if(nn<fr*18+4)c=C.schlamm[1]}
  else{var p=pf(i,j)+fr*34,w=we(i,j)+fr*(b.strasse===2?10:20),m=n2(i,j)+fr*.5,gr=n4(i,j)*.5+n1(i,j)*.3+fr*.4+(1-Math.min(1.5,k))*.34;
   if(nn>-34+fr*40){art=6;c=T(C.schlamm,v+(nn+30)*-.004,x,y)}
   else if(w<br){if(b.strasse===2){art=7;var ze=Math.floor((y+hs(Math.floor(x/29),2,8)*3)/14),v1=(x+(ze&1)*15+hs(ze,3,8)*8),spa=Math.floor(v1/29),fx=v1-spa*29,fy=y+hs(Math.floor(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.07?T(C.erde,v-.1,x,y):fx<2||fy<2?C.moos[1+(h>.5)]:T(C.pflaster,v+.06+(hs(spa,ze,7)-.5)*.24+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;var ri=Math.abs(Math.abs(y-H.wegY(x))-11);c=T(C.erde,v+.1-(ri<4?.13:0)+(ri>4&&ri<7?.06:0),x,y)}}
   else if(pu(i,j)+fr*.4<1){art=8;q=rau(x/34,y/6,33);c=pu(i,j)+fr*.4>.9?C.schlamm[1]:T(C.himmel,.26+q*.3+(rau(x/80,y/26,35)-.5)*.5-(pu(i,j)>.74?.12:0),x,y);if(Math.abs(rau(x/13+y/60,y/44,34)-.5)<.035)c=C.himmel[1]}
   else if(pu(i,j)+fr*.9<1.3){art=6;c=T(C.schlamm,v,x,y)}
   else if(p<20||k<.34+fr*.5){art=5;c=T(C.erde,v+.03,x,y)}
   else if(m>.73){art=2;c=T(C.moos,v+(dr(x,y,7,5,36)-.5)*.36,x,y)}
   else if(gr>.6){art=4;c=T(C.gras,v+(dr(x,y,3.2,8,37)-.5)*.34-.03,x,y)}
   else if(n1(i,j)+fr*.6<.36){art=3;c=T(C.nadeln,v+(dr(x,y,9,3,38)-.5)*.3,x,y)}
   else if(m<.3){art=5;c=T(C.erde,v-.03,x,y)}
   else{art=1;c=T(C.laub,v+(dr(x,y,6,4,39)-.5)*.34-.08,x,y)}
   if(schnee&&art!==8&&n2(i,j)*.5+n1(i,j)*.3+fr*.5>(p<20||w<br?.56:.27)){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(p<20||w<br?.56:.27);c=T(C.schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1?.12:0)-(q<.035?.2:0),x,y);art=0}
   ART[o]=art}
  var a=o*4-(i*2);a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:function(x,y,a){x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:5}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<22000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.82:1.15);
 // Wurzeln: laufen von den Bäumen weg, tauchen unter und wieder auf, greifen über Pfad und Weg
 function wurzel(x,y,w,l,dick,quer){var a=w,k=x*7+y|0,N=[];for(var s=0;s<l;s++){a+=(rau(s/22,k,3)-.5)*(quer?.05:.13);x+=Math.cos(a);y+=Math.sin(a)*.72;var D=dick*(1-s/l*.82)*(rau(s/19,k,5)>.24?1:.3)*(quer?Math.min(1,s/24):1),t=artBei(x,y);if(t===9||t===8)break;if(D>1)N.push([x,y,D,s])}
  function rund(f,dx,dy,c){N.forEach(function(q){var r=q[2]*f,C1=typeof c==='function'?c(q[3]):c;for(var j=Math.ceil(-r);j<=r;j++){var m=Math.sqrt(r*r-j*j)|0;for(var i=-m;i<=m;i++)C1?P(q[0]+dx*q[2]+i,q[1]+dy*q[2]+j,C1):0}})}
  N.forEach(function(q){if(q[3]%2===0)for(var i=0;i<q[2]+2;i++)ton(q[0]+3,q[1]+q[2]+i,.84)});rund(1.05,0,.12,UM);rund(.84,0,.05,function(s){return C.eiche[2+(hs(s>>2,k,4)*2|0)]});rund(.62,-.12,-.16,function(s){return rau(s/13,k,6)>.62?C.moos[3]:C.eiche[4+(hs(s>>2,k,5)*1.6|0)]});rund(.24,-.2,-.42,function(s){return rau(s/13,k,6)>.62?C.moos[5]:C.eiche[6+(hs(s>>1,k,7)*1.6|0)]})}
 L.forEach(function(o){if(o.art!=='eiche'&&o.art!=='stumpf'&&o.art!=='birke')return;var n=o.art==='eiche'?7:4;if(o.zier!=null)n=o.y>320&&o.y<1200?3:0;for(var i=0;i<n;i++){var a=i/n*6.283+hs(o.x,i,3)*.7;if(o.zier!=null)a=o.y<400?1.1+i*.5:o.x<1040?-.4+i*.4:2.8+i*.4;wurzel(o.x+Math.cos(a)*(o.art==='eiche'?30:14),o.y+Math.sin(a)*12+2,a,(o.art==='eiche'?90:50)+hs(o.x,i,4)*90,o.art==='eiche'?6:3.6)}});
 for(i=0;i<9;i++){y=360+i*44;if(y>690)break;x=L.pfad(y);wurzel(x-(i%2?78:-78),y+z()*20,(i%2?0:3.14)+.25-z()*.5,120+z()*50,4.6,1)}
 if(b.strasse)for(i=0;i<7;i++){x=120+i*290+z()*90;if(x>560&&x<1500)continue;wurzel(x,H.wegY(x)-br-16,1.2+z()*.7,70+z()*30,4.6)}
 // Moospolster als kleine Kissen
 for(n=0;n<560;n++){x=z()*2080;y=OY+z()*1248;if(artBei(x,y)===2){q=4+z()*8;klumpen(x+1,y+2,q,q*.5,C.moos,{v:.2,korn:.1,k:n});klumpen(x,y,q,q*.55,C.moos,{v:.52+z()*.12,korn:.4,k:n})}}
 // Gras und Kraut
 for(n=0;n<9000;n++){x=z()*2080;y=OY+z()*1248;q=artBei(x,y);if(!(q===4||q===2&&z()<.12||q===1&&z()<.05||q===5&&z()<.05))continue;var f=C.gras,hb=3+z()*6;for(i=0;i<4;i++){var ne=(i-1.5)*.35;for(var s=0;s<hb;s++)P(x+i*1.6+ne*s*.6,y-s,f[Math.min(6,2+(s/hb*3|0)+(i&1))])}P(x+2,y+1,f[0]);P(x+4,y+1,f[0])}
 // Laub: jedes Blatt einzeln, vier Farben, Haufen an den Rändern
 var D=[.05,.8,.3,.24,.09,.16,.12,.1,.14,.02],F=['0011100,0111110,1222221,0111100','000110,001121,011210,112110,121100,010000','01010100,11111110,22222222,11111110,00101000','0110,1121,1211,1121,0110','00011,00121,01210,12110,11000','0110,1221,0110','0101010,1111111,0122210,0011100,0001000'].map(function(s){return s.split(',')});
 for(n=0;n<34000;n++){x=z()*2080|0;y=OY+z()*1244|0;q=artBei(x,y);var kd=li(x>>1,(y-OY)>>1),m=z(),fa=n4(x>>1,(y-OY)>>1)+z()*.55;if(m>D[q]*(kd>.9?1:.6))continue;var fr=fa<.5?C.laub:fa<.78?C.nadeln:fa<.94?C.laubC:C.birkenlaub,B=F[n%7],he=(fa>=.78?.36:.44)+z()*.34-(kd>.9?.06:0),fl=z()<.5;
  for(j=0;j<B.length;j++)for(i=0;i<B[j].length;i++){var bi=B[j][fl?B[j].length-1-i:i];if(bi>'0'){ton(x+i+1,y+j+1,.76);P(x+i,y+j,T(fr,he+(j<2?.07:-.04)-(bi>'1'?.16:0),x,y))}}}
 // Bucheckern, Zweige, Blümchen
 for(n=0;n<420;n++){x=z()*2080;y=OY+z()*1240;q=artBei(x,y);if(q>6)continue;if(n%3===0){var a1=z()*3.14,l1=8+z()*16;for(i=0;i<l1;i++){ton(x+Math.cos(a1)*i+1,y+Math.sin(a1)*i*.6+2,.7);P(x+Math.cos(a1)*i,y+Math.sin(a1)*i*.6,C.eiche[i%5?5:3]);P(x+Math.cos(a1)*i,y+Math.sin(a1)*i*.6+1,C.eiche[2])}}else if(q===4&&n%3===1){for(i=0;i<3;i++){var fx1=x+z()*22,fy1=y+z()*12;kasten(fx1-1,fy1,3,1,C.stiel[4]);kasten(fx1,fy1-1,1,3,C.stiel[4]);P(fx1,fy1,hex('d8a838'))}}else{ton(x+1,y+2,.7);ton(x+2,y+2,.7);kasten(x,y,3,2,C.hut[2]);P(x,y,C.hut[4]);kasten(x,y-1,2,1,C.hut[0])}}
 // Sonnenflecken, Tau bei Nacht
 if(!b.schnee)for(n=0;n<84;n++){x=z()*2080;y=300+z()*1000;var rx=14+z()*46,ry=rx*(.3+z()*.16);for(j=-ry*1.2;j<=ry*1.2;j+=1)for(i=-rx*1.2;i<=rx*1.2;i+=1){q=i*i/rx/rx+j*j/ry/ry;if(q<1+(rau((x+i)/9,(y+j)/6,61)-.5)*1.3)ton(x+i,y+j,nacht?1.16:abend?1.13:1.19)}}
 if(nacht)mond(Z.d,.54);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY);hoch=null}

// ── Ferne: Stämme im Dunst, drei Reihen tief ──
function ferne(g){start(b,H);var hoeh=230,s=b.seed%997,see=b.wasser===1;Z=puffer(0,0,1040,hoeh>>1);var D=abend?R('3a1d18 5c2c20 85442a b0643a d58a4e eeb06c f8d294'):R('33503f 4b6b52 688a68 8aa780 abc09b c9d6b6 e2e8d0'),Y,x,y,i,v;
 for(y=0;y<hoeh>>1;y++)for(x=0;x<1040;x++){Y=y*2;v=.66+(rau(x/90,y/30,s)-.5)*.24-Math.abs(Y-120)/420;if(!nacht&&((x+y*.7)%170<44+rau(x/60,1,s)*30))v+=.1;Z.d[y*1040+x]=T(D,v,x,y)}
 for(i=0;i<3;i++){var r=[abend?R('6b3524 7a3f29 89492f'):R('5f7c60 6b896a 789575'),abend?R('44201a 53281e 623123'):R('3b5644 46634c 527055'),abend?R('24120f 301814 3f2019'):R('1c2e24 253a2c 304735')][i],w=[3,6,10][i],ab=[13,27,52][i],un=[70,80,92][i];if(see)un-=26;
  for(x=-10;x<1050;x+=ab*(.5+hs(x,i,s))){var W=w*(.6+hs(x,i+4,s)*.7),bi=(hs(x,i+8,s)-.5)*14;if(i>1&&Math.abs(x*2-LA.pfad(200))<50)continue;for(y=0;y<un+4;y++){var m=x+bi*(1-y/un)*(1-y/un),W1=W/2+(y>un-6?(y-un+6)*.4:0);for(var q=Math.floor(m-W1);q<m+W1;q++)P(q,y,r[q<m-W1*.3?2:q>m+W1*.3?0:1])}
   if(i>1&&hs(x,9,s)<.45){y=un-34-(hs(x,3,s)*14|0);kasten(m-2,y,2,2,r[0]-0x050505);kasten(m+2,y,2,2,r[0]-0x050505);P(m-2,y,D[4]);P(m+2,y,D[4])}}
  // Laubdach oben, Unterholz unten
  for(x=0;x<1040;x++){var o=[26,20,12][i]+rau(x/22,i,s+3)*[20,22,18][i]+hs(x>>1,i,s)*4,u=un-6-rau(x/16,i,s+6)*[8,12,14][i]-hs(x>>1,i+3,s)*4;for(y=0;y<o;y++)P(x,y,r[rau(x/4,y/3,s+i)>.62?2:rau(x/9,y/6,s+i)>.5?1:0]);for(y=Math.floor(u);y<(see?un:hoeh>>1);y++)P(x,y,r[rau(x/4,y/3,s+i+9)>.66?2:rau(x/9,y/6,s+i)>.5?1:0])}}
 if(see)for(y=un-1;y<hoeh>>1;y++)for(x=0;x<1040;x++)P(x,y,wasserfarbe(x*2,y*2,(y-un)*3+8));
 if(nacht){var mx=LA.pfad(200)/2;for(y=0;y<30;y++)for(x=-15;x<16;x++)if(x*x+(y-15)*(y-15)<200)P(mx+x,y+22,rau(x/5+9,y/5,3)>.62?hex('d6dcc8'):hex('f4f6e4'))}
 if(nacht)mond(Z.d,.6);
 var c=H.leinwand(1040,hoeh>>1);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),1040,hoeh>>1),0,0);g.drawImage(c,0,0,2080,hoeh)}

// ── Pflanzen und Kleinigkeiten ──
function wedel(x,y,a,l,k,bend,gr){var X=x,Y=y,n=Math.round(l/1.5),i,s,j,L=[];for(i=0;i<n;i++){a+=bend/n*(.4+1.6*i/n);X+=Math.cos(a)*1.5;Y+=Math.sin(a)*1.5;L.push([X,Y,a])}
 for(i=0;i<n;i++){var q=i/n,A=L[i];if(i>3&&i%3===0){var w=gr*Math.min(1,.45+q*2.2)*Math.pow(1-q,.72)+1.5;for(s=-1;s<2;s+=2)for(j=1;j<=w;j++){var b1=A[2]+s*(1.12-j/w*.35),c=T(C.farn,(Math.sin(b1)<.1?.68:.46)+(1-j/w)*-.12+(hs(i,s,k)-.5)*.16,i,j),px=A[0]+Math.cos(b1)*j,py=A[1]+Math.sin(b1)*j+j*j/w*.16;P(px,py,c);if(j<w*.75)P(px,py+1,hell(c,.8))}}P(A[0],A[1],C.farn[5]);P(A[0],A[1]+1,C.farn[1])}}
function farn(gr,k,ph){for(var i=0;i<9;i++){var q=[0,8,1,7,2,6,3,5,4][i],d=q-4,a=-1.57+d*.27+(hs(q,k,1)-.5)*.16;wedel(d*.8,0,a,gr*(1.12-.05*Math.abs(d)-hs(q,k,3)*.16),k+q,d*.3+(d?0:.3)+(ph||0)*(.5+hs(q,k,2)),gr*.25)}}
function rankblatt(x,y,k){for(var i=-4;i<5;i++)for(var j=-3;j<4;j++)if(Math.abs(i)/4.4+Math.abs(j)/3.3<1.05+(hs(i,j,k)-.5)*.3)P(x+i,y+j,T(C.farn,.58-i*.03-j*.08+(j===0?.14:0)+(hs(k,1,1)-.5)*.2,i,j))}
function pilz(x,y,w,r,o){o=o||{};var h=o.h||w*1.1;brett(x,y-h,x,y,Math.max(2,w*.42),C.stiel,{v:.7,rund:1,k:x|0});klumpen(x,y-h,w,w*.72,r,{rau:.06,v:.62,korn:.08,unten:y-h+1});for(var i=-w+1;i<w;i++)P(x+i,y-h+2,C.stiel[1]);if(o.punkte)for(i=0;i<6;i++)kasten(x+(hs(i,x|0,3)-.5)*w*1.4,y-h-1-hs(i,x|0,4)*w*.5,w>8?2:1,w>8?2:1,C.stiel[4])}
function schaedel(x,y,k){klumpen(x,y-8,8,8,C.knochen,{rau:.06,v:.66,k:k});kasten(x-4,y-4,9,5,C.knochen[4]);kasten(x-5,y-9,4,4,UM);kasten(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,C.knochen,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(function(p){klumpen(p[0]-1,p[1]-1.4,2.2,2,C.knochen,{v:.75,rau:0});klumpen(p[0]+1,p[1]+1.4,2.2,2,C.knochen,{v:.6,rau:0})})}
function stiefel(x,y,k){for(var j=-30;j<0;j++)for(var i=-7;i<16;i++){var in1=j<-9?i>-7+(j+30)*.05&&i<6:i>-7&&i<15-Math.max(0,-j-5)*1.4;if(in1)P(x+i,y+j,T(C.leder,.62-i*.026+(rau(i/4,j/5,k)-.5)*.3-(j>-3?.4:0),x+i,j))}kasten(x-7,y-31,13,4,C.leder[5]);kasten(x-5,y-30,9,2,UM);for(j=0;j<4;j++)linie(x,y-24+j*4,x+5,y-22+j*4,C.seil[4])}
var K={
 // immer da
 schild:[186,140,function(){var t=H.t;brett(-3,-92,2,8,9,C.eiche,{rund:1,k:3,rinde:1});tafel(0,-104,156,64,2,-.05,5);text(t('schild1'),0,-98,2,hex('1a0e08'),-.05);
   // darunter stand einmal etwas anderes: Farbe drüber, Tropfen, dann das neue Wort
   for(var y=-1;y<28;y++)for(var x=-62;x<63;x++)if(rau(x/9,y/6,4)>.12+Math.max(0,Math.abs(x)-56)*.12&&y>rau(x/7,2,5)*3&&y<24+rau(x/6,2,6)*4)P(x,y-71-x*.05,T(C.stoff,.55+(rau(x/12,y/2,8)-.5)*.4,x,y));[-46,-17,18,51].forEach(function(x,i){kasten(x,-46-x*.05,3,7+i*5%9,C.stoff[2])});
   text(t('schild2'),0,-66,2,C.stiel[4],-.05)},[14,5]],
 stiefel:[130,60,function(){stiefel(-24,2,3);linie(-10,-22,2,-15,C.seil[4]);kasten(-8,-22,64,28,C.knochen[4]);kasten(-8,5,64,1,C.knochen[1]);text(H.t('stiefel1'),24,-19,1,UM);text(H.t('stiefel2'),24,-7,1,UM)},[22,5]],
 essbar:[140,70,function(){pilz(-26,0,14,C.pilz,{punkte:1,h:20});pilz(-8,3,6,C.pilz,{punkte:1,h:8});klumpen(-22,-31,5,4,C.stiel,{v:.3,rau:.2});brett(26,-24,26,4,4,C.holz,{k:2});tafel(26,-34,62,26,2,.05,9);text(H.t('pilz1'),26,-32,1,hex('1a0e08'),.05);text(H.t('pilz2'),26,-20,1,hex('1a0e08'),.05)},[24,5]],
 grab:[110,70,function(){klumpen(6,4,26,8,C.erde,{k:3,v:.6,korn:.5});brett(0,-40,2,4,6,C.holz,{k:2,zack:4});tafel(0,-33,80,15,1,-.06,8);text(H.t('grab1'),0,-30,1,hex('1a0e08'),-.06);klumpen(20,1,5,4,C.knochen,{v:.4,rau:.1,unten:3});kasten(16,-1,9,1,UM)},[28,7]],
 haufen:[60,40,function(){klumpen(0,-3,15,7,C.leder,{k:2,v:.5,korn:.3});klumpen(-1,-9,10,6,C.leder,{k:3,v:.56,korn:.3});klumpen(1,-14,5,4,C.leder,{k:4,v:.62});kasten(4,-9,8,6,hex('d8a838'));kasten(6,-7,4,2,C.leder[1]);P(4,-9,hex('fbe39a'));ring(-7,-6,2.5,2,hex('f0c850'));kasten(-2,-3,5,2,C.stiel[4])},[17,5]],
 riss:[130,60,function(){// Bärenfalle: zugeschnappt, nur ein Hosenbein drin
   klumpen(0,-3,22,8,C.eisen,{rau:.04,v:.4});klumpen(0,-4,18,5,C.erde,{rau:.05,v:.3});for(var i=0;i<9;i++){var x=-17+i*4;linie(x,-9,x+1,-15,C.eisen[6],1);P(x+1,-16,C.eisen[7])}brett(-9,-34,-3,-6,13,C.blau,{v:.6,zack:7,k:3});linie(20,-2,32,4,C.eisen[4],2);brett(42,-10,42,4,4,C.holz,{k:3});tafel(42,-20,50,15,1,.04,3);text(H.t('falle'),42,-17,1,hex('1a0e08'),.04)},[26,6]],
 schuesseln:[110,56,function(){for(var i=0;i<9;i++){var a=i/9*6.283;klumpen(-22+Math.cos(a)*17,-2+Math.sin(a)*8,5,4,C.stein,{k:i})}klumpen(-22,-3,12,5,C.glut,{korn:.6,v:.4});brett(-30,-5,-14,-1,4,C.glut,{rund:1,v:.3});brett(-16,-7,-28,0,4,C.glut,{rund:1,v:.35,k:2});[[10,-1,11],[29,2,8],[43,3,5]].forEach(function(p,i){klumpen(p[0],p[1]-p[2]*.4,p[2],p[2]*.55,C.holz,{rau:.03,v:.55,oben:p[1]-p[2]*.45});for(var x=-p[2]+1;x<p[2];x++)for(var y=-2;y<2;y++)if(x*x/p[2]/p[2]+y*y/5<1)P(p[0]+x,p[1]-p[2]*.45+y,i<2?C.hut[4-(y>0)]:C.holz[1])});linie(5,-8,-1,-15,C.holz[6],2)},[48,8]],
 // wechselnd
 beeren:[120,70,function(k){for(var i=0;i<7;i++){var a=-2.9+i*.45,l=30+hs(i,k,2)*16,X=0,Y=0;for(var s=0;s<l;s++){a+=(a>-1.57?.022:-.022);X+=Math.cos(a)*1.3;Y+=Math.sin(a)*1.1;kasten(X,Y,2,2,C.stoff[1]);if(s%7===3){rankblatt(X+(s%2?5:-5),Y-2,s+i);rankblatt(X,Y-6,s+i+9)}if(s%13===9){klumpen(X,Y+4,2.6,2.6,s%2?C.beere:C.pilz,{rau:.1,v:.55})}}}},[40,6]],
 ameisen:[90,60,function(){for(var y=-34;y<6;y++)for(var x=-34;x<35;x++){var w=30*Math.pow((y+36)/40,.7);if(Math.abs(x)<w+hs(x,y>>1,3)*3)P(x,y,T(C.nadeln,.55-x/w*.24+(hs(x>>1,y,4)-.5)*.6,x,y))}for(var i=0;i<20;i++)linie(-24+hs(i,1,5)*48,-20+hs(i,2,5)*22,-20+hs(i,1,5)*48,-18+hs(i,2,5)*22,C.hut[4]);klumpen(8,-31,6,4,C.eisen,{v:.6,rau:.03,oben:-34});linie(8,-36,8,-32,C.eisen[6],2)},[36,8]],
 schaedel:[60,40,function(k){schaedel(0,0,k);klumpen(-12,1,5,3,C.moos,{k:k});knochen(9,2,25,-3)},[16,5]],
 rippen:[90,50,function(){for(var i=0;i<6;i++){var x=-26+i*10;for(var a=0;a<1.9;a+=.05)kasten(x+Math.sin(a)*8,-Math.sin(a*1.5+.2)*(24-Math.abs(i-2.5)*3),2,2,T(C.knochen,.85-a*.25,i,a*9|0))}brett(-34,1,36,-1,4,C.knochen,{v:.5,rund:1})},[36,6]],
 geweih:[80,50,function(){[-1,1].forEach(function(s){var q=[[4,-6],[16,-16],[24,-32],[22,-40]];for(var i=0;i<3;i++)brett(s*q[i][0],q[i][1],s*q[i+1][0],q[i+1][1],4-i*.6,C.hut,{rund:1,v:.66});brett(s*15,-15,s*28,-17,3,C.hut,{rund:1,v:.7});brett(s*21,-26,s*33,-31,3,C.hut,{rund:1,v:.7})});klumpen(0,-3,6,7,C.knochen,{v:.66,rau:.08});kasten(-3,-5,2,2,UM);kasten(2,-5,2,2,UM)},[20,5]],
 pfeile:[60,50,function(){[[-9,0,-18,-28],[2,3,0,-28],[12,1,20,-24]].forEach(function(p,i){linie(p[0],p[1],p[2],p[3],C.holz[5]);linie(p[0]+1,p[1],p[2]+1,p[3],C.holz[3]);for(var j=0;j<4;j++){var c=i===1?C.stoff[4]:C.stiel[3];kasten(p[2]-2,p[3]+j*2,2,1,c);kasten(p[2]+2,p[3]+j*2,2,1,c)}})},[14,4]],
 hutab:[70,40,function(){klumpen(0,-3,20,6,C.stoff,{rau:.06,v:.45});klumpen(-1,-10,11,9,C.stoff,{rau:.08,v:.6,unten:-3});kasten(-11,-7,21,3,C.leder[1]);linie(8,-10,19,-24,C.stiel[4],2);linie(9,-10,21,-20,C.stiel[2])},[21,5]],
 spaten:[100,56,function(){klumpen(-14,0,20,8,C.schlamm,{v:.12,rau:.12,korn:.1});for(var i=0;i<9;i++)klumpen(12+hs(i,1,3)*24,-1-hs(i,2,3)*9,6,4,C.erde,{k:i,korn:.4,v:.6});brett(26,-8,34,-38,4,C.holz,{rund:1,v:.6});kasten(29,-41,12,4,C.holz[5]);klumpen(25,-6,6,8,C.eisen,{rau:.04,v:.6,unten:-1})},[38,8]],
 beutel:[60,36,function(){klumpen(0,-6,11,8,C.hut,{rau:.12,v:.5});klumpen(-9,-10,4,3,C.hut,{v:.6});linie(-8,-7,-5,-12,C.stoff[4],2);[[14,1],[19,-2],[22,3],[11,4]].forEach(function(p){kasten(p[0],p[1],4,3,hex('c89a30'));kasten(p[0],p[1],3,1,hex('fbe39a'))})},[16,4]],
 stamm:[150,60,function(k){brett(-56,-9,54,-5,24,C.eiche,{rund:1,rinde:1,k:k,v:.52,zack:9});for(var x=-52;x<50;x++)for(var y=-22;y<-10+rau(x/9,1,k)*8;y++)if(Z.d[(y-Z.y)*Z.b+x-Z.x]&&rau(x/14,2,k)>.4)P(x,y,T(C.moos,.62+(hs(x>>1,y>>1,2)-.5)*.3,x,y));for(y=-11;y<12;y++)for(x=-7;x<8;x++)if(x*x/42+y*y/118<1)P(55+x,-5+y,T(C.schnitt,.6+Math.sin(Math.sqrt(x*x*2.6+y*y)*1.3)*.2,x,y));for(var i=0;i<4;i++){klumpen(-30+i*9,-2+i%2*4,6,3,C.hut,{rau:.04,v:.66,unten:-2+i%2*4+1})}},[60,8]],
 nest:[60,36,function(){for(var i=0;i<60;i++){var a=i*1.7,r=11+hs(i,1,2)*5;linie(Math.cos(a)*r,-4+Math.sin(a)*r*.42,Math.cos(a+.7)*r,-4+Math.sin(a+.7)*r*.42,C.seil[1+i%4])}klumpen(0,-4,10,4,C.leder,{v:.1,rau:0});[-4,4].forEach(function(x){klumpen(x,-5,3.4,4,C.himmel,{rau:0,v:.85,korn:.05})});klumpen(20,2,4,3,C.himmel,{rau:.3,v:.8,oben:1})},[18,4]],
 stapel:[110,60,function(){for(var j=0;j<3;j++)for(var i=0;i<5-j;i++){var x=-30+i*15+j*7.5,y=-5-j*11;for(var v=-7;v<7;v++)for(var u=-8;u<8;u++){var q=Math.sqrt(u*u/58+v*v/44);if(q<1)P(x+u,y+v,q>.8?C.eiche[4]:T(C.schnitt,.62+Math.sin(q*13)*.16-u*.012,x+u,y+v))}}},[42,7]],
 laterne:[50,50,function(){kasten(-7,-22,14,20,C.eisen[2]);kasten(-5,-19,10,14,nacht||abend?hex('ffd27a'):C.himmel[3]);if(nacht||abend)kasten(-2,-14,4,8,hex('fff3c8'));else linie(-4,-17,3,-9,C.himmel[6]);kasten(-1,-19,1,14,C.eisen[1]);kasten(-9,-25,18,3,C.eisen[4]);kasten(-8,-3,16,3,C.eisen[3]);ring(0,-29,5,4,C.eisen[4])},[13,4]],
 flasche:[50,30,function(){klumpen(-3,-4,10,5,C.farn,{rau:.03,v:.56,korn:.05});kasten(6,-6,8,4,C.farn[3]);kasten(14,-6,2,4,C.hut[4]);linie(-9,-6,0,-7,C.farn[7])},[14,4]],
 rad:[110,64,function(){ring(0,-20,25,22,C.holz[5],3);ring(1,-19,24,21,C.holz[2],2);for(var i=0;i<8;i++)if(i!==2&&i!==5){var a=i*.785+.3;linie(0,-20,Math.cos(a)*23,-20+Math.sin(a)*20,C.holz[4],3)}klumpen(0,-20,5,5,C.holz,{rau:.02,v:.7});klumpen(-18,1,10,4,C.moos,{k:3})},[26,6]],
 schwert:[60,50,function(){brett(0,-34,3,2,5,C.eisen,{v:.7});kasten(-9,-37,19,4,hex('a87e30'));kasten(-9,-37,19,1,hex('e8c468'));kasten(-2,-48,4,11,C.leder[3]);klumpen(0,-49,3.4,3,C.seil,{rau:0,v:.8});klumpen(4,3,12,4,C.moos,{k:2});for(var i=0;i<16;i++)P(-1+Math.sin(i)*4,-30+i*2,C.farn[5])},[13,4]],
 seilrest:[70,36,function(){for(var i=0;i<130;i++){var a=i/130*13,r=15-i*.05;kasten(Math.cos(a)*r,-4+Math.sin(a)*r*.42-(i>>5),3,2,C.seil[(i>>1)%3+2])}linie(14,-3,30,3,C.seil[3],2);for(i=0;i<4;i++)linie(30,3,34,i*2,C.seil[5])},[20,5]],
 zapfen:[50,26,function(k){for(var n=0;n<4;n++){var x=-14+n*9,y=hs(n,k,2)*5-2;klumpen(x,y-2,5,3.4,C.kiefer,{rau:.1,v:.5});for(var i=0;i<6;i++)P(x-4+i*1.6,y-3+(i&1)*2,C.kiefer[7])}},[19,4]],
 hase:[70,50,function(){// Erdloch, davor ein Fußabtreter aus Rinde
   klumpen(0,-8,24,13,C.moos,{k:3,v:.5,korn:.3});klumpen(1,-4,12,8,C.schlamm,{v:0,rau:.08,korn:0});kasten(-11,5,24,5,C.hut[2]);for(var i=0;i<11;i++)kasten(-10+i*2,5,1,5,C.hut[3+i%2])},[25,6]],
 veil:[60,30,function(k){for(var i=0;i<9;i++){var x=-18+hs(i,k,1)*36,y=-hs(i,k,2)*10;klumpen(x,y+2,4,2.6,C.farn,{k:i,v:.5});kasten(x-1,y-4,3,1,C.beere[4]);kasten(x,y-5,1,3,C.beere[4]);P(x,y-4,hex('f0c850'))}},[20,4]],
 brille:[90,50,function(){// Wegstein: die Richtung stimmt, die Entfernung nicht
   klumpen(0,-16,18,22,C.stein,{k:5,v:.6,rau:.08,unten:4,moos:.25});text(H.t('stein1'),0,-24,1,C.stein[0],0,C.stein[8]);text(H.t('stein2'),0,-13,1,C.stein[0],0,C.stein[8])},[20,5]]};
var STETS=['stiefel','essbar','grab','haufen','riss','schuesseln'],WECHSEL=['beeren','ameisen','schaedel','rippen','geweih','pfeile','hutab','spaten','beutel','stamm','nest','stapel','laterne','flasche','rad','schwert','seilrest','zapfen','hase','veil','brille'];
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+8,e[0]>>1,e[1]-8,function(){e[2](k)},{fuss:e[3],schnee:3}))}
function pilzring(g,p,k){var B=bild(110,70,55,46,function(){for(var i=0;i<13;i++){var a=i/13*6.283-1.57;if(i===4||i===9)continue;pilz(Math.cos(a)*36,Math.sin(a)*17,5+hs(i,k,2)*3,nacht?C.leucht:k%2?C.pilz:C.hut,{punkte:k%2,h:5+hs(i,k,3)*5})}klumpen(0,3,5,2,C.erde,{v:.7})},{leuchtet:1});stelle(g,B)}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:Math.round(x),y:Math.round(y),male:function(g){stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 function platz(n,k,m){for(var t=0;t<60;t++){var x=260+z()*1560,y=420+z()*770;if(!L.trocken(x,y,50)||L.nah(x,y,16)||Math.hypot((x-1040)/250,(y-808)/96)<1||!frei(L,x,y,62)||L.pf.some(function(q){return Math.hypot(q[0]-x,(q[1]-y)*2)<q[2]+44})||A.some(function(q){return Math.hypot(q.x-x,(q.y-y)*1.4)<(m||86)})||L.pilze.some(function(q){return Math.hypot(q.x-x,q.y-y)<84}))continue;setze(n,x,y,k,k<0);return}}
 // das Schild: hinten am Pfad, hinter der Kampffläche
 var sx=L.sx;setze('schild',sx,L.sy)
 L.pilze.forEach(function(p,k){A.push({x:p.x,y:p.y,male:function(g){pilzring(g,p,k)}})});
 STETS.forEach(function(n){platz(n,0,100)});
 // vorne zuerst nah an der Mitte: zwei Fundstücke, die man in jedem Kampf sieht
 for(i=0;i<12&&Wa.length;i++){n=Wa.splice(Math.floor(z()*Wa.length),1)[0];platz(n,Math.floor(z()*3),92)}
 for(i=0;i<8;i++)platz(['zapfen','veil','beeren'][i%3],1+i,80);
 // Farn und Gestrüpp: dicht am Rand, wo es nicht stört
 for(i=0;i<34&&A.length<58;i++){var s=i%4,x=s<2?(s?1885+z()*150:45+z()*150):120+z()*1840,y=s<2?430+z()*840:s===2?360+z()*22:1222+z()*66;if(!L.trocken(x,y,16)||L.nah(x,y,20)||Math.abs(x-L.pfad(y))<56&&y<400||A.some(function(q){return q.n==='schild'&&Math.abs(q.x-x)<100&&Math.abs(q.y-y)<60})||L.some(function(o){return o.art==='riese'&&Math.abs(o.y-y)<90&&(x-o.x)*o.s>-90||o.art==='sitz'&&Math.abs(o.x-x)<150&&y<420}))continue;
  if(i%7===5)setze('beeren',x,y,i%3);else setze(farnbild(i%4),x,y,0,z()<.5)}
 return A}
function farnbild(k){var S=vorrat.S,n='farn'+k;return S[n]||(S[n]=bild(130,90,65,74,function(){farn(44+k*5,k*31,0)},{fuss:[30,7]}))}

// ── Vordergrund: Farn, Ranken, ein bemooster Stamm, der unten den Blick rahmt ──
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3;function an(B,x,y,f){stelle(g,B,f,Math.round(x),Math.round(y))}
 var B=bild(2080,150,0,0,function(){for(x=0;x<2080;x++){var o=108-rau(x/60,1,b.seed%91)*46-rau(x/11,2,3)*14-hs(x>>1,1,4)*5;if(see)o+=26;for(y=Math.max(20,Math.floor(o));y<150;y++){var v=.42-(y-o)/110+(rau(x/7,y/5,8)-.5)*.5;P(x,y,see?T(C.schlamm,v,x,y):rau(x/34,y/20,9)>.5?T(C.moos,v,x,y):T(C.laub,v-.06,x,y))}}},{ohneSchnee:0});g.drawImage(B.c,0,V);
 var F=[0,1,2].map(function(k){return bild(210,160,105,140,function(){farn(84+k*9,k*17+5,0)},{um:2})});
 var log=bild(420,110,210,84,function(){brett(-196,-30,188,-22,54,C.eiche,{rund:1,rinde:1,k:4,v:.5,zack:16});for(var x=-190;x<184;x++)for(var y=-58;y<-34+rau(x/15,1,4)*20;y++)if(Z.d[(y-Z.y)*Z.b+x-Z.x]&&rau(x/40,2,7)>.32)P(x,y,T(C.moos,.6+(rau(x/3,y/3,2)-.5)*.5,x,y));auge(-52,-22,10,C.eiche,0);auge(-20,-21,9,C.eiche,0,1);for(var i=0;i<6;i++)pilz(70+i*15,-44+hs(i,1,2)*8,6+hs(i,2,2)*5,C.hut,{})},{um:2,schnee:8});
 var ra=bild(180,120,90,104,function(){for(var i=0;i<6;i++){var a=-2.8+i*.46,X=0,Y=0;for(var s=0;s<74;s++){a+=a>-1.57?.02:-.02;X+=Math.cos(a)*1.4;Y+=Math.sin(a)*1.3;kasten(X,Y,3,3,C.stoff[1]);P(X,Y,C.stoff[3]);if(s%9===4){rankblatt(X+(s%2?6:-6),Y-1,s+i);rankblatt(X+(s%2?3:-3),Y-7,s+i+7)}if(s%17===12)klumpen(X,Y+7,4,4,s%2?C.beere:C.pilz,{rau:.12,v:.55})}}},{um:2});
 var sch=bild(190,90,95,80,function(){brett(-50,-40,-48,8,9,C.holz,{k:4,v:.42});brett(50,-38,48,8,9,C.holz,{k:5,v:.42});tafel(0,-72,172,42,2,.02,12);text(H.t('vorn1'),0,-66,2,hex('1a0e08'),.02)},{um:2});
 if(see){for(i=0;i<150;i++){x=z()*2080;var h=40+z()*70,Q=C.gras;g.fillStyle='#17100b';for(n=0;n<h;n+=2)g.fillRect(Math.round(x+n*n*.0016)-1,V+148-n,5,3);for(n=0;n<h;n+=2){H.R(g,x+n*n*.0016,V+148-n,3,2,n/h>.6?'#748d47':'#4c662c')}if(i%4===0)H.R(g,x+h*h*.0016-1,V+138-h,5,15,'#4a2d1b')}return}
 var lx=420+z()*1240;an(log,lx,V+126,z()<.5);var sx=lx+(lx>1040?-1:1)*(360+z()*140);an(sch,sx,V+118);
 for(x=-10;x<2100;x+=62+z()*74){n=z();if(Math.abs(x-sx)<130){an(F[n*3|0],x,V+178,n<.3);continue}if(Math.abs(x-lx)<200){an(F[n*3|0],x,V+186,n<.5);continue}if(n<.7)an(F[n*4|0],x,V+140+z()*24,z()<.5);else an(ra,x,V+142,z()<.5)}
 for(i=0;i<9;i++){x=z()*2080;var pb=bild(40,46,20,38,function(){pilz(0,0,9+i%3*2,i%2?C.pilz:C.hut,{punkte:i%2,h:16})},{});an(pb,x,V+134)}}

// ── Bewegtes: Blätter fallen, Farn wippt, Lichtflecken wandern, nachts steigen Sporen auf. Nur drei Teile und nah der Mitte: mehr sprengt die Grenze von 0,3 ms je Bild ──
function leben(){var L=LA,z=H.zufall(7),A=[],i,F=['laubC','birkenlaub','laub'];
 function ort(m){for(var t=0;t<50;t++){var x=700+z()*700,y=560+z()*440;if(L.trocken(x,y,60)&&frei(L,x,y,60)&&!A.some(function(q){return Math.hypot(q.x-x,q.y-y)<m}))return[Math.round(x),Math.round(y)]}return[1000,700]}
 for(i=0;i<1;i++)(function(i){var p=ort(240),f=C[F[i%3]],n=13;A.push({x:p[0]-18,y:p[1]-66,b:36,h:72,n:n,fps:9,pause:2+i*1.3,vorn:true,male:function(g,k){function blatt(x,y,w){var q=[[0,0,6,3],[1,-1,3,5],[0,0,5,2],[-1,-1,4,4]][w&3];H.R(g,x-1,y+q[1]-1,q[2]+2,q[3]+2,'#2a1a0e');H.R(g,x,y+q[1],q[2],q[3],css(f[5]));H.R(g,x,y+q[1],q[2],1,css(f[7]))}blatt(15,66,0);if(k)blatt(15+Math.sin(k*.75)*13*(1-k/n),2+k*64/n,k)}})})(i);
 for(i=0;i<2&&A.length<2;i++)(function(i){var x=i?1868:212,y=560+z()*420;if(!L.trocken(x,y,20)||L.nah(x,y,30))return;A.push({x:Math.round(x)-40,y:Math.round(y)-40,b:80,h:46,n:4,fps:4,pause:1.5+i,male:function(g,k){g.drawImage(bild(80,46,40,40,function(){farn(29,i*9+40,[0,.13,.02,-.1][k])},{fuss:[20,5]}).c,0,0)}})})(i);
 if(!nacht)for(i=0;i<1;i++){var p=ort(300);A.push({x:p[0]-42,y:p[1]-17,b:84,h:34,n:10,fps:2.5,male:function(g,k){var a=k/10*6.283;g.fillStyle=abend?'rgba(255,190,120,.13)':'rgba(255,244,190,.14)';[[30,14,19,6],[52,21,15,5],[44,8,8,3]].forEach(function(q,j){for(var y=-q[3];y<=q[3];y+=2){var w=Math.sqrt(1-y*y/q[3]/q[3])*q[2]*(1+Math.sin(a+j)*.12);g.fillRect(Math.round((q[0]+Math.cos(a+j)*5-w)/2)*2,q[1]+y+Math.round(Math.sin(a)*2)*1,Math.round(w)*2,2)}})}})}
 else L.pilze.slice(0,1).forEach(function(p,i){A.push({x:p.x-36,y:p.y-56,b:72,h:56,n:12,fps:5,hell:true,male:function(g,k){for(var j=0;j<7;j++){var q=((k/12+hs(j,i,3))%1);H.R(g,8+hs(j,i,4)*54+Math.sin(q*6+j)*4,52-q*48,q<.7?2:1,q<.7?2:1,q<.8?'#a8f0d8':'#4c8c80')}}})});
 return A}
function css(c){return'rgb('+(c&255)+','+(c>>8&255)+','+(c>>16&255)+')'}

// ── Licht ──
function licht(b){if(b.zeit==='tag')return{};if(b.zeit==='abend')return{farbe:[1,.84,.72]};
 var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b));return{farbe:b.schnee?[.42,.5,.68]:[.5,.62,.9],quellen:L.pilze.map(function(p){return{x:p.x,y:p.y-4,r:135,farbe:[.1,.6,.55],kraft:.85}})}}
var LA=null;
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};male.e=male.z=male.s=0;LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'wald2',dinge:dinge,ferne:function(g,b1,H1){start(b1,H1);ferne(g)},boden:function(g){boden(g)},male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
