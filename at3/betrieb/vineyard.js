// WAS DIE DATEI TUT: Kampfbild „Vineyard“ (RZ37, RAUBZUG_FAHRPLAN.md): Ein guter Jahrgang. Für Zeugen eher nicht. Vorlage ist iron-mine.js (RZ11), Mauer, Körbe und Krüge aus olive-grove.js (RZ36).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
//  oben: Weinberg mit Rebzeilen, die den Hang hinauf zusammenlaufen (hang), jede Parzelle in eigener Herbstfarbe, darauf Gutshaus und Zypressen. Davor: Laube mit langem Tisch, Fassstapel, Kellertor, Verkostungstafel, Spindelpresse
//  Arbeitsweg: Rebzeilen → Kelterbecken → Traubenkörbe → Karren. Am Boden verraten ihn Pflanzdämme mit Rebstöcken, Weinlaub und violette Flecken. Rote Fußspuren führen vom Becken zum Kellertor, ab der Hälfte schleifen sie
//  Rebe: spalier() mit Pfosten und Draht, wlaub() setzt Weinblätter, traube() Beere für Beere. Kleinkram: KLEIN, rund drei Viertel liegen je Gut da (Seed)
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,FA,HF,TR,KT,pu,ka,kl,br,se,du,HO,KN,EI,LE,BZ,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,min=Math.min,max=Math.max,floor=Math.floor,round=Math.round,hyp=Math.hypot;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 ton:F('4a2115 6b3220 8c452b aa5b39 c4754d d99468 e9b48c'),hellton:F('5a4430 7d6244 9e805c bd9d75 d5b98f e8d2ac f5e8cb'),
 traub:F('150a1d 281238 401f54 5d3274 7f4d95 a677b4 d7afd8'),weiss:F('3a4312 58641d 7b872d 9ea946 bfc768 dde19a f3f3cc'),
 wein:F('1c050c 340914 520f1f 74182c 97283d b84a56 dc8a86'),mai:F('1a0a17 2c1024 451934 632646 81395a a15a74 c88a98'),
 gold:F('4a2e0a 6e4710 94651a b98428 d6a53c e8c45c f5e090'),herbst:F('2e0c0c 4c1412 701e17 93301d b44a26 cf6c38 e59a5c'),
 rinde:F('1b110b 2f1f14 473121 604531 7b5c43 97775a b39473 cdb292'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),
 kork:F('4a331d 6b4c2d 8c6841 a98558 c4a273 dabd92'),putz:F('857763 a69780 c3b59c d9cdb5 eae0cb f7f0e0'),
 wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('5a140a 9c2a10 d8541a f59a2e fdd462 fff3bf'),leinen:F('75695a 988b78 b8ac97 d3c9b5 e8e0cf f7f3e8'),zyp:F('0f1a12 182a1c 24392a 344c36 466046 5e7a5a')};
var FASS={
 gruen:{fels:F('2b2c29 42443e 5c5f56 777a6f 929488 abada0 c4c5b8 dbdacd'),erde:F('2a1d13 3e2c1d 543d29 6a5037 806547 967b5a ad9371 c5ae8c'),gras:F('28341a 394a25 4d6031 62763f 788b50 909f68 adb788'),pfad:F('4d463b 675e50 817665 998d7a afa38f c3b8a4 d5ccb9 e5decf'),blatt:F('17240d 243714 354e1c 4a6827 638434 7f9f48 a0ba66 c5d592'),mix:[.8,.94],fern:['7f9f9c','64857d','4c6a5b']},
 trocken:{fels:F('3f362b 5f5344 7e705d 9d8e78 b8aa93 cfc3ad e1d7c4 f0e9da'),erde:F('41321f 594630 725c40 8b7351 a28963 b79f78 cbb591 dfcdad'),gras:F('3e4120 54592d 6c713d 848850 9b9d66 b4b382 cfcda5'),pfad:F('6a6253 857c6a 9e9481 b3a995 c6bda9 d6cebc e4ddce f1ecdf'),blatt:F('202a10 303f18 455822 5c722e 778b3d 95a552 b4bf72 d4d99c'),mix:[.56,.84],fern:['b7ab93','96957c','747c64']},
 kalt:{fels:F('222830 363f4a 4e5965 687480 838f9a 9daab3 b8c3ca d3dbdf'),erde:F('29231f 3c3430 504642 655954 7a6d67 90837c a79a93 bfb4ad'),gras:F('3b4439 4d584a 616c5b 76816e 8c9682 a4ac98 bfc5b3'),pfad:F('4a4a4c 616163 78787a 8e8e90 a3a3a5 b7b7b8 c9c9ca dcdcdd'),blatt:F('27301f 38432b 4c5838 616d47 788459 919c70 acb58c c9cfae'),mix:[.24,.5],fern:['a3b2c4','8595a9','64748a']}};
function an(h){H=h;hs=h.hs;rau=h.rau;pu=h.punkt;ka=h.kasten;kl=h.klumpen;br=function(a,b,c,d,w,r,v,k,o){H.brett(a,b,c,d,w,Object.assign({r:r,v:v,k:k|0},o))};se=h.seil;du=h.dunkel;var C=h.C;HO=C.holz;KN=C.knochen;EI=C.eisen;LE=C.leder;BZ=C.bronze}
function zf(a,b,c){return hs(a,b,c)-.5}
function glatt(P,n){var R=[],i,j;for(i=0;i<P.length-1;i++){var a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(j=0;j<n;j++){var t=j/n,u=t*t,v=u*t;R.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*u+(3*b[0]-a[0]-3*c[0]+d[0])*v),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*u+(3*b[1]-a[1]-3*c[1]+d[1])*v)])}}R.push(P[P.length-1]);return R}
// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(37),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'kelter',x:j(1244,6),y:w===3?j(1040,4):j(1080,8),r:54,mb:330,mh:210},
  {typ:'pick',x:w===4?j(540,8):j(432,14),y:j(600,8),r:44,mb:380,mh:220},
  {typ:'probe',x:j(850,10),y:j(504,6),r:40,mb:260,mh:220},
  {typ:'schleuder',x:j(1196,10),y:j(506,8),r:42,mb:280,mh:220},
  {typ:'ranke',x:w===4?j(420,6):j(356,14),y:j(912,10),r:42,mb:280,mh:300},
  {typ:'zeuge',x:j(604,10),y:w===3?j(1020,8):j(1112,10),r:46,mb:300,mh:200},
  {typ:'sauer',x:w===2?j(1560,6):j(1722,14),y:j(916,8),r:44,mb:380,mh:220}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'laube',x:276,y:378,mb:520,mh:330},{typ:'stapel',x:748,y:374,mb:440,mh:380},{typ:'keller',x:1138,y:376,mb:440,mh:360},{typ:'note',x:1470,y:372,mb:330,mh:360},{typ:'presse',x:1806,y:380,mb:480,mh:400}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=500+z()*30,n=0;y<(w===3?1180:1370);y+=96+z()*26,n++)D.push({typ:n%5===3?'zypresse':'rand',x:round(i?2062-z()*60:18+z()*60),y:round(y),mb:360,mh:n%5===3?330:200})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 S={k:k,s:s,R:R,w:w,L:L,D:D,weg:b.strasse?R.wegY:null};var g=L[0];
 S.WEGE=[[[1138,376],[1130,480],[1060,640],[1120,820],[1210,980],[g.x,g.y]],[[g.x,g.y],[1080,1110],[900,1190]],[[748,376],[720,520],[640,680],[600,860],[640,1010],[900,1190]],[[1806,392],[1640,560],[1560,760],[1440,930],[g.x,g.y]],[[-20,740],[320,760],[700,800],[1240,796],[1700,770],[2100,820]],[[276,380],[240,500],[250,760],[180,1010],[330,1290]]].map(function(P,i){var q=glatt(P,7);q.b=[32,40,22,26,18,16][i];return q});
 S.SPUR=glatt([[g.x-60,g.y-30],[1130,960],[1150,830],[1080,690],[1064,560],[1118,440],[1134,384]],24);return S}
function fuss(x){return 346+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
function gipfel(x){var u=(x-1000)/1200;return 122-46*(1-u*u)*(.55+rau(x/300,4,S.s)*.9)+(rau(x/70,5,S.s)-.5)*12+sin(x/260+S.s%7)*12}
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
function flecken(cx,cy,rx,ry,k,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(mat(x,y)===9)return;var r=sqrt(q)*1.15+(rau(x/24,y/13,k)-.5)*.8+(rau(x/7,y/4,k+1)-.5)*.3;if(r>.82)return;var t=(r<.45?.62:.78)*(f||1),o=y*B0+x,c=Z[o];var L=((c&255)+(c>>8&255)*1.4)/360*(f||1),w=r<.45?.72:.5;Z[o]=pack((c&255)*(1-w)+92*L*w,(c>>8&255)*(1-w)+34*L*w,(c>>16&255)*(1-w)+88*L*w)})}
// Ein Weinblatt: fünf Zacken, helle Rippe; f = Punktmaler
function wblatt(f,x,y,s,R,v,w){for(var j=-s;j<=s;j++)for(var i=-s;i<=s;i++){var d=hyp(i,j*1.12);if(d>s*(.76+.3*cos(5*Math.atan2(j,i)+w)))continue;var c=floor((v-(i+j)/s*.07)*R.length);if(s>3&&(i===0&&j>-1||i===j&&i<0))c++;f(x+i,y+j,R[c<0?0:c>=R.length?R.length-1:c])}}
function farbe(a){return a<FA.mix[0]?FA.blatt:a<FA.mix[1]?E.gold:E.herbst}
// Weinberg: zwei Lagen Rebzeilen, dazwischen ein Fahrweg mit niedriger Mauer
function hang(b){var s=S.s,kalt=KT||b.schnee;for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x),mi=o+(u-o)*.4+sin(x/210+s)*8,ho=11;
  for(var y=floor(o);y<u;y++){var unten=y>mi+ho,c,v,t,n=hs(x>>1,y>>1,s%97),gr=rau(x/40,y/16,s+3)-.5;
   if(!unten&&y>mi){v=y<mi+5?.7+gr*.3:.5+((x+floor(rau(x/9,2,s)*9))%15<2?-.3:0)-(y-mi-5)*.05+gr*.4;c=T(kalt&&y<mi+3&&(b.schnee||gr>0)?E.schnee:y<mi+5?FA.pfad:FA.fels,v,x,y);P(x,y,c);continue}
   if(unten&&u-y<20+gr*14){v=.5-(20-(u-y))*.012+gr*.5;P(x,y,T(kalt&&gr>.05?E.schnee:gr>.08?FA.gras:FA.erde,v,x,y));continue}
   var a=unten?mi+ho:o,e=unten?u:mi;t=(e-y)/(e-a);var cx=1040,X=cx+(x-cx)*(1+t*(unten?.34:.3)),pa=floor((X+(unten?0:190))/(unten?330:250)),kipp=(hs(pa,unten?1:2,s)-.5)*(unten?150:90),B=unten?30:17,q=(X+t*kipp)/B,rq=floor(q),f=q-rq,rand=(X+(unten?0:190))/(unten?330:250)-pa;
   if(rand<.045){P(x,y,T(kalt?E.schnee:FA.gras,.45+gr*.5,x,y));continue}
   var by=y/(unten?13-t*4:7)+hs(rq,1,s)*5,bf=by-floor(by),lb=.6+(hs(rq,floor(by),s+2)-.5)*.16-abs(bf-.5)*.22;
   if(f<lb&&hs(rq,floor(by),s+7)>.04){var p=f/lb,ra=hs(pa,3,s),m=hs(x>>1,y>>1,s%89+3),R=m<.72?(ra<FA.mix[0]?FA.blatt:ra<FA.mix[1]?E.gold:E.herbst):farbe(m*3.57%1);v=.7-p*.46-bf*.2+(n-.5)*.42-(1-t)*.03;if(kalt&&bf<.34&&p<.8&&n>(b.schnee?.3:.72))c=T(E.schnee,.9-p*.4,x,y);else c=T(R,v,x,y)}
   else{v=.52+(n-.5)*.16+gr*.24-(f<lb+.2?.26:0);c=b.schnee&&gr>-.14||kalt&&gr>.3?T(E.schnee,v+.2,x,y):gr>.2?T(FA.gras,v,x,y):T(FA.erde,v,x,y)}
   if(y-o<2)c=T(FA.gras,.6,x,y);P(x,y,c)}}
 // einzelne Blätter fangen Licht
 for(var i=0;i<2600;i++){x=hs(i,1,s)*B0|0;o=gipfel(x);y=o+8+hs(i,2,s)*(fuss(x)-o-34)|0;c=Z[y*B0+x];if((c>>8&255)>((c&255)*.8)&&!kalt)wblatt(P,x,y,1+(y>200),farbe(hs(i,3,s)),.72,i)}}
function gut(g,b){var B,s=S.s,sn=b.schnee||KT?4:0,x0=930+round(zf(s,1,3)*160);[-300,-250,-96,96,132,300,620,-560,-640,860].forEach(function(d,i){var x=x0+d+round(zf(i,s,4)*30),h=40+hs(i,s,5)*26;B=H.zeichnung(40,90,20,80,function(){zyp(h,.32,s+i)},{umriss:1,schnee:sn});g.drawImage(B.c,x-B.ax,round(gipfel(x))+5-B.ay)});
 B=H.zeichnung(200,110,100,96,function(){var x,y;for(y=-30;y<4;y++)for(x=-74;x<74;x++)pu(x,y,T(E.putz,.66-(x>18?.2:0)-(y+30)*.002+(rau(x/7+50,y/5+50,4)-.5)*.2,x+90,y+90));for(y=-56;y<2;y++)for(x=20;x<50;x++)pu(x,y,T(E.putz,.8-(x-20)*.008+(rau(x/7+50,y/5+50,5)-.5)*.2,x+90,y+90));
  H.dach(-28,-46,104,17,E.ton,3,{oben:88,lage:8,stueck:5,halm:1});H.dach(62,-42,34,14,E.ton,5,{oben:30,lage:7,stueck:5,halm:1});H.dach(35,-69,40,14,E.ton,4,{oben:12,lage:7,stueck:5,halm:1});
  for(x=0;x<5;x++){ka(-66+x*17,-22,7,24,E.dunkel[3]);ka(-65+x*17,-24,5,2,E.dunkel[3])}ka(32,-48,6,9,E.dunkel[2]);ka(60,-24,5,7,E.dunkel[2])},{umriss:1,schnee:sn});g.drawImage(B.c,x0-B.ax,round(gipfel(x0))+7-B.ay)}

// ── Boden ──
var MAT,DA=60;
function ph(x){return sin(x/310+S.s%6)*17+sin(x/93+S.s%5)*4}
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,schnee=!!b.schnee,W=S.WEGE;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var pf=-60;
  for(var n=0;n<W.length;n++){var q=W[n],d=1e9;for(k=1;k<q.length;k++){var p=q[k-1],r=q[k],dx=r[0]-p[0],dy=r[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;var ex=x-p[0]-dx*t,ey=(y-p[1]-dy*t)*1.25,e=ex*ex+ey*ey;if(e<d)d=e}d=sqrt(d);pf=max(pf,q.b*(.7+rau(x/60,y/50,s+n)*.7)-d)}
  [[S.L[0],140],[{x:970,y:1150},140],[{x:276,y:390},170],[{x:748,y:392},150],[{x:1138,y:400},130],[{x:1806,y:400},150]].forEach(function(e){pf=max(pf,e[1]*(.75+rau(x/50,y/40,s+20)*.4)-hyp(x-e[0].x,(y-e[0].y)*1.6))});
  if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);var mi=hyp((x-1040)/760,(y-800)/420);
  fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/46,y/28,s+4)*.4;fe[2][o]=min(1,.5+mi*.42)*(.72+rau(x/120,y/70,s+5)*.5);
  fe[3][o]=rau(x/180,y/100,s+7)*.6+rau(x/50,y/30,s+8)*.4;fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.1;fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0),PH=new Float32Array(B0);for(x=0;x<B0;x++){F0[x]=fuss(x);PH[x]=ph(x)}MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.erde,na=z[5]+(rau(x/75,y/75,s+80)-.5)*76;
   var q0=(y+PH[x]+(a2-.5)*7)/DA,f=q0-floor(q0),am=z[2];
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?FA.erde:E.wasser;v=.36+(na<16?.1:.05)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*20>0){m=1;r=FA.pfad;v=.38+l1*.3+l2*.24+(a3-.5)*.18+(a1>.8?.1:0)}
   // Pflanzdamm: oben Licht, unten Schatten; dazwischen ein Grasstreifen, mal breit, mal fort
   else if(f<.36){m=3;v=.47+(.2-f)*.62*am+l1*.24+l2*.32+(a3-.5)*.1}
   else if(f<.44)v=.45-.17*am+l1*.2+l2*.2;
   else if(z[1]*1.1-abs(f-.7)*.9+fr*.3>.36){m=2;r=FA.gras;v=.44+l3*.42+l2*.24+(a1-.5)*.2}
   else v=.47+l1*.3+l2*.42+l3*.07+(a3-.5)*.09;
   if(schnee&&m!==5&&z[6]+fr*.24+(m===3?-.1:0)>(m===1?.62:.46)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.12;else if(m===2||m===6)v+=.09;else if(m===1)v-=.08}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function beere(x,y,k){var r=k%5===0?E.weiss:E.traub;x|=0;y|=0;ton(x+3,y+3,.62);ton(x+2,y+4,.62);ton(x+1,y+4,.66);for(var j=0;j<4;j++)for(var i=0;i<4;i++)if((i%3||j%3))P(x+i,y+j,r[max(1,4-j)]);P(x+1,y+1,r[6])}
// junger Rebstock am Boden: Stamm, zwei Ruten, wenige Blätter; klein = nur der Stumpf
function stock(x,y,k,klein){var h=klein?4+hs(k,1,2)*4:12+hs(k,1,2)*7,i,j;for(i=0;i<15;i++)for(j=0;j<4;j++)if(i<h&&j<3-i/6)ton(x+2+i,y+j-i*.12,.74);for(i=0;i<h;i++){var w=x+sin(i/4+k)*2;P(w-1,y-i,E.rinde[5]);P(w,y-i,E.rinde[3]);P(w+1,y-i,E.rinde[1])}if(klein){P(x-1,y-h,E.rinde[7]);P(x,y-h,E.rinde[6]);if(k%3)return}
 for(i=0;i<(klein?2:6);i++)wblatt(P,x+zf(i,k,3)*(klein?10:22)|0,y-h-zf(i,k,4)*9+1|0,2+(hs(i,k,5)*2|0),farbe(hs(i,k,6)),.4+i*.06,k+i);if(!klein&&k%2){beere(x+3,y-h+5,1);beere(x+6,y-h+6,1);beere(x+4,y-h+9,1)}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,q,o,da={},s=S.s,n,a,h,g=S.L[0];
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 for(i=0;i<11000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.8);ton(x+2,y+1,.84)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 for(i=0;i<1900;i++){x=z()*B0;y=356+z()*1080;m=mat(x,y);if(m>4||m!==1&&i%5)continue;kiesel(x,y,1.5+z()*2.2,FA.fels,i)}
 for(x=6;x<B0;x+=10+z()*22){y=fuss(x)+z()*12;kiesel(x,y,2+z()*4,FA.fels.slice(0,6),x|0)}
 // Wein im Boden: ums Becken, unterm Fassstapel, wo der Karren steht, und wo sonst einer gekleckert hat
 if(!b.schnee){[[g.x-20,g.y+10,170,64],[1060,1080,110,42],[900,1200,120,34],[760,392,150,30],[1806,398,150,34],[850,520,76,28],[S.L[5].x+40,S.L[5].y+10,110,34],[1330,742,96,36],[690,690,84,30],[470,1250,100,34],[1620,1270,90,32],[1000,860,58,22]].forEach(function(f,i){flecken(f[0],f[1],f[2],f[3],s+i*9,1);if(i<5)flecken(f[0]+zf(i,1,s)*60,f[1]+8,f[2]*.45,f[3]*.5,s+i*9+4,.86)});
  for(i=0;i<240;i++){p=i%3?[g.x,g.y,260,120]:[z()*B0,380+z()*1040,30,14];x=p[0]+(z()-.5)*2*p[2];y=p[1]+(z()-.5)*2*p[3];m=2+z()*4;if(mat(x,y)<5)oval(x,y,m*1.4,m,function(x,y,u,v,q){var o=y*B0+x,c=Z[o];if(q<.9)Z[o]=pack((c&255)*.66,(c>>8&255)*.46,(c>>16&255)*.68)})}}
 // Fußspuren: erst barfuß, links rechts, dann ein Ruck, dann nur noch zwei Fersen
 q=S.SPUR;var halb=q.length*.5,l=0;for(i=1;i<q.length;i++){var dx=q[i][0]-q[i-1][0],dy=q[i][1]-q[i-1][1],d=hyp(dx,dy)||1;l+=d;dx/=d;dy/=d;if(i<halb){if(l<29)continue;l=0;n=n===1?-1:1;x=q[i][0]-dy*n*9;y=q[i][1]+dx*n*8;if(mat(x,y)===9)continue;[[-6,3.6],[-3,3],[0,2.8],[3,3.6],[6,4.6]].forEach(function(f){oval(x+dx*f[0],y+dy*f[0],f[1],f[1],function(x,y){P(x,y,E.wein[hs(x>>1,y>>1,4)<.6?3:2])})});for(j=-2;j<3;j++){a=13.5-abs(j-n)*1.3;oval(x+dx*a-dy*j*2.7,y+dy*a+dx*j*2.7,1.5-(j===n?-.6:0),1.5,function(x,y){P(x,y,E.wein[3])})}}
  else for(j=0;j<1;j+=.1)for(n=-1;n<2;n+=2){x=q[i-1][0]+dx*d*j-dy*n*7+sin(i/3)*2;y=q[i-1][1]+dy*d*j+dx*n*6;if(mat(x,y)===9||rau(i/5,n+2,s)<.16)continue;for(a=-2;a<3;a++)hs(x+a>>1,y>>1,6)>.3&&P(x+a,y,E.wein[a<0?2:a<2?3:4])}}
 // Rebstöcke auf den Dämmen: außen belaubt, in der Mitte nur Stümpfe
 for(n=5;n<25;n++)for(x=20+hs(n,1,s)*40,i=0;x<B0;x+=44+hs(i,n,s)*16,i++){y=(n+.2)*DA-ph(x);if(y<430||y>1428)continue;m=mat(x,y);if(m!==3&&m!==6||hs(i,n,s+3)<.16)continue;var mi=hyp((x-1040)/820,(y-800)/410);if(mi>.98)stock(x|0,y|0,i*7+n*31);else if(hs(i,n,s+4)<.5)stock(x|0,y|0,i*7+n*31,1)}
 for(i=0;i<3600;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2)continue;n=3+z()*3|0;h=3+z()*6;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 // Weinlaub: liegt in den Furchen, dicht am Rand, dünn in der Mitte
 for(i=0;i<1500;i++){x=z()*B0;y=366+z()*1060;mi=hyp((x-1040)/900,(y-800)/480);m=mat(x,y);if(m>5||m===5||mi<z()*1.25)continue;a=z();j=2+(z()*2.4|0);wblatt(function(x,y){ton(x+2,y+2,.8)},x|0,y|0,j,FA.gras,.5,i);wblatt(P,x|0,y|0,j,a<.25?FA.blatt:a<.66?E.gold:E.herbst,.42+z()*.2,i)}
 for(i=0;i<150;i++){p=i%2?[g.x-90,g.y+20,150,50]:[z()*B0,380+z()*1040,20,9];x=p[0]+(z()-.5)*2*p[2];y=p[1]+(z()-.5)*2*p[3];if(mat(x,y)<5)beere(x,y,i)}}

// ── Rebe ──
function wurzel(ax,ay,bx,by,w,k,v){for(var j=0;j<4;j++){var a=j/4,e=(j+1.3)/4,f=function(t){return ay+(by-ay)*(1-(1-t)*(1-t))};br(ax+(bx-ax)*a,f(a),ax+(bx-ax)*min(1,e),f(min(1,e)),max(2,w*(1-a*.8)),E.rinde,v,k+j,RU)}}
function bee(x,y,R,c){x=floor(x);y=floor(y);ka(x+1,y,2,4,R[c]);ka(x,y+1,4,2,R[c]);pu(x+1,y+1,R[min(6,c+2)]);pu(x+2,y+3,R[c-1]);pu(x+3,y+2,R[c-1])}
function traube(x,y,b,h,k){var R=k%6===0?E.weiss:E.traub;br(x,y-5,x,y+2,2,E.rinde,.6,k);for(var j=0,r=0;j<h;j+=3.1,r++){var w=b/2*(1-Math.pow(j/h,1.4)*.86);for(var i=-w+(r%2)*1.7;i<=w;i+=3.6)bee(x+i-2,y+j,R,max(1,min(4,round(3-i/w*1.2-j/h*1.1+zf(r,i*3|0,k)*1.4))))}}
// Laub von x0 bis x1, d = Blätter je 100 Punkte Fläche
function wlaub(x0,x1,y,ry,k,d,gr){var i,n=(x1-x0)*ry*2*(d||.032),l;if(KT)n*=.5;for(i=0;i<n;i++){var u=hs(i,k,1),q=zf(i,k,2)*2,rx=ry*(.8+rau((x0+u*(x1-x0))/16+90,1,k)*.5);l=.36-q*.22+(i/n-.5)*.24+zf(i,k,3)*.18;wblatt(pu,x0+u*(x1-x0)|0,y+q*rx|0,(gr||3)+(hs(i,k,4)*2.6|0),farbe(hs(i,k,5)),l+(i<n*.35?-.16:0),hs(i,k,6)*6)}}
function rebstamm(x,h,w,k){var a=x,y=2,i;for(i=1;i<=4;i++){var X=x+zf(k,i,1)*w*2.4,Y=2-h*i/4;br(a,y,X,Y-2,w*(1.15-i*.14),E.rinde,.46+zf(k,i,2)*.14,k+i,RU);if(i<4)kl(X,Y,w*.62,w*.5,E.rinde,{k:k+i,v:.5,rau:.3});a=X;y=Y}wurzel(x,-3,x-w*1.3,3,w*.6,k,.5);wurzel(x,-3,x+w*1.4,4,w*.6,k+2,.4);return a}
function spalier(x0,x1,h,k,o){o=o||{};var n=max(2,round((x1-x0)/62)),i,x;for(i=0;i<=n;i++){x=x0+(x1-x0)*i/n;br(x,4,x+zf(i,k,1)*4,-h-8-hs(i,k,2)*6,i%n?5:7,HF.holz,.5,k+i,RU)}se(x0,-h*.52,x1,-h*.52,3,1,EI);se(x0,-h*.9,x1,-h*.9,3,1,EI);
 for(x=x0+20,i=0;x<x1;x+=44+hs(i,k,3)*10,i++){var a=rebstamm(x,h*.62,8,k+i*7);wurzel(a,-h*.6,a-20,-h*.86,5,k+i,.5);wurzel(a,-h*.6,a+20,-h*.84,5,k+i+3,.44)}
 wlaub(x0-4,x1+4,-h*.8,h*.3,k,.05);if(!KT&&!o.leer)for(x=x0+12,i=0;x<x1-6;x+=19+hs(i,k,5)*9,i++)if(hs(i,k,6)>.14)traube(x,-h*.6+zf(i,k,7)*8,13+hs(i,k,8)*4,17+hs(i,k,9)*8,k+i);wlaub(x0,x1,-h*.92,h*.16,k+9,.024)}
function zyp(h,g,k){br(0,3,0,-h*.12,7*g+1,E.rinde,.44,1,RU);for(var y=-h;y<-h*.05;y++){var t=(y+h)/(h*.95),w=24*g*sqrt(min(1,t*2.2))*(1-t*t*t*.35)+1.5;for(var x=-w-3;x<=w+3;x++){if(abs(x)>w*(.8+rau(x/3+90,y/9+300,k)*.42))continue;pu(x,y,T(E.zyp,.5-x/w*.26+(rau(x/2.4+90,y/11+300,k+1)-.5)*.62,x+90,y+400))}}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function tafel(x,y,b,Z,k,sch,r){H.schild(x,y,b,Z.length*13+5,Z.map(function(t){return[t,1]}),{k:k,schief:sch,r:r||H.C.bleich})}
function wall(x0,x1,h,k,v,o){o=o||{};var q=o.q||12,n=Math.ceil(h/q/1.02);for(var r=0;r<n;r++){for(var x=x0-(r%2)*11,i=0;x<x1;i++){var w=19+hs(r,i,k)*13,a=max(x0,x),e=min(x1,x+w);if(e-a>6&&!(o.frei&&o.frei((a+e)/2,-q/2-r*q)))quader((a+e)/2,-q/2-r*q,(e-a)/2,q/2+.4,k+r*31+i,v+zf(r,i,k+3)*.2-(o.nacht||0));x+=w}}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.glut[3]:EI[2]);if(an){ka(x-2,y+4,4,7,E.glut[4]);ka(x-1,y+6,2,4,E.glut[5])}ka(x-6,y+13,12,2,EI[3])}
function amphore(x,y,b,h,k,o){o=o||{};var R=o.r||(k%3===1?E.hellton:E.ton);for(var j=0;j<h;j++){var t=j/h,w=b/2*(t<.05?.5:t<.2?.34:t<.34?.34+(t-.2)*4.4:1-pow3((t-.36)/.64)*.72);for(var i=-w;i<w;i++)pu(x+i,y-h+j,T(R,.62-i/w*.28-(t<.07?-.1:0)-(t>.06&&t<.1?.2:0)-(abs(t-.44)<.02||abs(t-.52)<.012?.2:0)+(rau((x+i)/5+50,j/4+50,k)-.5)*.16-(t>.9?.14:0),i+60,j+60))}
 for(var s=-1;s<2;s+=2)for(i=0;i<1;i+=.03){var a=x+s*(b*.17+sin(i*3.1)*b*.26),e=y-h*.93+i*h*.24;pu(a,e,R[s<0?5:3]);pu(a+1,e,R[s<0?3:1]);pu(a,e+1,R[2])}
 if(o.offen)for(i=-b*.2;i<b*.2;i++){pu(x+i,y-h,o.oel?E.oel[5]:E.dunkel[1]);pu(x+i,y-h+1,o.oel?E.oel[3]:E.dunkel[2])}}
function pow3(v){return v>0?v*v*v:0}
function korb(x,y,b,h,voll,k){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++)pu(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0),i+80,j))}
 for(j=-5;j<=5;j++)for(i=-b/2;i<b/2;i++)if(i*i/(b*b/4)+j*j/27<1)pu(x+i,y-h+j,E.dunkel[2]);if(voll)for(i=0;i<b*voll*2.4;i++){var u=zf(k,i,1)*1.8,q=hs(k,i,2),z=(voll>1?(1-u*u)*13:3);frucht(x+u*b*.48,y-h+2-q*z,k+i)}
 for(i=-b/2;i<b/2;i++){var t=sqrt(1-i*i/(b*b/4))*5;pu(x+i,y-h+t,E.korb[i&2?5:3]);pu(x+i,y-h+t+1,E.korb[i&2?3:1])}}
function frucht(x,y,k){var B=k%4===0?E.gruenol:E.oliv;x=floor(x);y=floor(y);ka(x,y,4,4,B[k%4?2:3]);pu(x,y,B[4]);pu(x+1,y,B[5]);pu(x+1,y+1,B[4]);ka(x+1,y+3,3,1,B[1]);pu(x+3,y+2,B[1])}
function tropf(x,y,l,w,R){R=R||E.mai;for(var j=0;j<l;j++)for(var i=0;i<w;i++)pu(x+i,y+j,R[i?3:5]);kl(x+w/2,y+l,w*.8+1,w+1,R,{v:.6,rau:0})}
// Fassdeckel von vorn, Zapfhahn unten
function deckel(x,y,r,k,v,hahn){for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var q=hyp(X,Y)/r;if(q>1)continue;var c;if(q>.9)c=T(HO,v+.1-(X+Y)/r*.2,X+90,Y+90);else if(q>.8)c=T(EI,.46-(X+Y)/r*.24,X+90,Y+90);else{var p=floor((X+90)/8);c=T(HO,v+(hs(p,k,1)-.5)*.16-((X+90)%8<1?.26:0)-(X+Y)/r*.05+(rau((x+X)/2+90,(y+Y)/14+90,k)-.5)*.24-(q>.75&&X+Y<0?.2:0),X+90,Y+90)}pu(x+X,y+Y,c)}
 if(hahn!==0){ka(x-3,y+r*.5,6,5,BZ[3]);ka(x-2,y+r*.5+5,3,4,BZ[2]);ka(x-5,y+r*.5-3,10,2,BZ[5])}}
// Liegendes Fass von der Seite
function fass(x,y,l,r,k,v){for(var X=-l/2;X<=l/2;X++){var w=r*(.84+.16*sqrt(1-pow3(abs(X)/(l/2)))),e=abs(X)/(l/2),ring=e>.84&&e<.94||e>.4&&e<.48;for(var Y=-w;Y<=w;Y++){var t=Y/w,p=floor(Math.asin(max(-1,min(1,t)))*4.4+9);pu(x+X,y+Y,ring?T(EI,.6-t*.42,X+90,Y+90):T(HO,v-t*.3+(hs(p,k,2)-.5)*.18-(abs(Math.asin(max(-1,min(1,t)))*4.4+9-p)<.14?.2:0)+(rau((x+X)/16+90,(y+Y)/2+90,k)-.5)*.24-(e>.96?.2:0),X+90,Y+90))}}}
function becher(x,y,R,k){ka(x-4,y-8,8,5,R[3]);ka(x-3,y-3,6,1,R[2]);ka(x-1,y-2,2,2,R[2]);ka(x-3,y,6,2,R[3]);ka(x-4,y-8,8,1,E.wein[k%2?3:1]);ka(x-4,y-7,2,4,R[5])}
function sandale(x,y,w,k){var c=cos(w),s=sin(w);br(x,y+2,x+c*18,y+2+s*12,8,LE,.1,k);br(x,y,x+c*18,y+s*12,8,H.C.bleich,.6,k,{zack:1});br(x+c*13+s*4,y+s*9-c*5,x+c*11-s*4,y+s*7+c*4,3,LE,.6,k);br(x+c*4+s*4,y+s*3-c*5,x+c*4-s*4,y+s*3+c*4,3,LE,.6,k)}
function helm(x,y,g){kl(x,y,14*g,12*g,EI,{v:.6,rau:.04,unten:y+5*g});br(x-17*g,y+5*g,x+17*g,y+5*g,4*g,EI,.5,2)}
// ovales Becken aus Stein von schräg oben, innen Maische
function becken(x,y,rx,ry,h,inh,k){for(var X=-rx;X<=rx;X++){var e=sqrt(1-X*X/(rx*rx+1))*ry;for(var j=0;j<h;j++){var f=((X+300+(j>h/2?11:0))%23<1.3)||abs(j-h/2)<1;pu(x+X,y-h+e+j,T(FA.fels,.6-X/rx*.24-(f?.26:0)-j/h*.12+(rau((x+X)/6+80,j/4+80,k)-.5)*.24,X+130,j+90))}}
 for(var Y=-ry;Y<=ry;Y++)for(X=-rx;X<=rx;X++){var q=X*X/(rx*rx)+Y*Y/(ry*ry);if(q<=1)pu(x+X,y-h+Y,q>.8?T(FA.fels,.78-X/rx*.08+(rau((x+X)/5+80,Y/3+80,k)-.5)*.2-(q<.85?.3:0),X+130,Y+90):T(inh,.4+(rau((x+X)/6+80,(y+Y)/2.5+80,k+1)-.5)*.9+(Y<-ry*.5?-.2:0),X+130,Y+90))}}

// ── Große Dinge ──
var DING={
 // Laube: langer Tisch für neun, alle Hocker umgefallen, nur der des Gastgebers steht noch
 laube:function(d){var i,x,y;for(i=0;i<4;i++)br(-186+i*124,-20,-184+i*122,-182,7,HF.holz,.3,i,RU);balken(-196,-172,196,-174,8,.36,9);for(i=0;i<9;i++)se(-178+i*44,-172,-178+i*44,-120-hs(i,1,d.k)*22,0,2,E.rinde);
  // Tisch
  for(i=0;i<3;i++){br(-140+i*140,4,-132+i*132,-40,8,HO,.4,i+3,RU)}for(y=-62;y<-20;y++)for(x=-160;x<=160;x++){var fa=sin(x/9+sin(x/31)*2)*.13,sa=-26+sin(x/17)*3+(hs(x>>3,1,3)>.8?4:0);if(y<-48||y<sa)pu(x,y,T(E.leinen,y<-48?.84-(x*.0006)+(rau(x/14+90,y/4+90,3)-.5)*.14:.6+fa-(y+48)*.006,x+190,y+90))}
  // der rote Fleck: über den Tisch, über die Kante, unter den Tisch
  for(y=-61;y<-24;y++)for(x=34;x<116;x++){var q=hyp((x-72)/36,(y+55)/7)+(rau(x/7+50,y/4+50,8)-.5)*.6;if(y>-49)q=abs(x-66)/(18+rau(x/3+40,1,3)*8)+(y+48)/30+(rau(x/2+50,y/9+50,9)-.5)*.8;if(q<.9)pu(x,y,T(E.wein,.62-(y>-49?.12:0)-q*.14,x+90,y+90))}
  for(i=0;i<9;i++){x=-142+i*35;if(i===6){ka(x-5,-55,12,5,BZ[4]);ka(x-6,-56,3,7,E.wein[2]);continue}becher(x,-52,BZ,i);if(i%2)kl(x+13,-54,7,2.6,E.ton,{v:.7,rau:0})}
  amphore(-90,-52,18,34,1);kl(14,-60,11,6,BZ,{v:.5,rau:0});for(i=0;i<12;i++)bee(4+i%6*3.4,-66-(i/6|0)*3,E.traub,2+i%3);ka(-24,-64,3,12,E.leinen[5]);ka(-23,-68,2,4,E.glut[4]);ka(116,-66,3,14,E.leinen[5]);ka(117,-70,2,4,E.glut[4]);
  // Hocker davor
  for(i=0;i<8;i++){x=-166+i*44;var o=hs(i,3,2)*6;if(i===4){br(x-7,8,x-5,-12,4,HO,.55,1);br(x+7,8,x+5,-12,4,HO,.5,2);kl(x,-14,13,5,HO,{v:.7,rau:.03});continue}kl(x,-2+o,5,11,HO,{v:.62,rau:.03,k:i});for(var a=-1;a<2;a++)br(x+3,-2+o+a*6,x+20,-2+o+a*8,4,HO,.52,i+a+4)}
  sandale(92,8,.4,4);
  for(i=0;i<4;i++)br(-190+i*127,6,-190+i*127,-204,11,HF.holz,.54,i+20,RU);for(i=0;i<4;i+=3)rebstamm(-176+i*118,170,10,d.k+i);
  balken(-212,-196,212,-199,13,.62,3,{nagel:[22,148,275,402]});for(i=0;i<15;i++)br(-200+i*28.6,-220,-202+i*28.8,-190,7,HF.holz,.6,i+5,{zack:3});
  wlaub(-216,216,-216,24,d.k,.042,4);if(!KT)for(i=0;i<19;i++){x=-198+i*22;if(abs(x)>78)traube(x,-194+hs(i,1,d.k)*8,15,20+hs(i,2,d.k)*12,d.k+i)}wlaub(-206,206,-226,12,d.k+5,.03,3);
  se(-62,-192,-62,-172,0,2);se(62,-192,62,-172,0,2);tafel(0,-174,148,[H.t('laube1'),H.t('laube2')],5,.012)},
 // Fassstapel: vier unten, drei oben, darüber der Jahrgang
 stapel:function(d){var i,x;br(-150,4,-146,-190,10,HF.holz,.4,1,RU);br(150,4,146,-190,10,HF.holz,.36,2,RU);balken(-168,-2,168,-1,10,.4,3);
  for(i=0;i<4;i++)deckel(-117+i*78,-42,37,d.k+i,.5);for(i=0;i<3;i++)deckel(-78+i*78,-109,37,d.k+i+5,.56,i===1?0:1);for(i=0;i<4;i++){br(-137+i*78,2,-146+i*78,-10,9,HO,.6,i,{});br(-97+i*78,2,-88+i*78,-10,9,HO,.46,i+4,{})}
  [['fass1',-117,-58,36],['fass2',-39,-56,52],['fass3',39,-57,50],['fass4',117,-58,54],['jahr',-78,-124,60],['psst',78,-122,30]].forEach(function(q,i){tafel(q[1],q[2],q[3],[H.t(q[0])],i+3,(i%3-1)*.05)});
  // Full-bodied: ein Zipfel Toga klemmt im Deckel, daneben schaut eine Sandale heraus
  tafel(2,-126,84,[H.t('fass5')],8,-.03);for(x=0;x<17;x++)for(i=0;i<26-abs(x-8)*.7;i++)pu(-14+x+sin(i/6)*2,-86+i,T(E.leinen,.74+sin(x*1.1)*.2-i*.008,x+60,i+60));for(i=0;i<20;i++)pu(-12+i*.7+sin(i/3),-68+i*.24,H.C.rot[3]);sandale(9,-78,1.1,3);
  tropf(38,-14,8,2,E.wein);tropf(-80,-78,7,2,E.wein);
  // die anderen beiden oben: Kratzer von innen, Nägel von außen
  for(i=0;i<9;i++)ka(60+i*5,-140+abs(i-4)*3,2,2,EI[6]);for(i=0;i<5;i++)br(24+i*4,-36+i%2*3,22+i*4,-22,1,H.C.bleich,.8,i);
  H.schild(0,-212,236,62,[[H.t('tafel1'),2],[H.t('tafel2'),2]],{k:d.k%40,schief:-.014});wlaub(-124,-70,-212,9,d.k,.05);if(!KT){traube(-108,-206,13,20,1);traube(-92,-208,12,15,2)}
  amphore(-176,6,26,52,1);amphore(-196,8,22,42,3);korb(182,6,32,22,0,2)},
 // Kellertor im Hang: Rundbogen, ein Flügel offen, drinnen Fässer bis ins Dunkel
 keller:function(d){var x,y,i,a;for(y=-216;y<4;y++)for(x=-203;x<=203;x++){var e=-206*Math.pow(max(0,1-pow3(abs(x)/204)),.62)+(rau(x/40+90,3,d.k)-.5)*22+(rau(x/9+90,4,d.k)-.5)*5;if(y<e||abs(x)<62&&y>-104)continue;var t=y-e,gr=rau(x/22+90,y/12+90,d.k);pu(x,y,T(KT&&t<9+gr*8?E.schnee:t<16+gr*40||gr>.66?FA.gras:FA.erde,.58-x/190*.16-t*.0006+(rau(x/5+90,y/4+90,d.k+1)-.5)*.4,x+200,y+300))}
  for(i=0;i<14;i++)quader(-(66+zf(i,1,2)*6+24*(i%3)),-8-i*8.4%96,14,9,i,.5);for(i=0;i<14;i++)quader(74+zf(i,1,3)*6+22*(i%3),-8-i*8.4%96,14,9,i+20,.42);
  for(y=-124;y<4;y++)for(x=-62;x<=62;x++)if(y>-64||hyp(x,y+64)<61)pu(x,y,T(E.dunkel,.22+(y+124)/420+(hs(x>>1,y>>1,3)-.5)*.2,x+120,y+130));
  // Fassgasse
  [[9,-62],[13,-56],[18,-48],[25,-36]].forEach(function(p,i){for(var s=-1;s<2;s+=2)deckel(s*(12+i*9),p[1]+4,p[0]*.8,i+s,.1+i*.09,0)});for(i=0;i<6;i++)for(x=-58+i*5;x<=58-i*5;x++)for(y=0;y<4;y++)pu(x,3-i*4-y,T(FA.fels,.44-i*.05-(y>2?-.12:0),x+90,y+90));
  for(y=-148;y<-60;y++)for(x=-84;x<=84;x++){a=hyp(x,y+62);i=Math.atan2(-y-62,x)/Math.PI*13;var ke=floor(i)===6?6:0;if(a<59||a>80+ke+hs(floor(i),3,d.k)*3)continue;pu(x,y,T(FA.fels,.62-x*.0016+(hs(floor(i),1,d.k)-.5)*.2-(i-floor(i)<.07?.34:0)-(a<62?.2:a>78+ke?.14:0)+(rau(x/4+90,y/4+90,5)-.5)*.24,x+90,y+190))}for(i=0;i<4;i++){quader(-70,-8-i*15,12,8,i+40,.62);quader(70,-8-i*15,12,8,i+50,.46)}
  // rechter Flügel offen nach außen, linker angelehnt; Riegel nur außen
  for(i=0;i<5;i++)br(-56+i*8,2,-56+i*8,-88-i*7,8,HF.brett,.46+hs(i,1,d.k)*.12,i+9,{zack:2});br(-60,-24,-20,-24,5,EI,.4,3);br(-60,-74,-20,-76,5,EI,.42,4);for(i=0;i<6;i++)br(66+i*8,3+i*1.6,66+i*8,-84+i*5,8,HF.brett,.6+hs(i,2,d.k)*.12,i+19,{zack:2});br(64,-22,112,-16,5,EI,.5,5);br(64,-66,112,-54,5,EI,.5,6);br(80,-46,120,-38,8,HO,.76,7);ka(94,-49,5,12,EI[4]);
  laterne(34,-86,1);tafel(0,-172,172,[H.t('keller1'),H.t('keller2')],6,.014);
  // Garderobe: drei Mäntel, niemand holt sie
  br(-166,-70,-104,-72,6,HO,.7,8);[[-154,H.C.rot],[-136,E.leinen],[-118,LE]].forEach(function(p,i){for(y=0;y<46-i*5;y++)for(x=-7-y*.08;x<=7+y*.08;x++)pu(p[0]+x,-68+y,T(p[1],.56+sin(x*.8+i)*.2-x*.02-(y>40-i*5?.1:0),x+60,y+60))});tafel(-136,-92,78,[H.t('mantel')],3,-.03)},
 // Verkostung: Nase, Körper, Abgang
 note:function(d){var i,a;balken(-90,4,-86,-190,12,.52,1);balken(90,4,86,-190,12,.44,2);H.schild(0,-222,262,132,[[H.t('note0'),2],[H.t('note1'),2],[H.t('note2'),2],[H.t('note3'),2]],{k:d.k%40,schief:.01});
  // Weinrand vom Becher, Häkchen, Kratzfuß
  for(a=0;a<TAU;a+=.05)if(hs(a*9|0,1,2)>.2){pu(106+cos(a)*14,-108+sin(a)*12,E.wein[3]);pu(106+cos(a)*13,-108+sin(a)*11,E.wein[4])}for(i=0;i<3;i++){br(-122,-165+i*24,-117,-160+i*24,3,H.C.rot,.6,i);br(-117,-160+i*24,-106,-174+i*24,3,H.C.rot,.6,i)}
  balken(-100,-62,100,-60,10,.6,4);for(i=0;i<5;i++)becher(-76+i*30,-68,i===3?E.ton:BZ,i);ka(68,-72,14,5,E.ton[4]);ka(80,-73,3,7,E.wein[2]);for(i=0;i<3;i++)tropf(76+i*3,-58,6+i*7%11,2,E.wein);
  kl(-34,0,20,7,E.leinen,{v:.6,rau:.2});kl(-26,-3,6,3,E.wein,{v:.5});helm(44,-6,.9)},
 // Spindelpresse unterm Dach: Er war sehr verschlossen
 presse:function(d){var i,x,y,s;for(i=0;i<2;i++)br(-150+i*300,-16,-146+i*292,-190,9,HF.holz,.3,i,RU);wall(-140,140,40,d.k,.34,{nacht:.02});
  // Sockel, Lattenkorb voll Trester, Deckel, Spindel
  becken(0,2,74,17,18,E.mai,d.k);for(y=0;y<62;y++)for(x=-48;x<=48;x++){var l=((x+150)%11)<7;pu(x,-74+y+sqrt(max(0,1-x*x/2500))*7,l?T(HO,.56-x*.005+(hs(floor((x+150)/11),1,3)-.5)*.16-((x+150)%11<1?-.1:0),x+90,y+90):T(E.mai,.3+(hs(x>>1,y>>1,2)-.5)*.5,x+90,y+90))}
  for(i=0;i<3;i++)for(x=-49;x<=49;x++)ka(x,-70+i*25+sqrt(max(0,1-x*x/2500))*7,1,4,EI[x<-10?5:3]);for(i=0;i<34;i++)bee(-42+hs(i,1,4)*80,-80+hs(i,2,4)*9,E.traub,2+i%3);
  br(-46,-86,46,-86,10,HO,.66,5,{nagel:[8,80]});br(-34,-95,34,-95,9,HO,.6,6);for(y=-196;y<-98;y++){var g=((y+400+0)%8);for(x=-8;x<=8;x++)pu(x,y+x*.3,T(HO,.62-x*.04-(g<2?.3:g<4?-.12:0),x+60,y+300))}
  balken(-120,-158,120,-160,20,.56,7,{nagel:[14,226]});balken(-116,6,-112,-206,14,.56,8);balken(116,6,112,-206,14,.44,9);br(-86,-112,90,-124,8,HO,.7,10,RU);kl(0,-117,12,9,HO,{v:.6,rau:.05});se(88,-122,98,-60,3,3);
  tropf(-52,-14,13,3);tropf(-20,-8,9,3);kl(84,-2,22,13,HO,{v:.5,rau:.03});ka(64,-14,40,3,EI[4]);for(x=-18;x<=18;x++)for(y=-3;y<=3;y++)if(x*x/324+y*y/9<1)pu(84+x,-15+y,E.mai[y<0?2:4]);
  // was der Letzte anbehielt und was er sagte
  sandale(-72,8,.1,1);sandale(-70,14,.3,2);for(y=0;y<24;y++)for(x=0;x<72;x++)pu(102+x,-54+y-x*.05,KN[(x+y*7)%13?6:5]);H.wort(H.t('saft'),138,-46,1,E.wein[2]);
  H.dach(0,-252,372,58,E.ton,d.k,{oben:322,lage:12,stueck:9,halm:1});for(i=0;i<27;i++)kl(-158+i*12.2,-252+zf(i,1,d.k)*3,7,4.5,E.ton,{v:.62,rau:.06,k:i});tafel(0,-194,150,[H.t('presse1'),H.t('presse2')],7,-.012);laterne(-92,-188,1);amphore(-134,6,24,46,2)},
 // Kelterbecken: Halteseile, Stufe, Auslauf in den Bottich, vier Paar Schuhe, drei Rückkehrer
 kelter:function(d){var i,x;br(-80,-6,-78,-116,8,HF.holz,.42,1,RU);br(80,-6,78,-116,8,HF.holz,.36,2,RU);balken(-92,-112,92,-114,9,.58,3);for(i=0;i<4;i++){x=-54+i*32;if(i===2){se(x,-110,x+2,-88,0,2);continue}se(x,-110,x-5,-74,0,2);se(x,-110,x+5,-74,0,2);br(x-6,-73,x+6,-73,4,HO,.7,i)}
  becken(0,0,84,25,32,E.mai,d.k);for(i=0;i<54;i++){var a=hs(i,1,d.k)*TAU,q=sqrt(hs(i,2,d.k))*.8;bee(cos(a)*78*q,-36+sin(a)*21*q,i%7?E.traub:E.weiss,2+i%3)}for(i=0;i<5;i++)wblatt(pu,-50+i*26,-34+zf(i,1,3)*16|0,4,farbe(hs(i,2,3)),.6,i);
  // Auslauf links
  ka(-92,-18,16,7,FA.fels[5]);ka(-92,-15,14,3,E.mai[4]);tropf(-90,-11,9,4);for(x=-20;x<=20;x++)for(i=0;i<18;i++)pu(-92+x*(1-i*.006),-6+i-2+sqrt(1-x*x/441)*4,i===4||i===13?EI[x<0?5:3]:T(HO,.6-x*.01-((x+40)%7<1?.2:0),x+60,i+60));for(x=-20;x<=20;x++)for(i=-4;i<=4;i++)if(x*x/400+i*i/18<1)pu(-92+x,-8+i,E.mai[x*x/400+i*i/18>.75?1:i<0?3:4]);
  // Handabdruck am Rand
  kl(38,-12,5,5,E.wein,{v:.5,rau:.1});for(i=0;i<4;i++)br(34+i*3,-15,33+i*3.6,-22+abs(i-1.5),2,E.wein,.5,i);
  sandale(12,18,.1,1);sandale(14,24,.1,2);sandale(38,18,.2,3);sandale(40,25,.1,4);sandale(66,20,.9,5);
  tafel(4,-142,132,[H.t('kelter1'),H.t('kelter2')],d.k%30,-.02)},
 pick:function(d){spalier(-122,122,86,d.k);tafel(-46,-30,102,[H.t('pick1'),H.t('pick2')],6,-.03);korb(66,8,38,24,0,2);for(var i=0;i<4;i++)traube(54+i*9,-24+i%2*3,11,12,i+1);br(84,-12,90,-27,9,LE,.6,1);for(i=0;i<4;i++)br(85+i*3.4,-26,83+i*4.6,-36+abs(i-1.5)*2,3,LE,.62,i)},
 sauer:function(d){spalier(-120,120,82,d.k,{});tafel(38,-30,100,[H.t('sauer1'),H.t('sauer2')],8,.03);br(-70,8,-70,-14,4,HO,.55,8);br(-50,9,-50,-13,4,HO,.5,9);br(-76,-14,-46,-14,6,HO,.68,10);ka(-68,-22,8,5,E.ton[4]);bee(-58,-21,E.weiss,3)},
 // Fass als Tisch: Einer trank aus dem dritten Becher
 probe:function(d){for(var y=-54;y<5;y++){var t=(y+54)/59,w=33*(.84+.18*sin(t*3.14));for(var x=-w;x<=w;x++){var ring=abs(t-.14)<.035||abs(t-.84)<.035||abs(t-.36)<.025,p=floor((Math.asin(x/w)+1.6)*3.4);pu(x,y,ring?T(EI,.56-x/w*.3,x+90,y+90):T(HO,.56-x/w*.26+(hs(p,d.k,1)-.5)*.16-(((Math.asin(x/w)+1.6)*3.4)%1<.08?.2:0)+(rau(x/2+90,y/14+90,d.k)-.5)*.22,x+90,y+90))}}
  for(y=-9;y<=9;y++)for(x=-29;x<=29;x++)if(x*x/841+y*y/72<1)pu(x,-54+y,T(HO,.76-((x+60)%9<1?.24:0)+(rau(x/8+50,y/2+50,d.k)-.5)*.2,x+60,y+60));becher(-16,-54,BZ,1);becher(1,-50,BZ,2);ka(12,-55,12,6,E.ton[4]);ka(22,-56,3,8,E.wein[2]);tropf(26,-50,22,3,E.wein);
  // der dritte raucht grün
  for(var i=0;i<14;i++)pu(20+sin(i/2)*4,-62-i*2,E.weiss[3+i%3]),pu(21+sin(i/2)*4,-62-i*2,E.weiss[4]);
  br(58,4,58,-52,6,HF.holz,.5,2,RU);tafel(56,-84,94,[H.t('probe1'),H.t('probe2')],4,.03);
  // Spucknapf ist ein Helm; ein Paar Fersenspuren geht nach hinten weg
  for(x=-16;x<=16;x++)for(y=0;y<15;y++)if(x*x/256+y*y/225<1)pu(-56+x,-8+y,T(EI,.58-x*.014-y*.012,x+60,y+60));for(x=-15;x<=15;x++)for(y=-3;y<=3;y++)if(x*x/225+y*y/10<1)pu(-56+x,-8+y,y<-1?E.dunkel[3]:E.wein[3]);tafel(-58,-34,66,[H.t('spuck')],3,-.04)},
 // Korkschleuder: Kiste Munition, der Arm gespannt
 schleuder:function(d){var i;br(-60,2,44,2,9,HF.holz,.42,1);br(-56,8,50,8,9,HF.holz,.56,2,{nagel:[8,94]});br(-34,6,-10,-46,8,HF.holz,.5,3,RU);br(16,6,-8,-46,8,HF.holz,.44,4,RU);br(-34,-14,18,-14,6,HO,.5,5);se(-20,-20,4,-20,2,5);se(-20,-15,4,-15,2,5);br(-8,-16,54,-54,7,HO,.68,6,RU);kl(56,-56,12,8,LE,{v:.5,rau:.05});for(i=0;i<5;i++)korken(46+i*4,-63-(i%2)*4,i);se(50,-48,40,4,0,2);
  for(i=0;i<3;i++)br(-92,-3-i*8,-54,-3-i*8,8,H.C.bleich,.66+i*.05,i+9,{zack:2,nagel:[4,32]});for(i=0;i<26;i++)korken(-90+hs(i,1,3)*32,-26-hs(i,2,3)*9*(1-abs(hs(i,1,3)-.5)*1.4),i);H.wort(H.t('muni'),-73,-15,1,HO[0]);
  br(26,6,26,-70,6,HF.holz,.5,12,RU);tafel(20,-104,88,[H.t('kork1'),H.t('kork2')],5,.03)},
 // Kletterrebe: Wer stehen blieb, wurde integriert
 ranke:function(d){var i,k=d.k;br(-14,4,-18,-128,7,HF.holz,.44,1,RU);br(26,4,22,-120,7,HF.holz,.4,2,RU);br(-26,-116,38,-120,7,HF.holz,.56,3,RU);rebstamm(0,112,24,k);wurzel(2,-54,-46,-92,13,k+2,.54);wurzel(0,-70,50,-100,12,k+4,.46);wurzel(-10,-20,-52,-34,9,k+6,.5);
  // Beute der Rebe: Helm, Speer, Schild, Sandale
  br(-70,2,-50,-138,4,HO,.66,4,RU);br(-50,-138,-48,-154,6,EI,.7,5,{zack:2});kl(-52,-44,15,16,H.C.rot,{v:.5,rau:.04});kl(-52,-44,5,5,BZ,{v:.6,rau:0});helm(48,-74,1);sandale(18,-42,1.3,3);
  for(i=0;i<5;i++)for(var a=0;a<TAU*1.4;a+=.16){var r=5+i;pu(-60+i*28+cos(a)*r*(1-a*.07),-62-i*9%40+sin(a)*r*(1-a*.07),FA.blatt[5]);pu(-60+i*28+cos(a)*r*(1-a*.07)+1,-62-i*9%40+sin(a)*r*(1-a*.07),FA.blatt[3])}
  wurzel(-34,-30,-66,-58,5,k+8,.6);wurzel(30,-84,64,-66,5,k+9,.6);wlaub(-72,74,-130,24,k,.046,4);wlaub(-66,-30,-88,14,k+3,.04,3);wlaub(30,68,-98,13,k+4,.04,3);if(!KT)[-52,-24,8,36,58].forEach(function(x,i){traube(x,-116+i%2*7,14,22,k+i)});tafel(4,-22,136,[H.t('rank1'),H.t('rank2')],7,.02)},
 // Liegendes Fass mit Luftlöchern und Strohhalm
 zeuge:function(d){var i;br(-44,6,-30,-12,10,HO,.5,1);br(44,6,30,-12,10,HO,.42,2);br(-56,6,56,6,8,HF.holz,.5,3);fass(0,-36,124,34,d.k,.56);
  for(i=0;i<7;i++){kl(-22+i%4*13,-52+(i/4|0)*10,2.4,2.4,E.dunkel,{v:.3,rau:0})}br(42,-58,48,-88,3,H.C.stroh,.8,1);br(48,-88,56,-92,3,H.C.stroh,.8,2);ka(-6,-73,12,5,E.kork[3]);
  // Faustspuren von innen: zwei Dauben wölben sich
  br(-50,-30,-26,-31,5,HO,.86,4,{zack:2});br(-44,-36,-34,-22,2,HO,.1,5);tropf(62,-22,10,3,E.wein);kl(66,4,13,4,E.wein,{v:.5,rau:.2});tafel(4,-30,122,[H.t('zeuge1'),H.t('zeuge2')],7,-.02)},
 rand:function(d){spalier(-128,128,74+hs(d.k,1,1)*12,d.k,{leer:hs(d.k,2,1)<.25})},
 zypresse:function(d){zyp(210+hs(d.k,1,1)*80,1,d.k)}};
function korken(x,y,k){ka(x,y,6,4,E.kork[3]);ka(x,y,6,1,E.kork[5]);ka(x,y+3,6,1,E.kork[1]);ka(x+(k%2?0:5),y,1,4,k%3?E.kork[1]:E.wein[3])}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h,T,b,k,s){br(x,3,x,-h,5,HF.holz,.5,k,RU);tafel(x+2,-h-T.length*13+2,b,T.map(function(t){return H.t(t)}),k,s)}
var KLEIN={
 spur1:[1206,884,130,60,function(){pfahl(0,28,['spur1','spur2'],102,5,.03)},1],
 spur3:[1010,620,120,48,function(){pfahl(0,24,['spur3'],98,8,-.05)},1],
 verloren:[1092,742,40,14,function(){sandale(-6,-4,2.4,1)},1],
 buch:[1004,440,130,76,function(){br(-10,3,-3,-34,6,HO,.5,1,RU);br(12,3,5,-34,6,HO,.44,2,RU);for(var y=0;y<20;y++)for(var x=-25;x<=25;x++)pu(x+y*.1,-52+y+abs(x)*-.12,T(KN,abs(x)<2?.4:.86-(y%4===2&&abs(abs(x)-13)<9?.4:0),x+60,y+60));br(-27,-31,27,-31,4,LE,.4,3);kl(14,-44,5,4,E.wein,{v:.5,rau:.2});tafel(4,-76,92,[H.t('buch1')],4,.02);tafel(-34,-20,34,[H.t('buch2')],3,.06);tafel(32,-18,38,[H.t('buch3')],5,-.04)},1],
 grab:[1800,1034,100,70,function(){quader(0,-24,41,25,5,.56);H.wort(H.t('grab1'),0,-40,1,FA.fels[0]);H.wort(H.t('grab2'),0,-26,1,FA.fels[0]);becher(-48,3,BZ,1);for(var i=0;i<9;i++)br(-30+i*7,3,-32+i*7.6,-5-hs(i,1,1)*6,2,FA.gras,.6,i)},1],
 // sechs frische Hügel, sechs Reben; eine hat Zehenabstand
 neu:[470,1300,250,66,function(){for(var i=0;i<5;i++){var x=-92+i*46;kl(x,0,19,8,FA.erde,{k:i,v:.42,rau:.3});br(x,-4,x+2,-26,3,E.rinde,.55,i,RU);wblatt(pu,x-4,-27,4,farbe(hs(i,1,2)),.6,i);wblatt(pu,x+6,-24,3,farbe(hs(i,2,2)),.55,i+2)}br(104,4,112,-44,4,HO,.62,8,RU);br(103,4,101,16,12,EI,.5,9);pfahl(0,34,['neu1','neu2'],118,6,-.02)},1],
 luft:[1440,1250,120,70,function(){for(var i=0;i<3;i++)amphore(-30+i*22,2,16,32+i%2*4,i,{offen:1,oel:0});pfahl(34,28,['luft1','luft2'],108,6,.03)}],
 oeffner:[1380,880,50,84,function(){for(var i=0;i<62;i++){var a=i*.42,x=cos(a)*7*(i<14?i/14:1);ka(x-1,2-i,4,2,EI[sin(a)>0?6:3])}br(0,-58,2,-72,5,HO,.5,1,RU);br(-14,-74,16,-75,6,HO,.66,2,RU);tafel(2,-32,56,[H.t('oeffner')],3,.03)}],
 hilfe:[690,470,120,60,function(){pfahl(0,28,['hilfe1','hilfe2'],104,4,-.03);sandale(20,2,.2,1)}],
 haus:[1596,1254,170,70,function(){for(var i=0;i<3;i++)amphore(-44+i*17,2,15,28,i);ka(-48,-20,8,8,KN[6]);ka(-46,-18,2,2,E.dunkel[0]);ka(-43,-18,2,2,E.dunkel[0]);pfahl(24,28,['gift1','gift2'],132,5,.02)}],
 rosine:[1812,806,110,60,function(){br(-40,0,10,-2,12,HF.brett,.62,1,{zack:2});for(var i=0;i<26;i++)kl(-36+hs(i,1,6)*42,-7-hs(i,2,6)*5,2.6,2,E.mai,{k:i,v:.4,rau:.3});pfahl(32,26,['diaet','diaet2'],66,4,.04)}],
 tot:[740,618,90,40,function(){kl(0,-2,4,3,E.traub,{v:.6,rau:.1});for(var i=0;i<20;i++){var a=i/20*TAU;ka(cos(a)*13,-2+sin(a)*7,2,2,E.kreide[2])}tafel(4,-28,80,[H.t('leiche')],3,-.03)},1],
 vino:[960,1300,110,62,function(){amphore(-30,2,28,50,1);br(-42,-22,-20,-12,3,E.ton,.1,2);pfahl(26,26,['krug1','krug2'],78,7,.03)}],
 kiste:[1200,1294,90,40,function(){for(var i=0;i<3;i++)br(-44,-6-i*11,44,-6-i*11,11,H.C.bleich,.66-i*.04,i,{zack:2,nagel:[4,68]});H.wort(H.t('kiste'),0,-32,1,HO[0]);br(0,-19,0,-7,3,H.C.rot,.5,1);for(i=0;i<5;i++)ka(-4+i,-8+i,9-i*2,1,H.C.rot[2]);for(i=0;i<5;i++)korken(-28+i*13,2+i%2*3,i)}],
 alibi:[250,650,100,60,function(){pfahl(0,28,['alibi1','alibi2'],88,6,.03);for(var i=0;i<3;i++){ka(14+i*3,-5-i*2,18,5,KN[5+i%2]);ka(14+i*3,-1-i*2,18,1,KN[3])}}],
 letzte:[1490,690,144,44,function(){traube(0,-24,8,7,1);br(0,-28,-3,-36,2,E.rinde,.5,1);br(-24,2,-3,-36,3,HO,.6,2);br(20,2,-3,-36,3,HO,.5,3);tafel(2,-4,132,[H.t('traube')],6)}],
 wasser:[560,454,80,46,function(){amphore(24,2,18,30,2);br(16,-20,32,-8,2,H.C.rot,.6,1);br(32,-20,16,-8,2,H.C.rot,.6,2);pfahl(-12,20,['wasser'],70,3,.05)}],
 geher:[1790,1270,140,46,function(){pfahl(0,24,['schlaf'],122,8,-.03);br(24,4,50,-30,4,HO,.62,1,RU);sandale(-30,2,.1,1);sandale(-34,8,2.8,2)}],
 messer:[770,734,44,16,function(){br(-16,-3,2,-6,5,HO,.6,1,RU);for(var i=0;i<18;i++)ka(2+i*.9,-8-sin(i/11)*8+i*.3,3,4-i/8,EI[i%5?6:4])}],
 trichter:[1098,1282,50,34,function(){for(var y=0;y<20;y++)for(var x=-13+y*.55;x<13-y*.55;x++)pu(x,-26+y,T(BZ,.62-x*.02-y*.01,x+40,y+40));ka(-2,-8,4,8,BZ[3]);for(x=-12;x<12;x++)pu(x,-26,E.dunkel[3]);kl(0,2,9,3,E.wein,{v:.6,rau:.2})}],
 kissen:[640,416,60,24,function(){kl(0,-7,20,8,E.leinen,{v:.62,rau:.06});du(0,-10,.7);for(var i=0;i<12;i++)du(-6+i,-9+(i%2),.8);korken(18,-3,1)}],
 wuerfel:[870,684,40,12,function(){[[-8,-6],[6,-3]].forEach(function(p,i){ka(p[0],p[1],7,7,KN[6]);ka(p[0],p[1]+6,7,2,KN[3]);ka(p[0]+3,p[1]+2,1,1,E.dunkel[0]);if(i)ka(p[0]+1,p[1]+4,1,1,E.dunkel[0])})}],
 kranz:[1300,662,50,18,function(){for(var a=0;a<TAU;a+=.45)wblatt(pu,cos(a)*15|0,-6+sin(a)*7|0,3,farbe(hs(a*9|0,1,3)),.5,a);bee(-3,1,E.traub,3);bee(3,2,E.traub,3)}],
 zahn:[940,900,30,10,function(){ka(-3,-6,5,5,KN[6]);ka(-3,-1,2,3,KN[5]);ka(0,-1,2,3,KN[5]);ka(-3,-6,5,1,E.wein[3])},1],
 scherben:[1660,640,60,18,function(){amphore(-8,2,20,16,1);for(var i=0;i<8;i++)kl(-14+hs(i,1,8)*40,-1+zf(i,2,8)*8,4,3,E.ton,{k:i,v:.55,rau:.4});kl(12,3,10,3,E.wein,{v:.5,rau:.2})}],
 stopfen:[1318,1306,60,26,function(){for(var i=0;i<11;i++)korken(-16+i%4*8+(i/4|0)*4,-2-(i/4|0)*5,i)}],
 butte:[300,1090,70,60,function(){korb(0,2,32,44,0,3);se(-12,-34,-18,-4,5,3,LE);wblatt(pu,4,-46,5,E.herbst,.6,1)}],
 schere:[1130,1226,40,14,function(){br(-14,-2,8,-9,3,EI,.66,1);br(-14,-9,8,-3,3,EI,.55,2);for(var a=0;a<TAU;a+=.2){pu(12+cos(a)*4,-11+sin(a)*3,EI[5]);pu(12+cos(a)*4,-2+sin(a)*3,EI[4])}}],
 ring:[1262,570,24,8,function(){for(var a=0;a<TAU;a+=.2)ka(cos(a)*4,-4+sin(a)*3,2,2,BZ[a>3?7:4]);ka(-1,-9,3,3,H.C.rot[4])}]};
function kram(b){szene(b);var L=[],n=0;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(y>420&&S.L.some(function(o){return hyp(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round((hs(n,S.s,61)-.5)*26);y+=round((hs(n,S.s,62)-.5)*12)}
  (function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>40?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // unterer Rand, so tief läuft niemand: die nächsten Rebzeilen, gleich ins Bild gemalt
 if(S.w!==3)[110,420,700,1330,1640,1950].forEach(function(x,i){x+=round(zf(i,S.s,70)*50);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1462,male:function(g){var B=H.zeichnung(340,150,170,130,function(){spalier(-140,140,84,S.s+i*17)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Körbe voll Trauben und eine Rückentrage, höchstens 108 × 74 ──
function haufen(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;function voll(x,y,b,n,k){for(var i=0;i<n;i++){var u=zf(k,i,1)*1.7;traube(x+u*b*.4,y-6-(1-u*u)*11*hs(k,i,2),11,13,k+i*5+(i%4?1:0))}wblatt(pu,x-b*.3|0,y-6,4,farbe(hs(k,1,3)),.56,k);wblatt(pu,x+b*.34|0,y-2,3,E.gold,.6,k+1)}
  if(f===2){korb(0,-18,40,30,0,3);voll(0,-50,38,9,3);korb(-25,2,46,22,0,17);voll(-25,-22,46,11,17);korb(25,4,48,22,0,31);voll(25,-20,48,11,30)}
  else if(f===1){korb(-27,-2,42,24,0,9);korb(20,4,48,22,0,31);voll(20,-18,42,6,30);traube(-20,-4,11,12,2);bee(-44,3,E.traub,3);bee(-6,5,E.traub,3)}
  else{korb(-24,0,42,20,0,3);for(i=0;i<16;i++)br(20,-2,20+cos(i*.8)*(9+i%4*2),-3+sin(i*.8)*5,2,E.rinde,.5,i);bee(4,2,E.traub,3);bee(38,4,E.traub,2);wblatt(pu,-6,4,4,E.herbst,.5,2)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],ke=S.L[0],la=S.D[0],st=S.D[1],kt=S.D[2];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Laub weht aus der Laube
 teil(la.x+214,la.y-170,96,176,10,0,10,7,1.6,false,function(i){if(!i)return;for(var j=0;j<4;j++){var t=i/10-j*.13;if(t<=0||t>.95)continue;wblatt(pu,4+t*66+sin(t*9+j)*9|0,12+t*142+j*5|0,3,j%2?E.gold:E.herbst,.5+sin(t*14)*.2,i+j)}});
 // Kelter tropft in den Bottich
 teil(ke.x-88,ke.y-11,12,18,6,0,6,8,.6,false,function(i){if(i)kl(0,1+i*i*.24,2,2.4,E.mai,{v:.75,rau:0})});
 // In der Maische steigen Blasen auf, an einer Stelle auffallend regelmäßig
 teil(ke.x+30,ke.y-30,40,16,20,8,8,6,1.7,false,function(i){if(!i)return;[[-9,0,0],[4,2,2],[-1,-3,4]].forEach(function(p){var q=i-p[2];if(q<1||q>3)return;for(var a=0;a<TAU;a+=.3)pu(p[0]+cos(a)*(q+1),p[1]+sin(a)*(q*.6+.6),E.mai[a>3?6:2])})});
 // Ein Fässchen rollt vor dem Stapel hin und her. Niemand schiebt
 teil(st.x+20,st.y+14,96,34,48,28,12,6,1.1,false,function(i){var x=sin(i/12*TAU)*28,r=11;for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var q=hyp(X,Y)/r;if(q>1)continue;var w=x/r,u=X*cos(w)+Y*sin(w);pu(x+X,-r+Y,q>.84?T(EI,.5-(X+Y)*.015,X+40,Y+40):T(HO,.58-(abs((u+22)%6)<1?.26:0)-(X+Y)*.01+(abs(u)<2&&abs(-X*sin(w)+Y*cos(w)-5)<2?-.5:0),X+40,Y+40))}},1);
 // Laterne im Keller
 teil(kt.x+34,kt.y-92,40,40,20,6,8,5,0,true,function(i){var w=sin(i/8*TAU)*.24;se(0,-4,sin(w)*10,8,0,2);laterne(sin(w)*16,cos(w)*10+3,1)});
 return L}

function fassung(f){FA=FASS[f]||FASS.gruen;HF=H.FASSUNG[f]||H.FASSUNG.gruen;TR=FA===FASS.trocken;KT=FA===FASS.kalt}
G.AT3BETRIEBPLATZ.melde({id:'vineyard',karren:[900,1190],posten:{feuer:[[1560,1040],[1420,590]],barrikade:[[1130,650],[1420,1160]],turm:[1740,690],glocke:[1580,540],huette:[1690,1140]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b.fassung);var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);hang(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;gut(g,b)},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||KT&&/rand|zyp/.test(d.typ)?5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'grapes',x:1080,y:1062,r:40,male:function(g,f,h){an(h||H);if(!FA)fassung(S&&JSON.parse(S.k)[2]);haufen(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.D[0].x-20,y:312,r:230,farbe:f,kraft:k},{x:S.D[0].x+118,y:308,r:170,farbe:f,kraft:k*.8},{x:S.D[2].x+34,y:296,r:220,farbe:f,kraft:k},{x:S.D[4].x-92,y:206,r:240,farbe:f,kraft:k*.9}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
