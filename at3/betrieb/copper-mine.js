// WAS DIE DATEI TUT: Kampfbild „Copper Mine“ (RZ12, RAUBZUG_FAHRPLAN.md): Alles wird grün, auch die Leute. Strich, Maßstab und Licht wie das Musterbild iron-mine.js (RZ11).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Abbauwand und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben, Farbreihen dunkel → hell). Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: Abbau in vier Stufen (wand, sohle(i,x) = Oberkante der Sohlen), türkis angelaufen, mit Kupferadern; Fuß der Wand bei fuss(x), also hinter der Kampffläche
//  Arbeitsweg: Stufen → große Rutsche → Weg → Verladerutsche → Erzhaufen → Karren. Das grüne Rinnsal läuft vom Stollen am Waschbecken vorbei bis zum unteren Rand (bach).
//  Kleinkram: KLEIN, jedes mit fester Stelle; rund drei Viertel liegen je Mine da (Seed). Drei Fassungen: grün, trocken (Sandfels, Dornbusch), kalt (blaugrauer Fels, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 patina:F('0f2d2a 1b423c 295850 3b7064 52897a 6ea292 93bcab bedaca'),malachit:F('0f2a1e 1a4330 265d42 357a56 4b9469 6cae82 97cba3'),
 kupfer:F('2c120a 4b2010 6f3319 944a25 b76635 d28750 e9ad78 f8d6ac'),
 bach:F('12362f 1a4a3f 255f50 347664 4a8f79 69a890 92c4ab cdeada'),kruste:F('3f7a69 5e9682 82b39d a9cfb9 d2eada'),
 ocker:F('4a3113 624218 79541f 90682c a67c3c ba9150 cca86d dec394'),
 pfad:F('2a1f15 3a2c1d 4a3926 5a4730 6a553b 7a6448 8c7559 a08a6e'),
 see:F('17302f 20423f 2c5651 3c6d65 54887c 83aa9b'),dunkel:F('050706 0a0f0d 101815 17221d 22302a 303f37'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),flamme:F('0f5a3a 1c8a52 3cbf6c 7be08e c4f5b4 f6ffe0'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565')};
var FASS={
 gruen:{fels:F('241f1c 39322d 504740 685d53 81756a 998c80 b1a597 cabfb0'),schotter:F('3a2b1a 4b3923 5c482e 6e573a 806748 927958 a68e6d bca688'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),fern:['6d8797','536d7c','43545c']},
 trocken:{fels:F('2f2118 4a3423 674a32 856343 a07c56 b9966e cfaf88 e2c7a3'),schotter:F('4c351d 624626 775733 8b6943 9d7b54 af8f69 c1a582 d4bd9e'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),pfad:F('3e2a18 513922 65492e 785a3c 8a6c4c 9c7f5f b09576 c5ad90'),fern:['c9a078','a97d59','84604a']},
 kalt:{fels:F('1f232a 323943 48515d 616b77 7c8691 97a1aa b3bbc2 cfd5d9'),schotter:F('302a22 413a30 53493d 65594b 776a5a 8a7d6c 9e9282 b4a99a'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),fern:['a3b2c4','8595a9','64748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(12),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var tor=j(322,10),L=[
  {typ:'becken',x:j(520,12),y:j(580,8),r:54,mb:380,mh:260},
  {typ:'lader',x:j(610,6),y:j(1064,6),r:50,mb:360,mh:280},
  {typ:'faesser',x:j(872,10),y:j(484,8),r:38,mb:240,mh:200},
  {typ:'sockel',x:j(1250,12),y:j(532,8),r:40,mb:240,mh:260},
  {typ:'ofen',x:w===4?j(470,8):j(300,10),y:w===3?j(1010,8):w===4?j(1172,8):j(1120,12),r:48,mb:320,mh:300},
  {typ:'leck',x:j(1700,28),y:j(930,10),r:36,mb:260,mh:200},
  {typ:'block',x:j(300,20),y:j(925,10),r:34,mb:240,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Wand und außerhalb der Kampffläche
 var D=[{typ:'tor',x:tor,y:372,mb:440,mh:400},{typ:'waschen',x:646,y:372,mb:320,mh:330},{typ:'rutsche',x:1000,y:380,mb:560,mh:400},{typ:'turm',x:1282,y:374,mb:380,mh:510},{typ:'tafel',x:1500,y:368,mb:280,mh:240},{typ:'krank',x:1734,y:370,mb:320,mh:330},{typ:'halde',x:1976,y:384,mb:330,mh:300}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=478+z()*40;y<(w===3?1180:1350);y+=120+z()*90){var o={typ:[['tot','stumpf','fels','baum','tot','stumpf'],['fels','stumpf','fels','stumpf','stumpf','fels']][y<655?1:0][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*140),y:Math.round(y),mb:260,mh:400},v=D[D.length-1];if((o.typ==='tot'||o.typ==='baum')&&(v.typ==='stumpf'||v.typ==='fels')&&Math.abs(v.x-o.x)<130)D.pop();D.push(o)}}      // kein Stumpf im Geäst
 D.forEach(function(o,i){o.k=s+900+i*77});
 // Rinnsal vom Stollen, zweimal geglättet; dazu der Überlauf des Waschbeckens
 var q=[[tor,366],[tor+8,430],[tor+52,520],[tor+34,610],[j(396,10),700],[j(440,8),800],[j(420,8),900],[j(462,6),1000],[j(440,8),1110],[j(486,10),1230],[j(430,20),1330],[j(470,20),1450]],e=[[L[0].x-60,L[0].y+4],[L[0].x-90,L[0].y+44],[404,706]];
 if(w===4)q=q.slice(0,5).concat([[300,770],[170,810],[40,850]]);      // See links: das Rinnsal biegt dorthin ab
 function glatt(P){for(var n=0;n<2;n++){var Q=[P[0]];for(var i=1;i<P.length;i++){var a=P[i-1],b=P[i];Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}Q.push(P[P.length-1]);P=Q}return P}
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,z:z(),bach:glatt(q),arm:glatt(e),weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+7*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
function gipfel(x){return 44+(rau(x/210,4,S.s)-.5)*56+(rau(x/46,5,S.s)-.5)*18+(rau(x/12,6,S.s)-.5)*9+10*Math.cos(x/330)}
// Sohle i (0 oben bis 2 unten): Hinterkante der begehbaren Stufe. Springt alle paar Schritte, die Seiten liegen näher und darum tiefer
function sohle(i,x){var u=(x-1040)/1040,q=x+(rau(x/9,i,S.s+4)-.5)*7,g=Math.floor((q+i*83)/(190+i*30));return[116,188,262][i]+u*u*12+(hs(g,i,S.s+5)-.5)*[24,24,18][i]+(rau(x/24,i,S.s+6)-.5)*6}
var TIEF=[13,17,21];
function abstand(L,x,y){var d=1e9;for(var k=1;k<L.length;k++){var p=L[k-1],q=L[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy||1);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}return d}
// Weg vom Fuß der großen Rutsche zur Verladerutsche
function wegpunkt(t){var a=[1168,386],b=[1130,660],c=[900,720],d=[700,1120],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Horizont und Abbauwand ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
// Felsblöcke: Abstand zur nächsten und zweitnächsten Mitte, die Mitten stehen in Tabellen
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil((hoch||480)/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i,u=x-X[o],v=y-Y[o],d=Math.max(Math.abs(u)+Math.abs(v)*.55,Math.abs(v)+Math.abs(u)*.35);d*=d;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}
function wand(b){var s=S.s,gr=bloecke(64,58,s+20,760),kl=bloecke(23,17,s+30,760),A=[0,0,0,0],K=[0,0,0,0],k1=kachel(256,4,s+40),kalt=!!b.schnee||FA===FASS.kalt,tr=FA===FASS.trocken;
 for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x),so=[sohle(0,x),sohle(1,x),sohle(2,x)],fahne=rau(x/5.5,1,s+52),nass=rau(x/70,2,s+53),dt=Math.abs(x-S.tor);
  for(var y=Math.floor(o);y<u;y++){var i=y<so[0]?0:y<so[1]?1:y<so[2]?2:3,kante=i?so[i-1]+TIEF[i-1]:o,c,v,d;
   if(i&&y<kante){d=y-so[i-1];v=.6+(k1.a[(y*3&255)*256+(x&255)]-.5)*.3-(d<5?.34-d*.05:0)+(kante-y<2.5?.2:0);var qs=rau(x/22,y/9,s+60+i)+(hs(x>>1,y>>1,58)-.5)*.12;      // begehbare Sohle: Abraum, hinten im Schatten, vorn helle Kante
    c=kalt&&qs>(b.schnee?.4:.62)-(d<6?.1:0)?T(E.schnee,.72-(d<4?.3:0),x,y):!tr&&!kalt&&qs>.66?T(FA.gras,v-.1,x,y):T(qs<.2?E.patina:qs<.46?FA.schotter:E.ocker,v,x,y);P(x,y,c);continue}
   var unten=i<3?so[i]:u,ab=y-kante,wx=x+(rau(x/30,y/34,s+1)-.5)*16,wy=y+(rau(x/40,y/26,s+2)-.5)*18+i*137;gr(wx,wy,A);kl(wx+7,wy,K);
   v=.52+(A[3]-.5)*.3-A[1]*(A[3]*2.6%1-.1)*.4-A[2]*.2+(K[3]-.5)*.17-K[2]*.12-K[1]*(K[3]*5%1-.4)*.2+k1.l[(y&255)*256+(x&255)]*.16;if(A[0]<.05)v-=.3;else if(A[0]<.1)v-=.1;if(K[0]<.07)v-=.09;
   if(rau((x+y*.4)/2.4,(y-x*.4)/30,s+70)>.8)v-=.12;      // Hackspuren
   v+=.06-(i<3?.05:0)+(i-1.5)*.03;if(ab<3)v+=.2;else if(ab<7)v+=.07;if(unten-y<10)v-=.016*(10-(unten-y));if(i===0&&ab<4)v+=.06;
   var ad=rau((x+y*1.1)/170,(y+x*.16)/26,s+50),pa=rau(x/190,y/90+i*.8,s+54)*.7+rau(x/40,y/34+i*3,s+55)*.3+(A[3]-.5)*.07+(hs(x>>1,y>>1,56)-.5)*.05,fl=fahne+nass*.34-ab/260+(hs(x>>1,y>>1,54)-.5)*.1;
   if(ad>.735)c=T(E.kupfer,v+.02+(hs(x,y,57)>.985?.4:0),x,y);
   else if(ad>.7&&hs(x>>1,y>>1,51)<.6)c=T(E.malachit,v,x,y);
   else if(pa>.53||fl>.92)c=T(pa>.76?E.malachit:E.patina,v+(fl>.9?.08:0),x,y);
   else if(pa<.2)c=T(E.ocker,v-.1,x,y);
   else c=T(FA.fels,v,x,y);
   if(i===0&&ab<5+rau(x/9,1,s)*8){var q=rau(x/14,y/9,s+61);if(kalt&&q>.2)c=T(E.schnee,.74-ab*.03,x,y);else if(!tr&&q>.36)c=T(FA.gras,.66-ab*.03+(hs(x,y>>1,3)-.5)*.3,x,y)}
   P(x,y,c)}}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,W=[];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=40;i++)W.push(wegpunkt(i/40));W.push([880,1150],[1020,1180]);
 var la=S.L[1],be=S.L[0],of=S.L[4],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=50+rau(x/70,y/60,s+1)*34-abstand(W,x,y);pf=Math.max(pf,104-Math.hypot((x-la.x-90)*.62,(y-la.y)*1.5),80-Math.hypot((x-of.x)*.7,(y-of.y)*1.4));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);                                                                                          // Trampelpfad und Straße
  var ra=Math.min(x,B0-x)/300,ru=(Z0-y)/210;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.24+Math.max(0,1-ru)*.2-.04-(FA===FASS.trocken?.1:0);      // Bewuchs: wenig, Kupfer mag keine Wurzeln
  fe[2][o]=rau(x/210,y/100,s+5)*.68+rau(x/60,y/34,s+6)*.32+Math.max(0,1-Math.hypot((x-440)/330,(y-660)/340))*.1;        // angelaufener Fels
  fe[3][o]=rau(x/200,y/110,s+7)*.6+rau(x/52,y/30,s+8)*.4+Math.max(0,1-Math.hypot((x-1180)/330,(y-400)/150))*.3+Math.max(0,1-Math.hypot((x-1940)/300,(y-400)/190))*.42;      // Abraum
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11;                                                 // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;
  var ba=10+(y-360)/190+Math.max(0,(404-y)*.16)+rau(x/50,y/40,s+16)*7-abstand(S.bach,x,y);ba=Math.max(ba,8-abstand(S.arm,x,y));fe[7][o]=Math.max(-60,ba)}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(74,40,s+70,1700),A=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.schotter,na=z[5]>-59?z[5]+(rau(x/75,y/75,s+80)-.5)*76:-99,ba=z[7]+(a1-.5)*4+(a2-.5)*11;
   if(na+fr*22>0){m=5;r=na<30+a1*26?E.bach:E.see;v=.34+(na<16?.2:.05)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.2:0)+(a1-.5)*.16;if(na+fr*22<5){r=E.kruste;v=.72}}
   else if(ba>0){m=5;r=E.bach;var fl=rau((x+Math.sin(y/23)*7)/4.2,y/21,s+17);v=.36+Math.min(.12,ba*.012)+(fl-.5)*.42;if(fl>.8)v+=.3;if(ba<2.6)v-=.24}
   else if(ba>-6.5){m=7;r=E.kruste;v=.62+l1*.4+(ba>-2.5?.14:-.06)+(a3-.5)*.2}
   else if(ba>-17+a2*7){m=4;r=E.ocker;v=.3+l1*.3+l2*.2+(-6.5-ba)*.012}
   else if(z[0]+fr*24>0){m=1;r=FA.pfad||E.pfad;v=.52+l1*.24+l2*.36+(a3-.5)*.1}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[2]+fr*.1>.655){m=3;pl(x+a2*9,y*1.05,A);var pt=A[3]*.7+rau(x/60,y/36,s+18)*.6+(a1-.5)*.24;r=pt>.5?E.patina:FA.fels;v=(pt>.5?.44:.52)-A[1]*.1-A[2]*.13+(A[3]-.5)*.1+l1*.14+(a3-.5)*.06;if(A[0]<.045)v-=.2;else if(A[0]<.09&&pt>.42){r=E.patina;v+=.1}}
   else if(z[3]+fr*.3>.66){m=4;r=E.ocker;v=.44+l1*.3+l2*.34+(a3-.5)*.12}
   else v=.47+l1*.3+l2*.44+l3*.07+(a3-.5)*.09;
   if(schnee&&m!==5&&m!==7&&z[7]<-24&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08;else if(m===3)v+=.07}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function bohle(cx,cy,l,w,dr,k,v){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(rau(a/9+k,e/4,k)<.24||l/2-Math.abs(a)<hs(e+20,k,2)*5)continue;P(x,y,T(H.C.holz,v+(rau(a/26,e/2,k+1)-.5)*.3+(e<-w/2+1.6?.13:e>w/2-1.8?-.2:0),x,y));if(e>w/2-1.6){ton(x+1,y+1,.7);ton(x+1,y+2,.8)}}}
function misch(x,y,c,a){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,d=Z[o],e=1-a;Z[o]=pack((d&255)*e+(c&255)*a|0,(d>>8&255)*e+(c>>8&255)*a|0,(d>>16&255)*e+(c>>16&255)*a|0)}
// barfuß und grün: Ballen, Ferse, Zehen; w = Laufrichtung
function sohlen(P,a0,a1){var i,n=0,l=0;for(i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);var s=0;for(i=1;i<P.length;i++){var p=P[i-1],q=P[i],d=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/d,uy=(q[1]-p[1])/d;for(var t=0;t<d;t+=25,n++,s+=25){var x=p[0]+ux*t-uy*(n&1?6:-6),y=p[1]+uy*t+ux*(n&1?6:-6),a=a0+(a1-a0)*s/l;if(mat(x,y)===5||mat(x,y)===9)continue;
  for(var e=-6;e<=6;e+=.6)for(var f=-3;f<=3;f+=.6){var br=e>1?3:e<-3?2.2:1.7;if(Math.abs(f)<br&&(e<4.6||Math.abs(f)<2)&&hs(x+e*2|0,y+f*2|0,6)>.2)misch(x+ux*e-uy*f,y+uy*e+ux*f,E.patina[4],a*.55)}for(f=-2;f<3;f++)misch(x+ux*(7.6-Math.abs(f)*.5)-uy*f*1.5,y+uy*(7.6-Math.abs(f)*.5)+ux*f*1.5,E.patina[5],a)}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,dx,dy,n,s=S.s;
 // Karrenspuren neben dem Weg, in der Mitte des Platzes fast weg
 for(i=0;i<1500;i++){t=i/1500;p=wegpunkt(t);q=wegpunkt(Math.min(1,t+.01));dx=q[0]-p[0];dy=q[1]-p[1];n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;for(j=-1;j<2;j+=2){x=p[0]-dy*25*j;y=p[1]+dx*22*j;m=mat(x,y);if(m===9||m===5||rau(t*40,j+3,s)<.22)continue;for(var e=-3;e<=3;e++)ton(x+(Math.abs(dy)>.6?e:0),y+(Math.abs(dy)>.6?0:e),e<-1?.72:e<2?.8:1.1)}}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(mat(x,y)!==5&&rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Pfützen: beim Trocknen bleibt Ring um Ring stehen
 (S.PF=[[1130,930,58,21],[1540,800,66,23],[930,600,40,15],[1400,1180,62,21],[760,900,46,16],[1040,1300,80,22],[1800,1130,54,19]]).forEach(function(p,k){if(mat(p[0],p[1])===5||hs(k,s,42)<.14||b.schnee&&k%2)return;p[4]=1;oval(p[0],p[1],p[2]*1.5,p[3]*1.65,function(x,y,u,v){var r=Math.hypot(u*1.5,v*1.65)+(rau(x/19,y/10,k+30)-.5)*.5+(hs(x>>1,y>>1,k)-.5)*.03,w=u+v>0?.1:-.08,c;if(r>1.4)return;
  if(r<.66){c=T(E.bach,.4+(y-p[1])/p[3]*.16+(rau(x/26,y/5,33)-.5)*.6,x,y);MAT[y*B0+x]=5}else if(r<.76)c=T(E.malachit,.42-w,x,y);else if(r<.86)c=T(E.kruste,.66+w,x,y);else if(r<.95)c=T(E.patina,.6+w,x,y);else if(r<1.04)c=T(E.ocker,.7+w,x,y);else if(r<1.1)c=T(E.kruste,.2+w,x,y);else{ton(x,y,.78+(r-1.1)*.6);return}P(x,y,c)})});
 // Splitter überall, Brocken am Rand und am Fuß der Wand
 for(i=0;i<15000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.2);ton(x+1,y,1.12);ton(x+1,y+1,.76);ton(x+2,y+1,.8)}else{ton(x,y,.76);ton(x+1,y,.82)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(mi<z()*1.05)continue;m=mat(x,y);if(m>4)continue;kiesel(x,y,1.6+z()*(mi>.8?4.4:2.6),i%5===0?E.patina:i%3?FA.schotter:FA.fels,i)}
 for(x=6;x<B0;x+=9+z()*20){y=fuss(x)+z()*13;if(Math.abs(x-S.tor)<62)continue;kiesel(x,y,4+z()*8,z()<.3?E.patina:z()<.12?E.kupfer:FA.fels,x|0)}
 // Steine im Rinnsal und an seinem Rand, unten grün angelaufen
 for(i=0;i<70;i++){p=S.bach[1+(z()*(S.bach.length-2)|0)];x=p[0]+(z()-.5)*54;y=p[1]+(z()-.5)*50;if(mat(x,y)===9||y>1430||S.R.nass(x,y)>-20&&S.w>1)continue;kiesel(x,y,2+z()*4.4,i%3?E.patina:FA.fels,i+200)}
 // Bohlenstege über das Rinnsal: zwei zum Gehen, einer durchgebrochen
 if(S.w!==4)[[752,0],[1226,0],[1004,1]].forEach(function(q,k){var a=S.bach[0];S.bach.forEach(function(p){if(Math.abs(p[1]-q[0])<Math.abs(a[1]-q[0]))a=p});if(S.w>1&&S.R.nass(a[0],a[1])>-40)return;for(j=0;j<4;j++){if(q[1]){bohle(a[0]-24,a[1]-10+j*9,30,8,.22+j*.05,k*9+j,.44);if(j%2)bohle(a[0]+25,a[1]-8+j*9,26,8,-.2,k*9+j+4,.44)}else bohle(a[0]+(z()-.5)*10,a[1]-14+j*10,88+z()*14,9,(z()-.5)*.1,k*9+j,.42+z()*.14)}});
 // Erzkrümel vom Karren gefallen, längs des Wegs
 for(i=0;i<90;i++){p=wegpunkt(z());x=p[0]+(z()-.5)*110;y=p[1]+(z()-.5)*30;if(mat(x,y)<5)kiesel(x,y,1.4+z()*2,i%3?E.patina:E.kupfer,i+50)}
 // barfuß aus dem Bach zum Waschplatz, vom Sockel ins Krankenzimmer
 sohlen([[470,860],[610,700],[668,540],[652,404]],1,.6);var so=S.L[3];sohlen([[so.x+44,so.y-2],[1340,446],[1490,424],[1630,436],[1712,394]],1,.6);
 // Büschel auf dem Bewuchs, dazu einzelne in Ritzen
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%60))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 // mit dem Finger geschrieben
 finger('boden1',1450,900);finger('boden2',1490,930);
 function finger(t,x,y){if(mat(x,y)>4)return;var c=H.leinwand(160,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),80,2,16,'#000');var d=g.getImageData(0,0,160,24).data;for(var j=0;j<24;j++)for(var i=0;i<160;i++)if(d[(j*160+i)*4+3]>110)for(var e=0;e<4;e++)if(hs(i*2+e,j,8)>.18)misch(x-160+i*2+(e&1),y-20+j*2+(e>>1),E.patina[5+(e&1)],.8)}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v,r){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(r||FA.fels,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function wasser(x0,y0,b,h,k){for(var y=0;y<h;y++)for(var x=0;x<b;x++)H.punkt(x0+x,y0+y,T(E.bach,.5+(rau((x+x0)/13+40,(y+y0)/3+90,k)-.5)*.7-(y<3?.22:0),x+x0+200,y+y0+300))}
// Erz: Malachit und angelaufener Fels, hier und da blankes Kupfer
function erz(x,y,r,k){var q=k%5;if(r<3)H.klumpen(x,y,r,r*.8,q?E.patina:E.kupfer,{k:k,v:.56});else{fels(x,y,r*1.08,r*.9,k,.55,q===0?E.kupfer:q<3?E.patina:q===3?E.malachit:FA.fels);if(q&&q<4)for(var i=0;i<r*.4;i++){var a=x+(hs(k,i,1)-.6)*r*1.1,c=y+(hs(k,i,2)-.65)*r;H.punkt(a,c,E.kupfer[6]);H.punkt(a+1,c,E.kupfer[4])}}}
// Handabdruck: Ballen, vier Finger, Daumen; g = Größe
function hand(x,y,g,c,w,li){var a=Math.cos(w||0),s=Math.sin(w||0);function pk(u,v){if(li)u=-u;H.punkt(x+u*a-v*s,y+u*s+v*a,c)}var i,u,v;for(v=-3*g;v<=3.4*g;v+=.7)for(u=-3*g;u<=3*g;u+=.7)if(u*u/9+v*v/11<g*g&&hs(u*3|0,v*3|0,8)>.1)pk(u,v);for(i=0;i<4;i++)for(v=0;v<(i===1||i===2?6.4:5.2)*g;v+=.6)for(u=0;u<1.3*g;u+=.6)pk((-2.9+i*1.55)*g+u+(i-1.5)*v*.12,-3*g-v);for(v=0;v<4.4*g;v+=.6)for(u=0;u<1.4*g;u+=.6)pk(3*g+v*.6,.6*g-v*.7+u)}
// grüne Läufer von oben nach unten auf allem, was schon gemalt ist
function laeufer(x,y,h,k){for(var i=0;i<h;i++){H.punkt(x+(hs(i>>3,k,1)>.7?1:0),y+i,E.patina[i<h*.5?5:4]);if(i<h*.6)H.punkt(x+1,y+i,E.patina[3])}}
function text(t,x,y,g,c,s){H.wort(H.t(t),x,y,g,c,s)}
function tafel(x,y,b,h,L,o){H.schild(x,y,b,h,L.map(function(t){return[H.t(t),1]}),Object.assign({k:5,r:H.C.bleich},o))}

// ── Große Dinge ──
var DING={
 // Stollen: Grubenholz, Trockenmauer, roter Lappen, Strichliste wie am Posten der Weltkarte; das Wasser kommt grün heraus
 tor:function(d,b){var i,x,y,w=50,h=112;
  for(y=-h-12;y<5;y++)for(x=-w-6;x<=w+6;x++){var t=Math.max(Math.abs(x)/(w+6),1-(y+h+12)/(h+17)*1.02);H.punkt(x,y,T(E.dunkel,.06+(t>.7?(t-.7)*.8:0)+(y>-14?(y+14)*.022:0)+(rau(x/7+20,y/6+40,d.k)-.5)*.2,x+90,y+220))}
  [[24,70,.1],[34,86,.2],[43,101,.32]].forEach(function(q,i){var a=q[0],c=q[1],u=-14+i*6;br(-a,u,-a+1,-c,6+i*2,H.C.holz,q[2],i,{rund:1});br(a,u,a-1,-c,6+i*2,H.C.holz,q[2]-.04,i+3,{rund:1});br(-a-6,-c-3,a+6,-c-3,7+i*2,H.C.holz,q[2]+.05,i+6,{rund:1})});
  for(y=-26;y<6;y++){var q=(y+26)/32,l=7+q*12;for(x=-l-3;x<=l+3;x++)if(y<2||hs(x>>1,y,3)>.4)H.punkt(x+3+q*4,y,Math.abs(x)>l?E.kruste[1+(q*3|0)]:T(E.bach,.2+q*.3+(rau(x/3.4+50,y/9+60,d.k)-.5)*.6,x+90,y+90))}
  for(var s=-1;s<2;s+=2)for(var r=0;r<8;r++)for(i=0;i<4-r*.36;i++){var bx=s*(80+i*25+(r%2)*9);quader(bx+(hs(r,i,s+3)-.5)*4,-7-r*15,13.5+(hs(r,i,s+4)-.5)*4,7.6,d.k+r*9+i+(s>0?70:0),.52+(hs(r,i,s+9)-.5)*.22-(s>0?.05:0),hs(r,i,s+12)<.26?E.patina:null)}
  for(i=0;i<8;i++)br(-84+i*24,-h-18-hs(i,1,d.k)*5,-84+i*24,-h-46-hs(i,2,d.k)*9,23,H.FASSUNG[S.fn].brett,.44+hs(i,3,d.k)*.2,d.k+i,{zack:5});
  balken(-w-8,3,-w-3,-h-4,20,.56,d.k+1);balken(w+8,3,w+3,-h-4,20,.46,d.k+2);balken(-w-3,-h+24,-w+24,-h-2,9,.5,d.k+3);balken(w+3,-h+24,w-24,-h-2,9,.42,d.k+4);balken(-98,-h-11,98,-h-15,25,.6,d.k+5,{nagel:[36,160]});
  for(i=0;i<4;i++){H.seil(-w-16,-h+2+i*4,-w+6,-h+4+i*4,1,4);H.seil(w-6,-h+4+i*4,w+16,-h+2+i*4,1,4)}
  H.dach(0,-h-72,212,34,H.FASSUNG[S.fn].dach,d.k,{oben:182,lage:12});tafel(-4,-h-24,116,18,['tor'],{k:4,schief:-.02});
  for(i=0;i<9;i++)laeufer(-44+i*11+(hs(i,4,d.k)*7|0),-h-2,8+hs(i,5,d.k)*22,i);laeufer(-w-10,-h+22,46,3);laeufer(w+6,-h+24,60,4);laeufer(w+12,-h+22,34,5);
  H.kasten(-w-15,-60,13,20,H.C.rot[3]);H.kasten(-w-15,-60,3,20,H.C.rot[4]);for(i=0;i<13;i++)H.kasten(-w-15+i,-40,1,hs(i,1,3)*7,E.patina[3]);
  // Strichliste mit grünen Fingern
  for(i=0;i<3;i++)br(76,-92+i*17,176,-93+i*17,17,H.C.holz,.36+i*.03,d.k+30+i,{zack:4,nagel:[8,92]});for(var g=0;g<15;g++){var X=81+g%5*18,Y=-98+(g/5|0)*15;for(i=0;i<(g===14?3:4);i++)H.kasten(X+i*3+(hs(g,i,4)*2|0),Y+(hs(g,i,5)*2|0),2,10,E.patina[5]);if(g<14)for(i=0;i<14;i++)H.punkt(X-1+i,Y+8-i*.5,E.patina[7])}tafel(127,-48,112,15,['strich'],{k:6,schief:.03});
  hand(-104,-58,1.5,E.patina[6],-.2);hand(-86,-34,1.3,E.patina[5],.3,1)},
 // Waschplatz: Trog, Bürste, Seife, Handtuch. Die Tafel sagt das eine, das Brett darunter das andere
 waschen:function(d){var i;balken(-94,4,-92,-196,11,.5,d.k);balken(94,4,92,-198,11,.44,d.k+1);br(-90,-40,86,-70,7,H.C.holz,.34,d.k+2);H.schild(0,-206,232,46,[[H.t('wasch1'),2]],{k:d.k%50,schief:.012});
  H.seil(-60,-160,-64,-140,0,3);H.seil(62,-159,66,-132,0,3);br(-84,-128,86,-118,34,H.C.bleich,.7,d.k+5,{zack:3,nagel:[6,164]});text('wasch2',0,-134,2,E.malachit[1],.06);
  [[-98,-172,1.6,-.3],[108,-150,1.7,.25],[-76,-104,1.3,.1],[92,-186,1.4,-.1],[74,-104,1.2,.5],[-98,-118,1.4,.2]].forEach(function(p,i){hand(p[0],p[1],p[2]*1.15,[E.malachit[2],E.patina[3],E.malachit[3]][i%3],p[3],i&1)});
  // Handtuch: war einmal hell
  br(-88,-84,-50,-85,4,H.C.holz,.6,9,{rund:1});for(i=0;i<26;i++){var l=38+hs(i>>2,3,4)*7;for(var y=0;y<l;y++)H.punkt(-82+i,-85+y,T(y>l*.45+Math.sin(i/4)*4?E.patina:H.C.knochen,.66-(i%9)/22+(rau(i/3,y/9,6)-.5)*.2,i,y))}
  // Trog auf Böcken
  balken(-58,3,-52,-30,8,.46,d.k+11);balken(62,3,56,-30,8,.4,d.k+12);wasser(-66,-52,134,12,d.k);br(-70,-54,72,-55,6,H.C.holz,.62,d.k+13);for(i=0;i<3;i++)br(-72+i*2,-38+i*8,74-i*2,-38+i*8,9,H.C.holz,.58-i*.06,d.k+14+i,{zack:2,nagel:[8,134]});for(i=0;i<11;i++)laeufer(-64+i*12+(hs(i,1,9)*6|0),-40,6+hs(i,2,9)*22,i);
  H.kasten(22,-61,22,6,H.C.holz[6]);for(i=0;i<11;i++)H.kasten(22+i*2,-55,1,4,E.patina[5]);H.klumpen(56,-60,7,4,E.patina,{v:.7,rau:.1});hand(-30,-46,1,E.patina[7],1.4)},
 // Große Rutsche: von der obersten Sohle bis zum Platz
 rutsche:function(d,b){var i,ax=-226,ay=-262,bx=176,by=-24,n=9,f=H.FASSUNG[S.fn];function am(t){return[ax+(bx-ax)*t,ay+(by-ay)*t]}
  for(i=0;i<n-1;i++){var p=am(i/n+.03),q=am((i+1)/n+.03);br(p[0],p[1]+16,p[0]+5,Math.min(0,-34+i*6),8,f.holz,.3,d.k+i,{rund:1});if(i<n-2)br(p[0],p[1]+70-i*4,q[0],q[1]+26,5,f.brett,.3,d.k+i+20)}
  br(ax,ay-13,bx,by-13,10,H.C.holz,.6,d.k+30,{zack:3});br(ax,ay,bx,by,24,H.C.holz,.36,d.k+31);br(ax+4,ay-1,bx,by-2,9,E.patina,.44,d.k+32);
  for(i=0;i<24;i++){p=am(hs(i,1,d.k));erz(p[0],p[1]-3+(hs(i,2,d.k)-.5)*9,3+hs(i,3,d.k)*4.4,i)}
  for(i=0;i<n;i++){p=am(i/n+.02);q=am(i/n+.108);br(p[0],p[1]+13,q[0],q[1]+13,12,H.C.holz,.54+hs(i,5,d.k)*.14,d.k+40+i,{zack:3,nagel:[6]});if(i%2)laeufer(p[0]+20,p[1]+24,12+hs(i,6,d.k)*20,i)}
  for(i=0;i<4;i++){p=am(i/3.6+.06);balken(p[0]-2,Math.min(4,p[1]+190+i*20),p[0]-6,p[1]-24,11,.52,d.k+60+i)}
  // Aufgabekasten oben, Prellbock unten, blaugrüner Haufen Kleinkram davor
  for(i=0;i<3;i++)br(ax-34+i*3,ay-34+i*11,ax+26-i*2,ay-34+i*11,12,f.brett,.58-i*.05,i+70,{zack:3});for(i=0;i<6;i++)erz(ax-24+i*9,ay-40-hs(i,8,d.k)*6,6,i+3);balken(ax-34,ay+14,ax-34,ay-46,9,.5,75);
  for(i=0;i<30;i++){var u=(hs(i,1,d.k+5)-.5)*2;erz(190+u*36,2-(1-u*u)*22*hs(i,2,d.k+5),4+hs(i,3,d.k+5)*4,i+30)}
  // jemand hat es versucht: Hosenboden am Nagel
  p=am(.62);H.kasten(p[0]-6,p[1]-20,13,14,H.C.leder[4]);H.kasten(p[0]-6,p[1]-20,13,2,H.C.leder[5]);for(i=0;i<13;i++)H.kasten(p[0]-6+i,p[1]-6,1,hs(i,4,4)*5,H.C.leder[3]);H.kasten(p[0],p[1]-22,2,3,H.C.eisen[6]);
  br(-62,4,-61,-62,7,H.C.holz,.54,90);tafel(-60,-92,112,36,['rutsche1','rutsche2'],{k:8,schief:-.025})},
 // Leiterturm: hält, solange niemand hinschaut
 turm:function(d){var f=H.FASSUNG[S.fn],i,j,n=5,h=66;function lx(y){return-y*.17+Math.sin(-y/90)*5}function po(u,y,w,v,k){for(var e=0;e<n;e++){var a=-e*h+4,c=-(e+1)*h-3;br(u+lx(a),a,u+lx(c),c,w,f.holz,v,k+e,{rund:1})}}
  po(-22,0,7,.28,d.k);po(38,0,7,.26,d.k+9);
  for(i=0;i<n;i++){var y=-(i+1)*h,o=lx(y);for(j=0;j<3;j++)br(-44+o,y+j*6-6+hs(i,j,d.k)*3,50+o+hs(i,j,3)*8,y+j*6-5,7,f.brett,.6-j*.07,d.k+i*4+j,{zack:4});br((i%2?-34:36)+lx(y+h),y+h-8,(i%2?36:-34)+o,y+8,5,f.brett,.36,d.k+i+50)}
  for(i=0;i<n;i++){var s=i%2?1:-1,y0=-i*h-2,y1=-(i+1)*h-20,x0=s*22+lx(y0),x1=-s*4+lx(y1);for(j=-1;j<2;j+=2)br(x0+j*8,y0,x1+j*7,y1,4,H.C.holz,.66,d.k+i+j+70,{rund:1});for(j=1;j<8;j++)if(hs(i,j,d.k)>.17){var t=j/8;br(x0+(x1-x0)*t-8,y0+(y1-y0)*t+(hs(j,i,4)-.5)*4,x0+(x1-x0)*t+8,y0+(y1-y0)*t,3,H.C.holz,.72,j)}}
  po(-42,0,10,.54,d.k+20);po(46,0,10,.44,d.k+30);for(i=0;i<n;i++)for(j=-42;j<50;j+=88)for(var e=0;e<3;e++)H.seil(j-8+lx(-(i+1)*h),-(i+1)*h-5+e*4,j+8+lx(-(i+1)*h),-(i+1)*h-3+e*4,0,3);
  // Seil nach links, Stütze rechts, beides nachträglich
  H.seil(-42+lx(-300),-300,-150,-4,14,3);br(-156,4,-148,-16,7,H.C.holz,.5,3,{rund:1});br(138,4,46+lx(-150),-150,9,f.holz,.5,91,{rund:1});br(126,3,150,2,8,H.C.holz,.5,92);H.klumpen(144,-3,9,6,FA.fels,{v:.5});
  // Wetterfahne aus Kupfer, zeigt nach unten
  o=lx(-n*h);br(2+o,-n*h,3+o,-n*h-22,3,H.C.eisen,.5,1);for(i=0;i<18;i++)H.kasten(o+3-Math.abs(i-13)*(i>12?1:.2),-n*h-20+i,2+(i>12?(18-i)*2:1),1,E.patina[5]);
  tafel(4,-52,104,32,['turm1','turm2'],{k:7,schief:-.09});for(i=0;i<4;i++)laeufer(-40+i*26+lx(-190),-190,20+i*7,i)},
 // Farbtafel der Belegschaft
 tafel:function(d){var i,L=['f1','f2','f3','f4','f5'];balken(-102,4,-102,-128,9,.5,d.k);balken(102,4,102,-128,9,.44,d.k+1);for(i=0;i<4;i++)br(-104,-112+i*19,104,-113+i*19+(i&1),20,H.C.holz,.34+hs(i,1,d.k)*.06,d.k+i+2,{zack:4,nagel:[8,198]});tafel(0,-144,150,19,['farben'],{k:3});
  L.forEach(function(t,i){var x=-80+i*40;for(var y=0;y<48;y++)for(var u=-16;u<=16;u++)H.punkt(x+u,-112+y,T(H.C.knochen,.68-(Math.abs(u)>14||y<2?.16:0)+(rau(u/5+20,y/5+20,i)-.5)*.2,u+30,y));if(i<4)hand(x-1,-84,2.6,[H.C.knochen[2],E.kruste[1],E.patina[4],E.malachit[1]][i],(hs(i,2,d.k)-.5)*.3);else{for(u=0;u<24;u++)H.punkt(x-8+u*.7,-96+u,E.patina[2]),H.punkt(x-7+u*.7,-96+u,E.patina[2]),H.punkt(x+9-u*.7,-96+u,E.patina[2]),H.punkt(x+10-u*.7,-96+u,E.patina[2])}
   br(x-18,-54,x+18,-54+(hs(i,1,d.k)-.5)*3,13,H.C.bleich,.7,i,{zack:2});text(t,x,-61,1,i<4?H.C.holz[0]:H.C.rot[2])});
  // Schürzen darunter, je Farbe ein Haken; der letzte ist frei
  br(-98,-36,98,-37,6,H.C.holz,.56,d.k+20);for(i=0;i<5;i++){var x=-80+i*40;H.kasten(x,-35,2,5,H.C.eisen[5]);if(i<4)for(var y=0;y<27;y++){var w=6+y*.22;for(var u=-w;u<=w;u++)H.punkt(x+u,-31+y+(y>24?hs(u|0,i,2)*3:0),T(i<1?H.C.leder:i<2?H.C.stroh:i<3?E.patina:E.malachit,.6-u*.02-(((u+20)|0)%6===0?.14:0),u+30,y))}}},
 // Krankenzimmer: Dach aus Kupferblech, zwei Bleche sind neu
 krank:function(d,b){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<11;i++)br(-78+i*15.6,2,-78+i*15.6,-112-hs(i,1,d.k)*4,16,f.brett,.42+hs(i,2,d.k)*.18-(i>7?.05:0),d.k+i,{zack:3});balken(-84,4,-83,-120,12,.56,d.k+20);balken(84,4,83,-120,12,.44,d.k+21);balken(-90,-114,90,-116,11,.56,d.k+22);
  // Tür mit Vorhang, halb offen
  for(y=-82;y<4;y++)for(x=-44;x<4;x++)H.punkt(x,y,T(E.dunkel,.08+(y>-14?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x+90,y+90));for(y=-82;y<-6;y++)for(x=-44;x<-18-Math.max(0,y+50)*.12;x++)H.punkt(x,y,T(H.C.knochen,.6-((x+60)%8)/20+(rau(x/4+50,y/9+50,4)-.5)*.2-(y>-18?.1:0),x+90,y+90));hand(-31,-44,1.7,E.patina[4],.15);hand(-34,-24,1.4,E.patina[5],-.2,1);
  br(-49,4,-49,-86,7,f.holz,.55,1);br(8,4,8,-86,7,f.holz,.45,2);br(-52,-87,12,-88,8,f.holz,.6,3);
  // Fenster: Gläser, alle mit derselben Medizin
  H.kasten(22,-84,46,34,E.dunkel[2]);[[26,13],[38,18],[52,11]].forEach(function(p,i){H.kasten(p[0],-54-p[1],10,p[1],E.malachit[3+i]);H.kasten(p[0]+1,-53-p[1],2,p[1]-3,E.malachit[6]);H.kasten(p[0]+2,-57-p[1],6,3,H.C.holz[5])});br(18,-86,72,-86,6,f.holz,.6,7);br(16,-50,74,-50,9,f.holz,.66,8);
  tafel(46,-40,72,30,['krank3','krank4'],{k:14,schief:.03});
  // Bank mit Krücke
  br(-82,-16,-54,-16,6,H.C.holz,.62,5);br(-79,0,-78,-14,4,H.C.holz,.5,6);br(-58,0,-59,-14,4,H.C.holz,.5,7);br(-70,2,-64,-46,4,H.C.holz,.68,8,{rund:1});br(-74,-47,-54,-45,5,H.C.leder,.6,9);
  H.dach(0,-166,220,56,E.patina,d.k,{oben:166,lage:19,stueck:19,halm:1});[[-46,-136],[37,-152]].forEach(function(p,i){br(p[0],p[1],p[0]+1,p[1]+18,18,E.kupfer,.66-i*.1,i+4,{nagel:[2]})});br(-86,-168,86,-168,7,E.patina,.72,3,{rund:1});tafel(-6,-132,132,32,['krank1','krank2'],{k:d.k%30,schief:-.015})},
 // Abraum, zum Mitnehmen
 halde:function(d){var i,z=[];for(i=0;i<250;i++){var u=(hs(i,1,d.k)-.5)*2,h=Math.pow(1-Math.abs(u),.8)*172*hs(i,2,d.k);z.push([u*(140-h*.42),-h+hs(i,7,d.k)*12-5,i])}z.sort(function(p,q){return p[1]-q[1]});for(i=0;i<60;i++){var U=(hs(i,6,d.k)-.5)*2;H.klumpen(U*104,-Math.pow(1-Math.abs(U),.8)*146*(i%7)/7-6,22,15,E.ocker,{v:.34,k:i,rau:.4})}
  z.forEach(function(p){var g=6+hs(p[2],3,d.k)*10;fels(p[0],p[1],g,g*.76,p[2],.5+(hs(p[2],4,d.k)-.5)*.16-p[0]/136*.12,p[2]%9===0?E.patina:p[2]%3?E.ocker:FA.schotter)});
  br(-34,4,-33,-62,6,H.C.holz,.54,1);tafel(-32,-94,114,34,['halde1','halde2'],{k:9,schief:.03});br(48,-92,62,-144,4,H.C.holz,.66,4,{rund:1,zack:2});br(48,-94,44,-76,14,E.kupfer,.6,5,{zack:3})},
 // Waschbecken: Erz waschen. Nur Erz
 becken:function(d){var i;br(-132,3,-130,-88,7,H.C.holz,.5,d.k,{rund:1});br(-130,-78,-140,-92,5,H.C.holz,.5,1);br(-130,-78,-120,-92,5,H.C.holz,.5,2);for(i=0;i<3;i++)br(-172,-106+i*4,-50,-79+i*4,6,H.C.holz,[.62,.3,.5][i],d.k+i+3,{zack:3});for(i=0;i<108;i++){H.punkt(-166+i,-104+i*.22,E.bach[4+(i>>2)%3]);H.punkt(-166+i,-103+i*.22,E.bach[3])}
  balken(-76,-8,-74,-60,9,.4,d.k+5);balken(80,-8,76,-60,9,.36,d.k+6);br(-76,-58,78,-59,8,H.C.holz,.58,d.k+7);wasser(-74,-54,150,26,d.k);for(i=0;i<9;i++)erz(-60+hs(i,1,d.k)*70,-34+hs(i,2,d.k)*6,4+hs(i,3,d.k)*3,i);
  for(i=0;i<28;i++)for(var e=-3;e<3;e++)H.punkt(-52+e+i*.12,-76+i,E.bach[4+(hs(e,i>>2,3)*4|0)]);for(i=0;i<6;i++)H.kasten(-58+hs(i,1,4)*16,-49+hs(i,1,5)*4,2,1,E.bach[7]);
  // Sieb am Rand, ein Handschuh schwimmt
  for(i=0;i<TAU;i+=.03){H.kasten(44+Math.cos(i)*19,-46+Math.sin(i)*8,3,4,H.C.holz[i>3?6:4])}for(i=-15;i<16;i+=3)for(var j=-6;j<6;j+=2)if(i*i/225+j*j/36<1)H.punkt(44+i,-45+j,H.C.eisen[6]);hand(4,-44,1.5,H.C.leder[5],1.2);
  for(i=0;i<4;i++)br(-82+i,-26+i*8,84-i,-26+i*8,9,H.C.holz,.62-i*.05,d.k+10+i,{zack:2,nagel:[7,158]});balken(-84,4,-82,-34,11,.54,d.k+15);balken(86,4,84,-34,11,.44,d.k+16);for(i=0;i<13;i++)laeufer(-74+i*12+(hs(i,1,4)*7|0),-28,8+hs(i,2,4)*22,i);tafel(6,-26,86,28,['becken1','becken2'],{k:6,schief:-.02});
  for(i=0;i<8;i++)erz(92+hs(i,4,d.k)*22,2-hs(i,5,d.k)*9,4+hs(i,6,d.k)*3,i+9)},
 // Verladerutsche: Trichter auf Beinen, das Erz rutscht bis zum Haufen
 lader:function(d){var i,f=H.FASSUNG[S.fn];balken(-60,-10,-54,-84,8,.3,d.k);balken(22,-10,18,-84,8,.28,d.k+1);br(-58,-20,18,-60,6,f.brett,.32,2);balken(46,2,46,-142,7,.46,33);
  br(-10,-66,140,-19,8,H.C.holz,.62,d.k+3,{zack:2});br(-10,-56,141,-9,20,H.C.holz,.36,d.k+4);br(-8,-57,141,-10,8,E.patina,.46,d.k+5);for(i=0;i<13;i++){var t=hs(i,1,d.k);erz(t*146-6,-59+t*46+(hs(i,2,d.k)-.5)*8,3.4+hs(i,3,d.k)*3,i)}br(-10,-46,140,1,11,H.C.holz,.56,d.k+6,{zack:3,nagel:[20,80,140]});balken(84,4,82,-28,8,.46,d.k+7);
  for(i=0;i<16;i++)erz(-58+hs(i,4,d.k)*76,-124-hs(i,5,d.k)*12+Math.abs(i-8)*.8,7+hs(i,6,d.k)*4,i+20);for(i=0;i<5;i++)br(-74+i*5,-116+i*12,34-i*4,-116+i*12,13,f.brett,.6-i*.05,d.k+10+i,{zack:3,nagel:[7,90-i*8]});[-62,20].forEach(function(x,k){br(x,-122,x*.72-4,-62,7,H.C.eisen,.44,k,{nagel:[6,46]})});
  balken(-72,4,-60,-66,10,.54,d.k+20);balken(32,4,18,-66,10,.44,d.k+21);br(-66,-26,26,-28,7,f.brett,.46,22);for(i=0;i<5;i++)laeufer(-50+i*17,-56,10+hs(i,7,d.k)*24,i);
  // Leiter links, Laterne, Schilder
  br(-108,4,-78,-122,4,H.C.holz,.66,30,{rund:1});br(-92,4,-62,-124,4,H.C.holz,.6,31,{rund:1});for(i=1;i<9;i++)if(i!==5)br(-106+i*3.3,2-i*13,-90+i*3.3,1-i*13,3,H.C.holz,.72,i);br(46,-138,64,-140,4,H.C.holz,.6,34,{rund:1});laterne(63,-131,1);
  tafel(-20,-98,108,30,['lader1','lader2'],{k:11,schief:.015})},
 faesser:function(d){var i;function fass(x,y,g,k,t){for(var j=0;j<52*g;j++){var w=(17+Math.sin(j/(52*g)*Math.PI)*5)*g;for(var u=-w;u<w;u++){var q=j/g;H.punkt(x+u,y-j,T(q%36>6&&q%36<12?H.C.eisen:H.C.holz,.58-u/w*.26-(((u+40)|0)%8===0?.14:0)+(rau((u+x)/3+60,j/16,k)-.5)*.14,u+x+140,j))}}for(j=-5;j<=5;j++)for(u=-17*g;u<17*g;u++)if(u*u/(289*g*g)+j*j/25<1)H.punkt(x+u,y-52*g+j,T(E.bach,.4+j*.05+(rau(u/5+50,j/2+50,k)-.5)*.4,u+50,j+9));for(i=0;i<5;i++)laeufer(x-14*g+i*7*g,y-49*g,10+hs(i,k,3)*30,i+k);H.schild(x,y-34*g,t.length*7+8,14,[[t,1]],{k:k,r:H.C.bleich,schief:(k%3-1)*.04})}
  for(var j=-5;j<=5;j++)for(var x=-34;x<34;x++)if(x*x/1156+j*j/25+(hs(x>>2,j,4)-.5)*.3<1)H.punkt(38+x,4+j,T(j<-2?E.kruste:E.bach,.5+(rau(x/6+40,j/2+40,3)-.5)*.6,x+60,j+9));fass(-46,-4,.95,3,H.t('fass1'));fass(46,-5,.95,4,H.t('fass2'));fass(0,3,1.08,5,H.t('fass3'));
  // Schöpfkelle, daneben ein Strohhalm
  br(48,-54,60,-78,3,E.kupfer,.6,6,{rund:1});br(-46,-53,-53,-76,2,H.C.stroh,.7,7)},
 // Sockel: Belegschaftspreis. Der Preisträger ist gegangen
 sockel:function(d){var i,r,x,y;br(-50,-6,50,-6,14,FA.fels,.5,d.k+20);for(r=0;r<6;r++)for(i=0;i<3;i++)quader(-24+i*24+(r%2?5:-4),-20-r*13,12.4,6.8,d.k+r*5+i,.52+(hs(r,i,d.k)-.5)*.12-(i-1)*.07,hs(r,i,d.k+3)<.16?E.patina:null);
  br(-46,-94,46,-94,10,FA.fels,.46,d.k+21);for(y=-116;y<-98;y++)for(x=-46+(-98-y)*.35;x<46-(-98-y)*.35;x++)H.punkt(x,y,T(FA.fels,.74+(rau(x/7+30,y/4+50,d.k)-.5)*.16-(y>-101?-.1:0),x+90,y+200));
  // zwei Fußabdrücke, wo sonst jemand steht
  [[-13,-1],[13,1]].forEach(function(p){H.klumpen(p[0],-109,4.4,3.4,E.patina,{v:.34,rau:.05});H.klumpen(p[0]+p[1],-104,6,3.6,E.patina,{v:.38,rau:.05});for(i=0;i<4;i++)H.kasten(p[0]+p[1]-5+i*3,-101+(i===0||i===3?-1:0),2,2,E.patina[3])});for(i=0;i<8;i++)laeufer(-40+i*11,-90,10+hs(i,1,d.k)*34,i);
  H.schild(0,-78,88,28,[[H.t('sockel1'),1],[H.t('sockel2'),1]],{k:3,r:E.kupfer});H.seil(16,-50,22,-40,0,2);H.schild(18,-41,60,14,[[H.t('sockel3'),1]],{k:8,r:H.C.bleich,schief:.07})},
 // Schmelzofen: Kupfer färbt die Flamme grün; davor Barren in Form einer Ochsenhaut
 ofen:function(d){var x,y,i;for(y=0;y<124;y++){var w=52-y*.24-Math.pow(y/124,3)*10;for(x=-w;x<=w;x++){var u=x/w,v=.56-u*.24-(Math.abs(u)>.86?.14:0)+(rau((x+80)/11,y/8,d.k)-.5)*.3+(rau((x+80)/4,y/4,d.k+1)-.5)*.16+(y>114?.12:0)-(y%31<2?.16:0);var e=E.ocker;if(y>70+rau(x/9+30,2,d.k)*50)e=E.patina,v-=.05;else if(y<14)v-=.14;H.punkt(x,-y,T(e,v,x+90,y+20))}}
  for(i=0;i<9;i++){var a=Math.PI*i/8;fels(-Math.cos(a)*24,-10-Math.sin(a)*32,7,6,i+d.k,.55)}for(y=0;y<34;y++)for(x=-18;x<=18;x++)if(y<16||x*x+(y-16)*(y-16)<324)H.punkt(x,-y,y<9?T(E.flamme,.62-y*.04+(rau(x/4+30,y/3+9,3)-.5)*.7,x+30,y):T(E.dunkel,.2+(y<16?.3:0),x+30,y));for(x=-26;x<=26;x++)for(y=-3;y<=3;y++)if(x*x/676+y*y/9<1)H.punkt(x,-122+y,T(E.dunkel,.2+y*.05,x+40,y+9));
  for(i=0;i<8;i++)fels(-50+i*14,-1,8,6,i+d.k+9,.48);
  // Blasebalg links
  br(-50,-12,-72,-14,5,H.C.eisen,.5,1,{rund:1});for(x=0;x<46;x++){var h=5+x*.42;for(y=-h;y<h;y++)H.punkt(-72-x,-16+y,T(H.C.leder,.6-y/h*.24-(x%7<2?.2:0),x+60,y+40))}br(-70,-22,-122,-40,5,H.C.holz,.64,2);br(-70,-10,-122,6,5,H.C.holz,.5,3);
  // Barren: vier Ecken zum Tragen
  for(i=0;i<4;i++){var q=-3-i*9,p=78+(i%2)*4;for(x=-28;x<=28;x++){var k=5+Math.pow(Math.abs(x)/28,3)*3;for(y=-k;y<k*.7;y++)H.punkt(p+x,q+y,T(i===3?E.patina:E.kupfer,.62-(y+3)*.05-x*.003+(rau((x+40)/6,y/3+i*9,8)-.5)*.2,x+60,y+40))}}
  br(-2,-40,-2,-64,4,H.C.eisen,.4,9);tafel(0,-86,98,30,['ofen1','ofen2'],{k:5,schief:-.03})},
 leck:function(d){var g=d.r/40,i,x,y;fels(24*g,-15*g,28*g,20*g,d.k+3,.42,E.patina);fels(-6*g,-28*g,38*g,33*g,d.k,.52,E.patina);fels(-36*g,-8*g,17*g,12*g,d.k+7,.52,FA.fels);for(i=0;i<5;i++)H.klumpen(-18*g+i*8*g,-14*g-i*6*g+hs(i,1,d.k)*5,6*g,3*g,E.kupfer,{k:i+d.k,v:.6});
  // blank geleckt, in Zungenbreite
  for(y=0;y<26;y++)for(x=-6;x<=6;x++)if(y>5||x*x+(y-5)*(y-5)<36)H.punkt(-14+x+y*.2,-46+y,T(E.kupfer,.8-Math.abs(x)*.03-y*.008+(x===0?-.12:0),x+30,y+30));br(50,3,50,-34,5,H.C.holz,.5,1);tafel(50,-60,84,30,['leck1','leck2'],{k:5,schief:.03})},
 block:function(d){var g=d.r/40;fels(22*g,-15*g,27*g,20*g,d.k+3,.44);fels(-6*g,-26*g,36*g,31*g,d.k);fels(-34*g,-8*g,16*g,12*g,d.k+7,.55,E.patina);for(var i=0;i<6;i++)H.klumpen(-24*g+i*8*g,-40*g+i*7*g+hs(i,1,d.k)*5,7*g,4*g,E.kupfer,{k:i+d.k,v:.6});laeufer(4,-30,24,2);laeufer(12,-24,18,3)},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44,d.k%2?E.patina:null);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56,E.patina)},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,H.C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,H.C.holz,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82);for(i=0;i<4;i++)laeufer(-12+i*8,-18*g,8+hs(i,1,d.k)*9,i)},
 // Baum, der vom Rinnsal getrunken hat
 tot:function(d){function ast(x,y,w,l,br0,n,k){var a=x+Math.cos(w)*l,c=y+Math.sin(w)*l;br(x,y,a,c,Math.max(2,br0),H.C.rinde,.52-(n===0?0:.03),k,{rund:1,spitz:n>2?9:0});if(n>3)return;for(var i=0;i<(n?2:3);i++)ast(x+(a-x)*(.62+i*.18),y+(c-y)*(.62+i*.18),w+(i%2?-1:1)*(.45+hs(k,i,1)*.5)*(n?1:.8),l*(.5+hs(k,i,2)*.22),br0*.6,n+1,k*3+i)}
  var i;for(i=-1;i<2;i++)br(i*5,-6,i*17,4,8,H.C.rinde,.44,i+5,{rund:1});ast(0,3,-Math.PI/2+(hs(d.k,1,1)-.5)*.3,100+hs(d.k,2,1)*50,17,0,d.k%97+3);for(i=0;i<6;i++)laeufer(-7+i*3,-10-hs(i,3,d.k)*44,14+hs(i,1,d.k)*16,i)},
 baum:function(d,b){if(S.fn==='trocken')dornbusch(d);else tanne(d)}};
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}


// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function gewand(x,y,b,h,r,k){for(var j=0;j<h;j++){var w=b/2*(j<9?1.35-(j>6?.2:0):.86+j/h*.16);for(var u=-w;u<=w;u++){if(j<4&&Math.abs(u)<4)continue;H.punkt(x+u,y+j+(j>h-3?hs(u|0,k,2)*3:0),T(r,.62-u/w*.16+(rau(u/4+40,j/12+40,k)-.5)*.34,u+60,j+20))}}H.kasten(x-w*.7,y-2,3,5,H.C.holz[7]);H.kasten(x+w*.6,y-2,3,5,H.C.holz[7])}
function krug(x,y,g,r,k){for(var j=0;j<24*g;j++){var q=j/(24*g),w=(q>.86?5:q>.72?4:4+Math.sin(q*3.6)*7.5)*g;for(var u=-w;u<=w;u++)H.punkt(x+u,y-j,T(r,.6-u/w*.26+(q>.9?.14:0)+(rau(u/3+40,j/4+40,k)-.5)*.14,u+40,j))}for(var a=-1.4;a<1.5;a+=.1)H.kasten(x+9*g+Math.cos(a)*5*g,y-14*g+Math.sin(a)*6*g,2,2,r[2])}
var KLEIN={
 leine:[74,368,160,130,function(){balken(-64,2,-62,-104,7,.5,1);balken(64,2,62,-104,7,.44,2);H.seil(-62,-98,62,-98,9,2);[H.C.knochen,E.kruste,E.patina,E.malachit].forEach(function(r,i){gewand(-45+i*30,-92+(i%3?3:0),20,36,r,i)});tafel(0,-40,110,18,['leine'],{k:2,schief:.02})},1],
 bart:[1868,362,70,110,function(){br(0,3,0,-92,6,H.C.holz,.5,1);tafel(0,-104,60,28,['bart1','bart2'],{k:4,schief:-.03});br(0,-68,14,-69,3,H.C.eisen,.6,2)},1],
 leiter1:[430,192,40,70,function(){sprossen(-7,0,4,-58)},1],leiter2:[900,120,40,60,function(){sprossen(6,0,-4,-48)},1],leiter3:[1560,264,40,80,function(){sprossen(8,0,-5,-66)},1],leiter4:[1830,190,40,70,function(){sprossen(-5,0,5,-58)},1],
 karre:[560,120,50,30,function(){br(-18,-14,14,-12,11,H.C.holz,.6,1,{zack:2});for(var i=0;i<5;i++)erz(-13+i*6,-20-(i%2)*2,3.4,i);H.klumpen(-9,-4,5,5,H.C.holz,{v:.4,rau:0});H.klumpen(8,-4,5,5,H.C.holz,{v:.4,rau:0});br(14,-12,26,-18,2,H.C.holz,.6,2)},1],
 tonne:[1424,194,40,34,function(){for(var j=0;j<22;j++)for(var u=-8;u<8;u++)H.punkt(u,-j,T(j%15<3?H.C.eisen:H.C.holz,.6-u*.03,u+20,j));br(12,0,18,-26,3,H.C.holz,.6,1);H.klumpen(18,-27,6,3,E.kupfer,{v:.6})},1],
 loch:[1590,120,50,36,function(){for(var y=-22;y<0;y++)for(var x=-12;x<13;x++)if(y>-14||x*x+(y+14)*(y+14)*2<144)H.punkt(x,y,E.dunkel[y>-5?2:0]);br(-13,0,-12,-22,3,H.C.holz,.6,1);br(13,0,12,-22,3,H.C.holz,.5,2);br(-16,-22,16,-23,4,H.C.holz,.66,3);laeufer(-2,-4,14,1);laeufer(1,-5,16,2)},1],
 wegweiser:[766,398,96,70,function(){br(0,3,1,-52,6,H.C.holz,.5,1);tafel(6,-54,66,15,['weg1'],{k:1,schief:-.08});tafel(-4,-36,66,15,['weg2'],{k:2,schief:.07})},1],
 loeffel:[1080,730,44,14,function(){br(-16,-2,8,-6,3,E.kupfer,.66,1,{rund:1});H.klumpen(13,-7,7,4.6,E.kupfer,{v:.66,rau:0});H.klumpen(13,-7,4.4,2.6,E.patina,{v:.4,rau:0})}],
 krug:[846,634,50,44,function(){krug(0,0,1.4,H.C.leder,3);H.klumpen(-1,-15,5,4.4,H.C.knochen,{v:.8,rau:0});H.kasten(-3,-12,5,3,H.C.knochen[5]);H.kasten(-4,-16,2,2,H.C.holz[0]);H.kasten(0,-16,2,2,H.C.holz[0]);H.kasten(-1,-11,1,2,H.C.holz[0]);H.klumpen(17,-2,5,2.4,E.bach,{v:.6,rau:.1})}],
 limonade:[1890,1236,100,86,function(){br(-34,-24,30,-25,12,H.C.holz,.6,1,{zack:3});br(-28,0,-28,-20,5,H.C.holz,.5,2);br(24,0,24,-20,5,H.C.holz,.44,3);krug(-16,-30,.9,E.patina,1);[2,12,21].forEach(function(x,i){H.kasten(x,-37,6,8,H.C.holz[6-i]);H.kasten(x,-37,6,2,E.bach[5])});br(34,3,34,-50,4,H.C.holz,.5,4);tafel(6,-70,84,28,['limo1','limo2'],{k:4,schief:-.03})}],
 seife:[700,1246,46,14,function(){br(-18,-2,18,-3,11,H.C.holz,.56,1,{zack:2});H.klumpen(-4,-8,8,4,E.malachit,{v:.62,rau:.05});H.kasten(-6,-10,1,3,E.malachit[1]);H.kasten(9,-8,8,3,H.C.holz[6]);for(var i=0;i<4;i++)H.kasten(9+i*2,-5,1,3,H.C.knochen[4])}],
 spiegel:[1180,850,50,30,function(){br(-13,-2,13,-14,18,H.C.holz,.55,1);br(-11,-3,11,-13,12,H.C.eisen,.8,2);for(var i=0;i<16;i++)H.punkt(-8+i,-12+Math.abs(i-8)*.8+(i%3),H.C.eisen[0]),H.punkt(-3+i*.4,-14+i*.8,H.C.eisen[0]);H.kasten(18,-3,4,2,H.C.eisen[7]);H.kasten(-20,-1,3,2,H.C.eisen[6])}],
 gebiss:[1500,1090,34,24,function(){for(var j=0;j<14;j++)for(var u=-6;u<7;u++)H.punkt(u,-j,T(H.C.holz,.6-u*.03,u+20,j));H.klumpen(0,-14,6,2.4,E.bach,{v:.6,rau:0});for(var i=0;i<5;i++){H.kasten(-5+i*2,-19-(i%2?0:1),2,3,E.kruste[4]);H.kasten(-5+i*2,-15,2,2,E.kruste[2])}}],
 brot:[1190,1130,70,18,function(){br(-26,-2,26,-3,16,H.C.stroh,.5,1,{zack:3});H.klumpen(-6,-9,13,7,E.malachit,{v:.66,rau:.12});H.klumpen(-9,-10,5,3,H.C.stroh,{v:.7,rau:.1});br(12,-3,24,-9,2,H.C.eisen,.7,2);H.schild(8,-22,42,11,[[H.t('brot'),1]],{k:2,r:H.C.bleich})}],
 muenzen:[1016,664,34,12,function(){[[-9,-3],[-3,-2],[4,-4],[9,-2],[0,-6]].forEach(function(p,i){H.klumpen(p[0],p[1],4,2.6,i===3?E.kupfer:E.patina,{v:.68,rau:0})})}],
 hacke:[1100,560,80,34,function(){br(-30,-2,10,-10,4,H.C.holz,.68,1,{rund:1});for(var t=-1;t<=1;t+=.04){var u=Math.abs(t);H.klumpen(12-u*u*7+(t>.5?(t-.5)*26:0),-10+t*17-(t>.5?(t-.5)*12:0),3.6-u*2,3.4-u*1.8,E.kupfer,{v:.6,rau:0,k:3})}}],
 sieb:[566,690,60,20,function(){for(var a=0;a<TAU;a+=.03)H.kasten(Math.cos(a)*19,-8+Math.sin(a)*8,3,5,H.C.holz[a>3?6:4]);for(var i=-16;i<17;i+=3)for(var j=-7;j<7;j+=2)if(i*i/256+j*j/42<1)H.punkt(i+1,-7+j,H.C.eisen[5]);erz(-4,-7,3,1);erz(5,-6,2.6,5)}],
 eimer:[1330,690,60,38,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?E.kupfer:H.C.holz,.6-x*.02,x+20,y));H.klumpen(0,-20,10,3,E.bach,{v:.66,rau:0});for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,H.C.eisen[5]);laeufer(-6,-19,14,1);laeufer(3,-18,17,2);H.klumpen(17,-1,8,2.6,E.bach,{v:.6,rau:.1})}],
 handschuh:[262,742,40,30,function(){for(var y=0;y<13;y++)H.kasten(-5,-y,10,1,H.C.leder[y>9?5:3+(y%4===0)]);hand(0,-15,1.5,H.C.leder[5],.1);H.klumpen(0,0,9,3,E.bach,{v:.5,rau:.2})}],
 kessel:[1770,1080,50,34,function(){H.klumpen(0,-12,15,12,E.patina,{v:.56,rau:.04});H.klumpen(0,-20,11,3,E.dunkel,{v:.4,rau:0});for(var a=0;a<3.1;a+=.07)H.punkt(-Math.cos(a)*13,-20-Math.sin(a)*9,E.patina[5]);H.klumpen(-6,-9,5,4,E.kupfer,{v:.64,rau:.3});[-9,0,9].forEach(function(x){H.kasten(x,-2,3,4,E.patina[1])})}],
 lohn:[600,1286,110,74,function(){br(0,2,1,-40,6,H.C.holz,.5,1);tafel(0,-62,96,30,['lohn1','lohn2'],{k:12,schief:-.05});H.klumpen(26,-2,9,5,H.C.leder,{v:.5});H.klumpen(26,-5,5,2,E.patina,{v:.7})}],
 blumen:[1650,1180,50,30,function(){for(var j=0;j<11;j++)for(var u=-8-j*.2;u<8+j*.2;u++)H.punkt(u,-j,T(E.kupfer,.56-u*.02-(j===8?.2:0),u+20,j));for(var i=0;i<7;i++){var x=-8+i*2.7,h=9+hs(i,1,1)*10;for(j=0;j<h;j++)H.punkt(x+(i-3)*j*.09,-11-j,E.malachit[3+(j&1)]);H.kasten(x+(i-3)*h*.09-1,-13-h,3,3,F('6f7fd0 8fa0ea')[i&1])}}],
 waage:[1820,790,70,50,function(){br(0,0,0,-34,4,E.kupfer,.56,1);br(-12,0,12,0,5,E.kupfer,.5,2);br(-21,-40,21,-29,3,E.kupfer,.68,3);[[-20,-40],[20,-29]].forEach(function(p,i){H.seil(p[0],p[1],p[0]-7,p[1]+16,0,1);H.seil(p[0],p[1],p[0]+7,p[1]+16,0,1);H.klumpen(p[0],p[1]+17,9,3,E.kupfer,{v:.6,rau:0})});for(var i=0;i<3;i++)erz(-25+i*5,-26,3,i);
  // unter der leeren Schale klebt ein Stein
  H.klumpen(20,-7,5,3.6,FA.fels,{v:.6,rau:.1})}],
 grab:[2012,470,70,66,function(){H.klumpen(0,-2,22,8,E.ocker,{v:.46});br(0,0,0,-34,26,FA.fels,.56,2);H.klumpen(0,-34,13,8,FA.fels,{v:.62,rau:.03});br(-9,-22,9,-22,15,E.patina,.62,3);H.wort(H.t('grab1'),0,-32,1,E.dunkel[0]);H.wort(H.t('grab2'),0,-23,1,E.dunkel[0]);laeufer(-7,-14,12,1);laeufer(5,-14,9,2)},1],
 rechen:[1610,610,70,20,function(){br(-28,-2,14,-9,3,H.C.holz,.66,1,{rund:1});br(12,-18,18,0,4,H.C.holz,.56,2);for(var i=0;i<5;i++)H.kasten(14+i,-17+i*4,6,2,E.patina[5])}],
 helm:[790,860,34,18,function(){H.klumpen(0,-6,11,8.5,E.patina,{v:.6,rau:.04,unten:0});br(-13,0,13,0,3,E.patina,.5,2);H.kasten(-1,-14,3,9,E.kupfer[6]);H.kasten(5,-9,2,4,E.dunkel[1])}],
 kissen:[1780,1262,80,22,function(){for(var i=0;i<4;i++)br(-30+i*3,-3-i*3,14+i*3,-4-i*3,7,H.C.leder,.5+i*.05,i);br(16,-7,36,-8,14,H.C.knochen,.72,7,{zack:2});H.klumpen(25,-8,6,4.6,E.patina,{v:.66,rau:.12});H.kasten(23,-10,1,2,E.patina[2]);H.kasten(27,-10,1,2,E.patina[2])}],
 stiefel:[1050,1010,50,24,function(){[-9,6].forEach(function(x,i){H.kasten(x,-18,9,14,H.C.leder[4-i]);H.kasten(x,-18,3,14,H.C.leder[5-i]);H.kasten(x,-5,15,6,H.C.leder[3-i]);H.kasten(x,0,15,1,H.C.leder[0]);H.klumpen(x+4,-18,5,2,E.bach,{v:.66,rau:0});laeufer(x+2,-17,9,i)})}],
 pinsel:[1356,1010,60,30,function(){for(var j=0;j<15;j++)for(var u=-9;u<9;u++)H.punkt(u-10,-j,T(H.C.holz,.6-u*.02-(j===4?.2:0),u+30,j));H.klumpen(-10,-15,9,2.6,H.C.knochen,{v:.72,rau:0});br(8,-2,24,-6,3,H.C.holz,.66,1);H.kasten(24,-9,7,5,H.C.knochen[5]);H.schild(-8,-30,76,12,[[H.t('farbe'),1]],{k:3,r:H.C.bleich,schief:.03})}],
 knochen:[1420,1290,60,20,function(){br(-16,-3,12,-7,4,E.kruste,.6,1,{rund:1});[[-17,-5],[-18,-1],[13,-9],[14,-5]].forEach(function(p,i){H.klumpen(p[0],p[1],3,2.6,E.kruste,{v:.7,rau:0,k:i})})}],
 fels1:[178,1290,80,50,function(){DING.fels({k:7})}]};
function sprossen(ax,ay,bx,by){for(var j=-5;j<6;j+=10)br(ax+j,ay+3,bx+j,by,3,H.C.holz,.66,j+9,{rund:1});for(j=1;j*7<-by;j++){var t=j*7/-by;br(ax+(bx-ax)*t-5,ay-j*7,ax+(bx-ax)*t+5,ay-j*7,2,H.C.holz,.72,j)}}
var AUF={leiter1:1,leiter2:0,leiter3:2,leiter4:1,karre:0,tonne:1,loch:0};      // steht auf Sohle i der Wand
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(AUF[k]!=null)y=Math.round(sohle(AUF[k],x)+TIEF[AUF[k]]-5);if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*36);y+=Math.round((hs(n,S.s,62)-.5)*16);if(k!=='handschuh'&&abstand(S.bach,x,y)<44)continue}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30||AUF[k]!=null?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: Felsbrocken am unteren Rand. Niemand läuft so tief (Kämpfer bis Zeile 1360), darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[90,260,730,1370,1660,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*110);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(260,120,130,100,function(){if(i%3===2){br(-112,2,-12,-22,24,H.C.rinde,.3,i,{rund:1});H.klumpen(-12,-22,12,13,H.C.holz,{v:.5,rau:.05})}var r=(i===2?24:40)+hs(i,S.s,71)*14;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.32,E.patina);fels(-r*.2+(i%3===2?30:0),-r*.4,r*1.05,r*.9,i+40+S.s,.36);if(b.fassung!=='kalt')for(var j=0;j<20;j++)for(var a=0;a<14+hs(i,j,3)*16;a++)H.punkt(-100+j*10+a*a*.02*(j&1?1:-1),2-a,FA.gras[Math.min(5,a>>2)])},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Kupfererz am Fuß der Rutsche, höchstens 108 × 74 ──
function haufen(g,f){var B=H.zeichnung(112,88,56,76,function(){var i,z=[],n=[0,44,120][f],br0=[0,29,40][f],ho=[0,30,60][f];
 for(i=0;i<(f?26:16);i++)erz((hs(i,1,5)-.5)*88,3+hs(i,2,5)*5-(f?0:hs(i,6,5)*9),f?1.6+hs(i,3,5)*2.2:1.3+hs(i,3,5)*1.4,i);
 if(f){for(i=0;i<br0;i++){var h=ho*Math.pow(1-Math.abs(i/br0*2-1),.8);H.klumpen(-br0*.7+i*1.4,-h*.4,5,h*.36+3,E.patina,{v:.12,k:i,rau:.1})}if(f===2)schaufel(20,-26,36,-66);for(i=0;i<n;i++){var u=(hs(i,1,f)-.5)*2;z.push([u*br0*(1-hs(i,2,f)*.3),-ho*Math.pow(1-Math.abs(u),.75)*hs(i,2,f)+hs(i,7,f)*5,i])}z.sort(function(p,q){return p[1]-q[1]});z.forEach(function(p){erz(p[0],p[1],4.6+hs(p[2],3,f)*4,p[2]+(p[2]>>3))});if(f===1)schaufel(26,0,44,-44)}
 else{for(i=0;i<60;i++)H.punkt((hs(i,1,8)-.5)*70,1-hs(i,2,8)*9,E.patina[3+(i&1)]);schaufel(-12,0,-4,-52)}
 function schaufel(x,y,a,c){br(x+(a-x)*.2,y+(c-y)*.2,a,c,4,H.C.holz,.68,3,{rund:1});br(x,y,x+(a-x)*.3,y+(c-y)*.3,13,H.C.eisen,.52,4,{zack:2});br(a-6,c,a+5,c+1,4,H.C.holz,.72,5)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ──
function leben(b){szene(b);var L=[],t=S.tor,be=S.L[0],la=S.L[1],of=S.L[4];function da(typ){return !S.steht||S.steht[typ]}function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Laterne im Stollen schwankt, daneben fällt ein Tropfen von der Kappe und färbt den Stein (ein Teil statt zwei: jedes kostet)
 teil(t,268,58,102,24,2,8,6,0,true,function(i){var w=Math.sin(i/8*TAU)*.42,y=i*i*3.4;H.seil(0,0,Math.sin(w)*10,Math.cos(w)*8+4,0,2);laterne(Math.sin(w)*14,Math.cos(w)*12+8,1);if(!i)return;if(i<6){H.kasten(23,y,2,4+i,E.bach[6]);H.kasten(24,y+3,1,2,E.bach[7])}else{H.kasten(20-(i-6)*2,90-(7-i)*3,2,2,E.bach[6]);H.kasten(27+(i-6)*2,88-(7-i)*3,2,2,E.bach[6]);H.kasten(21,95,7,1,E.bach[7])}});
 // Rinnsal läuft: eine Stelle glitzert
 [.6].forEach(function(q,k){var p=S.bach[q*S.bach.length|0],y=Math.min(1380,p[1]);if(S.w>1&&S.R.nass(p[0],y)>-40)return;teil(p[0],y,40,70,20,35,6,8,0,false,function(i){for(var j=0;j<15;j++){var u=(hs(j,k,1)+i/6)%1,Y=-32+u*62,a=S.bach[0];S.bach.forEach(function(c){if(Math.abs(c[1]-y-Y)<Math.abs(a[1]-y-Y))a=c});var X=a[0]-p[0]+(hs(j,k,2)-.5)*13;H.kasten(X,Y,1,4+hs(j,k,3)*5,E.bach[u<.12||u>.88?5:6+(j&1)])}})});
 // Klappe der großen Rutsche klappert, ein Stein kommt nach
 teil(1000+176,380-26,60,60,30,34,8,10,1.9,false,function(i){var w=[0,.5,.2,.7,.1,.4,0,0][i],x=-4;br(x,-19,x+16*Math.sin(w)+3,-19+19*Math.cos(w),5,H.C.holz,.62,1,{zack:2});H.kasten(x-2,-21,5,3,H.C.eisen[5]);if(i>1&&i<7)erz(x+4+(i-1)*4,-4+Math.abs(i-4)*-1.5+(i-1)*3,4,i)},1);
 // Bart am Haken
 teil(1868+13,362-68,44,52,22,6,8,5,1.2,false,function(i){var s=Math.sin(i/8*TAU)*3.4;for(var x=-10;x<=10;x++){var l=17+Math.sqrt(Math.max(0,110-x*x))*1.6+hs(x>>1,3,3)*7-(Math.abs(x)<3?0:2);for(var y=Math.abs(x)*.5;y<l;y++)H.punkt(x+s*y/l*y/16,y,T(E.malachit,.6-x*.018+(hs(x,y>>3,5)-.5)*.4-(y>l-5?.2:0),x+30,y))}H.kasten(-6,5,12,2,E.malachit[0]);H.kasten(-1,-3,3,6,H.C.eisen[6])},1);
 // grüne Flamme über dem Schmelzofen
 if(da('ofen'))teil(of.x,of.y-119,52,70,26,64,6,9,0,true,function(i){for(var y=0;y<52;y++)for(var x=-22;x<=22;x++){var u=y/52,w=20*Math.pow(1-u,.7)*(.75+.5*rau(y/9-i*1.9+60,3,i%6+7)),m=Math.sin(y/8-i*1.05)*4*u,n=Math.abs(x-m)/w+u*.55+(rau(x/5+40,y/7-i*1.7+40,21)-.5)*.7;if(n<=1)H.punkt(x,-y,E.flamme[Math.max(0,Math.min(5,Math.floor((1-n)*7.4)))])}});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'copper-mine',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;(S.steht=S.steht||{})[d.typ]=1;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'copper-ore',x:806,y:1040,r:40,male:function(g,f,h){H=h||H;haufen(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,la=S.L[1],of=S.L[4],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.tor,y:310,r:230,farbe:f,kraft:k},{x:la.x+63,y:la.y-120,r:300,farbe:f,kraft:k},{x:1770,y:300,r:120,farbe:f,kraft:k*.8},{x:of.x,y:of.y-60,r:300,farbe:[.16,1,.46],kraft:k*.9}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
