// WAS DIE DATEI TUT: Kampfbild „Woodcutter’s Hut“ (RZ19, RAUBZUG_FAHRPLAN.md): Der Wald ist hier in der Minderheit. Strich, Maßstab und Licht vom Musterbild iron-mine.js, Boden- und Baumzeichner nach hunter.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Kahlschlag und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben). Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: drei Hügel voller Stümpfe, auf dem Kamm die letzten fünf Bäume; davor Axtregal, Hütte, der halb gefällte Riese (bewegt, leben), Abstimmung, Rindenschuppen, Holzpolter; Fuß bei fuss(x), also hinter der Kampffläche
//  Arbeitsweg: Riese → Schleifspur → Sägebock und Hackklotz → zwei Haufen (Stämme, Rinde) → Karren. Sägemehl, Späne, Rindenstücke und flache Stümpfe verraten den Betrieb auch ohne Gebäude.
//  Drei Fassungen: grün (Eiche), trocken (Schirmakazie, Goldgras), kalt (Tanne, Reif, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA,KN,HO,EI,LE,BB,GN,TR,KT,HF,RU={rund:1};
var sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2;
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
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),
 span:F('5f4425 76562f 8e6b3c a5804b b9955d caa971 d9bd8a e6d0a5'),spanK:F('564634 6b5840 836d50 9a8263 b09878 c4ae90 d5c3a9 e4d6c0'),mulch:F('22130c 341e13 482a1b 5c3825 714832 875b41 9d7154'),bast:F('4a2414 6b3820 8a4e2e a5663f bd8055 d19b70 e2b68e'),
 eiche:F('1e1610 2d2118 3e2f22 51402e 66523b 7c664b 937b5c a98f6d bfa783'),
 laubA:F('14210d 1d3012 294119 365321 45672b 577b36 6c9044 84a454 9db868'),laubB:F('1c2610 2a3716 3b4b1d 4f6126 667832 7e8f40 97a450 b0b863 c7ca7b'),tanne:F('0b1713 10211a 172e24 1f3c2e 294c39 355e46 437154 548465 6a9878'),
 moos:F('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352')};
var DK=E['dunkel'];
var FASS={
 gruen:{grund:F('2f1f13 3f2a19 513822 64472d 775739 8a6948 9f7d5a b5946f'),pfad:F('271a12 38261a 4a3323 5c412d 6f5038 836246 997657 ae8b6b'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),fern:['6d8797','536d7c','43545c'],dunst:'8fa9ae'},
 trocken:{grund:F('54321a 6b4425 825631 976a40 aa7e50 bc9363 cea97a e0c096'),pfad:F('4a2818 603621 774a2e 8e5e3e a3734f b68963 c89f7a d8b692'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),fern:['c9a078','a97d59','84604a'],dunst:'d9bd94'},
 kalt:{grund:F('2b221c 3b3028 4c4035 5e5144 706355 837668 978b7d aca194'),pfad:F('2a1e18 3a2b23 4b3a30 5d4a3f 705c50 837064 97867a ab9c91'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),fern:['a3b2c4','8595a9','64748a'],dunst:'a9b8c4'}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'bock',x:w===4?j(560,8):j(440,14),y:j(596,8),r:54,mb:340,mh:280},
  {typ:'klotz',x:j(610,8),y:w===3?j(1040,6):j(1066,8),r:50,mb:320,mh:260},
  {typ:'schlitten',x:j(882,10),y:j(482,8),r:38,mb:320,mh:200},
  {typ:'jahre',x:j(1236,12),y:j(506,8),r:42,mb:260,mh:220},
  {typ:'sippe',x:w===4?j(470,8):j(346,12),y:w===3?j(1010,8):j(1120,12),r:48,mb:300,mh:220},
  {typ:'wurzel',x:j(1700,24),y:j(932,10),r:38,mb:300,mh:240},
  {typ:'nest',x:j(330,20),y:j(925,10),r:32,mb:240,mh:260}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben vor dem Kahlschlag und außerhalb der Kampffläche
 var D=[{typ:'aexte',x:336,y:370,mb:330,mh:270},{typ:'huette',x:640,y:374,mb:460,mh:400},{typ:'riese',x:940,y:372,mb:330,mh:360},{typ:'wahl',x:1222,y:370,mb:360,mh:340},{typ:'rinde',x:1498,y:372,mb:320,mh:320},{typ:'polter',x:1804,y:380,mb:460,mh:380}];
 if(w!==4)D.push({typ:'platt',x:128,y:556,mb:320,mh:220});
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=(i?640:700)+z()*40,n=0;y<(w===3?1180:1370);y+=86+z()*50,n++){var t=['stumpf','splitter','reisig','stumpf','trieb','fels'][(n*2+i+(z()*2|0))%6];D.push({typ:t,x:round(i?1920+z()*130:30+z()*130),y:round(y),mb:300,mh:220})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 344+7*sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// Schleifweg: vom Riesen am Sägebock und Hackklotz vorbei zu den Haufen und zum Karren
function wegpunkt(t){var a=[950,376],b=[700,560],c=[640,900],d=[860,1130],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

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

// ── Horizont und Kahlschlag ──
function himmel(b){var ab=b.zeit==='abend',r=(b.zeit==='nacht'?'25375c 2f466b 40597c 58748f':ab?'6a5a78 a56f6c d98c56 f0b069':TR?'5f9fc0 86b8cb b4d0cc e4dfc0':KT?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(KT&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});}
function kamm(i,x){return[104,166,238][i]+(rau(x/[210,250,320][i]+9,i,S.s+20)-.5)*[84,64,44][i]+(rau(x/36,i,S.s+21)-.5)*7}
// ein Stumpf in der Ferne, g = Breite: Rinde, helle Schnittfläche, Schatten nach rechts
function fernstumpf(x,y,g,sn){var h=g*.62,w=g/2,i,j;for(i=-w;i<g*1.1;i++)ton(x+i,y+1,.72);for(j=0;j<h;j++)for(i=-w-(j<1?1:0);i<w+(j<1?1:0);i++)P(x+i,y-j,T(E.eiche,.5-i/g*.5-(g>8?ro(i/1.6,y,7)*.3:0),x+i,y-j));
 var q=max(1,g*.19);for(j=-q;j<=q;j++)for(i=-w;i<w;i++)if(i*i/(w*w)+j*j/(q*q+.4)<=1)P(x+i,y-h+j,sn?E.schnee[4]:T(E.span,(g>9&&abs(hypot(i/w,j/q)-.55)<.14?.55:.8)-i/g*.2,x+i,y))}
// die letzten fünf rücken zusammen
function letzter(x,y,h,k){for(var j=0;j<h;j++){var q=j/h,w=TR?(q>.72?h*.42*sqrt(1-pow((q-.86)/.14,2)):1.4):q<.16?1.6:(1-q)*h*.3+(j%7)*.6;for(var i=-w;i<=w;i++)P(x+i+(TR?q*4:0),y-j,TR&&q<=.72||!TR&&q<.16?E.eiche[2]:T(TR?E.laubB:KT?E.tanne:E.laubA,.52-i/w*.24+zf(x+i|0,j>>1,k)*.4,x+i,j))}}
function kahlschlag(b){var s=S.s,sn=b.schnee,x,y,i,d,DU=hex(FA.dunst),K=kachel(260,5,s+3);
 for(i=0;i<3;i++){for(x=0;x<B0;x++){var o=kamm(i,x),u=i<2?kamm(i+1,x)+24:fuss(x)+1;for(y=max(0,floor(o));y<u;y++){d=y-o;var a=rau(x/80,(y+x*.1)/18,s+30+i),c=rau(x/60+30,(y-x*.12)/14,s+40+i),v=.56-d/300+K.l[(y%260)*260+x%260]*.3+(d<3?.2:0)-(u-24-y<16&&i<2?.1:0),r=FA.grund;
   // Rückeweg den Hang herunter
   var m=1130+sin(y/[9,16,24][i])*[60,90,70][i]+(i-1)*40,br=[4,8,15][i];if(abs(x-m)<br+zf(x>>1,y>>1,3)*4){r=FA.pfad;v+=abs(x-m)>br*.6?.1:-.08}else if(sn?a<.62:KT&&a>.66){r=E.schnee;v+=.12}else if(a>.6)r=FA.gras;else if(c>.66){r=E.span;v-=.06}
   P(x,y,T(r,v,x,y));misch(x,y,DU,[.42,.22,.06][i])}}
  if(!i)[[-26,40],[-15,50],[-3,56],[9,47],[20,38]].forEach(function(q,k){var X=1480+q[0];letzter(X,kamm(0,X)+5,q[1],k)});
  // Stümpfe in Reihen, nach vorn größer; auf dem Kamm bleibt neben den Fünfen etwas Platz
  var gr=[5,9,15][i],n=0;for(d=5;d<[90,100,96][i];d+=gr*(1.15+d/200))for(x=-10+(n&1)*gr;x<B0;x+=gr*2.5){n++;var X=x+zf(n,1,s+i)*gr*1.8,Y=kamm(i,X)+d+zf(n,2,s+i)*gr*.8;if(hs(n,3,s+i)<.17||!i&&d<22&&abs(X-1480)<44||abs(X-(1130+sin(Y/[9,16,24][i])*[60,90,70][i]+(i-1)*40))<[7,13,24][i])continue;if(Y>(i<2?kamm(i+1,X)+6:fuss(X)-3))continue;fernstumpf(X|0,Y|0,round(gr*(.8+hs(n,4,s)*.5)),sn&&hs(n,5,s)<.8)}}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,W=[],kalt=KT,tr=TR;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=30;i++)W.push(wegpunkt(i/30));W.push([960,1170],[1040,1190]);
 var sa=S.L[0],kz=S.L[1],schnee=!!b.schnee;function um(p,q,x,y,a,c){return max(0,1-hypot((x-p)/a,(y-q)/c))}
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=min(d,hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var pf=44+rau(x/70,y/60,s+1)*42-d;pf=max(pf,84-hypot((x-850)*.4,(y-1070)*1.05),70-hypot((x-650)*.4,(y-392)*1.5));if(S.weg)pf=max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-abs(y-S.weg(x)));
  fe[0][o]=max(-60,pf);
  var ra=min(x,B0-x)/300,ru=(Z0-y)/210,mi=min(1,hypot((x-1040)/760,(y-800)/360));
  fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+max(0,1-ra)*.14+max(0,1-ru)*.16+(tr?.05:0);                    // Gras
  fe[2][o]=rau(x/150,y/80,s+5)*.6+rau(x/44,y/26,s+6)*.4+um(1498,392,x,y,190,70)*.5+um(930,1030,x,y,130,80)*.4;            // Rindenmulch
  fe[3][o]=rau(x/190,y/96,s+7)*.62+rau(x/54,y/32,s+8)*.38+um(sa.x,sa.y+6,x,y,200,96)*.62+um(kz.x+10,kz.y,x,y,190,100)*.56+um(960,392,x,y,190,80)*.6+um(1804,410,x,y,260,70)*.3;      // Sägemehl
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11+(1-mi)*.05-max(0,mi-.95)*.35;
  fe[5][o]=S.w>1?max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grund,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<22+a1*22?FA.pfad:E.wasser;v=.34+(na<16?.1:.06)+(sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4)v=.7}
   else if(z[3]+fr*.34>.7){m=3;r=kalt?E.spanK:E.span;v=.5+l1*.2+l2*.36+l3*.22+(a3-.5)*.16}
   else if(z[0]+fr*26>0){m=1;r=FA.pfad;v=.48+l1*.24+l2*.42+(a3-.5)*.1}
   else if(z[1]+fr*.3>.77){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[2]+fr*.3>.7){m=4;r=E.mulch;v=.52+l3*.5+l2*.3+(a1-.5)*.14}
   else v=.49+l1*.34+l2*.44+l3*.16+(a3-.5)*.1;
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1||m===3?.62:.46)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   else if(kalt&&!schnee&&m!==5&&m!==1&&z[6]+fr*.3>.7){r=E.schnee;v=.2+l2*.4+l1*.3;if(hs(x>>1,y>>1,9)<.45){r=FA.gras;v=.7}}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.12;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08}}
   var df=y-F0[x];if(df<20)v-=.16*(1-df/20);v+=z[4];var nr=r.length;i=floor(v*nr+zf(x>>1,y>>1,7)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function kurve(p,f,n){for(var i=0;i<n;i++){var t=i/n*(p.length-1),a=t|0,u=t-a,q=p[max(0,a-1)],r=p[a],s=p[a+1],w=p[min(p.length-1,a+2)];f(.5*(2*r[0]+(s[0]-q[0])*u+(2*q[0]-5*r[0]+4*s[0]-w[0])*u*u+(3*r[0]-q[0]-3*s[0]+w[0])*u*u*u),.5*(2*r[1]+(s[1]-q[1])*u+(2*q[1]-5*r[1]+4*s[1]-w[1])*u*u+(3*r[1]-q[1]-3*s[1]+w[1])*u*u*u),i,i/n)}}
// flacher Stumpf, bündig im Boden: Rindenring, Jahresringe, Riss. Man läuft einfach darüber
function flach(x,y,r,k,sn){schatten(x+4,y+4,r*1.25,r*.74,.72);oval(x,y,r*1.06,r*.62,function(a,c,u,v,q){var w=atan2(v,u),e=q+(rau(w*2+9,k,k)-.5)*.16;if(e>1)return;var d=sqrt(q);if(d>.86)P(a,c,T(E.eiche,.4-u*.2-v*.3,a,c));else if(sn&&rau(a/9,c/6,k)>.42)P(a,c,T(E.schnee,.8-v*.1,a,c));else P(a,c,T(E.span,.6-u*.08-v*.1-(floor(d*r/3.2+rau(w*1.5+9,1,k)*.7)%2?.13:0)-(abs(w-(k%6-3))<.07&&d>.15?.4:0)-(d<.1?.2:0),a,c))})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,q,t,s=S.s,schnee=b.schnee;
 // Schleifspuren: breite Rinne vom Stamm, dazu Kratzer der Äste. Die erste zu den Haufen, zwei weitere vom Rand her
 function rinne(K,w,kraft){var X=null,Y;kurve(K,function(x,y,i){if(X==null){X=x;Y=y;return}var dx=x-X,dy=y-Y,d=hypot(dx,dy);if(d<1)return;dx/=d;dy/=d;X=x;Y=y;for(var j=-w;j<=w;j++){var a=x-dy*j,c=y+dx*j*.86,e=abs(j)/w,M=mat(a,c);if(M===9||M===5)continue;var g=rau(i/34,(j+40)/2.2,s+w);if(e>.84)ton(a,c,j<0?.86:1+.16*kraft);else if(g>.6-.1*kraft)ton(a,c,g>.74?.76:.88);else if(g<.2)ton(a,c,1.09)}},1500)}
 var W=[];for(i=0;i<9;i++)W.push(wegpunkt(i/8));rinne(W,25,1);rinne([[2080,1150],[1800,1200],[1540,900],[1290,760],[1060,560],[960,420]],20,.4);rinne([[1130,350],[1080,440],[1010,520],[830,640],[600,640],[460,630]],17,.7);
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Schatten des Riesen
 for(y=346;y<470;y++)for(x=900;x<1260;x++)if(y>fuss(x)){if(hypot((x-1072)/150,(y-438)/30)<1+ro(x/14,y/7,4)*.4)ton(x,y,.72)}
 // flache Stümpfe überall, nur nicht unter Dingen und Haufen
 var FL=[];for(i=0;i<150&&FL.length<34;i++){x=60+z()*1960;y=420+z()*980;var r=13+z()*15;if(mat(x,y)===5||mat(x,y)===9||S.w>1&&S.R.nass(x,y)>-60)continue;if(S.L.concat([{x:800,y:1040,r:60},{x:935,y:1030,r:60},{x:1000,y:1190,r:120},{x:1080,y:480,r:70},{x:1110,y:1284,r:80},{x:1010,y:1268,r:50}],S.D.map(function(o){return{x:o.x,y:o.y,r:50}}),FL).some(function(o){return hypot(o.x-x,(o.y-y)*1.3)<o.r+r+30}))continue;if(hypot((x-1040)/520,(y-800)/180)<1&&z()<.55)continue;FL.push({x:x,y:y,r:r*2.4});flach(x,y,r,i+s%50,schnee&&i%3)}
 for(i=0;i<8000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.18);ton(x+1,y+1,.78)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 // Späne: am dichtesten, wo gearbeitet wird
 var Q=[[S.L[0].x,S.L[0].y+10,150,62],[S.L[1].x+10,S.L[1].y+8,150,60],[960,396,150,40],[1804,410,220,34],[S.L[3].x,S.L[3].y,90,40]];
 for(i=0;i<5600;i++){if(i<2300){q=Q[i%5];var a=z()*TAU,l=pow(z(),.7);x=q[0]+cos(a)*l*q[2];y=q[1]+sin(a)*l*q[3]}else{x=z()*B0;y=352+z()*1086;if(rau(x/90,y/60,s+95)+zf(i,1,s)*.5<.46)continue}m=mat(x,y);if(m===5||m===9||m===6&&i%3)continue;spaen(x,y,i,z())}
 function spaen(x,y,k,q){var a=q*TAU,l=2+hs(k,1,9)*(k%9===0?8:4),w=k%9===0?3:2,ca=cos(a),sa=sin(a)*.7;for(var e=0;e<l;e+=.7)for(var f=0;f<w;f++){ton(x+ca*e-sa*f+1,y+sa*e+ca*f+1,.8)}for(e=0;e<l;e+=.7)for(f=0;f<w;f++)P(x+ca*e-sa*f,y+sa*e+ca*f,E.span[4+(f?0:2)+(k&1)])}
 // Rindenstücke: gebogen, außen dunkel, innen rot
 for(i=0;i<420;i++){if(i<130){x=930+zf(i,1,3)*230;y=1046+zf(i,2,3)*80}else if(i<210){x=1498+zf(i,1,3)*300;y=392+hs(i,2,3)*46}else{x=z()*B0;y=356+z()*1080}m=mat(x,y);if(m>4)continue;var L=5+z()*10,B=2+z()*3,g=(z()-.5)*1.2,o=i%3===0;for(var e=0;e<L;e+=.7)for(var f=-B;f<=B;f+=.8){var X=x+cos(g)*e-sin(g)*f,Y=y+sin(g)*e*.8+f*.7;P(X,Y,T(o?E.bast:C.rinde,.52-f/B*.24+ro(e/2,f,i)*.3,X,Y));if(f+.8>B)ton(X,Y+1,.62)}}
 for(i=0;i<240;i++){x=z()*B0;y=356+z()*1080;if(hypot((x-1040)/900,(y-800)/520)<z()*1.05||mat(x,y)>4)continue;kiesel(x,y,1.6+z()*3.6,C.stein,i)}
 // Zweige
 for(i=0;i<330;i++){x=z()*B0;y=356+z()*1080;if(mat(x,y)>4)continue;a=z()*TAU;l=7+z()*15;for(j=0;j<l;j++){P(x+cos(a)*j,y+sin(a)*j*.6,E.eiche[2+(j&3?1:3)]);ton(x+cos(a)*j+1,y+sin(a)*j*.6+1,.7);if(j===(l*.6|0))for(e=0;e<4;e++)P(x+cos(a)*j+cos(a+.8)*e,y+(sin(a)*j+sin(a+.8)*e)*.6,E.eiche[3])}}
 // Fußspuren: Er rannte, immer schneller, bis unter den Stamm. Dahinter geht keine weiter
 for(i=0,x=960;x<1236;i++,x+=17+i*1.5){y=1262+(x-960)*.13+sin(x/38)*7+(i&1?6:-6);if(mat(x,y)===5||mat(x,y)===9)continue;oval(x+3,y,5.6,3.4,function(a,c,u,v){ton(a,c,v<-.2?.5:.62)});oval(x-5,y,2.8,2.6,function(a,c){ton(a,c,.62)});oval(x,y+4,6,1,function(a,c){ton(a,c,1.15)})}
 // Büschel, an den Rändern mehr
 for(i=0;i<5200;i++){x=z()*B0;y=356+z()*1074;m=mat(x,y);if(m!==2&&(m>1||i%46))continue;var n=3+z()*3|0,h=(TR?8:5)+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[min(6,1+(j%2)+(a/h*4.4|0))])}
 for(i=0;i<110;i++){x=z()*B0;if(x>470&&x<1060)continue;y=fuss(x)+3+z()*12;n=6;h=8+z()*12;for(j=0;j<n;j++){var w=(j-2.5)*.36;for(a=0;a<h;a++)P(x+w*a+w*a*a/h*.5,y-a*(1-abs(w)*.35)+a*a/h*abs(w)*.5,FA.gras[min(6,1+(a/h*4|0)+(j&1))])}}
 // Kreide: hier soll er hinfallen. Er neigt sich zur anderen Seite
 kreide('faellt',1090,468);[[1,1],[1,-1]].forEach(function(g){for(var i=-15;i<=15;i++)for(var e=0;e<4;e++)if(hs(i,e,g[1]+5)>.2)kr(1090+i+(e&1),490+i*.5*g[1]+(e>>1))});for(i=0;i<TAU;i+=.02)if(i%.5<.36)for(j=0;j<2;j++)kr(1090+cos(i)*(88+j),476+sin(i)*(40+j));
 function kr(x,y){if(mat(x,y)<5)P(x,y,E.kreide[1+((x+y)&1)])}
 function kreide(t,x,y){var c=H.leinwand(160,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),80,2,16,'#000');var d=g.getImageData(0,0,160,24).data;for(var j=0;j<24;j++)for(var i=0;i<160;i++)if(d[(j*160+i)*4+3]>110)for(var e=0;e<4;e++)if(hs(i*2+e,j,8)>.2)kr(x-160+i*2+(e&1),y-20+j*2+(e>>1))}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,HF.holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||C.stein;var n=9,W=[],M=[],i,j,m=max(4,round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=sqrt(hs(k,i,3))*.95;M.push([cos(a)*q,sin(a)*q,hs(k,i,4)])}
 for(var Y=-ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(atan2(w,u)/TAU+1)*n%n,g=t|0,d=hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=sqrt(f)-sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;pu(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-floor(ry);Y<=ry;Y++)for(var X=-floor(rx);X<=rx;X++){var a=rx-abs(X),c=ry-abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;pu(x+X,y+Y,T(C.stein,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){ka(x-1,y-6,2,5,EI[4]);ka(x-6,y-1,12,2,EI[4]);ka(x-5,y+1,10,12,EI[1]);ka(x-3,y+2,6,10,an?E.gelb[2]:EI[2]);if(an){ka(x-2,y+4,4,7,E.gelb[3]);ka(x-1,y+6,2,4,E.gelb[4])}ka(x-6,y+13,12,2,EI[3])}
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
// Stammende von vorn: Rinde, Jahresringe, Riss
function scheibe(x,y,r,k,v){kl(x,y,r,r*.94,C.rinde,{v:.36,rau:.05,k:k});kl(x,y,r*.85,r*.79,HO,{v:v||.76,rau:.03,k:k+1});for(var q=r*.22;q<r*.76;q+=max(2.6,r*.19))for(var a=0;a<TAU;a+=1.5/q)du(x+cos(a)*q,y+sin(a)*q*.93,.87);br(x,y,x+cos(k*2.4)*r*.7,y+sin(k*2.4)*r*.64,r>14?2:1,HO,.24,k)}
// liegender Stamm, schräg nach hinten: erst der Rücken, dann das Ende
function klotzholz(x,y,r,k,l){kl(x+l,y-l*.5,r*.96,r*.92,C.rinde,{v:.4,rau:.05,k:k});br(x+l,y-l*.5,x+1,y-1,r*1.86,C.rinde,.42,k,RU);scheibe(x,y,r,k)}
function axt(x,y,w,l,g,r){var dx=cos(w),dy=sin(w),L=g*1.25;br(x,y,x+dx*l,y+dy*l,max(3,g*.28),HO,.68,l|0,RU);for(var p=-g*.4;p<=L;p+=.6){var h=p<0?g*.3:g*(.27+.5*pow(p/L,2.2));for(var q=-h;q<=h;q+=.6){var e=L-q*q/(g*1.5);if(p>e)continue;pu(x+dx*(l-g*.62+q)+dy*p*(r||1),y+dy*(l-g*.62+q)-dx*p*(r||1),T(EI,p>e-g*.2?.9:.5-q/h*.16-(p<0?.12:0)+ro(p/4,q/3,3)*.2,p+90,q+90))}}}
// Säge: Blatt mit Zähnen von a nach b, zwei Griffe
function saege(ax,ay,bx,by,b){var l=hypot(bx-ax,by-ay),dx=(bx-ax)/l,dy=(by-ay)/l;for(var i=0;i<l;i+=.7)for(var j=0;j<b+(i%5<2.5?3:0)+sin(i/l*3.14)*4;j+=.8)pu(ax+dx*i-dy*j,ay+dy*i+dx*j,T(EI,j>b+2?.86:.62-j/b*.2+ro(i/9,j/2,4)*.16,i+60,j+60));[[ax,ay,-1],[bx,by,1]].forEach(function(p,i){br(p[0]+dx*p[2]*2+dy*7,p[1]+dy*p[2]*2-dx*7,p[0]+dx*p[2]*2-dy*13,p[1]+dy*p[2]*2+dx*13,6,HO,.62,i,RU)})}
function moos(x,y,w,n,k){if(GN)for(var i=0;i<n;i++)kl(x+zf(k,i,1)*w,y+zf(k,i,2)*5,5,3,E.moos,{k:i,v:.6,rau:.5})}
function spaene(w,n,k){for(var i=0;i<n;i++){var x=zf(i,1,k)*w,y=2+hs(i,2,k)*9;br(x,y,x+5+hs(i,3,k)*5,y+zf(i,4,k)*5,3,HO,.8,i)}}

// ── Große Dinge ──
var DING={
 // Axtregal, nach Größe. Darunter steht, was man jeweils zuletzt sagt
 aexte:function(d){var i,T5=['axt1','axt2','axt3','axt4','axt5'];balken(-122,4,-120,-146,10,.5,d.k);balken(122,4,120,-146,10,.42,d.k+1);br(-128,-120,128,-121,11,HO,.56,d.k+2,{nagel:[10,244]});br(-126,-62,126,-62,8,HO,.4,d.k+3);
  [[-98,30,9],[-52,46,12],[-4,62,16],[50,84,22]].forEach(function(p,k){axt(p[0],-104+p[1],-1.571,p[1]+8,p[2],k%2?-1:1);ka(p[0]-4,-118,2,7,EI[6]);ka(p[0]+4,-118,2,7,EI[5])});
  // der letzte Platz: nur noch der Umriss
  for(i=0;i<60;i++)if(i%6<4){ka(98,-114+i*1.5,1,2,E.kreide[2]);ka(104,-114+i*1.5,1,2,E.kreide[2])}for(i=0;i<34;i++)if(i%6<4){ka(74+i*.1,-118+i,2,1,E.kreide[2]);ka(75+i*.8,-118-i*.1,1,2,E.kreide[2]);ka(77+i*.8,-85-i*.2,1,2,E.kreide[2])}
  T5.forEach(function(t,i){var x=-98+i*49;br(x-23,-12+(i&1)*2,x+23,-13+(i&1)*2,14,BB,.72,i,{zack:2});H.wort(H.t(t),x,-19+(i&1)*2,1,i<4?HO[0]:C.rot[2])});ta(0,-164,196,30,Z1('axtkopf1','axtkopf2'),{k:d.k%50,schief:.01});
  for(i=0;i<9;i++)ka(44+i*3+hs(i,1,2)*3,-44+hs(i,2,2)*20,2,2+hs(i,3,2)*5,C.rot[1])},
 // Hütte Nummer 7: Blockwände, ausgefranstes Dach mit einem Ast darin, rechts schon einmal abgestützt
 huette:function(d,b){var i,x,y,f=HF,w=128,h=112;
  for(y=0;y<7;y++)for(i=0;i<3;i++)quader(-96+i*16+(y&1)*5,-160-y*12,9,6.2,d.k+y*3+i,.5+zf(y,i,3)*.2);ka(-108,-238,48,6,C.stein[6]);ka(-108,-232,48,2,C.stein[2]);
  for(i=0;i<8;i++){y=-7-i*14;br(-w-12+hs(i,1,d.k)*7,y,w+10-hs(i,3,d.k)*7,y,15,f.holz,.5+zf(i,4,d.k)*.12,d.k+i*3,RU);for(x=-w;x<w;x++)if(rau(x/9,i,d.k)>.42)pu(x,y+7,b.schnee?C.stein[7]:TR?E.span[3]:E.moos[2+(x&1)])}
  for(i=0;i<8;i++){scheibe(-w+7,-7-i*14,7.6,i+3);scheibe(w-7,-7-i*14,7.6,i+20,.66)}
  // Tür, dahinter Bett und ein Helm über dem Kissen
  for(y=-84;y<4;y++)for(x=-34;x<18;x++)pu(x,y,T(DK,.08+(y>-14?.22:0)+zf(x>>1,y>>1,3)*.2,x+90,y+120));br(-32,-14,16,-16,8,HO,.3,1);ka(-30,-26,17,9,KN[2]);ka(-30,-26,17,2,KN[3]);kl(-22,-38,8,7,EI,{v:.36,rau:0,unten:-36});
  br(-38,4,-38,-86,9,f.holz,.58,1,RU);br(22,4,22,-86,9,f.holz,.46,2,RU);br(-46,-88,30,-89,10,f.holz,.62,3,RU);for(i=0;i<3;i++)br(32+i*9,3-i*2,34+i*9,-80+i*3,10,HO,.6-i*.05,d.k+i+60,{zack:3});br(28,-64,58,-60,5,EI,.5,4);br(28,-18,58,-18,5,EI,.5,5);br(-54,5,38,4,8,HO,.6,6,{zack:3});
  // Fenster
  ka(70,-78,38,32,E.gelb[0]);for(y=0;y<32;y++)for(x=0;x<38;x++)pu(70+x,-78+y,T(E.gelb,.6-hypot(x-18,y-20)/36+zf(x>>1,y>>1,4)*.2,x,y));br(66,-81,112,-81,6,f.holz,.62,7);br(64,-43,114,-43,8,f.holz,.66,8);br(89,-80,89,-46,4,f.holz,.5,9);br(70,-62,108,-62,3,f.holz,.5,9);
  // Brett mit gestrichenen Nummern links
  br(-108,-70,-52,-70,30,BB,.7,5,{zack:3});for(i=0;i<6;i++){H.wort(String(i+1),-100+i%3*19,-85+(i/3|0)*13,1,HO[0]);br(-106+i%3*19,-72+(i/3|0)*13,-95+i%3*19,-81+(i/3|0)*13,2,C.rot,.5,i)}
  H.dach(0,-186,308,80,f.dach,d.k,{oben:196,lage:12});br(-104,-186,104,-187,9,f.holz,.6,11,RU);
  // der Ast kam schon letzte Woche
  for(i=-14;i<15;i++)for(y=-9;y<9;y++)if(i*i/200+y*y/70<1+zf(i>>2,y>>2,5)*.5)pu(62+i,-152+y,DK[1+(y>4?1:0)]);br(62,-148,96,-222,11,E.eiche,.46,3,RU);br(82,-190,112,-206,6,E.eiche,.5,4,RU);br(90,-208,80,-232,5,E.eiche,.5,5,RU);for(i=0;i<9;i++)kl(84+hs(i,1,8)*34,-232+hs(i,2,8)*32,5,3.4,KT?E.tanne:TR?E.laubB:E.laubA,{k:i,v:.6,rau:.4});
  // Stützen zur Seite des Riesen
  balken(176,4,130,-104,10,.5,1);balken(196,4,132,-128,9,.42,2);ka(122,-112,10,12,EI[4]);
  ta(-6,-128,116,32,Z1('huette1','huette2'),B2(d.k%30,.03))},
 // Vom Riesen steht hier, was stillhält: Schild, Wurzeln, unterer Stamm mit Kerbe. Ab Zeile BIEG kommen Stamm und Krone aus leben(); zehn Zeilen überlappen, damit keine Naht bleibt
 riese:function(d){var i;balken(-104,4,-103,-150,9,.46,d.k);balken(104,4,103,-152,9,.4,d.k+1);ta(0,-186,244,46,[[H.t('baum'),3]],{k:d.k%50,schief:-.02});for(i=-1;i<2;i+=2)for(var j=0;j<3;j++)br(i*30,-6,i*(66+j*12),6-j*7,11-j*2,E.eiche,.44-i*.04,j+i+3,RU);riese(BIEG-10-d.y);spaene(190,40,4)},
 // Abstimmung über den Kahlschlag
 wahl:function(d){var i,g,x,y;balken(-134,4,-134,-196,12,.52,d.k);balken(134,4,134,-196,12,.42,d.k+1);for(i=0;i<9;i++)br(-140,-42-i*17,140,-42-i*17,18,HF.brett,.26+hs(i,2,d.k)*.12,d.k+i+3,{nagel:[8,270]});
  H.wort(H.t('wahl1'),0,-174,2,E.kreide[3]);ka(-118,-146,236,2,E.kreide[0]);H.wort(H.t('wahl2'),-86,-134,1,E.kreide[3]);H.wort(H.t('wahl3'),-86,-88,1,E.kreide[3]);
  // 41 Äxte dagegen, ein Baum dafür
  for(g=0;g<41;g++){x=-44+g%14*12;y=-134+(g/14|0)*13;ka(x+2,y,1,10,E.kreide[2]);ka(x-1,y,3,4,E.kreide[2]);ka(x-2,y+1,1,2,E.kreide[2])}for(i=0;i<11;i++){ka(-38-i*.45,-90+i,1+i*.9,1,E.laubA[6])}ka(-39,-79,2,4,E.eiche[6]);H.wort(H.t('wahl4'),2,-88,1,E.kreide[3]);
  ta(8,-66,190,30,[[H.t('wahl5'),2]],{k:7,r:BB,schief:.025});
  // Urne aus einem Stumpf, der Zettel ist ein Blatt; daneben die Redezeit des Baums
  br(-86,3,-86,-26,34,E.eiche,.5,3,RU);kl(-86,-26,17,7,HO,{v:.76,rau:.04});br(-94,-27,-78,-27,3,DK,.3,1);kl(-85,-34,4,6,E.laubA,{v:.7,rau:.1});ka(-86,-30,1,5,E.laubA[3]);H.dach(0,-214,304,20,HF.dach,d.k,{oben:270,lage:10})},
 // Rindenschuppen: Platten zum Trocknen, Rollen darunter
 rinde:function(d,b){var i,x,y;for(y=-140;y<0;y++)for(x=-94;x<=94;x++)pu(x,y,T(DK,.3+(y+140)/260+zf(x>>1,y>>1,3)*.2,x+99,y+200));for(i=0;i<3;i++)br(-98,-30-i*42,98,-30-i*42,6,HF.holz,.44,i,RU);
  for(i=0;i<6;i++){x=-76+i*30;var l=66+hs(i,1,d.k)*26,w=11+hs(i,2,d.k)*2;for(y=0;y<l;y++)for(var a=-w;a<=w;a++){if(y>l-6*hs(a>>2,i,4)||abs(a)>w-hs(y>>2,i,a>0?5:6)*3)continue;var in0=abs(a)>w*.5+sin(y/9+i)*2;pu(x+a,-130+y,T(in0?C.rinde:E.bast,.52-a/w*.22+ro(a/2,y/9,i)*.4,x+a+200,y+40))}se(x-3,-138,x+3,-128,3,2)}
  for(i=0;i<6;i++){x=-74+i*29;rolle(x,2,34+hs(i,3,d.k)*12,12,i)}
  balken(-100,4,-98,-150,11,.54,d.k);balken(100,4,98,-150,11,.44,d.k+1);H.dach(0,-196,244,52,HF.dach,d.k,{oben:196,lage:12});ta(0,-150,140,32,Z1('rinde1','rinde2'),B2(d.k%30,-.02));
  // Leine mit Halsband: am anderen Ende ein Stück Holz
  br(116,3,116,-30,6,HO,.5,1,RU);se(116,-24,134,-2,8,2);br(128,-4,158,-4,14,C.rinde,.5,2,RU);scheibe(158,-4,7,3);ka(134,-12,4,16,C.rot[4]);ka(135,3,2,3,C.bronze[6])},
 // Holzpolter. Gehalten wird er von einem Zweig
 polter:function(d){var r,i,n=0;for(r=0;r<5;r++)for(i=0;i<7-r;i++,n++){var R=24+zf(n,1,d.k)*4;klotzholz(-162+i*51+r*25.5+zf(n,2,d.k)*4,-24-r*43,R,d.k%40+n,22)}
  // Farbmarken, ein Preis, ein flacher Hut unter dem untersten Stamm
  [[-111,-24],[-86,-67],[67,-67],[-35,-153]].forEach(function(p,i){br(p[0]-7,p[1]-7,p[0]+7,p[1]+7,3,C.rot,.6,i);br(p[0]+7,p[1]-7,p[0]-7,p[1]+7,3,C.rot,.6,i+3)});
  kl(44,3,26,5,LE,{v:.56,rau:.04});kl(44,-1,13,5,LE,{v:.72,rau:.04});ka(32,0,24,2,C.rot[3]);
  // der Zweig
  br(178,4,164,-26,4,E.eiche,.62,4,RU);kl(171,-26,4,3,TR?E.laubB:E.laubA,{v:.7,rau:.1});for(i=0;i<20;i++)ka(196-i*.7,-52+i*1.4,3,2,C.rot[4]);ka(179,-28,8,3,C.rot[4]);ka(180,-34,3,8,C.rot[4]);
  ta(150,-84,124,32,Z1('polter1','polter2'),B2(d.k%40,.04))},
 // Hütte Nummer 6
 platt:function(d,b){var i;H.dach(-14,-40,216,46,HF.dach,d.k,{oben:150,lage:11});for(i=0;i<9;i++)br(-104+i*24,4-hs(i,1,2)*6,-84+i*24,-14+hs(i,2,2)*16,11,HF.brett,.4+hs(i,3,2)*.2,i,{zack:6});br(-118,-46,104,-72,42,E.eiche,.46,d.k%60,RU);scheibe(106,-72,21,5);br(-60,-54,-86,-94,10,E.eiche,.5,2,{rund:1,zack:5});br(24,-70,40,-100,8,E.eiche,.5,3,{rund:1,zack:5});moos(-20,-70,150,12,3);
  br(-46,2,-10,-1,5,EI,.5,1);for(i=0;i<4;i++)br(-112+i*62,6,-98+i*62+hs(i,5,2)*14,-30-hs(i,4,2)*18,7,HF.holz,.5,i,{rund:1,zack:6});ta(-6,-18,92,18,Z1('platt'),B2(4,-.05))},
 // Sägebock mit Stamm. Die Säge arbeitet allein weiter (leben)
 bock:function(d,b){var i;[-54,50].forEach(function(x,k){br(x+22,-2,x-20,-74,9,HF.holz,.36,k+3,RU);br(x-26,4,x+20,-78,10,HF.holz,.54-k*.06,k,RU)});br(-60,-20,56,-22,6,HO,.4,5);br(-104,-54,96,-60,38,C.rinde,.48,d.k%50,RU);scheibe(97,-60,19,4);for(i=0;i<3;i++)se(-60+i*4,-72,-58+i*4,-36,0,3);
  // der Schnitt, davor Mehl in einem Kegel
  br(-5,-76,-4,-46,6,DK,.3,1);for(var y=0;y<20;y++)for(var x=-y*1.9;x<=y*1.9;x++)if(hs(x>>1,y,3)<.94)pu(x-4,-13+y,T(E.span,.78-x/60-y/50,x+90,y));
  br(66,-76,66,-92,5,HO,.5,7);ta(66,-108,112,16,Z1('saege'),B2(d.k%30,-.03))},
 // Hackklotz: Kreideumriss eines Fingers, Riesenaxt, Scheite, Lampe
 klotz:function(d){var i,a;for(i=0;i<5;i++)balken((i-2)*11,-8,(i-2)*24,4+(2-abs(i-2))*2,11,.44,d.k+i);br(0,4,0,-40,72,E.eiche,.5,d.k%50,RU);kl(0,-41,36,13,HO,{v:.78,rau:.03,k:2});for(a=0;a<TAU;a+=.05)for(i=8;i<32;i+=7)du(cos(a)*i,-41+sin(a)*i*.34,.86);
  for(i=0;i<9;i++)br(-22+hs(i,1,5)*40,-46+hs(i,2,5)*10,-14+hs(i,1,5)*40,-47+hs(i,2,5)*10,1,HO,.2,i);
  // der Umriss auf dem Holz, daneben ein roter Tropfen
  for(i=0;i<14;i++){pu(-24+i,-44,KN[6]);pu(-24+i,-45,KN[6]);pu(-24+i,-38,KN[6]);pu(-24+i,-37,KN[6])}ka(-26,-43,2,5,KN[6]);ka(-10,-43,2,5,KN[5]);ka(-6,-41,3,2,C.rot[3]);ka(-1,-39,2,2,C.rot[3]);
  axt(38,-104,2.16,72,20,-1);for(i=0;i<7;i++){var x=-74+i*9+(i>3?92:0),y=-1+(i&1)*4;br(x,y,x+17,y-9,9,HO,.72,i,{zack:2});br(x,y+4,x+17,y-5,3,C.rinde,.4,i)}
  ta(-2,-26,116,16,Z1('neun'),B2(d.k%20,.02));balken(84,3,83,-116,8,.5,d.k+12);br(84,-112,62,-114,5,HO,.6,2,RU);laterne(63,-105,1);spaene(150,14,6)},
 schlitten:function(d){var i;br(-86,2,72,0,7,HO,.44,1,RU);br(-86,2,-98,-14,7,HO,.5,2,RU);br(-70,-9,82,-12,7,HO,.36,3,RU);[-50,0,48].forEach(function(x){br(x,3,x+10,-14,7,HO,.5,x+99)});br(-74,-30,86,-36,36,E.eiche,.5,d.k%50,RU);scheibe(88,-36,18,3);br(-30,-44,-42,-70,8,E.eiche,.5,4,{rund:1,zack:4});
  for(var k=0;k<2;k++)for(i=0;i<8;i++)for(var a=0;a<TAU;a+=.6)pu(-46+k*82+sin(i)*1.5+cos(a)*3,-47+i*5+sin(a)*2.4,EI[a>3?6:3]);
  // Reisepapier
  ta(6,-34,86,15,Z1('reise'),B2(3,-.03));se(-98,-12,-124,2,7,4);moos(30,-50,50,5,2)},
 // 412 Jahre, an den Ringen Fähnchen
 jahre:function(d){var i,a;for(i=0;i<7;i++)balken((i-3)*13,-8,(i-3)*25,5+(3-abs(i-3))*2,13,.44,d.k+i);br(0,5,0,-32,96,E.eiche,.5,d.k%50,RU);kl(0,-33,48,19,HO,{v:.78,rau:.03,k:4});for(a=0;a<TAU;a+=.03)for(i=6;i<45;i+=5)du(cos(a)*i,-33+sin(a)*i*.39,i%3?.88:.8);br(0,-33,40,-26,2,HO,.2,1);
  [['ring1',0,-35,30],['ring2',-26,-32,22],['ring3',36,-28,36]].forEach(function(q,k){br(q[1],q[2],q[1],q[2]-q[3],2,HO,.4,k);ta(q[1]+(k===1?-14:k?12:0),q[2]-q[3]-12,H.t(q[0]).length*7+8,13,Z1(q[0]),B2(k+2))});
  moos(-40,-8,22,5,2);ta(0,-22,104,30,Z1('jahre1','jahre2'),B2(d.k%30,.02))},
 // Die ganze Familie: unten die Großeltern, oben die Zweige mit Schleife
 sippe:function(d){var n=0;[[3,21,-52],[4,15.5,-54],[5,11,-50],[6,6.5,-40]].reduce(function(y,q,r){for(var i=0;i<q[0];i++,n++){var w=[52,35,25,16][r];klotzholz(-w*(q[0]-1)/2+i*w-4,y-q[1],q[1],d.k%40+n,12)}return y-q[1]*1.86},4);balken(-86,3,-82,-96,8,.5,1);balken(88,3,84,-94,8,.42,2);
  br(-24,-100,24,-101,5,C.rot,.6,1);kl(-8,-107,8,5,C.rot,{v:.64,rau:0});kl(8,-107,8,5,C.rot,{v:.5,rau:0});ta(0,-134,116,30,Z1('sippe1','sippe2'),B2(d.k%40,.02));br(-83,-94,-52,-116,4,HO,.5,3);br(85,-92,52,-114,4,HO,.5,4)},
 // Wurzelteller: Der fiel von selbst
 wurzel:function(d){var i,a;br(8,-34,112,-20,40,E.eiche,.44,d.k%50,RU);scheibe(114,-20,20,2);for(i=0;i<17;i++){a=i/17*TAU+.2;var l=40+hs(i,1,d.k)*18;br(-16+cos(a)*22,-44+sin(a)*24,-18+cos(a)*l*.8,-44+sin(a)*l,8-(i%3)*2,E.eiche,.52-sin(a)*.1,i,RU)}
  kl(-16,-44,32,38,FA.pfad,{v:.46,rau:.2,k:d.k%30});for(i=0;i<14;i++)kl(-16+zf(i,2,6)*50,-44+zf(i,3,6)*60,4,3,C.stein,{k:i,v:.6});for(i=0;i<9;i++){a=i/9*TAU;br(-16,-44,-16+cos(a)*27,-44+sin(a)*32,5,E.eiche,.6,i+30,RU)}kl(-16,-44,9,10,E.eiche,{v:.6});kl(-14,3,40,6,DK,{v:.5,rau:.2});
  br(46,6,46,-18,5,HO,.5,1);ta(48,-46,124,30,Z1('allein1','allein2'),B2(6,-.03))},
 // Der Widerstand: hohler Stumpf mit Nest, Palisade aus Zweigen, Speeren und Nussschalen als Helmen
 nest:function(d){var i,x,y;for(i=0;i<5;i++)balken((i-2)*9,-6,(i-2)*20,4+(2-abs(i-2))*2,10,.44,i);br(0,4,2,-118,50,E.eiche,.5,d.k%50,{rund:1,zack:18});br(18,-84,44,-112,11,E.eiche,.5,3,{rund:1,zack:6});
  for(y=-17;y<17;y++)for(x=-13;x<=13;x++)if(x*x/169+y*y/280<1)pu(x-2,-82+y,DK[x+y>8?2:0]);
  for(i=0;i<22;i++)br(-18+hs(i,1,7)*30,-70+hs(i,2,7)*7,-10+hs(i,1,7)*34,-66+hs(i,3,7)*8,2,C.stroh,.4+hs(i,4,7)*.4,i);for(i=0;i<8;i++)br(-22+i*6,-62,-23+i*6.2,-78+(i&1)*3,3,HO,.66,i,{spitz:5});
  // Brustwehr oben, Speere, drei Eicheln in Reserve, Fahne aus einem Blatt
  for(i=0;i<4;i++){br(-17+i*11,-112,-20+i*13,-134-hs(i,2,3)*8,2,HO,.7,i);ka(-21+i*13,-138-hs(i,2,3)*8,2,5,KN[5])}br(4,-114,4,-152,2,HO,.6,8);for(i=0;i<16;i++)ka(6+i,-154+i*.3,1,11-i*.6,E.laubA[i%5===3?4:6]);
  // Narben: Axt abgebrochen, steckt noch
  axt(-42,-62,.62,24,13,-1);for(i=0;i<3;i++){kl(26+i*8,0,3.4,4.4,LE,{v:.66,rau:0});ka(23+i*8,-5,7,3,E.eiche[4])}
  ta(0,-34,122,30,Z1('nest1','nest2'),B2(d.k%30,.03))},
 fels:function(d){var g=.7+hs(d.k,1,2)*.5;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k,.54);moos(-10*g,-46*g,50*g,8,d.k)},
 stumpf:function(d,b,o){var g=.95+hs(d.k,2,1)*.7,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,34*g,E.eiche,.5,d.k,{rund:1,zack:o||0});if(o)return g;kl(0,-24*g,17*g,7*g,HO,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.1)for(i=3;i<15;i+=3.4)du(cos(a)*i*g,-24*g+sin(a)*i*.42*g,.84);moos(-10,-10,26,4,d.k);if(d.k%4===0)axt(26*g,-62*g,2.1,42*g,11,-1);return g},
 // abgebrochen, nicht gesägt
 splitter:function(d,b){var g=DING.stumpf(d,b,14);for(var i=0;i<9;i++)br((i-4)*3.6*g,-20*g,(i-4)*3.9*g+zf(i,1,d.k)*5,(-34-hs(i,2,d.k)*26)*g,5,HO,.7+zf(i,3,d.k)*.3,i,{zack:9})},
 // schlägt wieder aus und ist schon angezeichnet
 trieb:function(d,b){var g=DING.stumpf(Object.assign({},d,{k:d.k*4+1}),b);br(4,-26*g,8,-54*g,3,E.eiche,.6,1,RU);[[8,-56],[2,-46],[14,-44],[6,-36]].forEach(function(p,i){kl(p[0],p[1]*g,5,3.4,TR?E.laubB:KT?E.tanne:E.laubA,{k:i,v:.66,rau:.2})});br(-6,-16,6,-4,3,C.rot,.6,1);br(6,-16,-6,-4,3,C.rot,.6,2)},
 reisig:function(d){for(var i=0;i<54;i++){var u=zf(i,1,d.k)*2,h=(1-u*u)*34*hs(i,2,d.k),a=zf(i,3,d.k)*1.5,l=16+hs(i,4,d.k)*24;br(u*50-cos(a)*l,-h-3-sin(a)*l*.5,u*50+cos(a)*l,-h-3+sin(a)*l*.5,i%5?3:6,E.eiche,.34+hs(i,5,d.k)*.36,i,RU);if(i%6===0)kl(u*50+cos(a)*l,-h-3,5,3,KT?E.tanne:TR?E.laubB:E.laubA,{k:i,v:.5,rau:.4})}}};
// Rindenrolle, steht aufrecht: außen Borke, oben die Spirale
function rolle(x,y,h,w,k){for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){var u=i/w;pu(x+i,y-j+sqrt(1-u*u)*w*.3-w*.3,T(C.rinde,.5-u*.3+ro(i/2,j/9,k)*.5,x+i+200,j+50))}for(j=-w*.34;j<=w*.34;j++)for(i=-w;i<=w;i++){var q=hypot(i/w,j/(w*.34));if(q<1){var a=atan2(j*3,i)/TAU;pu(x+i,y-h+j-w*.1,((q*2.6+a+3)%1)<.5?T(E.bast,.72-i/w*.16,x+i+90,j+30):DK[2])}}ka(x-w,y-h*.55,w*2+1,2,C.seil[4]);ka(x-w,y-h*.55+2,w*2+1,1,C.seil[1])}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h){br(x,2,x,-h,5,HO,.52,x+h|0,RU)}
var KLEIN={
 wald:[112,398,170,110,function(){var i;for(i=0;i<9;i++)br(-60+i*15,2,-60+i*15,-24-(i&1)*4,6,BB,.6,i,{spitz:5});br(-64,-14,64,-15,4,HO,.6,1);kl(0,-30,16,5,FA.pfad,{v:.5});br(0,-30,1,-54,3,E.eiche,.6,1);[[-6,-50],[7,-54],[0,-61],[-4,-42]].forEach(function(p,i){kl(p[0],p[1],5,3.6,TR?E.laubB:KT?E.tanne:E.laubA,{k:i,v:.7,rau:.15})});for(i=0;i<9;i++)br(-60+i*15+7,6,-60+i*15+7,-18-(i&1)*4,6,BB,.7,i+9,{spitz:5});br(-58,-7,72,-8,4,HO,.64,2);pfahl(-66,70);pfahl(66,70);ta(0,-98,150,32,Z1('wald1','wald2'),{k:12,schief:-.02})},1],
 abort:[2012,476,100,130,function(){var i,x,y;for(i=0;i<5;i++)br(-28+i*14,2,-28+i*14,-92,15,HF.brett,.44+hs(i,1,3)*.18,i,{zack:3});br(-20,-1,-20,-80,3,DK,.3,1);br(20,-1,20,-80,3,DK,.3,1);for(y=-7;y<8;y++)for(x=-7;x<8;x++)if(x*x+y*y<49&&(x-4)*(x-4)+(y+2)*(y+2)>34)pu(x-2,y-66,DK[0]);H.dach(0,-112,92,24,HF.dach,5,{oben:70,lage:9});
  // der Axtkopf kam von allein
  axt(38,-26,-2.85,34,15,1);for(i=0;i<4;i++)br(4,-38,-6+i*7,-50+i*8,1,HO,.2,i);ta(-2,-24,90,26,Z1('klo1','klo2'),B2(3,.04))},1],
 feiertag:[610,1292,220,110,function(){br(-52,3,-53,-40,9,HO,.5,1,RU);br(52,3,52,-40,9,HO,.44,2,RU);ta(0,-98,190,40,[[H.t('tag1'),2]],{k:31,schief:.02});ta(8,-56,150,28,[[H.t('tag2'),2]],B2(8,-.07))},1],
 haeuser:[236,716,80,150,function(){pfahl(0,126);[[-15,-118,3],[14,-112,0],[-13,-92,1],[15,-88,4],[-16,-66,2],[13,-63,1],[0,-138,2],[-12,-42,3],[14,-38,0]].forEach(function(p,i){var r=[HO,BB,C.rot,E.span,C.grau][p[2]];ka(p[0]-9,p[1],18,17,r[5]);ka(p[0]-9,p[1],3,17,r[6]);ka(p[0]+6,p[1],3,17,r[3]);kl(p[0],p[1]+8,3.4,3.4,DK,{v:.1,rau:0});br(p[0]-13,p[1]+3,p[0],p[1]-7,4,HF.dach,.6,i);br(p[0]+13,p[1]+3,p[0],p[1]-7,4,HF.dach,.4,i+9)});ta(0,-20,62,26,Z1('not1','not2'),B2(4,-.03))},1],
 blatt:[1340,694,70,70,function(){br(-16,2,-16,-22,4,HO,.5,1);br(16,2,16,-22,4,HO,.5,2);ka(-20,-62,40,34,KN[5]);br(-23,-63,23,-63,5,C.bronze,.7,1);br(-23,-29,23,-29,5,C.bronze,.5,2);br(-21,-63,-21,-29,5,C.bronze,.7,3);br(21,-63,21,-29,5,C.bronze,.5,4);kl(0,-47,7,10,E.laubA,{v:.7,rau:.2});ka(0,-54,1,20,E.laubA[3]);ta(0,-24,74,14,Z1('blatt'),B2(5))},1],
 vier:[548,772,70,60,function(){br(-14,2,-14,-10,5,HO,.5,1);br(14,2,14,-10,5,HO,.5,2);br(-22,-32,22,-32,42,BB,.7,3,{zack:3});kl(2,-28,8,7,C.rot,{v:.5,rau:.1});[[-6,-45],[0,-49],[6,-47]].forEach(function(p){br(p[0]*.8+2,-32,p[0]+2,p[1],4,C.rot,.5,p[0]+9)});br(-5,-28,-14,-34,4,C.rot,.5,5);ka(11,-34,4,4,C.rot[2]);ta(0,-14,72,13,Z1('vier'),B2(6,.03))},1],
 bein:[1822,796,110,60,function(){br(0,2,0,-16,28,E.eiche,.5,1,RU);kl(0,-16,14,5,HO,{v:.76,rau:.04});br(-6,-18,14,-50,9,HO,.7,2,RU);br(-6,-18,-10,-12,5,HO,.6,3,RU);kl(15,-51,8,6,LE,{v:.56,rau:.03});se(8,-50,24,-48,5,2);ta(0,-12,102,28,Z1('bein1','bein2'),B2(5,-.02))},1],
 stocher:[1140,1140,120,50,function(){br(-46,-3,30,-15,13,HO,.74,1,{rund:1});br(30,-15,54,-19,9,HO,.8,2,{spitz:0});for(var i=0;i<22;i++)ka(50+i,-20-i*.16,1,max(1,5-i*.25),HO[7]);spaene(90,14,3);ta(-6,-8,86,13,Z1('stocher'),B2(4,-.02))}],
 sarg:[1572,1268,130,60,function(){for(var y=-34;y<0;y++)for(var x=-52;x<=52;x++){var w=y<-26?46+(y+34):y<-17?52:52;if(abs(x)>w)continue;var e=x<-30?(x+52)*.7+3:22-(x+30)*.09;if(abs(y+17)>e*.76)continue;pu(x,y-14,T(HO,.62-(y+17)*.012+ro(x/22,y/1.8,4)*.4-(abs(y+17)>e*.76-2?.24:0),x+99,y+50))}[[-44,-17],[-30,-29],[-30,-5],[44,-26],[44,-8]].forEach(function(p){ka(p[0],p[1]-14,2,2,EI[6])});br(-20,-31,20,-31,3,HO,.24,1);br(-8,-37,-8,-25,3,HO,.24,2);ta(6,-12,102,28,Z1('sarg1','sarg2'),B2(9,.03))},1],
 fang:[1262,1306,140,60,function(){br(-22,-10,52,-24,24,C.rinde,.46,1,RU);scheibe(-24,-9,12,4);ta(20,-6,86,14,Z1('fang'),B2(7,-.02))},1],
 suppe:[772,1286,60,26,function(){kl(0,-6,16,8,HO,{v:.6,rau:0});kl(0,-10,14,4,E.span,{v:.8,rau:.1});br(5,-10,20,-21,3,HO,.74,1);ta(0,0,82,13,Z1('suppe'),B2(2))},1],
 geisel:[432,1244,70,50,function(){kl(0,-5,13,5,C.rot,{v:.6,rau:0});kl(0,-14,5,7,LE,{v:.7,rau:0});kl(0,-20,7,4,E.eiche,{v:.6,rau:.1});ka(-1,-26,2,4,E.eiche[3]);for(var i=-16;i<=16;i+=6)ka(i,-33,2,32,EI[i<0?5:3]);ka(-18,-35,38,3,EI[5]);ka(-18,-2,38,3,EI[3]);ta(0,2,62,13,Z1('geisel'),B2(3))},1],
 katapult:[410,986,60,30,function(){br(-16,0,14,-2,3,HO,.6,1);br(-12,-1,-2,-14,2,HO,.6,2);br(8,-2,-2,-14,2,HO,.5,3);br(-18,-8,14,-20,2,HO,.7,4);kl(15,-22,3.4,3,E.eiche,{v:.6,rau:0});kl(15,-25,2.4,2.6,LE,{v:.7,rau:0});se(-18,-8,-16,0,0,1)},1],
 schleif:[962,612,80,56,function(){br(-26,2,-18,-24,6,HO,.5,1,RU);br(26,2,18,-24,6,HO,.44,2,RU);br(-28,-4,28,-5,8,HO,.4,3);kl(0,-24,19,19,C.stein,{v:.56,rau:.02});kl(0,-24,12,12,C.stein,{v:.5,rau:.02});br(-24,-25,24,-25,5,EI,.5,4);br(24,-25,25,-13,4,EI,.5,5);br(25,-13,34,-13,4,HO,.7,6)}],
 zeh:[1180,836,60,50,function(){ka(-14,-20,10,16,LE[4]);ka(-14,-20,3,16,LE[5]);ka(-14,-6,24,7,LE[3]);ka(-14,1,24,1,LE[0]);ka(-14,-20,10,2,LE[5]);axt(22,-46,1.92,46,10,1);ka(5,1,6,2,C.rot[2])}],
 krumm:[1060,706,80,26,function(){for(var t=0;t<1;t+=.006){var x=-32+t*64,y=-3-sin(t*3.14)*16;for(var j=0;j<6+((t*40|0)&1)*2;j++)pu(x,y+j,T(EI,j<2?.8:.5,x+90,j+9))}br(-34,-6,-34,5,5,HO,.6,1);br(33,-6,33,5,5,HO,.6,2);ka(-1,-1,3,5,EI[2])}],
 loeffel:[1662,1204,100,40,function(){for(var i=0;i<60;i++){var u=zf(i,1,3)*2,h=(1-u*u)*22*hs(i,2,3);kl(u*36,-h,5,2.6,HO,{k:i,v:.7+zf(i,3,3)*.3,rau:.3})}br(-4,-22,14,-34,2,HO,.8,1);kl(-6,-20,4,3,HO,{v:.8,rau:0});ta(0,0,84,13,Z1('loeffel'),B2(4,.02))},1],
 termiten:[1786,1096,90,44,function(){kl(0,-10,24,13,E.span,{v:.5,rau:.14,unten:1});kl(3,-22,10,10,E.span,{v:.6,rau:.14});for(var y=-9;y<1;y++)for(var x=-4;x<5;x++)if(y>-5||x*x+(y+5)*(y+5)<20)pu(x-4,y,DK[1]);br(24,1,24,-22,3,HO,.5,1);ta(14,-36,90,13,Z1('konkurrenz'),B2(2,.03))},1],
 uhr:[1500,1112,90,40,function(){br(0,2,0,-11,40,E.eiche,.5,1,RU);kl(0,-11,20,8,HO,{v:.78,rau:.03});for(var i=0;i<8;i++){var a=i/8*TAU;ka(cos(a)*15,-12+sin(a)*5.6,2,2,C.rot[3])}br(0,-11,0,-32,3,HO,.6,2);for(i=0;i<13;i++)du(i,-11+i*.3,.5);ta(0,3,96,13,Z1('uhr'),B2(3))}],
 handschuh:[1080,1058,90,30,function(){[-26,-2,22].forEach(function(x,k){ka(x-6,-12,12,12,LE[4]);ka(x-6,-12,3,12,LE[5]);ka(x-6,-2,12,3,LE[2]);for(var i=0;i<4;i++)if(i!==[3,1,0][k])ka(x-6+i*3.2,-19-(i%3),2,8,LE[5]);else ka(x-6+i*3.2,-13,2,2,C.rot[2]);ka(x+6,-9,4,4,LE[4])});ta(0,3,88,13,Z1('handschuh'),B2(6,.02))}],
 wrong:[1846,1190,110,70,function(){fels(0,-14,26,17,5,.54);axt(34,-58,2.2,52,14,1);ta(-2,-8,80,14,Z1('stein'),B2(3,-.03))}],
 schatten:[1900,1296,70,70,function(){kl(4,-3,26,7,FA.pfad,{v:.5});br(0,0,0,-54,8,HO,.55,1);ta(0,-48,58,28,Z1('grab1','grab2'),B2(5));kl(-14,-4,4,3,E.laubA,{v:.7,rau:.2})},1],
 keile:[1112,972,60,22,function(){br(-20,-3,-4,-6,8,EI,.6,1,{spitz:12});br(-8,2,10,0,8,EI,.55,2,{spitz:12});br(8,-4,28,-11,5,HO,.66,3,{rund:1});kl(28,-13,6,8,HO,{v:.6,rau:.03})}],
 seil:[560,672,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)ka(cos(a)*r,-8+sin(a)*r*.42-(16-r)*.2,2,3,C.seil[(a*9|0)%3+2]);se(14,-6,28,0,3,3)}],
 boot:[1420,1194,60,30,function(){kl(0,-1,22,6,E.wasser,{v:.5,rau:.12});br(-13,-5,13,-5,7,C.rinde,.5,1,{zack:3});br(0,-7,0,-24,2,HO,.7,2);kl(5,-17,5,6,TR?E.laubB:E.laubA,{v:.7,rau:.1})}],
 eimer:[1510,640,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)pu(x,-y,T(y%14<3?EI:HO,.6-x*.02,x+20,y));kl(0,-21,11,5,E.span,{v:.8,rau:.1});for(var a=0;a<3.1;a+=.08)pu(-cos(a)*11,-20-sin(a)*9,EI[5])}],
 stiel:[1620,772,60,14,function(){br(-26,-2,-4,-6,5,HO,.66,1,{rund:1,zack:5});br(2,-5,24,-2,5,HO,.6,2,{rund:1,zack:5})}],
 pilz:[1880,640,50,18,function(){[[-10,6],[0,9],[9,5]].forEach(function(p){ka(p[0]-1,-p[1],3,p[1],KN[5]);kl(p[0],-p[1]-1,6,4,C.rot,{v:.6,rau:0,unten:-p[1]+1});pu(p[0]-2,-p[1]-2,KN[6]);pu(p[0]+2,-p[1]-3,KN[6])})}],
 zapfen:[260,1040,40,14,function(){[[-7,-4],[6,-3]].forEach(function(p,k){for(var i=0;i<5;i++)kl(p[0]+i*2-4,p[1],2.6,4-abs(i-1.6),C.rinde,{v:.5+(i&1)*.24,rau:.1,k:i+k})})}],
 finger:[688,1150,40,22,function(){ka(-7,-17,15,17,EI[3]);ka(-5,-15,11,14,E.wasser[4]);ka(-5,-15,3,14,E.wasser[5]);ka(-1,-12,3,9,KN[5]);ka(-1,-12,3,2,KN[6]);ka(-8,-19,17,3,HO[6])},1]};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.2)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&y>420&&abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=round(zf(n,S.s,61)*30);y+=round(zf(n,S.s,62)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+50,(q[2]+60)>>1,q[3]+26,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: liegende Stämme und Stümpfe am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[70,340,650,1340,1650,1970].forEach(function(x,i){x+=round(zf(i,S.s,70)*90);if(S.w===2&&i>4||S.w===4&&!i)return;L.push({x:x,y:1446,male:function(g){var B=H.zeichnung(340,140,170,116,function(){if(i%3===0){br(-150,-4,90,-26,46,E.eiche,.36,i,RU);scheibe(94,-27,23,i+2,.56)}else if(i%3===1){for(var a=0;a<5;a++)balken((a-2)*20,-6,(a-2)*42,8,18,.34,a);br(0,6,0,-42,100,E.eiche,.36,i,RU);kl(0,-42,50,18,HO,{v:.6,rau:.04,k:i});for(a=0;a<TAU;a+=.03)for(var q=8;q<46;q+=7)du(cos(a)*q,-42+sin(a)*q*.36,.84)}else{scheibe(-40,-10,30,i+4,.56);scheibe(18,-6,26,i+7,.52);scheibe(-10,-46,24,i+9,.58)}
  for(var j=0;j<24;j++)for(var a=0,h=8+hs(i,j,3)*18,w=zf(i,j,4)*1.3;a<h;a++)pu(-146+j*12.6+w*a+w*a*a/h*.4,4-a+a*a/h*.3*abs(w),FA.gras[min(5,a/h*4.6|0)])},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: zwei Waren, jede mit eigenem Umriss, höchstens 108 × 74 ──
function haufenbild(g,f){var B=H.zeichnung(112,88,56,76,f,{});g.drawImage(B.c,-B.ax,-B.ay)}
// Stämme zwischen zwei Pfosten; leer bleiben Lagerhölzer, Borke und ein Zweig
function staemme(g,f){haufenbild(g,function(){var i,R=[[4,0],[3,1],[2,2]];br(-46,3,46,3,6,HO,.44,1,{zack:3});br(-38,-4,44,-6,5,HO,.36,2,{zack:3});if(!f){for(i=0;i<9;i++)br(-34+i*8,2-(i%3)*3,-26+i*8,1-(i%2)*4,3,i%3?C.rinde:E.bast,.5,i);br(-10,-4,14,-8,3,E.eiche,.6,3,RU);kl(15,-9,4,3,E.laubA,{v:.7,rau:.2})}
 else R.forEach(function(q,r){for(i=0;i<(f===2?q[0]:r?0:3);i++)klotzholz(-33+(f===2?0:4)+i*21+r*10.5,-9-r*18.5,10.6-(i*3+r)%2,i+r*5+1,9)});if(f===1)klotzholz(-8,-27,10,8,9);br(-49,6,-47,-54,6,HO,.56,4,RU);br(48,6,47,-54,6,HO,.44,5,RU);if(f===2)se(-46,-50,46,-50,-14,3)})}
// Rinde: Rollen stehen, Platten liegen davor
function borke(g,f){haufenbild(g,function(){var i;br(-44,4,44,4,6,HO,.46,1,{zack:3});if(f===2){[[-30,40],[-10,46],[11,43],[31,38]].forEach(function(p,i){rolle(p[0],-6,p[1],10,i)});[[-20,34],[2,32],[22,36]].forEach(function(p,i){rolle(p[0],2,p[1]-10,10,i+5)});platten(0,5,3)}
 else if(f===1){rolle(-24,-4,38,10,1);rolle(-2,-2,32,10,2);platten(18,4,2)}else{se(-26,2,6,0,4,3);for(i=0;i<7;i++)br(-30+i*10,2-(i&1)*4,-23+i*10,-(i%3)*3,4,i&1?E.bast:C.rinde,.54,i)}
 function platten(x,y,n){for(var j=0;j<n;j++)for(var a=0;a<5;a++)for(var i=-28;i<=28;i++){if(abs(i)>26+zf(a,j,3)*5)continue;pu(x+i+j*3,y-j*5-a+abs(i)*abs(i)/300,T(a>2?E.bast:C.rinde,.58-i/140+ro(i/7,a,j)*.4-(a?0:.16),i+90,j*7+a))}}})}

// ── Bewegtes: Bild 0 = Ruhelage ──
// Der Riese: fast durch, hält noch. Die Kerbe zeigt nach rechts zum Kreidekreuz, geneigt ist er nach links zur Hütte
var BIEG=166;      // unter der Krone; bei der Tanne hängt sie tiefer
function riese(ab){var i,x,y,k=S.s%60,B=[],lb=TR?E.laubB:E.laubA;
 if(!KT&&!ab){for(i=0;i<8;i++)B.push([-8+(i-3.5)*33,-304+(i&1)*14,36,32]);krone(B,lb,k,.34);ast(-22,-216,-112,-296,20,E.eiche,k);ast(4,-206,96,-294,19,E.eiche,k+1);ast(-60,-250,-70,-300,9,E.eiche,k+3);ast(52,-250,54,-300,9,E.eiche,k+4)}
 stamm(372,41,E.eiche,k,-18,GN);
 if(ab){for(y=-372;y<ab;y++)for(x=-70;x<70;x++)if(y>-300)pu(x,y,0)}
 else if(KT)for(i=4;i>=0;i--){var yt=-478+i*48,w=78+i*19,hh=80;for(x=-w;x<=w;x++){var u=x/w,a=abs(u),z=abs(((x+k*3+i*5)%15+15)%15-7)/7,un=yt+hh*(.66+.3*pow(a,1.5))+z*11-a*6,ob=yt+hh*pow(a,1.2)*.8;if(-14+x<-168||-14+x>168)continue;for(y=floor(ob);y<un;y++)pu(-14+x,y,T(E.tanne,.52-u*.24+(un-y)/hh*.12-(y-yt<hh*.3?.18:0)+(rau(x/2.6+90,(y-abs(x)*.5)/6+190,k+i)-.5)*.42+(un-y<4?.12:0),x+400,y+600))}}
 else{B=[[-8,-352,52,30],[-64,-348,42,30],[52,-350,42,30]];for(i=0;i<11;i++)B.push([-7+(i-5)*23.4,-318-(5-abs(i-5))*3+(i%2)*20,33,25]);krone(B,lb,k+20,.6)}
 // Fallkerbe rechts, ganz offen: Man sieht hindurch. Links hält ein Rest
 for(x=-20;x<60;x++){var tx=(x+20)/62,o=-66-pow(max(0,tx),.9)*42,m=-62+tx*2,rd=39-zf(x,1,4)*2;for(y=floor(o)-7;y<m+9;y++){if(x>rd){if(y>o-7&&y<m+9&&x<60)pu(x,y,y>=o&&y<m||x>43?0:DK[2]);continue}pu(x,y,y>=o&&y<m?0:y<o?T(E.span,.5+ro(x/9,y/2,3)*.4+(y<o-5?-.2:0),x+90,y+200):T(E.span,y>m+6?.34:.86-x/300+ro(x/11,y/2,3)*.3,x+90,y+200))}}
 for(i=0;i<6;i++)br(-14+i*5,-60,-12+i*5,-68-hs(i,1,6)*9,3,HO,.86,i,{spitz:5});
 // Keile, drei Hiebe zu viel, Pflaster
 br(4,-66,34,-72,9,EI,.62,1,{spitz:14});br(34,-72,48,-75,11,HO,.62,2);for(i=0;i<3;i++)br(-38,-126-i*17,-18,-118-i*17,5,HO,.76,i,{spitz:4});
 br(-26,-200,22,-172,15,KN,.72,3);br(22,-200,-26,-172,15,KN,.8,4);kl(-2,-186,7,5,C.rot,{v:.5,rau:.3});ta(-2,-162,66,15,Z1('pflaster'),B2(3,.05))}
function leben(b){szene(b);var L=[],D=S.D;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:round(x-ax),y:round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Der Riese neigt sich ein Stück und besinnt sich: Über BIEG rückt jede Zeile nach links, oben am meisten. Nur dieses Stück ist bewegt, das ganze Bild wäre zu teuer
 var R=null,ri=D[2],W=334;L.push({x:ri.x-172,y:0,b:W,h:BIEG,n:8,fps:5,pause:3.2,male:function(g,i){if(!R)R=H.zeichnung(W,ri.y+30,172,ri.y,function(){riese()},{umriss:2,schnee:b.schnee?6:KT?3:0}).c;var q=[0,2,5,8,10,9,6,3][i];for(var y=0;y<BIEG;y++)g.drawImage(R,0,y,W,1,-round(q*pow((BIEG-y)/BIEG,1.4)),y,W,1)}});
 // Säge ohne Säger
 var a=S.L[0];teil(a.x-4,a.y-54,36,140,16,76,6,12,1.1,false,function(i){var q=[0,5,9,4,-3,-6][i],e=[0,1,-1,1,-1,1][i];saege(4+e,-66+q,4,46+q,11)},1);
 // Späne im Wind
 [[S.L[1].x+70,S.L[1].y-34,2.2]].forEach(function(p,k){teil(p[0],p[1],84,40,6,28,8,8,p[2],false,function(i){if(i)for(var j=0;j<9;j++){var q=(i/8+hs(j,k,2)*.3);if(q<1)ka(q*74,-hs(j,k,3)*18-sin(q*3.1+j)*8+q*10,1+(j%3),1+((i+j)&1),E.span[5+(j&1)])}})});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'woodcutter',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){an(h);szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;TR=FA===FASS['trocken'];KT=FA===FASS['kalt'];GN=!TR&&!KT;BIEG=KT?166:140;HF=H.FASSUNG[S['fn']];var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);kahlschlag(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'logs',x:796,y:1040,r:40,male:function(g,f,h){an(h||H);staemme(g,f)}},{w:'bark',x:936,y:1034,r:34,male:function(g,f,h){an(h||H);borke(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,kz=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:729,y:312,r:210,farbe:f,kraft:k},{x:kz.x+63,y:kz.y-90,r:320,farbe:f,kraft:k}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
