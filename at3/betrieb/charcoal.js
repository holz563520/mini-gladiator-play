// WAS DIE DATEI TUT: Kampfbild „Charcoal Mound“ (RZ21, RAUBZUG_FAHRPLAN.md): Ein Hügel, der raucht und nichts zugibt. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Wald und Bäume aus hunter.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Waldrand und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben), darauf eine Baumreihe und Rauchschwaden. Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: Wäscheleine, Rindenhütte, Rauchtafel, der große Meiler, Urnenregal, der offene Meiler mit Glut, ein Meiler im Bau; Fuß des Waldrands bei fuss(x), also hinter der Kampffläche
//  Arbeitsweg: offener Meiler → schwarzer Kohlenpfad quer über den Platz → Vordach → Säcke und Aschebottiche → Karren
//  Boden: Brandkreise alter Meiler (KR) mit Aschesaum, Ruß, Aschflocken, nasse Soden; meiler() malt alle drei Hügel
//  Drei Fassungen: grün (Tannen, Eichen, verkohlte Stämme), trocken (Schirmakazien, Goldgras), kalt (Tannen, Reif; bei Schnee ist um alles Heiße geschmolzen).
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
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),glut:F('2a0f0a 5c1a0e 96300f d25a18 f49a34 ffd46a fff0b4'),rauch:F('5d5a58 77736f 918d88 aca8a2 c6c2bb dcd8d0'),
 kohle:F('09090c 121217 1c1d23 292b33 3b3f4a 565d6a 818b9a'),russ:F('100d0c 191513 231d1a 2f2723 3d332d 4d413a 5f5249'),asche:F('4e4a47 67625e 827d78 9d9892 b7b2ab cfcac2 e4e0d8'),
 erde:F('140f0d 201814 2e221b 3e2e24 503c2f 644c3b 7a5f4a 92745b'),leinen:F('2b241c 433829 5e4f3a 7a694e 958263 af9c7b c8b797'),urne:F('3a1a10 5a2a18 7c3e24 9c5533 b87048 d09068'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),birke:F('4a463f 6f6a60 938d81 b2ac9f cbc6b9 dedacd ebe8dd f5f3ea'),grau:F('100d0c 1c1816 2a2522 3a332e 4c433c 60554c 786b5f 92836f'),
 laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),laubC:F('2e160b 4a2410 693516 88491d a65f27 bf7833 d29246 e0ab5e ecc47c'),
 birkenlaub:F('33300d 4a4415 655c1d 837627 a19034 baa845 cdbc59 dccd77 eadf98'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
var FASS={
 gruen:{grund:F('241a14 32241b 413024 513d2e 624b39 745b46 876c54 9b7f65'),pfad:F('17120f 211a16 2c231e 382e27 463a32 55483e 665a4e 7a6d5f'),gras:F('1d2c14 293e1a 375222 48682c 5a7d37 709245 8aa857'),nadel:F('2a1a10 3a2516 4b311d 5d3f27 704e33 846041'),blatt:[E.laubB,E.birkenlaub,E.laubC],n:3600,fern:['6d8797','536d7c','43545c'],
  tief:['5f7466 6c8171 7b907e 8b9f8d','38533f 45644a 547656 658863','1c3024 263f2e 304f38 3c603f'],innen:F('0b1210 121b17 1b2822 26372e 354a3d 4a6152'),baum:['tanne','tanne','tanne','eiche','eiche','birke','kahl']},
 trocken:{grund:F('3f2b1b 543b26 6a4c32 805f40 957250 a98662 bc9a75 cfaf8a'),pfad:F('241a14 32251c 403025 503d30 624c3c 745c4a 876e5a 9b826c'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),nadel:F('4a3218 5e421f 73532a 886637 9c7946 b08d58'),blatt:[E.birkenlaub,E.laubC],n:1800,fern:['c9a078','a97d59','84604a'],
  tief:['b59a63 c2a970 cfb97f dcca92','94803f a4904c b4a05a c4b16c','6b6530 7b743a 8b8446 9c9553'],innen:F('4a3a1c 604c25 776030 8f763e a78d50 bfa566'),baum:['akazie','akazie','akazie','akazie','busch','kahl']},
 kalt:{grund:F('221c1a 302826 403634 514644 635755 766a67 8b7f7b a19590'),pfad:F('15120f 1f1b19 2b2624 383230 47403d 57504c 6a635e 807974'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),nadel:F('201811 2f241a 403226 524234 655444 786757'),blatt:[E.laubC,E.birkenlaub],n:1500,fern:['a3b2c4','8595a9','64748a'],
  tief:['8299a3 90a8b0 a1b8bf b6cad0','4c6a6e 5a7a7d 6a8b8c 7d9d9d','1f3a38 294947 345a56 436c67'],innen:F('0c1618 142325 1d3134 294145 3a565a 54737a'),baum:['tanne','tanne','tanne','tanne','tanne','kahl','kahl']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'klein',x:w===4?j(530,8):j(436,14),y:j(596,8),r:54,mb:340,mh:260},
  {typ:'vordach',x:j(536,3),y:w===3?j(992,3):j(1010,4),r:42,mb:272,mh:240},
  {typ:'fass',x:j(1240,8),y:j(530,6),r:36,mb:280,mh:240},
  {typ:'wache',x:j(890,12),y:j(552,8),r:30,mb:260,mh:240},
  {typ:'stoss',x:j(332,10),y:j(930,8),r:46,mb:280,mh:220},
  {typ:'stumpf',x:j(1716,24),y:j(930,10),r:36,mb:260,mh:220,axt:1},
  {typ:'wanne',x:j(1800,8),y:j(1090,12),r:36,mb:280,mh:220}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben am Waldrand und außerhalb der Kampffläche
 var D=[{typ:'leine',x:150,y:374,mb:360,mh:260},{typ:'huette',x:436,y:374,mb:380,mh:430},{typ:'tafel',x:690,y:372,mb:280,mh:330},{typ:'meiler',x:1010,y:380,mb:560,mh:420},{typ:'urnen',x:1322,y:372,mb:260,mh:260},{typ:'offen',x:1620,y:384,mb:560,mh:400},{typ:'bau',x:1950,y:376,mb:340,mh:360}],AR=(FASS[b.fassung]||FASS.gruen).baum;
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?700:640)+z()*50,n=0;y<(w===3?1180:1370);y+=105+z()*50,n++){var t=z(),art=n%2?(t<.7?'stumpf':'fels'):AR[(n*3+i*5+(t*3|0))%AR.length];D.push({typ:n%2?art:'baum',art:art,v:(n/2+i+(t*2|0)|0)%3,x:round(n%2?(i?1930+z()*110:40+z()*110):i?2030+z()*60:z()*60-10),y:round(y),mb:400,mh:560})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 // Brandkreise [x, y, rx, ry, alt]: heiße Füße der Meiler und kalte Stellen von früher
 var KR=[[1010,392,262,46,0],[1600,410,262,62,0],[L[0].x,L[0].y,132,56,0],[1160,968,156,70,1],[600,792,96,38,1],[1530,1220,170,62,1],[1690,1260,96,40,1],[1610,770,104,38,1],[270,1220,128,46,1]];
 return S={k:k,s:s,R:R,w:w,L:L,D:D,KR:KR,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 344+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// Kohlenpfad: vom offenen Meiler quer über den Platz zum Vordach und zum Karren
function wegpunkt(t){var a=[1560,410],b=[1260,640],c=[800,640],d=[730,1090],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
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
function lichtung(x){var u=(x-1010)/250;return exp(-u*u)}      // hinter dem großen Meiler öffnet sich der Wald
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

// Rauchfahnen vor den Bäumen: Ballen mit Licht und Schatten, nach oben größer und dünner; dazu Dunst zwischen den Stämmen
function schwaden(g){var W=B0>>1,N=190,c=H.leinwand(W,N),k=c.getContext('2d'),I=k.createImageData(W,N),d=new Uint32Array(I.data.buffer),x,y;
 function setz(x,y,l,a){if(x<0||y<0||x>=W||y>=N)return;d[y*W+x]=(E.rauch[max(0,min(5,l*6|0))]&0xffffff|(min(.8,a)*255<<24))>>>0}
 for(y=60;y<N;y++)for(x=0;x<W;x++){var a=(1-abs(y-138)/52)*rau(x/70,y/13,S.s+90)*1.1-.3;if(a>0)setz(x,y,.3+rau(x/12,y/8,3)*.4,floor(a*9+hs(x,y,2)*.8)/9*.7)}
 [[505,92,1],[812,104,.8],[218,48,.5]].forEach(function(q,n){for(var i=11;i>=0;i--){var t=i/11,r=(8+t*34)*(.5+q[2]*.5),cx=q[0]+t*t*70+sin(i*1.9+n+S.s)*r*.42,cy=q[1]-t*q[1]*1.05-t*6;for(var y=-ceil(r*1.2);y<r*1.2;y++)for(var x=-ceil(r*1.2);x<r*1.2;x++){var u=x/r,v=y/r*1.15,e=u*u+v*v-ro((x+cx)/7,(y+cy)/6,i+n*20)*.9;if(e>1||e>.7&&hs(x+99,y+99,i)<(e-.7)*3)continue;setz(cx+x|0,cy+y|0,.56-u*.2-v*.26+ro((x+cx)/9,(y+cy)/7,5)*.4,.8*(1-t*.62))}}});
 k.putImageData(I,0,0);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,B0,N*2)}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,W=[],kalt=KT,tr=TR;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++)W.push(wegpunkt(i/30));W.push([860,1150],[1040,1190]);
 var vd=S.L[1],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var pf=34+rau(x/70,y/60,s+1)*40-d;pf=max(pf,104-hypot((x-vd.x-50)*.56,(y-vd.y-70)*1.05),78-hypot((x-440)*.4,(y-392)*1.5),46-hypot((x-690)*.4,(y-396)*1.5),50-hypot((x-1322)*.5,(y-392)*1.5));if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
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
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grund,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76,kr=z[7]+fr*30+(z[6]-.5)*46;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<22+a1*22?E.russ:E.wasser;v=.3+(na<16?.1:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.asche;v=.6}}
   else if(kr>0){m=4;r=E.russ;v=.44+l1*.26+l2*.42+(a3-.5)*.14;if(kr<4+a2*13&&a1+a3>.8){r=E.asche;v=.34+a3*.2+l2*.5+l1*.2}else if(z[6]+fr*.5>.74){r=E.asche;v=.3+l2*.5+l3*.2}}
   else if(z[0]+fr*46+(z[6]-.5)*26>0){m=1;r=FA.pfad;v=.46+l1*.24+l2*.4+(a3-.5)*.1}
   else if(z[2]+fr*.3>.75){m=3;r=kalt?FA.gras:E.moos;v=.46+l1*.4+l2*.34+(a3-.5)*.16}
   else if(z[1]+fr*.3>.74){m=2;r=FA.gras;v=.44+l3*.4+l2*.2+(a1-.5)*.2}
   else{if(z[3]+fr*.2>.66)r=FA.nadel;v=.47+l1*.34+l2*.44+l3*.16+(a3-.5)*.1}
   if(schnee&&m!==5&&z[7]+fr*50+(a2-.5)*20+(z[6]-.5)*50<-26&&z[6]+fr*.24>(m===1?.66:.46)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(kalt&&!schnee&&m!==5&&m!==1&&m!==4&&z[6]+fr*.3>.7){r=E.schnee;v=.2+l2*.4+l1*.3;if(hs(x>>1,y>>1,9)<.45){r=FA.gras;v=.7}}      // Reif in den Senken
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6||n===3)v-=.12;else if(m===2||m===6||m===3)v+=.1;else if(m===1||m===4)v-=.08}}
   if(m<4&&z[7]>-52)v-=.17*(1+z[7]/52);                                                                               // Ruß rings um die Kreise
   var df=y-F0[x];if(df<34)v-=.24*(1-df/34);v+=z[4]-(m<2&&z[6]>.5?(z[6]-.5)*1.1:0);var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
// Blatt aus wenigen Punkten: helle Rippe oben links, Schatten darunter
var BL=['110,111,010','011,110','1110,0111','010,111,110','11,11','1100,1111,0110'].map(function(s){return s.split(',')});
function blatt(x,y,r,k,v,g){var D=BL[k%6],m=hs(k,3,8)<.5,n=D[0].length*g,h=D.length*g-(g>1?1:0);for(var e=1;e>=0;e--)for(var a=0;a<h;a++)for(var c=0;c<n;c++)if(D[a/g|0][m?D[0].length-1-(c/g|0):c/g|0]==='1')e?ton(x+c+1,y+a+1,.7):P(x+c,y+a,T(r,v+(a===0?.14:a===(h>>1)?.08:-.04),x+c,y+a))}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// Fußabdruck: weiter Schritt = Eile
function sohle(x,y,dx,dy,f,barf){function ab(p,q,rx,ry){var X=x+dx*p-dy*q,Y=y+(dy*p+dx*q)*.86,e=abs(dx);oval(X,Y,rx*e+ry*(1-e),(ry*e+rx*(1-e))*.86,function(a,c,u,v){ton(a,c,v<-.3?f-.08:f)})}ab(3,0,6,3.8);ab(-6,0,3.2,3);if(barf)for(var i=-2;i<3;i++)ab(11-abs(i),i*2,1.5,1.2)}
function gang(p,weit,f,barf){var l=0,i,X=null,Y,n=0;for(i=1;i<p.length;i++)l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);kurve(p,function(x,y){if(X==null){X=x;Y=y;return}var dx=x-X,dy=y-Y,d=hypot(dx,dy);if(d<weit)return;dx/=d;dy/=d;X=x;Y=y;var s=n++&1?1:-1,cx=x-dy*8*s,cy=y+dx*7*s,m=mat(cx,cy);if(m>4&&m!==6)return;sohle(cx,cy,dx,dy,f,barf)},l|0)}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,s=S.s,schnee=b.schnee,a;
 for(i=0;i<9000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.2);ton(x+1,y+1,.78)}else{ton(x,y,.76);ton(x+1,y,.82)}}
 for(i=0;i<200;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.6,C.stein,i)}
 for(i=0;i<260;i++){x=z()*B0;y=356+z()*1080;if(mat(x,y)>3)continue;a=z()*TAU;var l=6+z()*14;for(j=0;j<l;j++){P(x+cos(a)*j,y+sin(a)*j*.6,E.eiche[2+(j&3?1:3)]);ton(x+cos(a)*j+1,y+sin(a)*j*.6+1,.7)}}
 // Brandkreise: strahlenförmige Rechenspuren, verkohlte Enden am Rand, in den alten wächst wieder etwas
 S.KR.forEach(function(q,n){for(i=0;i<70;i++){a=hs(i,n,s+20)*TAU;var r0=.3+hs(i,n,21)*.3,r1=r0+.12+hs(i,n,22)*.2,f=i&1?.7:1.2;for(var r=r0;r<r1;r+=.006){x=q[0]+cos(a)*q[2]*r;y=q[1]+sin(a)*q[3]*r;if(mat(x,y)===4)ton(x,y,f)}}
  for(i=0;i<26;i++){a=hs(i,n,23)*TAU;x=q[0]+cos(a)*q[2]*(.82+hs(i,n,24)*.2);y=q[1]+sin(a)*q[3]*(.82+hs(i,n,24)*.2);if(mat(x,y)>4||mat(x,y)===9)continue;stumpen(x,y,a+zf(i,n,25),5+hs(i,n,26)*9,i)}
  if(q[4]&&!schnee)for(i=0;i<9;i++){x=q[0]+zf(i,n,27)*q[2]*1.3;y=q[1]+zf(i,n,28)*q[3]*1.1;if(mat(x,y)===4)for(j=-1;j<2;j++)for(a=0;a<6;a++)P(x+j*a*.5,y-a,FA.gras[3+(a>>1)])}});
 // Pfad: Fahrrille der Schubkarre, sie eiert; Kohlebrocken, die unterwegs heruntergefallen sind
 for(i=0;i<1500;i++){p=wegpunkt(i/1500);x=p[0]+sin(i/42)*7;y=p[1]+sin(i/42)*4;m=mat(x,y);if(m>4||rau(i/60,1,s+3)<.25)continue;for(j=-2;j<=2;j++)ton(x+(i>900?j:0),y+(i>900?0:j),j<0?.62:j<2?.74:1.16)}
 for(i=0;i<170;i++){p=wegpunkt(z());x=p[0]+zf(i,1,s)*90;y=p[1]+zf(i,2,s)*46;if(mat(x,y)<5)kiesel(x,y,1.5+z()*3.2,E.kohle,i)}
 // Der Schläfer: heller Abdruck im Ruß. Daneben Schritte, die mit jedem Schritt weiter werden
 schlaefer(1160,966);
 gang([[690,404],[760,470],[840,600],[1010,640],[1100,540],[1180,470],[1300,430],[1440,424]],25,.7);gang([[1290,960],[1400,900],[1480,820],[1660,850],[1850,980],[2070,1010]],30,.68,1);gang([[1500,440],[1400,520],[1330,700],[1100,800],[900,900],[760,1040]],62,.6,1);
 // Aschflocken: in Wehen, auf Ruß dichter
 for(i=0;i<15000;i++){x=z()*B0;y=352+z()*1086;m=mat(x,y);if(m===9||m>4)continue;if(z()>(m===4?.75:.16)+(rau(x/80,y/50,s+96)-.5)*1.1)continue;var c=E.asche[2+(z()*(m===4?3:4)|0)];P(x,y,c);if(i%3===0)P(x+1,y,c);if(i%9===0){P(x,y+1,c);P(x+1,y+1,E.asche[1])}}
 for(i=0;i<FA.n*(schnee?.45:1);i++){x=z()*B0;y=352+z()*1086;m=mat(x,y);if(m===9||m>3||m===1&&i%6)continue;var mi=hypot((x-1040)/900,(y-800)/480);if(z()>.1+mi*.9+(rau(x/70,y/44,s+97)-.5)*1.1)continue;blatt(x,y,FA.blatt[(z()*FA.blatt.length)|0],i,.42+z()*.3,i%3===0?2:1)}
 // Nasse Soden, frisch gestochen: liegen als Ziegel in Reihen bereit
 [[232,430],[262,452],[212,458],[1846,470],[1880,490],[1836,500]].forEach(function(q,n){if(mat(q[0],q[1])>4)return;sode(q[0],q[1],n)});
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>0||i%50))continue;var n=3+z()*3|0,h=(TR?8:5)+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 // Farn oder Trockengras am Waldfuß, wo es nicht zu heiß ist
 for(i=0;i<120;i++){x=z()*B0;if(x>290&&x<580||x>770&&x<1250||x>1370&&x<1870)continue;y=fuss(x)+4+z()*16;h=12+z()*16;for(j=0;j<7;j++){var w=(j-3)*.34;for(a=0;a<h;a++){var X=x+w*a+w*a*a/h*.5,Yy=y-a*(1-abs(w)*.35)+a*a/h*abs(w)*.5;P(X,Yy,FA.gras[min(6,1+(a/h*4|0)+(j&1))]);if(a%3===0&&!TR){P(X-2,Yy+1,FA.gras[2+(j&1)]);P(X+2,Yy+1,FA.gras[1+(j&1)])}}}}}
function stumpen(x,y,a,l,k){for(var i=0;i<l;i++)for(var j=-1.5;j<=1.5;j+=.7){var X=x+cos(a)*i-sin(a)*j,Y=y+sin(a)*i*.6+cos(a)*j;P(X,Y,T(i>l-3?E.eiche:E.kohle,.55-j*.2+zf(i,k,3)*.3,X,Y));if(j>1)ton(X+1,Y+1,.6)}}
function sode(x,y,k){for(var j=0;j<15;j++)for(var i=0;i<27;i++){var X=x+i+(j<10?(10-j)*.3:0),Y=y-15+j;if((i<2||i>24)&&hs(i,j,k)<.5)continue;P(X,Y,j<9?T(FA.gras,.55-j*.02+zf(i,j,k+4)*.5,X,Y):T(E.erde,.4-(j-9)*.05+zf(i,j,k)*.3,X,Y))}for(i=2;i<29;i++){ton(x+i,y,.6);ton(x+i+1,y+1,.75)}}
function schlaefer(cx,cy){var K=[[-60,0,11,10],[-28,0,21,13],[-2,0,16,12]],A=[[-50,0,-36,0],[-40,-9,-20,-21],[-20,-21,4,-20],[-40,9,-56,21],[-56,21,-68,13],[8,-5,38,-9],[38,-9,68,-5],[8,5,34,15],[34,15,60,12]];
 function drin(x,y){var d=0;K.forEach(function(q){d=max(d,1.25-hypot((x-q[0])/q[2],(y-q[1])/q[3]))});A.forEach(function(g,n){var c=g[2]-g[0],e=g[3]-g[1],u=((x-g[0])*c+(y-g[1])*e)/(c*c+e*e);u=u<0?0:u>1?1:u;d=max(d,1.25-hypot(x-g[0]-c*u,y-g[1]-e*u)/(n<5?5:6.6))});return d-.25}
 for(var y=-46;y<=44;y++)for(var x=-84;x<=84;x++){if(mat(cx+x,cy+y)!==4)continue;var d=drin(x,y)+(rau((x+99)/5,(y+99)/4,8)-.5)*.34;if(d>.1)P(cx+x,cy+y,T(E.asche,.5+ro(x/9,y/6,5)*.7+min(.2,d*.2),cx+x,cy+y));else if(d>-.12)P(cx+x,cy+y,T(E.russ,.12,cx+x,cy+y))}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(C.stein,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
function stiefel(x,y,o){ka(x-6,y-20,10,16,LE[4]);ka(x-6,y-20,3,16,LE[5]);ka(x-6,y-6,18,7,LE[3]);ka(x-6,y+1,18,1,LE[0]);ka(x-6,y-20,10,2,LE[6]);if(o){ka(x-1,y-22,5,5,0);ka(x+2,y-17,3,3,0)}}
function kohle(x,y,r,k,v){if(r<3)kl(x,y,r,r*.8,E.kohle,{k:k,v:.56});else fels(x,y,r,r*.86,k,v||.56,E.kohle)}
// Der Meiler: unten Kragen aus Soden, oben Löschedecke mit Rechenspuren, Luftlöcher, Kopfloch. o.auf = aufgebrochen: innen stehen verkohlte Scheite in der Glut; o.schnee
function meiler(w,h,k,o){o=o||{};var x,y,i,mw=o.auf?w*.5:0,mx=o.auf?-w*.12:0;
 function rand(x){var t=abs(x)/w;return h*pow(max(0,1-pow(t,2.3)),.62)}
 for(x=-w;x<=w;x++){var t=x/w,ho=rand(x)+(rau(x/9+90,2,k)-.5)*7;for(y=-ceil(ho);y<5-abs(t)*3;y++){var n=-y/h,q=-y/(ho+1),v=.5-t*.27+(q-.45)*.22-(t>.75?.1:0),r,yy=-y+t*t*h*.13;
   if(o.auf){var e=mw*(1.04-n*.55)+(rau(y/13+60,x>mx?1:2,k+3)-.5)*24,d=abs(x-mx)-e,ob=h*.8+(rau(x/12+60,3,k+4)-.5)*14-pow((x-mx)/mw,2)*h*.2;if(d<0&&-y<ob){scheit(x,y,x-mx,-d,ob+y,k);continue}if(d<7&&-y<ob+7){pu(x,y,T(E.glut,.5-max(d,0)*.05-(-y>ob?.2:0)+zf(x>>1,y>>1,k)*.3,x+300,y+300));continue}if(d<16&&-y<ob+14)v-=.2}
   if(n<.36+(rau(x/26+90,5,k+1)-.5)*.16){var wo=yy+ro(x/16,y/20,k+5)*7,re=floor(wo/16),sp=t*(1+t*t*.35)*w/38+re*.43+hs(re,1,k)*.4+90,c=floor(sp),f=sp-c,g=wo-re*16,gr=hs(c,re,k+6),ha=g-hs(x,re,k)*6;v+=(gr-.5)*.16+ro(x/3,y/5,k)*.34;if(gr<.8&&ha>1.5||ha>8){r=FA.gras;v+=ha>10?.1:-.03;v+=zf(x>>1,y>>2,k)*.2}else{r=E.erde;v-=.08}if((f<.05||f>.96)&&ro(x/9,y/9,k)>-.2||g<1.2)v-=.17}
   else{r=E.erde;v+=-.12+ro(x/9,y/7,k+7)*.4+ro(x/3,y/3,k+8)*.26;var st=sin((t*3.2+zf(floor(n*4),1,k))*22+rau(y/30+50,1,k)*2);if(st>.82)v-=.13;else if(st<-.86)v+=.07;var as=rau(x/30+90,y/16+90,k+9);if(as+zf(x>>1,y>>1,k)*.22>.74){r=E.asche;v-=.26}else if(as<.3){r=E.russ;v-=.04}}
   if(y>-9)v-=(9+y)*.018;pu(x,y,T(r,v,x+400,y+600))}}
 // Luftlöcher mit hellem Rußrand, aus manchen schaut Glut
 for(i=0;i<(o.loecher||9);i++){x=((i+.5)/(o.loecher||9)-.5)*w*1.62;if(o.auf&&abs(x-mx)<mw+14)continue;y=-rand(x)*(.42+(i%3)*.16)-4;for(var Y=-6;Y<=6;Y++)for(var X=-8;X<=8;X++){var d2=X*X/64+Y*Y/36;if(d2<.32)pu(x+X,y+Y,i%2?T(E.glut,.5-d2+zf(X,Y,i)*.3,X+50,Y+50):DK[1]);else if(d2<1&&Y<3)pu(x+X,y+Y,T(E.asche,.72-d2*.4+(Y<0?.1:-.1),X+50,Y+50))}for(var l=0;l<16;l++)if(hs(l,i,k)>l/18)for(X=-3+l*.1;X<4-l*.1;X++)if(hs(X+9>>1,l>>1,i)<.62-l*.02)pu(x+X,y-7-l,E.asche[3-(l>>3)])}}
// Punkt im Inneren: stehende Scheite, verkohlt, unten heiß; in den Fugen Glut
function scheit(x,y,u,tief,oben,k){var a=(u+400+ro(y/40,2,k)*7)/23,c=floor(a),e=abs(a-c-.5)*2,kopf=oben-6-hs(c,1,k)*22,g=max(0,min(1,1.02+y/150-abs(u)/260+ro(x/34,y/30,k)*.9)),X=x+99,Y=y+400;
 if(kopf<0){pu(x,y,T(E.glut,.04+(kopf>-5?.22:0)+zf(x>>1,y>>1,2)*.16,X,Y));return}if(e>.86-g*.1){pu(x,y,T(E.glut,.16+g*.74+ro(x/4,y/8,k)*.3,X,Y));return}
 var v=.74-e*.42-(a-c-.5)*.3+ro(x/2,y/18,k+c)*.6-(kopf<4?-.24:0),q=abs(sin((y+hs(c,3,k)*40)/9+ro(x/6,y/9,c)*5));if(g>.25&&q<.06+g*.12&&ro(x/9,y/9,c+k)>-.12)pu(x,y,T(E.glut,.12+g*.55,X,Y));else if(e>.72)pu(x,y,T(E.glut,g*.4,X,Y));else pu(x,y,T(ro(x/5,y/13,k+c)>.24?E.asche:E.kohle,ro(x/5,y/13,k+c)>.24?.16+v*.3:v*.78,X,Y))}
function leiter(x,y,x2,y2,n,k){var w=11;br(x-w,y,x2-w,y2,5,HO,.62,k,RU);for(var i=1;i<n;i++){var t=i/n;if(i===3)continue;br(x-w+(x2-x)*t,y+(y2-y)*t,x+w+(x2-x)*t,y+(y2-y)*t+(hs(i,k,1)-.5)*3,4,i>n-4?E.kohle:HO,.64,i)}br(x+w,y,x2+w,y2,5,HO,.52,k+1,RU);br(x+(x2-x)*.8-w,y+(y2-y)*.8,x2-w,y2,5,E.kohle,.6,k+2,RU);br(x+(x2-x)*.72+w,y+(y2-y)*.72,x2+w,y2,5,E.kohle,.5,k+3,RU)}
// Hemd an der Leine, ehemals weiß
function hemd(x,y,w,h,r,zug,k){for(var j=0;j<h;j++){var t=j/h,b=t<.3?w*(1.02-max(0,t-.12)*.5):w*(.56+t*.08);for(var i=-ceil(b);i<=b;i++){var a=abs(i)/w;if(t<.3&&a>.62&&j<(a-.62)*h*.34||j<5&&a<.2&&j<5-a*18||j>h-2-hs(i>>2,k,1)*4)continue;pu(x+i+zug*j,y+j,T(r,.6-i/w*.18-t*.1+(sin(i/3.6+j/19+k)>.6?.12:0)+ro(i/5,j/6,k)*.3-(abs(a-.56)<.03&&t>.12?.16:0),i+90,j+90))}}}
function hose(x,y,w,h,r,k){for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){if(j>h*.3&&abs(i)<1+(j-h*.3)*.1||j>h-hs(i>>2,k,1)*4)continue;pu(x+i,y+j,T(r,.58-i/w*.16+(j<4?.14:0)+ro(i/4,j/8,k)*.3,i+90,j+90))}}
function urne(x,y,g,r,k){for(var j=0;j<g*3;j++){var t=j/(g*3),w=t<.12?g*.62:t<.24?g*.42:g*(.5+.62*sin(pow((t-.2)/.8,.7)*3));for(var i=-w;i<=w;i++)pu(x+i,y-g*3+j,T(r,.64-i/w*.26-(t>.86?.12:0)+(t<.05?.2:0)+(abs(t-.5)<.04?-.2:0)+ro(i/3,j/3,k)*.14,i+60,j+60))}}
function sack(x,y,w,h,voll,k){for(var j=0;j<h;j++){var t=j/h,b=w*(.74+.28*sin(min(1,t*1.15)*2.4))+(rau(j/6+30,k,k)-.5)*3;for(var i=-ceil(b);i<=b;i++){var u=i/b;pu(x+i,y-h+j,T(E.leinen,.56-u*.24-t*.08+(sin(i/3+sin(j/7+k)*1.4)>.7?-.12:0)+ro(i/5,j/5,k)*.3-(j<3?-.14:0)-(rau(i/9+60,j/8+60,k+3)>.62?.22:0)-(t>.9?.14:0),i+90,j+90))}}
 if(voll)for(i=0;i<7;i++)kohle(x+(hs(k,i,1)-.5)*w*1.3,y-h-1-hs(k,i,2)*5,4+hs(k,i,3)*3,k+i);else{kl(x,y-h,w*.4,5,E.leinen,{v:.62,rau:.2,k:k});se(x-w*.4,y-h+4,x+w*.4,y-h+4,1,3)}}
function bottich(x,y,w,h,voll,k){var i,j;for(j=0;j<h;j++)for(i=-w-(h-j)*.12;i<w+(h-j)*.12;i++)pu(x+i,y-h+j,T(j%h>3&&j<7||j>h-7&&j<h-3?EI:HO,.62-i/w*.26-(((i+60|0)%8)===0?.16:0),i+80,j));for(j=-5;j<=5;j++)for(i=-w-2;i<=w+2;i++){var q=i*i/((w+2)*(w+2))+j*j/25;if(q<1)pu(x+i,y-h+j,q>.74?HO[j<0?4:7]:voll?E.asche[4]:DK[2])}
 if(voll)for(j=0;j<voll*9+3;j++){var b=(w-1)*sqrt(1-pow(1-j/(voll*9+3),2))*(1);for(i=-b;i<=b;i++)pu(x+i,y-h-voll*9+j,T(E.asche,.74-i/w*.2-j*.012+ro(i/4,j/3,k)*.3,i+80,j+80))}}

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
 eiche:function(k,v){var r=E.eiche,l=[E.laubB,E.laubA,E.laubA][v],h=150+hs(k,1,1)*30,bi=zf(k,2,1)*30,i,B=[],Q=[],t=-h-96;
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
 // Der Hügel. Er streitet alles ab
 meiler:function(d,b){meiler(212,206,d.k%90+3,{loecher:11});
  // Kopfloch mit Deckel, der nicht ganz passt
  kl(4,-206,26,9,DK,{v:.3,rau:.1});br(-20,-210,24,-215,7,E.kohle,.6,1);br(-16,-204,28,-209,6,HO,.4,2,{zack:4});
  leiter(-150,4,-92,-196,11,3);
  // Etwas hält sich noch fest. Wurzeln, sagt der Köhler
  kl(92,-48,15,9,DK,{v:.3,rau:.2});br(88,-46,106,-56,14,LE,.5,1);kl(110,-58,9,8,LE,{v:.6,rau:.05});for(var i=0;i<4;i++)br(112,-63+i*4,126-abs(i-1)*2,-70+i*7,4,LE,.66-i*.05,i,RU);br(106,-62,110,-75,4,LE,.7,5,RU);ka(99,-61,3,14,LE[1]);ta(104,-28,58,13,Z1('wurzel'),B2(4,.03));
  br(-44,5,-44,-70,8,HO,.5,4,RU);br(48,5,48,-70,8,HO,.44,5,RU);ta(2,-112,196,56,[[H.t('huegel1'),2],[H.t('huegel2'),1]],{k:d.k%40+3,schief:-.015})},
 // Offener Meiler: innen stehen die Scheite in der Glut
 offen:function(d,b){meiler(206,184,d.k%90+5,{auf:1,loecher:9});var i,x,y;
  // herausgerechte Kohle, noch heiß
  for(i=0;i<90;i++){var u=hs(i,1,3)*2-1,t=hs(i,2,3);x=-26+u*(70+t*70);y=-9+t*19;kohle(x,y,3+hs(i,3,3)*5,i,.5);if(hs(i,4,3)<.5-t*.4)kl(x,y,3,2.4,E.glut,{v:.62,k:i,rau:.3})}
  br(98,6,140,-104,5,HO,.6,3,RU);for(i=0;i<6;i++)br(120+i*7,-107-i*2,122+i*7,-92-i*2,3,i<3?E.kohle:HO,.5,i);br(118,-107,160,-119,5,HO,.6,8);      // Rechen, Zähne angebrannt
  br(-150,6,-151,-50,7,HO,.5,1,RU);ta(-150,-84,122,34,Z1('offen1','offen2'),B2(d.k%30,.03));
  // Hut des Steuereinnehmers, ordentlich abgelegt
  kl(78,-3,19,4,LE,{v:.4,rau:.04});kl(78,-10,10,9,LE,{v:.46,rau:.03,unten:-3});ka(68,-8,20,3,C.bronze[5])},
 // Köhlerhütte aus Rinde. Die vierte
 huette:function(d,b){var i,x,y,f=HF;for(i=0;i<4;i++)br(-34+i*22,-236,-10+i*7,-306+hs(i,1,d.k)*14,7,f.holz,.5-i*.03,i,RU);
  H.dach(0,-262,292,262,C.rinde,d.k,{oben:26,lage:27,stueck:19,halm:4});
  for(i=0;i<5;i++)br([-24,-52,-88,34,92][i],[-220,-170,-60,-196,-80][i],[-60,-92,-128,62,128][i],[-92,-40,4,-120,4][i],6,f.holz,.56-i*.03,i+9,RU);
  // Ruß rings um die Tür, dann das Dunkel und das Schlaflager
  for(y=-190;y<4;y++)for(x=-74;x<74;x++)if(rau(x/12+40,y/20+40,5)>.25+hypot(x/90,(y+70)/140)*.62)du(x,y,.55);
  for(y=-116;y<4;y++){var w=30*(y<-70?sqrt(max(0,1-pow((y+70)/46,2))):1);for(x=-w;x<w;x++)pu(x,y,T(DK,.08+(y>-20?.2:0)+zf(x>>1,y>>1,3)*.2,x+90,y+150))}br(-22,-10,20,-12,8,C.stroh,.34,1,{zack:4});kl(-16,-16,7,5,E.asche,{v:.5});
  br(-34,4,-32,-104,8,f.holz,.56,3,RU);br(34,4,32,-104,8,f.holz,.44,4,RU);br(-40,-108,40,-110,9,f.holz,.6,5,RU);
  // die Decke vor der Tür, zur Seite geschlagen
  for(y=0;y<92;y++)for(x=0;x<13+y*.1;x++)pu(20+x+sin(y/17)*3,-104+y,T(E.leinen,.46+(sin(x/2.2+y/30)>.3?.14:-.05)-(y>88?.2:0),x+60,y+60));
  ta(0,-146,96,30,Z1('huette1','huette2'),B2(d.k%30,-.02));laterne(58,-88,1);br(44,-92,64,-92,4,f.holz,.6,6);
  for(i=0;i<3;i++)se(-86+i*3,-66,-84+i*3,-34,0,2);kl(-82,-30,8,6,E.kohle,{v:.5,rau:.2});br(-112,4,-100,-44,5,HO,.6,7,RU);br(-107,-48,-94,-42,15,EI,.5,8)},
 // Weißwäsche
 leine:function(d,b){var i;balken(-134,4,-130,-136,11,.52,d.k);balken(134,4,130,-134,11,.42,d.k+1);se(-130,-128,130,-126,13,4);
  hemd(-88,-118,20,54,E.russ,0,1);hose(-34,-114,14,58,E.kohle,2);hemd(74,-116,22,50,E.russ,0,4);for(i=0;i<2;i++){ka(108+i*11,-120,6,18,E.kohle[3]);ka(108+i*11,-104,11,6,E.kohle[2]);ka(108+i*11,-120,2,18,E.kohle[5])}[-100,-76,-42,-26,62,86].forEach(function(x){br(x,-124,x+1,-110,4,HO,.7,x+99)});
  br(-6,3,-6,-42,6,HO,.5,1);br(66,3,66,-42,6,HO,.44,2);ta(30,-56,144,26,Z1('waesche1','waesche2'),{k:4,schief:.02});
  bottich(-82,2,27,24,0,1);for(i=-22;i<23;i++)pu(-82+i,-23+(i&3?0:1),E.kohle[i<-8?5:3]);kl(-90,-26,6,3,E.rauch,{v:.7,rau:.2});kl(-74,-27,5,3,E.rauch,{v:.8,rau:.2})},
 // Was der Rauch sagt
 tafel:function(d,b){balken(-84,5,-82,-196,11,.52,d.k);balken(84,5,82,-196,11,.42,d.k+1);for(var i=0;i<9;i++)br(-92,-40-i*16,92,-40-i*16,17,HF.brett,.26+hs(i,2,d.k)*.12,d.k+i+2,{zack:3,nagel:[12,170]});
  H.dach(0,-206,212,24,HF.dach,d.k,{oben:180,lage:11});ta(0,-172,150,20,Z1('rauch'),{k:7});
  [[E.rauch,.9,1],[E.rauch,.3,2],[E.kohle,.36,3],[null,0,4]].forEach(function(q,n){var y=-134+n*28;if(q[0]){for(i=0;i<5;i++)kl([-64,-52,-40,-58,-46][i],y+[3,4,3,-3,-4][i],[7,8,7,7,8][i],[5,6,5,6,6][i],q[0],{v:q[1]-(i<3?.12:0),k:i+n*4,rau:.1})}else for(i=0;i<9;i++)if(i%2===0)ka(-72+i*4,y-4,3,1,E.kreide[2]);H.wort(H.t('sagt'+q[2]),28,y-9,1,n===3?C.rot[4]:E.kreide[3]);ka(-80,y+13,160,1,E.kreide[0])})},
 // Asche, sortiert. Bei einer Urne ist man sich sicher
 urnen:function(d,b){var i;balken(-84,4,-84,-128,9,.5,d.k);balken(84,4,84,-128,9,.44,d.k+1);[-76,-18].forEach(function(y,i){br(-96,y,96,y-1,12,HF.brett,.6,i,{nagel:[12,178]});br(-90,y+7,90,y+7,5,HO,.26,i+4)});
  H.dach(0,-146,216,22,HF.dach,d.k,{oben:186,lage:10});ta(0,-124,96,16,Z1('urnen'),B2(5));
  [[-58,E.urne],[0,E.grau],[58,E.urne]].forEach(function(q,i){urne(q[0],-82,11,q[1],i)});[-58,0,58].forEach(function(x,i){ta(x,-72,46,13,Z1('asche'+(i+1)),B2(i+2))});
  urne(-58,-24,10,E.grau,5);urne(2,-24,11,E.rauch,6);br(44,-27,70,-31,15,E.urne,.5,7,RU);kl(74,-28,7,5,E.asche,{v:.7,rau:.2});for(i=0;i<16;i++)ka(74+hs(i,1,2)*16,-24+hs(i,2,2)*24,2,1,E.asche[4]);[-58,2,56].forEach(function(x,i){ta(x,-14,i===1?52:46,13,Z1('asche'+(i+4)),i===1?{k:3,r:KN}:B2(i+5))});ka(-3,-59,12,3,C.rot[3]);ka(1,-62,4,8,C.rot[4])},
 // Meiler im Bau: Scheite im Kreis gestellt, in der Mitte bleibt ein Schacht
 bau:function(d,b){var r,i;[[118,30,-146,-10],[96,24,-162,-2],[72,17,-176,6]].forEach(function(q,n){for(i=0;i<q[1];i++){var u=(i+.5)/q[1]*2-1,x=u*q[0],y=5-sqrt(1-u*u)*-0-abs(u)*8-n*4,h=-q[2]*(1-pow(abs(u),2.4)*.45)*(n?1:.62);if(!n&&abs(u+.05)<.2)continue;br(x,y,x*(.66-n*.08),y-h*(.86+hs(i,n,3)*.12),9,i%5===2?E.birke:E.eiche,.5-u*.16-n*.03+zf(i,n,4)*.14,i+n*40,RU);kl(x*(.66-n*.08),y-h*.92,4.6,3.4,HO,{v:.7-u*.1,rau:.05})}});
  [-9,2,12].forEach(function(x,i){br(x,-120,x+(i-1)*3,-196-i*5,5,HO,.62-i*.06,i,RU)});se(-10,-176,13,-177,2,3);se(-10,-172,13,-173,2,3);
  // vorn ausgespart: Tür, Kissen, Decke
  for(var y=-72;y<4;y++)for(var x=-24;x<14;x++)if(y>-56||hypot(x+5,(y+56)*1.2)<19)pu(x,y,T(DK,.1+(y>-12?.2:0)+zf(x>>1,y>>1,3)*.2,x+90,y+120));kl(-10,-9,12,6,E.birke,{v:.7,rau:.08});br(-22,-1,14,-2,7,C.rot,.5,2);
  ta(6,-94,104,30,Z1('gast1','gast2'),B2(d.k%30,.03))},
 // Der kleine Meiler auf dem Platz: raucht, will es aber nicht gewesen sein
 klein:function(d,b){meiler(104,104,d.k%80+2,{loecher:6});kl(0,-104,15,6,DK,{v:.3,rau:.1});br(-13,-107,14,-110,6,HO,.4,2,{zack:3});br(-60,5,-60,-34,6,HO,.5,1,RU);ta(-46,-54,92,28,Z1('klein1','klein2'),B2(d.k%30,-.03));
  br(92,6,66,-84,4,HO,.66,3,RU);br(60,-88,74,-82,14,EI,.5,4);br(63,-92,70,-90,5,EI,.66,5)},
 // Vordach über der Ware: Waage und Sieb hinten, davor ist Platz für Säcke
 vordach:function(d,b){var i,f=HF;balken(-86,-26,-82,-122,8,.36,d.k);balken(86,-26,82,-122,8,.32,d.k+1);
  for(i=0;i<5;i++)br(-84,-44-i*15,84,-44-i*15,15,f.brett,.24+hs(i,1,d.k)*.12,d.k+i+3,{zack:4});
  // Balkenwaage: der Daumen liegt schon drauf
  br(0,-22,0,-92,5,EI,.5,1);br(-34,-94,34,-84,4,C.bronze,.6,2);[[-34,-94,-52],[34,-84,-40]].forEach(function(p,k){se(p[0],p[1],p[0]-11,p[2],0,1);se(p[0],p[1],p[0]+11,p[2],0,1);kl(p[0],p[2],14,4,C.bronze,{v:.6,rau:0});if(k)kohle(p[0],p[2]-6,8,3);else{ka(p[0]-7,p[2]-12,13,10,EI[4]);ka(p[0]-7,p[2]-12,13,2,EI[6])}});
  // Bank, darunter Schaufel und leere Säcke
  br(-72,-24,72,-25,12,HO,.6,8,{nagel:[8,134]});balken(-62,2,-62,-20,8,.42,9);balken(62,2,62,-20,8,.36,10);for(i=0;i<4;i++)br(-46+(i&1)*3,-3-i*4,-8,-3-i*4,5,E.leinen,.5+(i&1)*.1,i,{zack:3});kl(28,-6,12,7,E.kohle,{v:.5,rau:.2});
  balken(-98,6,-94,-128,11,.54,d.k+6);balken(98,6,94,-128,11,.44,d.k+7);balken(-104,-120,104,-122,10,.56,d.k+8);H.dach(0,-164,240,48,C.rinde,d.k,{oben:176,lage:16,stueck:13});ta(0,-114,132,17,Z1('waage'),B2(d.k%30,.015));laterne(74,-98,1)},
 // Löschwasser. Man hofft, dass man es nie braucht, denn es ist keins drin
 fass:function(d,b){var x,y;for(y=0;y<70;y++){var w=31+sin(y/70*3.14)*8;for(x=-w;x<w;x++){var v=.6-x/w*.26-((x+60|0)%11===0?.18:0)+ro(x/4,y/20,d.k)*.2;pu(x,-y,T(y%50>8&&y%50<15?EI:HF.brett,v,x+60,y))}}for(y=-8;y<=8;y++)for(x=-31;x<=31;x++){var q=x*x/961+y*y/64;if(q<1)pu(x,-70+y,q>.8?HO[y<0?4:7]:T(E.wasser,.3+(y<0?0:.2)+ro(x/9,y/2,2)*.5,x+60,y+60))}
  ka(-9,-73,15,2,E.kohle[4]);ta(4,-46,122,30,Z1('fass1','fass2'),B2(d.k%30,.03));for(x=0;x<2;x++){var X=-52+x*7;bottich(-54,4,11,17,0,2)}for(x=0;x<3.1;x+=.08)pu(-54-cos(x)*12,-14-sin(x)*11,EI[5]);ka(-58,-9,7,7,DK[1]);ka(-57,-8,4,4,E.erde[5]);br(46,5,41,-62,4,HO,.66,3,RU);kl(41,-64,8,5,EI,{v:.5,rau:.05})},
 // Nachtwache: Hocker mit einem Bein. Wer einschläft, merkt es
 wache:function(d,b){balken(26,5,24,-96,8,.5,d.k);br(26,-92,2,-92,5,HO,.6,1,RU);laterne(4,-88,1);ta(20,-68,94,28,Z1('wache1','wache2'),B2(d.k%30,.03));
  br(-22,4,-20,-34,7,HO,.6,2,RU);br(-40,-36,-1,-37,9,HO,.7,3,{nagel:[6,30]});kl(-21,-41,15,4,LE,{v:.5,rau:.1});se(12,-40,-8,-3,8,2);kl(-10,-4,5,5,C.bronze,{v:.7,rau:0});
  // Kerben: so oft ist er umgefallen
  for(var i=0;i<9;i++)ka(23+(i&1),-34+i*4,5,1,DK[1])},
 // Vorher
 stoss:function(d,b){var n=0,r,i;for(r=0;r<5;r++)for(i=0;i<6-(r>3?1:0);i++,n++){var x=-52+i*20.5+(r%2)*6,y=-9-r*15;br(x+10,y-7,x+2,y-1,16,C.rinde,.3,n);kl(x,y,9.6,8.6,HO,{v:.68+zf(n,2,d.k)*.12,rau:.07,k:n});for(var a=0;a<TAU;a+=.2)du(x+cos(a)*5,y+sin(a)*4.6,.84)}balken(-72,3,-70,-80,8,.5,1);balken(74,3,73,-78,8,.42,2);
  // ein Gesicht aus zwei Astlöchern und einem Riss: es weiß Bescheid
  kl(-13,-41,2,2.6,DK,{v:.3,rau:0});kl(-5,-41,2,2.6,DK,{v:.3,rau:0});kl(-9,-34,2.4,3,DK,{v:.3,rau:0});ta(4,-14,72,15,Z1('vorher'),B2(d.k%30,-.02))},
 stumpf:function(d){var g=d.axt?1.15:.9+hs(d.k,2,1)*.5,i,r=d.axt||d.k%2?E.eiche:E.grau;for(i=0;i<5;i++)br((i-2)*7*g,-8,(i-2)*17*g,3+(2-abs(i-2))*2,8*g,r,.44,d.k+i,RU);br(0,2,0,-24*g,32*g,r,.5,d.k,RU);kl(0,-24*g,16*g,7*g,HO,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)du(cos(a)*i*g,-24*g+sin(a)*i*.42*g,.82);
  if(d.axt){br(4,-28*g,30,-68*g,5,HO,.7,3,RU);kl(2,-29*g,10,6,EI,{v:.6,rau:.1});for(i=0;i<9;i++)br(-34+i*8,3+hs(i,1,2)*5,-27+i*8,1+hs(i,1,2)*5,3,HO,.8,i)}},
 // Badewanne: schwarzes Wasser, weißer Rand, Enteninsel aus Ruß
 wanne:function(d,b){var x,y;for(y=0;y<34;y++){var w=54-pow(y<9?(9-y)/9:0,2)*16;for(x=-w;x<w;x++)pu(x,-y,T(y%26>4&&y%26<8?EI:HO,.6-x/w*.24-((x+60|0)%12===0?.17:0)+ro(x/12,y/3,2)*.2,x+60,y))}for(y=-10;y<=10;y++)for(x=-54;x<=54;x++){var q=x*x/2916+y*y/100;if(q<1)pu(x,-34+y,q>.82?HO[y<0?4:7]:T(E.kohle,.2+(sin(x/7+y)>.7?.24:0)+ro(x/9,y/3,2)*.3,x+60,y+60))}
  // zwei Knie? Nein: Schwamm und Bürste
  kl(-22,-38,8,5,E.gelb,{v:.3,rau:.2});kl(20,-37,11,4,E.rauch,{v:.7,rau:.3});kl(9,-36,6,3,E.rauch,{v:.8,rau:.3});br(38,-30,56,-46,4,HO,.7,1);for(x=0;x<5;x++)ka(50+x*2,-48+x*-1,1,7,E.leinen[5]);
  balken(-62,4,-60,-88,7,.5,1);ta(-26,-92,92,28,Z1('bad1','bad2'),B2(d.k%30,-.02))},
 fels:function(d,b){var g=.7+hs(d.k,1,2)*.6,r=C.stein;fels(24*g,-13*g,28*g,18*g,d.k+3,.4,r);fels(-8*g,-26*g,36*g,30*g,d.k,.5,r);fels(-36*g,-7*g,17*g,11*g,d.k+7,.5,r);if(GN)for(var i=0;i<9;i++)kl((-30+i*7)*g,(-46+abs(i-3)*4)*g,7*g,4*g,E.moos,{k:i+d.k,v:.6,rau:.5})},
 baum:function(){}};

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h){br(x,2,x,-h,5,HO,.55,x+50|0,RU)}
function qualm(x,y,n){for(var i=0;i<n;i++)kl(x+sin(i*1.4)*3+i,y-i*6,2.5+i*.8,2.4+i*.6,E.rauch,{v:.75-i*.05,rau:.3,k:i})}
var KLEIN={
 spaziergang:[1330,452,110,70,function(){stiefel(-24,-1);stiefel(-4,-1);ka(-30,-22,8,3,DK[1]);ka(-10,-22,8,3,DK[1]);qualm(-26,-26,4);qualm(-6,-26,3);pfahl(34,34);ta(30,-48,72,26,Z1('weg1','weg2'),B2(3,.04))},1],
 maulwurf:[1092,470,100,60,function(){kl(0,-6,20,10,E.erde,{v:.5,rau:.2});kl(-13,-1,8,5,E.erde,{v:.4});kl(14,-1,8,4,E.erde,{v:.36});kl(0,-14,5,3,DK,{v:.2,rau:0});qualm(1,-19,6);pfahl(26,16);ta(24,-26,84,13,Z1('maulwurf'),B2(2,-.04))},1],
 huette3:[236,756,130,56,function(){[[-46,30],[-20,14],[22,20],[46,38]].forEach(function(p,i){br(p[0],2,p[0]+(i-1)*2,-p[1],9,E.kohle,.6,i,{rund:1,zack:6})});br(-44,-8,6,-1,7,E.kohle,.56,6,{rund:1,zack:6});kl(0,1,26,5,E.asche,{v:.5});br(-14,6,20,6,11,C.stroh,.4,3,{zack:3});H.wort(H.t('willkommen'),3,-1,1,DK[1]);ta(-2,-34,84,14,Z1('huette3'),{k:5,r:E.leinen,schief:.09})},1],
 rechen:[1368,700,70,34,function(){br(-24,-1,-10,-4,4,HO,.7,1,{rund:1,zack:5});br(-24,-9,-24,7,5,HO,.6,2);for(var i=0;i<4;i++)ka(-31,-8+i*4,6,2,i<2?E.kohle[4]:HO[6]);pfahl(18,12);ta(16,-24,76,13,Z1('rechen'),B2(3,-.03))}],
 steuer:[1470,470,80,30,function(){br(-20,-2,10,-4,20,LE,.5,1,{zack:3});br(-17,-5,8,-7,15,KN,.74,2,{zack:5});H.wort(H.t('steuer'),-6,-15,1,HO[1]);for(var i=0;i<9;i++)ka(6+hs(i,1,2)*8,-14+i*1.6,3,2,E.kohle[1+(i&1)]);for(var a=0;a<TAU;a+=.2){pu(24+cos(a)*5,-3+sin(a)*3.4,C.bronze[6]);pu(36+cos(a)*5,-3+sin(a)*3.4,C.bronze[5])}ka(29,-4,3,1,C.bronze[5])},1],
 ring:[1120,1010,30,10,function(){kl(0,-1,9,4,E.asche,{v:.6});for(var a=0;a<TAU;a+=.2)pu(cos(a)*4,-4+sin(a)*3,C.bronze[a>3?7:5]);ka(3,-8,2,2,E.wasser[5])},1],
 seife:[1890,1160,70,40,function(){br(-16,0,16,0,7,HO,.5,1);ka(-11,-12,22,10,KN[6]);ka(-11,-12,22,2,E.birke[7]);ka(-11,-4,22,2,KN[4]);se(0,-13,0,-2,0,2);for(var i=0;i<4;i++)se(-13+i*8,-13,-17+i*11,0,2,1);pfahl(26,12);ta(22,-28,66,14,Z1('seife'),B2(4,.03))}],
 spiegel:[214,566,100,70,function(){br(-13,2,-9,-44,4,HO,.55,1);br(13,2,9,-44,4,HO,.5,2);for(var y=-19;y<=19;y++)for(var x=-13;x<=13;x++){var q=x*x/169+y*y/361;if(q<1)pu(x,-38+y,q>.68?C.bronze[x<0?6:4]:T(E.kohle,.2+(abs(x+y*.5+3)<2?.5:0),x+30,y+60))}ta(0,-13,98,13,Z1('spiegel'),B2(3))}],
 schach:[1836,800,100,30,function(){br(0,0,1,-14,16,E.grau,.6,1);for(var i=0;i<4;i++)br(-22,-26+i*4,22,-26+i*4,4,E.kohle,.5-(i&1)*.1,i);[-16,-9,-2,6,13].forEach(function(x,i){kl(x,-29-(i&1)*4,2.4,4,E.kohle,{v:.7,rau:0});ka(x-1,-35-(i&1)*4,2,2,E.kohle[5])});ta(0,-9,92,12,Z1('schach'),B2(2))}],
 farben:[560,470,120,62,function(){pfahl(-34,34);pfahl(34,34);br(-46,-40,46,-41,26,BB,.6,3,{zack:3});for(var i=0;i<4;i++){ka(-40+i*21,-49,17,13,E.kohle[i===3?1:i]);ka(-40+i*21,-49,17,1,E.kohle[5])}ta(0,-29,112,13,Z1('farbe'),B2(3));ta(0,-64,62,13,Z1('farben'),B2(4,.02))}],
 toast:[1550,650,80,34,function(){br(-26,-4,4,-6,12,C.rinde,.4,1,RU);kl(4,-6,5,6,HO,{v:.7});br(-6,-8,22,-22,2,EI,.6,2);br(16,-15,30,-25,13,E.kohle,.6,3);qualm(27,-30,2);ta(-8,1,48,12,Z1('toast'),B2(3))}],
 junior:[566,656,70,56,function(){for(var y=-24;y<3;y++){var w=20*sqrt(max(0,1-y*y/600));for(var x=-w;x<=w;x++)pu(x,y,y>-9?T(FA.gras,.5-x/70+zf(x>>2,y>>2,3)*.4,x+40,y+50):T(E.erde,.54-x/60+zf(x>>1,y>>1,3)*.3,x+40,y+50))}kl(0,-24,4,2,DK,{v:.2,rau:0});qualm(1,-29,4);ta(0,-3,52,12,Z1('junior'),B2(3))},1],
 hand:[1006,488,70,64,function(){pfahl(0,54);ka(-22,-56,44,42,KN[5]);ka(-22,-56,44,2,KN[6]);ka(-22,-16,44,2,KN[3]);H.wort(H.t('hand'),0,-57,1,HO[0]);kl(0,-26,7,6,E.kohle,{v:.36,rau:.05});for(var i=0;i<4;i++)br(-5+i*3.6,-29,-8+i*5.2,-41+abs(i-1.5)*2,3,E.kohle,.3,i);br(6,-25,13,-31,3,E.kohle,.3,5)},1],
 hocker:[700,520,60,24,function(){[[-14,0,.2],[8,-2,2.7]].forEach(function(p,i){br(p[0]-9,p[1]-3,p[0]+9,p[1]-6,7,HO,.62-i*.1,i);br(p[0],p[1]-6,p[0]+cos(p[2])*15,p[1]-10-sin(p[2])*8,4,HO,.56,i+3,{rund:1,zack:4})})}],
 pause:[610,1262,110,74,function(){pfahl(-22,38);pfahl(22,38);ta(0,-64,100,30,Z1('pause1','pause2'),{k:12,schief:-.04})},1],
 rasen:[1790,1236,120,66,function(){[-34,34].forEach(function(x){br(x,3,x,-14,4,HO,.6,x+40);br(x*.7,-6,x*.7,-20,3,HO,.5,x+41)});se(-34,-12,34,-12,4,2);se(-24,-18,24,-18,2,2);kl(0,-2,26,6,E.russ,{v:.5});for(var a=0;a<13;a++)ka(1+a*a*.04,-4-a,2,1,E.moos[4+(a>>2)%3]);br(-30,2,-30,-44,4,HO,.5,7);br(30,2,30,-44,4,HO,.5,8);ta(0,-52,108,14,Z1('rasen'),B2(3,.02))},1],
 nest:[1966,560,60,22,function(){for(var i=0;i<30;i++)br(-15+hs(i,1,2)*20,-1-hs(i,2,2)*6,-3+hs(i,3,2)*18,-2-hs(i,4,2)*7,2,C.stroh,.3+hs(i,5,2)*.4,i);kl(-4,-8,8,3.4,E.birke,{v:.9,rau:.15});kl(-3,-9,3,2,E.gelb,{v:.6,rau:0});kl(9,-8,3,3.6,E.birke,{v:.8,rau:0})}],
 sanduhr:[828,604,30,32,function(){ka(-8,-26,16,3,HO[6]);ka(-8,-3,16,3,HO[4]);for(var y=0;y<20;y++){var w=abs(y-10)*.6+1;ka(-w,-23+y,w*2,1,y<9?E.wasser[4]:E.asche[y>13?4:2])}}],
 pilze:[1290,1262,60,22,function(){br(-20,-4,22,-12,2,HO,.7,1);[-9,0,9].forEach(function(x,i){kl(x,-7-x*.19,5,4,i===1?E.kohle:LE,{v:.6,rau:.05});ka(x-1,-5-x*.19,3,4,KN[4])})}],
 balg:[1400,500,70,24,function(){for(var i=0;i<26;i++){var h=i<18?4+i*.42:3;ka(-18+i,-9-h/2*1.4,1,h*1.4,i%4===0?LE[1]:LE[4])}br(-30,-9,-18,-9,4,EI,.55,1);br(8,-14,22,-17,4,HO,.7,2);br(8,-4,22,-1,4,HO,.6,3)}],
 korb:[960,1090,56,34,function(){for(var y=0;y<20;y++)for(var x=-15-(y*.12);x<15+y*.12;x++)pu(x,-y,T(C.seil,.6-x*.012+((x+40>>2)+(y>>2)&1?.08:-.1),x+40,y));for(var i=0;i<7;i++)kohle(-12+i*4,-21-(i%3)*3,5,i);kohle(20,-1,4,9)}],
 eimer:[1330,640,50,36,function(){bottich(0,0,11,20,1,3);for(var a=0;a<3.1;a+=.08)pu(-cos(a)*13,-20-sin(a)*14,EI[5])}],
 handschuhe:[480,700,44,14,function(){[-8,7].forEach(function(x){ka(x-4,-8,9,8,LE[2]);for(var i=0;i<4;i++)ka(x-4+i*2.4,-12+(i%2),2,i===2&&x>0?2:5,LE[3]);ka(x+5,-7,3,3,LE[2])})}],
 pfeife:[1610,1190,40,14,function(){br(-12,-3,6,-3,3,HO,.6,1);kl(9,-6,4,5,LE,{v:.5,rau:0});ka(7,-11,5,2,E.glut[4]);qualm(10,-14,2)}],
 schlitten:[1890,1330,110,40,function(){br(-40,0,40,0,6,HO,.5,1,RU);br(-34,-12,44,-12,6,HO,.56,2,RU);for(var i=0;i<5;i++)br(-30+i*15,-2,-26+i*15,-14,8,HO,.6,i+3);br(-8,-10,30,-14,15,E.eiche,.5,9,RU);kl(30,-14,7,7,HO,{v:.7});se(42,-8,58,2,5,3)}],
 decke:[770,1300,70,20,function(){for(var i=0;i<4;i++)br(-26+i*3,-3-i*3,20+i*3,-4-i*3,7,E.leinen,.36+i*.05,i);kl(24,-7,8,7,C.stroh,{v:.5,rau:.1});se(-8,-15,-6,2,0,3)}],
 becher:[1000,1006,24,14,function(){ka(-5,-11,10,11,HO[4]);ka(-5,-11,3,11,HO[6]);ka(-5,-11,10,2,DK[1]);ka(5,-9,3,6,HO[5])}],
 kerben:[390,1290,50,30,function(){br(0,2,3,-26,14,C.rinde,.5,1,RU);for(var i=0;i<6;i++)ka(-3,-20+i*3,8,1,HO[7]);kl(3,-26,7,4,HO,{v:.7})}],
 schicht:[1322,930,100,40,function(){pfahl(0,26);ta(0,-40,90,15,Z1('schicht'),B2(3,-.03))},1],
 muenze:[1560,1060,20,8,function(){kl(0,-2,4,3,C.bronze,{v:.7,rau:0});pu(-1,-3,C.bronze[7])}]};
// Aschflecken liegen flach und werfen keinen Schatten
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>50?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: halb verkohlte Stämme, Steine und Farn am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[60,330,640,1360,1660,1980].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(320,130,160,110,function(){if(i%3===0){br(-140,-6,80,-26,38,E.eiche,.34,i,RU);br(10,-20,80,-26,38,E.kohle,.5,i+3,{rund:1,zack:22});kl(82,-26,14,19,E.kohle,{v:.6,rau:.05});for(var a=0;a<TAU;a+=.16)du(82+cos(a)*7,-26+sin(a)*10,.7);if(GN)for(a=0;a<9;a++)kl(-120+a*13,-34-a*1.4+hs(a,1,i)*5,11,6,E.moos,{k:a,v:.44,rau:.5})}else fels(-10,-14,44+hs(i,S.s,71)*14,34,i+40+S.s,.36,C.stein);
  for(var j=0;j<34;j++)for(var a=0,h=16+hs(i,j,3)*30,w=zf(i,j,4)*1.3;a<h;a++){var X=-146+j*8.8+w*a+w*a*a/h*.4,Y=4-a+a*a/h*.3*abs(w);pu(X,Y,FA.gras[min(5,a/h*4.6|0)]);if(a%3===0&&!TR){pu(X-2,Y+1,FA.gras[min(4,1+a/h*3|0)]);pu(X+2,Y+1,FA.gras[min(3,a/h*3|0)])}}},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: zwei Waren, jede mit eigenem Umriss, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
// Kohle: pralle Säcke, davor lose Brocken. Leer: flache Säcke und Krümel
function kohlen(g,f){haufenbild(g,function(){var i;if(f===2){sack(-22,-13,15,36,1,1);sack(12,-14,15,37,1,2);sack(-38,-1,12,30,0,3);sack(34,-2,14,31,1,4);sack(-3,1,16,33,1,5);for(i=0;i<11;i++)kohle(-43+i*8.2+hs(i,3,5)*3,hs(i,1,5)*5.4,3+hs(i,2,5)*3.4,i+9,.5+hs(i,4,5)*.2)}
  else if(f===1){sack(-22,0,15,33,1,3);sack(12,2,14,27,0,4);for(i=0;i<9;i++)kohle(-8+i*5.6,3+hs(i,1,5)*3,3+hs(i,2,5)*3,i+9)}
  else{for(i=0;i<4;i++)br(-34+i*3,-2-i*4,8+i*2,-3-i*4,6,E.leinen,.46+(i&1)*.14,i,{zack:3});br(18,2,42,-2,8,E.leinen,.4,8,{zack:6});for(i=0;i<9;i++)kohle(-20+i*7,4+(i&1)*2,1.7,i)}})}
// Asche: Bottiche mit hellen Kegeln. Leer: einer umgekippt, die Schaufel daneben
function aschen(g,f){haufenbild(g,function(){var i;if(f===2){bottich(-20,-14,17,24,2,1);bottich(22,-12,17,24,2,2);bottich(0,3,20,27,2.4,3);br(13,-34,26,-54,3,HO,.7,1,RU)}
  else if(f===1){bottich(-20,-6,17,24,0,1);bottich(12,3,20,26,1.3,3);br(20,-30,32,-50,3,HO,.7,1,RU)}
  else{bottich(-22,0,17,24,0,1);br(6,-9,30,-9,26,HO,.5,2,RU);kl(31,-9,6,13,DK,{v:.3,rau:0});ka(12,-22,3,26,EI[4]);kl(42,0,10,4,E.asche,{v:.7,rau:.3});br(-6,3,8,2,3,HO,.7,3)}
  for(i=0;i<(f?14:6);i++)ka(-40+hs(i,1,4)*82,2+hs(i,2,4)*5,3,1,E.asche[4+(i&1)])})}

// ── Bewegtes: Bild 0 = Ruhelage ──
function leben(b){szene(b);var L=[],D=S.D,O=D[5];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Rauch quillt: Ballen steigen und lösen sich in Punkte auf
 function rauch(x,y,br,ho,k,n){teil(x,y,br,ho,br>>1,ho-6,n,5,0,false,function(i){for(var j=0;j<6;j++){var q=((j+i/n)/6),r=5+q*br*.22,cx=sin(q*5+k)*br*.11+q*br*.14,cy=-q*(ho-r-14);for(var Y=-r;Y<=r;Y++)for(var X=-r;X<=r;X++){var d=(X*X+Y*Y)/(r*r);if(d<1+(rau((X+cx)/4+40,(Y+cy)/4+40,k+j)-.5)*.7&&hs((X+cx|0)>>1,(Y+cy|0)>>1,k)>q*q*1.05)pu(cx+X,cy+Y,T(E.rauch,.66-X/r*.16-Y/r*.24-q*.1,X+40,Y+40))}}})}
 rauch(D[3].x+4,D[3].y-208,72,116,3,8);
 if(S.steht)rauch(S.L[0].x,S.L[0].y-106,40,68,6,8);
 // Glut atmet zwischen den Scheiten, Funken steigen
 teil(O.x-24,O.y-8,112,132,56,126,8,5,0,true,function(i){var p=.5+.5*sin(i/8*TAU),n;for(n=0;n<46;n++){var x=-54+hs(n,1,7)*108,y=-88*pow(hs(n,2,7),1.4),l=3+hs(n,3,7)*9;if(hs(n,4,7)>.35+p*.65)continue;for(var j=0;j<l;j++)pu(x+(hs(n,j,8)*2|0),y+j-3,E.glut[4+(hs(n,j,9)+p|0)])}
  for(n=0;n<13;n++){var q=(hs(n,1,5)+i/8)%1,X=zf(n,2,5)*56+sin(q*7+n)*7,Y=-62-q*62;pu(X,Y,E.glut[q<.5?6:q<.8?4:3]);if(q<.5)pu(X+1,Y,E.glut[5])}});
 // das letzte Hemd schwingt
 teil(D[0].x+20,D[0].y-114,70,76,35,4,8,5,.6,false,function(i){hemd(0,2,20,56,E.kohle,sin(i/8*TAU)*.14,3);ka(-13,-2,3,9,HO[7]);ka(11,-2,3,9,HO[7])},1);
 return L}

G.AT3BETRIEBPLATZ.melde({id:'charcoal',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);S.fn=b.fassung;S.steht=0;FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;HF=H.FASSUNG[S['fn']];BAUM={};var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);waldrand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null;reihe(g,b);schwaden(g)},
 male:function(g,d,b,h){H=h;if(d.typ==='baum'){var T0=baumbild(d.art,d.v,b);return g.drawImage(T0.c,-T0.ax,-T0.ay)}if(d.typ==='klein')S.steht=1;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee&&!/meiler|offen|klein|wanne/.test(d.typ)?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'charcoal',x:642,y:1138,r:34,male:function(g,f,h){an(h||H);kohlen(g,f)}},{w:'wood-ash',x:786,y:1088,r:34,male:function(g,f,h){an(h||H);aschen(g,f)}}]},
 licht:function(b){szene(b);var ab=b.zeit==='abend',k={abend:.42,nacht:.95}[b.zeit]||0,O=S.D[5],f=ab?[1,.42,.14]:[1,.55,.16],r=ab?[1,.3,.1]:[1,.36,.06];return k?{quellen:[{x:O.x-24,y:O.y-50,r:330,farbe:r,kraft:k},{x:S.D[1].x+58,y:304,r:180,farbe:f,kraft:k},{x:S.L[1].x+74,y:S.L[1].y-90,r:290,farbe:f,kraft:k},{x:S.L[3].x+4,y:S.L[3].y-80,r:200,farbe:f,kraft:k}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
