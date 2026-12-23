// WAS DIE DATEI TUT: Kampfkarte „Hof“ (KF17, KAMPFKARTEN_FAHRPLAN.md): ein Gutshof zur Erntezeit, verlassen. Idee: Der Bauer ist nicht da. Die Schürze schon.
// Gemalt wie wald2.js und dorf.js (Werkzeug von dort): Punkt für Punkt in einen Puffer Z, Farbreihen dunkel → hell, Licht von links oben, danach Umriss.
//  · Anders als das Dorf: graue Bretter, Feldstein und rote Ziegel statt Fachwerk und Stroh, ein goldener Hof zwischen Acker und Stoppelfeld, niemand wohnt mehr hier.
//  · lage(b,H): wo alles steht, reine Rechnung auch für den Kampfkern; die Tageszeit ändert daran nichts. Nachts steht kein Mond am Himmel: Er liegt im Trog.
//  · Hohes steht nur außerhalb der Kampffläche oder als Hindernis. Kleinigkeiten: STETS liegt immer da, WECHSEL je Fundort zum Teil.
(()=>{'use strict';
var H,b,Z,hs,rau,ab=false,na=false;

// Kurznamen: P Punkt · ks Kasten · ln Linie · bt Brett (Zahl statt o = Helligkeit, negativ = rund) · kp Klumpen (Zahlen statt o = Helligkeit, Rauheit) · T Farbe aus einer Reihe
//  na nacht · ab abend · ss schnee · gr gras · se seil · gu grau · kn korn · mt mist · NA NACHT · tf tafel · ws wandschatten · fg fluegel · mg mauerglatt · hm halme · es eisen · sn stein · hz holz · tc tuch · ld leder · ec eiche · sd schild · mr mauer · sm schlamm · hi himmel · ms messing · si schnitt · zg ziegel · bz brett · kp und bt mit {k: Seed, v: Helligkeit}
var{abs,atan2,ceil,cos,floor:fl,hypot:hy,max,min,pow,round:ro,sin,sqrt}=Math;
// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var ec=R('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),
 gu=R('211d1a 332e29 48413a 5e564c 756b5f 8c8173 a39888 b9ae9d cfc5b4'),
 zg=R('3a150e 57210f 76301a 954226 b05835 c67048 d88d63 e8ae88'),
 laubA=R('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),
 laubB=R('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),
 moos=R('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352'),
 gr=R('2c3a17 3c4c1d 4f6226 647931 7b8f3e 94a550 adba66'),
 hof=R('5c4327 705432 866740 9b7b4f b08f5f c2a372 d2b687 e0c89d'),
 pfad=R('553e25 684e2f 7d603b 937549 a88a5b ba9e6e ccb384'),
 erde=R('24170f 342216 48301f 5e402a 755236 8c6646 a27c58'),
 sm=R('241a12 32251a 423224 53402e 65503b 776149'),
 mt=R('1c120b 2b1c10 3d2917 503820 66492b 7e5e39 977549'),
 hm=R('4a3414 694c1c 8a6727 ab8435 c79f48 dcb85f ecd07d f7e5a6'),
 kn=R('5a3f12 7c581a 9f7424 c09132 d9ad45 ecc763 f8df8d'),
 hi=R('1e2e30 2b4042 3d5759 557274 728f8f 94adab b9cbc6'),
 sn=R('2a2822 3d3a32 524e43 676256 7d7769 938c7c a9a190 beb6a4 d3ccba'),
 hz=R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 si=R('6d4a28 8c6438 a87e4a c2985f d7b27a e8cb98'),
 es=R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 ms=R('4a3210 6e4d1a 957028 bb9238 dab552 f2d886'),
 pfl=R('5c492f 776345 8e7b5c a08e70 b09f84 c0b198 d0c3ad'),
 ld=R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 rot=R('3a1512 5a201a 7c2f25 9b4433 b65e48 cd7f66 e2a48c'),
 blau=R('142533 1e384b 2b5068 3c6a85 5587a0 7ca8ba a8c8d2'),
 tc=R('77705f 9a927e b9b19b d3ccb7 e6e0ce f4f0e2'),
 se=R('33261a 4e3c28 6d563a 8c7250 aa8f69 c6ac86'),
 ss=R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 lila=R('4a2440 6c3858 90527a b27298 d09cbc e8c8dc');
var UM=hex('17100b'),INK=hex('1a0e08'),NA=hex('0d0a0c');

function rr(x,y,k){return rau(x,y,k)-.5}
function hh(x,y,k){return hs(x,y,k)-.5}
function pu0(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=fl(x)-Z.x;y=fl(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=fl(x)-Z.x;y=fl(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=fl(v*n+hh(x>>1,y>>1,77)*.5);return r[i<0?0:i>=n?n-1:i]}
function ks(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function ln(ax,ay,bx,by,c,w){var n=ceil(max(abs(bx-ax),abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)ks(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
function sk(ax,ay,bx,by,w,f){var L=hy(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=abs(dy)*m+1,Y=abs(dx)*m+1,
 x0=max(fl(min(ax,bx)-X),Z.x),x1=min(ceil(max(ax,bx)+X),Z.x+Z.b-1),y0=max(fl(min(ay,by)-Y),Z.y),y1=min(ceil(max(ay,by)+Y),Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
function bt(ax,ay,bx,by,w,r,o){o=o||{};if(+o)o={rund:o<0,v:abs(o)};var k=o.k|0,L=hy(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
 sk(ax,ay,bx,by,max(w,o.w2||0),(x,y,s,t)=>{var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(fl(t/3),k,8)*z||L-s<hs(fl(t/3),k,9)*z))return;
 var v=v0+rr(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;P(x,y,T(r,v,x,y))})}
function kp(cx,cy,rx,ry,r,o,ra){o=+o===o?{v:o,rau:ra}:o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=fl(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=fl(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+rr(x/(rx*.6+2),y/(ry*.6+2),k+40)*2*rh;
 if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sqrt(1-q)*.1+rr(x/4,y/3.4,k+41)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
 P(x,y,o.moos&&v+rr(x/9,y/6,k+42)*1.1<-.72+o.moos?T(moos,l+.05+hh(x>>1,y>>1,k)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/max(rx,ry))ks(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

function mal(n,f){for(var i=0;i<n;i++)f(i)}
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=pu0(-ax,-ay,w,h);f();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(ss,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 if(na)mond(d,.42);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
function tx(s,x,y,k,c,q,l){text(H.t(s),x,y,k,c,q,l)}
function text(s,cx,y,k=1,c=INK,schief,licht){var w=wort(s),x0=ro(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=ro(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)ks(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=ro(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));ks(x0+x*k,Y,k,k,c)}}
function tf(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=hh(k,i,51)*8,m=hh(k,i,52)*8;bt(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||hz,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{ks(cx+q,Y+s*q-1,2,2,es[1]);P(cx+q,Y+s*q-1,es[6])})}}
var DAB=['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111'].map(s=>s.split(','));
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;grund=grund||.56;B.forEach(q=>{y0=min(y0,q[1]-q[3]);y1=max(y1,q[1]+q[3])});
 B.forEach((q,i)=>{function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
 for(var y=fl(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=fl(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+rr(x/9,y/8,k+i)*.5)P(x,y,T(r,licht(u,v,y)-.16+rr(x/8,y/6,k+7)*.2,x,y))}
 var m=ro(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var br=sqrt(max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*br;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+hh(n,k,3)*.3+rr(x/15,y/11,k+9)*.22,D=DAB[n%5],s=hs(n,k,4)<.5;
 for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),x|0,y|0))}})}
function stamm(o,r,k){for(var y=-o.h;y<26;y++){var q=-y/o.h,w=o.w*(1-.3*q)+(y>-46?pow((y+46)/46,2.2)*o.w*.62:0),m=(o.bieg||0)*q*q;if(y>4)w*=max(0,1-(y-4)/22);
 for(var x=fl(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,zack=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+rr(y/7,u>0?1:9,k)*.12||y>(4+zack)+(1-abs(u))*8)continue;
 var f=rau((x-m)/w*4.6+rau(y/26,x/30,k+2)*1.6,y/24,k+1),v=.56-u*.3+(f-.5)*.46-max(0,q-.7)*.5-(y>8?.1:0);if(f<.3)v-=.12;
 var mo=o.moos&&u<.5&&rau(x/10,y/16,k+5)+(y>-50?.22:0)-q*.5>.62;
 P(x,y,mo?T(moos,v+hh(x>>1,y>>1,k)*.25,x,y):T(r,v,x,y))}}}function ast(ax,ay,bx,by,w,r,k){bt(ax,ay,bx,by,w,r,{rund:1,k:k,w2:w*.4,rinde:1,v:.5})}
function wurzelfuss(r,w,k){for(var i=0;i<5;i++){var s=i%2?1:-1,x=s*w*(.5+hs(k,i,1)*.5),l=w*(.7+hs(k,i,2)*.7);bt(x*.7,0,x+s*l,8+hs(k,i,3)*12,9,r,{rund:1,w2:3,rinde:1,k:k+i,v:.46})}}
function baum(k,h,l,obst){var r=ec,bi=hh(k,2,1)*22,i,B=[],F=[],t=-h-70;mal(5,i=>{B.push([bi+(i-2)*36+hs(k,i,4)*14,t+24-sin(i/4*3.14)*34+hs(k,i,5)*14,38,31])});for(i=0;i<7;i++){var a=i*2.4+k;F.push([bi+cos(a)*(30+hs(k,i,6)*40),t+sin(a)*(20+hs(k,i,7)*20)-6,30+hs(k,i,8)*12,24+hs(k,i,9)*10])}
 krone(B,l,k,.4);wurzelfuss(r,20,k);stamm({h:h,w:18,bieg:bi,moos:1},r,k);ast(bi-5,-h+22,bi-58,-h-46,13,r,k);ast(bi+5,-h+16,bi+54,-h-52,12,r,k+1);ast(bi,-h+8,bi+5,-h-66,13,r,k+2);F.sort((p,q)=>p[1]-q[1]);krone(F,l,k+20,.6);
 if(obst)for(i=0;i<22;i++){a=F[i%7];var x=a[0]+hh(k,i,11)*a[2]*1.5,y=a[1]+(hs(k,i,12)-.4)*a[3]*1.3;kp(x,y,3.6,3.6,rot,{rau:.05,v:.72,korn:.05});P(x-1,y-2,hex('f8d0b8'))}}
var GB=1040,GH=624,OY=192,hoch,ART;      // ART je 2er-Punkt: 1 Hof, 2 Gras, 3 Stroh, 4 Pfad, 5 Matsch, 6 Pflaster, 7 Pfütze, 8 Acker, 9 Stoppeln, 0 Schnee
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return (i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>dr(x,y,sx,sy,k))}
function druck(x,y,rx,ry,w,tief,wulst){var c=cos(w),s=sin(w),m=max(rx,ry)*1.4+2,j0=ro((y-m-OY)/2),i0=ro((x-m)/2);for(var j=j0;j<=j0+m;j++)for(var i=i0;i<=i0+m;i++){if(i<0||j<0||i>=GB||j>=GH)continue;var u=i*2-x,v=j*2+OY-y,a=(u*c+v*s)/rx,q=(v*c-u*s)/ry;q=a*a+q*q;if(q<1)hoch[j*GB+i]-=tief*(1-q*q*.6);else if(q<1.9)hoch[j*GB+i]+=(wulst==null?tief*.3:wulst)*(1.9-q)}}
function strich(x,y,s){var u=s[2]-s[0],v=s[3]-s[1],t=((x-s[0])*u+(y-s[1])*v)/(u*u+v*v);t=t<0?0:t>1?1:t;return hy(x-s[0]-u*t,(y-s[1]-v*t)*1.25)}
// Mauerwerk und Bretter: Farbe eines Punkts
function mr(x,y,k,r,ho,br){y+=2000+rr(x/46,ho,k)*7;var ze=fl(y/ho),X=x+4000+hs(ze,1,k)*br,c=fl(X/br),l=c*br+hs(c,ze,k)*br*.45,e,dy=y-ze*ho;if(X<l){e=l;c--;l=c*br+hs(c,ze,k)*br*.45}else e=(c+1)*br+hs(c+1,ze,k)*br*.45;var a=X-l,q=e-X;
 if(a<1.1||dy<1.1||a+dy<3.4||q+dy<3||a+ho-dy<2.6)return r[a+dy<2?0:1];return T(r,.54+hh(c,ze,k+1)*.36+(dy<3.4?.12:dy>ho-2.4?-.15:0)+(a<3?.06:q<2.4?-.1:0)+rr(x/4,y/3,k)*.22,x|0,y|0)}
function bz(x,y,k,r,w){var i=fl((x+900)/w),a=(x+900)-i*w;if(a<1)return r[0];return T(r,.5+hh(i,3,k)*.2+(a<2.4?.1:a>w-2?-.12:0)+rr(x/1.7,y/26,k+i)*.36+rr(x/9,y/50,k+2)*.14,x|0,y|0)}

// Wo alles steht (reine Rechnung)
// halbe Breite und Höhe der Dinge: für freie Sicht auf Kleinigkeiten
var MA={scheune:[300,330],stall:[206,170],huhn:[112,190],remise:[172,200],feime:[78,220],obst:[80,290],schild:[104,130],weizen:[110,70],heuwagen:[108,150],goepel:[104,110],mist:[74,84],trog:[70,56],schuerze:[40,150],scheuche:[56,150],hocke:[40,84],schleif:[42,72],pflug:[70,60],zaun:[70,60],bienen:[72,78],milch:[62,70],latten:[90,60]};
function lage(b,H){var r=H.zufall(1),L=[],i,x,y;
 function weg(x,y,m,h){return H.lauf?!H.lauf.frei(x,y,m,h||0):b.strasse&&abs(y-H.wegY(x))<30+m}
 L.weg=weg;var um=r()<.5,X=x=>um?2080-x:x;L.acker=r()<.5?-1:1;      // auf dieser Seite ist gepflügt, drüben stehen Stoppeln
 function neu(art,x,y,o){var d=Object.assign({art:art,x:ro(x),y:ro(y),v:fl(r()*1e6),zier:1},o);L.push(d);return d}
 // hintere Reihe von links nach rechts, gespiegelt je Fundort; was der Weg zum Horizont verstellt, rückt weiter
 var REIHE=r()<.5?[['feime',160],['scheune',560],['gasse',112],['schild',216],['huhn',226],['obst',150],['stall',400],['remise',330]]:[['remise',330],['obst',150],['scheune',560],['schild',216],['gasse',112],['huhn',226],['stall',400],['feime',160]];
 if(H.lauf)REIHE=REIHE.filter(e=>e[0]!=='gasse');L.px=-999;x=-70+r()*40;
 function passt(e){if(x+e[1]>(e[0]==='schild'?2050:2200)||e[0]==='schild'&&x<20)return false;for(var q=0;q<=e[1];q+=40)if(H.lauf&&weg(X(x+q),372,40,260))return false;return true}
 while(REIHE.length&&x<2070){i=REIHE.findIndex(passt);if(i<0){x+=26;continue}var e=REIHE.splice(i,1)[0],m=X(x+e[1]/2);if(e[0]==='gasse')L.px=m;
 else neu(e[0],m,{scheune:366,stall:364,huhn:368,remise:360,feime:352,obst:342,schild:382}[e[0]]+r()*8-4,{w:e[1]-(e[0]==='scheune'?20:14)});x+=e[1]+6+r()*14}
 L.gasse=y=>L.px<0?-999:L.px+(1040-L.px)*min(1,max(0,(y-330)/250))+sin(y/70+L.px)*9;
 var S=L.sch=L.filter(o=>o.art==='scheune')[0],tor=S?S.x+(S.v%2?-1:1)*70:-999;if(S)S.tx=tor-S.x;L.tor=tor;
 [-1,1].forEach((s,k)=>{[[600,'weizen'],[845,'latten'],[1010,k?'obst':'feime'],[1232,'weizen']].forEach((e,j)=>{x=1040+s*(e[1]==='weizen'?946:e[1]==='latten'?950:956)+r()*16;y=e[0]+r()*26;if(weg(x,y,e[1]==='weizen'?70:50,e[1]==='obst'||e[1]==='feime'?230:80))return;neu(e[1],x,y,{rand:s})})});
 // Hindernisse: höchstens 14, mit Platz für einen Mann dazwischen
 var G=[];function pz(art,R0,xs,ys,o){o=o||{};var ho=o.hoch||0,br=MA[art][0];for(var t=0;t<110;t++){x=ro(xs[0]+r()*(xs[1]-xs[0]));y=ro(ys[0]+r()*(ys[1]-ys[0]));if(x>570&&x<1510&&y>610&&y<1005||y-R0<866&&y+R0>736||x-R0<224||x+R0>1856||y<570&&abs(x-tor)<br+84||ho&&L.some(q=>q.art==='schild'&&abs(q.x-x)<br+90)||weg(x,y,art==='goepel'?84:R0+8,ho)||abs(x-L.gasse(y))<R0+42&&y<620||G.some(q=>{var d=hy(q.x-x,q.y-y),w=(MA[q.art][0]+br)*.96;return d<q.r+R0+(t<60?118:97)||abs(q.x-x)<w&&(q.y>y?q.y-y<MA[q.art][1]*.8:y-q.y<MA[art][1]*.8)}))continue;
 var d=Object.assign({art:art,x:x,y:y,r:R0,hp:9999,v:fl(r()*1e6)},o);G.push(d);return d}}
 var W=[250,1830],oben=[440,690],unten=[925,1190];
 pz('schuerze',12,[820,1260],[535,607],{hoch:140});pz('heuwagen',48,W,unten);pz('goepel',26,[390,1690],[500,690]);pz('obst',22,W,[575,700],{hoch:290,leiter:1});pz('trog',38,W,r()<.5?oben:unten);pz('mist',44,W,unten);pz('scheuche',13,W,r()<.5?[560,690]:unten,{hoch:140});
 pz('bienen',34,W,oben);pz('pflug',32,W,unten);pz('schleif',22,W,oben);pz('milch',28,W,oben);pz('hocke',24,W,unten);pz('zaun',32,W,unten);pz('hocke',24,W,oben,{n:1});
 G.forEach(o=>{L.push(o)});
 // Bildgröße knapp: spart Malzeit und Speicher
 L.forEach(o=>{var e=DING[o.art];o.mb=(e[0]||o.w+90)+4;o.mh=ceil(max(e[3]/.75,(e[1]-e[3])*4))+4});L.pf=[];for(i=0;i<80&&L.pf.length<4;i++){x=290+r()*1500;y=440+r()*740;if(weg(x,y,34)||!frei(L,x,y,84)||L.pf.some(q=>hy(q[0]-x,q[1]-y)<260))continue;L.pf.push([x,y,28+r()*34,10+r()*11])}
 return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{var a=MA[o.art];return hy(o.x-x,o.y-y)<m||abs(o.x-x)<a[0]+26&&y<o.y+20&&y>o.y-a[1]})}
function sd(cx,y,w,s,n,k,q){tf(cx,y,w,s.length*13+3,n||s.length,q||0,k||3);s.forEach((e,i)=>tx(e,cx,y+4+i*13,1,INK,q))}
function ein(x,y,w,h,f){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++){var c=f(i,j);if(c)P(i,j,c)}}

// Ziegeldach: Reihen von unten nach oben, jeder Ziegel gewölbt, Kante ausgefranst, mancher fehlt. kante(q) → [links, rechts] (0 First, 1 Traufe)
function dach(y0,y1,kante,k,loch){var h=13,n=ceil((y1-y0)/h),x,y,c;function sag(x){return ro(rau(x/70,3,k)*8-3)}
 for(c=n-1;c>=0;c--){var yt=y0+c*h,e=kante(min(1,(c+1)/n)),tr=c===n-1;for(x=fl(e[0]);x<=e[1];x++){var X=x+900+(c&1)*8,i=fl(X/16),a=X-i*16,S=sag(x),lo=loch&&hy((x-loch[0])/loch[2],(yt+8-loch[1])/loch[3])+hh(i,c,k)*.5<1,weg=hs(i,c,k+4)<(tr?.09:.016),rutsch=hs(i,c,k+5)<.05?5:0,un=yt+h+3+hs(i,c,k+6)*3+rutsch+sin(a/16*3.14)*2+(tr?hs(i,1,k)*5:0),E;
 if(lo||weg&&tr){for(y=yt;lo&&y<yt+h+3;y++)P(x,y+S,(y-y0)%26<4?hz[2+(hs(x>>3,y,k)*2|0)]:(x+900)%34<5?hz[3]:NA);continue}
 for(y=yt;y<un;y++){E=kante(max(0,min(1,(y-y0)/(y1-y0))));if(x<E[0]-hs(c,1,k)*6||x>E[1]+hs(c,2,k)*6)continue;var q=(y-yt)/(un-yt);if(weg){P(x,y+S,hz[q<.3?0:1]);continue}
 var v=.5+sin(a/16*3.14)*.2-a*.012+q*.1+hh(i,c,k)*.34-(x-(e[0]+e[1])/2)/(e[1]-e[0])*.12+rr(x/40,y/30,k+7)*.2-(a<1.3?.25:0);P(x,y+S,rau(x/26,y/15,k+9)-q*.1>.69?T(moos,v+.05,x,y):T(zg,v,x,y))}
 for(y=0;y<(tr?0:3);y++)ton(x,fl(un)+S+y,.6+y*.12)}}
 e=kante(0);for(x=fl(e[0]-5);x<=e[1]+5;x++){a=(x+900)%22;S=sag(x);for(y=-6;y<7;y++)P(x,y0+y+S,a<1.4?zg[1]:T(zg,.66-y*.035-a*.008+hh((x+900)/22|0,7,k)*.25,x,y));ton(x,y0+7+S,.6);ton(x,y0+8+S,.75)}return sag}
function ws(w,y){for(var x=-w/2;x<w/2;x++)for(var j=0;j<13;j++)ton(x,y+j+hs(x>>2,1,7)*4,.5+j*.035)}
// Torflügel aus Brettern mit Z-Strebe und Bändern, sichtbare Breite br (perspektivisch gestaucht), kipp = äußere Kante tiefer
function fg(x,y,br,h,s,k,kipp){for(var i=0;i<br;i++){var q=i/br,u=q*70,ob=y+q*kipp*.35,un=y+h+q*kipp;for(var j=fl(ob);j<un;j++){var t=(j-ob)/(un-ob),z=abs(t-.14)<.045||abs(t-.86)<.045||abs(t-(.14+.72*(1-q)))<.05;P(x+s*i,j,z?T(hz,.6-(1-kipp/40)*.08+rr(u/9,j/3,k)*.3,i,j):bz(u,j,k,gu,14))}[.14,.86].forEach(t=>{j=fl(ob+(un-ob)*t);if(q<.7)ks(x+s*i,j-1,1,3,es[2])})}}

// Gebäude
function scheune(o){var w=o.w,k=o.v%997,h=150,top=-272,tx0=o.tx,gw=150,gh=128,i,x,y;
 ein(-w/2,-h-12,w,h+14,(x,y)=>y>-34?mr(x,y,k,sn,11,24):hs(fl((x+900)/15),5,k)<.035&&y>-h*.75&&y<-60?NA:bz(x,y,k,gu,15));
 for(x=-w/2;x<w/2;x++)for(y=-30;y<2;y++)if(rau(x/20,y/12,k+3)>.7-(y+30)*.004)ton(x,y,.8);
 [-w/2+5,-w/4-20,w/4+30,w/2-6].forEach((a,i)=>{if(abs(a-tx0)>gw/2+12)bt(a,-34,a,-h-8,11,hz,{v:.42,k:i})});bt(-w/2,-36,w/2,-35,7,hz,{v:.5,k:4});
 // Tor: innen Heu, Leiter, bei Abend Staub im Licht
 var gl=ab?1:0,ix=tx0-gw/2;ein(ix,-gh,gw,gh+4,(x,y)=>{var u=(x-ix)/gw,v=(y+gh)/gh;if(gl){var st=sin((x-tx0)*.05+(y+gh)*.045)*.5+.5;return T(kn,.3+v*.36+st*.26-abs(u-.5)*.3+(hs(x>>1,y>>1,k)<.025?.5:0),x,y)}return v>.86?T(hm,.12+(v-.86)*3+rr(x/4,y/2,k)*.4,x,y):(x+900)%18<2?hex('0c0908'):T(ec,.02+v*.13+(u<.3?.05:0)+rr(x/3,y/20,k)*.14,x,y)});
 for(x=0;x<74;x++){y=-ro(sin(x/74*1.57)*58+rau(x/6,2,k)*7);for(i=y;i<3;i++)P(ix+gw-1-74+x,i,T(hm,(gl?.5:.26)+(i-y)*-.004+rr((x+i)/2,i/5,k)*.5,x,i))}
 [0,14].forEach(d=>bt(ix+34+d,2,ix+52+d,-gh+8,3,hz,gl?.35:.22));for(i=0;i<8;i++)ks(ix+36+i*2.2,-12-i*14,14,2,hz[gl?3:2]);
 bt(ix-5,3,ix-5,-gh-8,11,hz,{v:.6,k:7});bt(ix+gw+4,3,ix+gw+4,-gh-8,11,hz,{v:.5,k:8});bt(ix-16,-gh-5,ix+gw+15,-gh-5,14,hz,{v:.62,k:9,zack:5});
 // Hufeisen verkehrt herum: das Glück ist unten herausgelaufen
 for(i=0;i<20;i++){var a=3.3+i*.31;if(a<9.2)ks(tx0+sin(a)*6,-gh-7+cos(a)*6,2,2,es[5])}
 // Zettel am Balken, eingesponnen
 ln(tx0-34,-gh,tx0-30,-gh+16,se[4]);ln(tx0+34,-gh,tx0+30,-gh+16,se[4]);sd(tx0,-gh+15,106,['tor1','tor2'],2,k,.03);mal(5,i=>{ln(ix+1,-gh+3+i*7,ix+4+i*8,-gh+3,tc[1])});ln(ix+1,-gh+3,ix+20,-gh+20,tc[1]);
 fg(ix-9,-gh,64,gh+3,-1,k+3,7);
 mal(4,i=>{x=ix-60+i*9;ln(x,-88+i*3,x+9,-44+i*4,NA,2);ln(x+2,-88+i*3,x+11,-44+i*4,gu[7])});      // Krallen, vier Stück
 // Sense im Balken, Stiel nach unten, daneben die Wertung
 var s=tx0>0?-1:1,sx=tx0+s*(gw/2+118);bt(sx,-104,sx+10,-10,4,hz,.75);bt(sx+3,-62,sx+12,-64,4,hz,.7);for(i=0;i<46;i++){y=-104-sin(i/46*2.2)*11;ks(sx-s*i,y,1,max(1,7-i*.14),es[i%9<2?7:6]);P(sx-s*i,y,es[7])}sd(sx+s*36,-78,56,['sense1'],1,k,-.05);
 var ra=tx0+s*(gw/2+52);{ring(ra,-24,23,23,hz[5],5);ring(ra,-24,24,24,hz[7],1);mal(8,i=>{if(i!==2)ln(ra,-24,ra+cos(i*.785)*21,-24+sin(i*.785)*21,hz[4],3)});kp(ra,-24,5,5,es,.6,.02)}
 fassd(sx+s*76,16,40,k);
 // Dach: ein Loch, durch das etwas hineinkam. Oder hinaus.
 ws(w,-h-4);dach(top,-h-4,q=>{var e=w/2+24-(1-q)*46;return[-e,e]},k,[-s*-w*.27,top+62,40,26]);for(i=0;i<16;i++){x=s*w*.27+hh(i,1,k)*54;y=top+84+hs(i,2,k)*10;ln(x,y,x+hh(i,3,k)*18,y+10,hm[4+i%3])}
 bt(o.hx=-s*w*.3,top+2,o.hx,top-26,3,es,.5);ln(o.hx-14,top-14,o.hx+14,top-14,es[4],2);kp(o.hx,top-15,3,3,ms,.7,0)}
function stall(o){var w=o.w,k=o.v%997,h=92,top=-172,i,x,y;ein(-w/2,-h-8,w,h+10,(x,y)=>mr(x,y,k,sn,12,27));for(x=-w/2;x<w/2;x++)for(y=-h;y<2;y++)if(rau(x/26,y/13,k+3)>.72)P(x,y,T(moos,.4+rr(x/3,y/3,k)*.5,x,y));
 [-w*.33,-w*.02,w*.29].forEach((a,n)=>{ein(a-24,-76,48,78,(x,y)=>y<-74?null:T(ec,.04+(y+76)*.002,x,y)||0);bt(a-28,-78,a+28,-78,9,hz,{v:.6,k:n,zack:3});bt(a-26,2,a-26,-74,6,hz,.5);bt(a+26,2,a+26,-74,6,hz,.42);
 if(n===1){// diese Tür ging von innen auf
 ein(a-22,-40,14,42,(x,y)=>y>-40+hs(x>>1,2,k)*26?bz(x*1.3,y,k,rot,9):0);bt(a+2,-3,a+40,6,8,rot,{v:.6,zack:9});bt(a+16,8,a+52,-4,8,rot,{v:.5,k:3,zack:9})}
 else{ein(a-22,-42,44,43,(x,y)=>bz(x,y,k+n,rot,9));bt(a-20,-36,a+20,-36,5,rot,.75);bt(a-20,-5,a+20,-5,5,rot,.7);bt(a-19,-8,a+19,-33,5,rot,.72);ks(a+13,-24,7,3,es[5])}
 text(H.t('box'+(n+1)),a,-69,1,tc[4])});
 sd(w*.135,-66,66,['stall1','stall2'],2,k,.03);var j=-w*.18;bt(j,-3,j,-52,3,hz,.6);bt(j-9,-4,j+9,-4,5,hm,.6);mal(7,i=>ln(j-8+i*2.7,-6,j-9+i*3,4,hm[3+i%3],2));bt(w/2-32,3,w/2-20,-70,4,hz,.65);ks(w/2-27,-74,16,3,es[5]);mal(4,i=>ks(w/2-26+i*4,-73,1,9,es[5]));
 ws(w,-h-3);dach(top,-h-3,q=>{var e=w/2+17-(1-q)*22;return[-e,e]},k+3,k%2?[w*.2,top+40,24,16]:null)}
function huhn(o){var w=o.w-40,k=o.v%997,y,x,i,s=k%2?1:-1;[-w/2+8,-w/6,w/6,w/2-8].forEach((a,i)=>bt(a,5,a,-42,8,hz,{v:.45,k:i,rund:1}));ein(-w/2+4,-40,w-8,20,(x,y)=>NA);
 ein(-w/2,-118,w,86,(x,y)=>bz(x,y,k,rot,12));bt(-w/2-2,-35,w/2+2,-35,8,hz,{v:.6,k:2,zack:3});bt(-w/2+3,-34,-w/2+3,-116,7,tc,.6);bt(w/2-4,-34,w/2-4,-116,7,tc,.5);
 // Loch mit Splittern: so groß wie der Hunger davor
 var lx=s*w*.2;ein(lx-34,-104,68,68,(x,y)=>{var a=atan2(y+68,x-lx),q=hy((x-lx)/27,(y+68)/29)-rau(a*3+9,1,k)*.55;return q<.72?NA:q<.8?rot[6]:0});mal(9,i=>{var a=i*.7+.2,c=cos(a),n=sin(a);bt(lx+c*31,-68+n*33,lx+c*(17+hs(i,1,k)*6),-68+n*(18+hs(i,2,k)*6),5,rot,{v:.72,w2:1,k:i})});mal(5,i=>{kp(lx-14+i*6,-41-hs(i,1,k)*3,5,3,tc,.75,.2)});
 var kx=-s*w*.27;ks(kx-14,-76,28,40,NA);ks(kx-16,-79,32,4,tc[3]);ks(kx-17,-78,3,44,tc[2]);ks(kx+14,-78,3,44,tc[1]);bt(kx,-36,kx-s*34,8,15,hz,{v:.62,k:3});mal(6,i=>{x=kx-s*(5+i*5.4);y=-30+i*7;ln(x-8,y-2,x+8,y+3,hz[7],2)});
 ws(w,-117);dach(-170,-116,q=>{var e=w/2+15-(1-q)*30;return[-e,e]},k+5);for(i=0;i<14;i++){x=lx+hh(i,4,k)*90;y=-2+hs(i,5,k)*9;ln(x,y,x+7,y-3,tc[5],2)}sd(s*w*.18,-37,100,['huhn1','huhn2'],2,k,-.02)}
function remise(o){var w=o.w,k=o.v%997,h=112,i,x,y;ein(-w/2+4,-h,w-8,h,(x,y)=>y>-16?T(hm,.2+(y+16)*.015+rr(x/4,y/3,k)*.4,x,y):(x+900)%16<1?hex('0e0a08'):T(ec,.1+(y+h)*.0012+rr(x/2,y/24,k)*.16,x,y));
 mal(4,i=>{x=-w*.36+i*26;ln(x,-h+8,x,-h+26,se[2]);ring(x,-h+36,8,10,ld[4],3)});ein(-w*.42,-46,60,44,(x,y)=>mr(x,y,k,se,6,9));kp(-w*.42+30,-48,26,8,zg,{v:.6,korn:.7});
 ring(w*.3,-30,29,29,hz[4],6);mal(6,i=>ln(w*.3,-30,w*.3+cos(i*1.05)*27,-30+sin(i*1.05)*27,hz[3],4));kp(w*.3,-30,6,6,es,.5,.02);fassd(w*.06,17,42,k);
 [-w/2+6,-w*.17,w*.17,w/2-6].forEach((a,i)=>{bt(a,4,a,-h-4,11,hz,{v:.6-i*.03,k:i});bt(a,-h+22,a+(i>2?-22:22),-h-2,7,hz,.5);kp(a,4,10,5,sn,.6,.1)});bt(-w/2-4,-h-2,w/2+4,-h-2,10,hz,{v:.6,k:6,zack:4});
 var u=(o.x<1040?1:-1)*w*.17;tf(u,-88,80,54,4,.02,k);['plan1','plan2','plan3','plan4'].forEach((e,i)=>tx(e,u,-85+i*13,1,i>2?rot[2]:INK,.02));
 ws(w,-h-4);dach(-188,-h-4,q=>{var e=w/2+18-(1-q)*24;return[-e,e]},k+9)}
function heu(w,h,k,r){r=r||hm;ein(-w-9,-h-2,2*w+18,h+12,(x,y)=>{var q=(y+h)/(h+4),W=w*pow(max(0,q),.42)*(1+rr(y/9,x>0?1:2,k)*.14);if(abs(x)>W+hs(x>>1,y>>1,k)*4||y>3+hs(x>>1,2,k)*6)return 0;var u=x/(W+1);return T(r,.64-u*.22-q*.18+rr((x+y*u*.3)/1.8,(y+x*x*.006)/8,k)*.6+rr(x/17,y/12,k+3)*.2,x,y)});mal(46,i=>{var x=hh(i,1,k)*w*1.7,y=-hs(i,2,k)*h*.6;ln(x,y,x+hh(i,3,k)*16,y+5+hs(i,4,k)*6,r[i%2?7:2]||r[5])})}
function feime(o){var k=o.v%991;bt(0,-150,0,-218,7,hz,-.5);heu(74,184,k);mal(3,i=>{var y=-60-i*42,W=74*pow((y+184)/188,.42);for(var x=-W;x<W;x++)ks(x,y+sin((x+W)/W/2*3.14)*7,1,2,se[x&2?1:3])});kp(0,-184,16,7,hm,{v:.75,korn:.5});
 // jemand hat sich darin versteckt. Die Füße nicht.
 kp(-20,-6,13,10,balkenN,0,.1);schuh(-27,4,1.1,1,ld);schuh(-10,6,1.1,2,ld)}
var balkenN=[NA,NA];
function schuh(x,y,s,k,f){kp(x,y-3*s,9*s,4.4*s,f||si,{rau:.04,v:.6,korn:.12,k:k});kp(x-3.4*s,y-5*s,4*s,2.2*s,ec,{rau:.03,v:0,korn:0});kp(x+7*s,y-5*s,2.6*s,2.4*s,f||si,{rau:.04,v:.8,korn:0})}
function stiefel(x,y,s,f,k){ein(x-6*s,y-27*s,12*s,25*s,(i,j)=>T(f,.6-(i-x)/s*.03+rr(i/3,j/6,k)*.25-(j<y-23*s?-.15:0),i,j));kp(x+4*s,y-3*s,10*s,5*s,f,{v:.55,rau:.04,k:k,unten:y});ks(x-6*s,y,20*s,2,ec[1]);ks(x-5*s,y-27*s,10*s,3,NA)}
function fassd(x,w,h,k){ein(x-w-6,-h,2*w+12,h+4,(X,y)=>{var i=X-x,q=(y+h/2)/(h/2),W=w*(1.16-q*q*.16),u=i/W;if(abs(u)>1||y>3*sqrt(1-u*u))return 0;return abs(abs(q)-.62)<.09?T(es,.55-u*.35,i|0,y|0):T(hz,.52-u*.32-(fl((u+1)*5)!==fl((u+1)*5+.16)?.2:0)+rr(i/3,y/14,k)*.25,i|0,y|0)});ein(x-w,-h-6,2*w+1,13,(X,y)=>{var i=X-x,Y=y+h,q=i*i/w/w+Y*Y/36;return q<1&&(q>.72?hz[6-(Y>0)]:T(hi,.3+rr(i/9,Y/3,k)*.6,i|0,y|0))})}
function garbe(x,y,h,s,k){for(var j=0;j<h;j++){var q=j/h,W=q>.55?4+(q-.55)*26:4+(.55-q)*16,m=x-s*q*12;for(var i=-W;i<=W;i++)P(m+i,y-j,T(q>.7?kn:hm,.56-i/W*.2+rr(i/1.4,j/11,k)*.6,i|0,j))}m=x-s*6.6;ks(m-5,y-h*.55,11,3,se[2]);mal(9,i=>{var a=(i-4)*.17-s*.1;ln(m+(i-4)*2.6-s*5,y-h+4,m+(i-4)*3-s*5+sin(a)*13,y-h-7-hs(i,k,1)*5,kn[4+i%3],2)})}
function kanne(x,y,s,t0,k){ein(x-12,y-34,25,37,(i,j)=>{var J=j-y,W=J<-28?8:J<-22?6+(J+28)*.3:11,u=(i-x)/W;return abs(u)<=1&&J<2-u*u*2&&T(es,.68-u*.28+(J===-22||J===-8?-.25:0)+rr(i/3,J/9,k)*.12,i|0,j|0)});ks(x-9,y-37,19,4,es[6]);ks(x-9,y-37,19,1,es[7]);ks(x-3,y-40,7,3,es[4]);if(t0)text(H.t(t0),x,y-17,1,INK)}

// Hindernisse und Zierde: Breite, Höhe, Nullpunkt x, y, malen, Fußschatten
var DING={
 scheune:[0,360,0,336,scheune],stall:[0,250,0,216,stall],huhn:[0,230,0,196,huhn],remise:[0,250,0,216,remise],feime:[200,260,100,238,feime,[84,14]],
 schild:[250,160,125,140,o=>{var k=o.v%991;bt(-72,-14,-70,10,9,ec,{rund:1,k:3});bt(68,-14,70,10,9,ec,{rund:1,k:4});tf(0,-114,214,104,4,-.02,k);tx('schild1',0,-108,2,INK,-.02);tx('schild2',-34,-82,2,INK,-.02);tx('schild3',44,-82,2,INK,-.02);
 ln(16,-73,74,-78,rot[2],3);ln(18,-78,72,-71,rot[2],2);tx('schild4',0,-50,3,rot[2],-.03);mal(5,i=>{var x=-60+i*31;ks(x,-26,2,5+hs(i,1,k)*13,rot[2])});
 // abgebissen
 for(var y=-124;y<-88;y++)for(var x=78;x<120;x++){var q=min(hy(x-112,y+118),hy(x-97,y+124)*1.35,hy(x-116,y+100)*1.3);if(q<17){var p=(y-Z.y)*Z.b+x-Z.x;if(p>=0)Z.d[p]=0}}},[76,8]],
 weizen:[250,120,125,96,o=>{var k=o.v%991,i,x,y;for(y=-16;y<=16;y+=4)for(i=0;i<56;i++){x=-108+i*3.9+hh(i,y,k)*4;if(pow(abs(x)/108,4)+pow(abs(y)/17,4)>1)continue;aehre(x,y,44+hs(i,y,k+1)*18,hh(i,y,k+2)*9+3,k+i)}mal(7,i=>{var x=hh(i,1,k)*190,y=-42-hs(i,2,k)*8;kp(x,y,4,3.6,i%3?rot:blau,{v:.75,rau:.1});P(x,y,NA)})},[108,16]],
 latten:[230,100,115,80,o=>zaun(o,0)],
 obst:[340,430,170,390,o=>{var k=o.v%991,i,x,y;baum(k,122+k%26,k%3?laubB:laubA,1);
 mal(9,i=>{x=hh(i,1,k)*120;y=4+hs(i,2,k)*16;kp(x,y,4,3.6,rot,{rau:.05,v:.7});kp(x+3,y-1,2,2,tc,.8,0)});      // jeder Apfel einmal probiert
 if(!o.leiter)return;var s=k%2?1:-1;bt(s*62,14,s*24,-150,5,hz,{v:.66,k:1});bt(s*82,12,s*42,-152,5,hz,{v:.6,k:2});mal(9,i=>{if(i>5)return;var q=.06+i*.105;ln(s*(62-38*q),14-164*q,s*(82-40*q),12-164*q,hz[7],3)});var q=.72;bt(s*(62-38*q),14-164*q,s*(72-40*q),24-164*q,4,hz,.7);
 ln(s*30,-84,s*30,-60,se[4]);sd(-s*34,-66,88,['obst1','obst2'],2,k,.03)},[46,10]],
 schuerze:[110,170,55,150,o=>{bt(0,5,0,-136,8,hz,{rund:1,v:.56,k:2});bt(-34,-122,34,-120,6,hz,{rund:1,v:.62,k:3});kp(0,4,14,5,sn,.6,.2);sz(0)},[16,5]],
 scheuche:[150,180,75,156,o=>{var k=o.v%991,i,x,y;bt(0,5,0,-128,8,hz,-.5);bt(-54,-100,54,-104,6,hz,-.6);
 // Mantel am Kreuz, Stroh aus Ärmeln und Kragen, darüber nichts
 ein(-50,-112,100,74,(x,y)=>{var a=abs(x),Y=y+112;if(a>21+Y*.12&&!(Y<20+hs(x>>1,1,k)*5&&a<44))return 0;if(Y>62+hs(x>>2,2,k)*12)return 0;return a<1.4?blau[0]:T(blau,.5-x*.004+rr(x/6,y/13,k)*.4-(a>18&&Y>18?.14:0),x,y)});[[-13,-66],[13,-80]].forEach(q=>{ein(q[0]-6,q[1]-6,13,13,(x,y)=>T(rot,.6+((x>>1)+(y>>1)&1)*.12,x,y));ring(q[0],q[1],7,7,tc[3])});ks(2,-90,3,3,ms[4]);ks(2,-74,3,3,ms[4]);
 [-1,1].forEach(s=>mal(8,i=>ln(s*44,-102+hh(i,1,k)*9,s*(54+hs(i,2,k)*11),-104+hh(i,3,k)*24,hm[4+i%3],2)));mal(13,i=>ln(hh(i,4,k)*12,-110,hh(i,4,k)*32,-119-hs(i,5,k)*13,hm[4+i%3],2));ks(-8,-113,17,4,rot[4]);
 sd(0,-42,82,['kopf1','kopf2'],2,k,-.03)},[18,6]],
 heuwagen:[250,190,125,150,o=>{var k=o.v%991,i,x,y;
 mal(2,j=>{var X=-52+j*104;ring(X,-12,22,22,hz[3],5);});
 ein(-98,-128,196,86,(x,y)=>{var q=(y+128)/86,W=92*pow(q+.02,.3)*(1+rr(y/10,x>0?1:2,k)*.1);return abs(x)<W+hs(x>>1,y>>1,k)*5&&T(hm,.66-x*.0016-q*.2+rr((x+y*.4)/1.9,(y+x*x*.003)/8,k)*.58+rr(x/20,y/12,k+2)*.24,x,y)});
 // Abdruck: hier ist jemand hineingesprungen, mit ausgebreiteten Armen
 function A(x,y){return hy(x-6,(y+108))<9||abs(x-6)<9-(y+80)*.05&&y>-101&&y<-68||[[-1,-34,-112],[1,46,-116]].some(e=>strich(x,y,[6,-94,e[1],e[2]])<5)||[[-12],[23]].some(e=>strich(x,y,[6,-72,e[0],-46])<5.5)}
 ein(-46,-124,104,84,(x,y)=>A(x,y)?A(x-3,y-4)?T(hm,.03+max(0,y+74)*.006+rr((x+y)/2,y/7,k)*.3,x,y):NA:A(x+2,y+2)?hm[6]:0);
 bt(-100,-44,104,-44,10,hz,{v:.6,k:k,zack:4});bt(-94,-32,96,-32,8,hz,{v:.45,k:k+1});mal(6,i=>{x=-92+i*37;bt(x,-34,x+(x<0?-7:7),-74,5,hz,{v:.62,k:i,zack:2})});bt(-104,-66,-60,-66,4,hz,.6);bt(62,-66,106,-66,4,hz,.55);
 mal(2,j=>{var X=-48+j*104;ring(X,-12,22,22,hz[5],5);ring(X,-12,23,23,es[4],1);mal(8,i=>ln(X,-12,X+cos(i*.785+.3)*19,-12+sin(i*.785+.3)*19,hz[4],3));kp(X,-12,5,5,es,.6,.03)});bt(100,-36,122,8,6,hz,-.6);mal(22,i=>{x=hh(i,7,k)*190;ln(x,-42,x+hh(i,8,k)*8,-32+hs(i,9,k)*16,hm[4+i%3])})},[106,12]],
 goepel:[250,170,125,136,o=>{var k=o.v%991,i,s=k%2?1:-1;kp(0,2,26,9,sn,.6,.12);bt(0,4,0,-104,15,hz,{rund:1,v:.54,k:1});
 mal(18,i=>{var a=i/18*6.283,X=cos(a)*36,Y=-90+sin(a)*10;if(sin(a)<0)ks(X-2,Y-6,4,6,hz[3])});ein(-34,-100,69,21,(x,y)=>x*x/1156+(y+90)*(y+90)/92<1&&T(hz,.5+sin(atan2((y+90)*3.4,x)*9)*.1-x*.004,x,y));mal(18,i=>{var a=i/18*6.283,X=cos(a)*36,Y=-90+sin(a)*10;if(sin(a)>=0)bt(X,Y-2,X,Y+7,5,hz,.7)});kp(0,-101,9,5,es,.6,.04);
 bt(-s*20,-66,s*108,-54,9,hz,{rund:1,v:.62,k:2,zack:3});bt(s*8,-22,s*70,-56,5,hz,.5);
 // Geschirr hängt noch, das Pferd nicht mehr
 ln(s*100,-54,s*98,-30,ld[4],2);ln(s*88,-55,s*86,-26,ld[4],2);ring(s*92,-20,12,15,ld[2],6);ring(s*92,-20,12,15,ld[5],3);ks(s*92-2,-37,5,5,ms[4]);ln(s*98,-8,s*114,8,ld[3],2);ln(s*86,-8,s*74,6,ld[3],2);
 tf(-s*36,-50,98,30,2,-.03,k);tx('pferd1',-s*36,-46,1,INK,-.03);tx('pferd2',-s*36,-32,1,rot[2],-.03)},[30,9]],
 mist:[190,130,95,96,o=>{var k=o.v%991,i,x;kp(0,-8,70,20,mt,{k:k,v:.34,korn:.6,rau:.16});kp(-12,-28,50,24,mt,{k:k+1,v:.44,korn:.7,rau:.2});kp(10,-46,30,18,mt,{k:k+2,v:.52,korn:.7,rau:.2});
 mal(56,i=>{x=hh(i,1,k)*120;var y=-hs(i,2,k)*(56-abs(x)*.7);ln(x,y,x+hh(i,3,k)*15,y+hh(i,4,k)*7,hm[3+i%4])});
 // zwei Stiefel, Sohle nach oben
 [[-30,-46,-.12],[-13,-50,.1]].forEach((q,n)=>{bt(q[0],q[1]+10,q[0]+q[2]*24,q[1]-20,11,ld,{v:.6,k:n});bt(q[0]+q[2]*24-3,q[1]-22,q[0]+q[2]*24+13,q[1]-24,8,ld,{v:.5,k:n+3});ks(q[0]+q[2]*24-6,q[1]-28,20,3,ec[2])});
 bt(46,4,34,-68,4,hz,-.6);ks(29,-74,10,4,hz[6]);sd(18,-28,88,['mist1'],1,k,.04)},[76,14]],
 trog:[180,90,90,64,o=>{var k=o.v%991;ein(-66,-34,133,40,(x,y)=>{var u=x/66,r=pow(abs(u),6);return r<1&&y<4-r*7&&y>-28-(1-r)*4&&mg(x,y,k)});ein(-62,-38,125,19,(x,y)=>{var q=x*x/3700+(y+29)*(y+29)/72;return q<1&&(q>.76?sn[y<-29?4:7]:T(hi,.4+rr(x/14,y/3,k)*.7,x,y))});
 if(!na){// jemand hat den Hut im Wasser gelassen, darunter Blasen
 kp(-14,-31,12,4,hm,.65,.03);kp(-14,-34,7,4,hm,{v:.75,rau:.03,unten:-32});ks(-20,-33,13,1,rot[3]);mal(4,i=>ring(16+i*7,-29+hh(i,1,k)*5,2,1.4,hi[6]))}
 sd(0,-19,104,['trog1','trog2'],2,k,.01);kp(-58,4,12,4,gr,.5,.4);kp(60,3,13,4,gr,.5,.4)},[68,10]],
 bienen:[190,110,95,84,o=>{var k=o.v%991;bt(-52,-14,-54,7,7,hz,.5);bt(52,-14,54,7,7,hz,.42);bt(-66,-18,66,-18,9,hz,{v:.62,k:k,zack:3});[-42,0,42].forEach((X,n)=>{ein(X-20,-66,41,46,(x,y)=>{var q=(y+66)/44,W=19*sqrt(1-pow(1-min(1,q*1.05),2.4)),u=(x-X)/(W+.1);return abs(u)<=1&&(y+200)%6<1?hm[1]:abs(u)<=1&&T(hm,.6-u*.24+((y+200)%6<3?.12:-.04)+rr((x+y)/2,y/3,k+n)*.3,x,y)});ks(X-4,-28,9,6,NA);if(n===1){ks(X-7,-32,15,12,hz[3]);ks(X-5,-30,11,10,NA);ks(X-5,-30,3,10,rot[4])}});
 sd(0,-15,118,['biene1'],1,k,.02);},[66,8]],
 schleif:[140,110,70,86,o=>{var k=o.v%991;bt(-28,6,-20,-44,6,hz,.55);bt(28,6,20,-44,6,hz,.45);ein(-26,-68,53,53,(x,y)=>{var q=hy(x,y+42);return q<25&&(q>22?sn[y<-46?7:3]:T(sn,.56-x*.008-(y+42)*.008+sin(q*1.4)*.05+rr(x/4,y/4,k)*.2,x,y))});kp(0,-42,4,4,es,.6,0);bt(-26,-42,-6,-42,5,hz,.6);bt(4,-42,34,-42,4,es,.6);bt(34,-42,36,-28,4,es,.5);bt(-32,-12,32,-12,6,hz,{v:.6,k:k});sd(0,-13,116,['schleif1','schleif2'],2,k,-.02)},[34,7]],
 milch:[170,110,85,84,o=>{var k=o.v%991;bt(-44,-12,-46,7,6,hz,.5);bt(44,-12,46,7,6,hz,.42);bt(-58,-15,58,-15,8,hz,{v:.62,k:k,zack:3});['milch1','milch2','milch3'].forEach((e,i)=>{kanne(-37+i*37,-19,1,0,k+i);ks(-51+i*37,-37,29,12,tc[4]);ks(-51+i*37,-26,29,1,tc[1]);tx(e,-37+i*37,-35,1,i>1?rot[2]:INK)});kp(40,-54,6,3,rot,.5,.2);ks(46,-51,2,9,rot[3]);kp(30,6,20,4,tc,.8,.3)},[58,8]],
 hocke:[130,120,65,100,o=>{var k=o.v%991;garbe(-6,-6,70,-.6,k+4);garbe(8,-6,72,.6,k+5);garbe(-26,3,68,-1.6,k);garbe(27,3,66,1.6,k+1);garbe(-9,6,72,-.7,k+2);garbe(11,7,70,.7,k+3);if(o.n){bt(-34,-34,38,-46,3,hz,.7);ln(38,-46,50,-52,es[6],2);ln(38,-46,50,-46,es[6],2);ln(36,-44,48,-39,es[6],2)}},[38,8]],
 pflug:[190,110,95,80,o=>{var k=o.v%991;bt(-70,-6,62,-20,9,hz,{v:.6,k:k,rund:1});bt(20,-16,70,-54,7,hz,{v:.6,k:2,rund:1});bt(30,-14,80,-42,6,hz,{v:.5,k:3,rund:1});bt(8,-14,-14,6,10,es,{v:.6,w2:3});bt(14,-14,2,8,9,es,{v:.72,w2:3});ring(-58,-4,13,13,hz[5],4);mal(4,i=>ln(-58,-4,-58+cos(i*1.57+.4)*11,-4+sin(i*1.57+.4)*11,hz[4],2));kp(-4,8,22,6,erde,{v:.5,korn:.5});kp(24,9,14,4,erde,{v:.55,korn:.5});ln(-70,-6,-90,2,se[3],2);ln(-90,2,-84,9,se[3],2);
 // zwei Handschuhe halten noch fest
 [[68,-54],[78,-43]].forEach((q,i)=>{kp(q[0],q[1],7,5,ld,{v:.7,k:i,rau:.1});mal(3,j=>ks(q[0]-5+j*4,q[1]+2,3,5,ld[4+(j&1)]));kp(q[0]+7,q[1]+1,3,5,rot,.6,.1)})},[70,8]],
 zaun:[190,110,95,80,o=>zaun(o,1)]};
function mg(x,y,k){return rau(x/11,y/8,k+5)>.74?T(moos,.45+rr(x/3,y/3,k)*.4,x,y):T(sn,.5-x*.0022+rr(x/12,y/8,k)*.3+rr(x/2.5,y/2,k+1)*.26-(y>-3?.16:0),x,y)}
// Lattenzaun, bruch: in der Mitte ist etwas hindurch, nach außen
function zaun(o,bruch){var k=o.v%991,B=bruch?74:104;[-B+12,0,B-12].forEach((x,i)=>{if(bruch&&i===1){bt(0,4,5,-16,8,gu,{v:.6,k:i,zack:9});return}bt(x,5,x+hh(i,1,k)*6,-52-hs(i,2,k)*6,8,gu,{v:.6,k:i,zack:4})});
 [-40,-22].forEach((y,i)=>{if(bruch){bt(-B,y,-26-i*8,y+3,7,gu,{v:.7,k:k+i,zack:12});bt(B,y+2,24+i*9,y-1,7,gu,{v:.6,k:k+i+4,zack:12})}else bt(-B,y+hh(i,1,k)*6,B,y+hh(i,2,k)*8,7,gu,{v:.68,k:k+i,zack:6})});
 if(bruch){bt(-24,12,18,4,7,gu,{v:.66,k:3,zack:11});bt(8,16,44,10,7,gu,{v:.6,k:5,zack:11});kp(-28,-36,6,5,mt,.4,.5);mal(4,i=>ln(26+i*3,-22,27+i*3,-10-hs(i,1,k)*5,mt[1+i%3]))}
 for(var i=0;i<20;i++){var x=hh(i,1,k)*2*B;ln(x,5,x+hh(i,2,k)*6,-5-hs(i,3,k)*10,gr[3+i%3])}}
// Schürze am Querholz: oben Latz mit Aufschrift und Krallenspuren; die Fetzen unten bewegt leben()
function sz(){ln(-16,-112,-26,-123,rot[4],2);ln(16,-112,26,-121,rot[4],2);
 ein(-30,-114,60,68,(x,y)=>{var a=abs(x),Y=y+114,W=Y<26?17+Y*.1:27;if(a>W)return 0;if(a>W-2||Y<2)return rot[3];return riss(x,y)?0:T(tc,.78-x*.005+sin(x/5+Y/30)*.07-Y*.001+rr(x/8,y/12,3)*.12-(Y>26&&Y<29?.2:0),x,y)});tx('schurz1',0,-105,1,rot[2]);tx('schurz2',0,-88,2,rot[2]);
 [[-20,-52],[20,-93],[22,-58]].forEach((q,i)=>kp(q[0],q[1],5-i,4-i*.6,rot,{v:.5,rau:.5,k:i}));ein(-28,-112,56,64,(x,y)=>{if(riss(x,y)){var p=(y-Z.y)*Z.b+x-Z.x;Z.d[p]=0}return 0})}
function riss(x,y){return[-13,-4,5].some(d=>y>-73+abs(d)*.6&&y<-47&&abs(x-d-(y+60)*.42)<2.3-abs(y+58)/11)}
function aehre(x,y,h,l,k){for(var j=0;j<h;j++){var q=j/h;P(x+l*q*q,y-j,hm[2+(q*3.4|0)])}j=x+l;mal(4,i=>{ks(j+i*.4,y-h-i*3,3,3,kn[3+(i+k)%3]);P(j+i*.4-1,y-h-i*3-1,kn[5]);P(j+i*.4+3,y-h-i*3-2,kn[2])})}
function male(g,d){var e=DING[d.art],w=d.w?d.w+90:0;stelle(g,bild(e[0]||w,e[1],e[2]||w>>1,e[3],()=>{e[4](d)},{um:2,schnee:d.w&&d.art!=='schild'?30:7,fuss:e[5]||null}))}
function strich(x,y,s){var u=s[2]-s[0],v=s[3]-s[1],t=((x-s[0])*u+(y-s[1])*v)/(u*u+v*v);t=t<0?0:t>1?1:t;return hy(x-s[0]-u*t,y-s[1]-v*t)}

// Boden: goldener Hof, Pflaster vor den Gebäuden, Grasrain, dahinter Acker und Stoppeln
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q,k0=b.seed%97,ac=L.acker;hoch=new Float32Array(GB*GH);ART=new Uint8Array(GB*GH);Z=pu0(0,OY-16,2080,1264);
 function da(a){return L.filter(o=>o.art===a)}var tr=da('trog')[0],go=da('goepel')[0],mi=da('mist')[0],pg=da('pflug')[0],hu=da('huhn')[0],st0=L.filter(o=>/heuwagen|hocke|feime|sz/.test(o.art)),HA=L.filter(o=>/scheune|stall|remise/.test(o.art));
 var n1=R2(230,130,1),n2=R2(64,40,2),n3=R2(27,18,3),n5=R2(130,60,5),n6=R2(22,14,6),nah=netz((x,y)=>{var u=(x-1040)/880,v=(y-770)/(y<770?520:425);return sqrt(u*u+v*v)}),
 we=netz((x,y)=>b.strasse?abs(y-H.wegY(x)):999),ga=netz((x,y)=>y<620?abs(x-L.gasse(y)):999),
 pf=netz((x,y)=>{var m=9;HA.forEach(o=>{var w=o.art==='scheune'?abs(x-L.tor)/(150+max(0,y-430)*.2):abs(x-o.x)/(o.w/2+14),h=o.art==='scheune'?150:46;m=min(m,max(w,(y-o.y)/h))});return m+(dr(x,y,40,24,40)-.5)*.36}),
 ma=netz((x,y)=>{var m=9;if(tr)m=hy((x-tr.x)/112,(y-tr.y-10)/44);if(mi)m=min(m,hy((x-mi.x)/124,(y-mi.y-6)/50));return m*(.7+dr(x,y,34,20,42)*.66)}),
 st=netz((x,y)=>{var m=9;st0.forEach(o=>{m=min(m,hy((x-o.x)/(o.art==='heuwagen'?170:84),(y-o.y-8)/(o.art==='heuwagen'?62:36)))});m=min(m,hy((x-L.tor)/190,(y-500)/90));return m*(.7+dr(x,y,26,16,43)*.66)}),
 pu=netz((x,y)=>{var m=9;L.pf.forEach(p=>{m=min(m,hy((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,41)*.62))});return m}),
 kr=netz((x,y)=>go?hy((x-go.x)/112,(y-go.y-4)/46):9);
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++)hoch[o]=n2(i,j)*11+n3(i,j)*6+hs(i,j,4)*.9;
 for(n=0;n<1000;n++){x=z()*2080;y=OY+z()*1248;druck(x,y,7+z()*15,4+z()*7,z()*.8-.4,(z()<.5?1:-1)*(1+z()*1.6),.2)}
 function spur(f,s){for(s=s||-20;s<2100;s+=4){var p=f(s),w=atan2(f(s+6)[1]-p[1],f(s+6)[0]-p[0]);if(p[2])break;[-19,19].forEach(d=>{if(rau(s/60,d,9)>.2)druck(p[0]-sin(w)*d,p[1]+cos(w)*d*.8,5,3.6,w,1.6+rau(s/30,d,3)*2.6,.3)})}}
 if(!H.lauf){spur(s=>[s,H.wegY(s)+rau(s/130,1,8)*18-9]);spur(s=>[s,H.wegY(s)+24-rau(s/170,2,8)*32])}
 if(L.sch)for(i=0;i<110;i++){q=i/110;x=L.tor+(1040-L.tor)*q*q;y=390+q*370;[-19,19].forEach(d=>{druck(x+d,y,4.6,4,0,2.6,.3)})}
 function tritt(ax,ay,bx,by,bogen,barf){var l=hy(bx-ax,by-ay),w=atan2(by-ay,bx-ax),m=l/27|0;for(var i=0;i<m;i++){var q=i/m,s=i%2?1:-1,x=ax+(bx-ax)*q-sin(w)*(sin(q*3.14)*bogen+s*8),y=ay+(by-ay)*q+cos(w)*(sin(q*3.14)*bogen+s*6);druck(x,y,8,4.6,w,4.2,.8);if(!barf)druck(x-cos(w)*11,y-sin(w)*9,4.2,3.8,w,4.2,.6)}}
 // der Bauer ging ruhig zur Scheune, kam schneller zurück; große Pfoten nur in eine Richtung
 tritt(1180,700,L.tor+20,400,30);tritt(L.tor-20,410,700,1010,-40);function pfote(x,y,w,s){druck(x,y,9*s,7*s,w,5,1);mal(4,i=>{var a=w+(i-1.5)*.42;druck(x+cos(a)*14*s,y+sin(a)*11*s,3.6*s,3*s,a,5,.4)})}
 for(i=0;i<17;i++){q=i/17;pfote(L.tor+30+(760-L.tor)*q+(i&1?13:-13),440+q*600,atan2(600,730-L.tor),1.25)}
 if(go)mal(26,i=>{var a=i/26*6.283;druck(go.x+cos(a)*92,go.y+4+sin(a)*38,5,4,0,4,.6)});
 // die letzte Furche: erst gerade, dann eilig
 function FU(x){var q=(x-pg.x-18)/285;return pg.y+8+(q<.45?sin((.45-q)*36)*17*(1-q):0)}if(pg)for(i=0;i<150;i++)druck(pg.x+18+i*1.9,FU(pg.x+18+i*1.9),7,4.6,0,5,2)
 o=0;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),c,art,d=j&&j<GH-1&&i&&i<GB-1?hoch[o+GB+1]-hoch[o-GB-1]+(hoch[o+1]-hoch[o-1])*.6:0,k=nah(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,
 v=.55+d*.052+(n1(i,j)-.5)*.17+(n3(i,j)-.5)*.1-max(0,min(.1,(k-.95)*.2)),w=we(i,j)+fr*30,gg=ga(i,j)+fr*36,m=ma(i,j)+fr*.4,s0=st(i,j)+fr*.5,le=k+fr*.16+(n5(i,j)-.5)*.16,p=pf(i,j)+fr*.16,ph=(x-1040)*1240/(y+420)/27,fu=sin(ph*6.283),seite=x<1040?-1:1;
 if(pu(i,j)+fr*.4<1){art=7;q=rau(x/34,y/6,33);c=pu(i,j)+fr*.4>.9?sm[1]:T(hi,.34+q*.34+rr(x/80,y/26,35)*.5-(pu(i,j)>.74?.12:0),x,y)}
 else if(pu(i,j)+fr*.9<1.28){art=5;c=T(sm,v+.12,x,y)}
 else if(m<1){art=5;c=T(mi&&hy(x-mi.x,y-mi.y)<190?mt:sm,v+.06+(dr(x,y,12,5,44)-.5)*.4,x,y)}
 else if(p<1&&hs(fl(x/26),fl(y/14),8)>max(0,p-.72)*2.4){art=6;c=mr(x+.3+rr(x/30,y/20,5)*12,y*1.5+rr(x/36,y/30,6)*16,k0,pfl,15,17);c=hell(c,1+d*.04+(n1(i,j)-.5)*.3);if(s0<.8&&h<.3){c=T(hm,v,x,y)}}
 else if(s0<.86){art=3;c=T(hm,v-.02+rr(x/7+y/3,y/2.4,45)*.6,x,y)}
 else if(kr(i,j)<1.02+fr*.2&&kr(i,j)>.66){art=4;c=T(pfad,v-.14,x,y)}
 else if(w<32||gg<38){art=4;c=T(pfad,v+(dr(x,y,60,9,46)-.5)*.1,x,y)}
 else if(le<.98){art=1;q=n2(i,j)*.6+n5(i,j)*.4;c=q+fr*.4>.66&&le>.5?T(gr,v+(dr(x,y,3.2,8,37)-.5)*.36,x,y):T(hof,v+(dr(x,y,60,9,46)-.5)*.1+(abs(dr(x,y,17,12,47)-.5)<.014&&n1(i,j)>.5?-.2:0)-max(0,q-.5)*.3,x,y);if(q+fr*.4>.66&&le>.5)art=2}
 else if(le<1.1||y<286||abs(x-1040)<46+fr*60&&y>1000){art=2;c=T(gr,v+(dr(x,y,3.2,8,37)-.5)*.36-.02,x,y)}
 else if(seite===ac){art=8;c=T(erde,v-.02+fu*.24+rr(x/5,y/4,38)*.24,x,y)}
 else{art=9;c=T(fu>.1?hm:hof,v+(fu>.1?-.1:-.2)+rr(x/4,y/3,38)*.34,x,y)}
 if(pg&&art!==7&&x>pg.x+10&&x<pg.x+300&&abs(y-FU(x))<8+h*5)c=T(erde,v+.12+fr*.3,x,y),art=8;
 if(b.schnee&&art!==7){q=n2(i,j)*.5+n1(i,j)*.3+fr*.5+(art>7?fu*.16:0)-(art===1||art===4||art===5||art===6||art===3?.5:.26);if(q>0){c=T(ss,.52+d*.075+(n1(i,j)-.5)*.3+(n3(i,j)-.5)*.16+(art>7?fu*.1:0)-(k>1.1?.08:0)-(q<.035?.2:0),x,y);art=0}}
 ART[o]=art;var a=j*4160+x+33280;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{setz:(x,y,a)=>{x>>=1;y=(y-OY)>>1;if(y>=0&&y<GH)ART[y*GB+x]=a===6?7:4}});
 function bei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?7:ART[y*GB+x]}
 for(n=0;n<16000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.84:1.13);
 for(n=0;n<5200;n++){x=z()*2080|0;y=OY+z()*1244|0;q=bei(x,y);if(q===7||q===2&&n%3||q===8&&n%5||q===0&&n%4)continue;if(n%7===0){var s1=2+(z()*3|0);ton(x+s1,y+2,.7);ton(x+1,y+2,.7);ks(x,y,s1,2,sn[4+(z()*3|0)]);P(x,y,sn[7])}else{a=z()*3;d=4+z()*9;ln(x+1,y+1,x+1+cos(a)*d,y+1+sin(a)*d*.5,pfad[1]);ln(x,y,x+cos(a)*d,y+sin(a)*d*.5,hm[4+(z()*4|0)])}}
 for(n=0;n<15000;n++){x=z()*2080;y=OY+z()*1248;q=bei(x,y);if(q===9){if(sin((x-1040)*1240/(y+420)/27*6.283)<.1)continue;d=3+z()*6;ln(x,y,x+z()*2-1,y-d,hm[4+(n&3)%4]);P(x+1,y+1,hm[0])}else if(q===8){if(n%6)continue;kp(x,y,3+z()*5,2+z()*2.4,erde,{v:.62,k:n,korn:.3})}
 else if(q===2||q===1&&n%60===0||q===4&&n%14===0){if(n&1)continue;var hb=3+z()*7;for(i=0;i<4;i++){var ne=(i-1.5)*.35;for(var s=0;s<hb;s++)P(x+i*1.6+ne*s*.6,y-s,gr[min(6,2+(s/hb*3|0)+(i&1))])}P(x+2,y+1,gr[0]);P(x+4,y+1,gr[0])}}
 // Weizen am Horizont, von hinten nach vorn; die Feldgasse bleibt offen
 for(y=197;y<266;y+=5)for(x=-4;x<2084;x+=3){var X=x+hs(x,y,1)*4;if(y>236+rau(x/50,1,k0)*30||abs(X-L.gasse(y))<34||H.lauf&&(H.lauf.rand(X,y)<12||H.lauf.nass(X,y)>-12))continue;q=9+(y-197)*.24+hs(x,y,2)*5;for(i=0;i<q;i++)P(X+i*.1,y-i,(b.schnee&&i>q*.8?ss:i>q*.6?kn:hm)[min(5,1+(i/q*4|0)+(hs(x,y,3)*2|0))]);P(X+q*.1+1,y-q,kn[5])}
 if(!b.schnee)for(n=0;n<330;n++){x=z()*2080;y=OY+80+z()*1160;if(bei(x,y)!==2)continue;var fl0=[rot,blau,rot,tc,kn][n%5];for(i=0;i<5;i++){X=x+(z()-.5)*56;var Y=y+(z()-.5)*26;if(bei(X,Y)!==2)continue;ks(X-1,Y,3,2,fl0[4]);P(X,Y,fl0===rot?NA:fl0[2]);ks(X,Y-1,1,1,fl0[5]);P(X+1,Y+2,gr[0])}}
 // Federn vor dem Hühnerstall, weniger mit jedem Schritt davon weg
 if(hu)for(n=0;n<74;n++){q=z();x=hu.x+(1040-hu.x)*q*.6+(z()-.5)*190*(1-q*.5);y=hu.y+16+q*230+z()*34;if(bei(x,y)===7)continue;a=z()*3;ln(x+1,y+2,x+1+cos(a)*8,y+2+sin(a)*4,pfad[1]);ln(x,y,x+cos(a)*8,y+sin(a)*4,tc[n%6?5:3],2)}
 if(ab&&L.sch)for(y=372;y<620;y++)for(x=L.tor-75+(y-372)*.1|0;x<L.tor+75+(y-372)*.75;x++){q=1-(y-372)/248;ton(x,y,1+.42*q*(.75+.25*sin((x-y*.4)/17)));if(hs(x>>1,y>>1,12)<.004*q)ks(x,y,2,2,kn[6])}
 if(na)mond(Z.d,.5);
 var c1=H.leinwand(2080,1264);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1264),0,0);g.drawImage(c1,0,OY-16);hoch=null}

// Ferne: Sommerhimmel, Hügel in goldenen Streifen, Windmühle mit drei Flügeln
function ferne(g){var s=b.seed%997,x,y,i,v,B=1040,N=115;Z=pu0(0,0,B,N);
 var S=na?R('0c1226 131c36 1c2a4a 28395e 364a70'):ab?R('5c4470 95587a cf7560 f09a55 fbc46c fee09a'):R('4a93c8 66a9d6 86bfe2 a9d3ea cbe4ee ecf2e4');
 for(y=0;y<N;y++)for(x=0;x<B;x++)P(x,y,T(S,y/86+rr(x/50,y/5,s)*.16,x,y));
 var sx=(L0()>1040?430:1650)>>1;if(na){for(i=0;i<170;i++)P(hs(i,1,s)*B,hs(i,2,s)*62,hex(i%5?'b8c4e0':'f4f4ff'))}else{var r=ab?17:11;for(y=-r;y<=r;y++)for(x=-r;x<=r;x++)if(x*x+y*y<r*r)P(sx+x,(ab?50:22)+y,hex(ab?'fff0b8':'fffbdc'))}
 for(i=na?6:0;i<6;i++){var cx=hs(i,3,s)*B,cy=16+hs(i,4,s)*22,wb=26+hs(i,5,s)*30;for(y=-26;y<4;y++)for(x=-wb;x<wb;x++)if([-.62,-.3,.05,.38,.7].some((q,m)=>hy(x-q*wb,(y+(2-abs(m-2))*3)*1.15)<wb*(.2+(2-abs(m-2))*.05+hs(i,m,s)*.12)+rau(x/3,y/3,s+1)*2))P(cx+x,cy+y,ab?hex(y<-5+x*.04?'fdd6a4':'dc8a70'):hex(y>1?'c4d6de':y<-5+x*.08?'ffffff':'e4edf0'))}
 [[58,15,ab?'7c5a6c 8c6874 9c767c':na?'161f3a 1a2542 1f2b4a':'86a8a4 94b4aa a4c0b0'],[72,18,ab?'6e4a38 90643a b48440 d0a04c':na?'16203a 1a2742 20304c 283a56':'8c9450 aaa450 c8b454 dcc868'],[88,13,ab?'5a3c24 805428 a87432 c89440':na?'121b30 172238 1c2a42 22334c':'9c8434 b89a3c d2b24a e6ca64']].forEach((e,n)=>{var r=R(e[2]);
 for(x=0;x<B;x++){var o=e[0]-rau(x/150,n,s+3)*e[1]-rau(x/40,n,s+4)*4;for(y=fl(o);y<N;y++){var f=fl((x+(y-o)*[0,2.4,-3.2][n]+hs(n,1,s)*90)/(34+n*24)),u=(y-o)%(n?7:99);v=n?hs(f,fl((y-o)/16),s+n):.3+rau(x/30,y/8,s)*.5;P(x,y,b.schnee&&!na&&v>.4?ss[3+n]:n&&!na&&!ab&&v<.2?laubB[4+n]:T(r,v*.8+(u<1?.12:0)+(n===2&&(x+y)%3===0?.1:0),x,y))}
 }
 for(x=0;n&&x<B;x++)if(hs(x,n,s+7)<.035*n){o=e[0]-rau(x/150,n,s+3)*e[1]-rau(x/40,n,s+4)*4;var ho=2+n*1.8+hs(x,5,s)*2;f=o+hs(x,3,s)*14;for(y=-ho;y<=ho;y++)for(i=-ho*1.2;i<=ho*1.2;i++)if(i*i/1.6+y*y<ho*ho)P(x+i,f+y,na?r[0]:ab?r[y<-ho*.2&&i<1?1:0]:laubA[y<-ho*.2&&i<1?5:3])}
 if(n===1){var mx=(L0()>1040?230:800)+hs(1,8,s)*50|0,my=66;for(y=0;y<22;y++)ks(mx-4-y*.16,my-10+y,9+y*.32,1,na?r[1]:T(sn,.75-y*.008,mx,y));for(y=0;y<6;y++)ks(mx-5+y*-.2,my-10-6+y,10,1,na?r[0]:zg[3]);[.5,2.07,3.64].forEach(a=>{ln(mx,my-9,mx+cos(a)*17,my-9+sin(a)*17,na?r[0]:hz[2]);bt(mx+cos(a)*6+sin(a)*2,my-9+sin(a)*6-cos(a)*2,mx+cos(a)*17+sin(a)*2,my-9+sin(a)*17-cos(a)*2,4,na?r:tc,.7)})}});
 var c=H.leinwand(B,N);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),B,N),0,0);g.drawImage(c,0,0,2080,230)}
function L0(){return LA.sch?LA.sch.x:1040}

function pflock(x,y,w,s,k){var q=hh(k,1,1)*.1;s=s.map?s:[s];bt(x,y,x,y+13*s.length+3,4,hz,{v:.45,k:k});sd(x,y-8,w,s,s.length,k,q)}
function apfel(x,y,k){kp(x,y,5,4.6,k%3?rot:gr,{rau:.04,v:.72,k:k});ks(x,y-6,1,3,hz[2]);kp(x+3,y-1,2.6,2.8,tc,.85,.1)}
function ruebe(x,y,s,k){kp(x,y-5*s,6*s,6*s,lila,{v:.6,rau:.05,k:k,korn:.1});kp(x,y-1*s,4*s,4*s,tc,{v:.7,rau:.05,korn:.1});ln(x,y+2*s,x+1,y+6*s,tc[2]);mal(4,i=>ln(x,y-10*s,x+(i-1.5)*4*s,y-(17+hs(i,k,1)*5)*s,laubA[4+i%3],2))}
var K={
 fetzen:[150,56,()=>{[[-46,2,17,9],[-8,-7,13,7],[24,4,19,8],[52,-8,8,5]].forEach((q,n)=>{ein(q[0]-q[2],q[1]-q[3],q[2]*2,q[3]*2,(x,y)=>{var u=(x-q[0])/q[2],v=(y-q[1])/q[3];return abs(u)+abs(v)*.7+rr(x/4,y/3,n)*.7<.82&&(v>.35?rot[3]:T(tc,.76-u*.15+rr(x/6,y/3,n+3)*.5,x,y))})});ln(-34,8,-14,3,rot[4],2);kp(26,3,4,3,rot,.4,.4);kp(-48,1,5,3,rot,.4,.4)},0],
 eier:[120,52,()=>{kp(4,2,22,7,kn,{v:.66,rau:.4,korn:.05});kp(8,0,6,4,kn,.95,.05);[[-28,2,1],[-12,-6,.8],[20,6,1.1],[34,-3,.9],[-40,-7,.7]].forEach((q,i)=>{kp(q[0],q[1],8*q[2],7*q[2],tc,{v:.8,rau:.04,oben:q[1]-1,k:i});mal(5,j=>ks(q[0]-7*q[2]+j*3.4*q[2],q[1]-3-(j&1)*3,3,3,tc[4+(j&1)]));ks(q[0]-5*q[2],q[1]-1,10*q[2],2,tc[1])})},0],
 stiefel:[96,64,()=>{stiefel(-16,4,1,ld,1);stiefel(8,8,1,ld,2);ln(-17,-24,-20,-32,tc[4],2);kp(-20,-33,6,3,tc,.7,.2);},[30,6]],
 hut:[80,44,()=>{kp(0,0,27,9,hm,{v:.66,rau:.05,korn:.5});kp(-1,-7,14,10,hm,{v:.76,rau:.04,unten:-2,korn:.4});ks(-14,-6,27,4,rot[3]);ein(12,-6,22,16,(x,y)=>{var q=min(hy(x-27,y-2),hy(x-22,y-8),hy(x-29,y+5));if(q<8){var p=(y-Z.y)*Z.b+x-Z.x;Z.d[p]=0}return 0})},[24,6]],
 kopf:[134,70,()=>{// der Kopf der Vogelscheuche, etwas abseits
 kp(-22,-9,17,16,se,{v:.72,rau:.05,korn:.24});mal(8,i=>ln(-38,-4+hh(i,1,1)*14,-48-hs(i,2,1)*8,-3+hh(i,3,1)*22,hm[4+i%3],2));ks(-30,-15,5,5,NA);ks(-18,-16,5,5,NA);ks(-29,-14,2,2,tc[5]);ks(-17,-15,2,2,tc[5]);kp(-22,-3,5,4,balkenN,0,.05);ln(-34,-22,-26,-20,ec[1],2);ln(-20,-21,-11,-23,ec[1],2);kp(-24,-23,19,4,hm,.5,.06);kp(-24,-28,11,7,hm,.6,.05);pflock(27,-24,64,'kopf3',3)},[40,7]],
 kette:[190,64,()=>{bt(-66,8,-64,-26,12,es,{rund:1,v:.5});ks(-73,-30,18,6,es[5]);ring(-64,-10,9,7,es[5],3);mal(9,i=>{var x=-50+i*11,y=-4+min(10,i*3)+hh(i,1,1)*5;ring(x,y,7,i&1?2:4,es[4+(i&1)*2],3)});ln(50,6,58,-2,es[7],3);ln(50,9,59,14,es[7],3);ein(56,-22,32,24,(x,y)=>{var u=(x-72)/15;return abs(u)<=1&&y>-16+abs(u)*2&&y<1-u*u*3&&T(zg,.62-u*.2,x,y)});kp(72,-16,15,4,balkenN,0,0);text(H.t('napf'),72,-11,1,tc[5])},[80,7]],
 klotz:[150,70,()=>{ein(-39,-22,40,31,(x,y)=>{var u=(x+19)/19;return y<6*sqrt(max(0,1-u*u))+2&&T(ec,.52-u*.3+rr(u*6,y/12,3)*.5,x,y)});ein(-38,-29,39,15,(x,y)=>(x+19)*(x+19)/361+(y+22)*(y+22)/49<1&&T(si,.7+sin(hy(x+19,(y+22)*2.6)*.9)*.14,x,y));kp(-24,-21,8,3,rot,.4,.4);bt(-17,-26,6,-46,5,hz,-.6);kp(-19,-25,9,6,es,.62,.05);mal(7,i=>ln(-44+i*9,8+(i%3)*2,-38+i*9,5+(i%3)*2,tc[5],2));pflock(35,-22,58,['klotz1','klotz2'],4)},[36,7]],
 ei:[164,76,()=>{kp(-18,3,34,9,hm,{v:.5,korn:.7,rau:.2});kp(-18,-17,20,25,tc,{v:.74,rau:.02,korn:.1,unten:4});mal(6,i=>kp(-18+hh(i,1,4)*26,-18+hh(i,2,4)*30,3,2.4,gr,.6,.2));mal(5,i=>ln(-24+i*3,-30+(i&1)*4,-21+i*3,-30+(i&1?0:4),NA,1));mal(20,i=>{var x=-18+hh(i,4,1)*66;ln(x,4,x+hh(i,5,1)*14,-4+hh(i,6,1)*7,hm[4+i%4])});pflock(39,-20,66,'ei1',2)},[44,8]],
 gabel:[110,50,()=>{bt(-44,4,4,-6,4,hz,-.65);ln(4,-6,16,-9,es[5],3);[[-16,30,-22,20,-30],[-9,36,-10,34,-22],[-2,34,4,42,-6]].forEach(q=>{ln(16,q[0],q[1],q[2],es[6],2);ln(q[1],q[2],q[3],q[4],es[7],2)});ln(16,-16,16,-1,es[5],2)},0],
 kuh:[100,48,()=>{for(var i=0;i<52;i++){var a=i/52*5.2+.6;ks(-12+cos(a)*24,-3+sin(a)*10,5,5,T(ld,.6+sin(a)*-.15,i,0))}kp(18,4,10,11,ms,{v:.65,rau:.03,unten:10});ks(7,9,22,3,ms[4]);kp(18,13,3,3,es,.4,0);ks(-26,2,28,11,tc[4]);text(H.t('kuh'),-12,4,1,INK)},[34,6]],
 schemel:[130,48,()=>{kp(26,6,38,8,tc,{v:.85,rau:.35,korn:.05});kp(-34,-10,17,6,hz,{v:.65,rau:.03});bt(-44,-6,-50,8,4,hz,.5);bt(-24,-6,-20,9,4,hz,.45);bt(-34,-14,-31,-27,4,hz,.6);ein(4,-14,30,21,(x,y)=>{var u=(y+4)/(8+(x-4)*.09);return abs(u)<1&&T(hz,.56-u*.24-((x===10||x===26)?.3:0),x,y)});kp(33,-4,4,10,tc,.7,.03)},[40,6]],
 rueben:[120,80,()=>{// Gemüse mit Meinung
 mal(12,i=>{var a=i/12*6.283;ruebe(cos(a)*44,4+sin(a)*24-6,.7,i)});ruebe(-15,-6,.8,20);ruebe(15,-6,.8,21);mal(5,i=>{ks(-15+i*7,13-abs(i-2)*3.5+1,6,3,zg[5]);})},0],
 essen:[100,86,()=>{bt(-22,8,-22,-56,6,hz,.55);bt(-26,-56,14,-56,5,hz,.62);ln(8,-54,8,-46,se[4]);ln(8,-46,-4,-26,es[6],3);ln(8,-46,20,-26,es[6],3);ln(-4,-26,16,-26,es[7],3);bt(26,-44,28,-24,3,es,.7);sd(8,-18,76,['essen1','essen2'],2,3,.03)},[24,6]],
 buch:[100,50,()=>{ein(-40,-12,80,24,(x,y)=>{var a=abs(x),Y=y-a*.06;if(Y<-10||Y>9||a>38)return 0;return a<1.5?ld[1]:a>36||Y>7?ld[3]:T(tc,.86-(a<5?.24:0)-((y&3)===0&&a>8&&a<32&&y>0?.25:0),x,y)});tx('buch1',-20,-8,1,INK);tx('buch2',20,-8,1,rot[2]);ks(3,4,3,12,rot[3])},[34,5]],
 falle:[130,60,()=>{bt(-46,-2,46,-2,22,hz,{v:.62,k:3,zack:3});for(var i=0;i<34;i++)ks(-40+i,-10-sin(i/34*3.14)*16,2,2,es[6]);ks(-41,-10,2,14,es[5]);ks(-7,-10,2,14,es[5]);mal(5,i=>ring(-4,-8+i*3,4,2,es[4]));kp(24,-10,13,6,kn,{v:.66,rau:.03});mal(4,i=>ln(15+i*6,-14,18+i*6,-8,hm[2]));kp(24,-5,14,3,si,.6,.02);ks(20,-16,2,4,tc[4]);tx('falle1',-22,-4,1,INK)},[48,6]],
 korb:[100,54,()=>{ein(-24,-20,48,26,(x,y)=>abs(x)<23-(y+20)*.24&&y<4&&mr(x,y,3,se,5,8));for(var i=0;i<30;i++){var a=3.14+i/30*3.14;ks(cos(a)*21,-19+sin(a)*22,3,3,se[4])}mal(6,i=>apfel(-15+i*6,-20-(i&1)*4,i));apfel(34,4,1);apfel(-36,5,2)},[28,6]],
 zaehl:[110,90,()=>{bt(-30,-10,-31,10,5,hz,.5);bt(30,-10,31,10,5,hz,.42);tf(0,-60,92,52,2,-.02,4);tx('zahl1',-21,-54,1,INK,-.02);tx('zahl2',22,-54,1,INK,-.02);tx('zahl3',-21,-37,2,INK,-.02);tx('zahl4',22,-37,2,rot[2],-.02);ks(0,-57,2,42,hz[1])},[34,6]],
 abdruck:[130,60,()=>{var A=(x,y)=>hy(x+40,(y+2)*1.5)<11||abs(y+1)<8-abs(x+8)*.04&&x>-30&&x<14||[[-22,-4,-6,-20],[-22,2,-2,18],[10,-4,48,-11],[10,3,50,9]].some(s=>strich(x,y,s)<4.6);ein(-60,-26,120,52,(x,y)=>A(x,y)?T(pfad,A(x-2,y-2)?.36:.1,x,y):A(x+2,y+2)?hof[6]:0);mal(6,i=>{ks(-46+i*20,(i&1?-20:19),3,2,pfad[1])})},0,1],
 handsch:[60,86,()=>{bt(0,8,0,-34,7,gu,{v:.6,zack:3});kp(0,-42,8,9,ld,{v:.66,rau:.06});mal(3,i=>ks(3,-48+i*5,9,4,ld[5-(i&1)]));bt(-3,-46,-5,-62,6,ld,-.75);ks(-7,-35,15,5,rot[4])},[12,5]]};
var STETS=['kopf','stiefel','fetzen','kette','eier','hut'],WECHSEL=['klotz','ei','gabel','kuh','schemel','rueben','essen','buch','falle','korb','zaehl','abdruck','handsch'];
function sp(n){var S=male.S,e=K[n];return S[n]||(S[n]=bild(e[0],e[1]+8,e[0]>>1,n==='rueben'||n==='abdruck'||n==='fetzen'?e[1]/2+4|0:e[1]-14,()=>{e[2]()},{fuss:e[3]||null,schnee:3,um:e[4]?0:1,ohneSchnee:e[4]}))}
function kram(){var L=LA,z=H.zufall(5),A=[],Wa=WECHSEL.slice(),i,n,x,y;
 function setze(n,x,y,flip){A.push({n:n,x:ro(x),y:ro(y),male:g=>{stelle(g,typeof n==='string'?sp(n):n,flip)}})}
 function pz(n,m,mx,my,w){for(var t=0;t<120;t++){if(mx&&t<60){x=mx+(z()-.5)*w;y=my+(z()-.5)*w*.6}else{x=290+z()*1500;y=440+z()*750}if(x<290||x>1790||y<440||y>1195||L.weg(x,y,26)||hy((x-1040)/240,(y-808)/92)<1||abs(x-L.gasse(y))<56&&y<620||!frei(L,x,y,K[n][0]/2+42)||L.pf.some(q=>hy(q[0]-x,(q[1]-y)*2)<q[2]+K[n][0]/2)||A.some(q=>hy(q.x-x,(q.y-y)*1.5)<m))continue;setze(n,x,y);return}}
 var sc=L.filter(o=>o.art==='scheuche')[0],su=L.filter(o=>o.art==='schuerze')[0],hu=L.filter(o=>o.art==='huhn')[0];
 pz('kopf',110,sc&&sc.x,sc&&sc.y+60,300);pz('fetzen',90,su&&su.x,su&&su.y+60,320);pz('eier',90,hu&&hu.x,520,340);['kette','stiefel','hut'].forEach(n=>pz(n,112));
 mal(9,i=>{n=Wa.splice(fl(z()*Wa.length),1)[0];pz(n,104)});
 for(i=0;i<60&&A.length<56;i++){var s=i%4;x=s<2?(s?1890+z()*160:30+z()*160):120+z()*1840;y=s<2?430+z()*830:1226+z()*60;if(L.weg(x,y,24)||!frei(L,x,y,54)||L.some(o=>abs(o.x-x)<104&&y>o.y&&y-o.y<96)||A.some(q=>hy(q.x-x,q.y-y)<66))continue;setze(busch((x<1040?-1:1)===L.acker?2+(z()*2|0):z()*3|0),x,y,z()<.5)}
 return A}
function busch(k){var S=male.S,n='busch'+k;return S[n]||(S[n]=bild(110,100,55,84,()=>{var i,x,h;
 if(k<2)for(i=0;i<26;i++){x=hh(i,k,1)*62;aehre(x,hh(i,k,2)*10,34+hs(i,k,3)*22,hh(i,k,4)*16,i);if(k&&i%4===0){kp(x+4,-34-hs(i,1,1)*14,5,4,i%8?rot:blau,{v:.75,rau:.1});P(x+4,-34-hs(i,1,1)*14,NA)}}
 else if(k===2)mal(3,i=>{x=-24+i*22;h=38+hs(i,1,1)*20;ln(x,2,x+2,-h,gr[2],3);mal(6,j=>{var s=j&1?1:-1;bt(x+1,-4-j*6,x+s*(17-j*2),-10-j*7,5,laubA,{v:.6,w2:1,k:j})});kp(x+2,-h-4,7,7,gr,.5,.1);mal(7,j=>ln(x+2,-h-6,x-5+j*2.4,-h-16,lila[2+j%4],2))});
 else mal(3,i=>ruebe(-26+i*26,2+(i&1)*6,1.25,i))},{fuss:[34,7]}))}

// Vordergrund: Trockenmauer, durch die etwas hinauswollte; davor Weizen, darauf Vergessenes
function vorn(g){var z=H.zufall(6),V=1290,x,y,lu=560+z()*960,k=b.seed%89;function an(B,x,y,f){stelle(g,B,f,ro(x),ro(y))}
 g.drawImage(bild(2080,150,0,0,()=>{ein(0,20,2080,130,(x,y)=>{var a=abs(x-lu),o=112-rau(x/60,1,k)*24-rau(x/11,2,3)*9-hs(x>>1,1,4)*6+(a<130?(130-a)*.3:0);if(y<o)return 0;var v=.5-(y-o)/90+rr(x/4,y/9,8)*.5;return a<92+rau(y/9,1,5)*40?T(hof,v-.1,x,y):T(gr,v,x,y)})},{}).c,0,V);
 for(var a=-20;a<2090;a+=420)an(bild(440,120,10,100,()=>{ein(0,-84,420,96,(x,y)=>{var X=x+a,d=abs(X-lu)-96-rau(y/12,1,k)*46-(y+80)*-.3;if(d<0)return 0;var top=-64-rau(X/40,2,k)*9+max(0,42-d)*.8;return y<top?0:rau(X/22,y/10,k+3)>.75?T(moos,.45+rr(X/3,y/3,k)*.4,x,y):mr(X,y,k,sn,14,31)})},{um:2,schnee:5}),a,V+118);
 // herausgebrochene Steine liegen alle auf der Außenseite
 an(bild(330,90,165,50,()=>{mal(15,i=>{x=hh(i,1,k)*270;y=hs(i,2,k)*26-6;kp(x,y,9+hs(i,3,k)*9,7+hs(i,4,k)*5,sn,{k:i,v:.6,rau:.12,moos:i%3?0:.1})})},{um:2}),lu,V+122);
 var sx=lu+(lu>1040?-262:262);an(bild(220,130,110,110,()=>{bt(-70,-40,-68,14,9,hz,{k:4,v:.42});bt(70,-38,68,14,9,hz,{k:5,v:.42});tf(0,-100,196,58,2,.02,12);tx('vorn1',0,-94,2,INK,.02);tx('vorn2',0,-66,2,rot[2],.02)},{um:2}),sx,V+132);
 [[-1,.3],[1,.35],[1,.72]].forEach((e,i)=>{x=e[0]<0?lu*e[1]:lu+(2080-lu)*e[1];if(abs(x-sx)<140||abs(x-lu)<180)return;an(bild(60,60,30,50,()=>{if(i<1){kp(0,-12,12,13,zg,{v:.6,rau:.03});ks(-5,-30,10,8,zg[4]);ks(-7,-31,14,3,zg[6]);ring(12,-17,5,6,zg[3],2)}else if(i<2)kanne(0,-2,1,0,3);else stiefel(-3,-2,1,ld,4)},{um:2}),x,V+54)});
 var BU=[0,1,2,3].map(n=>bild(120,130,60,112,()=>{if(n<3)mal(26,i=>aehre(hh(i,n,1)*74,hh(i,n,2)*12,46+hs(i,n,3)*40,hh(i,n,4)*22,i));if(n===1)mal(6,i=>{x=hh(i,8,1)*78;y=-48-hs(i,8,2)*34;kp(x,y,6,5,rot,{v:.78,rau:.12});ks(x-1,y-1,3,3,NA)});if(n===2)mal(5,i=>{x=hh(i,9,1)*78;y=-44-hs(i,9,2)*34;kp(x,y,5,5,blau,{v:.8,rau:.4});P(x,y,tc[5])});if(n>2)mal(3,i=>ruebe(-30+i*30,-2+(i&1)*7,1.7,i))},{um:1}));
 for(x=-10;x<2100;x+=40+z()*44){n=z();if(abs(x-lu)<128)continue;if(abs(x-sx)<128){if(n<.5)an(BU[3],x,V+158);continue}an(BU[n<.4?0:n<.66?1:n<.86?2:3],x,V+156-z()*6,z()<.5)}var n}

// Bewegtes, wenig und klein: Torflügel, Fetzen der Schürze, Federn, Wetterhahn, Dampf
function leben(){var L=LA,A=[];function kopie(w,h,f,o){return(g,k)=>{g.drawImage(bild(w,h,0,0,()=>f(k),Object.assign({um:0,ohneSchnee:1},o)).c,0,0)}}
 L.forEach(o=>{var x=o.x,y=o.y;
 if(o.art==='scheune'){A.push({x:x+o.tx+82,y:y-134,b:78,h:152,n:14,fps:7,pause:2.4,male:kopie(78,152,k=>{var q=.5-.5*cos(k/14*6.283);fg(3,6,68-q*44,130,1,4,4+q*16)},{um:2})});
 var s=o.tx>0?-1:1,hx=x-s*o.w*.3;A.push({x:hx-22|0,y:y-334,b:44,h:38,n:8,fps:5,pause:1.5,male:kopie(44,38,k=>{var c=cos(k/8*6.283);if(abs(c)<.2)c=.2;ein(0,0,44,38,(X,Y)=>{var u=(X-22)/c,v=Y-20;return(hy(u/9,(v-3)/6)<1||hy((u-9)/4.5,(v+7)/4.5)<1||u>5&&u<11&&v>-7&&v<3||hy((u+10)/7,(v+4)/9)<1&&v<4+u*.2&&u<-4||u>11&&u<16&&abs(v+6)<(16-u)*.5||abs(u-9)<3&&v>-15&&v<-9&&(u|0)%2===0||abs(u)<1.4&&v>6)&&T(ms,.62-v*.012+(u>0?.06:0),X,Y)})},{um:1})})}
 if(o.art==='schuerze')A.push({x:x-34,y:y-48,b:72,h:38,n:8,fps:6,male:kopie(72,38,k=>{mal(6,i=>{var X=8+i*9.3,l=[26,13,30,19,24,10][i];ein(X,0,9,l,(x,y)=>{var w=sin(k/8*6.283+i*.7-y*.13)*y*.2,W=y>l-7?(l-y)*.7:9;if(x-X<W)P(x+w,y,y>l-9&&i%2?rot[3]:T(tc,.74+sin(k/8*6.283+i-y*.2)*.12-y*.004,x,y));return 0})})},{um:1})});
 if(o.art==='huhn')A.push({x:x-70,y:y+6,b:120,h:46,n:12,fps:6,male:kopie(120,46,k=>{mal(4,i=>{var q=(k/12+i*.27)%1,X=q*104+6,Y=10+i*9-sin(q*6.283+i)*7,w=sin(q*12.6+i*2);ln(X-4,Y+w*3,X+4,Y-w*3,tc[5],2);P(X,Y+2,tc[2])})})});
 if(o.art==='mist')A.push({x:x-24,y:y-124,b:66,h:74,n:8,fps:5,male:kopie(66,74,k=>{mal(4,i=>{var q=(i+k/8)/4,r=4+q*9,cx=22+q*q*22+sin(q*7)*4,cy=70-q*62,F=ab?[236,186,130]:na?[110,126,160]:[226,222,206];for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++)if(X*X+Y*Y+rr((X+i*9)/5,Y/5,i)*r*r*.9<r*r*.8)P(cx+X,cy+Y,(ro(110*pow(1-q,.7))<<24|F[2]<<16|F[1]<<8|F[0])>>>0)})})});
 if(o.art==='trog'&&na)A.push({x:x-34,y:y-37,b:52,h:16,n:6,fps:4,hell:true,male:kopie(52,16,k=>{ein(6,1,42,13,(X,Y)=>{var w=sin(k/6*6.283+Y*1.3)*1.8,u=(X-26+w)/18,v=(Y-7.5)/6.3;return u*u+v*v<1&&(rau(X/4+9,Y/3,3)>.68?hex('cfd6c4'):hex('f8f8e6'))})})})});
 return A}

// Licht: Abend aus der Scheune, nachts nur der Mond im Trog
function licht(b){if(b.zeit==='tag')return{farbe:[1,.99,.94]};var L=lage(b,self.AT3KAMPFKARTE.rechner(b)),o;
 if(b.zeit==='abend')return{farbe:[1,.84,.66],richtung:[1.05,.24],quellen:L.sch?[{x:L.tor,y:L.sch.y+20,r:250,farbe:[1,.55,.2],kraft:.3}]:[]};
 o=L.filter(o=>o.art==='trog')[0];return{farbe:b.schnee?[.42,.5,.68]:[.52,.62,.9],quellen:o?[{x:o.x-8,y:o.y-26,r:60,farbe:[.4,.5,.85],kraft:.8},{x:o.x,y:o.y-10,r:210,farbe:[.42,.52,.8],kraft:.8}]:[]}}
var LA=null;
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;ab=b.zeit==='abend';na=b.zeit==='nacht';male.S={};LA=lage(b,H);if([3,4,14,15,2].indexOf(b.biom)>=0)gr=R('4a4420 5e5628 746a32 8c7f3e a4944c baaa60 d0c07c')}
self.AT3KAMPFKARTE.melde({id:'hof',dinge:lage,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:boden,male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
