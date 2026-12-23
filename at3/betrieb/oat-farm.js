// WAS DIE DATEI TUT: Kampfbild „Oat Farm“ (RZ31, RAUBZUG_FAHRPLAN.md): Pferde zuerst. Dann die Familie. Maßstab und Licht von iron-mine.js, Punktzeichner nach wheat-farm.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js); dinge() rechnet auch im Kampfkern. Himmel, Hügel, Boden Punkt für Punkt in einen Puffer Z, Licht von links oben.
//  oben (Fuß bei fuss(x), hinter der Kampffläche): Schuppen, Pferdepalast mit drei Räumen, winzige Kate, Haferkasten, Hufeisen, Krankenliste, Trockengerüst
//  Boden: Teppich vom Palast zur Futterkiste (Hufe darauf, nackte Füße daneben), Haferreihen auf den Betrachter zu, Rinnsal vom Trog zum Pferdebad. Pferde sieht man nie.
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,PI=Math.PI,TAU=PI*2,C,FA,KN,HO,EI,LE,BB,GN,TR,KT,HF,RU={rund:1},GL={v:.6,rau:0},GD,SM,HA,WA,TB,ST,WS,RO,PZ,SR,SA,SL,SN,GE,RI;
var sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2;
// ka Kasten, kl Klumpen, pu Punkt, ta Schild, se Seil, br Brett; tz helles Schild (Breite von selbst); bk Balken, qd Quader, hu Hufeisen, qu Quaste; Farben: KN Knochen, HO Holz, EI Eisen, LE Leder, BB bleiches Holz, DK dunkel, GD Gold, SM Samt, HA Hafer, WA Wasser, TB trübes Wasser, ST Stein, WS weiß, RO rot, PZ Putz, SR Stroh, SA Sack, SL Schlamm, SN Schnee, GE gelb, RI Rinde; GL glatter Klumpen; ro und zf Rauschen und Zufall um 0; GN, TR, KT Fassung
function Z1(a,b){var L=[[H.t(a),1]];if(b)L.push([H.t(b),1]);return L}function B2(k,s){return{r:BB,k:k,schief:s}}
function ro(x,y,k){return rau(x+40,y+40,k)-.5}function zf(a,b,c){return hs(a,b,c)-.5}
function an(h){H=h;C=h.C;KN=C['knochen'];HO=C['holz'];EI=C['eisen'];LE=C['leder'];BB=C['bleich'];ST=C['stein'];RO=C['rot'];SR=C['stroh'];GD=E['gold'];SM=E['samt'];WA=E['wasser'];TB=E['truebe'];WS=E['weiss'];PZ=E['putz'];SA=E['sack'];SL=E['schlamm'];SN=E['schnee'];GE=E['gelb'];RI=E['rinde']}
function ka(x,y,b,h,c){H.kasten(x,y,b,h,c)}function kl(x,y,a,b,r,o){H.klumpen(x,y,a,b,r,o)}function pu(x,y,c){H.punkt(x,y,c)}function ta(x,y,b,h,z,o){z.forEach(function(q){b=max(b,q[0].length*6.5*q[1]+13)});H.schild(x,y,b,h,z,o)}function tz(x,y,a,b,k,s){ta(x,y,0,b?27:13,Z1(a,b),B2(k,s))}function du(x,y,f){H.dunkel(x,y,f)}function se(a,b,c,d,h,w){H.seil(a,b,c,d,h,w)}
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wasser:F('1c2f38 27434d 355a63 47747b 659396 93b8b4 c9dfd8'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),putz:F('6d6354 8a7f6d a89c87 c3b8a2 d8cfbb e9e2d1 f6f1e4'),weiss:F('9a968c b9b5a9 d3cfc3 e6e3d9 f3f1ea fdfcf8'),lehm:F('5b4a35 77634a 93805f ab9876 c0af8e d2c4a6 e2d8c0'),blau:F('1d2c5c 2b3f8c 3b55a8 5872c4 7f9ae6'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),
 truebe:F('2a2a22 38392e 4a4c3e 5e6252 747a69 95a094 c3cfc6'),schlamm:F('1b120b 281b11 372618 47321f 594029 6d5036 866649'),ziegel:F('3a130c 551c12 72291a 8d3824 a64a2f bd6141 d2825e'),samt:F('2b0a10 451019 611924 7d2430 97343e af4c50 c86c68'),teppich:F('3a1517 4e1d1d 632726 773330 89423b 9b5449 ad6a5a'),gold:F('4a2e10 7a5117 a87722 cf9f35 e9c55c f8e59a fffbe0'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),sack:F('43311c 5e4729 7a6038 957a4a ac925f c1a977 d5c092 e6d6b0'),brot:F('3a1a08 5e2e0e 854616 a86222 c58038 daa054 ecc584'),
 rinde:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d'),birke:F('2a2826 57534e 8b877f b3afa5 cfcbc0 e3e0d6 f3f1ea'),laubA:F('14230f 1d3413 2a4a1b 386024 4a772d 5f8e3a 78a54b 95bb60 b2ce7c'),laubB:F('2a2a12 3e3f1a 545624 6d6e30 86873f 9f9f52 b6b568 cbc983 dedba0'),
 tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
// korn: stehender Hafer, unten grün, oben blass · huegel: je Hügel reif, Klee, Brache
var FASS={
 gruen:{grund:F('2c2115 3f3020 543f2a 685036 7c6244 907554 a48a68 b8a07e'),stoppel:F('544c2c 6a6039 80744a 93875a a5996a b7ab7d cabf93 ddd4ad'),klee:F('38421f 495428 5b6633 6d773f 7f884d 92995e a7ac75'),korn:F('3a451f 5b622d 857e40 aea05c cbbc80 dfd2a2 eee5c2 fbf6e2'),pfad:F('2f2216 42311f 55412b 685138 7b6246 8e7455 a28868 b79e7e'),gras:F('22350f 30491a 415d22 536f2c 678339 7e9849 98af60'),
  fern:['7d9fae','5f8792','4b7472'],huegel:['bdb780 cdc791 dcd7a5 ebe7be','567f3e 658f49 77a056 8bb167','8d8a55 9e9a63 aeaa74 bebb87'],baum:['pappel','pappel2','pappel']},
 trocken:{grund:F('4e2f1b 65402a 7c5238 926547 a67857 b88c69 c9a17e d9b797'),stoppel:F('74603a 8b754a a18a5b b59d6d c6af7f d5c092 e2d0a8 efe0c0'),klee:F('5a5228 6f6533 847940 988c4f aa9f60 bbb173 ccc38a'),korn:F('5c5a2c 7b773f 9d9658 bcb074 d2c691 e3d9ad f0e9ca fcf8e6'),pfad:F('4a2d1b 603d26 765033 8b6343 9e7654 b18a67 c39f7c d4b594'),gras:F('5c4b20 766129 8f7936 a69047 bba65a cfbb70 e2d08c'),
  fern:['c9a078','a97d59','8a6b4a'],huegel:['d0c18c dccf9e e7dcb2 f2e9c8','9a924f aaa25e bab26f c9c283','b98f5f c89f6e d6b080 e3c296'],baum:['akazie','pappel2','akazie']},
 kalt:{grund:F('2b2520 3c342d 4e453c 60564b 73695c 887d6f 9c9284 b2a99c'),stoppel:F('4c473b 615b4d 767061 8a8574 9e9988 b1ad9d c4c1b3 d6d4c9'),klee:F('323e38 424f47 536158 65746a 78877c 8c9a8f a2aea4'),korn:F('4b4f3f 666a56 848670 a3a28c bdbba6 d2d0be e4e3d6 f5f5ee'),pfad:F('241b16 34291f 463930 584a3f 6b5c50 7f7063 948578 a99c8f'),gras:F('36443a 47574b 5a6a5c 6d7d6e 819182 97a596 afbaad'),
  fern:['a3b2c4','8595a9','64748a'],huegel:['b9b8a5 c7c6b5 d5d5c7 e2e2d8','6d8482 7f9593 93a7a4 a8b9b6','b4bdc0 c4ccce d2d9da e0e6e6'],baum:['tanne','birke','tanne2']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'goepel',x:w===4?j(530,8):j(420,12),y:j(596,8),r:54,mb:245,mh:240},
  {typ:'salon',x:w===4?j(566,6):j(500,8),y:w===3?j(1010,6):j(1068,8),r:50,mb:206,mh:246},
  {typ:'trog',x:j(1238,8),y:j(540,6),r:54,mb:340,mh:196},
  {typ:'futter',x:j(870,12),y:j(556,8),r:34,mb:172,mh:172},
  {typ:'waage',x:j(322,10),y:j(930,8),r:46,mb:246,mh:238},
  {typ:'denkmal',x:j(1716,18),y:j(934,10),r:38,mb:160,mh:192},
  {typ:'decken',x:j(1800,8),y:j(1094,10),r:40,mb:228,mh:134}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'schuppen',x:140,y:372,mb:310,mh:300},{typ:'palast',x:PX,y:374,mb:650,mh:470},{typ:'kate',x:938,y:372,mb:220,mh:250},{typ:'kasten',x:1192,y:374,mb:390,mh:400},{typ:'eisen',x:1467,y:370,mb:230,mh:300},{typ:'krank',x:1674,y:370,mb:220,mh:290},{typ:'harfe',x:1900,y:376,mb:320,mh:400}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?660:680)+z()*40,n=0;y<(w===3?1180:1370);y+=130+z()*60,n++){var t=z();D.push({typ:n%2?(t<.6?'garben':'stein'):'baum',art:AR[(n+i*2+(t*3|0))%AR.length],x:round(n%2?(i?1936+z()*90:50+z()*90):i?2040+z()*50:z()*40-4),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
var PX=566,TOR=1192;
function fuss(x){return 344+6*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*12}
// Weg der Leute: Haferkasten → Futterkiste → Karren
var WEG=[[TOR,370],[1150,440],[1040,640],[1000,800],[900,950],[840,1050],[900,1130],[1010,1180]];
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

function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,SN[y-t<6?5:3])}}});}
// Drei Hügel voller Felder: Hafer, Klee, Brache; Furchen folgen dem Hang, dazwischen Hecken und winzige Garben
function felder(b){var x,y,s=S.s,W=FA.huegel.map(F);
 [0,1,2].forEach(function(i){var t=new Float32Array(B0),br=[150,210,300][i];for(x=0;x<B0;x++)t[x]=[178,220,268][i]+sin(x/[230,310,250][i]+s%7+i*2)*[20,17,12][i]+(rau(x/90,i,s+20)-.5)*16;
  for(x=0;x<B0;x++)for(y=max(0,t[x]|0);y<362;y++){var d=y-t[x],q=(x+d*(i&1?1.5:-1.3)+(rau(x/60,y/30,s+21)-.5)*24)/br+7,f=floor(q),g=q-f,a=hs(f,i,s+23),art=a<.5?0:a<.8?1:2,ri=(d+(x-B0/2)*(hs(f,i,s+24)-.5)*.1+400)/(4+i*2.4),v=.66-d/(110+i*40)+(rau(x/(22+i*8),y/6,s+22+i)-.5)*.3+(ri%1<.36?-.17:.05)+zf(x>>1,y>>1,s+26)*.14+(d<3?.2:0)+(hs(f,i,s+25)-.5)*.16;
   if(g<.02+i*.004){P(x,y,T(TR?E.laubB:KT?E.tanne:E.laubA,.42+zf(x>>1,y>>1,4)*.4,x,y));continue}P(x,y,T(W[art],v,x,y));if(KT&&rau(x/40,y/9,s+27)>.56)P(x,y,SN[3+(ri%1>.4?1:0)])}
  // Hecken und Bäume auf der Kuppe
  if(i<2)for(var j=0;j<46;j++){x=hs(j,i,s+30)*B0;if(rau(x/140,i,s+31)<.52)continue;var g=(5+hs(j,i,s+32)*8)*(1+i*.6);oval(x,t[min(B0-1,x|0)]-g*.5,g*1.5,g,function(a,c,u,w,e){if(e>.7&&hs(a>>1,c>>1,j)<.4)return;P(a,c,T(TR?E.laubB:KT?E.tanne:E.laubA,.5+i*-.08-u*.2-w*.3+zf(a>>1,c>>1,j)*.3,a,c))})}
  for(j=0;j<70;j++){x=hs(j,i,s+33)*B0|0;y=t[x]+8+hs(j,i,s+34)*50;var q=floor((x+(y-t[x])*(i&1?1.5:-1.3))/br+7);if(hs(q,i,s+23)<.5||hs(q,i,s+23)>.8)continue;for(var c=0;c<5+i*3;c++)for(var a=-c*.45;a<=c*.45;a++)P(x+a,y-5-i*3+c,HA[a<0?6:4])}})}
var BAUM={};
function baumbild(art,b){var k=art+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){var v=/2$/.test(art)?17:3;BAEUME[art.replace('2','')](v)},{schnee:/tanne/.test(art)?(b.schnee?7:KT?4:0):b.schnee?5:0})}
function reihe(g,b){var A=FA.baum;[[26,316,0],[232,306,1],[884,304,2],[1000,300,1],[1352,304,0],[1392,310,2],[1570,304,1],[1780,306,0],[2050,318,2]].forEach(function(p){var B=baumbild(A[(p[2]+S.s)%A.length],b),q=.6+hs(p[0],S.s,4)*.2;g.save();g.translate(round(p[0]+zf(p[0],S.s,3)*24),p[1]);g.scale(q,q);H.schatten(g,B,0,0,null,.2);g.drawImage(B.c,-B.ax,-B.ay);g.restore()})}

// ── Boden ──
var MAT,BAD=[1500,1290,196,66];
function rinne(){var L=S.L[2];return[[L.x+40,L.y+10],[L.x+96,L.y+110],[1346,790],[1396,960],[1412,1100],[1476,1236]]}
// wo der Hafer noch steht (> 0): Ränder, vorn, ein paar Inseln
function hafer(x,y){var r=min(x,B0-x),v=max(124-r+(rau(y/90,x<1040?1:2,S.s+3)-.5)*150,y-1368+(rau(x/130,3,S.s+3)-.5)*66);
 [[250,772,120,46],[1836,610,120,56],[1190,966,96,34],[270,1262,190,54],[1890,1250,130,60]].forEach(function(p,i){v=max(v,(1-hypot((x-p[0]-zf(i,S.s,8)*60)/p[2],(y-p[1])/p[3]))*60)});return v+(rau(x/46,y/26,S.s+4)-.5)*34}
// Teppich: Mitte und halbe Breite in Zeile y
function tepp(y){var t=max(0,min(1,(y-400)/560));t=t*t*(3-2*t);return PX+232*t+5*sin(y/37)}
function tbreit(y){var t=max(0,min(1,(y-400)/560)),m=232*6*t*(1-t)/560;return 21*sqrt(1+m*m)}
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,L=S.L,RN=rinne();for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=46-strecke(WEG,x,y)+rau(x/70,y/60,s+1)*36;function um(q,r,a,c){pf=max(pf,r-hypot((x-q.x)*a,(y-q.y)*c)+rau(x/40,y/30,s+2)*20)}
  if(y<1000)pf=max(pf,34-abs(x-tepp(y)-6)+rau(x/60,y/50,s+3)*34);
  um(L[1],60,.52,1.4);um(L[4],52,.5,1.3);um(L[3],34,.56,1.4);um(L[5],36,.6,1.4);um(L[6],40,.5,1.4);um({x:850,y:1056},84,.46,1.05);um({x:PX,y:392},76,.24,1.4);um({x:TOR,y:392},70,.32,1.5);um({x:940,y:384},40,.4,1.5);if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);var mi=min(1,hypot((x-1040)/760,(y-800)/360)),d=hypot((x-L[0].x)/160,(y-L[0].y)/66);
  var bad=S.w===3?-60:60*(1.34-hypot((x-BAD[0])/BAD[2],(y-BAD[1])/BAD[3])),ma=max(74-hypot((x-L[2].x)*.5,(y-L[2].y-10)*1.15),32-strecke(RN,x,y),bad)+(rau(x/50,y/30,s+7)-.5)*44;
  fe[1][o]=max(-60,min(60,hafer(x,y)-max(0,pf+16)*1.6-max(0,1.25-d)*90-max(0,ma+20)*2));
  fe[2][o]=rau(x/170,y/90,s+5)*.6+rau(x/50,y/30,s+6)*.4;
  fe[3][o]=max(-60,ma);
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.1+(1-mi)*.03-max(0,mi-.95)*.2;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,fk=1/reihB(y),fo=reihO(y);
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.stoppel,na=z[5]+(rau(x/75,y/75,s+80)-.5)*76,fu=((x-1040)*fk+fo+(a2-.5)*.16+200)%1;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*24?E.schlamm:WA;v=.34+(na<16?.2:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.8}
   else if(z[1]+fr*14>0){m=2;r=HA;v=.1+l3*.2+(a1-.5)*.12}
   else if(z[3]+fr*34>0){m=3;r=KT?FA.pfad:SL;v=(KT?.5:.7)-min(.26,(z[3]+fr*34)*.008)+l1*.34+l2*.5;if(l2<-.1&&z[3]>8)v-=.1;if(TR)v+=.14}
   else if(z[0]+fr*30>0){m=1;r=FA.pfad;v=.5+l1*.3+l2*.5+(a3-.5)*.1}
   else{if(z[2]+fr*.3>.68){m=4;r=FA.grund;v=.56}else{v=.5;if(fu>.5+(z[2]-.5)*.7+(a1-.5)*.4){r=FA.klee;v=.62+l3*.3+(a1-.5)*.16}}v+=(fu<.12?-.06:fu<.34?.04:0)+l1*.24+l2*.24+l3*.12+(a3-.5)*.1}
   if(schnee&&m!==5&&m!==2&&z[6]+fr*.24+(fu>.5?.05:-.03)>(m===1||m===3?.68:.48)){m=6;r=SN;v=.62+l2*.5+l1*.16}
   else if(KT&&!schnee&&(!m||m===4)&&z[6]+fr*.3+(fu>.5?.1:0)>.66){if(hs(x>>1,y>>1,9)<.5){r=SN;v=.22+l2*.4+l1*.3}}      // Reif im Klee
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.16;else if(m===6)v+=.1;else if(m===3)v-=.1;else if(n===3)v+=.1}}
   var df=y-F0[x];if(df<34)v-=.2*(1-df/34);v+=z[4];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
// Saatreihen laufen auf den Betrachter zu: Breite und Versatz je Zeile
function reihB(y){return 15+(y-320)*.0072}function reihO(y){return .5*sin(y/210+S.s%5)+.16*sin(y/67)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Ein Haferhalm: grüner Stängel, oben eine lockere Rispe, die Körner hängen seitlich herab; n = Neigung im Wind
function halm(p,x,y,h,n,r,hell){var a,R=h>13?11:6;for(a=0;a<h;a++){var q=a/h,X=x+n*q*q*h*.5,c=r[max(0,min(7,.4+q*3.6+hell|0))];p(X,y-a,c);if(h-a<R&&a%3===0){var s=a%2?1:-1,w=1+(h-a)*.3;p(X+s,y-a,c);var k=r[max(4,min(7,5.4+hell-s*.6|0))];p(X+s*w+n,y-a+1,k);p(X+s*w+n,y-a+2,k);if(R>6)p(X+s*w+n,y-a+3,r[max(2,min(6,3.6+hell|0))])}}p(x+n*h*.5+(n<0?-1:1),y-h+1,r[6])}
function liegend(x,y,a,n,c){for(var j=0;j<n;j++){P(x+cos(a)*j,y+sin(a)*j*.6,c);if(j&1)ton(x+cos(a)*j,y+sin(a)*j*.6+1,.76)}}
// Hufabdruck: Bogen, hinten offen; w = Laufrichtung
function hufab(x,y,w,f){f=f||.66;for(var a=-2.3;a<2.31;a+=.22){var X=x+cos(w+a)*4.6,Y=y+sin(w+a)*3.7;ton(X,Y,f);ton(X+1,Y,f)}ton(x,y,.9);ton(x-1,y+5,1.16);ton(x+1,y+5,1.12)}
function fussab(x,y,dx,dy,g){oval(x,y,(2+abs(dx)*2.2)*g,(1.6+abs(dy)*2.6)*g,function(e,f){ton(e,f,.72)});for(var a=-2;a<3;a++)ton(x+dx*5.4*g-dy*a*1.3*g,y+dy*5*g+dx*a*1.2*g,.66)}
function gang(W,ab,f){var l=null,c=0;kurve(W,function(x,y){if(l&&hypot(x-l[0],y-l[1])<ab)return;if(l){var dx=x-l[0],dy=y-l[1],d=hypot(dx,dy),sg=c&1?1:-1;f(x-dy/d*sg*6,y+dx/d*sg*5,dx/d,dy/d,c)}c++;l=[x,y]},700)}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,n,a,s=S.s,schnee=b.schnee,D=S.L[0],L=S.L[2],t;
 // Göpelkreis: in den Boden gelaufen. Außen große Füße, innen kleine
 oval(D.x,D.y,156,64,function(x,y,u,v,q){if(mat(x,y)===5||mat(x,y)===9)return;var g=sqrt(q)+(rau(x/18,y/10,s+61)-.5)*.1;if(g>.97)return;var r=g>.5&&g<.9,w=.6+(rau(x/26,y/12,s+60)-.5)*.34+(r?-.13:.04)+(g>.5&&g<.56?-.12:g>.86&&g<.93?.12:0)-v*.05;P(x,y,T(r?FA.pfad:FA.grund,w,x,y));MAT[y*B0+x]=8});
 for(i=0;i<66;i++){a=i/66*TAU;j=i&1?.78:.62;x=D.x+cos(a)*156*j;y=D.y+sin(a)*64*j;if(mat(x,y)===8)fussab(x,y,-sin(a),cos(a),i&1?1.05:.66)}
 // Stoppeln: helle Stummel in den Reihen, dazwischen Kleeblätter
 for(y=350;y<Z0;y+=6+z()*2){var B=reihB(y),O=reihO(y);for(j=-72;j<72;j++){x=1040+(j+.22-(O%1))*B+(z()-.5)*3;if(z()<.16)continue;m=mat(x,y);if(m===4&&z()<.6||m!==0&&m!==4)continue;n=3+z()*3|0;for(a=0;a<n;a++)P(x,y-a,FA.stoppel[min(7,3+a)]);if(n>4)P(x+1,y-n+2,FA.stoppel[6]);ton(x,y+1,.7);ton(x+1,y+1,.76)}}
 for(i=0;i<5200;i++){x=z()*B0;y=356+z()*1080;m=mat(x,y);if(m!==0||rau(x/90,y/60,s+63)<.42)continue;var c=FA.klee[3+(i%4)];P(x-1,y,c);P(x+1,y,c);P(x,y-1,FA.klee[6]);ton(x,y+1,.74);if(GN&&!schnee&&i%23===0){P(x,y-2,SM[6]);P(x+1,y-2,SM[5]);P(x,y-3,WS[4])}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m>1&&m!==4)continue;liegend(x,y,z()*3.1,4+z()*7,HA[4+i%3])}
 [[TOR,390,170,22,420],[150,388,120,16,160],[PX+170,390,90,14,240],[1900,392,140,24,420],[830,1056,96,28,320]].forEach(function(p){for(i=0;i<p[4];i++){a=z()*TAU;n=sqrt(z())*(1+z()*.4);x=p[0]+cos(a)*n*p[2];y=p[1]+sin(a)*n*p[3];if(mat(x,y)>4&&mat(x,y)!==6)continue;liegend(x,y,z()*3,4+z()*7,HA[4+(i%4)])}});
 for(i=0;i<130;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3,ST,i)}
 // Pfützen im Matsch und das Rinnsal vom Trog zum Bad
 function pf(x,y,a,c,k){oval(x,y,a*1.3,c*1.4,function(X,Y,u,v){if(mat(X,Y)===9||mat(X,Y)===5)return;var r=hypot(u*1.3,v*1.4)+(rau(X/14,Y/7,k+30)-.5)*.6;if(r<.9){P(X,Y,T(TB,.5+v*.2+(rau(X/24,Y/3.4,k+33)-.5)*.8-(v<-.5?.2:0),X,Y));MAT[Y*B0+X]=10}else if(r<1.12)P(X,Y,T(SL,v>0?.56:.12,X,Y))})}
 pf(L.x-6,L.y+27,92,13,1);pf(L.x-120,L.y+20,30,8,2);pf(L.x+110,L.y+76,34,11,3);pf(1404,1030,24,7,4);pf(1336,780,22,6,5);
 kurve(rinne(),function(x,y,i){if(mat(x,y)===9)return;var w=1.2+2.4*rau(i/40,1,s+64);for(a=-w-1;a<=w+1;a++){if(mat(x+a,y)===10)continue;P(x+a,y,a<-w?SL[1]:a>w?SL[5]:T(TB,.5+(rau((x+a)/2,y/16,s+65)-.5)*.9,x,y))}},1500);
 // Teppich: vier Hufe dürfen, zwei Füße nicht
 for(y=370;y<986;y++){var cx=tepp(y),h=tbreit(y),sc=(cx-tepp(y-1));for(x=floor(cx-h-2);x<=cx+h+2;x++){m=mat(x,y);if(m===5||m===9||m===2)continue;var e=abs(x-cx),k=y+(x-cx)*sc*.8;if(e>h+(rau(y/3,x<cx?1:2,s)-.5)*2.4)continue;if(k>972+zf(x>>1,3,s)*12)continue;
   if(rau(x/17,y/13,s+66)>.795&&rau(x/5,y/4,s+67)>.34){ton(x,y,.86);continue}var f=sin(k/13+rau(x/30,k/40,s+68)*7),w=.5+(f>.8?.13:f<-.86?-.15:0)+(rau(x/12,y/9,s+69)-.5)*.26+zf(x,y,70)*.08-(x-cx)/h*.05,kante=e>h-5&&e<h-2;
   if(k>958)P(x,y,(x&3)<2?GD[k>966?3:2]:E.teppich[1]);else P(x,y,kante?T(GD,.42+(f>.8?.12:0)+zf(x,y,71)*.3,x,y):T(E.teppich,e>h-2?.2:w,x,y));if(schnee&&rau(x/20,y/14,s+72)>.6)P(x,y,SN[3+(x+y&1)]);MAT[y*B0+x]=7}
  P(tepp(y)+h+1,y,SL[1]);ton(tepp(y)+h+2,y,.74)}
 var TW=[];for(y=396;y<960;y+=40)TW.push([tepp(y),y]);gang(TW,17,function(x,y,dx,dy){if(mat(x,y)===7){hufab(x,y,atan2(dy,dx),.7)}});gang(TW.slice().reverse().map(function(p){return[p[0]+7,p[1]]}),23,function(x,y,dx,dy){if(mat(x,y)===7)hufab(x,y,atan2(dy,dx),.76)});
 [[46,18,1],[-46,16,.95],[60,13,.62]].forEach(function(q){gang(TW.map(function(p){return[p[0]+q[0],p[1]+8]}),q[1],function(x,y,dx,dy){if(mat(x,y)<5&&mat(x,y)!==2)fussab(x,y,dx,dy,q[2])})});
 // Hufe überall sonst: Trog, Weide, Bad
 [[[640,900],[900,760],[1130,640],[1220,590]],[[1290,600],[1480,700],[1640,820],[1700,1000]],[[1300,640],[1390,860],[1400,1060],[1440,1210]],[[640,470],[900,470],[1130,520]],[[820,1100],[1000,1230],[1240,1290]],[[1560,1190],[1650,1060],[1560,900],[1380,700]],[[520,860],[380,800],[300,660]]].forEach(function(W,k){gang(W,19+k%3*3,function(x,y,dx,dy){m=mat(x,y);if(m<5&&m!==2||m===6)hufab(x,y,atan2(dy,dx),m===3?.6:.72)})});
 for(i=0;i<150;i++){a=z()*TAU;n=.9+z()*.9;x=L.x+cos(a)*n*120;y=L.y+16+sin(a)*n*44;if(mat(x,y)===3||mat(x,y)===1)hufab(x,y,z()*TAU,.6)}
 for(i=0;i<120;i++){x=220+z()*1640;y=390+z()*830;if(mat(x,y)===0)hufab(x,y,z()*TAU,.78)}
 // Körnerspur, daneben Knieabdrücke
 kurve(WEG.slice(0,6),function(x,y,i){if(i%3||mat(x,y)===5||mat(x,y)===7||hs(i>>6,2,74)<.2)return;var e=zf(i,2,74)*13;P(x+e,y+e*.4,HA[7]);P(x+e+1,y+e*.4,HA[5]);ton(x+e+1,y+e*.4+1,.7);if(i%66===0)oval(x+(i%132?-17:17),y,4,3,function(X,Y){ton(X,Y,.74)})},1500);
 // Pferdebad: gemauerter Rand, Stufen, klares Wasser
 if(S.w!==3){oval(BAD[0],BAD[1],BAD[2],BAD[3],function(x,y,u,v,q){if(mat(x,y)===5)return;var g=sqrt(q);if(g>.98)return;var w=.62-(v<-.3&&g>.7?.34:0)+v*.12+(rau(x/30,y/5,s+81)-.5)*.3+(sin(y*.5+rau(x/30,y/14,s+82)*9)>.9&&rau(x/26,y/5,s+85)>.46?.26:0)-(g<.6?.12:0);P(x,y,b.schnee||KT&&g>.72?T(SN,.5+(rau(x/20,y/9,s+83)-.5)*.9,x,y):T(WA,w,x,y));if(v<-.34&&g>.8)ton(x,y,.6);if(abs(u)<.24&&v<-.5&&!b.schnee){P(x,y,T(ST,.62-((v+1)*14%1<.3?.22:0)-(v+1)*.5,x,y))}MAT[y*B0+x]=10});
  for(i=0;i<64;i++){a=i/64*TAU;x=BAD[0]+cos(a)*(BAD[2]+4);y=BAD[1]+sin(a)*(BAD[3]+3);if(mat(x,y)===5||abs(cos(a))<.2&&sin(a)<0)continue;for(j=-6;j<=5;j++)for(n=-9;n<=9;n++){if(abs(n)+abs(j)>12)continue;P(x+n,y+j,T(ST,.6-n*.012-(j>2?.24:0)+(j<-3?.14:0)+zf(i,1,s+84)*.24+ro((x+n)/5,(y+j)/3,s)*.24,x+n,y+j))}for(n=-8;n<9;n++)ton(x+n,y+6,.6)}}
 // Stehender Hafer, Reihe für Reihe von hinten nach vorn
 for(y=352;y<Z0+18;y+=4.4)for(x=z()*5;x<B0;x+=4.7){var X=x+(z()-.5)*3,Y=y+(z()-.5)*3;if(mat(X,min(Z0-1,Y))!==2)continue;var w=rau(X/120+60,Y/70,s+67),rand=mat(X,min(Z0-1,Y+7))!==2;n=(w-.35)*2.4;halm(P,X,Y,19+z()*10,n,HA,(w-.5)*2+(z()-.5)*1.2-(rand?.2:0));if(rand){ton(X,Y+1,.62);ton(X+1,Y+2,.7)}
  if(GN&&!schnee&&hs(X|0,Y|0,68)<.012*(rau(X/70,Y/50,s+69)>.5?1.8:.2)){for(a=-2;a<3;a++)for(j=-1;j<2;j++)if(abs(a)+abs(j)<3)P(X+a,Y-17+j,WS[j<0?5:3]);P(X,Y-17,GE[2])}
  if(schnee&&z()<.3){P(X+n*5,Y-25,SN[5]);P(X+1+n*5,Y-25,SN[4])}}
 for(i=0;i<1300;i++){x=z()*B0;y=356+z()*1070;m=mat(x,y);if(m>1&&m!==4||y>420&&i%3)continue;n=3+z()*3|0;h=4+z()*7;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function bk(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||ST;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function qd(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(ST,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?GE[2]:EI[2]);if(an){ka(x-2,y+4,4,7,GE[3]);ka(x-1,y+6,2,4,GE[4])}ka(x-6,y+13,12,2,EI[3])}
function heu(x,y,a,c,k,n){for(var i=0;i<(n||a*c/5);i++){var u=(hs(i,1,k)-.5)*2,v=(hs(i,2,k)-.5)*2;if(u*u+v*v>1)continue;var w=zf(i,3,k)*2.4,l=5+hs(i,4,k)*8,X=x+u*a,Y=y+v*c;for(var j=0;j<l;j++)pu(X+cos(w)*j,Y+sin(w)*j,T(SR,.56-u*.16-v*.24+zf(i,5,k)*.42,X+300,Y+400))}}
// ── Bäume, nach hunter.js ──
var DAB=['01100,11111,01110','0110,1111,1111,0110','00110,01111,11110','1100,11110,01111','010,111,111'].map(function(s){return s.split(',')});
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;B.forEach(function(q){y0=min(y0,q[1]-q[3]);y1=max(y1,q[1]+q[3])});
 B.forEach(function(q,i){function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=floor(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=floor(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+ro(x/9,y/8,k+i)*.5)pu(x,y,T(r,licht(u,v,y)-.16+ro(x/8,y/6,k+7)*.2,x,y))}
  var m=round(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var w=sqrt(max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*w;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+zf(n,k,3)*.3+ro(x/15,y/11,k+9)*.22,D=DAB[n%5],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')pu(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),(x|0)+400,(y|0)+600))}})}
function stamm(h,w0,r,k,bi,mo){for(var y=-h;y<26;y++){var q=-y/h,w=w0*(1-.3*q)+(y>-46?pow((y+46)/46,2.2)*w0*.62:0),m=bi*q*q;if(y>4)w*=max(0,1-(y-4)/22);
  for(var x=floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,za=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+(rau(y/7+90,u>0?1:9,k)-.5)*.12||y>4+za+(1-abs(u))*8)continue;var f=rau((x-m)/w*4.6+rau(y/26+90,x/30+90,k+2)*1.6+40,y/24+90,k+1),v=.56-u*.3+(f-.5)*.46-max(0,q-.7)*.5-(y>8?.1:0)-(f<.3?.12:0);
   pu(x,y,mo&&u<.5&&rau(x/10+90,y/16+90,k+5)+(y>-50?.22:0)-q*.5>.62?T(E.moos,v,x,y):T(r,v,x,y))}}}
function ast(ax,ay,bx,by,w,r,k){br(ax,ay,bx,by,w,r,.46,k,RU)}
var BAEUME={
 pappel:function(k){var l=k>9?E.laubB:E.laubA,h=330+hs(k,1,1)*50,i,B=[],Q=[];stamm(120,14,RI,k,0,GN);for(i=0;i<11;i++){var q=i/10,w=40*pow(sin((.16+q*.84)*PI),.6)*(1-q*.25)+5;B.push([zf(k,i,2)*12,-66-q*(h-80),w,32]);Q.push([zf(k,i,3)*w*.9-4,-76-q*(h-88),w*.62,25])}krone(B,l,k,.42);for(i=0;i<9;i++)ast(0,-60-i*26,zf(k,i,5)*44,-100-i*30,3,RI,i);krone(Q,l,k+20,.6)},
 birke:function(k){var h=250+hs(k,1,1)*50,i,j,B=[],bi=zf(k,2,1)*30;stamm(h,10,E.birke,k,bi,0);for(i=0;i<34;i++){var y=-hs(i,1,k)*h*.86,w=3+hs(i,2,k)*7,x=bi*y*y/h/h+zf(i,3,k)*9;for(j=0;j<w;j++){pu(x+j-w/2,y,E.birke[0]);if(i%3===0)pu(x+j-w/2,y+1,E.birke[1])}}
  for(i=0;i<9;i++){var s=i%2?1:-1,a=-h*(.5+i*.055),l=74-i*5;ast(bi*.5,a,s*l,a-52,4,E.birke,i);for(j=0;j<7;j++){x=s*l*(.4+j*.1);y=a-52*(.4+j*.1);for(w=0;w<26+hs(i,j,5)*34;w++)pu(x+s*w*.12+sin(w/7+j),y+w,RI[w%7>4?5:3])}B.push([s*l*.8,a-34,24,15])}if(!KT)krone(B,E.laubB,k,.44)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.rinde,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x,y))}}}},
 akazie:function(k){var h=170+hs(k,1,1)*50,r=E.rinde,i,B=[];stamm(h*.6,13,r,k,8);ast(5,-h*.52,-66,-h-14,10,r,k);ast(6,-h*.55,70,-h-24,10,r,k+1);ast(8,-h*.5,4,-h-30,9,r,k+2);ast(-30,-h*.76,-104,-h-4,6,r,k+3);ast(40,-h*.78,112,-h-12,6,r,k+4);for(i=0;i<9;i++)B.push([(i-4)*31+hs(k,i,2)*12,-h-22-sin(i/8*3.14)*26+hs(k,i,3)*14,34,14+hs(k,i,4)*5]);krone(B,E.laubB,k,.5);B=[];for(i=0;i<6;i++)B.push([(i-2.5)*38+hs(k,i,5)*14,-h-42-sin(i/5*3.14)*18,32,12]);krone(B,E.laubB,k+5,.64)},
 _:0};

// ── Hafer in allen Lebenslagen, Ross-Bedarf ──
function hal(x,y,h,n,k){halm(pu,x,y,h,n,HA,zf(k,3,9)*2)}
// Garbe: gebundene Halme, oben ein weicher Schopf hängender Rispen
function garbe(x,y,g,k,n){n=n||0;var i,a,N=round(26*g);for(i=0;i<N*3;i++){var vo=i>=N*2,u=(vo?(i-N*2)/N:hs(i,1,k))*2-1,h=(42-9*u*u+zf(i,2,k)*(vo?12:18))*g,o=19*u*g+zf(i,3,k)*5,f=zf(i,4,k)*.3-(vo?0:.14);for(a=0;a<h;a++){var t=a/h,X=x+n*a+(t<.42?u*g*(12-6*t/.42):u*g*6+(o-u*g*6)*(t-.42)/.58);pu(X,y-a,T(HA,.3+t*.42-u*.16+f-(abs(t-.42)<.07?.2:0),X+300,y+300))}
   var sx=u<0?-1:1;for(a=0;a<11*g;a++){var e=x+n*h+o+sx*a*.7,d=y-h+a*a*.055/g-1;pu(e,d,T(HA,.76-u*.18+f,e+300,d+300));if(a%2)for(t=1;t<4;t++)pu(e,d+t,T(HA,.86-t*.12-u*.18+f,e+300,d+300))}}
 for(a=0;a<4*g;a++)for(i=-7*g;i<=7*g;i++)pu(x+n*18*g+i,y-16*g-a+abs(i/g)*.1,C.seil[(i+a*2+90|0)%4<2?4:a?2:3])}
function saeule(x,y,h,w,k){for(var j=0;j<h;j++){var W=w*(1.06-.16*j/h);for(var i=-W;i<=W;i++)pu(x+i,y-j,T(PZ,.74-i/W*.3+((i+90|0)%4===0?-.13:0)+ro(i/3,j/9,k)*.2-(j>h-6?.2:0),i+90,j))}qd(x,y-3,w+5,5,k,.7);ka(x-w-4,y-h-7,w*2+9,8,GD[3]);ka(x-w-4,y-h-7,w*2+9,2,GD[5]);ka(x-w-2,y-h,w*2+5,1,GD[0]);for(i=-1;i<2;i+=2)kl(x+i*(w+2),y-h-2,3,3,GD,{v:.7,rau:0})}
// Hufeisen: offen nach unten oder (o) nach oben, r = Farbreihe
function hu(x,y,g,r,o){for(var a=-.75;a<PI+.75;a+=.06){var X=x+cos(a)*g,Y=y-(o?-1:1)*sin(a)*g*1.12;ka(X-1,Y-1,max(2,g*.34),max(2,g*.34),r[max(1,min(r.length-1,round(r.length*(.62-cos(a)*.16+sin(a)*.2))))])}if(g>6)for(var i=0;i<6;i++){a=.1+i*.58;pu(x+cos(a)*g,y-(o?-1:1)*sin(a)*g*1.12,DK[1])}}
function qu(x,y){kl(x,y,2.4,2.4,GD,{v:.7,rau:0});for(var i=-2;i<3;i++)ka(x+i,y+2,1,6+hs(i+4,1,1)*3,GD[i<0?4:2])}
function napf(x,y,w,r,voll){for(var j=0;j<w*.5;j++){var W=w*(.95-j*j/w/w*1.7);for(var i=-W;i<=W;i++)pu(x+i,y+j,T(r,.66-i/W*.3-(i<-W*.4&&i>-W*.7?-.2:0),i+60,j))}if(voll)kl(x,y-1,w*.86,w*.34*voll,HA,{v:.72,rau:.14,unten:y+1});else ka(x-w*.8,y-1,w*1.6,2,DK[2]);ka(x-w,y,w*2,1,r[r.length-1])}
function kerze(x,y){ka(x-1,y-9,3,9,WS[4]);ka(x+1,y-9,1,9,WS[2]);ka(x,y-13,1,4,GE[3]);pu(x,y-14,GE[4]);ka(x-1,y-12,3,2,GE[2])}
// Kissen und Decken aus Samt mit Goldkante
function samt(x,y,b,h,r,k){for(var j=0;j<h;j++)for(var i=0;i<b;i++){var e=i<2||i>b-3||j>h-3;if(j>h-2&&(i+k)%3===0)continue;pu(x+i,y+j,e?GD[j>h-3?3:i<2?4:2]:T(r,.62-i/b*.2-j/h*.14+(sin(i*.42+j*.03+k)>.6?.14:sin(i*.42+j*.03+k)<-.7?-.16:0),i+70,j))}}
function bild(x,y,b,h){br(x-3,y+h/2,x+b+3,y+h/2,h+12,GD,.6,4);for(var i=0;i<b/6;i++){kl(x+i*6+3,y-3,2.4,2,GD,{v:.78,rau:0});kl(x+i*6+3,y+h+2,2.4,2,GD,{v:.44,rau:0})}ka(x,y,b,h,DK[2])}
function sack(x,y,g,k,o){o=o||{};var h=30*g,i,j;for(j=0;j<h;j++){var t=j/h,w=g*(t<.86?10+5*sin(pow(t/.86,.75)*3):9-(t-.86)*30)+zf(j>>2,k,2);for(i=-w;i<=w;i++){var u=i/w;pu(x+i+(o.n||0)*j,y-j,T(o.r||SA,.6-u*.26-(u>.7?.12:0)+(t<.12?-.18:0)+ro(i/5,j/9,k)*.34+((i+j|0)&1?.03:-.03)-(abs(sin(i*.5+k)*3+t*9-7)<.5&&t>.6?.14:0),i+60,j+60))}}
 var X=x+(o.n||0)*h;if(o.auf){kl(X,y-h+2,8*g,3.4*g,SA,{v:.3,rau:0});for(i=0;i<26*g;i++)pu(X+zf(i,5,k)*13*g,y-h+1-hs(i,6,k)*4*g,HA[4+i%4])}else{for(i=-6*g;i<=6*g;i++)for(j=0;j<6*g-abs(i)*.3;j++)pu(X+i,y-h-j,T(SA,.66-i*.03-(i&2?.14:0),i+40,j));ka(X-5*g,y-h,10*g,2,RO[2])}}

// ── Große Dinge ──
var DING={
 // Werkzeug und Kinder hängen am selben Balken
 schuppen:function(d,b){var i,x,y,f=HF;for(i=0;i<14;i++)br(-104+i*16,2,-104+i*16,-104-i*1.6,17,f.brett,.2+hs(i,2,d.k)*.1,d.k+i,{zack:3});for(y=-16;y<4;y++)for(x=-104;x<108;x++)du(x,y,.8);br(-104,-86,106,-88,6,HO,.5,2,RU);
  [['t1',-84],['t2',-50],['t3',-14],['t4',22]].forEach(function(q,i){var X=q[1];ka(X,-88,2,7,EI[5]);
   if(i<3)br(X+1,-82,X+(i-1)*2,-34,4,HO,.7,i+4,RU);if(i===0){br(X-10,-34,X+10,-34,4,HO,.6,1);for(x=-9;x<11;x+=4)ka(X+x,-33,2,7,HO[6])}if(i===1)kl(X,-27,8,10,EI,{v:.56,rau:.05,k:2});if(i===2){for(x=-7;x<8;x++)ka(X+3+x,-34,1,12+hs(x+9,1,3)*6,SR[3+(x&1)*2])}
   if(i===3){for(y=0;y<26;y++){var w=y<5?4+y:9+y*.12;for(x=-w;x<=w;x++)pu(X+1+x,-80+y,T(LE,.66-x/w*.2+(sin(x*.9)>.5?-.1:0),x+40,y))}br(X-8,-74,X-14,-58,5,LE,.6,3);br(X+10,-74,X+15,-58,5,LE,.5,4);ka(X-3,-70,6,6,SA[6]);ka(X,-72,1,16,LE[0])}
   tz(X+1,-20,q[0],0,i+3,zf(i,2,2)*.1)});
  // Kinderstuhl, Schüssel leer, Löffel sauber geleckt
  br(56,2,60,-44,4,HO,.6,1,RU);br(90,2,86,-44,4,HO,.5,2,RU);br(62,-44,62,-74,4,HO,.66,3,RU);br(84,-44,84,-74,4,HO,.56,4,RU);br(60,-70,86,-71,6,HO,.7,5);br(60,-60,86,-61,4,HO,.64,6);br(58,-18,88,-18,4,HO,.5,7);br(54,-44,92,-44,6,HO,.74,8);napf(73,-51,7,HO,0);br(82,-50,91,-53,2,HO,.8,9);se(61,-38,86,-38,6,2);
  bk(-114,6,-112,-104,13,.54,d.k+1);bk(116,6,114,-122,13,.42,d.k+2);H.dach(0,-150,262,50,f.dach,d.k,{oben:226,lage:13});br(-118,-150,118,-152,8,f.holz,.5,9,RU);ta(0,-176,176,28,Z1('sch1','sch2'),{k:d.k%40,schief:-.015});kl(-90,1,16,5,HA,{v:.36,rau:.3})},
 // Pferdepalast: Schlafgemach, Speisesaal mit Kamin, Suite mit Halbtür (bewegt). Weißer Putz, Goldkapitelle, Ziegeldach
 palast:function(d,b){var i,x,y,w=272,f=HF;for(y=-184;y<0;y++)for(x=-w;x<=w;x++)pu(x,y,T(PZ,.76-x/w*.08+ro(x/18,y/12,d.k)*.2+(y>-20?-.2:0)+(y<-168?-.2:0)-(rau(x/5+90,y/60+90,d.k+3)>.8?.1:0),x,y));
  function raum(a,c,r,v){var m=(a+c)/2,W=(c-a)/2;for(y=-160;y<-4;y++)for(x=a;x<c;x++){var u=x-m,o=-160+W*.55*(1-sqrt(max(0,1-u*u/W/W)));if(y<o)continue;var k=y>-22;pu(x,y,k?T(HO,.5+(y+22)*.012-((x+y*.4+900)%22<1.6?.24:0),x,y):T(r,v+(((x+300>>3)+(y+300>>3))%3===0?.1:0)+(y-o<9?-.3:0)-abs(u)/W*.12,x,y))}
   for(i=0;i<=26;i++){var q=-1+i/13,X=m+q*W,Y=-160+W*.55*(1-sqrt(max(0,1-q*q)));kl(X,Y,5,5,PZ,{v:.74-q*.16,rau:.05,k:i})}for(i=0;i<9;i++){qd(a-3,-12-i*13,5,6,i,.7);qd(c+2,-12-i*13,5,6,i+20,.56)}}
  raum(-236,-112,RI,.2);raum(-86,86,SM,.32);raum(112,236,E.tanne,.2);
  // Suite links: knietief Stroh, Bürstenparade an der Wand
  heu(-174,-18,54,11,3,260);for(i=0;i<5;i++){ka(-216+i*20,-116,13,5,HO[6]);ka(-215+i*20,-111,11,6,SR[4])}br(-222,-119,-126,-120,3,GD,.7,2);[-196,-174,-152].forEach(function(x,i){kl(x,-70+i%2*7,8,8,[RO,GD,E.blau][i],{v:.6,rau:.16,k:i});kl(x,-70+i%2*7,4,4,GD,{v:.8,rau:0});ka(x-4,-63+i%2*7,3,12,RO[4]);ka(x+2,-63+i%2*7,3,10,RO[3])});tz(-174,-104,'buerste',0,3);
  // Speisesaal: Kamin mit Feuer, darüber das Porträt, scheu hinter Samt
  for(y=-62;y<-14;y++)for(x=-76;x<-14;x++)pu(x,y,T(ST,.6-(y%9===0||(x+(y/9|0)*7)%17===0?.2:0)+ro(x/6,y/5,4)*.2,x,y));for(y=-48;y<-14;y++)for(x=-64;x<-26;x++)pu(x,y,T(DK,.16+(y+48)/90,x,y));for(i=0;i<20;i++){x=-62+i*1.8;var h=(9+hs(i,1,6)*17)*(1-abs(i-10)/13);for(y=0;y<h;y++)pu(x,-17-y,GE[y<h*.3?4:y<h*.55?3:y<h*.8?2:1]),pu(x+1,-17-y,GE[y<h*.4?3:y<h*.7?2:0])}br(-62,-16,-28,-18,6,RI,.3,3,RU);
  br(-82,-64,-8,-64,8,ST,.78,5);bild(-66,-122,42,44);samt(-66,-122,42,45,SM,3);for(y=0;y<44;y++)pu(-46,-122+y,SM[0]);qu(-28,-88);se(-66,-119,-25,-119,3,2,GD);tz(-45,-77,'ahn',0,4);
  // gedeckter Tisch, Silber, drei Gänge Hafer; für die Familie: das Tischbein
  for(y=-52;y<-14;y++)for(x=6;x<80;x++)if(y<-20+sin(x/4.6)*3)pu(x,y,T(WS,.84-(y<-46?-.1:.06)-(sin(x/4.6)<-.5&&y>-46?.18:0)-(x-6)/300,x,y));napf(20,-61,8,EI,1.5);napf(43,-63,11,EI,1.7);napf(66,-61,8,EI,1.5);br(31,-52,31,-80,2,GD,.7,1);br(24,-74,38,-74,2,GD,.7,2);kerze(24,-75);kerze(31,-80);kerze(38,-75);br(55,-52,55,-70,2,GD,.7,3);kerze(55,-70);
  se(43,-160,43,-134,0,1,GD);for(i=-2;i<3;i++){se(43,-134,43+i*11,-128,3,1,GD);kerze(43+i*11,-124)}
  // Schlafgemach rechts: Himmelbett aus Stroh mit Kissen
  br(124,-14,124,-122,5,GD,.5,1,RU);br(224,-14,224,-122,5,GD,.44,2,RU);samt(120,-128,109,19,SM,5);heu(174,-30,48,13,8,260);samt(140,-42,82,22,SM,7);kl(140,-44,17,8,WS,{v:.8,rau:.06});hu(182,-29,6,GD);qu(121,-108);qu(228,-108);tz(174,-104,'stoer1','stoer2',6,.01);
  // Pantoffeln, vier Stück
  for(i=0;i<4;i++){kl(140+i*17,-8,6,4,SM,{v:.6,rau:0,unten:-6});ka(136+i*17,-7,9,1,GD[4])}
  for(i=0;i<19;i++)qd(-w+10+i*29.2,-5,15,7,d.k+i,.6);for(i=0;i<3;i++)qd(0,-2+i*3-4,70-(2-i)*8,4,i+50,.6+i*.05);
  [-256,-99,99,256].forEach(function(x,i){saeule(x,4,170,11,i+d.k)});br(-w-16,-181,w+16,-181,14,PZ,.76,9);ka(-w-14,-176,w*2+28,2,GD[3]);for(i=0;i<21;i++)hu(-260+i*26,-181,4,GD);
  H.dach(0,-276,604,90,E.ziegel,d.k,{oben:508,lage:13,stueck:10});for(i=0;i<34;i++)kl(-252+i*15.3,-278,9,5,E.ziegel,{v:.64,rau:.06,k:i});laterne(-12,-168,1);
  // Schornstein, vergoldete Wetterhufe
  for(i=0;i<5;i++){qd(-178,-274-i*9,14,5,i+3,.54)}ka(-194,-322,33,4,ST[6]);br(196,-276,196,-306,3,GD,.6,1);hu(196,-312,9,GD,1);
  ta(0,-262,330,64,[[H.t('schild1'),2],[H.t('schild2'),2]],{k:d.k%50,schief:.008})},
 // Kate: genau ein Bett breit, gestützt; das Dach hat jetzt der Tierarzt
 kate:function(d){var i,x,y,f=HF;for(i=0;i<8;i++)br(-50+i*14,3,-42+i*14,-66-hs(i,1,d.k)*3,14,f.brett,.6+hs(i,2,d.k)*.2-i*.025,d.k+i,{zack:3,nagel:[8,60]});bk(-57,5,-48,-72,8,.6,1);bk(54,5,62,-70,8,.44,2);
  for(y=-38;y<3;y++)for(x=-34;x<-8;x++)pu(x-y*.12,y,T(DK,.12+(y>-9?.24:0),x,y));br(-37,3,-32,-42,5,f.holz,.66,3);br(-7,3,-2,-42,5,f.holz,.5,4);br(-39,-43,2,-41,6,f.holz,.7,5);
  // Fenster mit Lappen gestopft, Flicken aus Sack
  ka(14,-50,26,20,DK[1]);kl(29,-40,11,9,SA,{v:.6,rau:.3});br(11,-51,43,-50,4,f.holz,.7,6);br(11,-30,43,-29,4,f.holz,.7,7);br(-40,-54,-16,-52,11,SA,.7,8,{zack:3,nagel:[2,20]});
  H.dach(6,-114,140,48,SR,d.k,{oben:76,lage:12});kl(28,-90,15,9,DK,{v:.3,rau:.4,k:3});for(i=0;i<4;i++)br(18+i*7,-81,16+i*7,-99,2,HO,.6,i);
  br(88,6,60,-56,6,f.holz,.6,9,RU);
  // Eimer unter dem Loch
  kl(-70,-7,10,9,HO,{v:.6,rau:.03,unten:2});ka(-79,-14,19,2,EI[5]);ka(-77,-13,15,2,WA[5]);br(-30,-112,-30,-130,4,HO,.5,1);br(40,-112,40,-130,4,HO,.5,2);ta(4,-157,154,29,Z1('kate1','kate2'),{k:d.k%30,schief:.04});tz(28,-20,'miete',0,2,-.06)},
 // Haferkasten: Blockbau aus runden Balken auf Steinen, Schütte, fünf Schlösser, ein Loch zum Riechen
 kasten:function(d,b){var i,x,y,f=HF,w=138;for(i=0;i<4;i++)qd(-120+i*80,-4,20,11,d.k+i,.5);for(y=-22;y<-10;y++)for(x=-w;x<w;x++)if((x+120+800)%80>38||y>-16)pu(x,y,T(DK,.2,x,y));
  for(i=0;i<9;i++){var Y=-24-i*15,e=(i&1?10:3);bk(-w-e,Y,w+e,Y+zf(i,1,d.k)*2,16,.5+zf(i,2,d.k)*.12-(i>7?.14:0),d.k+i);[-1,1].forEach(function(s){kl(s*(w+e),Y,5,8,C.bleich,{v:s<0?.62:.46,rau:.05,k:i});ka(s*(w+e)-1,Y-1,2,2,HO[2])})}
  for(i=0;i<9;i++){kl(-w+16,-24-i*15,6,8,C.bleich,{v:.56-(i&1)*.2,rau:.05,k:i});kl(w-16,-24-i*15,6,8,C.bleich,{v:.44-(i&1)*.16,rau:.05,k:i+9})}
  // Tür mit Eisenbändern und Schlössern
  for(i=0;i<4;i++)br(-92+i*15,-16,-92+i*15,-124,15,f.brett,.58-i*.04,i+30);br(-102,-14,-102,-128,8,f.holz,.6,1);br(-37,-14,-37,-128,8,f.holz,.44,2);br(-108,-130,-30,-130,9,f.holz,.66,3);[-112,-34].forEach(function(q){br(-98,q,-42,q,7,EI,.46,7,{nagel:[6,46]})});
  for(i=0;i<5;i++){var X=-48+(i%2)*4,Q=-100+i*15;for(x=0;x<3.2;x+=.2)ka(X-cos(x)*4,Q-sin(x)*5,2,2,EI[6]);ka(X-6,Q,13,9,i===4?GD[4]:GD[2]);ka(X-6,Q,13,2,GD[5]);ka(X,Q+3,1,4,DK[0])}
  // Schütte: Luke, Rinne, Hafer rinnt in den Trog der Herrschaft
  ka(28,-104,56,34,DK[1]);kl(56,-74,26,13,HA,{v:.6,rau:.12,unten:-70});for(y=0;y<56;y++){var W=26-y*.12;for(x=-W;x<=W;x++){var g=abs(x)>W-4;pu(57+x+y*.2,-71+y,g?T(HO,x<0?.74:.44,x,y):T(HA,.62-x/W*.12+(hs(x>>1,y>>1,5)-.5)*.5+ro(x/3,y/16,3)*.4,x,y))}}br(24,-106,90,-106,7,f.holz,.66,4);br(27,-70,27,-106,6,f.holz,.56,5);br(86,-70,86,-106,6,f.holz,.44,6);
  kl(68,-8,48,15,HA,{v:.62,rau:.14,unten:5});for(i=0;i<70;i++)pu(68+zf(i,1,4)*120,2+hs(i,2,4)*6,HA[4+i%4]);br(22,-1,114,1,9,HO,.62,8,{zack:2,nagel:[5,84]});
  // Nasenloch in Kinderhöhe, vom vielen Drücken blank
  kl(-14,-50,10,9,C.bleich,{v:.74,rau:.1});kl(-14,-50,3,3,DK,{v:.1,rau:0});tz(-8,-36,'riech',0,5,-.03);
  H.dach(0,-234,372,86,C.schindel,d.k,{oben:276,lage:13,stueck:9,halm:1});bk(-142,-236,142,-238,10,.56,12);for(i=0;i<5;i++)kl(-96+i*48,-214+i%2*22,10,7,ST,{v:.6,k:i});ta(0,-214,236,46,[[H.t('kasten1'),2],[H.t('kasten2'),1]],{k:d.k%50,schief:-.012})},
 // Schuhschrank: seine, ihre
 eisen:function(d){var i,j;bk(-82,6,-80,-178,12,.54,d.k);bk(82,6,80,-178,12,.44,d.k+1);for(i=0;i<10;i++)br(-86,-22-i*15,86,-22-i*15,16,HF.brett,.3+hs(i,1,d.k)*.08,d.k+i+2,{zack:2});
  for(j=0;j<3;j++){br(-76,-128+j*29,76,-128+j*29,3,HO,.62,j);for(i=0;i<6;i++)hu(-63+i*25,-140+j*29,8,(i+j)%4===1?E.gold:EI)}ta(0,-184,168,34,[[H.t('schuh1'),2]],{k:7});
  br(-76,-58,76,-57,4,RO,.6,9);ka(-34,-50,2,5,EI[6]);br(-70,-36,-26,-36,32,BB,.8,5,{zack:2});ka(-60,-50,12,20,LE[3]);ka(-60,-50,12,3,LE[5]);ka(-60,-33,24,8,LE[2]);ka(-40,-33,4,8,LE[4]);ka(-56,-42,3,4,BB[7]);ka(-38,-28,5,3,KN[6]);tz(26,-48,'schuh2','schuh3',4,.03)},
 krank:function(d){var i;bk(-72,6,-70,-160,11,.54,d.k);bk(72,6,70,-160,11,.44,d.k+1);for(i=0;i<8;i++)br(-76,-24-i*15,76,-24-i*15,16,HO,.32+hs(i,1,d.k)*.08,d.k+i+2,{zack:2});ta(0,-172,160,32,[[H.t('arzt'),2]],{k:3,schief:.015});
  [['a1','a2'],['b1','b2'],['c1','c2'],['e1','e2']].forEach(function(q,i){br(-66,-124+i*28,66,-124+i*28+zf(i,2,3)*4,23,BB,.74,i+20,{zack:3,nagel:[5,126]});H.wort(H.t(q[0]),-34,-131+i*28,1,HO[0]);H.wort(H.t(q[1]),26,-131+i*28,1,i?RO[1]:E.laubA[2])});
  // Maßband des Zimmermanns und sein Bleistift liegen schon bereit
  se(-60,-24,-14,-22,10,2,GE);br(20,-20,48,-26,3,RO,.7,2,{spitz:4});br(62,4,84,-40,9,HO,.64,3,{zack:2});br(74,6,96,-36,9,HO,.56,4,{zack:2})},
 // Trockengerüst: Haferbündel reiten unter Dach
 harfe:function(d,b){var i,j;[-112,0,112].forEach(function(x,i){bk(x,6,x,-236,12,.54-i*.05,d.k+i)});for(j=0;j<6;j++){var Y=-52-j*32;bk(-128,Y,128,Y+1,5,.56,j+9);for(i=0;i<11;i++){var x=-108+i*21.6+zf(i,j,3)*5;if(abs(x)<8||j===0&&i>5)continue;
    for(var a=0;a<30;a++)for(var c=-5-a*.16;c<=5+a*.16;c++)pu(x+c+zf(a>>2,i,j)*2,Y-3+a,T(HA,(a<7?.34:.58)-c*.022+zf(c+20|0,a>>2,i+j*11)*.4+(a>20&&hs(c+20|0,a>>1,j)>.7?-.24:0)+(a>18?.12:0),x+c+200,a+j*30));ka(x-5,Y+3,11,2,C.seil[3])}}
  H.dach(0,-282,300,46,HF.dach,d.k,{oben:236,lage:12});br(-120,-282,120,-284,8,HF.holz,.5,9,RU);tz(52,-46,'harfe1','harfe2',5,-.02);
  // Familienbett darunter: im Freien
  heu(-58,-4,40,7,5,120);br(-90,-8,-30,-9,9,SA,.5,3,{zack:4})},
 // Göpel: vier Geschirre, das kleinste für jemanden mit Milchzähnen
 goepel:function(d){var i;bk(-74,-52,74,-24,8,.34,1);kl(0,2,30,9,ST,{v:.5,rau:.1});bk(0,2,0,-112,15,.54,d.k);for(i=0;i<8;i++){br(0,-96,cos(i*.785)*25,-96+sin(i*.785)*8,5,HO,.6,i)}kl(0,-96,11,5,HO,{v:.7,rau:.04});bk(-96,-34,96,-58,10,.6,d.k+1);
  [[-88,-34,14],[-50,-38,11],[50,-50,9],[88,-55,6]].forEach(function(q,i){se(q[0]-q[2]*.5,q[1],q[0]-q[2]*.5,q[1]+14,0,2);se(q[0]+q[2]*.5,q[1],q[0]+q[2]*.5,q[1]+14,0,2);for(var a=0;a<TAU;a+=.06)ka(q[0]+cos(a)*q[2]*.7,q[1]+14+q[2]*.8+sin(a)*q[2]*.9,3,3,LE[a>3.2?5:3]);ka(q[0]-q[2]*.6,q[1]+13+q[2],q[2]*1.3,3,LE[4])});
  // am kleinsten baumelt ein Schnuller
  se(92,-43,97,-28,0,1);ka(95,-28,5,2,SM[5]);kl(97,-24,2,3,SA,{v:.7,rau:0});ta(0,-154,138,40,[[H.t('ps1'),2],[H.t('ps2'),1]],{k:d.k%30,schief:-.02})},
 // Steintrog, bis zum Rand: Er trinkt nur fließend
 trog:function(d){var i,x,y;bk(-92,-8,-92,-112,12,.5,d.k);br(-92,-88,-50,-84,8,HO,.62,3,RU);for(i=0;i<4;i++)ka(-51+i,-82,2,38,WA[4+i%3]);hu(-92,-118,9,GD);
  for(y=-46;y<4;y++)for(x=-104;x<=104;x++){var e=max(0,abs(x)-96)*1.6;if(y>3-e||y<-46+e*.3)continue;pu(x,y,T(ST,.58-x/104*.14-(y+46)*.004+(y<-38?.16:0)+(y===-37||y===-36?-.24:0)+(y>-6?-.14:0)+ro(x/7,y/5,d.k)*.3+(abs(x)>94?-.1:0),x,y))}
  for(i=0;i<6;i++)hu(-75+i*30,-22,8,ST,0);for(y=-52;y<-41;y++)for(x=-94;x<=94;x++)if(abs(x)/94+pow(abs(y+46)/6,2)*.2<1)pu(x,y,T(WA,.62+(rau(x/18+90,y/2+90,3)-.5)*.6+(y<-50?-.2:0),x,y));
  // läuft über: Bärte aus Moos und Wasser
  [[-70,9],[-20,7],[34,12],[80,8]].forEach(function(q,i){for(x=0;x<q[1];x++)for(y=-43;y<3-hs(x,i,3)*4;y++)pu(q[0]+x,y,x<2||x>q[1]-2?T(E.moos,.5+zf(x,y>>1,i)*.4,x,y):T(WA,.66+(rau(x*1.3+90,y/9+90,i)-.5)*.7,x,y))});
  ta(14,-92,154,31,Z1('trog1','trog2'),{k:d.k%30,schief:.02});br(-44,-60,-44,-46,4,HO,.5,1);br(72,-60,72,-46,4,HO,.5,2);
  // der Familienbecher fängt Tropfen
  kl(116,-3,6,6,HO,{v:.6,rau:0,unten:2});ka(111,-9,11,2,HO[7]);tz(128,8,'becher',0,3)},
 // Mähnensalon: Spiegel in Pferdehöhe, elf Bürsten, eine Perücke auf Vorrat
 salon:function(d){var i,a;for(a=0;a<TAU;a+=.015)for(i=0;i<6;i++)pu(-34+cos(a)*(34+i),-104+sin(a)*(50+i),T(GD,.66-cos(a)*.16-sin(a)*.2+(sin(a*22)>.3?.12:-.06),i+90,a*40));for(var y=-50;y<=50;y++)for(var x=-34;x<=34;x++)if(x*x/1156+y*y/2500<1)pu(-34+x,-104+y,T(F('4b6470 66828c 86a2a8 a9c0c2 cbdad8 e8f0ec'),.46+((x+y*.5+90)%44<9?.3:0)-y/260,x,y));hu(-34,-160,10,GD);
  bk(-60,4,-52,-60,8,.5,1);bk(-8,4,-16,-60,8,.42,2);for(i=0;i<3;i++)br(-88,-46+i*7,90,-46+i*7,8,HF.brett,.7-i*.06,i+3,{zack:2,nagel:[7,166]});bk(-82,4,-80,-36,9,.5,4);bk(82,4,80,-36,9,.4,5);samt(-88,-31,178,15,SM,2);
  [[14,0],[30,1],[46,0]].forEach(function(q){br(q[0],-52,q[0]+3,-66,4,HO,.7,q[0]);ka(q[0]-4,-55,12,5,HO[5]);for(var j=0;j<6;j++)ka(q[0]-4+j*2,-50,1,3,KN[5])});kl(-6,-55,5,6,WA,GL);ka(-8,-64,4,4,GD[4]);
  // Perückenkopf aus Holz: Mähne, frisch geflochten
  br(72,-50,72,-66,5,HO,.6,8);kl(72,-76,9,11,HO,{v:.66,rau:0});for(i=0;i<26;i++)for(var j=0;j<34;j++){a=i/26*2.2+.5;pu(72+cos(a)*(10+j*.06),-80-sin(a)*8+j*(.5+abs(cos(a))*.6),E.brot[(i+j>>2)%2?3:4])}ka(60,-66,5,3,SM[5]);ka(81,-66,5,3,SM[5]);
  tz(8,-14,'salon1','salon2',d.k%20,.015)},
 futter:function(d){var i;bk(-66,4,-64,-82,9,.54,d.k);bk(66,4,64,-82,9,.44,d.k+1);bk(-72,-78,72,-80,9,.6,2);
  [[-44,1.15,'f1'],[-4,1.15,'f2'],[40,.62,'f3']].forEach(function(q,i){var g=q[1];se(q[0]-9*g,-76,q[0]-9*g,-54,0,2,C.leder);se(q[0]+9*g,-76,q[0]+9*g,-54,0,2,C.leder);for(var y=0;y<34*g;y++){var w=(13-pow(y/34/g,3)*6)*g;for(var x=-w;x<=w;x++)pu(q[0]+x,-54+y,i<2?T(SM,.62-x/w*.24+(y<4?.2:0),x+50,y):T(SA,.5-x/w*.2+((x>>2)+(y>>2)&1?.08:-.05),x+50,y))}if(i<2){ka(q[0]-13*g,-54,26*g,3,GD[4]);kl(q[0],-56,11*g,5,HA,{v:.7,rau:.1,unten:-54});hu(q[0],-36,5,GD)}else ka(q[0]-7,-54,14,2,DK[1]);ta(q[0],i<2?-14:-28,i<2?38:58,13,Z1(q[2]),B2(i+3,zf(i,1,4)*.1))});ta(0,-114,130,29,Z1('sack1','sack2'),{k:d.k%20,schief:.02})},
 // Gerechtigkeit: gewogen und für zu leicht befunden
 waage:function(d){var i;kl(0,0,34,8,ST,{v:.5,rau:.1});bk(0,2,0,-130,12,.54,d.k);br(-78,-86,78,-128,7,GD,.6,2,RU);kl(0,-108,6,6,GD,{v:.7,rau:0});
  [[-76,-86,1],[76,-127,0]].forEach(function(q){var Y=q[1]+(q[2]?52:46);se(q[0],q[1],q[0]-30,Y,0,2);se(q[0],q[1],q[0]+30,Y,0,2);if(q[2]){kl(q[0],Y-4,30,30,HA,{v:.66,rau:.1,unten:Y});for(i=0;i<16;i++)pu(q[0]+zf(i,1,6)*80,Y+12+hs(i,2,6)*26,HA[5+i%3])}else for(i=0;i<3;i++)ka(q[0]-6+i*6,Y-3,2,3,HA[7]);for(i=0;i<9;i++){var W=34-i*i*.28;ka(q[0]-W,Y+i,W*2,1,GD[i<1?6:i<4?4:2])}});
  tz(-76,-12,'wer1',0,3,.03);tz(76,-52,'wer2',0,4,-.05);ta(2,-164,142,31,Z1('waage1','waage2'),{k:d.k%20,schief:-.02})},
 // Denkmal: seit Jahren derselbe
 denkmal:function(d){for(var i=0;i<4;i++)for(var j=0;j<4-(i>2);j++)qd(-36+j*24+(i>2?12:0)*(1),-6-i*13,13,7,i*5+j,.6);qd(0,-60,50,6,3,.74);qd(0,4,58,6,4,.56);hu(0,-98,28,GD);for(i=0;i<5;i++)ka(-22+i*3,-112+i*3,2,2,GD[6]);
  // Lorbeer
  for(i=0;i<14;i++)for(j=-1;j<2;j+=2)kl(j*(12+sin(i/13*3)*32),-66-i*4.6,5,2.6,E.laubA,{v:.6-j*.1,rau:.1,k:i});ta(0,-48,118,44,[[H.t('jahr1'),1],[H.t('jahr2'),1],[H.t('jahr3'),1]],B2(d.k%20,0));kl(-34,6,6,4,RO,{v:.6,k:1});kl(-24,8,5,4,GE,{v:.6,k:2});kl(30,7,6,4,RO,{v:.5,k:3})},
 decken:function(d){bk(-84,4,-82,-76,9,.54,d.k);bk(84,4,82,-76,9,.42,d.k+1);bk(-92,-72,92,-74,8,.62,2);[[-74,SM],[-28,E.tanne],[18,SM]].forEach(function(q,i){samt(q[0],-78,42,52,q[1],i*2+1);hu(q[0]+21,-46,8,GD);qu(q[0]+3,-28);qu(q[0]+39,-28)});
  // Kindermantel: ein Socken, beide Kinder
  se(72,-72,72,-60,0,1);br(72,-60,72,-42,7,SA,.6,1);br(70,-42,79,-39,6,SA,.5,2);ka(69,-52,3,3,DK[2]);tz(-14,-20,'mantel1','mantel2',d.k%20,.02);tz(76,-34,'kind',0,3,-.08)},
 garben:function(d){var g=1.2+hs(d.k,1,1)*.3;garbe(-20*g,-8*g,g*.94,d.k+1,.24);garbe(21*g,-8*g,g*.94,d.k+2,-.24);garbe(0,2*g,g,d.k+3,0)},
 stein:function(d){var g=.8+hs(d.k,1,2)*.4;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-24*g,34*g,28*g,d.k,.54);for(var i=0;i<9;i++)hal(-44+i*11,3,16+hs(i,3,d.k)*9,zf(i,4,d.k)*2,i)},
 baum:function(){}};
function korb(x,y,b,h,voll,r){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++)pu(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j<4?.14:0),i+80,j))}kl(x,y-h,b/2-1,b*.13,DK,{v:.3,rau:0});if(voll)kl(x,y-h-(voll>1?b*.07:0),b*.46,b*(voll>1?.2:.1),r,{v:.62,rau:.14,k:voll,unten:y-h+b*.1})}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function steckt(t,u,k){br(0,3,1,-34,5,HO,.5,k);tz(0,-62,t,u,k,zf(k,1,1)*.08)}
var KLEIN={
 badschild:[1500,1408,150,70,function(){steckt('bad1','bad2',9)},1],
 handtuch:[1720,1352,80,60,function(){br(-26,3,-26,-40,4,GD,.6,1);br(26,3,26,-40,4,GD,.5,2);br(-30,-40,30,-40,4,GD,.7,3);samt(-20,-40,40,28,WS,3);hu(0,-27,6,GD)},1],
 verbeugen:[708,496,120,70,function(){steckt('tepp1','tepp2',5)},1],
 krippe:[1094,742,90,50,function(){br(-26,-14,26,-14,20,HF.brett,.6,2,{zack:2,nagel:[5,46]});kl(0,-25,24,9,HA,{v:.7,rau:.12,unten:-22});for(var a=.5;a<2.7;a+=.04){ka(-24+cos(a)*13,-12+sin(a)*13,2,3,HO[6]);ka(24+cos(a)*13,-12+sin(a)*13,2,3,HO[4])}br(-26,-4,-26,-38,4,HO,.7,3,RU);br(26,-4,26,-38,4,HO,.5,4,RU);ka(-7,-17,3,3,SM[5]);ka(4,-17,3,3,SM[5]);tz(0,4,'krippe',0,3)},1],
 graeber:[1846,1244,150,80,function(){qd(-26,-6,34,7,3,.6);for(var y=-62;y<-12;y++)for(var x=-26;x<27;x++)if(y>-44||x*x+(y+42)*(y+42)*1.7<700)pu(-26+x,y,T(PZ,.74-x/90+ro(x/6,y/4,3)*.24-(abs(x)>22?.1:0),x,y));hu(-26,-50,6,GD);ta(-26,-38,46,22,[[H.t('grab1'),1]],{k:4});for(var i=0;i<9;i++)kl(-56+i*7.5,-1+i%2*3,4.4,3.6,i%3?C.rot:GE,{v:.6,k:i,rau:.2});kl(46,2,17,4,FA.grund,{v:.44,rau:.2});br(46,2,47,-20,3,HO,.6,1);br(40,-14,54,-15,2,HO,.6,2);tz(48,6,'grab2',0,2,.06)},1],
 gebet:[1452,800,120,70,function(){steckt('bitte1','bitte2',6)}],
 besen:[850,716,80,44,function(){br(-30,-6,22,-14,4,HO,.7,1,RU);for(var i=0;i<16;i++)br(22,-14,38+hs(i,1,2)*5,-22+i,2,SR,.4+hs(i,2,2)*.4,i);se(24,-20,24,-7,2,2,RO);se(24,-14,-6,-12,9,2,RO);tz(0,2,'pony',0,4,-.02)}],
 tafel:[236,664,80,60,function(){br(-20,3,-14,-50,4,HO,.6,1);br(20,3,14,-50,4,HO,.5,2);ka(-24,-46,48,32,HO[5]);ka(-21,-43,42,26,DK[4]);H.wort(H.t('heu'),0,-45,1,E.kreide[3]);H.wort(H.t('heu'),-2,-37,1,E.kreide[2]);H.wort(H.t('heu'),3,-29,1,E.kreide[1]);tz(0,2,'schule',0,6,.03)}],
 sohn:[520,770,130,70,function(){steckt('weg1','weg2',6)}],
 testament:[1016,470,110,46,function(){ka(-22,-14,44,4,HO[7]);ka(-22,-10,44,2,HO[3]);ka(-19,-9,4,11,HO[5]);ka(15,-9,4,11,HO[4]);ka(-12,-26,24,14,WS[4]);ka(-12,-26,24,2,WS[1]);for(var i=0;i<4;i++)ka(-9,-23+i*2,i===3?7:17,1,DK[4]);kl(8,-15,3,2.4,RO,GL);br(16,-16,24,-30,2,WS,.8,1);tz(0,-4,'erbe1','erbe2',3,-.02)}],
 rechnung:[1560,950,120,60,function(){br(0,3,0,-46,5,HO,.5,1);ka(-13,-48,26,44,WS[4]);for(var i=0;i<10;i++){ka(-10,-44+i*4,12+hs(i,1,1)*4,1,DK[4]);ka(7,-44+i*4,3,1,RO[3])}for(i=0;i<34;i++)ka(-12+sin(i/9)*3+i*.6,-4+i*.16,3,5,WS[i%9>5?2:4]);tz(2,-66,'arzt1','arzt2',2,.03)}],
 tribuene:[250,560,90,56,function(){br(-26,-8,26,-8,18,HF.brett,.6,2,{zack:2});samt(-28,-25,56,12,SM,3);qu(-28,-14);qu(26,-14);napf(8,-32,6,EI,1.4);tz(0,0,'loge',0,6,.02)}],
 loeffel:[606,900,70,50,function(){br(-20,3,-20,-32,6,HF.holz,.56,1,RU);for(var i=0;i<11;i++)for(var a=0;a<6;a+=.5)pu(-17+i*4+cos(a)*2.6,-22+sin(i/10*3.1)*19+sin(a)*1.8,EI[a>3?6:3]);br(26,-4,36,-22,3,HO,.8,3);kl(38,-26,4,5,HO,{v:.76,rau:0});tz(4,4,'loeffel',0,3)}],
 apfel:[1580,806,70,40,function(){korb(0,0,36,22,0);for(var i=0;i<5;i++)kl(-13+i%3*13-(i>2?6:0),-23-(i>2?6:0),5,5,RO,{v:.6+i%2*.14,rau:0});ka(-13+i%3*13-(i>2?6:0),-30-(i>2?6:0),1,3,HO[1]);tz(0,-8,'apfel',0,3)}],
 zucker:[1012,560,60,40,function(){samt(-13,-15,26,13,SM,2);ka(-3,-21,7,6,WS[5]);ka(-3,-16,7,1,WS[2]);for(var i=-14;i<15;i++)if(abs(i)>12)ka(i,-31,1,17,WA[5]);ka(-14,-32,29,1,WA[6]);tz(0,1,'zucker',0,5,-.03)}],
 geschenk:[1580,684,80,46,function(){[[0,-6,12],[-6,-3,9],[8,-3,9],[1,-13,7]].forEach(function(q,i){kl(q[0],q[1],q[2],q[2]*.62,SL,{v:.56,rau:.1,k:i})});napf(1,-1,20,GD,0);kl(1,-6,13,6,SL,{v:.5,rau:.12});kl(1,-12,7,5,SL,{v:.6,rau:.1});tz(0,8,'gabe',0,4)}],
 bein:[1800,742,60,60,function(){br(0,3,0,-34,7,HO,.66,1,RU);kl(0,-36,8,6,LE,{v:.5,rau:0});se(-7,-38,7,-38,2,2,C.leder);tz(0,-60,'bein1','bein2',7,.04)}],
 buerste:[930,1262,70,24,function(){br(-20,-7,14,-9,9,HO,.68,1);for(var i=0;i<11;i++)ka(-18+i*3,-4,1,5,SR[4]);tz(0,5,'strich',0,4)}],
 ring:[1176,1108,60,44,function(){kl(0,-6,12,6,SM,GL);hu(0,-14,5,GD);for(var i=0;i<4;i++)kl(-17+i*4,-9-i%2*3,3,3,RO,{v:.6,k:i});tz(0,2,'ja',0,5,.02)}],
 puppe:[1236,1064,60,30,function(){for(var i=0;i<16;i++)br(-3+i*.4,-2,-6+i*.8,-20,2,HA,.5+hs(i,1,1)*.3,i);ka(-6,-14,13,2,SM[4]);kl(0,-23,4,4,HA,{v:.6,rau:.1});br(-10,-15,11,-16,2,HA,.6,30);tz(0,2,'puppe',0,2,-.03)}],
 suppe:[620,1250,130,64,function(){for(var i=-1;i<2;i++)br(i*20,3,0,-42,4,HO,.5,i+3,RU);se(0,-40,0,-26,0,2);kl(0,-17,14,10,EI,{v:.36,rau:.03});ka(-13,-24,27,3,EI[5]);ka(-11,-23,23,2,WA[4]);pu(3,-23,HA[7]);tz(0,-66,'suppe1','suppe2',5,.02);br(-9,2,9,0,4,RI,.3,2)}],
 zaumkind:[362,1086,60,40,function(){br(0,3,0,-32,5,HO,.6,1,RU);for(var a=0;a<TAU;a+=.06){ka(8+cos(a)*8,-20+sin(a)*10,2,2,LE[a>3?6:4])}ka(1,-14,15,2,EI[6]);se(1,-12,-14,2,5,2,C.leder);tz(2,-46,'zaum',0,3,.05)}],
 schleife:[1450,640,40,14,function(){samt(-12,-7,11,8,RO,1);samt(2,-7,11,8,RO,3);kl(0,-4,3,3,RO,{v:.7,rau:0})}],
 eisenlose:[1230,870,40,14,function(){hu(0,-4,6,EI,1)}],
 karotte:[1130,1030,40,14,function(){br(-12,-3,8,-5,6,E.brot,.8,1,{spitz:16});for(var i=0;i<4;i++)br(8,-5,17,-10+i*3,2,E.laubA,.7,i);ka(-3,-8,2,3,DK[3]);ka(1,-8,2,3,DK[3])}],
 garbeliegt:[1190,1196,80,24,function(){br(-30,-5,16,-8,14,HA,.66,3,{zack:7});for(var i=0;i<14;i++)hal(14+i,-1-i%8,14,5,i);se(-4,-15,-4,0,0,4)}],
 muenze:[1160,836,16,8,function(){kl(0,-3,4,2.6,C.bronze,{v:.7,rau:0});ka(-1,-4,2,1,C.bronze[7])}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: großer Hafer, Garben und Steine am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[60,330,640,1330,1680,1990].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(320,130,160,108,function(){if(i%3===1)fels(-10,-10,40+hs(i,S.s,71)*14,28,i+40+S.s,.38);else if(i%3===0)garbe(-60,8,1.7,i,.5);
  for(var j=0;j<26;j++){var X=-146+j*11.4+zf(i,j,2)*8,h=44+hs(i,j,3)*36,n=.3+zf(i,j,4)*.9;for(var a=0;a<h;a++){var q=a/h,x=X+n*q*q*h*.4;ka(x-1,12-a,1,1,HA[0]);ka(x,12-a,2,1,HA[max(0,min(6,.4+q*3.8+zf(j,5,i)*1.4|0))]);if(h-a<26&&a%6===0)for(var e=-1;e<2;e+=2){var u=2+(h-a)*.24;ka(x+(e<0?-u:1),13-a,u,1,HA[4]);ka(x+e*u,14-a,2,5,HA[e<0?6:5]);pu(x+e*u,19-a,HA[3])}}}},{umriss:0,schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Futterkiste mit Schütte, höchstens 108 × 74 ──
function kiste(g,f){var B=H.zeichnung(112,88,56,76,function(){var i,x,y;br(-44,-36,-44,-64,4,HO,.5,1);br(12,-36,12,-64,4,HO,.44,2);for(i=0;i<2;i++)br(-50,-63+i*10,19,-63+i*10,11,HO,.58-i*.1,i+3,{zack:2,nagel:[8,60]});hu(-16,-60,6,GD);
  ka(-48,-44,64,12,DK[2]);if(f===2)kl(-16,-41,32,15,HA,{v:.7,rau:.12,unten:-34});else if(f===1)kl(-26,-34,20,7,HA,{v:.52,rau:.12});
  for(i=0;i<3;i++)br(-51,-33+i*11,19,-33+i*11,12,HO,.7-i*.07,i+6,{nagel:[5,63]});br(-48,3,-48,-40,6,HO,.66,10,RU);br(16,3,16,-40,6,HO,.5,11,RU);
  // Schütte mit Schieber
  for(y=0;y<18;y++)for(x=-9;x<=9;x++)pu(27+x+y*.35,-20+y,abs(x)>6?T(HO,x<0?.8:.5,x+90,y):f?T(HA,.6+zf(x>>1,y>>1,3)*.5,x,y):DK[3]);br(17,-22,38,-23,5,HO,.8,12);
  if(f===2){sack(43,-1,.72,2,{});sack(-30,6,.8,3,{auf:1});sack(-6,7,.8,4,{n:.06});kl(30,4,15,6,HA,{v:.68,rau:.14,unten:8})}else if(f===1){kl(33,4,11,4,HA,{v:.66,rau:.14,unten:7});sack(-20,6,.76,3,{auf:1})}else{br(-34,4,-8,2,6,SA,.6,3,{zack:4});ka(-24,1,6,2,RO[2])}
  for(i=0;i<8+f*14;i++)pu(zf(i,1,5)*92,5+hs(i,2,5)*4,HA[4+i%4])},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,h=S.L;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Hafer nickt: zwei Büschel sagen zu allem Ja
 [[1190,972],[250,778]].forEach(function(p,k){if([-44,0,44].some(function(q){return mat(p[0]+q,p[1]-6)!==2}))return;teil(p[0],p[1],128,54,64,46,8,6,1.6+k,false,function(i){for(var y=-18;y<4;y+=4)for(var x=-52-hs(y+30,1,k)*5;x<50;x+=4.8){if(hypot(x/52,(y+8)/14)>1.05)continue;var w=sin(i/8*TAU-x/34)*sin(i/8*PI)*1.5;halm(pu,x+zf(x+90|0,y+30,3)*3,y,21+hs(x+90|0,y+30,4)*9,.4+w,HA,zf(x+90|0,y+30,5)*1.4+w*.4)}})});
 // Der Trog läuft über: Ringe in der Pfütze davor
 teil(h[2].x-6,h[2].y+27,190,30,95,14,6,7,.3,false,function(i){if(!i)return;[[-64,-2,0],[-12,1,2],[42,0,4],[84,-1,1]].forEach(function(q){var r=((i+q[2])%6)*2.6+1;for(var a=0;a<TAU;a+=.14)if(abs(sin(a)*r*.36+q[1])<9)pu(q[0]+cos(a)*r*1.3,q[1]+sin(a)*r*.36,WA[r<9?6:5]);if(r<7)ka(q[0]-1,q[1]-5+r*.5,2,3,WA[6])})});
 // Halbtür der Suite schwingt. Er geht, wann er will
 teil(D[1].x-234,D[1].y-4,140,84,12,78,8,8,4.6,false,function(i){var w=[34,56,84,104,112,90,60,40][i],n=6,j;for(j=0;j<n;j++)br(w*(j+.5)/n,0,w*(j+.5)/n,-68+(112-w)/112*(n-j)*1.1,w/n+2,E.ziegel,.72-(112-w)/400+zf(j,1,2)*.1,j+3);[-60,-9].forEach(function(y){br(2,y,w-1,y,7,PZ,.8,y+99)});br(3,-10,w-2,-58,5,PZ,.74,4);if(w>50)hu(w*.5,-34,min(8,w*.09),GD);kl(w-6,-38,3,3,GD,{v:.8,rau:0})},1);
 // Rauch aus dem Kamin der Pferde
 teil(D[1].x-178,D[1].y-322,60,60,24,58,8,6,.2,false,function(i){for(var j=0;j<4;j++){var q=(i/8+j*.25)%1;for(var a=0;a<26*(1-q*.7);a++){var w=hs(a,j,5)*TAU,r=hs(a,j,6)*(4+q*10);pu(q*q*22+cos(w)*r,-4-q*46+sin(w)*r*.7,WS[1+(a&1)+(q<.5?1:0)])}}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'oat-farm',karren:[1000,1185],posten:{feuer:[[1500,1016],[1466,596]],barrikade:[[1130,652],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b);BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);felder(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'oats',x:806,y:1040,r:40,male:function(g,f,h){an(h||H);fassung(b);kiste(g,f)}}]},
 // Licht hat nur das Pferd. In der Kate bleibt es dunkel
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:PX-40,y:346,r:250,farbe:f,kraft:k},{x:PX+36,y:290,r:190,farbe:f,kraft:k*.9},{x:PX-12,y:216,r:110,farbe:f,kraft:k*.7}]}:{}}
});
function fassung(b){FA=FASS[b.fassung]||FASS.gruen;HA=FA['korn'];TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[b.fassung]||H.FASSUNG['gruen']}
})(typeof self!=='undefined'?self:globalThis);
