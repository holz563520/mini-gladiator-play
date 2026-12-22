// WAS DIE DATEI TUT: Kampfbild „Silver Mine“ (RZ14, RAUBZUG_FAHRPLAN.md): Hier wird jeder durchsucht. Gründlich. Vorbild und gemeinsame Bausteine: iron-mine.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
// Aufbau: Berg und Boden Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt, Licht von links oben, Farbreihen dunkel → hell). Alles Stehende mit den Zeichnern aus betriebzeichner.js.
//  oben: helle Bergwand mit Silberadern (ader), obenauf ein Pfahlzaun; davor Schuhregal, Durchsuchungshütte, vergitterter Stollen, Lohnbüro mit drei Schlössern, Ausguck
//  Laufweg: gefegt und mit Kreide gezogen (spur): Stollen → drei Stellen zum Ausziehen → Käfig mit den Kisten → Karren; Abzweig zur Hütte. Bis Stelle 2 Stiefeltritte, danach barfuß.
//  Kleinkram: KLEIN, jedes mit fester Stelle; rund drei Viertel liegen je Mine da (Seed). Drei Fassungen: grün (Kalkfels), trocken (Sandfels), kalt (blaugrauer Fels, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 erz:F('1c2129 2a313b 3a434f 4d5865 65717d 82909b a8b4bc d3dce0'),silber:F('5d6873 84919b aebac1 d5dfe3 f2f8f9 ffffff'),
 staub:F('34353a 43454a 53555a 64666b 76787c 8a8c90 a1a2a5 babbbd'),quarz:F('918e88 aaa7a0 c2bfb7 d6d3cb e7e5de f6f5f0'),dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),wasser:F('1c2a30 26393f 324a50 436067 5c7a7e 8a9f9b'),
 gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('a39c8e c9c2b2 e6e0d0 faf6ea'),samt:F('2a0a2c 43123f 611d55 82306d a34f8a'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565')};
var FASS={
 gruen:{fels:F('2b2e33 44484c 5f6366 7b7f7f 97998f b0b1a5 c8c8bc dfdfd5'),schotter:F('3d3d3c 4f4e4b 625f5a 74706a 847f77 949086 a5a196 b8b4a8'),pfad:F('55493b 6a5c4b 7f705c 92836d a3957e b4a690 c4b8a3 d5cbb8'),gras:F('1f2f14 2c421b 3b5624 4c6b2e 608139 789748 92ad5c'),fern:['6d8797','536d7c','43545c']},
 trocken:{fels:F('3d2f26 5b4838 79624e 967c64 b2967c c9af94 dcc6ab ede0c8'),schotter:F('4f3d2d 665140 7c6552 8f7763 a08772 b19883 c2ab95 d3bfa9'),pfad:F('5f452c 7a5c3e 937250 a98762 bc9b75 cdae89 dcc19e ead5b5'),gras:F('4f3f1c 675427 806b35 988245 ad9858 c2ae6e d4c388'),fern:['c9a078','a97d59','84604a']},
 kalt:{fels:F('262f3a 3b4754 53616f 6e7d8a 8b99a4 a7b3bc c0cad0 d8e0e4'),schotter:F('363d45 474f57 59616a 6f777e 82898f 949a9d a6abad babec0'),pfad:F('4c4a49 605d5a 75716c 88837d 99948d aaa59d bbb6ae cdc9c2'),gras:F('3a453c 4b574c 5d6a5d 707d6f 859182 9ba596 b2baac'),fern:['a3b2c4','8595a9','64748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(14),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var tor=j(1120,12),L=[
  {typ:'waage',x:w===4?j(530,8):j(440,16),y:w===4?j(642,6):j(596,8),r:54,mb:320,mh:300},
  {typ:'bank',x:j(610,8),y:j(1066,8),r:50,mb:320,mh:240},
  {typ:'hunt',x:w===4?j(684,6):j(648,10),y:j(486,6),r:38,mb:260,mh:200},
  {typ:'block',x:j(1240,10),y:j(500,8),r:40,mb:260,mh:240,kette:1},
  {typ:'truhe',x:w===4?j(460,6):j(346,12),y:w===3?j(1010,8):w===4?j(1192,6):j(1120,14),r:44,mb:300,mh:200},
  {typ:'block',x:j(1700,30),y:j(930,10),r:36,mb:240,mh:200,nr:1},
  {typ:'block',x:j(330,24),y:j(925,10),r:34,mb:240,mh:200,nr:2}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'abort',x:170,y:374,mb:260,mh:260},{typ:'schuhe',x:404,y:370,mb:400,mh:260},{typ:'huette',x:744,y:372,mb:460,mh:330},{typ:'tor',x:tor,y:372,mb:620,mh:430},{typ:'buero',x:1440,y:372,mb:440,mh:300},{typ:'ausguck',x:1704,y:376,mb:420,mh:450},{typ:'waesche',x:1916,y:378,mb:280,mh:180}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=490+z()*40;y<(w===3?1180:1350);y+=120+z()*90)D.push({typ:[y<700?'stumpf':'baum','stumpf','fels','stumpf',y<700?'fels':'baum','stumpf'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:260,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null,A:kurve([tor,384],[tor+20,660],[690,760],[836,1110]),B:kurve([tor-6,470],[tor-70,560],[790,540],[772,392])}}
function kurve(a,b,c,d){var L=[];for(var i=0;i<=60;i++){var t=i/60,u=1-t;L.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return L}
function auf(W,t){var i=Math.max(0,Math.min(59.99,t*60)),n=i|0,f=i-n,p=W[n],q=W[n+1],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;return[p[0]+dx*f,p[1]+dy*f,dx/l,dy/l]}
function weit(W,x,y){var d=1e9;for(var k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.12))}return d}
function fuss(x){return 346+7*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
function gipfel(x){var u=(x-S.tor-60)/900,h=34+86*Math.min(1,u*u)+(rau(x/150,4,S.s)-.5)*70+(rau(x/46,5,S.s)-.5)*34;return Math.max(10,h+(rau(x/13,6,S.s)-.5)*12)}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Horizont und Bergwand ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
// Felsblöcke: Abstand zur nächsten und zweitnächsten Mitte, die Mitten stehen in Tabellen
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil((hoch||480)/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i,u=x-X[o],v=y-Y[o],d=Math.max(Math.abs(u)+Math.abs(v)*.55,Math.abs(v)+Math.abs(u)*.35);d*=d;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}
// Silberader: 0 nichts, 1 Quarzsaum, 2 Silber. Dünne, verzweigte Linien (Höhenlinien aus Rauschen), nur wo der Berg gute Laune hat
function ader(x,y){var m=rau(x/240,y/150,S.s+55);if(m<.36)return 0;var g0=rau((x+y*.7)/170,(y-x*.24)/58,S.s+50);if(g0<.25||g0>.75)return 0;var q=hoehe(x,y);if(Math.abs(q)>.07)return 0;var d=Math.abs(q)/(Math.hypot(hoehe(x+2,y)-q,hoehe(x,y+2)-q)/2+.0015),g=Math.min(1,(m-.36)*5)*(.55+rau(x/26,y/22,S.s+56)*.9);if(d<4.4*g)return 2;return d<4.4*g+1+rau(x/11,y/9,S.s+58)*2.4*g?1:0}
function hoehe(x,y){var u=x+y*.7,v=y-x*.24;return rau(u/170,v/58,S.s+50)*.76+rau(u/43,v/21,S.s+51)*.24-.5}
function aderfarbe(a,v,x,y){if(a===1)return T(E.quarz,v+.02,x,y);var f=hs(x>>1,y>>1,57);return f>.7?E.silber[f>.94?5:f>.84?3:1]:T(E.erz,v+.1,x,y)}
// Pfahlzaun auf dem Grat: Der Berg könnte ja weglaufen
function zaun(){var W=H.FASSUNG[S.fn].holz,x,y,i;for(i=0,x=6;x<B0;x+=13,i++){if(rau(x/170,3,S.s+90)<.3)continue;var o=gipfel(x)+5,h=26+hs(i,1,S.s)*13;if(hs(i,2,S.s)<.05)h*=.5;for(y=o-h;y<o+8;y++){var w=Math.min(5,(y-o+h)*.55);for(var a=-w;a<w;a++)P(x+a+(hs(i,3,S.s)-.5)*(o-y)*.12,y,T(W,.62-a/w*.2+(rau(a/2+20,y/14,i)-.5)*.3-(y-o+h<4?-.2:0),x+a|0,y|0))}}
 for(x=0;x<B0;x++)if(rau(x/170,3,S.s+90)>.31){o=gipfel(x)-10;for(y=0;y<4;y++)P(x,o+y,W[y<1?6:y<3?4:1])}}
function wand(b){var s=S.s,gr=bloecke(74,58,s+20,760),kl=bloecke(25,18,s+30,760),A=[0,0,0,0],K=[0,0,0,0],k1=kachel(256,4,s+40),kalt=!!b.schnee||FA===FASS.kalt,tr=FA===FASS.trocken;S.AD=[];
 for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x),h=u-o,l1=o+h*.34+(rau(x/90,7,s)-.5)*44,l2=o+h*.68+(rau(x/110,8,s)-.5)*36,b1=rau(x/120,9,s)>.4?5+rau(x/12,10,s)*7:0,b2=rau(x/130,11,s)>.46?5+rau(x/12,12,s)*7:0;if(Math.abs(x-S.tor)<190)b2=0;
  for(var y=Math.floor(o);y<u;y++){var wx=x+(rau(x/44,y/40,s+1)-.5)*22,wy=y-x*.1+(rau(x/60,y/30,s+2)-.5)*20+200;gr(wx,wy,A);kl(wx+7,wy,K);
   var v=.52+(A[3]-.5)*.3-A[1]*(A[3]*2.6%1-.1)*.4-A[2]*(.16+A[3]*7.3%1*.36)+(K[3]-.5)*.14-K[2]*.11-K[1]*(K[3]*5%1-.4)*.18+k1.l[(y&255)*256+(x&255)]*.14,t=(y-o)/h;if(A[0]<.045)v-=.3;else if(A[0]<.09)v-=.1;if(K[0]<.06)v-=.09;
   v+=.08-t*.2;var a=ader(x,y),d1=y-l1,d2=y-l2,ab=0;
   if(b1&&d1>0&&d1<b1)ab=1+d1/b1;else if(b2&&d2>0&&d2<b2)ab=1+d2/b2;else if(b1&&d1<=0&&d1>-7||b2&&d2<=0&&d2>-7)v-=.17;else if(b1&&d1>=b1&&d1<b1+12||b2&&d2>=b2&&d2<b2+12)v-=.1;
   if(y-o<4)v+=.18;if(u-y<18)v-=.02*(18-(u-y))*.6;
   var c=a?aderfarbe(a,v,x,y):T(FA.fels,v,x,y);if(a===2&&!ab&&x%7===0&&y%5===0)S.AD.push([x,y]);
   if(ab||y-o<5+rau(x/9,1,s)*7){var q=rau(x/14,y/9,s+60);if(kalt&&q>.2)c=T(E.schnee,.72-(ab?ab-1:.2)*.4,x,y);else if(!tr&&q>.5)c=T(FA.gras,.66-(ab?ab-1:.2)*.4+(hs(x,y>>1,3)-.5)*.3,x,y);else if(ab)c=T(FA.fels,.84-(ab-1)*.3,x,y)}
   P(x,y,c)}}}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 var bk=S.L[1],wa=S.L[0],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  // gefegt: die beiden Laufwege, der Streifen vor den Gebäuden, der Platz um Käfig, Bank und Waage
  var pf=Math.max(66-weit(S.A,x,y),50-weit(S.B,x,y),x>170&&x<1650?(52-Math.abs(y-376))*.9-Math.max(0,300-x)*.4-Math.max(0,x-1520)*.4:-60,104-Math.hypot((x-bk.x-130)*.5,(y-bk.y)*1.35),78-Math.hypot((x-wa.x)*.66,(y-wa.y)*1.4));
  if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)-Math.abs(y-S.weg(x)));pf+=(rau(x/50,y/44,s+1)-.5)*14;fe[0][o]=Math.max(-60,pf);
  var ra=Math.min(x,B0-x)/260,ru=(Z0-y)/190;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.32+Math.max(0,1-ru)*.26-(FA===FASS.trocken?.12:.02);
  fe[2][o]=rau(x/200,y/100,s+5)*.66+rau(x/64,y/36,s+6)*.34;                                                             // nackter Fels mit Adern
  fe[3][o]=rau(x/200,y/110,s+7)*.6+rau(x/52,y/30,s+8)*.4+Math.max(0,1-Math.hypot((x-bk.x)/260,(y-bk.y)/110))*.3;         // dunkler Erzstaub
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.15+(rau(x/90,y/60,s+10)-.5)*.09;fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(86,46,s+70,1700),A=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);S.BD=[];
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,by=Math.floor(y/17);
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.schotter,c=0,na=z[5]+(z[5]>-59?(rau(x/75,y/75,S.s+80)-.5)*76:0);
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?FA.pfad:E.wasser;v=.36+(na<16?.1:0)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*9>0){m=1;r=FA.pfad;
    // Besenstriche: halbe Kreise, Reihe für Reihe, wie ein Fischschuppenmuster
    var ux=(x+(by&1)*21+by*5)%42-21,uy=y-by*17+3,q=Math.sqrt(ux*ux+uy*uy*1.7);v=.62+l1*.12+l2*.14+Math.sin(q*1.25)*.075*Math.min(1,z[0]/14)+(q>21?-.05:0)+(a3-.5)*.06;if(z[0]+fr*9<3)v+=.12}
   else if(z[1]+fr*.2>.82){m=2;r=FA.gras;v=.47+l3*.4+l2*.2+(a1-.5)*.2}
   else if(z[2]+fr*.1>.605){m=3;r=FA.fels;pl(x+a2*9,y*1.05,A);v=.56-A[1]*.1-A[2]*.13+(A[3]-.5)*.1+l1*.14+(a3-.5)*.05;if(A[0]<.04)v-=.17;k=ader(x*.9+500,y*1.3+300);if(k){c=aderfarbe(k,v-.05,x,y);if(k===2&&x%5===0&&y%5===0)S.BD.push([x,y])}}
   else if(z[3]+fr*.3>.74){m=4;r=E.staub;v=.5+l1*.24+l2*.26+(a3-.5)*.1}
   else v=.5+l1*.26+l2*.36+l3*.06+(a3-.5)*.08;
   if(schnee&&m!==5&&m!==1&&z[6]+fr*.24>.5){m=6;c=0;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.06;else if(m===3)v+=.08;c=0}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];if(c){Z[o]=c;continue}var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function strich(x,y,n){for(var i=0;i<4;i++)for(var j=0;j<3;j++)if(hs(x+i|0,y+j|0,n)>.24&&mat(x+i,y+j)<5)P(x+i,y+j,E.kreide[1+((i+j)&1)])}
function kreide(t,x,y,k){if(mat(x,y)>4)return;var L=200,c=H.leinwand(L,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),L/2,2,16,'#000');var d=g.getImageData(0,0,L,24).data;k=k||2;for(var j=0;j<24;j++)for(var i=0;i<L;i++)if(d[(j*L+i)*4+3]>110)for(var e=0;e<k*k;e++)if(hs(i*2+e,j,8)>.16)P(x-L*k/2+i*k+e%k,y-10*k+j*k+(e/k|0),E.kreide[2+(e&1)])}
function sohle(x,y,l,n){if(mat(x,y)>4||mat(x,y)===3)return;if(n){oval(x,y+3,2.6,3.4,function(a,c){ton(a,c,.78)});oval(x,y-1.5,3.3,3,function(a,c){ton(a,c,.8)});for(var i=0;i<4;i++)ton(x-3+i*2,y-6-(i===(l?2:1)?1:0),.7);return}oval(x,y,3.8,5.6,function(a,c,u,v){ton(a,c,v<-.2?.74:.84)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,p,n,s=S.s,O=function(X,W,d){return weit(W,X[0],X[1])<d};
 // Schotter: feine Splitter überall, größere Brocken nur am Rand. Der Laufweg bleibt sauber
 for(i=0;i<13000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===1||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.16);ton(x+1,y,1.1);ton(x+1,y+1,.78);ton(x+2,y+1,.82)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(mi<z()*1.05)continue;m=mat(x,y);if(m>4||m===1)continue;kiesel(x,y,1.6+z()*(mi>.8?4.4:2.4),i%13===0?E.erz:i%3?FA.schotter:FA.fels,i)}
 for(x=6;x<B0;x+=9+z()*20){y=fuss(x)+z()*13;if(x>560&&x<1560)continue;kiesel(x,y,4+z()*8,z()<.15?E.erz:FA.fels,x|0)}
 // der Hauptgang: eine Silberader quer über den Platz. Unter dem Laufweg ist sie weggefegt, sicher ist sicher
 for(j=0;j<3;j++)for(x=j?[0,560,1290][j]:150;x<(j?[0,800,1560][j]:1930);x++){var e=(x-[0,560,1290][j])/250,yc=812+(rau(x/210,4,s)-.5)*120+(rau(x/47,5,s)-.5)*40+(j?(j===1?-1:1)*e*(70+rau(x/30,j,s)*24):0),hw=(j?4.5*(1-e):3.5+rau(x/58,6,s)*7)*Math.min(1,(rau(x/84,7+j,s)-.2)*5),rand=.8+rau(x/13,8,s)*2.2;[auf(S.A,.3),auf(S.A,.52),auf(S.A,.74)].map(function(p,n){return[p[0]+[176,150,-150][n],p[1]+[-34,6,-34][n]]}).concat([[1520,884]]).forEach(function(p){hw*=Math.max(0,Math.min(1,Math.max(Math.abs(x-p[0])-86,Math.abs(yc-p[1])*1.6-30)/24))});if(!(hw>.8))continue;hw*=1+(rau(x/7,9,s)-.5)*.5;
  for(y=Math.floor(yc-hw-rand);y<=yc+hw+rand;y++){m=mat(x,y);if(m===1||m>4)continue;var q=Math.abs(y-yc);P(x,y,aderfarbe(q<hw?2:1,.36+(yc-y)/(hw+rand)*.22,x,y));if(q<hw&&x%5===0&&y%4===0)S.BD.push([x,y])}}
 // Glimmer im Schotter
 for(i=0;i<620;i++){x=z()*B0;y=380+z()*1040;m=mat(x,y);if(m&&m!==4)continue;P(x,y,E.silber[3+(i&1)*2]);if(i%5===0)P(x+1,y,E.silber[2])}
 // einzelne Silberkrümel: jemand wird dafür büßen
 for(i=0;i<70;i++){x=z()*B0;y=400+z()*1000;m=mat(x,y);if(m>4||m===1)continue;kiesel(x,y,1.5+z()*1.6,E.erz,i+50);P(x,y-1,E.silber[4]);P(x+1,y-1,E.silber[2])}
 // Tritte: bis zur zweiten Stelle in Stiefeln, danach barfuß. Zur Hütte viele hin, wenige zurück
 for(n=0;n<3;n++)for(i=1;i<46;i++){p=auf(S.A,(i+n*.33)/47);var a=(i&1?7:-7)+(n-1)*22;sohle(p[0]-p[3]*a,p[1]+p[2]*a,i&1,p[1]>S.A[33][1])}
 for(n=0;n<3;n++)for(i=1;i<18;i++){p=auf(S.B,(i+n*.33)/19);a=(i&1?6:-6)+(n-1)*17;sohle(p[0]-p[3]*a,p[1]+p[2]*a,i&1,0)}
 for(i=0;i<9;i++){p=auf(S.B,1);sohle(p[0]-40-i*15,p[1]+4+(i&1?7:-4),i&1,1)}
 // Kreidespur: zwei Striche, wo sie sich treffen, bleibt es offen
 [[S.A,46,S.B,36,260],[S.B,34,S.A,46,110]].forEach(function(q,k){for(i=0;i<=q[4]*2.4;i++){p=auf(q[0],i/q[4]/2.4);for(j=-1;j<2;j+=2){x=p[0]-p[3]*q[1]*j;y=p[1]+p[2]*q[1]*.9*j;if(y<392||O([x,y],q[2],q[3])||rau(i/11,j+3,s+k)<.13)continue;strich(x,y,k)}}});
 // drei Stellen zum Ausziehen: Querstrich, zwei Fußumrisse, Nummer und Befehl daneben
 S.ST=[.3,.52,.74].map(function(t,n){p=auf(S.A,t);for(i=-42;i<=42;i+=2)if(hs(i,n,3)>.08){strich(p[0]-p[3]*i,p[1]+p[2]*i*.9,2)}
  for(j=-1;j<2;j+=2)for(i=0;i<40;i++){a=i/40*TAU;var q=1-.22*Math.sin(a);strich(p[0]+j*13+Math.cos(a)*7*q,p[1]-22+Math.sin(a)*12,4)}
  kreide(['stelle1','stelle2','stelle3'][n],p[0]+(n===2?-150:n?150:176),p[1]+(n===1?6:-34));return p});
 p=auf(S.B,.42);kreide('ab1',p[0]-10,p[1]+58);p=auf(S.B,.5);pfeil(p[0],p[1]-2,-1);
 function pfeil(x,y,r){for(i=0;i<34;i+=2)strich(x+i*r,y,5);for(i=0;i<14;i+=2){strich(x+(34-i)*r,y-i*.8,5);strich(x+(34-i)*r,y+i*.8,5)}}
 // alles gezählt: Steine in Reihe, einer fehlt
 for(i=0;i<9;i++){x=1372+i*37;y=918+(i%2)*3;if(mat(x,y)>4)continue;if(i===5){for(j=0;j<30;j++){a=j/30*TAU;strich(x+Math.cos(a)*12,y+Math.sin(a)*8,6)}H_wort('?',x,y-7,1)}else{kiesel(x,y,11+hs(i,1,s)*2,FA.fels,i+70);H_wort(String(14+i),x,y-7,1)}}
 function H_wort(t,x,y){var c=H.leinwand(24,20),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,t,12,1,16,'#000');var d=g.getImageData(0,0,24,20).data;for(var q=0;q<480;q++)if(d[q*4+3]>110)P(x-12+q%24,y-1+(q/24|0),t==='?'?E.kreide[3]:E.dunkel[2])}
 kreide('zahl',1520,884);
 // Büschel auf dem Bewuchs, dazu einzelne in Ritzen
 for(i=0;i<4600;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>0||i%52))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function erz(x,y,r,k,o){if(r<3)H.klumpen(x,y,r,r*.8,E.erz,{k:k,v:.56});else fels(x,y,r*1.08,r*.92,k,.58,E.erz);for(var i=0;i<r*1.1;i++){var a=x+(hs(k,i,1)-.6)*r*1.4,c=y+(hs(k,i,2)-.68)*r*1.2;H.punkt(a,c,E.silber[4+(i&1)]);if(i%3===0)H.punkt(a+1,c,E.silber[2])}}
function schloss(x,y,g,k){g=g||1;for(var a=Math.PI;a<=TAU;a+=.12)H.kasten(x+Math.cos(a)*4*g,y+Math.sin(a)*5*g,2,2,H.C.eisen[5]);for(var j=0;j<9*g;j++)for(var i=-6*g;i<6*g;i++)H.punkt(x+i,y+j,T(k?H.C.bronze:H.C.eisen,.66-i/g*.04-j/g*.03,x+i+300,y+j+400));H.kasten(x-1,y+3*g,2,4*g,E.dunkel[0])}
function kette(ax,ay,bx,by,h){var n=Math.max(2,Math.round(Math.hypot(bx-ax,by-ay)/6));for(var i=0;i<=n;i++){var t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t+Math.sin(t*Math.PI)*h;for(var a=0;a<TAU;a+=.6)H.punkt(x+Math.cos(a)*(i&1?3.4:2),y+Math.sin(a)*(i&1?1.8:2.8),H.C.eisen[a>3?6:3])}}
// Eisenbeschlagene Kiste, Fuß bei x,y. offen: Deckel nach hinten, voll: Erz bis über den Rand
function kiste(x,y,w,h,k,offen,voll){var X,Y,q,v,d=Math.round(h*.52),r=H.C.holz;function band(X){var a=Math.abs(X);return a>w/2-3||Math.abs(a-w*.25)<1.6}
 H.kasten(x-w/2-1,y-h-(offen?d+3:d+1),w+2,h+(offen?d+4:d+2),E.dunkel[1]);
 if(offen){for(Y=0;Y<d+3;Y++)for(X=-w/2+1;X<w/2-1;X++)H.punkt(x+X,y-h-Y,band(X)||Y>d?T(H.C.eisen,.42-X/w*.2,x+X+200,Y+90):T(r,.24+Y/d*.12,x+X+200,Y+90));for(Y=0;Y<6;Y++)for(X=-w/2+3;X<w/2-3;X++)H.punkt(x+X,y-h-Y+3,E.dunkel[Y>3?0:1]);
  if(voll)for(q=0;q<9;q++){var u=(hs(k,q,1)-.5)*1.7;erz(x+u*w*.42,y-h-1-(1-u*u)*7*hs(k,q,2),4+hs(k,q,3)*2.6,k+q)}}
 else for(Y=0;Y<d;Y++)for(q=Math.sqrt(1-Math.pow(Y/d,3)*.16),X=-w/2*q;X<w/2*q;X++)H.punkt(x+X,y-h-Y,band(X)?T(H.C.eisen,.5+Y/d*.4-X/w*.24,x+X+200,Y+90):T(r,.5+Y/d*.34-X/w*.2-(Y%7===6?.14:0),x+X+200,Y+90));
 for(Y=0;Y<h;Y++)for(X=-w/2;X<w/2;X++){v=.56-X/w*.24-Y/h*.12;H.punkt(x+X,y-Y,band(X)||Y<3||Y>h-4?T(H.C.eisen,v+(Y>h-4?.12:0),x+X+200,Y+60):T(r,v+(rau((x+X)/9+60,Y/2+30,k)-.5)*.3-(Y%8===0?.18:0),x+X+200,Y+60))}
 [-w*.24,w*.24,-w/2+2,w/2-3].forEach(function(a){for(q=5;q<h;q+=7)H.punkt(x+a,y-q,H.C.eisen[7])});if(!offen)schloss(x,y-h+1,w>36?1:.8,1);else H.kasten(x-3,y-h+3,6,7,H.C.eisen[5])}
// Gitter vor dem Stollen, i = wie weit es gerade zittert. Auch als bewegtes Teil
var W0=62,TH=118;
function drin(x,y){return Math.abs(x)<W0&&y<2&&(y>-TH+W0*.7?1:Math.pow(x/W0,2)+Math.pow((y+TH-W0*.7)/(W0*.7),2)<1)}
function gitter(i){var x,y,j,q;for(y=-TH-4;y<2;y++)for(x=-W0;x<W0;x++)if(drin(x,y)){var t=Math.max(Math.abs(x)/W0,-y/TH);H.punkt(x,y,T(E.dunkel,.05+(t>.66?(t-.66)*.9:0)+(y>-16?(y+16)*.02:0)+(rau(x/7+20,y/6+40,14)-.5)*.2,x+90,y+220))}
 [[26,72,.14],[42,92,.26]].forEach(function(q,n){br(-q[0],-12+n*6,-q[0],-q[1],6+n*2,H.C.holz,q[2],n,{rund:1});br(q[0],-12+n*6,q[0],-q[1],6+n*2,H.C.holz,q[2]-.05,n+3,{rund:1});br(-q[0]-5,-q[1]-3,q[0]+5,-q[1]-3,7+n*2,H.C.holz,q[2]+.05,n+6,{rund:1})});
 for(j=0;j<26;j++){x=(hs(j,1,33)-.5)*104;y=-14-hs(j,2,33)*84;if(drin(x,y)&&Math.abs(x)>18){H.punkt(x,y,E.silber[1+j%4]);if(j%4===0)H.punkt(x+1,y,E.silber[0])}}laterne(-8,-66,1);
 var d=[0,1,-1,1][i%4];for(x=-54;x<=54;x+=12)for(y=-TH;y<1;y++)for(q=0;q<5;q++)if(drin(x+q-2,y))H.punkt(x+q-2+d,y,H.C.eisen[q<1?5:q<3?4:1]);[-94,-62,-30,-6].forEach(function(h){for(x=-W0;x<W0;x++)for(q=0;q<6;q++)if(drin(x,h+q))H.punkt(x,h+q,H.C.eisen[q<1?6:q<4?3:1]);for(x=-54;x<=54;x+=12)H.kasten(x-1+d,h+1,2,2,H.C.eisen[7])});
 // drei Schlösser. Das vierte ist gestohlen
 [-84,-52,-20].forEach(function(h,n){schloss(30+d*(n+1),h,1.15,n===1)});H.kasten(27,-2,8,1,H.C.eisen[1])}

// ── Große Dinge ──
var DING={
 // Vergitterter Stollen: Quadermauer mit Bogen, Türstock wie auf der Weltkarte, großes Schild
 tor:function(d){var i,r,x;for(r=0;r<12;r++)for(i=-6;i<=6;i++){x=i*31+(r%2)*15;if(Math.abs(x)>188-r*5||Math.abs(x)<W0+2&&r<9)continue;quader(x+(hs(r,i+9,d.k)-.5)*2,-7-r*15.4,15.6,7.8,d.k+r*17+i,.5+(hs(r,i+9,d.k+1)-.5)*.2-(x>0?.05:0))}
  gitter(0);for(i=0;i<9;i++){var a=Math.PI+i/8*Math.PI;quader(Math.cos(a)*(W0+9),-TH+W0*.7+Math.sin(a)*(W0*.7+10),11,10,d.k+i+300,.68+(hs(i,1,d.k)-.5)*.14)}for(i=0;i<5;i++)[-1,1].forEach(function(s){quader(s*(W0+9),-8-i*15,10,7.6,d.k+i*3+s+400,.62-s*.06+(hs(i,s+2,d.k)-.5)*.14)});quader(0,-TH-13,12,14,d.k+500,.8);
  // Schlussstein mit Auge: Es sieht alles, auch die Zunge
  oval2(0,-TH-13,9,5,function(x,y,q){H.punkt(x,y,q>.7?E.dunkel[1]:x*x+(y+TH+13)*(y+TH+13)<12?E.dunkel[0]:E.quarz[5])});
  balken(-104,4,-100,-196,17,.56,d.k+1);balken(104,4,100,-196,17,.46,d.k+2);balken(-126,-194,126,-197,20,.6,d.k+5,{nagel:[24,226]});for(i=0;i<4;i++){H.seil(-112,-190+i*4,-91,-188+i*4,1,4);H.seil(91,-188+i*4,112,-190+i*4,1,4)}
  H.schild(0,-186,190,42,[[H.t('tor1'),2],[H.t('tor2'),2]],{k:4});H.dach(0,-240,270,38,H.FASSUNG[S.fn].dach,d.k,{oben:226,lage:12});
  // rote Fahne wie der Lappen auf der Weltkarte
  H.kasten(-119,-150,16,40,H.C.rot[3]);H.kasten(-119,-150,3,40,H.C.rot[4]);for(i=0;i<16;i++)H.kasten(-119+i,-110,1,hs(i,1,3)*9,H.C.rot[2]);schloss(-111,-134,.9);
  // Buch über Ein- und Ausgänge. Die Rechnung geht nicht auf
  for(i=0;i<3;i++)br(113,-104+i*17,205,-105+i*17,17,H.C.holz,.36+i*.03,d.k+30+i,{zack:4,nagel:[6,84]});for(r=0;r<2;r++){H.wort(H.t(r?'raus':'rein'),130,-107+r*19,1,E.kreide[3]);for(i=0;i<(r?13:14);i++)if(i%5===4)for(x=0;x<13;x++)H.punkt(147+(i/5|0)*17+x,-96+r*19-x*.5,E.kreide[3]);else H.kasten(148+(i/5|0)*17+i%5*3,-104+r*19,1,10,E.kreide[2+(i&1)])}H.wort(H.t('suche'),160,-68,1,E.kreide[3]);
  br(-196,-60,-134,-61,5,H.C.holz,.5,9);for(i=0;i<4;i++){H.kasten(-190+i*15,-58,2,5,H.C.eisen[4]);H.klumpen(-189+i*15,-44,5,8,H.C.leder,{v:.56,rau:.1,k:i});for(r=0;r<4;r++)H.kasten(-193+i*15+r*2,-38,1,5,H.C.leder[4])}H.schild(-164,-88,70,15,[[H.t('warm'),1]],{k:7,r:H.C.bleich})},
 // Durchsuchungshütte: roter Vorhang, darunter schauen nur leere Sandalen heraus
 huette:function(d){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<12;i++)br(-91+i*16.5,2,-91+i*16.5,-116-hs(i,1,d.k)*4,17,f.brett,.42+hs(i,2,d.k)*.18-(i>8?.05:0),d.k+i,{zack:3});balken(-99,4,-98,-122,12,.56,d.k+20);balken(99,4,98,-122,12,.44,d.k+21);
  for(y=-88;y<3;y++)for(x=6;x<56;x++)H.punkt(x,y,T(E.dunkel,.12+(y>-14?.25:0)+(hs(x>>1,y>>1,3)-.5)*.2,x,y+90));[18,34].forEach(function(x){H.kasten(x,-5,8,4,H.C.leder[3]);H.kasten(x+1,-7,2,3,H.C.leder[5]);H.kasten(x+5,-7,2,3,H.C.leder[5])});br(2,4,2,-92,7,f.holz,.55,1);br(60,4,60,-92,7,f.holz,.45,2);br(-4,-92,66,-93,8,f.holz,.62,3);vorhang(0);
  // Schalter: Hier gibt man ab, was man nicht hat
  H.kasten(-76,-84,56,30,E.dunkel[2]);br(-80,-86,-16,-86,6,f.holz,.6,7);br(-82,-52,-14,-52,9,f.holz,.68,8);for(i=0;i<5;i++)H.kasten(-68+i*10,-83,2,29,H.C.eisen[4]);H.kasten(-34,-62,10,6,E.samt[3]);erz(-29,-64,3.4,4);H.kasten(-64,-63,6,8,H.C.knochen[4]);H.kasten(-63,-68,3,5,E.gelb[3]);
  H.schild(-48,-46,92,30,[[H.t('hut1'),1],[H.t('hut2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02});for(y=-176;y<-148;y++)H.kasten(-66,y,16,1,FA.fels[y%7===0?1:4]);H.kasten(-69,-180,22,5,FA.fels[5]);H.dach(0,-170,238,56,f.dach,d.k,{oben:186,lage:12});H.schild(0,-150,142,24,[[H.t('hut3'),2]],{k:5});
  // Nummernhaken und Glocke für den Nächsten
  br(76,-74,76,-90,4,H.C.eisen,.6,4);for(i=0;i<3;i++)br(70+i*4,-72+i*2,72+i*5,-58+i*2,8,H.C.bleich,.7-i*.08,i);H.wort(H.t('nummer'),82,-70,1,H.C.rot[2])},
 // Regal der beschlagnahmten Schuhe
 schuhe:function(d){var i,r,n=0;balken(-118,3,-118,-118,9,.5,d.k);balken(118,3,118,-118,9,.44,d.k+1);for(r=0;r<3;r++){br(-126,-16-r*33,126,-16-r*33,9,H.C.holz,.58-r*.02,d.k+2+r,{nagel:[12,240]});br(-120,-10-r*33,120,-10-r*33,5,H.C.holz,.26,d.k+7+r);
   for(i=0;i<8;i++,n++){if(hs(n,1,d.k)<.12)continue;var x=-108+i*28,y=-21-r*33,L=[H.C.leder,H.C.rinde,H.C.stroh,H.C.leder,H.C.grau][hs(n,2,d.k)*5|0],hoch=hs(n,3,d.k)<.55;for(var e=0;e<2;e++){var X=x+e*10,Y=y-(e?0:1);if(hoch){H.kasten(X,Y-13,7,11,L[e?4:3]);H.kasten(X,Y-13,2,11,L[5]);H.kasten(X,Y-14,7,2,L[1])}else{H.kasten(X+1,Y-8,2,6,L[5]);H.kasten(X+5,Y-6,2,5,L[4])}H.kasten(X,Y-4,11,5,L[e?3:2]);H.kasten(X,Y+1,11,1,L[0])}}}
  H.schild(0,-138,178,32,[[H.t('schuh1'),1],[H.t('schuh2'),1]],{k:3});
  // ein Absatz steht offen: Darum
  br(20,3,20,-9,16,H.C.leder,.5,3);H.kasten(12,-1,12,4,H.C.leder[1]);erz(33,-1,4,6);H.klumpen(6,-1,4,3,H.C.leder,{v:.4})},
 // Lohnbüro: drei Schlösser an der Tür, daneben fehlt die halbe Wand
 buero:function(d){var i,r,x,y,f=H.FASSUNG[S.fn];for(r=0;r<8;r++)for(i=-3;i<=3;i++){x=i*29+(r%2)*14;if(Math.abs(x)>96)continue;quader(x,-7-r*15,14.8,7.7,d.k+r*9+i,.5+(hs(r,i+5,d.k)-.5)*.2)}
  for(y=-90;y<3;y++)for(x=-74;x<-18;x++)H.punkt(x,y,T(H.C.eisen,.46-(x+46)/56*.16+(y%31===0?-.2:0)+(rau(x/6+30,y/9+30,4)-.5)*.2,x+99,y+99));for(i=0;i<3;i++){H.kasten(-76,-80+i*31,60,7,H.C.eisen[2]);H.kasten(-76,-80+i*31,60,2,H.C.eisen[5]);schloss(-28,-76+i*31,1.2,i!==1);for(x=0;x<5;x++)H.kasten(-72+x*8,-77+i*31,2,2,H.C.eisen[7])}
  // Loch in der Mauer, groß genug für einen Mann mit Kiste
  for(y=-86;y<2;y++)for(x=8;x<80;x++){var q=Math.pow((x-44)/33,2)+Math.pow((y+38)/46,2)+(rau(x/9+20,y/9+40,d.k)-.5)*.7;if(q<1)H.punkt(x,y,q>.8?FA.fels[y>-38?5:1]:T(E.dunkel,.1+(y>-24?(y+24)*.02:0),x,y+99))}for(i=0;i<3;i++)kiste(34+i*13,-2-i*2,18,10,i,i===1,0);for(i=0;i<9;i++)fels(20+hs(i,1,7)*66,1+hs(i,2,7)*5,5+hs(i,3,7)*4,4,i,.56);
  H.schild(-44,-116,88,17,[[H.t('lohn1'),1]],{k:8});H.schild(46,-104,84,16,[[H.t('lohn2'),1]],{k:9,r:H.C.bleich,schief:.05});H.dach(0,-164,228,46,f.dach,d.k,{oben:178,lage:12})},
 // Ausguck: steinerner Turm im Berg, alle Läden zu. Wachen stehen, wenn überhaupt, auf dem Holzturm davor
 ausguck:function(d){var i,r,x,y,f=H.FASSUNG[S.fn];for(r=0;r<16;r++)for(i=-2;i<=2;i++){x=i*24+(r%2)*12-6;if(Math.abs(x)>54-r*.6)continue;quader(x,-7-r*14.6,12.4,7.6,d.k+r*9+i,.54-x/50*.12+(hs(r,i+5,d.k)-.5)*.18)}
  for(y=-70;y<3;y++)for(x=-18;x<18;x++)if(y>-52||x*x+(y+52)*(y+52)<324)H.punkt(x,y,T(H.C.holz,.4-(x%9===0?.2:0)+(rau(x/3+20,y/20+30,3)-.5)*.3,x+90,y+99));H.kasten(-19,-50,38,4,H.C.eisen[3]);H.kasten(-19,-18,38,4,H.C.eisen[3]);[-112,-156].forEach(function(h,k){H.kasten(-6+k*8,h,8,24,E.dunkel[0]);H.kasten(-8+k*8,h+24,12,3,FA.fels[6])});
  for(i=0;i<8;i++)br(-63+i*18,-224,-63+i*18,-252-hs(i,1,d.k)*5,17,f.brett,.46+hs(i,2,d.k)*.16,d.k+i,{zack:4});balken(-72,-224,72,-225,10,.6,d.k+9);balken(-58,-250,-58,-296,8,.5,d.k+10);balken(58,-250,58,-296,8,.42,d.k+11);for(y=-292;y<-256;y++)for(x=-52;x<53;x++)H.punkt(x,y,T(f.brett,.34-(x%13===0?.2:0)+(hs(x>>1,y>>2,2)-.5)*.2,x+99,y+399));br(-50,-262,50,-286,6,f.holz,.5,12);
  H.dach(0,-330,170,44,f.dach,d.k,{oben:40,lage:11});H.schild(0,-92,104,30,[[H.t('turm1'),1],[H.t('turm2'),1]],{k:11,r:H.C.bleich,schief:.02});oval2(0,-200,19,11,function(x,y,q){H.punkt(x,y,q>.78?E.dunkel[1]:x*x+(y+200)*(y+200)<34?E.dunkel[0]:E.quarz[4])});br(-24,-200,24,-206,5,f.holz,.6,13)},
 // Latrine mit Sieb: Das Haus verliert nichts
 abort:function(d){var i,x,y,f=H.FASSUNG[S.fn];for(i=0;i<6;i++)br(-38+i*15,2,-38+i*15,-104-hs(i,1,d.k)*4,15,f.brett,.44+hs(i,2,d.k)*.16,d.k+i,{zack:3});for(y=-88;y<2;y++)for(x=-22;x<22;x++)H.punkt(x,y,T(H.C.holz,.5-(x%11===0?.22:0)+(rau(x/3+20,y/22+30,5)-.5)*.34,x+90,y+99));for(y=-10;y<=10;y++)for(x=-9;x<9;x++)if(x*x+y*y<72&&(x-5)*(x-5)+y*y>56)H.punkt(x,-68+y,E.dunkel[1]);H.kasten(12,-44,4,8,H.C.eisen[5]);schloss(17,-36,.8);
  H.dach(0,-136,116,36,f.dach,d.k,{oben:88,lage:11});H.schild(0,-104,84,16,[[H.t('abort1'),1]],{k:5});
  balken(56,3,60,-34,6,.5,1);balken(100,3,96,-34,6,.44,2);oval2(78,-36,27,8,function(x,y,q){H.punkt(x,y,q>.72?H.C.holz[y<-36?4:6]:(x+y&3)===0||(x-y&3)===0?H.C.seil[4]:E.dunkel[2])});H.klumpen(70,-38,4,2.6,H.C.rinde,{v:.4});erz(84,-38,3.4,2);H.schild(80,-66,70,28,[[H.t('abort2'),1],[H.t('abort3'),1]],{k:14,r:H.C.bleich,schief:.03});br(79,-52,79,-44,4,H.C.holz,.5,3)},
 waesche:function(d){balken(-84,3,-80,-108,9,.5,d.k);balken(84,3,80,-104,9,.44,d.k+1);H.schild(0,-30,122,28,[[H.t('leine1'),1],[H.t('leine2'),1]],{k:13,r:H.C.bleich});br(0,2,0,-8,6,H.C.holz,.4,2)},
 // Waage für Leute: gewogen wird vor der Schicht und danach
 waage:function(d){var i;balken(-56,2,56,0,13,.5,d.k);balken(-20,-2,-3,-60,8,.4,d.k+1);balken(20,-2,3,-60,8,.36,d.k+2);balken(0,0,0,-150,13,.54,d.k+3);br(-74,-124,74,-142,10,H.C.eisen,.6,d.k+4,{rund:1});H.klumpen(0,-134,8,8,H.C.bronze,{v:.64,rau:0});H.klumpen(0,-154,6,6,H.C.bronze,{v:.7,rau:0});
  [[-68,-124,-48],[68,-140,-72]].forEach(function(q,n){kette(q[0],q[1],q[0]-24,q[2],0);kette(q[0],q[1],q[0]+24,q[2],0);br(q[0]-31,q[2]+2,q[0]+31,q[2]+2,8,H.C.bronze,.56,n);br(q[0]-25,q[2]+8,q[0]+25,q[2]+8,5,H.C.bronze,.3,n)});
  // links das Gewicht „ein Mann“, rechts Brot, Schuh und eine Feder
  for(i=0;i<30;i++){var w=15+i*.16;for(var x=-w;x<w;x++)H.punkt(-68+x,-80+i,T(H.C.eisen,.54-x/w*.24+(i<3?.16:0),x+99,i+60))}H.wort(H.t('gewicht1'),-68,-76,1,H.C.knochen[6]);H.wort(H.t('gewicht2'),-68,-66,1,H.C.knochen[6]);for(var a=Math.PI;a<TAU;a+=.1)H.kasten(-68+Math.cos(a)*6,-80+Math.sin(a)*7,3,3,H.C.eisen[5]);
  H.klumpen(56,-79,10,6,H.C.leder,{v:.66,rau:.06});H.kasten(72,-90,7,13,H.C.leder[4]);H.kasten(72,-79,13,5,H.C.leder[3]);for(i=0;i<13;i++)H.kasten(84+i*.5,-79-i,3-(i>9?1:0),1,H.C.knochen[6]);
  H.schild(0,-34,118,32,[[H.t('waage1'),1],[H.t('waage2'),1]],{k:d.k%20,r:H.C.bleich,schief:.02})},
 // Sortierpranger: Die Hände dürfen durch, der Rest bleibt hier
 bank:function(d){var i;balken(-70,2,-66,-40,10,.4,d.k);balken(70,2,66,-40,10,.34,d.k+1);br(-64,-12,64,-14,8,H.C.holz,.34,d.k+2);for(i=0;i<3;i++)br(-82,-52+i*8,82,-52+i*8,9,H.C.holz,.66-i*.03,d.k+4+i,{zack:3,nagel:[8,152]});br(-82,-33,82,-33,9,H.C.holz,.42,d.k+9,{zack:3});
  [['bank1',-52],['bank2',-2],['bank3',48]].forEach(function(q,k){H.kasten(q[1]-20,-64,40,10,E.dunkel[2]);for(i=0;i<(k<2?7:2);i++)k===0?erz(q[1]-14+i*4.6,-63-hs(i,k,4)*7,5,i+k*9):k===1?fels(q[1]-14+i*4.6,-63-hs(i,k,4)*6,6,5,i+k*9,.6):erz(q[1]-8+i*14,-62,3,i);br(q[1]-22,-54,q[1]+22,-54,13,H.C.holz,.6,k+20,{zack:2});H.wort(H.t(q[0]),q[1],-61,1,H.C.holz[0])});
  balken(-74,-50,-74,-106,9,.5,d.k+10);balken(66,-50,66,-106,9,.44,d.k+11);br(-80,-88,74,-89,24,H.C.holz,.6,d.k+12,{nagel:[8,146]});br(-78,-88,72,-89,2,H.C.holz,.08,1);[-50,-26,16,40].forEach(function(x){oval2(x,-88,7,7,function(a,c,q){H.punkt(a,c,q>.7?H.C.eisen[c<-88?3:6]:E.dunkel[1])})});schloss(-5,-90,.9,1);H.schild(-4,-116,104,16,[[H.t('bank4'),1]],{k:15,r:H.C.bleich,schief:-.02});
  for(i=0;i<14;i++)erz(-60+hs(i,1,8)*110,4+hs(i,2,8)*8,1.6+hs(i,3,8)*1.4,i);balken(92,3,91,-122,8,.5,d.k+13);br(92,-118,72,-120,5,H.C.holz,.6,2,{rund:1});laterne(73,-111,1)},
 // Hunt mit Gitterdeckel, Siegel und Schloss
 hunt:function(d){var i;for(i=0;i<9;i++)erz(-36+i*9,-61-hs(i,1,d.k)*6,8,d.k+i);for(i=0;i<4;i++)br(-50+i*1.6,-54+i*12,50-i*1.6,-54+i*12,12,H.C.holz,.6-i*.05,d.k+i,{zack:2,nagel:[7,88]});[-46,0,44].forEach(function(x,i){br(x,-60,x*.94,-12,7,H.C.eisen,.44,i,{nagel:[5,40]})});br(-54,-59,54,-60,7,H.C.eisen,.5,3);br(-46,-10,46,-10,8,H.C.holz,.36,7);
  br(-52,-78,52,-79,4,H.C.eisen,.56,8);for(i=0;i<9;i++)br(-48+i*12,-60,-48+i*12,-78,3,H.C.eisen,.6,i);schloss(24,-60,1.2,1);H.klumpen(-22,-34,7,7,H.C.rot,{v:.5,rau:.16});H.seil(-22,-58,-22,-40,0,2);H.wort(H.t('siegel'),6,-40,1,H.C.knochen[6]);
  [-30,30].forEach(function(x,i){for(var a=0;a<TAU;a+=.08)for(var r=0;r<13;r++)H.punkt(x+Math.cos(a)*r,-9+Math.sin(a)*r,r>10?H.C.eisen[a>Math.PI?5:3]:T(H.C.holz,.5-Math.cos(a)*.1-Math.sin(a)*.2-(r>8?.2:0),a*20,r));H.klumpen(x,-9,3,3,H.C.eisen,{v:.6,rau:0})});H.seil(54,-26,76,2,5,4)},
 // Felsen mit Ader: gezählt, einer sogar angekettet
 block:function(d){var g=d.r/38,i;fels(22*g,-15*g,27*g,20*g,d.k+3,.46);fels(-6*g,-26*g,36*g,31*g,d.k,.56);fels(-34*g,-8*g,16*g,12*g,d.k+7,.56);
  for(i=0;i<34;i++){var x=-34*g+i*1.5*g,y=-34*g+i*.62*g+Math.sin(i/4+d.k)*3;H.kasten(x,y-2,3,8,E.quarz[2+(i&1)]);H.kasten(x,y,3,4,E.erz[2+(i%3)]);if(hs(i,1,d.k)<.45)H.punkt(x+1,y+1,E.silber[4+(i&1)])}
  if(d.kette){kette(-44,-8,38,-34,5);kette(-42,-36,46,-12,5);schloss(2,-20,1.4);br(-66,2,-66,-34,5,H.C.holz,.5,1);H.schild(-66,-56,84,28,[[H.t('leck1'),1],[H.t('leck2'),1]],{k:5,r:H.C.bleich,schief:-.03})}else{H.klumpen(8*g,-12*g,9,7,E.quarz,{v:.8,rau:.2});H.wort(H.t(d.nr<2?'stein1':'stein2'),8*g,-12*g-7,1,H.C.rot[1])}},
 // Eisentruhe, an vier Pflöcke gekettet
 truhe:function(d){var i,x,y,w=50;[[-76,6],[76,6]].forEach(function(p,k){br(p[0],3,p[0],-14,7,H.C.eisen,.5,k,{rund:1})});
  for(y=0;y<26;y++)for(x=-w;x<w;x++)H.punkt(x*(1-y*y/5200),-42-y,T(H.C.eisen,.5+y/26*.36-x/w*.14-(y===13?.2:0),x+99,y+99));for(y=0;y<42;y++)for(x=-w;x<w;x++)H.punkt(x,-y,T(H.C.eisen,.44-x/w*.14-y%21/90-(y===41?.26:0)+(rau(x/9+30,y/7+30,d.k)-.5)*.16,x+99,y+60));
  [-40,-14,12,38].forEach(function(x){br(x,0,x,-66,8,H.C.eisen,.3,x+60,{nagel:[6,20,34,50,60]})});br(-w,-2,w,-2,6,H.C.eisen,.26,3);[-27,-1,25].forEach(function(x,i){schloss(x,-38,1.3,i===1)});kette(-76,-10,-50,-30,8);kette(76,-10,50,-30,8);H.schild(0,-10,108,16,[[H.t('truhe'),1]],{k:d.k%40,r:H.C.bleich,schief:.02})},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56)},
 stumpf:function(d){var g=.9+hs(d.k,2,1)*.5,i;for(i=0;i<5;i++)balken((i-2)*7*g,-8,(i-2)*17*g,3+(2-Math.abs(i-2))*2,8*g,.44,d.k+i);br(0,2,0,-24*g,32*g,H.C.rinde,.46,d.k,{rund:1});H.klumpen(0,-24*g,16*g,7*g,H.C.holz,{v:.76,rau:.05,k:d.k});for(var a=0;a<TAU;a+=.12)for(i=3;i<14;i+=4)H.dunkel(Math.cos(a)*i*g,-24*g+Math.sin(a)*i*.42*g,.82);if(d.k%3===0){br(4,-26*g,22,-58*g,4,H.C.holz,.7,3,{rund:1});H.klumpen(3,-27*g,7,5,H.C.eisen,{v:.6,rau:.1})}},
 baum:function(d,b){if(S.fn==='trocken')dornbusch(d);else tanne(d)}};
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}
function oval2(cx,cy,rx,ry,f){for(var y=-Math.ceil(ry);y<=ry;y++)for(var x=-Math.ceil(rx);x<=rx;x++){var q=x*x/rx/rx+y*y/ry/ry;if(q<=1)f(cx+x,cy+y,q)}}
function vorhang(i){for(var y=-88;y<-13;y++)for(var x=6;x<56;x++){var w=Math.sin((x+Math.sin(y/19+i*1.05)*(y+88)*.035*(i?1:.6))/3.1),e=-13-(hs(x>>2,1,6)*5|0)-(w>0?1:0);if(y<e)H.punkt(x,y,T(H.C.rot,.5+w*.24-(x-31)/160-(y<-84?.2:0),x+60,y+120))}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 haende:[590,358,110,176,function(){function hand(x,y,s){H.kasten(x-4,y-4,9,9,E.kreide[2]);for(var i=0;i<4;i++)H.kasten(x-4+i*3-(s<0?1:0),y-12+(i===0||i===3?2:0),2,8,E.kreide[2]);for(i=0;i<4;i++)H.punkt(x+s*(5+i),y-i,E.kreide[2]),H.punkt(x+s*(5+i),y+1-i,E.kreide[2])}
  hand(-24,-96,1);hand(24,-96,-1);hand(-10,-142,1);hand(12,-142,-1);[-14,10].forEach(function(x){for(var a=0;a<TAU;a+=.1)H.punkt(x+Math.cos(a)*5,-6+Math.sin(a)*8,E.kreide[3])});H.schild(0,-62,84,28,[[H.t('hand1'),1],[H.t('hand2'),1]],{k:3,r:H.C.bleich});H.wort(H.t('hand3'),1,-172,1,E.kreide[3])},1],
 zahn:[1008,404,90,70,function(){for(var y=0;y<30;y++)for(var x=-13;x<13;x++)H.punkt(x,-y,T(FA.fels,.66-x/40-(y>26?-.2:0)-(y<3?.2:0),x+60,y+60));br(-17,-32,17,-32,5,FA.fels,.8,1);H.klumpen(0,-39,14,6,E.samt,{v:.62,rau:.06});[-13,13].forEach(function(x){H.kasten(x,-39,2,3,E.gelb[3])});
  H.kasten(-5,-52,10,8,H.C.knochen[6]);H.kasten(-5,-45,3,5,H.C.knochen[5]);H.kasten(2,-45,3,5,H.C.knochen[4]);H.kasten(-2,-52,4,3,E.dunkel[1]);H.punkt(0,-52,E.silber[5]);H.schild(0,-18,72,13,[[H.t('zahn'),1]],{k:4,r:H.C.bleich})},1],
 vertrauen:[1598,366,110,110,function(){br(0,2,0,-46,6,H.C.holz,.5,1);br(-46,-70,46,-70,56,H.C.holz,.5,2);H.kasten(-18,-80,36,34,H.C.knochen[4]);H.kasten(-16,-78,32,30,H.C.knochen[2]);H.wort('?',0,-73,2,H.C.knochen[0]);H.wort(H.t('monat1'),0,-97,1,H.C.knochen[6])},1],
 matte:[1474,398,60,14,function(){br(-22,-3,22,-4,10,H.C.stroh,.5,1,{zack:3});H.kasten(20,-3,8,2,H.C.bronze[6]);H.kasten(26,-2,2,3,H.C.bronze[5]);H.wort(H.t('matte'),-1,-9,1,H.C.holz[1])},1],
 tunnel:[262,416,120,46,function(){oval2(0,-4,24,8,function(x,y,q){H.punkt(x,y,q>.75?FA.schotter[2]:E.dunkel[1])});for(var i=0;i<3;i++)br(-20+i*13,2,-14+i*13,-11,12,H.C.holz,.55-i*.05,i,{zack:3});br(28,2,28,-14,4,H.C.holz,.5,5);H.schild(24,-32,96,18,[[H.t('tunnel'),1]],{k:2,r:H.C.bleich,schief:.05})},1],
 magnet:[1360,700,60,30,function(){for(var a=-.3;a<Math.PI+.3;a+=.05)for(var r=6;r<11;r++)H.punkt(Math.cos(a)*r-4,-9-Math.sin(a)*r,a<.1||a>3?E.silber[2]:H.C.rot[r>9?2:4]);H.seil(-4,-20,14,-1,3,2);erz(16,-2,3,3);H.schild(2,-28,56,11,[[H.t('magnet'),1]],{k:3,r:H.C.bleich})}],
 brot:[1190,1130,70,20,function(){br(-26,-2,26,-3,14,H.C.seil,.6,1,{zack:3});[-13,8].forEach(function(x,i){H.klumpen(x,-8,9,6,H.C.leder,{v:.62,rau:.05});H.klumpen(x+(i?-4:4),-8,4,5,H.C.knochen,{v:.7,rau:.05})});br(20,-3,30,-12,2,H.C.eisen,.7,2)}],
 bein:[1150,720,70,20,function(){br(-20,-4,8,-8,8,H.C.holz,.66,1,{rund:1});br(8,-8,22,-10,13,H.C.leder,.5,2);oval2(-21,-4,3,4,function(x,y,q){H.punkt(x,y,q>.6?H.C.holz[7]:E.dunkel[1])});erz(-29,-1,2.6,2);erz(-34,0,2,3)}],
 auge:[1330,760,40,18,function(){H.klumpen(0,-4,12,5,H.C.leder,{v:.6,rau:0});H.klumpen(0,-6,9,3,H.C.leder,{v:.2,rau:0});H.klumpen(0,-8,5,5,H.C.knochen,{v:.86,rau:0});H.kasten(-1,-10,4,4,hex('3f6f9a'));H.punkt(0,-9,E.dunkel[0]);H.punkt(1,-9,E.dunkel[0])}],
 puppe:[790,612,60,18,function(){H.klumpen(-6,-6,9,5,H.C.rot,{v:.6,rau:.1});H.klumpen(8,-7,5,5,H.C.seil,{v:.72,rau:.05});H.punkt(7,-8,E.dunkel[0]);H.punkt(10,-8,E.dunkel[0]);br(-12,-3,-22,0,4,H.C.seil,.6,1);br(-3,-2,-1,4,4,H.C.seil,.6,2);for(var i=0;i<9;i++)H.kasten(-12+hs(i,1,4)*13,-6+hs(i,2,4)*9,3,1,H.C.stroh[5])}],
 eimer:[850,560,66,66,function(){for(var y=0;y<22;y++)for(var x=-10-y*.12;x<10+y*.12;x++)H.punkt(x,-y,T(y%15<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));H.klumpen(0,-22,11,3,E.dunkel,{v:.3,rau:0});br(20,2,20,-26,4,H.C.holz,.5,1);H.schild(16,-50,70,28,[[H.t('spuck1'),1],[H.t('spuck2'),1]],{k:6,r:H.C.bleich,schief:.03})}],
 wasser:[1876,1236,100,80,function(){for(var y=0;y<40;y++){var w=20+Math.sin(y/40*3.14)*5;for(var x=-w;x<w;x++)H.punkt(x,-y,T(y%30>6&&y%30<12?H.C.eisen:H.C.holz,.58-x/w*.24-((x+40|0)%8===0?.14:0),x+40,y))}oval2(0,-40,19,5,function(x,y,q){H.punkt(x,y,E.wasser[y<-40?3:5])});H.punkt(4,-40,E.silber[5]);H.punkt(-6,-39,E.silber[5]);br(32,2,32,-28,4,H.C.holz,.5,1);H.schild(28,-52,80,28,[[H.t('wasch1'),1],[H.t('wasch2'),1]],{k:4,r:H.C.bleich})}],
 ehrlich:[610,1268,90,76,function(){kiste(0,0,40,22,3,0,0);H.kasten(-7,-31,14,3,E.dunkel[0]);br(-10,-29,10,-31,4,H.C.holz,.7,2,{nagel:[2,17]});for(var i=0;i<6;i++)H.kasten(-18+i*7,-38,1,5,H.C.eisen[6]);H.schild(0,-60,88,28,[[H.t('box1'),1],[H.t('box2'),1]],{k:12,schief:-.04})},1],
 besen:[980,690,66,18,function(){br(-28,-2,8,-6,4,H.C.holz,.66,1,{rund:1});for(var i=0;i<11;i++)br(8,-8+i*.4,24+hs(i,1,3)*5,-13+i*1.5,2,H.C.stroh,.6,i)}],
 kehricht:[700,700,64,44,function(){H.klumpen(-8,-4,14,7,FA.schotter,{v:.6,rau:.3});for(var i=0;i<5;i++)H.punkt(-16+i*4,-6-i%2*2,E.silber[4]);br(12,1,12,-20,3,H.C.holz,.6,1);H.schild(12,-36,58,16,[[H.t('staub'),1]],{k:9,r:H.C.bleich})}],
 hut:[1610,610,50,20,function(){oval2(0,-2,17,4,function(x,y){H.punkt(x,y,H.C.leder[y<-3?4:3])});for(var y=0;y<11;y++)for(var x=-9;x<9;x++)H.punkt(x,-3-y,T(H.C.leder,.62-x/34,x+40,y));H.kasten(-9,-6,18,2,H.C.rot[3]);oval2(0,-14,9,2.5,function(x,y){H.punkt(x,y,E.dunkel[1])});erz(1,-14,2.8,1);oval2(20,-1,9,3,function(x,y,q){H.punkt(x,y,H.C.leder[q>.6?2:5])})}],
 rechen:[1770,1080,60,30,function(){br(-20,0,-20,-24,4,H.C.holz,.6,1);br(20,0,20,-24,4,H.C.holz,.5,2);for(var r=0;r<3;r++){H.kasten(-19,-21+r*7,38,1,H.C.eisen[4]);for(var i=0;i<6;i++)H.klumpen(-14+i*4+(i>r+1?9:0),-20+r*7,2.4,2.8,i===5?H.C.rot:H.C.knochen,{v:.66,rau:0})}br(-24,-1,24,-1,4,H.C.holz,.6,3)}],
 sanduhr:[1016,664,40,30,function(){br(-8,-1,8,-1,3,H.C.holz,.6,1);br(-8,-23,8,-23,3,H.C.holz,.7,2);for(var y=-21;y<-2;y++){var w=1+Math.abs(y+12)*.6;for(var x=-w;x<=w;x++)H.punkt(x,y,Math.abs(x)>w-1.4?H.C.knochen[6]:y>-7||y<-15&&y>-17?H.C.stroh[5]:E.wasser[4])}}],
 hocker:[1500,1100,60,40,function(){br(-12,2,-9,-17,4,H.C.holz,.55,1);br(11,-4,8,-17,4,H.C.holz,.45,2);br(1,3,0,-17,4,H.C.holz,.5,3);H.klumpen(0,-19,15,4,H.C.holz,{v:.7,rau:.03});for(var i=0;i<14;i++)H.kasten(-6+i*1.1,-23-Math.sin(i/13*3)*4,2,2,H.C.knochen[6-(i&1)])}],
 falle:[1090,1050,50,16,function(){br(-15,-2,15,-3,10,H.C.holz,.66,1);H.kasten(-12,-10,2,8,H.C.eisen[6]);H.kasten(-12,-10,14,2,H.C.eisen[5]);H.kasten(1,-10,2,8,H.C.eisen[4]);H.klumpen(8,-5,3,2.4,E.silber,{v:.6,rau:0})}],
 loeffelsieb:[262,762,60,24,function(){oval2(0,-6,16,7,function(x,y,q){H.punkt(x,y,q>.66?H.C.holz[y<-6?4:6]:(x+y)&1?H.C.seil[3]:E.dunkel[3])});for(var i=0;i<4;i++)erz(-6+i*4,-6+(i&1),1.8,i);br(14,-5,26,-10,3,H.C.holz,.66,1)}],
 kerzen:[1660,1190,44,18,function(){H.klumpen(0,-1,15,3,H.C.eisen,{v:.4,rau:0});[[-9,9],[-2,5],[6,12]].forEach(function(p){H.kasten(p[0],-p[1],4,p[1],H.C.knochen[5]);H.kasten(p[0],-p[1],1,p[1],H.C.knochen[6]);H.punkt(p[0]+2,-p[1]-1,H.C.holz[0])})}],
 spiegel:[1820,790,60,34,function(){br(-22,-1,4,-17,3,H.C.holz,.62,1,{rund:1});oval2(12,-20,10,7,function(x,y,q){H.punkt(x,y,q>.72?H.C.bronze[5]:E.silber[x-y>30?4:2+(x+y&1)])})}],
 kissen:[1560,1262,60,24,function(){H.klumpen(0,-8,18,9,H.C.knochen,{v:.62,rau:.08});H.kasten(-4,-14,11,2,H.C.knochen[1]);for(var i=0;i<16;i++)H.kasten(8+hs(i,1,9)*20,-2+hs(i,2,9)*6,3,1,H.C.knochen[6])}],
 handschuh:[560,690,40,14,function(){[-8,7].forEach(function(x){H.kasten(x-4,-8,9,8,H.C.leder[4]);for(var i=0;i<4;i++)H.kasten(x-4+i*2.4,-12+(i%2),2,5,H.C.leder[5]);H.kasten(x+5,-7,3,3,H.C.leder[4])});for(var i=0;i<3;i++)H.kasten(-3+i,2,9,1,H.C.stroh[5])}],
 kugel:[1130,868,76,20,function(){H.klumpen(-22,-9,10,10,H.C.eisen,{v:.5,rau:0});kette(-12,-4,24,-3,2);schloss(30,-6,.9)}],
 rucksack:[250,640,70,34,function(){H.klumpen(-6,-12,15,13,H.C.seil,{v:.56,rau:.1});H.klumpen(-4,-20,9,4,E.dunkel,{v:.2,rau:0});br(14,-1,28,-3,7,H.C.leder,.5,1);H.kasten(18,-10,7,5,H.C.knochen[5]);H.klumpen(33,-3,4,3,H.C.rot,{v:.6})}],
 quittung:[1450,1180,70,34,function(){H.kasten(-14,-24,28,24,H.C.knochen[6]);H.kasten(-14,-24,28,2,H.C.knochen[4]);for(var i=0;i<5;i++)H.kasten(-10,-20+i*4,8+hs(i,1,5)*12,1,H.C.holz[2]);H.klumpen(8,-5,3.4,3.4,H.C.rot,{v:.5,rau:.1});H.kasten(-1,-25,3,3,H.C.eisen[5])}]};
function kram(b){szene(b);var L=[],n=0;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]){if(S.L.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;x+=Math.round((hs(n,S.s,61)-.5)*30);y+=Math.round((hs(n,S.s,62)-.5)*14)}(function(q,x,y,k){var w=k==='haende';L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:w?0:q[3]<36?1:2,schnee:b.schnee&&q[3]>36&&!w?3:0});if(!w)H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund: Felsbrocken und ein zweiter Zaun am unteren Rand, gleich ins Bild gemalt. Niemand läuft so tief (Kämpfer bis Zeile 1360)
 if(S.w!==3)[110,470,730,1370,1660,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*110);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(260,120,130,100,function(){if(i%3===1)for(var p=0;p<7;p++)br(-110+p*17,4,-110+p*17+(hs(p,i,2)-.5)*6,-36-hs(p,i,1)*18,14,H.FASSUNG[S.fn].holz,.4,p+i,{rund:1,spitz:9});var r=(i===2?24:40)+hs(i,S.s,71)*14;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.34);fels(-r*.2+(i%3===1?30:0),-r*.4,r*1.05,r*.9,i+40+S.s,.42);if(b.fassung!=='kalt')for(var j=0;j<20;j++)for(var a=0;a<14+hs(i,j,3)*16;a++)H.punkt(-100+j*10+a*a*.02*(j&1?1:-1),2-a,FA.gras[Math.min(5,a>>2)])},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: beschlagene Kisten im Käfig, höchstens 108 × 74. voll: Tor zu, halb: Tor offen, leer: Tor hängt, Kiste gähnt ──
function kaefig(g,f){var B=H.zeichnung(112,88,56,76,function(){var i,E1=H.C.eisen;function stab(x,a,c,h){H.kasten(x,a,3,c-a,E1[h?4:2]);H.kasten(x,a,1,c-a,E1[h?6:3])}
  for(i=0;i<10;i++)stab(-49+i*10.6,-64,-10,0);H.kasten(-51,-66,102,4,E1[3]);H.kasten(-51,-66,102,1,E1[5]);H.kasten(-50,-34,100,3,E1[2]);
  if(f===2){kiste(0,-28,42,14,29,1,1);kiste(-25,-6,44,19,3,0,1);kiste(24,-6,44,19,17,0,1);kiste(0,4,40,17,31,0,1)}else if(f===1){kiste(-23,-7,42,19,3,0,1);kiste(20,1,42,18,31,1,1)}else{kiste(-14,-4,42,17,3,1,0);for(i=0;i<6;i++)erz(12+i*5,2+hs(i,1,5)*3,1.7,i)}
  // Eckpfosten und Rahmen vorn; das Tor vorn rechts
  stab(-52,-68,7,1);stab(-51,-68,7,1);stab(49,-68,7,1);stab(50,-68,7,1);H.kasten(-52,-70,105,4,E1[5]);H.kasten(-52,-67,105,1,E1[2]);H.kasten(-52,4,f?20:14,3,E1[4]);for(i=0;i<2;i++)stab(-42+i*10,-66,5,1);
  if(f===2){for(i=0;i<2;i++)stab(30+i*10,-66,5,1);H.kasten(24,4,28,3,E1[4]);H.kasten(24,-34,27,3,E1[4]);schloss(28,-34,1,1)}else if(f===1){for(i=0;i<3;i++)stab(41+i*4,-62+i*2,6+i,1);H.kasten(40,-62,13,3,E1[5])}else{br(28,-64,44,2,4,E1,.6,1);br(38,-66,53,0,4,E1,.55,2);br(30,-50,48,-54,3,E1,.6,3);br(35,-22,52,-26,3,E1,.6,4);H.kasten(-2,5,9,4,H.C.bronze[4]);H.kasten(0,1,2,4,E1[5])}},{umriss:1});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ──
function leben(b){szene(b);var L=[],t=S.tor;function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:0});g.drawImage(B.c,0,0)}})}
 function stern(x,y,r){for(var i=-r;i<=r;i++){var c=E.silber[Math.abs(i)>r*.6?3:5];H.punkt(x+i,y,c);H.punkt(x,y+i,c)}if(r>2){H.kasten(x-1,y-1,3,3,E.silber[5])}}
 // Glitzern wandert über die Adern: eine Stelle in der Wand, eine am Hauptgang
 function funkeln(P,x0,x1,y0,y1,k){var K=(P||[]).filter(function(p){return p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1});if(K.length<6)return;var m=K[hs(k,S.s,71)*K.length|0],Q=K.filter(function(p){return Math.abs(p[0]-m[0])<62&&Math.abs(p[1]-m[1])<24}).sort(function(a,c){return a[0]-c[0]}),n=9;teil(m[0],m[1],136,60,68,30,n,8,2+k*.9,true,function(i){if(!i)return;for(var j=0;j<3;j++){var p=Q[Math.floor((i-1-j*.6+.6)/n*Q.length)];if(p)stern(p[0]-m[0],p[1]-m[1],[5,3,1][j])}})}
 funkeln(S.AD,860,1600,90,205,1);funkeln(S.BD,1000,1800,700,960,2);
 // Das Gitter zittert an der Seite mit den Schlössern: Jemand möchte Feierabend
 teil(t,372,40,126,-12,122,4,11,3.1,false,gitter);
 // Vorhang der Hütte
 teil(744,372,56,82,4,92,6,5,1.7,false,function(i){for(var y=-88;y<-13;y++)for(var x=6;x<51;x++)H.punkt(x,y,E.dunkel[1]);vorhang(i)});
 // Wäsche der Durchsuchten
 teil(1916,378,166,46,83,104,6,5,.6,false,function(i){H.seil(-80,-102,80,-99,9,2);[[-58,20,26,H.C.knochen],[-26,24,34,H.C.rot],[8,17,22,H.C.stroh],[38,24,30,H.C.leder]].forEach(function(q,k){for(var y=0;y<q[2];y++)for(var x=0;x<q[1];x++){if(k%2&&y>q[2]-8&&x>q[1]*.4&&x<q[1]*.6)continue;var a=Math.sin(i/6*TAU+k*1.4+y/9)*y*.09;H.punkt(q[0]+x+a,-94+y+Math.sin((q[0]+x+80)/160*3.14)*3,T(q[3],.72-x/q[1]*.2+Math.sin((x+a*2)/3)*.1-(y<2?.2:0),x+60,y+60))}H.kasten(q[0]+2,-97,2,6,H.C.holz[7]);H.kasten(q[0]+q[1]-4,-97,2,6,H.C.holz[7])})});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'silver-mine',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1236,660],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);zaun();wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'silver-ore',x:826,y:1050,r:44,male:function(g,f,h){H=h||H;kaefig(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,bk=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:S.tor-8,y:312,r:250,farbe:f,kraft:k},{x:bk.x+73,y:bk.y-96,r:300,farbe:f,kraft:k},{x:684,y:308,r:190,farbe:f,kraft:k*.8}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
