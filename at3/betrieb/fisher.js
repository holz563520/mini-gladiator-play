// WAS DIE DATEI TUT: Kampfbild „Fisherman’s Hut“ (RZ22, RAUBZUG_FAHRPLAN.md): Der Fang war gestern größer. Jeden Tag. Strich, Maßstab und Licht wie das Musterbild iron-mine.js, Bausteine von dort und aus gold-wash.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, See und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  See oben, still und trüb; tiefe() ist eine Rechnung für See, Ufer und Bucht, darum gibt es keine Naht. Man watet durch die Bucht, sie bremst niemanden.
//  Arbeitsweg: Kahn → Steg → Bohlen im Matsch (wegpunkt) → Putztisch → Fischkisten (Beute) → Karren. Schuppen liegen dort, wo gearbeitet wird. Im Matsch: der Fisch von gestern, geritzt, in Lebensgröße.
//  Kleinkram: KLEIN, rund drei Viertel liegen je Hütte da (Seed). Drei Fassungen: grün (Weiden), trocken (Dornbusch, gelbes Schilf), kalt (Tannen, Eisrand).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,Y0=264,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),gischt:F('8fb5ae b4d0c8 d8e8e0 f6fcf6'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),
 silber:F('16262e 28404a 456069 6c878b 95acab bccbc5 dfe8df fafcf2'),rauch:F('341809 552a0f 7c4318 a46024 c78338 e0a957'),haut:F('8a4f3a b0705a cf9678 e6b99a'),netz:F('5c4a30 86704a ad9565 cdb88a'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),laub:F('16240f 223617 31491f 435f2a 587638 728f4c 93ad68'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565')};
var FASS={
 gruen:{matsch:F('231a12 33271a 443523 55432d 665238 776244 897352 9c8664'),schlick:F('37301f 4a412c 5e533a 726649 867958 9a8c69 ada07c c0b491'),gras:F('1b2b13 28401b 385523 4a6b2b 5f8238 789a4a 95b361'),schilf:F('22301a 34491f 4c6529 698237 8a9f4a aebb67 cdd18a'),
  flach:F('19332e 23443b 315649 416858 547b67 6d907a 8ba992 b0c6ae'),tief:F('0d2127 143038 1c3f47 275057 356468 4a7a7b 6a9693 9abab2'),fern:['84a3ae','668a8e','4b6e68'],busch:'laub'},
 trocken:{matsch:F('38281a 4b3724 60482f 755a3b 896c49 9d7f59 b0936d c4a984'),schlick:F('5a4529 705837 866c47 9b8058 af956c c1a981 d1bc97 e0ceae'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),schilf:F('4a3a1a 675225 836b33 a08646 bba15c d3bc79 e6d49a'),
  flach:F('21392f 2e4c3e 3f604d 53745d 6a8870 839d85 a1b49d c3cfb7'),tief:F('112a2b 193a3b 254b4b 345e5b 47726d 5f8881 80a39a a9c1b5'),fern:['cba57e','ab8162','87664e'],busch:'dorn'},
 kalt:{matsch:F('26221f 37322d 48423b 5a534a 6c645a 7f776c 938b80 a8a196'),schlick:F('383833 4b4c46 5f605a 73756f 888a84 9c9f99 b0b3ad c4c7c1'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),schilf:F('3d3826 564f34 716846 8c825a a89d70 c2b88c dad2ab'),
  flach:F('1a2f39 26414d 345462 456878 5a7d8c 7494a2 94afba bacdd4'),tief:F('0d1d29 152b39 1f3b4b 2c4d5f 3d6175 53788b 7596a7 a2bac6'),fern:['a3b2c4','8595a9','64748a'],busch:'nadel'}};
// Farben zwischen Schlamm und Wasser, so bleibt der Rand seicht
Object.keys(FASS).forEach(function(k){var f=FASS[k];function misch(q){return f.flach.map(function(c,i){var a=f.matsch[Math.max(0,i-1)],m=function(s){return(c>>s&255)*q+(a>>s&255)*(1-q)|0};return pack(m(0),m(8),m(16))})}f.seicht=misch(.4);f.halb=misch(.74)});

// ── Szene: reine Rechnung ──
var BUCHT=[[868,340],[826,430],[770,510],[700,580],[668,660]],ARM=[[790,490],[846,540],[866,590]];
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(22),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'kahn',x:w===4?j(500,6):j(446,12),y:j(604,6),r:54,mb:360,mh:220},
  {typ:'tisch',x:j(610,8),y:j(1066,8),r:50,mb:320,mh:260},
  {typ:'latte',x:j(1212,12),y:j(500,8),r:38,mb:260,mh:250},
  {typ:'trophaee',x:w===4?j(440,8):j(350,12),y:w===3?j(1010,8):j(1130,12),r:46,mb:300,mh:240},
  {typ:'fass',x:j(1704,24),y:j(934,8),r:36,mb:260,mh:220},
  {typ:'reusen',x:j(326,16),y:j(918,8),r:34,mb:260,mh:200},
  {typ:'wurm',x:w===4?j(660,6):j(290,10),y:j(470,6),r:34,mb:240,mh:180}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'huette',x:232,y:374,mb:420,mh:360},{typ:'tafel',x:566,y:374,mb:500,mh:320},{typ:'steg',x:1000,y:396,mb:340,mh:350,schatten:false},{typ:'gross',x:1282,y:374,mb:360,mh:320},{typ:'ofen',x:1520,y:372,mb:280,mh:360},{typ:'netze',x:1796,y:378,mb:460,mh:290},{typ:'schilf',x:374,y:368,mb:220,mh:280,g:.66},{typ:'schilf',x:46,y:376,mb:220,mh:300,g:.9},{typ:'schilf',x:2040,y:380,mb:220,mh:300,g:.9}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=470+z()*40;y<(w===3?1180:1350);y+=112+z()*80)D.push({typ:['baum','schilf','schilf','baum','stumpf','schilf','fels'][(z()*7)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:300,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function drueben(x){return 204+4*Math.sin(x/210+S.s%5)+(rau(x/60,3,S.s)-.5)*8}      // anderes Ufer
function strecke(W,x,y,f){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*f))}return d}
// > 0: im Wasser, je mehr, desto tiefer. Ein Wert für See und Bucht
function tiefe(x,y){var u=348+8*Math.sin(x/150+S.s%6)+(rau(x/46,2,S.s)-.5)*26+(rau(x/170,4,S.s)-.5)*18-y;return y>760?-90:Math.max(u,Math.max(76-Math.max(0,y-340)*.1-strecke(BUCHT,x,y,1),40-strecke(ARM,x,y,1.3))+(rau(x/74,y/44,S.s+31)-.5)*74+(rau(x/24,y/15,S.s+32)-.5)*20)}
// Bohlen vom Steg zum Putzplatz
function wegpunkt(t){var a=[1000,398],b=[1030,620],c=[1000,820],d=[790,1124],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Himmel, Hügel, anderes Ufer, See ──
function himmel(b){var ab=b.zeit==='abend',tr=FA===FASS.trocken,ka=FA===FASS.kalt||b.schnee,r=(ab?'6a5a78 a56f6c d98c56 f0b069':tr?'6ba3bd 94bfc8 c2d6cc e9e2c4':ka?'7f9bb5 9db4c8 bccbd8 dbe2e6':'6a9db2 8fb8c2 b7d0cf dbe3d8').split(' ').map(hex),x,y;
 for(y=0;y<216;y++)for(x=0;x<B0;x++){var w=rau(x/210+30,y/17,S.s+3)*.7+rau(x/60,y/7,S.s+4)*.3;P(x,y,T(r,w>.66?.95:y/190+(w>.58?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var t=112+i*28+(rau(x/(260-i*50),i,S.s+7)-.5)*(92-i*18)+(rau(x/34,i,S.s+8)-.5)*9;for(var y=Math.max(0,t|0);y<216;y++){P(x,y,c);var l=(rau(x/22+y/30,y/16,S.s+i)-.5)*.3+(y-t<3?.2:0);if(l>.09)ton(x,y,1.1);else if(l<-.09)ton(x,y,.92);
   if(ka&&y-t<9+rau(x/8,i,3)*14)P(x,y,E.schnee[y-t<5?5:3]);
   // Dunst über dem Wasser, streifig
   if(y>172&&rau(x/150+i*9,y/3,S.s+12)>.72)ton(x,y,1.1)}}});
 var R=E[FA.busch];for(x=0;x<B0;x++){var u=drueben(x)+1,h=(tr?10:FA.busch==='nadel'?20-Math.abs(x%17-8):16-Math.pow(Math.abs((x+rau(x/40,1,5)*20)%34-17)/17,2)*7)+(rau(x/90,1,S.s+21)-.5)*20;for(y=Math.floor(u-h);y<u;y++){var q=(y-u+h)/h;P(x,y,T(R,.56-q*.36+(rau(x/4,y/3,S.s+22)-.5)*.5,x,y));if(ka&&q<.3)P(x,y,E.schnee[4])}}}
// Farbe des Wassers: still, waagrechte Streifen, zum Rand hin trüb
function wt(x,y,na,a,eis){var t=na>90?1:na/90,q=na+(a-.5)*24,r=q<13?FA.seicht:q<32?FA.halb:q<62?FA.flach:FA.tief,v=.44-t*.05+(rau(x/64+y/11,y/6,S.s+41)-.5)*.34,g=rau(x/110+7,y/2.8,S.s+43);if(g>.77)v+=.2;else if(g<.2)v-=.07;
 if(na<3&&a>.36){r=y>480?FA.seicht:E.gischt;v=y>480?.86:a*.6}else if(na<6)v+=.12;if(eis&&na<20+a*20){r=E.schnee;v=.56+(rau(x/9,y/4,S.s)-.5)*.3;if(na>17+a*20)v-=.3}return T(r,v,x,y)}
function see(b){for(var x=0;x<B0;x++){var o=drueben(x);for(var y=Math.floor(o);y<Y0;y++){var c=wt(x,y,348-y,.5,0),sp=y-o;if(sp<16+rau(x/7,2,S.s)*15&&rau(x/30,y/2.2,S.s+44)<.8)c=T(FA.tief,.05+sp*.007+(rau(x/5,y/9,S.s+42)-.5)*.16,x,y);P(x,y,sp<2?T(FA.schlick,.3+(hs(x>>1,y,8)-.5)*.4,x,y):c)}}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,W=[],ti=S.L[1];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++)W.push(wegpunkt(i/30));W.push([900,1160],[1020,1185]);
 var W2=[[236,392],[330,520],[560,760],[700,1000]],W3=[[1520,390],[1420,470],[1230,560],[1040,640]];
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=Math.max(66-strecke(W,x,y,1.2),30-strecke(W2,x,y,1.2),28-strecke(W3,x,y,1.2),112-Math.hypot((x-ti.x-90)*.6,(y-ti.y)*1.5))+rau(x/70,y/60,s+1)*32-4;if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);
  var ra=Math.min(x,B0-x)/320,ru=(Z0-y)/220,td=tiefe(x,y);fe[7][o]=Math.max(-90,td);
  fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.36+Math.max(0,1-ru)*.26-(FA===FASS.trocken?.08:0);      // Bewuchs
  fe[2][o]=rau(x/210,y/100,s+5)*.7+rau(x/60,y/34,s+6)*.3;                                                              // getrockneter Schlick
  fe[3][o]=rau(x/200,y/84,s+7)*.6+rau(x/56,y/24,s+8)*.4+Math.max(0,1-(-td)/90)*.2;                                       // Nässe
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.1;                                                  // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)});MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.matsch,na=Math.max(z[5]>-59?z[5]+(a2-.5)*30:-99,z[7])+fr*12;
   if(na>0){MAT[o]=5;Z[o]=wt(x,y,na,a2,schnee);continue}
   if(z[0]+fr*24>0){m=1;v=.4+l1*.24+l2*.42+(a3-.5)*.08}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[2]+fr*.12>.66){m=4;r=FA.schlick;v=.5+l1*.14+l2*.24+(a3-.5)*.06+Math.sin((y*1.1+x*.12)*.36+a2*5+z[4]*30)*.03}
   else if(z[3]+fr*.2>.68){m=3;v=.3+l2*.5+l1*.12;if(l2+l1*.6>.13)v+=.26}                                              // nasser Matsch: dunkel, auf den Kanten glänzt es
   else v=.52+l1*.24+l2*.5+l3*.06+(a3-.5)*.08;
   if(schnee&&na<-16&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(m!==6&&na>-26)v-=na>-13?.2:.09;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m&&n!==5){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===4)v+=.05}}
   v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<Y0+2?9:MAT[y*B0+x]}
function bohle(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(rau(a/9+k,e/4,k)<.2||l/2-Math.abs(a)<hs(e+20,k,2)*5)continue;P(x,y,T(H.C.grau,v+(rau(a/26,e/2,k+1)-.5)*.3+(e<-w/2+1.6?.13:e>w/2-1.8?-.2:0),x,y));if(e>w/2-1.6){ton(x+1,y+1,.64);ton(x+1,y+2,.74);ton(x+1,y+3,.88)}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,n,p,q,s=S.s,a;
 // Schleifspur: hier wurde der Kahn hochgezogen
 var kx=S.L[0].x,ky=S.L[0].y;for(i=0;i<500;i++){t=i/500;x=kx+100+(720-kx-100)*t;y=ky+16-Math.sin(t*1.6)*78;for(j=-9;j<10;j++)if(mat(x,y+j)<5&&rau(x/8,j,s)>.2)ton(x,y+j,j<-5?.72:j<4?.86:j<7?1.02:1.13)}
 // Bohlen, je weiter vom Steg, desto mehr fehlen
 for(i=0;i<66;i++){t=(i+.3)/66;p=wegpunkt(t);if(hs(i,s,41)<(Math.abs(p[1]-800)<90?.34:.1+t*.14))continue;q=wegpunkt(Math.min(1,t+.01));bohle(p[0]+(z()-.5)*10,p[1]+(z()-.5)*3,88+z()*16,10.5,Math.max(-.5,Math.min(.5,Math.atan2(-(q[0]-p[0]),q[1]-p[1])*.7+(z()-.5)*.16)),i,.46+z()*.14)}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(mat(x,y)!==5&&rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.76:i<2?.84:1.09)}
 // Lachen: der Himmel liegt darin
 S.PF=[[1130,940,60,19],[520,790,54,17],[1580,1210,70,20],[1500,690,52,16],[220,1240,66,20],[1080,1300,84,20],[1830,800,50,16]];S.PF.forEach(function(p,k){if(mat(p[0],p[1])===5||hs(k,s,42)<.14)return;p[4]=1;oval(p[0],p[1],p[2]*1.3,p[3]*1.45,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.45)+(rau(x/17,y/9,k+30)-.5)*.62;if(r<.94){P(x,y,r>.86&&v<0?FA.matsch[0]:b.schnee?T(E.schnee,.3+(rau(x/20,y/4,k)-.5)*.5,x,y):T(r<.4?FA.halb:FA.seicht,.6+(y-p[1])/p[3]*.16+(rau(x/30,y/3,33)-.5)*.6,x,y));MAT[y*B0+x]=5}else if(r<1.22&&mat(x,y)!==5)P(x,y,T(FA.matsch,r<1?.44:.1+(r-1)*1.2+(v>0?.12:0),x,y))})});
 // Gestern, in Lebensgröße: geritzter Fisch, das Maßband darunter wurde zweimal verlängert
 var DA={};function ritz(x,y,w){x|=0;y|=0;for(var e=0;e<(w||3);e++){var X=x+(e&1),q=(y+e)*B0+X;if(DA[q]||mat(X,y+e)>4)continue;DA[q]=1;ton(X,y+e,.44)}if(DA[(y+(w||3)+1)*B0+x+1])return;if(mat(x+1,y+(w||3)+1)<5)ton(x+1,y+(w||3)+1,1.16)}
 function linie(ax,ay,bx,by){for(var i=0,n=Math.hypot(bx-ax,by-ay);i<n;i++)if(hs(i>>2,ax|0,9)>.1)ritz(ax+(bx-ax)*i/n,ay+(by-ay)*i/n+Math.sin(i/19)*1.4)}
 for(i=0;i<1300;i++){t=i/1300*TAU;if(hs(i>>3,3,9)<.07)continue;ritz(1356+Math.cos(t)*200,800+Math.sin(t)*(62+10*Math.cos(t)))}
 linie(1546,782,1650,728);linie(1650,728,1626,800);linie(1626,800,1652,872);linie(1652,872,1546,820);for(i=0;i<70;i++)ritz(1228+Math.sin(i/70*3.14)*16,766+i);oval(1192,782,7,5,function(x,y){ton(x,y,.6)});linie(1162,816,1202,822);for(j=0;j<3;j++)for(i=0;i<34;i++)ritz(1296+j*76+Math.sin(i/34*3.14)*11,776+i,2);
 linie(1156,900,1654,900);[1156,1380,1520,1654].forEach(function(x,k){linie(x,888,x,912);if(k%3)linie(x-12,910,x+12,890)});ritze('matsch',1400,940);
 // Splitter, Kiesel, Muscheln
 for(i=0;i<9000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.8)}else{ton(x,y,.78);ton(x+1,y,.86)}}
 for(i=0;i<420;i++){x=z()*B0;y=356+z()*1080;if(Math.hypot((x-1040)/900,(y-800)/520)<z()*1.05)continue;if(mat(x,y)<5)kiesel(x,y,1.6+z()*3.4,i%7?FA.schlick:H.C.knochen,i)}
 // Schuppen: am Tisch dicht, am Weg verstreut. Silber, sonst nichts
 for(i=0;i<620;i++){if(i<330){t=z()*TAU;n=Math.sqrt(z());x=S.L[1].x+70+Math.cos(t)*n*210;y=S.L[1].y+22+Math.sin(t)*n*78}else{p=wegpunkt(z());x=p[0]+(z()-.5)*190;y=p[1]+(z()-.5)*46}if(mat(x,y)>4)continue;P(x,y,E.silber[5+(i&1)]);P(x+1,y,E.silber[i%5?4:7]);ton(x+1,y+1,.7)}
 // Tritte: alle zum Wasser. Und eine kleine Spur vom Tisch zum Napf, sehr zielstrebig
 for(i=0;i<8;i++){var A=[[420,1010],[1330,1010],[1480,470],[560,860],[1160,720],[900,1080],[1700,820],[290,640]][i],B=[[620,720],[1110,700],[1130,420],[640,740],[1090,430],[1050,760],[1560,480],[330,420]][i],l=Math.hypot(B[0]-A[0],B[1]-A[1])/24;for(j=1;j<l;j++){t=j/l;x=A[0]+(B[0]-A[0])*t+(j&1?6:-6);y=A[1]+(B[1]-A[1])*t+Math.sin(t*4+i)*12;if(mat(x,y)>4)continue;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.72:.85)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}}
 for(i=0;i<26;i++){t=i/26;x=720+t*430;y=1092+Math.sin(t*3.1)*-58+(i&1?4:-3);if(mat(x,y)>4)continue;oval(x,y,2.6,1.8,function(a,c){ton(a,c,.6)});[[2.5,-2.6],[4,-.6],[3.6,1.8]].forEach(function(e){ton(x+e[0],y+e[1],.62)})}
 // Büschel, Schilf am Wasser, Seerosen in der Bucht
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%50))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 var RO=[];for(i=0;i<9000;i++){x=z()*B0;y=300+z()*470;t=tiefe(x,y);if(t<-16||t>20||mat(x,y)===9||Math.abs(x-1000)<92&&y<440||rau(x/64,y/50,s+90)<.5)continue;RO.push([x,y,(18+z()*36)*(.5+y/800),i])}
 RO.sort(function(p,q){return p[1]-q[1]}).forEach(function(p){h=p[2];var d=p[3]&1?1:-1;for(a=0;a<h;a++){P(p[0]+a*a*.01*d,p[1]-a,FA.schilf[Math.min(6,1+a/h*5|0)]);if(a<h*.75)P(p[0]+1+a*a*.01*d,p[1]-a,FA.schilf[1+(a/h*4|0)])}if(p[3]%6===0)for(a=0;a<6;a++){P(p[0]+h*h*.01*d,p[1]-h-a,H.C.leder[3]);P(p[0]+1+h*h*.01*d,p[1]-h-a,H.C.leder[2])}});
 if(!b.schnee)for(i=0;i<150;i++){x=600+z()*330;y=400+z()*260;t=tiefe(x,y);if(t<14||rau(x/50,y/40,s+91)<.5)continue;n=5+z()*7;(function(k){oval(x,y,n,n*.5,function(a,c,u,v){if(u>0&&Math.abs(v)<u*.34)return;P(a,c,T(FA.gras,.62-u*.14-v*.24+(hs(a>>1,c,k)-.5)*.12,a,c))});if(k%7===0)oval(x-2,y-2,3.4,2.6,function(a,c,u,v){P(a,c,v<0?E.kreide[3]:E.haut[3])})})(i)}
 function ritze(t,x,y){var c=H.leinwand(170,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),85,2,16,'#000');var d=g.getImageData(0,0,170,24).data;for(var j=0;j<24;j++)for(var i=0;i<170;i++)if(d[(j*170+i)*4+3]>110)for(var e=0;e<4;e++){var X=x-170+i*2+(e&1),Y=y-20+j*2+(e>>1);if(mat(X,Y)<5){ton(X,Y,.52);if(e>1)ton(X+1,Y+2,1.14)}}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||H.FASSUNG[S.fn].stein;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
// Vieleck füllen: f(x,y) gibt die Farbe
function flaeche(P,f){var y0=1e9,y1=-1e9;P.forEach(function(p){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});for(var y=Math.floor(y0);y<=y1;y++){var X=[];for(var i=0;i<P.length;i++){var a=P[i],c=P[(i+1)%P.length];if(a[1]<=y+.5!==c[1]<=y+.5)X.push(a[0]+(y+.5-a[1])/(c[1]-a[1])*(c[0]-a[0]))}X.sort(function(p,q){return p-q});for(i=0;i+1<X.length;i+=2)for(var x=Math.round(X[i]);x<X[i+1];x++){var k=f(x,y);if(k)H.punkt(x,y,k)}}}
function korn(x,y,n,k,rx,ry){for(var i=0;i<n;i++){var a=x+(hs(i,k,31)-.5)*rx,c=y+(hs(i,k,32)-.5)*ry;H.punkt(a,c,E.gold[2+(hs(i,k,33)*4|0)])}}
// Pfanne schräg von vorn: Rand, Rillen, Bodensatz (0 leer, 1 Schlamm, 2 Schlamm mit Gold)
function eimer(x,y,g,inhalt){var h=20*g;for(var j=0;j<h;j++)for(var w=(8+j*.13)*g,i=-w;i<w;i++)H.punkt(x+i,y-j,T(j%(14*g|0)<3?H.C.eisen:H.C.holz,.62-i/w*.24-((i+40|0)%5===0?.14:0),i+40,j));for(j=-3;j<=3;j++)for(i=-10*g;i<10*g;i++)if(i*i/(100*g*g)+j*j/10<1)H.punkt(x+i,y-h+j,T(inhalt||E.dunkel,inhalt?.5-j*.06:.2,i+40,j+9));for(var a=0;a<3.1;a+=.07)H.punkt(x-Math.cos(a)*11*g,y-h-Math.sin(a)*8*g,H.C.eisen[5])}
// Fisch: Maul bei x,y, l lang, h hoch, w Richtung zum Schwanz. Rücken dunkel, Bauch silbern
function fisch(x,y,l,h,w,k,r){r=r||E.silber;if(l<0){l=-l;w+=Math.PI}var c=Math.cos(w),s=Math.sin(w),o=c<-.01?-1:1;for(var a=0;a<=l;a+=.6){var q=a/l,m=q<.8?h/2*Math.pow(Math.sin(Math.PI*Math.min(1,(q+.05)/.9)),.7):h/2*(.3+(q-.8)*3.4);for(var e=-m;e<=m;e+=.6){if(q>.9&&Math.abs(e)<(q-.9)*h*2.6)continue;var u=e*o/m,v=.5+u*.34+(rau(a/2.4+k,e/2+60,k+9)-.5)*.3;if(q>.8)v=.36+(a*1.4+e&1)*.12;else if(Math.abs(q-.2)<.5/l+.012)v-=.22;H.punkt(x+a*c-e*s,y+a*s+e*c,T(r,v,x+a*c+200,y+a*s+e+300))}}
 a=l*.1;var ex=x+a*c+h*.1*s*o,ey=y+a*s-h*.1*c*o;if(h>7){H.kasten(ex-1,ey-1,3,3,E.kreide[3]);H.punkt(ex,ey,E.dunkel[0])}else H.punkt(ex,ey,h>4?E.dunkel[0]:r[1])}
function graete(x,y,l,h,w){var c=Math.cos(w),s=Math.sin(w),K=H.C.knochen;br(x+l*.14*c,y+l*.14*s,x+l*c,y+l*s,2,K,.8,1);for(var i=0;i<7;i++){var a=l*(.26+i*.09),m=h*.5*(1-i*.1);br(x+a*c-m*s,y+a*s+m*c,x+a*c+m*s,y+a*s-m*c,1.4,K,.74,i)}H.klumpen(x+l*.08*c,y+l*.08*s,h*.38,h*.34,K,{v:.7,rau:.05});H.kasten(x+l*.06*c-1,y+l*.06*s-2,2,2,E.dunkel[1]);br(x+l*c-h*.36*s,y+l*s+h*.36*c,x+l*c+h*.36*s,y+l*s-h*.36*c,2,K,.7,9)}
// Kreidefisch auf Brettern: nur der Umriss
function kfisch(x,y,l,h){var i,n=Math.ceil(l*2.4);function p(a,c){if(hs(a|0,c|0,12)>.12)H.kasten(a,c,l>90?2:1,l>90?2:1,E.kreide[2+(hs(a|0,c|0,3)*2|0)])}for(i=0;i<n;i++){var t=i/n*TAU,a=x+l*.41+Math.cos(t)*l*.41;p(a,y+Math.sin(t)*h/2*(Math.cos(t)>.6?.9:1))}for(i=0;i<l*.18;i++){p(x+l*.82+i,y-i/l*h*2.4);p(x+l*.82+i,y+i/l*h*2.4)}for(i=-h*.43;i<h*.43;i++)p(x+l-1,y+i);H.kasten(x+l*.12,y-h*.14,l>90?3:1,l>90?3:1,E.kreide[3])}
function netz(P,m,sx,loch){flaeche(P,function(x,y){if(loch&&loch(x,y))return 0;var u=x+(sx?sx(x,y):0),a=((u+y*1.1+900)%m+m)%m,c=((u-y*1.1+900)%m+m)%m;return a<1.1||c<1.1?T(E.netz,a<1.1&&c<1.1?.95:.55+(hs(x>>2,y>>2,4)-.5)*.3,x+300,y+300):0})}
function tonne(x,y,b,h,k){for(var j=0;j<h;j++){var w=b/2*(.84+.16*Math.sin(j/h*3.14));for(var i=-w;i<w;i++)H.punkt(x+i,y-j+Math.sqrt(1-i*i/w/w)*4-3,T(j%(h*.6|0)>h*.12&&j%(h*.6|0)<h*.24?H.C.eisen:H.C.holz,.62-i/w*.26-((i+60|0)%7===0?.15:0),x+i+90,j))}for(j=-4;j<=4;j++)for(i=-b*.42;i<b*.42;i++){var q=i*i/(b*b*.176)+j*j/20;if(q<1)H.punkt(x+i,y-h-2+j,q>.72?H.C.holz[j<0?4:7]:E.dunkel[1+(j+4>>2)])}}
// Reuse aus Weide: Bauch liegt quer, Trichter rechts
function reuse(x,y,l,h,k){for(var i=0;i<l;i++){var q=i/l,m=h/2*(q<.2?.5+q*2.5:1-(q-.2)*.3);for(var j=-m;j<=m;j++){var g=i%7<2||(j+40+(i%14<7?0:2)|0)%5<2;H.punkt(x-l/2+i,y-h/2+j,g?T(E.korb,.66-j/m*.3+(i%7<2?.08:-.06),i+90,j+90):E.dunkel[2+(j<0?0:1)])}}for(j=-h*.42;j<=h*.42;j++)for(i=-5;i<=5;i++){q=i*i/25+j*j/(h*h*.176);if(q<1)H.punkt(x+l/2+i,y-h/2+j,q>.6?E.korb[i<0?3:5]:E.dunkel[0])}}
function schuh(x,y,k){H.klumpen(x,y-8,6,11,H.C.leder,{v:.7,rau:.04,k:k});H.klumpen(x,y-4,4.4,4.4,H.C.leder,{v:.5,rau:0});br(x-4,y-13,x+4,y-9,2,H.C.leder,.2,1)}
function hand(x,y,o,g){for(var i=0;i<4;i++)br(x+o*6*g,y+(i-1.5)*5*g,x+o*(18+(i%3?3:0))*g,y+(i-1.6)*6.4*g,4.6*g,H.C.bleich,.72,i,{rund:1});br(x+o*2*g,y-6*g,x+o*7*g,y-17*g,5*g,H.C.bleich,.72,5,{rund:1});H.klumpen(x+o*3*g,y,8*g,10*g,H.C.bleich,{v:.66,rau:.05})}

// ── Große Dinge ──
var DING={
 // Hütte auf kurzen Pfählen: Netz an der Wand, Ruder über der Tür, Gräte am Giebel
 huette:function(d,b){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<6;i++)balken(-92+i*37,8,-92+i*37,-26,10,.36,i);for(i=0;i<13;i++)br(-90+i*15,-18,-90+i*15,-126-hs(i,1,d.k)*4,16,f.brett,.42+hs(i,2,d.k)*.18-(i>9?.05:0),d.k+i,{zack:3});balken(-104,-17,106,-18,11,.6,d.k+19);balken(-97,-14,-96,-134,12,.56,d.k+20);balken(97,-14,96,-134,12,.44,d.k+21);
  for(y=-98;y<-22;y++)for(x=10;x<54;x++)H.punkt(x,y,T(E.dunkel,.1+(y>-40?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x,y+140));br(5,-20,5,-102,7,f.holz,.55,1);br(58,-20,58,-102,7,f.holz,.45,2);br(1,-103,62,-104,8,f.holz,.62,3);for(i=0;i<3;i++)br(66+i*10,-22-i*2,68+i*10,-96+i*2,11,f.brett,.52-i*.04,d.k+i+30,{zack:3});for(i=0;i<3;i++)br(4-i*3,-10+i*8,62+i*3,-10+i*8,8,H.C.holz,.62-i*.05,i+4);
  // zwei Betten im Dunkeln, das eine sieht unbenutzt aus; Ruder gekreuzt
  H.kasten(16,-44,30,4,H.C.holz[2]);H.klumpen(23,-48,7,4,H.C.knochen,{v:.4,rau:0});br(-6,-118,72,-108,4,H.C.holz,.7,5,{rund:1});br(66,-110,84,-107,11,H.C.holz,.66,6,{zack:2});br(72,-120,-4,-106,4,H.C.holz,.64,7,{rund:1});br(-2,-107,-18,-104,11,H.C.holz,.62,8,{zack:2});
  H.kasten(-74,-98,40,30,E.dunkel[2]);br(-78,-100,-30,-100,6,f.holz,.6,7);br(-78,-66,-30,-66,8,f.holz,.66,8);br(-54,-100,-54,-68,4,f.holz,.5,9);H.kasten(-68,-76,5,8,H.C.knochen[5]);H.kasten(-67,-81,3,5,E.gelb[3]);fisch(-50,-74,18,7,0,3);
  netz([[-92,-62],[-24,-60],[-30,-28],[-52,-22],[-84,-30]],9);for(i=0;i<5;i++)H.klumpen(-86+i*14,-60+Math.sin(i)*3,4,4,H.C.rot,{v:.6,rau:0,k:i});
  H.schild(-46,-54,130,30,[[H.t('huette1'),1],[H.t('huette2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.03});
  for(y=-206;y<-164;y++)H.kasten(56,y,18,1,H.C.stein[y%8===0?1:5]);H.kasten(53,-209,24,5,H.C.stein[6]);H.dach(0,-188,248,62,f.dach,d.k,{oben:176,lage:12});br(-30,-196,-30,-216,4,f.holz,.5,3);graete(-66,-222,72,26,.04);
  H.kasten(-108,-122,2,12,H.C.eisen[4]);laterne(-107,-108,1);tonne(-116,6,30,38,3)},
 // Fang der Woche in Kreide. Am Sonntag wurde angebaut
 tafel:function(d){var i,T7=['mo','di','mi','don','fr','sa','so'],L=[13,22,37,62,104,176,348];balken(-156,4,-154,-176,12,.5,d.k);balken(146,4,144,-178,12,.44,d.k+1);br(-150,-14,140,-40,7,H.C.holz,.34,d.k+2);
  for(i=0;i<9;i++)br(-168,-156+i*15,160,-157+i*15,16,H.C.rinde,.3+hs(i,1,d.k)*.08,d.k+i,{zack:4,nagel:[14,310]});
  [[150,-64,232,-70],[148,-50,246,-52],[152,-36,238,-32]].forEach(function(p,i){br(p[0],p[1],p[2],p[3],15,i&1?H.C.bleich:H.C.holz,.4,i+40,{zack:5,nagel:[6,60]})});balken(214,4,212,-62,8,.46,9);
  T7.forEach(function(t,i){var y=-149+[0,12,25,40,57,79,108][i];H.wort(H.t(t),-148,y-6,1,E.kreide[2]);kfisch(-126,y,L[i],[5,8,11,14,18,26,38][i])});
  H.schild(-4,-190,226,26,[[H.t('tafel'),2]],{k:d.k%40,schief:.012});H.schild(70,-140,92,15,[[H.t('tafel2'),1]],{k:7,r:H.C.bleich,schief:.05});H.kasten(-140,-20,9,4,E.kreide[3]);H.kasten(-128,-18,5,3,E.kreide[2])},
 // Steg vom Ufer in den See: hinten schmaler, vorn liegt er auf dem Matsch
 steg:function(d,b){var i,y,w;function B(y){return 40+(y+196)*.075}for(y=-196;y<-34;y++){w=B(y);for(i=-w+4;i<w+8;i++)if(hs(i>>2,y,2)>.1)H.punkt(i,y+5,T(FA.tief,.08+(hs(i>>2,y>>1,3)-.5)*.14,i+90,y+300))}
  for(i=0;i<5;i++){y=-176+i*44;w=B(y);balken(-w+3,y+30,-w+3,y,9,.3,i);balken(w-3,y+30,w-3,y,9,.24,i+9);if(y<-50)[-1,1].forEach(function(o){for(var a=-10;a<11;a++)H.kasten(o*(w-3)+a,y+29+Math.abs(a)*-.2,1,1,E.gischt[1+(a&1)])})}
  for(i=0;i<19;i++){y=-194+i*10.6;w=B(y);if(i===7){br(-w,y,-12,y+3,9.4,H.C.grau,.5,i,{zack:9});br(18,y+4,w,y,9.4,H.C.grau,.46,i+50,{zack:9});continue}br(-w-hs(i,1,d.k)*5,y+(hs(i,2,d.k)-.5)*2,w+hs(i,3,d.k)*5,y+(hs(i,4,d.k)-.5)*2,10,H.C.grau,.52+hs(i,5,d.k)*.16,d.k+i,{zack:3,nagel:[7,w*2-8]})}
  for(i=0;i<4;i++){y=-186+i*56;w=B(y);balken(-w-2,y+8,-w-2,y-20-(i===3?6:0),9,.62,i+20);balken(w+2,y+8,w+2,y-20,9,.5,i+30);H.klumpen(-w-2,y-20-(i===3?6:0),5,3,H.C.grau,{v:.7,rau:0});H.klumpen(w+2,y-20,5,3,H.C.grau,{v:.6,rau:0});if(i<3)H.seil(-w-2,y-12,-B(y+56)-2,y+44,9,2)}
  // nasse Füße: hinaus, durch das Loch, nicht zurück
  for(i=0;i<9;i++){y=-6-i*12.4;var x=i%2?8:-3;for(var a=-3;a<=3;a++)for(var c=-4;c<=4;c++)if(a*a/7+c*c/14<1)H.dunkel(x+a,y+c,.62)}
  // Hocker und Lampe am Kopfende
  br(-20,-184,-22,-170,3,H.C.holz,.5,1);br(-4,-184,-2,-170,3,H.C.holz,.46,2);H.klumpen(-12,-186,13,4,H.C.holz,{v:.7,rau:0});balken(34,-184,34,-236,6,.52,3);br(34,-232,20,-234,4,H.C.holz,.6,4);laterne(20,-226,1);
  balken(72,6,72,-46,8,.5,40);H.schild(90,-78,138,30,[[H.t('steg1'),1],[H.t('steg2'),1]],{k:d.k%30,r:H.C.bleich,schief:.03})},
 // Das Schild war zu kurz, die Arme auch
 gross:function(d){balken(-66,4,-64,-166,13,.5,d.k);balken(66,4,64,-168,13,.44,d.k+1);br(-60,-22,58,-64,7,H.C.holz,.36,d.k+2);
  br(-92,-104,-122,-122,9,H.C.bleich,.6,3,{rund:1});br(92,-104,122,-124,9,H.C.bleich,.56,4,{rund:1});hand(-122,-124,-1,1.05);hand(122,-126,1,1.05);H.schild(0,-172,184,92,[[H.t('gross1'),3],[' ',1],[H.t('gross2'),3]],{k:d.k%50,schief:.012});
  H.seil(76,-84,84,-68,0,3);br(68,-58,108,-52,34,H.C.bleich,.72,7,{zack:3,nagel:[5,33]});H.wort(H.t('gross3'),90,-76,3,H.C.holz[0]);H.schild(-20,-66,96,15,[[H.t('gross4'),1]],{k:5,r:H.C.bleich,schief:-.04})},
 // Räucherofen: unten Feuer hinter Stein, oben die Kammer. Einer davon war eine Sandale
 ofen:function(d,b){var i,j,x,y,f=H.FASSUNG[S.fn];for(j=0;j<6;j++)for(i=0;i<7-(j&1);i++)H.klumpen(-60+i*20+(j&1)*10,-7-j*13,11,8,f.stein,{k:i+j*9,v:.52-(i>4?.08:0)+(j===0?-.06:0),rau:.14});
  for(y=-46;y<4;y++)for(x=-22;x<=22;x++)if(y>-24||x*x+(y+24)*(y+24)<484)H.punkt(x,y,T(y>-14?[E.dunkel[1],H.C.rot[2],H.C.rot[4],E.gelb[1],E.gelb[2]]:E.dunkel,.1+(y>-14?rau(x/4+30,y/3+40,3)*.9:(y+46)/60),x+60,y+90));for(i=0;i<9;i++){var a=Math.PI+i/8*Math.PI;H.klumpen(Math.cos(a)*27,-24+Math.sin(a)*27,6,5,f.stein,{k:i+70,v:.62,rau:.08})}
  for(i=0;i<10;i++)br(-63+i*14,-78,-63+i*14,-178-hs(i,1,d.k)*4,15,H.C.rinde,.26+hs(i,2,d.k)*.12,d.k+i);for(y=-162;y<-86;y++)for(x=-52;x<=52;x++)H.punkt(x,y,T(E.dunkel,.12+(y+162)/170+(rau(x/9+30,y/9+40,5)-.5)*.3,x+90,y+200));
  for(j=0;j<2;j++){br(-54,-158+j*38,54,-158+j*38,4,H.C.eisen,.5,j);for(i=0;i<7;i++){x=-44+i*14.6;H.kasten(x,-157+j*38,1,5,H.C.seil[4]);if(j&&i===4){H.klumpen(x,-104,5,10,H.C.leder,{v:.3,rau:0});br(x-4,-110,x+5,-106,2,H.C.leder,.6,1);continue}fisch(x,-153+j*38,31,10,Math.PI/2,i+j*9,E.rauch)}}
  balken(-66,-76,-65,-184,10,.56,3);balken(66,-76,65,-184,10,.44,4);br(-72,-82,72,-83,10,f.holz,.6,5);br(72,-90,88,-160,12,f.brett,.5,6,{zack:3});H.schild(4,-70,126,30,[[H.t('ofen1'),1],[H.t('ofen2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02});
  for(y=-252;y<-206;y++)H.kasten(-10,y,20,1,f.stein[y%9===0?1:y%9<3?6:5]);H.kasten(-13,-256,26,6,f.stein[7]);H.dach(0,-222,176,48,f.dach,d.k,{oben:96,lage:12});for(i=0;i<9;i++)br(88+i%3*2,2-(i/3|0)*8,120-i%3*3,1-(i/3|0)*8,8,H.C.rinde,.5,i,{rund:1})},
 // Netze auf Stangen. Links weht eins (leben), im rechten fehlt jemand
 netze:function(d){var i,X=[-190,-62,66,194];balken(-206,-122,206,-125,7,.62,9);
  function mann(x,y){x-=131;y+=74;var r=rau(x/3+60,y/3+60,4)*3-1.5;return Math.hypot(x+2,y+26)<8+r||Math.abs(x+y*.2)<9+r&&y>-20&&y<14||Math.abs(y+14-Math.abs(x)*.55+(x>0?18:0))<4.4&&Math.abs(x)<27||y>=10&&y<46&&(Math.abs(x+2-(y-8)*.5)<5||Math.abs(x+6+(y-8)*.42)<5)}
  netz([[68,-120],[192,-122],[190,-18],[150,-10],[104,-18],[72,-12]],13,null,mann);X.forEach(function(x,i){balken(x-8,5,x,-138,10,.54-i*.03,d.k+i);balken(x+16,-4,x+2,-120,6,.34,d.k+i+9)});H.seil(68,-14,192,-20,9,3);H.seil(-190,-16,-62,-14,8,3);
  for(i=0;i<9;i++){H.klumpen(74+i*14.5,-119,5,5,i%4?H.C.holz:H.C.rot,{v:.7,rau:0,k:i})}for(i=0;i<7;i++)fisch(-46+i*16,-112+(i%3)*2,28,8,Math.PI/2,i,i===5?E.rauch:null);
  H.schild(2,-66,118,30,[[H.t('netz1'),1],[H.t('netz2'),1]],{k:d.k%30,schief:.02});H.klumpen(156,2,24,8,E.netz,{v:.4,rau:.4});H.kasten(128,-3,10,8,H.C.leder[3])},
 // umgedrehter Kahn als Wohnung: Ofenrohr, Tür, Vorhang
 kahn:function(d){var x,y,i,w=128;for(i=-1;i<2;i++)br(-90+i*4,2,90+i*4,1,10,H.C.rinde,.34,i+3,{rund:1});for(x=-w;x<=w;x++){var q=Math.abs(x)/w,h=78*Math.pow(1-Math.pow(q,2.6),.62),bo=-5+q*q*3;for(y=bo-h;y<bo;y++){var t=(bo-y)/Math.max(h,1),n=t*5.2,p=n-Math.floor(n),v=.36+t*.34-x/w*.14+(rau((x+300)/30,Math.floor(n)*3+p*1.5+20,d.k)-.5)*.34+(p<.14?-.24:p>.86?.12:0);H.punkt(x,y,T(t<.2?H.C.rot:t<.4?H.C.bleich:H.C.holz,v,x+300,y+200))}}
  br(-96,-68,96,-70,7,H.C.holz,.72,4,{rund:1});for(i=0;i<9;i++)H.kasten(-100+i*25,-12-(i%2)*3,2,2,H.C.eisen[5]);br(-64,-44,-40,-50,16,H.C.bleich,.6,5,{zack:4,nagel:[4,20]});
  for(y=-44;y<0;y++)for(x=8;x<40;x++)if(y>-32||Math.hypot(x-24,y+32)<16)H.punkt(x,y,T(E.dunkel,.16+(hs(x>>1,y>>1,3)-.5)*.2,x,y+90));flaeche([[8,-42],[24,-46],[17,-22],[9,-4]],function(x,y){return T(((x*1.2+y*.3+90)/5|0)%2?H.C.knochen:H.C.rot,.6,x+90,y+90)});
  H.kasten(62,-108,9,48,H.C.eisen[3]);H.kasten(63,-108,3,48,H.C.eisen[5]);br(58,-110,76,-112,5,H.C.eisen,.6,1);H.schild(-46,-34,102,30,[[H.t('kahn1'),1],[H.t('kahn2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.03});[50,60].forEach(function(x,i){H.kasten(x,-9+i*2,7,12,H.C.leder[4]);H.kasten(x-3,1+i*2,11,5,H.C.leder[2])})},
 // Putztisch: Kopf oder Zahl
 tisch:function(d){var i;balken(-66,2,-62,-42,10,.4,d.k);balken(66,2,62,-42,10,.34,d.k+1);for(i=0;i<3;i++)br(-80,-54+i*8,80,-54+i*8,9,H.C.holz,.66-i*.03,d.k+4+i,{zack:3,nagel:[8,148]});br(-80,-35,80,-35,9,H.C.holz,.42,d.k+9,{zack:3});
  H.klumpen(-30,-50,24,6,H.C.rot,{v:.34,rau:.5});for(i=0;i<5;i++)H.kasten(-46+i*11,-38,2,6+hs(i,3,3)*16,H.C.rot[2]);fisch(-72,-58,64,19,.02,5);H.klumpen(-40,-54,8,3,H.C.rot,{v:.5,rau:.4});H.klumpen(-37,-55,2.4,2.4,E.gelb,{v:.7,rau:0});
  br(16,-66,20,-52,17,H.C.eisen,.7,3);br(20,-66,42,-78,5,H.C.holz,.6,4,{rund:1});fisch(42,-58,30,10,-.05,8);balken(-66,-50,-66,-112,6,.5,31);balken(56,-60,56,-112,6,.44,32);H.schild(-5,-116,136,17,[[H.t('tisch'),1]],{k:3,r:H.C.bleich,schief:.015});
  // zwei Eimer, sauber getrennt
  eimer(-40,6,1.15);eimer(8,7,1.15);for(i=0;i<5;i++)H.klumpen(-49+i*4.6,-19-(i%2)*4,4,4,E.silber,{v:.56,k:i,rau:.05});for(i=0;i<5;i++)H.kasten(-50+i*4.6,-21-(i%2)*4,2,2,E.dunkel[0]);for(i=0;i<5;i++){br(-1+i*4.6,-16,-3+i*5.6,-31-(i%2)*4,3,E.silber,.5,i);br(-7+i*5.6,-32-(i%2)*4,1+i*5.6,-31-(i%2)*4,3,E.silber,.4,i)}[['kopf',-40],['zahl',8]].forEach(function(q){br(q[1]-20,-6,q[1]+20,-6,12,H.C.bleich,.72,3,{zack:2});H.wort(H.t(q[0]),q[1],-13,1,H.C.holz[0])});
  balken(86,3,85,-118,8,.5,d.k+12);br(86,-114,64,-116,5,H.C.holz,.6,2,{rund:1});laterne(65,-107,1)},
 // Messlatte: Die Zolle werden nach oben hin kürzer
 latte:function(d){var i,y=-8,s=15;balken(0,4,0,-150,20,.56,d.k);H.kasten(-7,-146,13,142,H.C.knochen[5]);H.kasten(-7,-146,2,142,H.C.knochen[6]);for(i=0;y>-144;i++){H.kasten(-7,y,i%3?6:13,i%3?1:2,H.C.holz[0]);y-=s;s=Math.max(2.4,s*.87)}br(-30,-142,30,-146,7,H.C.holz,.62,3,{rund:1});H.seil(24,-142,24,-126,0,2);fisch(24,-126,20,7,Math.PI/2,2);
  for(i=-3;i<4;i++)H.klumpen(i*9,2+Math.abs(i)%2*2,7,5,H.FASSUNG[S.fn].stein,{k:i+9,v:.52});H.schild(0,-54,112,30,[[H.t('latte1'),1],[H.t('latte2'),1]],{k:d.k%30,r:H.C.bleich,schief:.03})},
 // Trophäe ohne Fisch: heller Fleck, zwei Nägel
 trophaee:function(d){var x,y;balken(-46,4,-20,-124,8,.5,1);balken(46,4,20,-124,8,.42,2);br(-52,-38,52,-39,7,H.C.holz,.5,3);for(y=-37;y<=37;y++)for(x=-68;x<=68;x++){var q=Math.pow(Math.abs(x)/68,2.4)+Math.pow(Math.abs(y)/37,2.4);if(q>1)continue;var f=Math.pow((x+6)/42,2)+Math.pow(y/14,2)<1||x>32&&x<54&&Math.abs(y)<(x-30)*.75;H.punkt(x,-80+y,T(H.C.rinde,(q>.8?.62-x/300-y/110-(q>.93?.2:0):f?.6:.26)+(rau((x+90)/22,(y+90)/2.4,d.k)-.5)*.24,x+90,y+190))}
  [-26,18].forEach(function(x){H.kasten(x,-81,3,3,H.C.eisen[6]);H.punkt(x+1,-78,E.dunkel[0])});H.schild(0,-42,112,30,[[H.t('troph1'),1],[H.t('troph2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02})},
 fass:function(d){tonne(0,2,62,70,d.k);schuh(-10,-72,1);schuh(9,-75,2);br(-12,-66,-11,-76,5,E.haut,.4,1);br(8,-66,8,-78,5,E.haut,.4,2);H.schild(0,-52,104,30,[[H.t('fass1'),1],[H.t('fass2'),1]],{k:d.k%30,r:H.C.bleich,schief:.04});H.klumpen(40,0,12,8,H.C.holz,{v:.6,rau:.03});eimer(-44,4,.8,H.C.rot)},
 reusen:function(d){reuse(-24,4,72,34,1);reuse(38,8,64,32,2);reuse(2,-25,70,32,3);for(var i=0;i<4;i++)br(33,-40+i*3,46+(i%2)*4,-46+i*6,2.4,H.C.knochen,.8,i);H.klumpen(34,-36,5,5,H.C.knochen,{v:.7,rau:.1});H.seil(-58,-12,-72,4,3,3);H.schild(-8,-30,92,16,[[H.t('reuse'),1]],{k:d.k%30,r:H.C.bleich,schief:.04})},
 wurm:function(d){var i;for(i=0;i<3;i++)br(-46,-26+i*9,46,-26+i*9,10,H.C.holz,.62-i*.06,d.k+i,{zack:3,nagel:[5,84]});for(var x=-42;x<43;x++)for(var y=-37;y<-29;y++)if(Math.abs(x)<43-(y+37)*-.1)H.punkt(x,y,T(FA.matsch,.3+(rau((x+90)/4,(y+90)/3,4)-.5)*.8,x+90,y+90));for(i=0;i<5;i++)H.klumpen(-32+i*15,-34,3,2,E.dunkel,{v:.1,rau:0});br(38,-30,40,-62,4,H.C.holz,.6,1);H.schild(0,-78,104,30,[[H.t('wurm1'),1],[H.t('wurm2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.03});br(-36,-30,-36,-52,4,H.C.holz,.6,2);br(-10,-38,8,-41,4,H.C.knochen,.7,2);H.klumpen(-12,-40,5,3,H.C.knochen,{v:.8,rau:0})},
 fels:function(d){var g=.7+hs(d.k,1,2)*.6;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,H.C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,H.C.holz,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82);if(d.k%2)graete(-14,-28*g,30,10,.1)},
 // Schilf: Halme hinten dunkel, vorn hell, oben Kolben
 schilf:function(d){var g=d.g||1;for(var i=0;i<84;i++){var t=i/84,x=(hs(i,1,d.k)-.5)*118*g,h=g*(70+hs(i,2,d.k)*78)*(1-Math.abs(x)/150),o=(hs(i,3,d.k)-.5)*.5+x/260,y0=-10+t*13;for(var a=0;a<h;a++){var q=a/h,X=x+a*o*q;H.kasten(X,y0-a,q<.7?3:2,1,FA.schilf[Math.max(0,Math.min(6,(t*2.4+q*3.4+(hs(i,a>>4,4)-.5)*1.4)|0))]);if(i%4===2&&a===(h*.55|0))br(X,y0-a,X+(o<0?-16:16),y0-a-9,3,FA.schilf,.6,i,{spitz:6})}if(i%5===0){X=x+h*o;br(X,y0-h+2,X+o*3,y0-h-15,6,H.C.leder,.5,i,{rund:1});H.kasten(X+o*3,y0-h-21,1,6,FA.schilf[5])}}},
 baum:function(d){if(S.fn==='trocken')dornbusch(d);else if(S.fn==='kalt')tanne(d);else weide(d)}};
function weide(d){var h=170+hs(d.k,1,1)*70,i,j;balken(-4,3,4,-h*.62,20,.44,d.k);for(i=0;i<5;i++)balken((i-2)*3,-h*.5,(i-2)*24,-h*.86+Math.abs(i-2)*10,8,.42,i);for(i=0;i<130;i++){var u=(hs(i,1,d.k)-.5)*2,t=hs(i,2,d.k),x=u*74,y0=-h+u*u*52+t*34,l=34+hs(i,3,d.k)*62*(1.1-Math.abs(u)*.3),v=.6-u*.22-t*.2+(hs(i,5,d.k)-.5)*.24;for(j=0;j<l;j++){var X=x+Math.sin(j/16+i)*2.4+u*j*.16,w=j>l-12?2:4;for(var e=0;e<w;e++)H.punkt(X+e,y0+j,T(E.laub,v-j/l*.24+(hs(i,j>>2,6)-.5)*.34+(e?-.08:.08),i*4+e,j+90))}}}
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da, im Wasser] ──
function mast(t,h,n){return function(){balken(0,4,4,-h,6,.5,n);br(-15,-h+14,20,-h+10,4,H.C.holz,.56,n+2);flaeche([[5,-h+16],[24,-h+15],[20,-h+30],[14,-h+26],[6,-h+34]],function(x,y){return T(H.C.knochen,.6+(rau((x+90)/4,(y+90)/9,n)-.5)*.5,x+90,y+90)});H.schild(3,-h-6,H.t(t).length*7+12,14,[[H.t(t),1]],{k:n,r:H.C.bleich,schief:.06});for(var a=-13;a<14;a++)H.kasten(a,2+Math.abs(a)*-.12,2,1,E.gischt[1+(a&1)])}}
var KLEIN={
 titusa:[1100,262,90,60,mast('titus1',34,1),1,1],
 titusb:[764,256,90,70,mast('titus2',42,2),1,1],
 titusc:[1800,252,90,64,mast('titus3',38,3),1,1],
 // zwei Handschuhe halten die Angel. Der Rest wollte nicht loslassen
 angel:[1112,452,150,120,function(){br(-30,0,46,-88,4,H.C.holz,.66,1,{rund:1});H.seil(46,-88,58,-56,0,1);[[-10,-24],[2,-37]].forEach(function(p,i){H.klumpen(p[0],p[1],7,6,H.C.leder,{v:.6,rau:.1,k:i});br(p[0]-3,p[1]+3,p[0]-9,p[1]+11,7,H.C.leder,.5,i,{zack:4})});br(-44,-2,-30,-14,3,H.C.holz,.5,3);br(-52,-12,-34,-4,9,H.C.holz,.6,4);br(20,2,20,-22,4,H.C.holz,.5,5);H.schild(22,-38,88,16,[[H.t('angel'),1]],{k:4,r:H.C.bleich,schief:-.04})},1],
 minde:[1416,452,110,90,function(){balken(0,3,1,-78,7,.5,1);H.schild(0,-82,98,30,[[H.t('klein1'),1],[H.t('klein2'),1]],{k:3});br(-22,-36,22,-36,3,H.C.holz,.6,2);schuh(-24,3,1);schuh(-12,4,2)},1],
 napf:[1150,1104,130,40,function(){[[-30,1],[28,0]].forEach(function(p){H.klumpen(p[0],-4,16,6,H.C.leder,{v:.66,rau:0});H.klumpen(p[0],-8,13,3.4,E.dunkel,{v:.3,rau:0});br(p[0]-22,2,p[0]+22,2,12,H.C.bleich,.72,p[1],{zack:2});H.wort(H.t(p[1]?'napf1':'napf2'),p[0],-5,1,H.C.holz[0]);if(p[1]){fisch(-46,-13,30,9,.1,1);fisch(-40,-16,28,8,-.1,2);fisch(-16,-14,-22,7,.2,3)}});H.punkt(27,-8,E.silber[6])},1],
 koeder:[800,936,60,40,function(){tonne(0,0,26,20,2);H.klumpen(3,-24,6,8,E.haut,{v:.66,rau:.04});H.klumpen(4,-24,3,5,E.haut,{v:.2,rau:.1});H.klumpen(1,-17,3,3,E.haut,{v:.7,rau:0});H.schild(0,-14,62,13,[[H.t('ohr'),1]],{k:2,r:H.C.bleich})},1],
 grab:[1762,1262,120,80,function(){H.klumpen(0,-2,44,10,FA.matsch,{v:.5,rau:.2});br(-26,0,-26,-46,6,H.C.holz,.5,1);fisch(-48,-50,46,18,0,4,H.C.bleich);br(20,0,20,-34,6,H.C.holz,.5,2);H.schild(22,-62,104,28,[[H.t('grab1'),1],[H.t('grab2'),1]],{k:8,r:H.C.bleich,schief:.04})},1],
 hut:[716,560,60,20,function(){H.klumpen(0,-4,17,5,H.C.stroh,{v:.6,rau:.06});H.klumpen(0,-9,9,7,H.C.stroh,{v:.66,rau:.04,unten:-4});H.kasten(-9,-8,18,2,H.C.rot[3]);for(var a=-24;a<25;a++)if(hs(a,1,2)<.7)H.punkt(a,1+(a&1),E.gischt[1])},1,1],
 steckbrief:[906,500,90,70,function(){balken(0,3,0,-60,7,.5,1);br(-24,-40,24,-41,40,H.C.knochen,.78,2,{zack:3});fisch(-17,-41,36,13,0,3);H.wort(H.t('such1'),0,-60,1,H.C.rot[2]);H.wort(H.t('such2'),0,-34,1,H.C.holz[0])},1],
 planb:[1330,694,80,40,function(){eimer(0,0,1.3);H.klumpen(3,-10,5,5,E.dunkel,{v:.2,rau:.2});H.schild(-4,-44,50,13,[[H.t('planb'),1]],{k:2,r:H.C.bleich});br(-16,0,-16,-34,3,H.C.holz,.5,1)}],
 graete:[1080,730,70,20,function(){graete(-30,-7,60,18,.06)}],
 stiefel:[1176,826,50,30,function(){H.kasten(-6,-20,10,16,H.C.leder[4]);H.kasten(-6,-20,3,16,H.C.leder[5]);H.kasten(-6,-6,20,7,H.C.leder[3]);H.kasten(-6,1,20,1,H.C.leder[0]);br(-1,-20,-3,-30,6,E.silber,.5,1);br(-10,-34,4,-31,5,E.silber,.4,2,{zack:3})}],
 kescher:[1592,612,90,30,function(){br(-40,-2,6,-9,4,H.C.holz,.62,1,{rund:1});for(var a=0;a<TAU;a+=.05)H.kasten(22+Math.cos(a)*15,-11+Math.sin(a)*9,2,2,H.C.eisen[a>3?6:3]);netz([[9,-15],[34,-17],[35,-6],[22,-1],[9,-5]],6);br(18,-12,30,-5,8,H.C.rot,.5,2,{zack:2})}],
 holzbein:[1820,884,60,24,function(){br(-24,-3,16,-9,8,H.C.holz,.64,1,{rund:1});br(14,-9,26,-11,13,H.C.leder,.5,2);for(var i=0;i<6;i++)H.kasten(-10+i*3,-11+Math.abs(i-2.5),2,3,E.dunkel[1]);H.kasten(24,-16,2,11,H.C.eisen[5])}],
 flasche:[1236,1064,60,34,function(){br(-20,-15,10,-15,13,FA.flach,.62,1,{rund:1});br(10,-15,20,-15,5,FA.flach,.72,2);H.kasten(20,-18,5,5,H.C.holz[6]);H.schild(-2,-8,98,12,[[H.t('flasche'),1]],{k:2,r:H.C.bleich})}],
 schwimmer:[820,716,70,20,function(){H.seil(-30,-3,30,-4,4,2);for(var i=0;i<5;i++)H.klumpen(-26+i*13,-5+(i%2)*2,5,4,i%2?H.C.rot:H.C.holz,{v:.7,rau:0,k:i})}],
 anker:[1856,1186,80,50,function(){br(-20,-3,14,-34,6,H.C.eisen,.5,1,{rund:1});for(var a=-1.1;a<1.9;a+=.06)H.klumpen(-10+Math.cos(a+2.2)*20,-14+Math.sin(a+2.2)*15,3,3,H.C.eisen,{v:.5,rau:0});br(2,-34,20,-20,4,H.C.holz,.6,2);H.klumpen(24,-5,17,6,H.C.knochen,{v:.7,rau:.1});H.seil(14,-34,34,2,5,3)}],
 ruder:[520,700,90,20,function(){br(-40,-2,-4,-8,4,H.C.holz,.64,1,{rund:1,zack:6});br(4,-6,24,-4,4,H.C.holz,.6,2,{rund:1,zack:6});br(22,-4,42,-2,12,H.C.holz,.66,3,{zack:3})}],
 haken:[240,770,50,60,function(){br(2,2,2,-8,20,H.C.rinde,.4,1);br(4,-6,4,-46,5,H.C.eisen,.6,2,{rund:1});for(var a=0;a<3.4;a+=.06)H.klumpen(-6+Math.cos(a)*10,-14+Math.sin(a)*10,2.6,2.6,H.C.eisen,{v:.6,rau:0});H.klumpen(-15,-20,9,7,H.C.rot,{v:.7,rau:.1});H.kasten(-19,-22,3,3,H.C.knochen[6])}],
 seil:[570,680,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,H.C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3)}],
 muscheln:[1500,1268,60,16,function(){for(var i=0;i<6;i++){H.klumpen(-18+i*7,-3-(i%3)*3,5,3.4,H.C.knochen,{v:.66,k:i,rau:.1});H.kasten(-20+i*7,-3-(i%3)*3,5,1,H.C.knochen[2])}H.klumpen(4,-9,2,2,E.kreide,{v:.9,rau:0})}],
 kerzen:[700,1190,40,16,function(){[[-9,9],[-2,5],[6,11],[12,3]].forEach(function(p){H.kasten(p[0],-p[1],4,p[1],H.C.knochen[5]);H.kasten(p[0],-p[1],1,p[1],H.C.knochen[6]);H.punkt(p[0]+2,-p[1]-1,H.C.holz[0]);H.kasten(p[0]-2,-1,8,2,H.C.knochen[3])})}],
 teller:[470,1168,90,30,function(){H.klumpen(0,-5,16,6,H.C.leder,{v:.72,rau:0});H.klumpen(0,-7,12,3.6,H.C.leder,{v:.46,rau:0});graete(-10,-8,22,7,.05);H.schild(0,-1,96,12,[[H.t('teller'),1]],{k:2,r:H.C.bleich})}],
 hocker:[236,1052,50,30,function(){br(-10,1,-7,-16,4,H.C.holz,.5,1);br(11,1,8,-16,4,H.C.holz,.44,2);br(1,3,1,-14,4,H.C.holz,.56,3);H.klumpen(0,-18,15,5,H.C.holz,{v:.7,rau:0});for(var i=0;i<3;i++)H.kasten(-6+i*6,-24,1,5,H.C.eisen[6])}],
 messer:[760,1172,40,20,function(){br(-4,2,2,-14,3,H.C.eisen,.7,1);br(2,-13,5,-22,5,H.C.holz,.6,2,{rund:1})}],
 lampe:[1650,1186,30,24,function(){laterne(0,-15,0);H.kasten(-1,-10,1,8,H.C.eisen[6])}],
 gebiss:[1050,1050,30,14,function(){for(var i=0;i<2;i++){H.klumpen(0,-3-i*5,7,3,H.C.rot,{v:.6,rau:0});for(var j=0;j<5;j++)if(j!==2||i)H.kasten(-5+j*2.2,-4-i*3,2,2,H.C.knochen[6])}H.seil(7,-5,14,0,2,1)}],
 plan:[1846,1076,60,26,function(){H.kasten(-20,-18,40,18,H.C.knochen[5]);H.kasten(-22,-19,4,20,H.C.knochen[3]);H.kasten(18,-19,4,20,H.C.knochen[3]);H.klumpen(2,-10,11,5,FA.flach,{v:.6,rau:.2});H.kasten(-13,-15,5,1,H.C.rot[2]);H.kasten(-11,-17,1,5,H.C.rot[2])}],
 krug:[1780,1010,40,30,function(){H.klumpen(0,-10,10,11,H.C.leder,{v:.6,rau:.03});H.kasten(-5,-25,10,6,H.C.leder[4]);H.kasten(-6,-26,12,2,H.C.leder[6]);for(var a=-1.4;a<1.5;a+=.1)H.kasten(8+Math.cos(a)*7,-14+Math.sin(a)*7,2,2,H.C.leder[5]);H.klumpen(20,-1,12,3,FA.halb,{v:.5,rau:.2})}],
 glocke:[636,446,40,60,function(){br(0,2,3,-52,3,H.C.holz,.6,1,{rund:1});br(3,-52,18,-56,2,H.C.holz,.6,2);H.klumpen(18,-49,4,5,H.C.bronze,{v:.7,rau:0});H.seil(3,-52,-16,-40,0,1)}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*30);y+=Math.round((hs(n,S.s,62)-.5)*14)}if(!q[6]&&y>400&&tiefe(x,y)>-14)continue;(function(q,x,y,nass){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+24,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});if(!nass)H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,q[6])}
 // Schilfinseln im See, weit weg und darum klein
 [[640,262,.5],[705,246,.4],[1240,238,.36],[1660,252,.5],[1985,270,.6],[60,262,.5]].forEach(function(p,i){L.push({x:p[0]+Math.round((hs(i,S.s,80)-.5)*60),y:p[1],male:function(g){var B=H.zeichnung(110,90,55,76,function(){for(var j=0;j<46;j++){var x=(hs(j,i,1)-.5)*78,h=(20+hs(j,i,2)*62)*p[2]*1.5*(1-Math.abs(x)/70),o=(hs(j,i,3)-.5)*.4;for(var a=0;a<h;a++)H.punkt(x+a*o,2-a,FA.schilf[Math.min(6,(a/h*4+j/20)|0)])}for(a=-44;a<44;a++)H.kasten(a,3,1,2+hs(a,i,4)*5*(1-Math.abs(a)/44),FA.tief[1])},{umriss:0,schnee:b.schnee?3:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 // Vordergrund: Schilf und Steine am unteren Rand, so tief läuft niemand (Kämpfer bis Zeile 1360). In der Mitte frei für den Karren
 if(S.w!==3)[90,400,680,1380,1690,1980].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*100);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(280,140,140,120,function(){var r=(i===2||i===3?20:32)+hs(i,S.s,71)*12,j,a;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.3);fels(-r*.2,-r*.4,r*1.05,r*.9,i+40+S.s,.36);for(j=0;j<44;j++){var h=34+hs(i,j,3)*62,o=j&1?1:-1,X=-118+j*5.4;for(a=0;a<h;a++)H.kasten(X+a*a*.006*o,6-a,a<h*.6?3:2,1,FA.schilf[Math.min(6,(a/h*5+hs(i,j,5))|0)]);if(j%5===1)br(X+h*h*.006*o,8-h,X+h*h*.006*o+o,-6-h,5,H.C.leder,.5,j,{rund:1})}},{schnee:b.schnee?5:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Fischkisten, höchstens 108 × 74 ──
function kiste(x,y,b,h,voll,k){var i;for(var j=0;j<9;j++)H.kasten(x-b/2+3-j*.2,y-h-6+j,b-6+j*.4,1,E.dunkel[j<4?1:2]);br(x-b/2+2,y-h-7,x+b/2-2,y-h-7,4,H.C.holz,.5,k);
 if(voll)for(i=0;i<(voll>1?9:4);i++){var u=(hs(k,i,1)-.5)*b*.5,o=hs(k,i,4)<.5;fisch(x+u+(o?-13:13),y-h-2-(voll>1?(i<5?5:11)*(1-Math.abs(u)/b):-1)+hs(k,i,2)*3,o?27:27,9,o?hs(k,i,3)*.4-.2:Math.PI+hs(k,i,3)*.4-.2,k+i)}
 for(i=0;i<3;i++)br(x-b/2,y-h+4+i*h/3,x+b/2,y-h+4+i*h/3,h/3-1,H.C.holz,.66-i*.05,k+i,{zack:2,nagel:[4,b-5]});br(x-b/2+3,y+1,x-b/2+3,y-h,5,H.C.holz,.72,k+5);br(x+b/2-3,y+1,x+b/2-3,y-h,5,H.C.holz,.56,k+6)}
function kisten(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;if(f===2){kiste(-23,-9,46,19,2,3);kiste(24,-8,46,19,2,17);kiste(1,-31,44,17,2,31);for(i=0;i<5;i++)fisch(-46+i*18,1+hs(i,1,5)*4,24,8,hs(i,2,5)*.5-.25,i+60);fisch(44,-22,-20,7,Math.PI/2,71)}
  else if(f===1){kiste(-22,-7,46,19,0,3);kiste(22,-2,46,19,1,31);fisch(-40,3,24,8,.1,60);fisch(4,5,22,7,-.12,61)}
  else{kiste(-24,-4,44,18,0,3);br(10,0,46,-8,15,H.C.holz,.6,5,{zack:4,nagel:[4,30]});br(14,-10,44,-19,6,H.C.holz,.66,6,{zack:3});graete(-8,2,34,11,.08);for(i=0;i<14;i++)H.punkt(-44+hs(i,1,7)*88,2+hs(i,2,7)*5,E.silber[6])}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ── alle Teile hell: Das Gerüst legt sonst die Lichter der Nachbarbilder mit auf jedes Bild. Abgedunkelt wird darum hier
function leben(b){szene(b);var L=[];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:true,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0);if(!hell&&b.zeit!=='tag'){g.globalCompositeOperation='source-atop';g.fillStyle=b.zeit==='nacht'?'rgba(10,18,52,.5)':'rgba(96,44,30,.3)';g.fillRect(0,0,br,ho)}}})}
 // Kahn schaukelt am Steg. Er heißt wie die drei davor
 teil(872,318,176,84,88,56,8,4,0,false,function(i){var a=i/8*TAU,w=Math.sin(a)*.05,he=Math.sin(a+1)*1.6,x,y;H.seil(60,-16+he,86,-24,5,2);for(x=-74;x<=74;x++){var q=x/74,o=-14-q*q*13+x*w+he,u=8-Math.pow(Math.abs(q),3)*13+he;for(y=o-5;y<o;y++)H.punkt(x*.97,y,Math.abs(q)<.93?E.dunkel[y<o-3?3:1]:H.C.holz[5]);for(y=o;y<u;y++){var t=(y-o)/(u-o);H.punkt(x,y,T(t<.18?H.C.bleich:t>.62?H.C.rot:H.C.holz,.66-q*.12-t*.3+(rau((x+90)/20,t*5+9,3)-.5)*.3-(Math.abs(t-.45)<.05?.2:0),x+90,y+90))}}
  br(-24,-20+he-24*w,-22,-9+he-24*w,8,H.C.holz,.5,1);br(20,-19+he+20*w,22,-9+he+20*w,8,H.C.holz,.5,2);br(-58,-34+he-40*w,40,-16+he+30*w,4,H.C.holz,.7,3,{rund:1});H.schild(4,-10+he,62,13,[[H.t('titus4'),1]],{k:3,r:H.C.bleich,schief:w});
  for(x=-84;x<84;x++){var g=hs(x>>2,i>>1,4);if(g>.3&&Math.abs(x)<82-g*20)H.kasten(x,8+he*.5-Math.pow(Math.abs(x/80),3)*8+(g>.7?3:0),1,1+(g>.8),E.gischt[g*3|0])}for(x=-60;x<60;x++)for(y=11;y<24;y+=2)if(hs((x+i*2)>>3,y,7)<.5-(y-11)*.03)H.punkt(x,y,FA.tief[1])},1);
 // Netz weht, Schwimmer oben
 teil(1670,316,142,128,71,64,6,5,.4,false,function(i){var a=i/6*TAU,k;function W(y){return Math.sin(a+y/26)*4*(y+60)/110}netz([[-62,-60],[63,-61],[62+W(46),44],[24+W(50),52+Math.sin(a)*3],[-20+W(46),46],[-60+W(50),50-Math.sin(a)*2]],10,function(x,y){return-W(y)});for(k=0;k<9;k++)H.klumpen(-58+k*14.5,-59,5,5,k%4?H.C.holz:H.C.rot,{v:.7,rau:0,k:k});fisch(8+W(0),-4,26,10,.7,4)});
 // Ringe in der Bucht: jemand atmet noch, oder etwas
 teil(790,476,84,40,42,20,7,6,1.4,false,function(i){if(!i)return;for(var k=0;k<2;k++){var r=i*6-k*11;if(r<2)continue;for(var a=0;a<TAU;a+=.06)if(hs(a*9|0,i,k)>i*.09)H.kasten(Math.cos(a)*r,Math.sin(a)*r*.44,2,1,E.gischt[i<4?2:1])}if(i<3)H.klumpen(0,0,2,2,E.gischt,{v:.8,rau:0})});
 // Rauch aus dem Ofen
 teil(1524,104,66,84,26,80,6,5,0,false,function(i){for(var k=0;k<5;k++){var q=(k+i/6)/5,r=5+q*11;for(var y=-r;y<r;y++)for(var x=-r;x<r;x++){var d=Math.hypot(x,y)/r+(rau((x+40)/5+k*9,(y+40)/5,8)-.5)*.7;if(d<1&&hs((x+60)>>1,(y+60)>>1,k)>q*1.05)H.punkt(Math.sin(q*5)*5+q*12+x,-6-q*64+y*.8,H.C.stein[Math.min(8,5+(d<.6&&y<0?2:0)+(x<0?1:0))])}}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'fisher',karren:[1000,1185],posten:{feuer:[[1470,1040],[1424,600]],barrikade:[[1130,650],[1340,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);see(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'fish',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;kisten(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ti=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:ti.x+63,y:ti.y-90,r:300,farbe:f,kraft:k},{x:1000,y:268,r:150,farbe:f,kraft:k*.8},{x:150,y:284,r:220,farbe:f,kraft:k*.9},{x:1520,y:356,r:190,farbe:f,kraft:k}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
