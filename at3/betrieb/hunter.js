// WAS DIE DATEI TUT: Kampfbild „Hunter’s Lodge“ (RZ27, RAUBZUG_FAHRPLAN.md): Jede Trophäe hat eine Geschichte. Eine Seite davon. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Bäume nach kampfkarte/wald2.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Waldrand und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), darauf eine Baumreihe aus wenigen vorgezeichneten Bäumen. Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: Hochsitz, Punktetafel, Blockhütte, Trophäenwand, Räucherkammer, Fellleine; Fuß des Waldrands bei fuss(x), also hinter der Kampffläche
//  Arbeitsweg: Blutspur aus dem Wald → Hängegerüst → Zerwirktisch → drei Haufen (Fleisch, Häute, Felle) → Karren
//  Spuren erzählen mit: Stiefel gehen in den Wald, zurück kommen nur Tatzen.
//  Drei Fassungen: grün (Eichen, Birken, buntes Laub), trocken (Schirmakazien, Goldgras), kalt (Tannen, Frost, Schnee).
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
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('2a0f0a 5c1a0e 96300f d25a18 f49a34 ffd46a'),rauch:F('5d5a58 77736f 918d88 aca8a2 c6c2bb dcd8d0'),
 fleisch:F('2a0d0a 481510 6b2119 8c3224 a84a33 c26a4a d89272 ecc3a4'),speck:F('8a5a40 b98a66 dcb993 f2dcbd'),blut:F('2b0807 3f0c0a 5a120e 761a14'),
 braun:F('1c110a 2e1c10 442b19 5d3d24 775233 916a46 ab855e c5a37c'),fuchs:F('34130a 55210f 7a3315 9c481d b9612b d17f42 e4a268 f3c998'),grauf:F('1b1b1d 2d2e31 434549 5b5e63 757980 90949a aeb2b6 cfd1d2'),weiss:F('6d6960 8d897f aba79b c5c1b5 dad6ca eae7dd f5f3ec'),
 haut:F('4d2f1c 6b4529 8a5e3a a67a50 bf966a d2b088 e3c9a6'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),birke:F('4a463f 6f6a60 938d81 b2ac9f cbc6b9 dedacd ebe8dd f5f3ea'),grau:F('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),laubC:F('2e160b 4a2410 693516 88491d a65f27 bf7833 d29246 e0ab5e ecc47c'),laubD:F('2b0f0a 47180e 672414 87331b a54826 bd6236 d07f4c e09f6c'),
 birkenlaub:F('33300d 4a4415 655c1d 837627 a19034 baa845 cdbc59 dccd77 eadf98'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
var FASS={
 gruen:{grund:F('2f1d10 3f2817 50341d 624225 74512f 87623b 9a754b ad8a60'),pfad:F('2e1c10 422a18 573922 6b492d 805a3a 946c49 a77f5a ba9370'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),nadel:F('24160d 332012 442c19 573a22 6a492d 7e5a3a'),blatt:[E.laubC,E.laubC,E.birkenlaub,E.laubD,E.laubB],n:21000,fern:['6d8797','536d7c','43545c'],
  tief:['56705f 64806a 749277 87a488','38533f 45644a 547656 658863','1f3425 294430 34553a 416746'],innen:F('0b140f 121f17 1a2c20 25392a 334b36 486348'),baum:['eiche','eiche','eiche','eiche','birke','birke','tanne','tanne']},
 trocken:{grund:F('54381d 6b4a27 815c33 967040 aa8450 bd9963 cfae7a dfc394'),pfad:F('4a2c1a 603b24 774d30 8e613e a3764f b68b63 c8a17a d8b792'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),nadel:F('4a3218 5e421f 73532a 886637 9c7946 b08d58'),blatt:[E.birkenlaub,E.laubC,E.braun],n:5000,fern:['c9a078','a97d59','84604a'],
  tief:['b59a63 c2a970 cfb97f dcca92','94803f a4904c b4a05a c4b16c','6b6530 7b743a 8b8446 9c9553'],innen:F('4a3a1c 604c25 776030 8f763e a78d50 bfa566'),baum:['akazie','akazie','akazie','akazie','busch','busch']},
 kalt:{grund:F('2b221c 3b3028 4c4035 5e5144 706355 837668 978b7d aca194'),pfad:F('2a1e18 3a2b23 4b3a30 5d4a3f 705c50 837064 97867a ab9c91'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),nadel:F('201811 2f241a 403226 524234 655444 786757'),blatt:[E.laubC,E.braun,E.birkenlaub],n:6500,fern:['a3b2c4','8595a9','64748a'],
  tief:['8299a3 90a8b0 a1b8bf b6cad0','4c6a6e 5a7a7d 6a8b8c 7d9d9d','1f3a38 294947 345a56 436c67'],innen:F('0c1618 142325 1d3134 294145 3a565a 54737a'),baum:['tanne','tanne','tanne','tanne','tanne','kahl','kahl']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'geruest',x:w===4?j(520,8):j(420,14),y:j(596,8),r:54,mb:320,mh:300},
  {typ:'tisch',x:w===4?j(556,6):j(496,8),y:w===3?j(1010,6):j(1066,8),r:50,mb:320,mh:240},
  {typ:'spanner',x:j(1238,8),y:j(538,6),r:40,mb:260,mh:260},
  {typ:'puppe',x:j(900,12),y:j(548,8),r:30,mb:260,mh:260},
  {typ:'stoss',x:j(322,10),y:j(944,8),r:46,mb:280,mh:200},
  {typ:'stumpf',x:j(1716,24),y:j(930,10),r:36,mb:260,mh:220,axt:1},
  {typ:'fels',x:j(1806,8),y:j(1090,14),r:32,mb:240,mh:180}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Waldrand und außerhalb der Kampffläche
 var D=[{typ:'hochsitz',x:236,y:374,mb:380,mh:520},{typ:'punkte',x:428,y:370,mb:220,mh:230},{typ:'huette',x:712,y:374,mb:560,mh:470},{typ:'wand',x:1120,y:370,mb:460,mh:390},{typ:'raeucher',x:1436,y:372,mb:300,mh:400},{typ:'leine',x:1724,y:374,mb:460,mh:260}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?690:560)+z()*50,n=0;y<(w===3?1180:1370);y+=105+z()*50,n++){var t=z(),art=n%2?(t<.6?'stumpf':'fels'):AR[(n*3+i*5+(t*3|0))%AR.length];D.push({typ:n%2?art:'baum',art:art,v:(n/2+i+(t*2|0)|0)%3,x:round(n%2?(i?1930+z()*110:40+z()*110):i?2030+z()*60:z()*60-10),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 344+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// Trampelpfad: Hüttentür, am Hängegerüst und Zerwirktisch vorbei zu den Haufen und zum Karren
function wegpunkt(t){var a=[672,372],b=[560,610],c=[520,900],d=[860,1130],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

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

// ── Horizont und Waldrand ──
function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});}
function lichtung(x){var u=(x-1130)/230;return exp(-u*u)}      // hinter der Trophäenwand öffnet sich der Wald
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
function baumbild(art,v,b){var k=art+v+(b.schnee?'s':'');if(BAUM[k])return BAUM[k];return BAUM[k]=H.zeichnung(380,500,190,456,function(){BAEUME[art](v*7+3,v)},{schnee:art==='birke'||art==='eiche'?(b.schnee?5:0):b.schnee?7:KT?4:0})}
function reihe(g,b){var z=H.zufall(13),L=[],A=FA.baum,tr=TR,x;for(x=-40;x<B0+60;x+=(tr?118:62)+z()*(tr?90:44)){var l=lichtung(x);if(z()<l*1.1)continue;L.push([x,(l>.2?300:288)+z()*46,A[(z()*A.length)|0],(z()*3)|0])}
 L.sort(function(p,q){return p[1]-q[1]});L.forEach(function(p){var B=baumbild(p[2],p[3],b);H.schatten(g,B,round(p[0]),round(p[1]),null,.2);H.setze(g,B,p[0],p[1])})}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,W=[],kalt=KT,tr=TR;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++)W.push(wegpunkt(i/30));W.push([960,1170],[1040,1190]);
 var ti=S.L[1],ge=S.L[0],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var pf=36+rau(x/70,y/60,s+1)*40-d;pf=max(pf,86-hypot((x-ti.x-20)*.62,(y-ti.y)*1.4),92-hypot((x-ge.x)*.66,(y-ge.y)*1.4),92-hypot((x-820)*.42,(y-1060)*1.05),78-hypot((x-712)*.34,(y-392)*1.5),50-hypot((x-1426)*.6,(y-392)*1.5));if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var ra=min(x,B0-x)/300,ru=(Z0-y)/210,mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+max(0,1-ra)*.16+max(0,1-ru)*.16+(tr?.14:0);      // Gras
  fe[2][o]=rau(x/120,y/70,s+5)*.6+rau(x/44,y/26,s+6)*.4-(tr?.5:0);                                                     // Moos
  fe[3][o]=rau(x/210,y/100,s+7)*.62+rau(x/60,y/34,s+8)*.38+max(0,1-(y-330)/110)*.3;                                // Nadelstreu
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11+(1-mi)*.07-max(0,mi-.95)*.4;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grund,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<22+a1*22?FA.pfad:E.wasser;v=.34+(na<16?.1:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.7}
   else if(z[0]+fr*26>0){m=1;r=FA.pfad;v=.5+l1*.24+l2*.4+(a3-.5)*.1}
   else if(z[2]+fr*.3>.73){m=3;r=kalt?FA.gras:E.moos;v=.5+l1*.4+l2*.34+(a3-.5)*.16}
   else if(z[1]+fr*.3>.72){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[3]+fr*.2>.66){m=4;r=FA.nadel;v=.52+l3*.44+l2*.3+(a1-.5)*.1}
   else v=.49+l1*.34+l2*.44+l3*.16+(a3-.5)*.1;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.64:.46)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(kalt&&!schnee&&m!==5&&m!==1&&z[6]+fr*.3>.7){r=E.schnee;v=.2+l2*.4+l1*.3;if(hs(x>>1,y>>1,9)<.45){r=FA.gras;v=.7}}      // Reif in den Senken
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6||n===3)v-=.12;else if(m===2||m===6||m===3)v+=.1;else if(m===1)v-=.08}}
   var df=y-F0[x];if(df<34)v-=.24*(1-df/34);v+=z[4];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
// Blatt aus wenigen Punkten: helle Rippe oben links, Schatten darunter
var BL=['110,111,010','011,110','1110,0111','010,111,110','11,11','1100,1111,0110'].map(function(s){return s.split(',')});
function blatt(x,y,r,k,v,g){var D=BL[k%6],m=hs(k,3,8)<.5,n=D[0].length*g,h=D.length*g-(g>1?1:0);for(var e=1;e>=0;e--)for(var a=0;a<h;a++)for(var c=0;c<n;c++)if(D[a/g|0][m?D[0].length-1-(c/g|0):c/g|0]==='1')e?ton(x+c+1,y+a+1,.7):P(x+c,y+a,T(r,v+(a===0?.14:a===(h>>1)?.08:-.04),x+c,y+a))}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Spur entlang einer Kurve; art: 0 Stiefel, 1 Bärentatze, 2 Hundepfote
function spur(p,art,weit){var l=0,i,X=null,Y,n=0;for(i=1;i<p.length;i++)l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);kurve(p,function(x,y){if(X==null){X=x;Y=y;return}var dx=x-X,dy=y-Y,d=hypot(dx,dy);if(d<weit)return;dx/=d;dy/=d;X=x;Y=y;var s=n++&1?1:-1,br=[8,15,5][art],cx=x-dy*br*s,cy=y+dx*br*s*.8,m=mat(cx,cy);if(m>4&&m!==6)return;tritt(cx,cy,dx,dy,art,1)},l|0)}
function tritt(cx,cy,dx,dy,art,g){function ab(fx,fy,rx,ry,f){var x=cx+dx*fx-dy*fy,y=cy+(dy*fx+dx*fy)*.86,e=abs(dx);oval(x,y,(rx*e+ry*(1-e))*g,(ry*e+rx*(1-e))*.86*g,function(a,c,u,v){ton(a,c,v<-.3?f-.1:f)});oval(x+1,y+(ry*e+rx*(1-e))*.86*g+1,rx*.7*g,1,function(a,c){ton(a,c,1.12)})}
 if(!art){ab(3*g,0,6,3.8,.62);ab(-6*g,0,3.2,3,.62)}else if(art===1){ab(0,0,8.5,7.5,.52);for(var i=-2;i<3;i++){ab((11-abs(i)*1.6)*g,i*4*g,2.9,2.4,.5);ab((17-abs(i)*2)*g,i*4.6*g,2.4,1,.45)}}else{ab(0,0,3,2.8,.72);for(i=-1.5;i<2;i++)ab((4.6-abs(i))*g,i*2.2*g,1.4,1.2,.72)}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,s=S.s,schnee=b.schnee;
 // Kiesel und Zweige
 for(i=0;i<9000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.18);ton(x+1,y+1,.78)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<260;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.6,C.stein,i)}
 for(i=0;i<300;i++){x=z()*B0;y=356+z()*1080;if(mat(x,y)>4)continue;var a=z()*TAU,l=6+z()*14;for(j=0;j<l;j++){P(x+cos(a)*j,y+sin(a)*j*.6,E.eiche[2+(j&3?1:3)]);ton(x+cos(a)*j+1,y+sin(a)*j*.6+1,.7)}}
 // Blutspur: aus dem Wald rechts quer über den Platz zum Hängegerüst, mit Schleifrinne; in der Mitte halb zertreten
 var g=S.L[0],BS=[[2010,560],[1840,520],[1640,612],[1390,676],[1090,640],[800,668],[600,640],[g.x+20,g.y+26]];
 kurve(BS,function(x,y,i,t){if(mat(x,y)===5)return;var q=rau(t*26,1,s+70)-(x>760&&x<1420?.12:0);if(i%2===0){ton(x+sin(i/9)*3,y-7,.86);ton(x+sin(i/9)*3,y+8,.87);ton(x,y+9,1.08)}if(q>.46){var w=2+(q-.46)*17;for(var j=-w;j<=w;j++)if(rau(x/9,(y+j)/2.6,71)>.36+abs(j)/w*.24)misch(x,y+j,E.blut[1+(hs(i>>2,j>>1,73)*2|0)],.72)}if(i%19===0){var e=zf(i,2,74)*44,rr=1.2+hs(i,3,74)*3;oval(x+e*.6,y+e*.7,rr*1.3,rr,function(a,c,u,v,q){misch(a,c,E.blut[q<.4&&v<0?3:2],.8)})}},1900);
 [[g.x-14,g.y+8,40,12],[S.L[1].x-20,S.L[1].y+14,36,9]].forEach(function(p,k){oval(p[0],p[1],p[2]*1.3,p[3]*1.4,function(x,y,u,v){var r=hypot(u*1.3,v*1.4)+(rau(x/11,y/7,k+80)-.5)*.8;if(r<.8)misch(x,y,E.blut[r<.5&&rau(x/14,y/4,82)>.6?3:1],.78);else if(r<.94)misch(x,y,E.blut[1],.4)})});
 // Fährten: hinaus auf Stiefeln, heim nur auf Tatzen, bis vor die Tür
 spur([[700,404],[860,440],[1080,424],[1330,448],[1600,432],[1850,470],[2060,452]],0,25);spur([[2070,640],[1880,600],[1600,690],[1350,560],[1080,520],[800,470],[690,404]],1,44);
 [[[560,420],[470,520],[540,700],[700,980],[830,1100]],[[1180,1300],[1000,1010],[1240,900],[1560,760],[1650,1040]],[[330,700],[520,820],[640,1230],[900,1290]]].forEach(function(p){spur(p,2,17)});
 // Schleifspur mit zehn Fingerrillen Richtung Wald, unten rechts
 for(i=0;i<230;i++){x=1650+i*1.55;y=1246-sin(i/90)*34-i*.12;if(mat(x,y)>4)continue;for(j=0;j<10;j++){var Y=y+(j<5?j*4-26:j*4+4)+sin(i/13+(j<5?0:2))*1.6;if(hs(i>>4,j,s+90)>.1){ton(x,Y,.5);ton(x,Y+1,.72);ton(x,Y+2,1.16)}}}
 // die Tatze zum Danebenstellen
 p=[1496,1176];if(mat(p[0],p[1])<5||schnee&&mat(p[0],p[1])===6)tritt(p[0],p[1],.2,-.98,1,2.7);
 // Laub: überall, auf den Wegen weniger, an den Rändern in Wehen
 for(i=0;i<FA.n*(schnee?.45:1);i++){x=z()*B0;y=352+z()*1086;m=mat(x,y);if(m===9||m===5||m===1&&i%5||m===2&&i%2||m===6&&i%4)continue;var mi=hypot((x-1040)/900,(y-800)/480);if(z()>.2+mi*.85+(rau(x/70,y/44,s+96)-.5)*1.1)continue;var r=FA.blatt[(rau(x/160,y/90,s+95)*1.6*FA.blatt.length+z()*1.6|0)%FA.blatt.length];blatt(x,y,r,i,.46+z()*.3,i%3===0?2:1)}
 // Büschel
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%40))continue;var n=3+z()*3|0,h=(TR?8:5)+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 // Farn oder Trockengras am Waldfuß
 for(i=0;i<150;i++){x=z()*B0;if(x>480&&x<940||x>1370&&x<1490)continue;y=fuss(x)+4+z()*16;n=7;h=12+z()*16;for(j=0;j<n;j++){var w=(j-3)*.34;for(a=0;a<h;a++){var X=x+w*a+w*a*a/h*.5,Yy=y-a*(1-abs(w)*.35)+a*a/h*abs(w)*.5;P(X,Yy,FA.gras[min(6,1+(a/h*4|0)+(j&1))]);if(a%3===0&&!TR){P(X-2,Yy+1,FA.gras[2+(j&1)]);P(X+2,Yy+1,FA.gras[1+(j&1)])}}}}}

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
// Geweih: zwei Stangen mit Enden, g = Größe, n = Enden je Seite
function geweih(x,y,g,n,r){r=r||KN;for(var s=-1;s<2;s+=2){var a=[x+s*3*g,y],i;for(i=1;i<=9;i++){var t=i/9,p=[x+s*g*(3+30*sin(t*2)),y-g*44*pow(t,.9)];br(a[0],a[1],p[0],p[1],max(2,g*(5-t*2.6)),r,.62-s*.06,i,RU);if(i<9&&i%max(1,round(8/n))===0){var e=[p[0]+s*g*(3+t*4)*(i%4?1:-1.1),p[1]-g*(15-t*3)];br(p[0],p[1],e[0],e[1],max(2,g*2.6),r,.72,i+9,RU)}a=p}}}
function schaedel(x,y,g){kl(x,y-g*8,g*6.5,g*7,KN,{v:.66,rau:.04});kl(x,y,g*4,g*9,KN,{v:.62,rau:.05});ka(x-g*4.6,y-g*8,g*3,g*3,DK[1]);ka(x+g*1.8,y-g*8,g*3,g*3,DK[1]);ka(x-g*1.6,y+g*5,g*1.2,g*2.4,DK[2]);ka(x+g*.6,y+g*5,g*1.2,g*2.4,DK[2])}
// Schinken am Haken: Knochen oben, unten rund, Speckrand rechts
function keule(x,y,g,k){br(x,y-g*4,x,y+g*4,max(2,g*1.6),KN,.7,k,RU);kl(x-g,y-g*4,g*1.4,g*1.2,KN,{v:.8,rau:0});kl(x+g,y-g*4,g*1.4,g*1.2,KN,{v:.7,rau:0});for(var j=0;j<g*15;j++){var t=j/(g*15),w=g*(1.6+5.4*sin(pow(t,.8)*Math.PI*.86));if(t>.93)w*=sqrt((1-t)/.07);for(var i=-round(w);i<=w;i++){var u=i/(w||1);pu(x+i,y+g*2+j,u>.62?T(E.speck,.7-t*.3,i+60,j+60):T(E.fleisch,.6-u*.26-t*.12+ro(i/3,j/6,k)*.36,i+60,j+60))}}}
function streifen(x,y,l,k){for(var j=0;j<l;j++)for(var i=-3;i<4;i++){if(abs(i)===3&&hs(j>>1,i,k)<.4)continue;var m=sin(j/6+k)*1.4;pu(x+i+m,y+j,T(E.fleisch,.5-i*.07+(abs(i-1)<1&&rau(j/7,3,k)>.4?.34:0)-(j<3?.2:0),i+40,j))}}
function rippen(x,y,k){for(var j=0;j<34;j++)for(var i=-11;i<12;i++)if(abs(i)<11-(j>28?(j-28)*1.4:0))pu(x+i,y+j,j%6<2&&abs(i)>1?KN[4-(i>0?1:0)]:T(E.fleisch,.5-i*.02-(j%6===2?.2:0),i+30,j))}
function wurst(x,y,n,k){for(var i=0;i<n;i++){kl(x+sin(i*1.7)*2,y+i*9,3.6,5,E.fleisch,{v:.62,rau:.04,k:i+k});ka(x-1,y+i*9-5,2,2,C.seil[4])}}
function haken(x,y){ka(x,y,2,7,EI[5]);ka(x-3,y+6,5,2,EI[4]);ka(x-4,y+3,2,4,EI[5])}
function speer(x,y,x2,y2){br(x,y,x2,y2,3,HO,.66,1,RU);var a=atan2(y2-y,x2-x);for(var i=0;i<13;i++){var w=i<4?i:(13-i)*.45;for(var j=-w;j<=w;j++)pu(x2+cos(a)*i-sin(a)*j,y2+sin(a)*i+cos(a)*j,EI[j<0?6:4])}}
function pfeil(x,y,a,l,r){var dx=cos(a),dy=sin(a);br(x,y,x+dx*l,y+dy*l,2,HO,.75,1);for(var i=0;i<8;i++){pu(x+dx*(l-i)-dy*3,y+dy*(l-i)+dx*3,(r||C.rot)[4]);pu(x+dx*(l-i)+dy*3,y+dy*(l-i)-dx*3,(r||C.rot)[3]);pu(x+dx*(l-i)-dy*2,y+dy*(l-i)+dx*2,(r||C.rot)[4]);pu(x+dx*(l-i)+dy*2,y+dy*(l-i)-dx*2,(r||C.rot)[3])}}
function bogen(x,y,l){for(var i=-l;i<=l;i++){var t=i/l;ka(x-14*(1-t*t),y+i,3,1,HO[abs(t)<.16?2:6]);pu(x-14*(1-t*t)+3,y+i,HO[2]);pu(x+2,y+i,C.seil[4])}}
function krallen(x,y,n,l,r){for(var i=0;i<n;i++)for(var j=0;j<l;j++){var w=j<3||j>l-4?1:2;ka(x+i*6-j*.22,y+j+hs(i,1,5)*4,w,1,(r||HO)[7]);pu(x+i*6-j*.22+w,y+j+hs(i,1,5)*4,(r||HO)[1])}}
function stiefel(x,y,o){ka(x-6,y-20,10,16,LE[4]);ka(x-6,y-20,3,16,LE[5]);ka(x-6,y-6,18,7,LE[3]);ka(x-6,y+1,18,1,LE[0]);ka(x-6,y-20,10,2,LE[6]);if(o){ka(x-1,y-22,5,5,0);ka(x+2,y-17,3,3,0)}}

// ── Bäume, nach kampfkarte/wald2.js ──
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
 eiche:function(k,v){var r=E.eiche,l=[E.laubC,E.laubA,E.laubB][v],h=150+hs(k,1,1)*30,bi=zf(k,2,1)*30,i,B=[],Q=[],t=-h-96;
  for(i=0;i<6;i++)B.push([bi+(i-2.5)*42+hs(k,i,4)*20,t+30-sin(i/5*3.14)*44+hs(k,i,5)*18,46,38]);for(i=0;i<8;i++){var a=i*2.4+k;Q.push([bi+cos(a)*(40+hs(k,i,6)*52),t+sin(a)*(26+hs(k,i,7)*26)-8,36+hs(k,i,8)*14,28+hs(k,i,9)*12])}
  krone(B,l,k,.4);stamm(h,29,r,k,bi,GN);ast(bi-8,-h+26,bi-82,-h-64,16,r,k);ast(bi+8,-h+20,bi+78,-h-72,15,r,k+1);ast(bi,-h+10,bi+8,-h-90,16,r,k+2);Q.sort(function(p,q){return p[1]-q[1]});krone(Q,l,k+20,.6)},
 birke:function(k,v0){var h=250,bi=zf(k,1,1)*46,i,B=[],x,y;for(i=0;i<5;i++)B.push([bi*(.6+i*.1)+(i%2?26:-24)+hs(k,i,2)*12,-h+80-i*26,28,20]);krone(B,E.birkenlaub,k,.36);
  for(y=-h;y<14;y++){var q=-y/h,w=11*(1-.55*q)+(y>-20?(y+20)*.22:0),m=bi*q*q;if(y>4)w*=.8;for(x=floor(m-w);x<=m+w;x++){var u=(x+.5-m)/w;if(abs(u)>1||y>6+hs(x>>2,k,2)*8)continue;var rz=rau(x/7+93,y/3.1+90,k+3),v=.78-u*.3+ro(x/3,y/9,k)*.12;pu(x,y,rz>.76||y>-26&&rau(x/4+90,y/9+90,k+4)>.4+(-y)/60?T(E.grau,.2+(rz-.7)*.4,x+400,y+600):T(E.birke,v,x+400,y+600))}}
  B=[];for(i=0;i<9;i++)B.push([bi*(.55+i*.055)+(i%2?1:-1)*(14+hs(k,i,5)*24)*(1-i*.07),-h*.62-i*17+hs(k,i,6)*10,21+hs(k,i,7)*9,15+hs(k,i,8)*6]);krone(B,E.birkenlaub,k+9,.62)},
 tanne:function(k,v0){var h=300+hs(k,1,1)*70,n=round(h/30),W=74;stamm(h*.4,9,E.eiche,k,0);for(var i=n-1;i>=0;i--){var q=(i+1)/n,yt=-h+i*(h-34)/n,w=W*pow(q,.8)*(.86+hs(k,i,4)*.28),hh=h/n*1.75,sx=zf(k,i,5)*8;
   for(var x=-ceil(w);x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%13+13)%13-6)/6,un=yt+hh*(.62+.38*pow(a,1.4))+z*9-a*4+hs(x>>1,i,k)*3,ob=yt+hh*pow(a,1.25)*.86;
    for(var y=floor(ob);y<un;y++){var v=.52-u*.26+(un-y)/hh*.12-(y-yt<hh*.34&&i?.2:0)+(rau((x+sx)/2.4+abs(x)*.2+90,(y-abs(x)*.55)/6+190,k+i)-.5)*.42+(un-y<4?.12:0);pu(x+sx*(1-q),y,T(E.tanne,v,x+400,y+600))}}}},
 kahl:function(k){var r=E.grau,h=210;stamm(h,15,r,k,20);(function zweig(x,y,a,l,w,t){var X=x+cos(a)*l,Y=y+sin(a)*l;br(x,y,X,Y,max(2,w),r,.46,k+t,RU);if(t>3)return;for(var i=0;i<3;i++)zweig(x+(X-x)*(.6+i*.2),y+(Y-y)*(.6+i*.2),a+(i-1)*.62+zf(k*7+t,i,x|0)*.4,l*(.72-i*.03),w*.62,t+1)})(18,-h+16,-1.6,56,11,0)},
 akazie:function(k){var h=170+hs(k,1,1)*50,r=E.eiche,i,B=[];stamm(h*.6,13,r,k,8);ast(5,-h*.52,-66,-h-14,10,r,k);ast(6,-h*.55,70,-h-24,10,r,k+1);ast(8,-h*.5,4,-h-30,9,r,k+2);ast(-30,-h*.76,-104,-h-4,6,r,k+3);ast(40,-h*.78,112,-h-12,6,r,k+4);for(i=0;i<9;i++)B.push([(i-4)*31+hs(k,i,2)*12,-h-22-sin(i/8*3.14)*26+hs(k,i,3)*14,34,14+hs(k,i,4)*5]);krone(B,E.laubB,k,.5);B=[];for(i=0;i<6;i++)B.push([(i-2.5)*38+hs(k,i,5)*14,-h-42-sin(i/5*3.14)*18,32,12]);krone(B,E.laubB,k+5,.64)},
 busch:function(k){var i,B=[];for(i=0;i<5;i++)ast((i-2)*4,2,(i-2)*26,-60-hs(k,i,1)*40,6,E.eiche,k+i);for(i=0;i<8;i++)B.push([zf(k,i,2)*110,-78-hs(k,i,3)*50,24,16]);krone(B,E.laubB,k,.54)}};

// ── Große Dinge ──
var DING={
 // Blockhütte mit Geweihgiebel. Tür steht offen, die Kratzer sind innen
 huette:function(d,b){var i,x,y,s,f=HF,w=150,h=132,sp=-268;
  // Kamin hinter dem Dach
  for(y=-5;y<7;y++)for(i=0;i<3;i++)quader(98+i*17+(y&1)*5,-206-y*13,9,6.5,d.k+y*3+i,.5+zf(y,i,3)*.2);ka(84,-298,52,6,C.stein[6]);ka(84,-292,52,2,C.stein[2]);
  // Giebelbretter, darüber zwei Dachschrägen
  for(i=0;i<21;i++){x=-w+7+i*14.3;br(x,-h+4,x,sp+18+abs(x)*.86,15,f.brett,.4+hs(i,2,d.k)*.2-x/900,d.k+i)}
  // Stämme, liegend, mit gekreuzten Köpfen
  for(i=0;i<9;i++){y=-7-i*15;br(-w-12+hs(i,1,d.k)*6,y,w+10-hs(i,3,d.k)*6,y,16,f.holz,.5+zf(i,4,d.k)*.1,d.k+i*3,RU);for(x=-w;x<w;x++)if(rau(x/9,i,d.k)>.35)pu(x,y+7,b.schnee?C.stein[7]:E.moos[2+(x&1)])}
  for(s=-1;s<2;s+=2)for(i=0;i<9;i++){y=-7-i*15;kl(s*(w-9),y+(i%2?0:0),8,7.6,HO,{v:.66-s*.06,rau:.05,k:i+20});for(var a=0;a<TAU;a+=.3)du(s*(w-9)+cos(a)*4,y+sin(a)*4,.78)}
  balken(-w-14,-h-4,w+14,-h-6,13,.6,d.k+40);
  // Tür: Dunkel, Rahmen, Blatt nach außen gedrückt
  for(y=-98;y<4;y++)for(x=-66;x<-10;x++)pu(x,y,T(DK,.06+(y>-14?.24:0)+zf(x>>1,y>>1,3)*.2,x+90,y+120));br(-70,4,-70,-100,9,f.holz,.58,1,RU);br(-6,4,-6,-100,9,f.holz,.46,2,RU);br(-78,-102,2,-103,11,f.holz,.62,3,RU);
  for(i=0;i<3;i++)br(4+i*9,4-i*2,6+i*9,-92+i*3,10,HO,.6-i*.05,d.k+i+60,{zack:3});br(0,-72,30,-68,5,EI,.5,4);br(0,-22,30,-22,5,EI,.5,5);krallen(8,-58,4,26);krallen(10,-88,3,14);
  // Stufe, davor ein zerkauter Rest
  br(-86,5,8,4,9,HO,.6,6,{zack:3});ka(-30,-1,14,3,KN[5]);kl(-31,1,3,3,KN,{v:.7,rau:0});
  // Fenster mit Kerze und halb offenem Laden
  ka(56,-84,46,38,DK[2]);ka(60,-80,38,30,E.gelb[0]);for(y=0;y<30;y++)for(x=0;x<38;x++)pu(60+x,-80+y,T(E.gelb,.62-hypot(x-16,y-18)/34+zf(x>>1,y>>1,4)*.2,x,y));ka(74,-62,5,11,KN[5]);ka(75,-67,3,5,E.gelb[4]);br(52,-87,106,-87,7,f.holz,.62,7);br(50,-45,108,-45,8,f.holz,.66,8);br(79,-86,79,-46,4,f.holz,.5,9);br(56,-66,102,-66,3,f.holz,.5,9);for(i=0;i<2;i++)br(112+i*10,-86,114+i*10,-46,10,HO,.56-i*.05,i+70,{zack:3});
  // an der Wand links: aufgespanntes Fell, Bogen, Schlingen am Nagel; Speere lehnen
  fell(-112,-66,58,76,E.braun,d.k%60,{});[[-134,-94],[-90,-94],[-134,-44],[-90,-44]].forEach(function(p){ka(p[0],p[1],3,3,EI[6])});speer(-164,3,-150,-116);speer(-152,4,-146,-104);bogen(132,-72,38);for(i=0;i<3;i++)for(a=0;a<TAU;a+=.12)pu(124+cos(a)*(6+i),-22+i*3+sin(a)*(9+i),C.seil[3+i%2]);
  // Dachschrägen: Lagen, ausgefranst
  for(s=-1;s<2;s+=2)for(x=0;x<202;x++){var yo=sp+x*.8+(rau(x/14,s+3,d.k)-.5)*5,bu=floor(x/6),dick=46+(hs(bu,s+2,d.k)-.35)*9+zf(x,s+5,d.k)*4,ende=x>190-hs(3,s+4,d.k)*4+zf(bu,7,d.k)*10;if(ende&&x>196)continue;for(y=0;y<dick;y++){var la=floor((y+hs(bu,s,9)*4)/12),ly=(y+hs(bu,s,9)*4)%12,v=(s<0?.66:.46)-ly/12*.12-(ly<2.4&&la?.24:0)+zf(bu,la,d.k+s)*.26-(x%6===0?.16:0)+ro(x/1.6,y/7,d.k)*.26-(y>dick-3?.2:0);pu(s*x,yo+y,T(f.dach,v,x+300,y+300))}du(s*x,yo+dick+1,.6);du(s*x,yo+dick+2,.62);du(s*x,yo+dick+3,.75)}
  br(-20,sp-24,22,sp+18,9,f.holz,.6,11,RU);br(20,-292,-22,sp+18,9,f.holz,.54,12,RU);
  // der Giebel: Schädel, das große Geweih, darunter vier kleinere
  geweih(0,-190,2.05,5);schaedel(0,-176,1.5);[[-66,-146,.62],[66,-146,.62]].forEach(function(p){br(p[0]-9,p[1]+6,p[0]+9,p[1]+6,13,HO,.6,3,{zack:2});geweih(p[0],p[1]+4,p[2],3)});
  ta(-36,-134,128,30,Z1('huette1','huette2'),B2(d.k%30,.02));
  // Mauseloch unten rechts, mit eigener Trophäe
  for(y=-13;y<0;y++)for(x=-6;x<7;x++)if(x*x+(y+6)*(y+6)<44||y>-6)pu(62+x,y+2,DK[1]);ka(74,-14,13,12,HO[6]);ka(74,-14,13,1,HO[8]);ka(78,-11,3,5,LE[4]);ka(78,-7,6,2,LE[2]);ta(84,-27,58,12,Z1('maus'),B2(2))},
 // Trophäenwand: jede Tafel mit einem Wort, das sie entschuldigt. Die letzte ist leer, der Name steht schon
 wand:function(d){var i,f=HF,q,a,r;balken(-184,5,-184,-214,14,.54,d.k);balken(184,5,184,-214,14,.44,d.k+1);for(i=0;i<11;i++)br(-178,-24-i*17,178,-24-i*17,18,f.brett,.24+hs(i,2,d.k)*.12,d.k+i+3,{nagel:[8,346]});br(-180,-12,180,-12,7,HO,.26,d.k+20);
  function platte(x,y,b,h){for(var j=0;j<h;j++){var w=b/2*(j<h*.6?1:sqrt(1-pow((j-h*.6)/(h*.4),2)))-(j<3?3-j:0);for(var i=-round(w);i<=w;i++){var e=w-abs(i);pu(x+i,y+j,T(BB,.56+(e<2.5?(i<0?.2:-.16):0)+(j<2?.2:0)-(e>=2.5&&e<4?.2:0)+ro(i/12,j/2.4,x+300|0)*.24,i+90,j))}du(x+w+1,y+j,.5);du(x+w+2,y+j,.6)}for(i=-b/3;i<=b/3;i++)du(x+i,y+h,.5)}
  function name(t,x,y,c){br(x-H.t(t).length*3.6-4,y,x+H.t(t).length*3.6+4,y,13,KN,.7,x+200|0,{zack:2});H.wort(H.t(t),x,y-7,1,c||HO[0])}
  var Y=-186,U=-92;[-134,-45,45,134].forEach(function(x){platte(x,Y,58,56)});[-128,-34,104].forEach(function(x,i){platte(x,U,i>1?72:58,i>1?58:52)});
  geweih(-134,Y+18,1.15,4);schaedel(-134,Y+26,1.2);
  // Keilerhauer
  for(i=-1;i<2;i+=2)for(q=0;q<1;q+=.02){a=q*2.3;kl(-45+i*(9+sin(a)*13),Y+42-(1-cos(a))*19,4.4*(1-q)+1,4.4*(1-q)+1,KN,{v:.72-i*.06,rau:0})}ka(-52,Y+38,14,9,DK[4]);ka(-52,Y+38,14,2,LE[5]);for(i=0;i<4;i++)ka(-50+i*3,Y+41,2,3,KN[5])
  // Widderhörner
  for(i=-1;i<2;i+=2)for(q=0;q<1;q+=.015){a=q*6;r=17*(1-q*.72);kl(45+i*(15-cos(a)*r*.8),Y+22-sin(a)*r,6*(1-q*.7),6*(1-q*.7),LE,{v:.6+((q*66|0)%5===0?-.25:.1),rau:0})}schaedel(45,Y+28,1);
  // der Riesenhirsch, aus der Nähe
  geweih(134,Y+27,.24,2);kl(134,Y+29,3,3.4,KN,{v:.7,rau:0});
  stiefel(-130,U+36);
  // Gräte
  br(-54,U+22,-14,U+22,3,KN,.7,1);for(i=0;i<7;i++)br(-46+i*4.6,U+22-9+i,-43+i*4.6,U+22+9-i,2,KN,.75,i);kl(-54,U+22,8,7,KN,{v:.7,rau:0});ka(-58,U+19,3,3,DK[0]);kl(-12,U+22,4,8,KN,{v:.6,rau:.1});
  // die freie Tafel: Nagel, vier Kratzer
  ka(102,U+8,4,4,EI[6]);krallen(93,U+16,4,28,HO);
  name('t1',-134,Y+66);name('t2',-45,Y+66);name('t3',45,Y+66);name('t4',134,Y+66);name('t5',-128,U+62);name('t6',-34,U+62);name('t7',104,U+68,C.rot[2]);ta(38,U+20,42,28,Z1('t8','t9'),B2(4,-.08));
  H.dach(0,-234,408,30,f.dach,d.k,{oben:366,lage:12});ta(0,-276,238,46,[[H.t('wand1'),2],[H.t('wand2'),1]],{k:d.k%50,schief:-.012});
  br(-166,0,-144,-3,4,HO,.66,1,RU);ka(-145,-9,8,10,EI[4]);ka(-145,-9,8,2,EI[6]);for(i=0;i<7;i++)ka(140+i*3,-2-(i%3),3,1,EI[5])},
 // Räucherkammer: Steinsockel, hohe Bretter, Tür offen, Schinken über Glut
 raeucher:function(d,b){var i,x,y,f=HF;for(i=0;i<11;i++)br(-75+i*15,-22,-75+i*15,-196-hs(i,1,d.k)*4,16,f.brett,.36+hs(i,2,d.k)*.18-(i>7?.05:0),d.k+i);
  // Rauchschwarz unter dem Dach
  for(y=-200;y<-120;y++)for(x=-82;x<=82;x++)if(rau(x/13+40,y/20+40,5)>.3+(y+200)/110)du(x,y,.62);
  for(y=0;y<3;y++)for(i=0;i<9;i++)quader(-80+i*20+(y%2)*9-4,-7-y*13,10,6.8,d.k+y*9+i,.52+zf(y,i,3)*.22);
  for(y=-150;y<3;y++)for(x=-34;x<34;x++){var gl=max(0,1-hypot(x/40,(y+6)/92));pu(x,y,T(E.glut,gl*.62-.04+ro(x/9,y/12,2)*.2,x+60,y+200))}
  for(i=0;i<22;i++)kl(-28+hs(i,1,3)*56,-3-hs(i,2,3)*7,5,3.6,E.glut,{v:.35+hs(i,3,3)*.5,k:i});br(-26,-4,20,-9,7,C.rinde,.2,1,RU);br(24,-3,-14,-10,7,C.rinde,.24,2,RU);
  br(-32,-138,32,-138,4,C.rinde,.4,1);br(-32,-88,32,-88,4,C.rinde,.4,2);keule(-19,-128,1.9,1);streifen(-3,-134,32,3);keule(17,-128,1.8,4);rippen(-17,-84,2);streifen(2,-84,28,5);streifen(12,-84,34,6);wurst(23,-78,4,1);
  br(-39,4,-39,-154,9,f.holz,.56,3,RU);br(39,4,39,-154,9,f.holz,.44,4,RU);br(-46,-155,46,-156,10,f.holz,.6,5,RU);for(i=0;i<3;i++)br(48+i*10,3-i*2,50+i*10,-146+i*3,11,HO,.5-i*.05,i+30,{zack:3});br(44,-120,76,-116,5,EI,.46,6);br(44,-34,76,-34,5,EI,.46,7);
  H.dach(0,-232,208,50,f.dach,d.k,{oben:120,lage:12});br(-30,-240,30,-240,14,f.brett,.3,8);for(i=0;i<4;i++)ka(-24+i*14,-242,8,6,DK[1]);H.dach(0,-262,86,20,f.dach,d.k+3,{oben:50,lage:10});
  ta(0,-184,122,32,Z1('rauch1','rauch2'),B2(d.k%30,-.02));
  // Schürhaken
  br(-66,2,-60,-60,3,EI,.5,1);ka(-60,-62,8,3,EI[4])},
 // Fellleine: alles verkauft, auch was noch läuft. Das erste Fell schwingt (leben)
 leine:function(d){var i;balken(-196,4,-192,-128,12,.52,d.k);balken(4,4,2,-124,11,.48,d.k+1);balken(196,4,190,-128,12,.42,d.k+2);[-196,196].forEach(function(x){br(x,-60,x*.86,2,7,HF.holz,.42,3,RU)});se(-192,-118,2,-116,8,4);se(2,-116,190,-118,8,4);
  fell(-62,-62,62,88,E.grauf,d.k%50+4);fell(44,-66,46,80,E.fuchs,d.k%50+5);[-82,-42,32,56].forEach(function(x){br(x,-117,x+1,-104,4,HO,.7,x+99)});
  // die leere Stelle
  [108,164].forEach(function(x){br(x,-118,x+1,-105,4,HO,.7,x)});[[-134,-22],[-62,-12],[44,-20],[136,-84]].forEach(function(p,i){ta(p[0],p[1]-2,40,14,Z1('verkauft'),B2(i+3,(i-1)*.03))});ta(136,-68,86,14,Z1('lebend'),B2(9,.02));
  br(150,3,150,-40,5,HO,.5,1);kl(150,-44,9,5,E.braun,{v:.5,rau:.3})},
 // Hochsitz in der Eiche: „Bären klettern nicht.“ Die Kratzer gehen bis ganz oben
 hochsitz:function(d,b){var i,x,y,r=E.eiche,f=HF;if(GN){var B=[];for(i=0;i<7;i++)B.push([(i-3)*38,-372+abs(i-3)*12,42,32]);krone(B,E.laubB,d.k%99,.5)}stamm(290,30,r,d.k%99,6,GN);ast(-10,-250,-116,-330,16,r,1);ast(18,-262,112,-344,15,r,2);
  for(i=0;i<9;i++)krallen(-24+hs(i,1,6)*20,-46-i*21,3,15,BB);
  // Leiter, unten fehlen Sprossen
  br(44,2,40,-196,6,HO,.6,1,RU);br(76,2,68,-196,6,HO,.52,2,RU);for(i=0;i<12;i++)if(i!==1&&i!==2&&i!==5)br(42,-14-i*16,75,-15-i*16+(i===6?9:0),5,HO,.66,i+3);br(44,-28,56,-22,5,HO,.66,9,{zack:5});
  // Bühne, Brüstung aufgebrochen, Dach hängt schief
  br(-66,-184,-20,-140,8,f.holz,.4,4,RU);br(84,-186,30,-138,8,f.holz,.36,5,RU);for(i=0;i<10;i++)br(-76+i*18,-192,-76+i*18,-178+hs(i,3,d.k)*5,17,f.brett,.42+hs(i,2,d.k)*.2,i+20,{zack:3});for(x=-66;x<88;x++)for(y=-256;y<-192;y++)if(y>-250+x*.04)pu(x,y,T(DK,.3+(y+256)/200+zf(x>>1,y>>1,2)*.2,x+99,y+300));
  br(-72,-190,-72,-262,8,f.holz,.54,6,RU);br(90,-190,90,-256,8,f.holz,.42,7,RU);[0,1,2,6,7,8].forEach(function(i){br(-66+i*18.4,-192,-66+i*18.4,-216-hs(i,6,d.k)*8,17,f.brett,.46+hs(i,5,d.k)*.16,i+40,{zack:i===2||i===6?12:4})});br(-76,-214,-34,-215,7,f.holz,.62,8);br(58,-214,94,-212,7,f.holz,.5,9);
  krallen(-8,-198,4,12);ka(12,-203,16,11,LE[3]);ka(12,-203,16,3,LE[5]);H.dach(8,-296,196,40,f.dach,d.k,{oben:120,lage:11});
  ta(16,-168,116,30,Z1('sitz1','sitz2'),B2(d.k%20,.05))},
 // Punktestand: ein einziger Treffer hat gereicht
 punkte:function(d){balken(-52,4,-50,-128,9,.5,d.k);balken(52,4,50,-128,9,.44,d.k+1);for(var i=0;i<5;i++)br(-66,-108+i*17,66,-108+i*17,18,HO,.34+i*.03,d.k+i+2,{zack:3,nagel:[14,114]});ta(0,-142,86,20,Z1('stand'),B2(5));
  [['jaeger',41],['hirsch',0],['baer',1]].forEach(function(q,k){var y=-112+k*27;H.wort(H.t(q[0]),-34,y,1,E.kreide[3]);ka(-60,y+17,120,1,E.kreide[0]);if(k===0)for(var g=0;g<9;g++){var X=-4+g%5*13,Y=y-3+(g/5|0)*10;for(var i=0;i<4;i++)ka(X+i*2.4,Y,1,8,E.kreide[2]);for(i=0;i<11;i++)pu(X-1+i,Y+6-i*.4,E.kreide[3])}
   else if(k===1){for(var a=0;a<TAU;a+=.1)ka(22+cos(a)*7,y+6+sin(a)*6,2,2,E.kreide[2])}else{for(i=0;i<4;i++)for(var j=0;j<17;j++){ka(12+i*8-j*.4,y-4+j,3,1,BB[8]);pu(15+i*8-j*.4,y-4+j,HO[0])}}});kl(40,-20,4,3,E.kreide,{v:.7,rau:0})},
 // Hängegerüst über der Blutlache. Der vierte Haken ist noch frei
 geruest:function(d,b){var i,f=HF;balken(-70,-22,-56,-126,9,.4,d.k+1);balken(70,-22,56,-126,9,.36,d.k+2);
  for(i=-24;i<=24;i++)for(var y=-5;y<=5;y++)if(i*i/576+y*y/25<1)pu(i-4,-4+y,i*i/420+y*y/14<1?T(E.blut,.6+(y<0?.2:0),i+40,y+9):EI[y<0?3:5]);
  balken(-86,4,-58,-130,12,.54,d.k+3);balken(86,4,58,-130,12,.44,d.k+4);balken(-84,-122,84,-124,13,.6,d.k+5);[-58,58].forEach(function(q){for(i=0;i<4;i++)se(q-9,-132+i*5,q+8,-129+i*5,0,4)});
  fell(-37,-78,48,66,E.fuchs,8);[-6,20,46].forEach(function(x){se(x,-120,x,-108,0,2);haken(x,-108)});keule(-7,-94,2.6,d.k%30);rippen(19,-100,3);
  ta(48,-88,40,14,Z1('naechster'),B2(4,.04));br(-22,-120,-23,-112,4,HO,.7,5);br(-50,-120,-51,-112,4,HO,.7,6)},
 // Spannrahmen: die Haut hat ein Loch, der Schütze nennt es Merkmal
 spanner:function(d){var i,f=HF;balken(-50,4,-44,-122,10,.54,d.k);balken(50,4,46,-122,10,.44,d.k+1);balken(-58,-114,58,-116,10,.6,d.k+2);balken(-58,-16,58,-18,10,.5,d.k+3);for(i=0;i<8;i++){se(-32+i*9,-110,-30+i*8.6,-98,0,2);se(-32+i*9,-22,-30+i*8.6,-34,0,2)}for(i=0;i<6;i++){se(-44,-104+i*15,-28,-100+i*13,0,2);se(46,-104+i*15,28,-100+i*13,0,2)}
  for(var y=-102;y<-30;y++)for(var x=-34;x<=34;x++){var e=34-abs(x)-abs(sin(y/7.2))*4-(rau(y/5+30,x>0?1:2,3)*3);if(e<0||y<-99+abs(sin(x/4.6))*4||y>-33-abs(sin(x/4.6))*4)continue;pu(x,y,T(E.haut,.64-x/150-(y+66)/300+ro(x/12,y/9,d.k)*.34-(e<4?.16:0)-(abs(x)<2?.08:0),x+90,y+200))}
  for(y=-7;y<8;y++)for(x=-7;x<8;x++)if(x*x+y*y<42)pu(9+x,-74+y,x*x+y*y<28?DK[2]:E.haut[1]);pfeil(9,-74,-.5,34);br(-20,-44,-2,-58,5,EI,.6,3);br(-26,-39,-20,-44,6,HO,.6,4,RU);
  ta(0,-6,92,15,Z1('luftig'),B2(d.k%30,-.02))},
 // Köderpuppe: Stroh mit Geweih. Der Köder hängt um den Hals
 puppe:function(d){var i;balken(0,4,0,-104,8,.5,d.k);balken(-40,-72,40,-76,7,.56,d.k+1);for(i=0;i<46;i++){var y=-34-hs(i,1,2)*48,w=15-abs(y+58)*.12;br(-w+hs(i,2,2)*w*2,y,-w+hs(i,3,2)*w*2,y+13,2,C.stroh,.5+hs(i,4,2)*.4,i)}for(var Y=-80;Y<-38;Y++)for(var x=-17;x<=17;x++)if(abs(x)<17-(Y+80)*.08+zf(x>>2,Y>>2,7)*3&&!(Y>-48&&hs(x>>1,3,9)<.5))pu(x,Y,T(LE,.54-x*.016+ro(x/6,Y/8,2)*.3-(Y%14===0?.12:0),x+50,Y+99));
  [-1,1].forEach(function(s){for(i=0;i<12;i++)br(s*38,-75,s*(44+hs(i,s+2,5)*10),-84+hs(i,s+3,5)*22,2,C.stroh,.6,i)});br(-34,-73,34,-77,11,LE,.46,3);
  kl(0,-94,12,13,C.seil,{v:.66,rau:.05,k:3});ka(-6,-97,3,3,DK[0]);ka(4,-97,3,3,DK[0]);for(i=-6;i<7;i+=2)ka(i,-88+(abs(i)<4?1:0),1,3,DK[1]);geweih(0,-103,.62,3);for(i=0;i<2;i++)se(-11,-104+i*3,11,-104+i*3,2,2);
  se(-9,-82,2,-70,4,3);se(9,-82,2,-70,4,3);keule(2,-68,1.5,4);pfeil(-10,-58,2.5,22);pfeil(8,-46,.5,20);ta(0,-24,92,28,Z1('koeder1','koeder2'),B2(d.k%40,.04))},
 // Zerwirktisch: Beil, Schinken, Schale
 tisch:function(d){var i;balken(-66,2,-62,-40,11,.42,d.k);balken(66,2,62,-40,11,.36,d.k+1);br(-62,-12,62,-14,8,HO,.32,d.k+2);for(i=0;i<3;i++)br(-78,-52+i*8,78,-52+i*8,9,HO,.64-i*.03,d.k+4+i,{zack:3,nagel:[8,144]});br(-78,-33,78,-33,10,HO,.42,d.k+9,{zack:3});
  for(i=0;i<260;i++){var x=-50+hs(i,1,4)*70,y=-55+hs(i,2,4)*22;if(rau(x/9+40,y/5+40,6)>.45)pu(x,y,E.blut[1+(i&1)])}for(i=0;i<9;i++)ka(-44+i*7+hs(i,3,3)*4,-29,2,3+hs(i,4,3)*12,E.blut[2]);
  // liegender Schinken, Beil im Holz, Schale mit Fingerfood
  kl(-46,-61,17,10,E.fleisch,{v:.6,rau:.06,k:3});kl(-58,-60,5,8,E.speck,{v:.7,rau:.05});br(-30,-62,-16,-65,5,KN,.7,1,RU);kl(-15,-66,3.4,3.4,KN,{v:.8,rau:0});
  br(6,-56,26,-84,5,HO,.66,2,RU);for(y=0;y<17;y++)ka(-6+y*.5,-64+y,17-y*.3,1,EI[y<3?6:y>13?6:4]);
  kl(50,-58,16,7,HO,{v:.56,rau:0});kl(50,-62,14,4,DK,{v:.3,rau:0});[[43,-66],[49,-68],[56,-66]].forEach(function(p,i){br(p[0],p[1]+4,p[0]+(i-1)*3,p[1]-6,4,E.haut,.86,i,RU);ka(p[0]+(i-1)*3-1,p[1]-7,3,2,KN[6])});
  ta(36,-26,94,15,Z1('fingerfood'),B2(d.k%20,.02));balken(84,3,83,-116,8,.5,d.k+12);br(84,-112,62,-114,5,HO,.6,2,RU);laterne(63,-105,1);
  kl(-34,-2,11,6,LE,{v:.5,rau:.05});kl(-34,-6,9,3,DK,{v:.3,rau:0});br(-40,-7,-28,-10,4,KN,.7,3,RU);br(-36,-6,-32,-15,4,KN,.64,4,RU)},
 stoss:function(d){var n=0,r,i;for(r=0;r<5;r++)for(i=0;i<6-(r>3?1:0);i++,n++){var x=-52+i*20.5+(r%2)*6,y=-9-r*15;if(hs(n,1,d.k)<.05)continue;br(x+10,y-7,x+2,y-1,16,C.rinde,.3,n);kl(x,y,9.6,8.6,HO,{v:.68+zf(n,2,d.k)*.12,rau:.07,k:n});for(var a=0;a<TAU;a+=.2)du(x+cos(a)*5,y+sin(a)*4.6,.84);if(n%3===0)br(x,y,x+zf(n,3,1)*14,y-7,2,HO,.3,n)}balken(-72,3,-70,-80,8,.5,1);balken(74,3,73,-78,8,.42,2);pfeil(-10,-44,-.35,30);pfeil(24,-30,-.6,26);kl(40,-78,9,5,E.moos,{v:.6})},
 fels:function(d,b){var g=(d.r?.78:.7)+hs(d.k,1,2)*(d.r?.08:.6),r=C.stein;fels(24*g,-13*g,28*g,18*g,d.k+3,.44,r);fels(-8*g,-26*g,36*g,30*g,d.k,.54,r);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56,r);if(GN)for(var i=0;i<9;i++)kl((-30+i*7)*g,(-46+abs(i-3)*4)*g,7*g,4*g,E.moos,{k:i+d.k,v:.6,rau:.5})},
 stumpf:function(d){var g=d.axt?1.15:.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,E.eiche,.5,d.k,RU);kl(0,-24*g,16*g,7*g,HO,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)du(cos(a)*i*g,-24*g+sin(a)*i*.42*g,.82);
  if(d.axt){br(4,-28*g,30,-68*g,5,HO,.7,3,RU);kl(2,-29*g,10,6,EI,{v:.6,rau:.1});for(i=0;i<9;i++)br(-34+i*8,3+hs(i,1,2)*5,-27+i*8,1+hs(i,1,2)*5,3,HO,.8,i)}},
 baum:function(){}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 warnung:[610,1290,210,110,function(){br(-40,3,-41,-40,9,HO,.5,1,RU);br(42,3,42,-40,9,HO,.44,2,RU);ta(0,-96,190,58,[[H.t('warn1'),2],[H.t('warn2'),2]],{k:31,schief:.02});
  // Bissspuren: ein Bogen fehlt, zwei Zähne stecken noch
  for(var y=-21;y<=21;y++)for(var x=-26;x<=24;x++)if(x*x/520+y*y/330<1+sin(atan2(y,x)*11)*.2)pu(92+x,-94+y,0);ka(69,-85,4,8,KN[6]);ka(80,-74,4,8,KN[5]);[[-86,-47],[-77,-45],[-68,-46],[-59,-48]].forEach(function(p){kl(p[0],p[1],2.4,3,DK,{v:.3,rau:0})})},1],
 vorleger:[880,420,170,60,function(){fell(0,-22,92,112,E.braun,3,{quer:1});[[-46,-47],[-46,-1],[30,-47],[30,-1]].forEach(function(p){for(var i=0;i<4;i++)ka(p[0]+i*4,p[1],2,5,KN[5])});ta(4,-29,98,14,Z1('vorleger'),B2(6,.03))},1],
 vermisst:[508,396,50,74,function(){br(0,2,0,-70,6,HO,.5,1,RU);ka(-19,-68,38,48,KN[5]);ka(-19,-68,38,2,KN[6]);ka(-19,-22,38,2,KN[3]);H.wort(H.t('gesucht'),0,-66,1,C.rot[2]);kl(0,-42,7,8,LE,{v:.4,rau:.05});ka(-10,-49,20,3,LE[1]);ka(-6,-55,12,7,LE[2]);ka(-13,-29,26,1,HO[2]);ka(-10,-26,20,1,HO[2]);ka(-1,-68,3,3,EI[6])},1],
 hut:[1330,694,70,72,function(){br(0,2,1,-46,6,HO,.52,1,RU);kl(0,-46,22,5,LE,{v:.52,rau:.05});kl(0,-55,12,11,LE,{v:.6,rau:.04,unten:-47});ka(-12,-50,24,3,C.rot[3]);pfeil(8,-56,-.5,24);pfeil(4,-60,-1,22);pfeil(-9,-55,-2.6,20);ta(0,-26,64,14,Z1('hut'),B2(3,-.04))},1],
 ziel:[1912,470,100,100,function(){br(-26,3,-14,-70,6,HO,.5,1,RU);br(26,3,14,-70,6,HO,.44,2,RU);for(var y=-30;y<=30;y++)for(var x=-30;x<=30;x++){var d=hypot(x,y);if(d<30)pu(x,-50+y,T(d<6||d>14&&d<22?C.rot:KN,.66-x*.006-y*.007+ro(x/3,y/5,2)*.2,x+40,y+40))}pfeil(26,-16,.2,24);pfeil(-24,-10,2.8,22);pfeil(20,-4,.6,20);ta(0,-10,74,14,Z1('ziel'),B2(5))},1],
 kessel:[740,560,90,70,function(){for(var i=0;i<9;i++){var a=i/9*TAU;kl(cos(a)*25,-5+sin(a)*9,6,4.6,C.stein,{k:i,v:.5})}kl(0,-5,19,6,DK,{v:.5,rau:.2});br(-32,0,-2,-62,5,HO,.54,1,RU);br(32,0,2,-62,5,HO,.46,2,RU);ka(-1,-58,2,22,EI[3]);kl(0,-22,15,13,EI,{v:.34,rau:.02});kl(0,-33,14,4,E.fleisch,{v:.36,rau:.05});br(6,-34,15,-49,3,HO,.7,3);kl(-6,-35,3,2,KN,{v:.7,rau:0});ta(0,-10,72,13,Z1('eintopf'),B2(4,.03))}],
 grab:[1800,1322,70,56,function(){kl(4,-3,26,8,FA.pfad,{v:.5});br(0,0,0,-44,7,HO,.55,1);br(-15,-33,15,-33,7,HO,.6,2);H.wort(H.t('grab'),0,-39,1,KN[6]);se(-10,-28,12,-28,7,3);kl(1,-20,3,3,C.bronze,{v:.6,rau:0})},1],
 koedernapf:[600,508,70,20,function(){kl(0,-6,20,7,C.stein,{v:.55,rau:.03});kl(0,-10,17,4,DK,{v:.3,rau:0});br(-14,-12,8,-15,4,KN,.8,1,RU);kl(-15,-13,3,3,KN,{v:.8,rau:0});H.wort(H.t('hund'),0,-12,1,HO[0])}],
 stempel:[640,730,60,26,function(){ka(-16,-18,8,15,LE[4]);ka(-16,-18,3,15,LE[5]);kl(-15,-1,4,3,DK,{v:.6,rau:0});kl(-9,-1,4,3,DK,{v:.5,rau:0});br(2,-5,20,-7,9,LE,.5,1);kl(22,-10,4,3,DK,{v:.6,rau:0});kl(22,-4,4,3,DK,{v:.5,rau:0})}],
 ente:[1070,1090,100,44,function(){kl(0,-14,17,8,HO,{v:.6,rau:.02});kl(-15,-23,6,6,E.moos,{v:.5,rau:0});ka(-26,-23,6,3,E.gelb[2]);ka(-17,-25,2,2,DK[0]);br(12,-13,22,-18,5,HO,.5,1);pfeil(3,-15,-.9,22);ka(-9,-9,16,1,HO[2]);ta(4,-4,86,13,Z1('ente'),B2(3))},1],
 salz:[1840,744,60,46,function(){br(0,2,0,-20,9,HO,.5,1,RU);br(-16,-22,16,-22,7,HO,.6,2);kl(0,-31,12,9,E.weiss,{v:.7,rau:.12,k:2});kl(8,-34,5,5,E.weiss,{v:.4,rau:0});ta(0,-12,52,12,Z1('salz'),B2(3))}],
 tatzenmass:[1550,1200,90,54,function(){br(-12,2,-12,-44,5,HO,.6,1);for(var i=0;i<7;i++)ka(-14,-40+i*6,i%2?3:5,1,HO[0]);ta(14,-50,64,14,Z1('tatze'),B2(3,-.04))},1],
 koecher:[1010,470,50,40,function(){br(-10,0,2,-28,12,LE,.52,1);[[-1,-28,-1.3],[3,-29,-1.1],[6,-28,-.9]].forEach(function(p){pfeil(p[0],p[1],p[2],14)})}],
 bogenkaputt:[1190,680,70,18,function(){br(-28,-2,-4,-8,4,HO,.6,1,{rund:1,zack:5});br(6,-6,28,-1,4,HO,.56,2,{rund:1,zack:5});se(-28,-2,28,-1,6,1)}],
 horn:[1500,640,50,20,function(){for(var q=0;q<1;q+=.04)kl(-16+q*30,-4-sin(q*2.6)*8,2+q*4,2+q*4,C.bronze,{v:.5,rau:0});kl(15,-8,3,5,DK,{v:.3,rau:0});se(-14,-5,10,-4,8,2)}],
 messer:[640,1150,50,30,function(){br(-20,-3,18,-6,13,C.rinde,.5,1,RU);kl(18,-6,6,6,HO,{v:.7,rau:0});br(-2,-10,2,-20,4,EI,.7,2);br(2,-19,5,-29,5,LE,.6,3)}],
 schaedel1:[262,756,60,40,function(){kl(0,-2,14,5,E.moos,{v:.5});schaedel(0,-14,1);br(-4,-24,-18,-38,3,KN,.7,1,RU);br(-12,-32,-22,-30,2,KN,.7,2);br(4,-24,10,-32,3,KN,.6,3,{zack:3})}],
 knochen:[340,700,70,20,function(){[[-20,-3,4,-9],[-4,-2,20,-5],[-12,-10,10,-1]].forEach(function(p,i){br(p[0],p[1],p[2],p[3],4,KN,.7,i,RU);[[p[0],p[1]],[p[2],p[3]]].forEach(function(q){kl(q[0],q[1],3,3,KN,{v:.76,rau:0})})})}],
 pilze:[1850,1230,50,18,function(){[[-10,6],[0,9],[9,5]].forEach(function(p,i){ka(p[0]-1,-p[1],3,p[1],KN[5]);kl(p[0],-p[1]-1,6,4,C.rot,{v:.6,rau:0,unten:-p[1]+1});pu(p[0]-2,-p[1]-2,KN[6]);pu(p[0]+2,-p[1]-3,KN[6])})}],
 eimer:[380,1130,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)pu(x,-y,T(y%14<3?EI:HO,.6-x*.02,x+20,y));kl(0,-20,10,3,E.blut,{v:.7,rau:0});for(var a=0;a<3.1;a+=.08)pu(-cos(a)*11,-20-sin(a)*8,EI[5])}],
 schlinge:[1606,716,60,40,function(){br(-16,2,-10,-34,4,HO,.6,1,RU);for(var a=0;a<TAU;a+=.07)pu(6+cos(a)*11,-14+sin(a)*11,C.seil[4]);se(-10,-33,6,-25,2,2)}],
 stiefelrest:[1716,1276,50,26,function(){stiefel(0,0,1);kl(18,-1,5,2,FA.pfad,{v:.4})},1],
 kette:[560,1180,70,14,function(){for(var i=0;i<10;i++)for(var a=0;a<TAU;a+=.5)pu(-24+i*5+cos(a)*3.2,-4+sin(i)*3+sin(a)*2.2,EI[a>3?6:3]);br(24,-4,36,-2,5,LE,.6,1,{zack:5})}],
 federn:[1420,480,50,14,function(){[[-14,-3,.3],[0,-6,-.4],[12,-2,.8]].forEach(function(p,i){br(p[0],p[1],p[0]+cos(p[2])*13,p[1]+sin(p[2])*6,4,i===1?E.fuchs:E.weiss,.66,i,{spitz:4})})}],
 zaehne:[930,1296,50,12,function(){se(-18,-6,18,-6,6,2);for(var i=0;i<6;i++)ka(-14+i*5,-4+round(sin((i+.5)/6*3.1)*4),2,5,KN[5+(i&1)])}],
 vogelhaus:[312,440,50,90,function(){br(0,2,0,-56,5,HO,.5,1,RU);for(var i=0;i<3;i++)br(-9+i*9,-56,-9+i*9,-80,10,HO,.6-i*.06,i);kl(0,-70,4,4,DK,{v:.2,rau:0});H.dach(0,-90,36,12,HF.dach,4,{oben:12,lage:6});ta(0,-54,58,12,Z1('zeuge'),B2(3))},1],
 speere:[1318,388,70,80,function(){br(-26,2,-26,-48,6,HO,.5,1);br(26,2,26,-48,6,HO,.44,2);br(-30,-40,30,-41,6,HO,.6,3);speer(-14,0,-12,-66);speer(2,0,1,-58);br(14,0,13,-40,3,HO,.66,4,{zack:4})},1]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: umgefallene Stämme, Steine und Farn am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[60,330,640,1360,1660,1980].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(320,130,160,110,function(){if(i%3===0){br(-140,-6,80,-26,38,E.eiche,.34,i,RU);kl(82,-26,14,19,HO,{v:.5,rau:.05});for(var a=0;a<TAU;a+=.16)du(82+cos(a)*7,-26+sin(a)*10,.8);if(GN)for(a=0;a<14;a++)kl(-120+a*13,-34-a*1.4+hs(a,1,i)*5,11,6,E.moos,{k:a,v:.44,rau:.5})}else fels(-10,-14,44+hs(i,S.s,71)*14,34,i+40+S.s,.36,C.stein);
  for(var j=0;j<34;j++)for(var a=0,h=16+hs(i,j,3)*30,w=zf(i,j,4)*1.3;a<h;a++){var X=-146+j*8.8+w*a+w*a*a/h*.4,Y=4-a+a*a/h*.3*abs(w);pu(X,Y,FA.gras[min(5,a/h*4.6|0)]);if(a%3===0&&!TR){pu(X-2,Y+1,FA.gras[min(4,1+a/h*3|0)]);pu(X+2,Y+1,FA.gras[min(3,a/h*3|0)])}}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: drei Waren, jede mit eigenem Umriss, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
// Fleisch: Räuchergestell über Glut
function fleisch(g,f){haufenbild(g,function(){var i;for(i=0;i<9;i++){var a=i/9*TAU;kl(cos(a)*22,-2+sin(a)*5,5,3.6,C.stein,{k:i,v:.48})}kl(0,-3,17,4,f?E.glut:E.rauch,{v:f?.62:.24,rau:.3});
 br(-44,4,-34,-66,6,HO,.54,1,RU);br(44,4,34,-66,6,HO,.44,2,RU);br(-42,-60,42,-61,6,HO,.62,3,RU);br(-40,-34,40,-35,5,HO,.54,4,RU);
 if(f===2){keule(-26,-52,1.9,1);streifen(-11,-58,26,2);keule(3,-52,2,3);streifen(17,-58,28,4);keule(28,-52,1.7,5);streifen(-32,-32,18,6);rippenklein(-17);streifen(-2,-32,20,7);streifen(8,-32,17,8);wurst(24,-26,3,2);kl(-42,1,8,6,E.fleisch,{v:.6,rau:.08});kl(43,2,8,5,E.fleisch,{v:.56,rau:.08,k:4})}
 else if(f===1){keule(-24,-52,1.9,1);streifen(-9,-58,24,2);haken(8,-57);haken(26,-57);streifen(-30,-32,17,6);streifen(6,-32,18,8)}
 else{haken(-24,-57);haken(-4,-57);haken(18,-57);br(6,3,20,0,3,KN,.7,1,RU);kl(21,0,2.4,2.4,KN,{v:.8,rau:0})}
 function rippenklein(x){for(var j=0;j<20;j++)for(var i=-6;i<7;i++)pu(x+i,-32+j,j%5<2&&abs(i)>0?KN[4]:T(E.fleisch,.5-i*.03,i+30,j))}})}
// Häute: gefaltet auf Bohlen, verschnürt; daneben eine Rolle
function lage(x,y,w,r,k){for(var j=0;j<9;j++)for(var i=-w;i<=w;i++){var q=(j-4)/4.4;if(abs(i)>w-4+sqrt(1-q*q)*4+(rau(i/6+40,k,k)-.5)*2)continue;var v=.74-j*.05-i/w*.1+ro(i/17,j/6,k)*.24-(j===4&&i<w-5?.2:0)-(j>7?.14:0);pu(x+i,y-9+j+pow(abs(i)/w,5)*4,T(r,v-(k&1)*.13,i+90,j+k*9))}}
function rolle(x,y,l,r,k){br(x,y-7,x+l,y-7,14,r,.54,k,RU);kl(x,y-7,5,7,r,{v:.72,rau:0});for(var a=0;a<9;a+=.2)du(x+cos(a)*a*.45,y-7+sin(a)*a*.66,.7);ka(x+l*.4,y-14,3,14,C.seil[4]);ka(x+l*.4+3,y-14,1,14,C.seil[1])}
function haeute(g,f){haufenbild(g,function(){br(-46,1,46,1,6,HO,.5,1,{zack:3});br(-34,5,-22,5,5,HO,.4,2);br(22,5,34,5,5,HO,.4,3);var i,n=[0,3,6][f],R=[E.haut,E.speck,E.haut,E.speck,E.haut,E.speck];for(i=0;i<n;i++)lage(zf(i,2,3)*9,-2-i*8,41-hs(i,3,3)*6,R[i],i+2);
 // die oberste hängt vorn herunter, mit allen vier Beinen
 if(n)fell(f>1?-4:-10,f>1?-41:-16,f>1?62:50,f>1?50:34,LE,7,{haut:1});if(f===2){rolle(22,8,24,E.speck,6);se(-40,-44,-26,-60,2,3)}else if(f===1)rolle(18,8,26,E.haut,6);else{se(-30,-2,10,-3,3,3);for(i=0;i<5;i++)ka(14+i*4,-3-(i&1),3,2,E.haut[4])}})}
// Felle: über den Bock gehängt, vier Farben; leer bleibt der Bock mit ein paar Haaren
function felle(g,f){haufenbild(g,function(){var i;br(-40,5,-34,-52,6,HO,.5,1,RU);br(-28,5,-34,-52,6,HO,.44,2,RU);br(40,5,34,-52,6,HO,.42,3,RU);br(28,5,34,-52,6,HO,.4,4,RU);br(-46,-52,46,-53,7,HO,.62,5,RU);
 function drueber(x,w,l,r,k){for(var j=0;j<l;j++){var b=w*(1-.1*sin(j/l*3)+(j>l-13?.16:0));for(var i=-b;i<=b;i++){var e=b-abs(i);if(j>l-3-hs(i>>2,k,1)*9||j>l-12&&abs(i)<b*.36)continue;pu(x+i,-60+j,T(r,(j<7?.74:.58)-i/b*.16-j/l*.12+ro(i/1.8,j/6,k)*.5-(e<2?.14:0),i+90,j+k*7))}}}
 if(f===2){drueber(-27,15,50,E.grauf,1);drueber(28,15,52,E.weiss,2);drueber(9,15,48,E.braun,3);drueber(-9,14,55,E.fuchs,4);for(i=0;i<5;i++)kl(-34+i*17,1-(i&1)*3,13,7,[E.braun,E.fuchs,E.grauf,E.braun,E.weiss][i],{v:.56,rau:.3,k:i});se(-40,-3,40,-3,3,3)}
 else if(f===1){drueber(-20,15,50,E.grauf,1);drueber(12,14,52,E.fuchs,4);kl(30,2,11,5,E.braun,{v:.56,rau:.3})}
 else for(i=0;i<9;i++)ka(-20+i*5,2-(i%3),3,1,[E.braun,E.fuchs,E.weiss][i%3][5])})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Rauch: Ballen steigen und lösen sich in Punkte auf
 function rauch(x,y,br,ho,k,n){teil(x,y,br,ho,br>>1,ho-6,n,5,0,false,function(i){for(var j=0;j<6;j++){var q=((j+i/n)/6),r=5+q*br*.22,cx=sin(q*5+k)*br*.11+q*br*.14,cy=-q*(ho-r-14);for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var d=(X*X+Y*Y)/(r*r);if(d<1+(rau((X+cx)/4+40,(Y+cy)/4+40,k+j)-.5)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,k)>q*q*1.05)pu(cx+X,cy+Y,T(E.rauch,.66-X/r*.16-Y/r*.24-q*.1,X+40,Y+40))}}})}
 rauch(D[4].x,D[4].y-250,84,116,3,8);rauch(D[2].x+110,D[2].y-298,56,72,8,8);
 // ein Fell an der Leine schwingt
 teil(D[5].x-134,D[5].y-110,84,116,42,4,8,5,.6,false,function(i){fell(0,43,64,84,E.braun,9,{zug:sin(i/8*TAU)*.11})},1);
 // Hochsitz knarrt: ein loses Brett und die Strickleiter pendeln
 teil(D[0].x-62,D[0].y-180,40,112,20,3,8,5,1.8,false,function(i){var w=sin(i/8*TAU)*9;for(var j=0;j<100;j++){var m=w*j*j/1e4;ka(-7+m,j,2,1,C.seil[(j>>1)%4<2?4:2]);ka(7+m,j,2,1,C.seil[(j>>1)%4<2?4:2]);if(j%17===12&&j!==46&&j<90)ka(-8+m,j,18,3,HO[6])}},1);
 return L}

G.AT3BETRIEBPLATZ.melde({id:'hunter',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[S['fn']];BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);waldrand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,d.v,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'meat',x:800,y:984,r:34,male:function(g,f,h){an(h||H);fleisch(g,f)}},{w:'hides',x:752,y:1096,r:34,male:function(g,f,h){an(h||H);haeute(g,f)}},{w:'furs',x:930,y:1032,r:34,male:function(g,f,h){an(h||H);felle(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,ti=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16],r=b.zeit==='abend'?[1,.3,.1]:[1,.36,.06];return k?{quellen:[{x:792,y:310,r:210,farbe:f,kraft:k},{x:1428,y:340,r:240,farbe:r,kraft:k},{x:ti.x+63,y:ti.y-90,r:300,farbe:f,kraft:k},{x:800,y:980,r:130,farbe:r,kraft:k*(b.fuell&&b.fuell.meat?.7:0)}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
