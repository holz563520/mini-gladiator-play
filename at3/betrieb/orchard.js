// WAS DIE DATEI TUT: Kampfbild „Orchard“ (RZ38, RAUBZUG_FAHRPLAN.md): Reif zum Essen, überreif zum Werfen. Vorlage ist iron-mine.js (RZ11), Werkzeug aus vineyard.js (RZ37), Laubballen aus olive-grove.js (RZ36).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
//  oben: Wiesenhang mit runden Obstbäumen in geraden Reihen, die auf einen Punkt zulaufen (hang, reihen), davor ein Flechtzaun. Am Zaun: Apfellager, Schildbaum mit Handschuhen, Bienenstand, Baum der Erkenntnis mit Stoffschlange, Baumkelter
//  Arbeitsweg: Baumreihen → Leiter → Kisten → Lagerkeller (Luke) → Karren. Am Boden verraten ihn grüne Wiese, Baumscheiben im Raster (S.SCH), Ringe aus Fallobst, Leiterabdrücke und Wespenlöcher
//  Baum: baum() mit Kalkanstrich am Stamm, laub() Blatt für Blatt, ob() Apfel, feige() Feige. Kleinkram: KLEIN, rund drei Viertel liegen je Garten da (Seed)
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,FA,HF,TR,KT,pu,ka,kl,br,se,du,HO,KN,EI,LE,BZ,BL,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,min=Math.min,max=Math.max,floor=Math.floor,round=Math.round,hyp=Math.hypot;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 rot:F('360a0a 66120f 981d16 c52f1d e0502c f0854f ffd3a6'),gelb:F('523808 80600f ad891c d3ae2f ebce51 f7e78c fffad2'),gruen:F('26380c 3e5914 5b7d20 7ea233 a2c24f c8dc80 eef6c4'),
 feig:F('170b1d 2b1438 442154 603372 805093 a980b6 d9b9de'),mus:F('3c0f16 64202a 8d3a3c b25b50 cf8468 e5b08c f5dab8'),faul:F('1d1009 341d10 4e2e18 6a4322 885d34 a77c4d c69f70'),
 rinde:F('1d1713 302721 473b32 5f5145 78695a 938472 b0a18d cdc0ac'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),
 ton:F('4a2115 6b3220 8c452b aa5b39 c4754d d99468 e9b48c'),hellton:F('5a4430 7d6244 9e805c bd9d75 d5b98f e8d2ac f5e8cb'),
 most:F('4a2606 7a430c ab6715 d18e27 ebb44a f7d680 fff0b8'),honig:F('5a2c04 8f4c08 c67812 eba42a ffca55 ffe698'),
 kalk:F('9a9384 b6b0a1 cfcabc e2ded2 f1eee5 fbfaf5'),glut:F('5a140a 9c2a10 d8541a f59a2e fdd462 fff3bf'),leinen:F('75695a 988b78 b8ac97 d3c9b5 e8e0cf f7f3e8'),
 stoff:F('16301c 24502a 37713a 55934c 7fb465 b2d48e'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),bluete:F('b9b48a e8e4c8 fffdf0')};
var FASS={
 gruen:{fels:F('2b2c29 42443e 5c5f56 777a6f 929488 abada0 c4c5b8 dbdacd'),gras:F('22371a 324c20 456229 587534 6c8a40 84a04f a0b768 bfd08c'),erde:F('2c1b10 432b1a 5a3d26 715034 886545 a07d59 b99872 d2b691'),pfad:F('4f3b23 6a5131 846942 9b7f55 b0956a c4ab82 d6c19c e6d6b8'),laub:F('1b3414 28481b 375c22 4a712b 608837 7a9f46 98b75d b5cc7a'),fern:['7f9f9c','64857d','4c6a5b']},
 trocken:{fels:F('3f362b 5f5344 7e705d 9d8e78 b8aa93 cfc3ad e1d7c4 f0e9da'),gras:F('4a4319 635a26 7d7234 958842 aa9c53 bfb06b d2c58a e5dbb0'),erde:F('43291a 5d3d28 775238 8f694b a68061 bc997b d1b498 e4cfb8'),pfad:F('74583a 8e7050 a68866 bb9f7d cdb495 ddc8ae eadac6 f4eadc'),laub:F('2a3c15 3d521f 526a2a 6a8138 84984a 9fae60 b9c37c d0d69a'),fern:['b7ab93','96957c','747c64']},
 kalt:{fels:F('222830 363f4a 4e5965 687480 838f9a 9daab3 b8c3ca d3dbdf'),gras:F('2f4139 40544a 53695c 68806f 7f9584 98aa99 b3c1b1 cfd8cc'),erde:F('2b211c 40332b 57473c 6e5c50 867366 9f8c7f b8a89c d2c6bc'),pfad:F('494039 5f544b 766a60 8c8076 a2968c b7aca3 cbc2ba dfd8d2'),laub:F('3a1f10 582f16 77431e 965b29 b2763a c99552 dcb678 efd8a8'),fern:['a3b2c4','8595a9','64748a']}};
function an(h){H=h;hs=h.hs;rau=h.rau;pu=h.punkt;ka=h.kasten;kl=h.klumpen;br=function(a,b,c,d,w,r,v,k,o){H.brett(a,b,c,d,w,Object.assign({r:r,v:v,k:k|0},o))};se=h.seil;du=h.dunkel;var C=h.C;HO=C.holz;KN=C.knochen;EI=C.eisen;LE=C.leder;BZ=C.bronze;BL=C.bleich}
function zf(a,b,c){return hs(a,b,c)-.5}
function glatt(P,n){var R=[],i,j;for(i=0;i<P.length-1;i++){var a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(j=0;j<n;j++){var t=j/n,u=t*t,v=u*t;R.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*u+(3*b[0]-a[0]-3*c[0]+d[0])*v),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*u+(3*b[1]-a[1]-3*c[1]+d[1])*v)])}}R.push(P[P.length-1]);return R}
// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(38),w=b.wasser|0,s=b.seed%9973,i,n,x,y;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'luke',x:j(1250,6),y:w===3?j(1040,4):j(1070,8),r:54,mb:330,mh:210},
  {typ:'schleuder',x:w===4?j(540,8):j(436,14),y:j(606,8),r:44,mb:360,mh:260},
  {typ:'fall',x:j(866,8),y:j(508,6),r:40,mb:300,mh:320},
  {typ:'ziel',x:j(1292,6),y:j(506,8),r:42,mb:260,mh:220},
  {typ:'feigen',x:w===4?j(420,6):j(350,14),y:j(914,10),r:42,mb:330,mh:330},
  {typ:'wurm',x:j(600,10),y:w===3?j(1020,8):j(1112,10),r:46,mb:280,mh:210},
  {typ:'spital',x:w===2?j(1560,6):j(1722,14),y:j(918,8),r:44,mb:320,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'lager',x:258,y:378,mb:480,mh:370},{typ:'schild',x:652,y:376,mb:440,mh:450},{typ:'bienen',x:1056,y:374,mb:400,mh:330},{typ:'schlange',x:1424,y:376,mb:400,mh:420},{typ:'presse',x:1816,y:380,mb:500,mh:330}];
 for(i=0;i<2;i++){if(w===(i?2:4))continue;for(y=520+z()*30,n=0;y<(w===3?1180:1390);y+=138+z()*34,n++)D.push({typ:n%4===2?'stumpf':'rand',x:round(i?2066-z()*70:14+z()*70),y:round(y),mb:320,mh:340})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 S={k:k,s:s,R:R,w:w,L:L,D:D,weg:b.strasse?R.wegY:null,SCH:[]};var g=L[0];
 S.WEGE=[[[g.x-20,g.y],[1090,1120],[900,1190]],[[258,386],[300,500],[560,700],[660,900],[760,1090],[900,1190]],[[1816,392],[1640,560],[1560,780],[1420,960],[g.x,g.y+10]],[[-20,760],[320,770],[700,800],[1240,798],[1700,780],[2100,800]],[[1056,384],[1040,500],[1010,650],[980,800]]].map(function(P,i){var q=glatt(P,7);q.b=[36,24,24,19,17][i];return q});
 // Baumscheiben im Raster, jede zweite Reihe versetzt. In der Mitte sind die Bäume gefällt: freies Wurffeld
 for(n=0;n<8;n++)for(i=-1;i<10;i++){x=118+i*232+(n&1)*116+(hs(i+2,n,s+1)-.5)*22;y=474+n*122+(hs(i+2,n,s+2)-.5)*16;if(y>1410||L.some(function(o){return hyp(o.x-x,(o.y-y)*1.5)<118})||hyp(x-900,(y-1190)*1.6)<150)continue;S.SCH.push([round(x),round(y),44+hs(i+2,n,s+3)*16])}
 return S}
function fuss(x){return 346+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
function gipfel(x){return 112-34*sin(x/2080*Math.PI)*(.6+rau(x/400,4,S.s)*.8)+sin(x/330+S.s%7)*13+(rau(x/70,5,S.s)-.5)*8}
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
function wblatt(f,x,y,s,R,v,w){for(var j=-s;j<=s;j++)for(var i=-s;i<=s;i++){var d=hyp(i,j*1.12);if(d>s*(.76+.3*cos(5*Math.atan2(j,i)+w)))continue;var c=floor((v-(i+j)/s*.07)*R.length);if(s>3&&(i===0&&j>-1||i===j&&i<0))c++;f(x+i,y+j,R[c<0?0:c>=R.length?R.length-1:c])}}
// Obst: f = Punktmaler, r = Halbmesser, R = Farbreihe; art 1 angefault, 2 Biss
function ob(f,x,y,r,R,k,art){x=round(x);y=round(y);var q=ceil(r);for(var j=-q;j<=q;j++)for(var i=-q;i<=q;i++){var d=hyp(i,j*1.08)/(r+.3);if(d>1)continue;if(art===2){var e=hyp(i-r*.95,j+r*.1)/r;if(e<.6){if(e>.34)f(x+i,y+j,E.kalk[3]);continue}}var c=round(3.4-i/r*1.1-j/r*1.5-(r>3.4?d>.8?i+j>0?2:1.3:0:d>.84&&i+j>0?.8:0)),W=R;if(art===1&&hyp(i-r*.3,j-r*.2)<r*.55)W=E.faul;f(x+i,y+j,W[c<0?0:c>5?5:c])}if(r>1.7)f(x-(r*.4|0),y-(r*.45|0),R[6]);if(r>2.4){f(x,y-q,E.faul[1]);f(x+1,y-q-1,E.faul[2]);if(k%3===0)f(x+2,y-q,FA.laub[5])}}
function ceil(v){return Math.ceil(v)}
function feige(f,x,y,r,k,R){R=R||E.feig;x=round(x);y=round(y);for(var j=-r*1.7;j<=r;j++){var w=j<0?r*(1+j/(r*1.9)):sqrt(max(0,1-j*j/r/r))*r;for(var i=-round(w);i<=w;i++)f(x+i,y+j,R[r>3.4&&abs(i)>w-1?0:max(0,min(6,round(3-i/r*1.2-j/r*.7+(i===-round(r*.4)&&j>-r*.6&&j<r*.3?2:0)))) ])}f(x,y-r*1.7-1,E.gruen[2])}
function sorte(a){return a<.52?E.rot:a<.76?E.gelb:a<.87?E.gruen:E.rot}
// Wiesenhang: Fahrgassen laufen auf einen Punkt über der Mitte zu, unter den Reihen liegt Schatten
var CX=1010;
function tief(x,t){var o=gipfel(x);return o+(fuss(x)-o)*t}
function hang(b){var s=S.s,kalt=KT||b.schnee;for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x);for(var y=floor(o);y<u;y++){var t=(y-o)/(u-o),sp=(x-CX)/(36+t*150),f=abs(sp-round(sp)),gr=rau(x/40,y/14,s+3)-.5,n=hs(x>>1,y>>1,s%97)-.5,v=.5+gr*.26+n*.13+(f<.2?-.13:f>.34?.07:0)+sin(t*34)*.03+(y-o<3?.12:0);
   P(x,y,b.schnee&&gr>-.2||kalt&&gr>.22?T(E.schnee,v+.18,x,y):f>.42&&t>.2?T(FA.pfad,v-.06,x,y):T(FA.gras,v,x,y))}}}
function reihen(g,b){var s=S.s,sn=b.schnee?4:0,R=[[.03,.17],[.17,.25],[.34,.34],[.55,.45],[.8,.6]],i,n,B;
 R.forEach(function(r,n){var V=[0,1,2,3].map(function(i){return H.zeichnung(170,170,85,146,function(){baum(0,0,r[1],s+n*40+i*7+3,{fern:1,R:i===3?E.gelb:E.rot})},{umriss:1,schnee:sn})}).map(function(q){var c=H.leinwand(250,180),k=c.getContext('2d');H.schatten(k,q,q.ax,q.ay,null,.28);k.drawImage(q.c,0,0);return{c:c,ax:q.ax,ay:q.ay}}),w=36+r[0]*150;
  for(i=-ceil(CX/w)-1;i*w<B0-CX+80;i++){if(hs(i+60,n,s+5)<.05)continue;var x=CX+i*w+zf(i+60,n,s+6)*w*.1,y=tief(max(0,min(B0-1,x)),r[0])+6*r[1],q=V[floor(hs(i+60,n,s+9)*4)];g.drawImage(q.c,round(x)-q.ax,round(y)-q.ay)}});
 // Flechtzaun am Fuß: Pfosten, Ruten, auf jeder dritten Spitze steckt ein Apfel
 B=[0,1,2].map(function(k){return H.zeichnung(250,74,125,58,function(){for(var y=-28;y<1;y++)for(var x=-122;x<122;x++){var r=(y+40)/4.4|0,p=sin((x+122)/244*TAU*5+(r&1?Math.PI:0));if(hs(x>>4,r,k+3)<.05)continue;pu(x,y,T(E.korb,.42+p*.2-((y+40)%4.4<1?.24:0)+(rau(x/12+60,r*3,k)-.5)*.3,x+130,y+60))}for(i=0;i<5;i++){x=-98+i*48.8;br(x,4,x+zf(i,k,2)*3,-37-hs(i,k,1)*7,6,HF.holz,.54,k+i,{rund:1,spitz:6});if((i+k)%3===0)ob(pu,x,-40-hs(i,k,1)*7,4,sorte(hs(i,k,4)),i,i&1)}},{umriss:1,schnee:sn})});
 for(i=0;i<9;i++){x=100+i*240;q=B[i%3];g.drawImage(q.c,x-q.ax,round(fuss(min(B0-1,x)))+7-q.ay)}var x,q}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,n,schnee=!!b.schnee,W=S.WEGE,g=S.L[0];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var pf=-60,bs=-60;
  for(n=0;n<W.length;n++){var q=W[n],d=1e9;for(k=1;k<q.length;k++){var p=q[k-1],r=q[k],dx=r[0]-p[0],dy=r[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;var ex=x-p[0]-dx*t,ey=(y-p[1]-dy*t)*1.25,e=ex*ex+ey*ey;if(e<d)d=e}d=sqrt(d);if(d<q.b*1.4+60)pf=max(pf,q.b*(.7+rau(x/60,y/50,s+n)*.7)-d)}
  [[g,110],[{x:910,y:1176},120],[{x:258,y:392},150],[{x:1816,y:396},150],[{x:1056,y:386},120]].forEach(function(e){var h=hyp(x-e[0].x,(y-e[0].y)*1.7);if(h<e[1]*1.15+60)pf=max(pf,e[1]*(.75+rau(x/50,y/40,s+20)*.4)-h)});
  if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  for(n=0;n<S.SCH.length;n++){q=S.SCH[n];dx=abs(x-q[0]);if(dx<110&&abs(y-q[1])<60)bs=max(bs,q[2]*(.9+rau(x/30,y/18,s+n)*.2)-hyp(dx,(y-q[1])*2))}
  fe[0][o]=max(-60,pf);fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/46,y/28,s+4)*.4;fe[2][o]=bs;var mi=hyp((x-1040)/1040,(y-800)/640);
  fe[3][o]=rau(x/190,y/90,s+7)*.6+rau(x/50,y/30,s+8)*.4+mi*mi*.16;fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.16+(rau(x/90,y/60,s+10)-.5)*.1;fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var SI=new Float32Array(256);for(i=0;i<256;i++)SI[i]=sin(i/256*TAU)*.032;var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);var MX=new Float32Array(B0);for(x=0;x<B0;x++){F0[x]=fuss(x);MX[x]=sin((x%150-75)/48)*9}MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=2,v,r=FA.gras,na=z[5]+(rau(x/75,y/75,s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?FA.erde:E.wasser;v=.36+(na<16?.1:.05)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*24>0){m=1;r=FA.pfad;v=.44+l1*.24+l2*.28+(a3-.5)*.12}
   else if(z[2]+fr*36>0){m=3;r=FA.erde;v=.4+l1*.26+l2*.34+(a3-.5)*.14}
   // hohes Gras und Klee stehen, wo die Sense nicht hinkam; sonst Mahd in Bögen
   else if(z[3]+fr*.24>.66){m=4;v=.38+l3*.4+l2*.34+(a1-.5)*.2}
   else v=.5+l3*.2+l2*.15+l1*.08+(a1-.5)*.08+SI[(y+MX[x]+z[1]*30)*8.55&255];
   if(schnee&&m!==5&&z[6]+fr*.24+(m===3?-.12:0)>(m===1?.62:.42)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}else if(KT&&!schnee&&m!==5&&m!==1&&z[6]+fr*.3>.63){r=E.schnee;v=.2+l2*.4+l3*.3}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){n=MAT[o-2*B0-2];if(n!==m){if(m===1||m===3)v-=.12;else if(n===1||n===3)v+=.1;else if(m===4||m===6)v+=.08;else v-=.07}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function laubschatten(cx,cy,rx,ry,k){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(mat(x,y)===9)return;var n=rau(x/10,y/6,k)+(rau(x/30,y/18,k+1)-.5)*.5-q*q*.36;if(n>.33){var o=y*B0+x,c=Z[o],f=n>.48?.68:.8;Z[o]=pack((c&255)*f,(c>>8&255)*(f+.03),min(255,(c>>16&255)*(f+.1)))}})}
function fallobst(x,y,k,art){if(mat(x,y)===9||mat(x,y)===5)return;x|=0;y|=0;var r=1.9+hs(k,1,31)*1.3,a=hs(k,2,31);oval(x+2,y+2.4,r+1.6,r*.8+.6,function(x,y){ton(x,y,.62)});if(art===2){feige(P,x,y,2,k);return}ob(P,x,y,r,a<.2?E.faul:sorte(hs(k,3,31)),k,a<.42?1:a>.95?2:0)}
// geplatzte Feige: Rand dunkel, innen Mus mit Kernen, Spritzer nach rechts
function platsch(x,y,g,k){oval(x,y,g*1.7,g,function(a,b,u,v,q){if(mat(a,b)>6)return;var r=sqrt(q)+(rau(a/5,b/3,k)-.5)*.9;if(r<.78)P(a,b,r>.5?E.feig[3]:T(E.mus,.5-v*.2+(hs(a,b,3)>.86?.4:0),a,b))});for(var i=0;i<9;i++){var w=zf(i,k,4)*2.4,d=g*(1.6+hs(i,k,5)*1.6);if(mat(x+cos(w)*d,y+sin(w)*d*.6)<7){P(x+cos(w)*d,y+sin(w)*d*.6,E.mus[2]);P(x+cos(w)*d+1,y+sin(w)*d*.6,E.mus[1])}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,q,s=S.s,n,a,h,sn=b.schnee;
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 for(i=0;i<7000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m!==1&&m!==3)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.8)}else{ton(x,y,.8);ton(x+1,y,.86)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;if(mat(x,y)===1)kiesel(x,y,1.4+z()*1.8,FA.fels,i)}
 // Schatten unter allem, was Laub trägt
 S.L.concat(S.D).forEach(function(o,i){if(/fall|feigen|schild|schlange|rand/.test(o.typ))laubschatten(o.x+26,o.y+8,/schi|schl/.test(o.typ)?170:120,/schi|schl/.test(o.typ)?44:38,s+i*9)});
 // Grashalme: kurz in der Mahd, hoch im Stehengelassenen
 for(i=0;i<6400;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==4&&(m!==2||i%3))continue;n=3+z()*3|0;h=m===4?5+z()*9:2+z()*3;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2.4,y-a,FA.gras[min(7,1+(j%2)+(a/h*4.6|0))])}
 // Gänseblümchen und Klee, nur wo keiner kämpft
 if(!KT&&!sn)for(i=0;i<1500;i++){x=z()*B0;y=370+z()*1060;m=mat(x,y);if(m!==4&&m!==2||hyp((x-1040)/900,(y-800)/480)<z()*1.2||rau(x/90,y/60,s+44)<.5)continue;j=i%5?E.bluete:E.honig.slice(3);P(x-1,y,j[1]);P(x+1,y,j[0]);P(x,y-1,j[2]);P(x,y+1,j[0]);P(x,y,E.honig[3]);ton(x+1,y+2,.7)}
 // Baumscheiben: in der Mitte flache Stümpfe, außen Mulch und Stützpfahl; ringsum Fallobst
 S.SCH.forEach(function(q,n){var mi=hyp((q[0]-1040)/880,(q[1]-800)/470);if(mat(q[0],q[1])>4&&!sn||mat(q[0],q[1])===5||mat(q[0],q[1])===1)return;
  for(i=0;i<16;i++){a=hs(n,i,71)*TAU;h=sqrt(hs(n,i,72))*q[2]*.9;x=q[0]+cos(a)*h|0;y=q[1]+sin(a)*h*.5|0;wblatt(P,x,y,2+(i&1),i%3?E.faul:FA.laub,.5,i)}
  if(hs(n,s,73)<.62){var r=10+hs(n,s,74)*4;x=q[0];y=q[1];schatten(x+5,y+4,r*1.5,r*.8,.66);for(i=0;i<5;i++){a=i/5*TAU+n;oval(x+cos(a)*r*1.1,y+3+sin(a)*r*.6,4.6,2.6,function(a,c,u,v){P(a,c,T(E.rinde,.42-v*.2,a,c))})}oval(x,y+3,r+1,r*.62,function(a,c,u,v){P(a,c,T(E.rinde,.36-u*.2+(hs(a>>1,3,n)-.5)*.3,a,c))});oval(x,y-2,r,r*.58,function(a,c,u,v,d){P(a,c,T(HO,.86-(sin(sqrt(d)*r*1.5)>.5?.2:0)-(d>.84?.3:0)-u*.05,a,c))})}
  var m=round((mi>.75?20:10)*(sn?.5:1));for(i=0;i<m;i++){a=hs(n,i,75)*TAU;h=q[2]*(.75+hs(n,i,76)*.75);fallobst(q[0]+cos(a)*h,q[1]+sin(a)*h*.52,n*40+i,n%5===2?2:0)}
  // Leiterabdrücke: zwei Holme, tief, und einmal daneben
  if(hs(n,s,78)<.4&&mi>.3){x=q[0]+q[2]+14;y=q[1]+20;for(i=0;i<92;i++){for(a=0;a<3;a++){ton(x+i,y-i*.3+a,a?.76:1.1);ton(x+i+7,y-i*.3+17+a,a?.76:1.1)}if(i%15===7)for(a=3;a<17;a++){ton(x+i+a*.4,y-i*.3+a,.78);ton(x+i+1+a*.4,y-i*.3+a,.8)}}}
  if(hs(n,s,77)<.6){x=q[0]-q[2]*.7-6;y=q[1]+q[2]*.5+6;for(j=0;j<2;j++)for(i=0;i<5;i++)for(a=0;a<6;a++){var c=mat(x+j*24+i,y+a+j*2);if(c<5)i<4&&a<5?P(x+j*24+i,y+a+j*2,FA.erde[a<2?1:2]):ton(x+j*24+i,y+a+j*2,1.2)}}});
 S.L.concat(S.D).forEach(function(o,n){if(!/fall|feigen|schild|schlange|rand/.test(o.typ))return;m=o.typ==='rand'?16:34;for(i=0;i<m*(sn?.5:1);i++){a=hs(n,i,81)*TAU;h=30+hs(n,i,82)*100;y=o.y+10+sin(a)*h*.36;if(y>o.y-20)fallobst(o.x+cos(a)*h+8,y,n*60+i+900,o.typ==='feigen'?2:0)}});
 for(i=0;i<420;i++){x=z()*B0;y=372+z()*1060;if(hyp((x-1040)/900,(y-800)/480)>z()*1.3+.2&&mat(x,y)!==1)fallobst(x,y,i+4000,i%9===0?2:0)}
 // Wurfbahn der Feigen: von der Schleuder zur Schießscheibe, jeder Schuss etwas besser
 if(!sn){p=S.L[1];q=S.L[3];for(i=0;i<8;i++){a=.3+i*.095;platsch(p.x+(q.x-p.x)*a+zf(i,s,4)*50|0,p.y+44+(q.y-p.y)*a+zf(i,s,5)*60|0,6+hs(i,s,6)*5,i+s)}for(i=0;i<9;i++)platsch(z()*B0|0,560+z()*820|0,4+z()*4,i*3+s)}
 // Wespenlöcher: Erde rausgeworfen, innen schwarz
 S.WL=[[1452,742],[760,650],[1560,1150]];S.WL.forEach(function(p,k){if(mat(p[0],p[1])>4)return;oval(p[0]+3,p[1]+3,20,10,function(x,y,u,v,q){if(q<.6+rau(x/5,y/4,k)*.5)P(x,y,T(FA.erde,.6-u*.12-v*.2+(hs(x>>1,y>>1,3)-.5)*.3,x,y))});oval(p[0],p[1],8,4.6,function(x,y,u,v){P(x,y,T(E.dunkel,.2+v*.4,x,y))})});
 // Fallobst, das jemand in Marschordnung gelegt hat
 for(i=0;i<24;i++)if(mat(1620+i%8*13,1204+(i>>3)*11)<7)ob(P,1620+i%8*13+(i>>3)*3,1204+(i>>3)*11,3,i===13?E.gelb:E.rot,1,i===13?1:0)}

// ── Baum ──
// Laubballen: dunkler Grund, darauf kleine Blätter, helle oben links; kalt: dünn und rostrot
function laub(cx,cy,rx,ry,k,o){var R=FA.laub,i,n=rx*ry/(o.fern?5:7.4),du=KT?.34:1;if(!KT)for(var y=-ry;y<=ry;y++)for(var x=-rx;x<=rx;x++)if(x*x/rx/rx+y*y/ry/ry<.52+rau((cx+x)/7+90,(cy+y)/6+190,k)*.52)pu(cx+x,cy+y,R[hs(cx+x>>1,cy+y>>1,4)<.6-y/ry*.4?1:0]);
 for(i=0;i<n*du;i++){var a=hs(i,k,1)*TAU,q=sqrt(hs(i,k,2)),X=cos(a)*q*1.05,Y=sin(a)*q*1.05,v=.5-X*.17-Y*.36+(i/n/du-.5)*.18+zf(i,k,3)*.26,c=max(0,min(7,floor(v*8))),p=round(cx+X*rx),w=round(cy+Y*ry);if(o.fern){pu(p,w,R[c]);pu(p+1,w,R[c]);pu(p,w+1,R[max(0,c-1)]);continue}
  i&1?(ka(p,w,4,2,R[c]),pu(p+4,w+1,R[c]),pu(p+1,w-1,R[c]),pu(p+2,w-1,R[min(7,c+1)]),pu(p+1,w+2,R[max(0,c-2)]),pu(p+2,w+2,R[max(0,c-2)])):(ka(p,w,3,3,R[c]),pu(p-1,w+1,R[c]),pu(p,w,R[min(7,c+1)]),pu(p+1,w+3,R[max(0,c-2)]),pu(p+3,w+2,R[max(0,c-2)]))}}
function ast(ax,ay,bx,by,w,k,v){for(var j=0;j<4;j++){var a=j/4,e=min(1,(j+1.3)/4),f=function(t){return ay+(by-ay)*(1-(1-t)*(1-t))};br(ax+(bx-ax)*a,f(a),ax+(bx-ax)*e,f(e),max(2,w*(1-a*.7)),E.rinde,v,k+j,RU)}}
function stamm(x,y,h,w,k,n,kalk){var i,q;for(i=-1;i<2;i+=2)ast(x+i*w*.2,y-9,x+i*w*1.1,y+4,w*.5,k+i+3,.44);ast(x,y,x,y+5,w*.6,k+5,.4);for(i=0;i<4;i++)br(x+n*i/4,y+2-h*i/4,x+n*(i+1)/4,y-h*(i+1.2)/4,w*(1.1-i*.09),E.rinde,.5+zf(k,i,2)*.1,k+i,RU);
 if(kalk)for(q=2;q<h*.62;q++)for(i=-w*.54;i<=w*.54;i++){if(q>h*.5+hs(x+i>>1,3,k)*h*.1||rau((x+i)/4+90,q/5+90,k)>.8||q<5&&hs(x+i>>1,q>>1,k)<.5)continue;pu(x+n*q/h+i,y-q,T(E.kalk,.72-i/w*.7+(rau((x+i)/2+90,q/9+90,k+1)-.5)*.3,x+i+99,q))}}
// Obstbaum: g Größe, o.fern kleine Blätter, o.R Farbe der Äpfel, o.ohne kein Obst
function baum(x,y,g,k,o){o=o||{};var h=66*g*(.9+hs(k,1,9)*.2),w=max(3,21*g),n=zf(k,3,9)*20*g,X=x+n,Y=y-h,L=[],i,a,p;stamm(x,y,h,w,k,n,g>.3);
 for(i=0;i<8;i++){a=i/8*TAU+hs(k,i,4)*.6;L.push([X+cos(a)*54*g*(.8+hs(k,i,5)*.3),Y-36*g+sin(a)*30*g,(30+hs(k,i,6)*9)*g,(22+hs(k,i,7)*6)*g])}L.push([X-4*g,Y-46*g,42*g,30*g]);L.sort(function(a,b){return a[1]-b[1]});
 L.forEach(function(p,i){if(KT||i%2)ast(X,Y+6*g,p[0],p[1]+p[3]*.2,max(2,w*.4),k+i,.5)});
 L.forEach(function(p,i){laub(p[0],p[1],p[2],p[3],k+i*5,o);if(o.ohne)return;var m=max(1,round(o.fern?3:4.5*sqrt(g)+1));for(var j=0;j<m;j++){a=hs(j,i,k+2)*TAU;var q=sqrt(hs(j,i,k+3))*.82;ob(pu,p[0]+cos(a)*q*p[2],p[1]+sin(a)*q*p[3]+3*g,o.fern?max(1,3.4*g):3.6,o.R||E.rot,j,0)}})}
function feigenbaum(x,y,g,k){var i,j,L=[[-58,-86,38,28],[54,-92,40,28],[-26,-124,40,28],[26,-128,40,28],[0,-94,46,30],[-74,-58,24,18],[74,-60,24,18]];[[-52,-88],[-16,-116],[24,-110],[54,-84],[4,-76]].forEach(function(p,i){ast(x+(i-2)*7*g,y+2,x+p[0]*g,y+p[1]*g,(15-i%2*3)*g,k+i,.62)});
 if(!KT)L.slice(0,5).forEach(function(p,i){kl(x+p[0]*g,y+p[1]*g,p[2]*g,p[3]*g,FA.laub.slice(0,3),{v:.4,k:k+i,rau:.4})});L.forEach(function(p,n){for(i=0;i<p[2]*p[3]*g/(KT?120:26);i++){var a=hs(i,n,k)*TAU,q=sqrt(hs(i,n,k+1)),X=cos(a)*q,Y=sin(a)*q;wblatt(pu,x+(p[0]+X*p[2])*g|0,y+(p[1]+Y*p[3])*g|0,5+(hs(i,n,k+2)*3|0),FA.laub,.46-X*.12-Y*.26+zf(i,n,k+3)*.24,hs(i,n,k+4)*6)}for(i=0;i<5;i++)feige(pu,x+(p[0]+zf(i,n,k+5)*1.5*p[2])*g,y+(p[1]+(hs(i,n,k+6)*.9-.1)*p[3])*g,4,i)})}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function tafel(x,y,b,Z,k,sch,r){b=max(b,floor(max.apply(0,Z.map(function(t){return t.length}))*6.8)+12);H.schild(x,y,b,Z.length*13+5,Z.map(function(t){return[t,1]}),{k:k,schief:sch,r:r||H.C.bleich})}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.glut[3]:EI[2]);if(an){ka(x-2,y+4,4,7,E.glut[4]);ka(x-1,y+6,2,4,E.glut[5])}ka(x-6,y+13,12,2,EI[3])}
function amphore(x,y,b,h,k,o){o=o||{};var R=o.r||(k%3===1?E.hellton:E.ton);for(var j=0;j<h;j++){var t=j/h,w=b/2*(t<.05?.5:t<.2?.34:t<.34?.34+(t-.2)*4.4:1-pow3((t-.36)/.64)*.72);for(var i=-w;i<w;i++)pu(x+i,y-h+j,T(R,.62-i/w*.28-(t<.07?-.1:0)-(t>.06&&t<.1?.2:0)-(abs(t-.44)<.02||abs(t-.52)<.012?.2:0)+(rau((x+i)/5+50,j/4+50,k)-.5)*.16-(t>.9?.14:0),i+60,j+60))}
 for(var s=-1;s<2;s+=2)for(i=0;i<1;i+=.03){var a=x+s*(b*.17+sin(i*3.1)*b*.26),e=y-h*.93+i*h*.24;pu(a,e,R[s<0?5:3]);pu(a+1,e,R[s<0?3:1]);pu(a,e+1,R[2])}
 if(o.offen)for(i=-b*.2;i<b*.2;i++){pu(x+i,y-h,o.oel?E.oel[5]:E.dunkel[1]);pu(x+i,y-h+1,o.oel?E.oel[3]:E.dunkel[2])}}
function pow3(v){return v>0?v*v*v:0}
function becher(x,y,R,k){ka(x-4,y-8,8,5,R[3]);ka(x-3,y-3,6,1,R[2]);ka(x-1,y-2,2,2,R[2]);ka(x-3,y,6,2,R[3]);ka(x-4,y-8,8,1,E.most[k%2?4:3]);ka(x-4,y-7,2,4,R[5])}
function sandale(x,y,w,k){var c=cos(w),s=sin(w);br(x,y+2,x+c*18,y+2+s*12,8,LE,.1,k);br(x,y,x+c*18,y+s*12,8,H.C.bleich,.6,k,{zack:1});br(x+c*13+s*4,y+s*9-c*5,x+c*11-s*4,y+s*7+c*4,3,LE,.6,k);br(x+c*4+s*4,y+s*3-c*5,x+c*4-s*4,y+s*3+c*4,3,LE,.6,k)}
function helm(x,y,g){kl(x,y,14*g,12*g,EI,{v:.6,rau:.04,unten:y+5*g});br(x-17*g,y+5*g,x+17*g,y+5*g,4*g,EI,.5,2)}
function korb(x,y,b,h,voll,k){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++)pu(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0),i+80,j))}
 for(j=-5;j<=5;j++)for(i=-b/2;i<b/2;i++)if(i*i/(b*b/4)+j*j/27<1)pu(x+i,y-h+j,E.dunkel[2]);if(voll)for(i=0;i<b*.5;i++){var u=zf(k,i,1)*1.7;ob(pu,x+u*b*.46,y-h-(1-u*u)*10*hs(k,i,2),4,sorte(hs(k,i,3)),i)}
 for(i=-b/2;i<b/2;i++){var t=sqrt(1-i*i/(b*b/4))*5;pu(x+i,y-h+t,E.korb[i&2?5:3]);pu(x+i,y-h+t+1,E.korb[i&2?3:1])}}
// Obstkiste: hinten Brett, oben Inhalt (n = Häufung, 0 leer), vorn drei Latten mit Spalt; was: 'f' Feigen, sonst Farbreihe
function kiste(x,y,b,h,k,n,was){var i,m=n?1+round(n*1.2):0;ka(x-b/2,y-h-8,b,h+6,E.dunkel[2]);br(x-b/2,y-h-8,x+b/2,y-h-8,4,BL,.5,k,{zack:1});if(!n)for(i=0;i<4;i++)ka(x-b/2+3,y-h-4+i*2,b-6,1,HO[i>1?2:1]);
 for(var r=m-1;r>=0;r--){var N=round((b-6)/(was==='f'?7:8))-(r&1)-(r>1?2:0);for(i=0;i<N;i++){var u=((i+.5)/N*2-1)*(1-r*.09),X=x+u*(b-4)*.5,Y=y-h-2-r*5.4-(1-u*u)*min(4,n*2.4)+zf(k+r,i,1)*1.6;was==='f'?feige(pu,X,Y,4,i):ob(pu,X,Y,4,was||sorte(hs(k+r,i,3)),i,hs(k+r,i,4)<.06?1:0)}}
 for(i=0;i<3;i++)br(x-b/2-1,y-h+3+i*(h-4)/2.4,x+b/2+1,y-h+3+i*(h-4)/2.4,(h-3)/3,BL,.66-i*.05,k+i,{zack:1,nagel:[4,b-4]});br(x-b/2+3,y-h-1,x-b/2+3,y+1,5,BL,.74,k+5);br(x+b/2-3,y-h-1,x+b/2-3,y+1,5,BL,.5,k+6)}
function leiter(ax,ay,bx,by,w,k,weg){var n=floor(hyp(bx-ax,by-ay)/15),i;br(ax-w/2,ay,bx-w/2+2,by,5,BL,.62,k,RU);br(ax+w/2,ay,bx+w/2-2,by,5,BL,.5,k+1,RU);for(i=1;i<n;i++){var t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t;if(i===weg){br(x-w/2-2,y,x-3,y+5,4,BL,.6,i,{zack:4});continue}br(x-w/2-2,y,x+w/2+2,y,4,BL,.7,k+i)}}
// Bienenkorb aus Strohwülsten mit Flugloch
function stock(x,y,b,h,k){for(var j=0;j<h;j++){var t=1-j/h,w=b/2*sqrt(max(0,1-pow3(t)*t))*(.94+.06*sin(j)),r=j/6|0;for(var i=-w;i<=w;i++){var f=(j%6)/6,d=((i+90+r*3+f*3)%7)<1.2;pu(x+i,y-h+j,T(H.C.stroh,.62-i/w*.28+(f<.35?.1:f>.75?-.22:0)-(d?.13:0)+(rau((x+i)/3+50,j/3+50,k)-.5)*.14,i+60,j))}}for(j=-7;j<1;j++)for(i=-6;i<=6;i++)if(i*i/36+j*j/49<1)pu(x+i,y-1+j,E.dunkel[j>-3?2:0]);kl(x,y-h,4,3,H.C.stroh,{v:.7,rau:.1})}
function hand(x,y,k,R){R=R||LE;ka(x-5,y-2,11,12,R[3]);ka(x-5,y-2,3,12,R[4]);ka(x-6,y+9,13,4,R[2]);for(var i=0;i<4;i++){ka(x-5+i*3,y-9+abs(i-1.5)*1.6,2,9,R[4]);pu(x-5+i*3,y-9+abs(i-1.5)*1.6,R[5])}ka(x+6,y-1,4,3,R[4]);ka(x-1,y+3,2,2,EI[6])}
function pfeil(x,y,l,w,k){br(x,y,x+cos(w)*l,y+sin(w)*l,2,BL,.7,k);for(var i=0;i<3;i++)br(x+cos(w)*(l-3*i),y+sin(w)*(l-3*i),x+cos(w)*(l-3*i)+5,y+sin(w)*(l-3*i)-4,2,k%2?H.C.rot:E.leinen,.7,i),br(x+cos(w)*(l-3*i),y+sin(w)*(l-3*i),x+cos(w)*(l-3*i)+5,y+sin(w)*(l-3*i)+4,2,k%2?H.C.rot:E.leinen,.5,i)}
function tropf(x,y,l,w,R){for(var j=0;j<l;j++)for(var i=0;i<w;i++)pu(x+i,y+j,R[i?3:4]);kl(x+w/2,y+l,w*.8+1,w+1,R,{v:.6,rau:0})}
function bottich(x,y,b,h,k,R){for(var j=0;j<h;j++){var w=b/2*(1-j/h*.12);for(var i=-w;i<=w;i++){var e=sqrt(max(0,1-i*i/w/w))*b*.1,g=j/h;pu(x+i,y-h+j+e,g>.14&&g<.26||g>.74&&g<.86?T(EI,.56-i/w*.3,i+90,j+90):T(HO,.58-i/w*.24-((i+90)%8<1?.22:0)+(rau((x+i)/2+90,j/14+90,k)-.5)*.2,i+90,j+90))}}
 for(j=-b*.13;j<=b*.13;j++)for(i=-b/2;i<=b/2;i++){var q=i*i/(b*b/4)+j*j/(b*b*.017);if(q<1)pu(x+i,y-h+j,q>.82?HO[i<0?7:5]:T(R,.5-j*.02+(rau((x+i)/6+90,j/1.6+90,k)-.5)*.5,i+90,j+90))}}
function mus(x0,x1,y0,y1,k,R){for(var y=y0;y<y1;y++)for(var x=x0;x<=x1;x++)pu(x,y,T(R,.42+(rau(x/4+90,y/2+90,k)-.5)*.8,x+300,y+300))}

// ── Große Dinge ──
var DING={
 // Apfellager: drei Fächer, sortiert nach Gästen. Ein Apfel ist nicht in Ordnung
 lager:function(d){var i,j,x,y,k=d.k;for(i=0;i<22;i++)br(-172+i*16.4,-4,-172+i*16.4,-176,17,HF.brett,.12+hs(i,1,k)*.07,k+i);
  for(j=0;j<3;j++){y=-116+j*44;for(i=0;i<34;i++){x=-162+i*9.8;var f=i<11?0:i<23?1:2;if(i===11||i===23)continue;var R=f===0?E.rot:f===1?(i%3?E.gelb:E.gruen):E.faul;ob(pu,x,y-11,5,R,i,0);ob(pu,x+3,y-4,5,j===1&&i===5?E.feig:R,i+1,f===2&&i%2?1:f===1&&i%7===3?1:0)}br(-176,y+4,176,y+4,8,HF.brett,.6,k+j,{nagel:[6,117,234,346]});for(i=0;i<8;i++)du(-160+i*44,y+9,.6)}
  // der eine: schwarzviolett, es raucht, das Brett darunter ist angefressen
  for(i=0;i<11;i++)pu(-110+sin(i/2)*3,-88-i*2,E.feig[4+i%3]);kl(-110,-67,5,2,E.dunkel,{v:.4,rau:.4});
  for(i=0;i<4;i++){x=-180+i*120;br(x,6,x,-190,12,HF.holz,.56-i*.03,k+i+20,RU)}
  [['fach1',-120],['fach2',0],['fach3',120]].forEach(function(q,i){tafel(q[1],-164,i===2?84:70,[H.t(q[0])],i+3,(i-1)*.03)});
  H.dach(0,-256,444,80,HF.dach,k,{oben:392,lage:14});balken(-206,-184,206,-186,10,.5,3);H.schild(0,-222,232,36,[[H.t('lager1'),2]],{k:k%40,schief:.01});tafel(6,-187,112,[H.t('lager2')],5,-.02);
  kiste(-150,10,54,26,1,1,E.rot);kiste(-92,12,48,22,2,0);korb(150,10,44,26,2,4);laterne(62,-128,1);
  // Dolch steckt im Fach des Steuereintreibers
  br(134,-46,146,-62,4,HO,.6,1);br(128,-38,135,-47,5,EI,.75,2)},
 // Schildbaum: große Tafel, darunter die Handschuhe, noch mit Beute
 schild:function(d){var i,x;baum(-60,0,1.75,d.k,{});leiter(-140,8,-104,-176,24,3,6);
  se(-86,-196,-96,-166,0,3);se(120,-186,122,-166,0,3);H.schild(14,-168,264,66,[[H.t('tafel1'),2],[H.t('tafel2'),2]],{k:d.k%40,schief:-.012});
  balken(-22,6,-22,-66,8,.5,2);balken(172,6,172,-66,8,.44,3);br(-34,-58,184,-60,12,HF.brett,.64,4,{nagel:[8,208]});for(i=0;i<5;i++){x=2+i*37;hand(x,-46,i,i===3?H.C.rot:LE);if(i!==2)ob(pu,x+1,-57,5,i%2?E.gelb:E.rot,i,i===4?2:0)}tafel(34,-28,146,[H.t('hand')],6,.02);
  for(i=0;i<5;i++)ka(3+i*37,-32,1,3+i%3*2,H.C.rot[2]);kiste(-118,14,56,24,5,1.2);kiste(-56,18,46,20,6,1,E.gelb)},
 // Bienenstand: sieben Körbe unterm Strohdach, der achte steht auf dem Imker
 bienen:function(d){var i,x;for(i=0;i<20;i++)br(-150+i*15.6,-6,-150+i*15.6,-150,16,HF.brett,.18+hs(i,1,d.k)*.08,i);for(i=0;i<3;i++)br(-156+i*156,6,-156+i*156,-160,10,HF.holz,.54-i*.04,i+9,RU);
  br(-164,-84,164,-85,9,HF.brett,.62,5);br(-164,-22,164,-22,10,HF.brett,.62,6);for(i=0;i<4;i++)stock(-117+i*78,-27,50,48,i);for(i=0;i<3;i++)stock(-78+i*78,-89,46,44,i+5);
  helm(0,-132,.9);ka(-1,-150,3,9,H.C.rot[3]);for(i=0;i<9;i++)kl(-8+i*2,-150+abs(i-4),2,3,H.C.rot,{v:.6,rau:.1});
  // Honig läuft über, ein Löffel klebt fest
  tropf(-52,-78,26,3,E.honig);tropf(-46,-78,14,2,E.honig);tropf(84,-16,12,3,E.honig);kl(86,2,15,4,E.honig,{v:.6,rau:.1});br(88,0,100,-15,3,HO,.7,1);
  H.dach(0,-206,356,54,HF.dach,d.k,{oben:310,lage:12});tafel(0,-196,184,[H.t('bien1'),H.t('bien2')],6,-.012);[['I',-117],['II',-39],['III',39],['IV',117]].forEach(function(q,i){tafel(q[1],-18,24,[q[0]],i+2,.03)});
  sandale(150,8,.3,1);sandale(156,-2,.1,2);br(128,-2,152,0,9,E.leinen,.7,2);br(128,6,148,9,9,E.leinen,.6,3);stock(116,12,54,52,11);tafel(74,0,46,[H.t('imker')],4,.05)},
 // Baum der Erkenntnis: Schlange aus Stoff, mit Naht, Knopfauge und herausquellendem Stroh
 schlange:function(d){var i,j,q,k=d.k;baum(20,0,1.6,k,{R:E.rot});q=glatt([[84,-30],[44,-16],[4,-28],[-14,-46],[20,-62],[52,-70],[30,-94],[-20,-100],[-70,-112],[-100,-96],[-104,-74]],16);
  for(i=0;i<q.length-1;i++){var t=i/q.length,r=5+7*sin(min(1,t*1.25)*Math.PI*.62);if(i>96&&i<112)continue;var dx=q[i+1][0]-q[i][0],dy=q[i+1][1]-q[i][1],l=hyp(dx,dy)||1;for(j=-r;j<=r;j+=.5){var nx=-dy/l,ny=dx/l,m=(abs((i%14)-7)/7+abs(j)/r)<.8,v=.62-(nx*.7+ny)*j/r*.3-(abs(j)>r-1.2?.2:0);var c=j>0&&abs(j-r*.55)<.5&&i%5<2?E.leinen[5]:m?T(E.honig,v,i,j+30):T(E.stoff,v,i,j+30);for(var e=0;e<2;e+=.5)pu(q[i][0]+nx*j+dx/l*e,q[i][1]+ny*j+dy/l*e,c)}}
  // Kopf, Knopf, rote Zunge aus Filz; Loch mit Stroh
  kl(-105,-66,13,16,E.stoff,{v:.66,rau:.03});ka(-103,-71,6,6,KN[5]);pu(-102,-70,E.dunkel[0]);pu(-99,-67,E.dunkel[0]);br(-107,-52,-108,-40,3,H.C.rot,.7,1);br(-108,-41,-113,-34,2,H.C.rot,.7,1);br(-108,-41,-103,-34,2,H.C.rot,.6,1);for(i=0;i<9;i++)br(28,-68,34+zf(i,1,3)*20,-56+i%3*3,1,H.C.stroh,.8,i);
  se(-84,-150,-84,-52,0,1);ob(pu,-84,-44,8,E.rot,0,2);
  balken(-130,6,-128,-128,9,.52,3);tafel(-70,-168,190,[H.t('baum1'),H.t('baum2')],8,.014);
  // Kleiderhaken: Feigenblätter in zwei Größen
  br(74,6,76,-92,7,HF.holz,.5,4,RU);br(70,-84,164,-86,7,HF.brett,.66,5);br(160,6,158,-92,7,HF.holz,.44,6,RU);[[96,10],[122,7],[144,4]].forEach(function(p){se(p[0],-82,p[0],-70,0,1);wblatt(pu,p[0],-62,p[1],E.gruen,.6,1.6)});tafel(118,-46,86,[H.t('kleid')],3,-.03);[['S',144],['M',122],['L',96]].forEach(function(q){H.wort(q[0],q[1],-100,1,E.kreide[3])});
  kl(-60,4,16,5,E.leinen,{v:.7,rau:.1});kl(-60,-2,13,4,E.leinen,{v:.8,rau:.1});sandale(-36,6,.2,1)},
 // Baumkelter: ein ganzer Stamm drückt, am Ende hängt ein Stein. Unter dem Stein lag schon jemandes Helm
 presse:function(d){var i,x,y,k=d.k;for(i=0;i<2;i++)br(-168+i*42,-4,-164+i*38,-176,12,HF.holz,.34,i,RU);
  // Steinbett mit Rinne
  for(i=0;i<8;i++)quader(-112+i*24,-9,12.5,10,k+i,.52-i*.012);for(i=0;i<7;i++)quader(-100+i*24,-28,12.5,9,k+i+9,.6-i*.012);ka(68,-34,24,6,FA.fels[5]);ka(68,-32,24,3,E.most[4]);
  // vier Lagen Tuch und Mus zwischen Rosten
  for(i=0;i<4;i++){y=-52-i*17;mus(-70+i*2,42-i*2,y,y+12,k+i,E.most);for(x=-72+i*2;x<44-i*2;x++)for(j=0;j<11;j++){var f=sin(x/6+i*2)*.12;if(j<2||hs(x>>3,i,k)>.55||j<4+sin(x/3)*2.5)pu(x,y+j,T(E.leinen,.58+f-j*.03-x*.0012,x+90,y+300))}br(-80,y+14,52,y+14,5,HO,.52,i,{zack:2})}var j;
  br(-76,-112,48,-113,13,HF.brett,.64,7,{nagel:[8,114]});br(-40,-124,14,-125,12,HF.brett,.56,8);
  // der Pressbaum
  br(-206,-140,196,-132,30,E.rinde,.56,k+9,RU);kl(196,-132,8,15,HO,{v:.74,rau:.04});for(i=0;i<3;i++)se(-160+i*7,-158,-158+i*7,-120,0,4);
  for(i=0;i<2;i++)br(-176+i*42,8,-174+i*40,-192,14,HF.holz,.56-i*.06,i+12,RU);balken(-196,-184,-112,-186,13,.6,14);
  // Holzschraube, Stein, Helm
  for(y=-196;y<-52;y++){var g=(y+400)%8;for(x=-7;x<=7;x++)pu(168+x,y+x*.3,T(HO,.62-x*.04-(g<2?.3:g<4?-.12:0),x+60,y+300))}br(142,-86,194,-98,7,HO,.7,3,RU);quader(168,-34,36,24,4,.6);H.wort(H.t('stein'),168,-42,1,FA.fels[0]);kl(168,-4,26,4,EI,{v:.6,rau:.05});ka(176,-7,18,3,H.C.rot[3]);sandale(204,4,.2,2);
  bottich(98,6,44,30,1,E.most);tropf(82,-29,8,3,E.most);becher(60,0,E.ton,1);becher(48,4,BZ,2);
  tafel(-20,-184,170,[H.t('press1'),H.t('press2')],7,-.014);kiste(-196,14,48,22,3,1.2);laterne(-104,-172,1);korb(-150,16,34,22,2,9);for(i=0;i<16;i++)ob(pu,-70+hs(i,1,5)*110,2+hs(i,2,5)*8,3.6,i%4?E.faul:E.rot,i,2*(i%3===0))},
 // Luke zum Lagerkeller: Stufen hinab, Riegel nur außen
 luke:function(d){var x,y,i,k=d.k;for(y=-88;y<0;y++)for(x=-84;x<=84;x++){var e=-86*Math.pow(max(0,1-pow3(abs(x)/85)),.6)+(rau(x/12+90,4,k)-.5)*7;if(y<e)continue;var gr=rau(x/16+90,y/9+90,k);pu(x,y,T(KT&&y-e<7+gr*7?E.schnee:y-e<20+gr*34?FA.gras:FA.erde,.6-x*.0018-(y-e)*.001+(rau(x/4+90,y/3+90,k+1)-.5)*.4,x+200,y+300))}
  for(y=-66;y<5;y++)for(x=-37;x<=37;x++)if(y>-34||hyp(x,(y+34)*1.15)<37)pu(x,y,T(E.dunkel,.14+(y+66)/170+(hs(x>>1,y>>1,3)-.5)*.16,x+120,y+130));
  // unten stehen Kisten, die oberste ist zugenagelt
  kiste(-14,-22,26,13,3,1);kiste(14,-21,24,12,4,0);for(i=0;i<4;i++)for(x=-34-i;x<=34+i;x++)for(y=0;y<4;y++)pu(x,-14+i*5+y,T(FA.fels,.3+i*.09+(y<1?.16:-y*.05),x+90,y+90));
  for(i=0;i<9;i++){var a=Math.PI*(i+.5)/9;quader(cos(a)*46,-32-sin(a)*41,9.5,9,k+i,.6-cos(a)*.1)}for(i=0;i<3;i++){quader(-47,-6-i*13,10,7,k+i+20,.58);quader(47,-6-i*13,10,7,k+i+30,.44)}
  // Türflügel liegen auf dem Gras
  for(i=0;i<5;i++){br(-56-i*9,6+i,-64-i*11,-40+i*3,9,HF.brett,.62+hs(i,1,k)*.1,i,{zack:2});br(56+i*9,6+i,64+i*11,-40+i*3,9,HF.brett,.48+hs(i,2,k)*.1,i+9,{zack:2})}br(-60,-26,-112,-18,5,EI,.6,1);br(-55,-4,-98,4,5,EI,.6,2);br(60,-26,112,-18,5,EI,.5,3);br(55,-4,98,4,5,EI,.5,4);br(66,-14,102,-9,7,HO,.76,5);
  // von innen gekratzt
  for(i=0;i<4;i++)br(-72-i*4,-22,-70-i*4,-10,1,BL,.9,i);
  tafel(0,-118,154,[H.t('luke1'),H.t('luke2')],6,-.018);br(-60,-86,-60,-66,5,HO,.5,1);br(60,-88,60,-66,5,HO,.5,2);kiste(-128,16,40,20,8,0)},
 // Astgabel als Schleuder, daneben die Munition: riecht man, bevor man sie sieht
 schleuder:function(d){var i;ast(0,4,0,-62,22,1,.52);ast(-2,-56,-50,-150,17,3,.56);ast(2,-56,50,-154,16,5,.46);ast(-6,-4,-26,6,9,7,.4);ast(6,-4,28,7,9,8,.4);for(i=0;i<4;i++){se(-59,-140+i*4,-41,-137+i*4,0,4);se(41,-144+i*4,59,-141+i*4,0,4)}
  se(-50,-136,-15,-34,3,5,LE);se(50,-140,15,-34,3,5,LE);kl(0,-32,18,11,LE,{v:.5,rau:.05});feige(pu,0,-33,11,1);for(i=0;i<5;i++)pu(-3+i*2,-27+i%2*2,E.mus[4]);se(0,-22,34,6,2,3);br(34,10,36,-8,6,HO,.5,3,RU);
  kiste(-78,12,58,26,3,1.6,'f');kl(-84,14,20,4,E.mus,{v:.4,rau:.3});for(i=0;i<7;i++)feige(pu,56+i%4*9,8-(i/4|0)*8,4,i);for(i=0;i<4;i++)pu(-88+i*9,-38-i%2*5,E.gruen[4]);
  br(-128,6,-128,-60,6,HF.holz,.5,9,RU);tafel(-98,-82,132,[H.t('schl1'),H.t('schl2')],7,.02);for(i=0;i<7;i++)ka(-8+i*3,-60+(i>4?1:0),1,7,E.kreide[2])},
 // Apfelbaum mit Leiter: Der Onkel fiel weiter
 fall:function(d){var i,x,y;baum(-6,0,1.18,d.k,{});leiter(44,8,18,-118,22,2,4);se(-60,-104,-60,-78,0,2);korb(-60,-58,26,18,1,3);
  // Krater mit Sandalen, der Apfel daneben heil
  for(y=-5;y<=5;y++)for(x=-24;x<=24;x++)if(x*x/576+y*y/28<1)pu(82+x,10+y,T(FA.erde,.16+y*.05+(rau(x/4+60,y/2+60,4)-.5)*.2,x+60,y+60));sandale(68,4,2.6,1);sandale(96,8,.6,2);ob(pu,112,8,5,E.rot,0);tafel(4,-24,132,[H.t('fall1'),H.t('fall2')],5,-.025)},
 // Bogenschule: Der Apfel steht noch
 ziel:function(d){var i,x,y;balken(-44,5,-42,-128,8,.5,1);balken(44,5,42,-128,8,.42,2);for(i=0;i<8;i++)br(-38+i*11,-6,-38+i*11,-116,12,HF.brett,.5+hs(i,1,d.k)*.16,i,{zack:3});br(-20,-101,20,-101,5,HO,.72,3);ob(pu,0,-109,7,E.rot,0);
  [[-9,-76,20,-.3],[4,-82,22,-.1],[12,-70,20,.2],[-2,-64,22,.1],[6,-90,20,-.25],[-14,-60,18,.3],[30,-38,20,.2]].forEach(function(p,i){pfeil(p[0],p[1],p[2],p[3],i)});helm(-4,-54,.01);
  // Loch im Brett in Kopfhöhe, Feigenmus von der Schleuder
  kl(-26,-88,10,8,E.mus,{v:.5,rau:.5,k:3});tropf(-28,-82,18,2,E.mus);kl(24,-22,12,9,E.mus,{v:.45,rau:.5,k:5});tropf(26,-16,12,2,E.mus);
  br(-16,7,-13,-16,4,HO,.5,1);br(16,7,13,-16,4,HO,.45,2);br(-19,-18,19,-18,7,HO,.7,3);helm(62,0,.9);pfeil(62,-6,22,-.9,1);tafel(0,-152,128,[H.t('ziel1'),H.t('ziel2')],4,.02);ob(pu,-62,2,4,E.gelb,1);sandale(-68,10,.3,1)},
 feigen:function(d){var i;feigenbaum(-4,0,1.06,d.k);for(i=0;i<3;i++)feige(pu,-60+i*9,6-i%2*3,4,i);tafel(0,-26,122,[H.t('feig')],7,.02);kiste(66,12,44,20,4,1.2,'f')},
 // Gasthof für Würmer: sechs Zimmer mit Fenster, eines ist Biomüll
 wurm:function(d){var i,x,y,q;balken(-62,5,-60,-104,9,.52,1);balken(62,5,60,-104,9,.44,2);for(i=0;i<9;i++)br(-54+i*13.5,-8,-54+i*13.5,-100,14,HF.brett,.24+hs(i,1,d.k)*.08,i);br(-66,-52,66,-52,7,HF.brett,.62,3);br(-68,-8,68,-8,9,HF.brett,.62,4);
  for(i=0;i<6;i++){x=-38+i%3*38;y=i<3?-70:-26;ob(pu,x,y,14,i===4?E.faul:i%2?E.gelb:E.rot,0,i===2?2:0);if(i===2)continue;ka(x-7,y-1,6,10,E.dunkel[1]);ka(x-7,y-2,6,1,HO[6]);pu(x-3,y+4,BZ[6]);ka(x+3,y-4,6,6,HO[2]);ka(x+4,y-3,4,4,i===4?E.dunkel[2]:E.glut[4]);ka(x+6,y-3,1,4,HO[2])}
  // Zimmer drei: Nachbar hat sich durchgefressen; Schuhputzmatte, Schlüsselbrett
  for(i=0;i<6;i++)ka(48,-46+i*5,3,3,i===2?E.dunkel[2]:BZ[5]);H.dach(0,-132,168,34,HF.dach,d.k,{oben:140,lage:11});tafel(0,-133,132,[H.t('wurm1'),H.t('wurm2')],5,-.02);
  kl(-78,2,12,5,E.faul,{v:.5,rau:.3});ob(pu,80,2,6,E.rot,0,2);tafel(4,-2,70,[H.t('wurm3')],3,.02)},
 // Krankenstation: drei Äpfel im Bett, die Arzttasche steht draußen, mit Pfeil
 spital:function(d){var i,x,y;for(i=0;i<3;i++){x=-66+i*56;br(x-22,6,x-22,-30,5,HF.holz,.54,i,RU);br(x+20,6,x+20,-20,5,HF.holz,.44,i+3,RU);br(x-24,-8,x+22,-8,11,E.leinen,.72,i+5);br(x-24,-2,x+22,-2,6,HF.brett,.5,i+8);kl(x-13,-16,9,4,E.leinen,{v:.86,rau:.05});ob(pu,x-11,-22,9,i===1?E.gelb:i?E.faul:E.rot,1);br(x-3,-12,x+20,-11,9,i===1?H.C.rot:E.stoff,.6,i+9);br(x-20,-26,x-2,-23,3,E.leinen,.95,i);if(i)br(x-13,-31,x-10,-14,3,E.leinen,.9,i)}
  // Nummer drei: Laken schon oben
  br(38,-22,60,-14,13,E.leinen,.84,4);kl(110,-8,15,11,LE,{v:.5,rau:.03});ka(105,-22,10,3,LE[1]);ka(108,-13,5,2,KN[6]);ka(110,-15,2,6,KN[6]);pfeil(112,-12,24,-.7,1);
  balken(-94,6,-94,-62,7,.5,8);tafel(-14,-72,164,[H.t('spit1'),H.t('spit2')],8,.016);balken(66,-28,66,-54,6,.44,9)},
 rand:function(d){hs(d.k,5,1)<.22?feigenbaum(0,0,1.16,d.k):baum(0,0,1.3+hs(d.k,1,1)*.24,d.k,{R:sorte(hs(d.k,2,1))})},
 stumpf:function(d){var i;for(i=-2;i<3;i++)ast(i*7,-6,i*19,4+(2-abs(i))*2,9,d.k+i+4,.44);br(0,3,0,-26,34,E.rinde,.48,d.k,RU);kl(0,-26,17,7,HO,{v:.78,rau:.05});for(i=4;i<15;i+=4)for(var a=0;a<TAU;a+=.1)du(cos(a)*i,-26+sin(a)*i*.4,.82);if(d.k%2){br(4,-28,24,-62,4,HO,.7,3,RU);kl(3,-29,8,5,EI,{v:.6,rau:.1})}else korb(38,6,32,24,2,d.k);for(i=0;i<5;i++)ob(pu,-40+i*12,6+i%2*3,4,sorte(hs(i,d.k,1)),i,i%3===1?1:0)}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h,T,b,k,s){br(x,3,x,-h,5,HF.holz,.5,k,RU);tafel(x+2,-h-T.length*13+2,b,T.map(function(t){return H.t(t)}),k,s)}
var KLEIN={
 karren:[1392,1262,190,80,function(){var i,a;br(-70,-2,24,-32,8,HF.holz,.5,1,RU);for(i=0;i<4;i++)br(-28+i*2,-12-i*9,42+i*2,-32-i*9,10,HF.brett,.6-i*.04,i+2,{zack:2});for(a=0;a<TAU;a+=.05)for(i=15;i<20;i++)pu(52+cos(a)*i*.8,-18+sin(a)*i,i>18?EI[4]:HO[a>3?6:4]);for(i=0;i<3;i++)br(52-cos(i*1.05)*12,-18-sin(i*1.05)*15,52+cos(i*1.05)*12,-18+sin(i*1.05)*15,3,HO,.6,i);for(i=0;i<34;i++)ob(pu,-86+hs(i,1,3)*78,4-hs(i,2,3)*13*(1-abs(hs(i,1,3)-.5)*1.7),4,sorte(hs(i,3,3)),i,i%7===0?1:0);pfahl(18,46,['wagen1','wagen2'],116,5,.03)},1],
 wespen:[1452,746,130,56,function(){sandale(-3,-9,1.4,1);pfahl(34,26,['wesp1','wesp2'],88,4,-.03)},1],
 kern:[930,640,80,40,function(){ka(-3,-13,6,12,E.kalk[3]);ka(-6,-16,12,4,E.rot[3]);ka(-6,-3,12,4,E.rot[2]);ka(-1,-9,2,3,E.faul[1]);ka(0,-19,1,4,E.faul[2]);tafel(2,-36,72,[H.t('kern')],3,.03)},1],
 waage:[1050,458,150,84,function(){br(0,4,0,-54,6,HO,.55,1,RU);br(-46,-46,46,-56,5,HO,.66,2,RU);[[-44,-14],[44,-24]].forEach(function(p,i){se(p[0],p[1]-32,p[0]-13,p[1],0,1);se(p[0],p[1]-32,p[0]+13,p[1],0,1);br(p[0]-16,p[1],p[0]+16,p[1],4,BZ,.6,i);if(i)for(var j=0;j<3;j++)feige(pu,p[0]-8+j*8,p[1]-6,4,j);else ob(pu,p[0],p[1]-9,7,E.rot,0)});tafel(0,-4,150,[H.t('waage')],6)},1],
 grab:[1812,1060,100,64,function(){quader(0,-22,51,24,5,.58);H.wort(H.t('grab1'),0,-38,1,FA.fels[0]);H.wort(H.t('grab2'),0,-25,1,FA.fels[0]);ob(pu,-46,1,5,E.rot,0,2);for(var i=0;i<9;i++)br(-30+i*7,3,-32+i*7.6,-5-hs(i,1,1)*6,2,FA.gras,.6,i)},1],
 tauchen:[500,1290,170,70,function(){bottich(-30,2,62,32,3,E.wasser);[[-46,-33],[-14,-32],[-30,-27]].forEach(function(p,i){ob(pu,p[0],p[1],4,i?E.rot:E.gelb,i)});sandale(14,4,.1,1);sandale(16,11,.1,2);pfahl(48,34,['tauch1','tauch2'],100,5,.03)},1],
 buero:[1836,1286,160,70,function(){br(-22,4,-22,-18,30,E.rinde,.5,1,RU);kl(-22,-18,15,6,HO,{v:.78,rau:.05});for(var i=0;i<4;i++)ka(-32+i*2,-24-i*2,18,3,KN[5+i%2]);br(-8,-20,-2,-36,2,E.leinen,.9,2);br(10,4,10,-14,16,E.rinde,.44,3,RU);kl(10,-14,8,3,HO,{v:.7,rau:.05});pfahl(44,26,['buero1','buero2'],104,4,-.03)}],
 fuenf:[1016,866,24,10,function(){ka(-3,-6,5,5,KN[6]);ka(-3,-1,2,3,KN[5]);ka(0,-1,2,3,KN[5]);ob(pu,8,-2,3,E.rot,1,2)},1],
 tag:[252,664,120,64,function(){pfahl(0,28,['fuenf1','fuenf2'],92,5,-.03);for(var i=0;i<5;i++)ob(pu,-30+i*11,2,4,E.rot,i,2);for(i=0;i<4;i++)ka(22+i*4,-12,2,11,E.kreide[2]);br(18,-3,40,-11,2,E.kreide,.8,1)}],
 pfropf:[1602,640,100,72,function(){br(-20,4,-19,-34,8,E.rinde,.5,1,RU);br(-19,-26,-24,-58,4,E.rinde,.6,2,RU);br(-26,-28,-12,-26,8,E.leinen,.8,3);br(-26,-21,-12,-22,5,E.leinen,.7,4);for(var i=0;i<4;i++)wblatt(pu,-28+i*5,-52-i*4,4,FA.laub,.6,i);kl(-4,1,5,3,BZ,{v:.7,rau:0});pfahl(22,24,['pfropf1','pfropf2'],96,4,.03)}],
 kaefig:[694,474,100,74,function(){for(var y=-40;y<0;y++)for(var x=-18;x<=18;x+=6)ka(x,y,1,1,EI[x<0?5:3]);ka(-20,-42,41,3,EI[4]);ka(-20,-2,41,4,EI[3]);ob(pu,0,-9,8,E.faul,0,1);ka(12,-24,7,7,BZ[4]);tafel(2,-72,100,[H.t('kaefig1'),H.t('kaefig2')],4,-.03)}],
 mus:[1290,664,90,48,function(){kl(-18,-6,15,9,EI,{v:.6,rau:.08,unten:-2});for(var x=-15;x<=15;x++)for(var y=-4;y<=4;y++)if(x*x/225+y*y/16<1)pu(-18+x,-8+y,T(E.most,.6-y*.06+(hs(x>>1,y>>1,2)-.5)*.3,x+30,y+30));br(-10,-10,4,-26,3,HO,.7,1);pfahl(24,20,['mus'],78,4,.04)}],
 schael:[806,620,60,30,function(){br(-20,-3,-6,-6,5,HO,.6,1,RU);br(-6,-6,8,-9,5,EI,.7,2,{zack:2});for(var a=0;a<22;a+=.12){var x=10+a*1.1+cos(a)*6,y=-6+sin(a)*3.4;pu(x,y,E.rot[sin(a)>0?4:2]);pu(x,y+1,sin(a)>0?E.kalk[3]:E.rot[1])}}],
 steuer:[566,470,150,70,function(){for(var i=0;i<18;i++)ob(pu,-42+hs(i,1,6)*42,2-hs(i,2,6)*15*(1-abs(hs(i,1,6)-.5)*1.6),4,sorte(hs(i,3,6)),i);pfahl(24,28,['steuer1','steuer2'],96,6,.03)}],
 hut:[1330,866,60,34,function(){kl(0,-5,22,6,H.C.stroh,{v:.66,rau:.05});kl(0,-12,11,9,H.C.stroh,{v:.7,rau:.04,unten:-6});for(var i=0;i<3;i++)kl(-5+i*5,-12+i%2*4,1.6,1.6,E.dunkel,{v:.3,rau:0});tafel(2,-32,72,[H.t('hut')],3,.03)}],
 krug:[1490,890,90,52,function(){amphore(-20,2,22,38,1);ka(-23,-40,7,4,HO[5]);pfahl(18,22,['krug1','krug2'],78,3,-.04)}],
 paar:[920,1310,120,54,function(){[[-34,0],[-6,1]].forEach(function(p,i){ob(pu,p[0],-7,7,E.gruen,0);kl(p[0],-15,4,6,E.gruen,{v:.62,rau:0});ka(p[0],-23,1,4,E.faul[2]);ka(p[0]-8,-5,17,3,EI[3])});for(var i=0;i<5;i++)ka(-25+i*4,-3+i%2*2,3,2,EI[6]);pfahl(32,24,['paar1','paar2'],78,4,.03)}],
 leiter:[1096,1300,110,60,function(){leiter(-44,2,30,-6,14,3,2);pfahl(16,24,['sprosse'],100,5,-.03)}],
 korbleer:[284,1092,70,44,function(){korb(-6,2,40,26,0,3);kl(18,1,6,3,E.faul,{v:.5,rau:.3})}],
 korbvoll:[1180,862,60,44,function(){korb(0,2,40,24,2,8)}],
 saege:[706,1290,70,20,function(){br(-26,-4,14,-10,8,EI,.62,1,{zack:3});for(var i=0;i<12;i++)ka(-25+i*3.2,-1-i*.5,2,3,EI[5]);br(14,-14,26,-6,6,HO,.6,2)}],
 schlinge:[1140,730,50,20,function(){br(-14,0,0,-10,4,HO,.6,1,RU);br(0,-10,-4,-20,3,HO,.6,2,RU);br(0,-10,12,-15,3,HO,.5,3,RU);se(-4,-19,12,-15,5,2,LE)}],
 becher:[1330,1190,40,16,function(){becher(-6,0,E.ton,1);kl(8,1,9,3,E.most,{v:.6,rau:.2})}],
 ring:[1236,590,24,10,function(){for(var a=0;a<TAU;a+=.2)ka(cos(a)*4,-4+sin(a)*3,2,2,BZ[a>3?7:4]);ka(-1,-9,3,3,H.C.rot[4])}],
 zettel:[570,670,50,16,function(){for(var y=0;y<12;y++)for(var x=0;x<28;x++)pu(-14+x+y*.4,-12+y,T(KN,.86-(y%3===1&&x>3&&x<22?.36:0),x+60,y+60));ob(pu,14,-2,4,E.rot,0,2)}],
 pfeile:[1330,560,60,40,function(){pfeil(-8,0,28,-1.2,1);pfeil(6,1,26,-1.9,2);ob(pu,18,-2,4,E.gelb,1)}],
 handschuh:[1010,980,30,20,function(){hand(0,-9,1);ob(pu,12,-2,4,E.rot,1)}],
 kranz:[1700,1160,50,18,function(){for(var a=0;a<TAU;a+=.45)wblatt(pu,cos(a)*15|0,-6+sin(a)*7|0,4,FA.laub,.56,a);feige(pu,-3,-2,3,1);feige(pu,5,-1,3,2)}],
 parade:[1668,1192,100,40,function(){tafel(0,-22,94,[H.t('parade')],4,-.02)}]};
function kram(b){szene(b);var L=[],n=0;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.22&&k!=='parade')continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(y>420&&S.L.some(function(o){return hyp(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]&&k!=='parade'){x+=round((hs(n,S.s,61)-.5)*26);y+=round((hs(n,S.s,62)-.5)*12)}
  (function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>40?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // unterer Rand, so tief läuft niemand: volle Kisten, hohes Gras, ein liegender Ast voller Äpfel
 if(S.w!==3)[120,440,740,1330,1650,1950].forEach(function(x,i){x+=round(zf(i,S.s,70)*70);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1452,male:function(g){var B=H.zeichnung(340,150,170,120,function(){var j,a;if(i%3===1){ast(-130,0,110,-34,20,i,.46);ast(-20,-14,40,-74,10,i+4,.5);ast(-70,-6,-30,-60,8,i+8,.5);[[40,-62,40,24],[-34,-52,36,22],[100,-36,38,24],[0,-34,40,20]].forEach(function(p,n){laub(p[0],p[1],p[2],p[3],i*9+n,{});for(j=0;j<6;j++)ob(pu,p[0]+zf(j,n,i)*p[2]*1.4,p[1]+zf(j,n,i+3)*p[3]*1.3,4,E.rot,j)})}
   else{kiste(-62,0,66,30,i,1.5,i&1?'f':0);kiste(4,4,62,28,i+3,1.3);kiste(-32,-38,60,28,i+5,1.4,E.rot);if(i%3===2)kiste(72,2,58,28,i+7,1.4,E.gelb)}
   for(j=0;j<44;j++){var h=12+hs(i,j,3)*24;for(a=0;a<h;a++)pu(-150+j*7+a*a*.014*(j&1?1:-1),8-a,FA.gras[min(7,1+(a/h*5.6|0))]),pu(-149+j*7+a*a*.014*(j&1?1:-1),8-a,FA.gras[min(6,a/h*4|0)])}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Kisten mit Äpfeln und Feigen, höchstens 108 × 74 ──
function haufen(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;if(f===2){kiste(1,-21,46,21,3,1.5,E.rot);kiste(-26,5,48,22,17,.9,'f');kiste(26,6,48,22,31,.9);ob(pu,-2,7,4,E.gelb,1)}
  else if(f===1){kiste(-27,2,44,20,9,0);kiste(22,6,48,22,31,1.1);ob(pu,-8,6,4,E.rot,1);feige(pu,-44,7,4,1)}
  else{kiste(-20,3,44,20,5,0);ka(18,-7,5,9,E.kalk[3]);ka(16,-9,9,3,E.rot[3]);ka(16,1,9,3,E.rot[2]);ob(pu,34,3,4,E.faul,1,1);wblatt(pu,8,5,4,FA.laub,.5,2)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],sb=S.D[1],bi=S.D[2],pr=S.D[4],lu=S.L[0];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Blätter fallen vom Schildbaum, dann ein Apfel, er springt einmal
 teil(sb.x-160,sb.y-150,54,176,14,0,12,8,1.9,false,function(i){if(!i)return;for(var j=0;j<3;j++){var t=i/12-j*.12;if(t>0&&t<.95)wblatt(pu,10+t*26+sin(t*9+j)*9|0,8+t*150+j*4|0,3,KT?FA.laub:j%2?E.gelb:FA.laub,.56+sin(t*14)*.2,i+j)}var y=i<8?6+i*i*2.4:i<11?156-sin((i-8)/3*3.14)*16:158;ob(pu,i<8?0:(i-8)*4,min(158,y),4,E.rot,1)});
 // Bienenkörbe summen: die Luft davor flimmert
 [[-39,-44],[78,-106]].forEach(function(p,k){teil(bi.x+p[0],bi.y+p[1],64,40,32,20,6,11,.4+k*.7,false,function(i){if(!i)return;for(var j=0;j<4;j++){var s=j&1?1:-1,r=17+((i+j*2)%6)*2;for(var a=-.5;a<.5;a+=.11)if(hs(i*7+j,a*20+20|0,k)>.3)pu(s*cos(a)*r,sin(a)*r+(j>1?6:-4),E.honig[(i+j)%2?5:4])}})});
 // Most tropft in den Bottich
 teil(pr.x+92,pr.y-30,12,14,6,0,6,8,.5,false,function(i){if(i)kl(-1,min(8,1+i*i*.24),2,2.4,E.most,{v:.75,rau:0})});
 // Laterne in der Kellerluke
 teil(lu.x+18,lu.y-60,40,40,20,4,8,5,0,true,function(i){var w=sin(i/8*TAU)*.22;se(0,-3,sin(w)*8,5,0,1);laterne(sin(w)*13,cos(w)*8+1,1)});
 return L}

function fassung(f){FA=FASS[f]||FASS.gruen;HF=H.FASSUNG[f]||H.FASSUNG.gruen;TR=FA===FASS.trocken;KT=FA===FASS.kalt}
G.AT3BETRIEBPLATZ.melde({id:'orchard',karren:[900,1190],posten:{feuer:[[1560,1040],[1420,590]],barrikade:[[1130,650],[1440,1140]],turm:[1740,690],glocke:[1590,540],huette:[1690,1130]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);fassung(b.fassung);var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);hang(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihen(g,b)},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||KT&&/rand|stumpf/.test(d.typ)?5:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'fruit',x:1090,y:1040,r:40,male:function(g,f,h){an(h||H);if(!FA)fassung(S&&JSON.parse(S.k)[2]);haufen(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16],D=S.D,L=S.L;return k?{quellen:[{x:D[0].x+62,y:260,r:250,farbe:f,kraft:k},{x:D[4].x-104,y:220,r:240,farbe:f,kraft:k*.9},{x:L[0].x+18,y:L[0].y-44,r:230,farbe:f,kraft:k},{x:L[5].x,y:L[5].y-50,r:130,farbe:f,kraft:k*.7}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
