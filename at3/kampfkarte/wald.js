// WAS DIE DATEI TUT: Kampfkarte „Wald“ (KF1, KAMPFKARTEN_FAHRPLAN.md): der Wald, der zugesehen hat. Musterkarte für Strich, Maßstab und Licht der anderen Karten draußen. Aufbau der Schnittstelle: Kopf von kampfkarte.js.
// Leitgedanke: Jeder Stamm hat Astlöcher, die wie Augen aussehen, und alle schauen zur Kampffläche. Nachts leuchten Pilze darin.
// Aufbau: szene(b) rechnet einmal, wo alles steht (auch im Kampfkern, ohne Zeichenfläche). Gemalt wird Punkt für Punkt in einen Puffer Z (1 Punkt = 1 Feldpunkt), Farbreihen C laufen dunkel → hell, Licht kommt von links oben.
//  Boden: grobe Felder alle 8 Punkte (Moos, Gras, Nadeln, Laub, Erde, Pfad, Wasser), dazwischen gerechnet, Kanten ausgefranst und mit Dicke; darauf Wurzeln, Pfützen, Spuren, einzelne Blätter.
//  Bäume: Stamm mit Rinde (stamm), Laub aus vorgemalten Büscheln (bueschel), am Ende ein Umriss um alles (umriss). Hohes steht nur oben, seitlich oder außerhalb, damit unten niemand verdeckt wird.
// Zwei Funde sehen verschieden aus: Eichen-, Birken- oder Tannenwald, Pfad, Pfützen und Bodenfelder aus dem Seed; von den Fundstücken liegt je Fundort etwa die Hälfte da.
(function(G){'use strict';
var H,Z,hs,rau,SN=0,NACHT=0,S=null,TAU=Math.PI*2;
// ── Farben ──
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var C={
 eiche:F('1f150d 2f2115 43301e 57402a 6c5136 836545 9b7c57 b2946c c8ac84'),
 tanne:F('1d120d 2e1c13 432a1c 583827 6d4833 835a41 997054 ae8769'),
 birke:F('4b463c 77705f a09883 c0b8a2 d6cfba e6e1cf f3efe2'),
 tot:F('221d18 353029 4c453b 645b4e 7d7262 968a78 aea18d c4b8a3'),
 holz:F('24160c 3b2615 553820 6e4b2c 87603a a0774a b88f5e cfa978'),
 laubE:F('12200f 1a2f15 25421c 335824 446f2d 5a8737 749f44 93b757 b4cd74'),
 laubG:F('3a2410 553512 744a16 93631b b07f24 c89a34 dbb550 ebcf78'),
 laubB:F('26361a 385021 4e6b29 678633 82a041 9fb955 bccf70 d6e092'),
 nadelT:F('0d1a12 142719 1d3822 294b2c 385f38 4b7547 638d59 80a46f'),
 farn:F('25381a 30491f 3e6026 50782e 658f39 80a849 9fbe60'),
 moos:F('29321a 374322 47562a 596934 6b7c3f 7e8f4b 92a15a a8b36e'),
 gras:F('2c3a1b 3b4d23 4b612b 5d7533 70893d 859d49 9db25c b6c677'),
 erde:F('2a1d14 38281b 473424 57412d 684f37 7a5e43 8d7051 a18463'),
 laub:F('38271a 493322 5b412a 6e5033 81603c 947246 a88654 bb9b68'),
 nadel:F('35211a 472d20 5a3a28 6d4830 81573a 946846 a87b56 ba906b'),
 weg:F('4a3524 5d4530 72563c 876849 9b7b57 af8f68 c1a37c d2b893'),
 wasser:F('1b3034 25434a 32575c 427071 588a86 78a59b a0c2b2'),
 himmel:F('3a5560 54747d 7798a0 a3bfc2 cfe0dc'),
 stein:F('26261f 3b3a31 545247 6e6b5e 888476 a29d8d bab5a3 d0cbba'),
 knochen:F('4d4130 73644c 9a8a6c bbab8b d5c8a8 e8dec2 f5efdc'),
 eisen:F('1c1d1d 303233 484b4c 63686a 82888a a4aaab c9cecd'),
 leder:F('24130b 3b2012 55301b 704226 8b5733 a56f45 bd895c'),
 rot:F('4a0f0b 6e1812 94241a b53526 cf4e39 e27a5e'),
 weiss:F('8d8168 b1a68a cfc5a9 e5ddc4 f5f0de'),
 stroh:F('4c3713 6d5120 8f6f2f af8d42 caaa5b dfc67e'),
 pilz:F('6b4a30 8f6a48 b08a62 cfac82 e6cba4 f5e6c9'),
 glueh:F('2c6a62 3f9486 62bda8 95dfc8 cdf7e4'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),
 blut:F('2e0d0a 431410 5a1c15 73261c')},
 UMRISS=hex('1b140c'),UGRUEN=hex('223214'),TINTE=hex('20130a');

// ── Punkte (nach kampfplatz/pit.js) ──
function puffer(x,y,b,h){return{x:x,y:y,b:b,h:h,d:new Uint32Array(b*h)}}
function P(x,y,c){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(x,y,f){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x,c=Z.d[o];if(c)Z.d[o]=pack(Math.min(255,(c&255)*f)|0,Math.min(255,(c>>8&255)*f)|0,Math.min(255,(c>>16&255)*f)|0)}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function kasten(x,y,b,h,c){for(var j=0;j<h;j++)for(var i=0;i<b;i++)P(x+i,y+j,c)}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)hell(x,y,f)})}
// runder Körper mit Licht: Stein, Schädel, Pilzhut, Krug
function klumpen(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.25:o.rau;oval(cx,cy,rx*1.2,ry*1.2,function(x,y,u,v){u*=1.2;v*=1.2;var q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;if(q>e||o.unten!=null&&y>o.unten||o.oben!=null&&y<o.oben)return;q/=e;
 var l=(o.v==null?.5:o.v)-u*.22-v*.3+Math.sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=u*.5+v>0?.2:.02;P(x,y,T(r,l,x,y))})}
// Ast, Wurzel, Stiel: gebogen, wird dünner. bog = Durchbiegung quer; f(x,y,t) zusätzlich je Schritt
function ast(ax,ay,bx,by,w0,w1,r,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,bog=o.bog||0,v0=o.v==null?.5:o.v,w=o.wirr||0,li=-(nx*.55+ny*.83);
 for(var s=0;s<=L;s+=.7){var t=s/L,q=Math.sin(t*Math.PI)*bog+(w?(rau(s/16,k,9)-.5)*w*2:0),x=ax+(bx-ax)*t+nx*q,y=ay+(by-ay)*t+ny*q,m=(w0+(w1-w0)*t)/2;if(o.schatten)for(var j=0;j<=m;j++)hell(x+j*.4+2,y+m+j*.6+1,.93);
  for(var a=-m;a<=m;a+=.7){var u=m>.6?a/m:0;P(x+nx*a,y+ny*a,T(r,v0+u*li*.3-u*u*.1+(rau(s/9,a/2+k,k)-.5)*.3,x,y))}if(o.f)o.f(x,y,t,m)}}
// Brett: ausgefranste Enden, Maserung, Nägel
function brett(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2,v0=o.v==null?.55:o.v,z=o.zack==null?4:o.zack,x0=Math.floor(Math.min(ax,bx)-Math.abs(dy)*m)-1,x1=Math.max(ax,bx)+Math.abs(dy)*m+1,y0=Math.floor(Math.min(ay,by)-Math.abs(dx)*m)-1,y1=Math.max(ay,by)+Math.abs(dx)*m+1;
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s<0||s>L||t<-m||t>m)continue;if(s<hs(Math.floor(t/3),k,8)*z||L-s<hs(Math.floor(t/3),k,9)*z)continue;
  var l=v0+(rau(s/40,t/2.6,k+11)-.5)*.34;if(o.rund)l-=(Math.abs(dx)>Math.abs(dy)?t*Math.sign(dx):-t*Math.sign(dy))/m*.24;if(m-Math.abs(t)<1.6)l+=(t*(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):-Math.sign(dy))<0?.16:-.2);P(x,y,T(r,l,x,y))}
 (o.nagel||[]).forEach(function(s){var x=ax+dx*(s<0?L+s:s),y=ay+dy*(s<0?L+s:s);kasten(x-1,y-1,3,3,C.eisen[1]);P(x-1,y-1,C.eisen[5])})}
// harte Pixelschrift, g = Größe eines Schriftpunkts; steig = Neigung
var WORT={};
function wort(s){if(WORT[s])return WORT[s];var c=H.leinwand(s.length*9+8,20),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,s,2,1,16,'#000','left');var b=Math.ceil(g.measureText(s).width),d=g.getImageData(0,0,c.width,20).data,p=[];for(var y=0;y<20;y++)for(var x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>110)p.push(x-2,y-3);return WORT[s]={b:b,p:p}}
function text(s,cx,y,g,c,steig){s=H.t(s);var w=wort(s),x0=Math.round(cx-w.b*g/2);for(var i=0;i<w.p.length;i+=2)kasten(x0+w.p[i]*g,Math.round(y+w.p[i+1]*g+(w.p[i]*g-w.b*g/2)*(steig||0)),g,g,c)}
function ritz(s,cx,y,g){text(s,cx+1,y+1,g,C.eiche[7]);text(s,cx,y,g,C.eiche[0])}
// dunkler, leicht unruhiger Umriss um alles Deckende; Schneehauben auf allem, was nach oben zeigt
function umriss(n,f){var d=Z.d,w=Z.b,h=Z.h;for(var i=0;i<n;i++){var L=[];for(var y=1;y<h-1;y++)for(var p=y*w+1,e=p+w-2;p<e;p++)if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!i||hs((p%w)>>2,y>>2,3)<.7))L.push(p);for(var j=0;j<L.length;j++)d[L[j]]=f||UMRISS}}
function hauben(m){var d=Z.d,w=Z.b;for(var x=0;x<w;x++){var frei=9;for(var y=0;y<Z.h;y++){var p=y*w+x;if(!d[p]){frei++;continue}if(frei>5){var t=Math.round((rau((x+Z.x)/9,y/30,61)-.18)*m);for(var j=0;j<t&&y+j<Z.h&&d[p+j*w];j++)d[p+j*w]=C.schnee[j<2?5:j>t-3?2:4]}frei=0}}}
// kleines Bild mit eigenem Puffer malen und auf g setzen; u = Umrissdicke (0 = keiner)
function stueck(g,x0,y0,b,h,f,u,sn,uf){var alt=Z;Z=puffer(x0,y0,b,h);f();if(SN&&sn!==0)hauben(sn||6);if(u!==0)umriss(u||2,uf);var c=H.leinwand(b,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),b,h),0,0);Z=alt;g.drawImage(c,x0,y0)}

// ── Pflanzen ──
// Ein Blatt: 5 bis 8 Punkte, Oberseite heller
var BLATT=[[0,0,1,0,2,0,1,-1,2,-1,3,-1,3,0],[0,0,1,0,0,1,1,1,1,2,2,1,2,2],[0,0,1,0,2,0,3,0,1,1,2,1],[0,0,1,-1,1,0,2,-1,2,0,2,1,3,0],[0,0,0,1,1,0,1,1,2,0,-1,1]];
// Laubbüschel als Nummernbild (0 leer, sonst 1 + Ton), einmal je Größe, danach nur noch gestempelt
var BUE={};
function bueschel(b,h,v){var k=b+':'+h+':'+v;if(BUE[k])return BUE[k];var a=new Uint8Array(b*h),n=Math.round(b*h/17),z=H.zufall(900+v+b),L=[];for(var i=0;i<n;i++){var w=z()*TAU,q=Math.sqrt(z())*(.84+.16*Math.sin(w*3+v)),u=Math.cos(w)*q,y=Math.sin(w)*q;L.push([u,y,z()])}
 L.sort(function(p,q){return q[1]-p[1]});function setze(x,y,t){if(x>=0&&y>=0&&x<b&&y<h)a[y*b+x]=t}
 oval(b/2,h/2+1,b*.4,h*.39,function(x,y,u,v){setze(x,y,2+(v<-.2?1:0))});
 L.forEach(function(e){var x=Math.round(b/2+e[0]*(b/2-5)),y=Math.round(h/2+e[1]*(h/2-4)),t=3.6-e[0]*1.1-e[1]*2.4+(e[2]-.5)*1.7,B=BLATT[Math.floor(e[2]*4.99)],i;t=Math.max(1,Math.min(7,Math.round(t)));for(i=0;i<B.length;i+=2)setze(x+B[i]+1,y+B[i+1]+1,Math.max(1,t-1));for(i=0;i<B.length;i+=2)setze(x+B[i],y+B[i+1],t+(i<4?1:0))});return BUE[k]={b:b,h:h,a:a}}
function stempel(B,x,y,r,ton,spiegel){x=Math.round(x-B.b/2)-Z.x;y=Math.round(y-B.h/2)-Z.y;var n=r.length-1;for(var j=0;j<B.h;j++){var yy=y+j;if(yy<0||yy>=Z.h)continue;for(var i=0;i<B.b;i++){var c=B.a[j*B.b+(spiegel?B.b-1-i:i)],xx=x+i;if(!c||xx<0||xx>=Z.b)continue;c=c-1+ton;Z.d[yy*Z.b+xx]=r[c<0?0:c>n?n:c]}}}
function krone(cx,cy,rx,ry,r,k,o){o=o||{};var z=H.zufall(k),L=[],gr=o.gr||92,n=o.n||Math.round(rx*ry/420);for(var i=0;i<n;i++){var a=i*2.39996+z()*.5,q=Math.sqrt((i+.6)/n);L.push([Math.cos(a)*q*(1+(z()-.5)*.16),Math.sin(a)*q*(1+(z()-.5)*.2),z()])}
 L.sort(function(p,q){return p[1]-q[1]});L.forEach(function(e){var t=Math.round(-e[0]*1.1-e[1]*1.5+(e[2]-.5)*1.3+(o.ton||0)),g=gr*(.8+e[2]*.35);g=Math.round(g/14)*14;stempel(bueschel(g,Math.round(g*.74),Math.floor(e[2]*4)),cx+e[0]*rx,cy+e[1]*ry,r,t,e[2]>.5)})}
// Astloch wie ein Auge: Wulst, Lid, helles Holz, Loch. Schaut nach blick (−1 bis 1). Nachts glimmt ein Pilz darin.
function auge(x,y,w,blick,r){var h=w*.56;oval(x,y,w+3,h+4,function(a,b,u,v,q){P(a,b,T(r,v<0?.72-q*.12:.34+q*.1,a,b))});oval(x,y,w,h,function(a,b,u,v,q){P(a,b,q>.74?r[0]:r[Math.min(r.length-1,3+((q*9|0)&1)+(v>0?1:0))])});
 oval(x+blick*w*.34,y,w*.44,h*.74,function(a,b,u,v,q){P(a,b,q>.6?r[1]:NACHT?C.glueh[q<.25?3:1]:UMRISS)});if(!NACHT)P(x+blick*w*.34-w*.14,y-h*.25,r[r.length-1])}
// Stamm: Fuß bei x,y. b0/b1 = halbe Breite unten/oben, kr = Krümmung
function mitte(o,t){return o.x+Math.sin(t*2.2+(o.k%7))*(o.kr||0)-Math.sin(o.k%7)*(o.kr||0)}
function stamm(o){var r=o.r,k=o.k,x,y,moos=o.moos==null?.4:o.moos;
 for(var j=0;j<(o.wurzeln||0);j++){var w=(j/(o.wurzeln-1)-.5)*2,l=o.b0*(1.1+hs(k,j,2)*.9);ast(o.x+w*o.b0*.7,o.y-o.b0*.55,o.x+w*(o.b0+l),o.y+4+(1-Math.abs(w))*9+hs(k,j,3)*5,o.b0*.62,3,r,{k:k+j,v:.52-w*.16,bog:-w*5})}
 for(y=0;y<=o.h;y++){var t=y/o.h,cx=mitte(o,t),m=o.b1+(o.b0-o.b1)*Math.pow(1-t,1.3)+o.b0*.5*Math.exp(-y/(o.b0*.5))+(rau(y/22,k,4)-.5)*o.b0*.14;
  for(x=-Math.floor(m);x<=m;x++){var u=x/m,a=Math.asin(u<-1?-1:u>1?1:u),l=.6-u*.24-u*u*.17,X=cx+x,Y=o.y-y+Math.round(Math.sqrt(Math.max(0,1-u*u))*o.b0*.24),n;
   if(o.art==='birke'){n=rau(a*2.2+k,y/3.2,k+3);l+=.16;if(n>.76&&rau(a*1.5,y/14,k+4)>.42)l=.06+hs(X>>1,Y>>1,3)*.12;else if(rau(a*4,y/30,k+5)>.72)l-=.12;if(y<34+rau(a*3,k,6)*30)l=.1+rau(a*5,y/7,k+7)*.36-u*.1}
   else if(o.art==='tanne'){n=rau(a*5+k,y/8,k+3);l+=(n-.5)*.5;if(n<.3)l-=.12}
   else{n=Math.abs(rau(a*5.2+rau(a*2,y/30,k+8)*2+k,y/34,k+3)-.5);l+=n<.07?-.3:n<.13?-.08:(rau(a*9,y/6,k+5)-.5)*.2;}
   var g=moos&&rau(a*2.2+k,y/20,k+9)+(u<0?.12:-.1)-y/(o.b0*(4+moos*9));if(y<24)P(X,Y+1,T(r,l-.1,X,Y));P(X,Y,g&&g>.62-moos*.3?T(C.moos,.55-u*.3+(rau(X/3,Y/2.4,8)-.5)*.5,X,Y):T(r,l,X,Y))}}}
function farn(x,y,s,k,o){o=o||{};var n=o.n||9,r=o.r||C.farn,wi=o.wind||0;for(var i=0;i<n;i++){var j=i%2?n-1-(i>>1):i>>1,w=(j/(n-1)-.5)*2,L=s*(.8+hs(k,i,3)*.35)*(1-.16*Math.abs(w)),dx=w*L*1.16+wi*(1-Math.abs(w)*.5),dy=-L*(.94-Math.abs(w)*.62);
  for(var t=0;t<=1;t+=1/L){var px=x+dx*t,py=y+dy*t+t*t*t*L*.42*(.5+Math.abs(w)),f=Math.sin(Math.min(1,t*1.12+.1)*Math.PI)*s*.17,ton=.34+t*.32-w*.1;P(px,py,T(r,ton-.16,px,py));if(Math.round(t*L)%3===0)for(var a=1;a<=f;a++){P(px-a*(.5+Math.abs(w)*.1),py-a*.62+a*a*.05,T(r,ton+.22-a/f*.1,px,py));P(px+a*(.7),py+a*.42,T(r,ton-.05-a/f*.12,px,py));P(px+a*.7,py+a*.42-1,T(r,ton+.06,px,py))}}}}
function halme(x,y,n,l,r,k){for(var i=0;i<n;i++){var a=hs(k,i,1),h=l*(.5+hs(k,i,2)*.6),d=(a-.5)*h*.9;for(var j=0;j<=h;j++)P(x+(i-n/2)*1.6+d*j*j/h/h,y-j,r[Math.min(r.length-1,Math.floor(2+a*1.6+j/h*3.2))])}}
function pilz(x,y,s,r,k,o){o=o||{};var gl=NACHT&&o.gl,st=gl?C.glueh:C.weiss;for(var j=0;j<s*1.1;j++)for(var i=-Math.ceil(s*.22);i<=s*.22;i++)P(x+i,y-j,st[i<0?3:1]);oval(x,y-s*1.05,s*.85,s*.62,function(a,b,u,v,q){if(v>.45)return;P(a,b,T(gl?C.glueh:r,.62-u*.25-v*.35,a,b))});for(i=-Math.floor(s*.66);i<=s*.66;i++)P(x+i,y-s*.72,(gl?C.glueh:r)[0]);
 if(o.punkte&&s>4)for(i=0;i<s*.7;i++)P(x+(hs(k,i,1)-.5)*s*1.2,y-s*(1.1+hs(k,i,2)*.35),C.weiss[4])}
function baumpilz(x,y,b,r){for(var j=0;j<b*.55;j++)for(var i=0;i<b*(1-Math.pow(j/(b*.55),2)*.6);i++)P(x+i,y+j,NACHT?C.glueh[j<2?3:1]:r[j<2?5:j<4?3:1])}
function schaedel(x,y,s,k){klumpen(x,y-s,s,s*.86,C.knochen,{v:.7,rau:.06,korn:.1,k:k});kasten(x-s*.5,y-s*.62,s*1.05,s*.62,C.knochen[4]);kasten(x-s*.55,y-s*.98,s*.42,s*.42,UMRISS);kasten(x+s*.18,y-s*.98,s*.42,s*.42,UMRISS);P(x,y-s*.46,UMRISS);for(var i=-2;i<=2;i++)kasten(x+i*s*.2,y-s*.22,1,s*.22,C.knochen[1])}
function knochen(ax,ay,bx,by,w){ast(ax,ay,bx,by,w,w,C.knochen,{v:.68});[[ax,ay],[bx,by]].forEach(function(p){klumpen(p[0]-w*.4,p[1]-w*.4,w*.7,w*.7,C.knochen,{v:.75,rau:0,korn:.1});klumpen(p[0]+w*.4,p[1]+w*.3,w*.7,w*.7,C.knochen,{v:.6,rau:0,korn:.1})})}
function schild(cx,y,b,zeilen,o){o=o||{};zeilen.forEach(function(z,i){var h=z.h||24,f=(o.steig||0)+(hs(i,b,3)-.5)*.03;brett(cx-b/2+(z.x||0),y+h/2-f*b/2,cx+b/2+(z.x||0),y+h/2+f*b/2,h-1,z.r||C.holz,{k:i*7+b,v:.66,nagel:[7,-7]});if(z.s)text(z.s,cx+(z.x||0),y+h/2-5*z.g,z.g,z.c||TINTE,f);if(z.f)z.f(cx,y+h/2,f);y+=h})}

// verdeckt ein Ding, was bei x zwischen den Zeilen y0 und y1 steht? Bei Eichen und Birken zählt oben die Krone, unten nur der Stamm
function verdeckt(o,x,y0,y1,r){var M=MASSE[o.typ],d=Math.abs(o.x-x)-r,top=o.y-M[1],kr=/eiche|birke/.test(o.typ);if(!M||o.y<y1)return false;return kr?top<y1&&o.y-M[1]*.48>y0&&d<M[2]||o.y-M[1]*.48<y1&&d<36:top<y1&&d<M[2]}
// ── Szene: was steht wo (reine Rechnung) ──
var START=[[990,808],[850,768],[850,848],[770,728],[770,808],[770,888],[690,698],[690,768],[690,848],[690,918],[1280,798],[1350,728],[1350,868]];
var MASSE={eiche:[34,430,165],birke:[20,410,100],tanne:[24,440,105],tot:[28,230,46],stumpf:[30,46,40],fels:[36,62,52],jung:[16,170,52],teller:[46,190,70],hochsitz:[50,330,85]};      // Sperrkreis, Höhe, halbe Breite
function szene(b){var key=JSON.stringify(b);if(S&&S.key===key)return S;S=null;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(1),q=R.zufall(2),L=[],W=b.wasser|0,i,k,art=Math.floor(R.hs(b.seed,1,5)*3),dreh=R.hs(b.seed,2,5)<.5?-1:1;
 var W0=W===4?700:560,SX=Math.round(W0+q()*(W===2?760:960)),SX2=SX+(SX>1040?-1:1)*(300+Math.round(q()*160));
 if(R.lauf)for(i=0;i<9&&!R.lauf.frei(SX,372,112);i++)SX=520+(SX-350)%1040;if(R.lauf)for(i=0;i<9&&(!R.lauf.frei(SX2,372,70)||Math.abs(SX2-SX)<210);i++)SX2=420+(SX2-250)%1240;      // Plätze für Warnschild und Grab oder Zelt: davor stellt sich kein Baum
 function passt(x,y,r,h){if(R.lauf&&!R.lauf.frei(x,y,r+16,h)||x<222+r||x>1858-r||y<382||y>1208||y-r<862&&y+r>739||R.nass(x,y+10)>-40)return false;return!START.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<r+50})&&!L.some(function(o){return o.r&&Math.hypot(o.x-x,o.y-y)<r+o.r+94})}
 function dazu(typ,x0,x1,y0,y1,mehr){var M=MASSE[typ];if(L.length<14)for(var k=0;k<30;k++){var x=Math.round(x0+z()*(x1-x0)),y=Math.round(y0+z()*(y1-y0));if(!passt(x,y,M[0],M[1]>90&&typ!=='teller'&&M[1])||verdeckt({typ:typ,x:x,y:y},SX,236,372,82)||k<22&&verdeckt({typ:typ,x:x,y:y},SX2,290,372,50))continue;var o=Object.assign({x:x,y:y,r:M[0],hp:9999,typ:typ,schatten:!/eiche|birke|tanne|jung/.test(typ),k:Math.floor(z()*9999),mb:M[2]*2+90,mh:Math.ceil((M[1]+60)/3*4)},mehr);if(o.mh>640)o.mh=M[1]+220;L.push(o);return o}return null}
 // Prunkstücke: Hochsitz oben, umgestürzter Riese am Rand (Stamm liegt nach außen, der Wurzelteller steht im Weg)
 var hx=dreh>0?640:1240;dazu('hochsitz',hx,hx+200,440,520,{mb:330,mh:500});
 var ty=W===(dreh>0?4:2)?-dreh:dreh;dazu('teller',ty>0?300:1700,ty>0?380:1780,970,1130,{s:-ty,mb:1180,mh:420});
 var n=[2,4,6,8][b.wald|0],mix=[['eiche','eiche','birke','tanne'],['birke','birke','eiche','birke'],['tanne','tanne','eiche','tanne']][art],GAG=[0,1,2,3].map(function(i){return[q(),['herz','trophae','zettel','kerben'][i]]}).sort(function(p,q){return p[0]-q[0]}).map(function(p){return p[1]});
 for(i=0;i<n;i++){var typ=i===0?'eiche':i===2?'tot':mix[i%4];dazu(typ,250,1830,i%3===1?560:410,i%3===1?700:560,{gelb:q()<(typ==='birke'?.5:.22)})}
 for(i=0;i<1+(b.wald|0);i++)dazu(i%2?'stumpf':'jung',i%2?420:260,i%2?1660:1820,900,1190);
 for(i=0;i<(b.fels|0)+1;i++)dazu('fels',300,1800,i%2?890:420,i%2?1190:690);
 L.filter(function(o){return o.typ==='eiche'&&!L.some(function(d){return d!==o&&d.y>o.y&&verdeckt(d,o.x,o.y-150,o.y-60,26)})}).slice(0,2).forEach(function(o){o.gag=GAG.shift()});
 // Seiten: Zierde außerhalb der Kampffläche, Kronen bleiben draußen
 for(k=0;k<2;k++)if(W!==(k?2:4))for(var y=520+z()*60;y<(W===3?1160:1330);y+=120+z()*70){if(b.strasse&&Math.abs(y-800)<90||R.lauf&&!R.lauf.frei(k?1960:120,y,20,430))continue;var t=[art===2?'tanne':'eiche','jung','birke','stumpf'][Math.floor(z()*4)],M=MASSE[t],d=Math.max(-30,186-M[2]);if(t==='eiche')d=10;if(L.some(function(o){return o.typ==='teller'&&(o.x<1040)===(k===0)&&y>o.y-150&&y-M[1]<o.y+20}))continue;L.push({x:Math.round(k?2080-d-z()*20:d-10+z()*20),y:Math.round(y),typ:t,k:Math.floor(z()*9999),schmal:1,schatten:/stumpf/.test(t),mb:M[2]*2+90,mh:t==='stumpf'?160:M[1]+220,gelb:q()<.25})}
 // hinterste Reihen (malt der Boden selbst): Stämme, deren Kronen über den Bildrand hinausgehen
 var hinten=[];for(k=0;k<2;k++)for(i=0;i<(k?11:13);i++){var x=(i+.2+q()*.6)*2080/(k?11:13);if(k&&Math.abs(x-SX)<60)x+=x<SX?-60:60;if(W===1&&x>150&&x<1930||W===2&&x>1880||W===4&&x<200||R.lauf&&!R.lauf.frei(x,k?345:257,k?64:44))continue;hinten.push({x:Math.round(x),y:Math.round(k?330+q()*30:232+q()*50),k:Math.floor(q()*9999),typ:mix[Math.floor(q()*4)],vorn:k})}
 hinten.filter(function(o){return o.vorn&&o.x>240&&o.x<1840&&!L.some(function(d){return verdeckt(d,o.x,190,o.y,30)})&&Math.abs(o.x-SX)>118&&Math.abs(o.x-SX2)>80}).sort(function(p,q){return p.k-q.k}).forEach(function(o){if(GAG.length){o.typ='eiche';o.gag=GAG.shift()}});
 // Pfad: Weg der Fundbeschreibung oder ein Trampelpfad zur Lichtung und wieder hinaus
 var PF=[],yA=940+q()*180,yB=470+q()*120;if(!b.strasse&&!R.lauf)for(i=0;i<=40;i++){t=i/40;x=t*2080;y=yA+(yB-yA)*(t*t*(3-2*t))+Math.sin(t*9+q.length+b.seed%7)*46;PF.push([dreh>0?x:2080-x,y])}
 var PFU=[];for(i=0;i<40&&PFU.length<(b.schnee?2:4+Math.floor(q()*2));i++){x=330+q()*1420;y=430+q()*740;var rx=44+q()*54,ry=rx*(.3+q()*.1);if(R.nass(x,y)>-90||R.lauf&&R.lauf.rand(x,y)<rx||L.some(function(o){return o.r&&Math.hypot(o.x-x,(o.y-y)*1.6)<rx+o.r+34})||PFU.some(function(p){return Math.hypot(p.x-x,p.y-y)<330}))continue;PFU.push({x:x,y:y,rx:rx,ry:ry,k:i})}
 return S={SX:SX,SX2:SX2,key:key,R:R,W:W,art:art,dreh:dreh,L:L,hinten:hinten,PF:PF,PFU:PFU,pilze:null}}

// ── Boden ──
var B0=2080,Y0=170,GR=8,MAT;
// nahtlose Rauschkachel n × n, Maschen m; dazu das Licht darauf (links oben hell)
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
function boden(g,b){var s=b.seed%997,R=S.R,GB=B0/GR+2,GH=Math.ceil((1440-Y0)/GR)+2,N=9,fe=[],i,j,k,x,y;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));
 var ar=S.art,hoch=S.L.filter(function(o){return o.typ==='tanne'}),laubb=S.L.filter(function(o){return o.typ==='eiche'}),ab=b.zeit==='abend',tag=b.zeit==='tag';
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;var o=j*GB+i,d=1e9;
  fe[0][o]=rau(x/210,y/120,s+1)*.6+rau(x/70,y/42,s+2)*.4-(ar===1?.02:.05);                                    // Moos
  fe[1][o]=rau(x/260,y/150,s+3)*.62+rau(x/80,y/46,s+4)*.38+(ar===1?.04:ar===2?-.08:-.01);                      // Gras
  fe[2][o]=rau(x/240,y/140,s+5)*.7+rau(x/60,y/36,s+6)*.3+(ar===2?.12:-.1);hoch.forEach(function(t){var q=Math.hypot(t.x-x,(t.y-y)*1.7);if(q<190)fe[2][o]+=(1-q/190)*.45});      // Nadeln
  fe[3][o]=rau(x/190,y/110,s+7)*.65+rau(x/58,y/34,s+8)*.35+(ar===2?-.07:.03);laubb.forEach(function(t){var q=Math.hypot(t.x-x,(t.y+20-y)*1.7);if(q<240)fe[3][o]+=(1-q/240)*.22});      // Laub
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.2+(rau(x/90,y/60,s+10)-.5)*.13;                                            // Helligkeit
  if(b.strasse)d=(b.strasse===2?46:36)+rau(x/60,y>800?1:2,s+11)*15-Math.abs(y-R.wegY(x));else{for(k=1;k<S.PF.length;k++){var p=S.PF[k-1],q=S.PF[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.25))}d=24+rau(x/80,y/80,s+11)*16-d}
  fe[5][o]=Math.max(-60,d);fe[6][o]=b.wasser?Math.max(-60,R.nass(x,y)):-60;
  fe[7][o]=ab?rau(x/420+y/70,y/44-x/900,s+12):rau(x/92+y/160,y/50,s+12)*.7+rau(x/34,y/22,s+13)*.3;                    // Lichtflecken
  fe[8][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}                                                       // Schnee
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),w=Z.b,Zd=Z.d,z=new Float32Array(N),st=new Float32Array(N),reihe=fe.map(function(){return new Float32Array(GB)}),RE=[C.erde,C.laub,C.moos,C.gras,C.nadel,C.weg,C.wasser,C.schnee];MAT=new Uint8Array(w*Z.h);
 for(y=Y0;y<1440;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)reihe[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n,rand=y<192?(192-y):0;
  for(x=0;x<w;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=reihe[k][i];st[k]=(reihe[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];
   o=y*w+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35;
   if(rand&&rand>a2*26)continue;
   var m=0,v=.5,l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n];
   if(z[6]+fr*22>0){m=6;v=.34+(z[6]<16?.14:.04-z[6]*.0006)+(Math.sin(y*.5+a2*5+z[4]*30)>.86?.2:0)+(a1-.5)*.08;if(z[6]+fr*22<3)v=.9}
   else{var nah=z[6]>-26;
    if(z[5]+fr*26>0){m=5;v=.5+l1*.3+l2*.42+(a3-.5)*.1-(z[5]<9?.07:0)}
    else if(z[0]+fr*.2>.565){m=2;v=.46+l1*.42+l2*.72+(a3-.5)*.18}
    else if(z[1]+fr*.2>.545){m=3;v=.47+l3*.34+l2*.2+(a1-.5)*.2}
    else if(z[2]+fr*.22>.58){m=4;v=.47+l3*.34+l2*.3+((x*3+y*5+(a1*9|0))%7===0?.13:0)}
    else if(z[3]+fr*.22>.45){m=1;v=.47+l1*.4+l2*.3+(a3-.5)*.14}
    else v=.47+l1*.34+l2*.5+(a3-.5)*.1;
    if(b.schnee&&m!==5&&z[8]+fr*.24>.4||b.schnee&&m===5&&z[8]+fr*.2>.6){m=7;v=.62+l2*.5+l1*.16}
    if(nah&&m!==7)v-=.12}
   MAT[o]=m;
   // Kante: Moos, Gras und Schnee liegen auf, werfen einen schmalen Schatten und haben links oben ein Licht
   if(y>Y0+2&&x>2){var n=MAT[o-2*w-2];if(n!==m){if(n===2||n===3||n===7){if(m!==6)v-=.13}else if(m===2||m===3||m===7)v+=.1;else if(m===5)v-=.1}}
   v+=z[4];var c=RE[m],n1=c.length;i=Math.floor(v*n1+(hs(x>>1,y>>1,7)-.5)*.62);c=c[i<0?0:i>=n1?n1-1:i];
   // Sonnenflecken durchs Laub, abends flache rote Streifen
   var L=z[7]+(a1-.5)*.13+(a3-.5)*.07,q=tag?(L>.6?1.17:L>.575?1.06:.95):ab?(L>.62?1.24:L>.58?1.08:.95):1;if(m===7)q=1+(q-1)*.4;if(q!==1){var rr=(c&255)*q,gg=(c>>8&255)*q,bb=(c>>16&255)*(q>1?1+(q-1)*(ab?-.5:.35):q);c=pack(rr>255?255:rr,gg>255?255:gg,bb>255?255:bb)}Zd[o]=c}}
 if(H.lauf)H.meide=S.PFU,H.malWeg(Zd,w,0,{setz:function(x,y,a){MAT[y*w+x]=a},licht:function(x,y){var l=ab?rau(x/420+y/70,y/44-x/900,s+12):rau(x/92+y/160,y/50,s+12)*.7+rau(x/34,y/22,s+13)*.3;l+=(K1.a[(y%K1.n)*K1.n+x%K1.n]-.5)*.13;return tag?l>.6?1.17:l>.575?1.06:.95:ab?l>.62?1.24:l>.58?1.08:.95:1}});
 auflage(b)}
function matAn(x,y){x|=0;y|=0;return x<0||y<Y0||x>=B0||y>=1440?6:MAT[y*B0+x]}
function pfote(x,y,s,w){var c=Math.cos(w),d=Math.sin(w);function p(u,v,rx,ry){var px=x+(u*c-v*d),py=y+(u*d+v*c)*.72;oval(px,py,rx,ry,function(a,b,q,r){hell(a,b,r<-.1||q<-.5?.62:.76)});oval(px+1,py+ry+.5,rx*.8,1.2,function(a,b){hell(a,b,1.16)})}p(0,0,s,s*.72);for(var i=-2;i<=2;i++)p(i*s*.52,-s*(1.25-Math.abs(i)*.16),s*.27,s*.3);for(i=-2;i<=2;i++)p(i*s*.62,-s*(1.85-Math.abs(i)*.2),1.1,1.8)}
function sohle(x,y,w,k){var c=Math.cos(w),d=Math.sin(w);[[0,5,3.4],[7,4,3]].forEach(function(p){oval(x+c*p[0],y+d*p[0]*.8,p[1],p[2]*.8,function(a,b,u,v){hell(a,b,v<0?.72:.84)})});oval(x+3*c,y+4+3*d,5,1.2,function(a,b){hell(a,b,1.12)})}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,L=S.L,W=B0,dicht=b.schnee?.35:1;
 // Schleifspur: beginnt im Feld, endet im Gebüsch. Die Finger haben mitgeschrieben.
 var sx=S.dreh>0?1500:580,sy=930,ex=S.dreh>0?1905:175,ey=S.W===(S.dreh>0?2:4)?940:905;if(S.W!==(S.dreh>0?2:4))for(i=0;i<=420;i++){var t=i/420;x=sx+(ex-sx)*t;y=sy+(ey-sy)*t+Math.sin(t*5)*16;for(j=-13;j<=13;j++){var q=Math.abs(j)/13;if(rau(x/9,j/2,5)<q*.7)continue;hell(x,y+j,Math.abs(j)>10?1.16:Math.abs(j+3)<3||Math.abs(j-6)<2?.66:.82)}if(t<.7)for(j=0;j<4;j++)if(rau(x/30,j,6)>.35)hell(x-14,y+15+j*4+Math.sin(t*22+j)*1.5,.6);if(hs(i,1,4)<.1)oval(x+(hs(i,2,4)-.5)*16,y+(hs(i,3,4)-.5)*14,2+hs(i,4,4)*4,1.5+hs(i,5,4)*2,function(a,c){P(a,c,C.blut[1+(hs(a,c,2)*2|0)])})}
 S.schleif=[sx,sy];
 // Wagenspuren auf dem Weg, sonst Fußspuren hin (viele) und zurück (eine)
 if(b.strasse)for(x=0;x<W;x++)for(j=0;j<2;j++){y=S.R.wegY(x)+(j?17:-15)+Math.sin(x/70)*2;for(i=-3;i<=3;i++)hell(x,y+i,i<-1?.72:i<2?.8:1.12)}
 else S.PF.forEach(function(p,i){if(!i)return;var o=S.PF[i-1],dx=p[0]-o[0],dy=p[1]-o[1],w=Math.atan2(dy,dx);for(var j=0;j<3;j++){var t=(j+.5)/3,q=(j&1?1:-1)*7;x=o[0]+dx*t-Math.sin(w)*q;y=o[1]+dy*t+Math.cos(w)*q;if(matAn(x,y)===5)sohle(x,y,w,i)}});
 // große Tatzen, quer über alles
 var pw=z()*.6-.3,px=S.dreh>0?380:1700,py=1140;for(i=0;i<11;i++){x=px+S.dreh*i*62;y=py-i*24+Math.sin(i)*8;if(matAn(x,y)!==6)pfote(x,y+(i&1?14:-14),12,(S.dreh>0?1.2:-1.2)+pw*.3)}
 // Pfützen mit Himmel und gespiegelten Stämmen
 S.PFU.forEach(function(p){oval(p.x,p.y,p.rx*1.3,p.ry*1.42,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.42)+(rau(x/17,y/9,p.k+30)-.5)*.62,o=y*W+x;if(r<.94){var d=1-r,sp=rau((x+Math.sin(y/2.3)*1.6)/17,p.k,31)>.66,l=.42+(y-p.y)/p.ry*.24+(rau(x/26,y/5,33)-.5)*.35;if(d<.09&&v<0)Z.d[o]=C.erde[0];else Z.d[o]=sp?T(b.zeit==='nacht'?C.wasser:C.himmel,l-.24,x,y):T(b.zeit==='nacht'?C.wasser:C.himmel,l,x,y);MAT[o]=6}else if(r<1.24&&MAT[o]!==6){Z.d[o]=T(C.erde,r<1?.52:.2+(r-1)*1.1+(v>0?.1:0),x,y);MAT[o]=0}})});
 // Wurzeln greifen von den Stämmen in den Boden, auch über den Weg
 L.concat(S.hinten).forEach(function(o){if(!/eiche|birke|tanne|tot/.test(o.typ)||o.y<240)return;var n=o.typ==='eiche'?7:4;for(var i=0;i<n;i++){var w=.25+i/(n-1)*2.6+(hs(o.k,i,1)-.5)*.3,l=(o.typ==='eiche'?80:46)*(.7+hs(o.k,i,2)*.9),ax=o.x+Math.cos(w)*26,ay=o.y+Math.sin(w)*7;ast(ax,ay,o.x+Math.cos(w)*(26+l),o.y+Math.sin(w)*(8+l*.55),o.typ==='eiche'?12:7,1.5,o.typ==='tanne'?C.tanne:C.eiche,{k:o.k+i,bog:(hs(o.k,i,3)-.5)*30,wirr:7,schatten:1,v:.5})}});
 for(i=0;i<7;i++){var p=S.PF[6+i*4]||(i%2?[90+i*290+hs(i,b.seed,3)*170,0]:null);if(!p)continue;if(b.strasse)p[1]=S.R.wegY(p[0])+(z()-.5)*30;if(H.lauf)p[1]=H.lauf.hoch(p[0])+(i&2?70:-70);x=p[0]+z()*50;y=p[1];if(matAn(x,y)===6)continue;ast(x-12+z()*24,y-52,x-16+z()*32,y+50,8,2,C.eiche,{k:i*7,bog:(z()-.5)*40,wirr:8,schatten:1,v:.48})}
 // Baumschatten: Stamm als Streifen, Krone ausgefranst mit Lichtlöchern (das Gerüst legt nur die Schatten der übrigen Dinge)
 var ri={tag:[.42,.2],abend:[1.05,.24],nacht:[.3,.18]}[b.zeit]||[.42,.2],AS=new Uint8Array(W*1440);function abdruck(x,y){x|=0;y|=0;if(x<0||x>=W||y<Y0||y>=1440||AS[y*W+x])return;AS[y*W+x]=1;hell(x,y,.7)}
 L.forEach(function(o){var T={eiche:[320,140,46,30],birke:[318,84,40,13],tanne:[0,0,0,0],jung:[0,0,0,0]}[o.typ],h,i;if(!T)return;if(!T[0]){var g=o.typ==='jung'?[150,44]:[400,96];for(h=0;h<g[0];h+=1){var m=g[1]*(1-h/g[0])*(.75+rau(h/9,o.k,5)*.4);for(i=-m;i<=m;i++)if(rau((i+h)/9,h/7,o.k)>.2)abdruck(o.x+h*ri[0]+i,o.y+h*ri[1]+(i&1))}return}
  var cx=o.x+T[0]*ri[0],cy=o.y+T[0]*ri[1];for(h=0;h<T[0];h+=.8)for(i=-T[3]*.8;i<T[3]*.8;i++)abdruck(o.x+h*ri[0]+i,o.y+h*ri[1]+i*.12);
  oval(cx,cy,T[1]*1.25,T[2]*1.3,function(x,y,u,v){var q=Math.hypot(u*1.25,v*1.3)+(rau(x/19,y/10,o.k)-.5)*.6+(rau(x/6,y/4,3)-.5)*.2;if(q<.95&&rau(x/15,y/8,o.k+1)<.74)abdruck(x,y)})});
 // Gras- und Moosbüschel, Klee, weiße Blümchen
 for(i=0;i<3400;i++){x=z()*W|0;y=Y0+30+z()*(1240)|0;var a=z();m=matAn(x,y);if(m===3&&a<.9)halme(x,y,3+(a*4|0),5+z()*7,C.gras,i);else if(m===2&&a<.16){P(x,y-3,C.moos[7]);P(x,y-2,C.moos[5]);P(x,y-1,C.moos[4]);P(x+3,y-2,C.moos[7]);P(x+3,y-1,C.moos[4])}else if(m<2&&a<.05)halme(x,y,3,7,C.gras,i)}
 for(i=0;i<26;i++){x=100+z()*1880;y=400+z()*860;for(j=0;j<9;j++){var u=x+(z()-.5)*64,v=y+(z()-.5)*32;m=matAn(u,v);if(m!==2&&m!==3)continue;if(i%3){P(u,v+1,C.gras[1]);P(u,v+2,C.gras[2]);kasten(u-1,v-1,3,2,C.weiss[4]);P(u,v-2,C.weiss[3]);P(u,v-1,C.stroh[4])}else{kasten(u-2,v-1,2,2,C.farn[5]);kasten(u+1,v-1,2,2,C.farn[4]);kasten(u-1,v-3,2,2,C.farn[6])}}}
 // Laub in vier Farben: rostrot, ocker, oliv, braun. Dicht auf den Laubfeldern, sonst einzeln verweht; dazu Nadeln, Zweige, Eicheln, Zapfen, Steinchen
 var LF=[F('6a3419 95502a b86c39 d08b52'),F('86601f ab8037 cc9f4b dfbb6c'),F('4f5426 6e7436 8f934c a9ad63'),F('54381f 765233 946f4a ae8a62')];
 for(i=0;i<13000*dicht;i++){x=z()*W|0;y=Y0+24+z()*1246|0;a=z();m=matAn(x,y);var A=z(),A2=z(),A3=z();if(m===7&&a>.05||m===6&&a>.08||m===5&&a>.13||(m===2||m===3)&&a>.075||m===4&&a>.1||m===0&&a>.5)continue;var f=LF[A<.24?0:A<.5?1:A<.68?2:3],w=A2*Math.PI,l=2.6+A3*2.6,c=Math.cos(w),d=Math.sin(w)*.72,br=l*(.42+A*.2);
  for(j=-l;j<=l;j+=.8){q=br*Math.cos(j/l*1.45);for(var e=-q;e<=q;e+=.8){var X=x+j*c-e*d,Y=y+j*d+e*c*.8;hell(X+1,Y+2,.86)}}for(j=-l;j<=l;j+=.8){q=br*Math.cos(j/l*1.45);for(e=-q;e<=q;e+=.8){X=x+j*c-e*d;Y=y+j*d+e*c*.8;P(X,Y,f[e*c<-.4?2:e*c>1?0:1])}P(x+j*c,y+j*d,f[A3>.7?3:2])}}
 for(i=0;i<2600*dicht;i++){x=z()*W;y=380+z()*900;if(matAn(x,y)!==4)continue;a=z()*TAU;for(j=0;j<6;j++)P(x+Math.cos(a)*j,y+Math.sin(a)*j*.6,C.nadel[i&1?6:1])}
 for(i=0;i<120*dicht;i++){x=60+z()*1960;y=390+z()*880;if(matAn(x,y)>5)continue;a=z()*3-1.5;var l=14+z()*34;ast(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l*.5,3,1.4,i%3?C.eiche:C.tot,{k:i,bog:(z()-.5)*10,schatten:1,v:.55});if(i%2)ast(x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.25,x+Math.cos(a+.8)*l*.8,y+Math.sin(a+.8)*l*.4,2,1,C.eiche,{k:i,v:.6})}
 for(i=0;i<150;i++){x=60+z()*1960;y=390+z()*880;m=matAn(x,y);if(m>5)continue;if(i%3){var s=1.5+z()*3.4;schatten(x+2,y+1.5,s*1.3,s*.8,.7);klumpen(x,y,s*1.2,s*.85,C.stein,{k:i,v:.62})}else if(m===4){oval(x,y,5,3,function(a,b){P(a,b,C.nadel[((a+b)&1)+2+(b<y?2:0)])})}else{kasten(x,y,4,3,C.weg[5]);kasten(x,y-2,4,2,C.eiche[3]);P(x,y,C.weg[7]);P(x+1,y-3,C.eiche[2])}}}

// ── Horizont: Dunst zwischen Stämmen, drei Tiefen; am See oben das andere Ufer ──
function ferne(b){var s=b.seed%991,ab=b.zeit==='abend',D=ab?F('8a6a3c a9813f c99a4c e2b765 f2d288'):F('4d6a4a 65835a 82a06d a5bd86 c9d9a8'),x,y,i;
 for(y=0;y<200;y++)for(x=0;x<B0;x++){var v=.25+y/260+(rau(x/130,y/70,s)-.5)*.7;if(((x+y*.9+rau(x/60,1,s)*30)%310)<70&&b.zeit!=='nacht')v+=.12;P(x,y,T(D,v,x,y))}
 [[58,6,.0,150],[40,10,.5,168],[27,17,1,186]].forEach(function(E,t){var r=[F(ab?'8f6a3f a07848':'6c8661 7d976f'),F(ab?'69482c 7d5836':'4d6748 5d7856'),F(ab?'3f2a1b 523722 65452b':'2d4030 3a4f39 485e43')][t];
  for(i=0;i<E[0];i++){var cx=(i+hs(i,t,s))*B0/E[0],w=E[1]*(.6+hs(i,t,s+1)*.8),n=(hs(i,t,s+2)-.5)*.12;for(y=0;y<E[3];y++)for(x=-w/2;x<w/2;x++)P(cx+x+y*n,y,r[x<-w*.1?r.length-1:x>w*.25?0:r.length>2?1:0]);}
  for(x=0;x<B0;x++){var h=10+rau(x/34,t,s+3)*26+rau(x/7,t,s+4)*12;for(y=E[3]-h;y<E[3]+16;y++)P(x,y,r[y<E[3]-h+3?r.length-1:rau(x/5,y/4,t)>.6?1:0])}});
 for(i=0;i<90;i++)stempel(bueschel(84,62,i&3),(i+hs(i,3,s)*.9)*24-20,hs(i,4,s)*30-4,ab?C.laubG:C.laubE,-3+(i&1),i&2)}
// Stämme hinter der Kampffläche samt Unterholz, von hinten nach vorn
function hinten(b){var A=S.hinten.slice().sort(function(p,q){return p.y-q.y});A.forEach(function(o){var v=o.vorn,al=o.typ;schatten(o.x+40,o.y+12,v?120:80,v?20:12,.78);
  var e=al==='birke'?{b0:v?17:12,b1:v?11:8,r:C.birke,art:'birke',moos:0}:al==='tanne'?{b0:v?22:15,b1:v?15:10,r:C.tanne,art:'tanne',moos:.2}:{b0:v?36:23,b1:v?27:17,r:C.eiche,moos:.4};
  var B=Z;Z=puffer(o.x-90,Math.max(0,o.y-400),180,Math.min(o.y,400)+30);stamm(Object.assign(e,{x:o.x,y:o.y,h:o.y,k:o.k,kr:v?8:5,wurzeln:v?5:3}));var bl=o.x<1040?.7:-.7;
  if(o.gag)gag(o,o.x,o.y);else if(hs(o.k,1,1)<.8){auge(o.x-e.b0*.38,o.y-150-hs(o.k,2,1)*50,e.b0*.27,bl,e.r);if(hs(o.k,3,1)<.55)auge(o.x+e.b0*.4,o.y-150-hs(o.k,2,1)*50+hs(o.k,4,1)*7,e.b0*.25,bl,e.r)}
  umriss(2);var q=Z;Z=B;for(var y=0;y<q.h;y++)for(var x=0;x<q.b;x++){var c=q.d[y*q.b+x];if(c)P(q.x+x,q.y+y,v?c:pack((c&255)*.72+16,(c>>8&255)*.76+20,(c>>16&255)*.74+18))}});
 if(S.W===1)return;var z=H.zufall(31),L=[],i;
 for(i=0;i<44;i++)L.push([(i+z())*48,214+z()*132,z(),z()]);L.sort(function(p,q){return p[1]-q[1]});
 L.forEach(function(e,i){if(S.hinten.some(function(o){return o.gag&&Math.abs(o.x-e[0])<92}))return;if(S.R.nass(e[0],e[1])>-30||S.R.lauf&&!S.R.lauf.frei(e[0],e[1],50))return;if(e[2]<.5){var B=Z;Z=puffer(e[0]-60|0,e[1]-80|0,120,96);var r=e[3]<.12?C.laubG:C.laubE;stempel(bueschel(70,52,i&3),e[0]-16,e[1]-20,r,-2);stempel(bueschel(70,52,i+1&3),e[0]+18,e[1]-18,r,-2,1);stempel(bueschel(84,62,i+2&3),e[0],e[1]-26,r,-1);umriss(1);var q=Z;Z=B;schatten(e[0]+10,e[1]+4,58,10,.72);for(var y=0;y<q.h;y++)for(var x=0;x<q.b;x++)if(q.d[y*q.b+x])P(q.x+x,q.y+y,q.d[y*q.b+x])}else{schatten(e[0]+6,e[1]+2,34,8,.75);farn(e[0],e[1],36+e[3]*22,i)}});
 for(i=0;i<70;i++)stempel(bueschel(98,73,i&3),(i+hs(i,8,3)*.8)*31-20,hs(i,9,3)*26-14,S.art===1?C.laubB:C.laubE,-2+(hs(i,7,3)*2|0),i&2)}

// ── Was an den Eichen hängt ──
function gag(o,x,y){var i;
 if(o.gag==='kerben'){for(i=0;i<17;i++){var X=x-24+(i%6)*7+(i%6>4?-30:0),Y=y-128+Math.floor(i/6)*17;if(i%6===5){ast(X+2,Y+10,X+31,Y+2,2.4,2,C.eiche,{v:.02});continue}kasten(X,Y+hs(i,1,2)*3,2,12,C.eiche[0]);kasten(X+2,Y+1+hs(i,1,2)*3,1,11,C.eiche[8])}kasten(x-3,y-94,2,5,C.eiche[0]);ritz('fast',x,y-70,1);ast(x+18,y-58,x+27,y-38,2,1,C.eiche,{v:.02});auge(x,y-178,9,x<1040?.7:-.7,C.eiche)}
 if(o.gag==='herz'){for(i=0;i<TAU;i+=.03){var a=Math.pow(Math.sin(i),3)*27,c=-(13*Math.cos(i)-5*Math.cos(2*i)-2*Math.cos(3*i)-Math.cos(4*i))*1.6;kasten(x+a,y-104+c,2,2,C.eiche[0]);P(x+a+2,y-103+c,C.eiche[8])}ritz('herz1',x,y-121,1);kasten(x-19,y-115,38,2,C.rot[2]);ritz('plus',x,y-111,1);ritz('herz2',x,y-101,1);auge(x-11,y-170,8,x<1040?.7:-.7,C.eiche);auge(x+14,y-166,8,x<1040?.7:-.7,C.eiche)}
 if(o.gag==='zettel'){for(var j=0;j<52;j++)for(i=0;i<50;i++)if(!(i>44-hs(j>>1,1,3)*4&&j>30)&&!(j>49-hs(i>>2,2,3)*5))P(x-25+i,y-138+j-(i>>4),C.weiss[i<2||j<2?4:hs(i>>2,j>>2,4)<.12?2:3]);text('zettel1',x,y-133,1,C.rot[1],-.06);text('zettel2',x,y-121,1,TINTE,-.06);text('zettel3',x,y-108,1,C.rot[1],-.06);kasten(x-1,y-140,3,3,C.eisen[1]);
  klumpen(x+1,y-72,17,7,C.leder,{v:.6,rau:.1});klumpen(x+1,y-79,9,9,C.leder,{v:.62,rau:.06,unten:y-73});kasten(x-8,y-76,18,3,C.rot[2]);kasten(x+3,y-88,2,3,C.eisen[4]);[0,1,2].forEach(function(i){ast(x-14+i*5,y-71,x-17+i*5,y-60,1.6,1,C.leder,{v:.05})})}
 if(o.gag==='trophae'){oval(x,y-116,25,32,function(a,b,u,v,q){P(a,b,q>.84?C.holz[1]:T(C.holz,.6-u*.2+(rau(a/3,b/20,5)-.5)*.3,a,b))});klumpen(x,y-126,14,14,C.eisen,{v:.6,rau:.02,korn:.1,unten:y-116});kasten(x-14,y-118,29,4,C.stroh[3]);kasten(x-14,y-118,29,1,C.stroh[5]);kasten(x-2,y-118,4,13,C.eisen[4]);kasten(x-12,y-113,9,7,UMRISS);kasten(x+4,y-113,9,7,UMRISS);kasten(x-2,y-146,4,8,C.rot[3]);for(i=0;i<8;i++)kasten(x-14+i*4,y-147+Math.abs(i-3.5),3,4,C.rot[3+(i&1)]);kasten(x-31,y-99,62,28,C.stroh[1]);kasten(x-30,y-98,60,26,C.stroh[4]);text('jagd1',x,y-95,1,TINTE);text('jagd2',x,y-84,1,C.rot[1])}}

// ── Hohe Dinge ──
var DING={
 eiche:function(o){var r=o.gelb?C.laubG:C.laubE,bl=o.x<1040?.7:-.7,e={x:0,y:0,h:285,b0:32,b1:19,r:C.eiche,k:o.k,kr:9,wurzeln:6,moos:.45},f=o.schmal?.62:1;krone(6,-292,118*f,58,r,o.k+3,{ton:-2,n:14});stamm(e);
  ast(mitte(e,.62),-180,-88*f,-262,17,7,C.eiche,{k:o.k,bog:14});ast(mitte(e,.7),-198,84*f,-268,16,6,C.eiche,{k:o.k+1,bog:-12});if(o.k%3!==1){var sa=o.k%3?1:-1;ast(sa*12,-152,sa*(40+o.k%14),-170-o.k%9,9,4,C.eiche,{k:o.k+2})}
  if(o.gag)gag(o,0,0);else{auge(-12,-116,9,bl,C.eiche);if(o.k%3)auge(13,-112,8,bl,C.eiche);if(o.k%4===1)for(var i=0;i<4;i++)baumpilz(20,-60+i*13,15-i*2,C.pilz)}
  krone(0,-322,122*f,74,r,o.k)},
 birke:function(o){var r=o.gelb?C.laubG:C.laubB,e={x:0,y:0,h:360,b0:14,b1:6,r:C.birke,art:'birke',k:o.k,kr:10,wurzeln:3,moos:.12},bl=o.x<1040?.7:-.7,i;krone(0,-318,60,70,r,o.k+5,{ton:-2,n:9,gr:70});stamm(e);
  for(i=0;i<5;i++){var s=i&1?1:-1;ast(mitte(e,.5+i*.08),-190-i*30,s*(50-i*4),-226-i*28,6,2,C.birke,{v:.55,k:i,bog:-s*8})}auge(mitte(e,.27)-1,-96,7,bl,C.birke);auge(mitte(e,.42)+1,-152,6,bl,C.birke);krone(0,-318,68,84,r,o.k,{n:20,gr:70});
  for(i=0;i<13;i++){var x=(hs(o.k,i,7)-.5)*146,y=-262+hs(o.k,i,8)*26-Math.abs(x)*.3,l=18+hs(o.k,i,9)*30;for(var j=0;j<l;j++){P(x+Math.sin(j/9+i)*2,y+j,C.birke[0]);if(j%4===0){kasten(x+Math.sin(j/9+i)*2-2,y+j,2,2,r[3+(i&1)]);kasten(x+Math.sin(j/9+i)*2+1,y+j+2,2,2,r[5])}}}},
 tanne:function(o){var e={x:0,y:0,h:150,b0:18,b1:13,r:C.tanne,art:'tanne',k:o.k,kr:3,wurzeln:4,moos:.25};stamm(e);auge(-3,-46,7,o.x<1040?.7:-.7,C.tanne);nadeln(0,-58,364-o.k%50,100-o.k%14,o.k,17)},
 jung:function(o){kasten(-3,-26,7,27,C.tanne[3]);kasten(-3,-26,2,27,C.tanne[5]);nadeln(0,-14,142-o.k%34,44-o.k%9,o.k,10)},
 tot:function(o){var e={x:0,y:0,h:186,b0:27,b1:19,r:C.tot,k:o.k,kr:5,wurzeln:5,moos:.5},i;stamm(e);var m=mitte(e,1);for(i=0;i<7;i++){var x=m-17+i*5.6,h=8+hs(o.k,i,4)*40*(1-Math.abs(i-2.4)/6);for(var j=0;j<h;j++)for(var a=0;a<6*(1-j/h);a++)P(x+a+j*.06,-184-j,C.tot[a<2?6:a<4?4:2])}
  ast(16,-128,62,-166,11,4,C.tot,{k:o.k,bog:8});ast(48,-152,56,-184,5,2,C.tot,{k:3});ast(-15,-150,-40,-178,8,3,C.tot,{k:o.k+1});var bl=o.x<1040?.7:-.7;auge(-10,-128,8,bl,C.tot);auge(12,-126,8,bl,C.tot);
  oval(1,-86,13,21,function(x,y,u,v,q){P(x,y,q>.72?C.tot[u<0?1:5]:UMRISS)});for(i=0;i<4;i++)kasten(-7+i*5,-104+(i&1)*2,3,6,C.tot[6]);if(NACHT)[[-4,-72],[5,-70]].forEach(function(p){pilz(p[0],p[1],5,C.pilz,1,{gl:1})});for(i=0;i<3;i++)baumpilz(18,-58+i*15,18-i*3,C.pilz);farn(-30,6,22,o.k,{n:7})},
 stumpf:function(o){var i;for(i=0;i<6;i++){var w=(i/5-.5)*2;ast(w*18,-10,w*46,6+(1-Math.abs(w))*8,15,3,C.eiche,{k:o.k+i,bog:-w*4,v:.5-w*.12})}for(var y=-30;y<=4;y++){var m=27+Math.max(0,y+14)*.35;for(var x=-m;x<=m;x++){var u=x/m,n=Math.abs(rau(u*6+o.k,y/20,3)-.5);if(y>Math.sqrt(1-u*u)*7-2)continue;P(x,y,rau(u*3,y/9,o.k)>.66-(u<0?.1:0)?T(C.moos,.55-u*.25,x,y):T(C.eiche,.55-u*.3-(n<.08?.25:0),x,y))}}
  oval(0,-31,27,10,function(x,y,u,v,q){var r=Math.sqrt(q)*27+rau(u*2+5,v*2+5,o.k)*5;P(x,y,q>.86?C.eiche[2]:C.holz[(r|0)%4<1?4:v<-.2?6:7])});ast(-2,-31,17,-27,1.5,1,C.holz,{v:.1});
  if(o.k%2){ast(10,-34,36,-66,6,5,C.holz,{v:.6});ast(2,-37,17,-30,13,9,C.eisen,{v:.55});klumpen(31,-60,6,5,C.leder,{v:.62});klumpen(23,-50,6,5,C.leder,{v:.56});ast(28,-56,31,-52,2,2,C.leder,{v:.1});kasten(34,-56,4,3,C.knochen[5])}      // Axt: Die Handschuhe halten noch fest
  else{for(i=0;i<5;i++)pilz(-22+i*8,-4-(i%2)*5+3,6+(i%3)*2,C.pilz,i,{gl:1})}},
 fels:function(o){var i;klumpen(20,-13,30,20,C.stein,{k:o.k+1,v:.48,rau:.3});klumpen(-8,-25,36,31,C.stein,{k:o.k,v:.54,rau:.34});for(var x=-46;x<50;x++){var y=-70;while(y<10&&!Z.d[(y-Z.y)*Z.b+x-Z.x])y++;if(y>-4)continue;var t=(rau(x/13,o.k,7)-.2)*24;for(i=0;i<t;i++)P(x,y+i,T(C.moos,.7-i/t*.45+(rau(x/3,i/2,8)-.5)*.4,x,i))}ast(-20,-24,-6,-6,2,1,C.stein,{v:.05,wirr:4});farn(-36,8,20,o.k,{n:7})},
 // Umgestürzter Riese: Wurzelteller im Feld, Stamm liegt nach außen (s = Richtung)
 teller:function(o){var s=o.s,i,x,y;for(x=0;x<560;x++){var m=37-x*.022+(rau(x/40,1,o.k)-.5)*5,c=-46+x*.012;for(y=-m;y<=m;y++){var u=y/m,n=Math.abs(rau(x/46,Math.asin(Math.max(-1,Math.min(1,u)))*5+rau(x/30,u,3),o.k)-.5),X=s*(x+16),Y=c+y;P(X,Y,rau(x/26,u*3,o.k+2)-u*.42>.62?T(C.moos,.5-u*.3+(rau(X/3,Y/2.4,8)-.5)*.5,X,Y):T(C.eiche,.52-u*.3-u*u*.1-(n<.07?.28:0)+(rau(x/7,y/3,5)-.5)*.2,X,Y))}}
  [[120,-86,150,-150],[238,-84,214,-128]].forEach(function(p,i){ast(s*p[0],p[1]+8,s*p[2],p[3],17-i*3,8,C.eiche,{k:i,bog:6})});for(i=0;i<5;i++)baumpilz(s*(170+i*21)-6,-40+hs(i,1,2)*26,15,C.pilz);auge(s*92,-56,11,-s,C.eiche);
  for(i=0;i<22;i++){var w=i/22*TAU,l=1+hs(o.k,i,1)*.55;ast(Math.cos(w)*34,-62+Math.sin(w)*56,Math.cos(w)*52*l,Math.min(8,-62+Math.sin(w)*86*l),9,2,C.eiche,{k:i,bog:(hs(o.k,i,2)-.5)*22,wirr:5,v:.5})}
  oval(0,-62,48,74,function(x,y,u,v,q){if(q>.72+rau(x/8,y/8,4)*.35||y>6)return;P(x,y,T(C.erde,.44-u*.16-v*.22+(rau(x/6,y/5,o.k)-.5)*.55,x,y))});
  for(i=0;i<11;i++){w=i*2.4;l=.3+hs(o.k,i,5)*.5;ast(Math.cos(w)*8,-62+Math.sin(w)*10,Math.cos(w)*62*l,-62+Math.sin(w)*88*l,7,2,C.eiche,{k:i+40,bog:(hs(o.k,i,6)-.5)*30,wirr:5,v:.6})}
  for(i=0;i<7;i++)klumpen((hs(i,1,6)-.5)*56,-62+(hs(i,2,6)-.5)*96,4+hs(i,3,6)*3,4,C.stein,{k:i});schaedel(-s*13,-66,11,2);ast(-26,-80,4,-62,5,3,C.eiche,{k:77,bog:-6,v:.62});ast(-s*13+10,-90,-s*13-4,-62,4,2,C.eiche,{k:78,bog:9,v:.66})},      // die Wurzeln haben ihn behalten
 // Hochsitz auf drei Beinen, das vierte liegt daneben
 hochsitz:function(o){var i,x,y;brett(-104,8,-22,14,10,C.holz,{k:5,v:.45,rund:1});brett(44,-6,34,-206,9,C.holz,{k:3,v:.34,rund:1});
  brett(-50,-2,-38,-204,11,C.holz,{k:1,v:.52,rund:1});brett(-47,-60,42,-120,7,C.holz,{k:6,v:.42});brett(58,8,46,-200,12,C.holz,{k:2,v:.55,rund:1});brett(-46,-140,50,-88,7,C.holz,{k:7,v:.5});
  brett(-16,6,-12,-204,6,C.holz,{k:8,v:.6,rund:1});brett(16,8,16,-204,6,C.holz,{k:9,v:.6,rund:1});for(i=0;i<11;i++)if(i!==3&&i!==6)brett(-18,-14-i*18,20,-14-i*18+(i===8?9:0),5,C.holz,{k:i,v:.66,zack:2});
  for(i=0;i<9;i++)brett(-62+i*15.4,-200-i*.9,-60+i*15.4,-268-i*1.2,15,C.holz,{k:i+20,v:.44+hs(i,1,1)*.18,zack:6});brett(-70,-201,78,-210,9,C.holz,{k:41,v:.6});kasten(-38,-258,80,20,UMRISS);brett(-44,-236,48,-242,6,C.holz,{k:42,v:.72});
  [[12,-262,31,-200],[20,-262,39,-202],[28,-261,47,-204]].forEach(function(p){ast(p[0],p[1]+18,p[2],p[3]-6,3,1.5,C.holz,{v:.04})});      // Krallen, von unten nach oben
  for(i=0;i<230;i++){var t=Math.floor(i/46);x=-88+(i%46)*4+hs(i,1,8)*4;y=-318+t*11+Math.abs(x-6)*.12-x*.05;var l=16+hs(i,2,8)*9;if(hs(i,3,8)<.03)continue;for(var j=0;j<l;j++)kasten(x+(x-6)*j*.004,y+j,2,1,C.stroh[Math.max(0,Math.min(5,Math.floor(4.4-j/l*3.4+hs(i,4,8)*1.6)))])}
  schild(4,-196,112,[{s:'sitz1',g:1,h:19},{s:'sitz2',g:1,h:17,x:3,c:C.rot[1]}],{steig:-.05})}};
function nadeln(x,y,h,b,k,n){var ab=h*.93/(n-1),i,j;for(j=0;j<h*.94;j++){var m=b*Math.pow(1-j/h,.86)*.8;for(i=-m;i<=m;i++)if(rau(i/7,j/9,k)>.24+Math.abs(i/m)*.3)P(x+i,y-j+8,T(C.nadelT,.16-i/m*.1,i,j))}
 for(i=0;i<n;i++){var t=i/(n-1),yy=y-t*h*.93,w=(b*Math.pow(1-t,.84)+4)*(.9+hs(k,i,2)*.2),m=Math.ceil(w/6)+3;for(j=0;j<m;j++){var f=1-j/m,s=(j+i)&1?1:-1,L=w*(.25+f*.75)*(.84+hs(k,i*31+j,1)*.3),nei=.2+.5*hs(k,i*17+j,3)+f*.12,v0=.5+(1-f)*.16-s*.05+(t-.5)*.08;
  for(var a=0;a<=L;a+=1.5){var q=a/L,X=x+s*a,Y=yy+(1-f)*ab*.75+a*nei*(1-q*.35),l=ab*.62*(1-q*.75)*(.6+hs(k,i*7+a|0,j)*.7);P(X,Y-1,T(C.nadelT,v0+.3,X,Y));for(var e=0;e<l;e++)P(X+s*e*.45,Y+e,T(C.nadelT,v0+.18-e/l*.38+(hs(a>>1,i,j)-.5)*.16,X,Y+e))}}}
 for(i=0;i<9;i++)kasten(x-(i<5?0:1),y-h*.93-9+i,i<5?1:3,1,C.nadelT[5])}

// ── Kleinigkeiten: [Platz links, oben, Breite, Höhe, malen(k), Schattenbreite]. Flach (im Feld) und Rand (hoch, nur hinter der Kampffläche) ──
var FLACH={
 pilzring:[-52,-30,104,56,function(k){for(var i=0;i<13;i++){var w=i/13*TAU;var x=Math.cos(w)*40,y=Math.sin(w)*15;pilz(x,y+4,5+hs(k,i,1)*3,i%4?C.pilz:C.rot,i,{gl:1,punkte:!(i%4)})}},0],
 fliegenpilz:[-34,-38,104,50,function(){pilz(-10,4,15,C.rot,1,{punkte:1,gl:1});pilz(8,7,9,C.rot,2,{punkte:1,gl:1});pilz(-24,6,7,C.rot,3,{punkte:1,gl:1});ast(37,8,37,-6,3,3,C.holz);kasten(10,-32,54,27,C.weiss[3]);kasten(10,-32,54,1,C.weiss[4]);text('pilz1',37,-29,1,TINTE);text('pilz2',37,-18,1,C.rot[1])},24],
 brombeere:[-48,-40,96,52,function(k){for(var i=0;i<6;i++){var w=(i/5-.5)*2;ast(w*8,2,w*42,-4-hs(k,i,1)*8,3,1.5,C.rot,{bog:(w<0?1:-1)*(18+hs(k,i,2)*9),v:.12,f:function(x,y,t){if(hs(x|0,i,4)<.16)stempel(bueschel(14,10,i&3),x,y,C.farn,0);if(hs(x|0,i,5)<.06){oval(x,y+3,3,3,function(a,b,u,v){P(a,b,hex(u+v<-.4?'8a5c9a':'35203f'))})}}})}stueckStoff(8,-22)},34],
 ameisen:[-34,-36,68,46,function(k){for(var y=-28;y<5;y++){var m=(y+30)*.86;for(var x=-m;x<=m;x++)if(rau(x/3,y/3,k)>.1)P(x,y,T(C.nadel,.55-x/m*.24+(hs(x,y,3)-.5)*.6,x,y))}kasten(-3,-36,2,12,C.holz[6]);kasten(-3,-36,9,6,C.rot[3]);for(var i=0;i<9;i++)P(-20+i*5,-4+(i*7)%9,UMRISS);knochen(9,-8,20,-19,3)},30],      // sie haben ein Fähnchen
 stiefel:[-18,-30,44,38,function(){klumpen(6,-2,14,6,C.leder,{v:.55,rau:.05,unten:3});brett(-3,2,-4,-20,13,C.leder,{v:.5,zack:0});kasten(-10,3,27,2,C.leder[0]);kasten(-10,-22,14,3,C.leder[5]);ast(-3,-20,-1,-28,4,4,C.knochen,{v:.75});klumpen(-3,-28,3,2.4,C.knochen,{v:.8});for(var i=0;i<3;i++)kasten(0,-15+i*5,4,1,C.stroh[4])},18],
 falle:[-34,-26,74,38,function(){oval(0,0,24,9,function(x,y,u,v,q){if(q>.55)P(x,y,T(C.eisen,.45-v*.3,x,y))});for(var i=0;i<9;i++){var x=-20+i*5;ast(x,-2,x+(i-4)*.4,-12,3,1,C.eisen,{v:.7})}brett(4,2,30,-20,5,C.holz,{v:.62,zack:0});brett(22,-24,36,-14,5,C.holz,{v:.7,zack:0});for(i=0;i<5;i++)oval(-24-i*2,4+i,2,1.5,function(a,b){P(a,b,C.eisen[3])})},28],      // Bärenfalle, gefangen: eine Krücke
 korb:[-26,-26,60,38,function(){klumpen(0,-6,17,11,C.stroh,{v:.5,rau:.04,oben:-9});for(var i=0;i<20;i++){var x=-13+hs(i,1,1)*26,y=-11+hs(i,2,1)*4;oval(x,y,2.6,2.6,function(a,b,u,v){P(a,b,hex(u+v<-.3?'a878b8':i%4?'4a2a5c':'8c2430'))})}for(i=0;i<TAU/2;i+=.05)kasten(-Math.cos(i)*15,-10-Math.sin(i)*13,2,2,C.stroh[2]);for(i=0;i<6;i++)oval(20+hs(i,3,1)*10,2+hs(i,4,1)*5,2.4,2.2,function(a,b){P(a,b,hex('4a2a5c'))})},22],
 schaedelpilz:[-18,-30,38,38,function(){schaedel(0,3,11,1);pilz(3,-14,7,C.pilz,1,{gl:1});pilz(-4,-15,5,C.pilz,2,{gl:1});for(var i=0;i<9;i++)P(-10+i,-8-(i&1)*3,C.moos[5])},14],
 rippen:[-38,-24,78,34,function(){ast(-32,0,32,-2,4,3,C.knochen,{v:.62});for(var i=0;i<7;i++)ast(-24+i*8,-1,-29+i*8,-6-Math.sin(i/6*Math.PI)*4,3,1.4,C.knochen,{bog:-(9+Math.sin(i/6*Math.PI)*5),v:.72});for(i=0;i<5;i++){halme(-20+i*10,4,3,14,C.gras,i);kasten(-21+i*10,-11,3,3,i&1?C.weiss[4]:C.rot[4]);P(-20+i*10,-10,C.stroh[5])}},30],
 pfeile:[-20,-34,46,40,function(){[[-8,2,-14,-27],[2,4,3,-26],[11,1,20,-24]].forEach(function(p,i){ast(p[0],p[1],p[2],p[3],2.4,2,C.holz,{v:.7});for(var j=0;j<4;j++)kasten(p[2]-2+j*.2,p[3]-3+j*2,5,1,i===1?C.rot[4]:C.weiss[3])})},12],
 rucksack:[-28,-28,72,40,function(){klumpen(-4,-9,17,14,C.leder,{v:.52,rau:.08,unten:4});kasten(-16,-14,24,3,C.leder[1]);kasten(-6,-16,5,8,C.stroh[4]);kasten(13,-2,12,5,C.stroh[4]);kasten(13,-2,12,1,C.stroh[5]);klumpen(31,2,4,4,C.rot,{v:.6,rau:0});P(31,-3,C.moos[3]);kasten(18,5,9,3,C.weiss[3])},26],
 laterne:[-14,-28,34,36,function(){kasten(-7,-20,14,20,C.eisen[2]);kasten(-5,-17,10,14,NACHT?C.stroh[1]:C.eisen[0]);kasten(-9,-1,18,4,C.eisen[3]);kasten(-9,-22,18,3,C.eisen[4]);ast(-6,-21,6,-21,2,2,C.eisen,{bog:7,v:.6});ast(-3,-16,3,-6,1,1,C.himmel,{v:.9});kasten(10,2,3,2,C.himmel[4]);kasten(14,0,2,2,C.himmel[3])},12],
 seil:[-24,-16,54,26,function(){for(var j=0;j<4;j++)for(var a=0;a<TAU;a+=.06)kasten(Math.cos(a)*17,-j*3+Math.sin(a)*6,2,3,C.stroh[(Math.floor(a*9)&1)+2+(Math.sin(a)<0?1:0)]);ast(14,3,27,6,3,2,C.stroh,{v:.6,wirr:3})},20],
 knochenreihe:[-54,-14,108,24,function(){for(var i=0;i<9;i++)knochen(-46+i*11,4,-46+i*11+1,2-i*1.1-3,2+i*.16)},0],      // der Größe nach sortiert
 krumen:[-88,-30,176,60,function(k){for(var i=0;i<14;i++){var x=-80+i*11,y=18-i*2.4+Math.sin(i)*3;kasten(x-2,y+1,5,2,C.pilz[0]);klumpen(x,y,2.6,2,C.pilz,{v:.74,rau:.3,k:i})}klumpen(77,-12,9,5,C.pilz,{v:.05});klumpen(76,-14,8,5,C.pilz,{v:.6});kasten(70,-14,5,3,C.pilz[5])},0],
 steinturm:[-14,-32,30,40,function(k){[[0,2,11,5],[1,-6,9,5],[-1,-13,7,4],[1,-19,5,3.4],[0,-24,3,2.4]].forEach(function(p,i){klumpen(p[0],p[1],p[2],p[3],C.stein,{k:k+i,v:.6,rau:.12})})},13],
 geweih:[-34,-26,70,34,function(){[-1,1].forEach(function(s){ast(s*4,2,s*28,-16,5,2,C.knochen,{bog:-s*9,v:.6});ast(s*14,-2,s*13,-20,3,1.4,C.knochen,{v:.7});ast(s*21,-7,s*23,-22,3,1.2,C.knochen,{v:.7})});klumpen(0,2,7,4,C.knochen,{v:.55})},24],
 karte:[-44,-26,90,46,function(){for(var y=0;y<37;y++)for(var x=0;x<78;x++){if(x>74-hs(y>>1,1,1)*5||y>34-hs(x>>2,2,1)*3)continue;P(-39+x+y*.2,-21+y,C.weiss[(x%26)<1||y===18?1:x<2?4:hs(x>>2,y>>2,3)<.14?2:3])}text('karte1',-1,-18,1,TINTE);text('karte2',-1,-6,1,TINTE);ast(-30,10,18,7,1.5,1.5,C.rot,{bog:4,v:.4});ast(20,3,29,11,2.4,2.4,C.rot,{v:.5});ast(29,3,20,11,2.4,2.4,C.rot,{v:.5})},0],
 kiste:[-26,-28,58,38,function(){brett(-20,-4,20,-4,18,C.holz,{v:.5});brett(-20,-13,20,-15,4,C.holz,{v:.72});brett(-22,-15,14,-26,5,C.holz,{v:.6});kasten(-2,-9,5,6,C.stroh[4]);P(0,-7,UMRISS);klumpen(26,3,3,2,C.stroh,{v:.8,rau:0})},24],
 helm:[-20,-26,44,34,function(){klumpen(0,-4,14,13,C.eisen,{v:.55,rau:.02,korn:.12,unten:0});kasten(-16,-1,33,3,C.stroh[2]);kasten(-16,-1,33,1,C.stroh[4]);oval(0,-15,9,4,function(x,y,u,v,q){P(x,y,q>.6?C.stroh[1+(hs(x,y,1)*3|0)]:C.stroh[0])});[[-3,-16],[2,-15],[5,-17]].forEach(function(p){oval(p[0],p[1],2.4,3,function(a,b,u){P(a,b,hex(u<0?'cfe2dc':'9fbcb8'))})})},18],      // Nest im Helm
 feuer:[-40,-34,82,50,function(){for(var i=0;i<10;i++){var w=i/10*TAU;klumpen(Math.cos(w)*25,2+Math.sin(w)*9,6,4.4,C.stein,{k:i,v:.5})}ast(-13,4,12,-3,6,4,C.tot,{v:.14});ast(13,5,-10,-2,6,4,C.tot,{v:.1});ast(-27,4,-24,-26,3,3,C.holz);ast(27,4,24,-26,3,3,C.holz);ast(-28,-25,29,-26,3,3,C.holz,{v:.6});klumpen(0,-16,10,8,C.eisen,{v:.32,rau:.02,oben:-20});kasten(-1,-26,2,6,C.eisen[1]);ast(4,-20,11,-30,2,2,C.holz,{v:.8});P(3,2,C.rot[4]);P(-4,1,C.rot[3])},36],
 handschuh:[-14,-16,34,24,function(){klumpen(0,-3,8,6,C.leder,{v:.6,rau:.05});for(var i=0;i<4;i++)ast(6,-6+i*3,14,-8+i*4,3,2.4,C.leder,{v:.62});ast(-1,-7,3,-13,3,2,C.leder,{v:.7});kasten(-10,-7,4,9,C.leder[1])},12],
 hohlstamm:[-56,-34,112,46,function(k){for(var x=-46;x<42;x++)for(var y=-15;y<=15;y++){var u=y/15,X=x,Y=-13+y;P(X,Y,rau(x/14,u*3,k)-u*.4>.58?T(C.moos,.55-u*.3+(rau(X/3,Y/2.4,8)-.5)*.5,X,Y):T(C.eiche,.5-u*.32-(Math.abs(rau(x/30,u*4,k+1)-.5)<.07?.25:0),X,Y))}oval(42,-13,9,15,function(x,y,u,v,q){P(x,y,q>.62?C.holz[u<0?6:4]:NACHT&&q<.12?C.glueh[2]:UMRISS)});pilz(-20,-26,6,C.pilz,1,{gl:1});pilz(-12,-26,8,C.pilz,2,{gl:1})},48],
 speer:[-54,-18,108,28,function(){ast(-46,4,4,-4,4,4,C.holz,{v:.62});ast(12,-1,42,-8,4,4,C.holz,{v:.62});ast(42,-8,53,-11,8,1,C.eisen,{v:.75});ast(4,-4,8,-7,3,1,C.holz,{v:.9})},0],
 muenzen:[-30,-12,62,22,function(k){for(var i=0;i<8;i++){var x=-24+i*7,y=hs(k,i,1)*7-2;oval(x,y,2.6,1.8,function(a,b,u,v){P(a,b,C.stroh[v<0?5:3])})}klumpen(30,2,0,0,C.leder)},0],
 federn:[-26,-14,54,24,function(k){for(var i=0;i<6;i++){var x=(hs(k,i,1)-.5)*40,y=(hs(k,i,2)-.5)*14;ast(x-5,y,x+5,y-3,3,1,i%3?C.weiss:C.tot,{v:.7,bog:2})}},0],
 flasche:[-14,-22,40,30,function(){klumpen(-2,0,10,6,C.moos,{v:.4,rau:0,korn:.1});ast(7,-1,17,-3,5,4,C.moos,{v:.45});kasten(16,-5,3,4,C.weiss[2]);kasten(-7,-3,8,5,C.weiss[3]);P(-4,-1,C.rot[2]);P(-2,-1,C.rot[2])},12]};
function stueckStoff(x,y){for(var j=0;j<17;j++)for(var i=0;i<13;i++)if(j<16-hs(i>>1,1,3)*8)P(x+i+j*.2,y+j,(i>>1)%3?C.weiss[3]:C.rot[3])}
var RAND={
 warnung:[-100,-150,204,166,function(){brett(-52,6,-48,-118,10,C.holz,{k:3,v:.5,rund:1});brett(52,8,46,-120,10,C.holz,{k:4,v:.5,rund:1});schild(0,-138,172,[{s:'warn1',g:2,h:34},{h:40,x:4,f:function(cx,y,f){
   // Das alte Wort ist überstrichen, man sieht nur noch, dass es lang war
   for(var x=-74;x<76;x++)for(var j=-15;j<14;j++)if(Math.abs(j)<13-rau(x/5,1,3)*3&&!(x>62&&rau(x/3,j/2,4)<.6))P(cx+x,y+j+x*f,C.weiss[rau(x/22,j/2.4,5)>.62?2:3]);[-58,-31,4,33,55].forEach(function(x,i){kasten(cx+x,y+8,2,8+hs(i,2,4)*10,C.weiss[3])});text('warn2',cx,y-10,2,C.rot[1],f)}}],{steig:.02});[[-70,-60],[-63,-56],[-56,-52]].forEach(function(p){ast(p[0],-134,p[1],-70,3.4,1.4,C.holz,{v:.02})});halme(-50,8,7,16,C.gras,2);halme(52,10,7,14,C.gras,5);pilz(-36,8,8,C.rot,1,{punkte:1,gl:1})},76],
 grab:[-52,-84,104,100,function(){klumpen(0,4,44,9,C.erde,{v:.55,k:2});for(var y=-74;y<2;y++)for(var x=-36;x<=36;x++){if(y<-52&&Math.pow(x/36,2)+Math.pow((y+52)/22,2)>1)continue;P(x+y*-.05,y,rau(x/12,y/9,6)>.72?T(C.moos,.55,x,y):T(C.stein,.62-x/160+(rau(x/5,y/4,3)-.5)*.3-(x>33?.25:0),x,y))}text('grab1',2,-60,1,C.stein[0]);text('grab2',2,-48,1,C.stein[0]);text('grab3',1,-36,1,C.stein[0]);text('grab4',1,-24,1,C.stein[0]);halme(-34,6,8,16,C.gras,3);halme(34,6,6,12,C.gras,7);for(x=0;x<3;x++)kasten(-8+x*8,3,3,3,C.weiss[4])},44],
 zelt:[-84,-92,170,108,function(){for(var y=-78;y<5;y++){var m=(y+80)*.82;for(var x=-m;x<=m;x++){var u=x/m;if(x>m*.2&&x<m*.62&&rau(y/7,2,3)*12<x-m*.2){P(x,y,UMRISS);continue}P(x,y,T(C.stroh,.56-u*.26+(rau(x/14,y/20,4)-.5)*.4-(Math.abs(u+.12)<.02?.3:0),x,y))}}[[-34,-40],[-27,-42],[-20,-43]].forEach(function(p){ast(p[0]-2,p[1]-6,p[0]+16,p[1]+36,3,1.4,C.stroh,{v:.02})});ast(-4,-78,4,-90,4,3,C.holz);ast(4,-78,-5,-90,4,3,C.holz);kasten(24,-6,26,8,C.rot[2]);kasten(24,-6,26,2,C.rot[4]);ast(-68,4,-80,10,2,2,C.stroh)},76],
 speerhut:[-24,-112,50,124,function(){ast(0,6,3,-96,5,4,C.holz,{v:.6});klumpen(3,-94,18,6,C.leder,{v:.6});klumpen(3,-101,10,9,C.leder,{v:.62,unten:-95});klumpen(0,4,14,6,C.stein,{k:3});ast(-12,-62,18,-60,3,3,C.leder,{v:.3});for(var j=0;j<24;j++)for(var i=0;i<16;i++)if(j<22-hs(i>>1,4,4)*9)P(8+i+j*.1,-60+j,C.rot[2+((i>>2)&1)])},16]};
function kramliste(b){if(S.kram)return S.kram;var z=S.R.zufall(40),L=[],i,k,n=Object.keys(FLACH),fest=['fliegenpilz','karte','pilzring'];n=n.map(function(a){return[fest.indexOf(a)>=0?-1:z(),a]}).sort(function(p,q){return p[0]-q[0]}).slice(0,17).map(function(p){return p[1]});
 S.pilze=[];
 function frei(x,y,r){return S.R.nass(x,y)<-r-16&&!(b.strasse&&Math.abs(y-S.R.wegY(x))<54)&&!(S.R.lauf&&S.R.lauf.rand(x,y)<r+4)&&!S.PFU.some(function(p){return Math.hypot(p.x-x,(p.y-y)*2)<p.rx*1.3+r})&&!L.some(function(o){return Math.hypot(o.x-x,(o.y-y)*1.4)<o.r+r+22})&&!S.L.some(function(o){var M=MASSE[o.typ];return Math.hypot(o.x-x,(o.y-y)*1.3)<M[2]*.55+r+16||y<o.y+6&&y>o.y-M[1]-8&&Math.abs(o.x-x)<M[2]+r||o.typ==='teller'&&y<o.y+14+r&&y>o.y-130&&(x-o.x)*o.s>-60})}
 function dazu(a,x0,x1,y0,y1){var F=FLACH[a],r=F?F[2]/2:30;for(var j=0;j<40;j++){var x=x0+z()*(x1-x0),y=y0+z()*(y1-y0);if(!frei(x,y,r))continue;var o={x:Math.round(x),y:Math.round(y),r:r,a:a,k:Math.floor(z()*999)};L.push(o);if(/pilz|hohl/.test(a))S.pilze.push(o);return}}
 // Rand: Schild immer, dazu zwei der drei anderen, in die Lücken zwischen den vorderen Stämmen
 var R=['warnung'].concat([['grab','zelt'],['speerhut','grab'],['zelt','speerhut']][b.seed%3]);
 R.forEach(function(a,i){var x=[S.SX,S.SX2][i],w=-1;if(i>1)for(var j=0;j<90;j++){var X=250+z()*1580,q=Math.min(140,Math.abs(X-S.SX)-90,Math.abs(X-S.SX2)-30);S.hinten.forEach(function(v){if(v.vorn)q=Math.min(q,Math.abs(v.x-X))});if(S.L.some(function(o){return verdeckt(o,X,290,372,30)})||b.wasser===2&&X>1700||b.wasser===4&&X<380)q=-9;if(q>w){w=q;x=X}}L.push({x:Math.round(x),y:372,r:70,a:a,rand:1,k:3})});
 n.forEach(function(a,i){dazu(a,i<8?420:240,i<8?1660:1840,i%3?880:420,i%3?1200:700)});
 for(i=0;i<22;i++)dazu('farn',i%2?20:240,i%2?2060:1840,i%3?870:400,i%3?1270:720);for(i=0;i<5;i++)dazu(['fliegenklein','brombeere','ameisen','fliegenklein','steinturm'][i],60,2020,1100,1270);
 L=L.slice(0,60);if(!b.schnee)L.filter(function(o){return o.a==='farn'&&o.y>420&&o.y<1210&&!L.some(function(p){return p!==o&&p.y>=o.y&&p.y-o.y<60&&Math.abs(p.x-o.x)<90})}).slice(0,2).forEach(function(o){o.lebt=1});return S.kram=L}
var FARNKRAM=[-74,-62,148,76,function(k){farn(0,3,30+k%22,k,{n:7+k%4})},32],KLEINPILZ=[-22,-20,46,28,function(k){for(var i=0;i<4;i++)pilz(-12+i*8,2+(i&1)*4,5+hs(k,i,1)*5,k&1?C.pilz:C.rot,i,{gl:1,punkte:!(k&1)})},16];

function an(b,h){H=h;hs=h.hs;rau=h.rau;SN=b.schnee?1:0;NACHT=b.zeit==='nacht'?1:0;szene(b);kramliste(b)}
G.AT3KAMPFKARTE.melde({id:'wald',weg:{farbe:'4a3524 5d4530 72563c 876849 9b7b57 af8f68 c1a37c d2b893'.split(' ')},
 dinge:function(b){return szene(b).L},
 ferne:function(g,b,h){an(b,h);Z=puffer(0,0,B0,1440);ferne(b)},
 boden:function(g,b,h){an(b,h);boden(g,b);hinten(b);g.putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),B0,1440),0,0);Z=null;MAT=null},
 male:function(g,o,b,h){an(b,h);var u=Math.min(160,o.mh>>2),y0=u-o.mh;stueck(g,-(o.mb>>1),y0,o.mb,o.mh,function(){DING[o.typ](o)},2,/eiche|birke|tanne/.test(o.typ)?24:13)},
 kram:function(b,h){an(b,h);return kramliste(b).filter(function(o){return!o.lebt}).map(function(o){var F=o.rand?RAND[o.a]:o.a==='farn'?FARNKRAM:o.a==='fliegenklein'?KLEINPILZ:FLACH[o.a];return{x:o.x,y:o.y,male:function(g){if(F[5]){h.ellipse(g,F[5]*.3,3,F[5],Math.max(4,F[5]*.26),'rgba(14,10,18,.32)')}stueck(g,F[0]-4,F[1]-4,F[2]+8,F[3]+8,function(){F[4](o.k)},/krumen/.test(o.a)?0:/farn|muenzen|federn|rippen|pfeile/.test(o.a)?1:2,o.a==='farn'?4:5,o.a==='farn'?UGRUEN:0)}}})},
 // Vordergrund: Farne, Brombeeren, Laub und eine Wurzel, dunkler als die Spielfläche
 vorn:function(g,b,h){an(b,h);var z=h.zufall(50),i,x;stueck(g,0,1290,B0,150,function(){for(x=0;x<B0;x++){var t=1440-(b.wasser===3?4:16)-rau(x/90,1,51)*26-rau(x/11,2,52)*9;for(var y=t|0;y<1440;y++)P(x,y,T(C.moos,.3-(y-t)/60+(rau(x/4,y/3,53)-.5)*.4,x,y))}
   for(i=0;i<34;i++){x=(i+z())*62;var a=z(),y=1446-z()*10;if(b.wasser===3?a<.97:a<.2){for(var j=0;j<9;j++)halme(x+j*4,y,3,46+z()*46,C.gras,i*9+j);continue}if(a<.62)farn(x,y,56+z()*52,i,{n:9});else if(a<.86){stempel(bueschel(112,83,i&3),x,y-22,z()<.2?C.laubG:C.laubE,-2);stempel(bueschel(84,62,i+1&3),x+40,y-12,C.laubE,-2)}else for(j=0;j<3;j++)pilz(x+j*17,y-6,13+j%2*8,C.rot,j,{punkte:1,gl:1})}
   for(i=0;i<Z.d.length;i++){var c=Z.d[i];if(c)Z.d[i]=pack((c&255)*.7,(c>>8&255)*.72,(c>>16&255)*.78)}},2,4)},
 licht:function(b){var q=[],s=szene(b);if(b.zeit==='tag')return{};kramliste(b);
  if(b.zeit==='abend'){[380,900,1420,1900].forEach(function(x,i){q.push({x:x,y:250+i%2*330,r:420,farbe:[1,.5,.2],kraft:.3})});return{farbe:[.94,.7,.56],quellen:q}}
  s.pilze.slice(0,9).forEach(function(o){q.push({x:o.x,y:o.y-8,r:o.a==='pilzring'?150:105,farbe:[.3,.8,.68],kraft:.75})});s.L.forEach(function(o){if(o.typ==='tot')q.push({x:o.x,y:o.y-95,r:120,farbe:[.3,.8,.68],kraft:.6})});return{farbe:[.46,.56,.98],quellen:q}},
 // Bewegt: Blätter fallen (vor den Figuren), Farn wippt, Lichtflecken wandern (nachts Sporen über den Pilzen)
 leben:function(b,h){an(b,h);var L=[],i,z=h.zufall(60),fr=kramliste(b).filter(function(o){return o.lebt});function setz(g,x0,y0,w,hh,f,u,uf){stueck(g,0,0,w,hh,f,u,0,uf)}
  if(!b.schnee)for(i=0;i<2;i++)(function(i){var r=[C.laubG,C.laubE,C.laubG,C.rot][i];L.push({x:480+i*820+Math.floor(z()*90),y:420+Math.floor(z()*420),b:40,h:96,n:14,fps:9,pause:2+z()*4,vorn:true,male:function(g,k){var t=k/13;if(k===13)return;var x=20+Math.sin(t*9+i)*13,y=5+t*85,w=Math.cos(t*9+i);setz(g,0,0,40,96,function(){ast(x-w*4,y-Math.abs(w)*2,x+w*4,y+Math.abs(w)*2,w*w>.3?4:2,1,r,{v:.62})},1)}})})(i);
  fr.forEach(function(o,j){L.push({x:o.x-72,y:o.y-62,b:144,h:72,n:6,fps:4,pause:1+j,male:function(g,k){setz(g,0,0,144,72,function(){farn(72,65,30+o.k%22,o.k,{n:7+o.k%4,wind:[0,2,4,5,4,2][k]})},1,UGRUEN)}})});
  if(b.zeit==='nacht')S.pilze.slice(0,2).forEach(function(o){L.push({x:o.x-35,y:o.y-70,b:70,h:64,n:8,fps:5,hell:true,vorn:true,male:function(g,k){for(var i=0;i<6;i++){var t=((k+i*3)%8)/8;h.R(g,12+hs(o.k,i,1)*46+Math.sin(t*6+i)*3,60-t*56,2,2,t>.7?'#3f9486':'#95dfc8')}}})});
  else for(i=0;i<1;i++)(function(i){L.push({x:820+Math.floor(z()*340),y:900,b:104,h:44,n:8,fps:3,hell:true,male:function(g,k){var w=Math.sin(k/8*TAU);for(var y=0;y<44;y+=2)for(var x=0;x<104;x+=2){var u=(x-52-w*8)/42,v=(y-22)/20;if(u*u+v*v<1&&rau((x-w*8)/14,(y+w*3)/9,70+i)>.6)h.R(g,x,y,2,2,b.zeit==='abend'?'rgba(255,170,80,.13)':'rgba(255,240,170,.13)')}}})})(i);
  return L}});
})(typeof self!=='undefined'?self:globalThis);
