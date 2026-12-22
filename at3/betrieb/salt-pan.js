// WAS DIE DATEI TUT: Kampfbild „Salt Pan“ (RZ26, RAUBZUG_FAHRPLAN.md): Das Meer, ohne das Meer. Strich, Maßstab und Licht wie das Musterbild iron-mine.js, Bausteine von dort.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  Boden: Becken zwischen Lehmdämmen vom Horizont bis unten (gitter(): Reihen werden nach hinten flacher, Spalten laufen zusammen). Die Farbe ist der Arbeitsweg: blau → türkis → rosa → weiße Kruste (ART).
//  Weg des Salzes: Windschöpfer → Becken → Salzberg → Laufbretter → Siedepfanne → Kegel, Säcke und Natronkrüge (beute) → Karren. Unter allem, was steht, liegt ein Lehmfleck: Feuer brennt nicht im Wasser.
//  Kleinkram: KLEIN, rund drei Viertel liegen je Salzgarten da (Seed). Drei Fassungen: grün (Tamarisken, Queller), trocken (roter Lehm, Dornbusch), kalt (grauer Lehm, Tannen, Schnee, der keiner ist).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 salz:F('56526c 74708a 9390a3 b0acb7 c8c3c6 dbd5cf ebe5da faf7ee'),kruste:F('6d6473 8a808a a59a9f bbb0b0 ccc2bd d9d0c8 e6ded4 f4efe5'),rosig:F('7a5b68 967480 b08d94 c4a4a6 d3b8b6 dfcac5 ebdcd5 f7eee6'),
 blau:F('1d3a52 29506c 376985 4a829c 639cb0 84b6c3 abd0d5 d8ecea'),tuerkis:F('1d4648 2a5f5f 3b7a76 52948b 70ad9e 95c6b4 bddccc e4f3e6'),rosa:F('57293b 75384c 934d60 ad6675 c3828b d6a0a2 e8c1bc f7e1d8'),
 natron:F('41585d 5d787b 7c9895 9fb8b0 c0d2c6 dfe9dd'),krug:F('3a1a10 58291a 773b26 955036 b16a4a c98964 dcaa86'),blei:F('1e2126 30343b 454b54 5e6670 7a838c 9aa3a8'),
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),glut:F('3a120c 7a1f10 c23a18 e8641e f6952c fcc84e'),
 tuch:F('4b3d2a 6b5a40 8b7857 a8956f c0ae88 d6c7a3 e8dec2'),queller:F('3a1d1c 552c29 723f34 8d5840 a5764f bc976a'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565'),tama:F('1c2a1c 2d402a 42593a 5b734c 788e63 98a97f b9c39f'),bluete:F('7a4a5a a26a78 c89098 e2b8b6')};
var FASS={
 gruen:{lehm:F('2b221a 40342a 55473a 6a5a4a 7f6e5b 95836e ad9c86 c8bba6'),gras:F('26331a 38491f 4d5f2a 64763a 7d8c4d 98a366 b4bb84'),fern:['86a5b8','9db5c2','b5c6cb']},
 trocken:{lehm:F('3a1f14 54301f 6e412b 875338 9e6748 b47f5d c99a78 dfbb9c'),gras:F('4a4220 625829 7b6f37 948648 ab9d5e c1b47a d4c999'),fern:['c9a486','d3b69b','dcc8b0']},
 kalt:{lehm:F('23272b 353b40 485056 5b646a 6f787d 868e91 a0a6a7 bfc3c2'),gras:F('36423a 47554a 5a685b 6e7b6d 838f80 9aa496 b3baad'),fern:['8fa2b6','a5b5c4','bcc9d2']}};

// ── Szene: reine Rechnung ──
var REIHE=[206,214,224,238,257,284,322,398,522,664,824,1006,1212,1470];      // Dämme quer, nach hinten immer enger
var ART=['bbttrrppwwb','trbbwwttrrp','bttwwrrbbtt','bbttwwrrpwt','btbtwwrrtp','bbtwwrpt','lllllllll','bbtwrrt','btwwwrr','trwwwrb','brwwrwt','tlllwlr','rbwtrbw'];
var POST={feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]};
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(26),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'schieber',x:w===4?j(560,10):j(440,14),y:j(596,8),r:50,mb:320,mh:280},
  {typ:'pfanne',x:j(610,8),y:j(1066,8),r:52,mb:320,mh:260},
  {typ:'leckstein',x:j(866,10),y:j(486,8),r:38,mb:240,mh:220},
  {typ:'kegel',x:j(1240,14),y:j(506,8),r:46,mb:300,mh:240},
  {typ:'faesser',x:w===4?j(470,8):j(346,12),y:w===3?j(1010,8):j(1120,12),r:48,mb:300,mh:220},
  {typ:'anker',x:j(1700,24),y:j(934,8),r:40,mb:280,mh:240},
  {typ:'lampe',x:j(330,20),y:j(925,8),r:36,mb:240,mh:220}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'schoepfer',x:300,y:376,mb:460,mh:400},{typ:'tafel',x:596,y:374,mb:320,mh:320},{typ:'berg',x:938,y:380,mb:560,mh:360},{typ:'siede',x:1352,y:372,mb:380,mh:380},{typ:'steg',x:1742,y:376,mb:560,mh:300}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=486+z()*40;y<(w===3?1180:1350);y+=112+z()*80)D.push({typ:['baum','klein','tot','baum','kristall','klein'][(z()*6)|0],x:Math.round(i?2080-6-z()*76:10+z()*104),y:Math.round(y),mb:280,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 // Spalten je Reihe: laufen auf einen Punkt am Horizont zu
 var N=REIHE.length-1,SP=[];for(i=0;i<N;i++){var a=ART[i],n=a.length,m=(REIHE[i]+REIHE[i+1])/2,X=[];for(var c=0;c<=n;c++){var x0=(c/n-.5)*2300+1040+(c&&c<n?(hs(c,i,s%7+3)-.5)*2300/n*.42:0);X.push([x0,(x0-1040)/(m-60)*(i<7?.8:.3)])}SP.push({X:X,m:m})}
 return S={k:k,s:s,R:R,w:w,L:L,D:D,SP:SP,z:z(),weg:b.strasse?R.wegY:null}}
function wegpunkt(t){var a=[960,384],b=[1060,600],c=[730,820],d=[826,1096],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
// Lehmflecken: hier steht etwas, also ist es trocken
function flecken(){var L=S.L.map(function(o){return[o.x,o.y-8,o.r*1.75]});[].concat(POST.feuer,POST.barrikade,[POST.turm,POST.glocke,POST.huette]).forEach(function(p,i){L.push([p[0],p[1]-8,i===4?96:i>1&&i<4?84:66])});L.push([870,1040,170],[1000,1170,230]);return L}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.72);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.6-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Himmel: dunstig über der Ebene, flache Berge ──
function himmel(b){var ab=b.zeit==='abend',tr=b.fassung==='trocken',ka=b.fassung==='kalt'||b.schnee,r=(ab?'6a5a78 a56f6c d98c56 f0b069 f6cf98':tr?'5f9fc0 86b8cb b4d0cc e4dfc0 f1ead2':ka?'7f9bb5 9db4c8 bccbd8 dbe2e6 e9edee':'4688b4 6ca2c6 97bfd4 c3d9de e3ebe6').split(' ').map(hex),x,y;
 for(y=0;y<210;y++)for(x=0;x<B0;x++){var w=wolke(x,y);P(x,y,T(r,w>.62?.97:y/215+(w>.57?.14:0),x,y))}
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var t=140+i*20+(rau(x/(150-i*24),i,S.s+7)-.5)*74+(rau(x/21,i,S.s+8)-.5)*12;for(var y=Math.max(0,t|0);y<212;y++){P(x,y,c);var l=(rau(x/16+y/30,y/22,S.s+i)-.5)*.34+(y-t<3?.2:0);if(l>.09)ton(x,y,1.07);else if(l<-.09)ton(x,y,.93);if(ka&&y-t<10+rau(x/8,i,3)*16)P(x,y,E.schnee[y-t<5?5:3])}}})}
function wolke(x,y){return rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3}
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil(hoch/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i;if(i<0||j<0||i>=n||j>=m)continue;var u=x-X[o],v=y-Y[o],d=u*u+v*v;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}

// ── Boden: Becken, Dämme, Lehm. MAT: 1 Lehmweg, 2 Bewuchs, 3 Damm, 4 trockener Lehm, 5 Wasser, 6 Schnee, 7 Kruste, 9 Himmel ──
var MAT,WAS={b:'blau',t:'tuerkis',r:'rosa',p:'rosa'};
function boden(b){var GR=8,Y0=200,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=6,fe=[],s=S.s,i,j,k,x,y,o,W=[],FL=flecken(),schnee=!!b.schnee;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=24;i++)W.push(wegpunkt(i/24));W.push([900,1150],[1020,1180]);
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var n=(rau(x/64,y/44,s+1)-.5)*30,pf=34+n-d;for(k=0;k<FL.length;k++){var f=FL[k];d=f[2]*.62+n*.7-Math.hypot((x-f[0])*.62,(y-f[1])*1.3);if(d>pf)pf=d}
  pf=Math.max(pf,40+n*.6-Math.abs(y-368)*1.2);if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+n*.5-Math.abs(y-S.weg(x)));fe[0][o]=Math.max(-70,pf);                      // Lehm unter Weg, Hof und allem Stehenden
  var ra=Math.min(x,B0-x)/230,ru=(Z0-y)/120;fe[1][o]=rau(x/150,y/90,s+3)*.5+rau(x/46,y/30,s+4)*.3+Math.max(0,1-ra)*.72+Math.max(0,1-ru)*.4-Math.max(0,1-(y-392)/90)*.7;      // Salzwiese am Rand
  fe[2][o]=(rau(x/330,y/190,s+9)-.5)*.1+(rau(x/90,y/60,s+10)-.5)*.07;fe[3][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[4][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;
  fe[5][o]=rau(x/180,y/64,s+16)*.62+rau(x/58,y/24,s+17)*.38}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(66,36,s+70,1460),ri=bloecke(24,14,s+80,1460),A=[0,0,0,0],K=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)});MAT=new Uint8Array(B0*Z0).fill(9);
 var RL=REIHE.map(function(y,i){var a=new Float32Array(B0);for(var x=0;x<B0;x++)a[x]=y+(i<7?0:Math.sin(x/210+i*2+s%5)*7+(rau(x/90,i,s+20)-.5)*16);return a});
 for(y=206;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j,nah=Math.min(1,Math.max(.12,(y-190)/300));for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,R=0;while(R<REIHE.length-2&&y>=REIHE[R+1]-14)R++;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m,v,r;
   var rr=R;while(rr<REIHE.length-2&&y>=RL[rr+1][x])rr++;while(rr>0&&y<RL[rr][x])rr--;var sp=S.SP[rr],c=0,dl=9e9,dr=9e9;for(k=1;k<sp.X.length;k++){dr=sp.X[k][0]+(y-sp.m)*sp.X[k][1]-x;if(dr>0){c=k-1;break}}dl=x-sp.X[c][0]-(y-sp.m)*sp.X[c][1];if(dl<0)dl=0;
   var ob=(y-RL[rr][x])*1.15,un=(RL[rr+1][x]-y)*1.15,dx=Math.min(dl,dr),dy=Math.min(ob,un),e=26*nah,hw=11*nah+.6,d=dx<e&&dy<e?e-Math.hypot(e-dx,e-dy):Math.min(dx,dy);d-=hw;if(nah>.4)d+=(a2-.5)*7+(a1-.5)*4;
   var art=ART[rr][c],see=z[3]>-59?z[3]+(a2-.5)*34+fr*18:-99,meer=S.w===1&&y<262+(a2-.5)*4,land=z[1]+fr*.16-.86,le=z[0]+fr*22;
   if(see>0||meer){m=5;r=E.blau;v=meer?.3+(rau(x/70,(y-206)/3,s)-.5)*.5:.4-Math.min(1,see/90)*.16+(Math.sin(y*.42+a2*4+z[2]*60)>.86?.2:0)+(a1-.5)*.14;if(!meer&&see<26){r=E.tuerkis;v+=.14}if(!meer&&see<5||meer&&y>259){r=E.salz;v=.86}}
   else if(land>0){m=2;r=FA.gras;v=.45+l3*.4+l2*.2+(a1-.5)*.24;if(land<.07){r=E.kruste;v=.6+l1*.4;m=4}else if(z[5]+fr*.2>.62){r=E.queller;v+=.06}}
   else if(le>0){m=1;r=FA.lehm;v=.55+l1*.24+l2*.36+(a3-.5)*.1;if(z[5]+fr*.5>.66){r=E.kruste;v+=.08}else if(le<7&&nah>.6){r=E.salz;v=.74+l1*.5}}
   else if(d<0){m=3;r=FA.lehm;v=.6+l1*.24+l2*.2+(a3-.5)*.1;if(ob<hw)v-=.16*(ob/hw);else if(un<hw)v+=.1*(1-un/hw);else if(dr<hw)v+=.04;else v-=.08;if(a2+a1*.5>.98||d>-2.4){r=E.salz;v+=.14}}
   else if(art==='l'){m=4;r=FA.lehm;ri(x+a2*8,y,K);v=.52+l2*.3+(K[3]-.5)*.1-K[2]*.08;if(K[0]<.09){r=E.kruste;v=.74}else if(z[5]+fr*.4>.6){r=E.kruste;v=.58+l1*.3}}
   else if(art==='w'){
    // Kruste: Schollen mit aufgeworfenen Rändern, dazwischen hier und da noch ein Film Sole
    m=7;r=z[5]>.6?E.rosig:z[5]<.36?E.salz:E.kruste;pl(x+a2*12,y+a2*5,A);v=.6+l1*.13+l2*.2+(a3-.5)*.05+(A[3]-.5)*.07;if(nah>.35){if(A[0]<.05)v+=A[2]<0||A[1]<0?.2:.12;else if(A[0]<.11)v-=A[1]+A[2]>0?.02:.15}
    if(d<9*nah)v+=.12;if(ob<hw+7*nah)v-=.13;if(z[5]+fr*.12<.3&&d>12&&A[0]>.08){r=E.tuerkis;v=.72+l2*.2}}
   else{
    // Sole: spiegelt den Himmel, am Rand Kristalle, unten schimmern die Schollen durch
    m=5;r=E[WAS[art]];var wo=wolke(x*.9+rr*340+c*90,190-(y-RL[rr][x])*.9/Math.max(.35,nah));var tf=(y-RL[rr][x])/(RL[rr+1][x]-RL[rr][x]);v=.5+(art==='p'?.08:0)-tf*.2+l2*.06+(wo>.635?.36:wo>.615?.24:wo>.57?.08:0);
    if(ob<hw+13*nah)v-=.26*(1-(ob-hw)/(13*nah));if(Math.sin(y*.5+a2*5+x*.01)>.965)v+=.08;
    var ra=d-(9+a2*12)*nah;if(ra<0){v+=.2;if(d<(3+a1*5)*nah){r=E.salz;v=.86+l1*.4}}else if(nah>.5&&d<46&&a1*.6+a2*.7>1.0){r=E.salz;v=.84+l1*.5}}
   if(schnee&&m!==5&&m!==7&&z[4]+fr*.24>(m===1?.66:.54)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(y<400&&nah<.6)v+=.05*(1-nah);MAT[o]=m;v+=z[2]*(m===5?.6:1);var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.5);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<206?9:MAT[y*B0+x]}
function bohle(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.7){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(l/2-Math.abs(a)<hs(e+20,k,2)*5)continue;var sa=rau(a/9+k,e/4,k)<.2;P(x,y,sa?T(E.salz,.74,x,y):T(H.FASSUNG[S.fn].brett,v+(rau(a/26,e/2,k+1)-.5)*.3+(d>0?e>w/2-1.6:e<-w/2+1.6?.13:0)+(e<-w/2+1.6?-.2:0),x,y))}for(a=-l/2;a<l/2;a+=.7){ton(cx+a*c-(-w/2-1)*d+1,cy+a*d+(w/2+1)*c+1,.72);ton(cx+a*c+(w/2+1)*d,cy+a*d+(w/2+1)*Math.abs(c)+2,.8)}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,n,s=S.s;
 // Laufbretter vom Salzberg zum Stapel, daneben die Spur der Schubkarre, die immer dasselbe trägt
 for(i=0;i<900;i++){p=wegpunkt(i/900);x=p[0]+44+Math.sin(i/60)*4;y=p[1]+8;if(mat(x,y)===9||rau(i/40,3,s)<.3)continue;for(j=-2;j<=2;j++)ton(x+j,y,j<0?.8:j<1?.86:1.07)}
 for(i=0;i<9;i++){t=(i+.5)/9;if(Math.abs(t-.52)<.06||t>.9||hs(i,s,41)<.12)continue;p=wegpunkt(t-.03);q=wegpunkt(t+.03);for(j=0;j<2;j++)bohle((p[0]+q[0])/2+(j?8:-8)+(z()-.5)*4,(p[1]+q[1])/2+(z()-.5)*8,72+z()*12,12,Math.atan2(q[1]-p[1],q[0]-p[0])+(z()-.5)*.09,i*2+j,.56+z()*.1)}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.78:i<2?.85:1.08)}
 // Rechenspuren und kleine Kegel in der Kruste: wird morgen geerntet, wie jeden Morgen
 [[1010,742,110],[930,936,110],[1160,900,80],[700,600,70]].forEach(function(p,k){for(i=-6;i<=6;i++)for(j=0;j<p[2];j++){x=p[0]+j*1.5-p[2]*.7;y=p[1]+i*5+Math.sin(j/30+k)*7;if(mat(x,y)===7&&rau(j/22,i+k*20,s+5)>.34){ton(x,y,.88);ton(x+1,y,.88);ton(x,y+1,1.05)}}});
 // Salzkörner und Kristalle
 for(i=0;i<9000;i++){x=z()*B0;y=400+z()*1040;m=mat(x,y);if(m===5||m===6||m===2&&i%3)continue;if(z()<.6){ton(x,y,1.2);ton(x+1,y+1,.84)}else{ton(x,y,.84);ton(x+1,y,.88)}}
 for(i=0;i<620;i++){x=z()*B0;y=400+z()*1030;m=mat(x,y);if(m===5||m===9)continue;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(m===7&&mi<.6&&i%3)continue;kiesel(x,y,1.5+z()*(mi>.7?3.8:1.8),i%4?E.salz:FA.lehm,i)}
 // Tritte: barfuß über die Kruste, wer es kennt, geht auf dem Damm. Eine Spur geht nur hin
 for(i=0;i<8;i++){var ax=[960,1330,600,1180,1500,820,1010,1360][i],ay=[430,430,470,560,700,980,620,900][i],bx=[1120,1200,760,1420,1300,1060,1290,1020][i],by=[900,880,900,960,1100,700,1010,1120][i],l=Math.hypot(bx-ax,by-ay)/24;for(j=1;j<l;j++){t=j/l;x=ax+(bx-ax)*t+Math.sin(t*3+i)*24+(j&1?6:-6);y=ay+(by-ay)*t;m=mat(x,y);if(m!==7&&m!==1&&m!==4)continue;oval(x,y,3.2,5,function(a,c,u,v){ton(a,c,v<-.2?.78:.87)});oval(x,y+5,2.8,1.1,function(a,c){ton(a,c,1.1)});for(n=-1;n<2;n++)ton(x+n*2,y-6,.8)}}
 // Queller: steht mit den Füßen im Salz und wird rot davon
 for(i=0;i<5200;i++){x=z()*B0;y=404+z()*1030;m=mat(x,y);if(m!==2&&(m!==3&&m!==4||i%26))continue;var h=5+z()*9,ro=rau(x/60,y/40,s+30)>.5;for(j=0;j<4;j++)for(var a=0;a<h-(j&1)*2;a++)P(x+(j-1.5)*2+(j-1.5)*a/h*3,y-a,ro?E.queller[Math.min(5,1+(j&1)+(a/h*4|0))]:FA.gras[Math.min(6,1+(j&1)+(a/h*5|0))])}
 // mit dem Rechen geschrieben: ein Hilferuf, von der Verwaltung ergänzt
 x=[0,-24,24,-48,48,-72,72,-96,96].filter(function(d){return[-92,-60,0,60,92].every(function(e){return mat(1404+d+e,692)===7&&mat(1404+d+e,750)===7})})[0];if(x!=null){ritze('sos1',1404+x,706,3);ritze('sos2',1406+x,748,2)}
 // Kopfsprung: Delle in Kopfform, die Schollen strahlenförmig gesprungen
 x=1108;y=962;if(mat(x,y)!==5&&!(S.weg&&Math.abs(y-S.weg(x))<60)){for(i=0;i<11;i++){var w=i/11*TAU+.2;l=26+hs(i,1,5)*26;for(j=12;j<l;j++){q=x+Math.cos(w)*j*1.2+Math.sin(j/4+i)*1.6;n=y+Math.sin(w)*j*.6;ton(q,n,.6);ton(q+1,n,.7);ton(q,n+1,1.1)}}oval(x,y,17,10,function(a,c,u,v,q){P(a,c,q>.74?T(E.salz,v<0?.3:.95,a,c):T(E.kruste,.12+(v+1)*.16,a,c))});oval(x-18,y+1,4,3,function(a,c){ton(a,c,.55)});oval(x+18,y+1,4,3,function(a,c){ton(a,c,.55)})}
 function ritze(t,x,y,k){if(mat(x,y)===5||S.weg&&Math.abs(y-S.weg(x))<34)return;t=H.t(t);var c=H.leinwand(200,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,t,100,2,16,'#000');var d=g.getImageData(0,0,200,24).data;for(var j=0;j<24;j++)for(var i=0;i<200;i++)if(d[(j*200+i)*4+3]>110)for(var e=0;e<k*k;e++){var a=x-100*k+i*k+e%k,c1=y-10*k+j*k+(e/k|0);ton(a,c1,.68);if(e>=k*k-k)ton(a,c1+1,1.09)}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||E.kruste;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.56:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.13-(w>.55?.12:0);if(h<.07)l-=.15;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
// Salzkegel: gerade Flanken im Schüttwinkel, Rechenspuren, Schatten blau
function kegel(x,y,r,h,k,ramp){for(var X=-Math.floor(r);X<=r;X++){var u=X/r,top=h*Math.pow(1-Math.abs(u),.94)+(rau(X/7+60,k,3)-.5)*h*.07,un=Math.sqrt(Math.max(0,1-u*u))*r*.2+(hs(X>>1,k,4)-.5)*2;for(var Y=-Math.floor(top);Y<=un;Y++){var w=Math.max(3,r*(1-Math.max(0,-Y)/h)),q=X/w,v=.8-q*.24-Math.max(0,q-.12)*.34-(Y>-h*.12?.05:0)+(rau((x+X)/5+60,(y+Y)/4+300,k)-.5)*.2-(un-Y<2?.16:0);if(rau(q*5+30,Y/60+9,k+2)>.66)v-=.09;if(Y+top<2)v+=.1;H.punkt(x+X,y+Y,T(ramp||E.salz,v,x+X+300,y+Y+500))}}}
// Kristallgruppe: Säulen mit heller, mittlerer und dunkler Seite, oben schräg
function kristall(x,y,b,h,schief,ramp,v){for(var j=0;j<h;j++){var c=x+schief*j,w=b/2*(j>h-b*.7?(h-j)/(b*.7):1)*(j<4?.8+j*.05:1);for(var i=-w;i<w;i++){var q=i/w,l=(v||.6)+(q<-.35?.2:q<.3?.03:-.2)+(j/h-.5)*.18+(rau((x+i)/3+50,(y-j)/9+300,b|0)-.5)*.16;if(Math.abs(q+.35)<.14||Math.abs(q-.3)<.1)l+=.08;H.punkt(c+i,y-j,T(ramp,l,x+i+300,y-j+500))}}}
// Kruste auf Holz: Salz klettert an allem hoch
function kruste(x,y,b,h,k){for(var i=0;i<b;i++){var n=h*(.3+rau((x+i)/6+60,y/9+60,k)*.9);for(var j=0;j<n;j++)if(hs(x+i,y-j,k)>j/n*.55)H.punkt(x+i,y-j,T(E.salz,.72-i/b*.22+(hs((x+i)>>1,(y-j)>>1,k+1)-.5)*.3,x+i+300,y-j+500))}}
function sack(x,y,g,k,band){H.klumpen(x,y-g*.95,g,g,E.tuch,{v:.66,rau:.1,k:k,unten:y});H.klumpen(x+g*.1,y-g*2.05,g*.36,g*.3,E.tuch,{v:.7,rau:.2,k:k+1});br(x-g*.36,y-g*1.8,x+g*.4,y-g*1.82,3,band||H.C.rot,.5,k);H.kasten(x-g*.3,y-g*1.1,2,g*.7,E.tuch[3]);H.kasten(x+g*.2,y-g*1.3,1,g*.7,E.tuch[2])}
function krug(x,y,b,h,k,voll){for(var j=0;j<h;j++){var t=j/h,w=b/2*(t<.7?.62+Math.sin(t/.7*2.3)*.42:.92-(t-.7)*1.2+(t>.9?.16:0));for(var i=-w;i<w;i++)H.punkt(x+i,y-j,T(E.krug,.6-i/w*.3-(t>.52&&t<.58?.2:0)+(rau((i+x)/5+60,j/7+9,k)-.5)*.16,x+i+90,j))}
 for(j=-3;j<=2;j++)for(i=-b*.33;i<b*.33;i++)if(i*i/(b*b*.11)+j*j/10<1)H.punkt(x+i,y-h+j,T(E.dunkel,.3,x+i+90,j+9));if(voll){for(i=0;i<9;i++)H.klumpen(x+(hs(k,i,1)-.5)*b*.5,y-h-1-hs(k,i,2)*(voll>1?6:2),3.4,2.8,E.natron,{v:.66,k:i+k,rau:.3})}}
function korb(x,y,b,h,k,voll){var K=H.C.stroh;for(var j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(var i=-w;i<w;i++)H.punkt(x+i,y-h+j,T(K,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j<3?.14:0),i+80,j))}if(voll)kegel(x,y-h+1,b*.47,b*.36,k);else for(j=-3;j<3;j++)for(i=-b*.42;i<b*.42;i++)if(i*i/(b*b*.18)+j*j/11<1)H.punkt(x+i,y-h+j,E.dunkel[2])}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function fass(x,y,g,k){for(var j=0;j<52*g;j++){var w=(17+Math.sin(j/(52*g)*Math.PI)*5)*g,q=j/g;for(var u=-w;u<w;u++)H.punkt(x+u,y-j,T(q%36>6&&q%36<12?H.C.eisen:H.C.holz,.58-u/w*.26-(((u+40)|0)%8===0?.14:0)+(rau((u+x)/3+60,j/16,k)-.5)*.14,u+x+140,j))}}
function ring(x,y,r,f){for(var a=0;a<TAU;a+=.5/r)for(var q=r*.55;q<r;q+=.6)H.punkt(x+Math.cos(a)*q,y+Math.sin(a)*q*(f||1),(a/TAU*8|0)&1?H.C.rot[q>r*.85?2:q<r*.66?2:4]:H.C.knochen[q>r*.85||q<r*.66?3:5])}
function rechen(x,y,w,l,k){var a=Math.cos(w),d=Math.sin(w);br(x,y,x+a*l,y+d*l,4,H.C.bleich,.62,k,{rund:1});var ex=x+a*l,ey=y+d*l;br(ex-d*17,ey+a*17,ex+d*17,ey-a*17,5,H.C.bleich,.6,k+1);for(var i=-3;i<=3;i++)br(ex-d*i*5,ey+a*i*5,ex-d*i*5+a*6,ey+a*i*5+d*6,2,H.C.bleich,.7,i+9)}
function schild2(x,y,b,h,a,c,k,schief,g){H.schild(x,y,b,h,c?[[H.t(a),g||1],[H.t(c),1]]:[[H.t(a),g||1]],{k:k,r:H.C.bleich,schief:schief||0})}

// ── Große Dinge ──
var DING={
 // Windschöpfer: Turm aus Balken, Kasten mit Schöpfkette, Rinne hinüber ins erste Becken. Die Flügel sind ein bewegtes Teil
 schoepfer:function(d){var i,x,y,f=H.FASSUNG[S.fn];balken(-34,-20,-14,-210,9,.32,1);balken(38,-20,16,-210,9,.28,2);br(-32,-50,32,-108,6,f.brett,.3,3);br(32,-50,-30,-108,6,f.brett,.28,4);
  // Schöpfkasten mit Eimerkette, die aus dem Boden kommt und oben kippt
  br(-9,2,-8,-176,3,H.C.seil,.4,5);br(10,2,9,-176,3,H.C.seil,.36,6);for(i=0;i<8;i++){H.kasten(-15,-20-i*21,13,10,H.C.holz[4]);H.kasten(-15,-20-i*21,13,2,E.blau[5]);H.kasten(-15,-11-i*21,13,1,H.C.holz[1]);H.kasten(5,-28-i*21,11,9,H.C.holz[2])}
  balken(-52,4,-20,-216,13,.56,7);balken(56,4,22,-216,13,.46,8);br(-47,-34,48,-36,9,f.holz,.5,9,{rund:1});br(-36,-112,36,-113,8,f.holz,.54,10,{rund:1});br(-46,-40,34,-108,7,f.brett,.56,11);
  // Rinne nach links und rechts, tropft
  br(16,-146,190,-108,17,f.brett,.42,12,{zack:3});br(16,-152,190,-114,5,E.blau,.7,13);br(16,-140,190,-102,7,f.brett,.62,14,{zack:2,nagel:[20,80,140]});for(i=0;i<3;i++){x=84+i*48;balken(x,4,x+2,-120+i*10,8,.46,15+i);kruste(x-7,4,15,14,i)}
  for(y=-98;y<4;y++)for(x=186;x<198;x++)if(hs(x,y>>3,4)<.7)H.punkt(x+(y+98)*(y+98)*.0012,y,E.blau[hs(x,y>>2,5)<.4?7:5]);
  // Haube, Achse
  br(-30,-214,30,-215,12,f.holz,.6,18,{rund:1});H.dach(2,-262,88,46,f.dach,d.k,{oben:22,lage:11});kruste(-62,5,28,20,3);kruste(42,5,28,20,4);
  balken(-94,4,-93,-62,8,.5,19);schild2(-94,-92,112,32,'wind1','wind2',5,.02)},
 // Freigetränke: Tafel, Regal mit Bechern an der Kette. Die Hand im Salz hat ihren noch
 tafel:function(d){var i;balken(-84,4,-82,-150,12,.5,d.k);balken(84,4,82,-152,12,.44,d.k+1);H.schild(0,-196,212,88,[[H.t('trink1'),3],[H.t('trink2'),3]],{k:d.k%50,schief:-.012});schild2(4,-102,150,18,'trink3',0,4,.02);
  br(-92,-54,92,-55,9,H.C.holz,.62,d.k+2,{nagel:[14,170]});br(-88,-47,88,-47,6,H.C.holz,.3,d.k+3);
  for(i=0;i<5;i++){var x=-66+i*33;if(i===3){H.seil(x,-52,x+10,-22,5,1,H.C.eisen);continue}for(var y=0;y<17;y++)for(var a=-6-y*.12;a<6+y*.12;a++)H.punkt(x+a,-59-y,T(H.C.bronze,.55-a*.045-(y===12?.2:0),a+20,y));H.kasten(x-7,-76,15,2,H.C.bronze[6]);H.kasten(x-4,-75,9,1,i===1?E.salz[7]:E.blau[3]);H.seil(x+6,-66,x+13,-52,3,1,H.C.eisen)}
  H.schild(-22,-36,126,17,[[H.t('trink4'),1]],{k:7,r:H.C.bleich});kruste(-93,5,22,26,1);kruste(74,5,22,24,2);
  // Skeletthand
  kegel(58,6,17,9,5);br(57,1,58,-14,5,H.C.knochen,.7,1);for(i=0;i<4;i++)br(53+i*3.4,-13,49+i*5,-24+Math.abs(i-1.5)*2,2,H.C.knochen,.8,i);H.kasten(49,-36,14,13,H.C.bronze[4]);H.kasten(49,-36,4,13,H.C.bronze[6]);H.kasten(48,-37,16,2,H.C.bronze[7])},
 // Der Salzberg: drei Kegel, Rampe mit Brettern, oben ein Fähnchen für den Ersten, der es schaffte
 berg:function(d){var i;kegel(-150,-6,86,104,d.k%90);kegel(162,-8,92,112,d.k%90+3);kegel(4,-2,142,190,d.k%90+7);
  for(i=0;i<9;i++)br(-104+i*11.4,-12-i*15,-90+i*11.4,-28-i*15,19,H.C.bleich,.5+hs(i,2,d.k)*.2,i,{zack:3});
  br(4,-186,5,-226,4,H.C.holz,.6,1,{rund:1});for(i=0;i<22;i++)H.kasten(8+i,-225+Math.sin(i/4)*2+i*.2,1,14-i*.34,H.C.rot[i<3?2:i%7<3?4:3]);
  // Handabdrücke, wo jemand rutschte; sie enden unten in einem Hut
  for(i=0;i<210;i++){var X=46+i*.25+Math.sin(i/19)*3,Y=-122+i*.54;for(var j=0;j<13;j++)H.punkt(X+j,Y,E.salz[j<3?2:j<10?4:7]);if(i%30<4&&i<150){H.kasten(X-7,Y,5,1,E.salz[2]);H.kasten(X+15,Y+3,5,1,E.salz[1])}}H.klumpen(98,-3,15,4,H.C.leder,{v:.55,rau:.05});H.klumpen(98,-9,8,7,H.C.leder,{v:.6,rau:.05});H.kasten(90,-7,17,2,H.C.rot[3]);
  br(-34,6,-34,-40,7,H.C.holz,.5,2);schild2(-34,-72,118,32,'berg1','berg2',8,-.02);br(182,2,183,-32,6,H.C.holz,.5,3);schild2(184,-56,104,18,'berg3',0,6,.04);rechen(-206,4,-1.18,78,3);korb(-228,4,36,24,4,1);korb(236,2,34,22,6,0)},
 // Siedehütte: vorn offen, Herd aus Lehm, Bleipfanne, darüber der Leuchter aus Salzkristall. Dampf ist ein bewegtes Teil
 siede:function(d){var i,x,y,f=H.FASSUNG[S.fn];for(y=-126;y<4;y++)for(x=-88;x<=88;x++)H.punkt(x,y,T(E.dunkel,.24+(y+126)/300+(((x+90)/14|0)&1?.05:0)+(rau(x/9+30,y/14+30,2)-.5)*.2,x+120,y+160));
  // Herd
  for(y=-46;y<3;y++)for(x=-64;x<=50;x++){var bo=x>-30&&x<18&&y>-28,q=Math.hypot((x+6)/24,(y+4)/24);if(bo&&q<1)H.punkt(x,y,T(E.glut,.9-q*.7+(rau(x/4+30,y/5+30,7)-.5)*.6,x+90,y+90));else H.punkt(x,y,T(H.C.stein,.52-x/300+((y+46)%12<1.4||((x+80+((y+46)/12|0)*9)%22)<1.4?-.2:0)+(rau(x/5+40,y/5+40,8)-.5)*.2,x+90,y+90))}
  for(i=0;i<3;i++)br(-22+i*10,2,-8+i*8,-8,6,H.C.rinde,.3,i,{rund:1});
  br(-76,-49,62,-50,13,E.blei,.5,4,{nagel:[6,128]});br(-72,-56,58,-57,4,E.salz,.8,5);for(i=0;i<9;i++)H.klumpen(-66+i*15,-57,6,3,E.salz,{v:.8,k:i});br(-40,-60,-2,-98,4,H.C.holz,.62,6,{rund:1});H.klumpen(-42,-59,7,4,H.C.holz,{v:.6});
  // Leuchter: hängt schief, sechs Zapfen, drei Kerzen
  H.seil(2,-126,2,-112,0,2);br(-24,-110,28,-107,4,H.C.eisen,.6,7);for(i=0;i<6;i++)for(y=0;y<12-(i%2)*4;y++)H.kasten(-22+i*9.4+y*.16,-106+i*.5+y,y<6?3:2,1,E.rosig[y<3?7:6-(i&1)]);[-20,3,26].forEach(function(x,i){H.kasten(x,-116+i*1.2,3,6,H.C.knochen[6]);H.kasten(x,-120+i*1.2,3,4,E.gelb[3]);H.punkt(x+1,-121+i*1.2,E.gelb[4])});
  // Rahmen, Seitenwände, Regal mit Broten
  for(i=0;i<2;i++)br(-96+i*14,3,-96+i*14,-128,15,f.brett,.46+i*.1,i+10,{zack:3});for(i=0;i<3;i++)br(68+i*14,3,68+i*14,-128,15,f.brett,.42+i*.05,i+14,{zack:3});balken(-104,5,-103,-132,13,.56,17);balken(108,5,107,-132,13,.44,18);balken(-112,-128,116,-130,13,.58,19);
  for(i=0;i<4;i++)H.kasten(72+i*8,-84+(i&1),7,9,E.salz[6-(i&1)]);br(66,-72,106,-72,5,H.C.holz,.64,20);
  for(y=-226;y<-170;y++)for(x=58;x<82;x++)H.punkt(x,y,T(H.C.stein,.6-(x-58)*.012+((y+300)%11<1.4?-.2:0)+(hs(x>>2,y>>2,5)-.5)*.2,x+90,y+300));H.kasten(55,-230,30,6,H.C.stein[6]);H.kasten(60,-229,20,3,E.dunkel[1]);
  H.dach(2,-196,262,66,f.dach,d.k,{oben:176,lage:13});schild2(-14,-160,170,34,'haus1','haus2',d.k%30,.01);kruste(-110,6,32,18,5);kruste(90,6,30,16,6);sack(-124,5,13,3);sack(-146,6,11,4)},
 // Landungssteg ins Trockene, das Boot liegt schon da
 steg:function(d){var i;for(i=0;i<6;i++){balken(-206+i*46,-14,-206+i*46,-64,8,.3,i);kruste(-212+i*46,-12,13,9,i)}br(-222,-62,48,-63,12,H.C.holz,.36,8);for(i=0;i<19;i++)if(i!==12)br(-218+i*14.4,-74,-222+i*14.6,-48,13,H.FASSUNG[S.fn].brett,.52+hs(i,3,d.k)*.16-(i>16?.05:0),i,{zack:2});for(i=0;i<6;i++){balken(-212+i*49,4,-212+i*49,-52-(i%2)*24,10,.5,i+9);kruste(-219+i*49,5,15,18,i+7)}
  // Poller mit Tau, Boot mit Mast und Flicken, sauber vertäut, damit es nicht wegschwimmt
  H.seil(33,-66,92,-34,12,3);for(i=0;i<3;i++)H.seil(25,-68+i*4,40,-67+i*4,0,3);
  br(136,-26,138,-168,7,H.C.holz,.6,20,{rund:1});br(96,-150,196,-138,5,H.C.holz,.56,21,{rund:1});for(i=0;i<92;i++)for(var j=0;j<7+Math.sin(i/9)*3;j++)H.punkt(100+i,-150+i*.12-j,T(E.tuch,.72-j*.05,i,j));H.seil(138,-166,214,-34,3,1);H.seil(138,-166,82,-34,3,1);
  for(var y=0;y<38;y++){var t=y/38,l=66+Math.sqrt(t)*8-t*t*34,re=214-t*t*30-(1-t)*-8;for(var x=l;x<re;x++)H.punkt(x,-38+y+Math.pow((x-140)/74,2)*-7,T(y<5?H.C.rot:H.C.holz,(y<5?.6:.58)-t*.3-(y%9===8?.18:0)+(rau(x/16+20,y/3+20,3)-.5)*.24,x+60,y+90))}
  br(162,-22,184,-23,13,H.C.bleich,.6,22,{nagel:[2,17]});kruste(78,4,124,13,9);br(176,-38,226,-8,4,H.C.holz,.62,23,{rund:1});br(218,-13,236,-2,10,H.C.holz,.62,24);
  schild2(-128,-120,128,36,'steg1','steg2',9,-.015);br(-172,-60,-172,-90,6,H.C.holz,.5,25);br(-84,-60,-84,-90,6,H.C.holz,.5,26);ring(-26,-30,15)},
 // Großer Schieber mit Spindelrad: hält zurück, was nicht mehr kommt
 schieber:function(d){var i,x,y;for(y=-44;y<2;y++)for(x=-52;x<=52;x++)H.punkt(x,y,T(E.dunkel,.2+(y+44)/110,x+80,y+90));
  for(i=0;i<5;i++)br(-46,-40+i*10,46,-41+i*10,11,H.C.holz,.46-i*.03,i,{nagel:[8,84]});H.kasten(-3,-46,7,46,H.C.eisen[2]);H.kasten(-3,-46,2,46,H.C.eisen[4]);
  balken(-60,5,-60,-124,15,.56,6);balken(60,5,60,-126,15,.46,7);balken(-70,-116,70,-118,13,.6,8,{nagel:[10,128]});balken(-68,5,68,4,12,.5,9);br(0,-40,0,-150,6,H.C.eisen,.56,10,{rund:1});for(i=0;i<16;i++)H.kasten(-4,-148+i*6,8,2,H.C.eisen[i&1?3:5]);
  for(var a=0;a<TAU;a+=.03)for(var r=25;r<31;r++)H.punkt(Math.cos(a)*r,-134+Math.sin(a)*r*.44,T(H.C.eisen,.62-Math.sin(a)*.2-(r-28)*.06,a*30+20,r));for(i=0;i<3;i++){a=i/3*Math.PI+.3;br(-Math.cos(a)*25,-134-Math.sin(a)*11,Math.cos(a)*25,-134+Math.sin(a)*11,4,H.C.eisen,.5,i)}
  kruste(-68,6,18,30,1);kruste(52,6,18,26,2);kruste(-40,6,80,9,3);schild2(0,-88,116,34,'tor1','tor2',d.k%20,-.02);
  // ein Rinnsal schafft es trotzdem, mit Eimer darunter
  for(y=-12;y<8;y++)H.kasten(28,y,2,1,E.blau[y%5?6:7])},
 // Siedepfanne auf dem Lehmherd, wie auf der Weltkarte
 pfanne:function(d){var i,x,y;for(y=-40;y<5;y++){var w=62+(y+40)*.12;for(x=-w;x<=w;x++){var q=Math.hypot((x+4)/25,(y-2)/26);if(q<1)H.punkt(x,y,T(E.glut,.96-q*.8+(rau(x/4+30,y/5+30,d.k)-.5)*.6,x+90,y+90));else H.punkt(x,y,T(H.C.stein,.58-x/230+(q<1.2?-.2:0)+(((y+40)%13<1.5||((x+90+((y+40)/13|0)*11)%24)<1.5)?-.2:0)+(rau(x/5+40,y/5+40,8)-.5)*.2,x+90,y+90))}}
  for(i=0;i<3;i++)br(-26+i*13,6,-12+i*9,-7,7,H.C.rinde,.34,i,{rund:1});
  // Pfanne: Rand vorn, Sole, Salzhaut
  for(y=-13;y<=13;y++)for(x=-76;x<=76;x++){q=x*x/5776+y*y/169;if(q<1)H.punkt(x,-50+y,q>.86?T(E.blei,.72-y*.02,x+90,y+20):q>.6+(rau(x/8+30,y/3+30,4)-.5)*.5?T(E.salz,.8+(hs(x>>1,y>>1,4)-.5)*.3,x+90,y+20):T(E.tuerkis,.6+(rau(x/11+20,y/3+20,5)-.5)*.5,x+90,y+20))}for(x=-76;x<=76;x++){var r=Math.sqrt(1-x*x/5776)*13;for(i=0;i<11-x*x/1200;i++)H.punkt(x,-50+r+i,T(E.blei,.6-i*.035-x*.0022,x+90,i))}
  for(i=0;i<8;i++){x=-60+i*17;for(y=0;y<4+hs(i,2,d.k)*9;y++)H.kasten(x,-39+Math.sqrt(1-x*x/5776)*3+y,3,1,E.salz[6-(i&1)])}
  br(26,-54,66,-104,5,H.C.holz,.66,4,{rund:1});H.klumpen(24,-53,9,5,H.C.holz,{v:.6,rau:.05});
  // Tageskarte
  balken(-92,5,-91,-92,8,.5,5);schild2(-60,-112,118,32,'suppe1','suppe2',5,.02);for(i=0;i<4;i++)br(76+(i%2)*5,2-i*8,112+(i%2)*5,1-i*8,9,H.C.rinde,.44,i+8,{rund:1});H.klumpen(80,1,5,5,H.C.holz,{v:.7});H.klumpen(85,-7,5,5,H.C.holz,{v:.7})},
 // Leckstein: Block mit Zungenspuren, eine Zunge blieb dran und wurde bezahlt
 leckstein:function(d){fels(16,-18,26,20,d.k+3,.46,E.rosig);fels(-6,-30,34,34,d.k,.56,E.rosig);for(var i=0;i<6;i++){var x=-26+i*8,y=-50+hs(i,1,d.k)*24;H.klumpen(x,y,4,8,E.rosig,{v:.9,rau:.05,k:i});H.kasten(x,y-6,1,12,E.rosig[3])}[[4,-24],[7,-24],[10,-23]].forEach(function(p){H.kasten(p[0],p[1],2,3,H.C.knochen[6])});br(-44,4,-44,-44,6,H.C.holz,.5,1);schild2(-38,-72,118,32,'leck1','leck2',6,-.03);H.klumpen(38,1,8,4,H.C.leder,{v:.6});H.kasten(35,-3,5,2,H.C.bronze[6])},
 kegel:function(d){kegel(44,-4,40,50,d.k%80+1);kegel(-22,2,54,74,d.k%80);rechen(66,4,-1.9,84,2);br(-70,4,-70,-40,6,H.C.holz,.5,1);schild2(-62,-70,104,32,'schnee1','schnee2',7,.03)},
 // Pökelfässer: im großen sind zwei Gucklöcher, auf Augenhöhe
 faesser:function(d){var i;fass(36,-10,.86,3);kegel(36,-52,14,9,4);fass(-22,0,1.28,1);for(i=-1;i<2;i+=2){H.klumpen(-24+i*8,-46,4.6,3.8,E.dunkel,{v:.1,rau:.05});H.kasten(-28+i*8,-51,9,1,H.C.holz[1]);H.punkt(-25+i*8,-47,E.salz[7])}for(i=-26;i<27;i++)for(var j=-6;j<4;j++)if(i*i/676+j*j/30<1)H.punkt(-22+i,-68+j,T(H.C.holz,.62-((i+40)%11<1.2?.2:0),i+60,j+20));H.klumpen(-28,-75,12,7,H.C.stein,{v:.56,k:2});fass(72,3,.62,5);
  schild2(-22,-34,92,30,'fisch1','fisch2',3,.02);kruste(-48,4,52,8,4);kruste(60,6,26,6,5);H.klumpen(8,3,7,3,H.C.leder,{v:.4})},
 // Anker: ordentlich ausgeworfen, damit nichts wegtreibt
 anker:function(d){var a,i;kegel(0,4,46,16,6);for(a=.25;a<Math.PI-.25;a+=.02){var w=9-Math.abs(a-1.57)*3;H.klumpen(4+Math.cos(a)*40,-24+Math.sin(a)*24,w*.6+1.5,w*.6+1,H.C.eisen,{v:.5,rau:.05,k:2})}br(4,0,-8,-92,10,H.C.eisen,.54,1,{rund:1});[[-36,-16,-46,-34],[43,-18,54,-34]].forEach(function(p,i){br(p[0],p[1],p[2],p[3],12,H.C.eisen,.5,i+2,{spitz:9})});br(-38,-76,26,-84,9,H.C.holz,.56,4,{rund:1});for(a=0;a<TAU;a+=.06)H.kasten(-9+Math.cos(a)*8,-100+Math.sin(a)*8,3,3,H.C.eisen[a>3?6:3]);
  for(i=0;i<9;i++)for(a=0;a<TAU;a+=.4)H.punkt(2+i*7+Math.cos(a)*4.4,-98+i*i*1.2+Math.sin(a)*3,H.C.eisen[a>3?6:2]);kruste(-34,7,72,20,3);br(-66,4,-66,-34,6,H.C.holz,.5,5);schild2(-58,-62,96,30,'anker1','anker2',4,.03)},
 // Salzlampe: Kristallgruppe, innen eine Kerze. Leuchtet nachts rosa
 lampe:function(d){var R=E.rosig;fels(0,-4,40,12,d.k,.5,E.kruste);kristall(-18,-2,20,56,-.12,R,.56);kristall(20,-2,17,48,.18,R,.5);kristall(2,0,25,82,.02,R,.62);kristall(-30,2,12,28,-.3,R,.6);kristall(32,3,11,26,.3,R,.5);H.klumpen(0,-22,7,12,E.gelb,{v:.7,rau:.2});H.klumpen(0,-20,3,7,E.gelb,{v:.95,rau:.1});br(-50,5,-50,-34,6,H.C.holz,.5,1);schild2(-42,-62,92,30,'lampe1','lampe2',5,-.03)},
 klein:function(d){var g=.7+hs(d.k,1,2)*.5;kegel(26*g,-4,26*g,30*g,d.k%70+2);kegel(-10*g,2,40*g,54*g,d.k%70)},
 kristall:function(d){var g=.7+hs(d.k,1,2)*.5;fels(0,-3,34*g,11*g,d.k,.5);kristall(-13*g,0,15*g,40*g,-.16,E.salz,.6);kristall(14*g,0,14*g,34*g,.2,E.salz,.52);kristall(0,2,19*g,58*g,.03,E.salz,.64)},
 // Baum, der zu viel getrunken hat: das Salz sitzt bis in die Zweige
 tot:function(d){var i,h=100+hs(d.k,1,1)*50;balken(0,3,(hs(d.k,2,1)-.5)*16,-h*.6,15,.5,d.k);for(i=0;i<9;i++){var s=i&1?1:-1,y=-h*(.28+i*.045),l=26+hs(i,3,d.k)*34;balken(0,y,s*l,y-l*(.5+hs(i,4,d.k)*.5),6-i*.4,.52,i);var ex=s*l,ey=y-l*(.5+hs(i,4,d.k)*.5);balken(ex*.6,y+(ey-y)*.6,ex*.7+s*14,ey-10,3,.56,i+20);for(var j=0;j<5;j++){var t=.4+j*.15;H.klumpen(ex*t,y+(ey-y)*t-3,4.6,2.8,E.salz,{v:.74,k:i*5+j,rau:.4})}}kruste(-14,5,30,34,d.k%50)},
 baum:function(d,b){if(b.fassung==='kalt')tanne(d);else if(b.fassung==='trocken')dornbusch(d);else tamariske(d)}};
function tanne(d){var h=150+hs(d.k,1,1)*150,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}
// Tamariske: federige Zweige in Büscheln, rosa Blütenrispen
function tamariske(d){var h=130+hs(d.k,1,1)*60,i,j,a;for(i=0;i<5;i++)balken((i-2)*4,3,(i-2)*26+(hs(i,1,d.k)-.5)*16,-h*(.6+hs(i,2,d.k)*.2),9-Math.abs(i-2)*2,.46,d.k+i);
 for(i=0;i<190;i++){a=hs(i,3,d.k)*TAU;var q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*70,y=-h*.74+Math.sin(a)*q*h*.34,l=14+hs(i,5,d.k)*20,v=.56-x/330-(y+h*.74)/h*.7+(hs(i,6,d.k)-.5)*.2,s=(x/70+(hs(i,7,d.k)-.5))*.7,r=i>120&&hs(i,8,d.k)<.42?E.bluete:E.tama;for(j=0;j<l;j++)H.kasten(x+s*j,y-j+j*j*.02,j<l*.6?3:2,1,T(r,v+j/l*.24+(hs(i,j,6)-.5)*.3,i*3,j+90))}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 luft:[92,360,190,130,function(){var i,j;balken(-60,4,-52,-70,6,.4,1);balken(62,4,54,-70,6,.36,2);
  // Fata Morgana, auf Bretter gemalt und von hinten abgestützt
  for(i=0;i<5;i++)br(-76,-14-i*16,76,-15-i*16,16,H.C.bleich,.6,i,{zack:4});for(i=-70;i<70;i++)for(j=0;j<74;j++){var h=20+Math.sin(i/22)*7;if(hs(i>>2,j>>1,3)<.08)continue;H.punkt(i,-10-j,j<h?T(i>-34&&i<44&&j>5&&j<15?E.blau:E.tama,.62-j*.006,i+90,j):T(E.blau,.86-(j-h)*.003,i+90,j))}
  [[-26,1],[24,-1]].forEach(function(p,k){br(p[0],-24,p[0]+p[1]*9,-68,5,H.C.leder,.6,k);for(i=0;i<7;i++){var a=-2.9+i*.45;br(p[0]+p[1]*9,-68,p[0]+p[1]*9+Math.cos(a)*22,-66+Math.sin(a)*12+Math.abs(i-3)*2,4,E.tama,.6,i)}});schild2(0,-118,104,30,'luft1','luft2',3)},1],
 retter:[1040,560,110,166,function(){var i;balken(-20,-8,-14,-92,6,.36,1);balken(24,-8,18,-92,6,.34,2);balken(-30,4,-20,-94,8,.56,3);balken(32,4,22,-94,8,.46,4);for(i=0;i<5;i++)br(-28+i*2,-12-i*16,29-i*2,-13-i*16,5,H.C.holz,.62,i);br(-26,-94,28,-95,9,H.C.holz,.64,6);br(-20,-98,-21,-132,8,H.C.rot,.6,7);for(i=0;i<4;i++)br(-13+i*10,-98,-13+i*10,-130,9,i&1?H.C.knochen:H.C.rot,.6,8+i);
  ring(38,-60,14);schild2(0,-164,118,30,'retter1','retter2',4,.02);H.seil(20,-96,22,-80,0,1);H.kasten(19,-80,7,5,H.C.bronze[6])},1],
 sprung:[1196,948,90,66,function(){br(0,3,1,-36,6,H.C.holz,.5,1);schild2(0,-56,78,19,'sprung',0,3,-.05);kruste(-7,4,14,9,2)},1],
 pegel:[1896,612,110,176,function(){var i;br(0,4,0,-150,13,H.C.bleich,.66,1);for(i=0;i<14;i++)H.kasten(-6,-10-i*10,i%5?6:12,2,H.C.rot[i%5?3:2]);schild2(6,-172,84,18,'pegel1',0,4,.03);br(4,-126,40,-127,3,H.C.holz,.6,2);schild2(26,-112,64,16,'pegel2',0,5,-.03);kruste(-9,5,18,26,3)},1],
 blick:[1908,820,150,136,function(){var i,x,y;br(30,2,24,-104,5,H.C.bleich,.7,1,{rund:1});for(x=-50;x<=50;x++){var u=x/50,o=-122+u*u*24,e=-94+Math.abs(Math.sin((x+50)/20*Math.PI))*-5+u*u*2;for(y=o;y<e;y++)H.punkt(24+x,y,T((Math.floor((x+50)/20))&1?H.C.rot:H.C.knochen,.7-u*.24-(y-o)/60,x+90,y+200))}
  balken(-50,3,-50,-24,6,.5,2);balken(14,3,14,-24,6,.44,3);br(-60,-26,24,-27,8,H.C.holz,.64,4);br(-58,-46,22,-47,9,H.C.holz,.58,5);br(-50,-26,-50,-50,4,H.C.holz,.5,6);br(14,-26,14,-50,4,H.C.holz,.5,7);H.schild(-18,-42,74,26,[[H.t('blick1'),1],[H.t('blick2'),1]],{k:3,r:H.C.bleich})},1],
 not:[1562,1262,90,76,function(){br(-24,3,-24,-18,5,H.C.holz,.5,1);br(24,3,24,-18,5,H.C.holz,.46,2);br(-32,-20,32,-21,8,H.C.holz,.6,3);H.kasten(-22,-46,44,24,H.C.knochen[5]);H.kasten(-22,-46,44,3,H.C.knochen[6]);H.kasten(18,-46,4,24,H.C.knochen[3]);H.kasten(-3,-43,7,19,H.C.rot[3]);H.kasten(-9,-37,19,7,H.C.rot[3]);H.klumpen(14,-49,7,4,E.salz,{v:.8});schild2(0,-76,76,28,'not1','not2',2,.03)}],
 angel:[1836,1084,130,90,function(){kegel(-30,2,16,9,1);br(-34,0,30,-62,3,H.C.holz,.66,1,{rund:1});H.seil(30,-62,40,0,0,1);H.klumpen(40,1,7,3,E.salz,{v:.8});br(-6,2,-6,-14,3,H.C.holz,.5,2);br(8,2,8,-14,3,H.C.holz,.5,3);br(-12,-15,14,-15,5,H.C.holz,.64,4);
  // Fang des Tages: Gräte im Eimer
  br(52,-2,52,-16,16,H.C.holz,.5,5);for(var i=0;i<5;i++){H.kasten(50,-22-i*4,3,3,H.C.knochen[6]);H.kasten(47+i*.7,-22-i*4,9-i*1.4,1,H.C.knochen[5])}H.klumpen(51,-44,4,4,H.C.knochen,{v:.8,rau:0});H.punkt(50,-45,E.dunkel[0]);schild2(-14,-84,122,30,'angel1','angel2',2,-.02);br(-60,2,-60,-58,4,H.C.holz,.5,6)}],
 stiefel:[1240,1246,60,54,function(){br(-20,0,20,-1,8,H.C.bleich,.6,1);H.kasten(-8,-32,13,24,H.C.leder[4]);H.kasten(-8,-32,4,24,H.C.leder[5]);H.kasten(-8,-11,24,9,H.C.leder[3]);H.kasten(-8,-3,24,2,H.C.leder[0]);for(var i=0;i<24;i++)H.klumpen(-8+hs(i,1,2)*22,-3-hs(i,2,2)*(hs(i,1,2)<.55?30:8),2.6,2,E.salz,{v:.8,k:i,rau:.4});kristall(1,-31,5,13,.2,E.salz,.7);kristall(-5,-31,4,9,-.2,E.salz,.7);schild2(18,-52,46,14,'stiefel',0,3)}],
 wasch:[636,1226,130,76,function(){br(-40,3,-40,-40,5,H.C.holz,.5,1);br(40,3,40,-40,5,H.C.holz,.46,2);schild2(0,-62,132,30,'wasch1','wasch2',6,.02);H.seil(-40,-28,40,-28,4,2);for(var i=0;i<3;i++)br(-24+i*17,-25,-24+i*17,-4-hs(i,1,3)*8,11,i===1?H.C.rot:E.tuch,.62,i,{zack:4})}],
 grab:[1936,1196,90,64,function(){kegel(0,2,32,13,3);br(-2,0,-1,-42,6,H.C.bleich,.6,1);br(-16,-30,15,-32,6,H.C.bleich,.62,2);kruste(-8,-26,14,10,2);schild2(4,-62,108,15,'grab',0,3,.03);[-8,8].forEach(function(x){H.kasten(x-3,4,7,4,H.C.leder[3])})}],
 lohn:[520,1290,90,60,function(){br(0,2,1,-32,5,H.C.holz,.5,1);schild2(0,-54,66,28,'lohn1','lohn2',7,-.05);H.klumpen(30,-3,6,4,H.C.holz,{v:.6,rau:0});br(30,-4,44,-12,2,H.C.holz,.7,2);H.kasten(28,-7,4,2,E.salz[7])}],
 mann:[236,1290,90,110,function(){
  // Salzmann: drei Klumpen, Eimer, Möhre. Er hat schon viele Winter gesehen und keinen gespürt
  H.klumpen(0,-15,25,19,E.salz,{v:.72,rau:.08,k:1});H.klumpen(0,-45,18,15,E.salz,{v:.74,rau:.08,k:2});H.klumpen(0,-69,12,12,E.salz,{v:.76,rau:.06,k:3});br(-16,-48,-37,-62,3,H.C.rinde,.5,1);br(16,-48,36,-38,3,H.C.rinde,.5,2);br(2,-69,17,-66,5,H.C.bronze,.5,3,{spitz:10});H.kasten(-6,-74,3,3,E.dunkel[1]);H.kasten(3,-74,3,3,E.dunkel[1]);for(var i=0;i<4;i++)H.punkt(-4+i*3,-62+(i%3?1:0),E.dunkel[1]);br(0,-79,0,-94,17,H.C.holz,.5,4);br(-14,-57,14,-56,5,H.C.rot,.6,5);br(9,-56,12,-40,5,H.C.rot,.5,6);schild2(0,-32,76,14,'mann',0,3,.03)},1],
 schwimm:[246,704,120,76,function(){br(-30,3,-30,-40,5,H.C.holz,.5,1);br(30,3,30,-40,5,H.C.holz,.46,2);schild2(0,-62,96,30,'schwimm1','schwimm2',4,-.02);br(44,2,45,-20,5,H.C.holz,.5,3);br(38,-22,66,-23,7,H.C.holz,.6,4);ring(8,-4,14,.5)}],
 pfeffer:[1204,1150,20,28,function(){br(0,1,0,-12,9,H.C.leder,.5,1);H.klumpen(0,-15,4,4,H.C.leder,{v:.6,rau:0});H.kasten(-1,-21,2,3,H.C.bronze[6]);H.schild(17,-14,24,11,[[H.t('pfeffer'),1]],{k:3,r:H.C.bleich});for(var i=0;i<6;i++)H.punkt(-8+i*3,2+(i&1),E.dunkel[1])},1],
 schlitten:[1336,566,80,26,function(){br(-30,-1,28,-2,3,H.C.holz,.4,1);br(28,-2,35,-11,3,H.C.holz,.5,2);for(var i=0;i<3;i++)br(-28,-8-i*4,26,-9-i*4,5,H.C.rot,.6,i+3);H.seil(34,-11,46,-1,3,2)}],
 muschel:[1300,640,40,14,function(){for(var a=0;a<9;a++)br(0,0,Math.cos(Math.PI+a/8*Math.PI)*10,Math.sin(Math.PI+a/8*Math.PI)*10,3,E.rosig,.6+(a&1)*.16,a);H.klumpen(17,-2,4,3,E.rosig,{v:.7})}],
 seestern:[756,650,40,20,function(){for(var a=0;a<5;a++)br(0,-6,Math.cos(a*TAU/5-1.57)*13,-6+Math.sin(a*TAU/5-1.57)*8,5,H.C.rot,.66,a,{rund:1});H.klumpen(0,-6,4,3,H.C.rot,{v:.8,rau:0});H.punkt(-1,-7,E.salz[7])}],
 eimer:[1296,784,50,30,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?H.C.eisen:H.C.holz,.62-x*.02,x+20,y));H.klumpen(0,-20,10,4,E.salz,{v:.8,rau:.1});for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,H.C.eisen[5])}],
 schaufel:[566,800,70,16,function(){br(-28,-2,6,-7,4,H.C.holz,.62,1,{rund:1});br(6,-7,28,-10,14,H.C.holz,.66,2,{zack:2});H.klumpen(22,-10,7,3,E.salz,{v:.8})}],
 harke:[1560,846,120,30,function(){rechen(-44,-3,-.08,84,3)}],
 karre:[1490,1290,120,62,function(){br(-54,-26,30,-18,5,H.C.holz,.6,1,{rund:1});kegel(4,-32,25,17,3);for(var i=0;i<3;i++)br(-22,-36+i*7,28,-32+i*7,8,H.C.holz,.62-i*.06,i+2,{zack:2});br(-18,-16,-20,2,5,H.C.holz,.5,6);H.klumpen(36,-10,11,11,H.C.holz,{v:.5,rau:.02});H.klumpen(36,-10,4,4,H.C.eisen,{v:.6,rau:0});kruste(28,2,17,6,3)}],
 koerbe:[476,1206,80,40,function(){korb(-14,0,32,22,3,1);korb(18,3,30,20,6,0)}],
 tau:[646,640,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,H.C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3)}],
 ei:[988,646,30,16,function(){H.klumpen(0,-5,5,7,H.C.knochen,{v:.9,rau:0});H.kasten(-3,-13,6,3,H.C.knochen[6]);H.klumpen(1,-11,3,2,E.gelb,{v:.6,rau:0});H.klumpen(0,0,7,2,H.C.holz,{v:.5,rau:0})}],
 wuerfel:[1772,1040,50,14,function(){[[-10,-8],[4,-6]].forEach(function(p,i){H.klumpen(p[0]+4,p[1]+4,5,5,E.salz,{v:.76,rau:.06});for(var j=0;j<3-i;j++)H.punkt(p[0]+2+j*2,p[1]+2+j*2,E.dunkel[1])});H.klumpen(20,-2,3,2,H.C.bronze,{v:.7,rau:0})}],
 kerzen:[730,1300,40,16,function(){[[-9,9],[-2,5],[6,11],[12,3]].forEach(function(p){H.kasten(p[0],-p[1],4,p[1],H.C.knochen[5]);H.kasten(p[0],-p[1],1,p[1],H.C.knochen[6]);H.punkt(p[0]+2,-p[1]-1,H.C.holz[0]);H.kasten(p[0]-2,-1,8,2,H.C.knochen[3])})}],
 post:[1500,960,60,20,function(){br(-15,-4,6,-8,9,E.tuerkis,.6,1,{rund:1});br(6,-8,14,-10,4,E.tuerkis,.8,2);H.kasten(13,-12,4,4,H.C.holz[6]);H.kasten(-9,-9,11,3,H.C.knochen[6]);H.klumpen(-10,0,12,3,E.salz,{v:.75})}],
 ruder:[1636,770,120,24,function(){br(-52,-2,20,-10,4,H.C.holz,.62,1,{rund:1});br(20,-10,48,-13,10,H.C.holz,.66,2);H.klumpen(-10,-5,12,4,E.salz,{v:.76,rau:.5})}],
 boje:[1868,960,60,56,function(){kegel(0,2,20,7,2);br(0,-4,3,-44,3,H.C.eisen,.5,1);H.klumpen(0,-16,15,13,H.C.rot,{v:.6,rau:.02});br(-13,-19,14,-17,5,H.C.knochen,.8,2);H.kasten(-1,-48,11,8,H.C.rot[4])}],
 tuch:[1802,1296,110,26,function(){for(var i=0;i<6;i++)br(-40+i*15,-1,-32+i*15,-20,15,i&1?H.C.knochen:E.blau,.64,i);H.klumpen(-28,-15,9,5,E.tuch,{v:.8});H.klumpen(48,-3,9,3,H.C.stroh,{v:.6});H.klumpen(48,-7,5,5,H.C.stroh,{v:.7})}],
 uhr:[1168,566,40,46,function(){br(-13,1,13,1,5,H.C.holz,.6,1);br(-13,-38,13,-38,5,H.C.holz,.66,2);br(-11,0,-11,-38,3,H.C.holz,.6,3);br(11,0,11,-38,3,H.C.holz,.5,4);for(var y=-35;y<-2;y++){var w=2+Math.abs(y+19)*.45;for(var x=-w;x<w;x++)H.punkt(x,y,y<-19&&y>-32?T(E.salz,.8-x*.02,x+20,y+50):T(E.tuerkis,.66-x*.03,x+20,y+50))}kristall(0,-18,4,9,.1,E.salz,.8)}],
 schuhe:[1326,884,50,14,function(){[[-9,-3],[6,-1]].forEach(function(p){H.klumpen(p[0],p[1],8,3,H.C.leder,{v:.6,rau:.05});H.seil(p[0]-4,p[1]-2,p[0]+4,p[1]-2,-3,2,H.C.leder)})}],
 hand:[1540,646,40,26,function(){H.klumpen(0,1,11,4,E.salz,{v:.76});br(-1,0,0,-12,5,H.C.knochen,.7,1);for(var i=0;i<4;i++)br(-4+i*3,-11,-8+i*5,-21+Math.abs(i-1.5)*2,2,H.C.knochen,.8,i)}],
 loeffel:[420,800,40,12,function(){br(-14,-2,6,-6,2,H.C.eisen,.7,1);H.klumpen(9,-7,5,3,H.C.eisen,{v:.7,rau:0});H.kasten(7,-9,4,2,E.salz[7])}],
 krebs:[640,930,40,16,function(){H.klumpen(0,-5,9,6,H.C.rot,{v:.76,rau:.05});for(var i=-1;i<2;i+=2){br(i*7,-6,i*14,-12,3,H.C.rot,.7,1);for(var j=0;j<3;j++)br(i*6,-3,i*(12+j),1-j*3,1,H.C.rot,.7,j)}H.klumpen(0,-5,5,3,E.dunkel,{v:.2,rau:.1})}],
 klammer:[1100,1300,80,30,function(){br(-30,1,-30,-22,4,H.C.holz,.5,1);br(30,1,30,-22,4,H.C.holz,.5,2);H.seil(-30,-21,30,-21,3,1);for(var i=0;i<4;i++){br(-19+i*12,-18,-19+i*12,-5,5,H.C.rot,.5+(i&1)*.14,i);H.kasten(-18+i*12,-20,2,4,H.C.bleich[7])}}]};
// nächste trockene Stelle: Sachen stehen auf Dämmen und Kruste, nicht im Becken
function trocken(x,y){for(var r=0;r<130;r+=9)for(var i=0;i<(r?12:1);i++){var a=i/12*TAU,u=Math.round(x+Math.cos(a)*r),v=Math.round(y+Math.sin(a)*r*.6);if([-14,0,14].every(function(d){return mat(u+d,v-2)!==5}))return[u,v]}return[x,y]}
function kram(b){szene(b);var L=[],n=0,frei=S.L.concat([{x:806,y:1040,r:44},{x:936,y:1040,r:44}]);for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1],p;if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(S.w>1&&S.R.nass(x,y)>-34)continue;if(S.weg&&y>500&&Math.abs(y-S.weg(x))<34)y+=y<800?-50:50;
  if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*34);y+=Math.round((hs(n,S.s,62)-.5)*16)}if(y>400){p=trocken(x,y);x=p[0];y=p[1]}if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;(function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+24,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: Salzbrocken, Kristalle und Queller am unteren Rand, so tief läuft niemand (Kämpfer bis Zeile 1360). In der Mitte frei für den Karren
 if(S.w!==3)[110,450,740,1370,1680,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*100);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(260,130,130,110,function(){var r=(i===2?24:36)+hs(i,S.s,71)*14,j,a;if(i%2){kegel(r*.8,2,r*1.5,r*1.2,i+3);kegel(-r*.7,4,r*1.2,r*.8,i+7)}else{kristall(-r*.6,4,r*.6,r*1.3,-.2,E.salz,.5);kristall(r*.7,4,r*.6,r*1.1,.24,E.salz,.44);kristall(0,6,r*.8,r*1.9,.04,E.salz,.54)}for(j=0;j<30;j++){var h=14+hs(i,j,3)*26,R=j%3?E.queller:FA.gras;for(a=0;a<h;a++)H.kasten(-104+j*7+a*a*.012*(j&1?1:-1),4-a,a<h*.7?3:2,1,R[Math.min(5,1+a/h*5|0)])}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute, höchstens 108 × 74 ── Salz: Kegel und Säcke auf Brettern · Natron: Krüge auf Brettern
function bretter(){br(-44,3,-44,-7,7,H.C.holz,.36,1);br(42,3,42,-7,7,H.C.holz,.32,2);for(var i=0;i<3;i++)br(-51,-9+i*5,51,-9+i*5,6,H.C.bleich,.66-i*.07,i+3,{zack:3,nagel:[8,92]})}
function salz(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;bretter();
  if(f===2){kegel(-19,-9,30,52,3);kegel(24,-11,25,38,5);sack(-37,3,11.5,1);sack(-12,4,12.5,2,E.blau);sack(14,4,11.5,3);sack(38,3,12,4,E.blau);br(-10,-44,4,-65,3,H.C.holz,.7,1,{rund:1})}
  else if(f===1){kegel(-20,-6,26,28,3);sack(18,3,12.5,2);sack(39,2,11,4,E.blau);kegel(4,-4,9,5,8)}
  else{oval2(-22,-7,20,5);oval2(20,-6,16,4);br(24,-1,44,-3,9,E.tuch,.6,2,{zack:3});br(44,-4,50,-6,5,E.tuch,.5,3);for(i=0;i<16;i++)H.kasten(-46+hs(i,1,9)*90,-9+hs(i,2,9)*13,1+(i%3===0),1,E.salz[6])}},{});g.drawImage(B.c,-B.ax,-B.ay)}
// Ring, wo der Kegel stand
function oval2(x,y,rx,ry){for(var a=0;a<TAU;a+=.04)if(rau(a*3+9,x+90,4)>.3)H.kasten(x+Math.cos(a)*rx,y+Math.sin(a)*ry,2,1,E.salz[a>3?7:5])}
function natron(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;bretter();
  if(f===2){krug(-29,-9,25,42,1,2);krug(-2,-10,25,45,2,2);krug(26,-9,25,41,3,2);krug(-42,2,20,30,4,2);krug(-15,3,22,33,5,2);krug(13,3,22,32,6,2);krug(40,2,20,30,7,2)}
  else if(f===1){krug(-30,-6,25,41,1,2);krug(0,2,23,33,5,1);krug(26,-4,22,31,6,0);H.klumpen(41,1,9,3.4,E.natron,{v:.66,rau:.3})}
  else{for(i=0;i<26;i++){var w=6.5+Math.sin(i/26*2.6)*5;for(var y=-w;y<=w;y++)H.punkt(-30+i,-8+y*.9,T(E.krug,.6-y/w*.3+(rau(i/6+20,y/5+20,4)-.5)*.16,i+60,y+60))}H.klumpen(-3,-8,3,6,E.dunkel,{v:.3,rau:0});H.klumpen(8,-3,8,2.4,E.natron,{v:.66,rau:.3});[[24,-4,9],[34,0,7],[42,-5,5]].forEach(function(p,i){br(p[0],p[1],p[0]+p[2],p[1]-4,6,E.krug,.5+i*.08,i,{zack:4})})}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ── alle Teile hell und hier abgedunkelt: Das Gerüst legt sonst nachts die Lichter der Nachbarbilder mit auf jedes Bild (siehe gold-wash.js)
function leben(b){szene(b);var L=[];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:true,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0);if(!hell&&b.zeit!=='tag'){g.globalCompositeOperation='source-atop';g.fillStyle=b.zeit==='nacht'?'rgba(10,18,52,.5)':'rgba(96,44,30,.3)';g.fillRect(0,0,br,ho)}}})}
 // Flügel des Windschöpfers: vier Segel, sechs Bilder sind eine Vierteldrehung
 teil(302,166,164,164,82,82,6,6,0,false,function(i){for(var k=0;k<4;k++){var a=i/6*TAU/4+k*TAU/4+.2,c=Math.cos(a),s=Math.sin(a);br(0,0,c*77,s*77,5,H.FASSUNG[S.fn].holz,.56,k,{rund:1});for(var r=20;r<75;r++){var w=9+(r-20)*.24;for(var e=2;e<w;e+=.7){if(k===1&&r>52&&r<62&&e>9&&e<17)continue;H.punkt(c*r-s*e,s*r+c*e,T(E.tuch,.76-e/w*.2+(rau(r/9+20,e/3+20,k)-.5)*.22-c*.06+(r%15<1.2?-.2:0)+(s>.2?-.08:0),r+e|0,k*30))}}br(c*75,s*75,c*75-s*22,s*75+c*22,3,H.C.holz,.6,k+4)}H.klumpen(0,0,8,8,H.C.eisen,{v:.6,rau:0});H.klumpen(0,0,3,3,H.C.eisen,{v:.9,rau:0})},1);
 // Dampf aus dem Schornstein
 teil(1422,142,46,78,16,76,6,5,0,false,function(i){for(var k=0;k<5;k++){var t=((k+i/6)/5),r=4+t*8;for(var j=0;j<3;j++){var x=Math.sin(t*5+j)*4+t*11+(j-1)*r*.5,y=-4-t*60-(j===1?r*.3:0);for(var Y=-r;Y<r;Y++)for(var X=-r;X<r;X++)if(X*X+Y*Y<r*r*.6&&hs(x+X>>1,y+Y>>1,k*7+j)>t*1.05-.1)H.punkt(x+X,y+Y,E.schnee[X+Y<0?5:4])}}});
 // Salz weht vom Gipfel
 teil(946,192,90,28,4,12,6,7,1.4,false,function(i){if(!i)return;for(var j=0;j<70;j++){var q=(hs(j,1,3)+i/6)%1;if(q>i/5)continue;H.kasten(q*82,-5+Math.sin(q*6+j)*3+q*14*hs(j,2,3),hs(j,3,3)<.4?3:1,1,E.salz[6+(j&1)])}});
 // Himmel zieht durch ein Becken: heller Streif, der wandert
 var p=[[1560,740],[1480,740],[480,730],[420,860],[1620,880]].filter(function(p){return[-44,0,44].every(function(d){return mat(p[0]+d,p[1]-9)===5&&mat(p[0]+d,p[1]+9)===5&&mat(p[0]+d,p[1])===5})})[0];if(p)teil(p[0],p[1],76,22,38,11,6,4,.8,false,function(i){if(!i)return;for(var j=0;j<9;j++){var x=-24+(hs(j,1,6)*34+i*3),l=6+hs(j,2,6)*16,o=Math.abs(i-3)+(j%3);if(o<4)H.kasten(x-l/2,(hs(j,3,6)-.5)*18,l*(1-o*.18),1,E.salz[6-(o>1)])}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'salt-pan',karren:[1000,1185],posten:POST,
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'salt',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;salz(g,f)}},{w:'natron',x:936,y:1040,r:40,male:function(g,f,h){H=h||H;natron(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,pf=S.L[1],la=S.L[6],ab=b.zeit==='abend',f=ab?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:1346,y:350,r:260,farbe:f,kraft:k},{x:pf.x-4,y:pf.y-14,r:290,farbe:f,kraft:k},{x:la.x,y:la.y-36,r:230,farbe:ab?[1,.4,.24]:[1,.36,.3],kraft:k*.9}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
