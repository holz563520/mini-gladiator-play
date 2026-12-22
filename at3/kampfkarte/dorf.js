// WAS DIE DATEI TUT: Kampfkarte „Dorf“ (KF16, KAMPFKARTEN_FAHRPLAN.md): Strohdachhäuser um einen Lehmplatz. Idee: Hier kennt jeder jeden. Das ist das Problem. Alles beobachtet alles.
// Gemalt wie wald2.js: Punkt für Punkt in einen Puffer Z, Farbreihen dunkel → hell, Licht von links oben, danach Umriss.
//  · lage(b,H): wo alles steht, reine Rechnung auch für den Kampfkern; die Tageszeit ändert daran nichts. Nachts ist genau ein Fenster hell (o.hell).
//  · Hohes steht nur außerhalb der Kampffläche oder als Hindernis. Kleinigkeiten: STETS liegt immer da, WECHSEL je Fundort zum Teil.
(()=>{'use strict';
var H,b,Z,hs,rau,abend=false,nacht=false;

// Kurznamen: P Punkt · ks Kasten · ln Linie · bt Brett (Zahl statt o = Helligkeit, negativ = rund) · kp Klumpen (Zahlen statt o = Helligkeit, Rauheit) · T Farbe aus einer Reihe
var{abs,atan2,asin,ceil,cos,floor,hypot,max,min,pow,round,sin,sqrt}=Math;
// ── Farben ──
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var eiche=R('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),
 balken=R('1c130d 2b1d13 3b291b 4c3624 5e442e 71543a 866749'),
 laubA=R('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),
 laubB=R('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),
 kraut=R('1f3a2a 2f5139 43694a 5b825c 779b71 97b48b b8cda9'),
 moos=R('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352'),
 gras=R('24391a 304b1f 3f5f27 507331 64873d 7a9b4c 94af61'),
 klee=R('1f3a22 2a4b2a 386034 487540 5b8a4d 729e5e 8db375'),
 lehm=R('4d3823 614830 765a3d 8a6c4a 9d7e58 ae9068 bfa37b d0b792'),
 pfad=R('4a3420 5d442b 715538 846746 977955 a98b65 ba9e78'),
 erde=R('2a1c12 3a281a 4a3422 5b412b 6d5036 806143 947454'),
 schlamm=R('241a12 32251a 423224 53402e 65503b 776149'),
 halme=R('3f2c14 5c421d 7a5b28 967336 b08c46 c7a559 dbbd72 ecd692'),
 altstroh=R('30271a 473924 5f4d32 776241 8f7852 a68e64 bca57a d0bc93'),
 himmel=R('1e2e30 2b4042 3d5759 557274 728f8f 94adab b9cbc6'),
 stein=R('2a2822 3d3a32 524e43 676256 7d7769 938c7c a9a190 beb6a4 d3ccba'),
 holz=R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 birke=R('6f6a60 938d81 b2ac9f cbc6b9 dedacd ebe8dd f5f3ea'),
 schnitt=R('6d4a28 8c6438 a87e4a c2985f d7b27a e8cb98'),
 eisen=R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 messing=R('4a3210 6e4d1a 957028 bb9238 dab552 f2d886'),
 knochen=R('51452f 7a6a4b a08f6b bfae88 d8caa6 eadfc2 f7f0dc'),
 leder=R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 rotton=R('3a180e 582818 783a22 984e2f b46640 cb8257 e0a378'),
 stoff=R('3a1512 5a201a 7c2f25 9b4433 b65e48 cd7f66'),
 blau=R('142533 1e384b 2b5068 3c6a85 5587a0 7ca8ba a8c8d2'),
 tuch=R('77705f 9a927e b9b19b d3ccb7 e6e0ce f4f0e2'),
 seil=R('33261a 4e3c28 6d563a 8c7250 aa8f69 c6ac86'),
 schnee=R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 rosa=R('5a1730 84284a ae4468 d06a88 e898ac f6c8d2'),gelb=R('6a4608 966810 c2901c e0b430 f4d45c fcec9c'),lila=R('2e1c4c 4a3072 6a4c98 8e70b8 b49ad2 d6c6e8');
var PUTZ=[R('7a6e58 95886f aea088 c6b99f d9cdb4 e7dec8 f3edda'),R('6e5026 87652f a37d3e bc9650 cfac66 dfc182 ecd6a2'),R('6f4034 8a5444 a46a57 ba816d cc9984 dcb19e eacabb'),R('4c5c62 61737a 788b91 90a2a6 a8b8ba bfccca d5ddd8'),R('565f42 6c7655 838d69 9aa37f afb796 c4caad d8dcc6')],
 LADEN=[blau,stoff,laubA,rotton,lila];
var UM=hex('17100b'),INK=hex('1a0e08'),NACHT=hex('0d0a0c');

function rr(x,y,k){return rau(x,y,k)-.5}
function hh(x,y,k){return hs(x,y,k)-.5}
// ── Punkte ──
function puffer(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=floor(x)-Z.x;y=floor(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=floor(x)-Z.x;y=floor(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=floor(v*n+hh(x>>1,y>>1,77)*.5);return r[i<0?0:i>=n?n-1:i]}
function ks(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function ln(ax,ay,bx,by,c,w){var n=ceil(max(abs(bx-ax),abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)ks(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
function strecke(ax,ay,bx,by,w,f){var L=hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=abs(dy)*m+1,Y=abs(dx)*m+1,
 x0=max(floor(min(ax,bx)-X),Z.x),x1=min(ceil(max(ax,bx)+X),Z.x+Z.b-1),y0=max(floor(min(ay,by)-Y),Z.y),y1=min(ceil(max(ay,by)+Y),Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
// Brett, Balken oder Ast. o: v Helligkeit, k Seed, rund, zack (ausgefranste Enden), w2 Dicke am Ende B, rinde (grobe Furchen)
function bt(ax,ay,bx,by,w,r,o){o=o||{};if(+o)o={rund:o<0,v:abs(o)};var k=o.k|0,L=hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
 strecke(ax,ay,bx,by,max(w,o.w2||0),(x,y,s,t)=>{var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(floor(t/3),k,8)*z||L-s<hs(floor(t/3),k,9)*z))return;
  var v=v0+rr(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;P(x,y,T(r,v,x,y))})}
function kp(cx,cy,rx,ry,r,o,ra){o=+o===o?{v:o,rau:ra}:o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=floor(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=floor(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+rr(x/(rx*.6+2),y/(ry*.6+2),k+40)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sqrt(1-q)*.1+rr(x/4,y/3.4,k+41)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.moos&&v+rr(x/9,y/6,k+42)*1.1<-.72+o.moos?T(moos,l+.05+hh(x>>1,y>>1,k)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/max(rx,ry))ks(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

function mal(n,f){for(var i=0;i<n;i++)f(i)}
function fl(a,b,c,d,f){for(var y=c;y<d;y++)for(var x=a;x<b;x++)f(x,y)}
// ── Bilder: Puffer malen, Umriss, Schnee, Schlagschatten am Boden → Zeichenfläche mit Nullpunkt ax,ay ──
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 if(nacht)mond(d,.42);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// ── Schrift: Pixelschrift als harte Punkte, k = Größe eines Schriftpunkts, schief = Steigung ──
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function tx(s,x,y,k,c,q,l){text(H.t(s),x,y,k,c,q,l)}
function text(s,cx,y,k=1,c=INK,schief,licht){var w=wort(s),x0=round(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)ks(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));ks(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=hh(k,i,51)*8,m=hh(k,i,52)*8;bt(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||holz,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{ks(cx+q,Y+s*q-1,2,2,eisen[1]);P(cx+q,Y+s*q-1,eisen[6])})}}
// ── Wo alles steht (reine Rechnung) ──
var MW=104,MD=126;      // Höhe der Hauswand und des Dachs
function lage(b,H){var r=H.zufall(1),L=[],i,x,y,n,q;
 function weg(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<30+m}
 L.weg=weg;
 // Gasse zum Horizont, daneben das große Schild
 var px=round(690+r()*560),ms=r()<.5?-1:1;L.px=px;L.gasse=y=>px+(1040-px)*min(1,max(0,(y-330)/260))+sin(y/70+px)*9;
 var sx=px+ms*138,z0=min(px-54,sx-104),z1=max(px+54,sx+104);if(H.lauf&&H.lauf.ausgang.some(a=>a>z0-90&&a<z1+90)){sx=-999;z0=z1=px}L.sx=sx;L.sy=377;var TABU=[[sx,100]];
 function haus(x,y,w,o){var v=floor(r()*1e6),f=o.form==null?+(r()<.38):o.form,s=r()<.5?-1:1,tx=f?s*w*.2:s*w*(.02+r()*.12),D=Object.assign({art:'haus',x:round(x),y:round(y),w:round(w),form:f,farbe:v%5,laden:(v>>3)%5,dach:v>>5&3,v:v,tx:round(tx),kam:(r()<.5?-1:1)*w*.25,mb:round(w)+150,mh:400,zier:1},o);
  D.fx=f?[round(-s*w*.21)]:[round(tx-w*.31),round(tx+w*.31)].filter(q=>abs(q)<w/2-30);D.zu=!f&&v%3===0?v&1:-1;L.push(D);return D}
 // hintere Reihe: Häuser, dazwischen Lücken mit Baum, Anschlagbrett, Abort oder Wäscheleine
 var F=['leine','brett','baum','abort','baum'],nr=0,fo=r()<.5?1:0;x=-90+r()*70;for(n=0;x<2110&&n<20;n++){var w=226+r()*66,g=n%2?152:50+r()*16;
  if(x+w+26>z0&&x<z1){if(z0-x>150){L.push(luecke('baum',(x+z0)/2-6))}x=z1+34;n--;if(z0===z1)z0=z1=-999;else z0=z1=-999;continue}
  y=326+r()*34;if(!H.lauf||H.lauf.frei(x+w/2,y,70,250)&&H.lauf.frei(x-9,y,40,250)&&H.lauf.frei(x+w+9,y,40,250)){haus(x+w/2,y,w,{nr:nr++,form:(n+fo)%3===1?1:0,hinten:1})}x+=w+g;
  if(g>100&&x<2060){q=F.shift();if(q&&(x-g/2<z0-60||x-g/2>z1+60||z0<0))L.push(luecke(q,x-g/2))}else if(x<2080)L.push({art:'flecht',x:round(x-g/2),y:334,w:g+26,mb:260,mh:200,zier:1,v:n})}
 function luecke(q,x){return{art:q==='baum'?'linde':q,x:round(x),y:q==='baum'?316:q==='leine'?350:372,mb:q==='baum'?320:220,mh:q==='baum'?400:240,zier:1,v:floor(r()*1e5)}}
 L.forEach(o=>{if(o.art==='brett'||o.art==='leine')TABU.push([o.x,86])});L.weg0=L.filter(o=>o.y<390&&weg(o.x,o.y,40,150)&&H.lauf&&o.art!=='haus');L.weg0.forEach(o=>{L.splice(L.indexOf(o),1)});
 // links und rechts: je zwei Häuser, dazwischen Baum, Zaun oder Abort; der Weg bleibt frei
 [-1,1].forEach((s,k)=>{[[650+r()*26,'haus'],[k?960+r()*30:935,k?'linde':'abort'],[1238+r()*20,k===(b.seed&1)?'haus':'linde']].forEach((e,j)=>{var hw=e[1]==='haus'?214+r()*30:90,x=e[1]==='haus'?48-r()*18:e[1]==='abort'?120:(j>1?18:64)+r()*26;x=s<0?x:2080-x;if(weg(x,e[0],e[1]==='haus'?80:40,e[1]==='abort'?120:240))return;
   if(e[1]==='haus')haus(x,e[0],hw,{form:1,nr:9,rand:s});else L.push({art:e[1],x:round(x),y:round(e[0]),mb:e[1]==='linde'?320:220,mh:e[1]==='linde'?400:240,zier:1,v:floor(r()*1e5),rand:s})})});
 // das eine helle Fenster: hintere Reihe, am nächsten zur Mitte
 q=null;L.forEach(o=>{if(o.art==='haus'&&o.hinten&&(!q||abs(o.x-1040)<abs(q.x-1040)))q=o});if(q){q.hell=1;q.zu=-1}
 // Hindernisse: höchstens 14, mit Platz für einen Mann dazwischen
 var G=[];function platz(art,R0,ys,o){for(var t=0;t<90;t++){var x=round(268+r()*1544),y=round(ys[0]+r()*(ys[1]-ys[0]));if(x>590&&x<1490&&y>610&&y<985||y-R0<866&&y+R0>736||x-R0<224||x+R0>1856||o&&o.breit&&TABU.some(q=>abs(q[0]-x)<q[1]+o.breit)||weg(x,y,R0+8,o&&o.hoch||0)||abs(x-L.gasse(y))<R0+46&&y<640||G.some(q=>hypot(q.x-x,q.y-y)<q.r+R0+(t<50?122:97)||q.hoch&&abs(q.x-x)<q.hoch*.36&&y<q.y&&y>q.y-q.hoch||o&&o.hoch&&abs(q.x-x)<o.hoch*.36&&q.y<y&&q.y>y-o.hoch))continue;
   var d=Object.assign({art:art,x:x,y:y,r:R0,hp:9999,mb:240,mh:240,v:floor(r()*1e6)},o);G.push(d);return d}}
 var oben=[430,690],unten=[920,1180];
 platz('brunnen',44,r()<.5?oben:unten,{mh:270});platz('maibaum',16,[450,640],{mb:280,mh:560,hoch:150,breit:70});platz('ofen',42,oben,{mb:270});platz('ausguck',24,[440,640],{mb:330,mh:470,hoch:320,breit:122});platz('stoss',38,unten);platz('trog',32,unten);platz('huette',30,unten);platz('karren',38,r()<.5?oben:unten);
 platz('zaun',30,unten,{n:1});platz('zaun',30,oben);platz('heu',36,unten);platz('fass',20,oben);platz('taube',13,unten,{mh:280,hoch:170});platz('fass',20,unten,{n:1});
 G.forEach(o=>{L.push(o)});
 // Pfützen und Futterstellen
 L.pf=[];L.futter=[];for(i=0;i<90&&L.pf.length+L.futter.length<7;i++){x=290+r()*1500;y=430+r()*760;if(weg(x,y,34)||!frei(L,x,y,84)||L.pf.concat(L.futter).some(q=>hypot(q[0]-x,q[1]-y)<230))continue;if(L.futter.length<3&&i%2)L.futter.push([x,y,60+r()*26,30+r()*12]);else L.pf.push([x,y,30+r()*36,11+r()*12])}
 return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{var br=o.art==='haus'?o.w/2+26:o.art==='ausguck'||o.art==='linde'?120:o.art==='maibaum'?34:52,ho=o.art==='haus'?240:o.art==='ausguck'||o.art==='linde'?310:o.art==='maibaum'?330:o.art==='taube'||o.art==='abort'?140:o.art==='brunnen'?120:70;return hypot(o.x-x,o.y-y)<m||abs(o.x-x)<br&&y<o.y+8&&y>o.y-ho})}
// Laubwolke aus Ballen [x,y,rx,ry], von hinten nach vorn: erst eine schattige Unterlage, darauf Blätter von oben nach unten, jedes mit heller Ober- und dunkler Unterkante
var DAB=['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111'].map(s=>s.split(','));
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;grund=grund||.56;B.forEach(q=>{y0=min(y0,q[1]-q[3]);y1=max(y1,q[1]+q[3])});
 B.forEach((q,i)=>{function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=floor(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=floor(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+rr(x/9,y/8,k+i)*.5)P(x,y,T(r,licht(u,v,y)-.16+rr(x/8,y/6,k+7)*.2,x,y))}
  var m=round(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var br=sqrt(max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*br;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+hh(n,k,3)*.3+rr(x/15,y/11,k+9)*.22,D=DAB[n%5],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),x|0,y|0))}})}
// Stamm mit Wurzelanlauf. o: h Höhe, w halbe Dicke, bieg, moos
function stamm(o,r,k){for(var y=-o.h;y<26;y++){var q=-y/o.h,w=o.w*(1-.3*q)+(y>-46?pow((y+46)/46,2.2)*o.w*.62:0),m=(o.bieg||0)*q*q;if(y>4)w*=max(0,1-(y-4)/22);
  for(var x=floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,zack=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+rr(y/7,u>0?1:9,k)*.12||y>(4+zack)+(1-abs(u))*8)continue;
   var f=rau((x-m)/w*4.6+rau(y/26,x/30,k+2)*1.6,y/24,k+1),v=.56-u*.3+(f-.5)*.46-max(0,q-.7)*.5-(y>8?.1:0);if(f<.3)v-=.12;
   var mo=o.moos&&u<.5&&rau(x/10,y/16,k+5)+(y>-50?.22:0)-q*.5>.62;
   P(x,y,mo?T(moos,v+hh(x>>1,y>>1,k)*.25,x,y):T(r,v,x,y))}}}function ast(ax,ay,bx,by,w,r,k){bt(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<5;i++){var s=i%2?1:-1,x=s*w*(.5+hs(k,i,1)*.5),l=w*(.7+hs(k,i,2)*.7);bt(x*.7,0,x+s*l,8+hs(k,i,3)*12,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.46})}}
function baum(k,h,l,obst){var r=eiche,bi=hh(k,2,1)*22,i,B=[],F=[],t=-h-70;mal(5,i=>{B.push([bi+(i-2)*36+hs(k,i,4)*14,t+24-sin(i/4*3.14)*34+hs(k,i,5)*14,38,31])});for(i=0;i<7;i++){var a=i*2.4+k;F.push([bi+cos(a)*(30+hs(k,i,6)*40),t+sin(a)*(20+hs(k,i,7)*20)-6,30+hs(k,i,8)*12,24+hs(k,i,9)*10])}
 krone(B,l,k,.4);wurzelfuss(r,20,k);stamm({h:h,w:18,bieg:bi,moos:1},r,k);ast(bi-5,-h+22,bi-58,-h-46,13,r,k);ast(bi+5,-h+16,bi+54,-h-52,12,r,k+1);ast(bi,-h+8,bi+5,-h-66,13,r,k+2);F.sort((p,q)=>p[1]-q[1]);krone(F,l,k+20,.6);
 if(obst)for(i=0;i<22;i++){a=F[i%7];var x=a[0]+hh(k,i,11)*a[2]*1.5,y=a[1]+(hs(k,i,12)-.4)*a[3]*1.3;kp(x,y,3.6,3.6,stoff,{rau:.05,v:.72,korn:.05});P(x-1,y-2,hex('f8d0b8'))}}

// ── Strohdach: Lagen von unten nach oben, jede mit ausgefranstem Rand und Schatten auf der Lage darunter ──
// kante(q) → [links, rechts] auf Höhe q (0 First, 1 Traufe)
function stroh(y0,y1,kante,k,alt,flick){var h=21,n=ceil((y1-y0)/h),c,x,y,e,EK=[],bi=k%7*.4;function sag(x){return round(rau(x/58,3,k)*9-4+sin(x/40+bi)*1.6)}
 for(c=n-1;c>=0;c--){var yt=y0+c*h-3,yb=y0+(c+1)*h,letzte=c===n-1;e=kante(min(1,(c+1)/n));for(x=floor(e[0]-9);x<=e[1]+9;x++){var S=sag(x),lang=hs(x>>1,c,k)*7+rau(x/11,c,k+1)*7+(hs(x>>2,c,k+2)<.07?-9:0)+(letzte?hs(x,c,k+5)*4:0),un=yb+lang;
   for(y=yt;y<un;y++){var E=EK[y-y0+3]||(EK[y-y0+3]=kante(max(0,min(1,(y-y0)/(y1-y0))))),fr=(hs(y>>1,c,k+3)-.3)*8;if(x<E[0]-fr||x>E[1]+fr)continue;var u=(x-(E[0]+E[1])/2)/((E[1]-E[0])/2+1),q=(y-yt)/(un-yt),F=flick&&abs(x-flick[0])<34+rau(y/6,1,k)*9&&abs(y-flick[1])<22+rau(x/6,2,k)*7;
    var v=.4+q*.2-u*.11+rr(x/1.5,y/19+c*3,k+c)*.62+rr(x/46,y/26,k+7)*.24-(q<.2?.1:0);if(F)v+=.1;
    var mo=!F&&alt&&rau(x/24,y/13,k+9)+(c<2?.06:0)>.7;P(x,y+S,T(mo?moos:F?halme:alt?altstroh:halme,v,x,y))}
   for(y=0;y<(letzte?0:5);y++)ton(x,floor(un)+S+y,.62+y*.06)}}
 // First: aufgesetzte Kappe, mit Haselruten festgesteckt
 e=kante(0);for(x=floor(e[0]-10);x<=e[1]+10;x++){S=sag(x);un=y0+15+abs((x+k)%22-11)*.5+hs(x>>1,9,k)*3;for(y=y0-8;y<un;y++)P(x,y+S,T(alt?altstroh:halme,.62-(y-y0+8)/60+rr(x/1.6,y/9,k+4)*.5,x,y));ton(x,un+S,.6);ton(x,un+S+1,.7);ton(x,un+S+2,.8);P(x,y0+3+S+abs(x%16-8)*.7,holz[2]);P(x,y0+9+S-abs(x%16-8)*.7,holz[3])}
 return sag}
function kamin(x,y0,y1,k){for(var y=y0;y<y1;y++)for(var i=-14;i<15;i++){var ze=floor((y-y0)/8),sp=floor((i+20+(ze&1)*6)/12),f=(y-y0)%8===0||(i+20+(ze&1)*6)%12===0;P(x+i,y,f?stein[1]:T(stein,.6-i*.018+hh(sp,ze,k)*.35-(y<y0+16?.25*(1-(y-y0)/16):0),x,y))}ks(x-17,y0-3,35,6,stein[5]);ks(x-17,y0-3,35,2,stein[7]);ks(x-17,y0+2,35,1,stein[2]);ks(x-11,y0-6,23,3,balken[1])}
// Fenster, Mitte x, Unterkante y. o: hell, zu (vernagelt), spalt (geschlossen, ein Laden steht 0–5 Punkte offen), offen, farbe
function fenster(x,y,w,h,o){var l=o.farbe||blau,i,j,k=x*3+y;ks(x-w/2-3,y-h-3,w+6,h+6,balken[2]);ks(x-w/2-3,y-h-3,w+6,1,balken[5]);ks(x-w/2-6,y+2,w+12,5,holz[5]);ks(x-w/2-6,y+6,w+12,1,holz[2]);
 for(j=0;j<h;j++)mal(w,i=>P(x-w/2+i,y-h+j,o.hell?T(gelb,(nacht?.82:.5)-hypot(i-w/2,j-h*.6)/w*.5,i,j):j<h*.3&&i>w*.55?blau[1]:NACHT));
 if(o.hell&&nacht){ks(x-w/2,y-h,4,h,stoff[3]);ks(x+w/2-7,y-h,7,h,stoff[3]);ks(x+w/2-9,y-h+9,3,h-15,stoff[2])}
 if(!o.zu&&o.spalt==null){ks(x-1,y-h,2,h,balken[3]);ks(x-w/2,y-h*.52,w,2,balken[3])}
 function blatt(a,br){for(j=0;j<h+4;j++)for(i=0;i<br;i++){var f=i%6===0;P(a+i,y-h-2+j,f?l[1]:T(l,.56-(j/h)*.1+rr(i/3,j/12,k)*.3,i,j))}ks(a,y-h+4,br,3,l[2]);ks(a,y-9,br,3,l[2]);ks(a,y-h+3,br,1,l[5])}
 if(o.zu){mal(4,i=>bt(x-w/2-7-hs(i,k,1)*4,y-h+4+i*h/3.4+hs(i,k,2)*5-3,x+w/2+7+hs(i,k,3)*4,y-h+4+i*h/3.4+hs(i,k,4)*7-3,8,holz,{v:.52,k:k+i,zack:4}));ks(x-3,y-h*.45,5,4,NACHT);ring(x,y-h*.45+2,3.4,3,schnitt[5])}
 else if(o.spalt!=null){blatt(x-w/2,w/2-o.spalt);blatt(x+(o.spalt>>1),w/2-(o.spalt>>1));if(o.spalt)ks(x-o.spalt,y-h,o.spalt+(o.spalt>>1),h,NACHT);else ks(x-1,y-h,2,h,l[0]);[-w/4,w/4].forEach(q=>{P(x+q,y-h*.6,NACHT);ks(x+q-1,y-h*.6+1,3,2,NACHT);P(x+q,y-h*.6+3,NACHT)})}
 else{blatt(x-w/2-19,16);blatt(x+w/2+3,16)}}
// Fernrohr aus einem Fenster
function rohr(x,y,s,l,st){var ex=x+s*l,ey=y+l*(st||0);bt(x,y,ex,ey,6,messing,-.6);bt(x+s*l*.5,y+l*.5*(st||0),ex,ey,9,messing,-.55);bt(ex-s*4,ey-(st||0)*4,ex,ey,12,messing,-.75);ks(ex-1,ey-3,2,6,blau[6])}
function tuer(x,k,o){var h=86,w=44,i,j,l=o.farbe;ks(x-w/2-5,-h-5,w+10,h+3,balken[2]);ks(x-w/2-5,-h-5,w+10,2,balken[5]);for(j=0;j<h-2;j++)mal(w,i=>P(x-w/2+i,-h+j,i%11===0?holz[0]:T(o.bunt?l:holz,.44-(i/w)*.08+rr(i/2.4+(i/11|0)*9,j/18,k)*.36-(j<5?.2:0),i,j)));
 [-h+13,-24].forEach(y=>{ks(x-w/2,y,w-9,5,eisen[1]);ks(x-w/2,y,w-9,1,eisen[4])});ring(x+14,-42,3,4,eisen[5],2);ks(x+13,-34,3,5,NACHT);
 // ums Schlüsselloch blank gewetzt: hier wird viel geschaut
 for(j=-37;j<-25;j++)for(i=8;i<21;i++)if(hs(i,j,k)<.4)ton(x+i,j,1.35);ks(x+13,-34,3,5,NACHT);for(i=-w/2-9;i<w/2+9;i++)for(j=-3;j<7;j++)P(x+i,j,T(stein,j<0?.75:.42+rr(i/7,j/5,k)*.3,i,j))}
function haus(o){var w=o.w,k=o.v%997,p=PUTZ[o.farbe],F=LADEN[o.laden],x,y,i,j,alt=o.dach!==1,h=MW,top=-MW-MD,g=o.form;
 kamin(round(o.kam*(g?.62:1)),top-(g?-8:24),g?-h-20:-h-60,k);
 // Wand: Steinsockel, Putz mit Flecken, wo er fehlt schaut das Flechtwerk heraus
 function innen(x,y){return abs(x)<=w/2&&(y>=-h||g&&-y-h<(w/2-abs(x))*MD/(w/2)*.94)}
 fl(-w/2,w/2,g?top:-h-14,2,(x,y)=>{if(!innen(x,y)&&!(y>=-h-14&&!g))return;var u=x/w*2,f=rau(x/38,y/24,k),c;if(y>-15){var ze=floor(-y/7.5),sp=floor((x+ze*7+500)/17);c=(-y)%7.5<1||(x+ze*7+500)%17<1?stein[1]:T(stein,.56-u*.1+hh(sp,ze,k)*.36,x,y)}
  else if(f>.77){i=((x+900)>>2)%3;c=((y>>2)+i)%2?seil[2+(hs(x>>2,y>>2,k)*2|0)]:erde[3]}else if(f>.75)c=p[0];
  else c=T(p,.68-u*.1+rr(x/14,y/9,k+1)*.2+hh(x,y,k)*.07-(y>-36?(y+36)*.012*rau(x/8,1,k):0),x,y);P(x,y,c)});
 // Fachwerk
 var q=balken;function ba(a,b1,c1,d,m){bt(a,b1,c1,d,m||10,q,{v:.5,k:a+b1|0})}
 ba(-w/2+4,2,-w/2+4,-h-6);ba(w/2-5,2,w/2-5,-h-6);ba(-w/2,-h+2,w/2,-h+2,9);ba(-w/2,-16,w/2,-16,7);if(g){ba(0,-h,0,top+22,9);ba(-w*.25,-h,-4,-h-MD*.52,7);ba(w*.25,-h,4,-h-MD*.52,7);ba(-w*.27,-h-MD*.44,w*.27,-h-MD*.44,8)}
 [o.tx-31,o.tx+31].forEach(a=>ba(a,-15,a,-h,8));[[-1,-w/2+8],[1,w/2-9]].forEach(e=>{if(abs(o.tx-e[1])>86)ba(e[1],-h+30,e[1]-e[0]*24,-h+4,7)});
 tuer(o.tx,k,{farbe:F,bunt:k%2});if(o.nr<7)t('tuer'+(o.nr+1)).split('|').forEach((e,i)=>text(e,o.tx-1,-66+i*12,1,tuch[5],-.06))
 o.fx.forEach((X,n)=>{var z=n===o.zu,he=nacht&&o.hell&&n===0;fenster(X,-38,34,36,{farbe:F,hell:he,zu:z,spalt:z||o.hell||(k+n)%4?null:0});
  if(z||he)return;if((k+n)%4===2)rohr(X+(X<0?2:-2),-54,X<0?-1:1,34,.12);else if((k+n)%4===3){mal(7,i=>{kp(X-16+i*5.4,-34,4,3,laubA,{k:i,v:.6});kp(X-15+i*5,-38+(i%2)*3,2.6,2.6,[rosa,stoff,gelb][i%3],.7,.05)});bt(X-21,-28,X+21,-28,9,holz,{v:.5,k:4})}
  else if((k+n)%4===1){ln(X+6,-40,X+6,-14,seil[4]);kp(X+6,-10,5,6,rotton,{rau:.05,v:.6,oben:-14})}});
 if(g){// Giebelluke mit Fernrohr: von oben sieht man am besten
  var Y=-h-MD*.2;ks(-13,Y-13,26,24,q[1]);ks(-11,Y-11,22,20,NACHT);if(k%3!==1)rohr(o.rand?-o.rand*2:0,Y+1,o.rand?-o.rand:k%2?1:-1,40,.2);else{blatt2(-11,Y-11,F)}}
 function blatt2(a,b1,l){for(j=0;j<20;j++)mal(22,i=>P(a+i,b1+j,i%6===0?l[1]:T(l,.5+rr(i/3,j/9,k)*.3,i,j)));ks(-3,b1+7,5,4,NACHT)}
 // Dach mit Schatten auf der Wand
 if(!g){for(x=-w/2;x<w/2;x++)for(y=0;y<15;y++)ton(x,-h-2+y+hs(x>>2,1,k)*4,.52+y*.03);stroh(top,-h-2,q=>{var e=w/2+21-(1-q)*w*.17;return[-e,e]},k,alt,k%3?[(k%5-2)*24,-h-62]:null)}
 else giebel(w,k,alt,top);
 if(o.nr===2){bt(o.tx+44,-2,o.tx+36,-64,4,holz,-.6);mal(9,i=>ln(o.tx+44+(i-4)*.6,-12,o.tx+44+(i-4)*2.2,3,halme[3+i%3],2))}      // Besen
 if(o.nr===1||o.nr===4){bank(o.tx+(o.tx<0?72:-72),k)}}
// Bank vor dem Haus, eine Stelle blank gesessen
function bank(x){bt(x-26,-20,x+26,-20,6,holz,{v:.66,k:3});ks(x-11,-23,19,2,schnitt[5]);bt(x-20,-17,x-22,3,5,holz,.4);bt(x+20,-17,x+22,3,5,holz,{v:.4,k:2});kp(x+18,-27,4,4,rotton,.65,.05)}
function giebel(w,k,alt,top){var st=MD/(w/2)*.94,y0=top-12,br=w/2+24,c,x,y;for(x=-w/2;x<w/2;x++){var a=abs(x);for(y=0;y<13;y++)ton(x,y0+a*st+48+hs(x>>2,2,k)*5+y,.55+y*.03)}
 for(c=1;c>=0;c--)for(x=-br;x<=br;x++){a=abs(x);var S=rau(x/40,3,k)*6-3,ob=y0+a*st+c*20+S,un=ob+27+hs(x>>1,c,k)*7+rau(x/9,c,k+1)*7+(hs(x>>2,c,k)<.08?-8:0);if(a>br-7*hs(c,x>>1,k))continue;for(y=floor(ob);y<un;y++){var q=(y-ob)/(un-ob),v=.42+q*.16+(x<0?.07:-.08)+rr((x*1+(x<0?-1:1)*(y-ob)*.5)/1.6,y/15,k+c)*.6;P(x,y,T(alt&&rau(x/22,y/12,k+9)>.72?moos:alt?altstroh:halme,v,x,y))}if(!c)for(y=0;y<5;y++)ton(x,un+y,.62+y*.06)}
 for(x=-13;x<14;x++)for(y=y0-7+abs(x)*.5;y<y0+22+abs(x)*st*.8+hs(x>>1,3,k)*4;y++)P(x,y,T(alt?altstroh:halme,.6-x*.012+rr(x/1.6,y/9,k+4)*.5,x,y));bt(-15,y0+9,15,y0+9,3,holz,.3);
 // gekreuzte Giebelbretter
 bt(3,y0+6,-15,y0-17,6,holz,{v:.5,k:2,zack:3});bt(-3,y0+6,15,y0-17,6,holz,{v:.42,k:3,zack:3})}

function t(s){return H.t(s)}
function dinge(b,H){return lage(b,H).map(o=>o)}
function schild(cx,y,w,s,n,k){tafel(cx,y,w,s.length*13+3,n||s.length,0,k||3);s.forEach((e,i)=>text(t(e),cx,y+4+i*13))}
// Flechtzaun von x0 bis x1, Höhe h; loch: [[x,y]…] Gucklöcher, blank gerieben
function flecht(x0,x1,h,k,loch){var i,x,y,n=round((x1-x0)/19),d=(x1-x0)/n;for(x=x0;x<x1;x++){var p=(x-x0)/d*3.1416,ob=-h+6+rau(x/17,1,k)*8+(hs(x>>3,2,k)<.12?9:0);for(y=floor(ob);y<1;y++){var ze=floor((y+400)/6),q=(y+400)%6,s=sin(p+(ze&1)*3.1416);P(x,y,T(holz,.36+s*.2+(q<1?-.24:q<3?.12:-.03)+hh(x>>3,ze,k)*.16,x,y))}}
 mal(n+1,i=>{x=x0+i*d;bt(x+hh(i,1,k)*4,-h-5-hs(i,2,k)*9,x,5,6,eiche,{rund:1,v:.56,k:k+i,zack:3})});
 (loch||[]).forEach(l=>{kp(l[0],l[1],6.5,6,schnitt,{rau:.1,v:.7,korn:.1});kp(l[0],l[1],4,4,balken,{rau:.05,v:0,korn:0})})}
function heu(w,h,k){var x,y;fl(-w-8,w+9,-h,9,(x,y)=>{var q=(y+h)/(h+4),W=w*pow(max(0,q),.42)*(1+rr(y/9,x>0?1:2,k)*.14);if(abs(x)>W+hs(x>>1,y>>1,k)*4||y>3+hs(x>>1,2,k)*6)return;var u=x/(W+1);P(x,y,T(halme,.62-u*.22-q*.16+rr((x+y*u*.3)/1.8,(y+x*x*.006)/8,k)*.62,x,y))});mal(46,i=>{x=hh(i,1,k)*w*1.7;y=-hs(i,2,k)*h*.6;ln(x,y,x+hh(i,3,k)*16,y+5+hs(i,4,k)*6,halme[i%2?7:2])})}
function schuh(x,y,s,k,f){kp(x,y-3*s,9*s,4.4*s,f||schnitt,{rau:.04,v:.6,korn:.12,k:k});kp(x-3.4*s,y-5*s,4*s,2.2*s,balken,{rau:.03,v:0,korn:0});kp(x+7*s,y-5*s,2.6*s,2.4*s,f||schnitt,{rau:.04,v:.8,korn:0})}
function fassd(x,w,h,k){for(var y=-h;y<4;y++)for(var i=-w-6;i<=w+6;i++){var q=(y+h/2)/(h/2),W=w*(1.16-q*q*.16),u=i/W;if(abs(u)>1||y>3*sqrt(1-u*u))continue;var r=abs(abs(q)-.62)<.09;P(x+i,y,r?T(eisen,.55-u*.35,i,y):T(holz,.52-u*.32-(floor((u+1)*5)!==floor((u+1)*5+.16)?.2:0)+rr(i/3,y/14,k)*.25,i,y))}for(y=-6;y<=6;y++)for(i=-w;i<=w;i++){q=i*i/w/w+y*y/36;if(q<1)P(x+i,y-h,q>.72?holz[6-(y>0)]:T(himmel,.3+rr(i/9,y/3,k)*.6,i,y))}}
function kiste(x0,y0,w,h,r,k){mal(round(h/12),i=>bt(x0,y0+i*12+6,x0+w,y0+i*12+6,11,r,{v:.55,k:k+i,zack:2}))}
var DING={
 brunnen:[190,230,95,190,o=>{var x,y,u,k=o.v%991;
  bt(-38,-22,-35,-122,8,holz,{rund:1,v:.5,k:1});bt(38,-22,35,-122,8,holz,{rund:1,v:.42,k:2});
  fl(-45,45+1,-14,14+1,(x,y)=>{u=x*x/2025+y*y/196;if(u<1)P(x,y-28,u>.62?T(stein,.72+hh(atan2(y*3,x)*5|0,1,k)*.3-(y>0?.06:0),x,y):y<-3?stein[1]:balken[0])});
  fl(-46,46+1,-28,18,(x,y)=>{u=x/46;var rd=sqrt(1-u*u)*14;if(abs(u)>1||y<-28+rd||y>1+rd)return;var Y=y-rd,ze=floor((Y+60)/10),a=asin(u)*4.4+(ze&1)*.5,s=a-floor(a);P(x,y,s<.09||(Y+60)%10<1.2?stein[1]:rau(x/9,y/7,k+3)>.72?T(moos,.55-u*.2,x,y):T(stein,.56-u*.26+hh(floor(a)+9,ze,k)*.34+((Y+60)%10<3?.1:0),x,y))});
  bt(-46,-84,44,-84,8,holz,{rund:1,v:.6,k:5});bt(44,-84,54,-84,4,eisen,.5);bt(54,-84,54,-68,4,eisen,.6);bt(54,-68,63,-68,5,holz,{v:.6,rund:1});for(x=-9;x<10;x+=3)ks(x,-89,2,10,seil[4]);
  stroh(-166,-118,q=>{var e=16+q*40;return[-e,e]},k%60,1);schild(0,-14,118,['brunnen1','brunnen2'],2,k)},[50,12]],
 maibaum:[250,480,125,440,o=>{var i,a,y,k=o.v%991;bt(0,2,0,-346,12,birke,{rund:1,v:.66,w2:7});
  for(y=-330;y<-6;y++)for(i=-6;i<7;i++){var u=((y+i*1.1)%46+46)%46;if(u<11&&abs(i)<=6-(-y/346)*2.6)P(i,y,T(u<11&&floor((y+i*1.1)/46)%2?stoff:blau,.72-i*.05,i,y))}
  // Tannenspitze, Kranz und Bänder
  for(i=0;i<5;i++)for(var x=-6-i*5;x<=6+i*5;x++)for(y=0;y<15;y++)if(abs(x)<(y+3)*(.5+i*.32)&&y<14-hs(x>>1,i,k)*4)P(x,-402+i*13+y,T(kraut,.5-x*.012+hh(x,y,k)*.4,x,y));
  function kranz(cy,rx,ry,vorn){for(var j=0;j<60;j++){a=j/60*6.283;if((sin(a)>=0)!==vorn)continue;kp(cos(a)*rx,cy+sin(a)*ry,6,5,laubA,{k:j,v:.5,korn:.6});if(j%4===1)kp(cos(a)*rx,cy+sin(a)*ry-1,3,3,[stoff,gelb,rosa,tuch][j>>2&3],.75,.05)}}
  kranz(-300,46,11,false);bt(0,-300,0,-326,7,birke,-.66);ln(-46,-300,0,-330,seil[4]);ln(46,-300,0,-330,seil[3]);
  var B=[[-44,stoff,-62,-150],[-28,gelb,-34,-120],[30,blau,40,-138],[45,lila,66,-164]];B.forEach((q,j)=>{var X=q[0],n=-300-q[3];mal(-n,i=>{a=i/-n;x=X+(q[2]-X)*a+sin(a*7+j)*5;ks(x-2,-298+i,5,1,T(q[1],.58+sin(a*14+j)*.2,j,i>>1))})});
  kranz(-300,46,11,true);
  // Ein Tänzer kam nicht mehr heraus: Bänder dick um den Stamm gewickelt, unten schauen Stiefel hervor, oben sitzt der Hut
  for(y=-86;y<-8;y++){var W=13+sin((y+86)/78*3.14)*5;for(x=-W;x<=W;x++){u=floor((y+x*.42+200)/7);P(x,y,T([stoff,gelb,blau,lila][u&3],.62-x/W*.26-((y+x*.42+200)%7<1?.3:0),x,y))}}
  kp(-9,-3,7,5,leder,.6,.04);kp(9,-2,7,5,leder,.5,.04);kp(0,-88,17,4,halme,.6,.05);kp(-1,-94,9,7,halme,{rau:.05,v:.7,unten:-88});ks(-9,-91,17,2,stoff[3]);
  kp(-3,6,24,6,stein,{k:3,v:.6,rau:.3});tafel(46,-34,64,29,2,.03,8);bt(46,-8,46,8,4,holz,.4);tx('maibaum1',46,-31,1,INK,.03);tx('maibaum2',46,-17,1,INK,.03)},[30,8]],
 ofen:[220,200,110,160,o=>{var x,y,k=o.v%991,i;bt(24,-60,24,-112,17,stein,.5);ks(13,-114,23,5,stein[6]);
  fl(-58,58+1,-82,14,(x,y)=>{var ry=y<-18?(-18-y)/62:0,W=52*sqrt(max(0,1-ry*ry))+(y>-18?3:0),u=x/(W+.1);if(abs(u)>1||y>10*sqrt(1-u*u))return;var S=y>-14;P(x,y,S?((y+50)%9<1||(x+(floor((y+50)/9)&1)*8+200)%17<1?stein[1]:T(stein,.55-u*.25+hh((x+200)/17|0,(y+50)/9|0,k)*.3,x,y)):T(rau(x/13,y/9,k)>.72?rotton:PUTZ[1],.56-u*.26-ry*-.1+rr(x/7,y/6,k+1)*.24-(abs(rr(x/15,y/13,k+2))<.018?.35:0),x,y))});
  fl(-20,21,-26,1,(x,y)=>{var u=x*x/400+y*y/676;if(u<1)P(x-10,y-14,u>.68?stein[5+(hs(atan2(y,x)*4|0,2,k)*2|0)]:y>-7?T(R('7a1c0a b43a10 e07020 f8b040'),hs(x>>1,y>>1,k),x,y):balken[y<-14?0:1])});
  fl(-24,5,-60,-36,(x,y)=>rau(x/6,y/6,k+5)>.45+abs(x+10)*.02&&ton(x,y,.55));
  bt(58,8,74,-104,5,holz,-.6);bt(73,-98,77,-122,17,holz,.7);schild(-52,-14,122,['ofen1','ofen2'],2,k);bt(-88,12,-88,0,4,holz,.4);bt(-18,12,-18,0,4,holz,.4);
  kp(20,-45,12,4,schnitt,.6,.05);kp(20,-48,10,4,halme,.65,.05);ln(16,-52,17,-56,knochen[5],2);ln(24,-52,24,-57,knochen[5],2)},[60,11]],
 ausguck:[320,460,160,420,o=>{var k=o.v%991,i,x;baum(k,176,k%2?laubA:laubB);mal(8,i=>bt(-15,-12-i*17,15,-14-i*17+(i===5?8:0),5,holz,{v:.7,k:i,zack:2}));
  // Plattform mit Fernrohr und Kissen
  var s=o.x<1040?1:-1;bt(-62,-138,62,-138,9,holz,{v:.6,k:3,zack:4});bt(-44,-134,-10,-104,6,holz,.4);bt(44,-134,10,-104,6,holz,{v:.4,k:2});[-58,-20,58].forEach(q=>{bt(q,-140,q,-166,5,holz,{v:.5,rund:1})});bt(-60,-165,60,-163,5,holz,{v:.66,k:9});
  rohr(s*18,-176,s,56,.18);bt(s*28,-172,s*22,-142,4,eisen,.5);bt(s*28,-172,s*38,-142,4,eisen,.5);kp(-s*22,-147,13,5,stoff,.6,.08);
  tafel(0,-130,98,29,2,-.03,k);tx('vogel1',0,-127,1,INK,-.03);tx('vogel2',0,-113,1,INK,-.03)},[46,10]],
 stoss:[190,130,95,100,o=>{var k=o.v%991,i,j,x,y;for(j=0;j<5;j++)for(i=0;i<9-(j>3?1:0);i++){if(j===2&&i===5)continue;x=-60+i*15+(j&1)*7;y=-6-j*12;var rx=8+hs(i,j,k)*1.5;for(var v=-8;v<8;v++)for(var u=-9;u<9;u++){var q=sqrt(u*u/rx/rx+v*v/50);if(q<1)P(x+u,y+v,q>.8?eiche[3+(u<0)]:T(schnitt,.62+sin(q*12+i)*.17-u*.014+hh(i,j,k)*.3,x+u,y+v))}}
  // ein Scheit fehlt genau auf Augenhöhe, dahinter glänzt ein Fernrohr
  ks(10,-37,14,13,NACHT);kp(17,-31,5,5,messing,.6,.02);kp(17,-31,3,3,blau,.8,.02);mal(3,i=>bt(-74,-72-i*5,78,-70-i*5,11,holz,{v:.42+i*.09,k:k+i,zack:7}));kp(-50,-88,9,5,stein,{k:2});kp(46,-88,10,6,stein,{k:3})},[74,9]],
 trog:[180,90,90,60,o=>{var k=o.v%991,x,y;bt(-60,-14,60,-12,32,eiche,{rund:1,rinde:1,k:k,v:.52,zack:4});fl(-54,54+1,-7,7+1,(x,y)=>{var q=x*x/2916+y*y/49;if(q<1)P(x,y-25,q>.74?holz[y<0?3:6]:T(himmel,.45+rr(x/14,y/3,k)*.7,x,y))});kp(-20,-25,7,3,kraut,.6,.2);bt(-46,0,-50,14,9,holz,.4);bt(46,0,50,14,9,holz,.4);bt(66,16,66,-34,5,holz,-.5);ks(52,-40,30,3,holz[6]);ln(56,-37,56,-24,seil[4]);kp(56,-20,5,5,rotton,{rau:.05,v:.6,oben:-23})},[64,10]],
 huette:[200,120,80,90,o=>{var k=o.v%991,x,y,i;fl(-30,30+1,-44,4,(x,y)=>P(x,y,(y+60)%11<1?holz[1]:T(holz,.52-x*.005+rr(x/14,(y+60)/11|0,k)*.3+hh(x,y,k)*.1,x,y)));fl(-15,15+1,-34,4,(x,y)=>(y>-20||x*x+(y+20)*(y+20)<225)&&P(x,y,NACHT));
  stroh(-84,-42,q=>{var e=9+q*32;return[-e,e]},k%60,1);tafel(0,-52,44,13,1,.02,4);tx('hund',0,-49,1,INK,.02);
  // Kette: ein Ring am Pflock, das Ende gesprengt, dazu ein Halsband in Übergröße
  bt(44,6,44,-16,6,eisen,-.5);mal(9,i=>{x=48+i*7;y=-8+min(12,i*4)+(i>2?hs(i,1,k)*3:0);ring(x,y,3.4,2,eisen[i&1?5:6],1)});ln(111,3,116,-3,eisen[6],2);ln(111,5,117,8,eisen[6],2);
  kp(-46,4,12,5,rotton,.55,.05);kp(-46,1,9,3,balken,.1,.05);mal(4,i=>ln(24+i*2-40,-3,26+i*2-40,3,schnitt[4]))},[40,9]],
 karren:[220,130,110,95,o=>{var k=o.v%991,i,a;bt(58,-26,104,2,6,holz,-.6);bt(46,-22,94,6,6,holz,{rund:1,v:.5,k:3});
  // hastig gepackt: Truhe, Stuhl, Bettzeug, Käfig
  kiste(-46,-68,44,30,holz,k);ks(-26,-58,7,7,messing[3]);kp(20,-54,24,13,tuch,{k:k,v:.56,rau:.18});ln(4,-62,34,-46,seil[3],2);bt(12,-70,34,-96,5,holz,.6);bt(24,-64,46,-90,5,holz,.6);bt(12,-84,42,-78,5,holz,.7);bt(8,-72,-6,-90,4,holz,.5);
  bt(-58,-32,58,-32,14,holz,{v:.6,k:k,zack:3});bt(-58,-22,58,-22,8,holz,{v:.4,k:k+1});ring(-4,-14,24,24,holz[5],5);ring(-3,-13,23,23,holz[2],2);mal(8,i=>{a=i*.785+.2;ln(-4,-14,-4+cos(a)*22,-14+sin(a)*22,holz[4],3)});kp(-4,-14,6,6,eisen,.6,.03);
  tafel(-28,-42,104,28,2,-.02,7);tx('karren1',-28,-39,1,INK,-.02);tx('karren2',-28,-26,1,INK,-.02)},[52,9]],
 zaun:[180,120,90,90,o=>{var k=o.v%991;flecht(-54,54,56,k,[[-32,-38],[2,-30],[30,-18]]);
  // drei Löcher in drei Größen: die ganze Familie schaut mit
  if(o.n){[[-32,-60],[2,-51],[32,-8]].forEach((q,i)=>{ks(q[0]-13-i,q[1]-2,27+2*i,12,tuch[3+i%2]);text(t(['loch1','loch2','loch3'][i]),q[0],q[1])})}else{tafel(0,-24,100,15,1,.02,k);tx('zaun',0,-21,1,INK,.02)}
  bt(-46,3,-18,3,5,holz,.7);bt(-43,5,-45,16,4,holz,.5);bt(-21,5,-19,16,4,holz,.5);for(var i=0;i<16;i++){var x=-60+hs(i,1,k)*120;ln(x,4,x+hh(i,2,k)*5,-5-hs(i,3,k)*8,gras[3+i%3])}},[56,8]],
 heu:[180,130,90,96,o=>{var k=o.v%991;heu(62,68,k);bt(-44,4,-24,-74,4,holz,-.6);[-1,0,1].forEach(i=>ln(-24+i*5,-74,-20+i*5,-92,eisen[5],2));ln(-30,-74,-18,-76,eisen[4],2);
  schuh(38,12,1,1);schuh(54,16,1,2);schuh(24,18,.72,3,stoff);schuh(37,22,.72,4,stoff)},[60,10]],
 fass:[130,100,65,74,o=>{fassd(0,21,44,o.v%991);if(o.n)return;ks(-15,-39,31,3,INK);tafel(0,-32,110,28,2,.02,5);tx('fass1',0,-29,1,INK,.02);tx('fass2',0,-15,1,INK,.02);ks(10,-47,9,6,tuch[4]);ln(-8,-50,-2,-60,tuch[5],2)},[25,7]],
 taube:[140,220,70,196,o=>{var k=o.v%991,x,y,i;bt(0,-96,0,6,10,holz,-.5);bt(0,-70,20,-94,5,holz,.4);bt(0,-70,-20,-94,5,holz,.5);kiste(-26,-146,52,50,PUTZ[3],k);mal(4,i=>{x=-13+(i&1)*26;y=-134+(i>>1)*24;kp(x,y,6,7,balken,{rau:.03,v:0,korn:0});bt(x-8,y+9,x+8,y+9,3,holz,.7)});
  ks(-17,-139,9,6,tuch[5]);ks(-16,-138,2,1,stoff[3]);stroh(-176,-144,q=>{var e=6+q*28;return[-e,e]},k%60,0);tafel(0,-68,56,28,2,-.03,6);tx('post1',0,-65,1,INK,-.03);tx('post2',0,-51,1,INK,-.03)},[16,6]],
 // ── Zierde außerhalb der Kampffläche ──
 linde:[320,390,160,350,o=>baum(o.v%991,120+o.v%30,o.v%3===0?laubB:laubA,o.v%3===1),[40,9]],
 flecht:[240,110,120,90,o=>flecht(-o.w/2,o.w/2,50,o.v*7+3,[[0,-34]]),0],
 brett:[220,230,110,200,o=>{var i,k=5;bt(-68,-120,-68,6,9,holz,-.5);bt(68,-120,68,6,9,holz,-.42);kiste(-76,-118,152,84,holz,9);stroh(-146,-116,q=>{var e=74+q*16;return[-e,e]},12,1);
  function zettel(x,y,w,s,q,rot){for(var j=0;j<s.length*12+7;j++)for(i=0;i<w;i++)if(hs(i>>1,j>>1,x+200)>.02)P(x+i,y+j+round(i*q),T(knochen,.78-(j/60)+hh(i,j,3)*.1,i,j));s.forEach((e,n)=>text(t(e),x+w/2,y+4+n*12+w/2*q,1,rot?stoff[2]:INK,q));ks(x+w/2-1,y,3,3,eisen[5])}
  zettel(-72,-112,80,['zettel1','zettel2','zettel3'],.02);zettel(12,-110,60,['zettel4','zettel5'],-.03,1);zettel(-40,-66,58,['zettel6','zettel7'],-.02);zettel(24,-74,50,['zettel8','zettel9'],.04);kp(56,-6,16,5,erde,{k:4,v:.6})},[74,8]],
 abort:[170,210,85,180,o=>{var k=o.v%991,x,y,i;kiste(-33,-120,66,120,eiche,k);mal(5,i=>bt(-24+i*12,-100,-24+i*12,-2,11,holz,{v:.52+hh(i,1,k)*.16,k:k+i}));ks(-31,-102,62,3,holz[1]);ks(-24,-82,48,4,eisen[2]);ks(-24,-16,48,4,eisen[2]);
  fl(-9,10,-9,10,(x,y)=>{var q=x*x+y*y;if(q<70&&(x+4)*(x+4)+y*y>42)P(x+2,y-91,NACHT)});stroh(-150,-116,q=>{var e=22+q*24;return[-e,e]},k%60,1);
  tafel(0,-66,70,41,3,.03,8);tx('abort1',0,-62,1,INK,.03);tx('abort2',0,-49,1,INK,.03);tx('abort3',0,-35,1,INK,.03);kp(-20,2,8,5,leder,.6,.05);kp(-20,-6,5,8,leder,.65,.05);0},[40,8]],
 leine:[230,170,115,140,o=>{bt(-72,5,-70,-104,7,holz,-.5);bt(72,5,70,-104,7,holz,-.42);for(var x=-70;x<=70;x++)ks(x,-98+(1-x*x/4900)*9,1,2,seil[4]);
  // Wäschekorb
  fl(-20,20+1,-16,3,(x,y)=>abs(x)<19-(y+16)*.2&&P(x+38,y,T(seil,.55-x*.01+((x>>2)+(y>>2)&1?.14:-.1),x,y)));kp(38,-18,16,6,tuch,.6,.2);kp(46,-20,7,4,blau,.7,.2)},[20,5]]};
function male(g,d){if(d.art==='haus')return stelle(g,bild(d.w+150,390,(d.w>>1)+75,296,()=>haus(d),{um:2,schnee:8,schneeAb:-90}));var e=DING[d.art];stelle(g,bild(e[0],e[1],e[2],e[3],()=>{e[4](d)},{um:2,schnee:6,fuss:e[5]||null}))}

// ── Boden ──
var GB=1040,GH=624,OY=192,hoch,ART;      // ART je 2er-Punkt: 1 Lehm, 2 Gras, 3 Klee, 4 Pfad, 5 Matsch, 6 Stroh, 7 Pfütze, 8 Gartenerde, 9 Pflaster, 0 Schnee
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>dr(x,y,sx,sy,k))}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=max(rx,ry)*1.4+2,j0=round((y-m-OY)/2),i0=round((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function strich(x,y,s){var u=s[2]-s[0],v=s[3]-s[1],t=((x-s[0])*u+(y-s[1])*v)/(u*u+v*v);t=t<0?0:t>1?1:t;return hypot(x-s[0]-u*t,(y-s[1]-v*t)*1.25)}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,W=[],N=[],k0=b.seed%97;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=puffer(0,OY-16,2080,1264);
 // Trampelpfade: von jeder Tür zum Platz und weiter unter das Fenster des Nachbarn
 var HA=L.filter(o=>o.art==='haus'),HI=HA.filter(o=>o.hinten);HA.forEach(o=>{var X=o.x+o.tx;W.push(o.hinten?[X,o.y,X+(1040-X)*.3,o.y+150]:[X,o.y,X+(1040-X)*.34,o.y+(800-o.y)*.3]);N.push([X,o.y+4,30,9]);o.fx.forEach(f=>{N.push([o.x+f,o.y+7,25,9])})});
 for(i=1;i<HI.length;i++){var A=HI[i-1],B=HI[i];if(abs(A.x-B.x)<460){W.push([A.x+A.tx,A.y+8,B.x+B.fx[0],B.y+10]);if(i%2)W.push([B.x+B.tx,B.y+10,A.x+A.fx[A.fx.length-1],A.y+12])}}
 var br=L.filter(o=>o.art==='brunnen')[0],tr=L.filter(o=>o.art==='trog')[0],hz=L.filter(o=>o.art==='stoss'||o.art==='heu'),ofe=L.filter(o=>o.art==='ofen')[0];
 if(br)N.push([br.x,br.y+6,96,44]);if(ofe)N.push([ofe.x,ofe.y+8,80,30]);
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n5=R2(150,64,5),n6=R2(22,14,6),nah=netz((x,y)=>{var u=(x-1040)/860,v=(y-790)/345;return sqrt(u*u+v*v)}),
  we=netz((x,y)=>b.strasse?abs(y-H.wegY(x)):999),ga=netz((x,y)=>y<620?abs(x-L.gasse(y)):999),
  pf=netz((x,y)=>{var m=999;W.forEach(s=>{m=min(m,strich(x,y,s))});N.forEach(s=>{m=min(m,(hypot((x-s[0])/s[2],(y-s[1])/s[3])-1)*s[3]+13)});return m+rr(x/46,y/38,51)*26}),
  ma=netz((x,y)=>{var m=9;if(tr)m=hypot((x-tr.x)/104,(y-tr.y-10)/44);if(br)m=min(m,hypot((x-br.x-64)/50,(y-br.y-22)/22));return m*(.7+dr(x,y,34,20,42)*.66)}),
  st=netz((x,y)=>{var m=9;hz.forEach(o=>{m=min(m,hypot((x-o.x)/(o.art==='heu'?98:80),(y-o.y-8)/(o.art==='heu'?42:30)))});return m*(.7+dr(x,y,26,16,43)*.66)}),
  pu=netz((x,y)=>{var m=9;L.pf.forEach(p=>{m=min(m,hypot((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,41)*.62))});return m}),
  ri=netz((x,y)=>br?hypot((x-br.x)/86,(y-br.y-4)/34):9),fu=netz((x,y)=>{var m=9;L.futter.forEach(p=>{m=min(m,hypot((x-p[0])/p[2],(y-p[1])/p[3]))});return m});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*6+hs(i,j,4)*.9;
 for(n=0;n<1100;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*7,z()*.8-.4,(z()<.5?1:-1)*(1+z()*1.6),.2)}
 // Wagenspuren: zwei Paare, eins biegt zum Brunnen ab; dazu Hufe, Schuhe und eine Spur, die von Fenster zu Fenster führt
 function spur(f,t0){for(var s=t0||-20;s<2100;s+=4){var p=f(s),w=atan2(f(s+6)[1]-p[1],f(s+6)[0]-p[0]);if(p[2])break;[-17,17].forEach(d=>{if(rau(s/60,d+(t0|0),9)>.24)druck(p[0]-sin(w)*d,p[1]+cos(w)*d*.8,5,3.4,w,1.2+rau(s/30,d,3)*2.4,.2)})}}
 if(!H.lauf){spur(s=>[s,H.wegY(s)+rau(s/130,1,8)*18-9]);spur(s=>[s,H.wegY(s)+26-rau(s/170,2,8)*36]);if(br)spur(s=>{var q=max(0,1-abs(s-br.x)/420);return[s,H.wegY(s)+(br.y+(br.y>800?-44:52)-H.wegY(s))*q*q*(3-2*q),s>br.x+30]},br.x-420)}
 function schritt(ax,ay,bx,by,bogen){var l=hypot(bx-ax,by-ay),w=atan2(by-ay,bx-ax),m=l/27|0;for(var i=0;i<m;i++){var q=i/m,s=i%2?1:-1,x=ax+(bx-ax)*q-sin(w)*(sin(q*3.14)*bogen+s*8),y=ay+(by-ay)*q+cos(w)*(sin(q*3.14)*bogen+s*6);druck(x,y,8,4.6,w,4.2,.8);druck(x-cos(w)*11,y-sin(w)*9,4.2,3.8,w,4.2,.6)}}
 W.forEach((s,n)=>{schritt(s[0],s[1]+8,s[2],s[3]+8,n%2?12:-12)});schritt(L.px,340,990,730,20);schritt(1180,860,1600,1130,-30);
 // einer kam bis zur Mitte, drehte um und rannte
 schritt(420,1010,900,880,16);schritt(890,894,440,1040,-14);
 o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=nah(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   v=.53+d*.052+(n1(i,j)-.5)*.17+(n3(i,j)-.5)*.1-max(0,min(.13,(k-.95)*.2)),w=we(i,j)+fr*30,p=pf(i,j)+fr*22,gg=ga(i,j)+fr*36,R0=ri(i,j),m=ma(i,j)+fr*.4,s0=st(i,j)+fr*.5,le=k+fr*.42+(n5(i,j)-.5)*.62+(n2(i,j)-.5)*.3;
  if(pu(i,j)+fr*.4<1){art=7;q=rau(x/34,y/6,33);c=pu(i,j)+fr*.4>.9?schlamm[1]:T(himmel,.3+q*.34+rr(x/80,y/26,35)*.5-(pu(i,j)>.74?.12:0),x,y)}
  else if(pu(i,j)+fr*.9<1.28){art=5;c=T(schlamm,v+.08,x,y)}
  else if(R0<1+fr*.5&&R0>.4){art=9;var ze=floor((R0+(x>br.x?.01:0))*8),a1=(atan2((y-br.y-4)*2.5,x-br.x)+3.2)*(ze+2)*1.15,fa=a1-floor(a1);c=R0*8-ze<.16||fa<.1?erde[2]:hs(floor(a1),ze,7)<.1?T(lehm,v-.08,x,y):T(stein,v+.04+hh(floor(a1),ze,9)*.3+(fa<.3?.08:0),x,y)}
  else if(m<1){art=5;c=T(schlamm,v+.1+(dr(x,y,12,5,44)-.5)*.4,x,y)}
  else if(s0<.9){art=6;c=T(halme,v+.02+rr(x/7+y/3,y/2.4,45)*.6,x,y)}
  else if(w<32||gg<40||p<13||le<.8){var ein=min(w-32,gg-40,p-13,(le-.8)*110);art=ein>-9?4:1;c=T(ein>-9?pfad:lehm,v+(dr(x,y,60,9,46)-.5)*.1+(abs(dr(x,y,17,12,47)-.5)<.016&&n1(i,j)>.5?-.2:0)+(fu(i,j)<1.1?.03:0),x,y)}
  else if(k>1.2&&n2(i,j)+fr*.3>.82){art=8;c=T(erde,v,x,y)}
  else if(n5(i,j)*.6+n2(i,j)*.4+fr*.3>.56){art=3;c=T(klee,v+(dr(x,y,4,3,37)-.5)*.42-.02,x,y)}
  else{art=2;c=T(gras,v+(dr(x,y,3.2,8,37)-.5)*.36-.02,x,y)}
  if(b.schnee&&art!==7){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(art===1||art===4||art===5||art===9||art===6?.5:.24);if(q>0){c=T(schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1.1?.1:0)-(q<.035?.2:0),x,y);art=0}}
  ART[o]=art;var a=j*4160+x+33280;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?7:4}});
 function bei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?7:ART[y*GB+x]}
 for(n=0;n<16000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.84:1.13);
 // Steinchen, Strohhalme, Holzspäne auf dem Lehm
 for(n=0;n<2600;n++){x=z()*2080|0;y=OY+z()*1244|0;q=bei(x,y);if(q!==1&&q!==4&&q!==6&&q!==5)continue;if(n%4===0){var s1=2+(z()*3|0);ton(x+s1,y+2,.7);ton(x+1,y+2,.7);ks(x,y,s1,2,stein[4+(z()*3|0)]);P(x,y,stein[7])}else if(q!==5&&n%4<3){a=z()*3;d=4+z()*9;ln(x+1,y+1,x+1+cos(a)*d,y+1+sin(a)*d*.5,pfad[2]);ln(x,y,x+cos(a)*d,y+sin(a)*d*.5,halme[4+(z()*3|0)])}}
 // Halme am Grasrand und Büschel, auch Unkraut mitten im Lehm
 for(n=0;n<10500;n++){x=z()*2080;y=OY+z()*1248;q=bei(x,y);if(!(q===2||q===3&&z()<.3||q===4&&z()<.16||q===1&&z()<.012||q===8&&z()<.1))continue;var hb=3+z()*7;for(i=0;i<4;i++){var ne=(i-1.5)*.35;for(var s=0;s<hb;s++)P(x+i*1.6+ne*s*.6,y-s,gras[min(6,2+(s/hb*3|0)+(i&1))])}P(x+2,y+1,gras[0]);P(x+4,y+1,gras[0])}
 // Grasnarbe am Horizont
 for(x=0;x<2080;x+=2){q=rau(x/26,3,k0)*12;for(i=0;i<3;i++)for(y=0;y<q+hs(x,i,5)*5-i*3;y++)P(x+i,196-y+i*2,(b.schnee?schnee:gras)[min(6,1+i+(y/q*2|0))])}
 // Blumen in Inseln
 if(!b.schnee)for(n=0;n<330;n++){x=z()*2080;y=OY+z()*1240;q=bei(x,y);if(q!==2&&q!==3)continue;var fl=[tuch,gelb,tuch,rosa,lila][n%5];for(i=0;i<7;i++){var X=x+(z()-.5)*62,Y=y+(z()-.5)*30;if(bei(X,Y)!==2&&bei(X,Y)!==3)continue;ks(X-1,Y,3,1,fl[5]);ks(X,Y-1,1,3,fl[4]);P(X,Y,fl===gelb?rotton[3]:gelb[3]);P(X+1,Y+2,gras[0])}}
 // Hühnerfutter, Scharrspuren und Federn
 L.futter.forEach((p,m)=>{for(n=0;n<190;n++){var a=z()*6.283,q=sqrt(z());x=p[0]+cos(a)*q*p[2];y=p[1]+sin(a)*q*p[3];if(bei(x,y)===7)continue;ton(x+1,y+1,.7);ks(x,y,2,1,gelb[2+(z()*3|0)])}
  for(n=0;n<26;n++){a=z()*6.283;q=sqrt(z())*1.15;x=p[0]+cos(a)*q*p[2];y=p[1]+sin(a)*q*p[3];var w=z()*6.283;[-.6,0,.6,3.14].forEach(e=>{ln(x,y,x+cos(w+e)*(e>3?3:6),y+sin(w+e)*(e>3?2:4),lehm[0])})}
  for(n=0;n<5;n++){x=p[0]+(z()-.5)*p[2]*2;y=p[1]+(z()-.5)*p[3]*2;ln(x,y,x+7,y-3,tuch[4],2);ln(x,y+1,x+8,y-2,tuch[1])}});
 if(nacht)mond(Z.d,.54);
 var c1=H.leinwand(2080,1264);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1264),0,0);g.drawImage(c1,0,OY-16);hoch=null}

// ── Ferne: Himmel, Hügel mit Feldstreifen, das Nachbardorf ──
function ferne(g){var s=b.seed%997,x,y,i,v,B=1040,N=115;Z=puffer(0,0,B,N);
 var S=nacht?R('10182e 172340 203055 2c4069 3c527c'):abend?R('6a4a78 a05c78 d47a62 f0a05c fac878 fde2a0'):R('5fa0cc 78b4d8 94c6e2 b2d8ea d0e8ee e6f2ee');
 for(y=0;y<N;y++)for(x=0;x<B;x++)P(x,y,T(S,y/86+rr(x/50,y/5,s)*.16,x,y));
 var sx=(LA.px>1040?500:1580)>>1;if(nacht){for(i=0;i<130;i++)P(hs(i,1,s)*B,hs(i,2,s)*60,hex(i%5?'b8c4e0':'f4f4ff'));for(y=-13;y<14;y++)for(x=-13;x<14;x++)if(x*x+y*y<170)P(sx+x,24+y,rau(x/5+9,y/5,3)>.62?hex('d6dcc8'):hex('f4f6e4'))}else{var r=abend?15:10;for(y=-r;y<=r;y++)for(x=-r;x<=r;x++)if(x*x+y*y<r*r)P(sx+x,(abend?46:26)+y,hex(abend?'fff0b8':'fff6c0'))}
 for(i=nacht?5:0;i<5;i++){var cx=hs(i,3,s)*B,cy=20+hs(i,4,s)*24,wb=34+hs(i,5,s)*34;for(y=-22;y<5;y++)for(x=-wb;x<wb;x++){if(-y<(1-pow(abs(x)/wb,2.2))*(5+rau((x+cx)/12,i,s)*17)+rau(x/3,i,s+1)*2)P(cx+x,cy+y,abend?(y<-4+x*.03?hex('fbd0a0'):hex('d88a74')):y>2?hex('c8d8dc'):hex(y<-4+x*.06?'ffffff':'e6eef0'))}}
 [[60,16,abend?'7c5a6c 8c6874 9c767c':nacht?'1a2844 1e2e4c 243656':'7fa4a0 8db2a8 9cc0b0'],[74,18,abend?'5e4a48 74603e 8a7642 9c8648':nacht?'16243a 1a2a40 203248 263a4e':'6a9468 7ca46a 90b272 a4be7e'],[90,14,abend?'3e3a28 4e4a2c 625c34 766e3c':nacht?'101c2a 142432 1a2c38 203440':'48713c 568046 669050 78a05a']].forEach((e,n)=>{var r=R(e[2]);
  for(x=0;x<B;x++){var o=e[0]-rau(x/150,n,s+3)*e[1]-rau(x/40,n,s+4)*4;for(y=floor(o);y<N;y++){var f=floor((x+(y-o)*[0,2.4,-3.2][n]+hs(n,1,s)*90)/(34+n*20)),u=(y-o)%(n?7:99);v=n?hs(f,floor((y-o)/16),s+n):.3+rau(x/30,y/8,s)*.5;P(x,y,b.schnee&&!nacht&&v>.4?schnee[3+n]:T(r,v*.8+(u<1?.12:0),x,y))}
   if(n&&hs(x,n,s+7)<.05*n){var ho=2+n*1.6+hs(x,5,s)*2;f=o+hs(x,3,s)*16;for(y=-ho;y<=ho;y++)for(i=-ho*1.4;i<=ho*1.4;i++)if(i*i/2+y*y<ho*ho)P(x+i,f+y,r[y<-ho*.2&&i<1?1:0])}}
  // das Nachbardorf: lauter Dächer, alle Fenster schauen herüber
  if(n===1){var dx=(LA.px>1040?250:790)+hs(1,8,s)*60;for(i=0;i<8;i++){x=dx+i*13+hs(i,9,s)*4;y=72+hs(i,10,s)*7;ks(x,y,9,5,abend?stoff[4]:nacht?r[1]+0x101010:tuch[3]);for(var j=0;j<5;j++)ks(x-1+j*.9,y-j-1,11-j*1.8,1,nacht?r[0]:altstroh[4-(j>>1)]);P(x+3,y+2,NACHT);P(x+6,y+2,NACHT)}x=dx+50;ks(x,54,7,22,nacht?r[1]:stein[5]);for(j=0;j<8;j++)ks(x-1+j*.5,54-j,9-j,1,nacht?r[0]:rotton[2])}});
 var c=H.leinwand(B,N);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),B,N),0,0);g.drawImage(c,0,0,2080,230)}

// ── Kleinigkeiten ──
function kohl(x,y,s,k){kp(x,y-3*s,8*s,6*s,kraut,{k:k,v:.42,korn:.5,rau:.3});kp(x-1,y-5*s,5*s,4.4*s,kraut,{k:k+1,v:.68,korn:.3,rau:.1});ln(x-1,y-8*s,x-1,y-2*s,kraut[6]);ln(x-1,y-4*s,x+3*s,y-6*s,kraut[6])}
function kuerbis(x,y,s,k){mal(5,i=>kp(x+[-7,7,-4,4,0][i]*s,y-6*s,5.6*s,7*s,rotton,{k:k+i,v:.66+i*.03,rau:.05,korn:.1}));ks(x-1,y-15*s,3,4*s,gras[3])}
function halm(x,y,h,c,k){mal(3,i=>ln(x,y,x+(i-1)*3+hs(i,x|0,k)*2,y-h-hs(i,k,x|0)*3,c[3+i]))}
function pflock(x,y,w,s,k){bt(x,y,x,y+13,4,holz,{v:.45,k:k});tafel(x,y-8,w,14,1,hh(k,1,1)*.1,k);text(t(s),x,y-5,1,INK,hh(k,1,1)*.1)}
function becher(x,y,r){kp(x,y,5,2,r,.4,0);ks(x-4,y-10,9,10,r[3]);ks(x-4,y-10,3,10,r[5]);ks(x-4,y-11,9,2,r[1])}
var K={schild:[200,150,()=>{bt(-62,-20,-60,8,8,eiche,{rund:1,k:3});bt(58,-20,60,8,8,eiche,{rund:1,k:4});tafel(0,-112,176,96,3,-.02,5);tx('schild1',0,-104,2,INK,-.02);tx('schild2',0,-80,2,INK,-.02);
   fl(-80,81,0,29,(x,y)=>rau(x/9,y/6,4)>.1+max(0,abs(x)-73)*.12&&P(x,y-49-x*.02,T(tuch,.7+rr(x/12,y/2,8)*.3,x,y)));tx('schild3',0,-46,1,stoff[2],-.02);tx('schild4',0,-33,1,stoff[2],-.02);mal(9,i=>halm(-70+i*17,9,9,gras,i))},[70,6]],
 stein:[100,64,()=>{kp(0,-20,35,28,stein,{k:5,v:.62,rau:.07,unten:4,moos:.04});['stein1','stein2','stein3'].forEach((e,i)=>text(t(e),0,-37+i*12,1,stein[0],0,stein[8]));mal(6,i=>halm(-22+i*9,5,6,gras,i))},[27,6]],
 beet:[190,80,()=>{[[-58,46],[-7,46],[54,66]].forEach((q,n)=>fl(-q[1]/2,q[1]/2,-15,16,(x,y)=>pow(abs(x)/(q[1]/2),6)+pow(abs(y)/15,6)<1-hs(x>>1,y>>1,n)*.4&&P(q[0]+x,y-(n===2?(1-x*x/1100)*(1-y*y/230)*8:0),T(erde,.55+sin(y*.9)*.12-(y>9?.15:0)+hh(x,y,n)*.2,x,y))));
   var i;mal(4,i=>kohl(-70+(i&1)*22,-2+(i>>1)*13,.85,i));mal(9,i=>{halm(-22+(i%3)*14,-4+(i/3|0)*9,8,laubA,i);kp(-22+(i%3)*14,-3+(i/3|0)*9,3,2.4,lila,{v:.6,rau:0})});
   for(i=0;i<15;i++){var x=30+hs(i,1,3)*48,y=-13+hs(i,2,3)*20;halm(x,y,5,laubB,i);kp(x,y-7,2.8,2.8,[rosa,gelb,stoff][i%3],.75,0)}
   pflock(-58,-25,38,'beet1',1);pflock(-7,-25,38,'beet2',2);pflock(54,-31,44,'beet3',3)},0],
 schuhe:[90,50,()=>{fl(-24,25,-7,8,(x,y)=>P(x-12,y,T(seil,.5+((x>>1)+(y>>1)&1?.13:-.08),x,y)));schuh(-26,2,.9,1);schuh(-10,2,.9,2);schuh(-24,-8,.75,3,stoff);schuh(-9,-8,.75,4,stoff);schuh(20,5,1,5,eiche);schuh(35,-2,1,6,eiche)},[36,6]],
 klotz:[80,60,()=>{fl(-19,20,-20,8,(x,y)=>{var u=x/19;if(y<6*sqrt(1-u*u)+2)P(x,y,T(eiche,.52-u*.3+rr(u*6,y/12,3)*.5,x,y))});fl(-19,20,-7,7+1,(x,y)=>x*x/361+y*y/49<1&&P(x,y-20,T(schnitt,.7+sin(hypot(x,y*2.6)*.9)*.14,x,y)));bt(2,-24,22,-44,5,holz,-.6);kp(0,-23,9,6,eisen,.62,.05);[[-28,5],[26,7],[31,-2]].forEach((p,i)=>{bt(p[0]-6,p[1],p[0]+7,p[1]-3,7,schnitt,{v:.55,k:i})})},[24,7]],
 huepf:[60,150,()=>{var c=tuch,y=0;['1','2','3','4'].forEach((e,i)=>{y=-8-i*25;for(var j=0;j<72;j++){var q=j/72*4,s=q|0,f=q-s,x=[-14+28*f,14,14-28*f,-14][s],Y=[0,-22*f,-22,-22+22*f][s];if(hs(j,i,4)>.16)ks(x,y+Y,2,2,c[4])}text(e,0,y-15,1,c[5])});tx('huepf',0,-128,1,c[5]);for(var j=0;j<44;j++)if(hs(j,9,4)>.2)ks(cos(j/7)*22,-124+sin(j/7)*11,2,2,c[4]);kp(5,-66,3.4,3,stein,.7)},0,1],
 zaehl:[70,60,()=>{bt(0,-16,0,8,6,holz,.45);tafel(0,-44,50,40,3,0,4);tx('leute1',0,-41);text('41',-8,-28,1,stoff[1]);text('40',11,-28,1,stoff[1]);ln(-15,-23,0,-25,stoff[3],2);ln(4,-25,19,-22,stoff[3],2);text('39',0,-15)},[14,5]],
 kuchen:[84,54,()=>{bt(-30,-13,30,-13,6,holz,.65);bt(-24,-10,-26,8,4,holz,.45);bt(24,-10,26,8,4,holz,.45);kp(-4,-18,20,5,rotton,.5,.03);kp(-4,-23,18,7,halme,.62,.05);mal(5,i=>ln(-18+i*7,-27,-14+i*7,-20,halme[2]));bt(4,-24,7,-38,5,rosa,-.75);ks(3,-32,7,2,messing[5]);ks(5,-39,3,3,rosa[5])},[28,8]],
 puppe:[116,50,()=>{bt(-24,-2,-18,-22,12,halme,{v:.6,k:3,zack:4});bt(-34,-16,-6,-18,6,halme,{v:.6,zack:3});kp(-17,-28,7,7,halme,.65,.08);P(-20,-29,NACHT);P(-15,-29,NACHT);ln(-20,-25,-14,-25,stoff[2]);ks(-26,-12,13,3,stoff[3]);[[-24,-20,-34,-28],[-16,-14,-4,-6],[-19,-8,-32,-4]].forEach(p=>{ln(p[0],p[1],p[2],p[3],eisen[6]);ks(p[2]-1,p[3]-1,3,3,stoff[4])});pflock(22,-20,68,'puppe',4)},[24,5]],
 telefon:[130,40,()=>{for(var x=-46;x<46;x++)P(x,-6+abs(sin(x/15))*3,seil[4]);becher(-50,2,rotton);becher(50,0,rotton);ln(2,-5,10,-16,seil[4]);becher(12,-10,messing)},0],
 stuhl:[80,64,()=>{bt(-12,-36,-12,4,4,holz,.55);bt(10,-34,10,4,4,holz,.45);bt(-16,1,-17,8,4,holz,.6);bt(14,1,15,8,4,holz,.5);bt(-14,-32,12,-32,6,holz,.66);bt(-14,-23,12,-23,4,holz,.6);bt(-18,-10,17,-10,9,halme,.6);bt(-10,-17,9,-14,6,messing,-.6);bt(4,-15,13,-13,8,messing,-.7)},[20,5]],
 kuerbis:[90,44,()=>{kuerbis(-20,4,1.3,2);kuerbis(8,6,1,7);// einer schaut zurück
   ks(-27,-9,5,4,NACHT);ks(-17,-9,5,4,NACHT);ks(-26,-1,3,2,NACHT);ks(-21,0,3,2,NACHT);ks(-16,-1,3,2,NACHT);if(nacht)P(-25,-8,gelb[4]);mal(14,i=>P(16+i,2-sin(i/2)*4,gras[4]));kp(30,2,6,4,laubA,.6)},[30,6]],
 trichter:[70,46,()=>{bt(-14,-26,-14,6,5,holz,.5);for(var i=0;i<26;i++){var w=2+pow(i/26,2.2)*11;ks(-10+i,-22-w,1,w*2,T(messing,.6-(i/26)*.1,i,0));P(-10+i,-22-w,messing[5]);P(-10+i,-22+w-1,messing[1])}kp(17,-22,4,12,messing,.35,.02);pflock(18,-4,38,'horch',2)},[20,5]],
 glocke:[60,56,()=>{bt(-16,-42,-18,6,5,holz,.55);bt(16,-42,18,6,5,holz,.45);bt(-20,-42,20,-42,6,holz,.65);kp(0,-30,8,9,messing,{rau:.02,v:.65,unten:-23});ks(-10,-24,21,3,messing[4]);kp(0,-20,2.4,2.4,eisen,{rau:0});tafel(0,-15,54,14,1,0,3);tx('glocke',0,-12)},[20,5]]};
var STETS=['stein','beet','schuhe','klotz','huepf'],WECHSEL=['zaehl','kuchen','puppe','telefon','stuhl','kuerbis','trichter','glocke'];
function sprite(n){var S=male.S,e=K[n];return S[n]||(S[n]=bild(e[0],e[1]+8,e[0]>>1,e[1]-14,()=>{e[2]()},{fuss:e[3]||null,schnee:3,um:e[4]?0:1,ohneSchnee:e[4]}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n,x,y;
 function setze(n,x,y,flip){A.push({n:n,x:round(x),y:round(y),male:g=>{stelle(g,typeof n==='string'?sprite(n):n,flip)}})}
 function platz(n,m,br){for(var t=0;t<90;t++){var x=280+z()*1520,y=430+z()*760;if(L.weg(x,y,26)||hypot((x-1040)/250,(y-808)/96)<1||abs(x-L.gasse(y))<60&&y<640||!frei(L,x,y,(br||30)+58)||n==='huepf'&&(!frei(L,x,y-120,66)||!frei(L,x,y-60,60)||hypot((x-1040)/660,(y-800)/300)>1)||L.pf.some(q=>hypot(q[0]-x,(q[1]-y)*2)<q[2]+50)||A.some(q=>hypot(q.x-x,(q.y-y)*1.35)<m+(q.n==='beet'||q.n==='huepf'?34:0)))continue;setze(n,x,y);return}}
 if(L.sx>0)setze('schild',L.sx,L.sy);
 platz('beet',130,90);platz('huepf',120,64);['stein','schuhe','klotz'].forEach(n=>platz(n,96));
 mal(13&&Wa.length,i=>{n=Wa.splice(floor(z()*Wa.length),1)[0];platz(n,84)});
 // Büsche, Stockrosen und Kohl an den Rändern und vor den Hauswänden
 L.forEach(o=>{if(o.art==='haus'&&o.hinten)[-1,1].forEach(s=>{var X=o.x+s*(o.w/2-14);if(abs(X-o.x-o.tx)>44&&A.length<56)setze(busch(z()*4|0),X,o.y+7,s<0)})});
 mal(5,i=>{x=210+i*400+z()*70;y=1262+z()*18;if(!L.weg(x,y,70)&&frei(L,x,y,130))setze(reihe(z()*3|0),x,y)});
 for(i=0;i<40&&A.length<59;i++){var s=i%4;x=s<2?(s?1890+z()*150:40+z()*150):150+z()*1780;y=s<2?430+z()*830:1225+z()*62;if(L.weg(x,y,22)||!frei(L,x,y,46)||L.some(o=>o.r&&abs(o.x-x)<96&&y>o.y&&y-o.y<92)||A.some(q=>hypot(q.x-x,q.y-y)<60))continue;setze(busch(z()*4|0),x,y,z()<.5)}
 return A}
// Gemüsereihe am unteren Rand: Kohl, Kürbis oder Bohnen an Stangen
function reihe(k){return bild(270,90,135,70,()=>{var x,y;fl(-128,129,-12,14,(x,y)=>pow(abs(x)/128,8)+pow(abs(y)/13,4)<1-hs(x>>2,y>>1,k)*.5&&P(x,y,T(erde,.5+sin(y*.8)*.16+hh(x,y,k)*.2,x,y)));for(var i=0;i<9;i++){x=-112+i*28;if(k===1&&i%2)continue;if(i===6-k*2){for(y=0;y<3;y++)kp(x+y*5-5,2+y%2*3,5,3,erde,.7);continue}if(k<1)kohl(x,5,1.3,i);else if(k<2)kuerbis(x,8,1.1,i);else{bt(x-7,6,x+2,-46,3,holz,-.6);bt(x+7,6,x-2,-46,3,holz,-.5);for(y=0;y<12;y++)kp(x+sin(y*1.3)*6,2-y*4,4.4,3.4,laubA,{k:y+i,v:.62});ks(x+3,-22,2,8,laubB[7])}}},{schnee:3})}
function busch(k){if(b.schnee)k=2;var S=male.S,n='busch'+k;return S[n]||(S[n]=bild(110,120,55,104,()=>{var i,j;if(k<2)for(i=0;i<5;i++){var x=-26+i*13,h=54+hs(i,k,1)*34;ln(x,0,x+3,-h,gras[3],2);for(j=0;j<7;j++){var y=-h+j*9;if(y>-12)break;kp(x+2+(j&1?4:-3),y,4+j*.5,4+j*.4,k?[lila,rosa,tuch][i%3]:[rosa,stoff,gelb][i%3],{rau:.1,v:.68,k:j});P(x+2+(j&1?4:-3),y,gelb[4])}kp(x-4,-9,7,5,laubA,{k:i,v:.5});kp(x+7,-20,6,4,laubA,{k:i+9,v:.6})}
  else if(k===2)mal(5,i=>krone([[-22+i*11,-18-(i&1)*9,17,15]],laubB,i,.5));else mal(4,i=>{x=-24+i*16;h=58+hs(i,k,1)*24;ln(x,0,x+2,-h,gras[2],3);mal(14,j=>kp(x+2+cos(j*.45)*9,-h+sin(j*.45)*9,4,4,gelb,{rau:0,v:.7,k:j}));kp(x+2,-h,6,6,leder,.4,.05);kp(x-6,-h*.45,8,4,laubA,{k:i,v:.6});kp(x+9,-h*.6,8,4,laubA,{k:i+5,v:.55})})},{fuss:[34,7]}))}

// ── Vordergrund: Flechtzaun mit Lücke, darauf Töpfe und Stiefel, davor Kohl und Stockrosen ──
function vorn(g){var z=H.zufall(6),V=1290,x,y,i,n,lu=560+z()*960;function an(B,x,y,f){stelle(g,B,f,round(x),round(y))}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var a=abs(x-lu),o=112-rau(x/60,1,b.seed%91)*26-rau(x/11,2,3)*10-hs(x>>1,1,4)*6+(a<130?(130-a)*.3:0);for(y=max(20,floor(o));y<150;y++){var v=.5-(y-o)/90+rr(x/4,y/9,8)*.5;P(x,y,a<92+rau(y/9,1,5)*40?T(pfad,v-.08,x,y):T(gras,v,x,y))}}},{});
 [[-20,lu-112],[lu+112,2100]].forEach((e,m)=>{for(var a=e[0];a<e[1]-20;a+=420){var br=min(420,e[1]-a|0),k=m*7+(a/420|0);an(bild(br+30,130,15,110,()=>{flecht(0,br,74,k+b.seed%50,[[60+hs(k,1,1)*60,-52],[br-60,-36],[br*.5,-60]].filter(l=>l[0]<br-12));if(br>150){{let q=br/round(br/19)*4,f=k&1?rotton:blau;fl(-10,11,-96,-74,(x,y)=>abs(x)<7+(y+96)*.16+(y>-79?3:0)&&P(q+x,y,T(f,.66-x*.03-(y===-80?.3:0),x,y)))}var X=br/round(br/19)*13;if(X<br-20){bt(X,-100,X,-78,9,leder,.6);bt(X,-100,X+13,-99,8,leder,.55)}}},{um:2,schnee:5}),a,V+112)}});
 g.drawImage(B.c,0,V);
 an(bild(200,110,100,94,()=>{bt(-62,-40,-60,10,9,holz,{k:4,v:.42});bt(62,-38,60,10,9,holz,{k:5,v:.42});tafel(0,-86,170,54,2,.02,12);tx('vorn1',0,-79,2,INK,.02);tx('vorn2',0,-53,2,INK,.02)},{um:2}),lu+(lu>1040?-226:226),V+128);var sx=lu+(lu>1040?-226:226);
 var KO=[0,1].map(k=>{return bild(70,56,35,46,()=>kohl(0,0,2.6-k*.5,k*7),{um:1})}),KU=bild(70,60,35,50,()=>kuerbis(0,0,2,3),{um:1});
 for(x=-10;x<2100;x+=54+z()*58){n=z();if(abs(x-lu)<104)continue;y=V+150-z()*8;if(abs(x-sx)<120){an(KO[n*2|0],x,V+156);continue}if(n<.36)an(KO[n*5&1],x,y+2,z()<.5);else if(n<.5)an(KU,x,y);else if(n<.9)an(busch([0,1,3,0][n*9&3]),x,y+4,z()<.5);else an(busch(2),x,y+4)}}

// ── Bewegtes, wenig und klein: Rauch, Wäsche, Brunneneimer, ein Fensterladen, der einen Spalt aufgeht ──
function leben(){var L=LA,A=[],HI=L.filter(o=>o.art==='haus'&&o.hinten).sort((p,q)=>abs(p.x-1040)-abs(q.x-1040));function kopie(w,h,f,o){return (g,k)=>{g.drawImage(bild(w,h,0,0,()=>f(k),Object.assign({um:0,ohneSchnee:1},o)).c,0,0)}}
 HI.slice(0,1).forEach((o,m)=>{var g=o.form,x=o.x+round(o.kam*(g?.62:1)),y=o.y-MW-MD-(g?-8:24)-6;A.push({x:x-20,y:y-76,b:72,h:78,n:8,fps:5,male:kopie(72,78,k=>{for(var i=0;i<4;i++){var q=(i+k/8)/4,r=5+q*11,cx=18+q*q*28+sin(q*7+m)*3,cy=74-q*66,F=abend?[226,170,120]:nacht?[120,136,170]:[222,222,216];for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var d=X*X+Y*Y+rr((X+i*9)/5,Y/5,m+i)*r*r*.9;if(d<r*r*.8){var f=1-(X+Y)/r*.09;P(cx+X,cy+Y,((round(225*pow(1-q,.6))+18)<<24|min(255,F[2]*f)<<16|min(255,F[1]*f)<<8|min(255,F[0]*f))>>>0)}}}})})});
 L.forEach(o=>{if(o.art==='leine')A.push({x:o.x-64,y:o.y-98,b:128,h:66,n:6,fps:5,male:kopie(128,66,k=>{[[8,26,38,tuch],[40,18,26,stoff],[64,30,44,blau],[100,10,22,tuch],[114,8,22,gelb]].forEach((q,i)=>{fl(0,q[1],0,q[2],(x,y)=>{var w=sin(k/6*6.283+y/11+i)*y*.09,a=(x+q[0]-64)/64,F=i===2&&y<13&&(x<6||x>q[1]-7)?0:1;if(i===2&&y>13&&(x<7||x>q[1]-8))F=0;if(i===1&&y>12&&abs(x-9)<1.6)F=0;if(!F)return;P(q[0]+x+w,2+(1-a*a)*9+y,T(q[3],.68-(x/q[1])*.14+sin(x/4+k/6*6.283+y/16)*.13,x,y))})});
   
   ring(79,30,3,3,stoff[3]);ks(78,29,3,3,NACHT)},{um:1})});
  if(o.art==='brunnen')A.push({x:o.x-14,y:o.y-82,b:28,h:46,n:8,fps:4,male:kopie(28,46,k=>{var w=[8,7,4,7,8,7,4,7][k],s=k>3?-1:1;ln(14,0,14,18,seil[4]);ring(14,24,w,7,eisen[4]);fl(-w,w+1,0,16,(x,y)=>P(14+x*(1-y*.018),25+y,y===3||y===11?eisen[5]:T(holz,.62-x*s/w*.2-(abs((x*s+k*4)%5)<1?.18:0),x,y)))},{um:1})})});
 // der Laden: lange zu, dann ein Spalt, dann schnell wieder zu
 for(var i=1;i<HI.length;i++){var o=HI[i],n=o.fx.findIndex((X,n)=>n!==o.zu&&!(((o.v%997)+n)%4));if(n<0)continue;A.push({x:o.x+o.fx[n]-23,y:o.y-80,b:46,h:52,n:6,fps:5,pause:4,male:((o,n)=>{return kopie(46,52,k=>{fenster(23,42,34,36,{farbe:LADEN[o.laden],spalt:[0,1,3,5,5,2][k]});if(k===3||k===4){ks(19,24,3,3,messing[4]);P(20,25,blau[6])}})})(o,n)});break}
 return A}

// ── Licht: nachts genau ein helles Fenster ──
function licht(b){if(b.zeit==='tag')return{};if(b.zeit==='abend')return{farbe:[1,.85,.7],richtung:[1.05,.24]};
 var L=lage(b,self.AT3KAMPFKARTE.rechner(b)),o=L.filter(o=>o.hell)[0];return{farbe:b.schnee?[.42,.5,.68]:[.52,.62,.9],quellen:o?[{x:o.x+o.fx[0],y:o.y-56,r:95,farbe:[1,.8,.4],kraft:1.1},{x:o.x+o.fx[0],y:o.y+44,r:190,farbe:[.9,.62,.28],kraft:.75}]:[]}}
var LA=null;
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';male.S={};LA=lage(b,H);if([3,4,14,15,2].indexOf(b.biom)>=0){gras=R('3a3a1c 4c4a22 625c2c 7a7038 928446 aa9a58 c2b272');klee=R('34401e 445026 56622e 6a7438 808746 989c58 b0b270')}}
self.AT3KAMPFKARTE.melde({id:'dorf',dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:boden,male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
