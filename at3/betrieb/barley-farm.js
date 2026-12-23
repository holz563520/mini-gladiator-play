// WAS DIE DATEI TUT: Kampfbild „Barley Farm“ (RZ30, RAUBZUG_FAHRPLAN.md): Die Ernte ist fürs Bier. Der Bauer ist die Qualitätskontrolle. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Punktzeichner und Bäume wie wheat-farm.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Feldhügel und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben).
//  oben: schiefe Scheune, Strichliste, runde Darre, Sudhaus mit Braubottich, Wohnhaus, Berg leerer Krüge; Fuß bei fuss(x), also hinter der Kampffläche
//  Boden erzählt den Tag: Links wurde morgens gesät, die Reihen sind gerade. Nach rechts wird es Abend, alles schlägt Wellen, auch der Zaun. Mitte: gefliester Mälzboden mit gerechtem Malz.
//  Vom Bottich läuft ein Bierbach quer durchs Bild, die Spur des Bauern dreht Schleifen und endet in einer Schlafmulde. Arbeitsweg Sudhaus und Darre → Mälzboden → alter Ofen → Säcke → Karren
//  Drei Fassungen: grün (Klee unter silbriger Gerste, Pappeln), trocken (fast weiße Gerste, rote Erde, Zypressen), kalt (graue Gerste, Tannen, Bier mit Eisrand).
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
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),weiss:F('9a968c b9b5a9 d3cfc3 e6e3d9 f3f1ea fdfcf8'),lehm:F('6b5a40 877355 a18d6b b7a483 cbba9a dccdb0 e9dec8'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),
 schlamm:F('17100b 21170f 2e2116 3b2b1d 4a3726 5c4633 75604a'),bier:F('4a2206 6b350a 8f4c0f b36a18 cf8a28 e3aa45 f0c96e fbe6a4'),schaum:F('a08a62 c0ae88 d9ccab ebe2c8 f7f1df fffdf5'),blau:F('1e2b52 2f4378 47639f 6a88bf 97b0d8'),
 malz:F('5b3a20 74502c 8c663b a37d4d b89362 caa979 dbbf93 ead5b0'),ziegel:F('43261c 5f382a 7a4b39 91604a a5755d b88b73 caa28b dbbba6'),ton:F('3a1c10 5a2d1a 7a4128 965638 b06f4c c68b67 d9aa88'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),sack:F('3b3226 53483a 6d614f 877a64 9f927b b6aa92 cbc1aa ded6c2'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),
 zyp:F('0c1a12 13271a 1b3524 25452f 31573b 416a49 557e59 6d936b'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
// grund Erde · klee Untersaat · korn stehende Gerste · huegel: je Hügel reif, Klee, Brache
var FASS={
 gruen:{grund:F('2b1f16 3d2d20 503c2b 644c37 785e45 8c7156 a0866a b59d82'),klee:F('2f3d20 3f5029 50632f 62763a 75894a 899b5d 9fae76 b7c293'),korn:F('45472c 60613e 807f55 a19c6f beb68b d6cea8 e9e3c7 f8f5e4'),pfad:F('2c1e14 3f2d1f 543e2c 69503b 7e644c 93795f a88f74 bea68c'),gras:F('22340f 30481a 405d22 52722c 668738 7c9b48 96b05e'),
  fern:['7d9fae','5f8792','4b7472'],huegel:['aea986 beb898 cec8aa ddd8bf','5c8246 6b9252 7aa15f 8aae6e','8a7458 9a8468 aa9579 baa68b'],baum:['pappel','eiche','pappel2']},
 trocken:{grund:F('4a2617 5f3320 77432c 8c553a a06849 b37c5b c69370 d8ac8b'),klee:F('5a4a26 6f5d33 847142 988452 ab9763 bda977 cebb8d ded0a8'),korn:F('7a6c4e 93845f ab9c75 c1b48d d5caa7 e5ddc1 f1ecd8 fbf9ee'),pfad:F('482819 5f3623 77472f 8c5a3e a06e50 b38464 c59b7a d6b293'),gras:F('62491f 7c602b 957738 ad8d48 c3a45b d5ba70 e6d08d'),
  fern:['c9a078','a97d59','8a6b4a'],huegel:['cfc4a0 dcd3b4 e6dfc6 f0ebd8','8d8446 9e9455 aea465 beb477','b07650 c08862 cf9a75 ddae8b'],baum:['zypresse','akazie','zypresse2']},
 kalt:{grund:F('29231f 3a322c 4c433b 5f554b 73685c 877c70 9c9286 b3aa9f'),klee:F('2f3b36 3e4b45 4e5c55 5f6e66 728178 87958c 9daaa1 b5c0b8'),korn:F('44463d 5e6054 7c7b6a 9a9784 b5b19b ccc8b3 dfdccb f2efe4'),pfad:F('241b17 342923 463931 594a40 6d5c51 827064 988679 b09f92'),gras:F('36443a 47574b 5a6a5c 6d7d6e 819182 97a596 afbaad'),
  fern:['a3b2c4','8595a9','64748a'],huegel:['a5aea9 b5bdb8 c5ccc7 d6dbd8','8a9a92 9aa9a1 abb8b1 bcc7c1','8b8078 9b9189 aba29b bcb5af'],baum:['tanne','tanne2','tanne']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'tisch',x:w===4?j(530,8):j(440,12),y:j(596,8),r:52,mb:330,mh:300},
  {typ:'bett',x:w===4?j(530,6):j(462,8),y:w===3?j(1010,6):j(1062,8),r:50,mb:310,mh:260},
  {typ:'scheuche',x:j(1238,8),y:j(538,6),r:34,mb:270,mh:330},
  {typ:'ofen',x:j(690,4),y:j(1036,4),r:42,mb:240,mh:250},
  {typ:'trog',x:j(322,10),y:j(922,8),r:46,mb:310,mh:230},
  {typ:'denkmal',x:j(1716,18),y:j(930,10),r:36,mb:240,mh:290},
  {typ:'weiser',x:j(1800,8),y:j(1090,12),r:30,mb:280,mh:320}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Feldrand und außerhalb der Kampffläche
 var D=[{typ:'scheune',x:176,y:374,mb:450,mh:450},{typ:'liste',x:476,y:370,mb:260,mh:390},{typ:'darre',x:738,y:376,mb:330,mh:480},{typ:'sudhaus',x:TOR,y:376,mb:540,mh:470},{typ:'haus',x:1534,y:374,mb:400,mh:400},{typ:'krugberg',x:1864,y:376,mb:390,mh:380}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?660:680)+z()*40,n=0;y<(w===3?1180:1370);y+=130+z()*60,n++){var t=z();D.push({typ:n%2?(t<.55?'fassalt':'stein'):'baum',art:AR[(n+i*2+(t*3|0))%AR.length],x:round(n%2?(i?1950+z()*80:50+z()*80):i?2050+z()*50:z()*46-20),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
var TOR=1118;
function fuss(x){return 344+6*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*12}
// Arbeitsweg, Bierbach (vom Bottich bis zum unteren Rand) und die Heimkehr des Bauern
var WEG=[[738,370],[752,450],[830,560],[800,700],[790,880],[850,1010],[900,1120],[1010,1180]],WEG2=[[TOR,370],[1040,450],[900,540],[820,620]],BACH=[[1120,376],[1150,440],[1300,430],[1350,500],[1330,620],[1470,700],[1570,800],[1540,920],[1536,1080],[1500,1200],[1540,1320],[1500,1460]],BP,HEIM=[[540,640],[650,712],[790,690],[950,740],[1130,850],[1320,770],[1480,880],[1650,790],[1780,680],[1890,596]];
var MULDE=[[330,1322,78,26],[1880,1300,84,28],[150,776,62,22],[1900,588,74,24]];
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

function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});}
// Drei Hügel voller Felder: reif, Stoppel, Brache; Ackerfurchen folgen dem Hang, dazwischen Hecken, auf den Stoppeln winzige Garben
function felder(b){var x,y,s=S.s,W=FA.huegel.map(F);
 [0,1,2].forEach(function(i){var t=new Float32Array(B0),br=[150,210,300][i];for(x=0;x<B0;x++)t[x]=[178,220,268][i]+sin(x/[230,310,250][i]+s%7+i*2)*[20,17,12][i]+(rau(x/90,i,s+20)-.5)*16;
  for(x=0;x<B0;x++)for(y=max(0,t[x]|0);y<362;y++){var d=y-t[x],q=(x+d*(i&1?1.5:-1.3)+(rau(x/60,y/30,s+21)-.5)*24)/br+7,f=floor(q),g=q-f,a=hs(f,i,s+23),art=a<.5?0:a<.8?1:2,ri=(d+(x-B0/2)*(hs(f,i,s+24)-.5)*.1+sin(x/19+i)*x/B0*x/B0*7+400)/(4+i*2.4),v=.66-d/(110+i*40)+(rau(x/(22+i*8),y/6,s+22+i)-.5)*.3+(ri%1<.36?-.17:.05)+zf(x>>1,y>>1,s+26)*.14+(d<3?.2:0)+(hs(f,i,s+25)-.5)*.16;
   if(g<.02+i*.004){P(x,y,T(TR?E.laubB:KT?E.tanne:E.laubA,.42+zf(x>>1,y>>1,4)*.4,x,y));continue}P(x,y,T(W[art],v,x,y));if(KT&&rau(x/40,y/9,s+27)>.56)P(x,y,E.schnee[3+(ri%1>.4?1:0)])}
  // Hecken und Bäume auf der Kuppe
  if(i<2)for(var j=0;j<46;j++){x=hs(j,i,s+30)*B0;if(rau(x/140,i,s+31)<.52)continue;var g=(5+hs(j,i,s+32)*8)*(1+i*.6);oval(x,t[min(B0-1,x|0)]-g*.5,g*1.5,g,function(a,c,u,w,e){if(e>.7&&hs(a>>1,c>>1,j)<.4)return;P(a,c,T(TR?E.laubB:KT?E.tanne:E.laubA,.5+i*-.08-u*.2-w*.3+zf(a>>1,c>>1,j)*.3,a,c))})}
  for(j=0;j<70;j++){x=hs(j,i,s+33)*B0|0;y=t[x]+8+hs(j,i,s+34)*50;var q=floor((x+(y-t[x])*(i&1?1.5:-1.3))/br+7);if(hs(q,i,s+23)<.5||hs(q,i,s+23)>.8)continue;for(var c=0;c<5+i*3;c++)for(var a=-c*.45;a<=c*.45;a++)P(x+a,y-5-i*3+c,FA.korn[a<0?7:5])}})}
var BAUM={};
function baumbild(art,b){var k=art+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){var v=/2$/.test(art)?17:3;BAEUME[art.replace('2','')](v)},{schnee:art==='eiche'?(b.schnee?5:0):b.schnee?7:KT?4:0})}
function reihe(g,b){var A=FA.baum;[[26,316,0],[330,300,1],[596,306,2],[880,300,0],[1392,302,2],[1690,304,1],[2050,318,0]].forEach(function(p){if(S.w===1&&p[1]<302)return;var B=baumbild(A[(p[2]+S.s)%A.length],b),q=.62+hs(p[0],S.s,4)*.2;g.save();g.translate(round(p[0]+zf(p[0],S.s,3)*30),p[1]);g.scale(q,q);H.schatten(g,B,0,0,null,.2);g.drawImage(B.c,-B.ax,-B.ay);g.restore()});zaun(g,b)}
// Zaun: links lotrecht, nach rechts immer betrunkener, am Ende ein Looping
function zaunY(x){var q=x/B0;return -30-q*q*30*sin(x/36)}
function zaun(g,b){for(var t=0;t<4;t++)(function(x0){var B=H.zeichnung(540,130,10,112,function(){for(var x=x0-x0%26;x<x0+530;x+=26){var q=x/B0,y=zaunY(x)+30,n=zf(x,S.s,5)*q*26;br(x-x0,y+8,x-x0+n,y-46,7,HF.holz,.5+zf(x,1,2)*.14,x%97,{spitz:5})}for(var j=0;j<2;j++)for(x=x0;x<x0+526;x+=9)br(x-x0,zaunY(x)+j*17-6,x-x0+9.6,zaunY(x+9)+j*17-6,5,HF.brett,.6-j*.06,x%89)},{umriss:1,schnee:b.schnee?4:0});g.drawImage(B.c,x0-10,356-112)})(t*520)}

// ── Boden ──
var MAT,MB=[1092,806,350,118];
function reiheY(x){var q=x/B0;return x*.03+q*q*30*sin(x/36)+5*sin(x/300+S.s%5)}
// wo die Gerste noch steht (> 0): Ränder, vorn und rund um die Schlafmulden
function gerste(x,y){var r=min(x,B0-x),v=max(108-r+(rau(y/90,x<1040?1:2,S.s+3)-.5)*150,y-1366+(rau(x/130,3,S.s+3)-.5)*60);MULDE.forEach(function(p){v=max(v,(1-hypot((x-p[0])/(p[2]*2.1),(y-p[1])/(p[3]*2.7)))*90)});
 [[1010,1330,170,44],[230,480,110,44]].forEach(function(p,i){v=max(v,(1-hypot((x-p[0]-zf(i,S.s,8)*60)/p[2],(y-p[1])/p[3]))*60)});return v+(rau(x/46,y/26,S.s+4)-.5)*34}
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,L=S.L;BP=[];kurve(BACH,function(x,y){BP.push([x,y])},70);for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=max(44-strecke(WEG,x,y),36-strecke(WEG2,x,y))+rau(x/70,y/60,s+1)*36;function um(q,r,a,c){pf=max(pf,r-hypot((x-q.x)*a,(y-q.y)*c)+rau(x/40,y/30,s+2)*20)}
  um(L[0],70,.62,1.4);um(L[1],50,.5,1.4);um(L[3],52,.6,1.3);um(L[4],50,.5,1.3);um(L[5],34,.6,1.4);um({x:850,y:1062},80,.46,1.05);um({x:200,y:392},66,.36,1.5);um({x:TOR,y:392},84,.3,1.4);um({x:1534,y:394},60,.36,1.5);um({x:1864,y:392},60,.32,1.5);if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);var mi=min(1,hypot((x-1040)/760,(y-800)/360)),ba=10+rau(x/80,y/80,s+17)*13-strecke(BP,x,y);[[1200,440,90,24],[1528,1210,82,46],[1100,396,150,26]].forEach(function(p){ba=max(ba,(1-hypot((x-p[0])/p[2],(y-p[1])/p[3]))*22)});
  fe[1][o]=max(-60,min(60,gerste(x,y)-max(0,pf+16)*1.6-max(0,ba+30)*1.2));                                               // stehende Gerste
  fe[2][o]=rau(x/170,y/90,s+5)*.6+rau(x/50,y/30,s+6)*.4;                                                                // blanke Erde
  var u=abs(x-MB[0])/MB[2],v=abs(y-MB[1])/MB[3];fe[3][o]=max(-60,(1-pow(pow(u,5)+pow(v,5),.2))*110+(rau(x/44,y/30,s+7)-.5)*26);   // Mälzboden
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.1+(1-mi)*.04-max(0,mi-.95)*.2;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;fe[7][o]=max(-60,ba+(rau(x/34,y/24,s+16)-.5)*16)}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0),RY=new Float32Array(B0);for(x=0;x<B0;x++){F0[x]=fuss(x);RY[x]=reiheY(x)}MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,zr=floor(y/23);
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.klee,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76,fu=((y-RY[x])/22+99)%1,bi=z[7]+fr*9;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*24?E.schlamm:E.wasser;v=.34+(na<16?.2:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.8}
   else if(bi>0){m=5;if(bi<3&&a2>.4){r=KT?E.schnee:E.schaum;v=.6+(a1-.5)*.5+(bi<1?-.2:0)}else{r=E.bier;v=.42+min(.2,(bi-3)*.016)+(a2-.5)*.26+(sin(y*.5+x*.09+a2*5)>.88?.26:0)-(bi<5?.2:0)}}
   else if(z[1]+fr*14>0){m=2;r=FA.korn;v=.03+l3*.2+(a1-.5)*.12}
   else if(z[3]+fr*20>0){var f=z[2]+fr*.22,fx=x+(zr%2?21:0)+3*sin(y/40),fk=floor(fx/42),fl=fx-fk*42,fz=y-zr*23;if(f<.53&&z[3]>9+a2*22){m=8;r=E.malz;v=.6+l1*.24+l2*.3+(a3-.5)*.1+(sin((y+9*sin(x/58)+x*.02)/2.1)>.3?.07:-.07)+(f>.5?.08:0)}
    else{m=3;r=E.ziegel;v=.5+zf(fk,zr,s+18)*.24+l1*.1+(a3-.5)*.09+(fz<2||fl<2?.1:0);if(fz>20||fl>39)v=.1+(a1-.5)*.1;if(hs(fk,zr,s+19)<.05){r=FA.grund;v=.4+l1*.3}}}
   else if(z[0]+fr*30>0){m=1;r=FA.pfad;v=.52+l1*.3+l2*.5+(a3-.5)*.1}
   else{if(fu<.27+(a2-.5)*.24||z[2]+fr*.3>.7){m=4;r=FA.grund;v=.56}else v=.5;v+=(fu>.9?-.07:fu>.3&&fu<.42?.06:0)+l1*.26+l2*.26+l3*.2+(a3-.5)*.12}
   if(schnee&&m!==5&&m!==2&&z[6]+fr*.24+(fu<.34?.05:-.03)>(m===1?.66:m===8||m===3?.6:.48)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(KT&&!schnee&&(!m||m===4)&&z[6]+fr*.3+(fu<.34?.1:0)>.66){if(hs(x>>1,y>>1,9)<.55){r=E.schnee;v=.24+l2*.4+l1*.3}}      // Reif in den Furchen
   if((z[5]>-26||z[7]>-7)&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.16;else if(m===6)v+=.1;else if(m===1)v-=.08;else if(n===8&&m===3)v-=.14;else if(m===8)v+=.1}}
   var df=y-F0[x];if(df<34)v-=.2*(1-df/34);v+=z[4];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Ein Gerstenhalm: Stängel, die Ähre nickt zur Seite, lange Grannen fächern auf; n = Neigung im Wind
function halm(p,x,y,h,n,r,hell){var a,e,s=n<0?-1:1,X=x;function c(v){return r[max(0,min(7,v+hell|0))]}for(a=0;a<h;a++){X=x+n*a*a/h*.5;p(X,y-a,c(.6+a/h*2.2))}for(e=0;e<11;e++){var u=X+s*e*.9,w=y-h+e*e*.055-e*.1;p(u,w,c(e&1?6:5));p(u,w+1,c(e&1?4:5));p(u,w+2,c(1));if(e>1&&e%3===2)for(a=2;a<12;a++)p(u+s*a,w-a*(.5-e*.07),c(a>5?7:5))}}
function liegend(x,y,a,n,c){for(var j=0;j<n;j++){P(x+cos(a)*j,y+sin(a)*j*.6,c);if(j&1)ton(x+cos(a)*j,y+sin(a)*j*.6+1,.76)}}
function heimweg(f){kurve(HEIM,function(x,y,i,t){var a=t*TAU*6.5,r=12+t*62;f(x+r*sin(a),y+r*.45*(cos(a)-1)+r*.2)},2600)}
function mulde(x,y,k){var p=MULDE[k];return hypot((x-p[0])/p[2],(y-p[1])/p[3])}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,n,a,s=S.s,schnee=b.schnee,r;
 // Stoppeln: silberne Stummel in Reihen, die nach rechts Wellen schlagen
 for(j=-4;j<56;j++)for(x=hs(j+9,s,62)*9;x<B0;x+=4+z()*6){y=j*22+320+reiheY(x)+3+z()*4;m=mat(x,y);if(m!==0&&m!==4&&!(m===6&&z()<.5)||z()<.2)continue;n=4+z()*4|0;for(a=0;a<n;a++)P(x+(a>2&&z()<.4?1:0),y-a,FA.korn[min(7,2+a)]);ton(x+1,y,.7);ton(x+2,y+1,.76)}
 // Klee: dreiteilige Blättchen und weiße Köpfe
 for(i=0;i<5200;i++){x=z()*B0;y=356+z()*1080;if(mat(x,y)!==0)continue;var c=FA.klee[4+(z()*4|0)];P(x,y,c);P(x+2,y,c);P(x+1,y-1,c);P(x+1,y+1,FA.klee[1]);if(GN&&i%17===0){P(x+1,y-3,E.weiss[4]);P(x+2,y-3,E.weiss[3]);P(x+1,y-4,E.weiss[5]);P(x+1,y-2,E.weiss[1])}}
 // verstreutes Malz rund um den Boden, lose Halme
 for(i=0;i<3600;i++){a=z()*TAU;n=.9+z()*z()*.5;x=MB[0]+cos(a)*n*MB[2]*1.05;y=MB[1]+sin(a)*n*MB[3]*1.15;m=mat(x,y);if(m>4&&m!==6)continue;P(x,y,E.malz[4+i%4]);if(i%3===0)P(x+1,y,E.malz[5]);if(i%4===0)ton(x,y+1,.75)}
 for(i=0;i<1300;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m>4&&m!==6||m===2||m===6&&i%3||m===3&&i%3)continue;liegend(x,y,z()*3.1,4+z()*8,FA.korn[4+i%4])}
 [[176,390,170,18,300],[S.L[3].x,S.L[3].y+6,70,18,130],[846,1062,86,26,170]].forEach(function(p){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z())*(1+z()*.4);x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];if(mat(x,y)>4&&mat(x,y)!==6)continue;liegend(x,y,z()*3,4+z()*7,C.stroh[3+(i%4)])}});
 // Randsteine des Mälzbodens
 for(i=0;i<120;i++){a=i/120*TAU;var ca=cos(a),sa=sin(a),q=pow(pow(abs(ca),5)+pow(abs(sa),5),-.2);x=MB[0]+ca*q*MB[2]*1.0;y=MB[1]+sa*q*MB[3]*1.03;m=mat(x,y);if(m===5||hs(i,s,63)<.22)continue;kiesel(x,y,5+hs(i,s,61)*2.6,E.ziegel,i)}
 for(i=0;i<150;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3,C.stein,i)}
 // Schaumkronen auf dem Bach, sie sammeln sich in den Kurven
 kurve(BACH,function(x,y,i){if(i%5)return;x+=zf(i,s,64)*26;y+=zf(i,s,65)*20;if(mat(x,y)!==5||rau(i/60,3,s)<.45||S.w>1&&S.R.nass(x,y)>-24)return;r=1.5+hs(i,s,66)*3.4;oval(x,y,r*1.3,r,function(e,f,u,v,q){P(e,f,q>.75&&v>0?E.schaum[1]:T(E.schaum,.8-u*.2-v*.3,e,f))})},2400);
 // Radspuren vom Fasswagen zum Karren
 for(j=0;j<2;j++)kurve([[1030+j*56,392],[960+j*50,480],[880+j*40,600],[760+j*34,900],[830+j*34,1100]],function(x,y,i){m=mat(x,y);if(m===9||m===5||m===8||m===3||rau(i/30,j,s)<.25)return;for(a=-2;a<=2;a++)ton(x+a,y,a<0?.8:a<2?.86:1.08)},900);
 // Schlafmulden, dazu die Schneise hinein: platt gedrückte Gerste, zur Seite gekämmt
 function platt(x,y,v){m=mat(x,y);if(m!==2)return;P(x,y,T(FA.korn,v,x,y));MAT[(y|0)*B0+(x|0)]=7}
 MULDE.forEach(function(p,k){oval(p[0],p[1],p[2]*1.2,p[3]*1.3,function(x,y){var q=mulde(x,y,k)+(rau(x/14,y/9,s+67)-.5)*.3;if(q>1)return;platt(x,y,.62+(rau((x+y*.6)/9+40,(y-x*.12)/1.7+40,s+68)-.5)*.6-(q>.8&&y<p[1]?.22:0)+(q>.8&&y>p[1]?.12:0)-(q<.5?.06:0))})});
 kurve([[560,1120],[500,1180],[420,1200],[440,1260],[330,1320]],function(x,y,i){for(a=-7;a<8;a++)platt(x+a,y+a*.3,.5+zf(i>>1,a>>1,9)*.4)},700);kurve([[1600,1170],[1680,1210],[1740,1180],[1780,1260],[1880,1300]],function(x,y,i){for(a=-7;a<8;a++)platt(x+a,y+a*.3,.5+zf(i>>1,a>>1,9)*.4)},700);
 // Heimweg des Bauern: Schleifen, die immer größer werden. Über das Malz läuft er dunkel, dahinter klebt Malz an den Sohlen
 var l=null,cc=0;heimweg(function(x,y){if(l&&hypot(x-l[0],(y-l[1])*1.3)<15)return;if(l){m=mat(x,y);var dx=x-l[0],dy=y-l[1],d=hypot(dx,dy)||1,sg=cc&1?1:-1;dx/=d;dy/=d;var X=x-dy*5*sg,Y=y+dx*4*sg;if(m===7||m===2)platt(X,Y,.3);else if(m!==5&&m!==9){var tf=m===8||m===3?1:.76;oval(X,Y,4+abs(dx)*2.4,3.2+abs(dy)*2,function(e,f,u,v){ton(e,f,(v<-.2?.62:.72)*tf)});oval(X-dx*7,Y-dy*6,2.6,2.2,function(e,f){ton(e,f,.68*tf)});ton(X,Y+4,1.16)}cc++}l=[x,y]});
 // hier lag er kurz: ganzer Abdruck im Malz, mit Hut daneben im Kleinkram
 [[1000,762,17,7],[1024,764,11,8],[1046,760,8,7]].forEach(function(p){oval(p[0],p[1],p[2],p[3],function(x,y,u,v){if(mat(x,y)===8||mat(x,y)===3)ton(x,y,v<-.3?.7:.82)})});
 // Kreidestrich der Nüchternprobe. Der Prüfer hatte schon
 for(i=0;i<900;i++){x=700+i*.36;y=1262+sin(i/60)*i*.016+zf(i>>1,3,s)*2;if(mat(x,y)>6||mat(x,y)===5||hs(i>>2,s,69)<.12)continue;P(x,y,E.kreide[3]);P(x,y+1,E.kreide[2]);P(x,y+2,E.kreide[1])}
 // Stehende Gerste, Reihe für Reihe von hinten nach vorn; Silberwellen vom Wind
 for(y=352;y<Z0+18;y+=7)for(x=z()*7;x<B0;x+=7.4){var X=x+(z()-.5)*5,Y=y+(z()-.5)*5;if(mat(X,min(Z0-1,Y))!==2)continue;var w=rau(X/150+60+Y/90,Y/44,s+67),rand=mat(X,min(Z0-1,Y+7))!==2;n=(w-.2)*1.5;halm(P,X,Y,16+z()*12,n,FA.korn,(w-.5)*3.6+(z()-.5)*1.6-(rand?.2:0));if(rand){ton(X,Y+1,.62);ton(X+1,Y+2,.7)}
  if(schnee&&z()<.3){P(X+n*5,Y-21,E.schnee[5]);P(X+1+n*5,Y-21,E.schnee[4])}}
 // Gras nur in Ritzen und am Hausfuß
 for(i=0;i<1100;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m>1&&m!==4||y>420&&i%3)continue;n=3+z()*3|0;var h=4+z()*7;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(C.stein,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
function heu(x,y,a,c,k,n){for(var i=0;i<(n||a*c/5);i++){var u=(hs(i,1,k)-.5)*2,v=(hs(i,2,k)-.5)*2;if(u*u+v*v>1)continue;var w=zf(i,3,k)*2.4,l=5+hs(i,4,k)*8,X=x+u*a,Y=y+v*c;for(var j=0;j<l;j++)pu(X+cos(w)*j,Y+sin(w)*j,T(C.stroh,.56-u*.16-v*.24+zf(i,5,k)*.42,X+300,Y+400))}}
function fetzen(x,y,r){for(var j=0;j<24;j++)for(var i=0;i<14;i++)if(j<18+hs(i>>1,1,4)*7)pu(x+i,y+j,r[j<2?4:3-(i%6>3?1:0)])}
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
// Pappel oder Zypresse: hohe schlanke Säule, oben spitz
function saeule(k,r,f){var h=330+hs(k,1,1)*60,B=[],i,n=11;stamm(h*.5,10,E.eiche,k,0);for(i=0;i<n;i++){var q=i/(n-1),w=(18+30*sin(pow(1-q,.8)*2.7))*f;B.push([zf(k,i,2)*12*f,-40-q*(h-60),w,h/n*.95]);if(i<n-2)B.push([zf(k,i,3)*34*f,-56-q*(h-70),w*.7,h/n*.7])}krone(B,r,k+3,.52)}
var BAEUME={
 pappel:function(k){saeule(k,GN?E.laubA:E.laubB,1)},zypresse:function(k){saeule(k,E.zyp,.72)},
 eiche:function(k){var r=E.eiche,l=k>9?E.laubB:E.laubA,h=130+hs(k,1,1)*30,bi=zf(k,2,1)*30,i,B=[],Q=[],t=-h-96;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*42+hs(k,i,4)*20,t+30-sin(i/5*3.14)*44+hs(k,i,5)*18,46,38]);for(i=0;i<8;i++){var a=i*2.4+k;Q.push([bi+cos(a)*(40+hs(k,i,6)*52),t+sin(a)*(26+hs(k,i,7)*26)-8,36+hs(k,i,8)*14,28+hs(k,i,9)*12])}
  krone(B,l,k,.4);stamm(h,29,r,k,bi,GN);ast(bi-8,-h+26,bi-82,-h-64,16,r,k);ast(bi+8,-h+20,bi+78,-h-72,15,r,k+1);ast(bi,-h+10,bi+8,-h-90,16,r,k+2);Q.sort(function(p,q){return p[1]-q[1]});krone(Q,l,k+20,.6)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.eiche,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 akazie:function(k){var h=170+hs(k,1,1)*50,r=E.eiche,i,B=[];stamm(h*.6,13,r,k,8);ast(5,-h*.52,-66,-h-14,10,r,k);ast(6,-h*.55,70,-h-24,10,r,k+1);ast(8,-h*.5,4,-h-30,9,r,k+2);ast(-30,-h*.76,-104,-h-4,6,r,k+3);ast(40,-h*.78,112,-h-12,6,r,k+4);for(i=0;i<9;i++)B.push([(i-4)*31+hs(k,i,2)*12,-h-22-sin(i/8*3.14)*26+hs(k,i,3)*14,34,14+hs(k,i,4)*5]);krone(B,E.laubB,k,.5);B=[];for(i=0;i<6;i++)B.push([(i-2.5)*38+hs(k,i,5)*14,-h-42-sin(i/5*3.14)*18,32,12]);krone(B,E.laubB,k+5,.64)}};

// ── Bier und alles, wo es hineingeht ──
// Fass liegend von vorn; o.auf offen, o.hahn Zapfhahn
function fassL(x,y,r,k,o){o=o||{};for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var d=hypot(X,Y);if(d>r+.3)continue;var q=floor((X+r)/(r*.3)),v=.56+zf(q,k,1)*.18-X/r*.14-Y/r*.18+ro(X/2+k,Y/12,k)*.24-((X+r)%(r*.3)<1?.22:0);pu(x+X,y+Y,d>r-2.6?T(EI,.6-X/r*.22-Y/r*.3,X+90,Y+90):d>r-5?T(HO,.24-Y/r*.16,X+90,Y+90):o.auf?T(DK,.16+Y/r*.2,X+90,Y+90):T(HO,v,X+90,Y+90))}
 if(o.hahn){ka(x-2,y+r*.45,5,5,C.bronze[4]);ka(x-1,y+r*.45+4,3,5,C.bronze[3]);ka(x-3,y+r*.45-3,7,3,C.bronze[6])}}
// Fass oder Bottich stehend: w halbe Breite, u = Zuwachs nach oben (Bottich), sonst Bauch
function fassS(x,y,w,h,k,u,o){for(var j=0;j<h;j++){var t=j/h,W=u?w*(1+t*u):w*(.84+.16*sin(t*3.14));for(var i=-W;i<=W;i++){var p=i/W,g=t+p*p*(u?.05:.06),a=Math.asin(max(-1,min(1,p)))*(u?7:4)+90,q=floor(a),re=[.06,.33,.66,.9].some(function(c){return g>c&&g<c+(u?.045:.07)}),v=.6-p*.28-(p>.75?.12:0);pu(x+i,y-j-(1-p*p)*-w*.1,re?T(EI,v+.02,i+200,j+200):T(HO,v+zf(q,k,1)*.18+ro(i/2,j/18,k)*.24-(a-q<.1?.2:0),i+200,j+200))}}
 var top=u?w*(1+u):w*.84;kl(x,y-h+w*.05,top,w*.17,HO,{v:.36,rau:0});kl(x,y-h+w*.05,top-3,w*.17-2,o||DK,{v:o?.6:.25,rau:0})}
function schaum(x,y,a,c,k,n){for(var i=0;i<n;i++){var u=(hs(i,1,k)-.5)*2,v=(hs(i,2,k)-.5)*2,r=2.4+hs(i,3,k)*4.4;kl(x+u*a,y+v*c-(1-u*u)*c*.8,r*1.2,r,E.schaum,{v:.86-v*.1,rau:.05,k:i})}}
// Tonkrug mit Henkel und Schaum: g Größe, v 0 leer, 1 voll; liegt er, läuft er aus
function krug(x,y,g,v,k){var h=12*g,w=4.6*g;for(var a=0;a<TAU;a+=.12)ka(x+w+1+cos(a)*3*g,y-h*.52+sin(a)*3.6*g,2,2,E.ton[a>3?5:2]);for(var j=0;j<h;j++){var W=w*(1+.12*sin(j/h*3));for(var i=-W;i<=W;i++)pu(x+i,y-j,T(E.ton,.6-i/W*.26+(j>h-3||j<2?-.14:0)+(abs(j-h*.45)<1?.2:0),i+60+k,j+60))}if(v)schaum(x,y-h,w*.9,1.6*g,k,round(6+g*3));else kl(x,y-h+1,w-1,1.4*g,DK,{v:.3,rau:0})}
function krugL(x,y,g,s){kl(x,y-5*g,8*g,5*g,E.ton,{v:.6,rau:.03});kl(x+s*7*g,y-5*g,2.6*g,4.6*g,E.ton,{v:.74,rau:0});kl(x+s*7.4*g,y-5*g,1.6*g,3.4*g,DK,{v:.2,rau:0});for(var a=0;a<TAU;a+=.2)ka(x-s+cos(a)*3*g,y-10*g+sin(a)*3*g,2,2,E.ton[4])}
function stiefel(x,y,s,k){ka(x-4,y-17,9,14,LE[3]);ka(x-4,y-17,3,14,LE[4]);ka(x-4,y-17,9,2,LE[6]||LE[5]);kl(x+s*3,y-3,8,4,LE,{v:.45,rau:0,k:k});ka(x-4+(s<0?-5:0),y,15,1,LE[0])}
function sack(x,y,g,k,o){o=o||{};var h=30*g,i,j;for(j=0;j<h;j++){var t=j/h,w=g*(t<.86?10+5*sin(pow(t/.86,.75)*3):9-(t-.86)*30)+zf(j>>2,k,2);for(i=-w;i<=w;i++){var u=i/w;pu(x+i+(o.n||0)*j,y-j,T(o.r||E.sack,.6-u*.26-(u>.7?.12:0)+(t<.12?-.18:0)+ro(i/5,j/9,k)*.34+((i+j|0)&1?.03:-.03),i+60,j+60))}}
 // Stempel: eine blaue Ähre
 var X=x+(o.n||0)*h*.4;for(j=0;j<11*g;j++){pu(X,y-6*g-j,E.blau[1]);if(j>3*g&&j%2)[-1,1].forEach(function(s){pu(X+s*2,y-7*g-j,E.blau[2]);pu(X+s*3,y-8*g-j,E.blau[2])})}
 X=x+(o.n||0)*h;if(o.auf){kl(X,y-h+2,8*g,3.4*g,E.sack,{v:.3,rau:0});kl(X,y-h,7*g,3*g,E.malz,{v:.7,rau:.2})}else{for(i=-6*g;i<=6*g;i++)for(j=0;j<6*g-abs(i)*.3;j++)pu(X+i,y-h-j,T(E.sack,.66-i*.03-(i&2?.14:0),i+40,j));ka(X-5*g,y-h,10*g,2,E.blau[2])}}
function garbe(x,y,g,k){for(var i=0;i<26*g;i++){var u=hs(i,1,k)*2-1;halm(pu,x+u*7*g,y-hs(i,2,k)*3,(26+hs(i,3,k)*12)*g,u*.9,FA.korn,zf(i,4,k)*2.4-u*.8)}for(i=-9*g;i<=9*g;i++)for(var a=0;a<4*g;a++)pu(x+i,y-13*g-a,E.blau[(i+a*2+90|0)%4<2?2:1])}
function kerze(x,y){ka(x,y-8,4,8,KN[5]);ka(x+3,y-8,1,8,KN[3]);ka(x+1,y-12,2,4,E.gelb[3]);pu(x+1,y-13,E.gelb[4])}
function leiter(ax,ay,bx,by,w,f){br(ax,ay,bx,by,5,HO,.64,1,RU);br(ax+w,ay,bx+w,by,5,HO,.56,2,RU);var n=floor(hypot(bx-ax,by-ay)/14);for(var i=1;i<n;i++)if(f.indexOf(i)<0)br(ax+(bx-ax)*i/n-2,ay+(by-ay)*i/n,ax+(bx-ax)*i/n+w+2,ay+(by-ay)*i/n+zf(i,3,4)*4,4,HO,.7,i+3)}
function pfeil(x,y,b,s,t,k,f){var e=x+s*b;br(x-s*10,y-f*10,e,y+f*b,17,BB,.7,k,{spitz:0,zack:2});for(var i=0;i<13;i++)br(e+s*i,y+f*(b+i)-9+i*.7,e+s*i,y+f*(b+i)+9-i*.7,1.4,BB,.66,i);H.wort(H.t(t),x+s*(b-10)/2+s*3,y+f*b/2-7,1,HO[0],s*f)}

// ── Große Dinge ──
var DING={
 // Die Scheune: nach dem Mittagessen gebaut. Nur das Lot hängt gerade, darum traut ihm keiner
 scheune:function(d){var i,x,y,f=HF,w=118,q=.2;function sx(x,y){return x-24-y*q}function bs(ax,ay,bx,by,b,r,v,k,o){br(sx(ax,ay),ay,sx(bx,by),by,b,r,v,k,o)}
  bs(w+26,4,w-4,-124,9,f.holz,.4,40,RU);br(174,6,sx(w,-116),-116,11,f.holz,.5,41,RU);
  for(i=0;i<12;i++)bs(-w+10+i*19.6,2,-w+10+i*19.6,-140-hs(i,1,d.k)*4,20,f.brett,.46+zf(i,2,d.k)*.18-(i>9?.07:0),d.k+i,{zack:3});
  for(y=-84;y<3;y++)for(x=-46;x<=28;x++)pu(sx(x,y),y,T(DK,.08+(y>-12?.22:0)+zf(x>>1,y>>1,3)*.2,x+200,y+90));heu(sx(-8,0),-6,34,10,4,110);
  [-46,28].forEach(function(p,i){bs(p,4,p,-88,9,f.holz,.58-i*.1,i+1,RU)});bs(-54,-88,38,-89,10,f.holz,.64,3,RU);
  bs(-w,6,-w,-142,15,f.holz,.58,d.k+20,RU);bs(w,6,w,-142,15,f.holz,.44,d.k+21,RU);bs(-w-8,-60,-52,-58,8,f.holz,.56,22,RU);bs(34,-58,w+8,-62,8,f.holz,.46,23,RU);
  // Luke oben, die Leiter steht daneben
  for(y=-134;y<-100;y++)for(x=52;x<88;x++)pu(sx(x,y),y,T(DK,.1+zf(x>>1,y>>1,3)*.2,x+200,y+90));bs(48,-100,92,-100,6,f.holz,.66,5,RU);
  H.dach(sx(0,-150),-232,326,100,f.dach,d.k,{oben:238,lage:15});br(sx(-124,-150),-226,sx(126,-150),-240,10,f.holz,.54,12,RU);
  leiter(-160,6,-116,-186,20,[3,4,9]);ta(sx(4,-150),-206,184,56,[[H.t('bau1'),2],[H.t('bau2'),2]],{k:d.k%40,schief:-.05});
  // Lot
  se(sx(66,-98),-98,sx(66,-98),-34,0,1);kl(sx(66,-98)+1,-30,4,7,EI,{v:.6,rau:0});ta(sx(66,-98)+2,-18,90,14,Z1('lot'),B2(5,.03));
  ta(-122,-52,60,27,Z1('leiter1','leiter2'),B2(4,-.06));ta(158,-34,82,28,Z1('stuetz1','stuetz2'),B2(6,.05));laterne(sx(-72,-104),-110,1)},
 // Strichliste: Montag ordentlich, danach Wissenschaft
 liste:function(d){var i,g,j,L=['tag1','tag2','tag3','tag4','tag5'];balken(-96,6,-93,-206,13,.54,d.k);balken(96,6,93,-206,13,.44,d.k+1);for(i=0;i<10;i++)br(-100,-32-i*15,100,-32-i*15,16,HO,.2+hs(i,1,d.k)*.08,d.k+i+2,{zack:2});
  ta(0,-226,190,50,[[H.t('liste1'),2],[H.t('liste2'),1]],{k:d.k%30,schief:-.01});
  L.forEach(function(t,r){var y=-160+r*27,m=r*r*.09;H.wort(H.t(t),-78,y-1,1,E.kreide[2],m*.06);for(g=0;g<[1,2,4,6,3][r];g++){var X=-54+g*23+zf(g,r,3)*m*7;for(i=0;i<4;i++){var n=zf(g*5+i,r,5)*m*6,o=zf(g*5+i,r,6)*m*5;for(j=0;j<13;j++)ka(X+i*4+n*j/13,y+o+j-3,2,1,E.kreide[3])}for(j=0;j<20;j++)pu(X-2+j,y+8-j*(.5-zf(g,r,7)*m*.6),E.kreide[3])}});
  // der letzte Strich rutscht vom Brett bis auf den Boden, dort liegt die Kreide
  for(i=0;i<150;i++){var t=i/150;ka(20+sin(t*9)*(3+t*5)+t*26,-46+t*t*50,2,2,E.kreide[3-(i&1)])}ka(52,2,9,3,E.kreide[3]);ta(-34,-26,92,15,Z1('liste3'),B2(7,.03));krugL(-78,6,1,1);krug(-56,4,1,0,3)},
 // Darre: runder Steinturm, Strohkegel, hölzerne Haube. Der Rauch ist ein bewegtes Teil
 darre:function(d,b){var i,r,x,y,f=HF;for(r=0;r<11;r++)for(i=-5;i<=5;i++){var a=(i+(r%2)*.5)/5.4;if(abs(a)>1.02)continue;var X=sin(a*1.5)*98,w=16*cos(a*1.4)+3;quader(X,-6-r*15-(1-cos(a*1.4))*9,w,8,d.k+r*13+i,.66-a*.16-(a>.4?(a-.4)*.5:0)-(a<-.75?.12:0)+zf(r,i,3)*.18)}
  // Feuerloch, Glut, Holz
  for(y=-50;y<2;y++)for(x=-27;x<=27;x++)if(y>-26||x*x+(y+26)*(y+26)<740){var e=hypot(x/26,(y+4)/22);pu(x-26,y,e<.8?E.gelb[max(0,min(4,(4.6-e*5+zf(x>>1,y>>1,4)*2)|0))]:e<1.05?C.rot[3]:DK[1])}for(i=0;i<9;i++){a=Math.PI*(i/8);quader(-26-cos(a)*34,-24-sin(a)*32,7,8,i+9,.66)}br(-52,-3,2,-6,7,C.rinde,.3,3,RU);
  for(i=0;i<9;i++){kl(44+(i%4)*14+(i>3?7:0)-(i>6?0:0),-7-(i>6?24:i>3?12:0),7,7,HO,{v:.6,rau:.1,k:i});pu(44+(i%4)*14+(i>3?7:0),-7-(i>6?24:i>3?12:0),HO[2])}
  // Luke mit Schaufel und Malzrutsche
  for(y=-120;y<-86;y++)for(x=20;x<52;x++)pu(x,y,T(DK,.14+zf(x>>1,y>>1,3)*.2,x+200,y+90));br(16,-122,56,-122,7,f.holz,.6,4,RU);br(14,-84,58,-84,8,f.holz,.64,5,RU);kl(36,-90,15,6,E.malz,{v:.7,rau:.2});br(24,-92,46,-118,3,HO,.7,6,RU);
  H.dach(0,-314,236,166,f.dach,d.k,{oben:40,lage:15});
  // Haube, vom Wind verdreht
  br(-20,-306,-14,-346,9,f.brett,.6,1);br(-10,-306,-4,-352,10,f.brett,.56,2);br(0,-306,6,-352,10,f.brett,.5,3);br(12,-306,16,-346,10,f.brett,.42,4);br(-24,-344,24,-356,8,f.holz,.62,5,RU);br(16,-340,46,-332,5,f.holz,.56,6,RU);kl(6,-330,7,7,DK,{v:.1,rau:0});
  ta(0,-196,176,46,[[H.t('darre1'),2],[H.t('darre2'),1]],{k:d.k%30,schief:.015});
  // eine Wurst hängt im Rauchfang, für nachher
  br(-84,-142,-44,-143,4,HO,.6,2,RU);for(i=0;i<3;i++){se(-76+i*13,-141,-76+i*13,-134,0,1);kl(-76+i*13,-125,4,9,C.rot,{v:.5,rau:0,k:i})}},
 // Sudhaus: der Bottich ist zu voll, wie alle hier
 sudhaus:function(d,b){var i,x,y,f=HF;for(y=-190;y<-34;y++)for(x=-206;x<=206;x++)pu(x,y,T(HO,.1+(y+190)/900+zf(x>>1,y>>1,3)*.08-(((x+206)%26)<2?.08:0),x+300,y+300));for(y=-34;y<2;y++)for(x=-206;x<=206;x++)pu(x,y,T(DK,.5+(y+34)/80+zf(x>>1,y>>1,3)*.2,x+300,y+90));
  // hinten Krüge am Haken: klein, groß, seiner
  br(74,-168,200,-168,6,HO,.5,1);[[90,1],[118,1.5],[166,3.1]].forEach(function(p,i){ka(p[0],-166,2,8,EI[4]);krug(p[0],-158+13*p[1],p[1],0,i)});ta(90,-138,30,12,Z1('mass1'),B2(2));ta(122,-134,36,12,Z1('mass2'),B2(3));ta(168,-112,40,12,Z1('mass3'),B2(4));
  // liegende Fässer auf dem Bock
  br(66,-6,206,-6,10,HO,.4,2,RU);fassL(98,-36,27,3,{hahn:1});fassL(162,-36,27,5,{hahn:1});ka(97,-10,3,8,E.bier[5]);krug(99,4,1.1,1,2);ta(98,-52,38,13,Z1('fass1'),B2(3));ta(162,-52,46,13,Z1('fass2'),B2(5,.05));
  // Bottich
  fassS(-56,2,84,112,d.k,.1,E.bier);schaum(-56,-116,86,9,7,64);for(i=0;i<5;i++){var X=[-138,-104,-70,-16,24][i],l=[70,36,96,50,22][i];for(y=0;y<l;y++){var w=(6+3*sin(y/9+i))*(1-y/l*.5);for(x=-w;x<=w;x++)pu(X+x+sin(y/14+i)*3,-112+y,T(E.schaum,.8-x/w*.2-(y>l-6?.2:0)+zf(x>>1,y>>1,i)*.2,x+90,y+90))}}
  schaum(-120,2,34,6,3,26);schaum(-40,4,60,5,5,34);
  // Sprungbrett und Stiefel: zuletzt wurde gebadet
  leiter(-196,4,-176,-150,18,[5]);br(-190,-152,-74,-156,7,BB,.7,3,{zack:2});br(-150,-150,-168,-116,5,HO,.5,4);stiefel(-104,-160,1,1);stiefel(-88,-160,1,2);
  [-208,-64+110,208].forEach(function(x,i){balken(x,8,x,-198,i===1?11:15,.56-i*.05,d.k+i)});
  ta(-52,-46,116,29,Z1('bad1','bad2'),B2(6,.02));
  H.dach(0,-296,498,112,f.dach,d.k,{oben:366,lage:15});br(-188,-296,188,-299,11,f.holz,.54,12,RU);laterne(-190,-182,1);laterne(190,-182,1);
  // das Hauptschild hängt an einer Seite schon tiefer
  ta(0,-278,304,80,[[H.t('zu1'),3],[H.t('zu2'),3]],{k:d.k%50,schief:.035})},
 // Wohnhaus: Er findet es meistens
 haus:function(d,b){var i,x,y,f=HF,w=140;for(y=-128;y<4;y++)for(x=-w;x<=w;x++){var v=.72-x/w*.09+(rau(x/16+40,y/12+40,d.k)-.5)*.24+(y<-112?-.24:0),e=rau(x/22+90,y/18+90,d.k+3)>.72;pu(x,y,e?T(E.lehm,.36+hs(x,y>>2,3)*.2,x+200,y+200):T(E.weiss,v,x+200,y+200))}
  for(i=0;i<9;i++)for(y=0;y<2;y++)quader(-132+i*33+y*12,-5-y*13,17,7,d.k+i+y*20,.52+zf(i,y,2)*.2);balken(-w,8,-w+2,-134,15,.56,d.k+1);balken(w,8,w-2,-134,15,.42,d.k+2);
  // gemalte Tür: mit Kohle an die Wand gezeichnet, drei Beulen in Nasenhöhe
  for(y=-92;y<2;y++)[-112,-62].forEach(function(q){pu(q+zf(y>>2,1,3)*2,y,DK[2]);pu(q+1+zf(y>>2,1,3)*2,y,DK[3])});for(x=-112;x<-60;x++){pu(x,-92+zf(x>>2,2,3)*2,DK[2]);pu(x,-91+zf(x>>2,2,3)*2,DK[3])}kl(-70,-44,3,3,DK,{v:.5,rau:0});[[-90,-70,1],[-83,-64,1.2],[-94,-58,.9]].forEach(function(q){kl(q[0],q[1],6*q[2],5*q[2],E.weiss,{v:.12,rau:.3});ka(q[0]-1,q[1],2,3,C.rot[2])});ta(-87,-38,74,15,Z1('tuer1'),B2(4,.04));
  // echte Tür, rund ums Schlüsselloch zerkratzt
  for(i=0;i<4;i++)br(4+i*13,3,4+i*13,-96,14,f.brett,.6-i*.05,i+11);br(-6,4,-6,-102,9,f.holz,.6,4);br(52,4,52,-102,9,f.holz,.48,5);br(-12,-103,58,-104,10,f.holz,.66,6);[-82,-20].forEach(function(q){br(0,q,46,q,6,EI,.46,7,{nagel:[6,36]})});ka(34,-52,7,11,C.bronze[4]);ka(36,-49,3,6,DK[0]);for(i=0;i<34;i++){var a=hs(i,1,9)*TAU,r=7+hs(i,2,9)*13,l=3+hs(i,3,9)*6,q=zf(i,4,9);for(x=0;x<l;x++)pu(36+cos(a)*r+x,-46+sin(a)*r+x*q,HO[8])}
  ka(12,-74,24,16,KN[6]);H.wort(H.t('zettel1'),24,-73,1,C.rot[2]);ta(24,-15,90,14,Z1('zettel2'),B2(3));
  // Fenster: jemand wartet mit dem Nudelholz
  ka(74,-96,48,38,DK[2]);br(68,-98,128,-98,6,f.holz,.6,7);br(68,-57,128,-57,8,f.holz,.66,8);br(98,-96,98,-60,4,f.holz,.5,9);kerze(82,-61);br(104,-64,120,-90,7,HO,.7,3,RU);br(101,-60,104,-64,3,HO,.6,4,RU);br(120,-90,123,-95,3,HO,.6,5,RU);ta(98,-44,78,28,Z1('frau1','frau2'),B2(7,.02));
  H.dach(0,-206,342,84,f.dach,d.k,{oben:246,lage:14});br(-124,-206,124,-208,9,f.holz,.5,12,RU);ta(0,-190,234,40,[[H.t('haus1'),2]],{k:d.k%30,schief:-.01});for(i=0;i<16;i++)br(-9-i*.0,-146,-9,-134,8,C.rot,.5,3);for(i=0;i<11;i++)ka(-20+i,-134+i,22-i*2,1,C.rot[3])},
 // Berg leerer Krüge: die Proben dieser Woche
 krugberg:function(d){var i,z=[];for(i=0;i<250;i++){var u=(hs(i,1,d.k)-.5)*2,h=pow(1-abs(u),.85)*176*hs(i,2,d.k);z.push([u*(158-h*.5),-h,i])}z.sort(function(p,q){return p[1]-q[1]});for(i=0;i<60;i++){u=(hs(i,6,d.k)-.5)*2;kl(u*132,-pow(1-abs(u),.85)*140*(i%7)/7-6,24,16,E.ton,{v:.16,k:i,rau:.3})}
  z.forEach(function(p){var g=1+hs(p[2],3,d.k)*.55,t=p[2]%5;if(t<2)krug(p[0],p[1]+4,g,0,p[2]);else krugL(p[0],p[1]+4,g,t<4?1:-1)});
  // Gipfel erstiegen
  br(0,-170,4,-246,4,HO,.66,1,RU);for(i=0;i<40;i++)ka(5+i,-244+i*.3+sin(i/5)*2,1,20-i*.36,C.rot[2+(i/4&1)]);krug(-3,-172,1.7,1,4);
  br(-96,4,-96,-54,6,HO,.5,2);ta(-84,-86,150,42,[[H.t('berg1'),2],[H.t('berg2'),1]],{k:d.k%30,schief:-.02});br(110,6,112,-26,5,HO,.5,3);ta(98,-44,128,28,Z1('berg3','berg4'),B2(6,.04))},
 // Verkostung: sieben Krüge, jeder schwerer zu treffen als der letzte
 tisch:function(d){var i;balken(-92,6,-90,-128,9,.5,8);balken(92,6,90,-128,9,.42,9);ta(0,-146,204,34,Z1('tisch1','tisch2'),{k:d.k%30,schief:.012});balken(-76,4,-72,-42,10,.4,1);balken(76,4,72,-42,10,.34,2);br(-70,-14,70,-15,7,HO,.3,3);
  for(i=0;i<3;i++)br(-92,-56+i*7,92,-56+i*7,8,HO,.7-i*.05,d.k+i,{zack:2,nagel:[14,168]});for(i=0;i<6;i++){krug(-76+i*25,-57+(i&1)*3,.9+i*.14,i>3?0:1,i);ka(-79+i*25,-45,7,8,KN[5]);H.wort(i<5?String([1,2,3,5,3][i]):'?',-75+i*25,-47,1,C.rot[1])}krugL(82,-54,1.3,1);for(i=0;i<34;i++)ka(92+sin(i/6)*2,-56+i*1.7,3,2,E.bier[4+(i&2)]);kl(94,5,16,4,E.bier,{v:.6,rau:.2});
  // Der Stuhl hat aufgegeben
  br(-118,2,-84,-3,6,HO,.6,5);br(-116,0,-126,-26,4,HO,.56,6);br(-104,0,-112,-24,4,HO,.5,7);br(-84,-2,-60,4,4,HO,.6,8);ta(4,-24,116,15,Z1('tisch3'),B2(5,-.02))},
 // Bis hierher kam er. Im Bett liegt der Krug, zugedeckt
 bett:function(d){var i;balken(-84,6,-84,-74,12,.56,1);balken(82,6,82,-42,12,.44,2);for(i=0;i<3;i++)br(-82,-44-i*13,-82,-56-i*13,10,HO,.6,i);br(-84,-24,82,-24,15,HF.brett,.56,d.k,{nagel:[12,150]});kl(-52,-42,28,9,E.weiss,{v:.66,rau:.08});
  for(i=-60;i<78;i++){var h=17+9*sin((i+30)/40)+3*sin(i/7);for(var j=0;j<h+16;j++)pu(i+4,-32-h+j+8,T(j<4?E.weiss:C.rot,.62-(j/h)*.2+sin(i/8+j/14)*.1+((i+200)%24<6&&j>4?.18:0)-(j>h+8?.2:0),i+90,j+90))}
  krug(-54,-38,2.2,1,3);for(i=-20;i<8;i++)for(j=0;j<13;j++)pu(-36+i,-40+j+abs(i)*.1,T(C.rot,.6-j*.02,i+90,j));
  br(-88,-74,-78,-120,5,HO,.6,3,RU);br(-78,-118,-62,-119,4,HO,.6,4,RU);laterne(-62,-114,1);ta(10,-16,138,29,Z1('bett1','bett2'),B2(d.k%20,-.015));stiefel(106,5,1,1);br(122,3,142,0,8,LE,.5,3);kl(-108,-6,11,8,E.ton,{v:.6,rau:0});kl(-108,-13,9,3,DK,{v:.2,rau:0})},
 // Vogelscheuche: Topfkopf, Hut, Krug zum Gruß. Die Krähen trinken mit und lassen anschreiben
 scheuche:function(d){var i,x,y;br(4,6,-10,-150,9,HF.holz,.5,1,RU);br(-60,-92,52,-134,7,HF.holz,.56,2,RU);for(y=0;y<72;y++){var w=20+y*.12+(y<8?-6+y*.7:0);for(x=-w;x<=w;x++)if(y<64+hs(x>>2,1,4)*8)pu(-7+x+y*.08,-128+y,T(E.blau,.62-x/w*.24+sin(x*.5+y*.06)*.1-(y>60?.1:0)+(hypot(x+7,y-40)<8?9:0),x+90,y+90))}for(y=-7;y<8;y++)for(x=-7;x<8;x++)pu(-10+x,-88+y,T(C.rot,.6-x*.02-y*.02+((x+y&3)?0:-.2),x+90,y+90));
  br(-22,-118,-58,-98,15,E.blau,.56,5,{zack:4});br(12,-128,42,-132,14,E.blau,.48,6,{zack:4});for(i=0;i<8;i++){br(-56,-98,-68-hs(i,1,3)*8,-100+i*3,2,C.stroh,.6,i);br(40,-132,52+hs(i,2,3)*5,-138+i*2,2,C.stroh,.6,i)}for(i=0;i<14;i++)br(-22+i*2.4,-60,-24+i*2.8,-44-hs(i,3,3)*8+16,2,C.stroh,.6,i);
  se(-24,-70,14,-72,3,3);for(y=-160;y<-131;y++)for(x=-15;x<16;x++)if(abs(x)<13+(y>-136?3:0))pu(-11+x,y,T(EI,.5-x/15*.24-(y===-136?.2:0),x+90,y+200));for(i=0;i<TAU;i+=.2){ka(-28+cos(i)*4,-148+sin(i)*4,2,2,EI[5]);ka(5+cos(i)*4,-148+sin(i)*4,2,2,EI[3])}for(i=-3;i<4;i++)[-17,-6].forEach(function(q){ka(q+i,-147+i,2,1,KN[6]);ka(q-i,-147+i,2,1,KN[6])});kl(-13,-158,25,5,C.stroh,{v:.56,rau:.06});kl(-14,-166,12,9,C.stroh,{v:.64,rau:.05,unten:-160});ka(-25,-163,23,3,C.rot[3]);
  krug(54,-130,2,1,5);[[-52,-105,.6],[-38,-110,.6]].forEach(function(p,i){krug(p[0],p[1],p[2],1,i)});for(i=0;i<6;i++)krug(-46+i*9,6+i%2*2,.6,i&1,i);krugL(18,8,.6,1);[[34,2],[-62,4]].forEach(function(p){br(p[0],p[1],p[0]+14,p[1]-5,3,DK,.7,2,{spitz:5})});ta(12,-34,110,29,Z1('kraehe1','kraehe2'),B2(d.k%20,.03))},
 // Alter Lehmofen: Darre im Ruhestand, davor liegen die Säcke
 ofen:function(d){var i,x,y;for(y=-74;y<3;y++){var w=44*sqrt(max(0,1-pow(max(0,-y-20)/56,2)));for(x=-w;x<=w;x++)pu(x,y,T(E.ton,.6-x/46*.24+(y+74)/74*-.14+(rau(x/9+40,y/7+40,d.k)-.5)*.3-(rau(x/2.6+80,y/22+90,d.k+1)>.74?.24:0),x+90,y+90))}
  br(8,-66,9,-96,17,E.ton,.56,3,{zack:4});kl(9,-96,9,3,DK,{v:.2,rau:0});for(y=-34;y<2;y++)for(x=-18;x<=18;x++)if(y>-16||x*x+(y+16)*(y+16)<324){var e=hypot(x/17,(y+2)/17);pu(x-6,y,e<.75?E.gelb[max(0,min(4,(4-e*5+zf(x>>1,y>>1,4)*2)|0))]:DK[e<1?2:0])}for(i=0;i<8;i++){var a=i/7*3.14;fels(-6-cos(a)*22,-15-sin(a)*21,6,6,i,.56)}for(i=0;i<9;i++)fels(-44+i*11,2,7,5,i+20,.46);
  ta(2,-62,126,28,Z1('ofen1','ofen2'),B2(d.k%20,-.03));br(48,4,38,-74,4,HO,.66,5,RU);br(37,-74,35,-92,13,HO,.6,6)},
 // Weichtrog: Gerste muss drei Tage baden. Er auch
 trog:function(d){var i,x,y;for(y=-34;y<4;y++)for(x=-76;x<=76;x++)if(abs(x)<76-hs(y>>2,x>0?1:2,3)*3)pu(x,y,T(C.stein,.54-x/76*.12-(y>-4?.2:0)+(rau(x/9+90,y/7+90,d.k)-.5)*.34+(y<-29?.2:0),x+90,y+90));kl(0,-36,74,11,C.stein,{v:.66,rau:.02});kl(0,-36,67,8,E.wasser,{v:.6,rau:0});for(i=0;i<170;i++){var u=hs(i,1,4)*2-1,v=hs(i,2,4)*2-1;if(u*u+v*v<1)ka(u*64,-36+v*7,2,1,E.malz[3+i%5])}
  // Zeh? Nein, Seife. Badebürste, Handtuch, zwei Stiefel, ordentlich hingestellt
  kl(-40,-44,7,4,C.rot,{v:.7,rau:0});br(52,-42,86,-56,4,HO,.7,2,RU);kl(50,-42,7,4,KN,{v:.7,rau:.2});for(y=0;y<34;y++)for(x=0;x<22;x++)pu(-74+x,-42+y,T(E.weiss,.6-x*.008+(y>25&&y<29?-.4:0)+sin(x*.6)*.06,x+90,y));stiefel(92,4,1,1);stiefel(108,6,1,2);ta(6,-22,122,29,Z1('trog1','trog2'),B2(d.k%20,.02))},
 // Denkmal für den unbekannten Verkoster. Der Krug aus Bronze ist als Einziger nie leer
 denkmal:function(d){var r,i;for(r=0;r<4;r++)for(i=-1-(r<1);i<=1+(r<1);i++)quader(i*25,-7-r*15,13.5,8,d.k+r*5+i,.6+zf(r,i,2)*.16-i*.04);br(-42,-66,42,-66,9,C.stein,.7,3);var y=-71;for(var j=0;j<52;j++){var W=21*(1+.1*sin(j/52*3));for(i=-W;i<=W;i++)pu(i,y-j,T(C.bronze,.6-i/W*.34+(j>47||j<4?.14:0)+(i<-W*.4&&i>-W*.6?.24:0)-(j===5||j===46?.24:0),i+90,j+90))}for(var a=-1.7;a<1.7;a+=.03)ka(21+cos(a)*14,y-27+sin(a)*17,5,4,C.bronze[a<0?5:3]);schaum(0,y-54,20,5,8,26);for(i=0;i<16;i++)ka(-15+sin(i/3),y-52+i,5,1,E.schaum[4]);
  for(i=0;i<TAU;i+=.09)halm(pu,cos(i)*15,-30+sin(i)*15,1,cos(i),FA.korn,-1);ka(-3,-16,6,3,C.rot[4]);ka(-5,-14,3,9,C.rot[3]);ka(3,-14,3,9,C.rot[2]);kerze(-40,4);kerze(36,5);kerze(-32,7);ta(2,-6,146,29,Z1('denk1','denk2'),{k:d.k%20,r:C.stein})},
 weiser:function(d){br(2,6,-6,-156,11,HF.holz,.54,1,RU);pfeil(-6,-136,54,1,'weg1',3,-.12);pfeil(-6,-112,52,-1,'weg1',4,.1);pfeil(-4,-88,56,1,'weg1',5,.16);pfeil(-3,-62,60,-1,'weg2',6,-.08);pfeil(-1,-36,50,1,'weg3',7,.02);kl(0,4,17,6,FA.grund,{v:.42,rau:.2});kl(-6,-160,9,6,C.stein,{v:.6,rau:.2});krug(-18,5,1.1,0,2)},
 fassalt:function(d){var g=1+hs(d.k,1,1)*.2;fels(44,-8,20,13,d.k,.5);fassS(-34,2,24*g,56*g,d.k,0,FA.gras);for(var i=0;i<16;i++)halm(pu,-50+i*2.2,-50*g,14+hs(i,1,d.k)*12,zf(i,2,d.k)*2,FA.korn,zf(i,3,3)*2);fassL(8,-19,21*g,d.k+3,{auf:hs(d.k,2,2)<.5})},
 stein:function(d){var g=.8+hs(d.k,1,2)*.4;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-24*g,34*g,28*g,d.k,.54);for(var i=0;i<9;i++)halm(pu,-44+i*11,3,12+hs(i,3,d.k)*8,zf(i,4,d.k)*2,FA.korn,-.5);krug(-20*g,-46*g,1,0,2)},
 baum:function(){}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function steckt(t,u,b,h,k){br(0,3,1,-34,5,HO,.5,k||1);ta(0,-34-h,b,h,Z1(t,u),B2(k||4,zf(k||4,1,1)*.08))}
function decke(x,y,w){for(var i=0;i<w;i++)for(var j=0;j<13;j++)pu(x+i,y-9+j+sin(i/9)*2,T(C.rot,.6+((i+90)%14<4?.2:0)-j*.02,i+90,j))}
var KLEIN={
 zimmera:[230,1400,100,70,function(){steckt('zim1','zim2',104,28,4)},1],
 zimmerb:[1790,1378,100,70,function(){steckt('zim3','zim4',104,28,6)},1],
 kissen:[318,1334,90,30,function(){kl(-22,-6,15,7,E.weiss,{v:.7,rau:.08});decke(-6,-2,44);krug(-46,4,1.1,0,3)},1],
 kissenb:[1876,1312,90,30,function(){kl(-20,-6,15,7,E.sack,{v:.66,rau:.1});krugL(22,2,1.2,1);kl(38,2,9,3,E.bier,{v:.6,rau:.2})},1],
 graben:[1900,664,90,60,function(){steckt('grab1','grab2',98,28,8)},1],
 nass:[1392,1262,100,60,function(){steckt('nass1','nass2',98,28,5)},1],
 steg:[1326,588,90,20,function(){br(-40,2,42,-5,11,BB,.62,2,{zack:3});br(-38,10,44,4,9,BB,.54,3,{zack:3});for(var i=0;i<3;i++)ka(-20+i*20,-1-i*2,2,2,EI[4])},1],
 trinken:[1622,824,100,64,function(){steckt('bach1','bach2',110,28,7);kl(-34,3,8,4,HO,{v:.6,rau:0});br(-28,2,-10,-2,3,HO,.6,2,RU)}],
 ruhe:[1040,1376,110,66,function(){kl(0,-16,20,20,C.stein,{v:.58,rau:.03,unten:3});kl(0,3,30,6,FA.grund,{v:.4,rau:.2});ta(0,-30,96,28,Z1('tot1','tot2'),B2(7,-.03));krugL(56,7,.9,1);kerze(-60,5)},1],
 kur:[1110,1110,90,46,function(){kl(0,-8,19,12,HO,{v:.5,rau:.06});kl(0,-18,18,6,HO,{v:.72,rau:.03});for(var i=0;i<4;i++)ka(-9+i*5,-20+i%2*2,7,1,C.rot[1]);br(6,-22,40,-44,4,HO,.66,2,RU);for(i=0;i<12;i++)ka(-2+i,-28+i*.5,3,10-i*.4,EI[i<3?7:5]);ta(0,-7,116,27,Z1('kur1','kur2'),B2(4,.02))},1],
 probe:[672,1290,90,60,function(){steckt('strich1','strich2',104,28,3)},1],
 doppel:[1240,1006,150,64,function(){br(-32,3,-31,-34,5,HO,.5,1);br(30,3,31,-34,5,HO,.5,1);ta(-32,-52,60,28,Z1('eins1','eins2'),B2(4));ta(32,-51,60,28,Z1('eins1','eins2'),B2(4))}],
 pflug:[1236,1190,100,50,function(){br(-38,0,20,-10,7,HO,.56,1,RU);br(18,-8,44,-34,5,HO,.6,2,RU);br(10,-8,34,-36,5,HO,.5,3,RU);br(-34,2,-10,-14,11,EI,.6,4,{spitz:12});ta(-6,4,124,14,Z1('pflug'),B2(6,.05))}],
 schluessel:[1420,664,90,60,function(){steckt('such1','such2',106,28,5)}],
 baumzapf:[652,470,90,50,function(){kl(0,-14,20,17,C.rinde,{v:.46,rau:.06,unten:3});kl(0,-29,19,6,HO,{v:.72,rau:.03});ka(18,-17,9,4,C.bronze[5]);ka(24,-14,3,5,C.bronze[4]);ka(20,-21,4,4,C.bronze[6]);krug(27,5,.9,0,2);ta(-2,3,92,13,Z1('zapf'),B2(4,.03))}],
 maulwurf:[1020,976,90,30,function(){kl(0,-3,20,9,FA.grund,{v:.5,rau:.3,unten:3});kl(0,-10,6,3,DK,{v:.2,rau:0});krug(15,2,.6,1,2);ta(0,5,104,13,Z1('maul'),B2(5,.02))}],
 zeit:[938,520,80,64,function(){fassS(0,3,18,34,3,0,E.schaum);kl(0,-50,17,17,KN,{v:.72,rau:0});for(var i=0;i<12;i++)ka(cos(i*.524)*12-1,-51+sin(i*.524)*12,3,3,E.bier[4]);br(0,-50,7,-57,2,DK,.6,1);br(0,-50,-4,-60,2,DK,.6,2);ta(0,-6,92,14,Z1('uhr'),B2(5,-.03))}],
 stufe:[958,704,80,50,function(){steckt('stufe1','stufe2',92,28,9)}],
 eimer:[570,1172,60,40,function(){fassS(0,2,15,22,2,.2);for(var i=0;i<30;i++)ka(-17+i*1.15,-22-sin(i/29*3.14)*15,2,2,EI[5]);ta(2,4,96,13,Z1('eimer'),B2(3,-.02))}],
 regeln:[226,640,110,92,function(){balken(0,4,0,-40,7,.5,1);ta(0,-86,108,58,[[H.t('regel1'),1],[H.t('regel2'),1],[H.t('regel3'),1],[H.t('regel4'),1]],B2(5,.02))},1],
 hut:[1026,784,50,18,function(){kl(0,-3,17,4.5,C.stroh,{v:.56,rau:.06});kl(-2,-8,9,6,C.stroh,{v:.64,rau:.05,unten:-4});ka(-11,-6,18,2,C.rot[3])},1],
 stiefela:[1546,642,30,24,function(){stiefel(0,0,1,1)}],
 stiefelb:[1706,770,40,14,function(){br(-12,-4,8,-5,9,LE,.5,1);kl(11,-9,4,8,LE,{v:.46,rau:0})}],
 paddel:[620,560,90,16,function(){br(-38,-2,14,-6,4,HO,.66,1,RU);br(14,-6,38,-8,12,HO,.6,2);ka(20,-10,4,4,DK[2]);ka(28,-10,4,4,DK[2])}],
 rechen:[1380,900,90,24,function(){br(-44,-2,26,-8,4,HO,.66,1,RU);br(27,-20,30,4,6,HO,.5,2);for(var i=0;i<6;i++)br(29,-19+i*4,36,-20+i*4,3,HO,.7,i)}],
 schaufel:[800,846,80,16,function(){br(-34,-2,8,-6,4,HO,.66,1,RU);br(8,-6,34,-8,16,HO,.62,2,{zack:2});kl(22,-9,9,3,E.malz,{v:.7,rau:.2})}],
 reif:[1640,1010,50,22,function(){for(var a=0;a<TAU;a+=.03)ka(cos(a)*18,-7+sin(a)*8,2,3,EI[sin(a)<0?3:6])}],
 spund:[1290,832,20,8,function(){kl(0,-3,4,3,HO,{v:.7,rau:0});ka(-2,-5,4,1,C.rot[1])}],
 scherben:[1490,960,50,16,function(){for(var i=0;i<6;i++)br(-18+i*7,-1-hs(i,1,2)*3,-13+i*7,-5-hs(i,2,2)*5,6,E.ton,.5+hs(i,3,2)*.2,i,{zack:3});kl(4,2,15,3,E.bier,{v:.55,rau:.3})}],
 muenze:[1000,650,44,24,function(){krug(0,0,1,0,3);kl(13,-2,4,2.6,C.bronze,{v:.7,rau:0});ta(0,6,46,12,Z1('trink'),B2(3))}],
 krugrest:[360,770,60,20,function(){krugL(-12,0,1.2,1);krug(14,1,1,0,2);krugL(26,3,.9,-1)}],
 garbe:[1790,512,60,54,function(){garbe(0,0,1.2,3)}],
 rohr:[1262,470,60,44,function(){br(-2,0,8,-34,3,C.stroh,.7,1,RU);br(8,-34,18,-38,3,C.stroh,.7,2,RU);kl(-2,1,9,3,E.schaum,{v:.8,rau:.2});ta(-6,6,56,13,Z1('halm'),B2(4,.03))}],
 zaunende:[1700,1196,100,60,function(){br(-40,4,-44,-30,7,HF.holz,.5,1,{spitz:5});br(-10,4,-2,-26,7,HF.holz,.5,2,{spitz:5});br(24,5,44,-10,7,HF.holz,.5,3,{spitz:5});br(-48,-18,40,-4,5,HF.brett,.6,4);ta(-6,-36,104,14,Z1('zaun'),B2(4,.1))}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.2)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*26);y+=round(zf(n,S.s,62)*12)}(function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: große Ähren am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[70,360,680,1010,1330,1700,2000].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i||abs(x-1500)<150)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(330,150,165,122,function(){if(i%3===1)fels(-10,-6,40+hs(i,S.s,71)*14,26,i+40+S.s,.38);else if(i%3===2)fassL(-40,0,36,i,{});
  for(var j=0;j<34;j++){var X=-146+j*8.8+zf(i,j,2)*6,h=36+hs(i,j,3)*36,n=.3+zf(i,j,4)*1.1,s=n<0?-1:1,hl=zf(j,5,i)*1.6,a,e;function c(v){return FA.korn[max(0,min(7,v+hl|0))]}for(a=0;a<h;a++)ka(X+n*a*a/h*.5,12-a,3,1,c(1+a/h*3)),ka(X+n*a*a/h*.5+3,12-a,1,1,c(0));X+=n*h*.5;for(e=0;e<9;e++){var u=X+s*e*2,w=12-h-sin(e/2.8)*5+e*e*.13;ka(u,w,3,3,c(e&1?7:5));ka(u,w+3,3,2,c(e&1?4:2));for(a=2;a<20-e;a++)if(e%2)pu(u+s*a*.9,w-a*(.6-e*.12),c(a>8?6.7:5.4))}}},{umriss:0,schnee:b.schnee?5:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Säcke vor dem alten Ofen, höchstens 108 × 74 ──
function saecke(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;[-34,2,36].forEach(function(x,i){br(x-6,5,x+6,5,6,HO,.4,i)});for(i=0;i<2;i++)br(-50,-5+i*5,50,-5+i*5,6,HO,.6-i*.12,i+3,{zack:2,nagel:[14,84]});
  if(f===2){sack(-34,-5,1.04,1);sack(-9,-5,1.08,2);sack(17,-5,1.04,3);sack(38,-4,.92,4,{n:.04});sack(-21,-31,.92,5,{n:.05});sack(5,-31,.92,6,{n:-.04});sack(24,5,.82,8,{n:.05});sack(-22,5,.86,7,{auf:1});krug(-3,6,.9,1,2)}
  else if(f===1){sack(-32,-5,1.02,1);sack(-7,-5,1.04,2,{auf:1});br(10,-7,38,-9,9,E.sack,.56,3,{zack:3});krug(30,6,.9,0,2)}
  else{br(-38,-7,-8,-9,8,E.sack,.6,3,{zack:4});ka(-26,-11,7,3,E.blau[2]);kl(12,-7,8,2.4,E.malz,{v:.6,rau:.2});krugL(34,-6,.8,1)}
  for(i=0;i<16+f*10;i++)pu(zf(i,1,5)*90,4+hs(i,2,5)*5,E.malz[4+i%4])},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,h=S.L;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Grannen schimmern: ein heller Streif läuft durch die Gerste
 [[1936,1160]].forEach(function(p,k){if([-40,0,40].some(function(q){return mat(p[0]+q,p[1]-6)!==2}))return;teil(p[0],p[1],124,50,62,43,8,8,1.6+k,false,function(i){if(!i)return;for(var j=0;j<150;j++){var x=zf(j,1,k)*100,y=zf(j,2,k)*26-10,q=1-abs(x-(i*18-80))/22;if(hypot(x/52,(y+10)/14)>1||q<hs(j,3,k)*.8)continue;for(var a=0;a<13;a++){pu(x+a,y+a*a*.03,FA.korn[7]);if(a<8)pu(x+a,y+1+a*a*.03,FA.korn[6])}}})});
 // Der Bottich schäumt über
 if(D[3].typ==='sudhaus')teil(TOR-56,D[3].y-112,180,76,90,22,8,7,1.2,false,function(i){if(!i)return;var q=sin(i/8*Math.PI);schaum(0,-5-q*7,80,7+q*5,i+20,46);[-82,-48,-14,40,68].forEach(function(x,j){var l=(i/8+hs(j,1,2)*.5)%1*46;for(var y=0;y<9;y++)for(var a=-4;a<5;a++)if(hypot(a/4.6,(y-4)/5)<1)pu(x+a,l+y-4,E.schaum[y>6?3:5])})},0);
 // Rauch aus der Haube
 teil(D[2].x+4,D[2].y-346,64,30,24,26,6,5,0,false,function(i){for(var j=0;j<3;j++){var q=(i/6+j/3)%1;for(var a=0;a<26*(1-q);a++)ka(q*32+zf(a,j,2)*(8+q*12),-q*22+zf(a,j,3)*(5+q*8),2,2,E.weiss[1+(a+j)%3])}});
 // Ein Krug rollt hin und wieder zurück, der Boden ist auch nicht gerade
 (function(x,y){if(mat(x,y)===5||mat(x,y)===9)return;teil(x,y,112,26,16,20,14,9,2.6,false,function(i){var q=.5-.5*cos(i/14*TAU),X=q*76,a=q*11,s=sin(a);kl(X,-2,9,2,DK,{v:.5,rau:0});kl(X,-8,8,7,E.ton,{v:.6,rau:0});ka(X-5,-8+s*4,10,2,E.ton[6]);if(cos(a)>0)ka(X-2,-9+cos(a)*-6,5,3,E.ton[2]);kl(X+8,-8,2,6,E.ton,{v:.75,rau:0});kl(X+9,-8,1.4,4,DK,{v:.2,rau:0})},1)})(1180,1062);
 // Blasen im Weichtrog. Gerste atmet, sagt er
 teil(h[4].x+12,h[4].y-36,60,24,30,18,8,6,1.8,false,function(i){if(!i)return;for(var j=0;j<5;j++){var q=(i/8+hs(j,1,3))%1,r=1+q*3.4;if(q>.86)continue;for(var a=0;a<TAU;a+=.3)pu(zf(j,2,3)*44+cos(a)*r,zf(j,3,3)*6-q*5+sin(a)*r,E.weiss[a>3?5:3])}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'barley-farm',karren:[1000,1185],posten:{feuer:[[1430,1040],[1440,590]],barrikade:[[1140,640],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1640,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b);BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);felder(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'barley',x:842,y:1044,r:40,male:function(g,f,h){an(h||H);fassung(b);saecke(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:712,y:356,r:220,farbe:[1,.4,.08],kraft:k},{x:TOR-190,y:204,r:230,farbe:f,kraft:k},{x:TOR+190,y:204,r:230,farbe:f,kraft:k*.9},{x:1618,y:308,r:130,farbe:f,kraft:k*.8},{x:S.L[3].x-6,y:S.L[3].y-8,r:170,farbe:[1,.4,.08],kraft:k*.8},{x:S.L[1].x-62,y:S.L[1].y-100,r:170,farbe:f,kraft:k*.8}]}:{}}
});
function fassung(b){FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[b.fassung]||H.FASSUNG['gruen']}
})(typeof self!=='undefined'?self:globalThis);
