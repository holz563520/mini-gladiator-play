// WAS DIE DATEI TUT: Kampfbild „Wheat Farm“ (RZ29, RAUBZUG_FAHRPLAN.md): Brot fängt hier an. Rückenschmerzen auch. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Punktzeichner und Bäume nach cattle-ranch.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Feldhügel und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben).
//  oben: Sensenwand, Schnitterhaus mit zwei Türen, Messlatte, Kornspeicher auf Pilzsteinen, Mäusegalgen, Erntewagen, Brottafel, Strohdiemen; Fuß bei fuss(x), also hinter der Kampffläche
//  Boden erzählt den Betrieb: Stoppelreihen (flach, ruhig, für die Kämpfer), stehender Weizen Halm für Halm am Rand, runde Dreschtenne mit Spreu, hässlicher Kornkreis; Arbeitsweg Tenne → Speicher → Rampe → Karren
//  Fußspuren gehen auf vier Abdrücken: Wer hier lange genug arbeitet, nimmt die Hände dazu.
//  Drei Fassungen: grün (Eichen, Mohn, Kornblumen), trocken (bleicher Weizen, rote Erde, Akazien), kalt (graues Winterstroh, Tannen, Reif, Schnee).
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
 schlamm:F('17100b 21170f 2e2116 3b2b1d 4a3726 5c4633 75604a'),brot:F('3a1a08 5e2e0e 854616 a86222 c58038 daa054 ecc584'),blau:F('2b3f8c 4a66c4 7f9ae6'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),sack:F('43311c 5e4729 7a6038 957a4a ac925f c1a977 d5c092 e6d6b0'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),
 tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
// grund Erde · stoppel abgeerntet · korn stehender Weizen · huegel: je Hügel reif, Stoppel, Brache
var FASS={
 gruen:{grund:F('2f2012 402c19 533a22 684b2d 7d5d39 917047 a58458 b9996c'),stoppel:F('59401b 705124 876631 9b793c ae8b48 bf9c56 cfb06a dfc584'),korn:F('55350e 754c14 966719 b58322 cc9c30 dfb546 eecd69 f8e59b'),pfad:F('33220f 463118 5b4223 705430 85673e 997b4e ad9061 c1a677'),gras:F('22340f 30481a 405d22 52722c 668738 7c9b48 96b05e'),
  fern:['7d9fae','5f8792','4b7472'],huegel:['a98a35 c0a044 d2b456 e2c86e','a48f58 b5a068 c4b07a d2c08e','4d7f3a 5e9143 71a24e 86b35d'],baum:['eiche','eiche','eiche2']},
 trocken:{grund:F('4e2c18 653b21 7c4d2d 92603b a6744b b8885d c99d72 d9b38b'),stoppel:F('6b4a24 825d30 98713d ac854c bd985c ccab6f dabd85 e7d09e'),korn:F('6f4e1b 8c6728 a88239 c19c4d d4b364 e3c87f efdb9d f9ecc3'),pfad:F('4a2a18 603a22 764b2f 8b5e3e 9f724f b18762 c39d78 d4b391'),gras:F('62491f 7c602b 957738 ad8d48 c3a45b d5ba70 e6d08d'),
  fern:['c9a078','a97d59','8a6b4a'],huegel:['bf9c4e d1b062 e0c37a eed595','b08a55 c09b66 cfac78 ddbe8d','7d7034 908242 a39452 b6a765'],baum:['akazie','akazie2','akazie']},
 kalt:{grund:F('2d251f 3e342b 50453a 63574a 766a5b 8a7e6e 9f9383 b5aa9b'),stoppel:F('40382b 544a39 685d49 7c7059 90846b a4987f b8ad95 cbc2ad'),korn:F('463c29 5f5338 796b49 93845d ab9d74 c1b48d d5caa8 e7dfc7'),pfad:F('251b16 352922 473931 5b4b41 705f53 867467 9c8b7d b3a496'),gras:F('36443a 47574b 5a6a5c 6d7d6e 819182 97a596 afbaad'),
  fern:['a3b2c4','8595a9','64748a'],huegel:['a79e84 b9b198 cac3ac d9d4c2','b4bdc0 c4ccce d2d9da e0e6e6','6d8482 7f9593 93a7a4 a8b9b6'],baum:['tanne','tanne2','tanne']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'dresch',x:w===4?j(530,8):j(440,12),y:j(596,8),r:54,mb:330,mh:300},
  {typ:'rueckenbank',x:w===4?j(566,6):j(506,8),y:w===3?j(1010,6):j(1068,8),r:50,mb:310,mh:220},
  {typ:'hocke',x:j(1238,8),y:j(538,6),r:42,mb:300,mh:240,t:['lehn1','lehn2']},
  {typ:'schleif',x:j(846,12),y:j(556,8),r:32,mb:240,mh:220},
  {typ:'sieb',x:j(322,10),y:j(930,8),r:46,mb:310,mh:230},
  {typ:'muehle',x:j(1716,18),y:j(930,10),r:36,mb:240,mh:200},
  {typ:'hocke',x:j(1800,8),y:j(1090,12),r:36,mb:300,mh:240,t:['ohr1','ohr2']}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Feldrand und außerhalb der Kampffläche
 var D=[{typ:'sensen',x:196,y:372,mb:310,mh:300},{typ:'haus',x:504,y:374,mb:420,mh:380},{typ:'latte',x:722,y:370,mb:150,mh:330},{typ:'speicher',x:TOR,y:374,mb:480,mh:430},{typ:'wagen',x:1402,y:374,mb:380,mh:300},{typ:'tafel',x:1668,y:370,mb:230,mh:300},{typ:'diemen',x:1884,y:376,mb:360,mh:430}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?660:680)+z()*40,n=0;y<(w===3?1180:1370);y+=130+z()*60,n++){var t=z();D.push({typ:n%2?(t<.7?'hocken':'stein'):'baum',art:AR[(n+i*2+(t*3|0))%AR.length],x:round(n%2?(i?1936+z()*90:50+z()*90):i?2046+z()*60:z()*46-24),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
var TOR=990;
function fuss(x){return 344+6*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*12}
// Arbeitsweg: Speichertür → Rampe → Karren, dazu Tenne → Speicher
var WEG=[[TOR,360],[TOR-8,440],[930,600],[960,780],[850,960],[806,1040],[880,1130],[1010,1180]],TENNE=[[440,596],[640,540],[800,460],[950,400]];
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
  for(x=0;x<B0;x++)for(y=max(0,t[x]|0);y<362;y++){var d=y-t[x],q=(x+d*(i&1?1.5:-1.3)+(rau(x/60,y/30,s+21)-.5)*24)/br+7,f=floor(q),g=q-f,a=hs(f,i,s+23),art=a<.5?0:a<.8?1:2,ri=(d+(x-B0/2)*(hs(f,i,s+24)-.5)*.1+400)/(4+i*2.4),v=.66-d/(110+i*40)+(rau(x/(22+i*8),y/6,s+22+i)-.5)*.3+(ri%1<.36?-.17:.05)+zf(x>>1,y>>1,s+26)*.14+(d<3?.2:0)+(hs(f,i,s+25)-.5)*.16;
   if(g<.02+i*.004){P(x,y,T(TR?E.laubB:KT?E.tanne:E.laubA,.42+zf(x>>1,y>>1,4)*.4,x,y));continue}P(x,y,T(W[art],v,x,y));if(KT&&rau(x/40,y/9,s+27)>.56)P(x,y,E.schnee[3+(ri%1>.4?1:0)])}
  // Hecken und Bäume auf der Kuppe
  if(i<2)for(var j=0;j<46;j++){x=hs(j,i,s+30)*B0;if(rau(x/140,i,s+31)<.52)continue;var g=(5+hs(j,i,s+32)*8)*(1+i*.6);oval(x,t[min(B0-1,x|0)]-g*.5,g*1.5,g,function(a,c,u,w,e){if(e>.7&&hs(a>>1,c>>1,j)<.4)return;P(a,c,T(TR?E.laubB:KT?E.tanne:E.laubA,.5+i*-.08-u*.2-w*.3+zf(a>>1,c>>1,j)*.3,a,c))})}
  for(j=0;j<70;j++){x=hs(j,i,s+33)*B0|0;y=t[x]+8+hs(j,i,s+34)*50;var q=floor((x+(y-t[x])*(i&1?1.5:-1.3))/br+7);if(hs(q,i,s+23)<.5||hs(q,i,s+23)>.8)continue;for(var c=0;c<5+i*3;c++)for(var a=-c*.45;a<=c*.45;a++)P(x+a,y-5-i*3+c,FA.korn[a<0?6:4])}})}
var BAUM={};
function baumbild(art,b){var k=art+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){var v=/2$/.test(art)?17:3;BAEUME[art.replace('2','')](v)},{schnee:art==='eiche'||art==='eiche2'?(b.schnee?5:0):b.schnee?7:KT?4:0})}
function reihe(g,b){var A=FA.baum;[[30,316,0],[352,300,1],[716,302,2],[1236,300,1],[1560,304,0],[2060,318,2]].forEach(function(p){if(S.w===1&&p[1]<302)return;var B=baumbild(A[(p[2]+S.s)%A.length],b),q=.62+hs(p[0],S.s,4)*.2;g.save();g.translate(round(p[0]+zf(p[0],S.s,3)*30),p[1]);g.scale(q,q);H.schatten(g,B,0,0,null,.2);g.drawImage(B.c,-B.ax,-B.ay);g.restore()})}

// ── Boden ──
var MAT,KREIS=[1500,1270,272,104];
function reiheY(x){return x*.05+11*sin(x/250+S.s%5)+4*sin(x/83)}
// wo der Weizen noch steht (> 0): Ränder, vorn, ein paar Inseln, rund um den Kornkreis
function weizen(x,y){var r=min(x,B0-x),v=max(118-r+(rau(y/90,x<1040?1:2,S.s+3)-.5)*150,y-1372+(rau(x/130,3,S.s+3)-.5)*60),q=KREIS;v=max(v,(1-hypot((x-q[0])/q[2],(y-q[1])/q[3]))*70);
 [[250,772,120,46],[1836,600,120,60],[1180,960,96,36],[300,1262,190,50]].forEach(function(p,i){v=max(v,(1-hypot((x-p[0]-zf(i,S.s,8)*60)/p[2],(y-p[1])/p[3]))*60)});return v+(rau(x/46,y/26,S.s+4)-.5)*34}
// Kornkreis: ein Gesicht. Die Götter hatten einen schlechten Tag
function kreis(x,y){var u=(x-KREIS[0])/200,v=(y-KREIS[1])/80,k=rau(x/14,y/8,91)*.05-.02,m=.34+.2*sin(u*3.6+.5);
 return abs(hypot(u*(1+.1*sin(v*4)),v)-.88)<.085+k||hypot(u+.36,(v+.3)*.8)<.13+k||hypot(u-.3,(v+.22)*.8)<.23+k&&hypot(u-.34,(v+.2)*.8)>.09||abs(v-m)<.1+k&&abs(u+.03)<.52||u>.2&&u<.36&&v>m&&v<m+.26||hypot(u-1.1,(v+.2)*.7)<.13+k}
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,L=S.L;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=max(48-strecke(WEG,x,y),24-strecke(TENNE,x,y))+rau(x/70,y/60,s+1)*36;function um(q,r,a,c){pf=max(pf,r-hypot((x-q.x)*a,(y-q.y)*c)+rau(x/40,y/30,s+2)*20)}
  um(L[1],60,.56,1.4);um(L[4],52,.5,1.3);um(L[3],34,.56,1.4);um(L[5],36,.6,1.4);um({x:850,y:1056},80,.46,1.05);um({x:510,y:392},66,.34,1.5);um({x:TOR,y:392},70,.3,1.5);um({x:1410,y:394},60,.32,1.5);if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);var mi=min(1,hypot((x-1040)/760,(y-800)/360)),d=hypot((x-L[0].x)/172,(y-L[0].y)/70);
  fe[1][o]=max(-60,min(60,weizen(x,y)-max(0,pf+16)*1.6-max(0,1.25-d)*90));                                             // stehender Weizen
  fe[2][o]=rau(x/170,y/90,s+5)*.6+rau(x/50,y/30,s+6)*.4;                                                               // blanke Erde
  fe[3][o]=max(0,1.75-d)*.62+max(0,1-hypot((x-S.L[4].x-60)/190,(y-S.L[4].y)/64))*.5+(rau(x/60,y/34,s+7)-.5)*.5;       // Spreu
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.1+(1-mi)*.04-max(0,mi-.95)*.2;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0),RY=new Float32Array(B0);for(x=0;x<B0;x++){F0[x]=fuss(x);RY[x]=reiheY(x)}MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.stoppel,na=z[5]+(rau(x/75,y/75,s+80)-.5)*76,fu=((y-RY[x])/16+99)%1;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*24?E.schlamm:E.wasser;v=.34+(na<16?.2:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.8}
   else if(z[1]+fr*14>0){m=2;r=FA.korn;v=.2+l3*.2+(a1-.5)*.14}
   else if(z[0]+fr*30>0){m=1;r=FA.pfad;v=.52+l1*.3+l2*.5+(a3-.5)*.1}
   else if(z[3]+fr*.5>.5){m=3;r=FA.stoppel;v=.76+l3*.36+l2*.2+(a3-.5)*.2}
   else{if(z[2]+fr*.3>.66){m=4;r=FA.grund;v=.5}else v=.52;v+=(fu<.34?-.13:fu<.5?.08:.02)+l1*.22+l2*.26+l3*.14+(a3-.5)*.1}
   if(schnee&&m!==5&&m!==2&&z[6]+fr*.24+(fu<.34?.05:-.03)>(m===1?.66:.48)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(KT&&!schnee&&(!m||m===4)&&z[6]+fr*.3+(fu<.34?.1:0)>.66){if(hs(x>>1,y>>1,9)<.55){r=E.schnee;v=.24+l2*.4+l1*.3}}      // Reif in den Furchen
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.16;else if(m===6)v+=.1;else if(m===1)v-=.08}}
   var df=y-F0[x];if(df<34)v-=.2*(1-df/34);v+=z[4];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Ein Halm: Stängel, oben die Ähre mit Grannen; n = Neigung im Wind
function halm(p,x,y,h,n,r,hell){for(var a=0;a<h;a++){var q=a/h,X=x+n*q*q*h*.5,e=a>h-7;p(X,y-a,r[max(0,min(7,(e?5:1+q*3.4)+hell|0))]);if(e){p(X+1,y-a,r[max(0,min(7,(a&1?3:5)+hell|0))]);if(a===h-1)p(X+(n>0?2:-1),y-a-2,r[6])}}}
function liegend(x,y,a,n,c){for(var j=0;j<n;j++){P(x+cos(a)*j,y+sin(a)*j*.6,c);if(j&1)ton(x+cos(a)*j,y+sin(a)*j*.6+1,.76)}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,n,a,s=S.s,schnee=b.schnee,D=S.L[0],r;
 // Dreschtenne: gestampfter Lehm, Steinkranz, Kreisspur der Flegel
 oval(D.x,D.y,170,68,function(x,y,u,v,q){if(mat(x,y)>4&&mat(x,y)!==6)return;var g=sqrt(q);if(g>.95)return;var w=.56-u*.05-v*.08+(rau(x/26,y/12,s+60)-.5)*.3+(sin(g*34+rau(x/30,y/20,5)*3)>.72?-.09:0)+(g>.88?-.2:0);P(x,y,T(E.lehm,w-.08,x,y));MAT[y*B0+x]=8});
 for(i=0;i<46;i++){a=i/46*TAU;x=D.x+cos(a)*168;y=D.y+sin(a)*67;if(mat(x,y)!==5)kiesel(x,y,6.5+hs(i,s,61)*3,C.stein,i)}
 // Stoppeln in Reihen: kurze helle Stummel, unten dunkel
 for(j=0;j<72;j++)for(x=hs(j,s,62)*9;x<B0;x+=5+z()*6){y=j*16+320+reiheY(x)+4+z()*3;m=mat(x,y);if(m!==0&&m!==4&&m!==3&&!(m===6&&z()<.5)||m===4&&z()<.5)continue;if(z()<.12)continue;n=3+z()*3|0;for(a=0;a<n;a++)P(x+(a>2?1:0)*(z()<.5?0:1),y-a,FA.stoppel[min(7,3+a)]);ton(x,y+1,.72);ton(x+1,y+1,.76)}
 // Spreu und lose Halme
 for(i=0;i<5200;i++){a=z()*TAU;n=.2+sqrt(z())*1.5;x=D.x+cos(a)*n*170;y=D.y+sin(a)*n*70;if(n>1&&z()<(n-1)*1.4||mat(x,y)===5||mat(x,y)===9)continue;P(x,y,FA.korn[4+(i%4)]);if(i%3===0)P(x+1,y,FA.korn[5]);if(i%5===0)ton(x,y+1,.8)}
 for(i=0;i<1500;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m===5||m===9||m===2||m===6&&i%3||m===8&&i%2)continue;liegend(x,y,z()*3.1,4+z()*8,FA.korn[4+i%3])}
 [[TOR,388,190,20,420],[1410,392,150,20,360],[1868,392,170,26,700],[820,1056,96,28,260],[S.L[4].x-40,S.L[4].y+8,90,20,260],[S.L[2].x,S.L[2].y+8,80,18,160]].forEach(function(p){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z())*(1+z()*.4);x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];if(mat(x,y)>4&&mat(x,y)!==6)continue;liegend(x,y,z()*3,4+z()*7,C.stroh[3+(i%4)])}});
 for(i=0;i<150;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3,C.stein,i)}
 // Schwaden: gemähte Halme liegen in Streifen längs der Furchen, noch nicht gebunden
 [[640,1010,646],[1090,1400,790],[560,760,742],[1400,1700,1150],[1250,1500,470],[170,420,1130],[1020,1250,1076],[1480,1690,880]].forEach(function(p,k){for(i=0;i<(p[1]-p[0])*4.2;i++){x=p[0]+z()*(p[1]-p[0]);y=p[2]+reiheY(x)-reiheY(p[0])+(z()+z()-1)*(9+rau(x/26,k,s+71)*11)*min(1,.2+min(x-p[0],p[1]-x)/46);m=mat(x,y);if(m===1||m===5||m===9||m===2||m===8||rau(x/40,k,s+70)<.24+z()*.2)continue;liegend(x,y,zf(i,k,72)*1.3,5+z()*9,FA.korn[(i%7?3:4)+i%3])}});
 // Ein Sack hatte ein Loch: Körnerspur vom Speicher zur Rampe
 kurve(WEG.slice(0,6),function(x,y,i){if(i%3||mat(x,y)===5||hs(i>>6,2,74)<.2)return;var e=zf(i,2,74)*13;P(x+e,y+e*.4,FA.korn[7]);P(x+e+1,y+e*.4,FA.korn[5]);ton(x+e+1,y+e*.4+1,.7)},1500);
 // Radspuren vom Wagen
 for(j=0;j<2;j++)kurve([[1380+j*70,384],[1330+j*60,470],[1140+j*36,640],[1060+j*32,900],[1050+j*34,1120]],function(x,y,i){m=mat(x,y);if(m===9||m===5||rau(i/30,j,s)<.2)return;for(a=-2;a<=2;a++)ton(x+a,y,a<0?.8:a<2?.86:1.08)},900);
 // Spuren der Schnitter: zwei Füße, zwei Hände. Aufrecht ging hier zuletzt der Verwalter
 [[[620,420],[700,620],[640,860],[560,1010]],[[1340,1160],[1420,900],[1620,760],[1900,720]],[[250,560],[330,700],[470,820],[700,900]]].forEach(function(W,k){var l=null,c=0;kurve(W,function(x,y){if(l&&hypot(x-l[0],y-l[1])<17)return;if(l&&mat(x,y)<5&&mat(x,y)!==2){var dx=x-l[0],dy=y-l[1],d=hypot(dx,dy),sg=c&1?1:-1,X=x-dy/d*7*sg,Y=y+dx/d*6*sg;dx/=d;dy/=d;if(c%4<2){oval(X,Y,3.4+abs(dx)*2,3.2+abs(dy)*2,function(e,f,u,v){ton(e,f,v<-.2?.7:.8)});ton(X,Y+5,1.15)}else{oval(X,Y,3.4,3,function(e,f){ton(e,f,.74)});for(a=-2;a<=2;a++)for(n=3;n<7;n++)ton(X+dx*n-dy*a*(1+n*.12)*1.2,Y+dy*n+dx*a*(1+n*.12)*1.2,.74)}}c++;l=[x,y]},400)});
 // Kornkreis: platt gedrückt, im Kreis gebürstet
 oval(KREIS[0],KREIS[1],KREIS[2],KREIS[3],function(x,y){if(mat(x,y)!==2||!kreis(x,y))return;var g=atan2((y-KREIS[1])*2.6,x-KREIS[0]);P(x,y,T(FA.korn,(mat(x,y-7)===2?.3:.86)+(rau(hypot(x-KREIS[0],(y-KREIS[1])*2.6)/3+40,g*9+40,s+66)-.5)*.4,x,y));MAT[y*B0+x]=7});
 // Stehender Weizen, Reihe für Reihe von hinten nach vorn
 for(y=352;y<Z0+18;y+=4)for(x=z()*5;x<B0;x+=4.2){var X=x+(z()-.5)*3,Y=y+(z()-.5)*3;if(mat(X,min(Z0-1,Y))!==2)continue;var w=rau(X/120+60,Y/70,s+67),rand=mat(X,min(Z0-1,Y+7))!==2;n=(w-.4)*2.2;var kr=hypot((X-KREIS[0])/235,(Y-KREIS[1])/92)<1;halm(P,X,Y,kr?8+z()*3:17+z()*8,n,FA.korn,(w-.5)*2.4+(z()-.5)*1.5-(rand?.3:0)-(kr?1.7:0));if(rand){ton(X,Y+1,.62);ton(X+1,Y+2,.7)}
  if(GN&&!schnee&&hs(X|0,Y|0,68)<.02*(rau(X/70,Y/50,s+69)>.5?1.6:.3)){var c=(X|0)%5?C.rot:E.blau,h=Y-15-z()*6;for(a=-2;a<3;a++)for(n=-1;n<2;n++)if(abs(a)+abs(n)<3)P(X+a,h+n,c===E.blau?c[n<0?2:1]:c[n<0?5:a>0?3:4]);P(X,h,DK[1])}
  if(schnee&&z()<.3){P(X+n*5,Y-24,E.schnee[5]);P(X+1+n*5,Y-24,E.schnee[4])}}
 // Gras nur in Ritzen und am Hausfuß
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m>1&&m!==4||y>420&&i%3)continue;n=3+z()*3|0;var h=4+z()*7;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}}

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
var BAEUME={
 eiche:function(k){var r=E.eiche,l=k>9?E.laubB:E.laubA,h=130+hs(k,1,1)*30,bi=zf(k,2,1)*30,i,B=[],Q=[],t=-h-96;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*42+hs(k,i,4)*20,t+30-sin(i/5*3.14)*44+hs(k,i,5)*18,46,38]);for(i=0;i<8;i++){var a=i*2.4+k;Q.push([bi+cos(a)*(40+hs(k,i,6)*52),t+sin(a)*(26+hs(k,i,7)*26)-8,36+hs(k,i,8)*14,28+hs(k,i,9)*12])}
  krone(B,l,k,.4);stamm(h,29,r,k,bi,GN);ast(bi-8,-h+26,bi-82,-h-64,16,r,k);ast(bi+8,-h+20,bi+78,-h-72,15,r,k+1);ast(bi,-h+10,bi+8,-h-90,16,r,k+2);Q.sort(function(p,q){return p[1]-q[1]});krone(Q,l,k+20,.6)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.eiche,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 akazie:function(k){var h=170+hs(k,1,1)*50,r=E.eiche,i,B=[];stamm(h*.6,13,r,k,8);ast(5,-h*.52,-66,-h-14,10,r,k);ast(6,-h*.55,70,-h-24,10,r,k+1);ast(8,-h*.5,4,-h-30,9,r,k+2);ast(-30,-h*.76,-104,-h-4,6,r,k+3);ast(40,-h*.78,112,-h-12,6,r,k+4);for(i=0;i<9;i++)B.push([(i-4)*31+hs(k,i,2)*12,-h-22-sin(i/8*3.14)*26+hs(k,i,3)*14,34,14+hs(k,i,4)*5]);krone(B,E.laubB,k,.5);B=[];for(i=0;i<6;i++)B.push([(i-2.5)*38+hs(k,i,5)*14,-h-42-sin(i/5*3.14)*18,32,12]);krone(B,E.laubB,k+5,.64)},
 _:0};

// ── Weizen in allen Lebenslagen ──
function hal(x,y,h,n,k){halm(pu,x,y,h,n,FA.korn,zf(k,3,9)*2)}
// Garbe: gebundene Halme, unten gespreizt, oben die Ähren, g = Größe, n = Neigung
function garbe(x,y,g,k,n){n=n||0;var i,a,N=round(30*g);for(i=0;i<N*3;i++){var vo=i>=N*2,u=(vo?(i-N*2)/N:hs(i,1,k))*2-1,h=(44-7*u*u+zf(i,2,k)*(vo?13:20))*g,o=21*u*g+zf(i,3,k)*5,f=zf(i,4,k)*.34-(vo?0:.16);for(a=0;a<h;a++){var t=a/h,e=a>h-10*g,X=x+n*a+(t<.42?u*g*(12-6*t/.42):u*g*6+(o-u*g*6)*(t-.42)/.58);pu(X,y-a,T(FA.korn,(e?.8:.42)-u*.2+f+(t<.12?-.14:0)-(abs(t-.42)<.07?.2:0)-(e&&a%3===0?.2:0),X+300,y+300));if(e&&a%3)pu(X+1,y-a,T(FA.korn,.62-u*.2+f,X+300,y-a+300))}}
 for(a=0;a<4*g;a++)for(i=-7*g;i<=7*g;i++)pu(x+n*18*g+i,y-16*g-a+abs(i/g)*.1,C.seil[(i+a*2+90|0)%4<2?4:a?2:3])}
function hocke(x,y,g,k){garbe(x-15*g,y-7*g,g*.92,k+1,.28);garbe(x+16*g,y-7*g,g*.92,k+2,-.28);garbe(x-24*g,y,g,k+3,.4);garbe(x+25*g,y,g,k+4,-.4);garbe(x,y+2*g,g*1.04,k+5,0)}
function sack(x,y,g,k,o){o=o||{};var h=30*g,i,j;for(j=0;j<h;j++){var t=j/h,w=g*(t<.86?10+5*sin(pow(t/.86,.75)*3):9-(t-.86)*30)+zf(j>>2,k,2);for(i=-w;i<=w;i++){var u=i/w;pu(x+i+(o.n||0)*j,y-j,T(o.r||E.sack,.6-u*.26-(u>.7?.12:0)+(t<.12?-.18:0)+ro(i/5,j/9,k)*.34+((i+j|0)&1?.03:-.03)-(abs(sin(i*.5+k)*3+t*9-7)<.5&&t>.6?.14:0),i+60,j+60))}}
 var X=x+(o.n||0)*h;if(o.auf){kl(X,y-h+2,8*g,3.4*g,E.sack,{v:.3,rau:0});for(i=0;i<26*g;i++)pu(X+zf(i,5,k)*13*g,y-h+1-hs(i,6,k)*4*g,FA.korn[4+i%4])}else{for(i=-6*g;i<=6*g;i++)for(j=0;j<6*g-abs(i)*.3;j++)pu(X+i,y-h-j,T(E.sack,.66-i*.03-(i&2?.14:0),i+40,j));ka(X-5*g,y-h,10*g,2,C.rot[2])}}
// Pilzstein: schmaler Fuß, breiter Hut. Mäuse hassen ihn
function pilz(x,y,h,k,g){g=g||1;for(var j=0;j<h;j++){var w=(11-j/h*4.5)*g;for(var i=-w;i<=w;i++)pu(x+i,y-j,T(C.stein,.56-i/w*.24+ro(i/4,j/4,k)*.3-(j>h-4?.24:0),i+60,j))}kl(x,y-h-1,18*g,7*g,C.stein,{v:.58,k:k,rau:.08});ka(x-15*g,y-h+4*g,30*g,1,C.stein[0])}
function sandale(x,y,k){kl(x,y-3,3.4,5.4,LE,{v:.55,rau:0});pu(x-1,y-6,LE[0]);se(x-3,y-4,x+3,y-4,0,1);kl(x+9,y-2,3.4,5.4,LE,{v:.48,rau:0});se(x+6,y-3,x+12,y-3,0,1)}
// Sense am Rechen: Stiel hängt herab, das Blatt zeigt die Laune (0 blank … 3 mehr Scharte als Blatt)
function sense(x,y,l,m){br(x,y,x-4,y+l,5,HO,.66,m,RU);br(x-2,y+l*.42,x-11,y+l*.42-3,4,HO,.6,m+3,RU);br(x-3,y+l*.68,x-12,y+l*.68-3,4,HO,.56,m+4,RU);for(var i=0;i<38;i++){var q=i/38,w=8*(1-q*q)+1,o=q*q*17-3;for(var j=0;j<w;j++)if(!(m>1&&j>w-1-hs(i>>1,m,4)*(m+1)))pu(x+i,y+o+j,m>1&&rau(i/5,j/3,m+4)>.56?(m===3&&j>w-5?C.rot[1+(i%3)]:C.leder[2]):EI[j<2?5:j>w-2?7:m?4:5])}if(m===3)for(i=0;i<5;i++)ka(x+7+i*6,y+8+i*i*.5,1,3+hs(i,1,1)*9,C.rot[2])}
function flegel(x,y,x2,y2){br(x,y,x2,y2,4,HO,.68,3,RU);kl(x2,y2,3,3,LE,{v:.5,rau:0});br(x2+2,y2+2,x2+9,y2+30,6,HO,.56,5,RU)}
function schraege(a,b,c,d){br(a,b,c,d,8,HF.holz,.5,a|0,RU)}

// ── Große Dinge ──
var DING={
 // Sensen nach Laune. Die letzte gehört keinem von hier
 sensen:function(d){var i,L=['s1','s2','s3','s4','s5'];balken(-122,6,-120,-150,13,.54,d.k);balken(126,6,124,-150,13,.44,d.k+1);for(i=0;i<3;i++)br(-116,-26-i*44,120,-27-i*44,7,HO,.3,d.k+i+3);balken(-134,-128,138,-131,14,.6,d.k+2,{nagel:[14,258]});
  for(i=0;i<4;i++){br(-92+i*50,-126,-92+i*50,-117,4,EI,.5,i);sense(-92+i*50,-118,96,i)}
  // Zeitarbeit: schwarzer Umhang am Nagel, Kapuze leer, daneben die sehr gepflegte Sense
  for(var y=0;y<92;y++){var w=y<16?5+sin(y/16*1.6)*7:9+(y-16)*.15;for(var x=-w;x<=w;x++)if(y<88-hs(x>>1,1,7)*13)pu(104+x,-122+y,T(DK,.42-x/w*.2+(sin(x*.8+y*.05)>.3?.18:-.1)+(y<16&&hypot(x/6,(y-10)/6)<1?-.5:0),x+60,y))}
  br(120,2,117,-112,4,HO,.3,9,RU);for(i=0;i<34;i++)for(var j=0;j<7*(1-i*i/1200);j++)pu(116-i,-112+i*i/60+j,EI[j<1?7:6]);
  L.forEach(function(t,i){ta(i<4?-88+i*49:103,i<4?-2:-20,i<4?45:58,14,Z1(t),B2(i+3,zf(i,2,2)*.06))});ta(0,-170,210,34,[[H.t('sensen'),2]],{k:d.k%40})},
 // Schnitterhaus: die Tür des Herrn, die Tür der Leute
 haus:function(d,b){var i,x,y,f=HF,w=146;for(y=-128;y<4;y++)for(x=-w;x<=w;x++){var v=.62-x/w*.09+(rau(x/16+40,y/12+40,d.k)-.5)*.26+(y>-14?-.24:0)+(y<-112?-.22:0),e=rau(x/22+90,y/18+90,d.k+3)>.68;pu(x,y,e?T(C.stroh,.3+(hs(x,y>>2,3))*.3,x+200,y+200):T(E.lehm,v,x+200,y+200))}
  for(i=0;i<8;i++)fels(-134+i*38,-3,20,9,d.k+i,.5);balken(-w,8,-w+2,-134,16,.56,d.k+1);balken(w,8,w-2,-134,16,.42,d.k+2);balken(-36,2,-36,-130,11,.5,d.k+3);balken(40,2,40,-130,11,.46,d.k+4);br(-w,-72,-40,-74,9,f.holz,.5,5,RU);br(44,-124,w,-66,8,f.holz,.4,6,RU);
  // links: hüfthoch, ausgetreten; über dem Sturz die Beulen derer, die erst den ersten Sommer da waren
  for(y=-46;y<4;y++)for(x=-112;x<-64;x++)pu(x,y,T(DK,.1+(y>-14?.24:0)+zf(x>>1,y>>1,3)*.2,x+200,y+90));br(-116,3,-115,-50,8,f.holz,.55,1);br(-61,3,-61,-50,8,f.holz,.45,2);br(-121,-51,-56,-50,9,f.holz,.62,3);[[-98,-60,.9],[-80,-62,1.1],[-88,-58,.7]].forEach(function(q){kl(q[0],q[1],7*q[2],4*q[2],E.lehm,{v:.24,rau:.3});ka(q[0]-1,q[1]+1,2,3,C.rot[2])});
  ta(-88,-100,86,30,Z1('tuer1','tuer2'),B2(4,-.02));
  // rechts: zwei Mann hoch, mit Knauf und Teppich
  for(i=0;i<4;i++)br(66+i*14,3,66+i*14,-108,14,f.brett,.6-i*.05,i+11);br(56,4,56,-114,9,f.holz,.6,4);br(118,4,118,-114,9,f.holz,.48,5);br(50,-116,124,-116,10,f.holz,.66,6);[-88,-26].forEach(function(q){br(62,q,112,q,6,EI,.46,7,{nagel:[6,42]})});kl(72,-54,5,5,C.bronze,{v:.75,rau:0});ka(60,1,54,6,C.rot[3]);ka(60,1,54,2,C.rot[4]);ta(87,-134,66,17,Z1('tuer3'),{k:6});
  // Fenster mit Kerze
  ka(-24,-96,50,36,DK[2]);br(-29,-98,31,-98,6,f.holz,.6,7);br(-29,-59,31,-59,8,f.holz,.66,8);br(1,-98,1,-60,4,f.holz,.5,9);ka(-12,-72,5,9,KN[5]);ka(-11,-77,3,5,E.gelb[3]);
  H.dach(0,-206,356,84,f.dach,d.k,{oben:258,lage:14});br(-130,-206,130,-208,9,f.holz,.5,12,RU);ta(0,-188,214,36,[[H.t('haus1'),2]],{k:d.k%30})},
 // Messlatte: Die Belegschaft wächst mit ihren Aufgaben, nur andersherum
 latte:function(d){var i;br(-1,8,0,-214,34,BB,.66,d.k,{zack:3});for(i=0;i<21;i++)ka(-16,-206+i*10,i%5?6:12,1,HO[0]);[['w1',-176],['w2',-122],['w3',-74],['w4',-32]].forEach(function(q,i){ka(-18,q[1],44,3,C.rot[i<3?2:4]);ta(28,q[1]-14,58,14,Z1(q[0]),B2(i+4,zf(i,3,3)*.08))});kl(2,4,24,6,C.stein,{v:.5,rau:.2});ta(6,-242,112,30,Z1('w5','w6'),{k:5,schief:-.02})},
 // Kornspeicher auf Pilzsteinen; die Tür ist ein bewegtes Teil
 speicher:function(d,b){var i,x,y,f=HF,w=172;for(y=-34;y<-2;y++)for(x=-150;x<=150;x++)if(hs(x>>1,y>>1,4)<.9)pu(x,y,T(DK,.2+(y+34)/70+zf(x>>1,y>>1,5)*.16,x+200,y+90));for(i=0;i<3;i++)pilz(-92+i*92,-8,24,i+9,.8);for(i=0;i<5;i++)pilz(-152+i*76,4,34,i+d.k);
  for(i=0;i<9;i++)br(-w,-50-i*13.6,w,-50-i*13.6+zf(i,3,d.k)*3,15,f.brett,.5+zf(i,2,d.k)*.14-(i>7?.14:0),d.k+i,{nagel:[12,w-46,w+46,2*w-12]});balken(-w-2,-38,-w+2,-168,15,.58,d.k+20);balken(w+2,-38,w-2,-168,15,.44,d.k+21);balken(-w-12,-40,w+12,-40,14,.6,d.k+22);
  for(y=-128;y<-46;y++)for(x=-34;x<=34;x++)pu(x,y,T(DK,.08+(y>-62?.2:0)+zf(x>>1,y>>1,3)*.2,x+200,y+200));heu(0,-50,30,6,4,60);for(i=0;i<5;i++)br(-26+i*13,-54,-26+i*13+3,-58-hs(i,1,3)*8,3,C.stroh,.6,i);
  br(-39,-46,-39,-134,10,f.holz,.58,1);br(39,-46,39,-134,10,f.holz,.46,2);br(-48,-135,48,-135,11,f.holz,.64,3);laterne(64,-122,1);
  // Treppe aus zwei Steinen, dann ein beherzter Schritt
  quader(0,-6,40,9,3,.54);quader(4,-22,28,8,4,.6);
  // Mäuse: Leiterchen bis unter den Hut des Pilzsteins, dort ist Schluss. Oben ein eigener Eingang
  br(120,0,126,-26,1.6,HO,.7,1);br(125,0,130,-26,1.6,HO,.7,2);for(i=0;i<7;i++)ka(121+i*.8,-3-i*3.6,6,1,HO[7]);for(y=-15;y<0;y++)for(x=-6;x<7;x++)if(y>-9||x*x+(y+9)*(y+9)<42)pu(118+x,-46+y,y>-3?DK[4]:E.gelb[y<-10?0:1]);ta(118,-82,78,15,Z1('maus'),B2(8,.03));
  // links gehackte Kerben und die Gabel
  br(-120,2,-132,-116,5,HO,.68,6,RU);[-10,0,10].forEach(function(q){br(-132+q,-116,-133+q*1.2,-146,3,HO,.7,q+20,RU)});br(-143,-117,-121,-116,4,HO,.6,8);
  for(i=0;i<4;i++){fels(-88+i*9,-100+i%2*2,1,1,1);for(y=0;y<16;y++)pu(-98+i*7+(y>>3),-108+y,HO[0])}for(i=0;i<30;i++)pu(-102+i,-94-i*.4,HO[0]);
  H.dach(0,-262,410,106,f.dach,d.k,{oben:290,lage:15});br(-146,-262,146,-264,11,f.holz,.5,12,RU);for(i=0;i<9;i++){br(-130+i*32,-270,-122+i*32,-254,4,HO,.62,i,RU);br(-122+i*32,-270,-130+i*32,-254,4,HO,.56,i+9,RU)}
  ta(0,-236,312,62,[[H.t('schild1'),2],[H.t('schild2'),2]],{k:d.k%50,schief:.012})},
 // Erntewagen: genau halb voll. Der Ochse ist im Urlaub, das Geschirr in Menschengröße
 wagen:function(d){var i,x;[-74,66].forEach(function(q){rad(q+10,-20,22,.3)});br(96,-34,176,-6,7,HF.holz,.4,3,RU);
  for(i=0;i<8;i++)br(-124+i*34,-52,-132+i*36,-122,5,HF.holz,.4,i,RU);for(i=0;i<26;i++)garbe(-116+hs(i,1,d.k)*106,-54-(i/26)*54+zf(i,2,d.k)*8,.9,d.k+i,zf(i,3,d.k)*1.1);heu(-62,-120,52,10,7,160);
  br(-6,-50,-5,-140,7,BB,.6,4,{zack:3});for(i=0;i<9;i++)hal(14+i*11,-54,5+hs(i,1,8)*5,zf(i,2,8)*4,i);
  for(i=0;i<3;i++)br(-134,-52+i*10,118,-52+i*10,11,HF.brett,.6-i*.05,d.k+i,{zack:2,nagel:[9,240]});for(i=0;i<8;i++)br(-126+i*34,-46,-136+i*37,-108,5,HF.holz,.56,i+20,RU);br(-140,-104,128,-105,6,HF.holz,.62,9,RU);
  [-78,62].forEach(function(q){rad(q,-22,25,.5)});br(110,-30,186,0,7,HF.holz,.56,5,RU);
  // Joch mit Schulterriemen, Trinkflasche
  br(172,2,186,-22,6,HF.holz,.5,6,RU);for(i=0;i<TAU;i+=.08){ka(176+cos(i)*13,-30+sin(i)*15,3,3,LE[i>3?5:3])}ka(160,-31,30,4,LE[4]);
  ta(-64,-78,88,17,Z1('voll'),B2(3,.02));ta(56,-78,92,17,Z1('leer'),B2(5,-.03));ta(56,-138,164,30,Z1('ochse1','ochse2'),{k:d.k%30,schief:.02})},
 tafel:function(d){var i;balken(-78,6,-76,-176,12,.54,d.k);balken(78,6,76,-176,12,.44,d.k+1);for(i=0;i<8;i++)br(-82,-26-i*15,82,-26-i*15,16,HO,.36+hs(i,1,d.k)*.08,d.k+i+2,{zack:2});ta(0,-180,166,34,Z1('brot1','brot2'),{k:7});
  ['brot3','brot4','brot5','brot6'].forEach(function(t,i){br(-68,-118+i*28,68,-118+i*28+zf(i,2,3)*5,22,BB,.7,i+20,{zack:3,nagel:[5,130]});H.wort((i+1)+'. '+H.t(t),i<3?-12:-6,-125+i*28,1,i<3?HO[0]:C.rot[1]);
   // Strichmännchen gibt es nicht, nur den Rücken: er wird je Zeile runder
   if(i<3)for(var a=0;a<1;a+=.03)ka(46+sin(a*3.14)*(3+i*7),-110+i*28-a*(17-i*4),3,2,C.rot[2]);else laib(52,-27,13,9)})},
 // Strohdiemen wie auf der Weltkarte, mit Abdruck
 diemen:function(d){diemen(0,4,1,d.k);var x,y,i;// Abdruck: Kopf, Rumpf, alle viere von sich
  function in1(ax,ay,bx,by,r){var dx=bx-ax,dy=by-ay,t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return hypot(x-ax-dx*t,y-ay-dy*t)<r}
  for(y=-112;y<-8;y++)for(x=-76;x<30;x++)if(hypot(x+24,y+94)<11||in1(-24,-74,-24,-50,13)||in1(-24,-76,-58,-96,5.5)||in1(-24,-76,8,-62,5.5)||in1(-28,-48,-44,-16,7)||in1(-20,-48,4,-20,7))pu(x,y,T(C.stroh,.1+(rau(x/3+90,y/3+90,5)-.5)*.34,x+90,y+200));
  br(66,4,40,-142,5,HO,.66,1,RU);br(86,4,58,-142,5,HO,.6,2,RU);for(i=0;i<10;i++)if(i!==3)br(65-i*2.7,-8-i*14,85-i*2.9,-9-i*14,4,HO,.7,i+3);
  ta(-10,-142,122,32,Z1('schlaf1','schlaf2'),{k:5,schief:-.03});sandale(-84,4);garbe(118,4,.9,d.k+2,-.2)},
 // Dreschplatz: Garben um den Pfahl, Flegel lehnen
 dresch:function(d){garbe(-40,-14,1.3,d.k,.3);garbe(42,-14,1.3,d.k+1,-.3);balken(0,4,0,-150,11,.52,d.k);garbe(-25,2,1.4,d.k+2,.16);garbe(28,2,1.4,d.k+3,-.18);flegel(-84,6,-40,-84);flegel(80,8,38,-86);
  for(var i=0;i<4;i++)se(-6,-70+i*3,6,-69+i*3,0,3);heu(0,2,70,9,d.k,120);ta(0,-146,128,31,Z1('dresch1','dresch2'),{k:d.k%30,schief:.02})},
 // Rückenpflege: eine Bank, zwei Winden, vier Manschetten und ein Kissen, man ist ja kein Unmensch
 rueckenbank:function(d){var i,s;balken(-84,4,-80,-38,11,.4,d.k);balken(76,4,72,-38,11,.34,d.k+1);br(-78,-12,72,-14,8,HO,.3,2);for(i=0;i<3;i++)br(-96,-50+i*7,90,-50+i*7,8,HO,.68-i*.05,d.k+i+3,{zack:2,nagel:[24,160]});
  for(s=-1;s<2;s+=2){var X=s*88-3;br(X,-34,X,-70,8,HF.holz,.5,s+4);kl(X,-66,11,11,HO,{v:.56,rau:.04});for(i=0;i<4;i++){var a=i*1.57+.5;br(X,-66,X+cos(a)*23,-66+sin(a)*23,4,HO,.66,i,RU)}kl(X,-66,4,4,EI,{v:.6,rau:0});se(X-s*8,-62,X-s*36,-56,4,3);ka(X-s*42-5,-61,11,9,LE[4]);ka(X-s*42-5,-61,11,2,LE[6]);ka(X-s*42-1,-58,3,3,EI[6])}
  kl(-24,-58,15,6,C.bleich,{v:.8,rau:.1});ka(-26,-60,4,1,C.rot[3]);for(i=0;i<18;i++)ka(-86+i*9,-37,1,i%3?3:6,HO[0]);
  ta(-6,-24,150,30,Z1('bank1','bank2'),B2(d.k%20,.015));
  // vorher, nachher
  balken(104,4,104,-62,7,.5,8);for(i=0;i<1;i+=.02)ka(112+sin(i*3.1)*13,-6-i*34,4,2,HO[6]);br(98,-60,98,-128,4,HO,.7,9,RU);ta(122,-56,46,13,Z1('vor'),B2(2));ta(102,-140,46,13,Z1('nach'),B2(3))},
 hocke:function(d){var L=d.t,g=1.34;hocke(0,-2,g,d.k);ta(L[0]==='ohr1'?0:16,-10,Z1(L[1])[0][0].length*7.4+14,28,Z1(L[0],L[1]),B2(d.k%20,.03));if(L[0]==='lehn1'){br(-60,4,-104,-2,15,C.stroh,.6,3,{zack:7});for(var i=0;i<9;i++)hal(-104-i*2,4-i,9,-6,i);se(-78,-6,-78,8,0,4)}else{
   // Hut obenauf, damit es beim Zählen ein Mann mehr ist
   kl(3,-64,25,6,C.stroh,{v:.5,rau:.06});kl(3,-71,12,10,C.stroh,{v:.6,rau:.05,unten:-65});ka(-9,-69,25,3,C.rot[3])}},
 schleif:function(d){var a,r;balken(-30,4,-12,-44,8,.44,1);balken(30,4,12,-44,8,.38,2);for(r=0;r<27;r+=.7)for(a=0;a<TAU;a+=.03)pu(cos(a)*r,-46+sin(a)*r,T(C.stein,.58-cos(a)*r/90-sin(a)*r/80+(r>24?-.2:0)+(sin(r*1.6)>.8?-.08:0)+zf(a*20|0,r|0,3)*.1,cos(a)*r+90,sin(a)*r+90));kl(0,-46,5,5,EI,{v:.6,rau:0});br(0,-46,20,-30,5,EI,.5,3);br(18,-30,34,-31,6,HO,.68,4,RU);balken(-38,4,-22,-44,8,.56,5);balken(38,4,24,-44,8,.48,6);
  br(-26,-8,26,-8,16,HO,.44,7,{zack:2});ka(-22,-16,44,4,E.wasser[4]);ka(9,-71,7,2,C.rot[3]);ka(12,-69,2,9,C.rot[2]);ta(-2,-93,112,29,Z1('stumpf1','stumpf2'),B2(d.k%20,-.03))},
 // Worfeln: das Korn geht nach links, der Rest auch an jemanden
 sieb:function(d){var i,a;for(i=-1;i<2;i++)br(i*42,2,i*6,-126,6,HF.holz,.5,i+4,RU);se(-6,-118,-28,-86,0,2);se(6,-118,28,-86,0,2);kl(0,-84,34,11,E.korb,{v:.56,rau:0});kl(0,-87,30,8,FA.korn,{v:.66,rau:.1});for(i=0;i<44;i++)pu(zf(i,1,3)*50,-74+hs(i,2,3)*36,FA.korn[4+i%4]);
  korb(-50,2,52,34,2,FA.korn);korb(56,2,38,22,1,C.stroh);ta(-50,-6,48,15,Z1('sein'),B2(3));ta(57,-4,46,13,Z1('dein'),B2(4,.06));heu(74,2,20,5,5,40)},
 muehle:function(d){var j,i;kl(0,-6,44,13,C.stein,{v:.42,rau:.08});for(j=0;j<15;j++)for(i=-34;i<=34;i++)pu(i,-14-j+abs(i*i)/260,T(C.stein,.56-i/34*.22+(j>12?.2:0)+ro(i/5,j/3,4)*.24,i+90,j));kl(0,-30,34,9,C.stein,{v:.66,rau:.04});kl(0,-31,8,3,DK,{v:.2,rau:0});br(24,-32,25,-62,5,HO,.68,3,RU);for(i=0;i<60;i++)pu(zf(i,1,4)*86,-7+hs(i,2,4)*9,E.weiss[3+i%3]);ta(-4,-4,104,16,Z1('mahl'),B2(d.k%20,.02))},
 hocken:function(d){var g=1.2+hs(d.k,1,1)*.3;hocke(0,0,g,d.k)},
 stein:function(d){var g=.8+hs(d.k,1,2)*.4;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-24*g,34*g,28*g,d.k,.54);for(var i=0;i<9;i++)hal(-44+i*11,3,14+hs(i,3,d.k)*8,zf(i,4,d.k)*2,i)},
 baum:function(){}};
function rad(x,y,r,v){var a,q;for(a=0;a<TAU;a+=.02)for(q=r-6;q<r;q+=.8)pu(x+cos(a)*q,y+sin(a)*q,T(q>r-2?EI:HO,v-cos(a)*.1-sin(a)*.2,cos(a)*q+90,sin(a)*q+90));for(q=0;q<4;q++)br(x-cos(q*.785)*(r-4),y-sin(q*.785)*(r-4),x+cos(q*.785)*(r-4),y+sin(q*.785)*(r-4),4,HO,v+.06,q);kl(x,y,5,5,HO,{v:v+.2,rau:0});kl(x,y,2,2,EI,{v:.7,rau:0})}
function laib(x,y,w,h){kl(x,y-h*.5,w,h*.7,E.brot,{v:.6,rau:.05,unten:y});for(var i=-1;i<2;i++)for(var j=0;j<h*.6;j++)pu(x+i*w*.45+j*.6,y-h*.95+j,E.brot[6])}
function korb(x,y,b,h,voll,r){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++)pu(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j<4?.14:0),i+80,j))}kl(x,y-h,b/2-1,b*.13,DK,{v:.3,rau:0});if(voll)kl(x,y-h-(voll>1?b*.07:0),b*.46,b*(voll>1?.2:.1),r,{v:.62,rau:.14,k:voll,unten:y-h+b*.1})}
// Strohdiemen: Kegel aus Lagen um eine Stange
function diemen(x,y,g,k){balken(x+4*g,y-150*g,x,y-262*g,8*g,.5,k);var h=232*g;for(var j=0;j<h;j++){var t=j/h,w=g*(t<.36?112-pow(1-t/.36,2)*26:112*pow((1-t)/.64,.8)+5);for(var i=-w-3;i<=w+3;i++){var u=i/w,f=rau(i/(1.5+(1-abs(u)))+90,(j+u*u*22)/26+90,k);if(abs(u)>1+(f-.5)*.16)continue;var la=((j+u*u*26+rau(i/9+40,3,k)*12)/(27*g))%1;pu(x+i,y-j,T(KT?FA.korn:C.stroh,.6-u*.27+(f-.5)*.62-(la<.16?.2:la>.84?-.08:0)-(j<8?.16:0),i+300,j+300))}}
 heu(x,y-h*.96,12*g,9*g,k,50);for(i=0;i<3;i++)se(x-w0(g,i),y-(96+i*46)*g,x+w0(g,i),y-(96+i*46)*g,14*g,3)}
function w0(g,i){return[108,79,46][i]*g}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function steckt(t,u,b,h,k){br(0,3,1,-34,5,HO,.5,k||1);ta(0,-34-h,b,h,Z1(t,u),B2(k||4,zf(k||4,1,1)*.08))}
var KLEIN={
 galgen:[1216,384,80,70,function(){var i;br(-30,0,-30,-46,5,HF.holz,.56,1,RU);br(32,0,32,-46,5,HF.holz,.46,2,RU);br(-36,-46,38,-47,5,HF.holz,.62,3,RU);br(-22,-6,24,-6,5,HO,.6,4);for(i=0;i<4;i++)ka(24+i*3,-6+i*2,4,2,HO[5]);ka(-20,-5,3,6,HO[3]);ka(18,-5,3,6,HO[3]);ta(0,-74,88,26,Z1('galgen1','galgen2'),B2(6,.02))},1],
 kreisschild:[1500,1412,120,70,function(){steckt('kreis1','kreis2',122,28,9)},1],
 kreisbrett:[1800,1346,90,16,function(){br(-36,-3,34,-6,9,BB,.6,2,{zack:2});se(-30,-7,30,-9,12,2);sandale(-52,2)},1],
 korn:[1108,742,60,34,function(){br(-1,3,0,-8,20,C.stein,.5,2);kl(0,-13,14,5,C.rot,{v:.6,rau:.05});ka(-13,-11,2,2,C.bronze[6]);ka(12,-11,2,2,C.bronze[6]);kl(0,-17,3,1.8,FA.korn,{v:.9,rau:0});ta(0,-4,70,12,Z1('anteil'),B2(3))},1],
 stuhl:[1330,700,60,100,function(){balken(0,4,0,-58,8,.5,1);br(-13,-58,14,-59,6,HO,.7,2);br(-12,-59,-12,-88,4,HO,.62,3);br(12,-59,12,-88,4,HO,.52,4);br(-13,-84,13,-85,6,HO,.66,5);br(-13,-74,13,-75,4,HO,.6,6);br(-11,-56,-13,-44,3,HO,.5,7);br(11,-56,13,-44,3,HO,.46,8);ta(0,-34,96,28,Z1('stuhl1','stuhl2'),B2(7,-.02))}],
 stoecke:[1900,770,110,56,function(){for(var i=0;i<5;i++){var x=-44+i*21,h=[12,20,28,36,42][i];br(x,0,x,-h,3,HO,.7,i,RU);if(i>1)for(var a=0;a<3.2;a+=.12)ka(x+5-cos(a)*5,-h-sin(a)*5,3,2,HO[7]);else{pu(x-2,-h,E.laubA[7]);ka(x+1,-h-2,3,2,E.laubA[6])}kl(x,1,7,3,FA.grund,{v:.4})}ta(4,-2,84,14,Z1('stock'),B2(6,.02))}],
 hut:[640,716,60,40,function(){for(var i=0;i<7;i++)hal(-8+i*3,-6,18+hs(i,1,3)*9,zf(i,2,3),i);kl(0,-4,20,5,C.stroh,{v:.56,rau:.06});kl(0,-10,10,8,C.stroh,{v:.64,rau:.05,unten:-5});ka(-10,-8,21,2,C.rot[3]);for(i=0;i<4;i++)hal(-5+i*3,-14,12+i*2,.5,i+8);ta(0,6,84,13,Z1('hut'),B2(4,.03))}],
 mittag:[236,652,110,70,function(){steckt('mittag1','mittag2',122,28,5)}],
 uhr:[1070,560,70,44,function(){kl(0,-5,28,10,C.stein,{v:.6,rau:.03});br(0,-6,9,-26,4,C.bronze,.6,1,{spitz:6});for(var i=0;i<14;i++)du(-3-i,-6+i*.3,.5);ta(0,2,90,13,Z1('uhr'),B2(9,-.02))}],
 sackfuss:[1562,812,90,50,function(){sack(0,-3,1.25,5);sandale(-5,3);ta(2,-20,86,13,Z1('nur'),B2(3,.05))}],
 kreuz:[1066,1396,110,110,function(){var i;balken(0,4,0,-104,8,.5,1);balken(-42,-78,42,-80,7,.56,2);for(i=0;i<9;i++){br(-42,-78,-50-hs(i,1,2)*8,-84+i*2,2,C.stroh,.6,i);br(42,-80,50+hs(i,3,2)*8,-86+i*2,2,C.stroh,.56,i)}ta(0,-62,100,30,Z1('scheuche1','scheuche2'),B2(8,.04));heu(4,0,18,4,2,40)},1],
 mohn:[884,686,50,44,function(){for(var i=0;i<5;i++){br(0,-14,-13+i*7,-32-i%2*6,1.6,E.laubA,.6,i);kl(-13+i*7,-34-i%2*6,4.6,4,C.rot,{v:.6,rau:.2,k:i});pu(-13+i*7,-34-i%2*6,DK[0])}kl(0,-8,9,8,C.leder,{v:.6,rau:.04});ka(-5,-18,10,4,LE[5]);ka(-6,-19,12,2,LE[6]);ta(0,3,96,13,Z1('mohn'),B2(5,-.02))}],
 rechen:[930,1262,90,24,function(){br(-44,-2,26,-8,4,HO,.66,1,RU);br(27,-18,30,2,6,HO,.5,2);for(var i=0;i<6;i++)if(i!==3)br(29,-17+i*3.4,33,-24+i*3.4,2,HO,.7,i);ka(35,-9,4,4,KN[6]);ta(-14,6,70,13,Z1('tritt'),B2(4))}],
 scheibe:[1824,706,70,44,function(){for(var a=0;a<TAU;a+=.03)for(var r=3;r<11;r+=.8)pu(20+cos(a)*r,-8+sin(a)*r*.7,T(KN,.7-cos(a)*.14-sin(a)*.2,a*20,r));for(var i=0;i<4;i++){kl(-32+i*11,-6,5,5,KN,{v:.66,rau:.05});ka(-33+i*11,-13,3,4,KN[4])}ta(-4,8,98,13,Z1('scheibe'),B2(4,.02))}],
 einkorn:[762,846,90,62,function(){steckt('fund1','fund2',94,28,6)}],
 saat:[976,900,120,44,function(){for(var i=0;i<3;i++){var x=-46+i*28;kl(x,-11+i,8,15-i,E.brot,{v:.62,rau:.05,k:i,unten:0});for(var j=0;j<3;j++)se(x-5,-6-j*6,x+4,-9-j*6,0,1);kl(x,1,11,4,FA.grund,{v:.4,k:i})}br(60,3,60,-20,4,HO,.5,2);ta(56,-34,68,26,Z1('saat1','saat2'),B2(3,.03))}],
 grab:[1896,1236,90,60,function(){kl(0,-20,24,24,C.stein,{v:.56,rau:.03,unten:2});kl(0,3,34,6,FA.grund,{v:.4,rau:.2});ta(0,-30,78,27,Z1('grab1','grab2'),B2(7,-.03));br(30,2,42,-30,3,HO,.6,3,RU)},1],
 steuer:[618,1270,100,64,function(){br(0,3,0,-22,13,C.stein,.5,2);br(-20,-24,20,-24,7,C.stein,.64,3);laib(0,-27,16,14);for(var i=0;i<TAU;i+=.1)if(sin(i)<.2)ka(cos(i)*23,-29+sin(i)*24,1,2,E.schnee[4]);ta(0,-8,112,26,Z1('zehnt1','zehnt2'),B2(5))}],
 kissenstein:[1590,926,60,24,function(){fels(0,-8,18,11,3,.56);ka(-14,-19,26,4,C.rot[4]);ka(-14,-16,26,2,C.rot[2]);ta(2,4,72,12,Z1('bett'),B2(2,.03))}],
 schaedling:[1120,474,70,40,function(){ka(-16,-14,34,2,HO[6]);ka(-14,-12,2,12,HO[4]);ka(14,-12,2,12,HO[4]);kl(0,-16,6,2.6,E.gelb,{v:.7,rau:0});ka(-9,-17,1,4,EI[6]);ka(9,-17,1,4,EI[6]);ka(-24,-8,6,2,HO[5]);ka(-24,-14,1,14,HO[5]);ta(0,2,82,13,Z1('henker'),B2(3,-.02))}],
 flegelbruch:[1150,660,70,16,function(){br(-30,-2,6,-6,4,HO,.66,1,{rund:1,zack:4});br(14,-3,32,0,6,HO,.56,2,{rund:1,zack:5})}],
 wetzstein:[700,590,40,12,function(){br(-12,-3,12,-5,6,C.stein,.6,1);ka(-2,-7,4,2,C.rot[2])}],
 gabel:[1560,600,80,16,function(){br(-36,-2,14,-7,4,HO,.66,1,RU);[-4,0,4].forEach(function(q){br(14,-7+q*.6,36,-9+q*1.4,2.6,HO,.7,q+9,RU)})}],
 sichel:[540,880,50,18,function(){br(-20,-2,-6,-5,5,HO,.6,1,RU);for(var a=2.6;a>-.6;a-=.03)ka(8+cos(a)*13,-6-sin(a)*9,2,3,EI[a>1.4?6:4])}],
 strick:[1390,870,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)ka(cos(a)*r,-8+sin(a)*r*.42-(16-r)*.2,2,3,C.seil[(a*9|0)%3+2]);se(14,-6,28,0,3,3)}],
 korbleer:[1210,1180,60,34,function(){korb(0,0,32,24,0)}],
 krug:[356,1080,40,30,function(){kl(0,-9,9,9,E.brot,{v:.62,rau:0});ka(-4,-22,8,6,E.brot[3]);ka(-5,-23,10,2,E.brot[5]);kl(15,-1,9,2,E.wasser,{v:.6,rau:.1})}],
 garbeliegt:[1290,1002,80,24,function(){br(-30,-5,16,-8,15,C.stroh,.6,3,{zack:7});for(var i=0;i<14;i++)hal(16+i,-1-i%8,11,5,i);se(-4,-15,-4,0,0,4)}],
 zahn:[1186,1108,40,18,function(){laib(0,0,13,11);ka(9,-8,3,4,KN[6]);ka(5,-10,2,3,KN[6]);ka(12,-3,3,2,FA.korn[1])}],
 muenze:[1450,796,16,8,function(){kl(0,-3,4,2.6,C.bronze,{v:.7,rau:0});ka(-1,-4,2,1,C.bronze[7])}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: große Halme, Garben und Steine am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[60,330,640,1330,1680,1990].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(320,130,160,108,function(){if(i%3===1)fels(-10,-10,40+hs(i,S.s,71)*14,28,i+40+S.s,.38);else if(i%3===0)garbe(-60,8,1.7,i,.5);
  for(var j=0;j<44;j++){var X=-146+j*6.7+zf(i,j,2)*6,h=42+hs(i,j,3)*34,n=.3+zf(i,j,4)*.9;for(var a=0;a<h;a++){var q=a/h,e=a>h-17,x=X+n*q*q*h*.4;ka(x-(e?1:0),12-a,e?4:2,1,FA.korn[max(0,min(6,(e?3+(a>>1&1)*2:.6+q*2.4)+zf(j,5,i)*1.6|0))]);if(e&&a%4===0){pu(x-2,11-a,FA.korn[6]);pu(x+4,10-a,FA.korn[5])}}}},{umriss:1,schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Säcke auf der Laderampe des Speichers (Bretter auf Pilzsteinen), höchstens 108 × 74 ──
function saecke(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;pilz(-36,5,11,1,.62);pilz(36,5,11,2,.62);if(f===2){sack(-33,-13,1.02,1);sack(-10,-13,1.06,2);sack(14,-13,1.02,3);sack(36,-13,.98,4);sack(-20,-38,.86,5,{n:.05});sack(12,-38,.86,6,{n:-.06})}
  else if(f===1){sack(-31,-13,1,1);sack(-6,-13,1.02,2,{auf:1})}
  for(i=0;i<2;i++)br(-50,-12+i*5,50,-12+i*5,6,HO,.64-i*.1,i+3,{zack:2,nagel:[14,84]});if(f===2){sack(2,4,.92,7,{auf:1});sack(28,5,.84,8,{n:.04})}else if(f===1){br(12,-15,36,-17,8,E.sack,.56,3,{zack:3})}
  else{br(-38,-15,-8,-17,7,E.sack,.6,3,{zack:4});ka(-26,-18,7,3,C.rot[2]);kl(20,-15,8,2.4,FA.korn,{v:.6,rau:.2})}
  for(i=0;i<16+f*10;i++)pu(zf(i,1,5)*90,4+hs(i,2,5)*5,FA.korn[4+i%4])},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,h=S.L;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Weizen wogt: zwei Büschel am Rand legen sich in den Wind
 [[1178,966],[250,776]].forEach(function(p,k){if([-44,0,44].some(function(q){return mat(p[0]+q,p[1]-6)!==2}))return;teil(p[0],p[1],128,52,64,45,8,7,1.4+k,false,function(i){for(var y=-18;y<4;y+=4)for(var x=-52-hs(y+30,1,k)*5;x<50;x+=4.4){if(hypot(x/52,(y+8)/14)>1.05)continue;var w=sin(i/8*TAU-x/26)*sin(i/8*Math.PI)*1.3;halm(pu,x+zf(x+90|0,y+30,3)*3,y,20+hs(x+90|0,y+30,4)*9,.3+w,FA.korn,zf(x+90|0,y+30,5)*1.6+w*.5)}})});
 // Spreu fliegt von der Tenne
 teil(h[0].x+84,h[0].y-26,136,52,26,44,8,8,1.6,false,function(i){if(!i)return;for(var j=0;j<64;j++){var q=(hs(j,1,3)+i/8)%1;if(q>i/8+.35)continue;ka(-20+q*128+zf(j,2,3)*18,4-sin(q*2.6)*42*(.4+hs(j,3,3)*.6)+zf(j,4,3)*8,j%3?2:3,1,FA.korn[4+j%4])}});
 // Speichertür schlägt: offen nach links, dann zu, dann wieder auf
 if(D[3].typ==='speicher')teil(D[3].x,D[3].y-48,132,90,92,87,7,9,4.2,false,function(i){var w=[-50,-46,-26,30,64,20,-34][i],n=5,a=min(-35,-35+w),c=max(-35,-35+w);for(var j=0;j<n;j++)br(a+(c-a)*(j+.5)/n,1,a+(c-a)*(j+.5)/n,-82+(w<0?(j-n)*1.2:0),(c-a)/n+2,HF.brett,(w>0?.62:.46)+zf(j,1,2)*.14,j+3);[-66,-20].forEach(function(y){br(a+2,y,c-2,y,6,HF.holz,.6,y+99)});kl(-35+w*.84,-42,3,3,EI,{v:.6,rau:0})},1);
 // Drei Schlingen für Mäuse, unbenutzt
 teil(1216,384-44,60,34,30,2,6,5,2.2,false,function(i){[-16,0,16].forEach(function(x,j){var a=sin(i/6*TAU+j)*.3*(i?1:0),X=x+sin(a)*14;se(x,0,X,13,0,2);for(var q=0;q<TAU;q+=.12)pu(X+cos(q)*4.4+sin(a)*3,18+sin(q)*5.4,C.seil[5])})},1);
 return L}

G.AT3BETRIEBPLATZ.melde({id:'wheat-farm',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b);BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);felder(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'wheat',x:806,y:1040,r:40,male:function(g,f,h){an(h||H);fassung(b);saecke(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:TOR+64,y:260,r:280,farbe:f,kraft:k},{x:501,y:300,r:170,farbe:f,kraft:k*.8},{x:TOR+118,y:322,r:60,farbe:f,kraft:k*.7}]}:{}}
});
function fassung(b){FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[b.fassung]||H.FASSUNG['gruen']}
})(typeof self!=='undefined'?self:globalThis);
