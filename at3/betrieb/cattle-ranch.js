// WAS DIE DATEI TUT: Kampfbild „Cattle Ranch“ (RZ33, RAUBZUG_FAHRPLAN.md): Mit Liebe aufgezogen, nach Gewicht verkauft. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Boden und Bäume nach hunter.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Weidehügel und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), darauf Balkenzaun und Bäume aus wenigen vorgezeichneten Stücken.
//  oben: Brandwand, Melkschuppen, Namenstafel, Hoftor mit Schädel, Viehwaage, Heuscheune mit Brutus; Fuß bei fuss(x), also hinter der Kampffläche
//  Boden erzählt den Betrieb: Viehpfad voller Klauenabdrücke vom Tor zum Balken, Milchspur vom Schuppen zu den Kannen, Suhlen, Fladen, Heu
//  Rinder am Balken (Beute): kommen aus dem echten Rinderzeichner (dist/stier.js), nichts Eigenes gemalt (Regel 22). Lädt er nicht, bleiben Balken, Stricke und Glocken.
//  Drei Fassungen: grün (Eichen, Gänseblümchen), trocken (Goldgras, Schirmakazien), kalt (Tannen, Reif, Schnee).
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
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('2a0f0a 5c1a0e 96300f d25a18 f49a34 ffd46a'),rauch:F('5d5a58 77736f 918d88 aca8a2 c6c2bb dcd8d0'),
 milch:F('9a968c b9b5a9 d3cfc3 e6e3d9 f3f1ea fdfcf8'),kaese:F('7a5212 a0731f c39335 deb150 efcb72 f9e2a0'),ton:F('4a2113 6d3520 8f4b2e ab6340 c47d57 d99c78 ebbd9d'),
 schlamm:F('17100b 21170f 2e2116 3b2b1d 4a3726 5c4633 75604a'),fladen:F('20170d 30240f 433417 574521 6b572d 80693a'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),grau:F('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
var FASS={
 gruen:{grund:F('35240f 463117 5a4020 6e502b 816138 947348 a7875b bb9c70'),pfad:F('2b1c10 3c2918 4f3722 63472e 77593c 8b6c4c a0815f b69775'),gras:F('22340f 30481a 405d22 52722c 668738 7c9b48 96b05e'),halm:F('4a4a18 5f6022 78782f 91903f aaa753 c1bc6b'),fern:['7d9fae','5f8792','4b7472'],
  weide:['6d9a5c 7faa64 92b96e a5c67d','4d7f3a 5e9143 71a24e 86b35d','37622a 457533 55883d 689a4a'],baum:['eiche','eiche','eiche2']},
 trocken:{grund:F('5c4020 71522b 876638 9c7a47 b08e58 c3a26c d3b683 e2ca9d'),pfad:F('4a301c 5f4026 755232 8b6541 a07a53 b48f67 c7a57e d8bb97'),gras:F('62491f 7c602b 957738 ad8d48 c3a45b d5ba70 e6d08d'),halm:F('6b5a26 857032 9e8740 b69e52 ccb468 dfca84'),fern:['c9a078','a97d59','8a6b4a'],
  weide:['c9ad68 d3ba76 dec787 e9d59b','ac8d47 bb9d54 c9ad63 d7bd76','8a7034 9a8040 ab914d bca25d'],baum:['akazie','akazie','akazie2']},
 kalt:{grund:F('2d251f 3e342b 50453a 63574a 766a5b 8a7e6e 9f9383 b5aa9b'),pfad:F('251b16 352922 473931 5b4b41 705f53 867467 9c8b7d b3a496'),gras:F('36443a 47574b 5a6a5c 6d7d6e 819182 97a596 afbaad'),halm:F('5a5a48 6e6e5a 84836e 9a9984 b0ae9a c5c3b1'),fern:['a3b2c4','8595a9','64748a'],
  weide:['9fb3b5 aec0c2 bfced0 d3dee0','7c9493 8da4a2 9fb4b2 b4c6c5','5a7270 6b8381 7e9593 94a9a7'],baum:['tanne','tanne2','tanne','kahl']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'fangstand',x:w===4?j(520,8):j(420,14),y:j(596,8),r:54,mb:340,mh:290},
  {typ:'tisch',x:w===4?j(556,6):j(496,8),y:w===3?j(1010,6):j(1066,8),r:50,mb:330,mh:250},
  {typ:'raufe',x:j(1238,8),y:j(538,6),r:42,mb:280,mh:240},
  {typ:'brandfeuer',x:j(858,12),y:j(552,8),r:30,mb:240,mh:220},
  {typ:'traenke',x:j(322,10),y:j(934,8),r:46,mb:300,mh:190},
  {typ:'salz',x:j(1716,20),y:j(930,10),r:34,mb:240,mh:200},
  {typ:'hornzaun',x:j(1800,8),y:j(1090,12),r:34,mb:300,mh:220}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Zaun und außerhalb der Kampffläche
 var D=[{typ:'brandwand',x:206,y:372,mb:320,mh:290},{typ:'schuppen',x:566,y:374,mb:560,mh:430},{typ:'namen',x:868,y:370,mb:220,mh:310},{typ:'tor',x:TOR,y:374,mb:470,mh:450},{typ:'waage',x:1432,y:374,mb:420,mh:470},{typ:'scheune',x:1794,y:374,mb:500,mh:440}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?700:660)+z()*50,n=0;y<(w===3?1180:1370);y+=110+z()*50,n++){var t=z();D.push({typ:n%2?(t<.4?'schober':t<.7?'fels':'pfosten'):'baum',art:AR[(n+i*2+(t*3|0))%AR.length],x:round(n%2?(i?1934+z()*100:40+z()*100):i?2036+z()*60:z()*50-14),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
var TOR=1130;
function fuss(x){return 344+6*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*12}
// Viehpfad: Hoftor → Heuraufe links liegen lassen → Balken. Milchweg: Schuppentür → Tisch → Kannen
var VIEH=[[TOR,300],[TOR-6,380],[1080,520],[1000,680],[1010,850],[930,1000],[930,1090],[1010,1180]],MILCH=[[566,380],[600,520],[570,700],[620,880],[700,1000],[772,1040]];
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
  // Hecken und einzelne Bäume auf der Kuppe, ferner Zaun am Hang
  if(i<2)for(var j=0;j<46;j++){x=hs(j,i,s+30)*B0;if(rau(x/140,i,s+31)<.5)continue;var g=(5+hs(j,i,s+32)*8)*(1+i*.6);oval(x,t[min(B0-1,x|0)]-g*.5,g*1.5,g,function(a,c,u,w,e){if(e>.7&&hs(a>>1,c>>1,j)<.4)return;P(a,c,T(TR?E.laubB:KT?E.tanne:E.laubA,.5+i*-.08-u*.2-w*.3+(hs(a>>1,c>>1,j)-.5)*.3,a,c))})}
  if(i)for(x=0;x<B0;x++){y=t[x]+20+i*5;if(abs(x-TOR)<30)continue;ton(x,y,.66);ton(x,y+5,.72);if(x%(26+i*8)<2)for(j=-4;j<11;j++)ton(x,y+j,.6)}});
 // der Pfad zieht hinter dem Tor über die Weide davon
 for(y=250;y<362;y++){var q=(y-250)/112,m=TOR+sin(q*4.4)*50*(1-q)-60*(1-q)*(1-q),w=3+q*q*92;for(x=floor(m-w);x<m+w;x++)if(abs(x-m)/w<.86+(rau(x/9,y/4,s+40)-.5)*.5)P(x,y,T(FA.pfad,.62-(1-q)*.04+(rau(x/8,y/3,s+41)-.5)*.5,x,y))}}
// Balkenzaun: drei Stücke, einmal gezeichnet, von links nach rechts aneinandergesetzt; dahinter und an den Rändern Bäume
var BAUM={};
function baumbild(art,b){var k=art+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){var v=/2$/.test(art)?17:3;BAEUME[art.replace('2','')](v)},{schnee:art==='eiche'||art==='eiche2'?(b.schnee?5:0):b.schnee?7:KT?4:0})}
function zaunstueck(k,b){return H.zeichnung(300,130,150,112,function(){var i;for(i=0;i<3;i++)br(-150,-20-i*24+zf(k,i,1)*8,150,-20-i*24+zf(k,i,2)*8,13,HF.holz,.52+i*.05,k*7+i,RU);[-100,0,100].forEach(function(x,i){balken(x+zf(k,i,3)*8,6,x+zf(k,i,4)*10,-88-hs(k,i,5)*12,19,.5,k*5+i,{zack:3});[-68,-44].forEach(function(y,j){for(var n=0;n<3;n++)se(x-11,y+n*3,x+10,y+3+n*3,0,3)})});if(k===1){fetzen(-52,-58,C.rot)}if(k===2){glocke(56,-40,.8)}},{schnee:b.schnee?5:0})}
function reihe(g,b){var A=FA.baum,L=[[30,316,0],[380,300,1],[778,304,2],[1300,300,1],[1610,304,0],[2050,318,2]],i,x;L.forEach(function(p){if(S.w===1&&p[1]<302)return;var B=baumbild(A[(p[2]+S.s)%A.length],b),q=p[2]===1&&!TR?.72:.86,x=p[0]+zf(p[0],S.s,3)*30;g.save();g.translate(round(x),p[1]);g.scale(q,q);H.schatten(g,B,0,0,null,.2);g.drawImage(B.c,-B.ax,-B.ay);g.restore()});
 var Q=[0,1,2].map(function(k){return zaunstueck(k,b)});for(i=0;i<7;i++){x=100+i*300;var B=Q[(i+S.s)%3];g.save();g.beginPath();g.rect(0,0,TOR-140,500);g.rect(TOR+140,0,B0,500);g.clip();H.schatten(g,B,x,356,null,.3);g.drawImage(B.c,x-B.ax,356-B.ay);g.restore()}}

// ── Boden ──
var MAT,SUHLE=[[1500,700,96,34],[270,760,74,26],[1520,1240,110,34],[400,1270,80,24],[1700,520,70,22]];
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,kalt=KT,tr=TR,schnee=!!b.schnee,L=S.L;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=max(66-strecke(VIEH,x,y),26-strecke(MILCH,x,y))+rau(x/70,y/60,s+1)*42;function um(q,r,a,c){pf=max(pf,r-hypot((x-q.x)*a,(y-q.y)*c)+rau(x/40,y/30,s+2)*20)}
  um(L[0],70,.6,1.4);um(L[2],78,.62,1.3);um(L[4],66,.56,1.3);um(L[1],60,.6,1.4);um({x:860,y:1050},88,.46,1.05);um({x:566,y:392},70,.36,1.5);um({x:1794,y:392},66,.34,1.5);if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var ra=min(x,B0-x)/330,ru=(Z0-y)/230,mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/190,y/100,s+3)*.6+rau(x/56,y/34,s+4)*.4+max(0,1-ra)*.22+max(0,1-ru)*.2+mi*.1;                        // Gras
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
function fladen(x,y,g,k){if(mat(x,y)>4)return;schatten(x+3*g,y+3*g,15*g,8*g,.7);oval(x,y,15*g,8.6*g,function(a,c,u,v,q){var r=sqrt(q)+(rau(a/6,c/5,k)-.5)*.34;if(r>.93)return;P(a,c,T(E.fladen,.52-u*.16-v*.3+(sin(r*13+k)>.35?.16:-.1)+(r>.76?-.1:0)+zf(a>>1,c>>1,k)*.2,a,c))})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,n,a,p,s=S.s,schnee=b.schnee;
 for(i=0;i<9000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.18);ton(x+1,y+1,.78)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<230;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.4,C.stein,i)}
 // Suhlen: nasser Schlamm, Rand aufgeworfen, mittendrin Klauen
 SUHLE.forEach(function(p,k){if(mat(p[0],p[1])===5)return;oval(p[0],p[1],p[2]*1.3,p[3]*1.4,function(x,y,u,v){if(mat(x,y)>8)return;var r=hypot(u*1.3,v*1.4)+(rau(x/24,y/13,k+30)-.5)*.6;if(r<.86){P(x,y,T(E.schlamm,.4+(rau(x/30,y/6,33)-.5)*.5+(rau(x/34,y/4,34)>.66&&r<.7?.36:0)-(r>.76&&v<0?.2:0),x,y));MAT[y*B0+x]=7}else if(r<1.12)P(x,y,T(FA.pfad,.24+(r-.86)*1.2+(v>0?.24:0),x,y))});for(i=0;i<p[2]/5;i++)klaue(p[0]+(z()-.5)*p[2]*1.7,p[1]+(z()-.5)*p[3]*1.7,z()-.5,.9,1.05,.62)});
 // Tausende Tritte: dicht auf dem Viehpfad, lose um Raufe, Tränke und Stand
 klauen(VIEH.slice(1),330,78,31,1.05,.7);klauen([[S.L[2].x-90,S.L[2].y+10],[S.L[2].x+90,S.L[2].y+20]],90,60,32,.95,.72);klauen([[S.L[4].x-70,S.L[4].y+14],[S.L[4].x+110,S.L[4].y+10]],80,54,33,.95,.72);klauen([[520,640],[800,640],[1200,700],[1500,760],[1650,900],[1500,1120],[1200,1240]],210,90,34,.9,.78);
 // eine lief davon, und zwar schnell: vier Tritte, Sprung, vier Tritte, Richtung Rand
 for(i=0;i<9;i++)[[0,0],[13,5],[26,-3],[38,3]].forEach(function(q){x=1180+i*92+q[0];y=1180-i*17+q[1]+sin(i)*8;if(mat(x,y)<5)klaue(x,y,.98,-.2,1.15,.58)});
 // Milchspur: Tropfen vom Schuppen bis zu den Kannen, unterwegs eine Lache
 kurve(MILCH,function(x,y,i,t){if(i%5||mat(x,y)===5)return;var e=zf(i,2,74)*34,r=.8+hs(i,3,74)*2.6;if(hs(i,4,74)<.5)oval(x+e,y+e*.4,r*1.4,r,function(a,c,u,v){misch(a,c,E.milch[v<0?5:3],.82)})},900);
 LACHE.forEach(function(p,k){if(mat(p[0],p[1])===5)return;oval(p[0],p[1],p[2]*1.3,p[3]*1.4,function(x,y,u,v){var r=hypot(u*1.3,v*1.4)+(rau(x/12,y/7,k+80)-.5)*.8;if(r<.8)P(x,y,T(E.milch,.66-v*.24+(rau(x/16,y/3,82)>.64?.3:0),x,y));else if(r<.9)P(x,y,E.milch[0]);else if(r<1.02)ton(x,y,.72)})});
 // Rutschspur eines Knechts: Fladen, zwei lange Rillen, zwei Hände
 fladen(1628,776,1.15,8);fladen(1392,1262,1.2,5);for(i=0;i<92;i++)for(j=0;j<2;j++){x=1376-i*1.3;y=1262+j*11+sin(i/14)*2;if(mat(x,y)<5)for(a=0;a<4;a++)ton(x,y+a,a===3?1.2:.56)}[-9,17].forEach(function(o){x=1230;y=1264+o;if(mat(x,y)>4)return;oval(x,y,6,5,function(a,c){ton(a,c,.5)});for(a=0;a<5;a++)oval(x-9-(a===0||a===4?-4:0),y-6+a*3,4,1.2,function(e,c){ton(e,c,.5)})});
 // Fladen: überall, wo man hintreten möchte
 for(i=0;i<34;i++){x=160+z()*1760;y=410+z()*960;if(abs(y-796)<40&&x>700&&x<1380||hypot(x-860,(y-1060)*1.4)<150)continue;fladen(x,y,.55+z()*.55,i)}
 // Heu: Halme um Scheune, Raufe, Schuppen und Balken
 [[1794,386,190,34,900],[S.L[2].x,S.L[2].y+8,96,26,420],[566,390,170,24,300],[890,1062,110,32,420],[S.L[1].x+10,S.L[1].y+8,80,18,120]].forEach(function(p){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z())*(1+z()*.4);x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];if(mat(x,y)>4&&mat(x,y)!==6)continue;a=z()*3;n=4+z()*7;for(j=0;j<n;j++){P(x+cos(a)*j,y+sin(a)*j*.6,C.stroh[3+(i%4)]);if(j&1)ton(x+cos(a)*j,y+sin(a)*j*.6+1,.76)}}});
 // Büschel; in der grünen Fassung Gänseblümchen und Klee, in der trockenen lange Halme
 for(i=0;i<6800;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m!==3||i%5)&&(m>1||i%40))continue;n=3+z()*3|0;var h=(TR?7:4)+z()*(TR?11:7);for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 if(!schnee&&!KT)for(i=0;i<(GN?1500:500);i++){x=z()*B0;y=372+z()*1050;if(mat(x,y)!==2||rau(x/90,y/60,s+97)<.52)continue;var w=i%5===0?C.bronze:E.milch;P(x-1,y,w[4]);P(x+1,y,w[4]);P(x,y-1,w[5]);P(x,y+1,w[3]);P(x,y,E.gelb[2]);ton(x+1,y+2,.7)}}
var LACHE=[[612,560,40,13],[742,1012,30,9]];

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(C.stein,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
function speer(x,y,x2,y2){br(x,y,x2,y2,3,HO,.66,1,RU);var a=atan2(y2-y,x2-x);for(var i=0;i<13;i++){var w=i<4?i:(13-i)*.45;for(var j=-w;j<=w;j++)pu(x2+cos(a)*i-sin(a)*j,y2+sin(a)*i+cos(a)*j,EI[j<0?6:4])}}
// Hörner: gehen seitlich hinaus und biegen sich nach oben, g = Größe
function hoerner(x,y,g,r){for(var s=-1;s<2;s+=2)for(var q=0;q<1;q+=.012/g+.004){var a=x+s*g*(9+56*sin(q*1.75)),c=y+g*(5*sin(q*4)-46*q*q),w=g*(8.6*(1-q)+1);kl(a,c,w,w,q>.8?EI:r||KN,{v:(q>.8?.22:.72)-s*.06+(q<.2&&(q*60|0)%3===0?-.14:0),rau:0})}}
function stierschaedel(x,y,g){hoerner(x,y-g*9,g);kl(x,y-g*8,g*17,g*11,KN,{v:.68,rau:.04});kl(x,y+g*8,g*11,g*18,KN,{v:.64,rau:.04});kl(x,y+g*25,g*9,g*7,KN,{v:.6,rau:.06});[-1,1].forEach(function(s){kl(x+s*g*10,y-g*3,g*4.4,g*4.6,DK,{v:.2,rau:0});kl(x+s*g*3.4,y+g*26,g*1.8,g*3.4,DK,{v:.3,rau:0})});for(var i=0;i<9;i++)pu(x+zf(i,1,2)*3*g,y-g*12+i*2*g,KN[1])}
function heu(x,y,a,c,k,n){for(var i=0;i<(n||a*c/5);i++){var u=(hs(i,1,k)-.5)*2,v=(hs(i,2,k)-.5)*2;if(u*u+v*v>1)continue;var w=zf(i,3,k)*2.4,l=5+hs(i,4,k)*8,X=x+u*a,Y=y+v*c;for(var j=0;j<l;j++)pu(X+cos(w)*j,Y+sin(w)*j,T(C.stroh,.56-u*.16-v*.24+zf(i,5,k)*.42,X+300,Y+400))}}
function heuberg(x,y,a,c,k){kl(x,y-c*.5,a,c*.62,C.stroh,{v:.44,rau:.2,k:k,unten:y});heu(x,y-c*.52,a*.98,c*.6,k,a*c/2.6);for(var i=0;i<a*c/16;i++){var u=zf(i,7,k)*1.7*a,v=y-c*.5+zf(i,8,k)*c;for(var j=0;j<5;j++)du(x+u+j,v+j*zf(i,9,k),.66)}}
function glocke(x,y,g){br(x-7*g,y-14*g,x+7*g,y-14*g,4*g,LE,.6,1);for(var j=0;j<20*g;j++){var w=(5+j/(20*g)*5)*g;for(var i=-w;i<=w;i++)pu(x+i,y-11*g+j,T(C.bronze,.62-i/w*.26-(j>16*g?.2:0),i+40,j))}kl(x,y+9*g,2.4*g,2.4*g,EI,{v:.4,rau:0})}
function fetzen(x,y,r){for(var j=0;j<24;j++)for(var i=0;i<14;i++)if(j<18+hs(i>>1,1,4)*7)pu(x+i,y+j,r[j<2?4:3-(i%6>3?1:0)])}
function eimer(x,y,g,f){for(var j=0;j<20*g;j++){var w=(9+j/g*.12)*g;for(var i=-w;i<w;i++)pu(x+i,y-j,T(j%(14*g)<3?EI:HO,.6-i/g*.022,i+40,j))}kl(x,y-20*g,10*g,3.4*g,f?E.milch:DK,{v:f?.8:.3,rau:0});for(var a=0;a<3.1;a+=.06)pu(x-cos(a)*11*g,y-20*g-sin(a)*9*g,EI[5])}
// Kanne aus Ton: Bauch, Hals, zwei Henkel, Holzdeckel oder Milch bis zum Rand
function kanne(x,y,g,k,o){o=o||{};var h=42*g;for(var j=0;j<h;j++){var t=j/h,w=g*(t<.68?9+7.4*sin(pow(t/.68,.8)*2.7):t<.86?8.4-(t-.68)*12:6.2+(t-.86)*16);for(var i=-w;i<=w;i++){var u=i/w;pu(x+i,y-j,T(E.ton,.62-u*.3-(u>.6?.12:0)+(u<-.35&&u>-.62?.16:0)-(abs(t-.5)<.03||abs(t-.56)<.02?.24:0)+ro(i/5,j/5,k)*.2-(j<3?.16:0),i+60,j+60))}}
 for(var s=-1;s<2;s+=2)for(var a=0;a<1;a+=.04)ka(x+s*g*(7+7*sin(a*3.14)),y-h*(.6+a*.3),2,2,E.ton[s<0?5:3]);if(o.milch){kl(x,y-h,7*g,2.6*g,E.milch,{v:.86,rau:0});for(i=0;i<8;i++)pu(x-6*g,y-h+2+i,E.milch[4]);pu(x-6*g+1,y-h+3,E.milch[3])}else{br(x-8*g,y-h-1,x+8*g,y-h-1,4*g,HO,.7,k);ka(x-1,y-h-6*g,3,4*g,HO[5])}}
function laib(x,y,w,h,k){for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){var u=i/w;if(abs(u)>.96&&(j<2||j>h-3))continue;pu(x+i,y-j,T(E.kaese,.56-u*.22+(j>h-3?.24:0)+ro(i/5,j/4,k)*.24,i+60,j))}}
function eisen(x,y,x2,y2,art,heiss){br(x,y,x2,y2,3,EI,.56,1,RU);br(x,y,x+(x2-x)*.16,y+(y2-y)*.16,5,HO,.66,2,RU);marke(x2,y2-6,7,art,heiss?E.glut:EI,heiss?4:6,2)}
// Brandzeichen: 0 Ring, 1 Kreuz, 2 Hörner, 3 Herz, 4 Zahnrad, 5 Fragezeichen
function marke(x,y,g,art,r,f,d){var c=r[f],a,i;function s(X,Y){ka(x+X*g-d/2,y+Y*g-d/2,d,d,c)}if(art===0)for(a=0;a<TAU;a+=.1)s(cos(a),sin(a));else if(art===1)for(a=-1;a<1;a+=.08){s(a,a);s(a,-a)}else if(art===2){for(a=0;a<TAU;a+=.12)s(cos(a)*.55,.4+sin(a)*.55);for(a=0;a<1;a+=.06)for(i=-1;i<2;i+=2)s(i*(.4+.65*sin(a*2)),-.1-a)}else if(art===3)for(a=0;a<TAU;a+=.08)s(pow(sin(a),3),-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/15);else if(art===4){for(a=0;a<TAU;a+=.1)s(cos(a)*(sin(a*6)>0?1:.7),sin(a)*(sin(a*6)>0?1:.7))}else{for(a=-2.8;a<1.4;a+=.1)s(cos(a)*.6,-.4+sin(a)*.6);s(0,.4);s(0,.55);s(0,1)}}
function herz(x,y,g){for(var j=-g*1.1;j<g*1.1;j++)for(var i=-g*1.1;i<g*1.1;i++){var u=i/g*1.1,v=-j/g*1.1+.15,q=u*u+v*v-.72;if(q*q*q-u*u*v*v*v<=0)pu(x+i,y+j,T(C.rot,.66-u*.2+v*.2-(hypot(u+.4,v-.45)<.2?-.3:0),i+60,j+60))}}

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
 // Hoftor wie auf der Weltkarte: zwei Stämme, Querbalken, Schädel. Ein Flügel steht offen, der andere hing einer im Weg
 tor:function(d){var i,s;balken(-138,8,-134,-244,26,.54,d.k);balken(138,8,134,-244,26,.44,d.k+1);
  for(s=-1;s<2;s+=2){fels(s*150,-4,17,12,d.k+s,.5);fels(s*126,2,15,10,d.k+s+4,.54);for(i=0;i<5;i++)se(s*134-15,-224+i*5,s*134+14,-220+i*5,0,4)}
  // linker Flügel zu, rechter nach hinten offen (schmal)
  for(i=0;i<4;i++)br(-122,-18-i*27,-14,-14-i*27,12,HF.brett,.56-i*.02,d.k+i+5,{zack:3});br(-118,-8,-20,-96,10,HF.brett,.5,d.k+9);br(-114,0,-113,-108,12,HF.holz,.56,d.k+10);br(-20,4,-19,-104,12,HF.holz,.48,d.k+11);
  for(i=0;i<4;i++)br(94,-26-i*25,124,-18-i*27,11,HF.brett,.4,d.k+i+14);br(96,-14,96,-108,9,HF.holz,.4,d.k+18);se(-14,-62,2,-20,3,3);
  balken(-186,-232,186,-238,28,.6,d.k+3);br(-150,-206,150,-209,9,HF.holz,.42,d.k+4,RU);
  stierschaedel(0,-268,1.55);fetzen(148,-172,C.rot);
  // Schild an zwei Seilen; das kleine darunter hat jemand später angenagelt
  se(-84,-222,-82,-190,0,4);se(84,-222,82,-190,0,4);ta(0,-192,226,32,[[H.t('tor1'),2]],{k:d.k%50,schief:-.01});ta(34,-162,132,17,Z1('tor2'),B2(d.k%40,.07))},
 // Melkschuppen: vorn offen, drei Stände mit Halfter. Einer ist frei geworden
 schuppen:function(d,b){var i,x,y,s,f=HF;for(i=0;i<27;i++)br(-196+i*15,-4,-196+i*15,-150-hs(i,1,d.k)*4,16,f.brett,.2+hs(i,2,d.k)*.12,d.k+i);for(y=-150;y<-92;y++)for(x=-200;x<=200;x++)if(hs(x>>1,y>>1,3)<.9)du(x,y,.44+(y+150)/130);
  for(y=-3;y<5;y++)for(x=-198;x<198;x++)pu(x,y,T(FA.pfad,.3+(y+4)*.03+zf(x>>1,y,2)*.3,x+200,y+9));heu(-130,-6,56,8,3,130);heu(130,-5,56,8,4,130);
  // Trennwände, Krippen, Halfter
  [-66,66].forEach(function(q,k){for(i=0;i<4;i++)br(q+(k?6:-6)-i*1.5*(k?-1:1),-10-i*18,q+(k?18:-18),-12-i*18,17,f.brett,.36,d.k+k*9+i)});
  [-132,0,132].forEach(function(q,k){if(k<2){br(q-44,-34,q+44,-34,16,HO,.46,k+3,{zack:2,nagel:[5,80]});heu(q,-46,38,7,k+20,90);br(q-46,-44,q+46,-44,5,HO,.6,k+5);se(q-20,-126,q-12,-74,0,3);for(var a=0;a<TAU;a+=.09){ka(q-12+cos(a)*8,-66+sin(a)*11,2,2,LE[4]);if(a>3.6)ka(q-12+cos(a)*13,-72+sin(a)*13,2,2,LE[3])}ka(q-20,-66,17,2,LE[5]);kl(q-12,-54,2.4,2.4,C.bronze,{v:.7,rau:0})}
   else{for(i=0;i<3;i++){br(q-46,-28-i*32,q+46,-28-i*32,6,HO,.56,i+30)}for(i=0;i<4;i++)laib(q-32+i*21,-32,9,11+(i%2)*3,i);kanne(q-30,-64,.6,1);kanne(q-8,-64,.52,2);kanne(q+14,-64,.6,3);laib(q+36,-64,9,9,8);for(i=0;i<5;i++)laib(q-34+i*17,-95,7,8+(i&1)*5,i+3)}});
  // Schemel und Eimer im ersten Stand
  eimer(-104,0,1,1);kl(-156,-16,15,4,HO,{v:.66,rau:0});br(-166,-14,-170,2,4,HO,.5,1);br(-146,-14,-142,2,4,HO,.46,2);
  [-202,-66,66,202].forEach(function(q,k){balken(q,6,q,-158,16,.56-k*.03,d.k+k+40)});for(s=0;s<4;s++){x=[-202,-66,66,202][s];if(s)br(x-8,-126,x-34,-154,8,f.holz,.44,s,RU);if(s<3)br(x+8,-126,x+34,-154,8,f.holz,.5,s+5,RU)}balken(-222,-156,222,-158,15,.6,d.k+50);
  H.dach(0,-236,468,84,f.dach,d.k,{oben:396,lage:14});br(-200,-236,200,-238,11,f.holz,.6,d.k+51,RU);
  [['stand1',-132],['stand2',0],['stand3',132]].forEach(function(q,k){ta(q[1],-144,74,15,Z1(q[0]),B2(k+4,(k-1)*.03))});ta(-66,-214,190,50,[[H.t('schuppen1'),2],[H.t('schuppen2'),1]],{k:d.k%60,schief:.012});
  // Dachreiter mit Wetterfahne: zeigt immer zum Metzger
  br(116,-236,116,-292,4,EI,.56,1,RU);br(92,-276,142,-279,3,EI,.6,2);for(i=0;i<10;i++){ka(142+i,-283+i*.45,1,10-i*.9,EI[6]);}hoerner(112,-292,.24);laterne(66,-124,1)},
 // Namenstafel: vorn der Name, hinten das Rezept. Drei sind schon umgedreht
 namen:function(d){var i,L=[['n1',-37,-122],['n2',37,-122],['r1',-37,-84],['n3',37,-84],['r2',-37,-46],['r3',37,-46]];balken(-78,6,-76,-168,12,.54,d.k);balken(78,6,76,-168,12,.44,d.k+1);for(i=0;i<8;i++)br(-72,-26-i*17,72,-26-i*17,18,HF.brett,.3+hs(i,2,d.k)*.1,d.k+i+3,{nagel:[8,136]});ta(0,-204,150,44,[[H.t('namen1'),2],[H.t('namen2'),1]],{k:d.k%50,schief:.02});
  L.forEach(function(q,k){var R=q[0][0]==='r',x=q[1]+zf(k,1,d.k)*5,y=q[2];se(x-14,y-16,x,y-24,0,2);se(x+14,y-16,x,y-24,0,2);ka(x-1,y-26,3,4,EI[6]);br(x-33,y-5,x+33,y-5+zf(k,2,d.k)*5,24,R?HO:BB,R?.78:.72,k+5,{zack:2});H.wort(H.t(q[0]),x,y-13,1,R?C.rot[1]:HO[0]);if(R)for(i=0;i<5;i++)ka(x-26+i*12,y+4,7,1,HO[1])});
  for(i=0;i<3;i++)kl(-20+i*19,-1,5,3,C.bronze,{v:.5+i*.07,rau:0})},
 // Viehwaage: links das Gewicht, rechts die Liebe. Das Gewicht gewinnt
 waage:function(d){var i,s;balken(-52,4,-6,-92,12,.44,d.k+1);balken(52,4,6,-92,12,.4,d.k+2);balken(-74,4,74,3,16,.56,d.k+3);balken(0,2,0,-262,22,.54,d.k);
  function schale(x,y,w,t){se(x,t,x-w,y-6,0,3);se(x,t,x+w,y-6,0,3);se(x,t,x-w*.4,y-8,0,2);se(x,t,x+w*.4,y-8,0,2);kl(x,t,5,5,EI,{v:.6,rau:0})}
  schale(-120,-22,46,-196);schale(120,-92,46,-240);br(-132,-197,132,-244,18,HF.holz,.62,d.k+5,RU);kl(0,-220,13,13,EI,{v:.56,rau:.02});kl(0,-220,5,5,C.bronze,{v:.7,rau:0});for(i=0;i<9;i++)ka(-96+i*24,-212-i*4.4,2,8,HO[1]);
  // Gewichte: Eisen mit Ring, das größte sitzt auf dem Holz auf
  br(-170,-24,-70,-24,11,HF.brett,.58,7,{zack:3});br(-168,-15,-72,-15,7,HF.brett,.36,8);[[-146,22,30],[-114,30,42],[-84,17,22]].forEach(function(q,k){for(var j=0;j<q[2];j++){var w=q[1]/2*(1-.24*j/q[2]);for(i=-w;i<=w;i++)pu(q[0]+i,-30-j,T(EI,.44-i/w*.2+(j>q[2]-4?.2:0)+ro(i/5,j/5,k)*.2,i+40,j))}for(i=0;i<TAU;i+=.14)ka(q[0]+cos(i)*5,-34-q[2]+sin(i)*5,2,2,EI[i>3?6:3])});H.wort('C',-114,-58,2,EI[7]);H.wort('L',-146,-50,1,EI[7]);
  br(70,-94,170,-94,11,HF.brett,.58,9,{zack:3});br(72,-85,168,-85,7,HF.brett,.36,10);herz(120,-120,20);se(103,-100,137,-103,3,2);
  ta(0,-322,238,54,[[H.t('waage1'),1],[H.t('waage2'),2]],{k:d.k%60,schief:-.012});ta(-120,-3,74,15,Z1('gewicht'),B2(5,.02));ta(120,-83,54,15,Z1('liebe'),B2(8,-.04))},
 // Heuscheune: links ein Loch in Hornform, rechts der Verschlag von Brutus. Die Beulen kommen von innen
 scheune:function(d,b){var i,x,y,f=HF,w=176;
  for(i=0;i<23;i++){x=-w+8+i*15.4;br(x,2,x,-172-hs(i,1,d.k)*4,16,f.brett,.42+hs(i,2,d.k)*.18-x/1600,d.k+i,{zack:3})}
  // Heuboden: dunkle Luke, Heu quillt heraus, Balken mit Flaschenzug
  for(y=-156;y<-108;y++)for(x=-44;x<44;x++)pu(x,y,T(DK,.2+(y+156)/120+zf(x>>1,y>>1,3)*.2,x+90,y+200));heu(0,-116,46,20,5,320);for(i=0;i<26;i++)heu(-38+i*3,-100+hs(i,1,7)*14,3,5,i,4);
  // Tor in der Mitte: Heuberg bis an die Kante
  for(y=-98;y<3;y++)for(x=-42;x<42;x++)pu(x,y,T(DK,.12+(y+98)/300+zf(x>>1,y>>1,4)*.2,x+90,y+200));heuberg(-2,3,52,74,d.k%40);heuberg(26,6,46,34,8);br(-46,4,-46,-102,9,f.holz,.56,3,RU);br(46,-20,46,-102,9,f.holz,.44,4,RU);br(-54,-103,54,-104,10,f.holz,.6,5,RU);
  // Loch: Umriss eines Tiers, das es eilig hatte
  for(y=-78;y<3;y++)for(x=-46;x<=46;x++){var u=abs(x),a=y>-53?28-(y>-12?(y+12)*.6:0):y>-66?17:0,h=y<-54&&u>14&&u<36&&abs(y+60+(u-14)*.06-(u>27?-(u-27)*1.5:0))<9-(u-14)*.32;if(u<a+(rau(y/4+40,x>0?1:2,d.k)-.5)*7||h){pu(-108+x,y,T(FA.weide?DK:DK,.24+(y+80)/190+zf(x>>1,y>>1,9)*.22,x+90,y+200))}}for(i=0;i<8;i++)br(-140+i*9,3+hs(i,1,3)*5,-126+i*9+hs(i,2,3)*12,-1+hs(i,3,3)*6,4,f.brett,.66,i,{zack:4});
  // Verschlag: Bohlentür, drei Riegel, nach außen gebeult, unten wächst das Stroh heraus
  for(i=0;i<5;i++)br(78+i*17,3,78+i*17+[-2,-4,1,5,2][i],-94,18,f.brett,.5+[0,.1,.18,.08,-.06][i],i+50,{zack:4});for(i=0;i<3;i++)br(62,-20-i*30,164,-22-i*30+[3,-5,2][i],10,f.holz,.58,i+60,RU);[[104,-48],[128,-66],[118,-30]].forEach(function(p){kl(p[0],p[1],8,7,DK,{v:.4,rau:.3});for(i=0;i<6;i++)br(p[0],p[1],p[0]+cos(i)*12,p[1]+sin(i)*11,2,BB,.8,i)});
  [66,160].forEach(function(q){[-20,-50,-80].forEach(function(y){ka(q-4,y-7,8,13,EI[3]);ka(q-4,y-7,8,2,EI[6]);ka(q-1,y-2,2,2,EI[7])})});heu(114,2,46,5,9,90);
  balken(-w-6,5,-w-4,-178,14,.56,d.k+70);balken(w+6,5,w+4,-178,14,.42,d.k+71);
  H.dach(0,-262,420,92,f.dach,d.k,{oben:300,lage:14});br(-150,-262,152,-264,11,f.holz,.6,d.k+72,RU);
  br(0,-168,0,-214,10,f.holz,.5,7,RU);kl(0,-172,8,8,EI,{v:.5,rau:0});se(-4,-168,-26,-124,3,3);
  ta(4,-196,150,46,[[H.t('heu1'),2],[H.t('heu2'),1]],{k:d.k%60,schief:.015});ta(-108,-104,82,15,Z1('loch'),B2(3,-.05));ta(116,-128,104,30,Z1('brutus1','brutus2'),B2(9,.03));
  // Heugabel
  br(-62,3,-54,-72,4,HO,.7,1,RU);for(i=-1;i<2;i++)br(-54+i*6,-72,-53+i*7,-92,2,EI,.7,i+2);br(-61,-72,-46,-73,3,EI,.6,6)},
 // Brandwand: Probebrände, darunter lehnen die Eisen. Ein Lehrling hat auch probiert
 brandwand:function(d){var i;balken(-122,6,-120,-150,13,.54,d.k);balken(122,6,120,-150,13,.44,d.k+1);for(i=0;i<8;i++)br(-116,-14-i*17,116,-14-i*17,18,HF.brett,.4+hs(i,2,d.k)*.14,d.k+i+3,{nagel:[8,224]});
  [[-92,-118,0],[-58,-124,1],[-24,-116,2],[12,-122,3],[46,-118,4],[-78,-86,2],[-42,-84,2],[-8,-86,0]].forEach(function(q,k){marke(q[0],q[1],11,q[2],DK,1+(k&1),3)});
  // die Hand
  kl(48,-80,9,9,DK,{v:.34,rau:.06});for(i=0;i<4;i++)br(42+i*5,-86,38+i*7,-101+abs(i-1.5)*3,4,DK,.34,i,RU);br(56,-78,66,-85,4,DK,.34,9,RU);ta(86,-62,60,15,Z1('lehrling'),B2(4,.06));
  ta(0,-190,216,46,[[H.t('treue1'),2],[H.t('treue2'),1]],{k:d.k%60,schief:-.012});
  br(-112,-44,60,-46,6,HO,.6,20,RU);for(i=0;i<6;i++)eisen(-104+i*29,4,-98+i*28,-42-hs(i,1,d.k)*8,i,0)},
 // Fangstand: Balkengasse, vorn die Halsgabel. Sie nennen es eine Umarmung
 fangstand:function(d){var i,k;for(k=0;k<2;k++){var y=k?0:-26,v=k?.56:.36;for(i=0;i<3;i++)br(-86,y-22-i*25,84,y-24-i*25,14,HF.holz,v,d.k+k*9+i,RU);
   [-84,-2].forEach(function(x,i){balken(x,y+4,x+2,y-104,15,v,d.k+k*5+i+20)})}
  // Halsgabel rechts: zwei gebogene Bohlen, blank gescheuert, Hebel mit Strick
  balken(70,-22,72,-150,15,.42,d.k+31);balken(100,4,98,-150,17,.5,d.k+32);balken(56,-140,116,-146,14,.6,d.k+33);for(i=0;i<78;i++){var t=i/78,m=sin(t*3.14)*7;ka(77-m,-122+i,6,1,BB[t<.3||t>.7?5:7]);ka(88+m,-122+i,6,1,BB[t<.3||t>.7?3:5])}
  br(84,-146,40,-178,6,HO,.66,3,RU);se(40,-178,30,-92,4,3);kl(30,-90,4,4,C.seil,{v:.6,rau:.1});for(i=0;i<3;i++)se(90,-144+i*5,106,-141+i*5,0,4);
  // Fellbüschel hängen am Holz, Kratzer auf der oberen Bohle
  [[-40,-66],[38,-68],[56,-46]].forEach(function(p,i){for(var j=0;j<14;j++)ka(p[0]+j%7,p[1]+hs(j,i,3)*4,1,4+hs(j,i,2)*6,[LE,KN,EI][i][3+(j&1)])});ta(-30,-46,96,30,Z1('stand4','stand5'),B2(d.k%30,.02))},
 // Heuraufe
 raufe:function(d){var i;for(i=-1;i<2;i+=2){br(i*52-20,4,i*52+18,-96,9,HF.holz,.4,d.k+i,RU);br(i*52+20,4,i*52-18,-96,9,HF.holz,.5,d.k+i+4,RU)}kl(0,-56,58,28,C.stroh,{v:.4,rau:.16,k:d.k%40});heu(0,-62,60,30,d.k%50,520);heu(0,-90,44,12,3,110);
  for(i=0;i<8;i++)br(-46+i*13,-30,-58+i*16.6,-90,5,HF.brett,.58,d.k+i+9,RU);br(-72,-92,72,-93,9,HF.holz,.62,d.k+20,RU);br(-58,-30,58,-30,9,HF.holz,.5,d.k+21,RU);for(i=0;i<18;i++)heu(-50+i*6,-24+hs(i,1,3)*10,3,7,i,4);heu(0,2,60,7,6,120);ta(0,-10,130,29,Z1('raufe1','raufe2'),B2(d.k%30,-.02))},
 // Brandfeuer: Glutkorb, zwei Eisen glühen vor
 brandfeuer:function(d){var i,a;for(i=0;i<9;i++){a=Math.PI+i/8*Math.PI;kl(cos(a)*28,-9+sin(a)*8,8,7,C.stein,{k:i,v:.42})}kl(0,-9,24,9,E.glut,{v:.6,rau:.3});for(i=0;i<20;i++)kl(-20+hs(i,1,3)*40,-8-hs(i,2,3)*8,4.4,3.4,E.glut,{v:.4+hs(i,3,3)*.5,k:i});br(-18,-6,16,-14,7,C.rinde,.18,1,RU);
  br(-36,2,-34,-40,5,EI,.5,2,RU);br(-34,-40,-40,-48,3,EI,.5,3);br(-34,-40,-28,-48,3,EI,.5,4);eisen(-62,-52,-6,-24,3,1);eisen(58,-46,14,-22,2,1);br(40,2,38,-34,5,EI,.46,5,RU);for(i=0;i<8;i++){a=(i+.4)/8*Math.PI;kl(cos(a)*30,-5+sin(a)*8,8,6.4,C.stein,{k:i+20,v:.52})}
  ta(0,14,122,29,Z1('brand1','brand2'),B2(d.k%30,.02))},
 // Tränke aus einem Stamm
 traenke:function(d){var i,x,y;br(-48,2,-48,-14,20,C.rinde,.3,1);br(48,2,48,-14,20,C.rinde,.26,2);br(-88,-22,88,-22,34,C.rinde,.5,d.k,RU);for(y=-7;y<=7;y++)for(x=-80;x<=80;x++){var q=x*x/6400+y*y/49;if(q<1)pu(x,-36+y,q>.8?HO[y<0?3:7]:T(E.wasser,.5+y*.04+(rau(x/20,y/2.4,d.k)>.64?.3:0),x+90,y+20))}[-88,88].forEach(function(q,k){if(k)return;kl(q,-22,8,17,HO,{v:.68,rau:.04});for(var a=0;a<TAU;a+=.16)du(q+cos(a)*4,-22+sin(a)*9,.8)});
  for(i=0;i<22;i++)kl(-74+i*7,-28+hs(i,1,3)*18,6,3,E.moos,{k:i,v:.5,rau:.5});for(i=0;i<9;i++)ka(-60+i*15,-28,2,4+hs(i,2,5)*16,E.wasser[5]);
  // ein Paar Sandalen ordentlich davor, im Wasser ein Hut
  kl(34,-38,13,4,C.stroh,{v:.66,rau:.04});kl(34,-42,7,5,C.stroh,{v:.74,rau:.04,unten:-39});ka(27,-40,15,2,C.rot[3]);[58,70].forEach(function(x){br(x,2,x+1,-9,7,LE,.62,x);ka(x-3,-5,7,2,LE[1])});ta(-14,-12,96,29,Z1('traenke1','traenke2'),B2(d.k%30,.02))},
 // Salzleckstein auf dem Stumpf: ausgeleckt, auch von Leuten
 salz:function(d){var i,x,y;stumpf(1.25,d.k);for(y=-34;y<0;y++)for(x=-19;x<=19;x++){var m=pow(max(0,1-hypot((x-5)/15,(y+25)/17)),.6)*13;if(y<-34+m||abs(x)>19-(y<-30?2:0))continue;pu(x,-30+y,T(E.milch,.6-x*.012-y*.006-(y<-34+m+4&&m>0?-.2:0)+ro(x/6,y/6,3)*.3-(x>14?.18:0),x+40,y+60))}for(i=0;i<16;i++)ka(-22+i*3,-28+(i%3),2,1,E.milch[4]);
  se(-24,-34,22,-36,3,3);ta(2,-14,126,16,Z1('salz'),B2(d.k%30,-.03))},
 // Weidetor, in Hornform verbogen: Sie wollte hinaus, höflich
 hornzaun:function(d){var i,k;balken(-78,6,-88,-84,15,.54,d.k);balken(78,6,90,-80,15,.44,d.k+1);for(k=0;k<3;k++){var P=[];for(i=0;i<=12;i++){var t=i/12*2-1,a=abs(t);P.push([t*78,-20-k*22-(a>.2?pow(a-.2,1.3)*(8+k*9):0)+(a<.3?(.3-a)*(30+k*32):0)])}for(i=0;i<12;i++)br(P[i][0],P[i][1],P[i+1][0],P[i+1][1],10,HF.brett,.6-k*.03,d.k+k*13+i,i===5?{zack:7}:RU)}
  br(-12,-2,-4,-40,7,HF.brett,.5,40,{zack:6});br(20,4,38,-2,7,HF.brett,.6,41,{zack:6});[[-14,-34],[14,-32]].forEach(function(p){kl(p[0],p[1],5,5,DK,{v:.4,rau:.2})});ta(-2,-12,108,15,Z1('hornzaun'),B2(d.k%30,.04))},
 schober:function(d){var g=.7+hs(d.k,1,1)*.35,i;balken(0,0,0,-116*g,7,.5,d.k);for(i=0;i<5;i++){var q=i/5;kl(0,(-14-i*19)*g,(46-i*8)*g,19*g,C.stroh,{v:.4+q*.1,rau:.12,k:i+d.k%50,unten:3})}heu(0,-46*g,44*g,46*g,d.k%60,520*g);heu(0,-92*g,14*g,14*g,d.k%40,70);heu(0,2,54*g,6,5,90);se(-30*g,-46*g,30*g,-46*g,9,3)},
 fels:function(d,b){var g=(d.r?.78:.7)+hs(d.k,1,2)*(d.r?.08:.6),r=C.stein;fels(24*g,-13*g,28*g,18*g,d.k+3,.44,r);fels(-8*g,-26*g,36*g,30*g,d.k,.54,r);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56,r);if(GN)for(var i=0;i<9;i++)kl((-30+i*7)*g,(-46+abs(i-3)*4)*g,7*g,4*g,E.moos,{k:i+d.k,v:.6,rau:.5})},
 pfosten:function(d){var i;for(i=0;i<2;i++){br(-60+i*4,-18-i*22,54,-12-i*24+i*6,11,HF.holz,.52,d.k+i,{rund:1,zack:5})}balken(-46,6,-44,-66,14,.54,d.k+4,{zack:4});balken(40,5,46,-58,14,.46,d.k+5,{zack:4});if(d.k%2)glocke(-20,-24,.8);else heu(6,0,36,5,3,60)},
 baum:function(){}};
function stumpf(g,k){var i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-abs(i-2))*2,8*g,.44,k+i);br(0,2,0,-24*g,32*g,E.eiche,.5,k,RU);kl(0,-24*g,16*g,7*g,HO,{v:.76,rau:.05,k:k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)du(cos(a)*i*g,-24*g+sin(a)*i*.42*g,.82)}
DING.tisch=function(d){var i;balken(-66,2,-62,-40,11,.42,d.k);balken(66,2,62,-40,11,.36,d.k+1);br(-62,-12,62,-14,8,HO,.32,d.k+2);for(i=0;i<3;i++)br(-78,-52+i*8,78,-52+i*8,9,HO,.64-i*.03,d.k+4+i,{zack:3,nagel:[8,144]});br(-78,-33,78,-33,10,HO,.42,d.k+9,{zack:3});
 // großer Laib mit Löchern, eines hat eine Tür; Butterfass, Eimer
 laib(-42,-46,29,23,3);kl(-42,-69,29,5,E.kaese,{v:.86,rau:0});[[-60,-58,4],[-48,-54,3],[-30,-60,5],[-40,-70,3]].forEach(function(q){kl(q[0],q[1],q[2],q[2]*.9,E.kaese,{v:.1,rau:0})});ka(-22,-55,6,9,HO[5]);ka(-22,-55,6,1,HO[7]);ka(-18,-51,1,2,C.bronze[6]);laib(4,-46,11,9,5);laib(4,-55,10,8,6);br(-6,-66,18,-72,4,EI,.7,4,{spitz:6});br(18,-72,28,-75,5,HO,.6,5);
 for(i=0;i<34;i++){var w=12-i*.12;for(var x=-w;x<=w;x++)pu(44+x,-46-i,T(i%11<2?EI:HO,.62-x/w*.24-((x+40|0)%6===0?.16:0),x+60,i))}kl(44,-80,8,3,HO,{v:.7,rau:0});br(44,-80,47,-108,4,HO,.72,6,RU);ka(40,-79,8,2,E.milch[4]);
 ta(4,-40,122,16,Z1('kaese'),B2(d.k%20,.02));balken(84,3,83,-116,8,.5,d.k+12);br(84,-112,62,-114,5,HO,.6,2,RU);laterne(63,-105,1);eimer(-30,1,.9,1);laib(34,1,13,11,9)};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 wegweiser:[610,1296,190,130,function(){br(0,3,1,-108,10,HO,.52,1,RU);[[-1,'weg1',-92],[1,'weg2',-58]].forEach(function(q,k){var s=q[0];br(-s*34,q[2],s*66,q[2]-3*s,25,BB,.72,k+4,{zack:2,nagel:[34]});for(var i=0;i<17;i++)for(var j=-12+i*.7;j<=12-i*.7;j++)pu(s*(66+i),q[2]-3*s+j,T(BB,.7-j*.012,i+40,j+40));H.wort(H.t(q[1]),s*18,q[2]-14,2,k?C.rot[1]:HO[0])});
  // im Pfosten: Kerben, so viele gingen rechts herum
  for(var i=0;i<7;i++)ka(-3,-38+i*4,7,1,HO[1])},1],
 klage:[742,1000,80,62,function(){br(0,2,-2,-40,5,HO,.55,1);ta(-2,-52,64,16,Z1('milch'),B2(3,-.05))},1],
 frisch:[1650,770,90,50,function(){br(2,-2,4,-34,3,HO,.7,1);ta(20,-42,52,14,Z1('frisch'),B2(2,.05))},1],
 mut:[1500,672,110,84,function(){br(-20,3,-14,-68,5,HO,.6,1,RU);for(var j=0;j<40;j++)for(var i=0;i<40-(j>30?(j-30):0);i++){var y=-66+j+sin(i/7)*3,h=hypot((i-14)/6,(j-14)/7)<1||hypot((i-28)/5,(j-26)/6)<1;if(!h)pu(-14+i,y,T(C.rot,.66-j*.006+sin(i/5)*.12,i+40,j+40))}[[34,3],[46,1]].forEach(function(p){br(p[0],p[1],p[0]+3,p[1]-10,7,LE,.62,p[0]);ka(p[0]-2,p[1]-6,7,2,LE[1])});ta(6,-10,94,14,Z1('mut'),B2(4,-.02))},1],
 schemel:[660,664,100,56,function(){br(-30,-4,-6,-10,16,HO,.66,1,{zack:4});br(-26,-10,-38,-24,4,HO,.56,2);br(6,0,26,-3,5,HO,.6,3,{zack:4});br(12,-6,30,-16,4,HO,.6,4,{zack:4});br(40,2,40,-26,4,HO,.5,5);ta(34,-38,76,15,Z1('schemel'),B2(5,.06))},1],
 grab:[1800,1322,130,64,function(){kl(4,-3,30,9,FA.pfad,{v:.5});for(var y=-46;y<0;y++)for(var x=-26;x<=26;x++)if(y>-32||x*x/676+(y+32)*(y+32)/196<1)pu(x,y,T(C.stein,.6-x*.006+(y<-42?.16:0)+ro(x/6,y/5,3)*.3-(x>22?.2:0),x+40,y+60));H.wort(H.t('grab1'),0,-38,1,DK[0]);ta(0,-24,118,14,Z1('grab2'),B2(4,-.03));[-34,34].forEach(function(x){kl(x*1.3,1,5,4,E.milch,{v:.7,rau:.2});kl(x*1.3,1,2,2,E.gelb,{v:.7,rau:0})})},1],
 joch:[1262,700,130,60,function(){for(var s=-1;s<2;s+=2){for(var i=0;i<13;i++)br(s*(10+i*3.4),-10-sin(i/12*3.14)*11,s*(14+i*3.4),-10-sin((i+1)/12*3.14)*11,9,HO,.62,i,i?RU:{zack:6});for(var a=.2;a<2.9;a+=.06)ka(s*32+cos(a)*12,-10+sin(a)*13,3,3,LE[3+(a>1.5?1:0)])}ta(0,-36,74,14,Z1('joch'),B2(3,.03))},1],
 minotaur:[1900,620,130,60,function(){var W=['1111111011','1000001001','1011101101','1010001001','1010111011','1010000001','1011111111'];W.forEach(function(z,j){for(var i=0;i<10;i++)if(z[i]==='1'){ka(-40+i*8,-28+j*5,8,5,C.stein[j&1?4:5]);ka(-40+i*8,-28+j*5,8,1,C.stein[7]);ka(-40+i*8,-24+j*5,8,2,C.stein[2])}});hoerner(-2,-8,.13);ta(4,-46,104,14,Z1('minotaur'),B2(5,-.02))},1],
 wecker:[1040,470,90,64,function(){br(-26,3,-24,-54,6,HO,.55,1,RU);br(26,3,24,-54,6,HO,.46,2,RU);br(-34,-52,34,-53,7,HO,.62,3,RU);se(0,-50,0,-42,0,3);glocke(0,-24,1.2);ta(0,-2,74,14,Z1('wecker'),B2(3))},0],
 kranz:[1010,640,60,60,function(){br(0,2,0,-24,5,HO,.5,1);for(var i=0;i<16;i++){var a=i/16*TAU;kl(cos(a)*14,-38+sin(a)*13,5,4,E.moos,{k:i,v:.55});if(i%2)kl(cos(a)*14,-38+sin(a)*13,2.6,2.6,i%4===1?C.rot:E.gelb,{v:.7,rau:0})}}],
 schoenste:[1886,470,120,80,function(){br(0,2,0,-60,6,HO,.5,1,RU);br(-9,-56,14,-20,9,C.rot,.66,2);kl(0,-60,8,8,C.bronze,{v:.66,rau:0});kl(0,-60,4,4,E.gelb,{v:.8,rau:0});ta(0,-10,112,29,Z1('schoen1','schoen2'),B2(6))},1],
 besteck:[1580,1010,70,40,function(){stumpf(.7,5);br(-12,-24,-4,-18,2,EI,.8,1);br(4,-18,14,-25,3,EI,.7,2);ka(-6,-22,9,6,E.milch[4]);ka(-6,-22,9,1,E.milch[5])},1],
 brief:[708,420,50,64,function(){br(0,2,0,-54,6,HO,.5,1,RU);ka(-13,-56,26,20,KN[5]);ka(-13,-56,26,2,KN[6]);ka(-13,-37,26,1,KN[2]);herz(0,-47,5);H.wort(H.t('brief'),0,-36,1,HO[8])},1],
 schoepf:[400,1120,50,30,function(){kl(-6,-7,9,7,C.bronze,{v:.6,rau:0});kl(-6,-11,8,3,E.milch,{v:.8,rau:0});br(2,-9,24,-16,3,HO,.7,1,RU)}],
 buerste:[600,770,50,20,function(){br(-16,-7,14,-9,9,HO,.62,1);for(var i=0;i<14;i++)ka(-15+i*2,-4,1,5,C.stroh[3+(i&1)])}],
 eimerliegt:[530,900,70,30,function(){br(-14,-10,12,-10,18,HO,.6,1,RU);kl(13,-10,4,9,DK,{v:.3,rau:0});kl(30,-2,14,4,E.milch,{v:.7,rau:.2});ka(-8,-19,2,18,EI[4]);ka(6,-19,2,18,EI[4])},1],
 lasso:[1370,900,80,22,function(){for(var r=20;r>10;r-=4)for(var a=0;a<TAU;a+=.05)ka(cos(a)*r,-8+sin(a)*r*.36,2,3,C.seil[(a*9|0)%3+2]);se(18,-6,36,0,3,3)}],
 schaedel1:[250,800,80,50,function(){kl(0,-1,18,5,FA.pfad,{v:.5});stierschaedel(0,-19,.5)}],
 knochen:[340,680,70,20,function(){[[-20,-3,4,-9],[-4,-2,20,-5]].forEach(function(p,i){br(p[0],p[1],p[2],p[3],4,KN,.7,i,RU);[[p[0],p[1]],[p[2],p[3]]].forEach(function(q){kl(q[0],q[1],3,3,KN,{v:.76,rau:0})})})}],
 nasenring:[1120,1130,30,14,function(){for(var a=.5;a<5.9;a+=.08)ka(cos(a)*7,-6+sin(a)*5,2,2,C.bronze[a>3?6:3])}],
 zahn:[1240,1130,40,14,function(){[[-6,0],[3,1],[10,-1]].forEach(function(p,i){ka(p[0],-7+p[1],5,6,KN[6-i%2]);ka(p[0]+1,-2+p[1],2,3,KN[4])})}],
 maulwurf:[1450,860,60,36,function(){kl(0,-4,17,9,FA.pfad,{v:.4,rau:.2});kl(-14,0,8,5,FA.pfad,{v:.5,rau:.3});hoerner(1,-9,.2)},1],
 kaesemaus:[430,1176,60,22,function(){for(var i=0;i<22;i++)for(var j=0;j<4+i*.45;j++)pu(-10+i,-j,T(E.kaese,.7-j*.01-(i>19?.24:0)+zf(i>>1,j>>1,2)*.14,i+40,j));kl(3,-4,2,2,E.kaese,{v:.05,rau:0});kl(8,-8,2,2,E.kaese,{v:.05,rau:0})}],
 schubkarre:[1500,1130,120,56,function(){br(-52,-26,34,-14,5,HO,.6,1,RU);for(var i=0;i<3;i++)br(-24,-34+i*7,28,-29+i*7,8,HO,.62-i*.06,i+2,{zack:2});for(i=0;i<7;i++)kl(-16+i*6,-36-(i%3)*4,8,5,E.fladen,{v:.56,k:i,rau:.2});br(-20,-14,-22,2,5,HO,.5,6);for(var a=0;a<TAU;a+=.07)ka(38+cos(a)*10,-10+sin(a)*10,3,3,HO[a>3?6:3]);br(29,-10,48,-10,3,HO,.6,7);ta(4,-8,60,14,Z1('duenger'),B2(4,.08))},1],
 korb:[752,452,50,30,function(){for(var j=0;j<14;j++)for(var i=-12-j*.2;i<13+j*.2;i++)pu(i,-j,T(C.stroh,.5-i*.014+((i+40>>2)+(j>>2)&1?.1:-.1),i+40,j));for(i=0;i<8;i++)kl(-10+i*3,-15-(i%3)*2,3,3,i%2?E.milch:C.rot,{v:.7,rau:0})}],
 klee:[1330,810,40,14,function(){[[0,-9],[-5,-5],[5,-5]].forEach(function(p){kl(p[0],p[1],3.6,3.2,E.moos,{v:.7,rau:0})});ka(0,-4,1,5,E.moos[2]);kl(1,-1,2,1.4,DK,{v:.4,rau:0})}],
 schere:[330,1080,50,20,function(){br(-14,-3,12,-9,3,EI,.7,1,{spitz:6});br(-14,-9,12,-3,3,EI,.6,2,{spitz:6});for(var s=-1;s<2;s+=2)for(var a=0;a<TAU;a+=.2)ka(15+cos(a)*4,-6+s*4+sin(a)*3,2,2,EI[4])}],
 pflock:[1160,900,50,44,function(){br(0,3,2,-30,8,HO,.56,1,{rund:1,spitz:0});for(var i=0;i<3;i++)se(-5,-22+i*3,6,-20+i*3,0,3);se(4,-18,24,1,6,3)}],
 fliegen:[1880,1220,100,48,function(){eimer(-12,0,.9,0);br(10,2,10,-26,4,HO,.5,1);ta(20,-36,74,14,Z1('suppe'),B2(2,.04))},1],
 maske:[1950,1296,50,40,function(){br(0,2,0,-20,4,HO,.5,1);kl(0,-26,9,10,BB,{v:.7,rau:0});ka(-5,-29,3,3,DK[0]);ka(3,-29,3,3,DK[0]);ka(-3,-21,7,2,C.rot[2]);hoerner(0,-32,.2)}]};

function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: umgefallener Zaun, Steine und hohes Gras am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[70,340,640,1360,1660,1970].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(320,130,160,110,function(){if(i%3===0){br(-150,-20,120,-34,15,HF.holz,.36,i,{rund:1,zack:8});br(-140,-44,60,-52,13,HF.holz,.4,i+1,{rund:1,zack:8});balken(-90,8,-84,-78,20,.42,i+2,{zack:5});balken(70,8,60,-66,20,.36,i+3,{zack:5});for(var a=0;a<3;a++)se(-98,-40+a*4,-74,-36+a*4,0,4)}else fels(-10,-12,42+hs(i,S.s,71)*14,30,i+40+S.s,.38,C.stein);
  for(var j=0;j<38;j++)for(var a=0,h=14+hs(i,j,3)*26,w=zf(i,j,4)*1.2;a<h;a++){var X=-146+j*7.8+w*a+w*a*a/h*.4;ka(X,4-a+a*a/h*.3*abs(w),a>h-5?1:3,1,FA.gras[min(6,1+a/h*4.6|0)]);if(h>34&&a>h-5&&GN)ka(X-1,4-a,3,2,E.milch[4])}},{umriss:1,schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Milchkannen und Rinder am Balken, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
function milch(g,f){haufenbild(g,function(){var i;br(-46,2,46,2,7,HO,.5,1,{zack:3});if(f===2){kanne(-30,-6,1.12,1);kanne(2,-8,1.22,2);kanne(32,-6,1.1,3);kanne(-15,2,.98,4,{milch:1});kanne(20,3,.96,5);eimer(43,5,.8,1);for(i=0;i<6;i++)pu(-20+i*3,5,E.milch[4])}
 else if(f===1){kanne(-26,-2,1.1,1);kanne(6,1,1,2,{milch:1});eimer(34,4,.8,0);for(i=0;i<14;i++)ka(12+hs(i,1,3)*18,3+hs(i,2,3)*4,3,1,E.milch[4])}
 else{br(-22,-4,8,-7,15,E.ton,.54,3,RU);kl(8,-7,4,7,DK,{v:.3,rau:0});kl(24,2,13,4,E.milch,{v:.7,rau:.2});kl(-34,-1,7,3,HO,{v:.7,rau:0})}})}
// Ein Rind von vorn aus dem echten Zeichner der Stiere, Punkt für Punkt übernommen und wie alles hier gekörnt
function werk(){if(!G.STIER&&typeof G.importScripts==='function'&&!werk.zu)try{var v=G.location&&G.location.search||'';G.importScripts('../stier.js'+v,'../stier-koepfe.js'+v)}catch(x){werk.zu=1}var X=G.STIER;return X&&X.draw&&X.HEADS_FRONT?X:null}
function rind(X,x,W,th){var c=H.leinwand(130,120),k=c.getContext('2d',{willReadFrequently:true}),nr=W[1],a=X.actor(X.create(W[0],nr,'ox'),'stand');a.th=th;X.draw(k,a,65,100,W[2],1,{time:0,noShadow:true,noFx:true});var d=k.getImageData(0,0,130,120).data;for(var j=0;j<100-W[3];j++)for(var i=0;i<130;i++){var o=(j*130+i)*4;if(d[o+3]<128)continue;var f=1+ro(i/3+x+99,j/4,nr)*.26+zf(i,j,nr)*.07+(i<65?.05:-.05);pu(x+i-65,j-100+W[3],pack(min(255,d[o]*f),min(255,d[o+1]*f),min(255,d[o+2]*f)))}}
function rinder(g,f,b){haufenbild(g,function(){var X=f?werk():null,W=TR?[['minizebu',1,1.22,4],['camargue',7,.9,3],['brahman',12,.86,4]]:KT?[['highland',0,.9,4],['yak',7,.86,3],['highland',5,.9,4]]:[['highland',0,.9,4],['camargue',7,.9,3],['minizebu',4,1.22,4]],i;balken(-48,-2,-47,-28,8,.42,2);balken(48,-2,47,-28,8,.36,3);
 if(X){if(f>1){rind(X,-30,W[0],1.5);rind(X,30,W[2],1.64)}rind(X,f>1?1:-14,W[1],1.57)}
 // Balken und Bohlen davor, Stricke mit Glocken
 br(-47,-4,47,-4,7,HF.brett,.44,8,{zack:2});br(-51,-14,51,-15,8,HF.holz,.64,4,RU);(f>1?[-31,1,32]:f?[-14]:[]).forEach(function(x){for(var j=0;j<3;j++)se(x-5,-18+j*3,x+4,-16+j*3,0,2);glocke(x,-3,.42)});
 [-31,1,32].forEach(function(x,i){if(f>1||f&&!i)return;se(x,-15,x+3,-3+i*2,0,3);kl(x+3,-3+i*2,3,3,C.seil,{v:.6,rau:.2})});heu(-5,-4,36,4,3,70);if(!f){glocke(-12,-1,.7);heu(14,-3,20,4,8,50)}})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,h=S.L;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Eine Staubfahne zieht quer über den Platz
 if(!b.schnee&&!KT)[[1400,980]].forEach(function(p,k){teil(p[0],p[1],160,34,80,28,8,6,4,false,function(i){if(!i)return;for(var j=0;j<120;j++){var q=hs(j,k,1),x=-68+(q*.55+i/8*.45)*136+zf(j,k,4)*30,y=-hs(j,k,2)*20*sin(i/8*3.14)-2;if(hs(j,k,3)<sin(i/8*3.14)*.62)ka(x,y,j%4?2:3,1,FA.grund[5+(j&1)])}})});
 // Milch tropft vom Tisch in den Eimer
 teil(h[1].x-30,h[1].y-18,12,34,6,30,6,7,1.1,false,function(i){if(i)ka(-1,-30+i*i*.9,2,i<5?4:2,E.milch[4]);else ka(-1,-30,3,2,E.milch[4])});
 // Brutus: Die Tür bebt einmal, Staub rieselt, dann ist lange Ruhe
 teil(D[5].x+114,D[5].y-20,110,96,55,84,6,12,5.2,false,function(i){if(!i)return;var w=[0,3,-1,2,-1,1][i];for(var j=0;j<5;j++)br(-36+j*17+w,20,-36+j*17+[-2,-4,1,5,2][j]+w,-72,18,HF.brett,.5+[0,.1,.18,.08,-.06][j],j+50,{zack:4});for(j=0;j<3;j++)br(-52,-2-j*30,50,-4-j*30+[3,-5,2][j]+w,10,HF.holz,.58,j+60,RU);for(j=0;j<26;j++)ka(-46+hs(j,1,i)*92,-70+hs(j,2,3)*60+i*4,2,1,FA.grund[6])});
 // Glocke am Hoftor schwingt
 teil(D[3].x-160,D[3].y-222,40,52,20,4,8,6,2.6,false,function(i){var a=sin(i/8*TAU)*.34;se(0,0,sin(a)*14,cos(a)*13,0,2);glocke(sin(a)*26,cos(a)*26,1)},1);
 // Fliegen über dem Dünger
 [[1500,1080]].forEach(function(p,k){if(b.schnee||KT||b.zeit==='nacht'||S.w>1&&S.R.nass(p[0],p[1])>-30)return;teil(p[0],p[1],56,36,28,18,8,8,0,false,function(i){for(var j=0;j<5;j++){var a=i/8*TAU*(j&1?1:-1)+j*1.7;ka(cos(a)*(9+j*3),sin(a*2+j)*7-j,2,2,DK[0]);pu(cos(a)*(9+j*3)+(i&1),sin(a*2+j)*7-j-1,E.rauch[5])}})});
 // Rauch vom Brandfeuer
 teil(h[3].x,h[3].y-20,50,70,25,64,8,5,0,false,function(i){for(var j=0;j<5;j++){var q=(j+i/8)/5,r=4+q*8,cx=sin(q*5+3)*5+q*6,cy=-q*46;for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var e=(X*X+Y*Y)/(r*r);if(e<1+(rau((X+cx)/4+40,(Y+cy)/4+40,j)-.5)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,3)>.2+q*q)pu(cx+X,cy+Y,T(E.rauch,.66-X/r*.16-Y/r*.24-q*.1,X+40,Y+40))}}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'cattle-ranch',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b);BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);weide(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'milk',x:768,y:1036,r:38,male:function(g,f,h){an(h||H);fassung(b);milch(g,f)}},{w:'cattle',x:914,y:1034,r:48,male:function(g,f,h){an(h||H);fassung(b);rinder(g,f,b)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ti=S.L[1],br=S.L[3],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16],r=b.zeit==='abend'?[1,.3,.1]:[1,.36,.06];return k?{quellen:[{x:632,y:262,r:250,farbe:f,kraft:k},{x:br.x,y:br.y-14,r:170,farbe:r,kraft:k},{x:ti.x+63,y:ti.y-90,r:300,farbe:f,kraft:k}]}:{}}
});
function fassung(b){FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[b.fassung]||H.FASSUNG['gruen']}
})(typeof self!=='undefined'?self:globalThis);
