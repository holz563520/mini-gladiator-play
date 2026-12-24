// WAS DIE DATEI TUT: Kampfplatz „Great Amphitheatre“ (KP5, KAMPFPLATZ_FAHRPLAN.md): das prächtigste Haus der Welt, gebaut vom billigsten Anbieter. Heller Sand über Platten mit Goldring, Triumphtor, goldene Loge, Purpursegel, eine Seite im Gerüst.
// Läuft nur im Hintergrundkern über kampfplatz.js (melde). Drei Baustile: stein (Marmor und Purpur), lehm (Sandstein und blaue Glasur), holz (dunkle Bohlen und Purpur). Reines Bild, keine Spielregel.
// Aufbau: K = Kanten der Ränge als Ovale mit Höhe (Blick von Süden, hinten hoch, vorne flach) · ringe() malt sie Punkt für Punkt · boden() Platten und Sand · Dinge mit harten Kanten (R, P, O) · teil() malt Bewegtes ruhig ins Bild und merkt sich die Bilder.
(function(){
'use strict';
var CX=1040,CY=784,PI=Math.PI,FL=.571,RX=926,RY=532;
var S,H,MK,TEILE,RINGBILD;            // Farben, Hilfen, Sperrkarte für Sitzplätze, bewegte Teile, Bild der Ränge

// ── Farben je Baustil ──
var STIL={
 stein:{m:[236,226,200],m2:[214,202,174],o:[199,191,176],fuge:[158,142,114],akz:[133,61,120],akz2:[90,32,82],akzH:[178,100,160],tuch:[246,236,208],dach:[176,44,28],dach2:[118,22,18],gold:[226,174,74],gold2:[154,104,34],goldH:[255,228,142],himmel:[142,186,204],
  sand:[224,211,180],pl:[[210,201,180],[216,205,181],[203,196,181],[213,198,176]],plf:[182,169,143],ring:[133,84,118]},
 lehm:{m:[220,190,142],m2:[202,168,118],o:[206,178,134],fuge:[150,112,70],akz:[44,104,150],akz2:[22,60,98],akzH:[104,164,196],tuch:[240,232,210],dach:[48,110,152],dach2:[24,62,98],gold:[224,176,72],gold2:[150,102,34],goldH:[252,226,140],himmel:[164,196,196],
  sand:[226,207,170],pl:[[212,190,154],[218,196,158],[205,184,152],[208,180,142]],plf:[180,152,114],ring:[84,128,152]},
 holz:{m:[142,100,60],m2:[120,82,48],o:[158,118,72],fuge:[66,42,26],akz:[126,54,118],akz2:[80,28,78],akzH:[170,92,156],tuch:[222,196,140],dach:[92,66,42],dach2:[52,36,24],gold:[222,170,70],gold2:[146,98,32],goldH:[252,224,138],himmel:[150,182,180],
  sand:[220,202,166],pl:[[196,170,130],[204,178,137],[188,163,126],[199,168,126]],plf:[166,138,101],ring:[128,84,112]}};
var HOLZ=[150,104,60],HOLZ2=[98,64,36],DUNKEL=[24,17,16],TINTE='#3a2016';
function C(c,k){k=k==null?1:k;return'rgb('+Math.min(255,c[0]*k|0)+','+Math.min(255,c[1]*k|0)+','+Math.min(255,c[2]*k|0)+')'}
function mal(c,k){return[Math.min(255,c[0]*k),Math.min(255,c[1]*k),Math.min(255,c[2]*k)]}
function misch(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}

// Dasselbe ohne Speichermüll, nur für die Punkt-für-Punkt-Flächen: das Ergebnis gilt nur bis zum nächsten Bildpunkt
var VORRAT=[],VI=0;for(var vi=0;vi<32;vi++)VORRAT.push([.5,.5,.5]);
function ml(c,k){var o=VORRAT[VI=VI+1&31];o[0]=c[0]*k;o[1]=c[1]*k;o[2]=c[2]*k;return o}
function mi(a,b,t){var o=VORRAT[VI=VI+1&31];o[0]=a[0]+(b[0]-a[0])*t;o[1]=a[1]+(b[1]-a[1])*t;o[2]=a[2]+(b[2]-a[2])*t;return o}

// ── Harte Formen: Rechteck, Vieleck, Oval, Linie, Schrift ohne weiche Ränder ──
function R(g,x,y,b,h,c){g.fillStyle=typeof c==='string'?c:C(c);g.fillRect(Math.round(x),Math.round(y),Math.round(b),Math.round(h))}
function P(g,p,c){g.fillStyle=typeof c==='string'?c:C(c);var y0=1e9,y1=-1e9,n=p.length,i;for(i=1;i<n;i+=2){y0=Math.min(y0,p[i]);y1=Math.max(y1,p[i])}
 for(var y=Math.floor(y0);y<=y1;y++){var X=[],m=y+.5;for(i=0;i<n;i+=2){var ax=p[i],ay=p[i+1],bx=p[(i+2)%n],by=p[(i+3)%n];if(ay<=m&&by>m||by<=m&&ay>m)X.push(ax+(m-ay)/(by-ay)*(bx-ax))}
  X.sort(function(a,b){return a-b});for(i=0;i+1<X.length;i+=2){var l=Math.round(X[i]),r=Math.round(X[i+1]);if(r>l)g.fillRect(l,y,r-l,1)}}}
function O(g,x,y,rx,ry,c){g.fillStyle=typeof c==='string'?c:C(c);for(var j=-Math.floor(ry);j<=ry;j++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry||1))));if(w)g.fillRect(Math.round(x)-w,Math.round(y)+j,w*2,1)}}
function L(g,x0,y0,x1,y1,d,c){g.fillStyle=typeof c==='string'?c:C(c);var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n-d/2),Math.round(y0+(y1-y0)*i/n-d/2),d,d)}
function wort(s,px,c){var k=H.leinwand(4,4).getContext('2d');k.font=px+'px "AT3 Text",monospace';var b=Math.ceil(k.measureText(s).width)+2,q=H.leinwand(b,px),z=q.getContext('2d');H.schrift(z,s,1,0,px,typeof c==='string'?c:C(c),'left');
 var I=z.getImageData(0,0,b,px),d=I.data;for(var i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;z.putImageData(I,0,0);return q}
function T(g,s,x,y,px,c){var q=wort(s,px,c);g.drawImage(q,Math.round(x-q.width/2),Math.round(y));return q.width}
function sperr(x,y,b,h){MK.fillRect(x,y,b,h)}
function sperrP(p){MK.beginPath();for(var i=0;i<p.length;i+=2)MK.lineTo(p[i],p[i+1]);MK.fill()}
// Bewegtes: Untergrund merken, Bild 0 fest einmalen (so steht es im ruhigen Kampf), alle Bilder später zeichnen
function teil(g,o){var u=H.leinwand(o.b,o.h),k=u.getContext('2d');if(o.x+o.b>2080)o.b=2080-o.x;k.drawImage(g.canvas,o.x,o.y+260,o.b,o.h,0,0,o.b,o.h);
 g.save();o.mal(g,0);g.restore();TEILE.push({x:o.x,y:o.y,b:o.b,h:o.h,n:o.n,fps:o.fps,pause:o.pause,male:function(q,i){q.drawImage(u,0,0);q.save();q.translate(-o.x,-o.y);o.mal(q,i);q.restore()}})}

// ── Ränge: Kanten als Ovale (rx, Höhe z). Art: w Mauer, k Mauerkrone, s Stufe hoch, t Sitzfläche, b Zwischenmauer, g Gang, c Säulengang, d Dach ──
var K=[],BAND=[];
(function(){var rx=RX,z=0;function k(dx,dz,art,r){rx+=dx;z+=dz;K.push({rx:rx,ry:RY+(rx-RX)*FL,z:z});if(art)BAND.push({art:art,r:r})}
 k(0,0);k(0,94,'w');k(24,0,'k');for(var r=0;r<6;r++){k(0,11,'s',r);k(27,0,'t',r)}k(0,40,'b');k(20,0,'g');for(;r<10;r++){k(0,11,'s',r);k(26,0,'t',r)}k(0,54,'c');k(32,8,'d')})();
function pt(a,rx,z){var s=Math.sin(a);return[CX+Math.cos(a)*rx,CY+s*(RY+(rx-RX)*FL)-z*(.55-.45*s)]}
function wandY(x,z){var q=(x-CX)/RX,s=Math.sqrt(Math.max(0,1-q*q));return CY-RY*s-z*(.55+.45*s)}
var TREPPE=[-2.86,-2.5,-2.14,-1.8,-1.34,-1,-.64,-.28,.28,.72,2.42,2.86],BAU=[-.98,-.52];   // Aufgänge, Winkel der Baustelle
var BL=[];(function(){var s=0,v=null;for(var i=0;i<=2048;i++){var a=-PI+i/2048*2*PI,p=[Math.cos(a)*1000,Math.sin(a)*575];if(v)s+=Math.hypot(p[0]-v[0],p[1]-v[1]);BL.push(s);v=p}})();
function bogen(a){var i=(a+PI)/(2*PI)*2048|0;return BL[i<0?0:i>2048?2048:i]}

var VORNE={art:'t',r:4};
function farbe(b,a,s,t,px,x,y,vorne){if(vorne&&'bgcd'.indexOf(b.art)>=0){b=VORNE;s+=x>>9}var hs=H.hs,m,q,f=1+.09*Math.cos(a)-(vorne?.12:0),art=b.art,bau=a>BAU[0]&&a<BAU[1],holz=H.stil==='holz',lehm=H.stil==='lehm',korn=((x*73^y*151^(x*y>>3))&31)/31*.05-.025;
 if(art==='w'){var h=px,hh=94;q=0;
  if(h<9)m=ml(S.m2,h<2?.55:.78);else if(h>87)m=h>91?S.gold2:S.gold;else if(h>83)m=ml(S.m2,.62);
  else if(holz){q=s/19|0;m=ml(S.m,.84+hs(q,1,5)*.3);if(s%19<1.5)m=S.fuge;else if(hs(s/2|0,h/26|0,q)>.8)m=ml(m,.88);if(h>66&&h<72||h>18&&h<24)m=ml(S.m2,h===66||h===18?.55:.82);if((h>66&&h<72||h>18&&h<24)&&s%38<3)m=S.gold2}
  else if(lehm){q=h/12|0;var o=(s+(q&1)*14)%28;if(h>24&&h<72){m=ml(S.akz,.86+hs((s+(q&1)*14)/28|0,q,7)*.28);if(o<1.2||h%12<1.2)m=S.akz2;if(h>25&&h<31||h>65&&h<71)m=(s/9|0)%2?S.gold:S.tuch}else{m=ml(S.m,.9+hs((s+(q&1)*14)/28|0,q,7)*.16);if(o<1.2||h%12<1.2)m=S.fuge}}
  else{q=h/19|0;var o2=(s+(q&1)*26)%52,i=(s+(q&1)*26)/52|0;m=ml(S.m,.9+hs(i,q,7)*.12);if(H.rau(s/40,h/9+H.rau(s/70,h/30,4)*9,12)>.83)m=ml(m,.9);if(o2<1.4||h%19<1.3)m=S.fuge;else if(h%19<3||o2>50)m=ml(m,.92);else if(h%19>17.6)m=ml(m,1.06)
   // Marmor ist nur vorgeklebt: abgeplatzte Stellen zeigen Bretter
   var ab=H.rau(s/34,h/26,31);if(ab>.86&&h<78){m=ml(HOLZ,.7+hs(s/11|0,9,2)*.35);if(s%11<1.4)m=HOLZ2;if(ab<.872)m=ml(S.m,.62)}}
  if(h>9&&h<26&&hs(x>>1,y>>1,55)>.985)m=[122,34,26];           // alte Spritzer am Sockel
  f*=h>76&&h<84?.86:1-(1-h/hh)*.12;return ml(m,f+korn)}
 if(art==='k'){m=S.m;q=s/74|0;m=ml(m,1.04-hs(q,2,8)*.06);if(s%74<1.5)m=S.fuge;if(t<.12)m=S.goldH;else if(t<.24)m=S.gold;else if(t>.86)m=ml(S.m2,.72);return ml(m,f+korn)}
 var tr=false;if(art==='s'||art==='t'||art==='g')for(var j=0;j<TREPPE.length;j++)if(Math.abs(a-TREPPE[j])<.0165){tr=true;break}
 if(art==='s'||art==='t'){var oben=b.r>5,g=oben?S.o:S.m;q=(s+b.r*31)/62|0;var o3=(s+b.r*31)%62,ton=.93+hs(q,b.r,9)*.1;
  if(tr){m=ml(S.m,1.05);if(art==='s')m=ml(m,.74);else if(t>.46&&t<.6)m=ml(m,.7);else if(t<.12)m=ml(m,1.1);return ml(m,f+korn)}
  if(oben&&bau){m=ml(HOLZ,.78+hs(s/15|0,b.r,4)*.34);if(s%15<1.5)m=HOLZ2;return ml(m,art==='s'?.6:t>.8?.7:.95)}
  if(art==='s'){m=ml(g,.6*ton+(vorne?.1:0));if(o3<1.4)m=ml(m,.75);return ml(m,f)}
  if(b.r<2){q=(s/26|0)+b.r;if(t>.2&&t<.84&&hs(q,b.r,17)>.035){m=q%2?S.akz:S.tuch;if(s%26<1.6)m=ml(m,.7);else if(t<.34)m=ml(m,1.18);else if(t>.72)m=ml(m,.8);return ml(m,f+korn)}}
  m=ml(g,ton*(oben?.95:1));if(o3<1.4)m=ml(m,.8);if(t<.1)m=ml(m,1.1);else if(!vorne&&t>.74)m=ml(m,.8);else if(vorne&&t<.24)m=ml(m,.72);
  if(holz&&(t*33|0)%8===0)m=ml(m,.84);if(!holz&&hs(x>>1,y>>1,21)>.985)m=ml(m,.86);return ml(m,f+korn)}
 if(art==='b'){var w=s%58,hb=px;                                 // Zwischenmauer mit kleinen Bögen
  if(hb>37)m=hb>39?S.gold:S.gold2;else if(hb<4)m=ml(S.m2,.62);else{m=ml(S.m2,.94);if(lehm)m=((s/8|0)+(hb/8|0))%2?S.akz:S.akzH;if(holz&&s%14<1.4)m=S.fuge;
   var u=Math.abs(w-29),top=24-(u>8?(u-8)*1.6:0);if(u<13){m=hb<top?(hb<top-2?DUNKEL:ml(S.m2,.5)):ml(S.m,1);if(hb<top-4&&hs(s/58|0,3,3)>.72)m=ml(S.akz,u<11?(s%6<2?.62:.86):.5)}else if(u>25)m=ml(S.m,u>27.4?.72:1.04)}
  return ml(m,f+korn)}
 if(art==='g'){m=ml(S.o,.8+hs(s/40|0,3,3)*.08);if(t<.15)m=S.m;if(t>.7)m=ml(m,.7);return ml(m,f+korn)}
 if(art==='c'){var v=s%40,e=54;if(bau){m=DUNKEL;if(s%15<1)m=[40,28,22];return m}
  if(px>44)m=ml(S.m,px>52?.7:px<46?.7:1.02);else if(px<6)m=ml(S.m2,.85);else if(v<12){m=ml(S.m,v<2?.74:v<5?1.05:v<9?.94:.66);if(px>39||px<9)m=ml(S.m,.9);if(lehm&&px>18&&px<30)m=S.akz}else{m=DUNKEL;if(px>38-Math.max(0,Math.abs(v-26)-7)*1.5)m=ml(S.m2,.6);else if(px<16&&v>14&&v<38)m=ml(S.m2,.5+(v%5<2?.2:0))}
  return ml(m,f)}
 // Dach: Ziegel in Reihen, unten ausgefranst (Regel 23)
 if(bau)return null;var zr=t*32/8|0,zo=(s+(zr&1)*6)%12,zi=(s+(zr&1)*6)/12|0,zh=hs(zi,zr,41);if(t<.13+hs(zi,1,43)*.12)return zr===0&&zh>.5?ml(DUNKEL,1.3):ml(S.dach2,.7);if(zh>.965)return ml(S.dach2,.45);
 m=ml(S.dach,.78+zh*.42);if(zo<1.6)m=S.dach2;else if(t*32%8<2)m=ml(m,.66);else if(t*32%8>6)m=ml(m,1.14);if(t>.93&&hs(zi,7,2)>.35)m=S.m;return ml(m,f)}

var WO=[0,0,0],W1=[238,234,216],W2=[214,222,214];
function ringe(g){var ob0=-260;var W=2080,Z=1620,I=g.createImageData(W,Z),d=I.data,n=K.length,yb=[],yf=[],hoch=[];
 function set(x,y,c){var o=((y+260)*W+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}
 for(var x=0;x<W;x++){var dx=x+.5-CX,erst=-1,j,y;
  for(j=0;j<n;j++){var q=dx/K[j].rx,k=1-q*q;if(k<0){yb[j]=null;continue}if(erst<0)erst=j;k=Math.sqrt(k);hoch[j]=k;yb[j]=CY-K[j].ry*k-K[j].z*(.55+.45*k);yf[j]=CY+K[j].ry*k-K[j].z*(.55-.45*k)}
  // Himmel mit Wolken in Stufen, ganz außen dunkles Balkenwerk
  var oben=yb[n-1]==null?-260:Math.floor(yb[n-1]);
  for(y=-260;y<=Math.min(1359,oben+34);y++){if((x|y)&1){var hi=((y+260-(y&1))*W+x-(x&1))*4;WO[0]=d[hi];WO[1]=d[hi+1];WO[2]=d[hi+2];if(d[hi+3]&&y-(y&1)<=(x&1?ob0:oben)+34&&!(x&1&&y>=ob0)){set(x,y,WO);continue}}var w=H.rau(x/150,y/34,61)+H.rau(x/40,y/14,62)*.35;set(x,y,w>.92?W1:w>.84?W2:ml(S.himmel,.94+((y+260)/70|0)*.03))}
  ob0=oben;for(y=Math.floor(yf[n-1]);y<1360;y++){var ey=(y-CY)*1.74,re=(Math.sqrt(dx*dx+ey*ey)-1180)/27,rt=re-Math.floor(re),aw=Math.atan2((y-CY)*1.74,dx);set(x,y,farbe(VORNE,aw,bogen(aw)*1.3,rt,0,x,y,true))}
  for(j=1;j<n;j++){if(yb[j]==null)continue;var b=BAND[j-1],riser=K[j].rx===K[j-1].rx,A=K[j-1],B=K[j];
   if(riser){var u=Math.round(yb[j-1]),o=Math.round(yb[j]),a=-Math.acos(Math.max(-1,Math.min(1,dx/B.rx))),s=bogen(a)*B.rx/1000,h=B.z-A.z;for(y=o;y<u;y++){var t=(u-y)/(u-o);set(x,y,farbe(b,a,s,t,t*h|0,x,y,false))}continue}
   var innen=yb[j-1]!=null,teile=innen?[[Math.round(yb[j]),Math.round(yb[j-1]),0],[Math.round(yf[j-1]),Math.round(yf[j]),1]]:[[Math.round(yb[j]),Math.round(yf[j]),2]];
   var dA=dx*dx/(A.rx*A.rx),dB=dx*dx/(B.rx*B.rx);teile.forEach(function(T){var al=T[2]===1?.9:-.9;for(y=T[0];y<T[1]&&y<1360;y++){var ff=.55-.45*Math.sin(al),y0=y+.5-CY+A.z*ff,y1=y+.5-CY+B.z*ff,q0=Math.sqrt(dA+y0*y0/(A.ry*A.ry))-1,q1=1-Math.sqrt(dB+y1*y1/(B.ry*B.ry));al=Math.atan2((y0+y1)/2/B.ry,dx/B.rx);if(q0<0)q0=0;if(q1<0)q1=0;
     var c=farbe(b,al,bogen(al)*B.rx/1000,q0/(q0+q1||1),0,x,y,al>.12);if(c)set(x,y,c)}})}}
 // Schatten von Segeln, Mauerkrone und Rang auf die Sitze: in Stufen, nicht weich
 RINGBILD=I;var c2=H.leinwand(W,Z);c2.getContext('2d').putImageData(I,0,0);g.drawImage(c2,0,-260)}

// ── Boden: Platten in Ringen, Goldring, Sand darüber ──
var FALLEN=[[-.70,-.34],[.71,.33],[-.36,.72],[.36,-.72],[-.02,.8]],GR=542,BLATT=2.2;   // Falltüren (Anteil des Felds), Radius des Goldrings, Winkel der abgeblätterten Stelle
var TON8={stein:[1,1,1],lehm:[1.01,.98,.935],holz:[.98,.96,.94]};
function boden(g){var x0=CX-RX-2,y0=CY-RY-2,B=RX*2+4,Z=RY*2+4,c=H.leinwand(B,Z),k=c.getContext('2d'),I=k.createImageData(B,Z),d=I.data,hs=H.hs,holz=H.stil==='holz',lehm=H.stil==='lehm';
 var N=6,GB=Math.ceil(B/N)+2,GZ=Math.ceil(Z/N)+2,F1=new Float32Array(GB*GZ),i=0;
 for(var v=0;v<GZ;v++)for(var u=0;u<GB;u++,i++){var X=u*N,Y=v*N*1.7;F1[i]=H.rau(X/190,Y/190,71)*.52+H.rau(X/70+3,Y/70,72)*.3+H.rau(X/24,Y/24,73)*.18}
 var Z6=new Float32Array(65536);for(i=0;i<65536;i++)Z6[i]=hs(i&255,i>>8,99);function hz(x,y,k){return Z6[(x+k*37&255)+(y+k*91&255)*256]}
 function sand(x,y){var a=x/N,b=y/N,p=a|0,q=b|0,o=q*GB+p;a-=p;b-=q;return(F1[o]*(1-a)+F1[o+1]*a)*(1-b)+(F1[o+GB]*(1-a)+F1[o+GB+1]*a)*b}
 var GRENZ=[0,64,150,238,262,352,446,GR-20,GR+20,636,734,832,862,960],AN=[];GRENZ.forEach(function(r,n){AN.push(n<GRENZ.length-1?Math.max(8,Math.round(PI*(r+GRENZ[n+1])/118/4)*4):8)});
 var RQ=[0,0,0],SR=H.w.kp8&&self.AT3SANDRELIEF?self.AT3SANDRELIEF.baue(H,{farbe:'hell',ton:TON8[H.stil]||TON8.stein,seed:29,x0:x0,y0:y0,b:B,h:Z,rand:function(x,y){return Math.hypot((x-CX)/RX,(y-CY)/RY)}}):null;   // KP8: Sand mit Relief, sonst wie vorher
 var GL=H.w.kp9;   // KP9: geschlossene glatte Sandfläche, nur der Goldring und die Randbänder bleiben frei
 for(var y=0,o=0;y<Z;y++)for(var x=0;x<B;x++,o+=4){var dx=x+x0+.5-CX,dy=(y+y0+.5-CY),e=dx*dx/(RX*RX)+dy*dy/(RY*RY);if(e>1)continue;
  var py=dy/FL,r=Math.sqrt(dx*dx+py*py),th=Math.atan2(py,dx),cs=dx/(r||1),sn=py/(r||1),mr=Math.sqrt(cs*cs+FL*FL*sn*sn),mt=Math.sqrt(sn*sn+FL*FL*cs*cs),n=0;while(n<12&&r>=GRENZ[n+1])n++;
  var sr0=GL?(n===7||n>=11?-9:9):sand(x,y),m,fest=0,kk=1;if(n===3||n===7||n===11||sr0+Math.max(0,e-.86)*.9<.58){var an=AN[n],w=(th+PI)/(2*PI)*an+(n&1)*.5,wi=Math.floor(w)%an,wf=w-Math.floor(w),bt=2*PI*r/an,dr=Math.min(r-GRENZ[n],GRENZ[n+1]-r)*mr,dt=Math.min(wf,1-wf)*bt*mt,ho=hs(wi,n,81);
  m=S.pl[(ho*4)|0];kk=.975+hs(wi,n,82)*.05;
  if(holz){var br=(r-GRENZ[n])/15|0;kk*=.95+hs(wi*7+br,n,83)*.1;if((r-GRENZ[n])%15*mr<1)kk*=.88;else if(hs((th*r/9)|0,br+n*9,84)>.86)kk*=.965}
  else{var ad=H.rau?F1[((y/N|0)*GB+(x/N|0))]:0;if(Math.abs((ad*37+w*3)%1-.5)<.02)kk*=.955}
  if(n===0){var st=Math.abs(((th+PI)/(2*PI)*16)%1-.5)*2;if(r>54)m=mi(S.gold,m,.35);else if(r<16)m=mi(S.ring,m,.55);else m=st*46>r-12?mi(S.ring,m,.72):m}
  else if(n===3){m=(wi+((r-238)/12|0))%2?mi(S.ring,S.pl[0],.52):m;fest=.05}
  else if(n===7){                                                 // Goldring mit Mäander
   var rr=(r-GR+20)/40,q=((th+PI)*GR/40)%1,g1=S.gold;fest=.13;m=mi(S.ring,S.pl[0],.42);if(rr<.14||rr>.86)m=g1;else{var a5=q*5|0,b5=(rr-.14)/.72*5|0;if([31,1,29,21,17][b5]>>a5&1)m=g1}
   m=mi(m,S.pl[1],m===g1?.2:0);var bd=Math.abs(th-BLATT)*GR,br2=bd+H.rau(dx/22,py/22,85)*60;
   if(br2<96){fest=.5;if(br2>88)m=ml(S.gold,.72);else{var bo=(dx/17|0);m=holz?ml([206,176,96],.8+hs(dx>>1,y>>3,86)*.24):ml([164,120,76],.86+hs(bo,3,86)*.22);if(!holz&&((dx%17)+17)%17<1.3)m=[104,72,44]}}}
  else if(n===11){m=(wi+((r-832)/15|0))%2?mi(S.ring,S.pl[0],.3):mi(S.tuch,S.pl[0],.4);fest=.05}
  if(n!==7&&n!==3&&n!==11){if(dt<1.1||dr<1)m=S.plf;else if(dt<2.2||dr<2)kk*=1.035}
  else if(dr<1)m=ml(S.plf,.86)}
  // Sand: volle Flächen, gestreuter Rand, dünner Schattenrand für die Dicke
  var sa=sr0-fest+(hz(x,y,87)-.5)*.055+Math.max(0,e-.86)*.9,gr=(hz(x,y,88)-.5)*.045,schw=.468+Math.min(.045,r*.0001)+Math.max(0,1-r/170)*.07;
  if(sa>schw&&GL){m=H.glatt(x+x0,y+y0,S.sand,RQ);kk=1}
  else if(sa>schw&&SR){m=SR.an(x+x0,y+y0,RQ);kk=sa-schw<.022?(sand(x-3,y-3)<sr0?1.05:.9):1}
  else if(sa>schw){var ri=sand(x+3,y+2);m=S.sand;kk=1+gr+(ri<sa-.06?-.02:0);if(hz(x>>1,y>>1,89)>.988)kk*=.88;else if(hz(x>>1,y>>1,90)>.986)kk*=1.06;kk*=.975+Math.min(.05,(sa-schw)*.35)}
  else{if(sa>schw-.016)kk*=.93;kk*=1+gr*.7;if(!GL&&hz(x,y,91)>.93)m=mi(m,S.sand,.7)}
  // Schatten am Fuß der Mauer, links breiter (Sonne von links)
  var q2=Math.sqrt(e),sb=(.03-.022*Math.max(-1,Math.min(1,py/500)))+(dx<0?.03*-dx/RX:0),sr=(1-q2)/sb;if(sr<1)kk*=sr<.62?.74:(hz(x>>1,y>>1,92)<.5?.84:.8);else if(sr<1.12&&hz(x>>1,y>>1,93)<.4)kk*=.88;
  d[o]=Math.min(255,m[0]*kk);d[o+1]=Math.min(255,m[1]*kk);d[o+2]=Math.min(255,m[2]*kk);d[o+3]=255}
 k.putImageData(I,0,0);g.drawImage(c,x0,y0);
 kleinkram(g);FALLEN.forEach(function(f,i){var x=Math.round(CX+f[0]*904),y=Math.round(CY+f[1]*516);
  if(i===0)teil(g,{x:x-70,y:y-62,b:140,h:104,n:10,fps:9,pause:5,mal:function(g,k){klappe(g,x,y,[0,3,8,3,0,5,12,6,2,0][k])}});else klappe(g,x,y,0);
  if(i===1){var q=wort(H.t('falle'),20,mal(HOLZ2,.75));g.drawImage(q,x-(q.width>>1),y+38)}})}
function klappe(g,x,y,auf){var b=112,h=64,l=x-56,o=y-32;R(g,l-7,o-6,b+14,h+12,mal(S.plf,.86));R(g,l-7,o-6,b+14,2,mal(S.pl[1],1.05));R(g,l-3,o-3,b+6,h+6,S.gold2);R(g,l-3,o-3,b+6,1,S.gold);R(g,l,o,b,h,DUNKEL);
 function blatt(yy,hh,vz){for(var i=0;i<7;i++){var k=.92+H.hs(i,vz,95)*.2;R(g,l+i*16,yy,16,hh,mal([178,142,98],k));R(g,l+i*16,yy,1,hh,[116,84,54]);R(g,l+i*16+1,yy,15,1,[204,170,124])}R(g,l+14,yy,7,hh,[112,104,98]);R(g,l+b-21,yy,7,hh,[112,104,98]);for(i=0;i<2;i++)[l+16,l+b-19].forEach(function(n){R(g,n,yy+5+i*(hh-13),3,3,[70,62,60])})}
 blatt(o,31,1);if(auf){blatt(y+1-auf,31-auf*.4,2);R(g,l,y+32-auf*1.4,b,3,[96,68,42])}else blatt(y+1,31,2);
 O(g,x,y+10-auf,7,5,[70,62,60]);O(g,x,y+10-auf,4,2,[178,142,98]);if(auf>5){R(g,x-20,y+27,4,3,'#f5d76a');R(g,x-10,y+27,4,3,'#f5d76a')}}
// Kleine Dinge auf dem Boden: Anbieterstempel, falsche Fliese, Münzen, Kranz, Blüten am Rand
function kleinkram(g){var h=H.zufall(5),i;function ort(r,a){return[CX+Math.cos(a)*r*904,CY+Math.sin(a)*r*516]}
 var p=ort(.79,-.27);g.save();g.translate(Math.round(p[0]),Math.round(p[1]));var f=mal(S.plf,.84);R(g,-68,-19,136,38,mal(S.pl[2],.97));R(g,-68,-19,136,2,f);R(g,-68,17,136,2,f);R(g,-68,-19,2,38,f);R(g,66,-19,2,38,f);var q=wort(H.t('bieter'),20,mal(S.plf,.62));g.drawImage(q,-(q.width>>1),-10);g.restore();
 p=ort(.72,2.72);for(i=0;i<16;i++)R(g,p[0]+(i%4)*13,p[1]+(i>>2)*8,12,7,(i+(i>>2))%2?[150,176,186]:[226,220,204]);                     // Küchenfliesen als Ersatz
 for(i=0;i<46;i++){p=ort(.86+h()*.12,-PI+h()*2*PI);R(g,p[0],p[1],3+h()*3,2+h()*2,h()<.55?S.akzH:S.akz)}
 for(i=0;i<9;i++){p=ort(.74+h()*.2,h()*7);O(g,p[0],p[1]+1,4,3,S.gold2);O(g,p[0],p[1],4,3,S.gold);R(g,p[0]-1,p[1]-1,2,1,S.goldH)}
 [[.9,-2.2],[.9,.12]].forEach(function(o){p=ort(o[0],o[1]);for(var a=.5;a<5.9;a+=.33){var x=p[0]+Math.cos(a+1.57)*17,y=p[1]+Math.sin(a+1.57)*10;R(g,x-3,y,7,4,[70,92,44]);R(g,x-2,y-1,4,2,[122,142,70])}});
 p=ort(.9,2.25);P(g,[p[0],p[1],p[0]+22,p[1]-7,p[0]+26,p[1]-3,p[0]+5,p[1]+6],[120,80,50]);L(g,p[0]+8,p[1]-4,p[0]+13,p[1]+4,2,[80,48,30]);L(g,p[0]+16,p[1]-7,p[0]+20,p[1],2,[80,48,30])}

// ── Wand und alles, was daran und darauf steht ──
function wand(g){var x;
 wandtext(g,H.t('gebaut'),728,44,32);kleintor(g,404);kleintor(g,1676);
 schatten(g);segel(g);baustelle(g);gnade(g,1272);hand(g,494);fuesse(g,1500);tor(g);loge(g);fahnen(g);
 // Klammer über dem Riss
 x=1440;L(g,x,wandY(x,80),x+8,wandY(x,58),2,mal(S.fuge,.7));L(g,x+8,wandY(x,58),x-2,wandY(x,36),2,mal(S.fuge,.7));L(g,x-2,wandY(x,36),x+7,wandY(x,12),2,mal(S.fuge,.7));P(g,[x-14,wandY(x,56),x+18,wandY(x,64),x+20,wandY(x,55),x-12,wandY(x,47)],S.akzH);P(g,[x-14,wandY(x,34),x+18,wandY(x,42),x+20,wandY(x,34),x-12,wandY(x,26)],S.akz)}
// Schrift in einer Tafel, die der Mauer folgt (Spalte für Spalte)
function wandtext(g,s,x,z,px){var hell=H.stil==='stein',q=wort(s,px,hell?[96,36,40]:S.goldH),b=q.width+28,t=H.leinwand(b,px+16),k=t.getContext('2d');R(k,0,0,b,px+16,hell?S.m:H.stil==='lehm'?S.akz2:HOLZ2);R(k,0,0,b,2,S.gold);R(k,0,px+14,b,2,S.gold2);R(k,0,0,2,px+16,S.gold);R(k,b-2,0,2,px+16,S.gold2);k.drawImage(q,14,6);
 for(var i=0;i<b;i++){var X=x-(b>>1)+i;g.drawImage(t,i,0,1,px+16,X,Math.round(wandY(X,z)-px/2-2),1,px+16)}}
function gitter(g,x,y,b,h,n){for(var i=0;i<=n;i++){var X=x+i*(b-5)/n;R(g,X,y,5,h,[72,70,74]);R(g,X+1,y,1,h,[134,130,128])}for(i=12;i<h;i+=22){R(g,x,y+i,b,4,[62,60,64]);R(g,x,y+i,b,1,[120,116,114])}}
function kleintor(g,x){var y=Math.round(wandY(x,0)),v=x<CX?-1:1,k=wandY(x+30,0)-wandY(x-30,0);g.save();g.transform(1,k/60,0,1,0,-x*k/60);R(g,x-40,y-84,80,86,mal(S.m,.72));R(g,x-37,y-84,74,84,S.m);R(g,x-37,y-84,4,84,mal(S.m,1.1));R(g,x+32,y-84,5,84,mal(S.m2,.8));O(g,x,y-50,29,24,DUNKEL);R(g,x-29,y-50,58,50,DUNKEL);gitter(g,x-28,y-62,56,62,5);R(g,x-44,y-90,88,8,S.gold);R(g,x-44,y-84,88,2,S.gold2);R(g,x-4,y-80,8,9,S.gold);
 R(g,x-29,y-3,58,4,S.m2);g.restore();R(g,x+v*62-9,wandY(x+v*62,74),18,48,S.akz);P(g,[x+v*62-9,wandY(x+v*62,26),x+v*62+9,wandY(x+v*62,26),x+v*62,wandY(x+v*62,16)],S.akz);R(g,x+v*62-9,wandY(x+v*62,76),18,3,S.gold);O(g,x+v*62,wandY(x+v*62,50),5,5,S.gold)}

// Triumphtor: von hinten steht dort die Antwort auf „NO EXIT“ von draußen
function tor(g){var x=CX,u=258,b=250,l=x-125,o=112,i;sperr(l-22,24,b+44,150);
 R(g,l-10,o+8,b+20,u-o-6,mal(S.m2,.55));R(g,l-6,o,b+12,u-o,S.m2);for(i=0;i<7;i++)for(var j=0;j<13;j++){var k=.95+H.hs(i,j,101)*.12;R(g,l-6+j*21-(i&1)*8+8,o+i*21,20,20,mal(S.m2,k))}
 // Bogen mit Tiefe und Fallgitter
 var bx=58;R(g,x-bx-8,176,bx*2+16,u-176,S.m);O(g,x,178,bx+8,46,S.m);O(g,x,178,bx,38,DUNKEL);R(g,x-bx,178,bx*2,u-178,DUNKEL);for(i=-4;i<=4;i++){var a=-PI/2+i*.33;L(g,x+Math.cos(a)*bx,178+Math.sin(a)*38,x+Math.cos(a)*(bx+8),178+Math.sin(a)*46,2,S.fuge)}
 g.save();g.beginPath();g.rect(x-bx,150,bx*2,u-152);g.clip();gitter(g,x-bx+2,150,bx*2-4,u-158,8);for(i=0;i<9;i++)P(g,[x-bx+2+i*13.6,u-9,x-bx+8+i*13.6,u-9,x-bx+5+i*13.6,u-1],[72,70,74]);g.restore();
 R(g,x-7,132,14,14,S.gold);R(g,x-7,144,14,2,S.gold2);
 // vier Säulen, eine ist innen hohl
 [l+4,l+34,l+b-60,l+b-30].forEach(function(X,n){R(g,X,o+20,26,u-o-20,mal(S.m,.98));for(var q=0;q<5;q++)R(g,X+3+q*5,o+24,2,u-o-34,mal(S.m2,.82));R(g,X,o+20,3,u-o-20,mal(S.m,1.09));R(g,X+23,o+20,3,u-o-20,mal(S.m2,.7));R(g,X-3,o+14,32,8,S.gold);R(g,X-3,o+20,32,2,S.gold2);R(g,X-4,u-12,34,12,S.m);R(g,X-4,u-3,34,3,mal(S.m2,.7));
  if(n===3){P(g,[X+6,196,X+20,190,X+22,214,X+14,222,X+4,212],HOLZ2);for(q=0;q<3;q++)R(g,X+7+q*5,196,3,20,HOLZ);R(g,X+3,186,3,3,S.fuge)}});
 // Gebälk mit Schrift, Giebel mit ausgefranstem Dach
 R(g,l-16,o-18,b+32,34,S.m);R(g,l-16,o-18,b+32,3,mal(S.m,1.12));R(g,l-16,o+13,b+32,3,S.gold2);R(g,l-16,o+10,b+32,3,S.gold);T(g,H.t('tor'),x,o-20,32,H.stil==='holz'?S.goldH:[138,26,24]);
 P(g,[l-20,o-18,x,34,l+b+20,o-18],S.m);P(g,[l+26,o-20,x,48,l+b-26,o-20],mal(S.m2,.92));T(g,H.t('vivat'),x+3,56,20,H.stil==='holz'?S.goldH:[138,26,24]);T(g,H.t('stern'),x,73,20,H.stil==='holz'?[206,160,96]:[110,72,58]);
 for(var v=-1;v<=1;v+=2)for(i=0;i<20;i++){var f=i/20,X=x+v*(f*(b/2+24)),Y=30+f*62,z=H.hs(i,v,103);if(z>.94)continue;P(g,[X,Y-7,X+v*9,Y-3,X+v*9,Y+6+z*6,X,Y+2+z*6],mal(S.dach,.8+z*.4));L(g,X+v*8,Y-2,X+v*8,Y+5+z*5,1,S.dach2)}}

// Goldene Loge über dem Tor, die Maske schaut durch den Vorhang
function loge(g){var x=CX,i,y=28;sperr(x-128,-176,256,222);
 R(g,x-112,y-104,224,104,mal(S.akz2,.62));for(i=0;i<14;i++)R(g,x-112+i*16,y-104,6,104,mal(S.akz2,.8));
 // Thron
 R(g,x-24,y-74,48,74,S.gold2);R(g,x-21,y-71,42,60,S.akz);R(g,x-21,y-71,42,3,S.akzH);R(g,x-28,y-30,56,8,S.gold);R(g,x-24,y-22,48,18,S.gold2);O(g,x,y-78,12,10,S.gold);O(g,x,y-78,7,6,S.akz);R(g,x-24,y-74,3,74,S.goldH);
 teil(g,{x:x-104,y:y-96,b:72,h:92,n:12,fps:5,pause:6,mal:function(g,k){var s=[0,0,8,20,34,34,34,34,34,20,8,0][k],mx=x-88+s,my=y-52;if(s){O(g,mx,my,15,19,S.gold2);O(g,mx-1,my-1,14,18,S.gold);R(g,mx-9,my-6,7,4,DUNKEL);R(g,mx+2,my-6,7,4,DUNKEL);if(k===6){R(g,mx+2,my-6,7,4,S.gold);R(g,mx+2,my-4,7,1,S.gold2)}R(g,mx-1,my-3,2,8,S.gold2);R(g,mx-6,my+9,12,2,DUNKEL);R(g,mx-8,my+7,2,2,DUNKEL);R(g,mx+6,my+7,2,2,DUNKEL);R(g,mx-9,my-14,14,2,S.goldH);for(var q=-3;q<=3;q++)P(g,[mx+q*5-2,my-16+Math.abs(q)*2,mx+q*5+2,my-16+Math.abs(q)*2,mx+q*6,my-25+Math.abs(q)*3],S.gold)}
  vorhang(g,x-104,y-96,40+(k%2&&s?2:0),92)}});vorhang(g,x+64,y-96,40,92);
 // Säulen, Boden, Brüstung aus Gold mit Kratzer
 [-116,104].forEach(function(o){R(g,x+o,y-108,12,110,S.gold);R(g,x+o,y-108,3,110,S.goldH);R(g,x+o+9,y-108,3,110,S.gold2);for(var q=0;q<8;q++)L(g,x+o+1,y-94+q*13,x+o+10,y-100+q*13,2,S.akz)});
 R(g,x-128,y-6,256,24,S.gold);R(g,x-128,y-6,256,3,S.goldH);R(g,x-128,y+14,256,4,S.gold2);for(i=0;i<16;i++){R(g,x-122+i*16,y,8,10,S.akz);R(g,x-122+i*16,y,8,2,S.akzH)}P(g,[x+72,y-2,x+100,y-3,x+104,y+11,x+90,y+9,x+80,y+13],HOLZ);L(g,x+75,y+4,x+100,y+4,1,HOLZ2);
 // Dach der Loge: Tuch in Bahnen (Stein, Holz) oder blaue Kuppel (Lehm), unten ausgefranst
 if(H.stil==='lehm'){for(i=0;i<52;i+=2){var kw=112*Math.sqrt(1-i*i/2704);for(var kq=-9;kq<9;kq++){var kk=[.62,.74,.86,.96,1.06,1.16,1.22,1.16,1.08,1,.94,.88,.82,.76,.7,.64,.58,.5][kq+9];R(g,x+Math.sin(kq/9*PI/2)*kw,y-112-i,kw*.18+2,2,mal(S.akz,kk*((i>>1)%6===5?.8:1)))}if(i===20||i===22)R(g,x-kw,y-112-i,kw*2,2,S.gold)}R(g,x-124,y-112,248,12,S.gold);R(g,x-124,y-103,248,3,S.gold2);for(i=0;i<13;i++)P(g,[x-117+i*18,y-100,x-99+i*18,y-100,x-99+i*18,y-92,x-108+i*18,y-84-H.hs(i,1,4)*6,x-117+i*18,y-92],i%2?S.tuch:S.akz);O(g,x,y-168,8,8,S.gold);R(g,x-1,y-182,3,14,S.gold)}
 else{for(i=0;i<10;i++){var a=x-130+i*26,q=i-5;P(g,[a,y-98,a+26,y-98,x+(q+1)*13,y-160,x+q*13,y-160],i%2?S.tuch:S.akz);P(g,[a,y-100,a+26,y-100,a+26,y-88,a+13+H.hs(i,1,4)*6,y-78-H.hs(i,2,4)*6,a,y-88],mal(i%2?S.tuch:S.akz,.82));L(g,x+q*13,y-160,a,y-98,1,mal(S.akz2,.9))}R(g,x-66,y-164,132,6,S.gold);R(g,x-66,y-160,132,2,S.gold2);O(g,x,y-172,9,9,S.gold);R(g,x-3,y-177,3,3,S.goldH)}}
function vorhang(g,x,y,b,h){for(var i=0;i<b;i+=8){R(g,x+i,y,8,h-(i%16?0:3),S.akz);R(g,x+i,y,2,h-3,S.akzH);R(g,x+i+6,y,2,h-3,S.akz2)}R(g,x,y+h-7,b,3,S.gold)}

// Das Standbild der Gnade ist nur noch eine Hand. Der Daumen fällt ab und wird an der Schnur wieder hochgezogen.
function hand(g,x){var y=Math.round(wandY(x,94))+4;sockel(g,x,y,92,46,H.t('daumen'),20);y-=46;sperr(x-54,y-124,108,190);
 var m=H.stil==='holz'?[196,154,98]:H.stil==='lehm'?[232,210,168]:[232,228,216];
 teil(g,{x:x-56,y:y-122,b:122,h:140,n:14,fps:5,pause:3,mal:function(g,k){var i;
  P(g,[x-39,y-67,x-29,y-79,x+31,y-79,x+43,y-69,x+43,y-26,x+27,y-15,x+27,y,x-27,y,x-27,y-15,x-37,y-27],mal(m,.46));R(g,x-20,y-22,40,22,mal(m,.86));R(g,x-20,y-22,6,22,m);R(g,x-24,y-8,48,8,mal(m,.95));
  P(g,[x-36,y-66,x-28,y-76,x+30,y-76,x+38,y-66,x+36,y-28,x+24,y-18,x-24,y-18,x-34,y-28],mal(m,.92));P(g,[x-36,y-66,x-28,y-76,x-8,y-76,x-14,y-22,x-24,y-18,x-34,y-28],m);
  for(i=0;i<4;i++){var Y=y-72+i*13;P(g,[x-2,Y,x+34,Y,x+40,Y+4,x+40,Y+9,x+34,Y+12,x-2,Y+12,x-7,Y+6],mal(m,1.02));R(g,x-2,Y+11,38,2,mal(m,.62));R(g,x+34,Y+2,4,8,mal(m,.78));R(g,x+2,Y+1,26,2,mal(m,1.1))}
  // Bruchstelle, dann der Daumen
  P(g,[x-26,y-76,x-20,y-80,x-10,y-78,x-2,y-81,x+4,y-76],mal(m,.66));L(g,x-26,y-60,x-14,y-46,1,mal(m,.6));L(g,x-14,y-46,x-20,y-36,1,mal(m,.6));
  var f=[0,0,4,24,58,66,62,66,66,50,34,18,6,0][k],q=k>2&&k<13?1:0,dx=q?-22-(k<6?(k-2)*3:9):0,ty=y-76+f;if(q){L(g,x-12,y-118,x-12+dx,ty-34,1,[96,70,44]);L(g,x-12,y-118,x-30,y-104,2,HOLZ2);R(g,x-32,y-106,5,30,HOLZ2)}
  P(g,[x-27+dx,ty+(q?3:0),x-27+dx,ty-25,x-20+dx,ty-41,x-8+dx,ty-43,x+2+dx,ty-36,x+4+dx,ty-17,x+7+dx,ty+(q?3:0)],mal(m,.46));P(g,[x-24+dx,ty,x-24+dx,ty-24,x-18+dx,ty-38,x-8+dx,ty-40,x-1+dx,ty-34,x+1+dx,ty-16,x+4+dx,ty],m);P(g,[x-6+dx,ty,x-5+dx,ty-37,x-1+dx,ty-34,x+1+dx,ty-16,x+4+dx,ty],mal(m,.76));R(g,x-17+dx,ty-36,9,8,mal(m,1.1));R(g,x-24+dx,ty-14,24,1,mal(m,.72));if(k===4||k===5)for(i=0;i<7;i++)R(g,x-48+i*7,y-8-H.hs(i,k,7)*20,3,3,mal(m,1))}})}
function sockel(g,x,y,b,h,s,px){var l=x-b/2;R(g,l-4,y-h,b+8,8,mal(S.m,1.08));R(g,l-4,y-h+7,b+8,2,mal(S.m2,.6));R(g,l,y-h+9,b,h-9,S.m);R(g,l,y-h+9,4,h-9,mal(S.m,1.08));R(g,l+b-10,y-h+9,10,h-9,mal(S.m2,.72));R(g,l-3,y-6,b+6,6,S.m2);R(g,l-3,y-1,b+6,2,mal(S.fuge,.8));
 if(s){var w=wort(s,px,TINTE);R(g,x-w.width/2-6,y-h+13,w.width+12,23,S.gold2);R(g,x-w.width/2-5,y-h+13,w.width+10,21,S.gold);g.drawImage(w,Math.round(x-w.width/2),y-h+13)}}
// Vom Kaiser stehen nur die Füße: Rest folgt
function fuesse(g,x){var y=Math.round(wandY(x,94))+6,b=172;sockel(g,x,y,b,46,H.t('fuesse'),20);sperr(x-b/2-10,y-126,b+20,140);y-=46;[-34,16].forEach(function(o,i){var X=x+o;P(g,[X-14,y,X-14,y-10,X-6,y-20,X-6,y-56-i*7,X+2,y-52,X+8,y-60+i*9,X+16,y-54,X+18,y-14,X+22,y],S.gold);P(g,[X+8,y,X+9,y-58+i*9,X+16,y-54,X+18,y-14,X+22,y],S.gold2);R(g,X-5,y-54,3,34,S.goldH);R(g,X-14,y-4,36,4,S.gold2);for(var k=0;k<3;k++)L(g,X-6,y-22-k*11,X+15,y-26-k*11,3,HOLZ2);for(k=0;k<4;k++)R(g,X-13+k*5,y-9,3,4,S.goldH);R(g,X+3,y-60,3,12,[96,92,90])});
 L(g,x+66,y,x+58,y-92,4,HOLZ2);L(g,x+88,y,x+78,y-92,4,HOLZ2);for(var k=0;k<7;k++)L(g,x+65-k,y-10-k*13,x+86-k,y-10-k*13,3,HOLZ)}

// Schalter für Gnadengesuche, Mittagspause seit Jahren: Spinnweben
function gnade(g,x){var y=Math.round(wandY(x,0)),k=(wandY(x+40,0)-wandY(x-40,0))/80;g.save();g.transform(1,k,0,1,0,-x*k);R(g,x-88,y-92,176,47,HOLZ2);R(g,x-85,y-89,170,41,H.stil==='holz'?[214,180,120]:S.tuch);T(g,H.t('gnade1'),x,y-90,20,[138,26,24]);T(g,H.t('gnade2'),x,y-71,20,TINTE);R(g,x-83,y-87,3,3,S.gold2);R(g,x+80,y-87,3,3,S.gold2);
 R(g,x-34,y-42,68,34,mal(S.m2,.6));R(g,x-31,y-40,62,30,H.stil==='holz'?S.akz:HOLZ);for(var i=0;i<8;i++){R(g,x-31+i*8,y-40,1,30,HOLZ2)}R(g,x-31,y-28,62,4,HOLZ2);R(g,x-3,y-30,7,9,S.gold2);R(g,x-42,y-10,84,6,S.m);R(g,x-42,y-5,84,3,mal(S.m2,.6));
 L(g,x-31,y-22,x-14,y-40,1,'#e8e2d2');L(g,x-31,y-32,x-22,y-40,1,'#e8e2d2');L(g,x-31,y-40,x-19,y-28,1,'#e8e2d2');R(g,x+24,y-18,10,8,[176,164,140]);R(g,x+22,y-20,14,3,[206,194,168]);g.restore()}

// ── Purpursegel über den oberen Rängen ──
var AUSSEN=[1216,318],INNEN=[1062,300],OFFEN=[[-2.62,-1.9],[-1.24,-.98]];
function bahn(g,a0,a1,n,w){var F=n%2?S.tuch:S.akz,Q=7,i,j,z=H.hs(n,1,111),reihe=[];
 function p(u,v){var a=a0+(a1-a0)*u,rx=AUSSEN[0]+(INNEN[0]-AUSSEN[0])*v,zz=AUSSEN[1]+(INNEN[1]-AUSSEN[1])*v-Math.sin(v*PI)*(16+w*7)+(v>.9?w*5*Math.sin(u*PI):0)-Math.sin(u*PI)*5;return pt(a,rx,zz)}
 for(j=0;j<Q;j++)for(i=0;i<3;i++){var A=p(i/3,j/Q),B=p((i+1)/3,j/Q),D=p((i+1)/3,(j+1)/Q),E=p(i/3,(j+1)/Q),k=[1.12,1.06,.98,.88,.84,.92,1.02][(j+(w>0?1:w<0?6:0))%7]*[.95,1.05,.9][i];P(g,[A[0]-.6,A[1]-.6,B[0]+.8,B[1]-.6,D[0]+.8,D[1]+.8,E[0]-.6,E[1]+.8],mal(F,k))}
 // Saum: ungleiche Zipfel, darunter eine Schattenreihe
 for(i=0;i<6;i++){A=p(i/6,1);B=p((i+1)/6,1);var t=7+H.hs(n,i,112)*9+w*2;P(g,[A[0]-1,A[1]-1,B[0]+1,B[1]-1,B[0]+1,B[1]+4,(A[0]+B[0])/2,(A[1]+B[1])/2+t,A[0]-1,A[1]+4],mal(F,.72))}
 for(i=0;i<=1;i++){A=p(i,0);for(j=1;j<=Q;j++){B=p(i,j/Q);L(g,A[0],A[1],B[0],B[1],1,mal(F,.55));A=B}}
 if(z>.45){A=p(.3+z*.3,.3+H.hs(n,2,111)*.4);P(g,[A[0]-9,A[1]-6,A[0]+8,A[1]-9,A[0]+11,A[1]+7,A[0]-7,A[1]+9],S.gold2);R(g,A[0]-9,A[1]-4,2,2,S.goldH);R(g,A[0]+7,A[1]+3,2,2,S.goldH)}
 return[p(0,0),p(1,0),p(1,1),p(0,1)]}
function segel(g){var spaet=[],B=.0905;OFFEN.forEach(function(o,s){var n=Math.round((o[1]-o[0])/B);for(var i=0;i<n;i++){var a=o[0]+i*B;[0,1].forEach(function(e){var p=pt(a+e*B,INNEN[0],INNEN[1]),q=pt(a+e*B,1000,170);L(g,p[0],p[1],q[0],q[1],1,mal(S.fuge,.7))});if(s?i===1:i===5||i===2)spaet.push([a,a+B,i+s*10]);else bahn(g,a,a+B,i+s*10,0);
   var e=[];[[a,AUSSEN],[a+B,AUSSEN],[a+B,INNEN],[a,INNEN]].forEach(function(k,j){var p=pt(k[0],k[1][0],k[1][1]);e.push(p[0],p[1]+(j>1?22:-60))});sperrP(e)}});
 spaet.forEach(function(q,i){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;[[q[0],AUSSEN],[q[1],AUSSEN],[q[0],INNEN],[q[1],INNEN]].forEach(function(k){var p=pt(k[0],k[1][0],k[1][1]);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});x0=Math.max(0,Math.floor(x0-6));y0=Math.max(-260,Math.floor(y0-16));
  teil(g,{x:x0,y:y0,b:Math.ceil(x1+8-x0),h:Math.ceil(y1+34-y0),n:8,fps:6,pause:i*.4,mal:function(g,k){bahn(g,q[0],q[1],q[2],[0,.7,1.4,2,1.4,.5,-.7,-1][k])}})});
 // Wandernder Schatten, liegt über den Zuschauern
 [[-2.2,1090],[-1.12,1090]].forEach(function(o,n){var p=pt(o[0],o[1],176),x=Math.round(p[0]-95),y=Math.round(p[1]-62);TEILE.push({x:x,y:y,b:190,h:124,n:10,fps:5,pause:1.5+n,vorn:true,male:function(q,k){var st=Math.sin(k/9*PI),dx=(k-4.5)*7*(n?-1:1),sch=n?.45:-.55;q.fillStyle='rgba(44,24,52,'+(.05+.2*st).toFixed(2)+')';for(var j=0;j<92;j+=2){var w=52+18*Math.sin(j/92*PI)+(H.hs(j>>2,n,5)*6|0);q.fillRect(Math.round((95+dx-w+(j-46)*0)/2)*2,Math.round(16+j),w*2>>0,2)}}})});
 // Loch im Segel, dafür wird gesammelt
 var p=pt(-2.21,1140,300),x=p[0],y=p[1];P(g,[x-17,y-3,x-7,y-10,x+2,y-6,x+13,y-9,x+18,y+2,x+8,y+9,x-3,y+6,x-12,y+10],mal(S.akz,.55));P(g,[x-13,y-2,x-6,y-7,x+2,y-3,x+12,y-6,x+14,y+2,x+7,y+6,x-3,y+3,x-10,y+7],DUNKEL);P(g,[x-9,y+7,x-3,y+4,x-5,y+17],S.akzH)}
// Schatten der Segel auf den Sitzen darunter
function schatten(g){g.fillStyle='rgba(44,24,52,.30)';OFFEN.forEach(function(o){var e=[],a;for(a=o[0];a<=o[1]+.001;a+=.03){var p=pt(a,1085,190);e.push(p[0],p[1])}for(a=o[1];a>=o[0]-.001;a-=.03){p=pt(a,1200,300);e.push(p[0],p[1])}P(g,e,'rgba(44,24,52,.30)')})}

// ── Die Baustelle: seit Jahren fast fertig ──
function baustelle(g){var a,i,p,q,pf=[],n=7;for(i=0;i<=n;i++){a=BAU[0]+.02+i*(BAU[1]-BAU[0]-.06)/n;p=pt(a,1132,226);q=pt(a,1132,372);pf.push([p[0],p[1],q[1]])}
 [0,1,2].forEach(function(s){for(i=0;i<n;i++){var A=pf[i],B=pf[i+1],f=.24+s*.31,ya=A[1]+(A[2]-A[1])*f,yb=B[1]+(B[2]-B[1])*f;if(s===2&&i===3)continue;P(g,[A[0]-7,ya,B[0]+7,yb,B[0]+7,yb+8,A[0]-7,ya+8],mal(HOLZ,1.05-s*.05+H.hs(i,s,6)*.12));L(g,A[0]-7,ya+8,B[0]+7,yb+8,2,mal(HOLZ2,.8));if((i+s)%3===0)L(g,A[0],ya,B[0],B[1]+(B[2]-B[1])*Math.max(0,f-.3),3,HOLZ2)}});
 pf.forEach(function(P1,k){L(g,P1[0],P1[1]+3,P1[0],P1[2]-(k%3)*9,6,HOLZ2);L(g,P1[0]-2,P1[1]+3,P1[0]-2,P1[2]-(k%3)*9,1,mal(HOLZ,1.2));for(var s=0;s<3;s++){var y=P1[1]+(P1[2]-P1[1])*(.24+s*.31);R(g,P1[0]-5,y-2,10,3,[196,166,110]);R(g,P1[0]-5,y+3,10,2,[164,132,80])}});
 var e=[];pf.forEach(function(z){e.push(z[0],z[1]+6)});pf.slice().reverse().forEach(function(z){e.push(z[0],z[2]-30)});e[0]-=14;e[e.length-2]-=14;sperrP(e);
 // Plane, Ziegelstapel, Schild, Kran mit Eimer
 var c=pf[4],d=pf[5];P(g,[c[0],c[2]+6,d[0],d[2]+8,d[0]-4,d[1]-34,d[0]-14,d[1]-22,c[0]+12,c[1]-40,c[0]+4,c[1]-30],mal(S.tuch,.9));L(g,c[0]+12,c[2]+10,c[0]+16,c[1]-44,2,mal(S.tuch,.7));
 var b=pf[1];for(i=0;i<9;i++)R(g,b[0]+6+(i%4)*9,b[1]-54-(i>>2)*6+18,8,5,mal(S.m,.9+H.hs(i,1,1)*.2));
 var sx=(pf[2][0]+pf[3][0])/2+4,sy=(pf[2][1]+pf[3][1])/2-2;g.save();g.translate(sx,sy);R(g,-60,0,120,46,HOLZ2);R(g,-57,3,114,40,S.tuch);T(g,H.t('fertig1'),0,3,20,TINTE);T(g,H.t('fertig2'),0,21,20,[138,26,24]);L(g,-48,-14,-48,2,2,[196,166,110]);L(g,48,-14,48,2,2,[196,166,110]);g.restore();sperr(sx-66,sy-10,132,100);
 var k=pf[0];L(g,k[0]+8,k[1]+10,k[0]-6,k[2]-10,7,HOLZ2);L(g,k[0]-6,k[2]-8,k[0]-74,k[2]-14,6,HOLZ2);L(g,k[0]-8,k[2]+24,k[0]-44,k[2]-12,4,HOLZ);sperr(k[0]-104,k[2]-30,100,120);
 teil(g,{x:Math.round(k[0]-104),y:Math.round(k[2]-14),b:64,h:112,n:10,fps:7,pause:0,mal:function(g,f){var w=Math.sin(f/10*2*PI)*.2,x=k[0]-72,y=k[2]-10,X=x+Math.sin(w)*66,Y=y+Math.cos(w)*66;L(g,x,y,X,Y,2,[196,166,110]);P(g,[X-13,Y,X+13,Y,X+10,Y+22,X-10,Y+22],HOLZ);P(g,[X+5,Y,X+13,Y,X+10,Y+22,X+5,Y+22],HOLZ2);R(g,X-13,Y+4,26,2,[90,86,84]);R(g,X-10,Y+16,20,2,[90,86,84]);P(g,[X-11,Y,X-5,Y-6,X+4,Y-4,X+11,Y],S.m)}})}

// Fahnen auf dem Dachrand, an Kampftagen in den Farben beider Schulen
function fahnen(g){var W=[-2.42,-2.12,-1.84,-1.7,-1.44,-1.3,-1.1];W.forEach(function(a,i){var p=pt(a,1218,314),x=Math.round(p[0]),y=Math.round(p[1]);if(y<-228)y=-228;var F=H.w.spiele?(i%2?[176,50,44]:[52,104,166]):i%3===0?S.akz:i%3===1?S.gold:[182,48,34];
  function m(g,k){R(g,x,y-30,3,34,HOLZ2);R(g,x,y-32,3,3,S.gold);for(var j=0;j<24;j++){var o=Math.round(Math.sin(j/4.4-k*PI/3)*j/9),h=15-(j>17?(j-17)*1:0);R(g,x+3+j,y-29+o,1,j>16&&j%2?h-3:h,mal(F,Math.cos(j/4.4-k*PI/3)>0?1:.78))}}
  if(i===2||i===4)teil(g,{x:x-2,y:y-36,b:32,h:42,n:6,fps:8,pause:0,mal:m});else m(g,i)});
 if(H.w.spiele)for(var i=0;i<12;i++){var a=-2.5+i*.17;if(Math.abs(a+PI/2)<.3||a>BAU[0]-.1)continue;var p=pt(a,1147,206);R(g,p[0]-8,p[1],16,30,i%2?[176,50,44]:[52,104,166]);P(g,[p[0]-8,p[1]+30,p[0]+8,p[1]+30,p[0],p[1]+38],i%2?[176,50,44]:[52,104,166]);R(g,p[0]-8,p[1],16,3,S.gold)}}

// ── Brüstung vor den Figuren: vorne Marmor, von hinten sieht man die Bretter ──
function vorn(g){var W=2080,x,i,y0=1192,I=g.createImageData(W,150),d=I.data,q=RINGBILD.data;
 for(x=0;x<W;x++){var dx=x+.5-CX,k=1-Math.pow(dx/RX,2),m=1-Math.pow(dx/K[2].rx,2);if(k<0)continue;k=Math.sqrt(k);m=Math.sqrt(m);var a=Math.round(CY+RY*k-94*(.55-.45*k)),b=Math.round(CY+K[2].ry*m-94*(.55-.45*m));for(var y=Math.max(y0,a);y<b;y++){var o=((y-y0)*W+x)*4,s=((y+260)*W+x)*4;d[o]=q[s];d[o+1]=q[s+1];d[o+2]=q[s+2];d[o+3]=255}}
 var c=H.leinwand(W,150);c.getContext('2d').putImageData(I,0,0);g.drawImage(c,0,y0);
 var Y=1326;R(g,0,Y,W,354,DUNKEL);
 H.flaeche(g,0,Y+30,W,324,function(x,y){var h=y-Y-30,b=x/23|0,k=.72+H.hs(b,1,121)*.3,e=x%23;if(e<2)return mal(HOLZ2,.5);if(h>150)k*=.7;if(h>230)k*=.7;if(H.rau(x/3,y/40,b)>.72)k*=.86;if(h<12)k*=.6;return mal(HOLZ,k*(1+(H.hs(x,y,9)-.5)*.06))},1);
 // Krone aus Marmor, dünn wie Furnier
 for(i=0;i<27;i++){x=i*78-20;var t=1-H.hs(i,1,122)*.07;R(g,x,Y-2,78,22,mal(S.m,t*1.03));R(g,x,Y-2,78,3,mal(S.m,1.1));R(g,x,Y-2,2,30,S.fuge);R(g,x+2,Y+19,76,9-(H.hs(i,3,122)*4|0),mal(S.m2,.74));if(H.hs(i,2,122)>.72)P(g,[x+30,Y+28,x+38,Y+12,x+52,Y+16,x+58,Y+28],HOLZ2);L(g,x+14,Y+4,x+34,Y+14,1,mal(S.m2,.88))}
 R(g,0,Y+2,W,2,S.gold);R(g,0,Y+4,W,1,S.gold2);
 // Querbalken und Stützen
 [Y+62,Y+176,Y+286].forEach(function(y,k){R(g,0,y,W,15,mal(HOLZ,1-k*.22));R(g,0,y,W,2,mal(HOLZ,1.2-k*.22));R(g,0,y+15,W,4,mal(HOLZ2,.5))});
 for(i=0;i<9;i++){x=70+i*243;P(g,[x,Y+30,x+17,Y+30,x+17,1680,x,1680],mal(HOLZ,.92));R(g,x,Y+30,3,330,mal(HOLZ,1.22));R(g,x+14,Y+30,3,330,HOLZ2);P(g,[x+17,Y+34,x+92,Y+176,x+78,Y+176,x+17,Y+58],HOLZ2);R(g,x+5,Y+66,4,4,[60,56,54]);R(g,x+5,Y+180,4,4,[60,56,54])}
 // Tuch über der Krone, von hinten: kürzer als bezahlt
 [235,964,1693].forEach(function(o,n){for(i=0;i<9;i++){var h=46+Math.sin(i/8*PI)*18+H.hs(i,n,123)*8;R(g,o+i*17,Y-3,17,h,i%2?S.akz:mal(S.akz,.86));R(g,o+i*17,Y-3,3,h,S.akzH);R(g,o+i*17,Y+h-8,17,3,S.gold)}});
 function tafel(x,y,s,c,w){var q=wort(s,w||20,c||TINTE);R(g,x-q.width/2-12,y-2,q.width+24,(w||20)+10,HOLZ2);R(g,x-q.width/2-9,y+1,q.width+18,(w||20)+4,[222,198,146]);R(g,x-q.width/2-9,y+1,q.width+18,1,[246,226,180]);g.drawImage(q,Math.round(x-q.width/2),y+2);[-1,1].forEach(function(v){R(g,x+v*(q.width/2+5)-1,y+4,3,3,[80,74,70])})}
 tafel(660,Y+34,H.t('marmor'),[138,26,24],32);tafel(1420,Y+42,H.t('stuetze'));tafel(1960,Y+42,H.t('dach'));
 // Farbeimer „Marmor“ mit Pinsel, Spendenkasse
 x=1218;y=Y+63;R(g,x-26,y-34,52,34,[150,144,138]);R(g,x-26,y-34,6,34,[186,180,172]);R(g,x+18,y-34,8,34,[104,98,96]);O(g,x,y-34,26,6,[110,104,100]);O(g,x,y-34,22,4,S.m);R(g,x-14,y-33,6,16,S.m);R(g,x+6,y-33,5,24,S.m);T(g,H.t('farbe'),x,y-21,20,TINTE);L(g,x+8,y-38,x+34,y-62,4,HOLZ);T(g,H.t('schicht'),x,y+18,20,[222,198,146]);
 R(g,1936,Y+72,48,34,mal(HOLZ,1.1));R(g,1936,Y+72,48,3,mal(HOLZ,1.4));R(g,1950,Y+78,20,3,DUNKEL);R(g,1980,Y+72,4,34,HOLZ2);
 // Pfosten mit goldenen Vasen an den Ecken
 [92,1988].forEach(function(x,n){R(g,x-26,Y-34,52,64,S.m);R(g,x-26,Y-34,6,64,mal(S.m,1.08));R(g,x+16,Y-34,10,64,mal(S.m2,.72));R(g,x-32,Y-42,64,10,S.m);R(g,x-32,Y-34,64,2,S.gold2);R(g,x-32,Y-36,64,2,S.gold);O(g,x,Y-66,20,18,S.gold);O(g,x+7,Y-64,11,14,S.gold2);O(g,x-7,Y-70,5,7,S.goldH);R(g,x-10,Y-50,20,8,S.gold2);R(g,x-9,Y-90,18,10,S.gold);R(g,x-15,Y-93,30,5,S.goldH);if(n){P(g,[x-4,Y-90,x+3,Y-78,x-3,Y-70,x+2,Y-60,x+5,Y-62,x,Y-70,x+7,Y-78],HOLZ2)}})}

// ── Sitzplätze: Reihen auf den Stufen, frei wo Treppen, Tor, Loge, Segel, Gerüst oder Schilder sind ──
function plaetze(){var P=[],M=MK.canvas.getContext('2d').getImageData(0,0,520,485).data,n=0,N=H.figur,W=N?N.weit:1;function zu(x,y){for(var i=-1;i<=1;i++)for(var j=0;j<(N?5:3);j++){var X=(x+i*13)/4|0,Y=(y+260-4-j*16)/4|0;if(X>=0&&Y>=0&&X<520&&Y<485&&M[(Y*520+X)*4+3]>90)return true}return false}
 K.forEach(function(k,j){if(j<1||BAND[j-1].art!=='t'&&BAND[j-1].art!=='g')return;var gang=BAND[j-1].art==='g',r=gang?6:n++,rx=k.rx-13,z=k.z;for(var a=-PI+(r%2)*.012;a<PI;){var p=pt(a,rx,z),x=p[0],y=p[1]+3,s=Math.sin(a),da=(s>.25?31:25)*W/Math.hypot(rx*s,(RY+(rx-RX)*FL)*Math.cos(a)),ok=x>14&&x<2066&&y>-220&&y<1330&&!zu(x,y);
   for(var i=0;ok&&i<TREPPE.length;i++)if(Math.abs(a-TREPPE[i])*rx<27)ok=false;
   if(ok&&s>.2&&y-(N?74:52)<CY+K[2].ry*Math.sqrt(Math.max(0,1-Math.pow((x-CX)/K[2].rx,2)))-20)ok=false;
   if(gang&&s<.12)ok=false;if(ok&&r>5&&a>BAU[0]-.02&&a<BAU[1]+.02)ok=false;if(ok)P.push({x:x,y:y,blick:a,reihe:r});a+=da}});
 for(var v=0,a;v<9;v++)for(a=.12+(v%2)*.012;a<PI-.12;a+=31*W/(1262+v*27)){var R0=1262+v*27,X=CX+Math.cos(a)*R0,Y=CY+Math.sin(a)*R0*.575;if(X>14&&X<2066&&Y>900&&Y<1330&&!zu(X,Y)&&Math.abs(a-.72)*R0>27&&Math.abs(a-2.42)*R0>27)P.push({x:X,y:Y,blick:a,reihe:10+v})}
 return P}

self.AT3KAMPFPLATZ.melde({id:'amphi',
 raenge:function(g,h){H=h;S=STIL[h.stil]||STIL.stein;TEILE=[];var m=h.leinwand(520,485);MK=m.getContext('2d');MK.scale(.25,.25);MK.translate(0,260);ringe(g)},
 boden:boden,wand:wand,vorn:vorn,plaetze:plaetze,leben:function(){return TEILE}});
})();
