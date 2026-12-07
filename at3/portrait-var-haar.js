// WAS DIE DATEI TUT: PV13 Haar und Bart: 12 neue Frisuren und 9 neue Bärte über 1.0 hinaus (Kranz, Tonsur, Zopf, Dutt, Tolle, Geheimratsecken, Überkämmer, Färbungen …) für die Profilbilder (PV-Schnittstelle in BEWEGUNG_FAHRPLAN.md).
// Meldet jede Variante beim Laden mit PORTRAIT.variante(v) an (fehlt PORTRAIT.variante noch, landet sie in root.PV_WARTE, PV0 holt die Liste nach). Daten wie daten/portrait-var-haar.json (Test hält beide gleich).
// Gezeichnet wird nur in der Ebene 'kopf' (bewegt und neigt sich mit dem Kopf), Kopfmaße wie face-shots.js head(): Mitte x 0, Scheitel y −8, Augen y ~28, Mund y ~50, Kinn y ~66.
// Haare folgen Z.x0, Bärte Z.fx (folgen dem Gesicht wie der Mund). Der Mund (y 50–57, x ±10) bleibt frei, denn die Ebene ist vorgezeichnet und steht still, der Mund aber spricht.
// Mit Kopfbedeckung (Z.aus.kopf ≠ 'keine') malen Frisuren nur, was unter dem Hut hervorschaut (ab y 12). Eigene Frisuren legen zuerst eine Glatze aus Hautton unter, damit das 1.0-Haar darunter nicht durchschaut.
// Kleine Fassungen nach PV0: mini.hut ist eine eigene kleine Zeichnung ins Minibild 80 × 100 (Frisur bzw. Bart grob, Farben aus dem Bild gelesen), karte.hut färbt bei Färbungen das Haar
// der Kartenfigur. style/beard (1.0-Nummer) setzen die Frisur bzw. den Bart unter der Nahaufnahme (Glatze 7 bzw. rasiert 0). Anteile, Stände und Alter kommen aus der JSON (PORTRAIT.json).
// Fest je Person (nur Z.zz, kein Math.random), nichts gespeichert, keine Wirkung auf Werte oder Kämpfe. Anteile sind Vorschläge (Regel 11).
(function(root){
'use strict';
// ── Kopf-Werkzeug: Kopfmaße → Bildpunkte, optional ab Zeile ab (unter dem Hut) ──
function kopf(Z,gesicht,ab){var cx=gesicht?Z.fx:Z.x0,y0=Z.ky(0),k=(Z.ky(1)-y0)||1,r=Z.__r||Z.r,PZ=root.PORTRAIT&&root.PORTRAIT._zeichner;ab=ab==null?-99:ab;
 function T_(T){return typeof T==='string'?Z.toene(T):T}
 return {cx:cx,
  R:function(x,y,w,h,c){if(y<ab)return;r(cx+x,Z.ky(y),w,h,c)},
  F:function(a,b,fn,T,o){a=Math.max(a,ab);if(b<a)return;var f=function(yc){var s=fn(Math.round((yc-y0)/k));if(!s)return null;return[cx+s[0],cx+s[1],s[2]?[cx+s[2][0],cx+s[2][1]]:undefined]};
   if(PZ&&PZ.form)PZ.form(r,Z.ky(a),Z.ky(b),f,T_(T),o);else Z.form(Z.ky(a),Z.ky(b),f,T_(T),o)},
  S:function(a,b,fn,T,o){a=Math.max(a,ab);if(b<a)return;T=T_(T);var p=null,y;for(y=a;y<=b;y++){var s=fn(y);if(!s){p=null;continue}var xl=Math.round(s[0]),xr=Math.round(s[1]),w=xr-xl;if(w<1){p=null;continue}
   var Y=Z.ky(y),X=cx+xl;if(w<3){r(X,Y,w,1,T.o);p=null;continue}var q1=Math.max(1,Math.round(w*.3)),q2=Math.max(q1+1,Math.round(w*.72));
   r(X,Y,1,1,T.o);r(X+1,Y,q1-1,1,T.l);r(X+q1,Y,q2-q1,1,T.m);r(X+q2,Y,w-q2-1,1,T.d);r(X+w-1,Y,1,1,T.o);if(!p)r(X,Y,w,1,T.o);p=1}},
  L:function(xa,ya,xb,yb,c,d){if(Math.min(ya,yb)<ab)return;var n=Math.max(Math.abs(xb-xa),Math.abs(yb-ya),1),i;d=d||1;for(i=0;i<=n;i++)r(cx+xa+(xb-xa)*i/n,Z.ky(ya+(yb-ya)*i/n),d,d,c)}}}
// Pixelpuffer: statt vieler fillRect wird in ein Feld geschrieben und einmal hingelegt (gleiche Bildpunkte, ein Bruchteil der Kosten). Ohne Z.q (Node, alter Anschluss) direkt mit Z.r.
var PUF=null,FARBE=new Map();
function rgb(c){var v=FARBE.get(c);if(v)return v;v=/^#[0-9a-f]{6}$/i.test(c||'')?[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]:[0,0,0];if(FARBE.size>512)FARBE.clear();FARBE.set(c,v);return v}
function puffer(Z,fn){var q=Z.q,OC=root.OffscreenCanvas;if(!q||!q.canvas||typeof OC!=='function'||typeof q.drawImage!=='function'||typeof root.ImageData!=='function'){fn(Z);return}
 var W=q.canvas.width,OY=40,H=q.canvas.height+2*OY;if(!PUF||PUF.W!==W||PUF.H!==H)PUF={W:W,H:H,img:new root.ImageData(W,H),cv:new OC(W,H),alt:null};else if(PUF.alt){var A0=PUF.alt,dd=PUF.img.data;for(var jj=A0[2];jj<A0[3];jj++)dd.fill(0,(jj*W+A0[0])*4,(jj*W+A0[1])*4)}
 var d=PUF.img.data,x0=W,x1=-1,y0=H,y1=-1;
 Z.__r=function(x,y,w,h,c){x=Math.round(x);y=Math.round(y)+OY;w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));var xa=Math.max(0,x),xb=Math.min(W,x+w),ya=Math.max(0,y),yb=Math.min(H,y+h),C=rgb(c),i,j,o;
  if(xb<=xa||yb<=ya)return;if(xa<x0)x0=xa;if(xb>x1)x1=xb;if(ya<y0)y0=ya;if(yb>y1)y1=yb;
  for(j=ya;j<yb;j++){o=(j*W+xa)*4;for(i=xa;i<xb;i++){d[o]=C[0];d[o+1]=C[1];d[o+2]=C[2];d[o+3]=255;o+=4}}};
 try{fn(Z)}finally{delete Z.__r}
 if(x1<0){PUF.alt=null;return}PUF.alt=[x0,x1,y0,y1];var k=PUF.cv.getContext('2d');k.putImageData(PUF.img,0,0,x0,y0,x1-x0,y1-y0);q.drawImage(PUF.cv,x0,y0,x1-x0,y1-y0,x0,y0-OY,x1-x0,y1-y0)}
function hex(c,f){return/^#[0-9a-f]{6}$/i.test(c||'')?c:f}
function natur(Z){var a=Z.g&&Z.g.appearance;return hex(a&&a.hair,'#443025')}
function mitHut(Z){var k=Z.aus&&Z.aus.kopf;return !!k&&k!=='keine'}
function haut(Z){var T=Z.toene(hex(Z.haut,'#c19169'));T.d=hex(Z.schatten,'#875e43');T.l=hex(Z.licht,'#d4ad83');return T}
function schaedel(y){var u=(9-y)/17.5;return y<9?29*Math.sqrt(Math.max(0,1-u*u)):29}
function kiefer(y){return y<=40?27:Math.max(8,27-(y-40)*.78)}
// Glatze als Unterlage (deckt das 1.0-Haar oben ab), mit Glanz
function glatze(K,Z,bis,von){var T=haut(Z);if(von!=null){K.S(von,bis,function(y){var w=schaedel(y);return[-w,w]},T);return}K.F(-8,2,function(y){var w=schaedel(y);return w<1?null:[-w,w]},T,{glanz:1,lo:.2,hi:.78});K.S(3,bis,function(y){var w=schaedel(y);return[-w,w]},T);K.R(-15,-3,7,1,T.h);K.R(-13,-4,4,1,T.h)}
// Haarkappe mit Haaransatz hl in der Mitte, Seitenbänder bis 'bis', Banddicke 'dicke'
function kappe(K,T,hl,bis,dicke){K.F(-9,bis,function(y){var w=schaedel(y)+1;if(w<2)return null;if(y<=hl)return[-w,w];var b=Math.max(2,dicke-(y-hl)*.22);return[-w,w,[-w+b,w-b]]},T,{glanz:1,lo:.22,hi:.7})}
function fransen(K,T,hl,Z,n){for(var x=-20;x<=20;x+=4){var l=2+Math.round(Z.zz(n+x)*3);K.R(x,hl-1,1,l,T.d);K.R(x+1,hl-2,1,l-1,T.m)}}
// Seitenhaar über dem Ohr (Kranz): oben schmal am Schädel, unten breiter und ausgefranst, Strähnen schräg nach hinten
function bartT(Z,c){var T=Z.toene(c);T.o=T.d;T.d=Z.toene(c).d;return T}
function fr(Z,y,n){return Math.round(Z.zz(n+y*7)*2)-1}   // ±1 je Zeile: ausgefranster Rand
function schnurr(K,T,Z,hw){K.F(44,49,function(y){var w=[hw-6,hw-2,hw,hw,hw-1,hw-3][y-44];return[-w-fr(Z,y,5),w+fr(Z,y,6)]},T,{lo:.28,hi:.72});for(var x=-hw+3;x<hw-2;x+=5)K.L(x,45,x+(x<0?-1:1),48,T.o)}
function voll(K,T,Z,y0,y1,o){for(var s=-1;s<=1;s+=2)K.S(y0,57,function(y){var w=o(y)+fr(Z,y,s*9),d=Math.min(6,1+(y-y0)*.8);return s<0?[-w,y<45?-(w-d):-10]:[y<45?w-d:10,w]},T);
 schnurr(K,T,Z,15);K.F(58,y1,function(y){var w=o(y)+fr(Z,y,30);return w<1?null:[-w,w]},T,{lo:.25,hi:.7});
 for(var x=-o(y1)+2;x<o(y1)-1;x+=3)K.R(x,y1+1,1,1+Math.round(Z.zz(x+300)*2),T.m)}
function seitenhaar(K,T,Z,y0,y1,n){for(var s=-1;s<=1;s+=2){K.S(y0,y1,function(y){var t=(y-y0)/(y1-y0),o=29+t*4.5,i=Math.max(26.5,o-2-t*5.5);return s<0?[-o-1,-i]:[i,o+1]},T);
  for(var j=0;j<4;j++){var x=s*(28+j),l=2+Math.round(Z.zz(n+j*3+s)*4);K.R(s<0?x-1:x,y1+1,1,l,j%2?T.d:T.m);K.R(s<0?x-1:x,y1+1+l,1,1,T.o)}
  for(var y=y0+4;y<y1-1;y+=4)K.L(s*28,y,s*31,y+3,T.d)}}
function seitenTupfer(K,T,y0,y1){for(var s=-1;s<=1;s+=2)for(var y=y0;y<y1;y+=3){K.R(s<0?-31:30,y,1,2,T.o);K.R(s<0?-30:29,y+1,1,1,T.d)}}

// ── Frisuren ──
var HAAR={
 kranz:function(Z){var K=kopf(Z,false,mitHut(Z)?12:null),T=Z.toene(natur(Z));if(!mitHut(Z))glatze(K,Z,14);
  seitenhaar(K,T,Z,11,30,0);
  if(!mitHut(Z)){K.L(-2,-8,-1,-12,T.d);K.L(1,-8,3,-11,T.m);K.R(3,-12,1,1,T.d)}},   // die letzten drei Getreuen
 tonsur:function(Z){var K=kopf(Z,false,mitHut(Z)?12:null),T=Z.toene(natur(Z));if(!mitHut(Z))glatze(K,Z,12,7);kappe(K,T,6,24,6);fransen(K,T,7,Z,10);
  if(!mitHut(Z))K.F(-9,0,function(y){var u=(y+4.5)/4.8,w=14*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[-w,w]},haut(Z),{glanz:1});K.R(-6,-7,5,1,haut(Z).h)},
 zopf:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z)),k,y;if(!hut){glatze(K,Z,12,7);kappe(K,T,6,24,6);fransen(K,T,7,Z,20);K.R(-7,-8,1,14,T.o)}
  K.S(16,28,function(y){return[-33,-26]},T);
  for(k=0;k<8;k++){y=24+k*7;(function(y0,odd){K.S(y0,y0+7,function(yy){var t=(yy-y0)/7,w=Math.round(3.6*Math.sin(Math.PI*(.12+t*.76)));return[-31+(odd?1:-1)-w,-31+(odd?1:-1)+w+1]},odd?Z.toene(T.d):T)})(y,k%2)}
  var B=Z.toene('#8c1a10');K.R(-35,80,8,3,B.m);K.R(-35,80,8,1,B.l);K.R(-33,83,1,4,B.d);K.R(-29,83,1,3,B.d);K.R(-32,83,3,4,T.m)},   // rote Schleife, die einzige Farbe im Leben
 knoten:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z));if(!hut)glatze(K,Z,12,6);kappe(K,T,5,22,5);
  if(!hut){for(var i=0;i<5;i++)K.L(-20+i*8,4,-14+i*7,-6,T.d);
   K.F(-20,-7,function(y){var u=(y+13.5)/6.8,w=8.5*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[-w,w]},T,{glanz:1});K.R(-7,-8,14,2,'#5f3d23');K.L(-13,-16,12,-11,'#d2cbbe');K.R(12,-12,2,2,'#a69f95')}},   // Nadel, früher ein Hühnerknochen
 tolle:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z));if(!hut)glatze(K,Z,12,8);kappe(K,T,7,22,6);
  if(!hut){K.F(-15,3,function(y){var hw=y<=-4?23*Math.sqrt(Math.max(0,1-((y+4)/11.5)*((y+4)/11.5))):23-(y+4)*.5;return hw<1?null:[-3-hw-2,-3+hw]},T,{glanz:1,lo:.18,hi:.62});
   for(var i=0;i<3;i++)for(var x=-22;x<14;x++){var yy=-10+i*4+Math.round(Math.sin((x+i*3)*.35)*1.5);if(Z.zz(x*7+i)<.75)K.R(x,yy,1,1,i?T.l:T.h)}
   K.L(-6,3,-4,9,T.m);K.R(-4,9,1,1,T.d)}},   // hält mit Schweinefett, riecht auch so
 geheimratsecken:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z));if(!hut)glatze(K,Z,14,-2);kappe(K,T,-3,25,6);
  if(!hut){K.F(-3,6,function(y){var hw=7-(y+3)*.75;return hw<1?null:[-hw,hw]},T);fransen(K,T,-2,Z,30)}},   // die Stirn wächst, der Rest zieht sich zurück
 ueberkaemmt:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z)),i,t;if(!hut)glatze(K,Z,14);
  seitenhaar(K,T,Z,10,28,20);
  if(!hut){for(i=0;i<6;i++)for(t=0;t<=1;t+=1/44){var x=-27+47*t,y=(11-i*1.2)+(-6-(11-i*1.2))*t-6*Math.sin(Math.PI*t);K.R(x,y,1,1,(Math.round(t*44)+i)%3?T.m:T.d)}
   K.L(19,-3,23,-11,T.m);K.R(23,-12,1,1,T.d)}},   // drei Haare, ein Plan, kein Wind
 henna:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene('#b8351f');if(!hut)glatze(K,Z,12,8);kappe(K,T,7,24,6);
  if(!hut){fransen(K,T,8,Z,40);for(var x=-16;x<14;x+=6)K.L(x,-6,x+4,4,T.h)}},
 schwarz:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene('#24201d'),G=Z.toene('#a69f95');T.l='#3e3934';T.h='#5c5650';if(!hut)glatze(K,Z,12,7);kappe(K,T,6,24,6);
  if(!hut){K.L(-9,-8,-10,5,'#0e0c0b');for(var x=-21;x<=21;x+=2)if(Z.zz(x+50)<.7)K.R(x,7,1,1,G.m)}
  for(var s=-1;s<=1;s+=2)K.F(18,24,function(y){return s<0?[-30,-27]:[27,30]},G)},   // schwarz wie die Seele, grau wie die Wahrheit an den Ansätzen
 blondiert:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene('#d8ac64'),W=Z.toene('#5f3d23');if(!hut)glatze(K,Z,12,7);kappe(K,T,6,24,6);
  if(!hut){K.R(-1,-8,2,13,W.m);K.R(-1,-8,1,13,W.d);for(var x=-22;x<=22;x+=3){var l=2+Math.round(Z.zz(x+60)*5);K.R(x,6,2,l,x%2?T.m:T.l);K.R(x,6+l,2,1,T.d)}}
  for(var s=-1;s<=1;s+=2)K.R(s<0?-30:28,14,2,8,W.d)},   // mit Sonne und etwas, das man nicht fragt, aufgehellt
 zopfkranz:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z)),D=Z.toene(T.d),k;if(!hut)glatze(K,Z,12,7);kappe(K,T,6,22,5);
  if(!hut)for(k=0;k<=14;k++){var a=Math.PI-k*Math.PI/14,x=Math.round(27*Math.cos(a)),y=Math.round(13-19*Math.sin(a));(function(x0,y1,odd){K.S(y1-2,y1+2,function(yy){var w=3-Math.abs(yy-y1)*.6;return[x0-w-1,x0+w+1]},odd?D:T,{glanz:1})})(x,y,k%2)}},
 schulterlang:function(Z){var hut=mitHut(Z),K=kopf(Z,false,hut?12:null),T=Z.toene(natur(Z)),s,i;if(!hut){glatze(K,Z,12,6);kappe(K,T,5,20,7);K.R(0,-8,1,13,T.o)}
  for(s=-1;s<=1;s+=2)K.S(12,72,function(y){var o=30+Math.min(4,(y-12)*.12)+Math.round(Math.sin(y*.3)*.8),ii=y<20?27-(20-y)*.2:y<46?25:24;return s<0?[-o,-ii]:[ii,o]},T,{lo:.3,hi:.72});
  for(s=-1;s<=1;s+=2)for(i=0;i<5;i++){var x=s<0?-33+i*2:25+i*2,l=1+Math.round(Z.zz(i*5+s+70)*6);K.R(x,72,1,l,i%2?T.d:T.m);K.R(x,72+l,1,1,T.o)}}   // seit dem letzten Barbier zweimal Krieg
};

// ── Bärte (folgen dem Gesicht, Mund bleibt frei) ──
var BART={
 schnauz:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z)),x;K.F(43,50,function(y){var hw=y<46?11+(y-43)*1.6:16-(y-46)*.25;return[-hw,hw]},T,{lo:.28,hi:.72});
  for(var s=-1;s<=1;s+=2)K.F(50,57,function(y){return s<0?[-16,-11]:[11,16]},T);for(x=-13;x<=13;x+=5)K.L(x,46,x+(x<0?-1:1),50,T.o)},   // Suppe bleibt dran, schmeckt später noch
 zwirbel:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z));K.F(45,49,function(y){var hw=12-Math.max(0,y-47)*2;return[-hw,hw]},T,{glanz:1});
  for(var s=-1;s<=1;s+=2){K.L(s*12,46,s*18,43,T.o,2);K.L(s*18,43,s*20,38,T.o,2);K.L(s*12,46,s*18,43,T.m);K.L(s*18,43,s*20,38,T.m);K.R(s<0?-21:18,36,3,2,T.d);K.R(s<0?-20:19,36,1,1,T.h)}},   // mit Wachs, Stolz und einem Rest Kerze
 kinnzopf:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z)),D=bartT(Z,T.d),k;K.F(46,48,function(y){return[-9,9]},T);
  K.F(57,67,function(y){var hw=Math.min(kiefer(y)-1,10-(y-57)*.4);return[-hw,hw]},T,{lo:.3,hi:.7});
  for(k=0;k<3;k++)(function(y0,odd){K.F(y0,y0+5,function(yy){var w=Math.round(3*Math.sin(Math.PI*(.15+(yy-y0)/5*.7)));return[-w-1+(odd?1:0),w+1+(odd?1:0)]},odd?D:T)})(67+k*5,k%2);
  K.F(82,85,function(y){return[-2,3]},'#c3a347',{glanz:1})},   // die Perle ist echt, der Händler war es nicht
 backenbart:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z));
  for(var s=-1;s<=1;s+=2)K.S(30,56,function(y){var o=kiefer(y)+1.5+fr(Z,y,s*4),i=Math.max(12,o-Math.min(9,1+(y-30)*.7));return s<0?[-o,-i]:[i,o]},T);
  schnurr(K,T,Z,15)},
 gegabelt:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z)),D=bartT(Z,T.d);voll(K,T,Z,36,68,function(y){return kiefer(y)+2});
  for(var s=-1;s<=1;s+=2)K.F(68,84,function(y){var w=Math.max(1,5-(y-68)*.3),c=s*(6+(y-68)*.15);return[c-w,c+w]},s<0?T:D);
  for(var x=-16;x<=16;x+=4)K.L(x,59,x*.7,66,T.d)},   // zwei Spitzen, zwei Meinungen
 anker:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z));
  for(var s=-1;s<=1;s+=2)K.S(36,62,function(y){var o=kiefer(y)+1,d=Math.min(4,1+(y-36)*.5);return s<0?[-o,-o+d]:[o-d,o]},T);
  K.F(57,73,function(y){var hw=Math.min(kiefer(y)-1,8-(y-57)*.5);return hw<1?null:[-hw,hw]},T,{glanz:1});schnurr(K,T,Z,11)},
 halbrasiert:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z)),i;
  K.S(36,57,function(y){var o=kiefer(y)+2;return[-o,y<45?-(o-6):y<50?0:-10]},T);K.S(58,68,function(y){var o=y<66?kiefer(y)+2:kiefer(y)-(y-66)*3;return o<1?null:[-o,0]},T);
  for(i=0;i<40;i++){var x=2+Math.round(Z.zz(90+i)*22),y=40+Math.round(Z.zz(140+i)*24);if(x<kiefer(y)-1&&!(y>=46&&y<=57&&x<12))K.R(x,y,1,1,T.d)}
  K.R(4,60,2,1,'#8c1a10');K.R(5,61,1,2,'#5d0b07')},   // der Barbier wurde mitten im Schnitt verhaftet
 hennabart:function(Z){var K=kopf(Z,true),T=bartT(Z,'#b8351f');voll(K,T,Z,38,71,function(y){return y<64?kiefer(y)+2:Math.max(6,kiefer(64)+2-(y-64)*.9)});
  for(var x=-10;x<=10;x+=4)K.L(x,60,x,69,T.d)},   // Bart rot, Haar nicht: beim Färben aufgegeben
 kinnstreifen:function(Z){var K=kopf(Z,true),T=bartT(Z,natur(Z));K.F(57,64,function(y){return[-2,2]},T)}
};

// ── Minibild 80 × 100 (PV0 ruft mini.hut(k, {top, l, re, m, hw}) nach dem 1.0-Porträt): grob, Haar- und Hautfarbe aus dem Bild gelesen ──
// Haarfarbe = häufigste Farbe in den obersten Kopfzeilen, ohne Hintergrund (Farbe am Bildrand derselben Zeile), Haut und Umriss
function nah3(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])}
function haarVon(k,o,haut){var x0=Math.max(0,o.l-2),w=Math.max(1,Math.min(80,o.re+3)-x0),y0=Math.max(0,o.top),d=k.getImageData(0,y0,80,8).data,Z={},best=null,bn=0,y,x,i,hs=haut?[parseInt(haut.slice(1,3),16),parseInt(haut.slice(3,5),16),parseInt(haut.slice(5,7),16)]:null;
 for(y=0;y<8;y++){var bg=[d[y*320],d[y*320+1],d[y*320+2]];for(x=x0;x<x0+w;x++){i=(y*80+x)*4;var c=[d[i],d[i+1],d[i+2]];if(c[0]+c[1]+c[2]<90||nah3(c,bg)<36||hs&&nah3(c,hs)<40)continue;
  var key='#'+c.map(function(v){return(v<16?'0':'')+v.toString(16)}).join('');Z[key]=(Z[key]||0)+1;if(Z[key]>bn){bn=Z[key];best=key}}}
 return best||'#443025'}
// Kopfbedeckung im Minibild wie PB0 (PV0 legt mini.hut auf den Hutplatz, darum malt die Variante den Hut selbst nach)
function hutMini(k,o){var A=o.aus||{},h=A.kopf,P=root.PORTRAIT;if(!h||h==='keine'||!P||!P.KAPPE)return;var K=P.KAPPE[h],D=P.katalog&&P.katalog(),f=[];
 try{(D&&D.bauteile.kopf||[]).forEach(function(b){if(b.id===h)f=b.farben||[]})}catch(e){}
 var a=hex(f[0],'#5c5650'),b=hex(f[1],a),m=o.m,hw=o.hw,t=o.top;function r(x,y,w,hh,c){k.fillStyle=c;k.fillRect(x,y,w,hh)}
 if(/stirnband|stirnreif|kranz|lorbeer|priesterbinde/.test(h)){r(m-hw,t+3,hw*2,2,a);r(m-hw,t+3,hw*2,1,b);return}if(!K)return;
 r(m-hw+1,t-1-K[2],hw*2-2,3+K[2],a);r(m-hw+1,t-1-K[2],hw*2-2,1,b);if(K[0])r(m-hw-K[0],t+2,hw*2+K[0]*2,1+(K[0]>2?1:0),b);if(K[1]){r(m-hw,t+2,2,K[1]*3,a);r(m+hw-2,t+2,2,K[1]*3,a)}
 if(h==='krone')for(var x=-hw+2;x<hw-1;x+=3)r(m+x,t-5,1,2,b)}
function mk(k,o){var u=o.hw/20,m=o.m,t=o.top;function px(x,y){x=Math.max(0,Math.min(79,Math.round(x)));y=Math.max(0,Math.min(99,Math.round(y)));var d=k.getImageData(x,y,1,1).data;return'#'+[d[0],d[1],d[2]].map(function(v){return(v<16?'0':'')+v.toString(16)}).join('')}
 var hs=px(m,t+31*u),H={u:u,m:m,t:t,l:o.l,re:o.re,haar:haarVon(k,o,hs),haut:hs};
 H.r=function(x,y,w,h,c){k.fillStyle=c;k.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 H.dunkel=function(c,f){var n=parseInt(c.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;f=f==null?.6:f;return'rgb('+Math.round(r*f)+','+Math.round(g*f)+','+Math.round(b*f)+')'};
 // Haar im Kopfbereich umfärben (Helligkeit bleibt), für Färbungen
 H.faerbe=function(neu,bis){var y0=Math.max(0,t-6),y1=Math.min(99,Math.round(t+(bis||32)*u)),x0=Math.max(0,o.l-4),x1=Math.min(80,o.re+5),d=k.getImageData(x0,y0,x1-x0,y1-y0),p=d.data,
   h=parseInt(H.haar.slice(1),16),hr=h>>16&255,hg=h>>8&255,hb=h&255,n=parseInt(neu.slice(1),16),nr=n>>16&255,ng=n>>8&255,nb=n&255,hl=(hr+hg+hb)/3+1,i;
  for(i=0;i<p.length;i+=4){if(Math.abs(p[i]-hr)+Math.abs(p[i+1]-hg)+Math.abs(p[i+2]-hb)<90){var f=Math.max(.5,Math.min(1.4,((p[i]+p[i+1]+p[i+2])/3+1)/hl));p[i]=Math.min(255,nr*f);p[i+1]=Math.min(255,ng*f);p[i+2]=Math.min(255,nb*f)}}
  k.putImageData(d,x0,y0)};
 H.kahl=function(bis){for(var y=0;y<bis*u;y++){var w=(o.re-o.l)/2*Math.sqrt(Math.min(1,(y+2)/(bis*u*.7)));H.r(m-w,t+y,w*2,1,H.haut)}H.r(m-6*u,t+2*u,4*u,1,'#fff4dc')};
 return H}
var MINI0={
 kranz:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.kahl(10);H.r(o.l-1,H.t+8*u,3*u,9*u,c);H.r(o.re-2*u,H.t+8*u,3*u,9*u,c);H.r(H.m,H.t-2*u,1,2*u,c)},
 tonsur:function(k,o){var H=mk(k,o),u=H.u;H.r(H.m-5*u,H.t,10*u,2*u,H.haut);H.r(H.m-3*u,H.t,4*u,1,'#fff4dc')},
 zopf:function(k,o){var H=mk(k,o),u=H.u,c=H.haar,x=o.l-3*u;for(var i=0;i<7;i++)H.r(x+(i%2?u:0),H.t+16*u+i*4*u,4*u,4*u,i%2?H.dunkel(c):c);H.r(x-u,H.t+44*u,6*u,2*u,'#8c1a10')},
 knoten:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.r(H.m-5*u,H.t-7*u,10*u,7*u,H.dunkel(c,.5));H.r(H.m-4*u,H.t-6*u,8*u,5*u,c);H.r(H.m-8*u,H.t-6*u,16*u,1,'#d2cbbe')},
 tolle:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.r(H.m-14*u,H.t-5*u,18*u,6*u,H.dunkel(c,.5));H.r(H.m-13*u,H.t-4*u,16*u,5*u,c);H.r(H.m-11*u,H.t-3*u,8*u,1,'#fff4dc')},
 geheimratsecken:function(k,o){var H=mk(k,o),u=H.u;H.r(o.l+3*u,H.t+3*u,7*u,6*u,H.haut);H.r(o.re-9*u,H.t+3*u,7*u,6*u,H.haut)},
 ueberkaemmt:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.kahl(10);for(var i=0;i<3;i++)H.r(o.l+2*u,H.t+(2+i*2)*u,(o.re-o.l)-6*u,1,c);H.r(o.l-1,H.t+8*u,3*u,7*u,c);H.r(o.re-2*u,H.t+8*u,3*u,7*u,c)},
 henna:function(k,o){mk(k,o).faerbe('#b8351f')},
 schwarz:function(k,o){var H=mk(k,o),u=H.u;H.faerbe('#24201d');H.r(o.l,H.t+9*u,2*u,4*u,'#a69f95');H.r(o.re-u,H.t+9*u,2*u,4*u,'#a69f95')},
 blondiert:function(k,o){var H=mk(k,o),u=H.u;H.faerbe('#d8ac64');H.r(H.m-u,H.t,2*u,6*u,'#5f3d23')},
 zopfkranz:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;for(var x=o.l+u;x<o.re-u;x+=3*u)H.r(x,H.t+2*u,3*u,3*u,(x/(3*u))%2<1?c:H.dunkel(c))},
 schulterlang:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.r(o.l-3*u,H.t+6*u,5*u,40*u,c);H.r(o.re-2*u,H.t+6*u,5*u,40*u,c);H.r(o.l-3*u,H.t+6*u,1,40*u,H.dunkel(c,.5));H.r(o.re+3*u,H.t+6*u,1,40*u,H.dunkel(c,.5));H.r(H.m,H.t,1,8*u,H.dunkel(c,.5))},
 schnauz:function(k,o){var H=mk(k,o),u=H.u,c=H.haar,y=H.t+38*u;H.r(H.m-10*u,y,20*u,3*u,c);H.r(H.m-10*u,y+3*u,3*u,3*u,c);H.r(H.m+7*u,y+3*u,3*u,3*u,c)},
 zwirbel:function(k,o){var H=mk(k,o),u=H.u,c=H.haar,D=H.dunkel(c,.45),y=H.t+38*u;H.r(H.m-9*u,y-u,18*u,4*u,D);H.r(H.m-8*u,y,16*u,2*u,c);H.r(H.m-13*u,y-4*u,4*u,4*u,D);H.r(H.m+9*u,y-4*u,4*u,4*u,D);H.r(H.m-12*u,y-3*u,2*u,2*u,c);H.r(H.m+10*u,y-3*u,2*u,2*u,c)},
 kinnzopf:function(k,o){var H=mk(k,o),u=H.u,c=H.haar,y=H.t+46*u;H.r(H.m-6*u,y-u,12*u,7*u,H.dunkel(c,.45));H.r(H.m-3*u,y+5*u,7*u,10*u,H.dunkel(c,.45));H.r(H.m-5*u,y,10*u,5*u,c);for(var i=0;i<3;i++)H.r(H.m-2*u+(i%2?u:0),y+5*u+i*3*u,3*u,3*u,i%2?H.dunkel(c):c);H.r(H.m-u,y+14*u,3*u,2*u,'#c3a347')},
 backenbart:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.r(o.l+u,H.t+22*u,4*u,18*u,c);H.r(o.re-5*u,H.t+22*u,4*u,18*u,c);H.r(H.m-11*u,H.t+38*u,22*u,2*u,c)},
 gegabelt:function(k,o){var H=mk(k,o),u=H.u,c=H.haar,y=H.t+38*u;H.r(H.m-14*u,y,28*u,2*u,c);H.r(H.m-15*u,y+2*u,5*u,8*u,c);H.r(H.m+10*u,y+2*u,5*u,8*u,c);H.r(H.m-13*u,y+8*u,26*u,6*u,c);H.r(H.m-8*u,y+14*u,5*u,6*u,c);H.r(H.m+3*u,y+14*u,5*u,6*u,H.dunkel(c,.8))},
 anker:function(k,o){var H=mk(k,o),u=H.u,c=H.haar;H.r(o.l+2*u,H.t+30*u,2*u,12*u,c);H.r(o.re-4*u,H.t+30*u,2*u,12*u,c);H.r(H.m-9*u,H.t+38*u,18*u,2*u,c);H.r(H.m-3*u,H.t+46*u,6*u,6*u,c)},
 halbrasiert:function(k,o){var H=mk(k,o),u=H.u,c=H.haar,y=H.t+38*u;H.r(H.m-14*u,y,14*u,14*u,c);H.r(H.m+3*u,y+8*u,u,u,'#8c1a10')},
 hennabart:function(k,o){var H=mk(k,o),u=H.u,c='#b8351f',D='#5d0b07',y=H.t+37*u;H.r(H.m-12*u,y,24*u,3*u,c);H.r(H.m-16*u,y-6*u,4*u,14*u,c);H.r(H.m+12*u,y-6*u,4*u,14*u,c);H.r(H.m-15*u,y+8*u,30*u,4*u,c);H.r(H.m-12*u,y+12*u,24*u,3*u,c);H.r(H.m-8*u,y+15*u,16*u,2*u,D);H.r(H.m-10*u,y+3*u,1,5*u,D);H.r(H.m+9*u,y+3*u,1,5*u,D)},
 kinnstreifen:function(k,o){var H=mk(k,o),u=H.u;H.r(H.m-u,H.t+44*u,2*u,4*u,H.haar)}
};
var MINI={};Object.keys(MINI0).forEach(function(n){MINI[n]=function(k,o){var hut=o&&o.aus&&o.aus.kopf&&o.aus.kopf!=='keine';
 if(hut&&!/zopf$|schulterlang|kranz$|ueberkaemmt/.test(n)&&n in HAAR){hutMini(k,o);return}   // Frisur ganz unter dem Hut: nur der Hut
 MINI0[n](k,o);if(hut)hutMini(k,o)}});
// ── Varianten (Daten wie daten/portrait-var-haar.json; ist PORTRAIT.json da, gelten Stand, Anteil und Alter aus der JSON) ──
var V=[
 {k:'kranz',feld:'haar',stand:['tageloehner','bauer','handwerker','haendler','buerger','herrscher'],anteil:8,wenn:{alter:[38,99]},style:7,de:'Glatze mit Haarkranz',witz:'Oben hat das Haar gekündigt, unten hält der Kranz die Stellung. Drei Getreue bleiben auf dem Scheitel.'},
 {k:'tonsur',feld:'haar',stand:['bettler','bauer','handwerker','buerger'],anteil:4,style:7,de:'Tonsur',witz:'Ein Gelübde oder eine Motte. Er sagt Gelübde.'},
 {k:'zopf',feld:'haar',stand:['sklave','bettler','tageloehner','bauer','haendler'],anteil:6,style:7,de:'Langer Zopf mit roter Schleife',witz:'Die Schleife ist die einzige Farbe in seinem Leben, und die ist geliehen.'},
 {k:'knoten',feld:'haar',stand:['handwerker','haendler','buerger','edelmann'],anteil:6,style:7,de:'Haarknoten mit Knochennadel',witz:'Die Nadel war früher ein Hühnerknochen. Das Huhn hat nicht zugestimmt.'},
 {k:'tolle',feld:'haar',stand:['haendler','buerger','edelmann'],anteil:7,style:7,de:'Tolle',witz:'Hält mit Schweinefett. Riecht auch so, aber hoch.'},
 {k:'geheimratsecken',feld:'haar',stand:['tageloehner','bauer','handwerker','haendler','buerger','edelmann','herrscher'],anteil:8,wenn:{alter:[30,99]},style:7,de:'Geheimratsecken',witz:'Die Stirn wächst mit der Verantwortung. Die Verantwortung wächst nicht.'},
 {k:'ueberkaemmt',feld:'haar',stand:['haendler','buerger','edelmann','herrscher'],anteil:5,wenn:{alter:[42,99]},style:7,de:'Überkämmte Glatze',witz:'Drei Haare, ein Plan, kein Wind.'},
 {k:'henna',feld:'haar',stand:['bauer','haendler','buerger','edelmann'],anteil:4,style:7,hut:'#b8351f',de:'Mit Henna gefärbt',witz:'Rot wie die Rechnung des Färbers.'},
 {k:'schwarz',feld:'haar',stand:['haendler','buerger','edelmann','herrscher'],anteil:5,wenn:{alter:[45,99]},style:7,hut:'#24201d',de:'Schwarz gefärbt, graue Ansätze',witz:'Schwarz wie die Seele, grau wie die Wahrheit an den Ansätzen.'},
 {k:'blondiert',feld:'haar',stand:['tageloehner','bauer','bauerntoelpel','buerger'],anteil:4,style:7,hut:'#d8ac64',de:'Blondiert, dunkler Scheitel',witz:'Mit Sonne aufgehellt und mit etwas, nach dem man besser nicht fragt.'},
 {k:'zopfkranz',feld:'haar',stand:['buerger','edelmann','herrscher'],anteil:6,style:7,de:'Zopfkranz',witz:'Ein Kranz aus eigenem Haar. Billiger als Lorbeer, und er welkt erst mit dem Träger.'},
 {k:'schulterlang',feld:'haar',stand:['sklave','bettler','tageloehner','bauer','bauerntoelpel'],anteil:8,style:7,de:'Schulterlang, Mittelscheitel',witz:'Seit dem letzten Barbier gab es zwei Kriege und eine Seuche. Der Barbier hat die Seuche nicht überlebt.'},
 {k:'schnauz',feld:'bart',stand:['tageloehner','bauer','handwerker','haendler','buerger'],anteil:7,wenn:{alter:[25,99]},beard:0,de:'Walrossbart',witz:'Die Suppe bleibt dran und schmeckt später noch einmal.'},
 {k:'zwirbel',feld:'bart',stand:['haendler','buerger','edelmann','herrscher'],anteil:6,beard:0,de:'Gezwirbelter Schnurrbart',witz:'Gewachst mit Stolz und einem Rest Grabkerze.'},
 {k:'kinnzopf',feld:'bart',stand:['sklave','handwerker','haendler','herrscher'],anteil:5,beard:0,de:'Geflochtener Kinnbart mit Goldperle',witz:'Die Perle ist echt. Der Händler, der sie verkauft hat, war es nicht.'},
 {k:'backenbart',feld:'bart',stand:['handwerker','buerger','edelmann','herrscher'],anteil:6,beard:0,de:'Backenbart',witz:'Das Kinn ist rasiert, damit man sieht, wie entschlossen es ist.'},
 {k:'gegabelt',feld:'bart',stand:['bettler','bauer','handwerker','herrscher'],anteil:5,wenn:{alter:[30,99]},beard:0,de:'Gegabelter Vollbart',witz:'Zwei Spitzen, zwei Meinungen, beide falsch.'},
 {k:'anker',feld:'bart',stand:['haendler','buerger','edelmann'],anteil:5,beard:0,de:'Ankerbart',witz:'Hält ihn fest, wenn das Glück geht.'},
 {k:'halbrasiert',feld:'bart',stand:['bettler','tageloehner','bauer','bauerntoelpel','handwerker'],anteil:4,beard:0,de:'Halb rasiert',witz:'Der Barbier wurde mitten im Schnitt verhaftet. Der Schnitt blutet noch, der Barbier nicht mehr.'},
 {k:'hennabart',feld:'bart',stand:['haendler','edelmann','herrscher'],anteil:4,beard:0,de:'Mit Henna gefärbter Bart',witz:'Bart rot, Haar nicht. Beim Färben hat er nach der Hälfte aufgegeben.'},
 {k:'kinnstreifen',feld:'bart',stand:['handwerker','haendler','buerger'],anteil:4,beard:0,de:'Kinnstreifen',witz:'Ein Bart wie ein Versprechen: klein, ungeschickt platziert, nie eingelöst.'}
];
var J=null;try{J=root.PORTRAIT&&typeof root.PORTRAIT.json==='function'?root.PORTRAIT.json('portrait-var-haar.json'):null}catch(e){J=null}
var JV={};(J&&J.varianten||[]).forEach(function(d){if(d&&d.id)JV[d.id]=d});
var LISTE=V.map(function(d){var id='haar:'+d.k,j=JV[id]||{},fn=(d.feld==='haar'?HAAR:BART)[d.k],v={id:id,stand:j.stand||d.stand,feld:d.feld,anteil:j.anteil!=null?j.anteil:d.anteil,de:d.de,witz:d.witz,
  mini:{tuch:null,hut:MINI[d.k],ton:null},karte:{tuch:null,hut:d.hut||null,akzent:null},zeichne:function(Z){if(Z.ebene!=='kopf')return;puffer(Z,fn)}};
 var w=j.wenn!==undefined?j.wenn:d.wenn;if(w)v.wenn=w;if(d.style!=null)v.style=d.style;if(d.beard!=null)v.beard=d.beard;return v});
LISTE.forEach(function(v){var P=root.PORTRAIT;if(P&&typeof P.variante==='function')P.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});

root.AT3PV_HAAR={liste:LISTE,HAAR:HAAR,BART:BART};
if(typeof module!=='undefined'&&module.exports)module.exports=root.AT3PV_HAAR;
})(typeof self!=='undefined'?self:this);
