// WAS DIE DATEI TUT: Kampfkarte „Grasland“ (KF2, KAMPFKARTEN_FAHRPLAN.md): eine Wiese, so friedlich, dass man misstrauisch wird. Blumeninseln, Bach mit Trittsteinen, alte Linde, Heu mit Speer, sechs auffällig rechteckige Beete.
// Gemalt wie wald2.js: Punktpuffer Z, Farben als Reihen dunkel → hell, Licht von links oben, dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, die auch der Kampfkern benutzt; die Tageszeit darf daran nichts ändern. L.zo = Flecken, die für eine kleine Geschichte frei bleiben.
//  · boden: neun Bodenarten in 2er-Punkten, darüber Halme von hinten nach vorn und Blumen im feinsten Punkt; in der Mitte ruhiger, damit die Kämpfer vorgehen.
//  · Hohes (über 45 Punkte) ist entweder ein Hindernis oder steht hinter der Kampffläche. STETS liegt immer da, aus WECHSEL je Fundort etwa die Hälfte.
(function(){'use strict';
var H,b,Z,hs,rau,abend=false,nacht=false;

// ── Farben ──
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 wiese:R('1f3c15 2c511d 3b6826 4b7d30 5d923c 72a64a 8ab95d a5cb77'),
 hoch:R('2b3a14 3d4e1c 536526 6c7c33 869343 a0a958 babd72 d2cf90'),
 klee:R('16331a 204a23 2d612f 3e783a 528d47 69a157 83b76e'),
 mahd:R('444f1f 59682a 707f37 889647 a0aa5a b7bc70 cccb8a'),
 satt:R('123414 1a4a1b 256224 347b2e 48943b 62ab4c 80c063'),
 erde:R('2a1e15 38291d 483626 594431 6a533c 7b6249 8d7358 9f8569'),
 schlamm:R('241c13 32281b 42351f 524328 64533a 786648'),
 see:R('17343c 1f4650 2b5a66 3a707c 4f8893 6ca2aa 92bfc3 c0dfdd'),
 stein:R('22231f 353731 4a4d45 60645a 777b70 8e9286 a5a89b bcbfb2 d2d4c8'),
 pflaster:R('2b2923 3d3a32 504c42 645f53 787265 8c8678 a09a8b b4ae9f'),
 eiche:R('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),
 rot:R('2a150d 45271a 643b27 835235 a26c45 bd8756 d2a16d e4ba87 f2d3a4'),
 linde:R('16290e 213a13 2f4f1b 406625 547e31 6b9640 86ad54 a3c36d c0d88c'),
 pappel:R('14230f 1e3416 2b471f 3a5b2a 4b7037 608647 7a9c5b 96b173 b3c58f'),
 busch:R('10210f 193116 25441f 335829 446d35 588343 709955 8bae6b a7c284'),
 moos:R('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352'),
 stroh:R('4a3414 654a1d 836428 a28036 bd9b48 d3b45f e4ca7d f1de9f'),
 holz:R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 grau:R('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 knochen:R('51452f 7a6a4b a08f6b bfae88 d8caa6 eadfc2 f7f0dc'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 ton:R('4a2114 6b321d 8c4729 ab6038 c57c4e da9b6c'),
 mohn:R('5a0f0c 8e1a12 bf2a1a dd4327 f06a48'),
 korn:R('1c2a6b 2a409a 3f5fc4 6485de 94aef0'),
 weiss:R('8f8f80 bdbcab dfddcd f2f0e4 ffffff'),
 gelb:R('8a5c10 b98117 dea524 f2c73c fbe577'),
 lila:R('3d2458 5a3680 7b50a4 9d73c2 c09edb'),
 wolle:R('7d7565 9f9786 beb7a5 d8d2c1 ebe6d8 f8f5ea'),
 stoff:R('3a1512 5a201a 7c2f25 9b4433 b65e48 cd7f66'),
 seil:R('33261a 4e3c28 6d563a 8c7250 aa8f69 c6ac86'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd')};
var UM=hex('17100b'),TINTE=hex('1a0e08'),BLUETE=['mohn','korn','weiss','gelb','lila'];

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
// Abendgold: Licht wärmer, Schatten bleiben
function gold(d){for(var i=0,c,r,g,l;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;r=r+g*.17;d[i]=(255<<24|l*.92<<16|g<<8|(r>255?255:r))>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 if(nacht)mond(d,.42);if(abend)gold(d);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// ── Schrift: Pixelschrift als harte Punkte, k = Größe eines Schriftpunkts, schief = Steigung ──
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach(function(r,y){for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=Math.round(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=Math.round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kasten(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=Math.round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kasten(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||C.holz,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(function(q){kasten(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}

// ── Wo alles steht (reine Rechnung) ──
function klemm(v){return v<0?0:v>1?1:v}
function lage(b,H){var r=H.zufall(1),L=[],w=b.wald|0,f=b.fels|0,i,x,y,s=b.wasser===4?-1:b.wasser===2?1:r()<.5?-1:1,p1=r()*6,Fb=[];L.s=s;      // s: auf dieser Seite läuft der Bach
 L.bach=function(y){return 1040+s*((H.lauf&&H.lauf.fluss?5e3:520)+klemm((y-200)/800)*330+Math.max(0,y-1000)*.42)+Math.sin(y/88+p1)*34+Math.sin(y/37+p1*2)*8};
 L.bw=function(y){return 17+Math.min(13,Math.max(0,(y-180)/50))+Math.sin(y/53+p1)*4};
 function nah(x,y,m){return H.lauf?!H.lauf.frei(x,y,m):b.strasse&&Math.abs(y-H.wegY(x))<(b.strasse===2?40:26)+m}
 function trocken(x,y,m){return H.nass(x,y)<-m&&Math.abs(x-L.bach(y))>L.bw(y)+m*.7}
 var gx=Math.round(1040+s*(70+r()*230)),um=r()<.5?-1:1,ufer=b.wasser===1,ty=ufer?378:345;L.gx=gx;
 // Pfad vom Tor zur Mitte: alle gehen außen herum
 L.pfad=function(y){return gx+(1040-gx)*klemm((y-400)/330)+Math.sin(y/70+p1)*12*klemm((y-400)/90)+um*98*Math.exp(-Math.pow((y-ty+7)/46,2))};
 L.steg=722;L.quer=function(x){return 800+(L.steg-800)*klemm((x-1040)*s/690)+Math.sin(x/60+p1)*9};
 // Flecken für die kleinen Geschichten
 var zo=L.zo=[];function fleck(n,x,y,bx,by){var q={n:n,x:Math.round(x),y:Math.round(y),bx:bx,by:by};zo.push(q);return L[n]=q}
 fleck('beet',1040+s*(230+r()*170),1078+r()*24,250,76);fleck('maulwurf',1040-s*(560+r()*70),672+r()*40,150,46);fleck('picknick',1040+s*(455+r()*40),562+r()*34,104,56);
 fleck('joch',1040-s*(330+r()*90),928+r()*20,78,44);fleck('mahd',1040-s*(470+r()*120),1150+r()*20,80,54);fleck('stein',L.bach(L.steg),L.steg,80,50);
 L.spur=function(x){var q=Math.max(0,(L.joch.x-x)*s/620);return L.joch.y+q*q*88+Math.sin(x/120)*8*q};
 function frei0(x,y,R,hoch){if(L.length>=14||x<222+R||x>1858-R||y<382||y>1208||x>630-R&&x<1450+R&&y>640-R&&y<970+R||nah(x,y,R+16)||y-R<866&&y+R>736||!trocken(x,y,R+16))return false;
  if(Math.abs(x-L.pfad(y))<R+40&&y<740||(L.joch.x-x)*s>0&&Math.abs(y-L.spur(x))<R+34||(L.mahd.x-x)*s>0&&Math.abs(y-L.mahd.y)<R+30)return false;
  if(zo.some(function(q){return Math.abs(q.x-x)<q.bx+R&&Math.abs(q.y-y)<q.by+R||hoch&&Math.abs(q.x-x)<q.bx+hoch*.6&&q.y<y&&q.y>y-hoch}))return false;if(hoch>150&&Math.abs(x-gx)<200&&y<700)return false;
  return!L.some(function(q){return Math.hypot(q.x-x,q.y-y)<q.r+R+94||(hoch>150||q.mh>300)&&Math.abs(q.x-x)<130&&Math.abs(q.y-y)<230})}
 function platz(art,n,R,ys,hoch,o){var nr=0;for(var i=0;i<n;i++)for(var t=0;t<70;t++){var x=Math.round(250+r()*1580),y=Math.round(ys[0]+r()*(ys[1]-ys[0]));if(!frei0(x,y,R,hoch))continue;rein(art,x,y,R,o,nr++);
   if(o.reihe){var k=x<1040?1:-1;for(var j=0;j<2;j++,k=-k){y+=Math.round((r()-.5)*16);if(frei0(x+k*178,y,R,hoch)){rein(art,x+k*178,y,R,o,nr++);break}}}break}}
 function rein(art,x,y,R,o,nr){L.push({art:art,x:x,y:y,r:R,hp:9999,mb:o.mb,mh:o.mh,nr:nr,v:Math.floor(r()*1e5)})}
 rein('linde',Math.round(1040-s*(270+r()*300)),Math.round(512+r()*66),38,{mb:480,mh:580},0);var li=L[0];
 platz('heu',2,42,[440,1180],110,{mb:230,mh:210});platz('scheuche',1,18,[900,1170],0,{mb:170,mh:190});platz('mauer',1,40,[430,1180],40,{mb:200,mh:120,reihe:1});platz('hecke',w>1?2:1,40,[430,1190],70,{mb:210,mh:170,reihe:1});
 platz('apfel',w,20,[420,640],250,{mb:250,mh:360});platz('fels',f,30,[440,1180],40,{mb:150,mh:130});platz('hocke',3,22,[440,1190],60,{mb:110,mh:130});
 // hinter der Kampffläche: Tor ohne Zaun, Schild, Grab mit Bank, Bienenkörbe. Fb = verstellte Stücke
 Fb.push([gx-118,gx+118],[li.x-205,li.x+205],[L.bach(330)-66,L.bach(330)+66]);L.forEach(function(q){var m={apfel:104,heu:92,hecke:80}[q.art];if(m&&q.y<(q.art==='apfel'?640:500))Fb.push([q.x-m,q.x+m])});
 L.push({art:'tor',x:gx,y:ty,mb:240,mh:190,v:1});
 [['schild',88],['grab',112],['bienen',104]].forEach(function(q){for(var t=0;t<120;t++){var x=Math.round(130+r()*1820),y=ufer?379:q[0]==='schild'?368:356;if(Fb.some(function(f,i){return(i<3||t<80||q[1]>88)&&x+q[1]>f[0]&&x-q[1]<f[1]})||!trocken(x,y,14)||Math.abs(x-L.bach(y))<q[1]+34||H.nass(x+q[1],y)>-14||H.nass(x-q[1],y)>-14)continue;Fb.push([x-q[1],x+q[1]]);L[q[0]]=1;return L.push({art:q[0],x:x,y:y,mb:300,mh:200,v:2})}});
 // Hecken, Pappeln und Obstbäume am Rand
 function zier(art,x,y){L.push({art:art,x:Math.round(x),y:Math.round(y),zier:Math.floor(r()*3),flip:r()<.5,mb:art==='busch'?170:art==='pappel'?150:250,mh:art==='busch'?150:360})}
 if(!ufer)for(x=-20+r()*60;x<2110;x+=96+r()*70){y=226+r()*22;i=r();if(Math.abs(x-L.pfad(y))<70||!trocken(x,y,40)||r()<.4)continue;zier(i<.12+w*.13?'pappel':i<.2+w*.2?'apfel':'busch',x,y)}
 for(i=-1;i<2;i+=2)for(y=430+r()*70;y<1290;y+=120+r()*90){x=r()*76-8;x=i<0?x:2080-x;if(r()<.3||!trocken(x,y,40)||nah(x,y,50)||i===-s&&(Math.abs(y-L.spur(x)-30)<76||Math.abs(y-L.mahd.y-30)<84))continue;zier(y>640&&r()<w*.16?'apfel':'busch',x,y)}
 L.lager=[];[[L.picknick.x-s*190,L.picknick.y+20]].concat([0,1,2,3,4,5,6,7,8].map(function(){return[280+r()*1520,430+r()*750]})).forEach(function(q){if(L.lager.length<4&&!zo.some(function(p){return p!==L.picknick&&Math.abs(p.x-q[0])<p.bx+70&&Math.abs(p.y-q[1])<p.by+40})&&trocken(q[0],q[1],70)&&!nah(q[0],q[1],50)&&frei(L,q[0],q[1],90)&&!L.lager.some(function(p){return Math.hypot(p[0]-q[0],p[1]-q[1])<330}))L.lager.push([q[0],q[1],58+r()*20,27+r()*8])});
 L.nah=nah;L.trocken=trocken;return L}
// false: Punkt liegt auf, dicht an oder hinter einem großen Ding
var MASSE={linde:[200,440],heu:[88,122],scheuche:[56,130],mauer:[84,56],hecke:[84,84],apfel:[100,270],fels:[50,44],hocke:[34,62],busch:[70,80],pappel:[40,200]};
function frei(L,x,y,m){return!L.some(function(o){var q=MASSE[o.art];if(!q)return Math.abs(o.x-x)<110&&y<o.y+16;return Math.hypot(o.x-x,o.y-y)<m||Math.abs(o.x-x)<q[0]&&y<o.y&&y>o.y-q[1]})}

// ── Laub, Stämme, Stroh, Blumen ──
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
function ast(ax,ay,bx,by,w,r,k){brett(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<5;i++){var s=i%2?1:-1,x=s*w*(.5+hs(k,i,1)*.5),l=w*(.7+hs(k,i,2)*.7);brett(x*.7,0,x+s*l,8+hs(k,i,3)*12,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.46})}}
// Strohhaufen: form(q) = halbe Breite bei Höhe q (0 unten, 1 oben)
function stroh(h,form,k,v0){for(var y=-h-6;y<9;y++){var q=klemm(-y/h),w=form(q);for(var x=Math.floor(-w-6);x<=w+6;x++){var u=x/w,fr=hs(x>>1,y>>2,k)*7-3;if(Math.abs(x)>w+fr||y>3+hs(x>>1,2,k)*5-Math.abs(u)*4||y<-h+hs(x>>1,4,k)*6)continue;
 P(x,y,T(C.stroh,v0-u*.24+q*.1+(rau((x+y*u*.5)/2.2,(y-x*u*.12)/11,k)-.5)*.5-(rau(x/22,y/13,k+3)<.3?.12:0)-(y>-7?.16:0),x,y))}}
 for(var i=0;i<h*1.3;i++){q=hs(i,k,5);w=form(q)*(hs(i,k,6)*2-1);var l=5+hs(i,k,7)*9;linie(w,-q*h,w+(w<0?-1:1)*l*.5,-q*h+l*.8,C.stroh[3+(hs(i,k,8)*5|0)])}}
function halme(x,y,n,h,r,k){for(var i=0;i<n;i++){var X=x+(i-n/2)*2.4,l=h*(.6+hs(i,k,1)*.5),ne=(hs(i,k,2)-.5)*.7;for(var s=0;s<l;s++)P(X+ne*s*s/l,y-s,r[Math.min(r.length-1,1+(s/l*4|0)+(i&1))])}}
// Blüte als kleines Pixelbild: c Farbreihe, g Größe 0–2 (Boden) oder 3 (Vordergrund)
function bluete(x,y,art,g){var c=C[BLUETE[art]],f;x=Math.round(x);y=Math.round(y);
 if(g===3){f=[[0,-6],[5,-3],[5,3],[0,5],[-5,3],[-5,-3]];f.forEach(function(q,i){klumpen(x+q[0],y+q[1],art===0?6:4,art===0?5:3.6,c,{rau:.12,v:.74-i*.05,korn:.2,k:i})});klumpen(x,y,3,3,art===2||art===4?C.gelb:art===0?C.leder:c,{rau:.05,v:art===0?.1:.6});return}
 if(art===0){kasten(x-1-g,y,3+2*g,2+(g>1),c[2]);kasten(x-g,y-1-(g>1),2+g*2,2,c[3]);P(x-g,y-1-(g>1),c[4]);P(x,y,UM)}
 else if(art===2){kasten(x-2,y,5,1,c[3]);kasten(x,y-2,1,5,c[3]);if(g){kasten(x-1,y-1,3,3,c[2]);P(x-1,y-1,c[4]);P(x+1,y-1,c[4])}P(x,y,C.gelb[2])}
 else if(art===4){for(f=0;f<3+g;f++){kasten(x+(f&1),y-f*2,2,2,c[1+(f&1)]);P(x+(f&1),y-f*2,c[3])}}
 else{kasten(x-1,y,3,1+(g>0),c[2]);kasten(x-1,y-1,3,1,c[3]);P(x,y-2,c[art===3?4:3]);if(art===1){P(x-2,y-1,c[2]);P(x+2,y-1,c[2]);P(x,y,c[0])}}}
var ZIER={
 // Buschkante: Weißdorn und Heckenrosen
 busch:function(k){var B=[],i;for(i=0;i<5;i++)B.push([(i-2)*23+hs(k,i,1)*8,-26-Math.sin((i+.5)/5*3.14)*24+hs(k,i,2)*10,25,20]);for(i=0;i<4;i++)B.push([(i-1.5)*30,-14,24,15]);krone(B,C.busch,k,.56);
  for(i=0;i<16;i++){var q=B[i%9],x=q[0]+(hs(i,k,3)-.6)*q[2]*1.3,y=q[1]+(hs(i,k,4)-.6)*q[3]*1.3;kasten(x-1,y,4,2,C[k%3===1?'mohn':'weiss'][2]);kasten(x,y-1,2,1,C[k%3===1?'mohn':'weiss'][3])}halme(-40,4,12,14,C.wiese,k);halme(30,5,14,16,C.hoch,k+1)},
 pappel:function(k){var B=[],i;stamm({h:52,w:6,glatt:1},C.grau,k);for(i=0;i<12;i++){var q=i/11,w=6+Math.sin(Math.pow(1-q,.75)*2.9)*18;B.push([(hs(k,i,1)-.5)*7,-40-q*132,w,17])}B.sort(function(a,c){return a[1]-c[1]});krone(B,C.pappel,k,.56);halme(-14,4,12,14,C.wiese,k)},
 apfel:function(k){var B=[],i,h=88;for(i=0;i<5;i++)B.push([(i-2)*32,-h-30-Math.sin(i/4*3.14)*26,34,28]);krone(B,C.linde,k,.36);wurzelfuss(C.grau,15,k);stamm({h:h,w:13,bieg:10-k%3*9,moos:1},C.grau,k);ast(0,-h+14,-44,-h-40,10,C.grau,k);ast(4,-h+10,44,-h-46,10,C.grau,k+1);B=[];
  for(i=0;i<7;i++){var a=i*2.4+k;B.push([Math.cos(a)*(26+hs(k,i,3)*36),-h-54+Math.sin(a)*32,30+hs(k,i,4)*8,24])}B.sort(function(a,c){return a[1]-c[1]});krone(B,C.linde,k+5,.56);for(i=0;i<15;i++){var q=B[i%7];klumpen(q[0]+(hs(i,k,5)-.5)*40,q[1]+(hs(i,k,6)-.3)*26,3.6,3.6,C.mohn,{rau:.04,v:.62,korn:.05,k:i})}[[-24,4],[15,8],[30,2]].forEach(function(p){klumpen(p[0],p[1],3.4,3.2,C.mohn,{rau:.04,v:.5,k:2})})}};
var MZ={busch:[160,120,80,100],pappel:[90,220,45,204],apfel:[230,270,115,240]};
function vorrat(art,v){var S=vorrat.S,n=art+v,m=MZ[art];return S[n]||(S[n]=bild(m[0],m[1],m[2],m[3],function(){ZIER[art](v+b.seed%5*3)},{um:2,schnee:7}))}
function schild(x,y,w,z,k,s,f){tafel(x,y,w,z.length*(k>1?22:12)+6,z.length>1&&k<2?2:z.length,s,w);z.forEach(function(q,i){text(q,x,y+(k>1?5+i*24:4+i*12),k,f&&f[i]||TINTE,s)})}

function dinge(b,H){return lage(b,H)}
function male(g,d){if(d.zier!=null)return stelle(g,vorrat(d.art,d.zier),d.flip);var t=H.t,m=GROSS[d.art];stelle(g,bild(m[0],m[1],m[2],m[3],function(){m[4](d,d.v,t)},{um:2,schnee:7}))}
var GROSS={
 linde:[460,540,230,490,function(d,k,t){var r=C.eiche,l=C.linde,B=[],F=[],i,a,h=176;
  for(i=0;i<7;i++)B.push([(i-3)*52+hs(k,i,1)*14,-h-52-Math.sin(i/6*3.14)*52+hs(k,i,2)*18,54,46]);krone(B,l,k,.36);
  wurzelfuss(r,40,k);wurzelfuss(r,34,k+7);stamm({h:h,w:35,moos:1},r,k);ast(-12,-h+30,-112,-h-58,24,r,k);ast(12,-h+26,108,-h-66,22,r,k+1);ast(0,-h+14,6,-h-110,26,r,k+2);ast(-26,-h+34,-150,-h-4,15,r,k+3);
  // Schaukel, noch warm: Helm auf dem Brett
  linie(-128,-h-6,-134,-30,C.seil[4],2);linie(-96,-h+2,-101,-27,C.seil[4],2);brett(-142,-29,-92,-25,7,C.holz,{v:.66,k:4});klumpen(-117,-36,12,10,C.eisen,{rau:.03,v:.6,unten:-32});kasten(-129,-33,25,3,C.eisen[2]);linie(-117,-46,-117,-38,C.mohn[2],3);
  for(i=0;i<11;i++){a=i*2.4+k;F.push([Math.cos(a)*(50+hs(k,i,3)*82),-h-112+Math.sin(a)*(44+hs(k,i,4)*34),46+hs(k,i,5)*16,37+hs(k,i,6)*12])}F.sort(function(p,q){return p[1]-q[1]});krone(F,l,k+20,.58);
  for(i=0;i<120;i++){a=F[i%11];var x=a[0]+(hs(i,k,7)-.5)*a[2]*1.7,y=a[1]+(hs(i,k,8)-.3)*a[3]*1.3;if(hs(i,k,9)<.6){kasten(x,y,3,2,C.gelb[4]);P(x+1,y+2,l[2])}}
  schild(0,-104,60,[t('linde1'),t('linde2')],1,-.05);kasten(-26,-100,2,2,C.eisen[6]);kasten(24,-103,2,2,C.eisen[6]);
  // drei Paar Sandalen in der Reihe, wartend
  for(i=0;i<3;i++)for(a=0;a<2;a++){x=50+i*27+a*10;y=10+(i&1)*2;klumpen(x,y,4,6,C.leder,{rau:.04,v:.62,korn:.05,k:i});linie(x-3,y-1,x+3,y-2,C.seil[5]);P(x,y-4,C.seil[4])}
  halme(-60,14,14,15,C.wiese,k);halme(-20,18,10,11,C.wiese,k+2)}],
 heu:[210,180,96,150,function(d,k,t){stroh(118,function(q){return 80*Math.pow(1-Math.pow(q,2.1),.6)+4},k,.56);brett(0,-140,0,-108,6,C.holz,{rund:1,v:.6});
  if(!d.nr){brett(22,-60,84,-128,5,C.holz,{rund:1,v:.66,k:3});for(var i=0;i<16;i++)linie(84+i*.68,-129-i*.75-0,84+i*.68+(8-i*.5),-129-i*.75+(8-i*.5)*.9,C.eisen[5+(i&1)]),linie(84+i*.68,-129-i*.75,84+i*.68-(8-i*.5),-129-i*.75-(8-i*.5)*.9,C.eisen[7]);
   for(i=0;i<22;i++)kasten(74-i*.2,-114+i,Math.max(1,12-Math.abs(i-8)*.7+hs(i,k,2)*4),1,C.mohn[1+(i%7>3)]);halme(22,-54,7,12,C.stroh,3);brett(-38,-26,-38,8,5,C.holz,{v:.5});schild(-38,-36,64,[t('heu1'),t('heu2')],1,.04)}
  else{brett(-52,6,-28,-98,4,C.holz,{rund:1,v:.62});[-6,0,6].forEach(function(q){linie(-28+q,-98+q*.2,-25+q,-118+q*.2,C.eisen[5],2)});linie(-34,-99,-21,-96,C.eisen[4],2)}}],
 hocke:[90,100,45,82,function(d,k){stroh(62,function(q){return q<.6?27-q*24:12+(q-.6)*46},k,.58);for(var i=-13;i<14;i++)kasten(i,-39+Math.round(Math.sqrt(170-i*i)*.25),1,4,C.seil[2+(i>>1&1)+(i<0?1:0)]);for(i=0;i<22;i++){var x=-22+i*2.1;linie(x*.7,-58,x,-68-hs(i,k,1)*8,C.stroh[5+(i&1)],2)}}],
 scheuche:[150,170,75,146,function(d,k,t){brett(0,-128,1,8,8,C.grau,{rund:1,v:.5,zack:4});brett(-58,-84,58,-90,7,C.grau,{rund:1,v:.56,k:2,zack:5});
  for(var y=-90;y<-32;y++){var w=y<-72?52-(y+90)*.4:21+(y+72)*.12;for(var x=-w;x<=w;x++){if(y>-42&&hs(x>>2,1,k)*12>-y-30+3)continue;if(Math.abs(x)>w-hs(y>>1,x>0?1:2,k)*4)continue;var fl=rau(x/9,y/8,k)>.72;P(x,y,T(fl?C.ton:C.stoff,.56-x/w*.2+(rau(x/3,y/12,k+1)-.5)*.35-(y>-74&&y<-70?.15:0),x,y))}}
  [-1,1].forEach(function(s){for(var i=0;i<14;i++)linie(s*50,-86,s*(56+hs(i,s+2,k)*14),-98+i*2.2,C.stroh[3+i%4])});halme(-2,-30,12,-0+9,C.stroh,2);for(x=-16;x<17;x+=2)linie(x,-34,x+(hs(x,4,k)-.5)*6,-24+hs(x,3,k)*5,C.stroh[4+(x&3)]);
  klumpen(0,-106,15,16,C.seil,{rau:.05,v:.66,korn:.25,k:3});for(x=-9;x<10;x+=2)P(x,-97+Math.abs(x)*-.2,UM);kasten(-9,-97,19,1,C.leder[1]);[-6,5].forEach(function(x){linie(x-2,-108,x+2,-104,UM,2);linie(x+2,-108,x-2,-104,UM,2)});
  klumpen(0,-116,18,14,C.eisen,{rau:.03,v:.6,unten:-112});kasten(-19,-113,38,3,C.eisen[2]);kasten(-19,-113,38,1,C.eisen[6]);kasten(-1,-113,3,12,C.eisen[4]);klumpen(7,-122,4,3,C.eisen,{v:.1,rau:.1});
  [[-9,-72,-34,-94],[11,-60,38,-76]].forEach(function(p,i){linie(p[0],p[1],p[2],p[3],C.holz[6],2);for(var j=0;j<4;j++)kasten(p[2]-2+j*(i?-2:2),p[3]-3+j*(i?1:2),2,7,C[i?'mohn':'weiss'][3])});
  linie(-14,-84,-20,-58,C.seil[4]);linie(14,-84,20,-58,C.seil[4]);schild(0,-59,72,[t('scheuche1'),t('scheuche2')],1,.03);halme(-14,8,12,14,C.wiese,k)}],
 mauer:[190,100,95,76,function(d,k){for(var j=0;j<5;j++){var x=-84+hs(j,k,1)*9+(j>2?(k&1?0:26)+j*3:0),e=84-hs(j,k,2)*9-(j>2?(k&1?34:0)+j*3:0);if(j===4){x+=16;e-=26}while(x<e){var w=11+hs(x|0,j,k)*13;klumpen(x+w/2,-6-j*12+hs(x|0,j,3)*2,w/2+1,7.6,C.stein,{rau:.14,v:.52+(hs(x|0,j,4)-.5)*.2,k:x|0,moos:j>2?.5:.12});x+=w}}
  [[-88,5],[80,7],[-60,9],[42,10]].forEach(function(p,i){klumpen(p[0],p[1],8+i,5,C.stein,{k:i+k,moos:.3})});halme(-50,10,12,14,C.wiese,k);halme(66,9,10,17,C.hoch,k);halme(8,9,8,9,C.wiese,k);for(j=0;j<4;j++)bluete(-46+j*31,-1+hs(j,k,7)*7,j%2?0:3,1)}],
 hecke:[190,140,95,116,function(d,k){var B=[],i;for(i=0;i<7;i++)B.push([(i-3)*24,-34-hs(k,i,1)*22-Math.sin((i+.5)/7*3.14)*14,25,24]);for(i=0;i<6;i++)B.push([(i-2.5)*27,-16-hs(k,i,2)*6,25,17]);krone(B,C.busch,k,.56);
  for(i=0;i<34;i++){var q=B[i%13],x=q[0]+(hs(i,k,3)-.6)*q[2]*1.4,y=q[1]+(hs(i,k,4)-.6)*q[3]*1.3,c=C[d.nr%2?'weiss':'mohn'];kasten(x-2,y,5,3,c[2]);kasten(x-1,y-1,3,2,c[3]);P(x,y,C.gelb[3])}
  // jemand war schneller drin als draußen: ein Handschuh
  if(!d.nr){klumpen(30,-30,5,6,C.leder,{rau:.08,v:.7});[-4,-1,2,5].forEach(function(q,i){kasten(29+q,-42+(i%3),2,8,C.leder[5])});kasten(25,-26,10,3,C.leder[2])}halme(-66,6,14,15,C.wiese,k);halme(52,7,14,18,C.hoch,k+2)}],
 apfel:[230,300,115,260,function(d,k){ZIER.apfel(k%40);brett(38,4,20,-98,4,C.holz,{v:.6});brett(54,6,35,-100,4,C.holz,{v:.5,k:2});for(var i=0;i<6;i++)if(i!==3)brett(36-i*3.1,-8-i*16,53-i*3.1,-7-i*16,3,C.holz,{v:.7,k:i})}],
 fels:[130,110,65,80,function(d,k){klumpen(6,-15,42,29,C.stein,{k:k,moos:.55,unten:12});klumpen(-22,0,22,15,C.stein,{k:k+1,moos:.4,v:.56});for(var i=0,x=2,y=-36;i<26;i++){x+=hs(i,k,3)*2-.7;y+=1.2;P(x,y,C.stein[1]);P(x+1,y,C.stein[7])}halme(-40,14,12,14,C.wiese,k);halme(30,14,12,17,C.hoch,k);bluete(-10,12,2,1);bluete(2,14,2,1)}],
 // Ein Tor ohne Zaun. Der Pfad geht außen herum
 tor:[220,160,110,136,function(d,k,t){[-72,72].forEach(function(x,i){brett(x,-88,x,8,14,C.grau,{rund:1,v:.56,k:i,zack:5});kasten(x-6,-91,12,3,C.grau[6]);halme(x-14,8,12,15,C.wiese,i)});for(var i=0;i<4;i++)brett(-64,-72+i*18,66,-70+i*18,7,C.holz,{v:.62-i*.03,k:i,zack:3});brett(-60,-16,60,-70,6,C.holz,{v:.56,k:8});kasten(-68,-70,14,4,C.eisen[3]);kasten(-68,-22,14,4,C.eisen[3]);kasten(58,-48,12,8,C.eisen[4]);kasten(62,-45,3,3,UM);schild(0,-60,96,[t('tor1'),t('tor2')],1,-.03)}],
 schild:[190,140,95,116,function(d,k,t){brett(-46,-96,-46,8,8,C.holz,{v:.46});brett(46,-96,46,8,8,C.holz,{v:.4,k:3});schild(0,-104,164,[t('schild1'),t('schild2'),t('schild3')],2,-.03,[TINTE,TINTE,C.mohn[1]]);halme(-60,8,14,18,C.hoch,2);halme(34,8,12,14,C.wiese,3);bluete(-40,4,0,2);bluete(54,3,2,1)}],
 // Grabstein, daneben die Bank mit der besten Aussicht. Ein Stück davon fehlt
 grab:[240,120,120,92,function(d,k,t){for(var y=-70;y<4;y++)for(var x=-34;x<35;x++){if(y<-46&&x*x/1190+(y+46)*(y+46)/600>1)continue;P(x-58,y,x<-30||y<-66?C.stein[7]:rau(x/12,y/9,k)>.7?T(C.moos,.6-x*.006,x,y):T(C.stein,.62-x*.005+(rau(x/5,y/4,3)-.5)*.2,x,y))}text(t('grab1'),-58,-54,1,C.stein[0],0,C.stein[8]);text(t('grab2'),-58,-41,1,C.stein[0],0,C.stein[8]);text(t('grab3'),-58,-28,1,C.stein[0],0,C.stein[8]);
  klumpen(-58,8,38,7,C.satt,{v:.5,korn:.4,unten:14});for(var i=0;i<7;i++)bluete(-86+i*9,5+(i%2)*3,i%3,1);brett(12,-46,86,-46,8,C.holz,{v:.62,zack:3});brett(12,-34,100,-34,7,C.holz,{v:.56,k:2,zack:3});brett(8,-20,100,-18,10,C.holz,{v:.7,k:4,zack:2});[14,94].forEach(function(x){brett(x,-48,x,8,6,C.holz,{v:.42,k:x})});for(y=-52;y<-28;y++)for(x=76;x<106;x++)if((x-90)*(x-90)+(y+47)*(y+47)<150+Math.cos(Math.atan2(y+47,x-90)*7)*46)Z.d[(y-Z.y)*Z.b+x-Z.x]=0;halme(30,8,12,13,C.wiese,4)}],
 // Bienenkörbe auf dem Brett, der dritte ist ein Helm
 bienen:[250,120,125,92,function(d,k,t){brett(-98,-16,40,-14,8,C.holz,{v:.62});[-88,-28,32].forEach(function(x,i){brett(x,-14,x,8,7,C.holz,{v:.42,k:i})});[-74,-28].forEach(function(x,n){for(var i=0;i<8;i++){var w=21-Math.pow(i/7,2)*14;brett(x-w,-21-i*5,x+w,-21-i*5,6,C.stroh,{rund:1,v:.6,k:i+n*9})}kasten(x-3,-25,7,5,UM)});
  klumpen(17,-34,19,19,C.eisen,{rau:.03,v:.62,unten:-19});kasten(-4,-24,42,4,C.eisen[3]);kasten(-4,-24,42,1,C.eisen[6]);kasten(13,-32,9,6,UM);klumpen(17,-54,4,4,C.mohn,{v:.5});klumpen(25,-20,5,3,C.gelb,{v:.5});kasten(28,-19,3,9,C.gelb[2]);
  brett(76,-34,76,8,6,C.holz,{v:.5});schild(74,-48,86,[t('honig1'),t('honig2')],1,.04);halme(-104,8,14,16,C.hoch,5)}]};

// ── Boden ──
var GB=1040,GH=624,OY=192,hoch;
// Grobes aus einer Tabelle, Stützpunkt je 8 Feldpunkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return function(i,j){var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz(function(x,y){return dr(x,y,sx,sy,k)})}
function druck(x,y,rx,ry,w,tief,wulst){var c=Math.cos(w),s=Math.sin(w),m=Math.max(rx,ry)*1.4+2,j0=Math.round((y-m-OY)/2),i0=Math.round((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function wasserfarbe(x,y,n){var w=rau(x/46,y/5,71),g=rau(x/15,y/2.6,72);return T(C.see,.24+w*.36+(g>.7?.2:0)-Math.min(.12,n/900)+(n<16?.12:0)+(nacht&&w>.7?.2:0),x,y)}
var ART;      // Bodenart je 2er-Punkt: 1 Wiese, 2 hohes Gras, 3 Klee, 4 gemäht, 5 Erde, 6 Schlamm, 7 Pflaster, 8 plattgelegen, 9 Wasser, 10 Beet, 11 Grube, 0 Schnee
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,k,s=L.s;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY-16,2080,1264);
 var n1=R2(260,140,1),n2=R2(70,44,2),n3=R2(26,17,3),n4=R2(300,150,4),n5=R2(120,70,5),n6=R2(20,13,6),n7=R2(420,210,7),nw=netz(H.nass),we=netz(function(x,y){return b.strasse?Math.abs(y-H.wegY(x)):999}),
  li=netz(function(x,y){var u=(x-1040)/720,v=(y-800)/330;return Math.sqrt(u*u+v*v)}),ba=netz(function(x,y){return(Math.abs(x-L.bach(y))*(y>1000?.92:.86)-L.bw(y))}),
  pf=netz(function(x,y){var d=y<770?Math.abs(x-L.pfad(y)):999;if((x-1040)*s>-20)d=Math.min(d,Math.abs(y-L.quer(x)));var li=L[0],q=klemm((x-li.x)/(1040-li.x));return Math.min(d,Math.hypot(x-(li.x+(1040-li.x)*q),y-(li.y+(780-li.y)*q)-Math.sin(q*3.1)*30)*1.15)});
 function lager(x,y){var m=9;L.lager.forEach(function(p){m=Math.min(m,Math.hypot((x-p[0])/p[2],(y-p[1])/p[3]))});return m}var la=netz(lager),mz=L.mahd,me=mz.x*s-20;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*9+n3(i,j)*5+hs(i,j,4)*.8;
 for(n=0;n<700;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*13,4+z()*6,z()*.8-.4,(z()<.5?1:-1)*(1+z()*1.2),.2)}
 // Fuhrwerkspur: zwei Rillen und Hufe, enden mitten auf der Wiese
 for(i=0;i<420;i++){x=L.joch.x-s*i*2.5;if(x<0||x>2080)break;y=L.spur(x);druck(x,y-15,5,3.4,0,2.6,.3);druck(x,y+15,5,3.4,0,2.6,.3);if(i%11===4)druck(x,y+(i%2?5:-5),5,3.6,0,4,.6)}
 // Etwas ist aufgestanden und zum Picknick gegangen
 for(i=0;i<8&&L.lager.length;i++){q=(i+.5)/8;x=L.lager[0][0]+(L.picknick.x-L.lager[0][0])*q;y=L.lager[0][1]+(L.picknick.y-L.lager[0][1])*q+(i%2?9:-9);druck(x,y,9,7,0,6,1);for(k=-1.5;k<2;k++)druck(x+s*13,y+k*5,2.6,2.2,0,6,0)}
 var schnee=b.schnee,br=b.strasse===2?37:24,fr;o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nw(i,j),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,kd=li(i,j);fr=(n6(i,j)-.5)*.5+(h-.5)*.16;
  var v=.52+Math.max(0,300-y)/900+d*.055+(n1(i,j)-.5)*.24+(n3(i,j)-.5)*.1-Math.max(0,Math.min(.1,(kd-.9)*.18)),bw=ba(i,j)+fr*13,w=we(i,j)+fr*(b.strasse===2?10:20),steg=b.strasse&&w<br+4&&bw<20;
  // Wolkenschatten, weich gerastert; abends lange goldene Streifen
  if(abend&&rau((x+y*3)/210,y/15,44)+fr*.2>.58)v+=.13;
  if(!nacht){q=n7(i,j)+(h-.5)*.05;if(q>.66)v-=.1}
  if(steg){art=7;var bo=Math.floor((x+hs(j>>3,1,3))/13);c=x%13<2||w>br+1?C.holz[1]:T(C.holz,.56+(hs(bo,2,8)-.5)*.24+(rau(x/4,y/22,bo)-.5)*.3,x,y)}
  else if(nn>fr*18){art=9;c=nn<fr*18+4?C.schlamm[1]:wasserfarbe(x,y,nn)}
  else if(bw<0){art=9;c=bw>-3?C.see[1]:bw>-6&&h<.6?C.see[6]:T(C.see,.34+(rau(x/7+y/40,y/30,71)-.5)*.5+(rau(x/3,y/17,72)>.72?.26:0)-(bw<-15?.1:0),x,y)}
  else{var p=pf(i,j)+fr*30,gr=n4(i,j)*.6+n2(i,j)*.3+fr*.4,la1=la(i,j)+fr*.3,ma=(mz.x-x)*s>-24+[0,34,8,52,20][Math.floor((y-mz.y+44)/22)&3]+fr*44&&Math.abs(y-mz.y+fr*36+(n2(i,j)-.5)*16)<43,be=0,bx=0,by=0;
   if(Math.abs(y-L.beet.y)<72&&Math.abs(x-L.beet.x)<192){bx=Math.round((x-L.beet.x)/122);by=y<L.beet.y?0:1;q=Math.max(Math.abs(x-L.beet.x-bx*122)-45,Math.abs(y-L.beet.y-(by?35:-35))-17)+fr*15;be=q<0?1:q<5?2:0}
   if(be===1&&bx===1&&by===1){art=11;q=y-L.beet.y-35;c=q<-6?T(C.erde,.34+(rau(x/9,y/3,5)-.5)*.3,x,y):hex(q<4?'150d08':'1d130c')}
   else if(be===1){art=10;c=T(C.satt,v+.04+(dr(x,y,3,6,12)-.5)*.3,x,y)}
   else if(be===2){art=5;c=T(C.erde,v+.08+(h-.5)*.3,x,y)}
   else if(nn>-26+fr*40||bw<8+n3(i,j)*9){art=6;c=bw<9&&hs(i>>1,j>>1,6)<.2?T(C.stein,.5+h*.3,x,y):T(C.schlamm,v+.06-(bw<3?.24:0),x,y)}
   else if(w<br){if(b.strasse===2){art=7;var ze=Math.floor((y+hs(Math.floor(x/29),2,8)*3)/14),v1=(x+(ze&1)*15+hs(ze,3,8)*8),spa=Math.floor(v1/29),fx=v1-spa*29,fy=y+hs(Math.floor(x/29),2,8)*3-ze*14;c=hs(spa,ze,9)<.07?T(C.erde,v-.1,x,y):fx<2||fy<2?C.moos[1+(h>.5)]:T(C.pflaster,v+.06+(hs(spa,ze,7)-.5)*.24+(fx<4||fy<4?.12:fx>26||fy>11?-.12:0),x,y)}
     else{art=5;var ri=Math.abs(Math.abs(y-H.wegY(x))-11);c=T(C.erde,v+.1-(ri<4?.13:0)+(ri>4&&ri<7?.06:0),x,y)}}
   else if(p<9||kd<.25+fr*.42||Math.hypot(x-L[0].x-54,(y-L[0].y-14)*2)<74+fr*40){art=5;c=T(C.erde,v+.05,x,y)}
   else if((L.joch.x-x)*s>-12&&Math.abs(Math.abs(y-L.spur(x))-15)<4+fr*8){art=5;c=T(C.erde,v-.02,x,y)}
   else if(ma){art=4;q=Math.floor((y-mz.y+44)/22);c=T(C.mahd,v+(q&1?.05:-.05)+(dr(x,y,7,3,37)-.5)*.3-((y-mz.y+44)%22<3?.2:0),x,y)}
   else if(la1<1){art=8;q=L.lager.reduce(function(a,p){var m=Math.hypot((x-p[0])/p[2],(y-p[1])/p[3]);return m<a[0]?[m,p]:a},[9])[1];k=Math.atan2((y-q[1])*2.1,x-q[0]);c=T(C.hoch,.62+(rau(k*9+la1*5,la1*9,36)-.5)*.5+(la1>.82?-.22:0)-Math.sin(k)*.08,x,y)}
   else if(gr>.545+(kd<.55?.12:0)){art=2;c=T(C.hoch,v-.06+(dr(x,y,3.2,9,37)-.5)*.36,x,y)}
   else if(n5(i,j)+fr*.4>.64){art=3;c=T(C.klee,v+.04+(dr(x,y,5,4,39)-.5)*.32,x,y)}
   else if(n1(i,j)*.5+n5(i,j)*.4+fr*.5<.185){art=5;c=T(C.erde,v-.02,x,y)}
   else{art=1;c=T(C.wiese,v+(dr(x,y,3.4,7,38)-.5)*.34,x,y)}
   if(schnee&&art!==11){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(p<13||w<br?.56:art===10?.4:.27);if(q>0){c=T(C.schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(q<.035?.2:0),x,y);art=0}}}
  ART[o]=art;var a=(j*2+16)*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{bach:function(x,y){return L.bw(y)-Math.abs(x-L.bach(y))},setz:function(x,y,a){x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?9:7}});
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<16000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.84:1.14);
 // Trittsteine; der mittlere war einmal ein anderer Stein
 for(i=-2;i<3;i++){x=L.stein.x+i*25;y=L.quer(x)+(i&1?4:-3);for(n=-13;n<14;n++)ton(x+n,y+7,.7);klumpen(x,y,i?10:21,i?6:14,C.stein,{rau:.1,v:.66,k:i+9})}text(H.t('stein1'),L.stein.x,L.quer(L.stein.x)-12,1,C.stein[1]);text(H.t('stein2'),L.stein.x,L.quer(L.stein.x)-1,1,C.stein[1]);
 // Aushub neben dem offenen Beet
 x=L.beet.x+122;y=L.beet.y+62;for(n=0;n<26;n++)klumpen(x-42+z()*84,y+z()*9,5+z()*5,3+z()*3,C.erde,{k:n,v:.6,korn:.4});
 // Halme: von hinten nach vorn, damit sie einander richtig verdecken. Dazwischen Kleeblätter
 var N=17000;for(n=-1500;n<N;n++){x=z()*2080;y=n<0?OY-1+z()*7:OY+4+n/N*1240;q=artBei(x,y);kd=li(x>>1,(y-OY)>>1);var m=z(),r=q===2?C.hoch:q===3?C.klee:q===10?C.satt:C.wiese,hb,za=3;if(q===9||q===7||q===11||q===8&&m>.08||q===4&&m>.2||q===5&&m>.07||q===6&&m>.3||q===0&&m>.1)continue;
  if(q===3&&m<.7){k=x|0;for(i=0;i<3;i++){fr=[[0,-2],[-2,0],[2,0]][i];kasten(x+fr[0],y+fr[1],2,2,r[3+(hs(k,i,3)*3|0)]);P(x+fr[0],y+fr[1],r[6])}ton(x+1,y+3,.7);continue}
  hb=n<0?6+z()*9:q===2?8+z()*9:q===10?6+z()*6:q===6?9+z()*12:4+z()*5;if(kd<.8&&q===2)hb*=.75;k=(n1(x>>1,(y-OY)>>1)-.5)*1.6;P(x,y+1,r[0]);P(x+2,y+1,r[0]);
  for(i=0;i<za;i++){var ne=(i-1)*.34+.12;for(var st=0;st<hb;st++)P(x+i*1.7+ne*st*(.4+st/hb*.5),y-st,r[Math.max(0,Math.min(7,(1.6+st/hb*3.6+(i&1)+k)|0))])}if(q===2&&n%5===0)kasten(x+3,y-hb-2,2,4,C.hoch[7])}
 // Blumen in Inseln: jede Insel eine Sorte mit ein paar Gästen; auf jedem Beet eine andere
 var f1=R2(88,56,21),f2=R2(330,190,22);N=schnee?1800:15000;for(n=0;n<N;n++){x=z()*2080;y=OY+6+n/N*1236;q=artBei(x,y);if(q!==1&&q!==2&&q!==3)continue;i=x>>1;j=(y-OY)>>1;kd=li(i,j);var in1=f1(i,j);m=z();if(in1<.6?m>.022:m>klemm((in1-.54)*5.5)*(kd<.6?.4:1))continue;k=Math.floor((f2(i,j)*2.6+.1)*5)%5;if(z()<.14)k=z()*5|0;
  ton(x+1,y+2,.72);for(i=0;i<5;i++)P(x,y-i,C.wiese[2]);bluete(x,y-5-z()*3,k,z()<.5?1:0)}
 // Teppiche: an fünf Stellen steht eine Sorte ganz dicht
 for(k=0;k<9;k++){var tx=130+((k*4+1)%9+z()*.7)*200,ty=(k%3===0?300:k%3===1?500:1110)+z()*120,tw=70+z()*60;if(schnee)break;for(n=0;n<230;n++){q=z()*6.283;m=Math.sqrt(z())*(.7+rau(Math.cos(q)*1.6+4,Math.sin(q)*1.6+4,k)*.7);x=tx+Math.cos(q)*m*tw;y=ty+Math.sin(q)*m*tw*.42;i=artBei(x,y);if(i>3||!i||Math.abs(x-L.beet.x)<205&&Math.abs(y-L.beet.y)<90)continue;ton(x+1,y+2,.7);for(i=0;i<4;i++)P(x,y-i,C.wiese[2]);bluete(x,y-5,z()<.06?2:k%5,1)}}
 for(k=0;k<6;k++)if(k!==5)for(n=0;n<46;n++){x=L.beet.x+(k%3-1)*122+(z()-.5)*84;y=L.beet.y+(k>2?35:-35)-14+n/46*30;bluete(x,y-3,k===0?0:k,1)}
 // Ein paar Kiesel, Pusteblumen, Mahdreste
 for(n=0;n<230;n++){x=z()*2080;y=OY+z()*1240;q=artBei(x,y);if(q===5||q===6)klumpen(x,y,2+z()*3,1.6+z()*1.6,C.stein,{k:n,v:.6});else if((q===1||q===3)&&n%2){for(i=0;i<8;i++)P(x,y-i,C.wiese[5]);kasten(x-2,y-11,5,3,C.weiss[2]);kasten(x-1,y-12,3,5,C.weiss[2]);P(x-1,y-11,C.weiss[4]);P(x,y-9,C.weiss[0])}else if(q===4)for(i=0;i<9;i++)P(x+i,y+(hs(i,n,3)*2|0),C.stroh[5])}
 if(nacht){for(n=0;n<900;n++){x=z()*2080;y=OY+z()*1240;if(artBei(x,y)<4){P(x,y,C.weiss[4]);P(x+1,y,C.see[7])}}mond(Z.d,.5)}if(abend)gold(Z.d);
 var c1=H.leinwand(2080,1264);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1264),0,0);g.drawImage(c1,0,OY-16);hoch=null}

// ── Ferne: Himmel, Hügel mit Feldern und Hecken, ein Hof mit Rauch, eine Mühle, ein Galgen und eine Wolke, die zurückschaut ──
function sonne(){return[1040+LA.s*-430,abend?92:52]}
function ferne(g){start(b,H);var B=1040,h=104,s=b.seed%997,see=b.wasser===1,x,y,v,i,q;Z=puffer(0,0,B,h);
 var hi=nacht?R('16234a 1c2c58 243868 2e4678 3b568a'):abend?R('7f6a86 b07f80 dc9a70 f4b868 ffd98a'):R('5fa3cc 79b5d6 94c6de b2d7e4 d3e8e6'),S=sonne(),sx=S[0]/2,sy=S[1]/2;
 for(y=0;y<h;y++)for(x=0;x<B;x++)P(x,y,T(hi,y/88+(rau(x/70,y/14,s)-.5)*.12,x,y));
 if(nacht)for(i=0;i<260;i++){x=hs(i,1,s)*B;y=hs(i,2,s)*74;P(x,y,hex(i%4?'8fa6d8':'f4f6ff'));if(i%23===0){P(x+1,y,hex('c8d6ff'));P(x,y+1,hex('c8d6ff'))}}
 for(y=-13;y<14;y++)for(x=-13;x<14;x++){q=x*x+y*y;if(q<(nacht?120:abend?150:90))P(sx+x,sy+y,nacht?rau(x/5+9,y/5,3)>.64?hex('cfd6d0'):hex('fbfbee'):q<70||abend?hex('fff2b8'):hex('ffe58a'))}
 var W=nacht?R('26345c 33446e 42567f 566b92'):abend?R('a8727a d08a78 f2ac7e ffd0a0'):R('a9c4d2 cadce2 e6eff0 ffffff');function wolke(x,y,r,k){for(var i=0;i<7;i++)klumpen(x+(i-3)*r*.55,y-Math.sin((i+.5)/7*3.14)*r*.5,r*(.5+hs(i,k,s)*.3),r*(.34+hs(i,k+1,s)*.2),W,{rau:.16,v:.74,korn:.12,k:i+k,unten:y+r*.2})}
 for(i=0;i<5;i++){x=(i+.2+hs(i,5,s)*.6)*B/5;if(Math.abs(x-sx)<70)x+=110;wolke(x,14+hs(i,6,s)*22,18+hs(i,7,s)*14,i*9)}
 // die sechste Wolke hat Augen und Zähne
 x=B/2+LA.s*(150+hs(1,8,s)*90);y=20;wolke(x,y+4,15,70);klumpen(x,y-3,15,12,W,{rau:.08,v:.78,korn:.08});klumpen(x,y+9,8,5,W,{rau:.08,v:.7,korn:.08});[-6,6].forEach(function(q){klumpen(x+q,y-2,3.4,3.4,W,{rau:.1,v:.02,korn:0})});for(i=-2;i<3;i++)kasten(x+i*3,y+10,1,4,W[0]);kasten(x,y+3,1,3,W[0]);
 // vier Hügelketten, hinten blasser
 var HU=nacht?['2f4478 385085 415b91','2c4668 355274 3e5d80','2b4a5c 355768 3f6373','2c4f54 375d60 426a6b']:abend?['a07a78 ae877c bb9480','8f7a58 9d8660 ab936a','7a7440 88814a 978e55','5a7a34 67873c 769447']:b.schnee?['9fb6c4 adc2ce bccfd9','a3bac6 b4c8d1 c4d5dd','a9bfc9 bccfd8 cddde4','b2c6cf c6d6de dae5ee']:['86aaa6 92b5ab 9ec0b0','74a284 80ad88 8db98e','649858 70a55e 7eb268','4b8236 579040 679e4b'],un=see?66:h;
 for(i=0;i<4;i++){var r=R(HU[i]),yo=[];for(x=0;x<B;x++){yo[x]=[52,62,72,84][i]-rau(x/[120,150,190,240][i],i,s+3)*[22,22,20,16][i]+(see&&i>1?-8:0);for(y=Math.floor(yo[x]);y<un;y++){q=y-yo[x];v=rau((x+q*2)/46,q/9,s+i*7);P(x,y,q<1?r[2]:v>.62?r[2]:v<.34?r[0]:r[1])}}
  // Feldhecken und Bäumchen
  var d=hell(r[0],.66),e=hell(r[0],.84);for(q=0;q<9+i*3;q++){x=hs(q,i,s+4)*B|0;y=yo[x]+4+hs(q,i,s+5)*(i>2?14:18);for(v=0;v<26+i*8;v++){var X=x+v,Y=y+v*.16*(q&1?1:-1);if(X>=B||Y<yo[X]||Y>un)continue;var ho=1+i*.7+(hs(X>>1,q,s)*(1+i)|0);kasten(X,Y-ho,1,ho,hs(X,q,2)<.4?e:d)}}
  for(q=0;q<14;q++){x=hs(q,i,s+8)*(B-1)|0;y=yo[x]+1;v=1.6+i*.9+hs(q,i,s+9)*1.6;klumpen(x,y-v,v,v*1.1,[d,e,r[1]],{rau:.2,v:.5});P(x,y,d)}
  if(i===1){x=B/2-LA.s*(60+hs(2,3,s)*60)|0;y=yo[x];kasten(x,y-9,1,10,d);kasten(x,y-9,6,1,d);kasten(x+5,y-8,1,3,d);
   x=B/2+LA.s*(330+hs(3,3,s)*90)|0;y=yo[x];for(v=0;v<9;v++)kasten(x-2-(v>>2),y-9+v,5+(v>>1&3),1,W[2]);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(p){linie(x,y-9,x+p[0]*7,y-9+p[1]*6,d)})}
  if(i===2){x=B/2-LA.s*(250+hs(4,3,s)*90)|0;y=yo[x]+3;kasten(x,y-5,11,6,nacht?hex('3a4a62'):W[2]);for(v=0;v<5;v++)kasten(x+4-v,y-9+v,4+v*2,1,C.ton[nacht?1:2]);kasten(x+3,y-3,2,2,nacht||abend?hex('ffd27a'):d);for(v=0;v<26;v++)P(x+9+v*.5+Math.sin(v/4)*1.6,y-10-v,W[v>16?1:2])}}
 // Pfad vom Tor über den letzten Hügel, am Seeufer nicht
 if(!see)for(y=74;y<h;y++){x=LA.gx/2+Math.sin(y/7)*(h-y)*.6;if(y>yo[Math.round(x)]+1)kasten(x-(y-70)*.12,y,2+(y-70)*.24,1,abend?hex('8d6a48'):nacht?hex('50586c'):hex('8d7354'))}
 if(see)for(y=un-1;y<h;y++)for(x=0;x<B;x++)P(x,y,y<un+1?C.schlamm[2]:wasserfarbe(x*2,y*2,(y-un)*3+8));
 // Fluss am Seitenrand: läuft hinten im Dunst aus
 if(b.wasser===2||b.wasser===4)for(y=72;y<h;y++)for(x=0;x<B;x++){q=(x-B/2)*LA.s-478-(h-y)*.5+rau(y/7,3,s)*7;if(q>0)P(x,y,q<2?C.schlamm[2]:wasserfarbe(x*2,y*2,q*4))}
 var c=H.leinwand(B,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),B,h),0,0);g.drawImage(c,0,0,2080,h*2)}

// ── Kleinigkeiten: Name: [Breite, Höhe, malen(k), Fußschatten] ──
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,C.knochen,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(function(p){klumpen(p[0]-1,p[1]-1.4,2.2,2,C.knochen,{v:.75,rau:0});klumpen(p[0]+1,p[1]+1.4,2.2,2,C.knochen,{v:.6,rau:0})})}
function schaedel(x,y,k){klumpen(x,y-8,8,8,C.knochen,{rau:.06,v:.66,k:k});kasten(x-4,y-4,9,5,C.knochen[4]);kasten(x-5,y-9,4,4,UM);kasten(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function zettel(x,y,w,z,s){kasten(x-w/2,y,w,z.length*12+3,C.knochen[5]);kasten(x-w/2,y+z.length*12+2,w,1,C.knochen[2]);kasten(x+w/2-1,y,1,z.length*12+3,C.knochen[3]);z.forEach(function(q,i){text(q,x,y+3+i*12,1,s&&s[i]||UM)})}
function teller(x,y,r){klumpen(x,y,r,r*.52,C.weiss,{rau:.02,v:.55,korn:.04});klumpen(x,y-.5,r*.66,r*.32,C.weiss,{rau:.02,v:.8,korn:.03})}
var K={
 // fünf Hügel in einer Reihe, jeder etwas größer. Der letzte ist keiner
 maulwurf:[300,80,function(){var x=-126,i;for(i=0;i<6;i++){var w=[9,11,13,16,20,44][i],h=[6,8,9,11,14,24][i];x+=w;for(var j=0;j<7;j++)klumpen(x+(hs(i,j,1)-.5)*w*1.5,2+hs(i,j,2)*4,3+w*.1,2.6+w*.04,C.erde,{k:j+i*9,v:.5});klumpen(x,-h*.42,w,h*.78,C.erde,{k:i+3,v:.56,korn:.55,rau:.2,unten:4});if(i===5){brett(x+30,-32,x+30,3,4,C.holz,{v:.5});schild(x+26,-37,46,[H.t('maulwurf1'),H.t('maulwurf2')],1,.04)}x+=w+6}},[126,8,2,3]],
 picknick:[200,100,function(){var x,y,i;for(y=-26;y<27;y++)for(x=-70;x<71;x++){var X=x+y*.5,u=Math.floor((X+90)/11),v=Math.floor((y+30)/8);if(Math.abs(X)>62+hs(y>>1,1,3)*3||y<-24+hs(x>>2,1,2)*2||y>23+hs(x>>2,2,2)*3)continue;var fa=rau(x/16,y/9,4);P(x,y,u+v&1?T(C.weiss,.62+(fa-.5)*.4,x,y):T(C.mohn,.5+(fa-.5)*.4,x,y))}
   teller(-34,-10,9);teller(-6,-14,9);teller(24,6,17);kasten(-37,-13,5,3,C.ton[4]);kasten(-8,-16,4,2,C.moos[4]);knochen(16,3,31,8);
   // der dritte Teller ist sauber geleckt, mit Tatze
   klumpen(48,-14,4,3,C.erde,{v:.4});[-4,0,4].forEach(function(q){kasten(47+q,-20,2,3,C.erde[2])});
   brett(-46,10,-26,14,10,C.ton,{rund:1,v:.6});klumpen(-24,14,4,4,C.ton,{v:.2});for(i=0;i<70;i++){x=hs(i,1,8)*22;y=(hs(i,2,8)-.5)*9;P(-19+x,17+y*(1-x/30),C.mohn[0]);P(-18+x,17+y*(1-x/30),C.mohn[1])}
   zettel(2,20,74,[H.t('picknick1'),H.t('picknick2')])},[74,26,2,3]],
 joch:[120,60,function(){brett(-34,-6,34,-12,8,C.holz,{rund:1,v:.62,zack:3});[-18,18].forEach(function(x){ring(x,-1-x*.08,8,8,C.leder[4],2);kasten(x-1,-12-x*.08,3,5,C.eisen[5])});linie(0,-6,-44,6,C.seil[4],2);linie(-44,6,-52,3,C.seil[5]);for(var i=0;i<4;i++)linie(-52,3,-57,i*3-2,C.seil[5])},[36,6]],
 mahd:[130,70,function(){// hier hörte das Mähen auf: Hut, Sichel, Krug
   klumpen(-16,-3,20,7,C.stroh,{rau:.05,v:.52});klumpen(-17,-9,10,8,C.stroh,{rau:.05,v:.66,unten:-4});kasten(-27,-6,20,2,C.mohn[2]);for(var a=0;a<3.4;a+=.04){kasten(32+Math.cos(a)*17,-8-Math.sin(a)*14,3,3,C.eisen[4]);P(32+Math.cos(a)*17,-9-Math.sin(a)*14,C.eisen[7])}brett(48,-7,54,7,5,C.holz,{rund:1,v:.66});halme(20,8,11,10,C.stroh,3);klumpen(26,-4,2,2,C.mohn,{v:.3});kasten(33,-20,5,2,C.mohn[1])},[30,6]],
 frei:[130,70,function(){brett(8,-28,8,6,5,C.holz,{v:.5});schild(8,-38,84,[H.t('frei1'),H.t('frei2')],1,-.04);brett(-46,-36,-42,-6,4,C.holz,{rund:1,v:.6});kasten(-51,-39,11,3,C.holz[5]);klumpen(-41,-2,6,8,C.eisen,{rau:.04,v:.6,unten:3})},[10,4,8,3]],
 fell:[130,60,function(){// ein Schafsfell, sauber gefaltet, mit Knöpfen
   klumpen(-14,-3,28,9,C.wolle,{rau:.16,v:.5,korn:.4,k:3});klumpen(-15,-10,26,8,C.wolle,{rau:.16,v:.62,korn:.4,k:4});klumpen(-30,-18,8,6,C.leder,{rau:.08,v:.4});klumpen(-37,-20,5,3,C.leder,{v:.3});kasten(-31,-19,2,2,C.knochen[6]);for(var i=0;i<4;i++){klumpen(-14+i*7,-9+i%2,2.2,2.2,C.holz,{rau:0,v:.8,korn:0});P(-14+i*7,-9+i%2,UM)}linie(10,-6,22,-14,C.seil[4]);zettel(38,-24,36,[H.t('fell1'),H.t('fell2')])},[30,7]],
 buch:[120,50,function(){kasten(-43,-19,86,27,C.leder[2]);[-21,21].forEach(function(x){kasten(x-20,-21,40,25,C.knochen[5]);kasten(x-20,3,40,1,C.knochen[2])});kasten(-1,-21,2,25,C.knochen[2]);text(H.t('buch1'),-21,-18,1,UM);text(H.t('buch2'),-21,-7,1,C.leder[4]);text(H.t('buch3'),21,-18,1,UM);linie(8,-4,20,-6,C.leder[4]);linie(20,-6,36,2,C.leder[4]);linie(44,-6,54,-16,C.weiss[3],2)},[44,7,2,3]],
 // wechselnd
 klee:[70,44,function(k){for(var i=0;i<26;i++){var x=-24+hs(i,k,1)*48,y=-6+hs(i,k,2)*12;kasten(x-1,y-2,3,2,C.klee[4+(i%3)]);kasten(x-3,y,3,2,C.klee[4]);kasten(x+1,y,3,2,C.klee[5])}schaedel(0,0,k);linie(5,-1,13,-5,C.satt[4]);[[0,-3],[3,0],[0,3],[-3,0]].forEach(function(q){klumpen(15+q[0],-6+q[1],2.4,2.4,C.satt,{rau:.05,v:.7,korn:.05})})},[24,6]],
 hufeisen:[40,30,function(){for(var a=.5;a<5.8;a+=.05)kasten(Math.sin(a)*8-1,-4-Math.cos(a+3.14)*6,4,3,C.eisen[3+(a<3?1:0)]);[1.2,2.2,4,5].forEach(function(a){P(Math.sin(a)*8,-3-Math.cos(a+3.14)*6,UM)})},[10,4]],
 glocke:[70,44,function(){for(var a=0;a<6.3;a+=.04)kasten(-4+Math.cos(a)*17,-7+Math.sin(a)*8,3,3,C.leder[a<3.2?4:2]);for(var y=-16;y<2;y++){var w=6+(y+16)*.34;for(var x=-w;x<=w;x++)P(16+x,y,T(C.gelb,.5-x/w*.3-(y>-2?.3:0),x,y))}kasten(13,-19,6,3,C.gelb[1]);klumpen(17,3,2.4,2,C.eisen,{v:.4});kasten(-24,-9,5,2,C.eisen[6])},[24,6]],
 korb:[90,56,function(k){brett(-16,-8,10,-4,20,C.stroh,{rund:1,v:.42,k:k});for(var i=0;i<6;i++)linie(-16+i*5,-18+i*.6,-17+i*5,3,C.stroh[2]);for(var a=0;a<3.2;a+=.04)kasten(-6+Math.cos(a)*15,-14-Math.sin(a)*14,2,2,C.stroh[4]);klumpen(12,-3,5,10,C.leder,{rau:.03,v:.1});for(i=0;i<12;i++){var x=15+hs(i,k,1)*24,y=-8+hs(i,k,2)*14;linie(x-6,y+2,x,y,C.wiese[4]);bluete(x,y,i%5,1)}},[26,6]],
 kranz:[60,40,function(k){schaedel(0,2,k);for(var i=0;i<11;i++){var a=i/11*3.14;bluete(-9+i*1.8,-9-Math.sin(a)*4,i%5,1)}},[14,5]],
 floete:[50,30,function(){for(var i=0;i<6;i++){brett(-13+i*5,-13+i,-12+i*5,4-i*1.6,5,C.stroh,{rund:1,v:.66,k:i});kasten(-14+i*5,-15+i,3,2,UM)}linie(-15,-6,16,-5,C.mohn[2],2)},[17,4]],
 krug:[60,44,function(){klumpen(-2,-9,11,12,C.ton,{rau:.03,v:.56,korn:.08});kasten(-7,-24,10,6,C.ton[3]);kasten(-8,-25,12,2,C.ton[5]);kasten(-6,-24,8,1,UM);ring(10,-15,4,5,C.ton[2],2);[-11,-7,-3,1,5].forEach(function(x,i){kasten(x,-9+(i&1)*2,3,1,C.weiss[2])});klumpen(16,2,5,3,C.see,{rau:.2,v:.7})},[14,4]],
 rechen:[110,44,function(k){brett(-44,2,30,-10,4,C.holz,{rund:1,v:.66,k:k});brett(28,-22,34,2,5,C.holz,{v:.56});for(var i=0;i<6;i++)linie(28+i*1.1,-20+i*4,28+i*1.1+1,-26+i*4,C.holz[6],2);klumpen(-6,6,3,2,C.mohn,{v:.2})},[42,4]],
 eimer:[60,40,function(){for(var y=-19;y<2;y++){var w=11-(y+19)*.12;for(var x=-w;x<=w;x++)P(x,y,T(y%8===-5?C.eisen:C.holz,.56-x/w*.25-(x%5===0?.18:0),x,y))}klumpen(0,-19,11,4,C.weiss,{rau:.02,v:.72,korn:.04});for(var a=0;a<3.2;a+=.05)P(Math.cos(a)*12,-19-Math.sin(a)*9,C.eisen[5]);klumpen(18,1,9,3,C.weiss,{rau:.2,v:.6,korn:.05})},[14,4]],
 nest:[60,36,function(){for(var i=0;i<60;i++){var a=i*1.7,r=11+hs(i,1,2)*5;linie(Math.cos(a)*r,-4+Math.sin(a)*r*.42,Math.cos(a+.7)*r,-4+Math.sin(a+.7)*r*.42,C.stroh[1+i%5])}klumpen(0,-4,10,4,C.leder,{v:.1,rau:0});[-5,1].forEach(function(x){klumpen(x,-5,3.2,4,C.knochen,{rau:0,v:.75,korn:.05});P(x-1,-6,C.leder[2]);P(x+1,-4,C.leder[2])});klumpen(8,-7,7,8,C.knochen,{rau:0,v:.6,korn:.06});[[6,-9],[10,-5],[8,-12]].forEach(function(q){kasten(q[0],q[1],2,2,C.moos[2])})},[18,4]],
 fladen:[80,36,function(){klumpen(-4,0,20,8,C.schlamm,{rau:.12,v:.42,korn:.2});klumpen(-5,-3,13,5,C.schlamm,{rau:.1,v:.55,korn:.2});klumpen(-2,-2,8,3,C.schlamm,{v:0,rau:.04,korn:0});for(var i=0;i<16;i++)kasten(17+i*1.3,3+i*.2,2,3-(i>>3),C.schlamm[1+(i&1)])},[20,5]],
 distel:[60,56,function(k){for(var n=0;n<3;n++){var x=-12+n*12,h=22+hs(n,k,1)*14;linie(x*.5,3,x,-h,C.satt[2],2);for(var i=0;i<4;i++){var s=i%2?1:-1;linie(x*(.5+i*.12),-i*h*.22,x*(.5+i*.12)+s*9,-i*h*.22-5,C.klee[4],2);P(x*(.5+i*.12)+s*10,-i*h*.22-6,C.klee[6])}klumpen(x,-h,4,4,C.klee,{v:.6});for(i=-3;i<4;i++)linie(x,-h-2,x+i*1.4,-h-8+Math.abs(i),C.lila[2+(i&1)])}},[14,4]],
 puste:[60,40,function(k){for(var n=0;n<6;n++){var x=-20+n*8,h=12+hs(n,k,1)*14;linie(x+2,3,x,-h,C.wiese[5]);if(n%4===3){kasten(x-1,-h-1,3,2,C.wiese[6]);continue}for(var j=-4;j<5;j++)for(var i=-4;i<5;i++)if(i*i+j*j<18&&(i+j&1||i*i+j*j<5))P(x+i,-h-2+j,C.weiss[i+j<0?4:2])}},[20,4]],
 pfeile:[60,50,function(){[[-9,0,-18,-28],[2,3,0,-28],[12,1,20,-24]].forEach(function(p,i){linie(p[0],p[1],p[2],p[3],C.holz[5]);linie(p[0]+1,p[1],p[2]+1,p[3],C.holz[3]);for(var j=0;j<4;j++){var c=i===1?C.mohn[3]:C.weiss[2];kasten(p[2]-2,p[3]+j*2,2,1,c);kasten(p[2]+2,p[3]+j*2,2,1,c)}})},[14,4]],
 drachen:[100,60,function(){for(var y=-19;y<20;y++)for(var x=-26;x<27;x++){var X=x*.94+y*.34,Y=y*.94-x*.2;if(Math.abs(X)/22+Math.abs(Y)/17>1||x>9&&y>4&&hs(x>>1,y>>1,3)<.6)continue;P(x-12,y-14,Math.abs(X)<1||Math.abs(Y)<1?C.holz[3]:T(X*Y>0?C.mohn:C.gelb,.56-x*.006,x,y))}for(var i=0;i<46;i++){P(4+i,2+Math.sin(i/6)*5,C.seil[5]);if(i%12===6){kasten(1+i,Math.sin(i/6)*5,3,5,C.korn[3]);kasten(6+i,Math.sin(i/6)*5,3,5,C.korn[2])}}},[24,5]],
 widder:[70,44,function(k){klumpen(0,-9,7,10,C.knochen,{rau:.06,v:.64,k:k});klumpen(0,-1,4,5,C.knochen,{rau:.05,v:.7});kasten(-5,-10,3,4,UM);kasten(3,-10,3,4,UM);[-1,1].forEach(function(s){for(var a=0;a<5.2;a+=.05){var r=11-a*1.3;kasten(s*(13+Math.cos(a+2.4)*-r*.9)-1,-10-Math.sin(a+2.4)*r,3,3,C.ton[2+(a*4|0)%2])}})},[22,5]],
 laute:[100,50,function(){klumpen(-14,-6,20,12,C.holz,{rau:.02,v:.62,korn:.1});klumpen(-10,-7,5,3.4,C.holz,{rau:0,v:0,korn:0});brett(4,-9,34,-15,5,C.leder,{v:.6});brett(34,-15,42,-9,5,C.leder,{v:.5});for(var i=0;i<3;i++)linie(-22,-8+i*2,32,-17+i*2,C.knochen[5]);linie(-22,-6,-28,-34,C.holz[6],2);kasten(-31,-36,3,7,C.mohn[2]);kasten(-26,-36,3,7,C.mohn[3])},[34,6]],
 ball:[40,30,function(){klumpen(0,-6,9,9,C.leder,{rau:.02,v:.66,korn:.08});linie(-8,-7,8,-5,C.leder[1]);linie(-1,-14,1,2,C.leder[1]);[[-4,-4],[0,-2],[4,-3]].forEach(function(q){kasten(q[0],q[1],2,4,UM)})},[10,4]],
 fingerhut:[60,70,function(k){for(var n=0;n<3;n++){var x=-13+n*13,h=30+hs(n,k,1)*12;linie(x*.6,3,x,-h,C.satt[3],2);for(var i=0;i<6;i++){var s=i&1?2:-3,y=-h+i*4.4;klumpen(x+s,y,3.4,3,C.lila,{rau:.05,v:.62,korn:.05});P(x+s,y+2,C.lila[0])}klumpen(x*.6,1,7,3,C.satt,{v:.5,k:n})}},[16,4]],
 salz:[60,44,function(){// Salzleckstein, von sehr großer Zunge benutzt
   klumpen(0,-8,15,13,C.weiss,{rau:.08,v:.42,korn:.12,unten:4});klumpen(5,-11,8,8,C.weiss,{rau:.02,v:.66,korn:.03});klumpen(7,-12,4,5,C.weiss,{rau:0,v:.3,korn:.03});for(var i=0;i<4;i++)linie(-9+i*3,-15,-11+i*3,-3,C.weiss[0])},[16,5]],
 glas:[50,40,function(){// ein Topf Honig, der Löffel steckt, die Hand fehlt
   klumpen(0,-8,10,11,C.ton,{rau:.03,v:.6,korn:.08,unten:2});kasten(-8,-19,17,4,C.ton[5]);kasten(-6,-18,13,2,C.gelb[1]);for(var i=0;i<3;i++)kasten(-6+i*5,-16,3,5+i*3%7,C.gelb[2]);brett(3,-20,10,-34,3,C.holz,{v:.7})},[12,4]]};
var STETS=['fell','buch'],WECHSEL=['klee','hufeisen','glocke','korb','kranz','floete','krug','rechen','eimer','nest','fladen','distel','puste','pfeile','drachen','widder','laute','ball','fingerhut','salz','glas'];
function sprite(n,k){var S=vorrat.S,q=n+'_'+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+44,e[0]>>1,e[1]-8,function(){e[2](k)},{fuss:e[3],schnee:3}))}
function buschel(k){var S=vorrat.S,n='gras'+k;return S[n]||(S[n]=bild(70,56,35,46,function(){var i;halme(-6,0,13,30,C.hoch,k);halme(8,2,13,24,C.wiese,k+3);halme(-2,4,16,17,C.hoch,k+5);for(i=0;i<4;i++)if(k<3){var x=-15+i*10,y=-15-hs(i,k,2)*16;linie(x,y,x,2,C.wiese[3]);bluete(x,y,(k*2+i%2)%5,1)}},{fuss:[17,5],um:0}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:Math.round(x),y:Math.round(y),male:function(g){stelle(g,typeof n==='string'?sprite(n,k|0):n,flip)}})}
 ['maulwurf','picknick','joch','mahd'].forEach(function(n){var q=L[n];if(L.trocken(q.x,q.y,40)&&!L.nah(q.x,q.y,20))setze(n,q.x,q.y,0)});setze('frei',L.beet.x+190,L.beet.y+66,0);
 function platz(n,k,m){for(var t=0;t<70;t++){var x=260+z()*1560,y=420+z()*770;if(!L.trocken(x,y,46)||L.nah(x,y,16)||Math.hypot((x-1040)/250,(y-808)/96)<1||!frei(L,x,y,66)||!frei(L,x+44,y,30)||L.zo.some(function(q){return Math.abs(q.x-x)<q.bx+50&&Math.abs(q.y-y)<q.by+34})||A.some(function(q){return Math.hypot(q.x-x,(q.y-y)*1.4)<(m||90)}))continue;setze(n,x,y,k);return}}
 STETS.forEach(function(n){platz(n,0,130)});
 for(i=0;i<13&&Wa.length;i++){n=Wa.splice(Math.floor(z()*Wa.length),1)[0];platz(n,Math.floor(z()*3),104)}
 for(i=0;i<5;i++)platz(['puste','distel','fingerhut'][i%3],1+i,90);
 // Hohe Halme mit Blumen: am Rand dicht, am Bach als Schilf
 for(i=0;i<70&&A.length<59;i++){var s=i%5,x,y;if(s===4){y=420+z()*840;x=L.bach(y)+(z()<.5?-1:1)*(L.bw(y)+16)}else if(s<2){x=s?1870+z()*170:40+z()*170;y=420+z()*850}else{x=90+z()*1900;y=s===2?352+z()*34:1218+z()*66}
  if(H.nass(x,y)>-14||s!==4&&!L.trocken(x,y,16)||L.nah(x,y,20)||y<400&&Math.abs(x-L.gx)<130||Math.abs(y-L.quer(x))<40||!frei(L,x,y,30)||L.zo.some(function(q){return Math.abs(q.x-x)<q.bx&&Math.abs(q.y-y)<q.by+20}))continue;setze(buschel(i%4),x,y,0,z()<.5)}
 return A}

// ── Vordergrund: hohes Gras und Blumen ganz nah, ein Zaunpfosten mit einem beruhigenden Brett ──
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,see=b.wasser===3,sx=420+z()*1240;
 function an(B,x,y,f){stelle(g,B,f,Math.round(x),Math.round(y))}
 if(!see){var sch=bild(300,130,150,112,function(){brett(-96,-88,-94,16,13,C.grau,{k:4,v:.5,zack:6});brett(98,-84,96,16,13,C.grau,{k:5,v:.42,zack:6});schild(0,-92,232,[H.t('vorn1'),H.t('vorn2')],2,.015)},{um:2,schnee:6});an(sch,sx,V+134)}
 var B=bild(2080,150,0,0,function(){for(n=0;n<2600;n++){var q=n/2600;x=z()*2100-10;var h=(see?26:34)+z()*46+rau(x/70,1,b.seed%91)*30-(Math.abs(x-sx)<135&&!see?44:0),r=see?C.klee:rau(x/90,3,8)>.5?C.hoch:C.wiese,ne=(z()-.42)*26,w=q>.5?3:2,o=q*3.2;for(i=0;i<h;i++){var t=i/h;kasten(x+ne*t*t,V*0+152-i,t>.7?1:t>.35?2:w,1,r[Math.min(7,o+t*3.4-.6+(n&1)*.6|0)])}if(r===C.hoch&&n%6===0&&h>50)kasten(x+ne-1,150-h,3,9,C.hoch[6])}
   if(!see)for(n=0;n<(b.schnee?9:74);n++){x=z()*2080;y=44+z()*62;if(Math.abs(x-sx)<140&&y<98)y=100+z()*18;i=Math.floor(rau(x/130,5,b.seed%77)*7)%5;linie(x,y,x+(z()-.5)*10,150,C.wiese[3],2);if(i===4||i===1&&n%2)for(q=0;q<6;q++)klumpen(x+(q&1?3:-3),y+q*6,5,4.4,C[BLUETE[i]],{rau:.06,v:.66-q*.03,korn:.08,k:q});else bluete(x,y,i,3)}
  },{um:1,ohneSchnee:0});g.drawImage(B.c,0,V)}

// ── Bewegtes: Wind als Welle im Gras, Pusteblumen, Glitzern auf dem Bach, Wolkenschatten; nachts blinkt Tau. Klein halten: jedes Teil kostet Zeit je Bild ──
function leben(){var L=LA,z=H.zufall(7),A=[],i;
 function ort(m,x0,x1,y0,y1){for(var t=0;t<60;t++){var x=x0+z()*(x1-x0),y=y0+z()*(y1-y0);if(L.trocken(x,y,60)&&!L.nah(x,y,30)&&frei(L,x,y,70)&&!L.zo.some(function(q){return Math.abs(q.x-x)<q.bx+50&&Math.abs(q.y-y)<q.by+30})&&!A.some(function(q){return Math.hypot(q.x-x,q.y-y)<m}))return[Math.round(x),Math.round(y)]}return null}
 for(i=0;i<2;i++)(function(i){var p=ort(300,i?1300:380,i?1720:800,i?960:600,i?1180:700);if(!p)return;A.push({x:p[0]-54,y:p[1]-30,b:108,h:38,n:9,fps:8,pause:2.2+i,male:function(g,k){g.drawImage(bild(108,38,54,30,function(){for(var j=0;j<34;j++){var x=-46+hs(j,i,1)*92,h=9+hs(j,i,2)*9,y=(j/34-.5)*13,q=(x+46)/92*5+1-k,w=k&&k<8?Math.exp(-q*q*.7):0;for(var s=0;s<h;s++)P(x+w*s*s/h*.8+s*.12,y-s+w*s*.25,C.hoch[Math.min(7,2+(s/h*3.4|0)+(j&1)+(w>.5?1:0))])}},{um:0}).c,0,0)}})})(i);
 (function(){var p=ort(200,760,1330,600,1000)||[1040,700],n=15;A.push({x:p[0]-14,y:p[1]-76,b:92,h:80,n:n,fps:8,pause:2.6,vorn:true,male:function(g,k){for(var j=0;j<5;j++){var q=klemm((k-j*.8)/(n-4)),x=6+q*(56+j*5),y=60-q*(34+j*6)+Math.sin(q*7+j)*4;if(!k||q<=0||q>=1)continue;H.R(g,x-2,y-3,5,1,'#f6f6ea');H.R(g,x-1,y-4,3,1,'#ffffff');H.R(g,x,y-2,1,4,'#cfcfba');H.R(g,x,y+2,1,2,'#4a3a22')}}})})();
 (function(){var y=560+z()*90,x=L.bach(y);if(!H.nass||H.nass(x,y)>0||L.nah(x,y,30))return;A.push({x:Math.round(x)-20,y:Math.round(y)-30,b:44,h:60,n:6,fps:5,hell:nacht,male:function(g,k){for(var j=0;j<9;j++){var q=(hs(j,1,4)+k/6)%1,Y=q*58,X=22+L.bach(y-30+Y)-x+(hs(j,2,4)-.5)*22;H.R(g,X,Y,hs(j,3,4)<.4?5:3,1,nacht?'#9fc4f0':abend?'#ffe2a8':'#e6fbfa')}}})})();
 if(nacht){var p=ort(200,800,1280,620,980)||[1040,960];A.push({x:p[0]-50,y:p[1]-22,b:100,h:44,n:8,fps:4,hell:true,male:function(g,k){for(var j=0;j<14;j++){var q=(k+hs(j,1,6)*8|0)%8,x=6+hs(j,2,6)*86,y=6+hs(j,3,6)*32;if(q<3){H.R(g,x,y,2,2,'#dcecff');if(q===1){H.R(g,x-2,y,6,1,'#8fb4ea');H.R(g,x,y-2,1,6,'#8fb4ea')}}}}})}
 else if(!abend)A.push({x:820,y:872,b:250,h:84,n:16,fps:5,male:function(g,k){var a=k/16*6.283,dx=Math.cos(a)*34,dy=Math.sin(a)*8;g.fillStyle='rgba(16,32,20,.13)';for(var y=0;y<84;y+=2)for(var i=0;i<2;i++){var v=(y-42-dy)/(i?24:32),w=v*v<1?Math.sqrt(1-v*v)*(i?54:86)+(rau(y/7,i,3)-.5)*10:0;if(w>2)g.fillRect(Math.round((125+dx-w)/2)*2,y,Math.round(w)*2,2)}}});
 return A}

// ── Licht: Sonne oder Mond stehen am Himmel und leuchten dort ──
function licht(b){if(b.zeit==='tag')return{};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b)),x=1040-L.s*430;if(b.zeit==='abend')return{richtung:[L.s*-1.05,.24],farbe:[1,.85,.62],quellen:[{x:x,y:92,r:420,farbe:[.3,.24,.16],kraft:1}]};
 return{farbe:b.schnee?[.44,.52,.7]:[.55,.66,.92],quellen:[{x:x,y:52,r:190,farbe:[.75,.7,.5],kraft:1}]}}
var LA=null;
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat.S={};LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'grasland',dinge:dinge,ferne:function(g,b1,H1){start(b1,H1);ferne(g)},boden:function(g){boden(g)},male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
