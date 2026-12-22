// WAS DIE DATEI TUT: Kampfbild „Quarry“ (RZ17, RAUBZUG_FAHRPLAN.md): Große Steine werden kleine Steine. Lebenslänglich. Aufbau wie das Musterbild iron-mine.js (RZ11).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
//  oben: Abbauwand in drei Stufen (stufen, wand), gehauene Lagen mit Keillöchern und Meißelspuren; von oben nach unten Erde, Ocker, Kalk mit Kreideband, grauer Bruchstein. So hängen alle fünf Waren sichtbar im Berg.
//  Arbeitsweg: Hebebaum mit Tretrad → Schleifspuren über Rollen → Lager mit fünf Haufen → Karren. Der Boden zeigt Steinmehl, Splitter, ausgebrochene Blöcke und Tritte mit Kettenspur.
//  Beute: haufen(), fünf Waren in drei Füllständen. Kleinkram: KLEIN, rund drei Viertel liegen je Steinbruch da (Seed). Drei Fassungen: grün (grauer Stein, Tannen), trocken (Sandstein, Zypressen), kalt (blaugrau, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 ocker:F('3f1f0a 64330f 8a4b16 ad661f c9832d dca144 ebbd66 f5d691'),rotocker:F('30100a 54190f 7a2a17 9c3f22 b9583a cf7752 e09a74'),
 erdocker:F('46301c 5c4025 73512f 89623b 9d744a b0895e c39f76 d5b792'),kreide:F('6f7270 90938d adafa6 c6c7bc dbdbd0 ebebe2 f8f8f2'),blut:F('2c0c0a 45120f 5c1a14 74241b'),
 dunkel:F('070605 0d0b0a 151210 1f1b17 2b2620 3a332b'),erde:F('20160e 33241a 483424 5e4530 74583f 8a6d50'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wasser:F('39443f 4d5a53 667469 828f82 a0ab9c c2c9b9'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565'),zyp:F('0f1a10 182818 233822 314a2c 435e38 587546 728e59')};
var FASS={
 gruen:{fels:F('24252a 383a3f 4e5054 66686a 7e7f7e 989891 b1afa4 cac6b8'),kalk:F('3a352e 57503f 746b56 90866d aa9f84 c1b699 d6ccb0 e8e1c9'),schotter:F('363330 484540 5b5750 6e6961 817c72 948f85 a7a298 bab5ab'),mehl:F('564f41 6a6253 7e7565 918877 a39a89 b4ac9b c5beae d6d0c1'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),fern:['6d8797','536d7c','43545c']},
 trocken:{fels:F('33261d 4b392b 64503d 7f6850 998166 b29a7d c8b297 dccab1'),kalk:F('4a3726 6b533a 8c7150 a98d68 c1a681 d5bd99 e5d2b2 f2e5cb'),schotter:F('473b30 5a4c3e 6d5d4c 81705d 95836e a89681 bba994 cebda9'),mehl:F('6a5642 7f6953 947d65 a79078 b8a38b c7b49d d5c5b0 e3d6c4'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),fern:['c9a078','a97d59','84604a']},
 kalt:{fels:F('1f232a 323943 48515d 616b77 7c8691 97a1aa b3bbc2 cfd5d9'),kalk:F('34363c 4d5158 696e75 858b91 9fa5a8 b7bcbc ced1ce e3e4df'),schotter:F('33343a 43454c 54575e 666970 787b81 8b8e92 9fa1a3 b4b6b5'),mehl:F('50535a 63676d 777b81 8b8f93 9ea2a4 b0b3b4 c2c4c3 d5d6d3'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),fern:['a3b2c4','8595a9','64748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(17),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var tor=j(716,6),L=[
  {typ:'saeule',x:w===4?j(560,8):j(440,14),y:j(600,8),r:48,mb:290,mh:330},
  {typ:'bank',x:j(594,6),y:j(1100,6),r:46,mb:300,mh:220},
  {typ:'schlitten',x:tor+j(206,8),y:j(492,6),r:44,mb:300,mh:220},
  {typ:'fluch',x:j(1236,12),y:j(504,8),r:46,mb:260,mh:220},
  {typ:'liegt',x:w===4?j(420,6):j(340,12),y:w===3?j(1010,8):j(1130,10),r:48,mb:300,mh:180},
  {typ:'keil',x:j(1700,24),y:j(932,10),r:40,mb:260,mh:220},
  {typ:'fels',x:j(330,24),y:j(916,10),r:34,mb:240,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Wand und außerhalb der Kampffläche
 var D=[{typ:'zellen',x:232,y:372,mb:340,mh:320},{typ:'kran',x:tor,y:374,mb:470,mh:470},{typ:'tafel',x:1010,y:372,mb:330,mh:320},{typ:'laufbahn',x:1236,y:368,mb:270,mh:220},{typ:'chef',x:1432,y:368,mb:300,mh:330},{typ:'rampe',x:1772,y:380,mb:560,mh:420}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=470+z()*40;y<(w===3?1180:1350);y+=120+z()*90)D.push({typ:['baum','klotz','fels','baum','stumpf','klotz'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(i&&y<560?y+110:y),mb:260,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+7*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// Stufen der Wand: je Spalte Oberkante, erster und zweiter Absatz. Stückweise gerade, denn hier wurde geschnitten, nicht gewachsen
function stufen(){if(S.O)return;var s=S.s;function reihe(nr,min,max,f){var A=new Float32Array(B0),x=0,i=0;while(x<B0){var w=min+hs(i,nr,s)*(max-min),v=f(i,x+w/2);for(var e=Math.min(B0,Math.ceil(x+w));x<e;x++)A[x]=v+(rau(x/11,nr*7,s)-.5)*6;i++}return A}
 S.O=reihe(1,90,230,function(i,x){var d=Math.abs(x-S.tor);return d<250?104+hs(i,2,s)*34:20+hs(i,3,s)*66});
 S.L1=reihe(4,110,260,function(i,x){return 142+hs(i,5,s)*62});S.L2=reihe(6,120,280,function(i,x){return 220+hs(i,7,s)*68});
 for(var x=0;x<B0;x++){S.L1[x]=Math.max(S.L1[x],S.O[x]+26);S.L2[x]=Math.max(S.L2[x],S.L1[x]+34)}}
// Schleifweg vom Hebebaum zum Lager und weiter zum Karren
function wegpunkt(t){var a=[S.tor,376],b=[S.tor+20,600],c=[960,800],d=[905,1070],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
// Splitter mit Kanten: Dreieck oder Viereck, links oben hell
function splitter(x,y,r,ramp,k){var a=hs(k,1,5)*TAU,n=3+(hs(k,2,5)*2|0),W=[],i,c,d;for(i=0;i<n;i++){var q=a+i/n*TAU+(hs(k,i,6)-.5)*.7,l=r*(.7+hs(k,i,7)*.6);W.push([Math.cos(q)*l,Math.sin(q)*l*.72])}
 for(var Y=-Math.ceil(r);Y<=r;Y++)for(var X=-Math.ceil(r*1.3);X<=r*1.3;X++){var m=1e9,e=0;for(i=0;i<n;i++){c=W[i];d=W[(i+1)%n];var g=((d[0]-c[0])*(Y-c[1])-(d[1]-c[1])*(X-c[0]))/Math.hypot(d[0]-c[0],d[1]-c[1]);if(g<m){m=g;e=i}}
  if(m<0){if(m>-1.6&&X+Y>0)ton(x+X,y+Y,.74);continue}c=W[e];d=W[(e+1)%n];P(x+X,y+Y,T(ramp,.6-((c[0]+d[0])*.16+(c[1]+d[1])*.24)/r+(m>r*.24?.1:0),x+X,y+Y))}}

// ── Horizont und Abbauwand ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
// Gehauene Lagen: A = [Abstand zur Fuge, u, v (Punkte im Block), Zufall, Blockbreite, Lagenhöhe]
function lagen(bw,ch,s){return function(x,y,A){var j=Math.floor(y/ch),w=bw*(.62+hs(j+50,1,s)*.8),X=x+hs(j+50,2,s)*bw+40*bw,i=Math.floor(X/w),u=X-i*w,v=y-j*ch;A[0]=Math.min(u,w-u,v,ch-v);A[1]=u;A[2]=v;A[3]=hs(i,j+50,s+3);A[4]=w;A[5]=ch}}
function wand(b){stufen();var s=S.s,la=lagen(118,46,s+20),A=[0,0,0,0,0,0],k1=kachel(256,4,s+40),k2=kachel(250,10,s+41),kalt=!!b.schnee||FA===FASS.kalt,tr=FA===FASS.trocken,O=S.O,Q=[S.L1,S.L2];
 for(var x=0;x<B0;x++){var o=O[x],u=fuss(x),h=u-o,wx0=(rau(x/90,1,s+1)-.5)*16;
  for(var y=Math.floor(o);y<u;y++){var l=k1.l[(y&255)*256+(x&255)],l2=k2.l[(y%250)*250+x%250],f=y<Q[0][x]?0:y<Q[1][x]?1:2,ob=f?Q[f-1][x]:o,un=f<2?Q[f][x]:u,d=y-ob,ab=f?15:7;
   // Schichten: schräg gelagert, Grenzen wellig
   var t=(y-26+x*.022+wx0+(rau(x/36,y/22,s+2)-.5)*16)/320,r=t<.1?E.erde:t<.3?E.ocker:t<.6?FA.kalk:FA.fels,v=.5;if(t>.43&&t<.5)r=E.kreide;if(r===E.ocker)v=.42;if(r===E.kreide)v=.6;if(r===FA.fels)v=.47;
   if(d<ab){ // Trittfläche des Absatzes: hell, mit Schutt und Bewuchs
    var q=rau(x/15,f*9,s+60);if(kalt&&q>.2)r=E.schnee,v=.78-d/ab*.3;else if(!f&&!tr&&q>.3)r=FA.gras,v=.7-d/ab*.4+(hs(x,y>>1,3)-.5)*.3;else if(tr?q>.8:q>.66)r=FA.gras,v=.66-d/ab*.35+(hs(x,y>>1,3)-.5)*.3;else v=.86-d/ab*.1+(hs(x>>2,y>>1,4)-.5)*.24;if(d<1.5)v+=.08}
   else{la(x+wx0*.4,y+(rau(x/70,f,s+5)-.5)*14+f*17,A);var V=A[3],raus=V>.9&&d>ab+8&&un-y>16&&t>.12;
    if(raus){v=A[2]<9?.02:A[1]<7?.08:A[5]-A[2]<8?.62:.16+A[2]/A[5]*.14}
    else{v+=(V-.5)*.27+l*.16+l2*.18-(A[2]/A[5]-.5)*.12;
     // Meißelspuren schräg über den Block, jeder Block in seiner Richtung
     var m=(A[1]+(V*7%1>.5?1:-1)*A[2]*.9+900)%8;if(rau(x/34,y/20,s+6)>.36)v+=m<1.6?-.1:m<3?.06:0;
     if(A[0]<1.3&&rau(x/24,y/24,s+7)>.3)v-=.24;else if(A[2]<3.4||A[1]<3)v+=.09;
     // Keillöcher an der Oberkante, mal steckt noch ein Keil
     if(V>.5&&V<.74&&A[2]>2&&A[2]<13&&A[1]>10&&A[4]-A[1]>10){var g=(A[1]-10)%13;if(g<5){if(V>.7&&((A[1]-10)/13|0)%3===0&&A[2]<11){r=C.eisen;v=g<1.5?.75:.45}else v=A[2]>10?.7:.06}}
     // gerade Bohrrinnen, wo ein Block senkrecht abgesprengt wurde
     else if(V>.8&&V<.88){g=A[1]%17;if(g<4)v+=g<1.5?-.22:g<3?-.1:.12}}
    if(d<ab+3)v+=.1;if(f<2&&un-y<7)v-=.16;if(d>ab+3&&d<ab+15)v+=.05}
   // Seitenflächen und Schlagschatten der Sprünge
   if(f<2){var N=Q[f];if(x>30&&N[x]>y+1){if(N[x-9]<y)v-=.3;else if(N[x-16]+6<y||N[x-24]+12<y||N[x-32]+18<y)v-=.17;if(x<B0-8&&N[x+7]<y)v+=.2}}
   if(x>5&&O[x-4]>y+3)v+=.14;if(x<B0-13&&O[x+12]>y+3)v-=.26;
   if(u-y<18)v-=.02*(18-(u-y))*.6;
   // Kalkfahnen und Ocker laufen herunter
   if(d>ab&&rau(x/5,y/150,s+52)>.74&&rau(x/60,y/70,s+53)>.5){if(t>.3&&t<.75&&r!==E.kreide)r=E.ocker,v-=.02;else if(r===FA.fels)r=FA.kalk}
   P(x,y,T(r,v,x,y))}}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,W=[];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=40;i++)W.push(wegpunkt(i/40));W.push([930,1150],[1020,1180]);
 var bk=S.L[1],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var pf=66+rau(x/70,y/60,s+1)*36-d;pf=Math.max(pf,156-Math.hypot((x-930)*.56,(y-1060)*1.4),96-Math.hypot((x-bk.x)*.7,(y-bk.y)*1.4));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);                                                                                          // Steinmehl: Schleifweg, Lager, Straße
  var ra=Math.min(x,B0-x)/300,ru=(Z0-y)/210;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.34+Math.max(0,1-ru)*.3-(FA===FASS.trocken?.1:.02);      // Bewuchs
  fe[2][o]=rau(x/210,y/100,s+5)*.72+rau(x/60,y/34,s+6)*.28+Math.max(0,1-(y-350)/110)*.1;                              // gehauene Sohle
  fe[3][o]=rau(x/200,y/110,s+7)*.6+rau(x/52,y/30,s+8)*.4+Math.max(0,1-Math.hypot((x-1180)/150,(y-1060)/80))*.24+Math.max(0,1-Math.hypot((x-1700)/380,(y-420)/130))*.22;      // Ocker
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.1;                                                  // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=lagen(128,62,s+70),A=[0,0,0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.schotter,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?E.erdocker:E.wasser;v=.36+(na<16?.1:.05)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*24>0){m=1;r=FA.mehl;v=.45+l1*.17+l2*.24+(a3-.5)*.08}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.45+l3*.36+l2*.2+(a1-.5)*.2}
   else if(z[2]+fr*.06>.66){m=3;r=FA.fels;pl(x+y*.12+z[4]*50,y+z[4]*90,A);v=.56+(A[3]-.5)*.12+l1*.1+(a3-.5)*.04;var mm=(A[1]+(A[3]>.5?1:-1)*A[2]*1.1+900)%9;if(a1>.4)v+=mm<1.5?-.06:mm<3?.04:0;if(A[0]<1.5)v-=.2;else if(A[2]<3.5||A[1]<3.5)v+=.08;
    if(A[3]>.62&&A[3]<.8&&A[2]>4&&A[2]<12&&A[1]>12&&A[4]-A[1]>12&&(A[1]-12)%14<5)v=A[2]>10?.72:.14}
   else if(z[3]+fr*.3>.69){m=4;r=E.erdocker;v=.43+l1*.2+l2*.24+(a3-.5)*.1}
   else v=.47+l1*.24+l2*.36+l3*.06+(a3-.5)*.08;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08;else if(m===3)v+=.07}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
// Ausgebrochener Block: rechteckige Mulde mit gehauenen Kanten, ringsum Keillöcher. Nur Bild, man läuft darüber
function mulde(cx,cy,w,h,k){if(mat(cx,cy)>4)return;for(var y=-h/2-14;y<h/2+6;y++)for(var x=-w/2-6;x<w/2+8;x++){var X=cx+x+y*-.18,Y=cy+y,n=(rau(x/9+30,y/9+30,k)-.5)*5,l=x+w/2+n,r=w/2-x+n,o=y+h/2+n,u=h/2-y+n;if(mat(X,Y)>4)continue;
  if(Math.min(l,r,o,u)<0){if(o<-3&&o>-10&&l>5&&r>5&&(x+w)%14<5)P(X,Y,T(FA.fels,o>-5?.72:.1,X,Y));else if(Math.min(l,r,o,u)>-3)ton(X,Y,u<0||r<0?1.16:1.05);continue}
  var v=.4+(rau(x/12+9,y/7+9,k+1)-.5)*.24+((x+y+900)%9<2?-.07:0);if(o<11)v=.1+o*.012;else if(l<8)v=.2;else if(o<16||l<13)v-=.1;if(u<3)v+=.24;else if(r<3)v+=.14;P(X,Y,T(FA.fels,v,X,Y))}}
// Laderampe: flache Platten unter den Haufen, vorn eine Handbreit höher als der Boden
function laderampe(){var pl=lagen(82,31,S.s+90),A=[0,0,0,0,0,0];for(var y=994;y<1102;y++)for(var x=690;x<1196;x++){var l=690+rau(3,y/9,S.s)*26,r=1196-rau(7,y/9,S.s)*26,u=1088+(rau(x/30,2,S.s)-.5)*8;if(x<l||x>r||y>u+11||mat(x,y)===5||y<998+rau(x/20,1,S.s)*8)continue;
  if(y>u+7){ton(x+3,y,.72);continue}if(y>u){P(x,y,T(FA.kalk,y>u+5?.14:.3+(hs(x>>4,3,7)-.5)*.1,x,y));continue}
  pl(x+y*.1,y,A);if(A[3]>.9)continue;var v=.48+(A[3]-.5)*.12+(rau(x/5,y/4,71)-.5)*.16,m=(A[1]+(A[3]>.5?1:-1)*A[2]+900)%8;if(m<1.5)v-=.05;if(A[0]<1.4)v-=.2;else if(A[2]<3)v+=.07;if(u-y<2.5)v+=.16;P(x,y,T(FA.kalk,v,x,y));MAT[y*B0+x]=3}}
function rolle(cx,cy,l,w,dr,k){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2+3;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(e>w/2){ton(x+2,y,.8);continue}var q=e/w*2;P(x,y,T(H.C.rinde,.5-q*.3-q*q*.1+(rau(a/26,e/2,k+1)-.5)*.3,x,y));if(a>l/2-3)P(x,y,T(H.C.holz,.7-q*.2,x,y))}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,dx,dy,n,s=S.s;
 [[1120,930,132,50],[556,778,118,44],[1536,800,140,52],[960,592,96,38],[1404,1190,126,46],[292,1246,130,48],[1880,1010,110,44]].forEach(function(p,k){if(hs(k,s,42)>.14)mulde(p[0]+(hs(k,s,43)-.5)*30,p[1],p[2],p[3],k+s)});
 laderampe();
 // Schleifspuren: fünf Rillen den Weg hinunter, dazu alte Spuren aus der Sohle
 function rille(f,n,w){for(var i=0;i<n;i++){var t=i/n,p=f(t),q=f(Math.min(1,t+.01));dx=q[0]-p[0];dy=q[1]-p[1];var l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;w.forEach(function(d,j){x=p[0]-dy*d;y=p[1]+dx*d*.86;m=mat(x,y);if(m===9||m===5||rau(t*n/40,j+3,s)<.3)return;var b=j%2?1:2;for(var e=-b;e<=b;e++)ton(x+(Math.abs(dy)>.6?e:0),y+(Math.abs(dy)>.6?0:e),e<0?.76:e<b?.86:1.12)})}}
 rille(wegpunkt,1500,[-44,-30,-9,13,29,45]);
 [[1236,560,1010,820],[1600,470,1080,760],[380,700,800,900],[1690,990,1120,1120]].forEach(function(a,k){rille(function(t){var v=t*t*(3-2*t);return[a[0]+(a[2]-a[0])*t,a[1]+(a[3]-a[1])*v+Math.sin(t*5+k)*9]},700,[-15,14])});
 for(i=0;i<15;i++){t=(i+.4)/17;p=wegpunkt(t);if(hs(i,s,41)<(Math.abs(p[1]-800)<100?.7:.34))continue;q=wegpunkt(Math.min(1,t+.01));rolle(p[0]+(z()-.5)*18,p[1]+(z()-.5)*8,92+z()*22,8+z()*3,Math.max(-.5,Math.min(.5,Math.atan2(-(q[0]-p[0]),q[1]-p[1])*.7+(z()-.5)*.34)),i)}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Milchige Pfützen: Kalkwasser mit hellem Rand
 (S.PF=[[1330,632,46,15],[660,956,40,13],[1010,1300,76,19]]).forEach(function(p,k){if(mat(p[0],p[1])===5||hs(k,s,44)<.2||b.schnee&&k%2)return;p[4]=1;oval(p[0],p[1],p[2]*1.3,p[3]*1.45,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.45)+(rau(x/17,y/9,k+30)-.5)*.62;if(r<.94){P(x,y,T(E.wasser,.56+(y-p[1])/p[3]*.2+(rau(x/26,y/4,33)-.5)*.5-(r>.8&&v<0?.3:0),x,y));MAT[y*B0+x]=5}else if(r<1.24&&mat(x,y)!==5)P(x,y,T(E.kreide,r<1.04?.3:.5+(v>0?.1:0),x,y))})});
 // Splitter: feine überall, größere in Nestern, am Rand und am Fuß der Wand
 for(i=0;i<15000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.18);ton(x+1,y,1.1);ton(x+1,y+1,.78);ton(x+2,y+1,.82)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 var ne=[[1236,560],[600,1150],[1700,980],[430,650],[1000,470],[330,980]];for(i=0;i<8;i++)ne.push([z()*B0,420+z()*940]);ne.forEach(function(c,k){oval(c[0],c[1],96,34,function(x,y,u,v,q){var m=mat(x,y);if((m===0||m===3)&&q+(rau(x/12,y/7,k+60)-.5)*1.5<.42)P(x,y,T(FA.mehl,.42+(rau(x/4,y/3,k+61)-.5)*.3,x,y))})});
 for(i=0;i<1900;i++){var c=ne[i%14],nest=i%5<2;x=nest?c[0]+(z()+z()-1)*110:z()*B0;y=nest?c[1]+(z()+z()-1)*40:356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(!nest&&mi<z()*1.05)continue;m=mat(x,y);if(m>4)continue;splitter(x,y,2+z()*(mi>.75?5:nest?4.2:2.8),i%13===0?E.ocker:i%7===0?E.kreide:i%2?FA.kalk:FA.fels,i)}
 for(x=6;x<B0;x+=7+z()*17){y=fuss(x)+z()*15;if(Math.abs(x-S.tor)<60)continue;splitter(x,y,5+z()*9,[FA.fels,FA.kalk,FA.fels,E.ocker][z()*4|0],x|0)}
 // Unter dem Hebebaum: ein dunkler Fleck, den niemand erklärt
 for(i=0;i<54;i++){t=z()*TAU;q=Math.sqrt(z());x=S.tor+4+Math.cos(t)*q*44;y=400+Math.sin(t)*q*13;if(mat(x,y)<5)oval(x,y,1.5+z()*6*(1-q*.6),1+z()*2.6*(1-q*.6),function(a,c){if(hs(a>>1,c>>1,9)>.34)P(a,c,T(E.blut,.6,a,c))})}
 // Tritte paarweise mit Kettenspur dazwischen: sie gehen alle im Kreis
 for(i=0;i<5;i++){var ax=[S.tor-60,1250,620,1480,420][i],ay=[430,600,980,640,680][i],bx=[640,1060,1000,1180,900][i],by=[990,1010,650,1090,470][i],l=Math.hypot(bx-ax,by-ay)/17,lx=0,ly=0;for(j=1;j<l;j++){t=j/l;x=ax+(bx-ax)*t+Math.sin(t*4+i)*24;y=ay+(by-ay)*t;if(mat(x,y)>4||mat(x,y)===3){lx=0;continue}var sx=x+(j&1?8:-8);oval(sx,y,3.4,5,function(a,c,u,v){ton(a,c,v<-.2?.74:.86)});oval(sx,y+5,3,1.1,function(a,c){ton(a,c,1.12)});if(lx)for(n=0;n<12;n++){var e=n/12,h=Math.sin(e*3.14)*4;ton(lx+(sx-lx)*e,ly+(y-ly)*e+h,.72);ton(lx+(sx-lx)*e,ly+(y-ly)*e+h+1,1.1)}lx=sx;ly=y}}
 // Büschel auf dem Bewuchs, dazu einzelne in Ritzen
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%46))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 // Hüpfkästchen aus Kreide: hört nie auf
 if(mat(1420,1000)<5&&mat(1500,880)<5){[[0,0],[1,0],[2,-1],[2,1],[3,0],[4,0]].forEach(function(q,i){x=1330+q[0]*46;y=904+q[1]*20;for(n=0;n<46;n++){strich(x+n,y-19);strich(x+n,y+19)}for(n=-19;n<20;n++){strich(x,y+n);strich(x+46,y+n)}kreide(String(i+1),x+24,y+7,1)});kreide(H.t('huepf'),1330+5*46+44,911,2)}
 function strich(x,y){if(hs(x>>1,y>>1,8)>.24&&mat(x,y)<5)P(x,y,E.kreide[4])}
 function kreide(t,x,y,k){pixel(t,function(i,j,w){for(var e=0;e<k*k;e++)if(hs(i*2+e,j,8)>.2)P(x-w*k/2+i*k+e%k,y-14*(k>1?1.4:1)+j*k+(e/k|0),E.kreide[4+(e&1)])})}}
// Schriftpunkte: f(x, y, Breite)
function pixel(t,f){var w=t.length*7+6,c=H.leinwand(w,16),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,t,w/2,1,16,'#000');var d=g.getImageData(0,0,w,16).data;for(var j=0;j<16;j++)for(var i=0;i<w;i++)if(d[(j*w+i)*4+3]>110)f(i,j,w)}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
// Gehauener Block mit Vorderseite, Oberseite und dunkler rechter Seite. o: r Farbreihe, v, t Tiefe, keil (Keillöcher), rau (Rand bricht aus)
function block(cx,cy,b,h,k,o){o=o||{};var t=o.t==null?h*.34:o.t,s=t*.8,r=o.r||FA.kalk,v0=o.v||.52,R=o.rau==null?3:o.rau,x0=cx-b/2;for(var Y=-Math.ceil(h+t);Y<=0;Y++)for(var X=0;X<b+s;X++){var v,q;
  if(Y<=-h&&X<=b+(-h-Y)/t*s){q=(-h-Y)/t;if(X<q*s)continue;v=v0+.24-(1-q)*.04+(q<.12?.08:0)}
  else if(X>b){q=(X-b)/s;if(Y>-q*t||Y<-h-q*t)continue;v=v0-.27}
  else{v=v0-(Y/h+.5)*.1;var m=(X+(k&1?1:-1)*Y*.9+900)%8;if(rau((x0+X)/20+80,(cy+Y)/14+200,k)>.42)v+=m<1.6?-.09:m<3?.05:0;if(Y<-h+2.5)v+=.14;else if(X<2.5)v+=.08;if(Y>-3)v-=.12;if(b-X<2)v-=.08}
  if(R){var e=Math.min(X,b+s-X)+Math.min(-Y,Y+h+t);if(e<R*2.2*rau(X/5+30,Y/5+90,k+3))continue}
  v+=(rau((x0+X)/6+90,(cy+Y)/4+300,k)-.5)*.2;H.punkt(x0+X,cy+Y,T(r,v,x0+X+300,cy+Y+400))}
 if(o.keil)for(q=9;q<b-8;q+=12)H.kasten(x0+q,cy-h-1,4,8,E.dunkel[1]),H.kasten(x0+q,cy-h+7,4,1,r[6])}
// Eingemeißelte Schrift, kopf = steht auf dem Kopf
function gravur(t,x,y,k,kopf){pixel(t,function(i,j,w){var a=kopf?w-i:i,c=kopf?15-j:j;H.kasten(x-w*k/2+a*k,y+c*k,k,k,E.dunkel[2]);});pixel(t,function(i,j,w){var a=kopf?w-i:i,c=kopf?15-j:j;H.dunkel(x-w*k/2+a*k+k,y+c*k+k,1.12)})}
function hacke(x,y,w,l,k){var dx=Math.cos(w),dy=Math.sin(w),ex=x+dx*l,ey=y+dy*l;br(x,y,ex,ey,4,H.C.holz,.68,k,{rund:1});for(var i=-1;i<2;i+=2)for(var t=0;t<=1;t+=.05){var a=t*l*.36*i,u=t*t*l*.13;H.klumpen(ex-dy*a-dx*u,ey+dx*a-dy*u,3.3-t*2.1,3.1-t*2,H.C.eisen,{v:.62,rau:0,k:3})}}
function hammer(x,y,w,l,g,k){var dx=Math.cos(w),dy=Math.sin(w),ex=x+dx*l,ey=y+dy*l;br(x,y,ex,ey,4,H.C.holz,.66,k,{rund:1});br(ex-dy*g-dx*2,ey+dx*g-dy*2,ex+dy*g-dx*2,ey-dx*g-dy*2,g*.95,H.C.eisen,.56,k+1)}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function sandale(x,y,d,k){br(x,y,x+15*d,y-1,6,H.C.leder,.62,k);H.kasten(x+(d>0?3:-6),y-4,2,5,H.C.leder[1]);H.kasten(x+(d>0?9:-12),y-4,2,5,H.C.leder[1])}
function kette(x,y,n,k,hang){for(var i=0;i<n;i++)for(var a=0;a<TAU;a+=.5)H.punkt(x+(hang?Math.sin(i*.9+k)*1.5:i*5)+Math.cos(a)*(hang?2.3:3.2),y+(hang?i*5:Math.sin(i+k)*3)+Math.sin(a)*(hang?3.1:2.2),H.C.eisen[a>3?6:3])}
function schelle(x,y){for(var a=.6;a<5.4;a+=.1)H.kasten(x+Math.cos(a)*7,y+Math.sin(a)*5,2,2,H.C.eisen[a>3?6:4])}
function trommel(x,y,w,h,k,r,rillen,sch){for(var Y=-h;Y<=0;Y++)for(var X=-w;X<=w;X++){var q=X/w,e=Math.sqrt(1-q*q)*w*.2,yy=y+Y+e+X*(sch||0),v=.6-q*.3-q*q*.1+(rau((x+X)/6+50,(y+Y)/5+200,k)-.5)*.2;if(rillen){var g=Math.asin(q)*5+20;g-=Math.floor(g);v+=g<.24?-.2:g<.45?.1:0}else if(rau(X/9+20,Y/6+40,k+2)>.6)v-=.1;if(Y>-3)v-=.18;if(Y<-h+3)v+=.1;H.punkt(x+X,yy,T(r,v,x+X+200,y+Y+300))}
 for(Y=-w*.2;Y<=w*.2;Y++)for(X=-w;X<=w;X++)if(X*X/w/w+Y*Y/(w*w*.04)<1)H.punkt(x+X,y-h+Y+X*(sch||0),T(r,.8+(rau(X/5+20,Y/3+20,k)-.5)*.2-(X*X+Y*Y*20<30?.7:0),x+X+200,Y+300))}

// ── Große Dinge ──
var DING={
 // Unterkunft: drei vergitterte Nischen im Fels
 zellen:function(d){var i,x,y;for(y=-128;y<4;y++)for(x=-136;x<=136;x++){var a=lagenZ(x,y,d.k);H.punkt(x,y,T(FA.kalk,.44+a-(y>-6?.1:0)-(x/136)*.06,x+200,y+300))}
  [-88,0,88].forEach(function(c,n){for(y=-88;y<0;y++)for(x=-33;x<=33;x++){if(y<-64&&(x*x)/1089+(y+64)*(y+64)/576>1)continue;H.punkt(c+x,y,T(E.dunkel,.1+(y>-16?(y+16)*.03:0)+(x<-26?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x+90,y+200))}
   if(n===0){block(c+4,-6,48,9,3,{t:6});block(c-12,-20,14,7,4,{r:FA.fels,t:4});br(c-2,-23,c+28,-22,6,H.C.leder,.5,3)}
   if(n===1)[-16,14].forEach(function(q){H.klumpen(c+q,-6,9,5,H.C.holz,{v:.55,rau:0});H.klumpen(c+q,-8,7,2,E.dunkel,{v:.3,rau:0})});
   if(n===2){H.klumpen(c-8,-14,7,7,H.C.knochen,{v:.7,rau:.05});H.kasten(c-12,-15,3,3,E.dunkel[0]);H.kasten(c-6,-15,3,3,E.dunkel[0]);H.kasten(c-10,-9,6,1,E.dunkel[0]);br(c+4,-5,c+24,-9,3,H.C.knochen,.7,2,{rund:1});br(c+4,-9,c+22,-4,3,H.C.knochen,.6,3,{rund:1})}
   for(i=-2;i<=2;i++){var o=-64-24*Math.sqrt(1-i*i*144/1089)+3;br(c+i*12,-1,c+i*12+(n===2&&i===1?5:0),o,4,H.C.eisen,.5,i+9,{rund:1})}br(c-33,-46,c+33,-46,5,H.C.eisen,.46,n);H.kasten(c+18,-52,9,12,H.C.eisen[3]);H.kasten(c+21,-48,2,4,E.dunkel[0]);
   br(c-28,-101,c+28,-101+(n-1),14,H.C.bleich,.7,n+4,{zack:2,nagel:[4,52]});H.wort(H.t('zelle'+(n+1)),c,-109,1,H.C.holz[0])});
  H.schild(0,-156,150,30,[[H.t('zellen1'),1],[H.t('zellen2'),1]],{k:d.k%40,schief:-.015})},
 // Hebebaum: zwei Beine, Rolle, Tretrad. Block und Seil sind ein bewegtes Teil
 kran:function(d){var i,a;balken(10,-26,2,-318,13,.34,d.k);
  // Tretrad: Sprossen innen, davor der Kranz
  var rx=-126,ry=-56;for(a=0;a<TAU;a+=TAU/8)br(rx,ry,rx+Math.cos(a+.2)*46,ry+Math.sin(a+.2)*46,5,H.C.holz,.42,a*9|0);
  for(a=0;a<TAU;a+=.012)for(i=42;i<53;i++){var X=Math.cos(a)*i,Y=Math.sin(a)*i;H.punkt(rx+X,ry+Y,T(H.C.holz,.5-X/160-Y/130+(i<44||i>50?-.16:0)+(Math.floor(a*7)%2?.05:-.03)+(a*7%1<.08?-.2:0),X+90,Y+90))}
  for(i=0;i<22;i++){a=i/22*TAU;H.kasten(rx+Math.cos(a)*40-2,ry+Math.sin(a)*40-1,5,3,H.C.holz[6])}H.klumpen(rx,ry,7,7,H.C.eisen,{v:.5,rau:.05});
  balken(rx-34,4,rx-2,ry-4,9,.5,d.k+3);balken(rx+34,4,rx+2,ry-4,9,.42,d.k+4);H.seil(rx+4,ry-8,-3,-316,0,3);
  // Beine und Querbalken, oben gebunden, Rolle
  balken(-98,4,-5,-326,16,.56,d.k+5);balken(98,4,5,-326,16,.46,d.k+6);balken(-70,-98,70,-100,10,.52,d.k+7,{nagel:[6,132]});for(i=0;i<5;i++)H.seil(-15,-306+i*4,16,-308+i*4,1,3);[-70,70].forEach(function(x){for(i=0;i<3;i++)H.seil(x-9,-105+i*4,x+9,-103+i*4,0,3)});
  H.klumpen(0,-290,11,11,H.C.holz,{v:.55,rau:0});H.klumpen(0,-290,3,3,H.C.eisen,{v:.6,rau:0});H.seil(-2,-282,-2,-220,0,4);
  H.schild(rx+6,-34,86,42,[[H.t('rad1'),2],[H.t('rad2'),1]],{k:d.k%30,r:H.C.bleich,schief:.02});
  H.schild(92,-66,96,30,[[H.t('kran1'),1],[H.t('kran2'),1]],{k:7,r:H.C.bleich,schief:-.03});br(56,-28,90,-134,4,H.C.holz,.5,2);
  },
 // Die Tafel: links ein großer Stein, rechts, was daraus wurde
 tafel:function(d){var i;balken(-88,4,-86,-164,13,.5,d.k);balken(88,4,86,-164,13,.44,d.k+1);H.schild(0,-176,254,64,[[H.t('tafel1'),2],[H.t('tafel2'),2]],{k:d.k%50,schief:.01});H.seil(-46,-112,-48,-96,0,3);H.seil(46,-112,45,-94,0,3);br(-70,-78,70,-74,38,H.C.bleich,.72,d.k+5,{zack:3,nagel:[7,130]});H.wort(H.t('tafel3'),0,-96,3,H.C.rot[2],.03);
  fels(-46,-24,30,27,d.k+2,.52);for(i=0;i<34;i++){var u=(hs(i,1,d.k)-.5)*2;fels(44+u*32,-2-(1-Math.abs(u))*22*hs(i,2,d.k),4+hs(i,3,d.k)*3,3.4,i,.55,i%5?FA.fels:FA.kalk)}
  br(-8,-12,8,-12,4,H.C.holz,.7,3);br(3,-18,10,-12,4,H.C.holz,.7,4);br(3,-6,10,-12,4,H.C.holz,.7,5)},
 // Laufbahn: vier Stufen, die letzte ist Staub
 laufbahn:function(d){var i;for(i=0;i<4;i++)block(-78+i*52,2,50,58-i*13,d.k+i,{t:9,r:i%2?FA.fels:FA.kalk,rau:2});H.schild(0,-134,138,18,[[H.t('lauf'),1]],{k:4});balken(-64,-60,-64,-118,6,.5,1);balken(64,-20,64,-118,6,.44,2);
  fels(-76,-80,19,18,d.k+1,.55);fels(-22,-59,11,10,d.k+2,.55);fels(30,-43,5,4,3,.6);for(i=0;i<40;i++){var u=(hs(i,1,5)-.5)*2;H.kasten(82+u*17,-24-(1-Math.abs(u))*9*hs(i,2,5),2,2,FA.mehl[4+i%4])}sandale(72,-26,1,3);sandale(94,-25,1,4);
  ['lauf1','lauf2','lauf3','lauf4'].forEach(function(t,i){br(-101+i*52,-12,-55+i*52,-12,13,H.C.bleich,.7,i,{zack:2});H.wort(H.t(t),-78+i*52,-19,1,i<3?H.C.holz[0]:H.C.rot[2])})},
 // Haus des Aufsehers: aus dem, was da war
 chef:function(d){var i,x,y,f=H.FASSUNG[S.fn];for(y=-116;y<4;y++)for(x=-80;x<=80;x++)H.punkt(x,y,T(FA.fels,.5+lagenZ(x,y,d.k+3)-x/500,x+200,y+300));
  for(y=-80;y<4;y++)for(x=14;x<56;x++)H.punkt(x,y,T(E.dunkel,.08+(y>-14?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x,y+90));for(i=0;i<3;i++)br(48+i*9,3-i*2,50+i*9,-78+i*2,10,f.brett,.5-i*.04,d.k+i+30,{zack:3});[-60,-20].forEach(function(q){H.kasten(45,q,28,4,H.C.eisen[3])});block(35,-79,64,11,5,{t:4});
  H.kasten(-60,-86,42,32,E.dunkel[2]);block(-39,-50,56,7,6,{t:5});block(-39,-85,56,9,7,{t:4});
  // Herz aus Stein auf dem Fensterbrett, mit Preis gemeint
  for(y=-10;y<9;y++)for(x=-10;x<=10;x++){var u=x/8,v=-y/8+.1,q=u*u+v*v-1;if(q*q*q-u*u*v*v*v<0)H.punkt(-46+x,-65+y,T(FA.fels,.66-x*.02-y*.025+(hs(x>>1,y>>1,2)-.5)*.1,x+20,y+20))}H.kasten(-46,-70,1,5,FA.fels[1]);H.kasten(-45,-66,1,4,FA.fels[1]);H.kasten(-30,-64,5,8,H.C.knochen[5]);H.kasten(-29,-68,3,4,E.gelb[3]);
  H.schild(-34,-38,106,30,[[H.t('chef1'),1],[H.t('chef2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02});
  for(y=-176;y<-150;y++)H.kasten(44,y,18,1,FA.fels[y%7===0?1:4]);H.kasten(41,-180,24,5,FA.fels[5]);H.dach(0,-166,206,56,f.dach,d.k,{oben:160,lage:12})},
 // Rampe hinauf zur Kante. Die Kugel war schon oft fast oben
 rampe:function(d){var i,x,y;for(x=-220;x<=214;x++){var o=-6-(x+220)*.47+(rau(x/14+40,3,d.k)-.5)*4;for(y=Math.floor(o);y<4;y++)H.punkt(x,y,T(x%180>150?FA.kalk:FA.fels,.42+lagenZ(x,y-x*.1,d.k)+(y-o<6?.2:0)-(y>-7?.12:0),x+300,y+400))}
  for(i=0;i<17;i++){x=-212+i*26;y=-10-(x+220)*.47;if(hs(i,4,d.k)>.14)br(x,y+3,x+25,y-9,9,H.C.holz,.48+hs(i,5,d.k)*.16,d.k+i,{zack:3})}
  for(i=0;i<5;i++)balken(-150+i*80,-20-i*37,-150+i*80,-62-i*37,7,.5,i+4);for(i=0;i<4;i++)H.seil(-150+i*80,-58-i*37,-70+i*80,-95-i*37,9,3);
  // Kugel mit Keil, dahinter die Rille
  var kx=132,ky=-196;for(y=-34;y<=34;y++)for(x=-34;x<=34;x++){var q=Math.hypot(x,y);if(q<33)H.punkt(kx+x,ky+y,T(FA.fels,.6-x*.008-y*.011+(rau(x/7+30,y/6+30,d.k)-.5)*.3-(q>29?.12:0),x+90,y+90))}for(i=0;i<5;i++)H.dunkel(kx-12+i*5,ky-8+i%3*7,.6);br(kx-46,ky+44,kx-24,ky+27,10,H.C.holz,.66,3);
  br(44,-134,44,-204,5,H.C.holz,.5,2);H.schild(40,-226,86,18,[[H.t('kugel'),1]],{k:6,r:H.C.bleich,schief:-.05});
  H.schild(30,-62,96,30,[[H.t('rampe1'),1],[H.t('rampe2'),1]],{k:8,r:H.C.bleich,schief:.04})},
 // Halbfertige Säule: jede Trommel hatte einen anderen Meister
 saeule:function(d){block(0,6,104,16,d.k,{t:16,r:FA.kalk});trommel(-2,-12,36,58,d.k+1,FA.kalk,1,.0);trommel(5,-66,34,50,d.k+2,FA.kalk,1,.05);trommel(-5,-114,33,42,d.k+3,FA.fels,0,-.07);fels(6,-166,30,17,d.k+4,.56,FA.kalk);
  hammer(-26,-178,-.5,30,8,4);br(-70,4,-24,-128,5,H.C.holz,.55,8);br(-56,6,-10,-126,5,H.C.holz,.5,9);for(var i=0;i<8;i++)if(i!==5)br(-64+i*5.6,-14-i*15,-51+i*5.6,-13-i*15,3,H.C.holz,.62,i);
  H.schild(6,-54,104,30,[[H.t('saeule1'),1],[H.t('saeule2'),1]],{k:d.k%20,r:H.C.bleich,schief:.09})},
 // Klopfbank: großer Stein links, Sieb rechts
 bank:function(d){var i,a;fels(-50,-9,17,13,d.k+1,.46);fels(44,-9,17,13,d.k+2,.42);block(-3,-16,128,14,d.k+3,{t:20,r:FA.fels,v:.5});fels(-36,-49,24,20,d.k+4,.56,FA.kalk);hammer(6,-30,-2.5,38,9,5);for(i=0;i<16;i++)fels(2+hs(i,1,8)*28,-32-hs(i,2,8)*8,3.4+hs(i,3,8)*2,3,i,.58,FA.kalk);
  // Sieb am Pfosten, davor feiner Staub
  balken(72,4,70,-92,8,.5,d.k+5);for(a=0;a<TAU;a+=.02)for(i=17;i<22;i++)H.punkt(56+Math.cos(a)*i,-66+Math.sin(a)*i,T(H.C.holz,.55-Math.cos(a)*.14-Math.sin(a)*.18,a*20,i));for(i=-16;i<17;i+=4)for(a=-16;a<17;a++)if(i*i+a*a<290){H.punkt(56+i,-66+a,H.C.seil[4]);H.punkt(56+a,-66+i,H.C.seil[3])}
  H.schild(-8,-10,92,16,[[H.t('bank'),1]],{k:5,r:H.C.bleich,schief:-.02});for(i=0;i<22;i++)fels(-70+hs(i,4,8)*140,4+hs(i,5,8)*8,2.4+hs(i,6,8)*2,2,i,.56,i%3?FA.kalk:FA.fels)},
 // Schlitten: der Block steht auf dem Kopf, das sagt er auch
 schlitten:function(d){var i;for(i=0;i<4;i++)H.klumpen(-50+i*34,-5,8,7,H.C.rinde,{v:.5,rau:.05,k:i});balken(-84,-16,80,-14,11,.42,d.k);balken(-86,-14,-104,-30,9,.5,d.k+1);block(0,-18,118,56,d.k+2,{t:20,r:FA.kalk});gravur(H.t('oben1'),-2,-50,1,1);gravur(H.t('oben2'),-2,-66,1,1);balken(-84,-12,82,-10,9,.6,d.k+3,{nagel:[12,150]});for(i=0;i<3;i++)H.seil(-40+i,-94+i*3,-42+i,-16,2,3);H.seil(38,-94,40,-16,2,3);
  // Zuggeschirr für vier, zwei Schlaufen gerissen
  H.seil(-102,-26,-134,2,8,4);H.seil(-100,-22,-112,8,6,3);for(i=0;i<4;i++)H.kasten(-137+i*3,2+i%2,2,4,H.C.seil[4])},
 // Der Fluch
 fluch:function(d){block(0,4,146,64,d.k,{t:26,r:FA.fels,v:.54});gravur(H.t('fluch1'),-1,-54,1);gravur(H.t('fluch2'),-1,-38,1);gravur(H.t('fluch3'),-1,-22,1);H.klumpen(-46,-73,8,6,H.C.knochen,{v:.72,rau:.05});H.kasten(-50,-75,3,3,E.dunkel[0]);H.kasten(-44,-75,3,3,E.dunkel[0]);[[24,9],[32,5],[40,11]].forEach(function(p){H.kasten(p[0],-72-p[1],4,p[1],H.C.knochen[5]);H.punkt(p[0]+2,-73-p[1],H.C.holz[0])})},
 // Umgefallene Säule: drei Trommeln, die letzte rollte noch
 liegt:function(d){[[58,-20,27],[8,-22,29],[-44,-23,30]].forEach(function(p,n){var x,y,w=44;for(x=0;x<w;x++)for(y=-p[2];y<=p[2];y++){var q=y/p[2],e=Math.sqrt(1-q*q)*7,g=Math.asin(q)*5+20;g-=Math.floor(g);H.punkt(p[0]+x-e-20,p[1]+y,T(FA.kalk,.56-q*.34+(g<.24?-.16:g<.45?.08:0)+(rau(x/7+20,y/6+60,d.k+n)-.5)*.2,x+90,y+90))}
   for(y=-p[2];y<=p[2];y++)for(x=-8;x<=8;x++)if(x*x/64+y*y/p[2]/p[2]<1)H.punkt(p[0]-20+x,p[1]+y,T(FA.kalk,.78-y*.006+(rau(x/4+20,y/6+20,n)-.5)*.2-(x*x+y*y<9?.6:0),x+30,y+90))});fels(94,-6,13,9,d.k+3,.5,FA.kalk);fels(-88,-5,12,8,d.k+4,.55,FA.kalk);
  br(30,4,31,-30,5,H.C.holz,.5,1);H.schild(18,-58,104,30,[[H.t('liegt1'),1],[H.t('liegt2'),1]],{k:d.k%40,r:H.C.bleich,schief:.02})},
 // Halb gespaltener Block, die Keile stecken noch
 keil:function(d){block(30,2,70,54,d.k,{t:26,r:FA.kalk,keil:1});for(var i=0;i<5;i++)br(4+i*12,-52,4+i*12,-66-i%2*3,5,H.C.eisen,.6,i);fels(-38,-7,19,12,d.k+2,.56,FA.kalk);fels(-58,-3,9,6,d.k+3,.5,FA.kalk);fels(-20,-3,8,6,d.k+4,.6,FA.kalk);br(-44,2,-44,-40,5,H.C.holz,.5,1);H.schild(-46,-62,72,18,[[H.t('keil'),1]],{k:5,schief:-.04});hammer(80,2,-2.2,42,10,6)},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)},
 klotz:function(d){var g=.8+hs(d.k,1,2)*.5;if(d.k&1)block(20*g,-1,58*g,30*g,d.k+3,{r:FA.kalk,v:.46});block(-12*g,4,72*g,40*g,d.k,{r:d.k%3?FA.fels:FA.kalk,keil:d.k%2});if(d.k%4===0)block(-14*g,-40*g,46*g,26*g,d.k+5,{r:FA.kalk})},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,H.C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,H.C.holz,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82);if(d.k%3===0){br(4,-26*g,22,-58*g,4,H.C.holz,.7,3,{rund:1});H.klumpen(3,-27*g,7,5,H.C.eisen,{v:.6,rau:.1})}},
 baum:function(d){if(S.fn==='trocken'){if(d.k%5<3)zypresse(d);else dornbusch(d)}else tanne(d)}};
// Mauerwerk mit Fugen, als Helligkeit um 0
function lagenZ(x,y,k){var j=Math.floor((y+600)/17),w=30+hs(j,1,k)*14,X=x+400+hs(j,2,k)*30,i=Math.floor(X/w),u=X-i*w,v=y+600-j*17,e=Math.min(u,w-u,v,17-v);return(hs(i,j,k)-.5)*.2+(rau(x/6+90,y/4+200,k)-.5)*.2-(e<1.2?.28:0)+(v<3.4&&e>=1.2?.12:0)-(v/17-.5)*.1}
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}
function zypresse(d){var h=190+hs(d.k,1,1)*130,w=25+hs(d.k,2,1)*9,x,y;balken(0,2,0,-30,11,.4,d.k);for(y=-h;y<-13;y++){var t=(y+h)/(h-13),b=w*Math.pow(Math.sin(Math.min(1,t*1.12+.02)*2.2)/.98,.8)*(t>.86?1-(t-.86)*2.4:1);for(x=-b-4;x<=b+4;x++){var q=x/b,n=rau(x/3+60,(y-Math.abs(x)*.8)/9+90,d.k);if(Math.abs(q)>.8+n*.42)continue;H.punkt(x,y,T(E.zyp,.56-q*.3+(n-.5)*.75-t*.1,x+99,y+500))}}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 mind:[446,398,230,130,function(){br(-52,2,-50,-60,6,H.C.holz,.5,1);H.schild(8,-92,186,34,[],{k:4,schief:.09});H.wort(H.t('mind'),-24,-94,2,H.C.holz[0],.09);fels(66,-52,38,54,17,.52);fels(92,-12,14,13,6,.46);fels(34,-8,12,10,8,.55);for(var i=0;i<9;i++)fels(-40+i*15,1+i%2*3,3+hs(i,1,1)*3,3,i,.55)},1],
 kette:[46,360,110,120,function(){H.klumpen(0,-92,7,7,H.C.eisen,{v:.4,rau:0});for(var a=0;a<TAU;a+=.08)H.kasten(Math.cos(a)*8,-84+Math.sin(a)*8,2,2,H.C.eisen[a>3?6:3]);kette(0,-74,11,1,1);schelle(6,-16);H.schild(12,-52,82,28,[[H.t('kette1'),1],[H.t('kette2'),1]],{k:2,r:H.C.bleich,schief:.03})},1],
 leiter:[874,372,60,150,function(){br(-15,2,-9,-142,5,H.C.holz,.6,1);br(15,2,10,-142,5,H.C.holz,.5,2);for(var i=0;i<11;i++)if(i!==4&&i!==5&&i!==8)br(-15+i*.5,-10-i*12.4,15-i*.4,-10-i*12.4+(i===7?7:0),4,H.C.holz,.66,i+3)},1],
 platt:[852,398,110,60,function(){block(4,0,70,34,9,{t:16,r:FA.fels});sandale(-34,1,-1,2);br(30,2,30,-10,4,H.C.holz,.5,1);H.schild(6,-26,72,14,[[H.t('platt'),1]],{k:7,r:H.C.bleich,schief:.03})},1],
 monat:[1560,392,110,90,function(){block(0,2,38,30,3,{t:10});fels(3,-39,5,4,5,.7,E.kreide);for(var i=0;i<14;i++){var a=Math.PI*(.05+i/13*.9);H.klumpen(3+Math.cos(a)*13,-42+Math.sin(a)*8,3,2,FA.gras,{v:.7,k:i})}H.schild(0,-78,90,28,[[H.t('monat1'),1],[H.t('monat2'),1]],{k:9,r:H.C.bleich,schief:-.02});br(-38,0,-38,-52,4,H.C.holz,.5,1);H.klumpen(3,-24,3,3,H.C.bronze,{v:.7,rau:0})},1],
 grab:[1990,470,110,76,function(){H.klumpen(0,0,44,11,FA.mehl,{v:.42});block(0,-2,84,50,8,{t:14,r:FA.fels});gravur(H.t('grab1'),-1,-42,1);gravur(H.t('grab2'),-1,-26,1);sandale(42,3,1,2)}],
 bett:[1884,1246,130,60,function(){block(0,2,104,16,3,{t:26,r:FA.kalk});block(-34,-22,24,8,4,{t:9,r:E.kreide});br(-6,-24,48,-22,20,H.C.leder,.5,5,{zack:4});br(48,2,48,-28,4,H.C.holz,.5,1);H.schild(38,-46,70,16,[[H.t('bett'),1]],{k:4,r:H.C.bleich,schief:.03})}],
 spiel:[1190,1130,60,34,function(){block(0,0,44,8,2,{t:24,r:FA.fels});for(var i=0;i<2;i++){H.kasten(-4+i*12,-30,1,20,E.kreide[5]);H.kasten(-14,-24+i*7,36,1,E.kreide[5])}[[-9,-27],[2,-27],[14,-27],[-10,-20],[2,-20],[2,-13]].forEach(function(p){fels(p[0],p[1],3,2,p[0]+30,.75,E.kreide)})}],
 hammerliegt:[1080,724,90,20,function(){hammer(-34,-4,-.06,38,10,2);br(20,-4,38,-10,4,H.C.holz,.66,3,{rund:1,zack:3})}],
 meissel:[1100,566,70,24,function(){br(-26,-6,26,-7,18,H.C.leder,.46,1,{zack:3});for(var i=0;i<5;i++){H.kasten(-20+i*9,-14+i,3,12-i*2,H.C.eisen[6]);H.kasten(-20+i*9,-14+i,3,3,H.C.eisen[4])}}],
 keile:[800,560,60,30,function(){for(var y=0;y<18;y++)for(var x=-11-y*.1;x<11+y*.1;x++)H.punkt(x,-y,T(y%14<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));for(y=0;y<4;y++)br(-7+y*5,-14,-9+y*6,-27+y%2*3,5,y%2?H.C.eisen:H.C.holz,.62,y);br(14,-1,26,-4,6,H.C.eisen,.6,6,{spitz:8})}],
 eimer:[1346,700,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));H.klumpen(0,-20,10,3,E.wasser,{v:.6,rau:0});for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,H.C.eisen[5])}],
 feile:[1016,664,60,18,function(){kette(-20,-4,6,2);schelle(16,-5);H.kasten(-2,-13,14,2,H.C.eisen[6]);br(-10,-12,-2,-12,4,H.C.holz,.66,1);for(var i=0;i<9;i++)H.punkt(4+hs(i,1,1)*14,-1+hs(i,2,1)*3,H.C.eisen[7])}],
 auge:[1500,1120,110,70,function(){br(0,2,0,-30,5,H.C.holz,.5,1);H.schild(0,-60,104,32,[[H.t('auge1'),1],[H.t('auge2'),1]],{k:12,schief:-.03});[-16,14].forEach(function(x){H.klumpen(x,-18,7,6,H.C.leder,{v:.25,rau:0});H.seil(x-6,-20,x+8,-27,0,1)})}],
 hut:[1820,790,70,30,function(){H.klumpen(0,-3,26,5,H.C.stroh,{v:.6,rau:.1});fels(2,-14,16,12,4,.55);H.kasten(-22,-4,6,2,H.C.rot[3])}],
 drei:[1610,610,40,20,function(){H.kasten(-6,-10,13,10,H.C.leder[4]);H.kasten(-6,-10,13,2,H.C.leder[5]);[[-6,8],[-1,9]].forEach(function(p){H.kasten(p[0],-10-p[1],4,p[1],H.C.leder[4]);H.kasten(p[0],-10-p[1],1,p[1],H.C.leder[5])});H.kasten(4,-12,4,3,H.C.rot[2]);H.kasten(7,-8,5,4,H.C.leder[3]);H.kasten(-6,0,13,1,H.C.leder[0])}],
 schubkarren:[1580,1268,120,56,function(){for(var i=0;i<7;i++)fels(-18+i*7,-38-hs(i,1,3)*7,8,7,i,.55,i%2?FA.fels:FA.kalk);br(-52,-24,30,-14,5,H.C.holz,.6,1,{rund:1});for(i=0;i<3;i++)br(-24,-34+i*7,28,-30+i*7,8,H.C.holz,.62-i*.06,i+2,{zack:2});br(-20,-14,-22,2,5,H.C.holz,.5,6);
  // das Rad ist auch aus Stein
  fels(40,-11,13,12,9,.56);H.klumpen(40,-11,3,3,H.C.eisen,{v:.6,rau:0})}],
 lohn:[600,1276,100,70,function(){br(-14,2,-13,-40,6,H.C.holz,.5,1);H.schild(-10,-64,84,30,[[H.t('lohn1'),1],[H.t('lohn2'),1]],{k:12,schief:-.04});H.klumpen(26,-4,14,7,H.C.holz,{v:.55,rau:0});for(var i=0;i<8;i++)H.klumpen(17+i*2.6,-9-i%3*2,3,2.4,FA.fels,{v:.62,rau:.1,k:i})}],
 nest:[250,668,70,40,function(){for(var i=0;i<16;i++)br(-22+hs(i,1,2)*14,-3-hs(i,2,2)*7,8+hs(i,3,2)*16,-3-hs(i,4,2)*7,2,H.C.stroh,.4+hs(i,5,2)*.3,i);[[-8,-11],[2,-13],[11,-10]].forEach(function(p,i){H.klumpen(p[0],p[1],6,7,FA.fels,{v:.66,rau:0,k:i})});H.schild(0,-36,66,13,[[H.t('nest'),1]],{k:3,r:H.C.bleich});br(27,0,26,-26,3,H.C.holz,.5,2)}],
 fussab:[1176,640,60,26,function(){block(0,0,46,7,4,{t:20,r:FA.kalk});H.klumpen(4,-15,9,5,E.dunkel,{v:.5,rau:0});H.klumpen(-6,-13,6,4,E.dunkel,{v:.4,rau:0});for(var i=0;i<5;i++)H.kasten(12+i%2,-20+i*2.4,3,2,E.dunkel[2])}],
 schaedel:[1770,1094,50,28,function(){H.klumpen(0,-9,9,9,H.C.knochen,{v:.72,rau:.04});H.kasten(-5,-10,4,4,E.dunkel[1]);H.kasten(2,-10,4,4,E.dunkel[1]);H.kasten(-3,-3,7,2,H.C.knochen[2]);br(-13,-15,13,-17,4,H.C.leder,.6,1);br(-7,-20,7,-21,8,H.C.leder,.55,2);fels(17,-3,6,4,3,.6)}],
 buch:[930,664,60,34,function(){block(0,0,46,9,2,{t:22,r:FA.kalk});H.kasten(9,-31,1,22,FA.kalk[2]);for(var i=0;i<4;i++){H.kasten(-8+i*2,-13-i*4,13,1,FA.kalk[2]);H.kasten(14+i*2,-13-i*4,11,1,FA.kalk[2])}H.wort(H.t('buch'),0,-10,1,H.C.holz[0])}],
 stapelchen:[1660,1190,30,50,function(){[[0,-4,12,5],[1,-12,9,4],[-1,-19,8,4],[2,-26,5,3],[0,-31,4,3],[1,-36,2,2]].forEach(function(p,i){H.klumpen(p[0],p[1],p[2],p[3],i%2?FA.kalk:FA.fels,{v:.6,rau:.05,k:i})})}],
 brot:[1290,1050,50,34,function(){H.klumpen(0,-7,15,8,H.C.leder,{v:.66,rau:.08});br(3,-9,10,-30,4,H.C.eisen,.62,1);H.dunkel(2,-10,.4);for(var i=0;i<5;i++)H.kasten(-14+i*6,1,2,2,H.C.leder[4])}],
 neuer:[244,784,90,90,function(){fels(0,-12,18,14,2,.5);fels(1,-35,14,12,3,.55);H.klumpen(0,-54,9,9,FA.kalk,{v:.6,rau:.05});H.kasten(-4,-57,2,2,E.dunkel[0]);H.kasten(3,-57,2,2,E.dunkel[0]);H.kasten(-3,-51,7,1,E.dunkel[0]);br(-13,-62,13,-63,4,H.C.stroh,.6,1);br(-7,-67,7,-67,7,H.C.stroh,.55,2);br(-14,-34,-28,-24,3,H.C.holz,.5,3);hammer(26,-4,-1.7,38,7,3);H.schild(2,-24,58,26,[[H.t('neu1'),1],[H.t('neu2'),1]],{k:7,r:H.C.bleich,schief:.03})}],
 trommelchen:[466,1204,60,36,function(){for(var y=-22;y<0;y++)for(var x=-14;x<=14;x++)H.punkt(x,y+Math.sqrt(196-x*x)*.25,T(H.C.rot,.6-x*.02+(((x+y+90)%12)<2?.25:0),x+20,y+40));H.klumpen(0,-22,14,4,H.C.knochen,{v:.7,rau:0});br(-20,-28,2,-22,2,H.C.knochen,.7,1);br(20,-1,32,-3,3,H.C.knochen,.7,2)}],
 finger:[1760,1276,90,54,function(){H.klumpen(-18,-6,14,8,H.C.rinde,{v:.5,rau:.05});H.klumpen(-18,-12,13,5,H.C.holz,{v:.74,rau:0});H.kasten(-20,-15,6,3,E.blut[2]);H.kasten(-17,-12,2,7,E.blut[1]);hammer(-2,0,-.3,24,6,2);br(20,2,20,-20,4,H.C.holz,.5,1);H.schild(12,-42,78,16,[[H.t('finger'),1]],{k:3,r:H.C.bleich,schief:-.03})}],
 hackesteckt:[1420,706,50,56,function(){fels(4,-8,17,12,6,.5);hacke(-14,-34,.9,30,3)}],
 seilrolle:[560,664,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,H.C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3)}]};
function kram(b){szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+38}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*32);y+=Math.round((hs(n,S.s,62)-.5)*14)}(function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: gehauene Blöcke und Bruch am unteren Rand. Niemand läuft so tief (Kämpfer bis Zeile 1360), darum gleich ins Bild gemalt: kostet im Kampf nichts. In der Mitte frei für den Karren
 if(S.w!==3)[110,470,730,1370,1660,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*110);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(280,130,140,110,function(){var r=(i===2?24:40)+hs(i,S.s,71)*14;fels(r*1.5,-r*.1,r*.9,r*.6,i+S.s,.34);if(i%3===1)fels(-r*.4,-r*.4,r*1.05,r*.9,i+40+S.s,.4);else block(-r*.5,10,r*2.4,r*1.15,i+S.s,{r:i&1?FA.fels:FA.kalk,v:.4,keil:i%2===0});if(b.fassung!=='kalt')for(var j=0;j<20;j++)for(var a=0;a<12+hs(i,j,3)*14;a++)H.punkt(-100+j*10+a*a*.02*(j&1?1:-1),2-a,FA.gras[Math.min(5,a>>2)])},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: fünf Waren, jede höchstens 108 × 74, in drei Füllständen (0 leer, 1 halb, 2 voll) ──
function rost(b){br(-b,-3,b,-3,6,H.C.holz,.4,1);[-b+8,0,b-8].forEach(function(x,i){br(x-7,3,x+5,-13,7,H.C.holz,.56,i+2)})}
function tafelchen(t,x,y){var w=t.length*7+8;br(x-w/2,y,x+w/2,y-1,12,H.C.bleich,.74,7,{zack:2});H.wort(t,x,y-7,1,H.C.holz[0])}
var HAUFEN={
 // Bruchstein: trocken geschichtet zwischen zwei Pfosten
 fieldstone:function(f){var r,i,R=[0,2,4][f];balken(-47,6,-45,-(f===2?58:58),7,.5,1);balken(47,6,45,-58,7,.42,2);for(r=0;r<R;r++)for(i=0;i<5-(r&1);i++)fels(-34+i*17+(r&1)*8.5,-6-r*13,10.4,8.6,r*7+i,.5+(hs(r,i,3)-.5)*.16,(r+i)%4===3?FA.kalk:FA.fels);if(f===2){fels(-14,-58,9,7,31,.58);fels(6,-59,10,8,32,.55)}if(f===1){fels(18,-32,9,7,33,.58)}if(!f){fels(-18,-1,6,4,3,.5);fels(22,2,4,3,4,.5);br(-40,0,40,-1,4,H.C.holz,.36,5)}tafelchen(H.t('gross'),0,3)},
 // Schotter: war einmal Bruchstein
 rubble:function(f){var i,h=[3,22,46][f],b=[34,40,48][f],n=[16,90,190][f],z=[];for(i=0;i<n;i++){var u=(hs(i,1,9)-.5)*2;z.push([u*b,-Math.pow(1-Math.abs(u),.85)*h*hs(i,2,9)+4*hs(i,3,9),i])}if(f)for(i=0;i<26;i++){u=(i/25-.5)*2;H.klumpen(u*b*.8,-Math.pow(1-Math.abs(u),.85)*h*.45,8,h*.42,FA.fels,{v:.34,k:i,unten:5})}z.sort(function(p,q){return p[1]-q[1]});z.forEach(function(p){fels(p[0],p[1],4.4,3.8,p[2],.52-p[0]/b*.12+(hs(p[2],4,9)-.5)*.2,p[2]%6===0?E.ocker:p[2]%3?FA.fels:FA.kalk)});
  if(f)br(12,-h*.6,36,-h*.6-28,4,H.C.holz,.68,3,{rund:1});else{br(-34,-2,-4,-8,4,H.C.holz,.66,3,{rund:1});br(-4,-8,8,-10,12,H.C.eisen,.5,4,{zack:3})}tafelchen(H.t('klein'),-6,3)},
 // Kalkstein: gehauene Quader auf einem Rost
 limestone:function(f){rost(48);if(f){[-31,1,33].forEach(function(x,i){if(f===2||i<2)block(x-3,-5,29,18,i+3,{t:9,rau:2})});if(f===2){block(-19,-29,29,16,7,{t:9,rau:2});block(13,-29,29,16,8,{t:9,rau:2,keil:0});block(-4,-51,27,13,9,{t:8,rau:2})}else block(-20,-29,29,14,7,{t:9,rau:2})}else{fels(-26,-9,4,3,2,.6,FA.kalk);fels(14,-8,3,2,3,.6,FA.kalk);H.seil(-6,-8,24,-5,4,3)}},
 // Kreide: weiße Brocken in einer Kiste
 chalk:function(f){var i,n=[2,8,19][f];for(i=0;i<3;i++)br(-40,-25+i*3,40,-25+i*3,3,H.C.holz,.24,i);if(f)for(i=0;i<n;i++){var u=(hs(i,1,4)-.5)*2;fels(u*32,-24-(f-1)*(1-u*u)*27*(1-i/n)-(i%3)*2,9.4,7.6,i,.6,E.kreide)}for(i=0;i<3;i++)br(-43,-2-i*9,43,-3-i*9,9,H.C.holz,.62-i*.02,i+4,{zack:2,nagel:[4,80]});br(-42,3,-42,-29,6,H.C.holz,.55,8);br(42,3,42,-29,6,H.C.holz,.45,9);if(!f)[-20,-5,16].forEach(function(x,i){H.kasten(x,4+i%2,9,3,E.kreide[4])});else{fels(-34,4,6,4,40,.62,E.kreide);fels(30,5,5,4,41,.62,E.kreide)}
  // jemand hat gezählt, auf der Kiste
  for(i=0;i<4;i++)H.kasten(-10+i*4,-18,2,11,E.kreide[4]);for(i=0;i<18;i++)H.punkt(-13+i,-9-i*.4,E.kreide[5])},
 // Ocker: gelbe und rote Kegel in flachen Körben
 ochre:function(f){[[24,-22,0],[-24,-20,1],[2,0,2]].forEach(function(p,n){var x=p[0],y=p[1],r=n===1?E.rotocker:E.ocker,voll=f===2?1:f===1&&n>0?.55:0,X,Y;for(Y=0;Y<13;Y++)for(X=-25+Y*.5;X<=25-Y*.5;X++)H.punkt(x+X,y-8+Y,T(E.korb,.6-X/90+(Y%4===3?-.18:((X+80>>2)+(Y>>2)&1)?.06:-.06),X+80,Y+9));
   for(Y=-7;Y<=7;Y++)for(X=-25;X<=25;X++)if(X*X/625+Y*Y/49<1)H.punkt(x+X,y-9+Y,X*X/484+Y*Y/30>1?E.korb[Y<0?3:5]:T(voll?r:E.korb,voll?.36:.12+hs(X>>2,Y>>1,3)*.14,X+80,Y+20));
   if(!voll){for(X=0;X<30;X++)H.punkt(x-16+hs(X,1,n)*32,y-11+hs(X,2,n)*6,r[4]);return}for(X=-21;X<=21;X++){var h=Math.pow(1-Math.abs(X)/21.5,.8)*30*voll+Math.sqrt(1-X*X/462)*4;for(Y=-h;Y<Math.sqrt(1-X*X/462)*4;Y++)H.punkt(x+X,y-9+Y,T(r,.6-X/21*.26+(rau((x+X)/4+50,(y+Y)/4+90,n)-.5)*.3,X+90,Y+99))}});
  tafelchen(H.t('farbe'),2,3)}};
function beutebild(w){return function(g,f,h){H=h||H;var B=H.zeichnung(112,88,56,76,function(){HAUFEN[w](f)},{});g.drawImage(B.c,-B.ax,-B.ay)}}

// ── Bewegtes ──
function leben(b){szene(b);stufen();var L=[],t=S.tor;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Block am Seil pendelt; obendrauf stehen zwei Sandalen
 teil(t,152,118,122,57,4,10,6,0,false,function(i){var w=Math.sin(i/10*TAU)*.12,x=Math.sin(w)*36,y=36;H.klumpen(0,1,4,4,H.C.eisen,{v:.5,rau:0});H.seil(0,3,x-38,y+14,0,3);H.seil(1,3,x+44,y+12,0,3);block(x,y+62,84,44,5,{t:16,r:FA.kalk,keil:1});for(var j=0;j<2;j++)H.seil(x-34+j*70,y+14,x-34+j*70,y+62,0,3);sandale(x-12,y+11,1,2);sandale(x+8,y+9,1,3)},2);
 // Steinchen rieseln von den Absätzen
 [1120,1580].forEach(function(x,k){var y=S.L1[x]+4,h=90;teil(x,y,26,h,13,0,7,8,2.2+k*1.9,false,function(i){if(!i)return;for(var j=0;j<22;j++){var q=((hs(j,k,1)*.6+i/7)%1),Y=q*q*h,g=hs(j,k,3)<.3?3:2;H.kasten((hs(j,k,2)-.5)*(5+q*18),Y,g,g-1,(j%3?FA.kalk:FA.fels)[5+(j&1)])}})});
 // Staub zieht von der Klopfbank herüber
 var bk=S.L[1];teil(bk.x+40,bk.y-44,100,42,14,30,8,5,1.2,false,function(i){if(!i)return;for(var j=0;j<9;j++){var q=(i+hs(j,1,6)*2)/9,X=q*70,Y=-q*14+(hs(j,2,6)-.5)*12,r=3+q*8;for(var y=-r;y<=r;y++)for(var x=-r*1.4;x<=r*1.4;x++){var d=x*x/(r*r*1.96)+y*y/(r*r);if(d<1&&rau((X+x)/5+30,(Y+y)/4+30,j)>.42)H.punkt(X+x,Y+y,(FA.mehl[6]&0xffffff|Math.round(105*(1-q)*(1-d*.6))<<24)>>>0)}}});
 // Laterne am Hebebaum schwankt, die Kette in der leeren Zelle auch
 teil(t+70,276,44,44,22,6,8,6,0,true,function(i){var w=Math.sin(i/8*TAU+1)*.3;H.seil(0,-4,Math.sin(w)*12,Math.cos(w)*10,0,2);laterne(Math.sin(w)*16,Math.cos(w)*14+4,1)});
 teil(256,304,24,52,12,4,6,5,2.8,false,function(i){for(var j=0;j<7;j++){var x=Math.sin(i/6*TAU)*j*.6;for(var a=0;a<TAU;a+=.5)H.punkt(x+Math.cos(a)*2.2,j*5.4+Math.sin(a)*3,H.C.eisen[a>3?6:3])}},1);
 return L}

G.AT3BETRIEBPLATZ.melde({id:'quarry',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;C=H.C;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'limestone',x:880,y:1056,r:34},{w:'fieldstone',x:765,y:1034,r:34},{w:'chalk',x:995,y:1034,r:34},{w:'ochre',x:1110,y:1056,r:34},{w:'rubble',x:736,y:1166,r:34}].map(function(e){e.male=beutebild(e.w);return e})},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.tor+70,y:296,r:270,farbe:f,kraft:k},{x:1404,y:304,r:130,farbe:f,kraft:k*.8},{x:232,y:330,r:150,farbe:f,kraft:k*.5}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
