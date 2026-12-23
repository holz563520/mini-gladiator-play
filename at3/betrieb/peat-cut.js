// WAS DIE DATEI TUT: Kampfbild „Peat Cutter“ (RZ25, RAUBZUG_FAHRPLAN.md): Manchmal ist Brennstoff drin, manchmal ein Vorfahr. Strich, Maßstab und Licht wie das Musterbild iron-mine.js, Bausteine von dort.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Stichwand und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: Stichwand aus Schichten (wand): Heide, heller Fasertorf, brauner, schwarzer, grauer Ton; je tiefer, desto älter, was heraushängt. Fuß der Wand bei fuss(x)
//  Boden: Stiche in Stufen (REIHE, ART): g stehengebliebene Bank (hoch), s Stichsohle mit Spatenmuster, t Sohle mit Soden zum Trocknen, d frischer Stich (tief, dunkel), w vollgelaufener Stich. Wo es nach unten geht, sieht man die Stichkante
//  Arbeitsweg: Tür in der Wand → Knüppeldamm → Sortiertisch → Sodenturm (beute) → Karren. Unter allem Stehenden liegt festgetretener Torf (flecken), kein Feuer brennt im Wasser
//  Kleinkram: KLEIN, rund drei Viertel liegen je Torfstich da (Seed). Drei Fassungen: grün (Moos, Birken), trocken (rötlicher Torf, gelbes Gras), kalt (graues Moos, Schnee)
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 sode:F('20140c 352316 4c3522 65492f 7d5e3f 957552 ae8e69 c7aa85'),nass:F('0c0806 160e0a 21150f 2f1f15 3f2b1d 523a28 6a4e38 8b7057'),ton:F('2b3134 3c4548 50595a 666f6d 7f8780 9ba096'),
 wasser:F('0a0806 15100b 201a13 2d2820 3e3f36 5a625b 82928b bac7bd'),rotmoos:F('351613 54231d 74352a 924d39 ad6b4d c58d6b'),wolle:F('9a9484 bdb7a5 dad5c5 efece0 fffdf6'),heide:F('3a2030 57304a 774564 965e80 b37f9d'),
 dunkel:F('050404 0b0706 120c09 1a120d 251a13 33251b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),haut:F('150b07 28150c 3d2113 55301b 6d4127 885636 a8744c'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),birke:F('3a3733 6d6962 98938a bfbab0 dcd8cd f1eee6'),nadel:F('121c12 1d2c1b 2c4027 3f5634 566e43 728a56 94a873'),
 blatt:F('26331a 3b4c22 54682d 70853b 90a24f b0bc6c'),rot:F('4a1210 7a1d18 a82d22 cf4a35 e88062')};
var FASS={
 gruen:{torf:F('1d120b 2e1e13 42301f 57412b 6b5238 7f6446 95795a b09677'),gras:F('252c15 374020 4c572a 657036 7f8746 9d9f5c bfb97e'),fern:['8aa3a0','6c8784','566f63'],faser:F('3a2414 553720 714d2e 8d663f a78054 bf9c6e d5b98d')},
 trocken:{torf:F('2a1a0f 422b19 5b3f28 745339 8b684a a37e5d ba9875 d4b695'),gras:F('4a3a1a 5f4d24 786430 917c3f aa9552 c1ae6b d6c88c'),fern:['c4a583','a68667','84684e'],faser:F('4a2616 683a22 865232 a26c45 bb885c d0a578 e3c39a')},
 kalt:{torf:F('1a1512 2a2320 3c3430 4f4641 625853 766b66 8d827c aaa09a'),gras:F('343f38 45524a 58665b 6c7b6d 839182 9ba697 b5bdad'),fern:['a3b2c4','8595a9','68798a'],faser:F('33261f 4a3a30 625044 7a675a 927f71 ab998b c4b5a7')}};

// ── Szene: reine Rechnung ──
var REIHE=[330,478,602,716,876,1000,1132,1276,1480],ART=['sssssssss','gwtsddswg','wtgsdtswg','gsssssdg','gwstddgw','tdsdswtg','gwtdssgwt','gwgtgwgwg'],HOCH={1:1,2:2,3:1,4:1,5:0,6:1,7:0},NR={g:2,s:3,t:4,w:5,d:7};
var POST={feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]};
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(25),w=b.wasser|0,s=b.seed%9973,i;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'karre',x:w===4?j(560,10):j(430,14),y:j(596,8),r:46,mb:300,mh:220},
  {typ:'tisch',x:j(588,6),y:j(1066,8),r:48,mb:300,mh:260},
  {typ:'geruest',x:j(880,10),y:j(484,8),r:42,mb:260,mh:220},
  {typ:'sarg',x:j(1240,12),y:j(500,8),r:46,mb:300,mh:220},
  {typ:'spaten',x:w===4?j(470,8):j(346,12),y:w===3?j(1010,8):j(1120,12),r:46,mb:300,mh:240},
  {typ:'abholung',x:j(1700,24),y:j(934,8),r:42,mb:280,mh:220},
  {typ:'eiche',x:j(330,20),y:j(925,8),r:38,mb:260,mh:240}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var tor=j(660,10),D=[{typ:'zeit',x:424,y:370,mb:200,mh:300},{typ:'tuer',x:tor,y:374,mb:300,mh:340},{typ:'regal',x:1012,y:372,mb:320,mh:300},{typ:'kate',x:1350,y:376,mb:360,mh:360},{typ:'tuerme',x:1666,y:382,mb:420,mh:330},{typ:'kiefer',x:1940,y:372,mb:340,mh:480}];
 for(i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=474+z()*40;y<(w===3?1180:1350);y+=112+z()*84)D.push({typ:['birke','stumpf','klein','birke','jung','stumpf'][(z()*6)|0],x:Math.round(i?2080-14-z()*130:14+z()*130),y:Math.round(y),mb:260,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 var SP=[];for(i=0;i<ART.length;i++){var n=ART[i].length,m=(REIHE[i]+REIHE[i+1])/2,X=[];for(var c=0;c<=n;c++){var x0=(c/n-.5)*2300+1040+(c&&c<n?(hs(c,i,s%7+3)-.5)*2300/n*.44:0);X.push([x0,(x0-1040)/(m+500)*.5])}SP.push({X:X,m:m})}
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,SP:SP,weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+5*Math.sin(x/170+S.s%6)+(hs(Math.floor(x/21),5,S.s)-.5)*8}
// Oberkante: ganze Bänke sind schon weg, dazwischen steht es noch hoch
function kante(x){var a=0;[[1500,1.4],[520,.9],[190,.5]].forEach(function(p,i){a+=(rau(x/p[0]+i*7+3,i,S.s)-.5)*p[1]});return 158+Math.round(a*2.6)*17+(rau(x/90,4,S.s)-.5)*9+(hs(Math.floor(x/21),6,S.s)-.5)*4}
// Knüppeldamm von der Tür zum Sortiertisch und zum Karren
function wegpunkt(t){var a=[S.tor,380],b=[S.tor+50,600],c=[980,800],d=[800,1120],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
function flecken(){var L=S.L.map(function(o){return[o.x,o.y-8,o.r*1.7]});[].concat(POST.feuer,POST.barrikade,[POST.turm,POST.glocke,POST.huette]).forEach(function(p,i){L.push([p[0],p[1]-8,i===4?92:i>1&&i<4?84:64])});L.push([870,1040,160],[1000,1170,220]);return L}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Himmel: Dunst über dem Moor, in der Ferne Sodentürme in Reihen ──
function himmel(b){var ab=b.zeit==='abend',r=F(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'6fa3b8 95bcc4 c3d2c4 e8dcb8':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'6f98a4 90b1b4 b6cbc2 dbdfc8'),x,y,i;
 for(y=0;y<240;y++)for(x=0;x<B0;x++){var w=rau(x/210+30,y/17,S.s+3)*.7+rau(x/60,y/7,S.s+4)*.3;P(x,y,T(r,w>.63?.96:y/170+(w>.58?.16:0),x,y))}
 F(FA.fern.join(' ')).forEach(function(c,i){for(var x=0;x<B0;x++){var t=88+i*25+(rau(x/(260-i*60),i,S.s+7)-.5)*(54-i*12)+(rau(x/24,i,S.s+8)-.5)*6;for(var y=t|0;y<260;y++){P(x,y,c);var l=(rau(x/40,y/4,S.s+i)-.5)*.3;if(l>.07)ton(x,y,1.09);else if(l<-.07)ton(x,y,.92)}}
  // ferne Türme: je näher, desto größer
  for(var n=0;n<9+i*3;n++){x=hs(n,i,S.s+9)*B0;var tt=88+i*25+(rau(x/(260-i*60),i,S.s+7)-.5)*(54-i*12),g=3+i*3;for(var a=0;a<g*2.2;a++)for(var e=-a*.42-1;e<=a*.42+1;e++){P(x+e,tt-g*1.6+a,c);ton(x+e,tt-g*1.6+a,e<0?.86:.72)}}})}

// ── Stichwand ──
function wand(b){var s=S.s,k1=kachel(256,4,s+40),k2=kachel(256,8,s+41),kalt=!!b.schnee||FA===FASS.kalt,SB=21,SH=30,x,y;
 for(x=0;x<B0;x++){var o=kante(x),u=fuss(x),h=u-o,sp=Math.floor(x/SB),fx=x-sp*SB,wl=(rau(x/160,20,s)-.5)*.09,l1=o+h*.36+(hs(sp>>2,7,s)-.5)*14,l2=o+h*.7+(hs(sp+2>>2,8,s)-.5)*14,b1=hs(sp>>2,9,s)>.3?9:0,b2=hs(sp+2>>2,10,s)>.38?10:0,hang=3+hs(x>>1,11,s)*8+rau(x/9,12,s)*9;
  for(y=Math.floor(o-3);y<u;y++){var t=(y-o)/h+wl+(rau(x/30,y/12,s+1)-.5)*.05,ver=hs(sp,3,s)*SH,zy=Math.floor((y+ver)/SH),fy=(y+ver)-zy*SH,q=hs(sp,zy,s+13),l=k1.l[(y&255)*256+(x&255)],g2=k2.a[(y&255)*256+(x&255)],faser=rau(x/16,y/1.7,s+14)-.5,v,r;
   // Schichten von oben nach unten: jedes Handbreit rund hundert Jahre
   if(t<.3){r=FA.faser;v=.56+faser*.42}else if(t<.56){r=FA.torf;v=.62+faser*.34}else if(t<.86){r=E.nass;v=.44+faser*.24+(rau(x/22,y/40,s+15)>.7?.16:0)}else{r=E.ton;v=.5+faser*.16}
   // Schnitte des Spatens: jeder Stich eine Platte, hier und da fehlt eine
   v+=(q-.5)*.17+l*.2+(g2-.5)*.08-(fx/SB-.5)*.08;if(fx<1.4)v+=.1;else if(fx>SB-2)v-=.2;if(fy<1.6)v+=.08;else if(fy>SH-2)v-=.2;if(q>.93&&t>.12&&t<.85){v-=.24;if(fy<7||fx<5)v-=.12}
   if(q<.12&&t<.85&&Math.abs(fy-fx*.5-8)<1)v+=.14;
   var d1=y-l1,d2=y-l2,abs=0;if(b1&&d1>0&&d1<b1){abs=1;v=.84-d1/b1*.12+l*.3}else if(b2&&d2>0&&d2<b2){abs=1;v=.8-d2/b2*.12+l*.3}else if(b1&&d1>=b1&&d1<b1+9||b2&&d2>=b2&&d2<b2+9)v-=.14;
   v+=.05-t*.05;if(u-y<14)v-=.02*(14-(u-y));
   var c=T(r,v,x,y);
   // Sickerwasser glänzt auf dem Schwarzen
   if(t>.5&&!abs&&rau(x/4,y/120,s+16)>.8&&rau(x/70,3,s+17)>.45)c=T(E.nass,.62+(rau(x/1.6,y/30,s+24)-.5)*.7,x,y);
   if(y-o<hang){var hz=rau(x/50,2,s+18);if(kalt&&y-o<hang*.7)c=T(E.schnee,.95-(y-o)/hang*.5,x,y);else c=T(hz>.62?E.heide:hz<.24?E.rotmoos:FA.gras,.74-(y-o)/hang*.56+(hs(x,y>>2,3)-.5)*.3,x,y)}
   else if(abs&&kalt&&hs(x>>2,y>>1,4)>.4)c=T(E.schnee,.7,x,y);else if(abs&&rau(x/12,y/6,s+19)>.56)c=T(FA.gras,.5+l*.6,x,y);
   P(x,y,c)}
  // Halme oben drauf
  if(hs(x,1,s+20)>.55){var n=4+hs(x,2,s+20)*9;for(var a=0;a<n;a++)P(x+a*a*.03*(x&1?1:-1),o-a,FA.gras[Math.min(6,2+(a/n*4|0))])}if(hs(x,3,s+20)>.975){for(a=0;a<13;a++)P(x,o-a,FA.gras[4]);wolle(x,o-14,2)}}
 // alte Wurzeln und Hölzer schauen heraus
 for(var i=0;i<64;i++){x=hs(i,1,s+21)*B0;o=kante(x);y=o+12+hs(i,2,s+21)*60;var dx=hs(i,3,s+21)-.5;for(var j=0;j<14+hs(i,4,s+21)*30;j++){var c1=E.sode[Math.max(2,6-(j>>3))];P(x+dx*j*.8+Math.sin(j/5+i)*2,y+j,c1);P(x+1+dx*j*.8+Math.sin(j/5+i)*2,y+j,E.sode[2])}}
 for(i=0;i<20;i++){x=hs(i,5,s+21)*B0;y=kante(x)+90+hs(i,6,s+21)*66;var gr=4+hs(i,7,s+21)*5;schatten(x+3,y+4,gr*1.5,gr,.6);oval(x,y,gr*1.2,gr,function(a,e,u,v,q){P(a,e,T(E.sode,.72-u*.14-v*.2-(Math.sin(Math.sqrt(q)*gr*1.9)>.4?.2:0),a,e))})}}
function wolle(x,y,g){for(var a=-g;a<=g;a++)for(var e=-g;e<=g+1;e++)if(a*a+e*e<=g*g+1&&hs(x+a,y+e,3)>.12)P(x+a,y+e,E.wolle[Math.max(1,Math.min(4,3-(a>0?1:0)-(e>0?1:0)+(a<0&&e<0?1:0)))])}

// ── Boden. MAT: 1 festgetreten, 2 Bank mit Bewuchs, 3 Stichsohle, 4 Sohle mit Soden, 5 Wasser, 7 frischer Stich, 9 Wand ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=6,fe=[],s=S.s,i,j,k,x,y,o,W=[],FL=flecken(),schnee=!!b.schnee;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++)W.push(wegpunkt(i/30));W.push([900,1150],[1020,1180]);
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var n=(rau(x/64,y/44,s+1)-.5)*30,pf=50+n-d;for(k=0;k<FL.length;k++){var f=FL[k];d=f[2]*.62+n*.7-Math.hypot((x-f[0])*.62,(y-f[1])*1.3);if(d>pf)pf=d}
  pf=Math.max(pf,34+n*.7-Math.abs(y-368)*1.1);if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+n*.5-Math.abs(y-S.weg(x)));fe[0][o]=Math.max(-70,pf);
  var ra=Math.min(x,B0-x)/210,ru=(Z0-y)/90;fe[1][o]=rau(x/150,y/90,s+3)*.5+rau(x/46,y/30,s+4)*.3+Math.max(0,1-ra)*.66+Math.max(0,1-ru)*.36-Math.max(0,1-(y-392)/90)*.6;
  fe[2][o]=(rau(x/330,y/190,s+9)-.5)*.13+(rau(x/90,y/60,s+10)-.5)*.08;fe[3][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[4][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;fe[5][o]=rau(x/170,y/70,s+16)*.6+rau(x/52,y/26,s+17)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0),hp=new Uint8Array(B0).fill(1),fs=new Int16Array(B0),ft=new Int16Array(B0),oben=new Uint8Array(B0);MAT=new Uint8Array(B0*Z0).fill(9);for(x=0;x<B0;x++)F0[x]=fuss(x);
 // Kanten sind mit dem Spaten gestochen: gerade Stücke, spatenbreit versetzt
 var RL=REIHE.map(function(y,i){var a=new Float32Array(B0);for(var x=0;x<B0;x++)a[x]=y+Math.sin(x/230+i*2+s%5)*9+(hs(Math.floor(x/19),i,s+20)-.5)*7+(hs(Math.floor(x/76),i,s+22)-.5)*18;return a});
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,R=0,hl=1,li=99,ver=0;while(R<ART.length-1&&y>=REIHE[R+1]-22)R++;var zack=(hs(Math.floor(y/13),R,s+23)-.5)*9;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m,v,r;
   var rr=R;while(rr<ART.length-1&&y>=RL[rr+1][x])rr++;while(rr>0&&y<RL[rr][x])rr--;var sp=S.SP[rr],c=sp.X.length-2;for(k=1;k<sp.X.length;k++)if(sp.X[k][0]+(y-sp.m)*sp.X[k][1]+zack*(k&1?1:-1)>x){c=k-1;break}
   if(z[3]>-59&&z[3]+(a2-.5)*34+fr*14>0)m=5;else if(z[0]+(a2-.5)*13>0)m=1;else if(z[1]+(a2-.5)*.1>.86)m=2;else m=NR[ART[rr][c]];
   var h=HOCH[m];if(h<hp[x]&&y>F0[x]+4){fs[x]=y;ft[x]=y+(hp[x]-h)*12-(m===1&&hp[x]===2?3:0);oben[x]=hp[x]}else if(h>hp[x])ft[x]=0;hp[x]=h;if(h<hl)li=0;else if(h>hl)li=99;else li++;var auf=h>hl;hl=h;
   if(m===1){r=FA.torf;v=.6+l1*.22+l2*.3+(a3-.5)*.1}
   else if(m===2){var mo=z[5]+fr*.26;r=mo>.68?E.rotmoos:mo<.27?E.heide:FA.gras;v=.5+l3*.36+l2*.34+(a1-.5)*.24-(r===E.heide?.1:0)}
   else if(m===5){r=E.wasser;var sf=rau(x/70+y*.01,y/5,s+31);var tw=Math.min(1,Math.max(0,(y-RL[rr][x])/90));v=.52-tw*.26+(sf>.68?.3:sf>.6?.14:0)+(a1-.5)*.08+z[2];if(rau(x/26,y/13,s+32)+fr*.2>.8){r=FA.gras;v=.5+l1*.5;}}
   else{
    // Stichsohle: Abdruck an Abdruck, in Reihen, nasse Stellen dunkler
    var wy=y+(a2-.5)*7+z[4]*30,qy=Math.floor(wy/17),wf=wy-qy*17,u=x+hs(qy,1,s+24)*34+a2*9,bx=Math.floor(u/34),ux=u-bx*34,hh=hs(bx,qy,s+25),h2=hs(bx,qy,s+28);r=FA.torf;v=.54+(hh-.5)*.13+l1*.16+l2*.2+(a3-.5)*.09;if(h2>.3){if(wf<1.5)v+=.08;else if(wf>15)v-=.12}if(h2<.62){if(ux<1.6)v+=.05;else if(ux>32)v-=.11}if(hh>.95)v-=.12;v+=(rau(x/11,y/1.8,s+29)-.5)*.13;if(m===7)v-=.09;if(z[5]+fr*.2>.66)v-=.13;else if(z[5]<.33)v+=.05}
   if(schnee&&m!==5&&z[4]+fr*.24>(m===1?.68:.53)){r=E.schnee;v=.62+l2*.5+l1*.16}
   if(li<9)v-=.17*(1-li/9);if(auf)v+=.16;
   if(y<ft[x]){var q1=(y-fs[x])/(ft[x]-fs[x]);if(oben[x]===2&&y-fs[x]<3+hs(x>>1,rr,s+26)*5){r=schnee?E.schnee:FA.gras;v=.34}else{r=q1<.5?FA.torf:E.nass;v=.36-q1*.12+(rau(x/9,y/1.6,s+27)-.5)*.2+(x%19<1?-.14:x%19<2.4?.1:0)}}
   else if(ft[x]&&y<ft[x]+8&&m!==2)v-=.15*(1-(y-ft[x])/8);
   var df=y-F0[x];if(df<24)v-=.2*(1-df/24);v+=z[2]*(m===5?0:1);MAT[o]=m;var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
// Sode flach am Boden: Deckel hell, Vorderkante dunkel, Schatten rechts unten
function legsode(x,y,w,h,k){x|=0;y|=0;var a,e;for(e=2;e<h+7;e++)for(a=2;a<w+3;a++)if(hs(x+a>>1,y+e>>1,6)>.12)ton(x+a,y+e,.62);for(e=0;e<h;e++)for(a=0;a<w;a++){if((a<1||a>w-2)&&(e<1||e>h-2)&&hs(a+k,e,4)>.3)continue;P(x+a,y+e,T(E.sode,.66+(hs(k,1,5)-.5)*.2+(rau((x+a)/7,(y+e)/1.6,k)-.5)*.3+(e<1?.12:0),x+a,y+e))}for(e=0;e<4;e++)for(a=0;a<w;a++)P(x+a,y+h+e,T(E.sode,.3-e*.04+(rau((x+a)/5,e,k+1)-.5)*.2,x+a,y+e))}
function knueppel(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.7){var x=cx+a*c-e*d,y=cy+a*d+e*c,u=e/w*2;P(x,y,T(H.C.rinde,v-u*.24-u*u*.1+(rau(a/12+k,e/2.4,k)-.5)*.34+(rau(a/7,k,9)>.82?-.2:0),x,y))}for(a=-l/2;a<l/2;a+=.7){ton(cx+a*c+1,cy+a*d+w/2+1,.62);ton(cx+a*c+1,cy+a*d+w/2+2,.78)}for(e=-w/2;e<w/2;e+=.7)for(a=0;a<4;a++)P(cx+(l/2-a)*c,cy+(l/2-a)*d+e,T(H.C.holz,.78-Math.abs(e)/w*.5-(a>2?.2:0),cx+a,cy+e))}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,n,s=S.s;
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2&&mat(x,y)===1)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.76:i<2?.84:1.1)}
 // Knüppeldamm: Rundhölzer quer, dazwischen fehlt mal eins. Eins davon trägt einen Schuh
 for(i=0;i<62;i++){t=(i+.4)/62;p=wegpunkt(t);if(hs(i,s,41)<(Math.abs(p[1]-800)<80?.46:.1)||mat(p[0],p[1])!==1)continue;q=wegpunkt(Math.min(1,t+.01));knueppel(p[0]+(z()-.5)*10,p[1],64+z()*18,10,Math.max(-.34,Math.min(.34,Math.atan2(-(q[0]-p[0]),q[1]-p[1])*.6+(z()-.5)*.14)),i,.48+z()*.16)}
 // Soden zum Trocknen in Reihen, jede zweite an die nächste gelehnt
 for(y=480;y<1430;y+=25)for(x=20+(y%50?11:0);x<2050;x+=30){if([[0,0],[24,0],[0,16],[24,16],[12,-14]].some(function(d){return mat(x+d[0],y+d[1])!==4}))continue;n=x*7+y;if(hs(n,1,s)<.14)continue;legsode(x+hs(n,2,s)*5,y+hs(n,3,s)*4,21,8,n);if(hs(n,4,s)>.72)legsode(x+5,y-6,17,6,n+1)}
 // Krümel, Fasern, Spatenscharten
 for(i=0;i<13000;i++){x=z()*B0;y=356+z()*1080;m=mat(x,y);if(m===5||m===9||m===2)continue;if(z()<.4){ton(x,y,1.2);ton(x+1,y,1.1);ton(x+1,y+1,.76)}else if(i%5===0){for(j=0;j<5;j++)ton(x+j,y+(j>>2),1.16)}else{ton(x,y,.76);ton(x+1,y,.84)}}
 for(i=0;i<520;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m===5||m===9||m===2)continue;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(mi<z()*1.1)continue;kiesel(x,y,1.8+z()*(mi>.7?4:2.2),i%3?E.sode:FA.torf,i)}
 for(x=8;x<B0;x+=12+z()*30){y=fuss(x)+z()*10;if(Math.abs(x-S.tor)<60)continue;kiesel(x,y,3+z()*7,z()<.3?E.ton:E.sode,x|0)}
 // Bewuchs auf den Bänken, Wollgras vor allem am Wasser
 for(i=0;i<6400;i++){x=z()*B0;y=400+z()*1035;m=mat(x,y);if(m!==2&&(m===5||m===9||i%60))continue;n=3+z()*3|0;var h=5+z()*8,hd=m===2&&rau(x/60,y/40,s+30)>.62;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,hd&&a>h-4?E.heide[2+(j%3)]:FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 for(i=0;i<2600;i++){x=z()*B0;y=410+z()*1020;m=mat(x,y);if(m!==2||rau(x/90,y/60,s+33)<.54)continue;h=9+z()*10;q=(z()-.5)*.3;for(a=0;a<h;a++)P(x+q*a,y-a,FA.gras[a<h/2?3:5]);wolle(Math.round(x+q*h),Math.round(y-h),z()<.6?1:2);if(z()<.4)wolle(Math.round(x+q*h+3),Math.round(y-h+3),1)}
 // Schilf und Seerosen im Wasser
 for(i=0;i<260;i++){x=z()*B0;y=480+z()*940;if(mat(x,y)!==5||mat(x+8,y+3)!==5)continue;if(i%3){oval(x,y,5+z()*3,2.4,function(a,c,u,v,q){if(!(u>.2&&Math.abs(v)<.3))P(a,c,T(FA.gras,.7-u*.2-v*.2,a,c))})}else for(j=0;j<5;j++){h=12+z()*14;for(a=0;a<h;a++)P(x+j*2+(j-2)*a*.07,y-a,a>h-5&&j%2?H.C.leder[2]:FA.gras[2+(a/h*3|0)])}}
 // Barfuß aus dem Sarg heraus und quer über den Platz davon: Einer hat ausgeschlafen
 var sa=S.L[3],WP=[[sa.x+50,sa.y+14],[1500,690],[1290,880],[1560,1240],[1760,1440]];for(i=0,n=0;i<WP.length-1;i++){var l=Math.hypot(WP[i+1][0]-WP[i][0],WP[i+1][1]-WP[i][1]),ux=(WP[i+1][0]-WP[i][0])/l,uy=(WP[i+1][1]-WP[i][1])/l;for(j=0;j<l;j+=27,n++){x=WP[i][0]+ux*j-uy*(n&1?7:-7)+Math.sin(j/60)*9;y=WP[i][1]+uy*j+ux*(n&1?6:-6);if(mat(x,y)===5||mat(x,y)===2)continue;for(var ey=-13;ey<=13;ey++)for(a=-13;a<=13;a++){var e=a*ux+ey*1.4*uy,qu=ey*1.4*ux-a*uy;if(e<-9||e>12)continue;if(e<6?Math.abs(qu)<(e>0?4.4:e<-4?3.6:2.6):e>8&&Math.abs(qu)<6&&((qu+30)%3|0)<2&&e<12-Math.abs(qu)*.3)ton(x+a,y+ey,.6);else if(e<7&&e>-9&&Math.abs(qu)<5&&ey>0)ton(x+a,y+ey,1.14)}}}
 // Stiefel hinein, Stiefel hinaus
 for(i=0;i<6;i++){var ax=S.tor+(z()-.5)*50,ay=400,bx=[520,820,1120,1200,640,940][i],by=[700,900,760,960,930,720][i];l=Math.hypot(bx-ax,by-ay)/26;for(j=1;j<l;j++){t=j/l;x=ax+(bx-ax)*t+Math.sin(t*3+i)*26+(j&1?6:-6);y=ay+(by-ay)*t;m=mat(x,y);if(m!==3&&m!==1&&m!==7)continue;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.76:.86)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}}
 // zwei rechteckige Löcher, die niemand erklären möchte
 grube(1300,920,48,17);grube(1424,938,44,16);ritze('grab1',1300,866,2);ritze('grab2',1446,909,2);
 function grube(x,y,w,h){if([[-w,-h],[w,h],[-w,h],[w,-h]].some(function(d){var m=mat(x+d[0],y+d[1]);return m===5||m===9||m===2})||S.weg&&Math.abs(y-S.weg(x))<70)return;for(var c=-h;c<h;c++)for(var a=-w;a<w;a++){var r=c<-h+9?FA.torf:E.dunkel;P(x+a,y+c,T(r,c<-h+9?.36-(c+h)*.02+((a+90)%19<1.2?-.12:0):.3+(c/h)*.35-(a<-w+7?.25:0),x+a,y+c))}for(a=-w-1;a<=w;a++){ton(x+a,y-h-1,1.25);ton(x+a,y+h,1.3)}for(a=0;a<22;a++)kiesel(x+w+20+(hs(a,w,11)-.5)*(12+a*1.3),y-6+a*.6+(hs(a,w,12)-.5)*5,2.8+hs(a,w,13)*3.6,E.sode,a)}
 function ritze(t,x,y,k){var m=mat(x,y);if(m===5||m===2||m===9||S.weg&&Math.abs(y-S.weg(x))<70)return;t=H.t(t);var c=H.leinwand(200,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,t,100,2,16,'#000');var d=g.getImageData(0,0,200,24).data;for(var j=0;j<24;j++)for(var i=0;i<200;i++)if(d[(j*200+i)*4+3]>110)for(var e=0;e<k*k;e++){var a=x-100*k+i*k+e%k,c1=y-10*k+j*k+(e/k|0);ton(a,c1,.42);if(e>=k*k-k)ton(a,c1+1,1.22)}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
// Sode von vorn: Stirn mit Fasern, heller Deckel, Schatten rechts. x Mitte, y Unterkante
function sode(x,y,w,h,k,v,o){var r=o&&o.r||E.sode,d=o&&o.d==null?4:o?o.d:4;for(var a=0;a<w;a++)for(var e=-d;e<h;e++){if((a<1||a>w-2)&&(e<1-d||e>h-2)&&hs(a+k,e,4)>.25)continue;var X=x-w/2+a+(e<0?-e*.4:0),l=e<0?v+.2:v-.04-e/h*.12;l+=(rau((a+k*13)/7,(e+9)/1.6,k)-.5)*.34;if(a>w-3)l-=.18;else if(a<2)l+=.08;if(e===h-1)l-=.16;H.punkt(X,y-h+e,T(r,l,X+300,y+e+400))}}
// Sodenturm: luftig aufgesetzt, unten breit, oben eine Haube
function turm(cx,y,r,n,k,v){var sh=11,i,l;for(l=0;l<n*sh+4;l++){var w=breit(l/sh);for(i=-w+3;i<w-3;i++)H.punkt(cx+i,y-l,T(E.dunkel,.3+(hs(i>>1,l>>1,k)-.5)*.4,i+99,l))}
 function breit(q){q/=n;return r*(1-q*.62)*Math.sqrt(Math.max(.04,1-Math.pow(q,5)))}
 for(l=0;l<n;l++){var b=breit(l+.4),m=Math.max(1,Math.round(b*2/25)),sb=b*2/m;for(i=0;i<m;i++){var u=(i+.5)/m*2-1,q=k+l*17+i;sode(cx+u*b+(hs(q,1,3)-.5)*4+(l&1?3:-3),y-l*sh+(hs(q,2,3)-.5)*2,sb-(hs(q,3,3)>.5?5:1),sh-1,q,(v||.58)-u*.17+(hs(q,4,3)-.5)*.16,{d:3})}}}
function finger(ax,ay,bx,by,w,k){br(ax,ay,bx,by,w,E.haut,.62,k,{rund:1});H.punkt(bx,by-1,E.haut[6])}

// ── Große Dinge ──
var DING={
 // Zeitleiste an der Wand: je tiefer, desto peinlicher
 zeit:function(d){var i,y;balken(0,4,-1,-186,10,.56,d.k);for(i=0;i<18;i++)H.kasten(-5,-14-i*9.6,i%4?5:10,1,H.C.holz[1]);
  ['zeit1','zeit2','zeit3','zeit4','zeit5'].forEach(function(t,i){y=-184+i*35;br(-44+(i&1?4:0),y+8,46-(i&1?0:5),y+8+(hs(i,1,d.k)-.5)*5,17,H.C.bleich,.78-i*.05,d.k+i,{zack:3,nagel:[42]});H.wort(H.t(t),1,y+1,1,i<4?H.C.holz[0]:E.rot[0])});
  H.klumpen(0,4,20,6,E.sode,{v:.5,k:2});sode(-24,5,20,8,3,.6);sode(23,7,18,8,5,.5)},
 // Tür in der Stichwand. Jemand hält sie von innen einen Spalt offen
 tuer:function(d,b){var i,y,x;balken(-104,4,-101,-196,12,.54,d.k);balken(104,4,101,-196,12,.44,d.k+1);H.schild(0,-216,236,62,[[H.t('klopf1'),2],[H.t('klopf2'),2]],{k:d.k%50,schief:-.012});
  // Schwelle, Sturz, Sodenmauer rechts und links
  for(y=0;y<9;y++)for(x=0;x<2;x++)for(i=-1;i<2;i+=2)sode(i*(66+x*25+(y&1?7:0)),4-y*13,25,12,y*7+x+i+9,.52-(i>0?.09:0)+(hs(y,x,i+4)-.5)*.16,{d:3});
  for(y=-128;y<5;y++)for(x=-46;x<47;x++)H.punkt(x,y,T(E.dunkel,.12+(y>-10?.3:0)+(hs(x>>1,y>>1,4)-.5)*.2,x+90,y+200));
  for(i=0;i<5;i++)br(-36+i*16,3,-36+i*16,-122,16,H.C.holz,.5+hs(i,1,d.k)*.16-(i>3?.05:0),d.k+i+3,{zack:2});br(-43,-100,35,-98,9,H.C.holz,.4,d.k+8,{nagel:[6,22,38,54,70]});br(-43,-24,35,-22,9,H.C.holz,.38,d.k+9,{nagel:[6,22,38,54,70]});
  balken(-52,5,-50,-132,13,.58,d.k+10);balken(53,5,51,-132,13,.46,d.k+11);balken(-66,-130,66,-134,15,.6,d.k+12,{nagel:[12,120]});
  // Klopfer: Ring im Eisen, blank geklopft
  H.klumpen(-6,-74,7,7,H.C.eisen,{v:.5,rau:0});for(i=0;i<TAU;i+=.08)H.kasten(-7+Math.cos(i)*9,-63+Math.sin(i)*10,3,3,H.C.bronze[i>3?6:4]);H.klumpen(-6,-51,4,3,H.C.bronze,{v:.8,rau:0});
  // vier Finger um die Türkante
  for(i=0;i<4;i++)finger(43,-79+i*7,30,-78+i*7,6,i+3);H.seil(-24,-101,-15,-88,3,2);H.seil(4,-101,-4,-88,3,2);
  br(-26,-90,14,-91,15,H.C.bleich,.74,4,{zack:2});H.wort(H.t('stoer'),-6,-96,1,E.rot[1]);
  br(66,-110,80,-111,4,H.C.eisen,.5,2);laterne(80,-103,1);
  // Fußmatte aus Moos, davor Holzschuhe, ordentlich, zwei verschiedene Jahrhunderte
  for(i=0;i<70;i++)H.punkt(-32+hs(i,1,6)*64,6+hs(i,2,6)*7,FA.gras[2+(i%4)]);H.klumpen(-74,2,9,5,H.C.holz,{v:.7,rau:.05});H.klumpen(-76,-1,4,2,E.dunkel,{rau:0});H.klumpen(-90,4,9,5,E.haut,{v:.6,rau:.1});H.klumpen(-92,1,4,2,E.dunkel,{rau:0})},
 // Fundregal, sortiert nach Jahrhundert
 regal:function(d){var i,x;for(i=0;i<9;i++)br(-116+i*29,0,-116+i*29,-140,29,H.C.holz,.26+hs(i,1,d.k)*.08,d.k+i);balken(-128,4,-127,-150,12,.56,d.k+10);balken(128,4,127,-150,12,.44,d.k+11);
  [-94,-44,2].forEach(function(y,i){br(-130,y,130,y+(i===1?2:0),11,H.C.holz,.62,d.k+20+i,{nagel:[10,248]});br(-126,y+7,126,y+7,4,H.C.holz,.16,d.k+30+i)});[-62,0,62].forEach(function(x,i){br(x,-3,x,-140,6,H.C.holz,.5,d.k+40+i)});
  H.schild(0,-186,180,32,[[H.t('regal'),2]],{k:d.k%40,schief:.012});
  ['jahr1','jahr2','jahr3','jahr4'].forEach(function(t,i){var x=-94+i*62.5;br(x-26,-92,x+26,-92,12,H.C.bleich,.74,i,{zack:2});H.wort(H.t(t),x,-99,1,i<3?H.C.holz[0]:E.rot[1])});
  // Bronze: Schwert, Spirale. Könige: Krone, Becher. Cäsar: Lorbeer, Münzen. Freitag: Hut, Pausenbrot
  br(-112,-103,-78,-129,6,H.C.bronze,.7,1,{rund:1});br(-114,-110,-105,-99,4,H.C.bronze,.5,2);for(i=0;i<16;i+=.12)H.punkt(-84+Math.cos(i)*i*.5,-108+Math.sin(i)*i*.45,H.C.bronze[5]);
  H.kasten(-46,-113,28,12,H.C.bronze[5]);H.kasten(-46,-104,28,3,H.C.bronze[3]);for(i=0;i<4;i++){for(x=0;x<8;x++)H.kasten(-46+i*7+x/2,-113-x,7-x,1,H.C.bronze[x>5?7:5]);H.kasten(-43+i*7,-109,2,2,E.rot[3])}
  for(i=.7;i<TAU+.2-.4;i+=.24){H.klumpen(30+Math.cos(i-1.6)*15,-114+Math.sin(i-1.6)*12,4,2.6,FA.gras,{v:.66,k:i*9|0,rau:.1})}
  H.klumpen(92,-106,17,4,H.C.leder,{v:.5,rau:.04});H.klumpen(92,-113,10,9,H.C.leder,{v:.6,rau:.04,unten:-107});H.kasten(83,-110,19,3,E.rot[2]);for(i=0;i<3;i++)H.kasten(105+i*3,-111-i*3,1,3,E.wolle[3]);
  // untere Reihe: vier Paar Schuhe, und einer sitzt noch drin
  [[-94,E.haut],[-32,H.C.leder],[30,H.C.leder],[92,H.C.holz]].forEach(function(q,i){for(var j=0;j<2;j++){x=q[0]-13+j*24;if(i===2&&j)continue;H.klumpen(x,-53,10,5,q[1],{v:.58,rau:.05,k:i+j});if(i===1)br(x+6,-54,x+14,-59,4,q[1],.6,3);if(i===2)for(var a=0;a<3;a++)H.kasten(x-6+a*5,-62+a,2,8,q[1][4]);H.klumpen(x-3,-56,5,2,E.dunkel,{rau:0})}});
  H.kasten(39,-60,2,11,H.C.knochen[5]);H.kasten(43,-61,2,12,H.C.knochen[4]);H.klumpen(42,-52,7,3,H.C.knochen,{v:.7});
  // ganz unten: Krüge, ein Rad, Kiste „behalten wir“
  H.klumpen(-100,-14,12,14,H.C.leder,{v:.6,rau:.04});H.kasten(-106,-31,12,5,H.C.leder[4]);H.klumpen(-74,-10,8,10,H.C.leder,{v:.5,rau:.04});for(i=0;i<TAU;i+=.05){H.kasten(-31+Math.cos(i)*17,-20+Math.sin(i)*17,3,3,E.nass[i>3?6:4]);}for(i=0;i<3;i++)br(-30+Math.cos(i*1.05)*15,-19+Math.sin(i*1.05)*15,-30-Math.cos(i*1.05)*15,-19-Math.sin(i*1.05)*15,3,E.nass,.7,i);
  br(8,-10,54,-10,20,H.C.holz,.6,60,{nagel:[4,42]});br(8,-23,54,-25,7,H.C.holz,.72,61);H.wort(H.t('kiste'),31,-16,1,H.C.holz[0]);H.klumpen(96,-12,15,12,H.C.seil,{v:.58,rau:.08});H.seil(88,-24,104,-24,2,3)},
 // Kate aus Soden: warm, weil Opa brennt
 kate:function(d,b){var f=H.FASSUNG[S.fn],x,y,i;for(y=0;y<8;y++)for(x=0;x<9;x++)sode(-94+x*23.5+(y&1?8:-3),4-y*12.4,24.5,12,y*11+x+d.k,.6-x*.024+(hs(y,x,d.k)-.5)*.2,{d:2});
  for(y=-76;y<4;y++)for(x=22;x<66;x++)H.punkt(x,y,T(E.dunkel,.16+(y>-12?.24:0)+(hs(x>>1,y>>1,3)-.5)*.2+(x>50&&y>-40?.2:0),x,y+90));balken(19,5,19,-80,8,.56,1);balken(69,5,69,-80,8,.44,2);balken(12,-80,76,-82,9,.6,3);
  // drinnen glimmt der Herd
  for(i=0;i<60;i++)H.punkt(40+hs(i,1,8)*18,-6-hs(i,2,8)*hs(i,3,8)*16,E.gelb[i%4]);
  H.kasten(-66,-66,42,30,E.gelb[1]);H.kasten(-63,-63,36,24,E.gelb[2]);H.kasten(-58,-58,18,14,E.gelb[3]);br(-70,-68,-20,-68,6,f.holz,.6,5);br(-70,-34,-18,-34,7,f.holz,.66,6);br(-45,-66,-45,-36,4,f.holz,.4,7);br(-66,-51,-24,-51,3,f.holz,.4,8);
  H.dach(0,-166,264,84,f.dach,d.k,{oben:150,lage:13});for(i=0;i<9;i++){y=-96-hs(i,5,d.k)*56;x=(hs(i,4,d.k)-.5)*(150+(y+166)*.8);if(!b.schnee)H.klumpen(x,y,8+hs(i,6,d.k)*7,4+hs(i,7,d.k)*3,FA.gras,{v:.5,k:i,rau:.8})}
  H.kasten(-52,-184,20,24,E.dunkel[3]);for(i=0;i<3;i++)sode(-42,-162-i*8,26,8,i+4,.5,{d:2});H.schild(2,-142,166,44,[[H.t('kate1'),2],[H.t('kate2'),1]],{k:d.k%30,r:H.C.bleich,schief:.015});
  // Eimer mit Asche an der Tür, Etikett dran
  for(y=0;y<20;y++)for(x=-10-y*.12;x<10+y*.12;x++)H.punkt(96+x,3-y,T(y%14<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));H.klumpen(96,-18,11,4,E.ton,{v:.7,rau:.3});H.seil(100,-12,112,-8,2,2);br(106,-6,132,-4,12,H.C.bleich,.76,3,{zack:2});H.wort(H.t('asche'),119,-12,1,H.C.holz[0])},
 // drei Sodentürme, der große hat eine Einlage
 tuerme:function(d){turm(104,-4,50,9,d.k+400,.5);turm(-86,0,56,11,d.k,.56);
  // Stiefel ragt seitlich heraus
  br(-54,-78,-32,-84,13,H.C.leder,.5,1,{rund:1});br(-34,-91,-30,-68,9,H.C.leder,.6,2,{rund:1});H.kasten(-35,-68,11,3,H.C.leder[0]);
  turm(28,8,42,7,d.k+200,.6);br(-128,6,-127,-40,6,H.C.holz,.56,3);H.schild(-112,-62,106,32,[[H.t('turm1'),1],[H.t('turm2'),1]],{k:7,r:H.C.bleich,schief:-.03});for(var i=0;i<6;i++)sode(76+i*17,10+hs(i,1,d.k)*5,19,8,i+d.k,.6)},
 // Moorkiefer oben auf der Kante: hält sich an allem fest, auch an einem Stiefel
 kiefer:function(d,b){var o=Math.round(kante(d.x))-d.y,i,x,y,k=d.k;
  [[-66,70],[-38,110],[-10,150],[16,96],[40,128],[70,60]].forEach(function(p,i){var ax=(i-2.5)*5,ay=o+2,L=[[ax,ay],[p[0]*.7,o+14],[p[0],o+p[1]*.55],[p[0]+(hs(i,1,k)-.5)*26,o+p[1]]];for(var j=0;j<3;j++)br(L[j][0],L[j][1],L[j+1][0],L[j+1][1],9-j*2.6,H.C.rinde,.56-i*.02,k+i*3+j,{rund:1})});
  br(0,o+8,-10,o-34,19,H.C.rinde,.52,k+30,{rund:1});br(-10,o-30,12,o-66,15,H.C.rinde,.54,k+31,{rund:1});br(-8,o-32,-46,o-54,8,H.C.rinde,.5,k+32,{rund:1});br(10,o-56,48,o-70,7,H.C.rinde,.5,k+33,{rund:1});
  [[-54,-58,40,13],[14,-80,46,14],[58,-70,32,11],[-16,-70,34,12]].forEach(function(p,n){for(i=0;i<170;i++){var a=hs(i,n,k)*TAU,q=Math.sqrt(hs(i,n+5,k));x=p[0]+Math.cos(a)*q*p[2];y=o+p[1]+Math.sin(a)*q*p[3];br(x-3,y+2,x+3+hs(i,2,k)*4,y-3-hs(i,3,k)*4,2.4,E.nadel,.72-(y-o-p[1])/p[3]*.24-(x/300),i)}});
  // der Stiefel in der längsten Wurzel
  y=o+146;H.kasten(-16,y,11,20,H.C.leder[4]);H.kasten(-16,y,3,20,H.C.leder[5]);H.kasten(-16,y+18,20,7,H.C.leder[3]);H.kasten(-16,y+25,20,2,H.C.leder[0]);br(-22,y+8,0,y+5,5,H.C.rinde,.6,3,{rund:1});br(-20,y+14,-2,y+15,4,H.C.rinde,.5,4,{rund:1});
  balken(54,4,54,-46,7,.5,k+40);H.schild(54,-68,96,32,[[H.t('kiefer1'),1],[H.t('kiefer2'),1]],{k:9,r:H.C.bleich,schief:.03})},
 // Torfkarre von der Weltkarte: hohes Rad, Lattenkasten, beladen
 karre:function(d){var i;for(i=0;i<5;i++)sode(-34+i*17,-46-hs(i,1,d.k)*3,20,11,d.k+i,.6-i*.03);for(i=0;i<4;i++)sode(-26+i*18,-57-hs(i,2,d.k)*3,20,11,d.k+i+9,.62-i*.03);sode(-10,-68,21,11,d.k+20,.64);sode(12,-69,21,11,d.k+21,.58);
  for(i=0;i<4;i++)br(-50+i*1.6,-50+i*9,48-i*2,-50+i*9,7,H.C.holz,.62-i*.05,d.k+i,{zack:2});[-44,0,42].forEach(function(x,i){br(x,-58,x*.95,-14,6,H.C.holz,.5,i,{nagel:[5,34]})});br(44,-24,92,-34,5,H.C.holz,.62,8,{rund:1});br(40,-18,90,-24,5,H.C.holz,.5,9,{rund:1});br(34,-16,36,3,6,H.C.holz,.5,10);
  for(i=0;i<TAU;i+=.045)for(var r=18;r<23;r++)H.punkt(-30+Math.cos(i)*r,-19+Math.sin(i)*r,T(H.C.holz,.56-Math.cos(i)*.12-Math.sin(i)*.22-(r>21?.2:0),i*20,r));for(i=0;i<4;i++)br(-30+Math.cos(i*.785)*18,-19+Math.sin(i*.785)*18,-30-Math.cos(i*.785)*18,-19-Math.sin(i*.785)*18,3.4,H.C.holz,.62,i);H.klumpen(-30,-19,5,5,H.C.eisen,{v:.6,rau:0});
  H.schild(18,-36,88,28,[[H.t('karre1'),1],[H.t('karre2'),1]],{k:6,r:H.C.bleich,schief:-.02})},
 // Sortiertisch: der ganze Beruf in drei Kisten
 tisch:function(d){var i,k;balken(-60,2,-56,-40,10,.4,d.k);balken(60,2,56,-40,10,.34,d.k+1);br(-56,-12,56,-14,8,H.C.holz,.34,d.k+2);for(i=0;i<3;i++)br(-72,-52+i*8,70,-52+i*8,9,H.C.holz,.66-i*.03,d.k+4+i,{zack:3,nagel:[8,132]});br(-72,-33,70,-33,9,H.C.holz,.42,d.k+9,{zack:3});
  [['sort1',-47],['sort2',0],['sort3',46]].forEach(function(q,k){var x=q[1];H.kasten(x-19,-72,38,16,E.dunkel[2]);if(k!==1)for(i=0;i<3;i++)sode(x-10+i*10,-68-(i&1)*7,15,8,i+k*9,.62);if(k)for(i=0;i<(k>1?2:3);i++)br(x-11+i*10,-66,x-9+i*10,-79-i*2,5,E.haut,.62,i+k,{rund:1});br(x-21,-61,x+21,-61,15,H.C.holz,.62,k+20,{zack:2});H.wort(H.t(q[0]),x,-69,1,H.C.holz[0])});
  // Messer, Pinsel, Lupe aus Bergkristall, eine Träne trockengewischt
  br(-60,-46,-44,-45,3,H.C.eisen,.7,1,{spitz:4});br(-67,-46,-60,-46,4,H.C.holz,.4,2);br(8,-45,24,-47,3,H.C.holz,.7,3);H.kasten(24,-49,6,5,E.wolle[2]);
  for(i=0;i<9;i++)sode(-52+hs(i,1,8)*104,6+hs(i,2,8)*7,11+hs(i,3,8)*7,6,i,.56,{d:2});balken(74,3,73,-112,8,.5,d.k+12);br(74,-108,52,-110,5,H.C.holz,.6,2,{rund:1});laterne(53,-101,1)},
 // Trockengestell: in der mittleren Etage liegt einer länglich
 geruest:function(d){var i,l;[-44,44].forEach(function(x,i){balken(x-2,3,x,-112,8,.54-i*.1,d.k+i)});for(l=0;l<3;l++){br(-52,-18-l*32,52,-18-l*32,6,H.C.holz,.6,d.k+l+3);if(l!==1)for(i=0;i<5;i++)sode(-36+i*18,-21-l*32,17,10,d.k+l*9+i,.62-i*.03)}
  // zugedeckt, mit Zipfelmütze
  br(-38,-58,34,-58,13,H.C.seil,.62,4,{rund:1});for(i=0;i<7;i++)H.kasten(-26+i*9,-64,2,12,i&1?E.rot[2]:H.C.seil[2]);H.klumpen(38,-58,6,7,E.rot,{v:.6,rau:.05});br(40,-62,50,-50,5,E.rot,.5,5);wolleH(50,-47);for(i=0;i<2;i++)br(-38,-60+i*5,-44,-61+i*6,4,E.haut,.6,i);
  H.dach(0,-136,126,22,H.FASSUNG[S.fn].dach,d.k,{oben:100,lage:11});H.schild(0,-46,136,28,[[H.t('bett1'),1],[H.t('bett2'),1]],{k:5,r:H.C.bleich,schief:.02})},
 // Baumsarg, offen, leer, noch nass
 sarg:function(d){var x,y,i;for(y=-30;y<4;y++){var u=(y+13)/17;for(x=-74;x<=60;x++){if(Math.abs(u)>1||x>60-u*u*8||x<-74+u*u*8)continue;H.punkt(x,y,T(E.nass,.62-u*.34+(rau((x+90)/22,(y+40)/2,d.k)-.5)*.4,x+99,y+99))}}
  for(y=-31;y<-14;y++)for(x=-64;x<=50;x++){var a=(x+7)/57,c=(y+23)/8;if(a*a*a*a+c*c<1)H.punkt(x,y,T(E.dunkel,.3+c*.24+(x>30?.15:0),x+99,y+99))}for(x=-66;x<54;x++)H.punkt(x,-31+(Math.abs(x+6)>50?2:0),E.nass[6]);
  // Kissen mit Delle, Decke zurückgeschlagen
  H.klumpen(-44,-24,13,6,H.C.seil,{v:.8,rau:.05});H.klumpen(-42,-26,6,3,H.C.seil,{v:.36,rau:0});br(2,-24,34,-22,12,FA.gras,.5,3,{zack:4});br(30,-20,44,-6,11,FA.gras,.6,4,{zack:5});
  // Deckel lehnt dahinter, Kratzer auf der Innenseite
  br(66,2,84,-64,24,E.nass,.66,d.k,{rund:1});for(i=0;i<4;i++)H.seil(69+i*4,-46-i*2,66+i*4,-22-i,0,1,H.C.holz.slice(3));br(-68,2,-68,-46,5,H.C.holz,.56,2);H.schild(-62,-66,84,30,[[H.t('sarg1'),1],[H.t('sarg2'),1]],{k:4,r:H.C.bleich,schief:-.03});for(i=0;i<5;i++)H.klumpen(18+i*9,4+(i&1)*3,7-i,2.4,E.wasser,{v:.5,k:i,rau:.5})},
 // Spatenständer: Torfspaten mit Flügel, der mittlere mit vielen Kerben
 spaten:function(d){var i,j;balken(-72,4,-70,-76,9,.54,d.k);balken(72,4,70,-76,9,.44,d.k+1);br(-80,-60,80,-61,9,H.C.holz,.6,d.k+2,{nagel:[9,150]});
  [-50,-20,14,46].forEach(function(x,i){var o=-92-(i===2?14:hs(i,1,d.k)*8);br(x,-18,x+1,o,i===2?7:5,H.C.holz,.68,d.k+i+5,{rund:1});br(x-9,o,x+10,o-1,5,H.C.holz,.6,i,{rund:1});br(x,-22,x,3,13,H.C.eisen,.56,i+3,{zack:1});H.kasten(x+6,-21,9,3,H.C.eisen[5]);H.kasten(x+13,-21,2,16,H.C.eisen[4]);H.kasten(x-6,1,13,2,H.C.eisen[7])});
  for(j=0;j<13;j++){H.kasten(11,-100+j*5,4,1,H.C.holz[1]);H.punkt(15,-99+j*5,H.C.holz[8])}H.schild(-4,-50,120,30,[[H.t('kerbe1'),1],[H.t('kerbe2'),1]],{k:8,r:H.C.bleich,schief:.02});sode(-34,8,20,9,1,.6);sode(34,9,20,9,2,.52)},
 // Abholung: Bank, ein gut verschnürtes Paket mit Anhänger
 abholung:function(d){var i;br(-62,-20,62,-21,11,H.C.holz,.64,d.k,{nagel:[8,114]});br(-58,-12,58,-12,5,H.C.holz,.3,d.k+1);balken(-50,4,-48,-16,9,.5,2);balken(50,4,48,-16,9,.42,3);
  br(-48,-33,38,-34,19,H.C.leder,.62,d.k+3,{rund:1});H.klumpen(42,-34,9,9,H.C.leder,{v:.56,rau:.04});[-34,-10,16,30].forEach(function(x){H.seil(x,-43,x+1,-25,0,3)});H.seil(-48,-33,-60,-24,3,2);
  br(6,-44,4,-54,2,H.C.seil,.6,1);br(-20,-60,26,-62,14,H.C.bleich,.78,3,{zack:2});H.wort(H.t('paket'),3,-68,1,E.rot[1]);
  balken(-58,-16,-58,-92,7,.5,4);balken(58,-16,58,-90,7,.44,5);H.schild(0,-106,132,32,[[H.t('abhol1'),1],[H.t('abhol2'),1]],{k:3,schief:-.015});
  // Blumen, verwelkt
  for(i=0;i<5;i++){br(-40+i*2,3,-46+i*5,-9-i%2*3,2,FA.gras,.4,i);H.klumpen(-46+i*5,-10-i%2*3,3,3,E.heide,{v:.5,k:i})}},
 // Mooreiche: schwarz, hart, beleidigt
 eiche:function(d){var i,k=d.k;for(i=0;i<6;i++)br((i-2.5)*9,-10,(i-2.5)*22,4+(i&1)*3,10,E.nass,.56-i*.02,k+i,{rund:1});br(2,4,-4,-54,38,E.nass,.62,k+9,{rund:1,zack:12});br(-10,-46,-46,-74,11,E.nass,.6,k+10,{rund:1,zack:4});br(6,-50,34,-88,13,E.nass,.54,k+11,{rund:1,zack:4});br(30,-82,52,-84,6,E.nass,.56,k+12,{rund:1,zack:3});br(-34,-66,-42,-88,6,E.nass,.6,k+13,{rund:1,zack:3});
  H.klumpen(-8,-34,6,8,E.dunkel,{v:.3,rau:.2});for(i=0;i<26;i++)H.klumpen(-16+hs(i,1,k)*34,-2-hs(i,2,k)*hs(i,3,k)*30,4,2.4,FA.gras,{v:.6,k:i,rau:.5});H.schild(2,-22,104,28,[[H.t('eiche1'),1],[H.t('eiche2'),1]],{k:2,r:H.C.bleich,schief:.03})},
 birke:function(d,b){var h=120+hs(d.k,1,1)*90,n=(hs(d.k,2,1)-.5)*40,i,x,y,k=d.k,r=E.birke;for(i=0;i<2;i++){var nx=n+(i?34:-16),hh=h*(i?.72:1);br(i*7,2,nx*.4+i*7,-hh*.55,i?7:10,r,.7,k+i,{rund:1});br(nx*.4+i*7,-hh*.53,nx,-hh,i?5:7,r,.7,k+i+2,{rund:1});for(var j=0;j<14;j++){y=hh*(.04+j/15);x=y<hh*.55?i*7+(nx*.4)*y/hh/.55:nx*.4+i*7+(nx*.6-i*7)*(y/hh-.55)/.45;H.kasten(x-4+hs(j,i,k)*4,-y,3+hs(j,i,k+1)*4,1+(j&1),E.dunkel[3])}
   if(S.fn!=='kalt'||j)for(j=0;j<7;j++){x=nx+(hs(j,3,k+i)-.5)*70;y=-hh*(.62+hs(j,4,k+i)*.4);br(nx*.8,-hh*.8,x,y,2.4,r,.4,j);for(var q=0;q<(S.fn==='kalt'?5:34);q++){var a=hs(q,j,k+7)*TAU,w=Math.sqrt(hs(q,j,k+8));H.klumpen(x+Math.cos(a)*w*19,y+Math.sin(a)*w*12+w*w*8,3.4,2.2,S.fn==='trocken'?E.gelb.slice(0,3).concat(E.blatt[4]):E.blatt,{k:q,v:.62-Math.sin(a)*w*.24-Math.cos(a)*w*.14,rau:.3})}}}},
 stumpf:function(d){var i,k=d.k;for(i=0;i<6;i++)br((i-2.5)*6,-12,(i-2.5)*20,3+(i&1)*4,8,E.nass,.6,k+i,{rund:1});br(0,3,(hs(k,1,1)-.5)*16,-44-hs(k,2,1)*50,24,E.nass,.62,k+7,{rund:1,zack:16});br(4,-28,30,-54,7,E.nass,.56,k+8,{rund:1,zack:4});for(i=0;i<20;i++)H.klumpen(-26+hs(i,3,k)*56,2-hs(i,4,k)*14,5,2.6,i%4?FA.gras:E.rotmoos,{v:.6,k:i,rau:.5})},
 klein:function(d){turm(0,4,34+hs(d.k,1,3)*8,6+(d.k%3),d.k,.56)},
 // junge Kiefer, krumm
 jung:function(d){var k=d.k,h=74+hs(k,1,1)*50,l,i;br(0,2,8,-h*.5,8,H.C.rinde,.5,k,{rund:1});br(8,-h*.48,-2,-h,6,H.C.rinde,.5,k+1,{rund:1});for(l=0;l<4;l++)for(i=0;i<90;i++){var a=hs(i,l,k)*TAU,q=Math.sqrt(hs(i,l+5,k)),w=34-l*6,x=(l&1?10:-8)+Math.cos(a)*q*w,y=-h*(.42+l*.2)+Math.sin(a)*q*11;br(x-2,y+2,x+3,y-4,2.2,E.nadel,.72-Math.sin(a)*q*.24-x/200,i)}}};
function wolleH(x,y){H.klumpen(x,y,3.4,3.4,E.wolle,{v:.75,rau:.2})}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 hand:[272,352,130,110,function(){H.klumpen(-22,-74,13,14,E.dunkel,{v:.3,rau:.3});br(-24,-74,6,-70,14,H.C.seil,.5,3,{rund:1,zack:3});for(var i=0;i<4;i++)H.kasten(-14+i*5,-79,1,15,H.C.seil[1]);br(2,-70,18,-68,10,E.haut,.62,1,{rund:1});H.klumpen(22,-67,8,8,E.haut,{v:.6,rau:.05});for(i=0;i<4;i++)finger(27,-72+i*4.6,41-Math.abs(i-1)*2,-70+i*5.2,5,i);br(20,-73,29,-82,5,E.haut,.66,5,{rund:1});H.klumpen(16,-69,1.6,4,H.C.bronze,{v:.8,rau:0});
  br(2,2,2,-30,6,H.C.holz,.5,4);H.schild(2,-48,112,30,[[H.t('hand1'),1],[H.t('hand2'),1]],{k:3,r:H.C.bleich,schief:.02})},1],
 abort:[118,366,110,150,function(){var i;for(i=0;i<5;i++)br(-28+i*14,2,-28+i*14,-96,14,H.C.holz,.44+hs(i,1,3)*.2,i,{zack:2});br(-34,3,-34,-98,7,H.C.holz,.6,8);br(34,3,34,-98,7,H.C.holz,.44,9);for(i=0;i<TAU;i+=.1)for(var r=0;r<7;r++)if(Math.cos(i)*r<2.4||r>5)H.punkt(Math.cos(i)*r,-78+Math.sin(i)*r,E.dunkel[1]);H.dach(0,-126,92,30,H.C.stroh,7,{oben:54,lage:10});H.schild(0,-62,78,30,[[H.t('abort1'),1],[H.t('abort2'),1]],{k:5,r:H.C.bleich,schief:-.03});H.kasten(-3,-24,14,6,E.dunkel[1]);H.klumpen(20,2,14,5,E.wasser,{v:.4,rau:.2});H.klumpen(24,0,3,2,E.wasser,{v:.9,rau:0})},1],
 zopf:[818,350,90,150,function(){var i;H.klumpen(0,-124,8,7,E.dunkel,{v:.3,rau:.3});for(i=0;i<11;i++){H.klumpen(-2.4,-120+i*6,4.4,4.2,E.rot.slice(0,3).concat(H.C.leder[4]),{v:.62,rau:.05,k:i});H.klumpen(2.4,-117+i*6,4.4,4.2,E.rot.slice(0,3).concat(H.C.leder[4]),{v:.5,rau:.05,k:i+3})}H.kasten(-6,-54,12,4,E.schnee[4]);H.kasten(-9,-51,5,6,E.schnee[3]);H.kasten(5,-51,5,6,E.schnee[3]);br(0,-50,-2,-42,5,H.C.leder,.6,3,{zack:4});br(-24,2,-24,-22,5,H.C.holz,.5,1);H.schild(-2,-36,84,28,[[H.t('zopf1'),1],[H.t('zopf2'),1]],{k:6,r:H.C.bleich})},1],
 rad:[1184,350,90,120,function(){var i,r;for(i=Math.PI*.9;i<TAU*1.05;i+=.02)for(r=25;r<31;r++)H.punkt(Math.cos(i)*r,-58+Math.sin(i)*r,T(E.nass,.7-Math.cos(i)*.1-Math.sin(i)*.24-(r>29?.2:0),i*30,r));for(i=0;i<5;i++)br(0,-60,Math.cos(Math.PI+i*.78)*26,-58+Math.sin(Math.PI+i*.78)*26,4,E.nass,.66,i,{rund:1});H.klumpen(0,-59,7,6,H.C.bronze,{v:.6,rau:.05,unten:-55});H.klumpen(0,-50,32,6,E.sode,{v:.42,rau:.3});br(0,2,0,-24,5,H.C.holz,.5,2);H.schild(0,-40,76,28,[[H.t('rad1'),1],[H.t('rad2'),1]],{k:8,r:H.C.bleich})},1],
 brett:[1512,356,60,40,function(){H.klumpen(0,-14,8,9,H.C.bronze,{v:.55,rau:.05});H.kasten(-10,-10,20,3,H.C.bronze[5]);H.kasten(-1,-24,3,10,E.rot[2]);H.klumpen(0,-3,20,6,E.sode,{v:.44,rau:.3})}],
 domino:[1010,1296,240,40,function(){for(var i=0;i<11;i++){var x=-86+i*13,n=i<2?7-i*3:0;br(x,-1,x+n,-20,8,E.sode,.62-(i%3)*.05,i)}br(70,2,70,-16,4,H.C.holz,.5,1);H.schild(76,-38,106,28,[[H.t('domino1'),1],[H.t('domino2'),1]],{k:4,r:H.C.bleich,schief:.03})}],
 kuchen:[1130,1140,80,46,function(){br(-20,-2,20,-2,4,H.C.knochen,.7,1);sode(-2,-4,25,11,3,.42,{d:6});H.klumpen(8,-16,3,3,E.rot,{v:.7,rau:0});H.klumpen(-6,-17,5,2,E.wolle,{v:.8});br(18,-6,30,-16,2,H.C.eisen,.7,2);br(-26,2,-26,-14,4,H.C.holz,.5,3);H.schild(-14,-40,84,28,[[H.t('kuchen1'),1],[H.t('kuchen2'),1]],{k:4,r:H.C.bleich})}],
 tee:[1880,1246,110,80,function(){for(var y=0;y<40;y++){var w=17+Math.sin(y/40*3.14)*4;for(var x=-w;x<w;x++)H.punkt(x,-y,T(y%28>5&&y%28<10?H.C.eisen:H.C.holz,.58-x/w*.24-((x+40|0)%8===0?.14:0),x+40,y))}for(y=-4;y<=4;y++)for(x=-16;x<16;x++)if(x*x/256+y*y/16<1)H.punkt(x,-40+y,E.haut[y<0?1:3]);H.seil(10,-41,20,-30,3,2);br(17,-26,26,-24,9,H.C.bleich,.8,3);br(30,2,30,-46,4,H.C.holz,.5,1);H.schild(10,-68,122,28,[[H.t('tee1'),1],[H.t('tee2'),1]],{k:4,r:H.C.bleich})}],
 zurueck:[560,790,60,40,function(){H.klumpen(0,1,18,6,E.nass,{v:.3,rau:.2});H.kasten(-7,-22,12,22,H.C.leder[4]);H.kasten(-7,-22,3,22,H.C.leder[5]);H.kasten(-7,-23,12,3,H.C.leder[2]);br(15,2,15,-14,3,H.C.holz,.5,1);H.schild(12,-36,56,26,[[H.t('links1'),1],[H.t('links2'),1]],{k:2,r:H.C.bleich,schief:.04})}],
 handspaten:[1330,726,50,66,function(){br(0,2,3,-52,5,H.C.holz,.68,1,{rund:1});br(-7,-53,13,-54,5,H.C.holz,.6,2,{rund:1});H.klumpen(0,2,11,4,E.sode,{v:.5});H.klumpen(8,-55,5,5,H.C.leder,{v:.6,rau:.05});for(var i=0;i<4;i++)H.kasten(4+i*3,-58,2,7,H.C.leder[4+(i&1)]);br(11,-50,15,-44,5,H.C.leder,.5,3)}],
 helmblume:[1600,620,40,40,function(){H.klumpen(0,-7,12,9,H.C.eisen,{v:.55,rau:.04});H.kasten(-13,-9,26,3,H.C.eisen[5]);for(var i=0;i<6;i++){br(-7+i*3,-10,-12+i*5,-22-(i&1)*5,1.6,FA.gras,.6,i);wolleH(-12+i*5,-24-(i&1)*5)}}],
 strauss:[1800,1090,70,50,function(){var i;for(i=0;i<7;i++){br(-8+i,0,-20+i*5,-15-(i&1)*4,2,FA.gras,.5,i);H.klumpen(-20+i*5,-17-(i&1)*4,4,4,i%2?E.heide:E.rot,{v:.66,k:i})}H.kasten(-10,-5,10,4,E.wolle[2]);br(20,2,20,-14,3,H.C.holz,.5,1);H.schild(18,-36,58,26,[[H.t('strauss1'),1],[H.t('strauss2'),1]],{k:6,r:H.C.bleich})}],
 buch:[720,1262,70,30,function(){br(-22,-5,0,-3,15,H.C.knochen,.8,1);br(0,-3,22,-5,15,H.C.knochen,.7,2);H.kasten(-1,-11,2,15,H.C.knochen[2]);for(var i=0;i<4;i++){H.kasten(-18,-9+i*3,13-i%2*3,1,H.C.holz[2]);H.kasten(5,-9+i*3,14-i%3*3,1,i===2?E.rot[2]:H.C.holz[2])}H.kasten(6,-3,14,1,H.C.holz[1]);H.schild(0,-26,96,13,[[H.t('buch'),1]],{k:4,r:H.C.bleich})}],
 klammer:[1540,1270,80,50,function(){br(-30,2,-30,-34,4,H.C.holz,.5,1);br(30,2,30,-32,4,H.C.holz,.5,2);H.seil(-30,-32,30,-31,4,2);for(var i=0;i<6;i++){H.kasten(-22+i*8,-33+(i===2||i===3?3:1),2,9,H.C.holz[7]);H.kasten(-19+i*8,-33+(i===2||i===3?3:1),2,9,H.C.holz[5])}H.schild(0,-16,72,13,[[H.t('nase'),1]],{k:3,r:H.C.bleich})}],
 grab:[1880,440,70,70,function(){H.klumpen(0,0,24,8,E.sode,{v:.5});br(0,-2,0,-44,6,H.C.holz,.56,1);br(-13,-33,13,-34,6,H.C.holz,.6,2);H.klumpen(-22,2,8,5,E.sode,{v:.6});H.schild(0,-30,62,26,[[H.t('zweimal1'),1],[H.t('zweimal2'),1]],{k:1,r:H.C.bleich,schief:-.04})}],
 kamm:[1090,1050,40,16,function(){H.kasten(-12,-10,24,4,H.C.knochen[6]);for(var i=0;i<9;i++)if(i!==5)H.kasten(-12+i*3,-7,1,7,H.C.knochen[4]);H.seil(-4,-5,14,0,4,1,E.rot)}],
 guertel:[1260,690,60,16,function(){for(var i=0;i<TAU-.6;i+=.03)H.kasten(Math.cos(i)*18,-7+Math.sin(i)*6,2,4,H.C.leder[i>3?5:3]);H.kasten(14,-9,8,8,H.C.bronze[5]);H.kasten(16,-7,4,4,H.C.leder[1])}],
 messer:[640,690,50,14,function(){br(-18,-3,-4,-5,5,H.C.holz,.5,1,{rund:1});br(-4,-5,18,-8,5,H.C.eisen,.66,2,{spitz:8})}],
 seil:[520,672,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,H.C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3)}],
 laterne:[1660,1190,30,26,function(){laterne(0,-15,0)}],
 pilze:[1860,560,50,20,function(){for(var i=0;i<6;i++){var x=-18+i*7,h=5+(i*5%7);H.kasten(x-1,-h,3,h,H.C.knochen[5]);H.klumpen(x,-h-1,5,3,i%3?H.C.leder:E.rot,{v:.66,rau:.05});H.punkt(x-1,-h-3,E.wolle[4])}}],
 beeren:[250,672,50,34,function(){H.klumpen(0,-8,14,9,H.C.seil,{v:.5,rau:.05});for(var i=0;i<22;i++)H.klumpen(-10+hs(i,1,3)*20,-15-hs(i,2,3)*6,2.4,2.4,E.rot,{v:.75,rau:0,k:i});for(i=0;i<3.14;i+=.06)H.punkt(-Math.cos(i)*13,-12-Math.sin(i)*14,H.C.seil[4])}],
 kissen:[1770,800,60,20,function(){sode(0,0,34,11,4,.6,{d:7});for(var i=0;i<4;i++)H.kasten([-19,15,-16,18][i],[-13,-13,-2,-2][i],4,4,E.rot[3]);H.klumpen(0,-14,8,2.6,E.sode,{v:.3,rau:0})}],
 krug:[1310,1010,40,34,function(){H.klumpen(0,-10,10,11,H.C.leder,{v:.64,rau:.04});H.kasten(-5,-25,10,6,H.C.leder[4]);H.kasten(-6,-26,12,2,H.C.leder[5]);H.kasten(-2,-24,4,2,E.dunkel[1]);H.seil(6,-22,10,-12,2,2,H.C.leder)}],
 wuerfel:[1790,1200,50,14,function(){[[-10,-8],[4,-6]].forEach(function(p){H.kasten(p[0],p[1],9,8,E.haut[4]);H.kasten(p[0],p[1],9,2,E.haut[6]);[[2,4],[6,6],[4,5]].forEach(function(q){H.punkt(p[0]+q[0],p[1]+q[1],H.C.knochen[6])})})}],
 zahnbecher:[700,560,40,20,function(){H.kasten(-6,-13,12,13,H.C.holz[5]);H.kasten(-6,-13,3,13,H.C.holz[7]);H.kasten(-7,-9,14,2,H.C.eisen[4]);H.kasten(-4,-16,9,3,H.C.knochen[6]);for(var i=0;i<4;i++)H.kasten(-4+i*2,-15,1,2,E.rot[2])}],
 floete:[940,700,50,12,function(){br(-18,-3,18,-6,5,H.C.knochen,.7,1,{rund:1});for(var i=0;i<4;i++)H.kasten(-6+i*5,-6-i*.4,2,2,E.dunkel[1])}],
 bohle:[1500,640,90,20,function(){br(-38,-3,38,-6,11,H.C.holz,.5,3,{zack:5,nagel:[8,66]});H.klumpen(12,-8,6,2.4,E.nass,{v:.3,rau:.2})}],
 uhr:[790,1250,40,20,function(){H.klumpen(0,-3,14,5,H.C.stein,{v:.66,rau:.06});br(-1,-4,6,-16,2.4,H.C.bronze,.7,1);for(var i=0;i<5;i++)H.punkt(-9+i*4.4,-4+(i%4?2:0),E.dunkel[1])}]};
// rückt Kleinkram an die nächste trockene Stelle
function trocken(x,y){for(var r=0;r<130;r+=9)for(var i=0;i<(r?12:1);i++){var a=i/12*TAU,u=Math.round(x+Math.cos(a)*r),v=Math.round(y+Math.sin(a)*r*.8);if([[-16,0],[16,0],[0,-6],[0,8]].every(function(d){var m=mat(u+d[0],v+d[1]);return m!==5&&m!==9}))return[u,v]}return null}
function kram(b){szene(b);var L=[],n=0,frei=S.L.concat([{x:806,y:1040,r:46}]);for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1],p;n++;if(!q[5]){if(hs(n,S.s,60)<.22)continue;x+=Math.round((hs(n,S.s,61)-.5)*36);y+=Math.round((hs(n,S.s,62)-.5)*16);if(S.weg&&Math.abs(y-S.weg(x))<34)y+=y<800?-46:46;if(!(p=trocken(x,y)))continue;x=p[0];y=p[1];if(frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue}else if(S.w===4&&x<200)continue;
  (function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>40?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: Soden, Wurzeln und Wollgras am unteren Rand, gleich ins Bild gemalt (so tief läuft niemand). In der Mitte frei für den Karren
 if(S.w!==3)[90,430,700,1390,1690,1980].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*90);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(280,130,140,110,function(){var j,a;if(i%2){br(-70,4,-6,-44,17,E.nass,.42,i,{rund:1,zack:8});br(-20,-32,30,-58,9,E.nass,.4,i+1,{rund:1,zack:5});br(20,4,-10,-28,12,E.nass,.36,i+2,{rund:1})}else turm(0,14,46,5,i+S.s,.36);for(j=0;j<34;j++){var x=-118+j*7,h=18+hs(i,j,3)*28,w=(hs(i,j,4)-.5)*.5;for(a=0;a<h;a++)H.punkt(x+w*a,4-a,FA.gras[Math.min(4,a>>3)]);if(j%4===1)H.klumpen(x+w*h,2-h,4.4,4.2,E.wolle,{v:.66,rau:.3,k:j})}},{schnee:b.schnee?4:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: trockene Soden, höchstens 108 × 74 ──
function torf(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;if(f===2){turm(-17,0,33,6,11,.62);turm(28,4,22,4,37,.58);
   // eine Sandale steckt mit drin. Wird mitgewogen
   br(5,-30,14,-32,4,E.haut,.66,1);H.kasten(12,-36,2,8,E.haut[2]);for(i=0;i<4;i++)sode(-40+i*17,7,17,7,i+60,.6,{d:3})}
  else if(f===1){turm(-10,1,27,3,11,.62);for(i=0;i<4;i++)sode(20+i%2*16,5-(i>>1)*9,18,8,i+60,.58,{d:3});sode(-38,7,17,7,9,.6,{d:3})}
  else{for(i=0;i<44;i++)H.punkt(-36+hs(i,1,4)*70,-4+hs(i,2,4)*11,E.sode[1+i%4]);sode(-16,2,19,8,4,.56,{d:3});br(10,2,24,0,5,E.sode,.5,2,{zack:4})}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ── alle Teile hell und hier abgedunkelt: Das Gerüst legt sonst nachts die Lichter der Nachbarbilder mit auf jedes Bild (siehe gold-wash.js)
function leben(b){szene(b);var L=[];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:true,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0);if(!hell&&b.zeit!=='tag'){g.globalCompositeOperation='source-atop';g.fillStyle=b.zeit==='nacht'?'rgba(10,18,52,.5)':'rgba(96,44,30,.3)';g.fillRect(0,0,br,ho)}}})}
 // Rauch aus der Kate: Opa
 teil(1308,190,46,78,16,76,6,5,0,false,function(i){for(var k=0;k<5;k++){var t=((k+i/6)/5),r=4+t*8;for(var j=0;j<3;j++){var x=Math.sin(t*5+j)*4+t*11+(j-1)*r*.5,y=-4-t*60-(j===1?r*.3:0);for(var Y=-r;Y<r;Y++)for(var X=-r;X<r;X++)if(X*X+Y*Y<r*r*.6&&hs(x+X>>1,y+Y>>1,k*7+j)>t*1.05-.1)H.punkt(x+X,y+Y,E.birke[X+Y<0?3:2])}}});
 // Tropfen von der Hand
 teil(309,292,10,62,5,0,6,7,1.8,false,function(i){if(i)H.kasten(0,i<5?i*i*3:54,i<5?2:1,i<5?4:1,E.wasser[7]);if(i===5){H.kasten(-3,53,2,1,E.wasser[6]);H.kasten(3,53,2,1,E.wasser[6])}});
 // Moospolster im Stich hebt und senkt sich, ein Schilfrohr atmet. Er ist noch da
 var steht=[[POST.turm,320],[POST.glocke,150],[POST.huette,120],[POST.feuer[0],110],[POST.feuer[1],110],[POST.barrikade[0],110],[POST.barrikade[1],110]].map(function(q){return{x:q[0][0],y:q[0][1],mb:170,mh:q[1]}}),p=[[250,540],[480,540],[300,690],[1800,560],[1500,1190],[420,940],[1660,1200],[540,1190],[1840,980],[1130,1380],[500,1380],[1500,1380]].filter(function(p){return[-34,0,34].every(function(d){return mat(p[0]+d,p[1]-8)===5&&mat(p[0]+d,p[1]+8)===5})&&S.L.concat(S.D,steht).every(function(o){return Math.abs(o.x-p[0])>o.mb*.3+34||o.y<p[1]-64||o.y-o.mh>p[1]+10})})[0];
 if(p)teil(p[0],p[1],112,76,50,60,8,4,0,false,function(i){var h=(1-Math.cos(i/8*TAU))*2.6,x,y;for(y=-15;y<=9;y++)for(x=-40;x<=40;x++){var q=x*x/1600+(y+2)*(y+2)/90;if(q<1+(rau(x/6+20,y/3+20,4)-.5)*.5)H.kasten(x,Math.floor(y-Math.max(0,1-q)*h*1.6),1,2,T(q>.8?E.nass:hs(x>>3,y>>2,2)>.6?E.rotmoos:FA.gras,.62-y/40-q*.18+(rau(x/3+20,y/2+20,5)-.5)*.4,x+60,y+60))}br(10,-4-h,12,-38-h,3,H.C.stroh,.7,1);H.kasten(10,-39-h,4,1,E.dunkel[0]);br(-16,-2-h,-16,-20-h,3,H.C.holz,.5,2);H.schild(-8,-36-h,80,14,[[H.t('besetzt'),1]],{k:2,r:H.C.bleich});if(i>4)for(x=0;x<3;x++)H.klumpen(34+x*6,8-x*3-(i-5),1.4+(i-4)*.4,1.4+(i-4)*.3,E.wasser,{v:.8,rau:0,k:x})},1);
 // Wollgras nickt
 var w=[[1960,860],[120,820],[1980,1100],[90,1130],[160,560]].filter(function(p){return mat(p[0],p[1])===2})[0];if(w)teil(w[0],w[1],80,52,40,46,6,4,.5,false,function(i){var n=Math.sin(i/6*TAU);for(var j=0;j<9;j++){var x=-28+j*7,h=22+hs(j,1,5)*16,q=(hs(j,2,5)-.5)*8+n*(3+j%3);for(var a=0;a<h;a++)H.punkt(x+q*a*a/h/h,-a,FA.gras[a<h/2?3:5]);H.klumpen(x+q,-h-1+Math.abs(n),3.6,3.8,E.wolle,{v:.7,rau:.2,k:j})}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'peat-cut',karren:[1000,1185],posten:POST,
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='jung'?5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'peat',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;torf(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ti=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.tor+80,y:278,r:220,farbe:f,kraft:k},{x:1310,y:330,r:260,farbe:f,kraft:k},{x:ti.x+53,y:ti.y-90,r:290,farbe:f,kraft:k}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
