// WAS DIE DATEI TUT: Kampfbild „Iron Mine“ (RZ11, RAUBZUG_FAHRPLAN.md): Der Berg gibt nichts her. Man nimmt es ihm. Musterbild für Strich, Maßstab und Licht der anderen 27 Betriebe.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Berg und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben, Farbreihen dunkel → hell). Alles Stehende mit den Zeichnern aus betriebzeichner.js (H.zeichnung, H.brett, H.klumpen …).
//  oben: Bergwand aus Felsblöcken (wand) mit Absätzen, Erzadern und allem, was daran hängt; Fuß der Wand bei fuss(x), also hinter der Kampffläche
//  Arbeitsweg: Stollen → Bohlenweg mit Karrenspuren → Scheidebank → Erzkörbe → Karren. So verrät der Boden den Betrieb auch in der Mitte.
//  Kleinkram: KLEIN, jedes mit fester Stelle; rund zwei Drittel liegen je Mine da (Seed). Drei Fassungen: grün (Tannen, Moos), trocken (Sandfels, Dornbusch), kalt (blaugrauer Fels, Schnee).
// Für die anderen Bilder abschauen: szene() (eine Rechnung für alles), boden() (grobe Felder alle 8 Punkte, dazwischen gerechnet), koerbe() (Beute in drei Füllständen), leben() (kleine bewegte Teile, Bild 0 = Ruhelage).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 erz:F('2a100c 43190f 5f2515 7b331c 964525 ae5a33 c47549 d99868'),
 brocken:F('1c0f12 2f191a 472420 603026 7a3e2d 965239 b06d4e'),
 pfad:F('2a1a14 3a261c 493226 583e30 674b3b 765947 876a56 987b66'),
 oel:F('17161c 201f29 2a2c38 363c48 45505a 5a6a70'),film:F('5a3f6b 3f5f7a 3f7a68 7a7a3f 8c5a36'),
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),
 staub:F('3f1f16 53291c 673423 7a402b 8b4d35 9b5c42 ad7056 c18b70'),
 wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565')};
var FASS={
 gruen:{fels:F('221e1d 353030 4a4442 615a55 7a726a 948b80 ada496 c6bdad'),schotter:F('3b2118 4e2d20 603a2a 714734 825540 93654e a5775f b88c73'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),fern:['6d8797','536d7c','43545c']},
 trocken:{fels:F('2f2118 4a3423 674a32 856343 a07c56 b9966e cfaf88 e2c7a3'),schotter:F('4b2a1b 623a26 784b32 8c5c3e 9e6d4c af7f5c bf9370 cfa988'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),pfad:F('402619 53331f 694329 7e5434 926541 a57751 b88a63 c99f79'),fern:['c9a078','a97d59','84604a']},
 kalt:{fels:F('1f232a 323943 48515d 616b77 7c8691 97a1aa b3bbc2 cfd5d9'),schotter:F('33211d 462e28 583b33 694a40 7a594e 8b6a5e 9d7d70 b29488'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),fern:['a3b2c4','8595a9','64748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var tor=j(690,16),L=[
  {typ:'haspel',x:w===4?j(560,10):j(440,16),y:j(596,8),r:54,mb:320,mh:300},
  {typ:'bank',x:j(610,8),y:j(1066,8),r:50,mb:300,mh:240},
  {typ:'hunt',x:tor+j(190,12),y:j(478,8),r:38,mb:240,mh:200},
  {typ:'block',x:j(1236,14),y:j(500,8),r:40,mb:240,mh:240,hacke:1},
  {typ:'stapel',x:w===4?j(470,8):j(346,12),y:w===3?j(1010,8):j(1120,14),r:48,mb:300,mh:200},
  {typ:'block',x:j(1700,30),y:j(930,10),r:36,mb:240,mh:200},
  {typ:'block',x:j(330,24),y:j(925,10),r:34,mb:240,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Wand und außerhalb der Kampffläche
 var D=[{typ:'tor',x:tor,y:372,mb:460,mh:400},{typ:'unfall',x:992,y:372,mb:300,mh:300},{typ:'helme',x:1196,y:368,mb:280,mh:200},{typ:'chef',x:1404,y:368,mb:320,mh:330},{typ:'halde',x:1730,y:378,mb:640,mh:400}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=470+z()*40;y<(w===3?1180:1350);y+=120+z()*90)D.push({typ:['baum','stumpf','fels','baum','stumpf','stumpf'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:260,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+7*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
function gipfel(x){var u=(x-S.tor-60)/900,h=34+86*Math.min(1,u*u)+(rau(x/150,4,S.s)-.5)*70+(rau(x/46,5,S.s)-.5)*34;return Math.max(10,h+(rau(x/13,6,S.s)-.5)*12)}
// Bohlenweg vom Stollen zur Scheidebank und weiter zum Karren
function wegpunkt(t){var a=[S.tor,372],b=[S.tor+20,600],c=[960,800],d=[800,1120],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Horizont und Bergwand ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
// Felsblöcke: Abstand zur nächsten und zweitnächsten Mitte, die Mitten stehen in Tabellen
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil((hoch||480)/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i,u=x-X[o],v=y-Y[o],d=Math.max(Math.abs(u)+Math.abs(v)*.55,Math.abs(v)+Math.abs(u)*.35);d*=d;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}
function wand(b){var s=S.s,gr=bloecke(82,46,s+20,760),kl=bloecke(27,16,s+30,760),A=[0,0,0,0],K=[0,0,0,0],k1=kachel(256,4,s+40),kalt=!!b.schnee||FA===FASS.kalt,tr=FA===FASS.trocken;
 for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x),h=u-o,l1=o+h*.34+(rau(x/90,7,s)-.5)*44,l2=o+h*.68+(rau(x/110,8,s)-.5)*36,b1=rau(x/120,9,s)>.36?5+rau(x/12,10,s)*7:0,b2=rau(x/130,11,s)>.42?5+rau(x/12,12,s)*7:0,dt=Math.abs(x-S.tor);if(dt<170)b2=0;
  for(var y=Math.floor(o);y<u;y++){var wx=x+(rau(x/44,y/40,s+1)-.5)*26,wy=y+x*.13+(rau(x/60,y/30,s+2)-.5)*22;gr(wx,wy,A);kl(wx+7,wy,K);
   var v=.5+(A[3]-.5)*.34-A[1]*(A[3]*2.6%1-.2)*.42-A[2]*(.16+A[3]*7.3%1*.4)+(K[3]-.5)*.17-K[2]*.12-K[1]*(K[3]*5%1-.4)*.2+k1.l[(y&255)*256+(x&255)]*.16,t=(y-o)/h;if(A[0]<.05)v-=.32;else if(A[0]<.1)v-=.12;if(K[0]<.07)v-=.1;
   v+=.1-t*.2;var ader=rau((x+y*1.5)/190,(y-x*.22)/30,s+50),erz=ader>.7||ader>.665&&hs(x>>1,y>>1,51)<.5,d1=y-l1,d2=y-l2,abs=0;
   if(b1&&d1>0&&d1<b1)abs=1+d1/b1;else if(b2&&d2>0&&d2<b2)abs=1+d2/b2;else if(b1&&d1<=0&&d1>-7||b2&&d2<=0&&d2>-7)v-=.17;else if(b1&&d1>=b1&&d1<b1+12||b2&&d2>=b2&&d2<b2+12)v-=.1;
   if(y-o<4)v+=.18;if(u-y<18)v-=.02*(18-(u-y))*.6;
   var c=erz?T(E.erz,v-.04,x,y):T(FA.fels,v,x,y);
   if(abs||y-o<5+rau(x/9,1,s)*7){var q=rau(x/14,y/9,s+60);if(kalt&&q>.2)c=T(E.schnee,.72-(abs?abs-1:.2)*.4,x,y);else if(!tr&&q>.42)c=T(FA.gras,.66-(abs?abs-1:.2)*.4+(hs(x,y>>1,3)-.5)*.3,x,y);else if(abs)c=T(FA.fels,.8-(abs-1)*.3,x,y)}
   else if(!kalt&&!tr&&(b1&&d1>0&&d1<b1+rau(x/3.4,2,s)*30-6||b2&&d2>0&&d2<b2+rau(x/3.4,3,s)*30-6))c=T(FA.gras,.4+(hs(x,y>>2,4)-.5)*.5,x,y);
   // Rostfahnen laufen aus den Adern herunter
   else if(!erz&&rau(x/5,y/170,s+52)+(hs(x>>1,y>>1,54)-.5)*.16>.77&&rau(x/60,y/70,s+53)>.52)c=T(E.staub,v+.02,x,y);
   P(x,y,c)}}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,W=[];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=40;i++)W.push(wegpunkt(i/40));W.push([900,1150],[1020,1180]);
 var bk=S.L[1],ha=S.L[0],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var pf=62+rau(x/70,y/60,s+1)*34-d;pf=Math.max(pf,105-Math.hypot((x-bk.x-90)*.62,(y-bk.y)*1.5),84-Math.hypot((x-ha.x)*.7,(y-ha.y)*1.4));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);                                                                                          // Trampelpfad und Straße
  var ra=Math.min(x,B0-x)/300,ru=(Z0-y)/210;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.3+Math.max(0,1-ru)*.26-(FA===FASS.trocken?.1:0);      // Bewuchs
  fe[2][o]=rau(x/190,y/90,s+5)*.68+rau(x/60,y/34,s+6)*.32;                                                              // nackter Fels
  fe[3][o]=rau(x/200,y/110,s+7)*.6+rau(x/52,y/30,s+8)*.4+Math.max(0,1-Math.hypot((x-bk.x-130)/330,(y-bk.y)/170))*.3+Math.max(0,1-Math.hypot((x-1690)/360,(y-400)/170))*.4;      // Erzstaub
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11;                                                 // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(74,40,s+70,1700),A=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.schotter,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?E.staub:E.wasser;v=.36+(na<16?.16:.05)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*24>0){m=1;r=FA.pfad||E.pfad;v=.52+l1*.24+l2*.36+(a3-.5)*.1}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[2]+fr*.1>.69){m=3;r=FA.fels;pl(x+a2*9,y*1.05,A);v=.55-A[1]*.1-A[2]*.13+(A[3]-.5)*.1+l1*.14+(a3-.5)*.05;if(A[0]<.045)v-=.2}
   else if(z[3]+fr*.3>.66){m=4;r=E.staub;v=.54+l1*.3+l2*.34+(a3-.5)*.12}
   else v=.5+l1*.3+l2*.44+l3*.07+(a3-.5)*.09;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08;else if(m===3)v+=.07}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function bohle(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(rau(a/9+k,e/4,k)<.24||l/2-Math.abs(a)<hs(e+20,k,2)*5)continue;P(x,y,T(H.C.holz,v+(rau(a/26,e/2,k+1)-.5)*.3+(e<-w/2+1.6?.13:e>w/2-1.8?-.2:0),x,y));if(e>w/2-1.6){ton(x+1,y+1,.7);ton(x+1,y+2,.8)}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,dx,dy,n,s=S.s;
 // Karrenspuren rechts und links vom Bohlenweg, die Bohlen zertreten, in der Mitte des Platzes fast weg
 for(i=0;i<1500;i++){t=i/1500;p=wegpunkt(t);q=wegpunkt(Math.min(1,t+.01));dx=q[0]-p[0];dy=q[1]-p[1];n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;for(j=-1;j<2;j+=2){x=p[0]-dy*46*j;y=p[1]+dx*40*j;m=mat(x,y);if(m===9||m===5||rau(t*40,j+3,s)<.22)continue;for(var e=-3;e<=3;e++)ton(x+(Math.abs(dy)>.6?e:0),y+(Math.abs(dy)>.6?0:e),e<-1?.72:e<2?.8:1.1)}}
 for(i=0;i<58;i++){t=(i+.3)/58;p=wegpunkt(t);if(hs(i,s,41)<(Math.abs(p[1]-800)<90?.52:.2))continue;q=wegpunkt(Math.min(1,t+.01));bohle(p[0]+(z()-.5)*9,p[1]+(z()-.5)*3,60+z()*14,10,Math.max(-.5,Math.min(.5,Math.atan2(-(q[0]-p[0]),q[1]-p[1])*.7+(z()-.5)*.2)),i,.4+z()*.12)}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Pfützen mit Ölfilm
 (S.PF=[[1130,930,58,20],[540,770,50,17],[1530,790,64,19],[930,560,40,14],[1400,1180,60,19],[300,1240,66,20],[1010,1290,80,20]]).forEach(function(p,k){if(mat(p[0],p[1])===5||hs(k,s,42)<.14||b.schnee&&k%2)return;p[4]=1;oval(p[0],p[1],p[2]*1.3,p[3]*1.45,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.45)+(rau(x/17,y/9,k+30)-.5)*.62;if(r<.94){var f=rau((x+y*1.4)/30,y/8,k+31),c=T(E.oel,.42+(y-p[1])/p[3]*.2+(rau(x/26,y/5,33)-.5)*.6,x,y);if(f>.6&&r<.78&&(x+y&1||f>.68))c=E.film[Math.floor((f*22+x/26)%5)];if(r>.86&&v<0)c=E.pfad[0];P(x,y,c);MAT[y*B0+x]=5}else if(r<1.22&&mat(x,y)!==5)P(x,y,T(E.pfad,r<1?.5:.2+(r-1)*1.2+(v>0?.12:0),x,y))})});
 // Schotter: feine Splitter überall, größere Brocken am Rand und am Fuß der Wand
 for(i=0;i<15000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.2);ton(x+1,y,1.12);ton(x+1,y+1,.76);ton(x+2,y+1,.8)}else{ton(x,y,.76);ton(x+1,y,.82)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(mi<z()*1.05)continue;m=mat(x,y);if(m>4)continue;kiesel(x,y,1.6+z()*(mi>.8?4.4:2.6),i%11===0?E.staub:i%3?FA.schotter:FA.fels,i)}
 for(x=6;x<B0;x+=9+z()*20){y=fuss(x)+z()*13;if(Math.abs(x-S.tor)<74)continue;kiesel(x,y,4+z()*8,z()<.25?E.erz:FA.fels,x|0)}
 // Erzkrümel vom Karren gefallen, längs des Wegs
 for(i=0;i<90;i++){p=wegpunkt(z());x=p[0]+(z()-.5)*130;y=p[1]+(z()-.5)*30;if(mat(x,y)<5)kiesel(x,y,1.4+z()*2,E.erz,i+50)}
 // Tritte: viele hinein, wenige heraus
 for(i=0;i<9;i++){var ax=S.tor+(z()-.5)*70,ay=400,bx=[520,760,1010,1180,1420,640,900,1330,470][i],by=[700,860,930,760,700,930,1080,980,1160][i],l=Math.hypot(bx-ax,by-ay)/26;for(j=1;j<l;j++){t=j/l;x=ax+(bx-ax)*t+Math.sin(t*3+i)*26+(j&1?6:-6);y=ay+(by-ay)*t;if(mat(x,y)>4||mat(x,y)===3)continue;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.74:.86)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}}
 // Büschel auf dem Bewuchs, dazu einzelne in Ritzen
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%46))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 // Kreide am Boden: jemand hat sich Mühe gegeben
 kreide('graben',1420,892);kreide('graben2',1530,952);[[1360,936],[1440,950],[1396,968]].forEach(function(p,k){if(mat(p[0],p[1])>4)return;oval(p[0],p[1],19,8,function(x,y,u,v,q){P(x,y,q>.7?T(E.pfad,v<0?.16:.8,x,y):T(E.dunkel,.55+v*.4,x,y))});for(var i=0;i<14;i++)kiesel(p[0]+17+hs(i,k,1)*20,p[1]-3+hs(i,k,2)*9,2+hs(i,k,3)*2.4,FA.schotter,i)});
 function kreide(t,x,y){if(mat(x,y)>4)return;var c=H.leinwand(160,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),80,2,16,'#000');var d=g.getImageData(0,0,160,24).data;for(var j=0;j<24;j++)for(var i=0;i<160;i++)if(d[(j*160+i)*4+3]>110)for(var e=0;e<4;e++)if(hs(i*2+e,j,8)>.24)P(x-160+i*2+(e&1),y-20+j*2+(e>>1),E.kreide[1+(e&1)])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function brocken(x,y,r,k,o){if(r<3)H.klumpen(x,y,r,r*.8,E.erz,{k:k,v:.5});else{fels(x,y,r*1.08,r*.92,k,.56,E.brocken);for(var i=0;i<r*.7;i++){var a=x+(hs(k,i,1)-.6)*r*1.2,c=y+(hs(k,i,2)-.65)*r;H.punkt(a,c,H.C.eisen[7]);H.punkt(a+1,c,H.C.eisen[5])}}}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function hacke(x,y,w,l,k){var dx=Math.cos(w),dy=Math.sin(w),ex=x+dx*l,ey=y+dy*l;br(x,y,ex,ey,4,H.C.holz,.68,k,{rund:1});for(var i=-1;i<2;i+=2)for(var t=0;t<=1;t+=.05){var a=t*l*.36*i,u=t*t*l*.13;H.klumpen(ex-dy*a-dx*u,ey+dx*a-dy*u,3.3-t*2.1,3.1-t*2,H.C.eisen,{v:.62,rau:0,k:3})}}
function helm(x,y,g,k){H.klumpen(x,y-g*.55,g,g*.8,H.C.eisen,{v:.56,rau:.04,k:k,unten:y});br(x-g*1.2,y,x+g*1.2,y,3,H.C.eisen,.46,k);H.kasten(x-1,y-g*1.25,3,g*.9,H.C.bronze[4])}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function korb(x,y,b,h,voll,k){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++){var v=.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0);H.punkt(x+i,y-h+j,T(E.korb,v,i+80,j))}}
 for(j=-5;j<=5;j++)for(i=-b/2;i<b/2;i++)if(i*i/(b*b/4)+j*j/27<1)H.punkt(x+i,y-h+j,T(voll?E.brocken:E.dunkel,voll?.2:.2+j*.05,i+80,j+9));
 if(voll)for(i=0;i<(voll>1?11:5);i++){var u=(hs(k,i,1)-.5)*2;brocken(x+u*b*.38,y-h-1-(voll>1?(1-u*u)*12*hs(k,i,2)+2:-1),4+hs(k,i,3)*3.4,k+i)}
 for(i=-b/2;i<b/2;i++){var t=Math.sqrt(1-i*i/(b*b/4))*5;H.punkt(x+i,y-h+t,E.korb[i&2?5:3]);H.punkt(x+i,y-h+t+1,E.korb[i&2?3:1])}}

// ── Große Dinge ──
var DING={
 // Stollentor: Grubenholz im Hang, Trockenmauer rechts und links, drei Türstöcke im Dunkeln
 tor:function(d,b){var i,x,y,w=62,h=136,sn=b.schnee;
  for(y=-h-16;y<4;y++)for(x=-w-6;x<=w+6;x++){var t=Math.max(Math.abs(x)/(w+6),1-(y+h+16)/(h+20)*1.02);H.punkt(x,y,T(E.dunkel,.06+(t>.7?(t-.7)*.8:0)+(y>-14?(y+14)*.022:0)+(rau(x/7+20,y/6+40,d.k)-.5)*.2,x+90,y+220))}
  [[30,82,.1],[42,104,.2],[54,122,.32]].forEach(function(q,i){var a=q[0],c=q[1],u=-14+i*6;br(-a,u,-a+1,-c,7+i*2,H.C.holz,q[2],i,{rund:1});br(a,u,a-1,-c,7+i*2,H.C.holz,q[2]-.04,i+3,{rund:1});br(-a-6,-c-3,a+6,-c-3,8+i*2,H.C.holz,q[2]+.05,i+6,{rund:1})});
  for(i=0;i<5;i++)br(-30-i*7,-12+i*4,30+i*7,-12+i*4,4,H.C.holz,.14+i*.06,i+20);
  // Trockenmauer, zur Seite niedriger
  for(var s=-1;s<2;s+=2)for(var r=0;r<9;r++)for(i=0;i<5-r*.42;i++){var bx=s*(94+i*25+(r%2)*9),by=-7-r*15;quader(bx+(hs(r,i,s+3)-.5)*4,by,13.5+(hs(r,i,s+4)-.5)*4,7.6,d.k+r*9+i+(s>0?70:0),.52+(hs(r,i,s+9)-.5)*.22-(s>0?.05:0))}
  // Türstock vorn, Kappe, Verzug darüber
  for(i=0;i<9;i++)br(-104+i*26,-h-20-hs(i,1,d.k)*5,-104+i*26,-h-54-hs(i,2,d.k)*9,25,H.FASSUNG[S.fn].brett,.44+hs(i,3,d.k)*.2,d.k+i,{zack:5});
  balken(-w-8,3,-w-3,-h-6,23,.56,d.k+1);balken(w+8,3,w+3,-h-6,23,.46,d.k+2);balken(-w-3,-h+26,-w+26,-h-4,10,.5,d.k+3);balken(w+3,-h+26,w-26,-h-4,10,.42,d.k+4);
  balken(-118,-h-14,118,-h-18,28,.6,d.k+5,{nagel:[42,194]});for(i=0;i<4;i++){H.seil(-w-17,-h+2+i*4,-w+7,-h+4+i*4,1,4);H.seil(w-7,-h+4+i*4,w+17,-h+2+i*4,1,4)}
  H.dach(0,-h-84,252,38,H.FASSUNG[S.fn].dach,d.k,{oben:214,lage:12});
  // Delle in der Kappe, Schild, Hufeisen verkehrt herum: das Glück ist schon ausgelaufen
  H.klumpen(34,-h-6,9,6,H.C.holz,{v:.2,rau:.3,k:2});for(i=0;i<5;i++)H.punkt(30+i*2,-h+1+i%2,H.C.rot[2]);H.schild(-14,-h-29,108,18,[[H.t('kopf'),1]],{k:4,r:H.C.bleich,schief:.02});
  for(i=0;i<34;i++){var a=-.5+i/33*(Math.PI+1);H.kasten(82+Math.cos(a)*8,-h-14-Math.sin(a)*9,3,3,H.C.eisen[i%5?5:2])}
  // roter Lappen am Pfosten wie auf der Weltkarte
  H.kasten(-w-15,-74,13,22,H.C.rot[3]);H.kasten(-w-15,-74,3,22,H.C.rot[4]);for(i=0;i<13;i++)H.kasten(-w-15+i,-52,1,hs(i,1,3)*7,H.C.rot[2]);
  // Käfig: Tür offen, Vogel weg
  br(-146,-h-1,-w-10,-h-5,7,H.C.holz,.56,9,{rund:1});H.kasten(-129,-h+2,2,12,H.C.eisen[4]);for(i=-20;i<=20;i++){var o=-h+34-Math.sqrt(400-i*i);H.kasten(-128+i,o,1,-h+76-o,i%8===0?H.C.bronze[i<4?6:4]:E.dunkel[i<-6?3:2]);H.punkt(-128+i,o,H.C.bronze[5])}H.kasten(-149,-h+48,42,2,H.C.bronze[5]);H.kasten(-150,-h+74,44,5,H.C.bronze[4]);H.kasten(-141,-h+62,26,2,H.C.holz[6]);H.klumpen(-134,-h+73,4,2,E.gelb,{v:.7});H.schild(-128,-h+81,54,15,[[H.t('kaefig'),1]],{k:7,r:H.C.bleich});
  // Strichliste auf der Brettertafel rechts
  for(i=0;i<3;i++)br(90,-98+i*17,196,-99+i*17,17,H.C.holz,.36+i*.03,d.k+30+i,{zack:4,nagel:[8,96]});for(var g=0;g<15;g++){var X=96+g%5*19,Y=-104+(g/5|0)*15;for(i=0;i<(g===14?2:4);i++)H.kasten(X+i*3+(hs(g,i,4)*2|0),Y+(hs(g,i,5)*2|0),1,10,E.kreide[2]);if(g<14)for(i=0;i<14;i++)H.punkt(X-1+i,Y+8-i*.5,E.kreide[3])}H.schild(143,-54,84,15,[[H.t('strich'),1]],{k:6,r:H.C.bleich,schief:.03})},
 unfall:function(d){balken(-72,4,-70,-150,12,.5,d.k);balken(72,4,70,-152,12,.44,d.k+1);br(-66,-20,60,-66,7,H.C.holz,.36,d.k+2);H.schild(0,-160,196,62,[[H.t('unfall1'),2],[H.t('unfall2'),2]],{k:d.k%50,schief:.015});
  // Wechseltafel: ein Nagel, darunter liegen die Zahlen, die nie gebraucht wurden
  H.seil(-22,-98,-24,-84,0,3);H.seil(22,-98,20,-86,0,3);br(-40,-68,38,-63,38,H.C.bleich,.72,d.k+5,{zack:3,nagel:[6,70]});H.wort(H.t('unfall3'),0,-84,3,H.C.rot[2],.06);
  [[-46,1],[-30,3],[-12,0]].forEach(function(p,i){br(p[0]-8,p[1]-2-i%2*3,p[0]+10,p[1]-5,14,H.C.bleich,.5,i,{zack:2});H.wort(String(i+1),p[0]+1,p[1]-10,1,H.C.holz[0])})},
 helme:function(d){var i,L=['helm1','helm2','helm3','helm4','helm5'];balken(-96,3,-96,-104,9,.5,d.k);balken(96,3,96,-104,9,.44,d.k+1);br(-108,-60,108,-61,13,H.C.holz,.6,d.k+2,{nagel:[12,204]});br(-104,-54,104,-54,6,H.C.holz,.3,d.k+3);H.schild(0,-112,132,18,[[H.t('helmkopf'),1]],{k:3});
  L.forEach(function(t,i){var x=-82+i*41;if(i<4)helm(x,-67,11,i);else{H.kasten(x-1,-78,2,11,H.C.eisen[4])}br(x-19,-44,x+19,-44+(hs(i,1,d.k)-.5)*3,13,H.C.bleich,.7,i,{zack:2});H.wort(H.t(t),x,-51,1,i<4?H.C.holz[0]:H.C.rot[2])});
  H.klumpen(-84,-74,4,3,H.C.eisen,{v:.1,rau:.3});H.kasten(-43,-80,2,8,H.C.eisen[1]);H.klumpen(1,-76,5,4,H.C.rot,{v:.3,rau:.4});
  // darunter: Stiefel paarweise, der letzte allein
  for(i=0;i<5;i++){var x=-80+i*36+(i===4?6:0);H.kasten(x,-17,7,14,H.C.leder[3]);H.kasten(x,-5,12,6,H.C.leder[2]);H.kasten(x,-17,7,2,H.C.leder[5]);if(i<4){H.kasten(x+11,-15,7,12,H.C.leder[2]);H.kasten(x+11,-4,12,6,H.C.leder[1])}}},
 // Bude des Steigers: lehnt an der Wand, die Tür führt geradewegs in den Schacht
 chef:function(d,b){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<11;i++)br(-78+i*15.6,2,-78+i*15.6,-112-hs(i,1,d.k)*4,16,f.brett,.42+hs(i,2,d.k)*.18-(i>7?.05:0),d.k+i,{zack:3});balken(-84,4,-83,-120,12,.56,d.k+20);balken(84,4,83,-120,12,.44,d.k+21);balken(-90,-114,90,-116,11,.56,d.k+22);
  for(y=-82;y<4;y++)for(x=8;x<56;x++)H.punkt(x,y,T(E.dunkel,.08+(y>-14?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x,y+90));br(3,4,3,-86,7,f.holz,.55,1);br(60,4,60,-86,7,f.holz,.45,2);br(0,-87,64,-88,8,f.holz,.6,3);br(14,-1,16,-54,4,H.C.holz,.6,4);br(34,-1,33,-54,4,H.C.holz,.56,5);for(i=0;i<5;i++)br(14,-8-i*10,35,-9-i*10,4,H.C.holz,.62,i+6);
  for(i=0;i<3;i++)br(68+i*9,3-i*2,70+i*9,-80+i*2,10,f.brett,.5-i*.04,d.k+i+30,{zack:3});[-62,-20].forEach(function(q){H.kasten(65,q,28,4,H.C.eisen[3])});
  // Fenster mit Kerze, Papiere, Schild
  H.kasten(-62,-84,44,32,E.dunkel[2]);br(-66,-86,-14,-86,6,f.holz,.6,7);br(-66,-51,-14,-51,8,f.holz,.66,8);br(-40,-86,-40,-52,4,f.holz,.5,9);H.kasten(-54,-62,5,9,H.C.knochen[5]);H.kasten(-53,-67,3,5,E.gelb[3]);H.kasten(-35,-60,14,7,H.C.knochen[4]);H.kasten(-33,-63,14,4,H.C.knochen[6]);
  H.schild(-38,-44,86,30,[[H.t('chef1'),1],[H.t('chef2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02});
  for(y=-168;y<-140;y++)H.kasten(48,y,16,1,FA.fels[y%7===0?1:4]);H.kasten(45,-172,22,5,FA.fels[5]);H.dach(0,-164,218,54,f.dach,d.k,{oben:168,lage:12})},
 // Halde aus taubem Gestein mit Kipprampe, darauf ein Schubkarren, der nicht mehr zurückkam
 halde:function(d){var i,z=[];for(i=0;i<9;i++)balken(-196+i*22,-10,-190+i*22,-88-i*9,8,.34+(i%2)*.06,d.k+i);
  for(i=0;i<330;i++){var u=(hs(i,1,d.k)-.5)*2,h=Math.pow(1-Math.abs(u),.8)*176*hs(i,2,d.k);z.push([50+u*(204-h*.42),-h+hs(i,7,d.k)*12-5,i])}z.sort(function(p,q){return p[1]-q[1]});
  for(i=0;i<70;i++){var U=(hs(i,6,d.k)-.5)*2;H.klumpen(50+U*150,-Math.pow(1-Math.abs(U),.8)*150*(i%7)/7-6,24,17,FA.schotter,{v:.36,k:i,rau:.4})}z.forEach(function(p){var g=7+hs(p[2],3,d.k)*11;fels(p[0],p[1],g,g*.76,p[2],.52+(hs(p[2],4,d.k)-.5)*.16-(p[0]-50)/196*.12,p[2]%7===0?E.erz:p[2]%3?FA.fels:FA.schotter)});
  for(i=0;i<14;i++)br(-236+i*20,-74-i*8.6,-218+i*20,-82-i*8.6,22,H.C.holz,.5+hs(i,5,d.k)*.16,d.k+i,{zack:3});balken(-240,-62,44,-184,8,.5,d.k+50);
  H.kasten(6,-200,42,3,H.C.holz[1]);for(i=0;i<3;i++)br(2,-216+i*7,50,-222+i*8,8,H.C.holz,.6-i*.06,i+60);br(48,-212,84,-230,4,H.C.holz,.66,63,{rund:1});H.klumpen(4,-198,9,9,H.C.holz,{v:.36,rau:.05});H.klumpen(4,-198,3,3,H.C.eisen,{v:.6,rau:0});[[14,-222],[26,-226],[38,-226]].forEach(function(p,i){H.klumpen(p[0],p[1],8,6,FA.fels,{k:i,v:.6})});
  br(-20,-2,-19,-58,6,H.C.holz,.5,1);H.schild(-20,-74,82,18,[[H.t('halde1'),1]],{k:6,r:H.C.bleich,schief:.05});br(128,2,130,-44,6,H.C.holz,.5,2);H.schild(130,-62,116,18,[[H.t('halde2'),1]],{k:8,r:H.C.bleich,schief:-.04})},
 // Förderhaspel über dem Schacht. Die Kurbel ist ein bewegtes Teil
 haspel:function(d,b){var i,x,y;balken(-66,-34,66,-36,15,.42,d.k);for(y=-34;y<2;y++)for(x=-52;x<=52;x++)H.punkt(x,y,T(E.dunkel,(y+34)/90+(x<-44?.1:0)+(hs(x>>1,y>>1,2)-.5)*.16-(y<-24?.1:0),x+60,y+60));
  balken(-60,-36,-62,4,15,.52,d.k+1);balken(60,-36,62,4,15,.42,d.k+2);
  H.seil(-1,-92,0,-14,0,5);balken(-70,-6,-50,-116,12,.54,d.k+3);balken(-34,-20,-52,-116,10,.46,d.k+4);balken(70,-6,50,-116,12,.46,d.k+5);balken(34,-20,52,-116,10,.38,d.k+6);
  balken(-70,-100,72,-101,17,.62,d.k+7);for(i=0;i<13;i++)H.seil(-26+i*4,-112+(i%2),-25+i*4,-90,0,4);[-52,52].forEach(function(q){for(i=0;i<3;i++)H.seil(q-9,-112+i*5,q+8,-109+i*5,0,4)});
  balken(-76,4,76,3,17,.6,d.k+8,{nagel:[12,140]});H.schild(-2,-24,100,30,[[H.t('schacht1'),1],[H.t('schacht2'),1]],{k:d.k%20,r:H.C.bleich,schief:.03});for(i=0;i<7;i++)H.kasten(38-i/2+3,-8+i-6,7-i,1,H.C.rot[2])},
 // Scheidebank: Hammer, drei Kisten, Lampe am Pfosten
 bank:function(d){var i;balken(-66,2,-62,-40,10,.4,d.k);balken(66,2,62,-40,10,.34,d.k+1);br(-62,-12,62,-14,8,H.C.holz,.34,d.k+2);
  for(i=0;i<3;i++)br(-78,-52+i*8,78,-52+i*8,9,H.C.holz,.66-i*.03,d.k+4+i,{zack:3,nagel:[8,144]});br(-78,-33,78,-33,9,H.C.holz,.42,d.k+9,{zack:3});
  [['bank1',E.erz,-50],['bank2',FA.fels,-4],['bank3',H.C.leder,42]].forEach(function(q,k){H.kasten(q[2]-18,-66,36,12,E.dunkel[2]);for(i=0;i<(k<2?7:2);i++)k===0?brocken(q[2]-13+i*4.4,-65-hs(i,k,4)*7,5,i+k*9):H.klumpen(q[2]-13+i*(k<2?4.4:15),-65-hs(i,k,4)*5,k<2?5.5:6,k<2?4.6:5,q[1],{k:i+k*9,v:.56});br(q[2]-20,-56,q[2]+20,-56,13,H.C.holz,.6,k+20,{zack:2});H.wort(H.t(q[0]),q[2],-63,1,H.C.holz[0])});
  br(8,-46,30,-42,4,H.C.holz,.7,1,{rund:1});H.kasten(3,-51,8,10,H.C.eisen[4]);H.kasten(3,-51,8,2,H.C.eisen[6]);
  // Block davor, abgeschlagen; Splitter
  H.klumpen(-34,0,15,10,H.C.rinde,{v:.5,rau:.1,k:4});brocken(-34,-10,9,5);for(i=0;i<16;i++)brocken(-60+hs(i,1,8)*110,4+hs(i,2,8)*9,2+hs(i,3,8)*1.6,i);
  balken(84,3,83,-116,8,.5,d.k+12);br(84,-112,62,-114,5,H.C.holz,.6,2,{rund:1});laterne(63,-105,1)},
 // Hunt: Holzkasten auf vier Rädern, noch Erz drin
 hunt:function(d){var i;[-30,30].forEach(function(x){H.klumpen(x,-10,12,12,H.C.holz,{v:.3,rau:.03})});for(i=0;i<7;i++)brocken(-32+i*11,-62-hs(i,1,d.k)*8,9,d.k+i);for(i=0;i<4;i++)br(-50+i*1.6,-56+i*12,50-i*1.6,-56+i*12,12,H.C.holz,.6-i*.05,d.k+i,{zack:2,nagel:[7,88]});[-46,0,44].forEach(function(x,i){br(x,-62,x*.94,-12,7,H.C.eisen,.44,i,{nagel:[5,40]})});br(-54,-61,54,-62,7,H.C.eisen,.5,3);br(-46,-10,46,-10,8,H.C.holz,.36,7);
  [-30,30].forEach(function(x,i){for(var a=0;a<TAU;a+=.08)for(var r=8;r<13;r++)H.punkt(x+Math.cos(a)*r,-9+Math.sin(a)*r,r>11?H.C.eisen[a>Math.PI?5:3]:T(H.C.holz,.5-Math.cos(a)*.1-Math.sin(a)*.2,a*20,r));br(x-9,-9,x+9,-9,3,H.C.holz,.6,i);br(x,-18,x,0,3,H.C.holz,.55,i);H.klumpen(x,-9,3,3,H.C.eisen,{v:.6,rau:0})});H.seil(54,-26,80,2,6,4);H.seil(80,2,94,-2,2,4)},
 block:function(d){var g=d.r/40;fels(22*g,-15*g,27*g,20*g,d.k+3,.44);fels(-6*g,-26*g,36*g,31*g,d.k);fels(-34*g,-8*g,16*g,12*g,d.k+7,.55);for(var i=0;i<5;i++)H.klumpen(-22*g+i*8*g,-38*g+i*7*g+hs(i,1,d.k)*5,7*g,4*g,E.erz,{k:i+d.k,v:.56});if(d.hacke){hacke(6,-48,-1.25,54,3);
   // andersherum: Stiel nach oben, Blatt steckt
   br(-60,2,-60,-32,5,H.C.holz,.5,1);H.schild(-58,-54,92,28,[[H.t('hacke1'),1],[H.t('hacke2'),1]],{k:5,r:H.C.bleich,schief:-.03})}},
 // Grubenholz: liegt hier, wo es niemanden stützt
 stapel:function(d){var n=0;for(var r=0;r<5;r++)for(var i=0;i<6-r;i++,n++){var x=-52+i*21+r*10.5,y=-10-r*17;br(x+12,y-8,x+2,y-1,18,H.C.rinde,.3,n);H.klumpen(x,y,10.4,9.6,H.C.holz,{v:.7,rau:.05,k:n});for(var a=0;a<TAU;a+=.16)for(var q=3;q<10;q+=3)H.dunkel(x+Math.cos(a)*q,y+Math.sin(a)*q*.92,.84)}balken(-70,3,-66,-52,8,.5,1);balken(72,3,66,-50,8,.42,2);H.schild(2,-40,116,30,[[H.t('stuetz1'),1],[H.t('stuetz2'),1]],{k:d.k%40,r:H.C.bleich,schief:.02})},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,H.C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,H.C.holz,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82);if(d.k%3===0){br(4,-26*g,22,-58*g,4,H.C.holz,.7,3,{rund:1});H.klumpen(3,-27*g,7,5,H.C.eisen,{v:.6,rau:.1})}},
 baum:function(d,b){if(S.fn==='trocken')dornbusch(d);else tanne(d)}};
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 notausgang:[236,352,150,136,function(){var i,x;for(i=0;i<3;i++){H.kasten(-30-i%2,-84+0,2,84,E.kreide[2]);}for(x=-30;x<=30;x++){H.kasten(x,-84-(hs(x>>2,1,3)>.5?1:0),1,3,E.kreide[2+(x&1)])}H.kasten(29,-84,3,84,E.kreide[2]);H.kasten(-31,-84,3,84,E.kreide[3]);for(i=0;i<9;i++)H.kasten(16+(i%3),-44+(i/3|0),1,1,E.kreide[3]);H.kasten(-26,-80,1,76,E.kreide[0]);H.schild(0,-126,116,36,[[H.t('ausgang1'),1],[H.t('ausgang2'),1]],{k:3});H.wort(H.t('ausgang3'),0,-68,1,E.kreide[3]);
  H.klumpen(-2,-46,8,6,H.C.rot,{v:.12,rau:.6,k:2});for(i=0;i<5;i++)H.kasten(-7+i*3,-43,1+(i&1),6+hs(i,1,1)*22,H.C.rot[1]);helm(4,-2,9,3)},1],
 bruch:[424,384,180,96,function(d){var i;br(-70,-2,-44,-74,12,H.C.holz,.5,1,{rund:1,zack:8});br(70,-2,24,-70,11,H.C.holz,.42,2,{rund:1,zack:8});for(i=0;i<34;i++){var u=(hs(i,1,77)-.5)*2,h=(1-u*u)*58*hs(i,2,77);fels(u*66,-h-4,10+hs(i,3,77)*9,8+hs(i,4,77)*5,i,.54-h/300,i%6?FA.fels:E.erz)}
  // zwei Sohlen schauen heraus, ordentlich nebeneinander
  [-8,10].forEach(function(x){br(x,-3,x+1,-21,11,H.C.leder,.6,x+20);H.kasten(x-4,-8,9,2,H.C.leder[0]);H.kasten(x-2,-18,2,2,H.C.eisen[5]);H.kasten(x+1,-15,2,2,H.C.eisen[5])});br(46,2,46,-30,4,H.C.holz,.5,4);H.schild(46,-48,46,28,[[H.t('pause1'),1],[H.t('pause2'),1]],{k:9,r:H.C.bleich})},1],
 maus:[318,356,60,30,function(){for(var y=-15;y<0;y++)for(var x=-8;x<8;x++)H.punkt(x,y,E.dunkel[y>-4?2:0]);br(-9,0,-8,-17,3,H.C.holz,.6,1);br(9,0,8,-17,3,H.C.holz,.5,2);br(-12,-17,12,-17,4,H.C.holz,.66,3);H.kasten(-1,-12,3,4,E.gelb[3]);H.schild(0,-30,38,11,[[H.t('maus'),1]],{k:2,r:H.C.bleich});for(x=0;x<6;x++)brocken(14+x*2,-1-(x%3),1.6,x)},1],
 werkzeug:[112,366,120,90,function(){balken(-46,2,-46,-62,7,.5,1);balken(46,2,46,-62,7,.45,2);br(-52,-56,52,-56,7,H.C.holz,.62,3);br(-34,0,-32,-50,4,H.C.holz,.66,4,{rund:1});H.klumpen(-32,-54,9,4,H.C.eisen,{v:.6});br(-14,0,-14,-52,4,H.C.holz,.62,5,{rund:1});br(-14,-46,-14,-66,12,H.C.eisen,.55,6);br(6,0,7,-54,4,H.C.holz,.6,7,{rund:1});H.kasten(0,-62,14,9,H.C.eisen[4]);H.kasten(0,-62,14,2,H.C.eisen[6]);
  // der Neue bekommt einen Löffel
  br(29,-20,29,-46,3,H.C.holz,.74,8);H.klumpen(29,-50,5,7,H.C.holz,{v:.74,rau:0})},1],
 lohn:[610,1268,90,70,function(){br(0,2,1,-40,6,H.C.holz,.5,1);H.schild(0,-62,78,30,[[H.t('lohn1'),1],[H.t('lohn2'),1]],{k:12,schief:-.05});H.klumpen(26,-2,9,5,H.C.leder,{v:.5});H.kasten(20,-6,6,3,H.C.leder[0])}],
 wasser:[1890,1236,90,80,function(){for(var y=0;y<46;y++){var w=17+Math.sin(y/46*3.14)*5;for(var x=-w;x<w;x++)H.punkt(x,-y,T(y%34>6&&y%34<12?H.C.eisen:H.C.holz,.58-x/w*.24-((x+40|0)%8===0?.14:0),x+40,y))}for(y=-4;y<=4;y++)for(x=-16;x<16;x++)if(x*x/256+y*y/16<1)H.punkt(x,-46+y,E.erz[y<0?2:4]);br(22,2,22,-30,4,H.C.holz,.5,1);H.schild(24,-52,56,28,[[H.t('wasser1'),1],[H.t('wasser2'),1]],{k:4,r:H.C.bleich})}],
 schubkarren:[1560,1262,110,50,function(){br(-46,-24,30,-16,5,H.C.holz,.6,1,{rund:1});for(var i=0;i<3;i++)br(-22,-34+i*7,26,-30+i*7,8,H.C.holz,.62-i*.06,i+2,{zack:2});br(-18,-14,-20,2,5,H.C.holz,.5,6);
  // das Rad ist viereckig. Es war billiger
  br(34,0,34,-20,20,H.C.holz,.55,7,{nagel:[4,16]});br(26,-10,42,-10,3,H.C.eisen,.5,8)}],
 hackeliegt:[1080,730,70,16,function(){hacke(-26,-3,-.12,46,2)}],
 schaufel:[1610,610,60,16,function(){br(-26,-2,6,-7,4,H.C.holz,.62,1,{rund:1,zack:3});br(12,-8,26,-10,13,H.C.eisen,.5,2,{zack:3})}],
 eimer:[1330,690,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));H.klumpen(0,-20,10,3,E.dunkel,{v:.3,rau:0});for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,H.C.eisen[5])}],
 brot:[1190,1130,70,18,function(){br(-26,-2,26,-3,16,H.C.rot,.5,1,{zack:3});H.klumpen(-6,-9,12,7,FA.fels,{v:.62,rau:.08});H.kasten(4,-14,5,6,H.C.rot[2]);H.kasten(6,-9,2,3,H.C.knochen[6]);H.kasten(12,-4,2,3,H.C.knochen[6]);H.klumpen(19,-6,5,4,H.C.leder,{v:.6})}],
 kugel:[850,650,80,22,function(){H.klumpen(-22,-9,10,10,H.C.eisen,{v:.5,rau:0});for(var i=0;i<8;i++)for(var a=0;a<TAU;a+=.5)H.punkt(-10+i*5+Math.cos(a)*3.2,-4+Math.sin(i)*3+Math.sin(a)*2.2,H.C.eisen[a>3?6:3]);for(a=.6;a<5.4;a+=.1)H.kasten(36+Math.cos(a)*7,-6+Math.sin(a)*5,2,2,H.C.eisen[a>3?6:4])}],
 schluessel:[1016,664,30,10,function(){H.klumpen(-6,-4,4,3,H.C.bronze,{v:.7,rau:0});H.punkt(-6,-4,E.pfad[1]);H.kasten(-3,-5,12,2,H.C.bronze[5]);H.kasten(6,-3,2,3,H.C.bronze[4])}],
 wuerfel:[1770,1080,50,14,function(){[[-10,-8],[4,-6]].forEach(function(p){H.kasten(p[0],p[1],9,8,H.C.knochen[5]);H.kasten(p[0],p[1],9,2,H.C.knochen[6]);[[2,3],[6,3],[2,6],[6,6],[4,4]].forEach(function(q){H.punkt(p[0]+q[0],p[1]+q[1],H.C.holz[0])})});H.klumpen(18,-3,3,2.4,H.C.bronze,{v:.7,rau:0})}],
 seilrolle:[560,664,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,H.C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3)}],
 keile:[1100,560,60,20,function(){br(-20,-3,-6,-6,6,H.C.eisen,.6,1,{spitz:9});br(-8,1,8,-1,6,H.C.eisen,.55,2,{spitz:9});br(6,-4,26,-9,4,H.C.holz,.66,3,{rund:1});H.kasten(23,-15,8,12,H.C.eisen[4])}],
 lampe:[1660,1180,30,24,function(){laterne(0,-15,0);H.kasten(-1,-10,1,8,H.C.eisen[6])}],
 handschuhe:[790,560,40,14,function(){[-8,7].forEach(function(x){H.kasten(x-4,-8,9,8,H.C.leder[4]);for(var i=0;i<4;i++)H.kasten(x-4+i*2.4,-12+(i%2),2,5,H.C.leder[5]);H.kasten(x+5,-7,3,3,H.C.leder[4])})}],
 kruecke:[262,762,60,60,function(){br(-6,0,6,-48,4,H.C.holz,.66,1,{rund:1});br(-4,-49,18,-46,5,H.C.leder,.6,2);H.klumpen(-6,0,4,2,FA.schotter,{v:.5})}],
 knochen:[1820,790,50,22,function(){br(-10,0,-4,-16,4,H.C.knochen,.7,1,{rund:1});H.klumpen(-5,-18,3,3,H.C.knochen,{v:.8,rau:0});H.klumpen(-1,-17,3,3,H.C.knochen,{v:.7,rau:0});br(-1,-10,12,-6,8,H.C.bleich,.7,2);H.kasten(3,-10,5,1,H.C.rot[2]);H.klumpen(-10,0,8,3,FA.schotter,{v:.5})}],
 kerzen:[1090,1050,40,16,function(){[[-9,9],[-2,5],[6,11],[12,3]].forEach(function(p,i){H.kasten(p[0],-p[1],4,p[1],H.C.knochen[5]);H.kasten(p[0],-p[1],1,p[1],H.C.knochen[6]);H.punkt(p[0]+2,-p[1]-1,H.C.holz[0]);H.kasten(p[0]-2,-1,8,2,H.C.knochen[3])})}],
 korbleer:[480,1190,60,34,function(){korb(0,0,32,24,0,3);H.kasten(-6,-14,9,9,E.dunkel[1])}],
 plan:[1500,1100,60,26,function(){H.kasten(-20,-18,40,18,H.C.knochen[5]);H.kasten(-22,-19,4,20,H.C.knochen[3]);H.kasten(18,-19,4,20,H.C.knochen[3]);for(var a=0;a<15;a+=.12)H.punkt(Math.cos(a)*a*1.0,-9+Math.sin(a)*a*.52,H.C.rot[2])}],
 grab:[2010,452,50,60,function(){H.klumpen(0,-2,20,8,FA.schotter,{v:.5});hacke(0,-2,-1.57,40,1);helm(0,-34,9,2)}],
 decke:[1780,1262,70,20,function(){for(var i=0;i<4;i++)br(-26+i*3,-3-i*3,20+i*3,-4-i*3,7,H.C.leder,.5+i*.05,i);H.klumpen(24,-7,8,7,H.C.stroh,{v:.6,rau:.1});H.seil(-8,-15,-6,2,0,3)}],
 schuessel:[700,1246,40,14,function(){H.klumpen(0,-5,12,6,H.C.holz,{v:.6,rau:0});H.klumpen(0,-8,10,3,H.C.holz,{v:.1,rau:0});br(4,-8,16,-16,2,H.C.holz,.7,1);H.kasten(-3,-9,3,2,FA.fels[6])}],
 stiefel:[1180,820,40,22,function(){H.kasten(-6,-18,9,14,H.C.leder[4]);H.kasten(-6,-18,3,14,H.C.leder[5]);H.kasten(-6,-5,18,6,H.C.leder[3]);H.kasten(-6,0,18,1,H.C.leder[0]);H.kasten(7,-7,4,3,H.C.leder[1])}],
 sack:[250,662,50,36,function(){H.klumpen(0,-12,16,13,H.C.seil,{v:.62,rau:.08});H.seil(-6,-24,7,-25,0,3);for(var i=0;i<6;i++)brocken(14+i*3,-2+i%2,2.4,i)}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(k==='maus')x+=0;if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*36);y+=Math.round((hs(n,S.s,62)-.5)*16)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:k==='notausgang'?0:q[3]<30?1:2,schnee:b.schnee&&q[3]>30&&k!=='notausgang'?3:0});if(k!=='notausgang')H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: Felsbrocken und Grubenholz am unteren Rand. Niemand läuft so tief (Kämpfer bis Zeile 1360), darum gleich ins Bild gemalt: kostet im Kampf nichts. In der Mitte frei für den Karren
 if(S.w!==3)[110,470,730,1370,1660,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*110);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(260,120,130,100,function(){if(i%3===1){br(-112,2,-12,-22,24,H.C.rinde,.3,i,{rund:1});H.klumpen(-12,-22,12,13,H.C.holz,{v:.5,rau:.05})}var r=(i===2?24:40)+hs(i,S.s,71)*14;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.3);fels(-r*.2+(i%3===1?30:0),-r*.4,r*1.05,r*.9,i+40+S.s,.36);if(b.fassung!=='kalt')for(var j=0;j<20;j++)for(var a=0;a<14+hs(i,j,3)*16;a++)H.punkt(-100+j*10+a*a*.02*(j&1?1:-1),2-a,FA.gras[Math.min(5,a>>2)])},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Erzkörbe, höchstens 108 × 74 ──
function koerbe(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;if(f===2){korb(-19,-14,34,26,2,3);korb(20,-12,34,26,2,17);korb(0,4,40,28,2,31);for(i=0;i<9;i++)brocken(-44+i*11,2+hs(i,1,5)*4,4+hs(i,2,5)*3,i+60)}
  else if(f===1){korb(-22,-8,34,26,0,3);korb(14,2,40,28,1,31);for(i=0;i<5;i++)brocken(-38+i*17,3+hs(i,1,5)*3,3+hs(i,2,5)*2,i+60)}
  else{korb(-26,-4,34,24,0,3);for(var x=0;x<27;x++){var m=9+x*.14;for(var y=-m;y<=m;y++)H.punkt(10+x,-10+y*.95+x*.06,T(E.korb,.6-y/m*.26+(x%4===3?-.2:((y+40>>2)+(x>>2)&1)?.05:-.07),x+90,y+90))}
   for(y=-13;y<=13;y++)for(x=-6;x<=6;x++){var q=x*x/36+y*y/169;if(q<1)H.punkt(38+x,-8+y*.95,q>.68?E.korb[x<0?3:5]:E.dunkel[x<0?1:3])}for(i=0;i<7;i++)brocken(-6+i*7,4+hs(i,1,5)*2,1.6,i)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ──
function leben(b){szene(b);var L=[],t=S.tor,h=S.L[0];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Laterne im Stollen schwankt
 teil(t,252,44,44,22,6,8,6,0,true,function(i){var w=Math.sin(i/8*TAU)*.42;H.seil(0,-4,Math.sin(w)*14,Math.cos(w)*12,0,2);laterne(Math.sin(w)*18,Math.cos(w)*16+4,1)});
 // Staub rieselt aus der Kappe
 [[t+30,238,110]].forEach(function(p,k){teil(p[0],p[1],18,p[2],9,0,6,7,2.5+k*1.7,false,function(i){if(!i)return;for(var j=0;j<26;j++){var q=((hs(j,k,1)+i/6)%1),y=q*q*p[2];if(q<i/6+.2)H.kasten((hs(j,k,2)-.5)*(4+q*11),y,hs(j,k,3)<.3?2:1,hs(j,k,3)<.3?2:1,(j%3?FA.schotter:FA.fels)[5+(j&1)])}})});
 // Kurbel der Haspel: dreht sich, und niemand steht daran
 if(S.steht)teil(h.x+72,h.y-101,64,64,32,32,8,5,0,false,function(i){var a=i/8*TAU+.6,x=Math.cos(a)*7,y=Math.sin(a)*22;br(-6,0,3,0,8,H.C.eisen,.5,1);br(0,0,x,y,6,H.C.eisen,.5,2);br(x-1,y,x+17,y-1,6,H.C.holz,.66,3,{rund:1});H.klumpen(0,0,5,5,H.C.eisen,{v:.6,rau:0})},1);
 // Käfigtür quietscht, Tropfen in der Pfütze, Lampe an der Bank
 teil(t-107,372-101,26,34,3,3,4,5,3.4,false,function(i){var w=[12,9,5,9][i];H.kasten(0,0,1,24,H.C.bronze[5]);H.kasten(w,2,1,24,H.C.bronze[4]);for(var j=0;j<4;j++)for(var x=0;x<w;x++)H.punkt(x,j*8+x/w*2,H.C.bronze[4])});
 var p=(S.PF||[]).filter(function(p){return p[4]})[0];if(p)teil(p[0],p[1],48,20,24,10,5,7,1.6,false,function(i){if(!i)return;for(var a=0;a<TAU;a+=.09)H.punkt(Math.cos(a)*i*4.4,Math.sin(a)*i*1.7,E.oel[i<4?5:4])});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'iron-mine',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;if(d.typ==='haspel')S.steht=1;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'iron-ore',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;koerbe(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,bk=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.tor,y:300,r:250,farbe:f,kraft:k},{x:bk.x+63,y:bk.y-90,r:300,farbe:f,kraft:k},{x:1356,y:308,r:120,farbe:f,kraft:k*.8}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
