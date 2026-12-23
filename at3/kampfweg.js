// WAS DIE DATEI TUT: Malt den Weg der Überfälle durch die Kampfkarten (KF19a, KAMPFKARTEN_FAHRPLAN.md; self.AT3KAMPFWEG). Läuft nur im Hintergrundkern von kampfkarte.js und nur, wenn die Fundbeschreibung ein Feld lauf hat.
// Verlauf, Abstand und Richtung rechnet kampfkarte.js lauf(b); hier wird nur gemalt, für alle Gelände gleich, in deren Farben (weg.farbe der Karte, sonst die Wegfarben aus fangplatz.js).
//  boden(d,w,y0,b,H,o)  in einen Punktpuffer: Fluss, Seitenweg, Weg (Erde mit Fahrrillen, Pfützen und Gras in der Mitte · Pflaster mit fehlenden Steinen), Brücke oder Furt, Büschel und Steine am Rand. Was unter dem Weg liegt, schaut an Kanten und in der Mitte durch.
//                       o = {bach(x,y) > 0 im eigenen Bach der Karte: dort liegen Bohlen, farbe:[8 × 'rrggbb'], licht(x,y) → Helligkeit, setz(x,y,art) meldet 5 = Weg, 6 = Wasser}, alles freiwillig
//  ferne(g,b,H)         heller Dunst dort, wo der Weg am Horizont verschwindet
//  kram(b,H,K,D)        räumt Kleinigkeiten der Karte vom Weg und stellt die des Wegrands dazu: Hohes nur außerhalb der Kampffläche, im Feld nur Niedriges (verdeckt niemanden, sperrt nicht)
//  lebt(T,b,H)          darf ein bewegtes Teil der Karte bleiben, oder läge es über Weg, Stein oder Schild
//  male(g,o,b,H)        große Dinge mit Sperrkreis: Stein (Verlauf 4), Wegweiser (Kreuzung)
// Nie Math.random. Schilder: sprache/kampfweg-en.json. Handgriffe (klumpen, ast, brett, umriss) wie in kampfkarte/wald.js.
(function(G){'use strict';
var STEHT=[],H,Z,hs,rau,b,MOOS,NACHT=0,SN=0,TAU=Math.PI*2;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
function mal(c,f){return pack(Math.min(255,(c&255)*f)|0,Math.min(255,(c>>8&255)*f)|0,Math.min(255,(c>>16&255)*f)|0)}
function misch(a,c,t){var u=1-t;return pack((a&255)*u+(c&255)*t|0,(a>>8&255)*u+(c>>8&255)*t|0,(a>>16&255)*u+(c>>16&255)*t|0)}
var C={holz:F('24160c 3b2615 553820 6e4b2c 87603a a0774a b88f5e cfa978'),grau:F('221d18 353029 4c453b 645b4e 7d7262 968a78 aea18d c4b8a3'),stein:F('26261f 3b3a31 545247 6e6b5e 888476 a29d8d bab5a3 d0cbba'),
 eisen:F('1c1d1d 303233 484b4c 63686a 82888a a4aaab c9cecd'),leder:F('24130b 3b2012 55301b 704226 8b5733 a56f45 bd895c'),rot:F('4a0f0b 6e1812 94241a b53526 cf4e39 e27a5e'),weiss:F('8d8168 b1a68a cfc5a9 e5ddc4 f5f0de'),
 stroh:F('4c3713 6d5120 8f6f2f af8d42 caaa5b dfc67e'),knochen:F('4d4130 73644c 9a8a6c bbab8b d5c8a8 e8dec2 f5efdc'),schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),kohl:F('25401f 38592a 4f7736 6b9445 8fb35c b4cf82 d8e6ae'),
 himmel:F('3a5560 54747d 7798a0 a3bfc2 cfe0dc'),nacht:F('1b3034 25434a 32575c 427071 588a86'),moos:F('29321a 374322 47562a 596934 6b7c3f 7e8f4b 92a15a a8b36e'),wein:F('3a0a14 560f1d 741a2a 94303f')},UMRISS=hex('1b140c'),TINTE=hex('20130a');
function P(x,y,c){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function von(x,y){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;return x>=0&&y>=0&&x<Z.b&&y<Z.h?Z.d[y*Z.b+x]:0}
function hell(x,y,f){var c=von(x,y);if(c)P(x,y,mal(c,f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function kasten(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function klumpen(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.25:o.rau;oval(cx,cy,rx*1.2,ry*1.2,function(x,y,u,v){u*=1.2;v*=1.2;var q=u*u+v*v,e=1+(rau(x/(rx*.6+2)+9,y/(ry*.6+2)+9,k+40)-.5)*2*rh;if(q>e||o.unten!=null&&y>o.unten||o.oben!=null&&y<o.oben)return;q/=e;
 var l=(o.v==null?.5:o.v)-u*.22-v*.3+Math.sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=u*.5+v>0?.2:.02;P(x,y,T(r,l,x,y))})}
function ast(ax,ay,bx,by,w0,w1,r,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,bog=o.bog||0,v0=o.v==null?.5:o.v,li=-(nx*.55+ny*.83);
 for(var s=0;s<=L;s+=.7){var t=s/L,q=Math.sin(t*Math.PI)*bog,x=ax+(bx-ax)*t+nx*q,y=ay+(by-ay)*t+ny*q,m=(w0+(w1-w0)*t)/2;for(var a=-m;a<=m;a+=.7){var u=m>.6?a/m:0;P(x+nx*a,y+ny*a,T(r,v0+u*li*.3-u*u*.1+(rau(s/9,a/2+k,k)-.5)*.3,x,y))}}}
function brett(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2,v0=o.v==null?.55:o.v,z=o.zack==null?4:o.zack,x0=Math.floor(Math.min(ax,bx)-Math.abs(dy)*m)-1,x1=Math.max(ax,bx)+Math.abs(dy)*m+1,y0=Math.floor(Math.min(ay,by)-Math.abs(dx)*m)-1,y1=Math.max(ay,by)+Math.abs(dx)*m+1;
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s<0||s>L||t<-m||t>m)continue;if(s<hs(Math.floor(t/3),k,8)*z||L-s<(o.spitz?Math.abs(t):hs(Math.floor(t/3),k,9)*z))continue;
  var l=v0+(rau(s/40+5,t/2.6+20,k+11)-.5)*.34;if(o.rund)l-=(Math.abs(dx)>Math.abs(dy)?t*Math.sign(dx):-t*Math.sign(dy))/m*.24;if(m-Math.abs(t)<1.6)l+=(t*(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):-Math.sign(dy))<0?.16:-.2);P(x,y,T(r,l,x,y))}
 (o.nagel||[]).forEach(function(s){var x=ax+dx*(s<0?L+s:s),y=ay+dy*(s<0?L+s:s);kasten(x-1,y-1,3,3,C.eisen[1]);P(x-1,y-1,C.eisen[5])})}
var WORT={};
function wort(s){if(WORT[s])return WORT[s];var c=H.leinwand(s.length*9+8,20),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,s,2,1,16,'#000','left');var w=Math.ceil(g.measureText(s).width),d=g.getImageData(0,0,c.width,20).data,p=[];for(var y=0;y<20;y++)for(var x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>110)p.push(x-2,y-3);return WORT[s]={b:w,p:p}}
function text(s,cx,y,g,c,steig){s=H.t(s);var w=wort(s),x0=Math.round(cx-w.b*g/2);for(var i=0;i<w.p.length;i+=2)kasten(x0+w.p[i]*g,Math.round(y+w.p[i+1]*g+(w.p[i]*g-w.b*g/2)*(steig||0)),g,g,c)}
function umriss(n,f){var d=Z.d,w=Z.b,h=Z.h;for(var i=0;i<n;i++){var L=[];for(var y=1;y<h-1;y++)for(var p=y*w+1,e=p+w-2;p<e;p++)if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!i||hs((p%w)>>2,y>>2,3)<.7))L.push(p);for(var j=0;j<L.length;j++)d[L[j]]=f||UMRISS}}
function hauben(m){var d=Z.d,w=Z.b;for(var x=0;x<w;x++){var fr=9;for(var y=0;y<Z.h;y++){var p=y*w+x;if(!d[p]){fr++;continue}if(fr>5){var t=Math.round((rau((x+Z.x)/9+9,y/30,61)-.18)*m);for(var j=0;j<t&&y+j<Z.h&&d[p+j*w];j++)d[p+j*w]=C.schnee[j<2?5:j>t-3?2:4]}fr=0}}}
// Nachts wie in den Karten ins Blaue ziehen und dunkler (KF20), sonst leuchten die Bretter neben allem anderen
function mond(d){var w=b.biom===5&&b.f!==2?.12:.55;for(var i=0;i<d.length;i++){var c=d[i];if(c>>>24<255)continue;var r=c&255,g=c>>8&255,l=c>>16&255,y=(r*.35+g*.5+l*.15)*w,u=1-w;d[i]=pack(Math.min(255,(r*u+y*.72)*.9)|0,Math.min(255,(g*u+y*1.02)*.9)|0,Math.min(255,(l*u+y*1.3)*.9)|0)}}      // der erste Wald hat eine grünbraune Nacht, alle anderen eine blaue
function stueck(g,x0,y0,w,h,f,u){var alt=Z;Z={x:x0,y:y0,b:w,h:h,d:new Uint32Array(w*h)};f();if(SN)hauben(6);if(NACHT)mond(Z.d);if(u!==0)umriss(u||2);var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),w,h),0,0);Z=alt;g.drawImage(c,x0,y0)}
function schaedel(x,y,s){klumpen(x,y-s,s,s*.86,C.knochen,{v:.7,rau:.06,korn:.1});kasten(x-s*.5,y-s*.62,s*1.05,s*.62,C.knochen[4]);kasten(x-s*.55,y-s*.98,s*.42,s*.42,UMRISS);kasten(x+s*.18,y-s*.98,s*.42,s*.42,UMRISS);P(x,y-s*.46,UMRISS)}
function an(b1,H1){b=b1;H=H1;hs=H.hs;rau=H.rau;NACHT=b.zeit==='nacht';SN=b.schnee?1:0;MOOS=SN||GRUEN.indexOf(b.biom)<0?C.stein:C.moos}

// ── Farben: zwei Wegtöne des Geländes → acht Helligkeiten; Pflaster ist grauer Stein mit einem Hauch davon ──
var GRUEN=[4,5,6,7,13,14,15,16,17],TROCKEN=[2,3,14];
function farben(o){var w=G.AT3FANGPLATZ.wegfarben(b),e;if(o.farbe)e=o.farbe.map(hex);else{var h=hex(w.weg[0].slice(1)),d=hex(w.weg[1].slice(1));e=[mal(d,.46),mal(d,.64),mal(d,.82),d,h,mal(h,1.1),mal(h,1.22),mal(h,1.34)]}
 var a=w.w.map(function(s){return hex(s.slice(1))});return{erde:e,stein:C.stein.map(function(c,i){return misch(c,e[i],.24)}),wasser:[mal(a[0],.58),mal(a[0],.78),a[0],a[1],mal(a[1],1.22),mal(a[1],1.55)]}}

// ── Der Boden ──
var RA=16;
function boden(d,w,y0,b1,H1,o){an(b1,H1);o=o||{};var W=H.lauf,h=d.length/w,f=farben(o),B=W.bahnen.concat(W.fluss?[W.fluss]:[]),nB=W.bahnen.length,GB=Math.ceil(w/RA)+2,GH=Math.ceil(h/RA)+2,N=[],i,j,k,x,y,s0=b.seed%977;
 // je Bahn ein grobes Netz: u = Querlage (−1 bis 1 auf dem Weg), s = Schritt entlang; dazwischen gerade verbunden
 B.forEach(function(_,k){var U=new Float32Array(GB*GH),S=new Float32Array(GB*GH);for(j=0;j<GH;j++)for(i=0;i<GB;i++){var q=W.auf(B[k],i*RA,j*RA+y0);U[j*GB+i]=q.seite*q.d/B[k].halb;S[j*GB+i]=q.s}N.push([U,S])});
 var gruen=GRUEN.indexOf(b.biom)>=0&&!SN,nassW=TROCKEN.indexOf(b.biom)<0,pfl=W.belag===2,HW=NACHT?C.nacht:C.himmel,feucht=hs(b.seed,7,3)*.16,li=o.licht,setz=o.setz;Z={x:0,y:y0,b:w,h:h,d:d};
 if(y0<100)dunst(d,w,y0,W);
 function lies(k,x,y,m){var cx=x/RA|0,cy=(y-y0)/RA|0,u=x/RA-cx,v=(y-y0)/RA-cy,a=cy*GB+cx,M=N[k][m];return(M[a]*(1-u)+M[a+1]*u)*(1-v)+(M[a+GB]*(1-u)+M[a+GB+1]*u)*v}
 function grasmitte(s,x,y){return gruen&&!pfl&&rau(s/74+3,s0,31)*.55+rau(x/11,y/8,32)*.45>.5}
 // ein Punkt eines Wegs: Farbe oder 0 (Boden der Karte bleibt)
 function weg(x,y,u,s,hb,n1,n2,ki){var a=Math.abs(u),e=1+(n1-.5)*.36+(n2-.5)*.2,c,v,k=u<0?1:2;
  if(pfl){var t=u*hb,ze=Math.floor((s+(rau(t/40+9,s/90,33)-.5)*9)/20),q=t+(ze&1)*13+hs(ze,ki,34)*7+400,sp=Math.floor(q/27),fx=q-sp*27,fy=(s+(rau(t/40+9,s/90,33)-.5)*9)-ze*20,z=hs(sp,ze,35+ki),mu=Math.abs((sp+.5)*27-400-(ze&1)*13-hs(ze,ki,34)*7)/hb;
   if(mu<1.04+(z-.5)*.3&&hs(sp,ze,36)>.05+(mu>.86?.16:0)){if(fx<2||fy<2)return gruen&&n2>.5?C.moos[1+(n1*2|0)]:f.erde[1];v=.55+(z-.5)*.26+(fx<5||fy<5?.12:fx>24||fy>17?-.13:0)+(rau(x/6,y/5,37)-.5)*.18-(Math.abs(a-.46)<.1?.07:0)-(a>.9?.05:0);return T(f.stein,v,x,y)}e=1.03+(n1-.5)*.2}
  if(a>e)return a<e+.1?1:0;
  var r=Math.abs(a-.46-(rau(s/64+7,k+s0,38)-.5)*.13),l=(rau(x/8,y/5.5,39)-rau((x+2.5)/8,(y+2.5)/5.5,39))*.34,tief=rau(s/80+4,k+s0,40)-.1+feucht;
  if(!pfl&&a<.19+(rau(s/42+5,k,41)-.5)*.16&&grasmitte(s,x,y))return 2;
  if(!pfl&&nassW&&tief>.71&&r<(tief-.66)*.9*(.8+n2*.5)){if(SN)return T(C.schnee,.3+(n1-.5)*.4,x,y);if(r>(tief-.69)*.9*(.7+n2*.5))return f.erde[u*(a-.46)<0&&n2>.4?0:1];return T(HW,.34+(n1-.5)*.7+(rau(x/24,y/3.4,48)>.7?.24:0),x,y)}
  v=.54+l+(n1-.5)*.24+(n2-.5)*.12-(a>e-.13?.12:0)-(pfl?.12:0);var rt=(a-.46-(rau(s/64+7,k+s0,38)-.5)*.13)*(u<0?-1:1);if(r<.085)v-=.3*(1-r/.14)+(Math.floor(s/6)%2?.04:0);else if(r<.135)v+=rt>0?.15:-.03;if(a<.3)v+=.05;
  if(n2>.8&&n1>.55)v+=.1;return T(f.erde,v,x,y)}
 var U=[],S=[];
 for(y=y0;y<y0+h;y++){var cy=(y-y0)/RA|0;for(x=0;x<w;x++){var o1=(y-y0)*w+x;if(x%RA===0){var i0=cy*GB+x/RA,da=false;for(k=0;k<B.length;k++){U[k]=N[k][0];var M=U[k],m=Math.min(Math.abs(M[i0]),Math.abs(M[i0+1]),Math.abs(M[i0+GB]),Math.abs(M[i0+GB+1])),g=M[i0]*M[i0+GB+1]<0||M[i0+1]*M[i0+GB]<0;S[k]=m<1.7||g&&m<4;if(S[k])da=true}if(!da){x+=RA-1;continue}}
  var n1=rau(x/36,y/25,s0+11),n2=rau(x/9,y/7,s0+12),c=0,art=0,uf=9,sf=0,alt=d[o1];if(y<188+n2*9)continue;
  if(W.fluss&&S[nB]){uf=lies(nB,x,y,0);sf=lies(nB,x,y,1);var af=Math.abs(uf)-(n1-.5)*.34-(n2-.5)*.08;
   if(af<1){var t1=1-af;c=T(f.wasser,.5-Math.min(.3,t1*.55)+(n1-.5)*.14+(Math.sin(uf*13+rau(sf/46,uf*2+9,43)*9+sf*.012)>.85&&rau(sf/22,uf*4+30,49)>.54?.26:0)+(t1<.06?.4:0),x,y);if(SN&&t1<.3+n2*.2)c=T(C.schnee,.35+n1*.4-t1*.6,x,y);art=6}
   else if(af<1.2){c=T(f.erde,(af<1.05?.12:.3)+(n2-.5)*.24,x,y);art=5}}
  for(k=nB-1;k>=0;k--){if(!S[k])continue;var u=lies(k,x,y,0),s=lies(k,x,y,1),au=Math.abs(u),q=0;if(au>1.45)continue;
   if(k===0&&uf<9&&Math.abs(uf)<1.42){
    if(W.q===2){var bo=Math.floor(s/12),br=hs(bo,3,44);if(au<.84+hs(bo,u<0?1:2,45)*.09){
      if(au>.72&&au<.84){q=pfl?T(f.stein,.72-(Math.floor(s/34)!==Math.floor((s+2)/34)?.4:0)+(n2-.5)*.16-(u>0?.08:0)-(au>.81?.2:0),x,y):T(C.holz,.66+(n2-.5)*.2-(au>.81||s%64<2?.3:0),x,y)}
      else if(pfl){q=weg(x,y,Math.min(.8,au)*(u<0?-1:1),s,B[0].halb,n1,n2,0);if(q<3)q=f.stein[3]}
      else if(br<.07&&au<.7&&Math.abs(uf)<.9)q=s%12<3?C.holz[1]:mal(c||alt,.62);
      else{var fu=s-bo*12;q=fu<1.6?C.holz[0]:T(C.holz,.46+(br-.5)*.34+(rau(u*9+9,bo*3,46)-.5)*.34+(fu<3.4?.12:fu>10?-.12:0)-(Math.abs(au-.46)<.1?.06:0),x,y)}if(au>.68&&au<.72)q=mal(q,.6);c=q;art=5;continue}
     if(u>0&&au<1.22&&c){c=mal(c,.62);continue}if(Math.abs(uf)<1.05)continue}
    else if(Math.abs(uf)<1.02&&art===6){if(au<1.05+(n1-.5)*.3){c=misch(T(f.erde,.5+(n1-.5)*.3+(n2-.5)*.24,x,y),c,.5);if(Math.sin(sf*.16+n1*7+u*3)>.9)c=misch(c,hex('ffffff'),.34)}continue}}
   if(o.bach&&au<1.02+hs(Math.floor(s/12),u<0?1:2,45)*.08&&o.bach(x,y)>-16){var f1=s-Math.floor(s/12)*12;q=f1<1.6?C.holz[0]:T(C.holz,.46+(hs(Math.floor(s/12),3,44)-.5)*.34+(rau(u*9+9,Math.floor(s/12)*3,46)-.5)*.34+(f1<3.4?.12:f1>10?-.12:0),x,y);if(au>.98)q=mal(q,.7);c=q;art=5;continue}
   q=weg(x,y,u,s,B[k].halb,n1,n2,k);if(!q)continue;
   if(q===1){if(!c)c=mal(alt,.8);continue}
   if(q===2){c=misch(c||alt,f.erde[3],n2>.62?.34:.08);art=5;continue}
   if(SN){var z1=n1*.62+n2*.2+rau(x/88,y/50,47)*.4,ri=Math.abs(au-.46);if(z1>.6&&ri>.12||z1>.82)q=T(C.schnee,.62+(n2-.5)*.3-(z1<.63?.2:0),x,y)}
   c=q;art=5}
  if(c){if(li&&c!==alt){var hf=li(x,y);if(hf!==1)c=mal(c,hf)}d[o1]=c;if(art&&setz)setz(x,y,art)}}}
 // Entlang des Wegs: Büschel greifen in den Weg, Steine am Rand, Hufe und Schuhe zwischen den Rillen
 W.bahnen.forEach(function(o,ki){var z=H.zufall(1900+ki),Q=o.P,n=1;for(var s=0;s<o.laenge;s+=5){while(n<Q.length-1&&Q[n][2]<s)n++;var p=Q[n-1],e=Q[n],l=e[2]-p[2]||1,t=(s-p[2])/l,x=p[0]+(e[0]-p[0])*t,y=p[1]+(e[1]-p[1])*t,rx=(e[0]-p[0])/l,ry=(e[1]-p[1])/l;if(y<200||x<-20||x>w+20)continue;var fe=W.fern(y),hb=o.halb*fe;
   function ort(u){return[x-ry*u*hb,y+rx*u*hb/1.1]}
   function wasser(q){return W.fluss&&W.nass(q[0],q[1])>-14}
   for(var se=-1;se<2;se+=2){var a=z(),q=ort(se*(.93+z()*.22)),A=ort(se*1.38);if(wasser(q)||ki&&W.rand0(q[0],q[1])<4||!ki&&nB>1&&W.auf(W.bahnen[1],q[0],q[1]).d<W.bahnen[1].halb)continue;
    if(gruen&&a<.62){var c=von(A[0],A[1]);if(!c)continue;for(var i=0;i<4+a*6;i++){var bl=(4+z()*8)*fe,ne=(z()-.5)*.9-se*ry*.3;for(var j=0;j<bl;j++)P(q[0]+(i-3)*1.8+ne*j,q[1]-j,mal(c,.62+j/bl*.72+(i&1)*.1));hell(q[0]+(i-3)*1.8+1,q[1]+1,.72)}}
    else if(a>.86){var r=(2+z()*(a>.965?8:3.4))*fe;hell(q[0]+r,q[1]+r*.6,.7);oval(q[0]+r*.4,q[1]+r*.5,r*1.2,r*.8,function(x,y){hell(x,y,.72)});klumpen(q[0],q[1],r*1.25,r*.9,f.stein,{k:s|0,v:.62})}}
   // Hufpaare im Gleichschritt, je eine Reihe links und rechts der Mitte
   if(!pfl&&fe>.6&&s%30===0)for(se=-1;se<2;se+=2){q=ort(se*.27+(z()-.5)*.08);if(wasser(q))continue;var hx=q[0]+(se>0?13*rx:0),hy=q[1]+(se>0?13*ry:0);[-1.7,1.7].forEach(function(m){oval(hx+m*-ry*1.3,hy+m*rx*1.2,3.1,2.1,function(x,y,u,v){hell(x,y,v<0?.68:.8)})});hell(hx,hy+3,1.14)}
   if(s%25===0&&z()<.5){q=ort((z()-.5)*1.5);if(!wasser(q)){r=1+z()*2;klumpen(q[0],q[1],r*1.2,r,f.stein,{k:s|0,v:.62});hell(q[0]+r,q[1]+r,.7)}}}});
 // Ufersteine; an der Furt Trittsteine quer durch den Weg, an der Brücke die Köpfe der Balken
 if(W.fluss){var z=H.zufall(1950);W.fluss.P.forEach(function(p){if(p[1]<215)return;for(var se=-1;se<2;se+=2)if(z()<.7){var hb=W.fluss.halb*W.fern(p[1]),x=p[0]+se*hb*(1+z()*.16),y=p[1]+(z()-.5)*30,r=(3+z()*7)*W.fern(p[1]);if(W.rand(x,y)<8)continue;oval(x+2,y+r*.6,r*1.4,r*.8,function(x,y){hell(x,y,.7)});klumpen(x,y,r*1.3,r*.95,f.stein,{k:x|0,v:.56})}});
  if(W.q===3)for(i=0;i<9;i++){x=W.quer[0]+(i-4)*21;y=W.hoch(x)-52+(i&1)*7;oval(x,y+3,13,6,function(a,b){hell(a,b,.7)});klumpen(x,y,10+z()*3,5.5,f.stein,{k:i,v:.68,rau:.12})}}
 Z=null}

// ── Horizont: dort, wo der Weg verschwindet, wird der Dunst heller ──
function dunst(d,w,y0,W){var c=b.zeit==='abend'?hex('ffd696'):NACHT?hex('8fa6c8'):hex('eef4d4');W.ausgang.forEach(function(e){for(var y=Math.max(50,y0);y<190;y++)for(var x=Math.max(0,e-150|0);x<Math.min(w,e+150);x++){var q=1-Math.hypot((x-e)/118,(y-158)/(y<158?108:30))+(rau(x/26,y/30,50)-.5)*.3;if(q>0){var o=(y-y0)*w+x;d[o]=misch(d[o],c,Math.min(.44,Math.max(0,Math.floor(q*.9*8+(hs(x>>1,y>>1,51)-.5)))/8))}}})}
function ferne(g,b1,H1){an(b1,H1);H.lauf.ausgang.forEach(function(x){var ab=b.zeit==='abend',c=ab?'255,214,150':NACHT?'190,205,235':'246,250,224';g.save();g.translate(x,176);g.scale(1,1.25);var v=g.createRadialGradient(0,0,6,0,0,128);v.addColorStop(0,'rgba('+c+',.3)');v.addColorStop(.5,'rgba('+c+',.12)');v.addColorStop(1,'rgba('+c+',0)');g.fillStyle=v;g.fillRect(-130,-130,260,160);g.restore()})}

// ── Dinge am Wegrand: [links, oben, Breite, Höhe, malen(k), halbe Schattenbreite] ──
function pfosten(x,y,h,w,k){brett(x,y,x+(k?1:0),y-h,w||8,C.holz,{k:k|0,v:.5,rund:1})}
function rad(cx,cy,r,ry,luecke){for(var a=0;a<TAU;a+=.012){if(luecke&&a>luecke[0]&&a<luecke[1])continue;for(var q=.84;q<=1;q+=.03)P(cx+Math.cos(a)*r*q,cy+Math.sin(a)*ry*q,T(q>.95?C.eisen:C.holz,.55-Math.cos(a)*.15-Math.sin(a)*.25,cx+a*9,cy))}
 for(var i=0;i<8;i++){a=i/8*TAU+.2;if(luecke&&a>luecke[0]-.1&&a<luecke[1]+.1){ast(cx,cy,cx+Math.cos(a)*r*.45,cy+Math.sin(a)*ry*.45,3,1.5,C.holz,{v:.6});continue}ast(cx,cy,cx+Math.cos(a)*r*.86,cy+Math.sin(a)*ry*.86,3.4,2.8,C.holz,{v:.62,k:i})}klumpen(cx,cy,r*.17,ry*.19,C.holz,{v:.7,rau:.04});P(cx,cy,UMRISS)}
function sack(x,y,k){klumpen(x,y-9,13,11,C.weiss,{v:.42,rau:.12,k:k,unten:y});kasten(x-3,y-22,6,5,C.weiss[1]);kasten(x-3,y-19,6,2,C.leder[2])}
var KRAM={
 meilenstein:[-44,-70,90,84,function(){for(var y=-62;y<5;y++)for(var x=-36;x<=36;x++){if(y<-44&&Math.pow(x/36,2)+Math.pow((y+44)/19,2)>1||hs(x>>2,y>>2,9)<.5&&Math.abs(x)>34)continue;P(x,y,rau(x/11+9,y/8+9,6)>.72?T(MOOS,.55,x,y):T(C.stein,.66-x/150+(rau(x/5,y/4,3)-.5)*.26-(x>32?.25:0),x,y))}text('weg_meile1',0,-50,1,C.stein[0]);text('weg_meile2',0,-37,1,C.stein[0]);text('weg_meile3',0,-20,1,C.rot[1])},40],
 rad:[-52,-42,108,58,function(){klumpen(26,-6,19,13,C.stein,{v:.55,k:4});rad(-6,-14,33,23,[.2,1.15]);ast(30,8,46,2,3,2,C.holz,{v:.6});ast(-44,8,-30,11,3,2,C.holz,{v:.55});ast(16,10,24,6,5,4,C.holz,{v:.5,bog:3})},42],
 ladung:[-78,-52,160,72,function(){brett(-60,-2,-18,-6,22,C.holz,{v:.48,k:2});brett(-60,-14,-20,-18,6,C.holz,{v:.7,k:3});brett(-66,8,-34,14,6,C.holz,{v:.6,k:4});brett(-14,-28,-4,-2,6,C.holz,{v:.56,k:5});sack(14,4,1);sack(38,8,2);
   for(var i=0;i<70;i++){var a=hs(i,1,5)*TAU,q=Math.sqrt(hs(i,2,5));P(50+Math.cos(a)*q*20,10+Math.sin(a)*q*5,C.stroh[3+(i%3)])}[[-28,8,8],[-8,12,7],[64,-2,8],[-46,-22,7]].forEach(function(p,i){klumpen(p[0],p[1]-4,p[2],p[2]*.86,C.kohl,{v:.6,rau:.18,k:i,korn:.4});ast(p[0]-2,p[1]-8,p[0]+3,p[1],1.2,1,C.kohl,{v:.95,bog:2})})},66],
 fass:[-52,-40,116,56,function(){oval(24,6,34,6,function(x,y,u,v,q){if(q<.7+rau(x/6,y/4,8)*.3)P(x,y,C.wein[1+(hs(x>>2,y>>1,3)*2|0)])});for(var x=-38;x<=12;x++){var m=16+Math.sin((x+38)/50*Math.PI)*4;for(var y=-m;y<=m;y++){var u=y/m;P(x,y-13,Math.abs(x+30)<2||Math.abs(x-4)<2||Math.abs(x+13)<2?T(C.eisen,.6-u*.4,x,y):T(C.holz,.58-u*.36-(Math.abs(rau(1,u*6+9,4)-.5)<.05?.25:0)+(rau(x/9+9,y/2+20,5)-.5)*.2,x,y))}}oval(12,-13,6,15,function(x,y,u,v,q){P(x,y,q>.7?C.holz[2]:C.holz[4+((y&3)?0:1)])});
   [[-20,-18,-34,-36],[-6,-22,-14,-40]].forEach(function(p){ast(p[0],p[1],p[2],p[3],2.2,2,C.holz,{v:.75});kasten(p[2]-3,p[3],5,5,C.weiss[3])});for(y=-6;y<5;y++)P(13,y,C.wein[3])},44],
 kaefig:[-40,-46,92,60,function(){for(var i=0;i<9;i++)ast(-26+i*6.4,2,-26+i*6.4,-32,2,2,C.stroh,{v:.55+(i&1)*.12});[-32,-16,1].forEach(function(y){ast(-28,y,27,y,3.4,3.4,C.stroh,{v:.66})});ast(27,1,43,-8,2.6,2.6,C.stroh,{v:.6});ast(27,-30,43,-37,2.6,2.6,C.stroh,{v:.7});ast(43,-8,43,-37,2.6,2.6,C.stroh,{v:.6});ast(35,-5,35,-33,2,2,C.stroh,{v:.5});for(i=0;i<9;i++){var x=-30+hs(i,1,7)*74,y=-2+hs(i,2,7)*12;ast(x,y,x+6,y-2,2.4,1,C.weiss,{v:.8,bog:1.5})}},32],
 joch:[-52,-26,106,42,function(){ast(-42,0,40,-6,9,9,C.holz,{v:.52,bog:7});[-22,18].forEach(function(x){for(var a=0;a<Math.PI;a+=.03)kasten(x+Math.cos(a)*11,Math.sin(a)*11-6,3,3,C.holz[a<1.5?5:3])});ast(-2,-6,10,8,3,2,C.stroh,{v:.5,bog:5});klumpen(-2,-5,4,4,C.eisen,{v:.6,rau:0});ast(40,-9,46,-14,3,1,C.holz,{v:.8});ast(41,-4,48,-2,2,1,C.holz,{v:.8})},44],
 stock:[-26,-70,58,84,function(){ast(-10,6,4,-60,4,3,C.holz,{v:.6});klumpen(12,-54,13,10,C.rot,{v:.5,rau:.14});ast(4,-60,12,-62,3,3,C.rot,{v:.7});for(var i=0;i<9;i++)P(5+(i*5)%15,-58+(i*7)%10,C.weiss[3]);klumpen(8,4,13,4,C.leder,{v:.55});klumpen(8,0,7,6,C.leder,{v:.62,unten:3});kasten(2,1,13,2,C.leder[1])},22],
 gesucht:[-42,-74,86,88,function(){pfosten(0,6,60,8,2);for(var y=-68;y<-22;y++)for(var x=-37;x<39;x++){if(y>-24-hs(x>>2,2,3)*3||x>37-hs(y>>1,1,3)*3)continue;P(x,y+(x>>4),C.weiss[x<-35||y<-66?4:hs(x>>2,y>>2,4)<.12?2:3])}text('weg_gesucht1',0,-66,1,C.rot[1]);text('weg_gesucht2',0,-53,1,TINTE);text('weg_gesucht3',0,-39,1,TINTE);kasten(-1,-69,3,3,C.eisen[1])},14],
 speichengrab:[-46,-62,94,78,function(){klumpen(0,4,34,9,G.AT3KAMPFWEG.erde||C.leder,{v:.6,k:3});ast(0,4,0,-52,5,4,C.holz,{v:.6});brett(-37,-38,37,-40,18,C.holz,{k:8,v:.68,nagel:[4,-4]});text('weg_grab1',0,-46,1,TINTE,-.03);ast(-20,-54,20,-20,2.4,2.4,C.holz,{v:.5});brett(-37,-38,37,-40,18,C.holz,{k:8,v:.68,nagel:[4,-4]});text('weg_grab1',0,-46,1,TINTE,-.03);for(var i=0;i<5;i++)klumpen(-22+i*11,8,4,3,C.stein,{k:i,v:.64})},34],
 hufeisen:[-22,-14,46,28,function(){for(var a=.6;a<5.7;a+=.05)kasten(Math.cos(a)*11,Math.sin(a)*7,4,3,C.eisen[a<3?4:2]);[1,2.2,4,5.1].forEach(function(a){P(Math.cos(a)*11+1,Math.sin(a)*7+1,UMRISS)});ast(14,4,18,-2,1.6,1,C.eisen,{v:.7})},14],
 seil:[-40,-14,82,30,function(){for(var j=0;j<2;j++)for(var a=0;a<TAU;a+=.05)kasten(-14+Math.cos(a)*15,-j*3+Math.sin(a)*6,2,3,C.stroh[(Math.floor(a*9)&1)+2]);ast(0,3,34,6,3,2,C.stroh,{v:.6,bog:-6});for(j=0;j<4;j++)ast(33,6,38,2+j*3,1,1,C.stroh,{v:.7})},30]};
// Hohes: nur außerhalb der Kampffläche (dort steht niemand dahinter)
var HOCH={
 zoll:[-92,-156,186,172,function(){pfosten(-50,6,112,10,3);pfosten(48,8,116,10,4);brett(-80,-122,80,-124,34,C.holz,{k:21,v:.66,nagel:[7,-7]});brett(-82,-86,80,-84,36,C.holz,{k:22,v:.62,nagel:[7,-7]});text('weg_zoll1',0,-133,2,TINTE);text('weg_zoll2',0,-96,2,C.rot[1]);
   brett(-18,-14,20,-14,24,C.holz,{k:9,v:.5,zack:0});brett(-20,-28,22,-28,7,C.holz,{k:10,v:.74,zack:0});kasten(-8,-29,18,3,UMRISS);kasten(-20,-20,42,2,C.eisen[3]);[[-34,4],[-28,7],[30,6],[-38,8]].forEach(function(p){kasten(p[0],p[1],4,2,C.stroh[4]);P(p[0],p[1],C.stroh[5])});schaedel(36,-136,9)},74],
 weiser:[-96,-172,194,188,function(){pfosten(0,8,150,11,5);var s=G.AT3KAMPFWEG.nach||1;brett(-s*36,-122,s*80,-132,30,C.holz,{k:31,v:.7,spitz:1,zack:2,nagel:[24]});text('weg_weiser1',s*16,-137,1,TINTE,-s*.086);brett(s*30,-88,-s*80,-82,30,C.holz,{k:32,v:.56,spitz:1,zack:2,nagel:[20]});text('weg_weiser2',-s*22,-95,1,C.rot[1],-s*.05);
   klumpen(0,6,16,7,C.stein,{k:3});klumpen(-13,9,7,4,C.stein,{k:4});ast(-s*50,-70,-s*46,-46,1.6,1.4,C.stroh,{v:.6});klumpen(-s*46,-40,6,6,C.eisen,{v:.6,rau:.05})},30],
 bildstock:[-60,-138,122,154,function(){klumpen(0,4,36,10,C.stein,{v:.5,k:2});brett(0,4,0,-66,24,C.grau,{k:3,v:.52,rund:1,zack:0});kasten(-27,-112,54,48,C.holz[2]);kasten(-24,-109,48,42,UMRISS);for(var i=0;i<9;i++)brett(-38+i*8.6,-128+Math.abs(i-4)*3.6,-36+i*8.6,-108+Math.abs(i-4)*3+hs(i,1,4)*5,9,C.holz,{k:i+3,v:.44+hs(i,2,4)*.2,zack:5});
   klumpen(0,-92,7,7,C.stein,{v:.7,rau:.05});brett(0,-86,0,-69,14,C.stein,{v:.6,zack:0});ast(-7,-84,-15,-96,3,2,C.stein,{v:.6});ast(7,-84,15,-96,3,2,C.stein,{v:.6});[-18,-12,14,19].forEach(function(x,i){kasten(x,-74+(i&1)*2,3,7,C.weiss[3]);if(i!==1){kasten(x,-79+(i&1)*2,3,4,C.stroh[5]);P(x+1,-80+(i&1)*2,C.rot[5])}});
   brett(-40,-50,40,-52,21,C.holz,{k:9,v:.68,nagel:[4,-4]});text('weg_bild1',0,-58,1,TINTE,-.025);kasten(-13,-8,26,6,C.leder[4]);kasten(-15,-10,30,3,C.leder[6]);kasten(-4,-12,3,2,C.stroh[5])},36],
 bruecke:[-84,-128,170,144,function(){pfosten(-44,6,86,9,6);pfosten(44,6,88,9,7);brett(-74,-98,74,-96,26,C.holz,{k:41,v:.68,nagel:[6,-6]});brett(-66,-68,68,-70,24,C.holz,{k:42,v:.6,nagel:[6,-6]});text(b.lauf.q===2?'weg_troll1':'weg_furt1',0,-103,1,TINTE);text(b.lauf.q===2?'weg_troll2':'weg_furt2',0,-74,1,C.rot[1]);
   if(b.lauf.q===2){klumpen(-14,0,16,10,C.leder,{v:.5,rau:.04,unten:4});kasten(-30,3,34,3,C.leder[1]);klumpen(24,2,9,5,C.knochen,{v:.6})}else{for(var i=0;i<6;i++)kasten(-48,-10-i*9,8,2,C.weiss[3]);klumpen(18,2,14,5,C.leder,{v:.58});klumpen(18,-3,8,6,C.leder,{v:.62,unten:1})}},50]};

function kram(b1,H1,K,D){an(b1,H1);var W=H.lauf,z=H.zufall(1970),L=[],START=[[990,808],[850,768],[770,808],[690,848],[1280,798],[1350,728],[1350,868]];G.AT3KAMPFWEG.erde=farben({}).erde;
 // Kleinigkeiten der Karte, die auf dem Weg, im Fluss oder vor dem großen Stein liegen, fallen weg
 K=K.filter(function(k){return W.rand(k.x,k.y)>26&&W.nass(k.x,k.y)<-16&&W.rand(k.x-34,k.y)>4&&W.rand(k.x+34,k.y)>4&&!W.dinge.some(function(d){return Math.abs(d.x-k.x)<d.r+84&&Math.abs(d.y-k.y)<80})});
 function hoehe(o){return(o.mh||300)*.62}
 function frei(x,y,r,h){if(x<r+6||x>2074-r||y<330||y>1275||W.nass(x,y)>-r*.5-12||H.nass(x,y)>-20||W.rand(x,y)<Math.min(22,r*.6)||W.rand(x-r*.8,y)<3||W.rand(x+r*.8,y)<3||h>40&&W.rand(x,y-h*.8)<-30||H.meide&&H.meide.some(function(p){return Math.hypot((p.x-x)/(p.rx*1.3+r),(p.y-y)/(p.ry*1.4+26))<1}))return false;
  if(D.some(function(d){if(d.o.lauf&&Math.abs(d.x-x)<d.o.r+r+20&&y>d.y-150&&y<d.y+h+20)return true;var br=d.o.r?Math.max(d.o.r,46):30;return Math.hypot(d.x-x,(d.y-y)*1.3)<br+r*.8||d.y>y&&d.y-y<hoehe(d.o)&&Math.abs(d.x-x)<r*.7+(d.o.mb||200)*.3}))return false;return!L.some(function(p){return Math.hypot(p.x-x,(p.y-y)*1.4)<p.r+r+60})}
 function platz(n,p){var A=HOCH[n];if(!p||W.nass(p.x,p.y)>-60||H.nass(p.x,p.y)>-30)return;L.push({x:p.x,y:p.y,r:A[2]/2,n:n,k:1,A:A,nach:p.x>1040?1:-1})}
 function hin(n,L0,x0,x1,seite){var A=L0[n],r=A[2]/2,h=-A[1];for(var t=0;t<90;t++){var s=z()*W.laenge,p=W.punkt(s);if(p.x<x0||p.x>x1)continue;var se=seite||(z()<.6?-1:1),q=(p.halb+8+z()*30+t*.5+(se<0?A[1]+A[3]:h*.72)),x=Math.round(p.x-p.ry*se*(q+r*.5)),y=Math.round(p.y+Math.max(.3,Math.abs(p.rx))*se*q);
   if(L0===HOCH&&!(x<206||x>1874||y<384)||L0===KRAM&&h>56&&y>700&&y<930&&x>620&&x<1460)continue;if(!frei(x,y,r,h))continue;var o={x:x,y:y,r:r,n:n,k:z()*99|0,A:A,nach:p.x>1040?-1:1};L.push(o);return o}}
 // Fest: Meilenstein, Zoll und Wegweiser (wo Platz ist), dazu sieben von zehn aus der Reihe; Brücke und Furt haben ihr eigenes Schild
 if(W.q>1){var A=HOCH.bruecke;for(var i=0;i<60;i++){var s0=i&1?1:-1,x=Math.round(W.quer[0]+s0*(170+i*3)),y=Math.round(W.hoch(x)-104-(i>>2)*3);if(y>384&&(x>206&&x<1874))y=y<735&&W.rand(x,y)>8?y:0;if(y&&frei(x,y,60,110)&&!START.some(function(p){return y>p[1]-20&&y<p[1]+110&&Math.abs(p[0]-x)<70})){L.push({x:x,y:y,r:76,n:'bruecke',k:1,A:A,nach:1});break}}}
 var links=z()<.5?1:0;platz('zoll',W.plaetze[links]);platz('weiser',W.plaetze[1-links]);hin('bildstock',HOCH,0,2080);
 hin('meilenstein',KRAM,320,1760,-1)||hin('meilenstein',KRAM,60,2020);
 ['rad','ladung','fass','kaefig','joch','stock','gesucht','speichengrab','hufeisen','seil'].map(function(n){return[z(),n]}).sort(function(p,q){return p[0]-q[0]}).slice(0,7).forEach(function(e){hin(e[1],KRAM,60,2020)});
 // Was der Karte gehört, weicht den Dingen am Weg
 K=K.filter(function(k){return!L.some(function(o){return Math.abs(o.x-k.x)<o.r+34&&k.y>o.y+o.A[1]-24&&k.y<o.y+44})}).slice(0,60-L.length);
 STEHT=L;return K.concat(L.map(function(o){return{x:o.x,y:o.y,weg:o.n,male:function(g){an(b1,H1);G.AT3KAMPFWEG.nach=o.nach;H.ellipse(g,o.A[5]*.24,4,o.A[5],Math.max(4,o.A[5]*.22),'rgba(14,10,18,.34)');stueck(g,o.A[0]-4,o.A[1]-4,o.A[2]+8,o.A[3]+8,function(){o.A[4](o.k)},/hufeisen|seil/.test(o.n)?1:2)}}}))}

// Bewegtes der Karte liegt über dem fertigen Bild: Was den Weg, den großen Stein oder ein Schild am Weg träfe, bleibt weg (Fallendes vor den Figuren darf)
function lebt(T,b1,H1){var W=H1.lauf,x=T.x+T.b/2,y=T.y+T.h;if(T.vorn)return true;function trifft(l,o,r,u){return T.x+T.b*.8>l&&T.x+T.b*.2<r&&y>o&&T.y+T.h*.2<u}
 return W.rand(x,y-T.h*.3)>12&&W.nass(x,y-T.h*.3)<-12&&!W.dinge.some(function(d){return trifft(d.x-d.r-40,d.y-170,d.x+d.r+40,d.y+12)})&&!STEHT.some(function(o){return trifft(o.x+o.A[0],o.y+o.A[1],o.x+o.A[0]+o.A[2],o.y+12)})}

// ── Große Dinge mit Sperrkreis ──
var DING={
 stein:function(o){var i,r=C.stein;klumpen(46,-16,34,24,r,{k:7,v:.46,rau:.3});klumpen(-4,-62,66,72,r,{k:5,v:.54,rau:.24});klumpen(-52,-12,26,18,r,{k:9,v:.5,rau:.3});for(var x=-74;x<80;x++){var y=-150;while(y<8&&!von(x,y))y++;if(y>-6)continue;var t=(rau(x/13+9,3,7)-.2)*28;for(i=0;i<t;i++)P(x,y+i,T(MOOS,.7-i/t*.45+(rau(x/3+40,i/2,8)-.5)*.4,x,i))}
  [[-30,-104,-12,-40],[34,-96,24,-22],[-12,-40,-20,-6]].forEach(function(p,i){ast(p[0],p[1],p[2],p[3],2.4,1,C.stein,{v:.05,bog:i&1?5:-6})});kasten(-46,-86,86,44,C.stein[5]);for(y=-86;y<-42;y++)for(x=-46;x<40;x++)P(x,y,T(C.stein,.74+(rau(x/6+9,y/5+30,4)-.5)*.2-(y<-84||x<-44?.35:0),x,y));text('weg_stein1',-3,-82,1,C.stein[0]);text('weg_stein2',-3,-69,1,C.stein[0]);text('weg_stein3',-3,-55,1,C.rot[1]);
  // die Keile und der zerbrochene Hammer derer, die es erst anders versucht haben
  ast(-34,-6,-60,6,5,4,C.holz,{v:.6});klumpen(-30,-4,9,7,C.eisen,{v:.55,rau:.1});[8,20,31].forEach(function(x){brett(x,-34,x+1,-22,5,C.eisen,{v:.6,zack:0})})},
 wegweiser:function(){pfosten(0,8,168,12,5);brett(-30,-150,84,-156,24,C.holz,{k:51,v:.7,spitz:1,zack:2,nagel:[24]});text('weg_kreuz1',18,-159,1,TINTE,-.05);brett(28,-122,-86,-118,24,C.holz,{k:52,v:.58,spitz:1,zack:2,nagel:[20]});text('weg_kreuz2',-22,-125,1,C.rot[1],-.03);brett(-24,-92,76,-86,24,C.holz,{k:53,v:.64,spitz:1,zack:2,nagel:[20]});text('weg_kreuz3',18,-95,1,TINTE,.06);
  klumpen(0,5,18,8,C.stein,{k:3});klumpen(14,8,8,5,C.stein,{k:5});ast(-7,-70,8,-66,3,3,C.stroh,{v:.6});ast(6,-66,10,-40,2,2,C.stroh,{v:.5})}};
function male(g,o,b1,H1){an(b1,H1);var u=Math.min(160,o.mh>>2);stueck(g,-(o.mb>>1),u-o.mh,o.mb,o.mh,function(){DING[o.typ](o)},2)}
G.AT3KAMPFWEG={boden:boden,ferne:ferne,kram:kram,lebt:lebt,male:male,KRAM:KRAM,HOCH:HOCH};
if(typeof module!=='undefined'&&module.exports)module.exports=G.AT3KAMPFWEG;
})(typeof self!=='undefined'?self:globalThis);
