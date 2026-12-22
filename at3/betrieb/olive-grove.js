// WAS DIE DATEI TUT: Kampfbild „Olive Grove“ (RZ36, RAUBZUG_FAHRPLAN.md): Bäume, älter als das Reich, und weniger bestechlich. Vorlage ist iron-mine.js (RZ11).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
//  oben: Hang aus vier Trockenmauern (wand), auf jeder Stufe eine Reihe Oliven (hain). Davor: Baum im Urlaub, Presshaus, Richterbaum, hängende Geschworene, Tafel, der Alte
//  Arbeitsweg: Bäume → Netze → Göpelmühle → Körbe und Krüge → Karren. Netze, Oliven und Silberlaub am Boden verraten den Betrieb auch in der Mitte. Die Rutschspur endet am Baum mit neun Siegen
//  Baum: stamm() dreht Stränge um die Achse, laub() setzt Blatt für Blatt (hell oben links), krone() stapelt Ballen von hinten nach vorn. Kleinkram: KLEIN, rund drei Viertel liegen je Hain da (Seed)
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,FA,HF,TR,KT,pu,ka,kl,br,se,du,HO,KN,EI,LE,BZ,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,min=Math.min,max=Math.max,floor=Math.floor,round=Math.round,hyp=Math.hypot;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 ton:F('4a2115 6b3220 8c452b aa5b39 c4754d d99468 e9b48c'),hellton:F('5a4430 7d6244 9e805c bd9d75 d5b98f e8d2ac f5e8cb'),
 oel:F('3f3107 63500f 89741b ad962a cdb63f e5d36c f7edb4'),oliv:F('110c13 21171f 34232f 4b3645 685061 8d7886'),gruenol:F('28320f 3d4c17 5a6d23 7b8b36 a0ad56 c4cd84'),
 brei:F('190f16 2d1b28 432b3b 5d4152 7b5d6c'),netz:F('6b5936 927d50 b7a270 d6c591 eee2b9'),locken:F('847d6e aaa291 cbc3b1 e4dece f8f5ec'),
 rinde:F('1b1510 30261d 483b2e 63533f 80705a 9d8d76 b9ab93 d3c8b2'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),
 wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('5a140a 9c2a10 d8541a f59a2e fdd462 fff3bf'),leinen:F('75695a 988b78 b8ac97 d3c9b5 e8e0cf f7f3e8'),zyp:F('121a10 1c2918 293a22 394d2e 4b613b 61784d 7d9266')};
var FASS={
 gruen:{fels:F('2b2c29 42443e 5c5f56 777a6f 929488 abada0 c4c5b8 dbdacd'),erde:F('382116 4b2f20 60402c 74523c 87654c 9d7a60 b4937a ccaf98'),gras:F('24330f 35491a 486024 5e782f 768f3e 90a755 afc178'),pfad:F('4d3a28 644e38 7b6348 92785a a88e6e bda486 d0ba9e e2d1ba'),laub:F('1a281a 2f4029 465a3b 5f754f 7b9169 9aab87 bac7a6 dce3cb'),fern:['7f9f9c','64857d','4c6a5b']},
 trocken:{fels:F('3f362b 5f5344 7e705d 9d8e78 b8aa93 cfc3ad e1d7c4 f0e9da'),erde:F('45241a 5b3223 74432e 89543c 9c674b af7c5e c39575 d7b498'),gras:F('4a4320 615930 7b7242 958b57 aea36f c6bc8c dcd4ad'),pfad:F('704a30 895f42 a07554 b48b69 c5a080 d5b598 e3cab1 f0decb'),laub:F('22291f 384130 505c45 6b795c 889575 a5af90 c4cab0 e4e7d3'),fern:['b7ab93','96957c','747c64']},
 kalt:{fels:F('222830 363f4a 4e5965 687480 838f9a 9daab3 b8c3ca d3dbdf'),erde:F('32251f 463630 5c4840 725b52 876f65 9c857a b19c92 c7b6ad'),gras:F('3b4439 4d584a 616c5b 76816e 8c9682 a4ac98 bfc5b3'),pfad:F('474039 5b534b 6f665d 837a70 978e84 aba299 bfb8af d3cec7'),laub:F('1c2726 2d3a39 41504e 586865 72827e 8f9d98 afbab5 d0d8d3'),fern:['a3b2c4','8595a9','64748a']}};
function an(h){H=h;hs=h.hs;rau=h.rau;pu=h.punkt;ka=h.kasten;kl=h.klumpen;br=function(a,b,c,d,w,r,v,k,o){H.brett(a,b,c,d,w,Object.assign({r:r,v:v,k:k|0},o))};se=h.seil;du=h.dunkel;var C=h.C;HO=C.holz;KN=C.knochen;EI=C.eisen;LE=C.leder;BZ=C.bronze}
function zf(a,b,c){return hs(a,b,c)-.5}
function glatt(P,n){var R=[],i,j;for(i=0;i<P.length-1;i++){var a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(j=0;j<n;j++){var t=j/n,u=t*t,v=u*t;R.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*u+(3*b[0]-a[0]-3*c[0]+d[0])*v),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*u+(3*b[1]-a[1]-3*c[1]+d[1])*v)])}}R.push(P[P.length-1]);return R}

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(36),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'netzbaum',x:w===4?j(560,10):j(440,14),y:j(598,8),r:44,mb:380,mh:380},
  {typ:'goepel',x:j(606,8),y:j(1066,8),r:54,mb:330,mh:190},
  {typ:'klage',x:j(866,10),y:j(502,6),r:42,mb:260,mh:220},
  {typ:'dolium',x:j(1190,10),y:j(500,8),r:40,mb:260,mh:240},
  {typ:'kruege',x:w===4?j(392,6):j(346,12),y:w===3?j(1010,8):j(1120,12),r:48,mb:300,mh:220},
  {typ:'sieger',x:j(1700,16),y:j(930,8),r:42,mb:360,mh:360},
  {typ:'spross',x:j(330,18),y:j(918,8),r:34,mb:240,mh:240}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'urlaub',x:j(214,8),y:374,mb:360,mh:380},{typ:'haus',x:552,y:372,mb:440,mh:380},{typ:'richter',x:912,y:376,mb:460,mh:440},{typ:'jury',x:1230,y:372,mb:320,mh:380},{typ:'tafel',x:1480,y:372,mb:300,mh:370},{typ:'ahn',x:1816,y:384,mb:560,mh:440}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=560+z()*50,n=0;y<(w===3?1180:1370);y+=150+z()*70,n++)D.push({typ:['oliv','agave','oliv','zypresse','fels'][(n+i*2+(z()*2|0))%5],x:round(i?2070-z()*80:10+z()*80),y:round(y),mb:360,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 S={k:k,s:s,R:R,w:w,L:L,D:D,weg:b.strasse?R.wegY:null};
 var g=S.L[1];S.WEGE=[[[552,376],[500,470],[560,640],[640,820],[640,1000]],[[640,1100],[800,1110],[1000,1185]],[[912,380],[960,520],[900,760],[860,960],[840,1090]],[[1816,392],[1620,600],[1500,840],[1230,1060],[1000,1185]],[[-20,690],[320,760],[700,800],[1240,800],[1660,740],[2100,800]],[[214,380],[190,600],[230,820],[190,1080],[330,1290]]].map(function(P,i){var q=glatt(P,7);q.b=[30,38,22,24,17,17][i];return q});
 // Netze: Mitte, halbe Größe, Drehung
 S.NETZ=[[L[0].x+16,L[0].y+22,150,46,-.04],[1290,866,118,40,.1],[1010,668,96,34,-.12],[1540,1216,140,44,.05],[760,1300,130,36,-.05],[300,790,92,30,.08],[1830,1080,110,36,-.1]];
 S.RUTSCH=glatt([[1452,772],[1530,792],[1590,846],[1640,880],[L[5].x-34,L[5].y+4]],14);return S}
function fuss(x){return 346+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// vier Mauern: Fußlinie und Höhe von oben nach unten
var MH=[18,25,33,46],MF=[178,136,80,0];
function mf(x,i){return fuss(x)-MF[i]+(i<3?(rau(x/230,i,S.s+20)-.5)*30+sin(x/420+i*1.1+S.s%5)*7:0)}
function mo(x,i){return mf(x,i)-MH[i]-(rau(x/40,i,S.s+24)-.5)*7+(rau(x/64,i,S.s+25)>.79?MH[i]*.45:0)}
function gipfel(x){var u=(x-1000)/1200;return max(24,mf(x,0)-MH[0]-22-58*(1-u*u)*rau(x/260,4,S.s)-(rau(x/60,5,S.s)-.3)*16)}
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
// Trockenmauer: flache Steine in Lagen, die mit der Fußlinie laufen; f = Höhe über dem Fuß, h = Mauerhöhe dort
function wand(b){var s=S.s,st=bloecke(25,9.5,s+30,1500),A=[0,0,0,0],k1=kachel(256,4,s+40),kalt=!!b.schnee||KT;
 for(var x=0;x<B0;x++){var o=gipfel(x),M=[],i;for(i=0;i<4;i++)M.push(mo(x,i),mf(x,i));
  for(var y=floor(o);y<M[7];y++){var c=0,v,l1=k1.l[(y&255)*256+(x&255)],m=-1,ob=o;for(i=0;i<4;i++){if(y>=M[i*2]&&y<M[i*2+1])m=i;if(y>=M[i*2+1])ob=M[i*2+1]}
   if(m>=0){var h=M[m*2+1]-M[m*2],t=(y-M[m*2])/h;st(x+(rau(x/9,y/9,s)-.5)*5,(M[m*2+1]-y)*(1+(3-m)*.24)+m*230+40,A);v=.6+(A[3]-.5)*.36-A[1]*.14+A[2]*.26+l1*.2-t*.14;if(A[0]<.09)v-=.42;else if(A[0]<.17)v-=.12;if(y-M[m*2]<3)v+=.16;if(t>.86)v-=.1;
    var q=rau(x/15,y/13,s+60+m);if(kalt&&y-M[m*2]<4+rau(x/9,m,s)*4)c=T(E.schnee,.8-t*.5,x,y);else if(!kalt&&q>.72&&t<.7)c=T(FA.gras,.5+(hs(x,y>>1,4)-.5)*.5-t*.3,x,y);else c=T(FA.fels,v,x,y)}
   else{v=.5+l1*.3+(rau(x/50,y/12,s+7)-.5)*.2;if(ob>o&&y-ob<9)v-=.26*(1-(y-ob)/9);if(y-o<4)v+=.12;q=rau(x/34,y/8,s+61);c=kalt&&q>.4?T(E.schnee,.5+l1+(q-.4),x,y):q>.58?T(FA.gras,.42+(hs(x,y>>1,3)-.5)*.3+l1*.5,x,y):T(FA.erde,v,x,y)}
   P(x,y,c)}}}
// Olivenreihen auf den Stufen, nach vorn größer. Je Stufe vier Bäume gemalt, gespiegelt nichts: Das Licht kommt von links
function hain(g,b){[[0,.3,74],[1,.4,92],[2,.52,118],[3,.66,150]].forEach(function(r,n){var B=[0,1,2,3].map(function(i){return H.zeichnung(170,170,85,150,function(){olive(0,0,r[1],S.s+n*40+i*7+3,1)},{umriss:1,schnee:b.schnee||KT?3:0})});
  for(var x=20+hs(n,S.s,1)*60,i=0;x<B0;x+=r[2]*(.75+hs(i,n,S.s)*.55),i++){if(hs(i,n,S.s+5)<.1)continue;var y=n?mo(x,n)+3-hs(i,n,3)*4:gipfel(x)+9,q=B[floor(hs(i,n,S.s+9)*4)];g.drawImage(q.c,round(x)-q.ax,round(y)-q.ay)}})}

var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,W=S.WEGE;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var pf=-60;
  for(var n=0;n<W.length;n++){var q=W[n],d=1e9;for(k=1;k<q.length;k++){var p=q[k-1],r=q[k],dx=r[0]-p[0],dy=r[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;var ex=x-p[0]-dx*t,ey=(y-p[1]-dy*t)*1.25,e=ex*ex+ey*ey;if(e<d)d=e}d=sqrt(d);pf=max(pf,q.b*(.7+rau(x/60,y/50,s+n)*.7)-d)}
  [[S.L[1],120],[S.L[4],92],[S.L[2],70],[{x:552,y:400},130],[{x:922,y:420},110],[{x:940,y:1090},110]].forEach(function(e){pf=max(pf,e[1]*(.75+rau(x/50,y/40,s+20)*.4)-hyp(x-e[0].x,(y-e[0].y)*1.6))});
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
   else if(z[2]+fr*.1>.64+(z[0]>0?.07:0)){m=3;r=FA.fels;pl(x+a2*9,y*1.05,A);v=.5-A[1]*.09-A[2]*.13+(A[3]-.5)*.11+l1*.13+(a3-.5)*.05;if(A[0]<.04)v-=.2;else if(A[0]<.08&&A[2]<0)v+=.07;if(z[0]+fr*24>0)v+=.05}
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
// Netz auf dem Boden: Maschen über Falten, Saum aus Seil, Steine auf den Ecken, darin die Oliven
function netz(N,k){var c=cos(N[4]),d=sin(N[4]),x,y,i;for(y=-N[3]*1.4;y<=N[3]*1.4;y++)for(x=-N[2]*1.2;x<=N[2]*1.2;x++){var X=(x*c+y*d)/N[2],Y=(-x*d+y*c)/N[3],e=X*X*X*X+Y*Y*Y*Y,r=.86+(rau(x/26+20,y/12+20,k)-.5)*.5;if(e>r)continue;var px=N[0]+x,py=N[1]+y;if(mat(px,py)>4)continue;
  var f=rau(x/20+40,y/34+40,k+1),U=x+f*22,V=y*1.7+f*13,m=(((U+V)%9+9)%9<1.7)||(((U-V)%9+9)%9<1.7),sa=e>r-.1;if(sa)P(px,py,T(E.netz,.6+((x+y&3)<2?.14:-.12),px,py));else if(m)P(px,py,T(E.netz,.1+f*.8,px,py));else ton(px,py,.93-f*.12);MAT[(py|0)*B0+(px|0)]=8}
 for(i=0;i<N[2]*.75;i++){var q=hs(i,k,7)*TAU,w=sqrt(hs(i,k,8))*.8;if(i%3){q=hs(i%5,k,9)*TAU+zf(i,k,4)*.5;w=.45+zf(i,k,5)*.3}x=N[0]+cos(q)*w*N[2];y=N[1]+sin(q)*w*N[3];if(MAT[(y|0)*B0+(x|0)]===8)beere(x,y,i+k)}
 [[-.92,-.5],[.93,-.45],[-.9,.6],[.92,.62]].forEach(function(p,i){var a=p[0]*N[2],e=p[1]*N[3];x=N[0]+a*c-e*d;y=N[1]+a*d+e*c;if(mat(x,y)<9&&mat(x,y)!==5)kiesel(x,y,6+hs(i,k,3)*3,FA.fels,i+k)})}
function beere(x,y,k){var r=k%4===0?E.gruenol:E.oliv;x|=0;y|=0;ton(x+3,y+2,.62);ton(x+2,y+3,.62);ton(x+1,y+3,.66);for(var j=0;j<3;j++)for(var i=0;i<4;i++)if((j!==0||i<3)&&(j<2||i))P(x+i,y+j,r[max(0,(r===E.oliv?2:3)-j)]);P(x+1,y,r[5])}
function blatt(x,y,w,l,c,c2){for(var t=0;t<l;t++){P(x+cos(w)*t,y+sin(w)*t*.7,c);if(t&&t<l-1)P(x+cos(w)*t,y+sin(w)*t*.7+1,c2)}}
// gesprenkelter Schatten unter Kronen: Silberflecken Sonne zwischen kühlem Dunkel
function laubschatten(cx,cy,rx,ry,k){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(mat(x,y)===9)return;var n=rau(x/9,y/5.5,k)+(rau(x/30,y/18,k+1)-.5)*.5-q*q*.34;if(n>.36){var o=y*B0+x,c=Z[o],f=n>.5?.7:.78;Z[o]=pack((c&255)*f,(c>>8&255)*(f+.03),min(255,(c>>16&255)*(f+.09)))}})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,q,o,da={},s=S.s,n,g=S.L[1];
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 for(i=0;i<12000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.8);ton(x+2,y+1,.84)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;var mi=hyp((x-1040)/900,(y-800)/520);if(mi<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*(mi>.8?5:2.8),i%4?FA.fels:FA.erde,i)}
 for(x=6;x<B0;x+=10+z()*22){y=fuss(x)+z()*12;kiesel(x,y,4+z()*7,FA.fels,x|0)}
 // Rundweg um die Mühle: ausgetreten, eine Fußspur, die nirgends ankommt
 for(i=0;i<64;i++){var a=i/64*TAU;x=g.x+cos(a)*118+(i&1?7:-5);y=g.y-4+sin(a)*52+(i&1?3:-2);if(mat(x,y)<5)oval(x,y,4.6,3,function(x,y,u,v){ton(x,y,v<-.2?.7:.84)})}
 // Der Baum im Urlaub ist zu Fuß gegangen: fünf Wurzeln, eine Richtung
 q=glatt([[214,392],[250,470],[196,560],[214,660],[120,770],[-30,840]],18);for(n=0;n<5;n++)for(i=0;i<q.length-1;i++){if(rau(i/7,n,s+3)<.3)continue;for(j=0;j<1;j+=.1){x=q[i][0]+(q[i+1][0]-q[i][0])*j+(n-2)*13+sin(i/5+n*2)*5;y=q[i][1]+(q[i+1][1]-q[i][1])*j+abs(n-2)*4;if(mat(x,y)<5&&!da[o=(y|0)*8+n+.5]&&(da[o]=1))for(a=-2;a<4;a++)ton(x+a,y,a<1?.72:a<2?.9:1.13)}}
 S.NETZ.forEach(function(N,i){if(S.w>1&&S.R.nass(N[0],N[1])>-50)return;netz(N,s+i*17+50)});
 // Öl: Lache, Rutschspur mit zwei Fersen, fünf Finger, die sich noch festhalten wollten
 S.oel=mat(1452,772)<5&&!b.schnee;if(S.oel)oval(1440,772,104,38,function(x,y,u,v){var r=hyp(u,v)*1.3+(rau(x/34,y/15,s+31)-.5)*1.1+(rau(x/11,y/6,s+32)-.5)*.2,c;if(r<.86){var f=rau((x+y*1.6)/30,y/7,s+33);c=T(E.oel,.2+f*.4+(v<-.1?.08:0)-(r>.74?.16:0),x,y);if(f>.72&&r<.6)c=E.oel[6];P(x,y,c);MAT[y*B0+x]=5}else if(r<1.06)ton(x,y,.66)});
 p=S.RUTSCH;if(!b.schnee)for(i=1;i<p.length;i++)for(j=0;j<1;j+=.05){n=i/p.length;for(m=-1;m<2;m+=2){x=p[i-1][0]+(p[i][0]-p[i-1][0])*j;y=p[i-1][1]+(p[i][1]-p[i-1][1])*j+m*(8+sin(i/4)*3);if(mat(x,y)>4)continue;for(a=-3;a<=3;a++)if(hs(x>>1,y+a>>1,8)>n*.45&&!da[o=(y+a|0)*B0+(x|0)]&&(da[o]=1))a<-1?ton(x,y+a,.6):a>2?ton(x,y+a,1.18):P(x,y+a,T(FA===FASS.kalt?E.oel:E.oel,.16+(a+2)*.05+hs(x>>1,y>>1,3)*.12,x,y))}}
 for(i=0;i<5;i++)for(j=0;j<26;j++){x=1556+j*1.5;y=818+i*4.5+j*.9;if(mat(x,y)<5&&j<14+hs(i,s,2)*12){ton(x,y,.62);ton(x,y+1,.74);ton(x,y+2,1.14)}}
 // Büschel, Silberlaub, Fallobst: dicht unter den Bäumen, dünn in der Mitte
 for(i=0;i<4300;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%36))continue;n=3+z()*3|0;var h=3+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 var U=S.L.concat(S.D).filter(function(o){return/baum|sieger|richter|ahn|oliv|urlaub/.test(o.typ)});
 U.forEach(function(o,i){if(o.typ!=='urlaub')laubschatten(o.x+34,o.y+8,o.typ==='ahn'?250:o.typ==='richter'?190:135,o.y<390?46:40,s+i*9)});
 for(i=0;i<3400;i++){if(i%3){p=U[i%U.length];a=z()*TAU;var w=z()*(p.typ==='ahn'?300:210);x=p.x+cos(a)*w+16;y=p.y+14+sin(a)*w*.42}else{x=z()*B0;y=360+z()*1070}m=mat(x,y);if(m===9||m===5)continue;if(i%9===0)beere(x,y,i);else{n=2+z()*4|0;ton(x+1,y+3,.76);ton(x+2,y+3,.76);blatt(x,y,z()*TAU,4+z()*3,FA.laub[min(7,n+2)],FA.laub[n])}}}

// ── Baum ──
function wurzel(ax,ay,bx,by,w,k,v){for(var j=0;j<4;j++){var a=j/4,e=(j+1.3)/4,f=function(t){return ay+(by-ay)*(1-(1-t)*(1-t))};br(ax+(bx-ax)*a,f(a),ax+(bx-ax)*min(1,e),f(min(1,e)),max(2,w*(1-a*.8)),E.rinde,v,k+j,RU)}}
// Stamm: Stränge drehen sich um die Achse, unten breite Wurzeln, Löcher mit Wulst. o.loch [[x,y,rx,ry]], o.neig
function stamm(x0,h,w,k,o){o=o||{};var dr=(k&1?1:-1)*(.9+hs(k,3,3)*.7),L=o.loch||[],n=3+w/20|0,i;
 for(i=0;i<n;i++){var a=(i/(n-1)-.5)*2;wurzel(x0+a*w*.34,-9-(1-abs(a))*3,x0+a*w*(.74+hs(k,i,2)*.34),3+(1-abs(a))*8,max(4,w*.19),k+i,.46-a*.1)}
 for(var y=-h;y<=5;y++){var t=max(0,-y/h),c=x0+sin(t*3+k%7)*w*.1*min(1,t*3)+(o.neig||0)*t*h,g=1-t,b0=w/2*(.7+.42*g*g*g*g+.3*max(0,t-.72)),l=b0*(.86+rau(y/15+90,3,k)*.32),r=b0*(.86+rau(y/15+90,7,k)*.32);
  for(var x=floor(-l);x<=r;x++){var u=x<0?x/l:x/r,ph=(u+u*u*u*.3)*w/11+dr*y/h*6.4+rau(x/13+40,y/26+90,k)*3.6,s=sin(ph),v=.52-u*.27+s*.11+(rau(x/1.8+40,y/8+90,k+1)-.5)*.26-(y>-7?.1:0);if(s<-.76)v-=.16;else if(s>.8)v+=.06;if(abs(u)>.93)v-=.08;
   for(i=0;i<L.length;i++){var X=(c+x-x0-L[i][0])/L[i][2],Y=(y-L[i][1])/L[i][3],q=X*X+Y*Y;if(q<1){v=q>.78?.1:-.1;break}else if(q<1.7)v+=Y<0?-.06:.16}pu(c+x,y,v<0?E.dunkel[(x+y&3)?1:2]:T(E.rinde,v,x+200,y+400))}}}
// Laubballen: dunkler Grund, darauf Blatt für Blatt, die hellen (Unterseite silbern) oben links
function laub(cx,cy,rx,ry,k,o){o=o||{};var i,n=rx*ry/(o.d||7.5),R=FA.laub;for(var y=-ry;y<=ry;y++)for(var x=-rx;x<=rx;x++)if(x*x/rx/rx+y*y/ry/ry<.5+rau((cx+x)/7+90,(cy+y)/6+190,k)*.55)pu(cx+x,cy+y,R[hs(cx+x,cy+y,3)<.3-y/ry*.3?2:hs(cx+x>>1,cy+y>>1,4)<.6-y/ry*.3?1:0]);
 for(i=0;i<n;i++){var a=hs(i,k,1)*TAU,q=sqrt(hs(i,k,2)),X=cos(a)*q*1.06,Y=sin(a)*q*1.06,v=.51-X*.18-Y*.37+(i/n-.5)*.2+(hs(i,k,3)-.5)*.3,w=hs(i,k,4)*TAU,l=o.l||4+hs(i,k,5)*4,c=max(0,min(7,floor(v*8)));if(i%11===0&&v>.45)c=7;
  for(var t=0;t<l;t++){pu(cx+X*rx+cos(w)*t,cy+Y*ry+sin(w)*t*.8,R[c]);if(t&&t<l-1)pu(cx+X*rx+cos(w)*t,cy+Y*ry+sin(w)*t*.8+1,R[max(0,c-1)])}}
 if(!o.nackt)for(i=0;i<rx*ry/150;i++){a=hs(i,k,6)*TAU;q=sqrt(hs(i,k,7))*.85;X=cx+cos(a)*q*rx|0;Y=cy+sin(a)*q*ry|0;var B=i%3?E.oliv:E.gruenol;ka(X,Y,3,4,B[2]);pu(X,Y,B[5]);pu(X+1,Y,B[4]);pu(X+2,Y+3,B[1])}}
// Äste vom Stammkopf zu jedem Ballen, dann die Ballen von hinten nach vorn
function krone(x,y,w,L,k,o){L.forEach(function(p,i){if(!w||L.length>5&&i%2)return;wurzel(x+(p[0]-x)*.12,y+w*.2,p[0],p[1]+p[3]*.3,max(3,w*.34),k+i,.54-(p[0]-x)*.001)});L.forEach(function(p,i){laub(p[0],p[1],p[2],p[3],k+i*5,o)})}
// Olive, wie sie überall steht; g = Größe, fern = kleine Blätter ohne Früchte
function olive(x,y,g,k,fern){var h=62*g*(.85+hs(k,1,9)*.3),w=(fern?30:44)*g*(.85+hs(k,2,9)*.4),n=(hs(k,3,9)-.5)*.5,L=[],i,m=fern?5:8,X=x+n*h;stamm(x,h,w,k,{neig:n,loch:!fern&&k%2?[[-2*g,-h*.42,5*g,9*g]]:null});
 for(i=0;i<m;i++){var a=i/m*TAU+hs(k,i,4);L.push([X+cos(a)*52*g*(.7+hs(k,i,5)*.5),-h-34*g+sin(a)*26*g,(30+hs(k,i,6)*12)*g,(20+hs(k,i,7)*8)*g])}L.push([X-6*g,-h-46*g,38*g,26*g]);L.sort(function(a,b){return a[1]-b[1]});krone(X,-h+2,w,L,k,fern?{nackt:1,l:3,d:5}:null)}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function tafel(x,y,b,Z,k,sch,r){H.schild(x,y,b,Z.length*13+5,Z.map(function(t){return[t,1]}),{k:k,schief:sch,r:r||H.C.bleich})}
function wall(x0,x1,h,k,v,o){o=o||{};var q=o.q||12,n=Math.ceil(h/q/1.02);for(var r=0;r<n;r++){for(var x=x0-(r%2)*11,i=0;x<x1;i++){var w=19+hs(r,i,k)*13,a=max(x0,x),e=min(x1,x+w);if(e-a>6&&!(o.frei&&o.frei((a+e)/2,-q/2-r*q)))quader((a+e)/2,-q/2-r*q,(e-a)/2,q/2+.4,k+r*31+i,v+zf(r,i,k+3)*.2-(o.nacht||0));x+=w}}}
// Käselaib von der Seite: Rinde, heller Deckel; an = Stück fehlt
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.glut[3]:EI[2]);if(an){ka(x-2,y+4,4,7,E.glut[4]);ka(x-1,y+6,2,4,E.glut[5])}ka(x-6,y+13,12,2,EI[3])}
// Amphore: b breit, h hoch; o.offen, o.r Farbreihe, o.oel
function amphore(x,y,b,h,k,o){o=o||{};var R=o.r||(k%3===1?E.hellton:E.ton);for(var j=0;j<h;j++){var t=j/h,w=b/2*(t<.05?.5:t<.2?.34:t<.34?.34+(t-.2)*4.4:1-pow3((t-.36)/.64)*.72);for(var i=-w;i<w;i++)pu(x+i,y-h+j,T(R,.62-i/w*.28-(t<.07?-.1:0)-(t>.06&&t<.1?.2:0)-(abs(t-.44)<.02||abs(t-.52)<.012?.2:0)+(rau((x+i)/5+50,j/4+50,k)-.5)*.16-(t>.9?.14:0),i+60,j+60))}
 for(var s=-1;s<2;s+=2)for(i=0;i<1;i+=.03){var a=x+s*(b*.17+sin(i*3.1)*b*.26),e=y-h*.93+i*h*.24;pu(a,e,R[s<0?5:3]);pu(a+1,e,R[s<0?3:1]);pu(a,e+1,R[2])}
 if(o.offen)for(i=-b*.2;i<b*.2;i++){pu(x+i,y-h,o.oel?E.oel[5]:E.dunkel[1]);pu(x+i,y-h+1,o.oel?E.oel[3]:E.dunkel[2])}}
function pow3(v){return v>0?v*v*v:0}
function korb(x,y,b,h,voll,k){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++)pu(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0),i+80,j))}
 for(j=-5;j<=5;j++)for(i=-b/2;i<b/2;i++)if(i*i/(b*b/4)+j*j/27<1)pu(x+i,y-h+j,E.dunkel[2]);if(voll)for(i=0;i<b*voll*2.4;i++){var u=zf(k,i,1)*1.8,q=hs(k,i,2),z=(voll>1?(1-u*u)*13:3);frucht(x+u*b*.48,y-h+2-q*z,k+i)}
 for(i=-b/2;i<b/2;i++){var t=sqrt(1-i*i/(b*b/4))*5;pu(x+i,y-h+t,E.korb[i&2?5:3]);pu(x+i,y-h+t+1,E.korb[i&2?3:1])}}
function frucht(x,y,k){var B=k%4===0?E.gruenol:E.oliv;x=floor(x);y=floor(y);ka(x,y,4,4,B[k%4?2:3]);pu(x,y,B[4]);pu(x+1,y,B[5]);pu(x+1,y+1,B[4]);ka(x+1,y+3,3,1,B[1]);pu(x+3,y+2,B[1])}
function tropf(x,y,l,w){for(var j=0;j<l;j++)for(var i=0;i<w;i++)pu(x+i,y+j,E.oel[i?3:5]);kl(x+w/2,y+l,w*.8+1,w+1,E.oel,{v:.7,rau:0})}
// Sockel und Scheibe: runder Trog von schräg oben
function trog(x,y,rx,ry,h,inh,k){for(var X=-rx;X<=rx;X++){var e=sqrt(1-X*X/(rx*rx+1))*ry;for(var j=0;j<h;j++){var f=((X+300+(j>h/2?9:0))%19<1.3)||abs(j-h/2)<1;pu(x+X,y-h+e+j,T(FA.fels,.56-X/rx*.26-(f?.26:0)-j/h*.12+(rau((x+X)/6+80,j/4+80,k)-.5)*.24,X+90,j+90))}}
 for(var Y=-ry;Y<=ry;Y++)for(X=-rx;X<=rx;X++){var q=X*X/(rx*rx)+Y*Y/(ry*ry);if(q<=1)pu(x+X,y-h+Y,q>.72?T(FA.fels,.74-X/rx*.08+(rau((x+X)/5+80,Y/3+80,k)-.5)*.2-(q<.78?.22:0),X+90,Y+90):T(inh,.4+(rau((x+X)/5+80,(y+Y)/2.5+80,k+1)-.5)*.8+(Y<-ry*.5?-.2:0),X+90,Y+90))}}
function muehlrad(x,y,r,d,k,v){for(var t=d;t>=0;t--)for(var a=0;a<TAU;a+=.02)pu(x+t+cos(a)*r*.8,y+sin(a)*r,T(FA.fels,(v||.4)-sin(a)*.2-(hs(a*9|0,k,1)*.08),a*30,t));for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var q=hyp(X/.8,Y)/r;if(q>1)continue;pu(x+X,y+Y,T(FA.fels,(v||.4)+.24-X/r*.14-Y/r*.18+(rau((x+X)/5+80,(y+Y)/5+80,k)-.5)*.24-(q>.93?-.08:0)-(abs(q-.5)<.04?.14:0),X+90,Y+90))}kl(x,y,5,6,HO,{v:.5,rau:.05})}
function muenzen(x,y,n,b,k){for(var i=0;i<n;i++){var X=x+zf(k,i,1)*b,q=1-abs(X-x)/b*2,Y=y-hs(k,i,2)*q*b*.32;ka(X-3,Y,6,3,BZ[4+(i%3)]);ka(X-2,Y-1,4,1,BZ[7]);ka(X-3,Y+3,6,1,BZ[1])}}
function locke(x,y,r,k){kl(x,y,r,r,E.locken,{v:.56,rau:.04,k:k});for(var a=0;a<5;a+=.18)pu(x+cos(a)*r*.5,y+sin(a)*r*.5,E.locken[a<2.4?1:2])}

// ── Große Dinge ──
var DING={
 // Baum im Urlaub: Loch, Leiter lehnt noch am Baum, der nicht mehr da ist
 urlaub:function(d){var x,y,i;for(y=-13;y<=11;y++)for(x=-64;x<=64;x++){var q=x*x/4096+y*y/130+(rau(x/9+50,y/5+50,d.k)-.5)*.34;if(q<.72)pu(x,y,T(E.dunkel,.3+y*.03,x+90,y+90));else if(q<1.06)pu(x,y,T(FA.erde,.5-y*.024+(q<.8?-.24:.12),x+90,y+90))}
  for(i=0;i<9;i++){var a=i*.72;br(cos(a)*58,sin(a)*9,cos(a)*(28+hs(i,1,3)*14),sin(a)*3+5,3,E.rinde,.5,i,RU)}for(i=0;i<16;i++)kl(cos(i*.9)*(64+hs(i,2,1)*14),sin(i*.9)*13,4+hs(i,3,1)*5,3+hs(i,4,1)*3,FA.erde,{k:i,v:.55});
  br(-26,3,-6,-246,7,HF.holz,.6,1,RU);br(16,4,26,-246,7,HF.holz,.5,2,RU);for(i=0;i<12;i++)if(i!==4)br(-23+i*1.6,-16-i*19,17+i*.8,-17-i*19+(i===7?5:0),5,HO,.64,i+3);
  // oben hängt der Korb des letzten Pflückers, daneben eine Sandale
  se(25,-226,46,-212,0,3);korb(48,-186,28,20,1,5);ka(-22,-250,13,5,LE[3]);ka(-22,-245,13,2,LE[1]);se(-17,-250,-10,-250,-7,2,LE);
  br(78,4,77,-70,8,HF.holz,.5,9,RU);H.schild(84,-110,134,46,[[H.t('urlaub1'),1],[H.t('urlaub2'),1],[H.t('urlaub3'),1]],{k:4,schief:-.03})},
 // Presshaus: Kalkstein, Ziegeldach, vorn offen: Mattenstapel unter dem Pressbaum, Steingewicht, Becken voll Öl
 haus:function(d){var i,x,y;wall(-150,150,146,d.k,.56,{frei:function(x,y){return x>-98&&x<66&&y>-112}});for(y=-112;y<4;y++)for(x=-98;x<66;x++)pu(x,y,T(E.dunkel,.2+(y>-16?.36:0)+(x<-84?-.1:0)+(y+112)/500+(hs(x>>1,y>>1,3)-.5)*.2,x+120,y+130));
  // Matten
  br(-52,4,-52,-100,8,HF.holz,.36,1,RU);br(-4,4,-4,-100,8,HF.holz,.32,2,RU);trog(-28,-2,36,8,9,E.oel,4);for(i=0;i<8;i++){var w=26-(i%2);for(y=0;y<7;y++)for(x=-w;x<=w;x++)pu(-28+x,-15-i*7-y+(1-x*x/(w*w))*3,T(E.korb,.6-x/w*.3-(y<1?.34:0)+((x+i*3)%4===0?-.12:0),x+60,y+60));if(i%3===1)tropf(-46+i*5,-12-i*7,8,2)}
  balken(-94,-74,60,-88,13,.6,5,{nagel:[20,120]});se(48,-82,48,-40,0,4);quader(48,-24,14,17,6,.6);ka(45,-44,7,5,EI[4]);
  trog(24,2,17,6,10,E.oel,8);tropf(5,-8,4,2);
  // Werkzeug hinten, Laterne
  laterne(-76,-84,1);amphore(-84,2,22,44,2);
  for(i=-1;i<2;i+=2)balken(i*(82)-16+(i>0?0:0),4,i*82-16,-116,12,.55,i+12);balken(-112,-118,80,-119,15,.62,14,{nagel:[12,180]});
  H.dach(-2,-206,336,62,E.ton,d.k,{oben:286,lage:12,stueck:9,halm:1});for(i=0;i<24;i++)kl(-140+i*12.2,-206+zf(i,1,d.k)*3,7,4.5,E.ton,{v:.62,rau:.06,k:i});
  tafel(-8,-146,142,[H.t('haus1'),H.t('haus2')],7,.012);
  // Fenster rechts mit drei Lampen, darunter Krüge; Ranke
  ka(92,-104,34,34,E.dunkel[2]);br(88,-105,130,-105,6,HO,.6,1);br(88,-69,130,-69,7,HO,.66,2);[98,109,120].forEach(function(x,i){kl(x,-76,5,3,E.ton,{v:.6,rau:0,k:i});if(i!==1){ka(x+3,-83,2,5,E.glut[4]);pu(x+3,-84,E.glut[5])}});
  amphore(92,6,24,50,1);amphore(118,8,26,54,3);amphore(141,5,20,42,4);kl(-134,-3,17,13,E.korb,{v:.4,rau:.05});korb(-128,8,38,28,2,7)},
 // Seine Ehren: zwei Knoten und ein Riss, darüber die Perücke. Das Gold liegt seit Jahren da
 richter:function(d){var i,s,h=150;stamm(0,h,108,d.k|1,{loch:[[-19,-99,8,5],[19,-99,8,5]]});
  // Brauen, Nase aus einem Aststumpf, der Mund ein Riss nach unten. Was in den Augen glänzt, ist nur Harz
  br(-36,-113,-8,-105,7,E.rinde,.26,1,RU);br(36,-113,8,-105,7,E.rinde,.22,2,RU);br(1,-95,1,-76,11,E.rinde,.62,3,RU);kl(1,-75,8,6,E.rinde,{v:.56,rau:.1});ka(-20,-99,2,2,E.oel[5]);ka(18,-99,2,2,E.oel[5]);
  br(-19,-51,-6,-59,4,E.dunkel,.3,4);br(-7,-59,9,-59,4,E.dunkel,.3,5);br(8,-59,21,-50,4,E.dunkel,.3,6);br(-9,-52,11,-52,3,E.rinde,.7,7);
  krone(0,-h+4,60,[[-56,-258,56,34],[44,-272,62,36],[-4,-292,56,30],[-126,-216,50,34],[118,-224,54,36],[-88,-190,46,28],[90,-188,48,30],[-34,-224,56,32],[44,-222,52,30],[2,-196,50,24]],d.k);
  for(i=0;i<9;i++)locke(-42+i*10.5,-139-sin(i/8*3.14)*20,8,i);for(i=0;i<8;i++)locke(-37+i*10.5,-129-sin(i/7*3.14)*17,7,i+9);
  for(s=-1;s<2;s+=2)for(i=0;i<8;i++){locke(s*(47+(i>3?2:0)),-128+i*12,8-i*.3,i+20);locke(s*(58-i*.6),-122+i*12,6.5-i*.3,i+30)}
  for(s=-1;s<2;s+=2){ka(s*53-6,-31,12,4,H.C.rot[2]);ka(s*53-9,-34,4,9,H.C.rot[3]);ka(s*53+5,-34,4,9,H.C.rot[1])}
  // Beffchen: zwei Streifen, die auseinanderlaufen
  for(i=0;i<27;i++){ka(-10-i*.34,-38+i,10,1,E.locken[i>23||i<2?1:4]);ka(2+i*.34,-38+i,10,1,E.locken[i>23||i<2?1:3]);pu(-10-i*.34,-38+i,E.locken[1]);pu(11+i*.34,-38+i,E.locken[1])}ka(-12,-41,25,4,E.locken[3]);
  muenzen(-104,6,60,62,3);amphore(-140,6,24,46,1);kl(-80,-1,13,11,H.C.seil,{v:.6,rau:.08});muenzen(-76,-8,8,14,5);ka(-128,-4,16,10,H.C.rot[3]);ka(-128,1,16,2,BZ[5]);
  br(130,3,129,-40,7,HF.holz,.5,8,RU);tafel(134,-74,126,[H.t('richter1'),H.t('richter2')],9,.03)},
 // Hung Jury: zwölf Töpfe an Seilen, einer war anderer Meinung
 jury:function(d){var i,r;balken(-112,4,-108,-206,11,.54,1);balken(112,4,108,-206,11,.44,2);balken(-122,-198,122,-200,13,.62,3,{nagel:[14,226]});balken(-108,-108,108,-109,8,.5,4);
  for(r=0;r<2;r++)for(i=0;i<6;i++){var x=-88+i*35,y=r?-34+(i%2)*5:-128+(i%2)*6,t=r?-106:-194;if(r&&i===4){se(x,t,x+3,t+30,0,2);continue}se(x-1,t,x-9,y-20,0,2);se(x+1,t,x+9,y-20,0,2);for(var j=0;j<18;j++)for(var a=-10+j*.2;a<10-j*.2;a++)pu(x+a,y-18+j,T(E.ton,.6-a*.025-(j<4?-.12:0)-(j===4?.24:0),a+60,j+60));br(x,y-18,x+zf(i,r,1)*6,y-34,3,E.rinde,.5,i,RU);laub(x+zf(i,r,1)*8,y-40,13,10,i+r*9,{nackt:1,l:4,d:5})}
  // der Abweichler
  for(i=0;i<9;i++)kl(52+zf(i,1,3)*40,1-hs(i,2,3)*7,5,4,E.ton,{k:i,v:.55,rau:.4});kl(56,-4,13,6,FA.erde,{v:.4});br(56,-6,74,-13,3,E.rinde,.5,2,RU);laub(80,-14,13,8,4,{nackt:1,l:4,d:5});
  H.schild(0,-242,176,32,[[H.t('jury'),2]],{k:11,schief:-.012})},
 // Tafel für Eroberer, unten tropft es heraus
 tafel:function(d){var i;balken(-84,4,-80,-196,13,.52,1);balken(84,4,80,-196,13,.44,2);br(-78,-30,74,-74,7,HO,.36,3);H.schild(0,-206,216,110,[[H.t('tafel1'),2],[H.t('tafel2'),2],[H.t('tafel3'),2]],{k:d.k%40,schief:.014});
  [[-92,20],[-60,9],[-31,26],[14,13],[52,31],[88,17]].forEach(function(p,i){for(var j=-7;j<8;j++)ka(p[0]+j,-101+abs(j)*.4,1,4-abs(j)*.4,E.oel[j<0?4:2]);tropf(p[0],-100,p[1],3)});
  for(i=0;i<40;i++)pu(-96+hs(i,1,2)*190,-200+hs(i,2,2)*96,E.oel[5]);
  // der letzte Eroberer ließ den Helm oben
  kl(66,-214,16,14,EI,{v:.6,rau:.04,unten:-207});br(46,-207,90,-207,4,EI,.5,2);for(i=0;i<20;i++)br(58+i,-227-sin(i/19*3.1)*5,54+i*1.3,-238-sin(i/19*3.1)*9,3,H.C.rot,.6-i*.012,i);
  for(var x=-52;x<=52;x++)for(var y=-6;y<=7;y++)if(x*x/2700+y*y/40<.8+(rau(x/9+40,y/4+40,3)-.5)*.7)pu(x-4,y,T(E.oel,.5-y*.03+(rau(x/12+40,y/3+40,4)-.5)*.6,x+60,y+60))},
 // Der Alte: hohl, dreimal gestützt, führt eine Strichliste
 ahn:function(d){var i,x,y;br(-150,4,-112,-128,10,HF.holz,.5,1,RU);br(-112,-126,-126,-142,6,HF.holz,.5,2,RU);br(-112,-126,-96,-140,6,HF.holz,.5,3,RU);br(168,2,128,-120,10,HF.holz,.44,4,RU);
  stamm(0,144,168,d.k|1,{loch:[[-16,-22,25,40],[36,-84,11,17],[-48,-104,7,11]]});[[-46,-118,-168,-190,46],[46,-120,170,-184,44],[-24,-132,-86,-226,44],[30,-132,96,-232,42],[4,-138,8,-244,46]].forEach(function(p,i){wurzel(p[0],p[1],p[2],p[3],p[4],i+5,.58-i*.02)});
  krone(-90,-142,0,[[-176,-196,54,34],[-128,-232,62,38],[-70,-206,52,32]],d.k+3);krone(0,-140,0,[[-30,-268,66,38],[52,-282,64,36],[8,-238,64,34]],d.k+5);krone(92,-132,0,[[124,-242,62,38],[184,-206,54,36],[108,-196,52,32],[158,-172,44,26]],d.k+7);
  // im Hohlraum: Kerze, Schemel, jemand hat hier lange gewartet
  br(-30,14,-6,13,5,HO,.6,1);br(-27,15,-28,24,3,HO,.5,2);br(-9,14,-8,23,3,HO,.5,3);ka(-20,3,4,10,KN[5]);ka(-19,-1,2,4,E.glut[4]);
  // Strichliste
  for(i=0;i<4;i++)br(66,-92+i*17,190,-94+i*17,17,H.C.bleich,.66,i+20,{zack:3,nagel:[6,116]});H.wort(H.t('ahn1'),128,-101,1,HO[0]);H.wort(H.t('ahn2'),128,-88,1,HO[0]);for(i=0;i<10;i++){x=76+i%5*22;y=-70+(i/5|0)*17;for(var j=0;j<(i===9?2:4);j++)ka(x+j*4,y+(hs(i,j,1)*2|0),2,11,H.C.rot[1]);if(i<9)for(j=0;j<18;j++)pu(x-2+j,y+9-j*.45,H.C.rot[1]),pu(x-2+j,y+10-j*.45,H.C.rot[1])}
  H.schild(-116,-62,86,18,[[H.t('ahn3'),1]],{k:3,r:H.C.bleich,schief:.05});br(-116,4,-116,-46,6,HF.holz,.5,4)},
 // Olive mit Netz und der Stange des Pflückers
 netzbaum:function(d){olive(0,0,1.18,d.k|1);br(48,2,30,-150,5,HO,.62,1,RU);br(66,3,46,-146,5,HO,.54,2,RU);for(var i=0;i<8;i++)br(47-i*2.2,-12-i*17,65-i*2.4,-12-i*17,4,HO,.62,i+3);br(-70,3,-104,-120,3,H.C.bleich,.7,4);se(-104,-120,-112,-108,4,2);
  tafel(-44,-22,86,[H.t('netz1'),H.t('netz2')],6,-.04)},
 // Göpelmühle: Trog, zwei Läufer, Zugbaum, leeres Joch
 goepel:function(d){br(0,-40,2,-104,12,HF.holz,.44,1,RU);muehlrad(-26,-58,21,12,d.k,.3);trog(0,-3,62,20,28,E.brei,d.k);
  for(var i=0;i<26;i++){var a=hs(i,1,d.k)*TAU,q=.3+hs(i,2,d.k)*.45;frucht(cos(a)*62*q,-33+sin(a)*20*q,i)}muehlrad(18,-52,25,14,d.k+1,.4);br(1,-34,2,-104,12,HF.holz,.56,2,RU);
  balken(-122,-66,34,-60,10,.62,3);H.seil(-6,-70,10,-58,0,4);H.seil(-6,-65,10,-53,0,4);
  // Joch leer, die Zügel durchgebissen
  for(a=0;a<3.2;a+=.03)ka(-122+cos(a)*17,-46+sin(a)*20,4,4,T(HO,.6-cos(a)*.1,a*20,3));br(-142,-52,-102,-54,7,HO,.6,4,RU);se(-139,-50,-146,-14,0,3,LE);se(-106,-50,-100,-28,0,3,LE);
  tropf(56,-18,14,3);for(i=0;i<12;i++)ka(48+i,-20,1,3,FA.fels[4]);amphore(66,12,24,34,2,{offen:1,oel:1});
  tafel(6,-129,116,[H.t('goepel1'),H.t('goepel2')],d.k%30,-.02)},
 // Anklagebank: Die Axt steht darin, in Ketten
 klage:function(d){var i;br(-44,-14,-44,-72,8,HF.holz,.42,1,RU);br(44,-14,44,-72,8,HF.holz,.36,2,RU);br(-46,-64,46,-65,7,HO,.44,3);
  br(-3,-8,7,-98,7,HO,.64,4,RU);for(var x=0;x<30;x++){var m=7+x*x*.017;for(var y=-m;y<=m;y++){var e=28-y*y*.014,q=((y+42)%13+13)%13;if(x>e||x>e-7+abs(q-4)*2.4)continue;pu(9+x,-88+y,T(EI,.52+(x>e-7?.3:0)-y*.008+(rau(x/4+50,y/4+50,3)-.5)*.2,x+60,y+60))}}ka(-1,-101,12,28,EI[3]);ka(-1,-101,12,3,EI[6]);
  
  for(i=0;i<16;i++){x=-36+i*5;y=-58+sin(i*.42)*13;for(var a=0;a<TAU;a+=.5)pu(x+cos(a)*3.4,y+sin(a)*2.3,EI[a>3?6:3])}kl(4,-42,7,8,EI,{v:.5,rau:0});ka(3,-43,2,4,E.dunkel[0]);
  for(i=0;i<9;i++)br(-48+i*12,2,-48+i*12,-34-(i%2),10,HF.brett,.5+hs(i,1,d.k)*.14,i+5,{zack:2});br(-56,-36,56,-37,8,HF.holz,.64,15,RU);br(-54,-8,54,-9,6,HF.holz,.5,16);tafel(0,-32,104,[H.t('klage1'),H.t('klage2')],8,.02)},
 // Großes Vorratsfass, halb eingegraben: Sandalen davor, ein Schilfrohr ragt heraus
 dolium:function(d){for(var y=-58;y<4;y++){var t=(y+58)/62,w=42*(.72+.42*sin(.5+t*2));for(var x=-w;x<=w;x++)pu(x,y,T(E.ton,.62-x/w*.3-(abs(t-.3)<.02||abs(t-.36)<.015?.2:0)-(t>.9?.2:0)+(rau(x/7+60,y/5+90,d.k)-.5)*.24,x+90,y+90))}
  for(y=-9;y<=9;y++)for(x=-34;x<=34;x++){var q=x*x/1156+y*y/81;if(q<1)pu(x,-60+y,q>.7?T(E.ton,.74-x*.004-(q<.78?.3:0),x+90,y+90):T(E.oel,.56+(rau(x/9+60,y/3+60,4)-.5)*.6-(y<-4?.24:0),x+90,y+90))}
  br(12,-60,16,-94,3,E.gruenol,.7,1,RU);ka(15,-96,3,3,E.gruenol[1]);se(-10,-38,0,-20,0,2,E.dunkel);[[16,-34],[20,-26]].forEach(function(p){br(p[0]-6,p[1],p[0]+6,p[1]-3,3,EI,.6,1)});
  tropf(-22,-52,16,3);tropf(26,-53,8,2);kl(-30,3,10,4,E.oel,{v:.6,rau:.2});
  [[-8,8],[6,9]].forEach(function(p){br(p[0],p[1],p[0]+2,p[1]-12,8,LE,.6,p[0]+9);ka(p[0]-2,p[1]-8,7,2,LE[1])});
  br(66,4,66,-56,6,HF.holz,.5,2,RU);tafel(72,-86,92,[H.t('dol1'),H.t('dol2')],4,-.04)},
 // Krüge nach Güte sortiert, der letzte Stapel ist der größte
 kruege:function(d){var i,r;for(i=0;i<3;i++)br(-76+i*2,-46+i*6,76-i*2,-46+i*6,6,HO,.3,i);br(-78,3,-76,-60,8,HF.holz,.52,1,RU);br(78,3,76,-60,8,HF.holz,.42,2,RU);
  for(i=0;i<7;i++)amphore(-62+i*20.6,-24-(i%2)*2,20,52+hs(i,1,d.k)*8,i+d.k%3);br(-84,-30,84,-31,9,HO,.62,3,{nagel:[8,160]});for(i=0;i<6;i++)amphore(-52+i*21,4,22,46+hs(i,2,d.k)*8,i+1);br(-84,-3,84,-4,8,HO,.56,4,{nagel:[8,160]});
  [['krug1',-54,42],['krug2',0,52],['krug3',53,42]].forEach(function(q,i){tafel(q[1],-24+(i%2)*3,q[2]+8,[H.t(q[0])],i+3,(i-1)*.05)})},
 // Neun Siege: was die Eroberer im Holz ließen, ist eingewachsen
 sieger:function(d){var i;stamm(0,84,74,d.k|1,{loch:[[8,-34,8,13]]});krone(0,-80,50,[[-56,-128,44,28],[52,-132,46,28],[-14,-156,52,30],[-74,-100,34,20],[78,-104,34,20],[14,-118,48,26]],d.k);
  // Schwerter, Speer, Pfeile, Helm
  br(-22,-62,-66,-70,5,EI,.66,1);br(-54,-60,-52,-78,4,BZ,.6,2);br(-54,-68,-66,-70,5,LE,.5,3);br(24,-56,88,-74,4,HO,.62,4,RU);br(-26,-28,-62,-20,5,EI,.6,5);br(-50,-14,-53,-30,4,BZ,.6,6);br(-52,-22,-64,-19,5,LE,.5,7);
  [[-20,-48,-44,-52],[26,-34,50,-30],[24,-70,44,-86],[-2,-66,-10,-88]].forEach(function(p,i){br(p[0],p[1],p[2],p[3],2,HO,.7,i);for(var j=0;j<3;j++)br(p[2]+j*(p[0]-p[2])/14,p[3]-3+j*(p[1]-p[3])/14,p[2]+3+j*(p[0]-p[2])/14,p[3]+3,2,i%2?H.C.rot:KN,.7,j)});
  [[-25,-62],[25,-55],[-28,-28],[24,-34]].forEach(function(p,i){kl(p[0],p[1],5,7,E.rinde,{v:.6,rau:.2,k:i})});kl(-3,-15,13,11,EI,{v:.52,rau:.06,unten:-9});br(-19,-9,13,-9,4,EI,.46,3);br(-10,-20,2,-4,5,E.rinde,.5,8,RU);
  ka(-37,2,4,5,KN[6]);ka(-36,7,2,2,KN[4]);br(56,4,56,-28,5,HF.holz,.5,9,RU);tafel(60,-56,84,[H.t('sieg1'),H.t('sieg2')],7,.03)},
 // Sprössling, 212 Jahre: Zaun, Stuhl im künftigen Schatten
 spross:function(d){var i;br(10,2,13,-52,5,E.rinde,.5,1,RU);br(13,-40,3,-60,3,E.rinde,.5,2);br(13,-46,24,-62,3,E.rinde,.5,3);laub(2,-64,16,12,3,{l:4,d:5,nackt:1});laub(26,-66,16,12,4,{l:4,d:5,nackt:1});laub(13,-78,17,12,5,{l:4,d:5,nackt:1});
  for(i=0;i<5;i++)br(-28+i*14,4,-28+i*14,-20-(i%2)*3,5,HO,.6,i,{spitz:5});br(-34,-13,34,-14,4,HO,.55,7);
  br(48,3,48,-20,4,HO,.55,8);br(64,4,64,-20,4,HO,.5,9);br(44,-20,68,-20,6,HO,.66,10);br(66,-20,69,-46,4,HO,.55,11);br(60,-44,70,-45,5,HO,.6,12);
  br(-62,4,-62,-36,6,HF.holz,.5,13,RU);tafel(-60,-68,92,[H.t('spross1'),H.t('spross2')],6,.03)},
 oliv:function(d){olive(0,0,1.15+hs(d.k,1,1)*.4,d.k)},
 zypresse:function(d){var h=200+hs(d.k,1,1)*90,y,x;br(0,3,0,-30,9,E.rinde,.44,1,RU);for(y=-h;y<-10;y++){var t=(y+h)/(h-10),w=24*pow3s(t)*(1-pow3(t)*.35)+2;for(x=-w-3;x<=w+3;x++){var e=w*(.8+rau(x/3+90,y/9+300,d.k)*.42);if(abs(x)>e)continue;pu(x,y,T(E.zyp,.5-x/w*.26+(rau(x/2.4+90,y/11+300,d.k+1)-.5)*.62-(abs(x)>e-2?.14:0),x+90,y+400))}}},
 agave:function(d){for(var i=0;i<15;i++){var a=-3+i/14*2.86,l=34+hs(i,1,d.k)*20,o=i%2;br(0,-3,cos(a)*l*(o?1:.7),-4+sin(a)*l*(o?.7:1.1),8,FA.laub,.6-cos(a)*.1-(i%3)*.05,i,{spitz:0});var x=cos(a)*l*(o?1:.7),y=-4+sin(a)*l*(o?.7:1.1);br(x,y,x+cos(a)*9,y+sin(a)*9,4,FA.laub,.5,i);pu(x+cos(a)*10,y+sin(a)*10,E.dunkel[3])}if(d.k%2){br(0,-20,4,-150,6,E.gruenol,.6,3,RU);for(i=0;i<8;i++){br(3,-92-i*8,(i%2?-1:1)*(26-i*2.4)+3,-100-i*8,2,E.gruenol,.5,i);kl((i%2?-1:1)*(28-i*2.4)+3,-103-i*8,7,4,E.oel,{v:.5,rau:.3,k:i})}}},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)}};
function pow3s(t){return sqrt(min(1,t*2.2))}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h,T,b,k,s){br(x,3,x,-h,5,HF.holz,.5,k,RU);tafel(x+2,-h-T.length*13+2,b,T.map(function(t){return H.t(t)}),k,s)}
var KLEIN={
 rutsch1:[1512,742,130,64,function(){pfahl(0,30,['rut1','rut2'],96,5,.04)},1],
 rutsch2:[1566,898,90,44,function(){pfahl(0,22,['rut3'],66,8,-.08)},1],
 sandale:[1500,792,40,14,function(){br(-10,-3,10,-6,8,LE,.6,1,{zack:2});ka(-3,-12,3,8,LE[1]);ka(4,-12,3,7,LE[1]);ka(-4,-13,10,2,LE[4])},1],
 hammer:[1098,402,90,60,function(){kl(0,-10,20,13,E.rinde,{v:.5,rau:.06});kl(0,-20,19,7,HO,{v:.76,rau:.04});for(var a=0;a<TAU;a+=.16)for(var q=4;q<17;q+=4)du(cos(a)*q,-20+sin(a)*q*.36,.84);br(-10,-30,22,-42,4,HO,.62,2,RU);br(-15,-40,-7,-22,13,HO,.5,3);du(4,-20,.5);tafel(2,-14,62,[H.t('ruhe')],5,.02)},1],
 pits:[1296,964,170,80,function(){for(var i=0;i<130;i++){var u=zf(i,1,4)*2,h=pow3(1-abs(u))*24*hs(i,2,4)+(1-abs(u))*10*hs(i,5,4);ka(u*40-14,-h-2,4,3,E.korb[3+(i%3)]);ka(u*40-14,-h+1,4,1,E.korb[0])}pfahl(52,30,['pits1','pits2'],92,9,.03)}],
 ringe:[1020,566,110,66,function(){for(var y=-24;y<=24;y++)for(var x=-26;x<=26;x++){var r=hyp(x,y)+(rau(x/8+40,y/8+40,3)-.5)*4;if(r<25)pu(x-18,y-26,T(r>22?E.rinde:H.C.bleich,.72-(r%3.4<1?.26:0)-x*.004,x+60,y+60))}for(var i=0;i<5;i++)br(-18,-26,-18+cos(i*1.3)*21,-26+sin(i*1.3)*21,1,E.dunkel,.6,i);ka(-19,-27,4,4,H.C.rot[3]);ka(1,-30,4,4,H.C.rot[3]);se(3,-29,18,-47,0,1);se(-16,-25,18,-24,0,1);tafel(34,-56,46,[H.t('ring1')],3,.02);tafel(38,-32,56,[H.t('ring2')],4,-.03)},1],
 kranz:[1836,804,110,80,function(){br(-34,3,-34,-50,6,HF.holz,.5,1,RU);br(34,3,34,-50,6,HF.holz,.45,2,RU);br(-42,-46,42,-47,6,HO,.6,3);[-20,2,23].forEach(function(x,i){for(var a=.5;a<TAU-.1;a+=.3){br(x+sin(a)*9,-32-cos(a)*9,x+sin(a+.7)*12,-32-cos(a+.7)*12,3,i===1?BZ:FA.laub,.72,a*9|0)}});tafel(0,-74,84,[H.t('kranz1'),H.t('kranz2')],6,.02)}],
 frieden:[1112,1286,110,66,function(){for(var i=0;i<3;i++)br(-26,-20+i*7,26,-20+i*7,8,HO,.62-i*.06,i,{zack:2,nagel:[4,46]});for(var x=-24;x<24;x++)for(i=-27;i<-21;i++)pu(x,i,E.dunkel[2]);kl(16,-1,4,2,FA.laub,{v:.6});br(20,-1,32,-4,2,E.rinde,.6,1);tafel(-2,-56,104,[H.t('fried1'),H.t('fried2')],7,-.02)}],
 saege:[466,872,110,34,function(){br(-40,-10,36,-14,20,E.rinde,.5,1,RU);kl(38,-14,7,10,HO,{v:.72,rau:.04});br(-12,-36,14,-12,9,EI,.62,2);br(-22,-42,-12,-34,6,HO,.6,3);for(var i=0;i<7;i++){ka(-30+i*8,1+(i%2)*2,3,4,EI[6]);ka(-29+i*8,5+(i%2)*2,1,2,EI[3])}}],
 axtgrab:[1896,1222,120,64,function(){[[-34,0,-.1],[0,3,.06],[34,0,-.03]].forEach(function(p,i){kl(p[0],p[1],15,6,FA.erde,{k:i,v:.6});br(p[0],p[1],p[0]+p[2]*40,p[1]-38,4,HO,.62,i,RU);br(p[0]-10,p[1]-27,p[0]+10,p[1]-28,4,HO,.5,i+4);kl(p[0]+9,p[1]-2,6,3,EI,{v:.6,rau:.2})});tafel(0,-62,68,[H.t('axt')],8,.02)}],
 spiess:[1392,884,40,96,function(){br(0,3,5,-66,4,HO,.62,1,RU);br(5,-66,7,-88,6,EI,.7,2,{zack:2});[[1,-20],[2,-34],[4,-48]].forEach(function(p,i){kl(p[0],p[1],7,6,E.gruenol,{v:.52,rau:.02,k:i});ka(p[0]+4,p[1]-2,3,3,H.C.rot[4])});tafel(6,-14,50,[H.t('spiess')],2)}],
 zweig:[704,640,60,16,function(){br(-22,-2,20,-6,3,E.rinde,.5,1);for(var i=0;i<9;i++)br(-16+i*4,-3-i*.4,-12+i*4,-3-i*.4+(i%2?6:-7),3,FA.laub,.6+(i%2)*.14,i);frucht(-2,-1,2);frucht(8,-8,1)}],
 schere:[960,734,40,14,function(){br(-14,-2,8,-9,3,EI,.66,1);br(-14,-9,8,-3,3,EI,.55,2);for(var a=0;a<TAU;a+=.2){pu(12+cos(a)*4,-11+sin(a)*3,EI[5]);pu(12+cos(a)*4,-2+sin(a)*3,EI[4])}}],
 brot:[1560,1290,70,26,function(){kl(0,-5,24,8,E.ton,{v:.56,rau:.03});kl(0,-8,20,5,E.oel,{v:.6,rau:.05});br(-6,-12,12,-18,10,H.C.stroh,.6,1);ka(6,-22,5,4,H.C.stroh[2]);ka(-16,-10,4,2,E.oliv[2])}],
 lampe:[1066,944,60,34,function(){kl(-2,-7,14,7,E.ton,{v:.6,rau:0});br(8,-9,18,-13,6,E.ton,.6,1);for(var a=0;a<TAU;a+=.12)ka(-18+cos(a)*4,-8+sin(a)*4,2,2,E.ton[3]);kl(-2,-13,5,2,E.dunkel,{v:.3,rau:0});tafel(2,-32,74,[H.t('lampe')],3,-.03)}],
 stein:[250,690,80,52,function(){quader(0,-20,20,21,5,.58);H.wort(H.t('stein1'),0,-36,1,FA.fels[0]);H.wort(H.t('stein2'),0,-24,1,FA.fels[0]);for(var i=0;i<9;i++)br(-20+i*5,3,-22+i*5.6,-5-hs(i,1,1)*7,2,FA.gras,.6,i)}],
 korbschuh:[652,1244,80,44,function(){for(var x=0;x<32;x++){var m=11+x*.16;for(var y=-m;y<=m;y++)pu(-28+x,-13+y+x*.05,T(E.korb,.6-y/m*.26+(x%4===3?-.2:((y+40>>2)+(x>>2)&1)?.05:-.07),x+90,y+90))}for(y=-15;y<=15;y++)for(x=-6;x<=6;x++)if(x*x/36+y*y/225<1)pu(5+x,-11+y*.95,x*x/36+y*y/225>.7?E.korb[5]:E.dunkel[1]);for(var i=0;i<15;i++)frucht(9+hs(i,1,3)*30,-4+hs(i,2,3)*7-(i<5?5:0),i);br(0,-10,14,-15,8,LE,.6,3);ka(5,-20,3,8,LE[1])},1],
 wickel:[790,560,60,30,function(){for(var i=0;i<4;i++)br(-22+i*2,-4-i*5,20+i*2,-5-i*5,6,E.netz,.5+i*.07,i,{zack:3});se(-8,-23,-10,1,0,3);se(10,-23,10,0,0,3)}],
 trichter:[446,1246,50,34,function(){for(var y=0;y<20;y++)for(var x=-13+y*.55;x<13-y*.55;x++)pu(x,-26+y,T(BZ,.62-x*.02-y*.01,x+40,y+40));ka(-2,-8,4,8,BZ[3]);for(x=-12;x<12;x++)pu(x,-26,E.dunkel[3]);kl(0,2,9,3,E.oel,{v:.6,rau:.2})}],
 urteil:[830,714,60,34,function(){for(var y=0;y<28;y++)for(var x=0;x<50;x++)pu(-25+x+y*.1,-28+y,KN[5+((x*3+y)%11===0?0:1)]);for(y=0;y<3;y++)ka(-18+y,-23+y*4,34-(y%2)*9,1,HO[1]);H.wort(H.t('urteil'),1,-14,1,H.C.rot[2]);kl(18,-1,4,3,H.C.rot,{v:.5,rau:.1})}],
 hocker:[1180,896,50,34,function(){for(var i=0;i<3;i++)br(-10+i*10,2-(i%2)*4,-7+i*7,-18,4,HO,.55,i);kl(0,-19,15,5,HO,{v:.7,rau:.03});ka(-4,-28,8,6,E.ton[4]);ka(-3,-28,6,2,E.dunkel[2])}],
 perucke:[1168,756,60,40,function(){br(0,3,0,-16,5,HO,.5,1,RU);for(var r=0;r<3;r++)for(var i=0;i<6-r;i++)locke(-12+r*2.4+i*4.8,-14-r*5-sin(i/(5-r)*3.14)*4,4.6,i+r*7);for(r=0;r<3;r++){locke(-15,-9+r*6,4,r);locke(15,-9+r*6,4,r+5)}}],
 leiterliegt:[1880,1290,130,22,function(){br(-54,-2,50,-14,5,HO,.6,1,RU);br(-50,6,54,-6,5,HO,.5,2,RU);for(var i=0;i<8;i++)if(i!==3&&i!==4)br(-46+i*13,-4-i*1.4,-42+i*13,5-i*1.4,4,HO,.66,i)}],
 ohr:[1240,730,50,18,function(){amphore(0,2,20,18,1);for(var i=0;i<8;i++)kl(-16+hs(i,1,8)*34,-1+zf(i,2,8)*8,4,3,E.ton,{k:i,v:.55,rau:.4})}],
 flasche:[620,770,50,22,function(){kl(-3,-6,12,6,E.gruenol,{v:.5,rau:0});br(7,-7,16,-9,5,E.gruenol,.6,1);ka(16,-11,4,5,H.C.bleich[5]);br(-9,-6,2,-7,5,KN,.8,2);ka(-9,-10,6,1,E.gruenol[5])}],
 rechen:[1650,640,90,18,function(){br(-36,-2,22,-9,4,HO,.62,1,RU);br(18,-18,26,0,5,HO,.55,2);for(var i=0;i<5;i++)if(i!==2)br(19+i*1.7,-16+i*4,30+i*1.7,-18+i*4,2,HO,.7,i)}],
 schatten:[1896,966,110,70,function(){pfahl(-26,34,['schat1','schat2'],98,4,.04);kl(20,-5,14,6,E.korb,{v:.5,rau:.05});ka(14,-14,12,6,BZ[4]);ka(16,-13,8,3,E.dunkel[1])}],
 muschel:[1730,1300,60,26,function(){for(var i=0;i<3;i++)amphore(-16+i*15,1,11,20+i*3,i,{offen:1,oel:1})}],
 kissen:[1010,424,60,24,function(){kl(0,-7,20,8,H.C.rot,{v:.55,rau:.05});ka(-21,-5,4,4,BZ[5]);ka(17,-5,4,4,BZ[5]);du(0,-10,.6);for(var i=0;i<10;i++)du(-5+i,-9+(i%2),.7)}],
 floete:[540,664,44,10,function(){br(-15,-1,14,-5,4,H.C.bleich,.7,1,RU);for(var i=0;i<4;i++)ka(-6+i*5,-4-i*.5,2,2,HO[0])}]};
function kram(b){szene(b);var L=[],n=0;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(/rutsch|sandale/.test(k)&&(S.oel===false||b.schnee))continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(y>420&&S.L.some(function(o){return hyp(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round((hs(n,S.s,61)-.5)*30);y+=round((hs(n,S.s,62)-.5)*14)}
  (function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>40?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // unterer Rand, so tief läuft niemand: Mauerreste, Agaven, Felsen gleich ins Bild gemalt
 if(S.w!==3)[90,430,760,1330,1690,1990].forEach(function(x,i){x+=round(zf(i,S.s,70)*100);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(320,130,160,110,function(){if(i%3===1)wall(-118+i*3,110,40+hs(i,S.s,71)*14,i+S.s,.4,{q:13,frei:function(x,y){return y<-20&&x>40+y}});else{var r=36+hs(i,S.s,71)*14;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.36);fels(-r*.2,-r*.4,r*1.05,r*.9,i+40+S.s,.44)}if(i%2&&!KT){DING.agave({k:i*2})}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Körbe und ein Krug, höchstens 108 × 74 ──
function haufen(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;if(f===2){amphore(-30,-10,26,54,1,{offen:1});amphore(33,-10,24,50,2,{offen:1});korb(-1,-16,36,28,2,3);korb(-23,4,38,28,2,17);korb(23,5,40,28,2,31);for(i=0;i<9;i++)frucht(-46+i*11,4+hs(i,1,5)*4,i)}
  else if(f===1){amphore(-32,-8,26,54,1,{offen:1});korb(-16,3,36,26,0,9);korb(24,5,40,28,1.3,31);for(i=0;i<7;i++)frucht(-42+i*12,4+hs(i,1,5)*4,i)}
  else{korb(-26,-2,34,24,0,3);for(var x=0;x<24;x++){var t=x/24,m=t<.3?4:4+pow3s((t-.3)*.7)*7;for(var y=-m;y<=m;y++)pu(4+x,-8+y,T(E.ton,.6-y/m*.26+(rau(x/5+50,y/4+50,2)-.5)*.16,x+60,y+60))}for(i=0;i<5;i++)kl(31+i*3,-3+zf(i,1,1)*9,3.4,3,E.ton,{k:i,v:.55,rau:.4});for(i=0;i<5;i++)frucht(-8+i*9,4+hs(i,1,5)*3,i)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],nb=S.L[0],go=S.L[1],do_=S.L[3],hs_=S.D[1],ri=S.D[2];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Silberlaub flirrt in der Krone Seiner Ehren
 teil(ri.x-40,ri.y-262,78,46,39,23,6,7,1.4,false,function(i){if(!i)return;for(var j=0;j<34;j++){var u=hs(j,1,5),p=u*5-i+1.5;if(p<0||p>1.7)continue;var x=(u-.5)*64+zf(j,2,5)*8,y=zf(j,3,5)*34,w=hs(j,4,5)*3;for(var t=0;t<6;t++)pu(x+cos(w)*t,y+sin(w)*t*.8,FA.laub[p<1?7:6])}});
 // Oliven fallen ins Netz und hüpfen einmal
 teil(nb.x+62,nb.y-66,30,96,15,0,8,9,2.3,false,function(i){if(!i)return;for(var j=0;j<2;j++){var t=i/7-j*.18;if(t<=0)continue;var y=t<.75?t*t*150:84-sin((t-.75)*12.5)*7;frucht(-8+j*11+(t>.75?(t-.75)*18:0),min(84,y),j+1)}});
 // Öl tropft von der Mühle in den Krug
 teil(go.x+58,go.y-20,12,22,6,0,6,8,.7,false,function(i){if(i)kl(0,2+i*i*.42,1.6,2+(i<3?1:0),E.oel,{v:.7,rau:0})});
 // Im Vorratsfass steigen Blasen auf, neben dem Schilfrohr
 teil(do_.x-8,do_.y-60,36,14,18,7,8,6,1.9,false,function(i){if(!i)return;[[-8,0,0],[2,2,2],[-2,-3,4]].forEach(function(p){var q=i-p[2];if(q<1||q>3)return;for(var a=0;a<TAU;a+=.3)pu(p[0]+cos(a)*(q+1),p[1]+sin(a)*(q*.6+.6),E.oel[a>3?6:2])})});
 // Lampe im Presshaus
 teil(hs_.x-76,hs_.y-90,40,40,20,6,8,5,0,true,function(i){var w=sin(i/8*TAU)*.24;se(0,-4,sin(w)*10,8,0,2);laterne(sin(w)*16,cos(w)*10+3,1)});
 return L}

function fassung(f){FA=FASS[f]||FASS.gruen;HF=H.FASSUNG[f]||H.FASSUNG.gruen;TR=FA===FASS.trocken;KT=FA===FASS.kalt}
G.AT3BETRIEBPLATZ.melde({id:'olive-grove',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b.fassung);var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;hain(g,b)},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||KT&&/oliv|zyp/.test(d.typ)?5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'olives',x:806,y:1040,r:40,male:function(g,f,h){an(h||H);if(!FA)fassung(S&&JSON.parse(S.k)[2]);haufen(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,go=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.D[1].x-40,y:290,r:240,farbe:f,kraft:k},{x:S.D[1].x+110,y:290,r:110,farbe:f,kraft:k*.8},{x:S.D[5].x-18,y:372,r:130,farbe:f,kraft:k},{x:go.x+100,y:go.y-60,r:250,farbe:f,kraft:k*.7}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
