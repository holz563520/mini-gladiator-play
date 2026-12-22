// WAS DIE DATEI TUT: Kampfbild „Marble Quarry“ (RZ18, RAUBZUG_FAHRPLAN.md): Hier warten Götter auf ihren Kopf. Aufbau wie das Musterbild iron-mine.js (RZ11), Felszeichner aus quarry.js (RZ17).
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
//  oben: weiße Stufenwand aus glatt gesägten Riesenquadern mit blauen Adern und blauen Schatten (wand), davor Kopfregal, Koloss ohne Kopf, Preistafel, Steinsäge, Senat, verhüllte Statue, Werkstatt.
//  Arbeitsweg: Säge → Schleifweg über Rollen → Blöcke auf Rollen (Beute) → Karren. Von der Säge läuft milchiges Wasser in einer gehauenen Rinne ins Absetzbecken und unten hinaus.
//  plastik() ist der Bildhauer: Statuen, Köpfe, Hand und Fuß aus Kapseln mit echter Höhe, daraus Licht, Falten und Schlagschatten. Es sind Steine, keine Menschen (Regel 22).
//  Beute: haufen(), eine Ware in drei Füllständen. Kleinkram: KLEIN, rund drei Viertel liegen je Bruch da (Seed). Drei Fassungen: grün (Moos, Tannen), trocken (Zypressen), kalt (Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var MAR,STEIN={gruen:F('2b3650 45557a 6b7fa0 94a5bd b9c4d2 d6dce3 ebedee fbfaf5'),trocken:F('35395a 52587c 7c809d a5a5b4 c7c2c1 dfd8cd f0eadd fcf9ef'),kalt:F('27344f 3f527a 647ba2 8ea3c1 b4c3d7 d3dde8 e8eef3 fafcfd')};
var E={dunkel:F('070709 0d0e12 15171d 1f222b 2c313d 3b4252'),blut:F('2c0c0a 45120f 5c1a14 74241b'),erde:F('2b241f 443a32 5d5146 77695b 908272 a99c8b'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 wasser:F('3b6a80 548799 73a5b1 98c0c5 bcd8d8 dbeae6 f3f8f4'),gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),ziegel:F('4a1c10 6b2b18 8c3c22 a9502f c0673f d28257 e2a27a'),tuch:F('4c2f2a 6e453a 916150 b07e68 c89c84 dcb9a2 ecd5c2'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565'),zyp:F('0f1a10 182818 233822 314a2c 435e38 587546 728e59')};
var FASS={
 gruen:{schotter:F('59636f 6b7682 7d8893 8e98a1 9ea6ac adb3b6 bdc1c1 d0d2cf'),tief:F('44505f 525f6e 616e7d 717d8b 818c98 929ba4'),mehl:F('8d969d 9fa7ac b0b6b9 bfc3c4 cccfce d8d9d6 e4e4e0 efeeea'),gras:F('1f2f1c 2c422a 3b563a 4c6b4a 60815d 789775 92ad8c'),fahne:F('5d7060 7d8f7c 9caa97 b8c2b0 d0d6c8 e4e7dc'),fern:['7f98a8','64808f','50666f']},
 trocken:{schotter:F('6a6460 7c7671 8e8882 9e9891 aca69e bab4ab c9c3b9 dad5ca'),tief:F('525868 616777 717686 818593 91949e a2a3a9'),mehl:F('99938c aaa49c bab4ab c8c2b8 d3cec4 deD9cf e8e4db f2efe7'),gras:F('4f431f 675a2b 80713a 988849 ad9c5c c2b172 d4c68c'),fahne:F('8a6748 a98662 c4a582 d8bfa0 e7d5bd f1e6d6'),fern:['b9b7bd','9a97a6','7b7a8d']},
 kalt:{schotter:F('4c5a6c 5d6c7f 6f7e91 8190a1 929fae a3aeba b4bdc6 c8cfd4'),tief:F('3b4960 495870 586880 68788f 7a899e 8c9aac'),mehl:F('8290a0 939fae a3aeba b3bcc6 c1c9d0 ced4d9 dbdfe2 e9ebec'),gras:F('3a4a4c 4b5c5c 5d6f6d 70837f 859691 9baaa4 b2bdb6'),fahne:F('5f7390 7f92ab 9fafc2 bdc9d5 d5dde4 e8ecef'),fern:['a9bacb','8b9fb4','6b8097']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(18),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var tor=j(1040,5),L=[
  {typ:'thron',x:w===4?j(560,8):j(440,14),y:j(600,8),r:48,mb:280,mh:320},
  {typ:'bank',x:j(594,6),y:j(1100,6),r:46,mb:300,mh:220},
  {typ:'imblock',x:j(800,8),y:j(528,5),r:44,mb:300,mh:260},
  {typ:'reiter',x:j(1252,8),y:j(526,6),r:44,mb:260,mh:300},
  {typ:'bruch',x:w===4?j(420,6):j(340,12),y:w===3?j(1010,8):j(1130,10),r:48,mb:320,mh:200},
  {typ:'fuss',x:j(1700,24),y:j(932,10),r:42,mb:280,mh:240},
  {typ:'hand',x:j(330,24),y:j(886,10),r:34,mb:220,mh:300}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Wand und außerhalb der Kampffläche
 var D=[{typ:'regal',x:206,y:372,mb:340,mh:350},{typ:'koloss',x:550,y:376,mb:400,mh:440},{typ:'tafel',x:784,y:372,mb:270,mh:410},{typ:'saege',x:tor,y:376,mb:420,mh:470},{typ:'senat',x:1392,y:372,mb:470,mh:340},{typ:'statik',x:1612,y:376,mb:180,mh:260},{typ:'werkstatt',x:1816,y:376,mb:380,mh:340}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=470+z()*40;y<(w===3?1180:1350);y+=120+z()*90)D.push({typ:y<(i?800:700)?(z()<.7?'klotz':'rest'):['baum','klotz','baum','baum','klotz','baum'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(i&&y<560?y+110:y),mb:260,mh:400})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,tor:tor,L:L,D:D,z:z(),weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+(rau(x/38,2,S.s)-.5)*14}
function wegpunkt(t){var a=[S.tor-10,376],b=[S.tor-10,600],c=[960,800],d=[905,1070],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
var RINNE=[[1146,350],[1146,606],[1262,716],[1262,930],[1262,980],[1196,1110],[1196,1290],[1290,1440]],BECKEN=[1176,922,1352,984];

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
function splitter(x,y,r,ramp,k){var a=hs(k,1,5)*TAU,n=3+(hs(k,2,5)*2|0),W=[],i,c,d;for(i=0;i<n;i++){var q=a+i/n*TAU+(hs(k,i,6)-.5)*.7,l=r*(.7+hs(k,i,7)*.6);W.push([Math.cos(q)*l,Math.sin(q)*l*.72])}
 for(var Y=-Math.ceil(r);Y<=r;Y++)for(var X=-Math.ceil(r*1.3);X<=r*1.3;X++){var m=1e9,e=0;for(i=0;i<n;i++){c=W[i];d=W[(i+1)%n];var g=((d[0]-c[0])*(Y-c[1])-(d[1]-c[1])*(X-c[0]))/Math.hypot(d[0]-c[0],d[1]-c[1]);if(g<m){m=g;e=i}}
  if(m<0){if(m>-1.6&&X+Y>0)ton(x+X,y+Y,.74);continue}c=W[e];d=W[(e+1)%n];P(x+X,y+Y,T(ramp,.6-((c[0]+d[0])*.16+(c[1]+d[1])*.24)/r+(m>r*.24?.1:0),x+X,y+Y))}}
// Adern im Marmor: 0 nichts, sonst wie dunkel. m = Maßstab
function ader(x,y,k,m){var a=Math.abs(Math.sin((x*.55+y)/(34*m)+rau(x/(60*m)+40,y/(52*m)+40,k)*4+k%7)),b=Math.abs(Math.sin((x-y*.7)/(60*m)+rau(x/(50*m)+60,y/(50*m)+60,k+1)*3));return(a<.05?.2:a<.13?.08:0)+(b<.035?.12:0)}

// ── Horizont und Stufenwand ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'4d88b0 72a5c3 9dc1d1 cfdfdc').split(' ').map(hex),x,y;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=[c].map(hex)[0];for(var x=0;x<B0;x++){var t=70+i*32+(rau(x/(130-i*24),i,S.s+7)-.5)*110+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88);if(FA===FASS.kalt&&y-t<14+rau(x/8,i,3)*22)P(x,y,E.schnee[y-t<6?5:3])}}});
 if(S.w===1)for(y=150;y<240;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
function lagen(bw,ch,s){return function(x,y,A){var j=Math.floor(y/ch),w=bw*(.62+hs(j+50,1,s)*.8),X=x+hs(j+50,2,s)*bw+40*bw,i=Math.floor(X/w),u=X-i*w,v=y-j*ch;A[0]=Math.min(u,w-u,v,ch-v);A[1]=u;A[2]=v;A[3]=hs(i,j+50,s+3);A[4]=w;A[5]=ch}}
// Ein Riesenquader der Wand: Vorderseite glatt gesägt, Oberseite weiß, rechte Seite im blauen Schatten, dahinter Schlagschatten
function quaderW(x0,o,w,t,k,reihe,b,K){var s=S.s,sd=t*.9,kalt=!!b.schnee||FA===FASS.kalt,tr=FA===FASS.trocken,V=(hs(k,1,s)-.5)*.1,bohr=hs(k,2,s)>.55,naht=34+hs(k,3,s)*40,nische=hs(k,4,s)>.72&&w>190,nx=w*.3+hs(k,5,s)*w*.3,ny=18+hs(k,6,s)*16;
 for(var x=Math.max(0,x0|0);x<Math.min(B0,x0+w+sd+30);x++){var u=x-x0,un=Math.min(fuss(x),o+(reihe<3?150:400)),y,fa=rau(x/5,k,s+52)>.7?90*rau(x/5,k,s+53)+16:0;
  if(u>w+sd){for(y=Math.max(0,o-t+(u-w)*.9);y<un;y++)ton(x,y,.8);continue}
  for(y=Math.max(0,Math.floor(o-t));y<un;y++){var h=y-o,v,r=MAR;
   if(u>w){var q=(u-w)/sd;if(h<-q*t)continue;v=.27-q*.03+(rau(y/5,x/30,k)-.5)*.06-ader(x,y,k+3,1)*.3+(h+q*t<3?.1:0)}
   else if(h<0){if(u<-h*.9)continue;v=(tr?.84:.9)+(rau(x/14,y/3,k)-.5)*.2-(h>-3?-.08:0);var m=rau(x/17,y/9,s+60);if(kalt){r=E.schnee;v=.86}else if(!tr&&m>.5||tr&&m>.76){r=FA.gras;v=.55+(hs(x,y>>1,3)-.5)*.35}}
   else{v=.7-reihe*.018+V-h/700+(K[0].a[(y+k*31)%250*250+(x+k*77)%250]-.5)*.09+(K[1].a[(y&255)*256+(x&255)]-.5)*.035-ader(x,y,k,1.7);
    var g=(h+u*.02)%naht;if(g<1.3)v-=.13;else if(g<2.6)v+=.05;
    if(h<3)v+=.14;else if(u<3)v+=.1;else if(w-u<3)v-=.08;
    if(bohr&&h>5&&h<naht-3&&u%19<4&&u>12&&u<w-14)v+=u%19<1.4?-.2:u%19<2.8?-.1:.1;
    if(nische){var a=u-nx,c=h-ny;if(a>=0&&a<58&&c>=0&&c<34)v=c<8||a<9?.06:c>29?.62:.2}
    // Regen und Moos (trocken: Rost, kalt: Eis) laufen in Fahnen von der Kante
    if(h<fa){r=FA.fahne;v=.5+h/260+(rau(x/3,y/9,k)-.5)*.2}
    if(un-y<16)v-=.016*(16-(un-y))}
   P(x,y,T(r,v,x,y))}}}
function wand(b){var s=S.s,nr=0,K=[kachel(250,25,s+40),kachel(256,8,s+41)];[[70,170,230],[128,150,210],[196,130,190],[262,110,170]].forEach(function(q,r){for(var x=-40-hs(r,1,s)*120;x<B0;nr++){var w=q[1]+hs(nr,2,s)*q[2],o=q[0]+(hs(nr,3,s)-.5)*[96,64,50,44][r],t=13+r*2;if(r===0&&x+w>1180&&x<1600)o+=70;if(x+w>390&&x<700&&r<2)o-=r?26:34;quaderW(x,Math.max(24,o),w,t,nr+3,r,b,K);x+=w}})}

// ── Boden ──
var MAT;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,W=[];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=40;i++)W.push(wegpunkt(i/40));W.push([930,1150],[1020,1180]);
 function linie(L,x,y,q){var d=1e9;for(var k=1;k<L.length;k++){var p=L[k-1],e=L[k],dx=e[0]-p[0],dy=e[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*q))}return d}
 var bk=S.L[1],schnee=!!b.schnee;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;
  var pf=64+rau(x/70,y/60,s+1)*36-linie(W,x,y,1.2);pf=Math.max(pf,150-Math.hypot((x-920)*.6,(y-1060)*1.4),96-Math.hypot((x-bk.x)*.7,(y-bk.y)*1.4),120-Math.hypot((x-S.tor)*.6,(y-380)*1.6));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);                                                                                          // Marmormehl: Schleifweg, Säge, Lager, Straße
  var ra=Math.min(x,B0-x)/300,ru=(Z0-y)/210;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.32+Math.max(0,1-ru)*.26-(FA===FASS.trocken?.12:.03);      // Bewuchs
  fe[2][o]=rau(x/230,y/110,s+5)*.74+rau(x/70,y/40,s+6)*.26+Math.max(0,1-(y-350)/110)*.12;                             // Sägeflächen
  fe[3][o]=rau(x/190,y/90,s+7)*.62+rau(x/52,y/30,s+8)*.38;                                                              // tiefer, blauer Schotter
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.12+(rau(x/90,y/60,s+10)-.5)*.08;                                                  // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4;fe[7][o]=Math.min(60,linie(RINNE,x,y,1))}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=lagen(218,104,s+70),A=[0,0,0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),ZL=-1,ZJ=false,re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0),Q=BECKEN;for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.schotter,na=z[5]>-59?z[5]+(rau(x/75,y/75,s+80)-.5)*76:-99,d=z[7];
   var inB=Math.min(x-Q[0],Q[2]-x,y-Q[1],Q[3]-y);if(inB>-9)d=Math.min(d,inB>0?0:9-inB);                                  // d < 9 Wasser, bis 17 Randstein
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*26?FA.tief:E.wasser;v=.34+(na<16?.12:.05)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<5){r=MAR;v=.86}}
   else if(d<17){if(d<9){m=5;r=E.wasser;var tief=inB>0?Math.min(y-Q[1],(x-Q[0])*.8):9-d;v=.52+(tief<5?-.3:0)+(rau(x/(inB>0?40:9),y/(inB>0?3.4:16),33)-.5)*.5+(inB>0?(y-Q[1])/400:0)}else{m=7;r=MAR;v=.74+(a1-.5)*.1-(d>15.6?.3:0)+(d<10.4?-.16:0)-((x+y)%46<1.4?.25:0)}}
   else if(z[0]+fr*24>0){m=1;r=FA.mehl;v=.5+l1*.16+l2*.2+(a3-.5)*.07}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.45+l3*.36+l2*.2+(a1-.5)*.2}
   else if((pl(x+y*.34,y+x*.05,A),A[3]!==ZL&&(ZL=A[3],ZJ=rau((x+y*.34-A[1]+A[4]/2)/230,(y+x*.05-A[2]+52)/110,s+5)*.74+A[3]*.26+Math.max(0,1-(y-350)/110)*.12>.6),ZJ)&&A[0]>1.2+Math.max(0,rau(x/13+40,y/11+40,s+71)-.66)*40){m=3;r=MAR;var sp=Math.sin((x+y*.6)*.013+A[3]*9);v=.6+(A[3]-.5)*.09-ader(x,y,s+A[3]*90|0,1.5)*.7+(sp>.72?.13:sp>.6?.06:sp<-.85?-.05:0)+(a3-.5)*.03;if((y+(A[3]*30|0))%11<1)v-=.03;if(A[0]<1.6)v-=.34;else if(A[2]<4||A[1]<4)v+=.12}
   else if(z[3]+fr*.26>.67){m=4;r=FA.tief;v=.5+l1*.22+l2*.34+(a3-.5)*.08}
   else v=.47+l1*.24+l2*.36+l3*.06+(a3-.5)*.08;
   if(schnee&&m!==5&&m!==7&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.1;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6||n===7)v-=.15;else if(m===2||m===6)v+=.1;else if(m===3)v+=.16;else if(n===3)v-=.34;else if(m===1)v+=.05}}
   var df=y-F0[x];if(df<30)v-=.24*(1-df/30);v+=z[4]*(m===3?.5:1);var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
function rolle(cx,cy,l,w,dr,k){var c=Math.cos(dr),d=Math.sin(dr);for(var a=-l/2;a<l/2;a+=.7)for(var e=-w/2;e<w/2+3;e+=.8){var x=cx+a*c-e*d,y=cy+a*d+e*c;if(e>w/2){ton(x+2,y,.8);continue}var q=e/w*2;P(x,y,T(H.C.rinde,.5-q*.3-q*q*.1+(rau(a/26,e/2,k+1)-.5)*.3,x,y));if(a>l/2-3)P(x,y,T(H.C.holz,.7-q*.2,x,y))}}
function pixel(t,f){var w=t.length*7+6,c=H.leinwand(w,16),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,t,w/2,1,16,'#000');var d=g.getImageData(0,0,w,16).data;for(var j=0;j<16;j++)for(var i=0;i<w;i++)if(d[(j*w+i)*4+3]>110)f(i,j,w)}
// Steg über die Rinne: eine Grabplatte, die keiner abgeholt hat
function steg(cx,cy,w,h,k){if(mat(cx-w/2-8,cy)===5)return;for(var y=-h/2;y<h/2+7;y++)for(var x=-w/2;x<w/2;x++){var X=cx+x-y*.2,Y=cy+y,e=Math.min(x+w/2,w/2-x,y+h/2),n=rau(x/6+30,y/6+30,k)*4;if(e<n-1.6)continue;if(y>h/2){P(X,Y,y>h/2+4?E.dunkel[4]:T(MAR,.26,X,Y));continue}P(X,Y,T(MAR,.72+(e<n+1.6?.14:0)-ader(x,y,k,.7)*.8+(rau(x/5+9,y/4+9,k+1)-.5)*.1,X,Y));MAT[(Y|0)*B0+(X|0)]=3}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,dx,dy,n,s=S.s,ROT=F('7c2f1e 9a4028 b45a3a');
 steg(1204,662,70,34,s+3);steg(1196,1204,74,30,s+4);if(S.weg)steg(S.weg(1262)>716?1262:1146,S.weg(1220),60,96,s+5);
 // Schleifspuren den Weg hinunter, dazwischen liegen gebliebene Rollen
 [-40,-28,-8,12,27,41].forEach(function(d,j){for(var i=0;i<1500;i++){var t=i/1500,p=wegpunkt(t),q=wegpunkt(Math.min(1,t+.01));dx=q[0]-p[0];dy=q[1]-p[1];var l=Math.hypot(dx,dy)||1;x=p[0]-dy/l*d;y=p[1]+dx/l*d*.86;m=mat(x,y);if(m===9||m===5||rau(t*37,j+3,s)<.34)continue;var b=j%2?1:2;for(var e=-b;e<=b;e++)ton(x+e,y,e<0?.8:e<b?.88:1.1)}});
 for(i=0;i<16;i++){t=(i+.4)/18;p=wegpunkt(t);if(hs(i,s,41)<(Math.abs(p[1]-800)<100?.75:.3))continue;q=wegpunkt(Math.min(1,t+.01));rolle(p[0]+(z()-.5)*18,p[1]+(z()-.5)*8,90+z()*20,8+z()*3,Math.max(-.5,Math.min(.5,Math.atan2(-(q[0]-p[0]),q[1]-p[1])*.7+(z()-.5)*.3)),i)}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(mat(x,y)!==5&&rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.8:i<2?.86:1.08)}
 // Splitter: weiß mit blauem Schatten, feine überall, größere in Nestern und am Fuß der Wand
 for(i=0;i<13000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2&&i%4||m===3&&i%3)continue;if(z()<.55){ton(x,y,1.2);ton(x+1,y,1.12);ton(x+1,y+1,.74);ton(x+2,y+1,.8)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 var ne=[[1236,560],[600,1150],[1700,980],[800,560],[1000,440],[340,960]];for(i=0;i<9;i++)ne.push([z()*B0,420+z()*940]);
 for(i=0;i<2100;i++){var c=ne[i%15],nest=i%5<2;x=nest?c[0]+(z()+z()-1)*120:z()*B0;y=nest?c[1]+(z()+z()-1)*44:356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(!nest&&mi<z()*1.05)continue;m=mat(x,y);if(m>4)continue;splitter(x,y,2+z()*(mi>.75?6:nest?4.6:2.8),MAR,i)}
 for(x=6;x<B0;x+=8+z()*18){y=fuss(x)+z()*16;if(Math.abs(x-S.tor)<80)continue;splitter(x,y,5+z()*10,MAR,x|0)}
 // Wer unter der Venus stand, trägt jetzt Weiß; jemand wusch sich danach an der Säge
 function fleck(cx,cy,rx,ry,n){for(var i=0;i<n;i++){t=z()*TAU;q=Math.sqrt(z());x=cx+Math.cos(t)*q*rx;y=cy+Math.sin(t)*q*ry;if(mat(x,y)<5||mat(x,y)===7)oval(x,y,1.5+z()*5*(1-q*.6),1+z()*2.4*(1-q*.6),function(a,c){if(hs(a>>1,c>>1,9)>.34)P(a,c,T(E.blut,.6,a,c))})}}
 fleck(S.L[4].x+26,S.L[4].y+4,46,12,60);fleck(1118,470,16,7,16);
 // Weiße Sohlen: von der Säge in die Pause, aus der Pause nicht zurück
 [[S.tor+30,420,1000,640],[1000,640,640,1010],[1790,400,1560,690]].forEach(function(a,k){var l=Math.hypot(a[2]-a[0],a[3]-a[1])/19;for(j=1;j<l;j++){t=j/l;x=a[0]+(a[2]-a[0])*t+Math.sin(t*4+k)*24+(j&1?7:-7);y=a[1]+(a[3]-a[1])*t;m=mat(x,y);if(m>4||m===2)continue;oval(x,y,3.3,5,function(a,c,u,v){if(hs(a,c,4)>.2)ton(a,c,m===1?.84:1.2)});ton(x-3,y+5,.8);ton(x+2,y+5,.8)}});
 // Büschel auf dem Bewuchs, dazu einzelne in Ritzen
 for(i=0;i<4600;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%60))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 // Aufriss in Rötel: der Auftraggeber war hier und hat nachgemessen
 var ax=1462,ay=770;if(mat(ax,ay)<5&&mat(ax,ay+70)<5){[[[-14,-30],[-14,-46],[0,-54],[14,-46],[14,-30],[34,-22],[40,30],[26,34],[24,74],[-24,74],[-26,34],[-40,30],[-34,-22],[-14,-30]],[[62,74],[62,-54]],[[54,-44],[62,-54],[70,-44]],[[54,64],[62,74],[70,64]],[[-24,74],[-54,112],[54,112],[24,74]],[[-14,8],[14,8]]].forEach(function(L){for(var i=1;i<L.length;i++){var p=L[i-1],q=L[i],l=Math.hypot(q[0]-p[0],(q[1]-p[1])*.62);for(t=0;t<l;t++)strich(ax+p[0]*1.5+(q[0]-p[0])*1.5*t/l,ay+(p[1]+(q[1]-p[1])*t/l)*.8)}});roetel(H.t('mass1'),ax+162,ay-34,2);roetel(H.t('mass2'),ax+162,ay+16,1)}
 function strich(x,y){for(var e=0;e<2;e++)if(hs(x>>1,y>>1,8)>.2&&mat(x+e,y)<5)P(x+e,y,ROT[e])}
 function roetel(t,x,y,k){pixel(t,function(i,j,w){for(var e=0;e<k*k;e++)if(hs(i*2+e,j,8)>.14)P(x-w*k/2+i*k+e%k,y+j*k+(e/k|0),ROT[e&1])})}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function gravur(t,x,y,k,kopf){pixel(t,function(i,j,w){var a=kopf?w-i:i,c=kopf?15-j:j;H.kasten(x-w*k/2+a*k,y+c*k,k,k,E.dunkel[2]);});pixel(t,function(i,j,w){var a=kopf?w-i:i,c=kopf?15-j:j;H.dunkel(x-w*k/2+a*k+k,y+c*k+k,1.12)})}
function hammer(x,y,w,l,g,k){var dx=Math.cos(w),dy=Math.sin(w),ex=x+dx*l,ey=y+dy*l;br(x,y,ex,ey,4,H.C.holz,.66,k,{rund:1});br(ex-dy*g-dx*2,ey+dx*g-dy*2,ex+dy*g-dx*2,ey-dx*g-dy*2,g*.95,H.C.eisen,.56,k+1)}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
function sandale(x,y,d,k){br(x,y,x+15*d,y-1,6,H.C.leder,.62,k);H.kasten(x+(d>0?3:-6),y-4,2,5,H.C.leder[1]);H.kasten(x+(d>0?9:-12),y-4,2,5,H.C.leder[1])}
// Marmorblock, sauber gesägt: Vorderseite, helle Oberseite, blaue rechte Seite, Adern. o: v, t Tiefe, keil (Keillöcher), roh (Bruchkante, Meißelspuren)
function mblock(cx,cy,b,h,k,o){o=o||{};var t=o.t==null?h*.34:o.t,s=t*.8,v0=o.v||.7,R=o.roh?4:1.2,x0=cx-b/2;for(var Y=-Math.ceil(h+t);Y<=0;Y++)for(var X=0;X<b+s;X++){var v,q;
  if(Y<=-h&&X<=b+(-h-Y)/t*s){q=(-h-Y)/t;if(X<q*s)continue;v=v0+.24+(q<.12?.05:0)}
  else if(X>b){q=(X-b)/s;if(Y>-q*t||Y<-h-q*t)continue;v=v0-.38}
  else{v=v0-(Y/h+.5)*.1;if(o.roh){var m=(X+(k&1?1:-1)*Y*.9+900)%7;v+=m<1.6?-.1:m<3?.05:0}if(Y<-h+2.5)v+=.14;else if(X<2.5)v+=.1;if(Y>-3)v-=.14;if(b-X<2)v-=.08}
  var e=Math.min(X,b+s-X)+Math.min(-Y,Y+h+t);if(e<R*2.2*rau(X/5+30,Y/5+90,k+3))continue;
  v+=(rau((x0+X)/6+90,(cy+Y)/4+300,k)-.5)*(o.roh?.2:.07)-ader(X+300,Y+300,k,o.a||.55)*.8;H.punkt(x0+X,cy+Y,T(MAR,v,x0+X+300,cy+Y+400))}
 if(o.keil)for(q=9;q<b-8;q+=12)H.kasten(x0+q,cy-h-1,4,8,E.dunkel[2]),H.kasten(x0+q,cy-h+7,4,1,MAR[7])}
// Der Bildhauer. L: Kapseln [ax,ay,ra, bx,by,rb, z, Faltentiefe, Faltendichte], Radius < 0 meißelt weg. Höhe → Licht von links oben, eigener Schlagschatten, Adern.
// o: g Maßstab, w Drehung, von/bis (Höhe im Entwurf, dort bricht der Stein), roh (noch nicht geschliffen), v, r Farbreihe
function plastik(X,Y,L,k,o){o=o||{};var g=o.g||1,co=Math.cos(o.w||0),si=Math.sin(o.w||0),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,M=L.map(function(p){function d(x,y){return[(x*co-y*si)*g,(x*si+y*co)*g]}var a=d(p[0],p[1]),b=d(p[3],p[4]),R=Math.max(Math.abs(p[2]),Math.abs(p[5]))*g+2;x0=Math.min(x0,a[0]-R,b[0]-R);x1=Math.max(x1,a[0]+R,b[0]+R);y0=Math.min(y0,a[1]-R,b[1]-R);y1=Math.max(y1,a[1]+R,b[1]+R);return[a[0],a[1],p[2]*g,b[0],b[1],p[5]*g,(p[6]||0)*g,(p[7]||0)*g,(p[8]||0)/g,R]});
 x0=Math.floor(x0);y0=Math.floor(y0);var w=Math.ceil(x1)-x0+1,h=Math.ceil(y1)-y0+1,A=new Float32Array(w*h).fill(-1e4),x,y,i;
 M.forEach(function(p,n){var dx=p[3]-p[0],dy=p[4]-p[1],q=dx*dx+dy*dy||1e-6,l=Math.sqrt(q);for(var y=Math.max(y0,Math.floor(Math.min(p[1],p[4])-p[9]));y<=Math.max(p[1],p[4])+p[9]&&y<y0+h;y++)for(var x=Math.max(x0,Math.floor(Math.min(p[0],p[3])-p[9]));x<=Math.max(p[0],p[3])+p[9]&&x<x0+w;x++){
   var u=x+.5-p[0],v=y+.5-p[1],t=(u*dx+v*dy)/q;t=t<0?0:t>1?1:t;var r=p[2]+(p[5]-p[2])*t,neg=r<0;r=Math.abs(r);u-=dx*t;v-=dy*t;var d=u*u+v*v;if(d>=r*r)continue;var e=Math.sqrt(r*r-d),c=(y-y0)*w+x-x0;
   if(o.von!=null||o.bis!=null){var ly=(-x*si+y*co)/g+(rau(x/4+90,y/4+90,k)-.5)*5;if(ly<(o.von==null?-1e4:o.von)||ly>(o.bis==null?1e4:o.bis))continue}
   if(neg){if(A[c]>-1e3)A[c]-=e*.8;continue}
   if(p[7])e+=Math.sin((u*dy-v*dx)/l*p[8]*4+rau(x/(22*g)+50,y/(30*g)+50,k+n)*5+t*1.5)*p[7]*Math.min(1,e/r*1.6);if(o.roh)e+=(rau(x/5+70,y/5+70,k+n)-.5)*9;e+=p[6];if(e>A[c])A[c]=e}});
 for(y=0;y<h;y++)for(x=0;x<w;x++){var c=y*w+x,a=A[c];if(a<-1e3)continue;function hh(i,j){var X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)return a-3;var q=A[Y*w+X];return q<-1e3?a-3:q}
  var nx=hh(-1,0)-hh(1,0),ny=hh(0,-1)-hh(0,1),n=1/Math.sqrt(nx*nx+ny*ny+4),v=(o.v||.24)+.72*Math.max(0,(-nx*.5-ny*.6+2*.62)*n),sch=0;for(i=2;i<=12;i+=2)if(hh(-Math.round(i*.65),-Math.round(i*.75))>a+i*.9+2){sch=.17;break}
  v-=sch;v-=ader(X+x+x0+400,Y+y+y0+600,k,.5)*.55;if(o.roh)v+=((x+y*(k&1?1:-1)+900)%6<1.5?-.1:0);H.punkt(X+x+x0,Y+y+y0,T(o.r||MAR,v,X+x+x0+400,Y+y+y0+500))}}
function blatt(x,y){H.punkt(x,y,H.C.eisen[7]);H.punkt(x,y+1,H.C.eisen[5]);H.punkt(x,y+2,H.C.eisen[4])}
// Schnittfläche am Hals mit Dübelloch: hier fehlt der Kopf
function hals(x,y,r){for(var Y=-r*.45;Y<=r*.45;Y++)for(var X=-r;X<=r;X++){var q=X*X/r/r+Y*Y/(r*r*.2);if(q<=1)H.punkt(x+X,y+Y,q<.12?E.dunkel[1]:T(MAR,.93-(q<.24?.3:0)+(hs(X+50>>1,Y+50>>1,3)-.5)*.1,x+X+300,y+Y+300))}}
var ROCK=[[0,-10,21,0,-66,16,0,2.6,.2],[-9,-3,5,-9,-2,6,14],[8,-2,5,8,-1,6,16],[0,-68,15,0,-94,17,1,1.4,.2],[-17,-98,8,17,-98,8,1],[-15,-98,7,15,-60,9,9,2.2,.34],[14,-60,9,19,-22,6,8,2,.34],[0,-100,7,0,-111,6.4,2]];
var ARM={hoch:[[20,-96,7,33,-86,5.4,5],[33,-86,5.4,38,-112,4,7],[38,-116,4.4,39,-122,2,8]],hochl:[[-20,-96,7,-33,-86,5.4,5],[-33,-86,5.4,-38,-112,4,7],[-38,-116,4.4,-39,-122,2,8]],haengt:[[20,-96,7,24,-70,5.4,3],[24,-70,5.4,22,-48,4,4],[22,-44,4.4,21,-40,3,5]],haengtl:[[-20,-96,7,-24,-70,5.4,3],[-24,-70,5.4,-22,-48,4,4],[-22,-44,4.4,-21,-40,3,5]],
 rolle:[[-20,-96,7,-27,-72,5.6,5],[-27,-72,5.6,-9,-66,4.4,15],[-6,-66,4.6,-4,-66,4.4,17],[-6,-78,2.6,-2,-54,2.6,19]],weg:[[20,-96,7,32,-80,5.4,5],[32,-80,5.4,50,-84,4,7],[53,-88,3.4,54,-80,3.4,8]],nimmt:[[20,-96,7,27,-76,5.6,5],[27,-76,5.6,41,-64,4.2,11],[45,-62,4.4,49,-62,3.4,13]]};
var GOTT=[[-10,-4,9,-11,-46,12.5,1],[10,-4,9,11,-46,12.5,1],[0,-46,17,0,-58,16,3,2,.24],[-15,-55,7,15,-48,8,11,1,.4],[8,-48,8,11,-14,5,12,1,.42],[0,-62,14.5,0,-76,16,3],[0,-84,18,0,-92,19,2],[-9.5,-90,9.5,-7,-89,9,10],[7,-89,9,9.5,-90,9.5,10],[-5,-79,6.4,-4.8,-74,6.4,12.6],[5,-79,6.4,4.8,-74,6.4,12.6],[-4.6,-69,6,-4.4,-64,6,12.2],[4.6,-69,6,4.4,-64,6,12.2],[0,-61,-1.8,0,-61,-1.8,0],[-15,-100,7,15,-100,7,2],[-23,-97,9.4,-24,-93,9.4,4],[23,-97,9.4,24,-93,9.4,4],[0,-100,8,0,-113,7.6,3]];
function statue(x,y,g,k,arme,o){o=Object.assign({g:g,von:-109},o);plastik(x,y,arme.reduce(function(l,a){return l.concat(ARM[a])},ROCK),k,o);var w=o.w||0;hals(x+108.6*g*Math.sin(w),y-108.6*g*Math.cos(w),6.2*g)}
// Kopf: a = 0 ernst, 1 beleidigt, 2 schläft. nase 0 fehlt, 1 da, 2 sehr da; bart
function kopf(x,y,g,k,a,nase,bart,w){var L=[[0,-2,13.5,0,7,9.5,0],[-13,2,2,-13,6,2,5],[13,2,2,13,6,2,5],[-8,-3.4+(a===1?-1:0),2.4,-2.4,a===1?-1:-3.6,2.4,11.6],[2.4,a===1?-1:-3.6,2.4,8,-3.4+(a===1?-1:0),2.4,11.6],[-6,6,5,-5.6,8,5,4.6],[5.6,6,5,5.6,8,5,4.6],[-1.6,14,4.2,1.6,14,4.2,5],[-5.4,1,-2.8,-4.6,1,-2.8,0],[4.6,1,-2.8,5.4,1,-2.8,0],[-3.8,10.6+(a===1?1:0),-1.4,0,10,-1.6,0],[0,10,-1.6,3.8,10.6+(a===1?1:0),-1.4,0]],i;
 if(a!==2)L.push([-5,1,1.7,-5,1.2,1.7,11.4],[5,1,1.7,5,1.2,1.7,11.4]);if(nase)L.push([0,-2,1.8,0,5.4,nase===2?4.6:2.7,nase===2?16:13]);else L.push([0,4,-3,0,5,-2.4,0]);
 for(i=0;i<(a===3?0:9);i++){var q=Math.PI*(1.02+i/8*.96);L.push([Math.cos(q)*12.4,Math.sin(q)*13-1,4.6,Math.cos(q)*10,Math.sin(q)*10-1,4,5+hs(i,k,3)*2])}if(bart)for(i=0;i<11;i++){q=Math.PI*(-.02+i/10*1.04);L.push([Math.cos(q)*10,8+Math.sin(q)*9,3.8,Math.cos(q)*8.4,12+Math.sin(q)*11,3,5.4+hs(i,k,4)*2])}
 plastik(x,y,L,k,{g:g,w:w||0})}
function nase(x,y,g,k,w){plastik(x,y,[[0,-9,2.4,0,-2,4,2],[-3.4,-1,2.6,-3.4,-1,2.6,2],[3.4,-1,2.6,3.4,-1,2.6,2]],k,{g:g,w:w||0})}
// Sockel mit Namensschild
function sockel(x,y,b,h,k,t){mblock(x,y,b,h,k,{t:7,v:.64});mblock(x,y-h+2,b+8,6,k+1,{t:9,v:.72});if(t){br(x-b/2+3,y-h/2+3,x+b/2-3,y-h/2+3,13,H.C.bronze,.5,k,{});H.wort(t,x,y-h/2-4,1,H.C.holz[0])}}

// Plane über der Überraschung, Zeilen y0 bis y1; unten weht der Saum (Bild i von 8)
function plane(i,y0,y1){for(var y=y0;y<y1;y++){var q=(y+196)/150,w=y<-184?9:y<-172?11+(y+184)*2.1:36+q*16,f=Math.max(0,q-.86),k=Math.sin(i/8*TAU+q*4)*f*22;for(var x=-w;x<=w+q*6;x++){if(y>-46+Math.sin(x/9+i/8*TAU)*5-rau(x/3+60,2,5)*7)continue;var v=.6-x/w*.2+Math.sin(x/(6+q*4)+Math.sin(q*5)*.8+Math.sin(i/8*TAU)*f*3)*.2*(.35+q)+(y<-172?.1:0);if(y>-56+Math.sin(x/9+i/8*TAU)*5)v-=.14;H.punkt(x+k,y,T(E.tuch,v,x+90,y+300))}}}

// ── Große Dinge ──
var DING={
 // Köpfe warten auf Körper. Der ehrliche fehlt
 regal:function(d){var f=H.FASSUNG[S.fn],i,x,y;for(y=-176;y<-6;y++)for(x=-118;x<=118;x++)H.punkt(x,y,T(E.dunkel,.42+(rau(x/26+20,y/3+90,d.k)-.5)*.3-(((y+176)%62)<14?.3:0),x+200,y+300));
  balken(-122,4,-120,-190,12,.56,d.k);balken(122,4,120,-190,12,.42,d.k+1);[-122,-60,2].forEach(function(y,r){br(-128,y,128,y,9,f.brett,.64,d.k+r+3,{nagel:[8,246]})});
  for(i=0;i<5;i++)if(i!==3)kopf(-88+i*44,-148,1.02,d.k+i,[0,1,3,0,2][i],i===4?0:i===1?2:1,i===1);else H.klumpen(44,-130,15,2,MAR,{v:.8,rau:.2});
  for(i=0;i<5;i++)kopf(-90+i*45,-86,1.02,d.k+i+9,[1,2,0,1,0][i],[1,1,2,0,1][i],i===0||i===3,i===4?3.14:0);
  for(i=0;i<4;i++)kopf(-84+i*52,-23,1.12,d.k+i+19,[2,1,1,0][i],[1,0,1,2][i],i===2,i===1?1.5:0);
  ['regal1','regal2','regal3','regal4','regal5'].forEach(function(t,i){H.schild(-88+i*44,-124,42,12,[[H.t(t),1]],{k:i,r:H.C.bleich})});
  H.dach(0,-206,272,30,S.fn==='kalt'?H.C.schindel:E.ziegel,d.k,{oben:248,lage:11});H.schild(0,-242,190,34,[[H.t('koepfe1'),1],[H.t('koepfe2'),1]],{k:d.k%40,schief:.012})},
 // Der Koloss steckt noch bis zu den Knien im Berg. Alles fertig, bis auf das eine
 koloss:function(d){var x,y,i,k=d.k;for(y=-300;y<6;y++)for(x=-134;x<=134;x++){var r=118+Math.sin(y/37+k)*9+(rau(y/13+40,x>0?3:9,k)-.5)*26-Math.max(0,-y-240)*.9;if(Math.abs(x)>r)continue;var ec=Math.floor((x+400)/27+rau(x/30+9,y/40+90,k)*1.4),ez=Math.floor((y+400)/31+rau(x/40+9,y/30+50,k+1)*1.5),v=.36+(hs(ec,ez,k)-.5)*.2+(rau(x/5+90,y/4+300,k)-.5)*.16-x/900;if((x+y*(hs(ec,ez,4)>.5?1:-1)+900)%8<1.7)v-=.09;if(r-Math.abs(x)<8)v+=x<0?.16:-.14;if(Math.abs(x)<70&&y>-262)v-=.1;H.punkt(x,y,T(MAR,v-ader(x+300,y+400,k,1),x+300,y+400))}
  plastik(0,30,GOTT.concat([[-25,-94,8.4,-31,-68,6.8,3],[-31,-68,6.8,-25,-44,5.4,7],[-24,-39,5.6,-22,-33,4,8],[25,-94,8.4,32,-74,6.8,3],[32,-74,6.8,14,-66,5.4,16],[10,-66,5.6,6,-67,4,19]]),k,{g:2.62,v:.27,bis:-24,von:-111});hals(0,-262,18);
  // unten ist er noch Stein
  for(y=-46;y<6;y++)for(x=-108;x<=108;x++){var o=-34+(rau(x/11+30,2,k)-.5)*30;if(y<o)continue;H.punkt(x,y,T(MAR,.5+(y-o<5?.24:0)+(rau(x/6+90,y/5+90,k)-.5)*.24-((x+y+900)%9<2?.12:0)-(y>-6?.14:0),x+300,y+300))}
  // Gerüst links, Leiter zum Hals, Maurerlot
  balken(-150,6,-146,-292,9,.5,k);balken(-104,6,-106,-292,8,.4,k+1);[-96,-190,-284].forEach(function(y,i){br(-164,y,-84+i*10,y-1,8,H.C.holz,.62,k+i+2,{zack:3})});br(-150,-100,-106,-186,5,H.C.holz,.42,k+6);br(-150,-194,-106,-280,5,H.C.holz,.42,k+7);br(-140,2,-134,-94,4,H.C.holz,.62,1);br(-118,2,-120,-94,4,H.C.holz,.56,2);for(i=0;i<7;i++)br(-139+i*.8,-12-i*12,-119,-12-i*12,4,H.C.holz,.68,i+3);for(i=0;i<7;i++)if(i!==3)br(-134,-106-i*12,-116,-106-i*12,3,H.C.holz,.66,i+13);br(-137,-100,-134,-188,4,H.C.holz,.6,4);br(-115,-100,-117,-188,4,H.C.holz,.56,5);
  hammer(-128,-290,-.2,22,6,3);H.seil(-90,-286,-88,-216,0,2);H.klumpen(-88,-212,4,6,H.C.bronze,{v:.6,rau:0});
  // Nest auf der Schulter: so lange wartet er schon
  for(i=0;i<26;i++)br(44+hs(i,1,2)*14,-247-hs(i,2,2)*8,64+hs(i,3,2)*18,-247-hs(i,4,2)*8,2,H.C.stroh,.4+hs(i,5,2)*.3,i);H.klumpen(58,-256,4,4.6,E.wasser,{v:.8,rau:0});H.klumpen(67,-255,4,4.6,E.wasser,{v:.74,rau:0});
  H.schild(8,-34,190,36,[[H.t('koloss1'),1],[H.t('koloss2'),1]],{k:k%40,schief:-.015})},
 // Nasen kosten extra. Darunter die Preisliste nach Eitelkeit
 tafel:function(d){balken(-86,4,-85,-272,12,.52,d.k);balken(86,4,85,-272,12,.44,d.k+1);H.schild(0,-284,212,88,[[H.t('nasen1'),2],[H.t('nasen2'),2],[H.t('nasen3'),2]],{k:d.k%50,schief:-.012});H.seil(-60,-196,-61,-172,0,3);H.seil(60,-196,61,-172,0,3);
  br(0,-172,0,-14,166,H.C.bleich,.74,d.k+4,{zack:4,nagel:[6]});H.wort(H.t('preis'),0,-168,1,H.C.rot[2]);H.kasten(-70,-153,140,2,H.C.rot[2]);[1,2,3,4,5].forEach(function(n){var y=-146+(n-1)*22;H.wort(H.t('preis'+n),-20,y,1,n===5?H.C.rot[2]:H.C.holz[0]);if(n<5)for(var i=0;i<n;i++)H.klumpen(76-i*8,y+8,5,5,H.C.bronze,{v:.72,rau:0,k:i})});H.wort(H.t('preis6'),0,-32,1,H.C.rot[2]);nase(-94,-232,1.7,3,-.1);nase(100,-240,2.2,4,.1)},
 // Steinsäge: der Block, der Galgen. Rahmen und Wasser sind ein bewegtes Teil
 saege:function(d){var i,x,y,k=d.k;balken(-150,-10,-140,-318,11,.34,k+8);balken(150,-10,140,-318,11,.32,k+9);
  for(i=0;i<4;i++)H.klumpen(-72+i*48,-6,10,8,H.C.rinde,{v:.5,rau:.05,k:i});balken(-112,-18,112,-18,12,.46,k);mblock(-4,-24,186,62,k+1,{t:34,v:.68,a:1});mblock(-4,-90,186,50,k+1,{t:34,v:.74,a:1});for(x=-97;x<117;x++)for(y=-91;y<-85;y++)H.punkt(x,x>89?y-(x-89)*1.2:y,E.dunkel[y<-89?0:2]);
  balken(-162,6,-144,-322,14,.56,k+2);balken(162,6,144,-322,14,.44,k+3);balken(-172,-322,172,-322,14,.6,k+4);[-144,144].forEach(function(x){for(i=0;i<4;i++)H.seil(x-11,-330+i*4,x+11,-328+i*4,0,3)});
  // Mitte des Sägerahmens; die Enden schwingen (leben)
  H.seil(-70,-318,-68,-184,0,3);H.seil(70,-318,68,-184,0,3);br(-104,-180,104,-180,9,H.C.holz,.62,3,{rund:1});H.seil(-104,-170,104,-170,3,2);br(0,-180,0,-168,4,H.C.holz,.66,6);for(x=-104;x<105;x++)blatt(x,-89);
  // Krug auf Bock: Wasser und Sand für den Schnitt
  br(66,-176,120,-176,8,H.C.holz,.6,5);br(118,-172,146,-146,6,H.C.holz,.46,6);H.klumpen(94,-192,13,15,E.ziegel,{v:.62,rau:.03});H.klumpen(84,-205,6,4,E.ziegel,{v:.5,rau:0});br(106,-198,112,-184,3,E.ziegel,.6,2);
  for(y=0;y<112;y++)if(y<88||y>95)H.kasten(78+(y<14?5-Math.sqrt(y)*1.2:0),-204+y,(y*7%24)<15?3:2,1,E.wasser[(y*5%24)<8?6:4]);
  // Strichliste an der Seite: Schnitttiefe je Jahr
  for(i=0;i<9;i++)H.kasten(-92,-84+i*6,i%5===4?12:7,2,H.C.rot[2]);H.schild(-22,-62,142,32,[[H.t('saege1'),1],[H.t('saege2'),1]],{k:k%30,r:H.C.bleich,schief:.015});
  // Trog, aus dem die Rinne kommt
  mblock(112,2,58,20,k+5,{t:12,v:.62});H.klumpen(116,-24,25,4,E.wasser,{v:.7,rau:0});for(i=0;i<14;i++)fels(-120+hs(i,1,6)*200,2+hs(i,2,6)*7,4+hs(i,3,6)*4,3.4,i,.62,MAR)},
 // Der Senat: vollzählig, kopflos, beschlussfähig
 senat:function(d){var k=d.k,X=[-152,-76,0,76,152],A=[['hoch','rolle'],['weg','haengtl'],['hoch','hochl'],['haengt','haengtl'],['nimmt','rolle']];
  X.forEach(function(x,i){sockel(x,2,62,36,k+i,H.t('senat'+(i+1)));if(i===3){mblock(x,-40,50,46,k+9,{t:9,roh:1,v:.56});statue(x+2,-34,1.12,k+i,A[i],{w:.13,bis:-44})}else statue(x,-38,1.12,k+i,A[i],i===1?{roh:1}:{})});
  H.klumpen(204,-110,5,3,H.C.bronze,{v:.8,rau:0});H.klumpen(206,-113,5,3,H.C.bronze,{v:.86,rau:0});
  // Tauben waren da: nur ihre Meinung
  [[-150,-133],[-22,-128],[160,-118]].forEach(function(p,i){H.kasten(p[0],p[1],3,9+i*3,MAR[7]);H.kasten(p[0]+4,p[1]+1,2,5,E.gelb[4])});
  balken(-196,4,-194,-206,9,.5,k);balken(196,4,194,-206,9,.42,k+1);H.schild(0,-232,404,40,[[H.t('senat6'),2],[H.t('senat7'),1]],{k:k%40,schief:.006})},
 // unter der Plane: Beine und Sockel; die Plane selbst weht (leben)
 statik:function(d){sockel(0,2,74,34,d.k,'');plastik(0,-36,ROCK.slice(0,3),d.k,{g:1.25});plane(0,-196,-64);for(var x=0;x<3;x++)H.seil(-38+x*3,-120+x*3,40,-124+x*3,8,2);H.schild(2,-102,104,28,[[H.t('plane1'),1],[H.t('plane2'),1]],{k:3,r:H.C.bleich,schief:.02})},
 // Werkstatt: der Meister hat sich selbst gemeißelt, zweimal so breit
 werkstatt:function(d){var i,x,y,f=H.FASSUNG[S.fn],k=d.k;for(y=-138;y<4;y++)for(x=-138;x<=138;x++){var in_=x>-112&&x<112&&y>-112;H.punkt(x,y,in_?T(E.dunkel,.16+(y>-12?.35:0)+(rau(x/20+40,y/3+90,k)-.5)*.2+(x+112<14?-.1:0),x+200,y+300):T(MAR,.5+lagenZ(x,y,k)-x/700,x+200,y+300))}
  br(-110,-74,-36,-74,6,f.brett,.5,3);[[-100,0,0],[-76,1,0],[-52,1,1]].forEach(function(p,i){kopf(p[0],-90,.66,k+i,p[1],p[2],i)});for(i=0;i<6;i++)br(-104+i*13,-60,-104+i*13,-40-i%3*4,3,i%2?H.C.eisen:H.C.holz,.6,i);br(-110,-62,-30,-62,3,H.C.holz,.4,4);
  sockel(24,-2,64,26,k+4,H.t('meister0'));plastik(24,16,GOTT,k+5,{g:.8,von:-120,bis:-52});kopf(24,-86,.84,k+6,0,1,1);for(i=0;i<9;i++){var q=Math.PI*(1.05+i/8*.9);H.klumpen(24+Math.cos(q)*12,-90+Math.sin(q)*10,3.4,2,H.C.bronze,{v:.75,k:i})}
  mblock(-70,2,62,24,k+7,{t:14});plastik(-72,-30,[[-16,0,6,16,-3,8,2]],k,{roh:1});hammer(-62,-34,-.5,24,7,5);laterne(82,-104,1);H.seil(82,-114,82,-106,0,2);
  balken(-118,4,-117,-128,12,.54,k);balken(118,4,117,-128,12,.42,k+1);br(-146,-132,146,-132,12,f.brett,.6,k+2,{zack:3});H.dach(0,-214,316,82,S.fn==='kalt'?H.C.schindel:E.ziegel,k,{oben:252,lage:13,stueck:8,halm:1});br(-128,-215,128,-215,9,S.fn==='kalt'?H.C.schindel:E.ziegel,.7,k+3,{zack:3});
  H.schild(0,-150,190,32,[[H.t('meister1'),1],[H.t('meister2'),1]],{k:k%30,r:H.C.bleich,schief:-.015});for(i=0;i<16;i++)fels(-130+hs(i,1,9)*250,5+hs(i,2,9)*6,3+hs(i,3,9)*4,3,i,.6,MAR)},
 // Hauptsitz: thront, regiert, hat keinen Kopf
 thron:function(d){var k=d.k;mblock(0,6,120,22,k,{t:18,v:.62});mblock(0,-14,92,112,k+1,{t:16,v:.5,roh:1});mblock(-46,-12,20,58,k+2,{t:12});mblock(48,-12,20,58,k+3,{t:12,v:.62});
  plastik(0,-14,[[0,-54,22,0,-70,20,2,2,.2],[0,-74,19,0,-98,20,4],[-9,-94,9,-8,-94,9,16],[8,-94,9,9,-94,9,16],[-17,-104,8,17,-104,8,4],[-15,-104,7,14,-66,8,18,2,.3],[-14,-50,13,-21,-38,13,20,2,.24],[14,-50,13,21,-38,13,20,2,.24],[-21,-36,12.5,-19,-6,9,20,2.2,.3],[21,-36,12.5,19,-6,9,20,2.2,.3],[-12,-34,8,12,-34,8,14,2,.3],[-18,-2,6,-18,3,6,26],[18,-2,6,18,3,6,26],[-25,-101,8.6,-34,-78,6.6,8],[-34,-78,6.6,-46,-62,5,16],[25,-101,8.6,35,-78,6.6,8],[35,-78,6.6,46,-62,5,16],[0,-104,7.6,0,-117,7,5]],k+4,{g:1.02,von:-116});hals(0,-131,7);
  H.schild(0,-34,106,30,[[H.t('sitz1'),1],[H.t('sitz2'),1]],{k:d.k%20,r:H.C.bleich,schief:-.03})},
 // Werkbank: Ersatznasen, sortiert
 bank:function(d){var i,k=d.k;[-58,58].forEach(function(x){balken(x-8,4,x,-38,9,.46,k+x);balken(x+8,4,x,-38,8,.4,k+x+1)});br(-80,-44,80,-43,13,H.C.holz,.62,k+2,{zack:3,nagel:[8,150]});
  for(i=0;i<3;i++){var x=-52+i*42;H.kasten(x-20,-84,41,34,E.dunkel[3]);H.kasten(x-20,-84,41,3,H.C.holz[5]);for(var j=0;j<3;j++)nase(x-13+j*13,-61,i===1?1.7:1.35,k+j+i*9,i===2?(hs(j,i,1)-.5)*3.6:(hs(j,i,2)-.5)*.5);br(x-20,-54,x+20,-54,12,H.C.holz,.66,k+i+4,{zack:2});H.wort(H.t('nase'+(i+1)),x,-61,1,H.C.holz[0])}
  kopf(69,-68,1.05,k+7,1,0,1);br(40,-20,72,-22,5,H.C.holz,.5,8);H.schild(-10,-26,112,16,[[H.t('bank'),1]],{k:5,r:H.C.bleich,schief:.02});for(i=0;i<16;i++)fels(-70+hs(i,4,8)*140,5+hs(i,5,8)*7,2.6+hs(i,6,8)*3,2.4,i,.62,MAR);nase(30,8,1.1,3,1.3)},
 // Im Block steckt schon jemand
 imblock:function(d){var i,k=d.k;for(i=0;i<4;i++)H.klumpen(-50+i*34,-5,8,7,H.C.rinde,{v:.5,rau:.05,k:i});balken(-84,-14,80,-13,10,.42,k);mblock(0,-18,126,88,k+2,{t:24,roh:1,v:.55,a:1});
  plastik(-6,-24,[[-34,-62,8,-30,-60,8,2],[-26,-66,3.4,-25,-82,3,6],[-31,-68,3.4,-31,-86,3,7],[-36,-68,3.4,-38,-84,3,6],[-41,-64,3.2,-46,-78,2.8,4],[-24,-60,3.4,-16,-70,3,5],[-34,-54,6.4,-35,-40,8,0]],k+3,{v:.32});
  plastik(28,-20,[[0,0,14,-3,-22,10,0],[-6,-3,7,-6,-1,7,10],[2,4,5,16,4,5,4]],k+5,{v:.32});kopf(12,-88,1.15,k+6,1,1,0,-.2);
  for(i=0;i<10;i++)H.dunkel(-52+i*3,-40-i%3*4,.6);hammer(74,2,-2,36,9,4);br(60,2,66,-14,4,H.C.eisen,.6,3,{spitz:6});H.schild(-4,-28,112,30,[[H.t('drin1'),1],[H.t('drin2'),1]],{k:7,r:H.C.bleich,schief:.02})},
 // Reiterstandbild, das Pferd war zu teuer
 reiter:function(d){var k=d.k;mblock(0,6,112,40,k,{t:22,v:.66});balken(2,-46,1,-92,9,.44,k+2);for(var i=0;i<4;i++)H.kasten(-34+(i%2)*62,-52+(i>1?8:0),11,5,MAR[2]);
  plastik(0,-22,[[-8,-64,11,-31,-54,9,8],[-31,-54,9,-33,-26,6,7],[-34,-22,5,-40,-20,4,8],[8,-64,11,31,-54,9,8],[31,-54,9,33,-26,6,7],[34,-22,5,40,-20,4,8],[0,-66,16,0,-74,15,4,2,.3],[0,-78,16,0,-100,18,3],[-8,-98,8,-7,-97,8,14],[7,-97,8,8,-98,8,14],[-15,-108,7,15,-108,7,3],[-22,-104,8,-27,-86,6,6],[-27,-86,6,-8,-78,4.6,18],[22,-104,8,36,-94,6,6],[36,-94,6,50,-88,4.4,8],[54,-88,4.6,55,-85,3,9],[14,-106,8,30,-70,9,-6,2.4,.26],[0,-108,7.4,0,-120,6.8,3]],k+3,{g:.95,von:-119});hals(0,-134.5,6.4);H.seil(-10,-97,-29,-69,5,2);H.seil(-7,-97,8,-67,8,2);
  H.schild(-2,-24,104,30,[[H.t('pferd1'),1],[H.t('pferd2'),1]],{k:k%20,r:H.C.bleich,schief:.02})},
 // Venus, einmal fallen gelassen. Unter ihr zwei Sandalen
 bruch:function(d){var k=d.k,A=ROCK;sandale(2,4,1,1);sandale(20,7,1,2);plastik(-104,-12,A,k,{g:1.05,w:1.5,bis:-62});plastik(-90,-20,A.concat(ARM.haengtl),k+1,{g:1.05,w:1.72,von:-60,bis:4});fels(-94,-3,10,7,k+3,.6,MAR);fels(66,-4,8,6,k+4,.6,MAR);
  kopf(100,-15,1.12,k+5,1,0,0,1.9);br(-46,2,-46,-54,5,H.C.holz,.5,1);H.schild(-40,-84,132,30,[[H.t('sturz1'),1],[H.t('sturz2'),1]],{k:d.k%40,r:H.C.bleich,schief:-.03});for(var i=0;i<12;i++)fels(-80+hs(i,4,8)*170,5+hs(i,5,8)*9,3+hs(i,6,8)*4,3,i,.62,MAR)},
 // Fuß eines Kolosses. Jemand hat beim Meißeln nicht mitgezählt
 fuss:function(d){var k=d.k,L=[[0,-22,28,4,-46,23,0],[4,-50,22,6,-84,19,-2],[-18,-10,14,24,-12,16,8]],i;for(i=0;i<6;i++){var x=-35+i*14.6-(i===0?3:0),r=[11,8.4,8,7.6,7,6.6][i];L.push([x,-14+i*.7,r-1,x-1,-r+3,r,24-i*1.4])}mblock(0,8,136,16,k,{t:24,v:.6});plastik(0,-14,L,k+1,{g:1.12});for(i=0;i<6;i++){x=(-36+i*14.6-(i===0?3:0))*1.12;r=[5,3.8,3.6,3.4,3,2.8][i];for(var y=-r;y<=r;y++)for(var u=-r;u<=r;u++)if(u*u+y*y*1.5<r*r)H.punkt(x+u,-19+i*.8+y,MAR[y>r*.35?3:7])}hals(7,-126,17.5);
  H.schild(6,6,110,30,[[H.t('zeh1'),1],[H.t('zeh2'),1]],{k:4,r:H.C.bleich,schief:-.02});H.seil(-24,-82,30,-78,6,3);H.seil(30,-80,42,-54,2,3)},
 // Riesenhand, zeigt nach oben und meint jemand anderen
 hand:function(d){var k=d.k;mblock(0,6,78,20,k,{t:16,v:.62});plastik(0,-14,[[0,0,17,0,-30,16,0],[0,-44,21,0,-58,21,2],[-14,-64,8,-15,-90,7.4,8],[-15,-90,7.4,-14,-122,6,8],[-2,-70,8,-2,-56,8.4,16],[10,-68,7.6,10,-54,8,15],[20,-63,6.8,19,-52,7,11],[-22,-46,8,-8,-46,7,22],[-14,-124,-2.6,-14,-121,-2.6,0]],k+1,{g:1.1});for(var i=0;i<3;i++)H.seil(-22,-44+i*4,20,-42+i*4,5,3);
  H.schild(2,-32,98,16,[[H.t('hand'),1]],{k:k%20,r:H.C.bleich,schief:.04})},
 klotz:function(d){var g=.8+hs(d.k,1,2)*.5;if(d.k&1)mblock(22*g,-1,58*g,30*g,d.k+3,{v:.56});mblock(-12*g,4,74*g,42*g,d.k,{keil:d.k%2,roh:d.k%3===0});if(d.k%4===0)mblock(-14*g,-42*g,46*g,26*g,d.k+5)},
 // Ausschuss: halbe Statue im Gras
 rest:function(d){if(d.k&1){mblock(0,4,60,24,d.k,{roh:1,v:.6});statue(0,-24,1.05,d.k,['haengt'],{von:-64,bis:9});for(var i=0;i<8;i++)H.dunkel(-14+i*4,-88+i%3*2,.5)}else plastik(0,4,[[0,0,24,0,-14,20,0],[0,-20,17,0,-26,16,3]],d.k,{roh:1,g:1.1})},
 baum:function(d){if(S.fn==='trocken'){if(d.k%5<3)zypresse(d);else dornbusch(d)}else tanne(d)}};
function lagenZ(x,y,k){var j=Math.floor((y+600)/17),w=30+hs(j,1,k)*14,X=x+400+hs(j,2,k)*30,i=Math.floor(X/w),u=X-i*w,v=y+600-j*17,e=Math.min(u,w-u,v,17-v);return(hs(i,j,k)-.5)*.2+(rau(x/6+90,y/4+200,k)-.5)*.2-(e<1.2?.28:0)+(v<3.4&&e>=1.2?.12:0)-(v/17-.5)*.1}
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}
function zypresse(d){var h=190+hs(d.k,1,1)*130,w=25+hs(d.k,2,1)*9,x,y;balken(0,2,0,-30,11,.4,d.k);for(y=-h;y<-13;y++){var t=(y+h)/(h-13),b=w*Math.pow(Math.sin(Math.min(1,t*1.12+.02)*2.2)/.98,.8)*(t>.86?1-(t-.86)*2.4:1);for(x=-b-4;x<=b+4;x++){var q=x/b,n=rau(x/3+60,(y-Math.abs(x)*.8)/9+90,d.k);if(Math.abs(q)>.8+n*.42)continue;H.punkt(x,y,T(E.zyp,.56-q*.3+(n-.5)*.75-t*.1,x+99,y+500))}}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(x,h,t,b,z,s){br(x,2,x,-h,5,H.C.holz,.5,3);H.schild(x,-h-10,b,t.length*13+4,t.map(function(a){return[H.t(a),1]}),{k:z,r:H.C.bleich,schief:s||0})}
var KLEIN={
 grab:[2010,452,120,90,function(){mblock(0,0,84,60,8,{t:14,v:.62});gravur(H.t('grab1'),-1,-52,1);gravur(H.t('grab2'),-1,-36,1);gravur(H.t('grab3'),-1,-20,1);hammer(-46,2,-.9,26,7,4)},1],
 kopfende:[690,1428,260,110,function(){kopf(0,-50,2.9,41,1,1,0,-.32);for(var i=0;i<11;i++)fels(-62+i*12,4+i%3*2,9+i%4*3,7,i,.62,MAR);br(94,8,94,-34,5,H.C.holz,.5,1);H.schild(88,-60,104,30,[[H.t('tuer1'),1],[H.t('tuer2'),1]],{k:4,r:H.C.bleich,schief:.03})},1],
 arme:[250,700,130,80,function(){for(var i=0;i<5;i++)plastik(-24+i*11,-20,[[0,0,5,0,-22,4,2],[0,-26,4.4,0,-28,4.2,3],[-3,-30,1.6,-4.4,-37,1.3,4],[0,-30,1.6,0,-39,1.3,5],[3,-30,1.6,4,-37,1.3,4],[4,-25,1.7,8,-30,1.4,4]],i,{w:(i-2)*.16});for(i=0;i<3;i++)br(-36,-4-i*8,36,-4-i*8,8,H.C.holz,.62-i*.02,i,{zack:2,nagel:[4,66]});H.schild(0,-26,120,26,[[H.t('arme1'),1],[H.t('arme2'),1]],{k:3,r:H.C.bleich,schief:.02})}],
 blatt:[1640,612,120,76,function(){br(-44,2,-44,-50,4,H.C.holz,.5,1);br(44,2,44,-50,4,H.C.holz,.5,2);H.seil(-44,-46,44,-46,5,2);[[-26,10],[2,7],[26,3]].forEach(function(p,i){for(var a=0;a<5;a++){var q=Math.PI*(.1+a*.2);H.klumpen(p[0]+Math.cos(q)*p[1]*.7,-34+Math.sin(q)*p[1]*.8,p[1]*.5,p[1]*.55,FA.gras,{v:.62,k:a,rau:.1})}H.kasten(p[0],-42,1,6,FA.gras[1])});H.schild(0,-18,104,26,[[H.t('blatt1'),1],[H.t('blatt2'),1]],{k:3,r:H.C.bleich})}],
 taube:[1500,1130,90,80,function(){sockel(0,2,40,26,3,'');kopf(0,-42,1.05,5,1,1,1);[[-6,-57,8],[4,-58,13],[9,-52,6]].forEach(function(p){H.kasten(p[0],p[1],3,p[2],MAR[7]);H.kasten(p[0]+1,p[1]+p[2],2,2,E.dunkel[4])});H.schild(0,-20,84,14,[[H.t('taube'),1]],{k:6,r:H.C.bleich,schief:-.02})}],
 demut:[1090,570,90,50,function(){sockel(0,0,46,22,4,'');statue(0,-22,.2,3,['haengt','haengtl']);H.schild(0,-16,84,14,[[H.t('demut'),1]],{k:8,r:H.C.bleich})}],
 kiste:[250,1262,130,80,function(){for(var i=0;i<2;i++)plastik(-10+i*22,-34,[[0,0,6,0,-16,5,0],[0,-18,5,8,-22,4,2]],i,{});for(i=0;i<26;i++)br(-34+hs(i,1,2)*56,-32,-30+hs(i,2,2)*62,-40-hs(i,3,2)*8,2,H.C.stroh,.4+hs(i,4,2)*.4,i);for(i=0;i<4;i++)br(-42,-4-i*9,42,-4-i*9,9,H.C.holz,.62-i*.02,i+4,{zack:2,nagel:[4,78]});H.schild(0,-34,84,28,[[H.t('kiste1'),1],[H.t('kiste2'),1]],{k:4,r:H.C.bleich,schief:-.03})}],
 modell:[1760,640,90,90,function(){[-12,12].forEach(function(x){br(x,2,x*.7,-24,4,H.C.holz,.5,x+20)});br(-16,-26,16,-26,6,H.C.holz,.66,4);H.klumpen(0,-38,9,9,H.C.knochen,{v:.72,rau:.04});H.kasten(-5,-39,4,4,E.dunkel[1]);H.kasten(2,-39,4,4,E.dunkel[1]);H.kasten(-3,-32,7,2,H.C.knochen[2]);for(var i=0;i<9;i++){var q=Math.PI*(1.05+i/8*.9);H.klumpen(Math.cos(q)*11,-41+Math.sin(q)*7,3,2,FA.gras,{v:.7,k:i})}br(-20,3,-6,-1,3,H.C.knochen,.7,1,{rund:1});br(8,3,24,1,3,H.C.knochen,.7,2,{rund:1});H.schild(0,-18,82,26,[[H.t('modell1'),1],[H.t('modell2'),1]],{k:3,r:H.C.bleich,schief:.03})}],
 wachs:[960,690,70,40,function(){H.klumpen(0,-8,11,10,H.C.bronze,{v:.42,rau:.03});H.klumpen(0,-17,9,3,E.gelb,{v:.5,rau:0});br(4,-17,15,-32,3,H.C.holz,.66,2);H.schild(-2,-8,64,25,[[H.t('wachs1'),1],[H.t('wachs2'),1]],{k:2,r:H.C.bleich,schief:.03})}],
 murmeln:[1580,1262,130,70,function(){pfahl(-26,30,['murmel1','murmel2'],84,5,-.03);for(var i=0;i<9;i++){var x=14+hs(i,1,7)*50,y=-3+hs(i,2,7)*10,r=2.6+hs(i,3,7)*2.4;H.klumpen(x,y,r,r,i%3===0?E.wasser:i%3===1?MAR:E.ziegel,{v:.62,rau:0,k:i})}}],
 kuchen:[1174,866,80,40,function(){for(var y=-16;y<0;y++)for(var x=-22;x<=22;x++)if(x*x/484+(y+16)*0<1)H.punkt(x,y+Math.sqrt(484-x*x)*.24,T(MAR,.66-x*.008-ader(x+90,y+90,4,.24)*1.4-(y>-3?.14:0),x+90,y+90));H.klumpen(0,-16,22,6,MAR,{v:.86,rau:0});for(y=0;y<7;y++)H.kasten(0,-18+y,2+y*2,1,E.dunkel[3]);H.schild(0,-4,82,14,[[H.t('kuchen'),1]],{k:3,r:H.C.bleich})}],
 bart:[430,700,60,44,function(){kopf(0,-17,1,12,0,1,0);H.seil(-1,-7,-9,-10,2,2,E.dunkel);H.seil(1,-7,9,-10,2,2,E.dunkel);for(var a=0;a<TAU;a+=.2){H.punkt(-5+Math.cos(a)*4,-16+Math.sin(a)*4,E.dunkel[1]);H.punkt(5+Math.cos(a)*4,-16+Math.sin(a)*4,E.dunkel[1])}br(16,1,26,-3,3,E.dunkel,.4,2)}],
 nasenfund:[1390,700,50,24,function(){nase(0,-3,1.3,5,1.2);for(var a=0;a<TAU;a+=.07)if(hs(a*30|0,1,2)>.2)H.punkt(Math.cos(a)*18,-3+Math.sin(a)*7,H.C.rot[3])}],
 meissel:[1090,724,70,24,function(){br(-26,-6,26,-7,18,H.C.leder,.46,1,{zack:3});for(var i=0;i<5;i++){H.kasten(-20+i*9,-14+i,3,12-i*2,H.C.eisen[6]);H.kasten(-20+i*9,-14+i,3,3,H.C.eisen[4])}}],
 holzhammer:[1430,960,60,26,function(){br(-22,-4,8,-6,4,H.C.holz,.66,1,{rund:1});H.klumpen(14,-7,9,8,H.C.rinde,{v:.6,rau:.04})}],
 eimer:[1106,640,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));H.klumpen(0,-20,10,3,E.wasser,{v:.8,rau:0});for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,H.C.eisen[5])}],
 pause:[690,770,80,34,function(){mblock(0,0,46,9,2,{t:22});H.klumpen(-8,-17,9,5,MAR,{v:.74,rau:.12});H.kasten(-12,-20,2,2,H.C.leder[3]);for(var i=0;i<4;i++)H.klumpen(8+i%2*6,-15-(i>>1)*4,2.6,2.4,E.zyp,{v:.7,rau:0,k:i});br(20,-10,20,-22,5,E.ziegel,.6,2)}],
 mehl:[720,664,80,50,function(){H.klumpen(0,-13,14,14,H.C.seil,{v:.66,rau:.08});H.klumpen(0,-26,9,4,MAR,{v:.9,rau:.1});H.klumpen(17,-2,12,4,MAR,{v:.86,rau:.2});H.schild(-1,-18,60,25,[[H.t('mehl1'),1],[H.t('mehl2'),1]],{k:4,r:H.C.bleich,schief:-.04})}],
 spiegel:[1880,770,60,70,function(){br(-12,2,0,-60,4,H.C.holz,.5,1);br(12,2,0,-60,4,H.C.holz,.5,2);H.klumpen(0,-38,15,18,H.C.bronze,{v:.6,rau:0});H.klumpen(-1,-39,12,15,E.wasser,{v:.7,rau:0});H.seil(-8,-50,6,-28,0,1,E.dunkel);H.seil(2,-40,10,-46,0,1,E.dunkel);H.seil(-1,-39,-9,-30,0,1,E.dunkel)}],
 ohren:[520,1262,60,30,function(){br(-22,-2,22,-3,12,H.C.holz,.6,2,{zack:2});for(var i=0;i<4;i++)plastik(-15+i*10,-9,[[0,-3,3.4,0,1,2.4,1],[0,-2,-1.8,0,0,-1.4,0]],i,{w:i===3?3.1:0})}],
 finger:[1330,1286,50,24,function(){plastik(0,-5,[[-14,0,5,2,0,4.6,1],[2,0,4.6,14,-2,3.6,1],[13,-3,-2,14,-3,-2,0]],3,{});H.seil(-4,-10,-3,1,0,2,H.C.rot);H.kasten(-6,-12,3,3,H.C.rot[4])}],
 handschuh:[1010,900,40,20,function(){H.kasten(-6,-10,13,10,H.C.leder[5]);H.kasten(-6,-10,13,2,H.C.leder[6]);[[-6,8],[-2,9],[2,8]].forEach(function(p){H.kasten(p[0],-10-p[1],3,p[1],H.C.leder[5]);H.kasten(p[0],-10-p[1],1,p[1],H.C.leder[6])});H.kasten(-6,-4,13,3,MAR[7])}],
 zirkel:[1450,560,50,40,function(){br(0,-34,-12,-2,3,H.C.bronze,.6,1,{spitz:3});br(0,-34,14,-1,3,H.C.bronze,.5,2,{spitz:3});H.klumpen(0,-34,4,4,H.C.bronze,{v:.7,rau:0})}],
 rechnung:[470,960,60,40,function(){br(-20,-3,20,-3,5,H.C.holz,.5,2);for(var i=0;i<6;i++)br(-14+i%2*3,-7-i*4,13+i%2*2,-7-i*4,4,H.C.knochen,.7+i%2*.1,i);br(-1,-6,-1,-30,3,H.C.rot,.6,3);H.wort(H.t('spaet'),0,-42,1,H.C.rot[2])}],
 zehen:[1820,1090,50,20,function(){for(var i=0;i<4;i++)plastik(-14+i*9,-3,[[0,-1,4-i*.4,0,1,4-i*.4,0]],i,{});H.kasten(-20,2,42,1,MAR[2])}],
 besen:[1890,1276,90,60,function(){H.klumpen(12,-2,34,8,MAR,{v:.8,rau:.3});H.klumpen(16,-9,20,7,MAR,{v:.88,rau:.3});br(-26,0,-8,-56,4,H.C.holz,.66,1,{rund:1});br(-30,2,-24,-14,13,H.C.stroh,.56,2,{zack:5})}],
 zapfen:[886,596,50,24,function(){for(var i=0;i<4;i++)br(-16+i*9,0,-14+i*9,-10-i%2*4,5,H.C.eisen,.56,i,{rund:1});nase(18,0,.9,2,-.5)}]};
function kram(b){szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;MAR=STEIN[b.fassung]||STEIN.gruen;var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.24)continue;if(S.w===3&&y>1400)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+38}))continue;if(!q[5]){x+=Math.round((hs(n,S.s,61)-.5)*24);y+=Math.round((hs(n,S.s,62)-.5)*12)}(function(q,x,y){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y)}
 // Vordergrund: Blöcke und Bruch am unteren Rand. Niemand läuft so tief, darum gleich ins Bild gemalt: kostet im Kampf nichts. In der Mitte frei für den Karren
 if(S.w!==3)[110,450,1400,1690,1970].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*80);if(S.w===2&&i===4||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(280,130,140,110,function(){var r=40+hs(i,S.s,71)*14;fels(r*1.6,-r*.1,r*.8,r*.5,i+S.s,.42,MAR);mblock(-r*.5,10,r*2.4,r*1.15,i+S.s,{v:.56,keil:i%2===0,roh:i===2});if(b.fassung!=='kalt')for(var j=0;j<20;j++)for(var a=0;a<12+hs(i,j,3)*14;a++)H.punkt(-100+j*10+a*a*.02*(j&1?1:-1),2-a,FA.gras[Math.min(5,a>>2)])},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute: Marmorblöcke auf Rollen, einer mit Schleife. Höchstens 108 × 74, drei Füllstände (0 leer, 1 halb, 2 voll) ──
function schleife(x,y,h){H.kasten(x-3,y-1,6,h,H.C.rot[3]);H.kasten(x-3,y-1,2,h,H.C.rot[5]);[-1,1].forEach(function(s){br(x,y-4,x+s*14,y-11,8,H.C.rot,s<0?.72:.55,3);br(x+s*2,y-3,x+s*11,y+6,4,H.C.rot,.5,4,{zack:3})});H.klumpen(x,y-4,4,4,H.C.rot,{v:.75,rau:0})}
function haufen(f){var i;br(-48,-1,48,-2,6,H.C.holz,.42,1);br(-50,4,50,3,6,H.C.holz,.54,2);for(i=0;i<5;i++)H.klumpen(-40+i*20,-4,6,6,H.C.rinde,{v:.58,rau:.04,k:i});
 if(!f){fels(-22,-11,5,4,2,.7,MAR);fels(14,-10,4,3,3,.7,MAR);H.seil(-2,-12,30,-9,5,3,H.C.rot);H.seil(-34,-9,-14,4,4,3);return}
 mblock(-29,-9,43,24,3,{t:9,v:.74});if(f===2)mblock(17,-9,44,24,6,{t:9,v:.72});else{fels(20,-12,6,5,4,.7,MAR);H.seil(8,-10,42,-8,6,3)}
 if(f===2){mblock(-3,-36,54,21,9,{t:9,v:.78});schleife(-4,-59,23);H.kasten(9,-53,15,9,H.C.knochen[6]);H.wort(H.t('mir'),17,-56,1,H.C.rot[2])}else{schleife(-29,-34,25)}
 // Seil über die Ladung
 if(f===2)for(i=0;i<2;i++)H.seil(-40+i*52,-41,-41+i*52,-9,0,2)}
function beutebild(g,f,h){H=h||H;var B=H.zeichnung(112,88,56,76,function(){haufen(f)},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes und Licht ──
function licht(b){var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16];return k?{quellen:[{x:1898,y:290,r:300,farbe:f,kraft:k},{x:1816,y:350,r:180,farbe:f,kraft:k*.5}]}:{}}
function leben(b){szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;MAR=STEIN[b.fassung]||STEIN.gruen;var L=[],t=S.tor,V=G.AT3FANGPLATZ.lichtVon(b),Q=licht(b).quellen||[],kf={abend:.34,nacht:.9}[b.zeit]||0;if(kf)G.AT3BETRIEBPLATZ.posten(b).forEach(function(p){if(p.art==='feuer')Q.push({x:p.x,y:p.y-14,r:330,farbe:b.zeit==='abend'?[1,.3,.1]:[1,.42,.03],kraft:kf})});
 // Licht rechnet jedes Teil selbst (hell:true): Das Gerüst zählt Lampen mit weitem Schein bei schmalen Teilen mehrfach, dann leuchtet nachts das Wasser
 function lampe(c,x,y){var f=[0,1,2].map(function(i){return Q.reduce(function(a,q){var d=Math.hypot(q.x-x,q.y-y)/q.r;return a+(d>=1?0:d<.45?1-d*1.29:.42*(1-d)/.55)*q.farbe[i]*q.kraft},Math.min(1,V[i]))});if(f[0]>=1&&f[1]>=1&&f[2]>=1)return;var g=c.getContext('2d'),I=g.getImageData(0,0,c.width,c.height),D=I.data;for(var i=0;i<D.length;i++)if(i%4<3)D[i]=Math.min(255,D[i]*Math.min(1,f[i%4]));g.putImageData(I,0,0)}
 function teil(x,y,br,ho,ax,ay,n,fps,pause,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:true,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});lampe(B.c,x-ax+br/2,y-ay+ho/2);g.drawImage(B.c,0,0)}})}
 // Säge schwingt aus: nur die beiden Enden des Rahmens laufen, die Mitte steht im gemalten Bild
 [-1,1].forEach(function(s){teil(t+s*112,190,52,110,26,2,8,5,0,function(i){var w=Math.sin(i/8*TAU)*8+s*6,x;br(s*-12+w*0,6,w+s*6,6,9,H.C.holz,.62,3,{rund:1});br(w,2,w,104,8,H.C.holz,s<0?.58:.46,4,{rund:1});H.seil(-s*12,16,w-s*2,16,0,2);for(x=-12;x<=12;x++)if(s*x<=w*s+4)blatt(x,97);for(x=0;x<=Math.abs(w)+4;x++)blatt(s*x,97)},1)});
 // Wasser läuft milchig durch die Rinne
 [[1146,430,560],[1262,770,870]].forEach(function(r,k){teil(r[0],r[1],16,r[2]-r[1],8,0,6,7,0,function(i){for(var j=0;j<r[2]-r[1];j+=1){var q=((j-i*4+480)%24)/24,n=Math.floor((j-i*4+480)/24)%5;if(q<.7)H.kasten(-6+n*2.4+Math.sin(j/9)*1.5,j,q<.4?3:2,1,E.wasser[q<.2?6:q<.45?5:4])}})});
 // Saum der Plane weht
 teil(1612,376,136,38,64,66,8,6,0,function(i){plane(i,-66,-34)},1);
 return L}

G.AT3BETRIEBPLATZ.melde({id:'marble-quarry',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;MAR=STEIN[b.fassung]||STEIN.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;C=H.C;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'marble',x:905,y:1056,r:38,male:beutebild}]},
 licht:licht
});
})(typeof self!=='undefined'?self:globalThis);
