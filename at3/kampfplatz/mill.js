// WAS DIE DATEI TUT: Kampfplatz „Bone Mill“ (KP3, Klasse 2): Achteck mit Knochengries, Mahlspuren und Rinne zur Mühle, Schindeldach hinten, Mühlsteine mit Trichter über dem Maul, drei Baustile. Läuft nur im Hintergrundkern.
// Aufbau: raenge malt Ränge, Dach, Wand und Boden in einem Durchgang Punkt für Punkt; boden legt Splitter und Kram darauf; wand baut Mühle, Türme, Tore, Schilder. Bewegtes merkt sich in wand seinen Hintergrund (merke) und malt ihn mit.
(function(){
'use strict';
var CX=1040,CY=784,RX=930,RY=540,WA=90,DB=30,DV=34,DX=34,CK=.0707,W2=Math.SQRT2,KD=7.7,OB=260;
// Baustile: m Mauerfarben, f Fuge, b Bänke, d Dach, k Grundton des Bodens
var STIL={
 stein:{m:[[196,188,174],[180,172,160],[208,200,186],[166,160,150]],f:[98,92,86],b:[[190,183,170],[176,169,157],[202,195,182]],mitte:[[186,136,78],[168,120,68],[200,150,90]],d:[[140,92,52],[122,80,46],[158,106,60],[112,104,98],[134,126,118],[104,70,42]],flick:[214,164,98],k:[206,198,180],kappe:[[196,58,40],[166,44,32],[214,80,54]]},
 lehm:{m:[[206,168,122],[196,158,112],[214,178,132],[186,148,104]],f:[138,102,68],b:[[204,166,120],[192,154,110],[212,176,130]],mitte:[[196,158,112],[184,146,102],[206,168,122]],d:[[202,168,84],[186,150,70],[214,184,104],[176,140,66]],flick:[176,52,40],k:[210,197,170],kappe:[[214,178,132],[196,158,112],[226,194,150]]},
 holz:{m:[[142,100,60],[128,88,52],[154,110,68],[114,78,46]],f:[62,42,28],b:[[172,126,76],[156,112,66],[186,138,86]],mitte:[[160,114,68],[146,102,60],[172,126,78]],d:[[190,160,70],[172,142,58],[206,178,88],[150,124,52]],flick:[120,128,58],k:[201,191,169],kappe:[[190,160,70],[172,142,58],[206,178,88]]}};
var HB=['#5a3a22','#7a5230','#96683e','#b3834f'],KN=['#8a7f6c','#b8ac94','#d8cdb4','#efe6d0'],BL=['#4a1210','#6e1a16','#8e2620'],ROT=['#7a1a16','#a82820','#c8402e'],GOLD='#d8a83c',DK='#241a14',MEHL='#efe8d8';
var P,merk={},letzte=null;
function fuss(x){var a=Math.abs(x-CX);return a<=.41421*RX?CY-RY:CY-RY*(W2-a/RX)}
function oben(x,k){var a=Math.abs(x-CX),m=CY-WA-RY-DB*k,d=CY-WA-RY*(W2+CK*k-a/RX);return Math.max(m,d)}
// Lage eines Punkts in den Rängen: n Seite (0 Mitte, 1 Schräge, 2 Flanke), k Reihe ab Wandkrone, e Abstand zur nächsten Ecke
var LA=[0,0,0];
function lage(x,y){var a=Math.abs(x-CX),v=y>=CY,b=v?y-CY:CY-y-WA,k0=(b-RY)/(v?DV:DB),k2=(a-RX)/DX,k1=(a/RX+b/RY-W2)/CK,n=0,k=k0,z=-99;
 if(k1>k){z=k;k=k1;n=1}else z=k1;if(k2>k){z=k;k=k2;n=2}else if(k2>z)z=k2;LA[0]=n;LA[1]=k;LA[2]=k-z;return LA}

// ── kleine Bilder: gezeichnet in Punkten zu px, harte Kante, dunkler Umriss, Körnung ──
function bild(H,b,h,fn,o){o=o||{};var px=o.px||2,B=Math.ceil(b/px),Z=Math.ceil(h/px),c=H.leinwand(B,Z),g=c.getContext('2d',{willReadFrequently:true});g.save();g.scale(1/px,1/px);fn(g);g.restore();
 var I=g.getImageData(0,0,B,Z),d=I.data,n=B*Z,vo=new Uint8Array(n),i,x,y;for(i=0;i<n;i++)vo[i]=d[i*4+3]>127?1:0;
 var r=o.rand===undefined?[36,26,20]:o.rand,kr=o.korn==null?.09:o.korn;
 for(y=0,i=0;y<Z;y++)for(x=0;x<B;x++,i++){var q=i*4;if(vo[i]){var m=1+(H.hs(x,y,o.s||3)-.5)*2*kr;d[q]=Math.min(252,(d[q]*m)&508);d[q+1]=Math.min(252,(d[q+1]*m)&508);d[q+2]=Math.min(252,(d[q+2]*m)&508);d[q+3]=255}
  else if(r&&((x&&vo[i-1])||(x<B-1&&vo[i+1])||(y&&vo[i-B])||(y<Z-1&&vo[i+B]))){d[q]=r[0];d[q+1]=r[1];d[q+2]=r[2];d[q+3]=255}else d[q+3]=0}
 g.putImageData(I,0,0);return c}
function lege(g,c,x,y,px){px=px||2;g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x),Math.round(y),c.width*px,c.height*px)}
function male(g,H,x,y,b,h,fn,o){lege(g,bild(H,b,h,fn,o),x,y,o&&o.px)}
function viel(g,c,p){g.fillStyle=c;g.beginPath();for(var i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.closePath();g.fill()}
function ei(g,c,x,y,a,b,w){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,w||0,0,6.2832);g.fill()}
function strich(g,c,w,p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();for(var i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.stroke()}
function re(g,c,x,y,b,h){g.fillStyle=c;g.fillRect(x,y,b,h)}
function rgb(c,m){m=m||1;return'rgb('+(c[0]*m|0)+','+(c[1]*m|0)+','+(c[2]*m|0)+')'}
// Schrift mit harter Kante (eigene Leinwand, Schwelle)
function wort(g,H,s,x,y,px,c,wo){var b=Math.ceil(s.length*px*.5)+8,k=H.leinwand(b,px+4),q=k.getContext('2d',{willReadFrequently:true});H.schrift(q,s,b/2,0,px,c,'center');var I=q.getImageData(0,0,b,px+4),d=I.data;for(var i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;q.putImageData(I,0,0);g.imageSmoothingEnabled=false;g.drawImage(k,Math.round(x-(wo==='left'?4:b/2)),Math.round(y))}

// ── Kram ──
function knochen(g,x,y,l,w,d){g.save();g.translate(x,y);g.rotate(w);d=d||5;for(var s=0;s<2;s++){var c=s?KN[2]:KN[1],o=s?-1:1;strich(g,c,d-s,[-l/2,o,l/2,o]);[-1,1].forEach(function(e){ei(g,c,e*l/2,o-d*.5,d*.62,d*.55);ei(g,c,e*l/2,o+d*.5,d*.62,d*.55)})}g.restore()}
function schaedel(g,x,y,r){ei(g,KN[1],x,y,r,r*.92);ei(g,KN[3],x-r*.12,y-r*.12,r*.84,r*.76);re(g,KN[2],x-r*.55,y+r*.5,r*1.1,r*.62);ei(g,DK,x-r*.4,y+r*.12,r*.27,r*.3);ei(g,DK,x+r*.4,y+r*.12,r*.27,r*.3);viel(g,DK,[x,y+r*.36,x-r*.13,y+r*.62,x+r*.13,y+r*.62]);for(var i=-1;i<2;i++)re(g,KN[0],x+i*r*.3-1,y+r*.78,2,r*.34)}
function rippen(g,x,y,s){for(var i=0;i<5;i++){g.strokeStyle=i%2?KN[1]:KN[2];g.lineWidth=4*s;g.beginPath();g.ellipse(x+i*9*s,y,7*s,(20-i*2)*s,0,-1.5,1.5);g.stroke()}strich(g,KN[0],5*s,[x-4*s,y,x+46*s,y])}
function helm(g,x,y,s){viel(g,'#6e6a66',[x-18*s,y+8*s,x-16*s,y-8*s,x-4*s,y-16*s,x+10*s,y-14*s,x+18*s,y-2*s,x+18*s,y+8*s]);viel(g,'#a09a92',[x-13*s,y-6*s,x-3*s,y-13*s,x+4*s,y-12*s,x-8*s,y-2*s]);re(g,'#4a4642',x-22*s,y+6*s,46*s,5*s);re(g,DK,x+2*s,y-3*s,12*s,5*s);strich(g,ROT[1],5*s,[x-14*s,y-12*s,x-2*s,y-20*s,x+12*s,y-18*s])}
function stiefel(g,x,y,s,f){g.save();g.translate(x,y);g.scale(f?-s:s,s);viel(g,'#6a4226',[-7,-22,7,-22,7,-6,18,-2,19,5,-8,5]);viel(g,'#8a5a34',[-4,-22,3,-22,3,-8,-4,-4]);re(g,'#3a2416',-8,4,28,4);re(g,'#c09050',-7,-16,14,2);re(g,'#c09050',-7,-10,14,2);g.restore()}
function laib(g,x,y,s,was){ei(g,'#8a5226',x,y,20*s,12*s);ei(g,'#c08040',x-1*s,y-2*s,17*s,9*s);for(var i=-1;i<2;i++)strich(g,'#ecc88a',2.4*s,[x+i*9*s-3*s,y-6*s,x+i*9*s+2*s,y+2*s]);if(was===1){ei(g,GOLD,x+5*s,y-5*s,4*s,4*s);ei(g,'#8a5226',x+5*s,y-5*s,1.8*s,1.8*s)}if(was===2){strich(g,KN[2],4*s,[x+8*s,y-4*s,x+16*s,y-15*s]);ei(g,KN[3],x+16*s,y-16*s,3.5*s,3*s)}}
function sack(g,x,y,b,h,o){o=o||{};var f=o.f||['#a88a5c','#c4a676','#dcc294'];viel(g,f[0],[x-b*.5,y,x-b*.55,y-h*.35,x-b*.42,y-h*.72,x-b*.16,y-h*.82,x+b*.16,y-h*.82,x+b*.42,y-h*.72,x+b*.55,y-h*.35,x+b*.5,y]);viel(g,f[1],[x-b*.44,y-h*.06,x-b*.48,y-h*.36,x-b*.36,y-h*.68,x+b*.1,y-h*.74,x+b*.3,y-h*.4,x+b*.26,y-h*.05]);viel(g,f[2],[x-b*.38,y-h*.3,x-b*.3,y-h*.62,x-b*.08,y-h*.68,x-b*.22,y-h*.3]);
 viel(g,f[1],[x-b*.13,y-h*.8,x-b*.24,y-h,x-b*.04,y-h*.94,x+b*.1,y-h,x+b*.22,y-h*.92,x+b*.12,y-h*.8]);re(g,'#6a4a2c',x-b*.17,y-h*.85,b*.34,4)}
function mehl(g,H,x,y,a,b,s){for(var i=0;i<3;i++){ei(g,['#b9b09c','#dcd4c2',MEHL][i],x-i*a*.06,y-i*b*.2,a*(1-i*.17),b*(1-i*.22))}var z=H.zufall(s||9);for(i=0;i<a;i++){var w=z()*6.28,r=.8+z()*.5;re(g,z()<.5?'#dcd4c2':'#efe8d8',x+Math.cos(w)*a*r,y+Math.sin(w)*b*r,2,2)}}
// Brettertafel mit ungleichen Enden, Nägeln und harter Schrift; m = Schräge der Wand
function tafel(g,H,x,y,b,h,zeilen,o){o=o||{};var m=o.m||0,px=o.px||16,f=o.f||['#c8a468','#b89258','#d4b278'],n=Math.max(2,Math.round(h/18));g.save();g.transform(1,m,0,1,x,y);
 male(g,H,-12,-12,b+24,h+30,function(q){q.translate(12,12);re(q,'rgba(36,26,20,1)',4,6,b-4,h-2);for(var i=0;i<n;i++){var z=h/n,l=H.hs(i,b,5)*8-4,r=H.hs(i,b,6)*8-4;re(q,f[i%3],l,i*z,b-l+r,z);re(q,'#8a6638',l,i*z+z-2,b-l+r,2);for(var j=0;j<4;j++)re(q,'#a8844c',l+H.hs(i,j,8)*b*.8,i*z+4+H.hs(i,j,9)*(z-8),14+H.hs(j,i,3)*22,2);re(q,'#4a3420',l+5,i*z+z/2-2,3,3);re(q,'#4a3420',b+r-8,i*z+z/2-2,3,3)}},{s:b|0});
 var zh=px*.86,y0=(h-zeilen.length*zh)/2-px*.06;zeilen.forEach(function(t,i){wort(g,H,t,b/2,y0+i*zh,px,o.c||'#2a1a10')});g.restore()}

// ── ein Durchgang: Ränge, Dach, Wand, Boden ──
function malen(g,H){var B=2080,Z=1940,hs=H.hs,rau=H.rau,st=H.stil,c=g.canvas,I=g.createImageData(B,Z),D=new Uint32Array(I.data.buffer),F=new Float64Array(4),sd=H.seed%997,holz=st==='holz',lehm=st==='lehm',GL=H.w.kp9,GK=GL&&P.k.map(function(v){return v*.965});
 // grobe Rauschkarten vorab (spart Zeit): jede vierte Zeile und Spalte
 function karte(sx,sy,k){var a=new Float32Array(521*486);for(var j=0,i=0;j<486;j++)for(var q=0;q<521;q++,i++)a[i]=rau(q*4/sx+40,j*4/sy+40,k);return a}
 var G1=karte(150,92,3+sd),G2=karte(34,24,5+sd),G3=karte(300,170,8+sd);function L(K,x,y){return K[(y>>2)*521+(x>>2)]}
 function setz(p,l){F[0]=p[0];F[1]=p[1];F[2]=p[2];F[3]=l}
 // Bruchstein, Lehmputz oder Palisade; s entlang, z Höhe
 function mauer(s,z,k,hoch){var j,i,u,v,h;
  if(holz){i=Math.floor(s/23);u=(s-i*23)/23;h=hs(i,k,31);setz(P.m[(h*4)|0],.66+.5*Math.sin(Math.PI*Math.min(1,u*1.02))-(u>.62?.16:0));if(u<.07)setz(P.f,1);else if(hs((s/3)|0,(z/19)|0,k+2)<.16)F[3]*=.84;v=hoch*(.38+.2*hs(i,1,k));if(Math.abs(z-hoch*.62)<5){setz([172,140,84],((s+z*2)&7)<3?.72:1)}else if(hs(i,3,k)<.13&&Math.abs(z-v)<5&&Math.abs(u-.45)<.18)F[3]*=.62;return}
  if(lehm){h=rau(s/40,z/22,k);if(h>.66){j=Math.floor(z/13);i=Math.floor((s+(j&1)*15)/30);setz(P.m[(hs(i,j,k)*4)|0],.82);if(z-j*13<2||(s+(j&1)*15)-i*30<2)setz(P.f,.9)}else{setz(P.m[2],.9+.16*rau(s/9,z/7,k+3));if(h>.635)F[3]*=.8;if(rau(s/55,z/60,k+9)>.74&&((s+rau(z/9,1,k)*12)%97|0)<2)F[3]*=.68}return}
  j=Math.floor(z/19+hs((s/190)|0,2,k)*.6);u=s+hs(j,7,k)*60;i=Math.floor(u/36);v=u-i*36;var w=36*(.35+.5*hs(i,j,k+4));if(v>w){v-=w;i=i*2+1;w=36-w}else i*=2;var zz=z/19+hs((s/190)|0,2,k)*.6-j;h=hs(i,j,k+1);setz(P.m[(h*4)|0],.86+.2*hs(j,i,k+2));if(v<2||zz<.11)setz(P.f,1);else if(v<4||zz>.86)F[3]*=1.1;else if(v>w-3||zz<.24)F[3]*=.84;else if(hs((s/2)|0,(z/2)|0,k+5)<.1)F[3]*=.9}
 var SI=0,SJ=0,SK2=0,SF=0; // letzte Schindel gemerkt
 // Dach: v Abstand zur Traufe nach oben, s entlang der Traufe
 function dach(s,v,n,k){var j,i,h,u,f;
  if(holz){i=Math.floor(s/5);h=hs(i,2,k);if(v<h*20-6)return false;j=Math.floor((v+h*16)/46);u=(v+h*16)-j*46;setz(P.d[(hs(i,j,k+1)*4)|0],.74+u/46*.36+hs(i,(v/9)|0,k)*.12);if(u<5)F[3]*=.6;if(L(G2,Math.abs(s)%2000|0,Math.abs(v)%1900|0)>.74)setz(P.flick,.8+.3*h);if(v<h*20)F[3]*=.6;return true}
  if(lehm){i=Math.floor(s/118);u=s-i*118;h=hs(i,n,k);f=h<.24?ROTT:h<.42?BLAUT:null;var rnd=10*Math.sin(u/118*Math.PI)+hs((s/4)|0,1,k)*8;if(v<14-rnd)return false;if(u<3){setz([104,72,44],.9);return true}
   if(f){setz(((u/16)|0)&1?f:[226,206,164],.94)}else{setz(P.d[(((s/9)|0)+((v/9)|0)&1)+(hs((s/9)|0,(v/9)|0,k)<.2?2:0)],((s|0)%9<1||(v|0)%9<1)?.74:.98)}F[3]*=.8+.24*Math.sin(u/118*Math.PI)+(v%74<4?-.2:0);if(v<18-rnd)F[3]*=.62;return true}
  j=Math.floor(v/21);u=v-j*21;h=hs(j,9,k)*30;i=Math.floor((s+h+(j&1)*14)/28);f=(s+h+(j&1)*14)-i*28;var q=hs(i,j,k),lang=q*7;if(j===0&&u<lang)return false;if(q<.02&&j<9){setz([48,32,22],1);return true}
  if(u<lang){j--;i=Math.floor((s+hs(j,9,k)*30+(j&1)*14)/28);q=hs(i,j,k);u=21;f=9}
  setz(P.d[(q*5.99)|0],.86+.26*hs(j,i,k+3));if(i!==SI||j!==SJ||k!==SK2){SI=i;SJ=j;SK2=k;SF=rau(i/3.4,j/3,k+7)>.76?1:rau(i/2.6,j/2,k+8)>.83?2:0}if(SF===1)setz(P.flick,.86+.16*q);else if(SF===2)setz([92,112,52],.9);if(f<2)F[3]*=.5;else if(u<lang+4)F[3]*=1.16;else if(u>18)F[3]*=.62;else if(hs((s/3)|0,j,k)<.12)F[3]*=.86;return true}
 var ROTT=[178,54,40],BLAUT=[62,104,142];
 // Lücken der Mahlspuren vorab je Ring und Winkel
 var TR=new Float32Array(74*640),TB=new Float32Array(2*640);for(var ti=0;ti<74;ti++)for(var tw=0;tw<640;tw++){TR[ti*640+tw]=rau((tw/100-3.15)*5+60,ti*.7,sd+2);if(ti<2)TB[ti*640+tw]=rau((tw/100-3.15)*4+90,ti,sd+4)}
 // zeilenweise, damit der Browser die Funktion früh schnell macht
 function zeile(by){var i0,x,X,a,r,n,k,e,q,f,s,h,z,row,y=by-OB,Y=y-CY,av=Math.abs(Y),o=by*B;for(x=0;x<B;x++,o++){X=x-CX;a=Math.abs(X);
  if(av<RY&&a<RX&&a/RX+av/RY<W2){ // Boden
   var g1=L(G1,x,by),g2=L(G2,x,by),g3=L(G3,x,by),R=Math.sqrt(X*X+Y*Y*3.069);r=R/904; // 3.069=(904/516)²
   if(GL){H.glatt(x,y,GK,F,.85);F[3]=.965;h=.5}else{setz(P.k,.93+(g1-.5)*.13+(g2-.5)*.07+(g3-.5)*.06);h=hs(x,y,17)}F[3]+=(h*16%1-.5)*.04;if(h<.05)F[3]-=.06;else if(h>.955)F[3]+=.07;
   if(GL);else if(r<1){ // Mahlspuren: Rillen im Kreis, an vielen Stellen verwischt
    var ri=Math.floor(R/13),rf=R-ri*13,w=0;h=hs(ri,1,sd);if(rf<4&&h>.3){w=Math.atan2(Y*1.752,X);if(TR[ri*640+((w+3.15)*100|0)]>.42){F[3]*=rf<2?.915:1.05}}
    // die Bahn, auf der ein Mühlstein lief: zwei Spuren mit Abdruck der Furchen
    for(q=0;q<2;q++){f=R-(q?690:530);if(f>=0&&f<44){if(!w)w=Math.atan2(Y*1.752,X);h=Math.min(1,(TB[q*640+((w+3.15)*100|0)]-.3)*5+(hs(x>>1,y>>1,18)-.5)*.3);if(h>0){F[3]*=1+h*(f<3?-.14:f>41?.07:-.05);w=w*(q?46:36)+f*.02;w-=Math.floor(w);if(f>3&&f<41&&w<.13)F[3]*=1-.06*h;w=0}}}
    // Mehlschleier in Wehen
    h=g1*.6+g2*.4+(hs(x>>1,y>>1,19)-.5)*.1;if(h>.6){F[0]+=8;F[1]+=8;F[2]+=8}}
   else{f=(r-1)*904;F[3]*=f<5?.9:f<9?1.1:1;h=Math.min(.75,.25+f/60)+(g2-.5)*.5;F[0]+=(236-F[0])*h;F[1]+=(228-F[1])*h;F[2]+=(210-F[2])*h} // zusammengefegtes Mehl in den Ecken
   // Rinne zur Mühle
   if(a<30&&y<492){f=a;if(y>462)f=Math.hypot(a,(y-462));if(f<30){if(f<17){setz([140,124,108],.86+.16*g2+(f>13?-.24:0)+(X<-9?-.12:0));h=rau(x/7,y/11,sd+6);if(h>.52){setz([128,58,50],.86+.2*h)}if(hs(x>>1,y>>1,23)<.07)setz([214,204,184],1)}else{h=(y+(X<0?17:0))%38;setz(P.m[(hs((y+(X<0?17:0))/38|0,X<0?1:2,sd)*4)|0],h<2||f<19?.55:h<4?1.08:.94);if(f>27)F[3]*=.72}}}
   // Schatten am Fuß der Wand, links breiter (Licht von links oben)
   k=Math.max(a-RX,(a/RX+av/RY-W2)*467,Y<0?av-RY:-999);h=(g2-.5)*8;if(Y<0||X<0){if(k>-9)F[3]*=.62;else if(k>-20+h)F[3]*=.76;else if(X<0&&k>-44+h||k>-30+h)F[3]*=.88}else if(k>-6)F[3]*=.7}
  else{lage(x,y);n=LA[0];k=LA[1];e=LA[2];
   if(k<0){ // Wandfläche (nur hinten sichtbar)
    z=fuss(x)-y;mauer(x+400,z,61,WA);if(z<5)F[3]*=.6;else if(z>WA-9)F[3]*=.66;if(X>380)F[3]*=.86;else if(X<-380)F[3]*=1.04;
    h=L(G2,x,by);if(z<16+h*22){f=.5;F[0]+=(226-F[0])*f;F[1]+=(218-F[1])*f;F[2]+=(200-F[2])*f} // Mehl kriecht hoch
    if(!holz&&z<44&&z>5&&h+(hs(x>>1,y>>1,19)-.5)*.12>.7){F[0]=(F[0]+110)/2;F[1]=(F[1]+30)/2;F[2]=(F[2]+24)/2}}
   else{var hinten=Y<0&&n<2,vorn=Y>=0&&n<2,k0=vorn?1.4:.65;s=n===0?x+3000:n===2?y+3000:X*(.86)+(X<0?-1:1)*(Y<0?-1:1)*Y*-.5+3000;
    if(k<(vorn?.85:k0)){ // Mauerkrone
     h=(s+20)%64;i0=Math.floor((s+20)/64);setz(P.m[(hs(i0,n,71)*4)|0],holz?.98:1.12);if(h<2)F[3]*=.6;if(k<.1)F[3]*=vorn?.62:.72;else if(k<.2)F[3]*=1.1;else if(k>k0-.12&&!vorn)F[3]*=.7;if(lehm)F[3]=.9+(F[3]-.9)*.4+.1;F[3]+=(hs(x>>1,y>>1,72)-.5)*.08;if(L(G2,x,by)>.6){F[0]=(F[0]+236)/2;F[1]=(F[1]+230)/2;F[2]=(F[2]+214)/2}}
    else if(k<k0){mauer(s,(k0-k)*DV+4,75,28);F[3]*=.62} // Rückseite der Brüstung vorne
    else{q=k-k0;row=Math.floor(q);f=q-row;
     var PB=(n===0&&hinten)||holz?P.mitte:P.b,ho=holz||(n===0&&hinten&&!lehm);
     if(e<.36&&!(n===0&&a<330&&hinten)){f=q*2-Math.floor(q*2);setz(P.b[(hs(Math.floor(q*2),n,81)*3)|0],hinten?(f<.45?.62:1.04):(f>.82?.6:.98));if(e<.0)F[3]*=.8;if(e>.3)F[3]*=.6}
     else{h=ho?74:58;i0=Math.floor((s+row*37)/h);z=s+row*37-i0*h;setz(PB[(hs(i0,row,83)*3)|0],1);
      if(hinten){if(f<.4)F[3]=f<.05?.44:.6;else if(f<.48)F[3]=1.14;else F[3]=f>.9?.72:.97}else if(vorn)F[3]=f>.88?.5:f>.8?1.14:f<.12?.78:.96;else F[3]=f<.24?.6:f<.32?1.12:f>.9?.78:.97;
      if(z<2)F[3]*=.68;if(ho&&(hs((s/17)|0,Math.floor(q*9),84)<.2))F[3]*=.9;F[3]*=.93+.14*hs(i0,row,85);
      h=n<2?hs(x>>2,y>>2,86):.5;if(h<.006)setz([222,210,184],1);else if(h>.996)setz([150,96,48],1)}
     F[3]+=(hs(x>>1,y>>1,87)-.5)*.05;
     if(hinten&&k<KD&&k>KD-2.6){h=KD-k;F[3]*=h<.18?.3:h<1?.46:h<1.7?.62:.8}
     if(hinten&&k>=KD){z=(k-KD)*(n?33:DB);if(dach(n?s*1.02:s,z,n,n?(X<0?91:93):92)){F[3]*=n?(X<0?1.08:.8):.95;if(e<.3)F[3]*=.62;else if(e<.55)F[3]*=1.16}else setz([50,34,24],.7)}}}
   if(Y<0&&y>-40&&k<4&&k>=0){f=1-Math.hypot(X/420,(y-150)/190);if(f>0&&L(G2,x,by)>.72-f*.5){h=.42;F[0]+=(236-F[0])*h;F[1]+=(230-F[1])*h;F[2]+=(214-F[2])*h}}} // Mehlstaub um die Mühle
  F[3]=Math.round(F[3]*22)/22;var rr=F[0]*F[3],gg=F[1]*F[3],bb=F[2]*F[3];D[o]=(255<<24)|((bb>255?255:bb<0?0:bb)<<16)|((gg>255?255:gg<0?0:gg)<<8)|(rr>255?255:rr<0?0:rr)}}
 for(var by=0;by<Z;by++)zeile(by);
c.getContext('2d').putImageData(I,0,0)}

// ── Mühle: Mahlteller, zwei stehende Läufer, Trichter ──
var MU={x:816,y:-84,b:448,h:238};
function laeufer(g,x,y,R,w){var i,d=.64,t=36;ei(g,'#3c3835',x-t,y,R*d,R);re(g,'#3c3835',x-t,y-R,t,R*2);
 for(i=0;i<11;i++){var u=-1+i*.2;re(g,i%3?'#5e5954':'#4c4844',x-t-R*d*Math.sqrt(Math.max(0,1-u*u))*.98,y+u*R,t+4,R*.2-2)}
 ei(g,'#48443f',x,y,R*d,R);ei(g,'#8d867c',x,y,R*d*.95,R*.95);g.save();g.translate(x,y);g.scale(d,1);
 for(i=0;i<8;i++){g.save();g.rotate(w+i*Math.PI/4);viel(g,i%2?'#a29a8e':'#979084',[0,0,R*.92,-R*.02,R*.86,R*.34,R*.64,R*.62]);strich(g,'#57524c',4,[R*.24,0,R*.9,0]);strich(g,'#6b655d',3,[R*.44,R*.12,R*.86,R*.24]);strich(g,'#6b655d',3,[R*.5,R*.3,R*.74,R*.46]);g.restore()}
 g.lineWidth=5;g.strokeStyle='#b6aea0';g.beginPath();g.arc(0,0,R*.93,2.6,4.6);g.stroke();g.strokeStyle='#b9ae9a';g.lineWidth=7;g.beginPath();g.arc(0,0,R*.9,.7,2.3);g.stroke();
 ei(g,'#4a463f',0,0,R*.25,R*.25);g.restore();ei(g,HB[0],x,y,R*.15,R*.18)}
function muehle(g,H,i){var x0=MU.x,y0=MU.y,w=-i*Math.PI/36,rt=[0,2,-2,0,2,0,-2,2,0][i%9];
 male(g,H,x0,y0,MU.b,MU.h,function(q){q.translate(-x0,-y0);
  // Teller
  re(q,rgb(P.m[1],.62),832,96,416,34);ei(q,rgb(P.m[1],.62),1040,130,208,24);for(var j=0;j<13;j++){var u=(j-6)/6.5,xx=1040+u*208;re(q,rgb(P.f),xx,104+Math.sqrt(1-u*u)*24,3,24)}
  ei(q,rgb(P.m[2]),1040,98,208,34);ei(q,'#b9ae98',1040,97,190,28);ei(q,'#dcd2bc',1034,95,176,23);
  var z=H.zufall(5);for(j=0;j<90;j++){var t=z()*6.28,r=Math.sqrt(z());re(q,z()<.3?'#a8564a':z()<.5?'#f2ead8':'#9a8f7a',1040+Math.cos(t)*r*176,97+Math.sin(t)*r*22,3,3)}
  // Königsbaum und Achse
  re(q,HB[1],1026,-30,26,126);re(q,HB[2],1030,-30,9,126);
  strich(q,HB[0],15,[862,18,1000,25]);laeufer(q,940,22,74,w);strich(q,HB[0],17,[944,22,1130,33]);strich(q,HB[2],7,[944,19,1126,30]);re(q,'#4a4642',1018,10,42,36);re(q,'#76706a',1022,13,34,7);
  laeufer(q,1152,32,74,w+.3);strich(q,HB[0],17,[1156,33,1226,38]);strich(q,HB[2],7,[1156,30,1224,35]);
  // wer nicht schnell genug war
  stiefel(q,1064,108,1,0);stiefel(q,1016,112,1,1);knochen(q,872,112,30,.3,6);
  // Trichter
  q.save();q.translate(rt,Math.abs(rt)/2);viel(q,HB[0],[966,-76,1114,-76,1064,4,1016,4]);viel(q,HB[1],[972,-70,1020,-70,1030,0,1018,0]);viel(q,HB[2],[1022,-70,1064,-70,1050,0,1034,0]);viel(q,HB[1],[1066,-70,1108,-70,1062,0,1053,0]);re(q,'#4a4642',984,-46,112,6);re(q,'#4a4642',1000,-20,80,6);re(q,HB[3],960,-80,160,9);
  re(q,HB[0],1026,2,28,14);q.restore();
  // Mehl rieselt
  for(j=0;j<14;j++){var yy=16+((j*17+i*9)%72);re(q,j%3?MEHL:'#cfc4ae',1034+((j*7)%13)+(j%2?rt:0),yy,4,7)}ei(q,MEHL,1040,92,26+rt,8)},{s:11})}

// ── Türme, Tore, Pfosten ──
function turm(g,H,x,spiegel){var st=H.stil;male(g,H,x-46,-64,92,316,function(q){q.translate(46,64);var j,i,h;
  re(q,rgb(P.m[1]),-32,30,64,214);
  if(st==='holz'){for(i=0;i<4;i++){re(q,rgb(P.m[i%4]),-32+i*16,30,16,214);re(q,rgb(P.m[i%4],1.22),-29+i*16,30,4,214);re(q,rgb(P.f),-18+i*16,30,2,214)}re(q,HB[3],-34,84,68,7);re(q,HB[3],-34,190,68,7)}
  else for(j=0;j<14;j++){var y=30+j*16,o=(j&1)*14;for(i=-1;i<3;i++){h=H.hs(i,j,x);var a=Math.max(-32,-32+i*28+o),b=Math.min(32,-4+i*28+o);if(b<=a)continue;re(q,rgb(P.m[(h*4)|0],st==='lehm'?1:1.02),a,y,b-a,16);re(q,rgb(P.f),a,y+14,b-a,2);re(q,rgb(P.f),b-2,y,2,16)}}
  q.globalAlpha=.3;re(q,'#1c120c',14,30,18,214);q.globalAlpha=1;re(q,rgb(P.m[2],1.08),-37,26,74,9);re(q,rgb(P.f),-37,35,74,3);
  // Haube
  if(st==='lehm'){for(i=0;i<4;i++)viel(q,rgb(P.kappe[i%3]),[-36+i*19,28,-36+i*19,8,-28+i*19,0,-20+i*19,8,-20+i*19,28])}
  else for(j=0;j<6;j++){var w=42-j*7,yy=20-j*12;for(i=-w;i<w;i+=11){h=H.hs(i,j,x+3);re(q,rgb(P.kappe[(h*3)|0]),i,yy-3,Math.min(11,w-i),11+h*5);re(q,rgb(P.kappe[1],.6),i,yy+7+h*4,Math.min(11,w-i),3)}}
  // rotes Banner mit Brotlaib statt Adler
  re(q,HB[0],-22,52,44,5);viel(q,ROT[1],[-18,56,18,56,18,140,9,130,0,142,-9,130,-18,140]);viel(q,ROT[2],[-18,56,-8,56,-8,131,-9,130,-18,140]);laib(q,0,86,.62);knochen(q,0,106,18,.6,4);knochen(q,0,106,18,-.6,4)},{s:x})}
function tor(g,H,x,m,name,gitter){var y=fuss(x);g.save();g.transform(1,m,0,1,x,y);
 male(g,H,-84,-92,168,98,function(q){q.translate(84,92);re(q,rgb(P.m[2],.95),-72,-86,144,86);for(var i=0;i<9;i++){var w=Math.PI+i*Math.PI/8,a=Math.cos(w),b=Math.sin(w);strich(q,rgb(P.f),3,[a*46,-36+b*36,a*66,-36+b*50])}for(i=1;i<3;i++){re(q,rgb(P.f),-72,-i*13-1,26,3);re(q,rgb(P.f),46,-i*13-1,26,3)}
  re(q,'#120d0b',-48,-36,96,36);ei(q,'#120d0b',0,-36,48,36);
  if(gitter){for(i=-40;i<=40;i+=16){var t=-36-Math.sqrt(Math.max(0,1-i*i/2304))*36;re(q,'#6a645c',i-3,t,6,-t-4);re(q,'#938b80',i-3,t,2,-t-4)}for(i=0;i<3;i++)re(q,'#57524b',-46,-56+i*20,92,5)}
  else{viel(q,HB[1],[-48,0,-48,-36,-40,-56,-26,-66,-26,0]);re(q,HB[2],-44,-40,6,40);viel(q,HB[1],[48,0,48,-36,40,-56,26,-66,26,0]);re(q,HB[0],-46,-22,20,4);re(q,HB[0],26,-22,20,4)}
  for(i=0;i<16;i++)re(q,MEHL,-70+H.hs(i,x,3)*138,-6+H.hs(i,x,4)*4,6,3)},{s:x});
 g.restore();tafel(g,H,x-74,y-WA-34-m*74,148,30,[name],{m:m,px:32,c:gitter?'#7a1a16':'#2a1a10'})}
function pfosten(g,H,x){var yo=oben(x,KD)+4,yu=oben(x,5.05);male(g,H,x-12,yo,24,yu-yo+8,function(q){var h=yu-yo;re(q,HB[1],6,0,12,h);re(q,HB[3],8,0,3,h);re(q,HB[0],15,0,3,h);viel(q,HB[2],[1,0,23,0,16,12,8,12]);re(q,rgb(P.m[0]),3,h-3,18,8)},{s:x})}
var PF=[60,200,340,480,620,745,1335,1460,1600,1740,1880,2020];

// ── Maul der Mühle mit Klappe: Lieferungen rein, Stiefel raus ──
var MA={x:966,y:152,b:148,h:136};
function maul(g,H,i){var auf=[0,.5,1,1,1,1,.6,.2][i]||0;male(g,H,MA.x,MA.y,MA.b,MA.h,function(q){q.translate(74,92);
  re(q,rgb(P.m[2],.96),-68,-66,136,66);for(var j=0;j<9;j++){var w=Math.PI+j*Math.PI/8;strich(q,rgb(P.f),3,[Math.cos(w)*44,-14+Math.sin(w)*40,Math.cos(w)*66,-14+Math.sin(w)*54])}q.save();q.beginPath();q.rect(-60,-70,120,70);q.clip();ei(q,'#160d0b',0,-14,46,38);re(q,'#160d0b',-46,-14,92,14);q.restore();
  re(q,'#3a1512',-16,-6,32,6);
  if(auf<1){var h=46*(1-auf);q.save();q.beginPath();q.ellipse(0,-14,46,38,0,0,6.3);q.rect(-46,-14,92,15);q.clip();for(j=0;j<6;j++){re(q,j%2?HB[1]:HB[2],-46+j*15.5,-52,15,h+4);re(q,HB[0],-33+j*15.5,-52,2,h+4)}re(q,'#4a4642',-46,-52+h*.3,92,6);re(q,'#4a4642',-46,-52+h*.8,92,6);q.restore()}
  if(i>1){var t=Math.min(4,i-2),yy=[-10,6,20,30,30][t];stiefel(q,2,yy,.9,0)}},{s:21});tafel(g,H,995,157,90,20,[H.t('liefer')],{px:16})}

// ── Waage ──
var WG={x:1370,y:166,b:150,h:140};
function waage(g,H,i){var w=Math.sin(i/8*6.2832)*.13+.07;male(g,H,WG.x,WG.y,WG.b,WG.h,function(q){q.translate(75,0);re(q,HB[1],-6,18,12,108);re(q,HB[3],-4,18,3,108);viel(q,HB[1],[-34,136,-26,124,26,124,34,136]);re(q,HB[2],-24,124,48,4);
  var a=Math.cos(w)*56,b=Math.sin(w)*56;strich(q,'#4a4642',9,[-a,22-b,a,22+b]);strich(q,'#8a847a',3,[-a,20-b,a,20+b]);ei(q,GOLD,0,20,8,8);
  [[-a,22-b],[a,22+b]].forEach(function(p,j){strich(q,'#57524b',2,[p[0],p[1],p[0]-15,p[1]+44]);strich(q,'#57524b',2,[p[0],p[1],p[0]+15,p[1]+44]);if(j){sack(q,p[0],p[1]+46,24,26)}else{schaedel(q,p[0]-1,p[1]+33,10)}viel(q,'#8a6a2c',[p[0]-19,p[1]+43,p[0]+19,p[1]+43,p[0]+11,p[1]+53,p[0]-11,p[1]+53]);re(q,GOLD,p[0]-19,p[1]+43,38,3)})},{s:31})}

// ── der Sack, der immer umfällt ──
var SK={x:654,y:222,b:150,h:92};
function kippsack(g,H,i){male(g,H,SK.x,SK.y,SK.b,SK.h,function(q){var w=[0,-.06,.1,.45,1,1.42,1.36,1.4,1.4,1.4,1.4][i]||0;if(i>4)mehl(q,H,108,80,[0,16,24,28,30,30][Math.min(5,i-4)],8,i);q.save();q.translate(56,82);q.rotate(w);sack(q,-22,0,44,58);q.restore()},{s:41});if(i<3)wort(g,H,H.t('sack3'),SK.x+34,SK.y+50,16,'#5a2418')}

// ── Fahnen auf den Türmen ──
function fahne(g,H,F,i){male(g,H,F.x,F.y,F.b,F.h,function(q){re(q,HB[0],6,2,5,F.h-2);ei(q,GOLD,8,5,4,4);for(var j=0;j<11;j++){var u=j/11,y=10+Math.sin(u*5-i/6*6.2832)*4*u,h=24-u*15;re(q,F.c[Math.sin(u*5-i/6*6.2832+.9)>.1?2:1],11+j*4,y+u*7,4.5,h)}},{s:51})}
var FA=[{x:776,y:-112,b:62,h:66,c:['','#2f5f86','#4f8ab4']},{x:1288,y:-112,b:62,h:66,c:['',ROT[1],ROT[2]]}];

function merke(g,H,T,n){var c=H.leinwand(T.b,T.h);c.getContext('2d').drawImage(g.canvas,T.x,T.y+OB,T.b,T.h,0,0,T.b,T.h);merk[n]=c}
function teil(H,T,n,anz,fps,pause,fn){return{x:T.x,y:T.y,b:T.b,h:T.h,n:anz,fps:fps,pause:pause,male:function(q,i){q.drawImage(merk[n],0,0);q.translate(-T.x,-T.y);fn(q,H,i)}}}

// Plätze: Reihen im Achteck, Lücken für Treppen, Mühle, Pfosten und Schilder
function frei(x,y,k,N){var a=Math.abs(x-CX);if(y<CY){if(a<318&&y<260)return true;if(k<2.2&&(Math.abs(x-360)<96||Math.abs(x-1720)<96))return true;for(var i=0;i<PF.length;i++)if(Math.abs(x-PF[i])<15&&k>3.6)return true}
 else if(y<(N?1474:1440)&&(Math.abs(x-1040)<250))return true;return false}

self.AT3KAMPFPLATZ.melde({id:'mill',
 raenge:function(g,H){P=STIL[H.stil]||STIL.stein;merk={};letzte=g.canvas;malen(g,H)},
 boden:function(g,H){var z=H.zufall(1),i,F=H.MASS.FELD,S=[];
  // alte Flecken, längst mit Mehl gestreckt: Spritzer mit Zugrichtung
  var GL=H.w.kp9;for(i=0;i<(GL?0:30);i++){var fw=z()*6.2832,fr=Math.sqrt(z())*.95,fx=F.cx+Math.cos(fw)*fr*900,fy=F.cy+Math.sin(fw)*fr*510,fz=z()*6.28,gr=.5+z()*z()*1.6;if(Math.abs(fx-CX)<80&&fy<540)continue;(function(){var c=bild(H,200,120,function(q){for(var j=0;j<46;j++){var t=z(),u=(z()-.5)*(1.1-t),d=t*70*gr;ei(q,'#8f5444',60+Math.cos(fz)*d*.9+u*34*gr,60+Math.sin(fz)*d*.5+u*26*gr,(1-t)*(3+z()*8)*gr+1,(1-t)*(2+z()*5)*gr+1)}},{rand:null,korn:.14,s:i});g.globalAlpha=.2+z()*.14;lege(g,c,fx-60,fy-60);g.globalAlpha=1})()}
  // Splitter in 14 Formen, zum Rand hin dichter, Farbe nah am Boden
  for(i=0;i<14;i++)S.push(bild(H,20,14,function(q){var a=.3+i*.45;for(var u=0;u<2;u++){var f=u?'#ddd5c2':'#978b76';q.setTransform(.5,0,0,.5,0,u?0:1);if(i<5)strich(q,f,2+i%2,[10-Math.cos(a)*5,7-Math.sin(a)*3,10+Math.cos(a)*5,7+Math.sin(a)*3]);else if(i<9)viel(q,f,[6,8,9,4+i%3,14,6,12,10]);else if(i<12){ei(q,f,10,7,2.6,2)}else{re(q,f,8,5,3,5);re(q,f,8,4,5,3)}}},{rand:null,s:i}));
  for(i=0;i<(GL?0:620);i++){var w=z()*6.2832,r=Math.pow(z(),.42),x=F.cx+Math.cos(w)*r*900,y=F.cy+Math.sin(w)*r*512;if(Math.abs(x-CX)<34&&y<500)continue;lege(g,S[(z()*14)|0],x-10,y-7)}
  // größere Reste, nur am Rand
  var rest=[[knochen,26],[knochen,34],[knochen,20]];for(i=0;i<34;i++){w=z()*6.2832;r=.86+z()*.13;x=F.cx+Math.cos(w)*r*904;y=F.cy+Math.sin(w)*r*516;if(Math.abs(x-CX)<60&&y<500)continue;(function(l,a){male(g,H,x-26,y-26,52,52,function(q){knochen(q,26,26,l,a,5)},{rand:[118,108,94],s:i})})(rest[i%3][1],z()*3.14)}
  male(g,H,300,1050,70,60,function(q){rippen(q,12,30,.9)},{rand:[110,100,86]});male(g,H,1772,1060,60,50,function(q){helm(q,30,30,1)},{rand:[92,84,74]});male(g,H,1770,560,50,46,function(q){schaedel(q,24,20,13)},{rand:[100,90,78]});
  // flache Sachen in den vorderen Ecken
  male(g,H,118,960,120,110,function(q){mehl(q,H,58,56,44,26,7);knochen(q,60,60,30,.4,6)},{rand:[150,140,122]});male(g,H,1840,950,120,110,function(q){mehl(q,H,60,60,46,28,8);viel(q,HB[1],[20,40,26,36,92,74,88,80]);viel(q,'#a89a7c',[84,66,104,74,100,92,80,84])},{rand:[150,140,122]})},
 wand:function(g,H){var T=function(n){return H.t(n)},i,m=.5806,tf=H.stil==='holz'?'#f0e2bc':'#2a1a10',rf=H.stil==='holz'?'#e0cca0':'#4a3a30';
  PF.forEach(function(x){pfosten(g,H,x)});
  // Giebelbrett mit Namen vor dem Dach
  re(g,'#2a1c14',846,-196,14,150);re(g,'#2a1c14',1220,-196,14,150);re(g,HB[1],848,-196,9,150);re(g,HB[1],1222,-196,9,150);
  tafel(g,H,824,-200,432,92,[T('titel')],{px:96,c:'#7a1a16'});male(g,H,760,-196,60,76,function(q){schaedel(q,30,34,24)});male(g,H,1260,-196,60,76,function(q){schaedel(q,30,34,24)});
  turm(g,H,784);turm(g,H,1296);
  FA.forEach(function(f,j){merke(g,H,f,'f'+j);fahne(g,H,f,0)});
  merke(g,H,MU,'mu');muehle(g,H,0);merke(g,H,MA,'ma');maul(g,H,0);
  tor(g,H,360,-m,T('rein'),false);tor(g,H,1720,m,T('zutat'),true);
  // Nischen: die Lieferanten · Brotregal
  male(g,H,654,152,92,62,function(q){re(q,HB[2],4,46,84,7);re(q,HB[0],4,52,84,4);for(i=0;i<3;i++)schaedel(q,18+i*29,28,12)});tafel(g,H,652,136,90,20,[T('ahnen')],{px:16});for(i=0;i<3;i++)wort(g,H,T('ahn'+(i+1)),673+i*29,208,16,tf);
  male(g,H,1328,166,72,50,function(q){re(q,HB[2],2,38,66,7);re(q,HB[0],2,44,66,4);laib(q,20,29,.8,1);laib(q,50,29,.8,2)});
  tafel(g,H,1330,120,128,32,[T('brot1'),T('brot2')],{px:16});
  // Schilder an den Schrägen
  tafel(g,H,450,fuss(450)-84,118,58,[T('power1'),T('power2')],{m:-m,px:32,c:'#7a1a16'});
  tafel(g,H,146,fuss(146)-74,124,42,[T('rest1'),T('rest2')],{m:-m,px:16});
  tafel(g,H,1812,fuss(1812)-76,124,42,[T('gluten1'),T('gluten2')],{m:m,px:16});
  tafel(g,H,1502,fuss(1502)-84,140,54,[T('wiegen1'),T('wiegen2')],{m:m,px:32});
  // Ecke links hinten: Mehlsäcke und der Sack, der umfällt · rechts: Waage
  male(g,H,560,230,110,110,function(q){sack(q,34,100,50,62);sack(q,80,92,48,60);sack(q,56,56,46,56)});wort(g,H,T('sack1'),592,300,16,'#5a2418');wort(g,H,T('sack2'),634,290,16,'#5a2418');
  merke(g,H,SK,'sk');kippsack(g,H,0);merke(g,H,WG,'wg');waage(g,H,0);
  // Ecke links: „Marcus“ · Ecke rechts: Stiefel
  male(g,H,112,470,130,150,function(q){sack(q,34,120,54,66);sack(q,88,132,60,72);sack(q,58,74,50,58);});tafel(g,H,152,548,92,34,[T('marcus1'),T('marcus2')],{px:16});
  male(g,H,1846,500,120,110,function(q){[[30,96,0],[60,100,1],[92,92,0],[46,76,1],[78,72,0],[62,54,1]].forEach(function(s){stiefel(q,s[0],s[1],1.05,s[2])})});tafel(g,H,1866,590,84,34,[T('schuhe1'),T('schuhe2')],{px:16});
  wort(g,H,T('ritz'),900,200,16,rf);for(i=0;i<4;i++)re(g,rf,868+i*7,184,2,13);strich(g,rf,2,[864,195,894,186]);
  // vorne auf der Rückseite der Brüstung
  tafel(g,H,820,1352,440,40,[T('motto')],{px:32})},
 vorn:function(g,H){ // Krone der vorderen Brüstung noch einmal vor den Figuren, dazu Kram obenauf
  var c=H.leinwand(2080,170),q=c.getContext('2d');q.drawImage(merk.vorn||(merk.vorn=krone(H)),0,0);g.drawImage(c,0,1192);
  male(g,H,690,1282,120,56,function(k){laib(k,30,40,1);laib(k,70,42,1,2);laib(k,50,26,.95,1)});male(g,H,1290,1270,130,70,function(k){sack(k,36,60,46,52);knochen(k,92,52,44,-.12,8)})},
 plaetze:function(H){var O=[],r,k,x,y,i,n,N=H.figur,W=N?N.weit:1;function set(x,y,r,k,g){if(N&&y>CY+200&&y-N.sitzt<CY+Math.min(RY+DV*.85,RY*(W2+CK*.85-Math.abs(x-CX)/RX)))return;      // Kopf nie unter der vorderen Mauerkrone
   if(x>14&&x<2066&&y>-240&&y<1690&&!frei(x,y,k,N))O.push({x:Math.round(x),y:Math.round(y),reihe:r,blick:Math.atan2((y-CY)/516,(x-CX)/904),hinten:y>CY+260,gross:g})}
  for(r=0;r<14;r++){k=.65+r+.78;[-1,1].forEach(function(s){ // hinten und Flanken
    if(k<KD-1.2){var ec=RX*(W2+CK*k-1-DB*k/RY),e2=RX+DX*k;for(x=14+(r%2)*12;x<ec-13;x+=27*W)set(CX+s*x,CY-WA-RY-DB*k,r,k);n=27*.82*W;for(x=ec+16;x<e2-12;x+=n)set(CX+s*x,oben(CX+x,k),r,k)}
    if(r<4){var y0=CY-WA-RY*(W2+CK*k-1-DX*k/RX),y1=CY+RY*(W2+CK*k-1-DX*k/RX);for(y=y0+22;y<y1-22;y+=(y<1040?28:34)*W)set(CX+s*(RX+DX*k),y,r,k)}
    k=(N?1.75:1.4)+r+.85;var e3=RX*(W2+CK*k-1-DV*k/RY),e4=RX+DX*k;for(x=17+(r%2)*15;x<e3-15;x+=34*W)set(CX+s*x,CY+RY+DV*k,r,k);for(x=e3+20;x<e4-14;x+=28*W)set(CX+s*x,CY+RY*(W2+CK*k-x/RX),r,k);k=.65+r+.78})}
  return O},
 leben:function(H){return[teil(H,MU,'mu',9,9,1.1,muehle),teil(H,MA,'ma',8,5,6,maul),teil(H,WG,'wg',8,5,0,waage),teil(H,SK,'sk',11,7,7,kippsack)].concat(FA.map(function(f,j){return teil(H,f,'f'+j,6,7,0,function(q,h,i){fahne(q,h,f,i)})}))}});
function krone(H){var c=H.leinwand(2080,170),q=c.getContext('2d');q.beginPath();var u=function(k){return[[CX-RX-DX*k,CY+RY*(W2-1)],[CX-RX*(W2-1),CY+RY+DV*k],[CX+RX*(W2-1),CY+RY+DV*k],[CX+RX+DX*k,CY+RY*(W2-1)]]};var a=u(0),b=u(.85).reverse();a.concat(b).forEach(function(p,i){i?q.lineTo(p[0],p[1]-1192):q.moveTo(p[0],p[1]-1192)});q.closePath();q.clip();q.drawImage(letzte,0,1192+OB,2080,170,0,0,2080,170);return c}
})();
