// WAS DIE DATEI TUT: Kampfbild „Resin Tapper“ (RZ20, RAUBZUG_FAHRPLAN.md): Der Wald blutet, langsam und gewinnbringend. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Bodenmaler und Waldrand aus charcoal.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Waldrand und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), darauf eine Reihe angezapfter Kiefern. Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: Kinderstube, Hütte, Blutbank der Bäume, die große Kiefer (Spender Nr. 1), der Stamm mit dem Umriss, Bernsteinregal, Fassstapel, Fundbrett; Fuß des Waldrands bei fuss(x), also hinter der Kampffläche
//  Arbeitsweg: große Kiefer → heller Sandpfad mit Tropfspur → Siedekessel unter dem Dach → Fässer → Karren
//  Boden: Nadelteppich, Sand, klebrige goldene Pfützen (PF, lache()), Zapfen. kstamm() malt Kiefernborke, schnitt() die Fischgräten mit Topf, gold() Harzklumpen, faden() Harzfäden
//  Drei Fassungen: grün (Kiefern, Moos), trocken (Schirmpinien, Goldgras), kalt (Kiefern und Tannen, Reif oder Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA,KN,HO,EI,LE,BB,GN,TR,KT,HF,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2,exp=Math.exp;
// Kurznamen der Zeichner: ka Kasten, kl Klumpen, pu Punkt, ta Schild, du abdunkeln, se Seil, br Brett; KN Knochen, HO Holz, EI Eisen, LE Leder, BB bleiches Holz, DK Dunkel, HA Harz; ro und zf Rauschen und Zufall um 0; GN, TR, KT Fassung; Z1 Schildzeilen aus der Sprachdatei, B2 helles Schild
function Z1(a,b){var L=[[H.t(a),1]];if(b)L.push([H.t(b),1]);return L}function B2(k,s){return{r:BB,k:k,schief:s}}
function ro(x,y,k){return rau(x+40,y+40,k)-.5}function zf(a,b,c){return hs(a,b,c)-.5}
function an(h){H=h;C=h.C;KN=C['knochen'];HO=C['holz'];EI=C['eisen'];LE=C['leder'];BB=C['bleich']}
function ka(x,y,b,h,c){H.kasten(x,y,b,h,c)}function kl(x,y,a,b,r,o){H.klumpen(x,y,a,b,r,o)}function pu(x,y,c){H.punkt(x,y,c)}function ta(x,y,b,h,z,o){H.schild(x,y,b,h,z,o)}function du(x,y,f){H.dunkel(x,y,f)}function se(a,b,c,d,h,w){H.seil(a,b,c,d,h,w)}
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('2a0f0a 5c1a0e 96300f d25a18 f49a34 ffd46a fff0b4'),
 harz:F('4a1f06 74350a a4540f cf7a1a eb9f2c f8c454 fde292 fff7d8'),russ:F('100d0c 191513 231d1a 2f2723 3d332d 4d413a 5f5249'),asche:F('4e4a47 67625e 827d78 9d9892 b7b2ab cfcac2 e4e0d8'),
 ton:F('3a1a10 5a2a18 7c3e24 9c5533 b87048 d09068 e2b08a'),leinen:F('3a3026 5a4b39 7d6a50 a08a69 bfa884 d8c49f eadbbb'),blau:F('16202c 22344a 32506c 466c8c 6289a6 86a7bd'),
 kru:F('1d1411 2e1f19 443026 5b4234 735645 8b6c58 a58570 bd9f88'),fuchs:F('3b1a0d 5c2b14 803f1d a25628 bf6f37 d58b4e e6a96f f2c795'),splint:F('6e4320 8f5e30 b07f48 c99b62 dcb581 ebcda0 f5e2c0'),
 grau:F('100d0c 1c1816 2a2522 3a332e 4c433c 60554c 786b5f 92836f'),kie:F('0d1c10 152a18 1f3b21 2c4e2a 3b6334 4d783f 648e4d 80a562 a0bb7c'),pin:F('16200c 223012 31431a 435724 576c30 6e823f 879852 a2ae6a bdc487'),
 tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'],HA=E['harz'];
var FASS={
 gruen:{grund:F('2d1a10 412818 563823 6b492f 7f5b3c 936e4c a7835f ba9975'),pfad:F('573d28 70543a 896b4d 9f8162 b3977a c4ab8f d3bea5 dfcfb9'),gras:F('1d2c14 293e1a 375222 48682c 5a7d37 709245 8aa857'),nadel:F('432413 5d351c 784827 915d35 a77446 bc8d5c'),streu:F('5f351b 7f4c26 9f6735 bb844c d0a26a'),n:15000,fern:['6d8797','536d7c','43545c'],
  tief:['5f7466 6c8171 7b907e 8b9f8d','38533f 45644a 547656 658863','1c3024 263f2e 304f38 3c603f'],innen:F('0d1310 171b15 26251a 3a3121 53422b 6b5638'),baum:['kiefer','kiefer','kiefer','kiefer','kiefer','kiefer','tanne']},
 trocken:{grund:F('55351d 6c4727 835a35 997046 ac8559 bd996d cdae84 dcc39d'),pfad:F('7a5f3f 90744f a58961 b89d75 c8b08a d6c19e e3d1b3 eee0c6'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),nadel:F('6e4218 885726 a26e36 b88549 ca9c5f d8b378'),streu:F('7a4a1c 98622b b57d3f cd9a59 dfb67a'),n:9000,fern:['c9a078','a97d59','84604a'],
  tief:['b59a63 c2a970 cfb97f dcca92','7d7a45 8d8a52 9d9a60 aeab72','4c5428 5b6432 6b743d 7c854b'],innen:F('3d2f18 564323 715a32 8d7243 a88b56 bfa36c'),baum:['pinie','pinie','pinie','pinie','pinie','kahl']},
 kalt:{grund:F('2c1d17 3f2b22 533b2f 674c3e 7b5f4f 8f7362 a38877 b79e8e'),pfad:F('4a433c 5e564d 726960 877d73 9b9187 aea59b c0b8af d1cac3'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),nadel:F('3c2217 543224 6c4432 845842 9b6e56 b0866d'),streu:F('5e3422 7a4a33 966347 b07f61 c69c80'),n:7000,fern:['a3b2c4','8595a9','64748a'],
  tief:['8299a3 90a8b0 a1b8bf b6cad0','4c6a6e 5a7a7d 6a8b8c 7d9d9d','1f3a38 294947 345a56 436c67'],innen:F('0c1618 142325 1d3134 294145 3a565a 54737a'),baum:['kiefer','kiefer','kiefer','kiefer','tanne','tanne','kahl']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'umarmer',x:w===4?j(530,8):j(436,14),y:j(596,8),r:44,mb:340,mh:300},
  {typ:'siede',x:j(536,3),y:w===3?j(992,3):j(1010,4),r:42,mb:272,mh:260},
  {typ:'stuhl',x:j(1240,8),y:j(530,6),r:34,mb:280,mh:240},
  {typ:'fackeln',x:j(890,12),y:j(552,8),r:30,mb:260,mh:220},
  {typ:'polter',x:j(332,10),y:j(930,8),r:46,mb:280,mh:220},
  {typ:'stumpf',x:j(1716,24),y:j(930,10),r:36,mb:260,mh:220,axt:1},
  {typ:'haar',x:j(1800,8),y:j(1090,12),r:36,mb:280,mh:220}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Waldrand und außerhalb der Kampffläche
 var D=[{typ:'stube',x:142,y:378,mb:340,mh:240},{typ:'huette',x:420,y:376,mb:400,mh:340},{typ:'bank',x:716,y:372,mb:300,mh:330},{typ:'riese',x:1010,y:384,mb:660,mh:560},{typ:'lehn',x:1272,y:380,mb:360,mh:560},{typ:'regal',x:1478,y:372,mb:270,mh:300},{typ:'faesser',x:1746,y:378,mb:400,mh:340},{typ:'fund',x:1968,y:374,mb:280,mh:300}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?700:680)+z()*50,n=0;y<(w===3?1180:1370);y+=105+z()*50,n++){var t=z(),art=n%2?(t<.7?'stumpf':'fels'):AR[(n*3+i*5+(t*3|0))%AR.length];D.push({typ:n%2?art:'baum',art:art,v:(n/2+i+(t*2|0)|0)%3,x:round(n%2?(i?1930+z()*110:40+z()*110):i?2020+z()*60:z()*60),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 // Pfützen [x, y, rx, ry]; KR = Brandkreis der Raucherecke
 var PF=[[1000,424,136,26],[1160,966,118,42],[L[0].x+4,L[0].y+4,92,26],[606,800,66,22],[1530,1226,96,32],[250,1150,74,26],[1402,884,46,15],[870,1296,92,26],[1640,776,64,21],[1900,968,56,19],[1276,408,70,16],[1724,404,110,18],[760,640,44,14],[1980,1230,60,20]],KR=[[306,1262,96,38,1]];
 return S={k:k,s:s,R:R,w:w,L:L,D:D,PF:PF,KR:KR,z:z(),weg:b.strasse?R.wegY:null}}

function fuss(x){return 344+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// Sandpfad: von der großen Kiefer quer über den Platz zum Siedekessel und zum Karren
function wegpunkt(t){var a=[1030,420],b=[1130,640],c=[800,740],d=[766,1060],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(max(4,min(255,(c&255)*f)),min(255,(c>>8&255)*f),min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=floor(v*n+zf(x>>1,y>>1,77)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=floor(cy-ry);y<=cy+ry;y++)for(var x=floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+zf(a>>1,b>>1,k+1)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=floor(x/m),j=floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
function misch(x,y,c,a){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,d=Z[o];Z[o]=pack((d&255)*(1-a)+(c&255)*a,(d>>8&255)*(1-a)+(c>>8&255)*a,(d>>16&255)*(1-a)+(c>>16&255)*a)}

// ── Horizont und Waldrand ──
function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});}
function lichtung(x){var u=(x-1010)/250;return exp(-u*u)}      // hinter der großen Kiefer öffnet sich der Wald
function waldrand(b){var x,y,i,s=S.s,kalt=KT,tr=TR;
 // drei Reihen Baumwipfel, jede dunkler und näher; Wipfel aus einzelnen Kronen
 FA.tief.forEach(function(q,i){var r=F(q),st=[34,46,62][i],n=ceil(B0/st)+4,top=new Float32Array(B0).fill(400);
  for(var j=-2;j<n;j++){var cx=(j+hs(j,i,s+31)*.8)*st,hh=(tr?150:78)+i*(tr?26:40)-hs(j,i,s+32)*[36,54,70][i]+lichtung(cx)*[52,96,90][i],w=st*(.62+hs(j,i,s+33)*.5),spitz=kalt||!tr&&hs(j,i,s+34)<.4;
   for(x=max(0,floor(cx-w));x<min(B0,cx+w);x++){var u=abs(x-cx)/w,t=hh+(spitz?u*[80,110,150][i]+(((x+j*3)%7+7)%7)*1.1:(1-sqrt(1-u*u))*(tr?20:w*.9)+(rau(x/5,j,s+i)-.5)*9);if(t<top[x])top[x]=t}}
  for(x=0;x<B0;x++)for(y=max(0,top[x]|0);y<350;y++){var d=y-top[x],v=.62-d/(120+i*40)+(rau(x/7,y/5,s+40+i)-.5)*.62+(d<5?.2:0);if(d<9&&kalt&&hs(x>>1,y>>1,i+5)<.75-d*.07){P(x,y,E.schnee[2+i]);continue}P(x,y,T(r,v,x,y))}});
 // zwischen den Stämmen: tiefes Dunkel, ferne Stämme, einzelne Lichtbahnen
 for(x=0;x<B0;x++){var o=226+(rau(x/40,3,s+60)-.5)*46+lichtung(x)*20,st1=rau(x/8,1,s+61),st2=rau(x/17,2,s+62);for(y=o|0;y<362;y++){var e=(y-o)/(356-o),v1=.16+(st1>.62?.2:0)+(st2>.7?.26:0)-(st2>.64&&st2<=.7?.1:0)+(rau(x/11,y/8,s+63)-.5)*.2+lichtung(x)*.3,sch=(x+y*.55)%430;if(!tr&&sch<44&&e<.95)v1+=.2*(1-abs(sch-22)/22)*(1-e*.6);if(e<.14&&hs(x>>1,y>>1,64)>e*7)continue;if(e>.8)v1+=(e-.8)*1.1;P(x,y,T(FA.innen,v1,x,y))}}
}
// Baumreihe: wenige Sorten, einmal gezeichnet, von hinten nach vorn gesetzt
var BAUM={};
function baumbild(art,v,b){var k=art+v+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){BAEUME[art](v*7+3,v)},{schnee:b.schnee?7:KT?3:0})}
function reihe(g,b){var z=H.zufall(13),L=[],A=FA.baum,tr=TR,x;for(x=-40;x<B0+60;x+=(tr?118:62)+z()*(tr?90:44)){var l=lichtung(x);if(z()<l*1.1)continue;L.push([x,(l>.2?300:288)+z()*46,A[(z()*A.length)|0],(z()*3)|0])}
 L.sort(function(p,q){return p[1]-q[1]});L.forEach(function(p){var B=baumbild(p[2],p[3],b);H.schatten(g,B,round(p[0]),round(p[1]),null,.2);H.setze(g,B,p[0],p[1])})}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,W=[],kalt=KT,tr=TR;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++)W.push(wegpunkt(i/30));W.push([800,1160],[1040,1190]);
 var vd=S.L[1],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var pf=34+rau(x/70,y/60,s+1)*40-d;pf=max(pf,100-hypot((x-vd.x-70)*.6,(y-vd.y-60)*1.1),64-hypot((x-420)*.44,(y-392)*1.5),60-hypot((x-1000)*.34,(y-404)*1.5),52-hypot((x-1500)*.36,(y-392)*1.6));if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var ra=min(x,B0-x)/300,ru=(Z0-y)/210,mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+max(0,1-ra)*.3+max(0,1-ru)*.22+(tr?.1:0);                      // Gras
  fe[2][o]=rau(x/120,y/70,s+5)*.6+rau(x/44,y/26,s+6)*.4-(tr?.5:0);                                                     // Moos
  fe[3][o]=rau(x/210,y/100,s+7)*.62+rau(x/60,y/34,s+8)*.38;                                                            // Nadelstreu
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11+(1-mi)*.05-max(0,mi-.95)*.3;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;
  var kr=-60;S.KR.forEach(function(q){kr=max(kr,(1-hypot((x-q[0])/q[2],(y-q[1])/q[3]))*q[3]*1.5)});fe[7][o]=kr}      // Brandkreise: über 0 innen
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grund,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76,kr=z[7]+fr*30;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<20+a1*22?FA.nadel:E.wasser;v=.3+(na<16?.1:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=HA;v=.44+a3*.3}}
   else if(kr>0){m=4;r=E.russ;v=.44+l1*.26+l2*.42+(a3-.5)*.14;if(kr<4+a2*13&&a1+a3>.8){r=E.asche;v=.34+a3*.2+l2*.5+l1*.2}else if(z[6]+fr*.5>.74){r=E.asche;v=.3+l2*.5+l3*.2}}
   else if(z[0]+fr*46+(z[6]-.5)*26>0){m=1;r=FA.pfad;v=.46+l1*.24+l2*.4+(a3-.5)*.1}
   else if(z[2]+fr*.3>.77){m=3;r=kalt?FA.gras:E.moos;v=.46+l1*.4+l2*.34+(a3-.5)*.16}
   else if(z[1]+fr*.3>.8){m=2;r=FA.gras;v=.44+l3*.4+l2*.2+(a1-.5)*.2}
   else{if(z[3]+fr*.4>.5)r=FA.nadel;v=.47+l1*.34+l2*.44+l3*.16+(a3-.5)*.1}
   if(schnee&&m!==5&&z[7]+fr*50+(a2-.5)*20+(z[6]-.5)*50<-26&&z[6]+fr*.24>(m===1?.66:.46)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(kalt&&!schnee&&m!==5&&m!==1&&m!==4&&z[6]+fr*.3>.7){r=E.schnee;v=.2+l2*.4+l1*.3;if(hs(x>>1,y>>1,9)<.45){r=FA.gras;v=.7}}      // Reif in den Senken
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6||n===3)v-=.12;else if(m===2||m===6||m===3)v+=.1;else if(m===1||m===4)v-=.08}}
   if(m<4&&z[7]>-52)v-=.17*(1+z[7]/52);                                                                               // Ruß um die Raucherecke
   var df=y-F0[x];if(df<34)v-=.24*(1-df/34);v+=z[4]-(m<2&&z[6]>.5?(z[6]-.5)*1.1:0);var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Fußabdruck: weiter Schritt = Eile
function sohle(x,y,dx,dy,f,barf){function ab(p,q,rx,ry){var X=x+dx*p-dy*q,Y=y+(dy*p+dx*q)*.86,e=abs(dx);oval(X,Y,rx*e+ry*(1-e),(ry*e+rx*(1-e))*.86,function(a,c,u,v){ton(a,c,v<-.3?f-.08:f)})}ab(3,0,6,3.8);ab(-6,0,3.2,3);if(barf)for(var i=-2;i<3;i++)ab(11-abs(i),i*2,1.5,1.2)}
function gang(p,weit,f,barf){var l=0,i,X=null,Y,n=0;for(i=1;i<p.length;i++)l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);kurve(p,function(x,y){if(X==null){X=x;Y=y;return}var dx=x-X,dy=y-Y,d=hypot(dx,dy);if(d<weit)return;dx/=d;dy/=d;X=x;Y=y;var s=n++&1?1:-1,cx=x-dy*8*s,cy=y+dx*7*s,m=mat(cx,cy);if(m>4&&m!==6)return;sohle(cx,cy,dx,dy,f,barf)},l|0)}
function nadel(x,y,a,l,c){for(var j=0;j<l;j++){var X=x+cos(a)*j,Y=y+sin(a)*j*.6;P(X,Y,c);if(j&1)ton(X+1,Y+1,.78)}}
function tropf(x,y,r){oval(x+r*.4,y+r*.5,r*1.2,r*.8,function(a,b){ton(a,b,.72)});oval(x,y,r*1.15,r*.8,function(a,b,u,v,q){P(a,b,HA[q>.7?(u+v>.3?4:1):u+v<-.5?6:u+v>.5?4:3])});P(x-r*.4,y-r*.4,HA[7])}
function zapfen(x,y,k){var m=hs(k,1,2)<.5?-1:1,g=4+hs(k,2,2)*2.6;oval(x+2,y+3,g*1.5,g*.8,function(a,b){ton(a,b,.66)});oval(x,y,g*1.5,g,function(a,b,u,v,q){var f=((a*m+b+k)%4+4)%4<1||((a*m-b*2+k)%5+5)%5<1;P(a,b,T(E.fuchs,.42-v*.22-u*m*.1-(f?.24:0)+(q>.8?-.1:0),a,b))})}
// Harzlache: ein Haufen runder Zungen, zähflüssig. Dunkler Rand, unten rechts leuchtet es durch, oben links spiegelt der Himmel
function lache(cx,cy,rx,ry,k){var X0=ceil(rx*1.5),Y0=ceil(ry*1.6),W=X0*2+1,h=Y0*2+1,f=new Float32Array(W*h),B=[[0,0,.62]],i,x,y;for(i=0;i<7;i++){var a=(i+hs(i,k,1)*.8)/7*TAU,d=.42+hs(i,k,2)*.42;B.push([cos(a)*d,sin(a)*d,.26+hs(i,k,3)*.2])}
 for(y=0;y<h;y++)for(x=0;x<W;x++){var u=(x-X0)/rx,v=(y-Y0)/ry,q=0;for(i=0;i<8;i++){var p=B[i],e=((u-p[0])*(u-p[0])+(v-p[1])*(v-p[1]))/(p[2]*p[2]);if(e<6)q+=exp(-e)}f[y*W+x]=q+(rau((x+cx)/9,(y+cy)/6,k+5)-.5)*.1-.42}
 for(y=2;y<h-2;y++)for(x=2;x<W-2;x++){var o=y*W+x,t=f[o],X=cx-X0+x,Y=cy-Y0+y,m=mat(X,Y);if(m===9||m===5)continue;if(t<=0){if(f[o-W*2-2]>0)ton(X,Y,.62);else if(t>-.09)ton(X,Y,.84);continue}
  var gx=f[o+2]-f[o-2],gy=(f[o+W*2]-f[o-W*2])*.8,n=hypot(gx,gy)||1,l=-(gx*.55+gy*.83)/n,ra=min(1,t/.36);v=.52-ra*.12+(1-ra)*(l>0?l*.46:l*.14)+(rau(X/40,Y/9,k+6)-.5)*.22;if(t<.045)v=l>.2?.42:.06;else if(t>.1&&t<.21&&l<-.72&&rau(X/15,Y/9,k+7)>.36)v=.95;else if(t>.3&&rau(X/26+Y/14,Y/3.2,k+8)>.8)v+=.3;
  var g=Z[Y*B0+X];P(X,Y,T(HA,v,X,Y));if(v<.8)misch(X,Y,g,.08+ra*.13);MAT[Y*B0+X]=7}
 for(i=0;i<rx*.16;i++){x=cx+zf(i,k,9)*rx*1.3;y=cy+zf(i,k,10)*ry*1.2;if(mat(x,y)===7)nadel(x,y,hs(i,k,11)*TAU,5+hs(i,k,12)*4,E.kru[1+(i&1)])}
 for(i=0;i<4;i++){a=hs(i,k,13)*TAU;x=cx+cos(a)*rx*1.2;y=cy+sin(a)*ry*1.35;if(mat(x,y)<5)tropf(x,y,2+hs(i,k,14)*3)}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,s=S.s,schnee=b.schnee,a;
 for(i=0;i<8000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y+1,.8)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 for(i=0;i<150;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.2,C.stein,i)}
 // Wurzeln laufen von den Rändern herein, halb im Nadelteppich
 for(i=0;i<9;i++){var li=i%2,X0=li?B0-60-z()*60:60+z()*60,Y0=560+i*88+z()*30;if(S.w===(li?2:4))continue;for(j=0;j<130+z()*90;j++){x=X0+(li?-1:1)*j;y=Y0+sin(j/23+i)*9+j*.1;if(rau(j/16,i,s+4)<.34||mat(x,y)>4)continue;a=5-j*.022;for(var e=-a;e<=a;e++)P(x,y+e,T(E.kru,.56-e/a*.26+zf(j>>2,e|0,i)*.2,x,y+e));ton(x,y+a+1,.6);ton(x,y+a+2,.76)}}
 // Raucherecke: ein Brandfleck mit Trümmern
 S.KR.forEach(function(q,n){for(i=0;i<60;i++){a=hs(i,n,s+20)*TAU;var r0=.2+hs(i,n,21)*.4,r1=r0+.2+hs(i,n,22)*.5,f=i&1?.66:1.2;for(var r=r0;r<r1;r+=.006){x=q[0]+cos(a)*q[2]*r;y=q[1]+sin(a)*q[3]*r;m=mat(x,y);if(m<5)ton(x,y,f)}}});
 // Karrenrille, daneben die Tropfspur: jeder Topf verliert unterwegs etwas
 for(i=0;i<1500;i++){p=wegpunkt(i/1500);for(var q0=-1;q0<2;q0+=2){x=p[0]+q0*13+sin(i/90)*5;y=p[1]+q0*5;m=mat(x,y);if(m>4||rau(i/60,q0+3,s+3)<.3)continue;for(j=-2;j<=2;j++)ton(x+(i<420||i>1000?j:0),y+(i<420||i>1000?0:j),j<0?.76:j<2?.84:1.1)}}
 S.PF.forEach(function(q,k){if(k>2&&hs(k,s,42)<.16)return;if(S.w>1&&S.R.nass(q[0],q[1])>-q[2]-20||S.weg&&abs(q[1]-S.weg(q[0]))<54)return;lache(q[0],q[1],q[2],q[3],k*17+s%50);q[4]=1});
 for(i=0;i<46;i++){p=wegpunkt((i+z()*.7)/46);x=p[0]+26+zf(i,1,s)*22;y=p[1]+zf(i,2,s)*16;if(mat(x,y)<5)tropf(x,y,1.6+z()*z()*5)}
 // Der Kunde aus der großen Lache: Schuhe blieben hier, der Rest ging in Etappen
 gang([[1020,424],[1060,560],[1010,760],[1060,900],[1130,948]],30,.7);gang([[1196,958],[1290,908],[1400,872],[1560,866],[1740,838],[1900,816],[2076,806]],36,.64,1);gang([[690,404],[740,520],[640,700],[560,900]],30,.76);gang([[1490,404],[1400,520],[1500,700],[1700,820]],32,.78);
 // Nadelteppich: einzelne helle Nadeln, in Wehen; in der Mitte ruhiger
 for(i=0;i<FA.n*(schnee?.5:1);i++){x=z()*B0;y=352+z()*1086;m=mat(x,y);if(m>4||m===1&&i%5||m===2&&i%3)continue;var mi=hypot((x-1040)/900,(y-800)/480);if(z()>.24+mi*.7+(rau(x/90,y/50,s+97)-.5)*1.3)continue;nadel(x,y,z()*TAU,5+z()*5,FA.streu[(z()*(mi<.5?4:5))|0])}
 for(i=0;i<170;i++){x=z()*B0;y=360+z()*1070;mi=hypot((x-1040)/900,(y-800)/480);if(mat(x,y)>4||z()>.25+mi)continue;zapfen(x,y,i)}
 for(i=0;i<4200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>0||i%60))continue;var n=3+z()*3|0,h=(TR?8:5)+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 // Farn oder Trockengras am Waldfuß
 for(i=0;i<130;i++){x=z()*B0;y=fuss(x)+2+z()*12;h=12+z()*16;for(j=0;j<7;j++){var w=(j-3)*.34;for(a=0;a<h;a++){var X=x+w*a+w*a*a/h*.5,Yy=y-a*(1-abs(w)*.35)+a*a/h*abs(w)*.5;P(X,Yy,FA.gras[min(6,1+(a/h*4|0)+(j&1))]);if(a%3===0&&!TR){P(X-2,Yy+1,FA.gras[2+(j&1)]);P(X+2,Yy+1,FA.gras[1+(j&1)])}}}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
function stiefel(x,y,o){ka(x-6,y-20,10,16,LE[4]);ka(x-6,y-20,3,16,LE[5]);ka(x-6,y-6,18,7,LE[3]);ka(x-6,y+1,18,1,LE[0]);ka(x-6,y-20,10,2,LE[6]);if(o){ka(x-1,y-22,5,5,0);ka(x+2,y-17,3,3,0)}}
function hemd(x,y,w,h,r,zug,k){for(var j=0;j<h;j++){var t=j/h,b=t<.3?w*(1.02-max(0,t-.12)*.5):w*(.56+t*.08);for(var i=-ceil(b);i<=b;i++){var a=abs(i)/w;if(t<.3&&a>.62&&j<(a-.62)*h*.34||j<5&&a<.2&&j<5-a*18||j>h-2-hs(i>>2,k,1)*4)continue;pu(x+i+zug*j,y+j,T(r,.6-i/w*.18-t*.1+(sin(i/3.6+j/19+k)>.6?.12:0)+ro(i/5,j/6,k)*.3-(abs(a-.56)<.03&&t>.12?.16:0),i+90,j+90))}}}
function hose(x,y,w,h,r,k){for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){if(j>h*.3&&abs(i)<1+(j-h*.3)*.1||j>h-hs(i>>2,k,1)*4)continue;pu(x+i,y+j,T(r,.58-i/w*.16+(j<4?.14:0)+ro(i/4,j/8,k)*.3,i+90,j+90))}}
function handschuh(x,y,r,d){d=d||1;ka(x-4,y-8,9,8,r[3]);ka(x-4,y-8,3,8,r[4]);for(var i=0;i<4;i++)ka(x-4+i*2.4,y-(d>0?13:-1)+(i%2),2,5,r[4]);ka(x+5,y-7,3,3,r[3])}
// Harzklumpen mit Glanzpunkt; Faden: oben und unten dick, in der Mitte dünn
function gold(x,y,a,b,k,v){k=(k|0)+9;for(var Y=-ceil(b*1.1);Y<=b*1.1;Y++)for(var X=-ceil(a*1.1);X<=a*1.1;X++){var u=X/a,w=Y/b,q=u*u+w*w-ro(X/(a*.5+2),Y/(b*.5+2),k)*.4;if(q>1)continue;var l=(v||.44)+(u*.5+w*.7)*.26-(q>.76&&u+w<.5?.24:0)+(q>.6&&u+w>.7?.12:0);if(b>2.6&&hypot(u+.5,(w+.52)*1.4)<.17)l=1;pu(x+X,y+Y,T(HA,l,x+X+90,y+Y+90))}}
function faden(x,y,x2,y2,h){var n=ceil(hypot(x2-x,y2-y));for(var i=0;i<=n;i++){var t=i/n,d=abs(t-.5)*2,X=x+(x2-x)*t,Y=y+(y2-y)*t+sin(t*3.14)*(h||0);ka(X,Y,d>.72?3:d>.4?2:1,1,HA[d>.7?4:5]);if(d>.4)pu(X,Y,HA[6])}}
function tropfen(x,y,l){for(var i=0;i<l;i++){var e=l-i<5;ka(x-(e?1:0),y+i,e?3:2,1,HA[i%7===0?6:4])}ka(x,y+l-4,1,2,HA[7]);pu(x,y+l,HA[2])}
function topf(x,y,g,k){for(var j=0;j<g*1.5;j++){var t=j/(g*1.5),w=g*(1.06-t*.42);for(var i=-ceil(w);i<=w;i++)pu(x+i,y-g*1.5+j,T(E.ton,.64-i/w*.26-(t<.14?-.14:0)-(abs(t-.3)<.06?.16:0)-(t>.86?.14:0)+ro(i/3,j/3,k|0)*.16,i+60,j+60))}
 for(j=-2;j<=2;j++)for(i=-g;i<=g;i++)if(i*i/(g*g)+j*j/5<1)pu(x+i,y-g*1.5+j,HA[j<0?3:i<-g*.2?6:4]);tropfen(x+g*.5|0,y-g*1.4,g*.9|0)}
// Kiefernstamm: Plattenborke, unten graubraun, oben fuchsrot
function kstamm(h,w0,k,bi,o){o=o||{};var n=max(2.3,w0/8),rh=9+w0*.16;for(var y=-h;y<26;y++){var q=-y/(o.H||h),w=w0*(1-.36*q)+(y>-46?pow((y+46)/46,2.2)*w0*.5:0),m=bi*q*q;if(y>4)w*=max(0,1-(y-4)/22);
  for(var x=floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,za=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+ro(y/6,u>0?1:9,k)*.12||y>4+za+(1-abs(u))*8)continue;if(o.zack&&y<-h+hs(floor(x/4),k,7)*30+abs(x-m)*.5)continue;
   var X=(u*(1+u*u*.2)+1.3)*n+ro(y/19,x/30,k+2)*.9,Y=(y+900+ro(x/8,y/9,k+3)*rh*.8)/rh,re=floor(Y),fy=Y-re,c0=X+hs(re,1,k)*.9,c=floor(c0),fx=c0-c,ob=q+ro(x/10,y/16,k+4)*.34>.5,v=.57-u*.3+zf(c,re,k+5)*.24+ro(x/3,y/6,k)*.26-(y>8?.1:0);
   if(fx<(ob?.1:.17)||fy<(ob?.1:.15))v-=.25;else if(fx<.3||fy<.28)v+=.07;pu(x,y,GN&&!o.moos&&u<.4&&q<.4&&ro(x/10,y/16,k+6)+(y>-40?.16:0)-q*.5>.2?T(E.moos,v,x+400,y+600):T(ob?E.fuchs:E.kru,v,x+400,y+600))}}}
// Fischgräten: Borke weg, schräge Kerben zur Mittelrinne, darin läuft es. yo oben, yu unten; darunter hängt der Topf
function schnitt(cx,yo,yu,w,k,g){var a,x,y,te=max(8,w*.34);for(y=yo-3;y<yu+3;y++){var b=w*sqrt(min(1,max(.05,(y-yo+5)/(w*.45))));for(x=-ceil(b)-3;x<=b+3;x++){a=abs(x);if(a>b||y>=yu){pu(cx+x,y,T(E.kru,x<0?.12:.5,x+90,y+500));continue}
  var s=(y+500+a*.78)/te,f=s-floor(s),alt=(y-yo)/(yu-yo),v=.62-x/w*.14-alt*.16+ro(x/3,y/12,k)*.34,r=E.splint;if(f<.3){v-=.44;if(ro(x/7,floor(s)*3,k+2)>-.1){r=HA;v=.2+f*1.9}}else if(f<.44)v+=.2;else if(ro(x/2.4,y/40,k+4)>.2){r=HA;v=.5+ro(x/3,y/9,k)*.6}if(a<max(1.6,w*.1)+ro(y/9,x>0?1:5,k)*3){r=HA;v=x<0?.8:.5}else if(a>b-2)v-=.16;pu(cx+x,y,T(r,v,x+90,y+500))}}
 if(g){ka(cx-g*.8,yu-1,g*1.6,3,EI[4]);ka(cx-g*.8,yu-1,g*1.6,1,EI[6]);tropfen(cx,yu+1,g*.9|0);topf(cx,yu+g*2.3,g,k)}}
function faessl(x,y,w,h,voll,k){for(var j=0;j<h;j++){var b=w*(.84+.16*sin(j/h*3.14));for(var i=-ceil(b);i<=b;i++){var t=j/h;pu(x+i,y-h+j,T(abs(t-.2)<.06||abs(t-.8)<.06?EI:HO,.62-i/b*.26-(((i+60|0)%6)===0?.17:0)+ro(i/3,j/12,k)*.2,i+70,j+70))}}
 for(j=-4;j<=4;j++)for(i=-w;i<=w;i++){var q=i*i/(w*w*.74)+j*j/16;if(q<1)pu(x+i,y-h+j,q>.72?HO[j<0?4:7]:voll?T(HA,.46-i/w*.16+(j<-1&&i<0?.3:0),i+70,j+70):DK[j<0?1:3])}
 if(voll){tropfen(x-w*.4|0,y-h+2,h*.5|0);if(k&1)tropfen(x+w*.45|0,y-h+3,h*.3|0)}}
// liegendes Fass von vorn
function boden1(x,y,r,k){for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var d=hypot(X,Y)/r;if(d>1)continue;pu(x+X,y+Y,T(d>.86?EI:HO,d>.86?.62-X/r*.2-Y/r*.24:.62-(d>.76?.3:0)-X/r*.08-Y/r*.14-((X+99)%9===0?.2:0)+ro(X/2,Y/14,k)*.26,x+X+300,y+Y+300))}}
function bank1(x,y,b){br(x-b,y-20,x+b,y-21,9,HO,.66,x+300|0,{nagel:[6,b*2-8]});br(x-b+9,y,x-b+9,y-16,6,HO,.46,1);br(x+b-9,y,x+b-9,y-16,6,HO,.4,2)}
function setzling(x,y,h){br(x,y,x,y-h,3,E.fuchs,.5,1);for(var l=0;l<4;l++)for(var i=-9;i<=9;i++){var a=abs(i)/(10-l*1.8);if(a<1)for(var j=0;j<6;j++)if((i+j+l)&1||j<3)pu(x+i,y-h*.4-l*h*.2+a*5-j,T(E.kie,.5-i*.02+j*.05,x+i+50,y+j+90))}}

// ── Bäume ──
var DAB=['10101,01110,11111,01110','01010,11111,10101','1010,0111,1111,0101','00101,11110,01111,10100'].map(function(s){return s.split(',')});
function krone(B,r,k,grund){var y0=1e9,y1=-1e9,n=0;B.forEach(function(q){y0=min(y0,q[1]-q[3]);y1=max(y1,q[1]+q[3])});
 B.forEach(function(q,i){function licht(u,v,y){return grund-u*.2-v*.28-(y-y0)/(y1-y0)*.16-(u*u+v*v>.6&&u*.4+v>.2?.12:0)}
  for(var y=floor(q[1]-q[3]);y<q[1]+q[3];y++)for(var x=floor(q[0]-q[2]);x<q[0]+q[2];x++){var u=(x-q[0])/q[2],v=(y-q[1])/q[3];if(u*u+v*v<.9+ro(x/9,y/8,k+i)*.5)pu(x,y,T(r,licht(u,v,y)-.16+ro(x/8,y/6,k+7)*.2,x+400,y+600))}
  var m=round(q[2]*q[3]/6.5);for(var j=0;j<m;j++){n++;v=-1.04+2.08*(j+hs(n,k,1))/m;var w=sqrt(max(.03,1.1-v*v));u=(hs(n,k,2)*2-1)*w;x=q[0]+u*q[2];y=q[1]+v*q[3];var l=licht(u,v,y)+zf(n,k,3)*.3+ro(x/15,y/11,k+9)*.22,D=DAB[n%4],s=hs(n,k,4)<.5;
   for(var a=0;a<D.length;a++)for(var c=0;c<D[a].length;c++)if(D[a][s?D[a].length-1-c:c]==='1')pu(x+c-2,y+a-1,T(r,l+(a===0?.1:a===D.length-1?-.13:0),(x|0)+400,(y|0)+600))}})}
function stamm(h,w0,r,k,bi,mo){for(var y=-h;y<26;y++){var q=-y/h,w=w0*(1-.3*q)+(y>-46?pow((y+46)/46,2.2)*w0*.62:0),m=bi*q*q;if(y>4)w*=max(0,1-(y-4)/22);
  for(var x=floor(m-w-3);x<=m+w+3;x++){var u=(x+.5-m)/w,za=y>2?hs(x>>3,k,3)*13:0;if(abs(u)>1+(rau(y/7+90,u>0?1:9,k)-.5)*.12||y>4+za+(1-abs(u))*8)continue;var f=rau((x-m)/w*4.6+rau(y/26+90,x/30+90,k+2)*1.6+40,y/24+90,k+1),v=.56-u*.3+(f-.5)*.46-max(0,q-.7)*.5-(y>8?.1:0)-(f<.3?.12:0);
   pu(x,y,mo&&u<.5&&rau(x/10+90,y/16+90,k+5)+(y>-50?.22:0)-q*.5>.62?T(E.moos,v,x+400,y+600):T(r,v,x+400,y+600))}}}
function ast(ax,ay,bx,by,w,r,k){br(ax,ay,bx,by,w,r,.46,k,RU)}
var BAEUME={
 // Kiefer: hoher roter Stamm, oben Nadelwolken; jede hat ihre Fischgräten und ihren Topf
 kiefer:function(k,v){var h=292+hs(k,1,1)*44,bi=zf(k,2,1)*50,B=[],Q=[],i,w=17+v*2;for(i=0;i<4;i++)B.push([bi*.9+zf(k,i,3)*70,-h+26-i*20,42,19]);krone(B,E.kie,k,.36);kstamm(h,w,k,bi);
  [[-1,.62,60],[1,.7,66],[-1,.8,52],[1,.88,44]].forEach(function(q,i){ast(bi*q[1]*q[1],-h*q[1],bi*q[1]+q[0]*q[2],-h*q[1]-26-i*6,7-i,E.fuchs,k+i);Q.push([bi*q[1]+q[0]*(q[2]+6),-h*q[1]-32-i*6,34-i*2,16],[bi*q[1]+q[0]*(q[2]-26),-h*q[1]-44-i*6,28,14])});Q.push([bi,-h-18,38,20],[bi+zf(k,9,3)*40,-h-34,26,14]);Q.sort(function(p,q){return p[1]-q[1]});krone(Q,E.kie,k+20,.6);schnitt(bi*.25,-196-v*8,-112,w*.74,k,8)},
 // Schirmpinie für die trockenen Gegenden
 pinie:function(k,v){var h=236+hs(k,1,1)*50,bi=zf(k,2,1)*50,B=[],i,w=18+v*2;kstamm(h,w,k,bi);[-84,-40,6,46,88].forEach(function(x,i){ast(bi*.6,-h*.72,bi+x,-h-10-(i%2)*12,8,E.fuchs,k+i)});for(i=0;i<9;i++)B.push([bi+(i-4)*29+hs(k,i,2)*12,-h-18-sin(i/8*3.14)*24+hs(k,i,3)*10,33,16]);krone(B,E.pin,k,.42);B=[];for(i=0;i<7;i++)B.push([bi+(i-3)*32+hs(k,i,5)*14,-h-38-sin(i/6*3.14)*24,31,14]);krone(B,E.pin,k+5,.62);schnitt(bi*.25,-196-v*8,-112,w*.74,k,8)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.kru,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 kahl:function(k){var r=E.grau,h=210;stamm(h,15,r,k,20);(function zweig(x,y,a,l,w,t){var X=x+cos(a)*l,Y=y+sin(a)*l;br(x,y,X,Y,max(2,w),r,.46,k+t,RU);if(t>3)return;for(var i=0;i<3;i++)zweig(x+(X-x)*(.6+i*.2),y+(Y-y)*(.6+i*.2),a+(i-1)*.62+zf(k*7+t,i,x|0)*.4,l*(.72-i*.03),w*.62,t+1)})(18,-h+16,-1.6,56,11,0)}};

// ── Große Dinge ──
var DING={
 // Kinderstube: Zaun, drei Setzlinge, jeder hat schon seinen Becher
 stube:function(d,b){var i;[-84,0,84].forEach(function(x,i){setzling(x*.8,-12,[54,70,60][i]);ka(x*.8-4,-27,9,8,E.ton[4]);ka(x*.8-4,-27,9,2,HA[5]);ka(x*.8-4,-20,9,1,E.ton[1]);tropfen(x*.8|0,-34,7)});
  for(i=0;i<17;i++)br(-120+i*15,3,-120+i*15+zf(i,1,d.k)*3,-24-hs(i,2,d.k)*7,7,BB,.6+zf(i,3,d.k)*.2,i,{spitz:5});br(-126,-7,126,-8,4,BB,.46,30);br(-126,-17,126,-18,4,BB,.5,31);
  balken(-66,2,-66,-92,7,.5,1);balken(66,2,66,-92,7,.42,2);ta(0,-116,152,30,Z1('stube1','stube2'),{k:d.k%40,schief:-.02});
  // Schaukel am Schild? Nein: eine Rassel aus Zapfen
  se(48,-88,48,-74,0,2);kl(48,-69,5,7,E.kru,{v:.6,rau:.2})},
 // Hütte des Harzers: dicht ist sie, das muss man ihr lassen
 huette:function(d,b){var i,x,y,f=HF;for(i=0;i<9;i++){var Y=-8-i*15;br(-118,Y,118,Y+zf(i,1,d.k)*2,16,f.holz,.5+zf(i,2,d.k)*.12-i*.008,d.k+i,RU);kl(-119,Y,7,7.6,HO,{v:.72,rau:.06,k:i});kl(119,Y,7,7.6,HO,{v:.6,rau:.06,k:i+9})}
  // Harz zwischen den Balken, es quillt
  for(i=0;i<26;i++){x=-108+hs(i,3,d.k)*216;if(abs(x+8)<34)continue;y=-16-(hs(i,4,d.k)*8|0)*15;br(x,y,x+10+hs(i,5,d.k)*24,y,3,HA,.5,i);if(i%3===0)tropfen(x+6|0,y,6+hs(i,6,d.k)*12|0)}
  for(y=-104;y<4;y++)for(x=-34;x<20;x++)pu(x,y,T(DK,.1,x+90,y+120));for(i=0;i<4;i++)br(-28+i*14,2,-28+i*14,-102,14,f.brett,.48+zf(i,7,d.k)*.16,i+40);br(-34,-26,20,-27,8,f.brett,.42,45,{nagel:[6,46]});br(-34,-80,20,-81,8,f.brett,.46,46,{nagel:[6,46]});
  br(-40,4,-39,-108,9,f.holz,.58,3,RU);br(26,4,25,-108,9,f.holz,.44,4,RU);br(-46,-110,32,-111,10,f.holz,.6,5,RU);
  // Tür zugeklebt; der Handschuh hängt noch am Griff, am Boden liegt die Brechstange, verbogen
  for(i=0;i<9;i++)gold(23,-8-i*11,4,6,i);ka(8,-54,9,4,EI[5]);handschuh(12,-46,LE);faden(16,-46,24,-40,3);for(i=0;i<20;i++)ka(34+i*1.6,-3-sin(i/6)*7,3,3,EI[4+(i&1)]);
  ka(56,-86,34,32,DK[1]);for(y=-84;y<-56;y++)for(x=58;x<88;x++)pu(x,y,T(E.gelb,.42+ro(x/7,y/7,4)*.8,x,y+100));br(73,-54,73,-87,3,f.holz,.5,6);br(56,-70,90,-71,3,f.holz,.5,7);br(52,-54,94,-55,6,f.holz,.62,8);br(52,-88,94,-89,5,f.holz,.6,9);
  H.dach(0,-222,300,86,C.rinde,d.k,{oben:196,lage:17,stueck:15,halm:4});br(-96,-222,98,-224,9,f.holz,.56,10,RU);
  for(i=0;i<13;i++){x=-140+i*23+zf(i,8,d.k)*10|0;tropfen(x,-134,8+hs(i,9,d.k)*20|0)}gold(-30,-196,17,6,2,.6);tropfen(-36,-194,24);tropfen(-24,-193,15);
  ta(-8,-134,92,28,Z1('huette1','huette2'),B2(d.k%30,.02));ta(76,-40,84,28,Z1('huette3','huette4'),B2(7,-.03))},
 // Blutbank der Bäume
 bank:function(d,b){balken(-94,5,-92,-196,11,.52,d.k);balken(94,5,92,-196,11,.42,d.k+1);for(var i=0;i<9;i++)br(-102,-40-i*16,102,-40-i*16,17,HF.brett,.24+hs(i,2,d.k)*.1,d.k+i+2,{zack:3,nagel:[12,190]});
  H.dach(0,-208,232,26,HF.dach,d.k,{oben:200,lage:11});ta(0,-178,164,30,Z1('bank1','bank2'),{k:7});
  [['spender',0],['frei',1],['kekse',2]].forEach(function(q,n){var y=-126+n*30,c=n===1?C.rot[4]:E.kreide[3];H.wort(H.t(q[0]),-30,y-8,1,E.kreide[3]);H.wort(H.t(q[0]+'2'),64,y-8,1,c);ka(-90,y+12,180,1,E.kreide[0]);
   if(!n){for(i=0;i<9;i++)ka(-82-(i>>1),y-8+i,1+(i>>1)*2,1,E.moos[5]);ka(-83,y+1,3,4,E.fuchs[4])}else if(n===1){ka(-85,y-3,7,7,E.kreide[1]);for(i=0;i<4;i++)ka(-85+i*2,y-8+(i&1),1,6,E.kreide[2])}else{kl(-82,y,6,6,C.stroh,{v:.6,rau:.05});ka(-84,y-2,2,2,DK[1]);ka(-81,y+1,2,2,DK[1])}});
  // Dankurkunde, unterschrieben von einem Eimer
  topf(-62,-2,11,1);ka(34,-22,30,22,KN[5]);ka(34,-22,30,2,KN[6]);for(i=0;i<3;i++)ka(38,-17+i*4,[22,18,12][i],1,KN[1]);kl(58,-5,3,3,C.rot,{v:.6,rau:0})},
 // Spender Nr. 1: zwei Zapfstellen, eine vernarbte, eine hölzerne Rinne ins Fass
 riese:function(d,b){var i,B=[],Q=[],r=TR?E.pin:E.kie,k=d.k%90+3;[-250,-170,-90,90,170,250].forEach(function(x,i){B.push([x*.9,-352-(i%2)*16,58,24])});krone(B,r,k,.34);
  ast(-30,-268,-236,-366,20,E.fuchs,k);ast(28,-280,232,-372,19,E.fuchs,k+1);ast(-120,-312,-150,-392,10,E.fuchs,k+2);ast(120,-320,166,-398,10,E.fuchs,k+3);
  kstamm(430,66,k,10,{H:560});for(i=0;i<8;i++)Q.push([[-262,-206,-150,-96,102,152,212,262][i],-350-(i%3)*15,48,21]);krone(Q,r,k+20,.6);
  schnitt(-4,-262,-94,41,k,17);schnitt(-60,-150,-70,15,k+3,9);schnitt(53,-196,-108,14,k+5,9);
  // Überwallte Narbe von früher, das Holz wollte zumachen
  for(i=0;i<TAU;i+=.05)kl(40+cos(i)*8,-262+sin(i)*17,3,3,E.fuchs,{v:.6-cos(i)*.12-sin(i)*.12,rau:.1,k:i*20|0});ka(36,-272,7,20,E.splint[1]);
  // Rinne vom Topf ins Fass
  br(10,-61,92,-38,9,HO,.5,1);br(10,-63,92,-41,3,HA,.7,2);faessl(104,3,20,34,1,3);tropfen(96,-38,8);tropfen(-14,-50,16);
  for(i=0;i<9;i++)gold(-52+i*13,3+zf(i,1,k)*8,8+hs(i,2,k)*8,3.4,i,.5);
  ta(0,-318,176,40,[[H.t('riese1'),2],[H.t('riese2'),1]],{k:d.k%40+3,schief:-.015});balken(-122,5,-122,-46,7,.5,4);ta(-122,-72,112,30,Z1('riese3','riese4'),B2(6,.02));laterne(64,-96,1);ast(48,-104,70,-102,4,HO,1);
  // Trinkgeld
  faessl(158,5,10,15,0,5);ta(158,-24,46,13,Z1('trink'),B2(9,-.03));ka(164,3,3,2,C.bronze[6])},
 // Nicht anlehnen. Einer hat es getan, man sieht noch genau, wer
 lehn:function(d,b){var i,x,y,k=d.k%80+4,W=54,B=[],r=TR?E.pin:E.kie;[[-70,-366],[74,-372],[-110,-352],[108,-352]].forEach(function(q){B.push([q[0],q[1],46,21])});ast(-20,-276,-94,-354,14,E.fuchs,k);ast(20,-290,92,-358,13,E.fuchs,k+1);kstamm(430,W,k,-8,{H:560,moos:1});krone(B,r,k,.56);
  var A=[[0,-88,0,-50,13],[-9,-46,-13,-4,6.5],[9,-46,14,-4,6.5],[-12,-86,-35,-106,5],[-35,-106,-37,-126,4.6],[12,-86,34,-72,5],[34,-72,37,-54,4.6]];
  function drin(x,y){var e=9.6-hypot(x,(y+114)*.9);A.forEach(function(g){var c=g[2]-g[0],f=g[3]-g[1],u=((x-g[0])*c+(y-g[1])*f)/(c*c+f*f);u=u<0?0:u>1?1:u;e=max(e,g[4]-hypot(x-g[0]-c*u,y-g[1]-f*u))});return e}
  for(y=-158;y<2;y++)for(x=-52;x<=52;x++){var e=drin(x,y)+ro(x/4,y/4,k)*1.6,q=ro(x/9,y/26,k+1),w=48*(1-pow(max(0,(abs(y+78)-52)/34),2)*.6)+q*16+min(0,y+30)*-.02;if(abs(x)>w||y<-150+q*20)continue;if(e>0){if(e<1.6)pu(x,y,HA[0]);continue}var v=.42-x/52*.22+(sin(x/2.3+ro(x/6,y/30,k)*6)>.55?.16:0)+q*.5-(e>-2.4?-.24:0);pu(x,y,T(HA,v,x+90,y+300))}
  for(i=0;i<11;i++)tropfen(-42+i*8,-14+zf(i,1,k)*10|0,8+hs(i,2,k)*9|0);
  // Hut und Knöpfe blieben da, zwei Fäden auch
  kl(0,-128,17,4,LE,{v:.46,rau:.04});kl(0,-135,10,9,LE,{v:.5,rau:.04,unten:-128});ka(-9,-132,19,3,C.rot[3]);[-82,-70,-58].forEach(function(y){ka(-1,y,3,3,C.bronze[6]);pu(1,y+2,C.bronze[2])});stiefel(-16,3);stiefel(12,3);faden(-13,-6,-15,2);
  ta(2,-198,166,42,[[H.t('lehn1'),2],[H.t('lehn2'),1]],{k:d.k%40,schief:.02})},
 // Echter Bernstein, drei Wochen alt
 regal:function(d,b){var i;balken(-94,4,-94,-150,9,.5,d.k);balken(94,4,94,-150,9,.44,d.k+1);for(i=0;i<7;i++)br(-92,-30-i*17,92,-30-i*17,17,HF.brett,.18+hs(i,1,d.k)*.08,i+3);[-84,-20].forEach(function(y,i){br(-104,y,104,y-1,12,HF.brett,.6,i,{nagel:[12,192]})});
  H.dach(0,-172,218,26,HF.dach,d.k,{oben:188,lage:11});ta(0,-146,148,30,Z1('stein1','stein2'),B2(5));
  [-64,0,64].forEach(function(x,i){gold(x,-103,17,13,i+1,.6);gold(x,-39,[17,17,25][i],[13,13,16][i],i+5,.6);ta(x,-79,58,13,Z1('ware'+(i+1)),B2(i+2));ta(x+(i>1?3:0),-15,i>1?70:58,13,Z1('ware'+(i+4)),B2(i+6))});
  // Zahn, Ring, Löffel, Daumennagel, Würfel und ein Loch mit Flügelspuren
  ka(-67,-108,6,8,KN[6]);ka(-67,-101,2,4,KN[5]);ka(-63,-101,2,4,KN[5]);for(i=0;i<TAU;i+=.2)pu(cos(i)*6,-103+sin(i)*5,EI[7]);ka(-1,-111,3,3,E.blau[5]);br(56,-98,68,-106,2,EI,.8,1);kl(70,-107,4,3,EI,{v:.8,rau:0});kl(-64,-39,6,4,KN,{v:.8,rau:0});ka(-68,-41,3,3,C.rot[4]);ka(-5,-45,10,10,KN[5]);ka(-3,-43,2,2,DK[1]);ka(1,-39,2,2,DK[1]);
  kl(64,-39,8,3,DK,{v:.3,rau:.1});kl(57,-46,8,2.4,DK,{v:.4,rau:0});kl(72,-46,8,2.4,DK,{v:.4,rau:0});br(76,-34,88,-28,3,HA,.2,3)},
 // In einem davon ist Ken
 faesser:function(d,b){var n=0,r,i,x,y;for(r=0;r<4;r++)for(i=0;i<4-r;i++,n++){x=-108+i*66+r*33;y=-28-r*56;br(x+24,y-13,x+4,y-3,54,HO,.3,n);boden1(x,y,29,n+d.k%50);kl(x,y+8,4,4,HO,{v:.4,rau:0});if(n%3!==1)tropfen(x,y+11,10+hs(n,1,d.k)*9|0);if(n%4===0)gold(x-16,y+24,10,4,n)}
  // Ken: ein Ärmel aus dem Spundloch, Kratzer von innen
  br(-42,-19,-26,-8,8,E.blau,.6,1);handschuh(-24,3,LE,-1);
  for(i=0;i<4;i++)ka(-52+i*3,-46,1,9,HO[8]);br(-150,4,-136,-14,10,HO,.5,2);br(132,4,118,-14,10,HO,.4,3);
  balken(-114,4,-114,-124,7,.5,5);ta(-114,-154,104,30,Z1('ken1','ken2'),B2(d.k%30,.03))},
 // Fundbrett: niemand hat je etwas abgeholt. Es geht nicht ab
 fund:function(d,b){var i;balken(-84,5,-84,-160,9,.5,d.k);balken(84,5,84,-160,9,.42,d.k+1);for(i=0;i<7;i++)br(-92,-42-i*16,92,-42-i*16,17,HF.brett,.36+hs(i,2,d.k)*.12,d.k+i,{zack:3,nagel:[10,172]});H.dach(0,-186,212,26,C.rinde,d.k,{oben:180,lage:12,stueck:12});ta(0,-160,136,18,Z1('fund'),{k:4});
  [[-60,-112],[-20,-116],[24,-112],[62,-110],[-56,-64],[-14,-62],[28,-66],[64,-62]].forEach(function(p,i){gold(p[0],p[1],15,11,i,.5);tropfen(p[0]-4,p[1]+9,9+i%3*4)});
  kl(-60,-116,13,3,LE,{v:.5,rau:0});kl(-60,-121,7,6,LE,{v:.5,rau:0});handschuh(-20,-108,E.blau);kl(24,-114,11,8,C.stroh,{v:.6,rau:.5});ka(55,-114,13,3,KN[6]);ka(55,-109,13,3,KN[6]);for(i=0;i<6;i++)ka(56+i*2,-111,1,2,C.rot[2]);
  br(-62,-74,-60,-56,8,E.leinen,.6,1);br(-60,-56,-50,-55,7,E.leinen,.6,2);br(-20,-54,-8,-68,3,HO,.7,3);kl(-7,-70,4,5,HO,{v:.7,rau:0});for(i=-7;i<8;i++)ka(28+i,-68+abs(i)*.4,1,4+(i&1),E.grau[4]);br(56,-54,70,-72,3,HO,.7,5);ka(66,-74,7,4,EI[6]);
  // Leiter lehnt daneben, sie kommt auch nicht mehr weg
  for(i=0;i<6;i++)br(94,-8-i*16,112,-9-i*16,4,HO,.6,i);br(94,4,92,-106,5,HO,.6,8,RU);br(112,4,110,-106,5,HO,.5,9,RU)},
 // Auf dem Platz: abgebrochener Spender. Eine Jacke hält ihn noch fest
 umarmer:function(d,b){var i,k=d.k%80+2;kstamm(168,30,k,5,{H:320,zack:1});ast(20,-128,60,-150,8,E.kru,2);ast(-18,-142,-44,-168,6,E.kru,3);schnitt(6,-150,-104,20,k,0);
  // die Jacke: Rücken zu uns, Ärmel um den Stamm
  for(var y=-98;y<-34;y++)for(var x=-22;x<=22;x++){var t=(y+98)/64,w=17+t*4+(t<.1?-4:0);if(abs(x)>w||y>-38+ro(x/3,1,k)*6)continue;pu(x,y,T(E.blau,.58-x/w*.18+(abs(x)<1?-.2:0)+(sin(x/3+y/16)>.7?.1:0)+ro(x/5,y/5,k)*.3,x+90,y+300))}
  br(-14,-90,-31,-79,12,E.blau,.6,4,RU);br(14,-90,31,-79,12,E.blau,.46,5,RU);[-1,1].forEach(function(s){gold(s*31,-77,5,9,s+3);tropfen(s*31,-70,14);faden(s*18,-40,s*24,-12,3)});ka(-7,-101,15,5,E.leinen[4]);
  gold(-20,-10,13,5,1);gold(22,-6,16,5,2);topf(-46,2,10,1);balken(66,4,66,-34,6,.5,6);ta(68,-62,92,28,Z1('arm1','arm2'),B2(d.k%30,.03))},
 // Siedekessel unter dem Dach
 siede:function(d,b){var i,x,y,f=HF;balken(-86,-26,-82,-138,8,.36,d.k);balken(86,-26,82,-138,8,.32,d.k+1);for(i=0;i<3;i++)br(-84,-30-i*15,84,-30-i*15,15,f.brett,.2+hs(i,1,d.k)*.1,i+3,{zack:4});
  for(i=0;i<4;i++)br(56,-4-i*9,86,-6-i*9,8,E.kru,.5+zf(i,3,2)*.2,i+8,RU);for(i=0;i<4;i++)kl(56,-4-i*9,4.4,4.4,E.splint,{v:.6,rau:.05});
  // Feuerstelle, Kessel aus Kupfer, Schaum am Rand
  for(i=0;i<9;i++)fels(-58+i*13,-6-abs(i-4)*-.6,10,8,i+30,.42);for(y=-30;y<0;y++)for(x=-42;x<=30;x++){var q=hypot((x+6)/36,y/30);if(q<1)pu(x,y,T(E.glut,.7-q*.55+ro(x/5,y/6,3)*.6,x+80,y+80))}
  for(y=-76;y<-20;y++){var t=(y+76)/56,w=50*sqrt(1-pow(t*.86,2.6))+(t<.08?3:0);for(x=-w;x<=w;x++)pu(x-6,y,T(EI,.42-x/w*.24-(t>.7?.3*(t-.4):0)+(abs(t-.16)<.03?-.2:0)+(x<-w*.4&&x>-w*.6?.18:0)+ro(x/6,y/5,k0(d))*.24,x+90,y+300))}
  for(y=-9;y<=9;y++)for(x=-52;x<=52;x++){q=x*x/2704+y*y/81;if(q<1)pu(x-6,-76+y,q>.86?EI[y<0?3:6]:T(HA,.5+(sin(x/6+y/2)>.8?.26:0)+ro(x/10,y/3,2)*.5-(y<-3?.16:0),x+90,y+90))}
  for(i=0;i<6;i++)tropfen(-50+[4,16,30,52,70,86][i],-70,[24,12,34,18,28,10][i]);
  // Kelle: der Handschuh rührt noch
  br(6,-78,36,-132,4,HO,.68,1,RU);handschuh(30,-116,LE);br(33,-126,42,-140,9,E.leinen,.6,2);
  for(i=0;i<3;i++)fels(-44+i*36,2,11,8,i+50,.52);
  balken(-98,6,-94,-146,11,.54,d.k+6);balken(98,6,94,-146,11,.44,d.k+7);balken(-104,-138,104,-140,10,.56,d.k+8);H.dach(0,-186,240,52,C.rinde,d.k,{oben:172,lage:17,stueck:13});ta(-2,-132,128,30,Z1('siede1','siede2'),B2(d.k%30,.015));laterne(78,-112,1);
  // gelöschte Kellen am Pfosten, Sieb
  br(-94,-60,-80,-62,3,EI,.6,3);kl(-78,-48,7,7,EI,{v:.44,rau:.05});ka(-79,-60,2,8,EI[5])},
 // Klebeprobe: Stuhl kopfüber am Balken, bestanden
 stuhl:function(d,b){var i;balken(-52,5,-50,-124,10,.54,d.k);balken(52,5,50,-128,10,.44,d.k+1);balken(-64,-122,64,-124,12,.58,d.k+2);
  for(i=0;i<5;i++)gold(-22+i*11,-114,8,5,i);[-22,18].forEach(function(x){br(x,-112,x+1,-84,5,HO,.6,x+30,RU)});br(-27,-84,25,-85,8,HO,.7,4);br(-24,-82,-25,-44,5,HO,.6,5,RU);br(21,-82,22,-44,5,HO,.5,6,RU);br(-26,-54,24,-55,7,HO,.62,7);br(-25,-68,22,-69,5,HO,.56,8);
  // darauf (darunter) klebt noch der Hosenboden
  kl(-2,-79,17,5,E.blau,{v:.56,rau:.2});kl(5,-79,5,3,E.leinen,{v:.7,rau:.1});faden(-10,-76,-12,-58);faden(8,-76,9,-30);kl(8,-3,12,4,E.leinen,{v:.5,rau:.2});ta(0,-34,108,28,Z1('probe1','probe2'),B2(d.k%30,-.02))},
 // Fackeln für die Nachtkämpfe: tauchen, abtropfen, hoffen
 fackeln:function(d,b){var i;balken(-54,4,-54,-84,8,.52,d.k);balken(54,4,54,-84,8,.44,d.k+1);br(-62,-76,62,-77,8,HO,.6,3,{nagel:[8,112]});for(i=0;i<6;i++){var x=-42+i*17;br(x,-72,x+zf(i,1,2)*4,-34,4,HO,.62,i,RU);kl(x,-32,6,10,i===4?E.russ:E.leinen,{v:.44,rau:.12,k:i});if(i!==4){gold(x+1,-28,5,6,i);tropfen(x,-22,5+i%3*5)}}
  faessl(-28,5,13,18,1,2);faessl(24,5,13,18,1,3);ta(0,-108,118,28,Z1('fackel1','fackel2'),B2(d.k%30,.02))},
 // Holzpolter: hier liegen die Spender im Ruhestand
 polter:function(d,b){var n=0,r,i,a;for(r=0;r<4;r++)for(i=0;i<5-r;i++,n++){var x=-46+i*25+r*12.5,y=-12-r*21;br(x+13,y-8,x+2,y-1,22,E.fuchs,.34,n);kl(x,y,12,11.4,E.splint,{v:.6+zf(n,2,d.k)*.12,rau:.05,k:n});for(a=0;a<TAU;a+=.17){du(x+cos(a)*4,y+sin(a)*3.8,.84);du(x+cos(a)*8,y+sin(a)*7.6,.86)}if(n%3===0){br(x-9,y+7,x+4,y+11,3,HA,.6,n);tropfen(x+3,y+9,7)}}
  balken(-68,3,-66,-88,8,.5,1);balken(72,3,71,-86,8,.42,2);ta(2,-40,118,28,Z1('polter1','polter2'),B2(d.k%30,-.02));kl(-66,-92,7,4,E.moos,{v:.5});
  // Blümchen
  for(i=0;i<5;i++){ka(60+i*4,-9-(i%2)*4,1,9,E.moos[4]);ka(59+i*4,-11-(i%2)*4,3,3,i&1?C.rot[4]:KN[6])}},
 stumpf:function(d){var g=d.axt?1.15:.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)br((i-2)*7*g,-8,(i-2)*17*g,3+(2-abs(i-2))*2,8*g,E.kru,.44,d.k+i,RU);br(0,2,0,-24*g,32*g,E.kru,.5,d.k,RU);kl(0,-24*g,16*g,7*g,E.splint,{v:.66,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)du(cos(a)*i*g,-24*g+sin(a)*i*.42*g,.82);for(i=0;i<3;i++)tropfen((-9+i*9)*g|0,-20*g+abs(i-1)*-1|0,8+hs(i,d.k,3)*8|0);
  if(d.axt){br(4,-28*g,30,-68*g,5,HO,.7,3,RU);kl(2,-29*g,10,6,EI,{v:.6,rau:.1});br(-46,4,-46,-34,5,HO,.5,4);ta(-42,-66,84,30,Z1('lohn1','lohn2'),B2(d.k%30,.03))}},
 // Enthaarung: schnell, gründlich, tief
 haar:function(d,b){var i,j;bank1(4,2,50);br(-40,-26,42,-27,9,E.leinen,.62,5,{zack:4});faessl(-60,4,12,20,1,2);
  balken(56,4,56,-78,7,.5,1);balken(-34,-24,-34,-62,6,.4,2);br(-40,-60,62,-62,4,HO,.6,3);[-22,0,22,42].forEach(function(x,i){for(j=0;j<26;j++)for(var a=0;a<11;a++)pu(x+a-5,-58+j,j<21+hs(a,x+50,2)*5?T(E.leinen,.6-a*.02+zf(a,j,i)*.2,x+a+60,j+90):0);gold(x,-46,4,8,i,.44);for(j=0;j<12;j++)ka(x-4+hs(j,i,4)*8,-53+hs(j,i,5)*14,1,4,[E.kru[1],C.stroh[4],E.grau[3],C.rot[2]][i])});
  ta(8,-92,116,28,Z1('haar1','haar2'),B2(d.k%30,-.02))},
 fels:function(d,b){var g=.7+hs(d.k,1,2)*.6,r=C.stein;fels(24*g,-13*g,28*g,18*g,d.k+3,.4,r);fels(-8*g,-26*g,36*g,30*g,d.k,.5,r);fels(-36*g,-7*g,17*g,11*g,d.k+7,.5,r);if(GN)for(var i=0;i<9;i++)kl((-30+i*7)*g,(-46+abs(i-3)*4)*g,7*g,4*g,E.moos,{k:i+d.k,v:.6,rau:.5})},
 baum:function(){}};
function k0(d){return d.k%50+3}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h){br(x,2,x,-h,5,HO,.55,x+50|0,RU)}
var KLEIN={
 schuhe:[1150,972,120,40,function(){[[-22,-4],[8,2]].forEach(function(p,i){var x=p[0],y=p[1];br(x,y-2,x-1,y-30,14,LE,.72,i+3,{rund:1});br(x-6,y-4,x+17,y-3,10,LE,.62,i+5);ka(x-8,y-31,14,3,LE[5]);kl(x-1,y-30,5,2,DK,{v:.2,rau:0});ka(x-6,y-14,12,2,C.bronze[5]);se(x+4,y-28,x+12,y-10,4,1)});[[-14,-6,-36,3],[-8,-4,-2,5],[14,0,30,7],[2,0,-8,9]].forEach(function(p){faden(p[0],p[1],p[2],p[3],2)});for(var i=0;i<5;i++)gold(-28+i*12,3+(i&1)*2,7,3,i)},1],
 socke:[1290,916,40,14,function(){br(-12,-3,4,-4,8,E.leinen,.62,1);br(3,-5,8,2,7,E.leinen,.6,2);ka(-9,-7,2,8,C.rot[3]);ka(-5,-7,2,8,C.rot[3]);kl(10,1,2,2,DK,{v:.3})},1],
 hose:[1402,892,60,40,function(){hose(0,-30,11,32,E.leinen,2);ka(-11,-31,23,3,LE[3]);ka(-2,-31,4,3,C.bronze[6]);for(var i=0;i<4;i++)gold(-12+i*8,2,6,3,i)},1],
 hemd:[1580,862,64,34,function(){hemd(0,-26,17,28,E.blau,.1,1);gold(-4,2,9,3,2)},1],
 fluechtling:[1880,812,110,56,function(){pfahl(0,28);ta(0,-52,100,28,Z1('weg1','weg2'),B2(3,-.04))},1],
 vogelbad:[214,592,110,80,function(){var i;for(i=0;i<30;i++)for(var x=-6-pow((i-15)/15,4)*8;x<6+pow((i-15)/15,4)*8;x++)pu(x,-i,T(C.stein,.56-x/30,x+30,i));kl(0,-36,30,11,C.stein,{v:.54,rau:.04});kl(0,-41,26,6,HA,{v:.5,rau:.04});ka(-16,-44,9,1,HA[7]);for(i=0;i<9;i++){var a=-2.4+i*.24,X=-18+i*4.6,l=8+hs(i,1,2)*8;br(X,-41,X+cos(a)*l,-41+sin(a)*l,3,i%3?KN:E.grau,.7,i,{spitz:5})}ta(0,-16,100,28,Z1('bad1','bad2'),B2(4,.02))},1],
 raucher:[306,1262,110,70,function(){pfahl(-26,34);pfahl(28,30);ta(0,-60,104,30,Z1('rauch1','rauch2'),{k:5,schief:.05});br(-14,4,2,2,3,HO,.4,1);kl(4,0,4,4,LE,{v:.4,rau:0});kl(30,5,10,3,E.russ,{v:.5});stiefel(-44,4,1)},1],
 pakt:[1012,520,90,64,function(){pfahl(0,34);br(-34,-44,-6,-43,9,E.blau,.6,1);br(34,-46,6,-43,9,C.rot,.5,2);kl(-3,-43,7,6,KN,{v:.74,rau:.05});kl(4,-42,7,6,KN,{v:.6,rau:.05});gold(0,-37,8,4,1);tropfen(1,-35,9);faden(-6,-38,-12,-28);ta(0,-20,92,14,Z1('pakt'),B2(2,.02))},1],
 lehrling:[236,770,80,50,function(){setzling(0,0,38);ka(-3,-13,7,6,EI[6]);ka(-3,-13,7,1,HA[5]);tropfen(0,-18,5);ta(0,-2,60,13,Z1('lehrling'),B2(3))},1],
 merksatz:[600,1262,140,76,function(){pfahl(-34,40);pfahl(34,40);ta(0,-66,152,30,[[H.t('saft'),2]],{k:12,schief:-.04})},1],
 muenze:[1494,1104,90,40,function(){kl(0,0,9,4,HA,{v:.5,rau:.1});kl(0,-2,4,3,C.bronze,{v:.7,rau:0});[[-12,2],[-9,5],[12,3],[9,-4]].forEach(function(p){ka(p[0],p[1],3,2,KN[6]);ka(p[0]-1,p[1]+2,1,1,C.rot[3])});pfahl(30,12);ta(30,-24,70,13,Z1('muenze'),B2(2,.03))},1],
 karten:[1530,664,90,36,function(){br(0,2,0,-13,18,E.kru,.5,1,RU);br(-24,-16,24,-17,9,HO,.62,2);[[-17,-21],[-8,-22],[1,-20],[10,-22]].forEach(function(p,i){ka(p[0],p[1],7,5,KN[6]);ka(p[0]+2,p[1]+1,2,2,i&1?C.rot[4]:DK[1])});tropfen(-14,-13,8);tropfen(12,-13,11);handschuh(-25,-14,LE);handschuh(22,-14,E.blau);ta(0,0,92,13,Z1('karten'),B2(3))},1],
 trost:[1880,540,120,56,function(){pfahl(0,28);ta(0,-54,112,28,Z1('kratz1','kratz2'),B2(5,.03))},1],
 honig:[934,1072,80,44,function(){topf(-10,2,11,1);br(-10,-16,2,-34,3,HO,.7,1);ka(12,-5,11,3,KN[6]);ka(12,0,11,3,KN[6]);ka(12,-3,11,2,C.rot[3]);ka(-22,-34,1,1,HA[5]);faden(12,-1,0,2);ta(2,4,72,13,Z1('honig'),B2(3))},1],
 raufbold:[828,608,50,40,function(){ka(-9,-30,18,3,HO[6]);ka(-9,-4,18,3,HO[4]);for(var y=0;y<23;y++){var w=abs(y-11)*.6+1;ka(-w,-27+y,w*2,1,y<11?HA[y<3?6:4]:E.wasser[4])}tropfen(0,-15,4);ta(0,0,56,12,Z1('eile'),B2(3))},1],
 kaugummi:[1390,694,80,40,function(){br(-24,-14,24,-15,6,HO,.6,1);br(-18,1,-18,-12,4,HO,.5,2);br(18,1,18,-12,4,HO,.4,3);[-14,-3,8].forEach(function(x,i){gold(x,-20,5,4,i);ka(x-2,-21,1,2,HA[1]);ka(x+1,-21,1,2,HA[1])});ta(0,-9,76,13,Z1('gummi'),B2(3))}],
 schluessel:[704,520,70,34,function(){gold(0,-9,17,10,3,.6);kl(-6,-9,4,3,EI,{v:.8,rau:0});ka(-3,-10,13,2,EI[6]);ka(7,-8,2,4,EI[6]);ta(0,2,74,13,Z1('ersatz'),B2(4,.02))}],
 wuerfel:[1690,1196,50,18,function(){[[-10,-8],[4,-6]].forEach(function(p){ka(p[0],p[1],9,8,KN[5]);ka(p[0],p[1],9,2,KN[6]);[2,4,6].forEach(function(y){ka(p[0]+2,p[1]+y,1,1,DK[1]);ka(p[0]+6,p[1]+y,1,1,DK[1])})});gold(0,2,14,3,1)}],
 hut:[986,690,40,16,function(){gold(0,1,17,4,1);kl(0,-4,14,3,LE,{v:.5,rau:0});kl(0,-9,8,6,LE,{v:.52,rau:0,unten:-4});ka(-7,-7,15,2,E.moos[5])}],
 feder:[1330,630,30,28,function(){gold(0,0,9,3,2);for(var i=0;i<22;i++)ka(i*.3-abs(i-14)*.16,-i,1+min(5,(22-i)*.6),1,KN[4+(i%5?1:0)])}],
 kamm:[486,712,40,14,function(){ka(-12,-8,24,4,KN[4]);ka(-12,-8,24,1,KN[6]);for(var i=0;i<9;i++)if(i!==4&&i!==5)ka(-12+i*2.8,-4,1,6,KN[4]);for(i=0;i<14;i++)ka(-10+i*1.5,-2+sin(i)*3,1,3,E.kru[1]);tropfen(6,-3,6)}],
 messer:[392,1112,110,46,function(){br(0,2,0,-16,26,E.kru,.5,1,RU);kl(0,-16,13,5,E.splint,{v:.66,rau:.05});br(3,-17,16,-34,4,HO,.7,2,RU);br(3,-17,-4,-24,3,EI,.7,3);tropfen(-6,-14,9);ta(0,-1,112,13,Z1('schinken'),B2(3))}],
 eimer:[566,668,60,40,function(){faessl(0,0,12,20,1,1);for(var a=0;a<3.1;a+=.08)pu(-cos(a)*13,-20-sin(a)*14,EI[5]);for(a=0;a<6;a++)gold(-14-a*5,1+(a&1),6-a*.6,3,a)}],
 zapfenberg:[1668,1304,110,44,function(){for(var i=0;i<26;i++){var u=zf(i,1,2)*2,h=(1-abs(u))*22*hs(i,2,2);kl(u*26,-3-h,6,4.4,E.kru,{v:.5+hs(i,3,2)*.2,rau:.3,k:i})}pfahl(34,16);ta(22,-32,88,14,Z1('steuer'),B2(2,-.03))},1],
 regen:[1610,1196,40,20,function(){ka(-9,-14,18,14,HO[5]);ka(-7,-12,14,10,HA[4]);ka(-7,-12,6,2,HA[6]);kl(1,-6,3,2,DK,{v:.3,rau:0});br(-9,-14,9,-15,2,HO,.7,1)}],
 pilze:[1300,1270,50,20,function(){[-9,0,8].forEach(function(x,i){ka(x-1,-6,3,7,KN[5]);kl(x,-8-i%2*2,6,4,i===1?HA:LE,{v:.6,rau:.05})})}],
 korb:[1890,1320,60,40,function(){for(var y=0;y<20;y++)for(var x=-15-(y*.12);x<15+y*.12;x++)pu(x,-y,T(C.seil,.6-x*.012+((x+40>>2)+(y>>2)&1?.08:-.1),x+40,y));for(var i=0;i<9;i++)kl(-13+i*3.3,-21-(i%3)*3,5,4,E.kru,{v:.6,rau:.3,k:i});kl(24,-1,6,4,E.kru,{v:.6,rau:.3})}],
 loeffel:[770,1326,50,14,function(){br(-16,-2,6,-5,3,HO,.7,1);kl(10,-5,6,4,HO,{v:.7,rau:0});gold(12,-4,5,3,1)}],
 besen:[1450,470,80,60,function(){br(0,-10,2,-52,4,HO,.7,1,RU);for(var i=0;i<9;i++)br(-8+i*2,-14,-12+i*3,3,2,C.stroh,.5+zf(i,1,2)*.3,i);gold(0,3,17,4,1);faden(-12,0,-20,4);ta(30,-22,58,13,Z1('besen'),B2(2,.03))}]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>50?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: angezapfte Stämme, Steine und Farn am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[60,330,640,1360,1660,1980].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(320,130,160,110,function(){var a;if(i%3===0){br(-140,-6,80,-26,38,E.kru,.36,i,RU);kl(82,-26,14,19,E.splint,{v:.6,rau:.05});for(a=0;a<6;a++){br(-30+a*13,-38,-22+a*13,-24,3,HA,.6,a);br(-22+a*13,-24,-30+a*13,-12,3,HA,.4,a)};for(a=0;a<TAU;a+=.16)du(82+cos(a)*7,-26+sin(a)*10,.7);if(GN)for(a=0;a<9;a++)kl(-120+a*13,-34-a*1.4+hs(a,1,i)*5,11,6,E.moos,{k:a,v:.44,rau:.5})}else fels(-10,-14,44+hs(i,S.s,71)*14,34,i+40+S.s,.36,C.stein);
  for(var j=0;j<34;j++)for(var a=0,h=16+hs(i,j,3)*30,w=zf(i,j,4)*1.3;a<h;a++){var X=-146+j*8.8+w*a+w*a*a/h*.4,Y=4-a+a*a/h*.3*abs(w);pu(X,Y,FA.gras[min(5,a/h*4.6|0)]);if(a%3===0&&!TR){pu(X-2,Y+1,FA.gras[min(4,1+a/h*3|0)]);pu(X+2,Y+1,FA.gras[min(3,a/h*3|0)])}}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}


// ── Beute: Harzfässer, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
function harzfass(g,f){haufenbild(g,function(){var i;if(f===2){faessl(-30,-14,16,29,1,1);faessl(2,-17,16,29,1,2);faessl(33,-13,16,29,1,3);faessl(-15,1,17,31,1,5);faessl(20,2,17,31,1,7);faessl(1,-40,14,24,1,9);gold(-42,3,9,4,1);gold(42,4,8,3.4,2)}
  else if(f===1){faessl(-26,-7,16,29,1,1);faessl(12,-9,16,29,0,2);faessl(-4,3,17,31,1,5);gold(-32,2,9,4,1);gold(26,3,12,4,2)}
  // leer: eins umgekippt, im Rest steckt ein Pinsel
  else{br(-34,-11,-4,-11,28,HO,.5,2,RU);ka(-28,-24,3,27,EI[4]);ka(-12,-24,3,27,EI[4]);kl(-3,-11,6,13,DK,{v:.3,rau:0});gold(8,1,15,4.4,3);gold(27,3,9,3,4);br(14,-2,24,-20,3,HO,.7,1);faden(30,2,38,-1)}})}

// ── Bewegtes: Bild 0 = Ruhelage. Vier kleine Teile ──
function leben(b){szene(b);var L=[],D=S.D,s=S.L[1];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Harz tropft: schwillt an, zieht einen Faden, fällt
 function tropft(x,y,fall,pause){teil(x,y,14,fall+22,7,4,10,8,pause,false,function(i){if(!i)return;if(i<6){var l=i*2.6;ka(-1,0,2,l,HA[4]);kl(0,l,1.6+i*.5,2+i*.6,HA,{v:.56,rau:0});pu(-1,l-1,HA[7])}else if(i<9){var y0=[.3,.62,.95][i-6]*fall;ka(-1,0,2,[9,5,2][i-6],HA[4]);kl(0,y0,3,4.4,HA,{v:.6,rau:0});pu(-1,y0-2,HA[7])}else{ka(-5,fall+3,3,1,HA[6]);ka(3,fall+3,3,1,HA[6]);ka(-1,fall+1,2,2,HA[5])}})}
 tropft(D[3].x-4,D[3].y-90,24,1.1);tropft(D[1].x-86,D[1].y-126,112,2.7);
 // Kessel blubbert, darunter brennt es
 if(S.steht)teil(s.x-6,s.y-30,92,72,46,60,6,7,0,true,function(i){var n;for(n=0;n<6;n++){var q=(hs(n,1,5)+i/6)%1,x=zf(n,2,5)*78,y=-46+zf(n,3,5)*8,r=1.5+q*4;if(q<.78){kl(x,y-r*.4,r*1.2,r,HA,{v:.62,rau:0});pu(x-r*.4,y-r,HA[7])}else for(var a=0;a<TAU;a+=.7)pu(x+cos(a)*6,y+sin(a)*2.4-1,HA[6])}
  for(n=0;n<7;n++){var X=-28+n*9.4,h=13+hs(n,i,6)*13;for(y=0;y<h;y++){var w=(1-y/h)*5.4;for(x=-w;x<=w;x++)pu(X+x+sin(y/4+i+n)*1.4,27-y,E.glut[min(6,max(2,6-(y/h*4|0)-(abs(x)>w*.6?1:0)))])}}});
 // Nadeln segeln, eine nach der anderen
 teil(1392,560,96,150,48,140,12,6,.4,false,function(i){for(var n=0;n<5;n++){var q=(hs(n,1,8)+i/12)%1,x=zf(n,2,8)*70+sin(q*8+n)*9,y=-134+q*132,a=sin(q*11+n)*1.1,l=q>.92?3:5;for(var j=0;j<l;j++)pu(x+cos(a)*j,y+sin(a)*j,FA.streu[2+(n&1)*2])}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'resin-tapper',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);S.fn=b.fassung;S.steht=0;FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[S['fn']];BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);waldrand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,d.v,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}if(d.typ==='siede')S.steht=1;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'resin',x:770,y:1084,r:42,male:function(g,f,h){an(h||H);harzfass(g,f)}}]},
 licht:function(b){szene(b);var ab=b.zeit==='abend',k={abend:.42,nacht:.95}[b.zeit]||0,s=S.L[1],f=ab?[1,.42,.14]:[1,.55,.16],r=ab?[1,.3,.1]:[1,.36,.06];return k?{quellen:[{x:s.x-6,y:s.y-50,r:330,farbe:r,kraft:k},{x:S.D[1].x+72,y:S.D[1].y-70,r:200,farbe:f,kraft:k},{x:S.D[3].x+64,y:S.D[3].y-86,r:280,farbe:f,kraft:k},{x:S.D[5].x,y:S.D[5].y-70,r:170,farbe:f,kraft:k*.7}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
