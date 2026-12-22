// WAS DIE DATEI TUT: Kampfbild „Gold Panner“ (RZ15, RAUBZUG_FAHRPLAN.md): Ein Vermögen, verdünnt mit sehr viel Fluss. Strich, Maßstab und Licht wie das Musterbild iron-mine.js, Bausteine von dort.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Ufer, Fluss und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  Weg des Wassers: Fluss (oben, fließt nach links) → Wasserrad hebt es → Waschrinne auf Böcken → Auslauf → umgeleiteter Bach (bach(), flach und klar, man watet hindurch) → unten hinaus
//  Weg des Golds: Löcher in Reihen → Wiege, Sieb, Sandhalde → Waage → Beutel unter dem Bettgestell (beute). Vom Fluss bleibt am Ende ein Beutel.
//  Kiesel: zwei Kacheln, einmal gerechnet (kieselkachel), im Bach dieselben Kiesel in Wasserfarben. Kleinkram: KLEIN, rund drei Viertel liegen je Wäsche da (Seed).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 pfad:F('33291c 463926 5a4a31 6c5a3d 7d694a 8f7a59 a38e6b b9a582'),sand:F('392c19 524026 6a5433 806841 957c52 a99166 bea87e d4c199'),
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),gischt:F('9cc4c4 c4dedb e6f3f0 fbfffd'),
 gold:F('6b3d08 9a6410 c88f1c eab935 ffe071 fff6c4'),gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),tuch:F('4b3d2a 6b5a40 8b7857 a8956f c0ae88 d6c7a3 e8dec2'),
 matsch:F('23180e 35261a 473526 5a4533 6d5642 816a54'),nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),laub:F('16240f 223617 31491f 435f2a 587638 728f4c 93ad68'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565')};
var FASS={
 gruen:{kies:F('38352d 4d483d 615b4d 746d5c 877f6b 9a917c b0a68f c9c0a9'),fels:F('26262a 3a3a3e 505052 686764 807e78 98958c b0aca0 c8c4b7'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),
  flach:F('17353b 20464c 2b595d 396c6e 4b807e 63958f 82ada2 abcabd'),tief:F('0c2630 11333d 18424c 21535d 2d666e 3f7c80 5e9896 90bcb6'),fern:['7a9db0','5f8390','4b6c70'],busch:'laub'},
 trocken:{kies:F('4a3522 60472f 765a3e 8b6d4d 9f805e b39471 c8ab88 ddc4a3'),fels:F('2f2118 4a3423 674a32 856343 a07c56 b9966e cfaf88 e2c7a3'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),pfad:F('422c1b 573b25 6d4c31 82603f 96734e aa875f bd9b73 cfb08a'),
  flach:F('1f3a34 2b4d44 395f52 4a7262 5f8673 799a85 9ab39d c1d0bb'),tief:F('122a27 1a3a35 244b44 315d54 417066 57857a 7a9f92 a7c0b2'),fern:['c9a078','a97d59','84604a'],busch:'dorn'},
 kalt:{kies:F('2f343a 41474e 545b62 676f76 7b838a 90979d a7adb2 c1c7ca'),fels:F('1f232a 323943 48515d 616b77 7c8691 97a1aa b3bbc2 cfd5d9'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),pfad:F('2c2622 3f3731 534840 675a4f 7a6c60 8e8073 a39689 bab0a4'),
  flach:F('152c3d 1e3d51 2a4f66 39627b 4d778f 688da3 8ba8b9 b5c8d3'),tief:F('0b1e2e 112b3e 193a50 234b63 315e77 45748c 648fa4 96b4c2'),sand:F('33302c 48443d 5d584f 726c61 878074 9c9588 b1aa9d c8c2b6'),fern:['a3b2c4','8595a9','64748a'],busch:'nadel'}};

// Farben zwischen Kies und Wasser: seicht und halb tief, so bleibt der Bach klar
Object.keys(FASS).forEach(function(k){var f=FASS[k];function misch(q){return f.flach.map(function(c,i){var a=f.kies[Math.max(0,i-1)],m=function(s){return(c>>s&255)*q+(a>>s&255)*(1-q)|0};return pack(m(0),m(8),m(16))})}f.seicht=misch(.36);f.halb=misch(.7)});

// ── Szene: reine Rechnung ──
var BACH=[[676,384],[716,470],[806,560],[950,640],[1110,716],[1212,840],[1262,1000],[1300,1150],[1380,1300],[1480,1470]],ARM=[[850,590],[930,730],[1010,850],[1120,960],[1262,1050]];
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(15),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'zelt',x:j(604,8),y:j(1068,8),r:52,mb:340,mh:290},
  {typ:'halde',x:w===4?j(500,8):j(420,14),y:j(586,8),r:48,mb:300,mh:240},
  {typ:'wiege',x:w===4?j(660,4):j(592,8),y:j(530,4),r:36,mb:240,mh:200},
  {typ:'sieb',x:j(1236,14),y:j(500,8),r:40,mb:260,mh:240},
  {typ:'waage',x:w===4?j(420,8):j(346,12),y:w===3?j(1020,8):j(1124,12),r:46,mb:280,mh:240},
  {typ:'nugget',x:j(1706,24),y:j(936,8),r:42,mb:280,mh:220},
  {typ:'block',x:j(330,20),y:j(930,8),r:34,mb:240,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'amt',x:282,y:370,mb:320,mh:330},{typ:'tafel',x:496,y:374,mb:300,mh:320},{typ:'rinne',x:1040,y:378,mb:800,mh:360},{typ:'rad',x:1492,y:374,mb:380,mh:330},{typ:'abort',x:1728,y:362,mb:260,mh:320}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=470+z()*40;y<(w===3?1180:1350);y+=120+z()*90)D.push({typ:['baum','stumpf','fels','baum','busch','busch'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:300,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 344+6*Math.sin(x/150+S.s%6)+(rau(x/38,2,S.s)-.5)*18}      // Ufer des Flusses, hinter der Kampffläche
function drueben(x){return 226+5*Math.sin(x/210+S.s%5)+(rau(x/60,3,S.s)-.5)*12}      // anderes Ufer
function strecke(W,x,y,f){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*f))}return d}
function bach(x,y){var n=(rau(x/80,y/60,S.s+31)-.5)*56,i=rau(x/52,y/27,S.s+33),d=Math.max(58+n+Math.max(0,y-1100)*.09-strecke(BACH,x,y,1),36+n*.8-strecke(ARM,x,y,1));return i>.7&&y>440?d-(i-.7)*330:d}      // > 0: im Bach

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// Kieselkachel, läuft an den Rändern weiter: h = Licht auf dem Stein (Fuge dunkel), v = Ton des Steins
function steine(n,bw,bh,s){var mx=n/bw|0,my=n/bh|0,h=new Float32Array(n*n),v=new Float32Array(n*n);for(var y=0;y<n;y++)for(var x=0;x<n;x++){var u=x/bw,w=y/bh,I=Math.floor(u),J=Math.floor(w),a=9,b=9,ax=0,ay=0,t=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var ii=(i+mx)%mx,jj=(j+my)%my,dx=u-i-.12-hs(ii,jj,s)*.76,dy=w-j-.12-hs(ii,jj,s+1)*.76,r=.75+hs(ii,jj,s+2)*.6,d=Math.sqrt(dx*dx+dy*dy)/r;if(d<a){b=a;a=d;ax=dx;ay=dy;t=hs(ii,jj,s+3)}else if(d<b)b=d}
  var R=.4+t*.16,e=Math.min(R-a,(b-a)*.6);if(e<0){h[y*n+x]=e>-.09&&ax+ay>0?-.75:-.16+(hs(x,y,s+5)-.5)*.3;v[y*n+x]=0}else{h[y*n+x]=-ax*.7-ay+(e<.07?-.2:.14);v[y*n+x]=t-.46}}return{n:n,h:h,v:v}}

// ── Himmel, Berge, anderes Ufer, Fluss ──
function himmel(b){var ab=b.zeit==='abend',tr=FA===FASS.trocken,ka=FA===FASS.kalt||b.schnee,r=(ab?'6a5a78 a56f6c d98c56 f0b069':tr?'5f9fc0 86b8cb b4d0cc e4dfc0':ka?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y,fx=1130+(S.z-.5)*160,fy=150;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var tal=Math.min(1,Math.abs(x-fx)/620),t=128+i*17-tal*(66-i*18)+(rau(x/(130-i*24),i,S.s+7)-.5)*84+(rau(x/21,i,S.s+8)-.5)*14;for(var y=Math.max(0,t|0);y<246;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(ka&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}if(i===2&&x===Math.round(fx))fy=t}});
 // ferner Wasserfall: von dort kommt das Gold, sagen alle
 for(y=(fy|0)+9;y<234;y++){var br=2.4+(y-fy)*.045,m=fx+Math.sin(y/11)*1.6;for(x=Math.floor(m-br-3);x<=m+br+3;x++)if(Math.abs(x-m)<br)P(x,y,E.gischt[hs(x,y>>3,4)<.35?1:3]);else ton(x,y,.72)}
 // Baumreihe am anderen Ufer, zwei Lagen
 var R=E[FA.busch];for(var l=0;l<2;l++)for(x=0;x<B0;x++){var u=drueben(x)+1,bu=FA.busch==='nadel',q=bu?Math.abs((x+l*9)%22-11)/11*20:Math.pow(Math.abs((x+l*17+rau(x/40,l,5)*20)%46-23)/23,2)*14,h=(tr?20:34)-l*13+(rau(x/70,l,S.s+21)-.5)*(tr?46:34)-q;if(h<3)continue;for(y=Math.floor(u-h);y<u;y++){var t=(y-u+h)/h;P(x,y,T(R,.62-l*.12-t*.42+(rau(x/4,y/3,S.s+22)-.5)*.6+(t<.12?.12:0),x,y));if(ka&&t<.3&&rau(x/5,y/3,9)>.4)P(x,y,E.schnee[4])}}}
function fluss(b){var s=S.s,eis=!!b.schnee,K=kachel(256,4,s+40);for(var x=0;x<B0;x++){var o=drueben(x),u=fuss(x)+2,h=u-o;for(var y=Math.floor(o);y<u;y++){var t=(y-o)/h,v=.42-t*.08+(rau((x+y*2)/(60+t*20),Math.sqrt(t)*26+x/900,s+41)-.5)*.46+K.l[(y&255)*256+(x&255)]*.1,r=FA.tief,ru=u-y;
   if(t<.16)v=v*.6-.05+(rau(x/5,y/9,s+42)-.5)*.3;                                    // Spiegelung der Bäume
   var st=rau((x+y*3)/70,Math.sqrt(t)*20+x/700,s+43);if(st>.78&&hs(x>>2,y>>1,6)<.75){r=E.gischt;v=(st-.78)*3}else if(st>.72)v+=.16
   if(ru<20){r=FA.flach;v=.34+(20-ru)*.012+(rau(x/7,y/4,s+44)-.5)*.5}if(ru<3+rau(x/9,1,s)*3){r=E.gischt;v=.5}
   if(eis&&(ru<14+rau(x/20,2,s)*18||t<.14+rau(x/30,4,s)*.12)){r=E.schnee;v=.5+(rau(x/9,y/4,s)-.5)*.3}
   P(x,y,T(r,v,x,y))}
  for(y=Math.floor(o)-3;y<o+1;y++)P(x,y,T(FA.kies,.36+(hs(x>>1,y,8)-.5)*.4,x,y))}}

// ── Boden ──
var MAT,LOCH;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 var W1=[[900,1160],[800,1090],[740,930],[720,790],[600,560],[560,400]],W2=[[1040,712],[1230,640],[1420,520],[1650,430],[1728,380]],ha=S.L[1];
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=30+rau(x/70,y/60,s+1)*34-Math.min(strecke(W1,x,y,1.2),strecke(W2,x,y,1.2)+8);if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);
  var ra=Math.min(x,B0-x)/300,ru=(Z0-y)/210;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.34+Math.max(0,1-ru)*.26-(FA===FASS.trocken?.08:0);      // Bewuchs
  fe[2][o]=rau(x/210,y/100,s+5)*.7+rau(x/60,y/34,s+6)*.3;                                                              // fein oder grob
  fe[3][o]=rau(x/200,y/110,s+7)*.6+rau(x/52,y/30,s+8)*.4+Math.max(0,1-Math.hypot((x-ha.x-30)/250,(y-ha.y)/130))*.34;      // Schwemmsand
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.09;                                                 // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;fe[7][o]=Math.max(-90,bach(x,y),52-Math.hypot((x-676)*.8,(y-398)*1.5),44-Math.hypot((x-1492)*.42,(y-342)*1.25))}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),SK=steine(312,13,8,s+70),SG=steine(330,30,18,s+74),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,o4=(y%SK.n)*SK.n,o5=(y%SG.n)*SG.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,q=o4+x%SK.n,q2=o5+(x+(y/SG.n|0)*97)%SG.n,m=0,v,r=FA.kies,na=Math.max(z[5]>-59?z[5]+(a2-.5)*30:-99,z[7])+fr*13;
   if(na>0){var t=na>58?1:na/58;m=5;r=na<15+a2*13?FA.seicht:na<31+a2*14?FA.halb:FA.flach;v=.55-t*.12+(SK.h[q]*.24+SK.v[q]*.24)*(1-t*.5)+(z[2]>.5?(SG.h[q2]*.2+SG.v[q2]*.2)*(1-t*.4):0);
    // Kräusel quer zur Strömung, ruhig; am Rand ein heller Saum
    var w=Math.sin((y*1.0-x*.42)*.21+a2*7+z[4]*50);if(w>.88)v+=.17;else if(w<-.93)v-=.06;if(na<2.6&&a1>.4){r=E.gischt;v=a1*.5}else if(na<5)v+=.12;if(schnee&&na<10+a2*12){r=E.schnee;v=.62+l2*.3;if(na>7+a2*12)v-=.3}}
   else if(z[0]+fr*24>0){m=1;r=FA.pfad||E.pfad;v=.54+l1*.2+l2*.3+(a3-.5)*.08+(z[2]>.5?SK.h[q]*.1:0)}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[3]+fr*.24>.63||na>-15){m=4;r=FA.sand||E.sand;v=.6+l1*.22+l2*.26+(a3-.5)*.08+Math.sin((y*1.2+x*.18)*.33+a2*5)*.035}
   else{var g=z[2]+fr*.16;if(g>.6&&SG.v[q2]){m=3;v=.54+SG.h[q2]*.2+SG.v[q2]*.26+l3*.08;if(SG.v[q2]>.3)r=FA.fels}else{g=g<.36?.35:g<.44?.7:1;v=.54+(SK.h[q]*.2+SK.v[q]*.24)*g+l2*.17+l1*.06;if(SK.v[q]>.34)r=FA.fels}}
   if(schnee&&m!==5&&na<-16&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(m!==5&&m!==6&&na>-24)v-=na>-13?.2:.09;MAT[o]=m;                                      // nasser Rand
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m&&m!==5&&n!==5){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.07}else if(n!==m&&m===5)v-=.16}
   var df=y-F0[x];if(df<16&&m!==5)v-=.2*(1-df/16);v+=z[4]*(m===5?.5:1);var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function bohle(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(rau(a/9+k,e/4,k)<.24||l/2-Math.abs(a)<hs(e+20,k,2)*5)continue;P(x,y,T(H.C.holz,v+(rau(a/26,e/2,k+1)-.5)*.3+(e<-w/2+1.6?.13:e>w/2-1.8?-.2:0),x,y));if(e>w/2-1.6){ton(x+1,y+1,.7);ton(x+1,y+2,.8)}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,n,s=S.s;
 // Löcher in Reihen: ordentlich, tief und umsonst. Jedes mit seinem Häufchen, unten steht Wasser
 LOCH=[];for(j=0;j<3;j++)for(i=0;i<5;i++)LOCH.push([356+i*66+j*9,716+j*50,i+j*5]);for(j=0;j<2;j++)for(i=0;i<4;i++)LOCH.push([1446+i*68+j*12,756+j*54,20+i+j*4]);
 LOCH.forEach(function(p){var x0=p[0]+(z()-.5)*7,y0=p[1]+(z()-.5)*5,r=17+hs(p[2],s,1)*5;m=mat(x0,y0);if(m===5||m===9||bach(x0,y0)>-46)return;p[3]=1;oval(x0+r+5,y0-5,13,8,function(x,y,u,v,q){if(q<.75||hs(x>>1,y>>1,p[2])<.5)P(x,y,T(b.schnee&&v<0?E.schnee:FA.sand||E.sand,.6-u*.16-v*.34+(rau(x/3,y/2,p[2])-.5)*.4,x,y))});
  oval(x0,y0,r+3,r*.52+2,function(x,y,u,v,q){P(x,y,T(FA.sand||E.sand,q>.76?(v>0?.62:.2):.14,x,y))});oval(x0,y0+1,r-1,r*.44,function(x,y,u,v,q){var w=v>.02+Math.sin(p[2])*.2;P(x,y,w?T(FA.flach,.34+v*.3+(Math.abs(v-.4)<.1&&u<0?.3:0),x,y):T(E.matsch,.1+(v+1)*.3,x,y))})});
 // Schnur mit Pflöcken um das Feld und Schrift im nassen Sand
 ritze('sand1',500,682);ritze('sand2',1570,722);
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(mat(x,y)!==5&&rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.78:i<2?.85:1.08)}
 // feine Splitter, größere Kiesel am Rand und längs der Ufer
 for(i=0;i<9000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.8)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 for(i=0;i<760;i++){x=z()*B0;y=356+z()*1080;if(Math.hypot((x-1040)/900,(y-800)/520)<z()*1.05)continue;m=mat(x,y);if(m>4)continue;kiesel(x,y,1.8+z()*4,i%5?FA.kies:FA.fels,i)}
 for(x=6;x<B0;x+=8+z()*17){y=fuss(x)+z()*13;if(mat(x,y+6)!==5)kiesel(x,y,3.4+z()*7,z()<.4?FA.kies:FA.fels,x|0)}
 for(i=0;i<BACH.length-1;i++)for(j=0;j<30;j++){t=z();x=BACH[i][0]+(BACH[i+1][0]-BACH[i][0])*t+(z()-.5)*190;y=BACH[i][1]+(BACH[i+1][1]-BACH[i][1])*t;var d=bach(x,y);if(d<-20||d>12||y<400||mat(x,y)===9)continue;kiesel(x,y,2.4+z()*5,j%3?FA.fels:FA.kies,j+i*30);if(d>-2)oval(x-1,y+3,7,2,function(a,c,u,v,q){if(v>.1&&hs(a,c,3)<.6)P(a,c,E.gischt[1])})}
 // wenige Körner, die wirklich glänzen. Der Rest ist Glimmer
 for(i=0;i<70;i++){x=z()*B0;y=400+z()*1000;var e=bach(x,y);if(e<-60||mat(x,y)===9)continue;P(x,y,E.gold[3+(i&1)]);if(i%4===0)P(x+1,y,E.gold[4])}
 // zwei Bohlen über den Bach, dort wo der Weg ihn trifft
 [[1030,700,0],[1046,717,1]].forEach(function(p){for(var e=-84;e<84;e++)for(j=5;j<10;j++)if(mat(p[0]+e,p[1]+j+e*-.05)===5)ton(p[0]+e,p[1]+j-e*.05,.8);bohle(p[0],p[1],176,13,-.05+p[2]*.03,p[2]+3,.52)});
 // Tritte: alle führen zum Wasser, keine zur Waage
 for(i=0;i<8;i++){var A=[[600,470],[770,940],[690,1010],[1300,640],[1500,620],[560,860],[880,1130],[1380,900]][i],B=[[690,470],[950,750],[1080,960],[1100,700],[1220,860],[830,650],[1160,1010],[1250,930]][i],l=Math.hypot(B[0]-A[0],B[1]-A[1])/24;for(j=1;j<l;j++){t=j/l;x=A[0]+(B[0]-A[0])*t+(j&1?6:-6);y=A[1]+(B[1]-A[1])*t+Math.sin(t*4+i)*12;if(mat(x,y)>4)continue;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.76:.87)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.1)})}}
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%60))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 // Schilf an ruhigen Stellen des Ufers
 if(!b.schnee)for(i=0;i<420;i++){t=z()*9|0;x=BACH[t][0]+(z()-.5)*230;y=BACH[t][1]+z()*90;var f=bach(x,y);if(f<-13||f>3||y<450||mat(x,y)===9||rau(x/60,y/60,s+90)<.56)continue;h=11+z()*17;for(a=0;a<h;a++)P(x+a*a*.012*(i&1?1:-1),y-a,FA.gras[Math.min(6,1+a/h*5|0)]);if(i%5===0)for(a=0;a<5;a++)P(x+h*h*.012*(i&1?1:-1),y-h-a,H.C.leder[3])}
 function ritze(t,x,y){var c=H.leinwand(170,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),85,2,16,'#000');var d=g.getImageData(0,0,170,24).data;for(var j=0;j<24;j++)for(var i=0;i<170;i++)if(d[(j*170+i)*4+3]>110)for(var e=0;e<4;e++){var X=x-170+i*2+(e&1),Y=y-20+j*2+(e>>1);if(mat(X,Y)<5){ton(X,Y,.5);if(e>1)ton(X+1,Y+2,1.14)}}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
// Vieleck füllen: f(x,y) gibt die Farbe
function flaeche(P,f){var y0=1e9,y1=-1e9;P.forEach(function(p){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});for(var y=Math.floor(y0);y<=y1;y++){var X=[];for(var i=0;i<P.length;i++){var a=P[i],c=P[(i+1)%P.length];if(a[1]<=y+.5!==c[1]<=y+.5)X.push(a[0]+(y+.5-a[1])/(c[1]-a[1])*(c[0]-a[0]))}X.sort(function(p,q){return p-q});for(i=0;i+1<X.length;i+=2)for(var x=Math.round(X[i]);x<X[i+1];x++){var k=f(x,y);if(k)H.punkt(x,y,k)}}}
function korn(x,y,n,k,rx,ry){for(var i=0;i<n;i++){var a=x+(hs(i,k,31)-.5)*rx,c=y+(hs(i,k,32)-.5)*ry;H.punkt(a,c,E.gold[2+(hs(i,k,33)*4|0)])}}
// Pfanne schräg von vorn: Rand, Rillen, Bodensatz (0 leer, 1 Schlamm, 2 Schlamm mit Gold)
function pfanne(x,y,r,voll,k){var q=.5;for(var j=-Math.ceil(r*q);j<=r*q+4;j++)for(var i=-r;i<=r;i++){var d=Math.hypot(i,j/q)/r,u=Math.hypot(i,(j-4)/q)/r;if(d>1){if(u<=1&&j>0)H.punkt(x+i,y+j,T(H.C.eisen,.3-i/r*.14,i+90,j+90));continue}var v=d>.88?.78-(i+j)/r*.16:d>.5?.36+(i+j*1.6)/r*.26+(Math.abs(d-.66)<.05||Math.abs(d-.8)<.04?.14:0):.42;var c=H.C.eisen;if(voll&&d<.62){c=E.matsch;v=.62+(rau((x+i)/4+50,(y+j)/3+350,k)-.5)*.6}H.punkt(x+i,y+j,T(c,v,i+90,j+90))}if(voll>1)korn(x+2,y+1,7,k,r*.8,r*.34)}
function eimer(x,y,g,inhalt){var h=20*g;for(var j=0;j<h;j++)for(var w=(8+j*.13)*g,i=-w;i<w;i++)H.punkt(x+i,y-j,T(j%(14*g|0)<3?H.C.eisen:H.C.holz,.62-i/w*.24-((i+40|0)%5===0?.14:0),i+40,j));for(j=-3;j<=3;j++)for(i=-10*g;i<10*g;i++)if(i*i/(100*g*g)+j*j/10<1)H.punkt(x+i,y-h+j,T(inhalt||E.dunkel,inhalt?.5-j*.06:.2,i+40,j+9));for(var a=0;a<3.1;a+=.07)H.punkt(x-Math.cos(a)*11*g,y-h-Math.sin(a)*8*g,H.C.eisen[5])}
function schaufel(x,y,w,l,k){var dx=Math.cos(w),dy=Math.sin(w);br(x,y,x+dx*l,y+dy*l,4,H.C.holz,.66,k,{rund:1});br(x+dx*l-dy*7,y+dy*l+dx*7,x+dx*l+dy*7,y+dy*l-dx*7,4,H.C.holz,.6,k+1,{rund:1});br(x-dx*16,y-dy*16,x+dx*3,y+dy*3,13,H.C.eisen,.56,k+2,{zack:3})}
// Lederbeutel: Bauch, Hals, Schnur. auf: der Staub schaut heraus
function beutel(x,y,r,k,auf){H.klumpen(x,y-r*.8,r,r*.86,H.C.leder,{v:.6,k:k,rau:.12,unten:y});for(var i=-r*.5;i<r*.5;i++)H.kasten(x+i,y-r*1.86+Math.abs(i)*.2,1,r*.42,H.C.leder[(i+20|0)%3===0?2:i<0?5:4]);H.kasten(x-r*.42,y-r*1.5,r*.84,2,H.C.seil[5]);H.kasten(x+r*.3,y-r*1.5,2,r*.5,H.C.seil[4]);if(auf){H.klumpen(x,y-r*1.86,r*.62,r*.3,E.gold,{v:.66,k:k,rau:.2});korn(x+r*.5,y-r,6,k,r,r)}}
function sandberg(x,y,rx,h,k,r,v){for(var i=-rx;i<=rx;i++){var t=i/rx,o=h*Math.pow(Math.max(0,1-Math.abs(t)),.82)*(1+(rau((i+200)/13,k,4)-.5)*.22);for(var j=0;j<o;j++){var w=rau((i+300)/5,(j+100)/4,k)-.5,rn=rau((i-t*(o-j)*.7+300)/4.5,k,9);H.punkt(x+i,y-j+Math.sqrt(1-t*t)*6-6,T(r,(v||.58)-t*.26+w*.34+(rn>.68?-.12:0)+(o-j<3?.14:0),i+300,j+100))}}}

var FELL=F('4a3214 6b4a1e 8f682c b28a42 cfab62 e4c987 f3e3b4');

// ── Große Dinge ──
var DING={
 // Waschrinne auf Böcken: rechts kommt das Wasser vom Rad, links fällt es in den Bach. Dazwischen soll das Gold hängen bleiben
 rinne:function(d,b){var i,x,f=H.FASSUNG[S.fn],A=-356,E0=352;function o(x){return-90-(x-A)*.128}
  // Böcke hinten, dann vorn
  [-318,-196,-74,48,170,292].forEach(function(q,i){var h=o(q);balken(q+16,-14,q+7,h+8,8,.26,i);balken(q-18,5,q-5,h+10,11,.54,i+10);balken(q+24,3,q+9,h+10,11,.42,i+20);br(q-17,h*.42,q+20,h*.42-3,8,f.brett,.5,i+30,{nagel:[4,32]});if(i<5)br(q+16,-8,q+110,o(q+122)+26,6,f.holz,.34,i+40,{rund:1})});
  // Kasten: Rückwand, Wasser mit Querleisten, Vorderwand
  br(A,o(A)-13,E0,o(E0)-13,11,f.brett,.36,d.k);for(x=A;x<E0;x++)for(i=0;i<9;i++){var y=o(x)-8+i,rib=(x-A)%26<4&&x<150;H.punkt(x,y,rib?T(H.C.holz,.5-i*.03,x+400,i):T(FA.flach,.46+(rau((x+400)/12,i/2,d.k)-.5)*.7+(((x-A)%26)<8&&x<150?.22:0),x+400,i))}
  for(x=A;x<E0-20;x+=118)br(x,o(x)+7,Math.min(E0,x+122),o(Math.min(E0,x+122))+7,17,f.brett,.6-hs(x,1,d.k)*.12,d.k+x,{zack:3,nagel:[6,110]});br(A,o(A)-1,E0,o(E0)-1,4,H.C.holz,.76,d.k+3);
  [-300,-60,180].forEach(function(q,i){br(q,o(q)-18,q,o(q)+17,7,H.C.eisen,.5,i)});
  // undicht: Flicken, Tropfen, Eimer darunter
  br(-160,o(-160)+8,-128,o(-128)+4,20,H.C.bleich,.7,5,{zack:4,nagel:[5,26]});H.klumpen(110,o(110)+7,12,8,H.C.leder,{v:.5,rau:.15});H.kasten(108,o(110)+15,2,9,FA.flach[6]);for(i=0;i<5;i++)H.kasten(108+i%2,o(110)+30+i*22,2,4,FA.flach[6]);eimer(110,2,1.1,FA.flach);H.schild(118,-46,62,16,[[H.t('leck'),1]],{k:3,r:H.C.bleich,schief:.04});br(142,3,142,-32,4,f.holz,.5,2);
  // das Goldene Vlies: fängt den Staub, riecht nach Schaf
  var yv=o(26);flaeche([[-14,yv-12],[66,yv-20],[70,yv+4],[84,yv+30],[74,yv+38],[63,yv+24],[62,yv+50],[70,yv+66],[58,yv+70],[48,yv+56],[28,yv+62],[6,yv+56],[-4,yv+72],[-16,yv+66],[-8,yv+50],[-10,yv+24],[-24,yv+38],[-32,yv+30],[-18,yv+4]],function(x,y){var q=rau((x+90)/5.5,(y+300)/4.5,21)-rau((x+92)/5.5,(y+302.5)/4.5,21);return T(FELL,.6+q*1.5-(y-yv)/300-(x-26)/420+(rau((x+90)/22,(y+300)/18,22)-.5)*.3,x+90,y+300)});korn(26,yv+22,60,3,84,64);br(-20,o(-20)-15,72,o(72)-15,6,f.holz,.6,8,{rund:1});H.schild(26,yv+74,112,28,[[H.t('vlies1'),1],[H.t('vlies2'),1]],{k:14,schief:-.02});
  // Decke zum Trocknen, der Staub darin ist der Monatslohn
  H.seil(-184,-54,-88,-60,7,2);flaeche([[-172,-50],[-104,-54],[-102,-14],[-116,-10],[-134,-15],[-152,-9],[-170,-12]],function(x,y){return T(((x+y*.1+400)/11|0)%3===0?H.C.knochen:H.C.rot,.6+(rau((x+300)/7,(y+90)/30,6)-.5)*.5,x+300,y+90)});korn(-138,-30,34,8,58,30);H.schild(-138,-8,76,13,[[H.t('decke'),1]],{k:4,r:H.C.bleich});
  // Leiter, Laterne, Auslauf mit Brett
  br(214,4,226,o(226)-10,5,f.holz,.6,1);br(238,4,248,o(248)-10,5,f.holz,.5,2);for(i=0;i<9;i++)br(214+i*1.3,-10-i*14,239+i*1.2,-11-i*14,4,f.holz,.62,i+3);balken(-250,o(-250)-10,-250,o(-250)-46,6,.5,6);br(-252,o(-250)-43,-232,o(-250)-45,4,f.holz,.6,7);laterne(-233,o(-250)-37,1);
  H.schild(-256,-40,96,30,[[H.t('rinne1'),1],[H.t('rinne2'),1]],{k:d.k%40,schief:.02});br(-256,3,-256,-12,5,f.holz,.44,9);
  // Auslauf: Wasser fällt in den Kolk
  for(x=-374;x<A+4;x++)for(i=0;i<92;i++){var w=(A-x)/18,yy=o(A)-6+w*w*14+i;if(yy>2||hs(x,i>>4,5)<.1)continue;H.punkt(x,yy,T(i>70||hs(x,i>>3,6)<.3?E.gischt:FA.flach,.6+hs(x,i>>3,7)*.4,x+400,i))}for(i=0;i<14;i++)H.klumpen(-366+(hs(i,1,9)-.5)*34,1+hs(i,2,9)*6,5,3,E.gischt,{v:.7,k:i})},
 // Wasserrad: hier nur Lager und Achse, das Rad selbst dreht sich (leben)
 rad:function(d){balken(-58,-16,-6,-98,12,.3,d.k);balken(56,-18,6,-98,12,.26,d.k+1);balken(134,4,133,-74,8,.5,d.k+3);H.schild(134,-108,72,42,[[H.t('rad1'),1],[H.t('rad2'),1],[H.t('rad3'),1]],{k:d.k%30,r:H.C.bleich,schief:.03})},
 tafel:function(d){balken(-76,4,-74,-176,13,.5,d.k);balken(76,4,74,-178,13,.44,d.k+1);br(-70,-30,66,-78,7,H.C.holz,.36,d.k+2);H.schild(0,-186,206,60,[],{k:d.k%50,schief:.015});H.wort(H.t('tafel1'),0,-182,4,E.gold[0],.015);H.wort(H.t('tafel1'),-2,-184,4,E.gold[4],.015);H.schild(4,-118,186,34,[[H.t('tafel2'),2]],{k:7,r:H.C.bleich,schief:-.03});H.seil(-50,-128,-52,-114,0,3);H.seil(58,-128,60,-116,0,3);
  // Schlammspritzer, damit niemand sagen kann, er habe es nicht gewusst
  for(var i=0;i<18;i++)H.klumpen(-96+hs(i,1,3)*192,(i%3?-94:-140)+hs(i,2,3)*9,2+hs(i,3,3)*3,2+hs(i,3,3)*2,E.matsch,{v:.5,k:i});sandberg(-70,6,26,14,3,E.matsch);pfanne(52,-2,17,1,4)},
 // Prüfstube: Theke, Vordach, zwei Schalen
 amt:function(d,b){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<11;i++)br(-76+i*15.2,2,-76+i*15.2,-112-hs(i,1,d.k)*4,16,f.brett,.4+hs(i,2,d.k)*.18-(i>7?.05:0),d.k+i,{zack:3});for(y=-94;y<-44;y++)for(x=-56;x<56;x++)H.punkt(x,y,T(E.dunkel,.12+(y+94)/200+(hs(x>>1,y>>1,3)-.5)*.2,x+90,y+120));
  for(i=0;i<4;i++){H.kasten(-50+i*13,-86,9,12,H.C.knochen[2+(i&1)]);H.kasten(-50+i*13,-88,9,3,H.C.holz[5])}br(-56,-72,4,-72,4,f.holz,.5,8);
  // Waage und Hammer: er schätzt mit dem Hammer
  H.kasten(27,-80,2,32,H.C.bronze[5]);br(10,-78,46,-74,3,H.C.bronze,.7,1);H.seil(11,-77,11,-62,0,1);H.seil(45,-73,45,-56,0,1);H.klumpen(11,-61,8,3,H.C.bronze,{v:.7,rau:0});H.klumpen(45,-55,8,3,H.C.bronze,{v:.6,rau:0});H.klumpen(45,-59,5,4,H.C.eisen,{v:.5,rau:0});
  balken(-84,4,-83,-118,12,.56,d.k+20);balken(84,4,83,-118,12,.44,d.k+21);br(-72,-42,72,-43,12,H.C.holz,.68,d.k+22,{nagel:[8,136]});for(i=0;i<3;i++)br(-70,-30+i*12,70,-30+i*12,12,f.brett,.46-i*.04,d.k+30+i);
  br(-34,-48,-14,-54,4,H.C.holz,.66,3,{rund:1});H.kasten(-40,-54,8,10,H.C.eisen[4]);H.schild(0,-34,112,30,[[H.t('amt1'),1],[H.t('amt2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02});H.dach(0,-160,214,52,f.dach,d.k,{oben:160,lage:12});H.kasten(-64,-106,1,12,H.C.eisen[4]);laterne(-64,-96,1)},
 // Abort über dem Fluss, oberhalb von allem
 abort:function(d,b){var i,x,y,f=H.FASSUNG[S.fn];balken(-34,8,-32,-34,9,.34,d.k);balken(36,8,34,-34,9,.3,d.k+1);br(-46,-24,48,-25,10,f.holz,.5,d.k+2,{rund:1});for(i=0;i<5;i++)br(-30+i*15,-26,-30+i*15,-128-hs(i,1,d.k)*4,16,f.brett,.5+hs(i,2,d.k)*.14,d.k+i,{zack:3});
  br(-20,-28,-20,-116,3,H.C.holz,.14,1);br(22,-28,22,-116,3,H.C.holz,.14,2);br(-19,-116,22,-116,3,H.C.holz,.14,3);for(y=-9;y<=9;y++)for(x=-9;x<=9;x++)if(x*x+y*y<72&&(x-4)*(x-4)+(y+2)*(y+2)>46)H.punkt(x+1,-100+y,E.gelb[2]);H.kasten(15,-74,4,8,H.C.eisen[4]);[-88,-40].forEach(function(q){H.kasten(-20,q,12,4,H.C.eisen[3])});
  H.dach(0,-160,104,36,f.dach,d.k,{oben:70,lage:11});H.schild(4,-70,84,28,[[H.t('abort1'),1],[H.t('abort2'),1]],{k:d.k%30,r:H.C.bleich,schief:.03});br(48,4,62,-26,6,f.holz,.5,6);br(-58,6,-42,-22,14,f.brett,.6,9)},
 // Zelt: Giebel vorn offen, Seite nach rechts, Flicken, Schnüre
 zelt:function(d,b){var g=[-22,-136],r=[72,-128],i;function tuch(v0,s){return function(x,y){var w=v0+(rau((x+200)/9+(y+200)/60,(y+200)/34,d.k+s)-.5)*.42+(hs(x>>1,y>>1,2)-.5)*.05;var so=y+22+(rau((x+200)/9,1,3)-.5)*14;if(so>0)w-=so*.014;return T(E.tuch,w,x+200,y+200)}}
  H.seil(-22,-134,-112,2,3,2);H.seil(72,-126,132,-6,3,2);[[-112,2],[132,-6]].forEach(function(p){br(p[0]-3,p[1]+3,p[0]+3,p[1]-11,5,H.C.holz,.5,1)});
  flaeche([g,r,[114,-10],[108,-6],[46,2]],tuch(.5,1));flaeche([g,[46,3],[-90,3]],tuch(.76,2));
  flaeche([[-22,-104],[14,2],[-52,2]],function(x,y){return T(E.dunkel,.12+(y>-14?.2:0)+(hs(x>>1,y>>1,3)-.5)*.16,x+90,y+140)});flaeche([[-22,-108],[-28,-52],[-62,2],[-48,3]],tuch(.92,5));flaeche([[-22,-108],[-10,-50],[26,3],[10,3]],tuch(.6,6));
  // Laterne innen, Decke, ein Stiefelpaar davor
  H.seil(-22,-100,-21,-74,0,1);laterne(-21,-72,1);H.klumpen(-22,-4,15,6,H.C.rot,{v:.4,rau:.2,unten:0});balken(-22,-132,-23,-146,5,.6,2);balken(-20,-137,74,-129,5,.66,3);
  flaeche([[40,-88],[66,-86],[68,-62],[42,-64]],function(x,y){return T(H.C.rot,.5+(hs(x>>1,y>>1,7)-.5)*.3,x+90,y+90)});for(i=0;i<7;i++){H.punkt(41+i*4,-89+i*.3,H.C.knochen[6]);H.punkt(42+i*4,-62+i*.3,H.C.knochen[6])}flaeche([[74,-46],[92,-44],[92,-26],[76,-28]],function(x,y){return T(H.C.leder,.6,x+90,y+90)});
  H.klumpen(100,-32,2,2,E.dunkel,{v:.2});br(60,8,60,-34,5,H.C.holz,.5,3);H.schild(60,-54,122,29,[[H.t('zelt1'),1],[H.t('zelt2'),1]],{k:d.k%40,r:H.C.bleich,schief:-.02});
  [-84,-72].forEach(function(x,i){H.kasten(x,-9+i*2,7,13,H.C.leder[4]);H.kasten(x-3,1+i*2,11,5,H.C.leder[2]);H.kasten(x,-9+i*2,7,2,H.C.leder[5])})},
 halde:function(d,b){var sa=FA.sand||E.sand;sandberg(26,-4,64,44,d.k+3,sa,.46);sandberg(-14,4,82,78,d.k,sa);if(b.schnee)for(var i=0;i<40;i++)H.klumpen(-14+(hs(i,1,2)-.5)*44,-60+hs(i,2,2)*20,7,3,E.schnee,{v:.7,k:i});korn(-6,-30,3,4,60,30);schaufel(-34,-40,-1.9,58,3);
  br(48,6,48,-30,6,H.C.holz,.5,1);H.schild(48,-58,86,30,[[H.t('halde1'),1],[H.t('halde2'),1]],{k:d.k%40,r:H.C.bleich,schief:.04});pfanne(-68,2,15,0,5)},
 // Goldwiege: Kasten auf Kufen, von oben Kies, von hinten Wasser. Und wirklich in den Schlaf gewiegt
 wiege:function(d){var i;for(i=-1;i<2;i+=2)for(var a=.5;a<2.64;a+=.02)H.klumpen(i*30+Math.cos(a)*24,-22+Math.sin(a)*23,3,3,H.C.holz,{v:.44,rau:0});br(-46,-20,46,-14,8,H.C.holz,.4,2);for(i=0;i<3;i++)br(-52,-46+i*9,50,-40+i*9,10,H.C.holz,.66-i*.05,d.k+i,{zack:3,nagel:[8,92]});
  br(-46,-58,2,-55,14,H.C.holz,.56,6);for(i=0;i<9;i++)H.kasten(-42+i*5,-64+i*.3,2,5,E.dunkel[1]);H.klumpen(-22,-66,19,6,FA.kies,{v:.6,rau:.3,k:4});balken(26,-42,32,-92,6,.6,7);H.klumpen(32,-93,4,4,H.C.holz,{v:.7,rau:0});
  // Kissen und Decke am Fußende
  H.klumpen(14,-52,13,6,E.tuch,{v:.8,rau:.08});H.klumpen(30,-46,14,6,H.C.rot,{v:.55,rau:.1});br(52,-26,70,-16,10,H.C.bleich,.6,8);korn(62,-20,5,3,12,5);H.schild(-2,-30,92,28,[[H.t('wiege1'),1],[H.t('wiege2'),1]],{k:d.k%30,r:H.C.bleich,schief:.05})},
 // Durchwurfsieb: im Netz hängt ein Goldzahn, der Rest des Gebisses fehlt noch
 sieb:function(d){var i;balken(40,2,18,-86,8,.36,d.k);sandberg(-44,4,34,22,4,FA.kies);balken(-46,3,-20,-96,10,.58,d.k+1);balken(26,4,44,-92,10,.46,d.k+2);for(i=0;i<9;i++)br(-42+i*2.7,-10-i*9.4,28+i*1.9,-7-i*9.8,2,H.C.eisen,.5,i);for(i=0;i<11;i++)br(-36+i*6.4,-6,-14+i*5.6,-92,2,H.C.eisen,.44,i+20);br(-26,-96,48,-93,9,H.C.holz,.62,5);br(-48,-2,30,0,8,H.C.holz,.5,6);
  H.kasten(2,-58,7,6,E.gold[4]);H.kasten(2,-52,2,5,E.gold[3]);H.kasten(7,-52,2,5,E.gold[2]);H.kasten(3,-57,2,2,E.gold[5]);H.kasten(1,-59,9,1,H.C.rot[2]);H.schild(4,-36,92,28,[[H.t('sieb1'),1],[H.t('sieb2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.03})},
 // Ankauf: links ein Korn, rechts ein Amboss. Es fehlt noch etwas
 waage:function(d){var i;br(-60,-2,-56,-34,9,H.C.holz,.4,1);br(60,-2,56,-34,9,H.C.holz,.34,2);for(i=0;i<3;i++)br(-70,-44+i*7,70,-44+i*7,8,H.C.holz,.68-i*.05,d.k+i,{zack:3,nagel:[8,128]});br(-66,-26,66,-26,8,H.C.holz,.4,9);
  balken(0,-46,0,-116,8,.6,4);H.klumpen(0,-118,5,5,H.C.bronze,{v:.7,rau:0});br(-48,-124,48,-96,5,H.C.bronze,.62,5);[[-47,-123,-84],[47,-96,-54]].forEach(function(q){H.seil(q[0],q[1],q[0]-13,q[2],0,1);H.seil(q[0],q[1],q[0]+13,q[2],0,1);H.klumpen(q[0],q[2]+1,16,4,H.C.bronze,{v:.62,rau:0})});
  H.kasten(-48,-87,3,2,E.gold[4]);br(33,-60,61,-60,9,H.C.eisen,.56,1);H.kasten(42,-56,10,5,H.C.eisen[3]);H.kasten(38,-52,18,3,H.C.eisen[4]);H.klumpen(-34,-50,7,5,H.C.eisen,{v:.5,rau:0});H.schild(-2,-30,112,29,[[H.t('waage1'),1],[H.t('waage2'),1]],{k:d.k%40,r:H.C.bleich,schief:.02})},
 // der größte Goldklumpen der Welt, noch feucht
 nugget:function(d){fels(24,-14,26,18,d.k+3,.44);fels(-6,-30,42,34,d.k,.56);fels(-6,-30,42,34,d.k,.56,E.gold);
  for(var y=-34;y<8;y++)for(var x=-52;x<44;x++)if(y>-20+Math.sin(x/5)*5+rau((x+90)/3,1,4)*13&&Math.hypot((x+6)/42,(y+30)/34)<.86)H.punkt(x,y,T(FA.fels,.5-x/120-(y+10)/70+(rau((x+90)/5,(y+90)/4,8)-.5)*.3,x+90,y+90));
  eimer(50,5,.8,E.gold);br(40,4,62,9,3,H.C.holz,.66,1);H.klumpen(38,3,5,3,E.gold,{v:.6});H.klumpen(28,5,9,2.4,E.gold,{v:.5,k:3});br(-52,6,-52,-30,5,H.C.holz,.5,1);H.schild(-40,-62,112,29,[[H.t('nugget1'),1],[H.t('nugget2'),1]],{k:d.k%40,r:H.C.bleich,schief:-.03})},
 block:function(d){var g=d.r/40;fels(22*g,-15*g,27*g,20*g,d.k+3,.44);fels(-6*g,-26*g,36*g,31*g,d.k);fels(-34*g,-8*g,16*g,12*g,d.k+7,.55);H.kasten(-14,-34,22,2,H.C.knochen[4]);H.kasten(4,-37,2,8,H.C.knochen[4]);H.kasten(-10,-27,14,2,H.C.knochen[3])},
 fels:function(d){var g=.7+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,H.C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,H.C.holz,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82);if(d.k%2)pfanne(2,-28*g,13,0,3)},
 busch:function(d){var R=E[FA.busch==='nadel'?'nadel':FA.busch];for(var i=0;i<90;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*44,y=-24+Math.sin(a)*q*22;H.klumpen(x,y,7,5,R,{k:i,v:.56-(y+24)/70-x/240,rau:.5})}},
 baum:function(d){if(S.fn==='trocken')dornbusch(d);else if(S.fn==='kalt')tanne(d);else weide(d)}};
// Weide: kurzer Stamm, hängende Ruten in Bündeln
function weide(d){var h=170+hs(d.k,1,1)*70,i,j;balken(-4,3,4,-h*.62,20,.44,d.k);for(i=0;i<5;i++)balken((i-2)*3,-h*.5,(i-2)*24,-h*.86+Math.abs(i-2)*10,8,.42,i);for(i=0;i<130;i++){var u=(hs(i,1,d.k)-.5)*2,t=hs(i,2,d.k),x=u*74,y0=-h+u*u*52+t*34,l=34+hs(i,3,d.k)*62*(1.1-Math.abs(u)*.3),v=.6-u*.22-t*.2+(hs(i,5,d.k)-.5)*.24;for(j=0;j<l;j++){var X=x+Math.sin(j/16+i)*2.4+u*j*.16,w=j>l-12?2:4;for(var e=0;e<w;e++)H.punkt(X+e,y0+j,T(E.laub,v-j/l*.24+(hs(i,j>>2,6)-.5)*.34+(e?-.08:.08),i*4+e,j+90))}}}
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da, im Wasser] ──
function pflock(x,h,t,k){br(x,3,x,-h,5,H.C.holz,.5,k,{spitz:0});H.schild(x,-h-6,Math.max(30,H.t(t).length*7+8),14,[[H.t(t),1]],{k:k+4,r:H.C.bleich,schief:(k%3-1)*.05})}
var KLEIN={
 trinkwasser:[112,372,130,90,function(){for(var y=0;y<46;y++){var w=17+Math.sin(y/46*3.14)*5;for(var x=-w;x<w;x++)H.punkt(x,-y,T(y%34>6&&y%34<12?H.C.eisen:H.C.holz,.58-x/w*.24-((x+40|0)%8===0?.14:0),x+40,y))}for(y=-4;y<=4;y++)for(x=-16;x<16;x++)if(x*x/256+y*y/16<1)H.punkt(x,-46+y,E.sand[y<0?2:4]);br(12,-46,24,-66,3,H.C.holz,.7,2);H.schild(0,-86,108,28,[[H.t('wasser1'),1],[H.t('wasser2'),1]],{k:4,r:H.C.bleich});br(-28,2,-28,-60,5,H.C.holz,.5,1)},1],
 grab:[1742,1254,110,80,function(){H.klumpen(0,-2,40,10,FA.kies,{v:.5,rau:.2});schaufel(-26,-4,-1.57,50,1);pfanne(-26,-48,14,0,2);br(18,0,18,-34,6,H.C.holz,.5,2);H.schild(20,-62,92,28,[[H.t('grab1'),1],[H.t('grab2'),1]],{k:8,r:H.C.bleich,schief:.04})},1],
 claims:[1560,682,190,60,function(){pflock(-62,30,'claim1',1);pflock(0,34,'claim1',2);pflock(60,26,'claim2',3);H.seil(-62,-14,0,-16,5,1);H.seil(0,-16,60,-12,5,1);H.klumpen(66,0,17,5,E.sand,{v:.5})},1],
 brief:[640,1172,130,24,function(){for(var i=0;i<5;i++)br(-46+i*3,-3-i*2.4,40+i*2,-2-i*2.6,14,H.C.knochen,.8-i%2*.08,i);H.wort(H.t('brief'),5,-20,1,H.C.holz[0]);H.klumpen(54,-4,4,4,E.dunkel,{v:.4,rau:0});br(55,-7,62,-20,2,H.C.knochen,.9,3)},1],
 wegweiser:[1066,506,110,100,function(){balken(0,3,1,-92,7,.54,1);H.schild(20,-88,64,14,[[H.t('weg1'),1]],{k:3,schief:-.05});H.schild(-20,-70,64,14,[[H.t('weg2'),1]],{k:5,schief:.05});H.schild(10,-50,84,14,[[H.t('weg3'),1]],{k:9,r:H.C.bleich,schief:.1})},1],
 bohnen:[468,990,130,60,function(){for(var i=0;i<3;i++)br(-22+i*22,0,-4+i*4,-46,3,H.C.holz,.5,i,{rund:1});H.klumpen(0,-16,14,11,H.C.eisen,{v:.4,rau:0});H.klumpen(0,-24,11,3,H.C.leder,{v:.6});for(i=0;i<5;i++)H.klumpen(-14+i*7,0,5,3,FA.fels,{k:i,v:.5});H.schild(0,-62,118,15,[[H.t('bohnen'),1]],{k:2,r:H.C.bleich})}],
 rente:[1780,1130,70,50,function(){H.klumpen(0,-13,13,13,H.C.leder,{v:.66,rau:.03});H.klumpen(0,-26,7,3,E.dunkel,{v:.3,rau:0});H.kasten(-7,-29,15,2,H.C.leder[5]);H.kasten(17,-2,2,2,E.gold[4]);H.schild(0,-16,72,13,[[H.t('rente'),1]],{k:2,r:H.C.bleich})}],
 funde:[930,496,100,80,function(){balken(-34,2,-34,-60,7,.5,1);balken(34,2,34,-60,7,.44,2);H.schild(0,-70,88,46,[[H.t('fund1'),1],[H.t('fund2'),1],[' ',1]],{k:6});for(var i=0;i<3;i++)H.kasten(-20+i*8,-36,3,3,H.C.holz[0]);H.kasten(6,-37,1,6,H.C.rot[2]);H.kasten(4,-34,6,1,H.C.rot[2])}],
 pfanne:[1330,784,50,20,function(){pfanne(0,-6,17,2,3)},1],
 pfanneleer:[930,960,50,20,function(){pfanne(0,-6,16,0,3);H.klumpen(3,-6,4,2.4,E.sand,{v:.5,rau:.4})}],
 pfannenturm:[1330,640,50,50,function(){for(var i=0;i<6;i++)pfanne((hs(i,1,3)-.5)*5,-5-i*4,17,i===5?1:0,i)}],
 handsieb:[1150,1110,60,26,function(){for(var i=-20;i<=20;i++)for(var j=-9;j<=9;j++){var d=i*i/400+j*j/81;if(d<1)H.punkt(i,-10+j,d>.76?T(H.C.holz,.66-i/60-j/40,i+40,j+40):(i+40)%4===0||(j+40)%3===0?H.C.eisen[4]:E.sand[2])}H.kasten(4,-13,4,3,E.gold[4]);H.kasten(4,-10,1,3,E.gold[3]);H.kasten(7,-10,1,3,E.gold[2])}],
 zange:[1330,560,60,14,function(){br(-20,-2,4,-7,3,H.C.eisen,.6,1);br(-20,-9,4,-4,3,H.C.eisen,.5,2);H.klumpen(5,-5,4,3,H.C.eisen,{v:.6,rau:0});br(7,-6,16,-8,3,H.C.eisen,.6,3);br(7,-4,16,-3,3,H.C.eisen,.5,4);H.klumpen(24,-4,8,4,H.C.knochen,{v:.8,rau:.3});H.klumpen(25,-4,4,2,H.C.rot,{v:.5,rau:.4})}],
 schaufel:[640,846,40,64,function(){H.klumpen(0,-1,13,5,E.sand,{v:.5});schaufel(0,-6,-1.4,50,2)}],
 eimer:[860,850,50,36,function(){eimer(-7,0,1,FA.flach);eimer(15,3,.8,0)}],
 schubkarren:[1560,1262,120,60,function(){br(-54,-26,30,-18,5,H.C.holz,.6,1,{rund:1});sandberg(4,-32,24,16,3,FA.sand||E.sand);for(var i=0;i<3;i++)br(-22,-36+i*7,28,-32+i*7,8,H.C.holz,.62-i*.06,i+2,{zack:2});br(-18,-16,-20,2,5,H.C.holz,.5,6);H.klumpen(36,-10,11,11,H.C.holz,{v:.5,rau:.02});H.klumpen(36,-10,4,4,H.C.eisen,{v:.6,rau:0})}],
 stiefel:[440,1246,60,50,function(){br(-14,2,-14,-26,3,H.C.holz,.5,1);br(12,2,12,-24,3,H.C.holz,.5,2);[-14,12].forEach(function(x,i){br(x,-24-i,x+1,-42-i,10,H.C.leder,.56,i);br(x-3,-45-i,x+12,-44-i,7,H.C.leder,.5,i+3);H.kasten(x+8,-46,3,3,E.dunkel[0]);H.kasten(x,-18,1,4,FA.flach[6]);H.kasten(x+1,-8,1,3,FA.flach[6])})}],
 angel:[1290,820,90,70,function(){br(-34,2,22,-54,3,H.C.holz,.66,1,{rund:1});H.seil(22,-54,30,-16,0,1);H.kasten(26,-18,8,12,H.C.leder[4]);H.kasten(26,-8,14,5,H.C.leder[2]);fels(-34,-2,9,6,3)},0,1],
 flaschenpost:[1264,964,60,16,function(){br(-12,-5,7,-7,8,FA.flach,.7,1,{rund:1});br(7,-7,14,-8,4,FA.flach,.8,2);H.kasten(13,-10,4,4,H.C.holz[6]);H.kasten(-7,-8,10,3,H.C.knochen[6]);for(var i=-18;i<20;i++)if(i%7)H.punkt(i,0,E.gischt[2])},1,1],
 loeffel:[540,632,50,14,function(){H.klumpen(0,-1,9,4,E.dunkel,{v:.4});H.klumpen(12,-3,6,3,E.sand,{v:.6});br(-20,-3,-6,-9,2,H.C.eisen,.7,1);H.klumpen(-4,-9,4,3,H.C.eisen,{v:.7,rau:0})}],
 hose:[250,662,90,70,function(){br(-38,2,-38,-56,5,H.C.holz,.5,1);br(38,2,38,-54,5,H.C.holz,.44,2);H.seil(-38,-54,38,-52,5,2);br(-9,-46,-12,-8,13,H.C.leder,.55,3,{zack:4});br(9,-46,13,-10,13,H.C.leder,.48,4,{zack:4});br(-15,-46,15,-46,9,H.C.leder,.6,5);flaeche([[-16,-42],[-25,-36],[-24,-25],[-16,-30]],function(){return H.C.knochen[5]});flaeche([[16,-42],[25,-36],[24,-25],[16,-30]],function(){return H.C.knochen[4]})}],
 wuerfel:[1810,1040,50,14,function(){[[-10,-8],[4,-6]].forEach(function(p){H.kasten(p[0],p[1],9,8,H.C.knochen[5]);H.kasten(p[0],p[1],9,2,H.C.knochen[6]);H.punkt(p[0]+4,p[1]+4,H.C.holz[0])});H.kasten(18,-3,3,2,E.gold[4])}],
 karte:[1440,1140,70,30,function(){H.kasten(-24,-20,48,20,H.C.knochen[5]);H.kasten(-26,-21,4,22,H.C.knochen[3]);H.kasten(22,-21,4,22,H.C.knochen[3]);for(var i=0;i<34;i++)if(i%5<3)H.punkt(-19+i,-9+Math.sin(i/4)*5,H.C.holz[2]);for(i=-7;i<8;i++)for(var j=0;j<4;j++){H.punkt(-13+j*8+(i&1),-10+i,j%2?H.C.rot[3]:0||H.C.knochen[5])}[[-16,-15],[-2,-6],[8,-15],[15,-7]].forEach(function(p){for(var e=-2;e<3;e++){H.punkt(p[0]+e,p[1]+e,H.C.rot[2]);H.punkt(p[0]+e,p[1]-e,H.C.rot[2])}})}],
 steinmann:[1960,1180,50,60,function(){fels(0,-6,18,9,3);fels(2,-20,13,8,5);fels(-1,-32,9,6,7);fels(1,-41,6,4,9);H.kasten(0,-46,2,2,E.gold[4])}],
 badetag:[240,1228,110,60,function(){for(var y=0;y<26;y++)for(var w=30+y*.2,x=-w;x<w;x++)H.punkt(x,-y,T(y%19>4&&y%19<8?H.C.eisen:H.C.holz,.6-x/w*.24-((x+80|0)%9===0?.14:0),x+80,y));H.klumpen(0,-26,32,6,E.matsch,{v:.6,rau:0});H.klumpen(-10,-28,4,2,E.gischt,{v:.7});H.kasten(24,-31,8,5,H.C.knochen[5]);br(40,4,40,-34,4,H.C.holz,.5,1);H.schild(30,-58,72,28,[[H.t('bad1'),1],[H.t('bad2'),1]],{k:3,r:H.C.bleich,schief:.03})}],
 sack:[1390,470,60,36,function(){H.klumpen(0,-12,16,13,H.C.seil,{v:.62,rau:.08});H.seil(-6,-24,7,-25,0,3);H.klumpen(20,-6,9,7,H.C.seil,{v:.5,rau:.1});sandberg(28,1,12,6,3,E.sand)}],
 krug:[1390,900,40,30,function(){H.klumpen(0,-10,10,10,H.C.leder,{v:.6,rau:.03});br(0,-18,0,-26,7,H.C.leder,.6,1);for(var a=-1.4;a<1.4;a+=.1)H.kasten(8+Math.cos(a)*5,-17+Math.sin(a)*6,2,2,H.C.leder[4]);for(a=0;a<3;a++)H.kasten(-4,-14+a*3,6,1,H.C.knochen[5])}],
 kerzen:[720,1226,40,16,function(){[[-9,9],[-2,5],[6,11],[12,3]].forEach(function(p,i){H.kasten(p[0],-p[1],4,p[1],H.C.knochen[5]);H.kasten(p[0],-p[1],1,p[1],H.C.knochen[6]);H.punkt(p[0]+2,-p[1]-1,H.C.holz[0]);H.kasten(p[0]-2,-1,8,2,H.C.knochen[3])})}],
 lupe:[486,1106,40,16,function(){for(var a=0;a<TAU;a+=.07)H.kasten(-4+Math.cos(a)*8,-7+Math.sin(a)*5,2,2,H.C.bronze[a>3?6:4]);H.kasten(-7,-10,4,2,FA.flach[7]);br(4,-4,17,1,4,H.C.holz,.6,1);H.punkt(-3,-6,E.gold[4])}],
 einbaum:[1862,304,130,30,function(){br(-48,2,34,-13,17,H.C.holz,.46,1,{rund:1,spitz:14});br(-36,-3,26,-14,7,E.dunkel,.3,2);for(var i=-56;i<30;i++)if(i%6)H.kasten(i,3-(i+56)*.06,1,2+(i&1),E.gischt[1+(i&1)]);H.schild(6,-32,76,13,[[H.t('boot'),1]],{k:3,r:H.C.bleich,schief:-.1})},1,1]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*30);y+=Math.round((hs(n,S.s,62)-.5)*14)}if(!q[6]&&y>400&&bach(x,y)>-24)continue;(function(q,x,y,nass){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+24,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});if(!nass)H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,q[6])}
 // Felsen im Fluss mit Gischt
 for(var i=0;i<9;i++)(function(i){var x=60+i*232+(hs(i,S.s,80)-.5)*150,y=262+hs(i,S.s,81)*58,r=9+hs(i,S.s,82)*13;if(Math.abs(x-1492)<130||Math.abs(x-1862)<120)return;L.push({x:x,y:y,male:function(g){var B=H.zeichnung(130,70,65,48,function(){fels(0,-r*.35,r*1.3,r*.8,i+S.s%50,.5);for(var a=-r*2.6;a<r*1.5;a++){var h=hs(a|0,i,3);H.kasten(a,r*.26+Math.sin(a/4)*1.6,1,1+h*3,E.gischt[h*4|0])}},{schnee:b.schnee?4:0,umriss:1});g.drawImage(B.c,-B.ax,-B.ay)}})})(i);
 // Vordergrund: Felsen und Schilf am unteren Rand, so tief läuft niemand (Kämpfer bis Zeile 1360). Frei für Karren und Bach
 if(S.w!==3)[110,450,760,1190,1690,1970].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*100);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(260,130,130,110,function(){var r=(i===2||i===3?22:38)+hs(i,S.s,71)*14,j,a;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.3);fels(-r*.2,-r*.4,r*1.05,r*.9,i+40+S.s,.36);if(b.fassung!=='kalt')for(j=0;j<26;j++){var h=26+hs(i,j,3)*46;for(a=0;a<h;a++)H.kasten(-104+j*8+a*a*.008*(j&1?1:-1),4-a,a<h*.6?2:1,1,FA.gras[Math.min(5,a/h*6|0)]);if(j%4===1)H.kasten(-105+j*8+h*h*.008*(j&1?1:-1),4-h-7,3,9,H.C.leder[3])}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Lederbeutel unter dem Bettgestell, höchstens 108 × 74 ──
function bett(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;
  // hintere Beine, Schatten unter dem Bett, hintere Reihe Beutel
  br(-42,-8,-42,-30,5,H.C.holz,.26,1);br(40,-8,40,-30,5,H.C.holz,.24,2);for(var y=-24;y<-1;y++)for(var x=-41;x<41;x++)if(hs(x>>1,y>>1,3)>.12)H.punkt(x,y,T(E.dunkel,.3+(y+24)/60,x+60,y+60));
  if(f===2)for(i=0;i<6;i++)beutel(-33+i*13,-7,7.4,i);
  // Matratze aus Stroh, Decke, Kissen
  flaeche([[-44,-44],[42,-44],[47,-27],[-48,-27]],function(x,y){return T(H.C.stroh,.6+(rau((x+90)/9,(y+90)/2,3)-.5)*.5-(y>-31?.2:0),x+90,y+90)});for(i=0;i<16;i++)br(-46+i*6,-28,-48+i*6.2,-23-hs(i,1,3)*4,1,H.C.stroh,.6,i);
  flaeche(f?[[-14,-46],[42,-46],[48,-24],[-6,-21],[-12,-30]]:[[10,-47],[42,-48],[49,-14],[34,-10],[22,-22]],function(x,y){return T(((x-y*.2+200)/8|0)%4===0?H.C.knochen:H.C.rot,.58+(rau((x+90)/6,(y+90)/9,5)-.5)*.5-(y>-27?.16:0),x+90,y+90)});H.klumpen(-31,-43,12,6,E.tuch,{v:.8,rau:.08,k:2});
  // Gestell: Kopfteil links, Fußteil rechts
  br(-49,2,-49,-64,7,H.C.holz,.6,4,{rund:1});br(-50,-58,-36,-60,5,H.C.holz,.62,5);br(-46,-50,-40,-51,4,H.C.holz,.5,6);H.klumpen(-49,-65,4,4,H.C.holz,{v:.7,rau:0});br(48,3,48,-48,7,H.C.holz,.5,7,{rund:1});H.klumpen(48,-49,4,4,H.C.holz,{v:.64,rau:0});br(-46,-23,46,-22,5,H.C.holz,.66,8,{nagel:[4,86]});
  if(f===2){beutel(-37,1,11,11);beutel(-17,3,12.5,12,1);beutel(6,2,11,13);beutel(25,3,12.5,14,1);beutel(41,2,8,15);beutel(8,-41,11,16,1);beutel(28,-42,10,17,1);H.klumpen(-17,4,17,3.4,E.gold,{v:.62,rau:.25,k:3});korn(4,5,34,3,76,4);korn(-10,-38,14,5,30,8)}
  else if(f===1){beutel(-28,1,11,11);beutel(-6,3,11.5,12,1);beutel(29,0,9,14);H.klumpen(-6,4,9,2.4,E.gold,{v:.6,rau:.25,k:3});korn(2,5,14,3,44,4)}
  else{H.klumpen(-16,1,11,3.4,H.C.leder,{v:.5,rau:.3});H.klumpen(-7,0,4,2,H.C.leder,{v:.2,rau:0});[-34,8,24].forEach(function(x){H.klumpen(x,-4,7,2,E.sand,{v:.36,rau:.1})});H.punkt(20,4,E.gold[4])}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ── alle Teile hell: Das Gerüst legt sonst die Lichter der Nachbarbilder mit auf jedes Bild, nachts leuchtete das Rad. Abgedunkelt wird darum hier
function leben(b){szene(b);var L=[];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u,f2){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:true,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0);if(f2)g.drawImage(H.zeichnung(br,ho,ax,ay,function(){f2(i)},{umriss:0}).c,0,0);if(!hell&&b.zeit!=='tag'){g.globalCompositeOperation='source-atop';g.fillStyle=b.zeit==='nacht'?'rgba(10,18,52,.5)':'rgba(96,44,30,.3)';g.fillRect(0,0,br,ho)}}})}
 // Wasserrad: acht Schaufeln, sechs Bilder sind eine Achteldrehung. Vorderes Lager mit im Bild, weil es davor steht
 teil(1492,276,192,204,96,96,6,6,0,false,function(i){var w=-i/6*TAU/8,k,a,r,f=H.FASSUNG[S.fn];
  for(k=0;k<8;k++){a=w+k*TAU/8;br(Math.cos(a)*8,Math.sin(a)*8,Math.cos(a)*78,Math.sin(a)*78,6,H.C.holz,.4,k)}
  for(a=0;a<TAU;a+=.008)for(r=66;r<78;r++)H.punkt(Math.cos(a)*r,Math.sin(a)*r,T(H.C.holz,(r<68||r>75?.34:.56)-Math.cos(a)*.1-Math.sin(a)*.14+(Math.floor((a-w)*r/3)%9===0?-.12:0),a*70+90,r));
  for(k=0;k<8;k++){a=w+(k+.5)*TAU/8;var c=Math.cos(a),s=Math.sin(a);br(c*62-s*9,s*62+c*9,c*91-s*1,s*91+c*1,11,H.C.holz,.66,k+9,{zack:2});if(s<.35)H.klumpen(c*82+s*4,s*82-c*4,6,3.4,FA.flach,{v:.7,k:k});if(c<.1&&s<.5)for(r=0;r<3;r++)H.kasten(c*88-2,s*88+8+(r*13+i*5)%34,2,4,FA.flach[6])}
  balken(-46,102,-4,-6,12,.58,3);balken(46,102,4,-6,12,.46,4);br(-31,58,31,57,8,f.brett,.5,5);H.klumpen(0,0,10,10,H.C.eisen,{v:.56,rau:0});H.klumpen(0,0,4,4,H.C.eisen,{v:.8,rau:0});},1,function(i){for(var k=0;k<90;k++){var u=hs(k,1,4)*2-1,x=u*82-(k*5+i*3)%18,y=76+hs(k,2,4)*20*(1-Math.abs(u)*.6);H.kasten(x,y,4+hs(k,3,4)*13,1+(k%4===0),k%2?FA.flach[5+k%3]:E.gischt[(k+i)%4])}for(k=0;k<16;k++)H.kasten(-34+hs(k,i,7)*60,78-hs(k,i,8)*20,2,2,E.gischt[2])});
 // Gischt im selben Bild, ohne Umriss: ein Teil weniger zu zeichnen
 // Wasser läuft über die Leisten der Rinne und fällt in den Bach
 teil(676,284,160,128,22,20,5,8,0,false,function(i){var x,j,y;for(x=0;x<126;x++)for(j=0;j<7;j++){y=-7-x*.128+j;if(x%26>3&&rau((x+i*5.2)/8+20,j/1.6+20,7)>.66)H.punkt(x+8,y+4,E.gischt[1+(j&1)])}
  for(x=-10;x<8;x++){var w=(8-x)/18;for(y=w*w*14;y<92;y++)if(hs(x,(y-i*8+640)>>4,5)<.42)H.punkt(x,y,E.gischt[hs(x,(y-i*8+640)>>3,6)*4|0])}for(x=0;x<12;x++)H.klumpen((hs(x,i,9)-.5)*36,95+hs(x,i,8)*8,4.4,2.4,E.gischt,{v:.72,k:x})});
 // Glitzern auf dem Bach, Funkeln im Kies. Meistens Glimmer
 [[1010,690]].forEach(function(p,k){teil(p[0],p[1],72,34,36,17,5,5,.5+k*.6,false,function(i){for(var j=0;j<7;j++){var x=(hs(j,k,1)-.5)*50+i*2.4,l=5+hs(j,k,2)*12,o=(i+j)%5;if(o<3)H.kasten(x-l/2,(hs(j,k,3)-.5)*28+x*.1,l*(1-o*.24),1,E.gischt[o])}})});
 [[1330,776]].forEach(function(p,k){teil(p[0],p[1],15,15,7,7,5,9,2.3+k*1.3,true,function(i){if(!i)return;var l=[0,2,6,4,1][i];H.kasten(-l,0,2*l+1,1,E.gold[4]);H.kasten(0,-l,1,2*l+1,E.gold[4]);H.kasten(-1,-1,3,3,E.gold[5])})});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'gold-wash',karren:[1000,1185],posten:{feuer:[[1490,1010],[1424,590]],barrikade:[[1130,612],[1450,1150]],turm:[1740,690],glocke:[1580,540],huette:[1640,1110]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);fluss(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'gold-dust',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;bett(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ze=S.L[0],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:ze.x-20,y:ze.y-60,r:260,farbe:f,kraft:k},{x:807,y:270,r:260,farbe:f,kraft:k},{x:218,y:284,r:200,farbe:f,kraft:k*.8}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
