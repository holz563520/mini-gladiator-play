// WAS DIE DATEI TUT: Kampfbild „Trapper“ (RZ28, RAUBZUG_FAHRPLAN.md): Der Garten ist schön. Bitte nicht betreten. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Himmel, Tannen und Punktzeichner wie in hunter.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, ferner Wald, geschnittene Hecke (hecke) und Rasen oder Schnee Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben). Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: Erdhütte, Schuhregal, Fallenregal, Gartentor, Fellspanner, Netzbaum; Fuß der Hecke bei fuss(x), also hinter der Kampffläche
//  Der Weg (WEG) schlängelt sich um die glatten Stellen (GL). Wer abkürzt, hinterlässt eine Spur, die dort aufhört.
//  Drei Fassungen: grün (gemähter Rasen, Laub), trocken (Goldgras), kalt (Reif, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA,KN,HO,EI,LE,BB,GN,TR,KT,HF,SN,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2,exp=Math.exp;
function Z1(a,b){var L=[[H.t(a),1]];if(b)L.push([H.t(b),1]);return L}function B2(k,s){return{r:BB,k:k,schief:s}}
function ro(x,y,k){return rau(x+40,y+40,k)-.5}function zf(a,b,c){return hs(a,b,c)-.5}
function an(h){H=h;C=h.C;KN=C['knochen'];HO=C['holz'];EI=C['eisen'];LE=C['leder'];BB=C['bleich']}
function ka(x,y,b,h,c){H.kasten(x,y,b,h,c)}function kl(x,y,a,b,r,o){H.klumpen(x,y,a,b,r,o)}function pu(x,y,c){H.punkt(x,y,c)}function ta(x,y,b,h,z,o){H.schild(x,y,b,h,z,o)}function du(x,y,f){H.dunkel(x,y,f)}function se(a,b,c,d,h,w){H.seil(a,b,c,d,h,w)}
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8296ac 9bafc3 b2c3d3 c7d4e0 dae4ec ecf2f7'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),rauch:F('5d5a58 77736f 918d88 aca8a2 c6c2bb dcd8d0'),
 fleisch:F('2a0d0a 481510 6b2119 8c3224 a84a33 c26a4a d89272 ecc3a4'),speck:F('8a5a40 b98a66 dcb993 f2dcbd'),blut:F('2b0807 3f0c0a 5a120e 761a14'),
 braun:F('1c110a 2e1c10 442b19 5d3d24 775233 916a46 ab855e c5a37c'),fuchs:F('34130a 55210f 7a3315 9c481d b9612b d17f42 e4a268 f3c998'),grauf:F('1b1b1d 2d2e31 434549 5b5e63 757980 90949a aeb2b6 cfd1d2'),
 weiss:F('6d6960 8d897f aba79b c5c1b5 dad6ca eae7dd f5f3ec'),blau:F('141c30 1e2b48 2b3e62 3b527e 4f6a98 6b86b0'),kuchen:F('5a2f16 7d4823 a3682f c68a45 e0ad66 f0cd90'),rosa:F('7a2438 a83c55 cf5f77 e88d9d f6bcc3'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),grau:F('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 laubA:F('10200f 183014 21421a 2c5522 39692b 4a7d37 5f9147 78a65b 95ba75'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),laubC:F('2e160b 4a2410 693516 88491d a65f27 bf7833 d29246 e0ab5e ecc47c'),birkenlaub:F('33300d 4a4415 655c1d 837627 a19034 baa845 cdbc59 dccd77 eadf98'),
 tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878')};
var DK=E['dunkel'],BLU=[F('7a1416 b0201f e04a3c'),F('9a8f7c d9d2bf fbf7ea'),F('8a2f55 c4527c ee93ad'),F('8f5a10 d99a22 ffd95e'),F('41306e 6a53a6 a08bd6')];
var FASS={
 gruen:{grund:F('223c18 2d4c1e 3a5d27 496f32 5a803f 6d914e 83a361 9bb479'),erde:F('24160d 33211a 432c1d 553b26 674a31 7a5a3d'),pfad:F('5a4630 6d573c 806a4a 947e5a a7926c b9a680 cbba96 dccdae'),gras:F('223c18 2d4c1e 3a5d27 496f32 5a803f 6d914e 83a361'),hecke:E.laubA,fern:['7d9fae','618895','4c6f70'],tief:['6f9a8a 7fa897 8fb5a2 a2c3b0','3f6a4f 4c795a 5b8866 6d9875'],baum:['kugel','tanne','kugel','kahl'],laub:[E.laubC,E.birkenlaub,E.laubC],n:3400},
 trocken:{grund:F('54401d 6a5226 806431 95773e a98a4d bb9d5f ccb074 dcc48d'),erde:F('3a2314 4e311b 623f24 764f2f 89603c 9b724b'),pfad:F('7a5636 8c6743 9e7951 af8b61 bf9d73 cdae86 dbc09b e8d3b2'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),hecke:E.laubB,fern:['c9a078','a97d59','84604a'],tief:['c2b07a cdbd88 d8ca98 e2d6aa','8f8a4e 9c985b aaa669 b9b47a'],baum:['kugel','kugel','kahl'],laub:[E.birkenlaub,E.braun],n:1500},
 kalt:{grund:F('37443c 46544a 566558 687768 7b8979 8e9b8c a2ada0 b7c0b4'),erde:F('221a17 302622 40332d 51423a 635248 766458'),pfad:F('3c3029 4c3e35 5d4d42 6f5e51 817062 938274 a59587 b7a99b'),gras:F('37443c 46544a 566558 687768 7b8979 8e9b8c a2ada0'),hecke:E.tanne,fern:['a9b9cc','8fa1b8','73879f'],tief:['93a9b8 a1b5c2 b0c2cd c0cfd8','577580 658390 75929d 88a3ac'],baum:['tanne','kahl','kugel','tanne'],laub:[E.laubC,E.braun],n:900}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'reifen',x:w===4?j(520,8):j(410,12),y:j(604,8),r:50,mb:300,mh:300},
  {typ:'bank',x:w===4?j(556,6):j(496,8),y:w===3?j(1010,6):j(1066,8),r:50,mb:320,mh:240},
  {typ:'kuchen',x:j(1238,8),y:j(536,6),r:42,mb:300,mh:240},
  {typ:'tee',x:j(884,10),y:j(572,6),r:42,mb:300,mh:290},
  {typ:'kompost',x:j(322,10),y:j(944,8),r:46,mb:300,mh:240},
  {typ:'bein',x:j(1716,20),y:j(930,10),r:36,mb:280,mh:200},
  {typ:'fels',x:j(1806,8),y:j(1090,14),r:32,mb:260,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Hecke und außerhalb der Kampffläche
 var D=[{typ:'huette',x:262,y:376,mb:500,mh:400},{typ:'schuhe',x:562,y:372,mb:230,mh:330},{typ:'regal',x:842,y:374,mb:500,mh:360},{typ:'tor',x:1200,y:374,mb:380,mh:440},{typ:'spanner',x:1488,y:372,mb:380,mh:300},{typ:'netz',x:1806,y:376,mb:500,mh:560}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?700:600)+z()*50,n=0;y<(w===3?1180:1370);y+=120+z()*56,n++){var t=z(),art=n%2?(t<.6?'topf':'stein'):AR[(n/2+i+(t*2|0))%AR.length];D.push({typ:n%2?art:'baum',art:art,v:(n/2+i+(t*2|0)|0)%3,x:round(n%2?(i?1950+z()*90:40+z()*90):i?2036+z()*50:z()*50-6),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+(rau(x/60,2,S.s)-.5)*8}
// Der Weg: vom Gartentor in Schlangenlinien bis zum Karren
var WEG=[[1200,360],[1196,420],[1080,462],[760,452],[610,500],[640,600],[860,650],[1240,640],[1470,690],[1430,790],[1130,812],[760,770],[590,850],[660,950],[900,930],[1130,960],[1140,1070],[1010,1160],[990,1200]];
// glatte Stellen: [x, y, Halbmesser]. Unter jeder ist es tief
var GL=[[500,444,44],[1060,560,46],[1590,720,58],[1290,880,60],[890,858,46],[420,790,56],[720,560,38],[1000,724,50],[1560,1196,50],[1880,800,56],[170,660,50],[1130,1330,56],[470,1322,66],[1380,452,40],[790,1262,44],[210,1180,48],[1720,1300,60]];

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

// ── Horizont, ferner Wald, Hecke ──
function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});}
function wald(){FA.tief.forEach(function(q,i){var r=F(q),st=[26,40][i],n=ceil(B0/st)+4,top=new Float32Array(B0).fill(400),x,y;
  for(var j=-2;j<n;j++){var cx=(j+hs(j,i,S.s+31)*.8)*st,hh=(TR?190:150)+i*28-hs(j,i,S.s+32)*[34,52][i],w=st*(.6+hs(j,i,S.s+33)*.5),sp=!TR&&(KT||hs(j,i,S.s+34)<.6);for(x=max(0,floor(cx-w));x<min(B0,cx+w);x++){var u=abs(x-cx)/w,t=hh+(sp?u*[70,96][i]+(((x+j*3)%7+7)%7):(1-sqrt(1-u*u))*w*.9)+ro(x/5,j,S.s+i)*8;if(t<top[x])top[x]=t}}
  for(x=0;x<B0;x++)for(y=max(0,top[x]|0);y<350;y++){var d=y-top[x];P(x,y,d<8&&KT&&hs(x>>1,y>>1,i+5)<.75-d*.07?E.schnee[3+i]:T(r,.62-d/(120+i*40)+ro(x/7,y/5,S.s+40+i)*.5+(d<5?.2:0),x,y))}})}
// Heckenfiguren: Mitte x, unten y; Form in eigenen Koordinaten
function rund(x,y,a,b){return x*x/a/a+y*y/b/b<1}function stab(x,y,ax,ay,bx,by,r){var dx=bx-ax,dy=by-ay,t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return hypot(x-ax-dx*t,y-ay-dy*t)<r}
var FIG=[
 // eine Hand, sorgfältig geschnitten. Zwei Finger fehlen auch hier
 [466,196,function(x,y){return rund(x,y+34,30,32)||stab(x,y,0,0,0,-20,15)||stab(x,y,-24,-40,-52,-66,9)||stab(x,y,-18,-56,-24,-112,9.5)||stab(x,y,0,-60,1,-120,9.5)||stab(x,y,17,-58,20,-76,9)||stab(x,y,28,-46,37,-58,8)}],
 // Totenkopf mit offenen Augen
 [1012,204,function(x,y){return(rund(x,y+58,42,38)||abs(x)<24&&y>-40&&y<-4)&&!rund(x+16,y+56,10,11)&&!rund(x-16,y+56,10,11)&&!(abs(x)<5&&y>-42+abs(x)*-1&&y<-32)&&!(y>-20&&abs((x+30)%12-6)>4.4)||stab(x,y,0,8,0,-6,14)}],
 // ein Fangeisen, offen
 [1360,204,function(x,y){var d=hypot(x,y+52),a=atan2(y+52,x);return d<48&&d>33-(a<0||a>0)*13*(1-abs(((a/TAU*13+13)%1)-.5)*2)||stab(x,y,0,8,0,-6,14)}],
 [1626,206,function(x,y){return rund(x,y+18,34,22)||rund(x,y+50,24,18)||rund(x,y+76,14,14)}],
 [40,204,function(x,y){return rund(x,y+30,38,36)}],[1996,204,function(x,y){return rund(x,y+30,38,36)}]];
function dabs(f,x0,y0,x1,y1,grund,k){var r=FA.hecke,n=0;if(k>19)for(y=y0;y<y1;y++)for(x=x0;x<x1;x++)if(f(x,y))P(x,y,T(r,f(x+5,y+5)?.36:.16,x,y));for(var y=y0;y<y1;y+=2.6)for(var x=x0+hs(y|0,1,k)*5;x<x1;x+=5){n++;var X=x+zf(n,k,2)*6,Y=y+zf(n,k,3)*4;if(!f(X,Y))continue;var v=grund(X,Y)+(KT?.1:0)+zf(n,k,4)*.26+ro(X/13,Y/9,k+9)*.3+(f(X-7,Y-7)?0:.17)-(f(X+7,Y+6)?0:.17),D=DAB[n%5],s=hs(n,k,5)<.5,o=!f(X,Y-9);
  for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')P(X+c-2,Y+a-1,KT&&(SN?o&&hs(n,k,6)<.93:o&&hs(n,k,6)<.4)?T(E.schnee,.8+(a?-.12:.1),X,Y):T(r,v+(a===0?.1:a===D.length-1?-.13:0),X,Y))}}
function kopf(x){return 208+sin(x/210+1)*5+(hs(x/52|0,3,S.s)<.5?0:5)}
function hecke(){var x,y;for(x=0;x<B0;x++)for(y=kopf(x)+3|0;y<352;y++)P(x,y,FA.hecke[y<270?1:0]);
 FIG.forEach(function(q,i){dabs(function(x,y){return q[2](x-q[0],y-q[1]-10)},q[0]-70,q[1]-140,q[0]+70,q[1]+20,function(x,y){return.54-(x-q[0])/280},i+20)});
 dabs(function(x,y){return y>kopf(x)},0,200,B0,350,function(x,y){return.56-(y-208)/300-(y>326?.14:0)},7);
 // Schatten der Pfeiler, damit die lange Wand nicht glatt wird
 for(x=0;x<B0;x++){var q=x%260;if(q<16)for(y=kopf(x)|0;y<350;y++)ton(x,y,q<4?1.14:.8)}}
// Bäume am Rand: wenige Sorten, einmal gezeichnet
var BAUM={};
function baumbild(art,v,b){var k=art+v+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){BAEUME[art](v*7+3,v)},{schnee:b.schnee?7:KT?3:0})}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=6,fe=[],s=S.s,i,j,k,x,y,o,W=[],kalt=KT,tr=TR;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));kurve(WEG,function(x,y){W.push([x,y])},110);S.W=W;
 var bk=S.L[1],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.35))}
  var pf=27-d;pf=max(pf,70-hypot((x-bk.x-20)*.6,(y-bk.y)*1.4),66-hypot((x-860)*.36,(y-1050)*.9),52-hypot((x-262)*.4,(y-388)*1.6),44-hypot((x-842)*.2,(y-376)*1.7));if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/190,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4;                       // lichte Stellen
  fe[2][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.09+(1-mi)*.05-max(0,mi-.95)*.4;
  fe[3][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[4][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;
  fe[5][o]=rau(x/230,y/60,s+16)*.7+rau(x/70,y/22,s+17)*.3}                      // Verwehung
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=2,v,r=FA.grund,na=z[3]+ro(x/75,y/75,S.s+80)*76,df=y-F0[x];
   if(z[3]>-59&&na+fr*22>0){m=5;r=na<22+a1*22?FA.pfad:E.wasser;v=.34+(na<16?.1:.06)+(sin(y*.42+a2*4+z[2]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.7}
   else if(z[0]+fr*9>0){m=1;r=FA.pfad;v=(schnee?.4:.5)+l1*.26+l2*.26+(a3-.5)*.14;if(z[0]+fr*9<4)v-=.14}
   else if(df<30+a2*9){m=4;r=FA.erde;v=.5+l1*.4+l2*.4+l3*.1}
   else if(z[1]+fr*.2>(tr?.74:.83)){m=3;r=FA.erde;v=.62+l1*.4+l2*.3}
   // gemäht wird in Streifen
   else v=.5+(((x+y*.5)/64&1)?.075:-.075)+l3*.4+l1*.12+(a3-.5)*.14;
   if(schnee&&m!==5&&(m===1?z[4]+fr*.3>.7:m===4?z[4]+fr*.3>.42:z[4]+fr*.2>.2)){m=6;r=E.schnee;v=.66+l2*.42+l1*.1+(z[5]-.5)*.5}
   else if(kalt&&!schnee&&(m===2||m===3)&&z[4]+fr*.3>.56){r=E.schnee;v=.2+l2*.4+l1*.3;if(hs(x>>1,y>>1,9)<.4){r=FA.gras;v=.7}}
   if(z[3]>-26&&m!==5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===6)v-=.16;else if(m===6)v+=.12;else if(n===2)v-=.12;else if(m===2)v+=.08}}
   if(df<34)v-=.2*(1-df/34);v+=z[2];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*(m===6?.3:.6));Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
// Blatt aus wenigen Punkten: helle Rippe oben links, Schatten darunter
var BL=['110,111,010','011,110','1110,0111','010,111,110','11,11','1100,1111,0110'].map(function(s){return s.split(',')});
function blatt(x,y,r,k,v,g){var D=BL[k%6],m=hs(k,3,8)<.5,n=D[0].length*g,h=D.length*g-(g>1?1:0);for(var e=1;e>=0;e--)for(var a=0;a<h;a++)for(var c=0;c<n;c++)if(D[a/g|0][m?D[0].length-1-(c/g|0):c/g|0]==='1')e?ton(x+c+1,y+a+1,.7):P(x+c,y+a,T(r,v+(a===0?.14:a===(h>>1)?.08:-.04),x+c,y+a))}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
function tritt(cx,cy,dx,dy,holz){function ab(fx,rx,ry,f){var x=cx+dx*fx,y=cy+dy*fx*.86,e=abs(dx);oval(x,y,rx*e+ry*(1-e),(ry*e+rx*(1-e))*.86,function(a,c,u,v){ton(a,c,v<-.3?f-.1:f)});oval(x+1,y+(ry*e+rx*(1-e))*.86+1,rx*.7,1,function(a,c){ton(a,c,1.1)})}if(holz)ab(0,2.6,2.6,.52);else{ab(3,6,3.8,.66);ab(-6,3.2,3,.66)}}
// Stiefelspur entlang einer Kurve; hb 1: der rechte Fuß ist aus Holz, 2: er fehlt
function spur(p,hb){var l=0,i,X=null,Y,n=0;for(i=1;i<p.length;i++)l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);kurve(p,function(x,y){if(X==null){X=x;Y=y;return}var dx=x-X,dy=y-Y,d=hypot(dx,dy);if(d<24)return;dx/=d;dy/=d;X=x;Y=y;var s=n++&1?1:-1,cx=x-dy*7*s,cy=y+dx*7*s*.8,m=mat(cx,cy);if(m===9||m===5||hb>1&&s>0)return;tritt(cx,cy,dx,dy,s>0&&hb)},l|0)}
var BV=['01210','12321','23432','12321','01210'],BK=['0110','1221','1331','0110'];
function blume(x,y,h,k,g){var c=BLU[k%5],M=g?BV:BK,a,e;for(a=0;a<h;a++)P(x,y-a,FA.gras[1+(a>>2)%3]);for(a=1;a<4;a++){P(x-a,y-h*.35-a*.7,FA.gras[3+(a&1)]);P(x+a,y-h*.2-a*.7,FA.gras[2+(a&1)])}M.forEach(function(q,a){for(e=0;e<q.length;e++)if(q[e]>0)P(x-(q.length>>1)+e,y-h-3+a,q[e]>(g?3:2)?(k%5===3?FA.erde[1]:BLU[3][2]):c[a+e<3?2:a+e<5?1:0])})}
// Beet: Erde im Steinkranz, darin Blumen in Reih und Glied
function beet(cx,cy,rx,ry,k){if(mat(cx,cy)===5||S.w>1&&S.R.nass(cx,cy)>-60)return;schatten(cx+4,cy+6,rx+8,ry+6,.74);oval(cx,cy,rx,ry,function(x,y,u,v,q){P(x,y,T(FA.erde,.5-v*.14+ro(x/4,y/3,k)*.5-(v<-.6?.2:0),x,y));MAT[y*B0+x]=4});for(var a=0;a<TAU;a+=11/rx)kiesel(cx+cos(a)*rx,cy+sin(a)*ry,5.4+hs(a*20|0,k,1)*1.6,E.weiss,k+(a*9|0));for(var r=0;r<3;r++)for(var i=-4;i<5;i++){var x=cx+i*rx*.19+(r&1)*4,y=cy-ry*.45+r*ry*.5;if(rund(x-cx,y-cy,rx*.86,ry*.84))blume(x,y,7+hs(i+9,r,k)*5,k+r,1)}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,schnee=b.schnee;
 for(i=0;i<7000;i++){x=z()*B0;y=380+z()*1060;m=mat(x,y);if(m>4||m===2&&i%3)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y+1,.8)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 // Laub, auf dem Weg weniger: hier wird gefegt
 for(i=0;i<FA.n*(schnee?.25:1);i++){x=z()*B0;y=372+z()*1066;m=mat(x,y);if(m===9||m===5||m===1&&i%6)continue;if(z()>.25+hypot((x-1040)/900,(y-800)/480)*.8)continue;blatt(x,y,FA.laub[i%FA.laub.length],i,.46+z()*.3,i%3===0?2:1)}
 // Büschel an Kanten und im Schnee
 for(i=0;i<(schnee?1500:3000);i++){x=z()*B0;y=384+z()*1050;m=mat(x,y);if(m!==2&&m!==3&&!(m===6&&i%5===0)||hypot((x-1040)/900,(y-800)/520)<z())continue;var n=3+z()*3|0,h=4+z()*7;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 // Spuren: wer dem Weg folgt, kommt an. Wer abkürzt, nicht. Einer kam auf Holzbein und hüpfte heim
 spur(WEG.slice(1));[[[1196,400],[1140,500],[1062,552]],[[610,520],[540,480],[504,452]],[[1430,790],[1370,840],[1296,874]],[[760,780],[830,830],[884,856]],[[1470,690],[1530,690],[1584,716]],[[590,850],[500,820],[428,794]],[[990,1190],[1060,1280],[1126,1324]],[[2060,700],[1960,760],[1888,796]],[[30,560],[90,610],[164,654]]].forEach(function(p){spur(p)});
 spur([[2070,1010],[1920,950],[1766,946]],1);spur([[1690,958],[1570,955],[1530,1090],[1480,1190],[1370,1330],[1200,1436]],2);
 // die glatten Stellen
 GL.forEach(function(p,k){var cx=p[0],cy=p[1],rx=p[2],ry=rx*.44,q=schnee?E.schnee:FA.grund;if(mat(cx,cy)===5||S.w>1&&S.R.nass(cx,cy)>-rx||S.weg&&abs(cy-S.weg(cx))<60)return;
  oval(cx,cy,rx+3,ry+3,function(x,y,u,v,d){if(mat(x,y)===9)return;if(d>.9){ton(x,y,v+u*.4>0?1.12:.8);return}P(x,y,T(q,(schnee?.8:.56)+v*.09+u*.03+(schnee?0:ro(x/2,y/2,k)*.16),x,y));
   // darunter liegt ein Geflecht, wer hinschaut, sieht es
   if(((x-cx+y*2-cy*2)%26+26)%26<2&&hs(x>>3,y>>2,k)<.5||((x-cx-y*2+cy*2)%30+30)%30<2&&hs(x>>3,y>>2,k+1)<.4)ton(x,y,.9)});
  for(i=0;i<5;i++){a=hs(i,k,1)*TAU;x=cx+cos(a)*rx*.9;y=cy+sin(a)*ry*.9;for(j=0;j<13;j++){P(x+cos(a)*j,y+sin(a)*j*.6-1,E.eiche[4+(j&1)]);ton(x+cos(a)*j,y+sin(a)*j*.6,.75)}}
  if(!schnee)for(i=0;i<rx*2.4;i++){a=hs(i,k,2)*TAU;m=sqrt(hs(i,k,3))*.9;blatt(cx+cos(a)*rx*m,cy+sin(a)*ry*m,FA.laub[i%FA.laub.length],i,.5+hs(i,k,4)*.24,1+(i%3===0))}});
 // Kantensteine am Weg, brav auf Abstand
 for(j=-1;j<2;j+=2){var X=0,Y=0;for(i=2;i<S.W.length-5;i++){p=S.W[i];var q=S.W[i+1],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1;x=p[0]-dy/d*30*j;y=p[1]+dx/d*23*j;m=mat(x,y);if(hypot(x-X,y-Y)<19||m===1||m===9||m===5||hs(i,j+2,S.s)<.12||S.weg&&abs(y-S.weg(x))<56)continue;X=x;Y=y;kiesel(x,y,3.6+hs(i,j+3,1)*1.4,E.weiss,i)}}
 // Blumenrabatte vor der Hecke, dazu Rundbeete
 for(i=0;i<760;i++){x=z()*B0;if(x>70&&x<440||x>620&&x<1070||x>1120&&x<1290)continue;y=fuss(x)+6+z()*28;if(mat(x,y)===5)continue;blume(x,y,7+z()*9,(rau(x/60,1,S.s+70)*9|0),i%3)}
 beet(1010,1330,58,23,0);beet(1880,640,46,19,2);beet(220,1330,54,22,4);beet(1430,1370,52,20,1);}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(C.stein,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
// Fell von vorn: Rumpf, vier Beinlappen, Schwanz. o.haut = Lederseite, o.zug = Schrägzug beim Schwingen, o.kurz = ohne Schwanz
function fell(cx,cy,w,h,r,k,o){o=o||{};function q(t){return max(0,1-t*t)}for(var y=-h/2;y<h*(o.kurz?.5:.62);y++){var v=y/(h/2),b=v>1?.12*(1.24-v)/.24+.03:.54+.08*cos(v*2.2)+.4*q((v+.68)/.24)+.36*q((v-.62)/.24);if(v<-.9)b*=.5;b+=(rau(y/3+40,1,k)-.5)*.1;var zug=(o.zug||0)*(y+h/2);
  for(var x=floor(-w/2*b);x<=w/2*b;x++){var u=x/(w/2),e=b-abs(u),l=.56-u*.2-v*.07;if(e<hs(x>>1,y>>1,k)*.07)continue;if(o.haut)l+=ro(x/9,y/7,k)*.36+(e<.1?-.2:0)+(abs(u)<.03?-.1:0);else l+=ro(x/1.7,y/6,k)*.5-(abs(u)<.12?.16:0)+(e<.12?.12:0);if(o.quer)pu(cx+y,cy+x*.52,T(r,l+x/w*.1,x+200,y+300));else pu(cx+x+zug,cy+y,T(r,l,x+200,y+300))}}}
// Schinken am Haken: Knochen oben, unten rund, Speckrand rechts
function keule(x,y,g,k){br(x,y-g*4,x,y+g*4,max(2,g*1.6),KN,.7,k,RU);kl(x-g,y-g*4,g*1.4,g*1.2,KN,{v:.8,rau:0});kl(x+g,y-g*4,g*1.4,g*1.2,KN,{v:.7,rau:0});for(var j=0;j<g*15;j++){var t=j/(g*15),w=g*(1.6+5.4*sin(pow(t,.8)*Math.PI*.86));if(t>.93)w*=sqrt((1-t)/.07);for(var i=-round(w);i<=w;i++){var u=i/(w||1);pu(x+i,y+g*2+j,u>.62?T(E.speck,.7-t*.3,i+60,j+60):T(E.fleisch,.6-u*.26-t*.12+ro(i/3,j/6,k)*.36,i+60,j+60))}}}
function streifen(x,y,l,k){for(var j=0;j<l;j++)for(var i=-3;i<4;i++){if(abs(i)===3&&hs(j>>1,i,k)<.4)continue;var m=sin(j/6+k)*1.4;pu(x+i+m,y+j,T(E.fleisch,.5-i*.07+(abs(i-1)<1&&rau(j/7,3,k)>.4?.34:0)-(j<3?.2:0),i+40,j))}}
function wurst(x,y,n,k){for(var i=0;i<n;i++){kl(x+sin(i*1.7)*2,y+i*9,3.6,5,E.fleisch,{v:.62,rau:.04,k:i+k});ka(x-1,y+i*9-5,2,2,C.seil[4])}}
function stiefel(x,y,o){ka(x-6,y-20,10,16,LE[4]);ka(x-6,y-20,3,16,LE[5]);ka(x-6,y-6,18,7,LE[3]);ka(x-6,y+1,18,1,LE[0]);ka(x-6,y-20,10,2,LE[6]);if(o){ka(x-1,y-22,5,5,0);ka(x+2,y-17,3,3,0)}}
function kreis(x,y,rx,ry,r,w,v){for(var a=0,n=(rx+ry)*4;a<n;a++){var t=a/n*TAU;ka(x+cos(t)*rx,y+sin(t)*ry,w,w,T(r,(v||.55)-cos(t)*.16-sin(t)*.2,a>>2,3))}}
// Fangeisen an der Wand: Ring, Zähne nach innen, Teller in der Mitte
function eisen(x,y,r){var w=max(2,r*.13),n=max(8,round(r*.2)*2),t=r*.34,X,Y;for(X=-1;X<2;X+=2){kreis(x+X*(r+r*.2),y,r*.26,r*.13,EI,max(1,r*.07),.5)}ka(x-r,y-w*.35,r*2,max(1,w*.7),EI[3]);
 for(Y=-r;Y<=r;Y++)for(X=-r;X<=r;X++){var d=hypot(X,Y),a=atan2(Y,X),q=((a/TAU*n+n)%1),l=t*(1-abs(q-.5)*2.3);if(d>r)continue;if(d>r-w)pu(x+X,y+Y,T(EI,.54-X/r*.2-Y/r*.26+(d>r-w*.4?.1:-.08)+ro(X/3,Y/3,4)*.3,x+X+300,y+Y+400));else if(l>0&&d>r-w-l)pu(x+X,y+Y,EI[q<.5?6:3])}
 kl(x,y,r*.27,r*.24,EI,{v:.5,rau:.02});kl(x-r,y,w*.8,w*.8,EI,{v:.66,rau:0});kl(x+r,y,w*.8,w*.8,EI,{v:.5,rau:0})}
// Fangeisen am Boden: auf = 1 gespannt, 0 zugeschnappt
function falle(x,y,g,auf){var i,s,h=g*.42;function zahn(a,b,l){for(var j=0;j<l;j++)ka(a-(l-j)*.2,b-j,max(1,(l-j)*.42),1,EI[j<l*.4?4:7])}
 for(s=-1;s<2;s+=2)kreis(x+s*g*1.36,y,g*.36,g*.13,EI,2,.5);br(x-g*1.1,y,x+g*1.1,y,max(3,g*.14),EI,.4,3);
 for(s=-1;s<2;s+=2){if(s>0&&auf>.5){kl(x,y-2,g*.32,g*.13,EI,{v:.62,rau:0})}for(i=0;i<=40;i++){var a=i/40*Math.PI,X=x-cos(a)*g,Y=y+sin(a)*(auf*h*s-(1-auf)*g*.8);ka(X,Y,3,3,T(EI,.56-cos(a)*-.12,i,s+2));if(i%5===2&&i)zahn(X+1,Y,g*.24)}}}
function zettel(x,y,h,b,z,o){br(x,2,x,y+6,5,HO,.5,h,RU);ta(x,y,b,z.length*13+2,z,o||B2(h,.02))}
function flor(x,y,h,k){br(x,y,x+zf(k,1,2)*4,y-h,2,C.stroh,.3,k);x+=zf(k,1,2)*4;var c=BLU[k%5];ka(x-2,y-h-3,5,5,c[1]);ka(x-1,y-h-4,3,2,c[2]);ka(x-3,y-h-1,2,2,c[1]);ka(x+2,y-h,2,2,c[0]);ka(x,y-h-1,1,1,BLU[3][2])}
function pelz(x,y,rx,ry,r,k){for(var Y=-ry;Y<=ry;Y++)for(var X=-rx;X<=rx;X++){var a=atan2(Y,X),d=hypot(X/rx,Y/ry);if(d>.93+.07*sin(a*11+k))continue;pu(x+X,y+Y,T(r,.56-X/rx*.16-Y/ry*.12+ro(X/1.8,Y/5,k)*.5-(abs(X)<rx*.13?.14:0)+(d>.8?.14:0),X+200,Y+300))}}
function reif(x,y,rx,ry,k){for(var i=0;i<14;i++){var a=i/14*TAU;se(x+cos(a)*rx,y+sin(a)*ry,x+cos(a)*rx*.76,y+sin(a)*ry*.76,0,2)}kreis(x-2,y-2,rx,ry,HF.holz,5,.6)}
function dreibein(h,w,k){balken(-w,4,-3,-h,9,.52,k);balken(w,4,3,-h,9,.42,k+1);for(var i=0;i<4;i++)se(-9,-h+4+i*3,9,-h+5+i*3,0,3)}

// ── Bäume ──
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
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.eiche,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 kahl:function(k){var r=E.grau,h=210;stamm(h,15,r,k,20);(function zweig(x,y,a,l,w,t){var X=x+cos(a)*l,Y=y+sin(a)*l;br(x,y,X,Y,max(2,w),r,.46,k+t,RU);if(t>3)return;for(var i=0;i<3;i++)zweig(x+(X-x)*(.6+i*.2),y+(Y-y)*(.6+i*.2),a+(i-1)*.62+zf(k*7+t,i,x|0)*.4,l*(.72-i*.03),w*.62,t+1)})(18,-h+16,-1.6,56,11,0)},
 // Kugelbäumchen, mit der Schere erzogen
 kugel:function(k,v){var h=120+v*14,r=FA.hecke;stamm(h,9,E.eiche,k,0);krone([[0,-h-44,56,54]],r,k,.52);for(var i=0;i<7;i++){var a=hs(i,k,1)*TAU,q=hs(i,k,2)*40;flor(cos(a)*q,-h-36+sin(a)*q,4,v+1)}}};

// ── Große Dinge ──
var DING={
 // Erdhütte: ein bewohnter Hügel. Der Stolperdraht spannt vor der eigenen Tür
 huette:function(d,b){var i,x,y,a,f=HF,w=206,h=176,r=SN?E.schnee:FA.grund;
  br(104,-120,103,-196,15,EI,.4,2,RU);br(94,-196,114,-196,8,EI,.5,3);br(98,-204,111,-204,5,EI,.6,3);
  for(y=-h;y<5;y++){var W=w*pow(1-pow(-y/h,2.2),.5)+ro(y/9,1,3)*9;if(y>0)W=w;for(x=-W|0;x<=W;x++){var v=.66-x/w*.2+y/h*.02-pow(abs(x)/w,3)*.24-(y>-14?.12:0);pu(x,y,T(r,v+ro(x/2,y/5,d.k)*(SN?.14:.46)+ro(x/22,y/14,4)*.24,x+300,y+300))}}
  for(i=0;i<(SN?70:260);i++){a=hs(i,1,5)*Math.PI;var q=.72+hs(i,2,5)*.3;x=-cos(a)*w*q;y=-pow(sin(a),.8)*h*q;if(y>-20)continue;for(var j=0;j<6+hs(i,3,5)*8;j++)pu(x+j*zf(i,4,5)*.7,y-j,FA.gras[min(6,2+(j>>1))])}
  // Stirnwand aus liegenden Stämmen, oben rund
  for(i=0;i<9;i++){y=-8-i*14;var W2=138*sqrt(max(.1,1-pow(i/10.5,2.4)));br(-W2,y,W2,y,15,f.holz,.5+zf(i,4,d.k)*.12,d.k+i*3,RU);kl(-W2,y,7.4,7,HO,{v:.68,rau:.05,k:i});kl(W2,y,7.4,7,HO,{v:.58,rau:.05,k:i+9})}
  for(i=0;i<=60;i++){a=i/60*Math.PI;kl(-cos(a)*148,-pow(sin(a),.82)*142-3,9+hs(i,2,6)*4,8,r,{v:.62-cos(a)*-.08,k:i,rau:.4})}
  // Tür rund, Blatt offen, Dunkel mit einem Licht hinten
  for(y=-102;y<4;y++)for(x=-36;x<=36;x++)if(y>-66||x*x+(y+66)*(y+66)<36*36)pu(x,y,T(DK,.08+(y>-14?.24:0)+max(0,.5-hypot(x-14,y+44)/40)+zf(x>>1,y>>1,3)*.2,x+90,y+120));laterne(14,-60,1);
  for(i=0;i<=26;i++){a=i/26*Math.PI;quader(-cos(a)*42,-66-sin(a)*42,7,6,i+d.k,.54)}for(i=0;i<5;i++){quader(-42,-58+i*13,7,6,i+40,.58);quader(42,-58+i*13,7,6,i+50,.46)}
  for(i=0;i<3;i++)br(52+i*10,3-i*2,54+i*10,-86+i*5,11,C.rot,.46-i*.05,d.k+i+60,{zack:3});br(48,-70,80,-67,5,EI,.5,4);br(48,-20,80,-20,5,EI,.5,5);
  // Stolperdraht mit Glöckchen
  br(-52,4,-52,-22,5,HO,.6,6,RU);br(88,4,88,-22,5,HO,.5,7,RU);se(-52,-16,88,-16,3,1);kl(22,-9,4,4,C.bronze,{v:.7,rau:0});ka(21,-5,2,3,C.bronze[2]);ta(-98,-18,78,14,Z1('draht'),B2(5,-.03));
  // Fenster, Schneeschuhe, Fell, Schlingen am Nagel
  ka(-112,-78,40,32,DK[2]);for(y=0;y<26;y++)for(x=0;x<34;x++)pu(-109+x,-75+y,T(E.gelb,.6-hypot(x-14,y-15)/32+zf(x>>1,y>>1,4)*.2,x,y));br(-116,-80,-68,-80,6,f.holz,.62,7);br(-118,-44,-66,-44,8,f.holz,.66,8);br(-92,-78,-92,-46,4,f.holz,.5,9);br(-110,-62,-74,-62,3,f.holz,.5,9);for(i=0;i<5;i++)flor(-112+i*10,-45,6+(i&1)*4,i);
  [[98,-72,.3],[112,-72,-.3]].forEach(function(p,n){for(i=0;i<60;i++){a=i/60*TAU;var X=cos(a)*9,Y=sin(a)*21;ka(p[0]+X-Y*p[2],p[1]+Y+X*p[2],3,3,HO[n?6:7])}for(i=-14;i<15;i+=5)br(p[0]-8-i*p[2],p[1]+i,p[0]+9-i*p[2],p[1]+i+3,2,C.seil,.6,i)});
  for(i=0;i<3;i++)for(a=0;a<TAU;a+=.12)pu(-126+cos(a)*(6+i),-28+i*3+sin(a)*(9+i),C.seil[3+i%2]);
  ta(0,-150,150,34,[[H.t('heim1'),1],[H.t('heim2'),1]],{k:d.k%40,schief:-.015})},
 // Nur linke Schuhe
 schuhe:function(d){var i,r,f=HF;balken(-70,4,-70,-146,10,.54,d.k);balken(70,4,70,-146,10,.44,d.k+1);for(i=0;i<8;i++)br(-64,-10-i*17,64,-10-i*17,17,f.brett,.2+hs(i,2,d.k)*.1,d.k+i);
  for(r=0;r<3;r++){br(-76,-8-r*44,76,-8-r*44,8,HO,.64,r+5);for(i=0;i<4;i++){if(r===1&&i===2)continue;var x=-50+i*33,y=-13-r*44,c=[LE,C.rot,E.blau,E.grau,LE][(r*4+i)%5];
   if(r===2&&i===1){br(x,y+1,x,y-22,8,HO,.7,3,RU);kl(x,y-22,6,3,HO,{v:.8,rau:0});continue}ka(x-6,y-21,10,17,c[3]);ka(x-6,y-21,3,17,c[4]);ka(x-6,y-6,18,7,c[2]);ka(x-6,y+1,18,1,DK[1]);ka(x-6,y-21,10,2,c[5]||c[4]);if(hs(i,r,8)<.4)for(var j=0;j<4;j++)ka(x-5+j*3,y-13+(j&1),2,2,DK[1])}}
  H.dach(0,-168,166,24,f.dach,d.k,{oben:140,lage:11});ta(0,-206,146,34,Z1('schuh1','schuh2'),{k:7,schief:.02})},
 // Fallenregal nach Größe. Die letzte steht davor, mit Fußmatte
 regal:function(d){var i,f=HF,X=[-196,-168,-127,-70,8],R=[6,10,16,25,37],N=['g1','g2','g3','g4','g5'];balken(-216,5,-216,-150,13,.54,d.k);balken(84,5,84,-150,13,.44,d.k+1);for(i=0;i<8;i++)br(-210,-22-i*17,80,-22-i*17,18,f.brett,.26+hs(i,2,d.k)*.12,d.k+i+3,{nagel:[8,280]});
  for(i=0;i<5;i++){eisen(X[i],-88,R[i]);if(i>1)ka(X[i]-1,-88-R[i]-5,3,5,EI[6]);ta(X[i]+(i?0:6),-34+(i&1)*2-(i?0:20),max(30,H.t(N[i]).length*7+6),13,Z1(N[i]),B2(i+3,zf(i,1,4)*.06))}
  H.dach(-66,-174,338,28,f.dach,d.k,{oben:300,lage:12});
  // die Mannshohe
  br(98,3,120,-30,9,HO,.4,8,RU);br(212,3,190,-30,9,HO,.36,9,RU);eisen(157,-70,60);br(118,-1,192,-1,16,C.stroh,.6,4,{zack:3});H.wort(H.t('matte'),157,-8,1,DK[0]);ta(155,-166,96,19,Z1('g6'),{k:5,schief:.03});
  ta(-66,-222,220,46,[[H.t('regal1'),2],[H.t('regal2'),1]],{k:d.k%50,schief:-.012});
  for(i=0;i<9;i++)ka(100+hs(i,1,9)*110,1+hs(i,2,9)*3,3,2,[C.rot[3],E.weiss[4],LE[4]][i%3])},
 // Gartentor: Rosenbogen, darüber eine Blumenampel mit Stacheln
 tor:function(d){var i,s,x,y,a;
  for(y=-150;y<3;y++)for(x=-52;x<=52;x++){if(y<-98&&x*x+(y+98)*(y+98)>52*52)continue;var t=(y+150)/152;pu(x,y,y<-70?T(FA.tief[1].length?F(FA.tief[1]):FA.hecke,.6+ro(x/6,y/5,4)*.5,x+99,y+300):abs(x-sin(y/11)*12*(t-.4))<5+t*24?T(FA.pfad,.62+ro(x/4,y/2,3)*.3,x+99,y+300):T(SN?E.schnee:FA.grund,.66+ro(x/4,y/2,5)*.24,x+99,y+300))}
  // hinten im Garten: lauter kleine Kreuze, ordentlich ausgerichtet
  for(i=0;i<3;i++)for(s=0;s<6;s++){x=-44+s*17+(i&1)*4;y=-64+i*15;if(abs(x-sin(y/11)*12*((y+150)/152-.4))<9+i*3)continue;var g=5+i*2;ka(x,y-g,1+(i>1),g+1,E.weiss[5]);ka(x-1-i,y-g+2,3+i*2,1+(i>1),E.weiss[4])}
  // Flügel aus Latten, der rechte steht offen
  for(s=-1;s<2;s+=2)for(i=0;i<8;i++){x=s*(76+i*13);y=-54-(i%2)*4;br(x,4,x,y,9,E.weiss,.62-s*.05,i+d.k,{spitz:0});for(a=0;a<6;a++)ka(x-a*.8,y-6+a,a*1.6+1,1,E.weiss[5])}for(s=-1;s<2;s+=2){br(s*66,-42,s*176,-42,6,E.weiss,.5,5);br(s*66,-16,s*176,-16,6,E.weiss,.46,6)}
  for(i=0;i<4;i++){x=48+i*4;br(x,4-i*2,x,-60+i*3,4,E.weiss,.56-i*.05,i+30)}
  // Pfosten und Bogen
  for(s=-1;s<2;s+=2){br(s*60,5,s*60,-104,11,E.weiss,.62-s*.07,d.k,RU);br(s*46,3,s*46,-104,5,E.weiss,.5,d.k+1,RU);for(i=0;i<8;i++)br(s*60,-8-i*13,s*46,-14-i*13,3,E.weiss,.6,i)}
  for(i=0;i<=70;i++){a=i/70*Math.PI;kl(-cos(a)*60,-104-sin(a)*60,5.5,5.5,E.weiss,{v:.6+cos(a)*.1,rau:0});kl(-cos(a)*47,-104-sin(a)*47,2.6,2.6,E.weiss,{v:.5,rau:0})}
  for(i=0;i<330;i++){a=hs(i,1,d.k);if(a<.5){x=(i&1?1:-1)*(53+zf(i,2,3)*26);y=-hs(i,3,3)*108}else{a=(a-.5)*TAU;var q=54+zf(i,2,3)*27;x=-cos(a)*q;y=-104-sin(a)*q}kl(x,y,4,2.8,FA.hecke,{v:.5+hs(i,4,3)*.3,k:i,rau:.4})}
  for(i=0;i<64;i++){a=hs(i,5,d.k);if(a<.45){x=(i&1?1:-1)*(53+zf(i,6,3)*24);y=-hs(i,7,3)*104}else{a=(a-.45)/.55*Math.PI;q=54+zf(i,6,3)*24;x=-cos(a)*q;y=-104-sin(a)*q}var c=BLU[i%4===0?1:0];kl(x,y,4.4,4,c,{v:.62,rau:.15,k:i});pu(x,y,c[0]);pu(x+1,y-1,c[2])}
  // Blumenampel: eine Stachelkugel, hübsch bepflanzt
  se(-1,-158,-1,-126,0,3);for(i=0;i<12;i++){a=i/12*TAU+.2;br(0+cos(a)*13,-108+sin(a)*13,cos(a)*24,-108+sin(a)*24,5,EI,.7,i,{spitz:0});ka(cos(a)*25-1,-109+sin(a)*25,2,2,EI[7])}kl(0,-108,16,16,EI,{v:.42,rau:.02});for(i=0;i<7;i++)flor(-12+i*4,-120+abs(i-3),4+(i&1)*4,i);
  // der Draht dazu
  se(-46,-13,46,-13,2,1);
  ta(0,-226,204,50,[[H.t('tor1'),2],[H.t('tor2'),1]],{k:d.k%40,schief:.012});br(-70,-176,-64,-120,7,E.weiss,.6,1);br(70,-176,64,-120,7,E.weiss,.5,2)},
 // Fellspanner in Weidenreifen: Fuchs, Wolf, Postbote
 spanner:function(d){var i;balken(-150,5,-146,-146,12,.54,d.k);balken(150,5,146,-146,12,.44,d.k+1);balken(-160,-138,160,-140,13,.6,d.k+2);
  [[-96,30,40,E.fuchs,'f1'],[0,36,46,E.grauf,'f2'],[100,33,46,null,'f3']].forEach(function(q,n){var x=q[0],y=-74;se(x-8,-134,x-8,y-q[2]+2,0,2);se(x+8,-134,x+8,y-q[2]+2,0,2);reif(x,y,q[1]+6,q[2]+5,n);
   if(q[3])pelz(x,y,q[1]-6,q[2]-7,q[3],n*3+2);else{for(var Y=-32;Y<34;Y++)for(var X=-20;X<=20;X++){var e=abs(X)<(Y<-20?17:19+Y*.06)&&(Y<-4||abs(X)>2+(Y+4)*.1);if(e)pu(x+X,y+Y,T(E.blau,.6-X/60+ro(X/5,Y/6,3)*.3-(Y<-26?.2:0)-(abs(X)<4&&Y<0?.1:0),X+90,Y+90))}ka(x-17,y-29,34,3,LE[4]);ka(x-3,y-30,6,5,C.bronze[5]);ka(x+6,y+8,8,8,C.rot[4]);for(i=0;i<4;i++)pu(x+6+i*2,y+7,E.weiss[5])}
   ta(x,-24,H.t(q[4]).length*7+14,14,Z1(q[4]),B2(n+3,(n-1)*.03))});
  ta(0,-186,170,34,Z1('sp1','sp2'),{k:12,schief:.015})},
 // Netzbaum: Gästezimmer mit Kissen und Kerze. Der Stiefel in der Schlinge pendelt (leben)
 netz:function(d){var r=E.grau,i,a,x,y;stamm(236,27,r,d.k%90,10);[[4,-214,-92,-322,17],[14,-216,96,-330,16],[8,-226,22,-372,15],[-50,-272,-168,-296,10],[56,-276,160,-300,10],[-92,-320,-150,-384,8],[-88,-318,-60,-398,7],[96,-328,82,-400,7],[96,-330,150,-380,8],[22,-370,-10,-430,7],[22,-370,58,-436,7],[-166,-296,-206,-330,5],[160,-300,206,-326,5]].forEach(function(q,i){br(q[0],q[1],q[2],q[3],q[4],r,.48-(q[2]>0?.06:0),i,RU)});
  for(i=0;i<26;i++){var q=[[-150,-384],[-60,-398],[82,-400],[150,-380],[-10,-430],[58,-436],[-206,-330],[206,-326]][i%8];br(q[0],q[1],q[0]+zf(i,1,3)*50,q[1]-14-hs(i,2,3)*26,3,r,.5,i,RU)}
  // Netz
  se(-118,-286,-118,-226,0,4);for(y=-226;y<-112;y++){var t=(y+226)/114,w=6+50*pow(sin(min(1,t*1.08)*Math.PI*.5),1.1)*(t>.72?sqrt(max(0,1-pow((t-.72)/.29,2))):1);for(x=-w|0;x<=w;x++){if(y>-168){var u=y>-140?.3:.14;pu(-118+x,y,T(DK,u+zf(x>>1,y>>1,4)*.1,x+90,y+300))}}
   for(x=-w|0;x<=w;x++)if((((x+y)%13)+13)%13<2||(((x-y)%13)+13)%13<2||abs(x)>w-2)pu(-118+x,y,C.seil[x<0?4:3])}
  kl(-140,-136,20,8,E.weiss,{v:.62,rau:.06});br(-150,-124,-82,-126,11,C.rot,.46,3);kl(-104,-141,7,7,KN,{v:.7,rau:.03});ka(-108,-142,3,3,DK[0]);ka(-103,-142,3,3,DK[0]);kl(-104,-134,4,3,KN,{v:.6,rau:0});ka(-114,-150,20,3,LE[1]);ka(-110,-157,12,7,LE[3]);ka(-86,-140,4,9,KN[5]);ka(-85,-144,2,4,E.gelb[3]);
  for(y=-160;y<-116;y++)for(x=-52;x<53;x++)if(((x+y)%13+13)%13<1||((x-y)%13+13)%13<1)pu(-118+x*(1-max(0,(y+134)/60)),y,C.seil[4]);
  ta(-118,-104,132,30,Z1('gast1','gast2'),B2(d.k%30,-.03));ta(6,-66,92,30,Z1('ast1','ast2'),B2(5,.03));
  for(i=0;i<7;i++){br(-16+i*2,-160+i*3,-2+i*2,-164+i*3,2,BB,.8,i)}},
 // Felder: großer Reif auf dem Dreibein
 reifen:function(d){dreibein(142,58,d.k);br(0,-130,20,0,8,HF.holz,.34,5,RU);reif(0,-68,48,54,1);pelz(0,-68,36,41,E.braun,6);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){for(var i=0;i<4;i++)ka(q[0]*24+i*3-4,-68+q[1]*32,2,5,KN[5])});ta(0,-4,102,28,Z1('reif1','reif2'),B2(d.k%30,-.02))},
 // Werkbank: zerlegtes Eisen, Ölkanne, grüner Daumen im Glas, die Zählung an der Tafel
 bank:function(d){var i,x,y;balken(-66,2,-62,-40,11,.42,d.k);balken(66,2,62,-40,11,.36,d.k+1);br(-62,-12,62,-14,8,HO,.32,d.k+2);
  br(-72,-50,-72,-122,6,HO,.5,3);br(20,-50,20,-122,6,HO,.44,4);for(i=0;i<3;i++)br(-80,-116+i*17,28,-116+i*17,18,HO,.32+i*.04,i+9,{zack:3});H.wort(H.t('finger'),-26,-124,1,E.weiss[5]);['10','9','8'].forEach(function(t,k){x=-58+k*32;H.wort(t,x,-108,2,k>1?E.weiss[6]:E.weiss[3]);if(k<2)for(i=-10;i<11;i++)ka(x+i,-97-i*.5,2,2,C.rot[4])});
  for(i=0;i<3;i++)br(-78,-52+i*8,78,-52+i*8,9,HO,.64-i*.03,d.k+4+i,{zack:3,nagel:[8,144]});br(-78,-33,78,-33,10,HO,.42,d.k+9,{zack:3});
  falle(-38,-55,15,1);br(-8,-52,10,-60,4,HO,.7,2,RU);ka(8,-66,6,11,EI[5]);
  // Glas: der grüne Daumen
  ka(34,-76,17,24,F('8fb0a4')[0]);ka(36,-74,13,20,F('b7d0c0')[0]);br(42,-56,43,-68,8,E.laubA,.74,1,RU);ka(40,-71,4,3,E.laubA[8]);ka(33,-79,19,4,LE[4]);ka(36,-74,2,18,E.weiss[6]);ta(44,-44,76,13,Z1('daumen'),B2(4,.02));
  balken(84,3,83,-116,8,.5,d.k+12);br(84,-112,62,-114,5,HO,.6,2,RU);laterne(63,-105,1);
  for(i=0;i<4;i++)for(var a=0;a<TAU;a+=.3)pu(-30+i*6+cos(a)*4,-4+sin(a)*2.4,EI[a>3?6:3])},
 // Kistenfalle mit dreistöckigem Kuchen
 kuchen:function(d){var i,x,y,f=HF;
  kl(30,-3,36,9,E.weiss,{v:.66,rau:0});kl(30,-5,31,6,E.weiss,{v:.5,rau:0});
  [[26,16,0],[19,13,16],[12,11,29]].forEach(function(q,n){for(y=0;y<q[1];y++)for(x=-q[0];x<=q[0];x++)pu(30+x,-6-q[2]-y+(1-pow(x/q[0],2))*3,y>q[1]-5-hs(x>>2,n,3)*5?T(E.rosa,.7-x/q[0]*.18,x+90,y+90):y%7===3?E.fleisch[6]:T(E.kuchen,.62-x/q[0]*.24,x+90,y+90));for(i=-2;i<3;i++)kl(30+i*q[0]*.42,-7-q[2]-q[1]+(1-i*i/6)*2,2.6,2.4,E.weiss,{v:.8,rau:0})});kl(30,-49,4,4,C.rot,{v:.7,rau:0});ka(30,-55,1,4,E.eiche[3]);
  // Kiste: links am Boden, rechts vom Stock gehalten. Die Schnur führt zur Hütte
  for(i=0;i<4;i++)br(-72,-14-i*14,70,-88-i*14,15,f.brett,.52-i*.04,d.k+i,{zack:3});for(i=0;i<4;i++)br(-64+i*42,-6-i*22,-64+i*42,-68-i*22,8,f.holz,.58,i+20,RU);br(-76,-4,74,-82,8,f.holz,.62,30,RU);
  for(i=0;i<7;i++)br(-74+i*21,-66-i*11,-60+i*21,-80-i*11,11,f.brett,.68-(i&1)*.06,i+40);br(-62,-84,86,-161,7,f.holz,.66,31,RU);br(72,-84,86,-158,7,f.holz,.4,32,RU);
  br(68,4,65,-86,6,HO,.7,5,RU);ka(62,-40,8,3,HO[2]);se(67,-6,108,0,6,2);ta(-34,-22,80,28,Z1('kuchen1','kuchen2'),B2(d.k%30,.03))},
 // Teetisch unter dem Felsen
 tee:function(d){var i;dreibein(166,66,d.k);se(0,-158,0,-138,0,4);fels(0,-112,31,27,d.k+2,.52);for(i=-1;i<2;i+=2)for(var a=0;a<52;a++)ka(i*(8+sin(a/52*3.1)*9),-140+a,3,2,C.seil[2+(a>>2)%3]);
  // Stuhl und Tisch, gedeckt
  br(-34,2,-34,-54,5,E.weiss,.6,1);br(-14,3,-14,-26,5,E.weiss,.5,2);for(i=0;i<3;i++)br(-34,-50+i*8,-15,-48+i*8,4,E.weiss,.62,i);br(-37,-27,-10,-26,7,C.rot,.6,4);br(-34,-12,-14,-12,3,E.weiss,.4,5);br(18,2,18,-28,6,E.weiss,.5,6);kl(18,-31,22,6,E.weiss,{v:.7,rau:0});for(i=0;i<40;i++)ka(-3+i,-28,1,4+(i*7%5),E.weiss[4+(i>>2&1)]);
  kl(12,-39,6,6,E.blau,{v:.7,rau:0});ka(17,-41,5,2,E.blau[4]);ka(26,-39,8,6,E.blau[5]);ka(27,-39,6,2,LE[2]);flor(4,-34,8,1);
  se(-37,-6,-60,-78,3,1);ta(0,-6,94,15,Z1('tee'),B2(d.k%30,.02))},
 kompost:function(d){var i,x;for(i=0;i<4;i++)br(-56,-16-i*14,56,-16-i*14,9,HO,.3,i,{zack:2});kl(0,-48,54,20,FA.erde,{v:.46,rau:.14,k:3});for(i=0;i<40;i++)ka(-46+hs(i,1,2)*92,-62+hs(i,2,2)*16,3,2,[FA.laub[0][5],E.weiss[4],FA.gras[4],E.kuchen[4]][i&3]);
  // Stiefelsohlen, Hut, ein Regenschirmgriff
  [-30,-14].forEach(function(x,i){br(x,-52,x-2+i*5,-86,10,LE,.55,i+3,RU);br(x-4+i*4,-88,x+13+i*4,-89,8,LE,.4,i+5);ka(x-7+i*4,-93,20,2,DK[1])});kl(26,-64,17,4,LE,{v:.4,rau:.04});kl(26,-72,10,9,LE,{v:.5,rau:.04,unten:-65});ka(16,-69,20,3,C.rot[3]);
  for(i=0;i<9;i++)flor(-46+i*11.5,-54-hs(i,1,3)*8,14+hs(i,2,3)*18,i);
  for(i=0;i<3;i++)br(-60,-9-i*16,60,-9-i*16,10,HO,.6-i*.03,d.k+i,{zack:3,nagel:[6,114]});[-58,0,58].forEach(function(x,i){br(x,5,x,-56,8,HF.holz,.56-i*.06,i+7,RU)});ta(0,-34,112,28,Z1('komp1','komp2'),B2(d.k%30,.02))},
 // Holzbein im Eisen
 bein:function(d){var i;falle(0,-4,30,0);br(2,-8,20,-74,9,HO,.72,3,RU);br(1,-4,3,-12,6,HO,.5,4,RU);kl(21,-78,11,8,LE,{v:.55,rau:.03});ka(11,-76,21,4,LE[3]);se(12,-82,6,-64,2,3);se(30,-80,34,-60,2,3);for(i=0;i<5;i++)for(var a=0;a<TAU;a+=.5)pu(-44-i*5+cos(a)*3.2,-3+sin(i)*2+sin(a)*2.2,EI[a>3?6:3]);zettel(58,-52,3,56,Z1('bein1','bein2'))},
 fels:function(d){var g=.9;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k,.54);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56);ta(2,-22,84,14,Z1('fels'),B2(4,-.03));se(-60,-6,-38,-10,1,1);se(38,-10,64,-5,1,1)},
 stein:function(d){var g=.7+hs(d.k,1,2)*.6;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k,.54);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)},
 // Buchs im Kübel, in Form
 topf:function(d){var i;for(i=0;i<4;i++)br(-18+i*12,2,-20+i*13,-26,13,HO,.56-i*.05,d.k+i);br(-26,-24,26,-24,6,HO,.66,8);br(-22,-4,22,-4,5,EI,.5,9);krone(d.v?[[0,-54,30,28]]:[[0,-44,30,20],[0,-72,22,17],[0,-94,13,12]],FA.hecke,d.k,.54);for(i=0;i<5;i++)flor(-18+i*9,-46+(i&1)*8,3,d.v+1)},
 baum:function(){}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 // der Pfeil zeigt auf die glatte Stelle links, der Weg liegt rechts
 pfad:[660,1312,280,130,function(){br(0,3,0,-46,10,HO,.5,1,RU);ta(6,-104,172,52,[[H.t('pfad1'),2],[H.t('pfad2'),1]],{k:31,schief:-.03});for(var i=0;i<44;i++)for(var j=-(44-i)*.86;j<(44-i)*.86;j++)pu(-78-i,-75+j,abs(j)>(44-i)*.86-2?HO[j<0?8:2]:T(HO,.78+ro(i/20,j/2.5,9)*.36,i+90,j+90))},1],
 post:[1070,398,60,84,function(){br(0,3,0,-46,7,E.weiss,.55,1);br(-15,-52,16,-52,22,C.rot,.55,2);H.dach(0,-74,42,10,HF.dach,3,{oben:30,lage:6});ka(-12,-55,25,8,DK[0]);for(var i=0;i<6;i++){ka(-12+i*4,-55,3,2,EI[7]);ka(-11+i*4,-54,1,2,EI[6]);ka(-10+i*4,-49,3,2,EI[6]);ka(-9+i*4,-51,1,2,EI[5])}ka(-4,-49,8,12,E.blau[3]);for(i=0;i<8;i++)ka(-4+i,-37,1,1+hs(i,1,2)*5,E.blau[2]);ta(0,-22,66,14,Z1('post'),B2(3))},1],
 beine:[440,398,60,70,function(){br(-15,-14,15,-14,28,EI,.42,2);ka(-17,-29,34,3,EI[5]);[[-9,-56,HO],[0,-64,E.eiche],[9,-52,HO]].forEach(function(q,i){br(q[0],-26,q[0]+(i-1)*3,q[1],6,q[2],.66,i,RU);kl(q[0]+(i-1)*3,q[1]-2,6,4,LE,{v:.55,rau:0})});ta(0,-8,82,14,Z1('ersatz'),B2(3,.02))},1],
 handschuh:[700,414,56,56,function(){br(-22,2,-22,-44,4,HO,.6,1);br(22,2,22,-44,4,HO,.5,2);se(-22,-40,22,-40,3,2);[[-10,4],[10,2]].forEach(function(q){ka(q[0]-6,-32,11,13,LE[4]);ka(q[0]-6,-35,11,4,C.rot[3]);for(var i=0;i<4;i++)ka(q[0]-6+i*3,-19,2,i<q[1]?7:1,LE[i<q[1]?5:1]);ka(q[0]+(q[0]<0?-9:5),-28,4,3,LE[4])});ta(0,-4,70,14,Z1('groesse'),B2(2))},1],
 zaehlstock:[352,428,40,80,function(){br(0,2,2,-70,7,HO,.62,1,RU);for(var i=0;i<8;i++){ka(-4,-62+i*6,7,2,HO[0]);ka(-4,-60+i*6,7,1,HO[8])}ka(-4,-14,6,1,HO[3]);ka(-4,-8,6,1,HO[3])},1],
 giess:[1296,404,50,34,function(){for(var y=0;y<18;y++)ka(-9,-y,19,1,T(E.laubA,.6-y*.008,y,4));ka(-9,-18,19,2,E.laubA[7]);br(9,-6,24,-20,4,E.laubA,.6,1);kl(25,-21,3,4,E.laubA,{v:.7,rau:0});for(var a=0;a<3.1;a+=.1)ka(-10-sin(a)*7,-16+a*4.4,2,2,E.laubA[5]);ka(24,-13,2,3,C.rot[3]);ka(26,-6,2,3,C.rot[3]);ka(23,-1,3,2,C.rot[2])},1],
 fertig:[1290,1290,110,66,function(){zettel(42,-40,3,72,Z1('probe1','probe2'))},1],
 brille:[968,714,80,30,function(){br(0,2,0,-14,3,HO,.6,1);ta(0,-28,72,13,Z1('nah'),B2(2));[[-20,-3],[-10,-2]].forEach(function(q){kreis(q[0],q[1],4,3,C.bronze,1,.7)})},1],
 grube:[1590,1326,190,90,function(){var i,x,y;for(y=-22;y<24;y++)for(x=-62;x<63;x++){var q=x*x/3844+y*y/500+ro(x/7,y/5,3)*.3;if(q<1)pu(x,y,T(q>.8?FA.erde:DK,q>.8?.3+(y>0?.3:0):.12+(y+22)/90,x+90,y+90))}for(i=0;i<6;i++)br(-40+i*15,18-(i&1)*7,-40+i*15,-6-(i&1)*7,5,HO,.5,i,{spitz:9});br(34,12,46,-54,4,HO,.62,1,RU);br(50,16,60,-50,4,HO,.54,2,RU);for(i=0;i<5;i++)br(37+i*2,2-i*11,53+i*2,5-i*11,3,HO,.6,i);zettel(-50,-46,2,112,Z1('grube1','grube2'))},1],
 grabstein:[1800,1386,80,66,function(){for(var y=-46;y<3;y++)for(var x=-21;x<22;x++)if(y>-28||x*x+(y+27)*(y+27)<420)pu(x,y,T(C.stein,.62-x/70+ro(x/6,y/5,2)*.3+(y<-42?.1:0),x+60,y+60));H.wort(H.t('grab1'),0,-38,1,C.stein[0]);H.wort(H.t('grab2'),0,-26,1,C.stein[0]);for(var i=0;i<5;i++)flor(-22+i*11,3,7+(i&1)*4,i)},1],
 harke:[1226,1036,90,20,function(){br(-36,-3,24,-9,4,HO,.66,1,RU);br(24,-16,27,-1,4,EI,.5,2);for(var i=0;i<6;i++)ka(24+i*.4,-18+i*3,2,1,EI[6]),br(26,-15+i*3,29,-20+i*3,2,EI,.7,i);kl(-30,-4,3,3,C.rot,{v:.5,rau:0})}],
 gold:[1010,470,60,26,function(){falle(0,0,13,1);kl(0,-4,3,2,C.bronze,{v:.8,rau:0});ta(6,13,60,12,Z1('gold'),B2(2))}],
 stueck:[1066,566,60,24,function(){kl(0,-3,14,5,E.weiss,{v:.66,rau:0});for(var y=0;y<10;y++)ka(-7+y*.2,-5-y,14-y*.3,1,y>6?E.rosa[3]:y===3?E.fleisch[6]:E.kuchen[4]);kl(2,-16,2,2,C.rot,{v:.7,rau:0});se(14,-3,30,0,2,1)},1],
 kruemel:[1172,566,50,16,function(){for(var i=0;i<9;i++)ka(-18+i*4,-2-(i*5%4),2,2,E.kuchen[3+(i&1)])}],
 vogelbad:[1900,520,70,70,function(){br(0,2,0,-34,9,C.stein,.55,1,RU);kl(0,-2,14,5,C.stein,{v:.5,rau:0});kl(0,-38,25,8,C.stein,{v:.6,rau:0});kl(0,-41,20,4,E.wasser,{v:.7,rau:0});falle(0,-42,11,1);ta(0,-16,68,13,Z1('bad'),B2(3))},1],
 stiefel1:[1016,590,36,30,function(){stiefel(0,-2,1)},1],
 hut:[1602,706,50,24,function(){kl(0,-3,17,4,LE,{v:.52,rau:.05});kl(0,-10,10,9,LE,{v:.6,rau:.04,unten:-4});ka(-10,-7,20,3,C.rot[3])},1],
 sonnenschirm:[176,652,50,60,function(){br(0,0,10,-46,3,HO,.7,1);for(var x=-22;x<23;x++){var h=sqrt(max(0,1-x*x/500))*17;for(var y=0;y<h;y++)pu(11+x-y*.2,-46-y,T((x+30)/9&1?E.rosa:E.weiss,.7-x/70,x+50,y))}},1],
 schlitten:[1420,1216,120,50,function(){for(var i=0;i<2;i++){br(-44,-2-i*7,34,-2-i*7,4,HO,.6-i*.15,i,RU);br(34,-2-i*7,48,-16-i*7,4,HO,.6-i*.15,i+2,RU)}for(i=0;i<4;i++)br(-34+i*20,-2,-34+i*20,-16,4,HO,.5,i);br(-46,-18,36,-19,9,HO,.62,5);br(-34,-27,-4,-28,14,E.grauf,.56,1,RU);kl(-34,-27,6,7,E.grauf,{v:.7});br(2,-26,26,-27,12,E.fuchs,.56,2,RU);kl(2,-26,5,6,E.fuchs,{v:.7});ka(-20,-35,3,15,C.seil[4]);ka(14,-33,3,13,C.seil[4]);se(46,-20,58,-2,4,3)}],
 schnaps:[610,1158,90,34,function(){kl(-6,-9,10,10,C.leder,{v:.6,rau:.02});br(-6,-17,-6,-25,6,LE,.6,1);ka(-8,-28,5,4,HO[7]);ka(8,-9,8,9,LE[4]);ka(8,-10,8,2,DK[1]);ta(0,6,88,13,Z1('schnaps'),B2(2))}],
 maulwurf:[1880,1000,50,30,function(){kl(0,-3,17,9,FA.erde,{v:.5,rau:.3});br(3,-8,5,-30,2,HO,.7,1);ka(5,-30,13,9,E.weiss[5]);ka(16,-29,3,7,E.weiss[4])}],
 seil:[560,684,60,20,function(){for(var r=16;r>4;r-=4)kreis(0,-8-(16-r)*.2,r,r*.42,C.seil,3,.6);se(14,-6,28,0,3,3)}],
 zange:[770,694,40,16,function(){br(-14,-2,6,-8,3,EI,.6,1,RU);br(-14,-8,6,-3,3,EI,.5,2,RU);kl(9,-6,5,4,EI,{v:.6,rau:0})}],
 finger:[1486,662,40,14,function(){br(-6,-3,6,-5,5,E.haut0||E.speck,.62,1,RU);ka(5,-7,3,3,E.speck[3]);ka(-8,-4,3,4,E.blut[3])}],
 moehre:[704,566,50,56,function(){br(-12,2,-6,-44,3,HO,.6,1,RU);br(-6,-44,12,-42,3,HO,.6,2,RU);se(12,-42,12,-26,0,1);for(var i=0;i<14;i++)ka(12-(14-i)*.24,-26+i,(14-i)*.5+1,1,E.gelb[i%4?1:0]);for(i=-1;i<2;i++)br(12,-26,12+i*4,-33,2,FA.gras,.8,i+2)}],
 knochen:[250,740,60,18,function(){[[-20,-3,4,-9],[-4,-2,20,-5]].forEach(function(p,i){br(p[0],p[1],p[2],p[3],4,KN,.7,i,RU);[[p[0],p[1]],[p[2],p[3]]].forEach(function(q){kl(q[0],q[1],3,3,KN,{v:.76,rau:0})})})}],
 spaten:[1850,1220,60,60,function(){kl(-4,-4,24,9,FA.erde,{v:.5,rau:.3});br(4,-6,8,-52,4,HO,.7,1,RU);br(2,-53,15,-53,4,HO,.6,2);ka(-2,-12,12,9,EI[5])}],
 glocke:[330,1130,44,18,function(){kl(0,-6,6,7,C.bronze,{v:.66,rau:0});ka(-8,0,17,2,C.bronze[3]);se(6,-3,24,0,2,1)}],
 laterne1:[1150,440,40,70,function(){br(0,3,0,-58,5,E.weiss,.55,1);br(0,-56,12,-58,4,E.weiss,.6,2);laterne(12,-50,1)},1],
 rasen:[1452,452,100,40,function(){br(0,2,0,-16,5,HO,.5,1);ta(0,-34,104,16,Z1('rasen'),{r:E.weiss,k:6,schief:.02})},1],
 schere:[1546,398,60,40,function(){br(-20,-2,4,-10,5,EI,.66,1,{spitz:6});br(-20,-10,4,-3,5,EI,.56,2,{spitz:6});br(4,-10,22,-15,4,C.rot,.6,3,RU);br(4,-3,22,-1,4,C.rot,.5,4,RU);for(var i=0;i<12;i++)ka(-30+i*4,-1-(i%3),3,2,FA.hecke[5+(i&1)])},1]};

function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>440&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+60,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>40&&k!=='grube'?2:0});if(k!=='grube')H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: Lattenzaun mit Lücken, Kübel und Blumen am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[120,400,1330,1640,1950].forEach(function(x,i){x+=round(zf(i,S.s,70)*60);if(S.w===2&&i>3||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(320,130,160,110,function(){for(var j=0;j<14;j++){var X=-124+j*19,Y=-42-(j&1)*4;if(hs(i,j,S.s)<.14)continue;br(X,6,X+zf(j,i,4)*5,Y,12,E.weiss,.46,j+i*9);for(var a=0;a<7;a++)ka(X+zf(j,i,4)*5-a*.9,Y-7+a,a*1.8+1,1,E.weiss[4])}br(-138,-30,134,-31,7,E.weiss,.4,3);br(-138,-8,134,-8,7,E.weiss,.36,4);for(j=0;j<17;j++)flor(-134+j*17,6,14+hs(i,j,3)*18,i*3+(j>>2));for(j=0;j<40;j++)for(a=0;a<8+hs(i,j,5)*12;a++)pu(-146+j*7.4+a*a*.03*(j&1?1:-1),6-a,FA.gras[min(5,a>>2)])},{schnee:b.schnee?5:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Pelze im kleinen Unterstand, Fleisch im Fliegenschrank, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
// Pelzbündel: gerollt, die Haare nach außen, zweimal verschnürt
function buendel(x,y,l,h,r,k){for(var j=-h;j<=h;j++)for(var i=0;i<l;i++){var q=j/h,e=sqrt(max(0,1-q*q));if(i<(1-e)*5||i>l-(1-e)*6-hs(j>>1,k,2)*2)continue;pu(x+i,y-h+j,T(r,.6-q*.26+ro(i/5,j/1.7,k)*.5,i+90,j+k*9))}kl(x+2,y-h,h*.5,h*.94,r,{v:.42,rau:.05});for(var a=0;a<9;a+=.25)pu(x+2+cos(a)*a*h*.045,y-h+sin(a)*a*h*.09,r[6]);[.36,.74].forEach(function(t){for(j=-h;j<=h;j++)ka(x+l*t+sqrt(1-j*j/h/h)*2,y-h+j,2,1,C.seil[j<0?5:3])})}
function pelze(g,f){haufenbild(g,function(){var i,x;for(i=0;i<8;i++)br(-37+i*10.5,-2,-37+i*10.5,-48,11,HO,.16,i);
 br(-42,1,42,1,7,HO,.5,1,{zack:3});
 if(f===2){buendel(-36,-3,36,8,E.braun,1);buendel(3,-3,34,8,E.grauf,2);buendel(-28,-18,34,8,E.weiss,3);buendel(8,-18,30,8,E.fuchs,4);buendel(-14,-33,32,7,E.braun,5);buendel(-48,7,34,8,E.fuchs,6);buendel(14,7,36,8,E.weiss,7)}
 else if(f===1){buendel(-34,-3,36,8,E.braun,1);buendel(4,-3,32,8,E.grauf,2);buendel(-46,7,32,7,E.fuchs,6)}
 else{se(-20,-6,14,-4,3,2);for(i=0;i<9;i++)ka(-24+i*6,-4-(i%3),4,1,[E.braun,E.fuchs,E.weiss][i%3][5])}
 br(-41,4,-41,-52,6,HF.holz,.56,3,RU);br(41,4,41,-52,6,HF.holz,.44,4,RU);H.dach(0,-70,100,19,SN?E.schnee:HF.dach,5,{oben:78,lage:9})})}
// Fliegenschrank auf Beinen, Tür offen
function fleisch(g,f){haufenbild(g,function(){var i,y;br(-26,5,-25,-14,6,HO,.46,1);br(26,5,25,-14,6,HO,.38,2);for(i=0;i<6;i++)br(-25+i*10,-12,-25+i*10,-64,11,HO,.15,i);
 br(-31,-12,31,-12,7,HO,.6,3);br(-28,-38,28,-38,4,HO,.5,4);
 for(i=0;i<3;i++)br(34+i*5,-10+i*2,34+i*5,-62+i*2,6,HO,.54-i*.06,i+9);for(y=-54;y<-18;y+=4)for(i=34;i<44;i++)if((i+y)%3)pu(i,y,EI[5]);
 function speck(x,y){for(var j=0;j<11;j++)for(var i=0;i<20;i++)pu(x+i,y-j,j>8?E.speck[2]:j%4===1?E.speck[3]:T(E.fleisch,.6-i*.008,i,j))}
 if(f){[-17,0,17].forEach(function(x,i){if(f>1||i!==1)keule(x,-60,1.35,i+2)});speck(-24,-16)}else{[-17,0,17].forEach(function(x){ka(x,-60,2,7,EI[5]);ka(x-3,-54,5,2,EI[4])});br(-10,-16,6,-18,3,KN,.7,1,RU);kl(7,-18,2.4,2.4,KN,{v:.8,rau:0})}
 br(-30,-10,-30,-66,6,HO,.6,5);br(30,-10,30,-66,6,HO,.46,6);br(-35,-67,35,-67,7,SN?E.schnee:HO,.7,7);
 if(f===2){speck(2,-16);streifen(-8,-36,14,3);wurst(12,-34,2,2);keule(-42,-20,1.5,8);kl(-32,2,10,6,E.fleisch,{v:.6,rau:.08});speck(8,4);wurst(-14,-4,1,2)}else if(f===1)speck(6,4)})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Schlinge mit Stiefel pendelt am Ast
 teil(D[5].x+118,D[5].y-296,64,156,32,4,8,5,.4,false,function(i){var w=sin(i/8*TAU)*.13;se(0,0,sin(w)*92,cos(w)*92,0,3);var x=sin(w)*96,y=cos(w)*96;ka(x-7,y-3,13,3,C.seil[5]);br(x,y,x+sin(w)*24,y+24,12,LE,.55,3);br(x-4,y+25,x+15,y+27,9,LE,.45,4);ka(x-6,y+31,21,2,DK[1]);ka(x-6,y-1,12,3,C.rot[3])},1);
 // Falle schnappt leer zu und spannt sich wieder
 if(!(S.w===3||S.w>1&&S.R.nass(1290,1290)>-60))teil(1290,1292,96,54,48,42,7,9,3.2,false,function(i){falle(0,0,24,[1,.5,0,0,.2,.5,.8][i])},1);
 // Schnee oder Laub fällt vom Ast
 teil(D[5].x-6,D[5].y-360,46,150,23,2,9,8,2.6,false,function(i){if(!i)return;for(var j=0;j<34;j++){var t=i/9,y=t*t*118+hs(j,1,4)*16*(1+t),x=zf(j,2,4)*(10+t*26);if(hs(j,3,4)<t*.5)continue;if(SN||KT)ka(x,y,2+(j&1),2,E.schnee[4+(j&1)]);else ka(x+sin(i+j)*3,y,3,2,FA.laub[j%FA.laub.length][5+(j&1)])}});
 // dünner Rauch aus dem Ofenrohr
 teil(D[0].x+104,D[0].y-202,48,78,24,72,8,5,0,false,function(i){for(var j=0;j<5;j++){var q=(j+i/8)/5,r=3+q*9,cx=sin(q*5)*5+q*7,cy=-q*58;for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++)if((X*X+Y*Y)/(r*r)<1+ro((X+cx)/4,(Y+cy)/4,j)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,3)>q*q*1.05)pu(cx+X,cy+Y,T(E.rauch,.66-X/r*.16-Y/r*.24,X+40,Y+40))}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'trapper',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);S.fn=b.fassung;SN=!!b.schnee;FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[S['fn']];BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wald();hecke();boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,d.v,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?d.r?3:5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'furs',x:796,y:1040,r:36,male:function(g,f,h){an(h||H);pelze(g,f)}},{w:'meat',x:928,y:1062,r:34,male:function(g,f,h){an(h||H);fleisch(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,bk=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.46,.1];return k?{quellen:[{x:272,y:320,r:250,farbe:f,kraft:k},{x:170,y:314,r:150,farbe:f,kraft:k*.8},{x:bk.x+63,y:bk.y-90,r:300,farbe:f,kraft:k},{x:1162,y:398,r:240,farbe:f,kraft:k},{x:1722,y:236,r:130,farbe:f,kraft:k*.7}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
