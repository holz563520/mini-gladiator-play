// WAS DIE DATEI TUT: Kampfbild „Reed Cutter“ (RZ24, RAUBZUG_FAHRPLAN.md): Man hört immer jemanden im Schilf. Es ist nie jemand.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche. Boden und Bausteine nach dem Musterbild iron-mine.js.
//  oben: Schilfwand aus sieben Reihen Halmen (wand, hinten blass, vorn satt) mit drei Gassen, die ins Dunkle führen; Fuß der Wand bei fuss(x), rechts tritt sie für die Bucht mit dem Flachkahn zurück
//  Arbeitsweg: Gasse → schmaler Bohlenweg → Bindebock → Garben → Karren. Ein zweiter Bohlenweg endet in einer Lache, darin schwimmt ein Hut.
//  Boden: schwarzer Schlick, gemähte Streifen mit Stoppeln in Reihen, Halme liegen herum, Lachen. halm() malt jeden Halm, ob im Puffer Z oder in einem Bild. Kleinkram: KLEIN, rund drei Viertel liegen je Betrieb da (Seed).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={dunkel:F('060706 0b0d0a 12150f 1a1e15 262b1c 353b26'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wedel:F('35221d 523630 71503f 907058 b19376 cfb697 e5d3b8'),kolben:F('2a150c 41210f 5a2f16 74421f 8f5a30'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),blatt:F('1b3a1c 2c5628 437436 629247')};
var FASS={
 gruen:{matsch:F('1c1612 2a221b 392f26 483c31 574a3d 67594a 7a6a59 90806d'),nass:F('110f0e 1a1817 242221 302e2c 3d3b38 504f4a 6f716b'),streu:F('352814 4c3c1d 665329 806a38 9a834a b39c60 cab57b dfcf9f'),gras:F('1b2b13 28401b 385523 4a6b2b 5f8238 789a4a 95b361'),
  schilf:F('161e0e 26321a 3a4a20 536029 727837 93904a b3aa62 d0c384'),weit:F('4d6250 5f745c 74886a 8b9b7a a3ad8b b9bd9d'),wasser:F('0d1716 15231f 20332e 2f4a43 48665d 6d8c80 a4beb0'),pfad:F('241a13 33271d 44352a 554537 665545 786654 8b7864 a08d77'),fern:['7f98a0','668288','52706c']},
 trocken:{matsch:F('33251a 473525 5b4632 6f5740 836950 977c61 ac9175 c2a88b'),nass:F('231c17 32281f 40342a 504236 625244 786755 938270'),streu:F('5a451f 73592a 8c7038 a5884a bb9e5e ceb377 dfc892 eedcb2'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),
  schilf:F('2e2210 47371a 645026 826b34 a08746 bba25b d2bc77 e6d59b'),weit:F('8a7a56 9b8b63 ab9b71 bbab80 cabb90 d8caa2'),wasser:F('1a2a28 243b38 33504b 476660 5f8079 839f95 aec2b4'),pfad:F('3a2a1c 4f3b28 654d36 7a6045 8e7355 a28768 b69b7b c9b090'),fern:['c9b083','ad9468','8c7a54']},
 kalt:{matsch:F('201e1d 2f2c2a 3e3a38 4f4a47 605b57 736d68 88827c a09a93'),nass:F('17181b 222427 2f3236 3e4247 50555b 676d74 868e96'),streu:F('47402f 5d5540 746b52 8b8166 a1977b b5ab90 c8c0a7 dad4c0'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),
  schilf:F('2b2820 423d2f 5b5441 756c53 90866a a89e81 bfb69a d5ceb6'),weit:F('7d8a92 8d989e 9da7aa adb5b6 bdc3c2 cdd1ce'),wasser:F('1a2833 263a48 36505f 4a6878 648494 8aa6b2 b9ccd3'),pfad:F('2a2624 3a3532 4b4541 5d5651 706862 847c75 99918a afa8a0'),fern:['a3b2c4','8595a9','64748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(24),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var tor=j(880,12),L=[
  {typ:'zelt',x:w===4?j(560,10):j(440,16),y:j(596,8),r:50,mb:240,mh:260,g:1.16},
  {typ:'bank',x:j(610,8),y:j(1066,8),r:50,mb:300,mh:240},
  {typ:'zelt',x:j(1046,8),y:j(486,6),r:38,mb:300,mh:220,g:.86,nr:3},
  {typ:'lausch',x:j(1270,10),y:j(502,8),r:36,mb:260,mh:260},
  {typ:'gestell',x:w===4?j(440,6):j(346,12),y:w===3?j(1010,8):w===4?j(1152,4):j(1120,14),r:48,mb:320,mh:240},
  {typ:'schilf',x:j(1700,30),y:j(930,10),r:38,mb:240,mh:290,g:1},
  {typ:'schilf',x:j(330,24),y:j(925,10),r:34,mb:240,mh:270,g:.9,stiefel:1}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'huette',x:572,y:374,mb:360,mh:360},{typ:'shhh',x:1084,y:372,mb:300,mh:300},{typ:'zahl',x:1396,y:372,mb:300,mh:300},{typ:'kahn',x:1612,y:392,mb:320,mh:240,schatten:false}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=572+z()*26;y<(w===3?1180:1350);y+=96+z()*66)D.push({typ:['schilf','weide','schilf','zelt','schilf','stumpf','schilf'][(z()*7)|0],x:Math.round(i?2080-14-z()*140:14+z()*140),y:Math.round(y),mb:300,mh:400,g:.95+z()*.35})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,GA:[{x:236,w:44},{x:tor,w:62},{x:1806,w:46}],weg:b.strasse?R.wegY:null}}
function fuss(x){var u=(x-1612)/128;return 346+6*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*14-(u*u<1?56*(1-u*u)*(1-u*u):0)}
function bucht(x,y){return 64*(1-Math.hypot((x-1612)/136,(y-362)/76))}
// Bohlenwege: 0 von der mittleren Gasse zum Bindebock, 1 von der rechten Gasse in die Lache
var WEG=[[null,[870,590],[980,790],[800,1130]],[[1806,372],[1680,520],[1600,860],[1300,912]]];
function wegpunkt(t,n){var a=n?WEG[1][0]:[S.tor,350],W=WEG[n|0],b=W[1],c=W[2],d=W[3],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function kiesel(x,y,r,ramp,k){oval(x+r*.45,y+r*.45,r*1.25,r*.8,function(a,b){ton(a,b,.7)});oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
// Ein Halm: p = Punktmaler, Fuß x,y, Höhe h, Neigung n (nach oben stärker), Farbreihe r, Grundton v, Dicke w, Kopf ko (0 keiner, 1 Kolben, 2 Wedel), Blätter bl
function halm(p,x,y,h,n,r,v,w,ko,k,bl){var R=r.length,X=x,a,j,q,i,g=h/150;function f(u){u=Math.floor(u*R);return r[u<0?0:u>=R?R-1:u]}
 for(a=0;a<h;a++){q=a/h;X=x+n*q*q*h;var u=v+q*.44+(hs(k,a>>4,4)-.5)*.14,W=q>.82?1:w;for(j=0;j<W;j++)p(X+j,y-a,f(u-(j===W-1&&W>1?.15:0)))}
 for(var m=0;m<bl;m++){var a0=h*(.22+m*.2+hs(k,m,5)*.12),d=(m+k&1)?1:-1,le=(16+hs(k,m,6)*22)*g,X0=x+n*a0*a0/h;for(j=0;j<le;j++){q=j/le;i=y-a0-j*(1.2-q*1.25);p(X0+d*j*.8,i,f(v+a0/h*.4+.1-q*.1));if(q<.62)p(X0+d*j*.8,i+1,f(v+a0/h*.4-.06))}}
 if(ko===1){for(j=0;j<13*g+3;j++)for(i=0;i<4*g+1;i++)p(X-1+i,y-h-j+3,E.kolben[Math.max(0,Math.min(4,3-i+(hs(j,i,k)>.7?1:0)))]);for(j=0;j<6*g;j++)p(X+1,y-h-13*g-j,r[R-3])}
 else if(ko===2){var D=n<0?-1:1,l=(20+hs(k,1,7)*12)*g+4;for(j=0;j<l;j++){q=j/l;var cw=Math.sin(Math.PI*Math.min(1,q*.85+.12))*4.6*Math.max(.6,g),cx=X+D*q*q*11*g;for(i=-cw;i<=cw;i++)if(hs(i*2|0,j,k)<.8)p(cx+i+D*Math.abs(i)*.3,y-h-j+4+Math.abs(i)*.8,E.wedel[Math.max(0,Math.min(6,Math.floor(3.4-i/cw*1.3+q*1.2+(hs(j,i|0,k+1)-.5)*2.4)))])}}}

// ── Horizont und Schilfwand ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'5d8794 82a5a9 a9c1bb d3d9c6').split(' ').map(hex),x,y;
 for(y=0;y<240;y++)for(x=0;x<B0;x++){var w=rau(x/210+30,y/16,S.s+3)*.7+rau(x/60,y/7,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/170+(w>.55?.18:0),x,y))}
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var t=62+i*24+(rau(x/(190-i*40),i,S.s+7)-.5)*(70-i*14)+(rau(x/(i===2?9:21),i,S.s+8)-.5)*(i===2?15:9);for(var y=Math.max(0,t|0);y<240;y++){P(x,y,c);if(FA===FASS.kalt&&i<2&&y-t<6+rau(x/8,i,3)*14)P(x,y,E.schnee[y-t<4?5:3]);else{var l=(rau(x/16+y/30,y/20,S.s+i)-.5)*.3+(y-t<3?.16:0);if(l>.09)ton(x,y,1.1);else if(l<-.09)ton(x,y,.92)}}}});
 if(S.w===1)for(y=116;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(FA.wasser,.56+(rau(x/40,y/2.6,S.s)-.5)*.7,x,y));
 // Dunststreifen über dem Schilfmeer
 for(y=92;y<150;y++)for(x=0;x<B0;x++){var d=rau(x/130,y/9,S.s+12)-.42-Math.abs(y-118)/90;if(d>0&&hs(x>>1,y>>1,9)<d*2.6)ton(x,y,1.2)}}
function luecke(g,y){var t=(y-222)/124;return t<0?0:g.w*(.2+.8*Math.pow(t,1.3))}
// Gassen sind krumm: Man sieht nie, wo sie enden
function mitte(g,y){var t=Math.max(0,Math.min(1,(354-y)/132));return g.x+Math.sin(t*2.6)*30*t*(g.x>1000?-1:1)}
function wand(b){var x,y,i,l,s=S.s,z=S.R.zufall(31),g;
 // Grund: Dunkel zwischen den Halmen, nach oben heller
 for(x=0;x<B0;x++){var u=fuss(x),o=150+(rau(x/40,1,s+20)-.5)*26;for(y=o|0;y<u;y++)P(x,y,T(FA.schilf,.03+Math.max(0,(210-y)/60)*.3+(rau(x/2.1,y/50,s+21)-.5)*.26,x,y))}
 // Gassen: Boden mit Bohlen, hinten verschluckt es alles
 S.GA.forEach(function(g,n){for(y=222;y<354;y++){var h=luecke(g,y)+7,t=(y-222)/126,X0=Math.round(mitte(g,y));for(x=-Math.ceil(h);x<=h;x++){var br=Math.abs(x)<h*.46,q=Math.pow(t,.55)*13,fuge=q%1<.2;P(X0+x,y,br&&t>.12?T(FA===FASS.trocken?C.bleich:C.grau,-.1+t*.56-(fuge?.2:0)+(hs(q|0,n,3)-.5)*.16*t,g.x+x,y):T(FA.matsch,-.14+t*.42+(hs(x>>1,y>>1,2)-.5)*.1,g.x+x,y))}}});
 for(l=0;l<7;l++){var t=l/6,r=l<2?FA.weit:FA.schilf,w=l<3?1:l<5?2:3,d=1.9+t*2.5;for(x=-10+z()*d;x<B0+10;x+=d*(.55+z()*.9)){u=fuss(x);y=204+t*(u-204)+z()*5;var zu=0;for(i=0;i<3;i++){g=S.GA[i];if(Math.abs(x-mitte(g,y))<luecke(g,y)+(z()-.5)*9*t)zu=1}var k=(x*7|0)+l*977,h=(58+t*112)*(.78+z()*.42)*(.72+.5*rau(x/95,l,s+22));if(zu)continue;var ko=z()<.3+t*.12?2:z()<.09?1:0;
   halm(P,x,y,h,(z()-.42)*.22,r,(l<2?.16-l*.05:-.02+t*.05)+(z()-.5)*.2,w,ko,k,l<2?0:l<4?2:3);if(b.schnee&&z()<.5){var X=x+3;for(i=0;i<4+t*5;i++)for(var j=0;j<2+t;j++)P(X-2+i,y-h-j+1,E.schnee[4+(j&1)])}}}
 // Fuß: Bülten und dunkler Saum, damit die Wand im Schlick steht
 for(i=0;i<420;i++){x=z()*B0;u=fuss(x);zu=S.GA.some(function(g){return Math.abs(x-g.x)<g.w+4});if(zu)continue;halm(P,x,u+z()*7,16+z()*30,(z()-.5)*.9,FA.schilf,.08+z()*.2,2,0,i,1)}}

// ── Boden ──
var MAT;
function strecke(W,x,y){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}return d}
function boden(b){var GR=8,Y0=280,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,W=[],V=[];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++){W.push(wegpunkt(i/30,0));V.push(wegpunkt(i/30,1))}W.push([900,1150],[1020,1180]);
 var bk=S.L[1],schnee=!!b.schnee,tr=FA===FASS.trocken;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d0=strecke(W,x,y),d1=strecke(V,x,y),d=Math.min(d0,d1+14);
  var pf=50+rau(x/70,y/60,s+1)*30-d;pf=Math.max(pf,100-Math.hypot((x-bk.x-90)*.62,(y-bk.y)*1.5));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);
  var ra=Math.min(x,B0-x)/260,ru=(Z0-y)/190;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.36+Math.max(0,1-ru)*.3-(tr?.1:0);      // Seggen am Rand
  fe[2][o]=rau(x/260+y/500,y/120,s+5)*.72+rau(x/70,y/40,s+6)*.28+Math.max(0,1-(y-350)/190)*.1-Math.max(0,1-Math.hypot((x-1040)/330,(y-800)/110))*.22;      // gemäht: Stoppeln, in der Mitte des Platzes zertreten
  fe[3][o]=rau(x/200,y/80,s+7)*.62+rau(x/52,y/24,s+8)*.38+Math.max(0,1-Math.abs(d0-62)/34)*(x<900&&y>540&&y<850?.42:.1)+(tr?-.12:0);      // nasser Schlick, gern neben den Bohlen
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.16+(rau(x/90,y/60,s+10)-.5)*.1;
  fe[5][o]=Math.max(-60,S.w>1?S.R.nass(x,y):-60,bucht(x,y));fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   if(y<354&&S.GA.some(function(g){return Math.abs(x-mitte(g,y))<luecke(g,y)}))continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.matsch,na=z[5]+(rau(x/60,y/44,s+80)-.5)*42;
   if(z[5]>-59&&na+fr*18>0){m=5;r=na<9+a1*8?FA.nass:FA.wasser;v=.3+(na<14?.12:0)+(rau(x/34,y/3,s+81)-.5)*.62+z[4];if(na+fr*18<3){r=FA.nass;v=.86}}
   else if(z[0]+fr*24>0){m=1;r=FA.pfad;v=.44+l1*.24+l2*.36+(a3-.5)*.1}
   else if(z[1]+fr*.2>.84){m=2;r=FA.gras;v=.4+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[3]+fr*.12>.685){m=4;r=FA.nass;v=.42+l2*.5+l1*.12+(rau(x/26,y/4,s+82)>.68?.22:0)}
   else if(z[2]+fr*.16>.56){m=3;r=FA.streu;v=.26+l1*.24+l2*.3+(a3-.5)*.18+(a1-.5)*.14;if(a1+a3<.86||a2<.26){r=FA.matsch;v=.42+l1*.3+l2*.4}}
   else v=.46+l1*.3+l2*.5+l3*.07+(a3-.5)*.08;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-14&&m<5)v-=.1;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08;else if(m===4)v-=.12;else if(n===4)v+=.1}}
   var df=y-F0[x];if(df<34)v-=.24*(1-df/34);v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function bohle(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr),r=H.FASSUNG[S.fn].brett===C.holz?C.grau:H.FASSUNG[S.fn].brett;for(var a=-l/2-2;a<l/2+4;a+=.9){P2(cx+a*c+2,cy+a*d+w/2+1,.55);P2(cx+a*c+2,cy+a*d+w/2+2,.62);P2(cx+a*c+2,cy+a*d+w/2+3,.75)}function P2(x,y,f){ton(x,y,f)}
 for(a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(rau(a/9+k,e/4,k)<.13||l/2-Math.abs(a)<hs(e+20,k,2)*5)continue;P(x,y,T(r,v+(rau(a/26,e/2,k+1)-.5)*.34+(e<-w/2+1.6?.13:e>w/2-1.8?-.2:0)-(rau(a/11+9,k,31)>.74?.16:0),x,y))}}
function lache(x0,y0,rx,ry,k){oval(x0,y0,rx*1.3,ry*1.45,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.45)+(rau(x/17,y/9,k+30)-.5)*.62;if(r<.94){var c=T(FA.wasser,.34+(y-y0)/ry*.16+(rau(x/28,y/3.4,k+33)-.5)*.8,x,y);if(r>.85&&v<0)c=FA.matsch[0];P(x,y,c);MAT[y*B0+x]=5}else if(r<1.24&&mat(x,y)!==5&&mat(x,y)!==9)P(x,y,T(FA.nass,(r<1?.5:.34+(r-1)*.9)+(v>0?.14:0),x,y))})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,dx,dy,n,s=S.s,g=FA.streu;
 (S.PF=[[1130,936,60,20,'sichel'],[1262,924,92,28,'ende'],[540,776,50,17],[1530,772,58,17],[700,580,44,14],[1420,1196,70,22,'versteck'],[580,1332,62,19],[1010,1294,80,20],[1820,1090,54,17],[1180,610,40,12],[200,740,48,15]]).forEach(function(p,k){if(p[4]==='sichel')return;if(mat(p[0],p[1])===5||!p[4]&&hs(k,s,42)<.16||b.schnee&&!p[4]&&k%2)return;if(S.weg&&Math.abs(p[1]-S.weg(p[0]))<60&&!p[4])return;lache(p[0],p[1],p[2],p[3],k);p[5]=1});
 // Stoppeln in Reihen, wie die Sichel ging: schräg angeschnitten, oben hell
 for(j=0;j<92;j++)for(i=0;i<232;i++){x=i*9+(hs(i,j,s+1)-.5)*5+(j&1?4:0);y=352+j*11.8+Math.sin(x/190+j*.12)*9+(hs(i,j,s+2)-.5)*3.4;m=mat(x,y);if(m!==3&&!(m===0&&hs(i,j,s+3)<.05))continue;if(hs(i,j,s+4)<.24)continue;n=4+hs(i,j,s+5)*5|0;ton(x+2,y+1,.6);ton(x+3,y+1,.7);ton(x+4,y+2,.8);for(t=0;t<n;t++){q=Math.min(6,2+t*3.4/n+hs(i,j,6)*1.2|0);P(x,y-t,g[q]);P(x+1,y-t,g[Math.max(0,q-2)])}P(x,y-n,g[7]);P(x+1,y-n+(i&1),g[6])}
 // Halme liegen, wo sie gefallen sind: in Schwaden, alle fast gleich ausgerichtet
 for(i=0;i<1500;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m>4&&(m!==5||i%9)||m!==3&&i%4)continue;t=(rau(x/300,y/200,s+16)-.5)*2+(z()-.5)*.5;n=7+z()*17;dx=Math.cos(t);dy=Math.sin(t)*.55;q=2+z()*3|0;for(j=0;j<n;j++){P(x+j*dx,y+j*dy,g[Math.min(6,q+(j>n-3?1:0))]);ton(x+j*dx+1,y+j*dy+1,.72)}}
 // zwei schmale Bohlenwege, hie und da fehlt eine
 for(m=0;m<2;m++){n=m?66:80;for(i=0;i<n;i++){t=(i+.4)/n;p=wegpunkt(t,m);if(mat(p[0],p[1])===9||hs(i,s,41+m)<(Math.abs(p[1]-800)<60?.36:.07)||m&&i>n-7&&i%2)continue;q=wegpunkt(Math.min(1,t+.01),m);var ri=Math.atan2(q[1]-p[1],q[0]-p[0]),fl=Math.abs(Math.sin(ri))<.6,k=i+m*200;
   bohle(p[0]+(z()-.5)*4,p[1]+(z()-.5)*2,fl?34+z()*7:50+z()*10,fl?9:9.4,fl?Math.PI/2-.35+(z()-.5)*.14:Math.max(-.4,Math.min(.4,(ri-Math.PI/2)*.6))+(z()-.5)*.12,k,.5+z()*.16)}}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2&&mat(x,y)!==5)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 lacheFuer('sichel');function lacheFuer(n){S.PF.forEach(function(p,k){if(p[4]===n&&mat(p[0],p[1])!==5){lache(p[0],p[1],p[2],p[3],k);p[5]=1}})}
 // Kleinzeug im Schlick
 for(i=0;i<9000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.4){ton(x,y,1.2);ton(x+1,y,1.12);ton(x+1,y+1,.78)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<130;i++){x=z()*B0;y=380+z()*1040;m=mat(x,y);if(m<5&&Math.hypot((x-1040)/800,(y-800)/420)>z())kiesel(x,y,1.6+z()*3,FA.matsch,i)}
 // Zwei Fährten: einer ging zur rechten Gasse. Ab der Hälfte ging noch jemand hinterher, barfuß, und er kam von nirgends
 function spur(t,o,bar){x=1130+t*560+Math.sin(t*7)*24;y=1130-t*560-Math.sin(t*3)*120;x+=o;if(mat(x,y)>4)return;if(bar){oval(x,y,2.8,4.4,function(a,c){ton(a,c,.68)});for(var e=0;e<4;e++)ton(x-3+e*2,y-6+(e&1),.62)}else{oval(x,y,3.8,5.6,function(a,c,u,v){ton(a,c,v<-.2?.7:.84)});oval(x,y+6,3.2,1.2,function(a,c){ton(a,c,1.14)})}}
 for(i=0;i<34;i++){spur(i/34,i&1?7:-7,0);if(i>14)spur(i/34-.012,(i&1?-1:1)*15+4,1)}
 for(i=0;i<7;i++){var ax=S.tor+(z()-.5)*60,ay=392,bx=[520,760,1010,640,1160,900,1330][i],by=[700,860,930,930,1080,980,1160][i],l=Math.hypot(bx-ax,by-ay)/27;for(j=1;j<l;j++){t=j/l;x=ax+(bx-ax)*t+Math.sin(t*3+i)*26+(j&1?6:-6);y=ay+(by-ay)*t;if(mat(x,y)>4)continue;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.74:.86)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}}
 // Seggen und junges Schilf an Rand, Ufer und Lachen
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2)continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 var RO=[];S.PF.forEach(function(p,k){if(p[5])for(i=0;i<(p[4]==='ende'?7:12);i++){t=(i+.5)/12*Math.PI+Math.PI+(hs(i,k,3)-.5)*.3;RO.push([p[0]+Math.cos(t)*p[2]*1.12,p[1]+Math.sin(t)*p[3]*1.1,14+hs(i,k,4)*24])}});
 if(S.w>1)for(i=0;i<2600;i++){x=z()*B0;y=380+z()*1050;t=S.R.nass(x,y);if(t>-16&&t<14)RO.push([x,y,26+z()*46])}
 for(i=0;i<46;i++){t=i/46*Math.PI;x=1612+Math.cos(t)*138;y=362+Math.sin(t)*78;if(Math.abs(x-1612)>50)RO.push([x+(z()-.5)*12,y+(z()-.5)*8,22+z()*46])}
 RO.sort(function(p,q){return p[1]-q[1]}).forEach(function(p,i){halm(P,p[0],p[1],p[2],(hs(i,1,8)-.5)*.6,FA.schilf,.1+hs(i,2,8)*.2,p[2]>40?2:1,p[2]>50&&i%5===0?1:0,i,p[2]>24?1:0)});
 // Seerosen in der Bucht und in den großen Lachen
 [[1560,388],[1668,400],[1536,362],[1690,366],[1214,934],[1378,1204],[1466,1190]].forEach(function(p,k){if(b.schnee||mat(p[0],p[1])!==5)return;oval(p[0],p[1],9,4,function(x,y,u,v){if(u>0&&Math.abs(v)<u*.4)return;P(x,y,E.blatt[Math.max(0,Math.min(3,2-v*1.4+(hs(x>>1,y,k)-.5)|0))])});if(k%3===0){P(p[0],p[1]-2,E.wedel[6]);P(p[0]+1,p[1]-2,E.schnee[5]);P(p[0]-1,p[1]-3,E.schnee[5]);P(p[0]+2,p[1]-3,E.wedel[5])}});
 kritzel('schlamm',560,915);
 function kritzel(t,x,y){if(mat(x,y)>4)return;var c=H.leinwand(180,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),90,2,16,'#000');var d=g.getImageData(0,0,180,24).data;for(var j=0;j<24;j++)for(var i=0;i<180;i++)if(d[(j*180+i)*4+3]>110)for(var e=0;e<4;e++){var X=x-180+i*2+(e&1),Y=y-20+j*2+(e>>1)+Math.sin(i/21)*3;ton(X,Y,.55);if(e>1)ton(X,Y+2,1.16)}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function tafel(x,y,b,h,t,k,s,r){H.schild(x,y,b,h,t.map(function(q){return[H.t(q[0]),q[1]]}),{k:k,schief:s||0,r:r||C.bleich})}
function strich(ax,ay,bx,by,w,r,v,v2){var n=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)))||1,R=r.length;for(var i=0;i<=n;i++){var t=i/n,q=Math.floor((v+(v2-v)*t)*R);for(var j=0;j<w;j++)H.punkt(ax+(bx-ax)*t+j,ay+(by-ay)*t,r[Math.max(0,Math.min(R-1,q-(j&&j===w-1?1:0)))])}}
function wedel(x,y,n,g,k){for(var j=0,l=16*g+hs(k,1,7)*8;j<l;j++){var q=j/l,w=Math.sin(Math.PI*Math.min(1,q*.85+.12))*4.4*g,X=x+n*q*q*12*g;for(var i=-w;i<=w;i++)if(hs(i*2|0,j,k)<.8)H.punkt(X+i,y-j+Math.abs(i)*.8,E.wedel[Math.max(0,Math.min(6,Math.floor(3.4-i/w*1.3+q*1.4+(hs(j,i|0,k)-.5)*2.4)))])}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,C.eisen[4]);H.kasten(x-6,y-1,12,2,C.eisen[4]);H.kasten(x-5,y+1,10,12,C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,C.eisen[3])}
function sichel(x,y,g,w,k){for(var a=0;a<=1;a+=.02){var q=w-2.5+a*3.6,d=(1-Math.pow(a,2.2))*4.4*g+1;for(var i=0;i<d;i++)H.punkt(x+Math.cos(q)*(13*g-i),y+Math.sin(q)*(13*g-i),C.eisen[i<1.2?7:i<d-1.4?5:3])}var ax=x+Math.cos(w-2.5)*12*g,ay=y+Math.sin(w-2.5)*12*g;br(ax,ay,ax+Math.cos(w-1)*16*g,ay+Math.sin(w-1)*16*g,4.4*g,C.holz,.66,k,{rund:1})}
function stiefel(x,y,d,k){H.kasten(x-4,y-20,9,16,C.leder[3]);H.kasten(x-4,y-20,3,16,C.leder[5]);H.kasten(x-5,y-21,11,3,C.leder[5]);H.kasten(d>0?x-4:x-12,y-6,17,6,C.leder[3]);H.kasten(d>0?x-4:x-12,y-6,17,2,C.leder[4]);H.kasten(d>0?x-4:x-12,y,17,1,C.leder[0]);H.dunkel(x+2,y-12,.6);H.dunkel(x+1,y-9,.6)}
function korb(x,y,b,h,k){for(var j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(var i=-w;i<w;i++)H.punkt(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j<3?.18:0),i+80,j))}for(j=-4;j<=4;j++)for(i=-b/2;i<b/2;i++)if(i*i/(b*b/4)+j*j/18<1)H.punkt(x+i,y-h+j,E.dunkel[j<0?1:3])}
// Garbe im Querschnitt: lauter hohle Halmenden. Dahinter läuft das Bündel schräg nach hinten
function bund(x,y,r,k,l){var i,a,q;for(i=l;i>0;i--){var X=x+i*.8,Y=y-i*.46;for(a=-r;a<=r;a++){q=Math.sqrt(r*r-a*a);H.punkt(X+a,Y-q,T(FA.streu,.62-a/r*.22-(i%19<3?.34:0)+(hs(a+40|0,k,2)-.5)*.3,a+60,k));if(a>0)H.punkt(X+q,Y+a,T(FA.streu,.26+(hs(a+40|0,k,3)-.5)*.24-(i%19<3?.16:0),a+90,k))}}
 for(var v=-r;v<=r;v++)for(var u=-r;u<=r;u++){q=Math.hypot(u,v)/r;if(q>1)continue;var m=(u+40+((v+40>>2)&1)*2)&3,n=(v+40)&3,c=q>.88?.36:m<3&&n<3?(m===1&&n===1?.1:.74-u/r*.12-v/r*.14):.24;H.punkt(x+u,y+v,T(FA.streu,c+(hs(u+40>>2,v+40>>2,k)-.5)*.2,u+60,v+60))}}
// Garben, zusammengestellt wie ein Zelt
function zelt(g,k,tuer){var N=[],i;for(i=0;i<330;i++){var a=hs(i,1,k)*TAU;N.push([Math.cos(a)*48*g+(hs(i,2,k)-.5)*8,Math.sin(a)*11*g,Math.cos(a),i])}N.sort(function(p,q){return p[1]-q[1]});
 for(i=0;i<70;i++){var u=(hs(i,5,k)-.5)*2;strich(u*4*g,-92*g,u*(30+hs(i,6,k)*8)*g,-(116+hs(i,7,k)*16)*g,1,FA.streu,.4,.7);if(i%2)wedel(u*31*g,-(116+hs(i,7,k)*14)*g,u<0?-1:1,.8*g,i+k)}
 N.forEach(function(p){var i=p[3],garbe=Math.floor((p[0]/(48*g)+1)*3.4),v=.5-p[2]*.2+(hs(i,3,k)-.5)*.3+(hs(garbe,9,k)-.5)*.16;strich(p[0],p[1],p[0]*.09,-96*g,i%3?2:3,FA.streu,v-.12,v+.16)});
 if(tuer)for(var y=-54*g;y<8*g;y++){var h=17*g*(1-Math.pow(-Math.min(0,y)/(54*g),1.3));for(var x=-h;x<h;x++)if(h-Math.abs(x)>hs(x|0,y>>3,k)*4)H.punkt(x+4,y,E.dunkel[y>-4?3:y>-12&&hs(x>>1,y>>1,4)>.6?2:hs(x>>1,y>>1,5)>.8?1:0])}
 [[96,5],[58,20]].forEach(function(q,n){if(n&&tuer)return;var w=n?q[1]*g:7*g;for(var j=0;j<3;j++)for(var x=-w;x<=w;x++)H.punkt(x,-q[0]*g+j*2+Math.sqrt(Math.max(0,1-x*x/w/w))*3,C.seil[((x>>1)+j)%3+(x<0?3:1)])});
 for(i=0;i<22;i++){var X=(hs(i,11,k)-.5)*112*g,Y=4+hs(i,12,k)*8;strich(X,Y,X+(hs(i,13,k)-.5)*26,Y-(hs(i,14,k)-.3)*7,1,FA.streu,.6,.8)}}
function busch(g,k,n){for(var i=0;i<n;i++){var t=i/n,x=(hs(i,1,k)-.5)*96*g,h=g*(96+hs(i,2,k)*92)*(1-Math.abs(x)/(130*g));halm(H.punkt,x,-10+t*13,h,(hs(i,3,k)-.5)*.3+x/(280*g),FA.schilf,.02+t*.16+(hs(i,4,k)-.5)*.14-x/(600*g),t>.5?3:2,i%3===0?2:i%13===4?1:0,k+i,t>.3?3:1)}}

// ── Große Dinge ──
var DING={
 zelt:function(d){zelt(d.g||1,d.k,1);if(d.nr){br(-64,4,-63,-24,4,C.holz,.5,1);tafel(-66,-50,96,28,[['zelt1',1],['zelt2',1]],5,.03)}else if(d.hp){for(var i=0;i<2;i++)H.klumpen(28+i*17,5,5,3,C.leder,{v:.5,k:i});sichel(52,-6,.9,1.1,2)}},
 // Hütte auf Pfählen, ganz aus Schilf. Drinnen Licht, zwei Becher, einer dampft
 huette:function(d,b){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<6;i++)balken(-96+i*38,6,-95+i*38,-26,9,.36,d.k+i);
  for(x=-104;x<=104;x++)for(y=-142;y<-20;y++){var g=Math.floor((x+104)/13),q=(x+104)%13/13;H.punkt(x,y,T(FA.streu,.56-Math.abs(q-.42)*.5+(rau(x/1.7+30,y/40+20,d.k)-.5)*.42+(hs(g,1,d.k)-.5)*.12-(y<-128?.24:0)-(x>70?.08:0),x+120,y+160))}
  [-116,-74,-34].forEach(function(y,n){br(-106,y,106,y+1,6,f.holz,.56,n,{rund:1});for(i=0;i<17;i++)H.seil(-100+i*13,y-4,-97+i*13,y+4,0,2)});
  for(x=8;x<58;x++)for(y=-102;y<-22;y++)H.punkt(x,y,T(E.dunkel,.12+(y>-40?.25:0)+(hs(x>>1,y>>1,3)-.5)*.2,x,y+110));br(4,-20,4,-108,8,f.holz,.55,1,{rund:1});br(61,-20,61,-108,8,f.holz,.45,2,{rund:1});br(-2,-108,68,-109,9,f.holz,.6,3,{rund:1});
  // Vorhang aus Schilf, einen Spalt offen
  for(i=0;i<16;i++)strich(9+i*2.3,-103,9+i*2.3-(i>9?(i-9)*1.6:0),-30-hs(i,2,d.k)*8,2,FA.streu,.5,.34);
  H.kasten(-78,-106,48,36,E.gelb[1]);H.kasten(-76,-104,44,32,E.gelb[2]);H.kasten(-70,-100,30,22,E.gelb[3]);br(-82,-108,-26,-108,6,f.holz,.6,7);br(-82,-69,-26,-69,8,f.holz,.66,8);br(-54,-106,-54,-70,4,f.holz,.45,9);[-72,-42].forEach(function(x,i){H.kasten(x,-80,9,8,C.leder[3]);H.kasten(x,-80,9,2,C.leder[5]);H.kasten(x+9,-78,2,4,C.leder[3]);if(i)for(var j=0;j<9;j++)H.punkt(x+4+Math.sin(j)*1.6,-83-j,C.knochen[5])});
  // Sicheln: die dritte fehlt, der Umriss ist noch warm
  br(-104,-52,-10,-53,5,C.holz,.4,12);[-92,-66].forEach(function(x,i){sichel(x,-40,.72,.5,i)});for(i=0;i<20;i++){var a=-2+i/19*3.4;H.punkt(-38+Math.cos(a)*9,-40+Math.sin(a)*9,E.kreide[2])}
  for(i=0;i<9;i++)br(-112+i*28,-20,-86+i*28,-20,12,f.brett,.6-i*.02,i+20,{zack:3});for(i=0;i<3;i++)br(14-i*3,-13+i*8,56+i*3,-13+i*8,7,f.brett,.56-i*.05,i+40);
  H.dach(0,-214,266,84,FA.streu,d.k,{oben:170,lage:13,halm:7});for(i=0;i<34;i++){x=-86+i*5.2;strich(x,-206,x+(hs(i,3,d.k)-.5)*16,-222-hs(i,4,d.k)*12,2,FA.streu,.5,.8)}br(-92,-210,92,-211,6,f.holz,.6,41,{rund:1});
  tafel(2,-140,170,32,[['huette1',1],['huette2',1]],d.k%30,-.015);balken(108,-16,110,-128,7,.5,30);br(108,-124,130,-125,5,C.holz,.6,2,{rund:1});laterne(128,-116,1);
  H.kasten(16,2,44,9,E.korb[3]);H.kasten(16,2,44,2,E.korb[5]);H.wort(H.t('matte'),38,1,1,C.holz[0])},
 // Das große Schild. Die Glocke daneben trägt eine Socke, damit sie sich benimmt
 shhh:function(d){var i;balken(-78,4,-75,-176,12,.5,d.k);balken(78,4,75,-178,12,.44,d.k+1);H.schild(0,-178,194,88,[[H.t('shhh'),4]],{k:d.k%50,schief:-.02});tafel(6,-84,118,19,[['shhh2',1]],4,.03);
  balken(-100,-186,102,-188,9,.6,d.k+2);for(i=0;i<3;i++){H.seil(-85,-190+i*4,-68,-189+i*4,0,2);H.seil(67,-191+i*4,84,-192+i*4,0,2)}H.dach(0,-208,228,20,FA.streu,d.k,{oben:206,lage:10,halm:6});
  H.seil(96,-184,97,-168,0,3);for(i=0;i<26;i++){var w=6+i*.22+(i>20?1.6:0);for(var x=-w;x<=w;x++)H.punkt(97+x,-168+i,T(i%8<4?C.knochen:C.rot,.62-x/w*.24,x+20,i))}H.klumpen(104,-140,8,5,C.knochen,{v:.6,rau:.08});H.seil(88,-162,106,-162,2,2);
  for(i=0;i<15;i++)strich(-104+i*4,4,-106+i*4.3+(hs(i,1,3)-.5)*8,-16-hs(i,2,3)*18,2,FA.schilf,.2,.6)},
 // Zähltafel mit Kreide
 zahl:function(d){var i;balken(-72,4,-70,-172,11,.5,d.k);balken(72,4,70,-172,11,.44,d.k+1);for(i=0;i<8;i++)br(-84,-154+i*13.6,84,-153+i*13.6,14.5,C.rinde,.34+hs(i,1,d.k)*.12,d.k+i+4,{zack:3,nagel:[14,154]});br(-90,-166,90,-168,9,C.holz,.6,d.k+3,{zack:3});br(-88,-44,88,-45,7,C.holz,.5,d.k+15);
  H.wort(H.t('zahl1'),0,-150,1,E.kreide[3]);H.wort(H.t('zahl2'),0,-108,1,E.kreide[3]);[[9,-134],[10,-92]].forEach(function(p,r){for(i=0;i<p[0];i++){var g=i/5|0,x=-34+g*36+i%5*5;if(i%5<4)for(var a=0;a<14;a++)H.kasten(x+(a>8&&i%2?1:0),p[1]+a,2,1,E.kreide[(i===9)?3:1+(a+i)%2]);else for(a=0;a<24;a++)H.kasten(x-24+a,p[1]+11-a*.4,1,2,E.kreide[2])}});
  tafel(0,-68,84,18,[['zahl3',1]],3,-.05);H.kasten(52,-52,9,5,E.kreide[3]);H.kasten(60,-52,3,5,E.kreide[1]);H.klumpen(-56,-50,9,4,C.knochen,{v:.4,rau:.2})},
 // Flachkahn in der Bucht: die Stange steht senkrecht im Wasser, als hielte sie jemand
 kahn:function(d){var i,x,y,r=C.rinde;for(x=-96;x<=96;x++){var u=x/96,o=-10-u*u*u*u*13-(u>0?u*4:0),h=17-Math.pow(Math.abs(u),5)*9;for(y=0;y<h;y++)H.punkt(x,o+y,T(r,.56-y/h*.3+(rau(x/28+20,y/2.4,d.k)-.5)*.4+(y<2?.24:0)-(y%6===5?.14:0),x+100,y));for(y=-7;y<0;y++)if(Math.abs(u)<.9)H.punkt(x,o+y*(1-u*u),T(E.dunkel,.5+(y+7)*.05,x+100,y+9))}
  for(x=-92;x<=92;x+=1){u=x/96;H.kasten(x,-17-Math.pow(u,4)*8-(u>0?u*4:0),1,3,r[7])}[-40,30].forEach(function(x,i){br(x-7,-19,x+8,-13,8,C.holz,.6,i)});
  for(i=0;i<46;i++){var X=-28+hs(i,1,3)*46;strich(X,-15-hs(i,2,3)*12,X+32,-19-hs(i,3,3)*12,2,FA.streu,.4+hs(i,4,3)*.3,.8)}for(i=0;i<9;i++)wedel(38+hs(i,5,3)*14,-18-hs(i,6,3)*10,1,.7,i);H.seil(-4,-32,2,-12,2,3);
  strich(-66,-14,-62,-128,4,C.holz,.6,.75);H.klumpen(-62,-130,4,3,C.holz,{v:.7,rau:0});
  for(i=0;i<70;i++){X=-104+hs(i,7,4)*208;H.kasten(X,9+hs(i,8,4)*5,4+hs(i,9,4)*12,1,FA.wasser[i%3?1:5])}
  balken(122,18,121,-46,6,.5,3);H.seil(94,-20,120,-32,8,3);tafel(98,-74,112,30,[['kahn1',1],['kahn2',1]],d.k%20,.04)},
 // Horchposten: Trichter aus Weide, zur Wand gerichtet, davor ein Hocker und ein Kissen mit Abdruck
 lausch:function(d){var i,a,t;balken(4,4,2,-92,11,.5,d.k);balken(-22,4,0,-40,7,.42,d.k+1);balken(28,3,4,-40,7,.38,d.k+2);
  for(t=0;t<=1;t+=.006){var r=5+t*t*32,X=-44+t*84,Y=-86-t*40;for(a=0;a<TAU;a+=.5/r+.02){var u=Math.cos(a)*r*.42,v=Math.sin(a)*r;H.punkt(X+u*.8+v*.34,Y+v*.9-u*.3,T(E.korb,.48-Math.sin(a)*.24-Math.cos(a)*.1+((Math.floor(t*22)+Math.floor(a*3.2))&1?.08:-.09),X+60,Y+200))}}
  for(a=0;a<TAU;a+=.012)for(i=0;i<37;i++){u=Math.cos(a)*i*.42;v=Math.sin(a)*i;H.punkt(40+u*.8+v*.34,-126+v*.9-u*.3,i>34?E.korb[a>3?6:4]:T(E.dunkel,.06+i/37*.5+(((i>>2)+Math.floor(a*3.2))&1?.08:0),u+60,v+60))}
  br(-44,-86,-60,-78,6,C.leder,.6,3,{rund:1});H.klumpen(-61,-77,5,5,C.leder,{v:.6,rau:0});br(-8,-92,16,-100,6,C.eisen,.5,4);
  [-72,-50].forEach(function(x){br(x,3,x+2,-22,4,C.holz,.5,5)});br(-80,-24,-42,-24,8,C.holz,.66,6);H.klumpen(-61,-31,16,5,C.rot,{v:.5,rau:.05});H.klumpen(-61,-33,8,2.4,C.rot,{v:.24,rau:0});
  tafel(24,-46,116,30,[['lausch1',1],['lausch2',1]],d.k%40,.02)},
 // Bindebock: zwei Kreuze, darin das Bündel mit der Würgekette
 bank:function(d){var i,x,y;[-48,40].forEach(function(x,i){balken(x-22,4,x+20,-70,9,.4,d.k+i)});
  for(y=-13;y<=13;y++)for(x=-78;x<=70;x++){var q=y/13;H.punkt(x,-46+y+Math.abs(x)*.02,T(FA.streu,.6-q*.26+(rau(x/50+20,y/1.3+20,d.k)-.5)*.5-(Math.abs(x+10)<4?.2:0),x+90,y+50))}for(i=0;i<70;i++){var u=hs(i,1,d.k)*2-1;H.punkt(-80+hs(i,2,d.k)*3,-46+u*12,FA.streu[i%3?6:1])}for(i=0;i<18;i++)wedel(72+hs(i,3,d.k)*10,-38-hs(i,4,d.k)*20,1.4,.8,i+d.k);
  [-48,40].forEach(function(x,i){balken(x+22,4,x-20,-70,9,.56,d.k+i+3);H.klumpen(x+1,-33,3,3,C.eisen,{v:.6,rau:0})});for(i=0;i<3;i++){H.seil(-14+i*4,-59,-16+i*4,-33,0,3)}br(-12,-34,20,-14,5,C.holz,.66,7,{rund:1});br(-52,-10,46,-12,7,C.holz,.4,8);
  // zweites Bündel am Boden, Schnurknäuel, Hackklotz mit Sichel
  for(y=-9;y<=9;y++)for(x=-40;x<=46;x++)H.punkt(x+8,2+y*.9,T(FA.streu,.54-y/9*.24+(rau(x/50+50,y/1.3+20,3)-.5)*.5-((x+80)%34<4?.3:0),x+90,y+80));for(i=0;i<9;i++)wedel(54+hs(i,5,3)*8,8-hs(i,6,3)*12,1.4,.7,i);H.klumpen(-66,1,9,8,C.seil,{v:.6,rau:.05});for(i=0;i<5;i++)H.seil(-73,-3+i*2,-60,-5+i*2.4,1,1);
  H.klumpen(84,0,15,9,C.rinde,{v:.4,rau:.05});br(84,0,84,-18,29,C.rinde,.46,3,{rund:1});H.klumpen(84,-19,15,6,C.holz,{v:.74,rau:.04});sichel(88,-32,1,-.2,4);
  balken(-88,3,-87,-118,8,.5,d.k+12);br(-88,-114,-68,-116,5,C.holz,.6,2,{rund:1});laterne(-68,-107,1);tafel(2,-92,136,30,[['bank1',1],['bank2',1]],d.k%30,-.02)},
 // Trockengestell: drei Fransen, die letzte bewegt sich gern
 gestell:function(d){var i,x;balken(-104,4,-88,-104,9,.42,d.k);balken(104,4,88,-104,9,.36,d.k+1);[-60,0,60].forEach(function(q,n){for(i=0;i<34;i++){x=q-26+i*1.6;var l=52+hs(i,n,d.k)*18;strich(x,-94,x+(n===2?Math.sin(i/4)*4:0)+(hs(i,n,4)-.5)*5,-94+l,2,n===1?FA.schilf:FA.streu,(n===1?.4:.52)+(hs(i,n,3)-.5)*.3-i*.003,(n===1?.6:.74));if(i%4===1)for(var j=0;j<10;j++)H.kasten(x-1+hs(j,i,2)*3,-94+l+j-2,2,1,E.wedel[1+(j*.4|0)])}});
  balken(-116,-96,116,-98,10,.6,d.k+2);[-60,0,60].forEach(function(q){for(i=0;i<9;i++)H.seil(q-24+i*6,-102,q-22+i*6,-90,0,2)});balken(-88,4,-108,-104,9,.56,d.k+3);balken(88,4,108,-104,9,.5,d.k+4);tafel(-60,-74,40,15,[['trocken1',1]],3,.02);tafel(0,-72,44,15,[['trocken2',1]],5,-.03);tafel(60,-74,74,15,[['trocken3',1]],7,.03);
  for(i=0;i<26;i++){x=-90+hs(i,8,2)*180;strich(x,2+hs(i,7,2)*7,x+8+hs(i,6,2)*18,1+hs(i,5,2)*7,1,FA.streu,.5,.8)}},
 schilf:function(d){busch(d.g||1,d.k,d.hp?104:92);if(d.stiefel){H.klumpen(6,-6,24,9,E.dunkel,{v:.2,rau:.2});stiefel(-6,3,-1,1);stiefel(15,4,1,2);br(-46,6,-45,-30,5,C.holz,.5,1);tafel(-42,-58,86,29,[['stiefel1',1],['stiefel2',1]],6,-.04)}},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,C.holz,{v:.7,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82)},
 // Kopfweide: jedes Jahr geschoren, jedes Jahr beleidigt
 weide:function(d){var g=d.g||1,i,r=S.fn==='trocken'?FA.streu:FA.gras,k=d.k,X=(hs(k,1,1)-.5)*16,s,q,m;for(i=0;i<4;i++)balken((i-1.5)*8*g,-8,(i-1.5)*22*g,5,10*g,.4,k+i);
  for(i=0;i<96;i++){var a=-Math.PI*(.14+.72*hs(i,2,k)),l=(58+hs(i,3,k)*74)*g*(.55+.45*Math.sin(-a)),bx=X+(hs(i,4,k)-.5)*44*g,by=-92*g;for(s=0;s<l;s++){q=s/l;var x=bx+Math.cos(a)*s*.8,y=by+Math.sin(a)*s;H.punkt(x,y,C.rinde[3+(i&1)+(q>.5?2:0)]);if(s>16*g&&s%5===0)for(m=-6;m<=6;m++)if(Math.abs(m)>0)H.punkt(x+m*.6*g,y-Math.abs(m)*.8*g+1,r[Math.max(0,Math.min(6,Math.floor(1.2+hs(i,s,k)*2+q*1.6+(m<0?1:0)-x/60)))])}}
  br(0,4,X,-86*g,36*g,C.rinde,.44,k,{rund:1});for(i=0;i<9;i++)H.klumpen(X-26*g+i*6.5*g,-88*g-Math.sin(i/8*3.1)*7*g,9*g,8*g,C.rinde,{v:.42+hs(i,5,k)*.16,k:k+i,rau:.35});H.klumpen(X*.6-3,-46*g,6*g,10*g,E.dunkel,{v:.2,rau:.2})}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfosten(x,h){br(x,3,x+1,-h,5,C.holz,.5,1)}
var KLEIN={
 gasse1:[312,374,110,70,function(){pfosten(0,46);tafel(-8,-62,82,18,[['gasse1',1]],4,.05);H.kasten(-58,-58,6,9,C.bleich[6]);H.kasten(-62,-56,5,5,C.bleich[5])},1],
 gasse2:[966,374,70,60,function(){pfosten(0,34);tafel(4,-50,46,18,[['gasse2',1]],8,-.06)},1],
 gasse3:[1900,380,120,80,function(){pfosten(0,54);tafel(8,-72,104,18,[['gasse3',1]],2,-.04);H.kasten(-50,-69,6,9,C.bleich[6]);H.kasten(-55,-67,5,5,C.bleich[5])},1],
 guck:[110,376,170,120,function(){var i,x,y;for(x=-66;x<=66;x++)for(y=-104;y<-4;y++)H.punkt(x,y,T(FA.streu,.5+((Math.floor((x+90)/6)+Math.floor((y+120)/6))&1?.1:-.1)+(hs(x>>1,y>>1,4)-.5)*.2+((x+90)%6<1||(y+120)%6<1?-.2:0),x+90,y+120));balken(-70,4,-69,-112,8,.5,1);balken(70,4,69,-112,8,.44,2);balken(-76,-106,76,-107,8,.6,3);
  // zwei Löcher in Augenhöhe, dazu eins für Kleinere
  [[-12,-76,5],[8,-76,5],[34,-34,4]].forEach(function(p){H.klumpen(p[0],p[1],p[2]+2,p[2]+1,FA.streu,{v:.2,rau:.1});H.klumpen(p[0],p[1],p[2],p[2]-1,E.dunkel,{v:.06,rau:.05})});tafel(-18,-62,76,30,[['guck1',1],['guck2',1]],3,.02);stiefel(-14,5,1,2)},1],
 rohre:[404,378,140,96,function(){var i;balken(-54,4,-53,-72,7,.5,1);balken(54,4,53,-72,7,.44,2);br(-60,-60,60,-61,7,C.holz,.6,3);br(-60,-18,60,-19,7,C.holz,.46,4);for(i=0;i<8;i++){if(i===5)continue;var x=-44+i*12.6;strich(x,-10-hs(i,1,2)*5,x+(hs(i,2,2)-.5)*4,-70-hs(i,3,2)*16,4,FA.streu,.5,.76);H.kasten(x,-44,4,2,FA.streu[1]);H.kasten(x+1,-72-hs(i,3,2)*14,2,2,E.dunkel[0]);for(var j=0;j<4;j++)H.kasten(x-1+hs(i,j,9)*4,-66-hs(i,3,2)*13+j*2,2,1,C.knochen[6])}
  // eins dampft noch
  for(i=0;i<16;i++)H.punkt(-29+Math.sin(i/2)*2.6,-88-i,C.knochen[i%3?6:4]);tafel(0,-44,118,30,[['rohr1',1],['rohr2',1]],9,-.02)},1],
 alarm:[752,376,130,100,function(){pfosten(-50,82);pfosten(50,80);H.seil(-50,-76,50,-74,9,2);pfosten(0,26);tafel(0,-46,112,30,[['alarm1',1],['alarm2',1]],5,.02)},1],
 scheuche:[2012,380,130,140,function(){var i;balken(0,4,1,-122,8,.5,1);balken(-46,-88,46,-92,6,.54,2);for(i=0;i<16;i++){strich(-44+hs(i,1,1)*12,-90,-50+hs(i,2,1)*14,-78+hs(i,3,1)*14,1,FA.streu,.6,.8);strich(38+hs(i,4,1)*10,-92,36+hs(i,5,1)*16,-78+hs(i,6,1)*14,1,FA.streu,.6,.8)}for(i=0;i<34;i++){var x=-30+hs(i,7,1)*60;strich(x,4,x+(hs(i,8,1)-.5)*24,2+hs(i,9,1)*6,1,FA.streu,.5,.8)}H.klumpen(3,-124,6,4,FA.streu,{v:.5,rau:.4});tafel(2,-60,86,30,[['scheuche1',1],['scheuche2',1]],7,.05);stiefel(34,4,1,3)},1],
 warm1:[806,660,60,40,function(){pfosten(0,20);tafel(0,-32,50,15,[['warm1',1]],3,.04)},1],
 warm2:[822,540,40,40,function(){pfosten(0,20);tafel(0,-32,30,15,[['warm2',1]],5,-.05)},1],
 warm3:[806,440,50,40,function(){pfosten(0,20);tafel(0,-32,46,15,[['warm3',1]],8,.03)},1],
 // Hut auf der Lache, der Halm daneben ist hohl
 versteck:[1420,1196,150,60,function(){H.klumpen(-14,-3,19,5,FA.streu,{v:.56,rau:.05});H.klumpen(-14,-9,10,7,FA.streu,{v:.62,rau:.04});H.kasten(-23,-7,19,3,C.rot[2]);strich(16,0,18,-26,3,FA.streu,.6,.8);H.kasten(19,-27,1,1,E.dunkel[0]);for(var a=0;a<TAU;a+=.1){H.punkt(17+Math.cos(a)*9,1+Math.sin(a)*3,FA.wasser[6]);H.punkt(-14+Math.cos(a)*27,Math.sin(a)*7,FA.wasser[5])}pfosten(54,24);tafel(50,-52,130,29,[['versteck1',1],['versteck2',1]],6,.03)},1],
 huttief:[1262,926,70,34,function(){H.klumpen(0,-2,21,5,C.leder,{v:.54,rau:.05});H.klumpen(0,-9,11,8,C.leder,{v:.62,rau:.04});H.kasten(-10,-7,21,3,C.leder[1]);strich(8,-8,20,-30,2,E.wedel,.6,.9);for(var a=0;a<TAU;a+=.08)H.punkt(Math.cos(a)*30,1+Math.sin(a)*8,FA.wasser[5+(a>3?1:0)])},1],
 sichelfund:[1130,938,130,50,function(){sichel(-34,-4,1.1,.4,2);for(var a=0;a<TAU;a+=.1)H.punkt(-32+Math.cos(a)*24,2+Math.sin(a)*6,FA.wasser[6]);H.klumpen(-20,4,9,2,C.rot,{v:.3,rau:.3});pfosten(28,16);tafel(24,-42,96,28,[['sichel1',1],['sichel2',1]],4,-.03)},1],
 frosch:[470,1268,170,60,function(){var i;br(52,3,52,-34,5,C.holz,.5,1);br(40,-32,64,-38,14,C.holz,.66,2,{zack:2});H.kasten(43,-40,18,9,C.knochen[5]);for(i=0;i<3;i++)H.kasten(45,-38+i*3,14,1,C.holz[1]);[[-60,0],[-34,-7],[-32,5],[-6,-1]].forEach(function(p,k){oval(p[0],p[1],12,5,function(x,y,u,v){if(u>0&&Math.abs(v)<u*.4)return;H.punkt(x,y,E.blatt[Math.max(0,Math.min(3,2-v*1.4|0))])});H.dunkel(p[0]-3,p[1]-1,.6);H.dunkel(p[0]+2,p[1]-1,.6)});tafel(-34,-46,96,29,[['frosch1',1],['frosch2',1]],8,.02);pfosten(-34,20)}],
 stuhl:[1888,1238,110,66,function(){[-16,14].forEach(function(x){br(x,2,x,-24,4,C.holz,.5,1)});br(16,-20,18,-58,4,C.holz,.6,3);br(-12,-24,-10,-58,4,C.holz,.56,4);for(var i=0;i<4;i++)br(-12,-32-i*7,18,-33-i*7,4,FA.streu,.6,i);br(-20,-24,20,-25,8,FA.streu,.7,5);H.klumpen(0,-26,9,2,FA.streu,{v:.3,rau:0});tafel(40,-18,86,28,[['stuhl1',1],['stuhl2',1]],3,.05)}],
 spiegel:[1590,606,190,60,function(){for(var y=-17;y<=17;y++)for(var x=-12;x<=12;x++){var q=x*x/144+y*y/289;if(q<1)H.punkt(x-26,-26+y,q>.76?C.bronze[x<0?6:3]:hs(x>>1,1,3)>.5?FA.schilf[3+(y+17>>3)]:E.dunkel[2])}br(-26,-8,-26,3,3,C.bronze,.6,1);br(46,3,46,-14,5,C.holz,.5,1);tafel(48,-28,122,15,[['spiegel',1]],2,-.03)}],
 aal:[556,668,130,46,function(){korb(-20,0,20,30,1);H.klumpen(-20,-31,6,3,E.dunkel,{v:.1,rau:0});br(-8,-2,22,-4,3,FA.streu,.6,2);H.kasten(12,-30,28,17,C.knochen[5]);for(var i=0;i<4;i++)H.kasten(15,-27+i*3,18+(i%2)*4-(i===3?10:0),1,C.holz[1]);H.klumpen(26,-31,2,2,C.rot,{v:.6,rau:0});tafel(24,-8,88,28,[['aal1',1],['aal2',1]],4,.02)}],
 links:[262,1262,90,40,function(){pfosten(0,20);tafel(0,-32,66,15,[['links',1]],3,.03)},1],
 rechts:[1770,1286,90,40,function(){pfosten(0,20);tafel(0,-32,64,15,[['rechts',1]],6,-.03)},1],
 ohren:[790,560,60,26,function(){H.klumpen(0,-7,9,8,C.leder,{v:.6,rau:0});H.kasten(-7,-15,14,3,C.leder[2]);[[-3,-17],[3,-18]].forEach(function(p){H.klumpen(p[0],p[1],3,3,C.knochen,{v:.8,rau:.1})});H.klumpen(17,-2,3,2.4,C.knochen,{v:.7,rau:.1});H.klumpen(17,-3,1.4,1.4,C.rot,{v:.4,rau:0});tafel(2,8,64,13,[['ohren',1]],3,.02)}],
 // Schuhe wurzeln schon
 wurzel:[1186,842,50,56,function(){stiefel(-8,0,-1,1);stiefel(9,1,1,2);for(var i=0;i<9;i++)halm(H.punkt,(i%2?9:-8)+(i-4)*.8,-20,18+hs(i,1,3)*16,(hs(i,2,3)-.5)*.5,FA.schilf,.3,1,i%4===1?2:0,i,0)}],
 essen:[1500,684,80,24,function(){br(-30,2,30,1,16,C.rot,.46,1,{zack:3});[-14,14].forEach(function(x,i){H.klumpen(x,-4,9,5,C.holz,{v:.62,rau:0});H.klumpen(x,-6,7,2.6,i?C.leder:E.dunkel,{v:.4,rau:0})});br(20,-6,30,-13,2,C.holz,.7,1);br(-20,-6,-30,-13,2,C.holz,.7,1);for(var i=0;i<7;i++)H.punkt(14+Math.sin(i)*1.5,-10-i,C.knochen[5])}],
 floete:[1090,560,70,26,function(){[0,1,2,3,4,5].forEach(function(i){strich(-16+i*5,0,-16+i*5,-20+i*2.6,4,FA.streu,.5,.8);H.kasten(-15+i*5,-20+i*2.6,2,1,E.dunkel[0])});br(-19,-9,14,-6,4,C.leder,.6,1);br(20,-2,40,-7,4,FA.streu,.7,3,{rund:1});for(var i=0;i<4;i++)H.punkt(25+i*3,-5-i*.6,E.dunkel[0])}],
 schleifstein:[1076,734,40,12,function(){br(-13,-3,13,-5,7,C.eisen,.56,1,{zack:2});H.dunkel(0,-4,.8)}],
 schnur:[700,1262,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3)}],
 korbleer:[480,1184,60,34,function(){korb(0,0,32,24,3);for(var i=0;i<8;i++)strich(-9+i*2.4,-20,-14+i*4,-34-hs(i,1,1)*8,1,FA.streu,.6,.9)}],
 kerzen:[1090,1050,40,16,function(){[[-9,9],[-2,5],[6,11],[12,3]].forEach(function(p){H.kasten(p[0],-p[1],4,p[1],C.knochen[5]);H.kasten(p[0],-p[1],1,p[1],C.knochen[6]);H.punkt(p[0]+2,-p[1]-1,C.holz[0]);H.kasten(p[0]-2,-1,8,2,C.knochen[3])})}],
 nest:[1846,790,60,24,function(){for(var i=0;i<60;i++){var a=hs(i,1,1)*TAU,x=Math.cos(a)*15,y=Math.sin(a)*5;strich(x,-5+y,x+(hs(i,2,1)-.5)*14,-6+y-hs(i,3,1)*5,1,FA.streu,.3+hs(i,4,1)*.3,.7)}[-5,3,8].forEach(function(x,i){H.klumpen(x,-9+(i&1)*2,4,5,i===1?C.eisen:C.knochen,{v:.7,rau:0})})}],
 aermel:[262,770,50,50,function(){for(var i=0;i<8;i++)halm(H.punkt,-10+i*3,0,26+hs(i,1,1)*22,(hs(i,2,1)-.4)*.5,FA.schilf,.2+i*.03,2,i%3===0?2:0,i,1);br(-2,-30,14,-14,10,C.rot,.52,3,{zack:5});H.kasten(9,-16,7,3,C.rot[4])}],
 paddel:[1610,1170,80,18,function(){br(-34,-2,12,-8,4,C.holz,.64,1,{rund:1});br(10,-8,34,-11,12,C.holz,.6,2,{zack:2});br(20,-12,30,-8,2,C.holz,.2,1)}],
 wuerfel:[1770,1080,50,14,function(){[[-10,-8],[4,-6]].forEach(function(p){H.kasten(p[0],p[1],9,8,C.knochen[5]);H.kasten(p[0],p[1],9,2,C.knochen[6]);[[2,3],[6,3],[2,6],[6,6],[4,4]].forEach(function(q){H.punkt(p[0]+q[0],p[1]+q[1],C.holz[0])})})}],
 lampe:[1660,1262,30,24,function(){laterne(0,-15,0);H.kasten(-1,-10,1,8,C.eisen[6])}],
 brot:[640,1246,60,18,function(){br(-22,-2,22,-3,14,C.knochen,.5,1,{zack:3});H.klumpen(0,-8,15,7,C.leder,{v:.66,rau:.05});[-15,15].forEach(function(x){H.klumpen(x,-9,5,5,C.knochen,{v:.66,rau:.2})})}],
 handtritt:[1010,1262,60,20,function(){[[-14,0],[12,-3]].forEach(function(p,k){for(var y=-6;y<=5;y++)for(var x=-6;x<=6;x++)if(x*x/36+y*y/30<1)H.punkt(p[0]+x,p[1]+y-3,FA.matsch[y<-1?0:1]);for(var i=0;i<4;i++)H.kasten(p[0]-6+i*4,p[1]-13+(i%3?0:2),2,6,FA.matsch[0]);H.kasten(p[0]+(k?-10:7),p[1]-5,4,2,FA.matsch[0])})}],
 knebel:[1340,752,60,14,function(){H.klumpen(0,-4,6,4,C.knochen,{v:.5,rau:.2});H.seil(-22,-3,22,-5,4,2)}],
 buendelchen:[930,1244,70,20,function(){for(var y=-6;y<=6;y++)for(var x=-26;x<=22;x++)H.punkt(x,-6+y,T(FA.streu,.6-y/6*.24+(rau(x/40+30,y/1.2+20,3)-.5)*.5-(Math.abs(x)<3?.3:0),x+60,y+40));for(var i=0;i<6;i++)wedel(25+i%3*3,-1-i*1.6,1.3,.6,i)}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(k==='versteck'&&!S.PF[5][5]||k==='huttief'&&!S.PF[1][5]||k==='sichelfund'&&!S.PF[0][5])continue;if(S.weg&&y>420&&Math.abs(y-S.weg(x))<30){if(q[5])continue;y+=y<800?-46:46}
  if(y>420&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+(q[5]?14:30)}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*32);y+=Math.round((hs(n,S.s,62)-.5)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var nass=k==='versteck'||k==='huttief'||k==='handtritt',B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:k==='handtritt'?0:q[3]<30?1:2,schnee:b.schnee&&q[3]>50?3:0});if(!nass)H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: Schilf am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt. In der Mitte frei für den Karren
 if(S.w!==3)[90,300,520,1290,1500,1720,1950].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*90);if(S.w===2&&i>5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(300,150,150,140,function(){for(var j=0;j<96;j++){var u=(hs(j,i,1)-.5)*2;halm(H.punkt,u*118,2,(1-u*u*.8)*(44+hs(j,i,2)*(i===2||i===3?34:58)),(hs(j,i,3)-.5)*.5+u*.1,FA.schilf,-.08+j/96*.12+(hs(j,i,4)-.5)*.12,3,j%5===0?2:j%17===3?1:0,j+i*100,2)}},{schnee:b.schnee?5:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Garben auf dem Trockenplatz, höchstens 108 × 74 ──
function garben(g,f){var B=H.zeichnung(112,88,56,76,function(){var i,x;[-34,22].forEach(function(x,i){br(x-8,5,x+20,-9,6,C.holz,.46,i,{rund:1})});br(-48,1,44,0,5,C.holz,.54,4,{rund:1});
  var R=f===2?[[-34,-12],[-9,-12],[16,-12],[-22,-32],[3,-32],[-10,-50]]:f===1?[[-34,-12],[-9,-12],[-22,-32]]:[];R.slice().reverse().forEach(function(p,i){bund(p[0],p[1],12,i+3,22)});
  if(f===1)for(i=0;i<9;i++)strich(14+i*2,-3-i%3*2,40+i,-10+i%4*2,2,FA.streu,.5,.8);
  if(!f){for(i=0;i<9;i++)strich(-30+hs(i,1,2)*50,-6+hs(i,2,2)*9,-14+hs(i,1,2)*54,-9+hs(i,3,2)*9,2,FA.streu,.5,.8);H.seil(10,-8,34,-3,5,3);H.seil(34,-3,22,3,3,3)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ──
function leben(b){szene(b);var L=[];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Das Schilf öffnet eine Gasse. Niemand kommt heraus, dann schließt es sich wieder
 teil(1252,fuss(1252)+3,92,172,46,166,10,7,4.8,false,function(i){if(!i)return;var w=22*Math.sin(i/10*Math.PI),y,x,j;for(y=-146;y<-2;y++){var h=w*Math.min(1,(y+146)/70+.12)*(1+y/420)+(hs(y>>2,1,8)-.5)*5;for(x=-h;x<h;x++)H.punkt(x,y,T(y>-24?FA.matsch:E.dunkel,(y>-24?-.1+(y+24)*.02:.1+hs((x+60)/2.4|0,2,3)*.34*(1-Math.abs(x)/40))+(hs(x>>1,y>>2,3)-.5)*.1,x+60,y+200))}
  for(j=0;j<26;j++){var s=j&1?1:-1,t=j/26;halm(H.punkt,s*(w*(1-hs(j,5,5)*.25)+1+hs(j,1,5)*12),-4+t*5,104+hs(j,2,5)*36,s*w*.0022*(.6+hs(j,3,5)),FA.schilf,.02+hs(j,4,5)*.12,3,j%4===0?2:0,j,2)}});
 // Eine Laterne geht hinter den Halmen spazieren
 teil(1706,262,150,26,75,13,16,5,3.8,true,function(i){if(!i||i===15)return;var X=-64+i*8.4,Y=Math.sin(i*1.5)*2;for(var y=-11;y<=11;y++)for(var x=-11;x<=11;x++){var q=Math.hypot(x,y)/11,hx=X+x|0;if(q>1||hs(hx>>2,1,7)<.36||q>.5&&hs(x,y,i)<q)continue;H.punkt(X+x,Y+y,q<.28?E.gelb[4]:q<.5?E.gelb[3]:q<.75?E.gelb[2]:E.gelb[1])}});
 // Blasen folgen dem Bohlenweg
 var a=wegpunkt(.38,0);teil(a[0]-60,a[1]+56,56,120,28,60,14,6,2.4,false,function(i){if(!i)return;for(var n=0;n<14;n++){var alt=i-n;if(alt<0||alt>3)continue;var p=wegpunkt(.38+n*.0085,0),x=p[0]-a[0]+(hs(n,1,4)-.5)*8,y=p[1]-a[1]-50+hs(n,2,4)*4,r=2+alt*1.7;for(var q=0;q<TAU;q+=.2)H.punkt(x+Math.cos(q)*r,y+Math.sin(q)*r*.6,FA.wasser[alt===3?4:6]);if(alt<2)H.kasten(x-1,y-2,2,1,E.schnee[5])}});
 // Blechtöpfe an der Leine klappern
 teil(752,302,96,30,48,2,6,7,2.2,false,function(i){for(var n=0;n<4;n++){var x=-34+n*22,w=Math.sin(i/6*TAU+n)*3.4*(i?1:0),y=7-Math.abs(n-1.5)*2;H.seil(x,y-3,x+w,y+6,0,1);H.kasten(x+w-4,y+6,9,9,C.eisen[3+(n&1)]);H.kasten(x+w-4,y+6,2,9,C.eisen[6]);H.kasten(x+w-5,y+14,11,2,C.eisen[5])}},1);
 // Der hohle Halm in der Lache atmet
 if(S.PF&&S.PF[5][5])teil(1438,1166,30,44,13,40,7,5,2.6,false,function(i){if(!i)return;for(var n=0;n<9;n++){var y=-i*4-n*1.1;if(hs(n,i,3)<.75-i*.05)H.punkt(Math.sin(n+i)*(1+i*.6),y,E.schnee[5-(i>3?2:0)])}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'reed-cutter',karren:[1000,1185],posten:{feuer:[[1450,1030],[1430,600]],barrikade:[[1160,656],[1330,1130]],turm:[1800,700],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'reed',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;C=H.C;FA=FA||FASS[b.fassung]||FASS.gruen;garben(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,bk=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:700,y:264,r:190,farbe:f,kraft:k},{x:518,y:286,r:130,farbe:f,kraft:k},{x:bk.x-68,y:bk.y-90,r:290,farbe:f,kraft:k}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
