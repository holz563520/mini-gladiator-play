// WAS DIE DATEI TUT: Kampfbild „Goat Pen“ (RZ35, RAUBZUG_FAHRPLAN.md): Nichts ist hoch genug, um sicher zu sein. Vorlage ist iron-mine.js (RZ11).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche. Keine Ziege im Bild (Regel 22), nur, was sie hinterlassen: Hufspuren, Bisse, Kötel.
//  oben: helle Kalkwand in Bänken (wand) mit schmalen Ziegenpfaden im Zickzack (STEIG), davor angefressenes Schild, Kate, Käsehöhle, Wäscheleine, Baum mit Plattform, Pferch
//  Arbeitsweg: Kate → Melkstand → Kessel → Käsepresse → Regal und Häute → Karren. Quer darüber die Ziegenpfade (WEGE) und die Spur des geflohenen Käses (FLUCHT)
//  Kleinkram: KLEIN, rund drei Viertel liegen je Hof da (Seed). biss() frisst Löcher mit Zahnrand in alles, huf() drückt Hufe hinein.
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,FA,HF,TR,KT,pu,ka,kl,br,se,du,HO,KN,EI,LE,BZ,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,min=Math.min,max=Math.max,floor=Math.floor,round=Math.round,hyp=Math.hypot;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 kaese:F('6b4413 94641e b9852c d5a53f e8c25a f5da82 fcedb4'),rinde:F('4d2a12 6e3f1a 8e5826 ab7236 c48d4b d8a968'),
 milch:F('a39c8a c3bca9 dcd6c5 eee9dc fbf9f2'),ton:F('4a2115 6b3220 8c452b aa5b39 c4754d d99468 e9b48c'),
 kupfer:F('3a170c 5c2614 813a1e a5532d c56f41 dd9361 f0bd8e'),glut:F('5a140a 9c2a10 d8541a f59a2e fdd462 fff3bf'),
 kot:F('120c08 1f150e 2f2117 463326 6a523f'),heu:F('5a4717 7a6322 9a8132 b79c45 d0b85f e4d184'),
 wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),
 blau:F('22304a 31466a 45608c 5f7dab 83a0c6 b0c5dd'),leinen:F('75695a 988b78 b8ac97 d3c9b5 e8e0cf f7f3e8'),
 braun:F('24130b 3b2113 56331e 714629 8d5d39 a97a50 c59b70'),weiss:F('6f675c 938a7c b5ac9c d1c9b9 e6dfd1 f5f1e7'),grau:F('24232a 3a3940 53525a 6f6e76 8d8c92 adacb0')};
var FASS={
 gruen:{fels:F('2b2c29 42443e 5c5f56 777a6f 929488 abada0 c4c5b8 dbdacd'),erde:F('372c1f 4a3c2a 5e4d37 716045 847253 978563 ac9a78 c3b392'),gras:F('24330f 35491a 486024 5e782f 768f3e 90a755 afc178'),pfad:F('4d3f2c 63533c 79674c 8e7b5d a28f70 b5a384 c8b89a dacdb3'),fern:['7f9f9c','64857d','4c6a5b']},
 trocken:{fels:F('3d3327 5b4d3b 7a6a53 98866b b2a083 c9b899 dccdb0 ecdfc6'),erde:F('4b3620 61482c 775a39 8c6d47 9f7f56 b19267 c5a87f d8c09c'),gras:F('474019 5c5423 736a2f 8a803d a1964f b8ad69 cec58c'),pfad:F('6a5133 806642 957a53 a98d65 bb9f77 ccb28b dbc5a1 e8d6b8'),fern:['c4a98a','a68d72','85715c']},
 kalt:{fels:F('222830 363f4a 4e5965 687480 838f9a 9daab3 b8c3ca d3dbdf'),erde:F('2f2b28 423d39 55504a 69625b 7c756d 8f8880 a59f97 bdb8b0'),gras:F('3b4439 4d584a 616c5b 76816e 8c9682 a4ac98 bfc5b3'),pfad:F('474039 5b534b 6f665d 837a70 978e84 aba299 bfb8af d3cec7'),fern:['a3b2c4','8595a9','64748a']}};
function an(h){H=h;hs=h.hs;rau=h.rau;pu=h.punkt;ka=h.kasten;kl=h.klumpen;br=function(a,b,c,d,w,r,v,k,o){H.brett(a,b,c,d,w,Object.assign({r:r,v:v,k:k|0},o))};se=h.seil;du=h.dunkel;var C=h.C;HO=C.holz;KN=C.knochen;EI=C.eisen;LE=C.leder;BZ=C.bronze}
function zf(a,b,c){return hs(a,b,c)-.5}
function glatt(P,n){var R=[],i,j;for(i=0;i<P.length-1;i++){var a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(j=0;j<n;j++){var t=j/n,u=t*t,v=u*t;R.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*u+(3*b[0]-a[0]-3*c[0]+d[0])*v),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*u+(3*b[1]-a[1]-3*c[1]+d[1])*v)])}}R.push(P[P.length-1]);return R}

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(35),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'melk',x:w===4?j(560,10):j(440,14),y:j(598,8),r:54,mb:340,mh:250},
  {typ:'presse',x:j(610,8),y:j(1066,8),r:50,mb:340,mh:300},
  {typ:'raufe',x:j(868,12),y:j(502,6),r:42,mb:280,mh:240},
  {typ:'mast',x:j(1186,10),y:j(500,8),r:28,mb:220,mh:440},
  {typ:'kessel',x:w===4?j(392,6):j(346,12),y:w===3?j(1010,8):j(1120,12),r:46,mb:300,mh:260},
  {typ:'block',x:j(1700,26),y:j(930,10),r:38,mb:260,mh:260},
  {typ:'spiegel',x:j(330,20),y:j(918,8),r:32,mb:240,mh:240}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'schild',x:j(232,8),y:372,mb:320,mh:320},{typ:'kate',x:560,y:372,mb:460,mh:440},{typ:'hoehle',x:972,y:372,mb:440,mh:400},{typ:'leine',x:1320,y:374,mb:320,mh:260},{typ:'hochbaum',x:1548,y:376,mb:420,mh:520},{typ:'pferch',x:1846,y:382,mb:500,mh:300}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=486+z()*40,n=0;y<(w===3?1180:1350);y+=126+z()*80,n++)D.push({typ:['kahl','busch','fels','kahl','busch'][(n+i*2+(z()*2|0))%5],x:round(i?2080+14-z()*90:z()*90-14),y:round(y),mb:320,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 S={k:k,s:s,R:R,w:w,L:L,D:D,weg:b.strasse?R.wegY:null};
 S.WEGE=[[[560,376],[500,480],[440,640],[420,860],[430,1060],[600,1120],[800,1100],[1000,1180]],[[972,376],[1010,560],[900,760],[880,960],[860,1090]],[[1846,392],[1640,600],[1340,740],[1040,800],[700,760],[380,740],[-20,640]],[[1840,392],[1960,620],[1880,900],[1560,1180],[1120,1310],[620,1330],[-20,1400]],[[1548,384],[1400,620],[1260,860],[1420,1090],[1760,1180],[2100,1260]],[[232,380],[190,600],[250,820],[190,1080],[330,1280]]].map(function(P,i){var q=glatt(P,7);q.b=i?20+i%2*5:36;return q});
 S.FLUCHT=glatt([[1000,380],[1100,540],[990,690],[1080,860],[1220,950],[1170,1090],[1330,1200],[1530,1236]],26);
 return S}
function fuss(x){return 346+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
function bank(v){var i=floor(v),t=v-i;return i+min(1,max(0,(t-.35)*3.4))}
function gipfel(x){var u=(x-900)/1150;return max(8,26+90*min(1,u*u)+(rau(x/170,4,S.s)-.5)*84+bank(rau(x/52,5,S.s)*4)*11-18+(rau(x/13,6,S.s)-.5)*9)}
// Ziegenpfade in der Wand: Zickzack aus geraden Stücken, je Spalte die Höhen
var STEIG=[[40,338,340,262],[340,262,120,196],[120,196,430,118],[690,330,868,236],[868,236,700,172],[700,172,930,88],[1110,318,1460,226],[1460,226,1160,158],[1160,158,1440,92],[1640,330,2070,240],[2070,240,1690,170],[1690,170,1990,104]];
function steig(x,q){return q[1]+(q[3]-q[1])*(x-q[0])/(q[2]-q[0])+(rau(x/26,q[1],S.s+90)-.5)*13}

// ── Punkte im großen Puffer (wie iron-mine.js) ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil((hoch||480)/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i,u=x-X[o],v=y-Y[o],d=Math.max(Math.abs(u)+Math.abs(v)*.55,Math.abs(v)+Math.abs(u)*.35);d*=d;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}
// Huf: zwei Zehen, spitz nach vorn; g < 1.35 klein
var HUF=[['1...1','11.11','11.11'],['.1...1.','11...11','11...11','111.111','.1...1.']];
function huf(x,y,g,f){var M=HUF[g<1.35?0:1],n=M.length;for(var j=0;j<n;j++)for(var i=0;i<M[j].length;i++)if(M[j][i]==='1')f(x-(M[j].length>>1)+i,y-n+1+j)}
function hufZ(x,y,g,v){huf(x,y,g,function(a,b){ton(a,b,v||.7)})}
function koetelZ(x,y,n,k){for(var i=0;i<n;i++){var a=x+zf(k,i,1)*26,b=y+zf(k,i,2)*11;ton(a+2,b+2,.7);ton(a+3,b+2,.7);for(var v=0;v<3;v++)for(var u=0;u<4;u++)if((u%3||v===1))P(a+u,b+v,E.kot[v===0&&u===1?4:2-(v>1?1:0)])}}

// Kalkwand: flache Bänke mit Fugen, Zickzackpfade hineingetreten, wo etwas wächst, ist es abgenagt
function wand(b){var s=S.s,gr=bloecke(118,34,s+20,860),kl0=bloecke(36,11,s+30,860),A=[0,0,0,0],K=[0,0,0,0],k1=kachel(256,4,s+40),kalt=!!b.schnee||KT;
 for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x),h=u-o,ST=[],i;STEIG.forEach(function(q){if(x>=min(q[0],q[2])&&x<=max(q[0],q[2])){var y=steig(x,q);if(y>o+4)ST.push(y,8+rau(x/16,q[0],s)*6)}});
  for(var y=floor(o);y<u;y++){var wx=x+(rau(x/44,y/30,s+1)-.5)*20,wy=y+(rau(x/150,y/60,s+2)-.5)*40+sin(x/330)*14;gr(wx,wy,A);kl0(wx+7,wy,K);
   var v=.57+(A[3]-.5)*.24-A[1]*(A[3]*2.6%1-.3)*.3-A[2]*(.22+A[3]*7.3%1*.3)+(K[3]-.5)*.14-K[2]*.12+k1.l[(y&255)*256+(x&255)]*.16,t=(y-o)/h,c=0;if(A[0]<.045)v-=.3;else if(A[0]<.09)v-=.1;if(K[0]<.06)v-=.09;
   v+=.09-t*.17;var bank=rau(x/400,wy/17,s+50);v+=(bank-.5)*.2;if(y-o<4)v+=.16;if(u-y<18)v-=(18-(u-y))*.012;
   if(rau(x/6,y/150,s+52)>.76&&rau(x/70,y/80,s+53)>.5)v-=.06;
   for(i=0;i<ST.length;i+=2){var d=y-ST[i],w=ST[i+1];if(d>=0&&d<w){v=.82-d/w*.24+(hs(x>>1,y>>1,9)-.5)*.1;c=T(kalt&&rau(x/12,y/6,s)>.4?E.schnee:FA.pfad,v,x,y);break}if(d<0&&d>-13)v-=.2*(1+d/13);else if(d>=w&&d<w+9)v-=.24*(1-(d-w)/9)}
   if(!c){var q=rau(x/20,y/9,s+60);if(y-o<5+rau(x/9,1,s)*7){if(kalt&&q>.2)c=T(E.schnee,.75,x,y);else if(q>.5)c=T(FA.gras,.6+(hs(x,y>>1,3)-.5)*.3,x,y)}
    if(!c&&A[0]<.13&&!kalt&&rau(x/70,y/40,s+61)>.56)c=T(FA.gras,.34+(hs(x,y>>1,4)-.5)*.5,x,y);if(!c&&kalt&&A[0]<.1&&A[2]<0&&q>.45)c=T(E.schnee,.6,x,y)}
   P(x,y,c||T(FA.fels,v,x,y))}}
 // Hufe auf jedem Pfad, Kötel am Rand, und eine Spur geht einfach senkrecht hinauf
 STEIG.forEach(function(q,k){var n=abs(q[2]-q[0])/15|0;for(var i=1;i<n;i++){var x=q[0]+(q[2]-q[0])*i/n,y=steig(x,q);if(y<gipfel(x)+5)continue;hufZ(x+zf(i,k,2)*5,y+4+(i&1)*4,1,.62);if(hs(i,k,3)<.13)koetelZ(x,y+3,4,i+k*50);if(hs(i,k,4)<.3)strunk(x,y+2,7+hs(i,k,5)*9,i+k*40)}});
 for(i=0;i<13;i++){x=1236+(i&1)*13+sin(i)*3;if(330-i*22>gipfel(x)+8)hufZ(x,330-i*22,1.5,.55)}for(i=0;i<9;i++)hufZ(760+(i&1)*11,322-i*26,1.4,.55)}
// abgenagter Busch: kahle Stiele, oben ein paar Blätter, die noch keiner gefunden hat
function strunk(x,y,h,k){for(var i=0;i<5;i++){var a=(i-2)*.32+zf(k,i,1)*.3,l=h*(.6+hs(k,i,2)*.5);for(var t=0;t<l;t++)P(x+sin(a)*t,y-cos(a)*t,H.C.rinde[2+(i&1)*2+(t>l-3?2:0)]);if(hs(k,i,3)<.4)for(t=0;t<7;t++)P(x+sin(a)*l+zf(k,t+i*9,4)*7,y-cos(a)*l+zf(k,t+i*9,5)*5,FA.gras[2+t%4])}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,W=S.WEGE;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var pf=-60;
  for(var n=0;n<W.length;n++){var q=W[n],d=1e9;for(k=1;k<q.length;k++){var p=q[k-1],r=q[k],dx=r[0]-p[0],dy=r[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;var ex=x-p[0]-dx*t,ey=(y-p[1]-dy*t)*1.25,e=ex*ex+ey*ey;if(e<d)d=e}d=sqrt(d);pf=max(pf,q.b*(.7+rau(x/60,y/50,s+n)*.7)-d)}
  [[S.L[0],96],[S.L[1],112],[S.L[4],96],[S.L[2],70],[{x:1830,y:420},150],[{x:940,y:1090},110]].forEach(function(e){pf=max(pf,e[1]*(.75+rau(x/50,y/40,s+20)*.4)-hyp(x-e[0].x,(y-e[0].y)*1.6))});
  if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);var ra=min(x,B0-x)/300,ru=(Z0-y)/210;
  fe[1][o]=rau(x/150,y/80,s+3)*.6+rau(x/46,y/28,s+4)*.4+max(0,1-ra)*.16+max(0,1-ru)*.2-(TR?.05:0);
  fe[2][o]=rau(x/210,y/96,s+5)*.7+rau(x/60,y/34,s+6)*.3+max(0,1-ra)*.08;
  fe[3][o]=rau(x/180,y/100,s+7)*.6+rau(x/50,y/30,s+8)*.4+max(0,1-(y-350)/90)*.2;
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.1;fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(96,46,s+70,1700),A=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.erde,na=z[5]+(rau(x/75,y/75,s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?FA.erde:E.wasser;v=.36+(na<16?.1:.05)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[2]+fr*.1>.59+(z[0]>0?.07:0)){m=3;r=FA.fels;pl(x+a2*9,y*1.05,A);v=.5-A[1]*.09-A[2]*.13+(A[3]-.5)*.11+l1*.13+(a3-.5)*.05;if(A[0]<.04)v-=.2;else if(A[0]<.08&&A[2]<0)v+=.07;if(z[0]+fr*24>0)v+=.05}
   else if(z[0]+fr*20>0){m=1;r=FA.pfad;v=.47+l1*.24+l2*.34+(a3-.5)*.1}
   else if(z[1]+fr*.2>.67){m=2;r=FA.gras;v=.42+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[3]+fr*.3>.66){m=4;r=FA.pfad;v=.3+l1*.36+l2*.3+(a3-.5)*.14}
   else v=.46+l1*.3+l2*.42+l3*.07+(a3-.5)*.09;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(n===3)v-=.14;else if(m===2||m===6)v+=.09;else if(m===1)v-=.08;else if(m===3)v+=.09}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,q,s=S.s,n;
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Splitter, Kiesel, Brocken am Fuß der Wand
 for(i=0;i<13000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.78);ton(x+2,y+1,.82)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<950;i++){x=z()*B0;y=356+z()*1080;var mi=hyp((x-1040)/900,(y-800)/520);if(mi<z()*1.05)continue;if(mat(x,y)>4)continue;kiesel(x,y,1.6+z()*(mi>.8?4.6:2.6),i%3?FA.fels:FA.erde,i)}
 for(x=6;x<B0;x+=9+z()*20){y=fuss(x)+z()*13;if(x>930&&x<1020)continue;kiesel(x,y,4+z()*9,FA.fels,x|0)}
 // Milch lief aus; jemand ist hindurch und hat es weitergetragen
 S.milch=mat(1392,712)<5&&mat(1340,700)<5;if(S.milch){oval(1392,712,62,20,function(x,y,u,v){var r=hyp(u,v)*1.25+(rau(x/15,y/8,s+31)-.5)*.6;if(r<.9){P(x,y,T(E.milch,.74-v*.12+(rau(x/20,y/5,33)-.5)*.3-(r>.8?.24:0),x,y));MAT[y*B0+x]=5}else if(r<1.04)ton(x,y,.78)});for(i=0;i<9;i++)huf(1360+i*22,722+i*13+(i&1)*7,1.6-i*.06,function(x,y){if(i<3)ton(x,y,.72);else if(hs(x,y,i)>i*.08)P(x,y,E.milch[3])})}
 // Büschel: kurz gefressen, je ein Biss im Halbkreis; Strünke von dem, was Büsche waren
 for(i=0;i<4600;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%40))continue;n=3+z()*3|0;var h=2+z()*(rau(x/60,y/40,s+44)>.62?10:3.4);for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 for(i=0;i<90;i++){x=z()*B0;y=390+z()*1000;mi=hyp((x-1040)/760,(y-800)/330);if(mi<.55||mat(x,y)>4)continue;for(j=-9;j<14;j++)ton(x+j,y+1+(j&1),.74);strunk(x,y,9+z()*17,i+300)}
 // Hufe: eine ganze Herde auf jedem Pfad, dazu quer über alles
 S.WEGE.forEach(function(W,k){for(i=0;i<W.length*5.8;i++){p=W[floor(z()*(W.length-1))];x=p[0]+zf(i,k,1)*W.b*2.3;y=p[1]+zf(i,k,2)*70;m=mat(x,y);if(m>4||m===3&&i%2)continue;hufZ(x,y,1.5,m===3?.84:.74)}});
 for(i=0;i<13;i++){x=z()*B0;y=420+z()*900;var w=z()*TAU,l=8+z()*16;for(j=0;j<l;j++){w+=(z()-.5)*.5;x+=cos(w)*19;y+=sin(w)*12;m=mat(x+(j&1)*8,y);if(m<5&&m!==3)hufZ(x+(j&1)*8,y,1.5,.8)}}
 for(i=0;i<115;i++){x=z()*B0;y=380+z()*1030;if(i<60){p=S.WEGE[1+i%5];p=p[floor(z()*p.length)];x=p[0]+(z()-.5)*70;y=p[1]+(z()-.5)*40}if(mat(x,y)<5)koetelZ(x,y,4+z()*9|0,i+500)}
 // Fluchtspur des Käses: rollte aus der Höhle, sprang zweimal, verlor Krümel
 q=S.FLUCHT;for(i=0;i<q.length-1;i++){if(i%47>39)continue;var A=q[i],B=q[i+1],L=hyp(B[0]-A[0],B[1]-A[1]),qx=-(B[1]-A[1])/L,qy=(B[0]-A[0])/L;for(j=0;j<L;j+=.6)for(a=-6;a<=6;a++){x=A[0]+(B[0]-A[0])*j/L+qx*a;y=A[1]+(B[1]-A[1])*j/L+qy*a*.8;if(mat(x,y)<5&&hs(x>>1,y>>1,66)>.12)ton(x,y,a<-3?.8:a<4?.9:1.13)}
  if(i%3===0&&mat(A[0],A[1])<5){x=A[0]+zf(i,1,7)*16;y=A[1]+zf(i,2,7)*9;ton(x+2,y+4,.6);ton(x+3,y+4,.6);ka2(x,y,4,4,E.kaese[4]);ka2(x,y+3,4,1,E.kaese[2]);P(x,y,E.kaese[6]);P(x+2,y+2,E.kaese[2])}}
 function ka2(x,y,b,h,c){for(var j=0;j<h;j++)for(var i=0;i<b;i++)P(x+i,y+j,c)}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
// Biss: Loch mit Zahnrand. f = Farbe dahinter (0 = durchsichtig)
function biss(x,y,r,f,k){for(var Y=-r-3;Y<=r+3;Y++)for(var X=-r-3;X<=r+3;X++){var a=Math.atan2(Y,X),m=min(3.4,r*.17),q=r-m*.7+abs(sin(a*max(3,round(r*.42))+(k||0)))*m,c;if(X*X+Y*Y<q*q){c=typeof f==='function'?f(x+X,y+Y):f||0;if(c!=null)pu(x+X,y+Y,c)}}}
function hufD(x,y,g,v){huf(x,y,g,function(a,b){du(a,b,v||.5)})}
function kot(x,y,n,k){for(var i=0;i<n;i++){var a=x+zf(k,i,1)*n*3.4,b=y-hs(k,i,2)*2;ka(a,b-2,4,3,E.kot[2]);pu(a+1,b-2,E.kot[4]);ka(a+1,b,2,1,E.kot[0])}}
function tafel(x,y,b,Z,k,sch,r){H.schild(x,y,b,Z.length*13+5,Z.map(function(t){return[t,1]}),{k:k,schief:sch,r:r||H.C.bleich})}
function wall(x0,x1,h,k,v,o){o=o||{};var q=o.q||12,n=Math.ceil(h/q/1.02);for(var r=0;r<n;r++){for(var x=x0-(r%2)*11,i=0;x<x1;i++){var w=19+hs(r,i,k)*13,a=max(x0,x),e=min(x1,x+w);if(e-a>6&&!(o.frei&&o.frei((a+e)/2,-q/2-r*q)))quader((a+e)/2,-q/2-r*q,(e-a)/2,q/2+.4,k+r*31+i,v+zf(r,i,k+3)*.2-(o.nacht||0));x+=w}}}
// Käselaib von der Seite: Rinde, heller Deckel; an = Stück fehlt
function kaese(x,y,r,h,k,an){var ry=r*.3;for(var Y=-h;Y<=ry;Y++)for(var X=-r;X<=r;X++){var e=sqrt(1-X*X/(r*r+1))*ry;if(Y>e)continue;pu(x+X,y+Y,T(k%3===1?E.rinde:E.kaese,.5-X/r*.2-(Y+h)/h*.08+(rau((x+X)/4+60,(y+Y)/3+60,k)-.5)*.2-(Y>e-2?.16:0),X+60,Y+60))}
 for(Y=-ry;Y<=ry;Y++)for(X=-r;X<=r;X++){var q=X*X/(r*r)+Y*Y/(ry*ry);if(q>1)continue;pu(x+X,y-h+Y,T(k%3===1?E.rinde:E.kaese,(q>.8?.62:.78)-X/r*.08+(rau((x+X)/3+60,(y+Y)/2+60,k+1)-.5)*.16,X+60,Y+60))}
 if(an)for(Y=-ry-h*.2;Y<=ry;Y++)for(X=0;X<=r;X++)if(abs(Y-ry*.2)<X*.55&&X*X/(r*r)+Y*Y/(ry*ry)<1.1)for(var j=0;j<h*.8;j++)pu(x+X,y-h+Y+j,E.kaese[j<2?6:5-(X&1)])}
function rad(x,y,r,k){for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r+5;X++){var q=X*X+Y*Y,s=(X-5)*(X-5)+Y*Y;if(q<=r*r)pu(x+X,y-r+Y,T(E.kaese,(q>(r-3)*(r-3)?.5:.74)-X/r*.12-Y/r*.14+(rau((x+X)/4+60,(y+Y)/4+60,k)-.5)*.22,X+60,Y+60));else if(s<=r*r)pu(x+X,y-r+Y,T(E.rinde,.42-Y/r*.2,X+60,Y+60))}for(var i=0;i<7;i++)kl(x+zf(i,k,1)*r*1.3,y-r+zf(i,k,2)*r*1.3,1.5+hs(i,k,3)*2,1.4+hs(i,k,3)*1.6,E.kaese,{v:.2,rau:.1})}
function krug(x,y,b,h,k,voll){for(var j=0;j<h;j++){var t=j/h,w=b/2*(t<.2?.55+t*.5:t<.3?.65+(t-.2)*3.2:1-(t-.42)*(t-.42)*1.1);for(var i=-w;i<w;i++)pu(x+i,y-h+j,T(k%2?E.ton:E.weiss,.66-i/w*.26-(j<2?-.1:0)-(t>.9?.12:0)-(j===floor(h*.36)||j===floor(h*.42)?.2:0)+(rau((x+i)/5+50,j/4+50,k)-.5)*.14,i+60,j+60))}
 for(i=-b*.22;i<b*.22;i++){pu(x+i,y-h,voll?E.milch[4]:E.dunkel[1]);pu(x+i,y-h+1,voll?E.milch[3]:E.dunkel[2])}for(i=0;i<2.6;i+=.14)pu(x+b*.34+sin(i)*4.5,y-h*.86+i*h*.13,(k%2?E.ton:E.weiss)[4]),pu(x+b*.34+sin(i)*4.5+1,y-h*.86+i*h*.13,(k%2?E.ton:E.weiss)[2])}
function eimer(x,y,g,milch){for(var j=0;j<20*g;j++){var w=(7+j/20/g*-2+3)*g;for(var i=-w;i<w;i++)pu(x+i,y-20*g+j,T(j%(13*g)<3*g&&j>2?EI:HO,.6-i/w*.22-((i+40|0)%5===0?.1:0),i+40,j))}for(i=-9*g;i<9*g;i++)for(j=-2;j<=2;j++)if(i*i/(81*g*g)+j*j/6<1)pu(x+i,y-20*g+j,milch?E.milch[j<0?3:4]:E.dunkel[2])}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.glut[3]:EI[2]);if(an){ka(x-2,y+4,4,7,E.glut[4]);ka(x-1,y+6,2,4,E.glut[5])}ka(x-6,y+13,12,2,EI[3])}
function glocke(x,y,g){for(var j=0;j<9*g;j++){var w=(2+j/9/g*3)*g;for(var i=-w;i<w;i++)pu(x+i,y+j,T(BZ,.66-i/w*.26-(j>7*g?.2:0),i+20,j+20))}ka(x-g,y+9*g,2*g,2*g,EI[2]);ka(x-1,y-3,3,3,BZ[3])}
// Stoff mit Falten; form: hemd, hose, laken, socke
function tuch(x,y,w,h,r,k,form){for(var j=0;j<h;j++)for(var i=-w/2;i<w/2;i++){var u=i/w*2;if(form==='hemd'&&(j>h*.34&&abs(u)>.62||j<5&&abs(u)<.2))continue;if(form==='hose'&&j>h*.3&&abs(u)<.12+j/h*.1)continue;if(j>h-3+zf(i>>2,k,3)*5)continue;pu(x+i,y+j,T(r,.66+sin(i*.42+k+j*.03)*.12-u*.1-j/h*.1-(j<3?.1:0)+(rau((x+i)/5+80,j/14+80,k)-.5)*.2,i+90,j+90))}
 [-.42,.42].forEach(function(u){ka(x+w*u-1,y-4,3,8,HO[7])})}
// aufgespannte Ziegenhaut: Rumpf, vier Beine, Hals
function haut(x,y,w,h,r,r2,k){for(var j=0;j<h;j++)for(var i=-w*.62;i<w*.62;i++){var t=j/h,u=abs(i)/w*2,g=.68+.1*cos((t-.5)*5),bein=(abs(t-.17)<.085||abs(t-.86)<.085)?1.12:0;if(t<.08)g=.3;else if(t<.13)g=.45;if(t>.95)g=.16;if(u>max(g,bein)+(rau(i/3+50,j/3+50,k)-.5)*.14)continue;var f=rau((x+i)/10+70,j/9+70,k+3);pu(x+i,y+j,T(f>.56?r2:r,.62-i/w*.24-t*.1+(rau((x+i)/1.6+70,j/5+70,k)-.5)*.42-(u>max(g,bein)-.12?.34:0),i+90,j+90))}}
// kahler Baum: Äste verzweigen sich, Rinde bis oben abgenagt, Blätter nur an den letzten Spitzen
function ast(x,y,w,l,d,k,laub,t){var ex=x+sin(w)*l,ey=y-cos(w)*l;br(x,y,ex,ey,max(2,d),t<2&&hs(k,1,6)<.5?H.C.bleich:HF.holz,.56,k,RU);if(t>4||l<9){if(hs(k,2,6)<laub)for(var i=0;i<9;i++)kl(ex+zf(k,i,7)*15,ey+zf(k,i,8)*11,3.2,2.2,FA.gras,{v:.62-i*.02,rau:.4,k:i});return}var n=t<1?3:2;for(i=0;i<n;i++)ast(ex,ey,w*.72+(i-(n-1)/2)*(.62+hs(k,i,9)*.4),l*(.66+hs(k,i,3)*.18),d*.66,k*3+i+1,laub,t+1)}
function nagespur(x,y,b,h,k){for(var j=0;j<h;j++)for(var i=-b/2;i<b/2;i++){var q=rau(i/7+40,j/13+40,k)-pow4(i/b*2)*.3;if(q>.44)pu(x+i,y-j,T(H.C.bleich,.74-i/b*.3-(j%4===0?.2:0)-(q<.48?.22:0),i+60,j+60))}}
function pow4(v){return v*v*v*v}
function busch(d){var i,g=.8+hs(d.k,1,2)*.5;for(i=0;i<9;i++)ast((i-4)*3*g,2,(i-4)*.24+zf(d.k,i,1)*.2,(20+hs(d.k,i,2)*14)*g,4,d.k*7+i,.22,3)}

// ── Große Dinge ──
var DING={
 // Namensschild des Hofs: Der Rest wurde gefressen
 schild:function(d){var i;balken(-84,4,-80,-158,13,.52,d.k);balken(80,4,78,-150,13,.44,d.k+1);nagespur(-86,-10,14,60,1);nagespur(76,-4,14,44,2);br(-74,-22,72,-64,7,HO,.36,d.k+2);
  H.schild(0,-166,212,104,[[H.t('schild1'),2],[H.t('schild2'),2],['',2]],{k:d.k%40,schief:.012});H.wort('GO',-62,-91,2,HO[0]);
  biss(110,-62,30,0,1);biss(76,-60,27,0,2);biss(38,-56,24,0,3);biss(8,-54,20,0,4);biss(-20,-55,17,0,5);biss(112,-98,14,0,6);biss(-108,-160,12,0,7);
  for(i=0;i<22;i++)br(-30+hs(i,1,5)*130,4-hs(i,2,5)*7,-24+hs(i,1,5)*130+hs(i,3,5)*7,2-hs(i,2,5)*9,3,HO,.75,i);kot(20,5,4,3);
  // auf der Oberkante stand jemand
  for(i=0;i<6;i++)hufD(-70+i*27,-158+(i&1)*3,1.3,.5);kot(66,-167,3,8)},
 // Kate: Steinwände, Strohdach mit Weideschaden, Steinhaufen als Treppe hinauf
 kate:function(d,b){var i,x,y,st=HF.dach,sn=b.schnee;
  for(y=-218;y<-168;y++)ka(78,y,26,1,FA.fels[y%8===0?1:4+(y%3?0:1)]);ka(74,-223,34,7,FA.fels[6]);ka(82,-223,18,3,E.dunkel[1]);
  wall(-126,126,118,d.k,.54);for(i=0;i<9;i++)balken(-120+i*30,-114,-118+i*30,-126,8,.34,i);
  // Tür, untere Hälfte fehlt
  for(y=-86;y<3;y++)for(x=-30;x<26;x++)pu(x,y,T(E.dunkel,.1+(y>-14?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x+60,y+90));for(i=0;i<4;i++)br(-24+i*14.5,-4,-24+i*14.5,-86,14.5,HF.brett,.48+hs(i,4,d.k)*.14,d.k+i);ka(-30,-70,54,4,EI[3]);
  [[-26,-2,22],[2,4,30],[24,-14,20],[-8,-26,17],[14,-38,13]].forEach(function(p,i){biss(p[0],p[1],p[2],function(x,y){return x<-29||x>25||y>0||y<-84?null:E.dunkel[y>-12?3:1]},i)});
  br(-34,4,-34,-92,9,HF.holz,.56,1);br(30,4,30,-92,9,HF.holz,.46,2);br(-44,-92,40,-93,11,HF.holz,.6,3);br(-34,3,30,3,6,HF.holz,.6,4,{zack:3});
  // Fenster mit Licht, der Laden ist eine Laubsägearbeit
  ka(62,-86,40,32,E.dunkel[2]);ka(65,-83,34,26,E.glut[2]);ka(67,-81,30,20,E.glut[3]);ka(80,-86,4,32,HO[2]);ka(62,-72,40,3,HO[2]);br(58,-88,106,-88,6,HF.holz,.6,7);br(58,-52,106,-52,8,HF.holz,.66,8);br(112,-86,112,-52,16,HF.brett,.5,9);[[120,-56,10],[119,-76,8]].forEach(function(p,i){biss(p[0],p[1],p[2],function(x,y){return x>104&&x<121&&y<-51&&y>-87?FA.fels[3+((x+y)&1)]:null},i)});
  tafel(-82,-88,98,[H.t('kate1'),H.t('kate2')],d.k%30,-.02);
  // Hörner als Türklopfer (von innen), Besen ohne Borsten, Eimer
  ka(-4,-62,2,8,EI[5]);br(44,2,47,-56,4,HO,.66,5,RU);ka(43,-4,8,5,E.heu[2]);eimer(-104,4,1,0);
  H.dach(0,-224,300,108,st,d.k,{oben:214,lage:13});
  // Weide auf dem Dach: kahle Stelle mit Sparren, Trampelpfad, Kötel am First
  for(y=-196;y<-140;y++)for(x=18;x<112;x++){var q=hyp((x-66)/43,(y+168)/25)+(rau(x/7+40,y/6+90,d.k)-.5)*.5;if(q<.92)pu(x,y,T(E.dunkel,.2+(hs(x>>1,y>>1,2)-.5)*.2,x,y+300));else if(q<1.08)pu(x,y,st[1+(x&1)])}
  for(i=0;i<4;i++)br(34+i*20,-192+abs(i-1.5)*6,38+i*21,-146-abs(i-1.5)*5,6,HO,.42,i+3,RU);br(28,-168,106,-166,4,HO,.5,8,RU);for(i=0;i<16;i++)br(28+hs(i,1,8)*78,-150+zf(i,2,8)*8,30+hs(i,1,8)*78+zf(i,3,8)*16,-138+hs(i,2,8)*12,2,st,.6,i);
  for(i=0;i<9;i++)hufD(-128+i*15,-128-i*10+(i&1)*7,1.7,.55);for(i=0;i<9;i++)hufD(-76+i*17,-208+(i&1)*7,1.6,.55);for(i=0;i<5;i++)hufD(-60+i*13,-152-(i&1)*9,1.6,.6);
  [[-96,-112,19],[-66,-110,13],[104,-112,18]].forEach(function(p,i){biss(p[0],p[1],p[2],function(x,y){return y>-113?null:T(FA.fels,.2+(y+134)/90,x+300,y+300)},i)});
  br(-106,-224,106,-226,8,st,.6,5,{zack:6});for(i=0;i<9;i++)H.kasten(-90+i*22,-231,3,11,HO[4+(i&1)]);kot(-34,-229,5,1);kot(48,-229,3,2);
  // Treppe aus Steinen, von selbst gewachsen
  [[-196,-8,22,10],[-168,-8,18,10],[-178,-28,20,11],[-152,-26,16,22],[-150,-52,17,12],[-146,-74,15,11]].forEach(function(p,i){quader(p[0],p[1],p[2],p[3],d.k+i+60,.56);hufD(p[0]+(i&1?5:-6),p[1]-p[3]+5,1.5,.6)});kot(-196,-18,3,4)},
 // Käsehöhle: Gewölbe im Fels, drei Borde, eine Lücke
 hoehle:function(d){var i,x,y,k;
  for(y=-190;y<4;y++)for(x=-84;x<=84;x++){var t=y<-106?hyp(x/84,(y+106)/84):abs(x)/84;if(t>1)continue;var li=max(0,1-hyp(x/90,(y+126)/90));pu(x,y,T(li>.12?['1a0f08','2b190c','442810','643e18','865a26'].map(hex):E.dunkel,(li>.12?li*.9:.24)+(t>.86?.16:0)+(rau(x/8+30,y/6+50,d.k)-.5)*.34,x+99,y+220))}
  [[-134,58],[-88,72],[-42,76]].forEach(function(q,r){br(-q[1],q[0],q[1],q[0],7,HO,.5-r*.03,d.k+r);br(-q[1],q[0]+5,q[1],q[0]+5,3,HO,.16,r);var n=[4,5,5][r],w=q[1]*2/n;for(i=0;i<n;i++){var X=-q[1]+w*(i+.5);if(r===1&&i===3)continue;kaese(X,q[0]-5,w*.42,11,i+r*4+d.k%3);if(hs(i,r,d.k)>.42)kaese(X+zf(i,r,4)*5,q[0]-20,w*.37,10,i+r*3+1)}});
  H.schild(35,-107,46,14,[[H.t('brutus'),1]],{k:3,r:H.C.bleich});
  // Käse, der schon laufen kann: Schimmelbart am untersten Bord
  for(i=0;i<34;i++){x=-70+hs(i,1,9)*46;for(y=0;y<4+hs(i,2,9)*15;y++)pu(x,-36+y,[H.C.stein[7],E.kreide[2],FA.gras[4]][i%3])}
  for(k=0;k<2;k++)for(i=0;i<8;i++){var s=k?1:-1,h=-8-i*15;quader(s*(96+(i%2)*3),h,15,7.4,d.k+i+k*20,.6-k*.08)}for(i=0;i<13;i++){var a=Math.PI*(i+.5)/13;x=-cos(a)*97;y=-112-sin(a)*95;quader(x,y,13,11,d.k+i+50,.62-x*.0012)}
  quader(0,-212,15,15,d.k+90,.7);
  tafel(0,-240,136,[H.t('hoehle1'),H.t('hoehle2')],d.k%30,.012);
  // Gatter, ausgehängt, mit Loch in Laibgröße
  br(92,4,120,-92,8,HF.holz,.6,1,RU);for(i=0;i<5;i++)br(106+i*13,4-i*1.5,134+i*11,-88+i*2,11,HF.brett,.56-i*.03,d.k+i,{zack:4});br(100,-24,166,-28,7,HF.holz,.6,6);br(118,-70,186,-72,7,HF.holz,.56,7);
  for(y=-66;y<-28;y++)for(x=118;x<158;x++)if(hyp(x-138,y+47)<17+sin(Math.atan2(y+47,x-138)*9)*1.6)pu(x,y,0);
  // Fässer Molke, Laibe zum Trocknen, Käsemesser
  for(i=0;i<2;i++)for(y=0;y<44;y++){var w=17+sin(y/44*3.1)*4;for(x=-w;x<w;x++)pu(-128-i*42+x,2-y,T(y%32>5&&y%32<10?EI:HO,.6-x/w*.24-((x+40|0)%8===0?.12:0),x+40,y))}kaese(-128,-43,15,11,1);kaese(-170,-43,14,10,2,1);br(-166,-54,-150,-74,3,EI,.7,1);br(-151,-72,-146,-80,5,HO,.6,2);hufD(-128,-52,1.6,.55)},
 // Wäscheleine mit Bissmuster
 leine:function(d){var i;balken(-98,4,-95,-128,9,.54,d.k);balken(98,4,95,-126,9,.46,d.k+1);br(-110,-120,-80,-122,6,HF.holz,.6,2,RU);br(80,-118,110,-119,6,HF.holz,.56,3,RU);se(-95,-120,95,-118,13,3);
  tuch(-60,-111,52,70,E.leinen,1,'hemd');biss(-76,-46,13,0,1);biss(-42,-50,14,0,2);biss(-66,-84,6,0,3);biss(-35,-106,8,0,4);
  tuch(-10,-107,38,74,E.blau,2,'hose');biss(8,-44,20,0,5);
  tuch(48,-107,62,60,H.C.rot,3,'laken');[[30,-90,7],[52,-94,5],[66,-80,8],[38,-68,8],[58,-60,6]].forEach(function(p,i){biss(p[0],p[1],p[2],0,i)});biss(80,-46,17,0,9);
  br(-50,4,-50,-20,5,HO,.5,1);br(54,4,54,-18,5,HO,.46,2);tafel(2,-29,124,[H.t('leine1'),H.t('leine2')],d.k%30,.02);
  // Korb: der Boden fehlt
  for(var y=0;y<18;y++)for(var x=-17+y*.2;x<17-y*.2;x++)pu(84+x,-16+y,T(H.C.stroh,.56-x*.012+((x+40>>2)+(y>>2)&1?.08:-.08),x+40,y));biss(80,4,9,0,1)},
 // Baum, kahl bis in die Spitzen, mit Plattform: oben steht der Trog
 hochbaum:function(d){var i,x;for(i=0;i<5;i++)balken((i-2)*9,-14,(i-2)*24,5+(2-abs(i-2))*3,11,.46,d.k+i);
  ast(-4,-200,-.66,50,13,d.k%37+3,.3,1);ast(6,-206,.62,52,13,d.k%41+9,.34,1);ast(0,-210,-.04,50,12,d.k%31+14,.4,1);
  br(0,4,2,-216,34,H.C.rinde,.52,d.k,RU);br(1,-14,2,-150,22,H.C.bleich,.56,d.k+1,RU);nagespur(0,-16,30,140,4);for(i=0;i<9;i++)hufD(-5+(i&1)*12,-14-i*17,1.8,.5);
  balken(-8,-136,-74,-190,9,.5,1);balken(10,-136,76,-190,9,.42,2);
  br(-98,-190,98,-192,9,HF.holz,.44,3);for(i=0;i<13;i++)br(-96+i*16,-204,-96+i*16,-190+hs(i,1,d.k)*6,15,HF.brett,.5+zf(i,2,d.k)*.16,d.k+i,{zack:3});br(-104,-206,104,-207,6,HF.holz,.66,6,RU);
  // Trog, Schemel und ein Kissen: Man bleibt länger
  for(i=0;i<14;i++)br(-72+i*4,-226,-74+i*4+zf(i,1,3)*6,-234-hs(i,2,3)*7,2,E.heu,.7,i);br(-78,-217,-14,-217,15,HO,.6,7,{zack:2,nagel:[4,58]});ka(-72,-210,5,5,HO[3]);ka(-26,-210,5,5,HO[3]);kl(38,-213,16,6,H.C.rot,{v:.6,rau:.05});ka(26,-213,24,1,H.C.rot[1]);hufD(40,-212,1.6,.5);kot(70,-209,6,2);kot(-4,-209,3,3);for(i=0;i<8;i++)hufD(-88+i*24,-196,1.5,.55);
  H.schild(0,-186,126,30,[[H.t('baum1'),1],[H.t('baum2'),1]],{k:d.k%30,schief:-.02,r:H.C.bleich});
  // Leiter: die Sprossen waren aus Holz, also Futter
  br(52,6,66,-184,5,HF.brett,.6,8);br(78,6,88,-184,5,HF.brett,.54,9);for(i=0;i<11;i++){if([0,1,2,4,5,7].indexOf(i)>=0){if(i%2)br(54+i*1.2,-14-i*15,60+i*1.2,-14-i*15,4,HO,.7,i,{zack:4});continue}br(54+i*1.2,-14-i*15,79+i*.9,-15-i*15,4,HO,.66,i)}
  for(i=0;i<12;i++)br(40+hs(i,3,7)*60,5-hs(i,4,7)*6,46+hs(i,3,7)*60,2-hs(i,4,7)*6,3,HO,.75,i)},
 // Pferch: Trockenmauer, dickes Tor, vier Schlösser, keine Ziege
 pferch:function(d){var i,x,y;
  // hinten: Unterstand an der Wand, hintere Mauer, Stroh
  for(y=-160;y<-60;y++)for(x=62;x<196;x++)pu(x,y,T(E.dunkel,.36+(y+160)/300+(hs(x>>1,y>>1,3)-.5)*.2,x,y+300));for(i=0;i<4;i++)balken(64+i*44,-60,64+i*44,-164,8,.4,i);H.dach(130,-206,176,54,HF.dach,d.k,{oben:150,lage:12});for(i=0;i<6;i++)hufD(62+i*24,-184+(i&1)*12,1.7,.55);kot(150,-206,5,1);biss(208,-160,15,0,1);biss(52,-158,11,0,2);
  wall(-206,206,96,d.k+5,.36);for(y=-62;y<-20;y++)for(x=-196;x<197;x++){var q=rau(x/9+40,y/3+60,d.k);pu(x,y,T(q>.6?E.heu:FA.erde,.4+(q-.5)*.6+(y+62)/200,x+300,y+100))}
  for(i=0;i<120;i++){x=-186+hs(i,1,6)*372;y=-58+hs(i,2,6)*30;br(x,y,x+zf(i,3,6)*16,y+zf(i,4,6)*5,2,E.heu,.7,i)}for(i=0;i<9;i++)kot(-170+i*40,-30-hs(i,3,6)*22,5,i);
  // vorn
  wall(-214,214,58,d.k,.58,{frei:function(x){return abs(x)<46}});for(i=0;i<16;i++){x=-202+i*27;if(abs(x)<56)continue;quader(x,-62,14,7,d.k+i+40,.72);if(hs(i,1,d.k)<.75)hufD(x,-59,1.7,.5)}
  for(i=0;i<5;i++)hufD(-150+(i&1)*11,-8-i*11,1.7,.55);for(i=0;i<5;i++)hufD(118+(i&1)*11,-6-i*11,1.7,.55);kot(-98,-68,5,5);glocke(-50,-100,1.4);kot(176,-68,4,6);
  balken(-50,6,-49,-104,15,.56,1);balken(50,6,49,-104,15,.46,2);for(i=0;i<6;i++)br(-37+i*15,2,-37+i*15,-84,15,HF.brett,.5+zf(i,1,d.k)*.14,d.k+i,{zack:3});br(-46,-16,46,-20,9,HF.holz,.62,3);br(-46,-68,46,-70,9,HF.holz,.6,4);
  for(i=0;i<3;i++){for(var a=-46;a<46;a+=5)for(var e=0;e<6;e+=.6)pu(a+cos(e)*3.4,-30-i*13+sin(a*.07+i)*4+sin(e)*2.2,EI[e>3?6:3]);y=-34-i*13;x=-18+i*19;for(e=Math.PI;e<TAU;e+=.1)ka(x+cos(e)*5,y+sin(e)*7,2,2,EI[5]);ka(x-7,y,15,12,BZ[4]);ka(x-7,y,15,2,BZ[6]);ka(x,y+4,2,5,E.dunkel[0])}
  tafel(0,-126,104,[H.t('pferch1'),H.t('pferch2')],d.k%20,.02,HO);tafel(-128,-44,84,[H.t('pferch3')],d.k%20+3,-.03);
  // Kisten an der Mauer. Niemand will sie dort hingestellt haben
  [[186,-12,32,24],[214,-10,26,20],[192,-34,26,20]].forEach(function(p,i){for(var j=0;j<2;j++)br(p[0]-p[2]/2,p[1]-p[3]/4+j*p[3]/2+3,p[0]+p[2]/2,p[1]-p[3]/4+j*p[3]/2+3,p[3]/2,HO,.62-j*.08,i*3+j,{nagel:[3,p[2]-5]});hufD(p[0],p[1]-3,1.5,.5)})},
 // Melkstand: Rampe, Bühne, Halsgatter. Der Eimer war einmal rund
 melk:function(d){var i;balken(-62,2,-60,-32,10,.4,1);balken(56,4,56,-32,10,.36,2);balken(-4,4,-4,-30,9,.32,3);for(i=0;i<9;i++)br(-68+i*16.6,-40,-68+i*16.6,-28+hs(i,1,d.k)*3,16,HF.brett,.56+zf(i,2,d.k)*.16,d.k+i,{zack:2});br(-76,-26,72,-27,8,HF.holz,.46,4);
  for(i=0;i<7;i++)br(74+i*9,-38+i*6,84+i*9,-32+i*6,20,HF.brett,.56+(i&1)*.06,i,{zack:2});for(i=0;i<5;i++)hufD(120-i*14,-3-i*8,1.7,.5);for(i=0;i<5;i++)hufD(-40+i*22,-36+(i&1)*3,1.7,.5);
  // Halsgatter
  balken(-64,-36,-62,-124,9,.56,5);balken(-30,-36,-28,-120,9,.46,6);br(-74,-116,-18,-118,9,HF.holz,.62,7,RU);br(-52,-44,-51,-112,5,HF.brett,.66,8);br(-41,-44,-42,-112,5,HF.brett,.6,9);br(-68,-50,-24,-51,6,HF.holz,.5,10);biss(-41,-80,6,0,2);kl(-46,-119,4,4,EI,{v:.6,rau:0});
  // Trog mit Stiefelsohle, Eimer mit Delle, Schemel, eine Zahnreihe im Brett
  br(-104,-6,-74,-6,13,HO,.56,11,{zack:2});br(-96,-14,-82,-16,6,LE,.5,1);eimer(14,8,1.1,1);kl(20,-6,4,5,EI,{v:.16,rau:.2});
  br(38,12,43,-4,4,HO,.56,1);br(66,12,60,-4,4,HO,.5,2);br(52,14,52,-3,4,HO,.44,3);kl(52,-6,17,5,HO,{v:.7,rau:.04});hufD(52,-5,1.5,.5);
  H.schild(26,-86,100,30,[[H.t('melk1'),1],[H.t('melk2'),1]],{k:d.k%30,r:H.C.bleich,schief:.03});br(26,-38,26,-58,5,HO,.5,4);
  for(i=0;i<4;i++)hufD(4+i*14,-80+(i&1)*9,1.4,.6)},
 // Käsepresse: Hebel, Steine im Netz, Molke tropft
 presse:function(d){var i;balken(-66,4,-62,-38,10,.4,1);balken(62,4,60,-38,10,.34,2);br(-60,-10,60,-12,8,HO,.34,3);for(i=0;i<3;i++)br(-78,-50+i*8,76,-50+i*8,9,HF.brett,.68-i*.04,d.k+i,{zack:3,nagel:[8,140]});br(-78,-31,76,-31,8,HO,.42,6);
  balken(-52,-50,-52,-132,10,.54,7);balken(-34,-50,-34,-132,10,.44,8);br(-58,-130,-28,-131,8,HF.holz,.62,9,RU);
  kaese(-4,-56,22,18,3);kaese(-4,-78,20,8,1);ka(-26,-58,44,2,HO[2]);br(-28,-88,20,-88,8,HO,.6,10);ka(-8,-104,8,14,HO[5]);br(-62,-112,92,-98,10,HF.holz,.62,11,RU);
  se(82,-96,82,-66,0,3);[[74,-52,12,11],[90,-50,11,10],[82,-64,11,10],[82,-42,12,9]].forEach(function(p,i){fels(p[0],p[1],p[2],p[3],d.k+i,.4)});for(i=0;i<5;i++)se(66+i*8,-70+abs(i-2)*4,70+i*6,-32-abs(i-2)*2,0,3);for(i=0;i<3;i++)se(66,-60+i*10,99,-60+i*10,3,2);
  // Laibe und Messer auf dem Tisch, darunter Molkeeimer
  kaese(38,-52,13,9,2,1);br(48,-54,64,-58,3,EI,.7,1);eimer(-42,6,1.1,1);ka(-43,-28,2,6,E.milch[3]);kaese(-10,3,14,10,4);
  H.schild(32,-29,108,28,[[H.t('presse1'),1],[H.t('presse2'),1]],{k:d.k%30,r:H.C.bleich,schief:.02});
  balken(-84,4,-83,-118,8,.52,12);br(-84,-114,-64,-116,5,HO,.6,2,RU);laterne(-66,-107,1)},
 // Raufe: das Heu ist unberührt, der Stuhl daneben nicht
 raufe:function(d){var i;balken(-50,3,-46,-66,9,.5,1);balken(50,3,46,-66,9,.42,2);for(i=0;i<130;i++){var x=zf(i,1,d.k)*100,y=-34-hs(i,2,d.k)*44+abs(x)*.22;br(x,y,x+zf(i,3,d.k)*22,y-8-hs(i,4,d.k)*11,2.4,E.heu,.42+hs(i,5,d.k)*.4,i)}br(-56,-62,56,-63,8,HF.holz,.6,3,RU);br(-48,-22,48,-23,8,HF.holz,.5,4,RU);for(i=0;i<8;i++)br(-42+i*12,-24,-49+i*14,-61,4,HF.brett,.62,i+5,RU);
  br(4,-66,4,-84,5,HO,.5,1);tafel(4,-105,118,[H.t('heu1'),H.t('heu2')],d.k%30,-.03);
  // Stuhl: Lehne halb, ein Bein
  br(66,8,68,-20,5,HO,.6,1,{zack:3});br(90,4,88,-20,5,HO,.5,2,{zack:3});br(60,-20,96,-22,7,HO,.7,3);br(64,-24,63,-52,5,HO,.6,4,{zack:5});br(63,-44,86,-44,6,HO,.62,5,{zack:6});biss(94,-20,8,0,2);biss(88,-42,8,0,3);biss(91,6,6,0,1);for(i=0;i<9;i++)br(70+hs(i,1,3)*30,8-hs(i,2,3)*5,75+hs(i,1,3)*30,6-hs(i,2,3)*5,3,HO,.8,i)},
 // Mittagessen am Mast. Hufspuren rundherum bis oben
 mast:function(d){var i;for(i=0;i<5;i++)fels((i-2)*11,-3-(i%2)*5,11,8,d.k+i,.52);br(0,-4,2,-292,13,HF.holz,.56,d.k,RU);nagespur(-2,-24,12,60,1);for(i=0;i<16;i++)hufD(-2+(i&1)*5,-34-i*15.6,1.6,.42);
  br(-24,-290,28,-292,6,HO,.6,1,RU);br(2,-262,22,-288,4,HO,.5,2);
  // Korb: Seite fort, Brotrinde, Apfelkern, Serviette mit Zahnabdruck
  for(var y=0;y<24;y++)for(var x=-20+y*.16;x<20-y*.16;x++)pu(2+x,-318+y,T(H.C.stroh,.6-x*.012+((x+40>>2)+(y>>2)&1?.09:-.09)-(y<3?-.12:0),x+40,y));biss(26,-302,11,0,1);for(i=0;i<3.1;i+=.05)if(i<1.9||i>2.5)ka(2-cos(i)*18,-318-sin(i)*20,3,2,H.C.stroh[5]);br(4,-320,16,-336,8,E.rinde,.66,3,RU);
  kl(-8,-319,8,4,HO,{v:.72,rau:.1});for(y=0;y<28;y++)for(x=0;x<13;x++)pu(-22+x+sin(y/5)*1.5,-314+y,T(H.C.rot,((x>>2)+(y>>2)&1?.8:.5),x,y));biss(-10,-286,7,0,4);kot(4,-321,3,1);
  br(-2,-52,-2,-26,5,HO,.5,3);tafel(0,-74,92,[H.t('mast1'),H.t('mast2')],d.k%30,.03)},
 // Kupferkessel auf der Feuerstelle
 kessel:function(d){var i,x,y;balken(-64,4,-60,-124,10,.52,1);balken(64,4,60,-124,10,.42,2);br(-74,-118,74,-120,10,HF.holz,.6,3,RU);for(i=0;i<7;i++)quader(-54+i*18,-6-(i%2)*2,10,8,d.k+i,.4);
  for(y=-16;y<4;y++)for(x=-34;x<34;x++){var q=x*x/1156+(y+6)*(y+6)/110;if(q<1)pu(x,y,T(E.glut,.72-q*.6+(rau(x/4+40,y/3+40,3)-.5)*.6,x+50,y+50))}br(-32,2,20,-10,8,H.C.rinde,.24,4,RU);br(30,3,-14,-12,8,H.C.rinde,.28,5,RU);
  se(-38,-116,-36,-72,0,3);se(38,-116,36,-72,0,3);
  for(y=-76;y<-14;y++){var t=(y+76)/62,w=46*sqrt(max(0,1-Math.pow(max(0,t-.12)/.9,2.6)));for(x=-w;x<w;x++)pu(x,y,T(E.kupfer,.62-x/50*.3-t*.24+(x<-w*.4&&x>-w*.62?.2:0)+(rau(x/7+60,y/6+90,d.k)-.5)*.24-(t>.78?.2:0),x+60,y+90))}
  for(y=-10;y<=10;y++)for(x=-48;x<=48;x++){q=x*x/2304+y*y/100;if(q<=1)pu(x,-76+y,q>.84?E.kupfer[y<0?3:6]:T(E.milch,.6+(rau(x/9+60,y/3+60,5)-.5)*.6-(y<-5?.3:0),x+60,y+60))}
  br(12,-76,34,-136,5,HO,.68,6,RU);for(i=0;i<4;i++)hufD(-34+i*21,-66+(i&1)*4,1.6,.5);
  for(i=0;i<7;i++){fels(-50+i*17,2+(i%2)*3,10,8,d.k+i+20,.52)}tafel(0,-24,84,[H.t('kessel')],d.k%30,.02);
  // Holz, angeknabbert
  for(i=0;i<5;i++){br(82+(i%3)*15,-6-(i/3|0)*13,92+(i%3)*15,-9-(i/3|0)*13,13,H.C.rinde,.42,i,RU);kl(82+(i%3)*15,-6-(i/3|0)*13,7,6.5,HO,{v:.72,rau:.05,k:i});for(var a=0;a<TAU;a+=.2)du(82+(i%3)*15+cos(a)*4,-6-(i/3|0)*13+sin(a)*3.6,.7)}biss(120,-13,7,0,1)},
 // König des Hügels
 block:function(d){fels(26,-14,30,20,d.k+3,.46);fels(-4,-32,38,36,d.k);fels(-34,-9,18,14,d.k+7,.56);fels(4,-64,24,17,d.k+9,.62);var i;for(i=0;i<8;i++)hufD(-28+i*7+(i&1)*5,-14-i*8,1.7,.5);kot(-20,-66,6,1);
  // Krone, ein Zacken fehlt
  for(i=-14;i<=14;i++)for(var y=0;y<7+(i>8?0:max(0,9-abs((i+42)%9-4)*2.4));y++)pu(8+i,-78-y,T(BZ,.66-i*.02-(y===6?.24:0),i+20,y+20));[-10,-1].forEach(function(x){kl(7+x,-79,2,2,H.C.rot,{v:.7,rau:0})});
  br(-50,4,-50,-34,5,HO,.5,1);tafel(-50,-62,72,[H.t('koenig1'),H.t('koenig2')],d.k%30,-.04)},
 // Spiegel mit Rivale darin: zwei Hornabdrücke
 spiegel:function(d){var x,y,i;balken(-36,4,-30,-84,8,.52,1);balken(36,4,30,-84,8,.42,2);br(-44,2,44,1,8,HF.holz,.56,3,RU);
  for(y=-36;y<=36;y++)for(x=-29;x<=29;x++){var q=x*x/841+y*y/1296;if(q>1)continue;var v=.68-(x+y)*.006+(abs(x+y*.7+6)<6||abs(x+y*.7-10)<2?.2:0);pu(x,-62+y,q>.8?T(BZ,.42-(x+y)*.008,x+40,y+40):T(EI,v,x+40,y+40))}
  [[-8,-78],[9,-58]].forEach(function(p,k){kl(p[0],p[1],6,7,EI,{v:.34,rau:.1,k:k});for(i=0;i<7;i++){var a=i*.9+k*.4;for(var r=4;r<13+hs(i,k,3)*14;r+=.7){var X=p[0]+cos(a+sin(r*.6)*.12)*r,Y=p[1]+sin(a+sin(r*.6)*.12)*r;if(hyp(X/26,(Y+62)/33)<1){pu(X,Y,EI[1]);pu(X+1,Y,EI[7])}}}});
  tafel(0,-26,82,[H.t('spiegel1'),H.t('spiegel2')],d.k%30,.03);for(i=0;i<7;i++)br(-34+i*11,8-hs(i,1,2)*5,-30+i*11,5-hs(i,1,2)*5,3,EI,.7,i)},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.46);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56);hufD(-12*g,-42*g,1.7,.5);hufD(4*g,-34*g,1.7,.5);kot(-6*g,-55*g,4,d.k)},
 busch:busch,
 kahl:function(d){var i,h=62+hs(d.k,1,1)*34;for(i=0;i<3;i++)balken((i-1)*7,-8,(i-1)*19,3,8,.44,i);ast(0,-h,-.42+zf(d.k,2,2)*.7,h*(.5+hs(d.k,4,2)*.2),11,d.k%53+2,.34,1);ast(0,-h,.44+zf(d.k,3,2)*.7,h*(.46+hs(d.k,5,2)*.2),10,d.k%47+5,.3,1);br(0,2,0,-h-2,18,H.C.rinde,.5,d.k,RU);br(0,-8,0,-h*.8,11,H.C.bleich,.58,d.k,RU);nagespur(0,-10,14,h*.7,d.k);for(i=0;i<4;i++)hufD(-2+(i&1)*5,-12-i*13,1.4,.5)}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 kreide1:[1322,246,130,40,function(){tafel(0,-22,104,[H.t('sicher1')],3,.02);br(-46,-10,46,-15,3,H.C.rot,.55,1,{zack:7})},1],
 kreide2:[1352,186,110,40,function(){tafel(0,-22,82,[H.t('sicher2')],5,-.03);br(-36,-15,35,-10,3,H.C.rot,.55,2,{zack:7})},1],
 kreide3:[1300,124,100,40,function(){tafel(0,-22,72,[H.t('sicher3')],8,.03);kot(0,-23,4,2)},1],
 hochstuhl:[800,132,90,70,function(){br(-10,0,-9,-18,4,HO,.6,1);br(10,0,9,-18,4,HO,.5,2);br(-14,-18,14,-19,6,HO,.7,3);br(-10,-20,-11,-44,4,HO,.6,4);br(9,-20,10,-44,4,HO,.55,5);br(-14,-40,14,-41,7,HO,.66,6);kot(0,-20,3,1);tafel(0,-64,100,[H.t('stern')],4,.02)},1],
 hochhose:[366,142,70,34,function(){tuch(0,-26,24,26,E.blau,4,'hose');biss(10,-4,8,0,1);glocke(-24,-10,1)},1],
 hochkaese:[1772,186,60,30,function(){kaese(0,0,13,9,2,1);kot(20,0,4,2);br(-26,0,-16,-3,4,KN,.7,1,RU)},1],
 treppe:[1462,378,110,150,function(){br(-26,0,26,0,30,HO,.5,1,{nagel:[4,46]});br(-22,-23,22,-24,18,HO,.6,2,{nagel:[4,38]});eimer(0,-32,1.1,0);br(-12,-56,13,-57,6,HO,.7,4);br(-9,-58,-9,-66,4,HO,.5,5);br(9,-58,9,-66,4,HO,.5,6);kaese(0,-68,12,9,1);for(var i=0;i<4;i++)hufD((i&1)*9-4,-6-i*16,1.6,.5);kot(0,-78,2,1);tafel(0,-124,108,[H.t('treppe1'),H.t('treppe2')],6,.04);br(0,-80,0,-98,4,HO,.5,7)},1],
 steckbrief:[730,378,70,100,function(){br(0,2,0,-50,6,HO,.5,1);H.kasten(-32,-86,64,52,KN[5]);ka(-32,-86,64,2,KN[6]);H.wort(H.t('hosen1'),0,-86,1,H.C.rot[2]);H.wort(H.t('hosen2'),0,-48,1,HO[1]);ka(-9,-71,18,6,E.blau[2]);ka(-9,-66,7,14,E.blau[3]);ka(3,-66,6,7,E.blau[2]);biss(33,-68,11,0,1)},1],
 buendel:[1556,1240,150,80,function(){rad(0,0,25,3);
  // geflohen, mit Stock und Bündel
  br(18,-4,46,-52,4,HO,.66,1,RU);kl(48,-46,11,10,H.C.rot,{v:.56,rau:.08});[[42,-50],[49,-44],[44,-41],[51,-51]].forEach(function(p){ka(p[0],p[1],2,2,E.milch[3])});ka(43,-58,6,4,H.C.rot[4]);br(-40,3,-40,-44,4,HO,.5,2);tafel(-40,-58,76,[H.t('nicht')],5,-.05)},1],
 wegweiser:[248,664,110,110,function(){br(0,2,1,-92,7,HF.holz,.54,1,RU);[['weg1',-90,-6],['weg2',-66,7],['weg3',-42,-3]].forEach(function(q,i){br(q[2]-26,q[1]+8,q[2]+26,q[1]+8,16,H.C.bleich,.7,i,{zack:2});H.wort(H.t(q[0]),q[2]-8,q[1]-1,1,HO[0]);for(var j=0;j<6;j++)ka(q[2]+16-j,q[1]+4+j,2*j+1,1,H.C.rot[2]);ka(q[2]+15,q[1]+9,3,5,H.C.rot[2])});kot(1,-93,3,1)},1],
 vogelscheuche:[1890,1236,130,130,function(){br(0,3,1,-104,7,HF.holz,.54,1,RU);br(-36,-78,38,-82,6,HF.holz,.6,2,RU);br(-34,-80,-20,-62,9,E.braun,.5,3,{zack:7});biss(-22,-60,6,0,1);for(var i=0;i<9;i++)br(30+i,-80,32+i*2,-72+hs(i,1,3)*9,2,E.heu,.7,i);kl(1,-110,9,3,H.C.stroh,{v:.5,rau:.3});ka(-3,-107,8,4,H.C.stroh[2]);ka(12,-9,8,9,LE[3]);ka(12,-3,14,5,LE[2]);hufD(1,-60,1.5,.5);hufD(1,-36,1.5,.5);tafel(0,-52,84,[H.t('vogel1'),H.t('vogel2')],8,.05)},1],
 friseur:[1826,792,110,80,function(){br(0,3,0,-18,24,H.C.rinde,.46,1,RU);kl(0,-18,12,5,HO,{v:.76,rau:.04});br(-3,-20,10,-30,3,EI,.7,1);br(8,-20,-2,-31,3,EI,.6,2);for(var i=0;i<4;i++)for(var j=0;j<13;j++)for(var x=-(5-j*.38);x<5-j*.38;x++)pu(24+i*13+x+sin(j/4)*1.5,-12+j,T([E.weiss,E.braun,E.grau,H.C.rot][i],.6+zf(x+9|0,j>>1,i)*.5,x+20,j));br(18,-14,70,-15,3,HO,.6,3);br(18,2,18,-14,3,HO,.5,4);br(70,2,70,-14,3,HO,.5,5);br(-24,2,-24,-34,5,HO,.5,6);tafel(-6,-60,100,[H.t('bart1'),H.t('bart2')],3,-.03)}],
 garten:[1776,1290,150,70,function(){for(var i=0;i<9;i++)if(i!==4&&i!==5)br(-52+i*13,2,-52+i*13,-19-hs(i,1,1)*4,5,HF.brett,.6,i,{spitz:5});br(-56,-10,-6,-11,3,HO,.5,1);br(26,-10,56,-11,3,HO,.5,2);kl(0,4,44,5,FA.erde,{v:.22,rau:.2});for(i=0;i<7;i++){ka(-36+i*12,-2,3,4,FA.gras[3]);ka(-35+i*12,-3,1,2,FA.gras[6])}br(0,2,0,-24,5,HO,.5,3);tafel(0,-52,112,[H.t('garten1'),H.t('garten2')],7,.03)},1],
 kohl:[1076,574,90,60,function(){kl(0,-5,7,6,FA.gras,{v:.7,rau:.3});ka(-1,-11,3,5,FA.gras[6]);for(var i=-18;i<=18;i+=6){var h=30-i*i/36;ka(i,-h,2,h+2,EI[i<0?5:4]);ka(i+1,-h,1,h+2,EI[2])}for(i=-19;i<=19;i++){pu(i,-31+i*i/36,EI[6]);pu(i,-30+i*i/36,EI[3])}ka(-20,1,41,3,EI[4]);kl(30,1,12,4,FA.erde,{v:.3});kl(30,0,7,3,E.dunkel,{v:.3,rau:0});tafel(0,-50,60,[H.t('kohl')],2,-.03)}],
 oliven:[1186,1124,90,64,function(){kl(0,-6,19,8,HO,{v:.56,rau:0});kl(0,-11,17,4,HO,{v:.14,rau:0});for(var i=0;i<16;i++){var a=zf(i,1,5)*28,b=-13+zf(i,2,5)*6;ka(a,b-2,4,4,E.kot[1+i%2]);pu(a+1,b-2,E.kot[4])}br(17,-9,27,-20,2,HO,.7,1);br(-26,2,-26,-28,4,HO,.5,2);tafel(-10,-58,78,[H.t('oliven1'),H.t('oliven2')],9,.04)},1],
 tor:[700,1292,130,80,function(){br(-44,4,-43,-58,10,HF.holz,.54,1,RU);br(44,4,43,-58,10,HF.holz,.46,2,RU);for(var i=0;i<4;i++)br(-38,-8-i*13,38,-9-i*13,7,HF.brett,.62-i*.02,i,{nagel:[5,68]});br(-36,-8,36,-48,6,HF.holz,.5,3);ka(33,-34,13,11,BZ[4]);ka(33,-34,13,2,BZ[6]);ka(38,-30,2,4,E.dunkel[0]);tafel(-2,-42,86,[H.t('tor')],4,0)},1],
 eckig:[1494,1108,110,70,function(){for(var y=-24;y<2;y++)for(var x=-20;x<20;x++)pu(x,y,T(E.kaese,y<-15?.8:.52-x*.004+(rau(x/4+60,y/4+60,2)-.5)*.2,x+40,y+40));kl(-8,-6,3,3,E.kaese,{v:.16,rau:0});kl(6,-9,2,2,E.kaese,{v:.16,rau:0});kl(11,-3,3,2,E.kaese,{v:.16,rau:0});br(-30,3,-30,-28,4,HO,.5,1);tafel(-4,-54,96,[H.t('eckig1'),H.t('eckig2')],5,.03)}],
 leiter:[112,370,80,170,function(){br(-15,2,-8,-150,6,HF.brett,.6,1);br(15,2,13,-150,6,HF.brett,.5,2);for(var i=0;i<9;i++)if(i>6)br(-10,-14-i*16,13,-15-i*16,5,HO,.66,i);else{br(-14+i*.8,-14-i*16,-7+i*.8,-14-i*16,5,HO,.7,i,{zack:4});br(9,-14-i*16,15,-14-i*16,5,HO,.6,i+9,{zack:4})}},1],
 strick:[566,674,90,40,function(){br(-22,3,-21,-22,7,HF.holz,.56,1,RU);se(-20,-15,16,0,7,3);for(var i=0;i<6;i++)br(16,0,22+hs(i,1,2)*7,-5+i*2,1.6,H.C.seil,.8,i)}],
 halsband:[848,654,60,26,function(){for(var a=.7;a<5.8;a+=.05)ka(cos(a)*14,-7+sin(a)*6,3,4,LE[a>3?4:3]);glocke(-3,-8,1.3);for(a=0;a<4;a++)ka(12+a*2,-12+a*4,3,2,LE[1])}],
 buch:[1006,640,70,30,function(){br(-22,-4,0,-3,17,KN,.76,1);br(1,-3,23,-5,17,KN,.7,2);br(-23,5,23,5,3,LE,.5,3);H.wort(H.t('buch'),-1,-19,1,HO[1]);for(var i=0;i<4;i++){ka(-19,-5+i*3,14,1,KN[2]);if(i<2)ka(4,-5+i*3,9,1,KN[2])}biss(22,-3,10,0,1);biss(12,6,7,0,2)}],
 hut:[770,566,60,24,function(){kl(0,-3,20,6,H.C.stroh,{v:.6,rau:.05});kl(-1,-9,10,8,H.C.stroh,{v:.66,rau:.04,unten:-4});ka(-10,-7,19,3,H.C.rot[2]);biss(17,-2,9,0,1);biss(-4,-17,5,0,2)}],
 besen:[1622,620,80,20,function(){br(-30,-2,16,-7,4,HO,.66,1,RU);br(16,-7,24,-8,8,E.heu,.4,2,{zack:5});for(var i=0;i<4;i++)br(22,-11+i*2,26+hs(i,1,1)*5,-12+i*3,1.6,E.heu,.7,i)}],
 kippeimer:[1336,696,60,36,function(){for(var x=0;x<24;x++){var m=9+x*.13;for(var y=-m;y<=m;y++)pu(-12+x,-10+y,T(x%17<3?EI:HO,.6-y/m*.26-((y+40|0)%6===0?.1:0),x+40,y+40))}for(y=-12;y<=12;y++)for(x=-5;x<=5;x++)if(x*x/25+y*y/144<1)pu(12+x,-10+y,x*x/25+y*y/144>.7?HO[6]:E.dunkel[2]);ka(12,0,14,3,E.milch[3]);kl(-4,-16,5,4,HO,{v:.14,rau:.2})}],
 schaufel:[1450,790,80,24,function(){br(-32,-2,4,-7,4,HO,.62,1,RU);br(4,-8,28,-10,17,EI,.56,2);biss(30,-11,8,0,1)}],
 sandale:[1000,872,50,16,function(){br(-13,-3,13,-5,9,LE,.6,1);se(-6,-7,2,-7,-6,2,LE);biss(14,-4,6,0,1)}],
 horn:[1290,1284,60,30,function(){for(var t=0;t<1;t+=.012){var a=-2.6+t*2.6,r=15,w=6*(1-t)+1;kl(cos(a)*r,-8+sin(a)*r*.8,w,w,H.C.stein,{v:.6-(floor(t*16)&1)*.16,rau:0})}for(t=0;t<3;t++)ka(-15+t*3,-7+t,2,3,H.C.rot[2])}],
 kanne:[250,1262,60,54,function(){krug(-8,0,24,38,2,0);krug(16,3,18,26,1,1);hufD(-9,-16,1.6,.5);ka(-14,-42,14,4,H.C.rot[3])}],
 falle:[1560,846,70,24,function(){for(var a=0;a<TAU;a+=.04)ka(cos(a)*22,-6+sin(a)*8,3,3,EI[a>3?5:3]);for(a=0;a<TAU;a+=.5)br(cos(a)*21,-6+sin(a)*7,cos(a)*17,-13+sin(a)*6,3,EI,.7,1);kaese(0,-3,8,6,2,1);}],
 vertrag:[930,700,50,28,function(){for(var y=0;y<24;y++)for(var x=0;x<24;x++)pu(-12+x+y*.12,-24+y,KN[5+((x+y)%9===0?0:x>2?1:0)]);for(y=0;y<4;y++)ka(-7+y,-19+y*4,14-(y%2)*4,1,HO[2]);kl(6,-4,3,3,H.C.rot,{v:.5,rau:.1});biss(-10,-3,8,0,1)}],
 zahn:[1930,560,60,26,function(){fels(0,-8,20,13,3);for(var i=0;i<6;i++)ka(-10+i*4,-15+(i%2),3,5,E.dunkel[3]);ka(16,-3,4,5,KN[6]);ka(17,2,2,2,KN[4])}],
 kamm:[508,868,50,14,function(){br(-13,-8,13,-8,5,H.C.stein,.7,1);for(var i=0;i<8;i++)if(i!==3&&i!==4)ka(-12+i*3,-6,2,7,H.C.stein[6]);for(i=0;i<9;i++)pu(-10+i*3,1-(i&1),E.weiss[5])}],
 sack:[1200,728,60,44,function(){kl(0,-14,17,15,H.C.seil,{v:.62,rau:.08});se(-6,-28,7,-29,0,3);biss(14,-6,8,0,1);for(var i=0;i<14;i++)ka(12+hs(i,1,1)*22,-1+hs(i,2,1)*5,2,2,E.heu[4+(i&1)])}],
 fahne:[1946,470,70,110,function(){br(0,2,1,-88,5,HO,.6,1,RU);for(var y=0;y<26;y++)for(var x=0;x<36;x++)pu(4+x,-86+y+sin(x/6)*2,T(E.leinen,.72+sin(x/6)*.12,x,y));biss(38,-64,12,0,1);biss(24,-58,8,0,2);biss(40,-84,7,0,3)}]};
function kram(b){szene(b);var L=[],n=0;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1],hoch=y<340;if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(k==='kippeimer'&&!S.milch)continue;if(S.w>1&&!hoch&&S.R.nass(x,y)>-30)continue;if(S.weg&&!hoch&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(y>400&&S.L.some(function(o){return hyp(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]&&k!=='kippeimer'){x+=round((hs(n,S.s,61)-.5)*30);y+=round((hs(n,S.s,62)-.5)*14)}
  // was oben liegt, liegt auf seinem Pfad
  var st={hochstuhl:5,hochhose:2,hochkaese:11}[k];if(st)y=round(steig(x,STEIG[st]))+6;
  (function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>40?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Felsen am unteren Rand, so tief läuft niemand: gleich ins Bild gemalt
 if(S.w!==3)[90,440,1330,1690,1990].forEach(function(x,i){x+=round(zf(i,S.s,70)*110);if(S.w===2&&i===4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(280,130,140,110,function(){var r=(i===2?26:40)+hs(i,S.s,71)*14;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.34);fels(-r*.2,-r*.4,r*1.05,r*.9,i+40+S.s,.42);hufD(-10,-r*.9,1.8,.55);hufD(6,-r*.8,1.8,.55);kot(-8,-r*1.18,4,i);if(i%2){H.C&&ast(-r-22,4,-.2,26,5,i*9+3,.3,3);ast(-r-16,4,.3,22,4,i*9+5,.3,3)}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute, je höchstens 108 × 74 ──
function haufen(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
// Regal: oben Laibe, unten Milchkrüge; leer bleibt ein umgekippter Krug und ein Rand Rinde
function regal(g,f){haufen(g,function(){var i;br(-46,6,-45,-66,7,HF.holz,.54,1,RU);br(46,6,45,-66,7,HF.holz,.44,2,RU);for(var y=-60;y<2;y++)for(var x=-41;x<42;x++)pu(x,y,T(E.dunkel,.5+(hs(x>>1,y>>1,3)-.5)*.2,x+60,y+80));br(-50,-34,50,-34,6,HO,.64,3);br(-50,3,50,3,7,HO,.6,4);
 if(f===2){[-29,0,29].forEach(function(x,i){kaese(x,-39,14,10,i)});[-15,15].forEach(function(x,i){kaese(x,-53,14,9,i+1)});for(i=0;i<4;i++)krug(-31+i*20,0,18,27,i,1);krug(-38,8,19,27,1,1);krug(39,8,20,28,2,1)}
 else if(f===1){kaese(-27,-39,14,10,0);kaese(2,-39,14,10,1,1);krug(-28,0,18,27,0,1);krug(12,0,18,27,1,1);krug(39,8,20,28,2,1)}
 else{ka(-30,-39,17,3,E.rinde[3]);ka(-26,-41,8,2,E.kaese[4]);for(i=0;i<5;i++)ka(2+i*7,-38+(i&1),2,2,E.kaese[4]);for(x=0;x<22;x++){var m=(x<6?4:9)-(x>17?(x-17)*1:0);for(y=-m;y<=m;y++)pu(-12+x,-7+y,T(E.ton,.6-y/m*.26,x+40,y+40))}kl(-12,-7,2,4,E.dunkel,{v:.3,rau:0});kl(-20,3,8,2,E.milch,{v:.7,rau:.1})}
 br(-49,-66,49,-67,6,HF.holz,.66,5,RU)})}
// Häute im Rahmen: eine gespannt; voll hängt links und rechts noch eine über der Stange und ein Bündel liegt davor
function haeute(g,f){haufen(g,function(){var i,s;br(-44,7,-40,-68,6,HF.holz,.56,1,RU);br(44,7,40,-68,6,HF.holz,.46,2,RU);
 if(f){haut(0,-60,46,56,E.braun,E.weiss,4);for(s=-1;s<2;s+=2)for(i=0;i<2;i++)se(s*40,-52+i*42,s*26,-50+i*38,0,2)}
 else for(i=0;i<6;i++)se(-32+i*13,-62,-33+i*13+zf(i,1,1)*5,-44+hs(i,2,1)*12,0,2);
 br(-50,-64,50,-65,6,HF.holz,.64,3,RU);br(-48,-3,48,-4,5,HF.holz,.5,4,RU);
 function ueber(x,w,r,l){for(var j=0;j<l;j++)for(var X=-w;X<w;X++){if(j>l-5-hs(X>>2,w,3)*7||j>l-13&&abs(X)<w*.3)continue;pu(x+X,-68+j,T(r,(j<6?.78:.6)-X/w*.16-j/l*.14+(rau((x+X)/1.7+80,j/6+60,l)-.5)*.5-(abs(X)>w-2?.3:0),X+60,j+60))}}
 function buendel(x,y,r,k){for(var j=0;j<11;j++)for(var X=-20;X<20;X++){if(abs(X)>20-abs(j-5)*.7)continue;pu(x+X,y-j,T(r,.4+j*.035+(j===5?-.22:0)+(rau((x+X)/2+80,j/2+60,k)-.5)*.4,X+60,j+60))}ka(x-3,y-11,3,11,H.C.seil[4]);ka(x,y-11,1,11,H.C.seil[1])}
 if(f===2){ueber(-36,11,E.grau,48);ueber(36,11,E.leinen,44);buendel(-19,9,E.leinen,1);buendel(21,9,E.braun,2);buendel(1,-1,E.grau,3)}else if(f===1)buendel(12,8,E.leinen,1);else for(i=0;i<7;i++)ka(-20+i*7,5-(i%3),3,1,E.weiss[4])})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],kd=S.D[1],hd=S.D[2],bd=S.D[4],pr=S.L[1],ke=S.L[4];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Steinchen kullern vom Pfad: Dort oben läuft gerade jemand
 [[846,steig(846,STEIG[4])+8,96]].forEach(function(p,k){teil(p[0],p[1],44,p[2],22,0,8,9,3.1+k*2.3,false,function(i){if(!i)return;for(var j=0;j<4;j++){var t=i/8-j*.09;if(t<=0)continue;var y=t*t*p[2]*1.1,x=(j-1.5)*4+sin(t*9+j)*5;ka(x,y,j%2?3:4,3,FA.fels[5]);ka(x,y+2,j%2?3:4,1,FA.fels[2])}for(j=0;j<5;j++)if(hs(i,j,k)<.6)pu(zf(i,j,k+3)*20,hs(i,j,4)*i*9,FA.pfad[6])})});
 // Dachstroh rutscht
 teil(kd.x-70,kd.y-124,60,124,30,0,8,7,4.2,false,function(i){if(!i)return;for(var j=0;j<6;j++){var t=i/8-j*.05;if(t>0)br(zf(j,1,1)*26+sin(t*8+j)*6,t*108,zf(j,1,1)*26+sin(t*8+j)*6+7,t*108+cos(t*9+j)*5,2,HF.dach,.75,j)}});
 // Glöckchen am Baum: Der Wind war es. Es ist windstill
 [[bd.x-88,bd.y-184,1.6]].forEach(function(p,k){teil(p[0],p[1],36,40,18,4,8,8,k*1.3+.7,false,function(i){var w=sin(i/8*TAU)*.5;se(0,-3,sin(w)*12,10,0,2);glocke(sin(w)*14,10,p[2])},1)});
 // Laterne in der Höhle
 teil(hd.x,hd.y-176,44,46,22,6,8,5,0,true,function(i){var w=sin(i/8*TAU)*.3;se(0,-4,sin(w)*14,10,0,2);laterne(sin(w)*18,cos(w)*14+3,1)});
 if(!S.R.nass||S.w<2||S.R.nass(pr.x,pr.y)<0)teil(pr.x-42,pr.y-27,8,18,4,0,6,8,.5,false,function(i){ka(-1,0,2,1+min(i,3),E.milch[3]);if(i>2)ka(-1,(i-2)*4,2,4,E.milch[4])});
 // Dampf über dem Kessel
 teil(ke.x,ke.y-82,56,76,28,74,8,5,0,false,function(i){for(var j=0;j<4;j++){var q=(j+i/8)/4,r=5+q*13,cx=sin(q*5)*7,cy=-q*58;for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++)if((X*X+Y*Y)/(r*r)<1+(rau((X+cx)/4+40,(Y+cy)/4+40,j)-.5)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,3)>.3+q*.75)pu(cx+X,cy+Y,E.milch[Y>r*.2?2:4])}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'goat-pen',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);FA=FASS[b.fassung]||FASS.gruen;HF=H.FASSUNG[b.fassung]||H.FASSUNG.gruen;TR=FA===FASS.trocken;KT=FA===FASS.kalt;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||KT&&d.typ==='kahl'?5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'goat-milk',x:800,y:1034,r:36,male:function(g,f,h){bereit(h);regal(g,f)}},{w:'goat-hide',x:938,y:1040,r:34,male:function(g,f,h){bereit(h);haeute(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,pr=S.L[1],ke=S.L[4],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:972,y:240,r:230,farbe:f,kraft:k},{x:642,y:300,r:130,farbe:f,kraft:k*.8},{x:pr.x-66,y:pr.y-90,r:300,farbe:f,kraft:k},{x:ke.x,y:ke.y-10,r:190,farbe:[1,.36,.08],kraft:k}]}:{}}
});
function bereit(h){an(h||H);if(!FA){var b=S&&JSON.parse(S.k)[2]||'gruen';FA=FASS[b]||FASS.gruen;HF=H.FASSUNG[b]||H.FASSUNG.gruen}}
})(typeof self!=='undefined'?self:globalThis);
