// WAS DIE DATEI TUT: Kampfbild „Pig Farm“ (RZ34, RAUBZUG_FAHRPLAN.md): Sie fressen alles. Wir fragen nicht, was. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Hügel, Bäume und Bodenrechner nach cattle-ranch.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Hügel mit Rübenfeld und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), darauf Flechtzaun und Bäume aus wenigen vorgezeichneten Stücken.
//  oben: Gürtelwand, Koben mit drei Türen, Tor mit Hauern, Zeugenstuhl, Futterküche mit Kessel, Eichelbaum; Fuß bei fuss(x), also hinter der Kampffläche
//  Boden erzählt den Betrieb: tiefer Schlamm voller Schalentritte, Suhlen, Bretterwege, Rübenreste. Eine Sandalenspur führt vom Tor zum Trog. Keine führt weg.
//  Die Schweine bleiben in Koben und Kisten: Es gibt keinen echten Zeichner für sie, und gemalt wird keins (Regel 22).
//  Drei Fassungen: grün (Eichen, nasser Schlamm), trocken (Korkeichen, Staubkruste), kalt (Tannen, Reif, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA,KN,HO,EI,LE,BB,GN,TR,KT,HF,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2,exp=Math.exp;
// Kurznamen der Zeichner: ka Kasten, kl Klumpen, pu Punkt, ta Schild, du abdunkeln, se Seil, br Brett; KN Knochen, HO Holz, EI Eisen, LE Leder, BB bleiches Holz, DK Dunkel; ro und zf Rauschen und Zufall um 0; GN, TR, KT Fassung; Z1 Schildzeilen aus der Sprachdatei, B2 helles Schild
function Z1(a,b){var L=[[H.t(a),1]];if(b)L.push([H.t(b),1]);return L}function B2(k,s){return{r:BB,k:k,schief:s}}
function ro(x,y,k){return rau(x+40,y+40,k)-.5}function zf(a,b,c){return hs(a,b,c)-.5}
function an(h){H=h;C=h.C;KN=C['knochen'];HO=C['holz'];EI=C['eisen'];LE=C['leder'];BB=C['bleich']}
function ka(x,y,b,h,c){H.kasten(x,y,b,h,c)}function kl(x,y,a,b,r,o){H.klumpen(x,y,a,b,r,o)}function pu(x,y,c){H.punkt(x,y,c)}function ta(x,y,b,h,z,o){H.schild(x,y,b,h,z,o)}function du(x,y,f){H.dunkel(x,y,f)}function se(a,b,c,d,h,w){H.seil(a,b,c,d,h,w)}
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),glut:F('2a0f0a 5c1a0e 96300f d25a18 f49a34 ffd46a'),rauch:F('5d5a58 77736f 918d88 aca8a2 c6c2bb dcd8d0'),
 weiss:F('9a968c b9b5a9 d3cfc3 e6e3d9 f3f1ea fdfcf8'),ruebe:F('5a4a52 8a7a80 b9aca9 d9d0c6 eee8dc fbf8f0'),lila:F('3f1636 5c2350 7d3a6e 9c568b b87aa6 d2a0c0'),ton:F('4a2113 6d3520 8f4b2e ab6340 c47d57 d99c78 ebbd9d'),
 schlamm:F('17100b 21170f 2e2116 3b2b1d 4a3726 5c4633 75604a'),glanz:F('4a4038 6b625a 8f8a84 b3b2ae'),brei:F('2e2110 473419 624a22 7e6330 9a7f42 b59c5b cdb879'),mist:F('20170d 30240f 433417 574521 6b572d 80693a'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),grau:F('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 eis:F('4d6070 647a8b 8096a6 9fb3c0 bccbd5'),laubC:F('33180c 4d250f 6a3513 86481a a05f25 b87936 cc9650 dcb170'),
 moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
var FASS={
 gruen:{grund:F('2c1c13 3b271a 4a3323 5a4030 6a4d3a 7a5b46 8c6c54 a08066'),pfad:F('20140d 2d1d13 3b281b 4a3424 594030 684d3a 785b46 8a6c55'),gras:F('22340f 30481a 405d22 52722c 668738 7c9b48 96b05e'),halm:F('4a3a28 5c4a34 6f5b42 826d51 958061 a89374'),fern:['7d9fae','5f8792','4b7472'],
  weide:['6d9a5c 7faa64 92b96e a5c67d','4d7f3a 5e9143 71a24e 86b35d','37622a 457533 55883d 689a4a'],baum:['eiche','eiche2','eiche']},
 trocken:{grund:F('4a2f1e 5d3e28 714e34 856041 98724f aa845f bd9973 d0b08b'),pfad:F('38231a 493020 5b3f2a 6d4e35 7f5e42 917050 a48360 b89975'),gras:F('62491f 7c602b 957738 ad8d48 c3a45b d5ba70 e6d08d'),halm:F('8a6a48 9c7b56 ae8d66 c0a078 d0b38c e0c8a4'),fern:['c9a078','a97d59','8a6b4a'],
  weide:['c9ad68 d3ba76 dec787 e9d59b','ac8d47 bb9d54 c9ad63 d7bd76','8a7034 9a8040 ab914d bca25d'],baum:['eiche2','eiche','eiche2']},
 kalt:{grund:F('261d1a 372b26 483a33 5a4a42 6b5b52 7d6d63 918177 a7988d'),pfad:F('1e1614 2d221e 3d302a 4e3f38 5f4f47 706057 837369 978880'),gras:F('36443a 47574b 5a6a5c 6d7d6e 819182 97a596 afbaad'),halm:F('5b5049 6d6159 80736a 93867d a69a91 bab0a8'),fern:['a3b2c4','8595a9','64748a'],
  weide:['9fb3b5 aec0c2 bfced0 d3dee0','7c9493 8da4a2 9fb4b2 b4c6c5','5a7270 6b8381 7e9593 94a9a7'],baum:['tanne','tanne2','tanne','kahl']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'trog',x:w===4?j(530,8):j(430,14),y:j(596,8),r:54,mb:360,mh:230},
  {typ:'tisch',x:w===4?j(556,6):j(496,8),y:w===3?j(1010,6):j(1066,8),r:50,mb:340,mh:260},
  {typ:'miete',x:j(1238,8),y:j(538,6),r:42,mb:280,mh:240},
  {typ:'pfahl',x:j(858,12),y:j(552,8),r:28,mb:240,mh:260},
  {typ:'bad',x:j(322,10),y:j(934,8),r:46,mb:300,mh:220},
  {typ:'faesser',x:j(1716,20),y:j(930,10),r:36,mb:260,mh:230},
  {typ:'koffer',x:j(1800,8),y:j(1090,12),r:36,mb:280,mh:230}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Zaun und außerhalb der Kampffläche
 var D=[{typ:'guertel',x:164,y:372,mb:300,mh:290},{typ:'koben',x:560,y:374,mb:620,mh:400},{typ:'tor',x:TOR,y:374,mb:470,mh:460},{typ:'zeuge',x:1306,y:372,mb:190,mh:260},{typ:'kueche',x:1560,y:374,mb:480,mh:450},{typ:'eichel',x:1902,y:376,mb:480,mh:500}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?720:660)+z()*50,n=0;y<(w===3?1180:1370);y+=110+z()*50,n++){var t=z();D.push({typ:n%2?(t<.4?'mist':t<.7?'fels':'pfosten'):'baum',art:AR[(n+i*2+(t*3|0))%AR.length],x:round(n%2?(i?1934+z()*100:40+z()*100):i?2036+z()*60:z()*50-14),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
var TOR=1078;
function fuss(x){return 344+6*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*12}
// Bretterwege: Tor → Kisten → Karren, dazu Küche → Koben am Zaun entlang. SPUR: einer ging zum Trog
var STEG=[[TOR,372],[TOR+4,440],[1062,560],[1010,690],[980,800],[950,900],[906,1000],[900,1080],[960,1160]],QUER=[[1500,432],[1380,424],[1240,430],[1100,424],[960,432],[800,424],[640,432],[500,424]],SPUR=[[TOR-26,386],[1000,470],[880,640],[720,650],[590,640],[486,622]];
function strecke(W,x,y){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}return d}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(max(8,min(255,(c&255)*f)),min(255,(c>>8&255)*f),min(255,(c>>16&255)*f))}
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
  // Hecken und einzelne Bäume auf der Kuppe, ferner Zaun am Hang
  if(i<2)for(var j=0;j<46;j++){x=hs(j,i,s+30)*B0;if(rau(x/140,i,s+31)<.5)continue;var g=(5+hs(j,i,s+32)*8)*(1+i*.6);oval(x,t[min(B0-1,x|0)]-g*.5,g*1.5,g,function(a,c,u,w,e){if(e>.7&&hs(a>>1,c>>1,j)<.4)return;P(a,c,T(TR?E.laubB:KT?E.tanne:E.laubA,.5+i*-.08-u*.2-w*.3+(hs(a>>1,c>>1,j)-.5)*.3,a,c))})}
  if(i)for(x=0;x<B0;x++){y=t[x]+20+i*5;if(abs(x-TOR)<30)continue;ton(x,y,.66);ton(x,y+5,.72);if(x%(26+i*8)<2)for(j=-4;j<11;j++)ton(x,y+j,.6)}});
 // der Pfad zieht hinter dem Tor über die Weide davon
 for(y=250;y<362;y++){var q=(y-250)/112,m=TOR+sin(q*4.4)*50*(1-q)-60*(1-q)*(1-q),w=3+q*q*92;for(x=floor(m-w);x<m+w;x++)if(abs(x-m)/w<.86+(rau(x/9,y/4,s+40)-.5)*.5)P(x,y,T(FA.pfad,.62-(1-q)*.04+(rau(x/8,y/3,s+41)-.5)*.5,x,y))}}
var BAUM={};
function baumbild(art,b){var k=art+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){var v=/2$/.test(art)?17:3;BAEUME[art.replace('2','')](v)},{schnee:art==='eiche'||art==='eiche2'?(b.schnee?5:0):b.schnee?7:KT?4:0})}
// Flechtzaun: Pfähle, dazwischen Weidenruten im Wechsel davor und dahinter
function geflecht(b,h,k,r){for(var j=0;j<h;j+=5)for(var x=-b/2;x<b/2;x++){var u=(x+b/2)/25,q=sin(u*3.1416+(j/5&1?3.1416:0)),y=-6-j+q*1.6+ro(x/20,j,k)*5;for(var i=0;i<5;i++)pu(x,y+i,T(r,.5+q*.2-(i===4?.26:i===0?-.12:0)+zf(x>>2,j,k)*.24,x+200,y+300))}}
function zaunstueck(k,b){return H.zeichnung(300,130,150,112,function(){var i;for(i=0;i<13;i++)br(-150+i*25,4,-150+i*25+zf(k,i,3)*4,-66-hs(k,i,4)*14,7,HF.holz,.5,k*7+i,{rund:1,spitz:5});geflecht(300,k===2?46:56,k,HF.holz);if(k===1){fetzen(-52,-58,C.rot)}if(k===2){for(i=0;i<9;i++)br(20+i*6,-52,16+i*7+zf(i,1,3)*10,-66-hs(i,2,3)*12,3,HF.holz,.6,i)}},{schnee:b.schnee?5:0})}
function reihe(g,b){var A=FA.baum,L=[[30,316,0],[300,300,1],[850,304,2],[1240,300,1],[1390,304,0],[1720,300,2]],i,x;L.forEach(function(p){if(S.w===1&&p[1]<302)return;var B=baumbild(A[(p[2]+S.s)%A.length],b),q=p[2]===1?.66:.8,x=p[0]+zf(p[0],S.s,3)*30;g.save();g.translate(round(x),p[1]);g.scale(q,q);H.schatten(g,B,0,0,null,.2);g.drawImage(B.c,-B.ax,-B.ay);g.restore()});
 var Q=[0,1,2].map(function(k){return zaunstueck(k,b)});for(i=0;i<8;i++){x=100+i*300;var B=Q[(i+S.s)%3];g.save();g.beginPath();g.rect(0,0,TOR-140,500);g.rect(TOR+140,0,B0,500);g.clip();H.schatten(g,B,x,356,null,.3);g.drawImage(B.c,x-B.ax,356-B.ay);g.restore()}}

// ── Boden ──
var MAT,SUHLE=[[1500,690,118,38],[250,752,88,28],[1530,1236,130,40],[400,1262,96,27],[1730,540,70,21],[690,1170,74,20],[1290,980,70,20],[720,520,60,16]];
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,kalt=KT,tr=TR,schnee=!!b.schnee,L=S.L;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  // nass getreten: um Trog, Bad, Tisch, Koben, Küche, längs der Bretter
  var pf=max(46-strecke(STEG,x,y),30-strecke(QUER,x,y))+rau(x/70,y/60,s+1)*46;function um(q,r,a,c){pf=max(pf,r-hypot((x-q.x)*a,(y-q.y)*c)+rau(x/40,y/30,s+2)*20)}
  um(L[0],86,.56,1.3);um(L[2],60,.62,1.3);um(L[4],76,.56,1.3);um(L[1],60,.6,1.4);um({x:912,y:1050},92,.46,1.05);um({x:560,y:392},84,.28,1.5);um({x:1540,y:392},66,.34,1.5);if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var ra=min(x,B0-x)/300,ru=(Z0-y)/210,mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/170,y/100,s+3)*.6+rau(x/56,y/34,s+4)*.4+max(0,1-ra)*.42+max(0,1-ru)*.3-.13;                          // Gras hält sich nur am Rand
  fe[2][o]=rau(x/150,y/80,s+5)*.62+rau(x/50,y/28,s+6)*.38;                                                              // trockene Kruste
  fe[3][o]=rau(x/190,y/90,s+7)*.62+rau(x/60,y/30,s+8)*.38;                                                              // Glanz: hier steht das Wasser im Schlamm
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.13+(1-mi)*.05-max(0,mi-.95)*.3;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grund,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*24?E.schlamm:E.wasser;v=.34+(na<16?.2:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.8}
   else if(z[0]+fr*30>0){m=1;r=FA.pfad;v=.5+l1*.3+l2*.66+(a3-.5)*.1}
   else if(z[1]+fr*.34>.62){m=2;r=FA.gras;v=.47+l3*.4+l2*.24+(a1-.5)*.24+(z[2]-.5)*.3}
   else if(z[2]+fr*.24>.61){m=3;r=FA.halm;v=.46+l2*.6+l1*.2+(a3-.5)*.1}
   else v=.47+l1*.3+l2*.72+l3*.1+(a3-.5)*.1;
   // nasse Kuppen glänzen: schmale Lichter auf der hellen Seite der Wülste
   if(m<2&&!tr&&z[3]>.57&&l2>.1&&l2<.17&&a1>.4){r=E.glanz;v=.1+(z[3]-.55)*2.6+(m?0:.12)}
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
function ruebe(x,y,r,k,setz,o){o=o||{};var X,Y;for(Y=-ceil(r);Y<=r*1.5;Y++)for(X=-ceil(r);X<=r;X++){var u=X/r,v=Y/r,q=v>.55?abs(u)*(1+(v-.55)*4.4)*1.2:u*u+v*v;if(q>1)continue;var l=.66-u*.24-v*.2-(q>.8?.16:0)+zf(X+k,Y,k)*.16;setz(x+X,y+Y,T(v<-.12+zf(X>>1,k,5)*.4?E.lila:E.ruebe,l,x+X+300,y+Y+300))}
 if(o.laub!==0)for(var i=0;i<4;i++)for(var a=0;a<r*1.3;a++){X=(i-1.5)*(1+a*.34);setz(x+X,y-r*.9-a,E.moos[min(6,2+(i&1)+(a/r*2.4|0))]);setz(x+X+1,y-r*.9-a,E.moos[1+(i&1)])}}
function brettweg(W,n,w,k){var z=H.zufall(k),l=[0],i,t;for(i=1;i<W.length;i++)l.push(l[i-1]+hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]));
 for(i=0;i<n;i++){t=(i+.5)/n*l[l.length-1];for(var a=1;l[a]<t;)a++;var p=W[a-1],q=W[a],u=(t-l[a-1])/(l[a]-l[a-1]),x=p[0]+(q[0]-p[0])*u+zf(i,1,k)*7,y=p[1]+(q[1]-p[1])*u+zf(i,2,k)*3,m;if(abs(q[0]-p[0])>abs(q[1]-p[1]))y+=i&1?7:-7;m=mat(x,y);if(m===9||m===5||hs(i,3,k)<(abs(y-800)<70?.46:.13))continue;
  var hoch=abs(q[1]-p[1])>abs(q[0]-p[0]),dr=zf(i,4,k)*(hoch?.24:.09),L=w+zf(i,5,k)*12,B=12,c=cos(dr),d=sin(dr);
  for(var s=-L/2;s<L/2;s+=.7)for(var e=-B/2;e<B/2;e+=.7){var X=x+s*c-e*d,Y=y+s*d*.8+e*c*(hoch?1:.9);if(rau(s/11+i,e/5,k)<.27||L/2-abs(s)<hs(e+20,i,k)*6)continue;P(X,Y,T(HF.brett,.47+hs(i,6,k)*.12+(rau(s/24,e/2,i+k)-.5)*.34+(e<-B/2+1.5?.14:e>B/2-1.6?-.22:0),X,Y));if(e>B/2-1.6){ton(X+1,Y+1,.62);ton(X+1,Y+2,.76)}}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,n,a,s=S.s,schnee=b.schnee;
 for(i=0;i<5000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y+1,.8)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 for(i=0;i<170;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.4,C.stein,i)}
 // Suhlen: Brühe mit Himmelslicht, aufgeworfener Rand
 SUHLE.forEach(function(p,k){if(mat(p[0],p[1])===5)return;oval(p[0],p[1],p[2]*1.4,p[3]*1.55,function(x,y,u,v){if(mat(x,y)>8)return;var r=hypot(u*1.4,v*1.55)+(rau(x/26,y/14,k+30)-.5)*.62;if(r<.86){var f=rau(x/44,y/5,34)+(rau(x/9,y/3,35)-.5)*.2;P(x,y,f>.64&&r<.74?T(KT?E.eis:E.wasser,.5+(f-.64)*2.4,x,y):T(E.schlamm,.36+(rau(x/30,y/6,33)-.5)*.5+(r>.72?max(-.18,min(.16,v*.5)):0),x,y));MAT[y*B0+x]=7}else if(r<1.06)P(x,y,T(FA.pfad,.3+(r-.86)*1.2+max(-.12,min(.2,v*.6)),x,y))});if(k%2===0)for(i=0;i<3;i++){a=p[0]+zf(i,k,50)*p[2];n=p[1]+zf(i,k,51)*p[3]*.8;oval(a,n,5,3.4,function(x,y,u,v,q){P(x,y,q>.5?E.schlamm[v<0?5:2]:E.schlamm[u+v<-.3?6:3])})}});
 // Tausende Tritte
 klauen(STEG,300,96,31,.8,.68);klauen([[S.L[0].x-120,S.L[0].y+16],[S.L[0].x+130,S.L[0].y+16]],130,56,32,.8,.68);klauen([[S.L[4].x-60,S.L[4].y+20],[S.L[4].x+120,S.L[4].y+16]],70,50,33,.8,.7);klauen([[340,430],[800,430]],150,44,35,.8,.68);klauen([[520,700],[800,690],[1200,700],[1500,760],[1650,900],[1500,1120],[1200,1240],[800,1260],[500,1200]],420,130,34,.74,.78);
 brettweg(QUER,34,64,60);brettweg(STEG,58,70,61);
 // Sandalen gehen vom Tor zum Trog. Ab der Hälfte laufen andere Spuren mit
 kurve(SPUR,function(x,y,i){if(i%8)return;var q=i%16?1:-1;y+=q*6;x+=q*2;if(mat(x,y)>7)return;oval(x,y,8,3.8,function(a,c,u,v){ton(a,c,v<-.2?.5:.62)});oval(x+9,y+.5,3.4,3,function(a,c){ton(a,c,.6)});oval(x,y+4.6,6,1,function(a,c){ton(a,c,1.2)})},272);klauen(SPUR.slice(3),90,40,36,.8,.62);
 // Wühlstellen: aufgebrochene Erde, Klumpen am Rand
 for(i=0;i<20;i++){x=230+z()*1620;y=440+z()*860;n=15+z()*16;if(abs(y-800)<80||mat(x,y)>3||hypot(x-900,y-1070)<150)continue;oval(x,y,n,n*.42,function(X,Y,u,v,q){if(q<.6+ro(X/6,Y/4,i)*.7)P(X,Y,T(E.schlamm,.62-q*.2+v*.3+ro(X/4,Y/3,i)*.3,X,Y))});for(j=0;j<11;j++){a=j/11*3.6-.25;kiesel(x+cos(a)*n*1.02,y+sin(a)*n*.5,2+hs(i,j,4)*3.4,FA.pfad,i*9+j)}}
 // Rutschbahn am Trog: hier hielt sich jemand fest, zehn Finger lang
 for(i=0;i<10;i++){n=26+hs(i,1,9)*22;for(j=0;j<n;j++){x=S.L[0].x+118+j+(i>4?4:0);y=S.L[0].y+8+i*3+(i>4?9:0)+j*.06;if(mat(x,y)<5){ton(x,y,.5);ton(x,y+1,1.2)}}}
 // Rübenreste: geviertelt, angebissen, Laub
 [[S.L[0].x,S.L[0].y+16,150,34,34],[S.L[2].x,S.L[2].y+14,100,26,20],[560,410,240,26,26],[1530,412,170,26,20],[920,1064,120,36,16],[1040,800,760,420,46]].forEach(function(p,g){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z());x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];m=mat(x,y);if(m>4&&m!==6||g===5&&abs(y-800)<50)continue;schatten(x+2,y+3,7,3.4,.66);if(i%3===0)ruebe(x,y,3.4+z()*2,i,P,{laub:i%2});else if(i%3===1)oval(x,y,4+z()*2,2.6,function(X,Y,u,v){if(u>.2&&v<0)return;P(X,Y,v<-.3?E.lila[3]:E.ruebe[u<-.2?5:3])});else for(j=0;j<7;j++)P(x+j,y-sin(j)*2,E.moos[3+(j&1)])}});
 // Stroh vor Koben und Kisten
 [[560,388,260,20,700],[914,1062,110,30,380],[S.L[1].x+10,S.L[1].y+8,80,18,90]].forEach(function(p){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z())*(1+z()*.4);x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];if(mat(x,y)>4&&mat(x,y)!==6)continue;a=z()*3;n=4+z()*7;for(j=0;j<n;j++){P(x+cos(a)*j,y+sin(a)*j*.6,C.stroh[2+(i%4)]);if(j&1)ton(x+cos(a)*j,y+sin(a)*j*.6+1,.76)}}});
 // Eicheln unter dem Baum
 for(i=0;i<70;i++){x=1780+z()*270;y=384+z()*z()*190;if(mat(x,y)>4)continue;ton(x+2,y+2,.6);P(x,y,C.bronze[4]);P(x+1,y,C.bronze[3]);P(x,y-1,C.bronze[5]);P(x+1,y-1,HO[2]);P(x-1,y-1,HO[2])}
 // Büschel am Rand, in der grünen Fassung Butterblumen
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>3||i%60))continue;n=3+z()*3|0;var h=(TR?7:4)+z()*(TR?9:7);for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 if(!schnee&&GN)for(i=0;i<1300;i++){x=z()*B0;y=372+z()*1050;if(mat(x,y)!==2||rau(x/90,y/60,s+97)<.5)continue;P(x-1,y,E.gelb[2]);P(x+1,y,E.gelb[2]);P(x,y-1,E.gelb[3]);P(x,y+1,E.gelb[1]);ton(x+1,y+2,.7)}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
function heu(x,y,a,c,k,n){for(var i=0;i<(n||a*c/5);i++){var u=(hs(i,1,k)-.5)*2,v=(hs(i,2,k)-.5)*2;if(u*u+v*v>1)continue;var w=zf(i,3,k)*2.4,l=5+hs(i,4,k)*8,X=x+u*a,Y=y+v*c;for(var j=0;j<l;j++)pu(X+cos(w)*j,Y+sin(w)*j,T(C.stroh,.56-u*.16-v*.24+zf(i,5,k)*.42,X+300,Y+400))}}
function glocke(x,y,g){br(x-7*g,y-14*g,x+7*g,y-14*g,4*g,LE,.6,1);for(var j=0;j<20*g;j++){var w=(5+j/(20*g)*5)*g;for(var i=-w;i<=w;i++)pu(x+i,y-11*g+j,T(C.bronze,.62-i/w*.26-(j>16*g?.2:0),i+40,j))}kl(x,y+9*g,2.4*g,2.4*g,EI,{v:.4,rau:0})}
function fetzen(x,y,r){for(var j=0;j<24;j++)for(var i=0;i<14;i++)if(j<18+hs(i>>1,1,4)*7)pu(x+i,y+j,r[j<2?4:3-(i%6>3?1:0)])}
function eimer(x,y,g,f){for(var j=0;j<20*g;j++){var w=(9+j/g*.12)*g;for(var i=-w;i<w;i++)pu(x+i,y-j,T(j%(14*g)<3?EI:HO,.6-i/g*.022,i+40,j))}kl(x,y-20*g,10*g,3.4*g,f?E.brei:DK,{v:f?.8:.3,rau:0});for(var a=0;a<3.1;a+=.06)pu(x-cos(a)*11*g,y-20*g-sin(a)*9*g,EI[5])}

function rueb(x,y,r,k,l){ruebe(x,y,r,k,pu,{laub:l})}
function sandale(x,y,s){for(var i=-11;i<=9;i++){var w=i<-4?3.4:i<2?2.6:4;for(var j=-w;j<=w;j++)pu(x+i*s,y+j*.7,LE[j<0?5:3]);pu(x+i*s,y+w*.7+1,LE[1])}for(i=0;i<6;i++){ka(x+(2+i*.6)*s,y-3-i*.4,2,2,LE[2]);ka(x+(7-i*.6)*s,y-3-i*.4,2,2,LE[2])}}
function hauer(x,y,g,s){for(var q=0;q<1;q+=.012/g+.004){var a=x+s*g*(30*sin(q*1.9)),c=y-g*(58*q*q+6*q),w=g*(8.4*(1-q)+1.2);kl(a,c,w,w,KN,{v:.74-s*.05-(q<.16?.24:0)+(q*40|0)%7*.008,rau:0})}}
function fass(x,y,g,k,o){for(var j=0;j<44*g;j++){var q=j/(44*g),w=(15+sin(q*3.14)*5)*g;for(var i=-w;i<=w;i++){var ei=q>.12&&q<.2||q>.78&&q<.86;pu(x+i,y-j,T(ei?EI:HO,.6-i/w*.28-((i/w*4+9)%1<.14&&!ei?.18:0)+ro(i/4,j/12,k)*.2,i+60,j))}}kl(x,y-44*g,15*g,4.4*g,o?r0(o):HO,{v:o?.5:.7,rau:o?.1:0,k:k})}
function r0(o){return E[o]||C[o]||HO}
function topf(x,y,w,h,k){for(var j=0;j<h;j++){var q=j/h,m=w*(q<.2?.62+q*1.9:q>.86?.92+(q-.86)*.9:1-(q-.2)*.12);for(var i=-m;i<=m;i++)pu(x+i,y-j,T(EI,.4-i/m*.28-(1-q)*.12+(i<-m*.4&&i>-m*.66?.18:0)+ro(i/4,j/4,k)*.18,i+80,j+40))}}
function schnalle(x,y,g,a){var i,j;for(j=0;j<40;j++){ka(x-7+sin(j/9)*1.5,y+j,14,1,LE[j%9===0?1:4]);ka(x-7+sin(j/9)*1.5,y+j,2,1,LE[5]);ka(x+6+sin(j/9)*1.5,y+j,1,1,LE[1])}for(i=0;i<TAU;i+=.07){var u=cos(i),v=sin(i),f=a===1?1/max(abs(u),abs(v))*.86:a===2?.62+.38*abs(cos(i*2.5+.8)):a===3?1.05-.35*pow(max(0,-v),6)-.3*pow(max(0,v),1)*abs(u)*1.4:1;ka(x+u*g*f-1,y+8+v*g*f*.9-1,3,3,(a===4?EI:C.bronze)[(u+v<-.2?6:u+v>.7?3:5)])}ka(x-1,y+1,3,14,EI[6])}

// ── Bäume, nach hunter.js ──
var DAB=['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111'].map(function(s){return s.split(',')});
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;B.forEach(function(q){y0=min(y0,q[1]-q[3]);y1=max(y1,q[1]+q[3])});
 B.forEach(function(q,i){function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=floor(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=floor(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+ro(x/9,y/8,k+i)*.5)pu(x,y,T(r,licht(u,v,y)-.16+ro(x/8,y/6,k+7)*.2,x+400,y+600))}
  var m=round(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var w=sqrt(max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*w;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+zf(n,k,3)*.3+ro(x/15,y/11,k+9)*.22,D=DAB[n%5],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')pu(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),(x|0)+400,(y|0)+600))}})}
function stamm(h,w0,r,k,bi,mo){for(var y=-h;y<26;y++){var q=-y/h,w=w0*(1-.3*q)+(y>-46?pow((y+46)/46,2.2)*w0*.62:0),m=bi*q*q;if(y>4)w*=max(0,1-(y-4)/22);
  for(var x=floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,za=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+(rau(y/7+90,u>0?1:9,k)-.5)*.12||y>4+za+(1-abs(u))*8)continue;var f=rau((x-m)/w*4.6+rau(y/26+90,x/30+90,k+2)*1.6+40,y/24+90,k+1),v=.56-u*.3+(f-.5)*.46-max(0,q-.7)*.5-(y>8?.1:0)-(f<.3?.12:0);
   pu(x,y,mo&&u<.5&&rau(x/10+90,y/16+90,k+5)+(y>-50?.12:0)-q*.5>.74?T(E.moos,v,x+400,y+600):T(r,v,x+400,y+600))}}}
function ast(ax,ay,bx,by,w,r,k){br(ax,ay,bx,by,w,r,.46,k,RU)}
var BAEUME={
 eiche:function(k){var r=E.eiche,l=KT?E.laubC:k>9?E.laubB:E.laubA,h=130+hs(k,1,1)*30,bi=zf(k,2,1)*30,i,B=[],Q=[],t=-h-96;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*42+hs(k,i,4)*20,t+30-sin(i/5*3.14)*44+hs(k,i,5)*18,46,38]);for(i=0;i<8;i++){var a=i*2.4+k;Q.push([bi+cos(a)*(40+hs(k,i,6)*52),t+sin(a)*(26+hs(k,i,7)*26)-8,36+hs(k,i,8)*14,28+hs(k,i,9)*12])}
  krone(B,l,k,.4);stamm(h,29,r,k,bi,GN);ast(bi-8,-h+26,bi-82,-h-64,16,r,k);ast(bi+8,-h+20,bi+78,-h-72,15,r,k+1);ast(bi,-h+10,bi+8,-h-90,16,r,k+2);Q.sort(function(p,q){return p[1]-q[1]});krone(Q,l,k+20,.6)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.eiche,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 kahl:function(k){var r=E.grau,h=210;stamm(h,15,r,k,20);(function zweig(x,y,a,l,w,t){var X=x+cos(a)*l,Y=y+sin(a)*l;br(x,y,X,Y,max(2,w),r,.46,k+t,RU);if(t>3)return;for(var i=0;i<3;i++)zweig(x+(X-x)*(.6+i*.2),y+(Y-y)*(.6+i*.2),a+(i-1)*.62+zf(k*7+t,i,x|0)*.4,l*(.72-i*.03),w*.62,t+1)})(18,-h+16,-1.6,56,11,0)},
 _:0};

// ── Große Dinge ──
var DING={
 // Tor: zwei Eichenstämme, Querbalken, die Hauer des Gründers. Termine nach Vereinbarung
 tor:function(d){var i,s;balken(-138,8,-132,-240,27,.54,d.k);balken(138,8,132,-240,27,.44,d.k+1);
  for(s=-1;s<2;s+=2){fels(s*154,-4,17,12,d.k+s,.5);fels(s*128,3,15,10,d.k+s+4,.54);for(i=0;i<5;i++)se(s*132-15,-220+i*5,s*132+14,-216+i*5,0,4)}
  // Torflügel aus Flechtwerk, beide nach hinten offen
  for(s=-1;s<2;s+=2){for(i=0;i<4;i++)br(s*122,-18-i*25,s*90,-28-i*22,11,HF.brett,s<0?.5:.38,d.k+i+s*9+20,{zack:3});br(s*92,-16,s*92,-104,9,HF.holz,.42,d.k+18+s)}
  balken(-190,-230,190,-236,30,.6,d.k+3);br(-150,-202,150,-205,9,HF.holz,.42,d.k+4,RU);
  hauer(-34,-246,1.15,-1);hauer(34,-246,1.15,1);kl(0,-246,38,13,EI,{v:.46,rau:.05});for(i=0;i<5;i++)kl(-26+i*13,-247,3,3,C.bronze,{v:.7,rau:0});fetzen(150,-170,C.rot);
  se(-100,-218,-98,-190,0,4);se(100,-218,98,-190,0,4);ta(0,-192,244,34,[[H.t('tor1'),2]],{k:d.k%50,schief:-.01});ta(30,-160,176,17,Z1('tor2'),B2(d.k%40,.04));
  // Glocke und Matte
  br(-122,-118,-100,-120,5,HF.holz,.6,5);glocke(-102,-96,.9);br(-62,6,62,4,20,C.stroh,.5,9,{zack:4});H.wort(H.t('matte'),0,-4,1,HO[0])},
 // Koben: drei Türen, dahinter Dunkel. Die mittlere arbeitet
 koben:function(d,b){var i,x,y,q,f=HF,K=d.k;for(y=-138;y<4;y++)for(x=-262;x<=262;x++)pu(x,y,T(DK,.22+(y+138)/300+zf(x>>1,y>>1,3)*.2,x+300,y+200));
  for(i=0;i<8;i++){for(q=0;q<2;q++)br(q?116:-262,-10-i*17,q?262:-116,-10-i*17+zf(i,q,K)*3,18,f.holz,.42+hs(i,q,K)*.12,K+i*3+q,RU);br(-118,-10-i*17,118,-11-i*17,18,f.holz,.38+hs(i,3,K)*.1,K+i+70,RU)}
  [-174,0,174].forEach(function(X,k){var w=52;for(y=-124;y<3;y++)for(x=-w;x<=w;x++)pu(X+x,y,T(DK,.1+(y+124)/340+zf(x>>1,y>>1,5)*.18,x+90,y+200));heu(X,-60,46,8,k+4,70);
   // oben Gitterstäbe, unten Bohlentür
   for(i=0;i<5;i++)br(X-40+i*20,-60,X-40+i*20+(k===1?zf(i,3,K)*9:0),-124,6,EI,.44,i+k*7,RU);kobentuer(X,0,k,0);
   br(X-w-4,4,X-w-3,-130,12,f.holz,.56,K+k*5,RU);br(X+w+4,4,X+w+3,-130,12,f.holz,.42,K+k*5+1,RU);br(X-w-12,-130,X+w+12,-131,13,f.holz,.58,K+k*5+2,RU);
   ta(X,-119,[62,56,76][k],15,Z1(['tuer1','tuer2','tuer3'][k]),B2(k+4,(k-1)*.03));
   // Futterklappe unten, davor halber Trog
   if(k!==1){kl(X,-13,20,13,DK,{v:.2,rau:0});br(X-28,3,X+28,3,12,HO,.5,k+3,{zack:2});for(i=0;i<9;i++)kl(X-22+i*5.4,-3,5,3,E.brei,{k:i,v:.5});rueb(X+9,-7,4,3,0)}});
  // Biss-Spuren an den Bohlen rechts und links
  [[-104,-20],[104,-34],[250,-22]].forEach(function(p,k){for(i=0;i<9;i++)kl(p[0]+zf(i,k,7)*12,p[1]+i*2.4,4,2.4,BB,{v:.7,k:i,rau:.3})});
  [-262,262].forEach(function(q,k){balken(q,6,q,-148,18,.56-k*.1,K+k+40)});balken(-280,-146,280,-148,15,.6,K+50);
  H.dach(0,-230,584,90,f.dach,K,{oben:500,lage:14});br(-250,-230,250,-233,12,f.holz,.6,K+51,RU);
  ta(0,-214,300,50,[[H.t('koben1'),2],[H.t('koben2'),1]],{k:K%60,schief:-.01});
  // Zwischen den Türen hängt, wer gewonnen hat: Schinken und Würste
  se(-87,-122,-87,-100,0,3);kl(-87,-70,15,21,C.rot,{v:.5,rau:.05,k:3});kl(-90,-76,11,14,E.ton,{v:.72,rau:.05,k:4});br(-87,-90,-87,-104,6,KN,.74,3,RU);kl(-87,-105,5,4,KN,{v:.8,rau:0});ka(-93,-62,9,2,E.ton[6]);
  for(i=0;i<12;i++)kl(69+i*3.4,-106+sin(i/11*3.14)*34,5,4.6,E.ton,{v:.5+(i&1)*.1,rau:0});
  // Napf-Turm und Besen, sauber gehalten wird hier nämlich
  for(i=0;i<4;i++)kl(-212,-5-i*7,15,6,E.ton,{v:.6,rau:0});laterne(87,-122,1)},
 // Zeugenstuhl: so sauber ist auf dem ganzen Hof nichts
 zeuge:function(d){var i,x,y;for(y=-9;y<9;y++)for(x=-46;x<=46;x++)if(abs(x)<46-abs(y)*.6)pu(x,y,T(E.weiss,.56-(((x+y*.6+90)/15|0)+((y+9)/6|0)&1?.34:0)+zf(x>>1,y>>1,4)*.1,x+60,y+30));
  // Stuhl mit geschweifter Lehne, das Holz fast weiß gescheuert, rotes Kissen
  for(i=0;i<9;i++){var u=i/9,v=(i+1)/9;[-1,1].forEach(function(s){br(s*(19+sin(u*3)*5),-36-u*62,s*(19+sin(v*3)*5),-36-v*62,6,KN,s<0?.76:.62,i,RU);br(s*(20+u*u*9),-32+u*34,s*(20+v*v*9),-32+v*34,7,KN,s<0?.76:.6,i+9,RU)})}[-15,15].forEach(function(X){br(X,-34,X*.9,-8,5,KN,.4,3)});br(-25,-92,25,-92,13,KN,.82,5,{nagel:[5,45]});br(-20,-68,20,-68,7,KN,.7,6);
  for(y=-42;y<-29;y++)for(x=-24-(y+42)*.3;x<=24+(y+42)*.3;x++)pu(x,y,T(y<-34?C.rot:KN,y<-34?.66-x*.006+ro(x/5,y/3,4)*.2:.66,x+40,y+90));
  // Lederriemen an den Lehnen, auch geputzt; ein Glanzstern
  [-23,23].forEach(function(X){ka(X-5,-54,11,5,LE[4]);ka(X-5,-54,11,1,LE[5]);ka(X-1,-55,4,7,C.bronze[6])});for(i=-6;i<7;i++){pu(16+i,-92,E.weiss[5]);pu(16,-92+i,E.weiss[5])}
  // Besen, Eimer
  br(52,3,44,-88,4,HO,.7,8,RU);for(i=0;i<16;i++)br(49+zf(i,1,3)*6,-14,46+i,4,2,C.stroh,.5+zf(i,2,3)*.3,i);eimer(-54,4,.7,0);
  balken(-4,-96,-4,-104,6,.5,9);ta(-2,-134,128,32,Z1('zeuge1','zeuge2'),B2(d.k%30,.02))},
 // Futterküche: vorn offen, Herd aus Ziegeln, ein Kessel für alle. Und alles
 kueche:function(d,b){var i,j,x,y,f=HF,K=d.k;for(i=0;i<25;i++)br(-182+i*15.2,-4,-182+i*15.2,-168-hs(i,1,K)*4,16,f.brett,.22+hs(i,2,K)*.12,K+i);for(y=-170;y<-100;y++)for(x=-190;x<=190;x++)du(x,y,.46+(y+170)/150);
  for(y=-3;y<5;y++)for(x=-186;x<186;x++)pu(x,y,T(FA.pfad,.3+(y+4)*.03+zf(x>>1,y,2)*.3,x+200,y+9));
  // Regal: Krüge mit Namen, Schöpfkellen am Haken
  for(j=0;j<2;j++)br(36,-72-j*42,170,-72-j*42,8,HO,.6,j+30,{nagel:[6,126]});[['krug1',76,-76],['krug2',113,-76],['krug3',150,-76]].forEach(function(q,k){for(j=0;j<30;j++){var w=10+sin(pow(j/30,.8)*2.8)*8;for(i=-w;i<=w;i++)pu(q[1]+i,q[2]-j,T(k===2?E.weiss:E.ton,.6-i/w*.26+ro(i/5,j/5,k)*.2,i+40,j))}kl(q[1],q[2]-31,9,3,HO,{v:.7,rau:0});ka(q[1]-13,q[2]-20,27,11,KN[5]);H.wort(H.t(q[0]),q[1],q[2]-20,1,k===2?C.rot[1]:HO[0])});
  // oberes Brett: Schuhe, nach Größe
  for(i=0;i<6;i++){x=48+i*22;ka(x,-131+i*.8,7,14-i*.8,LE[3+(i&1)]);ka(x,-121,13-i,5,LE[2]);ka(x,-131+i*.8,7,2,LE[5])}
  // unten Säcke und Rüben
  kl(66,-18,24,22,C.seil,{v:.56,rau:.08,unten:2});kl(66,-40,9,6,C.seil,{v:.66,rau:.1});se(57,-37,75,-38,1,3);for(i=0;i<14;i++)rueb(112+(i%5)*13+(i/5|0)*6,-6-(i/5|0)*11,7.5,i,i>8?1:0);
  // Herd: Ziegel, Glut in der Klappe
  for(j=0;j<6;j++)for(i=0;i<9;i++){x=-160+i*17+(j&1?8:0);if(abs(x+88)>74)continue;y=-4-j*9;if(abs(x+88)<24&&j<4)continue;for(var Y=0;Y<8;Y++)for(var X=0;X<16;X++)pu(x+X-8,y-Y,T(E.ton,.4+hs(i,j,K)*.2+(Y>5?.14:Y<1?-.2:0)-(X>14?.2:0)-(x+88)/500,x+X+300,y+300))}for(y=-36;y<1;y++)for(x=-24;x<=24;x++)pu(-88+x,y,T(y>-14?E.glut:DK,y>-14?.3+rau(x/4+40,y/3+40,3)*.9:.3+(y+36)/60,x+90,y+90));for(i=0;i<3;i++)br(-112+i*20,-2,-96+i*18,-13,6,C.rinde,.2,i,RU);
  // Kessel; was nicht hineinpasst, schaut heraus
  topf(-88,-52,56,62,3);br(-54,-108,-34,-150,5,HO,.7,1,RU);sandale(-112,-119,1);br(-130,-112,-142,-138,6,HO,.6,3);br(-142,-138,-126,-142,6,HO,.66,4);helm(-74,-114,10,2);kl(-88,-113,52,7.5,E.brei,{v:.56,rau:.05,k:2});for(i=0;i<8;i++)kl(-126+i*11,-114+(i&1)*3,3.4,2.4,E.brei,{v:.8,rau:0});rueb(-104,-114,5,1,0);
  for(x=-60;x<=60;x++){y=sqrt(max(0,1-x*x/3600))*8;ka(-88+x,-111+y,1,4,EI[x<-20?6:x<24?4:2])}[-1,1].forEach(function(s){for(i=0;i<TAU;i+=.12)ka(-88+s*60+cos(i)*7,-94+sin(i)*8,3,3,EI[i>3?6:3])});
  [-190,190].forEach(function(q,k){balken(q,6,q,-176,17,.56-k*.08,K+k+40)});br(-182,-146,-156,-172,8,f.holz,.5,7,RU);br(182,-146,156,-172,8,f.holz,.4,8,RU);balken(-208,-174,208,-176,15,.6,K+50);
  // Schornstein, Dach, Schild
  for(y=-292;y<-200;y++)ka(-124,y,38,1,E.ton[y%9===0?1:(y>>2)%3+2]);ka(-129,-298,48,9,E.ton[4]);ka(-129,-298,48,2,E.ton[5]);
  H.dach(0,-256,440,84,f.dach,K+3,{oben:372,lage:14});br(-186,-256,186,-258,11,f.holz,.6,K+51,RU);ta(24,-236,220,50,[[H.t('kueche1'),2],[H.t('kueche2'),1]],{k:K%60,schief:.012});laterne(16,-150,1);
  // Tafel mit der Woche
  br(-6,-2,-8,-66,4,HO,.5,1);br(40,-2,38,-66,4,HO,.46,2);for(y=-88;y<-26;y++)for(x=-24;x<56;x++)pu(x,y,T(y<-85||y>-30||x<-21||x>52?HO:DK,y<-85||x<-21?.7:.5+ro(x/9,y/5,3)*.3,x+60,y+120));['w1','w2','w3','w4'].forEach(function(t,k){H.wort(H.t(t),16,-83+k*13,1,k===2?C.rot[4]:E.weiss[3])})},
 // Eichelbaum: Selbstbedienung, wenn der Wind weht
 eichel:function(d){var gn=GN;GN=0;BAEUME.eiche(TR?17:5);GN=gn;for(var i=0;i<34;i++){var a=hs(i,1,4)*TAU,q=sqrt(hs(i,2,4)),x=cos(a)*q*120,y=-262+sin(a)*q*66;ka(x-1,y-3,5,3,HO[2]);ka(x,y,3,4,C.bronze[3]);ka(x,y,1,3,C.bronze[5])}
  // Rüttelseil mit Griff, Körbe, Schild
  se(58,-190,66,-58,5,3);br(58,-56,76,-58,5,HO,.7,1,RU);[[-86,4,17],[-58,8,13]].forEach(function(p,k){for(var j=0;j<p[2];j++)for(var i=-p[2]-j*.1;i<=p[2]+j*.1;i++)pu(p[0]+i,p[1]-j,T(C.stroh,.5-i*.014+((i+40>>2)+(j>>2)&1?.1:-.12),i+40,j));for(i=0;i<16;i++)kl(p[0]-p[2]+4+(i%8)*(p[2]*2-8)/7,p[1]-p[2]-(i>>3)*3,2.6,2.6,C.bronze,{v:.6,rau:0,k:i})});
  ta(4,-96,124,32,Z1('eichel1','eichel2'),B2(d.k%30,-.03));ta(80,-34,72,15,Z1('ziehen'),B2(3,.05));br(80,3,80,-20,4,HO,.5,2)},
 // Gürtelwand: Leder ist gut verdaulich. Schnallen nicht
 guertel:function(d){var i;balken(-116,6,-114,-150,13,.54,d.k);balken(116,6,114,-150,13,.44,d.k+1);for(i=0;i<8;i++)br(-110,-14-i*17,110,-14-i*17,18,HF.brett,.36+hs(i,2,d.k)*.12,d.k+i+3,{nagel:[8,212]});
  for(i=0;i<11;i++){var x=-90+(i%6)*36+(i>5?16:0),y=i>5?-66:-124;ka(x-1,y-5,3,5,EI[6]);if(i===8){ka(x-13,y+6,26,10,KN[5]);H.wort(H.t('frei'),x,y+5,1,C.rot[1])}else schnalle(x,y,i===3?13:11,(i*3+(i>5?1:0))%5)}
  ta(0,-196,200,46,[[H.t('guertel1'),2],[H.t('guertel2'),1]],{k:d.k%60,schief:.012});
  // darunter ein Korb voller Knöpfe und Ringe
  for(var j=0;j<15;j++)for(i=-20-j*.2;i<=20+j*.2;i++)pu(62+i,4-j,T(C.stroh,.5-i*.012+((i+40>>2)+(j>>2)&1?.1:-.12),i+40,j));for(i=0;i<18;i++)kl(46+(i%9)*4,-12-(i>4&&i<13?3:0),2.8,2.4,i%4?C.bronze:EI,{v:.7,rau:0,k:i})},
 // Trogreihe: ausgehöhlter Stamm. Im Brei blinkt ein Siegelring
 trog:function(d){var i,x,y;function rinne(X,Y,w,k){br(X-w*.6,Y,X-w*.6,Y-16,18,C.rinde,.32,1);br(X+w*.6,Y,X+w*.6,Y-16,18,C.rinde,.28,2);br(X-w,Y-20,X+w,Y-20,30,C.rinde,.5,k,RU);for(y=-7;y<=7;y++)for(x=-w+7;x<=w-7;x++){var q=x*x/((w-7)*(w-7))+y*y/49;if(q<1)pu(X+x,Y-32+y,q>.86?HO[y<0?2:7]:T(E.brei,.46+y*.03+ro(x/7,y/3,k)*.6,x+190,y+20))}}
  rinne(16,-30,104,d.k);rinne(-6,0,116,d.k+3);for(i=0;i<8;i++)rueb(-76+i*25+zf(i,1,5)*9,-64+hs(i,2,5)*6,5.5,i,i&1);for(i=0;i<7;i++)if(i!==3)rueb(-96+i*28+zf(i,3,5)*10,-34+hs(i,4,5)*7,6,i+9,0);
  // der Ring steckt auf einem Rübenschwanz; daneben ein halber Schuh, ein Kamm
  kl(-14,-35,6,3.4,E.brei,{v:.8,rau:0});for(i=0;i<TAU;i+=.12)ka(-14+cos(i)*5.4,-41+sin(i)*5,2,2,C.bronze[i>3?7:5]);ka(-17,-50,8,5,C.rot[4]);ka(-17,-50,3,2,C.rot[5]);sandale(56,-37,-1);br(30,-64,48,-76,5,HO,.7,4,{zack:3});br(-80,-34,-104,-78,4,HO,.7,5,RU);
  ta(-6,-17,164,29,Z1('trog1','trog2'),B2(d.k%30,.012))},
 // Schneidetisch: Rüben, Beil, ein Brief an den Finder
 tisch:function(d){var i,j;balken(-66,2,-62,-40,11,.42,d.k);balken(66,2,62,-40,11,.36,d.k+1);br(-62,-12,62,-14,8,HO,.32,d.k+2);for(i=0;i<3;i++)br(-80,-52+i*8,80,-52+i*8,9,HO,.64-i*.03,d.k+4+i,{zack:3,nagel:[8,144]});br(-80,-33,80,-33,10,HO,.42,d.k+9,{zack:3});
  for(i=0;i<9;i++)rueb(-64+i%5*11+(i>4?6:0),-56-(i>4?10:0),7,i,i>4?1:0);for(i=0;i<5;i++){kl(2+i*6,-50,5,3,E.ruebe,{v:.7,rau:0});kl(2+i*6,-51,2.4,1.4,E.lila,{v:.6,rau:0})}
  // Beil steckt
  for(j=0;j<17;j++)for(i=0;i<20;i++)if(i+j>3)pu(34+i,-66+j,T(EI,j>13?.86:.5-i*.01+ro(i/5,j/3,2)*.2,i+40,j));br(53,-62,80,-74,5,HO,.7,6,RU);ka(35,-52,9,2,C.rot[2]);ka(38,-60,5,3,C.rot[1]);
  ta(-2,-40,130,28,Z1('tisch1','tisch2'),B2(d.k%20,.02));balken(86,3,85,-116,8,.5,d.k+12);br(86,-112,64,-114,5,HO,.6,2,RU);laterne(65,-105,1);sandale(28,0,1);eimer(-94,4,1,0);for(i=0;i<5;i++)kl(-101+i*3.4,-19-(i&1)*2,3,2.6,i&1?E.lila:E.ruebe,{v:.6,rau:0})},
 // Rübenmiete: die Rüben liegen nur obenauf
 miete:function(d){var i,j,n=0;kl(0,-10,66,20,FA.pfad,{v:.36,rau:.2,unten:4});for(j=0;j<6;j++)for(i=0;i<9-j*1.35;i++,n++){var w=9-j*1.35,x=(i-(w-1)/2)*13.6+zf(i,j,d.k)*8,y=-8-j*13+zf(j,i,d.k)*7;rueb(x,y,9+hs(i,j,d.k)*1.6,n+d.k%50,j>3||i<1||i>w-2?1:0)}
  // Helmbusch und Speerspitze schauen heraus
  br(24,-44,40,-98,4,HO,.66,3,RU);for(i=0;i<16;i++){var q=i<5?i:(16-i)*.5;for(j=-q;j<=q;j++)pu(40+i*.28+j,-98-i,EI[j<0?6:4])}for(i=0;i<15;i++)ka(-34+i*2,-62-sin(i/14*3.14)*11,2,11,C.rot[2+(i&1)]);
  ta(0,-13,124,29,Z1('miete1','miete2'),B2(d.k%30,-.02))},
 // Scheuerpfahl, blank gerieben; Massage gegen Bezahlung
 pfahl:function(d){var i,j;for(i=0;i<5;i++)fels(-26+i*13,-3+abs(i-2)*-2,9,7,d.k+i,.5);balken(0,4,2,-128,25,.52,d.k,{zack:5});for(j=0;j<56;j++)for(i=-9;i<=8;i++)if(abs(i)<9-abs(j-28)*.12)pu(1+i,-40-j,T(BB,.8-i*.03+ro(i/3,j/12,3)*.2,i+40,j));
  // Borstenbürsten rechts und links
  for(i=0;i<3;i++){var s=i&1?1:-1,y=-54-i*22;br(s*12,y,s*19,y-1,13,HO,.6,i);for(j=0;j<12;j++)br(s*20,y-6+j,s*(27+hs(i,j,1)*3),y-6+j,1.6,C.stroh,.4+(j&1)*.2,j)}for(i=0;i<9;i++)se(-13,-108+i*2,14,-106+i*2,0,2);
  ta(0,-28,116,29,Z1('pfahl1','pfahl2'),B2(d.k%30,.03))},
 // Schlammbad im Zuber: Handtuch, Gurkenscheiben, Badeente aus Holz fehlt
 bad:function(d){var i,j;for(j=0;j<44;j++){var w=70-j*.05+sin(j/44*3.14)*5;for(i=-w;i<=w;i++){var ei=j>7&&j<13||j>32&&j<37;pu(i,-j,T(ei?EI:HO,.62-i/w*.28-((i+100|0)%14===0&&!ei?.2:0)+ro(i/5,j/14,3)*.24,i+100,j))}}kl(0,-44,70,13,HO,{v:.74,rau:0});kl(0,-43,64,10.5,E.schlamm,{v:.56,rau:.04});for(i=0;i<7;i++)kl(-44+i*15,-45+(i&1)*5,5+i%3*2,3,E.schlamm,{v:.84,rau:0,k:i});
  // zwei Rübenscheiben für die Augen, Handtuch über dem Rand, Lorbeerkranz schwimmt
  [-22,-6].forEach(function(x){kl(x,-47,6,3.4,E.ruebe,{v:.8,rau:0});kl(x,-47,2.6,1.4,E.lila,{v:.6,rau:0})});for(i=0;i<16;i++)kl(28+cos(i/16*TAU)*13,-44+sin(i/16*TAU)*5,3.4,2.4,E.moos,{v:.6,k:i});for(j=0;j<30;j++)for(i=0;i<20;i++)pu(44+i,-46+j+sin(i/4),T(E.weiss,.66-i*.008+sin(i/3)*.1-(j===22||j===24?.4:0),i+40,j));
  ta(-12,-24,130,29,Z1('bad1','bad2'),B2(d.k%30,.02));for(i=0;i<2;i++)sandale(-34+i*12,5+i*2,1)},
 // Fässer: Beweismittel
 faesser:function(d){var i;fass(-26,-4,1.05,1,0);fass(24,-6,1.05,2,0);fass(0,2,1.1,3,'brei');br(4,-46,14,-78,4,HO,.7,1,RU);kl(16,-81,7,5,HO,{v:.7,rau:0});for(i=0;i<9;i++)ka(-16+i*3,-42+hs(i,1,3)*8,2,5+hs(i,2,3)*16,E.brei[4+(i&1)]);
  // Knopfreihe eines guten Mantels über den Rand
  for(i=0;i<20;i++)ka(-40+zf(i,1,5)*2,-50+i,10,1,C.rot[2+(i%5?1:0)]);for(i=0;i<3;i++)ka(-36,-46+i*6,3,3,C.bronze[6]);ta(2,-24,122,29,Z1('fass1','fass2'),B2(d.k%30,-.02))},
 // Gepäck der Besucher, sauber gestapelt
 koffer:function(d){var i;function truhe(x,y,w,h,r,v){for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){var e=abs(i)>w-4||j<3||j>h-4;pu(x+i,y-j,T(e?LE:r,(e?.4:v)-i/w*.14+(j>h-4?.24:0)+ro(i/7,j/6,w)*.2-(abs(j-h*.62)<1?.3:0),i+90,j))}ka(x-4,y-h*.62-4,8,9,C.bronze[5]);ka(x-1,y-h*.62-1,2,4,DK[0]);br(x-9,y-h-3,x+9,y-h-3,3,LE,.6,2)}
  truhe(-24,0,38,30,LE,.62);truhe(38,2,24,24,C.rot,.5);truhe(-18,-31,28,22,HO,.6);kl(-20,-55,17,4,C.stroh,{v:.7,rau:.04});kl(-20,-59,9,6,C.stroh,{v:.76,rau:.04,unten:-55});ka(-29,-57,19,2,C.rot[3]);kl(32,-32,13,10,C.seil,{v:.6,rau:.1});br(58,4,46,-52,4,HO,.7,3,RU);br(46,-52,54,-58,4,HO,.7,4,RU);
  se(24,-40,40,-41,1,3);ka(-52,-18,12,8,KN[6]);se(-46,-18,-40,-24,0,2);ta(2,-9,134,29,Z1('koffer1','koffer2'),B2(d.k%30,.02))},
 mist:function(d){var g=.8+hs(d.k,1,1)*.3,i;for(i=0;i<5;i++){var q=i/5;kl(0,(-12-i*13)*g,(54-i*10)*g,15*g,E.mist,{v:.42+q*.12,rau:.2,k:i+d.k%50,unten:3})}heu(0,-30*g,48*g,32*g,d.k%60,150);br(14*g,-40*g,34*g,-112*g,5,HO,.7,1,RU);for(i=-1;i<2;i++)br((14+i*6)*g,-42*g,(8+i*7)*g,-22*g,2,EI,.6,i+2);br(7*g,-42*g,22*g,-40*g,3,EI,.6,6)},
 fels:function(d,b){var g=(d.r?.78:.7)+hs(d.k,1,2)*(d.r?.08:.6),r=C.stein;fels(24*g,-13*g,28*g,18*g,d.k+3,.44,r);fels(-8*g,-26*g,36*g,30*g,d.k,.54,r);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56,r);if(GN)for(var i=0;i<9;i++)kl((-30+i*7)*g,(-46+abs(i-3)*4)*g,7*g,4*g,E.moos,{k:i+d.k,v:.6,rau:.5})},
 pfosten:function(d){var i;for(i=0;i<5;i++)br(-50+i*25,5,-50+i*25+zf(d.k,i,3)*14,-50-hs(d.k,i,4)*22,8,HF.holz,.5,d.k+i,{rund:1,spitz:5});geflecht(104,36,d.k%50,HF.holz)},
 baum:function(){}};
// Tür eines Kobens: Bohlen, Querriegel, Bänder; w = Ausschlag beim Beben
function kobentuer(X,Y,k,w){var i,B=k===1?[0,4,7,5,1]:[0,0,0,0,0];for(i=0;i<5;i++)br(X-41+i*20.4+w,Y+2,X-41+i*20.4+B[i]*.5+w,Y-62-B[i]*.4,21,HF.brett,.48+(k===1?[0,.08,.18,.06,-.06][i]:hs(i,k,4)*.12),i+k*9+50,{zack:4});for(i=0;i<2;i++)br(X-50,Y-14-i*34,X+50,Y-14-i*34+(k===1?w-3+i*5:0),10,HF.holz,.6,i+k*4+60,RU);
 [-46,40].forEach(function(q){for(i=0;i<2;i++){ka(X+q,Y-20-i*34,8,12,EI[3]);ka(X+q,Y-20-i*34,8,2,EI[6]);ka(X+q+3,Y-15-i*34,2,2,EI[7])}});if(k===1){[[-14,-34],[12,-30]].forEach(function(p){kl(X+p[0]+w,Y+p[1],7,6,DK,{v:.4,rau:.3});for(i=0;i<6;i++)br(X+p[0]+w,Y+p[1],X+p[0]+w+cos(i)*11,Y+p[1]+sin(i)*10,2,BB,.8,i)});se(X-30,Y-46,X+34,Y-50,8,4)}}
function helm(x,y,g,k){kl(x,y-g*.55,g,g*.8,EI,{v:.56,rau:.04,k:k,unten:y});br(x-g*1.2,y,x+g*1.2,y,3,EI,.46,k);ka(x-1,y-g*1.6,3,g*.9,C.rot[3])}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 wegweiser:[600,1310,190,130,function(){br(0,3,1,-108,10,HO,.52,1,RU);[['weg1',-92],['weg2',-58]].forEach(function(q,k){br(-34,q[1],66,q[1]-3,25,BB,.72,k+4,{zack:2,nagel:[34]});for(var i=0;i<17;i++)for(var j=-12+i*.7;j<=12-i*.7;j++)pu(66+i,q[1]-3+j,T(BB,.7-j*.012,i+40,j+40));H.wort(H.t(q[0]),18,q[1]-14,2,k?C.rot[1]:HO[0])})},1],
 staat:[1262,716,110,90,function(){for(var j=0;j<34;j++){var w=j<5||j>29?17:13;for(var i=-w;i<=w;i++)pu(i,-j,T(C.stein,.62-i/w*.26-((i+20)%6===0?.12:0)+(j>31?.2:0),i+40,j))}for(i=0;i<9;i++)kl(sin(i*2)*9,-47-cos(i*2)*8,10,8,E.laubB,{k:i,v:.5+i*.03,rau:.2});kl(-1,-48,10,9,E.laubB,{v:.78,rau:.1});for(i=0;i<11;i++){kl(-15+i*3,-57+abs(i-5)*1.1,3.4,2,C.bronze,{v:.7,k:i,rau:0})}ta(0,-16,102,14,Z1('staat'),B2(3,.02))},1],
 krone:[1490,672,90,64,function(){var i,j;br(0,2,0,-26,4,HO,.5,1);ta(0,-34,72,14,Z1('krone'),B2(3,.05));for(i=-15;i<=15;i++)for(j=0;j<8+((i+15)%10<5?(i+15)%5*2:(10-(i+15)%10)*2)-(i>8?7:0);j++)pu(i-2,2-j,C.bronze[i<-6?7:j<2?4:6]);kl(-9,-3,2,2,C.rot,{v:.8,rau:0});kl(1,-3,2,2,E.wasser,{v:.9,rau:0});kl(6,3,17,3,E.schlamm,{v:.6})},1],
 steuer:[800,1316,150,70,function(){kl(-20,-15,22,18,LE,{v:.6,rau:.06,unten:2});kl(-20,-32,8,6,LE,{v:.7,rau:.1});se(-28,-29,-12,-30,1,3);for(var i=0;i<9;i++)kl(-2+i*4,-1-(i%3)*2,3,2,C.bronze,{v:.75,rau:0,k:i});br(38,2,38,-28,4,HO,.5,2);ta(22,-52,128,28,Z1('steuer1','steuer2'),B2(5,-.02))},1],
 holzbein:[668,690,110,70,function(){br(-22,0,-15,-38,9,HO,.7,1,RU);br(-17,-37,-14,-50,17,LE,.6,2);ka(-26,-46,20,3,C.bronze[5]);kl(-22,0,13,4,E.schlamm,{v:.6});br(26,2,26,-26,4,HO,.5,3);ta(20,-48,84,28,Z1('bein1','bein2'),B2(4,.04))},1],
 grab:[1800,1322,140,64,function(){kl(4,-1,34,7,FA.pfad,{v:.5});for(var y=-46;y<0;y++)for(var x=-26;x<=26;x++)if(y>-32||x*x/676+(y+32)*(y+32)/196<1)pu(x,y,T(C.stein,.6-x*.006+(y<-42?.16:0)+ro(x/6,y/5,3)*.3-(x>22?.2:0),x+40,y+60));H.wort(H.t('grab1'),0,-38,1,DK[0]);ta(0,-24,132,14,Z1('grab2'),B2(4,-.03))},1],
 klammern:[1010,520,110,60,function(){br(-20,2,-20,-34,4,HO,.5,1);br(22,2,22,-34,4,HO,.46,2);se(-20,-32,22,-32,5,2);for(var i=0;i<4;i++){br(-13+i*9,-32+sin(i)*2,-13+i*9,-21,4,BB,.8,i);ka(-13+i*9,-24,1,5,DK[1])}ta(0,-60,126,28,Z1('nase1','nase2'),B2(3,-.02))},1],
 trueffel:[1650,772,90,54,function(){kl(-14,-1,15,5,FA.pfad,{v:.4,rau:.2});kl(-14,-3,8,3,DK,{v:.4,rau:0});kl(-14,-5,6,5,DK,{v:.7,rau:.3});br(12,2,13,-30,3,HO,.6,1);ta(18,-46,74,28,Z1('truf1','truf2'),B2(2,.05))},1],
 orakel:[1862,628,130,64,function(){for(var y=-9;y<=9;y++)for(var x=-34;x<=34;x++){var q=x*x/1156+y*y/81;if(q<1)pu(x,-13+y,T(HO,q>.8?.74:.4-y*.02+(sin(sqrt(q)*18)>.4?.14:0),x+60,y+30))}[[-14,-15],[-3,-11],[9,-16],[16,-9],[1,-17]].forEach(function(p,i){ka(p[0],p[1],5,5,KN[5+(i&1)]);ka(p[0],p[1]+4,5,1,KN[3]);pu(p[0]+2,p[1]+2,DK[0])});ta(0,-52,122,28,Z1('knochen1','knochen2'),B2(6,.02))},1],
 vermisst:[206,664,120,84,function(){br(0,3,0,-72,7,HO,.5,1,RU);for(var j=0;j<34;j++)for(var i=-17;i<=17;i++)if(j<31||hs(i>>1,1,3)>.4)pu(i,-70+j,T(KN,.86-j*.004+zf(i>>2,j>>2,4)*.1,i+40,j));H.wort(H.t('verm1'),0,-72,1,C.rot[1]);kl(0,-50,6,6,LE,{v:.5,rau:0});ka(-8,-54,16,3,LE[1]);ka(-7,-46,14,6,LE[2]);ta(0,-26,108,14,Z1('verm2'),B2(3,.04))},1],
 kasse:[1560,1010,120,74,function(){for(var j=0;j<26;j++){var w=9+sin(j/26*3)*8;for(var i=-w;i<=w;i++)pu(i,-j,T(E.ton,.62-i/w*.26+ro(i/5,j/5,2)*.2,i+40,j))}kl(0,-26,9,3,DK,{v:.3,rau:0});for(i=0;i<7;i++)kl(-7+i*2.4,-27-(i%3)*1.6,2.6,2,C.bronze,{v:.8,rau:0});ka(3,-34,3,8,KN[6]);ta(0,-68,112,28,Z1('trink1','trink2'),B2(5,-.02))},1],
 mantel:[1020,1286,100,76,function(){br(-30,2,-29,-62,6,HO,.55,1,RU);br(30,2,29,-62,6,HO,.46,2,RU);br(-38,-58,38,-60,7,HO,.62,3,RU);[[-18,C.rot],[4,E.wasser],[22,LE]].forEach(function(q,k){for(var j=0;j<34;j++)for(var i=-7-j*.1;i<=7+j*.1;i++)if(j<30||hs(i>>1,k,3)>.4)pu(q[0]+i,-55+j,T(q[1],.56-i*.03+sin(i)*.08,i+40,j))});ta(0,-15,98,14,Z1('mantel'),B2(4))},1],
 zaehne:[1130,1130,40,18,function(){for(var i=0;i<9;i++){var a=i/8*3.14;ka(-cos(a)*11-1,-4-sin(a)*7,4,5,E.weiss[i===4?0:5]);ka(-cos(a)*13-1,-5-sin(a)*9,4,3,C.rot[4])}},1],
 perle:[1360,820,30,14,function(){kl(0,-4,4,3.6,E.weiss,{v:.8,rau:0});pu(-2,-6,E.weiss[5]);for(var i=0;i<3;i++)kl(8+i*5,-2+i%2,3,2.6,E.weiss,{v:.7,rau:0})},1],
 wuerfel:[1770,1204,50,14,function(){[[-10,-8],[4,-6]].forEach(function(p){ka(p[0],p[1],9,8,KN[5]);ka(p[0],p[1],9,2,KN[6]);[[2,3],[6,6],[4,4]].forEach(function(q){pu(p[0]+q[0],p[1]+q[1],HO[0])})})}],
 schluessel:[770,770,40,10,function(){for(var i=0;i<TAU;i+=.2)ka(-8+cos(i)*4,-5+sin(i)*3,2,2,C.bronze[i>3?6:4]);ka(-4,-6,16,2,C.bronze[5]);ka(8,-4,2,4,C.bronze[4]);ka(4,-4,2,3,C.bronze[4])}],
 sandaleeins:[1204,1080,40,14,function(){sandale(0,-3,1)}],
 peruecke:[330,1124,50,50,function(){br(0,2,0,-24,5,HO,.5,1);kl(0,-32,9,10,BB,{v:.7,rau:0});for(var i=0;i<26;i++)kl(cos(i*.7)*(6+i%4*2),-37+sin(i*.7)*7-(i%3),3.4,3,C.stroh,{v:.6+zf(i,1,2)*.3,k:i,rau:0});ka(-4,-33,2,2,DK[0]);ka(3,-33,2,2,DK[0])},1],
 brille:[1130,900,30,12,function(){[-7,5].forEach(function(x){for(var a=0;a<TAU;a+=.16)ka(x+cos(a)*5,-5+sin(a)*3.6,2,2,C.bronze[a>3?6:4])});ka(-3,-6,4,2,C.bronze[5]);ka(3,-7,3,1,E.weiss[5])},1],
 schubkarre:[1470,1180,120,56,function(){br(-52,-26,34,-14,5,HO,.6,1,RU);for(var i=0;i<3;i++)br(-24,-34+i*7,28,-29+i*7,8,HO,.62-i*.06,i+2,{zack:2});for(i=0;i<7;i++)rueb(-16+i*6,-37-(i%3)*5,6,i,i&1);br(-20,-14,-22,2,5,HO,.5,6);for(var a=0;a<TAU;a+=.07)ka(38+cos(a)*10,-10+sin(a)*10,3,3,HO[a>3?6:3]);br(29,-10,48,-10,3,HO,.6,7)},1],
 angler:[262,782,70,60,function(){br(-10,2,-6,-42,4,HO,.6,1,RU);se(-6,-42,18,-14,-6,1);se(18,-14,18,-2,0,1);kl(18,0,6,2.4,E.schlamm,{v:.8,rau:0})}],
 kelle:[640,970,60,24,function(){br(-20,-3,10,-9,4,HO,.7,1,RU);kl(16,-10,8,6,HO,{v:.66,rau:0});kl(16,-12,6,3,E.brei,{v:.6,rau:0})}],
 helmrest:[1150,1240,50,24,function(){helm(0,-3,11,3);kl(-8,-2,8,3,E.schlamm,{v:.6})}],
 kniff:[940,470,40,20,function(){for(var i=0;i<18;i++)for(var j=0;j<9;j++)if(j<8-i*.1)pu(-9+i,-2-j,T(LE,.62-j*.01,i+40,j));ka(-2,-8,4,3,C.bronze[6]);kl(12,-2,3,2,C.bronze,{v:.7,rau:0})}],
 floete:[1610,880,40,10,function(){br(-13,-3,13,-6,4,KN,.74,1,RU);for(var i=0;i<4;i++)ka(-7+i*5,-5-(i>1?1:0),2,1,DK[0])}],
 spiegel:[470,890,50,44,function(){br(0,2,0,-14,5,C.bronze,.6,1);for(var y=-11;y<=11;y++)for(var x=-10;x<=10;x++){var q=x*x/100+y*y/121;if(q<1)pu(x,-25+y,q>.7?C.bronze[x<0?6:4]:T(E.wasser,.7+(x+y>-3&&x+y<2?.3:0),x+30,y+40))}}],
 ruebenkopf:[1950,1296,50,50,function(){br(0,2,0,-20,4,HO,.5,1);rueb(0,-32,12,4,1);ka(-6,-35,4,4,DK[0]);ka(3,-35,4,4,DK[0]);for(var i=0;i<5;i++)ka(-5+i*2.4,-27+(i&1),2,2,DK[0])},1],
 letzte:[1310,470,60,40,function(){kl(0,-3,18,5,FA.pfad,{v:.5,rau:.2});for(var i=0;i<5;i++)br(-8+i*4,-5,-10+i*5,-14-(i===2?6:0),3,E.ton,.7,i,RU)}]};

function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: umgefallener Zaun, Steine und hohes Gras am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[70,340,640,1360,1660,1970].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(320,130,160,110,function(){if(i%3===0){br(-150,-20,120,-34,15,HF.holz,.36,i,{rund:1,zack:8});br(-140,-44,60,-52,13,HF.holz,.4,i+1,{rund:1,zack:8});balken(-90,8,-84,-78,20,.42,i+2,{zack:5});balken(70,8,60,-66,20,.36,i+3,{zack:5});for(var a=0;a<3;a++)se(-98,-40+a*4,-74,-36+a*4,0,4)}else fels(-10,-12,42+hs(i,S.s,71)*14,30,i+40+S.s,.38,C.stein);
  for(var j=0;j<38;j++)for(var a=0,h=14+hs(i,j,3)*26,w=zf(i,j,4)*1.2;a<h;a++){var X=-146+j*7.8+w*a+w*a*a/h*.4;ka(X,4-a+a*a/h*.3*abs(w),a>h-5?1:3,1,FA.gras[min(6,1+a/h*4.6|0)]);if(h>34&&a>h-5&&GN)ka(X-1,4-a,3,2,E.gelb[2])}},{umriss:1,schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Schweine in Lattenkisten, höchstens 108 × 74. Man sieht sie nicht, man riecht sie ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
function kiste(x,y,w,h,k,o){o=o||0;var i,j;for(j=0;j<h;j++)for(i=-w;i<=w;i++)pu(x+i,y-j,T(DK,.12+zf(i>>1,j>>1,k)*.2+(j<8?.3:0)+(i+w<5?.2:0),i+60,j));heu(x,y-5,w-4,5,k,40);
 for(i=0;i<5;i++)br(x-w+7+i*(w*2-14)/4,y,x-w+7+i*(w*2-14)/4+zf(k,i,3)*4,y-h,i===o?3:4.6,HF.brett,.6-i*.03,k+i,i===o?{zack:9}:0);[y-3,y-h*.52,y-h+3].forEach(function(Y,n){br(x-w,Y,x+w,Y+zf(k,n,4)*2,n===1?5:7,HF.brett,.72-n*.03,k+n+9,{zack:1,nagel:[4,w*2-5]})});[-w+2,w-2].forEach(function(q){br(x+q,y+2,x+q,y-h-2,6,HF.holz,q<0?.62:.46,k+q)})}
function zettel(x,y,t){var b=t.length*7+7;br(x-b/2,y,x+b/2,y+1,13,BB,.78,3,{zack:2});H.wort(t,x,y-8,1,HO[0])}
function schweine(g,f){haufenbild(g,function(){var i;if(f===2){kiste(2,-35,25,32,3,2);kiste(-26,1,25,34,1,1);kiste(27,1,25,34,2,9);zettel(-26,-15,H.t('kiste1'));zettel(26,-15,H.t('kiste2'));heu(0,-3,40,3,3,50)}
 else if(f===1){kiste(-24,1,26,36,1,1);zettel(-24,-16,H.t('kiste1'));br(9,-6,42,-14,20,HF.brett,.56,4,{zack:3,nagel:[6,30]});br(15,-12,18,0,5,HF.holz,.6,5);br(33,-18,37,-4,5,HF.holz,.6,6);heu(4,-3,36,3,3,50)}
 // leer: Klappe liegt davor, Latten durchgebissen
 else{for(i=0;i<20;i++)for(var j=-18;j<18;j++)pu(j-14,-3-i,T(DK,.3+i*.01,j+60,i));br(-34,-1,-33,-25,6,HF.holz,.6,1);br(6,-1,5,-25,6,HF.holz,.44,2);br(-36,-25,8,-26,5,HF.brett,.72,3);br(-34,-12,-18,-13,6,HF.brett,.6,4,{zack:7});br(-4,-11,6,-12,6,HF.brett,.6,5,{zack:6});for(i=0;i<3;i++)br(12+i*10,3,18+i*10,-10,8,HF.brett,.62,i+6,{zack:3});heu(-2,-4,38,4,3,90)}})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,h=S.L;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Schlammblasen: steigen, platzen, spritzen
 if(!KT&&!b.schnee)[[1500,690],[1530,1236]].forEach(function(p,k){if(S.w>1&&S.R.nass(p[0],p[1])>-30)return;teil(p[0]+(k?20:-24),p[1]+4,40,30,20,22,7,6,1.4+k*1.7,false,function(i){if(!i)return;if(i<5){var r=1.6+i*1.7;kl(0,-r*.5,r,r*.8,E.schlamm,{v:.72,rau:0});ka(-r*.4,-r*.9,2,1,E.glanz[3])}else for(var j=0;j<8;j++){var a=j/8*TAU;ka(cos(a)*(5+(i-5)*4),-3+sin(a)*3-(i===5?5:2),2,2,E.schlamm[5])}})});
 // Dampf über dem Kessel
 teil(D[4].x-88,D[4].y-114,90,76,45,72,8,5,0,false,function(i){for(var j=0;j<6;j++){var q=(j+i/8)/6,r=7+q*12,cx=(j%3-1)*20+sin(q*5+j)*6,cy=-q*50-4;for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var e=(X*X+Y*Y)/(r*r);if(e<1+(rau((X+cx)/4+40,(Y+cy)/4+40,j)-.5)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,3)>.1+q*q*.9)pu(cx+X,cy+Y,T(E.rauch,.62-q*.12-X/r*.14-Y/r*.22,X+40,Y+40))}}});
 // Koben: Die Jury berät, die Tür bebt, dann ist Ruhe
 teil(D[1].x,D[1].y-2,116,86,58,76,6,12,4.6,false,function(i){if(i)kobentuer(0,2,1,[0,4,-2,3,-2,1][i])},1);
 // Fliegen über dem Trog
 if(!b.schnee&&!KT&&b.zeit!=='nacht')teil(h[0].x+40,h[0].y-76,64,36,32,18,8,8,0,false,function(i){for(var j=0;j<5;j++){var a=i/8*TAU*(j&1?1:-1)+j*1.7;ka(cos(a)*(10+j*3.4),sin(a*2+j)*7-j,2,2,DK[0]);pu(cos(a)*(10+j*3.4)+(i&1),sin(a*2+j)*7-j-1,E.rauch[5])}});
 // Eine Eichel fällt, hüpft einmal
 teil(D[5].x+20,D[5].y+4,20,170,10,160,8,9,3.8,false,function(i){if(!i)return;var y=[0,-150,-134,-104,-60,-2,-12,-2][i];ka(-2,y-3,5,3,HO[2]);ka(-1,y,3,4,C.bronze[5])});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'pig-farm',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b);BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);weide(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'pigs',x:914,y:1036,r:48,male:function(g,f,h){an(h||H);fassung(b);schweine(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ti=S.L[1],ku=S.D[4],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16],r=b.zeit==='abend'?[1,.3,.1]:[1,.36,.06];return k?{quellen:[{x:S.D[1].x+87,y:264,r:240,farbe:f,kraft:k},{x:ku.x-88,y:ku.y-10,r:190,farbe:r,kraft:k},{x:ku.x+16,y:ku.y-138,r:230,farbe:f,kraft:k},{x:ti.x+65,y:ti.y-90,r:300,farbe:f,kraft:k}]}:{}}
});
function fassung(b){FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[b.fassung]||H.FASSUNG['gruen']}
})(typeof self!=='undefined'?self:globalThis);
