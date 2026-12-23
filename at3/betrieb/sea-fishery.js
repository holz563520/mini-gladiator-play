// WAS DIE DATEI TUT: Kampfbild „Sea Fishery“ (RZ23, RAUBZUG_FAHRPLAN.md): Fünf Boote fuhren hinaus. Vier Haken sind noch belegt. Strich und Licht wie iron-mine.js, Bausteine von dort und aus fisher.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Himmel, Meer und Strand Punkt für Punkt in einen Puffer Z, alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  Links offene See, die bis auf den Strand läuft, rechts trockenes Ufer mit den Häusern. ufer(x) = Wasserlinie, tiefe() = eine Rechnung für alles Wasser.
//  Die Geschichte: Fünf Liegeplätze (Hope, Faith, Luck, Trust, Doubt). Aus jedem führt eine Schleifrinne hinaus, nur eine wieder herein. Zurück kam allein Doubt, an der ersten Welle umgekehrt.
//  Von der Winde laufen fünf Seile über den Strand, vier enden ausgefranst. Weg der Ware: Brandung → Winde → Körbe und Salzfässer (Beute) → Karren.
//  Kleinkram: KLEIN, rund drei Viertel liegen je Betrieb da (Seed). Drei Fassungen: grün (Kiefern im Wind), trocken (Palmen, heller Sand), kalt (Fichten, Eisschollen).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,Y0=264,HY=172,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),gischt:F('8fb0b4 b6cfd0 dbe8e6 f8fcfa'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),
 silber:F('16262e 28404a 456069 6c878b 95acab bccbc5 dfe8df fafcf2'),makrele:F('0b1f2c 123a47 1b5a62 2f7f7c 66a79a a9cbbb dfe9dc fbfcf2'),stock:F('3a2a18 5c4528 7e633d 9f8357 bda175 d4bd94 e8d8b6'),netz:F('5c4a30 86704a ad9565 cdb88a'),
 haut:F('8a4f3a b0705a cf9678 e6b99a'),oel:F('5a3d08 8a5f0c bb8816 e0b030 f4d25e'),tuchrot:F('3a0f0d 5e1a14 86281c a83e2a c55c40 dc8462'),tuchblau:F('101c30 1a2f4c 28476c 3c638c 5b85aa 88abc6'),tuchgruen:F('141f12 24351c 384f2a 516c3a 70894f 95a972'),
 tang:F('0f1409 1b2310 2a3416 3d481d 566026 747a35 959450'),nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),palme:F('1c2412 2f3a1a 475425 627034 808a48 a0a563 c0c083'),kreidefels:F('4d5558 6b7576 8b9593 aab1ab c6c9bf dddccf eeebdf')};
var FASS={
 gruen:{kies:F('23292e 343c42 48525a 5d6970 748188 8f9b9f adb6b6 ccd0ca'),bunt:F('2e2622 46392f 62503f 806a54 9d866c b9a388 d2c0a6'),sand:F('4a443a 60594c 777060 8e8674 a49b87 b8af9a cbc3ae ddd6c3'),gras:F('232d1a 354425 4b5d32 637642 7d8f55 9aa86d b8c08a'),
  flach:F('1f3b40 2c5054 3e676a 557f80 709897 90b1ad b3cac3 d6e2da'),tief:F('0b1a22 11262f 19353f 234751 315c65 477780 6b989d 9cbcbc'),himmel:'39454f 55636c 7b8a8f a7b2b0 d5d6c8',fern:['76868c','5d6e74']},
 trocken:{kies:F('49443c 625c51 7c7567 958d7d ada593 c2baa8 d5cebd e8e3d5'),bunt:F('4a3c30 66523f 836a51 9e8468 b79e80 cdb698 e0ceb4'),sand:F('6b4f31 846540 9d7c52 b39267 c6a77e d7bc96 e5cfae f0e0c6'),gras:F('4a3f1e 63552a 7d6d38 978649 b09f5f c6b77b dacd9b'),
  flach:F('1c5054 28696b 3a8482 559e99 78b6ae 9dcbc1 c1ddd2 e0eee4'),tief:F('0a2a3a 103a4c 184e61 246578 397f90 5a9ca8 87babf b5d5d3'),himmel:'4d6d86 7793a3 a7b6b4 d6cdb5 f0deb8',fern:['b09880','947a66']},
 kalt:{kies:F('24272c 353a41 4a515a 616973 79828b 959da4 b2b9bd d0d5d6'),bunt:F('302e33 454348 5d5b61 77757a 929094 adacad c8c8c7'),sand:F('43444a 595b61 707278 888a8f 9fa1a4 b5b7b8 cacbca dedfdc'),gras:F('30372f 454e42 5c6656 747e6b 8d9681 a7ae98 c1c6b1'),
  flach:F('1c3340 294654 3a5c6b 507484 6b8f9e 8caab6 b0c6ce d5e1e4'),tief:F('0a1722 102331 183143 224257 32576d 4a7288 7093a5 a0b9c4'),himmel:'48525f 677380 8d99a4 b5bfc5 dde1df',fern:['7e8a98','677483']}};
// Zwischen Sand und Wasser: der Rand bleibt seicht
Object.keys(FASS).forEach(function(k){var f=FASS[k];function misch(q){return f.flach.map(function(c,i){var a=f.sand[Math.max(0,i-1)],m=function(s){return(c>>s&255)*q+(a>>s&255)*(1-q)|0};return pack(m(0),m(8),m(16))})}f.seicht=misch(.42);f.halb=misch(.76)});

// ── Szene: reine Rechnung ──
// Liegeplätze: Mitte des Bocks. Nur der letzte ist belegt (Hindernis boot)
var PLATZ=[['hope',632,566],['faith',800,552],['luck',968,546],['trust',1130,540]];
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(23),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'boot',x:w===4?j(440,4):j(420,8),y:j(616,5),r:54,mb:380,mh:330},
  {typ:'winde',x:j(610,8),y:j(1070,6),r:50,mb:330,mh:250},
  {typ:'horn',x:j(1262,8),y:j(540,6),r:38,mb:290,mh:230},
  {typ:'sessel',x:w===4?j(440,8):j(350,12),y:w===3?j(1010,8):j(1130,12),r:46,mb:300,mh:270},
  {typ:'scheuche',x:j(1704,18),y:j(934,8),r:36,mb:270,mh:290},
  {typ:'weste',x:j(326,16),y:j(916,8),r:34,mb:240,mh:220},
  {typ:'altar',x:j(1812,8),y:j(1064,6),r:34,mb:240,mh:240}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'turm',x:800,y:300,mb:380,mh:360,schatten:false},{typ:'mole',x:176,y:418,mb:560,mh:330,schatten:false},{typ:'haken',x:1350,y:380,mb:420,mh:360},{typ:'kocher',x:1642,y:378,mb:320,mh:360},{typ:'gestell',x:1934,y:386,mb:360,mh:300}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?500:680)+z()*40;y<(w===3?1180:1350);y+=112+z()*80)D.push({typ:['baum','fels','duene','wrack','baum','duene','tang'][(z()*7)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:380,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
// Wasserlinie: links läuft die See auf den Strand, rechts tritt sie zurück
function ufer(x){var q=(x-1090)/190;q=q<0?0:q>1?1:q;q=q*q*(3-2*q);var l=446+Math.max(0,1-x/420)*52+9*Math.sin(x/120+S.s%6)-Math.max(0,x-700)*.05;return l+(300-l)*q}
function strecke(W,x,y,f){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*f))}return d}
// > 0: im Wasser, je mehr, desto tiefer. Zungen der letzten Welle lecken den Strand hinauf
function tiefe(x,y){return y>760?-300:ufer(x)-y+(rau(x/74,y/60,S.s+31)-.5)*34+(rau(x/25,y/15,S.s+32)-.5)*12}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.max(2,Math.min(255,(c>>16&255)*f)))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
// Kieselkachel: jeder Stein mit eigener Helligkeit, Kante und Art. v Licht, a Art (0 bis 1)
function steine(n,m,s){var z=n/m|0,v=new Float32Array(n*n),a=new Float32Array(n*n);for(var y=0;y<n;y++)for(var x=0;x<n;x++){var J=Math.floor(y/m),I=Math.floor(x/m),d1=99,d2=99,ox=0,oy=0,k=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var p=(i+z)%z,q=(j+z)%z,u=x+.5-(i+.15+hs(p,q,s)*.7)*m,w=(y+.5-(j+.15+hs(p,q,s+1)*.7)*m)*1.3,g=.72+hs(p,q,s+2)*.62,d=Math.hypot(u,w)/g/m;if(d<d1){d2=d1;d1=d;ox=u;oy=w;k=q*z+p}else if(d<d2)d2=d}
  var r=d2-d1,o=y*n+x;a[o]=hs(k,3,s);v[o]=(hs(k,4,s)-.5)*.3-(ox*.4+oy*.8)/m*.34-(r<.1?.2:r<.2?.05:0)}return{n:n,v:v,a:a}}

// ── Himmel mit Regenwand, Kap und Meer ──
function himmel(b){var ab=b.zeit==='abend',ka=FA===FASS.kalt||b.schnee,r=(ab?'3a3448 644a5c a0605a d98a55 f6c07a':b.zeit==='nacht'?'222f42 324357 48596a 64747e 84939a':FA.himmel).split(' ').map(hex),x,y,s=S.s;
 for(y=0;y<HY;y++)for(x=0;x<B0;x++){var q=y/HY,w=rau(x/260+30,y/34,s+3)*.6+rau(x/80,y/16,s+4)*.28+rau(x/26,y/8,s+5)*.12,l1=rau(x/260+30,(y+7)/34,s+3)*.6+rau(x/80,(y+7)/16,s+4)*.28,v=.08+q*q*.8+(w-.5)*.75*(1-q*.6)+(l1-w)*.55;P(x,y,T(r,Math.min(.97,v),x,y))}
 // Regen steht schräg über dem Wasser, natürlich dort, wohin die Boote fuhren
 for(x=930;x<1290;x++)for(y=46;y<HY;y++){var u=x-(y-46)*.8,e=Math.min(1,Math.min(x-930,1290-x)/90)*Math.min(1,(y-46)/50);if(rau(x/9,y/200,s+8)<.7*e)ton(u,y,.93);if(rau(x/3,y/200,s+9)<.42*e)ton(u,y,.93)}
 // Kreidekaps links und rechts, davor eine Felsnadel mit Loch
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var l=Math.max(0,1-x/(430-i*170)),re=Math.max(0,1-(B0-x)/(620-i*230)),t=HY-(Math.pow(Math.max(l,re),.42)*(l>0||re>0?1:0))*(54+i*30)-(rau(x/40,i,s+7)-.5)*14*(l+re>0?1:0);if(l+re<=0)continue;for(var y=Math.max(0,t|0);y<HY+2;y++){var h=(y-t)/(HY-t+1),v=rau(x/7,y/40,s+i+20);P(x,y,y-t<4+v*5?(ka?E.schnee[3]:c):i?T(E.kreidefels,.62-h*.2+(v-.5)*.55,x,y):c);if(!i)if(v>.62)ton(x,y,1.1);else if(v<.36)ton(x,y,.9)}}});
 for(y=96;y<HY+3;y++)for(x=-26;x<34;x++){var br0=(y-90)/84*20+8;if(x<-br0*.8+(rau(y/7,1,s)-.5)*8||x>br0+(rau(y/7,2,s)-.5)*8)continue;if(Math.hypot((x-4)/8,(y-152)/15)<1)continue;P(520+x,y,T(E.kreidefels,.55-x/70+(rau((x+40)/5,y/14,s+9)-.5)*.5-(y>HY-6?.3:0),x+90,y))}}
// Farbe des Wassers: Dünung in Perspektive, zum Strand hin Brecher und Schaumränder
function wt(x,y,na,a,eis){var w=Math.log(Math.max(0,Math.min(y,500)-HY)/15+1)+Math.max(0,y-500)*.0035,f=w*6.2+rau(x/210,w*1.2,S.s+41)*1.5+rau(x/60,w*2.6,S.s+42)*.34,n=Math.floor(f),p=f-n,g=rau(x/(26+Math.min(w,3.2)*22)+n*7,n,S.s+43),q=na+(a-.5)*22,r=q<9?FA.seicht:q<30?FA.halb:q<64?FA.flach:FA.tief,v=q<64?.5:.56-w*.03;
 if(q>=16){v+=p<.16?.16:p<.46?-.2+(p-.16)*.3:-.1+(p-.46)*.34;v+=(rau(x/22,y/3,S.s+44)-.5)*.2;if(p<.05+Math.min(w,3)*.035+a*.05&&g>.66-Math.min(.12,w*.04)){r=E.gischt;v=.5+a*.4}else if(p>.86&&g>.66)v+=.12}else v+=(rau(x/50,y/4,S.s+45)-.5)*.3;
 // Schaumränder: die letzte Welle ganz vorn, dahinter Spitzen
 var k=(na+(rau(x/33,y/20,S.s+46)-.5)*26);if(na<4+a*4){r=E.gischt;v=.45+a*.6}else if(k>22&&k<33&&a>.34||k>52&&k<59&&a>.46){r=E.gischt;v=.3+a*.5}else if(k>33&&k<40&&a>.62){r=E.gischt;v=.2}
 if(eis&&rau(x/(22+w*16),w*8,S.s+47)>.64){r=E.schnee;v=.5+(rau(x/9,y/4,S.s)-.5)*.5;if(rau(x/(22+w*16),w*8-.35,S.s+47)<=.64)v+=.3;else if(rau(x/(22+w*16),w*8+.35,S.s+47)<=.64)v-=.4}return T(r,v,x,y)}
function see(b){for(var y=HY;y<Y0;y++)for(var x=0;x<B0;x++){var c=wt(x,y,Math.max(70,ufer(x)-y+20),hs(x>>2,y>>1,6),b.schnee);P(x,y,y<HY+2?FA.tief[1+(hs(x>>3,y,3)*2|0)]:c)}
 for(x=0;x<B0;x++)for(y=Math.floor(ufer(x))-30;y<Y0;y++)if(tiefe(x,y)<0)P(x,y,T(FA.sand,.5,x,y))}

// ── Boden ──
var MAT;
function boden(b){var GR=8,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,W=[[470,470],[540,760],[610,1060],[800,1060],[1000,1190]],wi=S.L[1];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 var W2=[[1400,384],[1330,600],[1110,900],[900,1080]],W3=[[1660,390],[1560,640],[1300,1010],[1040,1150]];
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=Math.max(52-strecke(W,x,y,1.2),30-strecke(W2,x,y,1.2),30-strecke(W3,x,y,1.2),118-Math.hypot((x-wi.x-130)*.55,(y-wi.y)*1.4))+rau(x/70,y/60,s+1)*32-4;if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);
  var ra=Math.min(x<900?x+60:x,B0-x)/330,ru=(Z0-y)/210,td=tiefe(x,y),ab=y-ufer(x);fe[7][o]=Math.max(-90,td);
  fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.4*(ab>150?1:.2)+Math.max(0,1-ru)*.3-.03; // Strandhafer
  fe[2][o]=rau(x/230,y/76,s+5)*.62+rau(x/60,y/26,s+6)*.24+.2*Math.max(0,1-Math.hypot((x-1040)/760,(y-830)/300))+(ab>10&&ab<190&&x<1200?.16:0); // Sand; in der Mitte mehr, dort wird gekämpft
  fe[3][o]=ab; // Abstand zur See
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.14+(rau(x/90,y/60,s+10)-.5)*.1;
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),KS=steine(300,10,4),KG=steine(300,20,8),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)});MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,o4=(y%300)*300;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,ks=KS.v[o4+x%300],ka=KS.a[o4+x%300],kg=KG.a[o4+x%300],di=(.6-z[2]-fr*.05)*4.2,m,v,r=FA.sand,na=Math.max(z[5]>-59?z[5]+(a2-.5)*30:-99,z[7])+fr*8;
   if(na>0){MAT[o]=5;Z[o]=wt(x,y,na,a2,schnee);continue}
   if(z[0]+fr*24>0){m=1;v=.44+l1*.26+l2*.36+(a3-.5)*.08} // festgetreten
   else if(z[1]+fr*.2>.84){m=2;r=FA.gras;v=.46+l3*.4+l2*.2+(a1-.5)*.2}
   else if(ka>di&&kg>di*.5-.12){m=4;v=.62+l1*.16+l2*.3+(a3-.5)*.07+Math.sin((y*1.1+x*.1)*.42+a2*4+z[4]*40)*.035} // Sand mit Windrippeln
   else{m=3;if(kg<=di*.5-.12){ks=KG.v[o4+x%300];ka=kg*3%1}r=ka*7%1<.4?FA.bunt:ka*7%1<.62?FA.sand:FA.kies;v=.56+ks*.86+(ka*5%1>.93?.2:0)} // Kies
   if(schnee&&na<-40&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   // nasser Streifen: dunkel, mit Glanz auf den Kanten; Salzrand, wo das Wasser stand
   if(m!==6&&z[3]<300&&na>-34)v-=na>-20?.2-(l2+l1>.14?.28:0):.12;var sr=z[3]+fr*14;if(m!==6&&(sr>74&&sr<78||sr>150&&sr<153)&&a3>.35)v+=.2;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m&&n!==5){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===4)v+=.05;else if(n===4)v-=.06}}
   v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<Y0+2?9:MAT[y*B0+x]}
// Schleifrinne eines Kiels: links Schatten, rechts aufgeworfen, daneben zwei schwache Spuren der Kufen
function rinne(ax,ay,bx,by,k,st){for(var y=Math.min(ay,by)|0,e=Math.max(ay,by);y<e;y++){var t=(y-ay)/(by-ay),x=ax+(bx-ax)*t+Math.sin(t*5+k)*7*(st||1)|0;[-30,0,30].forEach(function(o){var w=o?3:7;if(rau(y/(o?16:40),o+90,k)<(o?.36:.12))return;for(var j=-w;j<=w+2;j++)if(mat(x+o+j,y)<5)ton(x+o+j,y,(j<-w*.4?.84:j<w*.4?.66:j<w?.86:1.14)+(hs(j+9,y>>1,k)-.5)*.1)})}}
// Seil auf dem Strand; ende: 1 ausgefranst
function leine(P0,ende,k){var i,n,p,q,x,y,o=0;for(i=1;i<P0.length;i++){p=P0[i-1];q=P0[i];n=Math.hypot(q[0]-p[0],q[1]-p[1]);for(var t=0;t<n;t+=.6){x=p[0]+(q[0]-p[0])*t/n+Math.sin((o+t)/31+k)*5;y=p[1]+(q[1]-p[1])*t/n+Math.sin((o+t)/23+k*2)*3;if(mat(x,y)>6||mat(x,y)===5)continue;ton(x+3,y+3,.66);ton(x+2,y+3,.7);var f=((o+t)/3.2|0)%2;P(x,y,C.seil[f?4:2]);P(x+1,y,C.seil[f?5:3]);P(x,y+1,C.seil[f?3:1]);P(x+1,y+1,C.seil[f?2:1])}o+=n}
 if(ende){x+=1;for(i=0;i<7;i++)for(t=0;t<13;t++){var a=-1.9+i*.32;P(x+Math.cos(a)*t,y+Math.sin(a)*t+t*t*.03,C.seil[3+(i&1)*2])}}}
// Tangbüschel: Bänder, unten dunkel, oben glänzend, dazwischen Blasen
function tang(x,y,g,k){for(var i=0;i<7*g;i++){var a=(hs(i,k,1)-.5)*2.6+(hs(i,k,2)<.5?0:Math.PI),l=(7+hs(i,k,3)*15)*g,X=x+(hs(i,k,4)-.5)*14*g,Y=y+(hs(i,k,5)-.5)*6*g,c=2+(hs(i,k,6)*4|0);for(var t=0;t<l;t+=.8){var u=X+Math.cos(a)*t,v=Y+Math.sin(a+Math.sin(t/5+i)*.7)*t*.42;if(mat(u,v)===5)continue;ton(u+1,v+2,.7);P(u,v,E.tang[c]);P(u+1,v,E.tang[c]);P(u,v+1,E.tang[c-2])}if(i%3===0){P(u,v,E.tang[6]);P(u+1,v,E.tang[5])}}}
var BUCH={L:['1....','1....','1....','1....','1....','1....','11111'],A:['..1..','.1.1.','1...1','1...1','11111','1...1','1...1'],N:['1...1','11..1','11..1','1.1.1','1..11','1..11','1...1'],D:['1111.','1...1','1...1','1...1','1...1','1...1','1111.']};
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,n,p,q,s=S.s,a,bo=S.L[0],wi=S.L[1];
 // Fünf Rinnen hinaus. Eine zurück, nicht ganz so gerade
 PLATZ.forEach(function(p,i){rinne(p[1]-6,p[2]+14,p[1]-46-i*4,ufer(p[1]-50)-6,i)});rinne(bo.x+8,bo.y+6,bo.x-26,ufer(bo.x-30)-6,8);rinne(bo.x+56,ufer(bo.x+60)-4,bo.x+20,bo.y+6,11,2.4);
 // Tangränder: frisch an der Wasserlinie, alt weiter oben, und eine Sturmmarke, die niemand gern anschaut
 [[34,1,46],[92,.8,70],[214,1.15,120]].forEach(function(d,k){for(x=-10;x<B0;x+=7+z()*9){y=ufer(x)+d[0]+(rau(x/70,k,s+60)-.5)*d[2]*.6;if(rau(x/90,k+4,s+61)<.4||y<394&&x>1120||mat(x,y)>4)continue;tang(x,y+(z()-.5)*10,d[1]*(.5+z()*.8),x|0);if(z()<.12)kiesel(x+9,y+3,2+z()*2,C.knochen,x|0);if(z()<.1)for(j=0;j<16+z()*20;j++){P(x+j,y+5-j*.3,C.grau[6]);P(x+j,y+6-j*.3,C.grau[4]);ton(x+j,y+8-j*.3,.7)}}});
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(mat(x,y)!==5&&rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.76:i<2?.84:1.09)}
 // Priele: was die Flut vergaß
 S.PF=[[1130,950,62,18],[520,800,52,15],[1590,1206,70,19],[1500,664,50,14],[1840,790,50,15],[1090,1310,80,19],[220,1236,60,17]];S.PF.forEach(function(p,k){if(mat(p[0],p[1])===5||hs(k,s,42)<.2)return;oval(p[0],p[1],p[2]*1.3,p[3]*1.45,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.45)+(rau(x/17,y/9,k+30)-.5)*.62;if(r<.94){P(x,y,r>.86&&v<0?FA.sand[0]:b.schnee?T(E.schnee,.3+(rau(x/20,y/4,k)-.5)*.5,x,y):T(r<.4?FA.halb:FA.seicht,.62+(y-p[1])/p[3]*.16+(rau(x/30,y/3,33)-.5)*.6,x,y));MAT[y*B0+x]=5}else if(r<1.22&&mat(x,y)!==5)ton(x,y,v>0&&r<1?1.12:.78)})});
 // LAND, aus weißen Steinen, für den Fall, dass vom Wasser aus jemand fragt
 'LAND'.split('').forEach(function(c,i){BUCH[c].forEach(function(r,j){for(var e=0;e<5;e++)if(r[e]==='1'&&!(i===1&&j===2&&e===4)){x=1196+i*108+e*17+(hs(e,j,i)-.5)*5;y=716+j*14+(hs(j,e,i)-.5)*4;if(mat(x,y)<5)kiesel(x,y,7+hs(e,j,i+5)*2,b.schnee?C.stein:E.kreide.concat(E.gischt[3]),i*50+j*7+e)}})});
 // Fünf Seile von der Winde
 var wx=wi.x+6,wy=wi.y-14;leine([[wx-30,wy],[470,860],[bo.x+30,bo.y+22]],0,1);PLATZ.forEach(function(p,i){leine([[wx-16+i*14,wy-4],[wx+26+i*66,wy-150-i*8],[p[1]-16+i*10,p[2]+72+hs(i,s,4)*36]],1,i+2)});
 // Splitter, einzelne Steine, Muscheln
 for(i=0;i<7000;i++){x=z()*B0;y=330+z()*1110;m=mat(x,y);if(m>4||m===3&&i%5||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.13);ton(x+1,y,1.08);ton(x+1,y+1,.82)}else{ton(x,y,.8);ton(x+1,y,.87)}}
 for(i=0;i<520;i++){x=z()*B0;y=390+z()*1040;m=mat(x,y);if(m>4||m===3&&i%3)continue;kiesel(x,y,1.8+z()*3.6,i%9===0?C.knochen:i%5?FA.kies:FA.bunt,i)}
 // Tritte: alle hinaus. Zurück ein einziges Paar, weit auseinander, also im Laufen
 for(i=0;i<9;i++){var A=[[640,640],[700,650],[815,640],[985,630],[1140,620],[1330,990],[1450,470],[900,1090],[1700,820]][i],B=[[580,470],[640,468],[760,462],[930,450],[1080,430],[1110,980],[1300,650],[700,1100],[1560,520]][i],l=Math.hypot(B[0]-A[0],B[1]-A[1])/24;for(j=1;j<l;j++){t=j/l;tritt(A[0]+(B[0]-A[0])*t+(j&1?7:-7),A[1]+(B[1]-A[1])*t)}}
 for(j=0;j<9;j++)tritt(bo.x+92+j*46,bo.y-96+j*j*6+(j&1?10:-8));
 function tritt(x,y){if(mat(x,y)>4)return;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.7:.84)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}
 // Strandhafer, alles nach rechts geweht
 for(i=0;i<5200;i++){x=z()*B0;y=400+z()*1036;m=mat(x,y);if(m!==2&&(m>1||i%70))continue;n=3+z()*3|0;var h=7+z()*12;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+a*a/h*.55,y-a+a*a/h*.12,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||H.FASSUNG[S.fn].stein;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function flaeche(P,f){var y0=1e9,y1=-1e9;P.forEach(function(p){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});for(var y=Math.floor(y0);y<=y1;y++){var X=[];for(var i=0;i<P.length;i++){var a=P[i],c=P[(i+1)%P.length];if(a[1]<=y+.5!==c[1]<=y+.5)X.push(a[0]+(y+.5-a[1])/(c[1]-a[1])*(c[0]-a[0]))}X.sort(function(p,q){return p-q});for(i=0;i+1<X.length;i+=2)for(var x=Math.round(X[i]);x<X[i+1];x++){var k=f(x,y);if(k)H.punkt(x,y,k)}}}
function eimer(x,y,g,inhalt){var h=20*g;for(var j=0;j<h;j++)for(var w=(8+j*.13)*g,i=-w;i<w;i++)H.punkt(x+i,y-j,T(j%(14*g|0)<3?H.C.eisen:H.C.holz,.62-i/w*.24-((i+40|0)%5===0?.14:0),i+40,j));for(j=-3;j<=3;j++)for(i=-10*g;i<10*g;i++)if(i*i/(100*g*g)+j*j/10<1)H.punkt(x+i,y-h+j,T(inhalt||E.dunkel,inhalt?.5-j*.06:.2,i+40,j+9));for(var a=0;a<3.1;a+=.07)H.punkt(x-Math.cos(a)*11*g,y-h-Math.sin(a)*8*g,H.C.eisen[5])}
function fisch(x,y,l,h,w,k,r){r=r||E.silber;if(l<0){l=-l;w+=Math.PI}var c=Math.cos(w),s=Math.sin(w),o=c<-.01?-1:1;for(var a=0;a<=l;a+=.6){var q=a/l,m=q<.8?h/2*Math.pow(Math.sin(Math.PI*Math.min(1,(q+.05)/.9)),.7):h/2*(.3+(q-.8)*3.4);for(var e=-m;e<=m;e+=.6){if(q>.9&&Math.abs(e)<(q-.9)*h*2.6)continue;var u=e*o/m,v=.5+u*.34+(rau(a/2.4+k,e/2+60,k+9)-.5)*.3;if(q>.8)v=.36+(a*1.4+e&1)*.12;else if(Math.abs(q-.2)<.5/l+.012)v-=.22;H.punkt(x+a*c-e*s,y+a*s+e*c,T(r,v,x+a*c+200,y+a*s+e+300))}}
 if(r===E.stock){for(a=l*.06;a<l*.7;a+=.7)H.kasten(x+a*c,y+a*s,Math.sin(a/l*4)>.45?3:2,1,r[0]);return}a=l*.1;var ex=x+a*c+h*.1*s*o,ey=y+a*s-h*.1*c*o;if(h>7){H.kasten(ex-1,ey-1,3,3,E.kreide[3]);H.punkt(ex,ey,E.dunkel[0])}else H.punkt(ex,ey,h>4?E.dunkel[0]:r[1])}
function graete(x,y,l,h,w){var c=Math.cos(w),s=Math.sin(w),K=H.C.knochen;br(x+l*.14*c,y+l*.14*s,x+l*c,y+l*s,2,K,.8,1);for(var i=0;i<7;i++){var a=l*(.26+i*.09),m=h*.5*(1-i*.1);br(x+a*c-m*s,y+a*s+m*c,x+a*c+m*s,y+a*s-m*c,1.4,K,.74,i)}H.klumpen(x+l*.08*c,y+l*.08*s,h*.38,h*.34,K,{v:.7,rau:.05});H.kasten(x+l*.06*c-1,y+l*.06*s-2,2,2,E.dunkel[1]);br(x+l*c-h*.36*s,y+l*s+h*.36*c,x+l*c+h*.36*s,y+l*s-h*.36*c,2,K,.7,9)}
function netz(P,m,sx,loch){flaeche(P,function(x,y){if(loch&&loch(x,y))return 0;var u=x+(sx?sx(x,y):0),a=((u+y*1.1+900)%m+m)%m,c=((u-y*1.1+900)%m+m)%m;return a<1.1||c<1.1?T(E.netz,a<1.1&&c<1.1?.95:.55+(hs(x>>2,y>>2,4)-.5)*.3,x+300,y+300):0})}
function tonne(x,y,b,h,k){for(var j=0;j<h;j++){var w=b/2*(.84+.16*Math.sin(j/h*3.14));for(var i=-w;i<w;i++)H.punkt(x+i,y-j+Math.sqrt(1-i*i/w/w)*4-3,T(j%(h*.6|0)>h*.12&&j%(h*.6|0)<h*.24?H.C.eisen:H.C.holz,.62-i/w*.26-((i+60|0)%7===0?.15:0),x+i+90,j))}for(j=-4;j<=4;j++)for(i=-b*.42;i<b*.42;i++){var q=i*i/(b*b*.176)+j*j/20;if(q<1)H.punkt(x+i,y-h-2+j,q>.72?H.C.holz[j<0?4:7]:E.dunkel[1+(j+4>>2)])}}
function schuh(x,y,k){H.klumpen(x,y-8,6,11,H.C.leder,{v:.7,rau:.04,k:k});H.klumpen(x,y-4,4.4,4.4,H.C.leder,{v:.5,rau:0});br(x-4,y-13,x+4,y-9,2,H.C.leder,.2,1)}
function stein(x,y,rx,ry,k,v,r){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+300,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(r||H.FASSUNG[S.fn].stein,l,x+X+300,y+Y+400))}}
function korb(x,y,b,h,k){for(var j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(var i=-w;i<w;i++){var v=.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0);H.punkt(x+i,y-h+j,T(E.korb,v,i+80,j))}}for(j=-3;j<=2;j++)for(i=-b/2+3;i<b/2-3;i++)if(Math.pow(i/(b/2-3),2)+j*j/10<1)H.punkt(x+i,y-h+j,E.dunkel[1+(j+3>>2)])}
function rippe(ax,ay,bx,by,bauch,d,v){for(var i=0;i<=60;i++){var t=i/60;H.klumpen(ax+(bx-ax)*t+Math.sin(t*Math.PI*.86)*bauch,ay+(by-ay)*t,d*(1-t*.45),d*(1-t*.45),H.C.knochen,{v:v-(t>.9?-.1:0),rau:.04,k:i>>3})}}
function wirbel(x,y,g,k){br(x-16*g,y-3*g,x-31*g,y-10*g,7*g,H.C.knochen,.66,k,{rund:1});br(x+16*g,y-3*g,x+31*g,y-10*g,7*g,H.C.knochen,.54,k+1,{rund:1});H.klumpen(x,y,19*g,12*g,H.C.knochen,{v:.6,rau:.08,k:k});H.klumpen(x,y-3*g,14*g,7*g,H.C.knochen,{v:.74,rau:.06,k:k+1});for(var a=0;a<TAU;a+=.1)H.dunkel(x+Math.cos(a)*9*g,y-3*g+Math.sin(a)*4*g,.82)}
// Kleidung am Haken: Tunika, schlaff, Falten nach unten
function kleid(x,y,r,k,l){flaeche([[x-7,y],[x+7,y],[x+20,y+12],[x+25,y+34],[x+16,y+36],[x+14,y+24],[x+16,y+l],[x-15,y+l+3],[x-13,y+24],[x-17,y+37],[x-25,y+33],[x-19,y+11]],function(X,Y){var q=(X-x)/20;return T(r,.62-q*.24-(Y-y)/l*.12+(rau((X+300)/3.4,(Y+300)/26,k)-.5)*.62-(Y>y+l-5?.14:0)+(Y>y+l-9&&Y<y+l-6?.3:0),X+300,Y+300)});H.kasten(x-4,y,8,4,E.dunkel[1])}

// ── Große Dinge ──
var DING={
 // Leuchtturm auf der Klippe. Nachts geschlossen; daneben liegen die Folgen
 turm:function(d){var x,y,i;for(x=-120;x<=120;x++)for(y=-4;y<20;y++)if(Math.abs(x)/120+Math.abs(y-6)/16<1+(hs(x>>3,y>>1,3)-.5)*.5&&hs(x>>2,y>>1,4)>.3)H.punkt(x,y,E.gischt[hs(x>>1,y,5)*3|0]);
  fels(-46,-8,42,24,d.k,.42,E.kreidefels);fels(48,-4,36,18,d.k+1,.4,E.kreidefels);fels(0,-14,62,34,d.k+2,.5,E.kreidefels);
  for(y=-176;y<-26;y++){var w=17+(y+176)*.075;for(x=-w;x<w;x++){var c=(y+176)/30|0;H.punkt(x,y,T(c%2?C.rot:E.kreidefels,.62-x/w*.28+(rau((x+40)/6,(y+200)/9,d.k)-.5)*.34-((y+176)%30<2?.2:0)-((x+40+(c&1)*7|0)%14===0?.1:0),x+90,y+300))}}
  H.kasten(-26,-181,52,6,C.stein[3]);H.kasten(-26,-182,52,2,C.stein[6]);for(i=0;i<6;i++)H.kasten(-24+i*9.4,-191,2,10,C.eisen[3]);H.kasten(-25,-192,50,2,C.eisen[4]);
  H.kasten(-13,-206,26,25,E.dunkel[1]);[-13,-1,11].forEach(function(e){H.kasten(e,-206,2,25,C.eisen[4])});br(-15,-184,15,-203,4,C.bleich,.6,1);br(-15,-203,15,-184,4,C.bleich,.66,2);H.dach(0,-222,42,17,C.schindel,d.k,{oben:8,lage:6});
  H.kasten(-6,-52,12,24,E.dunkel[1]);H.kasten(-3,-116,6,12,E.dunkel[1]);H.kasten(-3,-150,6,10,E.dunkel[1]);H.schild(4,-92,126,30,[[H.t('turm1'),1],[H.t('turm2'),1]],{k:d.k%30,r:C.bleich,schief:.03});
  br(-92,10,-118,-52,5,C.holz,.5,3,{rund:1,zack:5});br(-126,-34,-92,-42,3,C.holz,.5,4);flaeche([[-114,-36],[-96,-40],[-98,-12],[-104,-22],[-110,-10]],function(x,y){return T(C.knochen,.5+(rau((x+190)/4,(y+90)/7,3)-.5)*.5,x+190,y+90)});br(74,6,112,-12,9,C.rot,.4,5,{zack:9});br(80,12,120,2,8,C.holz,.4,6,{zack:9})},
 // Mole: Pflaster in Perspektive, Seitenwand im Wasser. Fünf Laternen, vier brennen noch
 mole:function(d){var A=[-272,-34],Bn=[-112,38],Cn=[216,-184],D=[182,-192],t,u,x,y,i;function an(t,u){var g=t*1.0;return[(A[0]+(D[0]-A[0])*g)*(1-u)+(Bn[0]+(Cn[0]-Bn[0])*g)*u,(A[1]+(D[1]-A[1])*g)*(1-u)+(Bn[1]+(Cn[1]-Bn[1])*g)*u]}
  function tl(t){return Math.log(1/(1-t*.8))*9}
  for(t=0;t<=1;t+=.0011){var p=an(t,1),h=42-28*t,s=tl(t);for(y=0;y<h;y++){var l=y/h*3|0,q=(s*1.3+(l&1)*.5)%1,v=.36+(hs(s*1.3+(l&1)*.5|0,l,d.k)-.5)*.26-(q<.07||y/h*3%1<.12?.18:0)+(rau(p[0]/5+90,(p[1]+y)/4+90,4)-.5)*.2;H.punkt(p[0],p[1]+y,T(y>h*.7?E.tang:C.stein,y>h*.7?.46+(rau(p[0]/4+90,y/3,6)-.5)*.6:v,p[0]+400,p[1]+y+300))}
   for(y=-3;y<5;y++)if(rau(p[0]/9+90,y/2+9,7)>.42)H.punkt(p[0],p[1]+h+y,E.gischt[1+(hs(p[0]>>1,y,8)*3|0)])}
  for(t=0;t<=1;t+=.0013)for(u=0;u<=1;u+=.0052){p=an(t,u);s=tl(t);i=u*4|0;q=(s+(i&1)*.5)%1;v=.62+(hs(s+(i&1)*.5|0,i,d.k+1)-.5)*.24-(q<.06||u*4%1<.07?.2:0)+(rau(p[0]/6+90,p[1]/4+90,5)-.5)*.2-(u>.97?-.14:0);H.punkt(p[0],p[1],T(C.stein,v,p[0]+400,p[1]+300))}
  for(i=0;i<5;i++){t=.3+i*.165;p=an(t,.86);var g=1-t*.42;br(p[0],p[1]+2,p[0],p[1]-34*g,5*g,C.eisen,.5,i,{rund:1});if(g>.6)laterne(p[0],p[1]-44*g,i!==4);H.dunkel(p[0]+3,p[1]+3,.6)}
  p=an(.3,.62);balken(p[0]-34,p[1]+6,p[0]-34,p[1]-50,8,.5,3);balken(p[0]+40,p[1]+8,p[0]+40,p[1]-50,8,.44,4);H.schild(p[0]+4,p[1]-66,132,32,[[H.t('mole1'),1],[H.t('mole2'),1]],{k:d.k%30,r:C.bleich,schief:.02});
  for(i=0;i<9;i++){u=i/8;fels(A[0]+(Bn[0]-A[0])*u+6,A[1]+(Bn[1]-A[1])*u+10+(i&1)*8,16+hs(i,1,d.k)*10,12+hs(i,2,d.k)*6,d.k+i+40,.5,C.stein)}
  flaeche([[p[0]-42,p[1]-28],[p[0]-28,p[1]-30],[p[0]-30,p[1]-10],[p[0]-37,p[1]-16],[p[0]-41,p[1]-8]],function(x,y){return T(C.knochen,.74+(rau((x+300)/4,(y+90)/6,2)-.5)*.4,x+400,y+90)})},
 // Fünf Haken, vier Garnituren trockene Sachen
 haken:function(d){var i,x,y,f=H.FASSUNG[S.fn],N=['hope','faith','luck','trust','doubt'],K=[E.tuchrot,E.tuchblau,E.oel,E.tuchgruen];
  for(i=0;i<21;i++)br(-150+i*15,4,-150+i*15,-160,16,f.brett,.34+hs(i,2,d.k)*.14,d.k+i,{zack:3});br(-158,-124,158,-125,11,f.holz,.62,d.k+30,{nagel:[20,150,290]});br(-158,-8,158,-7,10,f.holz,.5,d.k+31);balken(-160,6,-160,-172,12,.56,d.k+32);balken(160,6,160,-172,12,.44,d.k+33);
  N.forEach(function(n,i){var X=-122+i*61;br(X-22,-141,X+22,-140+(i%2),13,C.bleich,.74,i+3,{zack:2});H.wort(H.t(n),X,-147,1,C.holz[0]);H.kasten(X-1,-126,3,8,C.eisen[6]);H.kasten(X-5,-119,6,3,C.eisen[5]);H.kasten(X-6,-122,2,4,C.eisen[6]);
   if(i<4){kleid(X,-115,K[i],d.k+i,62+i*3);br(X-14,-85+i,X+14,-85+i,4,C.leder,.4,i);H.klumpen(X+(i%2?3:-3),-121,14,5,i===2?C.stroh:C.leder,{v:.6,rau:.04,k:i});H.klumpen(X+(i%2?3:-3),-126,8,6,i===2?C.stroh:C.leder,{v:.68,rau:.04,k:i});schuh(X-7,2,i);schuh(X+7,3,i+4);for(var a=0;a<7;a++)br(X-7+(i%2)*14+(a-3)*.8,-6,X-7+(i%2)*14+(a-3)*3,-17-hs(a,i,3)*6,1.4,FA.gras,.6,a)}
   // Haken fünf: heller Fleck, wo die Sachen hingen
   else{for(y=-112;y<-48;y++)for(x=-15;x<16;x++)if(Math.abs(x)<9+Math.min(7,(y+112)*.7))H.dunkel(X+x,y,1.24);H.schild(X,-44,58,28,[[H.t('pub1'),1],[H.t('pub2'),1]],{k:4,r:C.bleich,schief:-.05})}});
  // Spinnweben zwischen den Ärmeln; sie sind länger da als die Trauer
  [[-92,-108,17],[30,-104,15]].forEach(function(p){for(i=0;i<6;i++){var a=.5+i*.42;for(y=0;y<p[2];y+=.8)H.punkt(p[0]+Math.cos(a)*y,p[1]+Math.sin(a)*y,E.kreide[2])}for(i=5;i<p[2];i+=4)for(a=.5;a<2.6;a+=.06)H.punkt(p[0]+Math.cos(a)*i,p[1]+Math.sin(a)*i,E.kreide[1])});
  H.dach(0,-206,352,54,f.dach,d.k,{oben:300,lage:12});H.schild(-6,-254,234,54,[[H.t('schild'),3]],{k:d.k%50,r:C.bleich,schief:-.025});for(i=0;i<900;i++){x=-116+hs(i,1,9)*230;y=-250+hs(i,2,9)*50;if(rau((x+200)/16,(y+300)/9,5)>.52)H.dunkel(x,y,1.3)}
  H.kasten(-176,-150,16,3,C.eisen[4]);laterne(-174,-140,1)},
 // Trankocherei unter Walrippen: zwei Kessel, zwei Feuer (die Flammen bewegt leben)
 kocher:function(d){var i,j,x,y,f=H.FASSUNG[S.fn];for(y=-250;y<-150;y++)H.kasten(74,y,20,1,f.stein[y%9===0?1:y%9<3?6:5]);H.kasten(70,-254,28,6,f.stein[7]);
  for(x=-104;x<=104;x++)for(y=-158;y<-70;y++)H.punkt(x,y,T(E.dunkel,.12+(y+158)/200+(rau((x+200)/9,(y+300)/9,5)-.5)*.3,x+200,y+300));for(i=0;i<4;i++)fisch(-84+i*14,-150,24,8,Math.PI/2,i,E.stock);br(20,-128,92,-128,5,C.holz,.5,2);for(i=0;i<5;i++){H.klumpen(30+i*13,-138,6,8,C.leder,{v:.6,rau:.03,k:i});H.kasten(28+i*13,-149,5,5,C.leder[5])}
  for(j=0;j<5;j++)for(i=0;i<9;i++)stein(-104+i*26+(j&1?-8:4),-7-j*14,13,7,i+j*9,.5-i*.018+(hs(i,j,d.k)-.5)*.16);[-50,50].forEach(function(e){for(y=-44;y<4;y++)for(x=-19;x<=19;x++)if(y>-25||x*x+(y+25)*(y+25)<361)H.punkt(e+x,y,T(y>-16?[E.dunkel[1],C.rot[2],C.rot[4],E.gelb[1],E.gelb[2]]:E.dunkel,.1+(y>-16?rau((x+40)/4,(y+90)/3,3)*.9:0),x+90,y+90));for(i=0;i<8;i++){var a=Math.PI+i/7*Math.PI;stein(e+Math.cos(a)*24,-25+Math.sin(a)*24,6,6,i+70,.64)}
   // Kessel, bis zum Rand voll Tran
   for(y=-104;y<-66;y++){var w=42*Math.sqrt(Math.max(0,1-Math.pow((y+104)/46,2.4)));for(x=-w;x<w;x++)H.punkt(e+x,y,T(C.eisen,.44-x/w*.26+(x<-w*.5&&x>-w*.7?.2:0)+(rau((x+90)/5,(y+200)/5,3)-.5)*.2,x+90,y+200))}for(y=-8;y<=8;y++)for(x=-44;x<=44;x++){var q=x*x/1936+y*y/64;if(q<1)H.punkt(e+x,-104+y,q>.8?C.eisen[y<0?3:6]:T(E.oel,.42+(rau((x+90)/9,(y+20)/2,e)-.5)*.7,x+90,y+90))}for(i=0;i<4;i++){br(e-26+i*16,-98,e-26+i*16,-88+hs(i,e,2)*14,4,E.oel,.6,i)}});
  br(-70,-108,-108,-150,5,C.holz,.6,3,{rund:1});br(-112,-168,112,-169,11,f.holz,.6,5,{rund:1});H.dach(0,-222,252,52,f.dach,d.k,{oben:176,lage:12});H.schild(0,-182,146,32,[[H.t('kocher1'),1],[H.t('kocher2'),1]],{k:d.k%30,r:C.bleich,schief:.02});rippe(-118,6,-62,-214,-26,10,.66);rippe(118,6,62,-214,26,10,.54);
  laterne(0,-34,1)},
 // Trockengestell: die oberste Reihe links klappert (leben)
 gestell:function(d){var i,j,x;[-140,0,140].forEach(function(e,i){balken(e+18,-6,e+2,-190,8,.34,d.k+i);balken(e-20,6,e+2,-196,10,.54,d.k+i+5)});for(j=0;j<3;j++)balken(-158,-182+j*56,158,-184+j*56+(j&1)*3,7,.6,d.k+j+9);
  for(j=0;j<3;j++)for(i=0;i<17;i++){x=-148+i*18.4;if(Math.abs(x-3)<9||!j&&i<8||j===2&&i>12)continue;if(j===1&&i===11){schuh(x,-94,3);H.kasten(x,-122,1,10,C.seil[4]);continue}H.kasten(x-3,-182+j*56,7,4,C.seil[4]);fisch(x-3,-134+j*56,46,11,-Math.PI/2+.04,i+j*20,E.stock);fisch(x+4,-136+j*56,43,11,-Math.PI/2-.05,i+j*20+50,E.stock)}
  H.schild(92,-60,136,18,[[H.t('gestell'),1]],{k:d.k%30,r:C.bleich,schief:.03})},
 // Doubt: als Einzige zurück. Geklinkert, geflickt, aufgebockt
 boot:function(d){var x,y,i;for(i=-1;i<2;i+=2){balken(i*70-16,4,i*62,-26,9,.4,i+3);balken(i*70+16,5,i*62,-26,9,.36,i+6);br(i*66-26,-7,i*66+26,-7,8,H.FASSUNG[S.fn].brett,.6,i+9,{zack:3})}
  br(4,-40,0,-226,8,C.holz,.6,4,{rund:1});br(-74,-196,78,-206,6,C.holz,.56,5,{rund:1});H.seil(0,-222,-138,-92,4,2);H.seil(0,-222,132,-74,4,2);
  // halb gerefftes Segel, dreimal geflickt
  flaeche([[-70,-196],[74,-204],[68,-170],[76,-138],[40,-124],[30,-146],[-10,-134],[-26,-118],[-68,-126],[-62,-164]],function(x,y){return T(C.knochen,.62+Math.sin(x/9+y/14)*.1+(rau((x+200)/5,(y+300)/18,d.k)-.5)*.4-((x+200)%46<1.2?.2:0),x+200,y+300)});br(20,-184,42,-184,18,E.tuchrot,.5,3);br(-50,-176,-34,-176,14,E.tuchblau,.6,4);for(i=0;i<5;i++)H.kasten(18+i*5,-194,2,3,E.kreide[3]);
  for(x=-140;x<=134;x++){var q=x/(x<0?140:134),o=-54-(x<0?44:26)*Math.pow(Math.abs(q),2.5),u=-20-(x<0?40:24)*Math.pow(Math.abs(q),4),j;for(y=o-6;y<o+2;y++)if(Math.abs(q)<.95)H.punkt(x,y,E.dunkel[y<o-2?3:1]);for(y=o;y<u;y++){var t=(y-o)/(u-o),n=t*5,p=n%1;H.punkt(x,y,T(n<1?C.bleich:n<2?E.tuchblau:C.rinde,.62-t*.26-q*.12+(p<.16?.16:p>.84?-.22:0)+(rau((x+300)/18,(n|0)*4+p*2+9,d.k)-.5)*.34,x+300,y+200))}H.punkt(x,o,C.holz[7]);H.punkt(x,o+1,C.holz[5])}
  br(-141,-60,-150,-124,8,C.holz,.64,7,{rund:1});H.klumpen(-152,-126,8,7,C.holz,{v:.7,rau:.04});br(134,-46,140,-94,7,C.holz,.5,8,{rund:1});br(120,-88,146,-30,9,C.bleich,.5,9,{zack:3});
  // Auge am Bug, schaut lieber weg
  H.klumpen(-108,-65,9,6,E.kreide,{v:.8,rau:0});H.klumpen(-104,-65,3.4,4,E.dunkel,{v:.2,rau:0});br(-118,-73,-99,-75,3,E.dunkel,.4,1);
  br(-6,-32,22,-34,15,C.holz,.72,11,{zack:3,nagel:[3,23]});br(-2,-24,16,-42,9,C.bleich,.7,12,{zack:3,nagel:[3,20]});for(i=0;i<26;i++)H.klumpen(-80+hs(i,1,5)*170,-23-hs(i,2,5)*6,1.6,1.6,C.knochen,{v:.6,rau:0,k:i});H.schild(-58,-57,58,16,[[H.t('doubt'),1]],{k:3,r:C.bleich});H.schild(76,-34,116,30,[[H.t('boot1'),1],[H.t('boot2'),1]],{k:d.k%30,schief:-.03});},
 // Winde: fünf Seile gehen hinaus
 winde:function(d){var i,x,y;br(-78,2,78,0,11,H.FASSUNG[S.fn].holz,.4,d.k,{zack:3});[-62,62].forEach(function(e,i){balken(e-18,4,e,-72,11,.5-i*.08,d.k+i);balken(e+20,5,e,-72,11,.42-i*.06,d.k+i+4)});
  for(x=-60;x<60;x++)for(y=-17;y<=17;y++){var se=x>-44&&x<44,r=se?17:11;if(Math.abs(y)>r)continue;H.punkt(x,-56+y,T(se?C.seil:C.holz,.6-y/r*.36+(se?((x*1.0+y*.25+90)%5<1.4?-.22:.05):(rau((x+90)/12,(y+90)/2,3)-.5)*.3)-(se&&(x+45)%18<1.5?.2:0),x+90,y+90))}
  [[-74,-1],[74,1]].forEach(function(e){for(i=0;i<4;i++){var a=i*Math.PI/4+.3;br(e[0]-Math.cos(a)*34,-56-Math.sin(a)*34,e[0]+Math.cos(a)*34,-56+Math.sin(a)*34,5,C.holz,.64,i,{rund:1})}H.klumpen(e[0],-56,8,8,C.eisen,{v:.6,rau:0})});
  for(i=0;i<5;i++)H.seil(-32+i*16,-42,-30+i*15,2,-3+i,3);H.schild(0,-116,150,32,[[H.t('winde1'),1],[H.t('winde2'),1]],{k:d.k%30,r:C.bleich,schief:-.02});balken(-60,-66,-60,-104,6,.5,31);balken(60,-66,60,-104,6,.44,32);
  balken(108,4,108,-104,8,.5,d.k+12);br(108,-100,90,-102,5,C.holz,.6,2,{rund:1});laterne(90,-93,1)},
 // Nebelhorn auf Rädern, eine Nummer zu groß
 horn:function(d){var i,x,y,t;for(i=0;i<2;i++)br(-34+i*8,-22,84+i*6,-4,8,C.holz,.5-i*.06,i+2);
  for(t=0;t<=1;t+=.0035){var X=78-150*t,Y=-46-52*t-14*Math.sin(t*3),r=5+t*t*36,b=t>.93||t>.42&&t<.47||t>.12&&t<.16;for(i=-r;i<=r;i+=.6)H.punkt(X+i*.36,Y+i,T(b?C.bronze:C.knochen,.62-i/r*.34+(rau(t*60,(i+60)/4,d.k)-.5)*.3-(t<.5?0:.02),X+200,Y+i+200))}
  for(y=-42;y<=42;y++)for(x=-19;x<=19;x++){var q=x*x/330+y*y/1700;if(q<1)H.punkt(-72+x+y*.3,-99+y,q>.84?C.bronze[y<0?6:4]:T(E.dunkel,.1+q*.5,x+90,y+90))}
  br(84,-46,96,-41,7,C.bronze,.7,3);[-24,44].forEach(function(e){for(var a=0;a<TAU;a+=.02)for(i=17;i<22;i++)H.punkt(e+Math.cos(a)*i,-20+Math.sin(a)*i,T(i>20?C.eisen:C.holz,.62-Math.cos(a)*.14-Math.sin(a)*.22,e+90+Math.cos(a)*i,90+Math.sin(a)*i));for(i=0;i<4;i++)br(e-Math.cos(i*.785)*17,-20-Math.sin(i*.785)*17,e+Math.cos(i*.785)*17,-20+Math.sin(i*.785)*17,3,C.holz,.6,i);H.klumpen(e,-20,5,5,C.holz,{v:.7,rau:0})});
  H.schild(24,-52,164,30,[[H.t('horn1'),1],[H.t('horn2'),1]],{k:d.k%30,r:C.bleich,schief:.02})},
 // Lehnstuhl aus Walwirbeln, Lehne aus Rippen
 sessel:function(d){var i;rippe(-52,0,-22,-176,-30,7,.6);rippe(52,0,22,-176,30,7,.48);for(i=0;i<5;i++)wirbel(0,-62-i*21,.86-i*.07,d.k+i);wirbel(-44,-6,.7,d.k+20);wirbel(44,-6,.7,d.k+22);wirbel(0,-14,1.3,d.k+30);wirbel(0,-34,1.42,d.k+34);
  H.klumpen(0,-46,30,8,E.tuchrot,{v:.6,rau:.06,k:3});H.klumpen(0,-49,21,4,E.tuchrot,{v:.8,rau:.06,k:4});[-31,31].forEach(function(e){H.kasten(e-1,-44,3,5,E.oel[4])});br(-58,-56,-30,-52,10,C.knochen,.7,5,{rund:1});br(58,-56,30,-52,10,C.knochen,.56,6,{rund:1});H.klumpen(50,-64,6,6,C.leder,{v:.6,rau:0});
  H.schild(0,-14,116,30,[[H.t('sessel1'),1],[H.t('sessel2'),1]],{k:d.k%30,r:C.bleich,schief:-.03})},
 // Möwenschreck: Eimer, Ölzeug, Dreizack. Auf dem Kopf ein Nest
 scheuche:function(d){var i,x,y;balken(0,6,0,-150,9,.5,d.k);br(-50,-118,48,-124,7,C.holz,.6,2,{rund:1});kleid(0,-128,E.oel,d.k,78);br(-50,-119,-20,-120,15,E.oel,.6,4,{zack:5});br(20,-120,48,-124,15,E.oel,.46,5,{zack:5});
  for(i=0;i<5;i++){br(-52+i*3,-116,-56+i*4,-102-hs(i,2,2)*6,2,C.stroh,.6,i);br(48-i*2,-120,54-i*3,-105,2,C.stroh,.5,i)}for(y=-172;y<-140;y++){var w=13+(y+172)*.1;for(x=-w;x<w;x++)H.punkt(x,y,T((y+172)%26<4?C.eisen:C.bleich,.64-x/w*.26-((x+30|0)%6===0?.13:0),x+90,y+300))}H.kasten(-8,-160,5,6,E.dunkel[0]);H.kasten(4,-160,5,6,E.dunkel[0]);br(-7,-147,8,-149,2,E.dunkel,.2,1);
  for(i=0;i<34;i++){var a=hs(i,1,3)*3.1-Math.PI;br(Math.cos(a)*18,-174+Math.sin(a)*2,Math.cos(a+.8)*21,-176+hs(i,2,3)*8,2,C.stroh,.4+hs(i,3,3)*.4,i)}[-7,0,7].forEach(function(e){H.klumpen(e,-181,4,5,E.kreide,{v:.8,rau:0})});
  br(52,6,50,-172,4,C.holz,.66,7,{rund:1});br(39,-166,62,-167,4,C.eisen,.6,8);[39,50,61].forEach(function(e,i){br(e,-166,e,-190-(i===1?8:0),3,C.eisen,.7,i,{spitz:5})});fisch(42,-186,24,9,.1,6);
  // Antwort der Möwen
  for(i=0;i<46;i++){x=(hs(i,5,2)-.5)*74;y=-172+hs(i,6,2)*96;if(Math.abs(x)<18||y<-108&&y>-128){H.kasten(x,y,2+hs(i,7,2)*3,3,E.kreide[3]);H.kasten(x+1,y+3,1,hs(i,8,2)*9,E.kreide[3])}}H.schild(0,-50,106,30,[[H.t('scheuche1'),1],[H.t('scheuche2'),1]],{k:d.k%30,r:C.bleich,schief:.04});for(i=0;i<5;i++)H.kasten(-46+i*21+hs(i,1,9)*6,-51,3,3+hs(i,3,9)*5,E.kreide[3])},
 // Eine Schwimmweste aus Kork, fünf Namen, vier durchgestrichen
 weste:function(d){var i,j;balken(0,4,0,-134,9,.5,d.k);br(-30,3,30,3,8,C.holz,.5,2,{zack:3});br(-32,-120,32,-121,7,C.holz,.6,3,{rund:1});for(j=0;j<4;j++)for(i=0;i<6;i++){var X=(i-2.5)*11+(i<3?-3:3);if(!j&&(i===2||i===3))continue;br(X,-116+j*17,X+(j?0:(i<3?-1:1)*4),-102+j*17,10,E.korb,.7-i*.04+hs(i,j,d.k)*.12,i+j*6,{rund:1})}[-101,-84,-67].forEach(function(y){br(-37,y,37,y,4,C.rot,.62,y+200);H.kasten(-3,y-3,6,6,C.bronze[6])});br(-22,-126,-20,-112,7,C.rot,.6,1);br(22,-126,20,-112,7,C.rot,.5,2);H.seil(-24,-52,-30,-30,0,3);H.seil(24,-52,32,-34,0,3);
  H.schild(0,-42,112,30,[[H.t('weste1'),1],[H.t('weste2'),1]],{k:d.k%30,r:C.bleich,schief:.03})},
 // Opferstein an die See. Sie nimmt alles
 altar:function(d){var i,x,y;stein(0,0,48,8,d.k,.5);stein(0,-14,38,8,d.k+1,.56);for(y=-126;y<-20;y++){var w=y<-98?27*Math.sqrt(1-Math.pow((y+98)/28,2)):27;for(x=-w;x<w;x++)H.punkt(x,y,T(E.kreidefels,.56-x/90-(Math.abs(x)>w-3?(x>0?.18:-.1):0)+(rau((x+90)/7,(y+300)/7,d.k)-.5)*.34-(y>-32?.12:0),x+90,y+300))}
  for(j=0;j<3;j++)for(x=-18;x<19;x++){var Y=-106+j*8+Math.sin(x/4+j)*2.4;H.dunkel(x,Y,.5);H.dunkel(x,Y+1,.6);H.dunkel(x,Y+2,1.16)}var j;br(-8,-64,8,-64,2,E.dunkel,.6,1);
  H.klumpen(0,-24,24,8,C.stein,{v:.6,rau:.03});H.klumpen(0,-28,19,4,E.dunkel,{v:.3,rau:0});for(i=0;i<7;i++)H.kasten(-13+i*4,-30+(i%3),3,2,i%3?C.bronze[6]:E.silber[6]);fisch(4,-31,-24,8,.3,2);schuh(30,-6,3);[[-36,14],[-29,9]].forEach(function(p){H.kasten(p[0],-8-p[1],5,p[1],C.knochen[6]);H.kasten(p[0]+2,-12-p[1],2,4,E.gelb[3])});for(i=0;i<9;i++)br(-44+i*10,6,-46+i*10+hs(i,1,2)*9,10,5,E.tang,.5,i);
  H.schild(0,-86,130,30,[[H.t('altar1'),1],[H.t('altar2'),1]],{k:d.k%30,r:C.bleich,schief:-.02})},
 fels:function(d){var g=.7+hs(d.k,1,2)*.6,i;fels(26*g,-12*g,28*g,18*g,d.k+3,.42,E.kreidefels);fels(-8*g,-28*g,38*g,32*g,d.k,.52,E.kreidefels);fels(-38*g,-6*g,17*g,11*g,d.k+7,.5,E.kreidefels);for(i=0;i<26;i++)br((hs(i,1,d.k)-.5)*96*g,-8*g+hs(i,2,d.k)*6,(hs(i,1,d.k)-.5)*96*g+hs(i,3,d.k)*14-7,4,4,E.tang,.5,i)},
 duene:function(d){var x,y,i;for(x=-92;x<=92;x++){var h=30*Math.pow(Math.cos(x/92*1.57),.8)*(1+(rau(x/20+9,3,d.k)-.5)*.5);for(y=-h;y<8*Math.cos(x/92*1.57);y++)H.punkt(x,y,T(FA.sand,.66-(y+h)/90-x/420+(rau((x+99)/9,(y+99)/4,d.k)-.5)*.2,x+99,y+99))}for(i=0;i<64;i++){x=(hs(i,1,d.k)-.5)*150;var h0=30*Math.pow(Math.max(0,Math.cos(x/92*1.57)),.8),y0=-h0*(1-hs(i,2,d.k)*.8),l=26+hs(i,3,d.k)*42;for(var a=0;a<l;a++)H.kasten(x+a*a/l*.75,y0-a+a*a/l*.3,a<l*.6?2:1,1,FA.gras[Math.min(6,(a/l*4.6+hs(i,4,d.k)*1.8)|0)])}},
 // Gerippe eines älteren Boots
 wrack:function(d){var i;for(i=0;i<6;i++){var X=-62+i*24,h=34+Math.sin(i*.7)*34;br(X,4,X-6,-h*.6,8,C.grau,.42,d.k+i,{rund:1});br(X-6,-h*.6,X+7,-h-14,6,C.grau,.5,d.k+i+9,{rund:1,zack:6})}br(-84,2,74,5,11,C.grau,.5,d.k+20,{rund:1,zack:6});br(-80,-14,40,-20,10,C.grau,.56,d.k+21,{zack:9,nagel:[18,42,66]});br(-74,-28,6,-34,10,C.grau,.52,d.k+22,{zack:9});for(i=0;i<12;i++)br(-80+i*13,2,-82+i*13+hs(i,1,3)*10,9,5,E.tang,.5,i)},
 tang:function(d){var i;for(i=0;i<74;i++){var x=(hs(i,1,d.k)-.5)*112,t=hs(i,2,d.k),y=-t*32*(1-Math.abs(x)/64),l=10+hs(i,3,d.k)*18;br(x,y,x+(hs(i,4,d.k)-.5)*l*2,y+6+hs(i,5,d.k)*4,4+hs(i,6,d.k)*3,E.tang,.32+hs(i,7,d.k)*.5,i,{rund:1})}for(i=0;i<16;i++)H.klumpen((hs(i,8,d.k)-.5)*90,-4-hs(i,9,d.k)*18,3,3,E.tang,{v:.9,rau:0});br(-30,-22,26,-38,5,C.grau,.6,3,{rund:1,zack:4})},
 // Bäume, die der Wind frisiert hat: alles nach rechts
 baum:function(d){var h=120+hs(d.k,1,1)*60,i,x,y;function st(t){return t*t*70}for(i=0;i<16;i++){var t=i/16;br(st(t)-4,-t*h+4,st(t+.07)-4,-(t+.07)*h,15-t*8,H.FASSUNG[S.fn].holz,.46,d.k+i,{rund:1})}
  if(S.fn==='trocken'){for(i=0;i<11;i++){var a=-2.9+i*.36,l=58+hs(i,2,d.k)*24;for(var s=2;s<l;s+=1.6){var q=s/l,X=62+Math.cos(a)*s*(Math.cos(a)<0?.5:1)+q*q*40,Y=-h+Math.sin(a)*s*.6+q*q*46,g=(1-q*.75)*17;br(X,Y,X+g*.9,Y+g*.55,2,E.palme,.62-(i>6?.16:0)+(hs(i,s|0,3)-.5)*.3,i);br(X,Y,X+g*.55,Y-g*.5,2,E.palme,.76-(i>6?.16:0),i);H.punkt(X,Y,E.palme[5])}}for(i=0;i<4;i++)H.klumpen(56+i*6,-h+9+(i&1)*4,5,5,C.leder,{v:.5,rau:0,k:i});return}
  // Schirme aus Nadeln, jeder flach und nach rechts gezogen; der oberste ist der kürzeste
  var kt=S.fn==='kalt';for(var p=0;p<6;p++){t=kt?.42+p*.12:[.5,.66,.74,.88,.97,1.06][p];var br0=kt?64-p*9:[44,58,40,62,50,34][p],X0=st(t)+(kt?br0*.45:[34,-16,44,20,48,26][p]),Y1=-h*t;if(p<5)balken(st(t)-6,Y1+10,X0,Y1+2,5,.4,p);for(i=0;i<95;i++){var u=hs(i,p,d.k)*2-1,o=hs(i,p+9,d.k),e=Math.sqrt(1-u*u);x=X0+u*br0;y=Y1+4-o*e*(kt?17:23)-u*7;br(x-5,y+2,x+8+hs(i,p,5)*8,y-3,3,E.nadel,.34+o*.42-u*.12+(hs(i,p,7)-.5)*.2,i,{zack:3})}}}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da, im Wasser] ──
// Leerer Liegeplatz: zwei Böcke, Namensbrett. n: was dort noch liegt
function bock(t,n){return function(){[-1,1].forEach(function(o){br(o*34-15,1,o*34+15,2,9,H.FASSUNG[S.fn].brett,.56,o+3,{zack:3});br(o*34-12,-1,o*34-3,-11,6,C.holz,.6,o+5);br(o*34+12,-1,o*34+3,-11,6,C.holz,.46,o+7)});balken(0,8,0,-34,6,.5,2);H.schild(0,-48,H.t(t).length*14+20,24,[[H.t(t),2]],{k:t.length*5,schief:(n%3-1)*.04});
 if(n===1){H.kasten(16,-3,5,9,C.knochen[6]);H.kasten(17,-8,2,5,E.gelb[3]);H.klumpen(18,7,8,2,C.knochen,{v:.8,rau:0})}else if(n===2){br(14,2,14,-10,2,C.holz,.6,1);br(9,-6,19,-6,2,C.holz,.6,2)}else if(n===3)for(var a=-.6;a<3.8;a+=.08)H.klumpen(20+Math.cos(a)*7,-24-Math.sin(a)*-8,2,2,C.eisen,{v:.7,rau:0});else{H.seil(-6,-20,-20,6,3,3);for(a=0;a<5;a++)br(-20,6,-27+a*3,12,1.4,C.seil,.7,a)}}}
var KLEIN={
 hope:[PLATZ[0][1],PLATZ[0][2],130,70,bock('hope',1),1],
 faith:[PLATZ[1][1],PLATZ[1][2],130,70,bock('faith',2),1],
 luck:[PLATZ[2][1],PLATZ[2][2],130,70,bock('luck',3),1],
 trust:[PLATZ[3][1],PLATZ[3][2],130,70,bock('trust',4),1],
 // Vier Kissen, vier Taschentücher. Beim dritten liegt schon ein frischer Strauß
 bank:[1098,414,160,80,function(){[-58,58].forEach(function(e){balken(e,4,e,-44,8,.46,e+60)});br(-72,-42,72,-43,11,C.holz,.6,2,{zack:3});br(-74,-20,74,-20,12,C.holz,.72,3,{zack:3});br(-74,-12,74,-12,5,C.holz,.4,4);[E.tuchrot,E.tuchblau,E.oel,E.tuchgruen].forEach(function(r,i){H.klumpen(-51+i*34,-26,14,5,r,{v:.64,rau:.05,k:i});br(-46+i*34,-22,-42+i*34,-12,8,C.knochen,.8,i,{zack:3})});for(var i=0;i<5;i++){br(18,-28,12+i*4,-38,1.6,FA.gras,.5,i);H.klumpen(12+i*4,-40+(i&1)*3,3,3,i%2?C.rot:E.gelb,{v:.7,rau:0})}H.schild(0,-64,120,30,[[H.t('bank1'),1],[H.t('bank2'),1]],{k:4,r:C.bleich,schief:.02})},1],
 aushang:[1246,992,140,100,function(){balken(-46,3,-46,-86,7,.5,1);balken(46,3,46,-86,7,.44,2);br(-58,-54,58,-55,60,C.holz,.42,3,{zack:3});br(-46,-54,48,-56,46,C.knochen,.8,4,{zack:3});H.wort(H.t('aushang1'),1,-74,1,C.rot[2]);H.wort(H.t('aushang2'),1,-60,1,C.holz[0]);H.wort(H.t('aushang3'),1,-47,1,C.holz[0]);H.kasten(-1,-77,3,3,C.eisen[6])},1],
 post:[508,712,110,60,function(){for(var i=0;i<5;i++){var x=-30+i*14,s=i%2?2:-2;br(x,-14,x+s,-32,9,E.makrele,.62,i,{rund:1});br(x+s,-31,x+s*1.4,-40,4,E.makrele,.74,i);H.kasten(x+s*1.4-2,-44,4,5,C.leder[4]);br(x+s*.4-1,-18,x+s*.8-1,-28,4,C.knochen,.8,i)}for(i=0;i<2;i++)br(-42,-14+i*9,36,-14+i*9,9,C.holz,.64-i*.08,i+3,{zack:3,nagel:[5,72]});H.schild(0,-14,104,24,[[H.t('post1'),1],[H.t('post2'),1]],{k:2,r:C.bleich,schief:-.03})},1],
 // Abendessen für fünf. Eine Schüssel ist leer
 essen:[1560,1262,210,70,function(){[-80,80].forEach(function(e){br(e-10,4,e+4,-26,7,C.holz,.46,e+90);br(e+10,4,e-4,-26,7,C.holz,.4,e+91)});br(-98,-30,98,-29,13,C.holz,.68,2,{zack:4,nagel:[10,180]});br(-96,-22,96,-21,4,C.holz,.36,3);for(var i=0;i<5;i++){var x=-74+i*37;H.klumpen(x,-37,12,6,C.leder,{v:.66,rau:0,k:i});H.klumpen(x,-40,9.6,3,i===4?E.dunkel:C.sand,{v:i===4?.3:.6,rau:0});br(x+13,-33,x+17,-38,2,C.holz,.7,i);if(i<4)for(var a=0;a<9;a++){H.punkt(x-8+a*2,-44-Math.sin(a/2.6)*3,E.kreide[2]);H.punkt(x-6+a*1.6,-42,E.kreide[1])}}H.schild(0,-24,126,26,[[H.t('essen1'),1],[H.t('essen2'),1]],{k:6,r:C.bleich,schief:.015})},1],
 kreuze:[292,1262,150,80,function(){for(var i=0;i<5;i++){var x=-46+i*21,y=-(i%2)*3;br(x,y+2,x+9,y-54,7,C.bleich,.66-i*.03,i);br(x-9,y-38,x+22,y-41,7,C.bleich,.6-i*.03,i+7)}H.seil(-50,-18,52,-20,3,3);H.schild(2,-16,128,28,[[H.t('kreuze1'),1],[H.t('kreuze2'),1]],{k:7,schief:.03})},1],
 burg:[1800,1262,130,60,function(){H.klumpen(0,-6,46,14,FA.sand,{v:.58,rau:.14});[[-24,24],[0,36],[24,22]].forEach(function(p,i){br(p[0],-8,p[0],-8-p[1],19-i%2*-4,FA.sand,.66-i*.05,i);for(var a=-1;a<2;a++)H.kasten(p[0]+a*7-2,-12-p[1],5,5,FA.sand[5-i%2])});H.kasten(-4,-22,8,14,FA.sand[0]);br(0,-46,1,-62,2,C.holz,.6,1);br(1,-59,14,-56,7,C.rot,.6,2);H.schild(26,-26,122,28,[[H.t('burg1'),1],[H.t('burg2'),1]],{k:3,r:C.bleich,schief:-.05})},1],
 kiste:[470,930,110,50,function(){br(-14,-18,-34,-52,4,C.holz,.6,1);br(-39,-60,-32,-48,11,C.holz,.66,2,{zack:2});H.klumpen(8,-24,14,5,C.leder,{v:.5,rau:.04});H.klumpen(8,-29,8,6,C.leder,{v:.6,rau:.04});schuh(28,-16,2);for(var i=0;i<2;i++)br(-40,-14+i*10,42,-14+i*10,10,C.holz,.62-i*.08,i+3,{zack:3,nagel:[5,76]});H.schild(0,-15,100,24,[[H.t('fund1'),1],[H.t('fund2'),1]],{k:8,r:C.bleich,schief:.03})},1],
 // Bretter von Hope, ein Stück mit dem halben Namen
 planke:[700,428,100,30,function(){br(-40,-4,34,-11,23,E.tuchblau,.6,1,{zack:9,nagel:[8]});H.wort(H.t('planke'),-6,-20,2,E.kreide[3]);br(8,2,46,-3,8,C.holz,.5,2,{zack:8});for(var a=-44;a<48;a++)if(hs(a>>1,3,2)<.7)H.kasten(a,2+hs(a>>2,1,1)*3,1,2,E.gischt[2])},1,1],
 fernrohr:[1622,628,90,90,function(){balken(-14,4,0,-46,5,.5,1);balken(14,4,0,-46,5,.42,2);br(1,2,0,-46,4,C.holz,.6,3);br(-22,-40,8,-52,9,C.bronze,.64,4,{rund:1});br(8,-52,28,-60,12,C.bronze,.7,5,{rund:1});H.klumpen(-24,-39,6,6,E.dunkel,{v:.3,rau:0});H.seil(-24,-44,-20,-28,2,2);H.schild(0,-24,76,26,[[H.t('fern1'),1],[H.t('fern2'),1]],{k:5,r:C.bleich,schief:.04})},1],
 muschel:[1482,1010,70,60,function(){balken(0,3,0,-30,6,.5,1);br(-16,-30,16,-31,6,C.holz,.66,2);H.klumpen(0,-41,14,9,E.haut,{v:.7,rau:.08});for(var i=0;i<4;i++)H.klumpen(8+i*4,-44-i*1.5,7-i*1.6,6-i*1.2,E.haut,{v:.78-i*.08,rau:.06});H.klumpen(-7,-38,6,4,C.rot,{v:.7,rau:0});H.schild(0,-20,98,15,[[H.t('muschel'),1]],{k:3,r:C.bleich,schief:-.03})}],
 knoten:[236,776,100,70,function(){balken(-30,3,-30,-60,6,.5,1);balken(30,3,30,-60,6,.44,2);br(-42,-42,42,-43,38,C.holz,.4,3,{zack:3});[[-20,1],[18,0]].forEach(function(p){H.seil(p[0]-14,-52,p[0]+14,-46,p[1]?-4:2,3);if(p[1])H.klumpen(p[0],-51,6,6,C.seil,{v:.7,rau:.2})});H.wort(H.t('knoten1'),-20,-42,1,E.kreide[3]);H.wort(H.t('knoten2'),19,-42,1,E.kreide[3])}],
 wetter:[1846,522,90,90,function(){balken(0,3,0,-84,7,.5,1);br(0,-80,26,-81,5,C.holz,.6,2);H.seil(24,-79,25,-58,0,3);for(var i=0;i<4;i++)br(25,-58,20+i*3,-51,1.4,C.seil,.7,i);H.schild(-2,-48,106,30,[[H.t('wetter1'),1],[H.t('wetter2'),1]],{k:6,r:C.bleich,schief:.03})}],
 stiefel:[1090,742,50,30,function(){br(-4,-6,-6,-24,11,C.leder,.5,1);br(-6,-4,12,-4,8,C.leder,.42,2);H.klumpen(-6,-25,6,3,FA.halb,{v:.6,rau:0});fisch(-8,-26,-17,7,1.2,4,E.makrele)}],
 ruder:[560,650,100,20,function(){br(-44,-2,10,-10,4,C.holz,.64,1,{rund:1});br(10,-10,44,-15,12,C.holz,.6,2,{zack:4})}],
 harpune:[1790,730,60,80,function(){br(0,4,18,-66,4,C.holz,.62,1,{rund:1});H.seil(17,-62,30,-2,8,2);H.klumpen(30,-3,10,4,C.seil,{v:.6,rau:.2});H.klumpen(0,4,9,3,FA.sand,{v:.4,rau:.1})}],
 korken:[930,690,70,20,function(){H.seil(-32,-3,32,-4,5,2);for(var i=0;i<6;i++)H.klumpen(-28+i*11,-5+(i%2)*3,5,4,i===3?C.rot:E.korb,{v:.7,rau:0,k:i})}],
 anker:[1580,900,90,60,function(){br(-22,-4,18,-42,7,C.eisen,.5,1,{rund:1});for(var a=-1.1;a<1.9;a+=.05)H.klumpen(-10+Math.cos(a+2.2)*24,-16+Math.sin(a+2.2)*18,3.4,3.4,C.eisen,{v:.46,rau:.1});br(4,-42,28,-26,5,C.holz,.6,2,{rund:1});H.seil(18,-42,44,2,8,3)}],
 seil:[720,1172,60,20,function(){for(var r=18;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(18-r)*.2,2,3,C.seil[(a*9|0)%3+2])}],
 kompass:[1346,680,40,20,function(){H.klumpen(0,-6,13,8,C.bronze,{v:.6,rau:0});H.klumpen(0,-8,10,5.6,E.kreide,{v:.8,rau:0});['0,-5','0,3','8,-1','-8,-1'].forEach(function(p){p=p.split(',');H.kasten(p[0]-1,p[1]-9,2,2,C.rot[2])});br(-5,-6,6,-10,2,C.eisen,.4,1)}],
 hufeisen:[884,468,40,20,function(){for(var a=.5;a<5.8;a+=.06)H.klumpen(Math.cos(a+1.5)*10,-8+Math.sin(a+1.5)*7,2.6,2.6,C.eisen,{v:.6,rau:0});br(-14,-2,16,-1,4,E.tang,.5,1)}],
 eimer:[540,1010,50,40,function(){eimer(0,0,1.1,E.silber);for(var i=0;i<4;i++)fisch(-10+i*5,-22,17,7,-1.2+i*.3,i,E.makrele)}],
 wirbel:[1836,1176,70,30,function(){wirbel(0,-8,.8,4)}],
 rippen:[214,1056,90,50,function(){for(var i=0;i<4;i++)rippe(-32+i*20,2,-22+i*20,-40+i*4,10,3.4,.62)}],
 laterne:[1236,890,30,24,function(){laterne(0,-15,0);br(-10,0,12,1,3,E.tang,.5,1)}],
 gebiss:[1424,1090,40,20,function(){for(var i=0;i<2;i++){H.klumpen(0,-3-i*6,8,3,E.haut,{v:.6,rau:0});for(var j=0;j<5;j++)if(j!==3||i)H.kasten(-6+j*2.6,-5-i*2.6,2,2,C.knochen[6])}H.klumpen(14,-3,5,3,E.korb,{v:.7,rau:0})}],
 wuerfel:[1724,1080,50,20,function(){[[-9,0],[4,2],[14,-1]].forEach(function(p,i){H.kasten(p[0]-5,p[1]-10,10,10,C.knochen[6-i%2]);H.kasten(p[0]+3,p[1]-10,2,10,C.knochen[4]);H.kasten(p[0]-2,p[1]-6,2,2,E.dunkel[0])})}],
 glas:[380,1000,40,30,function(){H.klumpen(0,-9,10,10,E.makrele,{v:.66,rau:0});netz([[-11,-20],[11,-20],[12,0],[-12,0]],6)}],
 brett:[1010,1262,90,30,function(){br(-38,-4,36,-10,24,E.oel,.5,1,{zack:9,nagel:[60]});H.wort(H.t('brett'),-4,-20,2,E.dunkel[1])}],
 holz:[840,1268,90,30,function(){br(-40,-3,30,-9,9,C.grau,.62,1,{rund:1,zack:5});br(4,-8,22,-26,5,C.grau,.6,2,{rund:1,zack:4});br(-20,-6,-32,-20,4,C.grau,.56,3,{rund:1,zack:4})}],
 krug:[1716,540,40,30,function(){H.klumpen(0,-10,10,11,C.leder,{v:.6,rau:.03});H.kasten(-5,-25,10,6,C.leder[4]);H.kasten(-6,-26,12,2,C.leder[6]);H.klumpen(18,-1,13,4,E.oel,{v:.6,rau:.2})}],
 muscheln:[1370,1284,60,16,function(){for(var i=0;i<6;i++){H.klumpen(-18+i*7,-3-(i%3)*3,5,3.4,C.knochen,{v:.66,k:i,rau:.1});H.kasten(-20+i*7,-3-(i%3)*3,5,1,C.knochen[2])}}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*30);y+=Math.round((hs(n,S.s,62)-.5)*14)}if(!q[6]&&!q[5]&&tiefe(x,y)>-14)continue;(function(q,x,y,nass){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+24,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});if(!nass)H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,q[6])}
 // Vordergrund: Dünengras und Kreidebrocken am unteren Rand, so tief läuft niemand (Kämpfer bis Zeile 1360)
 if(S.w!==3)[70,380,680,1380,1700,2000].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*100);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(280,140,140,120,function(){var r=(i===2||i===3?20:32)+hs(i,S.s,71)*12,j,a;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.34,E.kreidefels);fels(-r*.2,-r*.4,r*1.05,r*.9,i+40+S.s,.42,E.kreidefels);for(j=0;j<70;j++){var h=30+hs(i,j,3)*56,X=-124+j*3.3;for(a=0;a<h;a++)H.kasten(X+a*a/h*.7,6-a+a*a/h*.24,a<h*.6?3:2,1,FA.gras[Math.min(6,(a/h*5+hs(i,j,5))|0)])}},{schnee:b.schnee?5:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute, höchstens 108 × 74: Makrelen in Körben, Fisch in Salzfässern ──
function makrelen(f){var i;function voll(x,y,n,k){for(var i=0;i<n;i++)fisch(x-15+hs(i,k,1)*8+(i&1?22:0),y-hs(i,k,2)*(n>6?13:5),i&1?-29:29,9,(hs(i,k,3)-.5)*.7,i+k,E.makrele)}
 if(f===2){korb(-2,-14,48,30,1);voll(-2,-46,10,31);korb(-27,-2,48,30,2);voll(-27,-34,9,7);korb(26,0,48,30,3);voll(26,-32,9,17);for(i=0;i<4;i++)fisch(-46+i*24,2+hs(i,1,5)*3,25,8,hs(i,2,5)*.4-.2,i+60,E.makrele)}
 else if(f===1){korb(-25,-4,48,30,2);korb(25,0,48,30,3);voll(25,-30,6,17);fisch(-42,2,25,8,.1,60,E.makrele);fisch(-6,4,23,8,-.12,61,E.makrele)}
 else{korb(-22,-3,48,30,2);H.klumpen(24,-9,22,11,E.korb,{v:.5,rau:.06});H.klumpen(8,-9,7,10,E.dunkel,{v:.3,rau:0});graete(-14,3,32,10,.08);for(i=0;i<14;i++)H.punkt(-44+hs(i,1,7)*88,2+hs(i,2,7)*5,E.silber[6])}}
function faesser(f){function fass(x,y,k,voll){tonne(x,y,34,34,k);if(!voll)return;for(var i=0;i<4;i++)fisch(x-11+i*7,y-34,21,8,-1.9+i*.24,i+k);for(i=0;i<60;i++){var a=hs(i,k,1)*TAU,q=Math.sqrt(hs(i,k,2));H.kasten(x+Math.cos(a)*q*13,y-37+Math.sin(a)*q*4,2,2,E.schnee[3+i%3])}}
 if(f===2){fass(-20,-14,5,1);fass(19,-14,6,1);fass(-34,2,1,1);fass(0,5,2,1);fass(33,3,3,1)}else if(f===1){fass(-26,0,1,0);fass(12,3,2,1);H.klumpen(42,0,9,5,E.schnee,{v:.7,rau:.2})}
 else{tonne(-26,0,34,34,1);br(6,-9,40,-9,26,C.holz,.56,4,{rund:1});H.kasten(12,-22,4,26,C.eisen[4]);H.kasten(32,-22,4,26,C.eisen[4]);H.klumpen(42,-9,6,12,E.dunkel,{v:.3,rau:0});H.klumpen(47,2,7,3,E.schnee,{v:.7,rau:.2});graete(-10,4,20,8,.05)}}
function haufen(m){return function(g,f,h){H=h||H;C=H.C;var B=H.zeichnung(112,88,56,76,function(){m(f)},{});g.drawImage(B.c,-B.ax,-B.ay)}}

// ── Bewegtes ── alle Teile hell: Das Gerüst legt sonst die Lichter der Nachbarbilder mit auf jedes Bild. Abgedunkelt wird darum hier
function leben(b){szene(b);var L=[];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:true,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0);if(!hell&&b.zeit!=='tag'){g.globalCompositeOperation='source-atop';g.fillStyle=b.zeit==='nacht'?'rgba(13,24,32,.5)':'rgba(96,44,30,.3)';g.fillRect(0,0,br,ho)}}})}
 // Brandung läuft auf und zurück, darin ein gelber Südwester ohne Besitzer
 teil(622,424,196,46,98,24,8,5,0,false,function(i){var a=i/8*TAU,x,y,e;for(x=-96;x<96;x++){var r=Math.max(0,1-Math.pow(Math.abs(x)/96,4)),o=Math.sin(a+x/60)*8-6+(rau((x+200)/16,2,S.s)-.5)*12;for(e=0;e<3;e++){y=o+e*9-6;var g=rau((x+200)/8,e*3+(i>>2),7);if(g<.42+e*.09||r<.3)continue;for(var d=0;d<3-e*.6;d++)H.punkt(x,y+d,E.gischt[3-e+(d?-1:0)<0?0:3-e+(d?-1:0)])}}
  e=Math.sin(a+.6)*4-4;H.klumpen(22,e,16,4,E.oel,{v:.6,rau:.05});H.klumpen(21,e-5,10,7,E.oel,{v:.74,rau:.04});H.kasten(12,e-2,19,2,E.oel[1]);for(x=4;x<40;x++)if(hs(x>>1,i>>1,3)>.3)H.kasten(x,e+4,1,2,E.gischt[2])},0);
 // Oberste Reihe Stockfisch klappert im Wind
 teil(1852,200,162,72,81,4,6,6,.5,false,function(i){var a=i/6*TAU;for(var k=0;k<8;k++){var x=-66+k*18.4,w=Math.sin(a+k*.9)*.13*(i?1:0);H.kasten(x-3,0,7,5,C.seil[4]);fisch(x-3+Math.sin(w)*48,50,46,11,-Math.PI/2+.04+w,k,E.stock);fisch(x+4+Math.sin(w)*46,48,43,11,-Math.PI/2-.05+w,k+50,E.stock)}},1);
 // Zwei Feuer unter den Kesseln, daneben flackert die Tranlampe
 teil(1642,376,146,46,73,42,6,8,0,true,function(i){[-50,50].forEach(function(e){for(var x=-16;x<=16;x++){var h=20*(1-Math.pow(Math.abs(x)/17,2))*(.55+rau((x+40)/4,i*1.7+e,5)*.9);for(var y=0;y<h;y++)H.punkt(e+x,-y,E.gelb[Math.max(0,Math.min(4,4-(y/h*4+Math.abs(x)/9)|0))])}});var f=[4,5,3,5,4,6][i];H.kasten(-3,-30,6,8,E.gelb[1]);H.kasten(-2+(i&1),-22-f,4,f,E.gelb[3]);H.kasten(-1+(i&1),-22-f/2,2,f/2,E.gelb[4])});
 // Dampf vom Tran
 teil(1726,124,66,76,18,72,6,5,0,false,function(i){for(var k=0;k<5;k++){var q=(k+i/6)/5,r=5+q*13;for(var y=-r;y<r;y++)for(var x=-r;x<r;x++){var d=Math.hypot(x,y)/r+(rau((x+40)/5+k*9,(y+40)/5,8)-.5)*.7;if(d<1&&hs((x+60)>>1,(y+60)>>1,k)>q*1.05)H.punkt(Math.sin(q*5)*4+q*30+x,-6-q*60+y*.8,C.stein[Math.min(8,5+(d<.6&&y<0?2:0)+(x<0?1:0))])}}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'sea-fishery',karren:[1000,1185],posten:{feuer:[[1470,1130],[1440,590]],barrikade:[[1120,650],[1340,1150]],turm:[1740,690],glocke:[1580,540],huette:[1640,1110]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);see(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'mackerel',x:800,y:1034,r:40,male:haufen(makrelen)},{w:'fish',x:934,y:1040,r:40,male:haufen(faesser)}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,wi=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:wi.x+90,y:wi.y-80,r:300,farbe:f,kraft:k},{x:1642,y:350,r:250,farbe:f,kraft:k},{x:1176,y:252,r:210,farbe:f,kraft:k*.9},{x:150,y:300,r:190,farbe:f,kraft:k*.8},{x:300,y:226,r:120,farbe:f,kraft:k*.7}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
