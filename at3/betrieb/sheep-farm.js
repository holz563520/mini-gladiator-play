// WAS DIE DATEI TUT: Kampfbild „Sheep Farm“ (RZ32, RAUBZUG_FAHRPLAN.md): Einer fehlt immer. Heute wissen wir, wer es war. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Hügel, Bodenrechner und Bäume nach cattle-ranch.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Weidehügel und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), darauf Trockenmauer und Bäume aus wenigen vorgezeichneten Stücken.
//  Der Boden ist der Krimi: Schafpfade vom Tor zum Karren; Wolfsspur vom Pferch zum Tatort, von dort Schleifspur und roter Faden zum Schäferkarren. Dort lehnen zwei Stelzen mit geschnitzten Pfoten. Der Topf daneben: Nummer 49.
//  Schafe sieht man nie (Regel 22): nur Wolle, Nummern und Körbe, aus denen es quillt. Drei Fassungen: grün (Eichen, Klee), trocken (Goldgras, Schirmakazien), kalt (Tannen, Reif, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA,KN,HO,EI,LE,BB,GN,TR,KT,HF,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2,PI=Math.PI;
function Z1(a,b){var L=[[H.t(a),1]];if(b)L.push([H.t(b),1]);return L}function B2(k,s){return{r:BB,k:k,schief:s}}
function ro(x,y,k){return rau(x+40,y+40,k)-.5}function zf(a,b,c){return hs(a,b,c)-.5}
function an(h){H=h;C=h.C;KN=C['knochen'];HO=C['holz'];EI=C['eisen'];LE=C['leder'];BB=C['bleich']}
function ka(x,y,b,h,c){H.kasten(x,y,b,h,c)}function kl(x,y,a,b,r,o){H.klumpen(x,y,a,b,r,o)}function pu(x,y,c){H.punkt(x,y,c)}function ta(x,y,b,h,z,o){H.schild(x,y,b,h,z,o)}function du(x,y,f){H.dunkel(x,y,f)}function se(a,b,c,d,h,w){H.seil(a,b,c,d,h,w)}
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('2a0f0a 5c1a0e 96300f d25a18 f49a34 ffd46a'),rauch:F('5d5a58 77736f 918d88 aca8a2 c6c2bb dcd8d0'),
 wolle:F('5e5040 7d6c57 9c8b72 b9a98e d0c2a8 e2d7c1 f0e8d8 fbf6ea'),schwarz:F('0c0b10 16151c 22212a 31303b 45444f 5d5c67'),wolf:F('1b1a1f 2b2a31 403f48 575660 73727b 919098 b2b1b5'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),schlamm:F('17100b 21170f 2e2116 3b2b1d 4a3726 5c4633 75604a'),minze:F('0f3a1c 1a5529 2b7239 45914d 6bb06a'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),grau:F('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
var FASS={
 gruen:{grund:F('3a3216 4c431e 605628 746a33 887d41 9c9152 b0a566 c5ba80'),pfad:F('33210f 46301a 5b4124 705331 866641 9b7a53 af8f68 c3a680'),gras:F('1d3a13 2a4f1b 396425 4b7a30 5f8f3d 77a44e 92ba66'),halm:F('4c5c24 5f702e 74853a 8a9a48 a1af5b bac476'),fern:['7d9fae','5f8792','4b7472'],
  weide:['6aa35e 7db569 92c779 a9d68c','468540 579a4b 6bae58 82c16a','2f6a2b 3e7d36 509144 65a554'],baum:['eiche','eiche','eiche2']},
 trocken:{grund:F('5c4020 71522b 876638 9c7a47 b08e58 c3a26c d3b683 e2ca9d'),pfad:F('4a301c 5f4026 755232 8b6541 a07a53 b48f67 c7a57e d8bb97'),gras:F('62491f 7c602b 957738 ad8d48 c3a45b d5ba70 e6d08d'),halm:F('6b5a26 857032 9e8740 b69e52 ccb468 dfca84'),fern:['c9a078','a97d59','8a6b4a'],
  weide:['c9ad68 d3ba76 dec787 e9d59b','ac8d47 bb9d54 c9ad63 d7bd76','8a7034 9a8040 ab914d bca25d'],baum:['akazie','akazie','akazie2']},
 kalt:{grund:F('2d251f 3e342b 50453a 63574a 766a5b 8a7e6e 9f9383 b5aa9b'),pfad:F('251b16 352922 473931 5b4b41 705f53 867467 9c8b7d b3a496'),gras:F('36443a 47574b 5a6a5c 6d7d6e 819182 97a596 afbaad'),halm:F('5a5a48 6e6e5a 84836e 9a9984 b0ae9a c5c3b1'),fern:['a3b2c4','8595a9','64748a'],
  weide:['9fb3b5 aec0c2 bfced0 d3dee0','7c9493 8da4a2 9fb4b2 b4c6c5','5a7270 6b8381 7e9593 94a9a7'],baum:['tanne','tanne2','tanne','kahl']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'sprung',x:w===4?j(520,8):j(420,14),y:j(596,8),r:54,mb:340,mh:300},
  {typ:'tisch',x:w===4?j(556,6):j(496,8),y:w===3?j(1010,6):j(1066,8),r:50,mb:330,mh:250},
  {typ:'schere',x:j(1238,8),y:j(556,4),r:36,mb:260,mh:290},
  {typ:'farbe',x:j(858,12),y:j(552,8),r:32,mb:260,mh:240},
  {typ:'wasche',x:j(322,10),y:j(934,8),r:46,mb:320,mh:230},
  {typ:'stein',x:j(1716,20),y:j(906,6),r:34,mb:240,mh:220},
  {typ:'verdacht',x:j(1796,6),y:j(1140,6),r:44,mb:320,mh:280}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Mauer und außerhalb der Kampffläche
 var D=[{typ:'zahl',x:180,y:372,mb:320,mh:340},{typ:'schuppen',x:544,y:374,mb:560,mh:430},{typ:'suche',x:866,y:370,mb:250,mh:330},{typ:'tor',x:TOR,y:374,mb:440,mh:470},{typ:'pferch',x:1428,y:374,mb:400,mh:350},{typ:'karren',x:1806,y:374,mb:500,mh:420}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?700:660)+z()*50,n=0;y<(w===3?1180:1370);y+=110+z()*50,n++){var t=z();D.push({typ:n%2?(t<.5?'dorn':t<.75?'fels':'huerden'):'baum',art:AR[(n+i*2+(t*3|0))%AR.length],x:round(n%2?(i?1940+z()*90:44+z()*90):i?2036+z()*60:z()*50-14),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
var TOR=1130;
function fuss(x){return 344+6*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*12}
// Schafpfade: schmal, viele nebeneinander, einer läuft dem anderen nach. VIEH: Tor → Körbe. WOLF: Pferch → Tatort. ZURUECK: Tatort → Schäferkarren
var VIEH=[[TOR,300],[TOR-6,380],[1080,520],[1000,680],[1010,850],[930,1000],[930,1090],[1010,1180]],PFADE=[[[1110,400],[1010,500],[880,640],[860,820],[880,1010]],[[1140,400],[1160,600],[1110,800],[1040,960],[960,1060]],[[560,390],[610,520],[560,700],[640,880],[740,1030]],[[420,620],[560,690],[860,740],[1240,700],[1560,820],[1900,790]],[[240,980],[420,900],[700,940],[1100,1000],[1500,940],[1860,1010]],[[120,1200],[420,1190],[720,1250],[1120,1240],[1560,1180],[1980,1230]]],
 WOLF=[[1392,398],[1350,500],[1318,640],[1330,800],[1390,960],[1452,1150]],ZURUECK=[[1530,1190],[1610,1080],[1640,900],[1600,720],[1590,560],[1680,430]];
function strecke(W,x,y){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}return d}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(min(255,(c&255)*f),min(255,(c>>8&255)*f),min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=floor(v*n+zf(x>>1,y>>1,77)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=floor(cy-ry);y<=cy+ry;y++)for(var x=floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+zf(a>>1,b>>1,k+1)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=floor(x/m),j=floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
function misch(x,y,c,a){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,d=Z[o];Z[o]=pack((d&255)*(1-a)+(c&255)*a,(d>>8&255)*(1-a)+(c>>8&255)*a,(d>>16&255)*(1-a)+(c>>16&255)*a)}
// ── Horizont: Himmel, ferne Berge, drei Weidehügel ──
function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});}
function weide(b){var x,y,s=S.s;
 FA.weide.forEach(function(q,i){var r=F(q),t=new Float32Array(B0);for(x=0;x<B0;x++)t[x]=[186,226,276][i]+sin(x/[210,290,240][i]+s%7+i*2)*[20,17,12][i]+(rau(x/90,i,s+20)-.5)*18;
  for(x=0;x<B0;x++)for(y=max(0,t[x]|0);y<362;y++){var d=y-t[x],v=.7-d/(90+i*30)+(rau(x/(26+i*8),y/7,s+22+i)-.5)*.42+(rau(x/3,y/2,s+26)-.5)*(.16+i*.1)+(d<3?.24:0);P(x,y,T(r,v,x,y))}
  // Hecken und einzelne Bäume auf der Kuppe
  if(i<2)for(var j=0;j<46;j++){x=hs(j,i,s+30)*B0;if(rau(x/140,i,s+31)<.5)continue;var g=(5+hs(j,i,s+32)*8)*(1+i*.6);oval(x,t[min(B0-1,x|0)]-g*.5,g*1.5,g,function(a,c,u,w,e){if(e>.7&&hs(a>>1,c>>1,j)<.4)return;P(a,c,T(TR?E.laubB:KT?E.tanne:E.laubA,.5+i*-.08-u*.2-w*.3+(hs(a>>1,c>>1,j)-.5)*.3,a,c))})}
  // ferne Trockenmauern, eine läuft den Hang hinauf
  if(i){for(x=0;x<B0;x++){y=t[x]+20+i*5;if(abs(x-TOR)<30)continue;for(j=-3;j<4+i;j++)P(x,y+j,T(HF.stein,(j<0?.74:.44)+(hs(x>>2,j>>1,i)-.5)*.4,x,y+j));ton(x,y+5+i,.7)}[330,960,1500].forEach(function(q,n){for(j=0;j<46;j++)for(x=-3;x<4;x++){var X=q+i*170+j*(n%2?.7:-.9)+x;y=t[X|0]+j;if(j<24+i*4)P(X,y,T(HF.stein,(x<0?.7:.4)+(hs(x,j>>2,i)-.5)*.3,X,y))}})}});
 // der Pfad zieht hinter dem Tor über die Weide davon
 for(y=250;y<362;y++){var q=(y-250)/112,m=TOR+sin(q*4.4)*50*(1-q)-60*(1-q)*(1-q),w=3+q*q*92;for(x=floor(m-w);x<m+w;x++)if(abs(x-m)/w<.86+(rau(x/9,y/4,s+40)-.5)*.5)P(x,y,T(FA.pfad,.62-(1-q)*.04+(rau(x/8,y/3,s+41)-.5)*.5,x,y))}}
// Trockenmauer: drei Stücke, einmal gezeichnet, von links nach rechts aneinandergesetzt; dahinter und an den Rändern Bäume
var BAUM={};
function baumbild(art,b){var k=art+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){var v=/2$/.test(art)?17:3;BAEUME[art.replace('2','')](v)},{schnee:art==='eiche'||art==='eiche2'?(b.schnee?5:0):b.schnee?7:KT?4:0})}
function mauerstueck(k,b){return H.zeichnung(312,110,156,92,function(){mauer(-152,152,2,50,k*31);if(k===1)wolle(-40,-66,9,6,3);if(k===2){fetzen(60,-62,C.rot);wolle(-100,-64,7,5,5)}},{schnee:b.schnee?5:0})}
function reihe(g,b){var A=FA.baum,L=[[30,316,0],[356,300,1],[770,304,2],[1290,300,1],[1600,304,0],[2050,318,2]],i,x;L.forEach(function(p){if(S.w===1&&p[1]<302)return;var B=baumbild(A[(p[2]+S.s)%A.length],b),q=p[2]===1&&!TR?.72:.86,x=p[0]+zf(p[0],S.s,3)*30;g.save();g.translate(round(x),p[1]);g.scale(q,q);H.schatten(g,B,0,0,null,.2);g.drawImage(B.c,-B.ax,-B.ay);g.restore()});
 var Q=[0,1,2].map(function(k){return mauerstueck(k,b)});for(i=0;i<7;i++){x=100+i*300;var B=Q[(i+S.s)%3];g.save();g.beginPath();g.rect(0,0,TOR-128,500);g.rect(TOR+128,0,B0,500);g.clip();H.schatten(g,B,x,358,null,.3);g.drawImage(B.c,x-B.ax,358-B.ay);g.restore()}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,kalt=KT,tr=TR,schnee=!!b.schnee,L=S.L;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=max(46-strecke(VIEH,x,y),14-min.apply(null,PFADE.map(function(p){return strecke(p,x,y)})))+rau(x/70,y/60,s+1)*24-4;function um(q,r,a,c){pf=max(pf,r-hypot((x-q.x)*a,(y-q.y)*c)+rau(x/40,y/30,s+2)*20)}
  um({x:L[0].x,y:L[0].y+30},66,.56,1.2);um(L[4],56,.56,1.3);um(L[1],56,.6,1.4);um({x:860,y:1050},80,.5,1.15);um({x:544,y:392},70,.36,1.5);um({x:1428,y:392},56,.4,1.6);um({x:1700,y:396},50,.3,1.5);if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var ra=min(x,B0-x)/330,ru=(Z0-y)/230,mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/190,y/100,s+3)*.6+rau(x/56,y/34,s+4)*.4+max(0,1-ra)*.22+max(0,1-ru)*.2+.12+mi*.06;                        // Gras
  fe[2][o]=rau(x/130,y/80,s+5)*.6+rau(x/44,y/26,s+6)*.4;                                                               // abgefressen, trocken
  fe[3][o]=rau(x/210,y/110,s+7)*.62+rau(x/60,y/34,s+8)*.38;                                                            // Staub
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11+(1-mi)*.05-max(0,mi-.95)*.3;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grund,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*24?E.schlamm:E.wasser;v=.34+(na<16?.2:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.8}
   else if(z[0]+fr*30>0){m=1;r=FA.pfad;v=.5+l1*.3+l2*.52+(a3-.5)*.1}
   else if(z[1]+fr*.34>.56){m=2;r=FA.gras;v=.47+l3*.4+l2*.24+(a1-.5)*.24+(z[2]-.5)*.3}
   else if(z[2]+fr*.3>.6){m=3;r=FA.halm;v=.5+l3*.44+l2*.3+(a1-.5)*.2}
   else if(z[3]+fr*.2>.62){m=4;r=FA.grund;v=.66+l2*.3+l1*.16}
   else v=.47+l1*.34+l2*.44+l3*.16+(a3-.5)*.1;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.66:.46)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(kalt&&!schnee&&m!==5&&m!==1&&z[6]+fr*.3>.7){r=E.schnee;v=.2+l2*.4+l1*.3;if(hs(x>>1,y>>1,9)<.45){r=FA.gras;v=.7}}      // Reif in den Senken
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08}}
   var df=y-F0[x];if(df<34)v-=.2*(1-df/34);v+=z[4];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Klauenabdruck: zwei schmale Halbmonde nebeneinander, unten ein heller aufgeworfener Rand
function klaue(x,y,dx,dy,g,f){for(var s=-1;s<2;s+=2){var X=x-dy*3.3*g*s,Y=y+dx*2.9*g*s,e=abs(dx);oval(X,Y,(5.4*e+2.3*(1-e))*g,(4.8*(1-e)+1.8*e)*g,function(a,c,u,v){ton(a,c,v<-.2?f-.1:f)});oval(X+1,Y+(4.8*(1-e)+1.8*e)*g+1,2.4*g,1.2,function(a,c){ton(a,c,1.18)})}}
function klauen(W,n,br,k,g,f){var z=H.zufall(k),l=0;while(n--){var t=z()*(W.length-1),i=t|0,u=t-i,p=W[i],q=W[i+1],x=p[0]+(q[0]-p[0])*u+(z()+z()-1)*br,y=p[1]+(q[1]-p[1])*u+(z()+z()-1)*br*.7,d=hypot(q[0]-p[0],q[1]-p[1])||1,m=mat(x,y);if(m===9||m===5)continue;klaue(x,y,(q[0]-p[0])/d+(z()-.5)*.7,(q[1]-p[1])/d,g*(.8+z()*.4),f)}}
// Wolfspfote: Ballen, vier Zehen, Krallen. Jede gleich, auf den Punkt: Das hätte jemandem auffallen können
function pfote(x,y,dx,dy,g){var m=mat(x,y);if(m===9||m===5)return;function o(a,q,r,t){var X=x+dx*a-dy*q,Y=y+(dy*a+dx*q)*.8;oval(X,Y,r*g,t*g,function(c,e,u,v){ton(c,e,v<-.3?.4:.5)});oval(X+1,Y+t*g+1,r*g*.8,1.2,function(c,e){ton(c,e,1.2)})}o(-2*g,0,6,4.6);[[8,-7],[12,-2.6],[12,2.6],[8,7]].forEach(function(q){o(q[0]*g,q[1]*g,2.5,2.5);ton(x+dx*(q[0]+5)*g-dy*q[1]*g,y+(dy*(q[0]+5)*g+dx*q[1]*g)*.8,.4)})}
function flocke(x,y,r,k){if(mat(x,y)>8)return;schatten(x+1,y+r*.7,r*1.3,r*.6,.76);for(var i=0;i<4;i++)oval(x+zf(k,i,1)*r*1.7,y+zf(k,i,2)*r,r*(.5+hs(k,i,3)*.4),r*(.4+hs(k,i,4)*.3),function(a,c,u,v){P(a,c,T(E.wolle,.68-u*.2-v*.34,a,c))})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,n,a,s=S.s,schnee=b.schnee;
 for(i=0;i<8000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.18);ton(x+1,y+1,.78)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<260;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.6,HF.stein,i)}
 // Tausende kleine Klauen auf den Pfaden, dazwischen Köttel in Häufchen
 klauen(VIEH.slice(1),420,56,31,.66,.7);PFADE.forEach(function(p,k){klauen(p,k<3?120:150,13,40+k,.62,.72)});
 for(i=0;i<130;i++){x=120+z()*1840;y=400+z()*980;if(mat(x,y)>4)continue;n=4+z()*7;for(j=0;j<n;j++){a=x+(z()-.5)*17;m=y+(z()-.5)*9;oval(a,m,1.9,1.5,function(c,e,u,v){P(c,e,E.schlamm[v<0?3:1])});ton(a+1,m+2,.7)}}
 // Wolfsspur: eine Pfote links, eine rechts, immer dieselben zwei. Zurück dieselbe Spur, tiefer, daneben etwas Schweres
 [WOLF,ZURUECK].forEach(function(W,k){var l=0,X,Y,q=0;kurve(W,function(x,y){if(X!=null){var d=hypot(x-X,y-Y);l+=d;if(l>31){l=0;q++;var c=(x-X)/d,e=(y-Y)/d,u=q%2?11:-11;pfote(x-e*u,y+c*u*.8,c,e,k?1.1:.98)}}X=x;Y=y},1100)});
 kurve(ZURUECK,function(x,y,i){var m=mat(x-34,y);if(m===9||m===5)return;for(var a=-9;a<=9;a++)if(rau(a/2+30,i/60,s)>.36)ton(x-34+a,y+a*.3,abs(a)>7?1.12:.8);if(i%37===0)flocke(x-34+zf(i,1,4)*30,y+zf(i,2,4)*8,2.4,i)},900);
 // Tatort: Kreideumriss einer Wolke, etwas Rot, drei Nummern
 if(mat(TAT[0],TAT[1])!==5){for(a=0;a<TAU;a+=.006){n=1+.1*abs(sin(a*5.5));x=TAT[0]+cos(a)*62*n;y=TAT[1]+sin(a)*27*n;if(hs(a*90|0,1,7)>.12)for(j=0;j<3;j++)P(x+(j&1),y+j,E.kreide[1+(hs(x|0,y|0,3)*3|0)])}
  for(i=0;i<26;i++){x=TAT[0]+zf(i,1,8)*76;y=TAT[1]+zf(i,2,8)*28;oval(x,y,1.4+hs(i,3,8)*(i<5?9:3),1+hs(i,4,8)*(i<5?4:1.6),function(c,e,u,v){misch(c,e,C.rot[v<0?1:2],.8)})}for(i=0;i<9;i++)flocke(TAT[0]+zf(i,5,8)*96,TAT[1]+zf(i,6,8)*36,2.6+hs(i,7,8)*2,i)}
 // Der rote Faden führt vom Tatort zum Schäfer. Niemand ist ihm je gefolgt
 kurve([[TAT[0]+40,TAT[1]-6],[1580,1240],[1668,1130],[1590,990],[1700,840],[1560,690],[1640,540],[1610,450],[1716,408]],function(x,y,i){x+=sin(i/43)*7;if(mat(x,y)===5||mat(x,y)===9)return;P(x,y,C.rot[4]);P(x+1,y,C.rot[3]);ton(x+1,y+1,.68)},2600);
 // Wollflocken: dicht am Schuppen und an der Ware, sonst verweht
 for(i=0;i<230;i++){x=60+z()*1960;y=390+z()*1000;if(i<70){x=540+(z()+z()-1)*300;y=392+z()*z()*170}else if(i<110){x=790+(z()+z()-1)*190;y=1050+(z()-.5)*70}else if(abs(x-840)<170&&abs(y-808)<120)continue;if(mat(x,y)===5)continue;flocke(x,y,1.5+z()*2.7,i)}
 // Anlauf zum Zählen: Die Sprungstelle ist blank gelaufen, dahinter die Landung
 for(i=0;i<70;i++){x=S.L[0].x+zf(i,1,9)*120;y=S.L[0].y+26+hs(i,2,9)*34;if(mat(x,y)<5)klaue(x,y,.1,1,.66,.62)}
 // Heu um Schuppen, Pferch, Körbe
 [[544,392,180,22,240],[1428,392,120,18,160],[914,1062,80,24,260]].forEach(function(p){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z())*(1+z()*.4);x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];if(mat(x,y)>4&&mat(x,y)!==6)continue;a=z()*3;n=4+z()*7;for(j=0;j<n;j++){P(x+cos(a)*j,y+sin(a)*j*.6,C.stroh[3+(i%4)]);if(j&1)ton(x+cos(a)*j,y+sin(a)*j*.6+1,.76)}}});
 // Gras: in der Mitte bis auf die Narbe abgefressen, nur am Rand lang. Klee und Gänseblümchen, wo noch keiner war
 for(i=0;i<6800;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m!==3||i%4)&&(m>1||i%40))continue;var mi=min(1,hypot((x-1040)/960,(y-800)/560)),h=2+z()*3+(mi>.86?z()*11:0);n=3+z()*3|0;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,2+(j%2)+(a/h*3.4|0))])}
 if(!schnee&&!KT)for(i=0;i<(GN?1700:500);i++){x=z()*B0;y=372+z()*1050;if(mat(x,y)!==2||rau(x/90,y/60,s+97)<.52)continue;if(i%3===0&&GN){for(j=0;j<3;j++)oval(x+[-2,2,0][j],y+[0,0,-3][j],1.8,1.5,function(c,e,u,v){P(c,e,E.minze[v<0?4:2])});continue}P(x-1,y,E.wolle[6]);P(x+1,y,E.wolle[6]);P(x,y-1,E.wolle[7]);P(x,y+1,E.wolle[4]);P(x,y,E.gelb[2]);ton(x+1,y+2,.7)}}
var TAT=[1500,1232];

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||HF.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(HF.stein,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
function heu(x,y,a,c,k,n){for(var i=0;i<(n||a*c/5);i++){var u=(hs(i,1,k)-.5)*2,v=(hs(i,2,k)-.5)*2;if(u*u+v*v>1)continue;var w=zf(i,3,k)*2.4,l=5+hs(i,4,k)*8,X=x+u*a,Y=y+v*c;for(var j=0;j<l;j++)pu(X+cos(w)*j,Y+sin(w)*j,T(C.stroh,.56-u*.16-v*.24+zf(i,5,k)*.42,X+300,Y+400))}}
function glocke(x,y,g){br(x-7*g,y-14*g,x+7*g,y-14*g,4*g,LE,.6,1);for(var j=0;j<20*g;j++){var w=(5+j/(20*g)*5)*g;for(var i=-w;i<=w;i++)pu(x+i,y-11*g+j,T(C.bronze,.62-i/w*.26-(j>16*g?.2:0),i+40,j))}kl(x,y+9*g,2.4*g,2.4*g,EI,{v:.4,rau:0})}
function fetzen(x,y,r){for(var j=0;j<24;j++)for(var i=0;i<14;i++)if(j<18+hs(i>>1,1,4)*7)pu(x+i,y+j,r[j<2?4:3-(i%6>3?1:0)])}
function eimer(x,y,g,f){for(var j=0;j<20*g;j++){var w=(9+j/g*.12)*g;for(var i=-w;i<w;i++)pu(x+i,y-j,T(j%(14*g)<3?EI:HO,.6-i/g*.022,i+40,j))}kl(x,y-20*g,10*g,3.4*g,f?E.wasser:DK,{v:f?.8:.3,rau:0});for(var a=0;a<3.1;a+=.06)pu(x-cos(a)*11*g,y-20*g-sin(a)*9*g,EI[5])}
// Wolle: viele kleine Locken, von hinten nach vorn
function wolle(x,y,a,c,k,r,n){r=r||E.wolle;n=n||round(a*c/8)+6;var L=[],i;kl(x,y,a,c,r,{v:.26,rau:.12,k:k});for(i=0;i<n;i++){var w=hs(k,i,1)*TAU,q=sqrt(hs(k,i,2));L.push([cos(w)*q,sin(w)*q,i])}L.sort(function(p,q){return p[1]-q[1]});L.forEach(function(p){var g=min(a,c)*.1+2+hs(k,p[2],3)*1.8,X=x+p[0]*a*.94,Y=y+p[1]*c*.92;kl(X,Y,g*1.2,g,r,{v:.6-p[0]*.16-p[1]*.24,rau:.1,k:p[2]});if(g>3){pu(X,Y,r[4]);pu(X+1,Y,r[3]);pu(X+1,Y-1,r[4])}})}
// Trockenmauer mit hochkant gestellten Decksteinen
function mauer(x0,x1,y,h,k,ohne){for(var r=0;r*11<h;r++)for(var x=x0-hs(r,1,k)*14,i=0;x<x1;i++){var w=15+hs(r,i,k+2)*17,a=max(x0,x),e=min(x1,x+w);if(e-a>5)quader((a+e)/2,y-6-r*11,(e-a)/2+.6,6.2,k+r*17+i,.5+zf(r,i,k+3)*.24);x+=w}if(!ohne)for(x=x0+5,i=0;x<x1-3;x+=10+hs(i,4,k)*4,i++)fels(x,y-h-7,6.6,8.6,k+i,.56+zf(i,5,k)*.14,HF.stein)}
// Hürde aus Weidengeflecht
function hurde(x,y,w,h,k){var i,j;for(j=0;j<h;j++)for(i=-w;i<=w;i++){var r=j/6|0,p=((i+w)/13|0)+r&1,q=j%6;if(abs(i)>w-hs(r,i<0?1:2,k)*6)continue;pu(x+i,y-5-j,T(E.korb,.44+(p?.2:-.04)+(q>3?.14:q<1?-.3:0)+(hs(r,7,k)-.5)*.16-i/w*.06-(((i+w)%13<2)?.1:0),i+90,j+40))}for(i=-w+7;i<=w-5;i+=26)br(x+i,y+3,x+i+zf(k,i+99,3)*3,y-h-13,5,HF.holz,.6-i/w*.08,k+i,{rund:1})}
// Schere der Scherer: zwei Klingen, federnder Bügel. a = Richtung der Spitze
function schere(x,y,g,a,auf){var c=cos(a),s=sin(a);function p(u,v){return[x+(u*c-v*s)*g,y+(u*s+v*c)*g]}[-1,1].forEach(function(q){var t=p(34,q*(auf||1)),m=p(0,q*4.6),e=p(-20,q*6.4);br(t[0],t[1],m[0],m[1],7.4*g,EI,q<0?.72:.54,q+3,{spitz:22*g});br(m[0],m[1],e[0],e[1],3.4*g,EI,.5,q+5,RU)});for(var i=0;i<=20;i++){var w=PI/2+i/20*PI,o=p(-20+cos(w)*9,sin(w)*7.4);kl(o[0],o[1],1.9*g,1.9*g,EI,{v:.62-sin(w)*.12,rau:0})}}
// Hirtenstab: Schaft, oben der Haken, s = Seite
function stab(x,y,X,Y,g,w,s,r){br(x,y,X,Y,w,r||HO,.6,w,RU);for(var i=0;i<=1;i+=.02){var a=PI+i*3.9,q=g*(1-i*.16);kl(X+s*(g+cos(a)*q),Y+sin(a)*q,w*.52,w*.52,r||HO,{v:.64-sin(a)*-.1,rau:0,k:3})}}
// Ballen: Wolle im Leinen, zwei Stricke, an den Nähten quillt sie heraus
function ballen(x,y,w,h,k,r){r=r||E.wolle;var i,j;for(j=-5;j<h;j++)for(i=-w;i<=w;i++){var a=w-abs(i),c=min(j+5,h-j);if(a+c<4)continue;var f=((i+w)/(w*.67)|0),t=(i+w)%(w*.67)/(w*.67);pu(x+i,y-j,T(r,.5+(j>h-6?.22:0)-i/w*.2-abs(t-.5)*.4-(j<4?.18:0)+ro(i/5,j/4,k+f)*.4,i+60,j+60))}
 for(i=0;i<w/2.4;i++)kl(x-w+2+hs(k,i,1)*(w*2-4),y-h+1+zf(k,i,2)*4,3.6,2.8,r,{v:.8,rau:.1,k:i});[-.34,.34].forEach(function(q){for(j=-4;j<h+1;j++)ka(x+q*w-1,y-j,3,1,C.seil[(j+90>>1)%3+1])});for(i=-w+1;i<w;i++)pu(x+i,y-h*.5+(abs(i%9)<4?1:0),r[1])}
// Wolfspelz am Haken, darüber eine gestrickte Schafsmütze. Innen ist niemand
function pelz(x,y){for(var j=0;j<130;j++){var w=j<8?7+j*.5:j<26?11-(j>16?(j-16)*.2:0):j<38?10+(j-26)*.8:j<98?19+sin((j-38)/60*3.1)*3:max(0,7-(j-98)*.12);if(j>40&&j<62)w+=13*sin((j-40)/22*3.1);if(j>80&&j<106)w=max(w,18)+12*sin((j-80)/26*3.1);for(var i=-ceil(w);i<=w;i++){var u=i/(w+.1);if(abs(u)>.8+rau(j/2.2+40,i<0?3:8,5)*.34)continue;pu(x+i,y+j,T(E.wolf,.5-abs(u)*-.16-u*.16-(abs(i)<4?.2:0)+(rau(i/1.6+50,j/6+50,6)-.5)*.6,i+60,j+60))}}
 [-1,1].forEach(function(s){for(var a=0;a<13;a++)ka(x+s*9-(13-a)*.0-a*.3,y-9+a,a*.6+1,1,E.wolf[s<0?4:3]);br(x+s*3,y+13,x+s*8,y+11,3,DK,.2,1);kl(x+s*15,y+9,6.5,3.4,E.wolle,{v:.6,rau:.1})});kl(x,y+23,3.4,2.4,DK,{v:.3,rau:0});wolle(x,y+1,12,6,9,null,16);wolle(x,y-7,4,4,4,null,5)}
function zettel(x,y,t,r){var b=t.length*7+7;br(x-b/2,y,x+b/2,y+1,13,r||BB,.78,3,{zack:2});H.wort(t,x,y-8,1,HO[0])}

// ── Bäume, nach hunter.js ──
var DAB=['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111'].map(function(s){return s.split(',')});
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;B.forEach(function(q){y0=min(y0,q[1]-q[3]);y1=max(y1,q[1]+q[3])});
 B.forEach(function(q,i){function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=floor(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=floor(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+ro(x/9,y/8,k+i)*.5)pu(x,y,T(r,licht(u,v,y)-.16+ro(x/8,y/6,k+7)*.2,x+400,y+600))}
  var m=round(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var w=sqrt(max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*w;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+zf(n,k,3)*.3+ro(x/15,y/11,k+9)*.22,D=DAB[n%5],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')pu(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),(x|0)+400,(y|0)+600))}})}
function stamm(h,w0,r,k,bi,mo){for(var y=-h;y<26;y++){var q=-y/h,w=w0*(1-.3*q)+(y>-46?pow((y+46)/46,2.2)*w0*.62:0),m=bi*q*q;if(y>4)w*=max(0,1-(y-4)/22);
  for(var x=floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,za=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+(rau(y/7+90,u>0?1:9,k)-.5)*.12||y>4+za+(1-abs(u))*8)continue;var f=rau((x-m)/w*4.6+rau(y/26+90,x/30+90,k+2)*1.6+40,y/24+90,k+1),v=.56-u*.3+(f-.5)*.46-max(0,q-.7)*.5-(y>8?.1:0)-(f<.3?.12:0);
   pu(x,y,mo&&u<.5&&rau(x/10+90,y/16+90,k+5)+(y>-50?.22:0)-q*.5>.62?T(E.moos,v,x+400,y+600):T(r,v,x+400,y+600))}}}
function ast(ax,ay,bx,by,w,r,k){br(ax,ay,bx,by,w,r,.46,k,RU)}
var BAEUME={
 eiche:function(k){var r=E.eiche,l=k>9?E.laubB:E.laubA,h=130+hs(k,1,1)*30,bi=zf(k,2,1)*30,i,B=[],Q=[],t=-h-96;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*42+hs(k,i,4)*20,t+30-sin(i/5*3.14)*44+hs(k,i,5)*18,46,38]);for(i=0;i<8;i++){var a=i*2.4+k;Q.push([bi+cos(a)*(40+hs(k,i,6)*52),t+sin(a)*(26+hs(k,i,7)*26)-8,36+hs(k,i,8)*14,28+hs(k,i,9)*12])}
  krone(B,l,k,.4);stamm(h,29,r,k,bi,GN);ast(bi-8,-h+26,bi-82,-h-64,16,r,k);ast(bi+8,-h+20,bi+78,-h-72,15,r,k+1);ast(bi,-h+10,bi+8,-h-90,16,r,k+2);Q.sort(function(p,q){return p[1]-q[1]});krone(Q,l,k+20,.6)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.eiche,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 kahl:function(k){var r=E.grau,h=210;stamm(h,15,r,k,20);(function zweig(x,y,a,l,w,t){var X=x+cos(a)*l,Y=y+sin(a)*l;br(x,y,X,Y,max(2,w),r,.46,k+t,RU);if(t>3)return;for(var i=0;i<3;i++)zweig(x+(X-x)*(.6+i*.2),y+(Y-y)*(.6+i*.2),a+(i-1)*.62+zf(k*7+t,i,x|0)*.4,l*(.72-i*.03),w*.62,t+1)})(18,-h+16,-1.6,56,11,0)},
 akazie:function(k){var h=170+hs(k,1,1)*50,r=E.eiche,i,B=[];stamm(h*.6,13,r,k,8);ast(5,-h*.52,-66,-h-14,10,r,k);ast(6,-h*.55,70,-h-24,10,r,k+1);ast(8,-h*.5,4,-h-30,9,r,k+2);ast(-30,-h*.76,-104,-h-4,6,r,k+3);ast(40,-h*.78,112,-h-12,6,r,k+4);for(i=0;i<9;i++)B.push([(i-4)*31+hs(k,i,2)*12,-h-22-sin(i/8*3.14)*26+hs(k,i,3)*14,34,14+hs(k,i,4)*5]);krone(B,E.laubB,k,.5);B=[];for(i=0;i<6;i++)B.push([(i-2.5)*38+hs(k,i,5)*14,-h-42-sin(i/5*3.14)*18,32,12]);krone(B,E.laubB,k+5,.64)},
 _:0};
// ── Große Dinge ──
var DING={
 // Zähltafel: neun Bündel Striche, 46, 47, 48, dann rutscht die Kreide ab
 zahl:function(d){var i,x,y;balken(-92,6,-90,-178,13,.54,d.k);balken(92,6,90,-178,13,.44,d.k+1);for(i=0;i<8;i++)br(-86,-46-i*17,86,-46-i*17,18,HF.brett,.24+hs(i,2,d.k)*.08,d.k+i+3,{nagel:[8,164]});
  for(var g=0;g<9;g++){x=-72+g%5*31;y=-160+(g/5|0)*26;for(i=0;i<4;i++)ka(x+i*5+zf(g,i,4)*2,y+zf(g,i,5)*3,2,17,E.kreide[2]);for(i=0;i<24;i++)ka(x-3+i,y+14-i*.55,1,2,E.kreide[3])}
  H.wort('46',-58,-108,2,E.kreide[3]);H.wort('47',-18,-106,2,E.kreide[2],.04);H.wort('48',24,-102,2,E.kreide[2],.12);H.wort(H.t('zzz'),58,-94,1,E.kreide[1],.3);
  for(i=0;i<74;i++)ka(66+sin(i/9)*2.4*(1-i/80),-80+i*.9,2,2,E.kreide[i<40?1:0]);ta(0,-212,176,36,[[H.t('zahl1'),2],[H.t('zahl2'),1]],{k:d.k%50,schief:-.015});
  // darunter das Werkzeug des Zählers: Kissen, Decke, Schlafmütze, Kerze bis zum Boden herunter
  br(-70,0,34,-2,14,LE,.46,4,{zack:3});for(i=0;i<8;i++)ka(-60+i*12,-7,5,11,C.rot[i&1?2:3]);kl(-54,-12,20,9,E.wolle,{v:.66,rau:.06});kl(-50,-13,9,2,E.wolle,{v:.6,rau:.2});for(i=0;i<20;i++){var w=8-i*.4;ka(48-w+i*.5,-3-i,w*2,1,C.rot[i<3?5:3])}wolle(60,-22,4,4,2,null,5);ka(76,-5,9,5,KN[4]);ka(74,-1,14,3,KN[3]);ka(80,-8,1,3,HO[0])},
 // Schurschuppen: vorn offen, drei Stände: vorher, dabei, nachher
 schuppen:function(d,b){var i,x,y,s,f=HF;for(i=0;i<27;i++)br(-196+i*15,-4,-196+i*15,-150-hs(i,1,d.k)*4,16,f.brett,.2+hs(i,2,d.k)*.12,d.k+i);for(y=-150;y<-92;y++)for(x=-200;x<=200;x++)if(hs(x>>1,y>>1,3)<.9)du(x,y,.44+(y+150)/130);
  for(y=-3;y<5;y++)for(x=-198;x<198;x++)pu(x,y,T(FA.pfad,.3+(y+4)*.03+zf(x>>1,y,2)*.3,x+200,y+9));heu(-130,-6,56,8,3,130);heu(130,-5,56,8,4,130);
  // Trennwände, Krippen, Halfter
  [-66,66].forEach(function(q,k){for(i=0;i<4;i++)br(q+(k?6:-6)-i*1.5*(k?-1:1),-10-i*18,q+(k?18:-18),-12-i*18,17,f.brett,.36,d.k+k*9+i)});
  // vorher: ein Berg mit Nummer. dabei: Schemel, Scheren am Balken, Flocken. nachher: ein Bügel und ein Schal
  wolle(-134,-44,52,42,3);zettel(-134,-34,'17');glocke(-164,-14,.8);
  br(-54,-112,54,-113,6,HO,.6,3,RU);for(i=0;i<3;i++){se(-32+i*30,-110,-32+i*30,-100,0,2);schere(-32+i*30,-84,.62+i*.16,PI/2,i===1?5:1)}kl(-10,-22,24,6,HO,{v:.62,rau:0});br(-26,-20,-32,3,5,HO,.5,1);br(8,-20,14,3,5,HO,.44,2);br(-30,-26,10,-27,5,LE,.5,4);wolle(-6,-30,13,6,5);korb(40,2,34,24,7);for(i=0;i<9;i++)wolle(-48+i*9,-2+zf(i,1,3)*5,4,2.6,i,null,5);
  se(132,-112,132,-104,0,2);br(118,-90,132,-102,4,HO,.66,5,RU);br(132,-102,146,-90,4,HO,.56,6,RU);br(118,-88,146,-88,7,C.rot,.54,7);br(141,-86,142,-62,7,C.rot,.48,8,{zack:3});H.wort(H.t('brr'),108,-56,1,E.kreide[2],.1);for(i=0;i<7;i++)ka(112+i*7,-32+(i%2)*2,3,2,E.kreide[0]);kl(150,-4,11,5,EI,{v:.4,rau:0});kl(150,-8,8,2.4,E.glut,{v:.6,rau:.2});
  [-202,-66,66,202].forEach(function(q,k){balken(q,6,q,-158,16,.56-k*.03,d.k+k+40)});for(s=0;s<4;s++){x=[-202,-66,66,202][s];if(s)br(x-8,-126,x-34,-154,8,f.holz,.44,s,RU);if(s<3)br(x+8,-126,x+34,-154,8,f.holz,.5,s+5,RU)}balken(-222,-156,222,-158,15,.6,d.k+50);
  H.dach(0,-236,468,84,f.dach,d.k,{oben:396,lage:14});br(-200,-236,200,-238,11,f.holz,.6,d.k+51,RU);
  [['stand1',-132],['stand2',0],['stand3',132]].forEach(function(q,k){ta(q[1],-144,74,15,Z1(q[0]),B2(k+4,(k-1)*.03))});ta(-66,-214,196,50,[[H.t('schuppen1'),2],[H.t('schuppen2'),1]],{k:d.k%60,schief:.012});
  // Dachreiter: Schere als Wetterfahne, zeigt auf jeden, der zu lange Haare hat
  br(116,-236,116,-284,4,EI,.56,1,RU);schere(112,-288,.9,-.06,3);laterne(66,-124,1)},
 // Suchmeldung: verloren eins, gefunden eins. Die Rechnung geht auf
 suche:function(d){var i;balken(-86,6,-84,-186,13,.54,d.k);balken(86,6,84,-186,13,.44,d.k+1);br(-80,-24,80,-28,8,HF.holz,.36,d.k+2,RU);for(i=0;i<5;i++)br(-80,-46-i*16,80,-46-i*16,17,HF.brett,.28+hs(i,2,d.k)*.1,d.k+i+3);
  ta(0,-214,204,34,[[H.t('lost'),2]],{k:d.k%50,schief:-.012});ta(2,-174,204,34,[[H.t('found'),2]],{k:d.k%50+9,schief:.018});
  // angenagelt: eine Locke als Beweis, Belohnung abgerissen
  br(-66,-86,-6,-86,46,KN,.74,5,{zack:4});H.wort(H.t('probe'),-36,-106,1,HO[1]);wolle(-36,-80,13,9,3);ka(-37,-90,3,3,EI[5]);br(12,-92,72,-90,34,KN,.7,6,{zack:5});H.wort(H.t('lohn1'),42,-105,1,C.rot[1]);H.wort(H.t('lohn2'),42,-90,1,HO[1]);
  for(i=0;i<4;i++)ka(16+i*14,-66,9,8-hs(i,1,4)*5,KN[4]);ka(-2,-58,2,8,HO[1]);kl(-20,0,8,5,E.wolle,{v:.6,rau:.3})},
 // Hoftor: Pfeiler aus Feldsteinen, zwei riesige Hirtenstäbe greifen ineinander
 tor:function(d){var i,s;for(s=-1;s<2;s+=2){mauer(s*140-20,s*140+20,6,128,d.k+s*9);fels(s*170,-2,14,11,d.k+s,.5,HF.stein)}
  stab(-138,-120,-134,-276,44,15,1,HF.holz);stab(138,-120,134,-276,44,15,-1,HF.holz);for(s=-1;s<2;s+=2)for(i=0;i<5;i++)se(s*138-13,-150+i*4,s*138+13,-147+i*4,0,4);
  br(-128,-216,128,-218,11,HF.holz,.56,d.k+3,RU);wolle(-150,-146,11,8,3);wolle(152,-150,8,6,5);
  hurde(-62,0,58,74,d.k%50);se(-8,-60,8,-20,3,3);
  se(-88,-212,-86,-196,0,4);se(88,-212,86,-196,0,4);ta(0,-198,228,54,[[H.t('tor1'),2],[H.t('tor2'),2]],{k:d.k%50,schief:-.008});ta(26,-144,132,17,Z1('tor3'),B2(d.k%40,.05));se(-62,-252,62,-252,5,3)},
 // Steinpferch: 49 Plätze, 48 Gäste, und die Tür für den Stammgast
 pferch:function(d){var i,x,y;mauer(-158,158,-54,62,d.k);for(y=-60;y<0;y++)for(x=-150;x<=150;x++)pu(x,y,T(FA.pfad,.3+(y+60)/260-(y<-46?.18:0)+zf(x>>1,y>>1,3)*.2,x+200,y+90));heu(0,-34,138,20,3,560);for(i=0;i<9;i++)wolle(-120+i*29+zf(i,1,3)*14,-30+zf(i,2,3)*26,4+hs(i,3,3)*4,3,i,null,6);
  // Nummern am Haken: 47, 48, dann ein leerer Nagel
  for(i=0;i<6;i++){x=-116+i*31;ka(x-1,-104,3,3,EI[6]);if(i<5){se(x-6,-94,x,-103,0,2);se(x+6,-94,x,-103,0,2);zettel(x,-88,String(44+i))}else for(y=0;y<14;y++)ka(x,-101+y,1,1,C.rot[2])}
  for(i=-1;i<2;i+=2)mauer(i<0?-164:44,i<0?-44:164,8,44,d.k+i*40);hurde(0,8,42,46,d.k%60);
  // Wolfstür: gut geölt, mit Klingelzug und Fußmatte
  for(y=-36;y<6;y++)for(x=70;x<106;x++)if(y>-24||hypot(x-88,y+24)<18)pu(x,y,T(DK,.2+hs(x>>1,y>>1,2)*.2,x,y+60));for(i=0;i<3;i++)br(76+i*11,5,76+i*11,-32-(i===1?6:0),11,HF.brett,.62-i*.05,i+3,{zack:1});ka(98,-16,4,4,C.bronze[6]);br(74,-26,100,-27,4,EI,.5,2);se(118,-34,119,-8,0,2);glocke(120,-34,.55);br(66,11,112,11,8,C.stroh,.5,8,{zack:3});ta(96,-86,96,28,Z1('wolf1','wolf2'),B2(d.k%30,.02));
  balken(-100,-116,-100,-150,9,.5,d.k+5);balken(100,-116,100,-150,9,.44,d.k+6);ta(0,-172,212,38,[[H.t('pferch1'),2],[H.t('pferch2'),1]],{k:d.k%45,schief:.015})},
 // Schäferkarren: Haus auf Rädern. Das Rohr raucht, der Wächter schnarcht, der Pelz trocknet
 karren:function(d){var i,x,y,f=HF;balken(-120,-22,-206,4,8,.5,d.k);
  for(y=-228;y<-160;y++)ka(-66,y,13,1,EI[y%9===0?2:4]);ka(-70,-232,21,5,EI[5]);ka(-72,-240,25,4,EI[3]);
  br(-118,-34,118,-34,13,f.holz,.4,d.k+1);[-78,78].forEach(function(q){ka(q-3,-34,6,14,HO[2])});
  for(i=0;i<16;i++)br(-112+i*15,-38,-112+i*15,-152,16,f.brett,.46+hs(i,2,d.k)*.16-(i>11?.06:0),d.k+i+2,{zack:2});
  // Tonnendach aus Stroh oder Schindeln, ungleiche Enden
  for(x=-136;x<=136;x++){var t=x/136,o=-152-54*sqrt(1-t*t),u=-140+hs(x>>2,1,d.k)*7+hs(x,2,d.k)*3;for(y=floor(o);y<u;y++){var l=floor((y-o)/13+hs(x>>2,3,d.k)*.3),q=(y-o)%13;pu(x,y,T(f.dach,.66-abs(t)*.1-t*.16-(q<2&&l?.22:0)+(rau(x/2+90,y/8+90,d.k)-.5)*.34-(u-y<4?.18:0),x+200,y+300))}du(x,u+1,.55);du(x,u+2,.6);du(x,u+3,.75)}
  // Räder mit Speichen
  [-78,78].forEach(function(q){for(var a=0;a<TAU;a+=.02)for(var r=25;r<33;r++)pu(q+cos(a)*r,-28+sin(a)*r,r>30?EI[a>PI?5:2]:T(f.holz,.56-cos(a)*.1-sin(a)*.16,a*30,r));for(i=0;i<8;i++){a=i*PI/4+.2;br(q,-28,q+cos(a)*26,-28+sin(a)*26,5,f.holz,.56,i,RU)}kl(q,-28,7,7,f.holz,{v:.6,rau:0});kl(q,-28,3,3,EI,{v:.66,rau:0})});fels(-44,-1,8,6,3,.5,HF.stein);
  // Halbtür: oben offen, innen Licht. Treppe
  for(y=-134;y<-40;y++)for(x=-34;x<14;x++)pu(x,y,T(y<-88?LE:DK,y<-88?.34+hs(x>>1,y>>1,2)*.1-hypot(x+10,y+120)/130:.2,x+60,y+200));for(i=0;i<4;i++)br(-29+i*13,-40,-29+i*13,-88,13,f.brett,.64-i*.04,i+30,{zack:1});br(-36,-88,16,-88,6,f.holz,.7,5);br(-37,-38,-37,-138,7,f.holz,.6,6);br(17,-38,17,-138,7,f.holz,.5,7);br(-42,-138,22,-139,8,f.holz,.66,8);for(i=0;i<3;i++)br(-34-i*3,-30+i*13,16+i*3,-30+i*13,10,f.brett,.7-i*.05,i+40,{zack:2});
  laterne(-10,-130,1);
  // Fenster: Teller mit Knochen, Minzglas
  ka(38,-122,56,38,LE[3]);ka(41,-119,50,32,LE[4]);kl(66,-106,20,13,E.gelb,{v:.2,rau:.3});br(34,-124,98,-124,6,f.holz,.66,9);br(66,-122,66,-86,4,f.holz,.5,10);br(32,-83,100,-83,9,f.holz,.72,11);kl(52,-90,12,3.6,KN,{v:.74,rau:0});br(46,-94,58,-97,3,KN,.8,2,RU);kl(45,-94,2.4,2.4,KN,{v:.8,rau:0});kl(59,-97,2.6,2.6,KN,{v:.8,rau:0});ka(78,-101,11,14,E.minze[3]);ka(78,-101,3,14,E.minze[4]);ka(77,-104,13,4,HO[6]);
  ta(66,-78,92,28,Z1('wache1','wache2'),B2(d.k%30,-.02));
  // Pfosten mit Haken und dem anderen Mantel
  balken(176,6,174,-196,12,.5,d.k+60);br(174,-184,142,-190,7,f.holz,.6,61,RU);se(150,-188,150,-178,0,3);pelz(150,-172);ta(172,-32,100,17,Z1('mantel'),B2(d.k%25,.03))},
 // Die Hürde aus dem Lied, das man vor dem Einschlafen singt
 sprung:function(d){var i;balken(-92,5,-90,-92,14,.54,d.k,{zack:3});balken(92,5,90,-92,14,.44,d.k+1,{zack:3});hurde(0,0,84,42,d.k%50);br(-98,-58,98,-61,9,HF.holz,.62,d.k+2,RU);for(i=0;i<3;i++){se(-100,-62+i*3,-82,-59+i*3,0,3);se(82,-64+i*3,100,-61+i*3,0,3)}wolle(-30,-63,10,6,3);wolle(24,-64,7,5,4);wolle(40,-60,4,4,6);
  br(-60,-60,-60,-96,5,HF.holz,.5,4);br(60,-60,60,-96,5,HF.holz,.44,5);ta(0,-122,158,32,Z1('sprung1','sprung2'),{k:d.k%40,schief:.015});
  // der Sitz des Zählers, durchgesessen
  kl(-112,-13,14,4,HO,{v:.66,rau:0});br(-120,-12,-124,5,4,HO,.5,1);br(-104,-12,-100,5,4,HO,.46,2);kl(-112,-18,12,5,E.wolle,{v:.6,rau:.1})},
 // Wolltisch: Karden, Spindel, Knäuel, fertige Augenbinden
 tisch:function(d){var i;balken(-66,2,-62,-40,11,.42,d.k);balken(66,2,62,-40,11,.36,d.k+1);br(-62,-12,62,-14,8,HO,.32,d.k+2);for(i=0;i<3;i++)br(-78,-52+i*8,78,-52+i*8,9,HO,.64-i*.03,d.k+4+i,{zack:3,nagel:[8,144]});br(-78,-33,78,-33,10,HO,.42,d.k+9,{zack:3});
  wolle(-52,-68,20,13,3);[[-20,C.rot],[-3,E.minze],[13,E.gelb]].forEach(function(q,k){kl(q[0],-63+(k%2)*2,8.6,8,q[1],{v:.56,rau:0});for(var a=-3;a<4;a++)for(var t=-6;t<7;t++)if(a*a*4+t*t<44)du(q[0]+a*2+t*.4,-62+t,.8)});
  br(28,-58,56,-60,13,HO,.62,5);for(i=0;i<9;i++)ka(31+i*3,-69,1,5,EI[5]);br(30,-73,50,-78,9,HO,.56,6);wolle(42,-68,10,3,7,null,8);se(66,-58,76,-46,2,2);
  br(-30,-14,-4,-20,9,C.rot,.5,7);ta(-2,-41,154,16,Z1('tisch'),B2(d.k%20,.012));balken(84,3,83,-116,8,.5,d.k+12);br(84,-112,62,-114,5,HO,.6,2,RU);laterne(63,-105,1);korb(-28,2,34,20,3);korb(20,3,30,18,9)},
 // Schere in Übergröße: steckt im Hackklotz
 schere:function(d){stumpf(1.4,d.k%50);schere(0,-88,1.62,PI/2,.8);for(var i=0;i<9;i++)du(-10+i*2,-34,.5);wolle(-34,-4,12,7,3);wolle(30,0,9,6,5);wolle(8,-30,7,4,8);ta(4,-24,104,28,Z1('trim1','trim2'),B2(d.k%30,-.03))},
 // Färbekessel: weiß hinein, schwarz heraus, fertig ist der Schuldige
 farbe:function(d){var i,x,y;for(i=0;i<6;i++){var a=PI+(i+.5)/6*PI;fels(cos(a)*36,-6+sin(a)*7,9,7,i+d.k,.44,HF.stein)}kl(0,-10,28,7,E.glut,{v:.5,rau:.3});for(y=0;y<44;y++){var w=34-pow(y/44,3)*12+(y<4?3:0);for(x=-w;x<=w;x++)pu(x,-56+y,T(EI,.42-x/w*.24-(y===5?.2:0)+(x<-w*.4&&x>-w*.62?.16:0)+ro(x/5,y/5,3)*.2,x+60,y))}kl(0,-56,33,7,E.schwarz,{v:.44,rau:0});kl(-8,-57,14,2,E.schwarz,{v:.8,rau:.2});
  for(i=0;i<5;i++)ka(-22+i*11,-52,2,5+hs(i,1,2)*18,E.schwarz[2]);for(i=0;i<6;i++){a=(i+.4)/6*PI;fels(cos(a)*38,-2+sin(a)*7,10,8,i+d.k+20,.54,HF.stein)}
  balken(-58,4,-54,-112,8,.52,d.k+1);balken(58,4,54,-112,8,.44,d.k+2);br(-66,-106,66,-108,8,HF.holz,.6,d.k+3,RU);wolle(-34,-88,13,13,3);se(-34,-106,-34,-98,0,2);wolle(32,-84,14,16,5,E.schwarz);se(32,-106,32,-96,0,2);for(i=0;i<4;i++)ka(26+i*4,-68+i%2*5,2,3,E.schwarz[1]);br(4,-52,10,-94,4,HO,.66,6,RU);
  ta(0,-22,112,28,Z1('schwarz1','schwarz2'),B2(d.k%30,.02))},
 // Waschtrog: Der Pullover auf der Leine war einmal für einen Erwachsenen
 wasche:function(d){var i,x,y;for(y=0;y<34;y++)for(x=-76+y*.2;x<=76-y*.2;x++)pu(x,-36+y,T(HF.stein,.54-x/76*.12-y/34*.18+(y<4?.2:0)+ro(x/7,y/5,d.k)*.36,x+90,y));for(y=-42;y<-31;y++)for(x=-70;x<=70;x++)if(pow(x/70,2)+pow((y+36.5)/6,2)<1)pu(x,y,E.wasser[2+((x+y*3+200>>3)&1)]);for(i=0;i<26;i++)kl(-52+hs(i,1,3)*92,-40+zf(i,2,3)*7,3+hs(i,3,3)*4,3+hs(i,4,3)*3,E.schnee,{v:.76,rau:0});wolle(-30,-43,15,7,4);
  br(44,-30,56,-66,20,HO,.6,3);for(i=0;i<6;i++)br(39+i*2,-36-i*5,57+i*2,-32-i*5,2,HO,.3,i);
  balken(-84,4,-86,-112,8,.52,d.k+1);balken(92,4,92,-110,8,.44,d.k+2);se(-84,-104,92,-102,12,2);
  // vorher, nachher
  br(-44,-92,-44,-56,36,C.rot,.52,5);br(-62,-88,-74,-64,11,C.rot,.46,6);br(-26,-88,-14,-64,11,C.rot,.5,7);for(i=0;i<5;i++)ka(-61,-84+i*7,35,2,E.wolle[5]);br(28,-89,28,-78,10,C.rot,.52,8);br(23,-88,19,-82,3,C.rot,.46,9);br(33,-88,37,-82,3,C.rot,.5,1);ka(23,-85,10,1,E.wolle[5]);[-56,-32,25,31].forEach(function(q){ka(q,-97,2,7,HO[7])});
  ta(-2,-22,120,28,Z1('kalt1','kalt2'),B2(d.k%30,.02))},
 // Nummer 49: ein Feldstein im Vlies. Die Zählung stimmt wieder
 stein:function(d){fels(2,-24,38,30,d.k,.5,HF.stein);fels(-32,-6,15,11,d.k+7,.56,HF.stein);wolle(0,-40,36,19,3,null,96);wolle(-26,-26,10,9,5);wolle(30,-28,9,9,6);glocke(-34,-20,.62);se(-44,-36,-24,-34,3,3);zettel(26,-34,'49',E.gelb);br(50,4,51,-30,5,HO,.5,2);ta(44,-60,86,28,Z1('stein1','stein2'),B2(d.k%30,-.03));heu(8,3,26,3,4,40)},
 // Gegenüberstellung: Messlatte, drei Plätze. Auf dem dritten hängt ein Spiegel
 verdacht:function(d){var i,x;for(i=0;i<6;i++)br(-96,-32-i*17,96,-32-i*17,18,HF.brett,.24+zf(i,2,d.k)*.06,d.k+i,{nagel:[6,184]});for(i=0;i<6;i++){for(x=-90;x<91;x++)if(hs(x>>1,i,3)>.2)ka(x,-36-i*15,1,i%2?1:2,E.kreide[i%2?0:1]);H.wort(String(4+i),-84,-48-i*15,1,E.kreide[2])}balken(-101,6,-100,-134,12,.52,d.k+9);balken(101,6,100,-134,12,.42,d.k+10);
  ta(0,-160,186,38,[[H.t('reihe1'),2],[H.t('reihe2'),1]],{k:d.k%50,schief:.012});
  // Verdächtiger 1: Wolfsmaske aus Holz; 2: Löffel und Beil; 3: du
  [-58,4,64].forEach(function(q,k){br(q-22,-28,q+22,-28+zf(k,1,5)*3,16,BB,.76,k+20,{zack:2});H.wort(H.t(['v1','v2','v3'][k]),q,-37,1,HO[0])});
  se(-74,-88,-96,-98,2,2);se(-42,-88,-20,-98,2,2);kl(-58,-78,17,13,BB,{v:.6,rau:.03});kl(-58,-65,8,11,BB,{v:.7,rau:.03});[-1,1].forEach(function(s){for(i=0;i<16;i++)ka(-58+s*13-i*.4,-105+i,i*.8+1,1,BB[s<0?6:4]);kl(-58+s*7,-79,4,2.6,DK,{v:.1,rau:0});br(-58+s*3,-62,-58+s*15,-70,1.4,HO,.2,1)});kl(-58,-57,4,3,DK,{v:.2,rau:0});for(i=-2;i<3;i++)ka(-59+i*3,-53,2,3,KN[7]);
  br(-7,-46,-6,-84,5,HO,.8,3);kl(-6,-90,8,10,HO,{v:.8,rau:0});kl(-5,-90,4,6,HO,{v:.4,rau:0});br(15,-46,16,-96,5,HO,.72,4);br(12,-88,32,-90,20,EI,.7,5);ka(28,-98,2,17,C.rot[2]);
  for(var Y=-24;Y<=24;Y++)for(x=-18;x<=18;x++){var q=x*x/324+Y*Y/576;if(q<1)pu(64+x,-74+Y,q>.76?C.bronze[x<0?6:4]:T(E.wasser,.72+(x+Y>-7&&x+Y<1?.3:0)-Y*.008,x+30,Y+40))}
  // zu ihren Füßen: Pfotenabdruck, Holzschuhe, ein freier Platz mit Kreuz
  kl(-58,3,9,4,DK,{v:.4});[-11,-4,4,11].forEach(function(o){kl(-58+o,-5+abs(o)*.2,2.8,2.2,DK,{v:.4,rau:0})});[-9,10].forEach(function(o){kl(4+o,0,9,5,HO,{v:.7,rau:0});kl(5+o,-2,5,2.4,DK,{v:.4,rau:0})});for(i=-9;i<10;i++){ka(64+i,1+i*.4,3,2,C.rot[3]);ka(64+i,1-i*.4,3,2,C.rot[3])}},
 fels:function(d,b){var g=(d.r?.78:.7)+hs(d.k,1,2)*(d.r?.08:.6),r=HF.stein;fels(24*g,-13*g,28*g,18*g,d.k+3,.44,r);fels(-8*g,-26*g,36*g,30*g,d.k,.54,r);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56,r);if(GN)for(var i=0;i<9;i++)kl((-30+i*7)*g,(-46+abs(i-3)*4)*g,7*g,4*g,E.moos,{k:i+d.k,v:.6,rau:.5})},
 // Dornbusch: der ehrlichste Friseur der Gegend
 dorn:function(d){var i,g=.8+hs(d.k,1,3)*.3;for(i=0;i<9;i++){var a=-PI/2+(i-4)*.3;br((i-4)*3,3,cos(a)*62*g,sin(a)*56*g,5,KT?E.grau:E.eiche,.42,d.k+i,RU);br(cos(a)*34*g,sin(a)*30*g,cos(a+.5)*64*g,sin(a+.5)*52*g,3,E.eiche,.5,d.k+i+9,RU)}for(i=0;i<120;i++){a=PI+hs(i,1,d.k)*PI;var q=.4+sqrt(hs(i,2,d.k))*.62,x=cos(a)*66*g*q,y=sin(a)*58*g*q-3;kl(x,y,4,3,KT?E.moos:E.laubB,{k:i,v:.56-x/300+(-y-30)/220,rau:.4});if(i%9===0){pu(x+4,y-2,KN[6]);pu(x+5,y-3,KN[5])}}for(i=0;i<8;i++)wolle(zf(i,3,d.k)*104*g,-14-hs(i,4,d.k)*36*g,4+hs(i,5,d.k)*4,3.4,i,null,6)},
 huerden:function(d){for(var i=0;i<3;i++){br(-52+i*10,2-i*2,-34+i*10,-70-i*3,6,HF.holz,.5,i,RU);br(34+i*10,2-i*2,46+i*8,-68-i*3,6,HF.holz,.42,i+4,RU)}hurde(0,2,54,48,d.k%50);wolle(-20,-50,6,4,2);heu(0,5,54,4,3,60)},
 baum:function(){}};
function stumpf(g,k){var i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-abs(i-2))*2,8*g,.44,k+i);br(0,2,0,-24*g,32*g,E.eiche,.5,k,RU);kl(0,-24*g,16*g,7*g,HO,{v:.76,rau:.05,k:k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)du(cos(a)*i*g,-24*g+sin(a)*i*.42*g,.82)}
function korb(x,y,b,h,k){for(var j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(var i=-w;i<w;i++)pu(x+i,y-h+j,T(E.korb,.6-i/w*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)-(j>h-4?.18:0),i+80,j))}wolle(x,y-h-2,b*.44,7,k)}
function minze(x,y,k){for(var i=0;i<4;i++){var a=(i-1.5)*7,h=14+hs(i,k,1)*12;br(x+a*.4,y,x+a,y-h,2,E.minze,.3,i);for(var j=0;j<4;j++)[-1,1].forEach(function(s){kl(x+a*(.55+j*.15)+s*(4-j*.8),y-h*(.3+j*.24),3.2-j*.4,2.2,E.minze,{v:.7-s*.16,rau:.1,k:i+j})})}}
function stelze(x,y,X,Y,t){br(x,y-6,X,Y,5,HO,.66,3,RU);kl(x,y-4,10,5,HO,{v:.56,rau:0});[-8,-3,3,8].forEach(function(o){kl(x+o,y+1-abs(o)*.15,2.8,2.8,HO,{v:.66,rau:0});pu(x+o,y+4,EI[6])});se(x-7,y-7,x+8,y-9,0,2);zettel((x+X)/2,(y+Y)/2-4,t)}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 topf:[1630,392,130,120,function(){var i,x,y;balken(-40,4,-4,-104,6,.5,1);balken(40,4,4,-104,6,.42,2);br(0,-100,0,-62,2,EI,.5,3);kl(0,-6,24,7,E.glut,{v:.56,rau:.3});for(i=0;i<5;i++)br(-24+i*10,2,-10+i*6,-9,6,E.eiche,.34,i,RU);for(y=0;y<36;y++){var w=26*sqrt(max(.1,1-pow(max(0,y-14)/24,2)));for(x=-w;x<=w;x++)pu(x,-52+y,T(EI,.4-x/w*.24+(x<-w*.4&&x>-w*.6?.16:0)+ro(x/5,y/5,3)*.2,x+60,y))}kl(0,-52,25,5,E.schlamm,{v:.7,rau:0});wolle(-9,-55,6,3,2,null,6);br(4,-52,16,-66,3,KN,.8,1,RU);kl(16,-67,3,3,KN,{v:.8,rau:0});kl(19,-65,3,3,KN,{v:.76,rau:0});ta(0,-24,98,28,Z1('topf1','topf2'),B2(7,-.02))},1],
 stelzen:[1700,408,90,110,function(){stelze(-16,0,-8,-90,'L');stelze(14,2,8,-88,'R')},1],
 wegweiser:[612,1296,170,120,function(){br(0,4,1,-104,9,HO,.5,1,{rund:1});ta(8,-104,138,28,[[H.t('weg1'),1],[H.t('weg2'),1]],{k:3,schief:.02});for(var i=0;i<14;i++)ka(78+i,-90-(14-i),1,(14-i)*2,HO[6]);ta(-6,-70,78,16,Z1('weg3'),B2(9,-.05));kl(10,2,12,5,C.stein,{v:.5})},1],
 tatort:[TAT[0],TAT[1]+40,200,70,function(){[[-88,-58],[-84,-2],[84,2],[88,-54]].forEach(function(p,i){br(p[0],p[1]+4,p[0]+1,p[1]-20,5,HO,.6,i,{rund:1})});se(-84,-16,84,-12,5,3);se(-88,-72,-84,-16,2,3);se(88,-68,84,-12,2,3);for(var i=0;i<6;i++)ka(-70+i*27,-13+sin(i/5*3.1)*5,8,9,i&1?E.gelb[2]:C.rot[3]);ta(0,-10,108,28,Z1('tat1','tat2'),B2(4,.02));[[-30,-46],[14,-58],[44,-40]].forEach(function(p,i){br(p[0]-6,p[1],p[0]+6,p[1],12,E.gelb,.6,i);H.wort('ABC'[i],p[0],p[1]-7,1,HO[0])})},1],
 grab:[1796,1330,130,80,function(){kl(4,-1,42,8,FA.pfad,{v:.5,rau:.2});fels(0,-25,34,30,4,.6,HF.stein);kl(0,-28,25,18,HF.stein,{v:.7,rau:.04});H.wort(H.t('grab1'),0,-42,1,HO[0]);H.wort(H.t('grab2'),0,-28,1,HO[1]);minze(-44,3,1);minze(45,3,2)},1],
 kleider:[1226,1322,180,104,function(){balken(-72,4,-70,-88,7,.52,1);balken(72,4,70,-88,7,.44,2);br(-78,-84,78,-86,6,HO,.66,3,RU);[-46,0,46].forEach(function(q,i){br(q-14,-68,q,-78,3,HO,.6,i,RU);br(q,-78,q+14,-68,3,HO,.5,i+3,RU);ka(q-1,-85,2,8,EI[5]);wolle(q,-46,15+i*2,20+i*2,i+3);wolle(q-14-i,-56,6,8,i+7);wolle(q+14+i,-56,6,8,i+9);zettel(q+4,-26,['L','XL','XXL'][i])});ta(0,-116,142,28,Z1('kleid1','kleid2'),B2(5,-.015))},1],
 bett:[286,1262,130,56,function(){br(-46,-3,46,-5,26,LE,.44,1,{zack:3});for(var i=0;i<9;i++)ka(-30+i*9,-17,4,25,C.rot[i&1?2:4]);kl(-44,-13,17,10,E.wolle,{v:.66,rau:.06});kl(-40,-14,8,3,E.wolle,{v:.6,rau:.2});br(50,4,51,-26,5,HO,.5,2);ta(38,-52,100,28,Z1('bett1','bett2'),B2(6,.03))}],
 halsband:[1524,1122,90,70,function(){br(0,3,0,-44,7,HO,.54,1,RU);for(var a=0;a<TAU;a+=.05)ka(cos(a)*13,-34+sin(a)*6,3,4,LE[a>PI?2:4]);for(a=.4;a<3;a+=.5)ka(cos(a)*13,-33+sin(a)*6,2,2,EI[6]);ta(0,-22,78,15,Z1('hund'),B2(8,.04))}],
 wolffrei:[1902,1290,130,90,function(){br(-30,4,-29,-60,6,HO,.5,1);br(34,4,33,-60,6,HO,.44,2);ta(2,-74,122,17,Z1('frei1'),{k:3,schief:.01});ta(4,-50,70,15,Z1('frei2'),B2(4,-.06));br(-26,-2,20,-7,14,BB,.6,2,{zack:3});H.wort('YEAR 1',-3,-12,1,HO[1],-.1)},1],
 friseur:[236,520,120,100,function(){DING.dorn({k:5});ta(2,-22,104,16,Z1('friseur'),B2(3,-.03))},1],
 besteck:[1356,1300,60,40,function(){stumpf(.7,3);br(-8,-18,-8,-34,3,EI,.7,1);ka(-11,-38,1,7,EI[6]);ka(-8,-38,1,7,EI[6]);ka(-5,-38,1,7,EI[6]);br(2,-18,2,-30,3,HO,.5,2);br(3,-29,3,-42,5,EI,.7,3);br(10,-22,20,-14,9,KN,.8,4,{zack:3});ka(13,-19,3,3,C.rot[3])}],
 lupe:[1330,690,50,30,function(){br(6,-3,22,2,4,HO,.6,1,RU);for(var a=0;a<TAU;a+=.05)ka(-5+cos(a)*11,-8+sin(a)*8,2,2,C.bronze[a>PI?6:3]);for(var y=-6;y<=6;y++)for(var x=-9;x<=9;x++)if(x*x/81+y*y/38<1&&(x+y>-4&&x+y<0))pu(-5+x,-8+y,E.schnee[5])}],
 brief:[1496,440,60,30,function(){br(-22,-6,22,-8,24,KN,.8,1,{zack:3});H.wort(H.t('brief1'),0,-20,1,HO[0]);H.wort(H.t('brief2'),0,-10,1,C.rot[1])},1],
 pulli:[700,1246,90,50,function(){br(-22,-14,22,-16,22,C.rot,.54,1);[-18,-6,8,20].forEach(function(q,i){br(q,-6,q+(i-1.5)*3,5,8,C.rot,.46,i)});for(var i=0;i<3;i++)ka(-20,-24+i*7,42,2,E.wolle[5]);kl(26,-22,5,4,C.rot,{v:.3,rau:0})}],
 knaeuel:[1060,1080,60,30,function(){kl(0,-10,12,11,C.rot,{v:.56,rau:0});for(var t=-9;t<10;t+=3)for(var a=-9;a<9;a++)if(a*a+t*t<100)du(a,-10+t+a*.4,.76);br(-14,-24,8,-4,2.6,KN,.8,1,RU);br(14,-25,-6,-3,2.6,KN,.76,2,RU);se(9,-3,26,1,3,2)}],
 abakus:[250,680,80,44,function(){br(-26,2,-26,-32,5,HO,.6,1);br(26,2,26,-32,5,HO,.5,2);br(-29,-32,29,-32,5,HO,.66,3);br(-29,1,29,1,5,HO,.56,4);for(var r=0;r<3;r++){ka(-24,-24+r*8,48,1,EI[5]);for(var i=0;i<(r===2?4:6);i++)kl(-19+i*6+(r&1)*8,-24+r*8,2.8,3.4,r===1?C.rot:E.wolle,{v:.6,rau:0})}kl(37,1,3,3,E.wolle,{v:.6,rau:0})}],
 panfloete:[1600,890,50,24,function(){for(var i=0;i<7;i++){br(-15+i*5,-1,-15+i*5,-20+i*2,5,C.stroh,.66-i*.03,i,RU);ka(-17+i*5,-21+i*2,4,2,DK[1])}br(-18,-9,18,-7,4,LE,.5,9)}],
 glocke:[770,640,40,30,function(){glocke(0,-13,.9);ka(-3,-4,3,2,C.rot[2]);ka(6,1,4,2,C.rot[1]);se(6,-26,18,0,3,2)}],
 schlappen:[610,770,70,20,function(){[-24,-9,8,23].forEach(function(q,i){kl(q,-4,6,4,C.rot,{v:.5,rau:0});kl(q-1,-6,4,2,E.wolle,{v:.7,rau:.2,k:i})})}],
 zahnstocher:[1790,770,80,20,function(){br(30,-9,-30,-2,4,HO,.76,1,{spitz:14});wolle(-14,-5,6,4,2,null,7)}],
 fell:[470,780,120,34,function(){wolle(0,-9,42,13,4,null,110);[[-38,-18],[-38,2],[38,-18],[38,2]].forEach(function(p,i){wolle(p[0],p[1]-1,8,4,i,null,9)});zettel(6,-6,'12')}],
 minzglas:[960,1296,60,40,function(){for(var y=0;y<24;y++)for(var x=-17;x<=17;x++)pu(x,-y,T(E.minze,.6-x*.02+(x===-12?.3:0),x+20,y));ka(-18,-28,37,5,HO[6]);br(-16,-11,17,-11,11,KN,.8,1);H.wort(H.t('minze'),0,-18,1,E.minze[0])}],
 krummstab:[1420,770,90,20,function(){br(-36,-2,4,-5,4,HO,.66,1,{rund:1,zack:3});stab(12,-3,28,-7,6,4,1)}],
 mausloch:[1008,398,60,30,function(){for(var y=-15;y<0;y++)for(var x=-9;x<9;x++)if(y>-8||x*x+(y+8)*(y+8)<76)pu(x,y,DK[y>-3?2:0]);br(12,2,12,-18,2,HO,.5,1);br(9,-19,24,-19,2,HO,.6,2);for(x=0;x<3;x++)ka(13+x*4,-17,3,6-x,[C.rot[3],E.wolle[6],E.gelb[2]][x])},1],
 knochen:[330,770,60,20,function(){br(-20,-2,14,-8,4,KN,.74,1,RU);[[-21,-5],[-22,0],[15,-11],[17,-6]].forEach(function(p){kl(p[0],p[1],3,3,KN,{v:.78,rau:0})});br(20,0,32,-3,9,KN,.8,3,{zack:3})}],
 schemel:[640,664,50,26,function(){kl(0,-14,15,4,HO,{v:.68,rau:0});br(-9,-12,-13,3,4,HO,.54,1);br(9,-12,13,3,4,HO,.46,2);schere(-2,-19,.5,.1)}],
 schleife:[1090,560,50,24,function(){kl(-9,-9,9,6,C.rot,{v:.56,rau:.1});kl(9,-9,9,6,C.rot,{v:.48,rau:.1});kl(0,-9,4,4,C.rot,{v:.7,rau:0});br(-2,-6,-9,2,4,C.rot,.5,1);br(2,-6,9,2,4,C.rot,.44,2);H.wort('1',0,-28,1,HO[0])}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: eingefallene Mauer, Steine und hohes Gras am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[70,340,640,1360,1660,1970].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(320,130,160,110,function(){if(i%3===0){mauer(-140,40+hs(i,S.s,72)*60,4,44,i*9);for(var a=0;a<6;a++)fels(80+a*12,-4-(a%3)*7,10,8,i+a,.42,HF.stein);wolle(-60,-62,10,6,i)}else fels(-10,-12,42+hs(i,S.s,71)*14,30,i+40+S.s,.38,HF.stein);
  for(var j=0;j<38;j++)for(var a=0,h=14+hs(i,j,3)*26,w=zf(i,j,4)*1.2;a<h;a++){var X=-146+j*7.8+w*a+w*a*a/h*.4;ka(X,4-a+a*a/h*.3*abs(w),a>h-5?1:3,1,FA.gras[min(6,1+a/h*4.6|0)]);if(h>34&&a>h-5&&GN)ka(X-1,4-a,3,2,E.wolle[6])}},{umriss:1,schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}
// ── Beute: Wollballen und Schafe in Weidenkörben, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
function ware(g,f){haufenbild(g,function(){br(-47,2,47,2,7,HO,.5,1,{zack:3});if(f===2){ballen(0,-50,20,18,5);ballen(-23,-26,22,21,2);ballen(23,-26,22,21,3);ballen(-25,-1,23,21,1);ballen(23,-1,23,21,4,E.wolle);ka(16,-15,14,9,C.rot[3]);kl(47,-1,5,4,E.wolle,{v:.7,rau:.2})}
 else if(f===1){ballen(-20,-1,24,22,1);wolle(24,-6,18,10,3);se(4,2,44,2,3,3)}
 else{wolle(-24,-3,9,5,3);kl(6,0,4,3,E.wolle,{v:.7,rau:.2});kl(30,-1,5,3,E.wolle,{v:.66,rau:.2});se(-10,-3,26,-2,5,3);se(-6,0,34,0,3,3)}})}
// Weidenkorb mit Deckel: Es quillt aus jeder Ritze. Was drin ist, sieht man nicht, es kaut
function schafkorb(x,y,w,h,k,nr){for(var i=3-w;i<w-2;i++)for(var j=0;j<h;j++)pu(x+i,y-j,E.korb[j<h-8?(i>>2)+(j>>2)&1?2:3:0]);hurde(x,y,w,h-9,k);wolle(x-2,y-h-1,w*.84,6,k);wolle(x+(k%2?w-3:3-w),y-9,4,3,k,null,5);br(x-w-1,y-h-7,x+w+1,y-h-8,5,HO,.76,k,{zack:1});se(x-w*.5,y-h-9,x-w*.5+3,y-h+3,0,3);se(x+w*.5,y-h-9,x+w*.5+3,y-h+3,0,3);br(x-8,y-h*.5+2,x+8,y-h*.5+2,14,E.gelb,.7,k);H.wort(String(nr),x,y-h*.5-6,1,DK[0])}
function schafe(g,f){haufenbild(g,function(){if(f===2){schafkorb(2,-33,23,23,3,1);schafkorb(-26,1,24,25,5,2);schafkorb(26,1,24,25,8,4);wolle(0,1,7,4,2,null,8)}
 else if(f===1){schafkorb(-24,1,24,25,5,2);br(10,-4,44,-12,22,E.korb,.56,4,{zack:3});for(var i=0;i<5;i++)br(12+i*8,4-i*2,10+i*8,-14-i*2,2,HO,.4,i);zettel(28,2,'3?');wolle(4,1,8,4,3,null,8)}
 // leer: Korb umgekippt, Deckel daneben, das Schild zeigt 0
 else{hurde(-20,0,24,20,5);for(var x=-22;x<20;x++)for(var y=-3;y<3;y++)pu(x-20,-23+y,DK[2]);br(14,1,46,-4,8,HO,.66,4,{zack:3});zettel(-20,-10,'0');wolle(10,1,6,3,3,null,6);wolle(34,-8,5,3,4,null,6)}})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,h=S.L;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Wollflocken treiben über den Platz
 teil(1240,960,140,44,70,38,10,6,2.6,false,function(i){if(i)for(var j=0;j<5;j++){var q=i/10*(.8+j*.06)+j*.05;if(q>.98)continue;var x=-62+q*122,y=-6-sin(q*3.14)*(12+j*3)-j*2,r=2.4+hs(j,1,3)*2;kl(x,y,r*1.2,r,E.wolle,{v:.72,rau:.3,k:j});kl(x+r,y+1,r*.7,r*.7,E.wolle,{v:.6,rau:.3,k:j+3})}});
 // Glocke am Tor bimmelt
 teil(TOR,D[3].y-248,44,56,22,6,8,7,3.1,false,function(i){var a=sin(i/8*TAU)*.34;se(0,0,sin(a)*10,cos(a)*9,0,2);glocke(sin(a)*22,cos(a)*22,1)},1);
 // Der rechte Torflügel schwingt: Eben ist jemand gegangen
 teil(TOR+97,D[3].y,60,108,6,100,6,6,4.4,false,function(i){var w=[26,34,44,48,40,31][i],q=[6,4,1,0,2,5][i];for(var j=0;j<4;j++)br(0,-22-j*21,w,-22+q-j*(21+q*.3),8,E.korb,.5,j,{zack:2});br(0,-4,0,-96,7,HF.holz,.5,4,RU);br(w,q,w,-94-q,6,HF.holz,.46,5,RU)},1);
 // Der Nachtwächter wacht: z, Z, Z
 teil(D[5].x-6,D[5].y-116,46,76,12,70,8,3,0,false,function(i){for(var j=0;j<3;j++){var q=(j+i/8)/3;H.wort(q<.4?'z':'Z',4+q*22+sin(q*6)*4,-8-q*58,q<.66?1:2,E.kreide[q>.86?1:3])}});
 // Rauch aus dem Ofenrohr
 teil(D[5].x-60,D[5].y-238,44,62,18,58,8,5,0,false,function(i){for(var j=0;j<5;j++){var q=(j+i/8)/5,r=3+q*6,cx=sin(q*5+3)*4+q*8,cy=-q*46;for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var e=(X*X+Y*Y)/(r*r);if(e<1+(rau((X+cx)/4+40,(Y+cy)/4+40,j)-.5)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,3)>.2+q*q)pu(cx+X,cy+Y,T(E.rauch,.66-X/r*.16-Y/r*.24-q*.1,X+40,Y+40))}}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'sheep-farm',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b);BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);weide(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'wool',x:768,y:1036,r:42,male:function(g,f,h){an(h||H);HF=HF||H.FASSUNG['gruen'];ware(g,f)}},{w:'sheep',x:914,y:1034,r:48,male:function(g,f,h){an(h||H);HF=HF||H.FASSUNG['gruen'];schafe(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ti=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16],r=b.zeit==='abend'?[1,.3,.1]:[1,.36,.06];return k?{quellen:[{x:1840,y:272,r:260,farbe:f,kraft:k},{x:1630,y:380,r:170,farbe:r,kraft:k},{x:610,y:262,r:240,farbe:f,kraft:k},{x:ti.x+63,y:ti.y-90,r:300,farbe:f,kraft:k}]}:{}}
});
function fassung(b){FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[b.fassung]||H.FASSUNG['gruen']}
})(typeof self!=='undefined'?self:globalThis);

