// WAS DIE DATEI TUT: Kampfkarte „Friedhof“ (KF18, KAMPFKARTEN_FAHRPLAN.md). Idee: Heute mit Neuzugängen. Der Friedhof wirbt um Kundschaft, zehn Gruben sind schon ausgehoben.
// Gemalt wie dorf.js und wald2.js: Punkt für Punkt in einen Puffer Z, Farbreihen dunkel → hell, Licht von links oben, danach Umriss.
//  · lage(b,H): wo alles steht, reine Rechnung auch für den Kampfkern; die Tageszeit ändert daran nichts. L.gr = Gräber im Boden, L.kerzen = Lichter, L.s = Seite des Tors (die Gruft steht gegenüber, dahinter nachts der Mond).
//  · Hohes steht nur außerhalb der Kampffläche oder als Hindernis. Kleinigkeiten: STETS liegt immer da, WECHSEL je Fundort zum Teil. Schrifttexte: | = neue Zeile.
(()=>{'use strict';
var H,b,Z,hs,rau,abend=false,nacht=false;

// Kurznamen: P Punkt · ks Kasten · ln Linie · bt Brett (Zahl statt o = Helligkeit, negativ = rund) · kp Klumpen (Zahlen statt o = Helligkeit, Rauheit) · T Farbe aus einer Reihe
var{abs,atan2,asin,ceil,cos,floor,hypot,max,min,pow,round,sin,sqrt}=Math;
// ── Farben ──
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var nass=R('17291f 21382a 2f4d38 416446 587c57 73966c 93b089'),eibeL=R('0c1a14 12261c 1a3426 254531 33593e 45704f 5c8864 789f7c'),kies=R('48443f 5b5650 6d6860 807a70 928c80 a59e91 b8b1a3 cbc4b5'),
 sand=R('3a2c1e 54422e 6e583e 887050 a28963 b9a07a cdb793 dfcdae ecdfc6'),schiefer=R('1a2028 28313c 384450 4a5865 5e6e7b 758592 8f9ea9 aab7bf c4cfd4'),marmor=R('4c5254 687072 858d8d a0a7a5 b8bebb cdd2ce dee1dc ecede8 f7f7f2'),
 grau=R('1e1d20 2d2b2e 403d3f 565253 6e6968 87817e a09a95 b8b2ab'),wachs=R('6e5e42 97845f bba981 d6c8a2 e8ddbe f5eed6 fdfaec'),feuer=R('7a2408 c04a10 ee8a20 fbc64a fff2a8'),herbst=R('3a1e10 5e3016 84481e a86428 c68438 dca856'),welk=R('2c2618 443a24 605032 7c6842 988256 b39c70'),asche=R('4a484a 646262 807e7c 9c9a96 b6b3ae cfccc6'),spuk=R('06140e 0c2a1c 16482f 2a7048 50a06c 90d8a0'),
 eiche=R('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),
 balken=R('1c130d 2b1d13 3b291b 4c3624 5e442e 71543a 866749'),
 laubA=R('14240f 1e3414 2b471c 3b5d27 507535 698f48 88a964 a8c284'),
 laubB=R('2a2213 3c2f19 524022 6b552d 836a39 9c824a b69c62 ceb87e'),
 moos=R('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352'),
 gras=R('1b2c20 263b29 33502f 446739 598048 73985c 90b078'),
 erde=R('2a1c12 3a281a 4a3422 5b412b 6d5036 806143 947454'),
 schlamm=R('241a12 32251a 423224 53402e 65503b 776149'),
 halme=R('3f2c14 5c421d 7a5b28 967336 b08c46 c7a559 dbbd72 ecd692'),
 himmel=R('1e2e30 2b4042 3d5759 557274 728f8f 94adab b9cbc6'),
 stein=R('2a2822 3d3a32 524e43 676256 7d7769 938c7c a9a190 beb6a4 d3ccba'),
 holz=R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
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
function text(s,cx,y,k=1,c=INK,schief,licht){var w=wort(s),x0=round(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)ks(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));ks(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=hh(k,i,51)*8,m=hh(k,i,52)*8;bt(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||holz,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{ks(cx+q,Y+s*q-1,2,2,eisen[1]);P(cx+q,Y+s*q-1,eisen[6])})}}
// ── Wo alles steht (reine Rechnung) ──
var STEINE=['loose','wins','face','knew','most','round','dog','owes','pause'],ORTH={engel:[74,250],eibe:[150,330],tot:[130,330],zypresse:[52,320],gruft:[176,300],tor:[112,190],urnen:[88,150],sarg:[72,70],grube:[92,74],kreuz:[34,110],paket:[66,130],werk:[74,86],zaunstueck:[0,0]};
function lage(b,H){var r=H.zufall(1),L=[],i,x,y,q,s=r()<.5?-1:1;
 function weg(x,y,m,h){return !!H.lauf&&!H.lauf.frei(x,y,m,h||0)}
 function rein(o,m,h){if(!weg(o.x,o.y,m||30,h||0)){L.push(Object.assign({zier:1,v:floor(r()*1e6),mb:320,mh:400},o));return 1}}
 L.weg=weg;L.s=s;L.px=round(1040+s*(280+r()*130));L.gx=round(1040-s*(290+r()*120));L.gr=[];L.kerzen=[];L.pf=[];
 // Hauptweg vom Tor zur Mitte; Rondell; Seitenwege; ein schmaler zur Gruft
 L.pfad=y=>L.px+(1040-L.px)*pow(min(1,max(0,(y-330)/360)),1.5)+sin(y/60+L.px)*10;
 var k0=b.seed%97;L.quer=x=>806+sin(x/210+k0)*15*min(1,abs(x-1040)/400);L.sued=y=>1040+s*(y-900)*.16+sin(y/90+k0)*12;
 // true: Punkt liegt näher als m an einem der Kieswege (außer dem Rondell)
 L.kies=(x,y,m)=>!H.lauf&&(abs(y-L.quer(x))<30+m*.7||y>880&&abs(x-L.sued(y))<30+m)||y<700&&abs(x-L.pfad(y))<36+m||y<740&&abs(x-(y<520?L.gx+s*26*(y-368)/152:L.gx+s*26+(1040-s*150-L.gx-s*26)*(y-520)/218))<24+m;
 // hinten: Zaun mit Pfeilern, Tor, Gruft, vier Steine in einer Reihe, Bäume hinter dem Zaun
 for(x=-60;x<2110;x+=236){var a=x,e=x+236;if(a<L.px-96&&e>L.px-96)e=L.px-96;else if(a>=L.px-96&&a<L.px+96)a=L.px+96;if(e-a<40)continue;if(H.lauf&&H.lauf.ausgang.some(q=>q>a-110&&q<e+110))continue;L.push({art:'zaunstueck',x:round((a+e)/2),y:324,w:round(e-a),mb:290,mh:170,zier:1,v:floor(r()*1e6)})}
 rein({art:'tor',x:L.px,y:330},60);L.gruft=rein({art:'gruft',x:L.gx,y:360,mb:380,mh:400},150,200);
 [310,560,790,960].forEach((d,i)=>{[-1,1].forEach(e=>{x=1040+e*d+(r()-.5)*90;if(abs(x-L.px)<130||abs(x-L.gx)<205)return;rein({art:['zypresse','tot','eibe','zypresse'][(i+(e>0?1:0)+(b.seed&1))%4],x:round(x),y:round(268+r()*34),fern:1},50,200)})});
 L.sx=L.px+s*206;L.sy=380;if(weg(L.sx,L.sy,90,60))L.sx=0;
 L.lx=L.px+s*(462+r()*20);['lion1','ditto','ditto','lion2'].forEach((e,i)=>{rein({art:'stein',t:e,x:round(L.lx+(i-1.5)*84),y:370+(i&1)*5,w:62,h:i===3?74:66,f:i===3?2:0,pa:i===3?1:0,n:(r()-.5)*.09,mb:140,mh:140})});
 L.rx=L.gx-s*330;L.reihe=!weg(L.rx,372,130);
 x=(L.px+L.gx)/2;[-52,48].forEach((d,i)=>{rein({art:'stein',t:0,x:round(x+d),y:366+i*8,w:46+i*8,h:60+i*16,f:i?1:3,pa:i*2,n:(r()-.5)*.16,mb:140,mh:140})});
 // Seiten
 [-1,1].forEach((e,k)=>{var A=k===(b.seed&1)?['urnen','eibe','tot']:['eibe','tot','eibe'];[620,925,1235].forEach((Y,j)=>{var n=A[(j+(b.seed>>2&1))%2+(j>1?2-(j+(b.seed>>2&1))%2:0)];x=n==='urnen'?112:n==='eibe'?44+r()*30:60+r()*36;x=e<0?x:2080-x;rein({art:n,x:round(x),y:round(Y+r()*24)},50,220)});
  [520,740,1040,1120].forEach((Y,j)=>{x=(j&1?64:150)+r()*28;x=e<0?x:2080-x;y=Y+r()*20;if(!L.some(o=>abs(o.x-x)<(ORTH[o.art]||[40])[0]&&y<o.y&&y>o.y-160||hypot(o.x-x,o.y-y)<84))rein({art:'stein',t:0,x:round(x),y:round(y),w:44+r()*16|0,h:50+r()*26|0,f:r()*5|0,pa:r()*3|0,n:(r()-.5)*.26,mb:140,mh:140},24)})});
 // Hindernisse: höchstens 14; die Steine stehen ungefähr in Reihen wie auf jedem Friedhof
 var G=[],zahl=0;function platz(art,R0,ys,o){o=o||{};var B=(ORTH[art]||[36])[0];for(var t=0;t<120;t++){if(o.reihe){x=292+floor(r()*11)*150+(r()-.5)*26;y=ys[floor(r()*ys.length)]+(r()-.5)*20}else{x=270+r()*1540;y=ys[0]+r()*(ys[1]-ys[0])}x=round(x);y=round(y);
   if(x>590&&x<1490&&y>610&&y<985||y-R0<866&&y+R0>736||x-R0<224||x+R0>1856||weg(x,y,R0+8,o.hoch||0)||L.kies(x,y,R0+(o.hoch?30:o.m||8))||o.hoch&&y-o.hoch<400&&(L.sx&&abs(x-L.sx)<B+90||abs(x-L.lx)<B+150||abs(x-L.gx)<B+80||o.hoch>200&&abs(x-L.rx)<B+140)||
    G.some(q=>hypot(q.x-x,q.y-y)<q.r+R0+(t<70?112:84)||abs(q.x-x)<(o.lang||44)&&y<q.y&&y+(o.lang?270:104)>q.y-(q.lang?0:40)||abs(q.x-x)<(q.lang?R0+74:44)&&y>q.y&&q.y+(q.lang?270:104)>y-40||q.hoch&&abs(q.x-x)<q.hoch*.42+R0*.7&&y<q.y&&y>q.y-q.hoch||o.hoch&&abs(q.x-x)<o.hoch*.42&&q.y<y&&q.y>y-o.hoch))continue;
   var d=Object.assign({art:art,x:x,y:y,r:R0,hp:9999,mb:240,mh:240,v:floor(r()*1e6)},o);G.push(d);return d}}
 var oben=[440,680],unten=[925,1180],RO=[470,600,700],RU=[930,1060,1180],T=STEINE.slice(),W=()=>T.splice(floor(r()*T.length),1)[0];
 platz('eibe',30,[450,640],{hoch:250,mb:320,mh:400});platz('engel',28,[470,680],{hoch:190,mb:240,mh:340});
 q=platz('titus',26,[925,985],{lang:58,mb:200,mh:180});if(q)L.gr.push([q.x,q.y+10,66,196,0]);
 q=platz('grube',42,[960,1160]);if(q)L.grube=q;
 platz('sarg',42,r()<.5?oben:unten);platz('paket',22,oben,{mh:200,m:34});platz('werk',38,unten);
 q=platz('glocke',20,r()<.5?RO:RU,{reihe:1});if(q){L.glocke=q;L.gr.push([q.x-14,q.y+8,46,80,0])}
 for(i=0;i<5&&G.length<13;i++){var t=W(),f=t==='loose'?2:floor(r()*3);q=platz('stein',20,i%2?RO:RU,{reihe:1,t:t,w:t==='loose'?64:62,h:t==='loose'?84:t==='most'?74:66,f:f,pa:t==='loose'?0:floor(r()*3),n:(r()-.5)*.13,mb:160,mh:170});if(!q)continue;
  L.gr.push([q.x,q.y+7,50,82,t==='pause'?0:[1,2,3,4,1][(i+b.seed)%5]]);if(i<3)L.kerzen.push([q.x+(q.x<1040?-42:42),q.y+14,i]);if(t==='most')L.most=q}
 platz('kreuz',14,RU,{reihe:1,mh:200});platz('karre',34,oben);
 G.slice(0,14).forEach(o=>{L.push(o)});
 // alte Gräber ohne Stein, in denselben Reihen
 for(i=0;i<130&&zahl<17;i++){x=292+floor(r()*11)*150+(r()-.5)*24;y=RO.concat(RU)[floor(r()*6)]+(r()-.5)*16-20;if(weg(x,y+40,58)||hypot((x-1040)/430,(y+40-800)/170)<1||L.kies(x,y+40,32)||y+84>730&&y<866||L.gr.some(q=>abs(q[0]-x)<66&&y<q[1]+q[3]+(q[3]>150?56:14)&&y+84>q[1]-20)||L.some(o=>o.r&&abs(o.x-x)<o.r+48&&y<o.y+34&&y+84>o.y-72))continue;L.gr.push([x,y,46+r()*8,74+r()*10,[1,2,4,3,1,2][zahl++%6],1])}
 for(i=0;i<60&&L.pf.length<4;i++){x=300+r()*1480;y=440+r()*740;if(weg(x,y,40)||L.kies(x,y,44)||hypot((x-1040)/330,(y-800)/130)<1||!frei(L,x,y,80)||L.pf.some(q=>hypot(q[0]-x,q[1]-y)<260)||L.gr.some(q=>abs(q[0]-x)<76&&y>q[1]-24&&y<q[1]+q[3]+24))continue;L.pf.push([x,y,30+r()*30,10+r()*10])}
 L.vk=[180+r()*260,900+r()*240,1640+r()*260];return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{var q=ORTH[o.art]||[42,80];return hypot(o.x-x,o.y-y)<m||abs(o.x-x)<q[0]+10&&y<o.y+8&&y>o.y-q[1]})}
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
function t(s){return H.t(s)}
// Text mit | für neue Zeilen, Mitte cx, erste Zeile y; n = Neigung des Steins
function tz(s,cx,y,k,c,q,l,n){t(s).split('|').forEach((e,i)=>text(e,cx-(n||0)*i*12*(k||1),y+i*12*(k||1),k||1,c,q,l))}
function breit(s){return max(...t(s).split('|').map(e=>e.length*7))}
function schild(s,cx,y,w,k,c,q){var n=t(s).split('|').length;tafel(cx,y,max(w,breit(s)+13),n*13+3,n,q||0,k||3);tz(s,cx,y+4,1,c,q)}
function mal(n,f){for(var i=0;i<n;i++)f(i)}
function fl(a,b,c,d,f){for(var y=c;y<d;y++)for(var x=a;x<b;x++)f(x,y)}
function halm(x,y,h,c,k){mal(3,i=>ln(x,y,x+(i-1)*3+hs(i,x|0,k)*2,y-h-hs(i,k,x|0)*3,c[3+i]))}
// Kerze, h hoch; nachts leuchtet sie selbst (Lichtquelle in licht)
function kerze(x,y,h,w,r){kp(x,y,w+2,2,wachs,.3,0);for(var i=-w;i<=w;i++)for(var j=0;j<h+hs(i+9,x|0,2)*3;j++)P(x+i,y-j,T(r||wachs,.72-i/w*.22-(h-j)/h*.12,i,j));mal(2,i=>ks(x-w+i*w*1.4,y-h+4+i*4,2,h*.4,(r||wachs)[5]));flamme(x,y-h-2,0)}
function flamme(x,y,k){var m=[0,1,0,-1,0,1][k%6],h=9+[0,2,1,3,-1,1][k%6];for(var j=0;j<h;j++){var w=sin(min(1,(j+2)/h)*2.9)*3.2;for(var i=-3;i<4;i++)if(abs(i)<=w)P(x+i+(j>4?m*(j-3)*.25:0),y-j,feuer[abs(i)<w-1.4&&j<h*.6?4:j>h*.7?1:2])}P(x,y+1,INK)}
// Grabstein mit Dicke, eingemeißelter Schrift, Moos und Rissen. f: 0 rund · 1 spitz · 2 mit Schultern · 3 Kreuz · 4 abgebrochen
function grab(w,h,o){var f=o.f|0,r=o.r||stein,k=o.k|0,n=o.n||0,D=o.d||9,hw=w/2;
 function drin(x,v,m){m=m||0;var W=hw-m,H1=h-m,a=abs(x)/W,q=H1-v;if(v<m*.6||q<0||a>1)return false;return f===0?q>=W*.8*(1-sqrt(1-a*a)):f===1?q>=W*1.15*pow(a,1.9):f===2?q>13||a<.74&&q>5||a<.5:f===3?a<.3||q>h*.16&&q<h*.16+w*.32||v<13&&a<.8:q>=6+rau(x/8+9,k,2)*h*.46*(x>-hw*.3?1:.3)}
 for(var v=0;v<=h+D;v++)for(var x=floor(-hw);x<=hw+D;x++){var X=round(x+v*n),i;
  if(!drin(x,v)){for(i=1;i<=D;i++)if(drin(x-i,v-i*.42)){P(X,-v,T(r,(drin(x-i,v-i*.42-3)&&x<hw-1&&!drin(x-i,v-i*.42+3)?.8:.24)+rr(x/4,v/4,k)*.16,x,v));break}continue}
  var l=.62-x/hw*.1+rr(x/9,v/7,k)*.26+hh(x,v,k)*.06-(v<20?(20-v)*.009:0);if(!drin(x-2,v+2))l+=.2;if(!drin(x+2,v-1)&&v>2)l-=.16;if(f<3&&!drin(x,v,6)&&drin(x,v,4.6))l-=.2;
  if(f===4&&!drin(x,v+4))l+=.12;var mo=rau(x/9+k,v/7,k+3)+(v<16?.16:0)-(o.neu?1:0)+(drin(x,v+7)?0:.05)>.8;P(X,-v,T(mo?moos:r,mo?l-.08:l,x,v))}
 if(!o.neu&&f!==3){x=(hs(k,1,1)-.5)*w*.7;for(v=h-hw*.5;v>h*.56;v-=1){x+=(hs(v|0,k,3)-.47)*2.4;if(drin(x,v)){P(x+v*n,-v,r[1]);P(x+1+v*n,-v,r[7])}}}
 if(o.t)tz(o.t,h*.6*n,-h+(o.ty||(f===1?26:f===2?15:14)),1,r[0],0,r[8],-n);
 if(!o.neu)mal(ceil(w/7)+2,i=>halm(-hw-3+i*7+hs(i,k,4)*4,4,5+hs(i,k,5)*5,gras,i+k))}
function schaufel(x,y,a){var c=cos(a),s=sin(a);bt(x,y,x+c*54,y+s*54,4,holz,-.66);bt(x+c*50-s*7,y+s*50+c*7,x+c*50+s*7,y+s*50-c*7,4,holz,.5);bt(x+c*4,y+s*4,x-c*16,y-s*16,15,eisen,{v:.6,w2:9,k:3})}
function schaedel(x,y,s){kp(x,y-6*s,7*s,6.4*s,knochen,{rau:.03,v:.72,korn:.08});ks(x-4*s,y-2*s,8*s,4*s,knochen[5]);[-3,3].forEach(e=>kp(x+e*s,y-5*s,2.1*s,2.2*s,balken,{v:0,rau:0,korn:0}));P(x,y-2*s,INK);mal(3,i=>ks(x-3*s+i*3*s,y,1,2*s,knochen[1]))}
function kno(ax,ay,bx,by){bt(ax,ay,bx,by,4,knochen,-.66);[[ax,ay],[bx,by]].forEach(p=>{kp(p[0]-1,p[1]-1,2.8,2.4,knochen,{v:.75,rau:0});kp(p[0]+1,p[1]+1,2.6,2.2,knochen,{v:.6,rau:0})})}
function kranz(x,y,R0,c,k){mal(26,i=>{var a=i/26*6.283;kp(x+cos(a)*R0,y+sin(a)*R0*.86,5,4,k?laubA:welk,{k:i,v:.55,korn:.4})});mal(7,i=>{var a=i*.9+.3;kp(x+cos(a)*R0,y+sin(a)*R0*.86-1,3.4,3,c,{k:i,v:.66,rau:.2});P(x+cos(a)*R0,y+sin(a)*R0*.86-1,gelb[4])})}
function band(s,x,y,w,q){w=max(w,breit(s)+7);fl(-w/2,w/2,0,t(s).split('|').length*12+2,(i,j)=>P(x+i,y+j+i*q,T(tuch,.76-j*.008+sin(i/6)*.06,i,j)));tz(s,x,y+3,1,stoff[1],q)}
// Eibe: gespaltener, dicker Stamm und eine schwere, dunkle Krone mit roten Beeren
function eibe(k){var i,B=[],F=[];for(i=0;i<6;i++)B.push([(i-2.5)*36,-150-sin(i/5*3.14)*40+hs(k,i,1)*10,42,34]);for(i=0;i<9;i++){var a=i*2.4+k;F.push([cos(a)*(34+hs(k,i,2)*54),-186+sin(a)*(26+hs(k,i,3)*26),34+hs(k,i,4)*12,24+hs(k,i,5)*10])}
 krone(B,eibeL,k,.34);wurzelfuss(eiche,26,k);stamm({h:128,w:13,bieg:-22,moos:1},eiche,k);stamm({h:128,w:15,bieg:20,moos:1},eiche,k+3);fl(-3,4,-84,-14,(x,y)=>abs(x+sin(y/14)*2)<2.6*sin((y+84)/70*3.14)&&P(x,y,NACHT));
 ast(-18,-96,-74,-140,12,eiche,k);ast(18,-92,78,-138,12,eiche,k+1);F.sort((p,q)=>p[1]-q[1]);krone(F,eibeL,k+20,.52);for(i=0;i<34;i++){a=F[i%9];ks(a[0]+hh(k,i,7)*a[2]*1.6,a[1]+(hs(k,i,8)-.3)*a[3]*1.3,3,3,stoff[4]);}}
// Toter Baum: kahle Krallen, oben hängt eine Laterne oder ein Stiefel
function tot(k){wurzelfuss(grau,20,k);stamm({h:170,w:17,bieg:hh(k,1,1)*30,moos:1},grau,k);var bi=hh(k,1,1)*30;function zweig(x,y,a,l,w,n,s){var X=x+cos(a)*l,Y=y+sin(a)*l;ast(x,y,X,Y,w,grau,k+s);if(n)for(var i=0;i<(n>1?3:2);i++)zweig(x+(X-x)*(.55+i*.22),y+(Y-y)*(.55+i*.22),a+(i%2?-.62:.56)*(1+hs(s,i,k)*.5),l*(.52+hs(i,s,k)*.16),max(2,w*.55),n-1,s*3+i+1)}
 zweig(bi,-160,-2.3,74,13,2,1);zweig(bi,-166,-1.45,92,14,2,2);zweig(bi*.8,-140,-.7,78,12,2,3);zweig(bi*.5,-104,-2.75,46,8,1,4);kp(4,-88,6,9,balken,{rau:.1,v:.05});ring(4,-88,8,11,grau[6],2);
 mal(9,i=>{var x=bi+hh(i,k,6)*150,y=-200-hs(i,k,7)*60;kp(x,y,3,2.4,herbst,.6,.3)});if(k%2){ln(-32,-124,-32,-98,seil[3],2);kp(-32,-84,5,8,leder,.6,.05);kp(-28,-77,8,4,leder,.5,.05)}}
function zypresse(k){var B=[];wurzelfuss(eiche,9,k);bt(0,4,0,-40,12,eiche,{rund:1,rinde:1});mal(9,i=>B.push([hh(k,i,1)*7,-52-i*26,30-i*2.7+(i<1?-6:0),30]));B.reverse();krone(B,eibeL,k,.6)}
// Spitzenstab
function stab(x,y0,y1,r){ks(x-1,y0,3,y1-y0,r[2]);ks(x-1,y0,1,y1-y0,r[5]);mal(9,j=>ks(x-(j<5?j*.6:(8-j)*.9)-.5,y0-10+j,(j<5?j*1.2:(8-j)*1.8)+2,1,r[j<4?5:3]))}
function pfeiler(x,h,w,k,kugel){fl(-w/2,w/2,-h,3,(i,y)=>{var ze=floor((y+400)/13),sp=(i+400+(ze&1)*9)%18;P(x+i,y,(y+400)%13<1||sp<1?stein[1]:rau((x+i)/8,y/9,k)>.74?T(moos,.5-i/w*.3,i,y):T(stein,.56-i/w*.36+hh(ze,floor((i+400+(ze&1)*9)/18),k)*.26,i,y))});ks(x-w/2-4,-h-6,w+8,7,stein[6]);ks(x-w/2-4,-h-6,w+8,2,stein[8]);ks(x-w/2-4,-h,w+8,1,stein[1]);if(kugel)kp(x,-h-15,10,10,stein,{k:k,v:.62,rau:.04,moos:.1});else kp(x,-h-12,8,6,stein,{k:k,v:.5,rau:.4,unten:-h-6})}
var DING={
 stein:[150,130,60,112,o=>{var R0=[stein,sand,schiefer][o.pa|0],k=o.v%991;grab(o.w,o.h,{f:o.f,r:R0,k:k,n:o.n,t:o.t});
   if(o.t==='loose'){kp(27,2,19,11,stein,{k:4,v:.62,rau:.3,unten:7});kp(6,-2,7,4,messing,.5,.1);ln(-2,2,13,0,messing[5],2)}      // der Kranz oben am Stein war es
   if(o.t==='round'){mal(18,j=>ks(38-[2,3,3,3,2,2,3,5,7,8,8,8,8,7,7,6,5,4][j],-28+j*1.8,[4,6,6,6,4,4,6,10,14,16,16,16,16,14,14,12,10,8][j],2,rotton[j<3?5:4-(j>9)]));kp(56,4,5,2.4,stoff,.4,.1)}
   if(o.t==='dog'){kno(28,4,48,0)}
   if(o.t==='pause'){kp(40,2,9,3,sand,.5,.05);mal(7,j=>{ks(37-abs(3-j)*1.4,-14+j*2,7+abs(3-j)*2.8,2,j<3?blau[6]:gelb[4])});ks(31,-17,19,3,holz[5]);ks(31,0,19,3,holz[4])}
   if(o.t==='wins')bt(-31,3,-45,-32,4,eisen,-.7);if(o.t==='owes')mal(3,i=>{kp(-34+i*7,4-i%2*3,4,3,messing,.7,0)})},[38,7]],
 kreuz:[110,150,50,128,o=>{var k=o.v%991;bt(0,4,-5,-92,11,holz,{k:k,v:.5,zack:4});bt(-32,-60,28,-68,10,holz,{k:k+1,v:.56,zack:4});mal(4,i=>ln(-8+i,-70+i*3,4+i,-58+i,seil[4],2));// Helm und Schwertgurt des Bewohners
   fl(-15,16,-22,1,(x,y)=>{if(x*x/210+(y+2)*(y+2)/420<1)P(x-5,y-84,T(eisen,.66-x*.022+hh(x>>1,y>>1,k)*.12,x,y))});ks(-22,-86,34,4,eisen[5]);ks(-12,-84,14,7,NACHT);mal(22,i=>ks(-14+i,-108-sin(i/7)*7,2,8,stoff[2+i%3]));schild('kreuz',2,-52,64,k,INK,-.05);bt(-26,5,-38,-30,5,eisen,-.75);bt(-43,-22,-31,-26,4,messing,.6)},[26,7]],
 engel:[230,300,115,272,o=>{var k=o.v%991,i,x,y,r=marmor;
   pfeiler(0,42,58,k);ks(-34,-6,68,9,stein[5]);ks(-34,-6,68,2,stein[7]);schild('engel',0,-34,58,4);
   // Flügel: Schwungfedern hängen von der Vorderkante, rechts fehlt die Spitze
   [-1,1].forEach(s=>{var N=s<0?9:6;for(i=N;i>=0;i--){x=12+i*6;y=-148-i*7.4+max(0,i-6)*5;bt(s*x,y,s*(x+6+i*2.2),y+74+i*4.2,10,r,{v:(s<0?.6:.44)+(i&1)*.05,w2:7,k:i+k,rund:1})}for(i=N;i>=0;i--){x=12+i*6;y=-148-i*7.4+max(0,i-6)*5;bt(s*x,y,s*(x+3+i),y+34+i*1.5,9,r,{v:(s<0?.72:.54)+(i&1)*.05,w2:7,k:i,rund:1})}bt(s*8,-146,s*(12+min(N,7)*6),-154-min(N,7)*7.4,12,r,{v:s<0?.8:.64,rund:1,w2:9})});
   fl(-34,35,-156,-46,(x,y)=>{var q=(y+156)/110,W=15+q*14+(q>.9?3:0);if(abs(x)>W)return;P(x,y,T(r,.62-x/W*.24+sin(x*.52+sin(y/22)*1.3)*.15*(q*.8+.2)+rr(x/7,y/7,k)*.12,x,y))});
   bt(-15,-142,-1,-112,10,r,{v:.7,rund:1});bt(15,-142,1,-112,10,r,{v:.46,rund:1});kp(0,-110,7,8,r,.72,.05);
   kp(0,-168,14,16,r,{v:.56,rau:.06});kp(0,-166,9,11,marmor,{v:.34,rau:.16,korn:.5});ln(-6,-176,4,-160,r[1]);ln(2,-172,6,-162,r[1]);// das Gesicht ist abgeplatzt
   mal(3,i=>{ln(-20+i*3,-132+i*8,-22+i*3,-112+i*9,moos[3],2)});if(k%2){ln(1,-101,2,-66,seil[4]);kp(2,-62,5,6,messing,.5,.04)}},[42,9]],
 eibe:[320,370,160,336,o=>eibe(o.v%991),[52,12]],tot:[320,370,160,336,o=>tot(o.v%991),[38,9]],zypresse:[110,340,55,322,o=>zypresse(o.v%991),[22,6]],
 // Big Titus: Stein vorn, der Hügel dahinter hört lange nicht auf (Boden), am Ende steht noch ein Stein
 titus:[160,120,74,106,o=>{grab(100,76,{f:2,r:stein,k:o.v%991,n:.02,t:'titus',ty:17});kp(-46,4,9,4,erde,.6)},[56,8]],
 // Sarkophag: Deckel zur Seite geschoben, innen gepolstert, ein Kissen ist noch frei
 sarg:[190,130,95,98,o=>{var k=o.v%991,r=sand;fl(-58,59,-32,5,(x,y)=>{var p=((x+58)%39),q=p>6&&p<33&&y>-26&&y<-3,e=q&&(p<8||y<-24)?-.22:q&&(p>30||y>-6)?.16:q?-.06:0;P(x,y,T(r,.6-x*.0018+e+rr(x/9,y/6,k)*.22,x,y))});ks(-62,2,124,6,r[5]);ks(-62,2,124,1,r[7]);
   fl(-58,68,-56,-31,(x,y)=>{var o1=(-32-y)*.4;if(x<-58+o1||x>58+o1)return;var X=x-o1;P(x,y,abs(X)>53||y>-36||y<-53?T(r,.8+hh(x,y,k)*.1,x,y):y<-46?NACHT:T(stoff,.3+(y+46)*.04+sin(x/5)*.12,x,y))});
   kp(-32,-41,17,6,stoff,{v:.72,rau:.06});kp(-32,-44,9,2,stoff,.35,.1);kp(4,-41,15,5,tuch,{v:.66,rau:.1});
   bt(28,-66,80,-4,26,r,{v:.7,k:k,zack:3});bt(34,-64,80,-10,3,r,.95);[-1,0,1].forEach(i=>kp(-39+i*39,-14,5,6,r,{v:.75,rau:.1}));schild('sarg',-24,-26,72,5)},[66,10]],
 // Offenes Grab: Leiter, Aushub, Schaufel. Der Bewohner war es selbst
 grube:[230,150,96,112,o=>{var k=o.v%991;ks(-6,-24,12,6,erde[1]);bt(-26,-26,-24,-46,4,holz,.5);
   fl(-40,41,-30,24,(x,y)=>{var e=rr(x/6,y/6,k)*6;if(abs(x)>37+e||y<-26+e*.6||y>20+e*.5)return;P(x,y,abs(x)>33+e||y>17+e*.5?erde[1]:y<-6?T(erde,.62-(y+26)*.02+(floor((y+30)/6)%2?.08:0)+hh(x>>1,y>>1,k)*.3,x,y):T(erde,.07,x,y))});
   mal(5,i=>kno2(-22+i*11,-10-hs(i,k,1)*6));bt(-8,14,-20,-54,5,holz,-.6);bt(12,14,0,-54,5,holz,-.5);mal(5,i=>bt(-10-i*2.4,2-i*12,10-i*2.4,2-i*12,4,holz,.7));
   kp(74,2,40,25,erde,{k:k,v:.56,rau:.24,unten:9});mal(12,i=>kp(46+hs(i,1,k)*56,4-hs(i,2,k)*18,3,2.4,i%3?stein:knochen,{v:.6}));schaufel(84,-20,-1.35);schild('grube',-46,-62,78,k%9);bt(-46,-34,-46,-12,5,holz,.45);
   function kno2(x,y){ks(x,y,5,2,seil[2]);ks(x+4,y+2,2,4,seil[1])}},[44,8,44]],
 // Zurückgekommener Sarg, hochkant an eine Kiste gelehnt
 paket:[130,170,60,146,o=>{var k=o.v%991,x,y,q;bt(28,-17,56,-17,34,holz,{v:.42,k:k});bt(27,-32,57,-32,5,holz,.7);
   fl(-34,40,-118,3,(x,y)=>{q=(y+118)/120;var W=q<.27?15+q/.27*13:28-(q-.27)/.73*13;function l(X){var p=floor((X+60)/11),v=.55-X*.006+hh(p,1,k)*.16+rr(X/2,y/18,k+p)*.3-((X+60)%11<1?.3:0);if(abs(X)>W-3)v+=X<0?.2:-.22;return v}if(abs(x)<=W)P(x+q*-4,y,T(holz,l(x),x,y));else if(x>0&&x-7<=W&&y>-114)P(x+q*-4,y,holz[1])});
   [-92,-30].forEach(Y=>{for(x=-26;x<27;x++){var W=Y<-60?26:19;if(abs(x)<W)ks(x-3,Y+sin(x/9)*1.4,1,4,seil[4+(x&3?0:1)])}});band('paket1',-3,-82,46,-.05);band('paket2',-5,-61,40,.1)},[34,8]],
 // Werkstatt des Steinmetzen: bezahlt wird nach Buchstaben
 werk:[210,150,100,116,o=>{var k=o.v%991;q0(-64,46,58,1,'werk2',schiefer,.07);bt(-34,-30,58,-30,8,holz,{v:.68,k:k,zack:4});bt(-34,-24,58,-24,5,holz,.4);bt(-26,-22,-34,6,6,holz,.5);bt(50,-22,58,6,6,holz,.4);bt(8,-22,8,4,5,holz,.3);
   function q0(x,w,h,f,s,r,n){Z.x-=x;grab(w,h,{f:f,r:r,k:k,n:n,t:s,neu:1});Z.x+=x}
   Z.y+=34;q0(8,46,44,0,'werk3',marmor,0);Z.y-=34;bt(38,-36,50,-52,4,holz,-.6);bt(45,-55,57,-49,9,eisen,-.6);bt(-24,-35,-10,-37,3,eisen,-.7);mal(26,i=>ks(-30+hs(i,1,k)*88,4+hs(i,2,k)*8,2+(i&1),2,marmor[4+i%3]));schild('werk1',74,-50,70,7);bt(74,-22,74,8,5,holz,.45)},[60,10]],
 // Klingel mit Schnur: das Rohr führt nach unten, die Schnur zuckt (leben)
 glocke:[150,130,62,110,o=>{var k=o.v%991;Z.x+=16;grab(52,54,{f:0,r:sand,k:k,n:-.05,t:'glocke',ty:16});Z.x-=16;bt(36,5,36,-74,5,holz,-.5);bt(20,-72,46,-72,5,holz,.65);bt(36,-58,24,-71,3,holz,.5);kp(23,-56,8,9,messing,{rau:.02,v:.65,unten:-50});ks(13,-51,21,3,messing[4]);kp(23,-47,2.4,2.4,eisen,.6,0);bt(20,6,20,-6,8,eisen,-.5);kp(20,-8,5,2,balken,0,0)},[34,7]],
 karre:[180,120,86,90,o=>{var k=o.v%991,i;Z.y+=22;Z.x+=16;grab(40,46,{f:0,r:stein,k:k,n:-.3,neu:1});Z.x-=22;grab(40,50,{f:1,r:sand,k:k+1,n:-.12,neu:1});Z.x-=20;grab(38,40,{f:2,r:schiefer,k:k+2,n:.1,neu:1});Z.x+=26;Z.y-=22;
   fl(-50,51,-34,-10,(x,y)=>{var W=46-(y+34)*.5;if(abs(x)<W)P(x,y,T(holz,.56+((y+34)%8<1?-.3:0)+rr(x/14,(y+34)/8|0,k)*.3,x,y))});bt(28,-16,78,-28,5,holz,-.65);bt(24,-10,30,6,5,holz,.45);ring(-38,-8,13,13,holz[4],4);ring(-38,-8,13,13,eisen[4],1);mal(4,i=>ln(-38-cos(i*.785)*11,-8-sin(i*.785)*11,-38+cos(i*.785)*11,-8+sin(i*.785)*11,holz[5],2));schild('karre',4,-32,66,k%7)},[54,8]],
 // ── Zierde außerhalb der Kampffläche ──
 zaunstueck:[290,150,145,128,o=>{var w=o.w,k=o.v%991,x,n=round((w-20)/15),bi=k%4===0?3+k%max(1,n-6):-9,e;for(e=0;e<n;e++){x=-w/2+20+e*(w-20)/n;var kr=e===bi?-6:e===bi+1?7:0;if(kr){ln(x,-78,x+kr,-46,eisen[2],3);ln(x+kr,-46,x,-6,eisen[2],3);stab(x,-84,-76,eisen)}else if(k%5===1&&e===4)stab(x,-40,0,eisen);else stab(x,-84-(e&1)*6+rr(e,1,k)*3,0,eisen)}
   [-70,-14].forEach(y=>{ks(-w/2+8,y,w-6,4,eisen[2]);ks(-w/2+8,y,w-6,1,eisen[5])});pfeiler(-w/2+7,96,24,k,k%3);
   if(k%3===1){mal(34,i=>{x=hs(i,1,k)*88;kp(-w/2+6+x,-4-hs(i,2,k)*(98-x),7,6,laubA,{k:i,v:.46,korn:.5})})}},0],
 tor:[260,230,130,202,o=>{var s=-LA.s,i,a,k=o.v%991;pfeiler(-88,128,34,k,1);pfeiler(88,128,34,k+1,1);
   // linker Flügel offen (schmal), rechter hängt schief in einer Angel
   mal(4,i=>stab(-66+i*6,-96+i*5,2+i*5,eisen));bt(-68,-80,-46,-66,4,eisen,.5);bt(-68,-20,-46,-8,4,eisen,.5);mal(6,i=>{a=i*10;ln(66-a,-98+i*2,58-a,2+i*2.4,eisen[2],3);ln(65-a,-98+i*2,57-a,2+i*2.4,eisen[5]);kp(66-a,-101+i*2,2.6,4,eisen,.7,0)});bt(68,-82,12,-72,4,eisen,.5);bt(62,-18,4,-6,4,eisen,.5);
   for(a=0;a<=1;a+=.006){var x=-88+a*176,y=-138-sin(a*3.1416)*36;ks(x,y,3,5,eisen[2]);ks(x,y,3,1,eisen[6]);ks(x,y+22,2,3,eisen[2])}mal(9,i=>{a=(i+.5)/9;x=-88+a*176;y=-138-sin(a*3.1416)*36;ln(x,y+3,x+(i&1?5:-5),y+22,eisen[3],2);stab(x,y-4,y+2,eisen)});
   schild('tor',0,-151,104,9);kp(0,-190,7,6,eisen,.5,.1);[-88,88].forEach(X=>{ks(X-7,-112,14,20,eisen[1]);ks(X-5,-109,10,14,nacht?feuer[3]:abend?feuer[2]:blau[4]);ks(X-9,-115,18,4,eisen[4])})},0],
 // Gruft: Säulen, Giebel, Steinplattendach mit ausgebrochenem Rand, die Tür steht einen Spalt offen
 gruft:[380,340,190,304,o=>{var k=o.v%991,x,y,i;
   fl(-138,139,-150,0,(x,y)=>{var ze=floor((y+300)/18),ve=(ze&1)*17,sp=floor((x+400+ve)/34);P(x,y,(y+300)%18<1||(x+400+ve)%34<1?stein[1]:rau(x/22,y/16,k)+(y>-40?.1:0)>.74?T(moos,.46-x*.0008,x,y):T(stein,.5-x*.0011+hh(sp,ze,k)*.24+rr(x/7,y/5,k)*.16,x,y))});
   // Türöffnung mit Stufen; dahinter Dunkel (nachts grünlicher Schein)
   fl(-33,34,-116,0,(x,y)=>{if(y<-86&&x*x+(y+86)*(y+86)>1089)return;var i=abs(x)>28||y<-86&&x*x+(y+86)*(y+86)>800;P(x,y,i?T(stein,.78-(x>0?.2:0)+hh(x>>2,y>>3,k)*.2,x,y):x<-16+ (y+116)*.02?(nacht?T(spuk,.5+(y+60)*.004,x,y):NACHT):T(eisen,.44-(x+16)*.006+((x+40)%14<1?-.25:0)+rr(x/3,y/12,k)*.2,x,y))});
   mal(5,i=>{ks(-12+(i%3)*14,-94+(i/3|0)*56,3,3,eisen[6])});ring(-6,-50,5,6,messing[4],2);if(!nacht){ks(-24,-66,3,3,feuer[4]);ks(-19,-66,3,3,feuer[4])}else{ks(-25,-66,3,3,wachs[6]);ks(-20,-66,3,3,wachs[6])}
   mal(3,i=>{ks(-48-i*9,-4+i*6,96+i*18,7,stein[5-i%2]);ks(-48-i*9,-4+i*6,96+i*18,2,stein[8]);ks(-48-i*9,2+i*6,96+i*18,1,stein[1])});
   [-112,-60,60,112].forEach((X,n)=>{fl(-11,12,-142,-2,(x,y)=>{var W=10-(y+142<70?(70-y-142)*.02:0);if(abs(x)<=W)P(X+x,y,T(marmor,.6-x*.032+(((x+60)%5)<1?-.2:0)+rr(x/5,y/14,k+n)*.2,x,y))});ks(X-15,-150,31,8,marmor[5]);ks(X-15,-150,31,2,marmor[7]);ks(X-15,-6,31,8,marmor[4]);ks(X-15,-6,31,2,marmor[6])});
   ln(106,-132,116,-84,marmor[0],2);ln(116,-84,108,-60,marmor[0]);
   fl(-146,147,-178,-150,(x,y)=>P(x,y,T(marmor,.62-(y+178)*.006+(y<-175||y>-154?.16:0)+rr(x/12,y/6,k)*.16,x,y)));tz('gruft1',0,-171,2,stein[0],0,marmor[7]);
   // Giebel und Dach
   fl(-150,151,-246,-177,(x,y)=>{var a=abs(x)*.46;if(y>-242+a)P(x,y,T(stein,.5+rr(x/8,y/6,k)*.2+(y<-236+a?-.3:0),x,y))});kp(0,-202,17,15,marmor,.6,.04);ring(0,-202,20,18,stein[1],2);schaedel(0,-196,1.5);tz('gruft2',0,-189+3,1,stein[0],0,stein[8]);
   for(i=0;i<2;i++)for(x=-168;x<169;x++){var a=abs(x)*.46,ab=floor((x+400)/24),u=-262+a+i*11+hs(ab,i,k)*3,lo=13+hs(ab,i,k+1)*5-(hs(ab,i,k+2)<.12&&i?9:0);if(abs(x)>164-hs(i,ab,k)*6)continue;for(y=0;y<lo;y++)P(x,u+y,(x+400)%24<1?stein[0]:T(rau(x/20,i,k+5)>.62?moos:schiefer,(x<0?.66:.44)-y*.012+hh(ab,i,k)*.24,x,y));if(i)mal(5,j=>ton(x,u+lo+j,.55+j*.07))}
   kp(0,-274,8,12,stein,{v:.6,rau:.1});kp(0,-290,11,6,stein,{v:.66,rau:.1});
   // Efeu, Zettel an der Tür, zwei Feuerschalen
   mal(58,i=>{x=-136+hs(i,1,k)*46*(1-i/80);y=-4-i*2.6-hs(i,2,k)*12;kp(x,y,6,5,laubA,{k:i,v:.5,korn:.5})});band('gruft3',10,-78,48,.04);[-164,164].forEach(X=>{bt(X,6,X,-26,9,stein,-.5);kp(X,-30,15,7,stein,.6,.05);kp(X,-34,11,3,balken,.1,0);flamme(X-4,-35,1);flamme(X+3,-35,3);flamme(X,-38,0)})},0],
 // Urnenwand: ein Fach ist leer, eins hat geniest
 urnen:[210,190,105,166,o=>{var k=o.v%991,i,j,x,y;fl(-82,83,-134,4,(x,y)=>P(x,y,(y+300)%14<1||(x+300+(floor((y+300)/14)&1)*13)%26<1?stein[1]:T(stein,.52-x*.0016+rr(x/9,y/7,k)*.3,x,y)));for(x=-92;x<93;x++)for(y=0;y<16+hs(x>>3,1,k)*5;y++)P(x,-148+y,(x+300)%22<1?stein[0]:T(schiefer,.6-y*.02+hh((x+300)/22|0,1,k)*.2,x,y));
   for(j=0;j<2;j++)for(i=0;i<3;i++){x=-52+i*52;y=-84+j*54;fl(-19,20,-38,1,(a,c)=>(c>-24||a*a+(c+20)*(c+20)<361)&&P(x+a,y+c,abs(a)>16||c>-3?stein[7]:NACHT));var u=j*3+i,r=[rotton,blau,messing,sand,schiefer,rotton][u];if(u===4){kp(x,y-4,14,4,asche,.6,.3);kp(x+6,y+5,17,4,asche,.7,.4);mal(16,q=>P(x+hh(q,1,k)*50,y+4+hs(q,2,k)*12,asche[5]))}if(u!==2){kp(x,y-13,9,11,r,{rau:.02,v:.62});ks(x-5,y-25,10,4,r[4]);if(u!==4){ks(x-7,y-28,14,3,r[5]);kp(x,y-30,2.6,2.4,r,.7,0)}else{bt(x-14,y-6,x-6,y-9,3,r,.7)}}tz('urne'+(u+1),x,y+4,1,INK,0,stein[8])}},[84,8]]};
function male(g,d){var e=DING[d.art];if(d.fern){g.save();g.scale(.82,.82)}stelle(g,bild(e[0],e[1],e[2],e[3],()=>{e[4](d)},{um:2,schnee:6,fuss:e[5]||null}));if(d.fern)g.restore()}
function dinge(b,H){return lage(b,H).map(o=>o)}
// ── Boden ──
var GB=1040,GH=624,OY=192,hoch,ART,MA;      // ART je 2er-Punkt: 1 Gras, 2 nasses Gras, 3 Kies, 4 frische Erde, 5 Matsch, 6 Pfütze, 7 Laub, 8 Moos, 9 Stein, 10 Kiesbett, 0 Schnee; MA = vorgegebene Art (Gräber)
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>dr(x,y,sx,sy,k))}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=max(rx,ry)*1.4+2,j0=round((y-m-OY)/2),i0=round((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function strich(x,y,s){var u=s[2]-s[0],v=s[3]-s[1],t=((x-s[0])*u+(y-s[1])*v)/(u*u+v*v);t=t<0?0:t>1?1:t;return hypot(x-s[0]-u*t,(y-s[1]-v*t)*1.25)}
// Ein Grab in Höhe und Art legen: 0 frischer Hügel · 1 eingesunken · 2 Platte · 3 Kiesbett mit Einfassung · 4 alter Grashügel
function grabfeld(e){var w=e[2]/2,h=e[3]/2,cx=e[0],cy=e[1]+h,a=e[4],k=cx*7+cy|0;for(var y=cy-h-14;y<cy+h+14;y+=2)for(var x=cx-w-14;x<cx+w+14;x+=2){var i=x>>1,j=(y-OY)>>1;if(i<0||j<0||i>=GB||j>=GH)continue;var f=a===2||a===3?0:(rau(x/9,y/8,k)-.5)*11+(hs(i,j,k)-.5)*4,dx=w-abs(x-cx),dy=h-abs(y-cy),d=(dx<9&&dy<9?9-hypot(9-dx,9-dy):min(dx,dy))+f,o=j*GB+i;
   if(a===2){if(d>0){MA[o]=9;hoch[o]=hoch[o]*.12+7+(d<4?-3+d*.7:0)}}else if(a===3){if(d>0){MA[o]=d<7?9:10;hoch[o]=hoch[o]*.2+(d<7?8:2)}}
   else if(a===1){if(d>-4){hoch[o]-=min(1,(d+4)/13)*17;if(d>3)MA[o]=11}}else if(d>0){if(!a)MA[o]=4;hoch[o]+=(a?12:17)*sin(min(1,d/20)*1.57)+(a?0:hs(i>>1,j>>1,k)*3)}}}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,a,W=[],k0=b.seed%97,s=L.s;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);MA=new Uint8Array(GB*GH);Z=puffer(0,OY-16,2080,1264);
 if(!H.lauf)for(x=-40;x<2120;x+=90)if(x<800||x>1230)W.push([x,wy(x),x+90,wy(x+90),30]);function wy(x){return L.quer(x)}
 for(y=960;y<1450;y+=70)W.push([sy(y),y-40,sy(y+70),y+30,30]);function sy(y){return L.sued(y)}
 if(L.gruft)W.push([L.gx,368,L.gx+s*26,520,24],[L.gx+s*26,520,1040-s*150,738,24]);
 var baeume=L.filter(o=>o.art==='eibe'||o.art==='tot'),gb=L.grube,
  n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n5=R2(150,64,5),n6=R2(22,14,6),nah=netz((x,y)=>{var u=(x-1040)/860,v=(y-790)/345;return sqrt(u*u+v*v)}),
  pf=netz((x,y)=>{var m=(hypot((x-1040)/300,(y-802)/112)-1)*112;if(y<760)m=min(m,abs(x-L.pfad(y))-36);W.forEach(s=>{m=min(m,strich(x,y,s)-s[4])});return m}),
  la=netz((x,y)=>{var m=9;baeume.forEach(o=>{m=min(m,hypot((x-o.x-26)/150,(y-o.y-12)/62))});return m*(.66+dr(x,y,40,24,42)*.7)}),
  pu=netz((x,y)=>{var m=9;L.pf.forEach(p=>{m=min(m,hypot((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,41)*.62))});return m}),
  ma=netz((x,y)=>{var m=gb?hypot((x-gb.x-26)/118,(y-gb.y-6)/52):9;L.gr.forEach(e=>{if(!e[4])m=min(m,hypot((x-e[0])/(e[2]*.92),(y-e[1]-e[3]/2)/(e[3]*.7)))});return m*(.7+dr(x,y,30,18,43)*.66)});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*6+hs(i,j,4)*.9;
 for(n=0;n<800;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*7,z()*.8-.4,(z()<.5?1:-1)*(1+z()*1.6),.2)}
 L.gr.forEach(grabfeld);
 function schritt(ax,ay,bx,by,bogen){var l=hypot(bx-ax,by-ay),w=atan2(by-ay,bx-ax),m=l/27|0;for(var i=0;i<m;i++){var q=i/m,s=i%2?1:-1,x=ax+(bx-ax)*q-sin(w)*(sin(q*3.14)*bogen+s*8),y=ay+(by-ay)*q+cos(w)*(sin(q*3.14)*bogen+s*6);druck(x,y,8,4.6,w,5.4,.9);druck(x-cos(w)*11,y-sin(w)*9,4.2,3.8,w,5.4,.7)}}
 // Karrenspur vom Tor herein, tief; hinaus fährt sie leer, kaum zu sehen. Und die Spur des Mieters, der ausgegangen ist
 for(y=330;y<720;y+=4)[-15,15].forEach(d=>{druck(L.pfad(y)+d,y,3.6,4,1.57,2.6+rau(y/20,d,3)*2,.3)});if(gb&&L.gruft)schritt(gb.x-10,gb.y-40,L.gx,384,34);
 o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=nah(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
   v=.52+d*.05+(n1(i,j)-.5)*.17+(n3(i,j)-.5)*.1-max(0,min(.15,(k-.9)*.22))-(MA[o]===11?.1:0),p=pf(i,j)+fr*20,M=MA[o],m=ma(i,j)+fr*.4,l0=la(i,j)+fr*.5;
  if(M===9){art=9;if(MA[o-1]!==9||MA[o+1]!==9||MA[o-GB]!==9||MA[o+GB]!==9)v-=.3;q=abs(dr(x,y,19,14,47)-.5)<.02;c=rau(x/12,y/9,48)>.7?T(moos,v,x,y):q||v<.25?stein[1]:T(stein,v+.02,x,y)}
  else if(M===10){art=10;c=T(kies,v+.14+hh(x>>2,y>>2,7)*.34,x,y)}
  else if(M===4){art=4;c=T(erde,v+.04+hh(x>>2,y>>2,8)*.24,x,y)}
  else if(pu(i,j)+fr*.4<1){art=6;q=rau(x/34,y/6,33);c=pu(i,j)+fr*.4>.9?schlamm[1]:T(himmel,.36+q*.34+rr(x/80,y/26,35)*.5-(pu(i,j)>.74?.12:0),x,y)}
  else if(pu(i,j)+fr*.9<1.3){art=5;c=T(schlamm,v+.06,x,y)}
  else if(p<0){q=p>-9&&hs(x>>3,y>>2,5)<.4;art=3;c=T(q?moos:kies,v+.03+hh(x>>1,y>>1,7)*.24*(k>.4?1.2:.7)+(p>-5?-.12:0)+(rau(x/46,y/20,12)-.5)*.16,x,y)}
  else if(m<1){art=4;c=T(erde,v+.06+hh(x>>1,y>>1,8)*.16,x,y)}
  else if(l0<.86){art=7;c=T(laubB,v+.02+(dr(x,y,5,3,45)-.5)*.5,x,y)}
  else if(n2(i,j)*.7+n5(i,j)*.3+fr*.4>.68){art=8;c=T(moos,v-.02+(dr(x,y,4,3,37)-.5)*.3,x,y)}
  else if(n5(i,j)*.6+n1(i,j)*.4+fr*.3>.53){art=2;c=T(nass,v+(dr(x,y,3,9,37)-.5)*.4,x,y)}
  else{art=1;c=T(gras,v+(dr(x,y,3.2,8,37)-.5)*.36,x,y)}
  if(b.schnee&&art!==6){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5-(art===3||art===4||art===5?.52:.22);if(q>0){c=T(schnee,.5+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16-(k>1.1?.1:0)-(q<.035?.2:0),x,y);art=0}}
  ART[o]=art;a=j*4160+x+33280;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?6:3}});
 function bei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?6:ART[y*GB+x]}
 for(n=0;n<14000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.86:1.12);
 // Kiesel und Randsteine
 for(n=0;n<2300;n++){x=z()*2080|0;y=OY+z()*1244|0;q=bei(x,y);if(q!==3&&q!==4&&!(q===1&&n%9===0))continue;a=2+(z()*3|0);ton(x+a,y+2,.7);ton(x+1,y+2,.7);ks(x,y,a,2,(q===4&&n%4?erde:stein)[4+(z()*3|0)]);P(x,y,q===4?erde[6]:stein[7])}
 function rand(x,y){if(z()<.2||bei(x,y)===6)return;var w=6+z()*3;kp(x,y,w,3.6+z(),stein,{k:n++,v:.56,rau:.24,moos:.12});for(var i=-w;i<w;i++)ton(x+i+2,y+5,.62)}
 if(!H.lauf){for(x=20;x<2080;x+=21)if(abs(x-1040)>326){rand(x,wy(x)-29+z()*3);rand(x,wy(x)+29+z()*3)}for(a=0;a<6.28;a+=.062){x=1040+cos(a)*308;y=802+sin(a)*116;if(abs(sin(a))>.3&&abs(x-L.pfad(y))>50&&!(y>860&&abs(x-1040)<52))rand(x,y)}}for(y=400;y<690;y+=17){rand(L.pfad(y)-40,y);rand(L.pfad(y)+40,y)}
 // hinter dem Zaun: ältere Reihen, klein und schief
 for(n=0;n<150;n++){y=212+(n%6)*13+z()*5;x=z()*2080;q=.34+(y-205)/170;var w=20*q,ho=30*q,ne=hh(n,1,3)*.3,r=n%5?stein:sand;if(abs(x-L.pfad(330))<30)continue;for(j=0;j<ho;j++)for(i=0;i<w+3;i++){a=(i-w/2)/(w/2);if(j<ho-w*.4*(a<1?1-sqrt(1-a*a):1))P(x+i+j*ne,y-j,i>=w?r[1]:T(r,.5-a*.14-(80-y+205)*.001,i,j))}if(n%7===0)ks(x+w/2-1,y-ho-5,3,8,r[4]),ks(x+w/2-4,y-ho-3,9,2,r[4])}
 // Halme und Büschel, besonders an Gräbern
 for(n=0;n<11500;n++){x=z()*2080;y=OY+z()*1248;q=bei(x,y);if(!(q===1||q===2||q===8&&z()<.3||q===3&&z()<.035||q===7&&z()<.2))continue;var hb=(y<330?2:3)+z()*(q===2?9:6);for(i=0;i<4;i++){ne=(i-1.5)*.35;for(a=0;a<hb;a++)P(x+i*1.6+ne*a*.6,y-a,(q===2?nass:gras)[min(6,2+(a/hb*3|0)+(i&1))])}P(x+2,y+1,gras[0]);P(x+4,y+1,gras[0])}
 for(x=0;x<2080;x+=2){q=rau(x/26,3,k0)*10;for(i=0;i<3;i++)for(y=0;y<q+hs(x,i,5)*5-i*3;y++)P(x+i,196-y+i*2,(b.schnee?schnee:gras)[min(6,1+i+(y/q*2|0))])}
 // Herbstlaub: dicht unter den Bäumen, sonst verweht
 for(n=0;n<7600;n++){x=z()*2080|0;y=OY+z()*1246|0;i=la(x>>1,(y-OY)>>1);q=nah(x>>1,(y-OY)>>1);if(z()>(i<1?1:i<1.7?.5:q<.34?.05:.2)||bei(x,y)===0)continue;a=herbst[1+(z()*5|0)];ton(x+1,y+2,.7);ton(x+3,y+2,.7);ks(x,y,3+(n&1),1,a);ks(x+1,y-1+(n&2),2,1,a);P(x,y,herbst[5])}
 // weiße und blasse Blümchen auf alten Gräbern
 if(!b.schnee)L.gr.forEach((e,m)=>{if(e[4]===2||!e[4])return;for(i=0;i<9;i++){x=e[0]+(z()-.5)*e[2]*.8;y=e[1]+8+z()*(e[3]-16);var f=[tuch,lila,gelb][m%3];ks(x-1,y,3,1,f[4]);ks(x,y-1,1,3,f[5]);P(x,y,gelb[3]);P(x+1,y+2,gras[0])}});
 // Gruppentarif: zehn Gruben auf Vorrat, eine Mannschaft lang
 if(L.reihe)mal(10,n=>{x=L.rx-148+n*30;fl(0,25,0,32,(i,j)=>{var e=rau(i/5,j/5,n)*3;if(i>e&&i<25-e&&j>e&&j<32-e*.6)P(x+i,352+j,j<9?T(erde,.7-j*.045+hh(i>>1,j>>1,n)*.3,i,j):erde[0])});mal(16,q=>kp(x-2+hs(q,n,1)*28,386+hs(q,n,2)*4,3.4,2.4,erde,{k:q,v:.62}));if(n===9){kp(x+12,376,9,5,erde,.5)}});
 // ein Boden aus Klage: Blütenblätter vom Tor bis zum Rondell
 for(n=0;n<70;n++){y=350+z()*380;x=L.pfad(y)+(z()-.5)*62;ks(x,y,2+(n&1),2,[stoff,rosa,tuch][n%3][4])}
 if(nacht)nachts(L);
 var c1=H.leinwand(2080,1264);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1264),0,0);g.drawImage(c1,0,OY-16);hoch=MA=null;
 // Kissensteine an den Gräbern ohne Grabstein
 var KI=[0,1,2].map(k=>bild(60,40,28,32,()=>{grab(34+k*3,15+k*2,{r:[stein,schiefer,sand][k],k:k+4,D:6});mal(3,i=>ks(-9+i*2,-11+i*3,18-i*5,1,stein[1]))},{fuss:[19,4]}));L.gr.forEach((e,m)=>{if(e[5])stelle(g,KI[m%3],0,round(e[0]),round(e[1]+3))})}
// Nachtfarbe, aber um jede Kerze bleiben die Farben warm
function nachts(L){var W=[];function um(X,Y,R0){for(var y=max(Z.y,Y-R0*.6|0);y<min(1440,Y+R0*.6);y++)for(var x=max(0,X-R0|0);x<min(2080,X+R0);x++){var q=hypot((x-X)/R0,(y-Y)/R0/.6);if(q<1){var o=(y-Z.y)*2080+x;W.push(o,Z.d[o],pow(1-q,1.2))}}}
 L.kerzen.forEach(q=>um(q[0],q[1]-2,135));if(L.gruft){um(L.gx-120,372,130);um(L.gx+120,372,130)}if(L.grube)0;mond(Z.d,.5);
 for(var i=0;i<W.length;i+=3){var c=W[i+1],a=Z.d[W[i]],f=W[i+2],m=(s,k)=>min(255,(a>>s&255)*(1-f)+(c>>s&255)*k*f)|0;Z.d[W[i]]=pack(m(0,1.75),m(8,.86),m(16,.42))}}

// ── Ferne: tiefer Himmel, Hügel voller Gräber, oben die Arena, von der ein Weg genau hierher führt ──
function ferne(g){var s=b.seed%997,x,y,i,v,B=1040,N=115;Z=puffer(0,0,B,N);
 var S=nacht?R('0c1226 101a34 182644 223456 2e4468 3e587c'):abend?R('3e2c54 5a3c6c 7e4e80 a8668c cc8a94 e8b4a0'):R('75838e 87949d 99a5ac acb6ba bec6c6 ced3d0'),mx=(LA.gx-LA.s*104)>>1;
 for(y=0;y<N;y++)for(x=0;x<B;x++)P(x,y,T(S,y/92+rr(x/60,y/6,s)*.3+rr(x/170,y/15,s+1)*.34,x,y));
 if(nacht){for(i=0;i<70;i++)P(hs(i,1,s)*B,hs(i,2,s)*50,hex(i%5?'8e9cc4':'dde2f8'));for(y=-44;y<45;y++)for(x=-44;x<45;x++){v=hypot(x,y);if(v<25)P(mx+x,28+y,v>23.6?hex('c2c8bc'):rau(x/8+9,y/8,3)>.6?hex('ccd0c0'):hex('eef0dc'));else if(v<40&&hs(x,y,2)>(v-25)/15)P(mx+x,28+y,hex(v<31?'52688a':'344c70'))}
  // Wolkenstreifen vor dem Mond
  for(x=-60;x<61;x++)for(y=0;y<4;y++)if(rau((x+mx)/16,y/2,s)>.42)P(mx+x,36+y+sin(x/20)*2,hex(y?'2a3e60':'5a7094'))}
 var hu=[[62,16,nacht?'16203a 1a2844 1e304e':abend?'5a4668 6a5274 7a6080':'76848a 828f92 8e9a9a'],[76,17,nacht?'121c30 17243a 1c2c44 223450':abend?'44384e 54445a 645266 746272':'5c6c66 687a70 74877a 829484'],[93,12,nacht?'0e1826 13202e 182a38 1e3442':abend?'2e2c36 3a3a40 46484a 525654':'3e5044 4a5e4e 566c58 647a64']];
 function ob(n,x){return hu[n][0]-rau(x/150,n,s+3)*hu[n][1]-rau(x/40,n,s+4)*3}
 hu.forEach((e,n)=>{var r=R(e[2]);for(x=0;x<B;x++){var o=ob(n,x);for(y=floor(o);y<N;y++)P(x,y,b.schnee&&!nacht&&rau(x/20,y/7,s+n)>.42?schnee[2+n]:T(r,.34+rau(x/30,y/8,s+n)*.5+(y-o<1?.16:0),x,y))}
  if(n===1){// Arena auf dem Hügel und der gewundene Weg
   var ax=(1040+LA.s*60>>1)+hh(1,8,s)*120|0,ay=ob(1,ax)+4|0,q=nacht?R('0c1424 141f36 1c2b48 f0b850'):abend?R('33283e 42344c 57465e ffc070'):R('4c5458 626a6c 7e8584 30363a');fl(-36,37,-25,8,(x,y)=>{var u=x/36,e=sqrt(max(0,1-u*u)),Y=y-e*5,w=asin(u)*8.2+40,j=floor((Y+22)/8);if(Y>2||y<-17-e*5+(x>6?min(5,x-6)+hs(x>>1,1,s)*2:0))return;if(y<-17+e*5&&x<=6||y<-12+e*5&&x>6)return P(ax+x,ay+y,q[y<-14-e*3?2:0]);var bo=w-floor(w)<.56&&(Y+22)%8>2&&(Y+22)%8<7.4;P(ax+x,ay+y,bo?q[nacht||abend?hs(floor(w),j,s)<.6?3:0:0]:q[(Y+22)%8<1.2?2:u<-.3?2:1])});
   for(y=ay+4;y<N;y++){v=(y-ay)/(N-ay);x=ax+(LA.px/2-ax)*v+sin(v*9)*22*(1-v);ks(x,y,1+v*7,1,nacht?r[3]+0x101010:abend?hex('927a80'):hex('a5aaa0'))}}
  // Steine über Steine, bis zum Horizont
  if(n)for(i=0;i<(n>1?230:330);i++){x=hs(i,n,s+7)*B|0;y=ob(n,x)+hs(i,n,s+8)*(n>1?24:20)+3|0;v=n>1?3+(hs(i,3,s)<.3):2;ks(x,y-v,n,v+1,r[r.length-1]+(nacht?0x0a0a0a:0x161616));P(x+n,y-v+1,r[0]);P(x+n,y,r[0]);if(n>1&&i%9===0)ks(x-1,y-v-1,4,1,r[3])}
  if(n>1)for(i=0;i<34;i++){x=hs(i,5,s+9)*B|0;y=ob(n,x)+4|0;v=9+hs(i,6,s)*10;for(var j=0;j<v;j++){var w=sin(min(1,(j+1)/v)*3)*2.6;ks(x-w,y-j,w*2,1,r[j%3===0?1:0])}}});
 var c=H.leinwand(B,N);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),B,N),0,0);g.drawImage(c,0,0,2080,230)}
// ── Kleinigkeiten ──
function pflock(x,y,w,s,k,c){var n=t(s).split('|').length;bt(x,y,x,y+n*13+7,4,holz,{v:.45,k:k});schild(s,x,y-8,w,k,c||INK,hh(k,1,1)*.12)}
var K={schild:[230,170,()=>{bt(-76,-20,-74,8,9,eiche,{rund:1,k:3});bt(72,-20,74,8,9,eiche,{rund:1,k:4});tafel(0,-122,206,66,2,-.02,5);tz('schild1',0,-112,2,INK,-.02);tz('schild2',0,-83,2,INK,-.02);tafel(-6,-54,116,33,2,.03,8,schnitt);tz('schild3',-6,-48,1,stoff[1],.03);mal(11,i=>halm(-84+i*17,9,9,gras,i))},[86,6]],
 gruppe:[130,80,()=>{bt(0,-20,0,6,5,holz,.45);schild('gruppe',0,-46,82,6,INK,.03)},0],
 fuss:[80,60,()=>grab(50,38,{f:0,r:stein,k:7,t:'titus2',ty:9}),[28,6]],
 kerzen0:[60,56,()=>{kerze(-11,4,20,4);kerze(1,7,12,4,stoff);kerze(13,3,26,4);kp(1,9,20,3,wachs,.5,.3)},[20,5]],
 kerzen1:[56,56,()=>{schaedel(-3,5,1.4);kerze(-3,-10,13,3);kerze(15,7,9,4,stoff)},[20,5]],
 kerzen2:[56,60,()=>{ks(-10,-30,20,30,eisen[1]);ks(-7,-26,14,23,nacht?feuer[3]:himmel[5]);kerze(0,-4,9,3);ks(-1,-26,2,23,eisen[2]);ks(-12,-33,24,4,eisen[4]);ks(-6,-38,12,5,eisen[3]);ks(-12,-2,24,5,eisen[3])},[15,5]],
 rest:[80,64,()=>{grab(42,40,{f:0,r:sand,k:3,n:.05,t:'rest',ty:12})},[25,6]],
 gesicht:[70,50,()=>{kp(0,-6,17,15,marmor,{v:.62,rau:.1,k:3,unten:6});kp(0,-7,12,11,marmor,{v:.74,rau:.04,korn:.06});[-5,5].forEach(e=>{ln(e-3,-11,e+3,-11,marmor[0]);ln(e-3,-14,e+3,-15,marmor[1])});ln(0,-10,1,-5,marmor[1]);mal(9,i=>P(-4+i,-1-abs(i-4)*.6,marmor[0]));mal(5,i=>halm(-18+i*9,8,6,gras,i))},[20,5]],
 schaufel:[70,80,()=>{kp(-6,4,18,6,erde,.6);schaufel(-4,-4,-1.4)},[18,5]],
 knochen:[80,40,()=>{schaedel(-16,2,1.2);kno(-4,2,18,-3);kno(0,-4,20,6);kno(24,2,32,5)},[26,5]],
 welk:[110,64,()=>{kranz(0,-18,17,stoff,0);band('kranz1',0,-14,86,-.08)},[24,5]],
 frisch:[110,64,()=>{kranz(0,-18,17,rosa,1);band('kranz2',0,-14,66,.07)},[24,5]],
 hand:[60,60,()=>{kp(0,3,20,6,erde,.62);kno(0,2,-2,-18);mal(4,i=>ln(-7+i*4,-24,-9+i*4.6,-32+abs(i-1),knochen[5],2));ln(4,-20,9,-24,knochen[5],2);kp(-1,-21,6,4,knochen,.7,.1);ln(-2,-22,7,-40,moos[4],2);mal(5,i=>kp(7+cos(i*1.26)*5,-43+sin(i*1.26)*5,3.6,3.4,stoff,.8,.1));kp(7,-43,2,2,gelb,.7,0)},[20,5]],
 rohr:[90,66,()=>{kp(0,4,26,8,erde,{v:.6,k:2});bt(-6,4,-6,-30,7,messing,-.6);bt(-9,-32,8,-32,8,messing,-.6);ks(8,-36,3,8,blau[6]);pflock(20,-10,52,'rohr',4)},[26,6]],
 uhr:[80,70,()=>{pfeiler(0,26,20,3);Z.y+=13;kp(0,-24,21,6,marmor,.7,.03);Z.y-=13;ln(0,-37,9,-48,messing[4],2);ln(0,-36,-14,-35,INK);schild('uhr',0,-21,46,3,INK)},[18,5]],
 post:[80,80,()=>{bt(0,-20,0,7,6,holz,.45);fl(-17,18,-46,-16,(x,y)=>(y>-36||x*x+(y+36)*(y+36)*2.8<300)&&P(x,y,T(schiefer,.62-x*.014-(y+46)*.004,x,y)));ks(-11,-38,22,3,NACHT);ks(-6,-46,13,11,tuch[4]);ln(-6,-46,0,-40,tuch[1]);ln(6,-46,0,-40,tuch[1]);schild('post',0,-31,68,2,INK,-.03)},[16,5]],
 hund:[100,64,()=>{grab(58,34,{f:0,r:schiefer,k:5,t:'hund',ty:8});Z.y-=2;kno(-20,8,24,5);kno(-20,9,24,6);Z.y+=2;kp(36,3,6,3,rotton,.6,.05)},[34,6]],
 weiser:[110,96,()=>{bt(0,-70,0,6,6,holz,{v:.5,rund:1});[['w1',-18,-70,-.06],['w2',20,-54,.05],['w3',-14,-38,.12]].forEach((q,i)=>{schild(q[0],q[1],q[2],46,i+3,i>1?stoff[1]:INK,q[3])})},[14,5]],
 schwert:[60,80,()=>{kp(0,4,20,6,erde,.6);bt(0,4,0,-34,5,eisen,-.8);bt(-10,-34,10,-34,4,messing,-.6);bt(0,-36,0,-46,4,leder,.6);kp(0,-54,11,10,eisen,{v:.6,rau:.03,korn:.1,unten:-46});ks(-8,-52,16,3,NACHT);mal(14,i=>ks(-9+i*1.4,-68-sin(i/4)*3,2,6,stoff[3+(i&1)]));ks(-1,-24,2,14,eisen[7])},[17,5]],
 spiel:[150,50,()=>{fl(-26,27,-8,9,(x,y)=>abs(x)+abs(y)*.4<27&&P(x,y-3,T(stein,.66+rr(x/9,y/5,2)*.3,x,y)));ks(-26,6,53,4,stein[1]);[[-15,-6],[-8,-3]].forEach(p=>{ks(p[0],p[1]-5,6,6,knochen[5]);P(p[0]+1,p[1]-4,INK);P(p[0]+4,p[1]-1,INK)});mal(3,i=>{ks(3+i*5,-9+i,6,8,tuch[4+(i&1)]);ks(5+i*5,-7+i,2,3,stoff[3])});pflock(34,-18,58,'spiel',5)},[30,6]],
 zaehne:[60,50,()=>{bt(-15,-20,15,-20,5,holz,.7);ks(-13,-18,26,16,holz[3]);ks(-13,-10,26,1,holz[1]);kp(0,-12,2,2,messing,.7,0);bt(-13,-16,-13,5,3,holz,.5);bt(13,-16,13,5,3,holz,.4);ks(-9,-35,12,13,blau[5]);ks(-9,-35,2,13,blau[6]);ks(-7,-29,8,3,tuch[5]);ks(-7,-26,8,1,stoff[3]);ks(-7,-25,8,2,tuch[5]);kerze(9,-23,7,2)},[17,5]],
 matte:[90,40,()=>{fl(-41,42,-9,10,(x,y)=>P(x,y,abs(x)>38||abs(y)>7?seil[2]:T(seil,.6+(((x>>1)+(y>>1))&1?.1:-.08),x,y)));tz('matte',0,-3,1,INK)},[44,10]],
 mass:[110,130,()=>{bt(0,-94,0,6,12,holz,{v:.66,k:2});mal(4,i=>{var y=[-26,-46,-64,-90][i];ks(-6,y,12,2,INK);ks(6,y-2,24,1,seil[3]);if(i<3)text('SML'[i],14,y-9,1,tuch[5])});schild('mass',22,-104,34,2,stoff[1]);bt(-14,6,14,6,5,holz,.4)},[14,4]],
 pilze:[60,34,()=>mal(5,i=>{var x=-18+i*9,y=hs(i,1,3)*6-1,h=7+hs(i,2,3)*8;ks(x-1,y-h,3,h,knochen[5]);kp(x,y-h,5.5,4,i&1?lila:asche,{v:.68,rau:.05,unten:y-h+2})}),[22,4]],
 brot:[90,54,()=>{ks(-26,0,52,5,erde[1]);fl(-26,27,-10,6,(x,y)=>P(x,y,(x+40)%13<7^(y+20)%8<4?stoff[4]:tuch[4]));kp(-9,-7,10,6,halme,.6,.06);kp(9,-6,6,4,gelb,.7,.05);bt(19,0,19,-15,8,rotton,-.6);ks(16,-20,7,4,rotton[5]);bt(-32,8,-14,-32,4,holz,-.6);bt(-24,-34,0,-24,5,eisen,-.6)},[32,6]],
 giess:[60,50,()=>{fl(-10,11,-20,3,(x,y)=>P(x,y,T(schiefer,.62-x*.026,x,y)));bt(10,-8,25,-24,5,schiefer,-.6);kp(26,-26,5,4,schiefer,.6,.02);ring(-13,-12,6,8,schiefer[5],2);kp(0,-20,10,3,balken,.1,0)},[16,5]],
 vase:[60,66,()=>{kp(0,-8,9,10,rotton,{v:.62,rau:.02,unten:3});ks(-5,-20,10,5,rotton[4]);mal(6,i=>{var a=-2.4+i*.33,X=cos(a)*24,Y=-18+sin(a)*22;ln(0,-18,X,Y,moos[3],2);ln(X,Y,X+(X<0?-4:4),Y+8,moos[3]);kp(X+(X<0?-5:5),Y+9,4,4,[stoff,lila,welk][i%3],.5,.2)})},[12,4]],
 deckel:[110,50,()=>{bt(-40,-2,38,-14,22,holz,{v:.6,k:3,zack:3});bt(-40,-2,38,-14,2,holz,.2);schild('deckel',-2,-15,68,4,INK,-.13);mal(4,i=>{ln(-34+i*22,-9-i*3,-36+i*22,-17-i*3,eisen[5],2)})},[42,7]],
 stiefel:[70,54,()=>{heu0(28,24);[-7,9].forEach((x,i)=>{bt(x,-20,x+(i?3:-3),-38,8,leder,.55);kp(x+(i?6:-6),-41,8,4.4,leder,{v:.6,rau:.04})})},[28,6]]};
// Laubhaufen, aus dem noch jemand herausschaut
function heu0(w,h){fl(-w-6,w+7,-h,6,(x,y)=>{var W=w*pow(max(0,(y+h)/(h+3)),.5);if(abs(x)<W+hs(x>>1,y>>1,2)*4)P(x,y,T(herbst,.58-x/w*.18+hh(x>>1,y>>1,3)*.6,x,y))})}
var STETS=['gesicht','weiser','schaufel','knochen'],WECHSEL=['welk','frisch','hand','rohr','uhr','post','hund','schwert','spiel','zaehne','matte','mass','pilze','brot','giess','vase','deckel','stiefel'];
function sprite(n){var S=male.S,e=K[n];return S[n]||(S[n]=bild(e[0],e[1]+8,e[0]>>1,e[1]-14,()=>{e[2]()},{fuss:e[3]||null,schnee:3}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n,x,y;
 function setze(n,x,y,flip){A.push({n:n,x:round(x),y:round(y),male:g=>{stelle(g,typeof n==='string'?sprite(n):n,flip)}})}
 function platz(n,m){for(var t=0;t<110;t++){var x=275+z()*1530,y=432+z()*760;if(L.weg(x,y,26)||hypot((x-1040)/300,(y-806)/112)<1||L.kies(x,y,16)||!frei(L,x,y,82)||L.pf.some(q=>hypot(q[0]-x,(q[1]-y)*2)<q[2]+46)||L.gr.some(q=>abs(q[0]-x)<q[2]/2+(n==='gesicht'||n==='pilze'?20:36)&&y>q[1]-6&&y<q[1]+q[3]+12)||A.some(q=>hypot(q.x-x,(q.y-y)*1.35)<m))continue;setze(n,x,y);return}}
 if(L.sx)setze('schild',L.sx,L.sy);if(L.reihe)setze('gruppe',L.rx,350);
 L.forEach(o=>{if(o.art==='titus')setze('fuss',o.x,o.y+226)});L.kerzen.forEach(q=>{setze('kerzen'+q[2],q[0],q[1])});if(L.gruft){setze('kerzen0',L.gx-86,L.gx?382:0);setze('kerzen1',L.gx+88,384)}
 if(L.most){x=L.most.x+(L.most.x<1040?-86:86);y=L.most.y+6;if(!L.weg(x,y,26)&&frei(L,x,y,60)&&!L.gr.some(q=>abs(q[0]-x)<46&&y>q[1]&&y<q[1]+q[3]))setze('rest',x,y);else platz('rest',90)}
 STETS.forEach(n=>platz(n,100));mal(12,i=>{n=Wa.splice(floor(z()*Wa.length),1)[0];platz(n,92)});
 // Büsche, Farn und Kerzen am Rand
 for(i=0;i<60&&A.length<56;i++){var s=i%4;x=s<2?(s?1890+z()*150:40+z()*150):120+z()*1840;y=s<2?430+z()*830:1226+z()*60;if(L.weg(x,y,22)||!frei(L,x,y,44)||A.some(q=>hypot(q.x-x,q.y-y)<64)||L.gr.some(q=>abs(q[0]-x)<56&&y>q[1]-10&&y<q[1]+q[3]+20))continue;setze(busch(i%7===3?3:z()*3|0),x,y,z()<.5)}
 return A}
function busch(k){var S=male.S,n='busch'+k;return S[n]||(S[n]=bild(120,90,60,76,()=>{var i,j;if(k<1)mal(4,i=>krone([[-24+i*16,-14-(i&1)*8,18,14]],eibeL,i,.6));
  else if(k<2)for(i=0;i<9;i++){var a=-2.9+i*.33,X=0,Y=0;for(j=0;j<26;j++){X=cos(a)*j*1.7;Y=sin(a)*j*1.5+j*j*.035;ks(X,Y,2,2,gras[2]);if(j>3&&j%2){var l=7-abs(j-10)*.35;ln(X,Y,X-l*.7,Y+l*.5,gras[3+(i&1)]);ln(X,Y,X+l*.7,Y+l*.4,gras[4+(i&1)])}}}
  else if(k<3)for(i=0;i<15;i++){a=hh(i,1,3)*46;j=22+hs(i,2,3)*26;ln(a,3,a*1.3+hh(i,3,3)*8,-j,welk[2+i%3],2);kp(a*1.3+hh(i,3,3)*8,-j,2.6,5,welk,.66,.1)}
  else{Z.x+=8;grab(44,40,{f:4,r:stein,k:9,n:-.2});Z.x-=8;kp(30,2,10,5,stein,{v:.5,k:4,rau:.3})}},{fuss:[34,7],schnee:3}))}

// ── Vordergrund: Böschung, umgesunkene Steine von hinten, Kerzen, Aushub mit Schild ──
function vorn(g){var z=H.zufall(6),V=1290,x,y,n,L=LA,sx=560+z()*180+(z()<.5?0:640);function an(B,x,y,f){stelle(g,B,f,round(x),round(y))}
 var B=bild(2080,150,0,0,()=>{for(x=0;x<2080;x++){var o=106-rau(x/70,1,b.seed%91)*30-rau(x/11,2,3)*10-hs(x>>1,1,4)*6;for(y=max(20,floor(o));y<150;y++){var v=.44-(y-o)/110+rr(x/4,y/9,8)*.5;P(x,y,T(abs(x-sx)<150-(y-o)*.2+rau(y/9,1,5)*30?erde:nass,v,x,y))}}},{});
 g.drawImage(B.c,0,V);
 for(x=-20;x<2100;x+=120+z()*80){n=z();if(abs(x-sx)<190||L.vk.some(q=>abs(q-x)<70))continue;let k=x|0,w=52+n*22|0;an(bild(130,130,60,112,()=>grab(w,56+n*26|0,{f:k%5,r:[stein,schiefer,sand][k%3],k:k,n:hh(k,1,1)*.36}),{um:2,schnee:5}),x,V+140+n*8)}
 an(bild(330,120,165,100,()=>{kp(-10,6,150,44,erde,{k:4,v:.5,rau:.16,unten:18});mal(40,i=>kp(-140+hs(i,1,5)*270,-10-hs(i,2,5)*14+abs(i-20)*.6,4,3,i%4?erde:i%8?stein:knochen,{v:.64,k:i}));bt(-52,-36,-50,8,9,holz,{k:4,v:.42});bt(62,-34,60,8,9,holz,{k:5,v:.42});tafel(4,-84,166,54,2,.02,12);tz('vorn',4,-77,2,INK,.02);schaufel(-112,-6,-1.25)},{um:2}),sx,V+140);
 L.vk.forEach((q,i)=>{an(sprite('kerzen'+i),q,V+122)});
 for(x=-10;x<2100;x+=60+z()*70){n=z();if(abs(x-sx)<170||L.vk.some(q=>abs(q-x)<46))continue;an(busch(n<.36?0:n<.76?1:2),x,V+152-z()*8,z()<.5)}}

// ── Bewegtes: Nebel kriecht, Kerzen flackern, ein Blatt fällt, die Klingelschnur zuckt einmal ──
function leben(){var L=LA,A=[],i;function kopie(w,h,f,o){return (g,k)=>{g.drawImage(bild(w,h,0,0,()=>f(k),Object.assign({um:0,ohneSchnee:1},o)).c,0,0)}}
 var F=nacht?[150,176,214]:abend?[206,176,206]:[214,220,222],s=b.seed%991;
 [[L.gx-150,392],[1040+L.s*430,1010]].forEach((q,m)=>{if(m&&!nacht&&!abend)return;A.push({x:round(q[0]),y:q[1],b:380,h:56,n:8,fps:2.5,male:kopie(380,56,k=>{fl(0,190,0,28,(x,y)=>{var a=x*.033,w=k*.785,d=rau(5+cos(a)*2.4+x/60+cos(w)*.3,y/7+sin(w)*.4+m*9,s)*.66+rau(x/16+cos(w)*.5,y/5+sin(w)*.5,s+1)*.34,e=(1-pow(abs(x-95)/95,2.4))*(1-pow(abs(y-14)/14,2)),v=(d-.28)*e*1.9;if(v>.05){v=min(4,floor(v*7+hs(x,y,3)*.9));if(v)ks(x*2,y*2,2,2,(v*(nacht?21:29)<<24|F[2]<<16|F[1]<<8|F[0])>>>0)}})})})});
 L.kerzen.slice(0,2).forEach(q=>{var f=[[-11,-18],[-3,-25],[0,-15]][q[2]];A.push({x:q[0]+f[0]-6,y:q[1]+f[1]-14,b:12,h:18,n:6,fps:7,hell:true,male:kopie(12,18,k=>{flamme(6,14,k)})})});
 if(L.glocke){var o=L.glocke;A.push({x:o.x+8,y:o.y-68,b:22,h:62,n:8,fps:9,pause:9,male:kopie(22,62,k=>{var d=[0,3,-2,3,-2,2,-1,0][k];ln(12,12+abs(d),12+d,40,seil[5]);ln(12+d,40,12,60,seil[5]);ln(15,0,12,12+abs(d),holz[5],2)})})}
 return A}

// ── Licht: Tag grau und still, Abend violett, Nacht mit Mond, Kerzen und einem Schein aus der Gruft ──
function licht(b){if(b.zeit==='tag')return{farbe:b.schnee?[.92,.95,1]:[.97,.98,1]};var L=lage(b,self.AT3KAMPFKARTE.rechner(b)),n=b.zeit==='nacht',Q=[],k=n?1:.42;function an(x,y,r,f,s){Q.push({x:x,y:y,r:r,farbe:f||(n?[1,.7,.34]:[1,.42,.12]),kraft:(s||.8)*k})}
 L.kerzen.forEach(q=>{an(q[0],q[1]-10,150,0,1.1)});L.vk.forEach(x=>an(x,1392,140));if(L.gruft){an(L.gx-164,322,120);an(L.gx+164,322,120);an(L.gx,384,150,[.9,.62,.3],.5);if(n)an(L.gx-24,300,120,[.4,1,.62],.7)}
 if(L.some(o=>o.art==='tor'))[-88,88].forEach(e=>an(L.px+e,232,110));if(n)an(L.gx-L.s*96,80,230,[.62,.7,.86],.62);
 return{farbe:n?(b.schnee?[.42,.5,.7]:[.54,.62,.9]):[.86,.74,.94],richtung:n?[.34,.2]:[1.05,.24],quellen:Q}}
var LA=null;
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';male.S={};LA=lage(b,H);if([3,4,14,15,2].indexOf(b.biom)>=0){gras=R('38371e 484726 5c5a30 72703e 8a8650 a29c66 bab27e');nass=R('30341e 40462a 525a36 687044 808656 989c6c b0b286')}}
self.AT3KAMPFKARTE.melde({id:'friedhof',dinge:dinge,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:boden,male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
