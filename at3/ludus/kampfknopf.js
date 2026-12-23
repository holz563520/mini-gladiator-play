// WAS DIE DATEI TUT: Zeichnet den Kampfknopf als Wachssiegel auf Pergament (Rückmeldung zu AW3, TURNIER_FAHRPLAN.md, freigegebener Entwurf 5). window.AT3KAMPFKNOPF. Benutzt von ludus/kampfstart.js.
// Zeichnung unverändert aus prototypes/kampfknopf/entwuerfe.js (Vergleich Punkt für Punkt in tests/at3-aw3-browser.cjs). 1 Bildpunkt = 2 CSS-Punkte, OV = Überstand rundum in Bildpunkten.
// Kleine Schritte: G=anfang({w,h,wort,en}), dann G.weiter() SCHRITTE-mal (Blatt, Wachs, Wort setzen, abzählen, Tinte; true = fertig; grund(o) macht alles auf einmal) → fertig(G,'normal'|'gedrueckt'|'gesperrt',nacht) macht daraus ein Bild → glanz(G) den Bildstreifen für den Lichtschein (erstes Bild leer).
// WORTE: Latein (gewollte Ausnahme von „Spiel nur Englisch“) und kleine englische Zeile. Schriften Almendra und Tiny5 (OFL, fonts/OFL-*.txt), bereit(basis, version) lädt sie. Nichts je Bild, nichts im Spielstand.
(function(root){
'use strict';
var D=root.document,OV=7,BILDER=10;
var WORTE=[['PUGNA!','FIGHT!'],['PUGNATE!','FIGHT, ALL OF YOU'],['AD ARMA','TO ARMS'],['IN HARENAM','INTO THE SAND'],['HOC HABET','THAT ONE LANDED'],['SINE MISSIONE','NO MERCY'],['IUGULA!','FINISH HIM'],['VAE VICTIS','WOE TO THE LOSER'],['MORITURI','ABOUT TO DIE'],['PROXIMUS!','NEXT, PLEASE'],['VALE!','FAREWELL'],['ACTUM EST','IT IS OVER']];

// ── Handwerk ──
function hex(s){return[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]}
function farben(s){return s.split(' ').map(function(x){return hex('#'+x)})}
function kl(v,a,b){return v<a?a:v>b?b:v}
function zufall(x,y,s){var n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
function rausch(x,y,s){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=zufall(i,j,s),b=zufall(i+1,j,s),c=zufall(i,j+1,s),d=zufall(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function wolke(x,y,s){return rausch(x,y,s)*.55+rausch(x*2.1,y*2.1,s+7)*.3+rausch(x*4.3,y*4.3,s+13)*.15}
// Bild als Zahlenfeld: Farbe, Deckung und L (1 = Schrift und Schwerter, bleiben nachts heller)
function Blatt(w,h){this.w=w+2*OV;this.h=h+2*OV;var n=this.w*this.h;this.f=new Float32Array(n*3);this.a=new Uint8Array(n);this.l=new Uint8Array(n);this.g=new Uint8Array(n)}
Blatt.prototype.set=function(x,y,c,l){x+=OV;y+=OV;if(x<0||y<0||x>=this.w||y>=this.h)return;var i=y*this.w+x;this.f[i*3]=c[0];this.f[i*3+1]=c[1];this.f[i*3+2]=c[2];this.a[i]=1;this.l[i]=l?1:0};
Blatt.prototype.mal=function(x,y,k){x+=OV;y+=OV;if(x<0||y<0||x>=this.w||y>=this.h)return;var i=y*this.w+x;if(!this.a[i])return;for(var q=0;q<3;q++)this.f[i*3+q]*=k};
Blatt.prototype.mix=function(x,y,c,t){x+=OV;y+=OV;if(x<0||y<0||x>=this.w||y>=this.h)return;var i=y*this.w+x;if(!this.a[i])return;for(var q=0;q<3;q++)this.f[i*3+q]+=(c[q]-this.f[i*3+q])*t};
Blatt.prototype.schein=function(x,y){x+=OV;y+=OV;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y*this.w+x]=1};
Blatt.prototype.kopie=function(){var b=Object.create(Blatt.prototype);b.w=this.w;b.h=this.h;b.f=this.f.slice();b.a=this.a.slice();b.l=this.l.slice();b.g=this.g;return b};
Blatt.prototype.umriss=function(c){var w=this.w,h=this.h,a=this.a,L=[],x,y,i;for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(a[i])continue;if(x&&a[i-1]||x<w-1&&a[i+1]||y&&a[i-w]||y<h-1&&a[i+w])L.push([x-OV,y-OV])}for(i=0;i<L.length;i++)this.set(L[i][0],L[i][1],c)};
function rampe(R,v){return R[kl(Math.floor(v*R.length),0,R.length-1)]}


// Schrift in zwei Schritten (setzen, dann mit der zurückgegebenen Funktion abzählen): groß gesetzt, auf Bildpunkte gerechnet, Kanten in drei Stufen (wie von Hand geglättet)
var MC=null;
function wortbild(txt,font,maxB,maxH,o){o=o||{};if(!MC)MC=D.createElement('canvas').getContext('2d');var g=MC,Q=8,eng=o.eng||.74,sp=o.sperr||0;
 g.font=font.replace('$','100');var m=g.measureText('HMN'),k=maxH/(m.actualBoundingBoxAscent/100),b=function(px){g.font=font.replace('$',px);return g.measureText(txt).width+sp*(txt.length-1)};
 var px=k,s=1,w=b(px);if(w>maxB){s=maxB/w;if(s<eng){px*=s/eng;s=eng;w=b(px);if(w*s>maxB)px*=maxB/(w*s)}w=b(px)}
 var W=Math.ceil(w*s)+4,cap=px*m.actualBoundingBoxAscent/100,H=Math.ceil(cap)+6,c=D.createElement('canvas');c.width=W*Q;c.height=H*Q;var q=c.getContext('2d');q.scale(Q,Q);q.translate(2,3+Math.round(cap));q.scale(s,1);q.font=font.replace('$',px);q.fillStyle='#000';
 if(o.fett){q.strokeStyle='#000';q.lineWidth=o.fett;q.lineJoin='miter'}
 var x=0;for(var i=0;i<txt.length;i++){q.fillText(txt[i],x,0);if(o.fett)q.strokeText(txt[i],x,0);x+=b1(q,txt.slice(0,i+1))-b1(q,txt.slice(0,i))+sp}
 return function(){var d=q.getImageData(0,0,c.width,c.height).data,A=new Float32Array(W*H),l=W,r=0,X,Y,u,v,n;
 for(Y=0;Y<H;Y++)for(X=0;X<W;X++){n=0;for(v=0;v<Q;v++)for(u=0;u<Q;u++)n+=d[((Y*Q+v)*c.width+X*Q+u)*4+3];n/=Q*Q*255;n=n<.24?0:n<.5?.45:n<.72?.8:1;A[Y*W+X]=n;if(n){if(X<l)l=X;if(X>r)r=X}}
 return{A:A,W:W,H:H,l:l,b:r-l+1,oben:3,cap:Math.round(cap),an:function(x,y){return x<0||y<0||x>=W||y>=H?0:A[y*W+x]}}}}
function b1(g,t){return g.measureText(t).width}
// male je Bildpunkt: f(x,y,Deckung,Wortbild,ix,iy)
function setze(w,mx,my,f){var x0=Math.round(mx-w.b/2)-w.l,y0=Math.round(my-w.cap/2)-w.oben,x,y;for(y=0;y<w.H;y++)for(x=0;x<w.W;x++)f(x0+x,y0+y,w.an(x,y),w,x,y)}

// Die Schwerter: immer dieselben (Umriss, Stahl, Gold, Holz wie at3/kampfwahl/schwerter.png, nur feiner), Spitzen oben, Griffe unten
var ST=farben('5d6f78 93a5ab c6d3d5 f4faf8'),GO=farben('8a5312 c98b22 f2c14e ffe9a0'),HO=farben('4b2a14 7a4a26 a06a3a'),DK=hex('#1d0e06');
var speicher={};
function schwerter(n){if(speicher[n])return speicher[n];var P={},hb=n>=24?2:n>=20?1.6:1.2,x,y;
 function klinge(sp){var Q={};for(y=0;y<n;y++)for(x=0;x<n;x++){var d=x-y,s=(x+y)/2/(n-1),q=null,sp0=Math.min(1,(s*(n-1)+.6)/3);   // s = 0 Spitze, 1 Knauf
   if(s<.68&&Math.abs(d)<=hb*sp0+.4)q=d<-.5?ST[3]:d>.5?ST[1]:ST[2];
   if(s>=.64&&s<.735&&Math.abs(d)<=n*.25)q=GO[s<.675?3:Math.abs(d)>n*.17?1:2];
   if(s>=.735&&s<.9&&Math.abs(d)<=1.4)q=HO[(Math.round(s*(n-1)*2)>>1)%2+(d<0?1:0)];
   if(s>=.9&&Math.abs(d)<=2.4)q=GO[d<0?3:d>1?1:2];if(q)Q[(sp?n-1-x:x)+','+y]=q}return Q}
 function auf(Q){var k;for(k in Q){var p=k.split(',').map(Number);[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){var z=(p[0]+o[0])+','+(p[1]+o[1]);if(!Q[z])P[z]=DK})}for(k in Q)P[k]=Q[k]}
 auf(klinge(false));auf(klinge(true));var L=[];for(var k in P){var p=k.split(',').map(Number);L.push([p[0],p[1],P[k]])}return speicher[n]=L}
function schwert(B,cx,cy,n,schatten){var x0=Math.round(cx-n/2),y0=Math.round(cy-n/2),L=schwerter(n);if(schatten)L.forEach(function(p){B.mal(x0+p[0]+1,y0+p[1]+2,schatten)});L.forEach(function(p){B.set(x0+p[0],y0+p[1],p[2],1);if(p[2]===ST[3]||p[2]===ST[2])B.schein(x0+p[0],y0+p[1])})}
function schloss(B,cx,cy){var Z=['..kkkkk..','.kGGGGGk.','kGkkkkkGk','kGk...kGk','kkkkkkkkk','kgggggggk','kgggkgggk','kgggkgggk','kgggggggk','kkkkkkkkk'],F={k:DK,G:hex('#d9d4c8'),g:hex('#b9b2a2')};Z.forEach(function(z,y){for(var x=0;x<z.length;x++)if(F[z[x]])B.set(cx-4+x,cy-5+y,F[z[x]],1)})}
function klein(B,txt,mx,y,c,sch){if(!txt)return;var g=MC||(MC=D.createElement('canvas').getContext('2d')),c1=D.createElement('canvas');g.font='8px "AT3 Siegelzeile"';c1.width=Math.ceil(g.measureText(txt).width)+2;c1.height=10;var q=c1.getContext('2d');q.font='8px "AT3 Siegelzeile"';q.fillText(txt,0,8);var d=q.getImageData(0,0,c1.width,10).data,x,j,x0=Math.round(mx-(c1.width-2)/2);
 for(j=0;j<10;j++)for(x=0;x<c1.width;x++)if(d[(j*c1.width+x)*4+3]>110){if(sch)B.set(x0+x,y+j-7+1,sch);B.set(x0+x,y+j-7,c,1)}}

// Maße je Höhe: Schwertgröße, Buchstabenhöhe
function mass(h){return h>=44?{n:27,s:19,k:1}:h>=36?{n:23,s:17,k:1}:{n:19,s:13,k:0}}


// Pergament: eingerissenes Blatt, rotes Wachssiegel mit den Schwertern darin, Tinte
function siegel(B,w,h,wort,en){var m=mass(h),R=farben('7d5a31 a8814c c9a56d dcbd86 ead2a0 f5e5bd'),x,y,ob=[],un=[],l=[],r=[],rand=h>=36?3:2;
 for(x=0;x<w;x++){ob[x]=rand+Math.round((rausch(x/7,1,51)-.5)*3+(zufall(x,1,52)>.86?1:0));un[x]=h-1-rand-Math.round((rausch(x/6,9,53)-.5)*3+(zufall(x,2,54)>.86?1:0))}
 [[.44,5],[.78,4],[.62,3]].forEach(function(q,i){var p=Math.round(w*q[0]);for(var k=-3;k<=3;k++)if(i%2)ob[p+k]+=Math.max(0,q[1]-Math.abs(k)*1.6)|0;else un[p+k]-=Math.max(0,q[1]-Math.abs(k)*1.6)|0});
 for(y=0;y<h;y++){l[y]=5+Math.round((rausch(y/4,3,55)-.5)*4);r[y]=w-3-Math.round((rausch(y/4,5,56)-.5)*4)}
 function in1(x,y){return x>=0&&x<w&&y>=0&&y<h&&x>=l[y]&&x<=r[y]&&y>=ob[x]&&y<=un[x]}
 // Wachs: unregelmäßiger Rand, gedrückte Mitte
 var W5=farben('3d0605 640b09 8c1410 b0221a cf3b2c ec6a52'),rr=h/2+(h>=36?2:1.5),cx=Math.round(rr+1),cy=Math.round((h-1)/2);
 function rad(a){return rr*(.93+.085*Math.sin(a*3+1)+.05*Math.sin(a*5+2.2)+.03*Math.sin(a*9))}
 // Fünf Schritte, jeder für sich kurz
 var L,Re,zwei,t,T0;
 return{sx:cx,teile:[function(){
 for(y=0;y<h;y++)for(x=0;x<w;x++){if(!in1(x,y))continue;var e=Math.min(x-l[y],r[y]-x,y-ob[x],un[x]-y),v=.86-(wolke(x/17,y/9,61)-.4)*.42-Math.max(0,5-e)*.085;if(!in1(x,y-1))v=.97;if(!in1(x,y+1)||!in1(x+1,y))v=.05;if(wolke(x/3,y/3,63)>.7)v-=.1;
  var kn=x-Math.round(w*.66)+Math.round(y*.05);if(kn===0)v-=.16;else if(kn===1)v+=.1;B.set(x,y,rampe(R,v))}
 },function(){
 for(y=-rr-5;y<=rr+5;y++)for(x=-rr-5;x<=rr+5;x++){var X=Math.round(cx+x),Y=Math.round(cy+y),d=Math.hypot(x-1,y-2);if(d<rad(Math.atan2(y-2,x-1)))B.mal(X,Y,.62)}
 for(y=-Math.ceil(rr*1.2);y<=rr*1.2;y++)for(x=-Math.ceil(rr*1.2);x<=rr*1.2;x++){var a=Math.atan2(y,x),d1=Math.hypot(x,y),ra=rad(a),inn=rr*.7,li1=(-x-y)/(d1||1)*.7071,v1;if(d1>ra)continue;
  if(d1>inn+1){var q1=(d1-inn-1)/(ra-inn-1);v1=.5+li1*(q1-.4)*.75+(q1<.4?.12:0)}else if(d1>inn-1)v1=.32-li1*.32;else v1=.42+(wolke((cx+x)/6,(cy+y)/6,71)-.5)*.2-(x+y)/inn*-.05;
  if(d1>ra-1)v1=li1>.3?.55:.06;B.set(cx+x,cy+y,rampe(W5,v1));if(d1>inn+1&&li1>.75&&Math.abs(d1-(inn+ra)/2)<1.1)B.set(cx+x,cy+y,W5[5]);if(d1>inn+1)B.schein(cx+x,cy+y)}
 var sn=Math.round(rr*1.12);sn+=sn%2?0:1;sn=Math.min(sn,m.n);schwert(B,cx,cy+.5,sn,.5);
 },function(){
 L=Math.round(cx+rr+(h>=36?5:4)),Re=w-(h>=36?10:8),zwei=en&&m.k,t=wortbild(wort,'700 $px "AT3 Siegel"',Re-L,zwei?m.s-(h>=44?3:5):m.s,{eng:.74,fett:.25}),T0=farben('1d0f08 3a2012');
 },function(){t=t();
 },function(){
 if(zwei)klein(B,en,(L+Re)/2,h-(h>=44?11:9),hex('#7a1710'));
 setze(t,(L+Re)/2,zwei?h/2-(h>=44?4:4.5):h/2-.5,function(X,Y,a,T,i,j){if(!a)return;B.mix(X,Y,T0[wolke(X/3,Y/2,81)>.6?1:0],a*.96)});
 }]}}

// ── Fertigstellen ──
function anfang(o){var B=new Blatt(o.w,o.h),i=siegel(B,o.w,o.h,o.wort,o.en),n=0;return{B:B,sx:i.sx,h:o.h,weiter:function(){i.teile[n++]();if(n<i.teile.length)return false;B.umriss(DK);return true}}}
function grund(o){var G=anfang(o);while(!G.weiter());return G}
function fertig(G,z,nacht){var B=G.B.kopie(),h=G.h,W=B.w,H=B.h,n=W*H,i,x,y,q;
 if(z==='gesperrt'){for(i=0;i<n;i++)if(B.a[i]){var ziel=(B.f[i*3]*.35+B.f[i*3+1]*.5+B.f[i*3+2]*.15)*.5+46;for(q=0;q<3;q++)B.f[i*3+q]=B.f[i*3+q]*.1+ziel*.9*[1,.97,.92][q]}schloss(B,Math.round(G.sx),Math.round(h/2)+(h>=36?2:1))}
 if(z==='gedrueckt')for(i=0;i<n*3;i++)B.f[i]*=B.l[i/3|0]?.86:.72;
 if(nacht)for(i=0;i<n;i++){var T=B.l[i]?[.93,.89,.88]:[.62,.6,.74];for(q=0;q<3;q++)B.f[i*3+q]*=T[q]}
 var c=D.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),I=g.createImageData(W,H),d=I.data,dy=z==='gedrueckt'?2:0,s=z==='gedrueckt'?1:3;
 for(y=0;y<H;y++)for(x=0;x<W;x++){i=(y*W+x)*4;var ys=y-dy,j=ys*W+x;if(ys>=0&&B.a[j]){d[i]=B.f[j*3];d[i+1]=B.f[j*3+1];d[i+2]=B.f[j*3+2];d[i+3]=255}else{for(q=1;q<=s;q++)if(ys-q>=0&&B.a[(ys-q)*W+x]){d[i]=10;d[i+1]=6;d[i+2]=8;d[i+3]=q===s?90:140;break}}}
 g.putImageData(I,0,0);return c}
function glanz(G){var B=G.B,W=B.w,H=B.h,c=D.createElement('canvas'),x,y,b,i;c.width=W*BILDER;c.height=H;var g=c.getContext('2d'),J=g.createImageData(W*BILDER,H),e=J.data;
 for(b=1;b<BILDER;b++)for(y=0;y<H;y++)for(x=0;x<W;x++){if(!B.g[y*W+x])continue;var ab=Math.abs(x+y*.6-(b/BILDER)*(W+H*.6)*1.04);if(ab<7){i=(y*W*BILDER+b*W+x)*4;e[i]=255;e[i+1]=246;e[i+2]=214;e[i+3]=ab<3?190:90}}
 g.putImageData(J,0,0);return c}
function male(o){var G=grund(o);return{c:fertig(G,o.zustand||'normal',o.nacht),glanz:(o.zustand||'normal')==='normal'?glanz(G):null}}
// Knopf in Bildpunkten für ein Fenster b × h; quer (h bis 480) ohne englische Zeile
function groesse(b,h){return h<=480?{w:130,h:28}:{w:Math.min(210,b-40>>1),h:h<=700?38:46}}
function bereit(basis,v){return Promise.all([['AT3 Siegel','almendra-700.woff2','700'],['AT3 Siegelzeile','tiny5.woff2','400']].map(function(f){return new root.FontFace(f[0],'url('+basis+f[1]+(v?'?v='+v:'')+')',{weight:f[2]}).load().then(function(s){D.fonts.add(s)})}))}
root.AT3KAMPFKNOPF={WORTE:WORTE,BILDER:BILDER,SCHRITTE:5,OV:OV,anfang:anfang,grund:grund,fertig:fertig,glanz:glanz,male:male,groesse:groesse,bereit:bereit};
})(window);
